/**
 * performance-load-testing — Chapter 11 — Frontend performance essentials / Chương 11 — Hiệu năng frontend nhập môn
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-performance-load-testing/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-28T04:53. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 11 — Frontend performance essentials|||Chương 11 — Hiệu năng frontend nhập môn",
  description: "Người dùng cảm nhận hiệu năng ở trình duyệt, không phải ở p95 của API.",
  lessons: [
    {
      title: "11.1 — Core Web Vitals in one lesson: LCP, INP, CLS|||11.1 — Core Web Vitals trong một bài: LCP, INP, CLS",
      slug: "perf-11-1-cwv",
      type: "LESSON",
      isFreePreview: true,
      description: "Hiểu trọn 3 chỉ số Core Web Vitals (LCP, INP thay FID từ 03/2024, CLS), ngưỡng p75 tốt/cần cải thiện/kém, và chứng minh bằng phép đo thật cách TTFB, payload API và metadata backend quyết định trực tiếp trải nghiệm trình duyệt.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 11 &middot; Lesson 11.1 &middot; Frontend performance essentials</span>
<h2>Your API hits 15 ms at p95, yet users still feel lag: Core Web Vitals (LCP, INP, CLS) and why backend owns half the browser budget</h2>
<p class="lead">Across Chapters 1 through 10 you tuned k6 scripts, Node.js flame graphs, JVM thread pools, PostgreSQL indexes, Redis caches, nginx keep-alive, and Linux hosts. Yet a real user never reads your Prometheus API dashboard &mdash; they feel performance inside a browser on a mid-range phone over 4G. In this lesson you will master Google&#39;s three <strong>Core Web Vitals</strong> &mdash; <strong>LCP</strong>, <strong>INP</strong> (which officially replaced FID in March 2024), and <strong>CLS</strong> &mdash; learn their exact <code>p75</code> thresholds, and prove with four live Node.js measurements how backend <strong>TTFB</strong>, unpaginated JSON payloads, missing media dimensions, and cache-miss tails can pass or fail Core Web Vitals before a single line of CSS is touched.</p>

<h3>1. Core Web Vitals in one picture &mdash; and what you already covered in Next.js</h3>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/nextjs/learn?lessonSlug=nextjs-17-5-core-web-vitals">Next.js 17.5 &mdash; Core Web Vitals: how Google measures &ldquo;good&rdquo;</a>, <a href="/courses/nextjs/learn?lessonSlug=nextjs-18-2-next-image">Next.js 18.2 &mdash; Image component</a>, <a href="/courses/nextjs/learn?lessonSlug=nextjs-18-3-it-javascript">Next.js 18.3 &mdash; Shipping less JavaScript</a>, <a href="/courses/nextjs/learn?lessonSlug=nextjs-18-4-fonts-assets">Next.js 18.4 &mdash; Fonts and static assets</a>, and <a href="/courses/interview-prep/learn?lessonSlug=pv-6-3-trinh-duyet">Interview Prep 6.3 &mdash; Browser rendering and Core Web Vitals</a>: those lessons introduce Next.js front-end components and browser rendering mechanics. Here we do <strong>not</strong> repeat React/Next.js syntax &mdash; we focus on the <strong>performance-engineering angle</strong>: exact metric math, the March 2024 FID &rarr; INP transition, <code>p75</code> evaluation under load, and how backend latency, caching, and API contracts directly control browser vitals.</p></div>

<p>Deep SEO-oriented fixes for page templates, images, hydration, and Google Search Console reporting will be covered in depth in <a href="/courses/seo-analytics">SEO &amp; Analytics</a> Chapter 4 (<a href="/courses/seo-analytics/learn?lessonSlug=seo-4-1-cwv">4.1</a>, <a href="/courses/seo-analytics/learn?lessonSlug=seo-4-3-sua-lcp-cls">4.3</a>, <a href="/courses/seo-analytics/learn?lessonSlug=seo-4-4-sua-inp">4.4</a>).</p>

<p><strong>Everyday analogy &mdash; the busy pho restaurant at noon:</strong> Suppose you walk into a pho shop during the lunch rush:</p>
<ul>
  <li><strong>TTFB (Time to First Byte)</strong> is how long you wait from ordering until the kitchen finally starts ladling broth &mdash; you do not have your bowl yet, only the first sign the server responded.</li>
  <li><strong>LCP (Largest Contentful Paint)</strong> is the time until the <em>main bowl of pho</em> lands on your table &mdash; not the small dish of lime and chili that arrived earlier (just as a tiny navbar logo is not LCP!).</li>
  <li><strong>INP (Interaction to Next Paint)</strong> is how quickly staff respond <em>every time</em> you raise your hand for extra chili sauce or the bill throughout the entire meal. If the waiter is locked in a long chore washing a pile of dishes before even looking up (a blocked browser main thread), you feel frozen. The retired metric <strong>FID (First Input Delay)</strong> only timed how fast the waiter noticed your <em>very first</em> wave right when you sat down &mdash; and ignored the rest of the meal!</li>
  <li><strong>CLS (Cumulative Layout Shift)</strong> is visual stability: just as your chopsticks reach for a slice of beef, someone shoves a tray of iced tea onto the table, sliding your bowl aside so you accidentally grab a chili pepper instead.</li>
</ul>

<p>Google evaluates all three Core Web Vitals at the <strong>75th percentile (<code>p75</code>)</strong> of real-user page loads, segmented across mobile and desktop devices. A page passes Core Web Vitals only when <strong>all three</strong> land in the <strong>Good</strong> bucket at <code>p75</code>:</p>

<table>
  <thead>
    <tr>
      <th>Metric</th>
      <th>What it measures</th>
      <th>Good (at p75)</th>
      <th>Needs Improvement</th>
      <th>Poor</th>
      <th>Direct backend &amp; infra lever</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>LCP</strong><br>Largest Contentful Paint</td>
      <td>Loading speed: when the largest visible image, video poster, or text block finishes painting</td>
      <td><code>&le; 2.5 s</code><br>(<code>2,500 ms</code>)</td>
      <td><code>&gt; 2.5 s &ndash; 4.0 s</code></td>
      <td><code>&gt; 4.0 s</code></td>
      <td><strong>TTFB</strong> (SQL, N+1, Redis/CDN cache, nginx keep-alive, SSR streaming) &amp; R2 image delivery</td>
    </tr>
    <tr>
      <td><strong>INP</strong><br>Interaction to Next Paint<br><em>(replaced FID in 03/2024)</em></td>
      <td>Responsiveness: worst (or ~p98) delay from user click/tap/key to next painted frame across the whole visit</td>
      <td><code>&le; 200 ms</code></td>
      <td><code>&gt; 200 ms &ndash; 500 ms</code></td>
      <td><code>&gt; 500 ms</code></td>
      <td>Paginated, slim API JSON payloads (less <code>JSON.parse</code> + DOM work on main thread)</td>
    </tr>
    <tr>
      <td><strong>CLS</strong><br>Cumulative Layout Shift</td>
      <td>Visual stability: largest burst (session window) of unexpected element jumps (unitless)</td>
      <td><code>&le; 0.1</code></td>
      <td><code>&gt; 0.1 &ndash; 0.25</code></td>
      <td><code>&gt; 0.25</code></td>
      <td>Returning image <code>width</code>/<code>height</code> metadata in API/DB so UI reserves exact boxes before download</td>
    </tr>
    <tr>
      <td><strong>TTFB</strong> <em>(supporting metric)</em><br>Time to First Byte</td>
      <td>Server &amp; network readiness: time from navigation start until byte 1 of HTML arrives</td>
      <td><code>&le; 800 ms</code> <em>(web.dev guide)</em></td>
      <td><code>&gt; 800 ms &ndash; 1,800 ms</code></td>
      <td><code>&gt; 1,800 ms</code></td>
      <td>100% owned by DNS, TLS, Cloudflare edge cache, nginx, Node/Java app, and PostgreSQL</td>
    </tr>
  </tbody>
</table>

<p>Notice the most dangerous organizational silo in software teams: backend engineers celebrate &ldquo;API p95 is green&rdquo; while frontend engineers get blamed for red Core Web Vitals. In reality, backend decisions flow straight into every single vital:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Backend &rarr; LCP</span><span class="lz-t">TTFB eats the 2,500 ms clock first</span><span class="lz-d">The browser cannot even discover the hero image until byte 1 of HTML arrives. Every millisecond spent in slow SQL, N+1 queries, or a CDN cache MISS subtracts directly from LCP.</span></div>
<div class="lz-step"><span class="lz-k">Backend &rarr; INP</span><span class="lz-t">Bloated JSON freezes the main thread</span><span class="lz-d">Returning 18,000 unpaginated rows forces the browser to parse megabytes of JSON and reconcile thousands of DOM nodes synchronously when a user clicks a filter button.</span></div>
<div class="lz-step"><span class="lz-k">Backend &rarr; CLS</span><span class="lz-t">Missing dimensions &amp; late banners</span><span class="lz-d">If your media API omits <code>width</code>/<code>height</code> for R2 images or injects an unreserved announcement banner 1 second late, every button below jumps under the user&#39;s thumb.</span></div>
</div>

<h3>2. The critical backend link: how TTFB consumes your LCP budget (Demo 1)</h3>

<p>To debug a slow LCP like a performance engineer instead of guessing, split LCP into Google&#39;s <strong>four sequential sub-parts</strong> (documented on <code>web.dev</code>). Together, all four must fit inside <strong>2,500 ms</strong> at <code>p75</code>:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1. TTFB (Time to First Byte)</span><span class="lz-v"><strong>Backend &amp; network slice:</strong> DNS lookup + TCP/TLS handshake + Cloudflare/nginx proxy + SSR HTML generation (Express/Next.js/Spring Boot + PostgreSQL/Redis). Typical target: <code>&le; 400&ndash;800 ms</code> (~20&ndash;40% of LCP).</span></div>
<div class="lz-layer"><span class="lz-k">2. Resource Load Delay</span><span class="lz-v"><strong>Discovery gap:</strong> Time from HTML byte 1 until the browser starts fetching the LCP image. Near <code>0&ndash;150 ms</code> if the hero <code>&lt;img&gt;</code> is in initial HTML with <code>fetchpriority=&quot;high&quot;</code>; explodes to <code>500&ndash;1,500+ ms</code> if hidden behind client-side JS/API fetches!</span></div>
<div class="lz-layer"><span class="lz-k">3. Resource Load Duration</span><span class="lz-v"><strong>Wire transfer time:</strong> Time to download the LCP asset over mobile 4G. Depends on file size (WebP/AVIF vs raw 3 MB PNG), HTTP/2 multiplexing (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-4-mang-nginx">Lesson 10.4</a>), and CDN/R2 edge proximity.</span></div>
<div class="lz-layer"><span class="lz-k">4. Element Render Delay</span><span class="lz-v"><strong>Paint wait:</strong> The image bytes already arrived, yet the browser cannot paint because render-blocking CSS or heavy JS hydration is hogging the main thread. Target: <code>&le; 100&ndash;200 ms</code>.</span></div>
</div>

<p>Do the ruthless arithmetic of a <code>2,500 ms</code> budget: if your SSR route takes <code>1,900 ms</code> TTFB under noon load because of an N+1 query (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-3-n-cong-1">Lesson 8.3</a>) or a broken CDN cache rule (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-3-cdn">Lesson 9.3</a>), the frontend team has only <strong>600 ms left</strong> for discovery, downloading the hero image over 4G, parsing CSS, and painting. No amount of image compression can rescue an already-exhausted TTFB budget.</p>

<div class="note-ct"><strong>Real architecture lesson from <code>cuongthai.com</code>:</strong> On <code>cuongthai.com</code> (Cloudflare &rarr; nginx &rarr; Docker Compose on one 6 GB VPS with Next.js + Express + PostgreSQL + Redis, and media on Cloudflare R2), a real operational bug occurred when <strong><code>nginx</code> stamped <code>Cache-Control: no-store</code> and swallowed Next.js&#39;s <code>Cache-Control</code> headers on static assets</strong> (including 94 MB under <code>/playground/**</code> and files in <code>public/</code>, covered in <a href="/courses/deploy-vps/learn?lessonSlug=deploy-12-4-cdn-tep-tinh">Deploy VPS 12.4</a> and <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-3-cdn">Lesson 9.3</a>). Those static assets returned <code>cf-cache-status: BYPASS</code>, forcing browsers and Cloudflare to keep fetching them from the 6 GB VPS and driving up origin load. For <strong>SSR HTML</strong>, notice a distinct Cloudflare rule: Cloudflare does <strong>not</strong> cache HTML by default (it stays <code>cf-cache-status: DYNAMIC</code> even when <code>nginx</code> passes headers cleanly). To cache public SSR HTML at the edge and cut TTFB, you need <em>both</em> a valid <strong>Cloudflare Cache Rule</strong> for public routes <em>and</em> an <code>nginx</code> config that does not overwrite origin <code>Cache-Control</code> &mdash; otherwise every HTML visit still hits the 6 GB VPS and risks pushing mobile LCP past 2.5 seconds under load.</div>

<p><strong>Demo 1 &mdash; Measuring real SSR TTFB under concurrent load and its exact share of the 2,500 ms LCP budget (real measurement):</strong> In <code>chay/perf-11-1-cwv/01-ttfb-eats-lcp-budget.mjs</code> (port <code>127.0.0.1:19711</code>, closed model <code>concurrency=24</code>, <code>48</code> requests/phase), we seed a real in-memory <code>node:sqlite</code> database with <strong>200 labs and 120,000 bookings</strong> and serve the LabFlow <code>/rooms</code> SSR page across three backend states: (1) <strong>BEFORE</strong>: realistic N+1 query (1 query for 20 rooms + 20 unindexed <code>COUNT</code> scans) with the hero image hidden behind JS; (2) <strong>AFTER</strong>: composite B-tree index + single <code>LEFT JOIN GROUP BY</code> query + <code>&lt;link rel=&quot;preload&quot;&gt;</code>; (3) <strong>BEST</strong>: indexed query + 10-second TTL/edge cache. To avoid the loopback illusion, the script explicitly adds transparent 4G mobile assumptions (<code>+160 ms</code> origin WAN/TLS RTT or <code>+40 ms</code> edge RTT, plus <code>224 ms</code> to download a <code>180 KB</code> WebP hero image at 10 Mbps + 80 ms RTT).</p>

<p><em>Measured on the authoring machine (macOS arm64, Node v26.8.1), single run &mdash; your machine will differ.</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-11-1-cwv/01-ttfb-eats-lcp-budget.mjs (core excerpt)</span>
<span class="tok-comment">// BEFORE: SSR runs 1 query for 20 rooms + 20 unindexed COUNT(*) queries (N+1) before sending byte 1</span>
const rooms = queryRooms.all(&#39;HCM&#39;);
const rows = rooms.map((rm) =&gt; {
  const c = queryCountPerRoom.get(&#39;HCM&#39;, rm.room_code, &#39;2026-12-15&#39;);
  return { ...rm, total: c.total };
});

<span class="tok-comment">// AFTER: add composite B-tree index + single LEFT JOIN GROUP BY + preload hero image in &lt;head&gt;</span>
db.exec(&#39;CREATE INDEX idx_bookings_lookup ON bookings (campus, slot_date, status, room_code);&#39;);
<span class="tok-comment">// BEST: serve cached HTML with Cache-Control: public, max-age=10, stale-while-revalidate=30</span></code></pre>

<div class="out">Host: darwin arm64 | Node v26.8.1
Load model: CLOSED MODEL (concurrency=24, 48 reqs/phase) | SQLite 120,000 bookings | Port 127.0.0.1:19711
4G model assumptions: +160ms WAN/TLS RTT (origin) or +40ms (edge cache), hero=180KB @ 10Mbps (224ms)

Phase                                | Local TTFB p50 | Local TTFB p75 | Local TTFB p95 | Est 4G TTFB p75 | Est LCP p75 | TTFB% | CWV
-------------------------------------+----------------+----------------+----------------+-----------------+-------------+-------+-----------
1. BEFORE (N+1 no index + JS hero)   |      1144.9 ms |      4242.4 ms |      5362.1 ms |         4402 ms |     5286 ms |   83% | POOR
2. AFTER  (Index+JOIN + preload)     |         2.0 ms |        13.4 ms |        15.1 ms |          173 ms |      637 ms |   27% | GOOD
3. BEST   (Index + TTL/Edge cache)   |         1.0 ms |        11.9 ms |        12.6 ms |           52 ms |      516 ms |   10% | GOOD

Result: Local TTFB p75 dropped 315.7x after fixing N+1 &amp; index (4242.4ms -&gt; 13.4ms) and 356.5x with TTL cache (4242.4ms -&gt; 11.9ms).
Budget impact: Est LCP p75 dropped from 5286ms (POOR, TTFB ate 83%!) -&gt; 637ms (GOOD) -&gt; 516ms (GOOD).</div>

<p>Stare at Row 1 versus Row 2 and Row 3. In Row 1, under just 24 concurrent visitors, an unindexed N+1 SSR page drove local TTFB <code>p75</code> to <strong><code>4,242.4 ms</code></strong> &mdash; meaning TTFB alone consumed <strong>83%</strong> of the entire <code>5,286 ms</code> LCP (<code>POOR</code>). Even if the frontend shrank the hero image to zero bytes, LCP would still fail miserably! Fixing N+1 and adding one composite index slashed local TTFB <code>p75</code> by <strong>315.7&times;</strong> (<code>4,242.4 ms &rarr; 13.4 ms</code>), immediately rescuing estimated 4G LCP from <code>5,286 ms (POOR)</code> down to <strong><code>637 ms (GOOD)</code></strong>. Layering edge/TTL caching cut another <code>121 ms</code> of WAN round-trip delay, bringing TTFB share down to just <strong>10%</strong> (<code>516 ms</code> LCP).</p>

<div class="pitfall co-tieu-de"><p><strong>Trap &mdash; Spending three days compressing hero images from 180 KB to 90 KB while backend TTFB sits at 1,900 ms.</strong> Saving 90 KB on a 10 Mbps 4G link saves roughly <code>72 ms</code>. Meanwhile, fixing one missing PostgreSQL index or enabling proper Cloudflare HTML caching (Cache Rule plus clean origin <code>Cache-Control</code>) can save <strong>1,000&ndash;4,000 ms</strong> in a single afternoon! <strong>Rule:</strong> Always measure TTFB first (via DevTools Network tab, <code>curl -w</code>, or the <code>Server-Timing</code> header) before touching frontend assets. If TTFB already exceeds <code>800 ms</code>, start your fix on the server, database, or CDN.</p></div>

<h3>3. INP replaced FID in March 2024: why the old metric lied and how bloated APIs kill INP (Demo 2)</h3>

<p>In <strong>March 2024</strong>, Google officially replaced <strong>FID (First Input Delay)</strong> with <strong>INP (Interaction to Next Paint)</strong> as a Core Web Vital. Understanding <em>why</em> reveals the single biggest misconception in frontend responsiveness.</p>

<p>Whenever a user clicks a button, taps a filter chip, or presses a key, the browser goes through <strong>three</strong> stages before the user&#39;s eyes see the updated screen:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Stage 1: Input Delay</span><span class="lz-t">Waiting for the main thread</span><span class="lz-d">Time from user click until the event handler can even <em>start</em> (delayed if another script, hydration, or timer is blocking the main thread). <strong>Old FID stopped measuring right here &mdash; and ONLY on the 1st click!</strong></span></div>
<div class="lz-step"><span class="lz-k">Stage 2: Processing Duration</span><span class="lz-t">Running JS event callbacks</span><span class="lz-d">Time spent executing your click handler, parsing JSON from an API, filtering arrays, and running React state/diff logic on the single main thread.</span></div>
<div class="lz-step"><span class="lz-k">Stage 3: Presentation Delay</span><span class="lz-t">Layout, paint &amp; composite</span><span class="lz-d">Time after JS finishes until the browser recalculates CSS layout, repaints pixels, and commits the next frame to the screen (scales badly with huge DOM trees).</span></div>
<div class="lz-step"><span class="lz-k">Final INP Score</span><span class="lz-t">Worst (or ~p98) over full life</span><span class="lz-d">INP sums <strong>all three stages</strong> for <em>every</em> tap/click/key during the entire page visit and reports the worst interaction (ignoring 1 outlier per 50 interactions). Good: <code>&le; 200 ms</code>.</span></div>
</div>

<p>Why did FID lie for years? Because users often tap a lightweight input right after load when the main thread happens to be idle &mdash; giving a gorgeous <code>4 ms</code> FID &mdash; and then suffer <code>300&ndash;800 ms</code> freezes every time they click a filter, open a modal, or submit a form later in the session! And notice where backend engineers quietly break INP: when your Express or Spring Boot endpoint returns <strong>18,000 unpaginated rows (4.1 MB of JSON)</strong> instead of 20 paginated rows, every click that parses, filters, and renders that list blocks the browser&#39;s single main thread.</p>

<p><strong>Demo 2 &mdash; Proving FID vs INP live on the Node.js event loop (real measurement):</strong> In <code>chay/perf-11-1-cwv/02-fid-vs-inp-simulation.mjs</code>, we run four realistic student interactions on the LabFlow rooms page directly on Node.js&#39;s real single-threaded event loop (measuring real <code>Input Delay</code> via <code>setImmediate</code> queue wait and real <code>Processing Duration</code> via actual <code>JSON.parse</code> + <code>filter</code> + <code>sort</code> + formatting work, plus an explicit 60 Hz frame presentation model). In <strong>BEFORE</strong>, the backend returns <code>4,178.5 KB</code> (18,000 rooms, no pagination) and a heavy script competes on the main thread. In <strong>AFTER</strong>, the backend enforces pagination (<code>limit=20</code>, <code>4.5 KB</code>) and third-party scripts are deferred.</p>

<p><em>Measured on the authoring machine (macOS arm64, Node v26.8.1), single run &mdash; your machine will differ (mid-range Android phones run JS several times slower than desktop CPUs, making the real-world gap even wider).</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-11-1-cwv/02-fid-vs-inp-simulation.mjs (core excerpt)</span>
<span class="tok-comment">// Measure real Input Delay (event loop wait) + real Processing Duration (JSON.parse + filter + sort)</span>
const clickTime = performance.now();
setImmediate(() =&gt; {
  const inputDelay = performance.now() - clickTime;
  const parsed = JSON.parse(jsonPayload);
  const filtered = parsed.items
    .filter((r) =&gt; r.available &amp;&amp; r.seats &gt;= 30)
    .sort((a, b) =&gt; b.seats - a.seats);
  <span class="tok-comment">// Old FID reads ONLY results[0].inputDelay; INP tracks total (Input + Processing + Presentation) over whole session</span>
});</code></pre>

<div class="out">Host: darwin arm64 | Node v26.8.1
Payload size: BEFORE=4178.5 KB (18,000 rooms) vs AFTER=4.5 KB (20 rooms/page)

=== BEFORE: Bloated API payload (no pagination) + heavy third-party script ===
Interaction                  | InputDelay | Processing | Present(est) | Total(ms)
-----------------------------+------------+------------+--------------+----------
1. Focus search box (idle)   |     4.2 ms |     0.1 ms |      17.2 ms |   21.5 ms
2. Click filter &quot;Block-1&quot;    |    35.1 ms |    23.9 ms |     166.7 ms |  225.7 ms
3. Click &quot;Available only&quot;    |    91.2 ms |    22.5 ms |     166.7 ms |  280.4 ms
4. Click &quot;Book room&quot;         |    12.1 ms |     0.1 ms |      17.7 ms |   29.8 ms
=&gt; Old FID (first click inputDelay only): 4.2 ms [GOOD] | New INP (full page life): 280.4 ms [NEEDS_IMPR]

=== AFTER: Backend paginated (limit=20) + third-party deferred ===
Interaction                  | InputDelay | Processing | Present(est) | Total(ms)
-----------------------------+------------+------------+--------------+----------
1. Focus search box (idle)   |     2.1 ms |     0.0 ms |      17.2 ms |   19.3 ms
2. Click filter &quot;Block-1&quot;    |     4.1 ms |     0.0 ms |      17.2 ms |   21.3 ms
3. Click &quot;Available only&quot;    |     5.1 ms |     0.0 ms |      17.2 ms |   22.3 ms
4. Click &quot;Book room&quot;         |     3.1 ms |     0.0 ms |      17.7 ms |   20.8 ms
=&gt; Old FID (first click inputDelay only): 2.1 ms [GOOD] | New INP (full page life): 22.3 ms [GOOD]

Summary: BEFORE looked GOOD under old FID (4.2ms) while users suffered 280.4ms INP (NEEDS_IMPR).
After backend pagination + unblocking main thread: INP dropped 12.6x (280.4ms -&gt; 22.3ms, GOOD).</div>

<p>Look at that contradiction in <strong>BEFORE</strong>: old FID reported a shiny <strong><code>4.2 ms [GOOD]</code></strong> because interaction #1 occurred when the main thread was idle. Meanwhile, interaction #3 (&ldquo;Available only&rdquo;) took <strong><code>280.4 ms</code></strong> (<code>NEEDS_IMPR</code>), making the button feel visibly sluggish &mdash; and on a slower mobile CPU it easily crosses <code>500 ms (POOR)</code>. Once the backend paginated to 20 rooms/page (cutting payload 928&times; from <code>4,178.5 KB</code> to <code>4.5 KB</code>) and deferred non-critical scripts, INP dropped <strong>12.6&times;</strong> down to <strong><code>22.3 ms [GOOD]</code></strong>.</p>

<p>When a browser event handler genuinely must perform multi-step work (for example, updating UI feedback immediately before saving analytics), break long tasks (&gt; 50 ms) so the browser can paint the next frame right away (<em>this browser snippet is not executed here &mdash; it runs in browser clients; equivalent event-loop chunking mechanics are covered in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-6-6-sua-thuong-gap">Lesson 6.6</a> and <a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-3-bundle">Lesson 11.3</a></em>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Browser pattern: paint visual feedback first, then yield before non-urgent work</span>
async function yieldToMain() {
  if (globalThis.scheduler &amp;&amp; typeof globalThis.scheduler.yield === &#39;function&#39;) {
    return globalThis.scheduler.yield();
  }
  return new Promise((resolve) =&gt; setTimeout(resolve, 0));
}

async function onFilterClick(nextBuilding) {
  setSelectedBuilding(nextBuilding); <span class="tok-comment">// 1. Urgent UI update so the next frame paints fast</span>
  await yieldToMain();               <span class="tok-comment">// 2. Let browser paint immediately (keeps INP &lt;= 200ms)</span>
  recordFilterAnalytics(nextBuilding); <span class="tok-comment">// 3. Non-urgent work runs after paint</span>
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap &mdash; Testing interactivity on an empty staging database or clicking only one navbar link and declaring INP &ldquo;solved.&rdquo;</strong> On an empty staging table with 5 rooms, even an unpaginated <code>GET /api/rooms</code> returns 1 KB and feels instant. The day real data reaches 10,000 rows, filtering or sorting freezes mobile tabs for half a second. Always test INP against realistic data volumes and worst-case user interactions (search filters, table sorting, checkout/booking buttons).</p></div>

<h3>4. Demystifying CLS: unitless math, session windows, and backend media metadata (Demo 3)</h3>

<p>Developers often stare at a Lighthouse report saying <code>CLS = 0.31</code> and have no idea what <code>0.31</code> even means because it has no unit like milliseconds. The W3C Layout Instability API formula is surprisingly simple:</p>

<p><code>layout shift score = impact fraction &times; distance fraction</code></p>
<ul>
  <li><strong>Impact fraction:</strong> What fraction of the visible screen (viewport) was covered by the unstable elements before <em>plus</em> after the jump (their union). If a 520 px block on an 844 px phone screen shifts down by 220 px, the union covers <code>740 / 844 = 0.877</code> (87.7% of the screen!).</li>
  <li><strong>Distance fraction:</strong> How far the element moved divided by the screen&#39;s largest dimension (width or height): <code>220 / 844 = 0.261</code>.</li>
  <li><strong>Score for that single jump:</strong> <code>0.877 &times; 0.261 = 0.2285</code> &mdash; already nearly in the <code>POOR (&gt; 0.25)</code> zone from <strong>one</strong> unsized hero image!</li>
  <li><strong>Session Window rule:</strong> Google groups layout shifts that happen within <code>&le; 1 second</code> of each other into one window (capped at <code>5 seconds</code> max duration), sums the scores inside each window, and reports the <strong>largest session window</strong> as your page&#39;s CLS. (Intentional shifts within <code>500 ms</code> of a user click/tap are excluded so opening an accordion does not penalize you.)</li>
</ul>

<p><strong>Demo 3 &mdash; Computing exact W3C CLS scores and session windows on a 390&times;844 mobile viewport (real measurement):</strong> In <code>chay/perf-11-1-cwv/03-cls-layout-shift-math.mjs</code>, we model a realistic LabFlow mobile page load. In <strong>BEFORE</strong>, an R2 hero image lacks <code>width</code>/<code>height</code> attributes (<code>+220 px</code> shift at <code>650 ms</code>), a late <code>/api/banner</code> maintenance notice injects on top (<code>+72 px</code> at <code>1,150 ms</code>, within 1 second so it stacks into Window 1!), and a custom webfont reflows text (<code>+18 px</code> at <code>1,450 ms</code>), followed by a footer promo in a separate window at <code>3,200 ms</code>. In <strong>AFTER</strong>, the backend stores and returns image <code>width</code>/<code>height</code> in JSON metadata so HTML reserves exact <code>aspect-ratio</code> boxes, the banner fills a pre-reserved <code>72 px</code> skeleton (or renders as an overlay), and fallback font metrics match.</p>

<p><em>Measured on the authoring machine (macOS arm64, Node v26.8.1), deterministic calculation.</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-11-1-cwv/03-cls-layout-shift-math.mjs (core excerpt)</span>
const impactFraction = ev.shiftY === 0 ? 0 : unionArea / VIEWPORT_AREA;
const distanceFraction = Math.abs(ev.shiftY) / Math.max(VIEWPORT_W, VIEWPORT_H);
const score = impactFraction * distanceFraction;

<span class="tok-comment">// Session Window rule: new window if gap &gt; 1,000 ms or total span &gt; 5,000 ms</span>
if (current.count &gt; 0 &amp;&amp; (gap &gt; 1000 || span &gt; 5000)) {
  windows.push(current);
  current = { start: e.timeMs, end: e.timeMs, sum: 0, count: 0 };
}</code></pre>

<div class="out">Host: darwin arm64 | Node v26.8.1

=== BEFORE: Unsized R2 hero image + late API banner + font swap (viewport 390x844) ===
Time(ms) | Cause                              | ShiftY | Impact | Distance | Score
---------+------------------------------------+--------+--------+----------+-------
     650 | Hero image loads (no width/height) |  220px |  0.877 |    0.261 | 0.2285
    1150 | Late /api/banner injected on top   |   72px |  0.891 |    0.085 | 0.0760
    1450 | Custom webfont changes line height |   18px |  0.424 |    0.021 | 0.0090
    3200 | Footer promo loads (new window)    |   44px |  0.171 |    0.052 | 0.0089
Session windows: W1[650-1450ms]=0.3136, W2[3200-3200ms]=0.0089
=&gt; Final CLS = 0.3136 [POOR]

=== AFTER: Reserved image aspect-ratio + banner skeleton + font metrics (viewport 390x844) ===
Time(ms) | Cause                              | ShiftY | Impact | Distance | Score
---------+------------------------------------+--------+--------+----------+-------
     650 | Hero image loads (box reserved)    |    0px |  0.000 |    0.000 | 0.0000
    1150 | Banner fills 72px skeleton slot    |    0px |  0.000 |    0.000 | 0.0000
    1450 | Webfont matches fallback metrics   |    0px |  0.000 |    0.000 | 0.0000
Session windows: W1[650-1450ms]=0.0000
=&gt; Final CLS = 0.0000 [GOOD]

Result: CLS improved from 0.3136 (POOR) -&gt; 0.0000 (GOOD).</div>

<p>Notice the clean backend contract behind zero CLS: when users upload room photos to Cloudflare R2 (just like on <code>cuongthai.com</code>), your Express upload handler should inspect image dimensions (e.g., via <code>sharp</code> metadata) and save <code>width</code> and <code>height</code> in PostgreSQL alongside the R2 URL. Then SSR renders <code>&lt;img src=&quot;...&quot; width=&quot;960&quot; height=&quot;540&quot;&gt;</code> immediately on byte 1, guaranteeing the browser reserves the exact rectangle before a single image byte arrives.</p>

<h3>5. How Google scores Pass/Fail at p75 &mdash; and why averages lie again (Demo 4)</h3>

<p>Remember <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-1-do-tre">Lesson 1.1 (Latency: why the average lies)</a>? The exact same rule governs Core Web Vitals in Google&#39;s <strong>CrUX (Chrome User Experience Report)</strong> &mdash; the real-user field dataset Google uses for Search Console and page experience signals. Google does <strong>not</strong> check your mean LCP, and it does <strong>not</strong> fail you because one user on a 2G train had a 6-second load. Instead, it computes the <strong>75th percentile (<code>p75</code>)</strong> over a rolling 28-day window of real visits:</p>
<ul>
  <li>At least <strong>75% of real visits</strong> must experience <code>LCP &le; 2,500 ms</code>, <code>INP &le; 200 ms</code>, and <code>CLS &le; 0.1</code>.</li>
  <li>If <code>LCP p75</code> fails even while <code>INP</code> and <code>CLS</code> are spotless, the <strong>entire page FAILS</strong> Core Web Vitals.</li>
</ul>

<p><strong>Demo 4 &mdash; Real HTTP RUM collector showing Mean vs p75 and how fixing a backend cache-miss tail flips FAIL to PASS (real measurement):</strong> In <code>chay/perf-11-1-cwv/04-cwv-p75-aggregator.mjs</code> (port <code>127.0.0.1:19712</code>), we run a real HTTP endpoint <code>POST /api/rum-vitals</code> with schema/range validation (rejecting a poisoned bot beacon of <code>lcp: 999999</code> with <code>HTTP 400</code>) and ingest 200 real-user beacons per phase. In <strong>BEFORE</strong>, 68% of users get a fast edge cache HIT (~1.2&ndash;1.75 s LCP), while 32% hit an uncached origin on mobile 4G (~2.9&ndash;3.85 s LCP). In <strong>AFTER</strong>, enabling a Cloudflare Cache Rule for public pages alongside clean <code>Cache-Control</code> pass-through in <code>nginx</code> (or caching at the proxy/app layer) raises edge cache hits from 68% to 92%, and backend pagination trims INP.</p>

<p><em>Measured on the authoring machine (macOS arm64, Node v26.8.1), single run with deterministic beacon stream &mdash; your production distribution will differ.</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-11-1-cwv/04-cwv-p75-aggregator.mjs (core excerpt)</span>
<span class="tok-comment">// Basic anti-poisoning validation on public POST /api/rum-vitals endpoint</span>
if (
  typeof data.lcp !== &#39;number&#39; || data.lcp &lt; 0 || data.lcp &gt; 60_000 ||
  typeof data.inp !== &#39;number&#39; || data.inp &lt; 0 || data.inp &gt; 60_000 ||
  typeof data.cls !== &#39;number&#39; || data.cls &lt; 0 || data.cls &gt; 10
) {
  res.writeHead(400);
  res.end(&#39;Invalid metric range&#39;);
  return;
}</code></pre>

<div class="out">Host: darwin arm64 | Node v26.8.1
RUM Collector: POST http://127.0.0.1:19712/api/rum-vitals (anti-poisoning test -&gt; HTTP 400)

=== BEFORE (68% edge cache hit, unpaginated filter API) (n=200 real-user beacons) ===
Metric | Mean (TRAP) | p75 (Google CrUX) | Good Threshold | p75 Status
-------+-------------+-------------------+----------------+-----------
LCP    |     2091 ms |           3174 ms | &lt;= 2500 ms     | FAIL
INP    |      114 ms |            120 ms | &lt;= 200 ms      | GOOD
CLS    |       0.019 |             0.024 | &lt;= 0.100       | GOOD
=&gt; Overall CWV assessment (all 3 must be GOOD at p75): FAIL

=== AFTER  (92% edge cache hit, paginated filter API) (n=200 real-user beacons) ===
Metric | Mean (TRAP) | p75 (Google CrUX) | Good Threshold | p75 Status
-------+-------------+-------------------+----------------+-----------
LCP    |     1492 ms |           1510 ms | &lt;= 2500 ms     | GOOD
INP    |       85 ms |            100 ms | &lt;= 200 ms      | GOOD
CLS    |       0.017 |             0.025 | &lt;= 0.100       | GOOD
=&gt; Overall CWV assessment (all 3 must be GOOD at p75): PASS

Key insight: BEFORE had Mean LCP = 2091ms (&lt;= 2500ms, looked safe!), yet p75 LCP = 3174ms -&gt; FAIL.
After enabling edge Cache Rule + valid Cache-Control &amp; pagination: p75 LCP dropped 3174ms -&gt; 1510ms, p75 INP 120ms -&gt; 100ms -&gt; PASS.</div>

<p>Read that result twice: in <strong>BEFORE</strong>, the average LCP was <strong><code>2,091 ms</code></strong> (well under <code>2,500 ms</code>!), and both INP and CLS passed &mdash; yet the site <strong>FAILED</strong> Core Web Vitals because the 32% cache-miss tail pushed <strong><code>p75 LCP</code> to <code>3,174 ms</code></strong>! Fixing the backend/CDN cache hit ratio from 68% to 92% pushed the slow tail past the 75th percentile mark, dropping <code>p75 LCP</code> to <strong><code>1,510 ms (PASS)</code></strong> without redesigning a single component on the frontend. In <a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-2-lab-field">Lesson 11.2 (Lab vs field: Lighthouse, WebPageTest, RUM)</a> you will connect the real <code>web-vitals</code> browser library straight into a collector like this.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap &mdash; Running Lighthouse once on your MacBook Pro over gigabit fiber, seeing a 98/100 score, and wondering why Search Console marks your site &ldquo;Needs Improvement.&rdquo;</strong> Lighthouse is a single synthetic lab run (and by default does not even measure real multi-click INP!). Real students opening your app on 3-year-old Android phones over 4G with cold caches form the <code>p75</code> field score. Never trust a single unthrottled desktop score or a mean dashboard &mdash; always track real-user <code>p75</code> split by mobile vs desktop.</p></div>

<h3>6. &ldquo;What if&hellip;?&rdquo; scenarios, real incidents, and the attacker&#39;s angle</h3>

<h4>Three real-world &ldquo;What if&hellip;?&rdquo; scenarios</h4>
<ol>
  <li><strong>What if your Lighthouse LCP is 1.4 s on localhost, yet real mobile users report 3.6 s LCP?</strong> Compare the four LCP sub-parts between lab and field. On localhost, TTFB is ~5 ms and network transfer is near 0 ms. In production, a missing Cloudflare HTML cache rule, a slow PostgreSQL query under concurrent traffic (Demo 1), or an unoptimized 2 MB hero banner over 4G immediately blows past 2.5 s.</li>
  <li><strong>What if your team upgraded images to WebP with <code>fetchpriority=&quot;high&quot;</code>, yet LCP is still stuck at 3.2 s?</strong> Inspect <code>TTFB</code> and <code>Resource Load Delay</code> in DevTools Performance trace. Two classic causes: (a) backend TTFB itself is taking 2+ seconds (e.g., SSR waits on a slow third-party API before streaming any HTML); or (b) the hero image URL is only discovered <em>after</em> a client-side React <code>useEffect</code> fetches <code>/api/rooms</code>, creating a waterfall (covered in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-3-bundle">Lesson 11.3</a>).</li>
  <li><strong>What if your page has <code>LCP = 1.6 s</code> and <code>CLS = 0.01</code>, yet mobile users complain the booking button feels &ldquo;dead&rdquo; when tapped?</strong> Check <strong>INP</strong>, not LCP! A heavy hydration bundle, synchronous chart rendering, or parsing an unpaginated API payload on click (Demo 2) can freeze the main thread for 400&ndash;900 ms even after the initial page painted fast.</li>
</ol>

<h4>Real incidents &amp; lessons learned</h4>
<ul>
  <li><strong>HealthCare.gov (October 1, 2013):</strong> When the site launched under massive public traffic, backend bottlenecks, slow responses, and heavy frontend pages combined into extreme load delays and unresponsive forms for citizens trying to enroll. <em>Lesson:</em> Users do not separate &ldquo;slow backend&rdquo; from &ldquo;slow browser&rdquo; &mdash; end-to-end load testing must check both server TTFB and real page usability under peak load.</li>
  <li><strong>Cloudflare (November 18, 2025)</strong> (<a href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">official postmortem</a>): A Bot Management feature-file bug exceeded a preallocated limit in the FL2 edge proxy and triggered widespread <code>5xx</code> errors starting at 11:20 UTC. <em>Lesson:</em> Your edge/CDN sits directly in front of byte 1 (TTFB) for every browser &mdash; edge reliability and safe cache rules are part of your Core Web Vitals foundation.</li>
  <li><strong><code>cuongthai.com</code> (real operational lessons):</strong> Besides the real bug where <code>nginx</code> stamped <code>no-store</code> and swallowed Next.js <code>Cache-Control</code> headers on static assets (causing <code>cf-cache-status: BYPASS</code> back to the 6 GB VPS and adding origin load), Cloudflare cuts any stalled HTTP request after ~100&ndash;125 seconds with error <code>524</code>, proving why long-running SSR/AI work must stream or move off the critical page-load path.</li>
</ul>

<h4>The attacker&#39;s angle (security) and how to defend</h4>
<ul>
  <li><strong>Clickjacking &amp; UI redressing via layout shifts:</strong> High CLS is not just annoying &mdash; attackers deliberately exploit sudden layout shifts (or overlay invisible frames) so a button like &ldquo;Cancel&rdquo; slides out of the way right as the user taps, causing them to click &ldquo;Confirm Payment&rdquo; or &ldquo;Grant Permission.&rdquo; <em>Defense:</em> Eliminate unexpected shifts (<code>CLS &le; 0.1</code>) and send <code>Content-Security-Policy: frame-ancestors &#39;none&#39;</code> (or <code>&#39;self&#39;</code>) to block framing (<a href="/courses/web-security">Web Security</a>).</li>
  <li><strong>RUM telemetry poisoning &amp; endpoint flooding:</strong> Because <code>POST /api/rum-vitals</code> is usually unauthenticated so anonymous visitors can report metrics, bots can spam fake <code>LCP = 999999</code> beacons to trigger false pager alerts or flood your database with huge payloads. <em>Defense:</em> Cap request body size (<code>&le; 4 KB</code>), enforce strict allowlists and plausible numeric bounds (as demonstrated in Demo 4, returning <code>HTTP 400</code>), rate-limit per IP, and sample beacons on high-traffic pages.</li>
  <li><strong>Third-party script abuse (supply-chain &amp; INP sabotage):</strong> Dropping unvetted ad, chat, or analytics scripts onto your page not only burns main-thread CPU and wrecks INP, it also grants third-party code full access to your DOM (risking credential/card skimming). <em>Defense:</em> Audit every third-party script, load non-critical scripts asynchronously, enforce strict <code>Content-Security-Policy</code> (CSP), and use Subresource Integrity (SRI) hashes where applicable.</li>
</ul>

<h3>How companies do this in production</h3>

<p>Mature engineering teams do not treat Core Web Vitals as &ldquo;an SEO chore for interns.&rdquo; Backend, frontend, and SRE share one end-to-end budget:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Split LCP ownership with <code>Server-Timing</code></div><div class="lz-nsub">Backend responses emit a <code>Server-Timing: db;dur=14, cache;desc=&quot;HIT&quot;</code> header so Chrome DevTools and RUM immediately tell whether a slow LCP came from PostgreSQL, cache MISS, or browser rendering.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Set shared <code>p75</code> SLOs per critical page template</div><div class="lz-nsub">Instead of one global site average, teams set separate <code>p75</code> targets for high-value routes (landing page, search/catalog, product/room detail, checkout) split by mobile and desktop.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Correlate RUM vitals with backend load tests</div><div class="lz-nsub">Before flash sales or peak registration days, teams run k6 load on staging while measuring TTFB and browser vitals side by side so N+1 regressions or pool exhaustion never silently ruin LCP.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Gate pull requests with performance budgets &amp; Lighthouse CI</div><div class="lz-nsub">Every PR checks JS bundle KB budgets, image dimension attributes, and median lab metrics in CI (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-4-lighthouse-ci">Lesson 11.4</a>), while 28-day RUM/CrUX tracks real-world truth.</div></div></div>
</div>

<h3>What interviewers will ask</h3>

<ol>
  <li><strong>[Intern / Fresher] What are the three Core Web Vitals today, what are their &ldquo;Good&rdquo; thresholds, and what changed in 2024?</strong>
    <ul>
      <li><em>Short model answer:</em> The three Core Web Vitals are <strong>LCP</strong> (loading, Good <code>&le; 2.5 s</code>), <strong>INP</strong> (responsiveness, Good <code>&le; 200 ms</code>), and <strong>CLS</strong> (visual stability, Good <code>&le; 0.1</code>), all evaluated at the <strong>75th percentile (<code>p75</code>)</strong> of real-user loads. In <strong>March 2024</strong>, Google replaced <strong>FID</strong> with <strong>INP</strong> because FID only measured input delay on the very first interaction, ignoring event-handler processing, frame paint time, and all later interactions.</li>
      <li><em>Follow-up &ldquo;Why?&rdquo;:</em> Why does Google use <code>p75</code> instead of the average (mean)? (Because averages hide slow tails &mdash; a 30% cache-miss or slow-4G tail can leave mean LCP under 2.5 s while failing <code>p75</code>, as Demo 4 showed.)</li>
      <li><em>Common mistake:</em> Still listing <code>FID &le; 100 ms</code> as a current Core Web Vital, or forgetting that CLS is unitless (saying &ldquo;0.1 seconds&rdquo;).</li>
    </ul>
  </li>
  <li><strong>[Junior, 1&ndash;2 years] You are a backend Node.js/Java engineer. Why should you care about LCP and INP if you never write CSS?</strong>
    <ul>
      <li><em>Short model answer:</em> Because <strong>TTFB is the first sub-part of LCP</strong> &mdash; if an unindexed query, N+1 loop, or broken CDN cache makes SSR TTFB take 1.8 seconds, the frontend cannot hit a 2.5-second LCP no matter how well images are optimized. Likewise, returning massive unpaginated JSON responses directly hurts <strong>INP</strong> (slow <code>JSON.parse</code> and DOM updates on mobile main threads), and omitting image <code>width</code>/<code>height</code> metadata from media APIs contributes to <strong>CLS</strong>.</li>
      <li><em>Follow-up &ldquo;Why?&rdquo;:</em> How can your backend prove quickly in DevTools whether TTFB was spent in the database or the network? (Emit the standard HTTP <code>Server-Timing</code> header with DB/cache durations and verify <code>cf-cache-status</code>.)</li>
      <li><em>Common mistake:</em> Answering &ldquo;Core Web Vitals are purely frontend/SEO&rdquo; &mdash; an immediate red flag for full-stack and backend roles.</li>
    </ul>
  </li>
  <li><strong>[Mid, 2&ndash;3 years] Our mobile LCP is 3.4 seconds at p75 even though the hero image is a tiny 85 KB WebP with <code>fetchpriority=&quot;high&quot;</code>. Walk through how you diagnose it.</strong>
    <ul>
      <li><em>Short model answer:</em> Break LCP into its four sub-parts: (1) check <strong>TTFB</strong> first (is the HTML hitting origin instead of edge cache, or waiting on slow SQL/SSR?); (2) check <strong>Resource Load Delay</strong> (is the hero image URL hidden behind a client-side JS fetch or <code>useEffect</code> waterfall instead of being in initial SSR HTML?); (3) check <strong>Resource Load Duration</strong> (connection reuse/HTTP/2, R2/CDN region); (4) check <strong>Element Render Delay</strong> (render-blocking CSS or heavy JS hydration blocking paint). Fix the biggest slice first, then re-measure.</li>
      <li><em>Follow-up &ldquo;Why?&rdquo;:</em> Why does putting <code>loading=&quot;lazy&quot;</code> on the above-the-fold hero image hurt LCP? (Because the browser delays fetching the hero image until layout/JS runs, inflating Resource Load Delay.)</li>
      <li><em>Common mistake:</em> Blindly suggesting &ldquo;compress the image further&rdquo; without checking which of the four LCP sub-parts actually holds the 3.4 seconds.</li>
    </ul>
  </li>
  <li><strong>[Senior / SRE, 3+ years] Search Console shows our site failed Core Web Vitals at p75 even though our internal dashboard shows average LCP = 2.0 s and Lighthouse CI passes at 95/100 on every PR. How do you explain and fix this?</strong>
    <ul>
      <li><em>Short model answer:</em> Two classic measurement gaps: (1) <strong>Mean vs p75</strong> &mdash; a bimodal distribution (fast cached/Wi-Fi users + 25&ndash;35% slow mobile/cache-miss users) yields a healthy average but a failing <code>p75</code>; (2) <strong>Lab vs Field</strong> &mdash; Lighthouse CI runs a synthetic desktop/simulated check on warm/clean pages without real multi-click INP or real 4G variance. Fix: deploy RUM (<code>web-vitals</code>) tagged with route, device class, and cache status (<code>HIT</code>/<code>MISS</code>), isolate the slow quartile (often cache-miss TTFB or mobile INP on heavy lists), fix the root bottleneck, and alert on <code>p75</code> rather than averages.</li>
      <li><em>Follow-up &ldquo;Why?&rdquo;:</em> How do you protect a public RUM beacon endpoint from skewing your <code>p75</code> dashboards? (Strict body size cap, schema/range validation, rate limiting, and origin/sampling controls.)</li>
      <li><em>Common mistake:</em> Telling the product manager &ldquo;Lighthouse is 95 so Google Search Console must be buggy.&rdquo;</li>
    </ul>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li>Run Demo 1 (<code>node chay/perf-11-1-cwv/01-ttfb-eats-lcp-budget.mjs</code>). Record <code>Local TTFB p75</code>, <code>Est LCP p75</code>, and <code>TTFB%</code> across all three phases. Then edit <code>CONCURRENCY</code> from <code>24</code> to <code>6</code> (lower load) and <code>HERO_IMAGE_BYTES</code> from <code>180_000</code> to <code>1_500_000</code> (an unoptimized 1.5 MB PNG hero) &mdash; re-run and observe how even with a fast cached backend, an oversized image eats 1,200+ ms of Resource Load Duration! (Restore the original values afterward.)</li>
  <li>Run Demo 2 (<code>node chay/perf-11-1-cwv/02-fid-vs-inp-simulation.mjs</code>). Verify that BEFORE shows <code>Old FID: GOOD</code> while <code>New INP</code> fails the <code>200 ms</code> threshold, and AFTER drops INP by more than 10&times;. Notice how cutting <code>BLOATED_JSON</code> (18,000 rooms) down to <code>PAGINATED_JSON</code> (20 rooms) shrinks both <code>Processing</code> and <code>Present(est)</code>.</li>
  <li>Run Demo 3 (<code>node chay/perf-11-1-cwv/03-cls-layout-shift-math.mjs</code>). Experiment by changing the <code>timeMs</code> of the late banner (<code>1150</code>) to <code>2200</code> (more than 1,000 ms after the 650 ms hero shift) &mdash; observe how the session window splits into two windows and changes the final CLS score, even though fixing <code>shiftY = 0</code> with reserved boxes is the only real cure.</li>
  <li>Run Demo 4 (<code>node chay/perf-11-1-cwv/04-cwv-p75-aggregator.mjs</code>). Check that the poisoned beacon returns <code>HTTP 400</code>, and compare <code>Mean (TRAP)</code> vs <code>p75 (Google CrUX)</code>. Then inspect one real page of your own project (or LabFlow) in Chrome DevTools Network tab: measure its actual HTML TTFB and write a 4-line LCP budget table (<code>TTFB + Load Delay + Load Duration + Render Delay &le; 2,500 ms</code>).</li>
</ol>
<p><strong>Done when:</strong> All four scripts exit with code 0 on your machine, you have reproduced the oversized-hero experiment in Demo 1, observed session-window splitting in Demo 3, confirmed <code>HTTP 400</code> anti-poisoning and <code>FAIL &rarr; PASS</code> at <code>p75</code> in Demo 4, and written a concrete 4-part LCP budget for one route in your own app.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Core Web Vitals (CWV)</span><span class="v">Google&#39;s three user-centric browser performance metrics &mdash; LCP, INP, and CLS &mdash; evaluated at the 75th percentile (<code>p75</code>) of real visits.</span></div>
<div class="kv"><span class="k">LCP (Largest Contentful Paint)</span><span class="v">Time until the largest visible content element (hero image or headline block) finishes painting; Good <code>&le; 2.5 s</code>.</span></div>
<div class="kv"><span class="k">INP (Interaction to Next Paint)</span><span class="v">Responsiveness metric that replaced FID in March 2024; measures full delay (input + processing + presentation) from user interaction to next painted frame across the whole visit; Good <code>&le; 200 ms</code>.</span></div>
<div class="kv"><span class="k">FID (First Input Delay)</span><span class="v">Retired metric (replaced by INP in 03/2024) that only measured main-thread wait time before the very first interaction&#39;s handler started.</span></div>
<div class="kv"><span class="k">CLS (Cumulative Layout Shift)</span><span class="v">Unitless measure of unexpected visual movement (<code>impact fraction &times; distance fraction</code>), summed inside the worst 5-second session window; Good <code>&le; 0.1</code>.</span></div>
<div class="kv"><span class="k">TTFB (Time to First Byte)</span><span class="v">Time from navigation start until the first byte of HTML arrives; supporting metric (<code>&le; 800 ms</code> guide) that forms Sub-part 1 of LCP.</span></div>
<div class="kv"><span class="k">CrUX (Chrome User Experience Report)</span><span class="v">Google&#39;s public 28-day field dataset of real Chrome user Core Web Vitals evaluated at <code>p75</code>.</span></div>
<div class="kv"><span class="k">Session Window (CLS)</span><span class="v">A burst of layout shifts separated by <code>&le; 1 s</code> gaps lasting at most <code>5 s</code>; CLS reports the highest-scoring window of the visit.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Core Web Vitals measure what users actually feel in the browser via three metrics at <strong><code>p75</code></strong>: <strong>LCP &le; 2.5 s</strong> (loading), <strong>INP &le; 200 ms</strong> (responsiveness), and <strong>CLS &le; 0.1</strong> (visual stability); all three must be Good for a page to pass.</li>
  <li><strong>INP officially replaced FID in March 2024</strong> because FID only measured input delay on the first interaction and hid heavy event-handler processing and slow repaints later in the visit (Demo 2: FID <code>4.2 ms [GOOD]</code> vs INP <code>280.4 ms [NEEDS_IMPR]</code>, cut 12.6&times; to <code>22.3 ms</code> via backend pagination).</li>
  <li><strong>Backend owns half the LCP battle through TTFB:</strong> LCP splits into <code>TTFB + Resource Load Delay + Resource Load Duration + Element Render Delay</code>. In Demo 1, an unindexed N+1 SSR page consumed <strong>83%</strong> of a <code>5,286 ms</code> LCP; fixing SQL/index + caching cut local TTFB <code>p75</code> 356.5&times; and rescued LCP to <code>516 ms [GOOD]</code>.</li>
  <li><strong>CLS is deterministic math</strong> (<code>impact &times; distance</code> summed per 5-second session window): returning image <code>width</code>/<code>height</code> metadata from your backend and reserving banner skeletons reduced CLS from <code>0.3136 [POOR]</code> to <code>0.0000 [GOOD]</code> (Demo 3).</li>
  <li><strong>Mean dashboards and unthrottled localhost tests lie:</strong> Demo 4 proved a site can show Mean LCP <code>2,091 ms</code> while still failing <code>p75</code> at <code>3,174 ms</code>; improving edge cache hits from 68% to 92% flipped <code>p75</code> straight to <code>PASS</code>.</li>
  <li>For deep SEO-focused template fixes, continue later in <a href="/courses/seo-analytics">SEO &amp; Analytics</a> Chapter 4; right next in this course, learn how to separate synthetic lab tests from real-user field telemetry in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-2-lab-field">Lesson 11.2 (Lab vs field: Lighthouse, WebPageTest, RUM)</a>.</li>
</ul>

<a class="link-card" href="https://web.dev/articles/vitals" target="_blank" rel="noopener">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">web.dev &mdash; Web Vitals (Official Google Documentation)</span><span class="lc-sub">Authoritative thresholds, LCP 4-part breakdown, March 2024 INP transition, CLS session windows, and p75 CrUX rules.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs &mdash; HTTP (Cache-Control, Server-Timing &amp; Preload)</span><span class="lc-sub">Reference for HTTP headers that cut TTFB and expose backend DB/cache timings directly inside browser DevTools.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book &mdash; Monitoring Distributed Systems</span><span class="lc-sub">Why percentile-based latency targets beat averages when aligning backend SLOs with real user experience.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Documentation (http, perf_hooks, sqlite)</span><span class="lc-sub">Direct reference for the measurement APIs used across all four runnable demos in this lesson.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Official Postmortem (18 November 2025 Outage)</span><span class="lc-sub">Real incident showing how edge proxy health sits directly ahead of browser TTFB for all web traffic.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 11 &middot; Bài 11.1 &middot; Hiệu năng frontend nhập môn</span>
<h2>API của bạn đạt p95 15 ms mà người dùng vẫn kêu lag: Core Web Vitals (LCP, INP, CLS) và vì sao backend quyết định nửa trận đấu ở trình duyệt</h2>
<p class="lead">Từ Chương 1 đến Chương 10, bạn đã tối ưu kịch bản k6, flame graph Node.js, thread pool JVM, chỉ mục PostgreSQL, bộ đệm Redis, keep-alive nginx và tài nguyên Linux. Nhưng người dùng thật không bao giờ mở Grafana xem biểu đồ API của bạn &mdash; họ cảm nhận hiệu năng ngay trên trình duyệt điện thoại tầm trung qua sóng 4G. Trong bài này, bạn sẽ nắm trọn bộ ba chỉ số <strong>Core Web Vitals</strong> (Chỉ số sống còn cốt lõi của web) &mdash; <strong>LCP</strong>, <strong>INP</strong> (chính thức thay thế FID từ tháng 03/2024) và <strong>CLS</strong> &mdash; thuộc nằm lòng ngưỡng <code>p75</code> tốt/cần cải thiện/kém, và tự tay đo thật qua 4 demo Node.js để chứng minh cách <strong>TTFB</strong> của backend, payload JSON không phân trang, ảnh thiếu kích thước và đuôi trượt cache quyết định trực tiếp trang của bạn Đậu hay Trượt Core Web Vitals.</p>

<h3>1. Core Web Vitals trong một bức tranh &mdash; và phần bạn đã học ở khoá Next.js</h3>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/nextjs/learn?lessonSlug=nextjs-17-5-core-web-vitals">Next.js 17.5 &mdash; Core Web Vitals: Google đo &ldquo;tốt&rdquo; thế nào</a>, <a href="/courses/nextjs/learn?lessonSlug=nextjs-18-2-next-image">Next.js 18.2 &mdash; Component Image</a>, <a href="/courses/nextjs/learn?lessonSlug=nextjs-18-3-it-javascript">Next.js 18.3 &mdash; Gửi ít JavaScript hơn</a>, <a href="/courses/nextjs/learn?lessonSlug=nextjs-18-4-fonts-assets">Next.js 18.4 &mdash; Font và tài nguyên tĩnh</a> và <a href="/courses/interview-prep/learn?lessonSlug=pv-6-3-trinh-duyet">Interview Prep 6.3 &mdash; Trình duyệt, HTML/CSS và hiệu năng</a>: các bài đó đã giới thiệu cách dùng component Next.js và đường render trình duyệt. Ở đây ta <strong>không</strong> giảng lại cú pháp React/Next.js &mdash; mà tập trung đúng góc nhìn <strong>kỹ sư hiệu năng &amp; load testing</strong>: toán học của từng chỉ số, cú chuyển đổi FID &rarr; INP tháng 03/2024, luật chấm <code>p75</code> dưới tải thật và cách backend/hạ tầng tác động thẳng vào ngân sách trình duyệt.</p></div>

<p>Chi tiết tối ưu sâu cho SEO, giao diện, hydration và báo cáo Google Search Console sẽ học kỹ ở <a href="/courses/seo-analytics">SEO &amp; Analytics</a> Chương 4 (<a href="/courses/seo-analytics/learn?lessonSlug=seo-4-1-cwv">4.1</a>, <a href="/courses/seo-analytics/learn?lessonSlug=seo-4-3-sua-lcp-cls">4.3</a>, <a href="/courses/seo-analytics/learn?lessonSlug=seo-4-4-sua-inp">4.4</a>).</p>

<p><strong>Liên tưởng đời thường &mdash; quán phở giờ trưa quen thuộc:</strong> Hình dung một sinh viên bước vào quán phở lúc 12 giờ trưa gọi món:</p>
<ul>
  <li><strong>TTFB (Time to First Byte &mdash; Thời gian nhận byte đầu tiên)</strong> là khoảng chờ từ lúc gọi món đến lúc nghe tiếng đầu bếp bắt đầu múc nước dùng &mdash; bát phở chưa ra tới bàn, nhưng đó là dấu hiệu đầu tiên cho thấy bếp đã xử lý xong đơn.</li>
  <li><strong>LCP (Largest Contentful Paint &mdash; Thời điểm vẽ phần tử nội dung lớn nhất)</strong> là lúc <em>bát phở chính</em> được đặt lên bàn &mdash; không tính đĩa chanh ớt mang ra trước (giống như cái logo nhỏ xíu trên thanh điều hướng không phải là LCP!).</li>
  <li><strong>INP (Interaction to Next Paint &mdash; Độ trễ từ lúc tương tác tới khung hình kế tiếp)</strong> là thời gian nhân viên quay lại đáp ứng <em>mỗi lần</em> bạn giơ tay xin thêm tương ớt hay gọi tính tiền trong suốt bữa ăn. Nếu nhân viên đang bận rửa cả chồng bát lớn không ngẩng đầu lên được (luồng chính trình duyệt bị chặn), bạn thấy quán &ldquo;đơ&rdquo;. Chỉ số cũ <strong>FID (First Input Delay &mdash; Độ trễ đầu vào đầu tiên)</strong> ngày xưa chỉ bấm giờ mỗi cú vẫy tay <em>đầu tiên</em> lúc mới ngồi xuống, rồi mặc kệ cả bữa ăn sau đó!</li>
  <li><strong>CLS (Cumulative Layout Shift &mdash; Độ dịch chuyển bố cục tích luỹ)</strong> là độ ổn định hình ảnh: đúng lúc bạn vừa đưa đũa gắp miếng thịt bò, nhân viên bỗng nhét thêm khay trà đá lên đầu bàn làm bát phở trượt lệch đi, thế là bạn gắp nhầm vào đĩa ớt!</li>
</ul>

<p>Google chấm cả ba chỉ số Core Web Vitals ở <strong>phân vị thứ 75 (<code>p75</code>)</strong> của các lượt truy cập thực tế (tách riêng điện thoại di động và máy tính). Một trang chỉ được tính là <strong>ĐẠT (PASS)</strong> Core Web Vitals khi <strong>cả ba chỉ số</strong> ở <code>p75</code> đều nằm trong mức <strong>Tốt (Good)</strong>:</p>

<table>
  <thead>
    <tr>
      <th>Chỉ số</th>
      <th>Đo trải nghiệm gì</th>
      <th>Tốt (ở p75)</th>
      <th>Cần cải thiện</th>
      <th>Kém</th>
      <th>Đòn bẩy trực tiếp từ backend &amp; hạ tầng</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>LCP</strong><br>Largest Contentful Paint</td>
      <td>Tốc độ tải: lúc ảnh lớn nhất, khung poster video hoặc khối chữ chính vẽ xong trên màn hình</td>
      <td><code>&le; 2,5 giây</code><br>(<code>2.500 ms</code>)</td>
      <td><code>&gt; 2,5 s &ndash; 4,0 s</code></td>
      <td><code>&gt; 4,0 giây</code></td>
      <td><strong>TTFB</strong> (SQL, N+1, cache Redis/Cloudflare, keep-alive nginx, SSR streaming) &amp; giao ảnh qua R2</td>
    </tr>
    <tr>
      <td><strong>INP</strong><br>Interaction to Next Paint<br><em>(thay FID từ 03/2024)</em></td>
      <td>Độ mượt phản hồi: độ trễ tệ nhất (hoặc ~p98) từ lúc bấm/gõ tới khi khung hình mới vẽ xong suốt vòng đời trang</td>
      <td><code>&le; 200 ms</code></td>
      <td><code>&gt; 200 ms &ndash; 500 ms</code></td>
      <td><code>&gt; 500 ms</code></td>
      <td>Phân trang, giữ payload API JSON gọn (giảm công <code>JSON.parse</code> + cập nhật DOM trên main thread)</td>
    </tr>
    <tr>
      <td><strong>CLS</strong><br>Cumulative Layout Shift</td>
      <td>Độ ổn định bố cục: tổng lớn nhất trong một cửa sổ phiên của các cú nhảy phần tử bất ngờ (không đơn vị)</td>
      <td><code>&le; 0,1</code></td>
      <td><code>&gt; 0,1 &ndash; 0,25</code></td>
      <td><code>&gt; 0,25</code></td>
      <td>API/CSDL trả kèm <code>width</code>/<code>height</code> ảnh R2 để giao diện giữ sẵn khung trống trước khi ảnh tải xong</td>
    </tr>
    <tr>
      <td><strong>TTFB</strong> <em>(chỉ số bổ trợ)</em><br>Time to First Byte</td>
      <td>Độ sẵn sàng máy chủ &amp; mạng: từ lúc bấm link tới khi byte HTML đầu tiên tới trình duyệt</td>
      <td><code>&le; 800 ms</code> <em>(mốc web.dev)</em></td>
      <td><code>&gt; 800 ms &ndash; 1.800 ms</code></td>
      <td><code>&gt; 1.800 ms</code></td>
      <td>100% do DNS, TLS, Cloudflare cache biên, nginx, app Node/Java và PostgreSQL quyết định</td>
    </tr>
  </tbody>
</table>

<p>Sai lầm phổ biến nhất ở các nhóm phát triển là chia cắt trách nhiệm kiểu &ldquo;backend chỉ lo API nhanh, Core Web Vitals là việc của frontend&rdquo;. Thực tế, quyết định ở tầng backend chảy thẳng vào cả ba chỉ số:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Backend &rarr; LCP</span><span class="lz-t">TTFB ăn đồng hồ 2.500 ms trước tiên</span><span class="lz-d">Trình duyệt thậm chí chưa biết ảnh hero nằm ở đâu cho tới khi byte HTML đầu tiên về tới máy. Mọi mili-giây mất vì SQL chậm, N+1 hay trượt cache CDN đều trừ thẳng vào LCP.</span></div>
<div class="lz-step"><span class="lz-k">Backend &rarr; INP</span><span class="lz-t">JSON phình to làm đơ luồng chính</span><span class="lz-d">Trả 18.000 dòng không phân trang buộc trình duyệt giải mã nhiều MB JSON và dựng lại hàng nghìn nút DOM đồng bộ ngay khoảnh khắc người dùng bấm nút lọc.</span></div>
<div class="lz-step"><span class="lz-k">Backend &rarr; CLS</span><span class="lz-t">Thiếu kích thước ảnh &amp; banner trễ</span><span class="lz-d">API ảnh R2 quên trả <code>width</code>/<code>height</code>, hoặc banner thông báo trả về trễ 1 giây rồi chèn lên đầu trang đẩy toàn bộ nút bấm tụt xuống dưới ngón tay người dùng.</span></div>
</div>

<h3>2. Liên hệ sống còn với backend: TTFB ăn sạch ngân sách LCP như thế nào (Demo 1)</h3>

<p>Để chẩn đoán LCP chậm như một kỹ sư hiệu năng thay vì đoán mò, hãy chẻ LCP ra đúng <strong>4 mảnh ghép nối tiếp nhau</strong> theo tài liệu <code>web.dev</code>. Cả bốn mảnh cộng lại phải nằm gọn trong <strong>2.500 ms</strong> ở <code>p75</code>:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1. TTFB (Time to First Byte)</span><span class="lz-v"><strong>Mảnh của backend &amp; đường mạng:</strong> tra DNS + bắt tay TCP/TLS + proxy Cloudflare/nginx + dựng HTML SSR (Express/Next.js/Spring Boot + PostgreSQL/Redis). Mục tiêu thực tế: <code>&le; 400&ndash;800 ms</code> (~20&ndash;40% tổng LCP).</span></div>
<div class="lz-layer"><span class="lz-k">2. Resource Load Delay (Trễ bắt đầu tải)</span><span class="lz-v"><strong>Khoảng trễ phát hiện tài nguyên:</strong> từ lúc HTML về tới khi trình duyệt bắt đầu kéo ảnh LCP. Gần <code>0&ndash;150 ms</code> nếu ảnh hero nằm sẵn trong HTML đầu với <code>fetchpriority=&quot;high&quot;</code>; vọt lên <code>500&ndash;1.500+ ms</code> nếu giấu sau file JS hoặc gọi API client!</span></div>
<div class="lz-layer"><span class="lz-k">3. Resource Load Duration (Thời gian tải)</span><span class="lz-v"><strong>Thời gian truyền dây:</strong> tải byte ảnh/font qua mạng 4G. Phụ thuộc dung lượng tệp (WebP/AVIF vs ảnh PNG thô 3 MB), ghép kênh HTTP/2 (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-4-mang-nginx">Bài 10.4</a>) và độ gần của CDN/R2.</span></div>
<div class="lz-layer"><span class="lz-k">4. Element Render Delay (Trễ vẽ hình)</span><span class="lz-v"><strong>Chờ sơn ra màn hình:</strong> ảnh đã tải xong nhưng trình duyệt chưa vẽ được vì CSS chặn render hoặc JavaScript hydration đang chiếm cứng luồng chính. Mục tiêu: <code>&le; 100&ndash;200 ms</code>.</span></div>
</div>

<p>Làm phép trừ tàn nhẫn trên ngân sách <code>2.500 ms</code>: nếu trang SSR của bạn mất <code>1.900 ms</code> TTFB lúc giờ cao điểm vì dính truy vấn N+1 (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-3-n-cong-1">Bài 8.3</a>) hoặc mất cache CDN (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-3-cdn">Bài 9.3</a>), đội frontend chỉ còn vỏn vẹn <strong>600 ms</strong> cho cả việc phát hiện ảnh, tải ảnh qua 4G, đọc CSS và vẽ lên màn hình. Dù frontend nén ảnh giỏi cỡ nào cũng không thể cứu nổi một ngân sách đã bị TTFB ăn sạch từ vòng gửi xe.</p>

<div class="note-ct"><strong>Bài học kiến trúc thật từ <code>cuongthai.com</code>:</strong> Trên <code>cuongthai.com</code> (Cloudflare &rarr; nginx &rarr; Docker Compose trên một VPS 6 GB RAM gồm Next.js + Express + PostgreSQL + Redis, còn ảnh/video đặt trên Cloudflare R2), đã từng xảy ra sự cố vận hành thật: <strong><code>nginx</code> dán <code>Cache-Control: no-store</code> nuốt mất header <code>Cache-Control</code> mà Next.js phát ra cho tài nguyên tĩnh</strong> (gồm 94 MB dưới <code>/playground/**</code> và các tệp trong <code>public/</code>, đã phân tích ở <a href="/courses/deploy-vps/learn?lessonSlug=deploy-12-4-cdn-tep-tinh">Deploy VPS 12.4</a> và <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-3-cdn">Bài 9.3</a>). Nhóm tài nguyên tĩnh đó bị trả <code>cf-cache-status: BYPASS</code>, buộc trình duyệt và CDN phải tải lại từ chính VPS 6 GB, làm tăng tải máy gốc. Còn với <strong>HTML SSR</strong>, cần tách bạch cơ chế của Cloudflare: mặc định Cloudflare <strong>không</strong> cache HTML (luôn ở trạng thái <code>cf-cache-status: DYNAMIC</code> ngay cả khi <code>nginx</code> không nuốt header). Muốn biên Cloudflare cache được HTML công khai để giảm TTFB, bạn phải cấu hình đồng thời <strong>Cloudflare Cache Rule</strong> hợp lệ <em>kết hợp</em> không để <code>nginx</code> ghi đè <code>Cache-Control</code> &mdash; nếu thiếu một trong hai, mọi lượt tải HTML vẫn đập thẳng về VPS 6 GB và dễ đẩy LCP di động vượt mốc 2,5 giây khi có tải.</div>

<p><strong>Demo 1 &mdash; Đo thật TTFB của trang SSR dưới tải đồng thời và tính tỷ trọng nó ăn vào ngân sách LCP 2.500 ms (phép đo thật):</strong> Trong <code>chay/perf-11-1-cwv/01-ttfb-eats-lcp-budget.mjs</code> (cổng <code>127.0.0.1:19711</code>, mô hình đóng <code>concurrency=24</code>, <code>48</code> request/pha), ta khởi tạo một cơ sở dữ liệu <code>node:sqlite</code> thật trong RAM gồm <strong>200 phòng lab và 120.000 lượt đặt phòng</strong>, phục vụ trang SSR <code>/rooms</code> của LabFlow qua ba trạng thái backend: (1) <strong>BEFORE</strong>: lỗi N+1 điển hình (1 câu lấy 20 phòng + 20 câu <code>COUNT</code> không có chỉ mục) kèm ảnh hero giấu sau JS; (2) <strong>AFTER</strong>: thêm chỉ mục B-tree ghép + gộp thành 1 câu <code>LEFT JOIN GROUP BY</code> + gắn <code>&lt;link rel=&quot;preload&quot;&gt;</code>; (3) <strong>BEST</strong>: giữ truy vấn có chỉ mục + thêm bộ đệm TTL/biên 10 giây. Để tránh ảo giác localhost, script cộng minh bạch giả định mạng di động 4G (<code>+160 ms</code> RTT WAN/TLS tới origin hoặc <code>+40 ms</code> tới biên CDN, cộng <code>224 ms</code> tải ảnh hero WebP <code>180 KB</code> ở 10 Mbps + 80 ms RTT).</p>

<p><em>Đo trên máy soạn (macOS arm64, Node v26.8.1), một lần chạy &mdash; máy bạn sẽ khác.</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-11-1-cwv/01-ttfb-eats-lcp-budget.mjs (trích lõi)</span>
<span class="tok-comment">// BEFORE: SSR chạy 1 câu lấy 20 phòng + 20 câu COUNT(*) không index (N+1) trước khi gửi byte HTML đầu tiên</span>
const rooms = queryRooms.all(&#39;HCM&#39;);
const rows = rooms.map((rm) =&gt; {
  const c = queryCountPerRoom.get(&#39;HCM&#39;, rm.room_code, &#39;2026-12-15&#39;);
  return { ...rm, total: c.total };
});

<span class="tok-comment">// AFTER: thêm chỉ mục B-tree ghép + 1 câu LEFT JOIN GROUP BY + preload ảnh hero trong &lt;head&gt;</span>
db.exec(&#39;CREATE INDEX idx_bookings_lookup ON bookings (campus, slot_date, status, room_code);&#39;);
<span class="tok-comment">// BEST: trả HTML từ bộ đệm kèm Cache-Control: public, max-age=10, stale-while-revalidate=30</span></code></pre>

<div class="out">Host: darwin arm64 | Node v26.8.1
Load model: CLOSED MODEL (concurrency=24, 48 reqs/phase) | SQLite 120,000 bookings | Port 127.0.0.1:19711
4G model assumptions: +160ms WAN/TLS RTT (origin) or +40ms (edge cache), hero=180KB @ 10Mbps (224ms)

Phase                                | Local TTFB p50 | Local TTFB p75 | Local TTFB p95 | Est 4G TTFB p75 | Est LCP p75 | TTFB% | CWV
-------------------------------------+----------------+----------------+----------------+-----------------+-------------+-------+-----------
1. BEFORE (N+1 no index + JS hero)   |      1144.9 ms |      4242.4 ms |      5362.1 ms |         4402 ms |     5286 ms |   83% | POOR
2. AFTER  (Index+JOIN + preload)     |         2.0 ms |        13.4 ms |        15.1 ms |          173 ms |      637 ms |   27% | GOOD
3. BEST   (Index + TTL/Edge cache)   |         1.0 ms |        11.9 ms |        12.6 ms |           52 ms |      516 ms |   10% | GOOD

Result: Local TTFB p75 dropped 315.7x after fixing N+1 &amp; index (4242.4ms -&gt; 13.4ms) and 356.5x with TTL cache (4242.4ms -&gt; 11.9ms).
Budget impact: Est LCP p75 dropped from 5286ms (POOR, TTFB ate 83%!) -&gt; 637ms (GOOD) -&gt; 516ms (GOOD).</div>

<p>Nhìn kỹ dòng 1 so với dòng 2 và dòng 3. Ở dòng 1, chỉ mới 24 người dùng đồng thời mà trang SSR dính N+1 thiếu chỉ mục đã đẩy <code>Local TTFB p75</code> vọt lên <strong><code>4.242,4 ms</code></strong> &mdash; riêng TTFB đã nuốt gọn <strong>83%</strong> của tổng <code>5.286 ms</code> LCP (mức <code>POOR</code> / Kém). Lúc này dù frontend có thu nhỏ ảnh hero xuống 0 byte thì LCP vẫn trượt thê thảm! Chỉ cần sửa N+1 và thêm một chỉ mục ghép, <code>Local TTFB p75</code> giảm <strong>315,7&times;</strong> (<code>4.242,4 ms &rarr; 13,4 ms</code>), kéo ngay LCP 4G ước lượng từ <code>5.286 ms (POOR)</code> xuống còn <strong><code>637 ms (GOOD)</code></strong>. Bọc thêm lớp cache TTL/biên cắt nốt <code>121 ms</code> độ trễ mạng WAN, kéo tỷ trọng TTFB xuống còn <strong>10%</strong> (LCP còn <code>516 ms</code>).</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy &mdash; Mất ba ngày nén ảnh hero từ 180 KB xuống 90 KB trong khi TTFB phía backend đang đứng ở 1.900 ms.</strong> Bớt 90 KB trên mạng 4G 10 Mbps chỉ tiết kiệm khoảng <code>72 ms</code>. Trong khi đó, thêm một chỉ mục PostgreSQL còn thiếu hoặc bật đúng cache HTML trên Cloudflare (Cache Rule kèm <code>Cache-Control</code> sạch từ origin) có thể cứu ngay <strong>1.000&ndash;4.000 ms</strong> chỉ trong một buổi chiều! <strong>Nguyên tắc:</strong> Luôn đo TTFB đầu tiên (bằng tab Network của DevTools, <code>curl -w</code> hoặc header <code>Server-Timing</code>) trước khi đụng vào tài nguyên frontend. Nếu TTFB đã vượt <code>800 ms</code>, hãy bắt đầu sửa từ máy chủ, CSDL hoặc CDN.</p></div>

<h3>3. INP thay FID từ 03/2024: vì sao chỉ số cũ &ldquo;nói dối&rdquo; và payload backend đánh sập INP (Demo 2)</h3>

<p>Từ tháng <strong>03/2024</strong>, Google chính thức thay <strong>FID (First Input Delay)</strong> bằng <strong>INP (Interaction to Next Paint)</strong> trong bộ Core Web Vitals. Hiểu <em>vì sao</em> sẽ gỡ sạch ngộ nhận lớn nhất về độ mượt của trang web.</p>

<p>Mỗi lần người dùng bấm nút, chạm bộ lọc hay gõ phím, trình duyệt phải đi qua <strong>ba chặng</strong> trước khi mắt người dùng nhìn thấy khung hình mới thay đổi:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Chặng 1: Input Delay</span><span class="lz-t">Chờ luồng chính rảnh tay</span><span class="lz-d">Từ lúc người dùng bấm đến khi hàm xử lý sự kiện bắt đầu được chạy (bị trễ nếu script khác, hydration hay timer đang chiếm luồng chính). <strong>FID cũ dừng đo ngay ở đây &mdash; và CHỈ đo cú bấm đầu tiên!</strong></span></div>
<div class="lz-step"><span class="lz-k">Chặng 2: Processing Duration</span><span class="lz-t">Chạy mã JS xử lý sự kiện</span><span class="lz-d">Thời gian chạy callback, giải mã JSON từ API, lọc mảng và chạy tính toán state/diff của React trên luồng chính đơn luồng của trình duyệt.</span></div>
<div class="lz-step"><span class="lz-k">Chặng 3: Presentation Delay</span><span class="lz-t">Tính bố cục &amp; vẽ khung hình</span><span class="lz-d">Từ lúc JS chạy xong đến lúc trình duyệt tính lại layout CSS, sơn pixel và đưa khung hình mới lên màn hình (phình rất nhanh khi cây DOM có hàng nghìn dòng).</span></div>
<div class="lz-step"><span class="lz-k">Điểm INP cuối cùng</span><span class="lz-t">Mức tệ nhất (hoặc ~p98) cả phiên</span><span class="lz-d">INP cộng <strong>cả ba chặng</strong> cho <em>mọi</em> cú bấm/chạm/gõ suốt vòng đời trang và lấy tương tác tệ nhất (bỏ qua 1 ngoại lệ trên mỗi 50 tương tác). Ngưỡng Tốt: <code>&le; 200 ms</code>.</span></div>
</div>

<p>Vì sao FID từng nói dối suốt nhiều năm? Vì lúc mới mở trang, người dùng thường bấm thử vào ô tìm kiếm khi luồng chính đang rảnh &mdash; cho ra FID đẹp long lanh <code>4 ms</code> &mdash; nhưng ngay sau đó cứ bấm bộ lọc, mở hộp thoại hay nộp form là màn hình đơ cứng <code>300&ndash;800 ms</code>! Và để ý chỗ kỹ sư backend hay âm thầm làm vỡ INP: khi API Express/Spring Boot của bạn trả thẳng <strong>18.000 dòng không phân trang (4,1 MB JSON)</strong> thay vì phân trang 20 dòng, mỗi cú bấm lọc phải giải mã và dựng lại đống dữ liệu khổng lồ đó trên luồng chính duy nhất của trình duyệt.</p>

<p><strong>Demo 2 &mdash; Chứng minh tận mắt FID nói dối còn INP nói thật trên vòng lặp sự kiện Node.js (phép đo thật):</strong> Trong <code>chay/perf-11-1-cwv/02-fid-vs-inp-simulation.mjs</code>, ta mô phỏng bốn tương tác thật của sinh viên trên trang tìm phòng LabFlow chạy ngay trên event loop đơn luồng của Node.js (đo <code>Input Delay</code> thật qua hàng đợi <code>setImmediate</code> và <code>Processing Duration</code> thật qua <code>JSON.parse</code> + <code>filter</code> + <code>sort</code> + định dạng chuỗi, cộng mô hình vẽ khung hình 60 Hz minh bạch). Ở <strong>BEFORE</strong>, backend trả <code>4.178,5 KB</code> (18.000 phòng không phân trang) kèm script nặng chắn luồng chính. Ở <strong>AFTER</strong>, backend bật phân trang (<code>limit=20</code>, chỉ <code>4,5 KB</code>) và hoãn script không khẩn cấp.</p>

<p><em>Đo trên máy soạn (macOS arm64, Node v26.8.1), một lần chạy &mdash; máy bạn sẽ khác (CPU điện thoại Android tầm trung chạy JS chậm hơn máy tính nhiều lần, nên ngoài đời khoảng cách còn lớn hơn nữa).</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-11-1-cwv/02-fid-vs-inp-simulation.mjs (trích lõi)</span>
<span class="tok-comment">// Đo Input Delay thật (chờ event loop) + Processing Duration thật (JSON.parse + filter + sort)</span>
const clickTime = performance.now();
setImmediate(() =&gt; {
  const inputDelay = performance.now() - clickTime;
  const parsed = JSON.parse(jsonPayload);
  const filtered = parsed.items
    .filter((r) =&gt; r.available &amp;&amp; r.seats &gt;= 30)
    .sort((a, b) =&gt; b.seats - a.seats);
  <span class="tok-comment">// FID cũ chỉ nhìn results[0].inputDelay; INP cộng trọn (Input + Processing + Presentation) suốt cả phiên</span>
});</code></pre>

<div class="out">Host: darwin arm64 | Node v26.8.1
Payload size: BEFORE=4178.5 KB (18,000 rooms) vs AFTER=4.5 KB (20 rooms/page)

=== BEFORE: Bloated API payload (no pagination) + heavy third-party script ===
Interaction                  | InputDelay | Processing | Present(est) | Total(ms)
-----------------------------+------------+------------+--------------+----------
1. Focus search box (idle)   |     4.2 ms |     0.1 ms |      17.2 ms |   21.5 ms
2. Click filter &quot;Block-1&quot;    |    35.1 ms |    23.9 ms |     166.7 ms |  225.7 ms
3. Click &quot;Available only&quot;    |    91.2 ms |    22.5 ms |     166.7 ms |  280.4 ms
4. Click &quot;Book room&quot;         |    12.1 ms |     0.1 ms |      17.7 ms |   29.8 ms
=&gt; Old FID (first click inputDelay only): 4.2 ms [GOOD] | New INP (full page life): 280.4 ms [NEEDS_IMPR]

=== AFTER: Backend paginated (limit=20) + third-party deferred ===
Interaction                  | InputDelay | Processing | Present(est) | Total(ms)
-----------------------------+------------+------------+--------------+----------
1. Focus search box (idle)   |     2.1 ms |     0.0 ms |      17.2 ms |   19.3 ms
2. Click filter &quot;Block-1&quot;    |     4.1 ms |     0.0 ms |      17.2 ms |   21.3 ms
3. Click &quot;Available only&quot;    |     5.1 ms |     0.0 ms |      17.2 ms |   22.3 ms
4. Click &quot;Book room&quot;         |     3.1 ms |     0.0 ms |      17.7 ms |   20.8 ms
=&gt; Old FID (first click inputDelay only): 2.1 ms [GOOD] | New INP (full page life): 22.3 ms [GOOD]

Summary: BEFORE looked GOOD under old FID (4.2ms) while users suffered 280.4ms INP (NEEDS_IMPR).
After backend pagination + unblocking main thread: INP dropped 12.6x (280.4ms -&gt; 22.3ms, GOOD).</div>

<p>Nhìn sự trái ngược ngay trong bảng <strong>BEFORE</strong>: FID cũ báo xanh rờn <strong><code>4,2 ms [GOOD]</code></strong> vì cú bấm #1 rơi đúng lúc luồng chính rảnh. Trong khi đó, cú bấm #3 (&ldquo;Available only&rdquo;) mất <strong><code>280,4 ms</code></strong> (<code>NEEDS_IMPR</code>), người dùng cảm thấy nút bấm khựng rõ &mdash; và trên điện thoại Android chậm hơn sẽ dễ dàng vượt <code>500 ms (POOR)</code>. Khi backend phân trang 20 phòng/trang (thu gọn payload 928&times; từ <code>4.178,5 KB</code> xuống <code>4,5 KB</code>) và hoãn script phụ, INP giảm <strong>12,6&times;</strong> còn <strong><code>22,3 ms [GOOD]</code></strong>.</p>

<p>Khi hàm xử lý nút bấm trên trình duyệt bắt buộc phải làm nhiều bước (ví dụ vừa cập nhật giao diện vừa ghi thống kê), hãy cắt nhỏ tác vụ dài (&gt; 50 ms) để trình duyệt kịp vẽ khung hình mới trước rồi mới chạy phần không gấp (<em>đoạn này không chạy trong bài &mdash; cần trình duyệt thật; nguyên lý nhường event loop tương đương đã học ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-6-6-sua-thuong-gap">Bài 6.6</a> và phần tối ưu JS sẽ đi sâu ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-3-bundle">Bài 11.3</a></em>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Khuôn mẫu trên trình duyệt: cập nhật UI khẩn trước, nhường luồng chính vẽ xong rồi chạy việc phụ</span>
async function yieldToMain() {
  if (globalThis.scheduler &amp;&amp; typeof globalThis.scheduler.yield === &#39;function&#39;) {
    return globalThis.scheduler.yield();
  }
  return new Promise((resolve) =&gt; setTimeout(resolve, 0));
}

async function onFilterClick(nextBuilding) {
  setSelectedBuilding(nextBuilding); <span class="tok-comment">// 1. Đổi giao diện ngay để khung hình kế tiếp vẽ nhanh</span>
  await yieldToMain();               <span class="tok-comment">// 2. Nhường trình duyệt vẽ trước (giữ INP &le; 200 ms)</span>
  recordFilterAnalytics(nextBuilding); <span class="tok-comment">// 3. Việc ghi log/thống kê chạy sau khi đã vẽ</span>
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy &mdash; Chỉ thử bấm nút trên cơ sở dữ liệu staging có 5 dòng mẫu, hoặc chỉ bấm 1 link điều hướng rồi tuyên bố INP đã ngon.</strong> Trên bảng mẫu 5 phòng, kể cả API <code>GET /api/rooms</code> quên phân trang cũng chỉ trả 1 KB nên chạy vèo vèo. Tới ngày có 10.000 dòng dữ liệu thật, bấm lọc là trình duyệt điện thoại treo nửa giây. Luôn đo INP với dữ liệu cỡ thật và thử các tương tác nặng nhất (lọc bảng, sắp xếp, đặt phòng/thanh toán).</p></div>

<h3>4. Giải mã CLS: phép nhân không đơn vị, cửa sổ phiên và vai trò metadata từ backend (Demo 3)</h3>

<p>Nhiều bạn nhìn báo cáo Lighthouse ghi <code>CLS = 0,31</code> mà không hiểu <code>0,31</code> lấy ở đâu ra vì nó không có đơn vị giây hay mili-giây. Công thức chuẩn W3C Layout Instability API thật ra cực kỳ gọn:</p>

<p><code>điểm dịch chuyển = tỷ lệ diện tích bị ảnh hưởng (impact fraction) &times; tỷ lệ quãng đường dịch chuyển (distance fraction)</code></p>
<ul>
  <li><strong>Tỷ lệ diện tích bị ảnh hưởng (Impact fraction):</strong> Phần diện tích màn hình bị khối phần tử không ổn định chiếm chỗ ở vị trí cũ <em>hợp với</em> vị trí mới. Ví dụ khối nội dung cao 520 px trên màn hình điện thoại cao 844 px bị đẩy tụt xuống 220 px &rArr; phần hợp chiếm <code>740 / 844 = 0,877</code> (87,7% màn hình!).</li>
  <li><strong>Tỷ lệ quãng đường (Distance fraction):</strong> Quãng đường trượt chia cho cạnh dài nhất của màn hình: <code>220 / 844 = 0,261</code>.</li>
  <li><strong>Điểm của riêng cú nhảy đó:</strong> <code>0,877 &times; 0,261 = 0,2285</code> &mdash; chỉ <strong>một</strong> tấm ảnh hero quên ghi kích thước đã suýt chạm vạch ĐỎ <code>POOR (&gt; 0,25)</code>!</li>
  <li><strong>Quy tắc Cửa sổ phiên (Session Window):</strong> Google gom các cú nhảy xảy ra cách nhau <code>&le; 1 giây</code> vào chung một cửa sổ (kéo dài tối đa <code>5 giây</code>), cộng tổng điểm trong từng cửa sổ rồi lấy <strong>cửa sổ có tổng lớn nhất</strong> làm điểm CLS của trang. (Những cú dịch chuyển xảy ra trong vòng <code>500 ms</code> sau khi người dùng chủ động bấm nút được miễn trừ để mở menu/accordion không bị phạt oan.)</li>
</ul>

<p><strong>Demo 3 &mdash; Tự tính chính xác điểm CLS và cửa sổ phiên trên màn hình điện thoại 390&times;844 (phép đo thật):</strong> Trong <code>chay/perf-11-1-cwv/03-cls-layout-shift-math.mjs</code>, ta tính từng bước trên trang LabFlow di động. Ở <strong>BEFORE</strong>, ảnh hero từ R2 thiếu <code>width</code>/<code>height</code> (đẩy <code>+220 px</code> lúc <code>650 ms</code>), banner bảo trì từ <code>/api/banner</code> về trễ chèn lên đầu trang (đẩy <code>+72 px</code> lúc <code>1.150 ms</code> &mdash; cách cú trước 500 ms &le; 1 giây nên cộng dồn chung Cửa sổ 1!), và webfont tải xong làm giãn dòng chữ (<code>+18 px</code> lúc <code>1.450 ms</code>), rồi cuối trang có khối khuyến mãi mở Cửa sổ 2 lúc <code>3.200 ms</code>. Ở <strong>AFTER</strong>, backend trả sẵn metadata <code>width</code>/<code>height</code> ảnh để HTML giữ khung <code>aspect-ratio</code>, banner đổ vào khung xương giữ chỗ <code>72 px</code> (hoặc hiển thị nổi), và font khớp kích thước chữ dự phòng.</p>

<p><em>Chạy trên máy soạn (macOS arm64, Node v26.8.1), phép tính tất định.</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-11-1-cwv/03-cls-layout-shift-math.mjs (trích lõi)</span>
const impactFraction = ev.shiftY === 0 ? 0 : unionArea / VIEWPORT_AREA;
const distanceFraction = Math.abs(ev.shiftY) / Math.max(VIEWPORT_W, VIEWPORT_H);
const score = impactFraction * distanceFraction;

<span class="tok-comment">// Luật Session Window: mở cửa sổ mới khi khoảng cách &gt; 1.000 ms hoặc tổng độ dài &gt; 5.000 ms</span>
if (current.count &gt; 0 &amp;&amp; (gap &gt; 1000 || span &gt; 5000)) {
  windows.push(current);
  current = { start: e.timeMs, end: e.timeMs, sum: 0, count: 0 };
}</code></pre>

<div class="out">Host: darwin arm64 | Node v26.8.1

=== BEFORE: Unsized R2 hero image + late API banner + font swap (viewport 390x844) ===
Time(ms) | Cause                              | ShiftY | Impact | Distance | Score
---------+------------------------------------+--------+--------+----------+-------
     650 | Hero image loads (no width/height) |  220px |  0.877 |    0.261 | 0.2285
    1150 | Late /api/banner injected on top   |   72px |  0.891 |    0.085 | 0.0760
    1450 | Custom webfont changes line height |   18px |  0.424 |    0.021 | 0.0090
    3200 | Footer promo loads (new window)    |   44px |  0.171 |    0.052 | 0.0089
Session windows: W1[650-1450ms]=0.3136, W2[3200-3200ms]=0.0089
=&gt; Final CLS = 0.3136 [POOR]

=== AFTER: Reserved image aspect-ratio + banner skeleton + font metrics (viewport 390x844) ===
Time(ms) | Cause                              | ShiftY | Impact | Distance | Score
---------+------------------------------------+--------+--------+----------+-------
     650 | Hero image loads (box reserved)    |    0px |  0.000 |    0.000 | 0.0000
    1150 | Banner fills 72px skeleton slot    |    0px |  0.000 |    0.000 | 0.0000
    1450 | Webfont matches fallback metrics   |    0px |  0.000 |    0.000 | 0.0000
Session windows: W1[650-1450ms]=0.0000
=&gt; Final CLS = 0.0000 [GOOD]

Result: CLS improved from 0.3136 (POOR) -&gt; 0.0000 (GOOD).</div>

<p>Để ý hợp đồng sạch phía backend giúp giữ CLS bằng 0: khi người dùng tải ảnh phòng lab lên Cloudflare R2 (giống luồng tải ảnh trên <code>cuongthai.com</code>), route upload Express nên đọc kích thước ảnh (ví dụ qua metadata của <code>sharp</code>) rồi lưu luôn hai cột <code>width</code> và <code>height</code> vào PostgreSQL cạnh URL R2. Nhờ vậy HTML SSR xuất ra ngay <code>&lt;img src=&quot;...&quot; width=&quot;960&quot; height=&quot;540&quot;&gt;</code> từ byte đầu tiên, đảm bảo trình duyệt giữ đúng hình chữ nhật trước khi tải xong một byte ảnh nào.</p>

<h3>5. Cách Google chấm Đạt/Trượt ở phân vị p75 &mdash; và vì sao trung bình lại nói dối (Demo 4)</h3>

<p>Nhớ lại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-1-do-tre">Bài 1.1 (Độ trễ: vì sao trung bình nói dối)</a>? Đúng quy luật ấy áp dụng trong <strong>CrUX (Chrome User Experience Report &mdash; Báo cáo trải nghiệm người dùng Chrome)</strong>, bộ dữ liệu thực địa mà Google dùng cho Search Console. Google <strong>không</strong> chấm theo LCP trung bình, và cũng <strong>không</strong> đánh trượt bạn vì một người dùng duy nhất trên tàu hoả sóng 2G mất 6 giây. Thay vào đó, Google lấy <strong>phân vị thứ 75 (<code>p75</code>)</strong> trong cửa sổ 28 ngày gần nhất:</p>
<ul>
  <li>Ít nhất <strong>75% lượt truy cập thật</strong> phải đạt <code>LCP &le; 2.500 ms</code>, <code>INP &le; 200 ms</code> và <code>CLS &le; 0,1</code>.</li>
  <li>Chỉ cần 1 trong 3 chỉ số (ví dụ <code>LCP p75</code>) trượt, dù <code>INP</code> và <code>CLS</code> đều hoàn hảo thì <strong>cả trang vẫn TRƯỢT (FAIL)</strong> Core Web Vitals.</li>
</ul>

<p><strong>Demo 4 &mdash; Trạm thu thập RUM HTTP thật chứng minh Trung bình vs p75 và cách sửa đuôi trượt cache backend lật ngược FAIL thành PASS (phép đo thật):</strong> Trong <code>chay/perf-11-1-cwv/04-cwv-p75-aggregator.mjs</code> (cổng <code>127.0.0.1:19712</code>), ta dựng endpoint thật <code>POST /api/rum-vitals</code> có kiểm tra chống đầu độc dữ liệu (từ chối mẫu giả <code>lcp: 999999</code> của bot bằng <code>HTTP 400</code>) và nhận 200 mẫu beacon người dùng thật cho mỗi pha. Ở <strong>BEFORE</strong>, 68% lượt trúng cache biên (LCP nhanh ~1,2&ndash;1,75 s) còn 32% bị trượt cache về origin trên sóng 4G (~2,9&ndash;3,85 s). Ở <strong>AFTER</strong>, bật Cache Rule cho trang công khai kèm truyền đúng <code>Cache-Control</code> qua <code>nginx</code> (hoặc cache tại tầng proxy/app) nâng tỷ lệ trúng cache biên từ 68% lên 92%, kết hợp phân trang API giảm INP.</p>

<p><em>Đo trên máy soạn (macOS arm64, Node v26.8.1), một lần chạy với luồng mẫu tất định &mdash; phân phối production của bạn sẽ khác.</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-11-1-cwv/04-cwv-p75-aggregator.mjs (trích lõi)</span>
<span class="tok-comment">// Kiểm tra chống đầu độc cơ bản trên endpoint công khai POST /api/rum-vitals</span>
if (
  typeof data.lcp !== &#39;number&#39; || data.lcp &lt; 0 || data.lcp &gt; 60_000 ||
  typeof data.inp !== &#39;number&#39; || data.inp &lt; 0 || data.inp &gt; 60_000 ||
  typeof data.cls !== &#39;number&#39; || data.cls &lt; 0 || data.cls &gt; 10
) {
  res.writeHead(400);
  res.end(&#39;Invalid metric range&#39;);
  return;
}</code></pre>

<div class="out">Host: darwin arm64 | Node v26.8.1
RUM Collector: POST http://127.0.0.1:19712/api/rum-vitals (anti-poisoning test -&gt; HTTP 400)

=== BEFORE (68% edge cache hit, unpaginated filter API) (n=200 real-user beacons) ===
Metric | Mean (TRAP) | p75 (Google CrUX) | Good Threshold | p75 Status
-------+-------------+-------------------+----------------+-----------
LCP    |     2091 ms |           3174 ms | &lt;= 2500 ms     | FAIL
INP    |      114 ms |            120 ms | &lt;= 200 ms      | GOOD
CLS    |       0.019 |             0.024 | &lt;= 0.100       | GOOD
=&gt; Overall CWV assessment (all 3 must be GOOD at p75): FAIL

=== AFTER  (92% edge cache hit, paginated filter API) (n=200 real-user beacons) ===
Metric | Mean (TRAP) | p75 (Google CrUX) | Good Threshold | p75 Status
-------+-------------+-------------------+----------------+-----------
LCP    |     1492 ms |           1510 ms | &lt;= 2500 ms     | GOOD
INP    |       85 ms |            100 ms | &lt;= 200 ms      | GOOD
CLS    |       0.017 |             0.025 | &lt;= 0.100       | GOOD
=&gt; Overall CWV assessment (all 3 must be GOOD at p75): PASS

Key insight: BEFORE had Mean LCP = 2091ms (&lt;= 2500ms, looked safe!), yet p75 LCP = 3174ms -&gt; FAIL.
After enabling edge Cache Rule + valid Cache-Control &amp; pagination: p75 LCP dropped 3174ms -&gt; 1510ms, p75 INP 120ms -&gt; 100ms -&gt; PASS.</div>

<p>Đọc kỹ kết quả đó hai lần: ở pha <strong>BEFORE</strong>, LCP trung bình là <strong><code>2.091 ms</code></strong> (thấp hơn hẳn <code>2.500 ms</code>!), lại thêm INP và CLS đều xanh &mdash; thế nhưng trang vẫn <strong>TRƯỢT (FAIL)</strong> Core Web Vitals vì 32% lượt trượt cache đã kéo <strong><code>p75 LCP</code> lên tận <code>3.174 ms</code></strong>! Chỉ cần nâng tỷ lệ trúng cache biên từ 68% lên 92%, đuôi chậm bị đẩy ra sau vạch phân vị 75, đưa <code>p75 LCP</code> tụt thẳng về <strong><code>1.510 ms (PASS)</code></strong> mà không cần sửa lấy một dòng CSS. Sang <a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-2-lab-field">Bài 11.2 (Phòng lab vs thực địa: Lighthouse, WebPageTest, RUM)</a>, bạn sẽ nối thư viện <code>web-vitals</code> thật từ trình duyệt vào đúng trạm thu thập kiểu này.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy &mdash; Bấm chạy Lighthouse một lần trên MacBook Pro cắm cáp quang, thấy 98/100 điểm rồi thắc mắc sao Google Search Console báo &ldquo;Cần cải thiện&rdquo;.</strong> Lighthouse chỉ là một lượt đo tổng hợp trong phòng lab (và mặc định thậm chí không đo INP đa tương tác thật!). Chính các sinh viên mở web bằng điện thoại Android cũ trên sóng 4G với cache nguội mới tạo nên điểm <code>p75</code> thực địa. Đừng bao giờ tin mỗi một lần chấm desktop không bóp mạng hay bảng số trung bình &mdash; luôn theo dõi <code>p75</code> thực địa tách riêng di động và máy tính.</p></div>

<h3>6. Tình huống &ldquo;Nếu&hellip; thì sao?&rdquo;, sự cố thật và góc kẻ xấu</h3>

<h4>Ba tình huống &ldquo;Nếu&hellip; thì sao?&rdquo; hay gặp</h4>
<ol>
  <li><strong>Nếu chạy Lighthouse trên localhost thấy LCP 1,4 giây, nhưng người dùng di động thật lại dính LCP 3,6 giây?</strong> So từng mảnh trong 4 mảnh của LCP giữa máy nhà và thực địa. Trên localhost, TTFB chỉ ~5 ms và thời gian truyền mạng gần bằng 0. Lên production, một quy tắc cache HTML thiếu trên Cloudflare, một câu PostgreSQL chậm dưới tải thật (Demo 1) hoặc ảnh hero 2 MB chưa nén qua sóng 4G lập tức xô đổ ngưỡng 2,5 giây.</li>
  <li><strong>Nếu nhóm đã đổi ảnh sang WebP gọn nhẹ và thêm <code>fetchpriority=&quot;high&quot;</code> mà LCP vẫn kẹt ở 3,2 giây?</strong> Mở tab Performance xem riêng hai mảnh <code>TTFB</code> và <code>Resource Load Delay</code>. Hai thủ phạm kinh điển: (a) chính TTFB của backend đang mất hơn 2 giây (vd SSR chờ một API bên thứ ba chậm trước khi gửi HTML); hoặc (b) đường dẫn ảnh hero bị giấu sau <code>useEffect</code> gọi API phía client, tạo thành thác request nối tiếp (xem <a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-3-bundle">Bài 11.3</a>).</li>
  <li><strong>Nếu trang đạt <code>LCP = 1,6 s</code> và <code>CLS = 0,01</code> cực đẹp, nhưng người dùng di động vẫn phàn nàn bấm nút &ldquo;Đặt phòng&rdquo; cứ đơ đơ?</strong> Kiểm tra ngay <strong>INP</strong> chứ không phải LCP! Một gói JS hydration nặng, biểu đồ vẽ đồng bộ hoặc giải mã payload API không phân trang khi bấm nút (Demo 2) có thể đóng băng luồng chính 400&ndash;900 ms dù trang ban đầu hiện ra rất nhanh.</li>
</ol>

<h4>Sự cố thật có nguồn &amp; bài học rút ra</h4>
<ul>
  <li><strong>HealthCare.gov (01/10/2013):</strong> Ngay ngày ra mắt dưới lưu lượng người dân truy cập lớn, nút thắt backend, phản hồi chậm và trang giao diện nặng cộng hưởng làm trang tải kéo dài và form đăng ký treo cứng. <em>Bài học:</em> Người dùng không tách &ldquo;backend chậm&rdquo; với &ldquo;trình duyệt chậm&rdquo; &mdash; load test đầu-cuối phải kiểm cả TTFB máy chủ lẫn khả năng dùng thật của trang dưới tải cao điểm.</li>
  <li><strong>Cloudflare (18/11/2025)</strong> (<a href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">postmortem chính thức</a>): Lỗi tệp đặc trưng Bot Management vượt giới hạn cấp phát trước trong proxy lõi FL2 gây lỗi <code>5xx</code> diện rộng từ 11:20 UTC. <em>Bài học:</em> Tầng biên/CDN đứng ngay trước byte đầu tiên (TTFB) của mọi trình duyệt &mdash; độ ổn định và quy tắc cache ở biên là nền móng sống còn của Core Web Vitals.</li>
  <li><strong><code>cuongthai.com</code> (bài học vận hành thật):</strong> Ngoài sự cố thật khi <code>nginx</code> dán <code>no-store</code> nuốt header <code>Cache-Control</code> của tài nguyên tĩnh Next.js (gây <code>cf-cache-status: BYPASS</code> về VPS 6 GB và làm tăng tải máy gốc), Cloudflare còn cắt phăng request HTTP treo quá ~100&ndash;125 giây bằng lỗi <code>524</code> &mdash; nhắc rõ mọi tác vụ SSR/AI chạy lâu phải stream hoặc tách khỏi đường tải trang chính.</li>
</ul>

<h4>Góc kẻ xấu (bảo mật) và cách phòng vệ</h4>
<ul>
  <li><strong>Clickjacking &amp; lừa bấm nhầm ăn theo CLS cao:</strong> CLS cao không chỉ khó chịu &mdash; kẻ xấu cố tình lợi dụng cú nhảy bố cục bất ngờ (hoặc lồng khung vô hình) để đúng khoảnh khắc người dùng chạm vào nút &ldquo;Huỷ&rdquo; thì nút đó trượt đi, thay đúng vị trí bằng nút &ldquo;Xác nhận thanh toán&rdquo; hay &ldquo;Cấp quyền&rdquo;. <em>Cách phòng:</em> Triệt tiêu dịch chuyển bất ngờ (<code>CLS &le; 0,1</code>) và phát header <code>Content-Security-Policy: frame-ancestors &#39;none&#39;</code> (hoặc <code>&#39;self&#39;</code>) để chặn nhúng khung (<a href="/courses/web-security">Web Security</a>).</li>
  <li><strong>Đầu độc dữ liệu RUM (RUM telemetry poisoning) &amp; xả rác endpoint:</strong> Vì <code>POST /api/rum-vitals</code> thường mở công khai cho cả khách chưa đăng nhập gửi số liệu, bot có thể bơm giả <code>LCP = 999999</code> để đánh sập biểu đồ <code>p75</code> (gây báo động giả) hoặc gửi payload lớn làm đầy đĩa/RAM. <em>Cách phòng:</em> Giới hạn cỡ body (<code>&le; 4 KB</code>), kiểm tra danh sách cho phép và miền giá trị hợp lý (như Demo 4 trả <code>HTTP 400</code>), rate-limit theo IP và lấy mẫu trên trang lưu lượng lớn.</li>
  <li><strong>Rủi ro script bên thứ ba (chuỗi cung ứng &amp; phá hoại INP):</strong> Nhúng bừa script quảng cáo, khung chat hay bộ đếm bên thứ ba vừa đốt CPU luồng chính giết INP, vừa trao toàn quyền đọc DOM (nguy cơ đánh cắp form/thẻ). <em>Cách phòng:</em> Rà soát định kỳ mọi script bên thứ ba, tải bất đồng bộ phần không cốt lõi, siết <code>Content-Security-Policy</code> (CSP) và dùng mã băm kiểm toàn vẹn SRI khi phù hợp.</li>
</ul>

<h3>Ở công ty làm thế nào</h3>

<p>Các đội kỹ thuật chuyên nghiệp không coi Core Web Vitals là &ldquo;việc SEO riêng của thực tập sinh&rdquo;. Backend, frontend và SRE cùng chia chung một ngân sách đầu-cuối:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Tách bạch trách nhiệm LCP bằng header <code>Server-Timing</code></div><div class="lz-nsub">Backend trả kèm header <code>Server-Timing: db;dur=14, cache;desc=&quot;HIT&quot;</code> để DevTools và hệ thống RUM chỉ ra ngay LCP chậm là do PostgreSQL, trượt cache hay do trình duyệt vẽ chậm.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Đặt SLO <code>p75</code> riêng cho từng loại trang quan trọng</div><div class="lz-nsub">Thay vì gom trung bình toàn website, đội kỹ thuật đặt ngưỡng <code>p75</code> riêng cho trang chủ, trang tìm kiếm/danh sách, trang chi tiết và thanh toán, tách rõ di động và máy tính.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Nối số đo RUM với bài load test phía backend</div><div class="lz-nsub">Trước đợt mở đăng ký môn hoặc flash sale, chạy k6 trên staging đồng thời đo TTFB và chỉ số trình duyệt để lỗi N+1 hay cạn pool không âm thầm đánh sập LCP.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Chốt chặn PR bằng ngân sách hiệu năng &amp; Lighthouse CI</div><div class="lz-nsub">Mỗi Pull Request được kiểm tự động dung lượng bundle JS, thuộc tính kích thước ảnh và trung vị nhiều lượt chạy lab (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-4-lighthouse-ci">Bài 11.4</a>), song song với theo dõi thực địa RUM/CrUX 28 ngày.</div></div></div>
</div>

<h3>Phỏng vấn viên sẽ hỏi</h3>

<ol>
  <li><strong>[Intern / Fresher] Ba chỉ số Core Web Vitals hiện nay là gì, ngưỡng &ldquo;Tốt&rdquo; là bao nhiêu, và năm 2024 có thay đổi gì quan trọng?</strong>
    <ul>
      <li><em>Trả lời mẫu ngắn:</em> Ba chỉ số hiện hành là <strong>LCP</strong> (tốc độ tải, Tốt <code>&le; 2,5 giây</code>), <strong>INP</strong> (độ mượt phản hồi, Tốt <code>&le; 200 ms</code>) và <strong>CLS</strong> (độ ổn định bố cục, Tốt <code>&le; 0,1</code>), tất cả chấm ở <strong>phân vị thứ 75 (<code>p75</code>)</strong> của người dùng thật. Từ <strong>tháng 03/2024</strong>, Google thay <strong>FID</strong> bằng <strong>INP</strong> vì FID chỉ đo độ trễ chờ luồng chính của đúng cú bấm đầu tiên, bỏ qua thời gian xử lý hàm sự kiện, thời gian vẽ khung hình kế tiếp và mọi tương tác về sau.</li>
      <li><em>Hỏi đào sâu &ldquo;Vì sao?&rdquo;:</em> Tại sao Google chấm ở <code>p75</code> mà không dùng giá trị trung bình? (Vì trung bình che khuất đuôi chậm &mdash; 30% người dùng trượt cache hoặc dùng 4G yếu vẫn có thể cho LCP trung bình &lt; 2,5 s nhưng <code>p75</code> vượt ngưỡng và trượt, như Demo 4 đã chứng minh.)</li>
      <li><em>Lỗi trả lời hay gặp:</em> Vẫn đọc thuộc lòng <code>FID &le; 100 ms</code> là chỉ số hiện hành, hoặc nói nhầm CLS có đơn vị là &ldquo;0,1 giây&rdquo; (CLS không có đơn vị).</li>
    </ul>
  </li>
  <li><strong>[Junior, 1&ndash;2 năm] Em ứng tuyển lập trình viên backend Node.js/Java, không viết CSS thì sao em cần hiểu LCP, INP và CLS?</strong>
    <ul>
      <li><em>Trả lời mẫu ngắn:</em> Vì <strong>TTFB là mảnh đầu tiên của LCP</strong> &mdash; nếu truy vấn thiếu index, N+1 hay lỗi cấu hình cache CDN làm TTFB của trang SSR mất 1,8 giây thì frontend không tài nào kéo LCP dưới 2,5 giây nổi. Tương tự, API trả JSON khổng lồ không phân trang trực tiếp đánh sập <strong>INP</strong> (tốn CPU <code>JSON.parse</code> và cập nhật DOM trên điện thoại), còn API ảnh thiếu metadata <code>width</code>/<code>height</code> góp phần gây nhảy <strong>CLS</strong>.</li>
      <li><em>Hỏi đào sâu &ldquo;Vì sao?&rdquo;:</em> Backend có cách nào chứng minh ngay trong Chrome DevTools là TTFB tốn ở CSDL hay ở mạng không? (Phát header chuẩn <code>Server-Timing</code> ghi thời gian DB/cache và kiểm tra <code>cf-cache-status</code>.)</li>
      <li><em>Lỗi trả lời hay gặp:</em> Trả lời &ldquo;Core Web Vitals là chuyện của team frontend/SEO&rdquo; &mdash; điểm trừ rất nặng khi phỏng vấn vị trí backend/fullstack.</li>
    </ul>
  </li>
  <li><strong>[Mid, 2&ndash;3 năm] LCP di động ở p75 đang là 3,4 giây dù ảnh hero đã nén thành WebP chỉ 85 KB và gắn <code>fetchpriority=&quot;high&quot;</code>. Bạn sẽ điều tra theo trình tự nào?</strong>
    <ul>
      <li><em>Trả lời mẫu ngắn:</em> Tách LCP thành 4 mảnh rồi đo từng mảnh: (1) kiểm <strong>TTFB</strong> trước (HTML có đang trượt cache biên về origin, hay SSR bị kẹt SQL?); (2) kiểm <strong>Resource Load Delay</strong> (ảnh hero có bị giấu sau <code>useEffect</code> gọi API phía client thay vì nằm sẵn trong HTML đầu không?); (3) kiểm <strong>Resource Load Duration</strong> (HTTP/2, vị trí CDN/R2); (4) kiểm <strong>Element Render Delay</strong> (CSS chặn vẽ hoặc JS hydration nặng). Sửa mảnh to nhất trước rồi đo lại.</li>
      <li><em>Hỏi đào sâu &ldquo;Vì sao?&rdquo;:</em> Tại sao gắn <code>loading=&quot;lazy&quot;</code> cho ảnh hero nằm ngay màn hình đầu lại làm hỏng LCP? (Vì trình duyệt trì hoãn tải ảnh cho tới khi tính xong bố cục/JS, làm phình mạnh Resource Load Delay.)</li>
      <li><em>Lỗi trả lời hay gặp:</em> Đề xuất ngay &ldquo;nén ảnh nhỏ thêm nữa&rdquo; mà không đo xem 3,4 giây đang nằm ở mảnh nào trong 4 mảnh.</li>
    </ul>
  </li>
  <li><strong>[Senior / SRE, 3+ năm] Search Console báo website trượt Core Web Vitals ở p75, nhưng dashboard nội bộ ghi LCP trung bình 2,0 giây và Lighthouse CI trên mọi PR đều đạt 95/100. Bạn giải thích và xử lý thế nào?</strong>
    <ul>
      <li><em>Trả lời mẫu ngắn:</em> Có hai khoảng mù kinh điển: (1) <strong>Trung bình vs p75</strong> &mdash; phân phối hai đỉnh (đa số nhanh nhờ Wi-Fi/cache HIT + 25&ndash;35% chậm vì 4G/cache MISS) vẫn cho trung bình đẹp nhưng trượt <code>p75</code>; (2) <strong>Phòng lab vs thực địa</strong> &mdash; Lighthouse CI chạy máy giả lập sạch sẽ, không phản ánh INP nhiều thao tác và biến động mạng thật. Cách xử lý: triển khai thu thập RUM (<code>web-vitals</code>) gắn tag theo route, loại thiết bị và trạng thái cache (<code>HIT</code>/<code>MISS</code>), khoanh đúng nhóm 25% chậm nhất để xử lý tận gốc (thường là TTFB lúc trượt cache hoặc INP di động) và đổi cảnh báo sang <code>p75</code>.</li>
      <li><em>Hỏi đào sâu &ldquo;Vì sao?&rdquo;:</em> Làm sao ngăn bot phá hỏng biểu đồ <code>p75</code> trên endpoint nhận RUM công khai? (Giới hạn kích thước body, kiểm tra lược đồ &amp; miền giá trị hợp lệ, rate limit và lấy mẫu hợp lý.)</li>
      <li><em>Lỗi trả lời hay gặp:</em> Kết luận &ldquo;Lighthouse chấm 95 nên chắc Search Console báo nhầm&rdquo;.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li>Chạy Demo 1 (<code>node chay/perf-11-1-cwv/01-ttfb-eats-lcp-budget.mjs</code>). Ghi lại <code>Local TTFB p75</code>, <code>Est LCP p75</code> và <code>TTFB%</code> của cả ba pha. Sau đó thử sửa <code>CONCURRENCY</code> từ <code>24</code> xuống <code>6</code> (tải nhẹ) và tăng <code>HERO_IMAGE_BYTES</code> từ <code>180_000</code> lên <code>1_500_000</code> (ảnh PNG 1,5 MB chưa nén) rồi chạy lại &mdash; bạn sẽ thấy kể cả khi backend có cache cực nhanh, riêng một tấm ảnh quá khổ cũng ăn mất hơn 1.200 ms của Resource Load Duration! (Nhớ trả về giá trị cũ sau khi thử.)</li>
  <li>Chạy Demo 2 (<code>node chay/perf-11-1-cwv/02-fid-vs-inp-simulation.mjs</code>). Xác nhận pha BEFORE báo <code>Old FID: GOOD</code> trong khi <code>New INP</code> vượt ngưỡng <code>200 ms</code>, còn pha AFTER giảm INP hơn 10 lần. Quan sát tác động của việc cắt <code>BLOATED_JSON</code> (18.000 phòng) xuống <code>PAGINATED_JSON</code> (20 phòng) lên cả <code>Processing</code> lẫn <code>Present(est)</code>.</li>
  <li>Chạy Demo 3 (<code>node chay/perf-11-1-cwv/03-cls-layout-shift-math.mjs</code>). Thử sửa <code>timeMs</code> của banner đến trễ từ <code>1150</code> thành <code>2200</code> (cách cú nhảy ảnh hero lúc 650 ms hơn 1.000 ms) rồi chạy lại: quan sát cách cửa sổ phiên tách đôi làm đổi điểm CLS cuối cùng, nhưng giữ chỗ bằng <code>shiftY = 0</code> mới là cách chữa triệt để.</li>
  <li>Chạy Demo 4 (<code>node chay/perf-11-1-cwv/04-cwv-p75-aggregator.mjs</code>). Xác nhận mẫu đầu độc bị chặn bằng <code>HTTP 400</code>, và đối chiếu cột <code>Mean (TRAP)</code> với cột <code>p75 (Google CrUX)</code>. Cuối cùng, mở một trang thật của chính dự án bạn (hoặc LabFlow) trong Chrome DevTools tab Network: đo TTFB thật của HTML và viết bảng ngân sách 4 mảnh LCP (<code>TTFB + Trễ tải + Thời gian tải + Trễ vẽ &le; 2.500 ms</code>).</li>
</ol>
<p><strong>Đạt khi:</strong> Cả 4 script thoát mã 0 trên máy bạn, bạn tự tái hiện được thử nghiệm ảnh 1,5 MB ở Demo 1, thấy cửa sổ phiên tách đôi ở Demo 3, xác nhận chặn <code>HTTP 400</code> và lật <code>FAIL &rarr; PASS</code> ở <code>p75</code> trong Demo 4, đồng thời lập xong bảng ngân sách LCP 4 mảnh cho một route thật trong ứng dụng của mình.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Core Web Vitals (Chỉ số sống còn cốt lõi của web)</span><span class="v">Bộ ba chỉ số đo trải nghiệm thật trên trình duyệt của Google &mdash; LCP, INP và CLS &mdash; chấm ở phân vị thứ 75 (<code>p75</code>).</span></div>
<div class="kv"><span class="k">LCP &mdash; Largest Contentful Paint (Vẽ nội dung lớn nhất)</span><span class="v">Thời điểm phần tử nội dung lớn nhất trong khung nhìn (ảnh hero hoặc khối tiêu đề lớn) vẽ xong; Tốt <code>&le; 2,5 giây</code>.</span></div>
<div class="kv"><span class="k">INP &mdash; Interaction to Next Paint (Tương tác tới khung hình kế tiếp)</span><span class="v">Chỉ số độ mượt thay FID từ 03/2024; đo trọn 3 chặng (chờ luồng chính + xử lý JS + vẽ khung hình) xuyên suốt vòng đời trang; Tốt <code>&le; 200 ms</code>.</span></div>
<div class="kv"><span class="k">FID &mdash; First Input Delay (Độ trễ đầu vào đầu tiên)</span><span class="v">Chỉ số cũ đã bị thay bằng INP từ 03/2024; chỉ đo thời gian chờ luồng chính của duy nhất lần tương tác đầu tiên.</span></div>
<div class="kv"><span class="k">CLS &mdash; Cumulative Layout Shift (Dịch chuyển bố cục tích luỹ)</span><span class="v">Chỉ số không đơn vị đo mức xô lệch bất ngờ (<code>tỷ lệ diện tích &times; tỷ lệ quãng đường</code>), cộng theo cửa sổ phiên 5 giây lớn nhất; Tốt <code>&le; 0,1</code>.</span></div>
<div class="kv"><span class="k">TTFB &mdash; Time to First Byte (Thời gian nhận byte đầu tiên)</span><span class="v">Từ lúc bắt đầu điều hướng tới khi byte HTML đầu tiên về tới trình duyệt; chỉ số bổ trợ (mốc <code>&le; 800 ms</code>), là mảnh 1 của LCP.</span></div>
<div class="kv"><span class="k">CrUX &mdash; Chrome User Experience Report (Báo cáo trải nghiệm Chrome)</span><span class="v">Kho dữ liệu thực địa 28 ngày công khai của Google gom Core Web Vitals từ người dùng Chrome thật ở mức <code>p75</code>.</span></div>
<div class="kv"><span class="k">Session Window (Cửa sổ phiên CLS)</span><span class="v">Chuỗi các cú nhảy bố cục cách nhau không quá <code>1 giây</code>, kéo dài tối đa <code>5 giây</code>; CLS lấy cửa sổ có tổng điểm lớn nhất.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Core Web Vitals đo trải nghiệm thật trên trình duyệt qua ba chỉ số ở phân vị <strong><code>p75</code></strong>: <strong>LCP &le; 2,5 s</strong> (tải trang), <strong>INP &le; 200 ms</strong> (phản hồi tương tác) và <strong>CLS &le; 0,1</strong> (ổn định bố cục); cả ba phải đạt mức Tốt thì trang mới Đậu.</li>
  <li><strong>INP chính thức thay FID từ 03/2024</strong> vì FID chỉ nhìn độ trễ đầu vào của cú bấm đầu tiên mà bỏ sót thời gian chạy JS, vẽ lại màn hình và các tương tác về sau (Demo 2: FID <code>4,2 ms [GOOD]</code> nhưng INP <code>280,4 ms [NEEDS_IMPR]</code>; phân trang backend kéo giảm 12,6&times; xuống <code>22,3 ms</code>).</li>
  <li><strong>Backend quyết định nửa trận đấu LCP thông qua TTFB:</strong> LCP gồm <code>TTFB + Trễ tải + Thời gian tải + Trễ vẽ</code>. Ở Demo 1, lỗi N+1 thiếu index làm TTFB ăn <strong>83%</strong> của <code>5.286 ms</code> LCP; sửa SQL/index + cache kéo giảm TTFB cục bộ 356,5&times; và đưa LCP về <code>516 ms [GOOD]</code>.</li>
  <li><strong>CLS là phép tính tường minh</strong> (<code>impact &times; distance</code> gom theo cửa sổ phiên 5 giây): backend trả sẵn metadata <code>width</code>/<code>height</code> ảnh và giao diện chừa khung skeleton kéo CLS từ <code>0,3136 [POOR]</code> xuống <code>0,0000 [GOOD]</code> (Demo 3).</li>
  <li><strong>Bảng số trung bình và phép đo localhost không bóp mạng hay nói dối:</strong> Demo 4 chứng minh Mean LCP <code>2.091 ms</code> vẫn Trượt vì <code>p75</code> là <code>3.174 ms</code>; nâng tỷ lệ trúng cache biên từ 68% lên 92% đã lật <code>p75</code> sang <code>PASS</code>.</li>
  <li>Chi tiết tối ưu sâu phía giao diện/SEO bạn sẽ học kỹ ở <a href="/courses/seo-analytics">SEO &amp; Analytics</a> Chương 4; ngay bài tiếp theo trong khoá này, hãy phân biệt dữ liệu phòng lab và thực địa ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-2-lab-field">Bài 11.2 (Phòng lab vs thực địa: Lighthouse, WebPageTest, RUM)</a>.</li>
</ul>

<a class="link-card" href="https://web.dev/articles/vitals" target="_blank" rel="noopener">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">web.dev &mdash; Web Vitals (Tài liệu chính thức của Google)</span><span class="lc-sub">Ngưỡng chuẩn, 4 mảnh ghép LCP, mốc INP thay FID tháng 03/2024, cửa sổ phiên CLS và quy tắc chấm p75 trên CrUX.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs &mdash; HTTP (Cache-Control, Server-Timing &amp; Preload)</span><span class="lc-sub">Tham chiếu các header HTTP giúp giảm TTFB và phơi bày thời gian DB/cache của backend ngay trong Chrome DevTools.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Sách Google SRE &mdash; Monitoring Distributed Systems</span><span class="lc-sub">Vì sao đặt mục tiêu bằng phân vị vượt trội hơn trung bình khi nối SLO của backend với trải nghiệm người dùng thật.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Node.js API (http, perf_hooks, sqlite)</span><span class="lc-sub">Tham chiếu trực tiếp các module đo lường dùng trong cả bốn demo chạy thật của bài học này.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Báo cáo sự cố Cloudflare 18/11/2025 (chính thức)</span><span class="lc-sub">Sự cố thực tế cho thấy độ ổn định của proxy biên nằm ngay trước byte đầu tiên (TTFB) của mọi trình duyệt.</span></span>
</a>
</div>
`,
    },
    {
      title: "11.2 — Lab vs field: Lighthouse, WebPageTest, RUM|||11.2 — Phòng lab vs thực địa: Lighthouse, WebPageTest, RUM",
      slug: "perf-11-2-lab-field",
      type: "LESSON",
      isFreePreview: true,
      description: "Phân biệt dữ liệu phòng lab (Lighthouse, WebPageTest) với thực địa (CrUX, RUM bằng thư viện web-vitals), giả lập mạng/CPU chậm, dựng endpoint thu RUM ở backend Node.js và tính đúng phân vị p75/p95 phía người dùng.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 11 &middot; Lesson 11.2 &middot; Frontend performance essentials</span>
<h2>Lighthouse hits 99/100 on your MacBook, yet mobile users wait 3.5 seconds: Lab vs Field data, throttling, WebPageTest, and building a real RUM pipeline</h2>
<p class="lead">In <a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-1-cwv">Lesson 11.1</a> you learned what Core Web Vitals (LCP, INP, CLS) measure and how backend TTFB eats the browser&#39;s 2,500 ms budget. Now comes the mistake that fools almost every student and junior engineer on their first production launch: running Lighthouse once on a fast laptop over office Wi-Fi, seeing a green 99/100 score, and assuming users are happy. In this lesson you will draw a sharp line between <strong>Lab data</strong> (Lighthouse, WebPageTest) and <strong>Field data</strong> (CrUX, Real User Monitoring with <code>web-vitals</code>), prove with four live Node.js measurements how network/CPU throttling shatters the fast-machine illusion, build a hardened Node.js RUM ingestion endpoint that batches writes and scrubs PII, and master client-side percentiles without falling into the percentile-averaging trap.</p>

<h3>1. Lab data vs field data: why a 99/100 Lighthouse score on your laptop can still mean slow users</h3>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/nextjs/learn?lessonSlug=nextjs-18-5-do-trung-thuc">Next.js 18.5 &mdash; Measuring honestly</a>, <a href="/courses/nextjs/learn?lessonSlug=nextjs-18-1-do-truoc">Next.js 18.1 &mdash; What makes a page slow (and measure first)</a>, <a href="/courses/web-foundations/learn?lessonSlug=wf-14-4-performance">Web Foundations 14.4 &mdash; Measuring performance</a>, and <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-2-trung-binh-noi-doi">Observability 4.2 &mdash; The average is a lie</a> / <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-3-histogram">4.3 &mdash; Histograms</a>: those lessons introduce basic DevTools/Lighthouse usage and why averages hide latency tails. Here we do <strong>not</strong> repeat basic DevTools navigation &mdash; we go deep into <strong>performance engineering</strong>: simulated vs applied throttling, WebPageTest first/repeat views and lab variance, engineering a high-throughput backend RUM collector for <code>web-vitals</code>, and computing segmented client-side percentiles accurately.</p></div>

<p>SEO-focused Search Console workflows and CrUX reporting will be covered in depth in <a href="/courses/seo-analytics">SEO &amp; Analytics</a> (<a href="/courses/seo-analytics/learn?lessonSlug=seo-4-2-lab-field">Lesson 4.2 &mdash; Lab and field data: Lighthouse, CrUX, RUM</a>).</p>

<p><strong>Everyday analogy &mdash; indoor crash-test track vs Hanoi/Ho Chi Minh City rush hour:</strong> Imagine a car manufacturer testing fuel efficiency and braking on a smooth, empty indoor test track with one professional driver and zero traffic. That is <strong>Lab data (Synthetic testing)</strong>: every variable is controlled, so when you change the brake pads, you can compare before and after cleanly. Now put 50,000 everyday drivers onto real city streets during a heavy 5:30 PM rainstorm with worn tires, potholes, and jammed intersections. That is <strong>Field data (Real User Monitoring &mdash; RUM)</strong>: messy, unpredictable, and the <em>only</em> truth about what real customers actually experience. You need <strong>both</strong>: the indoor lab catches regressions before a car leaves the factory, while field telemetry tells you where real drivers are actually getting stuck.</p>

<p>Every web performance team combines four complementary measurement tools &mdash; two in the lab and two in the field:</p>

<table>
  <thead>
    <tr>
      <th>Tool / Source</th>
      <th>Category</th>
      <th>Where it runs</th>
      <th>Measures real INP?</th>
      <th>Cache &amp; auth state</th>
      <th>Time to see deploy impact</th>
      <th>Best used for</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Lighthouse</strong><br><em>(DevTools, CLI, CI)</em></td>
      <td>Lab (Synthetic)</td>
      <td>Your machine, CI runner, or PageSpeed Insights server</td>
      <td><strong>No</strong> &mdash; uses <strong>TBT</strong> (Total Blocking Time) as a lab proxy</td>
      <td>Empty cache, usually logged-out page load</td>
      <td>Seconds (before merge!)</td>
      <td>Fast local debugging, automated PR regression gates (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-4-lighthouse-ci">Lesson 11.4</a>)</td>
    </tr>
    <tr>
      <td><strong>WebPageTest</strong></td>
      <td>Lab (Synthetic)</td>
      <td>Real devices / cloud agents across global cities &amp; real networks</td>
      <td>Only if scripted interactions are authored</td>
      <td>Splits <strong>First View</strong> (cold) vs <strong>Repeat View</strong> (warm); supports auth scripts</td>
      <td>1&ndash;3 minutes</td>
      <td>Deep waterfall &amp; filmstrip forensics, real packet-level throttling, CDN edge verification across regions</td>
    </tr>
    <tr>
      <td><strong>CrUX</strong><br><em>(Chrome User Experience Report)</em></td>
      <td>Field (Public)</td>
      <td>Opted-in real Chrome users worldwide</td>
      <td><strong>Yes</strong> (real <code>p75</code> INP)</td>
      <td>Real mix of warm/cold caches &amp; logged-in/out sessions</td>
      <td>Rolling <strong>28-day</strong> window (slow feedback!)</td>
      <td>Official Google Search CWV pass/fail benchmark &amp; competitor comparison</td>
    </tr>
    <tr>
      <td><strong>Custom RUM</strong><br><em>(<code>web-vitals</code> JS + backend)</em></td>
      <td>Field (First-party)</td>
      <td>Every real visitor&#39;s browser on your site</td>
      <td><strong>Yes</strong> (every click/tap + custom route/cache tags)</td>
      <td>Real sessions, segmented by device, network, route, <code>cf-cache-status</code></td>
      <td>Minutes (near real-time!)</td>
      <td>Detecting post-deploy regressions immediately, debugging why a specific mobile route or CDN MISS pocket is failing</td>
    </tr>
  </tbody>
</table>

<p>Put all four together into a single release loop, and each tool covers the blind spots of the others:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1. Local Dev</span><span class="lz-t">Unthrottled laptop (trap!)</span><span class="lz-d">0 ms loopback RTT, fast Apple Silicon / desktop CPU, warm cache. Great for functional testing, <strong>useless</strong> for judging real-user speed.</span></div>
<div class="lz-step"><span class="lz-k">2. Controlled Lab</span><span class="lz-t">Lighthouse &amp; WebPageTest</span><span class="lz-d">Applies Slow-4G + 4&times; CPU throttling across multiple runs. Reproducible pre-deploy check with waterfalls, filmstrips, and CI gates.</span></div>
<div class="lz-step"><span class="lz-k">3. First-party RUM</span><span class="lz-t"><code>web-vitals</code> &rarr; your backend</span><span class="lz-d">Real browsers send LCP, INP, CLS, TTFB via <code>sendBeacon</code>. Shows deploy impact in minutes segmented by device, 4G/3G, route, and CDN hit/miss.</span></div>
<div class="lz-step"><span class="lz-k">4. Google CrUX</span><span class="lz-t">28-day public field truth</span><span class="lz-d">Aggregates real Chrome visits at <code>p75</code>. Moves slowly over 28 days, so use RUM for fast incident response and CrUX as final monthly validation.</span></div>
</div>

<h3>2. The fast-machine illusion &amp; network/CPU throttling: simulated vs applied (Demo 1)</h3>

<p>Why does Lighthouse on a developer&#39;s laptop hand out a glowing 98&ndash;100 score for a page that feels painfully sluggish on a student&#39;s budget Android phone over dorm 4G? Four physical gaps separate your workstation from the field:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1. Network RTT &amp; Handshake</span><span class="lz-v">On <code>127.0.0.1</code> or campus fiber, Round-Trip Time (RTT) is <code>0.5&ndash;5 ms</code>. On mobile 4G, a single packet round-trip takes <code>80&ndash;200 ms</code>, so DNS + TCP + TLS + HTTP request chains multiply every waterfall step.</span></div>
<div class="lz-layer"><span class="lz-k">2. Bandwidth Ceiling</span><span class="lz-v">Downloading a <code>260 KB</code> JS bundle and a <code>210 KB</code> hero image finishes in milliseconds on 100 Mbps Wi-Fi, but takes <strong>over two seconds</strong> on congested 1.6 Mbps mobile 4G.</span></div>
<div class="lz-layer"><span class="lz-k">3. Mobile CPU Slowdown</span><span class="lz-v">Mid-range mobile cores execute JavaScript parsing, <code>JSON.parse</code>, and React hydration several times slower than a desktop M-series or x86 chip &mdash; turning a harmless 16 ms desktop task into a 70+ ms Long Task that blocks clicks.</span></div>
<div class="lz-layer"><span class="lz-k">4. Throttling Method</span><span class="lz-v"><strong>Simulated throttling</strong> (Lighthouse&#39;s default Lantern engine) runs fast without slowing packets and mathematically extrapolates Slow-4G + 4&times; CPU &mdash; quick and low-variance, yet it can mispredict real TCP slow-start or JS-discovered waterfalls. <strong>Applied throttling</strong> (DevTools CDP throttling or WebPageTest packet-level shaping) actually delays bytes and slows CPU in real time, catching real race conditions at the cost of longer runs.</span></div>
</div>

<p><strong>Demo 1 &mdash; Proving the fast-machine illusion and measuring real BEFORE vs AFTER under identical applied Slow-4G + 4&times; CPU throttling (real measurement):</strong> In <code>chay/perf-11-2-lab-field/01-lab-vs-throttled-waterfall.mjs</code> (local HTTP server on <code>127.0.0.1:19713</code>), we serve a LabFlow page consisting of HTML, CSS, client JS, and a hero image. Rather than faking numbers on paper, the server applies real chunked bandwidth pacing (<code>1.6 Mbps &approx; 200 KB/s</code>) and real RTT sleeps (<code>150 ms</code> per round-trip), while the client executes real <code>JSON.parse</code> + hydration loops scaled by <code>1&times;</code> (dev laptop) versus <code>4&times;</code> (mid-range mobile CPU). We measure three profiles back-to-back: (1) <strong>BEFORE</strong> on an unthrottled dev laptop; (2) the exact same <strong>BEFORE</strong> code under applied Slow-4G + 4&times; CPU (where the hero image is discovered only <em>after</em> downloading and running a 260 KB JS bundle); and (3) <strong>AFTER</strong> optimization under the <strong>exact same Slow-4G + 4&times; CPU</strong> (code-split JS <code>260 KB &rarr; 72 KB</code>, compressed WebP hero <code>210 KB &rarr; 78 KB</code>, critical CSS <code>38 KB &rarr; 12 KB</code>, paginated initial data, and <code>&lt;link rel=&quot;preload&quot;&gt;</code> so the hero downloads in parallel with JS).</p>

<p><em>Measured on the authoring machine (macOS arm64, Node v26.8.1), single run &mdash; your machine will differ.</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-11-2-lab-field/01-lab-vs-throttled-waterfall.mjs (core excerpt)</span>
<span class="tok-comment">// Applied network shaping: real RTT sleep + 16 KB chunk pacing at bytesPerSec</span>
async function sendShaped(res, buf, rttMs, bytesPerSec) {
  if (rttMs &gt; 0) await sleep(rttMs);
  res.writeHead(200, { &#39;Content-Type&#39;: &#39;application/octet-stream&#39;, &#39;Content-Length&#39;: buf.length });
  const chunkSize = 16_384;
  for (let offset = 0; offset &lt; buf.length; offset += chunkSize) {
    const slice = buf.subarray(offset, Math.min(offset + chunkSize, buf.length));
    res.write(slice);
    if (offset + chunkSize &lt; buf.length) await sleep((slice.length / bytesPerSec) * 1000);
  }
  res.end();
}

<span class="tok-comment">// Slow-4G applied profile: 150 ms RTT, 1.6 Mbps (~200 KB/s), 4x CPU slowdown</span>
const slow4g = { rttMs: 150, bytesPerSec: 200_000, cpuSlowdown: 4 };</code></pre>

<div class="out">Host: darwin arm64 | Node v26.8.1
Server: http://127.0.0.1:19713 | Applied Slow-4G = 150ms RTT, 1.6 Mbps (~200 KB/s), 4x CPU
Assets BEFORE: HTML 18KB, CSS 38KB, JS 260KB, Hero 210KB (after JS) | AFTER: HTML 16KB, CSS 12KB, JS 72KB, Hero 78KB (preloaded)

Profile                                   |    TTFB |  JS CPU |     TBT |     LCP | CWV LCP
------------------------------------------+---------+---------+---------+---------+-----------
1. BEFORE on Dev Laptop (0ms RTT, 1x CPU) |   0.8ms |  16.7ms |   0.0ms |    21ms | GOOD
2. BEFORE on Slow-4G + 4x CPU (applied)   | 379.3ms |  70.5ms |  20.5ms |  3047ms | NEEDS_IMPR
3. AFTER  on Slow-4G + 4x CPU (applied)   | 379.4ms |   0.1ms |   0.0ms |   860ms | GOOD

Illusion gap: Same BEFORE code scored 21ms (GOOD) on unthrottled laptop vs 3047ms (NEEDS_IMPR) under Slow-4G + 4x CPU (142.9x slower).
Real fix under identical Slow-4G + 4x CPU: LCP dropped 3047ms -&gt; 860ms (3.54x faster, NEEDS_IMPR -&gt; GOOD).</div>

<p>Read Row 1 and Row 2 side by side &mdash; they are the <strong>exact same code and bytes</strong>! On the unthrottled dev laptop, LCP is a blazing <code>21 ms (GOOD)</code> and TBT is <code>0.0 ms</code>. Flip on realistic mobile throttling (<code>150 ms RTT</code>, <code>1.6 Mbps</code>, <code>4&times; CPU</code>) and the very same page collapses to <strong><code>3,047 ms (NEEDS_IMPR)</code></strong> &mdash; <strong>142.9&times; slower</strong> &mdash; while main-thread hydration crosses 50 ms (<code>70.5 ms</code> CPU, <code>20.5 ms</code> TBT). Notice how Row 3 proves the real engineering rule (<em>measure before, change, measure after under identical conditions</em>): under the exact same Slow-4G + 4&times; CPU profile, trimming JS/CSS/image payloads and preloading the hero in parallel slashed LCP <strong>3.54&times;</strong> from <code>3,047 ms</code> down to <strong><code>860 ms (GOOD)</code></strong> and eliminated TBT.</p>

<p>On your own machine with Chrome installed, you can compare Lighthouse&#39;s default simulated mode against applied DevTools throttling directly from the CLI (<em>this command is not run here &mdash; Lighthouse/Chrome CLI is not installed on the authoring host; equivalent applied Slow-4G + 4&times; CPU behavior was measured live in Demo 1 above</em>):</p>

<pre><code class="language-bash"><span class="tok-comment"># 1) Default Lighthouse mobile run (simulated Lantern throttling: fast, low variance)</span>
npx lighthouse https://staging.labflow.example/rooms --form-factor=mobile --output=html --output-path=./lh-sim.html

<span class="tok-comment"># 2) Applied DevTools throttling (actually slows network &amp; CPU during the load)</span>
npx lighthouse https://staging.labflow.example/rooms --form-factor=mobile --throttling-method=devtools --output=html --output-path=./lh-applied.html</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap &mdash; Celebrating a Lighthouse score of 98/100 on Desktop unthrottled mode (or assuming low TBT guarantees low INP).</strong> First, running Lighthouse with Desktop preset or without throttling hides multi-second mobile waterfalls completely (Demo 1: <code>21 ms</code> vs <code>3,047 ms</code>). Second, Lighthouse never clicks your filters, dropdowns, or booking modals, so it cannot measure real <strong>INP</strong>; it only reports <strong>TBT</strong> during initial page load. A page can score <code>TBT = 0 ms</code> on load and still freeze for 600 ms when a real user clicks &ldquo;Filter by campus&rdquo; later &mdash; only field RUM (or scripted user flows) catches that.</p></div>

<h3>3. Lab noise &amp; First View vs Repeat View: why one lucky run lies (Demo 4)</h3>

<p>Even with throttling turned on, a single lab run is notoriously noisy. On Run 1, DNS, TCP/TLS, CDN edge caches, and server JIT compilers are cold &mdash; which WebPageTest calls <strong>First View</strong>. On subsequent runs (<strong>Repeat View</strong>), caches are warm, yet a single background antivirus scan, Docker build, or noisy cloud CI neighbor can inject a 250 ms spike out of nowhere. If a developer runs Lighthouse three times until they get a lucky 92 and pastes that screenshot into Slack, they are practicing cherry-picking, not performance engineering.</p>

<p>That is why WebPageTest defaults to multi-run testing (3, 5, or 9 runs) and selects the <strong>median run</strong> (while reporting First View and Repeat View separately!), and why Lighthouse CI (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-4-lighthouse-ci">Lesson 11.4</a>) takes the median of multiple runs on every Pull Request.</p>

<p><strong>Demo 4 &mdash; Measuring 9 sequential lab runs with a cold First View and one noisy-neighbor spike (real measurement):</strong> In <code>chay/perf-11-2-lab-field/04-lab-variance-median-runs.mjs</code> (port <code>127.0.0.1:19715</code>), we hit an SSR endpoint 9 times in sequence. Run 1 builds the template cold (cache miss + handshake cost), Run 6 suffers a real 140 ms CPU contention spike on the host, and Runs 2&ndash;5 and 7&ndash;9 are normal warm runs. We compare <code>Run 1 only</code>, <code>Cherry-picked Min</code>, <code>Mean</code>, and <code>Median</code>.</p>

<p><em>Measured on the authoring machine (macOS arm64, Node v26.8.1), single run &mdash; your machine will differ.</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-11-2-lab-field/04-lab-variance-median-runs.mjs (core excerpt)</span>
const allMs = runs.map((r) =&gt; r.ms);
const sortedAll = [...allMs].sort((a, b) =&gt; a - b);
const meanAll = allMs.reduce((a, b) =&gt; a + b, 0) / allMs.length;
const medianAll = sortedAll[Math.floor(sortedAll.length / 2)];
<span class="tok-comment">// Report Run 1 (Cold First View) separately from Median of Repeat Views (Runs 2..9)</span></code></pre>

<div class="out">Host: darwin arm64 | Node v26.8.1
Target: http://127.0.0.1:19715/lab-page | 9 sequential lab runs (Run 1 = First View, Runs 2-9 = Repeat Views)

Run | Duration | Bytes   | Observation
----+----------+---------+------------------------------------
  1 |  338.9ms | 2017789 | COLD first view (cache miss + TLS)
  2 |  126.3ms | 2017789 | warm run
  3 |  126.3ms | 2017789 | warm run
  4 |  124.7ms | 2017789 | warm run
  5 |  123.9ms | 2017789 | warm run
  6 |  373.8ms | 2017789 | OUTLIER (noisy CI neighbor spike)
  7 |  124.1ms | 2017789 | warm run
  8 |  123.8ms | 2017789 | warm run
  9 |  123.2ms | 2017789 | warm run

Run 1 only (Cold First View)  : 338.9ms  &lt;- valuable separately, never mix blindly
Cherry-picked Min (best run)  : 123.2ms  &lt;- hides spikes &amp; cold cost
Mean of all 9 runs            : 176.1ms  &lt;- pulled up by Run 1 &amp; Run 6 outlier
Median of all 9 runs          : 124.7ms  &lt;- stable CI signal (ignores Run 1 &amp; Run 6)
Median of warm runs (2..9)    : 124.7ms  &lt;- stable Repeat View baseline
Spread (Max / Min)            : 3.03x (123.2ms .. 373.8ms) | p75=126.3ms</div>

<p>Look at that <code>3.03&times;</code> spread (<code>123.2 ms</code> to <code>373.8 ms</code>) across just 9 runs on the exact same server! If CI judged your PR by Run 6 alone (<code>373.8 ms</code>) or by the arithmetic mean (<code>176.1 ms</code>, inflated +41% by two outliers), your build would flake randomly. Taking the <strong>median</strong> (<code>124.7 ms</code>) shrugs off the noisy-neighbor blip completely, while keeping <strong>Run 1 (Cold First View = <code>338.9 ms</code>)</strong> in its own column ensures you still notice if someone broke cold-start SSR or CDN caching.</p>

<h3>4. Real User Monitoring (RUM): shipping <code>web-vitals</code> from browsers to your Node.js backend (Demo 2)</h3>

<p>Lab tests tell you how fast your page <em>could</em> be on one clean profile. To know how fast it <em>actually is</em> for thousands of students across Android, iOS, campus Wi-Fi, and 4G, you deploy <strong>Real User Monitoring (RUM)</strong> using Google&#39;s lightweight official <code>web-vitals</code> library.</p>

<p>Here is the exact browser integration pattern (using the current <code>web-vitals</code> API: <code>onLCP</code>, <code>onINP</code>, <code>onCLS</code>, <code>onTTFB</code>). Notice two crucial production details: (1) we transmit beacons via <code>navigator.sendBeacon()</code> &mdash; with <code>fetch(..., { keepalive: true })</code> as fallback &mdash; because CLS and final INP often fire right as the user closes or switches the tab (a normal <code>fetch</code> gets canceled mid-flight by the browser!); and (2) we attach low-cardinality segmentation tags (<code>device</code>, <code>net</code>, normalized <code>route</code>, and <code>cf_cache</code> passed from the page response) so our backend can slice field percentiles cleanly (<em>this browser snippet is not executed on the Node.js authoring host &mdash; it runs inside client browsers; the matching backend ingestion collector and payload contract are executed live in Demo 2 below</em>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Client browser module (e.g., Next.js client component / app layout)</span>
import { onLCP, onINP, onCLS, onTTFB } from &#39;web-vitals&#39;;

function sendToRum(metric) {
  const payload = JSON.stringify({
    name: metric.name,          <span class="tok-comment">// &#39;LCP&#39; | &#39;INP&#39; | &#39;CLS&#39; | &#39;TTFB&#39;</span>
    value: metric.value,        <span class="tok-comment">// ms (or unitless for CLS)</span>
    rating: metric.rating,      <span class="tok-comment">// &#39;good&#39; | &#39;needs-improvement&#39; | &#39;poor&#39;</span>
    route: window.location.pathname,
    device: window.innerWidth &lt; 768 ? &#39;mobile&#39; : &#39;desktop&#39;,
    net: navigator.connection ? navigator.connection.effectiveType : &#39;other&#39;,
    cf_cache: document.documentElement.dataset.cfCache || &#39;UNKNOWN&#39;,
  });

  <span class="tok-comment">// Prefer sendBeacon so metrics survive tab close / navigation; fallback to keepalive fetch</span>
  const url = &#39;/api/rum&#39;;
  if (navigator.sendBeacon) {
    const blob = new Blob([payload], { type: &#39;application/json&#39; });
    navigator.sendBeacon(url, blob);
  } else {
    fetch(url, { method: &#39;POST&#39;, body: payload, headers: { &#39;Content-Type&#39;: &#39;application/json&#39; }, keepalive: true });
  }
}

onLCP(sendToRum);
onINP(sendToRum);
onCLS(sendToRum);
onTTFB(sendToRum);</code></pre>

<p>Now put on your <strong>backend &amp; performance engineer</strong> hat. Every single page view fires 3&ndash;4 beacons (LCP, INP, CLS, TTFB). During a LabFlow registration surge or flash sale, 2,000 students opening pages simultaneously can send <strong>6,000&ndash;8,000 <code>POST /api/rum</code> beacons</strong> to your Express backend in seconds! If your collector opens a synchronous database transaction per beacon, your monitoring endpoint will compete with your real checkout/booking traffic and help knock over your own VPS. Design the RUM ingestion pipeline as a lightweight, guarded funnel:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1. Browser Client</span><span class="lz-t"><code>web-vitals</code> + <code>sendBeacon</code></span><span class="lz-d">Captures LCP/INP/CLS/TTFB without blocking UI; optional deterministic session sampling (e.g., 10&ndash;20% on very high-traffic sites) keeps volume bounded.</span></div>
<div class="lz-step"><span class="lz-k">2. Edge Guard</span><span class="lz-t">Size cap + schema check</span><span class="lz-d">Rejects bodies &gt; 4 KB (<code>HTTP 413</code>), unknown metrics, and out-of-range poison values like <code>LCP=999999</code> (<code>HTTP 400</code>).</span></div>
<div class="lz-step"><span class="lz-k">3. Scrub &amp; Normalize</span><span class="lz-t">Strip PII &amp; collapse IDs</span><span class="lz-d">Removes <code>?token=</code>/<code>?email=</code> query strings and collapses <code>/rooms/1042</code> &rarr; <code>/rooms/:id</code> so DB cardinality stays small and private data never leaks.</span></div>
<div class="lz-step"><span class="lz-k">4. Batch &amp; 204</span><span class="lz-t">In-memory buffer &rarr; batch commit</span><span class="lz-d">Returns <code>HTTP 204 No Content</code> immediately and flushes 50&ndash;500 rows in one DB transaction (or pushes to Redis/queue), cutting DB commits by 50&times;+.</span></div>
</div>

<p><strong>Demo 2 &mdash; Hardening and load-testing a Node.js RUM collector (BEFORE sync writes vs AFTER buffered batching, real measurement):</strong> In <code>chay/perf-11-2-lab-field/02-rum-ingest-backend.mjs</code> (port <code>127.0.0.1:19714</code>, closed load model <code>concurrency=20</code>, <code>300</code> beacons per phase, backed by real <code>node:sqlite</code>), we first verify four security/privacy guardrails (out-of-range poison, invalid metric name, oversized <code>&gt; 4 KB</code> payload, and PII/cardinality scrubbing on <code>/rooms/1042?token=secret_jwt...&amp;email=...</code>). Then we measure ingestion throughput and tail latency across two real backend implementations: <strong>BEFORE</strong> (synchronous 1-beacon = 1-DB-write + 2 ms simulated per-commit fsync overhead returning JSON <code>200</code>) versus <strong>AFTER</strong> (in-memory buffer flushing every 50 beacons in a single transaction + immediate <code>HTTP 204 No Content</code>).</p>

<p><em>Measured on the authoring machine (macOS arm64, Node v26.8.1), single run &mdash; your machine will differ.</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-11-2-lab-field/02-rum-ingest-backend.mjs (core excerpt)</span>
function normalizeRoute(rawPath) {
  if (typeof rawPath !== &#39;string&#39; || !rawPath.startsWith(&#39;/&#39;)) return &#39;/unknown&#39;;
  const cleanPath = rawPath.split(&#39;?&#39;)[0].split(&#39;#&#39;)[0].slice(0, 120);
  return cleanPath
    .replace(/&#92;/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi, &#39;/:uuid&#39;)
    .replace(/&#92;/&#92;d+/g, &#39;/:id&#39;);
}

<span class="tok-comment">// AFTER: enqueue validated beacon, flush 50 rows in 1 transaction, reply 204 immediately</span>
batchQueue.push(row);
if (batchQueue.length &gt;= 50) flushBatch();
res.writeHead(204);
res.end();</code></pre>

<div class="out">Host: darwin arm64 | Node v26.8.1
Collector: http://127.0.0.1:19714/api/rum | Load: CLOSED MODEL (concurrency=20, 300 beacons/phase)

=== 1. Guardrails against RUM poisoning &amp; oversized payloads ===
Out-of-range poison (LCP=999999ms) -&gt; HTTP 400 (rejected)
Unknown metric name (SQL_INJECT)   -&gt; HTTP 400 (rejected)
Oversized body (&gt; 4 KB)            -&gt; HTTP 413 (rejected)
PII &amp; cardinality scrubbing        -&gt; &quot;/rooms/1042?token=secret_jwt...&amp;email=...&quot; stored as &quot;/rooms/:id&quot;

=== 2. Backend RUM ingestion throughput (BEFORE vs AFTER batching) ===
Phase                              | Stored | DB Commits |      RPS |     p50 |     p95 |     p99
-----------------------------------+--------+------------+----------+---------+---------+--------
BEFORE (sync 1-beacon=1-write 200) |    300 |        300 |      421 |  45.7ms |  55.1ms | 211.5ms
AFTER  (buffer batch=50 + HTTP 204)|    300 |          6 |     8834 |   1.8ms |   4.0ms |   4.5ms

Result: Batching reduced DB commits 300 -&gt; 6 (50x fewer), lifted RPS 21.0x, and cut ingest p95 55.1ms -&gt; 4.0ms.</div>

<p>That before/after table is pure gold for any Node.js or Spring Boot developer: batching 50 beacons per transaction and returning <code>HTTP 204</code> slashed database commits <strong>50&times;</strong> (<code>300 &rarr; 6</code>), lifted collector throughput <strong>21.0&times;</strong> (<code>421 &rarr; 8,834 RPS</code>), and crushed ingest <code>p95</code> from <code>55.1 ms</code> down to <strong><code>4.0 ms</code></strong> (<code>p99: 211.5 ms &rarr; 4.5 ms</code>). Just remember in production to also run a periodic timer flush (e.g., every 5 seconds) and flush on <code>SIGTERM</code> graceful shutdown so buffered beacons are not lost during a container swap.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap &mdash; Saving raw <code>window.location.href</code> in your RUM table or Prometheus labels.</strong> Two disasters happen simultaneously: (1) query parameters like <code>?reset_token=...</code>, <code>?email=...</code>, or <code>?student_id=...</code> leak personal credentials straight into analytics logs (a data-privacy violation); and (2) thousands of unique URLs like <code>/rooms/1001</code>, <code>/rooms/1002</code>, <code>/rooms/9999</code> create a <strong>cardinality explosion</strong> that bloats Prometheus memory and turns RUM SQL queries sluggish. Always strip query strings and normalize dynamic path segments into route templates (<code>/rooms/:id</code>) before storage.</p></div>

<h3>5. Client-side percentiles: server p95 vs user p75, the averaging fallacy, and segmentation (Demo 3)</h3>

<p>Once your RUM beacons land safely in PostgreSQL, ClickHouse, or Prometheus histograms, how do you turn thousands of raw numbers into decisions? Three hard statistical truths govern client-side percentiles &mdash; building directly on <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-1-do-tre">Lesson 1.1</a>:</p>

<ol>
  <li><strong>Server API <code>p95</code> and Client Browser <code>p75</code> measure two different worlds:</strong> Your Express/PostgreSQL API can respond in <code>44&ndash;70 ms</code> at <code>p95</code> while real students wait <code>3,500+ ms</code> for LCP because of mobile RTT, TLS handshakes, cold CDN cache misses, unoptimized images, and slow mobile JS execution. Never cite backend Grafana charts to dismiss a frontend slowness bug.</li>
  <li><strong>Never average percentiles across segments:</strong> Suppose you compute <code>p75</code> separately for Desktop Wi-Fi, Mobile 4G, and Mobile 3G, then take the arithmetic mean of those three <code>p75</code> numbers to report &ldquo;overall site p75.&rdquo; Mathematically, the mean of percentiles is <strong>NOT</strong> the percentile of the combined dataset! Depending on traffic weights, it can wildly under-report or over-report real user latency by hundreds of milliseconds. Always compute percentiles over the raw pooled observations (or mergeable histogram buckets / sketches like HDRHistogram or t-digest).</li>
  <li><strong>Always segment client percentiles by device, network, route, and cache status:</strong> A single blended global <code>p75</code> mixes fast Desktop Wi-Fi users with slow Mobile 4G users. If Desktop Wi-Fi dominates traffic, global <code>p75</code> can stay green while mobile users on a cache MISS are suffering 4-second page loads.</li>
</ol>

<div class="note-ct"><strong>Real connection to <code>cuongthai.com</code>:</strong> On <code>cuongthai.com</code> (Cloudflare &rarr; nginx &rarr; Docker Compose on one 6 GB VPS), when <strong>nginx accidentally stripped Next.js&#39;s <code>Cache-Control</code> header</strong> (<a href="/courses/deploy-vps/learn?lessonSlug=deploy-12-4-cdn-tep-tinh">Deploy VPS 12.4</a> &amp; <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-3-cdn">Lesson 9.3</a>), desktop visitors on fast fiber barely noticed the extra round-trip to the origin VPS. Meanwhile, mobile 4G visitors hitting <code>cf-cache-status: MISS</code> paid full origin latency on top of mobile RTT. Without segmented RUM tagging <code>cf_cache</code> and <code>device</code>, a quick check from a home Wi-Fi laptop would have looked &ldquo;totally fine.&rdquo;</div>

<p><strong>Demo 3 &mdash; Computing true pooled vs segmented client-side percentiles on 2,000 real-user RUM records (real measurement):</strong> In <code>chay/perf-11-2-lab-field/03-client-side-percentiles-segmentation.mjs</code>, we load 2,000 deterministic LabFlow field page views into <code>node:sqlite</code> across three realistic cohorts (800 Desktop Wi-Fi, 900 Mobile 4G, 300 Mobile 3G) and compare <strong>BEFORE</strong> (broken <code>Cache-Control</code> leaving mobile edge cache HIT at 40%) versus <strong>AFTER</strong> (restored <code>Cache-Control</code> lifting mobile edge HIT to 92%). For both phases, the script prints Server API <code>p50/p95</code>, true Client RUM <code>p50/p75/p95</code>, per-segment breakdowns, and the exact error caused by averaging segment <code>p75</code> values.</p>

<p><em>Measured on the authoring machine (macOS arm64, Node v26.8.1), deterministic SQLite aggregation.</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-11-2-lab-field/03-client-side-percentiles-segmentation.mjs (core excerpt)</span>
<span class="tok-comment">// Correct pooled p75 over all raw samples vs WRONG arithmetic mean of per-segment p75s</span>
const allLcp = db.prepare(&#39;SELECT lcp_ms FROM rum ORDER BY lcp_ms&#39;).all().map((r) =&gt; r.lcp_ms);
const trueGlobalP75 = pct(allLcp, 75);
const wrongAvgOfP75 = mean(segP75s);
<span class="tok-comment">// Slice by (segment, cache) so Mobile 4G + MISS bottlenecks cannot hide behind Desktop Wi-Fi</span></code></pre>

<div class="out">Host: darwin arm64 | Node v26.8.1

=== BEFORE: nginx stripped Cache-Control (Mobile edge HIT=40%) (n=2000 real-user views) ===
Server-side API latency : p50=19.3ms | p95=70.3ms (looks green on backend Grafana!)
Client-side RUM LCP     : p50=1890ms | p75=3510ms [NEEDS_IMPR] | p95=4710ms

Segment         | Cache | Views |  LCP p50 |  LCP p75 |  LCP p95 | CWV (p75)
----------------+-------+-------+----------+----------+----------+-----------
Desktop + Wi-Fi | HIT   |   742 |    948ms |   1075ms |   1178ms | GOOD
Desktop + Wi-Fi | MISS  |    58 |   1598ms |   1834ms |   1992ms | GOOD
Mobile  + 3G    | HIT   |   113 |   2539ms |   2756ms |   2931ms | NEEDS_IMPR
Mobile  + 3G    | MISS  |   187 |   4775ms |   5313ms |   5635ms | POOR
Mobile  + 4G    | HIT   |   365 |   1819ms |   2027ms |   2156ms | GOOD
Mobile  + 4G    | MISS  |   535 |   3649ms |   4049ms |   4382ms | POOR

Percentile math trap: Mean of segment p75s = 2842ms (WRONG!) vs True pooled p75 = 3510ms (error = -668ms).

=== AFTER : Cache-Control restored (Mobile edge HIT=92%)      (n=2000 real-user views) ===
Server-side API latency : p50=15.7ms | p95=44.1ms (looks green on backend Grafana!)
Client-side RUM LCP     : p50=1655ms | p75=2095ms [GOOD] | p95=2931ms

Segment         | Cache | Views |  LCP p50 |  LCP p75 |  LCP p95 | CWV (p75)
----------------+-------+-------+----------+----------+----------+-----------
Desktop + Wi-Fi | HIT   |   742 |    948ms |   1075ms |   1178ms | GOOD
Desktop + Wi-Fi | MISS  |    58 |   1598ms |   1834ms |   1992ms | GOOD
Mobile  + 3G    | HIT   |   280 |   2546ms |   2780ms |   2929ms | NEEDS_IMPR
Mobile  + 3G    | MISS  |    20 |   4940ms |   5237ms |   5603ms | POOR
Mobile  + 4G    | HIT   |   830 |   1828ms |   2021ms |   2162ms | GOOD
Mobile  + 4G    | MISS  |    70 |   3777ms |   4073ms |   4343ms | POOR

Percentile math trap: Mean of segment p75s = 2837ms (WRONG!) vs True pooled p75 = 2095ms (error = +741ms).

Field outcome: Global client LCP p75 improved 3510ms (NEEDS_IMPR) -&gt; 2095ms (GOOD); client p95 dropped 4710ms -&gt; 2931ms.</div>

<p>Pause and appreciate three revelations packed into that single output:</p>
<ul>
  <li><strong>Server vs Client chasm:</strong> In BEFORE, backend API <code>p95</code> was a spotless <code>70.3 ms</code>, yet real users experienced <code>LCP p75 = 3,510 ms [NEEDS_IMPR]</code> and <code>p95 = 4,710 ms</code>!</li>
  <li><strong>The averaging fallacy flips BOTH directions:</strong> In BEFORE, averaging the 6 segment <code>p75</code> numbers gave <code>2,842 ms</code> &mdash; <strong>under-reporting</strong> reality by <code>-668 ms</code>. Even crazier: in AFTER, the exact same illegal formula gave <code>2,837 ms</code> (falsely screaming <code>NEEDS_IMPR</code>!) even though the true pooled <code>p75</code> had dropped cleanly to <strong><code>2,095 ms [GOOD]</code></strong> (<strong>over-reporting</strong> by <code>+741 ms</code> because tiny 20-view 3G MISS slices were given equal weight to 830-view 4G HIT slices!).</li>
  <li><strong>Segmentation pinpoints the exact fix:</strong> Notice that in BEFORE, <code>Desktop + Wi-Fi</code> was already <code>GOOD</code> even on a MISS (<code>1,834 ms</code>), whereas <code>Mobile + 4G + MISS</code> (535 views!) was drowning at <code>4,049 ms [POOR]</code>. Restoring <code>Cache-Control</code> shifted 465 mobile 4G views from <code>MISS</code> into <code>HIT</code> (<code>2,021 ms [GOOD]</code>), flipping global client <code>p75</code> from <code>3,510 ms</code> to <code>2,095 ms [GOOD]</code> and cutting <code>p95</code> by <code>1,779 ms</code>!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap &mdash; Averaging per-route, per-country, or hourly <code>p75</code> tables inside SQL or Grafana.</strong> Writing <code>SELECT AVG(p75_lcp) FROM hourly_rum_summary</code> looks tidy and runs fast, but produces mathematically meaningless numbers (off by <code>-668 ms</code> and <code>+741 ms</code> in Demo 3!). When rolling up RUM data across time or regions, store either raw samples (for small/medium sites like LabFlow or <code>cuongthai.com</code>) or fixed-bucket <strong>histograms</strong> (just like <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-3-histogram">Observability 4.3</a>) so buckets can be summed accurately before computing <code>p75</code> and <code>p95</code>.</p></div>

<h3>6. &ldquo;What if&hellip;?&rdquo;, real incidents, and the attacker&#39;s angle</h3>

<h4>&ldquo;What if&hellip;?&rdquo; &mdash; three real-world diagnostic dilemmas</h4>
<ol>
  <li><strong>What if you shipped a big LCP fix today, your custom RUM <code>p75</code> dropped from 3.5 s to 2.0 s within an hour, yet Google Search Console / CrUX still marks the site &ldquo;Needs Improvement&rdquo; next week?</strong> Do not panic and do not revert! CrUX aggregates a rolling <strong>28-day window</strong> of real Chrome visits. After a fix deploys, 27 days of old slow data still dominate the window; it takes roughly 2&ndash;4 weeks for CrUX <code>p75</code> to reflect your fix fully. This is the exact reason teams rely on first-party RUM for fast post-deploy verification and treat CrUX as the trailing monthly audit.</li>
  <li><strong>What if your Lighthouse lab score is 96/100 on the public homepage, yet logged-in students report lag on the booking dashboard?</strong> Lab crawlers like Lighthouse hit the public, logged-out route by default (often statically cached with empty user state). Logged-in routes bypass edge cache, trigger personalized database queries, and load interactive charts/tables. Always measure authenticated flows via scripted WebPageTest/Lighthouse user flows <em>and</em> segment RUM by route (<code>/dashboard</code> vs <code>/</code>).</li>
  <li><strong>What if privacy-focused ad blockers block your <code>/api/rum</code> endpoint for some users?</strong> That creates <strong>selection bias</strong> &mdash; tech-savvy desktop users with ad blockers disappear from RUM while mobile users remain, subtly shifting global <code>p75</code> upward. Serving your collector from a clean first-party path (avoiding URLs literally named <code>/analytics</code> or <code>/track</code>) reduces accidental blocking, and comparing your RUM trend against CrUX helps cross-check for blind spots.</li>
</ol>

<h4>Real incidents &amp; operational lessons</h4>
<ul>
  <li><strong>HealthCare.gov (01/10/2013):</strong> Pre-launch testing failed to validate realistic end-to-end user load across both backend services and heavy frontend pages; on launch day, real-world field traffic overwhelmed the platform immediately. <em>Lesson:</em> Clean synthetic checks in isolation never substitute for realistic load plus real-user telemetry.</li>
  <li><strong>Cloudflare (18/11/2025)</strong> (<a href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">official postmortem</a>): An oversized Bot Management feature file triggered <code>5xx</code> errors across core edge proxy FL2 starting at 11:20 UTC. <em>Lesson:</em> Because field users depend on every hop from edge CDN to origin, external synthetic checks (multi-region lab probes) paired with RUM immediately separate edge failures from origin slowdowns.</li>
  <li><strong><code>cuongthai.com</code> real operational lessons:</strong> First, nginx stripping Next.js <code>Cache-Control</code> headers (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-3-cdn">Lesson 9.3</a>) proved why <strong>segmented RUM by <code>cf_cache</code></strong> is essential: fast fiber desktop tests hid mobile cache-MISS pain. Second, on <strong>10/10/2026</strong>, local dev/test runs accidentally polluted production R2 storage and triggered real emails &mdash; a sharp reminder to <strong>strictly isolate dev/staging RUM beacons</strong> (e.g., tag <code>env=staging</code> or disable reporting on <code>localhost</code>) so noisy local dev runs never contaminate production <code>p75</code> dashboards!</li>
</ul>

<h4>The attacker&#39;s angle &amp; privacy defenses</h4>
<ul>
  <li><strong>Unauthenticated RUM flood &amp; dashboard poisoning:</strong> Because <code>POST /api/rum</code> accepts requests from anonymous visitors, an attacker can flood it with megabyte payloads (DoS on your Express/PostgreSQL VPS) or inject fake <code>LCP = 59000</code> records to trigger false SRE pager alerts at 3 AM. <em>Defense:</em> Enforce strict body caps (<code>&le; 4 KB</code> &rarr; <code>HTTP 413</code>), whitelist metric names and bounds (<code>HTTP 400</code> as proven in Demo 2), apply per-IP rate limiting at Cloudflare/nginx, and isolate RUM writes from your primary transactional database pool.</li>
  <li><strong>PII leakage through RUM URLs:</strong> Logging raw URLs or full <code>document.referrer</code> leaks password-reset tokens, OAuth codes, or student emails into long-lived telemetry tables accessible to non-security staff. <em>Defense:</em> Strip query strings/hashes on <em>both</em> client and server, and normalize IDs (<code>/rooms/:id</code>) before persisting.</li>
  <li><strong>Cross-origin resource timing privacy (<code>Timing-Allow-Origin</code>):</strong> Browsers deliberately zero out detailed sub-timing (DNS, TLS, TTFB breakdown) for cross-origin assets (such as images on your Cloudflare R2 domain) to prevent malicious sites from probing private network speeds. To see full timing breakdowns for your own R2 assets in RUM/WebPageTest without exposing private endpoints, configure <code>Timing-Allow-Origin</code> intentionally on public static assets only (<a href="/courses/web-security">Web Security</a>).</li>
</ul>

<h3>How teams do this at work</h3>

<p>Mature engineering teams never argue &ldquo;Lighthouse says 95 vs RUM says slow.&rdquo; They assign each tool its exact slot in the delivery lifecycle:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Pre-merge Lab Gate (Lighthouse CI &amp; WebPageTest)</div><div class="lz-nsub">Run throttled mobile tests across 3&ndash;5 runs on every PR, take the <strong>median</strong> (Demo 4), and block PRs that regress JS bundle size or LCP budget (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-4-lighthouse-ci">Lesson 11.4</a>).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Post-deploy Real-Time RUM Watch (Minutes after release)</div><div class="lz-nsub">Collect <code>web-vitals</code> via batched <code>POST /api/rum</code> (Demo 2), annotate every deploy SHA on Grafana, and inspect <code>p75</code>/<code>p95</code> sliced by <code>route</code>, <code>device</code>, <code>net</code>, and <code>cf_cache</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Segmented Field SLO Alerts (No averaged percentiles!)</div><div class="lz-nsub">Alert when Mobile <code>p75</code> LCP &gt; 2,500 ms or INP &gt; 200 ms over a rolling window with sufficient sample count, computed from raw pooled samples or mergeable histograms (Demo 3).</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Monthly CrUX Audit &amp; Cross-Region WebPageTest Forensics</div><div class="lz-nsub">Verify 28-day CrUX pass rates match internal RUM trends, and use WebPageTest waterfalls/filmstrips from real target regions (e.g., Singapore/Vietnam) whenever a field pocket degrades.</div></div></div>
</div>

<h3>What interviewers will ask</h3>

<ol>
  <li><strong>[Intern / Fresher] What is the difference between Lab data (Lighthouse) and Field data (RUM / CrUX), and why do we need both?</strong>
    <ul>
      <li><em>Short model answer:</em> <strong>Lab data</strong> runs a controlled, repeatable simulation on one device/network profile (great for debugging and catching regressions in CI <em>before</em> users are affected, though it cannot measure real INP or user diversity). <strong>Field data</strong> (RUM via <code>web-vitals</code>, or Google&#39;s 28-day CrUX) captures what real visitors actually experience across diverse phones, networks, and caches &mdash; the true ground truth, available only <em>after</em> release.</li>
      <li><em>Follow-up &ldquo;Why?&rdquo;:</em> Why can&#39;t Lighthouse measure INP directly? (Because a standard page-load audit does not click/type through real user journeys; it reports Total Blocking Time &mdash; TBT &mdash; as a lab proxy.)</li>
      <li><em>Common mistake:</em> Saying &ldquo;Lighthouse is for development and RUM is only for marketing/SEO&rdquo; or claiming Lighthouse measures real users.</li>
    </ul>
  </li>
  <li><strong>[Junior, 1&ndash;2 years] Why did our new page score 98/100 in Lighthouse on my MacBook, yet students on 4G complain it takes over 3 seconds to load?</strong>
    <ul>
      <li><em>Short model answer:</em> Running Lighthouse unthrottled (or on Desktop preset / localhost) eliminates mobile RTT, 1.6 Mbps bandwidth limits, 4&times; slower mobile CPUs, and cold CDN misses (as Demo 1 proved: <code>21 ms</code> on laptop vs <code>3,047 ms</code> under applied Slow-4G + 4&times; CPU). Also, Lighthouse typically tests a clean logged-out load without real user interactions or third-party auth cookies.</li>
      <li><em>Follow-up &ldquo;Why?&rdquo;:</em> What is the difference between Lighthouse&#39;s default simulated throttling and WebPageTest&#39;s applied throttling? (Simulated throttling runs fast and extrapolates timing mathematically; applied throttling actually delays packets and slows CPU in real time, catching real waterfall and TCP slow-start behavior.)</li>
      <li><em>Common mistake:</em> Blaming &ldquo;student phones are just too old&rdquo; instead of turning on Slow-4G + 4&times; CPU throttling and inspecting the waterfall.</li>
    </ul>
  </li>
  <li><strong>[Mid, 2&ndash;3 years] Walk me through how you would build a <code>web-vitals</code> RUM endpoint in Express/Node.js so it does not hurt production API performance or leak user data.</strong>
    <ul>
      <li><em>Short model answer:</em> On the browser, use <code>web-vitals</code> (<code>onLCP</code>, <code>onINP</code>, <code>onCLS</code>, <code>onTTFB</code>) and send via <code>navigator.sendBeacon()</code> (with <code>fetch(..., { keepalive: true })</code> fallback) so beacons survive tab close. On the backend <code>POST /api/rum</code>, cap body size (e.g., 4 KB &rarr; <code>413</code>), validate metric names/bounds (<code>400</code>), strip query parameters and normalize dynamic route IDs (<code>/rooms/:id</code>) to prevent PII leaks and cardinality explosion, return <code>HTTP 204 No Content</code> immediately, and flush writes in batches (or via a queue) so RUM never floods the primary database pool.</li>
      <li><em>Follow-up &ldquo;Why?&rdquo;:</em> Why use <code>sendBeacon</code> instead of regular <code>fetch()</code>? (Because CLS and final INP often report right when the user navigates away or closes the tab; browsers abort regular <code>fetch</code> requests on unload, losing the worst tail sessions!)</li>
      <li><em>Common mistake:</em> Inserting each beacon synchronously into the main PostgreSQL table with full <code>window.location.href</code> and returning a large JSON response.</li>
    </ul>
  </li>
  <li><strong>[Senior / SRE, 3+ years] Our Grafana dashboard computes daily global LCP <code>p75</code> by averaging the hourly <code>p75</code> across 5 regions, and it shows 2,400 ms (Good), yet CrUX reports Failing. What went wrong mathematically and operationally?</strong>
    <ul>
      <li><em>Short model answer:</em> Two classic bugs: (1) <strong>Percentile averaging fallacy</strong> &mdash; you can never average percentiles across time buckets or unequal-sized segments (Demo 3 showed errors of <code>-668 ms</code> to <code>+741 ms</code>); you must pool raw observations or merge fixed-bucket histograms/sketches before taking <code>p75</code>. (2) <strong>Missing segmentation &amp; sample bias</strong> &mdash; desktop Wi-Fi traffic or un-throttled bots can mask a failing Mobile 4G + CDN MISS cohort, and CrUX evaluates mobile and desktop separately over a 28-day window.</li>
      <li><em>Follow-up &ldquo;Why?&rdquo;:</em> Why run 3&ndash;9 iterations and take the median in lab CI rather than taking the mean or minimum? (Minimum cherry-picks lucky runs and hides cold starts; mean gets dragged up by one noisy CI runner spike; median gives a stable signal while keeping Cold First View tracked separately.)</li>
      <li><em>Common mistake:</em> Saying &ldquo;just average weighted p75s&rdquo; (still mathematically invalid for percentiles!) instead of merging histograms or pooling raw samples.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li>Run Demo 1 (<code>node chay/perf-11-2-lab-field/01-lab-vs-throttled-waterfall.mjs</code>). Record <code>TTFB</code>, <code>JS CPU</code>, <code>TBT</code>, and <code>LCP</code> across all three profiles. Now edit <code>slow4g</code> temporarily to simulate a weaker campus 3G network (<code>rttMs: 300, bytesPerSec: 90_000, cpuSlowdown: 6</code>) and re-run &mdash; observe how the <strong>AFTER</strong> bundle still stays dramatically faster than <strong>BEFORE</strong>, and calculate how much smaller <code>hero</code> would need to be to stay under <code>2,500 ms</code> on 3G. (Restore original values afterwards.)</li>
  <li>Run Demo 2 (<code>node chay/perf-11-2-lab-field/02-rum-ingest-backend.mjs</code>). Verify that out-of-range poison returns <code>HTTP 400</code>, oversized body returns <code>HTTP 413</code>, and <code>/rooms/1042?token=...</code> is normalized to <code>/rooms/:id</code>. Next, change the batch flush threshold from <code>50</code> to <code>10</code> and re-run &mdash; compare <code>DB Commits</code>, <code>RPS</code>, and <code>p95</code> to see the direct tradeoff between flush interval and throughput.</li>
  <li>Run Demo 3 (<code>node chay/perf-11-2-lab-field/03-client-side-percentiles-segmentation.mjs</code>). Observe how Server API <code>p95</code> stays below <code>75 ms</code> while Client RUM LCP <code>p75</code> fails in BEFORE and passes in AFTER, and note both signs of the averaging error (<code>-668 ms</code> vs <code>+741 ms</code>). Experiment by changing <code>mobileCacheHitRate</code> from <code>0.92</code> to <code>0.70</code> to find the exact minimum mobile edge cache HIT rate required to keep global Client LCP <code>p75 &le; 2,500 ms</code>.</li>
  <li>Run Demo 4 (<code>node chay/perf-11-2-lab-field/04-lab-variance-median-runs.mjs</code>). Verify that Run 1 (Cold First View) and Run 6 (noisy CI spike) distort the <code>Mean</code> while <code>Median</code> stays rock-steady around <code>125 ms</code>. Finally, open Chrome DevTools on any page of your own project (or LabFlow), toggle Network throttling to &ldquo;Slow 4G&rdquo; and CPU to &ldquo;4&times; slowdown&rdquo;, and compare the unthrottled vs throttled LCP in the Performance panel.</li>
</ol>
<p><strong>Done when:</strong> All four scripts exit with code <code>0</code> on your machine, you reproduce the 3G test in Demo 1, verify the <code>400</code>/<code>413</code> guardrails and batch size tradeoff in Demo 2, identify the minimum mobile cache HIT rate that passes <code>p75 &le; 2,500 ms</code> in Demo 3, and compare an unthrottled vs throttled Performance trace on one real page of your own project.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Lab data (Synthetic testing)</span><span class="v">Performance measured in a controlled, repeatable environment (e.g., Lighthouse, WebPageTest) using a chosen device and throttling profile.</span></div>
<div class="kv"><span class="k">Field data (Real User Monitoring &mdash; RUM)</span><span class="v">Performance collected from real visitors&#39; browsers across actual devices, networks, caches, and user interactions.</span></div>
<div class="kv"><span class="k">Simulated vs Applied throttling</span><span class="v">Simulated throttling (Lighthouse Lantern) runs fast and extrapolates Slow-4G/CPU mathematically; applied throttling actually delays network bytes and slows CPU in real time.</span></div>
<div class="kv"><span class="k">WebPageTest</span><span class="v">Synthetic lab testing platform offering real global devices, packet-level network shaping, waterfall charts, filmstrips, and separate First View vs Repeat View runs.</span></div>
<div class="kv"><span class="k"><code>web-vitals</code> library</span><span class="v">Google&#39;s lightweight browser JS library (<code>onLCP</code>, <code>onINP</code>, <code>onCLS</code>, <code>onTTFB</code>) matching Chrome&#39;s exact Core Web Vitals definitions for first-party RUM.</span></div>
<div class="kv"><span class="k"><code>navigator.sendBeacon()</code></span><span class="v">Browser API that queues small asynchronous HTTP POST payloads so telemetry still reaches your backend even when the user closes or leaves the tab.</span></div>
<div class="kv"><span class="k">TBT (Total Blocking Time)</span><span class="v">Lab metric summing the portion of main-thread Long Tasks (&gt; 50 ms) during page load; used as a lab proxy when real-user INP is unavailable.</span></div>
<div class="kv"><span class="k">Cardinality explosion</span><span class="v">Unbounded growth of unique metric label combinations (e.g., storing raw URLs with IDs/tokens) that exhausts monitoring RAM and slows queries.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Lab data and Field data answer different questions:</strong> Lab tools (Lighthouse, WebPageTest) give fast, repeatable pre-deploy diagnostics and waterfalls; Field data (first-party <code>web-vitals</code> RUM and Google&#39;s 28-day CrUX) reveals what real users actually experience &mdash; including real <strong>INP</strong>.</li>
  <li><strong>Unthrottled laptops lie dramatically:</strong> In Demo 1, the exact same code scored <code>21 ms [GOOD]</code> on a dev laptop yet collapsed to <code>3,047 ms [NEEDS_IMPR]</code> (142.9&times; slower) under applied Slow-4G + 4&times; CPU; optimizing bundle/image sizes and preloading the hero cut throttled LCP 3.54&times; to <code>860 ms [GOOD]</code>.</li>
  <li><strong>Never trust a single lab run:</strong> Separate Cold <strong>First View</strong> from warm <strong>Repeat View</strong> and take the <strong>median</strong> of multiple runs (Demo 4: median <code>124.7 ms</code> ignores a <code>373.8 ms</code> noisy-neighbor spike that skewed the mean to <code>176.1 ms</code>).</li>
  <li><strong>Engineer your RUM collector so monitoring cannot take down production:</strong> Use <code>sendBeacon</code> / <code>keepalive</code> on the client; on the backend, enforce size caps (<code>413</code>), schema bounds (<code>400</code>), PII/route normalization (<code>/rooms/:id</code>), immediate <code>HTTP 204</code>, and batched writes (Demo 2: 50&times; fewer DB commits, 21.0&times; higher RPS, <code>p95</code> cut from <code>55.1 ms &rarr; 4.0 ms</code>).</li>
  <li><strong>Compute client percentiles honestly and slice by cohort:</strong> Never average per-segment <code>p75</code> values (Demo 3 proved errors of <code>-668 ms</code> and <code>+741 ms</code>). Always pool raw samples or mergeable histograms, and segment by device, network, route, and <code>cf_cache</code> so green Desktop Wi-Fi traffic never hides failing Mobile 4G cache misses.</li>
  <li>Next up in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-3-bundle">Lesson 11.3 (JavaScript cost: bundle analysis and waterfalls)</a>, you will dissect the JS bundles and serial API waterfalls that blew up our Slow-4G timeline in Demo 1, before automating multi-run lab gates in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-4-lighthouse-ci">Lesson 11.4 (Performance budgets and Lighthouse CI)</a>.</li>
</ul>

<a class="link-card" href="https://web.dev/articles/vitals" target="_blank" rel="noopener">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">web.dev &mdash; Web Vitals &amp; Field vs Lab Measurement</span><span class="lc-sub">Official Google guide to Core Web Vitals, the web-vitals JS library, CrUX 28-day field methodology, and lab tools like Lighthouse.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs &mdash; HTTP (Cache-Control, 204 No Content &amp; Timing Headers)</span><span class="lc-sub">Reference for HTTP status codes (204, 400, 413), Cache-Control edge rules, and Timing-Allow-Origin for RUM visibility.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book &mdash; Monitoring Distributed Systems</span><span class="lc-sub">Foundational guidance on tail percentiles, histograms, and why averaging pre-computed percentiles corrupts SLO dashboards.</span></span>
</a>
<a class="link-card" href="https://sre.google/workbook/alerting-on-slos/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">Google SRE Workbook &mdash; Alerting on SLOs</span><span class="lc-sub">How to turn segmented field RUM percentiles into low-noise SLO alerts rather than chasing flaky single-run lab alerts.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Docs (http, perf_hooks, sqlite)</span><span class="lc-sub">Reference for the built-in Node.js modules powering all four throttling, RUM ingestion, and percentile demos in this lesson.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 11 &middot; Bài 11.2 &middot; Hiệu năng frontend nhập môn</span>
<h2>Lighthouse chấm 99/100 trên MacBook mà người dùng 4G vẫn chờ 3,5 giây: Phòng lab vs thực địa, bóp mạng/CPU, WebPageTest và dựng ống thu RUM thật</h2>
<p class="lead">Ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-1-cwv">Bài 11.1</a>, bạn đã nắm bộ ba Core Web Vitals (LCP, INP, CLS) và chứng minh TTFB phía backend ăn sạch ngân sách 2.500 ms của trình duyệt như thế nào. Sang bài này là cú bẫy đánh lừa hầu hết sinh viên và kỹ sư mới đi làm ở lần deploy thật đầu tiên: bấm Lighthouse một lần trên laptop xịn qua Wi-Fi công ty, thấy điểm xanh 99/100 liền yên tâm &ldquo;web nhanh rồi&rdquo;. Trong bài này, bạn sẽ phân tách rạch ròi <strong>dữ liệu phòng lab (Lab data)</strong> (Lighthouse, WebPageTest) với <strong>dữ liệu thực địa (Field data)</strong> (CrUX, RUM dùng thư viện <code>web-vitals</code>), tự tay chạy 4 demo đo thật bằng Node.js để vạch trần ảo giác máy mạnh khi giả lập mạng/CPU chậm, dựng một endpoint thu RUM chịu tải cao biết gom lô và tẩy dữ liệu cá nhân (PII), đồng thời tính đúng phân vị ở phía người dùng mà không dính bẫy lấy trung bình phân vị.</p>

<h3>1. Dữ liệu phòng lab vs thực địa: vì sao Lighthouse 99/100 trên máy mạnh vẫn có thể làm người dùng chậm</h3>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/nextjs/learn?lessonSlug=nextjs-18-5-do-trung-thuc">Next.js 18.5 &mdash; Đo, một cách trung thực</a>, <a href="/courses/nextjs/learn?lessonSlug=nextjs-18-1-do-truoc">Next.js 18.1 &mdash; Điều gì làm trang chậm (và hãy đo trước)</a>, <a href="/courses/web-foundations/learn?lessonSlug=wf-14-4-performance">Web Foundations 14.4 &mdash; Đo hiệu năng</a> và <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-2-trung-binh-noi-doi">Observability 4.2 &mdash; Trung bình là một lời nói dối</a> / <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-3-histogram">4.3 &mdash; Histogram</a>: các bài đó đã giới thiệu thao tác mở DevTools/Lighthouse cơ bản và vì sao trung bình che giấu đuôi trễ. Ở đây ta <strong>không</strong> giảng lại cách bấm giao diện DevTools &mdash; mà đi sâu đúng góc nhìn <strong>kỹ sư hiệu năng</strong>: so sánh bóp mạng mô phỏng với bóp thật, WebPageTest First/Repeat View và nhiễu phòng lab, thiết kế ống thu RUM <code>web-vitals</code> chịu tải ở backend Node.js và toán học phân vị theo phân khúc ở phía người dùng.</p></div>

<p>Quy trình đọc báo cáo Search Console và CrUX chuyên sâu cho SEO sẽ học kỹ ở <a href="/courses/seo-analytics">SEO &amp; Analytics</a> (<a href="/courses/seo-analytics/learn?lessonSlug=seo-4-2-lab-field">Bài 4.2 &mdash; Dữ liệu phòng thí nghiệm và thực địa: Lighthouse, CrUX, RUM</a>).</p>

<p><strong>Liên tưởng đời thường &mdash; đường thử trong nhà máy vs giờ tan tầm Hà Nội / TP.HCM:</strong> Hình dung một hãng xe thử phanh và độ tiêu hao xăng trên đường thử phẳng lì trong nhà máy, không có xe khác, trời nắng ráo, một tài xế chuyên nghiệp cầm lái. Đó chính là <strong>dữ liệu phòng lab (Lab data / Synthetic testing &mdash; đo tổng hợp)</strong>: mọi điều kiện được kiểm soát chặt, nên khi bạn đổi má phanh mới, bạn so được trước/sau rất sạch sẽ. Giờ thả 50.000 người lái xe bình thường ra đường lúc 5 giờ 30 chiều trời mưa to, lốp mòn, ổ gà, kẹt ngã tư. Đó là <strong>dữ liệu thực địa (Field data / RUM &mdash; Real User Monitoring &mdash; giám sát người dùng thật)</strong>: hỗn độn, khó đoán, nhưng là <em>sự thật duy nhất</em> về trải nghiệm khách hàng. Bạn cần <strong>cả hai</strong>: phòng lab chặn lỗi ngay trước khi xe xuất xưởng, còn thực địa cho biết ngoài đời người dùng đang kẹt ở đoạn đường nào.</p>

<p>Một đội kỹ thuật hiệu năng bài bản luôn phối hợp 4 công cụ đo bổ sung cho nhau &mdash; hai công cụ phòng lab và hai nguồn thực địa:</p>

<table>
  <thead>
    <tr>
      <th>Công cụ / Nguồn</th>
      <th>Loại dữ liệu</th>
      <th>Chạy ở đâu</th>
      <th>Đo được INP thật không?</th>
      <th>Trạng thái cache &amp; đăng nhập</th>
      <th>Bao lâu thấy tác động sau deploy</th>
      <th>Mạnh nhất cho việc gì</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Lighthouse</strong><br><em>(DevTools, CLI, CI)</em></td>
      <td>Phòng lab (Synthetic)</td>
      <td>Máy dev, CI runner hoặc máy chủ PageSpeed Insights</td>
      <td><strong>Không</strong> &mdash; dùng <strong>TBT</strong> (Total Blocking Time &mdash; tổng thời gian chặn) làm chỉ số thay thế</td>
      <td>Cache rỗng, thường chỉ đo trang chưa đăng nhập</td>
      <td>Vài giây (chạy trước khi merge!)</td>
      <td>Gỡ lỗi nhanh ở máy cá nhân, chốt chặn PR tự động (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-4-lighthouse-ci">Bài 11.4</a>)</td>
    </tr>
    <tr>
      <td><strong>WebPageTest</strong></td>
      <td>Phòng lab (Synthetic)</td>
      <td>Thiết bị thật / máy đặt ở nhiều thành phố trên thế giới</td>
      <td>Chỉ khi viết kịch bản tương tác riêng</td>
      <td>Tách rạch ròi <strong>First View</strong> (cache nguội) vs <strong>Repeat View</strong> (cache ấm); hỗ trợ kịch bản đăng nhập</td>
      <td>1&ndash;3 phút</td>
      <td>Mổ xẻ biểu đồ thác (waterfall), dải ảnh (filmstrip), bóp mạng mức gói tin thật, kiểm chứng CDN biên theo khu vực</td>
    </tr>
    <tr>
      <td><strong>CrUX</strong><br><em>(Chrome User Experience Report)</em></td>
      <td>Thực địa (Công khai)</td>
      <td>Người dùng Chrome thật toàn cầu có đồng ý chia sẻ</td>
      <td><strong>Có</strong> (INP <code>p75</code> thật)</td>
      <td>Pha trộn thật giữa cache ấm/nguội và phiên đã/chưa đăng nhập</td>
      <td>Cửa sổ trượt <strong>28 ngày</strong> (phản hồi chậm!)</td>
      <td>Thước đo Đậu/Trượt Core Web Vitals chính thức của Google Search &amp; so sánh đối thủ</td>
    </tr>
    <tr>
      <td><strong>RUM tự dựng</strong><br><em>(thư viện <code>web-vitals</code> + backend)</em></td>
      <td>Thực địa (Của chính mình)</td>
      <td>Trình duyệt của mọi người dùng thật đang mở web bạn</td>
      <td><strong>Có</strong> (mọi cú bấm/gõ + gắn tag route, cache)</td>
      <td>Phiên thật 100%, tách được theo thiết bị, mạng, route, <code>cf-cache-status</code></td>
      <td>Vài phút (gần thời gian thực!)</td>
      <td>Phát hiện thoái lui ngay sau khi deploy, khoanh đúng nhóm người dùng 4G hay tuyến trượt cache CDN đang chậm</td>
    </tr>
  </tbody>
</table>

<p>Xếp cả bốn mảnh vào chung một vòng đời phát hành, bạn sẽ thấy mỗi mảnh bịt đúng điểm mù của mảnh kia:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1. Máy dev</span><span class="lz-t">Laptop mạnh không bóp (cái bẫy!)</span><span class="lz-d">RTT nội bộ 0 ms, CPU máy tính siêu nhanh, cache ấm. Tuyệt vời để code tính năng, <strong>vô dụng</strong> để đoán tốc độ người dùng thật.</span></div>
<div class="lz-step"><span class="lz-k">2. Phòng lab chuẩn</span><span class="lz-t">Lighthouse &amp; WebPageTest</span><span class="lz-d">Bóp Slow-4G + giảm CPU 4&times; qua nhiều lượt chạy. Lặp lại được trước khi deploy, có thác request, filmstrip và chốt CI.</span></div>
<div class="lz-step"><span class="lz-k">3. RUM tự dựng</span><span class="lz-t"><code>web-vitals</code> &rarr; backend</span><span class="lz-d">Trình duyệt thật gửi LCP, INP, CLS, TTFB qua <code>sendBeacon</code>. Thấy ngay hậu quả bản deploy sau vài phút theo từng phân khúc.</span></div>
<div class="lz-step"><span class="lz-k">4. Google CrUX</span><span class="lz-t">Sự thật thực địa 28 ngày</span><span class="lz-d">Tổng hợp lượt mở Chrome thật ở <code>p75</code>. Đổi chậm suốt 28 ngày nên dùng RUM để phản ứng nhanh, còn CrUX để đối chiếu hằng tháng.</span></div>
</div>

<h3>2. Ảo giác máy mạnh và giả lập mạng/CPU chậm: mô phỏng toán học vs bóp thật (Demo 1)</h3>

<p>Vì sao bấm Lighthouse trên laptop lập trình viên hay cho điểm xanh chói 98&ndash;100, trong khi sinh viên cầm điện thoại Android tầm trung mở cùng trang đó bằng 4G ký túc xá lại phải chờ hơn 3 giây? Bốn khoảng cách vật lý tách rời máy bạn với đời thật:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1. Độ trễ vòng (RTT) &amp; bắt tay</span><span class="lz-v">Trên <code>127.0.0.1</code> hay cáp quang văn phòng, <strong>RTT (Round-Trip Time &mdash; thời gian một vòng gói tin)</strong> chỉ <code>0,5&ndash;5 ms</code>. Qua sóng 4G di động, mỗi vòng gói tin tốn <code>80&ndash;200 ms</code>, nên DNS + TCP + TLS + chuỗi gọi nối tiếp nhân độ trễ lên gấp bội.</span></div>
<div class="lz-layer"><span class="lz-k">2. Trần băng thông (Bandwidth)</span><span class="lz-v">Tải gói JS <code>260 KB</code> cùng ảnh hero <code>210 KB</code> chỉ mất vài chục mili-giây trên Wi-Fi 100 Mbps, nhưng kéo dài <strong>hơn 2 giây</strong> trên mạng 4G nghẽn ở mức 1,6 Mbps.</span></div>
<div class="lz-layer"><span class="lz-k">3. Giảm tốc CPU di động</span><span class="lz-v">Nhân CPU điện thoại tầm trung chạy phân tích JS, <code>JSON.parse</code> và React hydration chậm hơn chip laptop M-series / x86 nhiều lần &mdash; biến tác vụ 16 ms vô hại trên laptop thành tác vụ dài &gt; 70 ms (Long Task) gây khựng cú bấm.</span></div>
<div class="lz-layer"><span class="lz-k">4. Cách bóp: Mô phỏng vs Bóp thật</span><span class="lz-v"><strong>Simulated throttling (Bóp mô phỏng)</strong> &mdash; mặc định của bộ máy Lantern trong Lighthouse &mdash; cho trang tải nhanh rồi dùng toán học ước lượng lại thời gian ở Slow-4G + 4&times; CPU: nhanh và ít nhiễu, nhưng có thể ước sai khởi động chậm TCP hoặc ảnh giấu sau JS. <strong>Applied throttling (Bóp thật)</strong> &mdash; trong DevTools CDP hoặc bóp mức gói tin của WebPageTest &mdash; hãm từng gói byte và làm chậm CPU ngay lúc chạy, lâu hơn nhưng lôi ra đúng thác request thật.</span></div>
</div>

<p><strong>Demo 1 &mdash; Chứng minh ảo giác máy mạnh và đo thật TRƯỚC/SAU dưới cùng cấu hình bóp Slow-4G + 4&times; CPU (phép đo thật):</strong> Trong <code>chay/perf-11-2-lab-field/01-lab-vs-throttled-waterfall.mjs</code> (server HTTP cục bộ trên <code>127.0.0.1:19713</code>), ta dựng một trang LabFlow gồm HTML, CSS, JS client và ảnh hero. Thay vì ước lượng trên giấy, server thực sự hãm tốc độ phát từng mảnh 16 KB ở mức <code>1,6 Mbps &approx; 200 KB/giây</code> kèm trễ RTT <code>150 ms</code>, còn phía client chạy thật <code>JSON.parse</code> + vòng lặp hydration nhân hệ số CPU <code>1&times;</code> (laptop) so với <code>4&times;</code> (di động tầm trung). Ta đo liên tiếp ba cấu hình: (1) <strong>BEFORE</strong> trên laptop không bóp mạng/CPU; (2) đúng nguyên mã <strong>BEFORE</strong> đó nhưng bật bóp thật Slow-4G + 4&times; CPU (ảnh hero chỉ được phát hiện <em>sau khi</em> tải và chạy xong gói JS 260 KB); và (3) <strong>AFTER</strong> đã tối ưu dưới <strong>đúng cùng cấu hình Slow-4G + 4&times; CPU</strong> (tách gói JS <code>260 KB &rarr; 72 KB</code>, nén ảnh hero WebP <code>210 KB &rarr; 78 KB</code>, rút gọn CSS tới hạn <code>38 KB &rarr; 12 KB</code>, phân trang dữ liệu khởi tạo và thêm <code>&lt;link rel=&quot;preload&quot;&gt;</code> để ảnh hero tải song song với JS).</p>

<p><em>Đo trên máy soạn (macOS arm64, Node v26.8.1), một lần chạy &mdash; máy bạn sẽ khác.</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-11-2-lab-field/01-lab-vs-throttled-waterfall.mjs (trích lõi)</span>
<span class="tok-comment">// Bóp mạng thật (Applied shaping): trễ RTT + chia mảnh 16 KB theo tốc độ bytesPerSec</span>
async function sendShaped(res, buf, rttMs, bytesPerSec) {
  if (rttMs &gt; 0) await sleep(rttMs);
  res.writeHead(200, { &#39;Content-Type&#39;: &#39;application/octet-stream&#39;, &#39;Content-Length&#39;: buf.length });
  const chunkSize = 16_384;
  for (let offset = 0; offset &lt; buf.length; offset += chunkSize) {
    const slice = buf.subarray(offset, Math.min(offset + chunkSize, buf.length));
    res.write(slice);
    if (offset + chunkSize &lt; buf.length) await sleep((slice.length / bytesPerSec) * 1000);
  }
  res.end();
}

<span class="tok-comment">// Cấu hình Slow-4G bóp thật: 150 ms RTT, 1,6 Mbps (~200 KB/s), giảm tốc CPU 4x</span>
const slow4g = { rttMs: 150, bytesPerSec: 200_000, cpuSlowdown: 4 };</code></pre>

<div class="out">Host: darwin arm64 | Node v26.8.1
Server: http://127.0.0.1:19713 | Applied Slow-4G = 150ms RTT, 1.6 Mbps (~200 KB/s), 4x CPU
Assets BEFORE: HTML 18KB, CSS 38KB, JS 260KB, Hero 210KB (after JS) | AFTER: HTML 16KB, CSS 12KB, JS 72KB, Hero 78KB (preloaded)

Profile                                   |    TTFB |  JS CPU |     TBT |     LCP | CWV LCP
------------------------------------------+---------+---------+---------+---------+-----------
1. BEFORE on Dev Laptop (0ms RTT, 1x CPU) |   0.8ms |  16.7ms |   0.0ms |    21ms | GOOD
2. BEFORE on Slow-4G + 4x CPU (applied)   | 379.3ms |  70.5ms |  20.5ms |  3047ms | NEEDS_IMPR
3. AFTER  on Slow-4G + 4x CPU (applied)   | 379.4ms |   0.1ms |   0.0ms |   860ms | GOOD

Illusion gap: Same BEFORE code scored 21ms (GOOD) on unthrottled laptop vs 3047ms (NEEDS_IMPR) under Slow-4G + 4x CPU (142.9x slower).
Real fix under identical Slow-4G + 4x CPU: LCP dropped 3047ms -&gt; 860ms (3.54x faster, NEEDS_IMPR -&gt; GOOD).</div>

<p>Hãy đặt Dòng 1 cạnh Dòng 2 &mdash; đó là <strong>cùng một dòng mã, cùng một đống byte</strong>! Trên laptop không bóp, LCP đẹp như mơ ở <code>21 ms (GOOD)</code> và TBT bằng <code>0,0 ms</code>. Chỉ cần bật giả lập di động thực tế (<code>150 ms RTT</code>, <code>1,6 Mbps</code>, <code>4&times; CPU</code>), chính trang đó rơi xuống <strong><code>3.047 ms (NEEDS_IMPR)</code></strong> &mdash; <strong>chậm hơn 142,9 lần</strong> &mdash; trong khi CPU hydration vọt qua mốc 50 ms (<code>70,5 ms</code> CPU, <code>20,5 ms</code> TBT). Còn Dòng 3 chứng minh nguyên tắc vàng (<em>đo trước, sửa sau, đo lại trong cùng điều kiện</em>): giữ nguyên cấu hình Slow-4G + 4&times; CPU, sau khi cắt gọn JS/CSS/ảnh và preload ảnh hero song song, LCP tụt <strong>3,54 lần</strong> từ <code>3.047 ms</code> xuống còn <strong><code>860 ms (GOOD)</code></strong> và TBT về <code>0,0 ms</code>.</p>

<p>Trên máy cá nhân có sẵn Chrome, bạn có thể tự so sánh chế độ bóp mô phỏng mặc định của Lighthouse với chế độ bóp thật qua dòng lệnh (<em>đoạn lệnh này không chạy trong bài &mdash; máy soạn không cài Chrome/Lighthouse CLI; hành vi bóp Slow-4G + 4&times; CPU tương đương đã chạy thật ở Demo 1 phía trên</em>):</p>

<pre><code class="language-bash"><span class="tok-comment"># 1) Chạy Lighthouse di động mặc định (bóp mô phỏng Lantern: nhanh, ít nhiễu)</span>
npx lighthouse https://staging.labflow.example/rooms --form-factor=mobile --output=html --output-path=./lh-sim.html

<span class="tok-comment"># 2) Bóp thật bằng DevTools (làm chậm mạng &amp; CPU trực tiếp trong lúc tải trang)</span>
npx lighthouse https://staging.labflow.example/rooms --form-factor=mobile --throttling-method=devtools --output=html --output-path=./lh-applied.html</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy &mdash; Mừng rỡ vì điểm Lighthouse Desktop không bóp đạt 98/100 (hoặc tưởng TBT thấp nghĩa là INP chắc chắn xanh).</strong> Thứ nhất, chạy Lighthouse cấu hình máy tính để bàn hoặc không bóp mạng sẽ che sạch thác request hàng giây trên 4G (Demo 1: <code>21 ms</code> so với <code>3.047 ms</code>). Thứ hai, Lighthouse không hề tự bấm vào bộ lọc, menu xổ xuống hay nút đặt phòng như người dùng thật, nên nó không đo được <strong>INP</strong> mà chỉ báo <strong>TBT</strong> lúc mới tải trang. Một trang hoàn toàn có thể đạt <code>TBT = 0 ms</code> lúc mở nhưng đơ 600 ms mỗi khi sinh viên bấm lọc phòng &mdash; chỉ RUM thực địa (hoặc kịch bản tương tác riêng) mới bắt được lỗi này.</p></div>

<h3>3. Nhiễu phòng lab và First View vs Repeat View: vì sao một lượt chạy may mắn hay nói dối (Demo 4)</h3>

<p>Kể cả khi bạn đã bật bóp mạng/CPU tử tế, chỉ chạy phòng lab <strong>một lượt duy nhất</strong> vẫn rất dễ sai lệch. Ở lượt 1, DNS, TCP/TLS, bộ đệm CDN và trình biên dịch JIT của server đều đang nguội &mdash; WebPageTest gọi đây là <strong>First View (Lượt xem đầu tiên)</strong>. Từ lượt 2 trở đi (<strong>Repeat View &mdash; Lượt xem lặp lại</strong>), bộ đệm đã ấm, nhưng bất kỳ một đợt quét virus nền, lượt build Docker hay máy ảo hàng xóm trên CI runner cũng có thể tạo ra một gai trễ 250 ms bất ngờ. Nếu một dev bấm chạy Lighthouse 3 lần cho tới khi gặp lượt may mắn được 92 điểm rồi chụp gửi sếp, đó là &ldquo;chọn điểm đẹp&rdquo;, không phải kỹ thuật đo hiệu năng.</p>

<p>Đó là lý do WebPageTest mặc định chạy nhiều lượt lẻ (3, 5 hoặc 9 lượt) rồi chọn <strong>lượt trung vị (median run)</strong> (đồng thời tách riêng bảng First View và Repeat View!), và cũng là cơ chế mà Lighthouse CI (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-4-lighthouse-ci">Bài 11.4</a>) dùng để chặn nhiễu trên mỗi Pull Request.</p>

<p><strong>Demo 4 &mdash; Đo thật 9 lượt phòng lab nối tiếp có First View nguội và 1 gai nhiễu hàng xóm (phép đo thật):</strong> Trong <code>chay/perf-11-2-lab-field/04-lab-variance-median-runs.mjs</code> (cổng <code>127.0.0.1:19715</code>), ta gọi một trang SSR 9 lần liên tiếp. Lượt 1 phải dựng template từ đầu (trượt cache + chi phí kết nối lạnh), Lượt 6 gặp đúng một gai tranh chấp CPU thật 140 ms trên máy chạy, còn Lượt 2&ndash;5 và 7&ndash;9 là các lượt ấm bình thường. Ta đối chiếu <code>Lượt 1 riêng</code>, <code>Min (chọn lượt đẹp nhất)</code>, <code>Trung bình (Mean)</code> và <code>Trung vị (Median)</code>.</p>

<p><em>Đo trên máy soạn (macOS arm64, Node v26.8.1), một lần chạy &mdash; máy bạn sẽ khác.</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-11-2-lab-field/04-lab-variance-median-runs.mjs (trích lõi)</span>
const allMs = runs.map((r) =&gt; r.ms);
const sortedAll = [...allMs].sort((a, b) =&gt; a - b);
const meanAll = allMs.reduce((a, b) =&gt; a + b, 0) / allMs.length;
const medianAll = sortedAll[Math.floor(sortedAll.length / 2)];
<span class="tok-comment">// Tách riêng Lượt 1 (Cold First View) khỏi Trung vị các lượt ấm (Lượt 2..9)</span></code></pre>

<div class="out">Host: darwin arm64 | Node v26.8.1
Target: http://127.0.0.1:19715/lab-page | 9 sequential lab runs (Run 1 = First View, Runs 2-9 = Repeat Views)

Run | Duration | Bytes   | Observation
----+----------+---------+------------------------------------
  1 |  338.9ms | 2017789 | COLD first view (cache miss + TLS)
  2 |  126.3ms | 2017789 | warm run
  3 |  126.3ms | 2017789 | warm run
  4 |  124.7ms | 2017789 | warm run
  5 |  123.9ms | 2017789 | warm run
  6 |  373.8ms | 2017789 | OUTLIER (noisy CI neighbor spike)
  7 |  124.1ms | 2017789 | warm run
  8 |  123.8ms | 2017789 | warm run
  9 |  123.2ms | 2017789 | warm run

Run 1 only (Cold First View)  : 338.9ms  &lt;- valuable separately, never mix blindly
Cherry-picked Min (best run)  : 123.2ms  &lt;- hides spikes &amp; cold cost
Mean of all 9 runs            : 176.1ms  &lt;- pulled up by Run 1 &amp; Run 6 outlier
Median of all 9 runs          : 124.7ms  &lt;- stable CI signal (ignores Run 1 &amp; Run 6)
Median of warm runs (2..9)    : 124.7ms  &lt;- stable Repeat View baseline
Spread (Max / Min)            : 3.03x (123.2ms .. 373.8ms) | p75=126.3ms</div>

<p>Hãy nhìn độ giãn <code>3,03 lần</code> (<code>123,2 ms</code> tới <code>373,8 ms</code>) chỉ trong 9 lượt đo trên cùng một server! Nếu CI chấm PR của bạn bằng đúng Lượt 6 (<code>373,8 ms</code>) hoặc bằng trung bình cộng (<code>176,1 ms</code>, bị hai điểm ngoại lai kéo vọt lên +41%), đường ống CI sẽ đỏ chập chờn gây mất niềm tin. Lấy <strong>trung vị (Median = <code>124,7 ms</code>)</strong> bỏ qua hoàn toàn gai nhiễu hàng xóm, trong khi ghi riêng <strong>Lượt 1 (Cold First View = <code>338,9 ms</code>)</strong> giúp bạn vẫn bắt được lỗi nếu ai đó vô tình làm hỏng khởi động nguội SSR hay cache CDN.</p>

<h3>4. Giám sát người dùng thật (RUM): gửi <code>web-vitals</code> từ trình duyệt về backend Node.js (Demo 2)</h3>

<p>Phòng lab chỉ cho biết trang của bạn <em>có thể</em> nhanh tới đâu trong một kịch bản sạch sẽ. Để biết trang <em>thực sự</em> chạy thế nào trên hàng nghìn chiếc Android, iPhone, Wi-Fi trường học và 4G chập chờn, bạn cần triển khai <strong>RUM (Real User Monitoring &mdash; Giám sát người dùng thật)</strong> bằng thư viện chính thức siêu nhẹ <code>web-vitals</code> của Google.</p>

<p>Dưới đây là khuôn mẫu tích hợp chuẩn phía trình duyệt (dùng API <code>web-vitals</code> hiện hành: <code>onLCP</code>, <code>onINP</code>, <code>onCLS</code>, <code>onTTFB</code>). Chú ý hai chi tiết sống còn khi lên production: (1) ưu tiên gửi gói tin qua <code>navigator.sendBeacon()</code> &mdash; dự phòng bằng <code>fetch(..., { keepalive: true })</code> &mdash; vì CLS và INP cuối cùng thường chỉ chốt ngay khoảnh khắc người dùng đóng tab hoặc chuyển trang (một lệnh <code>fetch</code> thường sẽ bị trình duyệt huỷ ngang, làm rớt mất đúng các phiên chậm nhất!); và (2) đính kèm các nhãn phân khúc có số lượng giá trị nhỏ (<code>device</code>, <code>net</code>, <code>route</code> và <code>cf_cache</code>) để backend tách phân vị sạch sẽ (<em>đoạn mã trình duyệt này không chạy trên máy soạn Node.js &mdash; cần môi trường trình duyệt; phần endpoint backend nhận đúng payload này đã chạy thật ở Demo 2 ngay bên dưới</em>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Module phía trình duyệt (vd Client Component trong layout Next.js)</span>
import { onLCP, onINP, onCLS, onTTFB } from &#39;web-vitals&#39;;

function sendToRum(metric) {
  const payload = JSON.stringify({
    name: metric.name,          <span class="tok-comment">// &#39;LCP&#39; | &#39;INP&#39; | &#39;CLS&#39; | &#39;TTFB&#39;</span>
    value: metric.value,        <span class="tok-comment">// ms (hoặc không đơn vị với CLS)</span>
    rating: metric.rating,      <span class="tok-comment">// &#39;good&#39; | &#39;needs-improvement&#39; | &#39;poor&#39;</span>
    route: window.location.pathname,
    device: window.innerWidth &lt; 768 ? &#39;mobile&#39; : &#39;desktop&#39;,
    net: navigator.connection ? navigator.connection.effectiveType : &#39;other&#39;,
    cf_cache: document.documentElement.dataset.cfCache || &#39;UNKNOWN&#39;,
  });

  <span class="tok-comment">// Ưu tiên sendBeacon để số liệu không bị huỷ khi đóng tab; dự phòng keepalive fetch</span>
  const url = &#39;/api/rum&#39;;
  if (navigator.sendBeacon) {
    const blob = new Blob([payload], { type: &#39;application/json&#39; });
    navigator.sendBeacon(url, blob);
  } else {
    fetch(url, { method: &#39;POST&#39;, body: payload, headers: { &#39;Content-Type&#39;: &#39;application/json&#39; }, keepalive: true });
  }
}

onLCP(sendToRum);
onINP(sendToRum);
onCLS(sendToRum);
onTTFB(sendToRum);</code></pre>

<p>Giờ hãy đội mũ <strong>kỹ sư backend &amp; hiệu năng</strong>. Mỗi lượt xem trang bắn về 3&ndash;4 gói tin (LCP, INP, CLS, TTFB). Đúng giờ mở đăng ký phòng lab LabFlow hay giờ flash sale, 2.000 sinh viên mở trang cùng lúc sẽ dội <strong>6.000&ndash;8.000 request <code>POST /api/rum</code></strong> vào backend Express chỉ trong vài giây! Nếu mỗi gói tin bạn lại mở một giao dịch ghi CSDL đồng bộ, chính hệ thống đo đạc của bạn sẽ tranh kết nối với luồng đặt phòng thật và tự tay đánh sập VPS. Hãy thiết kế ống thu RUM như một chiếc phễu gọn nhẹ, có lá chắn bảo vệ:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1. Trình duyệt</span><span class="lz-t"><code>web-vitals</code> + <code>sendBeacon</code></span><span class="lz-d">Đo LCP/INP/CLS/TTFB không chặn giao diện; có thể lấy mẫu cố định theo phiên (vd 10&ndash;20% ở web lưu lượng rất lớn) để giữ tải trong tầm kiểm soát.</span></div>
<div class="lz-step"><span class="lz-k">2. Cổng kiểm biên</span><span class="lz-t">Trần kích thước + kiểm lược đồ</span><span class="lz-d">Chặn thân gói &gt; 4 KB (<code>HTTP 413</code>), từ chối tên chỉ số lạ và giá trị đầu độc ngoài miền như <code>LCP=999999</code> (<code>HTTP 400</code>).</span></div>
<div class="lz-step"><span class="lz-k">3. Tẩy PII &amp; gom route</span><span class="lz-t">Xoá tham số &amp; gộp ID động</span><span class="lz-d">Cắt sạch <code>?token=</code>/<code>?email=</code> và chuẩn hoá <code>/rooms/1042</code> &rarr; <code>/rooms/:id</code> để không lộ dữ liệu cá nhân và tránh nổ lực lượng nhãn (cardinality).</span></div>
<div class="lz-step"><span class="lz-k">4. Gom lô &amp; trả 204</span><span class="lz-t">Bộ đệm RAM &rarr; ghi lô một lần</span><span class="lz-d">Trả ngay <code>HTTP 204 No Content</code> và xả lô 50&ndash;500 dòng trong 1 giao dịch CSDL (hoặc đẩy sang Redis/hàng đợi), giảm số lần commit CSDL gấp 50 lần+.</span></div>
</div>

<p><strong>Demo 2 &mdash; Gia cố và thử tải trạm thu RUM Node.js (TRƯỚC ghi đồng bộ từng gói vs SAU gom lô bộ đệm, phép đo thật):</strong> Trong <code>chay/perf-11-2-lab-field/02-rum-ingest-backend.mjs</code> (cổng <code>127.0.0.1:19714</code>, mô hình tải đóng <code>concurrency=20</code>, <code>300</code> gói tin/pha, lưu thật vào <code>node:sqlite</code>), trước hết ta kiểm chứng 4 chốt bảo vệ (gói đầu độc ngoài miền, tên chỉ số giả mạo, gói vượt trần <code>4 KB</code> và tẩy PII/chuẩn hoá đường dẫn trên <code>/rooms/1042?token=secret_jwt...&amp;email=...</code>). Tiếp đó, ta đo thông lượng và độ trễ đuôi giữa hai cách viết backend thật: <strong>BEFORE</strong> (mỗi gói tin ghi đồng bộ 1 dòng + 2 ms giả lập chi phí fsync/commit chặn response, trả JSON <code>200</code>) so với <strong>AFTER</strong> (đẩy vào hàng đợi RAM, xả lô 50 dòng trong 1 giao dịch + trả ngay <code>HTTP 204 No Content</code>).</p>

<p><em>Đo trên máy soạn (macOS arm64, Node v26.8.1), một lần chạy &mdash; máy bạn sẽ khác.</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-11-2-lab-field/02-rum-ingest-backend.mjs (trích lõi)</span>
function normalizeRoute(rawPath) {
  if (typeof rawPath !== &#39;string&#39; || !rawPath.startsWith(&#39;/&#39;)) return &#39;/unknown&#39;;
  const cleanPath = rawPath.split(&#39;?&#39;)[0].split(&#39;#&#39;)[0].slice(0, 120);
  return cleanPath
    .replace(/&#92;/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi, &#39;/:uuid&#39;)
    .replace(/&#92;/&#92;d+/g, &#39;/:id&#39;);
}

<span class="tok-comment">// AFTER: đẩy gói hợp lệ vào bộ đệm, xả lô 50 dòng trong 1 giao dịch, trả 204 ngay</span>
batchQueue.push(row);
if (batchQueue.length &gt;= 50) flushBatch();
res.writeHead(204);
res.end();</code></pre>

<div class="out">Host: darwin arm64 | Node v26.8.1
Collector: http://127.0.0.1:19714/api/rum | Load: CLOSED MODEL (concurrency=20, 300 beacons/phase)

=== 1. Guardrails against RUM poisoning &amp; oversized payloads ===
Out-of-range poison (LCP=999999ms) -&gt; HTTP 400 (rejected)
Unknown metric name (SQL_INJECT)   -&gt; HTTP 400 (rejected)
Oversized body (&gt; 4 KB)            -&gt; HTTP 413 (rejected)
PII &amp; cardinality scrubbing        -&gt; &quot;/rooms/1042?token=secret_jwt...&amp;email=...&quot; stored as &quot;/rooms/:id&quot;

=== 2. Backend RUM ingestion throughput (BEFORE vs AFTER batching) ===
Phase                              | Stored | DB Commits |      RPS |     p50 |     p95 |     p99
-----------------------------------+--------+------------+----------+---------+---------+--------
BEFORE (sync 1-beacon=1-write 200) |    300 |        300 |      421 |  45.7ms |  55.1ms | 211.5ms
AFTER  (buffer batch=50 + HTTP 204)|    300 |          6 |     8834 |   1.8ms |   4.0ms |   4.5ms

Result: Batching reduced DB commits 300 -&gt; 6 (50x fewer), lifted RPS 21.0x, and cut ingest p95 55.1ms -&gt; 4.0ms.</div>

<p>Bảng so sánh trước/sau này cực kỳ đáng giá cho bất kỳ lập trình viên Node.js hay Spring Boot nào: gom lô 50 gói tin mỗi lần commit và trả <code>HTTP 204</code> giúp giảm số lần commit CSDL <strong>50 lần</strong> (<code>300 &rarr; 6</code>), nâng thông lượng lên <strong>21,0 lần</strong> (<code>421 &rarr; 8.834 RPS</code>) và hạ <code>p95</code> nhận gói từ <code>55,1 ms</code> xuống chỉ còn <strong><code>4,0 ms</code></strong> (<code>p99: 211,5 ms &rarr; 4,5 ms</code>). Khi chạy thật trên production, nhớ đặt thêm hẹn giờ xả lô định kỳ (vd mỗi 5 giây) và xả nốt khi nhận tín hiệu <code>SIGTERM</code> lúc tắt container êm để không rơi số liệu nằm trong RAM.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy &mdash; Lưu nguyên chuỗi <code>window.location.href</code> vào bảng RUM hoặc nhãn Prometheus.</strong> Hai thảm hoạ xảy ra cùng lúc: (1) các tham số truy vấn như <code>?reset_token=...</code>, <code>?email=...</code> hay <code>?student_id=...</code> làm rò rỉ dữ liệu cá nhân (PII) thẳng vào bảng log phân tích; và (2) hàng nghìn URL khác nhau kiểu <code>/rooms/1001</code>, <code>/rooms/1002</code>, <code>/rooms/9999</code> gây <strong>bùng nổ lực lượng nhãn (cardinality explosion)</strong> làm phình RAM Prometheus và treo truy vấn báo cáo. Luôn cắt bỏ phần query string và chuẩn hoá ID động thành khuôn mẫu route (<code>/rooms/:id</code>) trước khi lưu.</p></div>

<h3>5. Phân vị ở phía người dùng: p95 máy chủ vs p75 trình duyệt, cái bẫy lấy trung bình phân vị và tách phân khúc (Demo 3)</h3>

<p>Khi hàng nghìn gói tin RUM đã về tới PostgreSQL, ClickHouse hay Prometheus histogram, bạn đọc chúng thế nào cho không tự lừa mình? Có ba sự thật thống kê cốt lõi với phân vị phía người dùng &mdash; nối tiếp trực tiếp <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-1-do-tre">Bài 1.1</a>:</p>

<ol>
  <li><strong><code>p95</code> API ở máy chủ và <code>p75</code> trình duyệt ở phía người dùng đo hai thế giới khác hẳn nhau:</strong> API Express/PostgreSQL của bạn có thể trả về cực nhanh ở <code>p95 = 44&ndash;70 ms</code>, nhưng sinh viên ngoài đời vẫn chờ <code>3.500+ ms</code> mới thấy ảnh chính (LCP) vì RTT sóng 4G, bắt tay TLS, trượt cache CDN, tải ảnh nặng và chạy JS trên CPU điện thoại chậm. Đừng bao giờ giơ biểu đồ Grafana phía server ra để cãi rằng &ldquo;web đâu có chậm&rdquo;.</li>
  <li><strong>Tuyệt đối không lấy trung bình cộng của các phân vị:</strong> Giả sử bạn tính riêng <code>p75</code> cho Desktop Wi-Fi, Mobile 4G và Mobile 3G, rồi cộng ba số <code>p75</code> đó chia 3 để báo cáo &ldquo;p75 toàn hệ thống&rdquo;. Về mặt toán học, trung bình của các phân vị <strong>KHÔNG PHẢI</strong> phân vị của tập hợp gộp! Tuỳ vào tỷ trọng lượt xem từng nhóm, công thức sai này có thể báo thấp hơn hoặc cao hơn thực tế tới hàng trăm mili-giây. Luôn phải tính phân vị trên toàn bộ tập mẫu gốc gộp chung (hoặc cộng dồn các ô histogram / cấu trúc t-digest có thể gộp được).</li>
  <li><strong>Luôn tách phân khúc theo thiết bị, mạng, route và trạng thái cache:</strong> Một con số <code>p75</code> gộp chung cả website sẽ trộn lẫn người dùng máy tính cáp quang siêu nhanh với người dùng di động 4G. Nếu máy tính chiếm phần lớn lưu lượng, <code>p75</code> tổng vẫn xanh trong khi nhóm di động trượt cache đang chịu cảnh tải trang hơn 4 giây.</li>
</ol>

<div class="note-ct"><strong>Liên hệ trực tiếp với <code>cuongthai.com</code>:</strong> Trên <code>cuongthai.com</code> (Cloudflare &rarr; nginx &rarr; Docker Compose trên một VPS 6 GB RAM), hồi <strong>nginx vô tình nuốt mất header <code>Cache-Control</code> của Next.js</strong> (<a href="/courses/deploy-vps/learn?lessonSlug=deploy-12-4-cdn-tep-tinh">Deploy VPS 12.4</a> &amp; <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-3-cdn">Bài 9.3</a>), người dùng máy tính nối cáp quang gần như chẳng thấy chậm thêm bao nhiêu khi request đi về VPS. Nhưng người dùng di động 4G rơi vào <code>cf-cache-status: MISS</code> phải gánh trọn độ trễ về máy chủ gốc cộng thêm RTT di động. Nếu không có RUM gắn nhãn <code>cf_cache</code> và <code>device</code>, mở thử trên laptop Wi-Fi ở nhà bạn sẽ tưởng mọi thứ đều ổn.</div>

<p><strong>Demo 3 &mdash; Tính thật phân vị phía người dùng (gộp chuẩn vs sai lầm chia trung bình phân vị vs tách phân khúc) trên 2.000 lượt xem RUM (phép đo thật):</strong> Trong <code>chay/perf-11-2-lab-field/03-client-side-percentiles-segmentation.mjs</code>, ta nạp 2.000 lượt truy cập thực địa tái lập được của LabFlow vào <code>node:sqlite</code> gồm 3 nhóm (800 Desktop Wi-Fi, 900 Mobile 4G, 300 Mobile 3G), so sánh <strong>BEFORE</strong> (lỗi <code>Cache-Control</code> làm tỷ lệ trúng cache biên trên di động chỉ đạt 40%) với <strong>AFTER</strong> (khôi phục <code>Cache-Control</code> nâng tỷ lệ trúng cache di động lên 92%). Ở cả hai pha, script in đồng thời API server <code>p50/p95</code>, Client RUM <code>p50/p75/p95</code> thật, bảng tách từng phân khúc và sai số chính xác của phép tính sai &ldquo;trung bình cộng các p75&rdquo;.</p>

<p><em>Đo trên máy soạn (macOS arm64, Node v26.8.1), phép tính SQLite tất định.</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-11-2-lab-field/03-client-side-percentiles-segmentation.mjs (trích lõi)</span>
<span class="tok-comment">// p75 gộp đúng trên toàn bộ mẫu gốc so với phép tính SAI lấy trung bình các p75 phân khúc</span>
const allLcp = db.prepare(&#39;SELECT lcp_ms FROM rum ORDER BY lcp_ms&#39;).all().map((r) =&gt; r.lcp_ms);
const trueGlobalP75 = pct(allLcp, 75);
const wrongAvgOfP75 = mean(segP75s);
<span class="tok-comment">// Tách theo (segment, cache) để nút thắt Mobile 4G + MISS không bị Desktop Wi-Fi che khuất</span></code></pre>

<div class="out">Host: darwin arm64 | Node v26.8.1

=== BEFORE: nginx stripped Cache-Control (Mobile edge HIT=40%) (n=2000 real-user views) ===
Server-side API latency : p50=19.3ms | p95=70.3ms (looks green on backend Grafana!)
Client-side RUM LCP     : p50=1890ms | p75=3510ms [NEEDS_IMPR] | p95=4710ms

Segment         | Cache | Views |  LCP p50 |  LCP p75 |  LCP p95 | CWV (p75)
----------------+-------+-------+----------+----------+----------+-----------
Desktop + Wi-Fi | HIT   |   742 |    948ms |   1075ms |   1178ms | GOOD
Desktop + Wi-Fi | MISS  |    58 |   1598ms |   1834ms |   1992ms | GOOD
Mobile  + 3G    | HIT   |   113 |   2539ms |   2756ms |   2931ms | NEEDS_IMPR
Mobile  + 3G    | MISS  |   187 |   4775ms |   5313ms |   5635ms | POOR
Mobile  + 4G    | HIT   |   365 |   1819ms |   2027ms |   2156ms | GOOD
Mobile  + 4G    | MISS  |   535 |   3649ms |   4049ms |   4382ms | POOR

Percentile math trap: Mean of segment p75s = 2842ms (WRONG!) vs True pooled p75 = 3510ms (error = -668ms).

=== AFTER : Cache-Control restored (Mobile edge HIT=92%)      (n=2000 real-user views) ===
Server-side API latency : p50=15.7ms | p95=44.1ms (looks green on backend Grafana!)
Client-side RUM LCP     : p50=1655ms | p75=2095ms [GOOD] | p95=2931ms

Segment         | Cache | Views |  LCP p50 |  LCP p75 |  LCP p95 | CWV (p75)
----------------+-------+-------+----------+----------+----------+-----------
Desktop + Wi-Fi | HIT   |   742 |    948ms |   1075ms |   1178ms | GOOD
Desktop + Wi-Fi | MISS  |    58 |   1598ms |   1834ms |   1992ms | GOOD
Mobile  + 3G    | HIT   |   280 |   2546ms |   2780ms |   2929ms | NEEDS_IMPR
Mobile  + 3G    | MISS  |    20 |   4940ms |   5237ms |   5603ms | POOR
Mobile  + 4G    | HIT   |   830 |   1828ms |   2021ms |   2162ms | GOOD
Mobile  + 4G    | MISS  |    70 |   3777ms |   4073ms |   4343ms | POOR

Percentile math trap: Mean of segment p75s = 2837ms (WRONG!) vs True pooled p75 = 2095ms (error = +741ms).

Field outcome: Global client LCP p75 improved 3510ms (NEEDS_IMPR) -&gt; 2095ms (GOOD); client p95 dropped 4710ms -&gt; 2931ms.</div>

<p>Dừng lại 10 giây đọc ba phát hiện đắt giá ngay trong một bảng kết quả:</p>
<ul>
  <li><strong>Hố sâu giữa Server và Client:</strong> Ở pha BEFORE, <code>p95</code> của API máy chủ chỉ là <code>70,3 ms</code> cực đẹp, nhưng ở phía trình duyệt người dùng thật, <code>LCP p75</code> tận <code>3.510 ms [NEEDS_IMPR]</code> và <code>p95</code> chạm <code>4.710 ms</code>!</li>
  <li><strong>Bẫy lấy trung bình phân vị nói dối theo CẢ HAI CHIỀU:</strong> Ở BEFORE, lấy trung bình cộng 6 con số <code>p75</code> phân khúc ra <code>2.842 ms</code> &mdash; <strong>nói giảm</strong> tới <code>-668 ms</code> so với sự thật. Bất ngờ hơn nữa: sang AFTER, đúng công thức sai đó lại ra <code>2.837 ms</code> (báo động giả <code>NEEDS_IMPR</code>!) dù <code>p75</code> gộp thật đã hạ gọn xuống <strong><code>2.095 ms [GOOD]</code></strong> (<strong>nói quá</strong> tới <code>+741 ms</code> vì nhóm 3G MISS bé xíu chỉ 20 lượt bị cộng ngang hàng với nhóm 4G HIT 830 lượt!).</li>
  <li><strong>Tách phân khúc chỉ mặt đặt tên thủ phạm:</strong> Nhìn bảng BEFORE, <code>Desktop + Wi-Fi</code> kể cả lúc MISS vẫn <code>GOOD</code> (<code>1.834 ms</code>), còn <code>Mobile + 4G + MISS</code> (535 lượt!) đang chết chìm ở <code>4.049 ms [POOR]</code>. Khôi phục <code>Cache-Control</code> chuyển 465 lượt 4G từ <code>MISS</code> sang <code>HIT</code> (<code>2.021 ms [GOOD]</code>), kéo <code>p75</code> toàn trang từ <code>3.510 ms</code> về <code>2.095 ms [GOOD]</code> và giảm <code>p95</code> người dùng tới <code>1.779 ms</code>!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy &mdash; Chạy <code>SELECT AVG(p75_lcp) FROM hourly_rum_summary</code> trong SQL hoặc Grafana để tính p75 ngày/tuần.</strong> Câu lệnh nhìn rất gọn và chạy rất nhanh, nhưng trả ra con số vô nghĩa về toán học (lệch từ <code>-668 ms</code> tới <code>+741 ms</code> trong Demo 3!). Khi cần gộp số liệu RUM theo ngày hoặc theo khu vực, hãy giữ mẫu gốc (với web quy mô vừa/nhỏ như LabFlow hay <code>cuongthai.com</code>) hoặc lưu dạng <strong>histogram các ô cố định</strong> (như đã học ở <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-3-histogram">Observability 4.3</a>) để cộng số đếm từng ô trước rồi mới tính <code>p75</code> và <code>p95</code>.</p></div>

<h3>6. &ldquo;Nếu&hellip; thì sao?&rdquo;, sự cố thật và góc nhìn kẻ xấu</h3>

<h4>&ldquo;Nếu&hellip; thì sao?&rdquo; &mdash; ba tình huống hay làm dev hoang mang</h4>
<ol>
  <li><strong>Nếu hôm nay bạn deploy bản sửa LCP rất ngon, bảng RUM tự dựng báo <code>p75</code> tụt từ 3,5 giây xuống 2,0 giây ngay trong buổi chiều, nhưng tuần sau Google Search Console / CrUX vẫn báo đỏ &ldquo;Cần cải thiện&rdquo;?</strong> Đừng hoảng và đừng vội hoàn tác (rollback)! CrUX tính trên <strong>cửa sổ trượt 28 ngày</strong>. Khi bạn vừa deploy xong, 27 ngày dữ liệu cũ chậm vẫn áp đảo trong cửa sổ; phải mất khoảng 2&ndash;4 tuần CrUX mới phản ánh trọn vẹn bản sửa. Đó chính là lý do đội kỹ thuật cần RUM tự dựng để kiểm chứng sau vài phút, còn CrUX dùng để đối chiếu cuối tháng.</li>
  <li><strong>Nếu điểm Lighthouse trang chủ công khai đạt 96/100, nhưng sinh viên đã đăng nhập vào trang đặt phòng vẫn kêu lag?</strong> Mặc định các công cụ lab như Lighthouse chỉ mở URL công khai chưa đăng nhập (thường được cache tĩnh gọn nhẹ). Trang sau khi đăng nhập bỏ qua cache biên, chạy truy vấn cá nhân hoá và tải bảng biểu/JS nặng hơn nhiều. Hãy đo cả luồng đã đăng nhập bằng kịch bản WebPageTest/Lighthouse user flow <em>và</em> tách bảng RUM theo từng <code>route</code> (<code>/dashboard</code> tách khỏi <code>/</code>).</li>
  <li><strong>Nếu một số người dùng bật trình chặn quảng cáo (ad blocker) chặn luôn request tới <code>/api/rum</code>?</strong> Hiện tượng này tạo ra <strong>thiên lệch chọn mẫu (selection bias)</strong> &mdash; nhóm người dùng máy tính rành kỹ thuật dùng ad blocker biến mất khỏi dữ liệu RUM trong khi nhóm di động ở lại, khiến <code>p75</code> tổng trông chậm hơn nhẹ so với thực tế. Đặt đường dẫn thu RUM ngay trên tên miền chính (tránh đặt tên lộ liễu như <code>/analytics</code> hay <code>/track</code>) sẽ giảm bị chặn nhầm, đồng thời đối chiếu xu hướng RUM với CrUX để kiểm tra điểm mù.</li>
</ol>

<h4>Sự cố thật có nguồn &amp; bài học rút ra</h4>
<ul>
  <li><strong>HealthCare.gov (01/10/2013):</strong> Kiểm thử trước ngày mở cửa không kiểm chứng đầy đủ trải nghiệm người dùng thật dưới tải đầu-cuối; ngay ngày ra mắt, lưu lượng thực địa làm cả backend lẫn trang giao diện sập dây chuyền. <em>Bài học:</em> Vài lượt đo phòng lab sạch sẽ tách biệt không bao giờ thay thế được thử tải sát thực tế kèm giám sát người dùng thật.</li>
  <li><strong>Cloudflare (18/11/2025)</strong> (<a href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">báo cáo sự cố chính thức</a>): Tệp đặc trưng Bot Management phình quá ngưỡng gây lỗi <code>5xx</code> trên proxy lõi FL2 từ 11:20 UTC. <em>Bài học:</em> Vì người dùng thực địa đi qua mọi chặng từ biên CDN tới origin, kết hợp đầu dò lab đa khu vực (như WebPageTest/synthetic probes) với RUM giúp phân biệt ngay lỗi ở tầng biên hay ở máy chủ gốc.</li>
  <li><strong>Bài học vận hành thật từ <code>cuongthai.com</code>:</strong> Thứ nhất, vụ nginx nuốt header <code>Cache-Control</code> của Next.js (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-3-cdn">Bài 9.3</a>) chứng minh vì sao <strong>tách RUM theo <code>cf_cache</code></strong> cực kỳ quan trọng: đo thử trên laptop cáp quang dễ che khuất cơn đau của người dùng 4G bị trượt cache. Thứ hai, ngày <strong>10/10/2026</strong>, lượt chạy dev/test ở máy cá nhân từng làm rác lọt lên bucket R2 production và bắn email thật &mdash; lời nhắc sống còn rằng <strong>phải cách ly hoàn toàn gói tin RUM của môi trường dev/staging</strong> (tắt gửi ở <code>localhost</code> hoặc gắn cờ môi trường) để lượt chạy trên máy dev không làm bẩn biểu đồ <code>p75</code> của production!</li>
</ul>

<h4>Góc kẻ xấu (bảo mật &amp; riêng tư) và cách phòng vệ</h4>
<ul>
  <li><strong>Dội bom endpoint RUM không cần đăng nhập &amp; đầu độc bảng số liệu:</strong> Vì <code>POST /api/rum</code> mở cho cả khách vãng lai, kẻ xấu có thể nã payload hàng MB làm cạn RAM/đĩa VPS, hoặc bơm giả <code>LCP = 59000</code> để bật chuông báo động trực ca (pager) lúc 3 giờ sáng. <em>Cách phòng:</em> Khống chế cỡ body (<code>&le; 4 KB</code> &rarr; <code>HTTP 413</code>), kiểm danh sách chỉ số và miền giá trị (<code>HTTP 400</code> như Demo 2), đặt rate limit theo IP ở Cloudflare/nginx và tách bộ đệm ghi RUM khỏi pool giao dịch nghiệp vụ chính.</li>
  <li><strong>Rò rỉ dữ liệu cá nhân (PII) qua URL trong RUM:</strong> Ghi nguyên URL hoặc <code>document.referrer</code> sẽ lưu thẳng token đặt lại mật khẩu, mã OAuth hay email sinh viên vào bảng đo lường mà nhiều người trong công ty đọc được. <em>Cách phòng:</em> Xoá query string và mảnh <code>#hash</code> ở cả client lẫn server, đồng thời chuẩn hoá ID động thành <code>/rooms/:id</code>.</li>
  <li><strong>Lộ thông tin thời gian chéo nguồn (<code>Timing-Allow-Origin</code>):</strong> Trình duyệt cố tình ẩn chi tiết phân rã thời gian (DNS, TLS, TTFB) của tài nguyên khác tên miền (vd ảnh đặt trên tên miền Cloudflare R2 riêng) để chặn trang độc hại dò tốc độ mạng nội bộ. Muốn xem đầy đủ chi tiết tải ảnh R2 trong RUM/WebPageTest mà vẫn an toàn, chỉ bật header <code>Timing-Allow-Origin</code> có chủ đích trên các tài nguyên tĩnh công khai (<a href="/courses/web-security">Web Security</a>).</li>
</ul>

<h3>Ở công ty làm thế nào</h3>

<p>Các đội kỹ thuật bài bản không bao giờ tranh cãi &ldquo;Lighthouse bảo 95 mà RUM bảo chậm&rdquo;. Họ đặt đúng từng công cụ vào đúng vị trí trong dây chuyền phát hành:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Cổng phòng lab trước khi merge (Lighthouse CI &amp; WebPageTest)</div><div class="lz-nsub">Chạy đo di động có bóp mạng/CPU qua 3&ndash;5 lượt trên mỗi PR, lấy <strong>trung vị</strong> (Demo 4) và chặn PR làm phình gói JS hay vỡ ngân sách LCP (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-4-lighthouse-ci">Bài 11.4</a>).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Canh RUM thời gian thực ngay sau khi deploy (sau vài phút)</div><div class="lz-nsub">Thu <code>web-vitals</code> qua <code>POST /api/rum</code> gom lô (Demo 2), đánh dấu mã commit deploy lên Grafana và soi <code>p75</code>/<code>p95</code> tách theo <code>route</code>, <code>device</code>, <code>net</code> và <code>cf_cache</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Cảnh báo SLO thực địa theo phân khúc (Không chia trung bình p75!)</div><div class="lz-nsub">Đặt cảnh báo khi <code>p75</code> di động vượt 2.500 ms (LCP) hoặc 200 ms (INP) trên cửa sổ đủ mẫu, tính từ mẫu gốc gộp chung hoặc histogram cộng dồn được (Demo 3).</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Đối chiếu CrUX hằng tháng &amp; mổ xẻ WebPageTest đa vùng</div><div class="lz-nsub">Kiểm tra tỷ lệ đạt CrUX 28 ngày khớp xu hướng RUM nội bộ, và dùng thác request / filmstrip của WebPageTest từ đúng vùng người dùng (vd Singapore/Việt Nam) mỗi khi một phân khúc chậm đi.</div></div></div>
</div>

<h3>Phỏng vấn viên sẽ hỏi</h3>

<ol>
  <li><strong>[Intern / Fresher] Dữ liệu phòng lab (Lighthouse) khác dữ liệu thực địa (RUM / CrUX) ở điểm nào, và tại sao phải dùng cả hai?</strong>
    <ul>
      <li><em>Trả lời mẫu ngắn:</em> <strong>Phòng lab</strong> chạy mô phỏng có kiểm soát trên một cấu hình thiết bị/mạng cố định (rất tốt để gỡ lỗi và chặn thoái lui trên CI <em>trước khi</em> người dùng gặp lỗi, nhưng không đo được INP thật hay sự đa dạng thiết bị). <strong>Thực địa</strong> (RUM dùng <code>web-vitals</code> hoặc CrUX 28 ngày của Google) ghi nhận trải nghiệm thật của khách hàng trên đủ loại điện thoại, sóng 4G và trạng thái cache &mdash; đó mới là sự thật cuối cùng, nhưng chỉ có <em>sau khi</em> đã phát hành.</li>
      <li><em>Hỏi đào sâu &ldquo;Vì sao?&rdquo;:</em> Tại sao Lighthouse không đo trực tiếp INP được? (Vì một lượt kiểm tra tải trang thông thường không tự bấm lọc hay gõ form như người dùng thật; nó dùng TBT &mdash; Total Blocking Time &mdash; làm chỉ số thay thế trong phòng lab.)</li>
      <li><em>Lỗi trả lời hay gặp:</em> Nói &ldquo;Lighthouse dành cho dev còn RUM chỉ dành cho team SEO/Marketing&rdquo; hoặc nhầm Lighthouse đo dữ liệu người dùng thật.</li>
    </ul>
  </li>
  <li><strong>[Junior, 1&ndash;2 năm] Vì sao trang mới của em chấm Lighthouse trên MacBook được 98/100 mà sinh viên dùng 4G vẫn kêu tải hơn 3 giây?</strong>
    <ul>
      <li><em>Trả lời mẫu ngắn:</em> Chạy Lighthouse không bóp mạng/CPU (hoặc để chế độ Desktop / localhost) đã xoá sạch RTT di động, trần băng thông 1,6 Mbps, CPU điện thoại chậm hơn 4&times; và cảnh trượt cache CDN (như Demo 1 chứng minh: <code>21 ms</code> trên laptop vọt thành <code>3.047 ms</code> dưới Slow-4G + 4&times; CPU). Ngoài ra Lighthouse thường chỉ đo trang chưa đăng nhập với cache trống, không phản ánh luồng tương tác đã đăng nhập.</li>
      <li><em>Hỏi đào sâu &ldquo;Vì sao?&rdquo;:</em> Bóp mô phỏng (simulated throttling) mặc định của Lighthouse khác bóp thật (applied throttling) của WebPageTest ở đâu? (Bóp mô phỏng cho tải nhanh rồi dùng đồ thị ước lượng lại thời gian nên nhanh và ít nhiễu; bóp thật hãm trực tiếp từng gói tin và CPU lúc chạy nên lộ rõ các thác request và TCP slow-start thực tế.)</li>
      <li><em>Lỗi trả lời hay gặp:</em> Đổ lỗi &ldquo;tại điện thoại sinh viên cũ quá&rdquo; thay vì bật bóp Slow-4G + 4&times; CPU và mở biểu đồ thác kiểm tra.</li>
    </ul>
  </li>
  <li><strong>[Mid, 2&ndash;3 năm] Hãy thiết kế endpoint <code>POST /api/rum</code> nhận <code>web-vitals</code> trong Express/Node.js sao cho không làm chậm API chính và không làm lộ dữ liệu người dùng.</strong>
    <ul>
      <li><em>Trả lời mẫu ngắn:</em> Ở trình duyệt, dùng <code>web-vitals</code> (<code>onLCP</code>, <code>onINP</code>, <code>onCLS</code>, <code>onTTFB</code>) và gửi bằng <code>navigator.sendBeacon()</code> (dự phòng <code>fetch(..., { keepalive: true })</code>) để gói tin không mất khi đóng tab. Ở backend <code>POST /api/rum</code>: chặn kích thước thân gói (vd 4 KB &rarr; <code>413</code>), kiểm tra tên chỉ số và miền giá trị (<code>400</code>), cắt bỏ query string và chuẩn hoá ID động (<code>/rooms/:id</code>) để chống lộ PII và nổ cardinality, trả ngay <code>HTTP 204 No Content</code> rồi gom lô ghi CSDL theo đợt (hoặc đẩy qua hàng đợi) để không chiếm pool kết nối chính.</li>
      <li><em>Hỏi đào sâu &ldquo;Vì sao?&rdquo;:</em> Tại sao phải dùng <code>sendBeacon</code> thay cho <code>fetch()</code> thông thường? (Vì CLS và INP cuối phiên thường phát ngay khoảnh khắc người dùng chuyển trang hoặc đóng tab; trình duyệt sẽ huỷ lệnh <code>fetch</code> thường, làm mất đúng những phiên tệ nhất!)</li>
      <li><em>Lỗi trả lời hay gặp:</em> Mỗi gói RUM lại chạy một câu <code>INSERT</code> đồng bộ vào bảng PostgreSQL chính, lưu cả <code>window.location.href</code> đầy token và trả JSON dài dòng.</li>
    </ul>
  </li>
  <li><strong>[Senior / SRE, 3+ năm] Bảng Grafana của đội tính LCP <code>p75</code> toàn cầu mỗi ngày bằng cách lấy trung bình cộng <code>p75</code> theo giờ của 5 khu vực và ra 2.400 ms (Đạt), nhưng CrUX vẫn báo Trượt. Sai ở đâu về mặt toán học và vận hành?</strong>
    <ul>
      <li><em>Trả lời mẫu ngắn:</em> Dính hai lỗi kinh điển: (1) <strong>Sai lầm lấy trung bình các phân vị</strong> &mdash; tuyệt đối không được lấy trung bình của các <code>p75</code> qua nhiều khung giờ hay phân khúc không đều kích thước (Demo 3 chứng minh sai lệch <code>-668 ms</code> tới <code>+741 ms</code>); bắt buộc gộp mẫu gốc hoặc cộng dồn các ô histogram/sketch rồi mới tính <code>p75</code>. (2) <strong>Thiếu phân khúc và lệch mẫu</strong> &mdash; lưu lượng máy tính cáp quang có thể che lấp nhóm Mobile 4G trượt cache CDN, trong khi CrUX chấm riêng di động và máy tính trên cửa sổ 28 ngày.</li>
      <li><em>Hỏi đào sâu &ldquo;Vì sao?&rdquo;:</em> Trong lab CI, vì sao nên chạy 3&ndash;9 lượt rồi lấy trung vị thay vì lấy Min hay Mean? (Min chọn lượt may mắn và giấu khởi động nguội; Mean bị kéo lệch bởi một gai nhiễu CI runner; Median ổn định nhất, đồng thời vẫn theo dõi riêng Cold First View.)</li>
      <li><em>Lỗi trả lời hay gặp:</em> Đề xuất &ldquo;lấy trung bình có trọng số các p75&rdquo; (vẫn SAI toán học với phân vị!) thay vì gộp histogram hoặc mẫu gốc.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li>Chạy Demo 1 (<code>node chay/perf-11-2-lab-field/01-lab-vs-throttled-waterfall.mjs</code>). Ghi lại <code>TTFB</code>, <code>JS CPU</code>, <code>TBT</code> và <code>LCP</code> của cả ba cấu hình. Sau đó thử sửa tạm <code>slow4g</code> sang kịch bản 3G yếu hơn trong ký túc xá (<code>rttMs: 300, bytesPerSec: 90_000, cpuSlowdown: 6</code>) rồi chạy lại &mdash; quan sát bản <strong>AFTER</strong> vẫn vượt trội <strong>BEFORE</strong> ra sao, và tự tính xem ảnh <code>hero</code> cần nhỏ xuống mức nào để giữ được <code>LCP &le; 2.500 ms</code> trên 3G. (Nhớ trả lại giá trị ban đầu sau khi thử.)</li>
  <li>Chạy Demo 2 (<code>node chay/perf-11-2-lab-field/02-rum-ingest-backend.mjs</code>). Xác nhận gói đầu độc ngoài miền trả <code>HTTP 400</code>, gói quá cỡ trả <code>HTTP 413</code> và đường dẫn <code>/rooms/1042?token=...</code> được tẩy gọn thành <code>/rooms/:id</code>. Tiếp theo, đổi ngưỡng xả lô từ <code>50</code> xuống <code>10</code> rồi chạy lại &mdash; so sánh <code>DB Commits</code>, <code>RPS</code> và <code>p95</code> để thấy trực tiếp sự đánh đổi giữa độ trễ xả lô và thông lượng.</li>
  <li>Chạy Demo 3 (<code>node chay/perf-11-2-lab-field/03-client-side-percentiles-segmentation.mjs</code>). Quan sát <code>p95</code> API máy chủ luôn dưới <code>75 ms</code> trong khi <code>LCP p75</code> người dùng thật Trượt ở BEFORE và Đạt ở AFTER, cùng sai số hai chiều của bẫy trung bình phân vị (<code>-668 ms</code> và <code>+741 ms</code>). Thử đổi <code>mobileCacheHitRate</code> từ <code>0.92</code> xuống <code>0.70</code> để tìm đúng ngưỡng tỷ lệ trúng cache biên tối thiểu giúp giữ <code>LCP p75 &le; 2.500 ms</code>.</li>
  <li>Chạy Demo 4 (<code>node chay/perf-11-2-lab-field/04-lab-variance-median-runs.mjs</code>). Xác nhận Lượt 1 (Cold First View) và Lượt 6 (gai nhiễu CI) kéo lệch <code>Mean</code> trong khi <code>Median</code> đứng vững quanh <code>125 ms</code>. Cuối cùng, mở Chrome DevTools trên một trang thật thuộc dự án của bạn (hoặc LabFlow), bật bóp mạng &ldquo;Slow 4G&rdquo; và CPU &ldquo;4&times; slowdown&rdquo; trong tab Performance rồi so sánh trực tiếp LCP lúc không bóp và lúc có bóp.</li>
</ol>
<p><strong>Đạt khi:</strong> Cả 4 script thoát mã <code>0</code> trên máy bạn, bạn tái hiện được phép thử 3G ở Demo 1, kiểm chứng chốt <code>400</code>/<code>413</code> và đổi cỡ lô ở Demo 2, tìm ra ngưỡng tỷ lệ trúng cache tối thiểu đạt <code>p75 &le; 2.500 ms</code> ở Demo 3, và tự chụp so sánh được 1 cặp dấu vết Performance (không bóp vs Slow-4G + 4&times; CPU) trên một trang thật của mình.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Lab data / Synthetic testing (Dữ liệu phòng lab / đo tổng hợp)</span><span class="v">Số đo hiệu năng chạy trong môi trường kiểm soát, lặp lại được (như Lighthouse, WebPageTest) theo một cấu hình thiết bị và mạng chọn trước.</span></div>
<div class="kv"><span class="k">Field data / RUM &mdash; Real User Monitoring (Dữ liệu thực địa / giám sát người dùng thật)</span><span class="v">Số đo thu trực tiếp từ trình duyệt người dùng thật qua đủ loại máy, sóng mạng, trạng thái cache và thao tác tương tác thực tế.</span></div>
<div class="kv"><span class="k">Simulated vs Applied throttling (Bóp mô phỏng vs bóp thật)</span><span class="v">Bóp mô phỏng (Lighthouse Lantern) chạy nhanh rồi ước lượng toán học; bóp thật làm chậm từng gói tin và CPU ngay trong lúc tải trang.</span></div>
<div class="kv"><span class="k">WebPageTest</span><span class="v">Nền tảng đo lab chuyên sâu cung cấp thiết bị thật đa vùng, bóp mạng mức gói tin, biểu đồ thác (waterfall), filmstrip và tách First View / Repeat View.</span></div>
<div class="kv"><span class="k">Thư viện <code>web-vitals</code></span><span class="v">Thư viện JS chính thức siêu nhẹ của Google (<code>onLCP</code>, <code>onINP</code>, <code>onCLS</code>, <code>onTTFB</code>) đo khớp chuẩn Core Web Vitals của Chrome để gửi về hệ thống RUM.</span></div>
<div class="kv"><span class="k"><code>navigator.sendBeacon()</code></span><span class="v">API trình duyệt xếp hàng gửi gói HTTP POST nhỏ bất đồng bộ để số liệu vẫn về tới backend ngay cả khi người dùng đóng hoặc rời tab.</span></div>
<div class="kv"><span class="k">TBT &mdash; Total Blocking Time (Tổng thời gian chặn)</span><span class="v">Chỉ số phòng lab cộng phần vượt quá 50 ms của mọi tác vụ dài trên luồng chính lúc tải trang; dùng thay thế tạm khi lab không đo được INP thật.</span></div>
<div class="kv"><span class="k">Cardinality explosion (Bùng nổ lực lượng nhãn)</span><span class="v">Hiện tượng số tổ hợp giá trị nhãn phình vô hạn (vd lưu URL thô kèm ID/token) làm tràn RAM hệ thống giám sát và làm chậm truy vấn báo cáo.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Phòng lab và thực địa trả lời hai câu hỏi khác nhau:</strong> Công cụ phòng lab (Lighthouse, WebPageTest) giúp gỡ lỗi nhanh, xem thác request và chặn lỗi trước khi deploy; dữ liệu thực địa (RUM bằng <code>web-vitals</code> và CrUX 28 ngày) cho biết sự thật ngoài đời &mdash; bao gồm <strong>INP</strong> thật.</li>
  <li><strong>Máy mạnh không bóp tạo ra số đẹp giả:</strong> Ở Demo 1, cùng một mã nguồn đạt <code>21 ms [GOOD]</code> trên laptop nhưng rơi xuống <code>3.047 ms [NEEDS_IMPR]</code> (chậm hơn 142,9 lần) khi bật bóp thật Slow-4G + 4&times; CPU; tối ưu gọn gói JS/ảnh và preload kéo LCP giảm 3,54 lần về <code>860 ms [GOOD]</code>.</li>
  <li><strong>Không bao giờ tin một lượt chạy lab duy nhất:</strong> Tách riêng <strong>First View</strong> nguội khỏi <strong>Repeat View</strong> ấm và lấy <strong>trung vị (median)</strong> nhiều lượt (Demo 4: trung vị <code>124,7 ms</code> miễn nhiễm với gai nhiễu <code>373,8 ms</code> vốn làm trung bình vọt lên <code>176,1 ms</code>).</li>
  <li><strong>Thiết kế trạm thu RUM cẩn thận để không tự đánh sập backend:</strong> Dùng <code>sendBeacon</code> / <code>keepalive</code> ở client; ở server chặn kích thước gói (<code>413</code>), kiểm miền giá trị (<code>400</code>), tẩy PII và chuẩn hoá route (<code>/rooms/:id</code>), trả ngay <code>HTTP 204</code> và gom lô ghi CSDL (Demo 2: giảm commit 50 lần, tăng RPS 21,0 lần, hạ <code>p95</code> từ <code>55,1 ms &rarr; 4,0 ms</code>).</li>
  <li><strong>Tính phân vị phía người dùng cho đúng toán học và luôn tách phân khúc:</strong> Cấm tuyệt đối lấy trung bình cộng của các <code>p75</code> (Demo 3 chứng minh sai lệch <code>-668 ms</code> và <code>+741 ms</code>). Luôn gộp mẫu gốc hoặc histogram cộng dồn được, rồi tách theo thiết bị, mạng, route và <code>cf_cache</code> để Desktop Wi-Fi xanh không che giấu Mobile 4G trượt cache.</li>
  <li>Ngay ở bài tiếp theo <a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-3-bundle">Bài 11.3 (Cái giá của JavaScript: phân tích bundle và thác request)</a>, bạn sẽ mổ xẻ gói JS và thác gọi API nối tiếp vốn làm phình đường tải Slow-4G ở Demo 1, rồi tự động hoá cổng lab nhiều lượt trong <a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-4-lighthouse-ci">Bài 11.4 (Ngân sách hiệu năng và Lighthouse CI)</a>.</li>
</ul>

<a class="link-card" href="https://web.dev/articles/vitals" target="_blank" rel="noopener">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">web.dev &mdash; Web Vitals và đo lường phòng lab vs thực địa</span><span class="lc-sub">Tài liệu chính thức của Google về Core Web Vitals, thư viện web-vitals, kho dữ liệu thực địa CrUX 28 ngày và công cụ phòng lab như Lighthouse.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs &mdash; HTTP (Cache-Control, 204 No Content &amp; Timing Headers)</span><span class="lc-sub">Tham chiếu mã trạng thái HTTP (204, 400, 413), header Cache-Control cho cache biên và Timing-Allow-Origin cho đo lường RUM.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Sách Google SRE &mdash; Monitoring Distributed Systems</span><span class="lc-sub">Nền tảng về phân vị đuôi, histogram và lý do lấy trung bình cộng của các phân vị làm hỏng hoàn toàn bảng theo dõi SLO.</span></span>
</a>
<a class="link-card" href="https://sre.google/workbook/alerting-on-slos/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">Google SRE Workbook &mdash; Alerting on SLOs</span><span class="lc-sub">Cách biến phân vị thực địa RUM theo phân khúc thành cảnh báo SLO ít nhiễu thay vì đuổi theo từng lượt đo lab chập chờn.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Node.js API (http, perf_hooks, sqlite)</span><span class="lc-sub">Tham chiếu trực tiếp các module Node.js có sẵn dùng trong cả bốn demo bóp mạng, thu RUM và tính phân vị của bài này.</span></span>
</a>
</div>
`,
    },
    {
      title: "11.3 — JavaScript cost: bundle analysis and waterfalls|||11.3 — Cái giá của JavaScript: phân tích bundle và thác request",
      slug: "perf-11-3-bundle",
      type: "LESSON",
      isFreePreview: true,
      description: "Phân tích chi phí CPU và mạng của bundle JavaScript trong Next.js, mổ xẻ thác request API nối tiếp và đo thật tác động của Promise.all, BFF tổng hợp và gom request trùng dưới tải.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 11 &middot; Lesson 11.3 &middot; Frontend performance essentials</span>
<h2>Every 166 KB of JavaScript hurts far more than 166 KB of images: Next.js bundle analysis, breaking API waterfalls, BFF aggregation, and request coalescing</h2>
<p class="lead">In <a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-2-lab-field">Lesson 11.2</a>, our real Slow-4G + 4&times; CPU measurement exposed a harsh truth: the exact same page that loaded in <code>21 ms</code> on a developer laptop ballooned to <code>3,047 ms</code> on mobile because a bloated client bundle and sequential fetches stalled the browser. In this lesson you will dissect <strong>why JavaScript is the most expensive asset byte-for-byte</strong>, audit a Next.js bundle to eliminate barrel-file bloat and eager heavy imports, measure how <strong>sequential API waterfalls</strong> multiply mobile RTTs, and compare <strong><code>Promise.all</code> parallelization</strong>, <strong>BFF (Backend-for-Frontend) aggregation</strong>, and <strong>in-flight request coalescing</strong> with four live Node.js benchmarks.</p>

<h3>1. Why 166 KB of JavaScript costs far more than 166 KB of WebP images (Demo 1)</h3>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/nextjs/learn?lessonSlug=nextjs-18-1-do-truoc">Next.js 18.1 &mdash; What makes a page slow</a>, <a href="/courses/nextjs/learn?lessonSlug=nextjs-18-2-next-image">18.2 &mdash; Image component</a>, <a href="/courses/nextjs/learn?lessonSlug=nextjs-18-3-it-javascript">18.3 &mdash; Shipping less JavaScript</a>, <a href="/courses/nextjs/learn?lessonSlug=nextjs-18-4-fonts-assets">18.4 &mdash; Fonts and static assets</a>, <a href="/courses/nextjs/learn?lessonSlug=nextjs-10-4-streaming-suspense">10.4 &mdash; Streaming, Suspense and waterfall traps</a>, and <a href="/courses/react/learn?lessonSlug=rx-8-3-lazy">React 8.3 &mdash; Code splitting, lazy loading and barrel traps</a> / <a href="/courses/react/learn?lessonSlug=rx-14-3-build-deploy">14.3 &mdash; Build and deploy</a>: those lessons teach how to configure <code>next/image</code>, <code>next/font</code>, Server Components, <code>React.lazy</code>, and <code>&lt;Suspense&gt;</code>. Here we do <strong>not</strong> repeat image/font syntax &mdash; we go deep as <strong>performance engineers</strong>: measuring V8 parse/compile/execute costs directly, auditing Next.js chunk manifests quantitatively, and benchmarking API waterfalls, BFF aggregation, and request coalescing under real concurrent load.</p></div>

<p><strong>Everyday analogy &mdash; a ready-to-eat lunchbox vs a crate of raw ingredients plus a 200-page recipe book:</strong> Suppose a delivery rider drops two packages of identical weight (166 KB over the wire) at your door. A compressed <strong>WebP image</strong> is like a ready-to-eat lunchbox: once the rider arrives, you open the lid and eat &mdash; the browser decodes images off the main JavaScript thread, so clicks and scrolling stay responsive. A <strong>JavaScript bundle</strong> of the exact same 166 KB over the wire is a vacuum-packed crate of raw ingredients plus a thick manual: once downloaded, it expands <strong>6&ndash;8&times;</strong> in size when decompressed, and the single chef running your browser&#39;s <strong>main thread</strong> must unpack (<code>gunzip</code>/Brotli), read every line (<strong>parse</strong>), turn it into bytecode (<strong>compile</strong>), run module initializers and attach React event handlers (<strong>execute &amp; hydrate</strong>) before a student can click &ldquo;Book Lab&rdquo;!</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Network download</span><span class="lz-d">Compressed wire bytes (gzip/Brotli) crawl over Slow-4G (1.6 Mbps &approx; 200 KB/s). Same cost as an image of equal wire size.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Decompress</span><span class="lz-d">166 KB gzip expands into ~1,200 KB of raw JavaScript text in RAM. Images stay compact until decoded off-thread.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Parse &amp; Compile</span><span class="lz-d">V8 lexes, parses the AST, and compiles functions on CPU. Cost scales with <em>uncompressed</em> JS size, not gzip size.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Execute &amp; Hydrate</span><span class="lz-d">Top-level module code runs and React reconciles the entire client tree on the <strong>main thread</strong> &mdash; blocking taps and hurting INP (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-1-cwv">Lesson 11.1</a>).</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Finally interactive</span><span class="lz-d">Only after the main thread clears can clicks fire. On a mid-range mobile CPU (4&times; slower than a laptop), bloated JS locks the UI for hundreds of milliseconds.</span></div>
</div>

<p><strong>Demo 1 &mdash; Measuring the real V8 byte-for-byte cost of JS vs a WebP image and BEFORE vs AFTER code splitting:</strong> Because Node.js runs the exact same <strong>V8 engine</strong> as Chrome, <code>chay/perf-11-3-bundle/01-js-vs-image-real-cost.mjs</code> generates realistic synthetic JS bundles, compresses them with <code>node:zlib</code> (<code>gzipSync</code>), and measures real <code>gunzipSync</code>, <code>new vm.Script()</code> (parse + compile), and <code>script.runInNewContext()</code> (module execution / hydration boot) averaged over 5 runs. We compare three payloads: (1) a <strong>WebP image</strong> of the exact same wire size; (2) <strong>JS BEFORE</strong> (2,200 modules bundled eagerly); and (3) <strong>JS AFTER</strong> (240 modules left on the client after keeping Server Components and splitting heavy features). We project mobile time using the standard Slow-4G download rate (<code>1.6 Mbps &approx; 200 KB/s</code>) and a <code>4&times;</code> mobile CPU slowdown factor.</p>

<p><em>Measured on the authoring machine (macOS arm64, Node v26.8.1), single run (5-iteration average) &mdash; your machine will differ.</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-11-3-bundle/01-js-vs-image-real-cost.mjs (measurement core)</span>
for (let i = 0; i &lt; iterations; i++) {
  const t0 = performance.now();
  const unzipped = zlib.gunzipSync(gzBuf).toString(&#39;utf8&#39;);
  const t1 = performance.now();
  const script = new vm.Script(unzipped, { filename: &#96;&#36;{name}-&#36;{i}.js&#96; });
  const t2 = performance.now();
  hydratedCount = script.runInNewContext({});
  const t3 = performance.now();

  gunzipTotal += t1 - t0;
  compileTotal += t2 - t1;
  execTotal += t3 - t2;
}</code></pre>

<div class="out">Host: darwin arm64 | Node v26.8.1
Engine: V8 (node:vm parse+compile+run + node:zlib gzip/gunzip), avg of 5 runs
Assumed Slow-4G download = 1.6 Mbps (~200 KB/s), mobile CPU slowdown factor = 4x

Asset                    |   Raw KB |  Wire KB |    4G DL |  Parse+Cmp |     Exec | MainThread 4x |  Total 4G
-------------------------+----------+----------+----------+------------+----------+---------------+----------
WebP Image (same wire)   |    165.9 |    165.9 |  849.3ms |      0.0ms |    0.0ms |         0.0ms |   849.3ms
JS BEFORE (bloated)      |   1239.2 |    165.9 |  849.3ms |     15.4ms |   30.0ms |       186.0ms |  1035.3ms
JS AFTER (split)         |    135.4 |     18.8 |   96.2ms |      1.6ms |    2.7ms |        18.1ms |   114.4ms

Byte-for-byte cost: Same wire size (165.9 KB), JS BEFORE costs 1035.3ms vs Image 849.3ms (1.22x slower, plus 186.0ms blocking main thread!).
BEFORE -&gt; AFTER split: Raw 1239.2 KB -&gt; 135.4 KB | Wire 165.9 KB -&gt; 18.8 KB | MainThread(4x) 186.0ms -&gt; 18.1ms (10.25x faster) | Total 4G 1035.3ms -&gt; 114.4ms (9.05x faster).</div>

<p>Read those three rows carefully &mdash; every number teaches a lesson you will use for the rest of your career:</p>
<ul>
  <li><strong>Same wire size, totally different CPU bill:</strong> Both the WebP image and <code>JS BEFORE</code> transmit exactly <code>165.9 KB</code> over the network (<code>849.3 ms</code> on Slow-4G). Yet the image adds <code>0.0 ms</code> of JS main-thread blocking, while <code>JS BEFORE</code> expands to <code>1,239.2 KB</code> raw and burns <code>186.0 ms</code> of mobile main-thread CPU &mdash; nearly consuming the entire <code>200 ms</code> Core Web Vitals INP budget before the user has even clicked a button!</li>
  <li><strong>Splitting JS wins twice at once:</strong> Trimming the initial client bundle from <code>1,239.2 KB &rarr; 135.4 KB</code> raw (<code>165.9 KB &rarr; 18.8 KB</code> gzip) cuts mobile main-thread blocking by <strong>10.25&times;</strong> (<code>186.0 ms &rarr; 18.1 ms</code>) and slashes total 4G download + boot time by <strong>9.05&times;</strong> (<code>1,035.3 ms &rarr; 114.4 ms</code>).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap &mdash; Judging a JS dependency only by its gzipped size in DevTools Network.</strong> A library that compresses tightly over gzip (say 166 KB wire) can inflate to over 1.2 MB of raw JavaScript in memory. V8 must still parse, allocate AST nodes, and compile every uncompressed byte. Always check <em>both</em> transferred (gzip/Brotli) KB for network cost <em>and</em> uncompressed raw KB for CPU/RAM cost.</p></div>

<h3>2. Analyzing Next.js bundles: reading build output, @next/bundle-analyzer, and killing barrel bloat (Demo 2)</h3>

<p>When you run <code>next build</code> on a Next.js App Router project like <code>cuongthai.com</code> or LabFlow, Next.js splits client JavaScript into four layers. Understanding which layer every chunk lands in tells you where one bad import hurts <em>every</em> page versus just one route:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1. Framework &amp; Runtime</span><span class="lz-v">React, ReactDOM, and Next.js router runtime. Loaded once and cached aggressively across visits because chunk filenames include a content hash.</span></div>
<div class="lz-layer"><span class="lz-k">2. Shared First Load JS</span><span class="lz-v">Code imported by your root layout or shared across most routes. <strong>Highest blast radius:</strong> put one bloated barrel or <code>&#39;use client&#39;</code> provider here and <em>every route on your site</em> gets slower.</span></div>
<div class="lz-layer"><span class="lz-k">3. Route-specific Chunks</span><span class="lz-v">Client JS needed only by a single route (e.g. <code>/rooms</code> or <code>/admin</code>). <strong>First Load JS = Shared + Route chunks</strong> &mdash; this is the number you budget against.</span></div>
<div class="lz-layer"><span class="lz-k">4. On-demand Lazy Chunks</span><span class="lz-v">Code split behind <code>next/dynamic</code> or <code>import()</code> (chart engine, PDF exporter, rich-text editor). Still exists in <code>.next/static/chunks/</code> on disk, but costs <strong>0 KB</strong> during initial page load until the user actually clicks!</span></div>
</div>

<p>In real Next.js projects, five culprits cause the vast majority of bundle bloat:</p>

<table>
  <thead>
    <tr>
      <th>Bundle bloat culprit</th>
      <th>How it slips into code</th>
      <th>Exact fix in Next.js</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong><code>&#39;use client&#39;</code> placed too high</strong></td>
      <td>Putting <code>&#39;use client&#39;</code> at the top of <code>app/layout.tsx</code> or a whole page pulls every imported helper and UI component into the browser bundle.</td>
      <td>Keep layouts and pages as Server Components; push <code>&#39;use client&#39;</code> down to the smallest interactive leaf (a filter dropdown or booking button).</td>
    </tr>
    <tr>
      <td><strong>Barrel files (<code>index.ts</code>)</strong></td>
      <td>Writing <code>import &#123; Button &#125; from &#39;@/components&#39;</code> where <code>index.ts</code> re-exports 40 components (including charts and modals) can defeat bundler tree-shaking.</td>
      <td>Import directly (<code>@/components/Button</code>) or list icon/UI packages under <code>experimental.optimizePackageImports</code> in <code>next.config.mjs</code>.</td>
    </tr>
    <tr>
      <td><strong>Heavy date / utility libraries</strong></td>
      <td>Importing a full legacy date library with dozens of locales or default-importing all of <code>lodash</code> instead of single functions.</td>
      <td>Use native browser APIs (<code>Intl.DateTimeFormat</code>, <code>Intl.RelativeTimeFormat</code>) or modular imports; format static text on the server.</td>
    </tr>
    <tr>
      <td><strong>Eager import of rare features</strong></td>
      <td>Statically importing a chart library, PDF exporter, or Markdown/rich-text editor at the top of <code>/rooms</code> when only 5% of visitors click &ldquo;Export PDF&rdquo;.</td>
      <td>Wrap with <code>next/dynamic(() =&gt; import(&#39;./RoomChart&#39;), &#123; ssr: false &#125;)</code> or trigger <code>await import(&#39;./pdfExport&#39;)</code> inside the button&#39;s <code>onClick</code> handler.</td>
    </tr>
    <tr>
      <td><strong>Duplicate package versions</strong></td>
      <td>Two dependencies require incompatible versions of the same package, so the bundler ships <em>both</em> copies to the client.</td>
      <td>Spot duplicate treemap boxes in <code>@next/bundle-analyzer</code> and deduplicate via <code>npm ls &lt;pkg&gt;</code> / lockfile overrides.</td>
    </tr>
  </tbody>
</table>

<p>To inspect the interactive treemap of a real Next.js application, wire <code>@next/bundle-analyzer</code> into <code>next.config.mjs</code> and run <code>ANALYZE=true npm run build</code>. <em>(The Next.js configuration snippet below is not executed in this lesson &mdash; it requires a Next.js app; the equivalent chunk-scanning and First Load JS audit runs live in Demo 2 right below.)</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// next.config.mjs (real Next.js configuration — not run standalone here)</span>
import createBundleAnalyzer from &#39;@next/bundle-analyzer&#39;;

const withBundleAnalyzer = createBundleAnalyzer({
  enabled: process.env.ANALYZE === &#39;true&#39;,
});

/** @type {import(&#39;next&#39;).NextConfig} */
const nextConfig = {
  experimental: {
    <span class="tok-comment">// Automatically rewrites barrel imports of large icon/UI libraries to direct module paths</span>
    optimizePackageImports: [&#39;lucide-react&#39;, &#39;date-fns&#39;],
  },
};

export default withBundleAnalyzer(nextConfig);

<span class="tok-comment">// In a client component: lazy-load heavy chart only when the &quot;Analytics&quot; tab opens</span>
<span class="tok-comment">// import dynamic from &#39;next/dynamic&#39;;</span>
<span class="tok-comment">// const RoomUsageChart = dynamic(() =&gt; import(&#39;./RoomUsageChart&#39;), { ssr: false });</span></code></pre>

<div class="note-ct"><strong>Real lesson from <code>cuongthai.com</code>:</strong> Keeping your Next.js bundle lean is not only about mobile visitors &mdash; it also protects your build pipeline. On <code>cuongthai.com</code> (one 6 GB RAM VPS running Next.js + Express + PostgreSQL + Redis), running Next.js Docker builds directly on the VPS previously triggered Linux OOM kills (<code>exit 137</code>) and let build caches swell to 7.6 GB on the same disk as PostgreSQL, forcing builds to move to a 12-core / 31 GB home machine before pushing images. Every unnecessary library you strip from client bundles shrinks both the user&#39;s First Load JS and webpack/Turbopack build memory.</div>

<p><strong>Demo 2 &mdash; Building a real Node.js bundle auditor and comparing BEFORE vs AFTER First Load JS (real measurement):</strong> In <code>chay/perf-11-3-bundle/02-bundle-analyzer-audit.mjs</code>, we generate two <code>.next</code>-like static chunk directories on disk &mdash; <strong>BEFORE</strong> (barrel bloat + full date locales in shared chunks + eager chart/PDF/editor imports) and <strong>AFTER</strong> (static layout moved to Server Components, direct imports, and chart/PDF/editor split into lazy chunks) &mdash; then compress every chunk with real <code>zlib.gzipSync</code> and enforce a <code>150 KB gzip</code> First Load JS budget per route.</p>

<p><em>Measured on the authoring machine (macOS arm64, Node v26.8.1), single run &mdash; your machine will differ.</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-11-3-bundle/02-bundle-analyzer-audit.mjs (budget evaluator excerpt)</span>
const sharedGzKB = manifest.sharedChunks.reduce((s, f) =&gt; s + chunkStats[f].gzKB, 0);

const routes = Object.entries(manifest.routes).map(([route, files]) =&gt; {
  const routeOnlyGzKB = files.reduce((s, f) =&gt; s + chunkStats[f].gzKB, 0);
  const firstLoadGzKB = sharedGzKB + routeOnlyGzKB;
  return {
    route,
    routeOnlyGzKB,
    firstLoadGzKB,
    status: firstLoadGzKB &lt;= budgetFirstLoadGzKB ? &#39;PASS&#39; : &#39;OVER_BUDGET&#39;,
  };
});</code></pre>

<div class="out">Host: darwin arm64 | Node v26.8.1
Real zlib.gzipSync audit on generated .next-like static chunk directory

=== BEFORE (barrel bloat + eager heavy imports) (Budget First Load JS &lt;= 150 KB gzip) ===
First Load JS shared by all: 178.8 KB gzip (825.2 KB raw)
Route          |  Route JS (gz) |  First Load (gz) |  First Load (raw) | Status
---------------+----------------+------------------+-------------------+------------
/              |        10.3 KB |         189.1 KB |          870.3 KB | OVER_BUDGET
/rooms         |        77.0 KB |         255.8 KB |         1185.2 KB | OVER_BUDGET
/admin         |        84.3 KB |         263.1 KB |         1215.3 KB | OVER_BUDGET
Top 4 heaviest chunks on disk:
  - page-admin.js               84.3 KB gz (390.1 KB raw)  [BLOAT] admin table + static rich editor
  - shared-barrel-bloat.js      82.2 KB gz (380.1 KB raw)  [BLOAT] barrel index.ts broke tree-shaking
  - page-rooms.js               77.0 KB gz (360.0 KB raw)  [BLOAT] static import of chart + pdf-export on /rooms
  - date-locales-all.js         45.2 KB gz (210.0 KB raw)  [BLOAT] full date library + unused locales

=== AFTER (RSC + direct imports + next/dynamic) (Budget First Load JS &lt;= 150 KB gzip) ===
First Load JS shared by all: 60.5 KB gzip (275.1 KB raw)
Route          |  Route JS (gz) |  First Load (gz) |  First Load (raw) | Status
---------------+----------------+------------------+-------------------+------------
/              |         6.6 KB |          67.1 KB |          303.2 KB | PASS
/rooms         |        14.5 KB |          75.0 KB |          340.2 KB | PASS
/admin         |        21.1 KB |          81.6 KB |          370.2 KB | PASS
Top 4 heaviest chunks on disk:
  - lazy-rich-editor.js         48.0 KB gz (220.1 KB raw)  [LAZY] loaded only when editing
  - lazy-chart-engine.js        45.3 KB gz (210.0 KB raw)  [LAZY] loaded on demand via next/dynamic
  - lazy-pdf-export.js          33.5 KB gz (155.1 KB raw)  [LAZY] loaded only on Export click
  - framework.js                30.4 KB gz (140.1 KB raw)  [shared] React + Next runtime

Result on /rooms: First Load JS dropped 255.8 KB -&gt; 75.0 KB gzip (-70.7%, OVER_BUDGET -&gt; PASS).
Shared First Load JS dropped 178.8 KB -&gt; 60.5 KB gzip (every route benefits immediately).</div>

<p>Notice the surgical leverage of fixing the shared layer first: simply removing the shared barrel bloat (<code>82.2 KB gz</code>) and unused date locales (<code>45.2 KB gz</code>) dropped <strong>Shared First Load JS</strong> from <code>178.8 KB &rarr; 60.5 KB gzip</code>, instantly pulling even the landing page <code>/</code> back under budget! Splitting chart and PDF exports out of <code>/rooms</code> cut its First Load JS by <strong>70.7%</strong> (<code>255.8 KB &rarr; 75.0 KB gzip</code>, <code>OVER_BUDGET &rarr; PASS</code>).</p>

<div class="pitfall co-tieu-de"><p><strong>Trap &mdash; Running <code>du -sh .next/static/chunks</code> after adding <code>next/dynamic</code> and thinking &ldquo;total disk size barely shrank, my optimization failed!&rdquo;</strong> Look at the AFTER output in Demo 2: the three heaviest files on disk are still <code>lazy-rich-editor.js</code>, <code>lazy-chart-engine.js</code>, and <code>lazy-pdf-export.js</code>! Code splitting does <em>not</em> erase features from disk &mdash; it moves them out of <strong>First Load JS</strong> so 95% of visitors never download or parse them unless they click that feature.</p></div>

<h3>3. Sequential API waterfalls: the silent latency multiplier on mobile 4G</h3>

<p>Even with a razor-thin 75 KB bundle, your page can still feel painfully sluggish if it triggers a <strong>request waterfall (thác request nối tiếp)</strong> &mdash; a chain where Request B does not even start until Request A finishes, Request C waits for B, and Request D waits for C.</p>

<p><strong>Everyday analogy &mdash; four separate grocery trips vs one shopping list:</strong> Imagine you live 10 minutes from the supermarket and need rice, eggs, vegetables, and fish sauce. Going to the store to buy rice, riding all the way home, then riding back for eggs, riding home again, and repeating four times spends <strong>80 minutes</strong> just riding back and forth &mdash; even though picking each item off the shelf only takes 1 minute! On mobile 4G (where one HTTP round-trip RTT is 80&ndash;150 ms), a 4-step sequential API waterfall pays <code>4 &times; RTT</code> in pure network waiting before your database even does useful work.</p>

<p>In real Next.js + Express applications, waterfalls hide in three classic places:</p>
<ol>
  <li><strong>Nested Client Component <code>useEffect</code> waterfalls:</strong> <code>&lt;Dashboard&gt;</code> mounts, fetches <code>/api/me</code>, shows a spinner; only after <code>/api/me</code> resolves does it render <code>&lt;RoomList dept={me.dept}&gt;</code>, which mounts and starts fetching <code>/api/rooms</code>; only after rooms arrive does <code>&lt;BookingPanel&gt;</code> fetch <code>/api/bookings</code>.</li>
  <li><strong>Sequential <code>await</code> in Server Components or Express handlers:</strong> Writing four independent <code>await</code> statements one after another instead of starting them concurrently with <code>Promise.all()</code>.</li>
  <li><strong>JS-discovered waterfalls:</strong> HTML arrives &rarr; browser downloads JS &rarr; parses &amp; hydrates &rarr; only <em>then</em> fires the first <code>fetch()</code>. Every millisecond of bundle bloat from Section 1 pushes the entire API waterfall further to the right!</li>
</ol>

<p>Think of an API waterfall as the HTTP-layer cousin of the SQL N+1 bug you measured in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-3-n-cong-1">Lesson 8.3 (N+1 queries)</a> &mdash; except instead of 0.5 ms local DB round-trips, every hop crosses a 4G radio tower!</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Waterfall (4 hops)</span><span class="lz-t">4 &times; (RTT + API time)</span><span class="lz-d"><code>/me</code> (80+18 ms) &rarr; <code>/rooms</code> (80+32 ms) &rarr; <code>/bookings</code> (80+28 ms) &rarr; <code>/notifications</code> (80+24 ms) &approx; <strong>422+ ms</strong> just for data!</span></div>
<div class="lz-step"><span class="lz-k">Client Promise.all</span><span class="lz-t">2 hops, still 4 HTTP reqs</span><span class="lz-d"><code>/me</code> (80+18 ms) &rarr; 3 calls in parallel (80 + max(32,28,24) ms) &approx; <strong>210 ms</strong>. Cuts latency in half, but nginx &amp; Express still serve 4&times; HTTP requests!</span></div>
<div class="lz-step"><span class="lz-k">BFF Aggregate</span><span class="lz-t">1 hop, server LAN fan-out</span><span class="lz-d">Browser makes <strong>1</strong> HTTP call (1 &times; 80 ms RTT). Server runs <code>/me</code> then 3 internal queries in parallel on 0.5 ms LAN and strips unused fields &approx; <strong>130 ms</strong>!</span></div>
</div>

<h3>4. Breaking waterfalls: Promise.all vs BFF aggregation under concurrent load (Demo 3)</h3>

<p>When you spot a waterfall in Chrome DevTools Network (that unmistakable staircase shape sliding down and right), you have two primary weapons &mdash; and choosing the right one depends on both client RTT and backend load:</p>

<table>
  <thead>
    <tr>
      <th>Technique</th>
      <th>How it works</th>
      <th>Client 4G latency</th>
      <th>HTTP requests hitting nginx/Express</th>
      <th>Best fit</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Parallelize (<code>Promise.all</code> / <code>Promise.allSettled</code>)</strong></td>
      <td>Hoist independent fetches up so they launch together (or stream separate Server Components with <code>&lt;Suspense&gt;</code>, as in <a href="/courses/nextjs/learn?lessonSlug=nextjs-10-4-streaming-suspense">Next.js 10.4</a>).</td>
      <td>Drops from sum of steps to <strong>max(slowest step)</strong> per dependency tier</td>
      <td>Unchanged (still <em>N</em> HTTP requests, <em>N</em> auth checks, <em>N</em> CORS/TLS/proxy headers)</td>
      <td>Quick win when you cannot change the backend API, or inside a Server Component / BFF running on 0.5 ms LAN</td>
    </tr>
    <tr>
      <td><strong>Aggregate (BFF &mdash; Backend-for-Frontend)</strong></td>
      <td>Create one screen-oriented endpoint (e.g. <code>GET /api/labflow/dashboard-bff</code>) that fans out in parallel on the server and returns only the exact fields the UI renders.</td>
      <td>Drops to <strong>1 single mobile RTT</strong> + server internal parallel time</td>
      <td>Cut by <strong>N&times;</strong> (4 calls &rarr; 1 call), plus dramatic JSON payload shrinkage</td>
      <td>High-traffic pages (Dashboard, Home, Product Detail) serving mobile 4G users and protecting a single-VPS backend</td>
    </tr>
  </tbody>
</table>

<p><strong>Demo 3 &mdash; Measuring Sequential Waterfall vs Client <code>Promise.all</code> vs BFF Aggregate on 4G and under concurrent load (real measurement):</strong> In <code>chay/perf-11-3-bundle/03-api-waterfall-vs-parallel-vs-bff.mjs</code>, we start a real local HTTP server on <code>127.0.0.1:19716</code> serving LabFlow&#39;s four dashboard endpoints (<code>/api/me</code> 18 ms, <code>/api/rooms</code> 32 ms, <code>/api/bookings</code> 28 ms, <code>/api/notifications</code> 24 ms, each carrying realistic extra internal metadata fields) plus one aggregate BFF endpoint (<code>/api/labflow/dashboard-bff</code>) that runs the dependent fan-out internally with <code>Promise.all</code> and trims unused fields. Every HTTP round-trip pays a simulated 4G RTT of <code>80 ms</code>. We benchmark both <strong>Part A</strong> (a single user opening Dashboard) and <strong>Part B</strong> (closed workload model: <code>c = 20</code> concurrent users, 100 page views per phase).</p>

<p><em>Measured on the authoring machine (macOS arm64, Node v26.8.1), single run &mdash; your machine will differ.</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-11-3-bundle/03-api-waterfall-vs-parallel-vs-bff.mjs (BFF handler excerpt)</span>
if (url.pathname === &#39;/api/labflow/dashboard-bff&#39;) {
  <span class="tok-comment">// Single HTTP round-trip over 4G; server fans out internally in parallel + trims payload</span>
  const me = await queryMe(userId);
  const [rooms, bookings, notifications] = await Promise.all([
    queryRooms(me.dept),
    queryBookings(me.id),
    queryNotifications(me.id),
  ]);
  const slimPayload = {
    me: { id: me.id, name: me.name, dept: me.dept },
    rooms: rooms.map(({ id, capacity, available }) =&gt; ({ id, capacity, available })),
    bookings: bookings.map(({ id, roomId, slot }) =&gt; ({ id, roomId, slot })),
    unreadCount: notifications.filter((n) =&gt; n.unread).length,
  };
  return sendJson(res, slimPayload);
}</code></pre>

<div class="out">Host: darwin arm64 | Node v26.8.1
Server: http://127.0.0.1:19716 | Simulated 4G RTT = 80ms per HTTP round-trip
Endpoints latency: /me 18ms, /rooms 32ms, /bookings 28ms, /notifications 24ms

--- Part A: Single user on 4G (RTT = 80ms per HTTP call) ---
Architecture                     | HTTP Calls |   Payload |  Total Time
---------------------------------+------------+-----------+------------
1. BEFORE: Sequential Waterfall  |          4 |   16.0 KB |     437.9ms
2. STEP 1: Client Promise.all    |          4 |   16.0 KB |     213.3ms
3. AFTER:  BFF Aggregate API     |          1 |    0.9 KB |     133.3ms

--- Part B: Concurrent load (closed model, c=20 users, 100 page views/phase, 4G RTT=80ms) ---
Architecture                     | HTTP Reqs |  KB/View |  Views/s |      p50 |      p95 |      p99
---------------------------------+-----------+----------+----------+----------+----------+---------
1. BEFORE: Sequential Waterfall  |       400 |     16.0 |     45.6 |    438ms |    441ms |    441ms
2. STEP 1: Client Promise.all    |       400 |     16.0 |     91.7 |    218ms |    223ms |    224ms
3. AFTER:  BFF Aggregate API     |       100 |      0.9 |    147.6 |    135ms |    139ms |    140ms

Waterfall -&gt; Promise.all: p95 dropped 441ms -&gt; 223ms (1.97x faster), HTTP requests unchanged (400 -&gt; 400).
Waterfall -&gt; BFF Aggregate: p95 dropped 441ms -&gt; 139ms (3.16x faster), HTTP requests cut 4x (400 -&gt; 100), payload cut 17.1x (16.0 KB -&gt; 0.9 KB), throughput 3.23x higher.</div>

<p>Look closely at Part B &mdash; this is the exact insight that separates a frontend coder from a full-stack performance engineer:</p>
<ul>
  <li><strong><code>Promise.all</code> on the client</strong> cut page-load <code>p95</code> almost in half (<code>441 ms &rarr; 223 ms</code>, <strong>1.97&times;</strong> faster), because 3 of the 4 calls overlapped on the wire. <em>However</em>, your nginx + Express backend still absorbed <strong>400 HTTP requests</strong> for 100 page views (4&times; JWT verification, 4&times; rate-limit checks, 4&times; full JSON serializations of <code>16.0 KB</code>).</li>
  <li><strong>BFF Aggregation</strong> won on <strong>every single axis at once</strong>: <code>p95</code> dropped <strong>3.16&times;</strong> (<code>441 ms &rarr; 139 ms</code>), HTTP requests hitting the server fell <strong>4&times;</strong> (<code>400 &rarr; 100</code>), JSON payload shrank <strong>17.1&times;</strong> (<code>16.0 KB &rarr; 0.9 KB</code> &mdash; slashing client <code>JSON.parse</code> cost too!), and dashboard throughput climbed <strong>3.23&times;</strong> (<code>45.6 &rarr; 147.6 views/s</code>).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap &mdash; Wrapping critical and non-critical calls in bare <code>Promise.all()</code> with no per-branch timeout.</strong> In JavaScript, <code>Promise.all()</code> fails fast: if the non-critical <code>/api/notifications</code> service throws an error, the entire Dashboard crashes even though <code>/api/rooms</code> succeeded! Worse, if one slow upstream hangs for 120 seconds, Cloudflare cuts the whole BFF request with a <code>524</code> timeout (as seen in <code>cuongthai.com</code>&#39;s real operations and <a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-4-mang-nginx">Lesson 10.4</a>). Always wrap optional BFF branches with <code>Promise.allSettled()</code> + strict <code>AbortSignal.timeout()</code> so slow notifications degrade gracefully to <code>unreadCount: null</code> instead of blanking the whole page.</p></div>

<h3>5. Request coalescing (in-flight deduplication): stopping 30 identical simultaneous DB queries (Demo 4)</h3>

<p>Parallelizing and aggregating eliminate waterfalls for <em>one</em> user &mdash; but what happens at 8:00 AM on semester lab-registration day when 30 students hit Refresh at the exact same millisecond, or five independent React components on the same page all request the exact same public schedule? Without protection, 30 identical queries stampede PostgreSQL simultaneously, queueing behind one another and inflating <code>p95</code>.</p>

<p>The surgical fix is <strong>in-flight request coalescing (gom request trùng đang bay)</strong>: maintain a lightweight <code>Map&lt;key, Promise&gt;</code> in memory. When Request #1 starts querying <code>public:schedule:fall</code>, store its pending <code>Promise</code> in the map. When Requests #2 through #30 arrive 2 ms later for the exact same key while Request #1 is still in flight, do <em>not</em> fire 29 more database queries &mdash; hand all 29 callers the <strong>exact same pending <code>Promise</code></strong>, and delete the key inside <code>.finally()</code> once it settles! Even with zero long-lived cache TTL (so data is always fresh!), database load collapses during traffic bursts.</p>

<p>This is not a toy trick &mdash; <strong>Discord</strong> documented using request coalescing in its Rust &ldquo;data services&rdquo; tier in its public engineering post (<a href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">How Discord Stores Trillions of Messages, March 6, 2023</a>) so thousands of users opening the same hot channel at once coalesce into a single backend query instead of hammering ScyllaDB. On the React/Next.js side, <code>React.cache()</code> applies the exact same deduplication idea within a single Server Component render tree.</p>

<p><strong>Demo 4 &mdash; Benchmarking in-flight request coalescing under concurrent burst waves + verifying private-key isolation (real measurement):</strong> In <code>chay/perf-11-3-bundle/04-request-coalescing-load.mjs</code> (local HTTP server on <code>127.0.0.1:19717</code>), we fire 6 burst waves &times; 30 concurrent HTTP requests (<code>180</code> requests/phase) at a simulated DB query whose latency grows with concurrency contention (<code>25 ms</code> base + <code>4 ms</code> per extra concurrent query beyond 4). We compare <strong>BEFORE</strong> (<code>/api/schedule/raw</code>) versus <strong>AFTER</strong> (<code>/api/schedule/coalesced</code>), and also run a mandatory security check on <code>/api/private/bookings</code> proving that user-scoped keys prevent cross-user leaks.</p>

<p><em>Measured on the authoring machine (macOS arm64, Node v26.8.1), single run &mdash; your machine will differ.</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-11-3-bundle/04-request-coalescing-load.mjs (in-flight coalescing helper)</span>
const inflight = new Map();

function coalesce(key, fetcher) {
  if (inflight.has(key)) return inflight.get(key);
  const promise = Promise.resolve()
    .then(fetcher)
    .finally(() =&gt; {
      inflight.delete(key); <span class="tok-comment">// Always clean up on resolve OR reject!</span>
    });
  inflight.set(key, promise);
  return promise;
}</code></pre>

<div class="out">Host: darwin arm64 | Node v26.8.1
Server: http://127.0.0.1:19717 | Workload: 6 burst waves x 30 concurrent requests = 180 HTTP requests/phase

Mode                           |  HTTP | DB Calls | Max DB Conc |     RPS |     p50 |     p95 |     p99
-------------------------------+-------+----------+-------------+---------+---------+---------+--------
BEFORE (no coalescing)         |   180 |      180 |          30 |     227 |    74ms |   127ms |   132ms
AFTER  (in-flight coalescing)  |   180 |        6 |           1 |    1061 |    28ms |    29ms |    29ms

Impact: DB calls cut 30.0x (180 -&gt; 6), peak DB concurrency cut 30 -&gt; 1, p95 dropped 127ms -&gt; 29ms (4.44x faster), RPS rose 4.68x.
Private key isolation check: user=cuong got SECRET-CUONG, user=minh got SECRET-MINH -&gt; SAFE (no cross-user leak)</div>

<p>Read those numbers: across <code>180</code> incoming HTTP requests, database queries plummeted <strong>30.0&times;</strong> (<code>180 &rarr; 6</code>, exactly one query per wave), peak DB concurrency dropped from <code>30 &rarr; 1</code>, <code>p95</code> plunged <strong>4.44&times;</strong> (<code>127 ms &rarr; 29 ms</code>), and server throughput jumped <strong>4.68&times;</strong> (<code>227 &rarr; 1,061 RPS</code>) &mdash; all with <strong>10 lines of plain JavaScript</strong> and without serving stale cached data!</p>

<h3>6. &ldquo;What if&hellip;?&rdquo;, real-world incidents, and the attacker&#39;s angle</h3>

<h4>&ldquo;What if&hellip;?&rdquo; &mdash; three architectural traps that catch teams off guard</h4>
<ol>
  <li><strong>What if you wrap <em>every</em> component in <code>next/dynamic</code> to chase the smallest possible First Load JS?</strong> You accidentally create a <strong>JavaScript chunk waterfall</strong>! The browser downloads chunk A, executes it, discovers it needs lazy chunk B for above-the-fold UI, pays another 80&ndash;150 ms 4G RTT, then discovers chunk C. Only lazy-load code that is <em>below the fold</em> or <em>behind a user interaction</em> (tabs, modals, PDF export, admin editors).</li>
  <li><strong>What if you merge public data (<code>rooms</code>) and private data (<code>me</code>, <code>bookings</code>) into a single BFF endpoint &mdash; what happens to CDN caching?</strong> The moment one private user-specific field enters the JSON response, you <em>must</em> mark the whole response <code>Cache-Control: private, no-store</code>, forfeiting Cloudflare edge caching (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-3-cdn">Lesson 9.3</a>)! On high-traffic public pages, keep public catalog data on a CDN-cacheable endpoint (or statically rendered RSC) and aggregate only the user-specific personalized slices in the private BFF.</li>
  <li><strong>What if the promise inside <code>coalesce()</code> rejects with a temporary DB error &mdash; will future requests be stuck with that rejected promise forever?</strong> Only if you forget <code>.finally(() =&gt; inflight.delete(key))</code>! Putting cleanup inside <code>.finally()</code> guarantees the key is removed on both success and failure so the next wave retries cleanly. (Also clone mutable objects if downstream handlers mutate the resolved result.)</li>
</ol>

<h4>Real-world engineering precedents &amp; lessons</h4>
<ul>
  <li><strong>Discord (March 6, 2023)</strong> (<a href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">official engineering blog</a>): When scaling to trillions of messages (moving from 177 Cassandra nodes to 72 ScyllaDB nodes in May 2022), Discord built Rust data services with <strong>request coalescing</strong> so simultaneous reads for the same hot channel merged into one database query, helping bring read <code>p99</code> down from <code>40&ndash;125 ms</code> to <code>15 ms</code>.</li>
  <li><strong>HealthCare.gov (October 1, 2013):</strong> Heavy client-side scripts combined with chatty, unoptimized backend calls contributed to severe launch-day overload &mdash; a lasting reminder that frontend weight and backend request amplification compound each other under real traffic.</li>
  <li><strong><code>cuongthai.com</code> operational reality:</strong> Two real constraints of running a single 6 GB RAM VPS behind Cloudflare directly reinforce this lesson: (1) Next.js build bloat previously triggered OOM <code>exit 137</code> and 7.6 GB build-cache disk pressure, so trimming client dependencies pays off at both build time and runtime; (2) Cloudflare terminates any origin request exceeding ~100&ndash;125 seconds with HTTP <code>524</code>, so any BFF aggregating multiple calls must enforce tight per-branch timeouts and graceful degradation.</li>
</ul>

<h4>The attacker&#39;s angle (security &amp; abuse) and how to defend</h4>
<ul>
  <li><strong>Secrets and admin internals leaked inside Client Bundles:</strong> Anything imported into a <code>&#39;use client&#39;</code> tree or prefixed with <code>NEXT_PUBLIC_</code> is shipped verbatim to every visitor&#39;s browser. Attackers routinely run automated scrapers over <code>/_next/static/chunks/*.js</code> hunting for leaked API keys, internal webhook URLs, or hidden admin endpoints. <em>Defense:</em> Never prefix secrets with <code>NEXT_PUBLIC_</code>, import the <code>server-only</code> guard package in server modules so the build fails loudly if a client component accidentally imports them, and audit bundles regularly (<a href="/courses/web-security">Web Security</a>).</li>
  <li><strong>Cross-user data leak from sloppy request coalescing:</strong> If a developer writes <code>coalesce(&#39;my-bookings&#39;, () =&gt; fetchUserBookings(req.userId))</code> and forgets to include <code>req.userId</code> in the map key, two students refreshing during the same 15 ms window receive <em>each other&#39;s</em> private bookings! <em>Defense:</em> Enforce a strict key naming convention (<code>public:&lt;resource&gt;</code> vs <code>private:&lt;userId&gt;:&lt;resource&gt;</code>) and write automated concurrency isolation tests exactly like the check in Demo 4.</li>
  <li><strong>BFF amplification DoS:</strong> A single BFF endpoint that fans out to 6 heavy downstream queries lets an attacker multiply their database impact by 6&times; per HTTP request. <em>Defense:</em> Apply per-IP/per-user rate limits at Cloudflare/nginx, cap list limits strictly, and back public fan-out branches with request coalescing and short-TTL Redis caching (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-2-neu-da-hoc-redis">Lesson 9.2</a>).</li>
</ul>

<h3>How companies do this</h3>

<p>Production engineering teams do not wait until users complain about lag to open the bundle analyzer or Chrome&#39;s Network waterfall. They bake four checks into their daily workflow:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">PR bundle-size diffs &amp; First Load JS budgets</div><div class="lz-nsub">Every pull request prints a delta table of First Load JS per route (just like Demo 2) and blocks merges that cross the KB budget or pull a server library into client chunks (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-4-lighthouse-ci">Lesson 11.4</a>).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Lint rules against barrel bloat &amp; high-level <code>&#39;use client&#39;</code></div><div class="lz-nsub">Code reviews and ESLint rules keep <code>&#39;use client&#39;</code> pushed to leaf components, ban wildcard re-exports of heavy UI modules, and require <code>server-only</code> guards on DB/secret helpers.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Waterfall audits with DevTools + <code>Server-Timing</code> traces</div><div class="lz-nsub">Before shipping a new screen, engineers inspect the Slow-4G Network waterfall and distributed traces to verify that critical APIs run in parallel or via a lean BFF rather than chaining 3&ndash;5 sequential hops.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Resilient BFFs + coalescing for hot endpoints</div><div class="lz-nsub">High-traffic endpoints separate CDN-cacheable public data from thin private BFFs, enforce <code>Promise.allSettled()</code> + per-branch timeouts, and apply in-flight coalescing on hot shared reads before launch-day spikes.</div></div></div>
</div>

<h3>What interviewers will ask</h3>

<ol>
  <li><strong>[Intern / Fresher] Why is a 200 KB JavaScript bundle much worse for performance than a 200 KB WebP image?</strong>
    <ul>
      <li><em>Model answer:</em> Over the network, both take the same time to download. The difference happens <em>after</em> download: a WebP image is decoded off the main thread, whereas 200 KB of gzipped JavaScript inflates to over 1 MB of uncompressed text that the V8 engine must parse, compile, and execute/hydrate on the <strong>single main thread</strong> &mdash; freezing taps and directly hurting INP and LCP (as Demo 1 proved: <code>186 ms</code> of mobile CPU blocking vs <code>0 ms</code> for the same-sized image).</li>
      <li><em>Follow-up &ldquo;Why?&rdquo;:</em> Why does uncompressed size matter when HTTP uses gzip/Brotli? (Because gzip only shrinks network bytes; the browser must decompress the full text before V8 can parse and compile it.)</li>
      <li><em>Common mistake:</em> Saying &ldquo;JavaScript is slower to download than images&rdquo; &mdash; bytes on the wire travel at the exact same speed; the real extra bill is decompression, parsing, compilation, and main-thread execution.</li>
    </ul>
  </li>
  <li><strong>[Junior, 1&ndash;2 yrs] How do you diagnose why a Next.js route&#39;s First Load JS suddenly jumped by 120 KB, and how do you fix it?</strong>
    <ul>
      <li><em>Model answer:</em> Check the <code>next build</code> route table first to see whether the jump landed in <strong>Shared First Load JS</strong> (affecting all routes) or a single route chunk, then run <code>ANALYZE=true next build</code> with <code>@next/bundle-analyzer</code> to inspect the treemap. Common fixes: push <code>&#39;use client&#39;</code> down to leaf components, replace barrel imports (<code>index.ts</code>) with direct imports or <code>optimizePackageImports</code>, replace bulky date/utility libraries with native <code>Intl</code> APIs, and split rare heavy UI (charts, PDF export, editors) using <code>next/dynamic</code>.</li>
      <li><em>Follow-up &ldquo;Why?&rdquo;:</em> Why does putting a chart component inside <code>components/index.ts</code> hurt routes that never render a chart? (Barrel re-exports can prevent tree-shaking when modules have side effects or complex re-export graphs, forcing the bundler to include the chart code in shared chunks.)</li>
      <li><em>Common mistake:</em> Immediately adding <code>next/dynamic</code> to small above-the-fold components without profiling first, which creates a chunk waterfall and worsens LCP.</li>
    </ul>
  </li>
  <li><strong>[Mid, 2&ndash;3 yrs] A mobile dashboard fires 4 sequential API calls (<code>/me</code> &rarr; <code>/rooms</code> &rarr; <code>/bookings</code> &rarr; <code>/notifications</code>). Compare fixing it with client-side <code>Promise.all</code> versus a BFF aggregate endpoint.</strong>
    <ul>
      <li><em>Model answer:</em> Client-side <code>Promise.all</code> overlaps independent calls so mobile latency drops roughly in half, but the browser still pays at least 1&ndash;2 mobile RTTs and sends <strong>4 separate HTTP requests</strong> (4&times; auth middleware, 4&times; proxy/TLS overhead, full un-trimmed JSON). A <strong>BFF aggregate endpoint</strong> collapses the browser to <strong>1 HTTP request</strong> (1 mobile RTT), runs the fan-out internally in parallel over sub-millisecond LAN, strips unused fields, and cuts HTTP load on nginx/Express by 4&times; (Demo 3: <code>p95</code> dropped 3.16&times;, payload shrank 17.1&times;). For resilience, use <code>Promise.allSettled()</code> + per-branch timeouts inside the BFF.</li>
      <li><em>Follow-up &ldquo;Why?&rdquo;:</em> When should you <em>not</em> merge two endpoints into one BFF? (When one returns public CDN-cacheable catalog data and the other returns private per-user state, or when one slow non-critical widget would block an otherwise fast first paint &mdash; stream it separately with <code>&lt;Suspense&gt;</code> instead.)</li>
      <li><em>Common mistake:</em> Claiming &ldquo;<code>Promise.all</code> reduces server load by 4&times;&rdquo; &mdash; it actually <em>increases</em> peak instantaneous concurrency on the backend while keeping total HTTP request count identical!</li>
    </ul>
  </li>
  <li><strong>[Senior / SRE, 3+ yrs] During a flash-sale or registration spike, 500 concurrent requests hit the same uncached hot endpoint simultaneously. Explain in-flight request coalescing, its failure modes, and how it differs from Redis caching.</strong>
    <ul>
      <li><em>Model answer:</em> In-flight coalescing deduplicates <em>simultaneous</em> identical requests by sharing a single pending <code>Promise</code> via an in-memory map (like Discord&#39;s Rust data services), collapsing 500 concurrent DB queries into 1 per node with <strong>zero staleness</strong> (Demo 4 cut DB calls 30&times; and <code>p95</code> 4.44&times;). Unlike Redis caching, it does not retain data after the request finishes (so it complements, rather than replaces, TTL caching). Key failure modes: forgetting <code>.finally()</code> cleanup (poisoning future requests with a cached rejection), omitting <code>userId</code> from keys for private data (catastrophic cross-user data leak), and mutating the shared resolved object across callers.</li>
      <li><em>Follow-up &ldquo;Why?&rdquo;:</em> What happens if you run 10 Node.js replicas behind a load balancer? (In-process coalescing reduces 500 concurrent queries to at most 10 &mdash; one per replica; to coalesce across replicas, you need consistent routing by key as Discord does, or distributed single-flight locking in Redis as covered in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-2-neu-da-hoc-redis">Lesson 9.2</a>.)</li>
      <li><em>Common mistake:</em> Caching the resolved value forever in the <code>Map</code> without deleting it in <code>.finally()</code>, accidentally creating an unbounded memory leak and serving permanently stale data.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li>Run Demo 1 (<code>node chay/perf-11-3-bundle/01-js-vs-image-real-cost.mjs</code>). Record <code>Raw KB</code>, <code>Wire KB</code>, <code>MainThread 4x</code>, and <code>Total 4G</code> for all three rows. Temporarily double <code>moduleCount</code> for <code>beforeCode</code> from <code>2200</code> to <code>4400</code> (simulating adding one more unsplit charting + markdown suite) and re-run &mdash; observe how <code>MainThread 4x</code> blows past the <code>200 ms</code> INP threshold on boot alone. (Revert to <code>2200</code> afterward.)</li>
  <li>Run Demo 2 (<code>node chay/perf-11-3-bundle/02-bundle-analyzer-audit.mjs</code>). Confirm that all three routes fail <code>OVER_BUDGET</code> in BEFORE and pass in AFTER. Now tighten <code>BUDGET_GZ_KB</code> from <code>150</code> down to <code>75</code> and re-run &mdash; notice which route (<code>/admin</code>) fails first and identify which chunk inside <code>afterManifest</code> you would trim or lazy-load next to make it pass.</li>
  <li>Run Demo 3 (<code>node chay/perf-11-3-bundle/03-api-waterfall-vs-parallel-vs-bff.mjs</code>). Verify the 3.16&times; <code>p95</code> improvement and 4&times; HTTP request reduction from Waterfall to BFF. Next, simulate congested dorm 4G by raising <code>MOBILE_RTT_MS</code> from <code>80</code> to <code>180</code> and re-running &mdash; see how the gap between Waterfall (4 RTTs) and BFF (1 RTT) widens even more dramatically.</li>
  <li>Run Demo 4 (<code>node chay/perf-11-3-bundle/04-request-coalescing-load.mjs</code>). Confirm <code>DB Calls</code> drops from <code>180 &rarr; 6</code> and the private key isolation check prints <code>SAFE</code>. Then try a 10-second security experiment: in the <code>/api/private/bookings</code> handler, temporarily remove <code>:&#36;{userId}</code> from the coalesce key (leaving <code>&#39;private:bookings&#39;</code>) and re-run &mdash; watch the script immediately catch <code>LEAK!</code> when two users request concurrently! Restore <code>private:bookings:&#36;{userId}</code> right away.</li>
</ol>
<p><strong>Done when:</strong> All 4 scripts exit with code <code>0</code> on your machine, you observe <code>MainThread 4x &gt; 200 ms</code> at <code>4400</code> modules in Demo 1, identify the over-budget route at <code>75 KB</code> in Demo 2, measure the widened 180 ms RTT waterfall gap in Demo 3, and intentionally trigger then fix the <code>LEAK!</code> cross-user coalescing bug in Demo 4.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">First Load JS</span><span class="v">Total client JavaScript (Shared chunks + Route chunks) that the browser must download, parse, and execute to render and hydrate a Next.js route on initial visit.</span></div>
<div class="kv"><span class="k">Tree-shaking</span><span class="v">Bundler optimization that removes unused exports from the final client bundle; easily defeated by side-effectful modules or giant barrel files.</span></div>
<div class="kv"><span class="k">Barrel file (<code>index.ts</code>)</span><span class="v">A convenience file that re-exports dozens of modules from one entry point; importing one tiny helper from it can accidentally drag heavy components into shared chunks.</span></div>
<div class="kv"><span class="k">Code splitting / <code>next/dynamic</code></span><span class="v">Breaking a bundle into smaller chunks so heavy features (charts, PDF export, rich editors) are downloaded only on demand instead of blocking initial page load.</span></div>
<div class="kv"><span class="k">Request waterfall</span><span class="v">A chain of sequential network requests where each call waits for the previous one to complete, multiplying mobile RTTs and delaying time-to-data.</span></div>
<div class="kv"><span class="k">BFF (Backend-for-Frontend)</span><span class="v">A screen-tailored API endpoint that collapses multiple client round-trips into one HTTP request, fans out internally in parallel over LAN, and trims unused JSON fields.</span></div>
<div class="kv"><span class="k">Request coalescing (In-flight dedup)</span><span class="v">Sharing a single pending <code>Promise</code> among concurrent callers asking for the exact same resource key, collapsing burst database load with zero staleness.</span></div>
<div class="kv"><span class="k"><code>@next/bundle-analyzer</code></span><span class="v">Official Next.js plugin that generates interactive visual treemaps of client and server bundles so you can pinpoint oversized dependencies and duplicate versions.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>JavaScript is the costliest asset byte-for-byte:</strong> Unlike images decoded off-thread, JS decompresses 6&ndash;8&times; and consumes single-threaded V8 parse, compile, and hydration time (Demo 1: <code>165.9 KB</code> wire JS burned <code>186.0 ms</code> on mobile main thread vs <code>0.0 ms</code> for an identical-size WebP; splitting cut main-thread blocking <strong>10.25&times;</strong>).</li>
  <li><strong>Budget <em>First Load JS</em>, not total disk chunks:</strong> Keep layouts in Server Components, push <code>&#39;use client&#39;</code> to leaves, eliminate barrel bloat, and split rare heavy UI with <code>next/dynamic</code> (Demo 2 dropped <code>/rooms</code> First Load JS by <strong>70.7%</strong>, from <code>255.8 KB &rarr; 75.0 KB gzip</code>).</li>
  <li><strong>Sequential API waterfalls multiply 4G RTTs:</strong> Every chained <code>useEffect</code> fetch or sequential <code>await</code> adds another full mobile round-trip; fix independent calls with <code>Promise.all()</code> / <code>&lt;Suspense&gt;</code> streaming or collapse them server-side.</li>
  <li><strong>BFF aggregation beats client <code>Promise.all</code> under real load:</strong> In Demo 3, client <code>Promise.all</code> cut <code>p95</code> <strong>1.97&times;</strong> without reducing server HTTP traffic, whereas a lean BFF cut <code>p95</code> <strong>3.16&times;</strong>, cut HTTP requests <strong>4&times;</strong>, shrank payload <strong>17.1&times;</strong>, and boosted throughput <strong>3.23&times;</strong>.</li>
  <li><strong>Use in-flight request coalescing for hot bursts &mdash; and always scope private keys:</strong> Demo 4 reduced burst DB queries <strong>30.0&times;</strong> (<code>180 &rarr; 6</code>) and dropped <code>p95</code> <strong>4.44&times;</strong>, while always cleaning keys in <code>.finally()</code> and including <code>userId</code> for private data to prevent cross-user leaks.</li>
  <li>Next, in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-4-lighthouse-ci">Lesson 11.4 (Performance budgets and Lighthouse CI)</a>, you will turn these KB budgets and Core Web Vitals targets into automated pull-request gates so bundle bloat and waterfalls never sneak back into production.</li>
</ul>

<a class="link-card" href="https://web.dev/articles/vitals" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">web.dev &mdash; Core Web Vitals (LCP, INP &amp; JavaScript Impact)</span><span class="lc-sub">Official Google reference explaining how heavy JavaScript execution and resource waterfalls degrade INP and LCP.</span></span>
</a>
<a class="link-card" href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">
  <span class="lc-ico">💬</span>
  <span class="lc-body"><span class="lc-title">Discord Engineering &mdash; How Discord Stores Trillions of Messages (2023)</span><span class="lc-sub">Real production case study of using request coalescing in Rust data services to collapse concurrent hot-channel reads and slash p99 latency.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs &mdash; HTTP (Compression, Cache-Control &amp; Connection Reuse)</span><span class="lc-sub">Reference for gzip/Brotli wire compression, private vs public Cache-Control headers on BFF endpoints, and HTTP round-trip costs.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Docs (vm, zlib, http, perf_hooks)</span><span class="lc-sub">Documentation for the built-in Node.js modules used in all four V8 bundle, gzip, BFF, and request coalescing demos.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book &mdash; Monitoring Distributed Systems</span><span class="lc-sub">Why tail latency (p95/p99) amplifies sharply across fan-out requests and why per-branch timeouts and coalescing protect backend saturation.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 11 &middot; Bài 11.3 &middot; Hiệu năng frontend nhập môn</span>
<h2>Mỗi 166 KB JavaScript đắt hơn nhiều lần 166 KB ảnh: phân tích bundle Next.js, phá thác request API, gộp BFF và gom request trùng</h2>
<p class="lead">Ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-2-lab-field">Bài 11.2</a>, phép đo bóp thật Slow-4G + 4&times; CPU đã bóc trần một sự thật phũ phàng: cùng một trang chạy <code>21 ms</code> trên laptop dev nhưng vọt lên <code>3.047 ms</code> trên điện thoại chỉ vì gói JavaScript phình to và các lệnh gọi nối tiếp nhau kìm chân trình duyệt. Trong bài này, bạn sẽ mổ xẻ <strong>vì sao JavaScript là tài nguyên đắt nhất trên từng byte</strong>, tự phân tích bundle Next.js để diệt bẫy barrel file và import thừa, đo cách <strong>thác request API nối tiếp (waterfall)</strong> nhân bội độ trễ RTT 4G, và so sánh trực tiếp <strong>song song hoá bằng <code>Promise.all</code></strong>, <strong>gộp BFF (Backend-for-Frontend)</strong> cùng <strong>gom request trùng đang bay (request coalescing)</strong> qua bốn phép đo chạy thật bằng Node.js.</p>

<h3>1. Vì sao 166 KB JavaScript đắt hơn gấp nhiều lần 166 KB ảnh WebP (Demo 1)</h3>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/nextjs/learn?lessonSlug=nextjs-18-1-do-truoc">Next.js 18.1 &mdash; Điều gì làm trang chậm</a>, <a href="/courses/nextjs/learn?lessonSlug=nextjs-18-2-next-image">18.2 &mdash; Component Image</a>, <a href="/courses/nextjs/learn?lessonSlug=nextjs-18-3-it-javascript">18.3 &mdash; Gửi ít JavaScript hơn</a>, <a href="/courses/nextjs/learn?lessonSlug=nextjs-18-4-fonts-assets">18.4 &mdash; Font và tài nguyên tĩnh</a>, <a href="/courses/nextjs/learn?lessonSlug=nextjs-10-4-streaming-suspense">10.4 &mdash; Streaming, Suspense và bẫy waterfall</a>, và <a href="/courses/react/learn?lessonSlug=rx-8-3-lazy">React 8.3 &mdash; Chia nhỏ bundle, tải lười và bẫy barrel</a> / <a href="/courses/react/learn?lessonSlug=rx-14-3-build-deploy">14.3 &mdash; Build và deploy</a>: các bài đó đã dạy cách dùng <code>next/image</code>, <code>next/font</code>, Server Component, <code>React.lazy</code> và <code>&lt;Suspense&gt;</code>. Ở đây ta <strong>không</strong> nhắc lại cú pháp ảnh/font &mdash; ta đi sâu theo góc nhìn <strong>kỹ sư hiệu năng</strong>: đo trực tiếp chi phí giải nén/parse/compile/chạy của động cơ V8, kiểm kê định lượng manifest chunk của Next.js, và đo tải thật thác request API, gộp BFF cùng gom request trùng dưới tải đồng thời.</p></div>

<p><strong>Liên tưởng đời thường &mdash; hộp cơm chín ăn liền vs thùng nguyên liệu sống kèm sách nấu ăn dày 200 trang:</strong> Giả sử shipper giao tới cửa nhà bạn hai kiện hàng nặng y hệt nhau (166 KB qua mạng). Một tấm <strong>ảnh WebP</strong> giống hộp cơm đã nấu chín: shipper vừa giao tới là mở nắp ăn ngay &mdash; trình duyệt giải mã ảnh trên luồng riêng ngoài luồng chính JS nên người dùng vẫn cuộn và bấm mượt mà. Còn một <strong>gói JavaScript (bundle)</strong> đúng 166 KB truyền mạng lại là thùng nguyên liệu hút chân không kèm quyển công thức dày cộp: tải xong nó bung to ra gấp <strong>6&ndash;8 lần</strong> trong RAM, rồi đúng một người đầu bếp duy nhất là <strong>luồng chính (main thread)</strong> của trình duyệt phải tự tay bóc vỏ (<code>gunzip</code>/Brotli), đọc từng dòng chữ (<strong>parse &mdash; phân tích cú pháp</strong>), dịch sang mã máy trung gian (<strong>compile &mdash; biên dịch</strong>), chạy khởi tạo và gắn sự kiện React (<strong>execute &amp; hydrate &mdash; thực thi &amp; cấp nước giao diện</strong>) rồi sinh viên mới bấm được nút &ldquo;Đặt phòng lab&rdquo;!</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Tải qua mạng</span><span class="lz-d">Các byte nén (gzip/Brotli) bò qua sóng Slow-4G (1,6 Mbps &approx; 200 KB/s). Bước này tốn ngang một tấm ảnh cùng cỡ truyền mạng.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Giải nén vào RAM</span><span class="lz-d">166 KB gzip bung thành hơn 1.200 KB mã nguồn JavaScript thô trong bộ nhớ. Ảnh thì nằm gọn tới khi giải mã ở luồng phụ.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Parse &amp; Compile</span><span class="lz-d">Động cơ V8 tách từ, dựng cây cú pháp (AST) và biên dịch hàm bằng CPU. Chi phí tỷ lệ thuận với kích thước <em>chưa nén</em>, không phải cỡ gzip.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Execute &amp; Hydrate</span><span class="lz-d">Mã khởi tạo module chạy và React đối chiếu toàn bộ cây component ngay trên <strong>luồng chính</strong> &mdash; chặn mọi cú chạm và đánh thẳng vào INP (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-1-cwv">Bài 11.1</a>).</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Mới bấm được</span><span class="lz-d">Chỉ khi luồng chính rảnh tay, cú bấm mới được xử lý. Trên CPU điện thoại tầm trung (chậm hơn laptop ~4&times;), gói JS béo làm đơ giao diện hàng trăm mili-giây.</span></div>
</div>

<p><strong>Demo 1 &mdash; Đo thật chi phí từng byte của JavaScript so với ảnh WebP trên V8 và so sánh BEFORE vs AFTER khi chia nhỏ bundle:</strong> Vì Node.js chạy đúng <strong>động cơ V8</strong> giống Chrome, tệp <code>chay/perf-11-3-bundle/01-js-vs-image-real-cost.mjs</code> tạo các gói JS giả lập sát thực tế, nén thật bằng <code>node:zlib</code> (<code>gzipSync</code>), rồi đo thật từng chặng <code>gunzipSync</code>, <code>new vm.Script()</code> (parse + compile) và <code>script.runInNewContext()</code> (chạy khởi tạo/hydration) lấy trung bình 5 lượt. Ta đặt 3 ứng viên lên bàn cân: (1) một <strong>ảnh WebP</strong> có đúng kích thước truyền mạng; (2) <strong>JS BEFORE</strong> (2.200 module gom hết vào gói đầu); và (3) <strong>JS AFTER</strong> (chỉ còn 240 module trên client sau khi giữ Server Component và tách tải lười). Thời gian trên di động được tính minh bạch theo băng thông Slow-4G (<code>1,6 Mbps &approx; 200 KB/s</code>) và hệ số CPU di động chậm hơn <code>4&times;</code>.</p>

<p><em>Đo trên máy soạn (macOS arm64, Node v26.8.1), một lần chạy (trung bình 5 lượt) &mdash; máy bạn sẽ khác.</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-11-3-bundle/01-js-vs-image-real-cost.mjs (lõi phép đo V8)</span>
for (let i = 0; i &lt; iterations; i++) {
  const t0 = performance.now();
  const unzipped = zlib.gunzipSync(gzBuf).toString(&#39;utf8&#39;);
  const t1 = performance.now();
  const script = new vm.Script(unzipped, { filename: &#96;&#36;{name}-&#36;{i}.js&#96; });
  const t2 = performance.now();
  hydratedCount = script.runInNewContext({});
  const t3 = performance.now();

  gunzipTotal += t1 - t0;
  compileTotal += t2 - t1;
  execTotal += t3 - t2;
}</code></pre>

<div class="out">Host: darwin arm64 | Node v26.8.1
Engine: V8 (node:vm parse+compile+run + node:zlib gzip/gunzip), avg of 5 runs
Assumed Slow-4G download = 1.6 Mbps (~200 KB/s), mobile CPU slowdown factor = 4x

Asset                    |   Raw KB |  Wire KB |    4G DL |  Parse+Cmp |     Exec | MainThread 4x |  Total 4G
-------------------------+----------+----------+----------+------------+----------+---------------+----------
WebP Image (same wire)   |    165.9 |    165.9 |  849.3ms |      0.0ms |    0.0ms |         0.0ms |   849.3ms
JS BEFORE (bloated)      |   1239.2 |    165.9 |  849.3ms |     15.4ms |   30.0ms |       186.0ms |  1035.3ms
JS AFTER (split)         |    135.4 |     18.8 |   96.2ms |      1.6ms |    2.7ms |        18.1ms |   114.4ms

Byte-for-byte cost: Same wire size (165.9 KB), JS BEFORE costs 1035.3ms vs Image 849.3ms (1.22x slower, plus 186.0ms blocking main thread!).
BEFORE -&gt; AFTER split: Raw 1239.2 KB -&gt; 135.4 KB | Wire 165.9 KB -&gt; 18.8 KB | MainThread(4x) 186.0ms -&gt; 18.1ms (10.25x faster) | Total 4G 1035.3ms -&gt; 114.4ms (9.05x faster).</div>

<p>Dừng 10 giây đọc ba dòng kết quả &mdash; đây là bức tranh sẽ theo bạn suốt sự nghiệp làm web:</p>
<ul>
  <li><strong>Cùng một cỡ truyền mạng, hoá đơn CPU khác hẳn:</strong> Cả ảnh WebP lẫn <code>JS BEFORE</code> đều truyền đúng <code>165,9 KB</code> qua dây mạng (<code>849,3 ms</code> trên Slow-4G). Nhưng tấm ảnh tốn <code>0,0 ms</code> chặn luồng chính JS, trong khi <code>JS BEFORE</code> bung thành <code>1.239,2 KB</code> mã thô và đốt thêm <strong><code>186,0 ms</code></strong> trên luồng chính CPU di động &mdash; gần cạn sạch ngân sách <code>200 ms</code> của Core Web Vitals INP ngay cả khi sinh viên còn chưa chạm ngón tay vào màn hình!</li>
  <li><strong>Cắt gọn JS thắng kép cả mạng lẫn CPU:</strong> Giảm gói client đầu tiên từ <code>1.239,2 KB &rarr; 135,4 KB</code> raw (<code>165,9 KB &rarr; 18,8 KB</code> gzip) giúp thời gian chặn luồng chính di động tụt <strong>10,25 lần</strong> (<code>186,0 ms &rarr; 18,1 ms</code>) và tổng thời gian tải + khởi động trên Slow-4G tụt <strong>9,05 lần</strong> (<code>1.035,3 ms &rarr; 114,4 ms</code>).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy &mdash; Chỉ nhìn kích thước file đã nén gzip trong tab Network rồi tưởng &ldquo;166 KB nhẹ hều&rdquo;.</strong> Một thư viện nén gzip rất gọn (166 KB qua mạng) có thể bung ra hơn 1,2 MB mã nguồn JavaScript thô trong RAM. V8 vẫn phải phân tích cú pháp, cấp phát cây AST và biên dịch từng byte chưa nén đó. Hãy luôn soi <em>đồng thời</em> kích thước truyền mạng (gzip/Brotli) cho băng thông <em>và</em> kích thước thô (uncompressed/raw KB) cho cái giá CPU/RAM.</p></div>

<h3>2. Phân tích bundle của Next.js: đọc bảng build, @next/bundle-analyzer và diệt bẫy barrel (Demo 2)</h3>

<p>Khi bạn chạy <code>next build</code> trên một dự án Next.js App Router như <code>cuongthai.com</code> hay LabFlow, Next.js chia mã JavaScript phía trình duyệt thành 4 tầng. Biết một chunk nằm ở tầng nào giúp bạn thấy ngay một dòng <code>import</code> bất cẩn đang kéo chậm <em>mọi trang trên web</em> hay chỉ một trang lẻ:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1. Framework &amp; Runtime</span><span class="lz-v">Lõi React, ReactDOM và bộ định tuyến (router) của Next.js. Tải một lần và được trình duyệt cache dài hạn nhờ mã băm nội dung trong tên file.</span></div>
<div class="lz-layer"><span class="lz-k">2. Shared First Load JS</span><span class="lz-v">Mã được import ở root layout hoặc dùng chung cho hầu hết các route. <strong>Bán kính sát thương lớn nhất:</strong> nhét nhầm một barrel file béo hoặc provider <code>&#39;use client&#39;</code> vào đây là <em>mọi trang trên web</em> đều phải gánh!</span></div>
<div class="lz-layer"><span class="lz-k">3. Chunk riêng theo Route</span><span class="lz-v">Mã JS chỉ cần cho riêng một trang (vd <code>/rooms</code> hay <code>/admin</code>). <strong>First Load JS = Shared + Chunk của route</strong> &mdash; đây là con số bạn phải đặt ngân sách kiểm soát.</span></div>
<div class="lz-layer"><span class="lz-k">4. Chunk lười (Lazy Chunks)</span><span class="lz-v">Mã tách sau <code>next/dynamic</code> hoặc <code>import()</code> (biểu đồ, xuất PDF, trình soạn thảo văn bản). File vẫn nằm trong <code>.next/static/chunks/</code> trên đĩa, nhưng tốn <strong>0 KB</strong> lúc mới mở trang cho tới khi người dùng thực sự bấm vào!</span></div>
</div>

<p>Trong dự án Next.js thực tế (từ đồ án SWP391 tới sản phẩm công ty), năm thủ phạm dưới đây gây ra phần lớn tình trạng phình bundle:</p>

<table>
  <thead>
    <tr>
      <th>Thủ phạm làm phình bundle</th>
      <th>Cách nó lén chui vào mã nguồn</th>
      <th>Cách sửa dứt điểm trong Next.js</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Đặt <code>&#39;use client&#39;</code> quá cao</strong></td>
      <td>Đặt <code>&#39;use client&#39;</code> ngay đầu <code>app/layout.tsx</code> hoặc nguyên cả trang, kéo toàn bộ cây helper và component bên dưới thành JS gửi xuống trình duyệt.</td>
      <td>Giữ layout và trang là Server Component; đẩy <code>&#39;use client&#39;</code> xuống đúng các component lá có tương tác (ô lọc, nút đặt phòng).</td>
    </tr>
    <tr>
      <td><strong>Tệp barrel (<code>index.ts</code>)</strong></td>
      <td>Viết <code>import &#123; Button &#125; from &#39;@/components&#39;</code> trong khi <code>index.ts</code> xuất lại 40 component (gồm cả biểu đồ và modal) làm vô hiệu hoá <strong>tree-shaking (rung cây bỏ mã thừa)</strong>.</td>
      <td>Import thẳng tệp đích (<code>@/components/Button</code>) hoặc khai báo gói icon/UI vào <code>experimental.optimizePackageImports</code> trong <code>next.config.mjs</code>.</td>
    </tr>
    <tr>
      <td><strong>Thư viện ngày giờ / tiện ích nặng</strong></td>
      <td>Kéo cả thư viện ngày giờ đời cũ kèm hàng chục bộ ngôn ngữ (locale), hoặc import nguyên gói <code>lodash</code> thay vì từng hàm lẻ.</td>
      <td>Dùng API có sẵn của trình duyệt (<code>Intl.DateTimeFormat</code>, <code>Intl.RelativeTimeFormat</code>) hoặc định dạng sẵn chuỗi tĩnh ở phía server.</td>
    </tr>
    <tr>
      <td><strong>Import tĩnh tính năng ít dùng</strong></td>
      <td>Import thẳng thư viện biểu đồ, xuất PDF hoặc trình soạn thảo ngay đầu trang <code>/rooms</code> dù chỉ 5% sinh viên bấm nút &ldquo;Xuất PDF&rdquo;.</td>
      <td>Bọc bằng <code>next/dynamic(() =&gt; import(&#39;./RoomChart&#39;), &#123; ssr: false &#125;)</code> hoặc gọi <code>await import(&#39;./pdfExport&#39;)</code> ngay trong hàm <code>onClick</code> của nút.</td>
    </tr>
    <tr>
      <td><strong>Trùng nhiều phiên bản một gói</strong></td>
      <td>Hai thư viện khác nhau đòi hai phiên bản không tương thích của cùng một gói, khiến bundler đóng gói cả hai bản gửi xuống khách.</td>
      <td>Soi các ô trùng tên trong bản đồ treemap của <code>@next/bundle-analyzer</code> và gộp phiên bản bằng <code>npm ls &lt;pkg&gt;</code> / <code>overrides</code>.</td>
    </tr>
  </tbody>
</table>

<p>Để nhìn bản đồ ô vuông (treemap) trực quan từng thư viện chiếm bao nhiêu KB trong dự án Next.js thật, hãy gắn <code>@next/bundle-analyzer</code> vào <code>next.config.mjs</code> rồi chạy <code>ANALYZE=true npm run build</code>. <em>(Đoạn cấu hình Next.js dưới đây không chạy trong bài &mdash; cần dự án Next.js; hành vi quét kích thước raw/gzip trên đĩa và tính First Load JS từng route đã chạy thật ở Demo 2 ngay phía dưới.)</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// next.config.mjs (cấu hình Next.js thật — không chạy độc lập trong bài)</span>
import createBundleAnalyzer from &#39;@next/bundle-analyzer&#39;;

const withBundleAnalyzer = createBundleAnalyzer({
  enabled: process.env.ANALYZE === &#39;true&#39;,
});

/** @type {import(&#39;next&#39;).NextConfig} */
const nextConfig = {
  experimental: {
    <span class="tok-comment">// Tự viết lại import kiểu barrel của gói icon/UI lớn thành import trực tiếp từng module</span>
    optimizePackageImports: [&#39;lucide-react&#39;, &#39;date-fns&#39;],
  },
};

export default withBundleAnalyzer(nextConfig);

<span class="tok-comment">// Trong Client Component: chỉ tải chunk biểu đồ khi người dùng mở tab Thống kê</span>
<span class="tok-comment">// import dynamic from &#39;next/dynamic&#39;;</span>
<span class="tok-comment">// const RoomUsageChart = dynamic(() =&gt; import(&#39;./RoomUsageChart&#39;), { ssr: false });</span></code></pre>

<div class="note-ct"><strong>Bài học thật từ <code>cuongthai.com</code>:</strong> Giữ bundle Next.js gọn nhẹ không chỉ cứu điện thoại 4G của người đọc &mdash; mà còn cứu luôn máy build của bạn! Trên <code>cuongthai.com</code> (một VPS 6 GB RAM chạy Next.js + Express + PostgreSQL + Redis), việc build ảnh Docker Next.js trực tiếp trên VPS từng bị hệ điều hành giết sạch vì hết RAM (<code>exit 137</code>) khi build song song, còn cache build từng phình tới 7,6 GB trên chính ổ đĩa chứa PostgreSQL, buộc phải dời khâu build về máy nhà (12 nhân / 31 GB) rồi VPS chỉ kéo ảnh về. Mỗi thư viện thừa bạn gọt khỏi client bundle vừa giảm First Load JS cho khách, vừa giảm gánh nặng RAM và thời gian build của webpack/Turbopack.</div>

<p><strong>Demo 2 &mdash; Tự viết công cụ kiểm kê bundle giống <code>next build</code> và đo thật First Load JS BEFORE vs AFTER:</strong> Tệp <code>chay/perf-11-3-bundle/02-bundle-analyzer-audit.mjs</code> tạo hai thư mục chunk tĩnh giống <code>.next/static/chunks/</code> trên đĩa &mdash; <strong>BEFORE</strong> (bị barrel file phình + kéo đủ locale ngày giờ vào shared chunk + import tĩnh biểu đồ/PDF/editor) và <strong>AFTER</strong> (đẩy layout tĩnh về Server Component, import trực tiếp, tách biểu đồ/PDF/editor thành chunk lười) &mdash; rồi nén từng tệp bằng <code>zlib.gzipSync</code> thật và kiểm duyệt với ngân sách <code>150 KB gzip</code> cho First Load JS mỗi route.</p>

<p><em>Đo trên máy soạn (macOS arm64, Node v26.8.1), một lần chạy &mdash; máy bạn sẽ khác.</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-11-3-bundle/02-bundle-analyzer-audit.mjs (trích đoạn tính First Load JS và chấm ngân sách)</span>
const sharedGzKB = manifest.sharedChunks.reduce((s, f) =&gt; s + chunkStats[f].gzKB, 0);

const routes = Object.entries(manifest.routes).map(([route, files]) =&gt; {
  const routeOnlyGzKB = files.reduce((s, f) =&gt; s + chunkStats[f].gzKB, 0);
  const firstLoadGzKB = sharedGzKB + routeOnlyGzKB;
  return {
    route,
    routeOnlyGzKB,
    firstLoadGzKB,
    status: firstLoadGzKB &lt;= budgetFirstLoadGzKB ? &#39;PASS&#39; : &#39;OVER_BUDGET&#39;,
  };
});</code></pre>

<div class="out">Host: darwin arm64 | Node v26.8.1
Real zlib.gzipSync audit on generated .next-like static chunk directory

=== BEFORE (barrel bloat + eager heavy imports) (Budget First Load JS &lt;= 150 KB gzip) ===
First Load JS shared by all: 178.8 KB gzip (825.2 KB raw)
Route          |  Route JS (gz) |  First Load (gz) |  First Load (raw) | Status
---------------+----------------+------------------+-------------------+------------
/              |        10.3 KB |         189.1 KB |          870.3 KB | OVER_BUDGET
/rooms         |        77.0 KB |         255.8 KB |         1185.2 KB | OVER_BUDGET
/admin         |        84.3 KB |         263.1 KB |         1215.3 KB | OVER_BUDGET
Top 4 heaviest chunks on disk:
  - page-admin.js               84.3 KB gz (390.1 KB raw)  [BLOAT] admin table + static rich editor
  - shared-barrel-bloat.js      82.2 KB gz (380.1 KB raw)  [BLOAT] barrel index.ts broke tree-shaking
  - page-rooms.js               77.0 KB gz (360.0 KB raw)  [BLOAT] static import of chart + pdf-export on /rooms
  - date-locales-all.js         45.2 KB gz (210.0 KB raw)  [BLOAT] full date library + unused locales

=== AFTER (RSC + direct imports + next/dynamic) (Budget First Load JS &lt;= 150 KB gzip) ===
First Load JS shared by all: 60.5 KB gzip (275.1 KB raw)
Route          |  Route JS (gz) |  First Load (gz) |  First Load (raw) | Status
---------------+----------------+------------------+-------------------+------------
/              |         6.6 KB |          67.1 KB |          303.2 KB | PASS
/rooms         |        14.5 KB |          75.0 KB |          340.2 KB | PASS
/admin         |        21.1 KB |          81.6 KB |          370.2 KB | PASS
Top 4 heaviest chunks on disk:
  - lazy-rich-editor.js         48.0 KB gz (220.1 KB raw)  [LAZY] loaded only when editing
  - lazy-chart-engine.js        45.3 KB gz (210.0 KB raw)  [LAZY] loaded on demand via next/dynamic
  - lazy-pdf-export.js          33.5 KB gz (155.1 KB raw)  [LAZY] loaded only on Export click
  - framework.js                30.4 KB gz (140.1 KB raw)  [shared] React + Next runtime

Result on /rooms: First Load JS dropped 255.8 KB -&gt; 75.0 KB gzip (-70.7%, OVER_BUDGET -&gt; PASS).
Shared First Load JS dropped 178.8 KB -&gt; 60.5 KB gzip (every route benefits immediately).</div>

<p>Hãy nhìn đòn bẩy cực mạnh của việc dọn tầng dùng chung (Shared) trước tiên: chỉ cần gỡ bỏ <code>shared-barrel-bloat.js</code> (<code>82,2 KB gz</code>) và <code>date-locales-all.js</code> (<code>45,2 KB gz</code>), <strong>First Load JS dùng chung</strong> đã rơi từ <code>178,8 KB &rarr; 60,5 KB gzip</code>, kéo ngay cả trang chủ <code>/</code> về dưới ngân sách! Sau đó tách biểu đồ và xuất PDF khỏi <code>/rooms</code> giúp First Load JS trang này giảm <strong>70,7%</strong> (<code>255,8 KB &rarr; 75,0 KB gzip</code>, chuyển thẳng từ <code>OVER_BUDGET &rarr; PASS</code>).</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy &mdash; Chạy <code>du -sh .next/static/chunks</code> sau khi thêm <code>next/dynamic</code> thấy tổng dung lượng thư mục trên đĩa gần như không đổi rồi tưởng &ldquo;tối ưu hỏng rồi&rdquo;!</strong> Hãy nhìn danh sách 4 chunk nặng nhất bản AFTER ở Demo 2: ba tệp nặng nhất trên đĩa vẫn là <code>lazy-rich-editor.js</code>, <code>lazy-chart-engine.js</code> và <code>lazy-pdf-export.js</code>! Chia nhỏ bundle (code splitting) <em>không</em> xoá tính năng khỏi máy chủ &mdash; nó chỉ kéo chúng ra khỏi <strong>First Load JS</strong> để 95% người dùng không bao giờ phải tải hay parse chúng nếu không bấm vào tính năng đó.</p></div>

<h3>3. Thác request API nối tiếp nhau: kẻ nhân bội độ trễ thầm lặng trên mạng 4G</h3>

<p>Kể cả khi gói JS đầu tiên đã gọn gàng còn 75 KB, trang web vẫn có thể quay vòng tròn mỏi mắt nếu dính <strong>thác request (request waterfall)</strong> &mdash; chuỗi lệnh gọi mà request B chưa chịu bắn đi cho tới khi request A trả về, request C chờ B xong, rồi request D lại chờ C.</p>

<p><strong>Liên tưởng đời thường &mdash; đi siêu thị 4 chuyến lẻ thay vì cầm 1 danh sách:</strong> Nhà bạn cách siêu thị 10 phút đi xe và cần mua gạo, trứng, rau, nước mắm. Nếu bạn đi mua đúng bịch gạo rồi phóng xe về nhà cất, xong lại chạy ra mua vỉ trứng rồi về cất, lặp đủ 4 chuyến, bạn đốt trọn <strong>80 phút</strong> chỉ chạy đi chạy lại ngoài đường dù thời gian nhặt từng món trên kệ chỉ tốn 1 phút! Trên sóng 4G di động (mỗi vòng khứ hồi RTT tốn 80&ndash;150 ms), một thác 4 request API nối đuôi nhau bắt người dùng trả trọn <code>4 &times; RTT</code> cho quãng đường truyền mạng trước khi CSDL kịp làm việc có ích.</p>

<p>Trong dự án Next.js + Express, thác request thường ẩn nấp ở đúng ba chỗ kinh điển:</p>
<ol>
  <li><strong>Thác <code>useEffect</code> của Client Component lồng nhau:</strong> <code>&lt;Dashboard&gt;</code> gắn lên DOM, gọi <code>/api/me</code> và hiện vòng xoay; có <code>me.dept</code> xong mới render con <code>&lt;RoomList&gt;</code>, lúc đó con mới bắt đầu gọi <code>/api/rooms</code>; có danh sách phòng xong cháu <code>&lt;BookingPanel&gt;</code> mới gọi <code>/api/bookings</code>.</li>
  <li><strong>Chuỗi <code>await</code> nối tiếp trong Server Component hoặc Express handler:</strong> Viết 4 dòng <code>await</code> độc lập xếp dọc liền nhau thay vì khởi chạy cùng lúc bằng <code>Promise.all()</code>.</li>
  <li><strong>Thác ẩn sau gói JS (JS-discovered waterfall):</strong> Tải xong HTML &rarr; tải xong JS &rarr; parse &amp; hydrate &rarr; lúc đó mới phát hiện ra câu <code>fetch()</code> đầu tiên. Mỗi mili-giây gói JS phình to ở Mục 1 sẽ đẩy nguyên cả bậc thang API phía sau lùi thêm về bên phải!</li>
</ol>

<p>Hãy coi thác request API chính là &ldquo;người anh em ở tầng HTTP&rdquo; của lỗi truy vấn N+1 bạn từng đo ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-3-n-cong-1">Bài 8.3 (Truy vấn N+1)</a> &mdash; chỉ có điều thay vì 0,5 ms trên mạng nội bộ tới PostgreSQL, mỗi bước nhảy ở đây đều bay qua trạm phát sóng 4G!</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Thác 4 bậc</span><span class="lz-t">4 &times; (RTT + API)</span><span class="lz-d"><code>/me</code> (80+18 ms) &rarr; <code>/rooms</code> (80+32 ms) &rarr; <code>/bookings</code> (80+28 ms) &rarr; <code>/notifications</code> (80+24 ms) &approx; <strong>422+ ms</strong> chỉ để chờ dữ liệu!</span></div>
<div class="lz-step"><span class="lz-k">Client Promise.all</span><span class="lz-t">2 bậc, vẫn 4 HTTP req</span><span class="lz-d"><code>/me</code> (80+18 ms) &rarr; 3 lệnh gọi song song (80 + max(32,28,24) ms) &approx; <strong>210 ms</strong>. Giảm gần một nửa độ trễ, nhưng nginx &amp; Express vẫn phải gánh 4&times; request HTTP!</span></div>
<div class="lz-step"><span class="lz-k">Gộp BFF</span><span class="lz-t">1 bậc, server gọi nội bộ</span><span class="lz-d">Trình duyệt gọi đúng <strong>1</strong> request HTTP (1 &times; 80 ms RTT). Server gọi <code>/me</code> rồi quạt 3 truy vấn nội bộ song song trên mạng LAN 0,5 ms và lược bỏ trường thừa &approx; <strong>130 ms</strong>!</span></div>
</div>

<h3>4. Phá thác: song song hoá (Promise.all) hay gộp BFF? Đo thật dưới tải đồng thời (Demo 3)</h3>

<p>Khi mở tab Network của Chrome DevTools thấy hình &ldquo;bậc thang trượt dài sang phải&rdquo; đặc trưng của thác request, bạn có hai vũ khí chủ lực &mdash; chọn cái nào phụ thuộc vào cả độ trễ 4G của khách lẫn áp lực lên backend:</p>

<table>
  <thead>
    <tr>
      <th>Kỹ thuật</th>
      <th>Cơ chế hoạt động</th>
      <th>Độ trễ 4G phía trình duyệt</th>
      <th>Số request HTTP đánh vào nginx/Express</th>
      <th>Hợp nhất khi nào</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Song song hoá (<code>Promise.all</code> / <code>Promise.allSettled</code>)</strong></td>
      <td>Đưa các lệnh fetch độc lập lên cùng cấp để bắn đồng thời (hoặc tách các khối Server Component độc lập bằng <code>&lt;Suspense&gt;</code> như đã học ở <a href="/courses/nextjs/learn?lessonSlug=nextjs-10-4-streaming-suspense">Next.js 10.4</a>).</td>
      <td>Giảm từ tổng các bước xuống còn <strong>max(bước chậm nhất)</strong> trong mỗi tầng phụ thuộc</td>
      <td>Không đổi (vẫn <em>N</em> request HTTP, <em>N</em> lần xác thực token, <em>N</em> lần kiểm tra rate-limit)</td>
      <td>Sửa nhanh khi không sửa được API backend, hoặc chạy bên trong Server Component / BFF trên mạng LAN 0,5 ms</td>
    </tr>
    <tr>
      <td><strong>Gộp request (BFF &mdash; Backend-for-Frontend)</strong></td>
      <td>Tạo một endpoint chuyên cho màn hình (vd <code>GET /api/labflow/dashboard-bff</code>) để server tự gọi song song các nguồn nội bộ rồi trả đúng các trường giao diện cần.</td>
      <td>Rơi xuống đúng <strong>1 vòng RTT 4G duy nhất</strong> + thời gian xử lý song song nội bộ</td>
      <td>Giảm thẳng <strong>N lần</strong> (4 lệnh gọi &rarr; 1 lệnh gọi), kèm giảm mạnh dung lượng JSON</td>
      <td>Các màn hình đông người dùng (Dashboard, Trang chủ, Chi tiết) phục vụ 4G và bảo vệ VPS đơn như <code>cuongthai.com</code></td>
    </tr>
  </tbody>
</table>

<p><strong>Demo 3 &mdash; Đo thật Thác nối tiếp vs Client <code>Promise.all</code> vs Gộp BFF trên 4G và dưới tải đồng thời:</strong> Tệp <code>chay/perf-11-3-bundle/03-api-waterfall-vs-parallel-vs-bff.mjs</code> bật server HTTP thật tại <code>127.0.0.1:19716</code> phục vụ 4 endpoint của Dashboard LabFlow (<code>/api/me</code> 18 ms, <code>/api/rooms</code> 32 ms, <code>/api/bookings</code> 28 ms, <code>/api/notifications</code> 24 ms, kèm các trường siêu dữ liệu thừa giống API thô ngoài đời) cùng 1 endpoint BFF tổng hợp (<code>/api/labflow/dashboard-bff</code>) chạy quạt song song nội bộ bằng <code>Promise.all</code> và cắt gọn JSON. Mỗi lượt HTTP đều chịu giả lập RTT 4G <code>80 ms</code>. Ta đo cả <strong>Phần A</strong> (1 người dùng mở Dashboard) lẫn <strong>Phần B</strong> (mô hình tải đóng: <code>c = 20</code> người dùng đồng thời, 100 lượt mở trang mỗi pha).</p>

<p><em>Đo trên máy soạn (macOS arm64, Node v26.8.1), một lần chạy &mdash; máy bạn sẽ khác.</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-11-3-bundle/03-api-waterfall-vs-parallel-vs-bff.mjs (trích đoạn handler BFF)</span>
if (url.pathname === &#39;/api/labflow/dashboard-bff&#39;) {
  <span class="tok-comment">// Đúng 1 vòng khứ hồi HTTP qua 4G; server gọi song song nội bộ và lược bỏ trường thừa</span>
  const me = await queryMe(userId);
  const [rooms, bookings, notifications] = await Promise.all([
    queryRooms(me.dept),
    queryBookings(me.id),
    queryNotifications(me.id),
  ]);
  const slimPayload = {
    me: { id: me.id, name: me.name, dept: me.dept },
    rooms: rooms.map(({ id, capacity, available }) =&gt; ({ id, capacity, available })),
    bookings: bookings.map(({ id, roomId, slot }) =&gt; ({ id, roomId, slot })),
    unreadCount: notifications.filter((n) =&gt; n.unread).length,
  };
  return sendJson(res, slimPayload);
}</code></pre>

<div class="out">Host: darwin arm64 | Node v26.8.1
Server: http://127.0.0.1:19716 | Simulated 4G RTT = 80ms per HTTP round-trip
Endpoints latency: /me 18ms, /rooms 32ms, /bookings 28ms, /notifications 24ms

--- Part A: Single user on 4G (RTT = 80ms per HTTP call) ---
Architecture                     | HTTP Calls |   Payload |  Total Time
---------------------------------+------------+-----------+------------
1. BEFORE: Sequential Waterfall  |          4 |   16.0 KB |     437.9ms
2. STEP 1: Client Promise.all    |          4 |   16.0 KB |     213.3ms
3. AFTER:  BFF Aggregate API     |          1 |    0.9 KB |     133.3ms

--- Part B: Concurrent load (closed model, c=20 users, 100 page views/phase, 4G RTT=80ms) ---
Architecture                     | HTTP Reqs |  KB/View |  Views/s |      p50 |      p95 |      p99
---------------------------------+-----------+----------+----------+----------+----------+---------
1. BEFORE: Sequential Waterfall  |       400 |     16.0 |     45.6 |    438ms |    441ms |    441ms
2. STEP 1: Client Promise.all    |       400 |     16.0 |     91.7 |    218ms |    223ms |    224ms
3. AFTER:  BFF Aggregate API     |       100 |      0.9 |    147.6 |    135ms |    139ms |    140ms

Waterfall -&gt; Promise.all: p95 dropped 441ms -&gt; 223ms (1.97x faster), HTTP requests unchanged (400 -&gt; 400).
Waterfall -&gt; BFF Aggregate: p95 dropped 441ms -&gt; 139ms (3.16x faster), HTTP requests cut 4x (400 -&gt; 100), payload cut 17.1x (16.0 KB -&gt; 0.9 KB), throughput 3.23x higher.</div>

<p>Nhìn thật kỹ Phần B &mdash; đây là phát hiện đắt giá phân biệt lập trình viên chỉ nhìn trình duyệt với kỹ sư hiệu năng toàn trình:</p>
<ul>
  <li><strong><code>Promise.all</code> ở phía client</strong> kéo <code>p95</code> tải trang giảm gần một nửa (<code>441 ms &rarr; 223 ms</code>, nhanh hơn <strong>1,97 lần</strong>) nhờ cho 3 lệnh gọi chạy chồng lên nhau. <em>Tuy nhiên</em>, tầng nginx + Express phía sau vẫn phải nuốt đủ <strong>400 request HTTP</strong> cho 100 lượt mở trang (4 lần giải mã JWT, 4 lần kiểm tra rate-limit, 4 lần đóng gói JSON đủ <code>16,0 KB</code> thừa trường).</li>
  <li><strong>Gộp BFF</strong> thắng trọn trên <strong>mọi mặt trận cùng lúc</strong>: <code>p95</code> giảm <strong>3,16 lần</strong> (<code>441 ms &rarr; 139 ms</code>), số request HTTP đổ vào server giảm <strong>4 lần</strong> (<code>400 &rarr; 100</code>), kích thước JSON mỗi lượt giảm <strong>17,1 lần</strong> (<code>16,0 KB &rarr; 0,9 KB</code> &mdash; giảm luôn thời gian <code>JSON.parse</code> trên điện thoại!), và thông lượng tăng <strong>3,23 lần</strong> (<code>45,6 &rarr; 147,6 lượt/giây</code>).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy &mdash; Gói cả nhánh chính lẫn nhánh phụ vào <code>Promise.all()</code> trần mà không đặt timeout riêng từng nhánh.</strong> Trong JavaScript, <code>Promise.all()</code> chết theo kiểu &ldquo;một hỏng là hỏng cả chùm&rdquo;: chỉ cần dịch vụ phụ <code>/api/notifications</code> báo lỗi là cả trang Dashboard sập theo dù <code>/api/rooms</code> đã trả đẹp! Tệ hơn, nếu một nhánh phụ bị treo quá 100&ndash;125 giây, Cloudflare sẽ cắt phăng toàn bộ request BFF bằng mã lỗi <code>524</code> (như thực tế vận hành của <code>cuongthai.com</code> và <a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-4-mang-nginx">Bài 10.4</a>). Hãy luôn bọc nhánh không thiết yếu bằng <code>Promise.allSettled()</code> kèm <code>AbortSignal.timeout()</code> ngắn để thông báo chậm thì trả <code>unreadCount: null</code> thay vì làm trắng cả trang.</p></div>

<h3>5. Gom request trùng đang bay (Request Coalescing): chặn bão 30 truy vấn giống hệt nhau (Demo 4)</h3>

<p>Song song hoá và BFF xử lý xong thác request cho <em>một</em> người dùng &mdash; nhưng chuyện gì xảy ra lúc 8:00 sáng ngày mở đăng ký phòng lab khi 30 sinh viên cùng bấm F5 trong cùng một mili-giây, hoặc năm widget độc lập trên cùng trang cùng hỏi lịch phòng công khai? Không có lớp bảo vệ, 30 truy vấn giống hệt nhau lao thẳng vào PostgreSQL cùng lúc, xếp hàng tranh chấp kết nối và đẩy <code>p95</code> tăng vọt.</p>

<p>Vũ khí cực gọn là <strong>gom request trùng đang bay (in-flight request coalescing / deduplication)</strong>: giữ một bảng <code>Map&lt;key, Promise&gt;</code> nhẹ trong RAM. Khi request số 1 bắt đầu chạy truy vấn cho khoá <code>public:schedule:fall</code>, ta lưu <code>Promise</code> đang chờ đó vào <code>Map</code>. Khi các request số 2 tới số 30 tới sau đó 2 ms hỏi đúng khoá ấy lúc request số 1 chưa xong, ta <em>không</em> bắn thêm 29 truy vấn xuống CSDL &mdash; tất cả 29 người <strong>cùng chờ chung đúng một <code>Promise</code> đó</strong>, rồi xoá khoá ngay trong <code>.finally()</code> khi xong! Không hề dùng cache TTL dài hạn (dữ liệu vẫn tươi mới hoàn toàn), nhưng tải CSDL trong cơn sóng đồng thời sụp xuống gần bằng 0.</p>

<p>Đây không phải mẹo chơi cho vui &mdash; chính <strong>Discord</strong> đã công bố dùng cơ chế request coalescing trong tầng dịch vụ dữ liệu viết bằng Rust (<a href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">How Discord Stores Trillions of Messages, 06/03/2023</a>) để hàng nghìn người mở cùng một kênh chat nóng gom thành một truy vấn duy nhất thay vì giã thẳng vào ScyllaDB. Ở phía React/Next.js, hàm <code>React.cache()</code> cũng áp dụng đúng nguyên lý gom trùng này trong phạm vi một lượt render Server Component.</p>

<p><strong>Demo 4 &mdash; Đo thật Request Coalescing dưới 6 đợt sóng đồng thời + kiểm chứng an toàn tách khoá theo người dùng:</strong> Tệp <code>chay/perf-11-3-bundle/04-request-coalescing-load.mjs</code> dựng server HTTP tại <code>127.0.0.1:19717</code> và bắn 6 đợt sóng &times; 30 request đồng thời (<code>180</code> request HTTP/pha) vào một hàm truy vấn CSDL mô phỏng có độ trễ tăng theo hàng đợi tranh chấp (nền <code>25 ms</code> + cộng thêm <code>4 ms</code> cho mỗi truy vấn chồng vượt quá 4). Ta đo <strong>BEFORE</strong> (<code>/api/schedule/raw</code>) đối chiếu <strong>AFTER</strong> (<code>/api/schedule/coalesced</code>), đồng thời chạy kiểm tra bảo mật bắt buộc trên <code>/api/private/bookings</code> để chứng minh tách khoá theo <code>userId</code> không bao giờ trộn dữ liệu riêng tư.</p>

<p><em>Đo trên máy soạn (macOS arm64, Node v26.8.1), một lần chạy &mdash; máy bạn sẽ khác.</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-11-3-bundle/04-request-coalescing-load.mjs (hàm gom request trùng đang bay)</span>
const inflight = new Map();

function coalesce(key, fetcher) {
  if (inflight.has(key)) return inflight.get(key);
  const promise = Promise.resolve()
    .then(fetcher)
    .finally(() =&gt; {
      inflight.delete(key); <span class="tok-comment">// Luôn dọn khoá cả khi thành công LẪN khi lỗi!</span>
    });
  inflight.set(key, promise);
  return promise;
}</code></pre>

<div class="out">Host: darwin arm64 | Node v26.8.1
Server: http://127.0.0.1:19717 | Workload: 6 burst waves x 30 concurrent requests = 180 HTTP requests/phase

Mode                           |  HTTP | DB Calls | Max DB Conc |     RPS |     p50 |     p95 |     p99
-------------------------------+-------+----------+-------------+---------+---------+---------+--------
BEFORE (no coalescing)         |   180 |      180 |          30 |     227 |    74ms |   127ms |   132ms
AFTER  (in-flight coalescing)  |   180 |        6 |           1 |    1061 |    28ms |    29ms |    29ms

Impact: DB calls cut 30.0x (180 -&gt; 6), peak DB concurrency cut 30 -&gt; 1, p95 dropped 127ms -&gt; 29ms (4.44x faster), RPS rose 4.68x.
Private key isolation check: user=cuong got SECRET-CUONG, user=minh got SECRET-MINH -&gt; SAFE (no cross-user leak)</div>

<p>Hãy đọc con số vừa chạy ra: cùng <code>180</code> request HTTP đổ tới, số lần chạm CSDL giảm đúng <strong>30,0 lần</strong> (<code>180 &rarr; 6</code>, mỗi đợt sóng chỉ đúng 1 truy vấn!), đỉnh truy vấn CSDL đồng thời tụt từ <code>30 &rarr; 1</code>, <code>p95</code> rơi <strong>4,44 lần</strong> (<code>127 ms &rarr; 29 ms</code>), còn thông lượng tăng <strong>4,68 lần</strong> (<code>227 &rarr; 1.061 RPS</code>) &mdash; chỉ bằng <strong>10 dòng JavaScript thuần</strong> mà không hề phải chấp nhận dữ liệu cũ từ cache!</p>

<h3>6. &ldquo;Nếu&hellip; thì sao?&rdquo;, sự cố thật và góc nhìn kẻ xấu</h3>

<h4>&ldquo;Nếu&hellip; thì sao?&rdquo; &mdash; ba tình huống kiến trúc hay làm dev sập bẫy</h4>
<ol>
  <li><strong>Nếu bạn bọc <em>mọi</em> component bằng <code>next/dynamic</code> để ép First Load JS xuống thấp nhất có thể?</strong> Bạn vô tình tạo ra một <strong>thác tải chunk JavaScript</strong>! Trình duyệt tải xong chunk A, chạy xong mới biết cần chunk B cho phần nằm ngay màn hình đầu, lại mất thêm 1 vòng RTT 4G 80&ndash;150 ms, rồi mới phát hiện chunk C. Chỉ tách lười những thứ nằm <em>dưới màn hình đầu</em> hoặc <em>chỉ mở khi người dùng bấm</em> (tab phụ, modal, xuất PDF, trình soạn thảo quản trị).</li>
  <li><strong>Nếu bạn gộp cả dữ liệu công khai (<code>rooms</code>) và dữ liệu riêng tư (<code>me</code>, <code>bookings</code>) vào cùng một endpoint BFF &mdash; chuyện gì xảy ra với cache CDN?</strong> Ngay khoảnh khắc một trường cá nhân lọt vào JSON trả về, bạn <em>bắt buộc</em> phải gắn <code>Cache-Control: private, no-store</code> cho cả gói tin, vứt bỏ toàn bộ lợi thế cache biên của Cloudflare (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-3-cdn">Bài 9.3</a>)! Với trang đông khách, hãy tách danh mục công khai ra endpoint cache biên được (hoặc Server Component tĩnh) và chỉ gộp các phần cá nhân hoá vào BFF riêng tư.</li>
  <li><strong>Nếu <code>Promise</code> bên trong <code>coalesce()</code> bị lỗi tạm thời (reject) &mdash; các request sau có bị kẹt mãi lỗi đó không?</strong> Chỉ khi bạn quên <code>.finally(() =&gt; inflight.delete(key))</code>! Đặt bước dọn khoá trong <code>.finally()</code> đảm bảo dù thành công hay thất bại khoá đều được gỡ ngay để đợt request tiếp theo thử lại sạch sẽ. (Và nhớ đừng sửa trực tiếp/mutate object trả về nếu nhiều handler dùng chung kết quả.)</li>
</ol>

<h4>Sự cố &amp; dẫn chứng thật có nguồn</h4>
<ul>
  <li><strong>Discord (06/03/2023)</strong> (<a href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">blog kỹ thuật chính thức</a>): Trong đợt nâng cấp lưu trữ hàng nghìn tỷ tin nhắn (chuyển từ 177 nút Cassandra sang 72 nút ScyllaDB vào 5/2022), Discord viết tầng &ldquo;data services&rdquo; bằng Rust tích hợp <strong>request coalescing</strong> để các lượt đọc trùng cùng một kênh chat gom thành một truy vấn duy nhất, góp phần kéo <code>p99</code> đọc tin cũ từ <code>40&ndash;125 ms</code> xuống <code>15 ms</code>.</li>
  <li><strong>HealthCare.gov (01/10/2013):</strong> Giao diện client nặng nề đi kèm các luồng gọi API dày đặc nối tiếp nhau góp phần đẩy hệ thống vào tình trạng quá tải nghiêm trọng ngay ngày mở cửa &mdash; lời nhắc rằng gánh nặng frontend và khuếch đại request xuống backend luôn cộng hưởng để đánh sập hệ thống.</li>
  <li><strong>Thực tế vận hành trên <code>cuongthai.com</code>:</strong> Hai giới hạn vật lý của VPS 6 GB RAM sau Cloudflare nối trực tiếp vào bài học hôm nay: (1) build Next.js nặng từng gây chết OOM (<code>exit 137</code>) và cache build phình 7,6 GB đầy đĩa, nên dọn gói thừa lợi cả lúc build lẫn lúc khách tải trang; (2) Cloudflare cắt mọi request vượt ~100&ndash;125 giây bằng lỗi <code>524</code>, nên mọi BFF gộp nhiều nhánh đều bắt buộc có timeout riêng từng nhánh và hạ cấp êm.</li>
</ul>

<h4>Góc kẻ xấu (bảo mật &amp; lạm dụng) và cách phòng vệ</h4>
<ul>
  <li><strong>Lộ khoá bí mật và đường dẫn quản trị trong Client Bundle:</strong> Bất cứ thứ gì bị kéo vào cây <code>&#39;use client&#39;</code> hoặc đặt biến môi trường có tiền tố <code>NEXT_PUBLIC_</code> đều được đóng gói gửi thẳng xuống trình duyệt mọi khách ghé thăm. Kẻ tấn công thường chạy tool quét tự động các tệp <code>/_next/static/chunks/*.js</code> để săn API key lộ, URL webhook nội bộ hoặc endpoint quản trị ẩn. <em>Cách phòng:</em> Tuyệt đối không gắn <code>NEXT_PUBLIC_</code> cho bí mật; thêm <code>import &#39;server-only&#39;</code> ở các module phía server để Next.js báo lỗi build ngay nếu lỡ bị client import nhầm; và kiểm tra bundle định kỳ (<a href="/courses/web-security">Web Security</a>).</li>
  <li><strong>Lộ dữ liệu chéo người dùng khi Request Coalescing quên <code>userId</code>:</strong> Nếu lập trình viên viết <code>coalesce(&#39;my-bookings&#39;, () =&gt; fetchUserBookings(req.userId))</code> mà quên ghép <code>req.userId</code> vào khoá, hai sinh viên bấm tải lại trong cùng khung 15 ms sẽ nhận <em>nhầm đơn đặt phòng riêng tư của nhau</em>! <em>Cách phòng:</em> Áp quy ước đặt tên khoá bắt buộc (<code>public:&lt;tài-nguyên&gt;</code> tách hẳn <code>private:&lt;userId&gt;:&lt;tài-nguyên&gt;</code>) và viết bài test đồng thời kiểm tra rò rỉ đúng như đoạn kiểm trong Demo 4.</li>
  <li><strong>Tấn công khuếch đại (Amplification DoS) vào endpoint BFF:</strong> Một endpoint BFF quạt ra 6 truy vấn nặng phía sau cho phép kẻ xấu nhân 6 lần sát thương lên CSDL trên mỗi request HTTP gửi tới. <em>Cách phòng:</em> Giới hạn tốc độ (rate limit) theo IP/user ở Cloudflare và nginx, khoá chặt giới hạn phân trang, và bọc các nhánh đọc công khai bằng request coalescing + cache Redis TTL ngắn (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-2-neu-da-hoc-redis">Bài 9.2</a>).</li>
</ul>

<h3>Ở công ty làm thế nào</h3>

<p>Các đội kỹ thuật chuyên nghiệp không chờ khách phàn nàn lag mới mở bundle analyzer hay tab Network ra soi. Họ gắn sẵn bốn chốt kiểm vào quy trình hằng ngày:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">So chênh lệch First Load JS trên từng Pull Request</div><div class="lz-nsub">Mỗi PR đều tự in bảng tăng/giảm First Load JS từng route (tương tự Demo 2) và chặn merge nếu vượt ngân sách KB hoặc kéo thư viện server lọt vào client (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-4-lighthouse-ci">Bài 11.4</a>).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Luật ESLint &amp; review chống bẫy barrel và <code>&#39;use client&#39;</code> quá cao</div><div class="lz-nsub">Giữ <code>&#39;use client&#39;</code> ở đúng các component lá có tương tác, cấm re-export bừa bãi từ tệp barrel <code>index.ts</code> của module nặng, và gắn <code>server-only</code> cho mã chứa CSDL/bí mật.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Soi thác request bằng DevTools Slow-4G + trace <code>Server-Timing</code></div><div class="lz-nsub">Trước khi duyệt màn hình mới, dev mở mạng Slow-4G xem biểu đồ thác Network và trace phân tán để chắc chắn các API thiết yếu chạy song song hoặc đi qua BFF gọn thay vì nối đuôi 3&ndash;5 bậc.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Thiết kế BFF chịu lỗi + gom request trùng cho điểm nóng</div><div class="lz-nsub">Tách rõ endpoint công khai cache được ở CDN với BFF riêng tư mỏng nhẹ, bọc <code>Promise.allSettled()</code> + timeout từng nhánh, và bật in-flight coalescing cho các lượt đọc nóng trước giờ cao điểm.</div></div></div>
</div>

<h3>Phỏng vấn viên sẽ hỏi</h3>

<ol>
  <li><strong>[Intern / Fresher] Vì sao một gói JavaScript 200 KB lại làm chậm web hơn rất nhiều so với một tấm ảnh WebP 200 KB?</strong>
    <ul>
      <li><em>Trả lời mẫu ngắn:</em> Trên đường mạng, cả hai tốn đúng một thời gian tải như nhau. Sự khác biệt nằm ở chặng <em>sau khi tải xong</em>: ảnh WebP được giải mã trên luồng phụ không cản trở thao tác, còn 200 KB JS nén gzip bung thành hơn 1 MB văn bản mã nguồn mà V8 phải parse, biên dịch và chạy/hydrate ngay trên <strong>luồng chính duy nhất</strong> &mdash; làm đơ cú bấm và đánh thẳng vào INP lẫn LCP (như Demo 1 đo thật: <code>186 ms</code> chặn luồng chính di động so với <code>0 ms</code> của ảnh cùng cỡ).</li>
      <li><em>Hỏi đào sâu &ldquo;Vì sao?&rdquo;:</em> Tại sao kích thước chưa nén (raw KB) vẫn quan trọng dù HTTP đã bật gzip/Brotli? (Vì gzip chỉ giảm số byte bay qua mạng; về tới máy người dùng, trình duyệt vẫn phải giải nén toàn bộ mã nguồn thì V8 mới parse và compile được.)</li>
      <li><em>Lỗi trả lời hay gặp:</em> Nói &ldquo;file JS tải qua mạng chậm hơn file ảnh&rdquo; &mdash; sai bản chất, vì byte trên dây mạng đi nhanh như nhau; cái giá chênh lệch nằm ở giải nén, parse, compile và chạy trên luồng chính.</li>
    </ul>
  </li>
  <li><strong>[Junior, 1&ndash;2 năm] Nếu First Load JS của một route Next.js bỗng tăng vọt 120 KB, bạn tìm nguyên nhân và sửa như thế nào?</strong>
    <ul>
      <li><em>Trả lời mẫu ngắn:</em> Đọc bảng <code>next build</code> trước để xem 120 KB đó tăng ở <strong>Shared First Load JS</strong> (dính mọi route) hay chỉ ở chunk của route đó, rồi chạy <code>ANALYZE=true next build</code> với <code>@next/bundle-analyzer</code> xem bản đồ treemap chỉ đích danh gói nặng nhất. Các cách sửa chính: đẩy <code>&#39;use client&#39;</code> xuống component lá, bỏ import qua barrel <code>index.ts</code> (hoặc bật <code>optimizePackageImports</code>), thay thư viện ngày giờ nặng bằng <code>Intl</code> gốc, và tách biểu đồ/PDF/editor bằng <code>next/dynamic</code>.</li>
      <li><em>Hỏi đào sâu &ldquo;Vì sao?&rdquo;:</em> Tại sao đặt một component biểu đồ trong tệp barrel <code>components/index.ts</code> lại làm phình các trang không hề vẽ biểu đồ? (Vì re-export hàng loạt qua barrel dễ làm vô hiệu hoá tree-shaking khi có side-effect hoặc đồ thị phụ thuộc phức tạp, ép bundler kéo cả biểu đồ vào chunk dùng chung.)</li>
      <li><em>Lỗi trả lời hay gặp:</em> Chưa đo đã vội bọc <code>next/dynamic</code> cho mấy component nhỏ nằm ngay màn hình đầu, tạo ra thác tải chunk và làm LCP tệ hơn.</li>
    </ul>
  </li>
  <li><strong>[Mid, 2&ndash;3 năm] Một màn hình Dashboard di động đang gọi nối tiếp 4 API (<code>/me</code> &rarr; <code>/rooms</code> &rarr; <code>/bookings</code> &rarr; <code>/notifications</code>). Hãy so sánh việc sửa bằng <code>Promise.all</code> ở client với việc tạo endpoint BFF tổng hợp.</strong>
    <ul>
      <li><em>Trả lời mẫu ngắn:</em> <code>Promise.all</code> ở client cho các lệnh gọi độc lập chạy song song giúp giảm độ trễ gần một nửa, nhưng điện thoại vẫn tốn 1&ndash;2 vòng RTT và gửi tới <strong>4 request HTTP riêng lẻ</strong> (4 lần xác thực middleware, 4 lần qua proxy, trả đầy JSON thừa trường). Một <strong>endpoint BFF tổng hợp</strong> gộp phía trình duyệt thành đúng <strong>1 request HTTP</strong> (1 RTT 4G), quạt song song nội bộ trên mạng LAN chưa tới 1 ms, lọc gọn trường JSON và giảm 4&times; lưu lượng HTTP cho nginx/Express (Demo 3: <code>p95</code> giảm 3,16&times;, payload nhỏ đi 17,1&times;). Bên trong BFF nên dùng <code>Promise.allSettled()</code> + timeout từng nhánh để nhánh phụ lỗi không kéo sập cả trang.</li>
      <li><em>Hỏi đào sâu &ldquo;Vì sao?&rdquo;:</em> Khi nào <em>không</em> nên gộp hai API vào chung một BFF? (Khi một API là dữ liệu công khai cache được ở CDN còn API kia là dữ liệu riêng tư theo user, hoặc khi một khối phụ quá chậm sẽ ghìm cả response &mdash; lúc đó nên tách luồng bằng <code>&lt;Suspense&gt;</code> streaming.)</li>
      <li><em>Lỗi trả lời hay gặp:</em> Bảo &ldquo;dùng <code>Promise.all</code> ở client giúp giảm 4 lần tải cho server&rdquo; &mdash; ngược lại, tổng số request HTTP giữ nguyên mà độ đồng thời tức thời đánh vào server còn <em>tăng</em> lên!</li>
    </ul>
  </li>
  <li><strong>[Senior / SRE, 3+ năm] Vào giờ cao điểm flash sale hoặc mở đăng ký môn, 500 request đồng thời đánh vào cùng một endpoint nóng chưa cache. Hãy giải thích request coalescing, các rủi ro chết người của nó, và điểm khác với cache Redis.</strong>
    <ul>
      <li><em>Trả lời mẫu ngắn:</em> In-flight request coalescing gom các request giống hệt nhau <em>đang bay cùng lúc</em> về chung một <code>Promise</code> duy nhất qua bảng <code>Map</code> trong RAM (giống tầng data services của Discord), ép 500 truy vấn CSDL đồng thời xuống còn 1 trên mỗi instance mà <strong>không bị dữ liệu cũ</strong> (Demo 4 cắt số lượt gọi DB 30&times;, hạ <code>p95</code> 4,44&times;). Khác với cache Redis là nó không giữ dữ liệu sau khi request xong nên bổ trợ chứ không thay thế cache TTL. Ba rủi ro cần chặn: quên xoá khoá trong <code>.finally()</code> (treo mãi lỗi cho các lượt sau), quên đưa <code>userId</code> vào khoá cho dữ liệu riêng tư (lộ dữ liệu chéo người dùng), và chỉnh sửa trực tiếp object kết quả dùng chung.</li>
      <li><em>Hỏi đào sâu &ldquo;Vì sao?&rdquo;:</em> Nếu backend chạy 10 bản sao Node.js sau load balancer thì sao? (Gom trong RAM mỗi tiến trình giảm 500 truy vấn xuống tối đa 10 &mdash; mỗi bản sao 1 truy vấn; muốn gom xuyên máy chủ thì cần định tuyến nhất quán theo khoá như Discord hoặc khoá đơn luồng trên Redis như ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-2-neu-da-hoc-redis">Bài 9.2</a>.)</li>
      <li><em>Lỗi trả lời hay gặp:</em> Lưu luôn kết quả trong <code>Map</code> mà không xoá trong <code>.finally()</code>, vô tình biến hàm gom trùng thành rò rỉ bộ nhớ vô hạn và trả dữ liệu cũ vĩnh viễn.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li>Chạy Demo 1 (<code>node chay/perf-11-3-bundle/01-js-vs-image-real-cost.mjs</code>). Ghi lại <code>Raw KB</code>, <code>Wire KB</code>, <code>MainThread 4x</code> và <code>Total 4G</code> của cả 3 dòng. Thử tăng tạm tham số <code>moduleCount</code> của <code>beforeCode</code> từ <code>2200</code> lên <code>4400</code> (mô phỏng nhét thêm một bộ biểu đồ + markdown chưa tách) rồi chạy lại &mdash; quan sát <code>MainThread 4x</code> vượt thẳng qua ngưỡng đỏ <code>200 ms</code> của INP ngay ở bước mở trang. (Nhớ trả về <code>2200</code> sau khi thử.)</li>
  <li>Chạy Demo 2 (<code>node chay/perf-11-3-bundle/02-bundle-analyzer-audit.mjs</code>). Xác nhận cả 3 route trượt <code>OVER_BUDGET</code> ở BEFORE và đạt <code>PASS</code> ở AFTER. Tiếp theo, siết <code>BUDGET_GZ_KB</code> từ <code>150</code> xuống <code>75</code> rồi chạy lại &mdash; xem route nào (<code>/admin</code>) rớt đầu tiên và chỉ ra chunk nào trong <code>afterManifest</code> cần gọt hoặc tách lười tiếp để đạt chuẩn.</li>
  <li>Chạy Demo 3 (<code>node chay/perf-11-3-bundle/03-api-waterfall-vs-parallel-vs-bff.mjs</code>). Kiểm chứng <code>p95</code> giảm 3,16 lần và số request HTTP giảm 4 lần từ Waterfall sang BFF. Sau đó mô phỏng sóng 4G ký túc xá giờ cao điểm bằng cách tăng <code>MOBILE_RTT_MS</code> từ <code>80</code> lên <code>180</code> rồi chạy lại &mdash; quan sát khoảng cách giữa Waterfall (4 RTT) và BFF (1 RTT) giãn rộng ra khủng khiếp thế nào.</li>
  <li>Chạy Demo 4 (<code>node chay/perf-11-3-bundle/04-request-coalescing-load.mjs</code>). Xác nhận <code>DB Calls</code> tụt từ <code>180 &rarr; 6</code> và dòng kiểm tra tách khoá riêng tư in <code>SAFE</code>. Sau đó làm bài thử bảo mật 10 giây: trong handler <code>/api/private/bookings</code>, xoá tạm đoạn <code>:&#36;{userId}</code> khỏi khoá coalesce (chỉ để <code>&#39;private:bookings&#39;</code>) rồi chạy lại &mdash; nhìn script bắt quả tang ngay lỗi <code>LEAK!</code> khi hai sinh viên gọi cùng lúc! Nhớ khôi phục lại <code>private:bookings:&#36;{userId}</code> ngay sau đó.</li>
</ol>
<p><strong>Đạt khi:</strong> Cả 4 script thoát mã <code>0</code> trên máy bạn, bạn quan sát được <code>MainThread 4x &gt; 200 ms</code> ở mốc <code>4400</code> module trong Demo 1, chỉ ra được route vượt ngân sách ở ngưỡng <code>75 KB</code> trong Demo 2, đo được khoảng cách Waterfall vs BFF nới rộng khi <code>MOBILE_RTT_MS = 180</code> ở Demo 3, và tự tái hiện rồi sửa xong lỗi <code>LEAK!</code> rò dữ liệu chéo người dùng ở Demo 4.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">First Load JS (JS tải lần đầu)</span><span class="v">Tổng lượng JS phía trình duyệt (chunk dùng chung + chunk riêng của route) mà trình duyệt buộc phải tải, parse và chạy để mở một trang Next.js lần đầu.</span></div>
<div class="kv"><span class="k">Tree-shaking (Rung cây bỏ mã thừa)</span><span class="v">Kỹ thuật của bundler loại bỏ các hàm/module không dùng tới khỏi bundle cuối; rất dễ bị vô hiệu hoá bởi tệp barrel khổng lồ hoặc module có tác dụng phụ.</span></div>
<div class="kv"><span class="k">Barrel file (Tệp gom xuất <code>index.ts</code>)</span><span class="v">Tệp trung gian re-export hàng chục module qua một chỗ; chỉ import một nút nhỏ từ đây có thể kéo theo cả thư viện nặng vào shared chunk.</span></div>
<div class="kv"><span class="k">Code splitting / <code>next/dynamic</code> (Chia nhỏ gói &amp; tải lười)</span><span class="v">Tách tính năng nặng ít dùng (biểu đồ, xuất PDF, trình soạn thảo) sang chunk riêng để chỉ tải khi người dùng bấm, không chặn mở trang đầu.</span></div>
<div class="kv"><span class="k">Request waterfall (Thác request nối tiếp)</span><span class="v">Chuỗi request mà lệnh sau phải chờ lệnh trước trả về mới bắt đầu gửi, nhân bội số vòng RTT mạng di động và kéo dài thời gian chờ dữ liệu.</span></div>
<div class="kv"><span class="k">BFF &mdash; Backend-for-Frontend (Tầng tổng hợp cho giao diện)</span><span class="v">Endpoint thiết kế riêng cho màn hình giúp gom nhiều lượt gọi client thành 1 request HTTP, quạt song song nội bộ trên LAN và lọc gọn JSON.</span></div>
<div class="kv"><span class="k">Request coalescing (Gom request trùng đang bay)</span><span class="v">Cho nhiều request đồng thời hỏi cùng một khoá dùng chung đúng một <code>Promise</code> đang chạy, cắt giảm mạnh truy vấn CSDL lúc cao điểm mà dữ liệu vẫn tươi.</span></div>
<div class="kv"><span class="k"><code>@next/bundle-analyzer</code> (Trình phân tích bundle Next.js)</span><span class="v">Plugin chính thức vẽ bản đồ ô vuông (treemap) kích thước từng gói trong bundle client/server giúp chỉ mặt thủ phạm làm phình JS.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>JavaScript là tài nguyên đắt nhất tính trên từng byte:</strong> Khác với ảnh giải mã trên luồng phụ, JS bung gấp 6&ndash;8 lần và ăn trọn thời gian parse, compile, hydrate của luồng chính V8 (Demo 1: <code>165,9 KB</code> JS truyền mạng đốt <code>186,0 ms</code> luồng chính di động so với <code>0,0 ms</code> của ảnh WebP cùng cỡ; chia nhỏ gói giúp giảm thời gian chặn luồng chính <strong>10,25 lần</strong>).</li>
  <li><strong>Đặt ngân sách theo <em>First Load JS</em>, không nhìn tổng dung lượng thư mục trên đĩa:</strong> Giữ layout ở Server Component, đẩy <code>&#39;use client&#39;</code> xuống lá, dẹp bẫy barrel và tách tính năng ít dùng bằng <code>next/dynamic</code> (Demo 2 hạ First Load JS trang <code>/rooms</code> tới <strong>70,7%</strong>, từ <code>255,8 KB &rarr; 75,0 KB gzip</code>).</li>
  <li><strong>Thác request nối tiếp nhân bội RTT sóng 4G:</strong> Mỗi lệnh <code>useEffect</code> lồng nhau hay <code>await</code> nối đuôi đều cộng thêm trọn một vòng khứ hồi di động; hãy song song hoá các nhánh độc lập bằng <code>Promise.all()</code> / <code>&lt;Suspense&gt;</code> hoặc gộp ở server.</li>
  <li><strong>Gộp BFF vượt trội <code>Promise.all</code> phía client khi có tải thật:</strong> Trong Demo 3, <code>Promise.all</code> ở client hạ <code>p95</code> <strong>1,97 lần</strong> nhưng không giảm request HTTP vào server, còn BFF gọn hạ <code>p95</code> <strong>3,16 lần</strong>, cắt <strong>4 lần</strong> số request HTTP, thu nhỏ payload <strong>17,1 lần</strong> và tăng thông lượng <strong>3,23 lần</strong>.</li>
  <li><strong>Dùng request coalescing dập sóng truy vấn trùng &mdash; và luôn tách khoá riêng tư theo <code>userId</code>:</strong> Demo 4 cắt số lượt gọi DB <strong>30,0 lần</strong> (<code>180 &rarr; 6</code>) và hạ <code>p95</code> <strong>4,44 lần</strong>; nhớ luôn dọn khoá trong <code>.finally()</code> và gắn <code>userId</code> vào khoá dữ liệu cá nhân để tránh lộ dữ liệu chéo.</li>
  <li>Ở bài tiếp theo <a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-4-lighthouse-ci">Bài 11.4 (Ngân sách hiệu năng và Lighthouse CI)</a>, bạn sẽ biến các ngưỡng KB bundle và Core Web Vitals này thành chốt chặn tự động trên mỗi Pull Request để gói JS béo và thác request không bao giờ lén quay lại production.</li>
</ul>

<a class="link-card" href="https://web.dev/articles/vitals" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">web.dev &mdash; Core Web Vitals (Tác động của JavaScript lên LCP &amp; INP)</span><span class="lc-sub">Tài liệu chính thức của Google giải thích cách mã JavaScript nặng và thác tải tài nguyên kéo tụt INP và LCP.</span></span>
</a>
<a class="link-card" href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">
  <span class="lc-ico">💬</span>
  <span class="lc-body"><span class="lc-title">Discord Engineering &mdash; How Discord Stores Trillions of Messages (2023)</span><span class="lc-sub">Nghiên cứu tình huống production thật về request coalescing trong dịch vụ dữ liệu Rust giúp gom lượt đọc trùng và kéo p99 xuống 15 ms.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs &mdash; HTTP (Nén gzip/Brotli, Cache-Control &amp; vòng RTT)</span><span class="lc-sub">Tham chiếu chính thức về nén truyền mạng, header Cache-Control private/public trên endpoint BFF và chi phí khứ hồi HTTP.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Node.js API (vm, zlib, http, perf_hooks)</span><span class="lc-sub">Tài liệu các module dựng sẵn của Node.js dùng trong cả bốn demo đo V8, kiểm kê chunk gzip, BFF và request coalescing của bài.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Sách Google SRE &mdash; Monitoring Distributed Systems</span><span class="lc-sub">Giải thích vì sao độ trễ đuôi (p95/p99) bị khuếch đại qua các lời gọi quạt nhánh và vì sao timeout từng nhánh cùng gom trùng bảo vệ backend.</span></span>
</a>
</div>
`,
    },
    {
      title: "11.4 — Performance budgets and Lighthouse CI|||11.4 — Ngân sách hiệu năng và Lighthouse CI",
      slug: "perf-11-4-lighthouse-ci",
      type: "LESSON",
      isFreePreview: true,
      description: "Thiết kế ngân sách hiệu năng theo KB và chỉ số, chạy Lighthouse CI tự động trên mỗi PR, triệt nhiễu bằng trung vị nhiều lượt và chặn PR làm chậm trang bằng ngân sách bánh cóc.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 11 &middot; Lesson 11.4 &middot; Frontend performance essentials</span>
<h2>Optimizing once is a sprint; keeping pages fast forever requires a toll gate: Performance Budgets and Lighthouse CI</h2>
<p class="lead">Across <a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-1-cwv">Lessons 11.1</a> through <a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-3-bundle">11.3</a> you learned what Core Web Vitals measure, why unthrottled laptop scores lie, and how oversized JavaScript bundles and request waterfalls stall mobile browsers. Yet every production web team discovers the same painful pattern within three months: you spend a full week trimming 180 KB of JS and getting LCP below 2.0 seconds, then six Pull Requests later someone installs a date library with all locales, uploads an uncompressed 440 KB PNG banner, and your page quietly regresses back to 5 seconds. In this lesson you will design deterministic <strong>performance budgets</strong> (by KB, request count, and timing metrics), wire <strong>Lighthouse CI</strong> onto every Pull Request, defeat shared-runner noise by taking the <strong>median across multiple runs</strong>, and roll out PR-blocking gates with <strong>ratchet budgets</strong> and <strong>CODEOWNERS</strong> protection without paralyzing your team.</p>

<h3>1. Performance budgets by KB and by metric: why deterministic byte caps pair with timing gates (Demo 1)</h3>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/react/learn?lessonSlug=rx-14-3-build-deploy">React 14.3 &mdash; Build and deploy: bundle budgets and CI/CD</a>, <a href="/courses/nextjs/learn?lessonSlug=nextjs-18-3-it-javascript">Next.js 18.3 &mdash; Shipping less JavaScript</a>, and <a href="/courses/nextjs/learn?lessonSlug=nextjs-18-5-do-trung-thuc">Next.js 18.5 &mdash; Measuring honestly</a>: those lessons introduce frontend bundle trimming and basic build-size checks. Here we do <strong>not</strong> repeat React/Next.js syntax &mdash; we focus on the <strong>performance-engineering system</strong>: separating zero-noise byte budgets from noisy timing budgets, configuring Lighthouse CI assertions, handling shared-runner variance statistically, and governing PR-blocking rules in real teams.</p></div>

<p>Automated SEO audits inside CI pipelines will be covered in depth in <a href="/courses/seo-analytics">SEO &amp; Analytics</a> (<a href="/courses/seo-analytics/learn?lessonSlug=seo-10-1-kiem-tra-tu-dong">Lesson 10.1 &mdash; Automated SEO checks in CI</a>).</p>

<p><strong>Everyday analogy &mdash; airport luggage scale plus boarding deadline:</strong> Think of boarding an international flight with two strict rules. Rule 1 is the <strong>luggage scale</strong>: carry-on &le; 7 kg, checked bag &le; 23 kg, maximum 2 bags. Put the same suitcase on the scale ten times and it reads the exact same weight every single time &mdash; zero argument, zero weather noise. That is a <strong>byte &amp; resource-count budget</strong> (<code>JS gzip &le; 180 KB</code>, <code>images &le; 200 KB</code>, <code>requests &le; 8</code>). Rule 2 is the <strong>boarding-gate deadline</strong>: you must reach the gate in &le; 25 minutes. Even with a light backpack, a crowded security line can swing that time from 14 minutes to 27 minutes. That is a <strong>milestone timing budget</strong> (<code>LCP &le; 2,500 ms</code>, <code>TBT &le; 200 ms</code>). A smart airline enforces the exact scale first because heavy bags inevitably slow down boarding &mdash; and tracks the clock across multiple checkpoints rather than panicking over one noisy minute.</p>

<p>Just like an SLO turns vague &ldquo;API should be fast&rdquo; wishes into concrete pass/fail thresholds (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-4-tieu-chi">Lesson 2.4</a>), a <strong>performance budget</strong> is a hard numerical ceiling written into version control <em>before</em> code merges. Every team balances four distinct tiers of budgets:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tier 1 &middot; Byte / Transfer Size (0% noise)</span><span class="lz-v">Caps compressed wire bytes per resource type (<code>resource-summary:script:size</code>, <code>:image:size</code>, <code>:total:size</code>). <strong>100% deterministic</strong> across identical builds &mdash; ideal for hard <code>error</code> gates that block merges.</span></div>
<div class="lz-layer"><span class="lz-k">Tier 2 &middot; Resource Count (0% noise)</span><span class="lz-v">Caps total HTTP requests or third-party scripts (<code>resource-summary:total:count</code>, <code>:third-party:count</code>). Immediately catches accidental tracking widgets, unbundled icon storms, or font proliferation.</span></div>
<div class="lz-layer"><span class="lz-k">Tier 3 &middot; Milestone Metrics (Low&ndash;Med noise)</span><span class="lz-v">Caps user-perceived vitals: <code>largest-contentful-paint</code> (&le; 2,500 ms), <code>cumulative-layout-shift</code> (&le; 0.1), <code>total-blocking-time</code> (&le; 200 ms), <code>server-response-time</code>. Requires <strong>multi-run median</strong> on CI runners to stay trustworthy.</span></div>
<div class="lz-layer"><span class="lz-k">Tier 4 &middot; Composite Score (Noisiest)</span><span class="lz-v">Lighthouse Performance score (<code>categories:performance</code>): the Lighthouse UI displays <strong>0&ndash;100</strong>, but JSON values and <code>minScore</code> in <code>lighthouserc.json</code> use a <strong>0.00&ndash;1.00</strong> scale (<code>0.85</code> = 85 points &mdash; writing <code>85</code> makes CI fail every run). Weighted formula combining 5 metrics; sensitive to runner CPU jitter and Lighthouse version upgrades. Best kept as <code>warn</code> or backed by generous headroom.</span></div>
</div>

<table>
  <thead>
    <tr>
      <th>Budget type</th>
      <th>Lighthouse CI assertion ID</th>
      <th>Unit</th>
      <th>Noise on shared CI</th>
      <th>Recommended level</th>
      <th>What regression it catches</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>JS transfer size</strong></td>
      <td><code>resource-summary:script:size</code></td>
      <td>Bytes (gzip/br wire)</td>
      <td><strong>0% (deterministic)</strong></td>
      <td><code>error</code> (hard block)</td>
      <td>Importing full <code>moment.js</code>, heavy chart/editor libs, broken tree-shaking</td>
    </tr>
    <tr>
      <td><strong>Image transfer size</strong></td>
      <td><code>resource-summary:image:size</code></td>
      <td>Bytes</td>
      <td><strong>0% (deterministic)</strong></td>
      <td><code>error</code> (hard block)</td>
      <td>Raw 500 KB PNG/JPEG banners uploaded without WebP/AVIF or resizing</td>
    </tr>
    <tr>
      <td><strong>Third-party count</strong></td>
      <td><code>resource-summary:third-party:count</code></td>
      <td>Request count</td>
      <td><strong>0% (deterministic)</strong></td>
      <td><code>error</code> or <code>warn</code></td>
      <td>Marketing tags, chat widgets, or A/B scripts silently added to layout</td>
    </tr>
    <tr>
      <td><strong>Layout stability</strong></td>
      <td><code>cumulative-layout-shift</code></td>
      <td>Unitless score</td>
      <td>Very low</td>
      <td><code>error</code> (<code>&le; 0.1</code>)</td>
      <td>Images missing <code>width</code>/<code>height</code>, late banners pushing buttons down</td>
    </tr>
    <tr>
      <td><strong>Loading speed</strong></td>
      <td><code>largest-contentful-paint</code></td>
      <td>Milliseconds</td>
      <td>Medium (use median)</td>
      <td><code>error</code> (with headroom)</td>
      <td>Hero image hidden behind JS waterfall, slow SSR TTFB, render-blocking CSS</td>
    </tr>
    <tr>
      <td><strong>Main-thread blocking</strong></td>
      <td><code>total-blocking-time</code></td>
      <td>Milliseconds</td>
      <td>Medium&ndash;High (CPU-bound)</td>
      <td><code>warn</code> or padded <code>error</code></td>
      <td>Heavy hydration, huge <code>JSON.parse</code>, synchronous loops blocking clicks</td>
    </tr>
    <tr>
      <td><strong>Overall score</strong></td>
      <td><code>categories:performance</code></td>
      <td>0.00 &ndash; 1.00</td>
      <td>High (composite)</td>
      <td><code>warn</code> (advisory)</td>
      <td>Broad cross-metric drift without pointing to a single root cause</td>
    </tr>
  </tbody>
</table>

<p><strong>Important modern detail:</strong> Older blog posts from 2019&ndash;2022 tell you to create a standalone <code>budget.json</code> file and pass <code>--budget-path</code> to Lighthouse. That legacy <code>budget.json</code> / <code>--budget-path</code> feature (and its <code>performance-budget</code> audit) was <strong>removed in Lighthouse v12</strong> (note also that <code>resource-summary</code> was temporarily dropped in early v11 and restored in v11.4.0 to support LHCI). For modern Lighthouse CI setups (<code>@lhci/cli</code> with Lighthouse v10 or v11.4+/v12), use native <code>resource-summary:&lt;type&gt;:size</code> and <code>resource-summary:&lt;type&gt;:count</code> assertions inside <code>lighthouserc.json</code>. Pay close attention to the unit: legacy <code>budget.json</code> used kilobytes (<code>200</code>), whereas Lighthouse CI&#39;s <code>resource-summary:*:size</code> uses <strong>bytes</strong> (<code>204800</code> for 200 KiB).</p>

<p><strong>Demo 1 &mdash; Proving byte/count determinism vs timing variance across 3 LabFlow PRs (real measurement):</strong> In <code>chay/perf-11-4-lighthouse-ci/01-byte-and-metric-budget-gate.mjs</code> (local HTTP server on <code>127.0.0.1:19736</code> serving real <code>node:zlib</code> gzipped assets), we audit three consecutive Pull Requests against the LabFlow <code>/rooms</code> page under identical error budgets (<code>jsGzip &le; 180 KB</code>, <code>image &le; 200 KB</code>, <code>total &le; 450 KB</code>, <code>requests &le; 8</code>, <code>LCP &le; 2,500 ms</code>, <code>TBT &le; 200 ms</code>, <code>CLS &le; 0.10</code>) using a transparent Slow-4G mobile model (<code>150 ms RTT</code>, <code>1.6 Mbps &approx; 200 KB/s</code>, <code>8&times;</code> real main-thread <code>JSON.parse</code>/filter/sort loops): (1) <strong>PR #101</strong> clean baseline; (2) <strong>PR #102</strong> bloating the page with <code>moment-all-locales.js</code>, <code>chart-full.js</code>, a chat widget, tracker, and uncompressed PNG banners without preloading the hero; (3) <strong>PR #103</strong> fixing the regression with native <code>Intl</code>, lazy-loaded charts, compressed WebP, and reserved image dimensions. At the end, we run PR #102 three times back-to-back to compare byte spread vs CPU timing spread.</p>

<p><em>Measured on the authoring machine (macOS arm64, Node v26.8.1), single run &mdash; your machine will differ.</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-11-4-lighthouse-ci/01-byte-and-metric-budget-gate.mjs (core excerpt)</span>
export const BUDGETS = {
  jsGzipKB: { max: 180, level: &#39;error&#39;, unit: &#39;KB&#39; },
  imageTransferKB: { max: 200, level: &#39;error&#39;, unit: &#39;KB&#39; },
  totalTransferKB: { max: 450, level: &#39;error&#39;, unit: &#39;KB&#39; },
  requestCount: { max: 8, level: &#39;error&#39;, unit: &#39;reqs&#39; },
  ttfbMs: { max: 600, level: &#39;warn&#39;, unit: &#39;ms&#39; },
  lcpMs: { max: 2500, level: &#39;error&#39;, unit: &#39;ms&#39; },
  tbtMs: { max: 200, level: &#39;error&#39;, unit: &#39;ms&#39; },
  cls: { max: 0.1, level: &#39;error&#39;, unit: &#39;&#39; },
};

<span class="tok-comment">// Measure real gzip wire bytes from 127.0.0.1:19736 + real main-thread CPU loops</span>
const failures = [];
for (const [k, rule] of Object.entries(BUDGETS)) {
  if (metrics[k] &gt; rule.max &amp;&amp; rule.level === &#39;error&#39;) failures.push(&#96;&#36;{k}=&#36;{metrics[k]}&#36;{rule.unit} &gt; &#36;{rule.max}&#36;{rule.unit}&#96;);
}</code></pre>

<div class="out">Host: darwin arm64 | Node v26.8.1
Server: http://127.0.0.1:19736 | Slow-4G model: 150ms RTT, 1.6 Mbps (~200 KB/s), 8x mobile CPU loops
Budgets (error): jsGzip&lt;=180KB, img&lt;=200KB, total&lt;=450KB, reqs&lt;=8, LCP&lt;=2500ms, TBT&lt;=200ms, CLS&lt;=0.1

PR Build                                             | JS(gz)  | Img(KB) | Total   | Reqs | Est LCP | TBT   | CLS  | Gate
-------------------------------------------------------------------------------------------------------------------------
PR #101 (clean baseline)                             | 136.5KB |  92.4KB |   265KB |    6 |   947ms |   0ms | 0.02 | PASS (exit 0)
PR #102 (moment.js + raw PNG + 3rd-party widgets)    | 660.2KB | 498.4KB | 1202.5KB |   11 |  5925ms |  83ms | 0.18 | BLOCK (exit 1)
PR #103 (Intl + lazy chart + WebP + reserved box)    |   172KB | 102.9KB | 311.7KB |    6 |   979ms |   0ms | 0.03 | PASS (exit 0)

Assertion details:
  [PASS] PR #101 (clean baseline) -&gt; all error budgets satisfied (exit=0)
  [FAIL] PR #102 (moment.js + raw PNG + 3rd-party widgets) -&gt; 6 error budget(s) exceeded (exit=1):
         - jsGzipKB=660.2KB &gt; 180KB
         - imageTransferKB=498.4KB &gt; 200KB
         - totalTransferKB=1202.5KB &gt; 450KB
         - requestCount=11reqs &gt; 8reqs
         - lcpMs=5925ms &gt; 2500ms
         - cls=0.18 &gt; 0.1
  [PASS] PR #103 (Intl + lazy chart + WebP + reserved box) -&gt; all error budgets satisfied (exit=0)

Determinism check (3 runs of PR #102): jsGzipKB=[660.2, 660.2, 660.2] (spread=0.0KB -&gt; 0% noise) | TBT=[101, 208, 198]ms (spread=107ms)</div>

<p>Read that last line twice &mdash; it captures the single most important engineering truth in this entire lesson! On the exact same unchanged PR #102 build running three times in a row, <code>jsGzipKB</code> measured <strong><code>[660.2, 660.2, 660.2]</code></strong> &mdash; <strong><code>0.0 KB</code> spread (0% noise)</strong>. Meanwhile, real main-thread <code>TBT</code> bounced across <strong><code>[101, 208, 198] ms</code></strong> (a <code>107 ms</code> swing!), crossing the <code>200 ms</code> limit on Run 2 while passing on Runs 1 and 3! And notice the before/after impact: PR #102 blew past 6 hard budgets (JS jumped <code>136.5 KB &rarr; 660.2 KB</code>, estimated mobile LCP exploded <code>947 ms &rarr; 5,925 ms</code>), got blocked with <code>exit 1</code>, and after PR #103 swapped in <code>Intl</code>, lazy charts, and WebP, JS dropped <strong>3.84&times;</strong> to <code>172.0 KB</code> and LCP fell <strong>6.05&times;</strong> back to <code>979 ms (PASS, exit 0)</code>.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap &mdash; Gating PRs solely on <code>categories:performance &ge; 0.90</code> and skipping KB budgets.</strong> Two things go wrong immediately: first, a composite Lighthouse score regularly drifts 3&ndash;8 points on shared CI VMs even with zero code changes, causing angry developers to spam &ldquo;Re-run job&rdquo; until it turns green; second, a single score hides <em>what</em> regressed (was it a 400 KB PNG or slow server TTFB?). <strong>Fix:</strong> Make deterministic byte &amp; count caps (<code>resource-summary:script:size</code>, <code>:image:size</code>, <code>:total:count</code>) and <code>CLS</code> your rock-solid <code>error</code> gates, pair them with median-aggregated <code>LCP</code>/<code>TBT</code> budgets, and keep the overall Performance score as <code>warn</code>.</p></div>

<h3>2. Shared-runner noise and taking the median of multiple runs: optimistic vs pessimistic vs median (Demo 2)</h3>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/github-actions/learn?lessonSlug=ga-7-3-phuong-sai">GitHub Actions 7.3 &mdash; Same workflow, 100s and 160s</a> and <a href="/courses/github-actions/learn?lessonSlug=ga-8-2-flake">GitHub Actions 8.2 &mdash; Flake or real failure, decided by arithmetic</a>: shared GitHub-hosted VMs share physical CPU cores with noisy neighbors, so any single timing run fluctuates wildly. Here we apply that principle specifically to <strong>Lighthouse CI&#39;s <code>numberOfRuns</code> and <code>aggregationMethod</code></strong> and prove mathematically why choosing the wrong aggregation mode breaks your PR gate in opposite ways.</p></div>

<p>Earlier in this course we already saw shared-runner noise hit backend k6 checks (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-5-ci">Lesson 4.5</a>) and single-run First View vs Repeat View drift (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-2-lab-field">Lesson 11.2</a>). Now let us solve the exact same noise problem inside Lighthouse CI.</p>

<p><strong>Everyday analogy &mdash; Olympic diving judges:</strong> When five judges score a dive, the Olympic panel throws away the extreme outlier high and low scores and uses the middle consensus. If you judged a diver solely by their <em>worst</em> single moment (<code>pessimistic</code>), one distracted judge would disqualify a champion. If you judged solely by their <em>luckiest</em> single moment (<code>optimistic</code>), a sloppy diver who nailed one fluke jump out of five would win gold. On a noisy shared CI runner, taking the <strong>median of 3 or 5 runs</strong> plays the exact same role: it ignores a single hypervisor CPU stall <em>and</em> refuses to let a real regression sneak past on one lucky run.</p>

<p>Lighthouse CI supports four aggregation modes under <code>assert.aggregationMethod</code> (and you can set it globally or per assertion). Understanding the difference between them separates reliable CI from flaky theater:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1. Collect N runs</span><span class="lz-t"><code>numberOfRuns: 3</code> or <code>5</code></span><span class="lz-d">LHCI loads each URL 3&ndash;5 times in headless Chrome (always an odd number so the middle element is unambiguous). Warm-up variance or a stray CPU spike usually hits only 1 run.</span></div>
<div class="lz-step"><span class="lz-k">2. Sort &amp; inspect</span><span class="lz-t">Compare the 4 modes</span><span class="lz-d"><strong><code>pessimistic</code></strong> checks the worst run (max) &rarr; constant false fails. <strong><code>optimistic</code></strong> checks the best run (min) &rarr; silent false passes! <strong><code>median</code></strong> takes each metric&#39;s middle value. <strong><code>median-run</code></strong> picks the single run closest to the median of FCP and TTI (<code>first-contentful-paint</code> + <code>interactive</code>) so every audit stays mutually consistent.</span></div>
<div class="lz-step"><span class="lz-k">3. Evaluate gate</span><span class="lz-t">Stable PASS / FAIL</span><span class="lz-d">With <code>median</code> or <code>median-run</code> across 5 runs, a single noisy spike on Run #1 cannot falsely block a clean PR, and a single lucky fast run cannot hide a real regression.</span></div>
</div>

<p><strong>Demo 2 &mdash; Real CPU contention on a simulated shared CI runner comparing <code>Run #1</code>, <code>pessimistic</code>, <code>optimistic</code>, and <code>median (N=5)</code> (real measurement):</strong> In <code>chay/perf-11-4-lighthouse-ci/02-noise-median-vs-optimistic-pessimistic.mjs</code> (port <code>127.0.0.1:19737</code>, budget <code>LCP &le; 2,200 ms</code>, <code>numberOfRuns = 5</code>), we inject real OS-level CPU contention using <strong>16 competing <code>node:worker_threads</code></strong> during specific runs &mdash; mimicking a shared GitHub Actions runner sharing physical cores with neighbor VMs &mdash; across three real PR scenarios: (A) a <strong>Clean PR</strong> that happens to hit one noisy burst on Run #1; (B) a <strong>Borderline real regression</strong> whose 4 typical runs exceed <code>2,200 ms</code>, while 1 lucky quiet run dips just below <code>2,200 ms</code>; and (C) a <strong>Severe regression (+1,100 ms)</strong>. We grade all four aggregation strategies against the ground truth.</p>

<p><em>Measured on the authoring machine (macOS arm64, Node v26.8.1), single run &mdash; your machine will differ.</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-11-4-lighthouse-ci/02-noise-median-vs-optimistic-pessimistic.mjs (core excerpt)</span>
export const LCP_BUDGET_MS = 2200;
export const RUNS_PER_PR = 5;
export const NOISE_WORKERS = 16; <span class="tok-comment">// saturate CPU cores during noisy runs</span>

const singleRun = runs[0];
const pessimistic = Math.max(...runs);
const optimistic = Math.min(...runs);
const med = [...runs].sort((a, b) =&gt; a - b)[Math.floor(runs.length / 2)];</code></pre>

<div class="out">Host: darwin arm64 | Node v26.8.1
Target: http://127.0.0.1:19737/rooms | Budget: LCP &lt;= 2200ms | numberOfRuns=5 | Noise=16 CPU workers

A. Clean PR (1 noisy CI spike on Run #1) [Truth: should PASS]
  5 runs (ms): [2218, 1918, 1936, 1953, 1995] | CV=5.5%
  Run #1 only : 2218ms -&gt; FAIL (WRONG!)
  pessimistic : 2218ms -&gt; FAIL (FALSE FAIL!)
  optimistic  : 1918ms -&gt; PASS (correct)
  median (N=5): 1953ms -&gt; PASS (correct)

B. Borderline regression (1 lucky quiet Run #1, 4 noisy/slow runs) [Truth: should FAIL]
  5 runs (ms): [2173, 5484, 2471, 2572, 2881] | CV=38.7%
  Run #1 only : 2173ms -&gt; PASS (WRONG!)
  pessimistic : 5484ms -&gt; FAIL (correct)
  optimistic  : 2173ms -&gt; PASS (FALSE PASS!)
  median (N=5): 2572ms -&gt; FAIL (correct)

C. Severe regression (+1100ms bloat) [Truth: should FAIL]
  5 runs (ms): [3155, 3171, 3364, 3118, 3078] | CV=3.1%
  Run #1 only : 3155ms -&gt; FAIL (correct)
  pessimistic : 3364ms -&gt; FAIL (correct)
  optimistic  : 3078ms -&gt; FAIL (correct)
  median (N=5): 3155ms -&gt; FAIL (correct)

Summary accuracy across all 3 PR scenarios:
  single      : 1/3 correct decisions
  pessimistic : 2/3 correct decisions
  optimistic  : 2/3 correct decisions
  median      : 3/3 correct decisions</div>

<p>Look at that scorecard &mdash; every single weakness shows up in real numbers:</p>
<ul>
  <li><strong><code>Run #1 only</code> scored <code>1/3</code></strong>: it falsely blocked Clean PR A (<code>2,218 ms &gt; 2,200 ms</code>) because of one CPU spike AND falsely approved Regressing PR B (<code>2,173 ms &le; 2,200 ms</code>) because Run #1 got lucky!</li>
  <li><strong><code>pessimistic</code> scored <code>2/3</code></strong>: it caught both regressions, but falsely blocked Clean PR A (<code>2,218 ms</code>) on a single noisy spike. In real teams, a 15&ndash;20% false-fail rate causes developers to lose trust and beg managers to disable the check.</li>
  <li><strong><code>optimistic</code> scored <code>2/3</code></strong>: it passed Clean PR A, yet let Borderline Regression B slip straight into <code>main</code> (<code>FALSE PASS!</code>) because Run #1 dipped to <code>2,173 ms</code> even though the other four runs hit <code>2,471&ndash;5,484 ms</code>!</li>
  <li><strong><code>median (N=5)</code> scored <code>3/3</code></strong>: <code>1,953 ms (PASS)</code> on Clean PR A, <code>2,572 ms (FAIL)</code> on Regression B, and <code>3,155 ms (FAIL)</code> on Severe Regression C.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap &mdash; Forgetting to set <code>aggregationMethod</code> in <code>lighthouserc.json</code>.</strong> In <code>@lhci/cli</code>, the built-in default <code>aggregationMethod</code> is <strong><code>&quot;optimistic&quot;</code></strong> (meaning a test passes as long as <em>any one</em> of your 3 or 5 runs happens to sneak under the ceiling!). That default was picked to reduce CI complaints, but Demo 2 just proved what happens: a genuine regression whose 4 runs fail still gets a green checkmark if 1 lucky run dips under the budget. <strong>Always</strong> declare <code>&quot;aggregationMethod&quot;: &quot;median-run&quot;</code> (or <code>&quot;median&quot;</code>) explicitly in <code>lighthouserc.json</code>, and pair it with an odd <code>numberOfRuns</code> (<code>3</code> for fast PRs, <code>5</code> for critical landing/checkout pages).</p></div>

<h3>3. Running Lighthouse CI on every Pull Request: collect, assert, upload and GitHub Actions (Demo 3)</h3>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/github-actions/learn?lessonSlug=ga-2-4-buoc-ma-thoat">GitHub Actions 2.4 &mdash; Steps, exit codes, and flags that hide failures</a> and <a href="/courses/github-actions/learn?lessonSlug=ga-5-4-artifact">GitHub Actions 5.4 &mdash; Artifacts</a>: how CI steps communicate pass/fail via non-zero exit codes and preserve files with <code>actions/upload-artifact</code>. Here we wire <strong>Lighthouse CI (<code>@lhci/cli</code>)</strong> into that pipeline specifically for frontend performance gating.</p></div>

<p><strong>Lighthouse CI</strong> (<code>@lhci/cli</code>) is Google Chrome&#39;s official open-source CLI wrapper around Lighthouse designed for CI pipelines. Instead of running one manual audit in DevTools, a single command &mdash; <code>npx @lhci/cli autorun</code> &mdash; executes a clean three-stage pipeline on every Pull Request:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1 &middot; Build</span><span class="lz-t">Production bundle</span><span class="lz-d">Run <code>npm run build</code> (never <code>next dev</code>! Dev servers ship unminified JS, HMR websockets, and on-demand compilation that distort every metric).</span></div>
<div class="lz-step"><span class="lz-k">Step 2 &middot; collect</span><span class="lz-t">Boot &amp; audit N&times;URL</span><span class="lz-d">LHCI starts your built server (<code>startServerCommand</code>), waits for <code>startServerReadyPattern</code>, runs headless Chrome <code>numberOfRuns</code> times per URL, and writes raw JSON reports to <code>.lighthouseci/</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 3 &middot; assert</span><span class="lz-t">Median vs budgets</span><span class="lz-d">Computes <code>median-run</code> / <code>median</code> across runs for every URL. Any <code>error</code> violation sets exit code <code>1</code>; <code>warn</code> violations log advice while keeping exit code <code>0</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 4 &middot; upload</span><span class="lz-t">Reports &amp; optional PR diff</span><span class="lz-d"><code>target: &quot;filesystem&quot;</code> only writes HTML/JSON reports locally to <code>.lighthouseci/</code> for private GitHub Actions artifacts (it does <strong>not</strong> post a PR comment). To post a route-by-route diff onto the PR, add a step reading <code>.lighthouseci/</code> with <code>pull-requests: write</code>, or use a self-hosted LHCI server (<code>target: &quot;lhci&quot;</code>) with <code>LHCI_GITHUB_APP_TOKEN</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 5 &middot; Gate</span><span class="lz-t">Required Check</span><span class="lz-d">GitHub Rulesets block the Merge button whenever the job exits non-zero, forcing the author to optimize before merging into <code>main</code>.</span></div>
</div>

<p>Below is a production-ready <code>lighthouserc.json</code> for a Next.js + Express app like LabFlow or <code>cuongthai.com</code>. Notice every deliberate choice: <code>numberOfRuns: 3</code>, <code>--no-sandbox</code> for Linux CI containers paired with <code>--disable-dev-shm-usage</code> (which stops Chrome from exhausting Linux containers&#39; small 64 MB default <code>/dev/shm</code> shared-memory partition and crashing with &ldquo;Aw, Snap!&rdquo;), explicit <code>aggregationMethod: &quot;median-run&quot;</code>, byte &amp; CLS limits as <code>&quot;error&quot;</code>, noisy composite score and CPU-sensitive TBT as <code>&quot;warn&quot;</code>, and <code>&quot;target&quot;: &quot;filesystem&quot;</code> so private staging screenshots never leak onto a public URL <em>(this config and the GitHub Actions YAML below are not executed on the authoring machine &mdash; Chrome and <code>@lhci/cli</code> are not installed here; the exact equivalent <code>collect &rarr; assert &rarr; upload</code> pipeline runs live in Demo 3 right below)</em>:</p>

<pre><code class="language-json">{
  &quot;ci&quot;: {
    &quot;collect&quot;: {
      &quot;startServerCommand&quot;: &quot;npm run start -- -p 3000&quot;,
      &quot;startServerReadyPattern&quot;: &quot;Ready in|Listening on&quot;,
      &quot;startServerReadyTimeout&quot;: 30000,
      &quot;url&quot;: [
        &quot;http://127.0.0.1:3000/&quot;,
        &quot;http://127.0.0.1:3000/rooms&quot;,
        &quot;http://127.0.0.1:3000/rooms/lab-a101&quot;
      ],
      &quot;numberOfRuns&quot;: 3,
      &quot;settings&quot;: {
        &quot;chromeFlags&quot;: &quot;--no-sandbox --disable-dev-shm-usage&quot;
      }
    },
    &quot;assert&quot;: {
      &quot;aggregationMethod&quot;: &quot;median-run&quot;,
      &quot;assertions&quot;: {
        &quot;resource-summary:script:size&quot;: [&quot;error&quot;, { &quot;maxNumericValue&quot;: 184320 }],
        &quot;resource-summary:image:size&quot;: [&quot;error&quot;, { &quot;maxNumericValue&quot;: 225280 }],
        &quot;resource-summary:total:size&quot;: [&quot;error&quot;, { &quot;maxNumericValue&quot;: 512000 }],
        &quot;resource-summary:third-party:count&quot;: [&quot;error&quot;, { &quot;maxNumericValue&quot;: 3 }],
        &quot;largest-contentful-paint&quot;: [&quot;error&quot;, { &quot;maxNumericValue&quot;: 2500 }],
        &quot;cumulative-layout-shift&quot;: [&quot;error&quot;, { &quot;maxNumericValue&quot;: 0.1 }],
        &quot;total-blocking-time&quot;: [&quot;warn&quot;, { &quot;maxNumericValue&quot;: 200 }],
        &quot;categories:performance&quot;: [&quot;warn&quot;, { &quot;minScore&quot;: 0.85 }]
      }
    },
    &quot;upload&quot;: {
      &quot;target&quot;: &quot;filesystem&quot;,
      &quot;outputDir&quot;: &quot;./.lighthouseci&quot;
    }
  }
}</code></pre>

<p>And here is the matching GitHub Actions workflow <code>.github/workflows/lighthouse-ci.yml</code> (notice least-privilege <code>permissions: contents: read</code>, a strict <code>timeout-minutes: 10</code> failsafe, and <code>if: always()</code> on artifact upload so developers can inspect the exact failing HTML trace when a PR turns red; note that because <code>target: &quot;filesystem&quot;</code> only writes local files for the private artifact and the workflow only requests <code>contents: read</code>, no comment appears on the PR &mdash; to post a route-by-route diff comment, add a step reading <code>.lighthouseci/</code> with <code>pull-requests: write</code> or use <code>target: &quot;lhci&quot;</code> with <code>LHCI_GITHUB_APP_TOKEN</code> &mdash; <em>illustrative workflow, not executed here; see Demo 3 below for live execution</em>):</p>

<pre><code class="language-yaml">name: Lighthouse CI Budget Gate
on:
  pull_request:
    branches: [main]

permissions:
  contents: read

jobs:
  lhci:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
      - run: npm ci
      - run: npm run build
        env:
          NEXT_TELEMETRY_DISABLED: &quot;1&quot;
      - name: Run Lighthouse CI (collect -&gt; assert -&gt; upload)
        run: npx --yes @lhci/cli@0.14.x autorun
      - name: Upload Lighthouse HTML &amp; JSON reports
        if: always()
        uses: actions/upload-artifact@v4
        with:
          name: lighthouse-ci-reports
          path: .lighthouseci/
          retention-days: 14</code></pre>

<div class="note-ct"><strong>Real architecture tie-in with <code>cuongthai.com</code>:</strong> On <code>cuongthai.com</code>, Docker images are built on a local 12-core / 31 GB workstation (or CI) rather than on the 6 GB VPS &mdash; because building Next.js directly on the VPS previously triggered Linux OOM kills (<code>exit 137</code>) and disk exhaustion (<code>no space left on device</code> on 18/08/2026). After the 02/07/2026 stale-build incident where <code>/api/v1/gifs</code> returned 404 in production, the site added a post-deploy HTTP smoke test. Running Lighthouse CI on <code>next build &amp;&amp; next start</code> in CI adds the <strong>pre-deploy frontend counterpart</strong>: before any Next.js Docker image is pushed to the registry and pulled onto the 6 GB VPS, CI already proved that the built routes stay inside JS/image KB caps and Core Web Vitals budgets.</div>

<p><strong>Demo 3 &mdash; Running a real 3-stage <code>collect &rarr; assert &rarr; upload</code> PR gate across 3 LabFlow routes (real measurement):</strong> In <code>chay/perf-11-4-lighthouse-ci/03-lhci-pipeline-pr-gate.mjs</code> (local HTTP server on <code>127.0.0.1:19738</code>), we execute the exact LHCI lifecycle across three routes (<code>/</code>, <code>/rooms</code>, <code>/rooms/lab-a101</code>) with <code>numberOfRuns = 3</code>, <code>aggregationMethod = &quot;median&quot;</code>, 4 <code>error</code> assertions (<code>script:size &le; 130,000 B</code>, <code>image:size &le; 220,000 B</code>, <code>LCP &le; 2,500 ms</code>, <code>CLS &le; 0.10</code>) and 1 <code>warn</code> assertion (<code>TBT &le; 200 ms</code>). First we run <strong>PR #208 commit 1</strong> (added a heavy date+chart bundle and raw PNG on <code>/rooms</code>) &mdash; the gate fails with exit code <code>1</code> and writes real <code>lhci-report.json</code> + <code>pr-comment.md</code> diffing every route against <code>main</code>. Then the developer pushes <strong>PR #208 commit 2</strong> (lazy-loaded chart, <code>Intl</code>, WebP, and <code>aspect-ratio</code> box) &mdash; the exact same pipeline turns green with exit code <code>0</code>.</p>

<p><em>Measured on the authoring machine (macOS arm64, Node v26.8.1), single run &mdash; your machine will differ.</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-11-4-lighthouse-ci/03-lhci-pipeline-pr-gate.mjs (core excerpt)</span>
export const LHCI_CONFIG = {
  ci: {
    collect: { urls: [&#39;/&#39;, &#39;/rooms&#39;, &#39;/rooms/lab-a101&#39;], numberOfRuns: 3 },
    assert: {
      aggregationMethod: &#39;median&#39;,
      assertions: {
        &#39;resource-summary:script:size&#39;: [&#39;error&#39;, { maxNumericValue: 130_000 }],
        &#39;resource-summary:image:size&#39;: [&#39;error&#39;, { maxNumericValue: 220_000 }],
        &#39;largest-contentful-paint&#39;: [&#39;error&#39;, { maxNumericValue: 2500 }],
        &#39;cumulative-layout-shift&#39;: [&#39;error&#39;, { maxNumericValue: 0.1 }],
        &#39;total-blocking-time&#39;: [&#39;warn&#39;, { maxNumericValue: 200 }],
      },
    },
  },
};
<span class="tok-comment">// CLI supports --mode=fail (exits OS code 1) and --mode=pass (exits OS code 0)</span></code></pre>

<div class="out">Host: darwin arm64 | Node v26.8.1
Pipeline: lhci autorun (collect -&gt; assert -&gt; upload) | Port 127.0.0.1:19738 | numberOfRuns=3 | aggregation=median

=== PR #208 commit 1 (added heavy date+chart lib &amp; raw PNG on /rooms) ===
| Route | JS (gz) vs main | Img vs main | Median LCP | Median TBT | CLS | Status |
|---|---:|---:|---:|---:|---:|---|
| / | 74.8KB (0.0KB) | 80.1KB (0.0KB) | 1314ms | 26ms | 0.02 | PASS |
| /rooms | 177.2KB (+91.0KB) | 277.8KB (+169.8KB) | 3074ms | 250ms | 0.14 | FAIL |
| /rooms/lab-a101 | 79.7KB (0.0KB) | 116.1KB (-0.1KB) | 1524ms | 27ms | 0.02 | PASS |
lhci assert -&gt; 4 error(s), 1 warning(s) -&gt; CI EXIT CODE 1 (PR BLOCKED)
  [error] /rooms | resource-summary:script:size: median=181432 &gt; max=130000
  [error] /rooms | resource-summary:image:size: median=284490 &gt; max=220000
  [error] /rooms | largest-contentful-paint: median=3074 &gt; max=2500
  [error] /rooms | cumulative-layout-shift: median=0.14 &gt; max=0.1
  [warn]  /rooms | total-blocking-time: median=250 &gt; max=200
Artifacts written: lhci-report.json (1574 bytes), pr-comment.md

=== PR #208 commit 2 (lazy chart + Intl + WebP + aspect-ratio box) ===
| Route | JS (gz) vs main | Img vs main | Median LCP | Median TBT | CLS | Status |
|---|---:|---:|---:|---:|---:|---|
| / | 74.8KB (0.0KB) | 80.1KB (0.0KB) | 1299ms | 11ms | 0.02 | PASS |
| /rooms | 86.2KB (0.0KB) | 107.8KB (-0.2KB) | 1549ms | 61ms | 0.03 | PASS |
| /rooms/lab-a101 | 79.6KB (0.0KB) | 116.0KB (-0.1KB) | 1524ms | 27ms | 0.02 | PASS |
lhci assert -&gt; 0 errors, 0 warning(s) -&gt; CI EXIT CODE 0 (PR READY TO MERGE)
Artifacts written: lhci-report.json (808 bytes), pr-comment.md</div>

<p>Notice how actionable that PR table is for the developer who opened PR #208. Instead of a cryptic red X saying &ldquo;Performance score 74 &lt; 85&rdquo;, the table pinpoints the exact culprit route (<code>/rooms</code>, while <code>/</code> and <code>/rooms/lab-a101</code> stayed green at <code>0.0 KB</code> diff) and the exact byte deltas (<code>+91.0 KB</code> gzipped JS, <code>+169.8 KB</code> image, <code>CLS = 0.14</code>). One commit later, median LCP on <code>/rooms</code> dropped almost in half (<code>3,074 ms &rarr; 1,549 ms</code>), median TBT fell <strong>4.10&times;</strong> (<code>250 ms &rarr; 61 ms</code>), and the PR passed cleanly with zero human nag required.</p>

<h3>4. Blocking PRs that slow the page down: staged rollout, ratchet budgets, and tamper protection (Demo 4)</h3>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/github-actions/learn?lessonSlug=ga-14-1-cong-chat-luong">GitHub Actions 14.1 &mdash; Quality gates: required checks, aggregator jobs, paths, rulesets and merge queues</a>: how GitHub Rulesets enforce required checks and why skipping a required job with <code>paths:</code> leaves PRs permanently stuck. Here we focus on the <strong>performance-budget rollout mechanics</strong>: why flipping strict Google thresholds to <code>error</code> on Day 1 backfires on legacy codebases, how <strong>ratchet budgets</strong> solve it, and how to stop PR authors from silently loosening budgets.</p></div>

<p>Suppose you join an existing project during OJT where the homepage currently has <code>LCP = 2,700 ms</code> and <code>JS = 210 KB</code>. If you drop Google&#39;s textbook <code>2,500 ms</code> and <code>180 KB</code> limits into <code>lighthouserc.json</code> as <code>&quot;error&quot;</code> on Monday morning, <strong>every single Pull Request</strong> &mdash; even a one-line typo fix &mdash; immediately turns red! Within 48 hours the team revolts and deletes your workflow.</p>

<p>Instead, experienced performance engineers deploy PR blocking using a <strong>Ratchet Budget</strong> (like a zip tie: it stops things from getting worse today, and clicks tighter every time the team optimizes):</p>

<ol>
  <li><strong>Week 1&ndash;2 &mdash; Observe (<code>warn</code> only):</strong> Run LHCI on every PR with <code>&quot;warn&quot;</code> assertions. Collect 20&ndash;30 runs on your actual CI runners to measure both the real baseline and the natural runner noise band.</li>
  <li><strong>Week 3 &mdash; Lock the ratchet (<code>baseline + 10%</code> as <code>error</code>):</strong> Set hard <code>error</code> ceilings at roughly <code>current baseline + 10% headroom</code> (e.g., <code>2,700 &rarr; 2,970 ms</code> LCP, <code>210 &rarr; 231 KB</code> JS) and mark the job as a <strong>Required Status Check</strong>. Healthy PRs pass smoothly; genuine bloat PRs get blocked on the spot.</li>
  <li><strong>Every optimization sprint &mdash; Tighten the ratchet:</strong> After a sprint trims JS from <code>210 KB &rarr; 176 KB</code> and LCP from <code>2,700 ms &rarr; 2,410 ms</code>, immediately tighten <code>lighthouserc.json</code> down to <code>194 KB</code> and <code>2,500 ms</code> in the same PR so those hard-won gains can never evaporate.</li>
  <li><strong>Guard the rules with <code>CODEOWNERS</code>:</strong> Add <code>lighthouserc.json</code> and <code>.github/workflows/lighthouse-ci.yml</code> to <code>.github/CODEOWNERS</code> owned by <code>@org/perf-owners</code> (or tech leads) so no PR can secretly raise budgets without explicit review.</li>
</ol>

<p><strong>Demo 4 &mdash; Comparing Strict Day-1 vs Ratchet Rollout across 20 PRs, plus automated budget tamper auditing (real computation):</strong> In <code>chay/perf-11-4-lighthouse-ci/04-rollout-and-budget-tamper-audit.mjs</code>, Part A replays 20 realistic PRs on a legacy app starting at <code>LCP = 2,700 ms</code>, <code>JS = 210 KB</code> (17 normal features/bugfixes/perf fixes + 3 real regression PRs). Part B parses diffs against <code>lighthouserc.json</code> and verifies whether any threshold loosening was approved by <code>@org/perf-owners</code>.</p>

<p><em>Measured on the authoring machine (macOS arm64, Node v26.8.1).</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-11-4-lighthouse-ci/04-rollout-and-budget-tamper-audit.mjs (core excerpt)</span>
export const BASELINE_LCP_MS = 2700;
export const BASELINE_JS_KB = 210;
export const HEADROOM_PCT = 0.1;

<span class="tok-comment">// Audit any PR that removes an assertion, downgrades error-&gt;warn, or raises maxNumericValue</span>
const hasOwnerApproval = approvals.some((a) =&gt; codeowners.includes(a));
if (loosenings.length &gt; 0 &amp;&amp; !hasOwnerApproval) return { status: &#39;TAMPER_BLOCKED&#39;, exitCode: 1, loosenings };</code></pre>

<div class="out">Host: darwin arm64 | Node v26.8.1
=== Part A: Rollout strategy on legacy app (baseline LCP=2700ms, JS=210KB, 20 PRs) ===

1. Strict Day-1 (Google 2500ms / 180KB)
  Blocked total: 19/20 | Real regressions caught: 3/3 | Healthy PRs wrongly blocked: 16/17
2. Ratchet (baseline + 10%: 2970ms / 231KB)
  Blocked total: 3/20 | Real regressions caught: 3/3 | Healthy PRs wrongly blocked: 0/17

=== Part B: Governance &amp; tamper detection on lighthouserc.json (CODEOWNERS = @org/perf-owners) ===

PR #412 (sneaky edit: raised LCP 2500-&gt;4500 &amp; downgraded script to warn, no owner)
  Verdict: TAMPER_BLOCKED (exit=1)
  Change : DOWNGRADED &quot;resource-summary:script:size&quot; from &quot;error&quot; -&gt; &quot;warn&quot;
  Change : RAISED &quot;largest-contentful-paint&quot; maxNumericValue 2500 -&gt; 4500
PR #413 (approved feature: WebRTC SDK +35KB script, signed by @org/perf-owners)
  Verdict: APPROVED_EXCEPTION (exit=0)
  Change : RAISED &quot;resource-summary:script:size&quot; maxNumericValue 130000 -&gt; 165000</div>

<p>Compare those numbers in Part A: Strict Day-1 blocked <strong><code>19/20</code></strong> PRs &mdash; wrongly stopping <strong><code>16/17</code> healthy PRs</strong>! Ratchet budgeting (<code>baseline + 10%</code>) caught the exact same <strong><code>3/3</code> real regressions</strong> while wrongly blocking <strong><code>0/17</code> healthy PRs</strong>. And Part B shows why governance completes the loop: PR #412 tried to silence CI by raising LCP from <code>2,500 &rarr; 4,500 ms</code> and downgrading JS size from <code>error &rarr; warn</code> without owner sign-off (<code>TAMPER_BLOCKED, exit=1</code>), whereas PR #413 openly justified a <code>+35 KB</code> WebRTC SDK and got signed off by <code>@org/perf-owners</code> (<code>APPROVED_EXCEPTION, exit=0</code>).</p>

<div class="pitfall co-tieu-de"><p><strong>Trap &mdash; Adding <code>paths: [&#39;frontend/**&#39;]</code> to a Required Status Check job, or letting anyone edit <code>lighthouserc.json</code> freely.</strong> First, if <code>lhci</code> is marked as a Required Check in GitHub Rulesets and you add a <code>paths:</code> filter on <code>on.pull_request</code>, any backend-only PR skips the workflow completely &mdash; leaving the PR permanently stuck on <em>&ldquo;Expected &mdash; Waiting for status to be reported&rdquo;</em>! (Use a lightweight path-detection step inside the job or an aggregator check as taught in <a href="/courses/github-actions/learn?lessonSlug=ga-14-1-cong-chat-luong">GitHub Actions 14.1</a>.) Second, without <code>.github/CODEOWNERS</code> protecting <code>lighthouserc.json</code>, under deadline pressure someone <em>will</em> bump the limit to 999 KB &ldquo;temporarily&rdquo; and forget it forever.</p></div>

<h3>5. &ldquo;What if&hellip;?&rdquo; scenarios, real incidents, and security traps</h3>

<p><strong>Three &ldquo;What if&hellip;?&rdquo; scenarios you will hit on real projects:</strong></p>
<ul>
  <li><strong>What if a business-critical feature genuinely needs a 40 KB library (e.g., an interactive room-schedule calendar or video SDK)?</strong> A performance budget is a <em>decision forcing function</em>, not a brick wall. Follow the 3-step trade-off rule: (1) lazy-load it only on the route/interaction that needs it so initial-route budgets stay intact; (2) check whether you can remove an older unused dependency to stay budget-neutral; (3) if the core route truly must grow, open an explicit budget-change PR explaining the user value and get <code>CODEOWNERS</code> sign-off (like PR #413 in Demo 4).</li>
  <li><strong>What if your critical page sits behind login (e.g., LabFlow student booking dashboard)?</strong> Never point CI at real user accounts or production databases (remember the <code>10/10/2026</code> <code>cuongthai.com</code> incident where running tests against real R2/email keys polluted production!). Instead, seed a deterministic test user into an isolated local/CI database and configure LHCI&#39;s <code>collect.puppeteerScript</code> to sign in and set the session cookie before auditing authenticated routes.</li>
  <li><strong>What if Lighthouse CI is green on every PR, yet real users&#39; field CrUX LCP turns red?</strong> Remember <a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-2-lab-field">Lesson 11.2</a>: LHCI runs on localhost with an empty DB and zero concurrent load. It cannot see Cloudflare cache rules breaking (like nginx swallowing <code>Cache-Control</code> on <code>cuongthai.com</code>), slow PostgreSQL queries under noon traffic, or third-party scripts injected via Google Tag Manager directly in production. That is why mature teams combine <strong>PR Lighthouse CI</strong> (frontend code regressions) + <strong>nightly k6 staging runs</strong> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-5-ci">Lesson 4.5</a>) + <strong>field RUM</strong> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-2-lab-field">Lesson 11.2</a>).</li>
</ul>

<p><strong>Real incidents that prove why automated size &amp; behavior gates matter:</strong></p>
<ul>
  <li><strong>Cloudflare global outage (18/11/2025, <a href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">Cloudflare Engineering Postmortem</a>):</strong> A database permission change caused a generated Bot Management &ldquo;feature file&rdquo; to contain duplicate rows, nearly doubling its size and exceeding a hardcoded 200-feature limit in Cloudflare&#39;s core FL2 Rust proxy &mdash; triggering widespread 5xx errors from 11:20 UTC until full recovery at 17:06 UTC. Cloudflare&#39;s own postmortem takeaway applies directly to frontend bundles: <em>never assume internally generated artifacts stay within safe bounds</em> &mdash; validate generated build outputs against explicit size/count limits automatically before shipping.</li>
  <li><strong><code>cuongthai.com</code> stale build &amp; Dockerfile incidents (02/07/2026 &amp; 18/08/2026):</strong> On <code>02/07/2026</code>, a half-built image reached production missing <code>/api/v1/gifs</code> (404); on <code>18/08/2026</code>, an Alpine/musl Dockerfile paired with a glibc Prisma engine passed build and push green yet crashed in a 502 restart loop for ~7 minutes. Both incidents teach the exact lesson behind Lighthouse CI: <em>a green compile step proves syntax, not a healthy running app</em> &mdash; you must boot the real built output and assert on live HTTP behavior before merging or shipping.</li>
</ul>

<p><strong>Security, privacy &amp; attacker angles inside Lighthouse CI:</strong></p>
<ul>
  <li><strong>Leaking internal pages via <code>target: &quot;temporary-public-storage&quot;</code>:</strong> Many tutorials tell beginners to put <code>&quot;target&quot;: &quot;temporary-public-storage&quot;</code> in <code>lighthouserc.json</code>. Those reports &mdash; including full-page screenshots, DOM text, and requested URLs &mdash; are uploaded to a <strong>publicly accessible Google Cloud Storage URL</strong>! If CI audits an internal staging dashboard containing real customer data, unreleased pricing, or tokens in query strings, anyone who sees the PR log or link can read them. <strong>Defense:</strong> Use <code>&quot;target&quot;: &quot;filesystem&quot;</code> + private GitHub Actions artifacts (or an authenticated self-hosted LHCI server), and audit strictly synthetic seed data.</li>
  <li><strong>Silent budget tampering &amp; CI bypass:</strong> An impatient contributor (or malicious PR in an open-source repo) can loosen <code>lighthouserc.json</code>, append <code>|| true</code> to the workflow step, or switch <code>&quot;error&quot;</code> to <code>&quot;warn&quot;</code>. <strong>Defense:</strong> Protect <code>lighthouserc.json</code> and <code>.github/workflows/</code> via <code>.github/CODEOWNERS</code> + Branch Protection rules requiring owner review (proven in Demo 4 Part B).</li>
  <li><strong>Third-party script supply-chain bloat &amp; skimming:</strong> If your site loads external scripts from ad/chat/analytics domains without strict caps, a vendor update (or compromised vendor CDN) can inject megabytes of JS &mdash; or credential-stealing code &mdash; overnight without touching your repo. <strong>Defense:</strong> Enforce <code>resource-summary:third-party:count</code> in LHCI, enforce Content Security Policy (CSP) &amp; Subresource Integrity (SRI) (<a href="/courses/react/learn?lessonSlug=rx-14-3-build-deploy">React 14.3</a>), and monitor production RUM for sudden post-deploy spikes.</li>
</ul>

<h3>How teams do this in production</h3>

<p>In real engineering organizations (e-commerce platforms, SaaS dashboards, and outsourcing teams like FPT Software), frontend performance gating is split cleanly by speed and signal-to-noise ratio so developers get fast feedback without waiting ten minutes on every tiny commit:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Fast Deterministic Check (~30 s) &mdash; Bundle &amp; Asset Size Diff</div><div class="lz-nsub">Runs right after <code>npm run build</code> on every PR. Compares gzipped/brotli chunk sizes against <code>main</code> (0% noise) and comments exact KB diffs per route. Blocks egregious JS/image bloat immediately.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Lighthouse CI Gate (~2&ndash;3 min) &mdash; 3 to 5 Runs, Median Aggregation</div><div class="lz-nsub">Boots production build (or preview URL) for 3&ndash;5 core user journeys (home, search/list, detail, checkout). Enforces deterministic byte/count/CLS budgets + median LCP as <code>error</code>; TBT/score as <code>warn</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Governance &amp; Exception Path &mdash; CODEOWNERS + Perf Report</div><div class="lz-nsub"><code>lighthouserc.json</code> is owned by tech leads / performance champions. Every optimization PR logs before/after median tables (like Demo 3) and tightens the ratchet budget in the same PR.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Full-Stack Regression Net &mdash; Nightly Staging + Field RUM/CrUX</div><div class="lz-nsub">Frontend LHCI pairs with backend k6 CI smoke (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-5-ci">Lesson 4.5</a>), microbenchmark regression gates (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-3-thoai-lui">Lesson 12.3</a>), and production RUM (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-2-lab-field">Lesson 11.2</a>) &mdash; all assembled into the capstone CI guard in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-4-bao-cao">Lesson 14.4</a>.</div></div></div>
</div>

<h3>What interviewers will ask</h3>

<ol>
  <li><strong>[Intern / Fresher] &ldquo;Why should a team set performance budgets by KB (e.g., JS &le; 180 KB) instead of just requiring Lighthouse Performance score &ge; 90?&rdquo;</strong>
    <br><em>Sample answer:</em> Compressed JS/image KB and request count are 100% deterministic (0% variance across runs) and immediately tell the author <em>what</em> grew, whereas Lighthouse&#39;s 0&ndash;100 score is a noisy composite that fluctuates several points on shared CI runners even when code didn&#39;t change. The best setup enforces byte/count and CLS caps as hard <code>error</code> gates, pairs them with median LCP/TBT budgets, and keeps the overall score as <code>warn</code>.
    <br><em>Follow-up &ldquo;why?&rdquo;:</em> &ldquo;If byte budgets have 0% noise, why bother running Lighthouse timing metrics like LCP or CLS at all?&rdquo; &rarr; Because small bytes can still be slow: a 10 KB script can block rendering or trigger a slow API waterfall, and a 50 KB hero image missing <code>width</code>/<code>height</code> or hidden behind client JS can still wreck LCP and CLS.
    <br><em>Common mistake:</em> Saying &ldquo;Lighthouse score &ge; 90 guarantees fast users&rdquo; without realizing both CI jitter and lab-vs-field gaps.</li>
  <li><strong>[Junior, 1&ndash;2 years] &ldquo;We added Lighthouse CI to GitHub Actions and developers keep complaining about random red builds even on CSS typo PRs. How do you fix it without removing the check?&rdquo;</strong>
    <br><em>Sample answer:</em> First check four things: (1) ensure we audit a production build (<code>next build &amp;&amp; next start</code>), never a dev server; (2) increase <code>numberOfRuns</code> to 3 or 5 and explicitly set <code>aggregationMethod: &quot;median-run&quot;</code> instead of single-run or <code>pessimistic</code>; (3) move deterministic byte/count/CLS checks to <code>error</code> while keeping noisy TBT/Performance score as <code>warn</code> or adding calibrated headroom; (4) verify budgets match the actual baseline + 10% ratchet rather than an unreachable Day-1 target.
    <br><em>Follow-up &ldquo;why?&rdquo;:</em> &ldquo;Why not set <code>aggregationMethod: &quot;optimistic&quot;</code> to eliminate all flakiness?&rdquo; &rarr; Because <code>optimistic</code> passes if just 1 out of 5 runs gets lucky, letting real regressions merge into <code>main</code> silently (Demo 2 Scenario B).
    <br><em>Common mistake:</em> Suggesting <code>continue-on-error: true</code> or adding <code>|| true</code>, which silently kills enforcement altogether.</li>
  <li><strong>[Mid, 2&ndash;3 years] &ldquo;You inherit a legacy web app whose homepage LCP is 3.2 seconds and JS is 380 KB. How do you roll out Lighthouse CI PR blocking without stopping all feature delivery?&rdquo;</strong>
    <br><em>Sample answer:</em> Use a staged ratchet rollout: run 2 weeks in observe/<code>warn</code> mode to capture true CI runner baseline and noise band; then turn on <code>error</code> blocking at <code>baseline + 10%</code> (~3,500 ms LCP, ~418 KB JS) so healthy PRs keep shipping while any new bloat gets stopped immediately; protect <code>lighthouserc.json</code> with <code>CODEOWNERS</code>; and tighten the budget ceiling after every optimization sprint until the app reaches Core Web Vitals Good targets.
    <br><em>Follow-up &ldquo;why?&rdquo;:</em> &ldquo;What if a team needs a legitimate +50 KB library for a new feature?&rdquo; &rarr; Require lazy-loading off the critical path first; if unavoidable on the main route, require a dedicated budget-exception PR signed by <code>CODEOWNERS</code> with documented trade-offs.
    <br><em>Common mistake:</em> Turning on Google&#39;s 2,500 ms hard block on Day 1, blocking 90%+ of healthy PRs and getting the check deleted by leadership.</li>
  <li><strong>[Senior / Staff, 3+ years] &ldquo;Our PR Lighthouse CI is 100% green every week, yet CrUX mobile LCP degraded by 700 ms last month. Where are the blind spots in Lighthouse CI and how do you close them?&rdquo;</strong>
    <br><em>Sample answer:</em> Lighthouse CI only tests cold, logged-out localhost builds without production CDN/proxy headers, real database size/load, third-party tag manager injections, or real mobile network/device distributions &mdash; and it cannot measure real post-load INP interactions. To close those blind spots, pair PR LHCI with: (1) first-party RUM (<code>web-vitals</code>) segmented by device, network, route, and <code>cf-cache-status</code> to alert within minutes of deploys; (2) scheduled staging load tests (k6) verifying TTFB under concurrency; and (3) auditing authenticated journeys via <code>puppeteerScript</code> and tracking <code>third-party:count</code>.
    <br><em>Follow-up &ldquo;why?&rdquo;:</em> &ldquo;Why not run Lighthouse CI directly against production URLs on every PR?&rdquo; &rarr; Production doesn&#39;t have the PR&#39;s code yet, external CDN/traffic noise makes PR assertions flaky, and running unisolated synthetic tests against live third-party analytics pollutes business metrics.
    <br><em>Common mistake:</em> Treating Lighthouse CI as a complete substitute for RUM and backend load testing.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li><strong>Verify deterministic byte caps vs timing jitter (Demo 1):</strong> Run <code>node chay/perf-11-4-lighthouse-ci/01-byte-and-metric-budget-gate.mjs</code>. Confirm <code>PR #101</code> and <code>PR #103</code> exit <code>0</code> while <code>PR #102</code> blocks with <code>6 error budget(s) exceeded</code>. Now tighten <code>BUDGETS.jsGzipKB.max</code> temporarily from <code>180</code> to <code>150</code>, re-run, observe that <code>PR #103</code> (<code>172.0 KB</code>) now fails deterministically, and restore <code>180</code>.</li>
  <li><strong>Test median stability under noise (Demo 2):</strong> Run <code>node chay/perf-11-4-lighthouse-ci/02-noise-median-vs-optimistic-pessimistic.mjs</code>. Note the <code>CV%</code> and accuracy score of <code>single</code>, <code>pessimistic</code>, <code>optimistic</code>, and <code>median (N=5)</code>. Experiment by reducing <code>NOISE_WORKERS</code> from <code>16</code> to <code>0</code> and observe how <code>CV%</code> collapses when there is no noisy neighbor.</li>
  <li><strong>Verify real CI exit codes &amp; artifacts (Demo 3):</strong> Run <code>node chay/perf-11-4-lighthouse-ci/03-lhci-pipeline-pr-gate.mjs --mode=fail</code> followed by <code>echo &#36;?</code> (macOS/Linux) or <code>&#36;LASTEXITCODE</code> (PowerShell) and confirm OS exit code <code>1</code>; then run with <code>--mode=pass</code> and confirm OS exit code <code>0</code>. Inspect the generated <code>chay/perf-11-4-lighthouse-ci/pr-comment.md</code> and <code>lhci-report.json</code>.</li>
  <li><strong>Design a ratchet budget for your own project (Demo 4 + <code>perf-log.md</code>):</strong> Run <code>node chay/perf-11-4-lighthouse-ci/04-rollout-and-budget-tamper-audit.mjs</code>. Then open your course project log <code>perf-log.md</code> (started in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-4-lab">Lesson 0.4</a>) and write a <code>lighthouserc.json</code> budget table for 3 routes of your capstone app using <code>baseline + 10%</code> headroom &mdash; you will implement and verify it end-to-end in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-5-lab">Lab 11.5</a>!</li>
</ol>
<p><strong>Done when:</strong> You have verified real exit codes <code>1</code> (blocked PR) and <code>0</code> (fixed PR) from <code>03-lhci-pipeline-pr-gate.mjs</code>, observed <code>0.0 KB</code> byte spread vs non-zero timing spread in Demo 1, confirmed <code>median (N=5)</code> outperforms <code>single</code>/<code>optimistic</code>/<code>pessimistic</code> in Demo 2, and drafted your 3-route ratchet budget in <code>perf-log.md</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Performance budget</span><span class="v">Hard numerical ceiling on transfer bytes, request counts, or timing metrics stored in code to prevent regressions before merge.</span></div>
  <div class="kv"><span class="k">Lighthouse CI (<code>@lhci/cli</code>)</span><span class="v">Official CLI that automates Lighthouse audits in CI through three stages: <code>collect</code>, <code>assert</code>, and <code>upload</code>.</span></div>
  <div class="kv"><span class="k">Deterministic budget</span><span class="v">A check (gzipped JS KB, image KB, request count) with 0% variance across identical builds, ideal for hard PR blocking.</span></div>
  <div class="kv"><span class="k"><code>aggregationMethod</code></span><span class="v">How LHCI combines multiple runs per URL: <code>optimistic</code> (best run, LHCI default), <code>pessimistic</code> (worst run), <code>median</code>, or <code>median-run</code>.</span></div>
  <div class="kv"><span class="k"><code>median-run</code></span><span class="v">LHCI strategy that picks the single run closest to median load/interactivity so all reported metrics belong to one consistent trace.</span></div>
  <div class="kv"><span class="k">Ratchet budget</span><span class="v">Setting initial ceilings at <code>baseline + 10%</code> to stop new regressions today, then tightening the ceiling after each optimization sprint.</span></div>
  <div class="kv"><span class="k">Required Status Check</span><span class="v">GitHub branch protection / Ruleset rule that disables the Merge button whenever a designated CI job exits non-zero.</span></div>
  <div class="kv"><span class="k"><code>CODEOWNERS</code></span><span class="v">GitHub file mapping sensitive configs like <code>lighthouserc.json</code> to designated reviewers so budgets cannot be silently loosened.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Pair deterministic byte caps with timing metrics:</strong> Compressed JS/image KB and request count have <strong>0% variance</strong> (Demo 1: <code>0.0 KB</code> spread vs <code>107 ms</code> TBT spread), making them ideal hard <code>error</code> gates alongside median <code>LCP</code> and <code>CLS</code>.</li>
  <li><strong>Never trust a single run or LHCI&#39;s <code>optimistic</code> default:</strong> Run an odd <code>numberOfRuns</code> (3 or 5) and explicitly configure <code>aggregationMethod: &quot;median-run&quot;</code> (or <code>&quot;median&quot;</code>) so one noisy spike does not false-fail clean PRs and one lucky run does not hide regressions (Demo 2: <code>median</code> scored <code>3/3</code>).</li>
  <li><strong>Audit production builds in three clean stages:</strong> Always run <code>lhci autorun</code> (<code>collect &rarr; assert &rarr; upload</code>) against <code>npm run build &amp;&amp; npm run start</code>, print route-by-route diffs against <code>main</code>, and preserve HTML/JSON artifacts with <code>if: always()</code> (Demo 3).</li>
  <li><strong>Roll out blocking with a Ratchet Budget:</strong> Observe in <code>warn</code> mode first, enforce <code>baseline + 10%</code> as <code>error</code> (Demo 4: <code>0/17</code> healthy PRs wrongly blocked vs <code>16/17</code> under Strict Day-1), and tighten ceilings after every optimization sprint.</li>
  <li><strong>Protect your budgets and your privacy:</strong> Lock <code>lighthouserc.json</code> behind <code>.github/CODEOWNERS</code>, never skip a Required Check with a <code>paths:</code> filter, and use private <code>filesystem</code> artifacts instead of <code>temporary-public-storage</code> for non-public pages.</li>
  <li><strong>Connect lab gates to the rest of the stack:</strong> PR Lighthouse CI guards frontend code changes; pair it with backend k6 CI smoke (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-5-ci">Lesson 4.5</a>), regression benchmarks (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-3-thoai-lui">Lesson 12.3</a>), and real-user RUM (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-2-lab-field">Lesson 11.2</a>).</li>
</ul>

<a class="link-card" href="https://web.dev/articles/vitals" target="_blank" rel="noopener">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">web.dev &mdash; Core Web Vitals</span><span class="lc-sub">Official definitions and Good / Needs Improvement / Poor thresholds for LCP, INP, and CLS used in Lighthouse CI assertions.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs &mdash; HTTP &amp; Transfer Compression</span><span class="lc-sub">Reference for HTTP transfer encoding (gzip/Brotli), caching headers, and resource delivery behavior behind byte budgets.</span></span>
</a>
<a class="link-card" href="https://sre.google/workbook/alerting-on-slos/" target="_blank" rel="noopener">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Google SRE Workbook &mdash; Alerting on SLOs</span><span class="lc-sub">How to turn reliability and performance targets into actionable thresholds without causing false-alarm fatigue.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/welcome.html" target="_blank" rel="noopener">
  <span class="lc-ico">🏛️</span>
  <span class="lc-body"><span class="lc-title">AWS Well-Architected &mdash; Reliability Pillar</span><span class="lc-sub">Automated change validation, pre-release gates, and preventing regressions from reaching production.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Engineering &mdash; 18 November 2025 Outage Postmortem</span><span class="lc-sub">Real incident showing how an unchecked generated artifact doubling in size broke production limits &mdash; and why automated size budgets exist.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 11 &middot; Bài 11.4 &middot; Hiệu năng frontend nhập môn</span>
<h2>Tối ưu một lần là cú chạy nước rút; giữ trang nhanh mãi mãi cần một trạm thu phí tự động: Ngân sách hiệu năng và Lighthouse CI</h2>
<p class="lead">Qua <a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-1-cwv">Bài 11.1</a> tới <a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-3-bundle">Bài 11.3</a>, bạn đã biết Core Web Vitals đo cái gì, vì sao điểm Lighthouse trên laptop nhanh là ảo giác, và bundle JavaScript nặng cùng thác request bóp nghẹt trình duyệt di động ra sao. Nhưng gần như đội web nào đi làm cũng va phải cùng một vòng lặp đau đớn sau ba tháng: cả nhóm tốn trọn một tuần cắt 180 KB JS kéo LCP xuống dưới 2 giây, rồi chỉ sáu Pull Request sau có ai đó cài thêm thư viện ngày tháng kèm đủ gói ngôn ngữ và tải lên ảnh PNG thô 440 KB &mdash; trang âm thầm chậm lại thành 5 giây mà không ai hay. Trong bài này, bạn sẽ thiết kế <strong>ngân sách hiệu năng</strong> (<em>performance budget</em>) theo KB, số request và chỉ số thời gian, gắn <strong>Lighthouse CI</strong> chạy tự động trên mỗi PR, triệt tiêu nhiễu runner dùng chung bằng <strong>trung vị nhiều lần chạy</strong>, và bật chốt chặn PR làm chậm trang bằng <strong>ngân sách bánh cóc</strong> kèm bảo vệ <code>CODEOWNERS</code> mà không làm nghẽn cả đội.</p>

<h3>1. Ngân sách hiệu năng theo KB và theo chỉ số: vì sao trần byte 0% nhiễu phải đi cặp với cổng thời gian (Demo 1)</h3>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/react/learn?lessonSlug=rx-14-3-build-deploy">React 14.3 &mdash; Build và deploy: ngân sách bundle và CI/CD</a>, <a href="/courses/nextjs/learn?lessonSlug=nextjs-18-3-it-javascript">Next.js 18.3 &mdash; Gửi ít JavaScript hơn</a> và <a href="/courses/nextjs/learn?lessonSlug=nextjs-18-5-do-trung-thuc">Next.js 18.5 &mdash; Đo, một cách trung thực</a>: các bài đó đã giới thiệu cách cắt giảm bundle và kiểm tra cỡ build cơ bản. Ở đây ta <strong>không</strong> nhắc lại cú pháp React/Next.js &mdash; mà đi sâu vào <strong>kỹ thuật hiệu năng hệ thống</strong>: tách ngân sách byte tất định (0% nhiễu) khỏi ngân sách thời gian dễ nhiễu, cấu hình các luật kiểm (<em>assertion</em>) trong Lighthouse CI, xử lý phương sai trên máy runner dùng chung bằng toán học, và quản trị chốt chặn PR trong thực tế công ty.</p></div>

<p>Phần kiểm SEO tự động trong quy trình CI sẽ học kỹ ở <a href="/courses/seo-analytics">SEO &amp; Analytics</a> (<a href="/courses/seo-analytics/learn?lessonSlug=seo-10-1-kiem-tra-tu-dong">Bài 10.1 &mdash; Kiểm SEO tự động trong CI</a>).</p>

<p><strong>Liên tưởng đời thường &mdash; bàn cân hành lý sân bay và giờ đóng cửa lên máy bay:</strong> Khi ra sân bay quốc tế, bạn gặp hai chốt kiểm rất khác nhau. Chốt 1 là <strong>bàn cân hành lý</strong>: xách tay &le; 7 kg, ký gửi &le; 23 kg, tối đa 2 kiện. Đặt cùng chiếc va-li lên cân mười lần vẫn ra đúng một con số tới từng lạng &mdash; không cãi nhau, không phụ thuộc thời tiết. Đó là <strong>ngân sách theo KB và số lượng tài nguyên</strong> (<em>byte &amp; resource-count budget</em>: <code>JS nén gzip &le; 180 KB</code>, <code>ảnh &le; 200 KB</code>, <code>số request &le; 8</code>). Chốt 2 là <strong>giờ phải có mặt tại cửa ra máy bay</strong> (&le; 25 phút). Dù bạn mang ba-lô rất nhẹ, hôm nào hàng soi chiếu đông thì thời gian đi bộ có thể dao động từ 14 lên 27 phút. Đó là <strong>ngân sách theo chỉ số thời gian</strong> (<em>milestone timing budget</em>: <code>LCP &le; 2.500 ms</code>, <code>TBT &le; 200 ms</code>). Hãng bay khôn ngoan luôn khóa chặt bàn cân trước vì va-li nặng chắc chắn làm chậm cả chuyến bay &mdash; đồng thời bấm giờ có tính đến dao động chứ không hoảng loạn vì một phút kẹt cục bộ.</p>

<p>Giống như SLO (mục tiêu mức dịch vụ) biến câu mơ hồ &ldquo;API phải nhanh&rdquo; thành tiêu chí đạt/không đạt rõ ràng (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-4-tieu-chi">Bài 2.4</a>), <strong>ngân sách hiệu năng</strong> (<em>performance budget</em>) là trần số học lưu ngay trong mã nguồn <em>trước</em> khi code được gộp vào nhánh chính. Mọi đội frontend chuyên nghiệp phân bổ ngân sách thành bốn tầng rõ ràng:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tầng 1 &middot; Cỡ byte truyền mạng (0% nhiễu)</span><span class="lz-v">Khóa dung lượng byte đã nén theo từng loại tài nguyên (<code>resource-summary:script:size</code>, <code>:image:size</code>, <code>:total:size</code>). <strong>Tất định 100%</strong> trên cùng một bản build &mdash; lý tưởng để đặt mức <code>error</code> chặn gộp PR.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 2 &middot; Số lượng tài nguyên (0% nhiễu)</span><span class="lz-v">Khóa tổng số HTTP request hoặc số script bên thứ ba (<code>resource-summary:total:count</code>, <code>:third-party:count</code>). Bắt dính ngay các widget chat, bộ tracking hay bão file font vô tình nhét thêm vào layout.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 3 &middot; Chỉ số mốc trải nghiệm (Nhiễu thấp&ndash;vừa)</span><span class="lz-v">Khóa chỉ số người dùng cảm nhận: <code>largest-contentful-paint</code> (&le; 2.500 ms), <code>cumulative-layout-shift</code> (&le; 0,1), <code>total-blocking-time</code> (&le; 200 ms), <code>server-response-time</code>. Cần lấy <strong>trung vị nhiều lượt</strong> trên runner CI mới đáng tin.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 4 &middot; Điểm tổng hợp (Nhiễu cao nhất)</span><span class="lz-v">Điểm Performance của Lighthouse (<code>categories:performance</code>): giao diện Lighthouse hiển thị <strong>0&ndash;100</strong>, nhưng giá trị trong JSON và <code>minScore</code> của <code>lighthouserc.json</code> tính trên thang <strong>0.00&ndash;1.00</strong> (<code>0.85</code> = 85 điểm &mdash; viết nhầm <code>85</code> khiến cổng CI luôn báo lỗi). Đây là công thức trọng số gộp 5 chỉ số; rất nhạy với rung lắc CPU trên CI và cả khi Lighthouse nâng phiên bản. Nên để mức <code>warn</code> (cảnh báo) hoặc chừa biên rộng.</span></div>
</div>

<table>
  <thead>
    <tr>
      <th>Loại ngân sách</th>
      <th>Mã kiểm trong Lighthouse CI</th>
      <th>Đơn vị</th>
      <th>Độ nhiễu trên CI</th>
      <th>Mức khuyến nghị</th>
      <th>Lỗi phình chậm mà nó bắt được</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Cỡ JS truyền mạng</strong></td>
      <td><code>resource-summary:script:size</code></td>
      <td>Byte (nén gzip/br)</td>
      <td><strong>0% (tất định)</strong></td>
      <td><code>error</code> (chặn cứng)</td>
      <td>Import nguyên gói <code>moment.js</code>, thư viện biểu đồ/editor nặng, vỡ tree-shaking</td>
    </tr>
    <tr>
      <td><strong>Cỡ ảnh truyền mạng</strong></td>
      <td><code>resource-summary:image:size</code></td>
      <td>Byte</td>
      <td><strong>0% (tất định)</strong></td>
      <td><code>error</code> (chặn cứng)</td>
      <td>Tải lên banner PNG/JPEG thô 500 KB quên chuyển WebP/AVIF hoặc quên co kích thước</td>
    </tr>
    <tr>
      <td><strong>Số script bên thứ ba</strong></td>
      <td><code>resource-summary:third-party:count</code></td>
      <td>Số request</td>
      <td><strong>0% (tất định)</strong></td>
      <td><code>error</code> hoặc <code>warn</code></td>
      <td>Gắn thêm mã marketing, khung chat, A/B test vào layout chung mà không báo</td>
    </tr>
    <tr>
      <td><strong>Độ ổn định bố cục</strong></td>
      <td><code>cumulative-layout-shift</code></td>
      <td>Không đơn vị</td>
      <td>Rất thấp</td>
      <td><code>error</code> (<code>&le; 0,1</code>)</td>
      <td>Ảnh thiếu <code>width</code>/<code>height</code>, thanh thông báo chèn trễ đẩy nút bấm nhảy xuống</td>
    </tr>
    <tr>
      <td><strong>Tốc độ hiển thị chính</strong></td>
      <td><code>largest-contentful-paint</code></td>
      <td>Mili-giây</td>
      <td>Trung bình (dùng trung vị)</td>
      <td><code>error</code> (có biên dự phòng)</td>
      <td>Ảnh hero bị giấu sau thác JS, TTFB máy chủ chậm, CSS chặn vẽ</td>
    </tr>
    <tr>
      <td><strong>Thời gian chặn luồng chính</strong></td>
      <td><code>total-blocking-time</code></td>
      <td>Mili-giây</td>
      <td>Vừa&ndash;Cao (nhạy CPU)</td>
      <td><code>warn</code> hoặc <code>error</code> nới biên</td>
      <td>Hydration nặng, <code>JSON.parse</code> cục lớn, vòng lặp đồng bộ làm đơ cú bấm</td>
    </tr>
    <tr>
      <td><strong>Điểm tổng hợp</strong></td>
      <td><code>categories:performance</code></td>
      <td>0,00 &ndash; 1,00</td>
      <td>Cao (tổng hợp)</td>
      <td><code>warn</code> (tham khảo)</td>
      <td>Xu hướng trượt chung trên nhiều chỉ số nhưng không chỉ rõ thủ phạm cụ thể</td>
    </tr>
  </tbody>
</table>

<p><strong>Chi tiết phiên bản hiện đại rất hay nhầm:</strong> Nhiều bài blog cũ giai đoạn 2019&ndash;2022 hướng dẫn tạo tệp <code>budget.json</code> rời rồi truyền cờ <code>--budget-path</code> cho Lighthouse. Thực tế tính năng <code>budget.json</code> / <code>--budget-path</code> (và audit <code>performance-budget</code>) đã bị <strong>gỡ bỏ ở Lighthouse v12</strong> (lưu ý thêm <code>resource-summary</code> từng bị bỏ tạm trong nhánh v11 và được khôi phục lại từ v11.4.0 để hỗ trợ LHCI). Với Lighthouse CI hiện đại (dùng <code>@lhci/cli</code> kèm Lighthouse v10 hoặc v11.4+/v12), hãy khai báo các luật <code>resource-summary:&lt;loại&gt;:size</code> và <code>resource-summary:&lt;loại&gt;:count</code> trực tiếp trong <code>lighthouserc.json</code>. Hãy chú ý thật kỹ đơn vị: tệp <code>budget.json</code> cũ tính bằng kilobyte (<code>200</code>), còn <code>resource-summary:*:size</code> của Lighthouse CI tính bằng <strong>byte</strong> (<code>204800</code> cho 200 KiB).</p>

<p><strong>Demo 1 &mdash; Chứng minh tính tất định 0% nhiễu của ngân sách KB so với độ rung của chỉ số thời gian qua 3 PR trên LabFlow (đo thật):</strong> Trong <code>chay/perf-11-4-lighthouse-ci/01-byte-and-metric-budget-gate.mjs</code> (máy chủ HTTP cục bộ tại <code>127.0.0.1:19736</code> trả tài nguyên nén <code>gzip</code> thật qua <code>node:zlib</code>), ta chấm điểm ba PR liên tiếp trên trang <code>/rooms</code> của LabFlow dưới cùng bộ ngân sách chặn cứng (<code>jsGzip &le; 180 KB</code>, <code>image &le; 200 KB</code>, <code>total &le; 450 KB</code>, <code>requests &le; 8</code>, <code>LCP &le; 2.500 ms</code>, <code>TBT &le; 200 ms</code>, <code>CLS &le; 0,10</code>) với mô hình mạng 4G chậm minh bạch (<code>150 ms RTT</code>, <code>1,6 Mbps &approx; 200 KB/s</code>, <code>8&times;</code> vòng chạy <code>JSON.parse</code>/lọc/sắp xếp thật mô phỏng CPU điện thoại tầm trung): (1) <strong>PR #101</strong> mốc nền sạch; (2) <strong>PR #102</strong> nhồi thêm <code>moment-all-locales.js</code>, <code>chart-full.js</code>, khung chat, tracker và hai ảnh PNG thô chưa preload hero; (3) <strong>PR #103</strong> sửa bằng <code>Intl</code> chuẩn trình duyệt, tải lười biểu đồ, nén WebP và giữ chỗ kích thước ảnh. Cuối script, ta đo lặp lại PR #102 đúng 3 lượt liền nhau để so độ lệch giữa KB và ms.</p>

<p><em>Đo trên máy soạn (macOS arm64, Node v26.8.1), một lần chạy &mdash; máy bạn sẽ khác.</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-11-4-lighthouse-ci/01-byte-and-metric-budget-gate.mjs (trích đoạn lõi)</span>
export const BUDGETS = {
  jsGzipKB: { max: 180, level: &#39;error&#39;, unit: &#39;KB&#39; },
  imageTransferKB: { max: 200, level: &#39;error&#39;, unit: &#39;KB&#39; },
  totalTransferKB: { max: 450, level: &#39;error&#39;, unit: &#39;KB&#39; },
  requestCount: { max: 8, level: &#39;error&#39;, unit: &#39;reqs&#39; },
  ttfbMs: { max: 600, level: &#39;warn&#39;, unit: &#39;ms&#39; },
  lcpMs: { max: 2500, level: &#39;error&#39;, unit: &#39;ms&#39; },
  tbtMs: { max: 200, level: &#39;error&#39;, unit: &#39;ms&#39; },
  cls: { max: 0.1, level: &#39;error&#39;, unit: &#39;&#39; },
};

<span class="tok-comment">// Đo byte nén gzip thật từ 127.0.0.1:19736 + vòng lặp CPU luồng chính thật</span>
const failures = [];
for (const [k, rule] of Object.entries(BUDGETS)) {
  if (metrics[k] &gt; rule.max &amp;&amp; rule.level === &#39;error&#39;) failures.push(&#96;&#36;{k}=&#36;{metrics[k]}&#36;{rule.unit} &gt; &#36;{rule.max}&#36;{rule.unit}&#96;);
}</code></pre>

<div class="out">Host: darwin arm64 | Node v26.8.1
Server: http://127.0.0.1:19736 | Slow-4G model: 150ms RTT, 1.6 Mbps (~200 KB/s), 8x mobile CPU loops
Budgets (error): jsGzip&lt;=180KB, img&lt;=200KB, total&lt;=450KB, reqs&lt;=8, LCP&lt;=2500ms, TBT&lt;=200ms, CLS&lt;=0.1

PR Build                                             | JS(gz)  | Img(KB) | Total   | Reqs | Est LCP | TBT   | CLS  | Gate
-------------------------------------------------------------------------------------------------------------------------
PR #101 (clean baseline)                             | 136.5KB |  92.4KB |   265KB |    6 |   947ms |   0ms | 0.02 | PASS (exit 0)
PR #102 (moment.js + raw PNG + 3rd-party widgets)    | 660.2KB | 498.4KB | 1202.5KB |   11 |  5925ms |  83ms | 0.18 | BLOCK (exit 1)
PR #103 (Intl + lazy chart + WebP + reserved box)    |   172KB | 102.9KB | 311.7KB |    6 |   979ms |   0ms | 0.03 | PASS (exit 0)

Assertion details:
  [PASS] PR #101 (clean baseline) -&gt; all error budgets satisfied (exit=0)
  [FAIL] PR #102 (moment.js + raw PNG + 3rd-party widgets) -&gt; 6 error budget(s) exceeded (exit=1):
         - jsGzipKB=660.2KB &gt; 180KB
         - imageTransferKB=498.4KB &gt; 200KB
         - totalTransferKB=1202.5KB &gt; 450KB
         - requestCount=11reqs &gt; 8reqs
         - lcpMs=5925ms &gt; 2500ms
         - cls=0.18 &gt; 0.1
  [PASS] PR #103 (Intl + lazy chart + WebP + reserved box) -&gt; all error budgets satisfied (exit=0)

Determinism check (3 runs of PR #102): jsGzipKB=[660.2, 660.2, 660.2] (spread=0.0KB -&gt; 0% noise) | TBT=[101, 208, 198]ms (spread=107ms)</div>

<p>Hãy đọc kỹ dòng cuối cùng &mdash; nó gói gọn sự thật kỹ thuật quan trọng nhất của cả bài! Trên cùng một bản build PR #102 không đổi một ký tự nào khi chạy ba lượt liên tiếp, <code>jsGzipKB</code> đo ra đúng <strong><code>[660.2, 660.2, 660.2]</code></strong> &mdash; <strong>biên độ lệch <code>0,0 KB</code> (0% nhiễu)</strong>. Trong khi đó, <code>TBT</code> chạy CPU thật nhảy vọt qua <strong><code>[101, 208, 198] ms</code></strong> (lệch tới <code>107 ms</code>!), vượt ngưỡng <code>200 ms</code> ở lượt 2 nhưng lại lọt qua ở lượt 1 và lượt 3! Còn hiệu quả trước/sau thì rõ như ban ngày: PR #102 vi phạm 6 trần chặn cứng (JS phình <code>136,5 KB &rarr; 660,2 KB</code>, ước lượng LCP di động vọt từ <code>947 ms &rarr; 5.925 ms</code>) nên bị chặn với <code>exit 1</code>; sau khi PR #103 sửa bằng <code>Intl</code>, tải lười biểu đồ và ảnh WebP, JS giảm <strong>3,84&times;</strong> về <code>172,0 KB</code> và LCP hạ <strong>6,05&times;</strong> về <code>979 ms (PASS, exit 0)</code>.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy &mdash; Chỉ chặn PR bằng <code>categories:performance &ge; 0.90</code> mà bỏ qua ngân sách KB.</strong> Hai hậu quả sẽ ập tới ngay tuần đầu: thứ nhất, điểm tổng hợp Lighthouse thường xuyên trồi sụt 3&ndash;8 điểm trên máy runner CI dùng chung dù code chẳng đổi gì, khiến anh em dev bực mình bấm &ldquo;Re-run job&rdquo; cầu may tới lúc xanh; thứ hai, một con số 84/100 không hề nói <em>thứ gì</em> vừa phình to (ảnh PNG 400 KB hay TTFB chậm?). <strong>Cách tránh:</strong> Đặt ngân sách byte &amp; số request (<code>resource-summary:script:size</code>, <code>:image:size</code>, <code>:total:count</code>) cùng <code>CLS</code> làm chốt <code>error</code> cứng cáp, kết hợp với trung vị <code>LCP</code>/<code>TBT</code>, và giữ điểm tổng hợp ở mức <code>warn</code>.</p></div>

<h3>2. Nhiễu trên máy runner dùng chung và cách lấy trung vị nhiều lần chạy: optimistic vs pessimistic vs median (Demo 2)</h3>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-7-3-phuong-sai">GitHub Actions 7.3 &mdash; Cùng một workflow, 100 giây và 160 giây</a> và <a href="/courses/github-actions/learn?lessonSlug=ga-8-2-flake">GitHub Actions 8.2 &mdash; Flake hay hỏng thật, quyết bằng số học</a>: máy ảo dùng chung (<em>shared runner</em>) trên GitHub Actions phải chia nhân CPU vật lý với máy hàng xóm ồn ào (<em>noisy neighbor</em>), nên chạy một lượt đơn lẻ rất dễ nhảy số. Ở đây ta áp trực tiếp vào <strong><code>numberOfRuns</code> và <code>aggregationMethod</code> của Lighthouse CI</strong> để chứng minh bằng số vì sao chọn sai kiểu tổng hợp sẽ làm hỏng cổng kiểm theo hai chiều ngược nhau.</p></div>

<p>Ở các bài trước trong khoá này, ta đã thấy nhiễu runner đánh vào k6 (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-5-ci">Bài 4.5</a>) và độ lệch First View vs Repeat View của phép đo một lượt (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-2-lab-field">Bài 11.2</a>). Giờ ta giải dứt điểm chính bài toán nhiễu đó bên trong Lighthouse CI.</p>

<p><strong>Liên tưởng đời thường &mdash; chấm điểm nhảy cầu Olympic:</strong> Khi năm trọng tài chấm một cú nhảy, hội đồng Olympic bỏ đi điểm cao vống và điểm thấp bất thường rồi lấy mức đồng thuận ở giữa. Nếu bạn đánh rớt vận động viên chỉ vì <em>một</em> điểm thấp nhất (<code>pessimistic</code> &mdash; bi quan), một trọng tài mất tập trung sẽ loại oan nhà vô địch. Ngược lại, nếu bạn cho đậu chỉ vì có <em>một</em> điểm cao nhất (<code>optimistic</code> &mdash; lạc quan), một vận động viên nhảy ẩu ăn may một lượt vẫn đoạt huy chương. Trên máy CI dùng chung, lấy <strong>trung vị</strong> (<em>median</em>) của 3 hoặc 5 lượt làm đúng vai trò đó: bỏ qua cú giật CPU đơn lẻ <em>và</em> không cho lỗi chậm thật ăn may trót lọt.</p>

<p>Lighthouse CI cung cấp bốn chế độ gộp kết quả dưới khoá <code>assert.aggregationMethod</code> (có thể đặt chung cho toàn bộ hoặc riêng từng chỉ số). Hiểu rành mạch bốn chế độ này là ranh giới giữa CI đáng tin và CI &ldquo;đèn giao thông hỏng&rdquo;:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1. Thu N lượt</span><span class="lz-t"><code>numberOfRuns: 3</code> hoặc <code>5</code></span><span class="lz-d">LHCI mở từng URL 3&ndash;5 lượt bằng Chrome không giao diện (<em>headless Chrome</em> &mdash; luôn chọn số lẻ để phần tử chính giữa rõ ràng). Cú giật CPU hàng xóm thường chỉ trúng 1 lượt.</span></div>
<div class="lz-step"><span class="lz-k">2. Sắp xếp &amp; gộp</span><span class="lz-t">Đối chiếu 4 chế độ</span><span class="lz-d"><strong><code>pessimistic</code></strong> chấm lượt tệ nhất (max) &rarr; báo động giả liên tục. <strong><code>optimistic</code></strong> chấm lượt tốt nhất (min) &rarr; lọt lỗi thật im lặng! <strong><code>median</code></strong> lấy trung vị từng chỉ số. <strong><code>median-run</code></strong> chọn đúng 1 lượt nằm gần trung vị của FCP và TTI (<code>first-contentful-paint</code> + <code>interactive</code>) nhất để mọi chỉ số thuộc cùng một dấu vết đồng nhất.</span></div>
<div class="lz-step"><span class="lz-k">3. Ra phán quyết</span><span class="lz-t">PASS / FAIL ổn định</span><span class="lz-d">Với <code>median</code> hoặc <code>median-run</code> qua 5 lượt, một gai nhiễu ở Lượt #1 không thể chặn oan PR sạch, còn một lượt ăn may cũng không cứu nổi PR làm chậm trang.</span></div>
</div>

<p><strong>Demo 2 &mdash; Tranh chấp CPU thật trên máy mô phỏng CI dùng chung: so <code>Lượt #1</code>, <code>pessimistic</code>, <code>optimistic</code> và <code>median (N=5)</code> (đo thật):</strong> Trong <code>chay/perf-11-4-lighthouse-ci/02-noise-median-vs-optimistic-pessimistic.mjs</code> (cổng <code>127.0.0.1:19737</code>, ngân sách <code>LCP &le; 2.200 ms</code>, <code>numberOfRuns = 5</code>), ta tiêm nhiễu tranh chấp CPU thật cấp hệ điều hành bằng <strong>16 luồng <code>node:worker_threads</code> chạy song song</strong> vào các lượt cụ thể &mdash; mô phỏng máy ảo GitHub Actions đụng hàng xóm ồn ào &mdash; trên ba tình huống PR thật: (A) <strong>PR sạch</strong> xui trúng một gai nhiễu ở Lượt #1; (B) <strong>PR thoái lui sát ngưỡng</strong> có 4 lượt thực tế vượt <code>2.200 ms</code> nhưng Lượt #1 may mắn rảnh CPU nên tụt nhẹ xuống dưới <code>2.200 ms</code>; và (C) <strong>PR thoái lui nặng (+1.100 ms)</strong>. Ta chấm điểm chính xác cho cả bốn chiến lược so với sự thật.</p>

<p><em>Đo trên máy soạn (macOS arm64, Node v26.8.1), một lần chạy &mdash; máy bạn sẽ khác.</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-11-4-lighthouse-ci/02-noise-median-vs-optimistic-pessimistic.mjs (trích đoạn lõi)</span>
export const LCP_BUDGET_MS = 2200;
export const RUNS_PER_PR = 5;
export const NOISE_WORKERS = 16; <span class="tok-comment">// làm bão hoà các nhân CPU ở các lượt bị nhiễu</span>

const singleRun = runs[0];
const pessimistic = Math.max(...runs);
const optimistic = Math.min(...runs);
const med = [...runs].sort((a, b) =&gt; a - b)[Math.floor(runs.length / 2)];</code></pre>

<div class="out">Host: darwin arm64 | Node v26.8.1
Target: http://127.0.0.1:19737/rooms | Budget: LCP &lt;= 2200ms | numberOfRuns=5 | Noise=16 CPU workers

A. Clean PR (1 noisy CI spike on Run #1) [Truth: should PASS]
  5 runs (ms): [2218, 1918, 1936, 1953, 1995] | CV=5.5%
  Run #1 only : 2218ms -&gt; FAIL (WRONG!)
  pessimistic : 2218ms -&gt; FAIL (FALSE FAIL!)
  optimistic  : 1918ms -&gt; PASS (correct)
  median (N=5): 1953ms -&gt; PASS (correct)

B. Borderline regression (1 lucky quiet Run #1, 4 noisy/slow runs) [Truth: should FAIL]
  5 runs (ms): [2173, 5484, 2471, 2572, 2881] | CV=38.7%
  Run #1 only : 2173ms -&gt; PASS (WRONG!)
  pessimistic : 5484ms -&gt; FAIL (correct)
  optimistic  : 2173ms -&gt; PASS (FALSE PASS!)
  median (N=5): 2572ms -&gt; FAIL (correct)

C. Severe regression (+1100ms bloat) [Truth: should FAIL]
  5 runs (ms): [3155, 3171, 3364, 3118, 3078] | CV=3.1%
  Run #1 only : 3155ms -&gt; FAIL (correct)
  pessimistic : 3364ms -&gt; FAIL (correct)
  optimistic  : 3078ms -&gt; FAIL (correct)
  median (N=5): 3155ms -&gt; FAIL (correct)

Summary accuracy across all 3 PR scenarios:
  single      : 1/3 correct decisions
  pessimistic : 2/3 correct decisions
  optimistic  : 2/3 correct decisions
  median      : 3/3 correct decisions</div>

<p>Nhìn thẳng vào bảng điểm ấy &mdash; từng điểm yếu lộ nguyên hình bằng con số thật:</p>
<ul>
  <li><strong><code>Run #1 only</code> chỉ đúng <code>1/3</code></strong>: chặn oan PR sạch A (<code>2.218 ms &gt; 2.200 ms</code>) vì dính gai nhiễu đầu tiên, LẠI cho lọt PR chậm B (<code>2.173 ms &le; 2.200 ms</code>) vì Lượt #1 ăn may!</li>
  <li><strong><code>pessimistic</code> đúng <code>2/3</code></strong>: bắt được cả hai lỗi chậm nhưng chặn oan PR sạch A (<code>2.218 ms</code>) chỉ vì một lượt bị hàng xóm chiếm CPU. Ở công ty, chỉ cần tỉ lệ báo động giả 15&ndash;20% là cả đội mất niềm tin và đòi gỡ bỏ CI.</li>
  <li><strong><code>optimistic</code> đúng <code>2/3</code></strong>: cho qua PR sạch A, nhưng để PR thoái lui B chui thẳng vào <code>main</code> (<code>FALSE PASS!</code>) chỉ vì Lượt #1 chạm <code>2.173 ms</code> dù bốn lượt còn lại đều nổ <code>2.471&ndash;5.484 ms</code>!</li>
  <li><strong><code>median (N=5)</code> đúng trọn <code>3/3</code></strong>: <code>1.953 ms (PASS)</code> cho PR sạch A, <code>2.572 ms (FAIL)</code> cho PR chậm B, và <code>3.155 ms (FAIL)</code> cho PR chậm nặng C.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy &mdash; Quên khai báo <code>aggregationMethod</code> trong <code>lighthouserc.json</code>.</strong> Trong <code>@lhci/cli</code>, giá trị mặc định âm thầm của <code>aggregationMethod</code> lại là <strong><code>&quot;optimistic&quot;</code></strong> (tức chỉ cần <em>bất kỳ 1 lượt nào</em> trong 3 hoặc 5 lượt chui lọt dưới trần là bài kiểm xanh!). Mặc định này sinh ra để giảm phàn nàn CI chập chờn, nhưng Demo 2 vừa chứng minh mặt trái chí mạng: một lỗi làm chậm thật có 4/5 lượt rớt vẫn nhận dấu tích xanh nếu 1 lượt ăn may. <strong>Luôn luôn</strong> ghi rõ <code>&quot;aggregationMethod&quot;: &quot;median-run&quot;</code> (hoặc <code>&quot;median&quot;</code>) trong <code>lighthouserc.json</code>, đi kèm số lượt lẻ <code>numberOfRuns</code> (<code>3</code> cho PR thường, <code>5</code> cho trang chủ/thanh toán trọng yếu).</p></div>

<h3>3. Lighthouse CI chạy tự động trên mỗi Pull Request: collect, assert, upload và GitHub Actions (Demo 3)</h3>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-2-4-buoc-ma-thoat">GitHub Actions 2.4 &mdash; Bước, mã thoát, và cái cờ giấu mất cú hỏng</a> và <a href="/courses/github-actions/learn?lessonSlug=ga-5-4-artifact">GitHub Actions 5.4 &mdash; Artifact</a>: cách các bước CI báo đạt/hỏng qua mã thoát khác 0 và giữ tệp báo cáo bằng <code>actions/upload-artifact</code>. Ở đây ta lắp <strong>Lighthouse CI (<code>@lhci/cli</code>)</strong> vào đúng khung đó để canh hiệu năng frontend.</p></div>

<p><strong>Lighthouse CI</strong> (<code>@lhci/cli</code>) là công cụ dòng lệnh mã nguồn mở chính chủ của đội Google Chrome bọc quanh Lighthouse dành riêng cho CI. Thay vì mở DevTools bấm tay từng trang, một câu lệnh duy nhất &mdash; <code>npx @lhci/cli autorun</code> &mdash; tự chạy trọn ba công đoạn trên mọi Pull Request:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1 &middot; Build</span><span class="lz-t">Bản dựng production</span><span class="lz-d">Chạy <code>npm run build</code> (tuyệt đối KHÔNG chạy <code>next dev</code>! Máy chủ dev gửi JS chưa rút gọn, kèm WebSocket tải nóng và biên dịch theo yêu cầu làm sai lệch mọi chỉ số).</span></div>
<div class="lz-step"><span class="lz-k">Bước 2 &middot; collect</span><span class="lz-t">Bật server &amp; đo N&times;URL</span><span class="lz-d">LHCI tự khởi chạy bản build (<code>startServerCommand</code>), đợi dòng log khớp <code>startServerReadyPattern</code>, chạy headless Chrome <code>numberOfRuns</code> lượt cho mỗi URL rồi ghi JSON thô vào <code>.lighthouseci/</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3 &middot; assert</span><span class="lz-t">So trung vị với ngân sách</span><span class="lz-d">Tính <code>median-run</code> / <code>median</code> qua nhiều lượt cho từng URL. Bất kỳ luật <code>error</code> nào bị vượt sẽ trả mã thoát <code>1</code>; luật <code>warn</code> chỉ in cảnh báo và vẫn giữ mã <code>0</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4 &middot; upload</span><span class="lz-t">Lưu báo cáo &amp; diff PR (tuỳ chọn)</span><span class="lz-d"><code>target: &quot;filesystem&quot;</code> chỉ ghi báo cáo HTML/JSON ra <code>.lighthouseci/</code> để tải thành artifact riêng tư (<strong>không</strong> tự đăng bình luận lên PR). Muốn đăng bảng diff từng route lên PR, phải thêm bước đọc <code>.lighthouseci/</code> (cấp quyền <code>pull-requests: write</code>) hoặc dùng máy chủ LHCI tự dựng (<code>target: &quot;lhci&quot;</code>) kèm <code>LHCI_GITHUB_APP_TOKEN</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5 &middot; Gate</span><span class="lz-t">Cổng kiểm bắt buộc</span><span class="lz-d">GitHub Rulesets khoá nút Merge mỗi khi job thoát khác 0, buộc tác giả tối ưu xong rồi mới được gộp vào <code>main</code>.</span></div>
</div>

<p>Dưới đây là tệp <code>lighthouserc.json</code> chuẩn thực chiến cho một ứng dụng Next.js + Express như LabFlow hoặc <code>cuongthai.com</code>. Chú ý từng thiết lập có chủ đích: <code>numberOfRuns: 3</code>, <code>--no-sandbox</code> cho container Linux trên CI đi kèm <code>--disable-dev-shm-usage</code> (tránh Chrome làm tràn bộ nhớ dùng chung <code>/dev/shm</code> &mdash; vốn thường chỉ cấp mặc định 64 MB trong container Linux/Docker &mdash; gây sập tab <em>&ldquo;Aw, Snap!&rdquo;</em>), khai báo rõ <code>aggregationMethod: &quot;median-run&quot;</code>, tách trần byte &amp; CLS vào <code>&quot;error&quot;</code>, đẩy điểm tổng hợp và TBT nhạy CPU sang <code>&quot;warn&quot;</code>, và dùng <code>&quot;target&quot;: &quot;filesystem&quot;</code> để ảnh chụp trang nội bộ không bao giờ lọt ra đường dẫn công khai <em>(tệp cấu hình này và workflow GitHub Actions kế tiếp không chạy trên máy soạn vì không cài Chrome/<code>@lhci/cli</code>; luồng <code>collect &rarr; assert &rarr; upload</code> tương đương đã chạy thật ở Demo 3 ngay bên dưới)</em>:</p>

<pre><code class="language-json">{
  &quot;ci&quot;: {
    &quot;collect&quot;: {
      &quot;startServerCommand&quot;: &quot;npm run start -- -p 3000&quot;,
      &quot;startServerReadyPattern&quot;: &quot;Ready in|Listening on&quot;,
      &quot;startServerReadyTimeout&quot;: 30000,
      &quot;url&quot;: [
        &quot;http://127.0.0.1:3000/&quot;,
        &quot;http://127.0.0.1:3000/rooms&quot;,
        &quot;http://127.0.0.1:3000/rooms/lab-a101&quot;
      ],
      &quot;numberOfRuns&quot;: 3,
      &quot;settings&quot;: {
        &quot;chromeFlags&quot;: &quot;--no-sandbox --disable-dev-shm-usage&quot;
      }
    },
    &quot;assert&quot;: {
      &quot;aggregationMethod&quot;: &quot;median-run&quot;,
      &quot;assertions&quot;: {
        &quot;resource-summary:script:size&quot;: [&quot;error&quot;, { &quot;maxNumericValue&quot;: 184320 }],
        &quot;resource-summary:image:size&quot;: [&quot;error&quot;, { &quot;maxNumericValue&quot;: 225280 }],
        &quot;resource-summary:total:size&quot;: [&quot;error&quot;, { &quot;maxNumericValue&quot;: 512000 }],
        &quot;resource-summary:third-party:count&quot;: [&quot;error&quot;, { &quot;maxNumericValue&quot;: 3 }],
        &quot;largest-contentful-paint&quot;: [&quot;error&quot;, { &quot;maxNumericValue&quot;: 2500 }],
        &quot;cumulative-layout-shift&quot;: [&quot;error&quot;, { &quot;maxNumericValue&quot;: 0.1 }],
        &quot;total-blocking-time&quot;: [&quot;warn&quot;, { &quot;maxNumericValue&quot;: 200 }],
        &quot;categories:performance&quot;: [&quot;warn&quot;, { &quot;minScore&quot;: 0.85 }]
      }
    },
    &quot;upload&quot;: {
      &quot;target&quot;: &quot;filesystem&quot;,
      &quot;outputDir&quot;: &quot;./.lighthouseci&quot;
    }
  }
}</code></pre>

<p>Và đây là tệp workflow GitHub Actions đi kèm <code>.github/workflows/lighthouse-ci.yml</code> (chú ý quyền tối thiểu <code>permissions: contents: read</code>, giới hạn thời gian <code>timeout-minutes: 10</code> tránh treo job, và <code>if: always()</code> cho bước tải artifact để dev mở được báo cáo HTML chi tiết ngay cả khi PR đỏ; lưu ý vì <code>target: &quot;filesystem&quot;</code> chỉ xuất báo cáo ra artifact riêng tư và workflow chỉ xin <code>contents: read</code> nên sẽ <strong>không</strong> có bình luận nào xuất hiện trên PR &mdash; muốn đăng bảng diff lên PR phải thêm bước đọc <code>.lighthouseci/</code> với quyền <code>pull-requests: write</code> hoặc dùng <code>target: &quot;lhci&quot;</code> kèm <code>LHCI_GITHUB_APP_TOKEN</code> &mdash; <em>workflow minh hoạ không chạy trong bài; xem Demo 3 bên dưới cho lần chạy thật</em>):</p>

<pre><code class="language-yaml">name: Lighthouse CI Budget Gate
on:
  pull_request:
    branches: [main]

permissions:
  contents: read

jobs:
  lhci:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
      - run: npm ci
      - run: npm run build
        env:
          NEXT_TELEMETRY_DISABLED: &quot;1&quot;
      - name: Chạy Lighthouse CI (collect -&gt; assert -&gt; upload)
        run: npx --yes @lhci/cli@0.14.x autorun
      - name: Tải lên báo cáo HTML &amp; JSON của Lighthouse
        if: always()
        uses: actions/upload-artifact@v4
        with:
          name: lighthouse-ci-reports
          path: .lighthouseci/
          retention-days: 14</code></pre>

<div class="note-ct"><strong>Liên hệ kiến trúc thật của <code>cuongthai.com</code>:</strong> Trên <code>cuongthai.com</code>, ảnh Docker được build ở máy nhà (12 nhân / 31 GB RAM) hoặc CI rồi mới đẩy lên registry để VPS 6 GB chỉ kéo về tráo &mdash; vì build Next.js ngay trên VPS từng bị Linux OOM killer giết (<code>exit 137</code>) và tụt đĩa (<code>no space left on device</code> ngày 18/08/2026). Sau sự cố bản dựng cũ ngày 02/07/2026 làm route <code>/api/v1/gifs</code> trả 404 ngoài production, web đã thêm cửa smoke-test sau deploy. Chạy Lighthouse CI trên <code>next build &amp;&amp; next start</code> trong CI chính là <strong>mảnh ghép kiểm trước deploy cho phía frontend</strong>: trước khi ảnh Next.js kịp đẩy lên registry và kéo về VPS 6 GB, CI đã chứng minh các route cốt lõi nằm gọn trong trần KB JS/ảnh và ngưỡng Core Web Vitals.</div>

<p><strong>Demo 3 &mdash; Chạy thật trọn vòng 3 chặng <code>collect &rarr; assert &rarr; upload</code> trên 3 route của LabFlow (đo thật):</strong> Trong <code>chay/perf-11-4-lighthouse-ci/03-lhci-pipeline-pr-gate.mjs</code> (máy chủ cục bộ tại <code>127.0.0.1:19738</code>), ta chạy đúng vòng đời LHCI trên ba route (<code>/</code>, <code>/rooms</code>, <code>/rooms/lab-a101</code>) với <code>numberOfRuns = 3</code>, <code>aggregationMethod = &quot;median&quot;</code>, 4 luật <code>error</code> (<code>script:size &le; 130.000 B</code>, <code>image:size &le; 220.000 B</code>, <code>LCP &le; 2.500 ms</code>, <code>CLS &le; 0,10</code>) và 1 luật <code>warn</code> (<code>TBT &le; 200 ms</code>). Lượt đầu chạy <strong>PR #208 commit 1</strong> (nhét thêm thư viện ngày+biểu đồ nặng và ảnh PNG thô vào <code>/rooms</code>) &mdash; cổng chặn bằng mã thoát <code>1</code> và ghi tệp <code>lhci-report.json</code> + bảng bình luận PR <code>pr-comment.md</code> so thẳng với <code>main</code>. Sau đó tác giả đẩy <strong>PR #208 commit 2</strong> (tải lười biểu đồ, đổi sang <code>Intl</code>, ảnh WebP và khung <code>aspect-ratio</code>) &mdash; chính đường ống đó chuyển xanh với mã thoát <code>0</code>.</p>

<p><em>Đo trên máy soạn (macOS arm64, Node v26.8.1), một lần chạy &mdash; máy bạn sẽ khác.</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-11-4-lighthouse-ci/03-lhci-pipeline-pr-gate.mjs (trích đoạn lõi)</span>
export const LHCI_CONFIG = {
  ci: {
    collect: { urls: [&#39;/&#39;, &#39;/rooms&#39;, &#39;/rooms/lab-a101&#39;], numberOfRuns: 3 },
    assert: {
      aggregationMethod: &#39;median&#39;,
      assertions: {
        &#39;resource-summary:script:size&#39;: [&#39;error&#39;, { maxNumericValue: 130_000 }],
        &#39;resource-summary:image:size&#39;: [&#39;error&#39;, { maxNumericValue: 220_000 }],
        &#39;largest-contentful-paint&#39;: [&#39;error&#39;, { maxNumericValue: 2500 }],
        &#39;cumulative-layout-shift&#39;: [&#39;error&#39;, { maxNumericValue: 0.1 }],
        &#39;total-blocking-time&#39;: [&#39;warn&#39;, { maxNumericValue: 200 }],
      },
    },
  },
};
<span class="tok-comment">// Tham số dòng lệnh hỗ trợ --mode=fail (trả mã hệ điều hành 1) và --mode=pass (trả mã 0)</span></code></pre>

<div class="out">Host: darwin arm64 | Node v26.8.1
Pipeline: lhci autorun (collect -&gt; assert -&gt; upload) | Port 127.0.0.1:19738 | numberOfRuns=3 | aggregation=median

=== PR #208 commit 1 (added heavy date+chart lib &amp; raw PNG on /rooms) ===
| Route | JS (gz) vs main | Img vs main | Median LCP | Median TBT | CLS | Status |
|---|---:|---:|---:|---:|---:|---|
| / | 74.8KB (0.0KB) | 80.1KB (0.0KB) | 1314ms | 26ms | 0.02 | PASS |
| /rooms | 177.2KB (+91.0KB) | 277.8KB (+169.8KB) | 3074ms | 250ms | 0.14 | FAIL |
| /rooms/lab-a101 | 79.7KB (0.0KB) | 116.1KB (-0.1KB) | 1524ms | 27ms | 0.02 | PASS |
lhci assert -&gt; 4 error(s), 1 warning(s) -&gt; CI EXIT CODE 1 (PR BLOCKED)
  [error] /rooms | resource-summary:script:size: median=181432 &gt; max=130000
  [error] /rooms | resource-summary:image:size: median=284490 &gt; max=220000
  [error] /rooms | largest-contentful-paint: median=3074 &gt; max=2500
  [error] /rooms | cumulative-layout-shift: median=0.14 &gt; max=0.1
  [warn]  /rooms | total-blocking-time: median=250 &gt; max=200
Artifacts written: lhci-report.json (1574 bytes), pr-comment.md

=== PR #208 commit 2 (lazy chart + Intl + WebP + aspect-ratio box) ===
| Route | JS (gz) vs main | Img vs main | Median LCP | Median TBT | CLS | Status |
|---|---:|---:|---:|---:|---:|---|
| / | 74.8KB (0.0KB) | 80.1KB (0.0KB) | 1299ms | 11ms | 0.02 | PASS |
| /rooms | 86.2KB (0.0KB) | 107.8KB (-0.2KB) | 1549ms | 61ms | 0.03 | PASS |
| /rooms/lab-a101 | 79.6KB (0.0KB) | 116.0KB (-0.1KB) | 1524ms | 27ms | 0.02 | PASS |
lhci assert -&gt; 0 errors, 0 warning(s) -&gt; CI EXIT CODE 0 (PR READY TO MERGE)
Artifacts written: lhci-report.json (808 bytes), pr-comment.md</div>

<p>Hãy xem bảng bình luận PR đó hữu ích tới mức nào cho người mở PR #208. Thay vì dấu X đỏ khó hiểu kiểu &ldquo;Điểm hiệu năng 74 &lt; 85&rdquo;, bảng chỉ đích danh route gây lỗi (<code>/rooms</code>, trong khi <code>/</code> và <code>/rooms/lab-a101</code> giữ nguyên <code>0,0 KB</code>) cùng chính xác phần phình ra (<code>+91,0 KB</code> JS nén gzip, <code>+169,8 KB</code> ảnh, <code>CLS = 0,14</code>). Chỉ sau một commit sửa, trung vị LCP của <code>/rooms</code> tụt gần một nửa (<code>3.074 ms &rarr; 1.549 ms</code>), trung vị TBT giảm <strong>4,10&times;</strong> (<code>250 ms &rarr; 61 ms</code>), và PR tự động xanh mà tech lead chẳng cần tốn một dòng nhắc nhở.</p>

<h3>4. Chặn PR làm chậm trang: triển khai theo bậc, ngân sách bánh cóc và chống sửa lén (Demo 4)</h3>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-14-1-cong-chat-luong">GitHub Actions 14.1 &mdash; Cổng chất lượng: check bắt buộc, job tổng hợp, paths, ruleset và merge queue</a>: cách GitHub Rulesets khoá nút Merge bằng Required Status Check và bẫy treo PR khi gắn <code>paths:</code>. Ở đây ta đi sâu vào <strong>kỹ thuật triển khai chốt chặn hiệu năng</strong>: vì sao bật ngưỡng chuẩn Google ngay ngày đầu sẽ phản tác dụng trên dự án cũ, cách <strong>ngân sách bánh cóc</strong> giải bài toán đó, và cách chặn PR tự ý nới ngưỡng.</p></div>

<p>Thử đặt mình vào kỳ thực tập OJT: bạn nhận bảo trì một web cũ đang có trang chủ <code>LCP = 2.700 ms</code> và <code>JS = 210 KB</code>. Nếu sáng thứ Hai bạn hăng hái đặt thẳng trần sách giáo khoa của Google (<code>2.500 ms</code> và <code>180 KB</code>) ở mức <code>&quot;error&quot;</code> trong <code>lighthouserc.json</code>, thì <strong>mọi Pull Request của cả công ty</strong> &mdash; kể cả PR sửa một lỗi chính tả &mdash; đều đỏ lòm ngay lập tức! Chưa tới 48 giờ, cả nhóm sẽ phẫn nộ và tắt luôn workflow của bạn.</p>

<p>Thay vì vậy, kỹ sư hiệu năng triển khai chặn PR bằng <strong>ngân sách bánh cóc</strong> (<em>ratchet budget</em> &mdash; giống sợi dây rút nhựa: chỉ cho phép siết chặt dần vào trong chứ không để bung ngược ra ngoài):</p>

<ol>
  <li><strong>Tuần 1&ndash;2 &mdash; Quan sát (chỉ để <code>warn</code>):</strong> Chạy LHCI trên mọi PR ở chế độ cảnh báo. Thu 20&ndash;30 lần chạy trên chính máy runner của công ty để biết mốc nền thật và dải nhiễu tự nhiên.</li>
  <li><strong>Tuần 3 &mdash; Khoá nấc bánh cóc đầu tiên (<code>mốc nền + 10%</code> ở mức <code>error</code>):</strong> Đặt trần chặn cứng bằng khoảng <code>mốc nền hiện tại + 10% biên dự phòng</code> (vd <code>2.700 &rarr; 2.970 ms</code> LCP, <code>210 &rarr; 231 KB</code> JS) rồi đánh dấu job là <strong>Required Status Check</strong> (bài kiểm bắt buộc). PR bình thường đi qua mượt mà; PR làm phình trang thật bị chặn ngay tại cửa.</li>
  <li><strong>Mỗi sprint tối ưu &mdash; Siết chặt nấc bánh cóc:</strong> Khi một sprint tối ưu kéo JS từ <code>210 KB &rarr; 176 KB</code> và LCP từ <code>2.700 ms &rarr; 2.410 ms</code>, hãy hạ ngay trần trong <code>lighthouserc.json</code> xuống <code>194 KB</code> và <code>2.500 ms</code> ngay trong chính PR đó để thành quả không bao giờ bị trôi mất.</li>
  <li><strong>Khoá tệp luật bằng <code>CODEOWNERS</code>:</strong> Đưa <code>lighthouserc.json</code> và <code>.github/workflows/lighthouse-ci.yml</code> vào <code>.github/CODEOWNERS</code> giao cho <code>@org/perf-owners</code> (hoặc tech lead) để không ai có thể lén nới ngân sách khi chưa được duyệt.</li>
</ol>

<p><strong>Demo 4 &mdash; So triển khai Chặt ngày đầu vs Bánh cóc qua 20 PR thật, kèm bộ soát sửa lén ngân sách (tính toán thật):</strong> Trong <code>chay/perf-11-4-lighthouse-ci/04-rollout-and-budget-tamper-audit.mjs</code>, Phần A chạy lại 20 PR thực tế trên một ứng dụng cũ xuất phát từ <code>LCP = 2.700 ms</code>, <code>JS = 210 KB</code> (gồm 17 PR tính năng/sửa lỗi/tối ưu bình thường và 3 PR làm chậm thật). Phần B đọc chênh lệch cấu hình <code>lighthouserc.json</code> và kiểm xem hành động nới ngưỡng có chữ ký của <code>@org/perf-owners</code> hay không.</p>

<p><em>Chạy trên máy soạn (macOS arm64, Node v26.8.1).</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-11-4-lighthouse-ci/04-rollout-and-budget-tamper-audit.mjs (trích đoạn lõi)</span>
export const BASELINE_LCP_MS = 2700;
export const BASELINE_JS_KB = 210;
export const HEADROOM_PCT = 0.1;

<span class="tok-comment">// Soát mọi PR xoá luật kiểm, hạ error-&gt;warn, hoặc tăng maxNumericValue</span>
const hasOwnerApproval = approvals.some((a) =&gt; codeowners.includes(a));
if (loosenings.length &gt; 0 &amp;&amp; !hasOwnerApproval) return { status: &#39;TAMPER_BLOCKED&#39;, exitCode: 1, loosenings };</code></pre>

<div class="out">Host: darwin arm64 | Node v26.8.1
=== Part A: Rollout strategy on legacy app (baseline LCP=2700ms, JS=210KB, 20 PRs) ===

1. Strict Day-1 (Google 2500ms / 180KB)
  Blocked total: 19/20 | Real regressions caught: 3/3 | Healthy PRs wrongly blocked: 16/17
2. Ratchet (baseline + 10%: 2970ms / 231KB)
  Blocked total: 3/20 | Real regressions caught: 3/3 | Healthy PRs wrongly blocked: 0/17

=== Part B: Governance &amp; tamper detection on lighthouserc.json (CODEOWNERS = @org/perf-owners) ===

PR #412 (sneaky edit: raised LCP 2500-&gt;4500 &amp; downgraded script to warn, no owner)
  Verdict: TAMPER_BLOCKED (exit=1)
  Change : DOWNGRADED &quot;resource-summary:script:size&quot; from &quot;error&quot; -&gt; &quot;warn&quot;
  Change : RAISED &quot;largest-contentful-paint&quot; maxNumericValue 2500 -&gt; 4500
PR #413 (approved feature: WebRTC SDK +35KB script, signed by @org/perf-owners)
  Verdict: APPROVED_EXCEPTION (exit=0)
  Change : RAISED &quot;resource-summary:script:size&quot; maxNumericValue 130000 -&gt; 165000</div>

<p>So trực diện hai dòng ở Phần A: bật ngưỡng Chặt ngày đầu khoá tới <strong><code>19/20</code></strong> PR &mdash; chặn oan <strong><code>16/17</code> PR lành mạnh</strong>! Còn ngân sách Bánh cóc (<code>mốc nền + 10%</code>) bắt trọn đúng <strong><code>3/3</code> PR thoái lui thật</strong> trong khi chặn oan <strong><code>0/17</code> PR lành mạnh</strong>. Phần B cho thấy vì sao quản trị là chốt khoá cuối cùng: PR #412 định &ldquo;bịt miệng CI&rdquo; bằng cách tăng LCP từ <code>2.500 &rarr; 4.500 ms</code> và hạ cỡ JS từ <code>error &rarr; warn</code> không có chữ ký người phụ trách (<code>TAMPER_BLOCKED, exit=1</code>), còn PR #413 công khai giải trình cần thêm <code>+35 KB</code> cho WebRTC SDK và có <code>@org/perf-owners</code> phê duyệt (<code>APPROVED_EXCEPTION, exit=0</code>).</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy &mdash; Gắn bộ lọc <code>paths: [&#39;frontend/**&#39;]</code> lên một Required Status Check, hoặc để ai cũng tự sửa được <code>lighthouserc.json</code>.</strong> Thứ nhất, nếu <code>lhci</code> là bài kiểm bắt buộc trong GitHub Rulesets mà bạn đặt <code>paths:</code> dưới <code>on.pull_request</code>, mọi PR chỉ sửa thư mục <code>backend/</code> sẽ bỏ qua hoàn toàn workflow &mdash; làm PR treo vĩnh viễn ở trạng thái <em>&ldquo;Expected &mdash; Waiting for status to be reported&rdquo;</em>! (Hãy kiểm đường dẫn đổi bên trong bước của job hoặc dùng job tổng hợp như đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-14-1-cong-chat-luong">GitHub Actions 14.1</a>.) Thứ hai, nếu không khoá <code>lighthouserc.json</code> bằng <code>.github/CODEOWNERS</code>, khi chạy deadline chắc chắn sẽ có người nới trần lên 999 KB &ldquo;cho qua tạm&rdquo; rồi quên luôn.</p></div>

<h3>5. Tình huống &ldquo;Nếu&hellip; thì sao?&rdquo;, sự cố thật và góc kẻ xấu / bảo mật</h3>

<p><strong>Ba tình huống &ldquo;Nếu&hellip; thì sao?&rdquo; chắc chắn gặp khi đi làm hoặc làm đồ án SWP391:</strong></p>
<ul>
  <li><strong>Nếu một tính năng nghiệp vụ thật sự cần thư viện 40 KB (vd lịch đặt phòng LabFlow tương tác hoặc SDK gọi video)?</strong> Ngân sách hiệu năng là <em>công cụ buộc phải cân nhắc đánh đổi</em>, không phải bức tường cấm phát triển. Đi đúng 3 bước: (1) tải lười (<em>lazy-load</em>) chỉ trên route/nút bấm thật sự cần để không làm phình trang chủ; (2) soát xem có thể gỡ bỏ thư viện cũ tương đương để giữ tổng KB đi ngang không; (3) nếu trang chính bắt buộc phải tăng, mở một PR điều chỉnh ngân sách công khai, giải trình giá trị người dùng và xin <code>CODEOWNERS</code> duyệt (như PR #413 ở Demo 4).</li>
  <li><strong>Nếu trang quan trọng nằm sau màn hình đăng nhập (vd bảng điều khiển đặt phòng sinh viên)?</strong> Tuyệt đối không trỏ CI vào tài khoản thật hay CSDL production (nhớ sự cố <code>10/10/2026</code> của <code>cuongthai.com</code> khi chạy test dính khoá R2/email thật làm rác lên bucket production!). Hãy nạp dữ liệu mẫu (<em>seed</em>) một tài khoản thử nghiệm cô lập trong CSDL cục bộ/CI, rồi cấu hình <code>collect.puppeteerScript</code> của LHCI để tự đăng nhập và lấy cookie phiên trước khi đo các route sau đăng nhập.</li>
  <li><strong>Nếu Lighthouse CI xanh rì trên mọi PR, nhưng LCP thực địa CrUX của người dùng thật lại đỏ?</strong> Nhớ lại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-2-lab-field">Bài 11.2</a>: LHCI chỉ chạy trên localhost với CSDL nhỏ và không có tải đồng thời. Nó không thể thấy lỗi cấu hình cache Cloudflare (như vụ nginx nuốt <code>Cache-Control</code> trên <code>cuongthai.com</code>), truy vấn PostgreSQL chậm khi đông sinh viên giờ trưa, hay script bên thứ ba được marketing gắn thêm qua Google Tag Manager trực tiếp trên production. Vì thế đội trưởng thành luôn ghép đủ bộ ba: <strong>Lighthouse CI trên PR</strong> (bắt lỗi phình code frontend) + <strong>k6 chạy đêm trên staging</strong> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-5-ci">Bài 4.5</a>) + <strong>RUM thực địa</strong> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-2-lab-field">Bài 11.2</a>).</li>
</ul>

<p><strong>Sự cố thật chứng minh vì sao phải có chốt kiểm cỡ tệp &amp; hành vi trước khi phát hành:</strong></p>
<ul>
  <li><strong>Sự cố Cloudflare toàn cầu (18/11/2025, <a href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">Cloudflare Engineering Postmortem</a>):</strong> Một thay đổi quyền truy cập CSDL làm tệp cấu hình &ldquo;feature file&rdquo; của Bot Management sinh ra dòng trùng, phình gần gấp đôi kích thước và vượt giới hạn cấp phát trước 200 feature trong proxy lõi FL2 viết bằng Rust &mdash; gây lỗi 5xx diện rộng từ 11:20 UTC tới khi hồi phục hoàn toàn lúc 17:06 UTC. Bài học chính Cloudflare tự rút ra khớp thẳng với ngân sách bundle frontend: <em>không bao giờ mặc định tệp do hệ thống mình tự sinh ra sẽ luôn nằm trong giới hạn an toàn</em> &mdash; phải tự động kiểm tra cỡ và số lượng của thành phẩm trước khi phát hành.</li>
  <li><strong>Hai sự cố bản dựng thật của <code>cuongthai.com</code> (02/07/2026 &amp; 18/08/2026):</strong> Ngày <code>02/07/2026</code>, một bản build dựng dở thiếu route <code>/api/v1/gifs</code> lọt lên production gây 404; ngày <code>18/08/2026</code>, dựng nhầm Dockerfile nền Alpine/musl cho engine Prisma bản glibc nên build xanh, đẩy xanh, tráo xanh rồi API chết 502 khoảng 7 phút. Cả hai vụ chứng minh cùng một chân lý cốt lõi của Lighthouse CI: <em>lệnh biên dịch xanh chỉ kiểm tra cú pháp, KHÔNG đảm bảo ứng dụng chạy ổn</em> &mdash; bắt buộc phải khởi chạy thành phẩm thật và kiểm tra bằng HTTP trước khi gộp hay phát hành.</li>
</ul>

<p><strong>Góc kẻ xấu, bảo mật và rò rỉ dữ liệu trong Lighthouse CI:</strong></p>
<ul>
  <li><strong>Rò rỉ trang nội bộ qua <code>target: &quot;temporary-public-storage&quot;</code>:</strong> Rất nhiều bài hướng dẫn nhanh khuyên đặt <code>&quot;target&quot;: &quot;temporary-public-storage&quot;</code> trong <code>lighthouserc.json</code>. Toàn bộ báo cáo đó &mdash; bao gồm ảnh chụp màn hình toàn trang, chữ trên DOM và mọi URL request &mdash; được tải lên một <strong>đường dẫn Google Cloud Storage công khai ai có link cũng mở được</strong>! Nếu CI đo trang staging có email người dùng thật, bảng giá chưa công bố hay token trên query string, dữ liệu lộ ngay ra ngoài. <strong>Cách phòng:</strong> Dùng <code>&quot;target&quot;: &quot;filesystem&quot;</code> + artifact riêng tư của GitHub Actions (hoặc máy chủ LHCI tự host có xác thực), và chỉ đo trên dữ liệu giả lập.</li>
  <li><strong>Sửa lén ngân sách và vô hiệu hoá chốt CI:</strong> Một thành viên vội deadline (hoặc PR độc hại trên repo mã nguồn mở) có thể âm thầm tăng <code>maxNumericValue</code>, đổi <code>&quot;error&quot;</code> thành <code>&quot;warn&quot;</code>, hoặc gắn <code>|| true</code> sau lệnh chạy CI. <strong>Cách phòng:</strong> Khoá <code>lighthouserc.json</code> và <code>.github/workflows/</code> bằng <code>.github/CODEOWNERS</code> + luật Branch Protection bắt buộc chủ sở hữu duyệt (đã chứng minh ở Demo 4 Phần B).</li>
  <li><strong>Phình nặng và cài mã độc qua script bên thứ ba (<em>supply-chain</em>):</strong> Nếu trang nhúng script từ tên miền quảng cáo/chat/analytics bên ngoài mà không khoá chặt, chỉ một bản cập nhật phía đối tác (hoặc CDN đối tác bị chiếm quyền) cũng đủ bơm thêm hàng trăm KB JS &mdash; thậm chí mã trộm thông tin &mdash; mà kho mã của bạn không hề có commit nào. <strong>Cách phòng:</strong> Đặt trần <code>resource-summary:third-party:count</code> trong LHCI, áp Content Security Policy (CSP) &amp; Subresource Integrity (SRI) (<a href="/courses/react/learn?lessonSlug=rx-14-3-build-deploy">React 14.3</a>), và giám sát RUM production để bắt cú nhảy bất thường sau deploy.</li>
</ul>

<h3>Ở công ty làm thế nào</h3>

<p>Trong các công ty sản phẩm (thương mại điện tử, nền tảng SaaS) lẫn công ty outsourcing như FPT Software, chốt chặn hiệu năng frontend được tách tầng theo tốc độ phản hồi và độ nhiễu để dev không phải ngồi chờ 10 phút cho một commit nhỏ:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Chốt siêu nhanh tất định (~30 giây) &mdash; So cỡ bundle &amp; tài nguyên</div><div class="lz-nsub">Chạy ngay sau <code>npm run build</code> trên mọi PR. So cỡ từng chunk nén gzip/brotli với nhánh <code>main</code> (0% nhiễu) và bình luận trực tiếp chênh lệch KB từng route. Chặn ngay các cú nhồi JS/ảnh quá tay.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Cổng Lighthouse CI (~2&ndash;3 phút) &mdash; 3 tới 5 lượt, gộp trung vị</div><div class="lz-nsub">Bật bản build production (hoặc preview URL) cho 3&ndash;5 hành trình cốt lõi (trang chủ, tìm kiếm/danh sách, chi tiết, đặt chỗ/thanh toán). Đặt byte/count/CLS + trung vị LCP mức <code>error</code>; TBT và điểm tổng hợp mức <code>warn</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Quản trị &amp; quy trình ngoại lệ &mdash; CODEOWNERS + Báo cáo trước/sau</div><div class="lz-nsub"><code>lighthouserc.json</code> do tech lead / nhóm phụ trách hiệu năng giữ quyền duyệt. Mọi PR tối ưu đính kèm bảng số đo trung vị trước/sau (như Demo 3) và siết chặt nấc ngân sách bánh cóc ngay trong cùng PR.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Lưới chống thoái lui toàn stack &mdash; Staging đêm + RUM/CrUX thực địa</div><div class="lz-nsub">LHCI phía frontend đi cặp với smoke k6 phía backend (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-5-ci">Bài 4.5</a>), benchmark chống thoái lui (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-3-thoai-lui">Bài 12.3</a>), và RUM thực địa (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-2-lab-field">Bài 11.2</a>) &mdash; gom trọn vào chốt CI của dự án cuối khoá ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-4-bao-cao">Bài 14.4</a>.</div></div></div>
</div>

<h3>Phỏng vấn viên sẽ hỏi</h3>

<ol>
  <li><strong>[Intern / Fresher] &ldquo;Tại sao đội nên đặt ngân sách hiệu năng theo KB (vd JS &le; 180 KB) thay vì chỉ đặt yêu cầu điểm Lighthouse Performance &ge; 90?&rdquo;</strong>
    <br><em>Câu trả lời mẫu:</em> Cỡ JS/ảnh đã nén và số request có tính tất định 100% (0% nhiễu giữa các lần chạy) và chỉ đích danh thứ gì vừa phình to, còn điểm tổng hợp 0&ndash;100 của Lighthouse dễ trồi sụt vài điểm trên máy runner CI dùng chung dù code không đổi. Cách chuẩn là khoá byte/số request và CLS làm chốt <code>error</code> cứng, kết hợp trung vị LCP/TBT, còn điểm tổng hợp để mức <code>warn</code>.
    <br><em>Câu hỏi đào sâu &ldquo;vì sao?&rdquo;:</em> &ldquo;Nếu ngân sách KB có 0% nhiễu thì sao còn cần chạy thêm các chỉ số thời gian như LCP hay CLS làm gì?&rdquo; &rarr; Vì tệp nhỏ vẫn có thể làm chậm trang: một đoạn JS chỉ 10 KB vẫn có thể chặn vẽ hoặc tạo thác gọi API nối tiếp, và một ảnh hero 50 KB thiếu <code>width</code>/<code>height</code> hay nạp sau JS vẫn phá hỏng LCP và CLS.
    <br><em>Lỗi trả lời hay gặp:</em> Nói &ldquo;điểm Lighthouse &ge; 90 là chắc chắn web nhanh cho người dùng&rdquo; mà quên cả nhiễu CI lẫn khoảng cách lab vs thực địa.</li>
  <li><strong>[Junior, 1&ndash;2 năm] &ldquo;Đội mình vừa gắn Lighthouse CI lên GitHub Actions nhưng dev kêu ca suốt vì PR sửa mấy dòng CSS nhỏ cũng bị đỏ ngẫu nhiên. Bạn xử lý thế nào mà không bỏ chốt kiểm?&rdquo;</strong>
    <br><em>Câu trả lời mẫu:</em> Kiểm lần lượt 4 điểm: (1) chắc chắn đo bản build production (<code>next build &amp;&amp; next start</code>), không đo dev server; (2) tăng <code>numberOfRuns</code> lên 3 hoặc 5 và khai báo rõ <code>aggregationMethod: &quot;median-run&quot;</code> thay vì chạy 1 lượt hay dùng <code>pessimistic</code>; (3) giữ byte/số request/CLS ở mức <code>error</code> còn TBT/điểm tổng hợp chuyển sang <code>warn</code> hoặc thêm biên nhiễu đã đo; (4) kiểm xem trần có đang khắt khe hơn mốc nền hiện tại không, nếu có thì chuyển sang bánh cóc <code>mốc nền + 10%</code>.
    <br><em>Câu hỏi đào sâu &ldquo;vì sao?&rdquo;:</em> &ldquo;Sao không đặt <code>aggregationMethod: &quot;optimistic&quot;</code> cho hết báo động giả luôn?&rdquo; &rarr; Vì <code>optimistic</code> cho đậu chỉ cần 1/5 lượt ăn may, để lọt lỗi làm chậm thật vào <code>main</code> (Demo 2 Tình huống B).
    <br><em>Lỗi trả lời hay gặp:</em> Đề xuất gắn <code>continue-on-error: true</code> hoặc <code>|| true</code> &mdash; làm chốt chặn thành vô dụng.</li>
  <li><strong>[Mid, 2&ndash;3 năm] &ldquo;Bạn tiếp nhận một dự án cũ có trang chủ LCP 3,2 giây và JS 380 KB. Bạn bật chặn PR bằng Lighthouse CI thế nào để không làm tắc toàn bộ tiến độ tính năng?&rdquo;</strong>
    <br><em>Câu trả lời mẫu:</em> Triển khai theo bậc bằng ngân sách bánh cóc: chạy 2 tuần ở chế độ <code>warn</code> để đo mốc nền thật và dải nhiễu runner; sau đó bật chặn <code>error</code> ở mức <code>mốc nền + 10%</code> (~3.500 ms LCP, ~418 KB JS) để PR bình thường vẫn gộp trơn tru còn PR phình nặng mới bị chặn ngay; khoá <code>lighthouserc.json</code> bằng <code>CODEOWNERS</code>; rồi siết dần trần sau mỗi sprint tối ưu tới khi đạt ngưỡng Good của Core Web Vitals.
    <br><em>Câu hỏi đào sâu &ldquo;vì sao?&rdquo;:</em> &ldquo;Nếu tính năng mới thật sự cần thêm thư viện 50 KB thì giải quyết ra sao?&rdquo; &rarr; Yêu cầu tải lười khỏi đường tải ban đầu trước; nếu bất khả kháng trên trang chính thì mở PR xin điều chỉnh ngân sách kèm lý do rõ ràng và có <code>CODEOWNERS</code> ký duyệt.
    <br><em>Lỗi trả lời hay gặp:</em> Đặt thẳng trần 2.500 ms mức <code>error</code> ngay ngày đầu, chặn oan hơn 90% PR bình thường và bị quản lý yêu cầu gỡ bỏ.</li>
  <li><strong>[Senior / Staff, 3+ năm] &ldquo;Lighthouse CI trên PR xanh 100% suốt cả tháng, nhưng LCP di động thực địa trên CrUX tháng vừa rồi tăng thêm 700 ms. Điểm mù của Lighthouse CI nằm ở đâu và bạn bịt lại thế nào?&rdquo;</strong>
    <br><em>Câu trả lời mẫu:</em> Lighthouse CI chỉ đo trang chưa đăng nhập, cache trống trên localhost, không có cấu hình CDN/proxy thật, không có CSDL lớn dưới tải giờ cao điểm, không có script marketing bơm qua Tag Manager trên production, và không đo được INP tương tác thật sau khi tải. Để bịt các điểm mù đó, phải ghép LHCI trên PR với: (1) RUM tự dựng (<code>web-vitals</code>) tách phân khúc theo thiết bị, mạng, route và <code>cf-cache-status</code> để báo động trong vài phút sau deploy; (2) load test k6 định kỳ trên staging kiểm TTFB dưới tải; và (3) kiểm trang sau đăng nhập qua <code>puppeteerScript</code> kèm khoá <code>third-party:count</code>.
    <br><em>Câu hỏi đào sâu &ldquo;vì sao?&rdquo;:</em> &ldquo;Tại sao không chạy Lighthouse CI bắn thẳng vào URL production trên mỗi PR?&rdquo; &rarr; Production chưa có code của PR, nhiễu lưu lượng và CDN thật làm kết quả PR rất chập chờn, đồng thời quét liên tục lên production còn làm sai lệch chỉ số analytics kinh doanh.
    <br><em>Lỗi trả lời hay gặp:</em> Coi Lighthouse CI là thay thế hoàn toàn cho RUM và load test backend.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li><strong>Kiểm chứng ngân sách byte tất định vs độ rung thời gian (Demo 1):</strong> Chạy <code>node chay/perf-11-4-lighthouse-ci/01-byte-and-metric-budget-gate.mjs</code>. Xác nhận <code>PR #101</code> và <code>PR #103</code> thoát mã <code>0</code> còn <code>PR #102</code> bị chặn với <code>6 error budget(s) exceeded</code>. Thử hạ tạm <code>BUDGETS.jsGzipKB.max</code> từ <code>180</code> xuống <code>150</code>, chạy lại để thấy <code>PR #103</code> (<code>172,0 KB</code>) bị chặn chính xác 100%, rồi trả về <code>180</code>.</li>
  <li><strong>Thử độ ổn định trung vị dưới nhiễu CPU (Demo 2):</strong> Chạy <code>node chay/perf-11-4-lighthouse-ci/02-noise-median-vs-optimistic-pessimistic.mjs</code>. Ghi lại <code>CV%</code> và số quyết định đúng của <code>single</code>, <code>pessimistic</code>, <code>optimistic</code> và <code>median (N=5)</code>. Thử đổi <code>NOISE_WORKERS</code> từ <code>16</code> về <code>0</code> rồi chạy lại để thấy <code>CV%</code> tụt hẳn khi không có hàng xóm tranh CPU.</li>
  <li><strong>Kiểm tra mã thoát thật &amp; artifact CI (Demo 3):</strong> Chạy <code>node chay/perf-11-4-lighthouse-ci/03-lhci-pipeline-pr-gate.mjs --mode=fail</code> rồi gõ <code>echo &#36;?</code> (macOS/Linux) hoặc <code>&#36;LASTEXITCODE</code> (PowerShell) để kiểm chứng mã thoát hệ điều hành bằng <code>1</code>; sau đó chạy với <code>--mode=pass</code> để kiểm chứng mã thoát bằng <code>0</code>. Mở xem hai tệp vừa sinh là <code>chay/perf-11-4-lighthouse-ci/pr-comment.md</code> và <code>lhci-report.json</code>.</li>
  <li><strong>Lập ngân sách bánh cóc cho dự án của bạn (Demo 4 + <code>perf-log.md</code>):</strong> Chạy <code>node chay/perf-11-4-lighthouse-ci/04-rollout-and-budget-tamper-audit.mjs</code>. Sau đó mở nhật ký <code>perf-log.md</code> của dự án xuyên suốt (tạo ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-4-lab">Bài 0.4</a>) và lập bảng ngân sách <code>lighthouserc.json</code> cho 3 route quan trọng của đề tài bạn chọn với biên <code>mốc nền + 10%</code> &mdash; bạn sẽ triển khai và kiểm thử trọn vẹn ngay ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-5-lab">Lab 11.5</a>!</li>
</ol>
<p><strong>Đạt khi:</strong> Bạn kiểm chứng được mã thoát thật <code>1</code> (PR bị chặn) và <code>0</code> (PR đã sửa) từ <code>03-lhci-pipeline-pr-gate.mjs</code>, nhìn thấy tận mắt biên độ lệch byte <code>0,0 KB</code> so với biên độ lệch thời gian khác 0 ở Demo 1, xác nhận <code>median (N=5)</code> vượt trội hơn <code>single</code>/<code>optimistic</code>/<code>pessimistic</code> ở Demo 2, và đã ghi xong bảng ngân sách bánh cóc 3 route vào <code>perf-log.md</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Performance budget (Ngân sách hiệu năng)</span><span class="v">Trần số học cứng cho dung lượng byte truyền mạng, số request hoặc chỉ số thời gian lưu ngay trong mã nguồn để chặn thoái lui trước khi gộp PR.</span></div>
  <div class="kv"><span class="k">Lighthouse CI (<code>@lhci/cli</code>)</span><span class="v">Công cụ dòng lệnh chính thức tự động hoá Lighthouse trong CI qua ba chặng: <code>collect</code> (thu thập), <code>assert</code> (kiểm ngưỡng) và <code>upload</code> (xuất báo cáo).</span></div>
  <div class="kv"><span class="k">Deterministic budget (Ngân sách tất định)</span><span class="v">Luật kiểm (KB JS nén, KB ảnh, số request) có 0% phương sai trên cùng một bản build, lý tưởng để chặn cứng PR.</span></div>
  <div class="kv"><span class="k"><code>aggregationMethod</code> (Cách gộp nhiều lượt)</span><span class="v">Cách LHCI gộp nhiều lượt chạy trên mỗi URL: <code>optimistic</code> (lượt tốt nhất &mdash; mặc định của LHCI), <code>pessimistic</code> (tệ nhất), <code>median</code> hoặc <code>median-run</code>.</span></div>
  <div class="kv"><span class="k"><code>median-run</code> (Lượt trung vị đồng nhất)</span><span class="v">Chiến lược LHCI chọn đúng một lượt nằm giữa về thời gian tải/tương tác để mọi chỉ số báo cáo thuộc cùng một lần đo nhất quán.</span></div>
  <div class="kv"><span class="k">Ratchet budget (Ngân sách bánh cóc)</span><span class="v">Đặt trần ban đầu bằng <code>mốc nền + 10%</code> để chặn lỗi phình mới ngay hôm nay, rồi siết trần xuống sau mỗi sprint tối ưu.</span></div>
  <div class="kv"><span class="k">Required Status Check (Bài kiểm bắt buộc)</span><span class="v">Luật bảo vệ nhánh / Ruleset của GitHub khoá nút Merge mỗi khi job CI được chỉ định trả mã thoát khác 0.</span></div>
  <div class="kv"><span class="k"><code>CODEOWNERS</code> (Chủ sở hữu mã)</span><span class="v">Tệp GitHub gán quyền bắt buộc duyệt cho các cấu hình nhạy cảm như <code>lighthouserc.json</code> nhằm ngăn sửa lén ngân sách.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Ghép trần byte tất định với chỉ số thời gian:</strong> Cỡ JS/ảnh đã nén và số request có <strong>0% nhiễu</strong> (Demo 1: lệch <code>0,0 KB</code> so với lệch <code>107 ms</code> của TBT), cực kỳ lý tưởng làm chốt <code>error</code> cứng đi cùng trung vị <code>LCP</code> và <code>CLS</code>.</li>
  <li><strong>Đừng tin một lượt chạy đơn hay mặc định <code>optimistic</code> của LHCI:</strong> Chạy số lượt lẻ <code>numberOfRuns</code> (3 hoặc 5) và khai báo rõ <code>aggregationMethod: &quot;median-run&quot;</code> (hoặc <code>&quot;median&quot;</code>) để gai nhiễu không chặn oan PR sạch và lượt ăn may không che giấu lỗi chậm (Demo 2: <code>median</code> đúng <code>3/3</code>).</li>
  <li><strong>Đo bản build production qua ba chặng gọn gàng:</strong> Luôn chạy <code>lhci autorun</code> (<code>collect &rarr; assert &rarr; upload</code>) trên <code>npm run build &amp;&amp; npm run start</code>, in bảng chênh lệch từng route so với <code>main</code>, và lưu artifact báo cáo với <code>if: always()</code> (Demo 3).</li>
  <li><strong>Bật chặn PR bằng ngân sách bánh cóc:</strong> Quan sát bằng <code>warn</code> trước, sau đó khoá <code>mốc nền + 10%</code> ở mức <code>error</code> (Demo 4: chặn oan <code>0/17</code> PR lành mạnh so với <code>16/17</code> khi bật chặt ngày đầu), rồi siết dần sau từng sprint tối ưu.</li>
  <li><strong>Bảo vệ ngân sách và bảo mật báo cáo:</strong> Khoá <code>lighthouserc.json</code> bằng <code>.github/CODEOWNERS</code>, không gắn bộ lọc <code>paths:</code> làm treo Required Check, và dùng artifact riêng tư (<code>filesystem</code>) thay vì <code>temporary-public-storage</code> cho trang nội bộ.</li>
  <li><strong>Nối chốt lab với phần còn lại của hệ thống:</strong> Lighthouse CI trên PR chặn thoái lui code frontend; hãy ghép cùng smoke k6 backend (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-5-ci">Bài 4.5</a>), benchmark chống thoái lui (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-3-thoai-lui">Bài 12.3</a>) và RUM thực địa (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-2-lab-field">Bài 11.2</a>).</li>
</ul>

<a class="link-card" href="https://web.dev/articles/vitals" target="_blank" rel="noopener">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">web.dev &mdash; Core Web Vitals</span><span class="lc-sub">Định nghĩa chính thức và ngưỡng Tốt / Cần cải thiện / Kém cho LCP, INP, CLS dùng làm mốc cho các luật assert trong Lighthouse CI.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs &mdash; Giao thức HTTP &amp; nén truyền tải</span><span class="lc-sub">Tài liệu tham khảo về nén gzip/Brotli, header cache và cơ chế truyền tải tài nguyên đứng sau các ngân sách byte.</span></span>
</a>
<a class="link-card" href="https://sre.google/workbook/alerting-on-slos/" target="_blank" rel="noopener">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Google SRE Workbook &mdash; Cảnh báo theo SLO</span><span class="lc-sub">Nguyên tắc biến mục tiêu hiệu năng thành ngưỡng hành động rõ ràng mà không gây mỏi mệt vì báo động giả.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/welcome.html" target="_blank" rel="noopener">
  <span class="lc-ico">🏛️</span>
  <span class="lc-body"><span class="lc-title">AWS Well-Architected &mdash; Trụ cột Độ tin cậy</span><span class="lc-sub">Thực hành kiểm chứng tự động mọi thay đổi, cổng chặn trước phát hành và ngăn thoái lui lọt lên production.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Engineering &mdash; Postmortem sự cố 18/11/2025</span><span class="lc-sub">Sự cố thật cho thấy một tệp thành phẩm tự sinh phình gấp đôi không qua chốt kiểm kích thước đã vượt giới hạn production ra sao.</span></span>
</a>
</div>
`,
    },
    {
      title: "11.5 — 🧪 Lab 11: Frontend CWV, Bundle, RUM & Lighthouse CI + 🛠 Milestone 11|||11.5 — 🧪 Lab chương 11 + 🛠 Mốc dự án 11",
      slug: "perf-11-5-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Bài lab tổng hợp trọn Chương 11 và Mốc dự án 11: chẩn đoán 5 nút thắt frontend–biên trên LabFlow v11.0 (ảo giác laptop vs Slow-4G LCP/INP/CLS và mất Cache-Control, phình First Load JS 286,3 KB + 15.000 dòng chưa phân trang, thác 4 API nối tiếp không gom trùng, trạm RUM hở PII/không gom lô + sai số cộng trung bình phân khúc p75, và bẫy optimistic/sửa lén Lighthouse CI), tối ưu cô lập v0 → v5, chứng minh median(N=5) dưới nhiễu CPU thật, khoá bộ test CI node:test và chốt thẻ milestone-11.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 11 · Lesson 11.5 · Lab &amp; Project Milestone 11</span>
<h2>Diagnose five frontend and edge bottlenecks on LabFlow v11.0, prove each fix step by step on the Golden Rule ladder, lock a Lighthouse CI budget guard, and tag Project Milestone 11</h2>
<p class="lead">This capstone lab brings all four lessons of Chapter 11 together inside a realistic OJT / SWP391 work ticket (<strong>PERF-1105</strong>): even when your backend API reports a green <code>p95 = 87.5 ms</code>, real students on mobile 4G can still endure a <code>4.6-second</code> LCP, laggy clicks, jumping buttons, and leaking analytics. You will expose five frontend-and-edge bottlenecks on <strong>LabFlow v11.0</strong> (<code>127.0.0.1:19740–19749</code>), apply <strong>one isolated fix at a time</strong> from <code>v0 &rarr; v5</code>, prove why <code>median (N=5)</code> beats Lighthouse CI&#39;s dangerous <code>optimistic</code> default under real OS CPU contention, lock an automated <code>node:test</code> budget and governance guard in CI, pass all eight SLO gates, and complete <strong>Project Milestone 11</strong>.</p>

<div class="callout ok"><p><strong>🧭 Synthesizing all of Chapter 11:</strong> This lab connects every skill from Chapter 11 — <a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-1-cwv">11.1 Core Web Vitals (LCP, INP, CLS)</a> (seeing how slow SQL and swallowed <code>Cache-Control</code> eat the <code>2,500 ms</code> LCP budget, why INP replaced FID in 03/2024 and catches giant unpaginated payloads, and how W3C CLS <code>impact &times; distance</code> drops from <code>0.3132</code> to <code>0.0000</code>), <a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-2-lab-field">11.2 Lab vs field: Lighthouse, WebPageTest, RUM</a> (escaping the fast-laptop illusion under Slow-4G + 4&times; CPU, hardening a batched <code>POST /api/rum</code> collector against poison/oversize/PII leaks, and segmenting Client <code>p75</code> without falling for the average-of-percentiles trap), <a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-3-bundle">11.3 JavaScript cost, bundle analysis and waterfalls</a> (measuring real V8 <code>gunzip + parse + compile + execute</code> cost on First Load JS, cutting barrel bloat and unused locales, collapsing a 4-step serial API waterfall into 1 BFF call, and adding <code>userId</code>-safe in-flight request coalescing), and <a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-4-lighthouse-ci">11.4 Performance budgets and Lighthouse CI</a> (pairing 0%-noise byte budgets with <code>median-run</code> timing gates under real CPU noise, ratchet rollouts, and <code>CODEOWNERS</code> anti-tamper auditing).</p></div>

<div class="callout ok"><p>↪ Already covered in foundation courses (review quickly if needed): <a href="/courses/nextjs/learn?lessonSlug=nextjs-17-5-core-web-vitals">Next.js 17.5</a>, <a href="/courses/nextjs/learn?lessonSlug=nextjs-18-1-do-truoc">18.1</a>, <a href="/courses/nextjs/learn?lessonSlug=nextjs-18-2-next-image">18.2</a>, <a href="/courses/nextjs/learn?lessonSlug=nextjs-18-3-it-javascript">18.3</a>, <a href="/courses/nextjs/learn?lessonSlug=nextjs-18-4-fonts-assets">18.4</a>, <a href="/courses/nextjs/learn?lessonSlug=nextjs-18-5-do-trung-thuc">18.5</a> &amp; <a href="/courses/nextjs/learn?lessonSlug=nextjs-10-4-streaming-suspense">10.4</a> (Next.js CWV, <code>&lt;Image&gt;</code>, fonts, shipping less JS, streaming Suspense), <a href="/courses/react/learn?lessonSlug=rx-8-3-lazy">React 8.3</a> &amp; <a href="/courses/react/learn?lessonSlug=rx-14-3-build-deploy">14.3</a> (<code>React.lazy</code>, barrel trap, build budgets), <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-2-trung-binh-noi-doi">Observability 4.2</a> &amp; <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-3-histogram">4.3</a> (percentiles vs averages), <a href="/courses/deploy-vps/learn?lessonSlug=deploy-12-4-cdn-tep-tinh">Deploy VPS 12.4</a> (CDN cache headers), <a href="/courses/github-actions/learn?lessonSlug=ga-2-4-buoc-ma-thoat">GitHub Actions 2.4</a>, <a href="/courses/github-actions/learn?lessonSlug=ga-5-4-artifact">5.4</a>, <a href="/courses/github-actions/learn?lessonSlug=ga-7-3-phuong-sai">7.3</a>, <a href="/courses/github-actions/learn?lessonSlug=ga-8-2-flake">8.2</a> &amp; <a href="/courses/github-actions/learn?lessonSlug=ga-14-1-cong-chat-luong">14.1</a> (exit codes, artifacts, runner variance, required checks), and <a href="/courses/interview-prep/learn?lessonSlug=pv-6-3-trinh-duyet">Interview Prep 6.3</a> (browser render path). Detailed SEO/Search Console workflows will be covered in depth in <a href="/courses/seo-analytics">SEO &amp; Analytics</a>. This lab skips syntax review and puts every frontend, BFF, RUM, and CI layer under real measurement.</p></div>

<h3>1. Context and real-world assignment</h3>
<p>Your OJT team at FPT Software (or your SWP391 capstone team building <strong>LabFlow v11.0</strong>) has already tuned Node.js (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-6-7-lab">Milestone 6</a>), PostgreSQL (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-6-lab">Milestone 8</a>), Redis/CDN (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-3-cdn">Chapter 9</a>), and host/container/nginx limits (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-5-lab">Milestone 10</a>). Your backend monitoring dashboard shows a spotless <code>ServerAPI_p95 = 87.5 ms</code>. Yet on lab-registration morning, students waiting in the campus hallway on 4G complain that <code>/rooms</code> takes over four seconds to show the room list, tapping the filter freezes the screen, the &ldquo;Book now&rdquo; button jumps away right under their thumb, and the RUM telemetry table is filling up with raw JWT query tokens while lagging under write load.</p>
<p>A teammate opens a pull request saying: <em>&ldquo;I just ran Lighthouse on my MacBook Pro — LCP is 219 ms, green across the board! And our average across the four RUM segments is 3.0 seconds, not 4.6 seconds. Let&#39;s switch Lighthouse CI to <code>numberOfRuns: 1</code> with <code>optimistic</code> mode and raise the JS budget to 350 KB so PRs stop failing!&rdquo;</em></p>
<p>The Tech Lead blocks the PR and assigns ticket <strong>PERF-1105</strong> to you: <em>&ldquo;Localhost numbers on a fast laptop lie, averaging segment p75 values is mathematically invalid, and loosening budgets hides regressions. Measure all five frontend-and-edge fingerprints on LabFlow v11.0, optimize <strong>one layer at a time</strong> from <code>v0 &rarr; v5</code>, verify <code>median (N=5)</code> against real CPU contention, lock a <code>node:test</code> budget and anti-tamper guard in CI, pass all eight SLO gates, and tag <code>milestone-11</code>.&rdquo;</em></p>
<p><strong>Environment on your machine:</strong> Node.js 22+ (macOS, Linux, or Windows — zero external npm packages; uses built-in <code>node:http</code>, <code>node:zlib</code>, <code>node:vm</code>, <code>node:sqlite</code>, <code>node:worker_threads</code>, and <code>node:test</code>). Every script in <code>chay/perf-11-5-lab/</code> binds strictly to <code>127.0.0.1</code> on ports <code>19740–19749</code> (inside this course&#39;s reserved range), cleans up all sockets and databases in <code>finally</code>, and finishes in seconds.</p>
<p>Think of LabFlow v11.0 like a <strong>busy pho restaurant at lunch hour</strong> where the kitchen cooks each bowl in 87 ms (<code>ServerAPI_p95</code>), yet customers at the tables still wait 4.6 seconds to eat because five front-of-house failures are sabotaging the dining room: (1) the cashier threw away the pre-printed menu board (nginx swallowed <code>Cache-Control</code>) and runs into the back kitchen for every guest (slow SQL + no preload); (2) every guest is handed a 286 KB phone-book-sized menu filled with 80 languages and icons they never read (barrel bloat + unused locales) plus a giant 15,000-row table that freezes their hands when they try to point at a dish (<code>INP &gt; 200 ms</code>); (3) the waiter sets down an empty table and suddenly drops a giant banner and photo mid-bite, knocking the customer&#39;s chopsticks onto the wrong bowl (<code>CLS = 0.3132</code>); (4) instead of bringing one complete tray, the waiter walks four separate round trips from table to counter per guest (4-step serial API waterfall) while 48 guests all ask the kitchen the same question at once without sharing the answer (no coalescing); and (5) the feedback box at the door writes every comment card to a locked ledger one by one without checking for prank cards or leaked phone numbers (unbatched, unvalidated RUM), while the quality inspector only grades the single luckiest dish of the day (<code>optimistic</code> LHCI).</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 4 · CI Budgets &amp; Governance (11.4)</span><span class="lz-v">0%-noise byte budget (<code>&le; 150 KB gzip</code>), <code>median (N=5)</code> under shared-runner CPU noise, ratchet rollout, and <code>CODEOWNERS</code> tamper guard blocking silent relaxations.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · Lab vs Field &amp; RUM (11.2)</span><span class="lz-v">Slow-4G + 4&times; CPU throttling vs fast-laptop illusion, hardened batched <code>POST /api/rum</code> (<code>400</code>/<code>413</code>/PII strip/<code>204</code>), and true Client <code>p75</code> segmented by <code>(device, net, cache)</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · JS Cost &amp; API Waterfall (11.3)</span><span class="lz-v">Real V8 <code>gunzip + parse + compile + execute</code> on First Load JS, eliminating barrel/locale bloat &amp; deferring charts via <code>next/dynamic</code>, collapsing 4 serial API calls into 1 BFF + <code>userId</code>-safe coalescing.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 1 · Core Web Vitals &amp; Edge TTFB (11.1)</span><span class="lz-v">Indexed SQL + restored <code>Cache-Control</code> + <code>Server-Timing</code> + hero <code>preload</code> for LCP, paginated payload for INP (replaced FID in 03/2024), and reserved dimensions for CLS = <code>0.0000</code>.</span></div>
</div>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Stage 0 · Triage</span><span class="lz-t">Expose 5 frontend fingerprints</span><span class="lz-d">Run starter <code>01</code> on LabFlow <code>v0</code> (<code>127.0.0.1:19740</code>) to record localhost-vs-4G LCP, FID-vs-INP, CLS <code>0.3132</code>, <code>286.3 KB</code> First Load JS, 4-step waterfall, unhardened RUM + segment <code>p75</code> blind spot, and <code>optimistic</code> LHCI trap.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 1 · Golden Rule</span><span class="lz-t">Isolated ladder <code>v0 &rarr; v5</code></span><span class="lz-d">Toggle one fix per version (<code>02</code>, ports <code>19741–19746</code>): <code>v1</code> SQL/cache/preload &rarr; <code>v2</code> bundle trim + paginate 20 &rarr; <code>v3</code> CLS dimensions &rarr; <code>v4</code> BFF + safe coalescing &rarr; <code>v5</code> hardened batched RUM + CI gate.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 2 · CI Variance</span><span class="lz-t">Noise &amp; tamper proof</span><span class="lz-d">Run <code>03</code> Stage 1–2 with real <code>worker_threads</code> CPU noise to prove <code>median (N=5) = 3/3</code> vs <code>single 1/3</code> &amp; <code>optimistic 2/3</code>, and verify <code>CODEOWNERS</code> blocks PR #512 while approving PR #513.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 3 · 8 SLO Gates</span><span class="lz-t">Verify <code>v5</code> &amp; lock CI</span><span class="lz-d">Pass <code>8/8</code> gates on <code>127.0.0.1:19747</code> (<code>03</code> Stage 3), emit <code>m11-perf-report.json</code>, and run <code>node --test</code> on <code>04-frontend-perf-budget.test.mjs</code> (<code>4/4 pass</code>, <code>4/4 fail</code> under <code>BREAK_FRONTEND=1</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Stage 4 · Milestone 11</span><span class="lz-t">Ship configs &amp; Git tag</span><span class="lz-d">Commit <code>lighthouserc.json</code>, <code>.github/workflows/lighthouse-ci.yml</code>, <code>.github/CODEOWNERS</code>, <code>docs/m11-frontend-report.md</code>, updated <code>perf-log.md</code>, and tag <code>milestone-11</code>.</span></div>
</div>

<h3>2. Required tasks</h3>
<p>Complete all <strong>five numbered tasks</strong> before opening the reference solution:</p>
<ol>
  <li><strong>Run the starter audit and separate all five frontend-and-edge fingerprints (11.1–11.4):</strong> Execute <code>node chay/perf-11-5-lab/01-chapter11-triage-starter.mjs</code> and explain why your teammate&#39;s three claims (MacBook LCP = <code>219.1 ms</code>, average-of-segment-p75 = <code>3,047 ms</code>, and switching LHCI to <code>optimistic</code> / 1 run) are all dangerously wrong. Record all five <code>v0</code> fingerprints: (1) localhost <code>LCP = 219.1 ms [GOOD]</code> vs Slow-4G <code>LCP = 3,362.9 ms [NEEDS_IMPR]</code>, <code>OldFID = 36.5 ms [GOOD]</code> vs <code>NewINP = 219.7 ms [NEEDS_IMPR]</code> on <code>3,576.4 KB</code> (15,000 rooms), and <code>CLS = 0.3132 [POOR]</code>; (2) <code>First Load JS = 286.3 KB gzip</code> (<code>OVER_BUDGET</code> vs <code>150 KB</code>) with <code>108 ms</code> 4&times; V8 main-thread cost; (3) 4-step serial waterfall burning <code>192</code> HTTP calls (<code>4/view</code>, <code>p95 = 774 ms</code>, <code>48</code> DB hits, <code>0</code> coalesced); (4) unhardened RUM accepting poison/oversize (<code>0</code> rejected <code>400/413</code>), leaking <code>160</code> PII query URLs, committing <code>175</code> times (<code>426.5 RPS</code>), and Field <code>ServerAPI_p95 = 87.5 ms</code> hiding Client <code>LCP_p75 = 4,627.8 ms [POOR]</code> driven by <code>mobile|4g|MISS</code> (<code>5,039.3 ms</code>, <code>40.5%</code> share); and (5) regressed PR <code>[2920, 2870, 2410, 2950, 2890] ms</code> passing under <code>optimistic</code> (<code>2,410 ms</code>) while <code>median</code> blocks it (<code>2,890 ms</code>).</li>
  <li><strong>Execute the Golden Rule isolated ladder <code>v0 &rarr; v5</code> (11.1–11.4):</strong> Toggle one fix per version on <code>LabFlow v11.0</code> (<code>127.0.0.1:19741–19746</code>): <code>v1</code> indexed JOIN SQL + restored <code>Cache-Control</code> + hero <code>preload</code> &rarr; <code>v2</code> cut barrel/locales + <code>next/dynamic</code> lazy chart + paginate <code>limit=20</code> &rarr; <code>v3</code> explicit hero <code>width</code>/<code>height</code> + reserved banner <code>min-height</code> &rarr; <code>v4</code> single <code>/api/bff/rooms-page</code> + <code>userId</code>-safe in-flight coalescing &rarr; <code>v5</code> hardened batched <code>POST /api/rum</code> + <code>median (N=5)</code> CI guard. Explain why <code>v1</code> drops Slow-4G LCP below <code>1.5 s</code> yet Field <code>p75</code> stays stuck at <code>3,065.8 ms [NEEDS_IMPR]</code> until <code>v2</code> trims the bundle, and why <code>v3</code> changes only CLS without touching any other metric.</li>
  <li><strong>Prove CI noise tolerance &amp; <code>CODEOWNERS</code> anti-tamper governance (11.4):</strong> Run <code>03-chapter11-slo-gate-solution.mjs</code> Stage 1–2 under real <code>node:worker_threads</code> CPU noise across three PR scenarios and verify why <code>median (N=5)</code> achieves <code>3/3</code> accuracy while <code>single</code> (<code>1/3</code>), <code>pessimistic</code> (<code>1/3</code>), and <code>optimistic</code> (<code>2/3</code>) all fail on either false fails or false passes. Verify that silent config relaxation (PR #512) returns <code>TAMPER_BLOCKED (exit=1)</code> while a justified exception signed by <code>@org/perf-owners</code> (PR #513) returns <code>APPROVED_EXCEPTION (exit=0)</code>.</li>
  <li><strong>Pass the 8-gate frontend SLO check &amp; lock an automated CI budget suite (11.1–11.4):</strong> Achieve <code>8/8 PASS</code> in <code>03</code> Stage 3 (emitting <code>m11-perf-report.json</code>), run <code>node --test chay/perf-11-5-lab/04-frontend-perf-budget.test.mjs</code> (<code>4/4 pass</code>), and then test <code>BREAK_FRONTEND=1</code> to confirm all four regression guards immediately turn red.</li>
  <li><strong>Prepare production Lighthouse CI / GitHub Actions / <code>CODEOWNERS</code> configs &amp; tag Project Milestone 11:</strong> Translate the lab gates into real repository artifacts — <code>lighthouserc.json</code>, <code>.github/workflows/lighthouse-ci.yml</code>, <code>.github/CODEOWNERS</code>, a client <code>web-vitals</code> + <code>sendBeacon</code> hook, <code>docs/m11-frontend-report.md</code>, and updated <code>perf-log.md</code> — then tag <code>milestone-11</code>.</li>
</ol>

<div class="callout danger"><p><strong>Safety &amp; legal reminder (mandatory):</strong> Every runnable script in this lab binds strictly to <code>127.0.0.1</code> on ports <code>19740–19749</code> (inside this course&#39;s reserved range), carries an automatic 20-second safety exit timer, and closes all servers and databases in <code>finally</code>. Never run automated browser audits, Lighthouse loops, or RUM stress traffic against third-party sites or production servers without written permission (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Lesson 0.2</a>).</p></div>

<h3>3. Starter code (runs for real on <code>127.0.0.1:19740</code>)</h3>
<p>The starter script <code>chay/perf-11-5-lab/01-chapter11-triage-starter.mjs</code> imports the shared harness <code>chay/perf-11-5-lab/labflow-v11-stack.mjs</code>, launches <code>LabFlow v11.0</code> with all five optimization flags off (<code>v0</code>), runs real SQLite queries, real <code>zlib.gzipSync</code> + <code>vm.Script</code> V8 parsing, a closed-model concurrent waterfall (<code>c=16</code>, <code>48</code> views), <code>175</code> RUM beacons (including <code>10</code> poisoned and <code>5</code> oversize payloads), a <code>1,200</code>-view field RUM segmentation, and an LHCI config diff audit. Note that because this authoring machine runs Node.js without headless Chrome or <code>tc netem</code>, network throttling uses transparent, explicitly printed Slow-4G constants (<code>RTT=150 ms</code>, <code>BW=200 KB/s</code>, <code>CPU=4&times;</code>, <code>API_RTT=80 ms</code>) combined with real local TTFB, real gzipped byte sizes, and real V8 CPU timings:</p>

<pre><code class="language-javascript">// chay/perf-11-5-lab/01-chapter11-triage-starter.mjs (core excerpt — full file in chay/perf-11-5-lab/)
const v0Cfg = {
  port: 19740,
  fixTtfbAndCache: false,     // 11.1/11.2: unindexed N+1 SQL + Cache-Control: no-store
  fixBundleAndInp: false,     // 11.3/11.1: barrel icons + unused locales + 15,000-row API dump
  fixClsLayout: false,        // 11.1: unsized hero img + late-injected banner
  fixWaterfallAndBff: false,  // 11.3: 4 serial API calls + 0 in-flight coalescing
  fixRumAndCiBudget: false,   // 11.2/11.4: unvalidated per-row RUM + optimistic 1-run LHCI
};

const srv = await startLabFlowV11Server(v0Cfg);
const page = await measurePageLoad({ baseUrl: srv.baseUrl, cfg: v0Cfg });
const wf = await runWaterfallVsBffLoad({ baseUrl: srv.baseUrl, fixWaterfallAndBff: false, concurrency: 16, viewsPerWorker: 3 });
const rum = await runRumIngestLoad({ baseUrl: srv.baseUrl, totalValid: 160, concurrency: 16 });
const field = generateFieldRumDataset(v0Cfg);
// Prints all 5 fingerprints: Laptop vs Slow-4G, V8 bundle audit, 4-step waterfall,
// RUM safety &amp; Client-vs-Server p75 blind spot, and optimistic LHCI + tamper audit</code></pre>

<p>Run the starter script on your machine:</p>
<pre><code class="language-bash">node chay/perf-11-5-lab/01-chapter11-triage-starter.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node 26.8.1, single run — your exact millisecond numbers will differ):</p>
<div class="out">=== LABFLOW v11.0 TRIAGE STARTER (v0 — ALL 5 FRONTEND &amp; EDGE BOTTLENECKS) ===
Host: darwin arm64 | Node v26.8.1 | Server: 127.0.0.1:19740
Slow-4G Model: RTT=150ms | BW=200KB/s (1.6Mbps) | CPU=4x | API_RTT=80ms

[Fingerprint 1 — 11.1/11.2 Fast-Laptop Illusion vs Slow-4G Mobile CWV]
Cache-Control="no-store" | Server-Timing="db;dur=115.5, cache;desc=MISS"
Unthrottled Laptop: LCP=219.1ms [GOOD] (localTTFB=143.4ms)
Slow-4G + 4x CPU  : TTFB=463.4ms | LCP=3362.9ms [NEEDS_IMPR] | TBT=178ms
INP vs Old FID    : payload=3576.4KB (15000 rooms) | OldFID=36.5ms [GOOD] | NewINP=219.7ms [NEEDS_IMPR]
CLS Layout Shift  : score=0.3132 [POOR] (unsized-hero-image-loaded=0.1791, late-injected-announcement-banner=0.134)

[Fingerprint 2 — 11.3 Next.js First Load JS Audit &amp; Real V8 Parse/Compile/Exec]
  chunk=framework       scope=shared raw=  96.9KB | gzip= 41.4KB | v8_1x= 3.8ms | React + Next.js runtime
  chunk=app_layout      scope=shared raw=  44.5KB | gzip= 18.6KB | v8_1x= 2.2ms | Navbar + auth shell
  chunk=icons_barrel    scope=shared raw= 219.5KB | gzip=   95KB | v8_1x= 7.3ms | BARREL BLOAT: import * from ui/icons
  chunk=moment_locales  scope=shared raw= 164.5KB | gzip= 68.2KB | v8_1x= 5.8ms | UNUSED: 80+ date locales bundled
  chunk=rooms_route     scope=route  raw= 145.5KB | gzip=   63KB | v8_1x= 7.9ms | /rooms + eager heavy analytics chart
First Load JS: raw=670.9KB | gzip=286.3KB vs budget=150KB [OVER_BUDGET]
V8 MainThread: 1x=27ms -&gt; 4x_mobile=108ms (same KB as WebP image = 0.0ms JS main thread)

[Fingerprint 3 — 11.3 Serial 4-Step API Waterfall &amp; DB Stampede (Closed-Model c=16, 48 views)]
HTTP calls=192 (4/view) | avgPayload=3576.6KB/view | p50=609.2ms | p95=774ms | throughput=23.1 views/s
DB hits on /api/lab-stats=48 | coalesced=0

[Fingerprint 4 — 11.2 Unhardened RUM Ingest &amp; Client p75 vs Server p95 Blind Spot]
RUM Ingest: sent=175 | RPS=426.5 | p95=70.1ms | commits=175 | statuses={"200":175}
RUM Safety: rejected400=0 | rejected413=0 | piiLeaks=160 | sampleRoute="/rooms/1000?token=jwt_secret_0&amp;email=cuong0@fpt.edu.vn"
Field (N=1200): ServerAPI_p95=87.5ms [GREEN] vs Client_LCP_p75=4627.8ms [POOR] (Mean=3189.4ms)
Trap Avg-of-Segment-p75=3047.1ms (error=-1580.7ms vs true p75=4627.8ms)
  seg=desktop|wifi|HIT   share=25.8% (n=310) | LCP_p75=1373.9ms [GOOD]
  seg=desktop|wifi|MISS  share= 9.2% (n=110) | LCP_p75=2668.8ms [NEEDS_IMPR]
  seg=mobile|4g|HIT      share=24.5% (n=294) | LCP_p75=3106.3ms [NEEDS_IMPR]
  seg=mobile|4g|MISS     share=40.5% (n=486) | LCP_p75=5039.3ms [POOR]

[Fingerprint 5 — 11.4 Flaky Optimistic LHCI Gate &amp; Silent Budget Tampering]
Regressed PR 5-run LCP=[2920,2870,2410,2950,2890]ms | optimistic=2410ms [FALSE_PASS] vs median=2890ms [BLOCKED]
Silent PR config diff (no CODEOWNERS): status=TAMPER_BLOCKED | violations=6 (numberOfRuns lowered below 3 (flaky single-run gate); severity downgraded on resource-summary:script:size: error -&gt; warn; aggregationMethod is "optimistic" on resource-summary:script:size (masks regressions); budget relaxed on resource-summary:script:size: 153600 -&gt; 350000; aggregationMethod is "optimistic" on largest-contentful-paint (masks regressions); budget relaxed on largest-contentful-paint: 2500 -&gt; 4000)</div>

<p>Look closely at how every single illusion from Chapter 11 appears side by side in that single run: on an unthrottled laptop, LCP looked sparkling clean at <code>219.1 ms [GOOD]</code>, yet Slow-4G jumped <code>15.3&times;</code> to <code>3,362.9 ms [NEEDS_IMPR]</code>. Legacy <code>OldFID</code> reported <code>36.5 ms [GOOD]</code> while real <code>NewINP</code> failed at <code>219.7 ms [NEEDS_IMPR]</code> because the browser had to parse, filter, and sort <code>15,000</code> unpaginated rooms (<code>3.57 MB</code>). Your backend looked healthy at <code>ServerAPI_p95 = 87.5 ms</code>, while real users suffered <code>Client_LCP_p75 = 4,627.8 ms [POOR]</code> — and averaging the four segment <code>p75</code> numbers under-reported reality by <strong><code>-1,580.7 ms</code></strong>! Meanwhile, the unhardened RUM endpoint stored <code>160</code> raw JWT tokens and emails in SQLite and accepted all <code>15</code> malformed/oversize payloads with <code>HTTP 200</code>.</p>

<h3>4. Three-tier hints (open one tier at a time)</h3>
<p>Try diagnosing and fixing <code>labflow-v11-stack.mjs</code> layer by layer first. Only read Tier 1 when stuck, then Tier 2, then Tier 3.</p>

<div class="callout warn">
  <p><strong>Tier 1 — Direction of diagnosis (which lesson owns which symptom):</strong></p>
  <ul>
    <li><code>Cache-Control="no-store"</code>, <code>db;dur=115.5</code>, <code>LCP=3363 ms</code>, and <code>CLS=0.3132</code> belong to <strong>Core Web Vitals &amp; Edge TTFB (11.1)</strong>: fix the SQL index/JOIN, restore edge caching + <code>preload</code>, and reserve exact image/banner dimensions.</li>
    <li><code>First Load JS = 286.3 KB gzip</code>, <code>NewINP = 219.7 ms</code>, and <code>192 HTTP calls (4/view, 48 DB hits)</code> belong to <strong>JS Cost &amp; Waterfalls (11.3)</strong>: remove barrel imports and unused date locales, lazy-load the analytics chart with <code>next/dynamic</code>, paginate <code>/api/rooms?limit=20</code>, and collapse the 4 serial API calls into 1 BFF + in-flight coalescing.</li>
    <li><code>RUM 426.5 RPS / 175 commits / 160 PII leaks / 0 rejected 400/413</code> and <code>ServerAPI_p95=87.5 ms vs Client_LCP_p75=4627.8 ms</code> belong to <strong>Lab vs Field &amp; RUM (11.2)</strong>: validate &amp; bound beacons, strip PII into <code>/rooms/:id</code>, batch DB inserts, and segment true <code>p75</code> rather than averaging segment percentiles.</li>
    <li><code>optimistic=2410ms [FALSE_PASS]</code> and unapproved <code>lighthouserc.json</code> relaxations belong to <strong>Budgets &amp; Lighthouse CI (11.4)</strong>: enforce <code>"aggregationMethod": "median-run"</code> inside each assertion&#39;s options object (never at top-level <code>ci.assert</code>) with <code>numberOfRuns &gt;= 3</code> (ideally <code>5</code>), pair byte budgets with timing gates, and protect the config with <code>CODEOWNERS</code>.</li>
  </ul>
</div>

<div class="callout warn">
  <p><strong>Tier 2 — Concrete fix design (one isolated change per version <code>v0 &rarr; v5</code>):</strong></p>
  <ul>
    <li><code>v1 (fixTtfbAndCache)</code>: Add composite index <code>idx_bookings_room_status(room_id, status)</code>, rewrite N+1 into <code>LEFT JOIN ... GROUP BY</code> with TTL cache, emit <code>Cache-Control: public, max-age=60, s-maxage=300, stale-while-revalidate=60</code> + <code>Server-Timing</code> + <code>&lt;link rel="preload" as="image" fetchpriority="high"&gt;</code>.</li>
    <li><code>v2 (fixBundleAndInp)</code>: Replace <code>icons_barrel</code> and <code>moment_locales</code> with tree-shaken imports, defer <code>chart_lazy</code> via <code>next/dynamic</code>, and paginate <code>/api/rooms</code> to <code>20</code> rows (instead of <code>15,000</code>).</li>
    <li><code>v3 (fixClsLayout)</code>: Set explicit <code>width="1200" height="600"</code> on the hero image and reserve fixed <code>min-height</code> on the top banner container so late loads shift zero pixels.</li>
    <li><code>v4 (fixWaterfallAndBff)</code>: Serve <code>/api/bff/rooms-page?userId=...</code> combining user booking + stats + paginated rooms in 1 HTTP round-trip; coalesce only the <em>public</em> catalog key (<code>catalog:page1:limit20</code>) inside a <code>Map</code> (with <code>.finally(() =&gt; map.delete(key))</code>) while keeping private per-user data isolated and returning <code>Cache-Control: private, no-store</code>.</li>
    <li><code>v5 (fixRumAndCiBudget)</code>: Reject beacons <code>&gt; 4 KB</code> with <code>413</code>, reject unknown metric or out-of-range values with <code>400</code>, normalize URLs via <code>sanitizeRumPath()</code> to <code>/rooms/:id</code>, buffer <code>40</code> valid events in RAM before flushing in a single SQLite transaction (returning <code>204</code>), and run <code>median (N=5)</code> + <code>auditLhciConfigDiff()</code> in CI.</li>
  </ul>
</div>

<div class="callout ok">
  <p><strong>Tier 3 — Verification commands &amp; exact exit criteria:</strong></p>
  <p>Run <code>node chay/perf-11-5-lab/02-chapter11-golden-ladder-solution.mjs</code> to see every step <code>v0 &rarr; v5</code> isolate its metric, then run <code>node chay/perf-11-5-lab/03-chapter11-slo-gate-solution.mjs</code> to pass <code>8/8</code> gates and emit <code>m11-perf-report.json</code>. Finally run <code>node --test chay/perf-11-5-lab/04-frontend-perf-budget.test.mjs</code> (<code>4/4 pass</code>) and verify <code>BREAK_FRONTEND=1 node --test chay/perf-11-5-lab/04-frontend-perf-budget.test.mjs</code> fails all <code>4/4</code>.</p>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap 1 — Trusting localhost Lighthouse, legacy FID, or a single composite Performance score.</strong> A fast laptop on <code>127.0.0.1</code> hides both network RTT and mobile CPU bottlenecks (<code>219.1 ms</code> vs <code>3,362.9 ms</code> Slow-4G). Legacy FID ignores click-handler work (<code>36.5 ms [GOOD]</code> while real INP fails at <code>219.7 ms</code>). And blocking CI solely on <code>categories:performance &gt;= 0.90</code> lets a teammate silently add <code>100 KB</code> of JS as long as TBT stays slightly lucky — always pair a 0%-noise byte gate (<code>resource-summary:script:size</code>) with individual CWV metrics.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap 2 — Averaging segment <code>p75</code> numbers or leaving <code>POST /api/rum</code> unhardened.</strong> Percentiles are non-additive: taking the mean of four segment <code>p75</code> values gave <code>3,047.1 ms</code> when true overall <code>p75</code> was <code>4,627.8 ms</code> (a <code>-1,580.7 ms</code> lie!). Always compute percentiles from raw/histogram distributions and slice by <code>(device, net, cache)</code>. Never let <code>POST /api/rum</code> write raw URLs (which leak JWT tokens/emails), accept unvalidated values (poisoning your SLO dashboards), or commit synchronously per beacon (creating a self-inflicted DB bottleneck).</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap 3 — Leaving Lighthouse CI on <code>optimistic</code> default (or misplacing <code>aggregationMethod</code>) and leaking user data inside a BFF cache.</strong> Lighthouse CI defaults to <code>aggregationMethod: "optimistic"</code> per assertion (picking the luckiest single run out of 5), which passed a clearly regressed PR at <code>2,410 ms</code> while 4 of 5 runs failed near <code>2,900 ms</code>! Worse, placing <code>"aggregationMethod": "median-run"</code> at the top level of <code>ci.assert</code> instead of inside each assertion&#39;s options object (<code>["error", { "maxNumericValue": 2500, "aggregationMethod": "median-run" }]</code>) causes <code>@lhci/cli</code> to reject the config or silently fall back to <code>"optimistic"</code>. Equally dangerous: when building a BFF aggregate route with in-flight coalescing, NEVER coalesce or mark <code>Cache-Control: public</code> on responses that include private <code>userId</code> bookings — coalesce only the public catalog key and keep private user fields strictly isolated per request.</p></div>

<h3>5. Grading rubric (Total: 10 points)</h3>
<table>
  <thead>
    <tr><th>Criterion</th><th>Max pts</th><th>How it is verified (objective evidence)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. Starter triage &amp; debunking 3 false claims (11.1–11.4)</strong></td><td>2.0</td><td>Runs <code>01</code> and records all 5 <code>v0</code> fingerprints: Laptop vs Slow-4G LCP (<code>219.1</code> vs <code>3,362.9 ms</code>), FID vs INP, CLS <code>0.3132</code>, <code>286.3 KB</code> First Load JS, <code>192</code> waterfall calls, <code>160</code> RUM PII leaks + <code>-1,580.7 ms</code> segment-average error, and <code>optimistic</code> false pass.</td></tr>
    <tr><td><strong>2. Golden Rule isolated ladder <code>v0 &rarr; v5</code> (11.1–11.4)</strong></td><td>2.5</td><td>Runs <code>02</code> cleanly (<code>v0 &rarr; v5</code> one change at a time) and explains each step&#39;s exact delta: JS <code>-71.3%</code>, LCP <code>3.01&times;</code>, INP <code>10.05&times;</code>, CLS <code>0.3132 &rarr; 0.0000</code>, waterfall <code>4 &rarr; 1 HTTP/v</code> &amp; <code>48 &rarr; 3</code> DB hits, RUM <code>487 &rarr; 4,020 RPS</code> (<code>135 &rarr; 3</code> commits).</td></tr>
    <tr><td><strong>3. CI noise proof, tamper governance &amp; 8-gate SLO pass (11.4)</strong></td><td>2.0</td><td>Runs <code>03</code>: Stage 1 proves <code>median(N=5) = 3/3</code> under real <code>worker_threads</code> noise; Stage 2 blocks PR #512 (<code>exit=1</code>) and approves PR #513 (<code>exit=0</code>); Stage 3 achieves <code>Gate Score: 8/8</code> and saves <code>m11-perf-report.json</code>.</td></tr>
    <tr><td><strong>4. Automated CI budget test suite (<code>node:test</code>)</strong></td><td>1.5</td><td><code>node --test chay/perf-11-5-lab/04-frontend-perf-budget.test.mjs</code> passes <code>4/4</code>, and running with <code>BREAK_FRONTEND=1</code> fails all <code>4/4</code> with actionable diagnostics.</td></tr>
    <tr><td><strong>5. Project Milestone 11 deliverables &amp; Git tag</strong></td><td>2.0</td><td>Applies Chapter 11 to the registered course topic: commits <code>lighthouserc.json</code>, <code>.github/workflows/lighthouse-ci.yml</code>, <code>.github/CODEOWNERS</code>, <code>docs/m11-frontend-report.md</code>, updated <code>perf-log.md</code>, and Git tag <code>milestone-11</code>.</td></tr>
  </tbody>
</table>

<h3>✅ Reference solution (read only after trying)</h3>

<h4>Part 1 — Golden Rule isolated ladder <code>v0 &rarr; v5</code> (<code>02-chapter11-golden-ladder-solution.mjs</code>)</h4>
<p>Instead of changing five things at once and guessing what worked, script <code>02</code> spins up six sequential versions of <code>LabFlow v11.0</code> on ports <code>19741–19746</code>, toggling <strong>exactly one Chapter 11 flag per step</strong> under the same closed-model load (<code>c=16</code>, <code>48</code> page views/step):</p>
<pre><code class="language-bash">node chay/perf-11-5-lab/02-chapter11-golden-ladder-solution.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node 26.8.1, single run — your exact millisecond numbers will differ):</p>
<div class="out">=== LABFLOW v11.0 GOLDEN RULE LADDER (v0 -&gt; v5, ONE CHANGE AT A TIME) ===
Host: darwin arm64 | Node v26.8.1 | Closed-model (c=16, 48 views/step) on 127.0.0.1:19741-19746

Ver | JS_KB | TTFB_4G | LCP_4G | INP_4x | CLS    | WF_p95 | HTTP/v | Field_p75 | RUM_RPS | Change
----+-------+---------+--------+--------+--------+--------+--------+-----------+---------+-------------------------------------------------------
v0  | 286.3 |   452.7 | 3348.9 |  220.2 | 0.3132 |  730.8 |      4 |    4627.8 |     487 | Baseline (all 5 frontend/edge bottlenecks)
v1  | 286.3 |   155.9 | 1451.3 |  168.7 | 0.3132 |  453.7 |      4 |    3065.8 |   455.6 | +Fix11.1a Index+JOIN SQL + Cache-Control + preload
v2  |  82.2 |   153.1 | 1391.2 |   21.9 | 0.3132 |  416.5 |      4 |    2375.8 |   493.3 | +Fix11.3a Cut barrel/locales + lazy chart + paginate 20
v3  |  82.2 |   152.2 | 1361.3 |   21.9 | 0.0000 |    418 |      4 |    2375.8 |   527.1 | +Fix11.1b Reserve hero aspect-ratio + banner min-height
v4  |  82.2 |   154.5 | 1116.8 |   21.9 | 0.0000 |  103.5 |      1 |    2180.8 |   530.7 | +Fix11.3b BFF aggregate (1 HTTP) + safe coalescing
v5  |  82.2 |   152.6 | 1114.3 |   21.9 | 0.0000 |  109.5 |      1 |    2180.8 |    4020 | +Fix11.2/4 Batched RUM (400/413/PII) + median CI gate

[Before v0 -&gt; After v5 Delta Summary]
First Load JS : 286.3KB -&gt; 82.2KB gzip (-71.3%)
Slow-4G LCP   : 3348.9ms [NEEDS_IMPR] -&gt; 1114.3ms [GOOD] (3.01x faster)
Mobile 4x INP : 220.2ms [NEEDS_IMPR] -&gt; 21.9ms [GOOD] (10.05x faster) | CLS: 0.3132 [POOR] -&gt; 0.0000 [GOOD]
API Waterfall : p95 730.8ms (4 HTTP/v, 48 DB hits) -&gt; 109.5ms (1 HTTP/v, 3 DB hits, 45 coalesced)
Field RUM p75 : 4627.8ms [POOR] -&gt; 2180.8ms [GOOD] | RUM Ingest: 487 -&gt; 4020 RPS (135 -&gt; 3 DB commits)

[v5 Field RUM Segmentation (N=1200) — Mobile 4G Recovered]
  seg=desktop|wifi|HIT   share=33.8% (n=406) | LCP_p75=1139.1ms [GOOD]
  seg=desktop|wifi|MISS  share= 1.2% (n= 14) | LCP_p75=  1697ms [GOOD]
  seg=mobile|4g|HIT      share=58.7% (n=704) | LCP_p75=2220.8ms [GOOD]
  seg=mobile|4g|MISS     share= 6.3% (n= 76) | LCP_p75=3148.3ms [NEEDS_IMPR]</div>

<p>Read the story inside each isolated step:</p>
<ul>
  <li><strong><code>v0 &rarr; v1</code> (11.1a Backend SQL + Edge <code>Cache-Control</code> + Hero <code>preload</code>):</strong> Indexing <code>bookings(room_id, status)</code>, eliminating the N+1 query, restoring <code>s-maxage=300</code>, and adding <code>&lt;link rel="preload"&gt;</code> slashes 4G TTFB from <code>452.7 &rarr; 155.9 ms</code> and drops Slow-4G LCP from <code>3,348.9 &rarr; 1,451.3 ms</code>. Yet in the field dataset, <code>Field_p75</code> is still stuck at <code>3,065.8 ms [NEEDS_IMPR]</code> and <code>JS_KB</code> stays bloated at <code>286.3 KB</code>!</li>
  <li><strong><code>v1 &rarr; v2</code> (11.3a Cut Barrel/Locales + Lazy Chart + Paginate 20):</strong> Stripping <code>icons_barrel</code> and <code>moment_locales</code> plus moving <code>chart_lazy</code> to <code>next/dynamic</code> drops First Load JS by <strong><code>71.3%</code></strong> (<code>286.3 &rarr; 82.2 KB gzip</code>, safely inside the <code>150 KB</code> byte budget). Paginating <code>/api/rooms?limit=20</code> cuts mobile 4&times; INP by <strong><code>10.05&times;</code></strong> (<code>220.2 &rarr; 21.9 ms [GOOD]</code>) and finally pulls Field RUM <code>LCP p75</code> into the green zone (<code>2,375.8 ms [GOOD]</code>).</li>
  <li><strong><code>v2 &rarr; v3</code> (11.1b Explicit Dimensions &amp; Reserved Banner Slot):</strong> Adding <code>width</code>/<code>height</code> on the hero image and a fixed <code>min-height</code> on the banner container eliminates visual layout shift completely (<code>CLS: 0.3132 [POOR] &rarr; 0.0000 [GOOD]</code>) with zero side effects on JS or latency.</li>
  <li><strong><code>v3 &rarr; v4</code> (11.3b BFF Aggregate + Safe In-Flight Coalescing):</strong> Collapsing the 4-step serial API waterfall into <code>/api/bff/rooms-page</code> cuts HTTP calls per view <code>4 &rarr; 1</code>, cuts page-data <code>p95</code> from <code>418 &rarr; 103.5 ms</code>, slashes concurrent DB hits <strong><code>16&times;</code></strong> (<code>48 &rarr; 3</code>, with <code>45</code> requests coalesced in flight), and brings Slow-4G LCP down to <code>1,116.8 ms</code> and Field <code>p75</code> to <code>2,180.8 ms</code>.</li>
  <li><strong><code>v4 &rarr; v5</code> (11.2/11.4 Hardened Batched RUM + Median CI Gate):</strong> Switching <code>POST /api/rum</code> to validate payloads (<code>400</code>/<code>413</code>), scrub PII tokens into <code>/rooms/:id</code>, and flush batches of 40 in one transaction boosts RUM ingestion throughput <strong><code>8.25&times;</code></strong> (<code>487 &rarr; 4,020 RPS</code>) while cutting SQLite commits <strong><code>45&times;</code></strong> (<code>135 &rarr; 3</code>). In the segmented field table, <code>mobile|4g|HIT</code> now covers <code>58.7%</code> of traffic at <code>2,220.8 ms [GOOD]</code>, while <code>mobile|4g|MISS</code> shrank from <code>40.5%</code> down to <code>6.3%</code>.</li>
</ul>

<h4>Part 2 — CI CPU noise proof, <code>CODEOWNERS</code> tamper audit &amp; 8-gate SLO verification (<code>03-chapter11-slo-gate-solution.mjs</code>)</h4>
<p>Next, script <code>03</code> executes real CPU work inside a fresh peer <code>Worker</code> contending with busy sibling <code>node:worker_threads</code> across <strong>every single run of all three PR scenarios</strong> (normalizing the measured OS contention ratio <code>measuredCpuMs / refMs</code> onto each scenario&#39;s base network + hydration LCP — zero hardcoded spike/dip overrides), runs the per-assertion <code>CODEOWNERS</code> config tamper audit, and verifies all eight frontend SLO gates on <code>v5</code> (taking the 5-run median LCP):</p>
<pre><code class="language-bash">node chay/perf-11-5-lab/03-chapter11-slo-gate-solution.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node 26.8.1, single run):</p>
<div class="out">=== LABFLOW v11.0 PART 2 — CI NOISE, TAMPER AUDIT &amp; 8-GATE SLO VERIFICATION ===
Host: darwin arm64 | Node v26.8.1

[Stage 1 — 11.4 Shared-Runner Variance (worker_threads CPU noise: ref=14ms, mod=20w, heavy=30w, LCP budget=2500ms)]
  PR_A_Clean_With_1_Spike    runs=[2160,2142,4787,2159,2172] | truth=PASS | single=FAIL | opt=PASS | pess=FAIL | med5=PASS (2160ms)
  PR_B_Regressed_With_1_Dip  runs=[4436,8057,3664,2428,7922] | truth=FAIL | single=FAIL | opt=PASS | pess=FAIL | med5=FAIL (4436ms)
  PR_C_Borderline_Clean      runs=[2655,2403,4176,2374,2391] | truth=PASS | single=FAIL | opt=PASS | pess=FAIL | med5=PASS (2403ms)
Accuracy (3/3 ideal): single=1/3 | optimistic=2/3 | pessimistic=1/3 | median(N=5)=3/3

[Stage 2 — 11.4 Ratchet Rollout &amp; CODEOWNERS Tamper Governance]
  PR #512 (silent budget relaxation, no owner): status=TAMPER_BLOCKED | exit=1 | violations=4
  PR #513 (justified +16KB chart lib, @org/perf-owners): status=APPROVED_EXCEPTION | exit=0

[Stage 3 — Final v5 8-Gate Frontend SLO Verification (127.0.0.1:19747)]
v5 Summary: FirstLoadJS=82.2KB | MedianLCP_4G=1115ms | INP_4x=21.9ms | CLS=0.0000 | BFF_p95=121.7ms | Field_p75=2180.8ms | RUM_RPS=2158.1
  [PASS] first_load_js_gzip &lt;= 150KB (0% noise)         actual=82.2KB
  [PASS] lcp_slow4g_median5 &lt;= 2500ms                   actual=1115ms
  [PASS] inp_mobile4x &lt;= 200ms                          actual=21.9ms
  [PASS] cls_score &lt;= 0.10                              actual=0.0000
  [PASS] bff_p95 &lt; 180ms &amp;&amp; http_per_view == 1          actual=p95=121.7ms,http=1
  [PASS] coalescing_reduction &gt;= 10x &amp;&amp; user_isolation  actual=16x,leaks=0
  [PASS] field_rum_lcp_p75 &lt;= 2500ms &amp;&amp; rum_rps &gt;= 1000 actual=p75=2180.8ms,rps=2158.1
  [PASS] rum_400_413_pii_clean &amp;&amp; tamper_blocked        actual=sec=PASS,tamper=TAMPER_BLOCKED

Gate Score: 8/8 | Final Verdict: PASS — READY FOR MILESTONE 11 TAG
Saved report: chay/perf-11-5-lab/m11-perf-report.json</div>

<p>Notice Stage 1: under real OS scheduler contention (notice even a quiet run on <code>PR_C</code> briefly nudged to <code>2,655 ms</code> from host jitter while the noisy burst jumped to <code>4,176 ms</code>), <code>single</code> and <code>pessimistic</code> falsely blocked both clean PRs (<code>1/3</code> accuracy — driving developers to disable CI), while <code>optimistic</code> silently let the regressed PR #B through on its lucky <code>2,428 ms</code> quiet run (<code>2/3</code> accuracy). Only <strong><code>median (N=5)</code></strong> scored a clean <strong><code>3/3</code></strong>, and Stage 3 locked <strong><code>8/8 PASS</code></strong> into <code>chay/perf-11-5-lab/m11-perf-report.json</code>.</p>

<h4>Part 3 — Automated CI frontend budget &amp; governance guard (<code>04-frontend-perf-budget.test.mjs</code>)</h4>
<p>An optimization without an automated CI contract erodes within two sprints. Script <code>04</code> enforces four frontend-and-edge contracts using Node.js&#39;s built-in <code>node:test</code> runner:</p>
<pre><code class="language-bash">node --test chay/perf-11-5-lab/04-frontend-perf-budget.test.mjs</code></pre>

<div class="out">✔ 1. First Load JS stays &lt;= 150 KB gzip (0% noise byte gate) and CLS &lt;= 0.10 (32.829875ms)
✔ 2. /rooms preserves Cache-Control + Server-Timing, BFF eliminates waterfall (1 HTTP/v) and isolates userId (283.103417ms)
✔ 3. POST /api/rum rejects poison (400), rejects &gt;4KB (413), strips PII to /rooms/:id and batches commits (101.879166ms)
✔ 4. LHCI config guard enforces per-assertion median-run + &gt;=3 runs and blocks unapproved budget tampering (0.239916ms)
ℹ tests 4
ℹ suites 0
ℹ pass 4
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 513.34075</div>

<h4>Part 4 — Production Lighthouse CI, GitHub Actions &amp; <code>CODEOWNERS</code> templates (illustrative — not executed on authoring host)</h4>
<p>(These three snippets are not executed on the authoring machine — they require headless Chrome, Next.js build output, and <code>@lhci/cli</code> on GitHub Actions; the equivalent byte budget, 5-run median, exit-code, and per-assertion anti-tamper logic ran for real in Scripts <code>03</code> and <code>04</code> above.) Drop these three files into your Capstone repository for Milestone 11, and copy/adapt <code>04-frontend-perf-budget.test.mjs</code> (along with its helper/assertions for your own routes) to <code>tests/frontend-perf-budget.test.mjs</code> inside your Capstone repo. Notice three production details that prevent common CI failures: (1) <code>"aggregationMethod": "median-run"</code> sits <em>inside each assertion&#39;s options object</em> (putting it at top-level <code>ci.assert</code> is invalid in <code>@lhci/cli</code> and silently falls back to <code>"optimistic"</code>); (2) <code>collect.settings.chromeFlags</code> passes <code>"--no-sandbox --disable-dev-shm-usage"</code> for Linux CI containers; and (3) <code>npx --yes @lhci/cli@0.14.x autorun</code> avoids interactive install prompts hanging CI:</p>

<pre><code class="language-json">// lighthouserc.json (illustrative — requires @lhci/cli + Chrome; equivalent logic ran in 03 &amp; 04)
{
  "ci": {
    "collect": {
      "startServerCommand": "npm run start",
      "startServerReadyPattern": "Ready in",
      "url": [
        "http://127.0.0.1:3000/",
        "http://127.0.0.1:3000/rooms"
      ],
      "numberOfRuns": 5,
      "settings": {
        "chromeFlags": "--no-sandbox --disable-dev-shm-usage"
      }
    },
    "assert": {
      "assertions": {
        "resource-summary:script:size": ["error", { "maxNumericValue": 153600, "aggregationMethod": "median-run" }],
        "largest-contentful-paint": ["error", { "maxNumericValue": 2500, "aggregationMethod": "median-run" }],
        "total-blocking-time": ["error", { "maxNumericValue": 200, "aggregationMethod": "median-run" }],
        "cumulative-layout-shift": ["error", { "maxNumericValue": 0.1, "aggregationMethod": "median-run" }]
      }
    },
    "upload": {
      "target": "filesystem",
      "outputDir": ".lighthouseci"
    }
  }
}</code></pre>

<pre><code class="language-yaml"># .github/workflows/lighthouse-ci.yml (illustrative — requires GitHub Actions + @lhci/cli)
name: Frontend Performance &amp; LHCI Gate
on:
  pull_request:
    branches: [main]
permissions:
  contents: read
jobs:
  lhci:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
      - run: npm ci &amp;&amp; npm run build
      - name: Run frontend budget &amp; RUM hygiene unit guards
        run: node --test tests/frontend-perf-budget.test.mjs
      - name: Run Lighthouse CI (5 runs, median-run, private filesystem output)
        run: npx --yes @lhci/cli@0.14.x autorun
      - name: Upload private LHCI report artifact
        if: always()
        uses: actions/upload-artifact@v4
        with:
          name: lhci-report
          path: .lighthouseci
          retention-days: 14</code></pre>

<pre><code class="language-text"># .github/CODEOWNERS (illustrative — enforces review before any budget relaxation)
lighthouserc.json                      @org/perf-owners
.github/workflows/lighthouse-ci.yml    @org/perf-owners</code></pre>

<h3>🚀 Stretch challenges</h3>
<ul>
  <li><strong>Challenge 1 — Watch the CI guard catch all four regressions live:</strong> Run <code>BREAK_FRONTEND=1 node --test chay/perf-11-5-lab/04-frontend-perf-budget.test.mjs</code>. Confirm all <code>4/4</code> assertions immediately turn red (<code>286.3KB exceeds 150KB</code>, <code>Cache-Control missing s-maxage=300</code>, <code>Expected 10 poisoned beacons rejected with 400, got 0</code>, and <code>TAMPER_BLOCKED</code>) — identical to a blocked pull request on GitHub.</li>
  <li><strong>Challenge 2 — Reproduce a cross-user BFF coalescing leak safely on localhost:</strong> Because <code>04-frontend-perf-budget.test.mjs</code> imports <code>./labflow-v11-stack.mjs</code> directly, pick one of two clean ways to test the leak guard: (a) temporarily edit <code>chay/perf-11-5-lab/labflow-v11-stack.mjs</code> directly inside the <code>/api/bff/rooms-page</code> handler so the entire response payload (including <code>user: { userId: uid, ... }</code>) is coalesced under one shared key in <code>inFlightPublic</code> instead of coalescing only <code>fetchPublicCatalogWithContention(&#39;catalog:page1:limit20&#39;)</code>, run <code>node --test chay/perf-11-5-lab/04-frontend-perf-budget.test.mjs</code> to watch Test 2 fail immediately with <code>Cross-user data leak detected</code>, and then revert the file right after (same workflow as Practice Step 2); <em>or</em> (b) copy both <code>labflow-v11-stack.mjs</code> and <code>04-frontend-perf-budget.test.mjs</code> to temporary files, point the temporary test&#39;s <code>import</code> path to your temporary stack file, run <code>node --test</code> on that temporary test, and delete both files afterward.</li>
  <li><strong>Challenge 3 — Wire real <code>web-vitals</code> + <code>sendBeacon</code> into your Next.js app:</strong> On your own LabFlow / SWP391 frontend, call <code>onLCP</code>, <code>onINP</code>, <code>onCLS</code>, and <code>onTTFB</code> from the <code>web-vitals</code> package, send beacons via <code>navigator.sendBeacon(&#39;/api/rum&#39;, payload)</code> (falling back to <code>fetch(..., { keepalive: true })</code>), verify <code>HTTP 204</code> in DevTools Network, and inspect the normalized <code>/rooms/:id</code> rows in PostgreSQL or SQLite.</li>
</ul>

<h3>🛠 Project Milestone 11: Frontend CWV, Bundle/Waterfall &amp; Lighthouse CI Guard</h3>
<p>Now apply all of Chapter 11 to the <strong>capstone topic</strong> you registered in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-4-lab">Project Milestone 0</a> and carried through Milestones 6–10. Milestone 11 connects your backend SLOs to real browser experience before we move to Capacity Planning (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-1-uoc-luong">Chapter 12</a>) and the full Capstone report (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-1-moc">Chapter 14</a>).</p>

<h4>What Project Milestone 11 means for each suggested topic</h4>
<table>
  <thead>
    <tr><th>Your chosen topic</th><th>Chapter 11 deliverable for Milestone 11</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>LabFlow (Default)</strong></td><td>Audit <code>/rooms</code> First Load JS (<code>&le; 150 KB gzip</code>), cut barrel/locale bloat &amp; lazy-load charts, add hero dimensions &amp; <code>preload</code>, replace 4 serial calls with <code>/api/bff/rooms-page</code> + safe coalescing, harden batched <code>POST /api/rum</code>, and enforce <code>lighthouserc.json</code> (<code>median-run</code>, 5 runs) + <code>CODEOWNERS</code>.</td></tr>
    <tr><td><strong>Mini Flash-Sale E-Commerce</strong></td><td>Keep product detail LCP <code>&le; 2.5 s</code> on mobile 4G (edge-cached HTML + preloaded product image), eliminate CLS from flash-sale countdown banners, paginate variant/review APIs to keep INP <code>&le; 200 ms</code>, and coalesce hot catalog reads during flash drops without mixing cart data.</td></tr>
    <tr><td><strong>Event Ticketing / Clinic Booking</strong></td><td>Protect the seat-map/slot-picker page from giant JS bundles (<code>next/dynamic</code> for interactive seat canvas), prevent layout shifts when live slot availability loads, and segment RUM by mobile 4G vs desktop Wi-Fi.</td></tr>
    <tr><td><strong>Online Exam Portal</strong></td><td>Zero CLS during exam question rendering (fixed height media/math slots so students never mis-click an answer), slim First Load JS for low-end student laptops, and PII-scrubbed RUM stripping student IDs from URLs.</td></tr>
    <tr><td><strong>Community Blog &amp; API (like <code>cuongthai.com</code>)</strong></td><td>Verify nginx preserves Next.js <code>Cache-Control</code> so Cloudflare serves <code>HIT</code> on mobile 4G, check <code>Server-Timing</code>, keep article First Load JS under budget, and gate PRs with private <code>filesystem</code> LHCI artifacts (never <code>temporary-public-storage</code>).</td></tr>
    <tr><td><strong>Self-chosen topic (SWP391 / own API)</strong></td><td>Measure Slow-4G CWV before/after on your 2 most critical routes, audit bundle + waterfalls, wire a hardened batched RUM endpoint, add <code>lighthouserc.json</code> + CI test + <code>CODEOWNERS</code>, and tag <code>milestone-11</code>.</td></tr>
  </tbody>
</table>

<h4>Deliverables to commit to Git for Project Milestone 11</h4>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><code>docs/m11-frontend-report.md</code> — One-page CWV, bundle, waterfall &amp; field RUM report</div><div class="lz-nsub">Includes Slow-4G before/after table (<code>LCP</code>, <code>INP</code>, <code>CLS</code>, <code>First Load JS gzip</code>), waterfall vs BFF comparison, segmented Client <code>p75</code> table, and <code>Server-Timing</code> proof.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Hardened <code>POST /api/rum</code> + <code>web-vitals</code> client sender</div><div class="lz-nsub">Rejects poison (<code>400</code>) and oversize <code>&gt; 4 KB</code> (<code>413</code>), scrubs query tokens/emails to <code>/:id</code>, batches DB writes, and responds <code>204</code> without blocking page unload.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><code>lighthouserc.json</code> + <code>lighthouse-ci.yml</code> + <code>CODEOWNERS</code> + <code>tests/frontend-perf-budget.test.mjs</code></div><div class="lz-nsub">Locks 0%-noise byte budgets + per-assertion <code>median-run</code> (<code>N=5</code>) timing gates with Linux CI <code>chromeFlags</code> and private artifact uploads, plus automated <code>node:test</code> contract checks (adapted from <code>04-frontend-perf-budget.test.mjs</code>) and <code>m11-perf-report.json</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Updated <code>perf-log.md</code> + Git tag <code>milestone-11</code></div><div class="lz-nsub">Appends the Chapter 11 Golden Rule ladder (noting OS, Node version, and Slow-4G assumptions) and tags <code>milestone-11</code> ready for Chapter 12 and Capstone Chapter 14.</div></div></div>
</div>

<div class="note-ct"><p><strong>Real incidents, &ldquo;What if…?&rdquo; &amp; attacker angles for Project Milestone 11:</strong> (1) <strong>Real lessons from <code>cuongthai.com</code>:</strong> On a single 6 GB VPS (<code>Cloudflare &rarr; nginx &rarr; Docker Compose</code>), nginx once swallowed Next.js&#39;s <code>Cache-Control</code> header, forcing Cloudflare to bypass cache and inflating TTFB on mobile 4G (exact pattern reproduced in <code>v0 &rarr; v1</code> above); parallel Next.js builds on the VPS triggered OOM <code>Exit 137</code> and bloated build cache to <code>7.6 GB</code> on the PostgreSQL disk, so builds moved to the home 12-core / 31 GB machine and CI; on <strong>10/10/2026</strong>, local dev/test runs leaked 98 test files onto the production R2 bucket and sent real emails — the same reason your RUM collector MUST isolate staging/dev environments from production telemetry; and Cloudflare cuts requests exceeding ~100–125 s with <code>524</code>, so any BFF aggregate must guard downstream calls with <code>AbortSignal.timeout</code>. (2) <strong>Verified public cases:</strong> <a href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">Discord (06/03/2023)</a> built Rust data services with in-flight request coalescing while migrating from 177 Cassandra nodes to 72 ScyllaDB nodes, cutting old-message read <code>p99</code> from <code>40–125 ms</code> down to <code>15 ms</code>; <strong>HealthCare.gov (01/10/2013)</strong> suffered severe launch collapse under combined frontend asset bloat and backend bottlenecks; and <a href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">Cloudflare (18/11/2025)</a> saw widespread <code>5xx</code> errors when a doubled internal Bot Management feature file breached a 200-feature limit in its FL2 Rust proxy — reinforcing why even internal config files and performance budgets need strict validation. (3) <strong>&ldquo;What if…?&rdquo; &amp; attacker angles:</strong> What if an attacker spams <code>POST /api/rum</code> with 50 KB garbage payloads to exhaust DB disk or injects fake <code>LCP = 50,000 ms</code> beacons to trigger false PagerDuty alerts? Enforce <code>4 KB</code> size caps (<code>413</code>), strict schema/range validation (<code>400</code>), rate limits, and batched writes. What if a developer puts an API secret inside a <code>NEXT_PUBLIC_</code> variable or imports a server module into a client chunk? Every client JS chunk is public — audit bundles and secrets in CI. What if an attacker exploits a late-loading banner (high CLS) for clickjacking, or reads another user&#39;s data from an improperly shared BFF cache? Eliminate CLS, isolate private fields by <code>userId</code>, and upload LHCI reports to private artifacts rather than <code>temporary-public-storage</code>. You will go deeper on traffic defense in <a href="/courses/ddos-protection">DDoS Protection</a>, <a href="/courses/web-security">Web Security</a>, and <a href="/courses/van-hanh-he-thong-lon">Operating at Scale</a>.</p></div>

<div class="callout ok"><p><strong>🎯 Project Milestone 11 — Done when:</strong></p><ul><li>All four scripts in <code>chay/perf-11-5-lab/</code> exit <code>0</code>: Starter <code>01</code> exposes all 5 fingerprints, Golden Ladder <code>02</code> proves every step <code>v0 &rarr; v5</code>, Part 2 <code>03</code> prints <code>Gate Score: 8/8 | Final Verdict: PASS — READY FOR MILESTONE 11 TAG</code> and writes <code>m11-perf-report.json</code>, and <code>node --test chay/perf-11-5-lab/04-frontend-perf-budget.test.mjs</code> passes <code>4/4</code> (and fails <code>4/4</code> under <code>BREAK_FRONTEND=1</code>).</li><li>Your Capstone repo has committed <code>docs/m11-frontend-report.md</code>, hardened batched <code>POST /api/rum</code>, <code>lighthouserc.json</code> (<code>median-run</code>, 5 runs), <code>.github/workflows/lighthouse-ci.yml</code>, <code>.github/CODEOWNERS</code>, updated <code>perf-log.md</code>, and Git tag <code>milestone-11</code>.</li></ul></div>

<h3>How companies do this</h3>
<p>Mature engineering teams do not treat frontend speed as a one-time lighthouse screenshot before launch; they connect lab gates, edge headers, and field RUM into one continuous loop across frontend, backend, and SRE:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">PR Gate: Byte Budgets + <code>median-run</code> LHCI + Ratchet</div><div class="lz-nsub">Every PR runs deterministic JS/image byte checks (0% noise) plus 3–5 Lighthouse CI runs aggregated by <code>median-run</code>; legacy apps start at <code>baseline + 10%</code> and ratchet down after each optimization sprint.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Governance: <code>CODEOWNERS</code> &amp; Required Checks</div><div class="lz-nsub"><code>lighthouserc.json</code> and CI workflows require <code>@org/perf-owners</code> approval to relax any threshold, and required checks never use <code>paths:</code> filters that leave unrelated PRs hanging forever.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Edge &amp; Backend Contract: <code>Server-Timing</code> + <code>Cache-Control</code></div><div class="lz-nsub">Backend teams expose <code>Server-Timing</code> so DevTools and RUM immediately tell whether an LCP spike came from DB query time, cache <code>MISS</code>, or client JS hydration.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Production Truth: Segmented Field RUM <code>p75</code> + SLO Alerts</div><div class="lz-nsub">Batched <code>web-vitals</code> beacons feed dashboards sliced by <code>(route, device, net, cache)</code>; SLO burn alerts catch real mobile regressions days before CrUX&#39;s 28-day rolling window moves.</div></div></div>
</div>

<h3>What interviewers will ask</h3>
<p>Frontend-and-full-stack performance questions appear across <a href="/roadmap/frontend">Frontend</a>, <a href="/roadmap/fullstack">Fullstack</a>, <a href="/roadmap/backend">Backend</a>, and <a href="/roadmap/devops">DevOps</a> interviews:</p>
<ol>
  <li><strong>[Intern / Fresher] &ldquo;Our Express API <code>p95</code> is 85 ms and Lighthouse on my MacBook gives LCP 220 ms, yet mobile users say the page takes 4 seconds. Why?&rdquo;</strong><br>
  <em>Model answer:</em> Localhost and fast laptops remove both 4G RTT/bandwidth limits and mobile CPU slowdown. On real 4G, missing edge <code>Cache-Control</code> adds origin round-trips, a bloated 286 KB gzip JS bundle takes over a second to download and parse on a 4&times; slower CPU before the hero image is even discovered, and serial API waterfalls multiply RTT. Verify with throttled lab tests plus segmented field RUM <code>p75</code>.<br>
  <em>Follow-up &ldquo;why&rdquo;:</em> &ldquo;Why did Google replace FID with INP in March 2024?&rdquo; &rarr; FID only measured input delay on the <em>first</em> interaction and ignored handler execution and next-frame paint; INP tracks the full click-to-paint cycle across the entire visit, catching giant unpaginated JSON processing and long main-thread tasks.<br>
  <em>Common mistake:</em> Blaming &ldquo;the user&#39;s slow internet&rdquo; or proposing to upgrade the VPS CPU without checking TTFB breakdown, bundle size, and waterfalls.</li>
  <li><strong>[1–2 years] &ldquo;We have four RUM segments with LCP <code>p75</code> values of 1.3s, 2.6s, 3.1s, and 5.0s. Can we report the site&#39;s overall LCP <code>p75</code> as their average (3.0s)?&rdquo;</strong><br>
  <em>Model answer:</em> No — percentiles cannot be averaged across segments because segment sizes and tail shapes differ wildly. In our LabFlow v11.0 measurement, averaging segment <code>p75</code>s gave <code>3,047 ms</code> while the true overall <code>p75</code> was <code>4,628 ms</code> (a <code>1.58 s</code> error!) because <code>mobile|4g|MISS</code> held <code>40.5%</code> of traffic. Always compute <code>p75</code> from raw samples or mergeable histograms.<br>
  <em>Follow-up &ldquo;why&rdquo;:</em> &ldquo;How do you stop a RUM endpoint from becoming a database bottleneck or security hole?&rdquo; &rarr; Cap payload size (<code>413</code>), validate metric names/ranges (<code>400</code>), strip query PII into route templates (<code>/rooms/:id</code>), batch DB writes in memory/queues, and return <code>204</code>.<br>
  <em>Common mistake:</em> Computing weighted averages of <code>p75</code> (still mathematically wrong!) or logging full <code>window.location.href</code> with tokens into analytics tables.</li>
  <li><strong>[1–2 years] &ldquo;Our client makes four sequential API calls to render a dashboard. Should we use <code>Promise.all</code> or build a BFF aggregate endpoint?&rdquo;</strong><br>
  <em>Model answer:</em> <code>Promise.all</code> removes sequential waiting when calls are independent, cutting round-trip depth from 4 to 1, but still sends 4 HTTP requests and full payloads over mobile radio. A BFF aggregate endpoint cuts both round-trips and HTTP count to 1, trims unused JSON fields, and lets the server apply <code>userId</code>-safe in-flight coalescing on shared public catalog data (just like our LabFlow <code>v4</code> cut DB hits <code>16&times;</code>).<br>
  <em>Follow-up &ldquo;why&rdquo;:</em> &ldquo;What breaks if you naively cache or coalesce a BFF endpoint?&rdquo; &rarr; Mixing public catalog data and private user bookings under one cache key leaks User A&#39;s session to User B; also one slow downstream service stalls the whole BFF unless guarded with <code>Promise.allSettled</code> and <code>AbortSignal.timeout</code>.<br>
  <em>Common mistake:</em> Putting <code>Cache-Control: public</code> on a BFF response that contains user-specific fields.</li>
  <li><strong>[3+ years / Senior] &ldquo;We turned on Lighthouse CI on GitHub Actions, and developers are bypassing it because shared-runner noise fails clean PRs. How do you fix it without weakening the gate?&rdquo;</strong><br>
  <em>Model answer:</em> Three concrete steps: (1) Enforce 0%-noise byte budgets (<code>resource-summary:script:size</code>) as hard <code>error</code> gates since byte counts never fluctuate on noisy runners; (2) Set <code>numberOfRuns: 5</code> with explicit <code>"aggregationMethod": "median-run"</code> inside each assertion&#39;s options object (never at top-level <code>ci.assert</code>, and never the flaky <code>optimistic</code> default or <code>pessimistic</code>) plus Linux CI <code>chromeFlags</code>; (3) Roll out on legacy apps using a <code>baseline + 10%</code> ratchet budget protected by <code>.github/CODEOWNERS</code> and private <code>filesystem</code> artifacts.<br>
  <em>Follow-up &ldquo;why&rdquo;:</em> &ldquo;Why might LHCI stay green while real-user CrUX turns red?&rdquo; &rarr; LHCI tests cold synthetic pages on one viewport without real post-login states, varied Android devices, or real user interaction sequences (INP); lab gates prevent regressions, while field RUM measures truth.<br>
  <em>Common mistake:</em> Lowering <code>numberOfRuns</code> to 1, switching to <code>optimistic</code>, or appending <code>|| true</code> to the CI command.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Run the starter and inspect all 5 fingerprints:</strong> Execute <code>node chay/perf-11-5-lab/01-chapter11-triage-starter.mjs</code> and note your machine&#39;s exact <code>Unthrottled Laptop LCP</code> vs <code>Slow-4G LCP</code>, <code>OldFID</code> vs <code>NewINP</code>, <code>First Load JS gzip</code> (<code>286.3 KB</code>), <code>Trap Avg-of-Segment-p75</code> error (<code>-1,580.7 ms</code>), and <code>piiLeaks</code> count.</li>
    <li><strong>Run the Golden Rule ladder and verify isolated gains:</strong> Execute <code>node chay/perf-11-5-lab/02-chapter11-golden-ladder-solution.mjs</code>. In <code>chay/perf-11-5-lab/labflow-v11-stack.mjs</code>, temporarily tighten <code>BUDGETS.firstLoadJsGzipKB</code> from <code>150</code> to <code>75</code>, re-run <code>03-chapter11-slo-gate-solution.mjs</code> to watch Gate 1 turn <code>[FAIL]</code> (and process exit code become <code>1</code>), then restore <code>150</code>.</li>
    <li><strong>Verify CI green and red paths:</strong> Run <code>node --test chay/perf-11-5-lab/04-frontend-perf-budget.test.mjs</code> (<code>4/4 pass</code>), then run <code>BREAK_FRONTEND=1 node --test chay/perf-11-5-lab/04-frontend-perf-budget.test.mjs</code> to observe all <code>4/4</code> assertions fail cleanly.</li>
    <li><strong>Update your Capstone Milestone 11 record:</strong> Copy <code>lighthouserc.json</code>, <code>.github/workflows/lighthouse-ci.yml</code>, <code>.github/CODEOWNERS</code>, and your adapted <code>tests/frontend-perf-budget.test.mjs</code> into your Capstone repository, append the <code>v0 &rarr; v5</code> ladder table to <code>perf-log.md</code>, write <code>docs/m11-frontend-report.md</code>, and tag <code>milestone-11</code> before moving to <a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-6-quiz">Chapter 11 Quiz (11.6)</a>.</li>
  </ol>
  <p><strong>Done when:</strong> <code>03-chapter11-slo-gate-solution.mjs</code> prints <code>Gate Score: 8/8 | Final Verdict: PASS — READY FOR MILESTONE 11 TAG</code> and writes <code>chay/perf-11-5-lab/m11-perf-report.json</code>; <code>node --test chay/perf-11-5-lab/04-frontend-perf-budget.test.mjs</code> exits <code>0</code> (<code>4/4 pass</code>) and exits non-zero (<code>4/4 fail</code>) under <code>BREAK_FRONTEND=1</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Core Web Vitals (LCP, INP, CLS)</span><span class="v">Google&#39;s three user-centric page experience metrics evaluated at field <code>p75</code> (loading, responsiveness — INP replaced FID in 03/2024 — and visual stability).</span></div>
  <div class="kv"><span class="k">Fast-Laptop Illusion</span><span class="v">Testing unthrottled on localhost/MacBook hides 4G RTT, bandwidth limits, and 4&times; mobile CPU cost, giving falsely green LCP scores.</span></div>
  <div class="kv"><span class="k">First Load JS</span><span class="v">Total gzipped JavaScript downloaded and executed on initial route visit (shared layout chunks + route chunk, excluding <code>next/dynamic</code> lazy chunks).</span></div>
  <div class="kv"><span class="k">API Request Waterfall</span><span class="v">Chained client HTTP calls where each request waits for the previous one to finish, multiplying mobile RTT before data can render.</span></div>
  <div class="kv"><span class="k">In-Flight Request Coalescing</span><span class="v">Sharing one active server promise across concurrent identical public requests to eliminate DB stampedes without leaking private <code>userId</code> data.</span></div>
  <div class="kv"><span class="k">Hardened Batched RUM</span><span class="v">Real User Monitoring endpoint (<code>POST /api/rum</code>) that enforces size/range validation (<code>400</code>/<code>413</code>), scrubs URL PII to <code>/:id</code>, batches DB writes, and returns <code>204</code>.</span></div>
  <div class="kv"><span class="k"><code>median-run</code> Aggregation</span><span class="v">Lighthouse CI mode running 3–5 audits and judging the median run so shared-runner CPU spikes do not cause false fails and lucky dips do not mask regressions.</span></div>
  <div class="kv"><span class="k">Ratchet Budget &amp; <code>CODEOWNERS</code></span><span class="v">Setting initial CI budgets at <code>baseline + 10%</code>, tightening after each optimization sprint, and requiring performance-owner review before relaxing any threshold.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Backend green does not mean frontend green:</strong> On LabFlow <code>v0</code>, <code>ServerAPI_p95 = 87.5 ms</code> hid a <code>4,627.8 ms</code> field <code>LCP p75</code> caused by swallowed <code>Cache-Control</code>, bloated JS, and serial API waterfalls.</li>
  <li><strong>Measure under realistic constraints and real V8 cost:</strong> Unthrottled localhost reported <code>219.1 ms</code> while Slow-4G hit <code>3,362.9 ms</code>; cutting barrel icons and unused locales dropped First Load JS <code>71.3%</code> (<code>286.3 &rarr; 82.2 KB gzip</code>) and paginating cut mobile 4&times; INP <code>10.05&times;</code> (<code>220.2 &rarr; 21.9 ms</code>).</li>
  <li><strong>Eliminate waterfalls and stampedes safely:</strong> One BFF aggregate call replaced 4 serial HTTP calls (<code>p95: 730.8 &rarr; 109.5 ms</code>), and public-key coalescing slashed concurrent DB hits <code>16&times;</code> (<code>48 &rarr; 3</code>) with zero cross-user leaks.</li>
  <li><strong>Never average segment percentiles — and harden RUM:</strong> Averaging segment <code>p75</code>s lied by <code>-1,580.7 ms</code>; batching + validating <code>POST /api/rum</code> boosted throughput <code>8.25&times;</code> (<code>487 &rarr; 4,020 RPS</code>) while blocking poison (<code>400</code>), oversize payloads (<code>413</code>), and PII leaks.</li>
  <li><strong>Pair 0%-noise byte budgets with <code>median (N=5)</code> in CI:</strong> Under real OS CPU noise, <code>median (N=5)</code> scored <code>3/3</code> accuracy while <code>optimistic</code> masked regressions and <code>pessimistic</code>/<code>single</code> falsely blocked clean PRs; <code>CODEOWNERS</code> blocks silent budget tampering.</li>
  <li><strong>Next step:</strong> Lock <code>milestone-11</code>, take the <a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-6-quiz">Chapter 11 Quiz (11.6)</a>, then move into Capacity Planning (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-1-uoc-luong">Chapter 12</a>) and final CI regression guards (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-3-thoai-lui">12.3</a> &amp; <a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-4-bao-cao">14.4</a>).</li>
</ul>

<a class="link-card" href="https://web.dev/articles/vitals" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">web.dev — Core Web Vitals (LCP, INP, CLS)</span><span class="lc-sub">Official definitions, p75 thresholds, and why INP replaced FID in March 2024.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — HTTP (Cache-Control, Server-Timing, status codes)</span><span class="lc-sub">Authoritative reference for edge caching headers, Server-Timing diagnostics, and 204/400/413 semantics.</span></span>
</a>
<a class="link-card" href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Discord Engineering — How Discord Stores Trillions of Messages</span><span class="lc-sub">Real-world production case study of in-flight request coalescing cutting read p99 latency drastically.</span></span>
</a>
<a class="link-card" href="https://sre.google/workbook/alerting-on-slos/" target="_blank" rel="noopener">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">Google SRE Workbook — Alerting on SLOs</span><span class="lc-sub">How to turn client-side and backend percentiles into actionable SLO pass/fail gates and burn alerts.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog — 18 November 2025 Outage Postmortem</span><span class="lc-sub">Why internal config/feature files must be validated with strict bounds just like external user input.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Documentation (node:vm, node:zlib, node:sqlite, node:test)</span><span class="lc-sub">Reference for every zero-dependency built-in module powering the LabFlow v11.0 harness and CI tests.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 11 · Bài 11.5 · Lab &amp; Mốc dự án 11</span>
<h2>Chẩn đoán năm nút thắt tầng frontend và biên trên LabFlow v11.0, chứng minh từng bản sửa theo bậc thang Luật vàng, khoá cổng ngân sách Lighthouse CI và chốt Mốc dự án 11</h2>
<p class="lead">Bài lab tổng hợp này gom trọn bốn bài dạy của Chương 11 vào một phiếu việc OJT / đồ án SWP391 giống hệt thực tế (<strong>PERF-1105</strong>): ngay cả khi bảng giám sát backend báo xanh rờn <code>p95 = 87,5 ms</code>, sinh viên dùng điện thoại 4G ngoài hành lang vẫn có thể chờ <code>4,6 giây</code> mới thấy danh sách phòng, bấm lọc bị khựng tay, nút bấm nhảy lệch ngay dưới ngón tay, còn bảng thu chỉ số người dùng thật thì rò mã token và nghẽn đĩa. Bạn sẽ bóc trần năm nút thắt frontend–biên trên <strong>LabFlow v11.0</strong> (<code>127.0.0.1:19740–19749</code>), sửa <strong>từng thay đổi cô lập một</strong> từ <code>v0 &rarr; v5</code>, chứng minh vì sao <code>median (N=5)</code> đánh bại mặc định nguy hiểm <code>optimistic</code> của Lighthouse CI dưới tranh chấp CPU thật, khoá bộ test CI ngân sách và chống sửa lén bằng <code>node:test</code>, vượt trọn tám cổng SLO và hoàn thành <strong>Mốc dự án 11</strong>.</p>

<div class="callout ok"><p><strong>🧭 Tổng hợp trọn Chương 11:</strong> Bài lab nối liền mọi kỹ năng của Chương 11 — <a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-1-cwv">11.1 Core Web Vitals (LCP, INP, CLS)</a> (thấy tận mắt SQL chậm và header <code>Cache-Control</code> bị nuốt ăn sạch ngân sách <code>2.500 ms</code> của LCP, vì sao INP thay FID từ 03/2024 và bắt sống gói API không phân trang, và công thức W3C CLS <code>impact &times; distance</code> hạ từ <code>0,3132</code> xuống <code>0,0000</code>), <a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-2-lab-field">11.2 Phòng lab vs thực địa: Lighthouse, WebPageTest, RUM</a> (thoát ảo giác laptop mạnh bằng bóp Slow-4G + 4&times; CPU, gia cố trạm thu <code>POST /api/rum</code> gom lô chống đầu độc/quá cỡ/rò PII, và tách phân khúc Client <code>p75</code> không sập bẫy lấy trung bình phân vị), <a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-3-bundle">11.3 Cái giá của JavaScript: phân tích bundle và thác request</a> (đo thật chi phí V8 <code>gunzip + parse + compile + execute</code> trên First Load JS, cắt bẫy barrel và gói ngôn ngữ thừa, gộp thác 4 API nối tiếp thành 1 lời gọi BFF kèm gom request trùng an toàn theo <code>userId</code>), và <a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-4-lighthouse-ci">11.4 Ngân sách hiệu năng và Lighthouse CI</a> (ghép cổng byte 0% nhiễu với cổng thời gian <code>median-run</code> dưới nhiễu CPU thật, triển khai bánh cóc và kiểm toán chống sửa lén qua <code>CODEOWNERS</code>).</p></div>

<div class="callout ok"><p>↪ Đã học ở các khoá nền (mở xem lại nhanh nếu cần): <a href="/courses/nextjs/learn?lessonSlug=nextjs-17-5-core-web-vitals">Next.js 17.5</a>, <a href="/courses/nextjs/learn?lessonSlug=nextjs-18-1-do-truoc">18.1</a>, <a href="/courses/nextjs/learn?lessonSlug=nextjs-18-2-next-image">18.2</a>, <a href="/courses/nextjs/learn?lessonSlug=nextjs-18-3-it-javascript">18.3</a>, <a href="/courses/nextjs/learn?lessonSlug=nextjs-18-4-fonts-assets">18.4</a>, <a href="/courses/nextjs/learn?lessonSlug=nextjs-18-5-do-trung-thuc">18.5</a> &amp; <a href="/courses/nextjs/learn?lessonSlug=nextjs-10-4-streaming-suspense">10.4</a> (CWV trong Next.js, <code>&lt;Image&gt;</code>, font, giảm JS, streaming Suspense), <a href="/courses/react/learn?lessonSlug=rx-8-3-lazy">React 8.3</a> &amp; <a href="/courses/react/learn?lessonSlug=rx-14-3-build-deploy">14.3</a> (<code>React.lazy</code>, bẫy barrel, ngân sách build), <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-2-trung-binh-noi-doi">Observability 4.2</a> &amp; <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-3-histogram">4.3</a> (phân vị vs trung bình), <a href="/courses/deploy-vps/learn?lessonSlug=deploy-12-4-cdn-tep-tinh">Deploy VPS 12.4</a> (header cache CDN), <a href="/courses/github-actions/learn?lessonSlug=ga-2-4-buoc-ma-thoat">GitHub Actions 2.4</a>, <a href="/courses/github-actions/learn?lessonSlug=ga-5-4-artifact">5.4</a>, <a href="/courses/github-actions/learn?lessonSlug=ga-7-3-phuong-sai">7.3</a>, <a href="/courses/github-actions/learn?lessonSlug=ga-8-2-flake">8.2</a> &amp; <a href="/courses/github-actions/learn?lessonSlug=ga-14-1-cong-chat-luong">14.1</a> (mã thoát, artifact, phương sai runner, cổng bắt buộc), và <a href="/courses/interview-prep/learn?lessonSlug=pv-6-3-trinh-duyet">Phỏng vấn IT 6.3</a> (đường render trình duyệt). Phần khai thác Search Console và sửa SEO chi tiết sẽ học kỹ ở <a href="/courses/seo-analytics">SEO &amp; Analytics</a>. Bài lab này không giảng lại cú pháp mà đặt toàn bộ tầng frontend, BFF, RUM và CI lên bàn đo thật.</p></div>

<h3>1. Bối cảnh và yêu cầu công việc thực tế</h3>
<p>Nhóm OJT ở FPT Software (hoặc nhóm đồ án SWP391 làm <strong>LabFlow v11.0</strong>) của bạn đã tối ưu xong Node.js (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-6-7-lab">Mốc dự án 6</a>), PostgreSQL (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-6-lab">Mốc dự án 8</a>), Redis/CDN (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-3-cdn">Chương 9</a>) và giới hạn máy chủ/container/nginx (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-5-lab">Mốc dự án 10</a>). Bảng giám sát backend của bạn sáng xanh đẹp mắt với <code>ServerAPI_p95 = 87,5 ms</code>. Thế nhưng sáng ngày mở đăng ký phòng lab, sinh viên đứng ngoài hành lang dùng 4G đồng loạt kêu trời: trang <code>/rooms</code> xoay hơn bốn giây mới hiện danh sách, bấm lọc bị đơ màn hình, nút &ldquo;Đặt phòng ngay&rdquo; nhảy lệch đúng lúc sắp chạm tay, còn bảng thu chỉ số người dùng thật (RUM — Real User Monitoring, giám sát người dùng thật) đang đầy ắp mã token đăng nhập và nghẽn ổ đĩa vì ghi lẻ từng dòng.</p>
<p>Một bạn cùng nhóm mở Pull Request (PR) đề xuất: <em>&ldquo;Mình vừa chạy Lighthouse trên MacBook Pro — LCP có 219 ms, xanh lét! Còn trung bình cộng của bốn phân khúc RUM chỉ là 3,0 giây chứ đâu tới 4,6 giây. Chỉnh Lighthouse CI xuống <code>numberOfRuns: 1</code>, bật chế độ <code>optimistic</code> và nâng ngân sách JS lên 350 KB cho PR đỡ bị chặn!&rdquo;</em></p>
<p>Anh Tech Lead chặn ngay PR đó và giao phiếu việc <strong>PERF-1105</strong> cho bạn: <em>&ldquo;Số đo trên laptop mạnh ở localhost là ảo giác, lấy trung bình cộng các phân vị p75 là sai toán học, còn nới ngân sách chỉ giấu đi lỗi thoái lui. Hãy đo lộ cả năm dấu vân tay frontend–biên trên LabFlow v11.0, tối ưu <strong>từng tầng một</strong> từ <code>v0 &rarr; v5</code>, chứng minh <code>median (N=5)</code> trước tranh chấp CPU thật, khoá chốt chặn ngân sách và chống sửa lén bằng <code>node:test</code> trong CI, vượt đủ tám cổng SLO và gắn thẻ <code>milestone-11</code>.&rdquo;</em></p>
<p><strong>Môi trường trên máy bạn:</strong> Node.js 22+ (macOS, Linux hoặc Windows — không cần cài thêm bất kỳ gói npm nào; dùng hoàn toàn thư viện có sẵn <code>node:http</code>, <code>node:zlib</code>, <code>node:vm</code>, <code>node:sqlite</code>, <code>node:worker_threads</code> và <code>node:test</code>). Mọi script trong <code>chay/perf-11-5-lab/</code> chỉ bám địa chỉ <code>127.0.0.1</code> trên dải cổng dành riêng cho khoá (<code>19740–19749</code>), tự dọn sạch kết nối và cơ sở dữ liệu trong <code>finally</code>, chạy xong trong vài giây.</p>
<p>Hãy tưởng tượng LabFlow v11.0 như một <strong>quán phở giờ trưa</strong> mà bếp nấu mỗi bát chỉ mất 87 ms (<code>ServerAPI_p95</code>), nhưng khách ngồi ngoài bàn vẫn chờ 4,6 giây mới được ăn vì năm lỗi ngay khu vực phục vụ: (1) quầy thu ngân vứt mất bảng thực đơn treo sẵn (nginx nuốt header <code>Cache-Control</code>) nên khách nào vào cũng phải chạy tuốt xuống bếp hỏi lại (SQL chậm + thiếu preload); (2) mỗi khách bị dúi vào tay cuốn thực đơn dày 286 KB chứa đủ 80 thứ tiếng và hàng trăm biểu tượng không dùng (bẫy barrel + locale thừa) kèm bảng kê 15.000 dòng làm tay khách khựng lại khi chỉ món (<code>INP &gt; 200 ms</code>); (3) nhân viên đặt bàn trống rồi bất ngờ thả tấm biển khuyến mãi và tấm ảnh khổng lồ chen ngang làm đũa khách chọc nhầm sang bát bên cạnh (<code>CLS = 0,3132</code>); (4) thay vì bê một mâm đủ đồ, phục vụ đi bộ bốn chuyến lẻ từ bàn ra quầy cho từng khách (thác 4 API nối tiếp) trong khi 48 khách cùng hỏi một câu giống hệt nhau mà bếp vẫn nấu lại 48 lần (không gom request trùng); và (5) hòm góp ý ngoài cửa mở khoá sổ ghi từng tờ phiếu một mà không lọc phiếu phá rối hay số điện thoại khách ghi nhầm lên đó (RUM chưa gia cố), còn thanh tra chất lượng chỉ chấm điểm bát ngon nhất trong ngày (<code>optimistic</code> LHCI).</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 4 · Ngân sách CI &amp; Quản trị (11.4)</span><span class="lz-v">Ngân sách byte 0% nhiễu (<code>&le; 150 KB gzip</code>), trung vị <code>median (N=5)</code> chống nhiễu CPU trên runner dùng chung, lộ trình bánh cóc (ratchet) và chốt <code>CODEOWNERS</code> chặn sửa lén.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Lab vs Thực địa &amp; RUM (11.2)</span><span class="lz-v">Bóp mạng Slow-4G + 4&times; CPU phá ảo giác laptop mạnh, gia cố trạm thu gom lô <code>POST /api/rum</code> (<code>400</code>/<code>413</code>/tẩy PII/<code>204</code>) và tách phân khúc Client <code>p75</code> theo <code>(thiết bị, mạng, cache)</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Cái giá JS &amp; Thác API (11.3)</span><span class="lz-v">Đo thật chi phí V8 <code>gunzip + parse + compile + execute</code> trên First Load JS, dọn barrel/locale thừa và đẩy biểu đồ sang <code>next/dynamic</code>, gộp thác 4 API thành 1 BFF + gom request trùng an toàn theo <code>userId</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Core Web Vitals &amp; TTFB biên (11.1)</span><span class="lz-v">Index + JOIN SQL, khôi phục <code>Cache-Control</code> + <code>Server-Timing</code> + <code>preload</code> ảnh hero cho LCP, phân trang gói API cho INP (thay FID từ 03/2024), và đặt sẵn kích thước giữ chỗ cho CLS = <code>0,0000</code>.</span></div>
</div>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Chặng 0 · Khám bệnh</span><span class="lz-t">Lộ 5 dấu vân tay frontend</span><span class="lz-d">Chạy bản khởi đầu <code>01</code> trên LabFlow <code>v0</code> (<code>127.0.0.1:19740</code>) ghi nhận LCP laptop vs 4G, FID vs INP, CLS <code>0,3132</code>, <code>286,3 KB</code> First Load JS, thác 4 API, RUM hở + điểm mù <code>p75</code> và bẫy <code>optimistic</code> LHCI.</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 1 · Luật vàng</span><span class="lz-t">Bậc thang cô lập <code>v0 &rarr; v5</code></span><span class="lz-d">Bật từng bản sửa một (<code>02</code>, cổng <code>19741–19746</code>): <code>v1</code> SQL/cache/preload &rarr; <code>v2</code> gọt bundle + phân trang 20 &rarr; <code>v3</code> kích thước CLS &rarr; <code>v4</code> BFF + gom trùng an toàn &rarr; <code>v5</code> RUM gom lô gia cố + cổng CI.</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 2 · Nhiễu CI</span><span class="lz-t">Chứng minh trung vị &amp; quản trị</span><span class="lz-d">Chạy <code>03</code> Chặng 1–2 với nhiễu CPU thật từ <code>worker_threads</code> chứng minh <code>median (N=5) = 3/3</code> so với <code>single 1/3</code> &amp; <code>optimistic 2/3</code>, và <code>CODEOWNERS</code> chặn PR #512, duyệt PR #513.</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 3 · 8 Cổng SLO</span><span class="lz-t">Chốt <code>v5</code> &amp; khoá bộ test CI</span><span class="lz-d">Vượt <code>8/8</code> cổng trên <code>127.0.0.1:19747</code> (<code>03</code> Chặng 3), xuất <code>m11-perf-report.json</code>, chạy <code>node --test</code> trên <code>04-frontend-perf-budget.test.mjs</code> (<code>4/4 xanh</code>, <code>4/4 đỏ</code> khi bật <code>BREAK_FRONTEND=1</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 4 · Mốc 11</span><span class="lz-t">Cấu hình production &amp; thẻ Git</span><span class="lz-d">Commit <code>lighthouserc.json</code>, <code>.github/workflows/lighthouse-ci.yml</code>, <code>.github/CODEOWNERS</code>, <code>docs/m11-frontend-report.md</code>, cập nhật <code>perf-log.md</code> và gắn thẻ <code>milestone-11</code>.</span></div>
</div>

<h3>2. Yêu cầu bắt buộc</h3>
<p>Hoàn thành đủ <strong>năm yêu cầu đánh số</strong> dưới đây trước khi mở lời giải tham khảo:</p>
<ol>
  <li><strong>Chạy bản khởi đầu và tách bạch năm dấu vân tay frontend–biên (11.1–11.4):</strong> Chạy <code>node chay/perf-11-5-lab/01-chapter11-triage-starter.mjs</code> và giải thích vì sao cả ba lập luận của bạn cùng nhóm (LCP MacBook = <code>219,1 ms</code>, trung bình cộng phân khúc <code>p75</code> = <code>3.047 ms</code>, và chuyển LHCI về <code>optimistic</code> / 1 lượt) đều sai nguy hiểm. Ghi lại đủ năm dấu vân tay của <code>v0</code>: (1) laptop <code>LCP = 219,1 ms [GOOD]</code> vs Slow-4G <code>LCP = 3.362,9 ms [NEEDS_IMPR]</code>, <code>OldFID = 36,5 ms [GOOD]</code> vs <code>NewINP = 219,7 ms [NEEDS_IMPR]</code> trên gói <code>3.576,4 KB</code> (15.000 phòng), và <code>CLS = 0,3132 [POOR]</code>; (2) <code>First Load JS = 286,3 KB gzip</code> (<code>OVER_BUDGET</code> so với ngưỡng <code>150 KB</code>) đốt <code>108 ms</code> luồng chính V8 di động 4&times;; (3) thác 4 API nối tiếp tốn <code>192</code> request HTTP (<code>4/lượt xem</code>, <code>p95 = 774 ms</code>, <code>48</code> lượt đánh DB, <code>0</code> lượt gom trùng); (4) trạm RUM chưa gia cố lọt sạch gói độc/quá cỡ (<code>0</code> lượt chặn <code>400/413</code>), làm rò <code>160</code> URL chứa token/email, ghi lẻ <code>175</code> giao dịch (<code>426,5 RPS</code>), còn dữ liệu thực địa cho <code>ServerAPI_p95 = 87,5 ms</code> che giấu <code>Client_LCP_p75 = 4.627,8 ms [POOR]</code> do phân khúc <code>mobile|4g|MISS</code> (<code>5.039,3 ms</code>, chiếm <code>40,5%</code>); và (5) PR thoái lui <code>[2920, 2870, 2410, 2950, 2890] ms</code> lọt qua ở chế độ <code>optimistic</code> (<code>2.410 ms</code>) trong khi <code>median</code> chặn đứng ở <code>2.890 ms</code>.</li>
  <li><strong>Thực thi bậc thang cô lập Luật vàng <code>v0 &rarr; v5</code> (11.1–11.4):</strong> Bật đúng một bản sửa cho mỗi phiên bản trên <code>LabFlow v11.0</code> (<code>127.0.0.1:19741–19746</code>): <code>v1</code> thêm index + JOIN SQL + khôi phục <code>Cache-Control</code> + <code>preload</code> ảnh hero &rarr; <code>v2</code> bỏ barrel/locale thừa + <code>next/dynamic</code> cho biểu đồ + phân trang <code>limit=20</code> &rarr; <code>v3</code> đặt sẵn <code>width</code>/<code>height</code> ảnh hero + <code>min-height</code> khung banner &rarr; <code>v4</code> gộp <code>/api/bff/rooms-page</code> + gom request trùng an toàn theo <code>userId</code> &rarr; <code>v5</code> gia cố gom lô <code>POST /api/rum</code> + cổng CI <code>median (N=5)</code>. Giải thích vì sao <code>v1</code> kéo Slow-4G LCP xuống dưới <code>1,5 giây</code> nhưng Field <code>p75</code> vẫn kẹt ở <code>3.065,8 ms [NEEDS_IMPR]</code> cho tới khi <code>v2</code> gọt bundle, và vì sao <code>v3</code> chỉ hạ đúng CLS mà không ảnh hưởng chỉ số nào khác.</li>
  <li><strong>Chứng minh khả năng chống nhiễu CI &amp; kiểm toán chống sửa lén <code>CODEOWNERS</code> (11.4):</strong> Chạy <code>03-chapter11-slo-gate-solution.mjs</code> Chặng 1–2 dưới tranh chấp CPU thật từ <code>node:worker_threads</code> trên ba kịch bản PR để chứng minh <code>median (N=5)</code> đạt chuẩn <code>3/3</code> trong khi <code>single</code> (<code>1/3</code>), <code>pessimistic</code> (<code>1/3</code>) và <code>optimistic</code> (<code>2/3</code>) đều sai lệch (hoặc chặn oan hoặc lọt lỗi). Kiểm chứng PR sửa lén cấu hình (#512) bị chặn <code>TAMPER_BLOCKED (exit=1)</code> còn PR có <code>@org/perf-owners</code> ký duyệt (#513) được thông qua <code>APPROVED_EXCEPTION (exit=0)</code>.</li>
  <li><strong>Vượt 8 cổng SLO frontend &amp; khoá bộ test ngân sách tự động trong CI (11.1–11.4):</strong> Đạt <code>8/8 PASS</code> ở <code>03</code> Chặng 3 (sinh tệp <code>m11-perf-report.json</code>), chạy <code>node --test chay/perf-11-5-lab/04-frontend-perf-budget.test.mjs</code> (<code>4/4 xanh</code>), sau đó thử với <code>BREAK_FRONTEND=1</code> để xác nhận cả bốn chốt chặn lập tức báo đỏ.</li>
  <li><strong>Chuẩn bị cấu hình production Lighthouse CI / GitHub Actions / <code>CODEOWNERS</code> &amp; gắn thẻ Mốc dự án 11:</strong> Chuyển các chốt lab thành tệp thật cho repo dự án cuối khoá — <code>lighthouserc.json</code>, <code>.github/workflows/lighthouse-ci.yml</code>, <code>.github/CODEOWNERS</code>, đoạn gửi <code>web-vitals</code> + <code>sendBeacon</code>, báo cáo <code>docs/m11-frontend-report.md</code> và cập nhật <code>perf-log.md</code> — rồi gắn thẻ <code>milestone-11</code>.</li>
</ol>

<div class="callout danger"><p><strong>Nhắc nhở an toàn &amp; pháp lý (bắt buộc):</strong> Mọi script chạy được trong bài lab này chỉ bám <code>127.0.0.1</code> trên các cổng <code>19740–19749</code> (trong dải dành riêng của khoá), đều có hẹn giờ tự thoát sau 20 giây và đóng sạch máy chủ cùng cơ sở dữ liệu trong <code>finally</code>. Tuyệt đối không chạy vòng lặp đo Lighthouse hay bắn lưu lượng RUM thử tải lên trang web của người khác hoặc máy chủ production khi chưa có văn bản đồng ý (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Bài 0.2</a>).</p></div>

<h3>3. Mã khởi đầu (chạy thật trên <code>127.0.0.1:19740</code>)</h3>
<p>Script khởi đầu <code>chay/perf-11-5-lab/01-chapter11-triage-starter.mjs</code> nhập bộ khung dùng chung <code>chay/perf-11-5-lab/labflow-v11-stack.mjs</code>, khởi chạy <code>LabFlow v11.0</code> khi tắt sạch cả năm cờ tối ưu (<code>v0</code>), thực thi truy vấn SQLite thật, nén <code>zlib.gzipSync</code> và biên dịch/chạy JS thật bằng <code>vm.Script</code> trên động cơ V8, chạy thác request đồng thời mô hình đóng (<code>c=16</code>, <code>48</code> lượt mở trang), bắn <code>175</code> gói RUM (gồm <code>10</code> gói đầu độc và <code>5</code> gói quá cỡ), tổng hợp tập thực địa <code>1.200</code> lượt xem và kiểm toán diff cấu hình LHCI. Lưu ý minh bạch: vì máy soạn chạy Node.js thuần không có Chrome không đầu (headless) hay <code>tc netem</code>, mô hình bóp mạng dùng các hằng số Slow-4G công khai ngay trong output (<code>RTT=150 ms</code>, <code>BW=200 KB/s</code>, <code>CPU=4&times;</code>, <code>API_RTT=80 ms</code>) ghép với TTFB cục bộ thật, kích thước byte nén gzip thật và thời gian chạy V8 thật:</p>

<pre><code class="language-javascript">// chay/perf-11-5-lab/01-chapter11-triage-starter.mjs (trích phần lõi — bản đầy đủ trong chay/perf-11-5-lab/)
const v0Cfg = {
  port: 19740,
  fixTtfbAndCache: false,     // 11.1/11.2: SQL N+1 thiếu index + Cache-Control: no-store
  fixBundleAndInp: false,     // 11.3/11.1: barrel icon + locale thừa + API trả 15.000 dòng
  fixClsLayout: false,        // 11.1: ảnh hero thiếu kích thước + banner chèn muộn
  fixWaterfallAndBff: false,  // 11.3: thác 4 API nối tiếp + không gom request trùng
  fixRumAndCiBudget: false,   // 11.2/11.4: RUM ghi lẻ không lọc + LHCI optimistic 1 lượt
};

const srv = await startLabFlowV11Server(v0Cfg);
const page = await measurePageLoad({ baseUrl: srv.baseUrl, cfg: v0Cfg });
const wf = await runWaterfallVsBffLoad({ baseUrl: srv.baseUrl, fixWaterfallAndBff: false, concurrency: 16, viewsPerWorker: 3 });
const rum = await runRumIngestLoad({ baseUrl: srv.baseUrl, totalValid: 160, concurrency: 16 });
const field = generateFieldRumDataset(v0Cfg);
// In đủ 5 dấu vân tay: Laptop vs Slow-4G, kiểm kê V8 bundle, thác 4 API,
// độ an toàn RUM &amp; điểm mù Client p75 vs Server p95, và bẫy optimistic + sửa lén LHCI</code></pre>

<p>Chạy script khởi đầu trên máy của bạn:</p>
<pre><code class="language-bash">node chay/perf-11-5-lab/01-chapter11-triage-starter.mjs</code></pre>

<p>Output chạy thật đo trên máy soạn (macOS arm64, Node 26.8.1, một lần chạy — con số mili-giây trên máy bạn sẽ khác):</p>
<div class="out">=== LABFLOW v11.0 TRIAGE STARTER (v0 — ALL 5 FRONTEND &amp; EDGE BOTTLENECKS) ===
Host: darwin arm64 | Node v26.8.1 | Server: 127.0.0.1:19740
Slow-4G Model: RTT=150ms | BW=200KB/s (1.6Mbps) | CPU=4x | API_RTT=80ms

[Fingerprint 1 — 11.1/11.2 Fast-Laptop Illusion vs Slow-4G Mobile CWV]
Cache-Control="no-store" | Server-Timing="db;dur=115.5, cache;desc=MISS"
Unthrottled Laptop: LCP=219.1ms [GOOD] (localTTFB=143.4ms)
Slow-4G + 4x CPU  : TTFB=463.4ms | LCP=3362.9ms [NEEDS_IMPR] | TBT=178ms
INP vs Old FID    : payload=3576.4KB (15000 rooms) | OldFID=36.5ms [GOOD] | NewINP=219.7ms [NEEDS_IMPR]
CLS Layout Shift  : score=0.3132 [POOR] (unsized-hero-image-loaded=0.1791, late-injected-announcement-banner=0.134)

[Fingerprint 2 — 11.3 Next.js First Load JS Audit &amp; Real V8 Parse/Compile/Exec]
  chunk=framework       scope=shared raw=  96.9KB | gzip= 41.4KB | v8_1x= 3.8ms | React + Next.js runtime
  chunk=app_layout      scope=shared raw=  44.5KB | gzip= 18.6KB | v8_1x= 2.2ms | Navbar + auth shell
  chunk=icons_barrel    scope=shared raw= 219.5KB | gzip=   95KB | v8_1x= 7.3ms | BARREL BLOAT: import * from ui/icons
  chunk=moment_locales  scope=shared raw= 164.5KB | gzip= 68.2KB | v8_1x= 5.8ms | UNUSED: 80+ date locales bundled
  chunk=rooms_route     scope=route  raw= 145.5KB | gzip=   63KB | v8_1x= 7.9ms | /rooms + eager heavy analytics chart
First Load JS: raw=670.9KB | gzip=286.3KB vs budget=150KB [OVER_BUDGET]
V8 MainThread: 1x=27ms -&gt; 4x_mobile=108ms (same KB as WebP image = 0.0ms JS main thread)

[Fingerprint 3 — 11.3 Serial 4-Step API Waterfall &amp; DB Stampede (Closed-Model c=16, 48 views)]
HTTP calls=192 (4/view) | avgPayload=3576.6KB/view | p50=609.2ms | p95=774ms | throughput=23.1 views/s
DB hits on /api/lab-stats=48 | coalesced=0

[Fingerprint 4 — 11.2 Unhardened RUM Ingest &amp; Client p75 vs Server p95 Blind Spot]
RUM Ingest: sent=175 | RPS=426.5 | p95=70.1ms | commits=175 | statuses={"200":175}
RUM Safety: rejected400=0 | rejected413=0 | piiLeaks=160 | sampleRoute="/rooms/1000?token=jwt_secret_0&amp;email=cuong0@fpt.edu.vn"
Field (N=1200): ServerAPI_p95=87.5ms [GREEN] vs Client_LCP_p75=4627.8ms [POOR] (Mean=3189.4ms)
Trap Avg-of-Segment-p75=3047.1ms (error=-1580.7ms vs true p75=4627.8ms)
  seg=desktop|wifi|HIT   share=25.8% (n=310) | LCP_p75=1373.9ms [GOOD]
  seg=desktop|wifi|MISS  share= 9.2% (n=110) | LCP_p75=2668.8ms [NEEDS_IMPR]
  seg=mobile|4g|HIT      share=24.5% (n=294) | LCP_p75=3106.3ms [NEEDS_IMPR]
  seg=mobile|4g|MISS     share=40.5% (n=486) | LCP_p75=5039.3ms [POOR]

[Fingerprint 5 — 11.4 Flaky Optimistic LHCI Gate &amp; Silent Budget Tampering]
Regressed PR 5-run LCP=[2920,2870,2410,2950,2890]ms | optimistic=2410ms [FALSE_PASS] vs median=2890ms [BLOCKED]
Silent PR config diff (no CODEOWNERS): status=TAMPER_BLOCKED | violations=6 (numberOfRuns lowered below 3 (flaky single-run gate); severity downgraded on resource-summary:script:size: error -&gt; warn; aggregationMethod is "optimistic" on resource-summary:script:size (masks regressions); budget relaxed on resource-summary:script:size: 153600 -&gt; 350000; aggregationMethod is "optimistic" on largest-contentful-paint (masks regressions); budget relaxed on largest-contentful-paint: 2500 -&gt; 4000)</div>

<p>Hãy đọc kỹ cách cả năm ảo giác của Chương 11 cùng lộ diện trong một lần chạy: trên laptop không bóp, LCP sáng xanh ở <code>219,1 ms [GOOD]</code>, nhưng sang Slow-4G đã phình gấp <code>15,3&times;</code> lên <code>3.362,9 ms [NEEDS_IMPR]</code>. Chỉ số cũ <code>OldFID</code> báo <code>36,5 ms [GOOD]</code> trong khi <code>NewINP</code> trượt ở <code>219,7 ms [NEEDS_IMPR]</code> vì trình duyệt phải bóc JSON, lọc và sắp xếp <code>15.000</code> phòng không phân trang (<code>3,57 MB</code>). Backend báo xanh <code>ServerAPI_p95 = 87,5 ms</code>, nhưng người dùng thật gánh <code>Client_LCP_p75 = 4.627,8 ms [POOR]</code> — và phép lấy trung bình cộng bốn <code>p75</code> phân khúc đã nói dối nhẹ đi tới <strong><code>-1.580,7 ms</code></strong>! Trong khi đó, trạm RUM chưa gia cố lưu nguyên <code>160</code> mã JWT và email vào SQLite và cho cả <code>15</code> gói đầu độc/quá cỡ lọt qua với mã <code>HTTP 200</code>.</p>

<h3>4. Gợi ý theo 3 bậc (mở từng bậc một)</h3>
<p>Tự chẩn đoán và thử sửa <code>labflow-v11-stack.mjs</code> từng tầng trước. Kẹt mới đọc Bậc 1, rồi Bậc 2, rồi Bậc 3.</p>

<div class="callout warn">
  <p><strong>Bậc 1 — Hướng khoanh vùng (triệu chứng nào thuộc bài nào):</strong></p>
  <ul>
    <li><code>Cache-Control="no-store"</code>, <code>db;dur=115.5</code>, <code>LCP=3363 ms</code> và <code>CLS=0,3132</code> thuộc <strong>Core Web Vitals &amp; TTFB biên (11.1)</strong>: sửa index/JOIN SQL, khôi phục cache biên + <code>preload</code> ảnh hero, và đặt kích thước giữ chỗ cố định cho ảnh/banner.</li>
    <li><code>First Load JS = 286,3 KB gzip</code>, <code>NewINP = 219,7 ms</code> và <code>192 lượt HTTP (4/lượt xem, 48 lượt DB)</code> thuộc <strong>Cái giá JS &amp; Thác request (11.3)</strong>: diệt bẫy barrel và locale thừa, tách lười biểu đồ bằng <code>next/dynamic</code>, phân trang <code>/api/rooms?limit=20</code>, rồi gộp 4 gọi nối tiếp thành 1 BFF + gom request trùng đang bay.</li>
    <li><code>RUM 426,5 RPS / 175 commit / 160 rò PII / 0 lượt chặn 400/413</code> và <code>ServerAPI_p95=87,5 ms vs Client_LCP_p75=4627,8 ms</code> thuộc <strong>Lab vs Thực địa &amp; RUM (11.2)</strong>: kiểm định và chặn cỡ gói tin, tẩy PII thành <code>/rooms/:id</code>, gom lô ghi DB và tính <code>p75</code> thật theo phân khúc thay vì lấy trung bình cộng.</li>
    <li><code>optimistic=2410ms [FALSE_PASS]</code> và việc sửa lén <code>lighthouserc.json</code> thuộc <strong>Ngân sách &amp; Lighthouse CI (11.4)</strong>: ép tường minh <code>"aggregationMethod": "median-run"</code> trong object options của từng assertion (không đặt ở cấp ngoài <code>ci.assert</code>) với <code>numberOfRuns &gt;= 3</code> (tốt nhất là <code>5</code>), ghép cổng byte với cổng thời gian và bảo vệ cấu hình bằng <code>CODEOWNERS</code>.</li>
  </ul>
</div>

<div class="callout warn">
  <p><strong>Bậc 2 — Thiết kế bản sửa cụ thể (mỗi phiên bản <code>v0 &rarr; v5</code> chỉ đổi một thứ):</strong></p>
  <ul>
    <li><code>v1 (fixTtfbAndCache)</code>: Tạo index ghép <code>idx_bookings_room_status(room_id, status)</code>, đổi N+1 sang <code>LEFT JOIN ... GROUP BY</code> kèm cache TTL, trả <code>Cache-Control: public, max-age=60, s-maxage=300, stale-while-revalidate=60</code> + <code>Server-Timing</code> + <code>&lt;link rel="preload" as="image" fetchpriority="high"&gt;</code>.</li>
    <li><code>v2 (fixBundleAndInp)</code>: Thay <code>icons_barrel</code> và <code>moment_locales</code> bằng import tỉa nhánh (tree-shaking), đẩy <code>chart_lazy</code> sang <code>next/dynamic</code> và phân trang <code>/api/rooms</code> còn <code>20</code> dòng (thay vì <code>15.000</code>).</li>
    <li><code>v3 (fixClsLayout)</code>: Khai báo rõ <code>width="1200" height="600"</code> trên ảnh hero và đặt <code>min-height</code> cố định cho khung banner thông báo để phần tử tải sau không đẩy lệch điểm ảnh nào.</li>
    <li><code>v4 (fixWaterfallAndBff)</code>: Mở tuyến <code>/api/bff/rooms-page?userId=...</code> gộp lịch đặt cá nhân + thống kê + 20 phòng trong 1 vòng khứ hồi HTTP; chỉ gom trùng khoá danh mục <em>công khai</em> (<code>catalog:page1:limit20</code>) trong một <code>Map</code> (luôn có <code>.finally(() =&gt; map.delete(key))</code>) trong khi giữ riêng phần dữ liệu theo <code>userId</code> và trả <code>Cache-Control: private, no-store</code>.</li>
    <li><code>v5 (fixRumAndCiBudget)</code>: Chặn gói tin <code>&gt; 4 KB</code> bằng mã <code>413</code>, chặn tên chỉ số lạ hoặc giá trị vượt ngưỡng bằng mã <code>400</code>, chuẩn hoá URL qua <code>sanitizeRumPath()</code> thành <code>/rooms/:id</code>, gom <code>40</code> sự kiện hợp lệ trong RAM rồi xả trong một giao dịch SQLite (trả <code>204</code>), và chạy <code>median (N=5)</code> + <code>auditLhciConfigDiff()</code> trong CI.</li>
  </ul>
</div>

<div class="callout ok">
  <p><strong>Bậc 3 — Lệnh kiểm chứng &amp; tiêu chí đạt chuẩn:</strong></p>
  <p>Chạy <code>node chay/perf-11-5-lab/02-chapter11-golden-ladder-solution.mjs</code> để xem từng nấc <code>v0 &rarr; v5</code> dịch chuyển đúng chỉ số mục tiêu, rồi chạy <code>node chay/perf-11-5-lab/03-chapter11-slo-gate-solution.mjs</code> đạt <code>8/8</code> cổng và xuất <code>m11-perf-report.json</code>. Cuối cùng chạy <code>node --test chay/perf-11-5-lab/04-frontend-perf-budget.test.mjs</code> (<code>4/4 xanh</code>) và kiểm chứng <code>BREAK_FRONTEND=1 node --test chay/perf-11-5-lab/04-frontend-perf-budget.test.mjs</code> báo đỏ cả <code>4/4</code>.</p>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy 1 — Tin Lighthouse trên laptop localhost, tin FID cũ hoặc chỉ chặn bằng điểm tổng hợp Performance.</strong> Laptop mạnh chạy <code>127.0.0.1</code> che sạch độ trễ RTT 4G và CPU di động chậm (<code>219,1 ms</code> so với <code>3.362,9 ms</code> trên Slow-4G). FID cũ bỏ qua hoàn toàn thời gian chạy sự kiện bấm và vẽ khung hình tiếp theo (<code>36,5 ms [GOOD]</code> trong khi INP thật trượt <code>219,7 ms</code>). Còn chỉ chặn CI bằng điểm tổng hợp <code>categories:performance &gt;= 0.90</code> sẽ để đồng đội âm thầm nhét thêm <code>100 KB</code> JS miễn lượt đo TBT hôm đó may mắn — luôn ghép cổng byte 0% nhiễu (<code>resource-summary:script:size</code>) với từng chỉ số CWV riêng lẻ.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy 2 — Lấy trung bình cộng các <code>p75</code> phân khúc hoặc để hở trạm thu <code>POST /api/rum</code>.</strong> Phân vị không có tính cộng: lấy trung bình bốn phân khúc <code>p75</code> cho ra <code>3.047,1 ms</code> trong khi <code>p75</code> toàn cục thật là <code>4.627,8 ms</code> (sai lệch tới <code>-1.580,7 ms</code>!). Luôn tính phân vị từ mẫu thô hoặc ô histogram và tách lát theo <code>(device, net, cache)</code>. Đừng bao giờ để <code>POST /api/rum</code> lưu nguyên URL gốc (rò token JWT/email), nhận số liệu rác không kiểm biên (đầu độc bảng SLO), hay commit đĩa đồng bộ từng gói tin (tự tạo nút thắt CSDL cho chính mình).</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy 3 — Bỏ quên mặc định <code>optimistic</code> (hoặc đặt nhầm chỗ <code>aggregationMethod</code>) trong Lighthouse CI và trộn dữ liệu riêng tư vào bộ đệm gom trùng BFF.</strong> Lighthouse CI mặc định chọn <code>aggregationMethod: "optimistic"</code> trên từng assertion (lấy lượt may mắn nhất trong 5 lần chạy), khiến một PR thoái lui rõ rệt vẫn lọt ở <code>2.410 ms</code> dù 4/5 lượt trượt quanh <code>2.900 ms</code>! Tệ hơn, nếu bạn đặt <code>"aggregationMethod": "median-run"</code> ở cấp ngoài của <code>ci.assert</code> thay vì đặt bên trong object options của từng assertion (<code>["error", { "maxNumericValue": 2500, "aggregationMethod": "median-run" }]</code>), <code>@lhci/cli</code> sẽ báo lỗi cấu hình hoặc bỏ qua và âm thầm rơi về mặc định <code>"optimistic"</code>. Nguy hiểm không kém: khi dựng tuyến BFF có gom request trùng đang bay, TUYỆT ĐỐI không gom chung hay gắn <code>Cache-Control: public</code> cho phản hồi chứa dữ liệu đặt phòng riêng của từng <code>userId</code> — chỉ gom trùng khoá danh mục công khai và giữ phần cá nhân tách biệt hoàn toàn theo từng request.</p></div>

<h3>5. Bảng chấm điểm (Tổng: 10 điểm)</h3>
<table>
  <thead>
    <tr><th>Tiêu chí</th><th>Điểm tối đa</th><th>Cách kiểm chứng (bằng chứng khách quan)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. Khám bệnh khởi đầu &amp; bác bỏ 3 lập luận sai (11.1–11.4)</strong></td><td>2,0</td><td>Chạy <code>01</code> và ghi đủ 5 dấu vân tay <code>v0</code>: LCP laptop vs Slow-4G (<code>219,1</code> vs <code>3.362,9 ms</code>), FID vs INP, CLS <code>0,3132</code>, <code>286,3 KB</code> First Load JS, <code>192</code> lượt thác API, <code>160</code> ca rò PII + sai số <code>-1.580,7 ms</code> khi cộng trung bình <code>p75</code>, và ca lọt lưới <code>optimistic</code>.</td></tr>
    <tr><td><strong>2. Bậc thang cô lập Luật vàng <code>v0 &rarr; v5</code> (11.1–11.4)</strong></td><td>2,5</td><td>Chạy sạch <code>02</code> (<code>v0 &rarr; v5</code> mỗi bước một thay đổi) và giải thích đúng bước nhảy từng nấc: JS <code>-71,3%</code>, LCP nhanh <code>3,01&times;</code>, INP nhanh <code>10,05&times;</code>, CLS <code>0,3132 &rarr; 0,0000</code>, thác <code>4 &rarr; 1 HTTP/v</code> &amp; <code>48 &rarr; 3</code> lượt DB, RUM <code>487 &rarr; 4.020 RPS</code> (<code>135 &rarr; 3</code> commit).</td></tr>
    <tr><td><strong>3. Chứng minh chống nhiễu CI, quản trị chống sửa lén &amp; 8 cổng SLO (11.4)</strong></td><td>2,0</td><td>Chạy <code>03</code>: Chặng 1 chứng minh <code>median(N=5) = 3/3</code> dưới nhiễu <code>worker_threads</code> thật; Chặng 2 chặn PR #512 (<code>exit=1</code>) và duyệt PR #513 (<code>exit=0</code>); Chặng 3 đạt <code>Gate Score: 8/8</code> và lưu <code>m11-perf-report.json</code>.</td></tr>
    <tr><td><strong>4. Bộ test ngân sách tự động trong CI (<code>node:test</code>)</strong></td><td>1,5</td><td><code>node --test chay/perf-11-5-lab/04-frontend-perf-budget.test.mjs</code> xanh <code>4/4</code>, và chạy với <code>BREAK_FRONTEND=1</code> đỏ trọn <code>4/4</code> kèm thông báo lỗi rõ ràng.</td></tr>
    <tr><td><strong>5. Đầu ra Mốc dự án 11 &amp; thẻ Git</strong></td><td>2,0</td><td>Áp trọn Chương 11 vào đề tài đã đăng ký: commit <code>lighthouserc.json</code>, <code>.github/workflows/lighthouse-ci.yml</code>, <code>.github/CODEOWNERS</code>, <code>docs/m11-frontend-report.md</code>, cập nhật <code>perf-log.md</code> và gắn thẻ Git <code>milestone-11</code>.</td></tr>
  </tbody>
</table>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>

<h4>Phần 1 — Bậc thang cô lập Luật vàng <code>v0 &rarr; v5</code> (<code>02-chapter11-golden-ladder-solution.mjs</code>)</h4>
<p>Thay vì sửa một lúc năm chỗ rồi đoán mò chỗ nào hiệu quả, script <code>02</code> lần lượt bật sáu phiên bản <code>LabFlow v11.0</code> trên các cổng <code>19741–19746</code>, mỗi nấc bật <strong>đúng một cờ tối ưu của Chương 11</strong> dưới cùng tải mô hình đóng (<code>c=16</code>, <code>48</code> lượt mở trang mỗi nấc):</p>
<pre><code class="language-bash">node chay/perf-11-5-lab/02-chapter11-golden-ladder-solution.mjs</code></pre>

<p>Kết quả đo thật trên máy soạn (macOS arm64, Node 26.8.1, một lần chạy — máy bạn sẽ có độ trễ khác đôi chút):</p>
<div class="out">=== LABFLOW v11.0 GOLDEN RULE LADDER (v0 -&gt; v5, ONE CHANGE AT A TIME) ===
Host: darwin arm64 | Node v26.8.1 | Closed-model (c=16, 48 views/step) on 127.0.0.1:19741-19746

Ver | JS_KB | TTFB_4G | LCP_4G | INP_4x | CLS    | WF_p95 | HTTP/v | Field_p75 | RUM_RPS | Change
----+-------+---------+--------+--------+--------+--------+--------+-----------+---------+-------------------------------------------------------
v0  | 286.3 |   452.7 | 3348.9 |  220.2 | 0.3132 |  730.8 |      4 |    4627.8 |     487 | Baseline (all 5 frontend/edge bottlenecks)
v1  | 286.3 |   155.9 | 1451.3 |  168.7 | 0.3132 |  453.7 |      4 |    3065.8 |   455.6 | +Fix11.1a Index+JOIN SQL + Cache-Control + preload
v2  |  82.2 |   153.1 | 1391.2 |   21.9 | 0.3132 |  416.5 |      4 |    2375.8 |   493.3 | +Fix11.3a Cut barrel/locales + lazy chart + paginate 20
v3  |  82.2 |   152.2 | 1361.3 |   21.9 | 0.0000 |    418 |      4 |    2375.8 |   527.1 | +Fix11.1b Reserve hero aspect-ratio + banner min-height
v4  |  82.2 |   154.5 | 1116.8 |   21.9 | 0.0000 |  103.5 |      1 |    2180.8 |   530.7 | +Fix11.3b BFF aggregate (1 HTTP) + safe coalescing
v5  |  82.2 |   152.6 | 1114.3 |   21.9 | 0.0000 |  109.5 |      1 |    2180.8 |    4020 | +Fix11.2/4 Batched RUM (400/413/PII) + median CI gate

[Before v0 -&gt; After v5 Delta Summary]
First Load JS : 286.3KB -&gt; 82.2KB gzip (-71.3%)
Slow-4G LCP   : 3348.9ms [NEEDS_IMPR] -&gt; 1114.3ms [GOOD] (3.01x faster)
Mobile 4x INP : 220.2ms [NEEDS_IMPR] -&gt; 21.9ms [GOOD] (10.05x faster) | CLS: 0.3132 [POOR] -&gt; 0.0000 [GOOD]
API Waterfall : p95 730.8ms (4 HTTP/v, 48 DB hits) -&gt; 109.5ms (1 HTTP/v, 3 DB hits, 45 coalesced)
Field RUM p75 : 4627.8ms [POOR] -&gt; 2180.8ms [GOOD] | RUM Ingest: 487 -&gt; 4020 RPS (135 -&gt; 3 DB commits)

[v5 Field RUM Segmentation (N=1200) — Mobile 4G Recovered]
  seg=desktop|wifi|HIT   share=33.8% (n=406) | LCP_p75=1139.1ms [GOOD]
  seg=desktop|wifi|MISS  share= 1.2% (n= 14) | LCP_p75=  1697ms [GOOD]
  seg=mobile|4g|HIT      share=58.7% (n=704) | LCP_p75=2220.8ms [GOOD]
  seg=mobile|4g|MISS     share= 6.3% (n= 76) | LCP_p75=3148.3ms [NEEDS_IMPR]</div>

<p>Hãy đọc câu chuyện đằng sau từng nấc thang cô lập:</p>
<ul>
  <li><strong><code>v0 &rarr; v1</code> (11.1a SQL + <code>Cache-Control</code> biên + <code>preload</code> ảnh hero):</strong> Đánh index ghép <code>bookings(room_id, status)</code>, bỏ N+1, khôi phục <code>s-maxage=300</code> và gắn <code>&lt;link rel="preload"&gt;</code> cắt TTFB 4G từ <code>452,7 &rarr; 155,9 ms</code> và hạ Slow-4G LCP từ <code>3.348,9 &rarr; 1.451,3 ms</code>. Tuy nhiên ở dữ liệu thực địa, <code>Field_p75</code> vẫn kẹt tại <code>3.065,8 ms [NEEDS_IMPR]</code> và <code>JS_KB</code> vẫn phình <code>286,3 KB</code>!</li>
  <li><strong><code>v1 &rarr; v2</code> (11.3a Cắt barrel/locale thừa + Biểu đồ tải lười + Phân trang 20):</strong> Loại bỏ <code>icons_barrel</code> và <code>moment_locales</code> đồng thời đẩy <code>chart_lazy</code> sang <code>next/dynamic</code> kéo First Load JS giảm <strong><code>71,3%</code></strong> (<code>286,3 &rarr; 82,2 KB gzip</code>, nằm gọn trong ngân sách <code>150 KB</code>). Phân trang <code>/api/rooms?limit=20</code> hạ INP di động 4&times; tới <strong><code>10,05&times;</code></strong> (<code>220,2 &rarr; 21,9 ms [GOOD]</code>) và chính thức đưa Field RUM <code>LCP p75</code> vào vùng xanh (<code>2.375,8 ms [GOOD]</code>).</li>
  <li><strong><code>v2 &rarr; v3</code> (11.1b Giữ chỗ kích thước ảnh hero &amp; khung banner):</strong> Thêm <code>width</code>/<code>height</code> cho ảnh hero và <code>min-height</code> cho banner dẹp sạch hiện tượng giật bố cục (<code>CLS: 0,3132 [POOR] &rarr; 0,0000 [GOOD]</code>) mà không làm tăng bất kỳ byte JS hay độ trễ nào.</li>
  <li><strong><code>v3 &rarr; v4</code> (11.3b Gộp BFF + Gom request trùng an toàn):</strong> Thay thác 4 API nối tiếp bằng <code>/api/bff/rooms-page</code> cắt số request HTTP mỗi lượt mở trang từ <code>4 &rarr; 1</code>, hạ <code>p95</code> tải dữ liệu từ <code>418 &rarr; 103,5 ms</code>, giảm lượt đánh DB đồng thời <strong><code>16&times;</code></strong> (<code>48 &rarr; 3</code>, có <code>45</code> request được gom trùng ngay lúc đang bay), kéo tiếp Slow-4G LCP về <code>1.116,8 ms</code> và Field <code>p75</code> xuống <code>2.180,8 ms</code>.</li>
  <li><strong><code>v4 &rarr; v5</code> (11.2/11.4 Trạm RUM gom lô gia cố + Cổng CI trung vị):</strong> Chuyển <code>POST /api/rum</code> sang kiểm định biên (<code>400</code>/<code>413</code>), tẩy token PII thành <code>/rooms/:id</code> và gom lô 40 dòng xả một giao dịch giúp thông lượng thu RUM tăng <strong><code>8,25&times;</code></strong> (<code>487 &rarr; 4.020 RPS</code>) và cắt số lượt commit SQLite tới <strong><code>45&times;</code></strong> (<code>135 &rarr; 3</code>). Trên bảng phân khúc thực địa, <code>mobile|4g|HIT</code> nay chiếm <code>58,7%</code> lưu lượng ở mức <code>2.220,8 ms [GOOD]</code>, còn <code>mobile|4g|MISS</code> teo từ <code>40,5%</code> xuống chỉ còn <code>6,3%</code>.</li>
</ul>

<h4>Phần 2 — Chứng minh chống nhiễu CI, kiểm toán <code>CODEOWNERS</code> &amp; 8 cổng SLO (<code>03-chapter11-slo-gate-solution.mjs</code>)</h4>
<p>Tiếp theo, script <code>03</code> chạy tác vụ CPU thật bên trong một <code>Worker</code> ngang hàng tranh chấp trực tiếp với các luồng nhiễu <code>node:worker_threads</code> trên <strong>từng lượt của cả ba kịch bản PR</strong> (quy đổi tỷ lệ tranh chấp đo thật <code>measuredCpuMs / refMs</code> lên phần độ trễ mạng + hydration gốc của mỗi kịch bản — không gán cứng gai hay lượt hụt), chạy kiểm toán chống sửa lén <code>CODEOWNERS</code> theo từng assertion, rồi chấm trọn tám cổng SLO trên <code>v5</code> (lấy trung vị 5 lượt đo LCP):</p>
<pre><code class="language-bash">node chay/perf-11-5-lab/03-chapter11-slo-gate-solution.mjs</code></pre>

<p>Kết quả đo thật trên máy soạn (macOS arm64, Node 26.8.1, một lần chạy):</p>
<div class="out">=== LABFLOW v11.0 PART 2 — CI NOISE, TAMPER AUDIT &amp; 8-GATE SLO VERIFICATION ===
Host: darwin arm64 | Node v26.8.1

[Stage 1 — 11.4 Shared-Runner Variance (worker_threads CPU noise: ref=14ms, mod=20w, heavy=30w, LCP budget=2500ms)]
  PR_A_Clean_With_1_Spike    runs=[2160,2142,4787,2159,2172] | truth=PASS | single=FAIL | opt=PASS | pess=FAIL | med5=PASS (2160ms)
  PR_B_Regressed_With_1_Dip  runs=[4436,8057,3664,2428,7922] | truth=FAIL | single=FAIL | opt=PASS | pess=FAIL | med5=FAIL (4436ms)
  PR_C_Borderline_Clean      runs=[2655,2403,4176,2374,2391] | truth=PASS | single=FAIL | opt=PASS | pess=FAIL | med5=PASS (2403ms)
Accuracy (3/3 ideal): single=1/3 | optimistic=2/3 | pessimistic=1/3 | median(N=5)=3/3

[Stage 2 — 11.4 Ratchet Rollout &amp; CODEOWNERS Tamper Governance]
  PR #512 (silent budget relaxation, no owner): status=TAMPER_BLOCKED | exit=1 | violations=4
  PR #513 (justified +16KB chart lib, @org/perf-owners): status=APPROVED_EXCEPTION | exit=0

[Stage 3 — Final v5 8-Gate Frontend SLO Verification (127.0.0.1:19747)]
v5 Summary: FirstLoadJS=82.2KB | MedianLCP_4G=1115ms | INP_4x=21.9ms | CLS=0.0000 | BFF_p95=121.7ms | Field_p75=2180.8ms | RUM_RPS=2158.1
  [PASS] first_load_js_gzip &lt;= 150KB (0% noise)         actual=82.2KB
  [PASS] lcp_slow4g_median5 &lt;= 2500ms                   actual=1115ms
  [PASS] inp_mobile4x &lt;= 200ms                          actual=21.9ms
  [PASS] cls_score &lt;= 0.10                              actual=0.0000
  [PASS] bff_p95 &lt; 180ms &amp;&amp; http_per_view == 1          actual=p95=121.7ms,http=1
  [PASS] coalescing_reduction &gt;= 10x &amp;&amp; user_isolation  actual=16x,leaks=0
  [PASS] field_rum_lcp_p75 &lt;= 2500ms &amp;&amp; rum_rps &gt;= 1000 actual=p75=2180.8ms,rps=2158.1
  [PASS] rum_400_413_pii_clean &amp;&amp; tamper_blocked        actual=sec=PASS,tamper=TAMPER_BLOCKED

Gate Score: 8/8 | Final Verdict: PASS — READY FOR MILESTONE 11 TAG
Saved report: chay/perf-11-5-lab/m11-perf-report.json</div>

<p>Hãy để ý Chặng 1: dưới tranh chấp bộ lập lịch CPU thật của hệ điều hành (ngay cả một lượt yên của <code>PR_C</code> cũng nhích nhẹ lên <code>2.655 ms</code> do nhiễu nền máy chủ trong khi lượt bùng nhiễu vọt tới <code>4.176 ms</code>), <code>single</code> và <code>pessimistic</code> chặn oan cả hai PR sạch (chỉ đúng <code>1/3</code> — khiến cả đội phát chán đòi tắt CI), trong khi <code>optimistic</code> lẳng lặng cho PR thoái lui #B lọt qua nhờ lượt yên may mắn <code>2.428 ms</code> (đúng <code>2/3</code>). Chỉ có <strong><code>median (N=5)</code></strong> đạt trọn <strong><code>3/3</code></strong>, và Chặng 3 chốt <strong><code>8/8 PASS</code></strong> lưu vào <code>chay/perf-11-5-lab/m11-perf-report.json</code>.</p>

<h4>Phần 3 — Bộ test CI tự động khoá ngân sách &amp; quản trị frontend (<code>04-frontend-perf-budget.test.mjs</code>)</h4>
<p>Một đợt tối ưu không có chốt chặn CI sẽ âm thầm hỏng lại chỉ sau hai sprint. Script <code>04</code> khoá chặt bốn hợp đồng frontend–biên bằng trình chạy có sẵn <code>node:test</code>:</p>
<pre><code class="language-bash">node --test chay/perf-11-5-lab/04-frontend-perf-budget.test.mjs</code></pre>

<div class="out">✔ 1. First Load JS stays &lt;= 150 KB gzip (0% noise byte gate) and CLS &lt;= 0.10 (32.829875ms)
✔ 2. /rooms preserves Cache-Control + Server-Timing, BFF eliminates waterfall (1 HTTP/v) and isolates userId (283.103417ms)
✔ 3. POST /api/rum rejects poison (400), rejects &gt;4KB (413), strips PII to /rooms/:id and batches commits (101.879166ms)
✔ 4. LHCI config guard enforces per-assertion median-run + &gt;=3 runs and blocks unapproved budget tampering (0.239916ms)
ℹ tests 4
ℹ suites 0
ℹ pass 4
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 513.34075</div>

<h4>Phần 4 — Mẫu cấu hình Lighthouse CI, GitHub Actions &amp; <code>CODEOWNERS</code> cho production (minh hoạ — không chạy trên máy soạn)</h4>
<p>(Ba đoạn cấu hình này không chạy trong bài — cần Chrome headless, bản build Next.js và gói <code>@lhci/cli</code> trên GitHub Actions; toàn bộ cơ chế cổng byte, trung vị 5 lượt, mã thoát và kiểm toán chống sửa lén theo từng assertion tương đương đã chạy thật ở Script <code>03</code> và <code>04</code> phía trên.) Hãy đặt ba tệp này vào repo dự án cuối khoá của bạn cho Mốc 11, đồng thời chép/chỉnh sửa tệp <code>04-frontend-perf-budget.test.mjs</code> (cùng phần kiểm tra phù hợp với tuyến đường của dự án bạn) vào đường dẫn <code>tests/frontend-perf-budget.test.mjs</code> trong repo đồ án. Chú ý ba chi tiết sống còn trên CI thật: (1) <code>"aggregationMethod": "median-run"</code> phải nằm <em>bên trong object options của từng assertion</em> (đặt ở cấp ngoài <code>ci.assert</code> sẽ bị <code>@lhci/cli</code> báo lỗi hoặc bỏ qua và âm thầm rơi về mặc định <code>"optimistic"</code>); (2) <code>collect.settings.chromeFlags</code> truyền <code>"--no-sandbox --disable-dev-shm-usage"</code> cho container Linux CI; và (3) lệnh <code>npx --yes @lhci/cli@0.14.x autorun</code> thêm cờ <code>--yes</code> để tránh kẹt hộp thoại xác nhận cài gói trong môi trường CI không tương tác:</p>

<pre><code class="language-json">// lighthouserc.json (minh hoạ — cần @lhci/cli + Chrome; logic tương đương đã chạy thật ở 03 &amp; 04)
{
  "ci": {
    "collect": {
      "startServerCommand": "npm run start",
      "startServerReadyPattern": "Ready in",
      "url": [
        "http://127.0.0.1:3000/",
        "http://127.0.0.1:3000/rooms"
      ],
      "numberOfRuns": 5,
      "settings": {
        "chromeFlags": "--no-sandbox --disable-dev-shm-usage"
      }
    },
    "assert": {
      "assertions": {
        "resource-summary:script:size": ["error", { "maxNumericValue": 153600, "aggregationMethod": "median-run" }],
        "largest-contentful-paint": ["error", { "maxNumericValue": 2500, "aggregationMethod": "median-run" }],
        "total-blocking-time": ["error", { "maxNumericValue": 200, "aggregationMethod": "median-run" }],
        "cumulative-layout-shift": ["error", { "maxNumericValue": 0.1, "aggregationMethod": "median-run" }]
      }
    },
    "upload": {
      "target": "filesystem",
      "outputDir": ".lighthouseci"
    }
  }
}</code></pre>

<pre><code class="language-yaml"># .github/workflows/lighthouse-ci.yml (minh hoạ — cần GitHub Actions + @lhci/cli)
name: Frontend Performance &amp; LHCI Gate
on:
  pull_request:
    branches: [main]
permissions:
  contents: read
jobs:
  lhci:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
      - run: npm ci &amp;&amp; npm run build
      - name: Chạy bộ test ngân sách frontend &amp; kiểm tra RUM
        run: node --test tests/frontend-perf-budget.test.mjs
      - name: Chạy Lighthouse CI (5 lượt, median-run, xuất báo cáo riêng tư)
        run: npx --yes @lhci/cli@0.14.x autorun
      - name: Lưu artifact báo cáo LHCI riêng tư
        if: always()
        uses: actions/upload-artifact@v4
        with:
          name: lhci-report
          path: .lighthouseci
          retention-days: 14</code></pre>

<pre><code class="language-text"># .github/CODEOWNERS (minh hoạ — bắt buộc duyệt trước khi nới bất kỳ ngưỡng nào)
lighthouserc.json                      @org/perf-owners
.github/workflows/lighthouse-ci.yml    @org/perf-owners</code></pre>

<h3>🚀 Thử thách thêm</h3>
<ul>
  <li><strong>Thử thách 1 — Xem chốt CI bắt sống cả bốn lỗi thoái lui:</strong> Chạy <code>BREAK_FRONTEND=1 node --test chay/perf-11-5-lab/04-frontend-perf-budget.test.mjs</code>. Xác nhận cả <code>4/4</code> phép kiểm lập tức báo đỏ kèm lý do cụ thể (<code>286.3KB exceeds 150KB</code>, <code>Cache-Control missing s-maxage=300</code>, <code>Expected 10 poisoned beacons rejected with 400, got 0</code> và <code>TAMPER_BLOCKED</code>) — y hệt một PR bị chặn trên GitHub.</li>
  <li><strong>Thử thách 2 — Tự tái hiện lỗi rò dữ liệu chéo người dùng khi gom trùng BFF trên localhost:</strong> Vì <code>04-frontend-perf-budget.test.mjs</code> đang import cứng <code>./labflow-v11-stack.mjs</code>, bạn có thể chọn một trong hai cách làm gọn sau: (a) sửa tạm trực tiếp trong <code>chay/perf-11-5-lab/labflow-v11-stack.mjs</code> ở nhánh xử lý <code>/api/bff/rooms-page</code> để cố tình gom trùng toàn bộ phản hồi (bao gồm cả <code>user: { userId: uid, ... }</code>) dưới một khoá dùng chung trong <code>inFlightPublic</code> thay vì chỉ gom trùng <code>fetchPublicCatalogWithContention(&#39;catalog:page1:limit20&#39;)</code>, chạy <code>node --test chay/perf-11-5-lab/04-frontend-perf-budget.test.mjs</code> để thấy Bài test 2 lập tức bắt lỗi <code>Cross-user data leak detected</code>, rồi hoàn tác tệp ngay sau khi thử (giống Thực hành bước 2); <em>hoặc</em> (b) sao chép cả <code>labflow-v11-stack.mjs</code> lẫn <code>04-frontend-perf-budget.test.mjs</code> thành hai tệp tạm, đổi đường dẫn <code>import</code> trong tệp test tạm trỏ sang bản stack tạm, chạy <code>node --test</code> trên tệp test tạm rồi xoá cả hai tệp tạm sau khi xong.</li>
  <li><strong>Thử thách 3 — Gắn <code>web-vitals</code> + <code>sendBeacon</code> thật vào app Next.js của bạn:</strong> Trên giao diện LabFlow / SWP391 của riêng bạn, gọi <code>onLCP</code>, <code>onINP</code>, <code>onCLS</code>, <code>onTTFB</code> từ gói <code>web-vitals</code>, gửi bằng <code>navigator.sendBeacon(&#39;/api/rum&#39;, payload)</code> (dự phòng <code>fetch(..., { keepalive: true })</code>), kiểm tra mã <code>HTTP 204</code> trong tab Network của DevTools và soi dòng đã chuẩn hoá <code>/rooms/:id</code> trong PostgreSQL hoặc SQLite.</li>
</ul>

<h3>🛠 Mốc dự án 11: Báo cáo CWV, Gói JS/Thác API &amp; Cổng chặn Lighthouse CI</h3>
<p>Giờ hãy áp trọn Chương 11 vào <strong>đề tài dự án xuyên suốt</strong> bạn đã đăng ký ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-4-lab">Mốc dự án 0</a> và xây dựng tiếp qua các Mốc 6–10. Mốc dự án 11 nối liền SLO của backend lên tới đúng trải nghiệm trình duyệt người dùng trước khi ta bước vào Capacity Planning (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-1-uoc-luong">Chương 12</a>) và báo cáo tổng kết cuối khoá (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-1-moc">Chương 14</a>).</p>

<h4>Mốc dự án 11 nghĩa là gì với từng đề tài gợi ý</h4>
<table>
  <thead>
    <tr><th>Đề tài bạn đã chọn</th><th>Đầu ra Chương 11 cho Mốc dự án 11</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>LabFlow (Mặc định)</strong></td><td>Kiểm kê First Load JS trang <code>/rooms</code> (<code>&le; 150 KB gzip</code>), cắt barrel/locale thừa &amp; tải lười biểu đồ, thêm kích thước ảnh hero + <code>preload</code>, thay thác 4 API bằng <code>/api/bff/rooms-page</code> + gom trùng an toàn, gia cố <code>POST /api/rum</code> gom lô, và khoá <code>lighthouserc.json</code> (<code>median-run</code>, 5 lượt) + <code>CODEOWNERS</code>.</td></tr>
    <tr><td><strong>Thương mại điện tử Flash Sale mini</strong></td><td>Giữ LCP trang chi tiết sản phẩm <code>&le; 2,5 giây</code> trên 4G (HTML cache biên + preload ảnh sản phẩm), xoá CLS từ đồng hồ đếm ngược flash sale, phân trang API biến thể/đánh giá để giữ INP <code>&le; 200 ms</code>, và gom trùng lượt đọc danh mục nóng mà không trộn giỏ hàng.</td></tr>
    <tr><td><strong>Đặt vé sự kiện / Đặt lịch phòng khám</strong></td><td>Bảo vệ trang chọn ghế/khung giờ khỏi phình gói JS (dùng <code>next/dynamic</code> cho sơ đồ ghế tương tác), chặn giật bố cục khi nạp trạng thái ghế trống, và tách RUM theo mobile 4G vs máy tính Wi-Fi.</td></tr>
    <tr><td><strong>Cổng thi trực tuyến</strong></td><td>CLS bằng 0 khi hiển thị câu hỏi thi (cố định chiều cao ảnh/công thức để sinh viên không bấm nhầm đáp án), giữ First Load JS gọn cho laptop yếu, và tẩy sạch mã sinh viên khỏi URL trong bảng RUM.</td></tr>
    <tr><td><strong>Blog cộng đồng &amp; API (giống <code>cuongthai.com</code>)</strong></td><td>Kiểm chứng nginx không nuốt <code>Cache-Control</code> của Next.js để Cloudflare trả <code>HIT</code> trên 4G, gắn <code>Server-Timing</code>, giữ First Load JS trang bài viết trong ngân sách, và chặn PR bằng artifact <code>filesystem</code> riêng tư (không dùng <code>temporary-public-storage</code>).</td></tr>
    <tr><td><strong>Đề tài tự chọn (SWP391 / API riêng)</strong></td><td>Đo CWV Slow-4G trước/sau trên 2 trang quan trọng nhất, kiểm kê bundle + thác request, dựng trạm RUM gom lô đã gia cố, thêm <code>lighthouserc.json</code> + bộ test CI + <code>CODEOWNERS</code> rồi gắn thẻ <code>milestone-11</code>.</td></tr>
  </tbody>
</table>

<h4>Đầu ra cần commit lên Git cho Mốc dự án 11</h4>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><code>docs/m11-frontend-report.md</code> — Báo cáo một trang về CWV, bundle, thác API &amp; RUM thực địa</div><div class="lz-nsub">Gồm bảng trước/sau dưới Slow-4G (<code>LCP</code>, <code>INP</code>, <code>CLS</code>, <code>First Load JS gzip</code>), đối chiếu thác API vs BFF, bảng phân khúc Client <code>p75</code> và bằng chứng header <code>Server-Timing</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Trạm <code>POST /api/rum</code> đã gia cố + bộ gửi <code>web-vitals</code> phía trình duyệt</div><div class="lz-nsub">Chặn gói độc (<code>400</code>) và quá cỡ <code>&gt; 4 KB</code> (<code>413</code>), tẩy token/email thành <code>/:id</code>, gom lô ghi DB và trả <code>204</code> không làm chậm lúc đóng trang.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><code>lighthouserc.json</code> + <code>lighthouse-ci.yml</code> + <code>CODEOWNERS</code> + <code>tests/frontend-perf-budget.test.mjs</code></div><div class="lz-nsub">Khoá cổng byte 0% nhiễu + cổng thời gian <code>median-run</code> theo từng assertion (<code>N=5</code>) kèm <code>chromeFlags</code> cho container Linux CI và xuất artifact riêng tư, cùng bộ test hợp đồng <code>node:test</code> (chép/chỉnh từ <code>04-frontend-perf-budget.test.mjs</code>) và <code>m11-perf-report.json</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Cập nhật <code>perf-log.md</code> + gắn thẻ Git <code>milestone-11</code></div><div class="lz-nsub">Ghi nối bảng bậc thang Luật vàng Chương 11 (kèm OS, phiên bản Node và giả định Slow-4G), rồi gắn thẻ <code>milestone-11</code> sẵn sàng cho Chương 12 và dự án tổng kết Chương 14.</div></div></div>
</div>

<div class="note-ct"><p><strong>Sự cố thật, &ldquo;Nếu… thì sao?&rdquo; &amp; góc kẻ xấu cho Mốc dự án 11:</strong> (1) <strong>Bài học vận hành thật từ <code>cuongthai.com</code>:</strong> Trên một VPS 6 GB (<code>Cloudflare &rarr; nginx &rarr; Docker Compose</code>), nginx từng nuốt header <code>Cache-Control</code> của Next.js khiến Cloudflare bỏ qua cache biên và đẩy TTFB trên 4G tăng vọt (đúng kịch bản ta vừa tái hiện ở <code>v0 &rarr; v1</code>); việc build Next.js song song trên VPS từng bị hệ điều hành giết vì OOM (<code>Exit 137</code>) và làm cache build phình tới <code>7,6 GB</code> trên chính đĩa chứa PostgreSQL nên đã chuyển về máy nhà 12 nhân / 31 GB và CI; ngày <strong>10/10/2026</strong>, chạy dev/test trên máy cá nhân từng làm lọt 98 tệp rác lên bucket R2 production và bắn email thật — đó cũng là lý do trạm RUM của bạn PHẢI tách hộp cát môi trường staging/dev khỏi số liệu production; còn mốc Cloudflare cắt request quá ~100–125 giây bằng mã <code>524</code> nhắc ta mọi tuyến BFF gộp nhiều nguồn đều phải có <code>AbortSignal.timeout</code>. (2) <strong>Sự cố công khai đã kiểm nguồn:</strong> <a href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">Discord (06/03/2023)</a> xây tầng data services bằng Rust có gom request trùng (request coalescing) trong đợt chuyển từ 177 nút Cassandra sang 72 nút ScyllaDB, kéo <code>p99</code> đọc tin cũ từ <code>40–125 ms</code> xuống <code>15 ms</code>; <strong>HealthCare.gov (01/10/2013)</strong> sập nặng ngay ngày ra mắt dưới áp lực cộng dồn giữa tài nguyên frontend phình to và nút thắt backend; còn <a href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">Cloudflare (18/11/2025)</a> dính lỗi <code>5xx</code> diện rộng khi tệp đặc trưng nội bộ Bot Management phình gấp đôi vượt giới hạn cứng 200 đặc trưng trong proxy FL2 Rust — nhắc rằng ngay cả tệp cấu hình nội bộ và ngân sách hiệu năng cũng cần kiểm biên chặt. (3) <strong>&ldquo;Nếu… thì sao?&rdquo; &amp; góc kẻ xấu:</strong> Nếu kẻ xấu xả hàng loạt gói 50 KB vào <code>POST /api/rum</code> làm đầy đĩa DB hoặc bơm chỉ số giả <code>LCP = 50.000 ms</code> gây báo động giả cho đội trực thì sao? Chặn trần <code>4 KB</code> (<code>413</code>), kiểm định lược đồ/biên giá trị (<code>400</code>), giới hạn tần suất và gom lô ghi. Nếu lập trình viên lỡ đặt khoá bí mật vào biến <code>NEXT_PUBLIC_</code> hay import nhầm module server vào chunk trình duyệt thì sao? Mọi chunk JS gửi ra trình duyệt đều công khai — hãy kiểm toán bundle và bí mật ngay trong CI. Nếu kẻ xấu lợi dụng banner chèn muộn (CLS cao) để lừa click nhầm (clickjacking), hoặc đọc trộm dữ liệu người khác từ một bộ đệm BFF gom trùng sai thì sao? Diệt sạch CLS, cô lập dữ liệu cá nhân theo <code>userId</code>, và chỉ lưu báo cáo LHCI vào artifact riêng tư thay vì <code>temporary-public-storage</code>. Bạn sẽ học sâu hơn ở <a href="/courses/ddos-protection">Chống DDoS</a>, <a href="/courses/web-security">Bảo mật Web</a> và <a href="/courses/van-hanh-he-thong-lon">Vận hành hệ thống lớn</a>.</p></div>

<div class="callout ok"><p><strong>🎯 Mốc dự án 11 — Đạt khi:</strong></p><ul><li>Cả bốn script trong <code>chay/perf-11-5-lab/</code> thoát mã <code>0</code>: Khởi đầu <code>01</code> lộ đủ 5 dấu vân tay, Bậc thang <code>02</code> chứng minh từng bước <code>v0 &rarr; v5</code>, Phần 2 <code>03</code> in <code>Gate Score: 8/8 | Final Verdict: PASS — READY FOR MILESTONE 11 TAG</code> và ghi <code>m11-perf-report.json</code>, còn <code>node --test chay/perf-11-5-lab/04-frontend-perf-budget.test.mjs</code> xanh <code>4/4</code> (và đỏ <code>4/4</code> khi chạy kèm <code>BREAK_FRONTEND=1</code>).</li><li>Repo dự án cuối khoá đã commit <code>docs/m11-frontend-report.md</code>, trạm <code>POST /api/rum</code> gom lô đã gia cố, <code>lighthouserc.json</code> (<code>median-run</code>, 5 lượt), <code>.github/workflows/lighthouse-ci.yml</code>, <code>.github/CODEOWNERS</code>, cập nhật <code>perf-log.md</code> và gắn thẻ Git <code>milestone-11</code>.</li></ul></div>

<h3>Ở công ty làm thế nào</h3>
<p>Các đội kỹ thuật bài bản không coi tốc độ frontend là một ảnh chụp màn hình Lighthouse làm một lần trước ngày ra mắt; họ nối cổng lab, header biên và RUM thực địa thành một vòng khép kín giữa frontend, backend và SRE:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Cổng PR: Ngân sách Byte + LHCI <code>median-run</code> + Bánh cóc</div><div class="lz-nsub">Mỗi PR chạy kiểm byte JS/ảnh 0% nhiễu kết hợp 3–5 lượt Lighthouse CI lấy trung vị <code>median-run</code>; dự án cũ bắt đầu bằng ngân sách bánh cóc <code>mốc hiện tại + 10%</code> rồi siết dần sau từng sprint tối ưu.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Quản trị: <code>CODEOWNERS</code> &amp; Check bắt buộc</div><div class="lz-nsub">Mọi thay đổi nới ngưỡng trong <code>lighthouserc.json</code> hay workflow CI đều cần <code>@org/perf-owners</code> ký duyệt, và check bắt buộc không bao giờ gắn bộ lọc <code>paths:</code> gây treo PR vĩnh viễn.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Hợp đồng Biên &amp; Backend: <code>Server-Timing</code> + <code>Cache-Control</code></div><div class="lz-nsub">Đội backend gắn header <code>Server-Timing</code> để DevTools và RUM phân định ngay trong một giây xem cú nhảy LCP đến từ truy vấn DB, trượt cache biên hay tải/chạy JS phía trình duyệt.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Sự thật trên Production: RUM <code>p75</code> phân khúc + Cảnh báo SLO</div><div class="lz-nsub">Gói <code>web-vitals</code> gom lô đổ về bảng tách theo <code>(route, thiết bị, mạng, cache)</code>; cảnh báo tốc độ đốt SLO bắt sớm tụt tốc trên điện thoại nhiều ngày trước khi cửa sổ 28 ngày của CrUX kịp nhúc nhích.</div></div></div>
</div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p>Các câu hỏi hiệu năng frontend–fullstack xuất hiện xuyên suốt các lộ trình <a href="/roadmap/frontend">Frontend</a>, <a href="/roadmap/fullstack">Fullstack</a>, <a href="/roadmap/backend">Backend</a> và <a href="/roadmap/devops">DevOps</a>:</p>
<ol>
  <li><strong>[Intern / Fresher] &ldquo;API Express có <code>p95 = 85 ms</code>, còn Lighthouse trên MacBook của em đo LCP có 220 ms, tại sao người dùng điện thoại vẫn kêu mất 4 giây mới mở được trang?&rdquo;</strong><br>
  <em>Trả lời mẫu:</em> Localhost và laptop mạnh triệt tiêu cả độ trễ RTT/băng thông 4G lẫn tốc độ CPU chậm trên điện thoại. Ra 4G thật, mất header <code>Cache-Control</code> biên cộng thêm vòng khứ hồi về origin, gói JS phình 286 KB gzip tốn hơn một giây tải và biên dịch trên CPU chậm 4&times; trước khi trình duyệt kịp phát hiện ảnh hero, cộng thêm thác API nối tiếp nhân bội RTT. Phải kiểm chứng bằng phòng lab có bóp mạng/CPU kết hợp RUM thực địa <code>p75</code>.<br>
  <em>Câu hỏi đào sâu &ldquo;vì sao&rdquo;:</em> &ldquo;Vì sao Google thay FID bằng INP từ tháng 03/2024?&rdquo; &rarr; FID chỉ đo độ trễ chờ đầu vào ở cú bấm <em>đầu tiên</em> mà bỏ qua thời gian xử lý sự kiện và vẽ khung hình tiếp theo; INP đo trọn chuỗi từ lúc bấm tới lúc khung hình mới hiện ra trên toàn bộ phiên truy cập, bắt sống lỗi xử lý gói JSON không phân trang và tác vụ chặn luồng chính.<br>
  <em>Lỗi hay gặp:</em> Đổ lỗi &ldquo;mạng người dùng yếu&rdquo; hoặc đòi nâng cấp CPU VPS mà không kiểm phân mảnh TTFB, dung lượng bundle và thác request.</li>
  <li><strong>[1–2 năm] &ldquo;Ta có bốn phân khúc RUM với LCP <code>p75</code> lần lượt là 1,3s; 2,6s; 3,1s và 5,0s. Có thể báo cáo LCP <code>p75</code> toàn trang là trung bình cộng 3,0s không?&rdquo;</strong><br>
  <em>Trả lời mẫu:</em> Tuyệt đối không — phân vị không cộng hay lấy trung bình chéo phân khúc được vì kích thước và độ lệch đuôi từng phân khúc khác nhau. Trên LabFlow v11.0 ta vừa đo, trung bình các <code>p75</code> ra <code>3.047 ms</code> trong khi <code>p75</code> toàn cục thật là <code>4.628 ms</code> (lệch tới <code>1,58 giây</code>!) vì <code>mobile|4g|MISS</code> chiếm <code>40,5%</code> lưu lượng. Luôn tính <code>p75</code> từ mẫu gốc hoặc histogram ghép được.<br>
  <em>Câu hỏi đào sâu &ldquo;vì sao&rdquo;:</em> &ldquo;Làm sao để trạm thu RUM không tự biến thành nút thắt CSDL hay lỗ hổng bảo mật?&rdquo; &rarr; Giới hạn kích thước gói (<code>413</code>), kiểm định tên chỉ số/ngưỡng hợp lệ (<code>400</code>), tẩy PII trên query thành mẫu tuyến (<code>/rooms/:id</code>), gom lô ghi DB trong bộ nhớ/hàng đợi và trả mã <code>204</code>.<br>
  <em>Lỗi hay gặp:</em> Lấy trung bình có trọng số của các <code>p75</code> (vẫn sai toán học!) hoặc lưu nguyên <code>window.location.href</code> chứa token vào bảng thống kê.</li>
  <li><strong>[1–2 năm] &ldquo;Trang dashboard đang gọi 4 API nối tiếp nhau. Nên đổi sang <code>Promise.all</code> hay viết một tuyến BFF gộp chung?&rdquo;</strong><br>
  <em>Trả lời mẫu:</em> <code>Promise.all</code> gỡ bỏ việc chờ tuần tự nếu các gọi độc lập, rút độ sâu khứ hồi từ 4 xuống 1, nhưng vẫn bắn 4 request HTTP và kéo trọn payload thừa qua sóng di động. Tuyến BFF gộp cắt cả số vòng khứ hồi lẫn số request HTTP xuống 1, gọt bỏ trường JSON thừa, và cho phép server bật gom request trùng an toàn theo <code>userId</code> trên phần danh mục công khai (giống LabFlow <code>v4</code> giảm lượt đánh DB <code>16&times;</code>).<br>
  <em>Câu hỏi đào sâu &ldquo;vì sao&rdquo;:</em> &ldquo;Điều gì hỏng nếu bạn cache hoặc gom trùng BFF một cách ngây thơ?&rdquo; &rarr; Trộn danh mục công khai với lịch đặt cá nhân chung một khoá sẽ làm lộ dữ liệu người A sang người B; ngoài ra một dịch vụ con chậm sẽ kéo chết chùm cả tuyến BFF nếu thiếu <code>Promise.allSettled</code> và <code>AbortSignal.timeout</code>.<br>
  <em>Lỗi hay gặp:</em> Đặt <code>Cache-Control: public</code> trên phản hồi BFF có chứa dữ liệu theo phiên người dùng.</li>
  <li><strong>[3+ năm / Senior] &ldquo;Bật Lighthouse CI trên GitHub Actions nhưng nhiễu runner dùng chung làm PR sạch cũng báo đỏ nên dev đòi tắt. Bạn xử lý thế nào mà không làm yếu chốt chặn?&rdquo;</strong><br>
  <em>Trả lời mẫu:</em> Ba bước rõ ràng: (1) Khoá ngân sách byte 0% nhiễu (<code>resource-summary:script:size</code>) ở mức <code>error</code> cứng vì kích thước tệp không bao giờ dao động theo runner; (2) Đặt <code>numberOfRuns: 5</code> với tường minh <code>"aggregationMethod": "median-run"</code> trong object options của từng assertion (không đặt ở cấp ngoài <code>ci.assert</code>, và không để mặc định <code>optimistic</code> hay <code>pessimistic</code>) kèm <code>chromeFlags</code> cho container Linux CI; (3) Triển khai trên app cũ bằng ngân sách bánh cóc <code>mốc hiện tại + 10%</code> được bảo vệ bởi <code>.github/CODEOWNERS</code> và xuất artifact <code>filesystem</code> riêng tư.<br>
  <em>Câu hỏi đào sâu &ldquo;vì sao&rdquo;:</em> &ldquo;Vì sao LHCI luôn xanh nhưng CrUX thực địa vẫn đỏ?&rdquo; &rarr; LHCI chỉ đo trang tĩnh nguội trên một kích cỡ màn hình giả lập, không phản ánh luồng sau đăng nhập, dải điện thoại Android đa dạng hay chuỗi tương tác thật (INP); cổng lab dùng để chặn thoái lui, còn RUM thực địa mới là chân lý.<br>
  <em>Lỗi hay gặp:</em> Hạ <code>numberOfRuns</code> về 1, đổi sang <code>optimistic</code>, hoặc thêm <code>|| true</code> vào lệnh CI.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Chạy bản khởi đầu và ghi lại đủ 5 dấu vân tay:</strong> Chạy <code>node chay/perf-11-5-lab/01-chapter11-triage-starter.mjs</code> và ghi lại đúng số đo trên máy bạn cho <code>Unthrottled Laptop LCP</code> vs <code>Slow-4G LCP</code>, <code>OldFID</code> vs <code>NewINP</code>, <code>First Load JS gzip</code> (<code>286,3 KB</code>), sai số <code>Trap Avg-of-Segment-p75</code> (<code>-1.580,7 ms</code>) và số ca <code>piiLeaks</code>.</li>
    <li><strong>Chạy bậc thang Luật vàng và thử siết ngưỡng ngân sách:</strong> Chạy <code>node chay/perf-11-5-lab/02-chapter11-golden-ladder-solution.mjs</code>. Mở <code>chay/perf-11-5-lab/labflow-v11-stack.mjs</code>, tạm siết <code>BUDGETS.firstLoadJsGzipKB</code> từ <code>150</code> xuống <code>75</code>, chạy lại <code>03-chapter11-slo-gate-solution.mjs</code> để thấy Cổng 1 lập tức báo <code>[FAIL]</code> (và mã thoát tiến trình thành <code>1</code>), sau đó trả lại <code>150</code>.</li>
    <li><strong>Kiểm chứng cả nhánh xanh lẫn nhánh đỏ của chốt CI:</strong> Chạy <code>node --test chay/perf-11-5-lab/04-frontend-perf-budget.test.mjs</code> (<code>4/4 xanh</code>), sau đó chạy <code>BREAK_FRONTEND=1 node --test chay/perf-11-5-lab/04-frontend-perf-budget.test.mjs</code> để chứng kiến cả <code>4/4</code> bài kiểm tra báo đỏ rõ ràng.</li>
    <li><strong>Chốt hồ sơ Mốc dự án 11 cho repo của bạn:</strong> Chép <code>lighthouserc.json</code>, <code>.github/workflows/lighthouse-ci.yml</code>, <code>.github/CODEOWNERS</code> và tệp <code>tests/frontend-perf-budget.test.mjs</code> (chỉnh sửa từ <code>04-frontend-perf-budget.test.mjs</code>) vào repo dự án cuối khoá, ghi nối bảng bậc thang <code>v0 &rarr; v5</code> vào <code>perf-log.md</code>, hoàn thiện <code>docs/m11-frontend-report.md</code> và gắn thẻ <code>milestone-11</code> trước khi làm <a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-6-quiz">Kiểm tra Chương 11 (11.6)</a>.</li>
  </ol>
  <p><strong>Đạt khi:</strong> <code>03-chapter11-slo-gate-solution.mjs</code> in <code>Gate Score: 8/8 | Final Verdict: PASS — READY FOR MILESTONE 11 TAG</code> và ghi tệp <code>chay/perf-11-5-lab/m11-perf-report.json</code>; <code>node --test chay/perf-11-5-lab/04-frontend-perf-budget.test.mjs</code> thoát mã <code>0</code> (<code>4/4 pass</code>) và thoát khác <code>0</code> (<code>4/4 fail</code>) khi chạy kèm <code>BREAK_FRONTEND=1</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Core Web Vitals (Chỉ số cốt lõi trang web: LCP, INP, CLS)</span><span class="v">Ba chỉ số trải nghiệm người dùng của Google chấm ở phân vị thực địa <code>p75</code> (tốc độ hiện nội dung chính, độ phản hồi tương tác — INP thay FID từ 03/2024 — và độ ổn định bố cục).</span></div>
  <div class="kv"><span class="k">Fast-Laptop Illusion (Ảo giác laptop mạnh)</span><span class="v">Đo không bóp mạng/CPU trên localhost/MacBook che khuất RTT 4G, giới hạn băng thông và CPU di động chậm 4&times;, tạo ra điểm LCP xanh giả tạo.</span></div>
  <div class="kv"><span class="k">First Load JS (Lượng JS tải lần đầu)</span><span class="v">Tổng lượng JavaScript nén gzip trình duyệt phải tải và chạy ngay khi mở tuyến đường (chunk dùng chung + chunk của trang, không tính chunk tải lười <code>next/dynamic</code>).</span></div>
  <div class="kv"><span class="k">API Request Waterfall (Thác request API nối tiếp)</span><span class="v">Chuỗi gọi HTTP phía trình duyệt mà bước sau phải đợi bước trước xong mới phát đi, nhân bội độ trễ RTT di động trước khi giao diện hiển thị đủ dữ liệu.</span></div>
  <div class="kv"><span class="k">In-Flight Request Coalescing (Gom request trùng đang bay)</span><span class="v">Dùng chung một Promise đang chạy trên server cho nhiều request công khai giống hệt nhau để triệt tiêu bão DB mà không làm lộ dữ liệu riêng theo <code>userId</code>.</span></div>
  <div class="kv"><span class="k">Hardened Batched RUM (Trạm thu RUM gom lô đã gia cố)</span><span class="v">Tuyến thu chỉ số người dùng thật (<code>POST /api/rum</code>) chặn cỡ gói/số rác (<code>400</code>/<code>413</code>), tẩy PII trên URL về <code>/:id</code>, gom lô ghi DB và trả <code>204</code>.</span></div>
  <div class="kv"><span class="k"><code>median-run</code> Aggregation (Tổng hợp theo lượt trung vị)</span><span class="v">Chế độ Lighthouse CI chạy 3–5 lượt và chấm lượt ở giữa để gai nhiễu CPU runner không chặn oan PR sạch và lượt may mắn không che lấp PR thoái lui.</span></div>
  <div class="kv"><span class="k">Ratchet Budget &amp; <code>CODEOWNERS</code> (Ngân sách bánh cóc &amp; Chủ quản mã)</span><span class="v">Đặt ngưỡng CI ban đầu ở <code>mốc hiện tại + 10%</code>, siết chặt dần sau mỗi đợt tối ưu và bắt buộc nhóm phụ trách hiệu năng duyệt mới được nới ngưỡng.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Backend xanh không đồng nghĩa frontend xanh:</strong> Trên LabFlow <code>v0</code>, <code>ServerAPI_p95 = 87,5 ms</code> vẫn che giấu <code>LCP p75</code> thực địa <code>4.627,8 ms</code> do mất header <code>Cache-Control</code>, gói JS phình to và thác API nối tiếp.</li>
  <li><strong>Đo dưới điều kiện thật và chi phí V8 thật:</strong> Laptop localhost báo <code>219,1 ms</code> nhưng Slow-4G nhảy lên <code>3.362,9 ms</code>; cắt barrel icon và locale thừa giảm First Load JS <code>71,3%</code> (<code>286,3 &rarr; 82,2 KB gzip</code>) còn phân trang giảm INP di động 4&times; tới <code>10,05&times;</code> (<code>220,2 &rarr; 21,9 ms</code>).</li>
  <li><strong>Phá thác request và chặn bão DB an toàn:</strong> Một tuyến BFF thay 4 lời gọi nối tiếp (<code>p95: 730,8 &rarr; 109,5 ms</code>), và gom trùng khoá công khai giảm lượt đánh DB đồng thời <code>16&times;</code> (<code>48 &rarr; 3</code>) với 0 ca rò chéo người dùng.</li>
  <li><strong>Không bao giờ lấy trung bình cộng phân vị — và luôn gia cố RUM:</strong> Trung bình <code>p75</code> phân khúc nói dối tới <code>-1.580,7 ms</code>; gom lô + kiểm định <code>POST /api/rum</code> tăng thông lượng <code>8,25&times;</code> (<code>487 &rarr; 4.020 RPS</code>), chặn sạch gói độc (<code>400</code>), quá cỡ (<code>413</code>) và rò PII.</li>
  <li><strong>Ghép cổng byte 0% nhiễu với <code>median (N=5)</code> trong CI:</strong> Dưới nhiễu CPU hệ điều hành thật, <code>median (N=5)</code> đúng <code>3/3</code> trong khi <code>optimistic</code> lọt lỗi còn <code>pessimistic</code>/<code>single</code> chặn oan PR sạch; <code>CODEOWNERS</code> khoá chặt cửa sửa lén ngân sách.</li>
  <li><strong>Bước tiếp theo:</strong> Gắn thẻ <code>milestone-11</code>, làm <a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-6-quiz">Kiểm tra Chương 11 (11.6)</a>, rồi tiến sang Capacity Planning (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-1-uoc-luong">Chương 12</a>) và chốt chống thoái lui CI tổng thể (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-3-thoai-lui">12.3</a> &amp; <a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-4-bao-cao">14.4</a>).</li>
</ul>

<a class="link-card" href="https://web.dev/articles/vitals" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">web.dev — Core Web Vitals (LCP, INP, CLS)</span><span class="lc-sub">Tài liệu chính thức về định nghĩa, ngưỡng chấm p75 và mốc INP thay thế FID từ tháng 03/2024.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — HTTP (Cache-Control, Server-Timing, mã trạng thái)</span><span class="lc-sub">Tài liệu chuẩn về header bộ đệm biên, chẩn đoán Server-Timing và ngữ nghĩa các mã 204/400/413.</span></span>
</a>
<a class="link-card" href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Discord Engineering — How Discord Stores Trillions of Messages</span><span class="lc-sub">Bài học thực chiến về request coalescing giúp kéo p99 đọc tin cũ từ 40–125 ms xuống 15 ms.</span></span>
</a>
<a class="link-card" href="https://sre.google/workbook/alerting-on-slos/" target="_blank" rel="noopener">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">Google SRE Workbook — Alerting on SLOs</span><span class="lc-sub">Cách biến phân vị phía trình duyệt và backend thành tiêu chí đạt/trượt và cảnh báo đốt ngân sách lỗi.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog — Báo cáo sự cố 18/11/2025</span><span class="lc-sub">Lý do tệp cấu hình nội bộ và ngân sách hiệu năng đều phải kiểm biên chặt như dữ liệu người dùng nhập.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Node.js (node:vm, node:zlib, node:sqlite, node:test)</span><span class="lc-sub">Tra cứu chi tiết các module có sẵn dùng để dựng khung đo LabFlow v11.0 và bộ test CI không cần gói ngoài.</span></span>
</a>
</div>
`,
    },
    {
      title: "11.6 — Chapter 11 quiz|||11.6 — Kiểm tra Chương 11",
      slug: "perf-11-6-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống tổng hợp Chương 11: phân tích Core Web Vitals (LCP bị TTFB backend chiếm 83%, INP thay FID từ 03/2024 qua 3 chặng và tác động phân trang API, công thức CLS impact × distance + session window, Mean nói dối so với p75); phân biệt phòng lab với thực địa (ảo giác laptop so với Slow-4G + 4× CPU, TBT thay INP, nhiễu First View vs Repeat View vs Median, ống thu RUM web-vitals + sendBeacon có gom lô/chặn đầu độc/tẩy PII, và bẫy lấy trung bình các p75 phân khúc); mổ xẻ cái giá của JavaScript (chi phí V8 của JS so với ảnh cùng kích thước truyền mạng, phân tích First Load JS chống barrel bloat, phá thác API bằng Promise.all vs BFF Aggregate và Request Coalescing cách ly userId); cùng ngân sách hiệu năng và Lighthouse CI (ngân sách byte 0% nhiễu vs chỉ số thời gian, mặc định optimistic nguy hiểm vs median, pipeline collect -> assert -> upload với artifact riêng tư, triển khai bánh cóc +10% và chặn sửa lén bằng CODEOWNERS).",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 11 · Lesson 11.6 · Chapter 11 Quiz</span>
<h2>Verify you can measure and protect real browser performance before Chapter 12</h2>
<p class="lead">Eight scenario questions in 20 minutes covering every teaching lesson of Chapter 11 (and connected to Lab 11) — from dissecting Core Web Vitals (<code>LCP</code>, <code>INP</code> replacing <code>FID</code> in 03/2024, <code>CLS</code> impact &times; distance and session windows, backend <code>TTFB</code> consuming <code>83%</code> of the <code>LCP</code> budget, and why <code>Mean</code> lies while Google scores <code>p75</code>); separating lab from field (dev-laptop <code>142.9x</code> illusions vs Applied Slow-4G + <code>4x</code> CPU, <code>TBT</code> as lab proxy for <code>INP</code>, 28-day <code>CrUX</code> lag, Cold First View vs Warm Median, building a resilient <code>web-vitals</code> + <code>sendBeacon</code> RUM collector with batching/anti-poisoning/PII scrubbing, and never averaging segment <code>p75</code>s); auditing JavaScript cost and waterfalls (<code>165.9 KB</code> JS costing <code>186.0 ms</code> on mobile V8 main thread vs <code>0.0 ms</code> for WebP, Next.js <code>First Load JS</code> vs disk <code>du -sh</code>, barrel bloat and <code>next/dynamic</code>, <code>Promise.all</code> vs BFF Aggregate + <code>Promise.allSettled</code>/timeouts, and in-flight request coalescing with strict <code>userId</code> isolation); to locking in budgets with Lighthouse CI (0%-noise byte budgets vs noisy <code>TBT</code>, why <code>@lhci/cli</code>'s <code>optimistic</code> default causes <code>FALSE PASS</code> vs <code>median</code> <code>3/3</code> accuracy, <code>collect -&gt; assert -&gt; upload</code> with private <code>filesystem</code> artifacts, Ratchet Rollout <code>+10%</code>, <code>CODEOWNERS</code> anti-tamper, and the GitHub Actions <code>paths:</code> Required Check trap). Note: every measurement cited in the review map, traps, and questions comes verbatim from Lessons 11.1–11.4 running real Node.js <code>v26.8.1</code> (<code>node:sqlite</code>, <code>node:vm</code>, <code>node:zlib</code>, <code>node:worker_threads</code>) on macOS arm64 (single local runs; browser <code>web-vitals</code>, <code>npx lighthouse</code>, <code>next.config.mjs</code>, and <code>@lhci/cli</code>/GitHub Actions YAML snippets were illustrative only) — use them to sharpen browser-plus-backend reflexes while remembering your real production numbers will differ.</p>

<div class="callout ok">
<p><strong>Target: 7/8.</strong> Two frontend-under-load instincts separate full-stack/backend performance engineers from teams that chase vanity scores: (1) <em>measure where the user actually feels slowness</em> — a green backend Grafana (<code>Server p95 = 70.3 ms</code>) or green dev-laptop Lighthouse (<code>LCP = 21 ms</code>) or green <code>Mean LCP = 2,091 ms</code> or green <code>Old FID = 4.2 ms</code> can all hide a broken <code>Mobile + 4G + MISS</code> experience (<code>p75 = 4,049 ms</code>), a <code>4.18 MB</code> unpaginated API blowing <code>INP</code> to <code>280.4 ms</code>, or <code>TTFB</code> eating <code>83%</code> of <code>LCP</code>; and (2) <em>automate low-noise guardrails without breaking velocity</em> — pair <code>0%</code>-noise byte budgets (<code>resource-summary:script:size</code>) with <code>median</code> multi-run metrics (never <code>@lhci/cli</code>'s <code>optimistic</code> default), roll out on legacy apps with a <code>+10%</code> Ratchet Budget + <code>CODEOWNERS</code>, and never average segment <code>p75</code>s or leak secrets via <code>NEXT_PUBLIC_</code>, private coalescing keys, or <code>temporary-public-storage</code>.</p>
</div>

<h3>Self-check before you start</h3>
<ul>
<li>I can list official <code>p75</code> thresholds for <code>LCP</code> (<code>&lt;= 2.5 s</code> / <code>4.0 s</code>), <code>INP</code> replacing <code>FID</code> in 03/2024 (<code>&lt;= 200 ms</code> / <code>500 ms</code>), and unitless <code>CLS</code> (<code>&lt;= 0.1</code> / <code>0.25</code>), prove how backend N+1 <code>TTFB</code> ate <code>83%</code> of <code>LCP</code> (<code>4,402 / 5,286 ms</code> -&gt; <code>315.7x</code> drop to <code>13.4 ms</code> local / <code>637 ms</code> LCP), explain why backend pagination (<code>4,178.5 -&gt; 4.5 KB</code>) cut <code>INP</code> <code>12.6x</code> (<code>280.4 -&gt; 22.3 ms</code>) despite <code>Old FID = 4.2 ms</code>, compute <code>CLS</code> via max Session Window (<code>0.3136</code>, not <code>W1+W2</code>), and show why <code>Mean LCP = 2,091 ms</code> hid <code>p75 = 3,174 ms [FAIL]</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-1-cwv">Lesson 11.1</a>).</li>
<li>I can separate lab (Lighthouse, WebPageTest) from field (28-day <code>CrUX</code>, self-hosted RUM), explain why an unthrottled laptop gave a <code>142.9x</code> illusion (<code>21 ms</code> vs <code>3,047 ms</code> on Applied Slow-4G + <code>4x</code> CPU; real fix <code>3.54x</code> -&gt; <code>860 ms</code>), separate Cold First View (<code>338.9 ms</code>) from Warm Median (<code>124.7 ms</code>), harden a <code>web-vitals</code> + <code>sendBeacon</code> RUM collector (<code>HTTP 400/413</code>, PII/route scrubbing <code>/rooms/:id</code>, batch=50 + <code>HTTP 204</code> = <code>50x</code> fewer commits &amp; <code>21.0x</code> RPS), and diagnose <code>Mobile + 4G + MISS</code> (<code>4,049 ms</code>) without averaging segment <code>p75</code>s (<code>-668 ms</code> / <code>+741 ms</code> errors) (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-2-lab-field">Lesson 11.2</a>).</li>
<li>I can explain why <code>165.9 KB</code> wire of JS costs <code>186.0 ms</code> on mobile V8 main thread (vs <code>0.0 ms</code> for WebP; splitting cut MainThread <code>10.25x</code> &amp; Total 4G <code>9.05x</code>), audit Next.js by <code>First Load JS</code> (<code>Shared + Route</code>: <code>/rooms</code> <code>255.8 -&gt; 75.0 KB gz</code>, <code>-70.7%</code>) instead of disk <code>du -sh</code>, kill barrel bloat &amp; avoid <code>NEXT_PUBLIC_</code> leaks, compare Client <code>Promise.all</code> (<code>1.97x</code> <code>p95</code>, still <code>400</code> HTTP reqs) vs BFF Aggregate (<code>3.16x</code> <code>p95</code>, <code>4x</code> fewer HTTP, <code>17.1x</code> smaller payload) with <code>Promise.allSettled</code> + <code>AbortSignal.timeout</code>, and cut DB bursts <code>30.0x</code> (<code>p95</code> <code>4.44x</code>) using in-flight request coalescing with strict <code>userId</code> key isolation (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-3-bundle">Lesson 11.3</a>).</li>
<li>I can pair <code>0%</code>-noise byte budgets (Lighthouse v10+ <code>resource-summary:script:size</code>, <code>spread = 0.0 KB</code>) with individual metric budgets (never relying solely on composite <code>categories:performance</code>), override <code>@lhci/cli</code>'s <code>optimistic</code> default with explicit <code>aggregationMethod: "median-run"</code> + <code>numberOfRuns = 3</code> or <code>5</code> (<code>3/3</code> accuracy vs <code>optimistic</code> <code>FALSE PASS</code> &amp; <code>pessimistic</code> <code>FALSE FAIL</code>), wire <code>collect -&gt; assert -&gt; upload</code> with private <code>filesystem</code> artifacts + <code>if: always()</code>, roll out legacy apps via a <code>+10%</code> Ratchet Budget (<code>0/17</code> false blocks vs <code>16/17</code>), guard <code>lighthouserc.json</code> with <code>CODEOWNERS</code>, and avoid <code>paths:</code> on Required Checks (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-4-lighthouse-ci">Lesson 11.4</a>).</li>
<li>I can combine CWV, RUM, bundle/waterfall fixes, and Lighthouse CI gating end-to-end into the LabFlow Milestone 11 deliverable (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-5-lab">Lesson 11.5 Lab 11</a>).</li>
</ul>

<h3>Core Web Vitals, RUM, bundle &amp; CI quick reference</h3>
<table>
<thead><tr><th>Metric / Mechanism / Control</th><th>Threshold, formula &amp; trap to watch in Chapter 11</th></tr></thead>
<tbody>
<tr><td><code>LCP</code> &amp; Backend <code>TTFB</code></td><td>Good <code>&lt;= 2.5 s</code>, Needs Impr <code>2.5–4.0 s</code>, Poor <code>&gt; 4.0 s</code> (at <code>p75</code>). 4 sub-parts: <code>TTFB</code> (ref <code>&lt;= 800 ms</code>) + Resource Load Delay + Load Duration + Render Delay. Backend N+1 <code>TTFB</code> ate <code>83%</code> (<code>4,402 / 5,286 ms</code>) — image shrinking alone cannot save a slow server.</td></tr>
<tr><td><code>INP</code> (replaced <code>FID</code> 03/2024)</td><td>Good <code>&lt;= 200 ms</code>, Needs Impr <code>200–500 ms</code>, Poor <code>&gt; 500 ms</code> (at <code>p75</code>). Measures ALL interactions across all 3 phases (Input Delay + Processing + Presentation Delay). Unpaginated <code>4,178.5 KB</code> API hid behind <code>Old FID = 4.2 ms</code> while <code>INP = 280.4 ms</code> -&gt; <code>limit=20</code> cut <code>12.6x</code> to <code>22.3 ms</code>.</td></tr>
<tr><td><code>CLS</code> &amp; Session Windows</td><td>Unitless: Good <code>&lt;= 0.1</code>, Needs Impr <code>0.1–0.25</code>, Poor <code>&gt; 0.25</code>. Shift = <code>impact &times; distance</code>; final score = <strong>MAX</strong> Session Window (gap <code>&lt;= 1 s</code>, max <code>5 s</code>: <code>W1=0.3136</code>, NOT <code>W1+W2</code>). Fix with image <code>aspect-ratio</code>, banner skeletons, and matched font metrics.</td></tr>
<tr><td><code>p75</code> Assessment vs <code>Mean</code></td><td>Google grades all 3 CWVs at <code>p75</code> — ALL THREE must be GOOD to pass. Bimodal cache hit/miss (<code>68%</code> hit) showed safe <code>Mean LCP = 2,091 ms</code> while <code>p75 = 3,174 ms [FAIL]</code>. Never average segment <code>p75</code>s either (<code>-668 ms</code> BEFORE, <code>+741 ms</code> AFTER)!</td></tr>
<tr><td>Lab vs Field &amp; Throttling</td><td>Unthrottled laptop gave <code>142.9x</code> illusion (<code>21 ms</code> vs <code>3,047 ms</code> Applied Slow-4G + <code>4x</code> CPU). Lighthouse uses <code>TBT</code> (cannot measure real <code>INP</code>) and defaults to Simulated (Lantern) modeling. <code>CrUX</code> lags on a <strong>28-day</strong> sliding window. Report Cold First View (<code>338.9 ms</code>) separately from Warm Median (<code>124.7 ms</code>).</td></tr>
<tr><td>RUM Collector Guardrails</td><td>Browser sends <code>web-vitals</code> via <code>navigator.sendBeacon</code> (fallback <code>fetch keepalive</code>). Public <code>POST /api/rum</code> must validate names/ranges (<code>HTTP 400</code>), cap body <code>&lt;= 4 KB</code> (<code>HTTP 413</code>), scrub PII/IDs (<code>/rooms/:id</code>), and batch writes + <code>HTTP 204</code> (<code>50x</code> fewer DB commits, <code>21.0x</code> RPS).</td></tr>
<tr><td>JS Cost &amp; Next.js <code>First Load JS</code></td><td>Same <code>165.9 KB</code> gzip: WebP = <code>0.0 ms</code> JS main thread vs JS = <code>1,239.2 KB</code> raw / <code>186.0 ms</code> <code>4x</code> CPU. Audit <code>Shared + Route</code> <code>First Load JS</code> (<code>/rooms</code> <code>255.8 -&gt; 75.0 KB gz</code>, <code>-70.7%</code>), NOT disk <code>du -sh</code>. Fix barrel bloat; never put secrets in <code>NEXT_PUBLIC_</code>.</td></tr>
<tr><td>Waterfall, BFF &amp; Coalescing</td><td>Client <code>Promise.all</code> cuts <code>p95</code> <code>1.97x</code> (<code>441 -&gt; 223 ms</code>) but keeps <code>400</code> HTTP reqs; BFF cuts HTTP <code>4x</code> (<code>100</code>), payload <code>17.1x</code> (<code>0.9 KB</code>), <code>p95</code> <code>3.16x</code> (<code>139 ms</code>). Use <code>Promise.allSettled</code> + <code>AbortSignal.timeout</code>; never mix public+private on CDN; in-flight coalescing cuts DB <code>30.0x</code> (<code>p95</code> <code>4.44x</code>) — include <code>userId</code> in private keys and delete in <code>finally()</code>.</td></tr>
<tr><td>Byte Budgets &amp; <code>aggregationMethod</code></td><td>Byte budgets (<code>resource-summary:script:size</code> in Lighthouse v10+) have <code>0%</code> noise (<code>spread=0.0 KB</code>) vs noisy <code>TBT</code> (<code>spread=107 ms</code>). Never gate only on composite <code>categories:performance</code>. Always set <code>aggregationMethod: "median-run"</code> (or <code>"median"</code>) + <code>numberOfRuns: 3</code>/<code>5</code> — default <code>"optimistic"</code> gave PR B a <code>FALSE PASS</code>!</td></tr>
<tr><td>LHCI Pipeline, Ratchet &amp; Governance</td><td><code>lhci autorun</code> = <code>collect -&gt; assert -&gt; upload</code> across key routes (<code>/</code>, <code>/rooms</code>, <code>/rooms/lab-a101</code>). Use private <code>filesystem</code> + <code>actions/upload-artifact</code> (<code>if: always()</code>), NOT <code>temporary-public-storage</code>. Roll out legacy apps with <code>+10%</code> Ratchet (<code>0/17</code> false blocks vs <code>16/17</code>), lock <code>lighthouserc.json</code> via <code>CODEOWNERS</code>, never use <code>|| true</code>, and never put <code>paths:</code> directly on a Required Check.</td></tr>
</tbody>
</table>

<div class="callout ok">
<p><strong>What interviewers ask — and what engineering teams do in production:</strong></p>
<ul>
<li><em>"Our backend Grafana shows p95 = 70 ms and my laptop Lighthouse LCP is 21 ms, yet users complain the booking page feels sluggish and Google Search Console flags LCP as failing. How do you investigate?"</em> — Explain the two-layer gap: server <code>p95</code> ignores WAN RTT, CDN misses, JS parsing, and image discovery, while an unthrottled laptop creates a <code>142.9x</code> illusion. Check <code>cf-cache-status</code> (as on <code>cuongthai.com</code> when nginx stripped <code>Cache-Control</code>), run throttled lab checks (Applied Slow-4G + <code>4x</code> CPU), and segment field RUM by <code>(device, net, cache)</code> computed from raw/histogram buckets (never averaging segment <code>p75</code>s!). Also check if backend N+1 <code>TTFB</code> is eating the bulk of the <code>2,500 ms</code> <code>LCP</code> budget or if an unpaginated API payload is stalling <code>INP</code> beyond <code>200 ms</code>.</li>
<li><em>"Why did Google replace FID with INP in 2024, and can a backend engineer actually improve INP and CLS?"</em> — <code>FID</code> only measured Input Delay on the very first click; <code>INP</code> tracks ALL interactions across Input Delay + Processing + Presentation Delay (<code>&lt;= 200 ms</code>). Backend engineers directly improve <code>INP</code> by paginating bloated JSON payloads (<code>4,178.5 -&gt; 4.5 KB</code> cut <code>INP</code> <code>12.6x</code> in Demo 2), avoiding chatty waterfalls via BFF aggregation, and returning lean DTOs — and directly help <code>CLS</code> by returning image dimensions/aspect ratios in API responses so the frontend reserves exact boxes before pixels arrive.</li>
<li><em>"We ran next/dynamic on our heavy chart and PDF libraries, yet du -sh .next/static/chunks barely moved — and our dashboard still takes 440 ms on 4G because of 4 sequential API calls. What do you check and change?"</em> — First, <code>du -sh</code> includes lazy chunks sitting on disk for on-demand clicks; audit <code>First Load JS</code> (<code>Shared + Route</code>) via <code>@next/bundle-analyzer</code> and remove barrel files / unused locales (cutting <code>/rooms</code> <code>70.7%</code> from <code>255.8 -&gt; 75.0 KB gz</code>). Second, break the 4-call waterfall: Client <code>Promise.all</code> cuts <code>p95</code> nearly <code>2x</code> (<code>441 -&gt; 223 ms</code>) but keeps <code>400</code> HTTP requests, while a BFF Aggregate endpoint cuts HTTP calls <code>4x</code>, payload <code>17.1x</code>, and <code>p95</code> <code>3.16x</code> (<code>139 ms</code>) — using <code>Promise.allSettled</code> + <code>AbortSignal.timeout</code>, keeping public/private caches separate, and adding in-flight request coalescing (keyed with <code>userId</code> for private routes) to collapse duplicate bursts <code>30.0x</code>.</li>
<li><em>"How do you add Lighthouse CI to a legacy app with LCP = 2,700 ms without blocking every PR, getting flaky red builds, or letting people quietly loosen the rules?"</em> — Pair <code>0%</code>-noise byte budgets (<code>resource-summary:script:size</code>) with individual metric gates (never composite score alone), explicitly set <code>aggregationMethod: "median-run"</code> + <code>numberOfRuns: 3</code>/<code>5</code> (avoiding <code>@lhci/cli</code>'s <code>optimistic</code> default!), start with a <code>+10%</code> Ratchet Budget (<code>2,970 ms</code> / <code>231 KB</code>: <code>0/17</code> false blocks while catching <code>3/3</code> real regressions) and tighten after optimization sprints, upload reports to private <code>filesystem</code> artifacts (<code>if: always()</code>, never <code>temporary-public-storage</code>), protect <code>lighthouserc.json</code> via <code>CODEOWNERS</code>, and never attach <code>paths:</code> directly to a Required Status Check workflow.</li>
</ul>
<p><strong>In real companies:</strong> Production web teams treat frontend and backend performance as one continuous pipeline: backend emits <code>Server-Timing</code> headers so browser DevTools shows <code>TTFB</code> sub-stages, self-hosted <code>web-vitals</code> RUM batches beacons into segmented <code>p75</code> dashboards (alerting on <code>Mobile + 4G</code> regressions without waiting 28 days for <code>CrUX</code>), PRs run <code>@next/bundle-analyzer</code> diffs plus multi-run <code>median</code> Lighthouse CI across key routes with <code>CODEOWNERS</code>-guarded ratchet budgets, and every major feature is verified in both synthetic CI and real-user RUM.</p>
</div>

<h3>Chapter 11 arc at a glance</h3>
<p>Think of your web app like a busy pho restaurant seen from the customer's seat rather than the back kitchen: even if the kitchen boasts a fast <code>70 ms</code> broth ladle (backend <code>p95</code>), the diner only cares how fast the first steaming bowl lands on the table (<code>LCP</code> — ruined if the kitchen stalls <code>4.4 s</code> before handing anything out), whether raising a hand for extra lime gets an immediate nod every time (<code>INP</code> — stalled if the waiter carries an 18,000-item menu), and whether the table suddenly lurches when a late side dish drops in (<code>CLS</code>) (<strong>11.1 Core Web Vitals</strong>); testing the shop empty at 6 AM on a sports car (dev laptop) lies <code>142.9x</code> compared to noon rush on a crowded motorbike (Slow-4G + <code>4x</code> CPU), so you pair throttled lab rehearsals with honest feedback slips dropped in a batched tip box by real diners (<code>web-vitals</code> RUM) grouped by dining area without averaging group percentiles (<strong>11.2 Lab vs Field &amp; RUM</strong>); next you trim the giant laminated menu that diners must read before ordering (<code>165.9 KB</code> JS costing <code>186 ms</code> main thread vs WebP <code>0 ms</code>; cutting barrel bloat <code>-70.7%</code>), replace 4 back-and-forth waiter trips with 1 combined tray (BFF Aggregate + <code>Promise.allSettled</code>), and cook one big pot instead of 30 identical single bowls when a tour bus orders the same dish at once (request coalescing with private table tags) (<strong>11.3 JS Cost &amp; Waterfalls</strong>); finally you install a luggage scale (<code>0%</code>-noise byte budgets) plus a 5-judge Olympic median scoreboard (<code>median-run</code> Lighthouse CI) at the kitchen door with a ratchet lock and <code>CODEOWNERS</code> key so no new dish can quietly slow the restaurant down (<strong>11.4 Budgets &amp; Lighthouse CI</strong>) before proving the full stack in <strong>11.5 Lab 11</strong>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1. Lesson 11.1</span><span class="lz-t">Core Web Vitals</span><span class="lz-d">LCP (&lt;=2.5s, TTFB ate 83%), INP replacing FID 03/2024 (&lt;=200ms, pagination 12.6x), CLS max session window (&lt;=0.1), and p75 vs Mean trap.</span></div>
<div class="lz-step"><span class="lz-k">2. Lesson 11.2</span><span class="lz-t">Lab vs Field &amp; RUM</span><span class="lz-d">142.9x laptop illusion vs Applied Slow-4G + 4x CPU, TBT vs INP, 28-day CrUX, Cold vs Warm Median, hardened batched RUM (21.0x RPS), and segment p75 math.</span></div>
<div class="lz-step"><span class="lz-k">3. Lesson 11.3</span><span class="lz-t">JS Cost &amp; Waterfalls</span><span class="lz-d">165.9 KB JS (186ms V8) vs WebP (0ms), First Load JS (-70.7%) vs du -sh, Promise.all vs BFF (3.16x p95, 17.1x payload), and 30.0x coalescing + userId isolation.</span></div>
<div class="lz-step"><span class="lz-k">4. Lesson 11.4</span><span class="lz-t">Budgets &amp; Lighthouse CI</span><span class="lz-d">0%-noise byte budgets vs TBT, median-run (3/3) vs optimistic default, collect-&gt;assert-&gt;upload private artifacts, +10% Ratchet, CODEOWNERS &amp; paths: trap.</span></div>
<div class="lz-step"><span class="lz-k">5. Lesson 11.5</span><span class="lz-t">Lab 11 &amp; Milestone 11</span><span class="lz-d">Combine CWV, RUM, bundle/waterfall optimizations, and automated Lighthouse CI gating on LabFlow with before/after measurements.</span></div>
<div class="lz-step"><span class="lz-k">6. Next: Ch 12</span><span class="lz-t">Capacity Planning</span><span class="lz-d">Turn measured breakpoint numbers into peak-season capacity, cost per request, CI regression checks, and continuous profiling in Chapter 12.</span></div>
</div>

<div class="callout warn">
<p><strong>Real incidents &amp; attacker angles — why Chapter 11 discipline matters:</strong> On <strong>cuongthai.com</strong> (Cloudflare -&gt; nginx -&gt; Docker Compose on one 6 GB RAM VPS with Next.js, Express/TypeScript, PostgreSQL/Prisma, Redis, and Cloudflare R2), Chapter 11 links straight to production reality: nginx stripping Next.js <code>Cache-Control</code> headers caused Cloudflare edge misses (<code>DYNAMIC/MISS</code>) that pushed real-user <code>TTFB</code>/<code>LCP</code> up while backend metrics looked calm; building oversized Next.js bundles on the 6 GB VPS triggered OOM <code>exit 137</code> and <code>7.6 GB</code> cache growth (requiring builds to move to a 12-core / 31 GB home machine, plus a <code>18/08/2026</code> disk drop to <code>1.8 GB</code>); a stale build missing <code>/api/v1/gifs</code> (<code>02/07/2026</code>) and a wrong Alpine/musl Dockerfile (<code>18/08/2026</code>, <code>502</code> ~7 min) motivated automated pre/post-deploy gates; a dev/test leak on <code>10/10/2026</code> underscored sandboxing telemetry/storage; and Cloudflare's <code>~100–125 s</code> Error <code>524</code> limit enforces strict BFF timeouts. Publicly, <strong>HealthCare.gov (01/10/2013)</strong> collapsed on launch day under heavy load and sluggish pages; <strong>Discord (06/03/2023)</strong> built Rust data services with request coalescing that dropped read <code>p99</code> from <code>40–125 ms</code> to <code>15 ms</code>; and <strong>Cloudflare (18/11/2025)</strong> suffered global <code>5xx</code> errors when an unchecked Bot Management feature file nearly doubled past a 200-feature limit — proving why size/schema budgets matter at every layer. <strong>Attacker/security traps:</strong> CLS-assisted clickjacking / UI misclicks, public <code>/api/rum</code> poisoning or DB DoS (blocked by <code>HTTP 400/413</code> + batching), leaking JWTs/emails in raw RUM URLs, exposing secrets in <code>NEXT_PUBLIC_</code> client chunks, cross-user data leaks in request coalescing without <code>userId</code>, BFF fan-out amplification DoS, leaking internal staging screenshots via <code>temporary-public-storage</code>, and sneaking loosened budgets or <code>|| true</code> into CI without <code>CODEOWNERS</code>.</p>
</div>

<h3>Review map by question</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">Q1</span><div class="lz-nbody"><div class="lz-ntitle">LCP 4 sub-parts, backend TTFB eating 83% of LCP, edge Cache-Control &amp; p75 vs Mean</div><div class="lz-nsub">Missed this? Revisit <a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-1-cwv">Lesson 11.1</a> (Demos 1 &amp; 4: N+1 <code>TTFB=4,402 / 5,286 ms</code> <code>83%</code> -&gt; Index+JOIN <code>315.7x</code> <code>LCP=637 ms</code>; <code>68%</code> hit <code>Mean=2,091 ms</code> vs <code>p75=3,174 ms [FAIL]</code> -&gt; <code>92%</code> hit <code>1,510 ms [PASS]</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">Q2</span><div class="lz-nbody"><div class="lz-ntitle">INP replacing FID (03/2024), 3 phases, backend pagination &amp; CLS max Session Window</div><div class="lz-nsub">Missed this? Revisit <a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-1-cwv">Lesson 11.1</a> (Demos 2 &amp; 3: <code>4,178.5 KB</code> API <code>Old FID=4.2 ms</code> vs <code>New INP=280.4 ms</code> -&gt; <code>limit=20</code> <code>12.6x</code> to <code>22.3 ms</code>; unitless <code>CLS</code> max window <code>W1=0.3136 [POOR]</code> not <code>W1+W2</code> -&gt; reserved boxes <code>0.0000 [GOOD]</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">Q3</span><div class="lz-nbody"><div class="lz-ntitle">Lab vs Field, 142.9x laptop illusion, TBT vs INP, 28-day CrUX &amp; Cold vs Warm Median</div><div class="lz-nsub">Missed this? Revisit <a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-2-lab-field">Lesson 11.2</a> (Demos 1 &amp; 4: <code>21 ms</code> laptop vs <code>3,047 ms</code> Applied Slow-4G + <code>4x</code> CPU -&gt; fix <code>3.54x</code> <code>860 ms</code>; <code>Spread 3.03x</code>, Cold <code>338.9 ms</code> separate from Warm Median <code>124.7 ms</code>, never Min <code>123.2 ms</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">Q4</span><div class="lz-nbody"><div class="lz-ntitle">web-vitals + sendBeacon RUM collector, batching/PII/400/413 &amp; segment p75 math trap</div><div class="lz-nsub">Missed this? Revisit <a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-2-lab-field">Lesson 11.2</a> (Demos 2 &amp; 3: <code>HTTP 400/413</code>, <code>/rooms/:id</code>, batch=50 + <code>204</code> = <code>50x</code> fewer commits / <code>21.0x</code> RPS; Server <code>p95=70.3 ms</code> hid Mobile+4G MISS <code>4,049 ms</code>; averaging segment <code>p75</code>s erred <code>-668 ms</code> / <code>+741 ms</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">Q5</span><div class="lz-nbody"><div class="lz-ntitle">165.9 KB JS vs WebP V8 cost, Next.js First Load JS vs du -sh, barrel bloat &amp; NEXT_PUBLIC_</div><div class="lz-nsub">Missed this? Revisit <a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-3-bundle">Lesson 11.3</a> (Demos 1 &amp; 2: JS <code>186.0 ms</code> <code>4x</code> CPU vs WebP <code>0.0 ms</code> -&gt; split <code>10.25x</code> MainThread / <code>9.05x</code> Total 4G; <code>Shared</code> <code>178.8 -&gt; 60.5 KB gz</code>, <code>/rooms</code> <code>255.8 -&gt; 75.0 KB gz</code> <code>-70.7%</code>; lazy chunks stay on disk).</div></div></div>
<div class="lz-node"><span class="lz-badge">Q6</span><div class="lz-nbody"><div class="lz-ntitle">API waterfalls vs Promise.all vs BFF Aggregate &amp; in-flight coalescing + userId isolation</div><div class="lz-nsub">Missed this? Revisit <a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-3-bundle">Lesson 11.3</a> (Demos 3 &amp; 4: <code>Promise.all</code> <code>1.97x</code> <code>p95</code> still <code>400</code> HTTP vs BFF <code>3.16x</code> <code>p95</code>, <code>4x</code> fewer HTTP, <code>17.1x</code> payload; <code>Promise.allSettled</code> + timeouts; coalescing <code>30.0x</code> fewer DB / <code>4.44x</code> <code>p95</code> + <code>userId</code> isolation).</div></div></div>
<div class="lz-node"><span class="lz-badge">Q7</span><div class="lz-nbody"><div class="lz-ntitle">0%-noise byte budgets vs noisy TBT, composite score trap &amp; optimistic vs median-run</div><div class="lz-nsub">Missed this? Revisit <a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-4-lighthouse-ci">Lesson 11.4</a> (Demos 1 &amp; 2: <code>jsGzipKB</code> <code>spread=0.0 KB</code> vs <code>TBT</code> <code>spread=107 ms</code>; <code>resource-summary:*:size</code>; <code>@lhci/cli</code> <code>optimistic</code> default = <code>FALSE PASS</code> on PR B vs <code>pessimistic</code> <code>FALSE FAIL</code> on PR A vs <code>median</code> <code>3/3</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">Q8</span><div class="lz-nbody"><div class="lz-ntitle">lhci autorun private artifacts, +10% Ratchet Rollout, CODEOWNERS &amp; paths: Required Check trap</div><div class="lz-nsub">Missed this? Revisit <a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-4-lighthouse-ci">Lesson 11.4</a> (Demos 3 &amp; 4: PR #208 caught on <code>/rooms</code> <code>exit 1 -&gt; 0</code>; Ratchet <code>+10%</code> <code>0/17</code> false blocks vs Strict Day-1 <code>16/17</code>; <code>CODEOWNERS</code> blocked PR #412; avoid <code>temporary-public-storage</code>, <code>|| true</code>, and <code>paths:</code> on Required Checks).</div></div></div>
</div>

<div class="pitfall co-tieu-de">
<p><strong>Trap — Believing green averages, green backend p95, or green laptop scores mean users see a fast page.</strong> Five optical illusions repeatedly mislead teams in Chapter 11: (1) trusting <code>Mean LCP = 2,091 ms</code> when Google fails <code>p75 = 3,174 ms</code>, or averaging segment <code>p75</code> values (which erred by <code>-668 ms</code> BEFORE and <code>+741 ms</code> AFTER!); (2) trusting <code>Old FID = 4.2 ms</code> while a <code>4.18 MB</code> unpaginated API pushes <code>INP</code> to <code>280.4 ms</code>; (3) trusting unthrottled dev-laptop Lighthouse (<code>LCP = 21 ms</code>) when Applied Slow-4G + <code>4x</code> CPU hits <code>3,047 ms</code> (<code>142.9x</code> slower!), or expecting today's deploy to turn 28-day <code>CrUX</code> green tomorrow; (4) trusting green backend Grafana (<code>Server p95 = 70.3 ms</code>) while <code>Mobile + 4G + MISS</code> sits at <code>4,049 ms [POOR]</code>; and (5) reading <code>du -sh .next/static/chunks</code> (which includes lazy chunks on disk) instead of <code>First Load JS</code> (<code>Shared + Route</code>).</p>
</div>

<div class="pitfall co-tieu-de">
<p><strong>Trap — Frontend/CI "shortcuts" that silently leak data, hide regressions, or break merges.</strong> Six dangerous shortcuts backfire in production: (1) putting admin keys in <code>NEXT_PUBLIC_</code>, keeping raw JWT/email URLs in <code>/api/rum</code>, mixing public+private data in a CDN-cached BFF, or omitting <code>userId</code> from private request-coalescing keys (cross-user data leak!); (2) writing every RUM beacon synchronously 1-by-1 to PostgreSQL without <code>HTTP 400/413</code> validation (letting RUM traffic or bots DoS your DB); (3) calling <code>Promise.all</code> without <code>Promise.allSettled</code> + <code>AbortSignal.timeout</code> inside a BFF (one slow widget breaks the whole page or hits Cloudflare <code>524</code>); (4) leaving <code>@lhci/cli</code> at its default <code>aggregationMethod: "optimistic"</code> (<code>FALSE PASS</code> on borderline regressions) or gating solely on composite <code>categories:performance &gt;= 0.90</code>; (5) turning on Strict Day-1 budgets on a legacy app (<code>16/17</code> healthy PRs blocked!) or appending <code>|| true</code> / letting anyone edit <code>lighthouserc.json</code> without <code>CODEOWNERS</code>; and (6) uploading staging reports to <code>temporary-public-storage</code> (public URL leak) or attaching <code>paths:</code> directly to a GitHub Actions Required Status Check (hanging backend PRs in <code>Expected</code> forever).</p>
</div>

<h3>Where to go next</h3>
<p>Score 7/8 or higher and you have mastered connecting backend latency, real-user browser telemetry, JavaScript/API budgets, and Lighthouse CI into one end-to-end discipline — make sure you have also completed <a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-5-lab">11.5 — Lab 11 &amp; Milestone 11</a>, then advance to Chapter 12: <a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-1-uoc-luong">12.1 — From measurements to capacity: headroom, peak factors, growth</a>. Preparing for frontend, full-stack, or backend interviews? Pair this chapter with the <a href="/roadmap/frontend">Frontend Roadmap</a>, <a href="/roadmap/fullstack">Fullstack Roadmap</a>, and <a href="/roadmap/backend">Backend Roadmap</a>. If you score below 6/8, read the explanation for every missed question, revisit the matching lesson in the review map above, and retake the quiz.</p>
<p><strong>Cross-course foundations connected to Chapter 11:</strong></p>
<ul>
<li><strong>Next.js &amp; React rendering, bundles, images, fonts &amp; streaming:</strong> <a href="/courses/nextjs/learn?lessonSlug=nextjs-10-4-streaming-suspense">Next.js 10.4</a>, <a href="/courses/nextjs/learn?lessonSlug=nextjs-17-5-core-web-vitals">Next.js 17.5</a>, <a href="/courses/nextjs/learn?lessonSlug=nextjs-18-1-do-truoc">Next.js 18.1</a>, <a href="/courses/nextjs/learn?lessonSlug=nextjs-18-2-next-image">Next.js 18.2</a>, <a href="/courses/nextjs/learn?lessonSlug=nextjs-18-3-it-javascript">Next.js 18.3</a>, <a href="/courses/nextjs/learn?lessonSlug=nextjs-18-4-fonts-assets">Next.js 18.4</a>, <a href="/courses/nextjs/learn?lessonSlug=nextjs-18-5-do-trung-thuc">Next.js 18.5</a>, <a href="/courses/react/learn?lessonSlug=rx-8-3-lazy">React 8.3</a>, <a href="/courses/react/learn?lessonSlug=rx-14-3-build-deploy">React 14.3</a>, <a href="/courses/web-foundations/learn?lessonSlug=wf-14-4-performance">Web Foundations 14.4</a>, and <a href="/courses/interview-prep/learn?lessonSlug=pv-6-3-trinh-duyet">Interview Prep 6.3</a>.</li>
<li><strong>Percentiles, CDN headers, security &amp; GitHub Actions quality gates:</strong> <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-2-trung-binh-noi-doi">Observability 4.2</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-3-histogram">Observability 4.3</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-12-4-cdn-tep-tinh">Deploy VPS 12.4</a>, <a href="/courses/web-security">Web Security</a>, <a href="/courses/github-actions/learn?lessonSlug=ga-2-4-buoc-ma-thoat">GitHub Actions 2.4</a>, <a href="/courses/github-actions/learn?lessonSlug=ga-5-4-artifact">GitHub Actions 5.4</a>, <a href="/courses/github-actions/learn?lessonSlug=ga-7-3-phuong-sai">GitHub Actions 7.3</a>, <a href="/courses/github-actions/learn?lessonSlug=ga-8-2-flake">GitHub Actions 8.2</a>, and <a href="/courses/github-actions/learn?lessonSlug=ga-14-1-cong-chat-luong">GitHub Actions 14.1</a>.</li>
<li><strong>Upcoming tracks you will study in depth later:</strong> deep SEO-oriented CWV remediation, Search Console CrUX workflows, and automated SEO checks in CI (<a href="/courses/seo-analytics">/courses/seo-analytics</a>, Chapter 4 &amp; Chapter 10).</li>
</ul>

<a class="link-card" href="https://web.dev/articles/vitals" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">web.dev — Web Vitals (LCP, INP, CLS)</span><span class="lc-sub">Official Google reference for Core Web Vitals thresholds at p75, the 03/2024 INP transition, 28-day CrUX evaluation, and the web-vitals library.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — HTTP Reference</span><span class="lc-sub">Authoritative documentation for Cache-Control, Server-Timing, Timing-Allow-Origin, preload hints, and HTTP status codes used across browser and BFF optimization.</span></span>
</a>
<a class="link-card" href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Discord Engineering — How Discord Stores Trillions of Messages</span><span class="lc-sub">Production case study showing how Rust data services with in-flight request coalescing cut p99 read latency from 40–125 ms down to 15 ms.</span></span>
</a>
<a class="link-card" href="https://sre.google/workbook/alerting-on-slos/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google SRE Workbook — Alerting on SLOs</span><span class="lc-sub">Practical framework for translating user-facing latency targets into measurable budgets, multi-window checks, and actionable alerts.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog — 18 November 2025 Outage</span><span class="lc-sub">Real production postmortem illustrating why automated size and schema budgets prevent silent bloat from tripping hard limits in production.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 11 · Bài 11.6 · Kiểm tra Chương 11</span>
<h2>Kiểm tra năng lực đo và bảo vệ hiệu năng trình duyệt thật trước khi sang Chương 12</h2>
<p class="lead">Tám câu hỏi tình huống trong 20 phút phủ trọn mọi bài dạy của Chương 11 (và nối liền với Lab 11) — từ giải phẫu Core Web Vitals (bộ chỉ số trải nghiệm cốt lõi: <code>LCP</code>, <code>INP</code> thay <code>FID</code> từ 03/2024, công thức <code>CLS</code> impact &times; distance và cửa sổ phiên session window, <code>TTFB</code> phía backend ăn trọn <code>83%</code> ngân sách <code>LCP</code>, và vì sao trung bình cộng <code>Mean</code> nói dối còn Google chấm ở <code>p75</code>); tách bạch dữ liệu phòng lab với thực địa (ảo giác máy dev lệch <code>142,9&times;</code> so với bóp thật Applied Slow-4G + <code>4&times;</code> CPU, <code>TBT</code> làm chỉ số thay thế cho <code>INP</code> trong lab, độ trễ 28 ngày của <code>CrUX</code>, tách First View nguội với Median lượt ấm, dựng ống thu RUM bằng <code>web-vitals</code> + <code>sendBeacon</code> có gom lô/chặn đầu độc/tẩy PII, và cấm lấy trung bình cộng các <code>p75</code> phân khúc); kiểm toán cái giá của JavaScript và thác request (<code>165,9 KB</code> JS tốn <code>186,0 ms</code> luồng chính V8 di động so với <code>0,0 ms</code> của ảnh WebP, đo Next.js theo <code>First Load JS</code> thay vì <code>du -sh</code> trên đĩa, diệt barrel bloat và <code>next/dynamic</code>, so <code>Promise.all</code> với gộp BFF Aggregate kèm <code>Promise.allSettled</code>/timeout, và gom request trùng đang bay request coalescing có cách ly chặt <code>userId</code>); cho tới khoá ngân sách bằng Lighthouse CI (ngân sách byte 0% nhiễu ghép cùng chỉ số thời gian, vì sao mặc định <code>optimistic</code> của <code>@lhci/cli</code> gây <code>FALSE PASS</code> so với <code>median</code> đạt <code>3/3</code>, đường ống <code>collect -&gt; assert -&gt; upload</code> lưu artifact riêng tư <code>filesystem</code>, triển khai bánh cóc <code>+10%</code>, chống sửa lén bằng <code>CODEOWNERS</code>, và bẫy <code>paths:</code> trên Required Check GitHub Actions). Lưu ý: mọi số đo trích trong bản đồ ôn, hộp bẫy và câu hỏi đều lấy nguyên văn từ Bài 11.1–11.4 chạy thật trên Node.js <code>v26.8.1</code> (<code>node:sqlite</code>, <code>node:vm</code>, <code>node:zlib</code>, <code>node:worker_threads</code>) ở máy soạn macOS arm64 (một lần chạy cục bộ; các đoạn mã trình duyệt <code>web-vitals</code>, <code>npx lighthouse</code>, <code>next.config.mjs</code> và YAML <code>@lhci/cli</code>/GitHub Actions chỉ minh hoạ cú pháp) — hãy dùng để rèn phản xạ nối liền backend với trình duyệt, còn trên production thật con số tuyệt đối sẽ khác.</p>

<div class="callout ok">
<p><strong>Mục tiêu: đạt từ 7/8 trở lên.</strong> Hai phản xạ hiệu năng frontend dưới tải phân tách kỹ sư full-stack/backend giỏi với đội chỉ chạy theo con số đẹp ảo: (1) <em>đo đúng nơi người dùng thật sự thấy chậm</em> — Grafana backend xanh (<code>Server p95 = 70,3 ms</code>), Lighthouse laptop xanh (<code>LCP = 21 ms</code>), trung bình cộng <code>Mean LCP = 2.091 ms</code> xanh hay <code>FID cũ = 4,2 ms</code> xanh đều có thể che giấu hoàn toàn trải nghiệm <code>Mobile + 4G + MISS</code> hỏng nặng (<code>p75 = 4.049 ms</code>), payload API <code>4,18 MB</code> không phân trang đẩy <code>INP</code> lên <code>280,4 ms</code>, hay <code>TTFB</code> ăn mất <code>83%</code> ngân sách <code>LCP</code>; và (2) <em>tự động hoá rào chắn ít nhiễu mà không làm tắc tốc độ đội</em> — ghép ngân sách byte <code>0%</code> nhiễu (<code>resource-summary:script:size</code>) với chỉ số lấy <code>median</code> nhiều lượt (không để mặc định <code>optimistic</code> của <code>@lhci/cli</code>), triển khai trên app cũ bằng ngân sách bánh cóc <code>+10%</code> + <code>CODEOWNERS</code>, và cấm lấy trung bình cộng các <code>p75</code> phân khúc hay làm lộ bí mật qua <code>NEXT_PUBLIC_</code>, khoá coalescing riêng tư hay <code>temporary-public-storage</code>.</p>
</div>

<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi nêu chính xác ngưỡng <code>p75</code> của <code>LCP</code> (<code>&lt;= 2,5 s</code> / <code>4,0 s</code>), <code>INP</code> thay <code>FID</code> từ 03/2024 (<code>&lt;= 200 ms</code> / <code>500 ms</code>) và <code>CLS</code> không đơn vị (<code>&lt;= 0,1</code> / <code>0,25</code>), chứng minh được <code>TTFB</code> do N+1 backend ăn <code>83%</code> <code>LCP</code> (<code>4.402 / 5.286 ms</code> -&gt; sửa giảm <code>315,7&times;</code> còn <code>13,4 ms</code> cục bộ / <code>637 ms</code> LCP), giải thích vì sao phân trang backend (<code>4.178,5 -&gt; 4,5 KB</code>) hạ <code>INP</code> <code>12,6&times;</code> (<code>280,4 -&gt; 22,3 ms</code>) dù <code>FID cũ = 4,2 ms</code>, tính được <code>CLS</code> theo Session Window lớn nhất (<code>0,3136</code> chứ không cộng <code>W1+W2</code>), và chỉ ra <code>Mean LCP = 2.091 ms</code> che giấu <code>p75 = 3.174 ms [FAIL]</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-1-cwv">Bài 11.1</a>).</li>
<li>Tôi phân biệt rạch ròi phòng lab (Lighthouse, WebPageTest) với thực địa (<code>CrUX</code> 28 ngày, RUM tự dựng), giải thích ảo giác máy mạnh lệch <code>142,9&times;</code> (<code>21 ms</code> so với <code>3.047 ms</code> trên Applied Slow-4G + <code>4&times;</code> CPU; bản sửa nhanh <code>3,54&times;</code> -&gt; <code>860 ms</code>), tách First View nguội (<code>338,9 ms</code>) khỏi Median lượt ấm (<code>124,7 ms</code>), gia cố ống thu RUM <code>web-vitals</code> + <code>sendBeacon</code> (<code>HTTP 400/413</code>, tẩy PII/gom route <code>/rooms/:id</code>, gom lô 50 + <code>HTTP 204</code> = giảm <code>50&times;</code> commit &amp; tăng <code>21,0&times;</code> RPS), và bắt lỗi phân khúc <code>Mobile + 4G + MISS</code> (<code>4.049 ms</code>) mà không mắc bẫy lấy trung bình các <code>p75</code> phân khúc (lệch <code>-668 ms</code> / <code>+741 ms</code>) (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-2-lab-field">Bài 11.2</a>).</li>
<li>Tôi giải thích được vì sao <code>165,9 KB</code> JS truyền mạng tốn <code>186,0 ms</code> luồng chính V8 di động (so với <code>0,0 ms</code> của ảnh WebP; tách gọn giảm MainThread <code>10,25&times;</code> &amp; tổng 4G <code>9,05&times;</code>), kiểm toán Next.js theo <code>First Load JS</code> (<code>Shared + Route</code>: <code>/rooms</code> giảm <code>70,7%</code> từ <code>255,8 -&gt; 75,0 KB gz</code>) thay vì nhìn <code>du -sh</code> trên đĩa, diệt barrel bloat &amp; tránh lộ bí mật <code>NEXT_PUBLIC_</code>, đối chiếu <code>Promise.all</code> client (<code>p95</code> nhanh <code>1,97&times;</code> nhưng vẫn <code>400</code> HTTP) với gộp BFF Aggregate (<code>p95</code> nhanh <code>3,16&times;</code>, giảm <code>4&times;</code> HTTP, nhỏ <code>17,1&times;</code> payload) kèm <code>Promise.allSettled</code> + <code>AbortSignal.timeout</code>, và giảm <code>30,0&times;</code> bão DB (<code>p95</code> nhanh <code>4,44&times;</code>) bằng in-flight request coalescing có cách ly <code>userId</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-3-bundle">Bài 11.3</a>).</li>
<li>Tôi ghép cặp được ngân sách byte <code>0%</code> nhiễu (<code>resource-summary:script:size</code> chuẩn Lighthouse v10+, <code>spread = 0,0 KB</code>) với từng chỉ số thời gian riêng (không chỉ bám điểm tổng <code>categories:performance</code>), ghi đè mặc định <code>optimistic</code> của <code>@lhci/cli</code> bằng <code>aggregationMethod: "median-run"</code> + <code>numberOfRuns = 3</code> hoặc <code>5</code> (đạt <code>3/3</code> thay vì <code>optimistic</code> gây <code>FALSE PASS</code> và <code>pessimistic</code> gây <code>FALSE FAIL</code>), lắp <code>collect -&gt; assert -&gt; upload</code> lưu artifact riêng tư <code>filesystem</code> + <code>if: always()</code>, triển khai app cũ bằng ngân sách bánh cóc <code>+10%</code> (<code>0/17</code> chặn oan vs <code>16/17</code>), khoá <code>lighthouserc.json</code> bằng <code>CODEOWNERS</code>, và tránh gắn <code>paths:</code> thẳng vào Required Check (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-4-lighthouse-ci">Bài 11.4</a>).</li>
<li>Tôi lắp ráp trọn vẹn CWV, RUM, tối ưu bundle/thác request và chốt chặn Lighthouse CI vào Mốc dự án 11 cho LabFlow (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-5-lab">Bài 11.5 Lab 11</a>).</li>
</ul>

<h3>Bảng tra nhanh Core Web Vitals, RUM, bundle &amp; Lighthouse CI</h3>
<table>
<thead><tr><th>Chỉ số / Cơ chế / Cổng kiểm</th><th>Ngưỡng, công thức &amp; bẫy cần nhớ ở Chương 11</th></tr></thead>
<tbody>
<tr><td><code>LCP</code> (vẽ phần tử lớn nhất) &amp; <code>TTFB</code></td><td>Tốt <code>&lt;= 2,5 s</code>, Cần cải thiện <code>2,5–4,0 s</code>, Kém <code>&gt; 4,0 s</code> (ở <code>p75</code>). Gồm 4 mảnh: <code>TTFB</code> (mốc tham chiếu <code>&lt;= 800 ms</code>) + Resource Load Delay + Load Duration + Render Delay. N+1 backend đẩy <code>TTFB</code> chiếm <code>83%</code> (<code>4.402 / 5.286 ms</code>) — chỉ nén ảnh không cứu nổi server chậm.</td></tr>
<tr><td><code>INP</code> (thay <code>FID</code> từ 03/2024)</td><td>Tốt <code>&lt;= 200 ms</code>, Cần cải thiện <code>200–500 ms</code>, Kém <code>&gt; 500 ms</code> (ở <code>p75</code>). Đo MỌI tương tác qua cả 3 chặng (Input Delay + Processing + Presentation Delay). API <code>4.178,5 KB</code> không phân trang núp sau <code>FID cũ = 4,2 ms</code> trong khi <code>INP = 280,4 ms</code> -&gt; <code>limit=20</code> giảm <code>12,6&times;</code> về <code>22,3 ms</code>.</td></tr>
<tr><td><code>CLS</code> (dịch chuyển bố cục) &amp; Session Window</td><td>Không đơn vị: Tốt <code>&lt;= 0,1</code>, Cần cải thiện <code>0,1–0,25</code>, Kém <code>&gt; 0,25</code>. Mỗi cú giật = <code>impact &times; distance</code>; điểm cuối = Session Window <strong>LỚN NHẤT</strong> (nghỉ <code>&lt;= 1 s</code>, tối đa <code>5 s</code>: <code>W1=0,3136</code>, KHÔNG cộng <code>W1+W2</code>). Sửa bằng <code>aspect-ratio</code> ảnh, khung skeleton banner và khớp kích thước font.</td></tr>
<tr><td>Chấm <code>p75</code> vs Trung bình cộng <code>Mean</code></td><td>Google chấm cả 3 chỉ số CWV ở <code>p75</code> — CẢ BA cùng đạt GOOD mới đậu. Phân phối hai đỉnh HIT/MISS (<code>68%</code> hit) cho <code>Mean LCP = 2.091 ms</code> đẹp nhưng <code>p75 = 3.174 ms [FAIL]</code>. Cấm lấy trung bình cộng các <code>p75</code> phân khúc (lệch <code>-668 ms</code> BEFORE và <code>+741 ms</code> AFTER)!</td></tr>
<tr><td>Phòng lab vs Thực địa &amp; Bóp mạng/CPU</td><td>Laptop không bóp tạo ảo giác lệch <code>142,9&times;</code> (<code>21 ms</code> so với <code>3.047 ms</code> Applied Slow-4G + <code>4&times;</code> CPU). Lighthouse dùng <code>TBT</code> (không đo được <code>INP</code> thật) và mặc định mô phỏng Lantern. <code>CrUX</code> trễ theo cửa sổ trượt <strong>28 ngày</strong>. Tách First View nguội (<code>338,9 ms</code>) khỏi Median lượt ấm (<code>124,7 ms</code>).</td></tr>
<tr><td>Rào chắn ống thu RUM tự dựng</td><td>Trình duyệt gửi <code>web-vitals</code> qua <code>navigator.sendBeacon</code> (dự phòng <code>fetch keepalive</code>). Endpoint công khai <code>POST /api/rum</code> phải kiểm tên/miền giá trị (<code>HTTP 400</code>), trần <code>&lt;= 4 KB</code> (<code>HTTP 413</code>), tẩy PII/ID (<code>/rooms/:id</code>), và gom lô + <code>HTTP 204</code> (giảm <code>50&times;</code> DB commit, tăng <code>21,0&times;</code> RPS).</td></tr>
<tr><td>Giá của JS &amp; <code>First Load JS</code> Next.js</td><td>Cùng <code>165,9 KB</code> gzip: ảnh WebP tốn <code>0,0 ms</code> luồng chính JS còn JS bung <code>1.239,2 KB</code> thô tốn <code>186,0 ms</code> CPU <code>4&times;</code>. Kiểm toán theo <code>Shared + Route</code> <code>First Load JS</code> (<code>/rooms</code> <code>255,8 -&gt; 75,0 KB gz</code>, <code>-70,7%</code>), KHÔNG nhìn <code>du -sh</code>. Diệt barrel bloat; cấm đặt bí mật trong <code>NEXT_PUBLIC_</code>.</td></tr>
<tr><td>Thác API, BFF &amp; Request Coalescing</td><td>Client <code>Promise.all</code> giảm <code>p95</code> <code>1,97&times;</code> (<code>441 -&gt; 223 ms</code>) nhưng giữ nguyên <code>400</code> HTTP; BFF giảm <code>4&times;</code> HTTP (<code>100</code>), nhỏ <code>17,1&times;</code> payload (<code>0,9 KB</code>), nhanh <code>3,16&times;</code> <code>p95</code> (<code>139 ms</code>). Dùng <code>Promise.allSettled</code> + <code>AbortSignal.timeout</code>; cấm trộn công khai+riêng tư trên CDN; coalescing giảm <code>30,0&times;</code> DB (<code>p95</code> <code>4,44&times;</code>) — đưa <code>userId</code> vào khoá riêng tư và xoá trong <code>finally()</code>.</td></tr>
<tr><td>Ngân sách Byte &amp; <code>aggregationMethod</code></td><td>Ngân sách byte (<code>resource-summary:script:size</code> từ Lighthouse v10+) có <code>0%</code> nhiễu (<code>spread=0,0 KB</code>) so với <code>TBT</code> nhiễu (<code>spread=107 ms</code>). Không chỉ chặn bằng điểm tổng <code>categories:performance</code>. Luôn khai báo <code>aggregationMethod: "median-run"</code> (hoặc <code>"median"</code>) + <code>numberOfRuns: 3</code>/<code>5</code> — mặc định <code>"optimistic"</code> làm lọt lưới PR B (<code>FALSE PASS</code>)!</td></tr>
<tr><td>Đường ống LHCI, Bánh cóc &amp; Quản trị</td><td><code>lhci autorun</code> = <code>collect -&gt; assert -&gt; upload</code> qua nhiều route (<code>/</code>, <code>/rooms</code>, <code>/rooms/lab-a101</code>). Dùng <code>filesystem</code> riêng tư + <code>actions/upload-artifact</code> (<code>if: always()</code>), CẤM <code>temporary-public-storage</code>. Triển khai app cũ bằng bánh cóc <code>+10%</code> (<code>0/17</code> chặn oan vs <code>16/17</code>), khoá <code>lighthouserc.json</code> bằng <code>CODEOWNERS</code>, cấm <code>|| true</code> và cấm gắn <code>paths:</code> thẳng vào Required Check.</td></tr>
</tbody>
</table>

<div class="callout ok">
<p><strong>Phỏng vấn viên sẽ hỏi — và ở công ty thật làm thế nào:</strong></p>
<ul>
<li><em>"Grafana backend báo p95 = 70 ms và Lighthouse trên laptop của mình LCP chỉ 21 ms, sao khách hàng vẫn kêu trang đặt phòng chậm còn Search Console báo trượt LCP? Bạn điều tra thế nào?"</em> — Giải thích khoảng cách hai tầng: <code>p95</code> server không tính RTT mạng di động, trượt cache CDN, parse JS và thời gian phát hiện ảnh hero, còn laptop không bóp tạo ảo giác lệch tới <code>142,9&times;</code>. Kiểm ngay <code>cf-cache-status</code> (như vụ nginx của <code>cuongthai.com</code> nuốt <code>Cache-Control</code>), đo lại bằng bóp Applied Slow-4G + <code>4&times;</code> CPU, và tách dữ liệu RUM theo <code>(device, net, cache)</code> tính từ mẫu gốc/ô histogram (tuyệt đối không lấy trung bình các <code>p75</code> phân khúc!). Đồng thời kiểm xem <code>TTFB</code> do N+1 backend có đang ăn sạch ngân sách <code>2.500 ms</code> của <code>LCP</code> hay payload API chưa phân trang có đang đẩy <code>INP</code> vượt <code>200 ms</code> không.</li>
<li><em>"Vì sao Google thay FID bằng INP năm 2024, và lập trình viên backend có thật sự cải thiện được INP với CLS không?"</em> — <code>FID</code> chỉ đo độ trễ đầu vào của đúng cú bấm đầu tiên; <code>INP</code> theo dõi MỌI tương tác qua cả 3 chặng Input Delay + Processing + Presentation Delay (<code>&lt;= 200 ms</code>). Backend tác động trực tiếp lên <code>INP</code> bằng cách phân trang payload JSON béo (<code>4.178,5 -&gt; 4,5 KB</code> kéo <code>INP</code> giảm <code>12,6&times;</code> ở Demo 2), gộp thác request bằng BFF và trả DTO gọn — đồng thời giúp giảm <code>CLS</code> bằng cách trả sẵn kích thước/tỉ lệ khung hình ảnh trong API để frontend giữ đúng chỗ trước khi ảnh tải về.</li>
<li><em>"Đội mình đã bọc next/dynamic cho thư viện chart và PDF mà chạy du -sh .next/static/chunks vẫn không giảm mấy — lại thêm dashboard trên 4G tốn 440 ms vì 4 gọi API nối tiếp. Bạn xử lý sao?"</em> — Thứ nhất, <code>du -sh</code> đếm cả chunk lazy nằm trên đĩa chờ người dùng bấm; phải kiểm <code>First Load JS</code> (<code>Shared + Route</code>) bằng <code>@next/bundle-analyzer</code>, diệt barrel file và locale thừa (kéo <code>/rooms</code> giảm <code>70,7%</code> từ <code>255,8 -&gt; 75,0 KB gz</code>). Thứ hai, phá thác 4 gọi API: <code>Promise.all</code> phía client giảm <code>p95</code> gần <code>2&times;</code> (<code>441 -&gt; 223 ms</code>) nhưng giữ nguyên <code>400</code> HTTP request, còn BFF Aggregate giảm <code>4&times;</code> số HTTP, thu gọn payload <code>17,1&times;</code> và hạ <code>p95</code> <code>3,16&times;</code> (<code>139 ms</code>) — nhớ dùng <code>Promise.allSettled</code> + <code>AbortSignal.timeout</code>, tách cache công khai/riêng tư và lắp in-flight request coalescing (có <code>userId</code> cho khoá riêng tư) để triệt bão truy vấn trùng <code>30,0&times;</code>.</li>
<li><em>"Làm sao lắp Lighthouse CI cho một ứng dụng cũ đang có LCP = 2.700 ms mà không chặn oan mọi PR, không bị đỏ chập chờn vì nhiễu runner, và không để ai âm thầm nới lỏng ngưỡng?"</em> — Ghép cặp ngân sách byte <code>0%</code> nhiễu (<code>resource-summary:script:size</code>) với từng chỉ số riêng (không chỉ bám điểm tổng), khai báo tường minh <code>aggregationMethod: "median-run"</code> + <code>numberOfRuns: 3</code>/<code>5</code> (tránh mặc định <code>optimistic</code> của <code>@lhci/cli</code>!), triển khai bằng ngân sách bánh cóc <code>+10%</code> (<code>2.970 ms</code> / <code>231 KB</code>: chặn oan <code>0/17</code> PR sạch trong khi bắt đủ <code>3/3</code> thoái lui) rồi kéo chặt dần sau mỗi sprint tối ưu, xuất báo cáo qua <code>filesystem</code> + <code>actions/upload-artifact</code> riêng tư (<code>if: always()</code>, cấm <code>temporary-public-storage</code>), khoá <code>lighthouserc.json</code> bằng <code>CODEOWNERS</code>, và cấm gắn <code>paths:</code> thẳng lên workflow Required Status Check.</li>
</ul>
<p><strong>Ở công ty thật:</strong> Các đội web sản xuất coi hiệu năng frontend và backend là một đường ống duy nhất: backend trả header <code>Server-Timing</code> để DevTools nhìn rõ từng mảnh <code>TTFB</code>, hệ thống RUM tự thu bằng <code>web-vitals</code> gom lô đổ vào bảng <code>p75</code> tách phân khúc (báo động lỗi <code>Mobile + 4G</code> ngay trong ngày thay vì chờ 28 ngày <code>CrUX</code>), mỗi PR đều qua diff bundle <code>@next/bundle-analyzer</code> và Lighthouse CI đa lượt lấy trung vị trên các route trọng yếu với ngân sách bánh cóc khoá bởi <code>CODEOWNERS</code>, và mọi tính năng lớn đều được kiểm chứng kép trên cả CI phòng lab lẫn RUM thực địa.</p>
</div>

<h3>Mạch Chương 11 trong một cái nhìn</h3>
<p>Hãy hình dung ứng dụng web như quán phở giờ trưa nhìn từ bàn của thực khách chứ không chỉ từ trong bếp: dù bếp khoe múc nước dùng cực nhanh chỉ <code>70 ms</code> (<code>p95</code> backend), khách chỉ quan tâm bao lâu bát phở nóng đầu tiên mới đặt xuống bàn (<code>LCP</code> — đổ vỡ ngay nếu bếp nghẽn <code>4,4 giây</code> mới bưng ra), mỗi lần giơ tay xin thêm chanh nhân viên có phản hồi liền không (<code>INP</code> — đơ cứng nếu phục vụ ôm cuốn thực đơn 18.000 dòng), và bàn ăn có bị giật nảy khi món phụ mang ra muộn không (<code>CLS</code>) (<strong>11.1 Core Web Vitals</strong>); chạy thử lúc 6 giờ sáng quán vắng trên siêu xe (laptop dev) sẽ lệch tới <code>142,9&times;</code> so với giờ cao điểm đi xe máy kẹt đường (Slow-4G + <code>4&times;</code> CPU), nên ta ghép diễn tập có bóp mạng/CPU với phiếu góp ý thật của thực khách bỏ vào hộp gom lô (<code>web-vitals</code> RUM) phân loại theo khu bàn mà không cộng trung bình các phân vị nhóm (<strong>11.2 Phòng lab vs Thực địa &amp; RUM</strong>); tiếp theo ta cắt mỏng cuốn thực đơn khổng lồ khách phải đọc trước khi gọi món (<code>165,9 KB</code> JS tốn <code>186 ms</code> luồng chính so với ảnh WebP <code>0 ms</code>; cắt barrel bloat <code>-70,7%</code>), gom 4 lượt chạy bàn lẻ thành 1 mâm đầy đủ (BFF Aggregate + <code>Promise.allSettled</code>), và nấu chung một nồi lớn thay vì nấu lẻ 30 nồi y hệt khi cả đoàn khách cùng gọi một món (request coalescing có thẻ số bàn riêng tư) (<strong>11.3 Cái giá JS &amp; Thác request</strong>); cuối cùng ta đặt chiếc cân hành lý <code>0%</code> nhiễu (ngân sách byte) cùng bảng chấm trung vị 5 giám khảo Olympic (<code>median-run</code> Lighthouse CI) ngay cửa bếp kèm chốt bánh cóc và chìa khoá <code>CODEOWNERS</code> để không món mới nào âm thầm kéo chậm cả quán (<strong>11.4 Ngân sách &amp; Lighthouse CI</strong>) trước khi kiểm chứng trọn vòng ở <strong>11.5 Lab 11</strong>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1. Bài 11.1</span><span class="lz-t">Core Web Vitals</span><span class="lz-d">LCP (&lt;=2,5s, TTFB ăn 83%), INP thay FID 03/2024 (&lt;=200ms, phân trang 12,6&times;), CLS cửa sổ phiên lớn nhất (&lt;=0,1) và bẫy Mean vs p75.</span></div>
<div class="lz-step"><span class="lz-k">2. Bài 11.2</span><span class="lz-t">Lab vs Thực địa &amp; RUM</span><span class="lz-d">Ảo giác laptop 142,9&times; vs Applied Slow-4G + 4&times; CPU, TBT vs INP, CrUX 28 ngày, Cold vs Warm Median, RUM gom lô (21,0&times; RPS) và toán phân vị.</span></div>
<div class="lz-step"><span class="lz-k">3. Bài 11.3</span><span class="lz-t">Cái giá JS &amp; Thác API</span><span class="lz-d">165,9 KB JS (186ms V8) vs WebP (0ms), First Load JS (-70,7%) vs du -sh, Promise.all vs BFF (3,16&times; p95, 17,1&times; payload), coalescing 30,0&times; + userId.</span></div>
<div class="lz-step"><span class="lz-k">4. Bài 11.4</span><span class="lz-t">Ngân sách &amp; Lighthouse CI</span><span class="lz-d">Ngân sách byte 0% nhiễu vs TBT, median-run (3/3) vs mặc định optimistic, collect-&gt;assert-&gt;upload artifact riêng tư, bánh cóc +10%, CODEOWNERS &amp; bẫy paths:.</span></div>
<div class="lz-step"><span class="lz-k">5. Bài 11.5</span><span class="lz-t">Lab 11 &amp; Mốc dự án 11</span><span class="lz-d">Kết hợp CWV, RUM, tối ưu bundle/thác request và cổng chặn Lighthouse CI trên LabFlow kèm số đo trước–sau.</span></div>
<div class="lz-step"><span class="lz-k">6. Tiếp: Ch 12</span><span class="lz-t">Capacity Planning</span><span class="lz-d">Đổi số đo điểm gãy thành dung lượng mùa cao điểm, chi phí mỗi request, kiểm thử thoái lui CI và profiling liên tục ở Chương 12.</span></div>
</div>

<div class="callout warn">
<p><strong>Sự cố thật &amp; góc kẻ xấu — vì sao kỷ luật Chương 11 sống còn:</strong> Trên chính <strong>cuongthai.com</strong> (Cloudflare -&gt; nginx -&gt; Docker Compose trên một VPS 6 GB RAM với Next.js, Express/TypeScript, PostgreSQL/Prisma, Redis và Cloudflare R2), mọi bài Chương 11 đều gắn liền thực tế: việc nginx nuốt header <code>Cache-Control</code> của Next.js làm trượt cache biên Cloudflare (<code>DYNAMIC/MISS</code>) khiến <code>TTFB</code>/<code>LCP</code> người dùng thật xấu đi dù backend vẫn yên ả; dựng gói Next.js nặng trên VPS 6 GB từng gây OOM <code>exit 137</code> và phình cache build <code>7,6 GB</code> (buộc dời build về máy nhà 12 nhân / 31 GB, cùng lần đĩa tụt còn <code>1,8 GB</code> ngày <code>18/08/2026</code>); sự cố bản dựng cũ thiếu route <code>/api/v1/gifs</code> (<code>02/07/2026</code>) và nhầm Dockerfile Alpine/musl (<code>18/08/2026</code>, lỗi <code>502</code> ~7 phút) chứng minh giá trị của cửa kiểm tự động trước/sau deploy; sự cố rò dev/test ra R2 và email thật ngày <code>10/10/2026</code> nhắc nhở hộp cát dữ liệu đo; và trần <code>~100–125 s</code> lỗi <code>524</code> của Cloudflare buộc mọi BFF phải có timeout chặt. Ngoài công khai, <strong>HealthCare.gov (01/10/2013)</strong> sập ngay ngày mở màn vì quá tải và trang tải nặng nề; <strong>Discord (06/03/2023)</strong> viết tầng data services bằng Rust có request coalescing kéo <code>p99</code> đọc từ <code>40–125 ms</code> xuống <code>15 ms</code>; và <strong>Cloudflare (18/11/2025)</strong> gặp lỗi <code>5xx</code> diện rộng khi tệp feature Bot Management không có chốt cỡ phình gần gấp đôi vượt giới hạn 200 feature — minh chứng vì sao ngân sách kích thước và schema cần ở mọi tầng. <strong>Góc kẻ xấu / bảo mật:</strong> clickjacking ăn theo cú nhảy <code>CLS</code>, đầu độc hoặc DoS CSDL qua endpoint công khai <code>/api/rum</code> (chặn bằng <code>HTTP 400/413</code> + gom lô), lộ JWT/email trong URL thô của RUM, lộ khoá bí mật trong biến <code>NEXT_PUBLIC_</code> của client bundle, lộ chéo dữ liệu người dùng khi request coalescing thiếu <code>userId</code>, amplification DoS vào endpoint BFF, lộ ảnh chụp staging nội bộ qua <code>temporary-public-storage</code>, và sửa lén ngưỡng hoặc nối <code>|| true</code> vào CI khi thiếu <code>CODEOWNERS</code>.</p>
</div>

<h3>Bản đồ ôn theo từng câu hỏi</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">Câu 1</span><div class="lz-nbody"><div class="lz-ntitle">4 mảnh LCP, TTFB backend ăn 83% LCP, Cache-Control biên &amp; chấm p75 vs Mean</div><div class="lz-nsub">Sai câu này? Xem lại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-1-cwv">Bài 11.1</a> (Demo 1 &amp; 4: N+1 <code>TTFB=4.402 / 5.286 ms</code> <code>83%</code> -&gt; Index+JOIN <code>315,7&times;</code> <code>LCP=637 ms</code>; <code>68%</code> hit <code>Mean=2.091 ms</code> vs <code>p75=3.174 ms [FAIL]</code> -&gt; <code>92%</code> hit <code>1.510 ms [PASS]</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">Câu 2</span><div class="lz-nbody"><div class="lz-ntitle">INP thay FID (03/2024), 3 chặng INP, phân trang backend &amp; CLS Session Window lớn nhất</div><div class="lz-nsub">Sai câu này? Xem lại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-1-cwv">Bài 11.1</a> (Demo 2 &amp; 3: API <code>4.178,5 KB</code> <code>FID cũ=4,2 ms</code> vs <code>INP mới=280,4 ms</code> -&gt; <code>limit=20</code> giảm <code>12,6&times;</code> còn <code>22,3 ms</code>; <code>CLS</code> không đơn vị lấy cửa sổ lớn nhất <code>W1=0,3136 [POOR]</code> không cộng <code>W1+W2</code> -&gt; giữ khung <code>0,0000 [GOOD]</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">Câu 3</span><div class="lz-nbody"><div class="lz-ntitle">Lab vs Thực địa, ảo giác laptop 142,9&times;, TBT vs INP, CrUX 28 ngày &amp; Cold vs Warm Median</div><div class="lz-nsub">Sai câu này? Xem lại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-2-lab-field">Bài 11.2</a> (Demo 1 &amp; 4: <code>21 ms</code> laptop vs <code>3.047 ms</code> Applied Slow-4G + <code>4&times;</code> CPU -&gt; sửa nhanh <code>3,54&times;</code> còn <code>860 ms</code>; <code>Spread 3,03&times;</code>, tách Cold <code>338,9 ms</code> khỏi Warm Median <code>124,7 ms</code>, cấm lấy Min <code>123,2 ms</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">Câu 4</span><div class="lz-nbody"><div class="lz-ntitle">Ống thu RUM web-vitals + sendBeacon, gom lô/PII/400/413 &amp; bẫy trung bình p75 phân khúc</div><div class="lz-nsub">Sai câu này? Xem lại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-2-lab-field">Bài 11.2</a> (Demo 2 &amp; 3: <code>HTTP 400/413</code>, <code>/rooms/:id</code>, gom lô 50 + <code>204</code> = giảm <code>50&times;</code> commit / tăng <code>21,0&times;</code> RPS; Server <code>p95=70,3 ms</code> che giấu Mobile+4G MISS <code>4.049 ms</code>; trung bình các <code>p75</code> lệch <code>-668 ms</code> / <code>+741 ms</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">Câu 5</span><div class="lz-nbody"><div class="lz-ntitle">Giá V8 của 165,9 KB JS vs WebP, First Load JS Next.js vs du -sh, barrel bloat &amp; NEXT_PUBLIC_</div><div class="lz-nsub">Sai câu này? Xem lại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-3-bundle">Bài 11.3</a> (Demo 1 &amp; 2: JS <code>186,0 ms</code> CPU <code>4&times;</code> vs WebP <code>0,0 ms</code> -&gt; tách giảm <code>10,25&times;</code> MainThread / <code>9,05&times;</code> Tổng 4G; <code>Shared</code> <code>178,8 -&gt; 60,5 KB gz</code>, <code>/rooms</code> <code>255,8 -&gt; 75,0 KB gz</code> <code>-70,7%</code>; chunk lazy vẫn nằm trên đĩa).</div></div></div>
<div class="lz-node"><span class="lz-badge">Câu 6</span><div class="lz-nbody"><div class="lz-ntitle">Thác API vs Promise.all vs BFF Aggregate &amp; in-flight coalescing có cách ly userId</div><div class="lz-nsub">Sai câu này? Xem lại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-3-bundle">Bài 11.3</a> (Demo 3 &amp; 4: <code>Promise.all</code> nhanh <code>1,97&times;</code> <code>p95</code> vẫn <code>400</code> HTTP vs BFF nhanh <code>3,16&times;</code> <code>p95</code>, giảm <code>4&times;</code> HTTP, nhỏ <code>17,1&times;</code> payload; <code>Promise.allSettled</code> + timeout; coalescing giảm <code>30,0&times;</code> DB / nhanh <code>4,44&times;</code> <code>p95</code> + tách <code>userId</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">Câu 7</span><div class="lz-nbody"><div class="lz-ntitle">Ngân sách byte 0% nhiễu vs TBT nhiễu, bẫy điểm tổng &amp; mặc định optimistic vs median-run</div><div class="lz-nsub">Sai câu này? Xem lại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-4-lighthouse-ci">Bài 11.4</a> (Demo 1 &amp; 2: <code>jsGzipKB</code> <code>spread=0,0 KB</code> vs <code>TBT</code> <code>spread=107 ms</code>; <code>resource-summary:*:size</code>; mặc định <code>optimistic</code> của <code>@lhci/cli</code> gây <code>FALSE PASS</code> ở PR B vs <code>pessimistic</code> gây <code>FALSE FAIL</code> ở PR A vs <code>median</code> <code>3/3</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">Câu 8</span><div class="lz-nbody"><div class="lz-ntitle">Artifact riêng tư lhci autorun, bánh cóc +10%, CODEOWNERS &amp; bẫy paths: trên Required Check</div><div class="lz-nsub">Sai câu này? Xem lại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-4-lighthouse-ci">Bài 11.4</a> (Demo 3 &amp; 4: PR #208 bị bắt ở <code>/rooms</code> <code>exit 1 -&gt; 0</code>; bánh cóc <code>+10%</code> <code>0/17</code> chặn oan vs Siết chặt Ngày 1 <code>16/17</code>; <code>CODEOWNERS</code> chặn PR #412; tránh <code>temporary-public-storage</code>, <code>|| true</code> và <code>paths:</code> trên Required Check).</div></div></div>
</div>

<div class="pitfall co-tieu-de">
<p><strong>Bẫy — Tin rằng trung bình xanh, p95 backend xanh hay điểm laptop xanh đồng nghĩa người dùng thấy trang nhanh.</strong> Năm ảo giác thị giác liên tục đánh lừa các đội ở Chương 11: (1) tin <code>Mean LCP = 2.091 ms</code> trong khi Google đánh trượt ở <code>p75 = 3.174 ms</code>, hoặc lấy trung bình cộng các <code>p75</code> phân khúc (lệch tới <code>-668 ms</code> ở BEFORE và <code>+741 ms</code> ở AFTER!); (2) tin <code>FID cũ = 4,2 ms</code> khi payload API <code>4,18 MB</code> không phân trang đẩy <code>INP</code> lên <code>280,4 ms</code>; (3) tin Lighthouse chạy trên laptop không bóp (<code>LCP = 21 ms</code>) khi Applied Slow-4G + <code>4&times;</code> CPU tụt xuống <code>3.047 ms</code> (chậm <code>142,9&times;</code>!), hoặc tưởng bản sửa hôm nay làm <code>CrUX</code> 28 ngày xanh ngay ngày mai; (4) tin Grafana backend xanh (<code>Server p95 = 70,3 ms</code>) trong khi <code>Mobile + 4G + MISS</code> kẹt ở <code>4.049 ms [POOR]</code>; và (5) nhìn <code>du -sh .next/static/chunks</code> (gồm cả chunk lazy trên đĩa) thay vì <code>First Load JS</code> (<code>Shared + Route</code>).</p>
</div>

<div class="pitfall co-tieu-de">
<p><strong>Bẫy — Các "đường tắt" frontend/CI âm thầm làm lộ dữ liệu, lọt thoái lui hoặc treo nút merge.</strong> Sáu đường tắt nguy hiểm phản tác dụng nặng trên production: (1) đặt khoá admin trong <code>NEXT_PUBLIC_</code>, lưu URL thô chứa JWT/email vào <code>/api/rum</code>, trộn dữ liệu công khai với riêng tư trong BFF cache trên CDN, hoặc quên đưa <code>userId</code> vào khoá request coalescing riêng tư (lộ chéo dữ liệu người dùng!); (2) ghi đồng bộ từng beacon RUM vào PostgreSQL mà không kiểm <code>HTTP 400/413</code> (để chính RUM hoặc bot đánh sập DB); (3) dùng <code>Promise.all</code> không có <code>Promise.allSettled</code> + <code>AbortSignal.timeout</code> trong BFF (một widget phụ chậm làm chết cả trang hoặc dính lỗi <code>524</code> Cloudflare); (4) bỏ trống <code>aggregationMethod</code> của <code>@lhci/cli</code> để dính mặc định <code>"optimistic"</code> (<code>FALSE PASS</code> cho PR thoái lui) hoặc chỉ chặn bằng điểm tổng <code>categories:performance &gt;= 0,90</code>; (5) áp ngưỡng Siết chặt Ngày 1 lên app cũ (chặn oan <code>16/17</code> PR lành mạnh!) hay nối <code>|| true</code> / thả rông <code>lighthouserc.json</code> không có <code>CODEOWNERS</code>; và (6) đẩy báo cáo staging lên <code>temporary-public-storage</code> (lộ link công khai) hoặc gắn <code>paths:</code> thẳng vào workflow Required Status Check của GitHub Actions (treo PR backend ở <code>Expected</code> vĩnh viễn).</p>
</div>

<h3>Học tiếp đi đâu</h3>
<p>Đạt từ 7/8 trở lên nghĩa là bạn đã nối thông được độ trễ backend, số liệu trình duyệt thực địa, ngân sách JavaScript/API và cổng chặn Lighthouse CI thành một kỷ luật hoàn chỉnh — hãy chắc chắn bạn đã hoàn thành <a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-5-lab">11.5 — Lab 11 &amp; Mốc dự án 11</a>, rồi bước sang Chương 12: <a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-1-uoc-luong">12.1 — Từ số đo tới dung lượng: khoảng trống, hệ số cao điểm, tăng trưởng</a>. Đang chuẩn bị phỏng vấn frontend, full-stack hay backend? Ghép chương này cùng <a href="/roadmap/frontend">Lộ trình Frontend</a>, <a href="/roadmap/fullstack">Lộ trình Fullstack</a> và <a href="/roadmap/backend">Lộ trình Backend</a>. Nếu dưới 6/8, hãy đọc kỹ giải thích từng câu sai, mở đúng bài trong bản đồ ôn ở trên rồi làm lại.</p>
<p><strong>Các bài nền liên khoá nối liền với Chương 11:</strong></p>
<ul>
<li><strong>Next.js &amp; React — đường render, bundle, ảnh, font &amp; streaming:</strong> <a href="/courses/nextjs/learn?lessonSlug=nextjs-10-4-streaming-suspense">Next.js 10.4</a>, <a href="/courses/nextjs/learn?lessonSlug=nextjs-17-5-core-web-vitals">Next.js 17.5</a>, <a href="/courses/nextjs/learn?lessonSlug=nextjs-18-1-do-truoc">Next.js 18.1</a>, <a href="/courses/nextjs/learn?lessonSlug=nextjs-18-2-next-image">Next.js 18.2</a>, <a href="/courses/nextjs/learn?lessonSlug=nextjs-18-3-it-javascript">Next.js 18.3</a>, <a href="/courses/nextjs/learn?lessonSlug=nextjs-18-4-fonts-assets">Next.js 18.4</a>, <a href="/courses/nextjs/learn?lessonSlug=nextjs-18-5-do-trung-thuc">Next.js 18.5</a>, <a href="/courses/react/learn?lessonSlug=rx-8-3-lazy">React 8.3</a>, <a href="/courses/react/learn?lessonSlug=rx-14-3-build-deploy">React 14.3</a>, <a href="/courses/web-foundations/learn?lessonSlug=wf-14-4-performance">Nền tảng Web 14.4</a> và <a href="/courses/interview-prep/learn?lessonSlug=pv-6-3-trinh-duyet">Phỏng vấn IT 6.3</a>.</li>
<li><strong>Phân vị, header CDN, bảo mật &amp; cổng chất lượng GitHub Actions:</strong> <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-2-trung-binh-noi-doi">Observability 4.2</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-3-histogram">Observability 4.3</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-12-4-cdn-tep-tinh">Deploy VPS 12.4</a>, <a href="/courses/web-security">Web Security</a>, <a href="/courses/github-actions/learn?lessonSlug=ga-2-4-buoc-ma-thoat">GitHub Actions 2.4</a>, <a href="/courses/github-actions/learn?lessonSlug=ga-5-4-artifact">GitHub Actions 5.4</a>, <a href="/courses/github-actions/learn?lessonSlug=ga-7-3-phuong-sai">GitHub Actions 7.3</a>, <a href="/courses/github-actions/learn?lessonSlug=ga-8-2-flake">GitHub Actions 8.2</a> và <a href="/courses/github-actions/learn?lessonSlug=ga-14-1-cong-chat-luong">GitHub Actions 14.1</a>.</li>
<li><strong>Hướng học chuyên sâu sẽ học kỹ ở khoá tiếp theo:</strong> sửa CWV chuyên sâu theo góc nhìn SEO, khai thác Search Console/CrUX và kiểm tra SEO tự động trong CI (<a href="/courses/seo-analytics">/courses/seo-analytics</a>, Chương 4 &amp; Chương 10).</li>
</ul>

<a class="link-card" href="https://web.dev/articles/vitals" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">web.dev — Web Vitals (LCP, INP, CLS)</span><span class="lc-sub">Tài liệu chính thức của Google về ngưỡng Core Web Vitals ở p75, mốc INP thay FID tháng 03/2024, cửa sổ CrUX 28 ngày và thư viện web-vitals.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — Tài liệu chuẩn HTTP</span><span class="lc-sub">Tài liệu chuẩn về Cache-Control, Server-Timing, Timing-Allow-Origin, gợi ý preload và các mã trạng thái HTTP dùng xuyên suốt tối ưu trình duyệt và BFF.</span></span>
</a>
<a class="link-card" href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Discord Engineering — Cách Discord lưu hàng nghìn tỷ tin nhắn</span><span class="lc-sub">Nghiên cứu thực tế về tầng data services bằng Rust dùng request coalescing kéo p99 đọc từ 40–125 ms xuống còn 15 ms.</span></span>
</a>
<a class="link-card" href="https://sre.google/workbook/alerting-on-slos/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google SRE Workbook — Cảnh báo theo SLO</span><span class="lc-sub">Khung thực hành chuyển mục tiêu trải nghiệm người dùng thành ngân sách đo được, kiểm tra nhiều cửa sổ và cảnh báo có hành động cụ thể.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog — Báo cáo sự cố 18/11/2025</span><span class="lc-sub">Postmortem thực tế cho thấy vì sao ngân sách kích thước và schema tự động giúp chặn phình dữ liệu âm thầm trước khi vượt trần cứng trên production.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 1200,
        "questions": [
          {
            "question": "(Numbers from Lesson 11.1 Demos 1 & 4 on macOS arm64, Node v26.8.1, SQLite 120,000 rows, closed model c=24, single run; cuongthai.com nginx Cache-Control incident.)\nYou audit the LabFlow room-booking page across backend fixes and 200 real-user RUM beacons:\n- Demo 1 (4G assumptions: +160 ms origin RTT / +40 ms edge cache, 180 KB hero @ 10 Mbps = 224 ms):\n  1. BEFORE (N+1 no index + JS-discovered hero): Local TTFB p75=4,242.4 ms, Est 4G TTFB p75=4,402 ms, Est LCP p75=5,286 ms (TTFB=83% of LCP!) [POOR].\n  2. AFTER (Composite index + LEFT JOIN GROUP BY + preload): Local TTFB p75=13.4 ms (315.7x faster!), Est 4G TTFB p75=173 ms, Est LCP p75=637 ms (TTFB=27%) [GOOD].\n  3. BEST (Index + TTL/Edge cache): Local TTFB p75=11.9 ms (356.5x faster!), Est 4G TTFB p75=52 ms, Est LCP p75=516 ms (TTFB=10%) [GOOD].\n- Demo 4 (n=200 RUM beacons):\n  BEFORE (68% edge cache hit): Mean LCP=2,091 ms, p75 LCP=3,174 ms [FAIL], p75 INP=120 ms [GOOD], p75 CLS=0.024 [GOOD].\n  AFTER (92% edge cache hit): Mean LCP=1,492 ms, p75 LCP=1,510 ms [GOOD], p75 INP=100 ms [GOOD], p75 CLS=0.025 [GOOD].\nA teammate sees Mean LCP=2,091 ms (<= 2,500 ms) in Demo 4 BEFORE, concludes Core Web Vitals already PASS, and tells the frontend developer to shrink the 180 KB hero image to 40 KB to fix Demo 1 BEFORE instead of touching PostgreSQL or nginx Cache-Control.\nWhich diagnosis and priority order are completely accurate?|||(Số đo từ Bài 11.1 Demo 1 & 4 trên macOS arm64, Node v26.8.1, SQLite 120.000 dòng, mô hình đóng c=24, một lần chạy; sự cố nginx nuốt Cache-Control của cuongthai.com.)\nBạn kiểm tra trang đặt phòng LabFlow qua các bước sửa backend và 200 beacon RUM người dùng thật:\n- Demo 1 (giả định mạng 4G: +160 ms RTT origin / +40 ms cache biên, ảnh hero 180 KB @ 10 Mbps = 224 ms):\n  1. BEFORE (N+1 không index + ảnh hero tải sau JS): Local TTFB p75=4.242,4 ms, Est 4G TTFB p75=4.402 ms, Est LCP p75=5.286 ms (TTFB chiếm 83% LCP!) [POOR].\n  2. AFTER (Composite index + LEFT JOIN GROUP BY + preload): Local TTFB p75=13,4 ms (nhanh 315,7×!), Est 4G TTFB p75=173 ms, Est LCP p75=637 ms (TTFB=27%) [GOOD].\n  3. BEST (Index + cache TTL/biên): Local TTFB p75=11,9 ms (nhanh 356,5×!), Est 4G TTFB p75=52 ms, Est LCP p75=516 ms (TTFB=10%) [GOOD].\n- Demo 4 (n=200 beacon RUM):\n  BEFORE (tỉ lệ trúng cache biên 68%): Mean LCP=2.091 ms, p75 LCP=3.174 ms [FAIL], p75 INP=120 ms [GOOD], p75 CLS=0,024 [GOOD].\n  AFTER (tỉ lệ trúng cache biên 92%): Mean LCP=1.492 ms, p75 LCP=1.510 ms [GOOD], p75 INP=100 ms [GOOD], p75 CLS=0,025 [GOOD].\nĐồng đội nhìn Mean LCP=2.091 ms (<= 2.500 ms) ở Demo 4 BEFORE liền kết luận Core Web Vitals đã ĐẠT, rồi bảo lập trình viên frontend nén ảnh hero từ 180 KB xuống 40 KB để cứu Demo 1 BEFORE thay vì đụng vào PostgreSQL hay header Cache-Control ở nginx.\nChẩn đoán và thứ tự ưu tiên nào hoàn toàn CHÍNH XÁC?",
            "options": [
              "Google evaluates Core Web Vitals by the arithmetic mean across real-user views, so Mean LCP=2,091 ms already passes; and shrinking the 180 KB hero image to 40 KB is priority #1 in Demo 1 BEFORE because browsers measure document TTFB and hero LCP on separate timelines.|||Google chấm Core Web Vitals theo trung bình cộng mọi lượt xem thực địa nên Mean LCP=2.091 ms đã đạt chuẩn; và nén ảnh hero 180 KB xuống 40 KB là ưu tiên số 1 ở Demo 1 BEFORE vì trình duyệt đo TTFB tài liệu và LCP ảnh trên hai mốc thời gian riêng biệt.",
              "TTFB is the first slice of LCP (4,402 ms = 83% in Demo 1 BEFORE, so shrinking a 224 ms image cannot get under 2,500 ms); fix backend N+1/index (315.7x TTFB -> LCP 637 ms) and restore edge Cache-Control; and Google grades all 3 CWVs at p75 (3,174 ms = FAIL despite Mean 2,091 ms).|||TTFB là lát cắt đầu của LCP (4.402 ms = 83% ở Demo 1 BEFORE nên nén ảnh 224 ms không kéo được dưới 2.500 ms); sửa N+1/index backend (TTFB giảm 315,7× -> LCP 637 ms) và khôi phục Cache-Control biên; còn Google chấm cả 3 chỉ số CWV ở p75 (3.174 ms = FAIL dù Mean 2.091 ms).",
              "Demo 4 BEFORE passes overall Core Web Vitals because two of the three metrics (p75 INP=120 ms and p75 CLS=0.024) meet Good thresholds; keep PostgreSQL N+1 untouched and rely on <link rel=\"preload\"> for the hero image to pull Est 4G TTFB p75 from 4,402 ms down to 52 ms.|||Demo 4 BEFORE vẫn đậu tổng thể Core Web Vitals vì hai trên ba chỉ số (p75 INP=120 ms và p75 CLS=0,024) đạt ngưỡng Good; giữ nguyên truy vấn N+1 trên PostgreSQL và thêm <link rel=\"preload\"> cho ảnh hero là đủ kéo Est 4G TTFB p75 từ 4.402 ms xuống còn 52 ms.",
              "TTFB only applies to JSON API calls and never delays HTML document LCP; setting a 1-year browser Cache-Control on the unindexed N+1 HTML route fixes cold first-time visitors immediately without adding a composite index, rewriting the JOIN, or checking cf-cache-status.|||TTFB chỉ áp dụng cho lời gọi JSON API chứ không làm trễ LCP của tài liệu HTML; đặt Cache-Control 1 năm phía trình duyệt lên route HTML N+1 chưa có index là đủ cứu ngay khách vào lần đầu mà không cần tạo composite index, viết lại JOIN hay kiểm tra cf-cache-status."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right (Lesson 11.1 Demos 1 & 4, Sections 1, 2 & 5): (1) LCP breaks into four sequential sub-parts: TTFB + Resource Load Delay + Resource Load Duration + Element Render Delay. When backend N+1 without an index pushes Est 4G TTFB p75 to 4,402 ms (83% of the 5,286 ms LCP), the entire 2,500 ms Good LCP budget is already blown before the browser receives byte 1 of HTML — even shrinking the 180 KB hero image (224 ms download) to 0 bytes would still leave LCP above 4,400 ms! Fixing N+1 + composite index + preload cut Local TTFB p75 315.7x (4,242.4 -> 13.4 ms) and Est LCP p75 to 637 ms [GOOD], and adding edge/TTL caching dropped Est 4G TTFB to 52 ms (LCP 516 ms); (2) On cuongthai.com, nginx silently stripping Next.js Cache-Control caused Cloudflare edge misses (cf-cache-status: DYNAMIC/MISS), creating the exact bimodal hit/miss distribution seen in Demo 4 BEFORE (68% hit -> Mean LCP=2,091 ms looked safe, yet p75 LCP=3,174 ms FAILED!); (3) Google assesses Core Web Vitals at the 75th percentile (p75) — NOT the mean — and ALL THREE metrics (LCP <= 2.5 s, INP <= 200 ms, CLS <= 0.1) must reach GOOD at p75 to pass. C is the most tempting trap: thinking passing 2/3 metrics suffices or thinking <link rel=\"preload\"> can shorten server-side TTFB (preload only eliminates Resource Load Delay AFTER HTML arrives).|||B đúng (Bài 11.1 Demo 1 & 4, Mục 1, 2 & 5): (1) LCP gồm 4 mảnh nối tiếp nhau: TTFB + Resource Load Delay + Resource Load Duration + Element Render Delay. Khi truy vấn N+1 thiếu index đẩy Est 4G TTFB p75 lên 4.402 ms (chiếm 83% trong tổng 5.286 ms LCP), toàn bộ ngân sách 2.500 ms của mức GOOD đã cháy sạch trước khi trình duyệt nhận byte HTML đầu tiên — kể cả nén ảnh hero 180 KB (tốn 224 ms tải) xuống 0 byte thì LCP vẫn vượt 4.400 ms! Sửa N+1 + composite index + preload giảm Local TTFB p75 tới 315,7× (4.242,4 -> 13,4 ms) kéo Est LCP p75 về 637 ms [GOOD], và thêm cache biên/TTL hạ tiếp Est 4G TTFB còn 52 ms (LCP 516 ms); (2) Trên cuongthai.com, việc nginx nuốt mất header Cache-Control của Next.js làm trượt cache biên Cloudflare (cf-cache-status: DYNAMIC/MISS), tạo đúng phân phối hai đỉnh HIT/MISS như Demo 4 BEFORE (68% hit -> Mean LCP=2.091 ms trông rất đẹp nhưng p75 LCP=3.174 ms TRƯỢT thẳng!); (3) Google chấm Core Web Vitals ở phân vị p75 — KHÔNG chấm trung bình — và CẢ BA chỉ số (LCP <= 2,5 s, INP <= 200 ms, CLS <= 0,1) phải cùng đạt GOOD ở p75 mới đậu. C là bẫy hấp dẫn nhất: tưởng đạt 2/3 chỉ số là đủ hoặc tưởng <link rel=\"preload\"> rút ngắn được TTFB phía máy chủ (preload chỉ cắt Resource Load Delay SAU khi HTML đã về tới trình duyệt)."
          },
          {
            "question": "(Numbers from Lesson 11.1 Demos 2 & 3 on macOS arm64, Node v26.8.1, single run; official CWV thresholds from web.dev/articles/vitals.)\nYou inspect two browser UX regressions on LabFlow:\n- Demo 2 (INP vs old FID across 4 user interactions on /rooms):\n  BEFORE (unpaginated API returning 4,178.5 KB / 18,000 rooms + un-deferred 3rd-party script):\n    1. Focus search box: InputDelay=4.2 ms, Processing=0.1 ms, Present(est)=17.2 ms -> Total=21.5 ms.\n    2. Click filter 'Block-1': InputDelay=35.1 ms, Processing=23.9 ms, Present(est)=166.7 ms -> Total=225.7 ms.\n    3. Click 'Available only': InputDelay=91.2 ms, Processing=22.5 ms, Present(est)=166.7 ms -> Total=280.4 ms.\n    => Old FID=4.2 ms [GOOD] | New INP=280.4 ms [NEEDS_IMPR].\n  AFTER (backend pagination limit=20 -> 4.5 KB + 3rd-party deferred):\n    Worst interaction ('Available only'): InputDelay=5.1 ms, Processing=0.0 ms, Present(est)=17.2 ms -> New INP=22.3 ms [GOOD] (12.6x faster!).\n- Demo 3 (CLS on 390x844 mobile viewport):\n  BEFORE: 650 ms unsized R2 hero image (220px, Impact=0.877, Distance=0.261 -> 0.2285) + 1,150 ms late /api/banner (72px -> 0.0760) + 1,450 ms font swap (18px -> 0.0090) -> W1[650-1450ms]=0.3136; 3,200 ms footer promo -> W2[3200-3200ms]=0.0089 => Final CLS=0.3136 [POOR].\n  AFTER (reserved aspect-ratio + 72px banner skeleton + matched font metrics): W1=0.0000 => Final CLS=0.0000 [GOOD].\nA teammate argues: 'Old FID was 4.2 ms so the page was already responsive, INP only measures input delay like FID anyway, backend pagination cannot affect browser INP, and CLS sums every shift across the entire page visit (0.3136 + 0.0089 = 0.3225).'\nWhich technical explanation is completely accurate?|||(Số đo từ Bài 11.1 Demo 2 & 3 trên macOS arm64, Node v26.8.1, một lần chạy; ngưỡng CWV chính thức từ web.dev/articles/vitals.)\nBạn kiểm tra hai lỗi trải nghiệm trình duyệt trên LabFlow:\n- Demo 2 (INP so với FID cũ qua 4 tương tác người dùng trên /rooms):\n  BEFORE (API không phân trang trả 4.178,5 KB / 18.000 phòng + script bên thứ ba chưa hoãn):\n    1. Bấm ô tìm kiếm: InputDelay=4,2 ms, Processing=0,1 ms, Present(est)=17,2 ms -> Tổng=21,5 ms.\n    2. Bấm lọc 'Block-1': InputDelay=35,1 ms, Processing=23,9 ms, Present(est)=166,7 ms -> Tổng=225,7 ms.\n    3. Bấm 'Available only': InputDelay=91,2 ms, Processing=22,5 ms, Present(est)=166,7 ms -> Tổng=280,4 ms.\n    => FID cũ=4,2 ms [GOOD] | INP mới=280,4 ms [NEEDS_IMPR].\n  AFTER (backend phân trang limit=20 -> 4,5 KB + hoãn script bên thứ ba):\n    Tương tác tệ nhất ('Available only'): InputDelay=5,1 ms, Processing=0,0 ms, Present(est)=17,2 ms -> INP mới=22,3 ms [GOOD] (nhanh 12,6×!).\n- Demo 3 (CLS trên màn hình di động 390×844):\n  BEFORE: 650 ms ảnh hero R2 thiếu kích thước (220px, Impact=0,877, Distance=0,261 -> 0,2285) + 1.150 ms /api/banner chèn trễ (72px -> 0,0760) + 1.450 ms đổi font (18px -> 0,0090) -> W1[650-1450ms]=0,3136; 3.200 ms promo chân trang -> W2[3200-3200ms]=0,0089 => CLS cuối=0,3136 [POOR].\n  AFTER (đặt sẵn aspect-ratio + khung skeleton 72px + khớp kích thước font): W1=0,0000 => CLS cuối=0,0000 [GOOD].\nĐồng đội tranh luận: 'FID cũ chỉ 4,2 ms nên trang vốn đã mượt, INP cũng chỉ đo mỗi input delay như FID thôi, backend phân trang không liên quan gì tới INP trình duyệt, và CLS cộng dồn mọi cú giật suốt phiên (0,3136 + 0,0089 = 0,3225).'\nGiải thích kỹ thuật nào hoàn toàn CHÍNH XÁC?",
            "options": [
              "INP replaced FID in 03/2024 but still measures only the first click's Input Delay while ignoring DOM paint; backend pagination only trims network bandwidth without reducing main-thread presentation cost; and CLS is measured in milliseconds with Good <= 100 ms and Poor > 250 ms.|||INP thay FID từ 03/2024 nhưng vẫn chỉ đo Input Delay của cú bấm đầu tiên và bỏ qua bước vẽ DOM; phân trang backend chỉ tiết kiệm băng thông mạng chứ không giảm chi phí dựng khung hình luồng chính; và CLS tính bằng mili-giây với Good <= 100 ms, Poor > 250 ms.",
              "Old FID=4.2 ms proved UI responsiveness because interactions 2 and 3 happened after load; CLS sums every layout shift across the full visit without session windows (0.3136 + 0.0089 = 0.3225); and adding loading=\"lazy\" to an unsized R2 hero image prevents its 0.2285 shift cleanly.|||FID cũ=4,2 ms chứng minh UI mượt vì cú bấm 2 và 3 diễn ra sau khi tải trang; CLS cộng dồn mọi cú giật suốt phiên không có session window (0,3136 + 0,0089 = 0,3225); và gắn loading=\"lazy\" lên ảnh hero R2 thiếu kích thước sẽ triệt gọn cú giật 0,2285.",
              "INP tracks only Processing Duration (22.5 ms in Demo 2 BEFORE, already GOOD <= 200 ms) and excludes Presentation Delay; CLS multiplies viewport width by shift pixels; and preventing /api/banner shifts requires blocking initial HTML rendering until every banner API responds.|||INP chỉ theo dõi mỗi Processing Duration (22,5 ms ở Demo 2 BEFORE vốn đã đạt GOOD <= 200 ms) và bỏ qua Presentation Delay; CLS lấy chiều rộng viewport nhân số pixel dịch chuyển; và tránh giật do /api/banner đòi hỏi chặn dựng HTML tới khi mọi API banner trả về.",
              "INP replaced FID in 03/2024 and tracks ALL interactions across all 3 phases (Input + Processing + Presentation, Good <= 200 ms), so paginating 4.18 MB -> 4.5 KB cut INP 12.6x to 22.3 ms; and unitless CLS (Good <= 0.1) takes the MAX Session Window (W1=0.3136, not W1+W2), fixed by reserving boxes.|||INP thay FID từ 03/2024 và đo MỌI tương tác qua cả 3 chặng (Input + Processing + Presentation, Good <= 200 ms), nên phân trang 4,18 MB -> 4,5 KB giảm INP 12,6× còn 22,3 ms; và CLS không đơn vị (Good <= 0,1) lấy Session Window LỚN NHẤT (W1=0,3136, không cộng W1+W2), sửa bằng giữ sẵn khung."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right (Lesson 11.1 Demos 2 & 3, Sections 1, 3, 4 & 6): (1) Since 03/2024, Google replaced FID (First Input Delay) with INP (Interaction to Next Paint). FID lied in Demo 2 BEFORE (4.2 ms [GOOD]) because it only measured the Input Delay of the VERY FIRST interaction while the page was idle — ignoring both later interactions AND the Processing + Presentation phases! INP measures Input Delay + Processing Duration + Presentation Delay across the full page life (worst interaction, or ~p98 for heavy pages; Good <= 200 ms, Needs Improvement 200–500 ms, Poor > 500 ms). Returning 18,000 unpaginated rooms (4,178.5 KB) forced heavy client parsing/DOM rendering (Presentation Delay = 166.7 ms -> INP = 280.4 ms [NEEDS_IMPR]), whereas backend pagination (limit=20, 4.5 KB) + deferring 3rd-party scripts cut INP 12.6x to 22.3 ms [GOOD]; (2) CLS (Cumulative Layout Shift) is a unitless score (Good <= 0.1, Needs Improvement 0.1–0.25, Poor > 0.25) where each unexpected shift = impact fraction x distance fraction, grouped into Session Windows (gap <= 1s, max duration 5s) and scored by the MAXIMUM window — so Demo 3 scored W1=0.3136 [POOR] (NOT W1 + W2 = 0.3225!). Reserving width/height or aspect-ratio on R2 hero images, reserving a 72px skeleton slot for late API banners, and matching webfont fallback metrics dropped CLS to 0.0000 [GOOD] and removes the UX/security risk of users accidentally tapping the wrong button (or clickjacking overlays). B is the most tempting trap: adding W1 + W2 across disconnected session windows and wrongly applying loading=\"lazy\" to the LCP hero image (which hurts LCP!).|||D đúng (Bài 11.1 Demo 2 & 3, Mục 1, 3, 4 & 6): (1) Từ 03/2024, Google thay FID (First Input Delay) bằng INP (Interaction to Next Paint). FID đã nói dối ở Demo 2 BEFORE (4,2 ms [GOOD]) vì chỉ đo Input Delay của đúng tương tác ĐẦU TIÊN khi trang còn rảnh — bỏ qua mọi cú bấm sau lẫn hai chặng Processing và Presentation! INP đo đủ Input Delay + Processing Duration + Presentation Delay suốt vòng đời trang (lấy tương tác tệ nhất, hoặc ~p98 khi có nhiều tương tác; Good <= 200 ms, Needs Improvement 200–500 ms, Poor > 500 ms). API trả 18.000 phòng không phân trang (4.178,5 KB) ép trình duyệt xử lý và dựng DOM nặng (Presentation Delay = 166,7 ms -> INP = 280,4 ms [NEEDS_IMPR]), trong khi phân trang backend (limit=20, 4,5 KB) + hoãn script bên thứ ba kéo INP giảm 12,6× về 22,3 ms [GOOD]; (2) CLS (Cumulative Layout Shift) là chỉ số không đơn vị (Good <= 0,1, Needs Improvement 0,1–0,25, Poor > 0,25) với mỗi cú giật = impact fraction × distance fraction, gom thành Session Window (khoảng nghỉ <= 1s, dài tối đa 5s) rồi lấy cửa sổ LỚN NHẤT — nên Demo 3 chấm W1=0,3136 [POOR] (KHÔNG cộng W1 + W2 = 0,3225!). Đặt sẵn width/height hoặc aspect-ratio cho ảnh hero R2, chừa khung skeleton 72px cho banner API và khớp kích thước font kéo CLS về 0,0000 [GOOD], đồng thời tránh rủi ro bấm nhầm nút / clickjacking. B là bẫy hấp dẫn nhất: cộng dồn hai session window rời nhau (W1 + W2) và gắn nhầm loading=\"lazy\" lên ảnh hero LCP (làm hại LCP!)."
          },
          {
            "question": "(Numbers from Lesson 11.2 Demos 1 & 4 on macOS arm64, Node v26.8.1, single run; official Lighthouse/CrUX rules from web.dev/articles/vitals.)\nYour team runs synthetic lab checks before deploying LabFlow:\n- Demo 1 (same BEFORE assets: HTML 18 KB, CSS 38 KB, JS 260 KB, Hero 210 KB after JS; vs AFTER: HTML 16 KB, CSS 12 KB, JS 72 KB, Hero 78 KB preloaded):\n  1. BEFORE on Dev Laptop (0 ms RTT, 1x CPU): TTFB=0.8 ms, JS CPU=16.7 ms, TBT=0.0 ms, LCP=21 ms [GOOD].\n  2. BEFORE on Applied Slow-4G (150 ms RTT, 1.6 Mbps) + 4x CPU: TTFB=379.3 ms, JS CPU=70.5 ms, TBT=20.5 ms, LCP=3,047 ms [NEEDS_IMPR] (142.9x slower!).\n  3. AFTER on Applied Slow-4G + 4x CPU: TTFB=379.4 ms, JS CPU=0.1 ms, TBT=0.0 ms, LCP=860 ms [GOOD] (3.54x faster!).\n- Demo 4 (9 sequential lab runs on 127.0.0.1:19715/lab-page — Run 1 Cold First View, Runs 2–9 Warm Repeat Views):\n  Run 1=338.9 ms (COLD cache miss + TLS), Runs 2–5=[126.3, 126.3, 124.7, 123.9] ms, Run 6=373.8 ms (CI noisy neighbor spike), Runs 7–9=[124.1, 123.8, 123.2] ms.\n  Summary: Cherry-picked Min=123.2 ms | Mean=176.1 ms | Median (all 9)=124.7 ms | Median (warm 2..9)=124.7 ms | Spread=3.03x.\nA developer runs Lighthouse once on their unthrottled laptop, sees LCP=21 ms and claims 'Lighthouse directly measured our real INP as 0 ms and our CrUX report will turn green tomorrow — and if CI is noisy, just report the fastest single run (123.2 ms).'\nWhich assessment is completely accurate?|||(Số đo từ Bài 11.2 Demo 1 & 4 trên macOS arm64, Node v26.8.1, một lần chạy; quy tắc Lighthouse/CrUX chính thức từ web.dev/articles/vitals.)\nĐội bạn chạy kiểm tra phòng lab trước khi deploy LabFlow:\n- Demo 1 (cùng tài nguyên BEFORE: HTML 18 KB, CSS 38 KB, JS 260 KB, Hero 210 KB sau JS; so với AFTER: HTML 16 KB, CSS 12 KB, JS 72 KB, Hero 78 KB preload):\n  1. BEFORE trên laptop dev (0 ms RTT, 1× CPU): TTFB=0,8 ms, JS CPU=16,7 ms, TBT=0,0 ms, LCP=21 ms [GOOD].\n  2. BEFORE trên Applied Slow-4G (150 ms RTT, 1,6 Mbps) + 4× CPU: TTFB=379,3 ms, JS CPU=70,5 ms, TBT=20,5 ms, LCP=3.047 ms [NEEDS_IMPR] (chậm hơn 142,9×!).\n  3. AFTER trên Applied Slow-4G + 4× CPU: TTFB=379,4 ms, JS CPU=0,1 ms, TBT=0,0 ms, LCP=860 ms [GOOD] (nhanh hơn 3,54×!).\n- Demo 4 (9 lượt chạy lab liên tiếp trên 127.0.0.1:19715/lab-page — Lượt 1 First View nguội, Lượt 2–9 Repeat View ấm):\n  Lượt 1=338,9 ms (lượt đầu nguội cache miss + TLS), Lượt 2–5=[126,3, 126,3, 124,7, 123,9] ms, Lượt 6=373,8 ms (gai nhiễu hàng xóm CI), Lượt 7–9=[124,1, 123,8, 123,2] ms.\n  Tóm tắt: Min chọn lọc=123,2 ms | Mean=176,1 ms | Median (cả 9 lượt)=124,7 ms | Median (lượt ấm 2..9)=124,7 ms | Spread=3,03×.\nMột lập trình viên chạy Lighthouse một lần trên laptop không bóp mạng/CPU, thấy LCP=21 ms liền tuyên bố 'Lighthouse đã đo trực tiếp INP thật của mình là 0 ms, báo cáo CrUX ngày mai sẽ xanh ngay — còn nếu CI có nhiễu thì cứ lấy lượt nhanh nhất (123,2 ms) cho đẹp.'\nNhận định nào hoàn toàn CHÍNH XÁC?",
            "options": [
              "Unthrottled laptops cause a 142.9x illusion (21 vs 3,047 ms); Lighthouse uses TBT because it cannot measure real INP; CrUX uses a 28-day sliding window so fixes do NOT turn green overnight; and report Cold First View (338.9 ms) separately from Warm Median (124.7 ms), never Min (123.2 ms) or Mean (176.1 ms).|||Laptop không bóp gây ảo giác 142,9× (21 vs 3.047 ms); Lighthouse dùng TBT vì không đo được INP thật; CrUX dùng cửa sổ trượt 28 ngày nên bản sửa không xanh sau một đêm; và tách riêng First View nguội (338,9 ms) với Median ấm (124,7 ms), cấm lấy Min (123,2 ms) hay Mean (176,1 ms).",
              "Default Lighthouse Simulated (Lantern) throttling slows the real network socket to 1.6 Mbps in real time identically to Applied throttling; Lighthouse captures real-user INP directly without RUM; and cherry-picking the Min run (123.2 ms) is the standard statistical way to strip Run 6 CI noise.|||Chế độ Simulated (Lantern) mặc định của Lighthouse bóp thật socket mạng xuống 1,6 Mbps theo thời gian thực y hệt Applied throttling; Lighthouse đo trực tiếp INP người dùng thật không cần RUM; và chọn lượt Min (123,2 ms) là cách thống kê chuẩn để lọc gai nhiễu Lượt 6 trên CI.",
              "Comparing BEFORE and AFTER on the same unthrottled dev laptop (0 ms RTT, 1x CPU) already reveals the full 3.54x mobile win; CrUX refreshes every 24 hours with zero rolling lag; and blending Run 1 (338.9 ms) with Run 6 (373.8 ms) into the Mean (176.1 ms) yields the best Repeat View baseline.|||So BEFORE với AFTER trên cùng laptop dev không bóp (0 ms RTT, 1× CPU) đã lộ trọn mức nhanh 3,54× trên di động; CrUX làm mới mỗi 24 giờ không có trễ trượt; và gộp Lượt 1 (338,9 ms) cùng Lượt 6 (373,8 ms) vào Mean (176,1 ms) cho mốc Repeat View chuẩn nhất.",
              "Applied Slow-4G + 4x CPU throttling applies only to WebPageTest and never Lighthouse; TBT=20.5 ms in Demo 1 BEFORE guarantees zero real-user INP problems after launch; and Cold First View (Run 1, 338.9 ms) should always be discarded permanently because real visitors never arrive with empty caches.|||Bóp Applied Slow-4G + 4× CPU chỉ dùng cho WebPageTest chứ không dùng cho Lighthouse; TBT=20,5 ms ở Demo 1 BEFORE đảm bảo không có lỗi INP thật sau ra mắt; và luôn xoá bỏ hoàn toàn First View nguội (Lượt 1, 338,9 ms) vì khách thật không bao giờ vào trang với cache trống."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right (Lesson 11.2 Demos 1 & 4, Sections 1–3 & 6): (1) Demo 1 proved the 'fast laptop illusion': the exact same BEFORE code scored LCP=21 ms [GOOD] on 0 ms RTT / 1x CPU, yet collapsed 142.9x to 3,047 ms [NEEDS_IMPR] under Applied Slow-4G (150 ms RTT, 1.6 Mbps) + 4x CPU — and only under that throttled profile did the real optimization shine (3,047 -> 860 ms [GOOD], 3.54x faster); (2) Lighthouse is a synthetic load-only lab audit without human clicks, so it CANNOT measure real INP — it uses Total Blocking Time (TBT) as a lab proxy (whereas RUM/CrUX measure real INP); also remember default Lighthouse uses Simulated (Lantern) mathematical modeling rather than real-time Applied throttling (--throttling-method=devtools); (3) Google's CrUX (Chrome User Experience Report) aggregates field data over a 28-day rolling window (and excludes low-traffic or login-gated routes), so deploying a fix today takes weeks to fully move CrUX — you need your own RUM to verify improvements immediately; (4) In Demo 4 (Spread 3.03x), Run 1 (338.9 ms) represents a valuable Cold First View (new visitor, empty cache + TLS), NOT garbage to blend blindly into warm runs — report Cold First View separately and use Median (124.7 ms) across multiple warm runs so Run 6's CI spike (373.8 ms) does not skew Mean (176.1 ms) and cherry-picking Min (123.2 ms) does not hide regressions. B is the most tempting trap: confusing Lighthouse's default Lantern simulation with real-time Applied throttling and thinking Min is a valid noise filter.|||A đúng (Bài 11.2 Demo 1 & 4, Mục 1–3 & 6): (1) Demo 1 chứng minh 'ảo giác máy mạnh': đúng mã BEFORE đó đạt LCP=21 ms [GOOD] trên máy 0 ms RTT / 1× CPU, nhưng tụt 142,9× xuống 3.047 ms [NEEDS_IMPR] khi bóp Applied Slow-4G (150 ms RTT, 1,6 Mbps) + 4× CPU — và chỉ dưới cấu hình bóp đó bản sửa mới lộ rõ hiệu quả (3.047 -> 860 ms [GOOD], nhanh 3,54×); (2) Lighthouse chỉ chạy giả lập tải trang không có người thật bấm, nên KHÔNG đo được INP thật — nó dùng TBT (Total Blocking Time) làm chỉ số đại diện (còn RUM/CrUX mới đo INP thật); đồng thời mặc định Lighthouse là mô phỏng toán học Simulated (Lantern) chứ không bóp thật như --throttling-method=devtools; (3) CrUX (Chrome User Experience Report) gộp dữ liệu thực địa theo cửa sổ trượt 28 ngày (và không có số cho trang ít truy cập hay sau đăng nhập), nên bản sửa hôm nay KHÔNG làm CrUX xanh ngay ngày mai — phải có RUM tự thu để kiểm chứng tức thì; (4) Ở Demo 4 (Spread 3,03×), Lượt 1 (338,9 ms) là Cold First View quý giá của khách vào lần đầu (cache trống + TLS), không trộn lẫn vào lượt ấm — hãy báo cáo riêng First View nguội và lấy Median (124,7 ms) của nhiều lượt ấm để gai nhiễu Lượt 6 (373,8 ms) không kéo lệch Mean (176,1 ms) và không chọn lọc Min (123,2 ms) che giấu lỗi. B là bẫy hấp dẫn nhất: nhầm chế độ Simulated (Lantern) mặc định của Lighthouse với bóp mạng thật và tưởng chọn Min là cách lọc nhiễu đúng."
          },
          {
            "question": "(Numbers from Lesson 11.2 Demos 2 & 3 on macOS arm64, Node v26.8.1, SQLite, single run; cuongthai.com nginx Cache-Control & dev/test sandbox lessons.)\nYou build a self-hosted RUM endpoint receiving web-vitals beacons from browsers (Demo 2, closed model c=20, 300 beacons/phase) and analyze 2,000 field views (Demo 3):\n- Demo 2 (POST /api/rum guardrails & ingestion):\n  Guardrails: LCP=999999 ms -> HTTP 400; metric 'SQL_INJECT' -> HTTP 400; body > 4 KB -> HTTP 413; '/rooms/1042?token=secret_jwt...&email=...' -> stored as '/rooms/:id'.\n  BEFORE (sync 1-beacon = 1 DB commit, HTTP 200): 300 commits, 421 RPS, p50=45.7 ms, p95=55.1 ms, p99=211.5 ms.\n  AFTER (in-memory batch=50 + HTTP 204): 6 commits (50x fewer!), 8,834 RPS (21.0x higher!), p50=1.8 ms, p95=4.0 ms, p99=4.5 ms.\n- Demo 3 (n=2,000 real-user views):\n  BEFORE (nginx stripped Cache-Control, Mobile edge HIT=40%): Server API p95=70.3 ms (green!) vs Client RUM LCP p75=3,510 ms [NEEDS_IMPR] (p95=4,710 ms); Desktop+Wi-Fi HIT p75=1,075 ms [GOOD] vs Mobile+4G MISS p75=4,049 ms [POOR]; Mean of segment p75s=2,842 ms (error = -668 ms!).\n  AFTER (Cache-Control restored, Mobile edge HIT=92%): Server API p95=44.1 ms vs Client RUM LCP p75=2,095 ms [GOOD] (p95=2,931 ms); Mean of segment p75s=2,837 ms (error = +741 ms!).\nA teammate proposes: 'Store full raw URLs with query tokens so debugging is easier, write each beacon synchronously to PostgreSQL so nothing is lost, and on our Grafana dashboard just average the p75 of each (device, net, cache) row to get global LCP p75 — since Server p95=70.3 ms is green, Mobile users cannot be slow.'\nWhich engineering response is completely accurate?|||(Số đo từ Bài 11.2 Demo 2 & 3 trên macOS arm64, Node v26.8.1, SQLite, một lần chạy; bài học nginx nuốt Cache-Control và hộp cát dev/test của cuongthai.com.)\nBạn dựng endpoint tự thu RUM nhận beacon web-vitals từ trình duyệt (Demo 2, mô hình đóng c=20, 300 beacon/pha) và phân tích 2.000 lượt xem thực địa (Demo 3):\n- Demo 2 (rào chắn và thông lượng POST /api/rum):\n  Rào chắn: LCP=999999 ms -> HTTP 400; tên 'SQL_INJECT' -> HTTP 400; body > 4 KB -> HTTP 413; '/rooms/1042?token=secret_jwt...&email=...' -> lưu thành '/rooms/:id'.\n  BEFORE (ghi đồng bộ 1 beacon = 1 DB commit, HTTP 200): 300 commit, 421 RPS, p50=45,7 ms, p95=55,1 ms, p99=211,5 ms.\n  AFTER (đệm gom lô 50 + HTTP 204): 6 commit (giảm 50×!), 8.834 RPS (tăng 21,0×!), p50=1,8 ms, p95=4,0 ms, p99=4,5 ms.\n- Demo 3 (n=2.000 lượt xem thực địa):\n  BEFORE (nginx nuốt Cache-Control, Mobile edge HIT=40%): API Server p95=70,3 ms (xanh!) vs Client RUM LCP p75=3.510 ms [NEEDS_IMPR] (p95=4.710 ms); Desktop+Wi-Fi HIT p75=1.075 ms [GOOD] vs Mobile+4G MISS p75=4.049 ms [POOR]; Trung bình các p75 phân khúc=2.842 ms (lệch -668 ms!).\n  AFTER (khôi phục Cache-Control, Mobile edge HIT=92%): API Server p95=44,1 ms vs Client RUM LCP p75=2.095 ms [GOOD] (p95=2.931 ms); Trung bình các p75 phân khúc=2.837 ms (lệch +741 ms!).\nĐồng đội đề xuất: 'Lưu nguyên URL thô kèm query token cho dễ debug, ghi đồng bộ từng beacon vào PostgreSQL để không mất dữ liệu, và trên Grafana cứ lấy trung bình cộng p75 của từng dòng (device, net, cache) để ra LCP p75 toàn cục — vì API Server p95=70,3 ms đang xanh nên người dùng di động không thể chậm.'\nPhản hồi kỹ thuật nào hoàn toàn CHÍNH XÁC?",
            "options": [
              "Averaging segment p75 values is mathematically valid once every segment exceeds 50 views; synchronous 1-beacon=1-commit writes (421 RPS) are safer than batching on public RUM endpoints; and green Server API p95=70.3 ms proves Mobile 4G users see LCP under 2,500 ms.|||Lấy trung bình các p75 phân khúc là đúng toán học khi mỗi phân khúc có hơn 50 lượt xem; ghi đồng bộ 1-beacon=1-commit (421 RPS) an toàn hơn gom lô cho endpoint RUM công khai; và API Server p95=70,3 ms xanh chứng tỏ người dùng Mobile 4G thấy LCP dưới 2.500 ms.",
              "Dispatch web-vitals via synchronous XMLHttpRequest on unload instead of navigator.sendBeacon so zero beacons drop; store raw query strings with JWT/email in your RUM table for exact tracing; and remove HTTP 400/413 checks so ad-blockers are never rejected.|||Gửi web-vitals bằng XMLHttpRequest đồng bộ lúc unload thay vì navigator.sendBeacon để không rơi gói; lưu nguyên query string chứa JWT/email vào bảng RUM để truy vết chính xác; và bỏ kiểm tra HTTP 400/413 để không từ chối trình chặn quảng cáo.",
              "Use web-vitals + sendBeacon (fallback fetch keepalive), enforce HTTP 400/413 + scrub PII to /rooms/:id, and batch + HTTP 204 (50x fewer commits, 21.0x RPS); NEVER average segment p75s (-668 ms / +741 ms errors!) — compute from raw/histograms and segment by (device, net, cache).|||Dùng web-vitals + sendBeacon (dự phòng fetch keepalive), chặn HTTP 400/413 + tẩy PII thành /rooms/:id, và gom lô + HTTP 204 (giảm 50× commit, tăng 21,0× RPS); CẤM lấy trung bình các p75 phân khúc (lệch -668 ms / +741 ms!) — tính từ mẫu gốc/histogram và tách (device, net, cache).",
              "Because Client RUM LCP p75 fell from 3,510 ms to 2,095 ms after restoring Cache-Control while Desktop+Wi-Fi HIT stayed at 1,075 ms, the fix only benefited Desktop browsers; disable RUM collection on Mobile 3G/4G networks so your global p75 stays safely below 2,500 ms.|||Vì Client RUM LCP p75 giảm từ 3.510 ms xuống 2.095 ms sau khi khôi phục Cache-Control trong khi Desktop+Wi-Fi HIT giữ nguyên 1.075 ms, bản sửa chỉ giúp trình duyệt máy tính; hãy tắt thu RUM trên mạng Mobile 3G/4G để p75 toàn cục luôn nằm đẹp dưới 2.500 ms."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right (Lesson 11.2 Demos 2 & 3, Sections 4–6): (1) Browser RUM uses web-vitals (onLCP, onINP, onCLS, onTTFB) dispatched via navigator.sendBeacon (with fetch(..., { keepalive: true }) fallback) so beacons survive tab closes without blocking navigation; (2) Because /api/rum is a public endpoint, it MUST enforce allowlisted metric names, value ranges (HTTP 400 against poisoning like LCP=999999ms or SQL_INJECT), body cap <= 4 KB (HTTP 413), PII/URL scrubbing (/rooms/1042?token=...&email=... -> /rooms/:id to prevent leaking JWTs/emails and blowing up route cardinality), and in-memory batching + HTTP 204 (Demo 2: 300 -> 6 DB commits [50x fewer], 421 -> 8,834 RPS [21.0x], p95 55.1 -> 4.0 ms — otherwise your own RUM traffic DoS'es PostgreSQL under peak load!); (3) Demo 3 proved TWO classic measurement traps: first, backend Grafana looked green (Server API p95=70.3 ms) while real users suffered Client LCP p75=3,510 ms [NEEDS_IMPR] (and Mobile+4G MISS hit 4,049 ms [POOR] because nginx stripped Cache-Control); second, averaging segment p75 values is mathematically invalid and lied in BOTH directions (-668 ms too low BEFORE: 2,842 vs 3,510 ms; and +741 ms too high AFTER: 2,837 vs 2,095 ms — hiding the very fix you shipped!). Always compute percentiles from raw events or mergeable histograms. A is the most tempting trap: believing segment-p75 averages work when sample counts are >= 50 and equating green backend p95 with fast browser LCP.|||C đúng (Bài 11.2 Demo 2 & 3, Mục 4–6): (1) RUM phía trình duyệt dùng thư viện web-vitals (onLCP, onINP, onCLS, onTTFB) gửi qua navigator.sendBeacon (dự phòng fetch(..., { keepalive: true })) để gói tin vẫn đi tới khi người dùng đóng tab mà không chặn chuyển trang; (2) Vì /api/rum là endpoint công khai, nó BẮT BUỘC phải kiểm danh sách tên chỉ số hợp lệ, miền giá trị (HTTP 400 chặn đầu độc như LCP=999999ms hay SQL_INJECT), trần body <= 4 KB (HTTP 413), tẩy PII & gom mẫu URL (/rooms/1042?token=...&email=... -> /rooms/:id tránh lộ JWT/email và bùng nổ cardinality), và gom lô trong RAM + trả HTTP 204 (Demo 2: giảm 300 -> 6 DB commit [50×], tăng 421 -> 8.834 RPS [21,0×], hạ p95 55,1 -> 4,0 ms — nếu ghi đồng bộ thì chính RUM sẽ đánh sập PostgreSQL lúc cao điểm!); (3) Demo 3 chứng minh HAI bẫy đo lường kinh điển: thứ nhất, Grafana backend xanh rờn (API Server p95=70,3 ms) nhưng người dùng thật chịu Client LCP p75=3.510 ms [NEEDS_IMPR] (và Mobile+4G MISS chạm 4.049 ms [POOR] do nginx nuốt Cache-Control); thứ hai, lấy trung bình cộng các p75 phân khúc sai toán học và nói dối theo CẢ HAI CHIỀU (thấp hơn thật -668 ms ở BEFORE: 2.842 vs 3.510 ms; cao hơn thật +741 ms ở AFTER: 2.837 vs 2.095 ms — che mất luôn công sửa!). Luôn tính phân vị từ mẫu gốc hoặc ô histogram gộp được. A là bẫy hấp dẫn nhất: tưởng lấy trung bình các p75 là đúng khi mỗi nhóm có >= 50 mẫu và đồng nhất p95 server xanh với LCP trình duyệt nhanh."
          },
          {
            "question": "(Numbers from Lesson 11.3 Demos 1 & 2 on macOS arm64, Node v26.8.1, V8 node:vm + node:zlib, single run; cuongthai.com Next.js build OOM lessons.)\nYou audit LabFlow's JavaScript cost (Demo 1) and Next.js static chunk tree (Demo 2, First Load JS budget <= 150 KB gzip):\n- Demo 1 (V8 gunzip + parse + compile + execute, Slow-4G 1.6 Mbps, 4x mobile CPU):\n  1. WebP Image (165.9 KB wire): 4G DL=849.3 ms, MainThread 4x=0.0 ms, Total 4G=849.3 ms.\n  2. JS BEFORE (1,239.2 KB raw / 165.9 KB wire): 4G DL=849.3 ms, Parse+Cmp=15.4 ms, Exec=30.0 ms, MainThread 4x=186.0 ms, Total 4G=1,035.3 ms.\n  3. JS AFTER split (135.4 KB raw / 18.8 KB wire): 4G DL=96.2 ms, Parse+Cmp=1.6 ms, Exec=2.7 ms, MainThread 4x=18.1 ms (10.25x faster!), Total 4G=114.4 ms (9.05x faster!).\n- Demo 2 (real zlib.gzipSync audit on .next-like chunks):\n  BEFORE: Shared First Load JS=178.8 KB gz (due to shared-barrel-bloat.js 82.2 KB gz + date-locales-all.js 45.2 KB gz); /rooms First Load=255.8 KB gz (page-rooms.js 77.0 KB gz static chart+pdf) -> OVER_BUDGET.\n  AFTER (RSC + direct imports + next/dynamic): Shared=60.5 KB gz; /rooms First Load=75.0 KB gz (-70.7% -> PASS), while lazy-rich-editor.js (48.0 KB gz), lazy-chart-engine.js (45.3 KB gz), and lazy-pdf-export.js (33.5 KB gz) still exist on disk.\nA teammate checks 'du -sh .next/static/chunks', sees the 3 lazy chunks still on disk, declares 'next/dynamic failed to shrink the app', argues '165.9 KB of JS costs the same as a 165.9 KB WebP image because gzip size is identical', and puts an internal admin API key in NEXT_PUBLIC_ADMIN_KEY so client charts can fetch data faster.\nWhich engineering diagnosis is completely accurate?|||(Số đo từ Bài 11.3 Demo 1 & 2 trên macOS arm64, Node v26.8.1, V8 node:vm + node:zlib, một lần chạy; bài học build Next.js OOM của cuongthai.com.)\nBạn kiểm toán cái giá của JavaScript (Demo 1) và cây chunk tĩnh Next.js (Demo 2, ngân sách First Load JS <= 150 KB gzip):\n- Demo 1 (V8 giải nén + phân tích cú pháp + biên dịch + chạy, Slow-4G 1,6 Mbps, CPU di động 4×):\n  1. Ảnh WebP (165,9 KB truyền mạng): Tải 4G=849,3 ms, MainThread 4×=0,0 ms, Tổng 4G=849,3 ms.\n  2. JS BEFORE (1.239,2 KB thô / 165,9 KB truyền mạng): Tải 4G=849,3 ms, Parse+Cmp=15,4 ms, Exec=30,0 ms, MainThread 4×=186,0 ms, Tổng 4G=1.035,3 ms.\n  3. JS AFTER tách gọn (135,4 KB thô / 18,8 KB truyền mạng): Tải 4G=96,2 ms, Parse+Cmp=1,6 ms, Exec=2,7 ms, MainThread 4×=18,1 ms (nhanh 10,25×!), Tổng 4G=114,4 ms (nhanh 9,05×!).\n- Demo 2 (kiểm kê zlib.gzipSync thật trên cây chunk kiểu .next):\n  BEFORE: Shared First Load JS=178,8 KB gz (do shared-barrel-bloat.js 82,2 KB gz + date-locales-all.js 45,2 KB gz); /rooms First Load=255,8 KB gz (page-rooms.js 77,0 KB gz nhập tĩnh chart+pdf) -> OVER_BUDGET.\n  AFTER (RSC + import trực tiếp + next/dynamic): Shared=60,5 KB gz; /rooms First Load=75,0 KB gz (-70,7% -> PASS), còn lazy-rich-editor.js (48,0 KB gz), lazy-chart-engine.js (45,3 KB gz) và lazy-pdf-export.js (33,5 KB gz) vẫn nằm trên đĩa.\nĐồng đội chạy 'du -sh .next/static/chunks', thấy 3 tệp chunk lazy vẫn nằm trên đĩa liền kết luận 'next/dynamic không hề làm gọn ứng dụng', cho rằng '165,9 KB JS tốn chi phí y hệt 165,9 KB ảnh WebP vì dung lượng nén bằng nhau', rồi đặt khoá API quản trị nội bộ vào biến NEXT_PUBLIC_ADMIN_KEY để biểu đồ phía client gọi nhanh hơn.\nChẩn đoán kỹ thuật nào hoàn toàn CHÍNH XÁC?",
            "options": [
              "165.9 KB gzip of JS expands to 1,239.2 KB raw and burns 186.0 ms on 4x main thread (vs 0.0 ms for WebP); judge Next.js by First Load JS (/rooms dropped 70.7% to 75.0 KB gz, PASS), NOT disk du -sh (lazy chunks wait on disk); kill barrel bloat; and NEVER put secrets in NEXT_PUBLIC_.|||165,9 KB gzip của JS bung 1.239,2 KB thô và đốt 186,0 ms luồng chính CPU 4× (so với 0,0 ms của WebP); chấm Next.js theo First Load JS (/rooms giảm 70,7% còn 75,0 KB gz, PASS), KHÔNG nhìn du -sh (chunk lazy chờ trên đĩa); diệt barrel bloat; và CẤM đặt bí mật trong NEXT_PUBLIC_.",
              "Because gzip wire size is 165.9 KB for both assets, JS BEFORE and the WebP image stall the browser main thread equally; use 'du -sh .next/static/chunks' as your CI bundle gate so lazy chunks count toward First Load JS; and NEXT_PUBLIC_ keys are encrypted inside Next.js static chunks.|||Vì dung lượng gzip truyền mạng cùng 165,9 KB, JS BEFORE và ảnh WebP chặn luồng chính trình duyệt như nhau; dùng 'du -sh .next/static/chunks' làm cổng CI để chunk lazy cũng tính vào First Load JS; và khoá NEXT_PUBLIC_ được Next.js tự mã hoá an toàn trong chunk tĩnh.",
              "Removing barrel files only trims raw source size without shrinking gzip First Load JS; wrap every single UI button and heading in next/dynamic so First Load JS drops near 0 KB with zero chunk-waterfall cost; and keep chart/PDF libraries imported statically in layout.tsx so they stay warm.|||Xoá tệp barrel chỉ giảm mã nguồn thô chứ không giảm First Load JS gzip; bọc mọi nút bấm và tiêu đề nhỏ bằng next/dynamic để First Load JS tiến về 0 KB không sinh thác chunk; và giữ thư viện chart/PDF import tĩnh trong layout.tsx để lúc nào cũng ấm trong Shared.",
              "V8 parses and compiles JavaScript entirely off the main thread automatically, so JS BEFORE's 186.0 ms MainThread 4x cost came purely from Slow-4G download latency; and in Demo 2 AFTER, Shared First Load JS dropping from 178.8 to 60.5 KB gz helps /rooms only while leaving / and /admin unchanged.|||V8 tự phân tích cú pháp và biên dịch JavaScript hoàn toàn ngoài luồng chính, nên 186,0 ms MainThread 4× của JS BEFORE hoàn toàn do tải Slow-4G; và ở Demo 2 AFTER, Shared First Load JS giảm từ 178,8 -> 60,5 KB gz chỉ giúp /rooms còn / và /admin không đổi."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right (Lesson 11.3 Demos 1 & 2, Sections 1, 2 & 6): (1) Demo 1 proved why 165.9 KB of JS is far more expensive than 165.9 KB of WebP: an image is decoded off the main thread (0.0 ms JS main thread, 849.3 ms total 4G), whereas 165.9 KB gzip of JS expands to 1,239.2 KB of raw text that V8 must gunzip, parse, compile, and execute on the main thread (186.0 ms at 4x mobile CPU — right up against the 200 ms INP limit, pushing Total 4G to 1,035.3 ms). Splitting it to 135.4 KB raw / 18.8 KB wire slashed MainThread 4x 10.25x (18.1 ms) and Total 4G 9.05x (114.4 ms); (2) In Next.js, never judge bundle health by 'du -sh .next/static/chunks' — lazy chunks (lazy-rich-editor.js, lazy-chart-engine.js, lazy-pdf-export.js) MUST exist on disk so browsers can fetch them on demand! Judge by First Load JS = Shared + Route: cutting barrel bloat (shared-barrel-bloat.js 82.2 KB gz), unused date locales (45.2 KB gz), and eager chart/pdf imports dropped Shared from 178.8 -> 60.5 KB gz (benefiting ALL routes /, /rooms, /admin) and cut /rooms 70.7% (255.8 -> 75.0 KB gz, PASS); (3) Avoid over-splitting tiny components with next/dynamic (which creates chunk waterfalls), and NEVER put secrets/admin keys in NEXT_PUBLIC_* env vars because bundlers inline them as plaintext into downloadable JS chunks! B is the most tempting trap: using total disk size ('du -sh') to judge First Load JS and assuming NEXT_PUBLIC_ variables stay hidden on the server.|||A đúng (Bài 11.3 Demo 1 & 2, Mục 1, 2 & 6): (1) Demo 1 chứng minh vì sao 165,9 KB JS đắt hơn nhiều 165,9 KB ảnh WebP: ảnh được giải mã ngoài luồng chính (0,0 ms luồng chính JS, tổng 4G 849,3 ms), trong khi 165,9 KB gzip của JS bung ra tới 1.239,2 KB mã thô mà V8 phải giải nén, parse, biên dịch và chạy ngay trên luồng chính (186,0 ms ở CPU di động 4× — gần chạm ngưỡng INP 200 ms, đẩy tổng 4G lên 1.035,3 ms). Tách gọn còn 135,4 KB thô / 18,8 KB mạng giảm MainThread 4× tới 10,25× (18,1 ms) và tổng 4G giảm 9,05× (114,4 ms); (2) Trong Next.js, không bao giờ đánh giá bundle bằng 'du -sh .next/static/chunks' — các chunk lazy (lazy-rich-editor.js, lazy-chart-engine.js, lazy-pdf-export.js) đương nhiên vẫn nằm trên đĩa để trình duyệt chỉ tải khi cần! Phải nhìn First Load JS = Shared + Route: diệt barrel bloat (82,2 KB gz), locale thừa (45,2 KB gz) và import tĩnh chart/pdf kéo Shared từ 178,8 -> 60,5 KB gz (mọi route /, /rooms, /admin cùng hưởng lợi) và giảm /rooms 70,7% (255,8 -> 75,0 KB gz, PASS); (3) Không lạm dụng next/dynamic cho từng nút nhỏ (sinh thác chunk), và CẤM tuyệt đối đặt bí mật/khoá admin vào biến NEXT_PUBLIC_* vì bundler nhúng nguyên dạng văn bản công khai vào file JS tải về trình duyệt! B là bẫy hấp dẫn nhất: lấy tổng dung lượng đĩa ('du -sh') chấm First Load JS và tưởng nhầm biến NEXT_PUBLIC_ được giấu an toàn trên server."
          },
          {
            "question": "(Numbers from Lesson 11.3 Demos 3 & 4 on macOS arm64, Node v26.8.1, single run; Discord 06/03/2023 request coalescing case study.)\nYou optimize LabFlow's dashboard loading 4 endpoints (/me 18 ms, /rooms 32 ms, /bookings 28 ms, /notifications 24 ms) over 4G (RTT=80 ms) and a bursty hot endpoint:\n- Demo 3 (Part A 1 user; Part B closed model c=20, 100 page views/phase):\n  1. BEFORE (Sequential Waterfall): 1-user=437.9 ms | Load: 400 HTTP reqs, 16.0 KB/view, 45.6 views/s, p95=441 ms.\n  2. STEP 1 (Client Promise.all): 1-user=213.3 ms | Load: 400 HTTP reqs (unchanged!), 16.0 KB/view, 91.7 views/s, p95=223 ms (1.97x faster).\n  3. AFTER (BFF Aggregate API): 1-user=133.3 ms | Load: 100 HTTP reqs (4x fewer!), 0.9 KB/view (17.1x smaller!), 147.6 views/s (3.23x higher!), p95=139 ms (3.16x faster!).\n- Demo 4 (6 burst waves x 30 concurrent = 180 HTTP reqs/phase):\n  BEFORE (no coalescing): 180 DB calls, Max DB Conc=30, 227 RPS, p95=127 ms.\n  AFTER (in-flight request coalescing): 6 DB calls (30.0x fewer!), Max DB Conc=1, 1,061 RPS (4.68x higher!), p95=29 ms (4.44x faster!).\n  Private key check: user=cuong -> SECRET-CUONG, user=minh -> SECRET-MINH (SAFE).\nA teammate suggests: 'Use Promise.all everywhere inside the BFF with no timeouts so if /notifications hangs, the whole dashboard waits cleanly; combine public room catalogs with private user bookings into one Cloudflare-cached BFF URL; and key the in-flight coalescing Map strictly by URL path without userId so concurrent users share DB queries.'\nWhich engineering judgment is completely accurate?|||(Số đo từ Bài 11.3 Demo 3 & 4 trên macOS arm64, Node v26.8.1, một lần chạy; bài học request coalescing của Discord 06/03/2023.)\nBạn tối ưu trang tổng quan LabFlow gọi 4 endpoint (/me 18 ms, /rooms 32 ms, /bookings 28 ms, /notifications 24 ms) trên mạng 4G (RTT=80 ms) và một endpoint nóng nhận tải giật cục:\n- Demo 3 (Phần A 1 người; Phần B mô hình đóng c=20, 100 lượt mở trang/pha):\n  1. BEFORE (Thác tuần tự): 1 người=437,9 ms | Dưới tải: 400 HTTP reqs, 16,0 KB/lượt, 45,6 views/s, p95=441 ms.\n  2. STEP 1 (Client Promise.all): 1 người=213,3 ms | Dưới tải: 400 HTTP reqs (giữ nguyên!), 16,0 KB/lượt, 91,7 views/s, p95=223 ms (nhanh 1,97×).\n  3. AFTER (Gộp BFF Aggregate): 1 người=133,3 ms | Dưới tải: 100 HTTP reqs (giảm 4×!), 0,9 KB/lượt (nhỏ 17,1×!), 147,6 views/s (tăng 3,23×!), p95=139 ms (nhanh 3,16×!).\n- Demo 4 (6 đợt × 30 đồng thời = 180 HTTP reqs/pha):\n  BEFORE (không gom): 180 lượt gọi DB, đỉnh đồng thời DB=30, 227 RPS, p95=127 ms.\n  AFTER (in-flight request coalescing): 6 lượt gọi DB (giảm 30,0×!), đỉnh DB=1, 1.061 RPS (tăng 4,68×!), p95=29 ms (nhanh 4,44×!).\n  Kiểm tra khoá riêng tư: user=cuong -> SECRET-CUONG, user=minh -> SECRET-MINH (SAFE).\nĐồng đội đề xuất: 'Dùng Promise.all cho mọi lời gọi trong BFF không cần timeout để nếu /notifications treo thì cả trang chờ gọn; gộp luôn danh mục phòng công khai với đơn đặt riêng tư vào một URL BFF cache trên Cloudflare; và đặt khoá Map cho request coalescing chỉ theo đường dẫn URL bỏ qua userId để nhiều người cùng chia sẻ truy vấn DB.'\nNhận định kỹ thuật nào hoàn toàn CHÍNH XÁC?",
            "options": [
              "Client Promise.all already cut both p95 and backend HTTP request count 4x in Demo 3 so a BFF is redundant; keying coalescing strictly by URL path without userId is safe because promises live only milliseconds; and caching public + private BFF JSON on Cloudflare raises hit ratio cleanly.|||Client Promise.all đã giảm cả p95 lẫn số HTTP backend 4× ở Demo 3 nên BFF là thừa; đặt khoá coalescing chỉ theo URL bỏ qua userId vẫn an toàn vì promise chỉ sống vài mili-giây; và cache chung JSON BFF công khai + riêng tư trên Cloudflare giúp tăng tỉ lệ trúng cache biên rất đẹp.",
              "Always call Promise.all without timeouts inside a BFF so partial widget failures never degrade UI; keep rejected promises pinned inside the coalescing Map for 60 seconds to shield PostgreSQL; and skip coalescing whenever Redis is present because Redis prevents stampedes automatically.|||Luôn gọi Promise.all không timeout trong BFF để không bao giờ trả UI thiếu widget; giữ luôn promise bị reject kẹt trong Map coalescing 60 giây để che chắn PostgreSQL; và bỏ qua coalescing khi đã có Redis vì Redis tự chống stampede hoàn toàn không cần khoá.",
              "Promise.all cuts client RTT (441 -> 223 ms) but keeps 400 HTTP reqs, whereas BFF cuts HTTP 4x, payload 17.1x, and p95 3.16x (139 ms); use Promise.allSettled + AbortSignal.timeout, NEVER mix private data into CDN-cached URLs, and include userId in private coalescing keys (+ finally() cleanup).|||Promise.all cắt chờ RTT client (441 -> 223 ms) nhưng giữ 400 HTTP, còn BFF giảm 4× HTTP, nhỏ 17,1× payload và nhanh 3,16× p95 (139 ms); dùng Promise.allSettled + AbortSignal.timeout, CẤM trộn dữ liệu riêng vào URL cache CDN, và đưa userId vào khoá coalescing riêng (+ dọn trong finally()).",
              "Sequential waterfalls outperform BFF on 4G because 4 small HTTP calls carry less TCP overhead than 1 aggregate JSON; in Demo 4, request coalescing cut DB calls 30.0x by serving yesterday's stale cache; and BFF routes never need rate-limiting because they collapse 4 calls into 1.|||Thác tuần tự nhanh hơn BFF trên 4G vì 4 gọi HTTP nhỏ tốn ít chi phí TCP hơn 1 JSON gộp; ở Demo 4, request coalescing giảm 30,0× lượt DB nhờ trả dữ liệu cache cũ từ hôm qua; và route BFF không bao giờ cần rate-limit vì nó đã gộp 4 lời gọi thành 1."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right (Lesson 11.3 Demos 3 & 4, Sections 3–6): (1) Demo 3 showed the exact trade-off: Client Promise.all cut p95 1.97x (441 -> 223 ms) by parallelizing the 80 ms 4G RTTs, but sent the EXACT same 400 HTTP requests and 16.0 KB/view to your server! Moving aggregation into a BFF (Backend for Frontend) cut HTTP calls 4x (400 -> 100), trimmed over-fetched fields 17.1x (16.0 -> 0.9 KB/view), cut p95 3.16x (139 ms), and lifted throughput 3.23x (147.6 views/s); (2) Three critical BFF & coalescing safety rules: (a) Use Promise.allSettled + per-call AbortSignal.timeout inside the BFF so a slow optional widget (/notifications) degrades gracefully instead of crashing the whole dashboard or hitting Cloudflare's 125s Error 524; (b) NEVER combine public cacheable data with private user-specific data inside a CDN-cached URL (either you lose CDN caching entirely or leak user A's private data to user B!); (c) In-flight request coalescing (as used by Discord's Rust data services in 06/03/2023, and cutting DB calls 30.0x / p95 4.44x in Demo 4) MUST include userId/tenantId in private keys (otherwise concurrent user minh receives cuong's SECRET-CUONG!) and MUST delete the key in finally() so a transient rejected promise does not poison later requests. Also note BFF endpoints still need rate-limiting because 1 request fans out to N internal calls (amplification DoS). A is the most tempting trap: overlooking that Promise.all keeps 400 HTTP requests and thinking a few-millisecond coalescing window is 'too short' to leak private user data (under burst concurrency, 29 ms is plenty to leak!).|||C đúng (Bài 11.3 Demo 3 & 4, Mục 3–6): (1) Demo 3 cho thấy sự đánh đổi rõ ràng: Client Promise.all giảm p95 1,97× (441 -> 223 ms) nhờ chạy song song các vòng RTT 80 ms trên 4G, nhưng vẫn dội nguyên 400 HTTP request và 16,0 KB/lượt vào server! Gộp sang BFF (Backend for Frontend) giảm 4× số HTTP (400 -> 100), gọt dữ liệu thừa 17,1× (16,0 -> 0,9 KB/lượt), hạ p95 3,16× (139 ms) và tăng thông lượng 3,23× (147,6 views/s); (2) Ba luật an toàn sống còn của BFF và coalescing: (a) Dùng Promise.allSettled + AbortSignal.timeout cho từng nhánh gọi trong BFF để nhánh phụ (/notifications) chậm thì giáng cấp êm ái thay vì làm sập cả trang hay chạm trần 125s lỗi 524 của Cloudflare; (b) CẤM trộn dữ liệu công khai (cache được) với dữ liệu riêng tư theo user trong cùng URL cache trên CDN (hoặc mất trắng cache CDN, hoặc lộ dữ liệu user A sang user B!); (c) In-flight request coalescing (kỹ thuật Discord dùng trong tầng data services bằng Rust ngày 06/03/2023, và ở Demo 4 giảm 30,0× lượt DB / 4,44× p95) BẮT BUỘC đưa userId/tenantId vào khoá dữ liệu riêng (thiếu sẽ làm user minh nhận nhầm SECRET-CUONG!) và phải xoá khoá trong finally() để một promise lỗi nhất thời không kẹt lại. Cũng nhớ BFF vẫn cần rate-limit vì 1 request quạt ra N gọi nội bộ (amplification DoS). A là bẫy hấp dẫn nhất: quên rằng Promise.all vẫn giữ 400 HTTP request và tưởng cửa sổ coalescing vài chục ms 'quá ngắn' để lộ dữ liệu riêng (dưới tải đồng thời, 29 ms thừa đủ để lộ!)."
          },
          {
            "question": "(Numbers from Lesson 11.4 Demos 1 & 2 on macOS arm64, Node v26.8.1, single run; Lighthouse v10+ & @lhci/cli aggregation rules.)\nYou configure automated performance budgets and shared-runner noise controls for LabFlow PRs:\n- Demo 1 (Byte + Metric Budgets: jsGzip<=180 KB, img<=200 KB, total<=450 KB, reqs<=8, LCP<=2500 ms, TBT<=200 ms, CLS<=0.1):\n  PR #101 (baseline): 136.5 KB JS, 92.4 KB Img, 947 ms LCP, 0 ms TBT, 0.02 CLS -> PASS (exit 0).\n  PR #102 (moment.js + raw PNG + 3rd-party widgets): 660.2 KB JS, 498.4 KB Img, 1,202.5 KB Total, 11 reqs, 5,925 ms LCP, 83 ms TBT, 0.18 CLS -> BLOCK (exit 1, 6 errors).\n  Determinism check (3 runs of PR #102): jsGzipKB=[660.2, 660.2, 660.2] (spread=0.0 KB -> 0% noise) | TBT=[101, 208, 198] ms (spread=107 ms!).\n- Demo 2 (Budget LCP<=2,200 ms, numberOfRuns=5 under 16 noisy CPU workers):\n  A. Clean PR (1 noisy spike on Run #1) [Truth: PASS]: [2218, 1918, 1936, 1953, 1995] ms -> single=FAIL, pessimistic=2218 FAIL (FALSE FAIL!), optimistic=1918 PASS, median=1953 PASS.\n  B. Borderline regression (1 lucky quiet Run #1) [Truth: FAIL]: [2173, 5484, 2471, 2572, 2881] ms -> single=PASS, pessimistic=5484 FAIL, optimistic=2173 PASS (FALSE PASS!), median=2572 FAIL.\n  C. Severe regression [Truth: FAIL]: [3155, 3171, 3364, 3118, 3078] ms -> all FAIL.\n  Accuracy: single=1/3, pessimistic=2/3, optimistic=2/3, median=3/3.\nA teammate proposes: 'Drop byte assertions completely and only enforce categories:performance >= 0.90; leave @lhci/cli aggregationMethod at its default without specifying it because the default is median; and run numberOfRuns=1 to save CI minutes.'\nWhich engineering judgment is completely accurate?|||(Số đo từ Bài 11.4 Demo 1 & 2 trên macOS arm64, Node v26.8.1, một lần chạy; luật assertion Lighthouse v10+ & @lhci/cli.)\nBạn cấu hình ngân sách hiệu năng tự động và lọc nhiễu runner dùng chung cho PR của LabFlow:\n- Demo 1 (Ngân sách Byte + Chỉ số: jsGzip<=180 KB, img<=200 KB, total<=450 KB, reqs<=8, LCP<=2500 ms, TBT<=200 ms, CLS<=0,1):\n  PR #101 (mốc sạch): 136,5 KB JS, 92,4 KB Img, 947 ms LCP, 0 ms TBT, 0,02 CLS -> PASS (exit 0).\n  PR #102 (moment.js + PNG thô + widget bên thứ ba): 660,2 KB JS, 498,4 KB Img, 1.202,5 KB Total, 11 reqs, 5.925 ms LCP, 83 ms TBT, 0,18 CLS -> BLOCK (exit 1, 6 lỗi).\n  Kiểm tra tính tất định (3 lượt chạy PR #102): jsGzipKB=[660,2, 660,2, 660,2] (spread=0,0 KB -> 0% nhiễu) | TBT=[101, 208, 198] ms (spread=107 ms!).\n- Demo 2 (Ngân sách LCP<=2.200 ms, numberOfRuns=5 dưới 16 worker CPU gây nhiễu):\n  A. PR sạch (1 gai nhiễu Lượt #1) [Đúng: PASS]: [2218, 1918, 1936, 1953, 1995] ms -> single=FAIL, pessimistic=2218 FAIL (FALSE FAIL!), optimistic=1918 PASS, median=1953 PASS.\n  B. PR thoái lui sát ngưỡng (1 Lượt #1 may mắn) [Đúng: FAIL]: [2173, 5484, 2471, 2572, 2881] ms -> single=PASS, pessimistic=5484 FAIL, optimistic=2173 PASS (FALSE PASS!), median=2572 FAIL.\n  C. PR thoái lui nặng [Đúng: FAIL]: [3155, 3171, 3364, 3118, 3078] ms -> tất cả FAIL.\n  Độ chính xác: single=1/3, pessimistic=2/3, optimistic=2/3, median=3/3.\nĐồng đội đề xuất: 'Bỏ hết assertion theo byte, chỉ cần chặn mỗi điểm tổng categories:performance >= 0,90; cứ để mặc định aggregationMethod của @lhci/cli không cần khai báo vì mặc định đã là median; và chạy numberOfRuns=1 cho tiết kiệm phút CI.'\nNhận định kỹ thuật nào hoàn toàn CHÍNH XÁC?",
            "options": [
              "Gating only on composite categories:performance >= 0.90 is cleaner because it flags every single metric regression individually; @lhci/cli defaults to median-run out of the box; and numberOfRuns=1 matches Demo 2's 3/3 accuracy on shared GitHub Actions runners while saving CI minutes.|||Chỉ chặn bằng điểm tổng categories:performance >= 0,90 gọn hơn vì nó báo rõ từng chỉ số bị tụt; @lhci/cli tự mặc định median-run sẵn; và numberOfRuns=1 đạt độ chính xác 3/3 như Demo 2 trên runner dùng chung GitHub Actions mà vẫn tiết kiệm phút CI.",
              "Pair 0%-noise byte budgets (Lighthouse v10+ resource-summary:*:size, spread=0.0 KB) with individual metric gates (LCP, TBT, CLS — not composite score alone); and explicitly set aggregationMethod='median-run' (or 'median') + numberOfRuns=3/5 because @lhci/cli defaults to 'optimistic' (FALSE PASS on PR B) while 'pessimistic' caused FALSE FAIL on PR A.|||Ghép ngân sách byte 0% nhiễu (chuẩn Lighthouse v10+ resource-summary:*:size, spread=0,0 KB) với từng chỉ số riêng (LCP, TBT, CLS — không bám điểm tổng); và khai báo tường minh aggregationMethod='median-run' (hoặc 'median') + numberOfRuns=3/5 vì mặc định @lhci/cli là 'optimistic' (FALSE PASS ở PR B) còn 'pessimistic' gây FALSE FAIL ở PR A.",
              "Set aggregationMethod='pessimistic' with numberOfRuns=5 so zero clean PRs ever flake under CPU contention; replace Lighthouse v10+ resource-summary:*:size bytes with legacy budget.json KB files; and enforce a strict 5 ms TBT tolerance because TBT has 0% noise on shared runners.|||Đặt aggregationMethod='pessimistic' với numberOfRuns=5 để không bao giờ có PR sạch nào bị chặn oan khi tranh chấp CPU; bỏ resource-summary:*:size bằng byte của Lighthouse v10+ về lại budget.json cũ; và đặt ngưỡng TBT sát 5 ms vì TBT có 0% nhiễu trên runner dùng chung.",
              "Keep numberOfRuns=1 for both byte budgets and TBT because jsGzipKB=[660.2, 660.2, 660.2] proved GitHub Actions shared runners have zero variance across runs; and set categories:performance >= 0.90 to 'warn' level so Lighthouse CI never blocks merges with exit code 1.|||Giữ numberOfRuns=1 cho cả ngân sách byte lẫn TBT vì jsGzipKB=[660,2, 660,2, 660,2] chứng minh runner dùng chung GitHub Actions không có phương sai giữa các lượt; và đặt categories:performance >= 0,90 ở mức 'warn' để Lighthouse CI không bao giờ chặn merge bằng exit code 1."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right (Lesson 11.4 Demos 1 & 2, Sections 1 & 2): (1) Demo 1 proved why byte budgets are the anchor of CI performance gates: across 3 runs of PR #102, jsGzipKB stayed [660.2, 660.2, 660.2] (spread=0.0 KB -> 0% noise!) whereas timing metric TBT swung [101, 208, 198] ms (spread=107 ms!). From Lighthouse v10+, use resource-summary:script:size / resource-summary:image:size (measured in bytes, replacing legacy budget.json) paired with individual metric gates (LCP, TBT, CLS). Relying solely on composite categories:performance >= 0.90 is a classic trap: strong TBT/CLS can mask an LCP jump from 1.9s to 2.8s, and a 5-point noise swing hides what actually broke; (2) Demo 2 exposed a dangerous @lhci/cli default: assert.aggregationMethod defaults to 'optimistic' (takes the single BEST run!), which gave PR B (real regression [2173, 5484, 2471, 2572, 2881] ms) a FALSE PASS at 2,173 ms! Meanwhile 'pessimistic' (takes the single WORST run) gave Clean PR A ([2218, 1918, 1936, 1953, 1995] ms) a FALSE FAIL at 2,218 ms, and single run scored only 1/3. Only explicit aggregationMethod='median-run' (or 'median') with numberOfRuns=3 or 5 achieved 3/3 accuracy! C is the most tempting trap: assuming 'pessimistic' avoids false fails on clean PRs (it does the exact opposite — any 1 noisy spike fails a clean PR!).|||B đúng (Bài 11.4 Demo 1 & 2, Mục 1 & 2): (1) Demo 1 chứng minh vì sao ngân sách byte là mỏ neo của cổng hiệu năng CI: qua 3 lượt chạy PR #102, jsGzipKB đứng im [660,2, 660,2, 660,2] (spread=0,0 KB -> 0% nhiễu!) còn chỉ số thời gian TBT nhảy múa [101, 208, 198] ms (spread=107 ms!). Từ Lighthouse v10+, hãy dùng resource-summary:script:size / resource-summary:image:size (đơn vị byte, thay cho budget.json cũ) ghép cùng từng chỉ số riêng (LCP, TBT, CLS). Chỉ dựa vào điểm tổng hợp categories:performance >= 0,90 là bẫy kinh điển: TBT/CLS xanh có thể che mất LCP tụt từ 1,9s sang 2,8s, và khi điểm rớt cũng không biết hỏng ở đâu; (2) Demo 2 phơi bày mặc định nguy hiểm của @lhci/cli: assert.aggregationMethod mặc định là 'optimistic' (lấy đúng 1 lượt TỐT NHẤT!), làm lọt lưới PR B thoái lui ([2173, 5484, 2471, 2572, 2881] ms -> FALSE PASS ở 2.173 ms)! Ngược lại 'pessimistic' (lấy lượt TỆ NHẤT) chặn oan PR sạch A ([2218, 1918, 1936, 1953, 1995] ms -> FALSE FAIL ở 2.218 ms), còn chạy 1 lượt chỉ đúng 1/3. Chỉ khai báo tường minh aggregationMethod='median-run' (hoặc 'median') với numberOfRuns=3 hoặc 5 mới đạt 3/3 chính xác! C là bẫy hấp dẫn nhất: nhầm 'pessimistic' giúp tránh chặn oan PR sạch (thực tế ngược hẳn — chỉ 1 gai nhiễu là chặn oan ngay!)."
          },
          {
            "question": "(Numbers from Lesson 11.4 Demos 3 & 4 on macOS arm64, Node v26.8.1, single run; cuongthai.com & Cloudflare 18/11/2025 lessons.)\nYou roll out Lighthouse CI (collect -> assert -> upload) as a Required Check on a legacy app (baseline LCP=2,700 ms, JS=210 KB) and test PR gating + governance:\n- Demo 3 (lhci autorun across /, /rooms, /rooms/lab-a101, numberOfRuns=3, median):\n  PR #208 commit 1: /rooms JS=177.2 KB (+91.0 KB), Img=277.8 KB (+169.8 KB), LCP=3,074 ms, TBT=250 ms [warn], CLS=0.14 -> 4 error(s), 1 warning(s) -> EXIT CODE 1 (PR BLOCKED); writes lhci-report.json (1,574 B) + pr-comment.md.\n  PR #208 commit 2 (lazy chart + Intl + WebP + aspect-ratio): /rooms JS=86.2 KB, LCP=1,549 ms, TBT=61 ms, CLS=0.03 -> 0 errors -> EXIT CODE 0 (READY TO MERGE).\n- Demo 4 (Part A: 20 PRs on legacy baseline LCP=2,700 ms / JS=210 KB; Part B: lighthouserc.json tamper audit with CODEOWNERS=@org/perf-owners):\n  1. Strict Day-1 (2,500 ms / 180 KB): Blocked 19/20 | Real regressions caught=3/3 | Healthy PRs wrongly blocked=16/17!\n  2. Ratchet (baseline + 10%: 2,970 ms / 231 KB): Blocked 3/20 | Real regressions caught=3/3 | Healthy PRs wrongly blocked=0/17!\n  3. PR #412 (sneakily raised LCP 2,500 -> 4,500 & downgraded script:size error -> warn without owner) -> TAMPER_BLOCKED (exit=1); PR #413 (signed by @org/perf-owners) -> APPROVED_EXCEPTION (exit=0).\nA teammate proposes: 'Turn on Strict Day-1 (2,500 ms / 180 KB) immediately on the legacy app; upload staging reports to target: temporary-public-storage because it needs no server; attach a paths: [\"src/frontend/**\"] filter directly to the Required Check workflow; and append || true to lhci autorun if it ever blocks a deadline.'\nWhich production rollout plan is completely accurate?|||(Số đo từ Bài 11.4 Demo 3 & 4 trên macOS arm64, Node v26.8.1, một lần chạy; bài học cuongthai.com & Cloudflare 18/11/2025.)\nBạn triển khai Lighthouse CI (collect -> assert -> upload) làm Required Check trên ứng dụng cũ (mốc hiện tại LCP=2.700 ms, JS=210 KB) và thử chặn PR + kiểm soát cấu hình:\n- Demo 3 (lhci autorun qua /, /rooms, /rooms/lab-a101, numberOfRuns=3, median):\n  PR #208 commit 1: /rooms JS=177,2 KB (+91,0 KB), Img=277,8 KB (+169,8 KB), LCP=3.074 ms, TBT=250 ms [warn], CLS=0,14 -> 4 error(s), 1 warning(s) -> MÃ THOÁT 1 (CHẶN PR); xuất lhci-report.json (1.574 B) + pr-comment.md.\n  PR #208 commit 2 (lazy chart + Intl + WebP + aspect-ratio): /rooms JS=86,2 KB, LCP=1.549 ms, TBT=61 ms, CLS=0,03 -> 0 errors -> MÃ THOÁT 0 (SẴN SÀNG MERGE).\n- Demo 4 (Phần A: 20 PR trên mốc cũ LCP=2.700 ms / JS=210 KB; Phần B: kiểm toán sửa lén lighthouserc.json với CODEOWNERS=@org/perf-owners):\n  1. Siết chặt Ngày 1 (2.500 ms / 180 KB): Chặn 19/20 | Bắt thoái lui thật=3/3 | Chặn oan PR lành mạnh=16/17!\n  2. Bánh cóc (mốc + 10%: 2.970 ms / 231 KB): Chặn 3/20 | Bắt thoái lui thật=3/3 | Chặn oan PR lành mạnh=0/17!\n  3. PR #412 (sửa lén nâng LCP 2.500 -> 4.500 & hạ script:size từ error -> warn không có owner) -> TAMPER_BLOCKED (exit=1); PR #413 (có @org/perf-owners duyệt) -> APPROVED_EXCEPTION (exit=0).\nĐồng đội đề xuất: 'Bật ngay ngưỡng chặt Ngày 1 (2.500 ms / 180 KB) lên ứng dụng cũ; đẩy báo cáo staging lên target: temporary-public-storage cho đỡ tốn server; gắn bộ lọc paths: [\"src/frontend/**\"] thẳng vào workflow đang là Required Check; và nối thêm || true vào lệnh lhci autorun nếu có deadline gấp.'\nKế hoạch triển khai production nào hoàn toàn CHÍNH XÁC?",
            "options": [
              "Enforce Strict Day-1 (2,500 ms / 180 KB) immediately so unrelated PRs are forced to pay down legacy debt; append || true during sprint crunches so merges stay green; and use temporary-public-storage safely because reports expire after 7 days without leaking internal staging URLs.|||Áp ngay Siết chặt Ngày 1 (2.500 ms / 180 KB) để ép mọi PR bất kỳ phải trả nợ kỹ thuật cũ; nối || true lúc chạy nước rút cho merge luôn xanh; và dùng temporary-public-storage an toàn vì báo cáo tự xoá sau 7 ngày không lộ URL staging nội bộ.",
              "Upload authenticated staging runs to target: temporary-public-storage and attach paths: [\"src/frontend/**\"] directly on the Required Check workflow so backend-only PRs skip LHCI and auto-merge cleanly; skip CODEOWNERS on lighthouserc.json because Git blame already records edits.|||Đẩy báo cáo staging có đăng nhập lên target: temporary-public-storage và gắn thẳng paths: [\"src/frontend/**\"] vào workflow Required Check để PR chỉ sửa backend tự bỏ qua LHCI và merge gọn; bỏ CODEOWNERS cho lighthouserc.json vì Git blame vốn đã lưu vết sửa.",
              "Measure only the homepage (/) so regressions on /rooms never slow CI down; keep all assertions at 'warn' permanently so lhci autorun always exits 0; and rely on Lighthouse CI alone without RUM because green synthetic LHCI guarantees green field CrUX across every network.|||Chỉ đo mỗi trang chủ (/) để lỗi trên /rooms không làm chậm CI; giữ mọi assertion ở mức 'warn' vĩnh viễn để lhci autorun luôn trả exit 0; và chỉ cần Lighthouse CI không cần RUM vì LHCI phòng lab xanh đảm bảo CrUX thực địa xanh trên mọi mạng.",
              "Use a +10% Ratchet Budget (0/17 false blocks vs 16/17 under Strict Day-1, tightening after sprints); guard lighthouserc.json with CODEOWNERS (never || true); upload to private filesystem + actions/upload-artifact (if: always(), not temporary-public-storage); audit key routes; and never put paths: on a Required Check.|||Dùng ngân sách bánh cóc +10% (0/17 chặn oan vs 16/17 ở Ngày 1, siết dần sau sprint); khoá lighthouserc.json bằng CODEOWNERS (cấm || true); lưu artifact riêng tư filesystem + actions/upload-artifact (if: always(), cấm temporary-public-storage); đo nhiều route; và cấm gắn paths: vào Required Check."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right (Lesson 11.4 Demos 3 & 4, Sections 3–5): (1) Demo 4 Part A proved why Strict Day-1 kills team adoption on a legacy app (baseline 2,700 ms / 210 KB): setting Google's ideal 2,500 ms / 180 KB immediately blocked 16/17 completely healthy PRs (19/20 total!), causing developers to bypass or disable the gate. A Ratchet Budget (baseline + 10%: 2,970 ms / 231 KB) caught 3/3 real regressions with 0/17 false blocks — and as optimization sprints bring baseline down, you ratchet the ceiling tighter; (2) Governance & CI hygiene: protect lighthouserc.json with .github/CODEOWNERS (Demo 4 Part B: caught sneaky PR #412 raising LCP 2,500->4,500 & downgrading script:size to warn, while approving signed PR #413), NEVER append '|| true' (which silences exit code 1!), NEVER upload private/staging screenshots and payloads to 'temporary-public-storage' (anyone with the link can view them — use 'target: filesystem' + 'actions/upload-artifact' with 'if: always()' or a self-hosted private LHCI Server), test multiple key routes (Demo 3 caught PR #208 only on /rooms while / stayed PASS!), and NEVER attach a workflow-level 'paths:' filter to a Required Status Check on GitHub Actions (backend-only PRs never trigger the workflow, leaving the required check stuck at 'Expected' forever!). Remember also that green LHCI in lab does NOT guarantee green CrUX in the field (network/cache/device differences) — pair LHCI with RUM! B is the most tempting trap: thinking a 'paths:' filter makes Required Checks auto-pass on backend PRs (in GitHub Actions, skipped workflow-level runs leave Required Checks stuck in Expected forever) and underestimating the public-leak risk of 'temporary-public-storage'.|||D đúng (Bài 11.4 Demo 3 & 4, Mục 3–5): (1) Demo 4 Phần A chứng minh vì sao Siết chặt Ngày 1 giết chết sự hợp tác trên dự án cũ (mốc 2.700 ms / 210 KB): áp thẳng ngưỡng đẹp 2.500 ms / 180 KB chặn oan tới 16/17 PR lành mạnh (tổng 19/20!), khiến đội tìm cách tắt cổng. Ngân sách bánh cóc (mốc + 10%: 2.970 ms / 231 KB) bắt trọn 3/3 thoái lui thật mà chặn oan 0/17 — sau mỗi sprint tối ưu lại siết trần chặt thêm một nấc; (2) Quản trị và vệ sinh CI: bảo vệ lighthouserc.json bằng .github/CODEOWNERS (Demo 4 Phần B: chặn PR #412 sửa lén nâng LCP 2.500->4.500 & hạ script:size xuống warn, nhưng cho qua PR #413 có ký duyệt), CẤM nối '|| true' (nuốt mất mã thoát 1!), CẤM đẩy báo cáo/ảnh chụp staging nội bộ lên 'temporary-public-storage' (ai có link đều xem được công khai — phải dùng 'target: filesystem' + 'actions/upload-artifact' kèm 'if: always()' hoặc LHCI Server riêng), đo nhiều route trọng yếu (Demo 3 chỉ bắt được PR #208 ở /rooms còn / vẫn PASS!), và CẤM gắn bộ lọc 'paths:' cấp workflow lên Required Status Check của GitHub Actions (PR chỉ sửa backend sẽ không kích hoạt workflow và treo vĩnh viễn ở trạng thái Expected!). Cũng nhớ LHCI xanh trong lab KHÔNG đảm bảo CrUX xanh ngoài thực địa — luôn ghép LHCI với RUM! B là bẫy hấp dẫn nhất: tưởng gắn 'paths:' sẽ giúp Required Check tự qua trên PR backend (trên GitHub Actions nó làm PR treo vĩnh viễn ở Expected) và xem nhẹ rủi ro lộ dữ liệu công khai của 'temporary-public-storage'."
          }
        ]
      },
    },
  ],
};
