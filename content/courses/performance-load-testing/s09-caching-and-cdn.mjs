/**
 * performance-load-testing — Chapter 9 — Caching and CDN / Chương 9 — Cache và CDN
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-performance-load-testing/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-28T04:53. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 9 — Caching and CDN|||Chương 9 — Cache và CDN",
  description: "Request nhanh nhất là request không phải chạy tới backend.",
  lessons: [
    {
      title: "9.1 — Where to cache: browser, CDN, nginx, application, database|||9.1 — Cache ở đâu: trình duyệt, CDN, nginx, ứng dụng, cơ sở dữ liệu",
      slug: "perf-9-1-tang-cache",
      type: "LESSON",
      isFreePreview: true,
      description: "Đo thực tế 5 tầng cache (trình duyệt, CDN, reverse proxy, ứng dụng/Redis, PostgreSQL shared_buffers) trên cùng một endpoint LabFlow, tối ưu p99 bằng stale-while-revalidate và Vary, chặn rò rỉ dữ liệu cá nhân ở biên bằng kiến trúc tách Vỏ công khai + Lớp cá nhân, và lập sơ đồ tầng cache hoàn chỉnh cho cuongthai.com.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 9 &middot; Lesson 9.1 &middot; Caching and CDN</span>
<h2>The fastest request is the one your backend never sees — and every cache layer trades freshness for speed</h2>
<p class="lead">In Chapter 8 you tuned PostgreSQL indexes, eliminated N+1 storms, sized connection pools, and broke hot-row locks (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-5-phan-trang-khoa">Lesson 8.5</a>). Yet even a well-indexed query running 100% inside PostgreSQL RAM still burns CPU on every single call. Chapter 9 starts from a simple rule: <strong>the fastest request is the one that never reaches your database — or even your backend server.</strong> In this lesson you will measure all <strong>five cache layers</strong> (Browser, CDN Edge, HTTP Reverse Proxy/nginx, Application RAM &amp; Redis, and PostgreSQL <code>shared_buffers</code>) on the exact same LabFlow catalog endpoint — watching Redis jump throughput <strong>42.4&times;</strong> over PostgreSQL RAM, a reverse proxy serve <strong>30,427 requests with 0 backend hits</strong>, and network RTT prove why a CDN 3 ms away beats an origin Redis hit 20 ms away (Demo 1); then use <code>stale-while-revalidate</code> to cut expiry-cliff <code>p99</code> by <strong>50.6&times;</strong> while catching two fatal <code>Vary</code> header traps (Demo 2); expose cross-user PII leaks and <strong>Web Cache Deception</strong> at the edge before fixing them with the <strong>Public Shell + Private Overlay</strong> split for <strong>4.2&times; higher RPS</strong> and <strong>42.7&times; less VPS bandwidth</strong> with zero leaks (Demo 3); and map every cache layer cleanly onto <strong>cuongthai.com</strong>.</p>

<h3>1. Five cache layers along a request path: each layer has its own freshness and its own cost (Demo 1)</h3>

<p>When a student opens a course catalog page, their request does not jump directly from Chrome into PostgreSQL. It crosses <strong>five distinct layers</strong> — and <em>every single one of them</em> can hold a cache, each with a completely different latency, blast radius, freshness guarantee, and operational cost.</p>

<p>Picture our <strong>lunchtime pho shop</strong> on a busy weekday:</p>
<ul>
  <li><strong>Layer 1 — Browser Cache (client device):</strong> the customer already snapped a photo of today&#39;s menu on their phone. Looking at the photo takes <strong>0 ms</strong> and zero trips outside — the pho shop does not even know the customer checked! The catch: if you change a price at noon, you cannot reach into the customer&#39;s pocket to edit their photo until its expiry passes.</li>
  <li><strong>Layer 2 — CDN Edge Cache (e.g. Cloudflare POP near the user):</strong> a small street kiosk right outside the university gate handing out today&#39;s menu flyers and pre-packed side bowls. Thousands of students grab flyers in <strong>3 ms</strong> without anyone taking a bus downtown to the main restaurant.</li>
  <li><strong>Layer 3 — Reverse Proxy Cache (nginx <code>proxy_cache</code> at your VPS front door):</strong> a service counter right inside your restaurant&#39;s front door holding pre-poured iced tea and herb plates. Customers still walk downtown to your street (paying WAN RTT), but the waiters and kitchen never get disturbed.</li>
  <li><strong>Layer 4 — Application Cache (Redis shared across app containers, or in-process RAM LRU):</strong> the big simmering broth pot inside the kitchen. The chef ladles soup in <strong>1 ms</strong> instead of boiling beef bones from scratch for 18 ms — fast, and easy for the kitchen to replace immediately when a recipe changes, <em>but</em> the request still entered your app server.</li>
  <li><strong>Layer 5 — Database Cache (PostgreSQL <code>shared_buffers</code> + OS page cache):</strong> the raw ingredients are sitting on the chopping board (RAM) instead of locked inside the walk-in freezer (SSD disk). That saves disk I/O, <strong>but PostgreSQL still has to parse SQL, scan 60,000 rows in memory, aggregate, and serialize JSON on every single request!</strong></li>
</ul>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">L1 &middot; Browser Cache</span><span class="lz-v"><strong>Private (1 user).</strong> Fastest (~0 ms, 0 network bytes). Hardest to invalidate once <code>max-age</code> is sent — server has no purge button into user devices.</span></div>
<div class="lz-layer"><span class="lz-k">L2 &middot; CDN Edge (Cloudflare)</span><span class="lz-v"><strong>Shared (all users at a POP).</strong> Very low WAN RTT (~2&ndash;15 ms), shields VPS CPU &amp; bandwidth. Only safe for <strong>strictly public</strong> content; purge is global &amp; eventually consistent.</span></div>
<div class="lz-layer"><span class="lz-k">L3 &middot; Reverse Proxy (nginx)</span><span class="lz-v"><strong>Shared (per VPS).</strong> Pays full user&rarr;VPS RTT, but serves static/public responses from disk/RAM with <strong>0 hits</strong> to Node.js/Spring Boot or DB. Easy local purge.</span></div>
<div class="lz-layer"><span class="lz-k">L4 &middot; Application (RAM / Redis)</span><span class="lz-v"><strong>In-process RAM</strong> (per container, sub-ms, inconsistent across replicas) or <strong>Redis</strong> (shared across containers, ~0.5&ndash;1.5 ms LAN). Can safely cache <strong>per-user</strong> data keyed by <code>userId</code> and invalidate immediately on writes.</span></div>
<div class="lz-layer"><span class="lz-k">L5 &middot; Database (<code>shared_buffers</code>)</span><span class="lz-v"><strong>Automatic inside PostgreSQL + OS page cache.</strong> Always fresh (ACID) and avoids slow disk reads — but every query still pays SQL parsing, connection pool slots, aggregation CPU, and network round-trips.</span></div>
</div>

<table>
<thead>
<tr><th>Layer</th><th>Who shares it?</th><th>Typical latency</th><th>Can cache per-user data?</th><th>Freshness / Invalidation</th><th>Primary cost saved</th></tr>
</thead>
<tbody>
<tr>
  <td><strong>L1. Browser</strong></td>
  <td>Single user device</td>
  <td>~0 ms (0 RTT)</td>
  <td>Yes (<code>private</code>)</td>
  <td>Hardest (wait for <code>max-age</code> or revalidate via <code>ETag</code>)</td>
  <td>All network RTT + bandwidth + CDN + VPS</td>
</tr>
<tr>
  <td><strong>L2. CDN Edge</strong></td>
  <td>All users near POP</td>
  <td>~2&ndash;15 ms (edge RTT)</td>
  <td><strong>NEVER</strong> (leaks PII!)</td>
  <td>Medium (<code>s-maxage</code>, SWR, CDN Purge API, versioned URLs)</td>
  <td>Origin bandwidth + VPS CPU + cross-region RTT</td>
</tr>
<tr>
  <td><strong>L3. nginx <code>proxy_cache</code></strong></td>
  <td>All users hitting VPS</td>
  <td>Origin RTT + &lt;1 ms</td>
  <td><strong>NO</strong> (unless keyed safely; rarely worth risk)</td>
  <td>Easy (TTL, local purge/bypass)</td>
  <td>App runtime CPU (Node/JVM) + DB load</td>
</tr>
<tr>
  <td><strong>L4. App RAM / Redis</strong></td>
  <td>1 process (RAM) / fleet (Redis)</td>
  <td>Origin RTT + 0.5&ndash;2 ms</td>
  <td><strong>Yes</strong> (explicit <code>user:{id}:*</code> key)</td>
  <td>Easiest (<code>DEL</code>/update on write, short TTL)</td>
  <td>PostgreSQL CPU, locks &amp; pool slots</td>
</tr>
<tr>
  <td><strong>L5. PG <code>shared_buffers</code></strong></td>
  <td>All DB connections</td>
  <td>Origin RTT + SQL time</td>
  <td>Yes (native tables)</td>
  <td><strong>100% fresh</strong> (ACID MVCC)</td>
  <td>SSD/NVMe disk I/O only (not SQL CPU!)</td>
</tr>
</tbody>
</table>

<p>Never take a cache hierarchy table on faith — let us <strong>measure all five layers</strong> on the exact same LabFlow endpoint! Demo 1 starts a real <strong>PostgreSQL 14</strong> cluster (200 lab rooms + 60,000 bookings, <code>shared_buffers=64MB</code>) and a real <strong>Redis 8.2.2</strong> server, warms PostgreSQL so <code>lab_bookings</code> sits almost entirely in RAM, and benchmarks the exact same Top-20 rooms aggregation endpoint across every layer under <strong>16 concurrent HTTP clients</strong> (closed model, 1,200 ms per layer on <code>127.0.0.1</code>). Then Part B adds a realistic simulated WAN delay (<strong>20 ms</strong> client&rarr;VPS origin RTT vs <strong>3 ms</strong> client&rarr;nearby CDN edge RTT) so you can see why local loopback numbers alone hide the biggest win of browser and CDN caching. <em>Note: Demo 1 requires <code>cong-cu/pg-tam.mjs</code> and <code>cong-cu/redis-tam.mjs</code> from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Lesson 0.3 — Building the lab</a>, plus <code>chay/perf-9-1-tang-cache/pg-wire.mjs</code>.</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-9-1-tang-cache/01-do-5-tang-cache.mjs (core SQL &amp; multi-layer routes excerpt)</span>
const CATALOG_SQL = &#96;
  SELECT r.id, r.code, r.building, r.capacity,
         COUNT(b.id) FILTER (WHERE b.status = &#39;confirmed&#39;) AS active_bookings,
         COUNT(b.id) FILTER (WHERE b.status = &#39;cancelled&#39;) AS cancelled_bookings
  FROM lab_rooms r
  LEFT JOIN lab_bookings b ON b.room_id = r.id
  GROUP BY r.id, r.code, r.building, r.capacity
  ORDER BY active_bookings DESC, r.id ASC
  LIMIT 20;
&#96;;

<span class="tok-comment">// L5: Direct PostgreSQL (warm shared_buffers) -&gt; parses &amp; aggregates 60,000 rows every request</span>
<span class="tok-comment">// L4a: Redis GET/SET (TTL 30s) -&gt; shared across containers, 0 DB queries on HIT</span>
<span class="tok-comment">// L4b: In-process Buffer Map (TTL 30s) -&gt; skips Redis TCP hop + JSON.stringify</span>
<span class="tok-comment">// L3: HTTP Reverse Proxy (reads Cache-Control: public, max-age=10, s-maxage=30) -&gt; 0 backend hits</span>
<span class="tok-comment">// L1: Browser local cache (max-age fresh) -&gt; 0 network calls</span></code></pre>

<p>Run Demo 1 locally (~8 seconds):</p>
<pre><code class="language-bash">node chay/perf-9-1-tang-cache/01-do-5-tang-cache.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, PostgreSQL 14.19, Redis 8.2.2, one run — numbers on your machine will differ):</p>

<div class="out">=== DEMO 1: DO 5 TANG CACHE TREN CUNG 1 ENDPOINT DANH MUC LABFLOW ===
Env: darwin arm64 | Node v26.8.1 | PostgreSQL 14.19 (Homebrew) | Redis 8.2.2
Du lieu: 200 phong + 60,000 luot dat | EXPLAIN PG (shared_buffers am): Execution Time: 18.311 ms | Buffers: shared hit=450
Tai Part A: 16 client dong thoi, mo hinh dong, 1200ms/tang (127.0.0.1 loopback)

--- PHAN A: THONG LUONG &amp; DO TRE TREN 127.0.0.1 (CHUA TINH MANG WAN) ---
Tang cache                           |       RPS |   p50 ms |   p95 ms |   p99 ms |  DB hit | App hit |    KB/s
-------------------------------------+-----------+----------+----------+----------+---------+---------+--------
L5. PG shared_buffers (khong cache)  |     397.7 |    38.26 |    57.27 |    68.55 |     493 |      493 |      917
L4a. Redis cache (chia se VPS)       |   16864.8 |     0.87 |     1.36 |     2.02 |       0 |    20245 |    38901
L4b. App in-process RAM (Buffer)     |   27095.7 |     0.59 |     0.70 |     0.82 |       0 |    32524 |    62500
L3. HTTP Reverse Proxy (HIT)         |   25348.2 |     0.61 |     0.77 |     0.93 |       0 |        0 |    58469
L1. Browser cache (max-age tuoi)     | 6303557.7 |     0.00 |     0.00 |     0.00 |       0 |        0 |        0

PG shared_buffers hit ratio (lab_bookings): 99.86% (hit=310463, disk_read=444)
=&gt; Redis vs PG khong cache: RPS tang 42.4x, p95 giam 42.2x, DB queries giam xuong 0!
=&gt; HTTP Proxy HIT: backend Node nhan 0 request trong luc phuc vu 30427 luot!

--- PHAN B: DO TRE NGUOI DUNG CAM NHAN (GIA LAP RTT: VPS ORIGIN=20ms, CDN EDGE=3ms) ---
1. Origin PG (khong cache) + 20ms RTT  | p50= 36.97 ms | p95= 39.93 ms | body=2362 B
2. Origin Redis HIT + 20ms RTT         | p50= 21.91 ms | p95= 22.86 ms | body=2362 B
3. Origin 304 ETag + 20ms RTT (0 byte) | p50= 21.83 ms | p95= 22.44 ms | body=   0 B
4. CDN Edge HIT + 3ms RTT (gan user)   | p50=  4.04 ms | p95=  4.16 ms | body=2362 B
5. Browser cache HIT + 0ms RTT         | p50=  0.00 ms | p95=  0.01 ms | body=   0 B</div>

<p>Read Part A and Part B together — four concrete engineering insights jump straight off the screen:</p>
<ol>
  <li><strong>A <code>99.86%</code> PostgreSQL <code>shared_buffers</code> hit ratio does NOT mean your endpoint is fast:</strong> Look at <code>EXPLAIN</code> — <code>Buffers: shared hit=450</code> (zero disk reads!) yet <code>Execution Time: 18.311 ms</code>. Under 16 concurrent clients, L5 capped out at <strong>397.7 RPS</strong> (<code>p95 = 57.27 ms</code>) because scanning and aggregating 60,000 rows in RAM still saturates PostgreSQL CPU (see <a href="/courses/postgresql/learn?lessonSlug=postgresql-10-4-buffers-tinh-chinh">PostgreSQL 10.4 — BUFFERS</a> for how buffer hits work internally). Moving the precomputed catalog result one layer up to <strong>Redis (L4a)</strong> jumped throughput <strong>42.4&times;</strong> (<code>16,864.8 RPS</code>), slashed <code>p95</code> <strong>42.2&times;</strong> (<code>1.36 ms</code>), and cut DB queries from <code>493</code> down to <strong><code>0</code></strong>!</li>
  <li><strong>In-process RAM (L4b) beats Redis on a single process — at a steep operational price:</strong> Pre-serializing the JSON into a Node <code>Buffer</code> pushed throughput to <strong>27,095.7 RPS</strong> (<code>p95 = 0.70 ms</code>) by eliminating both the Redis loopback hop and <code>JSON.stringify</code>. However, an in-process <code>Map</code> is trapped inside one container: if you run 3 Express containers, User A updates a room on Container 1 while Containers 2 and 3 keep serving stale RAM, and an unbounded <code>Map</code> quickly triggers V8 heap OOM! Reserve in-process RAM caches for tiny, bounded (LRU), read-mostly reference data with very short TTLs (2&ndash;10 s), and use Redis for shared app cache (deep dive in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-2-neu-da-hoc-redis">Lesson 9.2</a>).</li>
  <li><strong>Reverse Proxy cache (L3) frees your entire application runtime:</strong> Serving from the HTTP proxy hit <strong>25,348.2 RPS</strong> (<code>p95 = 0.77 ms</code>) while <strong>Node.js received literally <code>0</code> requests</strong> out of <code>30,427</code> served! On a single 6 GB VPS, that leaves Node.js CPU completely free for writes, logins, and authenticated APIs.</li>
  <li><strong>Part B reveals why physics beats backend speed:</strong> Look at Row 2 vs Row 4. Even though Redis answered in <code>0.87 ms</code>, a user 20 ms away from the VPS still waited <strong><code>22.86 ms</code> (p95)</strong> — and an origin <strong><code>304 Not Modified</code></strong> saved 2,362 bytes of bandwidth (<code>0 B</code>) yet <em>still</em> waited <strong><code>22.44 ms</code></strong> for the network round-trip! Moving that public response to a <strong>CDN Edge 3 ms away</strong> cut user-perceived <code>p95</code> <strong>5.5&times;</strong> down to <strong><code>4.16 ms</code></strong>, and a fresh <strong>Browser Cache HIT</strong> dropped it to <strong><code>0.01 ms</code> and <code>0 B</code></strong>.</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Trap — optimizing Redis from 1.2 ms down to 0.4 ms while ignoring 20&ndash;150 ms of network RTT, OR storing an unbounded cache inside Node.js RAM.</strong> Shaving 0.8 ms off a backend Redis call changes a 22.8 ms user request to 22.0 ms (invisible to humans!), whereas moving public assets/pages to Browser + CDN cache drops latency to 0&ndash;4 ms AND removes load from your VPS entirely. Conversely, stuffing thousands of large responses into a plain JavaScript <code>Map</code> inside Node.js without a strict max-size LRU eviction policy turns a &quot;speedup&quot; into a slow-motion memory leak and OOM crash (<code>exit 137</code>).</p></div>

<h3>2. Steering multiple layers with HTTP headers: <code>Cache-Control</code>, <code>ETag</code>, <code>s-maxage</code>, <code>stale-while-revalidate</code> and <code>Vary</code> (Demo 2)</h3>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/api-design/learn?lessonSlug=api-9-1-cache">API Design 9.1 — HTTP caching for APIs: Cache-Control, ETag and 304</a> and <a href="/courses/deploy-vps/learn?lessonSlug=deploy-12-4-cdn-tep-tinh">Deploy VPS 12.4 — CDN and static files: cache headers, content-hashed names and object storage</a> (plus <a href="/courses/nginx/learn?lessonSlug=nginx-4-2-etag-va-bo-dem">Nginx 4.2</a> and <a href="/courses/nginx/learn?lessonSlug=nginx-5-1-bat-bo-dem">Nginx 5.1</a>): what <code>public</code>, <code>private</code>, <code>no-cache</code>, <code>no-store</code>, and <code>immutable</code> mean, how <code>ETag</code> / <code>If-None-Match</code> returns <code>304 Not Modified</code>, why versioned/hashed filenames beat CDN purge, and why Express&#39;s automatic ETag saves bytes but not DB queries. Here we do <strong>not</strong> repeat those fundamentals — we focus on <strong>multi-layer header coordination under load</strong>: splitting browser vs CDN TTLs with <code>s-maxage</code>, flattening expiry-cliff <code>p99</code> spikes with <code>stale-while-revalidate</code>, and measuring how a wrong <code>Vary</code> header corrupts responses or collapses CDN hit ratio to 0%.</p></div>

<p><strong>Need a 30-second multi-layer header cheat sheet?</strong> A single HTTP response passes through <em>both</em> shared caches (CDN, nginx) and the user&#39;s private browser cache. HTTP gives you precision steering knobs so each layer behaves differently:</p>

<table>
<thead>
<tr><th>Header / Directive</th><th>Who obeys it?</th><th>What it controls in a multi-layer chain</th></tr>
</thead>
<tbody>
<tr>
  <td><code>max-age=60</code></td>
  <td>Browser + Shared caches</td>
  <td>Response stays fresh for 60 seconds everywhere (unless overridden for shared caches by <code>s-maxage</code>).</td>
</tr>
<tr>
  <td><code>s-maxage=300</code></td>
  <td><strong>Shared caches ONLY</strong> (CDN, nginx)</td>
  <td>Overrides <code>max-age</code> at shared layers! E.g. <code>public, max-age=30, s-maxage=300</code> lets browsers revalidate every 30 s while Cloudflare shields your VPS for 5 minutes.</td>
</tr>
<tr>
  <td><code>stale-while-revalidate=60</code></td>
  <td>Modern browsers + CDNs</td>
  <td>After TTL expires, serve the slightly stale copy <strong>immediately</strong> (&lt;1 ms!) for up to 60 s while triggering ONE asynchronous refresh to origin in the background — eliminating expiry-cliff <code>p99</code> spikes!</td>
</tr>
<tr>
  <td><code>stale-if-error=300</code></td>
  <td>CDNs / reverse proxies</td>
  <td>If origin returns <code>5xx</code> or times out during refresh, keep serving the stale copy for 5 more minutes instead of showing users a 502/524 error page.</td>
</tr>
<tr>
  <td><code>ETag</code> + <code>If-None-Match</code></td>
  <td>Browser &harr; CDN &harr; Origin</td>
  <td>Conditional revalidation after expiry: returns <code>304 Not Modified</code> (0 body bytes). Remember Demo 1 Part B: saves bandwidth (and origin CPU if checked before DB), but <strong>still pays 1 full network RTT</strong>.</td>
</tr>
<tr>
  <td><code>Vary: Accept-Encoding</code></td>
  <td>Shared caches (CDN, nginx)</td>
  <td>Adds listed request header(s) into the cache key so gzip and plain responses stay separate. Listing high-cardinality headers like <code>User-Agent</code> shatters the cache into useless shards!</td>
</tr>
<tr>
  <td><code>Age: 42</code></td>
  <td>Diagnostic header added by cache</td>
  <td>Seconds this response has already been sitting inside the proxy/CDN cache. Essential when debugging &quot;why did I see old data?&quot;</td>
</tr>
</tbody>
</table>

<p>Watch what happens to your <strong>tail latency (<code>p99</code>)</strong> every time a popular CDN key expires under steady traffic:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Hard Expiry (no SWR)</span><span class="lz-t"><code>public, s-maxage=60</code></span><span class="lz-d">For 59.9 s, requests get <code>HIT</code> (~0.4 ms). At second 60.0, the key expires — the unlucky user stalls for the full origin query (60+ ms), creating a sharp periodic <strong><code>p99</code> spike</strong>!</span></div>
<div class="lz-step"><span class="lz-k">Background Refresh (SWR)</span><span class="lz-t"><code>public, s-maxage=60, stale-while-revalidate=30</code></span><span class="lz-d">At second 60.0, the edge returns <code>STALE</code> immediately (~0.4 ms) AND fires ONE background refresh to origin. Next user gets fresh v2 — <strong>zero user-visible stall!</strong></span></div>
<div class="lz-step"><span class="lz-k">Key Discipline (<code>Vary</code>)</span><span class="lz-t"><code>Vary: Accept-Encoding</code> only</span><span class="lz-d">Keeps cache keys small (gzip/br/plain = 2&ndash;3 variants per URL) so hit ratio stays ~98% instead of fragmenting to 0% under <code>Vary: User-Agent</code>.</span></div>
</div>

<p>Demo 2 proves both effects live with a real RFC-9111-style Node HTTP edge proxy in front of a 60 ms origin API (using <code>TTL = 1s</code> so 125 requests over 2.5 seconds cross two full expiry boundaries), followed by a live test of missing <code>Vary: Accept-Encoding</code> vs proper <code>Vary: Accept-Encoding</code> vs destructive <code>Vary: User-Agent</code> across 50 distinct devices:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-9-1-tang-cache/02-header-cache-control-etag-swr.mjs (edge SWR + Vary logic excerpt)</span>
if (entry &amp;&amp; now &lt; entry.freshUntil) {
  edgeStats.hit++;
  res.writeHead(entry.status, { ...entry.headers, &#39;age&#39;: String(Math.floor((now - entry.storedAt) / 1000)), &#39;x-edge-cache&#39;: &#39;HIT&#39; });
  return res.end(entry.buf);
}
if (entry &amp;&amp; now &lt; entry.staleUntil) {
  edgeStats.stale++;
  const refreshKey = &#96;&#36;{req.url}::&#36;{vKey}&#96;;
  if (!inFlightRefresh.has(refreshKey)) {
    inFlightRefresh.add(refreshKey);
    fetchFromOrigin(req.url, req.headers).finally(() =&gt; inFlightRefresh.delete(refreshKey));
  }
  res.writeHead(entry.status, { ...entry.headers, &#39;x-edge-cache&#39;: &#39;STALE&#39; });
  return res.end(entry.buf);
}</code></pre>

<p>Run Demo 2 locally (~6 seconds):</p>
<pre><code class="language-bash">node chay/perf-9-1-tang-cache/02-header-cache-control-etag-swr.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, one run — numbers on your machine will differ):</p>

<div class="out">=== DEMO 2: STALE-WHILE-REVALIDATE CHAN VACH DA P99 &amp; BAY HEADER VARY ===
Env: darwin arm64 | Node v26.8.1 | Origin latency=60ms | TTL=1s

--- PHAN A: HET HAN CUNG (max-age=1) VS STALE-WHILE-REVALIDATE (SWR=5) QUA 2 MOC HET HAN ---
1. Het han cung (khong SWR)          | p50= 0.38ms | p95= 0.68ms | p99= 61.22ms | max= 63.2ms | HIT=123 STALE=0 MISS=3 | origin=3
2. Co stale-while-revalidate=5       | p50= 0.38ms | p95= 0.55ms | p99=  1.21ms | max=  2.2ms | HIT=119 STALE=6 MISS=1 | origin=3

--- PHAN B: HEADER VARY — THIEU VARY HONG BYTE, VARY: USER-AGENT GIET TI LE TRUNG ---
Thieu Vary: Accept-Encoding -&gt; Client A (gzip): MISS (81B, ce=gzip)
Thieu Vary: Accept-Encoding -&gt; Client B (identity): HIT (ce=gzip, JSON parse OK=false!)
Dung Vary: Accept-Encoding (50 User-Agent khac nhau): HIT=49/50 (98.0%), origin=1
Sai Vary: User-Agent (50 User-Agent khac nhau):       HIT=0/50 (0.0%), origin=50 (vo cache hoan toan!)</div>

<p>Look at how crisp those two measurements are:</p>
<ul>
  <li><strong>Part A — <code>stale-while-revalidate</code> crushed <code>p99</code> by 50.6&times; with zero extra origin load:</strong> Both runs hit origin exactly <strong><code>3</code> times</strong> across 125 requests. Without SWR, <code>p50</code> looked gorgeous (<code>0.38 ms</code>) while <strong><code>p99</code> spiked to <code>61.22 ms</code></strong> (<code>max = 63.2 ms</code>) right on the two TTL boundaries. Turning on <code>stale-while-revalidate=5</code> served 6 instant <code>STALE</code> responses while refreshing quietly in the background — dropping <strong><code>p99</code> from <code>61.22 ms</code> down to <code>1.21 ms</code></strong> (and <code>max</code> from <code>63.2 ms</code> to <code>2.2 ms</code>)! Note the trade-off: up to 6 requests during the 60 ms background refresh saw version <code>N</code> instead of <code>N+1</code> — totally acceptable for course catalogs, blog posts, and product listings, and unacceptable for bank balances!</li>
  <li><strong>Part B — The two opposite <code>Vary</code> mistakes:</strong>
    <ul>
      <li><em>Too little <code>Vary</code> (omitting <code>Vary: Accept-Encoding</code>):</em> Client A asked for <code>gzip</code> and cached 81 compressed bytes; Client B asked for plain <code>identity</code> and got a <code>HIT</code> containing raw gzipped binary — <strong><code>JSON parse OK=false!</code></strong></li>
      <li><em>Too much <code>Vary</code> (setting <code>Vary: User-Agent</code>):</em> 50 visitors with slightly different Chrome/Safari/OS strings created <strong>50 separate cache keys</strong> — collapsing edge hit ratio from <strong><code>98.0%</code> (1 origin call)</strong> down to <strong><code>0.0%</code> (50 origin calls)!</strong> This is one of the sneakiest production performance bugs: your response says <code>Cache-Control: public, s-maxage=300</code>, yet origin CPU stays pinned at 100% because a library or framework injected <code>Vary: User-Agent</code> or <code>Vary: Cookie</code>!</li>
    </ul>
  </li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — trusting <code>Cache-Control: public</code> when a framework or middleware quietly injects <code>Vary: Cookie</code> or <code>Vary: User-Agent</code>, or forgets <code>Vary: Accept-Encoding</code>.</strong> Whenever a public endpoint has a mysteriously low CDN hit ratio despite long TTLs, run <code>curl -sI</code> and inspect the <code>Vary</code> header immediately! Keep <code>Vary</code> strictly limited to low-cardinality content-negotiation headers (typically <code>Accept-Encoding</code>, and <code>Accept-Language</code> only if normalized to 2&ndash;3 canonical languages like <code>en</code>/<code>vi</code> at the edge).</p></div>

<h3>3. Per-user data must never be cached at the edge — leaks, Web Cache Deception, and the Public Shell + Private Overlay split (Demo 3)</h3>

<p>The #1 security rule of multi-layer caching is non-negotiable: <strong>NEVER cache per-user (authenticated or personalized) responses in a shared cache (CDN edge or shared nginx <code>proxy_cache</code>).</strong> In <a href="/courses/api-design/learn?lessonSlug=api-9-1-cache">API Design 9.1</a> (and <a href="/courses/nginx/learn?lessonSlug=nginx-5-2-cai-gi-duoc-cache">Nginx 5.2</a>), you saw how marking an <code>Authorization</code>-bearing booking list as <code>public</code> handed one student&#39;s records to another. In real full-stack web apps like <strong>cuongthai.com</strong> or <strong>LabFlow</strong>, the trap is even subtler — because most real pages are <strong>mixed</strong>!</p>

<p>Think about opening a lesson page on <code>cuongthai.com</code>: <strong>98% of the page (37.3 KB)</strong> is the exact same public lesson text for all 10,000 students, while <strong>2% (130 bytes)</strong> in the top-right corner is strictly personal — your name, email, <code>completedPct: 72%</code>, and remaining daily AI quota (authenticated via a browser <code>Cookie: session=...</code>). Developers facing a mixed page usually fall into one of two traps before discovering the right production pattern:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Mistake A: Mark the mixed URL <code>public, s-maxage=300</code></div><div class="lz-nsub">Shared CDN keys on URL alone (ignoring <code>Cookie</code>). Student Minh loads the page first &rarr; Edge stores Minh&#39;s email &amp; quota &rarr; Student Hoa loads the same URL 50 ms later and receives <strong>Minh&#39;s private PII</strong> from Edge <code>HIT</code>!</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Mistake B: Mark the entire mixed URL <code>private, no-store</code></div><div class="lz-nsub">100% safe (zero leaks!), <strong>but 0% CDN hit ratio</strong>: every student forces your VPS and PostgreSQL to fetch and transmit the exact same 37.3 KB public syllabus over and over!</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Production Pattern: Split Public Shell + Private Overlay</div><div class="lz-nsub">Serve the 37.3 KB public lesson from <code>/api/courses/:slug/public</code> with <code>public, s-maxage=300, stale-while-revalidate=60</code> (<strong>99% CDN HIT!</strong>), and hydrate the 130-byte user widget in parallel from <code>/api/me/progress/:slug</code> with <code>private, no-store</code> (tiny, fast Redis/PK lookup, <strong>0 PII leaks!</strong>).</div></div></div>
</div>

<p>And there is a second, even nastier edge-cache vulnerability called <strong>Web Cache Deception</strong>: suppose an authenticated route <code>/api/account/me</code> uses loose prefix matching (or a fallback router) AND forgets to send an explicit <code>Cache-Control: private, no-store</code> header. Because many CDNs cache URLs ending in static extensions (<code>.css</code>, <code>.js</code>, <code>.png</code>) by default when the origin omits <code>Cache-Control</code>, an attacker simply sends victim Minh a link to <code>https://site.com/api/account/me/avatar.css</code>! Minh&#39;s browser attaches his session cookie; the origin returns Minh&#39;s private profile JSON with no <code>Cache-Control</code>; the CDN sees <code>.css</code> and caches it; then the attacker visits the exact same URL <em>without any cookie</em> and walks away with Minh&#39;s private account data via <code>X-Edge-Cache: HIT</code>!</p>

<p>Demo 3 runs all three scenarios live on <code>127.0.0.1</code> — proving the mixed-page Cookie leak (Part A), reproducing Web Cache Deception on <code>/api/account/me/avatar.css</code> (Part B), and benchmarking <strong>Safe Mixed (<code>private, no-store</code>)</strong> vs <strong>Split Public Shell + Private Overlay</strong> under 16 concurrent clients rotating across 3 logged-in students while checking every single response for PII leaks (Part C):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-9-1-tang-cache/03-du-lieu-ca-nhan-bien.mjs (Split architecture handlers excerpt)</span>
<span class="tok-comment">// 3a. Public shell: 37.3 KB identical for all students -&gt; cached at CDN Edge!</span>
if (req.url === &#39;/api/courses/perf-9-1/public&#39;) {
  res.writeHead(200, {
    &#39;Content-Type&#39;: &#39;application/json&#39;,
    &#39;Cache-Control&#39;: &#39;public, max-age=60, s-maxage=300, stale-while-revalidate=60&#39;,
    &#39;Content-Length&#39;: String(PUBLIC_JSON_BUF.length),
  });
  return res.end(PUBLIC_JSON_BUF);
}

<span class="tok-comment">// 3b. Private overlay: ~130 B per-user progress -&gt; ALWAYS bypasses shared edge!</span>
if (req.url === &#39;/api/me/progress/perf-9-1&#39;) {
  const body = Buffer.from(JSON.stringify({ viewer: user }));
  res.writeHead(200, {
    &#39;Content-Type&#39;: &#39;application/json&#39;,
    &#39;Cache-Control&#39;: &#39;private, no-store&#39;,
    &#39;Content-Length&#39;: String(body.length),
  });
  return res.end(body);
}</code></pre>

<p>Run Demo 3 locally (~4 seconds):</p>
<pre><code class="language-bash">node chay/perf-9-1-tang-cache/03-du-lieu-ca-nhan-bien.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, one run — numbers on your machine will differ):</p>

<div class="out">=== DEMO 3: DU LIEU CA NHAN O BIEN — RO RI PII, WEB CACHE DECEPTION &amp; TACH VO CONG KHAI ===
Env: darwin arm64 | Node v26.8.1 | Public shell=37.3 KB

--- PHAN A: LOI TRON DU LIEU CA NHAN + PUBLIC TREN CUNG 1 URL ---
Minh goi /api/course-mixed-buggy -&gt; X-Edge-Cache=MISS | nhan email=minh.se1801@sv.example
Hoa  goi /api/course-mixed-buggy -&gt; X-Edge-Cache=HIT  | nhan email=minh.se1801@sv.example  &lt;-- RO RI PII!

--- PHAN B: TAN CONG WEB CACHE DECEPTION (/api/account/me/avatar.css) ---
1. Nan nhan Minh bam link /api/account/me/avatar.css (co Cookie) -&gt; X-Edge-Cache=MISS
2. Ke tan cong goi cung URL (KHONG CO COOKIE)                    -&gt; X-Edge-Cache=HIT | lay duoc: Nguyen Van Minh (minh.se1801@sv.example, quota=45)!

--- PHAN C: DO HIEU NANG DUOI TAI (16 CLIENT, 1200ms, 3 NGUOI DUNG XOAY VONG) ---
1. Tron chung (private, no-store)    | RPS= 1241.5 | p50=12.92ms | p95=14.90ms | DB_nang=1504 | Origin_BW= 54.94MB | Leaks=0
2. Tach Vo public + Lop private      | RPS= 5229.9 | p50= 2.83ms | p95= 4.31ms | DB_nang=  16 | Origin_BW=  1.29MB | Leaks=0
=&gt; Tach Vo public + Lop private: RPS tang 4.2x, p95 giam 3.5x, truy van nang giam 1504 -&gt; 16, bang thong VPS giam 42.7x, 0 ro ri PII!</div>

<p>Look closely at Part C — and notice one extra gem hidden inside the numbers:</p>
<ul>
  <li>Splitting the mixed page into <strong>Public Shell + Private Overlay</strong> lifted throughput <strong>4.2&times;</strong> (<code>1,241.5 &rarr; 5,229.9 RPS</code>), cut <code>p95</code> <strong>3.5&times;</strong> (<code>14.90 &rarr; 4.31 ms</code>), reduced heavy DB queries from <strong><code>1,504</code> down to <code>16</code></strong>, slashed VPS origin bandwidth <strong>42.7&times;</strong> (<code>54.94 MB &rarr; 1.29 MB</code>), and kept <strong><code>Leaks = 0</code></strong> across thousands of rotating multi-user requests!</li>
  <li><strong>Bonus observation — why did <code>DB_nang</code> hit <code>16</code> instead of <code>1</code>?</strong> Because all 16 concurrent clients started simultaneously against a <em>cold</em> edge cache before the very first 8 ms response returned! All 16 slipped past the empty cache at once — a miniature <strong>cache stampede (thundering herd)</strong>. In <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-2-neu-da-hoc-redis">Lesson 9.2</a>, you will measure full stampedes under load and lock them down to 1 single origin trip with singleflight / Redis locking!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — forgetting an explicit <code>Cache-Control: private, no-store</code> on authenticated endpoints and relying on &quot;CDN won&#39;t cache JSON anyway.&quot;</strong> Demo 3 Part B just showed why silence is dangerous: when origin omits <code>Cache-Control</code> and a loose route matches <code>/api/account/me/avatar.css</code>, default extension-based CDN caching turns an innocent URL into a <strong>Web Cache Deception</strong> exploit! Defense in depth requires ALL THREE: (1) an Express/Spring Boot middleware that defaults every authenticated response to <code>Cache-Control: private, no-store</code>, (2) strict exact-path routing returning <code>404</code> for unexpected trailing segments like <code>/avatar.css</code>, and (3) CDN cache rules scoped only to explicit public paths rather than blind extension wildcards.</p></div>

<h3>4. Cache layer map for cuongthai.com</h3>

<p>Let us put everything together into a concrete architecture you can actually run on <strong>cuongthai.com</strong>. Recall the real production stack: <strong>Cloudflare (DNS + proxy/CDN)</strong> + <strong>Cloudflare R2</strong> (images/videos, zero egress fee) &rarr; <strong>nginx</strong> &rarr; <strong>Docker Compose on a single 6 GB RAM VPS</strong> running Next.js, Express + TypeScript, PostgreSQL (via Prisma), and Redis.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">L1 &middot; Browser</span><span class="lz-v">Holds hashed <code>/_next/static/*</code> &amp; R2 media for <strong>1 year (<code>immutable</code>)</strong>; holds public course JSON briefly (<code>max-age=60</code>) or revalidates HTML via <code>no-cache</code> + <code>ETag</code>; stores <code>private, no-store</code> NEVER.</span></div>
<div class="lz-layer"><span class="lz-k">L2 &middot; Cloudflare Edge + R2</span><span class="lz-v">Serves R2 images/videos and hashed <code>/_next/static/*</code> globally with <strong>0 hits to the 6 GB VPS</strong>; caches strictly public course/catalog shell routes (<code>s-maxage=300, stale-while-revalidate=60</code>); <strong>BYPASSES</strong> every authenticated <code>/api/me/*</code>, CT Work, and AI chat/stream route.</span></div>
<div class="lz-layer"><span class="lz-k">L3 &middot; nginx (VPS front door)</span><span class="lz-v">Terminates TLS/HTTP2, passes Next.js &amp; Express <code>Cache-Control</code> headers <strong>intact</strong> on dedicated locations (never blanket-stripping them with <code>proxy_hide_header</code> on static/public routes — see <a href="/courses/deploy-vps/learn?lessonSlug=deploy-12-4-cdn-tep-tinh">Deploy VPS 12.4</a> and <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-3-cdn">Lesson 9.3</a>), and optionally adds micro-caching only on strictly public read endpoints.</span></div>
<div class="lz-layer"><span class="lz-k">L4 &middot; Next.js / Express + Redis</span><span class="lz-v"><strong>Redis</strong> (with a strict <code>--maxmemory</code> cap so it never starves PostgreSQL on the 6 GB VPS!) caches expensive shared queries (course catalog, leaderboards) AND safe per-user hot lookups keyed explicitly by <code>userId</code> (<code>ct:user:{id}:progress</code>, rate-limit counters, LLM circuit-breaker state) with TTL + write invalidation. See <a href="/courses/nextjs/learn?lessonSlug=nextjs-10-2-cache">Next.js 10.2</a> for Next.js&#39;s own fetch/router caches.</span></div>
<div class="lz-layer"><span class="lz-k">L5 &middot; PostgreSQL <code>shared_buffers</code></span><span class="lz-v">Source of truth for all relational writes (enrollments, CT Work leases, bookings). Tuned for the 6 GB VPS alongside OS page cache so hot index/table pages stay in RAM without pushing the host into OOM (<code>exit 137</code>).</span></div>
</div>

<table>
<thead>
<tr><th>cuongthai.com Route / Asset</th><th>Cache Layer(s)</th><th>Header / Key Policy</th><th>Why this layer?</th></tr>
</thead>
<tbody>
<tr>
  <td><code>/_next/static/*</code> (hashed JS/CSS/fonts)</td>
  <td>L1 Browser + L2 Cloudflare</td>
  <td><code>public, max-age=31536000, immutable</code></td>
  <td>Content hash changes filename on every build &rarr; 1-year cache is 100% safe; 0 VPS hits.</td>
</tr>
<tr>
  <td>Course images, slides, videos (Cloudflare R2)</td>
  <td>L1 Browser + L2 Cloudflare (in front of R2)</td>
  <td><code>public, max-age=31536000, immutable</code> (new key/prefix on update)</td>
  <td>Keeps heavy media off VPS disk &amp; RAM; zero R2 egress fee (<a href="/courses/object-storage">/courses/object-storage</a>).</td>
</tr>
<tr>
  <td>Public course catalog &amp; lesson content</td>
  <td>L1 (short) + L2 Cloudflare + L4 Redis</td>
  <td><code>public, max-age=60, s-maxage=300, stale-while-revalidate=60</code>, <code>Vary: Accept-Encoding</code></td>
  <td>Identical for all students; SWR keeps <code>p99</code> flat; Redis shields PG on edge misses.</td>
</tr>
<tr>
  <td>Auth routes (<code>/api/me/*</code>, progress, CT Work)</td>
  <td><strong>L4 Redis ONLY</strong> (keyed by <code>userId</code>) + L5 PG</td>
  <td><code>Cache-Control: private, no-store</code></td>
  <td>Zero chance of cross-user leak at Cloudflare or nginx; Redis speeds up hot user reads safely.</td>
</tr>
<tr>
  <td>AI chat / LLM gateway / mutations (<code>POST</code>/<code>PATCH</code>)</td>
  <td><strong>No HTTP cache</strong> (L5 PG / async stream)</td>
  <td><code>Cache-Control: private, no-store</code></td>
  <td>Dynamic, personal, billed per token; long AI tasks stream or run async to stay under Cloudflare&#39;s ~100&ndash;125 s <code>524</code> cutoff.</td>
</tr>
</tbody>
</table>

<div class="note-ct"><strong>Real 6 GB VPS budget check on cuongthai.com:</strong> Because Next.js, Express, PostgreSQL, and Redis all share <strong>one 6 GB RAM VPS</strong> (where uncontrolled build memory previously triggered OOM <code>exit 137</code>), caching is not just about speed — it is about <em>protecting your VPS RAM</em>. Offloading static assets and media to Browser + Cloudflare + R2 costs <strong>0 MB</strong> of VPS RAM! Inside the VPS, always set an explicit <code>maxmemory</code> and eviction policy (e.g. <code>allkeys-lru</code>) on Redis so cache growth can never steal memory from PostgreSQL or trigger the Linux OOM killer.</div>

<p>Here is how the Express auth middleware and nginx location split enforce that policy cleanly in production (illustrative configuration — not executed directly in this workspace because nginx and Express are not installed here; the exact HTTP header and proxy semantics were executed in Demos 1&ndash;3 above):</p>

<pre><code class="language-nginx"><span class="tok-comment"># Illustrative nginx config for cuongthai.com (not executed here; proxy behavior measured in Demos 1-3)</span>
<span class="tok-comment"># 1. Dedicated static location: let Next.js immutable Cache-Control pass through untouched!</span>
location /_next/static/ {
    proxy_pass http://nextjs:3000;
}

<span class="tok-comment"># 2. Authenticated API: never proxy_cache; hide upstream Cache-Control so nginx emits one safe header (no duplicates/conflicts)</span>
location /api/me/ {
    proxy_pass http://express:4000;
    proxy_no_cache 1;
    proxy_cache_bypass 1;
    proxy_hide_header Cache-Control;
    add_header Cache-Control &quot;private, no-store&quot; always;
}

<span class="tok-comment"># 3. Public catalog API: respect Express Cache-Control (public, max-age=60, s-maxage=300, SWR)</span>
location /api/public/ {
    proxy_pass http://express:4000;
    <span class="tok-comment"># Do NOT use proxy_hide_header Cache-Control here! Verify via curl -I in Lesson 9.3.</span>
}</code></pre>

<p>In the rest of Chapter 9, you will drill down into each layer: <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-2-neu-da-hoc-redis">Lesson 9.2</a> covers Redis cache patterns and stampede locking under load, <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-3-cdn">Lesson 9.3</a> dives into Cloudflare Cache Rules, <code>cf-cache-status</code>, and verifying headers with <code>curl -I</code>, and <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-4-do-cache">Lesson 9.4</a> teaches how to measure hit ratio and cold-vs-warm cache impact in k6.</p>

<h3>5. What if&hellip;? Attacker angle and real-world incidents</h3>

<ul>
  <li><strong>What if an attacker floods your CDN with random query strings (<code>/api/public/catalog?cb=918273</code>)? (Cache-Busting Origin Flood):</strong> By default, each unique query string forms a distinct cache key — turning 100% of requests into <code>MISS</code>es that smash straight through Cloudflare onto your 6 GB VPS! <em>Defense:</em> configure CDN Cache Rules to ignore/strip non-allowlisted query parameters on public pages, add origin rate-limiting, and protect against HTTP floods (you will study traffic defense in depth in <a href="/courses/ddos-protection">/courses/ddos-protection</a>).</li>
  <li><strong>What if an attacker exploits Web Cache Deception or Cache Poisoning?</strong> Demo 3 Part B demonstrated <strong>Web Cache Deception</strong> (<code>/api/account/me/avatar.css</code> stealing private JSON). The twin attack is <strong>Web Cache Poisoning</strong>: if your app reads an unkeyed header (like <code>X-Forwarded-Host</code>) and embeds it into a cached HTML <code>&lt;script src=&quot;...&quot;&gt;</code> tag, one malicious request poisons the CDN entry for thousands of innocent visitors! <em>Defense:</em> never embed untrusted headers into cached responses, enforce strict exact-path routing, and set <code>Cache-Control: private, no-store</code> globally on every authenticated route.</li>
  <li><strong>What if you deploy a hotfix and purge the CDN, yet users still complain they see the old bug?</strong> Remember the 5 layers! Purging Cloudflare only clears Layer 2 — it cannot reach Layer 1 (a browser holding <code>immutable</code> or long <code>max-age</code>) or Layer 4 (a Redis key you forgot to invalidate on deploy). See <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-8-3-cache">Debugging 8.3 — Stale state across browser, CDN, Redis, and old builds</a> for a step-by-step triage checklist.</li>
  <li><strong>Real incident — Cloudflare global outage (18/11/2025):</strong> According to Cloudflare&#39;s official postmortem, at 11:05 UTC a ClickHouse permission change caused a query generating their Bot Management &quot;feature file&quot; to return duplicate rows, nearly doubling the file size as it propagated across their global edge network. The oversized file exceeded a 200-feature preallocation limit inside the Rust FL2 proxy and triggered an unhandled <code>unwrap()</code> panic, returning widespread <code>5xx</code> errors starting at 11:20 UTC (core traffic mostly recovered by 14:30 UTC, full recovery by 17:06 UTC). <em>Lesson:</em> edge/CDN layers multiply performance dramatically, <strong>and</strong> they sit in the critical path of every request — validate edge rules/generated configs with the same rigor as untrusted user input, roll out changes progressively, and know how your origin behaves if edge caching is bypassed or degraded (you will study peak-day resilience at scale in <a href="/courses/van-hanh-he-thong-lon">/courses/van-hanh-he-thong-lon</a>).</li>
</ul>

<h3>6. How companies do this in production</h3>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Publish a Route Cache Classification Matrix before coding</div><div class="lz-nsub">Every endpoint in an API spec gets an explicit cache class reviewed by tech lead &amp; security: <em>Public Immutable</em>, <em>Public TTL + SWR</em>, <em>Private Browser Revalidate</em>, or <em>Never Store</em>. No endpoint is allowed to ship with an accidental blank <code>Cache-Control</code> header.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Assert live headers through the front door in CI &amp; smoke tests</div><div class="lz-nsub">Never trust framework code alone (nginx or CDN rules can strip or overwrite headers). Run automated <code>curl -I</code> checks against staging URLs after deploy to verify <code>Cache-Control</code>, <code>Vary</code>, and <code>cf-cache-status</code> / <code>X-Cache-Status</code> — plus an automated 2-user test confirming User B never gets User A&#39;s PII!</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Load-test BOTH cache-cold and cache-warm regimes on staging</div><div class="lz-nsub">Schedule staging load tests with advance notice and SLO pass/fail thresholds (e.g. warm <code>p95 &lt; 25 ms</code>, edge hit ratio <code>&gt; 90%</code>, cold origin survival without 5xx). A 99% cache hit ratio can hide a catastrophic DB query that brings production down the moment cache flushes (measured in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-4-do-cache">Lesson 9.4</a>).</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Track hit ratio &amp; origin offload per release</div><div class="lz-nsub">Deliver a before/after performance report to tech leads (RPS, p95, p99, DB queries, origin MB/s) and alert when edge/Redis hit ratios drop suddenly after a deploy — often the earliest clue that someone accidentally added <code>Vary: User-Agent</code> or broke a cache key!</div></div></div>
</div>

<h3>7. What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] &quot;Name the cache layers from the user&#39;s browser down to PostgreSQL. If our backend already caches the query in Redis (0.8 ms), why do we still need a CDN or browser cache?&quot;</strong>
    <ul>
      <li><em>Model answer:</em> The five layers are (1) Browser cache, (2) CDN edge, (3) Reverse proxy (nginx), (4) Application RAM / Redis, and (5) Database <code>shared_buffers</code> + OS page cache. Even when Redis answers in <code>0.87 ms</code> (Demo 1), the request still travels across the Internet to your VPS, paying full WAN RTT (e.g. <code>22.86 ms</code> p95 at 20 ms RTT) and consuming VPS bandwidth and Node.js CPU. Serving public responses from a nearby CDN edge cuts user latency down to edge RTT (<code>4.16 ms</code>), and Browser cache cuts it to <strong><code>0 ms</code> and <code>0 bytes</code></strong>!</li>
      <li><em>Follow-up &quot;Why?&quot;:</em> &quot;Why isn&#39;t PostgreSQL&#39;s <code>99.86% shared_buffers</code> hit ratio enough by itself?&quot; &rarr; Because <code>shared_buffers</code> only avoids disk reads; PostgreSQL still parses SQL, holds a connection pool slot, and burns CPU aggregating 60,000 rows in RAM (<code>397.7 RPS</code> vs <code>16,864.8 RPS</code> with Redis — a <code>42.4&times;</code> gap in Demo 1!).</li>
      <li><em>Common mistake:</em> Saying &quot;Redis is in RAM so adding a CDN won&#39;t make APIs faster&quot; (forgetting WAN round-trip time and VPS bandwidth limits).</li>
    </ul>
  </li>
  <li><strong>[Junior &middot; 1&ndash;2 years] &quot;Explain the difference between <code>max-age</code> and <code>s-maxage</code>, and explain how a bad <code>Vary</code> header can either break clients or drop your CDN hit ratio to 0%.&quot;</strong>
    <ul>
      <li><em>Model answer:</em> <code>max-age</code> applies to all caches (browser and CDN), whereas <code>s-maxage</code> applies <strong>only to shared caches</strong> (CDN/nginx) and overrides <code>max-age</code> there — letting browsers stay fresher while the CDN absorbs origin load. <code>Vary</code> tells shared caches which request headers must be part of the cache key: omitting <code>Vary: Accept-Encoding</code> causes a proxy to serve gzipped bytes to a plain-text client (corrupted JSON in Demo 2), while adding high-cardinality headers like <code>Vary: User-Agent</code> fragments the cache into one key per device, crashing hit ratio from <strong>98.0% down to 0.0%</strong>!</li>
      <li><em>Follow-up &quot;Why?&quot;:</em> &quot;Does <code>ETag</code> + <code>304 Not Modified</code> eliminate latency?&quot; &rarr; No — it eliminates response body bytes (and DB work if checked before querying), but the client still pays a full network RTT to ask the server whether the tag changed (<code>22.44 ms</code> in Demo 1 Part B).</li>
      <li><em>Common mistake:</em> Confusing <code>no-cache</code> (may store, must revalidate before reuse) with <code>no-store</code> (never store anywhere).</li>
    </ul>
  </li>
  <li><strong>[Mid-level] &quot;A course or e-commerce product page has 40 KB of public content plus 120 bytes of logged-in user data (name, progress, cart count). How do you design caching so it is both fast and impossible to leak PII?&quot;</strong>
    <ul>
      <li><em>Model answer:</em> Never mark the mixed URL <code>public</code> (that leaks User A&#39;s PII to User B via edge cache, as shown in Demo 3 Part A), and do not throw away CDN caching by marking the whole 40 KB page <code>private, no-store</code>. Instead, apply the <strong>Public Shell + Private Overlay</strong> split: serve the 40 KB public content from a cookie-free public endpoint with <code>public, max-age=60, s-maxage=300, stale-while-revalidate=60</code> (99% CDN HIT), and fetch the 120-byte user state separately from <code>/api/me/...</code> with <code>Cache-Control: private, no-store</code> (backed by fast Redis keyed by <code>userId</code>). In Demo 3, this delivered <strong>4.2&times; higher RPS</strong>, <strong>42.7&times; less origin bandwidth</strong>, and <strong>0 PII leaks</strong>.</li>
      <li><em>Follow-up &quot;Why?&quot;:</em> &quot;What is Web Cache Deception and how do you block it on that private endpoint?&quot; &rarr; An attacker lures a logged-in user to <code>/api/me/progress/x.css</code> hoping loose routing returns private JSON without <code>Cache-Control</code> so the CDN caches it by <code>.css</code> extension. Block it with explicit <code>Cache-Control: private, no-store</code> on all auth routes, strict exact-path routing (<code>404</code> on unknown suffixes), and path-scoped CDN rules.</li>
      <li><em>Common mistake:</em> Suggesting <code>Vary: Cookie</code> on a public CDN URL (destroys shared caching while still risking accidental leaks if any cookie edge rule misbehaves).</li>
    </ul>
  </li>
  <li><strong>[Senior / SRE &middot; 3+ years] &quot;Our public catalog CDN has a 98% hit ratio and <code>p50 = 0.4 ms</code>, yet <code>p99</code> jumps above 60 ms every minute right when TTL expires. How do you flatten <code>p99</code>, and what happens if all 50 edge nodes miss at once?&quot;</strong>
    <ul>
      <li><em>Model answer:</em> That periodic <code>p99</code> cliff happens because hard TTL expiry forces the unlucky request crossing the boundary to wait synchronously for origin. Adding <strong><code>stale-while-revalidate</code></strong> lets the edge serve the slightly stale entry immediately (~0.4 ms) while firing a single background refresh — cutting <code>p99</code> <strong>50.6&times;</strong> (<code>61.22 &rarr; 1.21 ms</code>) in Demo 2! Also add <code>stale-if-error</code> so origin hiccups never surface as 5xx. If many edge POPs expire simultaneously, pair SWR with CDN <strong>Tiered Cache / Origin Shield</strong> (Lesson 9.3) and <strong>request coalescing / singleflight locking</strong> in Redis/app (Lesson 9.2) so only 1 query hits PostgreSQL.</li>
      <li><em>Follow-up &quot;Why?&quot;:</em> &quot;When is <code>stale-while-revalidate</code> the WRONG choice?&quot; &rarr; Whenever serving even 1-second-old data violates business invariants (seat inventory during checkout, wallet balances, revoked permissions, or password resets).</li>
      <li><em>Common mistake:</em> Trying to solve expiry-cliff <code>p99</code> spikes solely by cranking TTL up to 24 hours (which causes severe staleness bugs instead of smoothing revalidation).</li>
    </ul>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li><strong>Run all three real benchmarks locally</strong> on <code>127.0.0.1</code> (Demo 1 requires <code>cong-cu/pg-tam.mjs</code> and <code>cong-cu/redis-tam.mjs</code> from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Lesson 0.3</a>):<br>
  <code>node chay/perf-9-1-tang-cache/01-do-5-tang-cache.mjs</code><br>
  <code>node chay/perf-9-1-tang-cache/02-header-cache-control-etag-swr.mjs</code><br>
  <code>node chay/perf-9-1-tang-cache/03-du-lieu-ca-nhan-bien.mjs</code></li>
  <li><strong>Test cross-region RTT impact (Demo 1):</strong> Open <code>chay/perf-9-1-tang-cache/01-do-5-tang-cache.mjs</code>, temporarily change <code>const ORIGIN_RTT_MS = 20;</code> to <code>80</code> (simulating a Vietnam user hitting a VPS in Europe/US), re-run, and compare Row 2 (<code>Origin Redis HIT</code>) vs Row 4 (<code>CDN Edge HIT</code>). Notice how the CDN advantage widens to ~20&times; even though Redis itself still takes &lt;1 ms! Restore <code>20</code> afterward.</li>
  <li><strong>Patch the Web Cache Deception bug (Demo 3):</strong> Open <code>chay/perf-9-1-tang-cache/03-du-lieu-ca-nhan-bien.mjs</code> and fix the <code>/api/account/me</code> handler in two ways — change <code>req.url.startsWith(&#39;/api/account/me&#39;)</code> to strict <code>req.url === &#39;/api/account/me&#39;</code> AND add <code>&#39;Cache-Control&#39;: &#39;private, no-store&#39;</code>. Next, update the Part B check (around line 209, where the script calls <code>JSON.parse(attackerRes.buf.toString()).secretProfile</code> directly, which would otherwise throw a <code>SyntaxError</code> on the <code>&#39;not found&#39;</code> 404 body and exit with code <code>1</code>): check <code>attackerRes.status === 404</code> to print a message confirming the attack was blocked, and only call <code>JSON.parse(...)</code> when <code>attackerRes.status === 200</code>. Re-run <code>node chay/perf-9-1-tang-cache/03-du-lieu-ca-nhan-bien.mjs</code> to verify an attacker requesting <code>/api/account/me/avatar.css</code> gets <code>404</code> (cannot steal Minh&#39;s data) and the script exits cleanly with code <code>0</code>, then revert your temporary edits afterward so the demo file stays clean.</li>
  <li><strong>Draft your project&#39;s Route Cache Matrix in <code>perf-log.md</code>:</strong> Append a Lesson 9.1 entry to <code>perf-log.md</code> (started in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-4-lab">Lab 0</a>) listing 5 endpoints of your capstone project (LabFlow or your chosen system), assigning each one its target cache layers (L1&ndash;L5), exact <code>Cache-Control</code> + <code>Vary</code> headers, and how you will prevent per-user leaks.</li>
</ol>
<p><strong>Done when:</strong> All three scripts exit with code <code>0</code> (leaving zero stray PostgreSQL or Redis processes), you have observed the 80 ms RTT CDN gap in Demo 1, verified that patching <code>/api/account/me</code> blocks Web Cache Deception in Demo 3, and recorded your 5-route Cache Matrix in <code>perf-log.md</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">5-Layer Cache Hierarchy</span><span class="v">The progression of caches along a request: Browser (L1) &rarr; CDN Edge (L2) &rarr; Reverse Proxy/nginx (L3) &rarr; App RAM/Redis (L4) &rarr; Database <code>shared_buffers</code> (L5).</span></div>
  <div class="kv"><span class="k"><code>s-maxage</code></span><span class="v">A <code>Cache-Control</code> directive obeyed only by shared caches (CDN/proxy), letting edge TTL differ from browser <code>max-age</code>.</span></div>
  <div class="kv"><span class="k"><code>stale-while-revalidate</code> (SWR)</span><span class="v">Directive allowing a cache to serve a slightly expired entry immediately while refreshing asynchronously in the background, flattening <code>p99</code> expiry spikes.</span></div>
  <div class="kv"><span class="k"><code>Vary</code> Header</span><span class="v">Lists request headers (such as <code>Accept-Encoding</code>) that must become part of the shared cache key; high-cardinality values like <code>User-Agent</code> destroy hit ratios.</span></div>
  <div class="kv"><span class="k">Web Cache Deception</span><span class="v">An attack tricking a CDN into caching a logged-in user&#39;s private endpoint by appending a static suffix (e.g. <code>/avatar.css</code>) when origin omits <code>private, no-store</code> and uses loose path matching.</span></div>
  <div class="kv"><span class="k">Public Shell + Private Overlay</span><span class="v">Splitting a mixed page into a large cookie-free public payload cached at the CDN and a tiny <code>private, no-store</code> endpoint for user-specific state.</span></div>
  <div class="kv"><span class="k">PostgreSQL <code>shared_buffers</code></span><span class="v">PostgreSQL&#39;s built-in RAM page cache (Layer 5); eliminates SSD reads for hot pages but still pays SQL planning and aggregation CPU per query.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Every cache layer trades freshness for speed and cost (Demo 1):</strong> On 60,000 LabFlow bookings, PostgreSQL <code>shared_buffers</code> hit <code>99.86%</code> in RAM yet maxed out at <code>397.7 RPS</code> (<code>p95 = 57.27 ms</code>); adding <strong>Redis (L4a)</strong> jumped throughput <strong>42.4&times;</strong> (<code>16,864.8 RPS</code>, <code>0</code> DB hits), an <strong>HTTP Reverse Proxy (L3)</strong> served <code>30,427</code> requests with <strong><code>0</code> backend Node hits</strong>, and adding WAN RTT proved why <strong>CDN Edge (<code>4.16 ms</code>)</strong> and <strong>Browser Cache (<code>0.01 ms</code>)</strong> crush even a sub-millisecond origin Redis hit (<code>22.86 ms</code>).</li>
  <li><strong><code>ETag</code> + <code>304</code> saves bytes, not WAN round-trip time:</strong> Demo 1 Part B showed <code>304 Not Modified</code> transferred <code>0 B</code> yet still waited <code>22.44 ms</code> across a 20 ms link — use <code>max-age</code> / <code>s-maxage</code> / <code>immutable</code> when freshness allows skipping the round-trip entirely.</li>
  <li><strong>Use <code>stale-while-revalidate</code> and disciplined <code>Vary</code> headers (Demo 2):</strong> Adding <code>stale-while-revalidate=5</code> flattened <code>p99</code> by <strong>50.6&times;</strong> (<code>61.22 &rarr; 1.21 ms</code>) with identical origin traffic; omitting <code>Vary: Accept-Encoding</code> corrupted plain clients with gzipped bytes, while setting <code>Vary: User-Agent</code> crashed hit ratio from <strong><code>98.0%</code> to <code>0.0%</code></strong>.</li>
  <li><strong>Per-user data NEVER belongs in shared edge caches (Demo 3):</strong> Caching a mixed Cookie page at the edge leaked Minh&#39;s email to Hoa, and omitting <code>private, no-store</code> enabled Web Cache Deception via <code>/api/account/me/avatar.css</code>. Splitting into <strong>Public Shell + Private Overlay</strong> delivered <strong>4.2&times; higher RPS</strong>, <strong>42.7&times; less VPS bandwidth</strong>, and <strong>0 PII leaks</strong>.</li>
  <li><strong>Map cuongthai.com cleanly to its 6 GB VPS budget:</strong> Keep static assets (<code>/_next/static/*</code>) and R2 media on Browser + Cloudflare (0 VPS RAM/CPU), cache public course shells at Edge + Redis, keep authenticated/CT Work/AI routes strictly <code>private, no-store</code> (Redis keyed by <code>userId</code> only), and bound Redis <code>maxmemory</code> so it never crowds out PostgreSQL.</li>
  <li>Next, jump into <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-2-neu-da-hoc-redis">Lesson 9.2 — If you took Redis: cache patterns and stampedes in one page</a> to crush that 16-client cold-cache stampede you just spotted in Demo 3!</li>
</ul>

<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — HTTP Caching, Cache-Control, ETag &amp; Vary</span><span class="lc-sub">Authoritative reference for multi-layer HTTP cache directives (max-age, s-maxage, stale-while-revalidate, private, no-store, ETag, Vary).</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation</span><span class="lc-sub">Reference for Layer 4 shared application caching, TTLs, maxmemory eviction policies (allkeys-lru), and per-user key design.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Official Documentation — Resource Consumption &amp; Statistics</span><span class="lc-sub">How shared_buffers and pg_statio_user_tables work as Layer 5 cache — and why RAM buffer hits still cost SQL execution CPU.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog — Cloudflare Outage on November 18, 2025</span><span class="lc-sub">Official postmortem showing why edge/CDN layers carry high blast radius and require strict config validation and progressive rollouts.</span></span>
</a>
<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">Grafana k6 Documentation</span><span class="lc-sub">Prepare to benchmark cold-cache vs warm-cache latency and hit ratios across all layers in Lesson 9.4.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 9 &middot; Bài 9.1 &middot; Cache và CDN</span>
<h2>Request nhanh nhất là request không bao giờ chạm backend — và mỗi tầng cache đều đổi độ tươi lấy tốc độ</h2>
<p class="lead">Ở Chương 8, bạn đã tối ưu chỉ mục PostgreSQL, diệt bão N+1, chọn cỡ connection pool bằng số đo và giải cứu khoá dòng nóng (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-5-phan-trang-khoa">Bài 8.5</a>). Thế nhưng ngay cả một câu truy vấn có index tốt và nằm 100% trong RAM của PostgreSQL vẫn đốt CPU ở mỗi lượt gọi. Chương 9 mở đầu bằng một luật vàng: <strong>request nhanh nhất là request không bao giờ chạm cơ sở dữ liệu — thậm chí không chạm tới server backend của bạn.</strong> Trong bài này, bạn sẽ đo đủ <strong>năm tầng cache (bộ đệm)</strong> (Trình duyệt, điểm biên CDN, HTTP Reverse Proxy/nginx, RAM ứng dụng &amp; Redis, và <code>shared_buffers</code> của PostgreSQL) trên đúng cùng một endpoint danh mục LabFlow — tận mắt thấy Redis tăng thông lượng <strong>42,4 lần</strong> so với RAM PostgreSQL, reverse proxy phục vụ <strong>30.427 lượt với 0 lượt chạm backend</strong>, và độ trễ mạng WAN chứng minh vì sao CDN cách 3 ms đè bẹp Redis gốc cách 20 ms (Demo 1); tiếp đó dùng <code>stale-while-revalidate</code> cắt vách đá <code>p99</code> lúc hết hạn đi <strong>50,6 lần</strong> đồng thời bắt sống hai cái bẫy chết người của header <code>Vary</code> (Demo 2); phơi bày rò rỉ dữ liệu cá nhân (PII) chéo người dùng và tấn công <strong>Web Cache Deception (lừa bộ đệm web)</strong> ở biên rồi sửa bằng kiến trúc tách <strong>Vỏ công khai + Lớp cá nhân</strong> giúp <strong>RPS tăng 4,2 lần</strong> và <strong>giảm 42,7 lần băng thông VPS</strong> với 0 rò rỉ (Demo 3); cuối cùng vẽ sơ đồ tầng cache hoàn chỉnh cho <strong>cuongthai.com</strong>.</p>

<h3>1. Năm tầng cache trên đường đi một request: mỗi tầng một độ tươi và một cái giá (Demo 1)</h3>

<p>Khi một sinh viên mở trang danh mục khoá học, request không nhảy cái vèo từ Chrome xuống PostgreSQL. Nó đi xuyên qua <strong>năm tầng tách biệt</strong> — và <em>mỗi tầng</em> đều có thể đặt bộ đệm (cache), mỗi tầng mang một tốc độ, một độ tươi (freshness — dữ liệu mới tới đâu), một độ khó khi xoá/làm mới (invalidation — vô hiệu hoá bộ đệm) và một cái giá hoàn toàn khác nhau.</p>

<p>Hãy liên tưởng tới <strong>quán phở giờ trưa</strong>:</p>
<ul>
  <li><strong>Tầng 1 — Trình duyệt (Browser Cache trên máy người dùng):</strong> khách đã chụp sẵn thực đơn hôm nay trong điện thoại. Mở ảnh ra xem tốn <strong>0 ms</strong>, khỏi bước chân ra khỏi nhà — quán phở thậm chí không hề biết khách vừa xem! Cái giá: nếu trưa nay quán đổi giá, bạn không thể thò tay vào túi khách để sửa tấm ảnh đó cho tới khi hết hạn.</li>
  <li><strong>Tầng 2 — Điểm biên CDN (CDN Edge, vd Cloudflare POP gần người dùng):</strong> một quầy nhỏ đặt ngay cổng trường phát sẵn tờ rơi thực đơn và quẩy đóng gói sẵn. Hàng nghìn sinh viên lấy tờ rơi trong <strong>3 ms</strong> mà chẳng ai phải bắt xe buýt vào trung tâm tới quán chính.</li>
  <li><strong>Tầng 3 — Reverse Proxy (nginx <code>proxy_cache</code> ngay cửa VPS):</strong> quầy phục vụ ngay trước cửa quán chính giữ sẵn trà đá và đĩa rau đã chia. Khách vẫn phải đi tới phố nhà bạn (vẫn tốn thời gian đi đường — WAN RTT), nhưng nhân viên chạy bàn và nhà bếp không bị gọi tới.</li>
  <li><strong>Tầng 4 — Ứng dụng (Redis dùng chung giữa các container, hoặc RAM nội bộ trong tiến trình):</strong> nồi nước dùng đã ninh sẵn trong bếp. Đầu bếp múc một muôi mất <strong>1 ms</strong> thay vì hầm xương từ đầu mất 18 ms — vừa nhanh, vừa dễ đổ nồi mới ngay lập tức khi đổi công thức, <em>nhưng</em> request vẫn đã bước chân vào server ứng dụng của bạn.</li>
  <li><strong>Tầng 5 — Cơ sở dữ liệu (PostgreSQL <code>shared_buffers</code> + OS page cache):</strong> thịt và bánh phở đã bày sẵn trên bàn thớt (RAM) thay vì khoá trong kho đông lạnh dưới hầm (ổ đĩa SSD). Bạn đỡ tốn thời gian đọc đĩa, <strong>nhưng PostgreSQL vẫn phải phân tích câu SQL, quét 60.000 dòng trong RAM, gom nhóm <code>GROUP BY</code> và đóng gói JSON ở mỗi lượt gọi!</strong></li>
</ul>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tầng 1 &middot; Trình duyệt (Browser)</span><span class="lz-v"><strong>Riêng tư (1 người dùng).</strong> Nhanh nhất (~0 ms, 0 byte mạng). Khó xoá chủ động nhất một khi đã gửi <code>max-age</code> — server không có nút bấm xoá vào máy khách.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 2 &middot; Điểm biên CDN (Cloudflare)</span><span class="lz-v"><strong>Dùng chung (mọi người dùng gần POP).</strong> Độ trễ mạng cực thấp (~2&ndash;15 ms), che chắn CPU và băng thông VPS. Chỉ an toàn cho dữ liệu <strong>công khai 100%</strong>; lệnh xoá (purge) lan toàn cầu và có độ trễ nhẹ.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 3 &middot; Reverse Proxy (nginx)</span><span class="lz-v"><strong>Dùng chung (trên từng VPS).</strong> Vẫn tốn RTT từ người dùng tới VPS, nhưng trả phản hồi công khai từ RAM/đĩa với <strong>0 lượt</strong> chạm Node.js/Spring Boot hay DB. Dễ xoá cục bộ.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 4 &middot; Ứng dụng (RAM / Redis)</span><span class="lz-v"><strong>RAM nội bộ</strong> (riêng từng container, dưới 1 ms, dễ lệch giữa nhiều bản sao) hoặc <strong>Redis</strong> (dùng chung toàn cụm, ~0,5&ndash;1,5 ms). Cache an toàn được cả <strong>dữ liệu cá nhân</strong> theo khoá <code>userId</code> và xoá ngay lúc ghi.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 5 &middot; CSDL (<code>shared_buffers</code>)</span><span class="lz-v"><strong>Tự động trong PostgreSQL + page cache hệ điều hành.</strong> Luôn tươi 100% (ACID) và tránh đọc đĩa chậm — nhưng mỗi truy vấn vẫn tốn CPU chạy SQL, 1 chỗ trong connection pool và thời gian mạng.</span></div>
</div>

<table>
<thead>
<tr><th>Tầng cache</th><th>Ai dùng chung?</th><th>Độ trễ điển hình</th><th>Cache dữ liệu cá nhân?</th><th>Độ tươi / Khả năng xoá</th><th>Chi phí tiết kiệm chính</th></tr>
</thead>
<tbody>
<tr>
  <td><strong>L1. Trình duyệt</strong></td>
  <td>1 thiết bị người dùng</td>
  <td>~0 ms (0 RTT)</td>
  <td>Có (<code>private</code>)</td>
  <td>Khó nhất (chờ hết <code>max-age</code> hoặc hỏi lại bằng <code>ETag</code>)</td>
  <td>Toàn bộ RTT mạng + băng thông + CDN + VPS</td>
</tr>
<tr>
  <td><strong>L2. Điểm biên CDN</strong></td>
  <td>Mọi người dùng gần POP</td>
  <td>~2&ndash;15 ms (RTT biên)</td>
  <td><strong>TUYỆT ĐỐI KHÔNG</strong> (lộ PII!)</td>
  <td>Trung bình (<code>s-maxage</code>, SWR, Purge API, đổi tên URL)</td>
  <td>Băng thông gốc + CPU VPS + độ trễ xuyên vùng</td>
</tr>
<tr>
  <td><strong>L3. nginx <code>proxy_cache</code></strong></td>
  <td>Mọi người dùng vào VPS</td>
  <td>RTT gốc + &lt;1 ms</td>
  <td><strong>KHÔNG</strong> (rủi ro rò rỉ cao)</td>
  <td>Dễ (TTL, xoá/bypass ngay trên VPS)</td>
  <td>CPU ứng dụng (Node/JVM) + tải CSDL</td>
</tr>
<tr>
  <td><strong>L4. RAM App / Redis</strong></td>
  <td>1 tiến trình / cả cụm (Redis)</td>
  <td>RTT gốc + 0,5&ndash;2 ms</td>
  <td><strong>Có</strong> (khoá rõ <code>user:{id}:*</code>)</td>
  <td>Dễ nhất (<code>DEL</code>/cập nhật ngay khi ghi, TTL ngắn)</td>
  <td>CPU PostgreSQL, khoá dòng &amp; suất pool</td>
</tr>
<tr>
  <td><strong>L5. PG <code>shared_buffers</code></strong></td>
  <td>Mọi kết nối DB</td>
  <td>RTT gốc + thời gian SQL</td>
  <td>Có (bảng dữ liệu gốc)</td>
  <td><strong>Tươi 100%</strong> (MVCC chuẩn ACID)</td>
  <td>Chỉ tránh I/O ổ đĩa SSD (không giảm CPU chạy SQL!)</td>
</tr>
</tbody>
</table>

<p>Đừng bao giờ tin bảng lý thuyết suông — ta hãy <strong>đo thật cả năm tầng</strong> trên đúng cùng một endpoint LabFlow! Demo 1 bật một cụm <strong>PostgreSQL 14</strong> thật (200 phòng lab + 60.000 lượt đặt phòng, <code>shared_buffers=64MB</code>) cùng một máy chủ <strong>Redis 8.2.2</strong> thật, làm ấm PostgreSQL để bảng <code>lab_bookings</code> nằm gần trọn trong RAM, rồi đo đúng câu truy vấn tổng hợp Top-20 phòng đặt nhiều nhất qua từng tầng dưới tải <strong>16 client HTTP đồng thời</strong> (mô hình đóng — closed model, 1.200 ms/tầng trên <code>127.0.0.1</code>). Sau đó Phần B cộng thêm độ trễ mạng WAN giả lập sát thực tế (<strong>20 ms</strong> RTT từ người dùng tới VPS gốc so với <strong>3 ms</strong> RTT tới điểm biên CDN gần nhà) để bạn tận mắt thấy vì sao chỉ đo trên localhost sẽ che khuất sức mạnh lớn nhất của trình duyệt và CDN. <em>Lưu ý: Demo 1 cần <code>cong-cu/pg-tam.mjs</code> và <code>cong-cu/redis-tam.mjs</code> dựng ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Bài 0.3 — Dựng lab</a>, kèm tệp <code>chay/perf-9-1-tang-cache/pg-wire.mjs</code>.</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-9-1-tang-cache/01-do-5-tang-cache.mjs (trích câu SQL lõi &amp; 5 tầng đo)</span>
const CATALOG_SQL = &#96;
  SELECT r.id, r.code, r.building, r.capacity,
         COUNT(b.id) FILTER (WHERE b.status = &#39;confirmed&#39;) AS active_bookings,
         COUNT(b.id) FILTER (WHERE b.status = &#39;cancelled&#39;) AS cancelled_bookings
  FROM lab_rooms r
  LEFT JOIN lab_bookings b ON b.room_id = r.id
  GROUP BY r.id, r.code, r.building, r.capacity
  ORDER BY active_bookings DESC, r.id ASC
  LIMIT 20;
&#96;;

<span class="tok-comment">// L5: Truy vấn thẳng PostgreSQL (shared_buffers ấm) -&gt; quét &amp; gom 60.000 dòng mỗi lượt</span>
<span class="tok-comment">// L4a: Redis GET/SET (TTL 30s) -&gt; chia sẻ giữa nhiều container, 0 lượt gọi DB khi HIT</span>
<span class="tok-comment">// L4b: Map Buffer trong RAM tiến trình Node (TTL 30s) -&gt; bỏ luôn bước mạng Redis + JSON.stringify</span>
<span class="tok-comment">// L3: HTTP Reverse Proxy (đọc Cache-Control: public, max-age=10, s-maxage=30) -&gt; 0 lượt chạm backend</span>
<span class="tok-comment">// L1: Bộ đệm cục bộ trình duyệt (max-age còn tươi) -&gt; 0 gói tin qua mạng</span></code></pre>

<p>Chạy Demo 1 trên máy của bạn (~8 giây):</p>
<pre><code class="language-bash">node chay/perf-9-1-tang-cache/01-do-5-tang-cache.mjs</code></pre>

<p>Output chạy thật đo trên máy soạn (macOS arm64, Node v26.8.1, PostgreSQL 14.19, Redis 8.2.2, một lần chạy — máy bạn sẽ khác):</p>

<div class="out">=== DEMO 1: DO 5 TANG CACHE TREN CUNG 1 ENDPOINT DANH MUC LABFLOW ===
Env: darwin arm64 | Node v26.8.1 | PostgreSQL 14.19 (Homebrew) | Redis 8.2.2
Du lieu: 200 phong + 60,000 luot dat | EXPLAIN PG (shared_buffers am): Execution Time: 18.311 ms | Buffers: shared hit=450
Tai Part A: 16 client dong thoi, mo hinh dong, 1200ms/tang (127.0.0.1 loopback)

--- PHAN A: THONG LUONG &amp; DO TRE TREN 127.0.0.1 (CHUA TINH MANG WAN) ---
Tang cache                           |       RPS |   p50 ms |   p95 ms |   p99 ms |  DB hit | App hit |    KB/s
-------------------------------------+-----------+----------+----------+----------+---------+---------+--------
L5. PG shared_buffers (khong cache)  |     397.7 |    38.26 |    57.27 |    68.55 |     493 |      493 |      917
L4a. Redis cache (chia se VPS)       |   16864.8 |     0.87 |     1.36 |     2.02 |       0 |    20245 |    38901
L4b. App in-process RAM (Buffer)     |   27095.7 |     0.59 |     0.70 |     0.82 |       0 |    32524 |    62500
L3. HTTP Reverse Proxy (HIT)         |   25348.2 |     0.61 |     0.77 |     0.93 |       0 |        0 |    58469
L1. Browser cache (max-age tuoi)     | 6303557.7 |     0.00 |     0.00 |     0.00 |       0 |        0 |        0

PG shared_buffers hit ratio (lab_bookings): 99.86% (hit=310463, disk_read=444)
=&gt; Redis vs PG khong cache: RPS tang 42.4x, p95 giam 42.2x, DB queries giam xuong 0!
=&gt; HTTP Proxy HIT: backend Node nhan 0 request trong luc phuc vu 30427 luot!

--- PHAN B: DO TRE NGUOI DUNG CAM NHAN (GIA LAP RTT: VPS ORIGIN=20ms, CDN EDGE=3ms) ---
1. Origin PG (khong cache) + 20ms RTT  | p50= 36.97 ms | p95= 39.93 ms | body=2362 B
2. Origin Redis HIT + 20ms RTT         | p50= 21.91 ms | p95= 22.86 ms | body=2362 B
3. Origin 304 ETag + 20ms RTT (0 byte) | p50= 21.83 ms | p95= 22.44 ms | body=   0 B
4. CDN Edge HIT + 3ms RTT (gan user)   | p50=  4.04 ms | p95=  4.16 ms | body=2362 B
5. Browser cache HIT + 0ms RTT         | p50=  0.00 ms | p95=  0.01 ms | body=   0 B</div>

<p>Đọc ghép Phần A và Phần B, bốn bài học thực chiến hiện ra rõ mồn một:</p>
<ol>
  <li><strong>Tỉ lệ trúng <code>shared_buffers = 99,86%</code> KHÔNG có nghĩa endpoint đã nhanh:</strong> Nhìn dòng <code>EXPLAIN</code> — <code>Buffers: shared hit=450</code> (0 trang đọc đĩa!) nhưng <code>Execution Time</code> vẫn mất <code>18,311 ms</code>. Dưới 16 client đồng thời, tầng L5 chạm trần ở <strong>397,7 RPS</strong> (<code>p95 = 57,27 ms</code>) vì quét và gom nhóm 60.000 dòng ngay trong RAM vẫn đốt sạch CPU PostgreSQL (xem thêm <a href="/courses/postgresql/learn?lessonSlug=postgresql-10-4-buffers-tinh-chinh">PostgreSQL 10.4 — BUFFERS</a>). Đưa kết quả tổng hợp lên một tầng là <strong>Redis (L4a)</strong> lập tức tăng thông lượng <strong>42,4 lần</strong> (<code>16.864,8 RPS</code>), giảm <code>p95</code> <strong>42,2 lần</strong> (<code>1,36 ms</code>) và đưa số truy vấn DB từ <code>493</code> về tròn <strong><code>0</code></strong>!</li>
  <li><strong>RAM nội bộ (L4b) nhanh hơn Redis trên một tiến trình — nhưng cái giá vận hành đắt:</strong> Đóng sẵn chuỗi JSON thành <code>Buffer</code> trong RAM Node.js đẩy RPS lên <strong>27.095,7 RPS</strong> (<code>p95 = 0,70 ms</code>) nhờ bỏ cả bước TCP sang Redis lẫn <code>JSON.stringify</code>. Nhưng <code>Map</code> trong RAM bị nhốt riêng trong từng container: khi chạy 3 container Express, sửa phòng ở container 1 khiến container 2 và 3 vẫn trả dữ liệu cũ, và một <code>Map</code> không giới hạn kích thước sẽ nhanh chóng đẩy heap V8 chạm trần OOM! Chỉ dùng RAM nội bộ cho dữ liệu nhỏ, có giới hạn kích thước (LRU — đẩy mục ít dùng nhất) và TTL cực ngắn (2&ndash;10 giây); còn cache dùng chung của ứng dụng hãy đặt ở Redis (đi sâu ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-2-neu-da-hoc-redis">Bài 9.2</a>).</li>
  <li><strong>Reverse Proxy cache (L3) giải phóng hoàn toàn tiến trình ứng dụng:</strong> Proxy đạt <strong>25.348,2 RPS</strong> (<code>p95 = 0,77 ms</code>) trong lúc <strong>Node.js nhận đúng <code>0</code> request</strong> giữa <code>30.427</code> lượt phục vụ! Trên một VPS 6 GB, điều này giữ nguyên CPU Node.js rảnh rang cho các lượt ghi, đăng nhập và API cá nhân.</li>
  <li><strong>Phần B phơi bày định luật vật lý mà đo localhost che mất:</strong> So dòng 2 với dòng 4. Dù Redis trả lời chỉ mất <code>0,87 ms</code>, người dùng cách VPS 20 ms vẫn phải chờ <strong><code>22,86 ms</code> (p95)</strong> — và ngay cả phản hồi <strong><code>304 Not Modified</code></strong> tuy tiết kiệm đủ 2.362 byte băng thông (<code>0 B</code>) nhưng <em>vẫn</em> tốn trọn <strong><code>22,44 ms</code></strong> đi-về mạng! Đẩy phản hồi công khai đó ra <strong>điểm biên CDN cách 3 ms</strong> lập tức hạ <code>p95</code> <strong>5,5 lần</strong> xuống còn <strong><code>4,16 ms</code></strong>, còn <strong>trình duyệt HIT tại chỗ</strong> đưa độ trễ về <strong><code>0,01 ms</code> và <code>0 B</code></strong>.</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — cố ép Redis từ 1,2 ms xuống 0,4 ms mà bỏ mặc 20&ndash;150 ms độ trễ mạng WAN, HOẶC nhét bộ đệm không giới hạn vào RAM Node.js.</strong> Rút 0,8 ms ở Redis chỉ đổi một request 22,8 ms thành 22,0 ms (người dùng không thể cảm nhận!), trong khi đẩy tài nguyên/trang công khai ra trình duyệt và CDN hạ độ trễ về 0&ndash;4 ms ĐỒNG THỜI gỡ tải hoàn toàn khỏi VPS. Ngược lại, nhét hàng nghìn JSON lớn vào một đối tượng <code>Map</code> trơn trong Node.js mà không có cơ chế đẩy bớt (LRU) sẽ biến &quot;tối ưu&quot; thành rò rỉ bộ nhớ và chết OOM (<code>exit 137</code>).</p></div>

<h3>2. Lái nhiều tầng cache bằng header HTTP: <code>Cache-Control</code>, <code>ETag</code>, <code>s-maxage</code>, <code>stale-while-revalidate</code> và <code>Vary</code> (Demo 2)</h3>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/api-design/learn?lessonSlug=api-9-1-cache">API Design 9.1 — Cache HTTP cho API: Cache-Control, ETag và 304</a> và <a href="/courses/deploy-vps/learn?lessonSlug=deploy-12-4-cdn-tep-tinh">Deploy VPS 12.4 — CDN và tệp tĩnh: header cache, đổi tên khi đổi nội dung, và kho object</a> (cùng <a href="/courses/nginx/learn?lessonSlug=nginx-4-2-etag-va-bo-dem">Nginx 4.2</a> và <a href="/courses/nginx/learn?lessonSlug=nginx-5-1-bat-bo-dem">Nginx 5.1</a>): ý nghĩa của <code>public</code>, <code>private</code>, <code>no-cache</code>, <code>no-store</code> và <code>immutable</code>, cách <code>ETag</code> / <code>If-None-Match</code> trả <code>304 Not Modified</code>, vì sao đổi tên tệp theo mã băm tốt hơn purge CDN, và vì sao ETag mặc định của Express chỉ tiết kiệm byte mà không tiết kiệm câu SQL. Ở đây ta <strong>không</strong> giảng lại phần cơ bản đó — ta đi sâu vào <strong>phối hợp header đa tầng dưới tải</strong>: tách thời hạn trình duyệt với CDN bằng <code>s-maxage</code>, san phẳng vách đá <code>p99</code> lúc hết hạn bằng <code>stale-while-revalidate</code>, và đo hai lỗi <code>Vary</code> làm hỏng dữ liệu hoặc đánh sập tỉ lệ trúng CDN về 0%.</p></div>

<p><strong>Tóm gọn trong 30 giây các chỉ thị lái đa tầng:</strong> Một phản hồi HTTP đi qua <em>cả</em> bộ đệm dùng chung (CDN, nginx) lẫn bộ đệm riêng trên trình duyệt người dùng. HTTP cho bạn các nút chỉnh riêng để mỗi tầng cư xử đúng ý:</p>

<table>
<thead>
<tr><th>Header / Chỉ thị</th><th>Ai tuân theo?</th><th>Vai trò trong chuỗi nhiều tầng</th></tr>
</thead>
<tbody>
<tr>
  <td><code>max-age=60</code></td>
  <td>Trình duyệt + Cache dùng chung</td>
  <td>Phản hồi còn tươi trong 60 giây ở mọi tầng (trừ khi tầng dùng chung bị ghi đè bởi <code>s-maxage</code>).</td>
</tr>
<tr>
  <td><code>s-maxage=300</code></td>
  <td><strong>CHỈ cache dùng chung</strong> (CDN, nginx)</td>
  <td>Ghi đè <code>max-age</code> ở biên! Vd <code>public, max-age=30, s-maxage=300</code> cho trình duyệt kiểm lại mỗi 30 giây còn Cloudflare che chắn VPS suốt 5 phút.</td>
</tr>
<tr>
  <td><code>stale-while-revalidate=60</code></td>
  <td>Trình duyệt hiện đại + CDN</td>
  <td>Sau khi hết hạn tươi, trả ngay bản cũ nhẹ (<code>STALE</code>, &lt;1 ms!) trong vòng 60 giây đồng thời kích hoạt MỘT lượt làm mới ngầm về gốc — xoá sạch cú nhảy vọt <code>p99</code>!</td>
</tr>
<tr>
  <td><code>stale-if-error=300</code></td>
  <td>CDN / reverse proxy</td>
  <td>Nếu máy gốc trả <code>5xx</code> hoặc timeout lúc làm mới, tiếp tục phục vụ bản cũ thêm 5 phút thay vì đập lỗi 502/524 vào mặt người dùng.</td>
</tr>
<tr>
  <td><code>ETag</code> + <code>If-None-Match</code></td>
  <td>Trình duyệt &harr; CDN &harr; Gốc</td>
  <td>Kiểm lại có điều kiện sau khi hết hạn: trả <code>304 Not Modified</code> (0 byte thân). Nhớ Demo 1 Phần B: tiết kiệm băng thông (và CPU nếu so trước DB), nhưng <strong>vẫn mất trọn 1 vòng RTT mạng</strong>.</td>
</tr>
<tr>
  <td><code>Vary: Accept-Encoding</code></td>
  <td>Cache dùng chung (CDN, nginx)</td>
  <td>Đưa giá trị header liệt kê vào khoá cache để bản nén gzip không trả nhầm cho client không nén. Liệt kê header biến thiên cao như <code>User-Agent</code> sẽ băm nát bộ đệm!</td>
</tr>
<tr>
  <td><code>Age: 42</code></td>
  <td>Header chẩn đoán do cache gắn</td>
  <td>Số giây phản hồi này đã nằm trong bộ đệm proxy/CDN. Cực kỳ hữu ích khi truy vết &quot;sao tôi vẫn thấy bản cũ?&quot;</td>
</tr>
</tbody>
</table>

<p>Nhìn điều xảy ra với <strong>đuôi độ trễ (<code>p99</code>)</strong> mỗi khi một khoá nóng trên CDN hết hạn giữa dòng lưu lượng đều đặn:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Hết hạn cứng (không SWR)</span><span class="lz-t"><code>public, s-maxage=60</code></span><span class="lz-d">Suốt 59,9 giây mọi lượt đều <code>HIT</code> (~0,4 ms). Đúng giây 60,0, khoá hết hạn — vị khách xui xẻo bị chặn chờ đủ lượt gọi về gốc (60+ ms), tạo một <strong>vách đá <code>p99</code></strong> lặp lại đều đặn!</span></div>
<div class="lz-step"><span class="lz-k">Làm mới ngầm (SWR)</span><span class="lz-t"><code>public, s-maxage=60, stale-while-revalidate=30</code></span><span class="lz-d">Đúng giây 60,0, điểm biên trả ngay <code>STALE</code> (~0,4 ms) VÀ bắn MỘT lượt làm mới ngầm về gốc. Người kế tiếp nhận bản mới v2 — <strong>không ai phải đứng chờ!</strong></span></div>
<div class="lz-step"><span class="lz-k">Kỷ luật khoá (<code>Vary</code>)</span><span class="lz-t">Chỉ <code>Vary: Accept-Encoding</code></span><span class="lz-d">Giữ số biến thể cực nhỏ (gzip/br/thô = 2&ndash;3 bản cho mỗi URL) để tỉ lệ trúng giữ ~98% thay vì vỡ nát về 0% do <code>Vary: User-Agent</code>.</span></div>
</div>

<p>Demo 2 kiểm chứng trực tiếp cả hai hiện tượng bằng một Edge Proxy chuẩn RFC 9111 viết bằng Node đứng trước máy gốc có độ trễ 60 ms (dùng <code>TTL = 1s</code> để 125 lượt gửi trong 2,5 giây băng qua hai mốc hết hạn), rồi thử ngay ba cấu hình <code>Vary</code> (thiếu <code>Vary: Accept-Encoding</code>, đúng <code>Vary: Accept-Encoding</code>, và sai <code>Vary: User-Agent</code>) trên 50 thiết bị khác nhau:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-9-1-tang-cache/02-header-cache-control-etag-swr.mjs (trích logic SWR + Vary của Edge)</span>
if (entry &amp;&amp; now &lt; entry.freshUntil) {
  edgeStats.hit++;
  res.writeHead(entry.status, { ...entry.headers, &#39;age&#39;: String(Math.floor((now - entry.storedAt) / 1000)), &#39;x-edge-cache&#39;: &#39;HIT&#39; });
  return res.end(entry.buf);
}
if (entry &amp;&amp; now &lt; entry.staleUntil) {
  edgeStats.stale++;
  const refreshKey = &#96;&#36;{req.url}::&#36;{vKey}&#96;;
  if (!inFlightRefresh.has(refreshKey)) {
    inFlightRefresh.add(refreshKey);
    fetchFromOrigin(req.url, req.headers).finally(() =&gt; inFlightRefresh.delete(refreshKey));
  }
  res.writeHead(entry.status, { ...entry.headers, &#39;x-edge-cache&#39;: &#39;STALE&#39; });
  return res.end(entry.buf);
}</code></pre>

<p>Chạy Demo 2 trên máy của bạn (~6 giây):</p>
<pre><code class="language-bash">node chay/perf-9-1-tang-cache/02-header-cache-control-etag-swr.mjs</code></pre>

<p>Output chạy thật đo trên máy soạn (macOS arm64, Node v26.8.1, một lần chạy — máy bạn sẽ khác):</p>

<div class="out">=== DEMO 2: STALE-WHILE-REVALIDATE CHAN VACH DA P99 &amp; BAY HEADER VARY ===
Env: darwin arm64 | Node v26.8.1 | Origin latency=60ms | TTL=1s

--- PHAN A: HET HAN CUNG (max-age=1) VS STALE-WHILE-REVALIDATE (SWR=5) QUA 2 MOC HET HAN ---
1. Het han cung (khong SWR)          | p50= 0.38ms | p95= 0.68ms | p99= 61.22ms | max= 63.2ms | HIT=123 STALE=0 MISS=3 | origin=3
2. Co stale-while-revalidate=5       | p50= 0.38ms | p95= 0.55ms | p99=  1.21ms | max=  2.2ms | HIT=119 STALE=6 MISS=1 | origin=3

--- PHAN B: HEADER VARY — THIEU VARY HONG BYTE, VARY: USER-AGENT GIET TI LE TRUNG ---
Thieu Vary: Accept-Encoding -&gt; Client A (gzip): MISS (81B, ce=gzip)
Thieu Vary: Accept-Encoding -&gt; Client B (identity): HIT (ce=gzip, JSON parse OK=false!)
Dung Vary: Accept-Encoding (50 User-Agent khac nhau): HIT=49/50 (98.0%), origin=1
Sai Vary: User-Agent (50 User-Agent khac nhau):       HIT=0/50 (0.0%), origin=50 (vo cache hoan toan!)</div>

<p>Nhìn hai phần kết quả sắc nét này:</p>
<ul>
  <li><strong>Phần A — <code>stale-while-revalidate</code> cắt <code>p99</code> đi 50,6 lần mà không tăng thêm một lượt gọi gốc nào:</strong> Cả hai lần chạy đều gọi máy gốc đúng <strong><code>3</code> lần</strong> trong 125 request. Khi hết hạn cứng, <code>p50</code> đẹp như mơ (<code>0,38 ms</code>) nhưng <strong><code>p99</code> vọt lên <code>61,22 ms</code></strong> (<code>max = 63,2 ms</code>) ngay tại 2 mốc hết hạn. Bật <code>stale-while-revalidate=5</code> trả ngay 6 lượt <code>STALE</code> trong lúc làm mới âm thầm ở nền — kéo <strong><code>p99</code> từ <code>61,22 ms</code> rơi xuống <code>1,21 ms</code></strong> (và <code>max</code> từ <code>63,2 ms</code> xuống <code>2,2 ms</code>)! Đánh đổi rõ ràng: tối đa 6 lượt trong 60 ms làm mới nền nhìn thấy bản <code>N</code> thay vì <code>N+1</code> — hoàn toàn ổn cho danh mục khoá học, bài viết, sản phẩm, và không dùng cho số dư ví tiền!</li>
  <li><strong>Phần B — Hai thái cực sai của header <code>Vary</code>:</strong>
    <ul>
      <li><em>Thiếu <code>Vary</code> (quên <code>Vary: Accept-Encoding</code>):</em> Client A xin <code>gzip</code> khiến biên lưu 81 byte nén; Client B xin văn bản thường (<code>identity</code>) lại nhận <code>HIT</code> chứa toàn byte nén nhị phân — <strong><code>JSON parse OK=false!</code></strong></li>
      <li><em>Thừa <code>Vary</code> (đặt <code>Vary: User-Agent</code>):</em> 50 thiết bị có chuỗi trình duyệt khác nhau sinh ra <strong>50 khoá cache riêng biệt</strong> — đánh sập tỉ lệ trúng từ <strong><code>98,0%</code> (1 lượt về gốc)</strong> xuống tròn <strong><code>0,0%</code> (50 lượt về gốc)!</strong> Đây là một trong những lỗi hiệu năng lén lút nhất ngoài thực tế: header vẫn ghi <code>Cache-Control: public, s-maxage=300</code>, nhưng CPU máy gốc vẫn đỏ rực vì một middleware vô tình nhét <code>Vary: User-Agent</code> hoặc <code>Vary: Cookie</code>!</li>
    </ul>
  </li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — thấy <code>Cache-Control: public</code> là yên tâm mà không kiểm <code>Vary</code> bị framework tự gắn thêm <code>Vary: Cookie</code> / <code>Vary: User-Agent</code>, hoặc quên <code>Vary: Accept-Encoding</code>.</strong> Bất cứ khi nào một endpoint công khai có tỉ lệ trúng CDN thấp bất thường dù TTL dài, hãy chạy ngay <code>curl -sI</code> soi dòng <code>Vary</code>! Chỉ giữ trong <code>Vary</code> các header có rất ít giá trị (thường chỉ <code>Accept-Encoding</code>, và <code>Accept-Language</code> nếu đã chuẩn hoá về đúng 2&ndash;3 mã như <code>en</code>/<code>vi</code> ở biên).</p></div>

<h3>3. Dữ liệu theo người dùng không được cache ở biên — rò rỉ PII, Web Cache Deception và kiến trúc tách Vỏ công khai + Lớp cá nhân (Demo 3)</h3>

<p>Luật bảo mật số 1 của cache nhiều tầng không có ngoại lệ: <strong>TUYỆT ĐỐI KHÔNG cache phản hồi có dữ liệu theo từng người dùng (đã đăng nhập hoặc cá nhân hoá) ở bộ đệm dùng chung (điểm biên CDN hoặc <code>proxy_cache</code> chung của nginx).</strong> Ở <a href="/courses/api-design/learn?lessonSlug=api-9-1-cache">API Design 9.1</a> (và <a href="/courses/nginx/learn?lessonSlug=nginx-5-2-cai-gi-duoc-cache">Nginx 5.2</a>), bạn đã thấy chỉ một chữ <code>public</code> sai trên danh sách có <code>Authorization</code> làm lộ lượt đặt của người này sang người khác. Trên web full-stack thật như <strong>cuongthai.com</strong> hay <strong>LabFlow</strong>, cái bẫy còn tinh vi hơn — vì phần lớn trang thật đều là <strong>trang trộn lẫn (mixed page)</strong>!</p>

<p>Thử nghĩ lúc bạn mở một bài học trên <code>cuongthai.com</code>: <strong>98% nội dung (37,3 KB)</strong> là bài giảng công khai giống hệt nhau cho cả 10.000 sinh viên, nhưng <strong>2% góc trên bên phải (130 byte)</strong> lại là dữ liệu cá nhân — tên, email, tiến độ <code>completedPct: 72%</code> và hạn mức AI còn lại trong ngày (xác thực qua <code>Cookie: session=...</code>). Khi gặp trang trộn lẫn, lập trình viên rất dễ rơi vào một trong hai sai lầm trước khi tách đúng cách:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Sai lầm A: Gắn <code>public, s-maxage=300</code> cho URL trộn lẫn</div><div class="lz-nsub">CDN dùng chung lập khoá theo URL (bỏ qua <code>Cookie</code>). Sinh viên Minh mở trước &rarr; biên lưu luôn email và hạn mức AI của Minh &rarr; 50 ms sau sinh viên Hoa mở cùng URL và nhận ngay <strong>dữ liệu cá nhân của Minh</strong> từ Edge <code>HIT</code>!</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Sai lầm B: Gắn <code>private, no-store</code> cho cả trang trộn lẫn</div><div class="lz-nsub">An toàn 100% (0 rò rỉ!), <strong>nhưng tỉ lệ trúng CDN = 0%</strong>: mỗi lượt mở bài đều bắt VPS và PostgreSQL truy xuất rồi gửi đi lặp lại đúng 37,3 KB nội dung công khai!</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Khuôn mẫu chuẩn production: Tách Vỏ công khai + Lớp cá nhân</div><div class="lz-nsub">Trả 37,3 KB bài học công khai từ <code>/api/courses/:slug/public</code> với <code>public, s-maxage=300, stale-while-revalidate=60</code> (<strong>99% CDN HIT!</strong>), và gọi song song 130 byte tiến độ từ <code>/api/me/progress/:slug</code> với <code>private, no-store</code> (nhẹ, đọc Redis/PK 1 ms, <strong>0 rò rỉ PII!</strong>).</div></div></div>
</div>

<p>Và còn một đòn tấn công nguy hiểm nữa nhắm thẳng vào cache biên: <strong>Web Cache Deception (lừa bộ đệm web)</strong>. Giả sử route xác thực <code>/api/account/me</code> khớp lỏng theo tiền tố (hoặc có router dự phòng) VÀ quên gửi rõ header <code>Cache-Control: private, no-store</code>. Vì nhiều CDN mặc định cache các URL có đuôi tĩnh (<code>.css</code>, <code>.js</code>, <code>.png</code>) khi máy gốc không gửi <code>Cache-Control</code>, kẻ tấn công chỉ việc dụ nạn nhân Minh bấm vào đường link <code>https://site.com/api/account/me/avatar.css</code>! Trình duyệt Minh tự đính kèm cookie đăng nhập; máy gốc trả JSON hồ sơ bí mật của Minh mà không có <code>Cache-Control</code>; CDN thấy đuôi <code>.css</code> nên lưu luôn vào biên; ngay sau đó kẻ tấn công gọi đúng URL ấy <em>không cần cookie</em> và lấy trọn thông tin cá nhân của Minh qua <code>X-Edge-Cache: HIT</code>!</p>

<p>Demo 3 chạy sống cả ba kịch bản trên <code>127.0.0.1</code> — tái hiện rò rỉ PII qua Cookie trên trang trộn (Phần A), tái hiện tấn công Web Cache Deception trên <code>/api/account/me/avatar.css</code> (Phần B), và đo tải thật so sánh <strong>Trộn chung (<code>private, no-store</code>)</strong> với <strong>Tách Vỏ công khai + Lớp cá nhân</strong> dưới 16 client xoay vòng 3 tài khoản sinh viên đồng thời kiểm soát chặt số lượt rò rỉ (Phần C):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-9-1-tang-cache/03-du-lieu-ca-nhan-bien.mjs (trích kiến trúc tách Vỏ công khai + Lớp cá nhân)</span>
<span class="tok-comment">// 3a. Vỏ công khai: 37,3 KB giống nhau cho mọi sinh viên -&gt; cache thoải mái ở điểm biên CDN!</span>
if (req.url === &#39;/api/courses/perf-9-1/public&#39;) {
  res.writeHead(200, {
    &#39;Content-Type&#39;: &#39;application/json&#39;,
    &#39;Cache-Control&#39;: &#39;public, max-age=60, s-maxage=300, stale-while-revalidate=60&#39;,
    &#39;Content-Length&#39;: String(PUBLIC_JSON_BUF.length),
  });
  return res.end(PUBLIC_JSON_BUF);
}

<span class="tok-comment">// 3b. Lớp cá nhân: ~130 byte tiến độ riêng -&gt; LUÔN đi thẳng qua biên (BYPASS)!</span>
if (req.url === &#39;/api/me/progress/perf-9-1&#39;) {
  const body = Buffer.from(JSON.stringify({ viewer: user }));
  res.writeHead(200, {
    &#39;Content-Type&#39;: &#39;application/json&#39;,
    &#39;Cache-Control&#39;: &#39;private, no-store&#39;,
    &#39;Content-Length&#39;: String(body.length),
  });
  return res.end(body);
}</code></pre>

<p>Chạy Demo 3 trên máy của bạn (~4 giây):</p>
<pre><code class="language-bash">node chay/perf-9-1-tang-cache/03-du-lieu-ca-nhan-bien.mjs</code></pre>

<p>Output chạy thật đo trên máy soạn (macOS arm64, Node v26.8.1, một lần chạy — máy bạn sẽ khác):</p>

<div class="out">=== DEMO 3: DU LIEU CA NHAN O BIEN — RO RI PII, WEB CACHE DECEPTION &amp; TACH VO CONG KHAI ===
Env: darwin arm64 | Node v26.8.1 | Public shell=37.3 KB

--- PHAN A: LOI TRON DU LIEU CA NHAN + PUBLIC TREN CUNG 1 URL ---
Minh goi /api/course-mixed-buggy -&gt; X-Edge-Cache=MISS | nhan email=minh.se1801@sv.example
Hoa  goi /api/course-mixed-buggy -&gt; X-Edge-Cache=HIT  | nhan email=minh.se1801@sv.example  &lt;-- RO RI PII!

--- PHAN B: TAN CONG WEB CACHE DECEPTION (/api/account/me/avatar.css) ---
1. Nan nhan Minh bam link /api/account/me/avatar.css (co Cookie) -&gt; X-Edge-Cache=MISS
2. Ke tan cong goi cung URL (KHONG CO COOKIE)                    -&gt; X-Edge-Cache=HIT | lay duoc: Nguyen Van Minh (minh.se1801@sv.example, quota=45)!

--- PHAN C: DO HIEU NANG DUOI TAI (16 CLIENT, 1200ms, 3 NGUOI DUNG XOAY VONG) ---
1. Tron chung (private, no-store)    | RPS= 1241.5 | p50=12.92ms | p95=14.90ms | DB_nang=1504 | Origin_BW= 54.94MB | Leaks=0
2. Tach Vo public + Lop private      | RPS= 5229.9 | p50= 2.83ms | p95= 4.31ms | DB_nang=  16 | Origin_BW=  1.29MB | Leaks=0
=&gt; Tach Vo public + Lop private: RPS tang 4.2x, p95 giam 3.5x, truy van nang giam 1504 -&gt; 16, bang thong VPS giam 42.7x, 0 ro ri PII!</div>

<p>Soi kỹ Phần C — có một chi tiết cực đắt ẩn ngay trong bảng số:</p>
<ul>
  <li>Tách trang trộn thành <strong>Vỏ công khai + Lớp cá nhân</strong> đẩy thông lượng lên <strong>4,2 lần</strong> (<code>1.241,5 &rarr; 5.229,9 RPS</code>), giảm <code>p95</code> <strong>3,5 lần</strong> (<code>14,90 &rarr; 4,31 ms</code>), hạ số truy vấn nặng từ <strong><code>1.504</code> xuống <code>16</code></strong>, cắt băng thông VPS gốc <strong>42,7 lần</strong> (<code>54,94 MB &rarr; 1,29 MB</code>) và giữ vững <strong><code>Leaks = 0</code></strong> qua hàng nghìn lượt xoay vòng nhiều người dùng!</li>
  <li><strong>Phát hiện phụ cực hay — sao <code>DB_nang</code> lại là <code>16</code> chứ không phải <code>1</code>?</strong> Vì cả 16 client đồng thời cùng ập vào lúc bộ đệm biên đang <em>nguội</em> trước khi phản hồi 8 ms đầu tiên kịp quay về điền vào cache! Cả 16 lượt lọt thẳng xuống gốc cùng một mili-giây — chính là một cú <strong>giẫm đạp bộ đệm (cache stampede)</strong> thu nhỏ. Sang ngay <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-2-neu-da-hoc-redis">Bài 9.2</a>, bạn sẽ đo cú giẫm đạp cỡ lớn dưới tải và khoá chặt nó về đúng 1 lượt gọi DB bằng khoá đơn luồng (singleflight)!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — quên gắn <code>Cache-Control: private, no-store</code> trên API có đăng nhập rồi tin &quot;CDN mặc định không cache JSON đâu.&quot;</strong> Demo 3 Phần B vừa chứng minh im lặng là chết người: khi máy gốc bỏ trống <code>Cache-Control</code> và router khớp lỏng <code>/api/account/me/avatar.css</code>, luật cache mặc định theo đuôi tệp của CDN biến URL vô hại thành lỗ hổng <strong>Web Cache Deception</strong>! Phòng thủ chiều sâu cần ĐỦ BA LỚP: (1) middleware mặc định gắn <code>Cache-Control: private, no-store</code> cho mọi route đã xác thực, (2) định tuyến khớp chính xác trả <code>404</code> với đuôi lạ như <code>/avatar.css</code>, và (3) luật cache CDN chỉ áp lên đường dẫn công khai cụ thể thay vì gom đại theo đuôi tệp.</p></div>

<h3>4. Sơ đồ tầng cache cho cuongthai.com</h3>

<p>Giờ ta ghép toàn bộ kiến thức vào đúng hạ tầng thật của <strong>cuongthai.com</strong>: <strong>Cloudflare (DNS + proxy/CDN)</strong> + <strong>Cloudflare R2</strong> (ảnh/video, không tính phí băng thông ra) &rarr; <strong>nginx</strong> &rarr; <strong>Docker Compose trên một VPS 6 GB RAM</strong> chạy Next.js, Express + TypeScript, PostgreSQL (qua Prisma) và Redis.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">L1 &middot; Trình duyệt</span><span class="lz-v">Giữ <code>/_next/static/*</code> có mã băm và ảnh/video R2 suốt <strong>1 năm (<code>immutable</code>)</strong>; giữ JSON bài học công khai ngắn (<code>max-age=60</code>) hoặc kiểm lại HTML bằng <code>no-cache</code> + <code>ETag</code>; tuyệt đối không lưu <code>private, no-store</code>.</span></div>
<div class="lz-layer"><span class="lz-k">L2 &middot; Cloudflare Edge + R2</span><span class="lz-v">Phục vụ ảnh/video từ R2 và <code>/_next/static/*</code> toàn cầu với <strong>0 lượt chạm VPS 6 GB</strong>; cache các route vỏ công khai của khoá học/danh mục (<code>s-maxage=300, stale-while-revalidate=60</code>); <strong>BYPASS</strong> mọi route cá nhân <code>/api/me/*</code>, CT Work và cổng AI/stream.</span></div>
<div class="lz-layer"><span class="lz-k">L3 &middot; nginx (cửa VPS)</span><span class="lz-v">Kết thúc TLS/HTTP2, cho header <code>Cache-Control</code> của Next.js &amp; Express đi qua <strong>nguyên vẹn</strong> ở các <code>location</code> riêng (không dùng <code>proxy_hide_header</code> nuốt bừa header trên các route tĩnh/công khai — xem <a href="/courses/deploy-vps/learn?lessonSlug=deploy-12-4-cdn-tep-tinh">Deploy VPS 12.4</a> và <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-3-cdn">Bài 9.3</a>), và chỉ bật micro-cache khi cần ở route đọc công khai 100%.</span></div>
<div class="lz-layer"><span class="lz-k">L4 &middot; Next.js / Express + Redis</span><span class="lz-v"><strong>Redis</strong> (có trần <code>--maxmemory</code> rõ ràng để không bao giờ giành RAM của PostgreSQL trên VPS 6 GB!) cache truy vấn tổng hợp đắt tiền (danh mục khoá học, bảng xếp hạng) VÀ dữ liệu cá nhân nóng gắn khoá rõ theo <code>userId</code> (<code>ct:user:{id}:progress</code>, bộ đếm chống spam, trạng thái cầu dao cổng LLM) với TTL + xoá khi ghi. Xem thêm <a href="/courses/nextjs/learn?lessonSlug=nextjs-10-2-cache">Next.js 10.2</a> cho lớp cache nội bộ của Next.js.</span></div>
<div class="lz-layer"><span class="lz-k">L5 &middot; PostgreSQL <code>shared_buffers</code></span><span class="lz-v">Nguồn sự thật duy nhất cho mọi dữ liệu quan hệ (đăng ký, thuê việc/lease của CT Work, lượt đặt). Chỉnh cỡ hợp lý cho VPS 6 GB cùng page cache của Linux để các trang bảng/index nóng nằm trong RAM mà không đẩy máy vào OOM (<code>exit 137</code>).</span></div>
</div>

<table>
<thead>
<tr><th>Đường dẫn / Tài nguyên trên cuongthai.com</th><th>Tầng cache áp dụng</th><th>Chính sách Header / Khoá</th><th>Vì sao đặt ở tầng này?</th></tr>
</thead>
<tbody>
<tr>
  <td><code>/_next/static/*</code> (JS/CSS/font có mã băm)</td>
  <td>L1 Trình duyệt + L2 Cloudflare</td>
  <td><code>public, max-age=31536000, immutable</code></td>
  <td>Mỗi bản build đổi tên tệp theo mã băm &rarr; cache 1 năm an toàn 100%; 0 lượt chạm VPS.</td>
</tr>
<tr>
  <td>Ảnh, slide, video khoá học (Cloudflare R2)</td>
  <td>L1 Trình duyệt + L2 Cloudflare (trước R2)</td>
  <td><code>public, max-age=31536000, immutable</code> (đổi tiền tố/khoá khi sửa)</td>
  <td>Tách hoàn toàn tệp nặng khỏi đĩa &amp; RAM VPS; R2 không tốn phí băng thông ra (<a href="/courses/object-storage">/courses/object-storage</a>).</td>
</tr>
<tr>
  <td>Danh mục khoá học &amp; nội dung bài học công khai</td>
  <td>L1 (ngắn) + L2 Cloudflare + L4 Redis</td>
  <td><code>public, max-age=60, s-maxage=300, stale-while-revalidate=60</code>, <code>Vary: Accept-Encoding</code></td>
  <td>Giống nhau cho mọi học viên; SWR giữ <code>p99</code> phẳng; Redis che DB khi biên bị MISS.</td>
</tr>
<tr>
  <td>Route cá nhân (<code>/api/me/*</code>, tiến độ, CT Work)</td>
  <td><strong>CHỈ L4 Redis</strong> (khoá theo <code>userId</code>) + L5 PG</td>
  <td><code>Cache-Control: private, no-store</code></td>
  <td>Triệt tiêu rủi ro lộ chéo người dùng ở Cloudflare/nginx; Redis vẫn giúp đọc cá nhân siêu nhanh.</td>
</tr>
<tr>
  <td>Chat AI / cổng LLM / lệnh ghi (<code>POST</code>/<code>PATCH</code>)</td>
  <td><strong>Không cache HTTP</strong> (L5 PG / stream bất đồng bộ)</td>
  <td><code>Cache-Control: private, no-store</code></td>
  <td>Động, riêng tư, tính tiền theo token; tác vụ AI lâu chạy stream/nền để tránh mốc cắt <code>524</code> (~100&ndash;125 giây) của Cloudflare.</td>
</tr>
</tbody>
</table>

<div class="note-ct"><strong>Bài toán ngân sách RAM thật trên VPS 6 GB của cuongthai.com:</strong> Vì Next.js, Express, PostgreSQL và Redis dùng chung <strong>một VPS 6 GB RAM</strong> (nơi việc build trước kia từng bị hệ điều hành giết OOM <code>exit 137</code>), đặt cache đúng tầng không chỉ giúp web nhanh mà còn <em>bảo vệ RAM VPS</em>. Đẩy tài nguyên tĩnh và media ra Trình duyệt + Cloudflare + R2 tốn <strong>0 MB</strong> RAM VPS! Bên trong VPS, luôn đặt trần <code>maxmemory</code> cùng chính sách đẩy khoá (như <code>allkeys-lru</code>) cho Redis để bộ đệm không bao giờ phình to chiếm RAM của PostgreSQL hay gọi OOM killer.</div>

<p>Dưới đây là cấu hình mẫu cho nginx trên cuongthai.com để phân tách rõ ba vùng route (đoạn này không chạy trực tiếp trong bài — cần nginx thật; hành vi chuyển tiếp header và proxy tương đương đã chạy đo ở Demo 1&ndash;3 phía trên):</p>

<pre><code class="language-nginx"><span class="tok-comment"># Cấu hình nginx minh hoạ cho cuongthai.com (không chạy trong bài; hành vi tương đương đã đo ở Demo 1-3)</span>
<span class="tok-comment"># 1. Tách riêng /_next/static/: để header immutable của Next.js đi qua nguyên vẹn!</span>
location /_next/static/ {
    proxy_pass http://nextjs:3000;
}

<span class="tok-comment"># 2. API cá nhân: cấm proxy_cache; ẩn Cache-Control từ gốc để nginx ghi đè gọn còn đúng một header an toàn (tránh trùng/mâu thuẫn)</span>
location /api/me/ {
    proxy_pass http://express:4000;
    proxy_no_cache 1;
    proxy_cache_bypass 1;
    proxy_hide_header Cache-Control;
    add_header Cache-Control &quot;private, no-store&quot; always;
}

<span class="tok-comment"># 3. API công khai: tôn trọng Cache-Control từ Express (public, max-age=60, s-maxage=300, SWR)</span>
location /api/public/ {
    proxy_pass http://express:4000;
    <span class="tok-comment"># TUYỆT ĐỐI không đặt proxy_hide_header Cache-Control ở đây! Kiểm chứng bằng curl -I ở Bài 9.3.</span>
}</code></pre>

<p>Các bài tiếp theo trong Chương 9 sẽ đi sâu vào từng tầng riêng lẻ: <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-2-neu-da-hoc-redis">Bài 9.2</a> xử lý các khuôn Redis và khoá chống giẫm đạp dưới tải, <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-3-cdn">Bài 9.3</a> đi sâu vào Cloudflare Cache Rules, <code>cf-cache-status</code> và kiểm thực tế bằng <code>curl -I</code>, còn <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-4-do-cache">Bài 9.4</a> hướng dẫn đo tỉ lệ trúng và so k6 lúc cache nguội với cache ấm.</p>

<h3>5. Nếu&hellip; thì sao? Góc kẻ xấu và sự cố thật</h3>

<ul>
  <li><strong>Nếu kẻ xấu bắn tràn tham số ngẫu nhiên (<code>/api/public/catalog?cb=918273</code>) để phá cache CDN thì sao? (Tấn công Cache-Busting Flood):</strong> Theo mặc định, mỗi chuỗi query khác nhau tạo một khoá cache mới — biến 100% request thành <code>MISS</code> lao thẳng xuyên qua Cloudflare đập vào VPS 6 GB của bạn! <em>Cách phòng:</em> cấu hình Cloudflare Cache Rules bỏ qua/lọc mọi query không thuộc danh sách cho phép trên trang công khai, giới hạn tốc độ ở gốc, và tìm hiểu sâu hơn về phòng thủ lưu lượng ở <a href="/courses/ddos-protection">/courses/ddos-protection</a> (bạn sẽ học kỹ ở khoá đó).</li>
  <li><strong>Nếu kẻ tấn công khai thác Web Cache Deception hoặc Web Cache Poisoning (đầu độc bộ đệm)?</strong> Demo 3 Phần B vừa tái hiện <strong>Web Cache Deception</strong> (<code>/api/account/me/avatar.css</code> đánh cắp JSON cá nhân). Người anh em song sinh là <strong>Web Cache Poisoning</strong>: nếu ứng dụng đọc một header không nằm trong khoá cache (như <code>X-Forwarded-Host</code>) rồi nhúng thẳng vào thẻ <code>&lt;script src=&quot;...&quot;&gt;</code> trong HTML được cache, chỉ một request độc hại là đủ đầu độc trang cho hàng nghìn người dùng vô tội! <em>Cách phòng:</em> không bao giờ phản chiếu header không tin cậy vào phản hồi cache được, định tuyến khớp chính xác, và bắt buộc <code>Cache-Control: private, no-store</code> trên mọi route xác thực.</li>
  <li><strong>Nếu bạn vừa deploy bản vá lỗi và bấm purge CDN, nhưng người dùng vẫn báo thấy lỗi cũ thì sao?</strong> Hãy nhớ đủ 5 tầng! Purge trên Cloudflare chỉ dọn Tầng 2 — nó không chạm vào Tầng 1 (trình duyệt đang giữ <code>immutable</code> hoặc <code>max-age</code> dài) và cũng không xoá Tầng 4 (khoá Redis quên xoá khi deploy). Xem quy trình truy vết từng tầng ở <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-8-3-cache">Debug có phương pháp 8.3 — Trạng thái cũ: trình duyệt, CDN, Redis, bản build cũ</a>.</li>
  <li><strong>Sự cố thật — Cloudflare sập toàn cầu ngày 18/11/2025:</strong> Theo báo cáo postmortem chính thức của Cloudflare, lúc 11:05 UTC một thay đổi quyền truy cập cơ sở dữ liệu ClickHouse khiến truy vấn sinh &quot;feature file&quot; của Bot Management trả về các dòng trùng lặp, làm tệp phình gần gấp đôi khi lan ra khắp mạng biên toàn cầu. Tệp quá cỡ vượt giới hạn cấp phát trước 200 feature trong proxy lõi FL2 (viết bằng Rust) và kích hoạt lỗi <code>unwrap()</code> không được xử lý, gây lỗi <code>5xx</code> diện rộng từ 11:20 UTC (lưu lượng lõi gần bình thường lúc 14:30 UTC, khôi phục hoàn toàn lúc 17:06 UTC). <em>Bài học:</em> tầng biên/CDN nhân tốc độ lên gấp nhiều lần, <strong>đồng thời</strong> nằm trên đường sống còn của mọi request — hãy kiểm tệp cấu hình/luật biên chặt như kiểm đầu vào người dùng, phát hành từng bước có công tắc tắt, và biết rõ máy gốc sẽ chịu tải ra sao nếu tầng cache gặp sự cố (sẽ học kỹ về vận hành quy mô lớn ở <a href="/courses/van-hanh-he-thong-lon">/courses/van-hanh-he-thong-lon</a>).</li>
</ul>

<h3>6. Ở công ty làm thế nào</h3>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Chốt Ma trận phân loại Cache theo từng route trước khi code</div><div class="lz-nsub">Mỗi endpoint trong tài liệu API được tech lead và đội bảo mật duyệt vào đúng một nhóm: <em>Công khai bất biến</em>, <em>Công khai TTL + SWR</em>, <em>Riêng tư trình duyệt kiểm lại</em>, hoặc <em>Cấm lưu (no-store)</em>. Cấm để bất kỳ route nào ra production với <code>Cache-Control</code> trống!</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Kiểm header qua CỬA TRƯỚC ngay trong CI và smoke test</div><div class="lz-nsub">Không bao giờ đọc file cấu hình app rồi tin (nginx hoặc Cloudflare có thể nuốt/ghi đè header). Chạy kiểm tra tự động <code>curl -I</code> vào URL staging sau deploy để khẳng định <code>Cache-Control</code>, <code>Vary</code>, <code>cf-cache-status</code> / <code>X-Cache-Status</code> — kèm bài test tự động 2 tài khoản chứng minh Người B không bao giờ nhận PII của Người A!</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Load test trên staging ở CẢ hai trạng thái cache nguội và cache ấm</div><div class="lz-nsub">Lên kế hoạch load test có người duyệt và báo trước trên staging, gắn ngưỡng đạt/không đạt từ SLO (vd cache ấm <code>p95 &lt; 25 ms</code>, tỉ lệ trúng biên <code>&gt; 90%</code>, lúc cache nguội máy gốc không văng 5xx). Tỉ lệ trúng 99% có thể giấu kín một truy vấn cực chậm đủ đánh sập production ngay khi cache bị xoá (đo kỹ ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-4-do-cache">Bài 9.4</a>).</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Gửi báo cáo trước/sau và cảnh báo tụt tỉ lệ trúng sau mỗi bản phát hành</div><div class="lz-nsub">Gửi tech lead bảng số trước/sau (RPS, p95, p99, lượt gọi DB, băng thông gốc MB/s như Demo 1 &amp; Demo 3) và đặt cảnh báo khi tỉ lệ trúng CDN/Redis tụt đột ngột sau deploy — dấu hiệu sớm nhất cho thấy ai đó vừa lỡ tay thêm <code>Vary: User-Agent</code> hay làm hỏng khoá cache!</div></div></div>
</div>

<h3>7. Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] &quot;Kể tên các tầng cache từ trình duyệt người dùng xuống tới PostgreSQL. Nếu backend đã cache trong Redis (0,8 ms) rồi, sao vẫn cần CDN hay cache trình duyệt?&quot;</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Năm tầng gồm: (1) Trình duyệt, (2) Điểm biên CDN, (3) Reverse proxy (nginx), (4) RAM ứng dụng / Redis, và (5) <code>shared_buffers</code> + OS page cache của PostgreSQL. Dù Redis trả lời trong <code>0,87 ms</code> (Demo 1), request vẫn phải đi xuyên Internet tới VPS, chịu trọn độ trễ mạng WAN (vd <code>22,86 ms</code> p95 với RTT 20 ms) và ngốn băng thông lẫn CPU Node.js. Trả nội dung công khai từ điểm biên CDN gần người dùng kéo độ trễ xuống <code>4,16 ms</code>, còn cache trình duyệt đưa nó về <strong><code>0 ms</code> và <code>0 byte</code></strong>!</li>
      <li><em>Câu đào sâu &quot;Vì sao?&quot;:</em> &quot;Sao <code>shared_buffers</code> của PostgreSQL đạt tỉ lệ trúng <code>99,86%</code> rồi mà vẫn chậm?&quot; &rarr; Vì <code>shared_buffers</code> chỉ giúp tránh đọc ổ đĩa SSD; PostgreSQL vẫn phải phân tích SQL, giữ một kết nối pool và đốt CPU gom nhóm 60.000 dòng ngay trong RAM (<code>397,7 RPS</code> so với <code>16.864,8 RPS</code> của Redis — chênh <code>42,4 lần</code> ở Demo 1!).</li>
      <li><em>Lỗi hay gặp:</em> Trả lời &quot;Redis nằm trong RAM rồi nên thêm CDN cũng không nhanh hơn bao nhiêu&quot; (quên mất độ trễ đường truyền WAN và băng thông VPS).</li>
    </ul>
  </li>
  <li><strong>[Junior &middot; 1&ndash;2 năm] &quot;Phân biệt <code>max-age</code> với <code>s-maxage</code>, và giải thích vì sao header <code>Vary</code> cấu hình sai có thể làm hỏng dữ liệu hoặc đánh sập tỉ lệ trúng CDN về 0%.&quot;</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> <code>max-age</code> áp cho mọi tầng cache (trình duyệt lẫn CDN), còn <code>s-maxage</code> <strong>chỉ áp cho cache dùng chung</strong> (CDN/nginx) và ghi đè <code>max-age</code> tại đó — giúp trình duyệt cập nhật sớm hơn trong khi CDN vẫn che chắn VPS dài hơn. <code>Vary</code> báo cho cache dùng chung phải gộp header nào của request vào khoá cache: thiếu <code>Vary: Accept-Encoding</code> làm proxy trả nhầm byte nén gzip cho client không giải nén (hỏng JSON trong Demo 2), còn đặt header biến thiên cao như <code>Vary: User-Agent</code> băm khoá cache thành từng thiết bị riêng lẻ, kéo tỉ lệ trúng từ <strong>98,0% rơi xuống 0,0%</strong>!</li>
      <li><em>Câu đào sâu &quot;Vì sao?&quot;:</em> &quot;Dùng <code>ETag</code> + <code>304 Not Modified</code> có triệt tiêu được độ trễ không?&quot; &rarr; Không — nó chỉ bỏ phần thân dữ liệu (và bỏ truy vấn DB nếu so trước SQL), còn client vẫn mất trọn một vòng RTT mạng để hỏi server xem nhãn có đổi không (<code>22,44 ms</code> ở Demo 1 Phần B).</li>
      <li><em>Lỗi hay gặp:</em> Nhầm <code>no-cache</code> (được lưu, nhưng phải hỏi lại trước khi dùng) với <code>no-store</code> (cấm lưu ở mọi nơi).</li>
    </ul>
  </li>
  <li><strong>[Mid-level] &quot;Một trang bài học hay sản phẩm có 40 KB nội dung công khai kèm 120 byte thông tin người dùng đang đăng nhập (tên, tiến độ, số giỏ hàng). Bạn thiết kế cache thế nào để vừa nhanh vừa không bao giờ lộ PII?&quot;</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Tuyệt đối không gắn <code>public</code> cho URL trộn lẫn (sẽ lộ PII của Người A sang Người B ở biên như Demo 3 Phần A), và cũng không nên hy sinh toàn bộ CDN bằng cách gắn <code>private, no-store</code> cho cả 40 KB. Giải pháp chuẩn là <strong>tách Vỏ công khai + Lớp cá nhân</strong>: đẩy 40 KB nội dung công khai ra endpoint không dùng Cookie với <code>public, max-age=60, s-maxage=300, stale-while-revalidate=60</code> (99% CDN HIT), rồi gọi riêng 120 byte trạng thái cá nhân ở <code>/api/me/...</code> với <code>Cache-Control: private, no-store</code> (đọc nhanh từ Redis theo khoá <code>userId</code>). Trong Demo 3, cách tách này tăng RPS <strong>4,2 lần</strong>, giảm băng thông gốc <strong>42,7 lần</strong> và giữ <strong>0 rò rỉ PII</strong>.</li>
      <li><em>Câu đào sâu &quot;Vì sao?&quot;:</em> &quot;Web Cache Deception là gì và chặn trên endpoint cá nhân đó bằng cách nào?&quot; &rarr; Kẻ xấu dụ người đã đăng nhập bấm <code>/api/me/progress/x.css</code> để lợi dụng router khớp lỏng và thiếu <code>Cache-Control</code>, khiến CDN cache luôn JSON bí mật theo đuôi <code>.css</code>. Chặn bằng đủ 3 chốt: luôn gắn <code>Cache-Control: private, no-store</code> cho mọi route xác thực, khớp đường dẫn chính xác (trả <code>404</code> với đuôi lạ), và luật CDN chỉ cache đường dẫn công khai rõ ràng.</li>
      <li><em>Lỗi hay gặp:</em> Đề xuất gắn <code>Vary: Cookie</code> lên URL công khai ở CDN (vừa phá nát tỉ lệ trúng dùng chung, vừa dễ dính lỗi cấu hình rò rỉ).</li>
    </ul>
  </li>
  <li><strong>[Senior / SRE &middot; 3+ năm] &quot;CDN danh mục công khai của chúng ta có tỉ lệ trúng 98%, <code>p50 = 0,4 ms</code>, nhưng cứ mỗi phút đúng lúc TTL hết hạn là <code>p99</code> vọt quá 60 ms. Bạn xử lý thế nào, và nếu 50 điểm biên cùng MISS một lúc thì sao?&quot;</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Vách đá <code>p99</code> định kỳ đó sinh ra do hết hạn cứng bắt request xui xẻo đứng chờ máy gốc đồng bộ. Thêm <strong><code>stale-while-revalidate</code></strong> cho phép biên trả ngay bản cũ nhẹ (~0,4 ms) đồng thời kích hoạt một lượt làm mới ngầm — Demo 2 đo được <code>p99</code> giảm <strong>50,6 lần</strong> (<code>61,22 &rarr; 1,21 ms</code>)! Gắn thêm <code>stale-if-error</code> để khi gốc trục trặc người dùng không thấy lỗi 5xx. Nếu nhiều điểm biên cùng hết hạn một lúc, kết hợp thêm <strong>Tiered Cache / Origin Shield</strong> ở CDN (Bài 9.3) và <strong>gom request trùng / khoá đơn luồng (singleflight)</strong> ở tầng ứng dụng/Redis (Bài 9.2) để chỉ 1 truy vấn chạm PostgreSQL.</li>
      <li><em>Câu đào sâu &quot;Vì sao?&quot;:</em> &quot;Khi nào KHÔNG được dùng <code>stale-while-revalidate</code>?&quot; &rarr; Khi trả dữ liệu trễ dù chỉ 1 giây cũng phá vỡ nghiệp vụ nghiêm ngặt (số chỗ trống lúc đặt phòng cuối, số dư tài khoản, thu hồi quyền truy cập hay đổi mật khẩu).</li>
      <li><em>Lỗi hay gặp:</em> Chỉ tăng cứng TTL lên 24 giờ để &quot;né&quot; hết hạn (gây lỗi dữ liệu cũ nặng thay vì làm mượt quá trình làm mới).</li>
    </ul>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li><strong>Chạy cả ba demo đo thật trên <code>127.0.0.1</code></strong> (Demo 1 cần <code>cong-cu/pg-tam.mjs</code> và <code>cong-cu/redis-tam.mjs</code> dựng ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Bài 0.3</a>):<br>
  <code>node chay/perf-9-1-tang-cache/01-do-5-tang-cache.mjs</code><br>
  <code>node chay/perf-9-1-tang-cache/02-header-cache-control-etag-swr.mjs</code><br>
  <code>node chay/perf-9-1-tang-cache/03-du-lieu-ca-nhan-bien.mjs</code></li>
  <li><strong>Thử độ trễ mạng xuyên lục địa (Demo 1):</strong> Mở <code>chay/perf-9-1-tang-cache/01-do-5-tang-cache.mjs</code>, tạm đổi <code>const ORIGIN_RTT_MS = 20;</code> thành <code>80</code> (giả lập người dùng Việt Nam gọi VPS ở châu Âu/Mỹ), chạy lại rồi so Dòng 2 (<code>Origin Redis HIT</code>) với Dòng 4 (<code>CDN Edge HIT</code>). Quan sát cách lợi thế của CDN giãn ra gần 20 lần dù bản thân Redis vẫn chạy dưới 1 ms! Nhớ trả về <code>20</code> sau khi đo.</li>
  <li><strong>Vá lỗ hổng Web Cache Deception (Demo 3):</strong> Mở <code>chay/perf-9-1-tang-cache/03-du-lieu-ca-nhan-bien.mjs</code>, sửa nhánh <code>/api/account/me</code> theo cả hai chốt — đổi <code>req.url.startsWith(&#39;/api/account/me&#39;)</code> thành khớp chính xác <code>req.url === &#39;/api/account/me&#39;</code> VÀ thêm <code>&#39;Cache-Control&#39;: &#39;private, no-store&#39;</code>. Đồng thời cập nhật luôn nhánh kiểm tra ở Phần B (quanh dòng 209, nơi script gọi thẳng <code>JSON.parse(attackerRes.buf.toString()).secretProfile</code> nên sẽ văng <code>SyntaxError</code> trên body <code>&#39;not found&#39;</code> của phản hồi <code>404</code> và thoát mã <code>1</code>): kiểm <code>attackerRes.status === 404</code> để in thông báo đã chặn thành công, chỉ gọi <code>JSON.parse(...)</code> khi <code>attackerRes.status === 200</code>. Chạy lại <code>node chay/perf-9-1-tang-cache/03-du-lieu-ca-nhan-bien.mjs</code> để kiểm chứng kẻ tấn công gọi <code>/api/account/me/avatar.css</code> nhận <code>404</code> (không lấy được dữ liệu của Minh) và script thoát gọn với mã <code>0</code>, rồi mới hoàn tác để giữ sạch file demo gốc.</li>
  <li><strong>Lập Ma trận Cache cho dự án của bạn trong <code>perf-log.md</code>:</strong> Ghi thêm mục Bài 9.1 vào <code>perf-log.md</code> (tạo từ <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-4-lab">Lab 0</a>), liệt kê 5 endpoint của dự án cuối khoá (LabFlow hoặc đề tài bạn chọn), chỉ rõ mỗi endpoint đặt ở tầng cache nào (L1&ndash;L5), header <code>Cache-Control</code> + <code>Vary</code> chính xác và cách chặn rò rỉ dữ liệu cá nhân.</li>
</ol>
<p><strong>Đạt khi:</strong> Cả ba script thoát với mã <code>0</code> (không để sót tiến trình PostgreSQL hay Redis nào), bạn đã thấy chênh lệch khi đổi <code>ORIGIN_RTT_MS</code> lên <code>80</code> ở Demo 1, xác minh bản vá chặn đứng Web Cache Deception ở Demo 3, và lưu đủ Ma trận Cache 5 endpoint vào <code>perf-log.md</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">5-Layer Cache Hierarchy (Phân tầng 5 lớp cache)</span><span class="v">Chuỗi bộ đệm dọc theo request: Trình duyệt (L1) &rarr; Điểm biên CDN (L2) &rarr; Reverse Proxy/nginx (L3) &rarr; RAM App/Redis (L4) &rarr; <code>shared_buffers</code> CSDL (L5).</span></div>
  <div class="kv"><span class="k"><code>s-maxage</code> (Thời hạn riêng cho cache dùng chung)</span><span class="v">Chỉ thị trong <code>Cache-Control</code> chỉ áp cho CDN/proxy dùng chung, cho phép biên giữ lâu hơn <code>max-age</code> của trình duyệt.</span></div>
  <div class="kv"><span class="k"><code>stale-while-revalidate</code> (Phục vụ bản cũ nhẹ trong lúc làm mới ngầm)</span><span class="v">Chỉ thị cho phép bộ đệm trả ngay bản vừa hết hạn để giữ <code>p99</code> phẳng trong khi tải bản mới ở nền.</span></div>
  <div class="kv"><span class="k"><code>Vary</code> (Header tách biến thể khoá cache)</span><span class="v">Liệt kê các header request (như <code>Accept-Encoding</code>) phải đưa vào khoá cache dùng chung; đưa header biến thiên cao như <code>User-Agent</code> sẽ phá nát tỉ lệ trúng.</span></div>
  <div class="kv"><span class="k">Web Cache Deception (Lừa bộ đệm web)</span><span class="v">Kỹ thuật dụ CDN lưu nhầm phản hồi cá nhân của nạn nhân bằng đuôi tệp tĩnh giả (như <code>/avatar.css</code>) khi máy gốc thiếu <code>private, no-store</code> và khớp đường dẫn lỏng.</span></div>
  <div class="kv"><span class="k">Public Shell + Private Overlay (Vỏ công khai + Lớp cá nhân)</span><span class="v">Tách một trang trộn lẫn thành phần vỏ công khai lớn cache 99% ở CDN và một API cá nhân siêu nhỏ gắn <code>private, no-store</code>.</span></div>
  <div class="kv"><span class="k">PostgreSQL <code>shared_buffers</code> (Bộ đệm trang RAM của PostgreSQL)</span><span class="v">Bộ đệm Tầng 5 tích hợp sẵn trong PostgreSQL; tránh đọc ổ đĩa SSD nhưng vẫn tốn CPU lập kế hoạch và gom nhóm SQL ở mỗi lượt gọi.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Mỗi tầng cache đổi độ tươi lấy tốc độ và chi phí (Demo 1):</strong> Trên 60.000 lượt đặt phòng LabFlow, <code>shared_buffers</code> của PostgreSQL trúng tới <code>99,86%</code> trong RAM nhưng vẫn chạm trần <code>397,7 RPS</code> (<code>p95 = 57,27 ms</code>); thêm <strong>Redis (L4a)</strong> tăng thông lượng <strong>42,4 lần</strong> (<code>16.864,8 RPS</code>, <code>0</code> lượt DB), <strong>HTTP Reverse Proxy (L3)</strong> phục vụ <code>30.427</code> lượt với <strong><code>0</code> lượt chạm Node.js</strong>, và khi cộng độ trễ WAN thì <strong>CDN Edge (<code>4,16 ms</code>)</strong> cùng <strong>Trình duyệt (<code>0,01 ms</code>)</strong> vượt xa cả Redis gốc dưới 1 ms (<code>22,86 ms</code>).</li>
  <li><strong><code>ETag</code> + <code>304</code> tiết kiệm byte, không tiết kiệm RTT mạng WAN:</strong> Demo 1 Phần B cho thấy <code>304 Not Modified</code> truyền <code>0 B</code> nhưng vẫn chờ <code>22,44 ms</code> trên đường truyền 20 ms — hãy dùng <code>max-age</code> / <code>s-maxage</code> / <code>immutable</code> khi độ tươi cho phép bỏ hẳn vòng hỏi mạng.</li>
  <li><strong>Làm phẳng <code>p99</code> bằng <code>stale-while-revalidate</code> và giữ kỷ luật <code>Vary</code> (Demo 2):</strong> Thêm <code>stale-while-revalidate=5</code> giảm <code>p99</code> <strong>50,6 lần</strong> (<code>61,22 &rarr; 1,21 ms</code>) với số lượt về gốc giữ nguyên; thiếu <code>Vary: Accept-Encoding</code> làm hỏng client không giải nén gzip, còn <code>Vary: User-Agent</code> đánh sập tỉ lệ trúng từ <strong><code>98,0%</code> xuống <code>0,0%</code></strong>.</li>
  <li><strong>Dữ liệu theo người dùng KHÔNG bao giờ đặt ở biên dùng chung (Demo 3):</strong> Cache trang trộn Cookie ở biên làm lộ email Minh sang Hoa, còn bỏ trống <code>private, no-store</code> mở cửa cho Web Cache Deception qua <code>/api/account/me/avatar.css</code>. Tách <strong>Vỏ công khai + Lớp cá nhân</strong> giúp tăng RPS <strong>4,2 lần</strong>, giảm băng thông VPS <strong>42,7 lần</strong> và <strong>0 rò rỉ PII</strong>.</li>
  <li><strong>Vẽ sơ đồ 5 tầng hợp ngân sách VPS 6 GB cho cuongthai.com:</strong> Đẩy <code>/_next/static/*</code> và media R2 ra Trình duyệt + Cloudflare (0 MB RAM VPS), cache vỏ công khai khoá học ở Biên + Redis, ép <code>private, no-store</code> cho mọi route cá nhân/CT Work/AI (chỉ cache Redis theo <code>userId</code>) và đặt trần <code>maxmemory</code> cho Redis để bảo vệ PostgreSQL.</li>
  <li>Tiếp theo, sang <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-2-neu-da-hoc-redis">Bài 9.2 — Nếu đã học Redis: khuôn cache và stampede trong một trang</a> để trị dứt điểm cú giẫm đạp 16 client lúc cache nguội bạn vừa bắt gặp ở Demo 3!</li>
</ul>

<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — Bộ đệm HTTP, Cache-Control, ETag &amp; Vary</span><span class="lc-sub">Tài liệu chuẩn về mọi chỉ thị cache HTTP đa tầng (max-age, s-maxage, stale-while-revalidate, private, no-store, ETag, Vary).</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Redis</span><span class="lc-sub">Tham chiếu về bộ đệm Tầng 4 dùng chung giữa các container, TTL, trần maxmemory (allkeys-lru) và đặt khoá theo userId.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức PostgreSQL — Bộ đệm shared_buffers &amp; Thống kê I/O</span><span class="lc-sub">Cách shared_buffers và pg_statio_user_tables hoạt động ở Tầng 5 — và vì sao trúng RAM vẫn tốn CPU thực thi SQL.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog — Báo cáo sự cố ngày 18/11/2025</span><span class="lc-sub">Postmortem chính thức cho thấy bán kính ảnh hưởng lớn của tầng biên CDN và lý do phải kiểm tệp cấu hình chặt như đầu vào người dùng.</span></span>
</a>
<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Grafana k6</span><span class="lc-sub">Chuẩn bị cho việc đo tỉ lệ trúng và so sánh cache nguội so với cache ấm bằng k6 ở Bài 9.4.</span></span>
</a>
</div>
`,
    },
    {
      title: "9.2 — If you took Redis: cache patterns and stampedes in one page|||9.2 — Nếu đã học Redis: khuôn cache và stampede trong một trang",
      slug: "perf-9-2-neu-da-hoc-redis",
      type: "LESSON",
      isFreePreview: true,
      description: "Ôn gọn khuôn cache-aside, TTL/jitter, invalidation và stampede của Redis Ch6 dưới góc nhìn chịu tải; đo thật singleflight cục bộ vs phân tán (SET NX PX + Lua) và Redis SWR, lỗi đua invalidation, ngưỡng gãy tỉ lệ trúng lên p95/p99 toàn đường đi và các bẫy làm Redis tự chậm.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 9 &middot; Lesson 9.2 &middot; Caching and CDN</span>
<h2>Adding Redis does not automatically fix p95: stampedes, write invalidation and the 95% hit-ratio cliff decide whether your full request path actually gets faster</h2>
<p class="lead">In <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-1-tang-cache">Lesson 9.1</a> you mapped all five cache layers and saw 16 cold clients slip straight past an unprotected cache at the exact same moment. Now we zoom into <strong>Layer 4 — Redis application caching</strong>. If you already took the Redis course (Chapter 6), you know cache-aside, TTL with jitter, invalidation, and cache stampedes conceptually. Here we condense Chapter 6 onto one load-testing cheat sheet and <strong>measure every single pattern end-to-end under real concurrent traffic</strong> on PostgreSQL 14.19 and Redis 8.2.2: watching layered singleflight (<code>Map</code> + Redis <code>SET NX PX</code> + Lua) and Redis <code>stale-while-revalidate</code> cut database stampede queries <strong>40&times;</strong> (<code>120 &rarr; 3</code>) and drop <code>p99</code> <strong>56.6&times;</strong> (<code>216.93 ms &rarr; 3.84 ms</code>) across 3 app instances (Demo 1); reproducing a live 60-second stale-cache invalidation race and measuring how 35% write traffic erodes hit ratio down to <code>55.7%</code> while jitter slashes mass-expiry DB bursts <strong>4.9&times;</strong> (Demo 2); and proving the <strong>hit-ratio cliff on end-to-end <code>p95</code></strong> — where a <code>92%</code> hit ratio cuts <code>p50</code> <strong>16.5&times;</strong> yet leaves <code>p95</code> completely stuck at DB-miss latency (<code>23.11 ms</code>) — alongside Amdahl&#39;s Law and two Redis anti-patterns (chatty <code>GET</code> loops and giant 403 KB JSON blobs) that make <code>p95</code>/<code>p99</code> worse even at 100% cache hit (Demo 3).</p>

<h3>1. Redis Chapter 6 in one page: cache-aside, TTL, invalidation and stampedes under load</h3>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/redis/learn?lessonSlug=rd-6-1-bon-khuon">Redis 6.1 — Four caching patterns</a>, <a href="/courses/redis/learn?lessonSlug=rd-6-3-giam-dap">Redis 6.3 — Cache stampede</a>, <a href="/courses/redis/learn?lessonSlug=rd-6-4-nhat-quan">Redis 6.4 — Consistency</a>, and <a href="/courses/redis/learn?lessonSlug=rd-6-5-do-bo-dem">Redis 6.5 — Measuring your cache</a> (plus Node.js hands-on in <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-2-cache-aside">Node.js 12.2</a> and <a href="/courses/api-design/learn?lessonSlug=api-9-1-server-cache">API Design 9.2</a>): you already know the four patterns (cache-aside, read-through, write-through, write-behind), the three stampede causes (mass expiration, single hot key, cold cache), basic jitter, <code>SET NX EX</code> locking with Lua unlock, XFetch, stale-while-revalidate, and cache penetration. Here we do <strong>not</strong> re-teach those fundamentals — we bring them under <strong>real multi-instance concurrent load</strong> and measure their exact effect on <strong>end-to-end <code>p95</code>/<code>p99</code></strong>.</p></div>

<p><strong>Haven&#39;t taken the Redis course yet?</strong> Three short ideas are all you need to follow every benchmark in this lesson: (1) <strong>Cache-aside</strong> (lazy loading) means your app checks Redis first — on a <em>HIT</em> it returns immediately, and on a <em>MISS</em> it queries PostgreSQL, stores the result in Redis with a <strong>TTL</strong> (Time To Live, expiry duration), and returns it; (2) <strong>Invalidation</strong> means removing or updating the cached key (typically <code>DEL</code> after committing a database write) so users do not see outdated data; (3) a <strong>Cache Stampede</strong> (thundering herd) happens when a popular key expires and dozens or thousands of concurrent requests miss simultaneously and slam PostgreSQL at once — solved by <strong>singleflight</strong> (letting only one request rebuild the cache while the rest share its result).</p>

<p>Picture our <strong>lunchtime pho shop</strong> during the 12:00 rush:</p>
<ul>
  <li><strong>Cache-aside:</strong> Before simmering a fresh pot of broth from raw beef bones (PostgreSQL, 29 ms), the cook glances at the ready-to-ladle serving pot on the counter (Redis, 1 ms). If broth is there (HIT), ladle immediately; if empty (MISS), simmer a new batch and refill the counter pot.</li>
  <li><strong>TTL + Jitter:</strong> Every serving pot gets a freshness sticker (&quot;discard after 60 minutes&quot;). If the kitchen puts out 300 pots at 11:00:00 with the exact same expiry, all 300 expire at 12:00:00 sharp. Adding random <strong>jitter</strong> (+10&ndash;20% minutes) spreads refills smoothly so the stoves never choke at once.</li>
  <li><strong>Invalidation:</strong> If the chef changes the recipe mid-lunch, they dump the counter pot (<code>DEL</code>) right after updating the recipe book (DB commit) so nobody gets the old taste.</li>
  <li><strong>Stampede &amp; Singleflight:</strong> When the single hottest counter pot runs dry at 12:00:00 while 60 hungry students shout their orders at once, naive cache-aside sends <strong>all 60 cooks</strong> fighting over <strong>6 stoves</strong> (the PostgreSQL connection pool!). <strong>Singleflight</strong> assigns <em>one</em> cook to refill the pot while the other 59 wait calmly for that single ladle — or with <strong>SWR</strong>, serves the last warm spoonful immediately while one cook quietly brews the fresh pot behind the scenes.</li>
</ul>

<p>Keep this <strong>one-page under-load bridge table</strong> beside your load-test terminal whenever you put Redis in front of PostgreSQL:</p>

<table>
<thead>
<tr><th>Redis Ch6 Pillar</th><th>How It Looks on Quiet Dev</th><th>What Breaks Under Real Load</th><th>What This Lesson Measures</th></tr>
</thead>
<tbody>
<tr>
  <td><strong>Cache-aside &amp; patterns</strong><br>(<a href="/courses/redis/learn?lessonSlug=rd-6-1-bon-khuon">RD 6.1</a>)</td>
  <td><code>GET</code> &rarr; miss &rarr; SQL &rarr; <code>SET EX</code>. Fast on 1 client!</td>
  <td>Under concurrent misses, N identical SQL queries pile onto a tiny PG pool; chatty N&times;<code>GET</code> or huge JSON blobs stall Node&#39;s event loop.</td>
  <td>End-to-end <code>p50/p95/p99</code> across hit-ratio tiers, Amdahl&#39;s Law, <code>MGET</code> vs loop, and giant blobs (Demo 3).</td>
</tr>
<tr>
  <td><strong>TTL &amp; Jitter</strong><br>(<a href="/courses/redis/learn?lessonSlug=rd-6-3-giam-dap">RD 6.3</a>)</td>
  <td>Fixed <code>EX 300</code> works cleanly in tests.</td>
  <td>Batch warm-ups or deploys set identical TTLs &rarr; mass expiry creates periodic DB bursts and tail-latency cliffs.</td>
  <td>300-key mass expiry measured in 100 ms DB buckets: fixed TTL vs jitter (Demo 2 Part B).</td>
</tr>
<tr>
  <td><strong>Invalidation</strong><br>(<a href="/courses/redis/learn?lessonSlug=rd-6-4-nhat-quan">RD 6.4</a>)</td>
  <td><code>UPDATE PG</code> then <code>redis.del(key)</code> keeps data fresh.</td>
  <td>High write ratios constantly wipe the cache (thrashing <code>p95</code>); slow readers racing concurrent writers pin stale data in Redis until TTL expires.</td>
  <td>Live stale-cache race + Lua version guard, and 0% vs 5% vs 35% write-ratio sweep (Demo 2 Part A).</td>
</tr>
<tr>
  <td><strong>Stampede &amp; Singleflight</strong><br>(<a href="/courses/redis/learn?lessonSlug=rd-6-3-giam-dap">RD 6.3</a>)</td>
  <td>In-process <code>Map&lt;key, Promise&gt;</code> collapses misses cleanly on 1 server.</td>
  <td>Across <em>K</em> containers, local <code>Map</code> still leaks <em>K</em> simultaneous DB queries; Redis locks without Lua token checks unlock another worker&#39;s lock.</td>
  <td>3 simulated Express instances &times; 60 clients &rarr; PG pool(6): naive vs local Map vs layered <code>SET NX PX</code>+Lua vs Redis SWR (Demo 1).</td>
</tr>
</tbody>
</table>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Step 1 &middot; Client &rarr; Node.js App</span><span class="lz-v">HTTP parsing, auth check, and <strong>in-process singleflight <code>Map</code></strong> (coalesces duplicate misses inside one container before touching Redis or DB).</span></div>
<div class="lz-layer"><span class="lz-k">Step 2 &middot; Redis 8.2.2 (LAN / Loopback)</span><span class="lz-v"><code>GET</code>/<code>MGET</code> (~0.2&ndash;1.5 ms), distributed singleflight lock (<code>SET lock:k token NX PX</code> + Lua unlock), or SWR envelope (<code>staleAt</code> + async refresh).</span></div>
<div class="lz-layer"><span class="lz-k">Step 3 &middot; PostgreSQL Connection Pool</span><span class="lz-v">Small fixed pool (e.g. <code>max=6&ndash;10</code> per <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-4-pool">Lesson 8.4</a>). Every unprotected stampede floods this queue first (<code>PoolQ</code> spikes &rarr; <code>p99</code> explodes &rarr; <code>503</code> timeouts).</span></div>
<div class="lz-layer"><span class="lz-k">Step 4 &middot; End-to-End Tail (<code>p95</code> / <code>p99</code>)</span><span class="lz-v">Determined by <em>both</em> uncached stages (Amdahl&#39;s Law) AND whether miss rate exceeds <code>5%</code> (breaks <code>p95</code>) or <code>1%</code> (breaks <code>p99</code>).</span></div>
</div>

<h3>2. Measuring cache stampede and singleflight locks under real load — single process vs multi-container (Demo 1)</h3>

<p>Remember the end of <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-1-tang-cache">Lesson 9.1</a> Demo 3, where 16 cold clients slipped past an unprotected cache simultaneously? Now scale that up to a real 07:00 LabFlow registration rush: <strong>3 Express containers</strong> sharing one <strong>Redis 8.2.2</strong> server and a bounded <strong>PostgreSQL 14 connection pool (<code>max = 6</code>)</strong>, serving <strong>60 concurrent students</strong> requesting the hot <code>GET /api/v1/labs/popular-slots</code> aggregation (80,000 bookings, single SQL <code>Execution Time: 29.477 ms</code>). The cache TTL is set to <code>1000 ms</code> so our 3.2-second load window crosses <strong>3 real expiration cliffs</strong>.</p>

<p>Compare the four real production strategies side by side before reading the numbers:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Strategy 1</span><span class="lz-t">Naive Cache-aside</span><span class="lz-d">Every request that sees <code>GET == null</code> runs SQL. At each 1-second expiry cliff, dozens of requests slam the 6-slot PG pool together &rarr; queue explodes &rarr; <code>p99</code> spikes &gt; 200 ms.</span></div>
<div class="lz-step"><span class="lz-k">Strategy 2</span><span class="lz-t">Local Singleflight (<code>Map</code>)</span><span class="lz-d">Each Node container coalesces duplicate misses on the same key into <strong>1 Promise</strong>. Cuts 60 misses down to <code>1</code> per container — but across <strong>3 containers</strong>, PostgreSQL still gets <code>3</code> queries per expiry!</span></div>
<div class="lz-step"><span class="lz-k">Strategy 3</span><span class="lz-t">Layered: Local + Redis <code>SET NX PX</code> + Lua</span><span class="lz-d">Local <code>Map</code> collapses each container to 1 leader; the 3 leaders race for one Redis <code>SET lock:k token NX PX 2000</code>. Exactly <strong>1 container</strong> runs SQL; the other 2 poll briefly with jitter and read the filled cache.</span></div>
<div class="lz-step"><span class="lz-k">Strategy 4</span><span class="lz-t">Redis SWR (<code>staleAt</code> + Async)</span><span class="lz-d">Store <code>{staleAt, body}</code> with a long physical TTL (10 s). After <code>staleAt</code>, <strong>every</strong> caller receives the warm stale body in ~3 ms while one <code>SET NX</code> winner refreshes PostgreSQL quietly in the background &rarr; zero waiting, flat <code>p99</code>!</span></div>
</div>

<p>Notice the crucial two-layer trick in Strategy 3: <strong>always combine local in-process singleflight WITH your Redis distributed lock!</strong> If 200 requests miss inside one Express container and you skip the local <code>Map</code>, all 200 requests hammer Redis with <code>SET NX</code> and then 199 of them run polling loops against Redis. Adding a 7-line local <code>Map</code> first collapses 200 &rarr; 1 inside each container, so Redis only ever sees at most <em>K</em> lock attempts (where <em>K</em> is your container count — e.g. 3).</p>

<p><em>Note: all three demos in this lesson require <code>cong-cu/pg-tam.mjs</code> and <code>cong-cu/redis-tam.mjs</code> created in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Lesson 0.3 — Building the lab</a>, plus the zero-dependency <code>chay/perf-9-2-neu-da-hoc-redis/pg-wire.mjs</code> helper and <code>ioredis</code>.</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-9-2-neu-da-hoc-redis/01-stampede-singleflight-duoi-tai.mjs (core excerpt)</span>
<span class="tok-comment">// Requires cong-cu/pg-tam.mjs &amp; cong-cu/redis-tam.mjs from Lesson 0.3 (perf-0-3-cai-lab)</span>
const LUA_UNLOCK = &#96;
if redis.call(&quot;get&quot;, KEYS[1]) == ARGV[1] then
  return redis.call(&quot;del&quot;, KEYS[1])
else
  return 0
end
&#96;;

<span class="tok-comment">// Layer 1 (in-process): collapse concurrent misses inside ONE Node container</span>
function runLocalSingleflight(instId, key, fn) {
  const map = localInFlight[instId];
  let p = map.get(key);
  if (!p) {
    p = fn().finally(() =&gt; map.delete(key));
    map.set(key, p);
  }
  return p;
}

<span class="tok-comment">// Layer 2 (across K containers): Redis SET NX PX + token-checked Lua unlock</span>
async function getDistributedSingleflight(key, instId) {
  const hit = await redis.get(key);
  if (hit !== null) return hit;
  return runLocalSingleflight(instId, key, async () =&gt; {
    const lockKey = &#96;lock:&#36;{key}&#96;;
    const token = crypto.randomUUID();
    const acquired = await redis.set(lockKey, token, &#39;PX&#39;, 2000, &#39;NX&#39;);
    if (acquired === &#39;OK&#39;) {
      try {
        const again = await redis.get(key);
        if (again !== null) return again;
        const payload = await queryPopularSlotsFromDb();
        await redis.set(key, payload, &#39;PX&#39;, TTL_MS);
        return payload;
      } finally {
        await redis.eval(LUA_UNLOCK, 1, lockKey, token);
      }
    }
    <span class="tok-comment">// Losing instances: short bounded jittered wait, then fallback (never hang forever!)</span>
    for (let i = 0; i &lt; 6; i++) {
      await sleep(15 + Math.floor(Math.random() * 10));
      const filled = await redis.get(key);
      if (filled !== null) return filled;
    }
    return queryPopularSlotsFromDb();
  });
}</code></pre>

<p>Run Demo 1 locally (~15 seconds):</p>
<pre><code class="language-bash">node chay/perf-9-2-neu-da-hoc-redis/01-stampede-singleflight-duoi-tai.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, PostgreSQL 14.19, Redis 8.2.2, one run — numbers on your machine will differ):</p>

<div class="out">=== DEMO 1: CACHE STAMPEDE VS SINGLEFLIGHT &amp; REDIS SWR DUOI TAI THAT ===
Env: darwin arm64 | Node v26.8.1 | PostgreSQL 14.19 (Homebrew) | Redis 8.2.2
Stack: 3 Express instances -&gt; Redis 8.2.2 -&gt; PG pool(max=6) | 80,000 bookings | SQL Execution Time: 29.477 ms
Load: 60 concurrent clients (closed pacing 20ms), 3.2s/case, TTL=1000ms (qua 3 moc het han)

Chien luoc (Strategy)                |     RPS |  p50 ms |  p95 ms |  p99 ms |  max ms | DB sql | PoolQ | 503
------------------------------------------------------------------------------------------------------------------
1. Cache-aside khong khoa (naive)    |  2025.0 |    3.04 |    9.08 |  216.93 |   590.1 |    120 |    54 |   0
2. Local Singleflight (3 instances)  |  2386.6 |    2.87 |    4.13 |   35.77 |    39.2 |      9 |     0 |   0
3. Local + Redis SET NX PX + Lua     |  2415.8 |    2.65 |    3.66 |   29.57 |    45.6 |      3 |     0 |   0
4. Redis SWR (staleAt + async)       |  2425.8 |    2.91 |    3.48 |    3.84 |     5.0 |      3 |     0 |   0

=&gt; Naive -&gt; Local Singleflight: DB queries 120 -&gt; 9 (moi instance van gui 1 query/moc het han -&gt; 3x!).
=&gt; Local -&gt; Distributed Singleflight (SET NX PX + Lua): DB queries giam tiep xuong 3, max PoolQ=0.
=&gt; Redis SWR: DB queries=3, STALE phuc vu tuc thi=332 luot, p99 giam tu 216.93ms -&gt; 3.84ms (56.6x)!</div>

<p>Read every column of that table carefully — five real production lessons jump right out:</p>
<ol>
  <li><strong><code>p50</code> completely hid the stampede!</strong> Look at Row 1: naive cache-aside had <code>p50 = 3.04 ms</code> (virtually identical to SWR&#39;s <code>2.91 ms</code>!). Yet underneath, <strong><code>120</code> redundant SQL queries</strong> slammed PostgreSQL across just 3 expirations, stacking <strong><code>54</code> requests inside the connection pool queue</strong> (<code>PoolQ = 54</code>), sending <strong><code>p99</code> to <code>216.93 ms</code></strong> and <strong><code>max</code> to <code>590.1 ms</code></strong>! If the database query had been 200 ms instead of 29 ms (or pool timeout tighter), those 54 queued requests would have cascaded straight into HTTP <code>503</code> errors.</li>
  <li><strong>Local Singleflight (Row 2) is an astonishingly cheap 80/20 win — with a scaling catch:</strong> Just 7 lines of an in-process <code>Map&lt;key, Promise&gt;</code> slashed DB queries <strong>13.3&times;</strong> (<code>120 &rarr; 9</code>), dropped <code>PoolQ</code> from <strong><code>54 &rarr; 0</code></strong>, and crushed <code>p99</code> <strong>6.1&times;</strong> (<code>216.93 &rarr; 35.77 ms</code>)! On a single-VPS stack running 1 Express container (like <code>cuongthai.com</code> today), local singleflight already eliminates almost the entire storm with zero extra Redis round-trips. <em>However</em>, notice the exact math: <code>3</code> instances &times; <code>3</code> expiry cliffs = <strong><code>9</code> DB queries</strong>. If you scale horizontally to 20 pods on Kubernetes, local singleflight alone still lets 20 duplicate queries hit PostgreSQL at once!</li>
  <li><strong>Layered Local + Redis Distributed Singleflight (Row 3) achieves exact 1-query-per-expiry across the entire fleet:</strong> DB queries fell all the way down to <strong><code>3</code></strong> (literally 1 query per expiry across all 3 instances — a <strong>40&times; reduction</strong> vs naive!), <code>p95</code> dropped to <code>3.66 ms</code>, and <code>PoolQ</code> stayed <code>0</code>. Notice <code>max = 45.6 ms</code> vs Row 2&#39;s <code>39.2 ms</code>: the 2 losing containers add ~15&ndash;25 ms of short jittered polling while waiting for the winning container to finish writing to Redis — a tiny, completely predictable latency trade-off for protecting PostgreSQL across dozens of pods.</li>
  <li><strong>Redis SWR (Row 4) flattens the tail completely:</strong> By serving <code>332</code> slightly stale responses instantly while 1 background winner refreshed the cache, DB queries stayed at the theoretical minimum of <strong><code>3</code></strong> while <strong><code>p99</code> collapsed 56.6&times;</strong> (<code>216.93 ms &rarr; 3.84 ms</code>) and <strong><code>max</code> collapsed 118&times;</strong> (<code>590.1 ms &rarr; 5.0 ms</code>)! As long as your product can tolerate a few hundred milliseconds of staleness during refresh (catalogs, rankings, dashboards — NOT wallet balances or seat reservations), SWR gives you the smoothest tail latency possible.</li>
  <li><strong>Real-world proof at massive scale — Discord (2023):</strong> In their March 2023 engineering postmortem on migrating from 177 Cassandra nodes to 72 ScyllaDB nodes (<em>&quot;How Discord Stores Trillions of Messages&quot;</em>), Discord explained that hot channels with thousands of concurrent readers created classic stampedes against storage partitions. They inserted a Rust <strong>data services</strong> layer whose centerpiece feature was <strong>request coalescing</strong> (the exact singleflight pattern you just measured in Demo 1!): if 1,000 users ask for the same channel&#39;s messages at once, only <em>one</em> request queries ScyllaDB while the other 999 wait on the same in-flight task. Combined with the ScyllaDB migration, Discord cut historical message read <code>p99</code> from <strong>40&ndash;125 ms down to 15 ms</strong> and write <code>p99</code> from <strong>5&ndash;70 ms down to 5 ms</strong>.</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Trap — Releasing a Redis singleflight lock with plain <code>redis.del(lockKey)</code> OR forgetting a bounded retry cap.</strong> If Container A&#39;s query takes 2.5 s while the lock TTL was <code>PX 2000</code>, Redis automatically expires A&#39;s lock at 2.0 s and grants it to Container B. When A finishes at 2.5 s and runs plain <code>DEL lockKey</code>, it deletes <em>B&#39;s</em> lock — letting Container C enter too! Always store a unique random <code>token</code> and unlock atomically with the Lua compare-and-delete script (see <a href="/courses/redis/learn?lessonSlug=rd-7-3-lua">Redis 7.3 — Lua</a> and <a href="/courses/redis/learn?lessonSlug=rd-7-5-khoa-phan-tan">Redis 7.5 — Distributed locks</a>). Equally critical: never let losing requests poll in an infinite <code>while (true)</code> loop — cap retries (e.g. 5&ndash;6 short jittered waits) and then fall back to DB or return a graceful degraded response so a crashed lock holder cannot hang your entire Node server.</p></div>

<h3>3. TTL, Jitter and Invalidation under mixed read&ndash;write load: stale-cache race and write-ratio tipping point (Demo 2)</h3>

<p>Demo 1 tested read-only traffic where only TTL expiry triggered refreshes. Real applications like <strong>LabFlow</strong> also handle writes: students constantly book seats, reducing <code>seats_left</code> from 30 &rarr; 29 &rarr; 28. When you add writes to cache-aside, three nasty production problems appear immediately:</p>

<ol>
  <li><strong>The Stale-Cache Invalidation Race (cache poisoning by a slow reader):</strong> Even when you follow the golden rule — <em>update PostgreSQL first, then <code>DEL</code> Redis</em> — a slow concurrent reader can still overwrite Redis with old data and pin it there for the entire TTL!</li>
  <li><strong>Write-Invalidation Thrashing:</strong> Every <code>UPDATE</code> + <code>DEL</code> wipes out your cache. Once writes pass a surprisingly modest share of traffic on a hot key, hit ratio plummets and <code>Read p95</code> jumps back toward uncached PostgreSQL latency while you now pay for <em>both</em> Redis commands and PostgreSQL queries.</li>
  <li><strong>Mass Synchronized Expiry:</strong> Batch warm-up jobs or cache-prefix rollouts that write hundreds of keys with the exact same TTL create periodic DB storms every TTL interval unless you add jitter.</li>
</ol>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">t = 00 ms &middot; Reader A misses Redis</div><div class="lz-nsub">Reader A queries PostgreSQL and reads <code>seats_left = 30 (version 1)</code>, then stalls for 20 ms (GC pause, event-loop hiccup, or network jitter) before calling <code>redis.set</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">t = 10 ms &middot; Writer B commits v2 &amp; runs DEL (leaving key empty)</div><div class="lz-nsub">Writer B runs <code>UPDATE room_status SET seats_left = 29, version = 2</code> and executes <code>DEL labflow:room:1</code>. Because <code>labflow:room:1</code> is now empty (<code>null</code>), Redis holds no version on that key!</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">t = 20 ms &middot; Reader A wakes up and overwrites Redis with v1</div><div class="lz-nsub">Reader A blindly calls <code>SET labflow:room:1 &quot;{seats_left:30, version:1}&quot; EX 60</code> (even a single-key version check on <code>labflow:room:1</code> alone would see <code>null</code> and STILL allow <code>v1</code>!). For <strong>60 seconds</strong>, users see the wrong seat count!</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Fix &middot; Lua version guard with separate <code>ver:</code> key (or write v2/tombstone instead of DEL)</div><div class="lz-nsub">To keep <code>DEL</code> on <code>labflow:room:1</code>, Writer B stamps monotonic <code>version = 2</code> on a separate key <code>ver:labflow:room:1</code> (longer TTL, never deleted) so <code>LUA_SET_IF_NEWER</code> checks <code>ver:labflow:room:1</code> and rejects delayed <code>v1</code>. Alternatively, a single-key <code>LUA_SET_IF_NEWER</code> works only when Writer B writes <code>v2</code> (or a version tombstone) directly to <code>labflow:room:1</code> instead of <code>DEL</code>. Always keep TTL short as a final safety net!</div></div></div>
</div>

<p>Demo 2 proves all three phenomena live against PostgreSQL 14.19 (300 rooms + 180,000 audit rows, pool=6) and Redis 8.2.2:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-9-2-neu-da-hoc-redis/02-invalidation-ttl-va-ghi-nhieu.mjs (core excerpt)</span>
<span class="tok-comment">// Keeping DEL on KEYS[1] (labflow:room:1): store monotonic version in KEYS[2] (ver:labflow:room:1, longer TTL)</span>
<span class="tok-comment">// Note: checking GET KEYS[1] alone fails after DEL (cur == false -&gt; stale v1 still overwrites!).</span>
const LUA_INVALIDATE_WITH_VER = &#96;
  local curVer = tonumber(redis.call(&quot;get&quot;, KEYS[2]) or &quot;0&quot;)
  if tonumber(ARGV[1]) &gt;= curVer then
    redis.call(&quot;set&quot;, KEYS[2], ARGV[1], &quot;EX&quot;, tonumber(ARGV[2]))
    redis.call(&quot;del&quot;, KEYS[1])
  end
  return 1
&#96;;

const LUA_SET_IF_NEWER = &#96;
  local curVer = tonumber(redis.call(&quot;get&quot;, KEYS[2]) or &quot;0&quot;)
  if tonumber(ARGV[2]) &lt; curVer then
    return 0
  end
  redis.call(&quot;set&quot;, KEYS[1], ARGV[1], &quot;EX&quot;, tonumber(ARGV[3]))
  redis.call(&quot;set&quot;, KEYS[2], ARGV[2], &quot;EX&quot;, tonumber(ARGV[4]))
  return 1
&#96;;

<span class="tok-comment">// Part B: Mass expiry of 300 keys — fixed PX 1000 vs jittered PX 1000..1900</span>
const ttl = useJitter ? 1000 + Math.floor((id * 7919) % 900) : 1000;
pipe.set(&#96;labflow:mass:&#36;{id}&#96;, payload, &#39;PX&#39;, ttl);</code></pre>

<p>Run Demo 2 locally (~10 seconds):</p>
<pre><code class="language-bash">node chay/perf-9-2-neu-da-hoc-redis/02-invalidation-ttl-va-ghi-nhieu.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, PostgreSQL 14.19, Redis 8.2.2, one run — numbers on your machine will differ):</p>

<div class="out">=== DEMO 2: INVALIDATION RACE, GHI NHIEU PHA CACHE &amp; HET HAN DONG LOAT VS JITTER ===
Env: darwin arm64 | Node v26.8.1 | PostgreSQL 14.19 (Homebrew) | Redis 8.2.2

--- PHAN A1: TAI HIEN LOI DUA INVALIDATION (STALE CACHE BI DAU DOC 60 GIAY) ---
t=00ms | Reader A: Redis=null (MISS) -&gt; doc PG duoc seats_left=30 (v1), bi tre 20ms truoc khi SET
t=10ms | Writer B: UPDATE PG seats_left=29 (v2) + DEL labflow:room:1 (thanh cong)
t=20ms | Reader A: tinh day, ghi de gia tri cu seats_left=30 (v1) vao Redis (EX 60)!
t=30ms | Reader C doc Redis: seats_left=30 (v1) != PG that: seats_left=29 (v2) -&gt; DU LIEU CU BI GHIM 60s!
Fix Lua (DEL + ver:labflow:room:1=2): Reader A ghi tre v1 -&gt; accepted=0 (key=null); Reader C nap v2 -&gt; accepted=1, Redis giu seats_left=29 (v2)

--- PHAN A2: TAC DONG CUA TI LE GHI LEN CACHE-ASIDE + DEL (10 PHONG NONG, 16 CLIENT, 1.2s) ---
Ti le ghi (Write %)        |   Hit % |  Read p50 |  Read p95 |  DB reads |   DELs
--------------------------------------------------------------------------------
0% ghi (chi doc)           |  100.0% |    0.11ms |    0.25ms |         0 |      0
5% ghi + DEL sau commit    |   86.1% |    0.12ms |    1.45ms |      6950 |   2643
35% ghi + DEL sau commit   |   55.7% |    0.45ms |    2.92ms |      5171 |   6282

--- PHAN B: HET HAN DONG LOAT 300 KHOA (TTL=1000ms CO DINH VS JITTER 1000..1900ms) ---
1. TTL co dinh 1000ms (khong jitter) | p50=0.19ms | p95=1.72ms | p99=5.30ms | max=7.5ms | dinh DB/100ms=176
2. TTL + jitter 1000..1900ms         | p50=0.19ms | p95=1.12ms | p99=1.63ms | max=3.2ms | dinh DB/100ms=36
=&gt; Jitter dan deu moc het han: dinh truy van DB moi 100ms giam 4.9x (176 -&gt; 36), tranh dot bien dong thoi xuong PG!</div>

<p>Look closely at what Demo 2 just proved:</p>
<ul>
  <li><strong>Part A1 — Cache-aside <code>DEL</code> does NOT make stale reads impossible (and watch the single-key Lua trap!):</strong> Under a simple 20 ms scheduling delay, Reader A pinned <code>seats_left=30 (v1)</code> into Redis for 60 full seconds even though Writer B ran <code>DEL</code> after committing <code>v2</code>! Watch a subtle trap when fixing this with Lua: a single-key <code>LUA_SET_IF_NEWER</code> that only checks <code>GET labflow:room:1</code> will <strong>NOT</strong> stop <code>v1</code> if Writer B ran <code>DEL</code>, because the deleted key is empty (<code>cur == false</code>) and the guard is skipped! Single-key version checking only blocks <code>v1</code> when Writer B writes <code>v2</code> (or a version tombstone) directly into <code>labflow:room:1</code> instead of <code>DEL</code>. If you want to keep <code>DEL</code> on the data key, store the monotonic version in a separate key (<code>ver:labflow:room:1</code> with a longer TTL, e.g. <code>EX 300</code> vs data <code>EX 60</code>) updated via <code>LUA_INVALIDATE_WITH_VER</code>: then <code>LUA_SET_IF_NEWER</code> checks <code>ver:labflow:room:1</code>, rejects Reader A&#39;s delayed <code>v1</code> (<code>accepted=0</code>, leaving <code>labflow:room:1 = null</code>), and lets Reader C cleanly load and cache <code>v2</code> (<code>accepted=1</code>). (In practice, for simple pages where 10&ndash;30 seconds of staleness is harmless, keeping TTL short is enough; for counters or booking state where stale data causes double-booking confusion, either validate directly in PostgreSQL on write or guard cache writes with a version key — see <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-8-3-cache">Debugging Methodically 8.3 — Stale state</a>.)</li>
  <li><strong>Part A2 — Even 5% writes on hot keys explodes <code>Read p95</code> 5.8&times;!</strong> Look at Row 2: at just <strong>5% writes</strong>, hit ratio dropped from <code>100.0%</code> to <code>86.1%</code>. Notice <code>Read p50</code> stayed tiny (<code>0.12 ms</code>), yet <strong><code>Read p95</code> jumped 5.8&times;</strong> (<code>0.25 ms &rarr; 1.45 ms</code>)! At <strong>35% writes</strong>, hit ratio collapsed to <code>55.7%</code>, <code>Read p95</code> climbed to <code>2.92 ms</code> (<strong>11.7&times;</strong> worse), and the app spent <strong>6,282 <code>DEL</code> calls</strong> constantly invalidating keys right after rebuilding them. Lesson: <strong>high-write keys are poor cache-aside candidates</strong> — either fix the underlying PostgreSQL query/index first (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-1-neu-da-hoc-pg">Lesson 8.1</a>) or tolerate a short time-based TTL (e.g. 5 s) without deleting on every single write!</li>
  <li><strong>Part B — Jitter flattens synchronized DB bursts 4.9&times;:</strong> Warming 300 keys with identical <code>PX 1000</code> dumped <strong><code>176</code> DB queries inside a single 100 ms window</strong> and pushed <code>p95</code> to <code>1.72 ms</code> (<code>p99 = 5.30 ms</code>). Spreading TTLs across <code>1000..1900 ms</code> dropped the 100 ms DB burst peak <strong>4.9&times; down to <code>36</code></strong>, lowered <code>p95</code> to <code>1.12 ms</code>, and cut <code>p99</code> 3.3&times; down to <code>1.63 ms</code>.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Invalidating a group of keys with <code>KEYS labflow:room:*</code> in production!</strong> Because Redis executes commands on a single main thread, running <code>KEYS *</code> across 500,000 keys freezes <em>every single Redis command</em> for hundreds of milliseconds — turning an invalidation call into a site-wide <code>p99</code> outage! Never run <code>KEYS</code> in production code (see <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-6-van-hanh-production">Node.js 12.6 — Operating Redis</a>). Instead, either track exact keys in a small Redis <code>SET</code>, use a versioned namespace prefix (<code>INCR labflow:catalog:ver</code> so old keys age out naturally by TTL), or use non-blocking <code>SCAN</code> in an offline maintenance job.</p></div>

<h3>4. Going deeper: measuring cache impact on end-to-end p95 — the hit-ratio cliff, Amdahl&#39;s Law and two ways Redis slows you down (Demo 3)</h3>

<p>Now comes the heart of this lesson — and the exact reason why engineers are shocked when they deploy Redis, see an &quot;awesome 90% cache hit ratio&quot; on Grafana, and yet their API&#39;s <strong><code>p95</code> SLO still fails!</strong></p>

<p>Do the 10-second percentile math right now (recall <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-2-trung-binh-noi-doi">Observability 4.2</a> and <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-1-do-tre">Lesson 1.1</a>). Suppose a Redis HIT takes <strong>1.5 ms</strong> and a PostgreSQL MISS takes <strong>23 ms</strong>:</p>
<ul>
  <li><strong>At 80% HIT (20% MISS):</strong> The slowest 20% of requests take ~23 ms. Where does the 95th percentile sit? Inside the slowest 5% &mdash; which is 100% inside that 20% miss zone! So <strong><code>p50</code> drops 15&times;, average drops 4&times;, and <code>p95</code> STILL sits at ~22 ms!</strong></li>
  <li><strong>At 92% HIT (8% MISS):</strong> Still 8% misses (&gt; 5%)! <strong><code>p95</code> STILL sits at ~23 ms!</strong></li>
  <li><strong>At 98% HIT (2% MISS):</strong> Finally miss rate &lt; 5%! <code>p95</code> falls off a cliff from ~23 ms down to <strong>~3 ms</strong> — <em>but</em> 2% &gt; 1%, so <strong><code>p99</code> STILL sits at ~21 ms!</strong></li>
  <li><strong>At 99.5% HIT (0.5% MISS):</strong> Only now does <code>p99</code> finally enter the Redis-hit zone!</li>
</ul>

<p>Add two more real-world constraints on top of the hit-ratio cliff:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Constraint 1</span><span class="lz-t">Hit-Ratio Threshold Cliff</span><span class="lz-d">To move <code>p95</code> into cache-hit territory, your hit ratio MUST beat <strong>95%</strong> (and <strong>&gt; 99%</strong> for <code>p99</code>) — or you must hide misses with SWR / pre-warming.</span></div>
<div class="lz-step"><span class="lz-k">Constraint 2</span><span class="lz-t">Amdahl&#39;s Law on Multi-Stage Paths</span><span class="lz-d">If an endpoint runs Stage 1 (cached) + Stage 2 (uncached SQL or slow external call), caching Stage 1 to 0 ms can NEVER make the endpoint faster than Stage 2!</span></div>
<div class="lz-step"><span class="lz-k">Constraint 3</span><span class="lz-t">Redis Self-Inflicted Latency</span><span class="lz-d">Even at <strong>100% HIT</strong>, calling 40 sequential <code>redis.get()</code> round-trips (instead of 1 <code>MGET</code>/pipeline) or parsing a 400 KB JSON blob stalls Node&#39;s event loop and inflates <code>p95/p99</code>!</span></div>
</div>

<p>Demo 3 proves all three constraints using an <strong>open-model fixed arrival-rate generator</strong> (sending requests on a strict wall-clock schedule to avoid coordinated omission from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">Lesson 1.5</a> and <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-2-mo-dong">Lesson 2.2</a>) against a live HTTP server backed by PostgreSQL 14.19 (90,000 bookings) and Redis 8.2.2:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-9-2-neu-da-hoc-redis/03-tac-dong-cache-len-p95-toan-duong-di.mjs (core excerpt)</span>
<span class="tok-comment">// Part C comparison: 40 sequential GETs vs 1 MGET vs 403 KB blob JSON.parse</span>
if (p === &#39;/api/v1/equip-chatty&#39;) {
  const items = [];
  for (const k of itemKeys) {            <span class="tok-comment">// 40 sequential TCP round-trips!</span>
    const v = await redis.get(k);
    items.push(JSON.parse(v));
  }
  return res.end(JSON.stringify({ count: items.length }));
}

if (p === &#39;/api/v1/equip-mget&#39;) {
  const vals = await redis.mget(itemKeys); <span class="tok-comment">// 1 single TCP round-trip!</span>
  const items = vals.map((v) =&gt; JSON.parse(v));
  return res.end(JSON.stringify({ count: items.length }));
}

if (p === &#39;/api/v1/giant-blob&#39;) {
  const raw = await redis.get(&#39;labflow:giant:blob&#39;); <span class="tok-comment">// 403 KB payload!</span>
  const parsed = JSON.parse(raw);        <span class="tok-comment">// blocks Node event loop on every HIT!</span>
  return res.end(JSON.stringify({ count: parsed.entries.length, first: parsed.entries[0] }));
}</code></pre>

<p>Run Demo 3 locally (~20 seconds):</p>
<pre><code class="language-bash">node chay/perf-9-2-neu-da-hoc-redis/03-tac-dong-cache-len-p95-toan-duong-di.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, PostgreSQL 14.19, Redis 8.2.2, one run — numbers on your machine will differ):</p>

<div class="out">=== DEMO 3: TAC DONG CUA CACHE LEN P95 TOAN DUONG DI (MO HINH TAI MO) ===
Env: darwin arm64 | Node v26.8.1 | PostgreSQL 14.19 (Homebrew) | Redis 8.2.2
Workload: Open-model fixed arrival rate (tranh coordinated omission) | 90,000 bookings

--- PHAN A: TI LE TRUNG CACHE VA NGUONG GAY CUA P50 / MEAN / P95 / P99 (200 req @ 120 RPS) ---
Ti le trung (Hit Ratio)      |  mean ms |   p50 ms |   p95 ms |   p99 ms |   max ms
----------------------------------------------------------------------------------
0% (khong cache - 100% PG)   |    23.58 |    22.49 |    31.59 |    40.49 |    50.64
80% HIT (20% MISS -&gt; PG)     |     5.45 |     1.68 |    22.12 |    24.66 |    28.38
92% HIT (8% MISS -&gt; PG)      |     3.23 |     1.36 |    23.11 |    30.46 |    32.36
98% HIT (2% MISS -&gt; PG)      |     1.91 |     1.40 |     2.96 |    21.07 |    22.83
99.5% HIT (0.5% MISS -&gt; PG)  |     1.64 |     1.43 |     2.82 |     5.58 |    24.72
=&gt; 92% HIT: p50 giam 16.5x va mean giam 7.3x, NHUNG p95 van ket o 23.11ms (vi 8% &gt; 5% luot MISS)!
=&gt; 98% HIT: p95 moi roi xuong 2.96ms (giam 10.7x), NHUNG p99 van o 21.07ms (vi 2% &gt; 1%)!

--- PHAN B: DINH LUAT AMDAHL TREN ENDPOINT 2 CHANG (/api/v1/dashboard, 120 req @ 80 RPS) ---
Cau hinh cache tren 2 chang          |   p50 ms |   p95 ms |   p99 ms
---------------------------------------------------------------------
1. Khong cache chang nao (PG+PG)     |    23.65 |    34.36 |    43.08
2. Chi cache Chang 1 (Chang 2 PG)    |     3.02 |     5.69 |    12.30
3. Cache ca 2 chang (hoac them index) |     1.75 |     3.77 |     5.09
=&gt; Chi cache Chang 1 chi giam p95 6.0x (tu 34.36ms -&gt; 5.69ms); xu ly not Chang 2 giam tong 9.1x!

--- PHAN C: KHI REDIS TU LAM CHAM P95 (40 GET NOI TIEP VS 1 MGET, VA BLOB 403KB, 160 req @ 150 RPS) ---
Kieu goi Redis (100% HIT)            |   p50 ms |   p95 ms |   p99 ms
---------------------------------------------------------------------
1. 40 lenh redis.get() noi tiep      |     3.96 |     6.49 |    10.99
2. 1 lenh redis.mget(40 keys)        |     1.23 |     2.91 |     6.39
3. 1 GET blob 403KB + JSON.parse     |     2.18 |     4.58 |    15.17
=&gt; MGET nhanh hon 40 GET noi tiep 2.2x o p95; blob 403KB (100% HIT) van doi p95 len 4.58ms do JSON.parse chan event loop!</div>

<p>Study every single section of Demo 3 — this is what separates a performance engineer from someone who just plugs Redis in and hopes:</p>
<ol>
  <li><strong>Part A — The Hit-Ratio Cliff is real and merciless:</strong> Look at <code>92% HIT</code> vs <code>0% (no cache)</code>: <code>p50</code> plunged <strong>16.5&times;</strong> (<code>22.49 &rarr; 1.36 ms</code>) and <code>mean</code> plunged <strong>7.3&times;</strong> (<code>23.58 &rarr; 3.23 ms</code>) — yet <strong><code>p95</code> was STILL <code>23.11 ms</code>!</strong> The moment hit ratio crossed the 95% threshold to <code>98% HIT</code>, <code>p95</code> dropped off a cliff to <strong><code>2.96 ms</code></strong> (<strong>10.7&times;</strong> faster than baseline) — while <code>p99</code> stayed trapped at <code>21.07 ms</code> until hit ratio crossed 99% (<code>99.5% HIT &rarr; p99 = 5.58 ms</code>). Notice one more crucial thing: even at <code>92% HIT</code>, caching STILL helped enormously by taking <strong>92% of the load off PostgreSQL</strong> (keeping the DB from saturating!), which lowered the miss latency itself from <code>31.59 ms</code> to <code>23.11 ms</code> — it just did not pull <code>p95</code> down to 1 ms!</li>
  <li><strong>Part B — End-to-end Amdahl&#39;s Law:</strong> On <code>/api/v1/dashboard</code> (Stage 1 heavy shared catalog + Stage 2 unindexed per-user bookings), caching only Stage 1 dropped <code>p95</code> from <code>34.36 ms &rarr; 5.69 ms</code> (<code>p99 = 12.30 ms</code>). Only after addressing Stage 2 as well (by indexing <code>student_id</code> in PostgreSQL or caching per-user keys) did <code>p95</code> drop to <code>3.77 ms</code> and <code>p99</code> drop to <code>5.09 ms</code> (<strong>9.1&times;</strong> total <code>p95</code> win). Always trace <em>every</em> stage on the request path before blaming Redis!</li>
  <li><strong>Part C — Two ways Redis itself ruins <code>p95/p99</code> at 100% HIT:</strong>
    <ul>
      <li><em>Chatty Redis loops:</em> Running 40 sequential <code>await redis.get(k)</code> calls took <code>p95 = 6.49 ms</code> vs <strong><code>2.91 ms</code></strong> for a single <code>redis.mget(itemKeys)</code> (<strong>2.2&times; faster even on local loopback!</strong> Over a real 0.8 ms cloud/VPC network hop between an app server and managed Redis, 40 sequential round-trips add <strong>~32 ms</strong> of pure network waiting vs 0.8 ms for <code>MGET</code> or <code>redis.pipeline()</code>!).</li>
      <li><em>Giant JSON blobs:</em> Fetching and <code>JSON.parse</code>-ing a <strong>403 KB</strong> blob pushed <code>p95</code> to <code>4.58 ms</code> and <strong><code>p99</code> to <code>15.17 ms</code></strong> — slower than an indexed PostgreSQL query! Because Node.js is single-threaded (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-6-6-sua-thuong-gap">Lesson 6.6</a>), parsing a 400 KB&ndash;2 MB cached JSON string on every hit blocks the event loop for all concurrent requests AND saturates Redis&#39;s single-threaded network output buffer. Fix: cache only the fields you render, store pre-serialized JSON strings when returning straight to HTTP (skip <code>JSON.parse</code> + <code>JSON.stringify</code>!), or split giant blobs into Redis Hashes (<a href="/courses/nodejs/learn?lessonSlug=nodejs-12-3-cau-truc-du-lieu">Node.js 12.3</a>).</li>
    </ul>
  </li>
</ol>

<p>Want to run this exact open-model stampede and end-to-end <code>p95/p99</code> test against your own LabFlow staging API using <strong>k6</strong>? Here is the ready-to-run k6 script using current <code>constant-arrival-rate</code> and <code>thresholds</code> syntax <em>(illustrative script — not executed in this lesson because k6 is not installed on the authoring machine; the equivalent <strong>open-model</strong> arrival-rate and end-to-end <code>p95/p99</code> measurements ran in <strong>Demo 3</strong> above, while the multi-TTL stampede scenario ran under a 60-client closed model in Demo 1)</em>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// k6-redis-stampede.js — run locally against staging: k6 run k6-redis-stampede.js</span>
import http from &#39;k6/http&#39;;
import { check } from &#39;k6&#39;;

export const options = {
  scenarios: {
    <span class="tok-comment">// Open model: keep firing 120 req/s even when a TTL expiry stalls the server</span>
    steady_across_ttl: {
      executor: &#39;constant-arrival-rate&#39;,
      rate: 120,
      timeUnit: &#39;1s&#39;,
      duration: &#39;45s&#39;,          <span class="tok-comment">// long enough to cross multiple TTL boundaries (e.g. EX 15)</span>
      preAllocatedVUs: 40,
      maxVUs: 120,
    },
  },
  thresholds: {
    http_req_failed: [&#39;rate&lt;0.01&#39;],
    http_req_duration: [&#39;p(95)&lt;25&#39;, &#39;p(99)&lt;60&#39;],
  },
};

export default function () {
  const res = http.get(&#39;http://127.0.0.1:3000/api/v1/labs/popular-slots&#39;, {
    tags: { endpoint: &#39;popular_slots&#39; },
  });
  check(res, { &#39;status 200&#39;: (r) =&gt; r.status === 200 });
}</code></pre>

<div class="note-ct"><p><strong>Applying this directly to cuongthai.com (1 VPS, 6 GB RAM):</strong> Because Next.js, Express, PostgreSQL, and Redis share one <strong>6 GB RAM</strong> VPS (where uncontrolled memory growth during Docker builds once triggered Linux OOM <code>exit 137</code>), Redis must <strong>always</strong> run with an explicit memory cap (e.g. <code>--maxmemory 256mb --maxmemory-policy allkeys-lru</code>) so a sudden surge of cache keys can never starve PostgreSQL or kill the backend. Keep Redis strictly for <strong>small, high-value app keys</strong> (compact JSON summaries, per-user rate-limit counters for AI questions, short-TTL session/quota overlays) with local singleflight + jittered TTL — never stuff 500 KB lesson HTML blobs into Redis when public lessons belong at <strong>Cloudflare Edge</strong> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-3-cdn">Lesson 9.3</a>).</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Celebrating &quot;88% cache hit ratio&quot; or &quot;average latency dropped 7&times;&quot; without checking end-to-end <code>p95</code> and <code>p99</code>.</strong> As Demo 3 Part A proved, an 80&ndash;92% hit ratio looks glorious on a mean-latency chart while leaving <code>p95</code> completely stuck at slow PostgreSQL latency! Always pair hit ratio with end-to-end <code>p95</code>/<code>p99</code> AND keep optimizing the underlying SQL query so the unlucky 2&ndash;8% of cache misses still stay fast.</p></div>

<h3>5. What if&hellip;? The attacker&#39;s angle and operational lessons</h3>

<p>Before shipping Redis to production, walk through three &quot;what if&quot; failure scenarios — including how an attacker actively turns a naive Redis cache against your database:</p>

<ul>
  <li><strong>What if Redis crashes or restarts empty during peak registration?</strong> Suddenly your hit ratio drops from <code>99% &rarr; 0%</code> in one millisecond (<em>cold cache storm</em>). Without protection, every Express container hits PostgreSQL simultaneously and triggers a cascading outage. <strong>Defense:</strong> (1) set short Redis connect/command timeouts (fail-open or shed non-critical traffic instead of hanging Express forever); (2) keep layered singleflight enabled so cold rebuilds stay at 1 SQL query per hot key; (3) run a small warm-up script for the top 20&ndash;50 hot keys after planned Redis maintenance before routing peak traffic.</li>
  <li><strong>What if Redis hits <code>maxmemory</code> with the default <code>noeviction</code> policy?</strong> Every <code>SET</code> call starts throwing <code>OOM command not allowed when used memory &gt; &#39;maxmemory&#39;</code>! If your cache-aside wrapper does not wrap <code>redis.set</code> in <code>try/catch</code>, a full cache returns HTTP <code>500</code> even though PostgreSQL is 100% healthy! For pure cache instances, set <code>allkeys-lru</code> (or <code>allkeys-lfu</code>) AND treat Redis write failures as non-fatal (<a href="/courses/redis/learn?lessonSlug=rd-9-2-day-khoa">Redis 9.2 — maxmemory and eviction policies</a>).</li>
  <li><strong>Attacker angle — Cache Penetration &amp; LRU Eviction Flood:</strong> An attacker does not need a botnet to knock over an unprotected Redis + PostgreSQL stack. They write a 10-line script requesting non-existent IDs (<code>/api/v1/labs/rooms/9990001</code>, <code>9990002</code>, &hellip;) or attaching random query parameters that you accidentally include in your Redis key (<code>labflow:list:&#36;{req.url}</code>).
    <ul>
      <li><em>Damage 1 (Penetration):</em> Every request misses Redis (0% hit ratio!), slams PostgreSQL, returns 404, stores nothing in Redis, and repeats until your 6-slot connection pool saturates.</li>
      <li><em>Damage 2 (LRU Eviction Pollution):</em> If your app caches every random query string or 404 without bounds, millions of garbage keys fill <code>maxmemory</code> and <strong>evict your real hot keys</strong>, destroying hit ratio for legitimate students!</li>
    </ul>
    <strong>Concrete defenses you can build today:</strong> (1) strictly validate and allowlist IDs/query parameters <em>before</em> building a Redis key (ignore unknown query params!); (2) cache negative results with a short TTL and a tiny sentinel value (e.g. <code>&quot;__null__&quot;</code>, <code>EX 20</code>) inside a bounded keyspace; (3) apply per-IP and per-user rate limits (just as <code>cuongthai.com</code> enforces per-minute and per-day limits on AI questions); (4) alert whenever <code>keyspace_misses</code> spikes while hit ratio drops (you will study traffic-level DDoS defense in depth in <a href="/courses/ddos-protection">DDoS Protection</a>, and multi-region cache consistency in <a href="/courses/distributed-systems">Distributed Systems</a>).
  </li>
</ul>

<h3>6. How teams do this at work</h3>

<p>In real engineering teams (and during your internship), you do <strong>not</strong> slap Redis onto an endpoint because &quot;it feels slow&quot;. Production teams follow a disciplined four-step loop:</p>

<ol>
  <li><strong>Baseline &amp; justify first:</strong> Run a staging load test (with advance notice to the team and an agreed SLO from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-4-tieu-chi">Lesson 2.4</a>), inspect <code>pg_stat_statements</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-2-tim-cham">Lesson 8.2</a>), and fix missing indexes or N+1 queries first. Only introduce Redis when a query is already well-indexed yet still dominates CPU/DB load under high read-to-write ratios.</li>
  <li><strong>Write a 1-page Cache Design Spec in the PR:</strong> Before merging, reviewers check six items: (a) exact key naming &amp; version prefix; (b) payload size budget (e.g. &lt; 20 KB, no giant blobs) and batching (<code>MGET</code>/pipeline instead of loops); (c) TTL + jitter %; (d) invalidation rule &amp; acceptable staleness window approved by the product owner; (e) stampede defense (local singleflight + Redis <code>SET NX PX</code>/Lua or SWR); (f) explicit behavior when Redis is unavailable (timeout + fail-open/degrade).</li>
  <li><strong>Load test three states on staging:</strong> Never test only a warm cache! Run your k6 open-model script across (1) <em>baseline no-cache</em>, (2) <em>warm cache</em>, and (3) <em>stampede across multiple TTL expiry boundaries + cold Redis flush</em> — verifying <code>p95</code>, <code>p99</code>, DB pool queue depth, and error rate against SLO thresholds, then keep a fast smoke perf check in CI.</li>
  <li><strong>Ship a before/after report &amp; alerts:</strong> Share a concise table with the tech lead showing before/after <code>p50/p95/p99</code>, RPS, PostgreSQL QPS, and Redis memory usage — and wire Grafana alerts on per-prefix hit ratio drops, <code>evicted_keys</code> climbing, and Redis command <code>p99</code> latency. (In <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-3-cdn">Lesson 9.3</a> we push public traffic even further out to Cloudflare CDN, and in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-4-do-cache">Lesson 9.4</a> we cover measuring cold-vs-warm hit ratios and spotting caches that hide slow SQL.)</li>
</ol>

<h3>7. What interviewers will ask</h3>

<ol>
  <li><strong>(Intern / Fresher) &quot;Explain cache-aside in 30 seconds, and why should you add jitter to TTL?&quot;</strong><br>
    <em>Model answer:</em> In cache-aside, the app checks Redis first; on a hit it returns immediately, and on a miss it queries PostgreSQL, writes the result to Redis with a TTL, and returns it. Adding 10&ndash;20% random jitter to TTL spreads out expirations so hundreds of keys warmed together do not expire in the same second and slam the database (in our lab, jitter cut peak 100 ms DB bursts 4.9&times;).<br>
    <em>Follow-up &quot;why?&quot;:</em> &quot;Does jitter prevent a stampede on a <em>single</em> very hot key like the homepage?&quot; &rarr; No! One key still has only one expiration timestamp; protecting a single hot key requires singleflight locking or stale-while-revalidate.<br>
    <em>Common mistake:</em> Thinking jitter solves all cache stampedes, or forgetting to set a TTL at all (creating an unbounded memory leak).</li>

  <li><strong>(Junior / 1&ndash;2 years) &quot;We added Redis to an endpoint, hit ratio is 90%, and p50 dropped 15&times;, yet p95 barely improved. Why?&quot;</strong><br>
    <em>Model answer:</em> Two primary reasons: (1) <strong>Percentile math (the hit-ratio cliff)</strong> — if 10% of requests miss Redis and hit PostgreSQL, then the 95th percentile (top 5% slowest) is <em>still</em> a database miss! You need &gt; 95% hit ratio (or SWR) for <code>p95</code> to fall into the cache-hit zone; (2) <strong>Amdahl&#39;s Law</strong> — another uncached stage on the same endpoint (an unindexed per-user query or external API) now dominates total latency. Also check for chatty sequential <code>GET</code> loops or huge JSON payloads blocking the event loop.<br>
    <em>Follow-up &quot;why?&quot;:</em> &quot;So was that 90% cache useless?&quot; &rarr; No! It still removed 90% of read load from PostgreSQL, preventing DB saturation and keeping miss latency lower — but you must measure both DB offload and end-to-end <code>p95</code>.<br>
    <em>Common mistake:</em> Blaming Redis network latency immediately without checking miss rate vs percentile math or tracing the uncached stages.</li>

  <li><strong>(Mid / 2&ndash;3 years) &quot;Our API runs 4 Node.js containers behind nginx. When a hot key expires, PostgreSQL pool timeouts spike. Is an in-memory <code>Map&lt;key, Promise&gt;</code> singleflight enough?&quot;</strong><br>
    <em>Model answer:</em> A local <code>Map</code> is a great first layer because it collapses N misses inside each container down to 1, cutting 60 misses &rarr; 4 across 4 containers. If 4 simultaneous heavy queries are still too expensive (or when scaling to 20 pods), layer a Redis distributed lock (<code>SET lock:key token NX PX</code> + Lua compare-and-delete unlock + short jittered polling with a bounded retry cap) on top of the local <code>Map</code> so only <strong>1</strong> container queries PostgreSQL across the entire fleet — or use Redis SWR (<code>staleAt</code> + async background refresh) to flatten <code>p99</code> as well.<br>
    <em>Follow-up &quot;why?&quot;:</em> &quot;Why can&#39;t you unlock with a plain <code>redis.del(lockKey)</code>?&quot; &rarr; If the lock expires while Worker A is slow, Worker B acquires it, and Worker A&#39;s plain <code>DEL</code> deletes Worker B&#39;s lock! Always verify the random owner token atomically via Lua.<br>
    <em>Common mistake:</em> Putting a Redis lock <em>without</em> a local <code>Map</code> (flooding Redis with polling loops) or letting waiters spin in an unbounded loop when the lock holder dies.</li>

  <li><strong>(Senior / 3+ years / SRE) &quot;Why do teams usually <code>DEL</code> the Redis key after a DB write instead of <code>SET</code>ting the new value, and what subtle race condition still remains?&quot;</strong><br>
    <em>Model answer:</em> Running <code>SET</code> on concurrent writes creates a write-write race (Writer 1 commits first, Writer 2 commits second, but Writer 1&#39;s slower <code>SET</code> overwrites Writer 2 in Redis), and wastes RAM caching keys nobody reads. <code>DEL</code> after DB commit is simpler and safer, <em>yet</em> a read-write race still exists: Reader A misses, reads old v1 from DB, pauses while Writer B commits v2 and <code>DEL</code>s Redis, then Reader A wakes up and writes stale v1 back into Redis until TTL expires! Mitigate with short TTLs, monotonic version checks via Lua on cache writes (checking a separate <code>ver:</code> key with longer TTL if keeping <code>DEL</code>, or writing <code>v2</code>/a version tombstone directly to the data key), or bypassing cache on strongly consistent paths.<br>
    <em>Follow-up &quot;why?&quot;:</em> &quot;What if the <code>DEL</code> call fails right after PostgreSQL commits?&quot; &rarr; Either keep TTL short enough to bound staleness, or publish invalidation events reliably via a transactional outbox / background worker (you will study async job reliability in <a href="/courses/background-jobs">Queues &amp; Background Jobs</a>).<br>
    <em>Common mistake:</em> Assuming &quot;update DB then <code>DEL</code> Redis&quot; guarantees 100% strong consistency under concurrency.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li><strong>Verify the 3-container stampede &amp; scale to 6 instances:</strong> Run <code>node chay/perf-9-2-neu-da-hoc-redis/01-stampede-singleflight-duoi-tai.mjs</code> and note <code>DB sql</code>, <code>PoolQ</code>, and <code>p99</code> across all 4 rows. Next, edit <code>INSTANCES = 3</code> to <code>INSTANCES = 6</code> in <code>01-stampede-singleflight-duoi-tai.mjs</code> and re-run. Observe how Row 2 (<code>Local Singleflight</code>) doubles its DB queries (from ~9 to ~18), while Row 3 (<code>Local + Redis SET NX PX + Lua</code>) and Row 4 (<code>Redis SWR</code>) stay locked at <strong>3</strong>!</li>
  <li><strong>Trigger real HTTP 503 pool timeouts during a stampede:</strong> Temporarily lower <code>poolTimeoutMs: 1200</code> to <code>poolTimeoutMs: 120</code> in <code>01-stampede-singleflight-duoi-tai.mjs</code> and re-run. Watch Row 1 (<code>naive</code>) start throwing real <code>503</code> errors while Rows 3 and 4 stay at <code>0</code> errors — then restore <code>INSTANCES = 3</code> and <code>poolTimeoutMs: 1200</code>.</li>
  <li><strong>Test the hit-ratio cliff yourself:</strong> Run <code>node chay/perf-9-2-neu-da-hoc-redis/03-tac-dong-cache-len-p95-toan-duong-di.mjs</code>. Then add a <code>94% HIT</code> entry and a <code>96% HIT</code> entry to <code>hitScenarios</code> in <code>03-tac-dong-cache-len-p95-toan-duong-di.mjs</code> and re-run to witness <code>p95</code> drop abruptly the exact moment hit ratio crosses 95%!</li>
  <li><strong>Write a 5-line Cache Spec for one endpoint in your LabFlow / team project:</strong> Pick your busiest read endpoint, state its key pattern, TTL + jitter %, invalidation trigger, singleflight/SWR choice, and target hit ratio (&gt; 95% if you expect <code>p95</code> to drop).</li>
</ol>
<p><strong>Done when:</strong> You have terminal outputs proving (a) <code>INSTANCES = 6</code> increases Local Singleflight DB queries to ~18 while Distributed Singleflight and SWR stay at <code>3</code>, (b) lowering <code>poolTimeoutMs</code> causes <code>503 &gt; 0</code> on naive cache-aside and <code>0</code> on SWR, and (c) <code>94% HIT</code> keeps <code>p95</code> near DB-miss latency while <code>96% HIT</code> drops <code>p95</code> down to ~3 ms.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Cache-aside (lazy loading)</span><span class="v">App checks Redis first; on miss it queries DB, writes to Redis with a TTL, and returns — simple, but unprotected against concurrent misses.</span></div>
<div class="kv"><span class="k">Cache Stampede (thundering herd)</span><span class="v">Burst of concurrent misses on an expired or cold key that floods the database connection pool all at once.</span></div>
<div class="kv"><span class="k">Singleflight (request coalescing)</span><span class="v">Collapsing N duplicate concurrent misses for the same key into 1 backend query; layer in-process <code>Map</code> + Redis <code>SET NX PX</code> + Lua across multiple containers.</span></div>
<div class="kv"><span class="k">Redis SWR (stale-while-revalidate)</span><span class="v">Storing a soft logical <code>staleAt</code> inside a longer physical TTL so readers get instant stale hits while one background winner refreshes DB.</span></div>
<div class="kv"><span class="k">TTL Jitter</span><span class="v">Adding small randomness (e.g. +10&ndash;20%) to expiration times to spread mass-expiry DB load evenly; does not protect a single hot key.</span></div>
<div class="kv"><span class="k">Invalidation Race Condition</span><span class="v">Slow reader writes stale v1 back into Redis after a concurrent writer committed v2 and deleted the cache key; guarded with short TTLs or Lua version checks.</span></div>
<div class="kv"><span class="k">Hit-Ratio Cliff (p95 / p99)</span><span class="v">Percentile math rule: <code>p95</code> stays at DB-miss latency until cache hit ratio exceeds 95% (and &gt; 99% for <code>p99</code>) unless misses are hidden asynchronously.</span></div>
<div class="kv"><span class="k">Cache Penetration</span><span class="v">Repeated requests for non-existent IDs that always miss Redis and hit DB directly; mitigated by input validation, short-TTL null caching, and rate limits.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Naive cache-aside hides stampedes behind <code>p50</code>:</strong> On 60 concurrent clients across 3 expiry cliffs, <code>p50</code> stayed <code>3.04 ms</code> while 120 redundant SQL queries stacked <code>54</code> waiters in PostgreSQL&#39;s pool and spiked <code>p99</code> to <code>216.93 ms</code>.</li>
  <li><strong>Layer local singleflight with Redis <code>SET NX PX</code> + Lua (or SWR):</strong> Local <code>Map</code> alone leaks <em>K</em> queries across <em>K</em> containers (<code>9</code> queries for 3 containers); adding Redis distributed locking cut DB queries to <code>3</code>, and Redis SWR crushed <code>p99</code> <strong>56.6&times;</strong> down to <code>3.84 ms</code>.</li>
  <li><strong>Invalidate carefully and watch write ratios:</strong> High-write keys (5&ndash;35% writes with <code>DEL</code>) rapidly erode hit ratio and jump <code>Read p95</code> 5.8&ndash;11.7&times;; slow readers racing concurrent writers can pin stale data unless guarded by short TTLs or Lua monotonic version checks (using a separate <code>ver:</code> key when keeping <code>DEL</code>, or writing versioned values/tombstones instead of <code>DEL</code>).</li>
  <li><strong>Add jitter to every batch TTL — and never run <code>KEYS *</code> in production:</strong> Jitter cut 300-key mass-expiry DB burst peaks <strong>4.9&times;</strong> (<code>176 &rarr; 36</code> per 100 ms), while <code>KEYS *</code> blocks Redis&#39;s single thread.</li>
  <li><strong>Remember the Hit-Ratio Cliff and Amdahl&#39;s Law:</strong> A <code>92%</code> hit ratio dropped <code>p50</code> 16.5&times; yet left end-to-end <code>p95</code> stuck at <code>23.11 ms</code>; <code>p95</code> only collapsed (to <code>2.96 ms</code>) after crossing <strong>95% HIT</strong> — and only when uncached stages on the same path are also fast.</li>
  <li><strong>Don&#39;t let Redis become its own bottleneck:</strong> Replace sequential <code>GET</code> loops with <code>MGET</code>/pipelines (2.2&times; faster on loopback, far more over LAN), avoid 400 KB+ JSON blobs that stall Node&#39;s event loop, and always cap Redis with <code>--maxmemory</code> + <code>allkeys-lru</code> on a shared VPS.</li>
</ul>

<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation</span><span class="lc-sub">Command specs for SET NX PX, MGET, pipelining, Lua scripting, and maxmemory eviction policies.</span></span>
</a>
<a class="link-card" href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">Discord Engineering: How Discord Stores Trillions of Messages (2023)</span><span class="lc-sub">Real production case study of request coalescing (singleflight) in Rust data services stopping hot-partition storms and slashing read p99 to 15 ms.</span></span>
</a>
<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">Grafana k6 Official Documentation</span><span class="lc-sub">Reference for constant-arrival-rate open-model executors and p(95)/p(99) thresholds to load-test cache expiry cliffs on staging.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Official Documentation</span><span class="lc-sub">Keep optimizing the underlying SQL and indexes so the unlucky 2&ndash;8% of cache misses still finish fast.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 9 &middot; Bài 9.2 &middot; Cache và CDN</span>
<h2>Gắn Redis không tự động kéo p95 xuống: stampede, invalidation khi ghi và ngưỡng gãy 95% tỉ lệ trúng mới quyết định toàn đường đi có nhanh thật không</h2>
<p class="lead">Ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-1-tang-cache">Bài 9.1</a>, bạn đã đo cả năm tầng cache và thấy tận mắt 16 client lạnh trượt thẳng qua lớp cache chưa có khoá trong cùng một tích tắc. Bài này đi thẳng vào <strong>Tầng 4 — bộ đệm ứng dụng bằng Redis</strong>. Nếu đã học khoá Redis (Chương 6), bạn đã biết các khuôn cache-aside, TTL có rắc nhiễu (jitter), vô hiệu hoá cache (invalidation) và giẫm đạp (stampede) ở mức cơ chế. Ở đây ta gom toàn bộ Chương 6 vào một trang tra cứu dưới tải rồi <strong>đo thật từng khuôn trên toàn đường đi</strong> với PostgreSQL 14.19 và Redis 8.2.2: xem khoá đơn luồng (singleflight) hai lớp (<code>Map</code> + Redis <code>SET NX PX</code> + Lua) và <code>stale-while-revalidate</code> trong Redis giảm số truy vấn stampede xuống CSDL <strong>40&times;</strong> (<code>120 &rarr; 3</code>) và kéo <code>p99</code> giảm <strong>56,6&times;</strong> (<code>216,93 ms &rarr; 3,84 ms</code>) qua 3 container app (Demo 1); tái hiện sống lỗi đua invalidation ghim dữ liệu cũ 60 giây, đo tỉ lệ ghi 35% đánh sập tỉ lệ trúng còn <code>55,7%</code> và jitter hạ đỉnh truy vấn hết hạn đồng loạt <strong>4,9&times;</strong> (Demo 2); cuối cùng chứng minh <strong>ngưỡng gãy tỉ lệ trúng lên <code>p95</code> toàn đường đi</strong> — nơi <code>92%</code> tỉ lệ trúng hạ <code>p50</code> <strong>16,5&times;</strong> nhưng <code>p95</code> vẫn kẹt cứng ở mức trượt CSDL (<code>23,11 ms</code>) — cùng định luật Amdahl và hai cái bẫy tự làm Redis chậm (vòng lặp <code>GET</code> nối tiếp và blob JSON 403 KB) ngay cả khi trúng 100% (Demo 3).</p>

<h3>1. Ôn Redis Chương 6 trong một trang: cache-aside, TTL, invalidation và stampede dưới góc nhìn tải</h3>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/redis/learn?lessonSlug=rd-6-1-bon-khuon">Redis 6.1 — Bốn khuôn làm bộ đệm, và bạn đang dùng khuôn nào</a>, <a href="/courses/redis/learn?lessonSlug=rd-6-3-giam-dap">Redis 6.3 — Giẫm đạp: khi một lần trượt bộ đệm hạ gục cơ sở dữ liệu</a>, <a href="/courses/redis/learn?lessonSlug=rd-6-4-nhat-quan">Redis 6.4 — Nhất quán</a> và <a href="/courses/redis/learn?lessonSlug=rd-6-5-do-bo-dem">Redis 6.5 — Đo bộ đệm</a> (cùng thực hành Node.js ở <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-2-cache-aside">Node.js 12.2</a> và <a href="/courses/api-design/learn?lessonSlug=api-9-1-server-cache">API Design 9.2</a>): bạn đã nắm bốn khuôn bộ đệm (cache-aside, read-through, write-through, write-behind), ba nguyên nhân gây giẫm đạp (hết hạn đồng loạt, một khoá nóng, bộ đệm nguội), rắc nhiễu TTL, khoá <code>SET NX EX</code> kèm Lua nhả khoá, XFetch, phục vụ đồ ôi làm mới phía sau và xuyên thủng bộ đệm. Ở bài này ta <strong>không</strong> giảng lại phần nền đó — ta đặt chúng dưới <strong>tải đồng thời nhiều container thật</strong> và đo tác động thật lên <strong><code>p95</code>/<code>p99</code> toàn đường đi</strong>.</p></div>

<p><strong>Chưa học khoá Redis cũng đọc trọn được bài này:</strong> Bạn chỉ cần nắm đúng ba ý ngắn: (1) <strong>Cache-aside</strong> (nạp lười — lazy loading) là kiểu ứng dụng tự hỏi Redis trước: có sẵn (<em>HIT</em> — trúng) thì trả ngay, không có (<em>MISS</em> — trượt) thì mới truy vấn PostgreSQL, cất kết quả vào Redis kèm <strong>TTL</strong> (Time To Live — thời gian sống tới lúc tự hết hạn) rồi trả khách; (2) <strong>Invalidation</strong> (vô hiệu hoá cache) là xoá hoặc cập nhật khoá cũ trong Redis (thường gọi <code>DEL</code> sau khi ghi xong vào CSDL) để người dùng không đọc nhầm dữ liệu cũ; (3) <strong>Cache Stampede</strong> (giẫm đạp / hiệu ứng đàn trâu — thundering herd) xảy ra khi một khoá đang rất nóng vừa hết hạn và hàng chục tới hàng nghìn request cùng trượt một lúc, đổ ập xuống PostgreSQL — cách chặn là <strong>Singleflight</strong> (khoá đơn luồng / gom request trùng: chỉ cho đúng 1 luồng đi tính lại, số còn lại dùng chung kết quả).</p>

<p>Hãy hình dung lại <strong>quán phở giờ trưa 12:00</strong> quen thuộc:</p>
<ul>
  <li><strong>Cache-aside (nạp lười):</strong> Thay vì mỗi khách gọi một bát lại đi ninh xương bò từ đầu (PostgreSQL, mất 29 ms), đầu bếp liếc nồi nước dùng đã ninh sẵn đặt ngay quầy (Redis, 1 ms). Còn nước dùng (HIT) thì múc luôn; cạn nồi (MISS) thì mới quay vào bếp ninh mẻ mới rồi đổ ra nồi quầy.</li>
  <li><strong>TTL + Jitter (hạn dùng + rắc nhiễu):</strong> Nồi nước dùng nào cũng dán nhãn hạn sử dụng (&quot;đổ bỏ sau 60 phút&quot;). Nếu 11:00:00 quán bày ra 300 nồi nhỏ dán chung một hạn 12:00:00 thì đúng 12:00:00 cả 300 nồi cùng hỏng, bếp kẹt cứng. Rắc thêm <strong>jitter</strong> ngẫu nhiên (+10&ndash;20% thời gian) giúp các nồi hết hạn rải rác, bếp nấu lại thong thả.</li>
  <li><strong>Invalidation (vô hiệu hoá):</strong> Giữa trưa chủ quán đổi công thức gia vị &rarr; sửa sổ công thức (commit PostgreSQL) xong phải đổ ngay nồi cũ ở quầy đi (<code>DEL</code>) kẻo khách vẫn ăn vị cũ.</li>
  <li><strong>Stampede &amp; Singleflight (giẫm đạp &amp; khoá đơn luồng):</strong> Đúng 12:00:00 nồi nước dùng bán chạy nhất vừa cạn mà ngoài cửa có 60 sinh viên cùng gọi phở. Cache-aside ngây thơ sẽ đẩy <strong>cả 60 phụ bếp</strong> lao vào tranh nhau <strong>6 cái bếp gas</strong> (connection pool của PostgreSQL!). <strong>Singleflight</strong> cử đúng <em>1</em> người đi ninh lại nồi đó trong khi 59 người kia đứng chờ gọn gàng để múc chung — còn <strong>SWR</strong> (Stale-While-Revalidate — trả tạm bản hơi cũ trong lúc làm mới nền) thì múc ngay mẻ cuối còn nóng cho khách ăn luôn, một người lặng lẽ ninh nồi mới phía sau.</li>
</ul>

<p>Giữ <strong>bảng cầu nối một trang dưới tải</strong> này cạnh cửa sổ terminal mỗi khi bạn đặt Redis trước PostgreSQL:</p>

<table>
<thead>
<tr><th>Trụ cột Redis Ch6</th><th>Khi chạy dev 1 người</th><th>Chuyện gì vỡ khi chịu tải thật</th><th>Bài này đo thật cái gì</th></tr>
</thead>
<tbody>
<tr>
  <td><strong>Cache-aside &amp; khuôn cache</strong><br>(<a href="/courses/redis/learn?lessonSlug=rd-6-1-bon-khuon">RD 6.1</a>)</td>
  <td><code>GET</code> &rarr; trượt &rarr; SQL &rarr; <code>SET EX</code>. 1 client chạy siêu nhanh!</td>
  <td>Trượt đồng thời đẩy N câu SQL giống hệt nhau vào pool PG nhỏ xíu; gọi N lệnh <code>GET</code> nối tiếp hoặc parse blob JSON lớn chặn event loop Node.js.</td>
  <td><code>p50/p95/p99</code> toàn đường đi theo từng mức tỉ lệ trúng, định luật Amdahl, <code>MGET</code> vs vòng lặp và blob lớn (Demo 3).</td>
</tr>
<tr>
  <td><strong>TTL &amp; Jitter</strong><br>(<a href="/courses/redis/learn?lessonSlug=rd-6-3-giam-dap">RD 6.3</a>)</td>
  <td>Đặt cứng <code>EX 300</code> chạy êm ru.</td>
  <td>Nạp hàng loạt hoặc deploy ghi chung một TTL &rarr; hết hạn đồng loạt tạo sóng truy vấn CSDL theo chu kỳ và vách đá đuôi độ trễ.</td>
  <td>Hết hạn đồng loạt 300 khoá chia theo ô 100 ms: TTL cố định vs có jitter (Demo 2 Phần B).</td>
</tr>
<tr>
  <td><strong>Invalidation</strong><br>(<a href="/courses/redis/learn?lessonSlug=rd-6-4-nhat-quan">RD 6.4</a>)</td>
  <td><code>UPDATE PG</code> rồi <code>redis.del(key)</code> thấy dữ liệu luôn mới.</td>
  <td>Tỉ lệ ghi cao liên tục xoá sạch cache (giật <code>p95</code>); người đọc chậm đua với người ghi làm ghim dữ liệu cũ trong Redis tới hết TTL.</td>
  <td>Tái hiện sống lỗi đua dữ liệu cũ + Lua kiểm phiên bản, và quét tỉ lệ ghi 0% vs 5% vs 35% (Demo 2 Phần A).</td>
</tr>
<tr>
  <td><strong>Stampede &amp; Singleflight</strong><br>(<a href="/courses/redis/learn?lessonSlug=rd-6-3-giam-dap">RD 6.3</a>)</td>
  <td><code>Map&lt;key, Promise&gt;</code> trong RAM gom gọn mọi lượt trượt trên 1 server.</td>
  <td>Chạy <em>K</em> container thì <code>Map</code> cục bộ vẫn để lọt <em>K</em> truy vấn CSDL cùng lúc; khoá Redis nhả bằng <code>DEL</code> trơn xoá nhầm khoá người khác.</td>
  <td>3 container Express &times; 60 client &rarr; PG pool(6): không khoá vs local Map vs hai lớp <code>SET NX PX</code>+Lua vs Redis SWR (Demo 1).</td>
</tr>
</tbody>
</table>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Chặng 1 &middot; Client &rarr; Ứng dụng Node.js</span><span class="lz-v">Đọc HTTP, kiểm xác thực và <strong>khoá đơn luồng cục bộ (<code>Map</code>)</strong> gom các lượt trượt trùng ngay trong một container trước khi đụng tới Redis hay CSDL.</span></div>
<div class="lz-layer"><span class="lz-k">Chặng 2 &middot; Redis 8.2.2 (LAN / Loopback)</span><span class="lz-v"><code>GET</code>/<code>MGET</code> (~0,2&ndash;1,5 ms), khoá đơn luồng phân tán (<code>SET lock:k token NX PX</code> + Lua nhả khoá) hoặc phong bì SWR (<code>staleAt</code> + làm mới nền).</span></div>
<div class="lz-layer"><span class="lz-k">Chặng 3 &middot; Connection Pool PostgreSQL</span><span class="lz-v">Pool cố định nhỏ (vd <code>max=6&ndash;10</code> như <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-4-pool">Bài 8.4</a>). Mọi cú stampede không bảo vệ đều làm đầy hàng đợi này đầu tiên (<code>PoolQ</code> vọt &rarr; <code>p99</code> nổ &rarr; lỗi <code>503</code>).</span></div>
<div class="lz-layer"><span class="lz-k">Chặng 4 &middot; Đuôi toàn đường đi (<code>p95</code> / <code>p99</code>)</span><span class="lz-v">Bị quyết định bởi <em>cả</em> các chặng chưa cache (định luật Amdahl) LẪN việc tỉ lệ trượt có vượt <code>5%</code> (phá <code>p95</code>) hay <code>1%</code> (phá <code>p99</code>) hay không.</span></div>
</div>

<h3>2. Stampede và khoá đơn luồng (singleflight) đo dưới tải thật — 1 tiến trình vs nhiều container (Demo 1)</h3>

<p>Còn nhớ cuối Demo 3 của <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-1-tang-cache">Bài 9.1</a>, 16 client lạnh cùng lúc lọt qua lớp cache chưa khoá xuống thẳng backend? Giờ hãy phóng to nó thành đúng giờ mở đăng ký phòng lab 07:00 của <strong>LabFlow</strong>: <strong>3 container Express</strong> dùng chung một máy chủ <strong>Redis 8.2.2</strong> và một <strong>connection pool PostgreSQL 14 giới hạn <code>max = 6</code></strong>, phục vụ <strong>60 sinh viên đồng thời</strong> cùng gọi endpoint nóng <code>GET /api/v1/labs/popular-slots</code> (gom nhóm 80.000 lượt đặt phòng, một câu SQL mất <code>Execution Time: 29,477 ms</code>). Ta đặt <code>TTL = 1000 ms</code> để khung tải 3,2 giây đi qua đúng <strong>3 mốc hết hạn thật</strong>.</p>

<p>So sánh bốn chiến lược thực chiến trước khi đọc bảng số đo:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Chiến lược 1</span><span class="lz-t">Cache-aside không khoá (naive)</span><span class="lz-d">Mọi request thấy <code>GET == null</code> đều tự gọi SQL. Mỗi mốc hết hạn 1 giây, hàng chục request ập vào pool 6 kết nối &rarr; hàng đợi phình to &rarr; <code>p99</code> vọt trên 200 ms.</span></div>
<div class="lz-step"><span class="lz-k">Chiến lược 2</span><span class="lz-t">Singleflight cục bộ (<code>Map</code>)</span><span class="lz-d">Mỗi container Node gom các lượt trượt cùng khoá vào đúng <strong>1 Promise</strong>. Giảm 60 lượt trượt xuống còn <code>1</code> mỗi container — nhưng chạy <strong>3 container</strong> thì PostgreSQL vẫn nhận <code>3</code> truy vấn mỗi mốc hết hạn!</span></div>
<div class="lz-step"><span class="lz-k">Chiến lược 3</span><span class="lz-t">Hai lớp: <code>Map</code> + Redis <code>SET NX PX</code> + Lua</span><span class="lz-d"><code>Map</code> cục bộ rút mỗi container về 1 đại diện; 3 đại diện mới tranh nhau một khoá Redis <code>SET lock:k token NX PX 2000</code>. Đúng <strong>1 container</strong> chạy SQL; 2 container thua chờ ngắn có rắc nhiễu rồi đọc lại cache.</span></div>
<div class="lz-step"><span class="lz-k">Chiến lược 4</span><span class="lz-t">Redis SWR (<code>staleAt</code> + làm mới nền)</span><span class="lz-d">Cất <code>{staleAt, body}</code> kèm TTL vật lý dài (10 s). Quá <code>staleAt</code>, <strong>mọi</strong> khách nhận ngay bản hơi cũ trong ~3 ms trong lúc 1 container thắng <code>SET NX</code> âm thầm chạy SQL làm mới phía sau &rarr; không ai phải chờ, <code>p99</code> phẳng lì!</span></div>
</div>

<p>Chú ý mẹo hai lớp cực kỳ quan trọng ở Chiến lược 3: <strong>luôn đặt singleflight cục bộ (<code>Map</code>) BÊN TRONG rồi mới tới khoá phân tán Redis!</strong> Nếu 200 request cùng trượt trong một container Express mà bạn bỏ qua <code>Map</code> cục bộ, cả 200 request sẽ đồng loạt bắn <code>SET NX</code> vào Redis rồi 199 request chạy vòng lặp thăm dò (polling) làm tắc Redis. Chỉ cần thêm 7 dòng <code>Map</code> cục bộ trước, 200 request rút gọn thành 1 ngay trong RAM container, nên Redis chỉ bao giờ thấy tối đa <em>K</em> lượt tranh khoá (<em>K</em> = số container, ở đây là 3).</p>

<p><em>Lưu ý: cả ba demo trong bài này cần <code>cong-cu/pg-tam.mjs</code> và <code>cong-cu/redis-tam.mjs</code> dựng ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Bài 0.3 — Dựng lab</a>, kèm tệp phụ trợ không cần gói ngoài <code>chay/perf-9-2-neu-da-hoc-redis/pg-wire.mjs</code> và thư viện <code>ioredis</code>.</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-9-2-neu-da-hoc-redis/01-stampede-singleflight-duoi-tai.mjs (trích lõi)</span>
<span class="tok-comment">// Cần cong-cu/pg-tam.mjs &amp; cong-cu/redis-tam.mjs dựng ở Bài 0.3 (perf-0-3-cai-lab)</span>
const LUA_UNLOCK = &#96;
if redis.call(&quot;get&quot;, KEYS[1]) == ARGV[1] then
  return redis.call(&quot;del&quot;, KEYS[1])
else
  return 0
end
&#96;;

<span class="tok-comment">// Lớp 1 (trong tiến trình): gom các lượt trượt đồng thời bên trong MỘT container Node</span>
function runLocalSingleflight(instId, key, fn) {
  const map = localInFlight[instId];
  let p = map.get(key);
  if (!p) {
    p = fn().finally(() =&gt; map.delete(key));
    map.set(key, p);
  }
  return p;
}

<span class="tok-comment">// Lớp 2 (xuyên K container): Redis SET NX PX + Lua kiểm token khi nhả khoá</span>
async function getDistributedSingleflight(key, instId) {
  const hit = await redis.get(key);
  if (hit !== null) return hit;
  return runLocalSingleflight(instId, key, async () =&gt; {
    const lockKey = &#96;lock:&#36;{key}&#96;;
    const token = crypto.randomUUID();
    const acquired = await redis.set(lockKey, token, &#39;PX&#39;, 2000, &#39;NX&#39;);
    if (acquired === &#39;OK&#39;) {
      try {
        const again = await redis.get(key);
        if (again !== null) return again;
        const payload = await queryPopularSlotsFromDb();
        await redis.set(key, payload, &#39;PX&#39;, TTL_MS);
        return payload;
      } finally {
        await redis.eval(LUA_UNLOCK, 1, lockKey, token);
      }
    }
    <span class="tok-comment">// Container thua khoá: chờ ngắn có rắc nhiễu và giới hạn số lần (không bao giờ treo vô hạn!)</span>
    for (let i = 0; i &lt; 6; i++) {
      await sleep(15 + Math.floor(Math.random() * 10));
      const filled = await redis.get(key);
      if (filled !== null) return filled;
    }
    return queryPopularSlotsFromDb();
  });
}</code></pre>

<p>Chạy thử Demo 1 trên máy bạn (~15 giây):</p>
<pre><code class="language-bash">node chay/perf-9-2-neu-da-hoc-redis/01-stampede-singleflight-duoi-tai.mjs</code></pre>

<p>Output chạy thật đo trên máy soạn (macOS arm64, Node v26.8.1, PostgreSQL 14.19, Redis 8.2.2, một lần chạy — máy bạn sẽ khác):</p>

<div class="out">=== DEMO 1: CACHE STAMPEDE VS SINGLEFLIGHT &amp; REDIS SWR DUOI TAI THAT ===
Env: darwin arm64 | Node v26.8.1 | PostgreSQL 14.19 (Homebrew) | Redis 8.2.2
Stack: 3 Express instances -&gt; Redis 8.2.2 -&gt; PG pool(max=6) | 80,000 bookings | SQL Execution Time: 29.477 ms
Load: 60 concurrent clients (closed pacing 20ms), 3.2s/case, TTL=1000ms (qua 3 moc het han)

Chien luoc (Strategy)                |     RPS |  p50 ms |  p95 ms |  p99 ms |  max ms | DB sql | PoolQ | 503
------------------------------------------------------------------------------------------------------------------
1. Cache-aside khong khoa (naive)    |  2025.0 |    3.04 |    9.08 |  216.93 |   590.1 |    120 |    54 |   0
2. Local Singleflight (3 instances)  |  2386.6 |    2.87 |    4.13 |   35.77 |    39.2 |      9 |     0 |   0
3. Local + Redis SET NX PX + Lua     |  2415.8 |    2.65 |    3.66 |   29.57 |    45.6 |      3 |     0 |   0
4. Redis SWR (staleAt + async)       |  2425.8 |    2.91 |    3.48 |    3.84 |     5.0 |      3 |     0 |   0

=&gt; Naive -&gt; Local Singleflight: DB queries 120 -&gt; 9 (moi instance van gui 1 query/moc het han -&gt; 3x!).
=&gt; Local -&gt; Distributed Singleflight (SET NX PX + Lua): DB queries giam tiep xuong 3, max PoolQ=0.
=&gt; Redis SWR: DB queries=3, STALE phuc vu tuc thi=332 luot, p99 giam tu 216.93ms -&gt; 3.84ms (56.6x)!</div>

<p>Đọc kỹ từng cột trong bảng trên — năm bài học thực chiến hiện ra rõ mồn một:</p>
<ol>
  <li><strong><code>p50</code> che giấu hoàn toàn cú giẫm đạp!</strong> Nhìn Hàng 1: cache-aside không khoá có <code>p50 = 3,04 ms</code> (gần như y hệt <code>2,91 ms</code> của SWR!). Nhưng bên dưới, <strong><code>120</code> truy vấn SQL trùng lặp</strong> đã dội thẳng vào PostgreSQL chỉ qua 3 mốc hết hạn, làm <strong><code>54</code> request phải xếp hàng chờ pool kết nối</strong> (<code>PoolQ = 54</code>), đẩy <strong><code>p99</code> lên <code>216,93 ms</code></strong> và <strong><code>max</code> lên <code>590,1 ms</code></strong>! Nếu câu SQL đó nặng 200 ms thay vì 29 ms (hoặc đặt hạn chờ pool ngắn hơn), 54 request xếp hàng đó sẽ nổ thành bão lỗi HTTP <code>503</code>.</li>
  <li><strong>Singleflight cục bộ (Hàng 2) là cú ăn 80/20 siêu rẻ — nhưng có giới hạn khi mở rộng ngang:</strong> Chỉ 7 dòng <code>Map&lt;key, Promise&gt;</code> trong RAM đã giảm số truy vấn CSDL <strong>13,3&times;</strong> (<code>120 &rarr; 9</code>), xoá sạch hàng đợi pool (<code>PoolQ: 54 &rarr; 0</code>) và hạ <code>p99</code> <strong>6,1&times;</strong> (<code>216,93 &rarr; 35,77 ms</code>)! Trên một VPS chạy duy nhất 1 container Express (như <code>cuongthai.com</code> hiện tại), singleflight cục bộ đã chặn gần như toàn bộ cơn giẫm đạp mà không tốn thêm lượt gọi Redis nào. <em>Nhưng</em> nhìn đúng phép nhân: <code>3</code> container &times; <code>3</code> mốc hết hạn = <strong><code>9</code> truy vấn CSDL</strong>. Khi mở rộng ngang lên 20 pod trên Kubernetes, riêng <code>Map</code> cục bộ vẫn để 20 truy vấn giống hệt nhau đánh xuống PostgreSQL cùng lúc!</li>
  <li><strong>Hai lớp <code>Map</code> cục bộ + khoá phân tán Redis (Hàng 3) gom sạch về đúng 1 truy vấn xuyên toàn cụm:</strong> Tổng số truy vấn CSDL rơi xuống đúng <strong><code>3</code></strong> (đúng 1 câu mỗi mốc hết hạn trên cả 3 container — <strong>giảm 40&times;</strong> so với không khoá!), <code>p95</code> xuống <code>3,66 ms</code> và <code>PoolQ</code> bằng <code>0</code>. Lưu ý <code>max = 45,6 ms</code> hơi nhỉnh hơn <code>39,2 ms</code> của Hàng 2: hai container thua khoá phải chờ rắc nhiễu ~15&ndash;25 ms để container thắng ghi xong vào Redis — một cái giá rất nhỏ và đoán trước được để bảo vệ PostgreSQL khi chạy hàng chục pod.</li>
  <li><strong>Redis SWR (Hàng 4) là phẳng hoàn toàn đuôi <code>p99</code>:</strong> Nhờ phục vụ tức thì <code>332</code> lượt <code>STALE</code> trong lúc 1 container thắng <code>SET NX</code> lặng lẽ làm mới ở nền, số truy vấn CSDL giữ ở mức tối thiểu tuyệt đối là <strong><code>3</code></strong> trong khi <strong><code>p99</code> rơi 56,6&times;</strong> (<code>216,93 ms &rarr; 3,84 ms</code>) và <strong><code>max</code> rơi 118&times;</strong> (<code>590,1 ms &rarr; 5,0 ms</code>)! Với những màn hình chấp nhận dữ liệu trễ vài trăm mili giây trong lúc làm mới (danh mục phòng, bảng xếp hạng, trang tổng quan — KHÔNG dùng cho số dư ví hay giữ chỗ phòng), SWR cho độ trễ đuôi mượt nhất.</li>
  <li><strong>Câu chuyện thật ở quy mô khổng lồ — Discord (2023):</strong> Trong bài blog kỹ thuật chính thức ngày 06/03/2023 kể hành trình chuyển từ 177 nút Cassandra sang 72 nút ScyllaDB (<em>&quot;How Discord Stores Trillions of Messages&quot;</em>), Discord chỉ ra rằng các kênh chat đông người tạo ra đúng kiểu giẫm đạp khi hàng nghìn người cùng đọc một kênh nóng. Họ viết thêm tầng <strong>data services</strong> bằng Rust có tính năng cốt lõi là <strong>gom request trùng (request coalescing)</strong> — chính là khuôn singleflight bạn vừa đo ở Demo 1: khi nhiều người cùng hỏi tin nhắn của cùng một kênh, chỉ <em>một</em> request chạy xuống ScyllaDB còn các request kia chờ chung kết quả. Nhờ kết hợp gom request trùng và chuyển sang ScyllaDB, Discord kéo <code>p99</code> đọc tin cũ từ <strong>40&ndash;125 ms xuống 15 ms</strong> và <code>p99</code> ghi từ <strong>5&ndash;70 ms xuống 5 ms</strong>.</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Nhả khoá singleflight Redis bằng lệnh <code>redis.del(lockKey)</code> trơn HOẶC quên giới hạn số lần chờ.</strong> Nếu truy vấn của Container A mất 2,5 giây trong khi khoá chỉ có hạn <code>PX 2000</code>, Redis tự xoá khoá của A ở giây thứ 2,0 và cấp khoá cho Container B. Tới giây 2,5, A chạy xong và gọi <code>DEL lockKey</code> trơn &rarr; nó xoá nhầm khoá của <em>B</em>, mở cửa cho C chui vào chạy song song! Luôn gắn một <code>token</code> ngẫu nhiên duy nhất và nhả khoá nguyên tử bằng script Lua kiểm-rồi-xoá (xem <a href="/courses/redis/learn?lessonSlug=rd-7-3-lua">Redis 7.3 — Lua</a> và <a href="/courses/redis/learn?lessonSlug=rd-7-5-khoa-phan-tan">Redis 7.5 — Khoá phân tán</a>). Quan trọng không kém: không bao giờ để request thua khoá lặp <code>while (true)</code> vô hạn — phải chốt trần số lần thử (vd 5&ndash;6 nhịp chờ ngắn có rắc nhiễu) rồi đi thẳng xuống CSDL hoặc trả trạng thái suy giảm êm, kẻo container giữ khoá bị chết sẽ làm treo sạch toàn bộ server Node.</p></div>

<h3>3. TTL, Jitter và Invalidation dưới tải đọc&ndash;ghi hỗn hợp: lỗi đua dữ liệu cũ và điểm gãy tỉ lệ ghi (Demo 2)</h3>

<p>Demo 1 chỉ chạy tải thuần đọc, nên chỉ có lúc hết TTL mới phải tính lại. Ứng dụng thật như <strong>LabFlow</strong> còn có tải ghi liên tục: sinh viên đặt phòng làm cột <code>seats_left</code> giảm dần từ 30 &rarr; 29 &rarr; 28. Hễ đưa thao tác ghi vào cache-aside, ba rắc rối thực tế lập tức lộ diện:</p>

<ol>
  <li><strong>Lỗi đua vô hiệu hoá (Invalidation Race Condition — đầu độc cache bằng dữ liệu cũ):</strong> Ngay cả khi bạn tuân thủ luật vàng — <em>cập nhật PostgreSQL trước, rồi mới <code>DEL</code> Redis</em> — một người đọc bị chậm vẫn có thể ghi đè giá trị cũ lên Redis và ghim sai dữ liệu suốt cả chu kỳ TTL!</li>
  <li><strong>Ghi nhiều phá cache (Write-Invalidation Thrashing):</strong> Mỗi lần <code>UPDATE</code> + <code>DEL</code> lại quét sạch cache. Chỉ cần tỉ lệ ghi trên một nhóm khoá nóng vượt một ngưỡng nhỏ, tỉ lệ trúng tụt nhanh và <code>Read p95</code> bật ngược về mức truy vấn PostgreSQL, trong khi hệ thống phải gánh <em>cả hai</em>: vừa chạy lệnh Redis vừa chạy SQL.</li>
  <li><strong>Hết hạn đồng loạt (Mass Synchronized Expiry):</strong> Các job làm ấm hoặc đợt nạp dữ liệu đặt chung một TTL cho hàng trăm khoá tạo ra cơn bão truy vấn lặp lại đúng mỗi chu kỳ TTL nếu thiếu jitter.</li>
</ol>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">t = 00 ms &middot; Reader A trượt Redis</div><div class="lz-nsub">Reader A hỏi PostgreSQL và đọc được <code>seats_left = 30 (version 1)</code>, nhưng bị khựng 20 ms (dừng GC, kẹt event loop hoặc mạng chập chờn) ngay trước khi gọi <code>redis.set</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">t = 10 ms &middot; Writer B commit v2 và xoá cache (khoá thành rỗng)</div><div class="lz-nsub">Writer B chạy <code>UPDATE room_status SET seats_left = 29, version = 2</code> rồi gọi <code>DEL labflow:room:1</code>. Vì <code>labflow:room:1</code> đã bị xoá rỗng (<code>null</code>), Redis không còn giữ thông tin phiên bản nào trên khoá đó!</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">t = 20 ms &middot; Reader A tỉnh dậy và ghi đè v1 lên Redis</div><div class="lz-nsub">Reader A vô tư gọi <code>SET labflow:room:1 &quot;{seats_left:30, version:1}&quot; EX 60</code> (ngay cả đoạn Lua chỉ kiểm trên cùng một khoá <code>labflow:room:1</code> cũng thấy khoá rỗng và VẪN để lọt <code>v1</code>!). Suốt <strong>60 giây</strong> sau đó, sinh viên đều đọc nhầm số chỗ cũ!</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Cách chặn &middot; Lua đối chiếu khoá <code>ver:</code> riêng (hoặc ghi v2/tombstone thay cho DEL)</div><div class="lz-nsub">Nếu vẫn giữ <code>DEL</code> trên <code>labflow:room:1</code>, Writer B ghi <code>version = 2</code> tăng dần vào một khoá riêng <code>ver:labflow:room:1</code> (TTL dài hơn, không bị <code>DEL</code>) để <code>LUA_SET_IF_NEWER</code> đối chiếu và từ chối <code>v1</code> đến muộn. Còn nếu dùng <code>LUA_SET_IF_NEWER</code> trên cùng một khoá thì chỉ chặn được <code>v1</code> khi Writer B ghi thẳng <code>v2</code> (hoặc tombstone phiên bản) vào <code>labflow:room:1</code> thay cho <code>DEL</code>. Luôn giữ TTL ngắn làm lưới an toàn cuối cùng!</div></div></div>
</div>

<p>Demo 2 chứng minh sống cả ba hiện tượng trên PostgreSQL 14.19 (300 phòng + 180.000 dòng audit, pool=6) và Redis 8.2.2:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-9-2-neu-da-hoc-redis/02-invalidation-ttl-va-ghi-nhieu.mjs (trích lõi)</span>
<span class="tok-comment">// Giữ DEL trên KEYS[1] (labflow:room:1): lưu version tăng dần ở KEYS[2] (ver:labflow:room:1, TTL dài hơn)</span>
<span class="tok-comment">// Lưu ý: chỉ kiểm GET KEYS[1] sẽ hỏng sau khi DEL (cur == false -&gt; v1 cũ vẫn lọt vào!).</span>
const LUA_INVALIDATE_WITH_VER = &#96;
  local curVer = tonumber(redis.call(&quot;get&quot;, KEYS[2]) or &quot;0&quot;)
  if tonumber(ARGV[1]) &gt;= curVer then
    redis.call(&quot;set&quot;, KEYS[2], ARGV[1], &quot;EX&quot;, tonumber(ARGV[2]))
    redis.call(&quot;del&quot;, KEYS[1])
  end
  return 1
&#96;;

const LUA_SET_IF_NEWER = &#96;
  local curVer = tonumber(redis.call(&quot;get&quot;, KEYS[2]) or &quot;0&quot;)
  if tonumber(ARGV[2]) &lt; curVer then
    return 0
  end
  redis.call(&quot;set&quot;, KEYS[1], ARGV[1], &quot;EX&quot;, tonumber(ARGV[3]))
  redis.call(&quot;set&quot;, KEYS[2], ARGV[2], &quot;EX&quot;, tonumber(ARGV[4]))
  return 1
&#96;;

<span class="tok-comment">// Phần B: Hết hạn đồng loạt 300 khoá — PX 1000 cố định vs rắc nhiễu PX 1000..1900</span>
const ttl = useJitter ? 1000 + Math.floor((id * 7919) % 900) : 1000;
pipe.set(&#96;labflow:mass:&#36;{id}&#96;, payload, &#39;PX&#39;, ttl);</code></pre>

<p>Chạy thử Demo 2 trên máy bạn (~10 giây):</p>
<pre><code class="language-bash">node chay/perf-9-2-neu-da-hoc-redis/02-invalidation-ttl-va-ghi-nhieu.mjs</code></pre>

<p>Output chạy thật đo trên máy soạn (macOS arm64, Node v26.8.1, PostgreSQL 14.19, Redis 8.2.2, một lần chạy — máy bạn sẽ khác):</p>

<div class="out">=== DEMO 2: INVALIDATION RACE, GHI NHIEU PHA CACHE &amp; HET HAN DONG LOAT VS JITTER ===
Env: darwin arm64 | Node v26.8.1 | PostgreSQL 14.19 (Homebrew) | Redis 8.2.2

--- PHAN A1: TAI HIEN LOI DUA INVALIDATION (STALE CACHE BI DAU DOC 60 GIAY) ---
t=00ms | Reader A: Redis=null (MISS) -&gt; doc PG duoc seats_left=30 (v1), bi tre 20ms truoc khi SET
t=10ms | Writer B: UPDATE PG seats_left=29 (v2) + DEL labflow:room:1 (thanh cong)
t=20ms | Reader A: tinh day, ghi de gia tri cu seats_left=30 (v1) vao Redis (EX 60)!
t=30ms | Reader C doc Redis: seats_left=30 (v1) != PG that: seats_left=29 (v2) -&gt; DU LIEU CU BI GHIM 60s!
Fix Lua (DEL + ver:labflow:room:1=2): Reader A ghi tre v1 -&gt; accepted=0 (key=null); Reader C nap v2 -&gt; accepted=1, Redis giu seats_left=29 (v2)

--- PHAN A2: TAC DONG CUA TI LE GHI LEN CACHE-ASIDE + DEL (10 PHONG NONG, 16 CLIENT, 1.2s) ---
Ti le ghi (Write %)        |   Hit % |  Read p50 |  Read p95 |  DB reads |   DELs
--------------------------------------------------------------------------------
0% ghi (chi doc)           |  100.0% |    0.11ms |    0.25ms |         0 |      0
5% ghi + DEL sau commit    |   86.1% |    0.12ms |    1.45ms |      6950 |   2643
35% ghi + DEL sau commit   |   55.7% |    0.45ms |    2.92ms |      5171 |   6282

--- PHAN B: HET HAN DONG LOAT 300 KHOA (TTL=1000ms CO DINH VS JITTER 1000..1900ms) ---
1. TTL co dinh 1000ms (khong jitter) | p50=0.19ms | p95=1.72ms | p99=5.30ms | max=7.5ms | dinh DB/100ms=176
2. TTL + jitter 1000..1900ms         | p50=0.19ms | p95=1.12ms | p99=1.63ms | max=3.2ms | dinh DB/100ms=36
=&gt; Jitter dan deu moc het han: dinh truy van DB moi 100ms giam 4.9x (176 -&gt; 36), tranh dot bien dong thoi xuong PG!</div>

<p>Nhìn kỹ những con số Demo 2 vừa chứng minh:</p>
<ul>
  <li><strong>Phần A1 — <code>DEL</code> sau commit KHÔNG diệt sạch lỗi đọc dữ liệu cũ (và coi chừng bẫy Lua kiểm trên cùng một khoá!):</strong> Chỉ cần một độ trễ 20 ms, Reader A đã ghim chặt <code>seats_left=30 (v1)</code> vào Redis suốt 60 giây dù Writer B đã chạy <code>DEL</code> sau khi commit <code>v2</code>! Chú ý một cái bẫy rất tinh vi khi sửa bằng Lua: nếu <code>LUA_SET_IF_NEWER</code> chỉ đọc <code>GET labflow:room:1</code> trên cùng một khoá thì sau khi Writer B gọi <code>DEL</code>, khoá đó rỗng (<code>cur == false</code>), điều kiện kiểm phiên bản bị bỏ qua và <code>v1</code> đến muộn VẪN ghi đè vào Redis! Cách kiểm trên cùng một khoá chỉ chặn được <code>v1</code> khi Writer B cập nhật thẳng <code>v2</code> (hoặc ghi tombstone/phiên bản) vào <code>labflow:room:1</code> thay cho <code>DEL</code>. Còn nếu vẫn muốn giữ <code>DEL</code> trên khoá dữ liệu như trong Demo 2, ta phải lưu <code>version</code> tăng dần ở một khoá riêng không bị <code>DEL</code> (<code>ver:labflow:room:1</code> với TTL dài hơn, vd <code>EX 300</code> so với dữ liệu <code>EX 60</code>) qua <code>LUA_INVALIDATE_WITH_VER</code>: khi đó <code>LUA_SET_IF_NEWER</code> đối chiếu <code>ver:labflow:room:1</code>, từ chối lượt ghi muộn <code>v1</code> của Reader A (<code>accepted=0</code>, khoá dữ liệu giữ nguyên <code>null</code>), để Reader C kế tiếp nạp sạch bản <code>v2</code> (<code>accepted=1</code>). (Thực tế: với trang thông tin bình thường chịu được trễ 10&ndash;30 giây thì đặt TTL ngắn là đủ; còn với số chỗ trống hoặc trạng thái đặt phòng dễ gây hiểu nhầm, hãy luôn kiểm lại trực tiếp trong PostgreSQL lúc ghi giao dịch và cân nhắc khoá phiên bản khi ghi cache — xem thêm <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-8-3-cache">Debug có phương pháp 8.3 — Trạng thái cũ</a>.)</li>
  <li><strong>Phần A2 — Chỉ 5% lượt ghi trên khoá nóng đã đẩy <code>Read p95</code> tăng 5,8&times;!</strong> Xem Hàng 2: chỉ với <strong>5% ghi</strong>, tỉ lệ trúng tụt từ <code>100,0%</code> xuống <code>86,1%</code>. <code>Read p50</code> vẫn cực đẹp (<code>0,12 ms</code>), nhưng <strong><code>Read p95</code> nhảy 5,8&times;</strong> (<code>0,25 ms &rarr; 1,45 ms</code>)! Lên tới <strong>35% ghi</strong>, tỉ lệ trúng sập còn <code>55,7%</code>, <code>Read p95</code> vọt lên <code>2,92 ms</code> (<strong>11,7&times;</strong> chậm hơn) và ứng dụng phải đốt <strong>6.282 lệnh <code>DEL</code></strong> liên tục xoá khoá vừa nạp xong. Bài học: <strong>dữ liệu ghi nhiều không hợp với cache-aside + DEL</strong> — hãy tối ưu câu SQL/chỉ mục trong PostgreSQL trước (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-1-neu-da-hoc-pg">Bài 8.1</a>) hoặc chấp nhận TTL ngắn (vd 5 giây) mà không xoá sau từng lần ghi!</li>
  <li><strong>Phần B — Jitter san phẳng đỉnh truy vấn CSDL 4,9&times;:</strong> Nạp 300 khoá cùng <code>PX 1000</code> dồn <strong><code>176</code> truy vấn CSDL vào đúng một khung 100 ms</strong> và kéo <code>p95</code> lên <code>1,72 ms</code> (<code>p99 = 5,30 ms</code>). Trải hạn ra <code>1000..1900 ms</code> hạ đỉnh CSDL mỗi 100 ms giảm <strong>4,9&times; xuống còn <code>36</code></strong>, hạ <code>p95</code> xuống <code>1,12 ms</code> và kéo <code>p99</code> giảm 3,3&times; xuống <code>1,63 ms</code>.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Vô hiệu hoá nhóm khoá bằng lệnh <code>KEYS labflow:room:*</code> trên production!</strong> Vì Redis chạy lệnh trên một luồng chính duy nhất, gọi <code>KEYS *</code> giữa 500.000 khoá sẽ làm <em>đứng hình mọi lệnh Redis khác</em> hàng trăm mili giây — biến thao tác xoá cache thành sự cố <code>p99</code> toàn hệ thống! Tuyệt đối không dùng <code>KEYS</code> trong mã chạy thật (xem <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-6-van-hanh-production">Node.js 12.6 — Vận hành Redis</a>). Thay vào đó, hãy theo dõi danh sách khoá cụ thể bằng một <code>SET</code> nhỏ, dùng tiền tố chứa số phiên bản (<code>INCR labflow:catalog:ver</code> để khoá cũ tự chết theo TTL), hoặc dùng <code>SCAN</code> không chặn trong tác vụ bảo trì chạy nền.</p></div>

<h3>4. Đi sâu: đo tác động của cache lên p95 toàn đường đi — ngưỡng gãy tỉ lệ trúng, định luật Amdahl và hai cái bẫy tự làm chậm Redis (Demo 3)</h3>

<p>Đây là trọng tâm đi sâu của bài — và cũng là câu trả lời cho nỗi bàng hoàng kinh điển ngoài đời: gắn Redis xong, Grafana khoe &quot;tỉ lệ trúng 90% quá đẹp!&quot;, nhưng ngưỡng <strong>SLO <code>p95</code> của API vẫn đỏ lòm!</strong></p>

<p>Làm phép tính phân vị 10 giây là hiểu ngay (nhắc lại <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-2-trung-binh-noi-doi">Observability 4.2</a> và <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-1-do-tre">Bài 1.1</a>). Giả sử trúng Redis mất <strong>1,5 ms</strong> còn trượt xuống PostgreSQL mất <strong>23 ms</strong>:</p>
<ul>
  <li><strong>Ở 80% HIT (20% MISS):</strong> 20% request chậm nhất mất ~23 ms. Phân vị thứ 95 (<code>p95</code>) nằm ở nhóm 5% chậm nhất &mdash; tức là nằm 100% bên trong vùng 20% trượt đó! Kết quả: <strong><code>p50</code> giảm 15&times;, trung bình giảm 4&times;, nhưng <code>p95</code> VẪN đứng yên quanh ~22 ms!</strong></li>
  <li><strong>Ở 92% HIT (8% MISS):</strong> Vẫn còn 8% lượt trượt (&gt; 5%)! <strong><code>p95</code> VẪN kẹt cứng ở ~23 ms!</strong></li>
  <li><strong>Ở 98% HIT (2% MISS):</strong> Cuối cùng tỉ lệ trượt &lt; 5%! <code>p95</code> mới rơi thẳng đứng từ ~23 ms xuống <strong>~3 ms</strong> — <em>nhưng</em> vì 2% &gt; 1% nên <strong><code>p99</code> VẪN kẹt ở ~21 ms!</strong></li>
  <li><strong>Ở 99,5% HIT (0,5% MISS):</strong> Chỉ tới lúc này <code>p99</code> mới lọt vào vùng trúng Redis!</li>
</ul>

<p>Cộng thêm hai ràng buộc thực tế nữa bên cạnh ngưỡng gãy tỉ lệ trúng:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Ràng buộc 1</span><span class="lz-t">Ngưỡng gãy tỉ lệ trúng (Hit-Ratio Cliff)</span><span class="lz-d">Muốn kéo <code>p95</code> vào vùng trúng cache, tỉ lệ trúng BẮT BUỘC phải vượt <strong>95%</strong> (và <strong>&gt; 99%</strong> cho <code>p99</code>) — hoặc phải che lượt trượt bằng SWR / làm ấm trước.</span></div>
<div class="lz-step"><span class="lz-k">Ràng buộc 2</span><span class="lz-t">Định luật Amdahl trên đường đi nhiều chặng</span><span class="lz-d">Nếu một endpoint chạy Chặng 1 (được cache) + Chặng 2 (SQL chưa cache hoặc gọi API ngoài chậm), nén Chặng 1 về 0 ms cũng KHÔNG BAO GIỜ làm endpoint nhanh hơn Chặng 2!</span></div>
<div class="lz-step"><span class="lz-k">Ràng buộc 3</span><span class="lz-t">Redis tự làm chậm chính nó</span><span class="lz-d">Kể cả khi <strong>trúng 100%</strong>, gọi 40 lệnh <code>redis.get()</code> nối tiếp (thay vì 1 lệnh <code>MGET</code>/pipeline) hoặc parse một blob JSON 400 KB sẽ chặn event loop Node.js và đẩy <code>p95/p99</code> tăng vọt!</span></div>
</div>

<p>Demo 3 chứng minh cả ba ràng buộc bằng <strong>máy phát tải mô hình MỞ (open model — gửi theo nhịp đồng hồ cố định)</strong> để tránh sai số coordinated omission đã học ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">Bài 1.5</a> và <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-2-mo-dong">Bài 2.2</a>, đánh vào server HTTP thật chạy trên PostgreSQL 14.19 (90.000 lượt đặt phòng) và Redis 8.2.2:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-9-2-neu-da-hoc-redis/03-tac-dong-cache-len-p95-toan-duong-di.mjs (trích lõi)</span>
<span class="tok-comment">// So sánh Phần C: 40 lệnh GET nối tiếp vs 1 lệnh MGET vs parse blob 403 KB</span>
if (p === &#39;/api/v1/equip-chatty&#39;) {
  const items = [];
  for (const k of itemKeys) {            <span class="tok-comment">// 40 vòng đi-về TCP nối tiếp!</span>
    const v = await redis.get(k);
    items.push(JSON.parse(v));
  }
  return res.end(JSON.stringify({ count: items.length }));
}

if (p === &#39;/api/v1/equip-mget&#39;) {
  const vals = await redis.mget(itemKeys); <span class="tok-comment">// Đúng 1 vòng đi-về TCP!</span>
  const items = vals.map((v) =&gt; JSON.parse(v));
  return res.end(JSON.stringify({ count: items.length }));
}

if (p === &#39;/api/v1/giant-blob&#39;) {
  const raw = await redis.get(&#39;labflow:giant:blob&#39;); <span class="tok-comment">// Tải trọng 403 KB!</span>
  const parsed = JSON.parse(raw);        <span class="tok-comment">// Chặn event loop Node trên MỌI lượt HIT!</span>
  return res.end(JSON.stringify({ count: parsed.entries.length, first: parsed.entries[0] }));
}</code></pre>

<p>Chạy thử Demo 3 trên máy bạn (~20 giây):</p>
<pre><code class="language-bash">node chay/perf-9-2-neu-da-hoc-redis/03-tac-dong-cache-len-p95-toan-duong-di.mjs</code></pre>

<p>Output chạy thật đo trên máy soạn (macOS arm64, Node v26.8.1, PostgreSQL 14.19, Redis 8.2.2, một lần chạy — máy bạn sẽ khác):</p>

<div class="out">=== DEMO 3: TAC DONG CUA CACHE LEN P95 TOAN DUONG DI (MO HINH TAI MO) ===
Env: darwin arm64 | Node v26.8.1 | PostgreSQL 14.19 (Homebrew) | Redis 8.2.2
Workload: Open-model fixed arrival rate (tranh coordinated omission) | 90,000 bookings

--- PHAN A: TI LE TRUNG CACHE VA NGUONG GAY CUA P50 / MEAN / P95 / P99 (200 req @ 120 RPS) ---
Ti le trung (Hit Ratio)      |  mean ms |   p50 ms |   p95 ms |   p99 ms |   max ms
----------------------------------------------------------------------------------
0% (khong cache - 100% PG)   |    23.58 |    22.49 |    31.59 |    40.49 |    50.64
80% HIT (20% MISS -&gt; PG)     |     5.45 |     1.68 |    22.12 |    24.66 |    28.38
92% HIT (8% MISS -&gt; PG)      |     3.23 |     1.36 |    23.11 |    30.46 |    32.36
98% HIT (2% MISS -&gt; PG)      |     1.91 |     1.40 |     2.96 |    21.07 |    22.83
99.5% HIT (0.5% MISS -&gt; PG)  |     1.64 |     1.43 |     2.82 |     5.58 |    24.72
=&gt; 92% HIT: p50 giam 16.5x va mean giam 7.3x, NHUNG p95 van ket o 23.11ms (vi 8% &gt; 5% luot MISS)!
=&gt; 98% HIT: p95 moi roi xuong 2.96ms (giam 10.7x), NHUNG p99 van o 21.07ms (vi 2% &gt; 1%)!

--- PHAN B: DINH LUAT AMDAHL TREN ENDPOINT 2 CHANG (/api/v1/dashboard, 120 req @ 80 RPS) ---
Cau hinh cache tren 2 chang          |   p50 ms |   p95 ms |   p99 ms
---------------------------------------------------------------------
1. Khong cache chang nao (PG+PG)     |    23.65 |    34.36 |    43.08
2. Chi cache Chang 1 (Chang 2 PG)    |     3.02 |     5.69 |    12.30
3. Cache ca 2 chang (hoac them index) |     1.75 |     3.77 |     5.09
=&gt; Chi cache Chang 1 chi giam p95 6.0x (tu 34.36ms -&gt; 5.69ms); xu ly not Chang 2 giam tong 9.1x!

--- PHAN C: KHI REDIS TU LAM CHAM P95 (40 GET NOI TIEP VS 1 MGET, VA BLOB 403KB, 160 req @ 150 RPS) ---
Kieu goi Redis (100% HIT)            |   p50 ms |   p95 ms |   p99 ms
---------------------------------------------------------------------
1. 40 lenh redis.get() noi tiep      |     3.96 |     6.49 |    10.99
2. 1 lenh redis.mget(40 keys)        |     1.23 |     2.91 |     6.39
3. 1 GET blob 403KB + JSON.parse     |     2.18 |     4.58 |    15.17
=&gt; MGET nhanh hon 40 GET noi tiep 2.2x o p95; blob 403KB (100% HIT) van doi p95 len 4.58ms do JSON.parse chan event loop!</div>

<p>Đọc kỹ từng phần của Demo 3 — đây chính là khác biệt giữa người hiểu hiệu năng và người chỉ &quot;gắn Redis cho yên tâm&quot;:</p>
<ol>
  <li><strong>Phần A — Ngưỡng gãy tỉ lệ trúng lạnh lùng tới từng chữ số:</strong> So <code>92% HIT</code> với <code>0% (không cache)</code>: <code>p50</code> giảm mạnh <strong>16,5&times;</strong> (<code>22,49 &rarr; 1,36 ms</code>) và <code>mean</code> giảm <strong>7,3&times;</strong> (<code>23,58 &rarr; 3,23 ms</code>) — nhưng <strong><code>p95</code> VẪN kẹt ở <code>23,11 ms</code>!</strong> Ngay khoảnh khắc tỉ lệ trúng vượt qua mốc 95% sang <code>98% HIT</code>, <code>p95</code> mới rơi thẳng xuống <strong><code>2,96 ms</code></strong> (nhanh hơn mốc gốc <strong>10,7&times;</strong>) — trong khi <code>p99</code> vẫn kẹt ở <code>21,07 ms</code> cho tới khi vượt 99% (<code>99,5% HIT &rarr; p99 = 5,58 ms</code>). Nhưng đừng hiểu nhầm: ở <code>92% HIT</code>, cache VẪN có giá trị lớn vì đã <strong>gỡ 92% tải khỏi PostgreSQL</strong> (giữ CSDL không bão hoà, nhờ vậy bản thân độ trễ lượt trượt cũng giảm từ <code>31,59 ms</code> xuống <code>23,11 ms</code>) — chỉ là nó chưa đủ kéo <code>p95</code> về 1 ms!</li>
  <li><strong>Phần B — Định luật Amdahl toàn đường đi:</strong> Trên <code>/api/v1/dashboard</code> (Chặng 1 là danh mục dùng chung nặng + Chặng 2 là lịch đặt cá nhân chưa có chỉ mục), chỉ cache Chặng 1 mới kéo <code>p95</code> từ <code>34,36 ms &rarr; 5,69 ms</code> (<code>p99 = 12,30 ms</code>). Chỉ sau khi xử lý nốt Chặng 2 (đánh chỉ mục cột <code>student_id</code> trong PostgreSQL hoặc cache theo từng người dùng) thì <code>p95</code> mới về <code>3,77 ms</code> và <code>p99</code> về <code>5,09 ms</code> (tổng giảm <code>p95</code> <strong>9,1&times;</strong>). Luôn bóc tách thời gian từng chặng trên đường đi trước khi đổ lỗi cho Redis!</li>
  <li><strong>Phần C — Hai cách Redis tự phá <code>p95/p99</code> dù trúng 100%:</strong>
    <ul>
      <li><em>Gọi nhiều vòng lặp nối tiếp (chatty Redis):</em> 40 lệnh <code>await redis.get(k)</code> nối tiếp mất <code>p95 = 6,49 ms</code> so với <strong><code>2,91 ms</code></strong> của đúng 1 lệnh <code>redis.mget(itemKeys)</code> (<strong>nhanh hơn 2,2&times; ngay trên loopback!</strong> Qua mạng nội bộ VPC/Docker thật mất 0,8 ms mỗi vòng, 40 lệnh nối tiếp sẽ đốt thêm <strong>~32 ms</strong> chỉ để chờ mạng đi-về so với 0,8 ms của <code>MGET</code> hay <code>redis.pipeline()</code>!).</li>
      <li><em>Blob JSON khổng lồ:</em> Lấy rồi <code>JSON.parse</code> một khối <strong>403 KB</strong> đẩy <code>p95</code> lên <code>4,58 ms</code> và <strong><code>p99</code> lên <code>15,17 ms</code></strong> — còn chậm hơn cả một câu PostgreSQL có chỉ mục tốt! Vì Node.js chạy đơn luồng (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-6-6-sua-thuong-gap">Bài 6.6</a>), parse chuỗi JSON 400 KB&ndash;2 MB trên mọi lượt HIT làm khựng event loop cho toàn bộ request đang chờ khác, đồng thời làm nghẽn bộ đệm mạng đơn luồng của chính Redis. Cách sửa: chỉ lưu đúng trường cần hiển thị, lưu chuỗi JSON đã đóng gói sẵn nếu trả thẳng ra HTTP (bỏ bước <code>JSON.parse</code> + <code>JSON.stringify</code> thừa!), hoặc tách khối lớn thành Redis Hash (<a href="/courses/nodejs/learn?lessonSlug=nodejs-12-3-cau-truc-du-lieu">Node.js 12.3</a>).</li>
    </ul>
  </li>
</ol>

<p>Muốn chạy đúng bài test tải mở bắt cú stampede và đo <code>p95/p99</code> toàn đường đi lên staging LabFlow bằng <strong>k6</strong>? Dưới đây là kịch bản k6 dùng đúng API <code>constant-arrival-rate</code> và <code>thresholds</code> hiện hành <em>(đoạn này không chạy trong bài — cần cài k6 trên máy bạn; hành vi tải <strong>mô hình mở</strong> và số đo <code>p95/p99</code> tương đương đã chạy thật ở <strong>Demo 3</strong> phía trên, còn kịch bản stampede qua nhiều mốc TTL chạy với mô hình đóng 60 client ở Demo 1)</em>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// k6-redis-stampede.js — chạy trên máy bạn lên staging: k6 run k6-redis-stampede.js</span>
import http from &#39;k6/http&#39;;
import { check } from &#39;k6&#39;;

export const options = {
  scenarios: {
    <span class="tok-comment">// Mô hình mở: giữ đều 120 req/s kể cả khi mốc hết TTL làm server khựng lại</span>
    steady_across_ttl: {
      executor: &#39;constant-arrival-rate&#39;,
      rate: 120,
      timeUnit: &#39;1s&#39;,
      duration: &#39;45s&#39;,          <span class="tok-comment">// đủ dài để quét qua nhiều mốc hết TTL (vd EX 15)</span>
      preAllocatedVUs: 40,
      maxVUs: 120,
    },
  },
  thresholds: {
    http_req_failed: [&#39;rate&lt;0.01&#39;],
    http_req_duration: [&#39;p(95)&lt;25&#39;, &#39;p(99)&lt;60&#39;],
  },
};

export default function () {
  const res = http.get(&#39;http://127.0.0.1:3000/api/v1/labs/popular-slots&#39;, {
    tags: { endpoint: &#39;popular_slots&#39; },
  });
  check(res, { &#39;status 200&#39;: (r) =&gt; r.status === 200 });
}</code></pre>

<div class="note-ct"><p><strong>Áp thẳng vào cuongthai.com (1 VPS, 6 GB RAM):</strong> Vì Next.js, Express, PostgreSQL và Redis dùng chung một VPS <strong>6 GB RAM</strong> (nơi RAM phình ngoài tầm kiểm soát lúc build Docker từng khiến Linux OOM giết tiến trình với mã <code>exit 137</code>), Redis <strong>bắt buộc</strong> phải đặt trần bộ nhớ rõ ràng (vd <code>--maxmemory 256mb --maxmemory-policy allkeys-lru</code>) để khoá cache phình ra không bao giờ giành RAM của PostgreSQL hay làm sập backend. Chỉ giữ trong Redis các <strong>khoá ứng dụng nhỏ, nóng, giá trị cao</strong> (tóm tắt danh mục gọn, bộ đếm giới hạn tốc độ câu hỏi AI theo người/IP, lớp phiên/hạn mức cá nhân TTL ngắn) đi kèm singleflight cục bộ + TTL rắc nhiễu — đừng nhét blob HTML bài học nặng 500 KB vào Redis khi bài học công khai nên nằm ở tầng <strong>Cloudflare Edge</strong> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-3-cdn">Bài 9.3</a>).</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Ăn mừng vì &quot;tỉ lệ trúng cache 88%&quot; hoặc &quot;độ trễ trung bình giảm 7 lần&quot; mà không nhìn <code>p95</code> và <code>p99</code> toàn đường đi.</strong> Như Demo 3 Phần A vừa chứng minh, tỉ lệ trúng 80&ndash;92% nhìn rất đẹp trên biểu đồ trung bình nhưng <code>p95</code> vẫn nằm nguyên ở tốc độ truy vấn PostgreSQL! Luôn đặt tỉ lệ trúng cạnh <code>p95/p99</code> toàn đường đi VÀ vẫn tối ưu câu SQL gốc để 2&ndash;8% người dùng kém may mắn bị trượt cache cũng không phải chờ quá lâu.</p></div>

<h3>5. Nếu&hellip; thì sao? Góc kẻ xấu và bài học vận hành</h3>

<p>Trước khi đưa Redis ra production, hãy tự hỏi ba tình huống &quot;nếu… thì sao&quot; — bao gồm cách kẻ tấn công chủ động xoay ngược bộ đệm thành vũ khí đánh sập CSDL:</p>

<ul>
  <li><strong>Nếu Redis chết đột ngột hoặc khởi động lại trống trơn đúng giờ cao điểm thì sao?</strong> Tỉ lệ trúng rơi từ <code>99% &rarr; 0%</code> trong một mili giây (<em>cơn bão bộ đệm nguội</em>). Không phòng bị, mọi container Express lao thẳng vào PostgreSQL cùng lúc tạo sập dây chuyền. <strong>Cách phòng:</strong> (1) đặt timeout kết nối/lệnh Redis thật ngắn (đi qua CSDL hoặc cắt bớt tính năng phụ — fail-open/load shedding — chứ không treo cứng Express); (2) giữ sẵn singleflight hai lớp để mỗi khoá nóng lúc nạp lại chỉ gửi đúng 1 truy vấn SQL; (3) chạy script làm ấm 20&ndash;50 khoá nóng nhất sau bảo trì Redis trước khi mở tải lớn.</li>
  <li><strong>Nếu Redis chạm trần <code>maxmemory</code> mà vẫn để chính sách mặc định <code>noeviction</code> thì sao?</strong> Mọi lệnh <code>SET</code> lập tức văng lỗi <code>OOM command not allowed when used memory &gt; &#39;maxmemory&#39;</code>! Nếu hàm bọc cache-aside không bắt <code>try/catch</code> quanh <code>redis.set</code>, một bộ đệm đầy sẽ làm API trả HTTP <code>500</code> dù PostgreSQL đang hoàn toàn khoẻ mạnh! Với Redis làm bộ đệm thuần, hãy đặt <code>allkeys-lru</code> (hoặc <code>allkeys-lfu</code>) VÀ coi lỗi ghi Redis là lỗi không chí mạng (<a href="/courses/redis/learn?lessonSlug=rd-9-2-day-khoa">Redis 9.2 — maxmemory và tám chính sách đẩy khoá</a>).</li>
  <li><strong>Góc kẻ xấu — Tấn công xuyên thủng bộ đệm (Cache Penetration) &amp; làm ngập LRU:</strong> Kẻ tấn công không cần mạng botnet lớn để hạ gục cặp Redis + PostgreSQL lỏng lẻo. Họ chỉ cần script 10 dòng bắn liên tục các ID không tồn tại (<code>/api/v1/labs/rooms/9990001</code>, <code>9990002</code>, &hellip;) hoặc gắn tham số truy vấn ngẫu nhiên mà bạn lỡ đưa thẳng vào tên khoá Redis (<code>labflow:list:&#36;{req.url}</code>).
    <ul>
      <li><em>Thiệt hại 1 (Xuyên thủng):</em> Mọi request đều trượt Redis (tỉ lệ trúng 0%!), đâm thẳng xuống PostgreSQL, nhận về 404, không ghi gì vào Redis rồi lặp lại cho tới khi cạn sạch pool kết nối 6 chỗ.</li>
      <li><em>Thiệt hại 2 (Đầu độc LRU):</em> Nếu ứng dụng đệm mọi chuỗi query ngẫu nhiên hoặc 404 mà không lọc, hàng triệu khoá rác nhanh chóng lấp đầy <code>maxmemory</code> rồi <strong>đẩy sạch các khoá thật đang nóng ra khỏi RAM</strong>, kéo tỉ lệ trúng của sinh viên thật tụt thảm hại!</li>
    </ul>
    <strong>Cách phòng làm được ngay hôm nay:</strong> (1) kiểm tra định dạng và danh sách cho phép (allowlist) của ID/tham số truy vấn <em>trước khi</em> ghép tên khoá Redis (bỏ qua mọi query param lạ!); (2) đệm kết quả rỗng với TTL ngắn và dấu hiệu nhỏ (vd <code>&quot;__null__&quot;</code>, <code>EX 20</code>) trong không gian khoá có giới hạn; (3) giới hạn tần suất (rate limit) theo IP và theo người dùng (như <code>cuongthai.com</code> đang chặn spam câu hỏi AI theo phút/ngày/IP); (4) đặt cảnh báo ngay khi <code>keyspace_misses</code> tăng vọt còn tỉ lệ trúng tụt mạnh (bạn sẽ học kỹ hơn về phòng thủ lưu lượng ở <a href="/courses/ddos-protection">DDoS Protection</a> và nhất quán cache đa vùng ở <a href="/courses/distributed-systems">Distributed Systems</a>).
  </li>
</ul>

<h3>6. Ở công ty làm thế nào</h3>

<p>Ở công ty thật (và khi bạn đi thực tập ở một công ty outsourcing), kỹ sư không gắn Redis theo kiểu &quot;thấy hơi chậm thì gắn đại&quot;. Quy trình chuẩn gồm bốn bước khép kín:</p>

<ol>
  <li><strong>Đo mốc gốc và chứng minh cần cache trước:</strong> Chạy load test trên staging (có báo trước cho nhóm và bám đúng ngưỡng đạt/không đạt lấy từ SLO ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-4-tieu-chi">Bài 2.4</a>), soi <code>pg_stat_statements</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-2-tim-cham">Bài 8.2</a>), sửa thiếu chỉ mục và N+1 trước. Chỉ đưa Redis vào khi câu truy vấn đã tối ưu chỉ mục tốt mà vẫn chiếm tỉ trọng CPU/CSDL lớn với tỉ lệ đọc cao hơn hẳn ghi.</li>
  <li><strong>Viết Bản đặc tả Cache (Cache Design Spec) 1 trang ngay trong PR:</strong> Trước khi duyệt code, tech lead sẽ soi sáu mục: (a) quy ước đặt tên khoá và tiền tố phiên bản; (b) trần kích thước tải trọng (vd &lt; 20 KB, không nhét blob khổng lồ) và gom lệnh (<code>MGET</code>/pipeline thay vòng lặp); (c) TTL + phần trăm jitter; (d) luật vô hiệu hoá và độ trễ dữ liệu cũ được phía sản phẩm (PM) đồng ý; (e) phương án chống stampede (singleflight cục bộ + Redis <code>SET NX PX</code>/Lua hoặc SWR); (f) hành vi rõ ràng khi Redis sập (timeout ngắn + fail-open/suy giảm).</li>
  <li><strong>Load test ba trạng thái trên staging:</strong> Đừng bao giờ chỉ đo lúc cache đã ấm! Chạy kịch bản k6 mô hình mở qua đủ ba pha: (1) <em>mốc gốc chưa cache</em>, (2) <em>cache ấm</em>, và (3) <em>stampede xuyên nhiều mốc hết TTL + khởi động nguội Redis</em> — chốt đạt/không đạt theo <code>p95</code>, <code>p99</code>, độ sâu hàng đợi pool CSDL và tỉ lệ lỗi, kèm smoke perf chạy gọn trong CI để chặn thoái lui ở mỗi bản phát hành.</li>
  <li><strong>Nộp báo cáo trước/sau và gắn cảnh báo vận hành:</strong> Gửi bảng so sánh trước/sau gồm <code>p50/p95/p99</code>, RPS, QPS PostgreSQL và RAM Redis cho tech lead, đồng thời gắn cảnh báo trên Grafana cho tỉ lệ trúng tụt theo tiền tố khoá, số khoá bị đẩy (<code>evicted_keys</code>) tăng bất thường và độ trễ <code>p99</code> lệnh Redis. (Ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-3-cdn">Bài 9.3</a> ta đẩy lưu lượng công khai xa hơn nữa ra biên Cloudflare CDN, còn <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-4-do-cache">Bài 9.4</a> đi sâu vào đo cache nguội vs ấm bằng k6 và phát hiện lỗi &quot;cache che mất truy vấn chậm&quot;.)</li>
</ol>

<h3>7. Phỏng vấn viên sẽ hỏi</h3>

<ol>
  <li><strong>(Thực tập sinh / Fresher) &quot;Giải thích khuôn cache-aside trong 30 giây, và vì sao cần thêm jitter vào TTL?&quot;</strong><br>
    <em>Trả lời mẫu:</em> Với cache-aside, ứng dụng đọc Redis trước; trúng (HIT) thì trả ngay, trượt (MISS) thì truy vấn PostgreSQL, ghi kết quả vào Redis kèm TTL rồi trả người dùng. Thêm 10&ndash;20% jitter (rắc nhiễu ngẫu nhiên) vào TTL giúp giãn thời điểm hết hạn để hàng trăm khoá được nạp cùng lúc không cùng hết hạn trong một giây rồi đánh sập CSDL (trong lab, jitter hạ đỉnh truy vấn mỗi 100 ms xuống 4,9 lần).<br>
    <em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Jitter có chặn được stampede cho <em>một</em> khoá siêu nóng như trang chủ không?&quot; &rarr; Không! Một khoá duy nhất vẫn chỉ có đúng một mốc hết hạn; muốn bảo vệ khoá nóng đơn lẻ phải dùng khoá đơn luồng (singleflight) hoặc phục vụ bản hơi cũ trong lúc làm mới nền (SWR).<br>
    <em>Lỗi hay gặp:</em> Tưởng rắc nhiễu chữa được mọi loại stampede, hoặc quên đặt TTL làm Redis đầy RAM không giải phóng được.</li>

  <li><strong>(Junior / 1&ndash;2 năm) &quot;Nhóm mình gắn Redis cho một API, tỉ lệ trúng đạt 90%, p50 giảm 15 lần, nhưng p95 gần như không đổi. Vì sao?&quot;</strong><br>
    <em>Trả lời mẫu:</em> Có hai nguyên nhân chính: (1) <strong>Toán học phân vị (ngưỡng gãy tỉ lệ trúng)</strong> — khi 10% request vẫn trượt Redis xuống PostgreSQL thì phân vị thứ 95 (nhóm 5% chậm nhất) vẫn nằm <em>hoàn toàn</em> trong nhóm trượt CSDL! Muốn <code>p95</code> rơi vào vùng trúng cache thì tỉ lệ trúng phải vượt 95% (hoặc dùng SWR che lượt trượt); (2) <strong>Định luật Amdahl</strong> — một chặng khác trên cùng endpoint (câu SQL cá nhân chưa có chỉ mục hoặc gọi API ngoài) chưa được tối ưu nên đang chặn trần tốc độ. Ngoài ra cần kiểm tra vòng lặp <code>GET</code> nối tiếp hay blob JSON quá lớn chặn event loop.<br>
    <em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Vậy cache 90% đó có vô ích không?&quot; &rarr; Không vô ích! Nó đã gỡ 90% gánh đọc khỏi PostgreSQL, ngăn CSDL bão hoà và giúp chính lượt trượt cũng bớt chậm — nhưng không thể chỉ nhìn <code>p50</code> hay trung bình để kết luận <code>p95</code> đã đạt SLO.<br>
    <em>Lỗi hay gặp:</em> Đổ ngay cho mạng Redis chậm mà quên tính tỉ lệ trượt so với ngưỡng phân vị hoặc không bóc thời gian từng chặng.</li>

  <li><strong>(Mid / 2&ndash;3 năm) &quot;API chạy 4 container Node.js sau nginx. Khi một khoá nóng hết hạn, pool PostgreSQL nổ lỗi timeout. Dùng <code>Map&lt;key, Promise&gt;</code> trong bộ nhớ Node đã đủ chống stampede chưa?&quot;</strong><br>
    <em>Trả lời mẫu:</em> <code>Map</code> cục bộ là lớp chặn đầu tiên rất tốt vì nó gom N lượt trượt trong cùng một container về 1, rút 60 lượt trượt xuống còn 4 trên 4 container. Nhưng nếu 4 truy vấn nặng song song vẫn quá sức CSDL (hoặc khi mở rộng lên 20 pod), ta phải bọc thêm lớp khoá phân tán Redis (<code>SET lock:key token NX PX</code> + Lua kiểm-rồi-xoá + chờ rắc nhiễu có giới hạn số lần) bên trên <code>Map</code> cục bộ để xuyên cả cụm chỉ còn <strong>1</strong> container truy vấn PostgreSQL — hoặc dùng Redis SWR (<code>staleAt</code> + làm mới nền) để kéo phẳng luôn <code>p99</code>.<br>
    <em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Sao không nhả khoá bằng lệnh <code>redis.del(lockKey)</code> cho gọn?&quot; &rarr; Vì nếu Worker A chạy chậm quá TTL khoá, khoá tự hết hạn và sang tay Worker B; lúc A xong mà gọi <code>DEL</code> trơn thì xoá nhầm khoá của B! Phải đối chiếu <code>token</code> ngẫu nhiên nguyên tử bằng Lua.<br>
    <em>Lỗi hay gặp:</em> Dùng khoá Redis mà bỏ <code>Map</code> cục bộ (khiến hàng trăm request trong 1 container cùng polling Redis) hoặc lặp chờ vô hạn làm treo server khi worker giữ khoá bị chết.</li>

  <li><strong>(Senior / 3+ năm / SRE) &quot;Vì sao khi ghi xong vào CSDL người ta thường <code>DEL</code> khoá Redis thay vì <code>SET</code> giá trị mới, và vẫn còn lỗi đua tinh vi nào sót lại?&quot;</strong><br>
    <em>Trả lời mẫu:</em> Gọi <code>SET</code> khi nhiều luồng ghi song song dễ dính lỗi đua ghi-ghi (Writer 1 commit trước, Writer 2 commit sau, nhưng <code>SET</code> của Writer 1 đến Redis muộn hơn nên ghi đè ngược bản mới), đồng thời tốn RAM lưu những khoá ít ai đọc. <code>DEL</code> sau khi commit DB gọn và an toàn hơn, <em>nhưng</em> vẫn còn lỗi đua đọc-ghi: Reader A trượt cache, đọc bản cũ v1 từ DB rồi khựng lại; Writer B commit v2 và <code>DEL</code> Redis; sau đó Reader A tỉnh dậy ghi đè v1 cũ lên Redis và ghim sai tới hết TTL! Cách giảm rủi ro: giữ TTL ngắn, dùng Lua kiểm số phiên bản tăng dần khi ghi cache (đối chiếu khoá <code>ver:</code> riêng có TTL dài hơn nếu vẫn giữ <code>DEL</code>, hoặc ghi thẳng <code>v2</code>/tombstone phiên bản vào khoá dữ liệu), hoặc bỏ qua cache ở đường nghiệp vụ đòi nhất quán mạnh.<br>
    <em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Nếu PostgreSQL commit thành công mà lệnh <code>DEL</code> sang Redis bị lỗi mạng thì sao?&quot; &rarr; Hoặc chấp nhận độ trễ tối đa bằng TTL ngắn, hoặc đẩy sự kiện xoá cache qua transactional outbox / hàng đợi việc nền có thử lại (sẽ học kỹ ở <a href="/courses/background-jobs">Queues &amp; Background Jobs</a>).<br>
    <em>Lỗi hay gặp:</em> Đinh ninh rằng &quot;UPDATE DB xong rồi <code>DEL</code> Redis&quot; bảo đảm nhất quán 100% tuyệt đối dưới tải đồng thời.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li><strong>Kiểm chứng stampede 3 container và nâng lên 6 container:</strong> Chạy <code>node chay/perf-9-2-neu-da-hoc-redis/01-stampede-singleflight-duoi-tai.mjs</code> rồi ghi lại <code>DB sql</code>, <code>PoolQ</code> và <code>p99</code> của cả 4 hàng. Sau đó mở <code>01-stampede-singleflight-duoi-tai.mjs</code>, đổi <code>INSTANCES = 3</code> thành <code>INSTANCES = 6</code> và chạy lại. Quan sát Hàng 2 (<code>Local Singleflight</code>) tăng gấp đôi số truy vấn CSDL (từ ~9 lên ~18), trong khi Hàng 3 (<code>Local + Redis SET NX PX + Lua</code>) và Hàng 4 (<code>Redis SWR</code>) vẫn đứng im ở đúng <strong>3</strong>!</li>
  <li><strong>Kích hoạt lỗi 503 cạn pool thật khi stampede:</strong> Tạm hạ <code>poolTimeoutMs: 1200</code> xuống <code>poolTimeoutMs: 120</code> trong <code>01-stampede-singleflight-duoi-tai.mjs</code> rồi chạy lại. Xem Hàng 1 (<code>naive</code>) bắt đầu nổ lỗi <code>503</code> thật trong khi Hàng 3 và Hàng 4 vẫn giữ <code>0</code> lỗi — xong nhớ trả lại <code>INSTANCES = 3</code> và <code>poolTimeoutMs: 1200</code>.</li>
  <li><strong>Tự tay kiểm chứng ngưỡng gãy 95% tỉ lệ trúng:</strong> Chạy <code>node chay/perf-9-2-neu-da-hoc-redis/03-tac-dong-cache-len-p95-toan-duong-di.mjs</code>. Sau đó thêm hai mốc <code>94% HIT</code> và <code>96% HIT</code> vào mảng <code>hitScenarios</code> trong <code>03-tac-dong-cache-len-p95-toan-duong-di.mjs</code> rồi chạy lại để tận mắt thấy <code>p95</code> rơi thẳng đứng ngay khoảnh khắc tỉ lệ trúng vượt qua 95%!</li>
  <li><strong>Viết Bản đặc tả Cache 5 dòng cho một endpoint trong dự án LabFlow / đồ án nhóm của bạn:</strong> Chọn endpoint đọc nóng nhất, ghi rõ mẫu tên khoá, TTL + % jitter, điều kiện invalidation, lựa chọn singleflight/SWR và tỉ lệ trúng mục tiêu (&gt; 95% nếu kỳ vọng hạ <code>p95</code>).</li>
</ol>
<p><strong>Đạt khi:</strong> Bạn có kết quả terminal chứng minh (a) đổi <code>INSTANCES = 6</code> làm Local Singleflight tăng lên ~18 truy vấn CSDL còn Distributed Singleflight và SWR vẫn là <code>3</code>, (b) hạ <code>poolTimeoutMs</code> làm naive cache-aside xuất hiện lỗi <code>503 &gt; 0</code> còn SWR vẫn <code>0</code>, và (c) mốc <code>94% HIT</code> giữ <code>p95</code> quanh mức trượt CSDL còn <code>96% HIT</code> kéo <code>p95</code> rơi xuống ~3 ms.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Cache-aside (nạp lười qua ứng dụng)</span><span class="v">Ứng dụng tự hỏi Redis trước; trượt thì đọc CSDL rồi ghi lại vào Redis kèm TTL — đơn giản nhưng không tự chống được trượt đồng thời.</span></div>
<div class="kv"><span class="k">Cache Stampede (giẫm đạp bộ đệm)</span><span class="v">Hàng loạt request trượt cùng lúc khi khoá nóng hết hạn hoặc bộ đệm nguội, đánh sập hàng đợi connection pool của CSDL.</span></div>
<div class="kv"><span class="k">Singleflight (khoá đơn luồng / gom request trùng)</span><span class="v">Gom N lượt trượt trùng trên cùng một khoá thành đúng 1 truy vấn CSDL; nên xếp hai lớp <code>Map</code> cục bộ + Redis <code>SET NX PX</code> + Lua khi có nhiều container.</span></div>
<div class="kv"><span class="k">Redis SWR (phục vụ bản hơi cũ trong lúc làm mới nền)</span><span class="v">Lưu mốc <code>staleAt</code> logic bên trong TTL vật lý dài hơn để trả khách tức thì còn một luồng nền âm thầm nạp lại CSDL.</span></div>
<div class="kv"><span class="k">TTL Jitter (rắc nhiễu thời gian sống)</span><span class="v">Cộng thêm độ ngẫu nhiên nhỏ (10&ndash;20%) vào TTL để trải đều thời điểm hết hạn hàng loạt; không tự chống được stampede trên một khoá nóng đơn lẻ.</span></div>
<div class="kv"><span class="k">Invalidation Race Condition (lỗi đua vô hiệu hoá)</span><span class="v">Người đọc bị chậm ghi đè bản cũ v1 vào Redis sau khi người ghi đã commit v2 và <code>DEL</code> cache; chặn bằng TTL ngắn hoặc Lua kiểm phiên bản tăng dần.</span></div>
<div class="kv"><span class="k">Hit-Ratio Cliff (ngưỡng gãy tỉ lệ trúng lên p95/p99)</span><span class="v">Quy luật phân vị: <code>p95</code> vẫn nằm ở độ trễ trượt CSDL cho tới khi tỉ lệ trúng vượt 95% (và vượt 99% cho <code>p99</code>) nếu không che lượt trượt ở nền.</span></div>
<div class="kv"><span class="k">Cache Penetration (xuyên thủng bộ đệm)</span><span class="v">Request liên tục hỏi các ID không tồn tại nên luôn trượt Redis đâm thẳng xuống CSDL; phòng bằng allowlist đầu vào, đệm dấu hiệu rỗng TTL ngắn và rate limit.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Cache-aside không khoá giấu cú stampede sau con số <code>p50</code>:</strong> Với 60 client đồng thời qua 3 mốc hết hạn, <code>p50</code> vẫn đẹp ở <code>3,04 ms</code> trong khi 120 truy vấn SQL thừa làm <code>54</code> request xếp hàng chờ pool PostgreSQL và đẩy <code>p99</code> lên <code>216,93 ms</code>.</li>
  <li><strong>Xếp hai lớp <code>Map</code> cục bộ + Redis <code>SET NX PX</code> + Lua (hoặc SWR):</strong> Riêng <code>Map</code> cục bộ vẫn để lọt <em>K</em> truy vấn trên <em>K</em> container (<code>9</code> truy vấn cho 3 container); thêm khoá phân tán Redis kéo về đúng <code>3</code> truy vấn, còn Redis SWR hạ <code>p99</code> <strong>56,6&times;</strong> xuống <code>3,84 ms</code>.</li>
  <li><strong>Cẩn thận khi invalidation trên dữ liệu ghi nhiều:</strong> Chỉ 5&ndash;35% lượt ghi kèm <code>DEL</code> đã đánh tụt tỉ lệ trúng và đẩy <code>Read p95</code> tăng 5,8&ndash;11,7&times;; người đọc chậm đua với người ghi còn có thể ghim dữ liệu cũ nếu thiếu TTL ngắn hoặc Lua kiểm phiên bản (đối chiếu khoá <code>ver:</code> riêng khi giữ <code>DEL</code>, hoặc ghi thẳng bản mới/tombstone thay cho <code>DEL</code>).</li>
  <li><strong>Luôn rắc nhiễu TTL cho đợt nạp hàng loạt — và cấm tuyệt <code>KEYS *</code>:</strong> Jitter hạ đỉnh truy vấn CSDL mỗi 100 ms giảm <strong>4,9&times;</strong> (<code>176 &rarr; 36</code>), còn <code>KEYS *</code> làm đứng hình luồng đơn của Redis.</li>
  <li><strong>Nhớ ngưỡng gãy tỉ lệ trúng và định luật Amdahl:</strong> Mức <code>92% HIT</code> hạ <code>p50</code> 16,5&times; nhưng vẫn giữ nguyên <code>p95</code> ở <code>23,11 ms</code>; <code>p95</code> chỉ rơi xuống <code>2,96 ms</code> sau khi vượt mốc <strong>95% HIT</strong> — và chỉ khi các chặng chưa cache trên cùng đường đi cũng đã nhanh.</li>
  <li><strong>Đừng để Redis tự biến thành nút thắt:</strong> Thay vòng lặp <code>GET</code> nối tiếp bằng <code>MGET</code>/pipeline (nhanh hơn 2,2&times; ngay trên loopback, càng chênh lớn qua mạng LAN), tránh nhét blob JSON 400 KB+ làm khựng event loop Node, và luôn giới hạn Redis bằng <code>--maxmemory</code> + <code>allkeys-lru</code> trên VPS dùng chung.</li>
</ul>

<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức của Redis</span><span class="lc-sub">Tra cứu cú pháp chuẩn cho SET NX PX, MGET, pipeline, script Lua và các chính sách đẩy khoá maxmemory.</span></span>
</a>
<a class="link-card" href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">Discord Engineering: How Discord Stores Trillions of Messages (2023)</span><span class="lc-sub">Bài học thật về gom request trùng (singleflight) trong dịch vụ Rust chặn bão truy vấn kênh nóng và hạ p99 đọc xuống 15 ms.</span></span>
</a>
<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Grafana k6</span><span class="lc-sub">Hướng dẫn executor constant-arrival-rate (mô hình mở) và đặt ngưỡng p(95)/p(99) để đo cú rơi hết hạn cache trên staging.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức PostgreSQL</span><span class="lc-sub">Luôn tối ưu câu SQL và chỉ mục gốc để 2&ndash;8% lượt trượt cache vẫn trả về nhanh và không làm nghẽn pool.</span></span>
</a>
</div>
`,
    },
    {
      title: "9.3 — CDN caching with Cloudflare: cache rules, hit ratio, tiered cache|||9.3 — Cache CDN với Cloudflare: cache rules, tỉ lệ trúng, tiered cache",
      slug: "perf-9-3-cdn",
      type: "LESSON",
      isFreePreview: true,
      description: "Đo và tối ưu tầng cache CDN với Cloudflare: bật Cache Rules và Edge TTL cho HTML/JSON công khai, đọc đủ 7 trạng thái cf-cache-status bằng curl -sI thật, bắt lỗi nginx nuốt Cache-Control của Next.js và bẫy Set-Cookie qua đường đi 3 chặng, và đo tác động của Tiered Cache lên tỉ lệ trúng và tải về VPS gốc.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 9 &middot; Lesson 9.3 &middot; Caching and CDN</span>
<h2>Cloudflare does not cache HTML or JSON by default &mdash; and nginx can silently erase your headers unless you verify with <code>curl -I</code></h2>
<p class="lead">In <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-1-tang-cache">Lesson 9.1</a> you proved that a CDN edge 3 ms away beats an origin Redis hit 20 ms away, and in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-2-neu-da-hoc-redis">Lesson 9.2</a> you hardened Redis against cache stampedes. Yet many teams turn on Cloudflare&#39;s orange cloud, write <code>Cache-Control</code> in Next.js or Express, and assume the CDN is shielding their VPS &mdash; while <strong>100% of their HTML, API, or large static assets are still slamming origin!</strong> In this lesson you will master Cloudflare <strong>Cache Rules</strong> and <strong>Edge TTL</strong>, inspect all seven <code>cf-cache-status</code> values with real <code>curl -sI</code> calls, watch a single Cache Rule jump throughput <strong>24.4&times;</strong> and recover a cache key shattered by <code>?fbclid=</code> (Demo 1); trace a 3-hop chain (<code>Cloudflare &rarr; nginx &rarr; Next.js</code>) to catch the exact real-world <code>cuongthai.com</code> bug where <strong>nginx swallowed Next.js&#39;s <code>Cache-Control</code></strong> plus the hidden <code>Set-Cookie</code> trap, cutting VPS egress <strong>1,499&times;</strong> (Demo 2); and measure how <strong>Tiered Cache</strong> reduces origin hits <strong>12.0&times;</strong> and cuts <code>p95</code> <strong>5.4&times;</strong> across 12 global POPs &mdash; plus when Tiered Cache actually adds latency (Demo 3).</p>

<h3>1. Cloudflare Cache Rules, Edge TTL and reading <code>cf-cache-status</code> with real <code>curl -sI</code> (Demo 1)</h3>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-8-1-cdn">Networking 8.1 &mdash; How a CDN works: edge, origin and POP</a>, <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-8-2-cache-dung">Networking 8.2 &mdash; Cache keys, TTL and purging</a>, and <a href="/courses/deploy-vps/learn?lessonSlug=deploy-12-4-cdn-tep-tinh">Deploy VPS 12.4 &mdash; CDN and static files</a>: you already know what an edge POP (Point of Presence) is, why static files use content-hashed names with <code>immutable</code>, and how basic <code>Cache-Control</code> directives work. Here we do <strong>not</strong> repeat those fundamentals &mdash; we focus on <strong>performance under load with Cloudflare</strong>: why default Cloudflare leaves HTML/JSON at <code>DYNAMIC</code>, how Cache Rules + Edge TTL + Cache Key normalization multiply RPS, and how to read every <code>cf-cache-status</code> value by measurement.</p></div>

<p><strong>Need a quick mental model before measuring?</strong> Picture our <strong>lunchtime pho shop</strong> again. Suppose you set up neighborhood kiosks (Cloudflare POPs) across the city. By default, Cloudflare tells every kiosk: <em>&quot;Only stock pre-packaged bottled drinks and printed flyers (static file extensions like <code>.css</code>, <code>.js</code>, <code>.png</code>, <code>.webp</code>, <code>.woff2</code>). For hot bowls of pho or custom menu sheets (HTML pages, JSON APIs without a static file extension), do NOT store anything &mdash; walk every single order all the way back to the main VPS kitchen!&quot;</em></p>

<p>That conservative default exists for safety: if Cloudflare cached HTML and JSON by default, millions of sites with logged-in pages would accidentally leak user profiles across visitors. The consequence for performance is huge: <strong>even if your Express or Next.js backend returns <code>Cache-Control: public, max-age=30, s-maxage=60</code> on <code>/courses/perf-9-3</code> or <code>/api/public/rooms</code>, Cloudflare ignores it and returns <code>cf-cache-status: DYNAMIC</code> until you add a Cache Rule!</strong></p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1 &middot; Match</span><span class="lz-t">Default extension OR Cache Rule</span><span class="lz-d">Cloudflare checks whether the URL matches a default static extension or an explicit <strong>Cache Rule</strong> (<code>Eligible for cache</code> vs <code>Bypass cache</code>). No match on HTML/JSON &rarr; immediate <code>DYNAMIC</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 2 &middot; Cache Key</span><span class="lz-t">Normalize URL &amp; Query String</span><span class="lz-d">Builds the lookup key (scheme + host + path + query string). Marketing noise like <code>?fbclid=...</code> or <code>?utm_source=...</code> fragments the key into 0% hits unless stripped!</span></div>
<div class="lz-step"><span class="lz-k">Step 3 &middot; Edge TTL</span><span class="lz-t">Respect Origin vs Override</span><span class="lz-d">Decides how long the POP keeps the object: <em>Use cache-control header if present</em> (safest), <em>Ignore cache-control and use this TTL</em> (dangerous if applied broadly), or status-code TTLs.</span></div>
<div class="lz-step"><span class="lz-k">Step 4 &middot; Safety Gate</span><span class="lz-t">Origin <code>no-store</code> / <code>Set-Cookie</code></span><span class="lz-d">Even when a rule says <code>Eligible</code>, if origin returns <code>private</code>, <code>no-store</code>, <code>no-cache</code>, or <code>Set-Cookie</code>, Cloudflare refuses to store it &rarr; <code>cf-cache-status: BYPASS</code>.</span></div>
</div>

<p>Every response passing through Cloudflare carries the diagnostic header <strong><code>cf-cache-status</code></strong>. You must be able to read its seven core values on sight without guessing:</p>

<table>
<thead>
<tr><th><code>cf-cache-status</code></th><th>What happened at the Cloudflare POP</th><th>Hit origin VPS?</th><th>Performance &amp; debugging meaning</th></tr>
</thead>
<tbody>
<tr>
  <td><strong><code>HIT</code></strong></td>
  <td>Served fresh directly from the POP&#39;s cache.</td>
  <td><strong>No (0%)</strong></td>
  <td>Best case. Check <code>age</code> header to see how many seconds it has been cached.</td>
</tr>
<tr>
  <td><strong><code>MISS</code></strong></td>
  <td>Eligible for caching, not yet in this POP &rarr; fetched from origin and stored.</td>
  <td>Yes (1st time)</td>
  <td>Normal on the first visit per POP (or right after deploy/purge). Request #2 to the same POP should turn into <code>HIT</code>.</td>
</tr>
<tr>
  <td><strong><code>DYNAMIC</code></strong></td>
  <td>Not eligible for caching under default rules and no Cache Rule made it eligible.</td>
  <td><strong>Yes (100%)</strong></td>
  <td>Expected for dynamic HTML/APIs <em>unless</em> you intended to cache them &mdash; in which case you forgot a Cache Rule!</td>
</tr>
<tr>
  <td><strong><code>BYPASS</code></strong></td>
  <td>Explicitly bypassed by a Cache Rule, OR origin sent <code>private</code> / <code>no-store</code> / <code>no-cache</code> / <code>Set-Cookie</code>.</td>
  <td><strong>Yes (100%)</strong></td>
  <td>Mandatory for <code>/api/me/*</code>. If you see <code>BYPASS</code> on a public asset, check <code>Cache-Control</code> and <code>Set-Cookie</code>!</td>
</tr>
<tr>
  <td><strong><code>REVALIDATED</code></strong></td>
  <td>Edge TTL expired, POP asked origin with <code>If-None-Match</code> / <code>If-Modified-Since</code>, origin replied <code>304 Not Modified</code>.</td>
  <td>Yes (lightweight 304)</td>
  <td>Saves origin body bandwidth, but still pays 1 origin RTT.</td>
</tr>
<tr>
  <td><strong><code>EXPIRED</code></strong></td>
  <td>Edge TTL expired, POP asked origin, origin returned a brand-new <code>200 OK</code> body.</td>
  <td>Yes (full fetch)</td>
  <td>Normal periodic refresh when content changed or no validator matched.</td>
</tr>
<tr>
  <td><strong><code>UPDATING</code></strong></td>
  <td>Expired inside a <code>stale-while-revalidate</code> window: POP served the stale copy instantly while refreshing in background.</td>
  <td>Async background only</td>
  <td>Keeps user-facing <code>p99</code> flat (~1 ms) right across TTL expiry boundaries!</td>
</tr>
</tbody>
</table>

<p>Let us observe <strong>all seven <code>cf-cache-status</code> states</strong> using real <strong><code>curl -sI</code></strong> commands, and then load-test <code>/api/public/rooms</code> before and after enabling a Cache Rule &mdash; plus what happens when a viral Facebook post appends random <code>?fbclid=click_123</code> query parameters to every link! Demo 1 runs a local LabFlow origin (<code>127.0.0.1:19731</code>) behind a Cloudflare Edge simulator (<code>127.0.0.1:19732</code>) that implements default static-extension caching, Cache Rules, query-string normalization, ETag revalidation, and <code>stale-while-revalidate</code>.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-9-3-cdn/01-cache-rules-va-cf-cache-status.mjs (Cache Rule &amp; Cache Key excerpt)</span>
const STATIC_EXT_RE = /&#92;.(css|js|png|jpg|jpeg|webp|svg|ico|woff2|pdf)$/i;

function buildCacheKey(reqUrl) {
  const u = new URL(reqUrl, &#96;http://127.0.0.1:&#36;{EDGE_PORT}&#96;);
  if (state.cacheRuleMode === &#39;rules_ignore_utm&#39;) {
    for (const key of [...u.searchParams.keys()]) {
      if (key.startsWith(&#39;utm_&#39;) || key === &#39;fbclid&#39; || key === &#39;gclid&#39;) {
        u.searchParams.delete(key);
      }
    }
  }
  return u.pathname + (u.search ? u.search : &#39;&#39;);
}

function evaluateCacheRule(pathname) {
  if (state.cacheRuleMode === &#39;default&#39;) {
    if (STATIC_EXT_RE.test(pathname)) return { eligible: true, action: &#39;default_static&#39; };
    return { eligible: false, action: &#39;dynamic_default&#39; };
  }
  if (pathname.startsWith(&#39;/api/me/&#39;)) return { eligible: false, action: &#39;rule_bypass&#39; };
  if (pathname.startsWith(&#39;/courses/&#39;) || pathname.startsWith(&#39;/api/public/&#39;) || STATIC_EXT_RE.test(pathname)) {
    return { eligible: true, action: &#39;rule_eligible&#39; };
  }
  return { eligible: false, action: &#39;dynamic_default&#39; };
}</code></pre>

<p>Run Demo 1 locally (~8 seconds):</p>
<pre><code class="language-bash">node chay/perf-9-3-cdn/01-cache-rules-va-cf-cache-status.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, one run &mdash; numbers on your machine will differ; load test in Part B uses a <strong>closed model</strong> with 16 concurrent clients for 1,200 ms):</p>

<div class="out">=== DEMO 1: CLOUDFLARE CACHE RULES, CF-CACHE-STATUS (CURL -I THAT) &amp; TY LE TRUNG ===
Env: darwin arm64 | Node v26.8.1 | curl -sI tren 127.0.0.1:19732

--- PHAN A: DOC CF-CACHE-STATUS BANG CURL -sI THAT ---
[1. MAC DINH - CHUA CO CACHE RULE]
curl -sI /static/lab-map.css (lan 1) =&gt; HTTP/1.1 200 OK | cache-control: public, max-age=3600 | age: 0 | cf-cache-status: MISS
curl -sI /static/lab-map.css (lan 2) =&gt; HTTP/1.1 200 OK | cache-control: public, max-age=3600 | age: 0 | cf-cache-status: HIT
curl -sI /courses/perf-9-3   (HTML)  =&gt; HTTP/1.1 200 OK | cache-control: public, max-age=60, s-maxage=300 | cf-cache-status: DYNAMIC
curl -sI /api/public/rooms   (JSON)  =&gt; HTTP/1.1 200 OK | cache-control: public, max-age=30, s-maxage=60 | cf-cache-status: DYNAMIC

[2. BAT CACHE RULES: Eligible cho /courses/* &amp; /api/public/*; Bypass cho /api/me/*]
curl -sI /courses/perf-9-3   (lan 1) =&gt; HTTP/1.1 200 OK | cache-control: public, max-age=60, s-maxage=300 | age: 0 | cf-cache-status: MISS
curl -sI /courses/perf-9-3   (lan 2) =&gt; HTTP/1.1 200 OK | cache-control: public, max-age=60, s-maxage=300 | age: 0 | cf-cache-status: HIT
curl -sI /api/public/rooms   (lan 1) =&gt; HTTP/1.1 200 OK | cache-control: public, max-age=30, s-maxage=60 | age: 0 | cf-cache-status: MISS
curl -sI /api/public/rooms   (lan 2) =&gt; HTTP/1.1 200 OK | cache-control: public, max-age=30, s-maxage=60 | age: 0 | cf-cache-status: HIT
curl -sI /api/me/bookings    (rieng) =&gt; HTTP/1.1 200 OK | cache-control: private, no-store | cf-cache-status: BYPASS

[3. VONG DOI HET HAN: REVALIDATED (304), EXPIRED (200 moi), UPDATING (SWR)]
curl -sI /api/public/schedule (lan 1)        =&gt; HTTP/1.1 200 OK | cache-control: public, max-age=1, s-maxage=1 | etag: "sched-v1" | age: 0 | cf-cache-status: MISS
curl -sI /api/public/schedule (sau 1.1s, =v1)=&gt; HTTP/1.1 200 OK | cache-control: public, max-age=1, s-maxage=1 | etag: "sched-v1" | age: 0 | cf-cache-status: REVALIDATED
curl -sI /api/public/schedule (sau 1.1s, v2) =&gt; HTTP/1.1 200 OK | cache-control: public, max-age=1, s-maxage=1 | etag: "sched-v2" | age: 0 | cf-cache-status: EXPIRED
curl -sI /api/public/feed-swr (lan 1)        =&gt; HTTP/1.1 200 OK | cache-control: public, max-age=1, s-maxage=1, stale-while-revalidate=5 | age: 0 | cf-cache-status: MISS
curl -sI /api/public/feed-swr (sau 1.1s, SWR)=&gt; HTTP/1.1 200 OK | cache-control: public, max-age=1, s-maxage=1, stale-while-revalidate=5 | age: 1 | cf-cache-status: UPDATING
curl -sI /api/public/feed-swr (sau refresh)  =&gt; HTTP/1.1 200 OK | cache-control: public, max-age=1, s-maxage=1, stale-while-revalidate=5 | age: 0 | cf-cache-status: HIT

--- PHAN B: DO TAI DUOI 16 CLIENT DONG THOI (MO HINH DONG, 1200ms, ORIGIN=15ms) ---
Kich ban (/api/public/rooms)             |      RPS |  p50 ms |  p95 ms | Origin hit | Hit Ratio
-----------------------------------------+----------+---------+---------+------------+----------
1. Mac dinh Cloudflare (DYNAMIC)         |    874.2 |   18.07 |   19.86 |       1056 |      0.0%
2. Bat Cache Rule (Eligible + TTL)       |  21300.3 |    0.69 |    1.03 |          1 |    100.0%
3. Dinh ?fbclid=random (vo Cache Key)    |    910.9 |   17.63 |   18.58 |       1105 |      0.0%
4. Cache Rule loc bo fbclid/utm_*        |  20675.0 |    0.71 |    1.03 |          1 |    100.0%

=&gt; Bat Cache Rule: RPS tang 24.4x, p95 giam 19.2x, Origin hit giam 1056 -&gt; 1!
=&gt; Loc bo ?fbclid= khoi Cache Key: Hit Ratio phuc hoi 0.0% -&gt; 100.0%, Origin hit giam 1105 -&gt; 1!</div>

<p>Three measurements in Demo 1 deserve to be burned into memory:</p>
<ol>
  <li><strong><code>Cache-Control: public, s-maxage=300</code> alone is NOT enough for HTML or JSON on Cloudflare:</strong> Look at Part A <code>[1]</code>. Both <code>/courses/perf-9-3</code> and <code>/api/public/rooms</code> sent textbook-perfect public headers, yet Cloudflare answered <strong><code>cf-cache-status: DYNAMIC</code></strong> on every request. In Part B Row 1 vs Row 2, enabling ONE Cache Rule jumped throughput <strong>24.4&times;</strong> (<code>874.2 &rarr; 21,300.3 RPS</code>), slashed <code>p95</code> <strong>19.2&times;</strong> (<code>19.86 &rarr; 1.03 ms</code>), and cut origin hits from <strong><code>1,056</code> down to <code>1</code></strong>!</li>
  <li><strong>Every expiry transition is visible in <code>curl -sI</code>:</strong> Look at Part A <code>[3]</code>: after 1.1 s when content did not change, <code>ETag: &quot;sched-v1&quot;</code> produced <code>REVALIDATED</code>; when content changed to <code>v2</code>, it produced <code>EXPIRED</code>; and with <code>stale-while-revalidate=5</code>, it produced <code>UPDATING</code> (instant stale reply + background refresh) followed 50 ms later by fresh <code>HIT</code>.</li>
  <li><strong>One viral social share can silently destroy your Cache Rule:</strong> Look at Row 3 vs Row 4. When students share a course link on Facebook or Zalo, Facebook appends a unique <code>?fbclid=IwAR...</code> to every click. Because Cloudflare&#39;s default Cache Key includes the full query string, <strong>hit ratio crashed from <code>100.0%</code> straight to <code>0.0%</code></strong> and origin hits jumped from <code>1</code> back to <strong><code>1,105</code></strong>! Stripping marketing parameters (<code>utm_*</code>, <code>fbclid</code>, <code>gclid</code>) via Cache Key / Transform Rules restored <strong><code>100.0%</code> hit ratio</strong> and dropped origin hits back to <strong><code>1</code></strong> (<code>20,675.0 RPS</code>).</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Trap &mdash; turning on a broad &quot;Cache Everything&quot; rule with &quot;Ignore Origin Cache-Control&quot; on a domain that serves logged-in users.</strong> Never use <em>Override origin</em> globally! Always put explicit <code>Bypass cache</code> rules for <code>/api/me/*</code>, <code>/admin/*</code>, and requests carrying a session cookie (<code>http.cookie contains &quot;session=&quot;</code>) at higher priority, and use <em>Respect origin Cache-Control</em> on public paths so an origin <code>private, no-store</code> header always remains a hard safety net (as you proved in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-1-tang-cache">Lesson 9.1 Demo 3</a>).</p></div>

<h3>2. When <code>nginx</code> swallows Next.js&#39;s <code>Cache-Control</code> (real <code>cuongthai.com</code> lesson) and the <code>Set-Cookie</code> trap (Demo 2)</h3>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/deploy-vps/learn?lessonSlug=deploy-12-4-cdn-tep-tinh">Deploy VPS 12.4 &mdash; CDN and static files</a> and <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-8-3-nginx-nuot-header">Networking 8.3 &mdash; When a proxy overwrites your cache headers</a> (plus <a href="/courses/nginx/learn?lessonSlug=nginx-5-3-ai-quyet-dinh-thoi-han">Nginx 5.3 &mdash; Who decides cache duration</a>): you saw the real 23/08/2026 <code>cuongthai.com</code> story where <code>next.config.js</code> set a 1-week cache for 94 MB of 3D assets under <code>/playground/**</code>, yet <code>nginx</code>&#39;s catch-all <code>location /</code> had <code>proxy_hide_header Cache-Control; add_header Cache-Control &quot;no-store&quot;;</code> &mdash; meaning the rule never worked for a single day. Here we go deeper from a <strong>performance &amp; load-testing</strong> angle: we build the full <strong>3-hop chain</strong> (<code>Cloudflare Edge &rarr; nginx &rarr; Next.js</code>), isolate the culprit hop-by-hop with real <code>curl -sI</code>, uncover the sneaky <strong><code>Set-Cookie</code> bypass trap</strong>, and measure the exact RPS, <code>p95</code>, and VPS egress bandwidth difference before and after fixing <code>nginx</code>.</p></div>

<p>Think of your production stack as a <strong>three-person relay race</strong> handing a sticky note labeled <em>&quot;Keep for 7 days&quot;</em> from the kitchen to the front kiosk. Next.js writes the note cleanly and hands it to <code>nginx</code>. If <code>nginx</code> has a catch-all <code>location /</code> rule that tears off Next.js&#39;s sticky note (<code>proxy_hide_header Cache-Control</code>) and slaps on a red sticker saying <em>&quot;DO NOT STORE&quot;</em> (<code>add_header Cache-Control &quot;no-store&quot;</code>), Cloudflare Edge dutifully obeys the red sticker and replies <code>cf-cache-status: BYPASS</code> to every user on Earth!</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Hop 3 &middot; Next.js Origin (:19733)</span><span class="lz-v">Reads <code>next.config.js</code> &rarr; emits <code>Cache-Control: public, max-age=604800, s-maxage=604800</code>. Reading config or curling <code>:3000</code> looks 100% green!</span></div>
<div class="lz-layer"><span class="lz-k">Hop 2 &middot; nginx Proxy (:19734)</span><span class="lz-v"><strong>Culprit!</strong> Catch-all <code>location /</code> runs <code>proxy_hide_header Cache-Control</code> + <code>add_header Cache-Control &quot;no-store&quot;</code>. <strong>nginx ALWAYS overrides Next.js</strong> because it sits closer to the client.</span></div>
<div class="lz-layer"><span class="lz-k">Hop 1 &middot; Cloudflare Edge (:19735)</span><span class="lz-v">Sees <code>no-store</code> from nginx (or an accidental <code>Set-Cookie</code> from middleware) &rarr; refuses to cache &rarr; returns <code>cf-cache-status: BYPASS</code> &rarr; 100% of 128 KB downloads hit your VPS!</span></div>
</div>

<p>Demo 2 reproduces this exact 3-hop chain on a 128 KB LabFlow 3D model chunk (<code>/models/lab-circuit.bin</code>) and a public leaderboard endpoint (<code>/api/public/leaderboard</code>) where an Express/Next.js middleware accidentally injects <code>Set-Cookie: anon_sid=xyz123</code>. Notice how we inspect <strong>all three hops with real <code>curl -sI</code></strong>, fix nginx, and then run a 16-client closed-model load test before vs after:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-9-3-cdn/02-nginx-nuot-cache-control-curl.mjs (3-hop nginx &amp; Cloudflare Edge logic excerpt)</span>
const nginxProxy = http.createServer(async (req, res) =&gt; {
  const upstream = await proxyFetch(NEXT_PORT, req.url, req.method);
  const outHeaders = { ...upstream.headers };
  delete outHeaders[&#39;transfer-encoding&#39;];

  if (cfg.nginxSwallowsHeader) {
    <span class="tok-comment">// Real bug pattern: nginx location / strips upstream Cache-Control and forces no-store</span>
    delete outHeaders[&#39;cache-control&#39;];
    outHeaders[&#39;cache-control&#39;] = &#39;no-store&#39;;
    outHeaders[&#39;x-proxy-layer&#39;] = &#39;nginx-location-root-buggy&#39;;
  } else {
    <span class="tok-comment">// Fixed: dedicated location /models/ lets Next.js headers pass untouched</span>
    outHeaders[&#39;x-proxy-layer&#39;] = &#39;nginx-location-models-fixed&#39;;
  }
  if (cfg.nginxStripsPublicCookie &amp;&amp; req.url.startsWith(&#39;/api/public/&#39;)) {
    delete outHeaders[&#39;set-cookie&#39;];
  }
  outHeaders[&#39;content-length&#39;] = String(upstream.body.length);
  res.writeHead(upstream.status, outHeaders);
  res.end(req.method === &#39;HEAD&#39; ? undefined : upstream.body);
});</code></pre>

<p>Run Demo 2 locally (~5 seconds):</p>
<pre><code class="language-bash">node chay/perf-9-3-cdn/02-nginx-nuot-cache-control-curl.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, one run &mdash; numbers on your machine will differ):</p>

<div class="out">=== DEMO 2: NGINX NUOT CACHE-CONTROL CUA NEXT.JS &amp; BAY SET-COOKIE — SOI 3 CHANG BANG CURL -sI ===
Env: darwin arm64 | Node v26.8.1 | Asset=128 KB (/models/lab-circuit.bin)

--- PHAN A: DIEU TRA 3 CHANG BANG CURL -sI (KHONG DOC CAU HINH ROI TIN!) ---
[TRANG THAI LOI: nginx location / co proxy_hide_header Cache-Control + no-store]
Chang 3 - Next.js (:19733)    =&gt; HTTP/1.1 200 OK | Cache-Control: public, max-age=604800, s-maxage=604800
Chang 2 - nginx   (:19734)    =&gt; HTTP/1.1 200 OK | cache-control: no-store | x-proxy-layer: nginx-location-root-buggy
Chang 1 - CF Edge (:19735) #1 =&gt; HTTP/1.1 200 OK | cache-control: no-store | x-proxy-layer: nginx-location-root-buggy | cf-cache-status: BYPASS | x-bypass-reason: origin-no-store
Chang 1 - CF Edge (:19735) #2 =&gt; HTTP/1.1 200 OK | cache-control: no-store | x-proxy-layer: nginx-location-root-buggy | cf-cache-status: BYPASS | x-bypass-reason: origin-no-store

[DA SUA NGINX: tach location /models/ cho header Next.js di qua nguyen ven]
Chang 2 - nginx   (:19734)    =&gt; HTTP/1.1 200 OK | cache-control: public, max-age=604800, s-maxage=604800 | x-proxy-layer: nginx-location-models-fixed
Chang 1 - CF Edge (:19735) #1 =&gt; HTTP/1.1 200 OK | cache-control: public, max-age=604800, s-maxage=604800 | x-proxy-layer: nginx-location-models-fixed | age: 0 | cf-cache-status: MISS
Chang 1 - CF Edge (:19735) #2 =&gt; HTTP/1.1 200 OK | cache-control: public, max-age=604800, s-maxage=604800 | x-proxy-layer: nginx-location-models-fixed | age: 0 | cf-cache-status: HIT

[BAY PHU: HEADER CACHE-CONTROL DUNG NHUNG APP VO TINH GUI SET-COOKIE]
Truoc khi go Set-Cookie =&gt; HTTP/1.1 200 OK | cache-control: public, max-age=60, s-maxage=300 | x-proxy-layer: nginx-location-models-fixed | set-cookie: anon_sid=xyz123; Path=/; HttpOnly | cf-cache-status: BYPASS | x-bypass-reason: origin-set-cookie
Sau khi go Set-Cookie #1=&gt; HTTP/1.1 200 OK | cache-control: public, max-age=60, s-maxage=300 | x-proxy-layer: nginx-location-models-fixed | age: 0 | cf-cache-status: MISS
Sau khi go Set-Cookie #2=&gt; HTTP/1.1 200 OK | cache-control: public, max-age=60, s-maxage=300 | x-proxy-layer: nginx-location-models-fixed | age: 0 | cf-cache-status: HIT

--- PHAN B: DO TAI /models/lab-circuit.bin (128 KB, MO HINH DONG 16 CLIENT, 1200ms, ORIGIN=6ms) ---
Trang thai nginx                     |      RPS |  p50 ms |  p95 ms | Origin hit | Origin Egress | Hit Ratio
-------------------------------------+----------+---------+---------+------------+---------------+----------
1. Loi (nginx nuot -&gt; CF BYPASS)     |   1251.0 |   12.38 |   15.97 |       1499 |     187.38 MB |      0.0%
2. Da sua (nginx giu -&gt; CF HIT)      |   9722.4 |    1.50 |    2.59 |          1 |       0.13 MB |    100.0%

=&gt; Sua dung location nginx: RPS tang 7.8x, p95 giam 6.2x, bang thong VPS giam 187.38 MB -&gt; 0.13 MB (1499x)!</div>

<p>Look at the numbers in Part B &mdash; that single misconfigured <code>location /</code> block in nginx was devastating:</p>
<ul>
  <li><strong>Before fixing nginx (<code>CF BYPASS</code>):</strong> Every single request punched straight through Cloudflare to the VPS: <strong><code>1,499</code> origin hits</strong> and <strong><code>187.38 MB</code> of VPS egress in just 1.2 seconds</strong>, capping throughput at <code>1,251.0 RPS</code> and dragging <code>p95</code> to <code>15.97 ms</code>.</li>
  <li><strong>After adding a clean <code>location /models/</code> block (<code>CF HIT</code>):</strong> Throughput jumped <strong>7.8&times;</strong> (<code>9,722.4 RPS</code>), <code>p95</code> dropped <strong>6.2&times;</strong> (<code>2.59 ms</code>), origin hits plunged from <strong><code>1,499 &rarr; 1</code></strong>, and VPS egress shrank from <strong><code>187.38 MB &rarr; 0.13 MB</code> (a 1,499&times; reduction!)</strong>.</li>
  <li><strong>The silent <code>Set-Cookie</code> assassin:</strong> Look at <code>/api/public/leaderboard</code> in Part A. Even when <code>Cache-Control: public, max-age=60, s-maxage=300</code> arrived intact at Cloudflare, a single <code>set-cookie: anon_sid=xyz123</code> emitted by a global Express session/CSRF middleware forced Cloudflare into <code>cf-cache-status: BYPASS</code> (because caching a response containing <code>Set-Cookie</code> would hand one visitor&#39;s cookie to everyone else!). The right fix is removing session middleware from public routes in Express/Next.js &mdash; never silently stripping cookies from authenticated routes!</li>
</ul>

<p>In real production <code>nginx.conf</code>, here is the exact contrast between the buggy catch-all block and the fixed split (<em>illustrative nginx config &mdash; not executed in this lesson because <code>nginx</code> is not installed on the authoring host; the exact 3-hop header-swallowing behavior ran live in Demo 2 above</em>):</p>

<pre><code class="language-text"># /etc/nginx/sites-available/cuongthai.com (illustrative — NOT executed directly here)

# BUGGY PATTERN: swallows Next.js Cache-Control on /models/ or /playground/
location / {
    proxy_pass http://127.0.0.1:3000;
    proxy_hide_header Cache-Control;
    add_header Cache-Control "no-store";
}

# FIXED PATTERN: dedicated prefix locations let Next.js headers pass untouched
location ^~ /_next/static/ {
    proxy_pass http://127.0.0.1:3000;
    # No proxy_hide_header here! Next.js sends public, max-age=31536000, immutable
}

location ^~ /models/ {
    proxy_pass http://127.0.0.1:3000;
    # Preserves Next.js Cache-Control: public, max-age=604800, s-maxage=604800
}</code></pre>

<div class="note-ct"><p><strong>Real <code>cuongthai.com</code> lesson (rule carved in stone):</strong> On our 6 GB VPS running Cloudflare &rarr; nginx &rarr; Docker Compose (Next.js + Express + PostgreSQL + Redis), <strong>nginx always wins over Next.js</strong>. Even worse, on a small VPS, static assets that belong on <strong>Cloudflare R2</strong> (zero egress fee, served behind Cloudflare CDN) should not even cross your VPS nginx &mdash; and any Next.js route that <em>does</em> cross nginx must be verified with <code>curl -sI</code> at the public domain after every nginx change! Also remember another real <code>cuongthai.com</code> rule from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-1-tang-cache">Lesson 9.1</a>: Cloudflare terminates any origin request taking longer than <strong>~100&ndash;125 seconds</strong> with <strong>HTTP 524</strong>, so slow AI/report jobs must stream or run asynchronously instead of holding a CDN connection open.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap &mdash; reading <code>next.config.js</code> or Express code and declaring &quot;CDN caching is enabled!&quot; without running <code>curl -sI</code> against the public domain.</strong> Between your code and the user sit Express middleware (which can inject <code>Set-Cookie</code> or <code>Vary: Cookie</code>), nginx (<code>proxy_hide_header</code> / <code>add_header</code>), and Cloudflare Cache Rules (default <code>DYNAMIC</code> for HTML/JSON). Any single layer can silently nullify your cache header. Never trust config files &mdash; always verify the final headers through the front door!</p></div>

<h3>3. Multi-POP Hit Ratio and Tiered Cache: why 300 POPs multiply origin misses &mdash; and how an Upper-Tier Shield fixes it (Demo 3)</h3>

<p>Here is a subtle trap that surprises even experienced backend developers. You run <code>curl -sI</code> twice from your laptop in Hanoi: Request #1 says <code>MISS</code>, Request #2 says <code>HIT</code>. You celebrate: <em>&quot;Awesome, 100% hit ratio!&quot;</em> Then you launch nationally or globally &mdash; and your VPS PostgreSQL still gets hammered!</p>

<p><strong>Why? Because every Cloudflare POP has its own independent local cache!</strong> Think of 12 pho kiosks scattered from Hanoi, Ho Chi Minh City, Singapore, Tokyo, Frankfurt, to San Jose. When a student in Hanoi opens Lesson 9.3, the Hanoi kiosk runs back to your VPS once (<code>MISS</code>) and caches it. One minute later, a student in Ho Chi Minh City opens the exact same Lesson 9.3: the HCMC kiosk has an <em>empty</em> shelf, so it runs back to your VPS again (<code>MISS</code>)! Multiply that by 12 (or 300+) global POPs and 20 popular pages, and a &quot;flat&quot; CDN generates <strong><code>12 &times; 20 = 240</code> origin hits</strong> even before the cache finishes warming!</p>

<p><strong>Cloudflare Tiered Cache</strong> solves this by inserting a small layer of <strong>Upper-Tier Shield POPs</strong> between all Lower-Tier Edge POPs and your origin VPS:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Flat CDN (Tiered Cache OFF)</div><div class="lz-nsub">12 Lower-Tier POPs miss independently &rarr; all 12 fetch straight from your VPS &rarr; <strong><code>12 &times; N</code> origin hits</strong> for <code>N</code> pages, lower Origin Offload, and tail users pay full origin latency on every POP cold miss.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Tiered Cache ON (Smart / Regional Tiered Cache)</div><div class="lz-nsub">When a Lower-Tier POP (e.g. Tokyo, London, SGN) misses, it asks the designated <strong>Upper-Tier Shield POP</strong> first (only ~3 ms hop on Cloudflare&#39;s backbone). Only if the Upper-Tier ALSO misses does ONE request go to your VPS &rarr; origin hits collapse from <strong><code>12 &times; N</code> down to <code>1 &times; N</code>!</strong></div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Know the Trade-off (100% unique uncacheable URLs)</div><div class="lz-nsub">If a URL is requested <em>only once ever</em> across the entire world (rare search query, unique one-time token), checking the Upper-Tier Shield always misses and adds <strong>+1 extra backbone hop (+3&ndash;5 ms)</strong> for zero offload gain!</div></div></div>
</div>

<p>Also watch the crucial distinction between two metrics that teams often confuse:</p>
<ul>
  <li><strong>Edge Hit Ratio</strong> = <code>Edge HITs / Total Requests</code>: how many requests finished at the closest Lower-Tier POP.</li>
  <li><strong>Origin Offload (Total Cache Hit Ratio)</strong> = <code>(Total Requests &minus; Origin Hits) / Total Requests</code>: how much traffic was <em>shielded from ever touching your VPS</em> (Edge HITs + Upper-Tier Shield HITs). For protecting a single 6 GB VPS, <strong>Origin Offload</strong> is the number that decides whether PostgreSQL survives a traffic spike!</li>
</ul>

<p>Let us measure both the huge win (Part A: 720 requests across 12 POPs for 20 public course pages) and the exact trade-off (Part B: 120 100%-unique cold URLs) in <strong>Demo 3</strong> (<em>note: because Demo 3 runs locally on <code>127.0.0.1</code>, we transparently simulate Origin work+RTT = <code>25 ms</code> and Upper-Tier backbone hop = <code>3 ms</code>; real WAN timings depend on geographic distance between POPs and your VPS</em>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-9-3-cdn/03-tiered-cache-va-hit-ratio.mjs (Upper-Tier Shield &amp; 12-POP routing excerpt)</span>
const POPS = [&#39;HAN&#39;, &#39;SGN&#39;, &#39;SIN&#39;, &#39;NRT&#39;, &#39;HKG&#39;, &#39;SYD&#39;, &#39;FRA&#39;, &#39;LHR&#39;, &#39;AMS&#39;, &#39;IAD&#39;, &#39;SJC&#39;, &#39;LAX&#39;];
const ORIGIN_WORK_MS = 25; <span class="tok-comment">// Simulated VPS origin query + render + RTT</span>
const UPPER_HOP_MS = 3;    <span class="tok-comment">// Simulated Lower-Tier POP -&gt; Upper-Tier Shield backbone hop</span>

<span class="tok-comment">// On a Lower-Tier POP miss: route to UPPER_PORT if Tiered Cache is ON, else directly to ORIGIN_PORT</span>
const upstreamPort = state.tieredEnabled ? UPPER_PORT : ORIGIN_PORT;</code></pre>

<p>Run Demo 3 locally (~4 seconds):</p>
<pre><code class="language-bash">node chay/perf-9-3-cdn/03-tiered-cache-va-hit-ratio.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, one run &mdash; numbers on your machine will differ):</p>

<div class="out">=== DEMO 3: MULTI-POP HIT RATIO &amp; TIERED CACHE (UPPER-TIER SHIELD) ===
Env: darwin arm64 | Node v26.8.1 | 12 POP doc lap | Page=32 KB
Gia lap do tre: Origin=25ms, Upper-Tier hop=3ms | 12 luong dong thoi

--- PHAN A: 720 REQUEST / 20 BAI HOC RAI TREN 12 POP (MO HINH DONG, CONCURRENCY=12) ---
Che do CDN                  | Edge HIT | Upper HIT | Origin Hit | Origin MB | Offload | p50 ms | p95 ms
----------------------------+----------+-----------+------------+-----------+---------+--------+-------
1. Flat CDN (khong Tiered)  |      480 |         0 |        240 |   7.50 MB |   66.7% |   1.08 |  29.74
2. Tiered Cache (1 Shield)  |      480 |       220 |         20 |   0.63 MB |   97.2% |   0.72 |   5.50

=&gt; Tiered Cache giam luot dap vao VPS goc tu 240 xuong 20 (giam 12.0x)!
=&gt; Ty le chan tai khoi VPS (Origin Offload) tang 66.7% -&gt; 97.2%, p95 giam 29.74ms -&gt; 5.50ms (5.4x)!

--- PHAN B: MAT TRAI (120 URL DOC NHAT 100%, KHONG BAO GIO LAP LAI) ---
Flat CDN (khong Tiered)  | Origin Hit=120 | p50=27.46ms | p95=28.99ms
Tiered Cache (1 Shield)  | Origin Hit=120 | p50=31.88ms | p95=33.36ms (+4.41ms hop Upper-Tier)</div>

<p>Read Part A and Part B side by side &mdash; every number adds up cleanly (<code>480 + 220 + 20 = 720</code>):</p>
<ul>
  <li><strong>Part A (Repeatable public pages across 12 POPs):</strong> Notice that Lower-Tier <code>Edge HIT</code> stayed identical at <code>480</code> in both modes &mdash; yet turning on Tiered Cache intercepted <strong><code>220</code></strong> of the <code>240</code> POP misses at the Upper-Tier Shield! Origin hits plunged <strong>12.0&times;</strong> (<code>240 &rarr; 20</code>), origin egress fell <strong>12.0&times;</strong> (<code>7.50 MB &rarr; 0.63 MB</code>), <strong>Origin Offload jumped from <code>66.7% &rarr; 97.2%</code></strong>, and because only <code>20 / 720 = 2.8%</code> (below <code>5%</code>!) reached origin, <strong><code>p95</code> plummeted 5.4&times; from <code>29.74 ms</code> down to <code>5.50 ms</code>!</strong></li>
  <li><strong>Part B (100%-unique cold URLs):</strong> When no URL ever repeats, Tiered Cache still sends all <code>120</code> requests to origin and pays <strong><code>+4.41 ms</code> extra latency</strong> (<code>p50: 27.46 &rarr; 31.88 ms</code>, <code>p95: 28.99 &rarr; 33.36 ms</code>) for the extra Upper-Tier hop. That is why in Cloudflare you combine Tiered Cache with <strong>Smart Tiered Cache Topology</strong> (automatically choosing an upper-tier POP with lowest latency to your VPS) and only route <em>cacheable</em> traffic through cache while bypassing uncacheable personalized routes cleanly.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap &mdash; turning on Tiered Cache while your Cache Rules are still missing or broken by <code>nginx</code> / <code>Set-Cookie</code>.</strong> Tiered Cache can only shield responses that Cloudflare is actually allowed to cache! If your public pages are still returning <code>DYNAMIC</code> or <code>BYPASS</code>, Tiered Cache saves <code>0</code> origin hits. Always fix Cache Rules + origin headers first (verify <code>HIT</code> with <code>curl -sI</code>), <em>then</em> enable Tiered Cache to multiply Origin Offload across global POPs.</p></div>

<h3>4. Measure with <code>curl -I</code>, never read config files and trust</h3>

<p>Whether you are shipping a feature for team project, debugging <code>cuongthai.com</code> at midnight, or verifying a release during your internship, adopt one unbreakable habit: <strong>a cache rule does not exist until two consecutive <code>curl -sI</code> calls prove it through the public front door!</strong></p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Check 1</span><span class="lz-t">Public Route &times; 2 Calls</span><span class="lz-d">Run <code>curl -sI</code> twice on a public URL. Confirm <code>MISS &rarr; HIT</code>, incrementing <code>age</code>, clean <code>cache-control</code>, and <strong>zero <code>set-cookie</code></strong>.</span></div>
<div class="lz-step"><span class="lz-k">Check 2</span><span class="lz-t">Marketing Query Test</span><span class="lz-d">Call the exact same URL with <code>?fbclid=test123</code>. If it flips from <code>HIT</code> back to <code>MISS</code>, your Cache Key is still vulnerable to query-string fragmentation!</span></div>
<div class="lz-step"><span class="lz-k">Check 3</span><span class="lz-t">Private Route Safety</span><span class="lz-d">Run <code>curl -sI</code> with a test session cookie on <code>/api/me/*</code>. Confirm <code>cf-cache-status: BYPASS</code> or <code>DYNAMIC</code> and <code>cache-control: private, no-store</code>.</span></div>
<div class="lz-step"><span class="lz-k">Check 4</span><span class="lz-t">3-Hop Isolation on Fail</span><span class="lz-d">If Check 1 fails, curl directly to Next.js (<code>:3000</code>), then nginx (<code>:80</code>), then Cloudflare domain to pinpoint the exact hop that mutated headers.</span></div>
</div>

<p>Keep this compact <strong><code>curl -sI</code> verification cheatsheet</strong> at your fingertips (<em>illustrative commands for your own domain or local lab &mdash; not executed against external hosts in this lesson; the exact <code>curl -sI</code> header filters ran live against <code>127.0.0.1</code> in Demos 1 &amp; 2</em>):</p>

<pre><code class="language-bash"># 1. Inspect ONLY the headers that matter (run twice: expect MISS -&gt; HIT)
curl -sI "https://your-domain.example/courses/perf-9-3" &#92;
  | grep -iE "^HTTP/|cache-control:|cf-cache-status:|age:|vary:|set-cookie:|etag:|cf-ray:"

# 2. Check whether ?fbclid= busts your CDN cache key (expect HIT if normalized!)
curl -sI "https://your-domain.example/courses/perf-9-3?fbclid=verify_key_001" &#92;
  | grep -iE "^HTTP/|cf-cache-status:|age:"

# 3. Verify private route NEVER caches at the edge (expect BYPASS or DYNAMIC)
curl -sI -H "Cookie: session=staging_test_token" "https://your-domain.example/api/me/bookings" &#92;
  | grep -iE "^HTTP/|cache-control:|cf-cache-status:"

# 4. Hop-by-hop isolation on your VPS when Cloudflare unexpectedly returns BYPASS
curl -sI http://127.0.0.1:3000/models/lab-circuit.bin | grep -iE "cache-control:|set-cookie:"
curl -sI -H "Host: your-domain.example" http://127.0.0.1:80/models/lab-circuit.bin | grep -iE "cache-control:|set-cookie:"

# Note on Windows PowerShell 5.1: &#96;curl&#96; is an alias for Invoke-WebRequest and rejects -I.
# Always call &#96;curl.exe -sI ...&#96; explicitly on Windows!</code></pre>

<p>Notice the <code>cf-ray</code> header in Command 1 (for example <code>cf-ray: 8f1a2b3c4d5e6f70-HAN</code>): the 3-letter airport code at the end (<code>HAN</code>, <code>SGN</code>, <code>SIN</code>) tells you <strong>which Cloudflare POP answered your request</strong>! That explains why testing from Hanoi and then from a CI runner in Virginia shows <code>MISS</code> once in each POP (see <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-13-3-cdn-proxy">Logs A&ndash;Z 13.3 &mdash; CDN &amp; Reverse Proxy Logs</a> for tracing <code>CF-Ray</code> and real client IPs in nginx logs).</p>

<p>And here is a clean <strong>Cloudflare Cache Rule expression</strong> pattern you can mirror in the Cloudflare Dashboard (<em>Caching &rarr; Cache Rules</em>) for a Next.js + Express app like LabFlow or <code>cuongthai.com</code> (<em>illustrative rule config &mdash; evaluated in Cloudflare Dashboard</em>):</p>

<pre><code class="language-text"># Rule 1 (Priority 1 - Safety first): Bypass all authenticated &amp; private APIs
When:  (starts_with(http.request.uri.path, "/api/me/"))
    or (starts_with(http.request.uri.path, "/admin/"))
    or (http.cookie contains "session=")
Then:  Cache eligibility = Bypass cache

# Rule 2 (Priority 2 - Public pages &amp; read APIs): Eligible + Respect Origin
When:  (starts_with(http.request.uri.path, "/courses/"))
    or (starts_with(http.request.uri.path, "/api/public/"))
Then:  Cache eligibility = Eligible for cache
       Edge TTL = Use cache-control header if present, bypass cache if not
       Browser TTL = Respect origin TTL
       Cache Key (or URL Rewrite Rule beforehand): strip utm_*, fbclid, gclid</code></pre>

<h3>5. What if&hellip;? Attacker&#39;s angle and real incidents</h3>

<h4>Three &quot;What if&hellip;?&quot; production scenarios</h4>
<ul>
  <li><strong>What if you push a critical content fix while Edge TTL is 7 days?</strong> As you learned in <a href="/courses/deploy-vps/learn?lessonSlug=deploy-12-4-cdn-tep-tinh">Deploy VPS 12.4</a> and <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-8-3-cache">Debugging 8.3 &mdash; Stale state</a>, for static assets (JS/CSS/3D models/R2 media) always change the filename or prefix (<code>v1 &rarr; v2</code> or content hash) because Cloudflare Purge clears edge POPs but <em>cannot</em> reach inside users&#39; browsers if you sent <code>immutable</code>! For HTML/JSON, keep Browser <code>max-age</code> short (<code>0&ndash;60 s</code>), set a longer CDN <code>s-maxage</code> (<code>300&ndash;3600 s</code>), and call Cloudflare Purge by URL or Cache-Tag right after updating content.</li>
  <li><strong>What if a sudden global Purge All empties every POP during peak traffic?</strong> Every POP misses at once and floods your VPS PostgreSQL (a global CDN stampede!). Never click <em>Purge Everything</em> on a busy production site unless recovering from a severe leak; purge only changed URLs/prefixes, keep Tiered Cache ON so Upper-Tier shields coalesce misses, and combine with <code>stale-while-revalidate</code> + Redis singleflight (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-2-neu-da-hoc-redis">Lesson 9.2</a>).</li>
  <li><strong>What if origin stalls under a cold-cache miss storm?</strong> Remember <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-8-4-gioi-han-cdn">Networking 8.4</a> and <code>cuongthai.com</code>&#39;s real constraint: Cloudflare cuts off an origin connection after <strong>~100&ndash;125 seconds</strong> with <strong>Error 524 (A Timeout Occurred)</strong>. Adding <code>stale-if-error=300</code> lets the CDN serve the slightly stale public page during brief origin hiccups instead of showing users an error wall.</li>
</ul>

<h4>Attacker&#39;s angle: three ways attackers abuse CDN caching &mdash; and how to defend</h4>
<ol>
  <li><strong>Cache-Busting HTTP Flood (<code>?cb=random_982341</code>):</strong> Attackers append a random query parameter to every GET request (just like Demo 1 Row 3!) to force <code>cf-cache-status: MISS</code> on 100% of requests and exhaust your origin VPS CPU/PostgreSQL pool. <strong>Defense:</strong> normalize or ignore unknown query parameters in Cache Rules on public pages, keep Tiered Cache ON, and configure rate limiting / WAF managed rules (you will study this in depth in <a href="/courses/ddos-protection">DDoS Protection</a>).</li>
  <li><strong>Direct-to-Origin IP Bypass:</strong> If an attacker discovers your VPS&#39;s real IP address (from old DNS history, email headers, or leaked logs), they send traffic straight to <code>http://&lt;VPS_IP&gt;</code> &mdash; bypassing Cloudflare Cache Rules, Tiered Cache, and DDoS protection completely! <strong>Defense:</strong> lock your VPS firewall (<code>ufw</code> / cloud security group) so ports <code>80/443</code> accept traffic <em>only</em> from Cloudflare&#39;s official IP ranges (or use Cloudflare Tunnel / Authenticated Origin Pulls &mdash; you will study origin locking in <a href="/courses/ddos-protection">DDoS Protection</a>).</li>
  <li><strong>Web Cache Poisoning via unkeyed headers:</strong> If your backend trusts an unkeyed header like <code>X-Forwarded-Host</code> or <code>X-Original-URL</code> to build absolute links or redirect URLs inside a cached response, an attacker sends one poisoned request on a <code>MISS</code>, and Cloudflare caches and serves the attacker&#39;s malicious link as a <code>HIT</code> to thousands of innocent users! <strong>Defense:</strong> never build links from untrusted request headers; configure nginx to explicitly overwrite <code>Host</code> and <code>X-Forwarded-*</code> headers from trusted sources only.</li>
</ol>

<h4>Real incidents to remember</h4>
<ul>
  <li><strong><code>cuongthai.com</code> (23/08/2026 &mdash; documented in <a href="/courses/deploy-vps/learn?lessonSlug=deploy-12-4-cdn-tep-tinh">Deploy VPS 12.4</a>):</strong> <code>next.config.js</code> configured a 1-week cache for 94 MB of 3D assets under <code>/playground/**</code>, yet <code>nginx</code>&#39;s <code>location /</code> silently stripped <code>Cache-Control</code> and forced <code>no-store</code>. Lesson: <em>nginx always overrides Next.js; verify every cache rule from the outside with <code>curl -sI</code>.</em></li>
  <li><strong>Cloudflare global outage (18/11/2025 &mdash; official postmortem):</strong> At 11:05 UTC, a ClickHouse database permission change caused a query generating Bot Management&#39;s &quot;feature file&quot; to return duplicate rows, nearly doubling the file size and propagating globally. When it exceeded a hard pre-allocated limit of 200 features inside Cloudflare&#39;s core Rust proxy (FL2), an unhandled <code>unwrap()</code> triggered widespread 5xx errors from 11:20 UTC until core traffic recovered around 14:30 UTC (full recovery 17:06 UTC). <strong>Lesson:</strong> a CDN is a massive performance multiplier, but it is also a critical hop in front of your site &mdash; monitor edge 5xx separately from origin 5xx, keep your origin healthy even when cache is bypassed, and treat generated config/rules as untrusted input with staged rollouts. (You will also study the 02/07/2019 Cloudflare WAF regex CPU 100% incident in <a href="/courses/incident-response">Incident Response</a>.)</li>
</ul>

<h3>6. How engineering teams do this in production</h3>

<p>At product companies and high-traffic platforms, CDN caching is never a one-time click in a web console:</p>
<ol>
  <li><strong>Rules reviewed and versioned as code:</strong> Cloudflare Cache Rules and nginx location blocks live in Git (often managed via Terraform/OpenTofu &mdash; you will study this in <a href="/courses/infrastructure-as-code">Infrastructure as Code</a>), peer-reviewed alongside application code so no one accidentally caches <code>/api/me/*</code>.</li>
  <li><strong>Automated post-deploy <code>curl -sI</code> smoke gate in CI:</strong> Just like <code>cuongthai.com</code>&#39;s smoke test rejects any deploy that returns <code>404</code> on core routes, mature teams run a 5-second post-deploy header check asserting: public static/course routes return <code>cf-cache-status: HIT</code> on request #2, <code>?fbclid=smoke</code> still hits cache, and authenticated routes return <code>BYPASS</code>/<code>DYNAMIC</code> + <code>private, no-store</code>.</li>
  <li><strong>Respect provider terms &amp; test safely:</strong> Remember <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Lesson 0.2</a>: never run high-volume load tests through Cloudflare production without checking plan terms and giving advance notice &mdash; heavy synthetic bursts can trigger Cloudflare&#39;s DDoS mitigation and distort your latency measurements! Test origin performance directly on staging, and verify CDN headers/offload with controlled tests and real traffic analytics.</li>
  <li><strong>Before/after performance report + SLO dashboards:</strong> Teams track <strong>Origin Offload %</strong>, <strong>Edge Hit Ratio %</strong>, <strong>Origin RPS &amp; Egress GB</strong>, and <strong><code>p95/p99</code></strong> side by side in Grafana (and inspect real hit ratios per endpoint, which you will master next in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-4-do-cache">Lesson 9.4</a>, before diving into proxy keep-alive and timeout chains in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-4-mang-nginx">Lesson 10.4</a> and peak-day operations in <a href="/courses/van-hanh-he-thong-lon">Operating Systems at Scale</a>).</li>
</ol>

<h3>7. What interviewers will ask</h3>

<ol>
  <li><strong>[Intern / Fresher] &quot;We put Cloudflare in front of our Express API and set <code>Cache-Control: public, max-age=60</code> on <code>/api/public/rooms</code>, but <code>curl -I</code> still shows <code>cf-cache-status: DYNAMIC</code>. Why?&quot;</strong>
    <br><em>Model answer:</em> By default, Cloudflare only caches static file extensions (<code>.js</code>, <code>.css</code>, images, fonts) and treats HTML and JSON endpoints without static extensions as <code>DYNAMIC</code>. To cache <code>/api/public/rooms</code> at the edge, you must add a Cloudflare <strong>Cache Rule</strong> marking that path <code>Eligible for cache</code> while respecting origin <code>Cache-Control</code>.
    <br><em>Follow-up &quot;why?&quot; probe:</em> &quot;Why doesn&#39;t Cloudflare just cache every <code>200 OK</code> HTML/JSON response automatically?&quot; &rarr; Because many backends forget <code>private, no-store</code> on personalized HTML/API pages; caching them by default would leak private user data across visitors.
    <br><em>Common mistake:</em> Blaming browser cache or telling the interviewer to click &quot;Purge Everything&quot; without noticing <code>DYNAMIC</code> means the URL was never eligible to be cached in the first place.
  </li>
  <li><strong>[1&ndash;2 years Backend] &quot;Next.js <code>next.config.js</code> clearly sets <code>Cache-Control: public, max-age=604800</code>, yet Cloudflare returns <code>cf-cache-status: BYPASS</code>. How do you debug it step by step?&quot;</strong>
    <br><em>Model answer:</em> Never trust config files &mdash; isolate hop by hop with <code>curl -sI</code>: (1) curl Next.js directly on localhost to confirm the app emits the header and no accidental <code>Set-Cookie</code>; (2) curl nginx locally to check if a catch-all <code>location /</code> has <code>proxy_hide_header Cache-Control</code> + <code>add_header Cache-Control &quot;no-store&quot;</code>; (3) curl the public Cloudflare domain to inspect final <code>Cache-Control</code>, <code>Set-Cookie</code>, <code>Vary</code>, and <code>cf-cache-status</code>.
    <br><em>Follow-up &quot;why?&quot; probe:</em> &quot;What if <code>Cache-Control</code> is intact at nginx, yet Cloudflare STILL returns <code>BYPASS</code>?&quot; &rarr; Check for a <code>Set-Cookie</code> response header (middleware accidentally setting an anonymous/CSRF cookie on a public route) or a higher-priority Bypass Cache Rule!
    <br><em>Common mistake:</em> Only staring at <code>next.config.js</code> or changing Cloudflare to &quot;Override Origin Cache-Control&quot; globally (which risks caching private routes instead of fixing the root cause in nginx/middleware).
  </li>
  <li><strong>[2&ndash;3 years Full-stack / Backend] &quot;Our public course page gets <code>HIT</code> when we test locally, yet when marketing runs Facebook ads, CDN hit ratio crashes near 0% and our VPS CPU spikes. What happened and how do you fix it?&quot;</strong>
    <br><em>Model answer:</em> Marketing platforms append unique tracking parameters (<code>?fbclid=...</code>, <code>?utm_source=...</code>, <code>?gclid=...</code>) to each click. Because the default CDN Cache Key includes the entire query string, every click creates a brand-new cache key and forces a <code>MISS</code> straight to origin. Fix it by stripping marketing query parameters from the Cache Key (or via URL Rewrite Rules before cache lookup) while keeping functionally meaningful query params like <code>?page=2</code>.
    <br><em>Follow-up &quot;why?&quot; probe:</em> &quot;What happens if you ignore ALL query strings blindly?&quot; &rarr; Paginated or filtered URLs like <code>/courses?page=2</code> and <code>/courses?page=3</code> collide onto the same cache entry and serve Page 1 to everyone!
    <br><em>Common mistake:</em> Recommending &quot;increase Edge TTL from 5 minutes to 24 hours&quot; &mdash; a longer TTL does nothing when every request has a brand-new unique cache key.
  </li>
  <li><strong>[3+ years Senior / SRE] &quot;Explain the difference between Edge Hit Ratio and Origin Offload, and when Cloudflare Tiered Cache helps vs hurts.&quot;</strong>
    <br><em>Model answer:</em> Edge Hit Ratio counts only hits at the nearest Lower-Tier POP; Origin Offload counts all requests prevented from reaching origin (Lower-Tier HITs + Upper-Tier Shield HITs). In a flat CDN with hundreds of POPs, each POP misses independently (up to <code>P &times; N</code> origin hits). Tiered Cache routes POP misses through a small set of Upper-Tier Shield POPs, collapsing origin hits toward <code>1 &times; N</code> and cutting origin bandwidth and <code>p95</code> on cross-POP popular content. However, for 100%-unique uncacheable URLs that never repeat, Tiered Cache adds one extra backbone hop (~3&ndash;5 ms) with zero offload benefit.
    <br><em>Follow-up &quot;why?&quot; probe:</em> &quot;How do you stop attackers from bypassing Cloudflare and Tiered Cache completely?&quot; &rarr; Restrict origin VPS firewall ports 80/443 to Cloudflare IP ranges only (or use Cloudflare Tunnel / Authenticated Origin Pulls) and never expose the origin IP in DNS records.
    <br><em>Common mistake:</em> Assuming Tiered Cache speeds up dynamic/uncached API POST requests or claiming a 99% hit ratio in one city proves global origin offload is 99%.
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<p><strong>Scenario:</strong> Your project team deploys LabFlow behind Cloudflare + nginx + Next.js. The team lead complains that 3D lab assets under <code>/models/lab-circuit.bin</code> and public course listings are still saturating the VPS, and a marketing campaign with <code>?utm_campaign=...</code> drops hit ratio to zero. Reproduce and verify every fix locally using the three scripts in <code>chay/perf-9-3-cdn/</code>.</p>
<ol>
  <li>Run <code>node chay/perf-9-3-cdn/01-cache-rules-va-cf-cache-status.mjs</code>. Confirm in Part A that you see all seven <code>cf-cache-status</code> values (<code>MISS</code>, <code>HIT</code>, <code>DYNAMIC</code>, <code>BYPASS</code>, <code>REVALIDATED</code>, <code>EXPIRED</code>, <code>UPDATING</code>). Next, modify the query string in Part B Row 3/4 from <code>fbclid</code> to <code>utm_campaign</code> (or add a functional parameter like <code>?building=Alpha&amp;fbclid=click_1</code>) and check that <code>buildCacheKey()</code> strips <code>fbclid</code> while preserving <code>building=Alpha</code>.</li>
  <li>Run <code>node chay/perf-9-3-cdn/02-nginx-nuot-cache-control-curl.mjs</code>. Read the 3-hop <code>curl -sI</code> output to see how <code>nginxSwallowsHeader</code> turns <code>public, max-age=604800</code> into <code>no-store</code> &rarr; <code>cf-cache-status: BYPASS</code>, and how <code>nginxStripsPublicCookie</code> rescues <code>/api/public/leaderboard</code>. Change <code>ASSET_128KB</code> size or <code>originDelayMs</code> (e.g., to <code>15</code> ms) and compare the new RPS and Origin Egress before vs after fixing nginx.</li>
  <li>Run <code>node chay/perf-9-3-cdn/03-tiered-cache-va-hit-ratio.mjs</code>. Observe the 12.0&times; drop in Origin Hits and 5.4&times; drop in <code>p95</code> in Part A, and the <code>+4.41 ms</code> trade-off in Part B. Double <code>POPS</code> from 12 to 24 POPs (keeping 20 lessons) and predict how many times Flat CDN vs Tiered Cache will hit origin BEFORE running the script &mdash; then run it to verify your prediction!</li>
  <li>On your own deployed project (or <code>cuongthai.com</code> if you own it &mdash; never load-test third-party domains!), run <code>curl -sI</code> (or <code>curl.exe -sI</code> on Windows) twice on one static asset and one HTML page, recording <code>cf-cache-status</code>, <code>cache-control</code>, <code>age</code>, and the 3-letter POP code in <code>cf-ray</code>.</li>
</ol>
<p><strong>Done when:</strong> All three scripts exit with code 0 on your machine, you capture the exact before/after RPS and Origin Egress table from Demo 2, your 24-POP prediction in Demo 3 matches the measured <code>Origin Hit</code> count within &plusmn;1, and you have two consecutive <code>curl -sI</code> header checks showing whether a real URL you own returns <code>HIT</code>, <code>DYNAMIC</code>, or <code>BYPASS</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Cache Rules</span><span class="v">Cloudflare rules that explicitly mark matching URLs as eligible for edge caching or forced bypass, overriding default extension-only caching.</span></div>
<div class="kv"><span class="k">Edge TTL</span><span class="v">How long a Cloudflare POP keeps a cached copy before revalidating or refetching from origin (distinct from Browser TTL).</span></div>
<div class="kv"><span class="k">cf-cache-status</span><span class="v">Response header revealing the exact cache outcome at the POP: <code>HIT</code>, <code>MISS</code>, <code>DYNAMIC</code>, <code>BYPASS</code>, <code>REVALIDATED</code>, <code>EXPIRED</code>, or <code>UPDATING</code>.</span></div>
<div class="kv"><span class="k">Cache Key</span><span class="v">The unique lookup identifier (scheme + host + path + query string) used by a POP; noisy marketing params like <code>fbclid</code> fragment it to 0% hits.</span></div>
<div class="kv"><span class="k">Origin Offload</span><span class="v">Percentage of total client requests prevented from hitting your origin VPS (combining Lower-Tier POP HITs and Upper-Tier Shield HITs).</span></div>
<div class="kv"><span class="k">Tiered Cache</span><span class="v">Two-level CDN hierarchy where Lower-Tier POP misses check a shared Upper-Tier Shield POP first, collapsing multi-POP origin hits toward 1&times; per object.</span></div>
<div class="kv"><span class="k">CF-Ray</span><span class="v">Unique Cloudflare request trace ID ending with the 3-letter airport code of the POP (e.g. <code>-HAN</code>, <code>-SIN</code>) that handled the request.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>By default, Cloudflare caches only static file extensions and returns <code>cf-cache-status: DYNAMIC</code> for HTML and JSON even if origin sends <code>Cache-Control: public</code>; enabling a targeted Cache Rule lifted throughput <strong>24.4&times;</strong> and cut origin hits <strong>1,056 &rarr; 1</strong> in Demo 1.</li>
  <li>Marketing query parameters (<code>?fbclid=</code>, <code>?utm_*</code>) shatter the default Cache Key and drop hit ratio back to <code>0.0%</code> unless stripped before cache lookup.</li>
  <li>Never trust <code>next.config.js</code> or Express code alone: a catch-all <code>nginx</code> <code>location /</code> with <code>proxy_hide_header Cache-Control</code> + <code>no-store</code> (or a stray <code>Set-Cookie</code> header) forces Cloudflare into <code>BYPASS</code> &mdash; fixing nginx cut VPS egress <strong>1,499&times;</strong> in Demo 2.</li>
  <li>Always verify through the public front door with two consecutive <code>curl -sI</code> calls, and isolate 3 hops (<code>Next.js &rarr; nginx &rarr; Cloudflare</code>) whenever <code>cf-cache-status</code> surprises you.</li>
  <li>Tiered Cache adds an Upper-Tier Shield POP that cut origin hits <strong>12.0&times;</strong>, raised Origin Offload from <strong>66.7% &rarr; 97.2%</strong>, and dropped <code>p95</code> <strong>5.4&times;</strong> across 12 POPs in Demo 3 &mdash; while adding ~3&ndash;4 ms on 100%-unique uncacheable URLs.</li>
  <li>Always put explicit <code>Bypass cache</code> rules on private/authenticated routes, lock your VPS firewall to Cloudflare IP ranges, and remember Cloudflare cuts hanging origin requests after ~100&ndash;125 s with Error 524.</li>
</ul>

<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs &mdash; HTTP &amp; Caching Reference</span><span class="lc-sub">Official reference for Cache-Control, s-maxage, stale-while-revalidate, ETag, Vary, and Set-Cookie semantics obeyed by CDNs.</span></span>
</a>
<a class="link-card" href="https://developers.cloudflare.com/support/troubleshooting/http-status-codes/cloudflare-5xx-errors/error-524/" target="_blank" rel="noopener">
  <span class="lc-ico">⏱️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Docs &mdash; Error 524: A Timeout Occurred</span><span class="lc-sub">Official explanation of Cloudflare&#39;s origin response timeout (125 s default) and why slow origin calls fail at the CDN boundary.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog &mdash; Cloudflare Outage on November 18, 2025</span><span class="lc-sub">Official postmortem showing how a ClickHouse query doubled a Bot Management feature file and triggered 5xx errors in proxy FL2.</span></span>
</a>
<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">Grafana k6 Documentation</span><span class="lc-sub">Verify cache hit ratios and origin offload under realistic load in the next lesson (9.4) using k6 scenarios and thresholds.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 9 &middot; Bài 9.3 &middot; Cache và CDN</span>
<h2>Cloudflare mặc định KHÔNG cache HTML hay JSON &mdash; và nginx có thể âm thầm nuốt sạch header của bạn nếu bạn không kiểm bằng <code>curl -I</code></h2>
<p class="lead">Ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-1-tang-cache">Bài 9.1</a> bạn đã chứng minh điểm biên CDN cách 3 ms thắng xa một cú Redis HIT ở VPS gốc cách 20 ms, còn <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-2-neu-da-hoc-redis">Bài 9.2</a> bạn đã gia cố Redis chống giẫm đạp (stampede). Thế nhưng rất nhiều đội bật đám mây cam của Cloudflare, gõ <code>Cache-Control</code> trong Next.js hoặc Express, rồi đinh ninh CDN đang che chắn cho VPS &mdash; trong khi thực tế <strong>100% trang HTML, API công khai hoặc gói tài nguyên lớn vẫn đang đập thẳng vào máy gốc!</strong> Trong bài này bạn sẽ làm chủ <strong>Cache Rules</strong> (quy tắc cache) và <strong>Edge TTL</strong> (thời gian sống tại điểm biên) của Cloudflare, đọc đủ 7 trạng thái <code>cf-cache-status</code> bằng lệnh <code>curl -sI</code> thật, thấy tận mắt một Cache Rule đẩy thông lượng tăng <strong>24,4&times;</strong> và cứu khoá cache bị <code>?fbclid=</code> phá nát (Demo 1); lần theo đường đi 3 chặng (<code>Cloudflare &rarr; nginx &rarr; Next.js</code>) để bắt đúng bài học thật của <code>cuongthai.com</code> khi <strong>nginx nuốt <code>Cache-Control</code> của Next.js</strong> cùng chiếc bẫy <code>Set-Cookie</code> ẩn, giúp giảm băng thông VPS <strong>1.499&times;</strong> (Demo 2); và đo cách <strong>Tiered Cache</strong> (cache phân tầng) giảm số lượt đập vào VPS <strong>12,0&times;</strong> và hạ <code>p95</code> <strong>5,4&times;</strong> trên 12 điểm biên POP &mdash; kèm mặt trái khi URL không bao giờ lặp lại (Demo 3).</p>

<h3>1. Cache Rules, Edge TTL của Cloudflare và đọc <code>cf-cache-status</code> bằng <code>curl -sI</code> thật (Demo 1)</h3>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-8-1-cdn">Networking 8.1 &mdash; CDN hoạt động thế nào: edge, origin và PoP</a>, <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-8-2-cache-dung">Networking 8.2 &mdash; Khoá cache, TTL và xoá cache cho đúng</a> và <a href="/courses/deploy-vps/learn?lessonSlug=deploy-12-4-cdn-tep-tinh">Deploy VPS 12.4 &mdash; CDN và tệp tĩnh</a>: bạn đã biết điểm biên POP (Point of Presence &mdash; điểm hiện diện gần người dùng) là gì, vì sao tệp tĩnh phải đổi tên/gắn mã băm với <code>immutable</code> và nghĩa cơ bản của các chỉ thị <code>Cache-Control</code>. Ở đây ta <strong>không</strong> giảng lại nền tảng đó &mdash; ta đi thẳng vào <strong>hiệu năng dưới tải với Cloudflare</strong>: vì sao mặc định Cloudflare để HTML/JSON ở <code>DYNAMIC</code>, cách Cache Rules + Edge TTL + chuẩn hoá khoá cache nhân thông lượng lên hàng chục lần, và cách đọc trọn 7 giá trị <code>cf-cache-status</code> bằng phép đo thật.</p></div>

<p><strong>Liên tưởng nhanh trước khi đo:</strong> Hãy nhớ lại <strong>quán phở giờ trưa</strong>. Giả sử bạn mở thêm các quầy vệ tinh (điểm biên POP của Cloudflare) đặt rải rác quanh thành phố. Mặc định, Cloudflare dặn mọi quầy vệ tinh một câu rất cẩn thận: <em>&quot;Chỉ được trữ sẵn nước đóng chai và tờ rơi in sẵn (các đuôi tệp tĩnh như <code>.css</code>, <code>.js</code>, <code>.png</code>, <code>.webp</code>, <code>.woff2</code>). Còn bát phở nóng hay thực đơn theo yêu cầu (trang HTML, API JSON không có đuôi tệp tĩnh) thì KHÔNG được giữ &mdash; mọi đơn đều phải chạy về tận bếp VPS chính!&quot;</em></p>

<p>Mặc định bảo thủ này tồn tại để giữ an toàn: nếu Cloudflare tự động cache HTML và JSON trên mọi website, hàng triệu trang web có đăng nhập sẽ lập tức làm lộ hồ sơ người này cho người khác. Nhưng hệ quả về hiệu năng thì cực lớn: <strong>ngay cả khi backend Express hay Next.js của bạn trả đúng chuẩn <code>Cache-Control: public, max-age=30, s-maxage=60</code> cho <code>/courses/perf-9-3</code> hay <code>/api/public/rooms</code>, Cloudflare vẫn bỏ qua và trả <code>cf-cache-status: DYNAMIC</code> cho tới khi bạn bật một Cache Rule!</strong></p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1 &middot; Khớp luật</span><span class="lz-t">Đuôi tĩnh mặc định HOẶC Cache Rule</span><span class="lz-d">Cloudflare kiểm tra URL có khớp đuôi tệp tĩnh mặc định hay một <strong>Cache Rule</strong> (<code>Eligible for cache</code> &mdash; đủ điều kiện cache vs <code>Bypass cache</code> &mdash; bỏ qua cache) hay không. Không khớp trên HTML/JSON &rarr; trả ngay <code>DYNAMIC</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2 &middot; Khoá cache</span><span class="lz-t">Chuẩn hoá URL &amp; Query String</span><span class="lz-d">Tạo khoá tra cứu (Cache Key = giao thức + tên miền + đường dẫn + chuỗi truy vấn). Tham số rác như <code>?fbclid=...</code> hay <code>?utm_source=...</code> sẽ xé nát khoá về 0% trúng nếu không lọc bỏ!</span></div>
<div class="lz-step"><span class="lz-k">Bước 3 &middot; Edge TTL</span><span class="lz-t">Tôn trọng gốc hay Ghi đè</span><span class="lz-d">Quyết định điểm biên giữ bản sao bao lâu: <em>Use cache-control header if present</em> (an toàn nhất), <em>Ignore cache-control</em> (nguy hiểm nếu đặt rộng), hoặc đặt TTL theo mã trạng thái HTTP.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4 &middot; Cổng an toàn</span><span class="lz-t"><code>no-store</code> / <code>Set-Cookie</code> từ gốc</span><span class="lz-d">Kể cả khi Cache Rule nói <code>Eligible</code>, nếu gốc trả <code>private</code>, <code>no-store</code>, <code>no-cache</code> hoặc kèm <code>Set-Cookie</code>, Cloudflare vẫn từ chối lưu &rarr; <code>cf-cache-status: BYPASS</code>.</span></div>
</div>

<p>Mọi phản hồi đi qua Cloudflare đều mang header chẩn đoán <strong><code>cf-cache-status</code></strong> (trạng thái cache tại biên Cloudflare). Bạn cần nhìn một cái là hiểu ngay 7 giá trị cốt lõi sau mà không phải đoán:</p>

<table>
<thead>
<tr><th><code>cf-cache-status</code></th><th>Chuyện gì đã xảy ra tại điểm biên POP</th><th>Có chạm VPS gốc?</th><th>Ý nghĩa hiệu năng &amp; chẩn đoán</th></tr>
</thead>
<tbody>
<tr>
  <td><strong><code>HIT</code></strong></td>
  <td>Trả bản còn tươi ngay từ bộ đệm của POP.</td>
  <td><strong>Không (0%)</strong></td>
  <td>Tốt nhất. Nhìn thêm header <code>age</code> để biết bản sao đã nằm ở biên bao nhiêu giây.</td>
</tr>
<tr>
  <td><strong><code>MISS</code></strong></td>
  <td>Đủ điều kiện cache nhưng POP này chưa có &rarr; gọi về gốc rồi lưu lại.</td>
  <td>Có (lần đầu)</td>
  <td>Bình thường ở lượt đầu mỗi POP (hoặc sau purge/deploy). Gọi lần 2 vào cùng POP phải thành <code>HIT</code>.</td>
</tr>
<tr>
  <td><strong><code>DYNAMIC</code></strong></td>
  <td>Không thuộc diện cache mặc định và không có Cache Rule nào bật cho nó.</td>
  <td><strong>Có (100%)</strong></td>
  <td>Đúng với trang động/API riêng; nhưng nếu bạn <em>muốn</em> cache HTML/JSON công khai thì nghĩa là bạn quên tạo Cache Rule!</td>
</tr>
<tr>
  <td><strong><code>BYPASS</code></strong></td>
  <td>Bị Cache Rule cấm cache, HOẶC gốc gửi <code>private</code> / <code>no-store</code> / <code>no-cache</code> / <code>Set-Cookie</code>.</td>
  <td><strong>Có (100%)</strong></td>
  <td>Bắt buộc với <code>/api/me/*</code>. Nếu thấy <code>BYPASS</code> trên tài nguyên công khai, soi ngay <code>Cache-Control</code> và <code>Set-Cookie</code>!</td>
</tr>
<tr>
  <td><strong><code>REVALIDATED</code></strong></td>
  <td>Edge TTL hết hạn, POP hỏi lại gốc bằng <code>If-None-Match</code> / <code>If-Modified-Since</code>, gốc trả <code>304 Not Modified</code>.</td>
  <td>Có (304 nhẹ)</td>
  <td>Tiết kiệm băng thông thân phản hồi từ VPS, nhưng vẫn tốn 1 vòng mạng (RTT) về gốc.</td>
</tr>
<tr>
  <td><strong><code>EXPIRED</code></strong></td>
  <td>Edge TTL hết hạn, POP hỏi gốc và nhận bản <code>200 OK</code> mới hoàn toàn.</td>
  <td>Có (tải lại đủ)</td>
  <td>Bình thường khi nội dung đã đổi hoặc không khớp ETag.</td>
</tr>
<tr>
  <td><strong><code>UPDATING</code></strong></td>
  <td>Hết hạn nhưng đang trong cửa sổ <code>stale-while-revalidate</code>: POP trả ngay bản hơi cũ rồi tự làm mới ở nền.</td>
  <td>Chỉ chạy nền</td>
  <td>Giữ <code>p99</code> phía người dùng phẳng lì (~1 ms) ngay tại mốc hết hạn TTL!</td>
</tr>
</tbody>
</table>

<p>Hãy tự mắt nhìn <strong>đủ 7 trạng thái <code>cf-cache-status</code></strong> bằng lệnh <strong><code>curl -sI</code> thật</strong>, rồi đo tải endpoint <code>/api/public/rooms</code> trước và sau khi bật Cache Rule &mdash; đồng thời xem chuyện gì xảy ra khi một bài đăng Facebook lan truyền gắn thêm tham số <code>?fbclid=click_123</code> ngẫu nhiên vào từng cú bấm! Demo 1 dựng một máy gốc LabFlow (<code>127.0.0.1:19731</code>) đứng sau bộ mô phỏng điểm biên Cloudflare (<code>127.0.0.1:19732</code>) cài đúng hành vi mặc định theo đuôi tĩnh, Cache Rules, chuẩn hoá query string, kiểm tra lại ETag và <code>stale-while-revalidate</code>.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-9-3-cdn/01-cache-rules-va-cf-cache-status.mjs (trích đoạn Cache Rule &amp; Cache Key)</span>
const STATIC_EXT_RE = /&#92;.(css|js|png|jpg|jpeg|webp|svg|ico|woff2|pdf)$/i;

function buildCacheKey(reqUrl) {
  const u = new URL(reqUrl, &#96;http://127.0.0.1:&#36;{EDGE_PORT}&#96;);
  if (state.cacheRuleMode === &#39;rules_ignore_utm&#39;) {
    for (const key of [...u.searchParams.keys()]) {
      if (key.startsWith(&#39;utm_&#39;) || key === &#39;fbclid&#39; || key === &#39;gclid&#39;) {
        u.searchParams.delete(key);
      }
    }
  }
  return u.pathname + (u.search ? u.search : &#39;&#39;);
}

function evaluateCacheRule(pathname) {
  if (state.cacheRuleMode === &#39;default&#39;) {
    if (STATIC_EXT_RE.test(pathname)) return { eligible: true, action: &#39;default_static&#39; };
    return { eligible: false, action: &#39;dynamic_default&#39; };
  }
  if (pathname.startsWith(&#39;/api/me/&#39;)) return { eligible: false, action: &#39;rule_bypass&#39; };
  if (pathname.startsWith(&#39;/courses/&#39;) || pathname.startsWith(&#39;/api/public/&#39;) || STATIC_EXT_RE.test(pathname)) {
    return { eligible: true, action: &#39;rule_eligible&#39; };
  }
  return { eligible: false, action: &#39;dynamic_default&#39; };
}</code></pre>

<p>Chạy Demo 1 trên máy bạn (~8 giây):</p>
<pre><code class="language-bash">node chay/perf-9-3-cdn/01-cache-rules-va-cf-cache-status.mjs</code></pre>

<p>Output chạy thật đo trên máy soạn (macOS arm64, Node v26.8.1, một lần chạy &mdash; máy bạn sẽ khác; phần đo tải ở Phần B dùng <strong>mô hình đóng</strong> 16 client đồng thời trong 1.200 ms):</p>

<div class="out">=== DEMO 1: CLOUDFLARE CACHE RULES, CF-CACHE-STATUS (CURL -I THAT) &amp; TY LE TRUNG ===
Env: darwin arm64 | Node v26.8.1 | curl -sI tren 127.0.0.1:19732

--- PHAN A: DOC CF-CACHE-STATUS BANG CURL -sI THAT ---
[1. MAC DINH - CHUA CO CACHE RULE]
curl -sI /static/lab-map.css (lan 1) =&gt; HTTP/1.1 200 OK | cache-control: public, max-age=3600 | age: 0 | cf-cache-status: MISS
curl -sI /static/lab-map.css (lan 2) =&gt; HTTP/1.1 200 OK | cache-control: public, max-age=3600 | age: 0 | cf-cache-status: HIT
curl -sI /courses/perf-9-3   (HTML)  =&gt; HTTP/1.1 200 OK | cache-control: public, max-age=60, s-maxage=300 | cf-cache-status: DYNAMIC
curl -sI /api/public/rooms   (JSON)  =&gt; HTTP/1.1 200 OK | cache-control: public, max-age=30, s-maxage=60 | cf-cache-status: DYNAMIC

[2. BAT CACHE RULES: Eligible cho /courses/* &amp; /api/public/*; Bypass cho /api/me/*]
curl -sI /courses/perf-9-3   (lan 1) =&gt; HTTP/1.1 200 OK | cache-control: public, max-age=60, s-maxage=300 | age: 0 | cf-cache-status: MISS
curl -sI /courses/perf-9-3   (lan 2) =&gt; HTTP/1.1 200 OK | cache-control: public, max-age=60, s-maxage=300 | age: 0 | cf-cache-status: HIT
curl -sI /api/public/rooms   (lan 1) =&gt; HTTP/1.1 200 OK | cache-control: public, max-age=30, s-maxage=60 | age: 0 | cf-cache-status: MISS
curl -sI /api/public/rooms   (lan 2) =&gt; HTTP/1.1 200 OK | cache-control: public, max-age=30, s-maxage=60 | age: 0 | cf-cache-status: HIT
curl -sI /api/me/bookings    (rieng) =&gt; HTTP/1.1 200 OK | cache-control: private, no-store | cf-cache-status: BYPASS

[3. VONG DOI HET HAN: REVALIDATED (304), EXPIRED (200 moi), UPDATING (SWR)]
curl -sI /api/public/schedule (lan 1)        =&gt; HTTP/1.1 200 OK | cache-control: public, max-age=1, s-maxage=1 | etag: "sched-v1" | age: 0 | cf-cache-status: MISS
curl -sI /api/public/schedule (sau 1.1s, =v1)=&gt; HTTP/1.1 200 OK | cache-control: public, max-age=1, s-maxage=1 | etag: "sched-v1" | age: 0 | cf-cache-status: REVALIDATED
curl -sI /api/public/schedule (sau 1.1s, v2) =&gt; HTTP/1.1 200 OK | cache-control: public, max-age=1, s-maxage=1 | etag: "sched-v2" | age: 0 | cf-cache-status: EXPIRED
curl -sI /api/public/feed-swr (lan 1)        =&gt; HTTP/1.1 200 OK | cache-control: public, max-age=1, s-maxage=1, stale-while-revalidate=5 | age: 0 | cf-cache-status: MISS
curl -sI /api/public/feed-swr (sau 1.1s, SWR)=&gt; HTTP/1.1 200 OK | cache-control: public, max-age=1, s-maxage=1, stale-while-revalidate=5 | age: 1 | cf-cache-status: UPDATING
curl -sI /api/public/feed-swr (sau refresh)  =&gt; HTTP/1.1 200 OK | cache-control: public, max-age=1, s-maxage=1, stale-while-revalidate=5 | age: 0 | cf-cache-status: HIT

--- PHAN B: DO TAI DUOI 16 CLIENT DONG THOI (MO HINH DONG, 1200ms, ORIGIN=15ms) ---
Kich ban (/api/public/rooms)             |      RPS |  p50 ms |  p95 ms | Origin hit | Hit Ratio
-----------------------------------------+----------+---------+---------+------------+----------
1. Mac dinh Cloudflare (DYNAMIC)         |    874.2 |   18.07 |   19.86 |       1056 |      0.0%
2. Bat Cache Rule (Eligible + TTL)       |  21300.3 |    0.69 |    1.03 |          1 |    100.0%
3. Dinh ?fbclid=random (vo Cache Key)    |    910.9 |   17.63 |   18.58 |       1105 |      0.0%
4. Cache Rule loc bo fbclid/utm_*        |  20675.0 |    0.71 |    1.03 |          1 |    100.0%

=&gt; Bat Cache Rule: RPS tang 24.4x, p95 giam 19.2x, Origin hit giam 1056 -&gt; 1!
=&gt; Loc bo ?fbclid= khoi Cache Key: Hit Ratio phuc hoi 0.0% -&gt; 100.0%, Origin hit giam 1105 -&gt; 1!</div>

<p>Ba con số trong Demo 1 cần khắc thật sâu:</p>
<ol>
  <li><strong>Chỉ viết <code>Cache-Control: public, s-maxage=300</code> là CHƯA ĐỦ cho HTML/JSON trên Cloudflare:</strong> Nhìn Phần A mục <code>[1]</code>. Cả <code>/courses/perf-9-3</code> lẫn <code>/api/public/rooms</code> đều gửi header công khai đẹp như sách giáo khoa, vậy mà Cloudflare vẫn trả <strong><code>cf-cache-status: DYNAMIC</code></strong>. Ở Phần B dòng 1 so với dòng 2, bật ĐÚNG MỘT Cache Rule đã kéo thông lượng nhảy vọt <strong>24,4&times;</strong> (<code>874,2 &rarr; 21.300,3 RPS</code>), hạ <code>p95</code> <strong>19,2&times;</strong> (<code>19,86 &rarr; 1,03 ms</code>), và kéo số lượt đập về gốc từ <strong><code>1.056</code> xuống đúng <code>1</code></strong>!</li>
  <li><strong>Mọi trạng thái hết hạn đều lộ rõ qua <code>curl -sI</code>:</strong> Nhìn Phần A mục <code>[3]</code>: sau 1,1 giây khi dữ liệu chưa đổi, <code>ETag: &quot;sched-v1&quot;</code> ra <code>REVALIDATED</code>; khi dữ liệu đổi sang <code>v2</code>, nó ra <code>EXPIRED</code>; còn với <code>stale-while-revalidate=5</code>, nó ra <code>UPDATING</code> (trả bản cũ ngay lập tức + tự làm mới nền) rồi 50 ms sau trở lại <code>HIT</code> tươi rói.</li>
  <li><strong>Một bài chia sẻ Facebook có thể đánh sập Cache Rule trong im lặng:</strong> Nhìn dòng 3 so với dòng 4. Khi sinh viên chia sẻ link khoá học lên Facebook hay Zalo, Facebook tự gắn một mã <code>?fbclid=IwAR...</code> khác nhau cho từng cú bấm. Vì Cache Key mặc định của Cloudflare gồm cả chuỗi truy vấn (query string), <strong>tỉ lệ trúng rơi thẳng từ <code>100,0%</code> xuống <code>0,0%</code></strong> và số lượt đập về VPS gốc nhảy vọt từ <code>1</code> lên <strong><code>1.105</code></strong>! Chỉ cần lọc bỏ tham số tiếp thị (<code>utm_*</code>, <code>fbclid</code>, <code>gclid</code>) khỏi Cache Key / bằng Transform Rule, tỉ lệ trúng lập tức hồi phục về <strong><code>100,0%</code></strong> và lượt gọi gốc rơi lại về <strong><code>1</code></strong> (<code>20.675,0 RPS</code>).</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Bẫy &mdash; bật quy tắc &quot;Cache Everything&quot; kèm &quot;Ignore Origin Cache-Control&quot; (bỏ qua header gốc) trên tên miền có người dùng đăng nhập.</strong> Đừng bao giờ ghi đè header gốc trên toàn site! Luôn đặt quy tắc <code>Bypass cache</code> ưu tiên cao hơn cho <code>/api/me/*</code>, <code>/admin/*</code> và mọi request mang cookie phiên (<code>http.cookie contains &quot;session=&quot;</code>), còn đường công khai thì chọn <em>Respect origin Cache-Control</em> để một header <code>private, no-store</code> từ backend luôn là chốt chặn an toàn cuối cùng (như bạn đã chứng minh ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-1-tang-cache">Bài 9.1 Demo 3</a>).</p></div>

<h3>2. Khi <code>nginx</code> nuốt <code>Cache-Control</code> của Next.js (bài học thật của <code>cuongthai.com</code>) và chiếc bẫy <code>Set-Cookie</code> (Demo 2)</h3>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/deploy-vps/learn?lessonSlug=deploy-12-4-cdn-tep-tinh">Deploy VPS 12.4 &mdash; CDN và tệp tĩnh</a> và <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-8-3-nginx-nuot-header">Networking 8.3 &mdash; Khi proxy ghi đè header cache của bạn</a> (cùng <a href="/courses/nginx/learn?lessonSlug=nginx-5-3-ai-quyet-dinh-thoi-han">Nginx 5.3 &mdash; Ai quyết định giữ bao lâu</a>): bạn đã nghe câu chuyện thật ngày 23/08/2026 của <code>cuongthai.com</code> khi <code>next.config.js</code> khai báo cache 1 tuần cho 94 MB tài nguyên 3D dưới <code>/playground/**</code>, nhưng khối <code>location /</code> của <code>nginx</code> lại có <code>proxy_hide_header Cache-Control; add_header Cache-Control &quot;no-store&quot;;</code> &mdash; khiến quy tắc đó chưa từng có hiệu lực một ngày nào. Ở khoá hiệu năng này ta đi sâu hơn: dựng đủ <strong>chuỗi 3 chặng</strong> (<code>Cloudflare Edge &rarr; nginx &rarr; Next.js</code>), soi từng chặng bằng <code>curl -sI</code> thật để bắt quả tang thủ phạm, phơi bày thêm <strong>bẫy <code>Set-Cookie</code></strong>, và đo tải trước/sau khi sửa <code>nginx</code> để thấy mức chênh RPS, <code>p95</code> và băng thông VPS.</p></div>

<p>Hãy tưởng tượng hệ thống production của bạn giống một <strong>cuộc chạy tiếp sức 3 người</strong> chuyền tờ giấy ghi chú <em>&quot;Giữ lại 7 ngày&quot;</em> từ bếp ra quầy ngoài đường. Next.js viết tờ giấy rất đúng rồi đưa cho <code>nginx</code>. Nếu <code>nginx</code> có một khối <code>location /</code> gom chung tất cả, xé tờ giấy của Next.js (<code>proxy_hide_header Cache-Control</code>) rồi dán nhãn đỏ <em>&quot;CẤM LƯU&quot;</em> (<code>add_header Cache-Control &quot;no-store&quot;</code>), thì điểm biên Cloudflare sẽ ngoan ngoãn nghe theo nhãn đỏ đó và trả <code>cf-cache-status: BYPASS</code> cho toàn bộ người dùng!</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Chặng 3 &middot; Next.js gốc (:19733)</span><span class="lz-v">Đọc <code>next.config.js</code> &rarr; phát ra <code>Cache-Control: public, max-age=604800, s-maxage=604800</code>. Đọc tệp cấu hình hay <code>curl :3000</code> đều thấy xanh mướt!</span></div>
<div class="lz-layer"><span class="lz-k">Chặng 2 &middot; nginx Proxy (:19734)</span><span class="lz-v"><strong>Thủ phạm!</strong> Khối <code>location /</code> gom chung chạy <code>proxy_hide_header Cache-Control</code> + <code>add_header Cache-Control &quot;no-store&quot;</code>. <strong>nginx LUÔN thắng Next.js</strong> vì nó đứng gần khách hơn.</span></div>
<div class="lz-layer"><span class="lz-k">Chặng 1 &middot; Cloudflare Edge (:19735)</span><span class="lz-v">Nhận <code>no-store</code> từ nginx (hoặc một <code>Set-Cookie</code> lọt từ middleware) &rarr; từ chối cache &rarr; trả <code>cf-cache-status: BYPASS</code> &rarr; 100% lượt tải 128 KB đập thẳng về VPS!</span></div>
</div>

<p>Demo 2 tái hiện trọn vẹn chuỗi 3 chặng này trên một gói mô hình 3D 128 KB của LabFlow (<code>/models/lab-circuit.bin</code>) cùng một endpoint bảng xếp hạng công khai (<code>/api/public/leaderboard</code>) nơi middleware Express/Next.js vô tình dính thêm <code>Set-Cookie: anon_sid=xyz123</code>. Hãy xem cách ta soi <strong>đủ 3 chặng bằng <code>curl -sI</code> thật</strong>, sửa nginx, rồi đo tải 16 client mô hình đóng trước và sau:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-9-3-cdn/02-nginx-nuot-cache-control-curl.mjs (trích đoạn nginx &amp; Cloudflare Edge 3 chặng)</span>
const nginxProxy = http.createServer(async (req, res) =&gt; {
  const upstream = await proxyFetch(NEXT_PORT, req.url, req.method);
  const outHeaders = { ...upstream.headers };
  delete outHeaders[&#39;transfer-encoding&#39;];

  if (cfg.nginxSwallowsHeader) {
    <span class="tok-comment">// Lỗi thật: location / của nginx xoá Cache-Control từ Next.js và ép no-store</span>
    delete outHeaders[&#39;cache-control&#39;];
    outHeaders[&#39;cache-control&#39;] = &#39;no-store&#39;;
    outHeaders[&#39;x-proxy-layer&#39;] = &#39;nginx-location-root-buggy&#39;;
  } else {
    <span class="tok-comment">// Đã sửa: tách location /models/ để header Next.js đi qua nguyên vẹn</span>
    outHeaders[&#39;x-proxy-layer&#39;] = &#39;nginx-location-models-fixed&#39;;
  }
  if (cfg.nginxStripsPublicCookie &amp;&amp; req.url.startsWith(&#39;/api/public/&#39;)) {
    delete outHeaders[&#39;set-cookie&#39;];
  }
  outHeaders[&#39;content-length&#39;] = String(upstream.body.length);
  res.writeHead(upstream.status, outHeaders);
  res.end(req.method === &#39;HEAD&#39; ? undefined : upstream.body);
});</code></pre>

<p>Chạy Demo 2 trên máy bạn (~5 giây):</p>
<pre><code class="language-bash">node chay/perf-9-3-cdn/02-nginx-nuot-cache-control-curl.mjs</code></pre>

<p>Output chạy thật đo trên máy soạn (macOS arm64, Node v26.8.1, một lần chạy &mdash; máy bạn sẽ khác):</p>

<div class="out">=== DEMO 2: NGINX NUOT CACHE-CONTROL CUA NEXT.JS &amp; BAY SET-COOKIE — SOI 3 CHANG BANG CURL -sI ===
Env: darwin arm64 | Node v26.8.1 | Asset=128 KB (/models/lab-circuit.bin)

--- PHAN A: DIEU TRA 3 CHANG BANG CURL -sI (KHONG DOC CAU HINH ROI TIN!) ---
[TRANG THAI LOI: nginx location / co proxy_hide_header Cache-Control + no-store]
Chang 3 - Next.js (:19733)    =&gt; HTTP/1.1 200 OK | Cache-Control: public, max-age=604800, s-maxage=604800
Chang 2 - nginx   (:19734)    =&gt; HTTP/1.1 200 OK | cache-control: no-store | x-proxy-layer: nginx-location-root-buggy
Chang 1 - CF Edge (:19735) #1 =&gt; HTTP/1.1 200 OK | cache-control: no-store | x-proxy-layer: nginx-location-root-buggy | cf-cache-status: BYPASS | x-bypass-reason: origin-no-store
Chang 1 - CF Edge (:19735) #2 =&gt; HTTP/1.1 200 OK | cache-control: no-store | x-proxy-layer: nginx-location-root-buggy | cf-cache-status: BYPASS | x-bypass-reason: origin-no-store

[DA SUA NGINX: tach location /models/ cho header Next.js di qua nguyen ven]
Chang 2 - nginx   (:19734)    =&gt; HTTP/1.1 200 OK | cache-control: public, max-age=604800, s-maxage=604800 | x-proxy-layer: nginx-location-models-fixed
Chang 1 - CF Edge (:19735) #1 =&gt; HTTP/1.1 200 OK | cache-control: public, max-age=604800, s-maxage=604800 | x-proxy-layer: nginx-location-models-fixed | age: 0 | cf-cache-status: MISS
Chang 1 - CF Edge (:19735) #2 =&gt; HTTP/1.1 200 OK | cache-control: public, max-age=604800, s-maxage=604800 | x-proxy-layer: nginx-location-models-fixed | age: 0 | cf-cache-status: HIT

[BAY PHU: HEADER CACHE-CONTROL DUNG NHUNG APP VO TINH GUI SET-COOKIE]
Truoc khi go Set-Cookie =&gt; HTTP/1.1 200 OK | cache-control: public, max-age=60, s-maxage=300 | x-proxy-layer: nginx-location-models-fixed | set-cookie: anon_sid=xyz123; Path=/; HttpOnly | cf-cache-status: BYPASS | x-bypass-reason: origin-set-cookie
Sau khi go Set-Cookie #1=&gt; HTTP/1.1 200 OK | cache-control: public, max-age=60, s-maxage=300 | x-proxy-layer: nginx-location-models-fixed | age: 0 | cf-cache-status: MISS
Sau khi go Set-Cookie #2=&gt; HTTP/1.1 200 OK | cache-control: public, max-age=60, s-maxage=300 | x-proxy-layer: nginx-location-models-fixed | age: 0 | cf-cache-status: HIT

--- PHAN B: DO TAI /models/lab-circuit.bin (128 KB, MO HINH DONG 16 CLIENT, 1200ms, ORIGIN=6ms) ---
Trang thai nginx                     |      RPS |  p50 ms |  p95 ms | Origin hit | Origin Egress | Hit Ratio
-------------------------------------+----------+---------+---------+------------+---------------+----------
1. Loi (nginx nuot -&gt; CF BYPASS)     |   1251.0 |   12.38 |   15.97 |       1499 |     187.38 MB |      0.0%
2. Da sua (nginx giu -&gt; CF HIT)      |   9722.4 |    1.50 |    2.59 |          1 |       0.13 MB |    100.0%

=&gt; Sua dung location nginx: RPS tang 7.8x, p95 giam 6.2x, bang thong VPS giam 187.38 MB -&gt; 0.13 MB (1499x)!</div>

<p>Nhìn số đo ở Phần B &mdash; chỉ một khối <code>location /</code> cấu hình sai trong nginx đã gây thiệt hại lớn tới mức nào:</p>
<ul>
  <li><strong>Trước khi sửa nginx (<code>CF BYPASS</code>):</strong> Mọi request đều xuyên thẳng qua Cloudflare về VPS: <strong><code>1.499</code> lượt gọi gốc</strong> và <strong><code>187,38 MB</code> băng thông ra khỏi VPS chỉ trong 1,2 giây</strong>, ghìm thông lượng ở <code>1.251,0 RPS</code> và kéo <code>p95</code> lên <code>15,97 ms</code>.</li>
  <li><strong>Sau khi tách khối <code>location /models/</code> sạch (<code>CF HIT</code>):</strong> Thông lượng nhảy vọt <strong>7,8&times;</strong> (<code>9.722,4 RPS</code>), <code>p95</code> giảm <strong>6,2&times;</strong> (<code>2,59 ms</code>), lượt gọi gốc sụp từ <strong><code>1.499 &rarr; 1</code></strong>, và băng thông VPS tụt từ <strong><code>187,38 MB &rarr; 0,13 MB</code> (giảm 1.499&times;!)</strong>.</li>
  <li><strong>Sát thủ thầm lặng mang tên <code>Set-Cookie</code>:</strong> Nhìn <code>/api/public/leaderboard</code> ở Phần A. Ngay cả khi <code>Cache-Control: public, max-age=60, s-maxage=300</code> tới Cloudflare nguyên vẹn, chỉ cần một header <code>set-cookie: anon_sid=xyz123</code> do middleware session/CSRF toàn cục của Express vô tình phát ra là Cloudflare lập tức ép <code>cf-cache-status: BYPASS</code> (vì nếu cache phản hồi có <code>Set-Cookie</code>, CDN sẽ phát cookie của người này cho hàng nghìn người khác!). Cách sửa đúng là gỡ middleware session khỏi các route công khai trong Express/Next.js &mdash; tuyệt đối không xoá mù <code>Set-Cookie</code> trên các route cần đăng nhập!</li>
</ul>

<p>Trong tệp <code>nginx.conf</code> production thật, đây là sự đối lập giữa khối gom chung bị lỗi và khối đã tách sạch (<em>đoạn cấu hình nginx minh hoạ &mdash; không chạy trực tiếp trong bài vì máy soạn không cài <code>nginx</code>; hành vi nuốt header qua chuỗi 3 chặng tương đương đã chạy thật ở Demo 2 phía trên</em>):</p>

<pre><code class="language-text"># /etc/nginx/sites-available/cuongthai.com (minh hoạ — không chạy trực tiếp trong bài)

# BẢN LỖI: nuốt sạch Cache-Control của Next.js trên /models/ hoặc /playground/
location / {
    proxy_pass http://127.0.0.1:3000;
    proxy_hide_header Cache-Control;
    add_header Cache-Control "no-store";
}

# BẢN ĐÚNG: tách khối location tiền tố riêng để header của Next.js đi qua nguyên vẹn
location ^~ /_next/static/ {
    proxy_pass http://127.0.0.1:3000;
    # Không có proxy_hide_header ở đây! Next.js gửi public, max-age=31536000, immutable
}

location ^~ /models/ {
    proxy_pass http://127.0.0.1:3000;
    # Giữ nguyên Cache-Control: public, max-age=604800, s-maxage=604800 từ Next.js
}</code></pre>

<div class="note-ct"><p><strong>Bài học thật của <code>cuongthai.com</code> (luật bất di bất dịch):</strong> Trên VPS 6 GB chạy Cloudflare &rarr; nginx &rarr; Docker Compose (Next.js + Express + PostgreSQL + Redis), <strong>nginx luôn thắng Next.js</strong>. Hơn nữa, với một VPS nhỏ, tệp tĩnh/media lớn vốn thuộc về <strong>Cloudflare R2</strong> (không tính phí băng thông ra, phát qua CDN Cloudflare; xem thêm <a href="/courses/object-storage/learn?lessonSlug=os-3-2-cache">Object Storage 3.2</a>) thì càng không nên chảy qua nginx của VPS &mdash; còn bất kỳ route Next.js nào đi qua nginx đều phải được kiểm bằng <code>curl -sI</code> qua tên miền công khai sau mỗi lần sửa! Và đừng quên thêm một giới hạn thật của <code>cuongthai.com</code>: Cloudflare cắt đứt mọi request chờ máy gốc quá <strong>~100&ndash;125 giây</strong> bằng lỗi <strong>HTTP 524</strong>, nên các việc AI chạy lâu phải dùng stream hoặc chạy nền chứ không được giữ kết nối CDN mở lâu.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy &mdash; đọc tệp <code>next.config.js</code> hay code Express rồi tin rằng &quot;đã bật cache CDN rồi!&quot; mà không chạy <code>curl -sI</code> qua tên miền công khai.</strong> Giữa code của bạn và trình duyệt khách có tới ba lớp có thể vô hiệu hoá header cache: middleware Express (vô tình gắn <code>Set-Cookie</code> hay <code>Vary: Cookie</code>), <code>nginx</code> (<code>proxy_hide_header</code> / <code>add_header</code>), và Cloudflare Cache Rules (mặc định <code>DYNAMIC</code> với HTML/JSON). Chỉ cần một lớp lệch là tỉ lệ trúng rơi về 0%. Không bao giờ đọc cấu hình rồi tin &mdash; luôn đo từ cửa trước!</p></div>

<h3>3. Tỉ lệ trúng trên nhiều điểm biên (Multi-POP Hit Ratio) và Tiered Cache: vì sao nhiều POP nhân số lượt đập vào VPS &mdash; và tầng chắn Upper-Tier cứu thế nào (Demo 3)</h3>

<p>Đây là một cái bẫy rất tinh vi khiến nhiều lập trình viên đã đi làm vẫn bất ngờ. Bạn ngồi ở Hà Nội gõ <code>curl -sI</code> hai lần: lần 1 ra <code>MISS</code>, lần 2 ra <code>HIT</code>. Bạn mừng thầm: <em>&quot;Ngon rồi, tỉ lệ trúng 100%!&quot;</em> Thế nhưng khi web đón người dùng cả nước hoặc quốc tế, CPU của VPS và PostgreSQL vẫn bị giã đều!</p>

<p><strong>Vì sao? Vì mỗi điểm biên POP của Cloudflare có một bộ đệm độc lập riêng!</strong> Hãy tưởng tượng 12 quầy phở vệ tinh rải từ Hà Nội, TP.HCM, Singapore, Tokyo, Frankfurt tới San Jose. Khi một sinh viên ở Hà Nội mở Bài 9.3, quầy Hà Nội chạy về bếp VPS một lần (<code>MISS</code>) rồi lưu lại. Một phút sau, một sinh viên ở TP.HCM mở đúng Bài 9.3 đó: kệ của quầy TP.HCM đang <em>trống trơn</em>, nên nó lại chạy về bếp VPS lần nữa (<code>MISS</code>)! Nhân lên 12 (hoặc hơn 300) POP toàn cầu và 20 bài học phổ biến, một CDN &quot;phẳng&quot; (flat CDN) sẽ tạo ra tới <strong><code>12 &times; 20 = 240</code> lượt đập thẳng vào VPS</strong> ngay cả trước khi bộ đệm kịp ấm!</p>

<p><strong>Tiered Cache</strong> (cache phân tầng của Cloudflare) giải quyết đúng nỗi đau này bằng cách chèn một tầng <strong>Upper-Tier Shield POP</strong> (điểm biên tầng trên làm lá chắn) đứng giữa toàn bộ các Lower-Tier Edge POP (điểm biên tầng dưới gần khách) và VPS gốc của bạn:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">CDN phẳng (Tắt Tiered Cache)</div><div class="lz-nsub">12 điểm biên POP tầng dưới tự trượt độc lập &rarr; cả 12 đều gọi thẳng về VPS &rarr; <strong><code>12 &times; N</code> lượt gọi gốc</strong> cho <code>N</code> trang, tỉ lệ chặn tải thấp, và khách ở mỗi POP mới đều phải chờ trọn độ trễ về VPS gốc.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Bật Tiered Cache (Smart / Regional Tiered Cache)</div><div class="lz-nsub">Khi một POP tầng dưới (ví dụ Tokyo, London, TP.HCM) bị <code>MISS</code>, nó hỏi <strong>Upper-Tier Shield POP</strong> trước (chỉ tốn ~3 ms qua mạng trục Cloudflare). Chỉ khi tầng trên CŨNG trượt thì mới có ĐÚNG 1 request về VPS &rarr; lượt gọi gốc sụp từ <strong><code>12 &times; N</code> xuống <code>1 &times; N</code>!</strong></div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Biết rõ mặt trái (URL độc nhất 100%, không lặp lại)</div><div class="lz-nsub">Nếu một URL chỉ được gọi <em>đúng một lần duy nhất</em> trên toàn thế giới (tìm kiếm hiếm, mã dùng một lần), việc ghé qua Upper-Tier Shield luôn trượt và tốn thêm <strong>+1 chặng mạng (+3&ndash;5 ms)</strong> mà không giảm được lượt gọi gốc nào!</div></div></div>
</div>

<p>Đồng thời, hãy phân biệt thật rạch ròi hai chỉ số mà các đội rất hay gọi nhầm lẫn nhau:</p>
<ul>
  <li><strong>Edge Hit Ratio (tỉ lệ trúng tại biên tầng dưới)</strong> = <code>Edge HIT / Tổng request</code>: bao nhiêu phần trăm request xong ngay tại POP gần người dùng nhất.</li>
  <li><strong>Origin Offload (tỉ lệ chặn tải khỏi máy gốc)</strong> = <code>(Tổng request &minus; Lượt chạm gốc) / Tổng request</code>: bao nhiêu phần trăm lưu lượng <em>không bao giờ chạm tới VPS của bạn</em> (gồm cả Edge HIT lẫn Upper-Tier Shield HIT). Với một VPS 6 GB như <code>cuongthai.com</code>, <strong>Origin Offload</strong> mới là con số quyết định PostgreSQL có đứng vững lúc cao điểm hay không!</li>
</ul>

<p>Hãy đo cả mặt thắng áp đảo (Phần A: 720 request rải trên 12 POP cho 20 bài học công khai) lẫn mặt trái (Phần B: 120 URL độc nhất 100% không bao giờ lặp lại) trong <strong>Demo 3</strong> (<em>lưu ý: vì Demo 3 chạy cục bộ trên <code>127.0.0.1</code>, ta giả lập minh bạch thời gian gốc <code>ORIGIN_WORK_MS = 25 ms</code> và chặng mạng trục lên tầng chắn <code>UPPER_HOP_MS = 3 ms</code>; số WAN thật tuỳ khoảng cách địa lý giữa POP và VPS của bạn</em>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-9-3-cdn/03-tiered-cache-va-hit-ratio.mjs (trích đoạn 12 POP &amp; Upper-Tier Shield)</span>
const POPS = [&#39;HAN&#39;, &#39;SGN&#39;, &#39;SIN&#39;, &#39;NRT&#39;, &#39;HKG&#39;, &#39;SYD&#39;, &#39;FRA&#39;, &#39;LHR&#39;, &#39;AMS&#39;, &#39;IAD&#39;, &#39;SJC&#39;, &#39;LAX&#39;];
const ORIGIN_WORK_MS = 25; <span class="tok-comment">// Giả lập thời gian xử lý + RTT về VPS gốc</span>
const UPPER_HOP_MS = 3;    <span class="tok-comment">// Giả lập chặng mạng trục Lower-Tier POP -&gt; Upper-Tier Shield</span>

<span class="tok-comment">// Khi POP tầng dưới trượt: bật Tiered Cache thì hỏi UPPER_PORT, tắt thì đi thẳng ORIGIN_PORT</span>
const upstreamPort = state.tieredEnabled ? UPPER_PORT : ORIGIN_PORT;</code></pre>

<p>Chạy Demo 3 trên máy bạn (~4 giây):</p>
<pre><code class="language-bash">node chay/perf-9-3-cdn/03-tiered-cache-va-hit-ratio.mjs</code></pre>

<p>Output chạy thật đo trên máy soạn (macOS arm64, Node v26.8.1, một lần chạy &mdash; máy bạn sẽ khác):</p>

<div class="out">=== DEMO 3: MULTI-POP HIT RATIO &amp; TIERED CACHE (UPPER-TIER SHIELD) ===
Env: darwin arm64 | Node v26.8.1 | 12 POP doc lap | Page=32 KB
Gia lap do tre: Origin=25ms, Upper-Tier hop=3ms | 12 luong dong thoi

--- PHAN A: 720 REQUEST / 20 BAI HOC RAI TREN 12 POP (MO HINH DONG, CONCURRENCY=12) ---
Che do CDN                  | Edge HIT | Upper HIT | Origin Hit | Origin MB | Offload | p50 ms | p95 ms
----------------------------+----------+-----------+------------+-----------+---------+--------+-------
1. Flat CDN (khong Tiered)  |      480 |         0 |        240 |   7.50 MB |   66.7% |   1.08 |  29.74
2. Tiered Cache (1 Shield)  |      480 |       220 |         20 |   0.63 MB |   97.2% |   0.72 |   5.50

=&gt; Tiered Cache giam luot dap vao VPS goc tu 240 xuong 20 (giam 12.0x)!
=&gt; Ty le chan tai khoi VPS (Origin Offload) tang 66.7% -&gt; 97.2%, p95 giam 29.74ms -&gt; 5.50ms (5.4x)!

--- PHAN B: MAT TRAI (120 URL DOC NHAT 100%, KHONG BAO GIO LAP LAI) ---
Flat CDN (khong Tiered)  | Origin Hit=120 | p50=27.46ms | p95=28.99ms
Tiered Cache (1 Shield)  | Origin Hit=120 | p50=31.88ms | p95=33.36ms (+4.41ms hop Upper-Tier)</div>

<p>Đọc song song Phần A và Phần B &mdash; từng con số cộng lại khớp tuyệt đối (<code>480 + 220 + 20 = 720</code>):</p>
<ul>
  <li><strong>Phần A (Trang công khai có lặp lại trên 12 POP):</strong> Để ý <code>Edge HIT</code> ở tầng dưới giữ nguyên <code>480</code> ở cả hai chế độ &mdash; nhưng bật Tiered Cache đã chặn đứng tới <strong><code>220</code></strong> trong số <code>240</code> cú trượt của các POP tầng dưới ngay tại Upper-Tier Shield! Lượt gọi về VPS gốc giảm mạnh <strong>12,0&times;</strong> (<code>240 &rarr; 20</code>), băng thông gốc giảm <strong>12,0&times;</strong> (<code>7,50 MB &rarr; 0,63 MB</code>), <strong>Origin Offload tăng vọt từ <code>66,7% &rarr; 97,2%</code></strong>, và vì chỉ còn <code>20 / 720 = 2,8%</code> (dưới ngưỡng <code>5%</code>!) phải đi tới VPS gốc, <strong><code>p95</code> tụt 5,4&times; từ <code>29,74 ms</code> xuống chỉ còn <code>5,50 ms</code>!</strong></li>
  <li><strong>Phần B (120 URL độc nhất 100%, không lặp lại):</strong> Khi không có URL nào được hỏi lần thứ hai, Tiered Cache vẫn đẩy đủ <code>120</code> lượt về gốc và phải trả thêm <strong><code>+4,41 ms</code></strong> độ trễ (<code>p50: 27,46 &rarr; 31,88 ms</code>, <code>p95: 28,99 &rarr; 33,36 ms</code>) cho chặng ghé qua Upper-Tier. Đó là lý do trên Cloudflare ta bật <strong>Smart Tiered Cache Topology</strong> (tự chọn POP tầng trên có độ trễ thấp nhất tới VPS của bạn) và chỉ cache đường công khai trong khi cho đường cá nhân đi thẳng <code>BYPASS</code>.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy &mdash; bật Tiered Cache trong khi Cache Rules còn thiếu hoặc bị <code>nginx</code> / <code>Set-Cookie</code> làm hỏng.</strong> Tiered Cache chỉ giữ hộ được những phản hồi mà Cloudflare <em>được phép cache</em>! Nếu trang công khai của bạn vẫn đang trả <code>DYNAMIC</code> hay <code>BYPASS</code>, Tiered Cache giảm được đúng <code>0</code> lượt gọi gốc. Luôn sửa Cache Rules + header gốc trước (kiểm chứng ra <code>HIT</code> bằng <code>curl -sI</code>), <em>sau đó</em> mới bật Tiered Cache để nhân tỉ lệ Origin Offload trên nhiều POP.</p></div>

<h3>4. Đo bằng <code>curl -I</code>, không đọc cấu hình rồi tin</h3>

<p>Dù bạn đang làm đồ án nhóm, gỡ lỗi <code>cuongthai.com</code> lúc nửa đêm, hay kiểm thử phát hành lúc thực tập ở một công ty outsourcing, hãy giữ đúng một kỷ luật sắt: <strong>một quy tắc cache chưa hề tồn tại cho tới khi hai lệnh <code>curl -sI</code> liên tiếp qua cửa trước công khai chứng minh nó hoạt động!</strong></p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước kiểm 1</span><span class="lz-t">Route công khai &times; 2 lần</span><span class="lz-d">Chạy <code>curl -sI</code> hai lần liên tiếp vào URL công khai. Xác nhận <code>MISS &rarr; HIT</code>, <code>age</code> tăng dần, <code>cache-control</code> chuẩn và <strong>không có <code>set-cookie</code></strong>.</span></div>
<div class="lz-step"><span class="lz-k">Bước kiểm 2</span><span class="lz-t">Thử tham số tiếp thị</span><span class="lz-d">Gọi lại đúng URL đó kèm <code>?fbclid=test123</code>. Nếu nó lật từ <code>HIT</code> về <code>MISS</code> nghĩa là Cache Key vẫn đang bị query string phá vỡ!</span></div>
<div class="lz-step"><span class="lz-k">Bước kiểm 3</span><span class="lz-t">An toàn route riêng tư</span><span class="lz-d">Chạy <code>curl -sI</code> kèm cookie phiên thử vào <code>/api/me/*</code>. Xác nhận <code>cf-cache-status: BYPASS</code> hoặc <code>DYNAMIC</code> và <code>cache-control: private, no-store</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước kiểm 4</span><span class="lz-t">Cô lập 3 chặng khi lệch</span><span class="lz-d">Nếu Bước 1 sai, <code>curl -sI</code> thẳng vào Next.js (<code>:3000</code>), rồi nginx (<code>:80</code>), rồi tên miền Cloudflare để chỉ mặt đúng chặng làm biến dạng header.</span></div>
</div>

<p>Giữ sẵn <strong>bảng lệnh <code>curl -sI</code> kiểm toán CDN</strong> này trong sổ tay (<em>lệnh minh hoạ cho tên miền của chính bạn hoặc lab cục bộ &mdash; không gọi mạng ngoài trong bài; đúng cú pháp lọc header <code>curl -sI</code> này đã chạy thật trên <code>127.0.0.1</code> ở Demo 1 &amp; 2</em>):</p>

<pre><code class="language-bash"># 1. Chỉ in đúng các header quan trọng (chạy 2 lần: kỳ vọng MISS -&gt; HIT)
curl -sI "https://your-domain.example/courses/perf-9-3" &#92;
  | grep -iE "^HTTP/|cache-control:|cf-cache-status:|age:|vary:|set-cookie:|etag:|cf-ray:"

# 2. Kiểm tra ?fbclid= có phá vỡ Cache Key hay không (kỳ vọng HIT nếu đã chuẩn hoá!)
curl -sI "https://your-domain.example/courses/perf-9-3?fbclid=verify_key_001" &#92;
  | grep -iE "^HTTP/|cf-cache-status:|age:"

# 3. Xác minh route riêng tư TUYỆT ĐỐI không cache ở biên (kỳ vọng BYPASS hoặc DYNAMIC)
curl -sI -H "Cookie: session=staging_test_token" "https://your-domain.example/api/me/bookings" &#92;
  | grep -iE "^HTTP/|cache-control:|cf-cache-status:"

# 4. Cô lập từng chặng ngay trên VPS khi Cloudflare bất ngờ trả BYPASS
curl -sI http://127.0.0.1:3000/models/lab-circuit.bin | grep -iE "cache-control:|set-cookie:"
curl -sI -H "Host: your-domain.example" http://127.0.0.1:80/models/lab-circuit.bin | grep -iE "cache-control:|set-cookie:"

# Lưu ý trên Windows PowerShell 5.1: &#96;curl&#96; là bí danh của Invoke-WebRequest nên không hiểu -I.
# Luôn gõ rõ &#96;curl.exe -sI ...&#96; trên Windows!</code></pre>

<p>Chú ý header <code>cf-ray</code> ở Lệnh 1 (ví dụ <code>cf-ray: 8f1a2b3c4d5e6f70-HAN</code>): 3 chữ cái mã sân bay ở cuối (<code>HAN</code>, <code>SGN</code>, <code>SIN</code>) cho biết <strong>đúng điểm biên POP nào vừa trả lời bạn</strong>! Nhờ đó bạn hiểu ngay vì sao đo ở Hà Nội rồi chạy kiểm từ CI ở Mỹ lại thấy mỗi nơi <code>MISS</code> một lần (xem thêm <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-13-3-cdn-proxy">Đọc log từ A&ndash;Z 13.3 &mdash; Log CDN và reverse proxy</a> để tra <code>CF-Ray</code> và IP thật của khách trong log nginx).</p>

<p>Và đây là mẫu <strong>biểu thức Cache Rule của Cloudflare</strong> (<em>Caching &rarr; Cache Rules</em>) an toàn cho một web Next.js + Express giống LabFlow hoặc <code>cuongthai.com</code> (<em>cấu hình minh hoạ &mdash; áp dụng trên bảng điều khiển Cloudflare</em>):</p>

<pre><code class="language-text"># Luật 1 (Ưu tiên 1 - An toàn trước): Bỏ qua cache với mọi route đăng nhập &amp; riêng tư
When:  (starts_with(http.request.uri.path, "/api/me/"))
    or (starts_with(http.request.uri.path, "/admin/"))
    or (http.cookie contains "session=")
Then:  Cache eligibility = Bypass cache

# Luật 2 (Ưu tiên 2 - Trang công khai &amp; API đọc): Bật cache + Tôn trọng gốc
When:  (starts_with(http.request.uri.path, "/courses/"))
    or (starts_with(http.request.uri.path, "/api/public/"))
Then:  Cache eligibility = Eligible for cache
       Edge TTL = Use cache-control header if present, bypass cache if not
       Browser TTL = Respect origin TTL
       Cache Key (hoặc URL Rewrite Rule trước đó): lọc bỏ utm_*, fbclid, gclid</code></pre>

<h3>5. Nếu&hellip; thì sao? Góc kẻ xấu và sự cố thật</h3>

<h4>Ba tình huống &quot;Nếu&hellip; thì sao?&quot; hay gặp khi vận hành</h4>
<ul>
  <li><strong>Nếu bạn sửa gấp nội dung trong khi Edge TTL đang đặt 7 ngày thì sao?</strong> Như đã học ở <a href="/courses/deploy-vps/learn?lessonSlug=deploy-12-4-cdn-tep-tinh">Deploy VPS 12.4</a> và <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-8-3-cache">Debug có phương pháp 8.3 &mdash; Trạng thái cũ</a>, với tệp tĩnh (JS/CSS/mô hình 3D/media trên R2) luôn đổi tên tệp hoặc tiền tố (<code>v1 &rarr; v2</code> hoặc mã băm nội dung) vì nút Purge của Cloudflare chỉ xoá được ở biên chứ <em>không</em> chạm vào trình duyệt của khách nếu bạn đã gửi <code>immutable</code>! Với HTML/JSON, giữ Browser <code>max-age</code> ngắn (<code>0&ndash;60 giây</code>), đặt CDN <code>s-maxage</code> dài hơn (<code>300&ndash;3600 giây</code>), rồi gọi API Purge đúng URL hoặc Cache-Tag ngay khi xuất bản bản mới.</li>
  <li><strong>Nếu ai đó bấm &quot;Purge Everything&quot; (xoá sạch toàn bộ cache) ngay giữa giờ cao điểm thì sao?</strong> Mọi POP đồng loạt trượt cache và xả thẳng về PostgreSQL trên VPS (một cơn giẫm đạp CDN toàn cầu!). Không bao giờ bấm <em>Purge Everything</em> trên production đông khách trừ khi xử lý sự cố rò rỉ dữ liệu; chỉ purge đúng URL/tiền tố đã đổi, bật sẵn Tiered Cache để tầng chắn gom request trùng, và kết hợp <code>stale-while-revalidate</code> + singleflight Redis (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-2-neu-da-hoc-redis">Bài 9.2</a>).</li>
  <li><strong>Nếu VPS gốc bị nghẽn đúng lúc cache nguội thì sao?</strong> Hãy nhớ <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-8-4-gioi-han-cdn">Networking 8.4</a> và giới hạn thật của <code>cuongthai.com</code>: Cloudflare tự ngắt kết nối chờ máy gốc sau <strong>~100&ndash;125 giây</strong> bằng <strong>lỗi 524 (A Timeout Occurred)</strong>. Thêm <code>stale-if-error=300</code> giúp CDN phát tạm bản cũ cho các trang công khai trong lúc gốc khựng vài phút thay vì ném trang lỗi trắng xoá vào mặt người dùng.</li>
</ul>

<h4>Góc kẻ xấu: ba đòn đánh nhắm vào cache CDN &mdash; và cách phòng</h4>
<ol>
  <li><strong>Cache-Busting HTTP Flood (lũ HTTP phá cache kiểu <code>?cb=random_982341</code>):</strong> Kẻ tấn công gắn một tham số truy vấn ngẫu nhiên vào từng request GET (y hệt Demo 1 dòng 3!) để ép 100% request thành <code>cf-cache-status: MISS</code> rồi đánh gục CPU VPS và connection pool PostgreSQL. <strong>Cách phòng:</strong> chuẩn hoá hoặc bỏ qua tham số truy vấn lạ trong Cache Rules trên các trang công khai, bật Tiered Cache, và đặt rate limiting / luật WAF quản lý (bạn sẽ học kỹ ở <a href="/courses/ddos-protection">DDoS Protection</a>).</li>
  <li><strong>Đánh thẳng vào IP gốc (Direct-to-Origin IP Bypass):</strong> Nếu kẻ xấu mò ra IP thật của VPS (qua lịch sử DNS cũ, header email, hoặc log bị lộ), chúng bắn thẳng tới <code>http://&lt;IP_VPS&gt;</code> &mdash; bỏ qua sạch sẽ Cache Rules, Tiered Cache lẫn lớp chống DDoS của Cloudflare! <strong>Cách phòng:</strong> khoá tường lửa VPS (<code>ufw</code> / security group) sao cho cổng <code>80/443</code> <em>chỉ</em> nhận kết nối từ dải IP chính thức của Cloudflare (hoặc dùng Cloudflare Tunnel / Authenticated Origin Pulls &mdash; bạn sẽ học kỹ cách khoá origin ở <a href="/courses/ddos-protection">DDoS Protection</a>).</li>
  <li><strong>Đầu độc cache (Web Cache Poisoning) qua header không nằm trong Cache Key:</strong> Nếu backend tin mù quáng vào một header không thuộc Cache Key như <code>X-Forwarded-Host</code> hay <code>X-Original-URL</code> để ghép đường dẫn trong HTML trả về, kẻ xấu chỉ cần gửi 1 request độc lúc <code>MISS</code> là Cloudflare lưu luôn trang chứa link giả đó và phát dạng <code>HIT</code> cho hàng nghìn người dùng vô tội! <strong>Cách phòng:</strong> không bao giờ ghép URL từ header không tin cậy; cấu hình nginx ghi đè rõ ràng <code>Host</code> và <code>X-Forwarded-*</code> từ nguồn tin cậy.</li>
</ol>

<h4>Sự cố thật đáng nhớ</h4>
<ul>
  <li><strong><code>cuongthai.com</code> (23/08/2026 &mdash; ghi lại trong <a href="/courses/deploy-vps/learn?lessonSlug=deploy-12-4-cdn-tep-tinh">Deploy VPS 12.4</a>):</strong> <code>next.config.js</code> khai cache 1 tuần cho 94 MB tài nguyên 3D dưới <code>/playground/**</code>, nhưng <code>location /</code> của <code>nginx</code> âm thầm gỡ <code>Cache-Control</code> rồi dán <code>no-store</code>. Bài học: <em>nginx luôn thắng Next.js; mọi cấu hình cache đều phải kiểm từ bên ngoài bằng <code>curl -sI</code>.</em></li>
  <li><strong>Sự cố Cloudflare toàn cầu (18/11/2025 &mdash; postmortem chính thức):</strong> Lúc 11:05 UTC, một thay đổi quyền truy cập CSDL ClickHouse khiến truy vấn tạo tệp &quot;feature file&quot; của Bot Management trả dòng trùng, làm tệp phình gần gấp đôi rồi lan khắp mạng. Tệp vượt trần cấp phát trước 200 feature trong proxy lõi FL2 (viết bằng Rust, gặp lỗi <code>unwrap()</code> không xử lý), gây lỗi 5xx diện rộng từ 11:20 UTC tới khoảng 14:30 UTC mới gần bình thường (hồi phục hoàn toàn 17:06 UTC). <strong>Bài học:</strong> CDN là đòn bẩy hiệu năng khổng lồ nhưng cũng là cửa ngõ quan trọng trước web của bạn &mdash; luôn tách giám sát 5xx tại biên với 5xx tại gốc, giữ máy gốc khoẻ ngay cả khi mất cache, và kiểm tra mọi tệp cấu hình tự sinh như dữ liệu người dùng nhập. (Bạn cũng sẽ học kỹ vụ Cloudflare 02/07/2019 do regex WAF làm CPU 100% ở <a href="/courses/incident-response">Incident Response</a>.)</li>
</ul>

<h3>6. Ở công ty làm thế nào</h3>

<p>Ở công ty sản phẩm hay hệ thống tải lớn, cache CDN không bao giờ là vài cú bấm tay thiếu kiểm soát trên giao diện web:</p>
<ol>
  <li><strong>Quản lý quy tắc bằng mã và có người duyệt PR:</strong> Cloudflare Cache Rules và khối <code>location</code> nginx đều nằm trong Git (thường quản lý bằng Terraform/OpenTofu &mdash; bạn sẽ học kỹ ở <a href="/courses/infrastructure-as-code">Infrastructure as Code</a>), qua bước review giống code ứng dụng để không ai vô tình cache <code>/api/me/*</code>.</li>
  <li><strong>Chốt kiểm <code>curl -sI</code> tự động sau deploy trong CI:</strong> Giống cửa smoke-test của <code>cuongthai.com</code> chặn mọi bản deploy trả 404, các đội chuyên nghiệp chạy thêm 5 giây kiểm header ngay sau deploy: route tĩnh/bài học công khai phải ra <code>cf-cache-status: HIT</code> ở lượt 2, gắn <code>?fbclid=smoke</code> vẫn phải <code>HIT</code>, còn route đăng nhập phải ra <code>BYPASS</code>/<code>DYNAMIC</code> + <code>private, no-store</code>.</li>
  <li><strong>Tôn trọng điều khoản nhà cung cấp và đo an toàn:</strong> Nhớ <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Bài 0.2</a>: không bắn tải lớn qua Cloudflare production nếu chưa kiểm điều khoản gói và báo trước &mdash; lưu lượng giả lập mạnh có thể kích hoạt lớp chống DDoS của Cloudflare và làm méo số đo! Hãy load test gốc trên staging, còn tầng CDN thì kiểm chứng bằng chuỗi <code>curl -sI</code>, bài đo có kiểm soát và số liệu phân tích lưu lượng thật.</li>
  <li><strong>Báo cáo trước/sau và bảng SLO gửi tech lead:</strong> Đặt <strong>Origin Offload %</strong>, <strong>Edge Hit Ratio %</strong>, <strong>Origin RPS &amp; băng thông ra</strong> cạnh <strong><code>p95/p99</code></strong> trên cùng một bảng Grafana (bạn sẽ học cách đo nguội/ấm và bóc tách tỉ lệ trúng theo từng endpoint ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-4-do-cache">Bài 9.4</a>, trước khi xuống tầng mạng/proxy keep-alive &amp; timeout dây chuyền ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-4-mang-nginx">Bài 10.4</a> và vận hành ngày cao điểm ở <a href="/courses/van-hanh-he-thong-lon">Vận hành hệ thống lớn</a>).</li>
</ol>

<h3>7. Phỏng vấn viên sẽ hỏi</h3>

<ol>
  <li><strong>[Intern / Fresher] &quot;Bên anh bật Cloudflare cho API Express và trả <code>Cache-Control: public, max-age=60</code> ở <code>/api/public/rooms</code>, nhưng chạy <code>curl -I</code> vẫn ra <code>cf-cache-status: DYNAMIC</code>. Tại sao?&quot;</strong>
    <br><em>Trả lời mẫu:</em> Mặc định Cloudflare chỉ cache các đuôi tệp tĩnh (<code>.js</code>, <code>.css</code>, ảnh, font) và coi mọi trang HTML hay JSON không có đuôi tĩnh là <code>DYNAMIC</code>. Muốn cache <code>/api/public/rooms</code> ở biên, phải tạo một <strong>Cache Rule</strong> đánh dấu đường dẫn đó là <code>Eligible for cache</code> và chọn tôn trọng <code>Cache-Control</code> từ máy gốc.
    <br><em>Câu hỏi đào sâu &quot;vì sao?&quot;:</em> &quot;Sao Cloudflare không tự động cache mọi phản hồi <code>200 OK</code> HTML/JSON cho nhanh?&quot; &rarr; Vì rất nhiều backend quên đặt <code>private, no-store</code> cho trang đã đăng nhập; cache mặc định sẽ làm rò rỉ dữ liệu cá nhân giữa các người dùng.
    <br><em>Lỗi trả lời hay gặp:</em> Đổ lỗi cho cache trình duyệt hoặc khuyên bấm &quot;Purge Everything&quot; mà không nhận ra <code>DYNAMIC</code> nghĩa là URL đó chưa hề đủ điều kiện để vào cache.
  </li>
  <li><strong>[1&ndash;2 năm Backend] &quot;Trong <code>next.config.js</code> ghi rõ <code>Cache-Control: public, max-age=604800</code>, nhưng ngoài Cloudflare lại ra <code>cf-cache-status: BYPASS</code>. Bạn điều tra theo thứ tự nào?&quot;</strong>
    <br><em>Trả lời mẫu:</em> Không tin tệp cấu hình &mdash; cô lập từng chặng bằng <code>curl -sI</code>: (1) <code>curl -sI</code> thẳng vào Next.js trên localhost để chắc chắn app phát đúng header và không dính <code>Set-Cookie</code>; (2) <code>curl -sI</code> qua nginx cục bộ để xem khối <code>location /</code> có <code>proxy_hide_header Cache-Control</code> + <code>add_header Cache-Control &quot;no-store&quot;</code> không; (3) <code>curl -sI</code> qua tên miền Cloudflare để kiểm <code>Cache-Control</code>, <code>Set-Cookie</code>, <code>Vary</code> và <code>cf-cache-status</code> cuối cùng.
    <br><em>Câu hỏi đào sâu &quot;vì sao?&quot;:</em> &quot;Nếu <code>Cache-Control</code> qua nginx vẫn đẹp nguyên mà Cloudflare VẪN báo <code>BYPASS</code> thì sao?&quot; &rarr; Kiểm tra ngay phản hồi có dính header <code>Set-Cookie</code> (do middleware session/CSRF chạy nhầm lên route công khai) hoặc có Cache Rule ưu tiên cao hơn đang đặt Bypass không!
    <br><em>Lỗi trả lời hay gặp:</em> Chỉ đọc <code>next.config.js</code> rồi đoán, hoặc đề xuất bật &quot;Ignore Origin Cache-Control&quot; toàn site (cực nguy hiểm vì dễ làm lộ dữ liệu cá nhân thay vì sửa đúng chỗ ở nginx/middleware).
  </li>
  <li><strong>[2&ndash;3 năm Full-stack / Backend] &quot;Trang khoá học công khai test ở máy báo <code>HIT</code>, nhưng hễ đội marketing chạy quảng cáo Facebook là tỉ lệ trúng CDN tụt gần 0% và CPU VPS tăng vọt. Nguyên nhân và cách sửa?&quot;</strong>
    <br><em>Trả lời mẫu:</em> Quảng cáo Facebook/Google gắn tham số theo dõi riêng cho từng cú nhấp (<code>?fbclid=...</code>, <code>?utm_source=...</code>, <code>?gclid=...</code>). Do Cache Key mặc định của CDN tính cả chuỗi truy vấn, mỗi cú nhấp thành một khoá mới hoàn toàn và tạo <code>MISS</code> dội thẳng về gốc. Sửa bằng cách lọc bỏ các tham số tiếp thị đó khỏi Cache Key (hoặc dùng URL Rewrite Rule trước bước tra cache) trong khi vẫn giữ nguyên tham số có nghĩa như <code>?page=2</code>.
    <br><em>Câu hỏi đào sâu &quot;vì sao?&quot;:</em> &quot;Nếu chọn bỏ qua TẤT CẢ query string cho gọn thì sao?&quot; &rarr; Các trang phân trang hoặc lọc như <code>/courses?page=2</code> và <code>/courses?page=3</code> sẽ đụng cùng một khoá và trả nội dung trang 1 cho tất cả mọi người!
    <br><em>Lỗi trả lời hay gặp:</em> Đề xuất tăng Edge TTL từ 5 phút lên 24 giờ &mdash; tăng TTL hoàn toàn vô tác dụng khi mỗi request đều tạo ra một Cache Key mới toanh.
  </li>
  <li><strong>[3+ năm Senior / SRE] &quot;Phân biệt Edge Hit Ratio với Origin Offload, và cho biết khi nào Cloudflare Tiered Cache có lợi, khi nào lại gây chậm hơn?&quot;</strong>
    <br><em>Trả lời mẫu:</em> Edge Hit Ratio chỉ tính các lượt trúng ở POP tầng dưới gần khách; còn Origin Offload tính toàn bộ request được chặn khỏi VPS gốc (gồm Lower-Tier HIT + Upper-Tier Shield HIT). Với CDN phẳng có hàng trăm POP, mỗi POP tự trượt độc lập (tối đa <code>P &times; N</code> lượt về gốc). Tiered Cache dồn các cú trượt tầng dưới qua một nhóm nhỏ Upper-Tier Shield POP, kéo số lượt gọi gốc về gần <code>1 &times; N</code> và giảm mạnh băng thông gốc lẫn <code>p95</code> cho nội dung công khai lặp lại. Ngược lại, với URL độc nhất 100% không bao giờ lặp lại, Tiered Cache tốn thêm 1 chặng mạng trục (~3&ndash;5 ms) mà không giảm được lượt gọi gốc nào.
    <br><em>Câu hỏi đào sâu &quot;vì sao?&quot;:</em> &quot;Làm sao ngăn kẻ xấu bỏ qua Cloudflare và Tiered Cache để đánh thẳng VPS?&quot; &rarr; Khoá tường lửa VPS cổng 80/443 chỉ cho phép dải IP Cloudflare (hoặc dùng Cloudflare Tunnel / Authenticated Origin Pulls) và không để lộ IP gốc trong bản ghi DNS.
    <br><em>Lỗi trả lời hay gặp:</em> Tưởng Tiered Cache tăng tốc được cả API POST động không cache, hoặc thấy 1 thành phố trúng 99% rồi suy ra Origin Offload toàn cầu cũng 99%.
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<p><strong>Tình huống:</strong> Nhóm đồ án triển khai LabFlow sau Cloudflare + nginx + Next.js. Trưởng nhóm than phiền gói mô hình 3D <code>/models/lab-circuit.bin</code> và danh mục bài học công khai vẫn làm nghẽn băng thông VPS, còn chiến dịch truyền thông gắn <code>?utm_campaign=...</code> kéo tỉ lệ trúng về 0%. Hãy tự tái hiện và kiểm chứng từng bước sửa ngay trên máy bằng ba kịch bản trong <code>chay/perf-9-3-cdn/</code>.</p>
<ol>
  <li>Chạy <code>node chay/perf-9-3-cdn/01-cache-rules-va-cf-cache-status.mjs</code>. Xác nhận ở Phần A bạn thấy đủ 7 giá trị <code>cf-cache-status</code> (<code>MISS</code>, <code>HIT</code>, <code>DYNAMIC</code>, <code>BYPASS</code>, <code>REVALIDATED</code>, <code>EXPIRED</code>, <code>UPDATING</code>). Tiếp theo, đổi tham số ở Phần B dòng 3/4 từ <code>fbclid</code> sang <code>utm_campaign</code> (hoặc thử URL kèm tham số thật <code>?building=Alpha&amp;fbclid=click_1</code>) và kiểm tra <code>buildCacheKey()</code> đã lọc bỏ <code>fbclid</code> nhưng vẫn giữ nguyên <code>building=Alpha</code>.</li>
  <li>Chạy <code>node chay/perf-9-3-cdn/02-nginx-nuot-cache-control-curl.mjs</code>. Đọc kết quả <code>curl -sI</code> 3 chặng để thấy <code>nginxSwallowsHeader</code> biến <code>public, max-age=604800</code> thành <code>no-store</code> &rarr; <code>cf-cache-status: BYPASS</code>, và cách <code>nginxStripsPublicCookie</code> cứu <code>/api/public/leaderboard</code>. Thử đổi kích thước <code>ASSET_128KB</code> hoặc <code>originDelayMs</code> (ví dụ lên <code>15</code> ms) rồi so bảng RPS và Origin Egress trước/sau khi sửa nginx.</li>
  <li>Chạy <code>node chay/perf-9-3-cdn/03-tiered-cache-va-hit-ratio.mjs</code>. Quan sát mức giảm 12,0&times; lượt gọi gốc và 5,4&times; <code>p95</code> ở Phần A cùng mặt trái <code>+4,41 ms</code> ở Phần B. Tăng mảng <code>POPS</code> từ 12 lên 24 POP (giữ nguyên 20 bài học) và dự đoán số <code>Origin Hit</code> của Flat CDN vs Tiered Cache TRƯỚC khi chạy &mdash; rồi chạy để kiểm chứng dự đoán!</li>
  <li>Trên một dự án do chính bạn triển khai (hoặc chính <code>cuongthai.com</code> nếu bạn là chủ sở hữu &mdash; tuyệt đối không bắn tải vào tên miền người khác!), chạy <code>curl -sI</code> (hoặc <code>curl.exe -sI</code> trên Windows) hai lần liên tiếp vào 1 tệp tĩnh và 1 trang HTML, ghi lại <code>cf-cache-status</code>, <code>cache-control</code>, <code>age</code> và mã POP 3 chữ cái trong <code>cf-ray</code>.</li>
</ol>
<p><strong>Đạt khi:</strong> Cả 3 script đều thoát mã 0 trên máy bạn, bạn ghi lại được bảng so sánh RPS và Origin Egress trước/sau từ Demo 2, dự đoán <code>Origin Hit</code> cho 24 POP ở Demo 3 khớp số đo thật trong sai số &plusmn;1, và bạn có kết quả hai lệnh <code>curl -sI</code> liên tiếp chứng minh một URL thật của mình đang trả <code>HIT</code>, <code>DYNAMIC</code> hay <code>BYPASS</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Cache Rules (quy tắc cache Cloudflare)</span><span class="v">Tập luật cho phép chỉ định rõ đường dẫn nào đủ điều kiện cache ở biên hoặc bắt buộc bỏ qua, vượt ra ngoài mặc định chỉ cache đuôi tĩnh.</span></div>
<div class="kv"><span class="k">Edge TTL (thời gian sống tại điểm biên)</span><span class="v">Khoảng thời gian điểm biên POP giữ bản sao trước khi hỏi lại gốc (tách biệt với Browser TTL trên máy khách).</span></div>
<div class="kv"><span class="k">cf-cache-status (trạng thái cache Cloudflare)</span><span class="v">Header phản hồi cho biết kết quả xử lý cache tại POP: <code>HIT</code>, <code>MISS</code>, <code>DYNAMIC</code>, <code>BYPASS</code>, <code>REVALIDATED</code>, <code>EXPIRED</code> hoặc <code>UPDATING</code>.</span></div>
<div class="kv"><span class="k">Cache Key (khoá cache)</span><span class="v">Định danh duy nhất (giao thức + tên miền + đường dẫn + query string) để POP tra cứu; tham số tiếp thị như <code>fbclid</code> làm vỡ khoá về 0% trúng.</span></div>
<div class="kv"><span class="k">Origin Offload (tỉ lệ chặn tải khỏi gốc)</span><span class="v">Phần trăm tổng request được CDN gánh hộ mà không chạm VPS gốc (tổng Lower-Tier HIT + Upper-Tier Shield HIT).</span></div>
<div class="kv"><span class="k">Tiered Cache (cache phân tầng)</span><span class="v">Kiến trúc CDN 2 tầng nơi cú trượt ở POP tầng dưới hỏi POP tầng trên (Upper-Tier Shield) trước, gom nhiều POP trượt về gần 1 lượt gọi gốc mỗi trang.</span></div>
<div class="kv"><span class="k">CF-Ray (mã truy vết Cloudflare)</span><span class="v">Mã định danh mỗi request đi qua Cloudflare, kết thúc bằng mã sân bay 3 chữ cái của POP xử lý (ví dụ <code>-HAN</code>, <code>-SIN</code>).</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Mặc định Cloudflare chỉ cache đuôi tệp tĩnh và trả <code>cf-cache-status: DYNAMIC</code> cho HTML/JSON dù máy gốc có gửi <code>Cache-Control: public</code>; bật một Cache Rule đúng chỗ đã tăng thông lượng <strong>24,4&times;</strong> và kéo lượt gọi gốc từ <strong>1.056 &rarr; 1</strong> ở Demo 1.</li>
  <li>Tham số tiếp thị (<code>?fbclid=</code>, <code>?utm_*</code>) xé nát Cache Key mặc định và kéo tỉ lệ trúng về <code>0,0%</code> nếu không được lọc bỏ trước khi tra cache.</li>
  <li>Đừng bao giờ đọc <code>next.config.js</code> hay code Express rồi tin: một khối <code>location /</code> của <code>nginx</code> có <code>proxy_hide_header Cache-Control</code> + <code>no-store</code> (hoặc một header <code>Set-Cookie</code> lạc vào route công khai) sẽ ép Cloudflare trả <code>BYPASS</code> &mdash; sửa đúng nginx giảm băng thông VPS tới <strong>1.499&times;</strong> ở Demo 2.</li>
  <li>Luôn kiểm chứng từ cửa trước bằng hai lệnh <code>curl -sI</code> liên tiếp, và cô lập 3 chặng (<code>Next.js &rarr; nginx &rarr; Cloudflare</code>) ngay khi thấy <code>cf-cache-status</code> khác kỳ vọng.</li>
  <li>Tiered Cache thêm tầng chắn Upper-Tier giúp giảm lượt đập vào VPS <strong>12,0&times;</strong>, đẩy Origin Offload từ <strong>66,7% &rarr; 97,2%</strong> và hạ <code>p95</code> <strong>5,4&times;</strong> trên 12 POP ở Demo 3 &mdash; nhưng tốn thêm ~3&ndash;4 ms trên các URL độc nhất 100% không lặp lại.</li>
  <li>Luôn đặt luật <code>Bypass cache</code> ưu tiên cao cho route riêng tư/đăng nhập, khoá tường lửa VPS chỉ nhận dải IP Cloudflare, và nhớ Cloudflare cắt request gốc treo quá ~100&ndash;125 giây bằng lỗi 524.</li>
</ul>

<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs &mdash; Tài liệu chuẩn HTTP &amp; Caching</span><span class="lc-sub">Tra cứu đầy đủ Cache-Control, s-maxage, stale-while-revalidate, ETag, Vary và quy tắc Set-Cookie mà các CDN tuân theo.</span></span>
</a>
<a class="link-card" href="https://developers.cloudflare.com/support/troubleshooting/http-status-codes/cloudflare-5xx-errors/error-524/" target="_blank" rel="noopener">
  <span class="lc-ico">⏱️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Cloudflare &mdash; Lỗi 524: A Timeout Occurred</span><span class="lc-sub">Giải thích chính thức về ngưỡng ngắt chờ máy gốc của Cloudflare (125 giây mặc định) và vì sao tác vụ chậm thất bại ở biên CDN.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">Blog kỹ thuật Cloudflare &mdash; Sự cố toàn cầu ngày 18/11/2025</span><span class="lc-sub">Báo cáo nguyên nhân chính thức về vụ truy vấn ClickHouse nhân đôi tệp feature Bot Management làm proxy lõi FL2 trả 5xx.</span></span>
</a>
<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Grafana k6</span><span class="lc-sub">Chuẩn bị cho Bài 9.4: đo tỉ lệ trúng theo từng endpoint và so sánh cache nguội vs ấm bằng scenario và threshold trong k6.</span></span>
</a>
</div>
`,
    },
    {
      title: "9.4 — Measuring cache impact: hit ratio, before/after, cold vs warm|||9.4 — Đo tác động của cache: tỉ lệ trúng, trước/sau, nguội vs ấm",
      slug: "perf-9-4-do-cache",
      type: "LESSON",
      isFreePreview: true,
      description: "Đo tác động thật của cache dưới tải: bóc tách tỉ lệ trúng theo từng endpoint thay vì tin con số tổng của Redis, chạy k6 so sánh trước/sau và cache nguội vs ấm, phát hiện truy vấn chậm bị cache che khuất bằng pg_stat_statements, và nhận diện khi nào thêm cache lại làm hệ thống chậm và khó vận hành hơn.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 9 &middot; Lesson 9.4 &middot; Caching and CDN</span>
<h2>A high global hit ratio can still hide a slow endpoint, a cold-start cliff, and a ticking slow-query bomb</h2>
<p class="lead">Across <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-1-tang-cache">Lesson 9.1</a> (five cache layers), <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-2-neu-da-hoc-redis">Lesson 9.2</a> (Redis patterns and stampedes), and <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-3-cdn">Lesson 9.3</a> (Cloudflare CDN), you learned <em>where</em> and <em>how</em> to place caches. Now comes the most important engineering step: <strong>proving with real load-test numbers whether a cache actually helps, how it behaves when cold versus warm, and whether it is secretly masking a broken query or making your system slower</strong>. By the end of this lesson, you will break down hit ratios per endpoint, run disciplined before/after and cold-vs-warm k6 tests, uncover cache-masked slow queries with <code>pg_stat_statements</code>, and apply a concrete decision checklist for when <em>not</em> to cache.</p>

<h3>1. Per-endpoint hit ratio: why global Redis stats lie and how to instrument what matters (Demo 1)</h3>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/redis/learn?lessonSlug=rd-6-5-do-bo-dem">Redis 6.5 — Measuring your cache: does it even help?</a> (and <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-6-van-hanh-production">Node.js 12.6 — Operating Redis in production</a>): you already know how to inspect Redis metrics safely without blocking the server with <code>KEYS *</code>. Here we do <strong>not</strong> repeat basic Redis stats commands — we go deeper into <strong>why a single global hit ratio misleads you under mixed traffic</strong>, how to track hit ratio and database time saved <strong>per endpoint</strong>, and why synthetic one-ID benchmarks fake a 99.7% hit rate.</p></div>

<p><strong>Haven&#39;t taken the Redis course yet?</strong> Every Redis server keeps two global counters in <code>INFO stats</code>: <code>keyspace_hits</code> (how many lookups found a key) and <code>keyspace_misses</code> (how many lookups found nothing). The <strong>hit ratio</strong> (<em>tỉ lệ trúng</em>) is simply <code>hits / (hits + misses)</code>. Teams often slap that single percentage onto a Grafana dashboard and celebrate when it reads above 80%.</p>

<p>Picture our <strong>lunchtime pho shop</strong> during the 12:00 rush. Suppose 90% of orders are standard bowls of pho ladled out of a pre-simmered pot in 10 seconds, while 10% are custom sizzling hotpots cooked from scratch in 8 minutes. If the manager only checks one global number — &quot;90% of dishes leave the counter instantly!&quot; — everything looks brilliant on paper. Meanwhile, the 10% hotpot orders occupy every stove in the kitchen and make every hotpot customer wait in a growing queue. A global Redis hit ratio hides the exact same trap.</p>

<p>To measure cache value honestly, you must separate <strong>three signals per endpoint</strong> instead of looking at one global average:</p>
<ul>
  <li><strong>Per-endpoint hit ratio:</strong> tag every request with its route template (for example <code>/api/v1/rooms/:id</code>, never the raw ID <code>/api/v1/rooms/42</code>, or your metric labels explode!) and its cache outcome (<code>HIT</code>, <code>MISS</code>, <code>BYPASS</code>).</li>
  <li><strong>Database time saved vs. spent:</strong> a 100% hit ratio on a tiny 0.3 ms config query saves almost nothing, whereas 69 misses on a 18 ms search query can consume over 95% of your PostgreSQL CPU time.</li>
  <li><strong>Realistic key distribution:</strong> production traffic is almost never uniform and never hits a single ID. It usually follows a <strong>Zipf / Pareto skew</strong> (a small hot set of popular items gets most traffic, while a long tail of rarely accessed items keeps generating misses).</li>
</ul>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Tag at App Edge</span><span class="lz-d">Return <code>X-Cache: HIT|MISS|BYPASS</code> and increment a Prometheus counter <code>cache_requests_total{endpoint,result}</code> per route template.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Measure Miss Cost</span><span class="lz-d">Record SQL execution time on misses (<code>cache_miss_db_ms</code>) so you know <em>which</em> misses actually burn PostgreSQL capacity.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Track Evictions</span><span class="lz-d">Watch Redis <code>evicted_keys</code> and <code>used_memory</code> alongside hit ratio: a dropping hit ratio plus rising evictions means your working set outgrew RAM.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Assert in Load Test</span><span class="lz-d">Attach custom k6 <code>Rate</code> metrics per endpoint tag and verify realistic Zipf inputs rather than repeating one hardcoded ID.</span></div>
</div>

<p>Let us prove both traps live on real <strong>PostgreSQL 14.19</strong> (300 LabFlow rooms + 150,000 bookings) and <strong>Redis 8.2.2</strong> using an <strong>open-model</strong> load generator (fixed arrival rate of 140 req/s, avoiding coordinated omission from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">Lesson 1.5</a>). Notice our API exposes three realistic routes: static semester config (60% traffic, 1 key), room details (25% traffic, 82/18 Zipf across 300 rooms), and filtered search (15% traffic, high-cardinality query parameters).</p>

<p><em>Note: all three demos in this lesson use <code>cong-cu/pg-tam.mjs</code> and <code>cong-cu/redis-tam.mjs</code> built in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Lesson 0.3 — Building the lab</a>, plus <code>chay/perf-9-4-do-cache/pg-wire.mjs</code> and <code>ioredis</code>. All numbers below were measured on the authoring machine (macOS arm64, Node 26.8.1), single run — your machine will differ.</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-9-4-do-cache/01-hit-ratio-theo-endpoint.mjs (core excerpt)</span>
<span class="tok-comment">// Requires cong-cu/pg-tam.mjs &amp; cong-cu/redis-tam.mjs from Lesson 0.3 (perf-0-3-cai-lab)</span>
const epStats = new Map();
function recordEp(ep, hit, dbMs) {
  if (!epStats.has(ep)) epStats.set(ep, { hit: 0, miss: 0, dbMs: 0 });
  const s = epStats.get(ep);
  if (hit) s.hit++;
  else { s.miss++; s.dbMs += dbMs; }
}

<span class="tok-comment">// Mixed open-model workload: 60% config (1 key), 25% room_detail (Zipf), 15% search (high cardinality)</span>
const mixRun = await runOpenLoad({
  rateRps: 140,
  durationMs: 3000,
  pickPath: (i) =&gt; {
    const p = rand();
    if (p &lt; 0.60) return { endpoint: &#39;config&#39;, path: &#39;/api/v1/config/semesters&#39; };
    if (p &lt; 0.85) {
      const roomId = rand() &lt; 0.82 ? (1 + Math.floor(rand() * 20)) : (21 + Math.floor(rand() * 280));
      return { endpoint: &#39;room_detail&#39;, path: &#96;/api/v1/rooms/&#36;{roomId}&#96; };
    }
    const q = terms[Math.floor(rand() * terms.length)];
    const cap = 20 + Math.floor(rand() * 12) * 2;
    const tag = String(i % 25);
    return { endpoint: &#39;search&#39;, path: &#96;/api/v1/search?q=&#36;{q}&amp;cap=&#36;{cap}&amp;tag=&#36;{tag}&#96; };
  },
});</code></pre>

<div class="out">=== PART A: GLOBAL REDIS HIT RATIO vs PER-ENDPOINT BREAKDOWN (open model 140 req/s, 3s) ===
Global Redis INFO stats -&gt; keyspace_hits=342  keyspace_misses=78  GLOBAL_HIT_RATIO=81.4%
Endpoint        | Reqs | HIT | MISS | Hit%   | p50(ms) | p95(ms) | p99(ms) | DB_time(ms) | %_of_DB_time
----------------+------+-----+------+--------+---------+---------+---------+-------------+-------------
config          |  273 | 273 |    0 | 100.0% |    0.58 |    0.94 |    1.92 |         0.0 |         0.0%
room_detail     |   78 |  69 |    9 |  88.5% |    0.57 |    1.94 |    2.79 |        10.3 |         0.8%
search          |   69 |   0 |   69 |   0.0% |   18.30 |   26.84 |   38.14 |      1211.2 |        99.2%

=== PART B: FAKE 1-ID BENCHMARK vs REALISTIC ZIPF DISTRIBUTION (/api/v1/rooms/:id, 120 req/s, 2.5s) ===
Fake 1-ID (/rooms/1 only)  -&gt; Hit=99.7% (299/300) | p50=0.43ms | p95=0.62ms | p99=0.71ms | DB_ms=0.8ms
Realistic Zipf (300 rooms) -&gt; Hit=71.7% (215/300) | p50=0.51ms | p95=1.75ms | p99=1.94ms | DB_ms=84.9ms</div>

<p>Read those two outputs closely — they explain why so many teams get blindsided on launch day:</p>
<ol>
  <li><strong>The 81.4% illusion (Part A):</strong> Global Redis <code>INFO stats</code> reports <code>81.4%</code> hits (<code>342</code> hits, <code>78</code> misses). If you stop there, you assume Redis is doing great. Split by endpoint and the mask falls off: <code>config</code> inflated the global counter with 273 effortless <code>100.0%</code> hits, while <code>/api/v1/search</code> achieved <strong><code>0.0%</code> hits</strong> (<code>0/69</code>), dragged <code>p95</code> to <code>26.84 ms</code> and <code>p99</code> to <code>38.14 ms</code>, and burned <strong><code>99.2%</code> of all PostgreSQL execution time (<code>1,211.2 ms</code>)</strong>! Caching <code>search</code> with raw query combinations wasted 69 Redis <code>GET</code> + 69 Redis <code>SET</code> calls and RAM for literally zero benefit.</li>
  <li><strong>The fake 1-ID benchmark (Part B):</strong> Running <code>ab</code> or k6 against a single hardcoded URL <code>/api/v1/rooms/1</code> reports <code>99.7%</code> hits, <code>p95 = 0.62 ms</code>, and only <code>0.8 ms</code> of DB work. Switching to a realistic Zipf distribution across 300 rooms immediately drops hit ratio to <code>71.7%</code>, pushes <code>p95</code> <strong>2.8&times; higher</strong> (<code>0.62 ms &rarr; 1.75 ms</code>), and generates <strong>106&times; more database work</strong> (<code>0.8 ms &rarr; 84.9 ms</code>)! This echoes <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-3-kich-ban">Lesson 2.3</a>: realistic key variety is mandatory whenever a cache sits in the request path.</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Trap — Benchmarking a cached API with one hardcoded ID (or a tiny pool of 5 IDs) always fabricates a ~99.7% hit ratio.</strong> The very first request warms the single key, and the remaining 9,999 requests test nothing except how fast Redis can answer <code>GET</code>. Your staging chart looks ten times better than production, and you discover your real PostgreSQL load only when real users arrive with thousands of distinct IDs. Always pull key distributions (top-N hot keys + long tail) from real nginx access logs or analytics before running a cache load test.</p></div>

<h3>2. Running k6 with cold vs warm cache: disciplined before/after measurement (Demo 2)</h3>

<p>Think again about our <strong>pho shop</strong>. Running a dress rehearsal at 12:30 when every broth pot is already simmering (<strong>warm cache</strong>) tells you how steady-state lunch feels. It tells you <em>nothing</em> about what happens at 06:00 when the pots are empty (<strong>cold cache</strong>) — or at 12:15 if someone accidentally knocks over the main broth pot (Redis restart, OOM eviction, or failover). If your backend can only survive when the cache is 98% warm, your system is one Redis restart away from an outage.</p>

<p>A proper before/after cache benchmark therefore never runs just &quot;one test before, one test after.&quot; It runs <strong>four controlled states</strong> using the <strong>exact same open-model arrival rate and deterministic key sequence</strong> (same PRNG seed, same PostgreSQL pool size, same SLO target written beforehand per <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-4-tieu-chi">Lesson 2.4</a>):</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Before: No-Cache Baseline (0% Hit)</div><div class="lz-nsub">Measure direct PostgreSQL behavior first. Record <code>DB_sql</code>, <code>PoolQ</code>, <code>p50/p95/p99</code>, and whether the uncached API passes or fails SLO.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">After: Cold Cache (<code>FLUSHDB</code>, Naive)</div><div class="lz-nsub">Empty Redis right before traffic hits at full arrival rate. Watch the <strong>first-second cold-start cliff</strong> and check if connection pool queues spike.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">After: Cold + Pre-warm Top-N + Singleflight</div><div class="lz-nsub">Preload only the known hot set (e.g. top 20 rooms) and coalesce duplicate misses (see <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-2-neu-da-hoc-redis">Lesson 9.2</a>). Verify cold-start spikes vanish.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">After: Warm Cache (Realistic Steady State)</div><div class="lz-nsub">Warm a realistic working set (never 100% of every possible key — leave the real long tail uncached!) and measure steady-state <code>Hit%</code>, <code>p95</code>, and <code>p99</code>.</div></div></div>
</div>

<p>Let us run all four states in <strong>Demo 2</strong> on LabFlow&#39;s floor availability endpoint (<code>GET /api/v1/rooms/:id/availability</code>, aggregating 180,000 bookings across 12 neighboring labs, single indexed SQL <code>Execution Time: 13.176 ms</code>, PostgreSQL pool <code>max = 4</code>). Look at Little&#39;s Law (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-2-thong-luong">Lesson 1.2</a>) before you even run it: at an open-model rate of <code>360 req/s</code>, <code>L = &lambda; &times; W = 360 &times; 0.0132 s = 4.74</code> concurrent queries — which exceeds our <code>4</code>-slot pool! So without a cache, queues <em>must</em> build up. Let us see what each of the four states measures on real PostgreSQL 14.19 + Redis 8.2.2:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-9-4-do-cache/02-truoc-sau-nguoi-vs-am.mjs (core excerpt)</span>
<span class="tok-comment">// Requires cong-cu/pg-tam.mjs &amp; cong-cu/redis-tam.mjs from Lesson 0.3 (perf-0-3-cai-lab)</span>
const scenarios = [
  { name: &#39;1. Before (No Cache)&#39;, mode: &#39;nocache&#39;, flush: true, prewarm: 0 },
  { name: &#39;2. After: Cold Cache (Naive)&#39;, mode: &#39;naive&#39;, flush: true, prewarm: 0 },
  { name: &#39;3. After: Cold + Pre-warm20 + SF&#39;, mode: &#39;singleflight&#39;, flush: true, prewarm: 20 },
  { name: &#39;4. After: Warm Cache (Steady)&#39;, mode: &#39;singleflight&#39;, flush: false, prewarm: 0 },
];

<span class="tok-comment">// Every scenario replays the EXACT same open-model 360 req/s Zipf sequence (seed: 202694)</span>
const { records, elapsedSec } = await runOpenPhase({
  rateRps: 360,
  durationMs: 3000,
  mode: sc.mode,
  seed: 202694,
});</code></pre>

<div class="out">Single-request indexed aggregation SQL: Execution Time: 13.176 ms
Load profile: open model 360 req/s x 3s (1080 reqs/run), PG pool max=4, Zipf 90% top-20 / 10% rooms 21..180
SLO target: p95 &lt; 20.0 ms, p99 &lt; 45.0 ms, errors = 0

Scenario                         | Hit%  | DB_sql | PoolQ | p50(ms) | p95(ms) | p99(ms) | max(ms) | SLO
---------------------------------+-------+--------+-------+---------+---------+---------+---------+-----
1. Before (No Cache)             |  0.0% |   1080 |    19 |   41.72 |   59.22 |   62.32 |    63.5 | FAIL
2. After: Cold Cache (Naive)     | 90.6% |    102 |     1 |    0.33 |   11.38 |   13.07 |    18.3 | PASS
3. After: Cold + Pre-warm20 + SF | 92.5% |     81 |     0 |    0.35 |   11.52 |   12.47 |    14.3 | PASS
4. After: Warm Cache (Steady)    | 98.1% |     21 |     0 |    0.43 |    2.29 |   14.35 |    31.2 | PASS

=== 1-SECOND TIMELINE: COLD START CLIFF vs WARM STEADY ===
2. After: Cold Cache (Naive): [0-1s: Hit=85%, p95=11.6ms, p99=14.1ms]  [1-2s: Hit=92%, p95=11.4ms, p99=13.2ms]  [2-3s: Hit=94%, p95=11.3ms, p99=11.8ms]
4. After: Warm Cache (Steady): [0-1s: Hit=98%, p95=2.3ms, p99=11.4ms]  [1-2s: Hit=98%, p95=2.8ms, p99=22.7ms]  [2-3s: Hit=98%, p95=1.5ms, p99=11.8ms]</div>

<p>Four sharp engineering takeaways jump right off that real output (measured on macOS arm64, Node 26.8.1, single run):</p>
<ul>
  <li><strong>Before vs. Warm After is a genuine 25.9&times; <code>p95</code> win:</strong> Without cache, <code>1,080</code> queries slam the 4-slot pool, building a queue of <code>PoolQ = 19</code> waiters and pushing <code>p95</code> to <code>59.22 ms</code> (<strong>SLO FAIL</strong>). With a realistic warm cache (<code>98.1%</code> hit), database queries collapse <strong>51.4&times;</strong> (<code>1,080 &rarr; 21</code>), <code>PoolQ</code> drops to <code>0</code>, and <code>p95</code> plunges to <code>2.29 ms</code> (<strong>SLO PASS</strong>).</li>
  <li><strong>Cold Cache vs. Warm Cache is a 5.0&times; <code>p95</code> gap:</strong> Even though Cold Cache (Naive) already cuts DB queries 10.6&times;, its <code>p95</code> sits at <code>11.38 ms</code> — <strong>5.0&times; slower</strong> than Warm Cache (<code>2.29 ms</code>). Watch the 1-second timeline: in second <code>0-1s</code>, hit ratio starts at <code>85%</code> and gradually climbs to <code>94%</code> by second <code>2-3s</code>, while Warm Cache stays pinned at <code>98%</code> and <code>p95 = 1.5&ndash;2.8 ms</code> from the very first millisecond.</li>
  <li><strong>Why Pre-warm Top-20 + Singleflight still had <code>p95 = 11.52 ms</code>:</strong> Pre-warming the top 20 rooms eliminated 21 cold-start SQL queries and dropped <code>PoolQ</code> to <code>0</code> and <code>max</code> from <code>18.3 ms &rarr; 14.3 ms</code> — yet overall hit ratio was <code>92.5%</code> (still below <code>95%</code> because 10% of traffic went to 160 cold tail rooms!). Just as you saw in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-2-neu-da-hoc-redis">Lesson 9.2</a>, whenever miss rate exceeds <code>5%</code>, the 95th percentile <em>must</em> land on a database miss (~11.5 ms). And in Warm Cache (<code>98.1%</code> hit, so <code>1.9% &gt; 1%</code> misses), <code>p95</code> drops to <code>2.29 ms</code> while <code>p99</code> still sits at miss latency (<code>14.35 ms</code>)!</li>
  <li><strong>Always report Cold AND Warm side by side:</strong> Reporting only <code>p95 = 2.29 ms</code> (Warm) hides the <code>11.38 ms</code> cold-start penalty and the <code>59.22 ms</code> uncached ceiling if Redis goes down.</li>
</ul>

<table>
<thead>
<tr><th>Metric</th><th>Before (No Cache)</th><th>After (Cold Naive)</th><th>After (Cold + Pre-warm + SF)</th><th>After (Warm Steady)</th></tr>
</thead>
<tbody>
<tr><td><strong>Hit ratio</strong></td><td><code>0.0%</code></td><td><code>90.6%</code> (<code>85%</code> in 0&ndash;1s)</td><td><code>92.5%</code></td><td><code>98.1%</code></td></tr>
<tr><td><strong>PostgreSQL queries</strong></td><td><code>1,080</code></td><td><code>102</code> (&minus;90.6%)</td><td><code>81</code> (&minus;92.5%)</td><td><code>21</code> (&minus;98.1%)</td></tr>
<tr><td><strong>Max PG pool queue</strong></td><td><code>19</code></td><td><code>1</code></td><td><code>0</code></td><td><code>0</code></td></tr>
<tr><td><strong><code>p50</code> / <code>p95</code> / <code>p99</code></strong></td><td><code>41.72</code> / <code>59.22</code> / <code>62.32 ms</code></td><td><code>0.33</code> / <code>11.38</code> / <code>13.07 ms</code></td><td><code>0.35</code> / <code>11.52</code> / <code>12.47 ms</code></td><td><code>0.43</code> / <code>2.29</code> / <code>14.35 ms</code></td></tr>
<tr><td><strong>SLO (<code>p95 &lt; 20</code>, <code>p99 &lt; 45</code>)</strong></td><td><strong>FAIL</strong></td><td>PASS (tight)</td><td>PASS (0 queue)</td><td><strong>PASS (25.9&times; faster p95)</strong></td></tr>
</tbody>
</table>

<h4>How to run Cold vs. Warm in Grafana k6</h4>
<p>On your own machine with Docker and k6 installed (built in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Lesson 0.3</a> and <a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-1-executor">Lesson 4.1</a>), you run the exact same Cold &rarr; Warmup &rarr; Warm Steady sequence in one script using chained <code>scenarios</code> with <code>startTime</code>, an open-model <code>constant-arrival-rate</code> executor, a custom <code>Rate</code> metric for per-endpoint hit ratio, and separate <code>thresholds</code> for cold and warm phases:</p>

<pre><code class="language-javascript"><span class="tok-comment">// k6-cold-vs-warm.js — illustrative k6 script (not executed in this lesson because k6 is not</span>
<span class="tok-comment">// installed on the authoring host; the exact open-model Cold vs Warm logic ran in Demo 2 above)</span>
import http from &#39;k6/http&#39;;
import { check } from &#39;k6&#39;;
import { Rate } from &#39;k6/metrics&#39;;

const cacheHitRatio = new Rate(&#39;cache_hit_ratio&#39;);
const BASE_URL = __ENV.BASE_URL || &#39;http://127.0.0.1:19745&#39;;

export const options = {
  scenarios: {
    <span class="tok-comment">// Phase 1: run immediately after staging Redis FLUSHDB (cold cache!)</span>
    cold_start: {
      executor: &#39;constant-arrival-rate&#39;,
      rate: 150,
      timeUnit: &#39;1s&#39;,
      duration: &#39;30s&#39;,
      preAllocatedVUs: 40,
      maxVUs: 120,
      startTime: &#39;0s&#39;,
      tags: { phase: &#39;cold&#39; },
      exec: &#39;hitAvailability&#39;,
    },
    <span class="tok-comment">// Phase 2: realistic warmup period (excluded from warm thresholds via tag)</span>
    warmup_fill: {
      executor: &#39;constant-arrival-rate&#39;,
      rate: 100,
      timeUnit: &#39;1s&#39;,
      duration: &#39;45s&#39;,
      preAllocatedVUs: 30,
      maxVUs: 80,
      startTime: &#39;35s&#39;,
      tags: { phase: &#39;warmup&#39; },
      exec: &#39;hitAvailability&#39;,
    },
    <span class="tok-comment">// Phase 3: steady-state warm cache measurement</span>
    warm_steady: {
      executor: &#39;constant-arrival-rate&#39;,
      rate: 150,
      timeUnit: &#39;1s&#39;,
      duration: &#39;60s&#39;,
      preAllocatedVUs: 40,
      maxVUs: 120,
      startTime: &#39;85s&#39;,
      tags: { phase: &#39;warm&#39; },
      exec: &#39;hitAvailability&#39;,
    },
  },
  thresholds: {
    &#39;http_req_failed&#39;: [&#39;rate&lt;0.005&#39;],
    &#39;http_req_duration{phase:cold,endpoint:availability}&#39;: [&#39;p(95)&lt;120&#39;, &#39;p(99)&lt;250&#39;],
    &#39;http_req_duration{phase:warm,endpoint:availability}&#39;: [&#39;p(95)&lt;20&#39;, &#39;p(99)&lt;45&#39;],
    &#39;cache_hit_ratio{phase:warm,endpoint:availability}&#39;: [&#39;rate&gt;0.95&#39;],
  },
};

function pickZipfRoomId() {
  <span class="tok-comment">// 90% traffic hits top 20 hot rooms; 10% hits long tail rooms 21..180</span>
  return Math.random() &lt; 0.90
    ? 1 + Math.floor(Math.random() * 20)
    : 21 + Math.floor(Math.random() * 160);
}

export function hitAvailability() {
  const id = pickZipfRoomId();
  const res = http.get(&#96;&#36;{BASE_URL}/api/v1/rooms/&#36;{id}/availability?mode=singleflight&#96;, {
    tags: { endpoint: &#39;availability&#39; },
  });
  check(res, { &#39;status 200&#39;: (r) =&gt; r.status === 200 });
  const isHit = (res.headers[&#39;X-Cache&#39;] || &#39;&#39;).toUpperCase() === &#39;HIT&#39;;
  <span class="tok-comment">// Omit phase here so k6 automatically inherits tags.phase from each scenario</span>
  cacheHitRatio.add(isHit, { endpoint: &#39;availability&#39; });
}</code></pre>

<p><em>(This k6 script is not executed inside this lesson because <code>k6</code> is not installed on the authoring host; the exact equivalent open-model <code>constant-arrival-rate</code> dispatch, Zipf room skew, and Cold-vs-Warm phase comparison ran live in Demo 2 above. Notice two details when you run it on your machine: before launching <code>k6 run k6-cold-vs-warm.js</code>, run <code>redis-cli FLUSHDB</code> on your staging Redis — NEVER on production! — and do <strong>not</strong> pass a hardcoded <code>phase</code> tag inside <code>cacheHitRatio.add(isHit, { endpoint: &#39;availability&#39; })</code>, because overriding it would clobber each scenario&#39;s <code>tags.phase</code>; omitting it lets k6 inherit <code>cold</code> / <code>warmup</code> / <code>warm</code> automatically so the <code>cache_hit_ratio{phase:warm,endpoint:availability}</code> threshold filters only the warm phase.)</em></p>

<h3>3. Cache masking slow queries: the ticking time bomb in PostgreSQL (Demo 3A)</h3>

<p>Here is the single most dangerous trap in production caching. Imagine a shop owner who covers a huge structural crack in the wall behind a tall display shelf. Customers walk in and praise how sleek the store looks. Six months later, the shelf has to be moved for cleaning — and the wall collapses onto the floor.</p>

<p>In backend engineering, that shelf is Redis and that crack is an <strong>unindexed slow SQL query</strong>. A developer writes a report query that scans 320,000 rows without an index (<code>Seq Scan</code>, ~25 ms on an idle laptop — or 300–800 ms on a busy VPS with millions of rows!). They slap a 60-second Redis cache in front of it, see <code>p95 = 1.99 ms</code> in warm staging tests, and ship to production. Everything looks completely green on Grafana for weeks — because 97.8% of requests never touch PostgreSQL. Then one day Redis restarts for a security patch, runs out of memory and evicts keys, or receives a burst of uncached IDs. Suddenly misses flood the unindexed query through a tiny PostgreSQL pool, latency jumps 10&times;&ndash;50&times;, and the API collapses.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Day 1&ndash;30 &middot; Green Mirage</span><span class="lz-v">Warm Redis serves <code>97.8%</code> of requests in <code>0.59 ms</code> (<code>p95 = 1.99 ms</code>). APM looks healthy; nobody checks the <code>10</code> slow misses hiding in <code>pg_stat_statements</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Trigger &middot; Cache Gone</span><span class="lz-v">Redis restarts, flushes, hits <code>maxmemory</code> eviction, or faces a cache-busting spike. Hit ratio plunges overnight.</span></div>
<div class="lz-layer"><span class="lz-k">Explosion &middot; Unindexed SQL</span><span class="lz-v">Dozens of misses hit the unindexed <code>Seq Scan</code> (<code>25.2 ms</code> each) through a 4-slot PG pool &rarr; queue forms &rarr; <code>p95</code> jumps <strong>10.4&times;</strong> (and on larger tables, triggers <code>503</code> / Cloudflare <code>524</code> timeouts).</span></div>
<div class="lz-layer"><span class="lz-k">Real Fix &middot; Index First</span><span class="lz-v">Add the missing composite index and <strong>test with cache OFF (0%)</strong> before re-enabling Redis. Now even a sudden Redis flush leaves <code>p95</code> calm and inside SLO.</span></div>
</div>

<p>Let us reproduce this exact time bomb in <strong>Demo 3 Part A</strong> using real <strong>PostgreSQL 14.19</strong> with <code>shared_preload_libraries=pg_stat_statements</code> (the tool you learned in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-2-tim-cham">Lesson 8.2</a>) and <code>EXPLAIN (ANALYZE, BUFFERS)</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-1-neu-da-hoc-pg">Lesson 8.1</a>) on a 320,000-row <code>lab_bookings</code> table:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-9-4-do-cache/03-cache-che-truy-van-cham-va-khi-nao-hai.mjs (Part A excerpt)</span>
<span class="tok-comment">// Enable pg_stat_statements + disable parallel workers to mimic a realistic 2-vCPU VPS</span>
pg = await batPgTam(PG_PORT, {
  conf: [
    &#39;shared_buffers=64MB&#39;,
    &#39;max_parallel_workers_per_gather=0&#39;,
    &#39;shared_preload_libraries=pg_stat_statements&#39;,
    &#39;pg_stat_statements.track=all&#39;,
  ],
});

<span class="tok-comment">// Query inspected during A1 (Warm Cache) via pg_stat_statements:</span>
const pgStatA1 = pg.psql(
  &#96;SELECT calls || &#39; calls, mean=&#39; || round(mean_exec_time::numeric, 2) || &#39;ms, max=&#39; || round(max_exec_time::numeric, 2) || &#39;ms&#39;
   FROM pg_stat_statements WHERE query LIKE &#39;%FROM lab_bookings%&#39; ORDER BY total_exec_time DESC LIMIT 1;&#96;
);

<span class="tok-comment">// Step A3: Fix the SQL FIRST by adding the missing composite index, then measure at 0% cache!</span>
pg.psql(&#96;CREATE INDEX idx_lab_bookings_room_status_day ON lab_bookings(room_id, status, slot_day); ANALYZE lab_bookings;&#96;);</code></pre>

<div class="out">=== PART A: CACHE MASKING AN UNINDEXED SLOW QUERY (320,000 rows, PG pool max=4) ===
EXPLAIN BEFORE index: -&gt;  Seq Scan on lab_bookings  (cost=0.00..12702.00 rows=1729 width=4) (actual time=0.014..24.910 rows=1675 loops=1) | Execution Time: 25.245 ms
EXPLAIN AFTER  index: -&gt;  Bitmap Index Scan on idx_lab_bookings_room_status_day  (cost=0.00..29.75 rows=1706 width=0) (actual time=0.134..0.134 rows=1675 loops=1) | Execution Time: 3.179 ms

Stage (180 req/s open model)     | Hit%  | p50(ms) | p95(ms) | p99(ms) | max(ms) | Err | PoolQ
---------------------------------+-------+---------+---------+---------+---------+-----+------
A1. Unindexed + Warm Cache       | 97.8% |    0.59 |    1.99 |   28.26 |    41.5 |   0 |     0
A2. Unindexed + Cold Flush!      | 83.6% |    0.45 |   20.60 |   23.58 |    27.7 |   0 |     2
A3. Indexed + NO Cache (0%)      |  0.0% |    1.90 |    6.86 |   11.96 |    16.1 |   0 |     0
A4. Indexed + Cold Flush         | 84.4% |    0.52 |    2.59 |    4.49 |     9.3 |   0 |     0
Hidden bomb inside pg_stat_statements during A1 (Warm Cache): 10 calls, mean=24.94ms, max=38.81ms</div>

<p>Look at how cleanly the numbers expose the whole story (measured on macOS arm64, Node 26.8.1, single run):</p>
<ul>
  <li><strong>Stage A1 (the mirage):</strong> At <code>97.8%</code> warm hit ratio, <code>p50 = 0.59 ms</code> and <code>p95 = 1.99 ms</code>. Only two clues whisper that something is rotten underneath: <code>p99 = 28.26 ms</code> and <code>pg_stat_statements</code> showing <code>10 calls, mean = 24.94 ms, max = 38.81 ms</code> on a full-table <code>Seq Scan</code>!</li>
  <li><strong>Stage A2 (the blast):</strong> Flush Redis right before the same <code>180 req/s</code> stream &rarr; <code>p95</code> leaps <strong>10.4&times;</strong> (<code>1.99 ms &rarr; 20.60 ms</code>) and pool waiters start forming (<code>PoolQ = 2</code>). On a 5-million-row table instead of 320,000 rows, that <code>Seq Scan</code> takes hundreds of milliseconds and saturates the entire pool into <code>503</code> errors.</li>
  <li><strong>Stage A3 (the discipline — fix SQL, test WITHOUT cache!):</strong> Adding composite index <code>idx_lab_bookings_room_status_day</code> switches PostgreSQL from <code>Seq Scan</code> (<code>25.245 ms</code>) to <code>Bitmap Index Scan</code> (<code>3.179 ms</code> — <strong>7.9&times; faster SQL</strong>). Even with Redis turned completely OFF (<strong><code>0.0%</code> cache</strong>!), the API serves all 180 req/s at <code>p95 = 6.86 ms</code>, <code>p99 = 11.96 ms</code>, <code>PoolQ = 0</code> — <strong>3.0&times; faster than A2 without touching Redis at all!</strong></li>
  <li><strong>Stage A4 (resilience):</strong> Put Redis back on top of the fixed query and flush it cold: <code>p95 = 2.59 ms</code> (<strong>8.0&times; faster</strong> than A2!) and <code>p99 = 4.49 ms</code> (<strong>5.3&times; faster</strong> than A2!). Cache is now a <em>turbocharger</em> on a healthy engine, not a crutch propping up a broken one.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Only sorting <code>pg_stat_statements</code> by <code>total_exec_time</code> while the cache is 98% warm.</strong> In <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-2-tim-cham">Lesson 8.2</a>, sorting by <code>total_exec_time</code> is the right default for finding your biggest ongoing DB consumer. Under a warm cache, however, a ticking time bomb called only <code>10</code> times has a tiny <code>total_exec_time</code> (~249 ms) and hides at the bottom of the list! Always run <strong>two</strong> checks before signing off a cached endpoint: (1) query <code>pg_stat_statements</code> sorted by <code>mean_exec_time DESC</code> (for queries with <code>calls &gt;= 5</code>), and (2) run a short staging load test with a cache-bypass flag (<code>cache=0</code>) to verify how PostgreSQL behaves when Redis is empty or down.</p></div>

<h3>4. When caching makes everything harder — and slower (Demo 3B &amp; decision framework)</h3>

<p>Beginners often treat Redis as free magic: &quot;Even if the hit ratio is small, caching can&#39;t hurt, right?&quot; <strong>Wrong.</strong> Every cache miss is <em>strictly more expensive</em> than not having a cache at all: your app pays an extra TCP round-trip for <code>redis.get</code>, still runs the PostgreSQL query, serializes the JSON payload, pays a second TCP round-trip for <code>redis.set</code>, and allocates RAM in Redis — potentially evicting a genuinely useful hot key! On top of latency, you pay a permanent operational and correctness tax.</p>

<p>Watch <strong>Demo 3 Part B</strong> prove this directly on our 2,000-room table: an already-fast indexed primary-key lookup (<code>SELECT ... FROM rooms WHERE id = $1</code>, returning a ~4.3 KB spec payload) wrapped in Redis cache-aside under a high-cardinality filter workload (only <code>6.6%</code> repeat hits) with a tight <code>2 MB</code> Redis memory cap (<code>allkeys-lru</code>). Notice we warmed PostgreSQL&#39;s <code>shared_buffers</code> and V8&#39;s JIT <em>before</em> timing both B1 and B2 so the comparison is strictly apples-to-apples:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-9-4-do-cache/03-cache-che-truy-van-cham-va-khi-nao-hai.mjs (Part B excerpt)</span>
<span class="tok-comment">// Warm up PG shared_buffers + V8 JIT first so B1 (direct PG) and B2 (Redis) are fair!</span>
for (let w = 1; w &lt;= 200; w++) await httpGet(&#96;/api/v1/room-card?room=&#36;{w}&amp;f=warm&amp;cache=0&#96;);

<span class="tok-comment">// 200 req/s x 2.5s = 500 reqs, ~6% repeated keys, ~94% unique high-cardinality keys</span>
pickPath: (i) =&gt; {
  const repeat = randB() &lt; 0.06;
  const room = repeat ? 1 : (2 + (i % 1500));
  const f = repeat ? &#39;hot&#39; : &#96;u&#36;{i}&#96;;
  return &#96;/api/v1/room-card?room=&#36;{room}&amp;f=&#36;{f}&amp;cache=&#36;{useCache}&#96;;
}</code></pre>

<div class="out">=== PART B: WHEN CACHE HURTS (FAST INDEXED PK LOOKUP + HIGH CARDINALITY / LOW HIT RATIO) ===
B1. Direct Indexed PG (No Cache) -&gt; p50=0.64ms | p95=0.91ms | p99=1.18ms | mean=0.68ms
B2. With Redis (Low-Hit Churn)   -&gt; p50=0.92ms | p95=1.29ms | p99=1.61ms | mean=0.94ms | Hit=6.6%
Redis churn during B2            -&gt; used_memory=2.00M | evicted_keys=239 | keyspace_misses=467</div>

<p>Read that side by side (macOS arm64, Node 26.8.1, single run): adding Redis to a fast indexed PK lookup with a <code>6.6%</code> hit ratio made <strong>every single percentile slower</strong> — <code>p50</code> jumped <strong>+43.8%</strong> (<code>0.64 &rarr; 0.92 ms</code>), <code>p95</code> jumped <strong>+41.8%</strong> (<code>0.91 &rarr; 1.29 ms</code>), and <code>p99</code> jumped <strong>+36.4%</strong> (<code>1.18 &rarr; 1.61 ms</code>) — while filling the entire <code>2.00 MB</code> Redis cap and triggering <strong><code>239</code> LRU evictions</strong> (<code>evicted_keys = 239</code>) that kick out genuinely hot keys from other endpoints! On a real VPC where Redis sits over a 0.5&ndash;1 ms network hop, that double-hop penalty is even larger.</p>

<p>Beyond raw latency, caching makes your system <strong>harder to build, debug, and operate</strong> in five concrete ways:</p>
<ol>
  <li><strong>High-cardinality / low-hit keys:</strong> free-text search, arbitrary filter combinations, or per-request timestamps/UUIDs turn Redis into a write-only trash bin that burns CPU and evicts valuable keys.</li>
  <li><strong>Already-fast indexed queries:</strong> PostgreSQL&#39;s own <code>shared_buffers</code> already serves hot indexed PK lookups from RAM in under 1 ms. Adding Redis in front adds network + serialization overhead plus invalidation bugs for negative gain.</li>
  <li><strong>Write-heavy or real-time data:</strong> as you measured in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-2-neu-da-hoc-redis">Lesson 9.2</a>, high write ratios constantly invalidate keys and risk stale-cache races. Never cache authoritative inventory counts, lab slot locks, or payment balances where stale reads break business rules.</li>
  <li><strong>Debugging &amp; staleness tax:</strong> &quot;I updated my room status / profile and the page still shows the old value!&quot; — stale state across Browser, Cloudflare, nginx, and Redis is one of the hardest bugs to trace (see <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-8-3-cache">Debugging Methodically 8.3 — Stale state</a>).</li>
  <li><strong>Extra failure mode &amp; RAM budget:</strong> Redis is another stateful dependency to monitor, bound with <code>maxmemory</code>, and survive when it restarts.</li>
</ol>

<table>
<thead>
<tr><th>Situation you observe</th><th>What to measure FIRST</th><th>Right engineering decision</th></tr>
</thead>
<tbody>
<tr><td>Indexed PK/FK lookup &lt; 2 ms, low load</td><td>Direct PG <code>p95</code> + CPU headroom</td><td><strong>Skip cache.</strong> Keep code simple; let PostgreSQL <code>shared_buffers</code> handle it.</td></tr>
<tr><td>Slow query 30&ndash;500 ms (missing index / N+1)</td><td><code>EXPLAIN (ANALYZE, BUFFERS)</code> + query count</td><td><strong>Fix SQL / index / N+1 first</strong> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-3-n-cong-1">Lesson 8.3</a>). Re-measure at 0% cache before deciding.</td></tr>
<tr><td>Unbounded search / random filters (Hit &lt; 30%)</td><td>Per-endpoint hit ratio + <code>evicted_keys</code></td><td><strong>Do not cache raw combinations.</strong> Fix DB/full-text index, or cache only top-N curated presets.</td></tr>
<tr><td>Heavy read-only aggregation (already indexed, ~15&ndash;100 ms), skewed Zipf reads (&gt; 90% hot)</td><td>Baseline vs Cold vs Warm load test</td><td><strong>Cache in Redis (or CDN if public)</strong> with jittered TTL + singleflight + pre-warm plan.</td></tr>
<tr><td>Strict consistency needed (seat booking, payment status)</td><td>Write rate + business impact of stale read</td><td><strong>Do not serve authoritative decision from cache.</strong> Enforce in PostgreSQL transaction.</td></tr>
<tr><td>High traffic public static/catalog pages</td><td>Cloudflare <code>cf-cache-status</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-3-cdn">Lesson 9.3</a>)</td><td><strong>Cache at CDN / nginx edge</strong> so requests never even wake Node.js or Redis.</td></tr>
</tbody>
</table>

<div class="note-ct"><p><strong>Real context on cuongthai.com (single 6 GB RAM VPS):</strong> On cuongthai.com, Next.js, Express/TypeScript, PostgreSQL/Prisma, and Redis all share <strong>one 6 GB RAM VPS</strong> — a machine that already suffered Linux OOM kills (<code>exit 137</code>) when heavy builds competed for memory. Caching low-hit search or per-user API responses in Redis eats RAM straight out of PostgreSQL&#39;s budget and triggers eviction churn. Equally important: remember cuongthai.com&#39;s real benchmark lesson when <code>Upstream stream ended without a terminal response event</code> was nearly blamed on a broken LLM model — until checking revealed another load test running concurrently! Before trusting <em>any</em> before/after or cold-vs-warm cache chart on staging, verify no cron job, backup, or second test is running at the same time.</p></div>

<h3>5. What if&hellip;? The attacker&#39;s angle and real-world incidents</h3>

<h4>Three &quot;what if&hellip;?&quot; drills to ask before shipping</h4>
<ul>
  <li><strong>What if Redis restarts at 07:00 during LabFlow registration?</strong> Because you ran a Cold Flush test (Demo 2 &amp; Demo 3A) and indexed the underlying SQL first, latency nudges upward briefly instead of piling past PostgreSQL&#39;s connection pool timeout or Cloudflare&#39;s ~100&ndash;125 second <code>524</code> cutoff.</li>
  <li><strong>What if a frontend PR accidentally appends <code>?_=Date.now()</code> or marketing params (<code>?fbclid=...</code>) to a cached API URL?</strong> Your per-endpoint hit ratio drops from <code>95%</code> to <code>0%</code> within minutes. A global Redis hit-ratio dashboard might barely twitch from <code>84%</code> to <code>80%</code>, whereas a per-endpoint hit-ratio alert pages you immediately.</li>
  <li><strong>What if staging only has 500 rows while production has 5 million?</strong> Even an uncached <code>Seq Scan</code> finishes in 0.4 ms on 500 rows, hiding a cache-masked slow query until production Redis flushes (see <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-5-moi-truong">Lesson 2.5</a> on staging data parity).</li>
</ul>

<h4>Attacker&#39;s angle: Cache-Busting &amp; LRU Eviction Flooding</h4>
<p>Attackers do not need a massive botnet to take down a site that relies on cache to hide slow queries. If an attacker discovers a slow endpoint like <code>/api/v1/search?q=...</code> or <code>/api/v1/rooms/:id?sort=...</code> whose raw query string feeds your cache key, they can send a modest stream of requests with randomized parameters (<code>?q=x91a&amp;cap=21&amp;tag=8831</code>). Two bad things happen at once:</p>
<ol>
  <li><strong>Cache-busting amplification:</strong> Every single request misses Redis (<code>0%</code> hit ratio) and hits PostgreSQL directly, turning a few dozen requests per second into 100% database CPU and pool exhaustion.</li>
  <li><strong>LRU eviction flooding:</strong> Every miss writes a brand-new garbage key into Redis (just like Demo 3 Part B&#39;s <code>evicted_keys = 239</code>!). Once Redis hits <code>maxmemory</code>, its <code>allkeys-lru</code> policy starts evicting <em>legitimate</em> hot keys — causing collateral cold-start misses across healthy endpoints too!</li>
</ol>
<p><strong>Four concrete defenses you can build today:</strong> (1) optimize and index the underlying SQL query first so uncached misses stay cheap; (2) <strong>whitelist and normalize</strong> allowed query parameters before building cache keys (never use raw <code>req.url</code> as a key!); (3) do not cache unbounded search/filter combinations in the same Redis namespace as hot catalog keys; and (4) enforce per-IP rate limiting (just as cuongthai.com limits AI requests per minute/day/IP — you will study traffic defense in depth in <a href="/courses/ddos-protection">DDoS Protection &amp; Traffic Defense</a>).</p>

<h4>Real-world incidents: when hidden bottlenecks surface at launch or state transitions</h4>
<ul>
  <li><strong>HealthCare.gov (October 1, 2013):</strong> On opening day, real uncached user registration flows overwhelmed backend components that narrow pre-launch tests failed to expose, bringing the portal down immediately. It remains the textbook warning against trusting optimistic small-scale tests that never exercise real working sets and uncached paths.</li>
  <li><strong>AWS us-east-1 (December 7, 2021 — <a href="https://aws.amazon.com/message/12721/" target="_blank" rel="noopener">official AWS summary</a>):</strong> An automated capacity-scaling operation on the main network triggered unexpected client behavior across internal services, saturating network devices between networks. While not a single Redis instance, the operational lesson is identical to cold-cache testing: systems rarely fail during calm, warm steady state — hidden feedback loops and storms erupt during <strong>state transitions</strong> (restarts, failovers, flushes, and sudden scaling). You will study large-scale peak operations and incident handling in depth in <a href="/courses/van-hanh-he-thong-lon">Operating Systems at Millions-of-Users Scale</a> and <a href="/courses/incident-response">Incident Response &amp; SRE On-call</a>.</li>
</ul>

<h3>6. How teams do this at work</h3>
<p>At a professional product or outsourcing engineering team (such as an outsourcing company or high-traffic web teams), adding or tuning a cache follows a strict five-step measurement workflow rather than guesswork:</p>
<ol>
  <li><strong>Approved load-test plan on staging:</strong> Write a short one-page test plan (target routes, realistic Zipf data distribution from production access logs, staging host notice in team chat, emergency stop switch, and confirmation that no third-party APIs or unauthorized hosts are touched — see <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Lesson 0.2</a>).</li>
  <li><strong>SLO pass/fail thresholds written BEFORE running:</strong> Define pass/fail criteria derived from your SLO (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-3-slo-va-toc-do-dot">Observability 9.3</a>) for <em>both</em> phases — for example: Warm <code>p95 &lt; 20 ms</code> and per-endpoint hit ratio <code>&gt; 95%</code>; Cold Flush <code>p95 &lt; 120 ms</code>, <code>errors &lt; 0.5%</code>, and zero pool timeouts.</li>
  <li><strong>Mandatory No-Cache Baseline + <code>pg_stat_statements</code> audit:</strong> Every PR that introduces a cache must include the baseline numbers <em>without</em> cache and a snapshot of <code>pg_stat_statements</code> sorted by <code>mean_exec_time</code>. If the SQL itself is missing an index, fix the SQL in a separate PR and measure first.</li>
  <li><strong>Before/After Performance Report to Tech Lead:</strong> Follow the golden rule &quot;one change, one measurement&quot;: record commit SHA, hardware/container limits, dataset size, and a side-by-side table (Before No-Cache vs. After Cold vs. After Warm, plus Redis memory and <code>evicted_keys</code>).</li>
  <li><strong>CI smoke guard + release regression tracking:</strong> Run a quick k6 smoke test with thresholds on PRs (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-5-ci">Lesson 4.5</a>), schedule full Cold + Warm runs on staging before major releases, and alert on sudden per-endpoint hit-ratio drops or <code>evicted_keys</code> spikes in Grafana (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-3-thoai-lui">Lesson 12.3</a>).</li>
</ol>

<h3>7. What interviewers will ask</h3>
<ul>
  <li><strong>Intern / Fresher — &quot;Redis <code>INFO stats</code> shows an 85% hit ratio, so caching is working well, right?&quot;</strong><br>
    <em>Model answer:</em> Not necessarily. Global hit ratio averages every key together, so one high-volume static key (like 100%-hit config) can hide a 0%-hit search endpoint that eats 95%+ of database time. I instrument hit ratio and DB execution time <em>per endpoint</em> (via route-template tags and <code>X-Cache</code>) and check <code>evicted_keys</code>.<br>
    <em>Follow-up &quot;Why?&quot;:</em> Why shouldn&#39;t you put the raw URL like <code>/rooms/42</code> as a Prometheus label?<br>
    <em>Common mistake:</em> Saying &quot;85% is great, above 80% means Redis is fine&quot; without checking per-endpoint breakdown or miss cost.</li>
  <li><strong>1&ndash;2 years backend — &quot;How would you load-test a new Redis cache before deploying to production?&quot;</strong><br>
    <em>Model answer:</em> I run at least three states with the same open-model traffic and a realistic Zipf key distribution (not one hardcoded ID!): (1) No-Cache Baseline, (2) Cold Cache right after <code>FLUSHDB</code> on staging (watching 1-second buckets for cold-start spikes and pool queues), and (3) Warm Steady State after realistic warmup, plus checking <code>pg_stat_statements</code> for hidden slow queries.<br>
    <em>Follow-up &quot;Why?&quot;:</em> Why did your warm cache at 92% hit ratio cut <code>p50</code> dramatically while <code>p95</code> barely moved?<br>
    <em>Common mistake:</em> Benchmarking only one warm ID with <code>ab</code> or forgetting to test the cold-start phase.</li>
  <li><strong>Mid / Senior — &quot;Our dashboard was green at <code>p95 = 3 ms</code> all month, then Redis restarted for 10 seconds and the whole API timed out with 503s. What happened and how do you prevent it?&quot;</strong><br>
    <em>Model answer:</em> The warm cache was likely masking an unindexed slow query (or N+1) and/or lacked singleflight protection. When Redis restarted cold, misses flooded a small DB connection pool and triggered a cascade. Prevention: inspect <code>pg_stat_statements</code> by <code>mean_exec_time</code>, run periodic cache-off load tests, fix/index the SQL first, add two-layer singleflight + pre-warming for top hot keys, and set explicit cold-start SLO gates.<br>
    <em>Follow-up &quot;Why?&quot;:</em> Why can a slow query stay hidden even if you check <code>pg_stat_statements</code> sorted by <code>total_exec_time</code>?<br>
    <em>Common mistake:</em> Only proposing &quot;add Redis HA / Sentinel&quot; without fixing the underlying unindexed query and cold-start behavior.</li>
  <li><strong>3+ years / SRE — &quot;Give a concrete example where adding Redis makes an API slower and harder to operate.&quot;</strong><br>
    <em>Model answer:</em> Caching an already-fast (&lt; 2 ms) indexed PK lookup under high-cardinality/low-hit traffic (say &lt; 20% hit) or heavy writes. On every miss, the app pays extra Redis <code>GET</code> + JSON serialize + Redis <code>SET</code> hops, raising <code>p50/p95</code>, consuming RAM, and causing LRU eviction churn that pushes out actually useful hot keys — while adding stale-data bugs and an extra failure mode.<br>
    <em>Follow-up &quot;Why?&quot;:</em> How would you defend a shared Redis instance from a cache-busting eviction flood on a search route?<br>
    <em>Common mistake:</em> Treating cache as &quot;always faster&quot; or ignoring memory eviction and operational complexity.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li>Ensure you have <code>cong-cu/pg-tam.mjs</code> and <code>cong-cu/redis-tam.mjs</code> from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Lesson 0.3</a> and run <code>node chay/perf-9-4-do-cache/01-hit-ratio-theo-endpoint.mjs</code>. Compare the global <code>INFO stats</code> hit ratio against the three individual endpoints, then <strong>disable Redis caching on <code>/api/v1/search</code></strong> (skip <code>redis.get</code>/<code>redis.set</code> and return <code>X-Cache: BYPASS</code>) and re-run to observe how Redis <code>keyspace_misses</code>, <code>GLOBAL_HIT_RATIO</code>, and <code>search</code> latency change. <em>Important:</em> do <strong>not</strong> drop <code>tag</code> from the cache key while <code>tag</code> still filters the SQL (<code>AND b.student_group LIKE ...</code>), or requests with different <code>tag</code> values will collide on the same key and return wrong data — only strip parameters from a cache key when they do not affect the response (such as <code>utm_source</code> or a cache-busting <code>_</code>).</li>
  <li>Run <code>node chay/perf-9-4-do-cache/02-truoc-sau-nguoi-vs-am.mjs</code> as-is and record all four rows. Next, edit <code>prewarm: 20</code> in scenario 3 to <code>prewarm: 100</code> (warming more of the working set) and re-run: watch how <code>Hit%</code> crosses <code>95%</code> and how <code>p95</code> drops sharply!</li>
  <li>Run <code>node chay/perf-9-4-do-cache/03-cache-che-truy-van-cham-va-khi-nao-hai.mjs</code>. Inspect the <code>EXPLAIN</code> plan before vs. after the index and the <code>pg_stat_statements</code> bomb during Stage A1. Then in Part B, change the repeat probability from <code>0.06</code> to <code>0.85</code> and re-run to find the break-even point where Redis finally beats direct indexed PostgreSQL on your machine.</li>
  <li><strong>Bonus (for your LabFlow capstone — previewing <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-5-lab">Lab 9</a>):</strong> Pick one endpoint in your own project, write its Before/After + Cold/Warm measurement table template, and verify whether its underlying SQL has an index via <code>EXPLAIN (ANALYZE, BUFFERS)</code>.</li>
</ol>
<p><strong>Done when:</strong> You have run all three scripts locally with zero errors, observed <code>search</code> consuming &gt;90% of DB time despite &gt;75% global hit ratio in Demo 1, verified <code>Hit% &gt; 95%</code> dropping <code>p95</code> in Demo 2 when raising <code>prewarm</code>, and seen direct indexed PostgreSQL beat low-hit Redis in Demo 3 Part B.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Per-endpoint hit ratio</span><span class="v">Cache hit percentage measured separately for each API route template so noisy static keys cannot hide broken endpoints.</span></div>
  <div class="kv"><span class="k">Cold cache / Cold-start cliff</span><span class="v">An empty cache (after restart, deploy, or flush) where initial requests miss together and create a temporary latency and DB-queue spike.</span></div>
  <div class="kv"><span class="k">Warm cache / Steady state</span><span class="v">A cache already populated with the realistic active working set (hot keys cached, real long tail still occasionally missing).</span></div>
  <div class="kv"><span class="k">Cache pre-warming</span><span class="v">Proactively loading the top-N hottest keys into cache before opening traffic so cold-start spikes stay within SLO.</span></div>
  <div class="kv"><span class="k">Cache masking</span><span class="v">When a high warm hit ratio hides an unindexed or slow SQL query until a cache flush or restart triggers a sudden outage.</span></div>
  <div class="kv"><span class="k">Key cardinality</span><span class="v">The number of distinct cache keys generated by an endpoint; unbounded cardinality destroys hit ratio and causes eviction churn.</span></div>
  <div class="kv"><span class="k">Eviction churn</span><span class="v">Continuous removal of existing keys (rising <code>evicted_keys</code>) when new keys exceed Redis <code>maxmemory</code>, eroding hit ratio across healthy routes.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Never trust a single global Redis hit ratio:</strong> a 100%-hit static config key can produce an 81.4% global average while a 0%-hit search route burns 99.2% of your PostgreSQL time.</li>
  <li><strong>Never benchmark a cache with one hardcoded ID:</strong> repeating <code>/rooms/1</code> fakes a 99.7% hit ratio and hides 100&times; more database work under realistic Zipf traffic.</li>
  <li><strong>Always measure three states with the same open-model workload:</strong> No-Cache Baseline, Cold Cache (with 1-second buckets), and realistic Warm Steady State — and set SLO thresholds for both Cold and Warm in k6.</li>
  <li><strong>Fix slow SQL before caching:</strong> inspect <code>pg_stat_statements</code> by <code>mean_exec_time</code> and run a cache-bypass (<code>0%</code>) test so a sudden Redis restart never turns a hidden <code>Seq Scan</code> into an outage.</li>
  <li><strong>Know when NOT to cache:</strong> wrapping an already-fast indexed lookup under low-hit / high-cardinality traffic makes <code>p50/p95/p99</code> slower (+36&ndash;44% in Demo 3B), causes LRU eviction churn, and adds stale-data bugs.</li>
  <li><strong>Check what else is running:</strong> isolate staging benchmarks from overlapping jobs or concurrent tests before trusting any before/after cache report.</li>
</ul>

<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation</span><span class="lc-sub">Reference for INFO stats, memory management, eviction policies (maxmemory-policy), and latency monitoring.</span></span>
</a>
<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">Grafana k6 Documentation</span><span class="lc-sub">Official guide to scenarios, constant-arrival-rate executors, custom Rate metrics, tags, and phase-specific thresholds.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/pgstatstatements.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL pg_stat_statements</span><span class="lc-sub">Official reference for tracking calls, mean_exec_time, max_exec_time, and total_exec_time to uncover cache-masked slow queries.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Monitoring Distributed Systems</span><span class="lc-sub">Why tail latency, saturation, and per-service signals beat global averages when operating production systems.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/message/12721/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">AWS Summary of the December 7, 2021 US-EAST-1 Event</span><span class="lc-sub">Official post-event summary illustrating how hidden client feedback loops erupt during state transitions and scaling events.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 9 &middot; Bài 9.4 &middot; Cache và CDN</span>
<h2>Tỉ lệ trúng tổng cao vẫn có thể che giấu một endpoint chậm, vách đá cache nguội và quả bom truy vấn chậm</h2>
<p class="lead">Qua <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-1-tang-cache">Bài 9.1</a> (năm tầng cache), <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-2-neu-da-hoc-redis">Bài 9.2</a> (khuôn Redis và stampede) và <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-3-cdn">Bài 9.3</a> (CDN Cloudflare), bạn đã biết đặt cache <em>ở đâu</em> và <em>bằng cách nào</em>. Giờ là bước kỹ thuật quan trọng nhất: <strong>chứng minh bằng số đo chịu tải thật xem cache có thật sự giúp ích không, nó cư xử thế nào lúc nguội so với lúc ấm, và liệu nó có đang âm thầm che giấu một truy vấn hỏng hay thậm chí làm hệ thống chậm thêm</strong>. Học xong bài này, bạn sẽ tách tỉ lệ trúng theo từng endpoint, chạy k6 so sánh trước/sau và nguội vs ấm có kỷ luật, lôi ra truy vấn chậm bị cache che bằng <code>pg_stat_statements</code>, và có bảng quyết định rõ ràng để biết khi nào <em>không</em> nên cache.</p>

<h3>1. Tỉ lệ trúng theo endpoint: vì sao con số tổng của Redis nói dối và cách đo đúng chỗ (Demo 1)</h3>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/redis/learn?lessonSlug=rd-6-5-do-bo-dem">Redis 6.5 — Đo bộ đệm: nó có giúp gì không đã?</a> (và <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-6-van-hanh-production">Node.js 12.6 — Vận hành Redis</a>): bạn đã biết cách soi chỉ số Redis an toàn mà không dùng lệnh <code>KEYS *</code> làm đứng hình server. Bài này <strong>không</strong> giảng lại các lệnh cơ bản đó — ta đi sâu vào <strong>vì sao tỉ lệ trúng tổng của Redis đánh lừa bạn dưới lưu lượng hỗn hợp</strong>, cách đo tỉ lệ trúng cùng thời gian CSDL tiết kiệm được <strong>theo từng endpoint</strong>, và vì sao benchmark một ID duy nhất luôn dựng ra tỉ lệ trúng giả 99,7%.</p></div>

<p><strong>Chưa học khoá Redis?</strong> Chỉ cần nhớ hai bộ đếm tổng trong lệnh <code>INFO stats</code> của Redis: <code>keyspace_hits</code> (số lần tìm thấy khoá) và <code>keyspace_misses</code> (số lần không thấy khoá). <strong>Tỉ lệ trúng</strong> (<em>hit ratio</em>) là <code>hits / (hits + misses)</code>. Rất nhiều đội chỉ dán duy nhất con số phần trăm tổng này lên Grafana rồi yên tâm khi thấy nó vượt 80%.</p>

<p>Hãy tưởng tượng <strong>quán phở giờ trưa</strong> lúc 12 giờ. Giả sử 90% khách gọi phở thường — đầu bếp chỉ việc múc nước dùng đã ninh sẵn ra tô trong 10 giây; còn 10% khách gọi lẩu bò tươi phải nhóm bếp nấu từ đầu mất 8 phút. Nếu chủ quán chỉ nhìn một con số tổng: &quot;90% đơn ra món ngay lập tức!&quot; thì bảng báo cáo đẹp như mơ. Nhưng thực tế, 10% đơn lẩu đó chiếm sạch mọi bếp lửa và kéo cả hàng khách gọi lẩu chờ dài cổ. Con số <code>GLOBAL_HIT_RATIO</code> của Redis giấu đúng cái bẫy y hệt như vậy.</p>

<p>Muốn đo tác động thật của cache, bạn phải tách <strong>ba tín hiệu theo từng endpoint</strong> thay vì nhìn một con số gộp:</p>
<ul>
  <li><strong>Tỉ lệ trúng theo endpoint (<em>per-endpoint hit ratio</em>):</strong> gắn nhãn bằng mẫu đường dẫn (ví dụ <code>/api/v1/rooms/:id</code>, tuyệt đối không gắn ID thô <code>/api/v1/rooms/42</code> kẻo nổ số lượng chuỗi nhãn metric!) kèm kết quả cache (<code>HIT</code>, <code>MISS</code>, <code>BYPASS</code>).</li>
  <li><strong>Thời gian CSDL (<em>DB time</em>) tiết kiệm được so với bị đốt:</strong> trúng 100% trên một truy vấn cấu hình chỉ tốn 0,3 ms chẳng cứu được mấy CPU, trong khi 69 lần trượt (<em>miss</em>) trên một truy vấn tìm kiếm tốn 18 ms có thể nuốt hơn 95% thời gian làm việc của PostgreSQL.</li>
  <li><strong>Phân phối khoá thực tế:</strong> lưu lượng thật không bao giờ đều tăm tắp và càng không bao giờ chỉ gọi 1 ID. Nó thường theo phân phối lệch <strong>Zipf / Pareto</strong> (nhóm nhỏ mục &quot;nóng&quot; chiếm phần lớn lượt đọc, còn một đuôi dài các mục ít xem vẫn đều đặn gây trượt cache).</li>
</ul>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Gắn nhãn tại App</span><span class="lz-d">Trả header <code>X-Cache: HIT|MISS|BYPASS</code> và tăng bộ đếm Prometheus <code>cache_requests_total{endpoint,result}</code> theo mẫu route.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Đo giá mỗi lần trượt</span><span class="lz-d">Ghi lại thời gian chạy SQL khi miss (<code>cache_miss_db_ms</code>) để biết endpoint nào mới thật sự đang đốt CPU PostgreSQL.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Theo dõi đẩy khoá</span><span class="lz-d">Đặt <code>evicted_keys</code> (số khoá bị đuổi) và <code>used_memory</code> cạnh hit ratio: tỉ lệ trúng tụt + đẩy khoá tăng nghĩa là tập dữ liệu nóng đã vượt RAM.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Kiểm bằng Load Test</span><span class="lz-d">Gắn chỉ số <code>Rate</code> tự định nghĩa trong k6 theo tag từng endpoint và phát dữ liệu Zipf thật thay vì lặp mãi một ID.</span></div>
</div>

<p>Ta chạy kiểm chứng cả hai cái bẫy ngay trên <strong>PostgreSQL 14.19</strong> thật (300 phòng LabFlow + 150.000 lượt đặt phòng) và <strong>Redis 8.2.2</strong> thật bằng máy phát tải <strong>mô hình mở</strong> (<em>open model</em> — gửi cố định 140 req/s bất kể server nhanh hay chậm, tránh lỗi coordinated omission ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">Bài 1.5</a>). API có 3 endpoint thực tế: cấu hình học kỳ tĩnh (60% lưu lượng, 1 khoá duy nhất), chi tiết phòng (25% lưu lượng, lệch Zipf 82/18 trên 300 phòng) và tìm kiếm nhiều bộ lọc (15% lưu lượng, nhiều tổ hợp tham số — <em>high cardinality</em>).</p>

<p><em>Lưu ý: cả ba demo trong bài cần <code>cong-cu/pg-tam.mjs</code> và <code>cong-cu/redis-tam.mjs</code> dựng ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Bài 0.3 — Dựng lab</a>, kèm tệp <code>chay/perf-9-4-do-cache/pg-wire.mjs</code> và gói <code>ioredis</code>. Mọi số đo bên dưới được đo trên máy soạn (macOS arm64, Node 26.8.1), một lần chạy — máy bạn sẽ khác.</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-9-4-do-cache/01-hit-ratio-theo-endpoint.mjs (trích phần lõi)</span>
<span class="tok-comment">// Cần cong-cu/pg-tam.mjs &amp; cong-cu/redis-tam.mjs dựng ở Bài 0.3 (perf-0-3-cai-lab)</span>
const epStats = new Map();
function recordEp(ep, hit, dbMs) {
  if (!epStats.has(ep)) epStats.set(ep, { hit: 0, miss: 0, dbMs: 0 });
  const s = epStats.get(ep);
  if (hit) s.hit++;
  else { s.miss++; s.dbMs += dbMs; }
}

<span class="tok-comment">// Tải mô hình mở hỗn hợp: 60% config (1 khoá), 25% room_detail (Zipf), 15% search (nhiều tổ hợp)</span>
const mixRun = await runOpenLoad({
  rateRps: 140,
  durationMs: 3000,
  pickPath: (i) =&gt; {
    const p = rand();
    if (p &lt; 0.60) return { endpoint: &#39;config&#39;, path: &#39;/api/v1/config/semesters&#39; };
    if (p &lt; 0.85) {
      const roomId = rand() &lt; 0.82 ? (1 + Math.floor(rand() * 20)) : (21 + Math.floor(rand() * 280));
      return { endpoint: &#39;room_detail&#39;, path: &#96;/api/v1/rooms/&#36;{roomId}&#96; };
    }
    const q = terms[Math.floor(rand() * terms.length)];
    const cap = 20 + Math.floor(rand() * 12) * 2;
    const tag = String(i % 25);
    return { endpoint: &#39;search&#39;, path: &#96;/api/v1/search?q=&#36;{q}&amp;cap=&#36;{cap}&amp;tag=&#36;{tag}&#96; };
  },
});</code></pre>

<div class="out">=== PART A: GLOBAL REDIS HIT RATIO vs PER-ENDPOINT BREAKDOWN (open model 140 req/s, 3s) ===
Global Redis INFO stats -&gt; keyspace_hits=342  keyspace_misses=78  GLOBAL_HIT_RATIO=81.4%
Endpoint        | Reqs | HIT | MISS | Hit%   | p50(ms) | p95(ms) | p99(ms) | DB_time(ms) | %_of_DB_time
----------------+------+-----+------+--------+---------+---------+---------+-------------+-------------
config          |  273 | 273 |    0 | 100.0% |    0.58 |    0.94 |    1.92 |         0.0 |         0.0%
room_detail     |   78 |  69 |    9 |  88.5% |    0.57 |    1.94 |    2.79 |        10.3 |         0.8%
search          |   69 |   0 |   69 |   0.0% |   18.30 |   26.84 |   38.14 |      1211.2 |        99.2%

=== PART B: FAKE 1-ID BENCHMARK vs REALISTIC ZIPF DISTRIBUTION (/api/v1/rooms/:id, 120 req/s, 2.5s) ===
Fake 1-ID (/rooms/1 only)  -&gt; Hit=99.7% (299/300) | p50=0.43ms | p95=0.62ms | p99=0.71ms | DB_ms=0.8ms
Realistic Zipf (300 rooms) -&gt; Hit=71.7% (215/300) | p50=0.51ms | p95=1.75ms | p99=1.94ms | DB_ms=84.9ms</div>

<p>Đọc kỹ hai khối output thật đó — chúng giải thích vì sao nhiều hệ thống trông rất đẹp ở bảng tổng nhưng vẫn sập vào ngày đông khách:</p>
<ol>
  <li><strong>Ảo giác 81,4% (Phần A):</strong> Con số tổng <code>INFO stats</code> của Redis báo <code>81,4%</code> trúng (<code>342</code> hit, <code>78</code> miss). Nếu dừng ở đây, bạn tưởng Redis đang gánh rất ổn. Khi bóc theo endpoint, sự thật lộ rõ: <code>config</code> bơm khống 273 lượt trúng <code>100,0%</code> dễ ợt vào tổng, trong khi <code>/api/v1/search</code> đạt đúng <strong><code>0,0%</code> trúng</strong> (<code>0/69</code>), kéo <code>p95</code> lên <code>26,84 ms</code>, <code>p99</code> lên <code>38,14 ms</code>, và nuốt tới <strong><code>99,2%</code> tổng thời gian thực thi của PostgreSQL (<code>1.211,2 ms</code>)</strong>! Cache bộ lọc tìm kiếm thô như vậy tốn oan 69 lệnh <code>GET</code> + 69 lệnh <code>SET</code> + RAM Redis mà không cứu nổi một truy vấn nào.</li>
  <li><strong>Cú lừa của benchmark 1 ID (Phần B):</strong> Bắn <code>ab</code> hoặc k6 vào đúng một đường dẫn cố định <code>/api/v1/rooms/1</code> cho kết quả đẹp mê ly: <code>99,7%</code> hit, <code>p95 = 0,62 ms</code>, chỉ tốn <code>0,8 ms</code> thời gian DB. Đổi sang phân phối Zipf thực tế trên 300 phòng, tỉ lệ trúng rơi xuống <code>71,7%</code>, <code>p95</code> tăng <strong>2,8&times;</strong> (<code>0,62 ms &rarr; 1,75 ms</code>), và lượng việc đổ xuống PostgreSQL tăng tới <strong>106&times;</strong> (<code>0,8 ms &rarr; 84,9 ms</code>)! Điều này nối thẳng với <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-3-kich-ban">Bài 2.3</a>: dữ liệu test đa dạng là bắt buộc mỗi khi có cache nằm trên đường đi.</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Benchmark một API có cache bằng một ID duy nhất (hoặc một mảng 5 ID lặp đi lặp lại) luôn tạo ra tỉ lệ trúng giả ~99,7%.</strong> Request đầu tiên làm ấm duy nhất khoá đó, rồi 9.999 request sau chỉ đo xem Redis trả <code>GET</code> nhanh cỡ nào chứ không hề kiểm thử tải thật lên PostgreSQL. Biểu đồ trên staging đẹp gấp mười lần thực tế, tới lúc người dùng thật kéo vào với hàng nghìn ID khác nhau thì DB mới nghẽn. Luôn rút phân phối khoá (nhóm nóng + đuôi dài) từ log nginx hoặc analytics thật trước khi đo cache.</p></div>

<h3>2. Chạy k6 với cache nguội và ấm: phép đo trước/sau có kỷ luật (Demo 2)</h3>

<p>Quay lại hình ảnh <strong>quán phở</strong>. Buổi tổng duyệt lúc 12 giờ 30 khi nồi nước dùng đã sôi sẵn (<strong>cache ấm — warm cache</strong>) cho bạn biết nhịp phục vụ lúc ổn định. Nó <em>không nói gì</em> về cảnh 6 giờ sáng khi nồi còn trống trơn (<strong>cache nguội — cold cache</strong>) — hoặc lúc 12 giờ 15 ai đó lỡ làm đổ nồi nước dùng (Redis khởi động lại, bị OOM hoặc chuyển dự phòng). Nếu backend của bạn chỉ sống nổi khi cache ấm 98%, hệ thống chỉ cách một lần sập đúng một lệnh khởi động lại Redis.</p>

<p>Vì vậy, một phép đo trước/sau cho cache có kỷ luật không bao giờ chỉ chạy &quot;1 lần trước, 1 lần sau&quot;. Nó đo <strong>bốn trạng thái kiểm soát chặt</strong> trên <strong>cùng một nhịp tải mở và cùng một chuỗi khoá Zipf giống hệt nhau</strong> (cùng seed sinh ngẫu nhiên, cùng cỡ pool PostgreSQL, cùng mục tiêu SLO viết trước theo <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-4-tieu-chi">Bài 2.4</a>):</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Trước: Mốc không cache (Baseline 0% Hit)</div><div class="lz-nsub">Đo thẳng PostgreSQL trước khi thêm cache. Ghi <code>DB_sql</code>, <code>PoolQ</code>, <code>p50/p95/p99</code> và xem API chưa cache đạt hay trượt SLO.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Sau: Cache nguội ngây thơ (<code>FLUSHDB</code>, Naive)</div><div class="lz-nsub">Xoá sạch Redis ngay trước khi xả tải ở đúng nhịp mục tiêu. Soi <strong>vách đá khởi động nguội ở giây đầu</strong> và xem hàng đợi pool có dựng đứng không.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Sau: Cache nguội + Làm ấm trước Top-N + Singleflight</div><div class="lz-nsub">Nạp sẵn (<em>pre-warm</em>) nhóm khoá nóng nhất (vd 20 phòng hot) và gom request trùng (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-2-neu-da-hoc-redis">Bài 9.2</a>). Kiểm chứng đỉnh nguội biến mất.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Sau: Cache ấm ổn định (Warm Steady State)</div><div class="lz-nsub">Làm ấm tập dữ liệu hoạt động thực tế (đừng nạp 100% mọi khoá — giữ nguyên đuôi dài hay trượt!) rồi đo <code>Hit%</code>, <code>p95</code>, <code>p99</code> lúc ổn định.</div></div></div>
</div>

<p>Ta chạy cả 4 trạng thái trong <strong>Demo 2</strong> trên endpoint xem lịch trống theo tầng của LabFlow (<code>GET /api/v1/rooms/:id/availability</code>, tổng hợp trên 180.000 lượt đặt của 12 phòng liền kề, SQL đã có index chạy <code>Execution Time: 13.176 ms</code>, pool PostgreSQL <code>max = 4</code>). Tính nhẩm trước bằng Định luật Little (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-2-thong-luong">Bài 1.2</a>): ở nhịp tải mở <code>360 req/s</code>, <code>L = &lambda; &times; W = 360 &times; 0,0132 s = 4,74</code> truy vấn đồng thời — vượt trần <code>4</code> kết nối của pool! Nên khi chưa có cache, hàng đợi <em>chắc chắn</em> sẽ xếp dài. Xem số đo thật trên PostgreSQL 14.19 + Redis 8.2.2:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-9-4-do-cache/02-truoc-sau-nguoi-vs-am.mjs (trích phần lõi)</span>
<span class="tok-comment">// Cần cong-cu/pg-tam.mjs &amp; cong-cu/redis-tam.mjs dựng ở Bài 0.3 (perf-0-3-cai-lab)</span>
const scenarios = [
  { name: &#39;1. Before (No Cache)&#39;, mode: &#39;nocache&#39;, flush: true, prewarm: 0 },
  { name: &#39;2. After: Cold Cache (Naive)&#39;, mode: &#39;naive&#39;, flush: true, prewarm: 0 },
  { name: &#39;3. After: Cold + Pre-warm20 + SF&#39;, mode: &#39;singleflight&#39;, flush: true, prewarm: 20 },
  { name: &#39;4. After: Warm Cache (Steady)&#39;, mode: &#39;singleflight&#39;, flush: false, prewarm: 0 },
];

<span class="tok-comment">// Mọi kịch bản chạy lại ĐÚNG cùng một chuỗi Zipf 360 req/s (seed: 202694) để so công bằng</span>
const { records, elapsedSec } = await runOpenPhase({
  rateRps: 360,
  durationMs: 3000,
  mode: sc.mode,
  seed: 202694,
});</code></pre>

<div class="out">Single-request indexed aggregation SQL: Execution Time: 13.176 ms
Load profile: open model 360 req/s x 3s (1080 reqs/run), PG pool max=4, Zipf 90% top-20 / 10% rooms 21..180
SLO target: p95 &lt; 20.0 ms, p99 &lt; 45.0 ms, errors = 0

Scenario                         | Hit%  | DB_sql | PoolQ | p50(ms) | p95(ms) | p99(ms) | max(ms) | SLO
---------------------------------+-------+--------+-------+---------+---------+---------+---------+-----
1. Before (No Cache)             |  0.0% |   1080 |    19 |   41.72 |   59.22 |   62.32 |    63.5 | FAIL
2. After: Cold Cache (Naive)     | 90.6% |    102 |     1 |    0.33 |   11.38 |   13.07 |    18.3 | PASS
3. After: Cold + Pre-warm20 + SF | 92.5% |     81 |     0 |    0.35 |   11.52 |   12.47 |    14.3 | PASS
4. After: Warm Cache (Steady)    | 98.1% |     21 |     0 |    0.43 |    2.29 |   14.35 |    31.2 | PASS

=== 1-SECOND TIMELINE: COLD START CLIFF vs WARM STEADY ===
2. After: Cold Cache (Naive): [0-1s: Hit=85%, p95=11.6ms, p99=14.1ms]  [1-2s: Hit=92%, p95=11.4ms, p99=13.2ms]  [2-3s: Hit=94%, p95=11.3ms, p99=11.8ms]
4. After: Warm Cache (Steady): [0-1s: Hit=98%, p95=2.3ms, p99=11.4ms]  [1-2s: Hit=98%, p95=2.8ms, p99=22.7ms]  [2-3s: Hit=98%, p95=1.5ms, p99=11.8ms]</div>

<p>Bốn phát hiện cực sắc rút ra trực tiếp từ lần đo thật trên (macOS arm64, Node 26.8.1, một lần chạy):</p>
<ul>
  <li><strong>Trước vs Sau (Ấm) — <code>p95</code> giảm thật 25,9&times;:</strong> Khi không có cache, <code>1.080</code> câu SQL dồn vào pool 4 kết nối, tạo hàng đợi <code>PoolQ = 19</code> và đẩy <code>p95</code> lên <code>59,22 ms</code> (<strong>TRƯỢT SLO</strong>). Khi cache ấm thực tế (<code>98,1%</code> hit), số truy vấn PostgreSQL giảm <strong>51,4&times;</strong> (<code>1.080 &rarr; 21</code>), <code>PoolQ</code> về <code>0</code>, còn <code>p95</code> rớt xuống <code>2,29 ms</code> (<strong>ĐẠT SLO</strong>).</li>
  <li><strong>Cache Nguội vs Cache Ấm lệch nhau 5,0&times; ở <code>p95</code>:</strong> Dù Cache Nguội (Naive) đã cắt truy vấn DB đi 10,6&times;, <code>p95</code> của nó vẫn nằm ở <code>11,38 ms</code> — <strong>chậm gấp 5,0 lần</strong> Cache Ấm (<code>2,29 ms</code>). Nhìn dòng thời gian từng giây: ở giây <code>0-1s</code>, tỉ lệ trúng chỉ mới <code>85%</code> rồi nhích dần lên <code>94%</code> ở giây <code>2-3s</code>, còn Cache Ấm giữ vững <code>98%</code> và <code>p95 = 1,5&ndash;2,8 ms</code> ngay từ giây đầu tiên.</li>
  <li><strong>Vì sao Pre-warm 20 phòng + Singleflight vẫn có <code>p95 = 11,52 ms</code>?</strong> Nạp sẵn 20 phòng nóng cắt thêm 21 truy vấn nguội, đưa <code>PoolQ</code> về <code>0</code> và hạ <code>max</code> từ <code>18,3 ms &rarr; 14,3 ms</code> — nhưng tỉ lệ trúng tổng mới đạt <code>92,5%</code> (vẫn dưới mốc <code>95%</code> vì 10% lưu lượng rơi vào 160 phòng đuôi dài chưa có trong Redis!). Đúng như bạn đã thấy ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-2-neu-da-hoc-redis">Bài 9.2</a>, hễ tỉ lệ trượt lớn hơn <code>5%</code> thì phân vị thứ 95 <em>bắt buộc</em> chạm vào độ trễ truy vấn DB (~11,5 ms). Tương tự, ở Cache Ấm (<code>98,1%</code> trúng &rarr; <code>1,9% &gt; 1%</code> trượt), <code>p95</code> xuống đẹp <code>2,29 ms</code> nhưng <code>p99</code> vẫn đứng ở độ trễ miss (<code>14,35 ms</code>)!</li>
  <li><strong>Báo cáo phải ghi CẢ Nguội lẫn Ấm:</strong> Chỉ khoe con số <code>p95 = 2,29 ms</code> (Ấm) là che giấu mức <code>11,38 ms</code> lúc khởi động nguội và mức sập <code>59,22 ms</code> khi Redis mất kết nối.</li>
</ul>

<table>
<thead>
<tr><th>Chỉ số</th><th>Trước (Không cache)</th><th>Sau (Nguội Naive)</th><th>Sau (Nguội + Pre-warm + SF)</th><th>Sau (Ấm ổn định)</th></tr>
</thead>
<tbody>
<tr><td><strong>Tỉ lệ trúng (Hit%)</strong></td><td><code>0,0%</code></td><td><code>90,6%</code> (<code>85%</code> ở 0&ndash;1s)</td><td><code>92,5%</code></td><td><code>98,1%</code></td></tr>
<tr><td><strong>Số câu SQL PostgreSQL</strong></td><td><code>1.080</code></td><td><code>102</code> (&minus;90,6%)</td><td><code>81</code> (&minus;92,5%)</td><td><code>21</code> (&minus;98,1%)</td></tr>
<tr><td><strong>Hàng đợi pool tối đa</strong></td><td><code>19</code></td><td><code>1</code></td><td><code>0</code></td><td><code>0</code></td></tr>
<tr><td><strong><code>p50</code> / <code>p95</code> / <code>p99</code></strong></td><td><code>41,72</code> / <code>59,22</code> / <code>62,32 ms</code></td><td><code>0,33</code> / <code>11,38</code> / <code>13,07 ms</code></td><td><code>0,35</code> / <code>11,52</code> / <code>12,47 ms</code></td><td><code>0,43</code> / <code>2,29</code> / <code>14,35 ms</code></td></tr>
<tr><td><strong>SLO (<code>p95 &lt; 20</code>, <code>p99 &lt; 45</code>)</strong></td><td><strong>TRƯỢT (FAIL)</strong></td><td>ĐẠT (sát ngưỡng)</td><td>ĐẠT (0 chờ pool)</td><td><strong>ĐẠT (p95 nhanh hơn 25,9&times;)</strong></td></tr>
</tbody>
</table>

<h4>Viết kịch bản k6 chạy nối tiếp Cache Nguội &rarr; Làm ấm &rarr; Cache Ấm</h4>
<p>Trên máy cá nhân đã cài Docker và k6 (như ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Bài 0.3</a> và <a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-1-executor">Bài 4.1</a>), bạn chạy trọn chu trình Nguội &rarr; Làm ấm &rarr; Ấm ổn định trong một kịch bản k6 bằng các <code>scenarios</code> nối tiếp qua <code>startTime</code>, dùng executor mô hình mở <code>constant-arrival-rate</code>, chỉ số <code>Rate</code> tự định nghĩa cho tỉ lệ trúng theo endpoint, và đặt <code>thresholds</code> tách riêng cho pha nguội và pha ấm:</p>

<pre><code class="language-javascript"><span class="tok-comment">// k6-cold-vs-warm.js — kịch bản k6 minh hoạ (đoạn này không chạy trong bài vì máy soạn chưa</span>
<span class="tok-comment">// cài k6; hành vi tải mở và tách pha Nguội/Ấm tương đương đã chạy thật ở Demo 2 phía trên)</span>
import http from &#39;k6/http&#39;;
import { check } from &#39;k6&#39;;
import { Rate } from &#39;k6/metrics&#39;;

const cacheHitRatio = new Rate(&#39;cache_hit_ratio&#39;);
const BASE_URL = __ENV.BASE_URL || &#39;http://127.0.0.1:19745&#39;;

export const options = {
  scenarios: {
    <span class="tok-comment">// Pha 1: chạy ngay sau khi FLUSHDB Redis trên staging (cache nguội!)</span>
    cold_start: {
      executor: &#39;constant-arrival-rate&#39;,
      rate: 150,
      timeUnit: &#39;1s&#39;,
      duration: &#39;30s&#39;,
      preAllocatedVUs: 40,
      maxVUs: 120,
      startTime: &#39;0s&#39;,
      tags: { phase: &#39;cold&#39; },
      exec: &#39;hitAvailability&#39;,
    },
    <span class="tok-comment">// Pha 2: giai đoạn làm ấm tự nhiên (tách tag để không trộn vào ngưỡng ấm)</span>
    warmup_fill: {
      executor: &#39;constant-arrival-rate&#39;,
      rate: 100,
      timeUnit: &#39;1s&#39;,
      duration: &#39;45s&#39;,
      preAllocatedVUs: 30,
      maxVUs: 80,
      startTime: &#39;35s&#39;,
      tags: { phase: &#39;warmup&#39; },
      exec: &#39;hitAvailability&#39;,
    },
    <span class="tok-comment">// Pha 3: đo ổn định khi cache đã ấm</span>
    warm_steady: {
      executor: &#39;constant-arrival-rate&#39;,
      rate: 150,
      timeUnit: &#39;1s&#39;,
      duration: &#39;60s&#39;,
      preAllocatedVUs: 40,
      maxVUs: 120,
      startTime: &#39;85s&#39;,
      tags: { phase: &#39;warm&#39; },
      exec: &#39;hitAvailability&#39;,
    },
  },
  thresholds: {
    &#39;http_req_failed&#39;: [&#39;rate&lt;0.005&#39;],
    &#39;http_req_duration{phase:cold,endpoint:availability}&#39;: [&#39;p(95)&lt;120&#39;, &#39;p(99)&lt;250&#39;],
    &#39;http_req_duration{phase:warm,endpoint:availability}&#39;: [&#39;p(95)&lt;20&#39;, &#39;p(99)&lt;45&#39;],
    &#39;cache_hit_ratio{phase:warm,endpoint:availability}&#39;: [&#39;rate&gt;0.95&#39;],
  },
};

function pickZipfRoomId() {
  <span class="tok-comment">// 90% lưu lượng vào 20 phòng nóng; 10% rải xuống đuôi dài phòng 21..180</span>
  return Math.random() &lt; 0.90
    ? 1 + Math.floor(Math.random() * 20)
    : 21 + Math.floor(Math.random() * 160);
}

export function hitAvailability() {
  const id = pickZipfRoomId();
  const res = http.get(&#96;&#36;{BASE_URL}/api/v1/rooms/&#36;{id}/availability?mode=singleflight&#96;, {
    tags: { endpoint: &#39;availability&#39; },
  });
  check(res, { &#39;status 200&#39;: (r) =&gt; r.status === 200 });
  const isHit = (res.headers[&#39;X-Cache&#39;] || &#39;&#39;).toUpperCase() === &#39;HIT&#39;;
  <span class="tok-comment">// Bỏ trường phase ở đây để k6 tự kế thừa tags.phase từ từng scenario</span>
  cacheHitRatio.add(isHit, { endpoint: &#39;availability&#39; });
}</code></pre>

<p><em>(Đoạn này không chạy trong bài — máy soạn không cài <code>k6</code>; hành vi mô hình mở <code>constant-arrival-rate</code>, phân phối Zipf và tách pha Nguội/Ấm tương đương đã chạy thật ở Demo 2 phía trên. Lưu ý hai điểm khi bạn chạy trên máy mình: trước khi gõ <code>k6 run k6-cold-vs-warm.js</code>, chạy <code>redis-cli FLUSHDB</code> trên Redis staging — TUYỆT ĐỐI không chạy trên production! — và <strong>không</strong> truyền cứng trường <code>phase</code> trong <code>cacheHitRatio.add(isHit, { endpoint: &#39;availability&#39; })</code> vì sẽ ghi đè mất <code>tags.phase</code> của từng scenario; bỏ trường này đi giúp chỉ số tuỳ chỉnh tự kế thừa nhãn <code>cold</code> / <code>warmup</code> / <code>warm</code> để ngưỡng <code>cache_hit_ratio{phase:warm,endpoint:availability}</code> lọc đúng các mẫu của pha ấm.)</em></p>

<h3>3. Cache che mất truy vấn chậm: quả bom hẹn giờ dưới đáy PostgreSQL (Demo 3A)</h3>

<p>Đây là cái bẫy nguy hiểm bậc nhất khi dùng cache ngoài đời thật. Hãy tưởng tượng chủ một cửa hàng thấy tường nhà nứt toác, thay vì gọi thợ xây lại thì lại kê một cái tủ trưng bày cao che kín vết nứt. Khách vào khen cửa hàng đẹp suốt nhiều tháng. Tới ngày dọn quán phải dịch cái tủ sang một bên — cả mảng tường đổ sập ngay lập tức.</p>

<p>Trong backend, cái tủ trưng bày chính là Redis còn vết nứt là <strong>một câu SQL chậm thiếu index</strong>. Lập trình viên viết một câu báo cáo quét trọn 320.000 dòng (<code>Seq Scan</code>, mất ~25 ms trên máy mạnh — còn trên VPS thật vài triệu dòng có thể mất 300&ndash;800 ms!). Họ bọc thêm 60 giây Redis bên ngoài, chạy test thấy <code>p95 = 1,99 ms</code> xanh rì rồi đẩy thẳng lên production. Suốt nhiều tuần biểu đồ Grafana êm ru vì 97,8% lượt gọi không chạm vào PostgreSQL. Rồi một ngày Redis khởi động lại để vá bảo mật, chạm trần RAM phải đẩy khoá, hoặc gặp đợt request có nhiều ID lạ. Lập tức dòng miss ập thẳng vào câu <code>Seq Scan</code> qua cái pool PostgreSQL bé xíu, độ trễ vọt gấp 10&times;&ndash;50&times;, và cả API treo cứng.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Ngày 1&ndash;30 &middot; Ảo giác xanh</span><span class="lz-v">Redis ấm gánh <code>97,8%</code> lượt gọi trong <code>0,59 ms</code> (<code>p95 = 1,99 ms</code>). Biểu đồ đẹp; không ai nhìn <code>10</code> lượt miss chậm lẩn trong <code>pg_stat_statements</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Ngòi nổ &middot; Mất cache</span><span class="lz-v">Redis restart, bị flush, đầy <code>maxmemory</code> đẩy khoá, hoặc bị xả nhiều tham số lạ. Tỉ lệ trúng rơi đột ngột.</span></div>
<div class="lz-layer"><span class="lz-k">Vụ nổ &middot; SQL thiếu index</span><span class="lz-v">Hàng chục lượt miss dội vào <code>Seq Scan</code> (<code>25,2 ms</code>/lần) qua pool 4 kết nối &rarr; xếp hàng &rarr; <code>p95</code> vọt <strong>10,4&times;</strong> (trên bảng lớn hơn sẽ thành <code>503</code> / Cloudflare <code>524</code>).</span></div>
<div class="lz-layer"><span class="lz-k">Cách sửa gốc &middot; Index trước</span><span class="lz-v">Thêm index tổng hợp và <strong>đo khi TẮT hẳn cache (0%)</strong> rồi mới bật lại Redis. Giờ dù Redis bị flush đột ngột, <code>p95</code> vẫn nằm gọn trong SLO.</span></div>
</div>

<p>Ta dựng lại đúng quả bom hẹn giờ này trong <strong>Demo 3 Phần A</strong> trên <strong>PostgreSQL 14.19</strong> thật có bật <code>shared_preload_libraries=pg_stat_statements</code> (công cụ ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-2-tim-cham">Bài 8.2</a>) và <code>EXPLAIN (ANALYZE, BUFFERS)</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-1-neu-da-hoc-pg">Bài 8.1</a>) trên bảng <code>lab_bookings</code> 320.000 dòng:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-9-4-do-cache/03-cache-che-truy-van-cham-va-khi-nao-hai.mjs (trích Phần A)</span>
<span class="tok-comment">// Bật pg_stat_statements + tắt parallel worker để sát môi trường VPS 2 vCPU thật</span>
pg = await batPgTam(PG_PORT, {
  conf: [
    &#39;shared_buffers=64MB&#39;,
    &#39;max_parallel_workers_per_gather=0&#39;,
    &#39;shared_preload_libraries=pg_stat_statements&#39;,
    &#39;pg_stat_statements.track=all&#39;,
  ],
});

<span class="tok-comment">// Soi pg_stat_statements trong lúc A1 (Cache Ấm) tưởng như rất xanh:</span>
const pgStatA1 = pg.psql(
  &#96;SELECT calls || &#39; calls, mean=&#39; || round(mean_exec_time::numeric, 2) || &#39;ms, max=&#39; || round(max_exec_time::numeric, 2) || &#39;ms&#39;
   FROM pg_stat_statements WHERE query LIKE &#39;%FROM lab_bookings%&#39; ORDER BY total_exec_time DESC LIMIT 1;&#96;
);

<span class="tok-comment">// Bước A3: Sửa SQL TRƯỚC bằng index tổng hợp, rồi đo khi tắt hẳn cache (0%)!</span>
pg.psql(&#96;CREATE INDEX idx_lab_bookings_room_status_day ON lab_bookings(room_id, status, slot_day); ANALYZE lab_bookings;&#96;);</code></pre>

<div class="out">=== PART A: CACHE MASKING AN UNINDEXED SLOW QUERY (320,000 rows, PG pool max=4) ===
EXPLAIN BEFORE index: -&gt;  Seq Scan on lab_bookings  (cost=0.00..12702.00 rows=1729 width=4) (actual time=0.014..24.910 rows=1675 loops=1) | Execution Time: 25.245 ms
EXPLAIN AFTER  index: -&gt;  Bitmap Index Scan on idx_lab_bookings_room_status_day  (cost=0.00..29.75 rows=1706 width=0) (actual time=0.134..0.134 rows=1675 loops=1) | Execution Time: 3.179 ms

Stage (180 req/s open model)     | Hit%  | p50(ms) | p95(ms) | p99(ms) | max(ms) | Err | PoolQ
---------------------------------+-------+---------+---------+---------+---------+-----+------
A1. Unindexed + Warm Cache       | 97.8% |    0.59 |    1.99 |   28.26 |    41.5 |   0 |     0
A2. Unindexed + Cold Flush!      | 83.6% |    0.45 |   20.60 |   23.58 |    27.7 |   0 |     2
A3. Indexed + NO Cache (0%)      |  0.0% |    1.90 |    6.86 |   11.96 |    16.1 |   0 |     0
A4. Indexed + Cold Flush         | 84.4% |    0.52 |    2.59 |    4.49 |     9.3 |   0 |     0
Hidden bomb inside pg_stat_statements during A1 (Warm Cache): 10 calls, mean=24.94ms, max=38.81ms</div>

<p>Từng con số thật ở trên phơi bày toàn bộ câu chuyện (đo trên macOS arm64, Node 26.8.1, một lần chạy):</p>
<ul>
  <li><strong>Bước A1 (ảo giác xanh):</strong> Khi cache ấm đạt <code>97,8%</code> hit, <code>p50 = 0,59 ms</code> và <code>p95 = 1,99 ms</code>. Chỉ có hai manh mối lặng lẽ báo động: <code>p99 = 28,26 ms</code> và dòng <code>pg_stat_statements</code> ghi <code>10 calls, mean = 24,94 ms, max = 38,81 ms</code> từ một cú <code>Seq Scan</code> toàn bảng!</li>
  <li><strong>Bước A2 (vụ nổ):</strong> Xoá trắng Redis ngay trước đúng dòng tải <code>180 req/s</code> đó &rarr; <code>p95</code> nhảy vọt <strong>10,4&times;</strong> (<code>1,99 ms &rarr; 20,60 ms</code>) và bắt đầu có người xếp hàng ở pool (<code>PoolQ = 2</code>). Nếu bảng có 5 triệu dòng thay vì 320.000 dòng, cú <code>Seq Scan</code> kéo dài hàng trăm mili-giây sẽ làm nghẽn cứng cả pool và trả lỗi <code>503</code>.</li>
  <li><strong>Bước A3 (kỷ luật vàng — sửa SQL, đo khi TẮT hẳn cache!):</strong> Thêm index tổng hợp <code>idx_lab_bookings_room_status_day</code> giúp PostgreSQL đổi từ <code>Seq Scan</code> (<code>25,245 ms</code>) sang <code>Bitmap Index Scan</code> (<code>3,179 ms</code> — <strong>SQL nhanh hơn 7,9&times;</strong>). Ngay cả khi tắt sạch Redis (<strong><code>0,0%</code> cache</strong>!), API vẫn gánh ngon 180 req/s ở mức <code>p95 = 6,86 ms</code>, <code>p99 = 11,96 ms</code>, <code>PoolQ = 0</code> — <strong>nhanh hơn A2 tới 3,0&times; mà chẳng cần một byte Redis nào!</strong></li>
  <li><strong>Bước A4 (hệ thống vững):</strong> Bật lại Redis lên trên câu SQL đã sửa rồi thử flush nguội: <code>p95 = 2,59 ms</code> (<strong>nhanh hơn A2 8,0&times;</strong>!) và <code>p99 = 4,49 ms</code> (<strong>nhanh hơn A2 5,3&times;</strong>!), <code>PoolQ = 0</code>. Lúc này cache là <em>bộ tăng áp</em> lắp trên một động cơ khoẻ, không phải cây nạng chống đỡ một động cơ hỏng.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Chỉ sắp xếp <code>pg_stat_statements</code> theo <code>total_exec_time</code> khi cache đang ấm 98%.</strong> Ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-2-tim-cham">Bài 8.2</a>, xếp theo <code>total_exec_time</code> là mặc định đúng để tìm câu SQL đốt nhiều tổng thời gian nhất. Nhưng dưới lớp cache ấm 98%, một quả bom truy vấn chậm chỉ bị gọi <code>10</code> lần sẽ có <code>total_exec_time</code> bé xíu (~249 ms) và chìm nghỉm dưới đáy bảng! Trước khi duyệt một endpoint có cache, luôn làm đủ <strong>hai</strong> bước: (1) soi <code>pg_stat_statements</code> xếp theo <code>mean_exec_time DESC</code> (với <code>calls &gt;= 5</code>), và (2) chạy một lượt load test ngắn bật cờ bỏ qua cache (<code>cache=0</code>) để tận mắt xem PostgreSQL sống ra sao khi Redis rỗng hoặc sập.</p></div>

<h3>4. Khi nào cache làm mọi thứ khó hơn — và chậm hơn (Demo 3B &amp; khung quyết định)</h3>

<p>Người mới hay coi Redis là phép màu miễn phí: &quot;Dù tỉ lệ trúng thấp, thêm cache vào cũng đâu mất gì?&quot; <strong>Sai hoàn toàn.</strong> Mỗi lần trượt cache (<em>miss</em>) <em>chắc chắn đắt hơn</em> không có cache: ứng dụng phải đi thêm một vòng mạng TCP cho <code>redis.get</code>, vẫn phải chạy câu SQL PostgreSQL, tuần tự hoá JSON (<code>JSON.stringify</code>), đi tiếp một vòng mạng TCP cho <code>redis.set</code>, và chiếm RAM Redis — thậm chí đẩy bay một khoá nóng thật sự của endpoint khác! Chưa kể độ trễ, bạn còn gánh thêm thuế phức tạp trong code và vận hành mãi mãi.</p>

<p>Xem <strong>Demo 3 Phần B</strong> chứng minh điều đó ngay trên bảng 2.000 phòng: một truy vấn khoá chính đã có index chạy cực nhanh (<code>SELECT ... FROM rooms WHERE id = $1</code>, trả payload ~4,3 KB) bị bọc cache-aside Redis dưới lưu lượng nhiều tổ hợp tham số (chỉ lặp <code>6,6%</code>) với trần bộ nhớ Redis <code>2 MB</code> (<code>allkeys-lru</code>). Lưu ý ta làm ấm <code>shared_buffers</code> của PostgreSQL và JIT của V8 <em>trước</em> khi bấm giờ cả B1 lẫn B2 để so sánh hoàn toàn công bằng:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-9-4-do-cache/03-cache-che-truy-van-cham-va-khi-nao-hai.mjs (trích Phần B)</span>
<span class="tok-comment">// Làm ấm shared_buffers PG + V8 JIT trước để B1 (PG thẳng) và B2 (qua Redis) công bằng!</span>
for (let w = 1; w &lt;= 200; w++) await httpGet(&#96;/api/v1/room-card?room=&#36;{w}&amp;f=warm&amp;cache=0&#96;);

<span class="tok-comment">// 200 req/s x 2.5s = 500 req, ~6% khoá lặp, ~94% khoá duy nhất (high cardinality)</span>
pickPath: (i) =&gt; {
  const repeat = randB() &lt; 0.06;
  const room = repeat ? 1 : (2 + (i % 1500));
  const f = repeat ? &#39;hot&#39; : &#96;u&#36;{i}&#96;;
  return &#96;/api/v1/room-card?room=&#36;{room}&amp;f=&#36;{f}&amp;cache=&#36;{useCache}&#96;;
}</code></pre>

<div class="out">=== PART B: WHEN CACHE HURTS (FAST INDEXED PK LOOKUP + HIGH CARDINALITY / LOW HIT RATIO) ===
B1. Direct Indexed PG (No Cache) -&gt; p50=0.64ms | p95=0.91ms | p99=1.18ms | mean=0.68ms
B2. With Redis (Low-Hit Churn)   -&gt; p50=0.92ms | p95=1.29ms | p99=1.61ms | mean=0.94ms | Hit=6.6%
Redis churn during B2            -&gt; used_memory=2.00M | evicted_keys=239 | keyspace_misses=467</div>

<p>Đọc hai dòng kề nhau (đo trên macOS arm64, Node 26.8.1, một lần chạy): gắn Redis vào một truy vấn khoá chính đã nhanh dưới tải hit <code>6,6%</code> làm <strong>mọi phân vị đều chậm hơn</strong> — <code>p50</code> tăng <strong>+43,8%</strong> (<code>0,64 &rarr; 0,92 ms</code>), <code>p95</code> tăng <strong>+41,8%</strong> (<code>0,91 &rarr; 1,29 ms</code>), <code>p99</code> tăng <strong>+36,4%</strong> (<code>1,18 &rarr; 1,61 ms</code>) — đồng thời lấp kín trần <code>2,00 MB</code> RAM Redis và kích hoạt <strong><code>239</code> lượt đuổi khoá LRU</strong> (<code>evicted_keys = 239</code>), đá văng luôn các khoá nóng thật sự của tính năng khác! Trên mạng VPC thật có độ trễ 0,5&ndash;1 ms giữa app và Redis, cái giá đi hai vòng này còn nặng hơn nữa.</p>

<p>Ngoài độ trễ, cache còn làm hệ thống <strong>khó viết, khó debug và khó vận hành hơn</strong> ở năm điểm rất thật:</p>
<ol>
  <li><strong>Khoá nhiều tổ hợp / tỉ lệ trúng thấp (<em>high cardinality</em>):</strong> tìm kiếm tự do, lọc nhiều tiêu chí, hoặc khoá dính timestamp/UUID biến Redis thành thùng rác chỉ ghi, đốt CPU và đẩy bay khoá có ích.</li>
  <li><strong>Truy vấn có index vốn đã dưới 1&ndash;2 ms:</strong> bộ đệm <code>shared_buffers</code> của chính PostgreSQL đã phục vụ dòng nóng từ RAM. Chêm Redis vào giữa chỉ tốn thêm mạng + JSON parse/stringify và sinh lỗi đồng bộ.</li>
  <li><strong>Dữ liệu ghi nhiều hoặc cần chính xác tức thì:</strong> như đã đo ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-2-neu-da-hoc-redis">Bài 9.2</a>, tỉ lệ ghi cao liên tục xoá cache và dễ dính lỗi đua dữ liệu cũ. Tuyệt đối không dựa vào cache để quyết định số slot phòng còn trống hay số dư thanh toán.</li>
  <li><strong>Thuế debug dữ liệu cũ (<em>stale state</em>):</strong> &quot;Em sửa trạng thái phòng / hồ sơ rồi mà web vẫn hiện bản cũ!&quot; — truy dấu một giá trị cũ bị kẹt ở Trình duyệt, Cloudflare, nginx hay Redis là một trong những lỗi tốn giờ debug nhất (xem <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-8-3-cache">Debug có phương pháp 8.3 — Trạng thái cũ</a>).</li>
  <li><strong>Thêm một điểm hỏng và ngân sách RAM:</strong> Redis là thêm một dịch vụ có trạng thái phải giám sát, đặt <code>maxmemory</code> và chịu được lúc nó khởi động lại.</li>
</ol>

<table>
<thead>
<tr><th>Tình huống bạn gặp</th><th>Đo gì TRƯỚC?</th><th>Quyết định kỹ thuật đúng</th></tr>
</thead>
<tbody>
<tr><td>Truy vấn khoá chính/phụ có index &lt; 2 ms, tải vừa</td><td><code>p95</code> PG trực tiếp + mức trống CPU</td><td><strong>Không cần cache.</strong> Giữ code gọn, để <code>shared_buffers</code> của PostgreSQL lo.</td></tr>
<tr><td>Truy vấn chậm 30&ndash;500 ms (thiếu index / N+1)</td><td><code>EXPLAIN (ANALYZE, BUFFERS)</code> + đếm số SQL</td><td><strong>Sửa SQL / index / N+1 trước</strong> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-3-n-cong-1">Bài 8.3</a>). Đo lại khi 0% cache rồi mới tính tiếp.</td></tr>
<tr><td>Tìm kiếm tự do / nhiều bộ lọc (Hit &lt; 30%)</td><td>Tỉ lệ trúng theo endpoint + <code>evicted_keys</code></td><td><strong>Không cache tổ hợp thô.</strong> Tối ưu index/full-text ở DB, hoặc chỉ cache vài bộ lọc mặc định nóng nhất.</td></tr>
<tr><td>Truy vấn tổng hợp đọc nhiều (đã có index, ~15&ndash;100 ms), lệch Zipf (&gt; 90% nóng)</td><td>Đo Baseline vs Nguội vs Ấm</td><td><strong>Cache bằng Redis (hoặc CDN nếu công khai)</strong> kèm TTL có jitter + singleflight + kế hoạch làm ấm.</td></tr>
<tr><td>Cần nhất quán chặt (đặt slot phòng, thanh toán)</td><td>Tỉ lệ ghi + hậu quả đọc dữ liệu cũ</td><td><strong>Không ra quyết định từ cache.</strong> Khẳng định bằng transaction trong PostgreSQL.</td></tr>
<tr><td>Trang danh mục/bài viết công khai tải cao</td><td>Header <code>cf-cache-status</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-3-cdn">Bài 9.3</a>)</td><td><strong>Cache ở biên CDN / nginx</strong> để request không cần đánh thức Node.js hay Redis.</td></tr>
</tbody>
</table>

<div class="note-ct"><p><strong>Góc nhìn thật từ cuongthai.com (1 VPS 6 GB RAM):</strong> Trên cuongthai.com, Next.js, Express/TypeScript, PostgreSQL/Prisma và Redis dùng chung <strong>một VPS 6 GB RAM</strong> — nơi từng bị Linux giết tiến trình vì hết RAM (OOM <code>exit 137</code>) khi build nặng tranh bộ nhớ. Nhồi các route tìm kiếm ít trúng hay dữ liệu theo người dùng vào Redis vừa ăn bớt RAM của PostgreSQL vừa gây đẩy khoá liên tục. Và nhớ bài học đo thật của chính cuongthai.com khi lỗi <code>Upstream stream ended without a terminal response event</code> suýt bị ghi oan là &quot;model hỏng&quot; — hoá ra là do một phép đo khác đang chạy chồng! Trước khi tin <em>bất kỳ</em> bảng trước/sau hay nguội/ấm nào trên staging, luôn kiểm tra xem có job nền, backup hay bài test thứ hai nào đang chạy song song không.</p></div>

<h3>5. Nếu&hellip; thì sao? Góc kẻ xấu và sự cố thật</h3>

<h4>Ba câu hỏi &quot;nếu&hellip; thì sao?&quot; phải tự hỏi trước khi phát hành</h4>
<ul>
  <li><strong>Nếu Redis khởi động lại đúng 07:00 sáng giờ mở đăng ký LabFlow thì sao?</strong> Vì bạn đã đo pha Cache Nguội (Demo 2 &amp; Demo 3A) và thêm index cho SQL trước, độ trễ chỉ nhích nhẹ rồi hạ ngay thay vì dồn ứ vượt timeout connection pool hay mốc cắt <code>524</code> (~100&ndash;125 giây) của Cloudflare.</li>
  <li><strong>Nếu một PR frontend vô tình gắn thêm <code>?_=Date.now()</code> hay tham số marketing (<code>?fbclid=...</code>) lọt vào khoá cache thì sao?</strong> Tỉ lệ trúng của đúng endpoint đó rơi từ <code>95%</code> xuống <code>0%</code> trong vài phút. Biểu đồ tỉ lệ trúng tổng có thể chỉ nhúc nhích từ <code>84%</code> xuống <code>80%</code> nên chẳng ai để ý, còn cảnh báo theo endpoint sẽ réo chuông ngay lập tức.</li>
  <li><strong>Nếu dữ liệu trên staging chỉ có 500 dòng còn production có 5 triệu dòng thì sao?</strong> Kể cả câu <code>Seq Scan</code> tắt cache cũng chạy xong trong 0,4 ms trên 500 dòng, giấu nhẹm quả bom truy vấn chậm cho tới ngày Redis trên production bị flush (xem <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-5-moi-truong">Bài 2.5</a> về độ tương đồng dữ liệu staging).</li>
</ul>

<h4>Góc kẻ xấu: Tấn công phá cache &amp; làm ngập đẩy khoá LRU (Cache-Busting &amp; Eviction Flooding)</h4>
<p>Kẻ tấn công không cần thuê mạng botnet khổng lồ để đánh gục một web dùng cache che truy vấn chậm. Nếu phát hiện một endpoint chậm như <code>/api/v1/search?q=...</code> hoặc <code>/api/v1/rooms/:id?sort=...</code> lấy thẳng chuỗi query thô làm khoá cache, kẻ xấu chỉ cần gửi lượng request vừa phải kèm tham số ngẫu nhiên (<code>?q=x91a&amp;cap=21&amp;tag=8831</code>). Hai đòn giáng xuống cùng lúc:</p>
<ol>
  <li><strong>Khuếch đại phá cache (<em>cache-busting amplification</em>):</strong> Mọi request đều trượt Redis (<code>0%</code> hit) và đâm thẳng xuống PostgreSQL, biến vài chục request/giây thành CPU DB 100% và cạn pool.</li>
  <li><strong>Làm ngập đẩy khoá LRU (<em>eviction flooding</em>):</strong> Mỗi lần miss lại ghi một khoá rác mới toanh vào Redis (giống hệt <code>evicted_keys = 239</code> ở Demo 3 Phần B!). Khi chạm trần <code>maxmemory</code>, chính sách <code>allkeys-lru</code> buộc phải đuổi các khoá nóng <em>hợp lệ</em> — gây hiệu ứng sập nguội dây chuyền sang cả những endpoint vốn đang khoẻ!</li>
</ol>
<p><strong>Bốn lớp phòng thủ bạn làm được ngay:</strong> (1) tối ưu và đánh index câu SQL gốc trước để mỗi lần miss vẫn nhẹ; (2) <strong>chỉ cho phép danh sách tham số hợp lệ (whitelist) và chuẩn hoá thứ tự</strong> trước khi ghép khoá cache (tuyệt đối không lấy nguyên <code>req.url</code> làm khoá!); (3) không cache các tổ hợp tìm kiếm vô hạn chung vùng nhớ Redis với khoá danh mục nóng; và (4) giới hạn tốc độ theo IP (như cách cuongthai.com giới hạn câu hỏi AI theo phút/ngày/IP — phần phòng thủ lưu lượng tấn công bạn sẽ học kỹ ở <a href="/courses/ddos-protection">DDoS Protection &amp; Traffic Defense</a>).</p>

<h4>Sự cố thật: khi nút thắt ẩn chỉ lộ mặt lúc ra mắt hoặc lúc chuyển trạng thái</h4>
<ul>
  <li><strong>HealthCare.gov (01/10/2013):</strong> Ngay ngày mở cửa, luồng đăng ký thật chưa được cache của người dùng đổ vào đánh sập các thành phần backend mà những bài kiểm thử hẹp trước ngày ra mắt không hề đụng tới. Đây là bài học kinh điển: đừng bao giờ tin kết quả đo trên tập khoá nhỏ đã ấm sẵn mà quên đo luồng thật chưa có cache.</li>
  <li><strong>AWS us-east-1 (07/12/2021 — <a href="https://aws.amazon.com/message/12721/" target="_blank" rel="noopener">báo cáo chính thức của AWS</a>):</strong> Một thao tác tự động tăng dung lượng trên mạng chính đã kích hoạt hành vi bất thường của rất nhiều client nội bộ, làm nghẽn các thiết bị mạng giữa hai mạng. Tuy không phải một máy Redis đơn lẻ, bài học vận hành hoàn toàn tương đồng với việc đo cache nguội: hệ thống hiếm khi gãy lúc đang ấm và yên ắng — các vòng lặp phản hồi ẩn và bão request chỉ bùng phát đúng vào <strong>lúc chuyển trạng thái</strong> (khởi động lại, flush cache, chuyển dự phòng, tăng dung lượng). Bạn sẽ học kỹ vận hành mùa cao điểm và xử lý sự cố ở <a href="/courses/van-hanh-he-thong-lon">Vận hành hệ thống cỡ triệu người dùng</a> và <a href="/courses/incident-response">Incident Response &amp; SRE On-call</a>.</li>
</ul>

<h3>6. Ở công ty làm thế nào</h3>
<p>Ở các đội sản phẩm hay công ty gia công phần mềm chuyên nghiệp (hoặc các đội backend chịu tải cao), thêm hay tinh chỉnh cache đi theo quy trình 5 bước có chứng cứ rõ ràng chứ không làm theo cảm tính:</p>
<ol>
  <li><strong>Kế hoạch load test trên staging có người duyệt:</strong> Viết kế hoạch 1 trang gửi tech lead/SRE duyệt (danh sách endpoint, phân phối Zipf rút từ access log production, báo trước trên nhóm chat khi chạy staging, có nút dừng khẩn cấp, tuyệt đối không bắn API bên thứ ba hay hệ thống chưa xin phép — xem <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Bài 0.2</a>).</li>
  <li><strong>Ngưỡng đạt/không đạt lấy từ SLO, viết TRƯỚC khi chạy:</strong> Chốt ngưỡng từ SLO (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-3-slo-va-toc-do-dot">Observability 9.3</a>) cho <em>cả hai</em> pha — ví dụ: Ấm <code>p95 &lt; 20 ms</code> và tỉ lệ trúng theo endpoint <code>&gt; 95%</code>; Nguội sau flush <code>p95 &lt; 120 ms</code>, lỗi <code>&lt; 0,5%</code> và 0 lần timeout pool.</li>
  <li><strong>Bắt buộc có mốc không cache + soi <code>pg_stat_statements</code>:</strong> Mọi PR thêm cache đều phải đính kèm số đo lúc <em>chưa</em> cache và bảng <code>pg_stat_statements</code> xếp theo <code>mean_exec_time</code>. Nếu SQL đang thiếu index thì sửa SQL ở một PR riêng và đo trước.</li>
  <li><strong>Báo cáo hiệu năng Trước/Sau gửi Tech Lead:</strong> Giữ đúng luật &quot;một thay đổi, một phép đo&quot;: ghi rõ mã commit, cấu hình phần cứng/container, cỡ dữ liệu mẫu, và bảng so sánh thẳng hàng (Trước không cache vs Sau nguội vs Sau ấm, kèm RAM Redis và <code>evicted_keys</code>).</li>
  <li><strong>Chốt smoke trong CI + theo dõi thoái lui mỗi bản phát hành:</strong> Chạy smoke k6 có threshold mỗi PR (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-5-ci">Bài 4.5</a>), chạy đủ Nguội + Ấm trên staging theo lịch trước đợt phát hành lớn, và đặt cảnh báo Grafana khi tỉ lệ trúng của từng endpoint tụt đột ngột hoặc <code>evicted_keys</code> tăng vọt (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-3-thoai-lui">Bài 12.3</a>).</li>
</ol>

<h3>7. Phỏng vấn viên sẽ hỏi</h3>
<ul>
  <li><strong>Intern / Fresher — &quot;Xem Redis <code>INFO stats</code> thấy tỉ lệ trúng 85%, vậy cache đang hoạt động tốt rồi đúng không em?&quot;</strong><br>
    <em>Trả lời mẫu:</em> Chưa chắc ạ. Tỉ lệ trúng tổng gộp chung mọi khoá, nên một khoá cấu hình tĩnh gọi nhiều trúng 100% có thể che mất một endpoint tìm kiếm trúng 0% đang ăn hơn 95% thời gian PostgreSQL. Em sẽ đo tỉ lệ trúng và thời gian DB <em>theo từng endpoint</em> (gắn tag theo mẫu route và header <code>X-Cache</code>), đồng thời soi thêm <code>evicted_keys</code>.<br>
    <em>Câu hỏi đào sâu &quot;Vì sao?&quot;:</em> Vì sao không được gắn nguyên URL có ID như <code>/rooms/42</code> làm nhãn (label) trên Prometheus?<br>
    <em>Lỗi hay gặp:</em> Trả lời ngay &quot;85% là tốt rồi, trên 80% là đạt&quot; mà không bóc theo endpoint hay xét chi phí của mỗi lần miss.</li>
  <li><strong>1&ndash;2 năm kinh nghiệm — &quot;Bạn vừa thêm Redis cache cho một API, bạn sẽ load test thế nào trước khi lên production?&quot;</strong><br>
    <em>Trả lời mẫu:</em> Em chạy ít nhất 3 trạng thái trên cùng mô hình tải mở và phân phối khoá Zipf thực tế (không bắn lặp 1 ID cố định!): (1) Mốc chưa có cache (Baseline), (2) Cache nguội ngay sau <code>FLUSHDB</code> trên staging (soi từng khung 1 giây xem có vách đá độ trễ hay hàng đợi pool không), và (3) Cache ấm ổn định sau khi làm ấm tự nhiên, kèm kiểm <code>pg_stat_statements</code> để chắc không có truy vấn chậm bị che.<br>
    <em>Câu hỏi đào sâu &quot;Vì sao?&quot;:</em> Vì sao có lúc cache đạt 92% hit, <code>p50</code> giảm mạnh mà <code>p95</code> gần như đứng im?<br>
    <em>Lỗi hay gặp:</em> Chỉ dùng <code>ab</code> bắn một đường dẫn đã ấm sẵn, hoặc quên hẳn pha cache nguội.</li>
  <li><strong>Mid / Senior — &quot;Dashboard xanh rì <code>p95 = 3 ms</code> cả tháng, tới lúc Redis restart 10 giây thì cả API sập 503. Chuyện gì xảy ra và phòng thế nào?&quot;</strong><br>
    <em>Trả lời mẫu:</em> Rất có thể cache ấm đã che mất một truy vấn thiếu index (hoặc N+1) và/hoặc thiếu singleflight. Khi Redis khởi động nguội, hàng loạt miss ập thẳng vào pool CSDL nhỏ gây nghẽn dây chuyền. Cách phòng: soi <code>pg_stat_statements</code> theo <code>mean_exec_time</code>, chạy định kỳ test tắt cache (<code>0%</code>), sửa và đánh index SQL trước, bọc singleflight hai lớp + nạp ấm trước top khoá nóng, và đặt ngưỡng SLO riêng cho pha nguội.<br>
    <em>Câu hỏi đào sâu &quot;Vì sao?&quot;:</em> Vì sao truy vấn chậm đó vẫn lọt lưới ngay cả khi bạn có xem <code>pg_stat_statements</code> xếp theo <code>total_exec_time</code>?<br>
    <em>Lỗi hay gặp:</em> Chỉ đề xuất &quot;dựng Redis HA / Sentinel để khỏi restart&quot; mà không sửa câu SQL chậm và kiểm thử khởi động nguội.</li>
  <li><strong>3+ năm / SRE — &quot;Cho một ví dụ cụ thể khi thêm Redis lại làm API chậm hơn và khó vận hành hơn.&quot;</strong><br>
    <em>Trả lời mẫu:</em> Bọc Redis cho một truy vấn khoá chính đã có index chạy dưới 2 ms dưới lưu lượng nhiều khoá lạ / tỉ lệ trúng thấp (vd dưới 20%) hoặc ghi rất nhiều. Mỗi lần miss ứng dụng phải gánh thêm vòng mạng <code>GET</code> + tuần tự hoá JSON + vòng mạng <code>SET</code>, đẩy cả <code>p50/p95</code> tăng lên, ăn RAM và kích hoạt đẩy khoá LRU đá bay các khoá nóng thật sự — trong khi còn gánh thêm lỗi dữ liệu cũ và thêm một thành phần có thể hỏng.<br>
    <em>Câu hỏi đào sâu &quot;Vì sao?&quot;:</em> Làm thế nào bảo vệ một cụm Redis dùng chung khỏi đòn xả tham số rác làm ngập LRU ở route tìm kiếm?<br>
    <em>Lỗi hay gặp:</em> Coi cache &quot;lúc nào cũng nhanh hơn&quot; hoặc bỏ qua chi phí đẩy khoá RAM và gánh nặng vận hành.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li>Đảm bảo bạn đã có <code>cong-cu/pg-tam.mjs</code> và <code>cong-cu/redis-tam.mjs</code> từ <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Bài 0.3</a> rồi chạy <code>node chay/perf-9-4-do-cache/01-hit-ratio-theo-endpoint.mjs</code>. Đối chiếu <code>GLOBAL_HIT_RATIO</code> với từng endpoint, sau đó <strong>tắt cache Redis cho route <code>/api/v1/search</code></strong> (bỏ <code>redis.get</code>/<code>redis.set</code> và trả <code>X-Cache: BYPASS</code>) rồi chạy lại xem <code>keyspace_misses</code>, <code>GLOBAL_HIT_RATIO</code> và độ trễ của <code>search</code> thay đổi ra sao. <em>Lưu ý quan trọng:</em> <strong>không</strong> bỏ <code>tag</code> khỏi khoá cache trong khi câu SQL vẫn lọc theo <code>tag</code> (<code>AND b.student_group LIKE ...</code>), vì hai request khác <code>tag</code> sẽ đụng chung khoá và trả sai dữ liệu — chỉ được bỏ khỏi khoá cache những tham số không ảnh hưởng dữ liệu trả về (như <code>utm_source</code> hoặc tham số phá cache <code>_</code>).</li>
  <li>Chạy nguyên bản <code>node chay/perf-9-4-do-cache/02-truoc-sau-nguoi-vs-am.mjs</code> và ghi lại cả 4 dòng kết quả. Tiếp theo, sửa <code>prewarm: 20</code> ở kịch bản 3 thành <code>prewarm: 100</code> (làm ấm rộng hơn) rồi chạy lại: quan sát khoảnh khắc <code>Hit%</code> vượt qua mốc <code>95%</code> và <code>p95</code> tụt mạnh ngay lập tức!</li>
  <li>Chạy <code>node chay/perf-9-4-do-cache/03-cache-che-truy-van-cham-va-khi-nao-hai.mjs</code>. Đọc kỹ <code>EXPLAIN</code> trước và sau index cùng dòng bom hẹn giờ trong <code>pg_stat_statements</code> ở Bước A1. Sau đó ở Phần B, đổi xác suất lặp khoá từ <code>0.06</code> lên <code>0.85</code> và chạy lại để tìm điểm hoà vốn nơi Redis bắt đầu thắng PostgreSQL có index trên máy của bạn.</li>
  <li><strong>Mở rộng (chuẩn bị cho dự án LabFlow ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-5-lab">Lab 9</a>):</strong> Chọn một endpoint trong dự án của bạn, kẻ sẵn bảng đo Trước/Sau + Nguội/Ấm, và kiểm tra trước xem câu SQL gốc đã có index hay đang <code>Seq Scan</code> bằng <code>EXPLAIN (ANALYZE, BUFFERS)</code>.</li>
</ol>
<p><strong>Đạt khi:</strong> Bạn chạy thành công cả 3 script cục bộ không lỗi, nhìn thấy <code>search</code> chiếm &gt;90% thời gian DB dù <code>GLOBAL_HIT_RATIO</code> &gt;75% ở Demo 1, thấy <code>p95</code> tụt rõ rệt khi nâng <code>prewarm</code> đẩy <code>Hit% &gt; 95%</code> ở Demo 2, và thấy PostgreSQL có index trực tiếp thắng Redis ít trúng ở Demo 3 Phần B.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Per-endpoint hit ratio (tỉ lệ trúng theo endpoint)</span><span class="v">Phần trăm trúng cache đo riêng cho từng mẫu route API để các khoá tĩnh dễ trúng không che lấp endpoint hỏng.</span></div>
  <div class="kv"><span class="k">Cold cache / Cold-start cliff (cache nguội / vách đá khởi động nguội)</span><span class="v">Trạng thái bộ đệm trống sau khi khởi động lại, deploy hoặc flush khiến loạt request đầu cùng trượt và dựng đỉnh độ trễ/hàng đợi DB.</span></div>
  <div class="kv"><span class="k">Warm cache / Steady state (cache ấm / trạng thái ổn định)</span><span class="v">Bộ đệm đã chứa tập dữ liệu nóng thực tế (nhóm nóng đã nạp, đuôi dài ít dùng vẫn thỉnh thoảng trượt như đời thật).</span></div>
  <div class="kv"><span class="k">Cache pre-warming (làm ấm trước bộ đệm)</span><span class="v">Chủ động nạp sẵn nhóm khoá nóng nhất vào cache trước khi mở tải để khởi động nguội vẫn nằm trong SLO.</span></div>
  <div class="kv"><span class="k">Cache masking (cache che truy vấn chậm)</span><span class="v">Hiện tượng tỉ lệ trúng ấm cao che giấu câu SQL thiếu index hoặc chậm, chỉ phát nổ thành sự cố khi cache bị flush hay restart.</span></div>
  <div class="kv"><span class="k">Key cardinality (độ phân tán số lượng khoá)</span><span class="v">Số khoá cache khác nhau mà một endpoint sinh ra; độ phân tán không giới hạn sẽ phá nát hit ratio và gây đẩy khoá.</span></div>
  <div class="kv"><span class="k">Eviction churn (xoáy đẩy khoá liên tục)</span><span class="v">Tình trạng Redis liên tục đuổi khoá cũ (<code>evicted_keys</code> tăng mạnh) khi khoá mới vượt <code>maxmemory</code>, kéo tụt tỉ lệ trúng của các route khác.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Đừng bao giờ tin một con số hit ratio tổng của Redis:</strong> một khoá cấu hình trúng 100% có thể kéo trung bình tổng lên 81,4% trong khi route tìm kiếm trúng 0% đang đốt 99,2% thời gian PostgreSQL.</li>
  <li><strong>Đừng bao giờ benchmark cache bằng một ID cố định:</strong> bắn lặp <code>/rooms/1</code> dựng ra tỉ lệ trúng giả 99,7% và giấu mất lượng việc CSDL lớn gấp hơn 100 lần dưới tải Zipf thật.</li>
  <li><strong>Luôn đo đủ 3 trạng thái trên cùng tải mô hình mở:</strong> Trước khi cache (Baseline), Cache nguội (soi theo từng giây), và Cache ấm ổn định — kèm ngưỡng SLO riêng cho pha nguội và pha ấm trong k6.</li>
  <li><strong>Sửa SQL chậm trước khi đặt cache:</strong> soi <code>pg_stat_statements</code> theo <code>mean_exec_time</code> và chạy thử khi tắt cache (<code>0%</code>) để một lần restart Redis không biến câu <code>Seq Scan</code> ẩn thành sự cố sập web.</li>
  <li><strong>Biết khi nào KHÔNG nên cache:</strong> bọc Redis quanh truy vấn có index vốn đã nhanh dưới lưu lượng ít trúng làm tăng độ trễ cả <code>p50/p95/p99</code> (+36&ndash;44% ở Demo 3B), gây xoáy đẩy khoá LRU và thêm lỗi dữ liệu cũ.</li>
  <li><strong>Kiểm tra xem có gì đang chạy chồng không:</strong> luôn cô lập môi trường đo khỏi job nền hay lượt test thứ hai trước khi tin bất kỳ bảng so sánh trước/sau nào.</li>
</ul>

<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Redis</span><span class="lc-sub">Tra cứu INFO stats, quản lý bộ nhớ, chính sách đẩy khoá (maxmemory-policy) và theo dõi độ trễ Redis.</span></span>
</a>
<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Grafana k6</span><span class="lc-sub">Hướng dẫn scenarios, executor constant-arrival-rate, chỉ số Rate tự định nghĩa, tag và threshold tách theo pha.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/pgstatstatements.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL pg_stat_statements</span><span class="lc-sub">Tài liệu chính thức về calls, mean_exec_time, max_exec_time và total_exec_time để lôi ra truy vấn chậm bị cache che khuất.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Sách Google SRE — Monitoring Distributed Systems</span><span class="lc-sub">Vì sao phân vị đuôi, độ bão hoà và chỉ số tách theo từng dịch vụ đánh bại con số trung bình gộp khi vận hành thực tế.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/message/12721/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Báo cáo sự cố AWS us-east-1 ngày 07/12/2021</span><span class="lc-sub">Tài liệu chính thức của AWS minh hoạ cách các vòng lặp phản hồi ẩn bùng phát ngay trong lúc hệ thống chuyển trạng thái.</span></span>
</a>
</div>
`,
    },
    {
      title: "9.5 — 🧪 Lab 9: Caching & CDN Under Load + 🛠 Project Milestone 9|||9.5 — 🧪 Lab chương 9: Cache & CDN dưới tải + 🛠 Mốc dự án 9",
      slug: "perf-9-5-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Bài lab tổng hợp trọn Chương 9 và Mốc dự án 9: kiểm toán và sửa 5 lỗi cache/CDN thật trên LabFlow v9.0 (rò rỉ PII ở biên & thiếu Vary, nginx nuốt Cache-Control & vỡ Cache Key vì ?fbclid=, giẫm đạp Redis 3 container, bẫy tỉ lệ trúng tổng & LRU eviction do cache sai endpoint, và cache ấm che khuất Seq Scan trong PostgreSQL), chứng minh từng bước v0 → v5 kèm đo mô hình mở nguội/ấm, curl -sI thật, bộ test CI node:test 4/4 và chốt thẻ milestone-9.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 9 · Lab 9.5 &amp; Project Milestone 9 · Caching and CDN (Edge + nginx + Redis + PostgreSQL)</span>
<h2>Audit and fix five real caching and CDN defects on LabFlow v9.0 with curl -sI, 2-layer singleflight, open-model cold vs. warm load tests, and a node:test cache-security CI guard, then ship Milestone 9</h2>
<p class="lead">This capstone lab brings every lesson in Chapter 9 together inside one realistic internship / team-project ticket (<strong>PERF-905</strong>): stop a teammate from blindly turning on <code>Cache-Control: public, max-age=300</code>, 5-minute Redis TTLs on every endpoint, and Cloudflare Cache Everything; expose five real caching and CDN defects on <strong>LabFlow v9.0</strong> (edge PII leak + missing <code>Vary</code>, <code>nginx</code> swallowing <code>Cache-Control</code> + <code>Set-Cookie</code> + <code>?fbclid=</code> cache-key fragmentation, 3-container Redis stampede, misleading global hit ratio + LRU eviction from caching high-cardinality lookups, and warm cache masking an unindexed <code>Seq Scan</code> in PostgreSQL); prove every fix on a strict Golden Rule staircase from <code>v0 &rarr; v5</code>, verify cold vs. warm behaviour under an open-model load generator, lock in an automated <code>node:test</code> cache-security CI guard, pass all eight SLO checks, and tag <code>milestone-9</code>.</p>

<div class="callout ok"><p><strong>🧭 Synthesising all of Chapter 9:</strong> This lab unites every skill across Chapter 9 — <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-1-tang-cache">9.1 Where to Cache</a> (mapping five cache layers, setting <code>Cache-Control</code> / <code>s-maxage</code> / <code>stale-while-revalidate</code> / <code>Vary: Accept-Encoding</code>, and splitting mixed pages into a Public Shell + Private Overlay so per-user PII never touches the edge), <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-2-neu-da-hoc-redis">9.2 Redis Cache Patterns &amp; Stampedes</a> (defeating a 3-container cache stampede with 2-layer singleflight + Redis <code>SET NX PX</code> lock + Lua token unlock, TTL jitter, and Lua version-guard against stale-reader overwrites), <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-3-cdn">9.3 CDN Caching with Cloudflare</a> (auditing all three hops <code>Origin &rarr; nginx &rarr; Edge</code> with real <code>curl -sI</code> to catch <code>nginx</code> swallowing <code>Cache-Control</code> and stray <code>Set-Cookie</code>, stripping <code>?fbclid=</code>/<code>utm_*</code> from the Cache Key, and measuring 8-POP Tiered Cache offload), and <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-4-do-cache">9.4 Measuring Cache Impact</a> (exposing why global Redis hit ratio lies, running disciplined open-model cold vs. warm tests, catching a slow SQL query masked by warm cache via <code>pg_stat_statements</code>, and proving when <em>removing</em> Redis makes an endpoint faster).</p></div>

<div class="callout ok"><p>↪ Already learned in foundational courses (quick refreshers if needed): <a href="/courses/api-design/learn?lessonSlug=api-9-1-cache">API Design 9.1</a> (HTTP <code>Cache-Control</code>, <code>ETag</code>, <code>304</code>), <a href="/courses/deploy-vps/learn?lessonSlug=deploy-12-4-cdn-tep-tinh">Deploy VPS 12.4</a> (CDN static headers and asset versioning), <a href="/courses/redis/learn?lessonSlug=rd-6-1-bon-khuon">Redis 6.1</a>, <a href="/courses/redis/learn?lessonSlug=rd-6-3-giam-dap">6.3</a> &amp; <a href="/courses/redis/learn?lessonSlug=rd-6-5-do-bo-dem">6.5</a> (cache patterns, stampede basics, cache inspection), <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-8-3-nginx-nuot-header">Networking 8.3</a> (proxies overwriting headers), <a href="/courses/nginx/learn?lessonSlug=nginx-5-1-bat-bo-dem">Nginx 5.1</a> &amp; <a href="/courses/nginx/learn?lessonSlug=nginx-5-2-cai-gi-duoc-cache">5.2</a> (proxy cache keys and private leaks), <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-2-cache-aside">Node.js 12.2</a> &amp; <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-6-van-hanh-production">12.6</a>, <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-8-3-cache">Debugging 8.3</a> (stale state across layers), and <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-3-slo-va-toc-do-dot">Observability 9.3</a> (SLOs). Here we do not re-teach those basics — we wire all layers together under real load on PostgreSQL 14 + Redis 8 and measure every change.</p></div>

<h3>1. Context and real-world assignment</h3>
<p>After fixing five PostgreSQL bottlenecks in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-6-lab">Milestone 8</a>, your <strong>internship team at an outsourcing company</strong> (or your <strong></strong>project group running <strong>LabFlow v9.0</strong>) prepares for <strong>Lab Registration Day</strong>: thousands of students open the lab catalog, download the 96 KB lab manual, refresh room availability, check their personal booking summary, and look up unique audit trace IDs.</p>
<p>A teammate opens an urgent PR titled <em>&ldquo;Instant 100% cache hit before launch&rdquo;</em>: <em>&ldquo;Let us add <code>Cache-Control: public, max-age=300</code> on every route, wrap every backend query in Redis with a 5-minute TTL, and flip Cloudflare to Cache Everything!&rdquo;</em></p>
<p>Your Tech Lead blocks the PR and assigns ticket <strong>PERF-905</strong> to you: <em>&ldquo;Blindly caching everything is how teams leak private student accounts, corrupt compressed JSON, watch <code>nginx</code> silently disable CDN caching, trigger 60-second stampedes across containers, hide slow SQL bombs until Redis restarts, and waste RAM caching one-off queries. Reproduce all five failure modes on <strong>LabFlow v9.0</strong>, fix them <strong>one isolated layer at a time</strong> from <code>v0 &rarr; v5</code>, verify cold vs. warm survival under an open-model load generator, add an automated <code>node:test</code> cache-security CI guard, pass all eight SLO gates, and tag <code>milestone-9</code>.&rdquo;</em></p>
<p><strong>Environment requirement on your machine:</strong> Node.js 22+, local PostgreSQL 14+, local Redis, <code>curl</code>, and the lab helper modules <code>cong-cu/pg-tam.mjs</code> and <code>cong-cu/redis-tam.mjs</code> created in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Lesson 0.3</a> (plus <code>ioredis</code> in this workspace; PostgreSQL calls use our zero-dependency <code>chay/perf-9-5-lab/pg-wire.mjs</code> client on <code>127.0.0.1</code>).</p>
<p>Picture LabFlow v9.0&rsquo;s caching pipeline as a <strong>busy lunchtime pho shop with a pre-packed takeaway counter at the street door</strong>: (1) putting each customer&rsquo;s personal receipt inside the shared takeaway box lets Lan walk off with Tuan&rsquo;s private bill and booking token (<strong>edge PII leak</strong>), while mixing hot soup bags and dry noodles in the same unmarked box ruins the meal (<strong>missing <code>Vary</code></strong>); (2) the cashier at the door (<code>nginx</code>) accidentally stamps <em>&ldquo;throw away immediately — no-store&rdquo;</em> on every takeaway menu and pins a personal loyalty coupon (<code>Set-Cookie</code>) to it, so the street stall (<code>Cloudflare Edge</code>) never reuses a single copy, while Zalo referral stickers (<code>?fbclid=</code>) trick the stall into printing a brand-new menu for every passerby; (3) when the popular pho broth pot runs empty at 12:00 sharp, 48 waiters from three dining rooms all rush into the kitchen at once demanding a fresh pot (<strong>3-container stampede</strong>); (4) counting 5,000 refills of free iced tea (<code>/api/v9/config</code>) alongside 1,800 one-off custom allergy orders (<code>/api/v9/logs/lookup</code>) makes the overall pre-packed rate look like <code>73.5%</code> even though every single custom order misses and shoves popular broth pots out of the tiny 2 MB fridge (<strong>LRU eviction</strong>); and (5) keeping pre-cooked bowls warm hides the fact that the recipe book lost its index tab (<strong>warm cache masking a slow <code>Seq Scan</code></strong>) — until the warmer loses power and the kitchen collapses!</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">L1 · Browser</span><span class="lz-v">Zero network latency when <code>max-age</code> or <code>immutable</code> hits locally; never stores shared secrets for other users.</span></div>
  <div class="lz-layer"><span class="lz-k">L2 · Edge CDN (Cloudflare)</span><span class="lz-v">Serves public static manuals (<code>/assets/*</code>) and Public Shell (<code>/api/v9/catalog/labs</code>) with <code>s-maxage</code> + <code>SWR</code> + <code>Vary: Accept-Encoding</code> + stripped <code>fbclid</code>/<code>utm_*</code>; explicit <code>BYPASS</code> on <code>/api/v9/me/*</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">L3 · Reverse Proxy (nginx)</span><span class="lz-v">Preserves upstream <code>Cache-Control</code> for static bundles (never blanket-rewrites to <code>no-store</code>) and strips stray <code>Set-Cookie</code> on static paths.</span></div>
  <div class="lz-layer"><span class="lz-k">L4 · App (3 API Containers) + Redis 8</span><span class="lz-v">Caches hot skewed reads (<code>/api/v9/rooms/availability</code>) with 2-layer singleflight (local <code>Map</code> + Redis <code>SET NX PX</code> + Lua unlock), TTL jitter, Lua version-guard, and strict <code>maxmemory</code>; bypasses Redis for high-cardinality <code>/api/v9/logs/lookup</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">L5 · PostgreSQL 14</span><span class="lz-v">Source of truth backed by composite index <code>(room_id, slot_date, status)</code> so cold-cache restarts and cache bypasses survive with <code>PoolQ = 0</code>.</span></div>
</div>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Stage 0 · Triage</span><span class="lz-t">Expose 5 cache/CDN bugs</span><span class="lz-d">Run starter <code>01</code> on <code>127.0.0.1:19731–19735</code> to prove PII leak, missing <code>Vary</code>, <code>nginx</code> header swallow via <code>curl -sI</code>, 3-container stampede, global hit-ratio lie + LRU evictions, and warm-cache SQL masking.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 1 · 9.1 &amp; 9.3</span><span class="lz-t">Edge split, <code>curl -sI</code> &amp; Tiered</span><span class="lz-d">Split Public Shell + Private Overlay (<code>0</code> leaks), fix <code>nginx</code> &amp; strip <code>?fbclid=</code> verified by real <code>curl -sI</code>, and compare 8-POP Flat CDN vs. Tiered Cache Shield.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 2 · 9.2</span><span class="lz-t">2-layer singleflight + Lua guard</span><span class="lz-d">Collapse 48 concurrent cold misses across 3 API containers from <code>96 &rarr; 2</code> PostgreSQL queries (<code>PoolQ = 0</code>) and block stale reader overwrites with <code>LUA_VERSIONED_SET</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 3 · Golden Rule</span><span class="lz-t">Isolated staircase <code>v0 &rarr; v5</code></span><span class="lz-d">Apply one fix per step on LabFlow v9.0, watching origin egress drop <code>38.9&times;</code> in <code>v2</code>, exposing LRU eviction shift, and clearing evictions to <code>0</code> in <code>v5</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 4 · 9.4 &amp; Milestone 9</span><span class="lz-t">Open-model cold/warm &amp; CI gate</span><span class="lz-d">Run <code>380 req/s</code> open-model cold vs. warm tests, prove direct PG beats Redis on unique lookups, pass <code>4/4</code> <code>node:test</code> CI guards &amp; <code>8/8</code> SLO checks, export <code>m9-perf-report.json</code>, and tag <code>milestone-9</code>.</span></div>
</div>

<h3>2. Required tasks</h3>
<p>Complete all <strong>five numbered tasks</strong> on your own machine before reading the reference solution:</p>
<ol>
  <li><strong>Run the starter audit and document all 5 Chapter 9 failure modes (9.1–9.4):</strong> Execute <code>node chay/perf-9-5-lab/01-chapter9-cache-audit-starter.mjs</code> and explain why the teammate&rsquo;s <em>&ldquo;cache everything&rdquo;</em> PR is dangerous. Record all five measured signatures: (1) Lan receives Tuan&rsquo;s private email and token (<code>cf-cache-status=HIT</code>) plus missing <code>Vary: Accept-Encoding</code> corrupts JSON (<code>JSON.parse OK=false</code>); (2) real <code>curl -sI</code> across Origin &rarr; nginx &rarr; Edge proves <code>nginx</code> swallows <code>public, max-age=604800, immutable</code> into <code>no-store</code> alongside stray <code>Set-Cookie</code> (<code>cf-cache-status: BYPASS</code>), and <code>?fbclid=zalo001</code> vs. <code>zalo002</code> both <code>MISS</code>; (3) 48 concurrent cold clients across 3 API containers trigger <code>96</code> PG queries and <code>PoolQ = 91</code> (<code>p99 = 111.7 ms</code>); (4) global Redis hit ratio reads <code>73.5%</code> while <code>/api/v9/logs/lookup</code> sits at <code>0.0%</code> and causes <code>923</code> LRU evictions inside a <code>2 MB</code> cap; and (5) warm cache (<code>p95 = 0.50 ms</code>) hides a <code>3,273</code>-page <code>Seq Scan</code> in <code>pg_stat_statements</code> that spikes to <code>56.0 ms</code> on <code>FLUSHDB</code>.</li>
  <li><strong>Fix Edge splitting, <code>nginx</code> header swallowing, Cache Key rules &amp; verify with real <code>curl -sI</code> + 8-POP Tiered Cache (9.1 &amp; 9.3):</strong> Split <code>/api/v9/workspace/bundle</code> into Public Shell (<code>/api/v9/catalog/labs</code> with <code>s-maxage=60, stale-while-revalidate=30</code> and <code>Vary: Accept-Encoding</code>) + Private Overlay (<code>/api/v9/me/summary</code> with <code>private, no-store</code>, <code>cf-cache-status: BYPASS</code>). Fix <code>nginx</code> to preserve <code>Cache-Control</code> and strip <code>Set-Cookie</code> on <code>/assets/*</code>, configure Edge to strip <code>fbclid</code>/<code>utm_*</code>, verify with real <code>curl -sI</code> that Edge flips <code>MISS &rarr; HIT</code>, and compare 8-POP Flat CDN vs. Tiered Cache (<code>Origin_HIT 120 &rarr; 15</code>, <code>8.0&times;</code> fewer origin hits).</li>
  <li><strong>Eliminate 3-container Redis stampede and stale invalidation races, then run the strict <code>v0 &rarr; v5</code> staircase (9.2):</strong> Implement 2-layer singleflight (in-process <code>Map</code> per container + Redis <code>SET NX PX</code> lock + atomic Lua token-checked unlock) with TTL jitter (<code>+0..40%</code>) and <code>LUA_VERSIONED_SET</code> to reject stale readers (<code>accepted=0</code>). Step through <code>v0 &rarr; v5</code> one isolated fix at a time and explain why origin egress drops <code>38.9&times;</code> in <code>v2</code> while Redis LRU evictions jump from <code>0 &rarr; 192</code> before disappearing in <code>v5</code>.</li>
  <li><strong>Run disciplined open-model cold vs. warm tests, unmask the slow SQL query, and prove when NOT to cache (9.4):</strong> Under a <code>380 req/s</code> open-model Zipf workload (<code>pool = 3</code>), prove why <code>NoIdx + Warm(lie)</code> shows green <code>p95 = 2.3 ms</code> while hiding <code>pg_mean = 9.94 ms</code> that explodes on cold flush, then add composite index <code>idx_lab_slots_room_date_status</code> and prove <code>Idx + NoCache</code> survives with <code>p95 = 3.0 ms</code> and <code>PoolQ = 0</code> (<code>409&times;</code> faster than <code>1,227.2 ms</code> baseline). Next, benchmark 600 unique <code>/api/v9/logs/lookup</code> requests to prove direct indexed PostgreSQL beats Redis 2 MB LRU on every percentile while cutting <code>evicted_keys</code> from <code>977 &rarr; 0</code>.</li>
  <li><strong>Lock in the automated <code>node:test</code> cache-security CI guard &amp; pass all 8 SLO checks (Milestone 9):</strong> Run <code>04-cache-security-header.test.mjs</code> (confirming <code>4/4 pass</code>, and verify <code>BREAK_CACHE_GUARD=1</code> fails all <code>4/4</code>), pass all 8 SLO gates in <code>03-chapter9-cold-warm-gate-solution.mjs</code>, generate <code>m9-perf-report.json</code>, commit your Milestone 9 cache matrix + cold/warm report + updated <code>perf-log.md</code>, and tag <code>milestone-9</code>.</li>
</ol>

<div class="callout danger"><p><strong>Legal &amp; safety boundary (mandatory):</strong> Every script in this lab runs strictly against local ephemeral PostgreSQL 14, Redis 8, and Node HTTP servers on <code>127.0.0.1</code> (ports <code>19725–19745</code>, inside this course&rsquo;s reserved port range <code>19700–19749</code>), enforces a 20-second safety timer, and shuts down and deletes temporary directories inside <code>finally</code>. Never run <code>FLUSHDB</code>, <code>FLUSHALL</code>, Cloudflare <em>Purge Everything</em>, or load generators against production systems or third-party hosts without written approval (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Lesson 0.2</a>).</p></div>

<h3>3. Starter code (runs for real — PostgreSQL 14 &amp; Redis 8 via <code>cong-cu/</code>)</h3>
<p>Before running on your own machine, make sure you have set up <code>cong-cu/pg-tam.mjs</code> and <code>cong-cu/redis-tam.mjs</code> from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Lesson 0.3</a>. The starter script <code>chay/perf-9-5-lab/01-chapter9-cache-audit-starter.mjs</code> boots ephemeral PostgreSQL 14 (<code>180,000</code> <code>lab_slots</code> rows + <code>60,000</code> <code>lab_audit_logs</code> rows + <code>pg_stat_statements</code>), Redis 8 (<code>--maxmemory 2mb --maxmemory-policy allkeys-lru</code>), and the 3-hop buggy <code>v0</code> stack (<code>Origin :19733 &rarr; nginx :19734 &rarr; Edge :19735</code>), then executes all five audits including live <code>curl -sI</code>:</p>

<pre><code class="language-javascript">// chay/perf-9-5-lab/01-chapter9-cache-audit-starter.mjs (core excerpt — full file in chay/perf-9-5-lab/)
// Requires cong-cu/pg-tam.mjs and cong-cu/redis-tam.mjs built in Lesson 0.3 (perf-0-3-cai-lab)
pg = await batPgTam(PG_PORT, {
  conf: [
    'shared_preload_libraries=pg_stat_statements',
    'pg_stat_statements.track=all',
    'max_parallel_workers_per_gather=0',
  ],
});
seedLabFlowV9(pg); // 200 rooms, 180,000 lab_slots, 60,000 lab_audit_logs

rSrv = await batRedisTam(REDIS_PORT, ['--maxmemory', '2mb', '--maxmemory-policy', 'allkeys-lru']);
redis = new Redis({ host: '127.0.0.1', port: REDIS_PORT, maxRetriesPerRequest: 1 });

// Boot BUGGY v0 stack: all 5 Chapter 9 defects active
stack = await startLabFlowV9Stack({
  pgPort: PG_PORT, redis, originPort: ORIGIN_PORT, nginxPort: NGINX_PORT, edgePort: EDGE_PORT,
  poolMax: 5,
  fixEdgeSplitAndVary: false, fixNginxAndCacheRules: false,
  fixRedisStampede: false, cacheLookupInRedis: true, enableRedisForAvail: true,
});
// Audits: (1) Tuan/Lan PII leak + Vary bug, (2) async curl -sI across Origin/nginx/Edge + ?fbclid=,
// (3) 48-client 3-container stampede, (4) Global hit ratio vs lookup LRU eviction, (5) Warm vs Cold FLUSHDB</code></pre>

<p>Run the starter audit on your machine:</p>
<pre><code class="language-bash">node chay/perf-9-5-lab/01-chapter9-cache-audit-starter.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node <code>v26.8.1</code>, PostgreSQL <code>14.19</code>, Redis <code>8.2.2</code>, one run — your machine will vary):</p>
<div class="out">=== Lab 9.5 Starter — LabFlow v9.0 Cache &amp; CDN Audit (127.0.0.1:19735, PG 14.19, Redis 8.2.2) ===
Env: darwin arm64 | Node v26.8.1 | Mode: v0 (ALL 5 CHAPTER 9 DEFECTS ACTIVE)
Teammate PR: "Cache everything with public max-age=300 + Redis 5m TTL + Cloudflare Cache Everything!"
--- [Defect 1 - 9.1] Edge PII Leak &amp; Missing Vary: Accept-Encoding ---
  Tuan req  : cf-cache-status=MISS | email=tuan.se1802@sv.example
  Lan req   : cf-cache-status=HIT | received_email=tuan.se1802@sv.example | received_token=tok_tuan_9f8a1c (PII LEAK!)
  Vary bug  : gzip primed -&gt; identity client got cf=HIT encoding=gzip | JSON.parse OK=false (CORRUPT!)
--- [Defect 2 - 9.3] Real curl -sI 3-Hop Audit (Origin -&gt; nginx -&gt; Edge) ---
  Origin : HTTP/1.1 200 OK | Cache-Control: public, max-age=604800, immutable | ETag: "3863c12f186f228a" | Set-Cookie: lf_theme=dark; Path=/
  nginx  : HTTP/1.1 200 OK | cache-control: no-store | etag: "3863c12f186f228a" | set-cookie: lf_theme=dark; Path=/ | x-proxy: nginx-labflow
  Edge#1 : HTTP/1.1 200 OK | cache-control: no-store | etag: "3863c12f186f228a" | set-cookie: lf_theme=dark; Path=/ | x-proxy: nginx-labflow | cf-cache-status: BYPASS
  Edge#2 : HTTP/1.1 200 OK | cache-control: no-store | etag: "3863c12f186f228a" | set-cookie: lf_theme=dark; Path=/ | x-proxy: nginx-labflow | cf-cache-status: BYPASS
  fbclid1: cf-cache-status: MISS | fbclid2: cf-cache-status: MISS (CACHE KEY FRAGMENTED!)
--- [Defect 3 - 9.2] Multi-Container Cache Stampede (48 concurrent clients, 3 API instances, pool=5) ---
  Naive v0  : reqs=48 | Redis_MISS=48 | PG_queries=96 | PoolQ=91 (maxWait=43) | p50=108.8ms p95=111.7ms p99=111.7ms
--- [Defect 4 - 9.4] Global Hit Ratio Trap &amp; High-Cardinality LRU Eviction ---
  Global Redis : hit_ratio=73.5% (hits=5000 misses=1801) | evicted_keys=923 | used_memory=2.00M (2MB cap!)
  config ep    : hit_ratio=100.0% (5000/5001) | p95=0.42ms
  lookup ep    : hit_ratio=0.0% (0/1800) | tail_p95=0.31ms (POLLUTES REDIS LRU!)
--- [Defect 5 - 9.4] Warm Cache Masking Unindexed Seq Scan (Exposed on Cold Flush) ---
  Warm (100% HIT)  : p50=0.33ms p95=0.50ms (looks green — hides SQL bug!)
  pg_stat_stmts    : 10 calls | mean=8.85ms | blks/call=3273
  EXPLAIN BUFFERS  : Buffers: shared hit=3273 | -&gt;  Seq Scan on lab_slots  (cost=0.00..6423.00 rows=39 width=4) (actual time=11.656..11.656 rows=0 loops=1) | Buffers: shared hit=3273 | Buffers: shared hit=89 | Execution Time: 11.691 ms
  Cold FLUSHDB x24 : p50=50.7ms p95=56.0ms | PoolQ=39 (BOMB DETONATES!)</div>

<p><strong>Reading the crime scene:</strong> Every single line above corresponds directly to a real production outage pattern from Chapter 9. In Defect 1, Lan sends her own session cookie <code>lf_sid=sid_lan</code> and immediately receives Tuan&rsquo;s email (<code>tuan.se1802@sv.example</code>) and token (<code>tok_tuan_9f8a1c</code>) with <code>cf-cache-status=HIT</code>; meanwhile a non-gzip client receives cached gzip bytes and fails <code>JSON.parse</code>. In Defect 2, real <code>curl -sI</code> catches <code>nginx</code> red-handed turning <code>public, max-age=604800, immutable</code> into <code>cache-control: no-store</code> while a stray <code>Set-Cookie: lf_theme=dark</code> guarantees <code>cf-cache-status: BYPASS</code> on every single download — and <code>?fbclid=zalo001</code> vs. <code>zalo002</code> both <code>MISS</code>. In Defect 3, each cache miss on <code>/api/v9/rooms/availability</code> executes <strong>2 sequential SQL queries</strong> (<code>lab_slots</code> followed by <code>lab_rooms</code>), so 48 simultaneous requests for one cold room key unleash <code>48 &times; 2 = 96</code> PostgreSQL queries and <code>96 &minus; 5 = 91</code> pool-queue stalls against the 5-connection pool (<code>p99 = 111.7 ms</code>). In Defect 4, global Redis reports a deceptively reassuring <code>73.5%</code> hit ratio while <code>lookup</code> hits <code>0.0%</code> and evicts <code>923</code> keys out of the <code>2 MB</code> budget. Finally, in Defect 5, warm cache paints a rosy <code>p95 = 0.50 ms</code> right on top of a <code>3,273</code>-page <code>Seq Scan</code> (<code>11.691 ms</code>) that explodes <code>112&times;</code> to <code>56.0 ms</code> the second Redis flushes cold.</p>

<h3>4. Three-tier hints (open one tier at a time)</h3>
<p>Try designing your fix sequence and cache rules yourself first. Open Tier 1 for direction, Tier 2 for script architecture, and Tier 3 only when stuck on a subtle detail.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tier 1 · Direction</span><span class="lz-v">Fix security and correctness <em>before</em> chasing raw RPS, and fix slow SQL <em>before</em> trusting cache numbers: (1) split mixed pages into Public Shell (<code>s-maxage=60, stale-while-revalidate=30</code>, <code>Vary: Accept-Encoding</code>) + Private Overlay (<code>private, no-store</code>, Edge <code>BYPASS</code>); (2) fix <code>nginx</code> to preserve <code>Cache-Control</code> + drop stray <code>Set-Cookie</code> on <code>/assets/*</code>, and strip <code>fbclid</code>/<code>utm_*</code> from the Edge Cache Key; (3) guard Redis misses across multiple containers with 2-layer singleflight (local <code>Map</code> + Redis <code>SET NX PX</code> + Lua token unlock), TTL jitter, and Lua version-guard; (4) add the PostgreSQL composite index <code>(room_id, slot_date, status)</code> so cold restarts survive; (5) remove Redis from high-cardinality <code>/api/v9/logs/lookup</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Tier 2 · Structure</span><span class="lz-v">Organise your verification into two solution scripts and one standalone CI test sharing <code>labflow-v9-stack.mjs</code>: (A) <code>02-chapter9-golden-ladder-solution.mjs</code> (ports <code>19736–19740</code>) runs async <code>curl -sI</code> before/after checks, benchmarks 8-POP Flat CDN vs. Tiered Cache, proves 3-container singleflight + <code>LUA_VERSIONED_SET</code>, and executes the isolated <code>v0 &rarr; v5</code> staircase; (B) <code>03-chapter9-cold-warm-gate-solution.mjs</code> (ports <code>19741–19745</code>) runs a <code>380 req/s</code> open-model Zipf test across 6 cold/warm/index combinations, compares Redis 2 MB LRU vs. direct indexed PG on 600 unique lookups, runs <code>04-cache-security-header.test.mjs</code> via async <code>execFile</code>, and writes <code>m9-perf-report.json</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Tier 3 · Near-solution</span><span class="lz-v">Four subtle implementation traps to avoid: (1) never call synchronous <code>execFileSync(&#39;curl&#39;, ...)</code> inside the same Node process hosting your HTTP servers — it freezes the Event Loop so <code>curl</code> times out with exit code 28; always use async <code>promisify(execFile)</code>; (2) when invoking <code>node --test</code> from script <code>03</code>, pass <code>--test-reporter=tap</code> (or match both <code>#</code> and <code>ℹ</code>) because Node 22–26 defaults to the spec reporter, and wrap <code>execFileAsync</code> in <code>try/catch</code> (<code>err.stdout || &#39;&#39;</code>) so a failed assertion still prints <code>[FAIL]</code> in the 8-check SLO table; (3) in Redis singleflight, release the lock using an atomic Lua script checking <code>GET KEYS[1] == ARGV[1]</code> so a slow container never deletes another container&rsquo;s lock; (4) in the open-model test, keep <code>poolMax = 3</code> with <code>380 req/s</code> so Little&rsquo;s Law (<code>380 &times; 0.01201 s = 4.56 &gt; 3</code>) authentically saturates PostgreSQL when the composite index is absent.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Watching RPS jump <code>2.07&times;</code> in <code>v2</code> and missing that you just triggered Redis LRU evictions (<code>0 &rarr; 192</code>)!</strong> Look carefully at Stage D of Part 1 below: when <code>v2-nginx+rules</code> offloaded static assets and catalog reads to Edge, origin egress collapsed <code>38.9&times;</code> (<code>90.99 &rarr; 2.34 MB</code>) and RPS more than doubled (<code>2,595 &rarr; 5,370</code>). Yet because closed-model workers now cycled twice as fast, the remaining 20% of traffic hitting <code>/api/v9/logs/lookup</code> pushed unique keys into the <code>2 MB</code> Redis cap twice as fast — making <code>evict</code> jump from <code>0 &rarr; 192</code> (and <code>299</code> in <code>v3</code>)! Always track <code>evicted_keys</code> and per-endpoint hit ratio at every step, not just aggregate RPS.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Seeing green <code>p95 = 2.3 ms</code> under a <code>98.2%</code> warm cache and assuming PostgreSQL is healthy!</strong> In Stage 1 of Part 2 below, scenario <code>2. NoIdx + Warm(lie)</code> hits <code>98.2%</code> in Redis and delivers a gorgeous <code>p50 = 1.0 ms / p95 = 2.3 ms</code> — yet <code>pg_stat_statements</code> quietly records <code>pg_mean = 9.94 ms</code> on the <code>1.8%</code> of misses. The moment Redis restarts cold (<code>3. NoIdx + ColdFlush</code>) or goes down (<code>1. NoIdx + NoCache</code>), latency detonates to <code>p95 = 16.4 ms</code> (<code>PoolQ = 28</code>) and <code>1,227.2 ms</code> (<code>PoolQ = 757</code>)! Always inspect <code>pg_stat_statements</code> <em>mean</em> execution time per miss AND run a <strong>cold / no-cache survival test</strong> before shipping any cache layer.</p></div>

<h3>5. Grading rubric (Total: 10 points)</h3>
<p>Grade your work honestly across all five criteria before tagging Milestone 9:</p>
<table>
  <thead>
    <tr><th>Criterion</th><th>Full-credit standard</th><th>Points</th></tr>
  </thead>
  <tbody>
    <tr><td>1. Starter Audit &amp; Real <code>curl -sI</code> 3-Hop Proof (9.1 &amp; 9.3)</td><td>Run <code>01-chapter9-cache-audit-starter.mjs</code>, capture all 5 defects (Tuan/Lan PII leak, <code>JSON.parse OK=false</code> Vary bug, <code>nginx</code> swallowing <code>Cache-Control</code> + <code>Set-Cookie</code> via real <code>curl -sI</code>, <code>?fbclid=</code> cache-key split, <code>73.5%</code> global hit ratio masking <code>0.0%</code> lookup + <code>923</code> evictions, and warm cache hiding <code>3,273</code>-page <code>Seq Scan</code>).</td><td>2.0</td></tr>
    <tr><td>2. Edge Split, Header Rules &amp; 8-POP Tiered Cache (9.1 &amp; 9.3)</td><td>Verify zero PII leaks on <code>/api/v9/me/summary</code> (<code>private, no-store</code>, <code>BYPASS</code>), gzip/identity isolation via <code>Vary: Accept-Encoding</code>, real <code>curl -sI</code> flipping <code>MISS &rarr; HIT</code> on <code>/assets/*</code> &amp; <code>?fbclid=</code>, and 8-POP Tiered Cache cutting origin hits <code>8.0&times;</code> (<code>120 &rarr; 15</code>, offload <code>66.7% &rarr; 95.8%</code>).</td><td>2.0</td></tr>
    <tr><td>3. 3-Container Singleflight, Lua Guard &amp; Staircase <code>v0 &rarr; v5</code> (9.2)</td><td>Collapse 48-client stampede from <code>96 &rarr; 2</code> SQL queries (<code>PoolQ 91 &rarr; 0</code>, <code>p99 110.0 &rarr; 28.6 ms</code>), prove <code>LUA_VERSIONED_SET</code> blocks stale reader <code>v1</code> (<code>accepted=0</code>), and explain every step on the isolated <code>v0 &rarr; v5</code> staircase (including why <code>v2</code> reveals LRU evictions cleared in <code>v5</code>).</td><td>2.0</td></tr>
    <tr><td>4. Open-Model Cold vs. Warm Test &amp; When NOT to Cache (9.4)</td><td>Run the <code>380 req/s</code> open-model Zipf suite proving composite index cuts <code>NoCache p95</code> <code>409&times;</code> (<code>1,227.2 &rarr; 3.0 ms</code>, <code>PoolQ 757 &rarr; 0</code>, <code>EXPLAIN</code> <code>3,273 &rarr; 2</code> pages) and proving direct indexed PostgreSQL beats Redis 2 MB LRU on unique lookups (<code>p95 0.37 &lt; 0.65 ms</code>, <code>evicted_keys 977 &rarr; 0</code>).</td><td>2.0</td></tr>
    <tr><td>5. Automated <code>node:test</code> CI Guard, 8-Check SLO Gate &amp; Milestone 9</td><td>Pass <code>4/4</code> tests in <code>04-cache-security-header.test.mjs</code> (and verify <code>BREAK_CACHE_GUARD=1</code> fails <code>4/4</code>), pass <code>8/8 PASS</code> in <code>03</code> generating <code>m9-perf-report.json</code>, commit Milestone 9 cache matrix + cold/warm report + <code>perf-log.md</code>, and tag <code>milestone-9</code>.</td><td>2.0</td></tr>
  </tbody>
</table>

<h3>✅ Reference solution (read only after trying)</h3>
<p>Compare your solution against the two-part reference implementation plus standalone CI guard in <code>chay/perf-9-5-lab/</code>.</p>

<h4>Part 1 — Edge <code>curl -sI</code> fix, 8-POP Tiered Cache, 3-Container Singleflight + Lua Guard &amp; Staircase <code>v0 &rarr; v5</code></h4>
<p>Key design choices inside <code>chay/perf-9-5-lab/labflow-v9-stack.mjs</code> and <code>02-chapter9-golden-ladder-solution.mjs</code>:</p>
<pre><code class="language-javascript">// chay/perf-9-5-lab/labflow-v9-stack.mjs (core excerpt — 2-layer Singleflight + Lua Version-Guard + Edge Cache Key)
// 1. Atomic Lua unlock (never delete another container's lock) &amp; version-guard (block stale reader overwrite)
export const LUA_RELEASE_LOCK = &#96;
if redis.call("GET", KEYS[1]) == ARGV[1] then return redis.call("DEL", KEYS[1]) else return 0 end&#96;;

export const LUA_VERSIONED_SET = &#96;
local cur = redis.call("GET", KEYS[1])
if cur then
  local curVer = tonumber(string.match(cur, '"version":(%d+)')) or 0
  if curVer &gt;= tonumber(ARGV[1]) then return 0 end
end
redis.call("SET", KEYS[1], ARGV[2], "PX", tonumber(ARGV[3]))
return 1&#96;;

// 2. Edge Cache Key normalization: strip marketing query params + honour Vary: Accept-Encoding
function buildEdgeCacheKey(req) {
  const u = new URL(req.url, &#96;http://127.0.0.1:&#36;{edgePort}&#96;);
  if (fixNginxAndCacheRules) {
    for (const p of ['fbclid', 'gclid', 'utm_source', 'utm_medium', 'utm_campaign']) u.searchParams.delete(p);
    u.searchParams.sort();
  }
  let key = &#96;&#36;{u.pathname}&#36;{u.search}&#96;;
  if (fixEdgeSplitAndVary) {
    const ae = String(req.headers['accept-encoding'] || '').includes('gzip') ? 'gzip' : 'identity';
    key += &#96;|enc=&#36;{ae}&#96;;
  }
  return key;
}</code></pre>

<pre><code class="language-bash">node chay/perf-9-5-lab/02-chapter9-golden-ladder-solution.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node <code>v26.8.1</code>, PostgreSQL <code>14.19</code>, Redis <code>8.2.2</code>, one run — your machine will vary):</p>
<div class="out">=== Lab 9.5 Solution Part 1 — Golden Rule Staircase v0 -&gt; v5, curl -sI, Tiered Cache &amp; Singleflight ===
Env: darwin arm64 | Node v26.8.1 | PG 14.19 | Redis 8.2.2
--- Stage A: Real curl -sI Audit + Zero PII Leak + Vary &amp; SWR Verification (v2) ---
  asset Edge#1 : cache-control: public, max-age=604800, immutable | cf-cache-status: MISS | none | none
  asset Edge#2 : cache-control: public, max-age=604800, immutable | cf-cache-status: HIT | none | none
  fbclid1 Edge : cache-control: public, max-age=15, s-maxage=60, stale-while-revalidate=30 | cf-cache-status: MISS | none | vary: Accept-Encoding
  fbclid2 Edge : cache-control: public, max-age=15, s-maxage=60, stale-while-revalidate=30 | cf-cache-status: HIT | none | vary: Accept-Encoding
  /me Tuan/Lan : cf=BYPASS/BYPASS | cc="private, no-store" | emails=tuan.se1802@sv.example vs lan.se1809@sv.example (0 LEAKS)
  Vary check   : gzip_len=1360B (OK=true) | identity_len=27743B (OK=true) | Vary=Accept-Encoding
--- Stage B: 8-POP Multi-Edge Hit Ratio — Flat CDN vs Tiered Cache (simulated origin=10ms, shield=2ms) ---
  Flat CDN (8 POPs)  : reqs=360 | Edge_HIT=240 | Upper_HIT=0 | Origin_HIT=120 | Offload=66.7% | p95=10.4ms p99=10.4ms
  Tiered (+1 Shield) : reqs=360 | Edge_HIT=240 | Upper_HIT=105 | Origin_HIT=15 (8.0x fewer!) | Offload=95.8% | p95=2.4ms p99=12.4ms
--- Stage C: 3-Container Stampede (48 clients, pool=5) &amp; Lua Version-Guard ---
  Naive v0        : PG_sql=96 | PoolQ=91 | coalesced=0 | lockWaits=0 | p50=106.0ms p95=109.9ms p99=110.0ms
  2-Layer SF+Lock : PG_sql=2 | PoolQ=0 | coalesced=45 | lockWaits=2 | p50=27.9ms p95=28.5ms p99=28.6ms
  Lua Guard       : writer_v2 accepted=1 | stale_reader_v1 accepted=0 | cached_version=2 seatsFree=11 (STALE BLOCKED!)
--- Stage D: Strict Golden Rule Staircase v0 -&gt; v5 (16 closed-model workers, 1.0s/stage) ---
  v0-buggy        | RPS= 2777.6 | ALL_p95= 12.1ms | asset=12.4ms | avail= 17.3ms | lkp= 5.4ms | Egress=90.99MB | leaks=287 | evict=0
  v1-split+vary   | RPS= 2595.2 | ALL_p95= 11.3ms | asset=11.5ms | avail= 20.8ms | lkp= 3.6ms | Egress=84.34MB | leaks=0 | evict=0
  v2-nginx+rules  | RPS= 5369.6 | ALL_p95=  3.8ms | asset= 2.0ms | avail= 21.2ms | lkp= 4.0ms | Egress= 2.34MB | leaks=0 | evict=192
  v3-singleflight | RPS= 5674.3 | ALL_p95=  3.7ms | asset= 1.7ms | avail=  7.0ms | lkp= 3.3ms | Egress= 2.46MB | leaks=0 | evict=299
  v4-pg-index     | RPS= 5413.6 | ALL_p95=  4.3ms | asset= 1.8ms | avail=  5.7ms | lkp= 4.5ms | Egress= 2.38MB | leaks=0 | evict=238
  v5-no-lkp-cache | RPS= 6105.9 | ALL_p95=  3.7ms | asset= 2.0ms | avail=  5.0ms | lkp= 3.1ms | Egress= 2.56MB | leaks=0 | evict=0</div>

<p><strong>Reading the Part 1 staircase:</strong> Notice how honest real measurements are: (1) <code>v1-split+vary</code> wipes out all <strong><code>287</code> cross-user PII leaks</strong> (<code>leaks = 0</code>) while trimming RPS slightly (<code>2,777.6 &rarr; 2,595.2</code>) because private <code>/api/v9/me/summary</code> now runs cleanly uncached; (2) <code>v2-nginx+rules</code> immediately doubles RPS to <code>5,369.6</code>, slashes <code>ALL_p95</code> <code>3.0&times;</code> (<code>11.3 &rarr; 3.8 ms</code>), and cuts origin egress <strong><code>38.9&times;</code></strong> (<code>90.99 &rarr; 2.34 MB</code>), while exposing Redis LRU eviction (<code>evict = 192</code>); (3) <code>v3-singleflight</code> cuts <code>avail_p95</code> <code>3.0&times;</code> (<code>21.2 &rarr; 7.0 ms</code>) and crushes the 48-client stampede from <code>96 &rarr; 2</code> PostgreSQL queries (<code>48&times;</code> fewer, <code>PoolQ = 0</code>): because each availability miss runs 2 sequential SQL queries (<code>lab_slots</code> + <code>lab_rooms</code>), the single leader request executes <code>2</code> SQL queries while the other <code>2</code> container leaders wait on the Redis lock (<code>lockWaits = 2</code>) and <code>45</code> duplicates coalesce in local <code>Map</code>s (<code>1 + 2 + 45 = 48</code>); (4) <code>v4-pg-index</code> tightens cold-miss <code>avail_p95</code> further (<code>7.0 &rarr; 5.7 ms</code>); and (5) <code>v5-no-lkp-cache</code> <em>removes</em> Redis from high-cardinality <code>lookup</code>, lifting peak RPS to <strong><code>6,105.9</code></strong> (<strong><code>2.2&times;</code></strong> vs. <code>v0</code>), cutting <code>ALL_p95</code> <code>3.3&times;</code> (<code>12.1 &rarr; 3.7 ms</code>), and dropping LRU evictions from <code>238 &rarr; 0</code>! Also notice in Stage B how Tiered Cache cuts origin hits <code>8.0&times;</code> (<code>120 &rarr; 15</code>) and drops <code>p95</code> from <code>10.4 &rarr; 2.4 ms</code> while honestly showing <code>+2 ms</code> on cold <code>p99</code> (<code>12.4 ms</code>) for the extra Shield hop.</p>

<h4>Part 2 — Open-Model Cold vs. Warm Suite, Direct PG vs. Redis LRU, CI Guard &amp; 8-Check SLO Gate</h4>
<p>Now run <code>03-chapter9-cold-warm-gate-solution.mjs</code> to measure cold vs. warm survival under an <strong>open-model</strong> arrival rate (<code>380 req/s</code>, no coordinated omission), prove when NOT to cache, invoke the automated <code>node:test</code> CI guard, and evaluate all eight SLO gates:</p>
<pre><code class="language-bash">node chay/perf-9-5-lab/03-chapter9-cold-warm-gate-solution.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node <code>v26.8.1</code>, PostgreSQL <code>14.19</code>, Redis <code>8.2.2</code>, one run — your machine will vary):</p>
<div class="out">=== Lab 9.5 Solution Part 2 — Open-Model Cold vs Warm, No-Cache Rule, CI Guard &amp; 8-Check SLO Gate ===
Env: darwin arm64 | Node v26.8.1 | PG 14.19 | Redis 8.2.2
--- Stage 1: Open-Model Load Test (380 req/s x 1.0s = 380 reqs, Zipf 90% top-20, pool=3) ---
  1. NoIdx + NoCache   | Hit=  0.0% | PG_sql=760 | PoolQ=757 | pg_mean=12.01ms | p50=978.0ms p95=1227.2ms p99=1254.2ms
  2. NoIdx + Warm(lie) | Hit= 98.2% | PG_sql= 14 | PoolQ= 0 | pg_mean= 9.94ms | p50=  1.0ms p95=  2.3ms p99= 12.2ms
  3. NoIdx + ColdFlush | Hit= 85.8% | PG_sql=108 | PoolQ=28 | pg_mean= 9.97ms | p50=  1.1ms p95= 16.4ms p99= 33.9ms
  4. Idx   + NoCache   | Hit=  0.0% | PG_sql=760 | PoolQ= 0 | pg_mean= 0.05ms | p50=  1.4ms p95=  3.0ms p99=  5.0ms
  5. Idx   + Prewarm   | Hit= 91.1% | PG_sql= 68 | PoolQ= 0 | pg_mean= 0.05ms | p50=  1.0ms p95=  2.4ms p99=  5.0ms
  6. Idx   + WarmOK    | Hit= 98.2% | PG_sql= 14 | PoolQ= 0 | pg_mean= 0.07ms | p50=  0.9ms p95=  1.6ms p99=  2.4ms
  EXPLAIN w/ Index     : Buffers: shared hit=2 | -&gt;  Bitmap Heap Scan on lab_slots  (cost=4.79..148.70 rows=39 width=4) (actual time=0.006..0.006 rows=0 loops=1) | Buffers: shared hit=2 | -&gt;  Bitmap Index Scan on idx_lab_slots_room_date_status  (cost=0.00..4.78 rows=39 width=0) (actual time=0.005..0.005 rows=0 loops=1) | Buffers: shared hit=2 | Buffers: shared hit=127 | Execution Time: 0.035 ms
--- Stage 2: High-Cardinality /api/v9/logs/lookup — Redis 2MB LRU vs Direct Indexed PG ---
  Redis 2MB LRU : n=600 unique | p50=0.39ms p95=0.65ms p99=0.91ms | evicted_keys=977
  Direct PG Idx : n=600 unique | p50=0.22ms p95=0.37ms p99=0.53ms | evicted_keys=0
--- Stage 3: Automated node:test CI Guard (04-cache-security-header.test.mjs) &amp; 8-Check SLO Gate ---
  node:test CI Guard   : pass=4 fail=0 (0 PII leaks, nginx Cache-Control intact, fbclid stripped, lookup bypasses Redis)
--- 8-Check SLO Gate Summary (LabFlow v9.0 Final v5) ---
  [PASS] ci_security_header_tests_4_of_4      : 4/4
  [PASS] asset_edge_hit_ratio_ge_95pct        : 97.5%
  [PASS] warm_avail_hit_ratio_ge_95pct        : 98.2%
  [PASS] warm_avail_p95_lt_10ms               : 1.6ms
  [PASS] cold_nocache_survives_p95_lt_25ms    : 3.0ms (PoolQ=0)
  [PASS] prewarm_cold_p95_lt_15ms             : 2.4ms
  [PASS] direct_pg_beats_redis_on_lookup      : 0.37ms &lt; 0.65ms
  [PASS] zero_redis_evictions_in_v5           : evicted=0
Final Verdict: 8/8 PASS — READY FOR MILESTONE 9 TAG
Report saved : chay/perf-9-5-lab/m9-perf-report.json</div>

<p><strong>Reading the Part 2 SQL counts:</strong> Just like in the starter audit, each uncached <code>/api/v9/rooms/availability</code> request executes 2 sequential SQL queries (<code>lab_slots</code> + <code>lab_rooms</code>), which is why <code>380</code> open-model requests with <code>NoCache</code> generate <code>380 &times; 2 = 760</code> SQL queries (<code>760 &minus; 3 = 757</code> pool waits when unindexed) and why adding the composite index eliminates all queuing (<code>PoolQ = 0</code>) even with Redis turned completely off.</p>

<h4>Part 3 — Standalone <code>node:test</code> Cache Security &amp; Header CI Guard</h4>
<p>Run <code>04-cache-security-header.test.mjs</code> standalone (just like GitHub Actions does on every PR):</p>
<pre><code class="language-bash">node --test --test-reporter=tap chay/perf-9-5-lab/04-cache-security-header.test.mjs</code></pre>

<div class="out">TAP version 13
# Subtest: LabFlow v9.0 Cache Security &amp; Header CI Guard
    # Subtest: 1. Private endpoint /api/v9/me/summary never caches at Edge and has zero cross-user PII leak
    ok 1 - 1. Private endpoint /api/v9/me/summary never caches at Edge and has zero cross-user PII leak
…
    # Subtest: 2. Static asset /assets/lab-manual.v9.bin preserves Cache-Control through nginx, has no Set-Cookie, and hits Edge
    ok 2 - 2. Static asset /assets/lab-manual.v9.bin preserves Cache-Control through nginx, has no Set-Cookie, and hits Edge
…
    # Subtest: 3. Public catalog /api/v9/catalog/labs strips ?fbclid=/utm_* and isolates gzip vs identity via Vary
    ok 3 - 3. Public catalog /api/v9/catalog/labs strips ?fbclid=/utm_* and isolates gzip vs identity via Vary
…
    # Subtest: 4. High-cardinality /api/v9/logs/lookup bypasses Redis (X-Cache: BYPASS-NO-CACHE)
    ok 4 - 4. High-cardinality /api/v9/logs/lookup bypasses Redis (X-Cache: BYPASS-NO-CACHE)
…
# tests 4
# suites 1
# pass 4
# fail 0</div>

<h4>Production-equivalent <code>nginx</code> &amp; k6 cold-vs-warm reference configs (illustrative)</h4>
<p><em>(The two snippets below are not executed directly in this lesson because the authoring machine does not install <code>nginx</code> or <code>k6</code>; the exact equivalent 3-hop header preservation and open-model cold vs. warm load tests were executed and measured in Parts 1 &amp; 2 above.)</em></p>
<pre><code class="language-text"># /etc/nginx/conf.d/labflow.conf (illustrative — preserves Cache-Control &amp; strips Set-Cookie on static assets)
location ^~ /assets/ {
  proxy_pass http://labflow_origin;
  proxy_hide_header Set-Cookie;
  proxy_ignore_headers Set-Cookie;
  # Do NOT override upstream Cache-Control: public, max-age=604800, immutable
}

location ^~ /api/v9/me/ {
  proxy_pass http://labflow_origin;
  proxy_hide_header Cache-Control;
  proxy_hide_header Vary;
  add_header Cache-Control "private, no-store" always;
  add_header Vary "Cookie" always;
}</code></pre>

<pre><code class="language-javascript">// k6-m9-cold-warm.js (illustrative — Grafana k6 open-model cold vs. warm scenarios + per-phase thresholds)
import http from 'k6/http';
import { Rate } from 'k6/metrics';

const availHit = new Rate('cache_hit_ratio');

export const options = {
  scenarios: {
    cold_phase: {
      executor: 'constant-arrival-rate',
      rate: 200, timeUnit: '1s', duration: '30s',
      preAllocatedVUs: 40, maxVUs: 120,
      exec: 'hitCold',
    },
    warm_phase: {
      executor: 'constant-arrival-rate',
      rate: 200, timeUnit: '1s', duration: '60s', startTime: '35s',
      preAllocatedVUs: 40, maxVUs: 120,
      exec: 'hitWarm',
    },
  },
  thresholds: {
    'http_req_duration{phase:cold}': ['p(95)&lt;25'],
    'http_req_duration{phase:warm}': ['p(95)&lt;10'],
    'cache_hit_ratio{phase:warm}': ['rate&gt;=0.95'],
  },
};

function callAvail(phase) {
  const roomId = Math.random() &lt; 0.9 ? Math.floor(Math.random() * 20) + 1 : Math.floor(Math.random() * 160) + 21;
  const res = http.get(&#96;&#36;{__ENV.BASE_URL}/api/v9/rooms/availability?roomId=&#36;{roomId}&#96;, { tags: { phase } });
  const xCache = res.headers['X-Cache'] || res.headers['x-cache'];
  availHit.add(xCache === 'HIT', { phase });
}
export function hitCold() { callAvail('cold'); }
export function hitWarm() { callAvail('warm'); }</code></pre>

<h3>🚀 Stretch challenges</h3>
<ul>
  <li><strong>Stretch 1 — Watch the CI guard catch all 4 cache regressions in one command:</strong> Run <code>BREAK_CACHE_GUARD=1 node --test --test-reporter=tap chay/perf-9-5-lab/04-cache-security-header.test.mjs</code>. Confirm all 4 tests turn red (<code># pass 0 / # fail 4</code>), catching the Tuan/Lan PII leak, <code>nginx</code> <code>no-store</code> swallow, <code>?fbclid=</code> cache miss, and Redis caching on <code>/api/v9/logs/lookup</code> — then run without <code>BREAK_CACHE_GUARD=1</code> to see <code>4/4 pass</code>.</li>
  <li><strong>Stretch 2 — Measure Stale-While-Revalidate (<code>UPDATING</code>) under continuous traffic:</strong> In <code>chay/perf-9-5-lab/labflow-v9-stack.mjs</code>, temporarily lower <code>s-maxage=60</code> on <code>/api/v9/catalog/labs</code> to <code>s-maxage=1, stale-while-revalidate=5</code> and fire requests for 2.5 seconds across the 1-second boundary. Observe <code>cf-cache-status: UPDATING</code> serving stale responses in <code>&lt; 1 ms</code> while only 1 background revalidation hits Origin (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-1-tang-cache">Lesson 9.1</a>).</li>
  <li><strong>Stretch 3 — Simulate a Cache-Busting Flood vs. Origin Offload:</strong> In <code>02-chapter9-golden-ladder-solution.mjs</code>, add an unknown random parameter <code>&amp;cb=Math.random()</code> (not in the stripped list) to <code>/api/v9/catalog/labs</code> during <code>v5</code> and measure how fast <code>Egress</code> and <code>ALL_p95</code> regress — illustrating why strict query-string <em>allowlists</em> (Ignore Query String / include only known params) beat denylists against attackers (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-3-cdn">Lesson 9.3</a>).</li>
</ul>

<h3>🛠 Project Milestone 9: Multi-Layer Cache Matrix, Cold/Warm Report &amp; Cache-Security CI Guard</h3>
<p>Now apply all of Chapter 9 to your <strong>course-wide capstone project</strong> chosen in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-4-lab">Milestone 0</a> and optimised at the database layer in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-6-lab">Milestone 8</a>. Milestone 9 adds safe multi-layer caching (Browser &rarr; CDN Edge &rarr; nginx &rarr; Redis) with hard cold/warm proof before we inspect Linux host &amp; container limits in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-1-60-giay">Chapter 10</a> and assemble the capstone report in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-1-moc">Chapter 14</a>.</p>

<h4>What Project Milestone 9 means for each suggested topic</h4>
<table>
  <thead>
    <tr><th>Your chosen topic</th><th>Chapter 9 deliverables for Project Milestone 9</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>LabFlow (Default)</strong></td><td>Split public lab catalog + private <code>/api/me/*</code> overlay · verify <code>/assets/*</code> &amp; <code>?fbclid=</code> via <code>curl -sI</code> · add 2-layer singleflight + jitter + Lua version-guard on room availability · remove Redis from unique audit lookups · prove cold vs. warm survival &amp; ship <code>node:test</code> cache-security CI guard.</td></tr>
    <tr><td><strong>Mini Flash-Sale E-Commerce</strong></td><td>Cache product catalog &amp; static images at CDN Edge (strip <code>fbclid</code>/<code>utm_*</code>) · keep cart/checkout strictly <code>private, no-store</code> · guard hot flash-sale SKU detail keys with singleflight + jitter · never cache unique order-tracking IDs in Redis · prove cold restart survival with indexed PostgreSQL.</td></tr>
    <tr><td><strong>Event Ticketing / Clinic Booking</strong></td><td>Separate public event/doctor directory (Edge <code>s-maxage + SWR</code>) from private booking status (<code>no-store</code>) · protect hot schedule reads with singleflight + versioned invalidation after seat/slot booking · verify <code>cf-cache-status</code> via <code>curl -sI</code>.</td></tr>
    <tr><td><strong>Online Exam Portal</strong></td><td>Cache static exam assets &amp; public course list at Edge · keep student answers &amp; attempt tokens strictly <code>private, no-store</code> · pre-warm hot exam metadata before exam start time (08:00 spike) with singleflight so DB never collapses at second zero.</td></tr>
    <tr><td><strong>Community Blog &amp; API (like cuongthai.com)</strong></td><td>Audit <code>nginx</code> so it never swallows Next.js <code>Cache-Control</code> on static/media routes · put media on R2/CDN with immutable/versioned URLs · split public lesson pages from private user progress/CT Work · cap Redis <code>maxmemory</code> safely inside a 6 GB VPS budget.</td></tr>
    <tr><td><strong>Self-Chosen Topic (team project / own API)</strong></td><td>Write a route-by-route Cache Matrix (public vs. private + TTL + invalidation), prove zero PII leaks + header preservation via <code>curl -sI</code> &amp; automated test, measure at least 1 cold vs. warm open-model test (plus 1 endpoint intentionally NOT cached in Redis), and tag <code>milestone-9</code>.</td></tr>
  </tbody>
</table>

<h4>Single-VPS 6 GB RAM cache budget (like <code>cuongthai.com</code>)</h4>
<div class="callout ok"><p><strong>Do not let Redis OOM-kill PostgreSQL or Next.js on a 6 GB VPS:</strong> Always set an explicit <code>maxmemory</code> and eviction policy for Redis cache instances rather than leaving Redis unbounded.</p>
<ul>
  <li><strong>Example 6 GB VPS RAM budget:</strong> OS + Docker + nginx (~0.8 GB) + PostgreSQL (<code>shared_buffers</code> ~1.0–1.5 GB + work_mem) + Next.js + Express containers (~1.5–2.0 GB) + <strong>Redis cache (<code>--maxmemory 256mb --maxmemory-policy allkeys-lru</code>)</strong> + ~1.0 GB safety headroom.</li>
  <li><strong>Separate cache from durable state:</strong> Never put rate-limit bans, job queues, or session locks in the same <code>allkeys-lru</code> Redis instance where a burst of cache writes can evict critical keys — or isolate logical roles cleanly.</li>
</ul></div>

<h4>Deliverables to commit to Git for Project Milestone 9</h4>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><code>docs/m9-cache-matrix-and-report.md</code> — Route Cache Matrix &amp; Cold/Warm Report</div><div class="lz-nsub">Lists every route (cache layer, <code>Cache-Control</code>, <code>Vary</code>, Cache Key params, TTL/invalidation, or reason for <em>No Cache</em>), real <code>curl -sI</code> outputs across all hops, and before/after + cold/warm open-model numbers.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Isolated Golden Rule commits + <code>m9-perf-report.json</code></div><div class="lz-nsub">Separate commits for Public/Private split, nginx/Edge header rules, 2-layer singleflight + Lua guard, underlying SQL index, and removing harmful high-cardinality caching — each backed by measured numbers.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Automated cache-security &amp; header CI test (<code>04-cache-security-header.test.mjs</code> pattern)</div><div class="lz-nsub">Runs on every PR so nobody can accidentally add <code>public</code> to a private route, let <code>nginx</code> swallow <code>Cache-Control</code>, attach <code>Set-Cookie</code> to static bundles, or bust CDN keys with <code>?fbclid=</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Updated <code>perf-log.md</code> + Git tag <code>milestone-9</code></div><div class="lz-nsub">Append your Chapter 9 numbers (with hardware, Node, PostgreSQL, Redis versions, and cold vs. warm hit ratios) and tag <code>milestone-9</code> ready for Chapter 10 and Chapter 14.</div></div></div>
</div>

<div class="note-ct"><p><strong>Real incidents, &ldquo;What if&hellip;?&rdquo; &amp; attacker angle for Milestone 9:</strong> (1) <strong>Real <code>cuongthai.com</code> lessons:</strong> on a single 6 GB VPS (Cloudflare &rarr; nginx &rarr; Docker Compose with Next.js + Express/TypeScript + PostgreSQL + Redis, media on Cloudflare R2), a blanket <code>nginx</code> rule previously swallowed Next.js <code>Cache-Control</code> headers on heavy static assets, reminding us to always verify live responses with <code>curl -sI</code> instead of trusting config files; building containers on the same 6 GB VPS previously hit OOM <code>exit 137</code> (which is why Redis must carry an explicit <code>maxmemory</code> cap); and <strong>Cloudflare&rsquo;s ~100–125 s timeout (HTTP 524)</strong> turns cold-cache stampedes into hard gateway timeouts. (2) <strong>Verified public incidents:</strong> <a href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">Cloudflare (18/11/2025)</a> suffered global 5xx errors after a ClickHouse permission change duplicated Bot Management feature rows past proxy FL2&rsquo;s 200-feature pre-allocation limit — proving even CDN/edge config pipelines need strict validation and kill switches; <a href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">Discord (06/03/2023)</a> used Rust data services with request coalescing (singleflight) to cut read <code>p99</code> from <code>40–125 &rarr; 15 ms</code> and write <code>p99</code> from <code>5–70 &rarr; 5 ms</code>; <a href="https://aws.amazon.com/message/12721/" target="_blank" rel="noopener">AWS us-east-1 (07/12/2021)</a> showed how sudden scaling/retry storms overload shared network devices; and qualitatively, <strong>HealthCare.gov (01/10/2013)</strong> collapsed on launch day under unanticipated load surges. (3) <strong>&ldquo;What if&hellip;?&rdquo; &amp; attacker angle:</strong> What if an attacker launches a <strong>Cache-Busting Flood</strong> (appending random <code>?v=99182</code> to bypass Cloudflare), triggers <strong>Web Cache Deception</strong> (tricking a logged-in user into visiting <code>/api/me/profile.css</code>), or runs <strong>LRU Eviction Flooding</strong> (requesting thousands of random non-existent IDs to flush hot keys out of Redis and hammer PostgreSQL)? Defend with query-string allowlists at the Edge, strict <code>private, no-store</code> + explicit Edge <code>BYPASS</code> on authenticated paths, singleflight + negative caching (short TTL for 404s) or bypassing Redis on unique lookups, indexed PostgreSQL underneath, and rate limiting/WAF rules (which you will study in depth in <a href="/courses/ddos-protection">DDoS Protection</a>, <a href="/courses/van-hanh-he-thong-lon">Operating at Scale</a>, and <a href="/courses/incident-response">Incident Response</a>).</p></div>

<div class="callout ok"><p><strong>🎯 Project Milestone 9 — Done when:</strong></p><ul><li>All four files in <code>chay/perf-9-5-lab/</code> exit with code <code>0</code>: Starter <code>01</code> exposes all 5 defects, Part 1 <code>02</code> verifies <code>curl -sI</code> + Tiered Cache + singleflight + Lua guard + <code>v0 &rarr; v5</code> staircase, Part 2 <code>03</code> passes <code>8/8 PASS — READY FOR MILESTONE 9 TAG</code> and writes <code>m9-perf-report.json</code>, and standalone <code>node --test --test-reporter=tap chay/perf-9-5-lab/04-cache-security-header.test.mjs</code> passes <code>4/4</code>.</li><li><code>docs/m9-cache-matrix-and-report.md</code>, your isolated cache/header/index commits, an automated cache-security CI test, and updated <code>perf-log.md</code> exist in your capstone repo.</li><li>Your repo is tagged <code>milestone-9</code>.</li></ul></div>

<h3>How companies do this</h3>
<p>Production engineering and SRE teams treat caching as an audited, reversible architecture rather than ad-hoc annotations:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Approve a Route Cache Matrix before coding</div><div class="lz-nsub">Security and backend leads review every cacheable route&rsquo;s privacy classification (Public Shell vs. Private Overlay), <code>Cache-Control</code>, <code>Vary</code>, query-string allowlist, and invalidation path before a CDN rule is deployed.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Verify live headers in CI &amp; staging with <code>curl -sI</code> + 2-account tests</div><div class="lz-nsub">Automated tests sign in as two distinct accounts to verify zero cross-user leakage and assert exact <code>Cache-Control</code>, <code>Vary</code>, and <code>cf-cache-status</code> headers across every reverse proxy hop.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Load test Cold, Pre-warmed, Warm &amp; Cache-Off states against SLOs</div><div class="lz-nsub">Staging runs use realistic Zipf distributions (never 1 static ID), reset or snapshot <code>pg_stat_statements</code> to verify no slow SQL hides under warm cache, and confirm the database survives a full Redis restart.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Alert on per-endpoint hit-ratio drops &amp; Redis <code>evicted_keys</code></div><div class="lz-nsub">Production dashboards split hit ratio by endpoint, alert when Edge/Redis hit ratio drops or <code>evicted_keys &gt; 0</code> rises, and forbid blind <em>Purge Everything</em> or <code>FLUSHALL</code> during peak hours.</div></div></div>
</div>

<h3>What interviewers will ask</h3>
<p>Multi-layer caching and CDN measurement are core topics on the <a href="/roadmap/backend">Backend roadmap</a> and <a href="/roadmap/system-design">System Design roadmap</a>:</p>
<ol>
  <li><strong>Intern / Fresher — &ldquo;We added <code>Cache-Control: public, max-age=604800</code> in Next.js, but Cloudflare still shows <code>cf-cache-status: BYPASS</code>. How do you debug it?&rdquo;</strong><br><em>Model answer:</em> Never guess from config files — run <code>curl -sI</code> at every hop in reverse order: Origin first, then <code>nginx</code>, then Cloudflare Edge. Check whether <code>nginx</code> overrode <code>Cache-Control</code> to <code>no-store</code> (the exact bug in Lab 9.5 Defect 2 and on <code>cuongthai.com</code>) or whether a framework middleware attached a stray <code>Set-Cookie</code> header, which forces Cloudflare to <code>BYPASS</code> caching.<br><em>Follow-up &ldquo;why&rdquo;:</em> Why did Cloudflare also show <code>MISS</code> on <code>/api/v9/catalog/labs?fbclid=zalo001</code> vs. <code>zalo002</code>? Because by default query parameters are part of the Cache Key; each unique marketing parameter creates a separate cache miss unless stripped or excluded via an allowlist.<br><em>Common mistake:</em> Enabling &ldquo;Cache Everything&rdquo; with &ldquo;Ignore Set-Cookie&rdquo; globally without excluding <code>/api/me/*</code> — causing an immediate cross-user PII leak.</li>
  <li><strong>Junior (1–2 years) — &ldquo;Our global Redis hit ratio is 74%, yet users complain that search/lookup is slow and hot room keys keep disappearing early. What is happening?&rdquo;</strong><br><em>Model answer:</em> Global Redis hit ratio is a vanity average — as Lab 9.5 Defect 4 proved, <code>5,000</code> hits on tiny <code>/api/v9/config</code> (<code>100%</code> HIT) can mask <code>1,800</code> unique high-cardinality <code>/api/v9/logs/lookup</code> requests sitting at <code>0.0%</code> HIT. Worse, writing those one-off 1 KB blobs into a capped Redis instance triggers <code>allkeys-lru</code> evictions (<code>923</code> keys evicted), kicking useful hot keys out of RAM. Fix by tracking hit ratio <em>per endpoint</em> and removing Redis caching from high-cardinality unique lookups (in our measurement, direct indexed PostgreSQL beat Redis <code>0.37 ms</code> vs. <code>0.65 ms</code> at <code>p95</code> with <code>0</code> evictions).<br><em>Follow-up &ldquo;why&rdquo;:</em> Why was direct PostgreSQL actually <em>faster</em> than Redis on unique lookups? Because on a 0% hit workload, Redis adds an extra <code>GET</code> miss + network round trip + <code>SET</code> write + LRU eviction overhead on top of the exact same indexed PostgreSQL query.<br><em>Common mistake:</em> Raising Redis RAM indefinitely to cache unique one-off queries instead of questioning whether the endpoint should be cached at all.</li>
  <li><strong>Mid-level (2–3 years) — &ldquo;You run 3 Node.js API containers behind a load balancer sharing Redis and PostgreSQL. How do you stop a cache stampede AND prevent stale cache overwrites?&rdquo;</strong><br><em>Model answer:</em> In-process singleflight (<code>Map</code>) alone still lets 1 request per container (3 simultaneous DB queries) slip through, so combine <strong>2-layer singleflight</strong>: Layer 1 coalesces concurrent misses inside each container via a local <code>Map</code>, while Layer 2 uses a distributed Redis lock (<code>SET key token NX PX 3000</code>) with an atomic Lua token-checked unlock so only 1 container queries PostgreSQL (in Lab 9.5, 48 clients dropped from <code>96 &rarr; 2</code> SQL queries and <code>PoolQ 91 &rarr; 0</code>). Pair it with <strong>TTL jitter</strong> (<code>+0..40%</code>) to prevent synchronized expiry, and use an atomic <strong>Lua version-guard</strong> (<code>LUA_VERSIONED_SET</code>) so a slow reader holding <code>version:1</code> can never overwrite <code>version:2</code> after a writer commits.<br><em>Follow-up &ldquo;why&rdquo;:</em> Why must the lock unlock check <code>GET KEYS[1] == ARGV[1]</code> inside a Lua script instead of calling plain <code>DEL</code>? Because if Container A stalls past the lock TTL, Container B acquires the lock — a plain <code>DEL</code> from Container A would delete Container B&rsquo;s active lock and reopen the stampede.<br><em>Common mistake:</em> Using <code>KEYS *</code> to invalidate prefixes on production Redis, blocking Redis&rsquo;s single-threaded command loop for every user.</li>
  <li><strong>Senior / SRE (3+ years) — &ldquo;Your warm cache gives <code>98%</code> hit ratio and <code>p95 = 2 ms</code> in staging, so the team wants to ship. What two tests do you insist on running before approving?&rdquo;</strong><br><em>Model answer:</em> First, inspect <code>pg_stat_statements</code> <em>mean execution time per miss</em> and <code>EXPLAIN (ANALYZE, BUFFERS)</code> while warm — as Lab 9.5 Stage 1 proved, a <code>98.2%</code> warm cache hides a <code>9.94 ms</code> unindexed <code>Seq Scan</code>. Second, run an <strong>open-model cold-cache &amp; cache-off survival test</strong> with realistic Zipf traffic (<code>NoCache</code> and <code>ColdFlush</code>). If the database collapses without Redis (<code>p95 = 1,227.2 ms</code>, <code>PoolQ = 757</code>), fix the SQL index first (<code>3.0 ms</code>, <code>PoolQ = 0</code>) and add Top-K pre-warming before treating Redis as an accelerator rather than a fragile crutch.<br><em>Follow-up &ldquo;why&rdquo;:</em> Why must the cold/warm test use an <em>open-model</em> load generator (<code>constant-arrival-rate</code>) instead of a closed-model VU loop? Because a closed-model client pauses when latency rises (coordinated omission), masking how quickly queues explode under Little&rsquo;s Law when real users keep arriving during a cold-cache spike.<br><em>Common mistake:</em> Benchmarking with a single hardcoded ID (<code>?roomId=1</code>), which guarantees a fake <code>99.9%</code> hit ratio and hides both Zipf long-tail misses and LRU pressure.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Run all four Lab 9.5 scripts sequentially on your machine (Node 22+, PostgreSQL 14+, Redis, <code>curl</code>, plus <code>cong-cu/pg-tam.mjs</code> &amp; <code>cong-cu/redis-tam.mjs</code> from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Lesson 0.3</a>):</strong> Execute <code>node chay/perf-9-5-lab/01-chapter9-cache-audit-starter.mjs</code>, then <code>node chay/perf-9-5-lab/02-chapter9-golden-ladder-solution.mjs</code>, then <code>node chay/perf-9-5-lab/03-chapter9-cold-warm-gate-solution.mjs</code>, and finally <code>node --test --test-reporter=tap chay/perf-9-5-lab/04-cache-security-header.test.mjs</code>. Confirm every command exits with code <code>0</code> and creates <code>chay/perf-9-5-lab/m9-perf-report.json</code>.</li>
    <li><strong>Verify the CI guard catches regressions automatically:</strong> Run <code>BREAK_CACHE_GUARD=1 node --test --test-reporter=tap chay/perf-9-5-lab/04-cache-security-header.test.mjs</code> and observe all 4 tests fail (<code># pass 0 / # fail 4</code>); then re-run without <code>BREAK_CACHE_GUARD=1</code> to confirm <code>4/4 pass</code>.</li>
    <li><strong>Verify the 8-check SLO gate catches a missing index or bad Redis policy:</strong> Open <code>chay/perf-9-5-lab/03-chapter9-cold-warm-gate-solution.mjs</code>, temporarily change <code>cacheLookupInRedis: false</code> to <code>true</code> inside Stage 3 (the <code>v5</code> server), and re-run <code>03</code>. Confirm <code>ci_security_header_tests_4_of_4</code> flips to <code>FAIL</code>; then restore <code>cacheLookupInRedis: false</code> and confirm <code>8/8 PASS</code>.</li>
    <li><strong>Ship Project Milestone 9 &amp; continue:</strong> Commit <code>docs/m9-cache-matrix-and-report.md</code>, your isolated cache/header/index commits, your automated cache-security CI test, and updated <code>perf-log.md</code>, tag <code>milestone-9</code>, then complete <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-6-quiz">Chapter 9 Quiz (9.6)</a> before moving on to <a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-1-60-giay">Chapter 10 — Host, Containers &amp; Network Path</a>.</li>
  </ol>
  <p><strong>Done when:</strong> All four scripts in <code>chay/perf-9-5-lab/</code> exit with code <code>0</code>, <code>m9-perf-report.json</code> reports <code>"verdict": "PASS"</code> across all <code>8/8</code> SLO checks, you confirmed both <code>BREAK_CACHE_GUARD=1</code> and reverting <code>cacheLookupInRedis: true</code> flip the guards to <code>FAIL</code> and recover when restored, and your capstone repo is tagged <code>milestone-9</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Public Shell + Private Overlay</span><span class="v">Splitting a mixed response into a shared edge-cacheable public payload and a tiny uncached <code>private, no-store</code> personal API so PII never leaks across users.</span></div>
  <div class="kv"><span class="k"><code>Vary: Accept-Encoding</code></span><span class="v">HTTP header telling caches to store separate compressed (gzip/brotli) and uncompressed copies so plain clients never receive corrupted binary payloads.</span></div>
  <div class="kv"><span class="k"><code>cf-cache-status</code> &amp; 3-Hop Audit</span><span class="v">Inspecting Origin, nginx, and Edge separately with <code>curl -sI</code> to see whether headers were swallowed (<code>no-store</code>) or forced to <code>BYPASS</code> by stray <code>Set-Cookie</code>.</span></div>
  <div class="kv"><span class="k">Tiered Cache (Upper-Tier Shield)</span><span class="v">Routing lower-tier Edge POP misses through a shared Upper-Tier Shield POP before hitting origin, cutting multi-POP origin load dramatically (<code>8.0&times;</code> in Lab 9.5).</span></div>
  <div class="kv"><span class="k">2-Layer Singleflight</span><span class="v">Coalescing concurrent cache misses inside each container (<code>Map</code>) and across containers (Redis <code>SET NX PX</code> + atomic Lua unlock) so only one request hits PostgreSQL.</span></div>
  <div class="kv"><span class="k">Lua Version-Guard</span><span class="v">An atomic Redis Lua script that compares payload versions before writing, blocking slow stale readers from overwriting newer committed data.</span></div>
  <div class="kv"><span class="k">Cache Masking Slow Queries</span><span class="v">When a <code>98%+</code> warm hit ratio makes <code>p95</code> look green while hiding an unindexed <code>Seq Scan</code> in <code>pg_stat_statements</code> that detonates on cold restart.</span></div>
  <div class="kv"><span class="k">High-Cardinality Eviction Tax</span><span class="v">Caching unique one-off lookups in a memory-capped Redis instance, yielding <code>0%</code> hit ratio, higher latency than direct indexed SQL, and <code>allkeys-lru</code> evictions of hot keys.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Blindly caching everything breaks both security and speed: LabFlow v9.0 <code>v0</code> leaked Tuan&rsquo;s private email/token to Lan (<code>287</code> leaks in 1 second), corrupted non-gzip clients without <code>Vary: Accept-Encoding</code>, lost CDN caching to <code>nginx</code> swallowing <code>Cache-Control</code> + stray <code>Set-Cookie</code> + <code>?fbclid=</code>, and evicted <code>923</code> keys from Redis.</li>
  <li>Always audit live headers across all hops with <code>curl -sI</code> (Origin &rarr; nginx &rarr; Edge) and enforce a Public Shell + Private Overlay split — fixing <code>nginx</code> and stripping <code>?fbclid=</code>/<code>utm_*</code> cut origin egress <strong><code>38.9&times;</code></strong> (<code>90.99 &rarr; 2.34 MB</code>) and lifted RPS <code>2.07&times;</code>, while 8-POP Tiered Cache cut origin hits <strong><code>8.0&times;</code></strong> (<code>120 &rarr; 15</code>).</li>
  <li>Across multiple API containers, combine local <code>Map</code> coalescing + Redis <code>SET NX PX</code> lock + atomic Lua unlock + TTL jitter + <code>LUA_VERSIONED_SET</code>: our 48-client stampede dropped from <code>96 &rarr; 2</code> PostgreSQL queries (<code>PoolQ 91 &rarr; 0</code>, <code>p99 110.0 &rarr; 28.6 ms</code>) with zero stale overwrites.</li>
  <li>Never trust global Redis hit ratio or warm-only latency: inspect per-endpoint hit ratios, check <code>pg_stat_statements</code> mean time per miss, and run an open-model cold &amp; no-cache test — fixing the composite index cut <code>NoCache p95</code> <strong><code>409&times;</code></strong> (<code>1,227.2 &rarr; 3.0 ms</code>, <code>EXPLAIN</code> <code>3,273 &rarr; 2</code> pages) so LabFlow survives even if Redis dies.</li>
  <li>Know when <em>not</em> to cache: removing Redis from high-cardinality <code>/api/v9/logs/lookup</code> beat Redis 2 MB LRU on every percentile (<code>p95 0.37 &lt; 0.65 ms</code>), boosted staircase peak RPS to <code>6,105.9</code>, and dropped <code>evicted_keys</code> from <code>977 &rarr; 0</code>.</li>
  <li>Lock in an automated <code>node:test</code> cache-security &amp; header CI guard (<code>04-cache-security-header.test.mjs</code>, <code>4/4 pass</code>), pass all <code>8/8</code> SLO checks, commit <code>docs/m9-cache-matrix-and-report.md</code> + <code>m9-perf-report.json</code> + <code>perf-log.md</code>, and tag <code>milestone-9</code>.</li>
</ul>

<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — HTTP &amp; Caching Reference</span><span class="lc-sub">Authoritative specification for Cache-Control, s-maxage, stale-while-revalidate, ETag, and Vary headers.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation</span><span class="lc-sub">Reference for SET NX PX locks, atomic Lua scripting, maxmemory policies (allkeys-lru), and INFO stats/memory.</span></span>
</a>
<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">Grafana k6 Official Documentation</span><span class="lc-sub">Guide to constant-arrival-rate open-model scenarios, custom Rate metrics, and per-phase cold/warm thresholds.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/pgstatstatements.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Official Docs — pg_stat_statements</span><span class="lc-sub">How to catch slow queries masked behind a 98%+ warm cache before a cold restart detonates production.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare — November 18, 2025 Outage Postmortem</span><span class="lc-sub">Official root-cause analysis showing why edge configuration pipelines need strict validation and global kill switches.</span></span>
</a>
<a class="link-card" href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">
  <span class="lc-ico">💬</span>
  <span class="lc-body"><span class="lc-title">Discord Engineering — How Discord Stores Trillions of Messages (2023)</span><span class="lc-sub">Real-world production case study using request coalescing (singleflight) in Rust to slash read/write p99 latency.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 9 · Lab 9.5 &amp; Mốc dự án 9 · Cache và CDN (Biên + nginx + Redis + PostgreSQL)</span>
<h2>Kiểm toán và sửa năm lỗi cache và CDN thật trên LabFlow v9.0 bằng curl -sI, khoá đơn luồng hai lớp, đo tải mô hình mở nguội/ấm và bộ test CI chặn rò rỉ cache, rồi chốt Mốc dự án 9</h2>
<p class="lead">Bài lab tổng hợp này gộp trọn cả bốn bài dạy của Chương 9 vào một phiếu công việc thực tập / đồ án nhóm giống hệt thực tế (<strong>PERF-905</strong>): chặn một PR của đồng đội định bật <code>Cache-Control: public, max-age=300</code>, TTL Redis 5 phút cho mọi route và Cloudflare Cache Everything; vạch trần 5 lỗi cache/CDN thật trên <strong>LabFlow v9.0</strong> (rò rỉ PII ở biên + thiếu <code>Vary</code>, <code>nginx</code> nuốt <code>Cache-Control</code> + dính <code>Set-Cookie</code> + vỡ Cache Key vì <code>?fbclid=</code>, giẫm đạp Redis trên 3 container, bẫy tỉ lệ trúng tổng &amp; đẩy khoá LRU do cache sai endpoint, và cache ấm che khuất truy vấn <code>Seq Scan</code> trong PostgreSQL); chứng minh từng bản sửa theo đúng Luật vàng từ <code>v0 &rarr; v5</code>, đo sống còn nguội vs ấm bằng máy phát tải mô hình mở, khoá bộ test CI <code>node:test</code> chặn tái phát, vượt đủ 8 cổng SLO và chốt thẻ <code>milestone-9</code>.</p>

<div class="callout ok"><p><strong>🧭 Tổng hợp trọn Chương 9:</strong> Bài lab này nối liền mọi kỹ năng của Chương 9 — <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-1-tang-cache">9.1 Cache ở đâu</a> (bản đồ 5 tầng cache, điều khiển <code>Cache-Control</code> / <code>s-maxage</code> / <code>stale-while-revalidate</code> / <code>Vary: Accept-Encoding</code>, và tách trang trộn thành Vỏ công khai + Lớp cá nhân để dữ liệu riêng tư không bao giờ chạm biên), <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-2-neu-da-hoc-redis">9.2 Khuôn Redis &amp; giẫm đạp</a> (chặn cơn giẫm đạp 3 container bằng khoá đơn luồng 2 lớp + <code>SET NX PX</code> + Lua mở khoá theo token, thêm nhiễu TTL — <em>TTL jitter</em> — và Lua chặn ghi đè dữ liệu cũ), <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-3-cdn">9.3 Cache CDN với Cloudflare</a> (kiểm toán cả 3 chặng <code>Origin &rarr; nginx &rarr; Edge</code> bằng lệnh <code>curl -sI</code> thật để bắt <code>nginx</code> nuốt <code>Cache-Control</code> và dính <code>Set-Cookie</code>, lọc bỏ <code>?fbclid=</code>/<code>utm_*</code> khỏi Cache Key, và đo tầng chắn Tiered Cache trên 8 POP), cùng <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-4-do-cache">9.4 Đo tác động của cache</a> (vạch mặt tỉ lệ trúng tổng nói dối, chạy phép đo mô hình mở nguội vs ấm có kỷ luật, bắt truy vấn chậm bị cache ấm che khuất bằng <code>pg_stat_statements</code>, và chứng minh khi nào <em>bỏ</em> Redis lại nhanh hơn).</p></div>

<div class="callout ok"><p>↪ Đã học ở các khoá nền tảng (xem nhanh nếu cần ôn): <a href="/courses/api-design/learn?lessonSlug=api-9-1-cache">API Design 9.1</a> (header HTTP <code>Cache-Control</code>, <code>ETag</code>, <code>304</code>), <a href="/courses/deploy-vps/learn?lessonSlug=deploy-12-4-cdn-tep-tinh">Deploy VPS 12.4</a> (header CDN và đổi tên tệp tĩnh), <a href="/courses/redis/learn?lessonSlug=rd-6-1-bon-khuon">Redis 6.1</a>, <a href="/courses/redis/learn?lessonSlug=rd-6-3-giam-dap">6.3</a> &amp; <a href="/courses/redis/learn?lessonSlug=rd-6-5-do-bo-dem">6.5</a> (bốn khuôn bộ đệm, giẫm đạp cơ bản, đo bộ đệm), <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-8-3-nginx-nuot-header">Networking 8.3</a> (proxy ghi đè header), <a href="/courses/nginx/learn?lessonSlug=nginx-5-1-bat-bo-dem">Nginx 5.1</a> &amp; <a href="/courses/nginx/learn?lessonSlug=nginx-5-2-cai-gi-duoc-cache">5.2</a> (khoá bộ đệm và rò rỉ dữ liệu riêng), <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-2-cache-aside">Node.js 12.2</a> &amp; <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-6-van-hanh-production">12.6</a>, <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-8-3-cache">Debug có phương pháp 8.3</a> (trạng thái cũ qua nhiều tầng), và <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-3-slo-va-toc-do-dot">Observability 9.3</a> (SLO). Ở bài lab này ta không giảng lại phần cơ bản đó — mà nối mọi tầng lại dưới tải thật trên PostgreSQL 14 + Redis 8 và đo kiểm từng thay đổi một.</p></div>

<h3>1. Bối cảnh và yêu cầu công việc thực tế</h3>
<p>Sau khi xử lý gọn 5 nút thắt PostgreSQL ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-6-lab">Mốc dự án 8</a>, đội <strong>thực tập ở một công ty outsourcing</strong> (hoặc nhóm đồ án<strong></strong> vận hành <strong>LabFlow v9.0</strong>) chuẩn bị cho <strong>Ngày mở đăng ký phòng lab</strong>: hàng nghìn sinh viên mở danh mục phòng, tải tài liệu hướng dẫn phòng lab nặng 96 KB, bấm tải lại trạng thái ghế trống, xem tóm tắt lịch đặt cá nhân và tra cứu mã nhật ký (<em>trace ID</em>) độc nhất.</p>
<p>Một bạn cùng nhóm vội mở một PR mang tên <em>&ldquo;Đạt 100% cache hit ngay trước ngày mở đăng ký&rdquo;</em>: <em>&ldquo;Gắn <code>Cache-Control: public, max-age=300</code> cho mọi route, bọc mọi câu truy vấn backend bằng Redis TTL 5 phút, rồi bật Cloudflare Cache Everything là xong — DB về 0% tải!&rdquo;</em></p>
<p>Tech Lead chặn PR đó ngay lập tức và giao phiếu <strong>PERF-905</strong> cho bạn: <em>&ldquo;Cache mù quáng mọi thứ chính là cách nhanh nhất làm lộ tài khoản sinh viên này sang sinh viên khác, trả về JSON nén lỗi hỏng cho client, để <code>nginx</code> âm thầm vô hiệu hoá CDN, tạo bão giẫm đạp mỗi 60 giây trên nhiều container, che giấu quả bom truy vấn chậm tới lúc Redis khởi động lại mới nổ, và đốt RAM lưu mấy câu tra cứu chỉ gọi đúng một lần. Hãy tái hiện đủ 5 lỗi đó trên <strong>LabFlow v9.0</strong>, sửa <strong>từng tầng cô lập một</strong> theo Luật vàng <code>v0 &rarr; v5</code>, kiểm chứng sống còn nguội/ấm bằng máy phát tải mô hình mở, khoá bộ test CI <code>node:test</code> chặn rò rỉ, vượt đủ 8 cổng SLO rồi gắn thẻ <code>milestone-9</code>.&rdquo;</em></p>
<p><strong>Yêu cầu môi trường trên máy bạn:</strong> Node.js 22+, PostgreSQL 14+, Redis, lệnh <code>curl</code>, cùng hai mô-đun trợ giúp <code>cong-cu/pg-tam.mjs</code> và <code>cong-cu/redis-tam.mjs</code> đã dựng ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Bài 0.3</a> (cùng gói <code>ioredis</code> có sẵn trong thư mục học; mọi truy vấn PostgreSQL đi qua client giao thức wire không phụ thuộc <code>chay/perf-9-5-lab/pg-wire.mjs</code> trên <code>127.0.0.1</code>).</p>
<p>Hãy tưởng tượng đường ống cache của LabFlow v9.0 giống <strong>một quán phở giờ trưa có quầy bán mang đi đặt sẵn ngay cửa đường</strong>: (1) kẹp luôn hoá đơn riêng của khách vào hộp phở đóng sẵn chung khiến Lan cầm nhầm phiếu ăn và mã đặt bàn của Tuấn (<strong>rò rỉ PII ở biên</strong>), còn trộn chung túi phở nước với phở khô không ghi nhãn khiến khách mở ra hỏng bét (<strong>thiếu <code>Vary</code></strong>); (2) anh thu ngân đứng giữa cửa (<code>nginx</code>) vô tình đóng dấu <em>&ldquo;không được cất lại — no-store&rdquo;</em> lên mọi tờ thực đơn và ghim kèm phiếu tích điểm cá nhân (<code>Set-Cookie</code>), làm quầy ngoài đường (<code>Cloudflare Edge</code>) không tái sử dụng được tờ nào, trong khi mỗi tờ rơi chia sẻ qua Zalo gắn một mã riêng (<code>?fbclid=</code>) làm quầy phải chạy vào bếp in tờ mới mỗi lượt; (3) đúng 12:00 nồi nước dùng nóng cạn, 48 phục vụ từ ba phòng ăn đồng loạt ùa vào bếp đòi nấu lại nồi mới cùng một giây (<strong>giẫm đạp 3 container</strong>); (4) cộng gộp 5.000 lượt rót trà đá miễn phí (<code>/api/v9/config</code>) với 1.800 đơn đặt món dị ứng riêng biệt không lặp lại (<code>/api/v9/logs/lookup</code>) làm tỉ lệ bán sẵn trông đẹp như mơ <code>73,5%</code> dù đơn riêng trượt sạch <code>0%</code> và còn đẩy luôn nồi nước dùng ngon ra khỏi chiếc tủ lạnh bé 2 MB (<strong>đẩy khoá LRU</strong>); và (5) tủ giữ ấm che khuất việc cuốn công thức trong bếp bị rách mục lục (<strong>cache ấm che khuất <code>Seq Scan</code></strong>) — tới lúc cúp điện tủ ấm nguội lạnh là cả bếp tê liệt!</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Trình duyệt (Browser)</span><span class="lz-v">Độ trễ mạng về <code>0 ms</code> khi trúng <code>max-age</code> hoặc <code>immutable</code> ngay trên máy khách; không bao giờ dùng chung bí mật giữa nhiều người.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · CDN Biên (Cloudflare Edge)</span><span class="lz-v">Phục vụ tài liệu tĩnh (<code>/assets/*</code>) và Vỏ công khai (<code>/api/v9/catalog/labs</code>) với <code>s-maxage</code> + <code>SWR</code> + <code>Vary: Accept-Encoding</code> + lọc bỏ <code>fbclid</code>/<code>utm_*</code>; ép <code>BYPASS</code> rõ ràng cho <code>/api/v9/me/*</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Proxy ngược (nginx)</span><span class="lz-v">Giữ nguyên header <code>Cache-Control</code> từ máy gốc cho tệp tĩnh (không ghi đè chung thành <code>no-store</code>) và gỡ bỏ <code>Set-Cookie</code> lạc trên đường dẫn tĩnh.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · Ứng dụng (3 Container API) + Redis 8</span><span class="lz-v">Cache các lượt đọc lệch nóng (<code>/api/v9/rooms/availability</code>) bằng khoá đơn luồng 2 lớp (<code>Map</code> cục bộ + Redis <code>SET NX PX</code> + Lua mở khoá), nhiễu TTL (<em>jitter</em>), Lua chặn ghi đè cũ, và giới hạn <code>maxmemory</code>; đi thẳng không qua Redis với <code>/api/v9/logs/lookup</code> độ phân tán cao.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 5 · PostgreSQL 14</span><span class="lz-v">Nguồn sự thật có chỉ mục ghép <code>(room_id, slot_date, status)</code> để khi Redis khởi động nguội hoặc tắt hẳn, hệ thống vẫn đứng vững với <code>PoolQ = 0</code>.</span></div>
</div>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Chặng 0 · Khám nghiệm</span><span class="lz-t">Phơi bày 5 lỗi cache/CDN</span><span class="lz-d">Chạy mã khởi đầu <code>01</code> trên <code>127.0.0.1:19731–19735</code> để bắt quả tang rò rỉ PII, thiếu <code>Vary</code>, <code>nginx</code> nuốt header qua <code>curl -sI</code>, giẫm đạp 3 container, tỉ lệ trúng tổng nói dối + đẩy khoá LRU, và cache ấm che SQL chậm.</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 1 · 9.1 &amp; 9.3</span><span class="lz-t">Tách biên, <code>curl -sI</code> &amp; Tiered</span><span class="lz-d">Tách Vỏ công khai + Lớp cá nhân (<code>0</code> rò rỉ), sửa <code>nginx</code> &amp; lọc <code>?fbclid=</code> kiểm bằng <code>curl -sI</code> thật, và so Flat CDN 8 POP với Tiered Cache Shield.</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 2 · 9.2</span><span class="lz-t">Singleflight 2 lớp + Lua chặn cũ</span><span class="lz-d">Gom 48 lượt trượt lạnh trên 3 container từ <code>96 &rarr; 2</code> câu SQL (<code>PoolQ = 0</code>) và chặn luồng đọc chậm ghi đè dữ liệu mới bằng <code>LUA_VERSIONED_SET</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 3 · Luật vàng</span><span class="lz-t">Bậc thang cô lập <code>v0 &rarr; v5</code></span><span class="lz-d">Sửa đúng một thay đổi mỗi bậc trên LabFlow v9.0, nhìn băng thông gốc giảm <code>38,9&times;</code> ở <code>v2</code>, làm lộ đẩy khoá LRU, rồi đưa đẩy khoá về <code>0</code> ở <code>v5</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 4 · 9.4 &amp; Mốc 9</span><span class="lz-t">Mô hình mở nguội/ấm &amp; cổng CI</span><span class="lz-d">Đo mô hình mở <code>380 req/s</code> nguội vs ấm, chứng minh PG có index thắng Redis ở tra cứu độc nhất, vượt <code>4/4</code> test CI <code>node:test</code> &amp; <code>8/8</code> cổng SLO, xuất <code>m9-perf-report.json</code> và gắn thẻ <code>milestone-9</code>.</span></div>
</div>

<h3>2. Yêu cầu bắt buộc</h3>
<p>Tự làm đủ <strong>năm yêu cầu đánh số</strong> trên máy bạn trước khi mở phần lời giải tham khảo:</p>
<ol>
  <li><strong>Chạy kiểm toán khởi đầu và ghi lại đủ 5 dấu hiệu hỏng của Chương 9 (9.1–9.4):</strong> Chạy <code>node chay/perf-9-5-lab/01-chapter9-cache-audit-starter.mjs</code> và giải thích vì sao PR <em>&ldquo;cache tất cả&rdquo;</em> của đồng đội cực kỳ nguy hiểm. Ghi nhận đủ 5 bằng chứng đo thật: (1) Lan nhận nhầm email và token của Tuấn (<code>cf-cache-status=HIT</code>) kèm lỗi thiếu <code>Vary: Accept-Encoding</code> làm hỏng JSON (<code>JSON.parse OK=false</code>); (2) lệnh <code>curl -sI</code> thật qua 3 chặng Origin &rarr; nginx &rarr; Edge bắt quả tang <code>nginx</code> nuốt <code>public, max-age=604800, immutable</code> thành <code>no-store</code> kèm <code>Set-Cookie</code> lạc (<code>cf-cache-status: BYPASS</code>), còn <code>?fbclid=zalo001</code> và <code>zalo002</code> đều <code>MISS</code>; (3) 48 client đồng thời trên 3 container bắn ra <code>96</code> câu SQL và <code>PoolQ = 91</code> (<code>p99 = 111,7 ms</code>); (4) tỉ lệ trúng tổng Redis báo <code>73,5%</code> trong khi <code>/api/v9/logs/lookup</code> là <code>0,0%</code> và gây <code>923</code> lượt đẩy khoá LRU trong trần <code>2 MB</code>; và (5) cache ấm (<code>p95 = 0,50 ms</code>) che khuất <code>Seq Scan</code> đọc <code>3.273</code> trang trong <code>pg_stat_statements</code> khiến độ trễ vọt lên <code>56,0 ms</code> ngay khi <code>FLUSHDB</code>.</li>
  <li><strong>Sửa tách Vỏ/Lớp biên, sửa <code>nginx</code> nuốt header, lọc Cache Key &amp; kiểm chứng bằng <code>curl -sI</code> thật + Tiered Cache 8 POP (9.1 &amp; 9.3):</strong> Tách <code>/api/v9/workspace/bundle</code> thành Vỏ công khai (<code>/api/v9/catalog/labs</code> có <code>s-maxage=60, stale-while-revalidate=30</code> và <code>Vary: Accept-Encoding</code>) + Lớp cá nhân (<code>/api/v9/me/summary</code> có <code>private, no-store</code>, <code>cf-cache-status: BYPASS</code>). Sửa <code>nginx</code> giữ nguyên <code>Cache-Control</code> và bỏ <code>Set-Cookie</code> trên <code>/assets/*</code>, cấu hình Edge bỏ <code>fbclid</code>/<code>utm_*</code>, kiểm bằng <code>curl -sI</code> thật thấy chuyển <code>MISS &rarr; HIT</code>, và đo Flat CDN 8 POP vs Tiered Cache (giảm lượt đập gốc <code>8,0&times;</code>: <code>120 &rarr; 15</code>).</li>
  <li><strong>Triệt giẫm đạp Redis 3 container &amp; lỗi đua ghi đè dữ liệu cũ, rồi đi bậc thang Luật vàng <code>v0 &rarr; v5</code> (9.2):</strong> Dựng khoá đơn luồng 2 lớp (<code>Map</code> trong mỗi container + khoá Redis <code>SET NX PX</code> + Lua mở khoá kiểm token) kèm nhiễu TTL (<code>+0..40%</code>) và <code>LUA_VERSIONED_SET</code> chặn luồng đọc chậm (<code>accepted=0</code>). Chạy từng bậc cô lập <code>v0 &rarr; v5</code> và giải thích vì sao băng thông gốc giảm <code>38,9&times;</code> ở <code>v2</code> lại kéo <code>evict</code> nhảy từ <code>0 &rarr; 192</code> trước khi về <code>0</code> ở <code>v5</code>.</li>
  <li><strong>Chạy phép đo mô hình mở nguội vs ấm, lột mặt nạ SQL chậm và chứng minh khi nào KHÔNG nên cache (9.4):</strong> Dưới tải mô hình mở <code>380 req/s</code> phân phối Zipf (<code>pool = 3</code>), chứng minh vì sao <code>NoIdx + Warm(lie)</code> nhìn xanh <code>p95 = 2,3 ms</code> nhưng ẩn <code>pg_mean = 9,94 ms</code> nổ tung khi nguội, rồi thêm chỉ mục ghép <code>idx_lab_slots_room_date_status</code> để <code>Idx + NoCache</code> vẫn đứng vững ở <code>p95 = 3,0 ms</code> và <code>PoolQ = 0</code> (nhanh hơn <code>409&times;</code> so với <code>1.227,2 ms</code> ban đầu). Tiếp theo, đo 600 mã tra cứu độc nhất <code>/api/v9/logs/lookup</code> để chứng minh gọi thẳng PostgreSQL có index nhanh hơn Redis 2 MB LRU ở mọi phân vị và hạ <code>evicted_keys</code> từ <code>977 &rarr; 0</code>.</li>
  <li><strong>Khoá bộ test CI <code>node:test</code> chặn rò rỉ cache &amp; vượt đủ 8 cổng SLO (Mốc dự án 9):</strong> Chạy <code>04-cache-security-header.test.mjs</code> (xác nhận <code>4/4 pass</code>, và kiểm thử <code>BREAK_CACHE_GUARD=1</code> làm đỏ cả <code>4/4</code>), vượt đủ <code>8/8 PASS</code> trong <code>03-chapter9-cold-warm-gate-solution.mjs</code>, sinh tệp <code>m9-perf-report.json</code>, nộp Ma trận Cache + báo cáo nguội/ấm + <code>perf-log.md</code> và gắn thẻ <code>milestone-9</code>.</li>
</ol>

<div class="callout danger"><p><strong>Ranh giới pháp lý &amp; an toàn (bắt buộc):</strong> Mọi kịch bản trong bài lab này chỉ chạy lên cụm PostgreSQL 14, Redis 8 và máy chủ HTTP Node tạm trên <code>127.0.0.1</code> (dải cổng <code>19725–19745</code> thuộc dải riêng <code>19700–19749</code> của khoá), có hẹn giờ tự thoát 20 giây và luôn tắt máy chủ + xoá thư mục tạm trong khối <code>finally</code>. Tuyệt đối không chạy <code>FLUSHDB</code>, <code>FLUSHALL</code>, Cloudflare <em>Purge Everything</em> hay máy phát tải lên hệ thống production hoặc máy chủ của người khác khi chưa có văn bản đồng ý (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Bài 0.2</a>).</p></div>

<h3>3. Mã khởi đầu (chạy thật — PostgreSQL 14 &amp; Redis 8 qua <code>cong-cu/</code>)</h3>
<p>Trước khi chạy trên máy mình, bạn cần tạo sẵn <code>cong-cu/pg-tam.mjs</code> và <code>cong-cu/redis-tam.mjs</code> như hướng dẫn ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Bài 0.3</a>. Tệp khởi đầu <code>chay/perf-9-5-lab/01-chapter9-cache-audit-starter.mjs</code> tự bật PostgreSQL 14 tạm (<code>180.000</code> dòng <code>lab_slots</code> + <code>60.000</code> dòng <code>lab_audit_logs</code> + <code>pg_stat_statements</code>), Redis 8 (<code>--maxmemory 2mb --maxmemory-policy allkeys-lru</code>), và chuỗi 3 chặng lỗi <code>v0</code> (<code>Origin :19733 &rarr; nginx :19734 &rarr; Edge :19735</code>), rồi chạy đủ 5 bài kiểm toán kèm lệnh <code>curl -sI</code> thật:</p>

<pre><code class="language-javascript">// chay/perf-9-5-lab/01-chapter9-cache-audit-starter.mjs (trích đoạn lõi — bản đầy đủ trong chay/perf-9-5-lab/)
// Cần cong-cu/pg-tam.mjs và cong-cu/redis-tam.mjs đã dựng ở Bài 0.3 (perf-0-3-cai-lab)
pg = await batPgTam(PG_PORT, {
  conf: [
    'shared_preload_libraries=pg_stat_statements',
    'pg_stat_statements.track=all',
    'max_parallel_workers_per_gather=0',
  ],
});
seedLabFlowV9(pg); // 200 phòng, 180.000 dòng lab_slots, 60.000 dòng lab_audit_logs

rSrv = await batRedisTam(REDIS_PORT, ['--maxmemory', '2mb', '--maxmemory-policy', 'allkeys-lru']);
redis = new Redis({ host: '127.0.0.1', port: REDIS_PORT, maxRetriesPerRequest: 1 });

// Bật cụm v0 ĐANG LỖI: cả 5 lỗi Chương 9 cùng bật
stack = await startLabFlowV9Stack({
  pgPort: PG_PORT, redis, originPort: ORIGIN_PORT, nginxPort: NGINX_PORT, edgePort: EDGE_PORT,
  poolMax: 5,
  fixEdgeSplitAndVary: false, fixNginxAndCacheRules: false,
  fixRedisStampede: false, cacheLookupInRedis: true, enableRedisForAvail: true,
});
// Kiểm toán: (1) Rò rỉ PII Tuấn/Lan + lỗi Vary, (2) curl -sI bất đồng bộ qua Origin/nginx/Edge + ?fbclid=,
// (3) Giẫm đạp 48 client trên 3 container, (4) Tỉ lệ trúng tổng vs đẩy khoá LRU, (5) Cache ấm vs FLUSHDB nguội</code></pre>

<p>Chạy kiểm toán khởi đầu trên máy bạn:</p>
<pre><code class="language-bash">node chay/perf-9-5-lab/01-chapter9-cache-audit-starter.mjs</code></pre>

<p>Output thật đo trên máy soạn (macOS arm64, Node <code>v26.8.1</code>, PostgreSQL <code>14.19</code>, Redis <code>8.2.2</code>, một lần chạy — máy bạn sẽ khác):</p>
<div class="out">=== Lab 9.5 Starter — LabFlow v9.0 Cache &amp; CDN Audit (127.0.0.1:19735, PG 14.19, Redis 8.2.2) ===
Env: darwin arm64 | Node v26.8.1 | Mode: v0 (ALL 5 CHAPTER 9 DEFECTS ACTIVE)
Teammate PR: "Cache everything with public max-age=300 + Redis 5m TTL + Cloudflare Cache Everything!"
--- [Defect 1 - 9.1] Edge PII Leak &amp; Missing Vary: Accept-Encoding ---
  Tuan req  : cf-cache-status=MISS | email=tuan.se1802@sv.example
  Lan req   : cf-cache-status=HIT | received_email=tuan.se1802@sv.example | received_token=tok_tuan_9f8a1c (PII LEAK!)
  Vary bug  : gzip primed -&gt; identity client got cf=HIT encoding=gzip | JSON.parse OK=false (CORRUPT!)
--- [Defect 2 - 9.3] Real curl -sI 3-Hop Audit (Origin -&gt; nginx -&gt; Edge) ---
  Origin : HTTP/1.1 200 OK | Cache-Control: public, max-age=604800, immutable | ETag: "3863c12f186f228a" | Set-Cookie: lf_theme=dark; Path=/
  nginx  : HTTP/1.1 200 OK | cache-control: no-store | etag: "3863c12f186f228a" | set-cookie: lf_theme=dark; Path=/ | x-proxy: nginx-labflow
  Edge#1 : HTTP/1.1 200 OK | cache-control: no-store | etag: "3863c12f186f228a" | set-cookie: lf_theme=dark; Path=/ | x-proxy: nginx-labflow | cf-cache-status: BYPASS
  Edge#2 : HTTP/1.1 200 OK | cache-control: no-store | etag: "3863c12f186f228a" | set-cookie: lf_theme=dark; Path=/ | x-proxy: nginx-labflow | cf-cache-status: BYPASS
  fbclid1: cf-cache-status: MISS | fbclid2: cf-cache-status: MISS (CACHE KEY FRAGMENTED!)
--- [Defect 3 - 9.2] Multi-Container Cache Stampede (48 concurrent clients, 3 API instances, pool=5) ---
  Naive v0  : reqs=48 | Redis_MISS=48 | PG_queries=96 | PoolQ=91 (maxWait=43) | p50=108.8ms p95=111.7ms p99=111.7ms
--- [Defect 4 - 9.4] Global Hit Ratio Trap &amp; High-Cardinality LRU Eviction ---
  Global Redis : hit_ratio=73.5% (hits=5000 misses=1801) | evicted_keys=923 | used_memory=2.00M (2MB cap!)
  config ep    : hit_ratio=100.0% (5000/5001) | p95=0.42ms
  lookup ep    : hit_ratio=0.0% (0/1800) | tail_p95=0.31ms (POLLUTES REDIS LRU!)
--- [Defect 5 - 9.4] Warm Cache Masking Unindexed Seq Scan (Exposed on Cold Flush) ---
  Warm (100% HIT)  : p50=0.33ms p95=0.50ms (looks green — hides SQL bug!)
  pg_stat_stmts    : 10 calls | mean=8.85ms | blks/call=3273
  EXPLAIN BUFFERS  : Buffers: shared hit=3273 | -&gt;  Seq Scan on lab_slots  (cost=0.00..6423.00 rows=39 width=4) (actual time=11.656..11.656 rows=0 loops=1) | Buffers: shared hit=3273 | Buffers: shared hit=89 | Execution Time: 11.691 ms
  Cold FLUSHDB x24 : p50=50.7ms p95=56.0ms | PoolQ=39 (BOMB DETONATES!)</div>

<p><strong>Đọc hiện trường sự cố:</strong> Từng dòng output trên tái hiện đúng năm kiểu sự cố ngoài đời của Chương 9. Ở Lỗi 1, Lan gửi cookie phiên của chính mình (<code>lf_sid=sid_lan</code>) nhưng nhận ngay email (<code>tuan.se1802@sv.example</code>) và token (<code>tok_tuan_9f8a1c</code>) của Tuấn với nhãn <code>cf-cache-status=HIT</code>; trong khi client không giải nén gzip lại nhận byte gzip từ cache và hỏng <code>JSON.parse</code>. Ở Lỗi 2, lệnh <code>curl -sI</code> thật bắt quả tang <code>nginx</code> biến <code>public, max-age=604800, immutable</code> thành <code>cache-control: no-store</code> kèm <code>Set-Cookie: lf_theme=dark</code> khiến Edge luôn <code>BYPASS</code> — còn <code>?fbclid=zalo001</code> và <code>zalo002</code> đều <code>MISS</code>. Ở Lỗi 3, mỗi lượt trượt cache của <code>/api/v9/rooms/availability</code> chạy <strong>2 câu SQL tuần tự</strong> (truy vấn <code>lab_slots</code> rồi <code>lab_rooms</code>), nên 48 lượt gọi đồng thời vào một khoá phòng nguội bắn ra <code>48 &times; 2 = 96</code> câu SQL vào PostgreSQL và xếp hàng chờ pool <code>96 &minus; 5 = 91</code> lần với pool 5 kết nối (<code>p99 = 111,7 ms</code>). Ở Lỗi 4, Redis báo tỉ lệ trúng tổng đẹp mắt <code>73,5%</code> nhưng che giấu <code>lookup</code> trượt sạch <code>0,0%</code> và đuổi <code>923</code> khoá khỏi giới hạn <code>2 MB</code>. Cuối cùng ở Lỗi 5, cache ấm vẽ ra con số xanh rì <code>p95 = 0,50 ms</code> đè lên câu <code>Seq Scan</code> đọc <code>3.273</code> trang (<code>11,691 ms</code>), để rồi tăng vọt <code>112&times;</code> lên <code>56,0 ms</code> ngay khi Redis bị xoá nguội.</p>

<h3>4. Gợi ý theo 3 bậc (mở từng bậc một)</h3>
<p>Tự lên thứ tự sửa và luật cache trước. Chỉ mở Bậc 1 để lấy hướng đi, Bậc 2 để xem cấu trúc mã, và Bậc 3 khi gặp vướng mắc kỹ thuật cụ thể.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Bậc 1 · Hướng nghĩ</span><span class="lz-v">Luôn sửa an toàn dữ liệu <em>trước</em> khi tối ưu RPS, và sửa truy vấn SQL chậm <em>trước</em> khi tin con số cache: (1) tách trang trộn thành Vỏ công khai (<code>s-maxage=60, stale-while-revalidate=30</code>, <code>Vary: Accept-Encoding</code>) + Lớp cá nhân (<code>private, no-store</code>, Edge <code>BYPASS</code>); (2) sửa <code>nginx</code> giữ nguyên <code>Cache-Control</code> + gỡ <code>Set-Cookie</code> lạc trên <code>/assets/*</code>, và lọc <code>fbclid</code>/<code>utm_*</code> khỏi Edge Cache Key; (3) chặn giẫm đạp đa container bằng khoá đơn luồng 2 lớp (<code>Map</code> cục bộ + Redis <code>SET NX PX</code> + Lua mở khoá), nhiễu TTL và Lua chặn ghi đè cũ; (4) thêm chỉ mục ghép PostgreSQL <code>(room_id, slot_date, status)</code> để sống sót khi khởi động nguội; (5) gỡ Redis khỏi <code>/api/v9/logs/lookup</code> độ phân tán cao.</span></div>
  <div class="lz-layer"><span class="lz-k">Bậc 2 · Cấu trúc</span><span class="lz-v">Chia kiểm chứng thành 2 script lời giải + 1 tệp test CI độc lập dùng chung <code>labflow-v9-stack.mjs</code>: (A) <code>02-chapter9-golden-ladder-solution.mjs</code> (cổng <code>19736–19740</code>) chạy <code>curl -sI</code> bất đồng bộ kiểm trước/sau, đo 8 POP Flat CDN vs Tiered Cache, chứng minh singleflight 3 container + <code>LUA_VERSIONED_SET</code>, và chạy bậc thang cô lập <code>v0 &rarr; v5</code>; (B) <code>03-chapter9-cold-warm-gate-solution.mjs</code> (cổng <code>19741–19745</code>) chạy tải mô hình mở <code>380 req/s</code> Zipf qua 6 kịch bản nguội/ấm/index, đối chiếu Redis 2 MB LRU vs PostgreSQL có index trên 600 mã tra cứu độc nhất, gọi <code>04-cache-security-header.test.mjs</code> bằng <code>execFile</code> bất đồng bộ, và xuất <code>m9-perf-report.json</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Bậc 3 · Gần lời giải</span><span class="lz-v">Bốn chi tiết dễ dính bẫy khi tự cài: (1) tuyệt đối không gọi đồng bộ <code>execFileSync(&#39;curl&#39;, ...)</code> trong cùng tiến trình Node đang chạy HTTP server — nó chặn đứng Event Loop làm <code>curl</code> quá giờ (mã thoát 28); luôn dùng <code>promisify(execFile)</code> bất đồng bộ; (2) khi gọi <code>node --test</code> từ script <code>03</code>, truyền <code>--test-reporter=tap</code> (hoặc khớp cả <code>#</code> và <code>ℹ</code>) vì Node 22–26 mặc định in định dạng spec, đồng thời bọc <code>execFileAsync</code> trong <code>try/catch</code> (<code>err.stdout || &#39;&#39;</code>) để khi có test hỏng vẫn in <code>[FAIL]</code> trong bảng 8 cổng SLO; (3) khi mở khoá Redis trong singleflight, luôn dùng kịch bản Lua kiểm tra <code>GET KEYS[1] == ARGV[1]</code> để container chậm không xoá nhầm khoá của container khác; (4) trong bài đo mô hình mở, giữ <code>poolMax = 3</code> ở nhịp <code>380 req/s</code> để Định luật Little (<code>380 &times; 0,01201 s = 4,56 &gt; 3</code>) bộc lộ rõ sự bão hoà khi thiếu chỉ mục.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Thấy RPS nhảy gấp đôi (<code>2,07&times;</code>) ở bậc <code>v2</code> mà không nhận ra mình vừa kích hoạt đẩy khoá LRU trong Redis (<code>0 &rarr; 192</code>)!</strong> Hãy nhìn kỹ Chặng D của Phần 1 bên dưới: khi <code>v2-nginx+rules</code> đẩy tải tệp tĩnh và danh mục ra biên, băng thông VPS giảm <code>38,9&times;</code> (<code>90,99 &rarr; 2,34 MB</code>) và RPS tăng vọt (<code>2.595 &rarr; 5.370</code>). Nhưng chính vì các worker mô hình đóng quay vòng nhanh gấp đôi, 20% lưu lượng gọi <code>/api/v9/logs/lookup</code> bơm khoá độc nhất vào trần <code>2 MB</code> của Redis nhanh gấp đôi — khiến <code>evict</code> vọt từ <code>0 &rarr; 192</code> (rồi <code>299</code> ở <code>v3</code>)! Luôn theo dõi <code>evicted_keys</code> và tỉ lệ trúng từng endpoint sau mỗi bước, đừng chỉ nhìn RPS tổng.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Nhìn thấy <code>p95 = 2,3 ms</code> xanh mượt dưới lớp cache ấm <code>98,2%</code> rồi tưởng PostgreSQL đã khoẻ!</strong> Ở Chặng 1 của Phần 2 bên dưới, kịch bản <code>2. NoIdx + Warm(lie)</code> đạt <code>98,2%</code> trúng Redis và cho <code>p50 = 1,0 ms / p95 = 2,3 ms</code> cực đẹp — nhưng <code>pg_stat_statements</code> âm thầm ghi <code>pg_mean = 9,94 ms</code> ở <code>1,8%</code> lượt trượt. Ngay giây phút Redis khởi động nguội (<code>3. NoIdx + ColdFlush</code>) hoặc tắt hẳn (<code>1. NoIdx + NoCache</code>), độ trễ nổ tung lên <code>p95 = 16,4 ms</code> (<code>PoolQ = 28</code>) và <code>1.227,2 ms</code> (<code>PoolQ = 757</code>)! Luôn kiểm tra thời gian trung bình mỗi lượt trượt trong <code>pg_stat_statements</code> VÀ chạy <strong>bài test sống còn khi cache nguội / tắt cache</strong> trước khi triển khai bất kỳ lớp cache nào.</p></div>

<h3>5. Bảng chấm điểm (Tổng: 10 điểm)</h3>
<p>Tự chấm trung thực bài làm của bạn theo 5 tiêu chí trước khi gắn thẻ Mốc dự án 9:</p>
<table>
  <thead>
    <tr><th>Tiêu chí</th><th>Chuẩn đạt điểm tối đa</th><th>Điểm</th></tr>
  </thead>
  <tbody>
    <tr><td>1. Kiểm toán khởi đầu &amp; chứng minh 3 chặng bằng <code>curl -sI</code> (9.1 &amp; 9.3)</td><td>Chạy <code>01-chapter9-cache-audit-starter.mjs</code>, chụp đủ 5 lỗi (rò rỉ PII Tuấn/Lan, lỗi thiếu <code>Vary</code> làm <code>JSON.parse OK=false</code>, <code>nginx</code> nuốt <code>Cache-Control</code> + dính <code>Set-Cookie</code> qua <code>curl -sI</code> thật, vỡ Cache Key vì <code>?fbclid=</code>, tỉ lệ trúng tổng <code>73,5%</code> che <code>0,0%</code> lookup + <code>923</code> lượt đẩy khoá LRU, và cache ấm che <code>Seq Scan</code> <code>3.273</code> trang).</td><td>2,0</td></tr>
    <tr><td>2. Tách biên, sửa header &amp; đo Tiered Cache 8 POP (9.1 &amp; 9.3)</td><td>Chứng minh <code>0</code> rò rỉ PII trên <code>/api/v9/me/summary</code> (<code>private, no-store</code>, <code>BYPASS</code>), cô lập gzip/identity bằng <code>Vary: Accept-Encoding</code>, lệnh <code>curl -sI</code> thật chuyển <code>MISS &rarr; HIT</code> trên <code>/assets/*</code> &amp; <code>?fbclid=</code>, và Tiered Cache 8 POP giảm lượt đập gốc <code>8,0&times;</code> (<code>120 &rarr; 15</code>, offload <code>66,7% &rarr; 95,8%</code>).</td><td>2,0</td></tr>
    <tr><td>3. Singleflight 3 container, Lua chặn cũ &amp; Bậc thang <code>v0 &rarr; v5</code> (9.2)</td><td>Hạ giẫm đạp 48 client từ <code>96 &rarr; 2</code> câu SQL (<code>PoolQ 91 &rarr; 0</code>, <code>p99 110,0 &rarr; 28,6 ms</code>), chứng minh <code>LUA_VERSIONED_SET</code> chặn luồng đọc cũ <code>v1</code> (<code>accepted=0</code>), và giải thích rõ từng bậc cô lập <code>v0 &rarr; v5</code> (kể cả vì sao <code>v2</code> lộ đẩy khoá LRU rồi <code>v5</code> xoá sạch).</td><td>2,0</td></tr>
    <tr><td>4. Đo mô hình mở nguội vs ấm &amp; Quy tắc KHÔNG cache (9.4)</td><td>Chạy bộ test mô hình mở <code>380 req/s</code> Zipf chứng minh chỉ mục ghép giảm <code>NoCache p95</code> <code>409&times;</code> (<code>1.227,2 &rarr; 3,0 ms</code>, <code>PoolQ 757 &rarr; 0</code>, <code>EXPLAIN</code> <code>3.273 &rarr; 2</code> trang) và chứng minh PostgreSQL có index thắng Redis 2 MB LRU trên mã tra cứu độc nhất (<code>p95 0,37 &lt; 0,65 ms</code>, <code>evicted_keys 977 &rarr; 0</code>).</td><td>2,0</td></tr>
    <tr><td>5. Bộ test CI <code>node:test</code>, 8 cổng SLO &amp; Đầu ra Mốc dự án 9</td><td>Vượt <code>4/4</code> test trong <code>04-cache-security-header.test.mjs</code> (và kiểm <code>BREAK_CACHE_GUARD=1</code> làm hỏng <code>4/4</code>), vượt <code>8/8 PASS</code> ở <code>03</code> sinh <code>m9-perf-report.json</code>, commit Ma trận Cache + báo cáo nguội/ấm + <code>perf-log.md</code> và gắn thẻ <code>milestone-9</code>.</td><td>2,0</td></tr>
  </tbody>
</table>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Đối chiếu bài làm của bạn với bộ lời giải gồm 2 phần chạy thật và tệp test CI độc lập trong <code>chay/perf-9-5-lab/</code>.</p>

<h4>Phần 1 — Sửa biên kiểm bằng <code>curl -sI</code>, Tiered Cache 8 POP, Singleflight 3 container + Lua chặn cũ &amp; Bậc thang <code>v0 &rarr; v5</code></h4>
<p>Các đoạn mã cốt lõi nằm trong <code>chay/perf-9-5-lab/labflow-v9-stack.mjs</code> và <code>02-chapter9-golden-ladder-solution.mjs</code>:</p>
<pre><code class="language-javascript">// chay/perf-9-5-lab/labflow-v9-stack.mjs (trích đoạn lõi — Singleflight 2 lớp + Lua chặn dữ liệu cũ + Edge Cache Key)
// 1. Mở khoá Lua nguyên tử (không xoá nhầm khoá của container khác) &amp; kiểm phiên bản (chặn luồng đọc cũ ghi đè)
export const LUA_RELEASE_LOCK = &#96;
if redis.call("GET", KEYS[1]) == ARGV[1] then return redis.call("DEL", KEYS[1]) else return 0 end&#96;;

export const LUA_VERSIONED_SET = &#96;
local cur = redis.call("GET", KEYS[1])
if cur then
  local curVer = tonumber(string.match(cur, '"version":(%d+)')) or 0
  if curVer &gt;= tonumber(ARGV[1]) then return 0 end
end
redis.call("SET", KEYS[1], ARGV[2], "PX", tonumber(ARGV[3]))
return 1&#96;;

// 2. Chuẩn hoá Edge Cache Key: lọc tham số marketing + tôn trọng Vary: Accept-Encoding
function buildEdgeCacheKey(req) {
  const u = new URL(req.url, &#96;http://127.0.0.1:&#36;{edgePort}&#96;);
  if (fixNginxAndCacheRules) {
    for (const p of ['fbclid', 'gclid', 'utm_source', 'utm_medium', 'utm_campaign']) u.searchParams.delete(p);
    u.searchParams.sort();
  }
  let key = &#96;&#36;{u.pathname}&#36;{u.search}&#96;;
  if (fixEdgeSplitAndVary) {
    const ae = String(req.headers['accept-encoding'] || '').includes('gzip') ? 'gzip' : 'identity';
    key += &#96;|enc=&#36;{ae}&#96;;
  }
  return key;
}</code></pre>

<pre><code class="language-bash">node chay/perf-9-5-lab/02-chapter9-golden-ladder-solution.mjs</code></pre>

<p>Output thật đo trên máy soạn (macOS arm64, Node <code>v26.8.1</code>, PostgreSQL <code>14.19</code>, Redis <code>8.2.2</code>, một lần chạy — máy bạn sẽ khác):</p>
<div class="out">=== Lab 9.5 Solution Part 1 — Golden Rule Staircase v0 -&gt; v5, curl -sI, Tiered Cache &amp; Singleflight ===
Env: darwin arm64 | Node v26.8.1 | PG 14.19 | Redis 8.2.2
--- Stage A: Real curl -sI Audit + Zero PII Leak + Vary &amp; SWR Verification (v2) ---
  asset Edge#1 : cache-control: public, max-age=604800, immutable | cf-cache-status: MISS | none | none
  asset Edge#2 : cache-control: public, max-age=604800, immutable | cf-cache-status: HIT | none | none
  fbclid1 Edge : cache-control: public, max-age=15, s-maxage=60, stale-while-revalidate=30 | cf-cache-status: MISS | none | vary: Accept-Encoding
  fbclid2 Edge : cache-control: public, max-age=15, s-maxage=60, stale-while-revalidate=30 | cf-cache-status: HIT | none | vary: Accept-Encoding
  /me Tuan/Lan : cf=BYPASS/BYPASS | cc="private, no-store" | emails=tuan.se1802@sv.example vs lan.se1809@sv.example (0 LEAKS)
  Vary check   : gzip_len=1360B (OK=true) | identity_len=27743B (OK=true) | Vary=Accept-Encoding
--- Stage B: 8-POP Multi-Edge Hit Ratio — Flat CDN vs Tiered Cache (simulated origin=10ms, shield=2ms) ---
  Flat CDN (8 POPs)  : reqs=360 | Edge_HIT=240 | Upper_HIT=0 | Origin_HIT=120 | Offload=66.7% | p95=10.4ms p99=10.4ms
  Tiered (+1 Shield) : reqs=360 | Edge_HIT=240 | Upper_HIT=105 | Origin_HIT=15 (8.0x fewer!) | Offload=95.8% | p95=2.4ms p99=12.4ms
--- Stage C: 3-Container Stampede (48 clients, pool=5) &amp; Lua Version-Guard ---
  Naive v0        : PG_sql=96 | PoolQ=91 | coalesced=0 | lockWaits=0 | p50=106.0ms p95=109.9ms p99=110.0ms
  2-Layer SF+Lock : PG_sql=2 | PoolQ=0 | coalesced=45 | lockWaits=2 | p50=27.9ms p95=28.5ms p99=28.6ms
  Lua Guard       : writer_v2 accepted=1 | stale_reader_v1 accepted=0 | cached_version=2 seatsFree=11 (STALE BLOCKED!)
--- Stage D: Strict Golden Rule Staircase v0 -&gt; v5 (16 closed-model workers, 1.0s/stage) ---
  v0-buggy        | RPS= 2777.6 | ALL_p95= 12.1ms | asset=12.4ms | avail= 17.3ms | lkp= 5.4ms | Egress=90.99MB | leaks=287 | evict=0
  v1-split+vary   | RPS= 2595.2 | ALL_p95= 11.3ms | asset=11.5ms | avail= 20.8ms | lkp= 3.6ms | Egress=84.34MB | leaks=0 | evict=0
  v2-nginx+rules  | RPS= 5369.6 | ALL_p95=  3.8ms | asset= 2.0ms | avail= 21.2ms | lkp= 4.0ms | Egress= 2.34MB | leaks=0 | evict=192
  v3-singleflight | RPS= 5674.3 | ALL_p95=  3.7ms | asset= 1.7ms | avail=  7.0ms | lkp= 3.3ms | Egress= 2.46MB | leaks=0 | evict=299
  v4-pg-index     | RPS= 5413.6 | ALL_p95=  4.3ms | asset= 1.8ms | avail=  5.7ms | lkp= 4.5ms | Egress= 2.38MB | leaks=0 | evict=238
  v5-no-lkp-cache | RPS= 6105.9 | ALL_p95=  3.7ms | asset= 2.0ms | avail=  5.0ms | lkp= 3.1ms | Egress= 2.56MB | leaks=0 | evict=0</div>

<p><strong>Đọc bậc thang Phần 1:</strong> Số đo thật cực kỳ trung thực: (1) <code>v1-split+vary</code> xoá sạch <strong><code>287</code> lượt rò rỉ PII</strong> giữa các sinh viên (<code>leaks = 0</code>) dù RPS nhích nhẹ xuống (<code>2.777,6 &rarr; 2.595,2</code>) vì <code>/api/v9/me/summary</code> nay đi thẳng không cache; (2) <code>v2-nginx+rules</code> đẩy RPS tăng hơn gấp đôi lên <code>5.369,6</code>, hạ <code>ALL_p95</code> <code>3,0&times;</code> (<code>11,3 &rarr; 3,8 ms</code>), và cắt băng thông đi ra từ máy gốc <strong><code>38,9&times;</code></strong> (<code>90,99 &rarr; 2,34 MB</code>), đồng thời làm lộ tình trạng đẩy khoá LRU trong Redis (<code>evict = 192</code>); (3) <code>v3-singleflight</code> hạ <code>avail_p95</code> <code>3,0&times;</code> (<code>21,2 &rarr; 7,0 ms</code>) và dập cơn giẫm đạp 48 client từ <code>96 &rarr; 2</code> câu SQL (giảm <code>48&times;</code>, <code>PoolQ = 0</code>): do mỗi lượt trượt chạy 2 câu SQL tuần tự (<code>lab_slots</code> + <code>lab_rooms</code>), chỉ duy nhất <code>1</code> lượt đại diện xuống PostgreSQL chạy <code>2</code> câu SQL, trong khi <code>2</code> đại diện ở hai container còn lại chờ khoá Redis (<code>lockWaits = 2</code>) và <code>45</code> lượt trùng được gom bằng <code>Map</code> cục bộ (<code>1 + 2 + 45 = 48</code>); (4) <code>v4-pg-index</code> rút thêm độ trễ lượt trượt nguội của <code>avail</code> (<code>7,0 &rarr; 5,7 ms</code>); và (5) <code>v5-no-lkp-cache</code> <em>gỡ bỏ</em> Redis khỏi endpoint <code>lookup</code>, đẩy RPS chạm đỉnh <strong><code>6.105,9</code></strong> (<strong><code>2,2&times;</code></strong> so với <code>v0</code>), hạ <code>ALL_p95</code> <code>3,3&times;</code> (<code>12,1 &rarr; 3,7 ms</code>), và đưa số khoá bị đẩy LRU từ <code>238 &rarr; 0</code>! Chú ý thêm Chặng B: Tiered Cache giảm lượt đập về máy gốc <code>8,0&times;</code> (<code>120 &rarr; 15</code>) và hạ <code>p95</code> từ <code>10,4 &rarr; 2,4 ms</code>, đồng thời thể hiện trung thực cái giá <code>+2 ms</code> ở <code>p99</code> khi trượt hoàn toàn (<code>12,4 ms</code>) do thêm một chặng qua tầng chắn Shield.</p>

<h4>Phần 2 — Bộ đo mô hình mở nguội vs ấm, PG trực tiếp vs Redis LRU, Bộ test CI &amp; Cổng 8 tiêu chí SLO</h4>
<p>Chạy tiếp <code>03-chapter9-cold-warm-gate-solution.mjs</code> để đo sống còn nguội vs ấm bằng <strong>mô hình mở</strong> (nhịp cố định <code>380 req/s</code>, không dính coordinated omission), chứng minh khi nào không nên cache, tự động chạy bộ test CI <code>node:test</code> và chấm đủ 8 cổng SLO:</p>
<pre><code class="language-bash">node chay/perf-9-5-lab/03-chapter9-cold-warm-gate-solution.mjs</code></pre>

<p>Output thật đo trên máy soạn (macOS arm64, Node <code>v26.8.1</code>, PostgreSQL <code>14.19</code>, Redis <code>8.2.2</code>, một lần chạy — máy bạn sẽ khác):</p>
<div class="out">=== Lab 9.5 Solution Part 2 — Open-Model Cold vs Warm, No-Cache Rule, CI Guard &amp; 8-Check SLO Gate ===
Env: darwin arm64 | Node v26.8.1 | PG 14.19 | Redis 8.2.2
--- Stage 1: Open-Model Load Test (380 req/s x 1.0s = 380 reqs, Zipf 90% top-20, pool=3) ---
  1. NoIdx + NoCache   | Hit=  0.0% | PG_sql=760 | PoolQ=757 | pg_mean=12.01ms | p50=978.0ms p95=1227.2ms p99=1254.2ms
  2. NoIdx + Warm(lie) | Hit= 98.2% | PG_sql= 14 | PoolQ= 0 | pg_mean= 9.94ms | p50=  1.0ms p95=  2.3ms p99= 12.2ms
  3. NoIdx + ColdFlush | Hit= 85.8% | PG_sql=108 | PoolQ=28 | pg_mean= 9.97ms | p50=  1.1ms p95= 16.4ms p99= 33.9ms
  4. Idx   + NoCache   | Hit=  0.0% | PG_sql=760 | PoolQ= 0 | pg_mean= 0.05ms | p50=  1.4ms p95=  3.0ms p99=  5.0ms
  5. Idx   + Prewarm   | Hit= 91.1% | PG_sql= 68 | PoolQ= 0 | pg_mean= 0.05ms | p50=  1.0ms p95=  2.4ms p99=  5.0ms
  6. Idx   + WarmOK    | Hit= 98.2% | PG_sql= 14 | PoolQ= 0 | pg_mean= 0.07ms | p50=  0.9ms p95=  1.6ms p99=  2.4ms
  EXPLAIN w/ Index     : Buffers: shared hit=2 | -&gt;  Bitmap Heap Scan on lab_slots  (cost=4.79..148.70 rows=39 width=4) (actual time=0.006..0.006 rows=0 loops=1) | Buffers: shared hit=2 | -&gt;  Bitmap Index Scan on idx_lab_slots_room_date_status  (cost=0.00..4.78 rows=39 width=0) (actual time=0.005..0.005 rows=0 loops=1) | Buffers: shared hit=2 | Buffers: shared hit=127 | Execution Time: 0.035 ms
--- Stage 2: High-Cardinality /api/v9/logs/lookup — Redis 2MB LRU vs Direct Indexed PG ---
  Redis 2MB LRU : n=600 unique | p50=0.39ms p95=0.65ms p99=0.91ms | evicted_keys=977
  Direct PG Idx : n=600 unique | p50=0.22ms p95=0.37ms p99=0.53ms | evicted_keys=0
--- Stage 3: Automated node:test CI Guard (04-cache-security-header.test.mjs) &amp; 8-Check SLO Gate ---
  node:test CI Guard   : pass=4 fail=0 (0 PII leaks, nginx Cache-Control intact, fbclid stripped, lookup bypasses Redis)
--- 8-Check SLO Gate Summary (LabFlow v9.0 Final v5) ---
  [PASS] ci_security_header_tests_4_of_4      : 4/4
  [PASS] asset_edge_hit_ratio_ge_95pct        : 97.5%
  [PASS] warm_avail_hit_ratio_ge_95pct        : 98.2%
  [PASS] warm_avail_p95_lt_10ms               : 1.6ms
  [PASS] cold_nocache_survives_p95_lt_25ms    : 3.0ms (PoolQ=0)
  [PASS] prewarm_cold_p95_lt_15ms             : 2.4ms
  [PASS] direct_pg_beats_redis_on_lookup      : 0.37ms &lt; 0.65ms
  [PASS] zero_redis_evictions_in_v5           : evicted=0
Final Verdict: 8/8 PASS — READY FOR MILESTONE 9 TAG
Report saved : chay/perf-9-5-lab/m9-perf-report.json</div>

<p><strong>Đọc số câu SQL ở Phần 2:</strong> Giống như ở mã khởi đầu, mỗi lượt trượt <code>/api/v9/rooms/availability</code> chạy 2 câu SQL tuần tự (<code>lab_slots</code> + <code>lab_rooms</code>), nên <code>380</code> request mô hình mở khi tắt cache (<code>NoCache</code>) phát sinh <code>380 &times; 2 = 760</code> câu SQL (xếp hàng <code>760 &minus; 3 = 757</code> lượt khi chưa có index) và khi thêm chỉ mục ghép thì không còn lượt xếp hàng nào (<code>PoolQ = 0</code>) ngay cả khi tắt hẳn Redis.</p>

<h4>Phần 3 — Bộ test CI độc lập <code>node:test</code> chặn rò rỉ cache và lỗi header</h4>
<p>Chạy độc lập <code>04-cache-security-header.test.mjs</code> (y hệt bước kiểm trên GitHub Actions mỗi khi có PR):</p>
<pre><code class="language-bash">node --test --test-reporter=tap chay/perf-9-5-lab/04-cache-security-header.test.mjs</code></pre>

<div class="out">TAP version 13
# Subtest: LabFlow v9.0 Cache Security &amp; Header CI Guard
    # Subtest: 1. Private endpoint /api/v9/me/summary never caches at Edge and has zero cross-user PII leak
    ok 1 - 1. Private endpoint /api/v9/me/summary never caches at Edge and has zero cross-user PII leak
…
    # Subtest: 2. Static asset /assets/lab-manual.v9.bin preserves Cache-Control through nginx, has no Set-Cookie, and hits Edge
    ok 2 - 2. Static asset /assets/lab-manual.v9.bin preserves Cache-Control through nginx, has no Set-Cookie, and hits Edge
…
    # Subtest: 3. Public catalog /api/v9/catalog/labs strips ?fbclid=/utm_* and isolates gzip vs identity via Vary
    ok 3 - 3. Public catalog /api/v9/catalog/labs strips ?fbclid=/utm_* and isolates gzip vs identity via Vary
…
    # Subtest: 4. High-cardinality /api/v9/logs/lookup bypasses Redis (X-Cache: BYPASS-NO-CACHE)
    ok 4 - 4. High-cardinality /api/v9/logs/lookup bypasses Redis (X-Cache: BYPASS-NO-CACHE)
…
# tests 4
# suites 1
# pass 4
# fail 0</div>

<h4>Cấu hình <code>nginx</code> &amp; kịch bản k6 nguội/ấm tương đương ngoài production (minh hoạ)</h4>
<p><em>(Hai đoạn dưới đây không chạy trực tiếp trong bài vì máy soạn không cài <code>nginx</code> và <code>k6</code>; hành vi giữ header 3 chặng và đo tải mô hình mở nguội/ấm tương đương đã chạy và đo thật ở Phần 1 &amp; Phần 2 phía trên.)</em></p>
<pre><code class="language-text"># /etc/nginx/conf.d/labflow.conf (minh hoạ — giữ Cache-Control &amp; gỡ Set-Cookie cho tệp tĩnh)
location ^~ /assets/ {
  proxy_pass http://labflow_origin;
  proxy_hide_header Set-Cookie;
  proxy_ignore_headers Set-Cookie;
  # KHÔNG ghi đè Cache-Control: public, max-age=604800, immutable từ máy gốc
}

location ^~ /api/v9/me/ {
  proxy_pass http://labflow_origin;
  proxy_hide_header Cache-Control;
  proxy_hide_header Vary;
  add_header Cache-Control "private, no-store" always;
  add_header Vary "Cookie" always;
}</code></pre>

<pre><code class="language-javascript">// k6-m9-cold-warm.js (minh hoạ — kịch bản Grafana k6 mô hình mở tách pha nguội/ấm &amp; ngưỡng từng pha)
import http from 'k6/http';
import { Rate } from 'k6/metrics';

const availHit = new Rate('cache_hit_ratio');

export const options = {
  scenarios: {
    cold_phase: {
      executor: 'constant-arrival-rate',
      rate: 200, timeUnit: '1s', duration: '30s',
      preAllocatedVUs: 40, maxVUs: 120,
      exec: 'hitCold',
    },
    warm_phase: {
      executor: 'constant-arrival-rate',
      rate: 200, timeUnit: '1s', duration: '60s', startTime: '35s',
      preAllocatedVUs: 40, maxVUs: 120,
      exec: 'hitWarm',
    },
  },
  thresholds: {
    'http_req_duration{phase:cold}': ['p(95)&lt;25'],
    'http_req_duration{phase:warm}': ['p(95)&lt;10'],
    'cache_hit_ratio{phase:warm}': ['rate&gt;=0.95'],
  },
};

function callAvail(phase) {
  const roomId = Math.random() &lt; 0.9 ? Math.floor(Math.random() * 20) + 1 : Math.floor(Math.random() * 160) + 21;
  const res = http.get(&#96;&#36;{__ENV.BASE_URL}/api/v9/rooms/availability?roomId=&#36;{roomId}&#96;, { tags: { phase } });
  const xCache = res.headers['X-Cache'] || res.headers['x-cache'];
  availHit.add(xCache === 'HIT', { phase });
}
export function hitCold() { callAvail('cold'); }
export function hitWarm() { callAvail('warm'); }</code></pre>

<h3>🚀 Thử thách thêm</h3>
<ul>
  <li><strong>Thử thách 1 — Xem tận mắt bộ test CI bắt sống cả 4 lỗi thoái lui trong một lệnh:</strong> Chạy <code>BREAK_CACHE_GUARD=1 node --test --test-reporter=tap chay/perf-9-5-lab/04-cache-security-header.test.mjs</code>. Xác nhận cả 4 bài test lập tức báo đỏ (<code># pass 0 / # fail 4</code>), tóm gọn lỗi rò rỉ PII Tuấn/Lan, <code>nginx</code> nuốt <code>no-store</code>, trượt cache vì <code>?fbclid=</code> và cache nhầm <code>/api/v9/logs/lookup</code> — rồi bỏ cờ <code>BREAK_CACHE_GUARD=1</code> để thấy xanh lại <code>4/4 pass</code>.</li>
  <li><strong>Thử thách 2 — Đo <code>stale-while-revalidate</code> (<code>UPDATING</code>) dưới dòng tải liên tục:</strong> Trong <code>chay/perf-9-5-lab/labflow-v9-stack.mjs</code>, thử đổi tạm <code>s-maxage=60</code> của <code>/api/v9/catalog/labs</code> thành <code>s-maxage=1, stale-while-revalidate=5</code> rồi bắn request trong 2,5 giây băng qua mốc hết hạn 1 giây. Quan sát <code>cf-cache-status: UPDATING</code> trả dữ liệu cũ dưới <code>1 ms</code> trong khi chỉ đúng 1 lượt làm mới chạy nền về gốc (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-1-tang-cache">Bài 9.1</a>).</li>
  <li><strong>Thử thách 3 — Mô phỏng đòn Cache-Busting Flood làm tụt Origin Offload:</strong> Trong <code>02-chapter9-golden-ladder-solution.mjs</code>, gắn thêm tham số lạ <code>&amp;cb=Math.random()</code> (không nằm trong danh sách lọc) vào <code>/api/v9/catalog/labs</code> ở bậc <code>v5</code> rồi đo xem <code>Egress</code> và <code>ALL_p95</code> bật ngược mạnh tới đâu — từ đó thấy vì sao <em>danh sách cho phép</em> (allowlist tham số query) ở CDN luôn an toàn hơn danh sách cấm trước kẻ tấn công (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-3-cdn">Bài 9.3</a>).</li>
</ul>

<h3>🛠 Mốc dự án 9: Ma trận Cache đa tầng, Báo cáo Nguội/Ấm &amp; Bộ test CI chặn rò rỉ</h3>
<p>Bây giờ áp trọn Chương 9 vào <strong>đề tài dự án xuyên suốt khoá</strong> bạn đã chọn ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-4-lab">Mốc dự án 0</a> và đã tối ưu CSDL ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-6-lab">Mốc dự án 8</a>. Mốc dự án 9 dựng lớp cache đa tầng an toàn (Trình duyệt &rarr; CDN Biên &rarr; nginx &rarr; Redis) có bằng chứng nguội/ấm rõ ràng trước khi xuống tầng máy chủ &amp; container ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-1-60-giay">Chương 10</a> và ghép báo cáo cuối khoá ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-1-moc">Chương 14</a>.</p>

<h4>Mốc dự án 9 nghĩa là gì với từng đề tài gợi ý</h4>
<table>
  <thead>
    <tr><th>Đề tài bạn chọn</th><th>Đầu ra Chương 9 cần hoàn thành cho Mốc dự án 9</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>LabFlow (Mặc định)</strong></td><td>Tách danh mục phòng công khai + lớp riêng <code>/api/me/*</code> · kiểm <code>/assets/*</code> &amp; <code>?fbclid=</code> bằng <code>curl -sI</code> · thêm singleflight 2 lớp + jitter + Lua chặn ghi đè cũ cho ghế trống phòng · gỡ Redis khỏi mã tra cứu độc nhất · đo sống còn nguội/ấm &amp; nộp bộ test CI <code>node:test</code>.</td></tr>
    <tr><td><strong>Thương mại điện tử Flash Sale mini</strong></td><td>Cache danh mục sản phẩm &amp; ảnh tĩnh ở CDN biên (lọc <code>fbclid</code>/<code>utm_*</code>) · giữ giỏ hàng/thanh toán tuyệt đối <code>private, no-store</code> · bọc chi tiết sản phẩm nóng flash sale bằng singleflight + jitter · không cache mã tra cứu đơn hàng độc nhất trong Redis · chứng minh sống sót khi khởi động nguội nhờ index PostgreSQL.</td></tr>
    <tr><td><strong>Đặt vé sự kiện / Đặt lịch phòng khám</strong></td><td>Tách danh bạ sự kiện/bác sĩ công khai (<code>s-maxage + SWR</code> ở biên) khỏi trạng thái đặt chỗ riêng (<code>no-store</code>) · bảo vệ lượt đọc lịch nóng bằng singleflight + xoá/nâng phiên bản cache khi có lượt đặt mới · kiểm <code>cf-cache-status</code> bằng <code>curl -sI</code>.</td></tr>
    <tr><td><strong>Cổng thi trực tuyến</strong></td><td>Cache tệp tĩnh đề mẫu &amp; danh sách kỳ thi ở biên · giữ bài làm và token thi tuyệt đối <code>private, no-store</code> · làm ấm trước (pre-warm) thông tin đề thi nóng trước giờ G 08:00 kèm singleflight để DB không sập ở giây đầu tiên.</td></tr>
    <tr><td><strong>Blog cộng đồng &amp; API (kiểu cuongthai.com)</strong></td><td>Kiểm toán <code>nginx</code> không nuốt <code>Cache-Control</code> của Next.js trên tệp tĩnh/media · đặt media trên R2/CDN có URL gắn phiên bản/<code>immutable</code> · tách vỏ bài học công khai khỏi tiến độ cá nhân/CT Work · đặt trần <code>maxmemory</code> cho Redis khớp ngân sách VPS 6 GB.</td></tr>
    <tr><td><strong>Đề tài tự chọn (đồ án nhóm / API riêng)</strong></td><td>Lập Ma trận Cache từng route (công khai vs riêng tư + TTL + cách làm mất hiệu lực), chứng minh 0 rò rỉ PII + giữ đúng header bằng <code>curl -sI</code> &amp; test tự động, chạy ít nhất 1 bài đo mô hình mở nguội vs ấm (và chỉ ra 1 endpoint cố ý KHÔNG cache Redis), rồi gắn thẻ <code>milestone-9</code>.</td></tr>
  </tbody>
</table>

<h4>Ngân sách RAM cache cho một VPS 6 GB (giống <code>cuongthai.com</code>)</h4>
<div class="callout ok"><p><strong>Đừng để Redis ăn hết RAM khiến hệ điều hành giết OOM PostgreSQL hay Next.js trên VPS 6 GB:</strong> Luôn đặt tường minh <code>maxmemory</code> và chính sách đẩy khoá cho phiên bản Redis làm bộ đệm thay vì để không giới hạn.</p>
<ul>
  <li><strong>Ví dụ chia RAM trên VPS 6 GB:</strong> Hệ điều hành + Docker + nginx (~0,8 GB) + PostgreSQL (<code>shared_buffers</code> ~1,0–1,5 GB + <code>work_mem</code>) + Next.js + Express (~1,5–2,0 GB) + <strong>Redis cache (<code>--maxmemory 256mb --maxmemory-policy allkeys-lru</code>)</strong> + ~1,0 GB khoảng trống an toàn.</li>
  <li><strong>Tách cache khỏi dữ liệu cần bền:</strong> Không nhét bộ đếm chống spam, hàng đợi việc nền hay khoá phiên vào chung cụm Redis <code>allkeys-lru</code> nơi một đợt ghi cache lớn có thể đẩy mất khoá quan trọng — hoặc tách riêng rõ ràng theo vai trò.</li>
</ul></div>

<h4>Đầu ra cần commit lên Git cho Mốc dự án 9</h4>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><code>docs/m9-cache-matrix-and-report.md</code> — Ma trận Cache từng route &amp; Báo cáo Nguội/Ấm</div><div class="lz-nsub">Ghi rõ từng endpoint (tầng cache, <code>Cache-Control</code>, <code>Vary</code>, tham số Cache Key, TTL/invalidation, hoặc lý do <em>Không cache</em>), kết quả <code>curl -sI</code> thật qua từng chặng, và bảng số liệu trước/sau + nguội/ấm mô hình mở.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Các commit cô lập theo Luật vàng + <code>m9-perf-report.json</code></div><div class="lz-nsub">Tách riêng từng commit: tách Vỏ công khai/Lớp cá nhân, sửa header nginx/Edge, thêm singleflight 2 lớp + Lua chặn cũ, thêm index PostgreSQL nền, và gỡ cache thừa trên endpoint phân tán cao — mỗi bước kèm số đo.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Bộ test CI chặn rò rỉ cache &amp; lỗi header (mẫu <code>04-cache-security-header.test.mjs</code>)</div><div class="lz-nsub">Chạy tự động mỗi PR để không ai vô tình gắn <code>public</code> lên route riêng tư, để <code>nginx</code> nuốt <code>Cache-Control</code>, dính <code>Set-Cookie</code> trên tệp tĩnh, hay làm vỡ CDN vì <code>?fbclid=</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Cập nhật <code>perf-log.md</code> + gắn thẻ Git <code>milestone-9</code></div><div class="lz-nsub">Ghi nối tiếp bảng số liệu Chương 9 (kèm cấu hình máy, phiên bản Node/PostgreSQL/Redis và tỉ lệ trúng nguội/ấm) rồi gắn thẻ <code>milestone-9</code> sẵn sàng cho Chương 10 và Chương 14.</div></div></div>
</div>

<div class="note-ct"><p><strong>Sự cố thật, &ldquo;Nếu&hellip; thì sao?&rdquo; &amp; góc kẻ xấu cho Mốc dự án 9:</strong> (1) <strong>Bài học thật từ <code>cuongthai.com</code>:</strong> trên một VPS 6 GB RAM (Cloudflare &rarr; nginx &rarr; Docker Compose chạy Next.js + Express/TypeScript + PostgreSQL + Redis, ảnh/video trên Cloudflare R2), một luật <code>nginx</code> chung từng nuốt mất header <code>Cache-Control</code> của Next.js trên tài nguyên nặng — nhắc ta luôn đo thực tế bằng <code>curl -sI</code> chứ không đọc tệp cấu hình rồi tin; việc build ngay trên VPS 6 GB từng bị OOM giết (<code>exit 137</code>) — lý do Redis bắt buộc có trần <code>maxmemory</code>; và <strong>Cloudflare cắt request quá ~100–125 giây (lỗi 524)</strong> sẽ biến cơn giẫm đạp khi cache nguội thành lỗi sập thẳng trước mặt người dùng. (2) <strong>Sự cố công khai đã kiểm nguồn:</strong> <a href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">Cloudflare (18/11/2025)</a> gặp lỗi 5xx diện rộng sau khi đổi quyền ClickHouse làm tệp feature của Bot Management lặp dòng gần gấp đôi, vượt giới hạn 200 feature cấp phát trước trong proxy lõi FL2 — chứng minh ngay cả đường ống cấu hình CDN cũng cần kiểm chặt và có công tắc tắt khẩn; <a href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">Discord (06/03/2023)</a> dùng tầng data services viết bằng Rust có gom request trùng (<em>request coalescing</em> / singleflight) hạ đọc <code>p99</code> từ <code>40–125 &rarr; 15 ms</code> và ghi <code>p99</code> từ <code>5–70 &rarr; 5 ms</code>; <a href="https://aws.amazon.com/message/12721/" target="_blank" rel="noopener">AWS us-east-1 (07/12/2021)</a> cho thấy cơn bão hành vi bất thường từ nhiều client nội bộ có thể làm nghẽn thiết bị mạng chung; và nói định tính, <strong>HealthCare.gov (01/10/2013)</strong> sập ngay ngày ra mắt dưới đợt tải tăng đột biến. (3) <strong>&ldquo;Nếu&hellip; thì sao?&rdquo; &amp; góc kẻ xấu:</strong> Nếu kẻ xấu tung đòn <strong>Cache-Busting Flood</strong> (gắn tham số ngẫu nhiên <code>?v=99182</code> để xuyên thủng Cloudflare), dụ <strong>Web Cache Deception</strong> (lừa người đã đăng nhập mở <code>/api/me/profile.css</code> để CDN lưu trộm hồ sơ), hoặc tung <strong>LRU Eviction Flooding</strong> (bắn hàng nghìn ID không tồn tại đẩy hết khoá nóng khỏi Redis rồi đè chết PostgreSQL) thì sao? Cách phòng cụ thể: dùng danh sách cho phép (allowlist) tham số query tại Edge, ép <code>private, no-store</code> + luật Edge <code>BYPASS</code> rõ ràng cho đường dẫn có xác thực, kết hợp singleflight + cache âm (TTL ngắn cho 404) hoặc bỏ Redis với đường dẫn độc nhất, đặt chỉ mục PostgreSQL chắc chắn bên dưới, và chặn tốc độ/WAF (bạn sẽ học kỹ ở <a href="/courses/ddos-protection">Chống DDoS</a>, <a href="/courses/van-hanh-he-thong-lon">Vận hành hệ thống lớn</a> và <a href="/courses/incident-response">Ứng phó sự cố</a>).</p></div>

<div class="callout ok"><p><strong>🎯 Mốc dự án 9 — Đạt khi:</strong></p><ul><li>Cả 4 tệp trong <code>chay/perf-9-5-lab/</code> chạy xong với mã thoát <code>0</code>: Mã khởi đầu <code>01</code> phơi bày đủ 5 lỗi, Phần 1 <code>02</code> xác minh <code>curl -sI</code> + Tiered Cache + singleflight + Lua chặn cũ + bậc thang <code>v0 &rarr; v5</code>, Phần 2 <code>03</code> đạt <code>8/8 PASS — READY FOR MILESTONE 9 TAG</code> và ghi tệp <code>m9-perf-report.json</code>, còn <code>node --test --test-reporter=tap chay/perf-9-5-lab/04-cache-security-header.test.mjs</code> xanh đủ <code>4/4</code>.</li><li>Repo dự án cuối khoá của bạn có đủ <code>docs/m9-cache-matrix-and-report.md</code>, các commit tách biệt theo Luật vàng, bộ test CI chặn rò rỉ cache, và nhật ký <code>perf-log.md</code> đã cập nhật.</li><li>Repo đã gắn thẻ Git <code>milestone-9</code>.</li></ul></div>

<h3>Ở công ty làm thế nào</h3>
<p>Các đội backend và SRE chuyên nghiệp coi cache là một kiến trúc được kiểm duyệt và đảo ngược được, không phải mấy dòng cấu hình dán vội:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Duyệt Ma trận Cache từng route trước khi viết code</div><div class="lz-nsub">Tech lead và bảo mật duyệt rõ phân loại từng route (Vỏ công khai vs Lớp cá nhân), <code>Cache-Control</code>, <code>Vary</code>, danh sách tham số query được giữ trong Cache Key và cơ chế xoá cache trước khi bật luật CDN.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Kiểm header thật trong CI &amp; staging bằng <code>curl -sI</code> + test 2 tài khoản</div><div class="lz-nsub">Bộ test tự động đăng nhập hai tài khoản khác nhau để chắc chắn không rò rỉ chéo dữ liệu và kiểm từng header <code>Cache-Control</code>, <code>Vary</code>, <code>cf-cache-status</code> qua từng chặng proxy.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Load test đủ 4 trạng thái Nguội, Làm ấm trước, Ấm và Tắt Cache theo SLO</div><div class="lz-nsub">Đo trên staging (có báo trước) bằng phân phối Zipf thật (không bao giờ chỉ bắn 1 ID cố định), soi <code>pg_stat_statements</code> để chắc chắn không có truy vấn chậm ẩn dưới cache ấm, và kiểm chứng DB sống sót khi Redis khởi động lại.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Bật cảnh báo tụt tỉ lệ trúng theo từng endpoint &amp; <code>evicted_keys</code></div><div class="lz-nsub">Bảng giám sát tách riêng hit ratio từng endpoint, báo động khi hit ratio tụt bất thường hoặc <code>evicted_keys &gt; 0</code> tăng vọt, và cấm tuyệt đối bấm <em>Purge Everything</em> hay <code>FLUSHALL</code> trong giờ cao điểm.</div></div></div>
</div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p>Cache đa tầng và đo kiểm CDN là mảng hỏi rất sâu trên cả <a href="/roadmap/backend">Lộ trình Backend</a> lẫn <a href="/roadmap/system-design">Lộ trình System Design</a>:</p>
<ol>
  <li><strong>Intern / Fresher — &ldquo;Đội đã thêm <code>Cache-Control: public, max-age=604800</code> trong Next.js, nhưng Cloudflare vẫn báo <code>cf-cache-status: BYPASS</code>. Bạn tìm nguyên nhân thế nào?&rdquo;</strong><br><em>Câu trả lời mẫu:</em> Không đoán qua tệp cấu hình — dùng <code>curl -sI</code> kiểm lần lượt từng chặng ngược về gốc: máy Origin trước, rồi tới <code>nginx</code>, rồi tới Cloudflare Edge. Kiểm tra xem <code>nginx</code> có ghi đè <code>Cache-Control</code> thành <code>no-store</code> hay không (đúng lỗi ở Lab 9.5 Lỗi 2 và sự cố thật của <code>cuongthai.com</code>), hoặc middleware của framework có vô tình gắn <code>Set-Cookie</code> làm Cloudflare ép <code>BYPASS</code> không.<br><em>Câu hỏi đào sâu &ldquo;vì sao&rdquo;:</em> Vì sao Cloudflare cũng trả <code>MISS</code> cho <code>/api/v9/catalog/labs?fbclid=zalo001</code> và <code>zalo002</code>? Vì mặc định tham số query nằm trong Cache Key; mỗi mã chiến dịch khác nhau tạo một khoá trượt mới nếu không lọc bỏ hoặc dùng allowlist.<br><em>Lỗi hay gặp:</em> Bật &ldquo;Cache Everything&rdquo; kèm &ldquo;Ignore Set-Cookie&rdquo; toàn trang mà quên loại trừ <code>/api/me/*</code> — gây rò rỉ PII chéo tài khoản ngay lập tức.</li>
  <li><strong>Junior (1–2 năm) — &ldquo;Tỉ lệ trúng tổng của Redis là 74%, vậy mà người dùng vẫn kêu chức năng tra cứu chậm còn mấy khoá phòng nóng cứ biến mất sớm. Chuyện gì đang xảy ra?&rdquo;</strong><br><em>Câu trả lời mẫu:</em> Tỉ lệ trúng tổng của Redis là một con số trung bình dễ đánh lừa — như Lab 9.5 Lỗi 4 chứng minh, <code>5.000</code> lượt trúng trên <code>/api/v9/config</code> (<code>100%</code> HIT) che khuất <code>1.800</code> lượt <code>/api/v9/logs/lookup</code> độ phân tán cao trượt sạch <code>0,0%</code>. Tệ hơn, ghi những mảnh JSON 1 KB chỉ gọi đúng một lần vào Redis có trần bộ nhớ kích hoạt đẩy khoá <code>allkeys-lru</code> (<code>923</code> khoá bị đẩy), đuổi chính các khoá nóng ra khỏi RAM. Cách sửa: tách tỉ lệ trúng theo từng endpoint và bỏ Redis ở đường dẫn độc nhất (số đo thật của ta cho thấy gọi thẳng PostgreSQL có index nhanh hơn Redis: <code>p95 0,37 ms</code> so với <code>0,65 ms</code> và <code>0</code> khoá bị đẩy).<br><em>Câu hỏi đào sâu &ldquo;vì sao&rdquo;:</em> Vì sao gọi thẳng PostgreSQL lại <em>nhanh hơn</em> qua Redis với tra cứu độc nhất? Vì khi tỉ lệ trúng bằng 0%, Redis cộng thêm một vòng <code>GET</code> trượt + độ trễ mạng + một lệnh <code>SET</code> + chi phí đuổi khoá LRU chồng lên đúng câu SQL PostgreSQL đó.<br><em>Lỗi hay gặp:</em> Đề xuất mua thêm RAM cho Redis để nhét cả dữ liệu không lặp lại thay vì dừng cache sai chỗ.</li>
  <li><strong>Mid-level (2–3 năm) — &ldquo;Hệ thống chạy 3 container API Node.js sau load balancer dùng chung Redis và PostgreSQL. Làm sao vừa chặn giẫm đạp (stampede) vừa tránh lỗi ghi đè dữ liệu cũ?&rdquo;</strong><br><em>Câu trả lời mẫu:</em> Singleflight trong bộ nhớ (<code>Map</code>) chỉ gom được trong từng container nên vẫn lọt 3 câu SQL song song; vì vậy cần <strong>khoá đơn luồng 2 lớp</strong>: Lớp 1 gom các request trượt trong từng container bằng <code>Map</code>, Lớp 2 dùng khoá phân tán Redis (<code>SET key token NX PX 3000</code>) kèm Lua mở khoá kiểm token để chỉ đúng 1 container xuống PostgreSQL (trong Lab 9.5, 48 client giảm từ <code>96 &rarr; 2</code> câu SQL và <code>PoolQ 91 &rarr; 0</code>). Kết hợp <strong>TTL jitter</strong> (<code>+0..40%</code>) tránh hết hạn đồng loạt, và dùng kịch bản <strong>Lua chặn theo phiên bản</strong> (<code>LUA_VERSIONED_SET</code>) để luồng đọc chậm mang <code>version:1</code> không thể ghi đè <code>version:2</code> sau khi luồng ghi đã commit.<br><em>Câu hỏi đào sâu &ldquo;vì sao&rdquo;:</em> Vì sao bước mở khoá bắt buộc kiểm tra <code>GET KEYS[1] == ARGV[1]</code> bên trong Lua thay vì gọi <code>DEL</code> trần? Vì nếu Container A bị chậm vượt TTL khoá, Container B đã kịp lấy khoá mới — lệnh <code>DEL</code> trần từ Container A sẽ xoá nhầm khoá của Container B và mở toang cửa cho giẫm đạp.<br><em>Lỗi hay gặp:</em> Dùng <code>KEYS *</code> để xoá tiền tố khoá trên Redis production, làm đứng hình toàn bộ vòng lệnh đơn luồng của Redis.</li>
  <li><strong>Senior / SRE (3+ năm) — &ldquo;Bản đo trên staging với cache ấm cho <code>98%</code> hit ratio và <code>p95 = 2 ms</code> nên đội muốn release ngay. Bạn yêu cầu kiểm thêm hai phép thử nào trước khi duyệt?&rdquo;</strong><br><em>Câu trả lời mẫu:</em> Thứ nhất, soi <code>pg_stat_statements</code> xem <em>thời gian trung bình mỗi lượt trượt</em> cùng <code>EXPLAIN (ANALYZE, BUFFERS)</code> khi đang ấm — như Lab 9.5 Chặng 1 chứng minh, cache ấm <code>98,2%</code> che giấu câu <code>Seq Scan</code> tốn <code>9,94 ms</code>. Thứ hai, chạy bài đo <strong>mô hình mở khi cache nguội và khi tắt hẳn cache</strong> với phân phối Zipf thật (<code>NoCache</code> và <code>ColdFlush</code>). Nếu DB sập khi thiếu Redis (<code>p95 = 1.227,2 ms</code>, <code>PoolQ = 757</code>), phải sửa chỉ mục SQL trước (<code>3,0 ms</code>, <code>PoolQ = 0</code>) và thêm làm ấm Top-K để Redis là bộ tăng tốc chứ không phải chiếc nạng dễ gãy.<br><em>Câu hỏi đào sâu &ldquo;vì sao&rdquo;:</em> Vì sao phải đo nguội/ấm bằng <em>mô hình mở</em> (<code>constant-arrival-rate</code>) thay vì vòng lặp VU mô hình đóng? Vì máy phát tải mô hình đóng tự chậm nhịp lại khi server chậm (coordinated omission), giấu mất tốc độ phình hàng đợi theo Định luật Little khi người dùng thật vẫn đổ tới đều đặn lúc cache nguội.<br><em>Lỗi hay gặp:</em> Benchmark bằng một ID cố định duy nhất (<code>?roomId=1</code>), tạo ra tỉ lệ trúng ảo <code>99,9%</code> và che sạch cả đuôi Zipf lẫn áp lực đẩy khoá LRU.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Chạy lần lượt cả 4 tệp của Lab 9.5 trên máy bạn (Node 22+, PostgreSQL 14+, Redis, <code>curl</code>, cùng <code>cong-cu/pg-tam.mjs</code> &amp; <code>cong-cu/redis-tam.mjs</code> dựng ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Bài 0.3</a>):</strong> Chạy <code>node chay/perf-9-5-lab/01-chapter9-cache-audit-starter.mjs</code>, tiếp theo <code>node chay/perf-9-5-lab/02-chapter9-golden-ladder-solution.mjs</code>, rồi <code>node chay/perf-9-5-lab/03-chapter9-cold-warm-gate-solution.mjs</code>, và cuối cùng <code>node --test --test-reporter=tap chay/perf-9-5-lab/04-cache-security-header.test.mjs</code>. Xác nhận cả 4 lệnh thoát mã <code>0</code> và sinh tệp <code>chay/perf-9-5-lab/m9-perf-report.json</code>.</li>
    <li><strong>Kiểm chứng bộ test CI bắt sống lỗi thoái lui:</strong> Chạy <code>BREAK_CACHE_GUARD=1 node --test --test-reporter=tap chay/perf-9-5-lab/04-cache-security-header.test.mjs</code> và quan sát cả 4 test đều báo đỏ (<code># pass 0 / # fail 4</code>); sau đó chạy lại không có <code>BREAK_CACHE_GUARD=1</code> để xác nhận xanh lại <code>4/4 pass</code>.</li>
    <li><strong>Kiểm chứng cổng 8 tiêu chí SLO chặn khi cấu hình sai:</strong> Mở <code>chay/perf-9-5-lab/03-chapter9-cold-warm-gate-solution.mjs</code>, đổi tạm <code>cacheLookupInRedis: false</code> thành <code>true</code> ở Chặng 3 (máy chủ <code>v5</code>) rồi chạy lại <code>03</code>. Xác nhận tiêu chí <code>ci_security_header_tests_4_of_4</code> lập tức chuyển <code>FAIL</code>; sau đó trả về <code>cacheLookupInRedis: false</code> để thấy <code>8/8 PASS</code>.</li>
    <li><strong>Hoàn tất Mốc dự án 9 &amp; đi tiếp:</strong> Commit <code>docs/m9-cache-matrix-and-report.md</code>, các commit sửa cache/header/index tách biệt, bộ test CI chặn rò rỉ cache và nhật ký <code>perf-log.md</code>, gắn thẻ <code>milestone-9</code>, rồi làm <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-6-quiz">Kiểm tra Chương 9 (9.6)</a> trước khi sang <a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-1-60-giay">Chương 10 — Máy chủ, container và đường mạng</a>.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Cả 4 lệnh trong <code>chay/perf-9-5-lab/</code> thoát mã <code>0</code>, tệp <code>m9-perf-report.json</code> ghi <code>"verdict": "PASS"</code> đủ <code>8/8</code> cổng SLO, bạn đã tự kiểm chứng cả <code>BREAK_CACHE_GUARD=1</code> lẫn đổi <code>cacheLookupInRedis: true</code> đều làm cổng báo <code>FAIL</code> và xanh lại khi khôi phục, và repo dự án của bạn đã có thẻ <code>milestone-9</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Public Shell + Private Overlay (Vỏ công khai + Lớp cá nhân)</span><span class="v">Tách một phản hồi trộn thành phần khung chung cache được ở CDN biên và API cá nhân nhỏ có <code>private, no-store</code> để không bao giờ lộ PII giữa hai người dùng.</span></div>
  <div class="kv"><span class="k"><code>Vary: Accept-Encoding</code> (Phân nhánh cache theo kiểu nén)</span><span class="v">Header HTTP báo bộ đệm lưu riêng bản nén (gzip/brotli) và bản không nén để client không hỗ trợ nén không nhận nhầm byte lỗi.</span></div>
  <div class="kv"><span class="k"><code>cf-cache-status</code> &amp; Kiểm toán 3 chặng</span><span class="v">Gọi <code>curl -sI</code> tách biệt lên Origin, nginx và Edge để bắt chính xác nơi nuốt <code>Cache-Control</code> thành <code>no-store</code> hoặc dính <code>Set-Cookie</code> gây <code>BYPASS</code>.</span></div>
  <div class="kv"><span class="k">Tiered Cache (Cache phân tầng có lớp chắn Upper-Tier)</span><span class="v">Điều hướng các lượt trượt từ nhiều POP biên qua một tầng chắn chung (Shield POP) trước khi về máy gốc, giảm mạnh tải máy gốc (<code>8,0&times;</code> trong Lab 9.5).</span></div>
  <div class="kv"><span class="k">2-Layer Singleflight (Khoá đơn luồng hai lớp)</span><span class="v">Gom các lượt trượt đồng thời bên trong mỗi container (<code>Map</code>) và giữa các container (Redis <code>SET NX PX</code> + Lua mở khoá) để chỉ 1 truy vấn xuống PostgreSQL.</span></div>
  <div class="kv"><span class="k">Lua Version-Guard (Kịch bản Lua chặn ghi đè theo phiên bản)</span><span class="v">Đoạn Lua chạy nguyên tử trong Redis so sánh số phiên bản trước khi ghi, ngăn luồng đọc cũ ghi đè lên dữ liệu mới hơn vừa commit.</span></div>
  <div class="kv"><span class="k">Cache Masking Slow Queries (Cache che truy vấn chậm)</span><span class="v">Hiện tượng tỉ lệ trúng ấm <code>98%+</code> làm <code>p95</code> nhìn rất đẹp nhưng giấu kín câu <code>Seq Scan</code> trong <code>pg_stat_statements</code> sẽ nổ tung khi cache nguội.</span></div>
  <div class="kv"><span class="k">High-Cardinality Eviction Tax (Thuế đẩy khoá do dữ liệu phân tán cao)</span><span class="v">Đưa các tra cứu độc nhất không lặp lại vào Redis có giới hạn RAM khiến hit ratio về <code>0%</code>, chậm hơn gọi thẳng SQL có index và đẩy mất khoá nóng theo LRU.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Cache mù quáng mọi thứ vừa làm hỏng bảo mật vừa làm chậm hệ thống: LabFlow v9.0 <code>v0</code> làm rò rỉ email/token của Tuấn sang Lan (<code>287</code> lần trong 1 giây), hỏng JSON của client không nén vì thiếu <code>Vary: Accept-Encoding</code>, mất sạch cache CDN vì <code>nginx</code> nuốt <code>Cache-Control</code> + dính <code>Set-Cookie</code> + <code>?fbclid=</code>, và đuổi <code>923</code> khoá khỏi Redis.</li>
  <li>Luôn kiểm toán header thật qua đủ 3 chặng bằng <code>curl -sI</code> (Origin &rarr; nginx &rarr; Edge) và tách Vỏ công khai + Lớp cá nhân — sửa <code>nginx</code> và lọc bỏ <code>?fbclid=</code>/<code>utm_*</code> giảm băng thông ra của máy gốc <strong><code>38,9&times;</code></strong> (<code>90,99 &rarr; 2,34 MB</code>) và tăng RPS <code>2,07&times;</code>, còn Tiered Cache 8 POP giảm lượt đập gốc <strong><code>8,0&times;</code></strong> (<code>120 &rarr; 15</code>).</li>
  <li>Khi chạy nhiều container API, kết hợp gom <code>Map</code> cục bộ + khoá Redis <code>SET NX PX</code> + Lua mở khoá theo token + nhiễu TTL + <code>LUA_VERSIONED_SET</code>: cơn giẫm đạp 48 client giảm từ <code>96 &rarr; 2</code> câu SQL (<code>PoolQ 91 &rarr; 0</code>, <code>p99 110,0 &rarr; 28,6 ms</code>) và không còn ghi đè dữ liệu cũ.</li>
  <li>Không bao giờ tin tỉ lệ trúng tổng của Redis hay chỉ đo lúc cache ấm: tách tỉ lệ trúng theo từng endpoint, đọc thời gian trung bình mỗi lượt trượt trong <code>pg_stat_statements</code>, và đo mô hình mở nguội/tắt cache — thêm chỉ mục ghép giảm <code>NoCache p95</code> <strong><code>409&times;</code></strong> (<code>1.227,2 &rarr; 3,0 ms</code>, <code>EXPLAIN</code> <code>3.273 &rarr; 2</code> trang) để LabFlow vẫn sống khoẻ ngay cả khi Redis tắt.</li>
  <li>Biết lúc nào <em>không</em> nên cache: gỡ Redis khỏi <code>/api/v9/logs/lookup</code> độ phân tán cao nhanh hơn Redis 2 MB LRU ở mọi phân vị (<code>p95 0,37 &lt; 0,65 ms</code>), đẩy RPS đỉnh bậc thang lên <code>6.105,9</code> và đưa <code>evicted_keys</code> từ <code>977 &rarr; 0</code>.</li>
  <li>Khoá bộ test CI <code>node:test</code> chặn rò rỉ cache và lỗi header (<code>04-cache-security-header.test.mjs</code>, <code>4/4 pass</code>), vượt đủ <code>8/8</code> cổng SLO, nộp <code>docs/m9-cache-matrix-and-report.md</code> + <code>m9-perf-report.json</code> + <code>perf-log.md</code> và gắn thẻ <code>milestone-9</code>.</li>
</ul>

<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — Tài liệu chuẩn HTTP &amp; Caching</span><span class="lc-sub">Tra cứu chính thức về các chỉ thị Cache-Control, s-maxage, stale-while-revalidate, ETag và Vary.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Redis</span><span class="lc-sub">Hướng dẫn về khoá SET NX PX, kịch bản Lua nguyên tử, chính sách đẩy khoá maxmemory (allkeys-lru) và INFO stats/memory.</span></span>
</a>
<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Grafana k6</span><span class="lc-sub">Cách viết scenario mô hình mở constant-arrival-rate, chỉ số Rate tuỳ biến và ngưỡng threshold tách pha nguội/ấm.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/pgstatstatements.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu PostgreSQL — pg_stat_statements</span><span class="lc-sub">Cách phát hiện truy vấn chậm bị cache ấm 98%+ che khuất trước khi lần khởi động nguội làm sập hệ thống.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare — Postmortem sự cố 18/11/2025</span><span class="lc-sub">Báo cáo nguyên nhân gốc chính thức cho thấy vì sao đường ống cấu hình biên/CDN cần kiểm định chặt và công tắc tắt khẩn.</span></span>
</a>
<a class="link-card" href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">
  <span class="lc-ico">💬</span>
  <span class="lc-body"><span class="lc-title">Discord Engineering — Lưu trữ nghìn tỷ tin nhắn (2023)</span><span class="lc-sub">Bài học thực tế dùng gom request trùng (request coalescing / singleflight) bằng Rust giúp giảm mạnh p99 đọc và ghi.</span></span>
</a>
</div>
`,
    },
    {
      title: "9.6 — Chapter 9 quiz|||9.6 — Kiểm tra Chương 9",
      slug: "perf-9-6-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống tổng hợp Chương 9: chọn đúng tầng trong 5 tầng cache (trình duyệt, CDN, nginx, ứng dụng/Redis, PostgreSQL) kèm Cache-Control/s-maxage/stale-while-revalidate/Vary; chống rò rỉ dữ liệu cá nhân ở biên, Web Cache Deception và tách Vỏ công khai + Lớp cá nhân; dập stampede đa container bằng khoá đơn luồng Redis SET NX PX + Lua / SWR, chống lỗi đua invalidation + jitter và bắt ngưỡng gãy p95/MGET/blob lớn; cấu hình Cloudflare Cache Rules, đọc đủ 7 trạng thái cf-cache-status bằng curl -sI, sửa lỗi nginx nuốt Cache-Control + Set-Cookie và Tiered Cache; và đo hit ratio theo endpoint, nguội vs ấm trong k6, lật mặt truy vấn chậm bị cache che cùng nhận biết lúc nào thêm cache lại chậm hơn.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 9 · Lesson 9.6 · Chapter 9 Quiz</span>
<h2>Verify you can place, protect, verify, and measure every cache and CDN layer before Chapter 10</h2>
<p class="lead">Eight scenario questions in 20 minutes covering every teaching lesson of Chapter 9 — from picking the right layer across the 5-layer cache stack (Browser, CDN, nginx, App/Redis, PostgreSQL <code>shared_buffers</code>) and steering them with <code>Cache-Control</code>, <code>s-maxage</code>, <code>stale-while-revalidate</code>, <code>ETag</code>, and <code>Vary</code>; preventing per-user PII leaks and Web Cache Deception at the edge with the Public Shell + Private Overlay split; taming multi-container Redis cache stampedes with two-layer Local <code>Map</code> + <code>SET NX PX</code> + Lua token unlock or Redis SWR, defeating stale-cache invalidation races and expiry storms with Lua version guards + TTL jitter, and navigating the <code>p95</code>/<code>p99</code> hit-ratio cliff, Amdahl's Law, <code>MGET</code> vs sequential <code>GET</code>, and large-blob <code>JSON.parse</code> traps; configuring safe Cloudflare Cache Rules, reading all 7 <code>cf-cache-status</code> values with real <code>curl -sI</code>, catching <code>nginx</code> swallowing Next.js <code>Cache-Control</code> and accidental <code>Set-Cookie</code> forcing <code>BYPASS</code>, and scaling Multi-POP Origin Offload with Tiered Cache; to measuring per-endpoint hit ratio instead of lying global Redis stats, running disciplined 4-state Before/Cold/Warm k6 benchmarks with Zipf distributions, unmasking slow SQL buried under a 98% warm cache, and knowing when removing a cache makes the system faster and simpler. Note: every measurement cited in the review map, traps, and questions comes verbatim from Lessons 9.1–9.4 running real PostgreSQL <code>14.19</code>, Redis <code>8.2.2</code>, Node.js <code>v26.8.1</code>, and <code>curl -sI</code> on macOS arm64 (single local runs; WAN/Upper-Tier latencies in Demos 9.1-1B &amp; 9.3-3 were simulated transparently, and <code>nginx.conf</code>, Cloudflare Cache Rule expressions, and k6 scripts were illustrative only) — use them to sharpen engineering reflexes while remembering real staging/production numbers will differ.</p>

<div class="callout ok">
<p><strong>Target: 7/8.</strong> Two caching instincts separate disciplined backend/SRE engineers from teams that blindly slap Redis or "Cache Everything" on top of slow code: (1) <em>measure and verify through the front door before trusting any config</em> — run <code>curl -sI</code> across every hop (Next.js -&gt; nginx -&gt; Cloudflare) so swallowed <code>Cache-Control</code>, accidental <code>Set-Cookie</code>, <code>Vary: User-Agent</code>, or <code>?fbclid=</code> never silently drop hit ratio to 0%; track per-endpoint hit ratio, miss DB time, and cold vs warm <code>p95</code>/<code>p99</code> under realistic Zipf keys; and (2) <em>never cache broken SQL or private user data at a shared edge</em> — fix unindexed queries before wrapping them in Redis (always check <code>pg_stat_statements</code> by <code>mean_exec_time DESC</code> plus a <code>cache=0</code> test), split public shells from <code>private, no-store</code> personal overlays, guard stampedes across containers, and remove low-hit high-cardinality caches that make fast PK lookups slower.</p>
</div>

<h3>Self-check before you start</h3>
<ul>
<li>I can explain the freshness and cost trade-offs across all 5 cache layers (Browser, CDN, nginx, App/Redis, PG <code>shared_buffers</code>), prove why shaving 0.9 ms off Origin Redis loses to cutting 20 ms WAN RTT via CDN/Browser, eliminate expiry <code>p99</code> cliffs with <code>stale-while-revalidate</code>, and avoid both missing <code>Vary: Accept-Encoding</code> and destructive <code>Vary: User-Agent</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-1-tang-cache">Lesson 9.1</a>).</li>
<li>I can prevent cross-user PII leaks and Web Cache Deception (<code>/api/account/me/avatar.css</code>) using 3-layer defense in depth (default <code>private, no-store</code> on auth routes, strict 404 routing, explicit public CDN paths), split mixed pages into Public Shell + Private Overlay (<code>4.2x</code> RPS, <code>42.7x</code> less origin egress), and map a 5-layer cache budget for a 6 GB VPS like <code>cuongthai.com</code> without hitting OOM <code>exit 137</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-1-tang-cache">Lesson 9.1</a>).</li>
<li>I can stop multi-container cache stampedes using Local <code>Map</code> + Redis <code>SET NX PX</code> + Lua compare-and-delete token unlock with bounded retries (or Redis SWR when brief staleness is acceptable), prevent stale-cache invalidation races with Lua version checks, flatten expiry storms with TTL jitter, avoid <code>KEYS *</code> on single-threaded Redis, and recognize when high write ratios erode cache-aside gains (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-2-neu-da-hoc-redis">Lesson 9.2</a>).</li>
<li>I can explain the percentile hit-ratio cliff (why 92% HIT still leaves <code>p95</code> at slow PG latency and 98% HIT leaves <code>p99</code> high), apply Amdahl's Law across multi-stage endpoints, and spot the two ways 100%-HIT Redis still hurts <code>p95</code>/<code>p99</code> (40 sequential <code>GET</code>s vs 1 <code>MGET</code>, and 403 KB blob <code>JSON.parse</code> blocking Node's event loop) (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-2-neu-da-hoc-redis">Lesson 9.2</a>).</li>
<li>I can write Bypass-first Cloudflare Cache Rules (<code>Respect Origin</code>, never global Override Origin), strip marketing params (<code>fbclid</code>/<code>utm_*</code>) from Cache Keys, read all 7 <code>cf-cache-status</code> values via <code>curl -sI</code>, isolate 3-hop <code>nginx</code>-swallowed <code>Cache-Control</code> and accidental <code>Set-Cookie</code> <code>BYPASS</code> traps, and distinguish Edge Hit Ratio from Multi-POP Origin Offload with Tiered Cache (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-3-cdn">Lesson 9.3</a>).</li>
<li>I can instrument per-endpoint hit ratio + miss DB time instead of trusting global Redis <code>INFO</code>, replace fake 1-ID benchmarks with Zipf distributions, run 4-state Before/Cold/Warm k6 tests with separate phase thresholds, unmask slow SQL hidden under warm caches via <code>mean_exec_time DESC</code> + <code>cache=0</code>, and know when removing a low-hit high-cardinality cache speeds up an endpoint (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-4-do-cache">Lesson 9.4</a>).</li>
</ul>

<h3>Header, status &amp; Chapter 9 diagnostic quick reference</h3>
<table>
<thead><tr><th>Signal / Header / Pattern</th><th>Meaning &amp; trap to watch in Chapter 9</th></tr></thead>
<tbody>
<tr><td>5 Cache Layers &amp; WAN RTT</td><td>Even with PG <code>shared_buffers</code> at <code>99.86%</code> hit (<code>397.7 RPS</code>, <code>p95=57.27 ms</code>), Origin Redis HIT (<code>1.36 ms</code> local) and <code>304 ETag</code> (<code>0 B</code>) still pay <code>~22.4–22.9 ms</code> at <code>20 ms</code> WAN RTT, while CDN Edge hits <code>4.16 ms</code> and Browser hits <code>0.01 ms</code>. Never use an unbounded JS <code>Map</code> in Node RAM (OOM <code>exit 137</code>).</td></tr>
<tr><td><code>stale-while-revalidate</code> &amp; <code>Vary</code></td><td>Hard expiry <code>max-age=1</code> looks clean at <code>p50=0.38 ms</code> yet spikes <code>p99=61.22 ms</code>; adding <code>stale-while-revalidate=5</code> drops <code>p99</code> <code>50.6x</code> to <code>1.21 ms</code> with the exact same <code>3</code> origin calls. Missing <code>Vary: Accept-Encoding</code> corrupts <code>identity</code> clients with gzip bytes; <code>Vary: User-Agent</code> kills hit ratio (<code>0/50 = 0.0%</code> vs <code>98.0%</code>).</td></tr>
<tr><td>Public Shell + Private Overlay &amp; WCD</td><td>Never cache per-user responses at CDN/nginx. Split <code>37.3 KB</code> public shell + <code>130 B</code> <code>private, no-store</code> overlay for <code>4.2x</code> RPS and <code>42.7x</code> less origin egress with <code>0</code> leaks. Stop Web Cache Deception (<code>/api/account/me/avatar.css</code>) with all 3: default <code>private, no-store</code> on auth routes, strict <code>404</code> routing, explicit public CDN paths.</td></tr>
<tr><td>Stampede: Local vs Two-Layer vs SWR</td><td>Across 3 containers, naive cache-aside fired <code>120</code> DB SQL (<code>PoolQ=54</code>, <code>p99=216.93 ms</code>); Local Singleflight still fired <code>9</code> (<code>3x3</code>); Local <code>Map</code> + Redis <code>SET NX PX</code> + Lua token unlock cut DB to <code>3</code> (<code>40x</code>, <code>PoolQ=0</code>); Redis SWR cut <code>p99</code> <code>56.6x</code> to <code>3.84 ms</code> (<code>max=5.0 ms</code>, <code>118x</code>). Never unlock with plain <code>DEL</code> or poll in <code>while(true)</code>.</td></tr>
<tr><td>Invalidation Race, Jitter &amp; <code>KEYS *</code></td><td>Slow Reader A can overwrite Writer B's <code>v2</code> + <code>DEL</code> with stale <code>v1</code> for 60 s -&gt; guard with Lua version checks (<code>accepted=0</code>). High writes (<code>0% -&gt; 35%</code>) erode HIT (<code>100.0% -&gt; 55.7%</code>, <code>p95</code> <code>11.7x</code> from <code>0.25 -&gt; 2.92 ms</code>). Add TTL jitter (<code>1000..1900 ms</code>) to cut peak DB/100ms <code>4.9x</code> (<code>176 -&gt; 36</code>). Never run <code>KEYS *</code> on single-threaded Redis.</td></tr>
<tr><td>Hit-Ratio Cliff, <code>MGET</code> &amp; Large Blobs</td><td><code>p95</code> only leaves slow PG latency when hit ratio <code>&gt; 95%</code> (<code>92%</code> HIT still trapped <code>p95</code> at <code>23.11 ms</code> despite <code>16.5x</code> lower <code>p50</code>); <code>p99</code> needs <code>&gt; 99%</code>. Even at <code>100%</code> HIT, 1 <code>MGET</code> beats 40 sequential <code>GET</code>s by <code>2.2x</code> (<code>2.91</code> vs <code>6.49 ms</code>) and a <code>403 KB</code> blob blocks the event loop via <code>JSON.parse</code> (<code>p99=15.17 ms</code>).</td></tr>
<tr><td>Cloudflare <code>cf-cache-status</code> &amp; Keys</td><td><code>DYNAMIC</code> = NOT eligible by default (HTML/JSON = <code>0%</code> hit without Cache Rules). Order Bypass rules (<code>/api/me/*</code>, <code>/admin/*</code>, session cookie) ABOVE public Eligible + <code>Respect Origin</code>. Read <code>REVALIDATED</code> (304), <code>EXPIRED</code> (200), <code>UPDATING</code> (SWR). Strip <code>fbclid</code>/<code>utm_*</code> from Cache Key (<code>0.0% -&gt; 100.0%</code> HIT).</td></tr>
<tr><td>3-Hop <code>curl -sI</code> &amp; <code>Set-Cookie</code> Trap</td><td>Never trust <code>next.config.js</code> alone. Check Next.js -&gt; nginx -&gt; Cloudflare with <code>curl -sI</code> to catch <code>nginx</code> <code>proxy_hide_header Cache-Control</code> + <code>no-store</code> (fixing boosted RPS <code>7.8x</code> and cut egress <code>1,499x</code>) AND accidental <code>Set-Cookie</code> on public routes (forces <code>BYPASS</code> even with <code>public</code> header).</td></tr>
<tr><td>Multi-POP Offload &amp; Tiered Cache</td><td>Fix Cache Rules + headers FIRST, then enable Tiered Cache: across 12 POPs, Upper-Tier Shield absorbed <code>220</code> edge misses, cutting Origin Hits <code>12.0x</code> (<code>240 -&gt; 20</code>), lifting Origin Offload <code>66.7% -&gt; 97.2%</code>, and cutting <code>p95</code> <code>5.4x</code> (<code>29.74 -&gt; 5.50 ms</code>). Trade-off: 100%-unique URLs pay <code>+4.41 ms</code> extra hop.</td></tr>
<tr><td>Per-Endpoint Stats, Cold/Warm &amp; Bomb</td><td>Global <code>81.4%</code> HIT hid <code>search</code> (<code>0.0%</code> HIT, <code>99.2%</code> DB time); 1-ID benchmarks fabricate <code>99.7%</code> HIT (<code>106x</code> less DB load than Zipf). Always test Before/Cold/Warm with identical seeds. Unmask warm-cached slow SQL via <code>mean_exec_time DESC</code> + <code>cache=0</code> (<code>A2</code> <code>20.60 ms</code> -&gt; <code>A4</code> <code>2.59 ms</code>). Remove low-hit (<code>6.6%</code>) caches on fast <code>0.91 ms</code> PK queries (<code>+41.8%</code> slower!).</td></tr>
</tbody>
</table>

<div class="callout ok">
<p><strong>What interviewers ask — and what engineering teams do in production:</strong></p>
<ul>
<li><em>"We put Redis in front of our API and reached 92% hit ratio with average latency down 7x, yet our p95 SLA is still red — why?"</em> — Pure percentile math plus Amdahl's Law: at 92% hit ratio, 8% of requests still miss Redis and hit PostgreSQL, so the 95th percentile sits right inside that 8% slow tail (Demo 9.2-3A: <code>p50=1.36 ms</code> yet <code>p95=23.11 ms</code>). Likewise, <code>p99</code> stays slow until hit ratio exceeds 99%. Check per-endpoint hit ratio (not global Redis <code>INFO</code>), optimize the slow SQL query underneath so misses are fast too, and check whether multi-stage work, sequential <code>GET</code> round-trips, or huge <code>JSON.parse</code> blobs are adding overhead.</li>
<li><em>"We deployed static/public Cache-Control headers in Next.js, yet our VPS egress is still huge and Cloudflare shows BYPASS or DYNAMIC — how do you debug it?"</em> — Never trust config files; run <code>curl -sI</code> across all 3 hops (Next.js -&gt; nginx -&gt; Cloudflare). If Cloudflare says <code>DYNAMIC</code>, HTML/JSON needs an explicit Cache Rule (Bypass private routes first, then Eligible + Respect Origin for public paths) plus stripping <code>fbclid</code>/<code>utm_*</code> from the Cache Key. If it says <code>BYPASS</code>, check whether <code>nginx</code> swallowed <code>Cache-Control</code> via <code>proxy_hide_header</code> + <code>no-store</code> (the real <code>cuongthai.com</code> bug) OR whether an Express/Next.js middleware emitted <code>Set-Cookie</code> on a public response. Once <code>HIT</code> is confirmed, enable Tiered Cache to raise Multi-POP Origin Offload.</li>
<li><em>"How do you stop a cache stampede across 3+ backend containers without poisoning the cache or freezing Redis?"</em> — Layer an in-process singleflight <code>Map</code> (collapsing same-container waiters) with a distributed Redis lock <code>SET lockKey token NX PX ...</code> unlocked atomically via a Lua compare-and-delete script (never plain <code>DEL</code>!) and a bounded retry cap (never infinite <code>while(true)</code>). For read-heavy public data that tolerates seconds of staleness, use Redis SWR (serving stale instantly while refreshing asynchronously — <code>56.6x</code> lower <code>p99</code>). Add TTL jitter to prevent synchronized expiry storms, guard stale invalidation overwrites with Lua version checks, and never run <code>KEYS *</code>.</li>
<li><em>"After adding Redis, everything looked fast in staging — then a Redis restart took down production PostgreSQL. Why did staging miss it, and when should you NOT cache at all?"</em> — Two failures: (1) staging only tested a Warm Cache (or 1 hardcoded ID) and never checked <code>pg_stat_statements</code> by <code>mean_exec_time DESC</code> + a <code>cache=0</code> bypass test, so a 98% warm cache masked an unindexed 25 ms <code>Seq Scan</code> that exploded <code>10.4x</code> on cold flush; and (2) you should NOT cache fast indexed PK lookups (<code>&lt; 1 ms</code>) with high-cardinality keys (low hit ratio like <code>6.6%</code> adds double-hop + LRU eviction churn, slowing <code>p95</code> by <code>+41.8%</code>), write-heavy endpoints where <code>DEL</code> churns constantly, or per-user data on shared edge caches.</li>
</ul>
<p><strong>In real companies:</strong> Production teams maintain an explicit Cache Matrix per route (layer, TTL, <code>Vary</code>, privacy classification), run CI gates asserting <code>curl -sI</code> headers + two-user zero-PII-leak tests, size Redis <code>maxmemory</code> with intentional eviction policies (<code>allkeys-lru</code> for pure cache vs dedicated instance for sessions/queues), run k6 load tests across Before + Cold + Warm phases using Zipf keys extracted from nginx logs, audit <code>pg_stat_statements</code> by both <code>total_exec_time</code> and <code>mean_exec_time</code> plus a <code>cache=0</code> drill, and alert on sudden per-endpoint hit-ratio drops or <code>evicted_keys</code> spikes.</p>
</div>

<h3>Chapter 9 arc at a glance</h3>
<p>Think of your pho restaurant during the noon rush: regular customers who already memorized today's price board don't even walk up to the door (<strong>L1 Browser cache</strong>); a fast takeaway kiosk at the street corner hands out public menus in 3 seconds without touching the restaurant (<strong>L2 CDN Edge</strong>); a warming shelf right outside the kitchen serves popular ready bowls without interrupting the chefs (<strong>L3 nginx / L4 Redis</strong>); and the simmering broth pot inside the kitchen saves re-boiling from scratch (<strong>L5 PostgreSQL <code>shared_buffers</code></strong>). First you choose which layer fits each dish's freshness, steer them with HTTP headers (<code>stale-while-revalidate</code>, <code>Vary</code>), and make sure you NEVER hand Minh's personal order slip to Hoa at the street kiosk (<strong>9.1 Where to Cache</strong>); next you stop 60 hungry diners across 3 doors from storming the kitchen the exact second the warming tray empties (stampede -&gt; two-layer singleflight / SWR), stop a slow waiter from putting an outdated slip back on the counter (Lua version guard), spread expiry times (jitter), and watch the 95% hit cliff + <code>MGET</code> batching (<strong>9.2 Redis Under Load</strong>); then you inspect the actual street kiosk with <code>curl -sI</code> instead of trusting the memo pinned in the back office, catch the door clerk (<code>nginx</code>) erasing your "keep warm" sticker or slipping a personal receipt (<code>Set-Cookie</code>) into public bags, and put a regional warming hub (Tiered Cache) between 12 street kiosks and your one VPS kitchen (<strong>9.3 Cloudflare CDN</strong>); finally you measure hit ratio per dish instead of averaging water cups with slow pho bowls, test both empty-shelf cold opens and warm rush hours with realistic customer variety, uncover the cracked stove hidden behind the warming shelf (<code>cache=0</code>), and remove shelves that actually slow down quick dishes (<strong>9.4 Measuring Cache Impact</strong>) before putting everything together in <strong>9.5 Lab 9</strong>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1. Lesson 9.1</span><span class="lz-t">5 Layers &amp; Safe Edge</span><span class="lz-d">Match freshness vs WAN RTT (22.9 -&gt; 0.01–4.16 ms), SWR erases p99 cliffs (50.6x), Vary rules, Web Cache Deception &amp; Public Shell + Private Overlay (4.2x RPS, 0 leaks).</span></div>
<div class="lz-step"><span class="lz-k">2. Lesson 9.2</span><span class="lz-t">Redis Under Load</span><span class="lz-d">Two-layer singleflight (120 -&gt; 3 DB SQL) &amp; SWR (56.6x p99), Lua version-guard + TTL jitter (4.9x lower peak, 176 -&gt; 36), no KEYS *, &gt;95% p95 cliff, MGET (2.2x) &amp; blob trap.</span></div>
<div class="lz-step"><span class="lz-k">3. Lesson 9.3</span><span class="lz-t">Cloudflare CDN &amp; curl -I</span><span class="lz-d">Bypass-first Cache Rules + strip fbclid/utm_*, read all 7 cf-cache-status values via curl -sI, fix nginx swallowing Cache-Control (1,499x less egress) + Set-Cookie, Tiered Cache (12.0x).</span></div>
<div class="lz-step"><span class="lz-k">4. Lesson 9.4</span><span class="lz-t">Measure, Cold/Warm &amp; Audit</span><span class="lz-d">Per-endpoint hit ratio (81.4% hides 99.2% DB search), Zipf vs 1-ID (106x), 4-state k6 Before/Cold/Warm, unmask warm-cached SQL via cache=0, and cut harmful low-hit caches.</span></div>
<div class="lz-step"><span class="lz-k">5. Next: Lab 9</span><span class="lz-t">Lab 9 &amp; Milestone 9</span><span class="lz-d">Apply all four caching &amp; CDN disciplines end-to-end on LabFlow in Lesson 9.5 before inspecting the host, containers, and network path in Chapter 10.</span></div>
</div>

<div class="callout warn">
<p><strong>Real incidents &amp; attacker angles — why Chapter 9 discipline matters:</strong> On <strong>cuongthai.com</strong> (Cloudflare -&gt; nginx -&gt; Docker Compose on one 6 GB RAM VPS with Next.js/Express/PostgreSQL/Redis and Cloudflare R2 for media), real operational lessons directly match Chapter 9: on <strong>23/08/2026</strong>, <code>next.config.js</code> set 1-week caching for 94 MB of 3D <code>/playground/**</code> assets while <code>nginx</code> <code>location /</code> had <code>proxy_hide_header Cache-Control</code> + <code>add_header Cache-Control "no-store"</code>, silently forcing Cloudflare <code>BYPASS</code> until caught via header inspection; building in parallel on the 6 GB VPS triggered Linux OOM <code>exit 137</code> (why unbounded Node <code>Map</code> caches or unbudgeted Redis RAM are fatal); Cloudflare cuts origin requests past <code>~100–125 s</code> with <code>524</code>; and an overlapping test run once caused a false LLM error (why isolated, seeded Before/Cold/Warm runs matter). Publicly, <strong>Cloudflare (18/11/2025)</strong> suffered a global 5xx outage after a ClickHouse permission change doubled a Bot Management feature file past FL2's 200-feature limit (reminding teams to validate generated edge configs and keep kill switches); <strong>Discord (06/03/2023)</strong> cut read/write <code>p99</code> to <code>15 ms</code>/<code>5 ms</code> partly through Rust request coalescing (the same principle as singleflight); <strong>HealthCare.gov (01/10/2013)</strong> collapsed on launch day under load; and <strong>AWS us-east-1 (07/12/2021)</strong> experienced internal network congestion triggered by automated scaling behavior. <strong>Attacker/security traps:</strong> Web Cache Deception (tricking CDN into caching <code>/api/account/me/avatar.css</code>), Cache-Busting HTTP Floods (<code>?cb=random</code> / <code>?fbclid=random</code> forcing 0% hit), Web Cache Poisoning (unkeyed headers like <code>X-Forwarded-Host</code>), Direct-to-Origin IP Bypass (attacking the VPS IP directly around Cloudflare), and Cache Penetration + LRU Eviction Flooding (querying random non-existent IDs to evict hot keys and hammer PostgreSQL).</p>
</div>

<h3>Review map by question</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">Q1</span><div class="lz-nbody"><div class="lz-ntitle">5 cache layers, WAN RTT vs loopback, stale-while-revalidate &amp; Vary rules</div><div class="lz-nsub">Missed this? Revisit <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-1-tang-cache">Lesson 9.1</a> (Demos 1–2: L5 PG <code>397.7</code> vs L4a Redis <code>16,864.8</code> vs L3 Proxy <code>0</code> Node hits; WAN RTT <code>22.86</code>/<code>22.44</code> vs CDN <code>4.16</code>/Browser <code>0.01 ms</code>; SWR <code>p99</code> <code>61.22 -&gt; 1.21 ms</code> [<code>50.6x</code>]; <code>Vary: Accept-Encoding</code> <code>98.0%</code> vs <code>Vary: User-Agent</code> <code>0.0%</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">Q2</span><div class="lz-nbody"><div class="lz-ntitle">Per-user PII leaks, Web Cache Deception &amp; Public Shell + Private Overlay split</div><div class="lz-nsub">Missed this? Revisit <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-1-tang-cache">Lesson 9.1</a> (Demo 3 &amp; Section 4: Minh/Hoa <code>Cookie</code> leak, <code>/api/account/me/avatar.css</code> WCD 3-layer fix, Public Shell + Private Overlay <code>4.2x</code> RPS / <code>42.7x</code> less egress / <code>0</code> leaks, and why cold <code>DB_nang=16</code> leads to Lesson 9.2).</div></div></div>
<div class="lz-node"><span class="lz-badge">Q3</span><div class="lz-nbody"><div class="lz-ntitle">Multi-container stampede, Lua unlock/version-guard, TTL jitter, write ratio &amp; no KEYS *</div><div class="lz-nsub">Missed this? Revisit <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-2-neu-da-hoc-redis">Lesson 9.2</a> (Demos 1–2: Naive <code>120</code> -&gt; Local <code>9</code> -&gt; Local+Redis <code>SET NX PX</code>+Lua <code>3</code> SQL; Redis SWR <code>p99=3.84 ms</code> [<code>56.6x</code>]; stale invalidation race Lua fix <code>accepted=0</code>; write <code>0% -&gt; 35%</code> <code>11.7x</code>; jitter <code>176 -&gt; 36</code> [<code>4.9x</code>]; never <code>KEYS *</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">Q4</span><div class="lz-nbody"><div class="lz-ntitle">End-to-end p95/p99 hit-ratio cliff, Amdahl's Law, MGET vs 40 GETs &amp; 403 KB blob trap</div><div class="lz-nsub">Missed this? Revisit <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-2-neu-da-hoc-redis">Lesson 9.2</a> (Demo 3: <code>92%</code> HIT cuts <code>p50</code> <code>16.5x</code> yet traps <code>p95=23.11 ms</code>, <code>98%</code> traps <code>p99=21.07 ms</code>; Amdahl 2-stage <code>34.36 -&gt; 5.69 -&gt; 3.77 ms</code>; <code>MGET</code> <code>2.2x</code> faster than 40 <code>GET</code>s; <code>403 KB</code> blob <code>JSON.parse</code> <code>p99=15.17 ms</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">Q5</span><div class="lz-nbody"><div class="lz-ntitle">Cloudflare Cache Rules, all 7 cf-cache-status values &amp; stripping fbclid/utm_* from Cache Key</div><div class="lz-nsub">Missed this? Revisit <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-3-cdn">Lesson 9.3</a> (Demo 1: <code>DYNAMIC</code> <code>0%</code> -&gt; Cache Rule <code>24.4x</code> RPS / <code>19.2x</code> <code>p95</code>; Bypass-first + <code>Respect Origin</code>; <code>REVALIDATED</code>/<code>EXPIRED</code>/<code>UPDATING</code>; <code>?fbclid=random</code> <code>0.0% -&gt; 100.0%</code> HIT after stripping).</div></div></div>
<div class="lz-node"><span class="lz-badge">Q6</span><div class="lz-nbody"><div class="lz-ntitle">3-hop curl -sI, nginx swallowing Cache-Control, Set-Cookie BYPASS &amp; Multi-POP Tiered Cache</div><div class="lz-nsub">Missed this? Revisit <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-3-cdn">Lesson 9.3</a> (Demos 2–3 &amp; Section 4: <code>nginx</code> <code>no-store</code> fix <code>7.8x</code> RPS / <code>1,499x</code> less egress, <code>Set-Cookie</code> <code>BYPASS</code> trap, Tiered Cache <code>240 -&gt; 20</code> Origin Hits [<code>12.0x</code>] / <code>Offload 97.2%</code> / <code>p95</code> <code>5.4x</code>, and <code>+4.41 ms</code> unique-URL trade-off).</div></div></div>
<div class="lz-node"><span class="lz-badge">Q7</span><div class="lz-nbody"><div class="lz-ntitle">Per-endpoint hit ratio, Zipf vs fake 1-ID benchmark &amp; 4-state Before/Cold/Warm k6 protocol</div><div class="lz-nsub">Missed this? Revisit <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-4-do-cache">Lesson 9.4</a> (Demos 1–2: global <code>81.4%</code> hiding <code>search</code> <code>0.0%</code> / <code>99.2%</code> DB time; 1-ID <code>99.7%</code> vs Zipf <code>106x</code> DB load; 4-state Before <code>59.22</code> / Cold <code>11.38</code> / Pre-warm20+SF <code>11.52</code> [<code>PoolQ=0</code>] / Warm <code>2.29 ms</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">Q8</span><div class="lz-nbody"><div class="lz-ntitle">Warm cache masking slow SQL (mean_exec_time + cache=0) &amp; when Redis makes endpoints slower</div><div class="lz-nsub">Missed this? Revisit <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-4-do-cache">Lesson 9.4</a> (Demo 3A &amp; 3B: A1 warm <code>1.99 ms</code> hiding <code>24.94 ms</code> <code>Seq Scan</code> -&gt; A2 cold <code>20.60 ms</code> [<code>10.4x</code>] vs indexed A3 <code>6.86</code> &amp; A4 <code>2.59 ms</code>; B2 <code>6.6%</code> HIT slowing fast <code>0.91 ms</code> PK by <code>+41.8%</code> with <code>239</code> evictions).</div></div></div>
</div>

<div class="pitfall co-tieu-de">
<p><strong>Trap — Assuming caching is "turn it on and forget it" without verifying headers or fixing SQL.</strong> Four silent failures turn "cached" apps into outages: (1) reading <code>next.config.js</code> without running <code>curl -sI</code> while <code>nginx</code> swallows <code>Cache-Control</code>, middleware emits <code>Set-Cookie</code>, <code>Vary: User-Agent</code> shatters keys, or <code>?fbclid=</code> drops CDN hit ratio to <code>0.0%</code>; (2) turning on Tiered Cache before fixing <code>DYNAMIC</code>/<code>BYPASS</code>, or enabling global "Cache Everything + Override Origin" on logged-in routes (leaking PII or enabling Web Cache Deception on <code>/avatar.css</code>); (3) hiding an unindexed 25 ms <code>Seq Scan</code> under a <code>97.8%</code> warm cache where it sinks to the bottom of <code>pg_stat_statements</code> <code>total_exec_time</code> until a Redis restart blows <code>p95</code> up <code>10.4x</code>; and (4) blindly wrapping fast <code>0.91 ms</code> indexed PK lookups with high-cardinality keys in Redis (<code>6.6%</code> hit -&gt; <code>+41.8%</code> slower <code>p95</code> + <code>239</code> LRU evictions).</p>
</div>

<div class="pitfall co-tieu-de">
<p><strong>Trap — Falling for vanity averages, fake 1-ID benchmarks, and naive Redis concurrency code.</strong> Four measurement and concurrency illusions mislead engineers: (1) celebrating <code>GLOBAL_HIT_RATIO=81.4%</code> (while <code>search</code> sits at <code>0.0%</code> HIT eating <code>99.2%</code> of DB time) or celebrating <code>92%</code> HIT cutting <code>p50</code> <code>16.5x</code> while <code>p95</code> stays trapped at <code>23.11 ms</code> (because <code>8% &gt; 5%</code>); (2) testing a cached API with 1 hardcoded ID (<code>99.7%</code> HIT, hiding <code>106x</code> real Zipf DB load) or skipping the Cold Start phase; (3) expecting Local Singleflight to cover multiple Docker containers, unlocking Redis locks with plain <code>DEL</code>, polling in infinite <code>while(true)</code>, or invalidating with <code>KEYS *</code> on single-threaded Redis; and (4) forgetting that even at <code>100%</code> Redis HIT, 40 sequential <code>GET</code>s (<code>2.2x</code> slower than <code>MGET</code>) or a <code>403 KB</code> <code>JSON.parse</code> blob (<code>p99=15.17 ms</code>) can wreck latency.</p>
</div>

<h3>Where to go next</h3>
<p>Score 7/8 or higher and you have mastered caching and CDN performance end-to-end — from 5-layer placement, safe edge architecture, and multi-container Redis stampede defense to Cloudflare <code>curl -sI</code> audits, Tiered Cache, and disciplined Cold/Warm measurement. Apply everything hands-on in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-5-lab">9.5 — Lab 9 &amp; Milestone 9</a>, then move straight down the stack to Chapter 10: <a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-1-60-giay">10.1 — Linux performance in 60 seconds: uptime, vmstat, iostat, pidstat, sar</a>. Preparing for backend or infrastructure interviews? Pair this chapter with the <a href="/roadmap/backend">Backend Roadmap</a> and <a href="/roadmap/devops">DevOps Roadmap</a>. If you score below 6/8, read the explanation for every missed question, revisit the matching lesson in the review map above, and retake the quiz.</p>
<p><strong>Cross-course foundations connected to Chapter 9:</strong></p>
<ul>
<li><strong>HTTP caching, CDN, nginx &amp; object storage:</strong> <a href="/courses/api-design/learn?lessonSlug=api-9-1-cache">API Design 9.1</a>, <a href="/courses/api-design/learn?lessonSlug=api-9-1-server-cache">API Design 9.2</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-12-4-cdn-tep-tinh">Deploy VPS 12.4</a>, <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-8-1-cdn">Networking 8.1</a>, <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-8-2-cache-dung">Networking 8.2</a>, <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-8-3-nginx-nuot-header">Networking 8.3</a>, <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-8-4-gioi-han-cdn">Networking 8.4</a>, <a href="/courses/nginx/learn?lessonSlug=nginx-4-2-etag-va-bo-dem">Nginx 4.2</a>, <a href="/courses/nginx/learn?lessonSlug=nginx-5-1-bat-bo-dem">Nginx 5.1</a>, <a href="/courses/nginx/learn?lessonSlug=nginx-5-2-cai-gi-duoc-cache">Nginx 5.2</a>, <a href="/courses/nginx/learn?lessonSlug=nginx-5-3-ai-quyet-dinh-thoi-han">Nginx 5.3</a>, <a href="/courses/nginx/learn?lessonSlug=nginx-5-4-con-giam-dap">Nginx 5.4</a>, and <a href="/courses/object-storage/learn?lessonSlug=os-3-2-cache">Object Storage 3.2</a>.</li>
<li><strong>Redis patterns, stampedes, Lua, eviction &amp; Node.js/Next.js caching:</strong> <a href="/courses/redis/learn?lessonSlug=rd-6-1-bon-khuon">Redis 6.1</a>, <a href="/courses/redis/learn?lessonSlug=rd-6-2-day-khoa-cu">Redis 6.2</a>, <a href="/courses/redis/learn?lessonSlug=rd-6-3-giam-dap">Redis 6.3</a>, <a href="/courses/redis/learn?lessonSlug=rd-6-4-nhat-quan">Redis 6.4</a>, <a href="/courses/redis/learn?lessonSlug=rd-6-5-do-bo-dem">Redis 6.5</a>, <a href="/courses/redis/learn?lessonSlug=rd-7-3-lua">Redis 7.3</a>, <a href="/courses/redis/learn?lessonSlug=rd-7-5-khoa-phan-tan">Redis 7.5</a>, <a href="/courses/redis/learn?lessonSlug=rd-9-2-day-khoa">Redis 9.2</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-2-cache-aside">Node.js 12.2</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-6-van-hanh-production">Node.js 12.6</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-16-5-ro-ri-bo-nho">Node.js 16.5</a>, <a href="/courses/nextjs/learn?lessonSlug=nextjs-10-2-cache">Next.js 10.2</a>, <a href="/courses/nextjs/learn?lessonSlug=nextjs-10-5-staleness-thuc-te">Next.js 10.5</a>, and <a href="/courses/nextjs/learn?lessonSlug=nextjs-12-3-revalidate-sau-ghi">Next.js 12.3</a>.</li>
<li><strong>PostgreSQL buffers, CDN logs, SLOs &amp; stale-state debugging:</strong> <a href="/courses/postgresql/learn?lessonSlug=postgresql-10-4-buffers-tinh-chinh">PostgreSQL 10.4</a>, <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-13-3-cdn-proxy">Logs 13.3</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-3-slo-va-toc-do-dot">Observability 9.3</a>, and <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-8-3-cache">Debugging 8.3</a>.</li>
<li><strong>Upcoming tracks you will study in depth later:</strong> Cache-busting &amp; L7 flood defense (<a href="/courses/ddos-protection">/courses/ddos-protection</a>), distributed cache consistency &amp; coordination (<a href="/courses/distributed-systems">/courses/distributed-systems</a>), incident playbooks for edge/cache outages (<a href="/courses/incident-response">/courses/incident-response</a>), and million-user peak traffic operations (<a href="/courses/van-hanh-he-thong-lon">/courses/van-hanh-he-thong-lon</a>).</li>
</ul>

<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — HTTP Caching, Cache-Control, ETag &amp; Vary</span><span class="lc-sub">Authoritative HTTP reference for s-maxage, stale-while-revalidate, private/no-store, ETag/304 validation, and Vary behavior across shared caches.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation</span><span class="lc-sub">Official reference for SET NX PX, Lua scripting, MGET/pipelining, INFO stats, maxmemory eviction policies, and single-threaded command hygiene.</span></span>
</a>
<a class="link-card" href="https://developers.cloudflare.com/support/troubleshooting/http-status-codes/cloudflare-5xx-errors/error-524/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Docs — Error 524 &amp; Edge Caching Behavior</span><span class="lc-sub">Official Cloudflare reference explaining origin timeout limits (~100–125 s) and edge-to-origin troubleshooting.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog — 18 November 2025 Outage Postmortem</span><span class="lc-sub">Real-world edge proxy postmortem showing why generated edge configuration files must be validated and protected by global kill switches.</span></span>
</a>
<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Grafana k6 Documentation</span><span class="lc-sub">Official reference for open-model constant-arrival-rate scenarios, custom Rate metrics, and tagged cold-vs-warm phase thresholds.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/pgstatstatements.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Docs — pg_stat_statements</span><span class="lc-sub">Official manual for inspecting mean_exec_time and total_exec_time to catch slow SQL hidden beneath a 98% warm cache.</span></span>
</a>
<a class="link-card" href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Discord Engineering — How Discord Stores Trillions of Messages</span><span class="lc-sub">Real-world case study showing how request coalescing in Rust (the same idea as singleflight) cut read/write p99 latency dramatically.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 9 · Bài 9.6 · Kiểm tra Chương 9</span>
<h2>Kiểm tra năng lực đặt, bảo vệ, kiểm chứng và đo mọi tầng cache &amp; CDN trước khi sang Chương 10</h2>
<p class="lead">Tám câu hỏi tình huống trong 20 phút phủ trọn mọi bài dạy của Chương 9 — từ chọn đúng tầng trong chồng 5 tầng cache (bộ nhớ đệm: trình duyệt, CDN — mạng phân phối nội dung, nginx, ứng dụng/Redis, PostgreSQL <code>shared_buffers</code>) và lái chúng bằng <code>Cache-Control</code>, <code>s-maxage</code> (thời hạn dành cho cache dùng chung), <code>stale-while-revalidate</code> (SWR — trả tạm bản cũ trong lúc làm mới ngầm), <code>ETag</code> và <code>Vary</code>; chặn rò rỉ dữ liệu cá nhân (PII — thông tin định danh cá nhân) và tấn công Web Cache Deception (lừa bộ đệm biên lưu trang riêng tư) bằng kiến trúc tách Vỏ công khai + Lớp cá nhân; dập bão trượt cache (cache stampede) đa container bằng khoá đơn luồng (singleflight) hai lớp Local <code>Map</code> + Redis <code>SET NX PX</code> + mở khoá Lua so khớp token hay Redis SWR, chặn lỗi đua xoá cache (invalidation race) và bão hết hạn đồng loạt bằng Lua kiểm phiên bản + TTL jitter (độ lệch ngẫu nhiên thời hạn), cùng hiểu rõ ngưỡng gãy tỉ lệ trúng (hit ratio) của <code>p95</code>/<code>p99</code>, định luật Amdahl, <code>MGET</code> vs <code>GET</code> nối tiếp và bẫy blob lớn chặn event loop (vòng lặp sự kiện); cấu hình Cloudflare Cache Rules an toàn, đọc đủ 7 trạng thái <code>cf-cache-status</code> bằng <code>curl -sI</code> thật, bắt quả tang <code>nginx</code> nuốt <code>Cache-Control</code> của Next.js lẫn bẫy <code>Set-Cookie</code> ép <code>BYPASS</code>, và nâng tỉ lệ chặn tải về gốc (Origin Offload) đa điểm biên (Multi-POP) với Tiered Cache (cache phân tầng có khiên Upper-Tier); cho tới đo hit ratio theo từng endpoint thay vì tin số tổng của Redis, chạy k6 4 trạng thái Trước/Nguội/Ấm theo phân phối Zipf, lật mặt câu SQL chậm ẩn dưới lớp cache ấm 98%, và biết lúc nào gỡ bỏ cache lại giúp hệ thống nhanh và gọn hơn. Lưu ý: mọi số đo trích trong bản đồ ôn, hộp bẫy và câu hỏi đều lấy nguyên văn từ Bài 9.1–9.4 chạy thật trên PostgreSQL <code>14.19</code>, Redis <code>8.2.2</code>, Node.js <code>v26.8.1</code> và <code>curl -sI</code> ở máy soạn macOS arm64 (một lần chạy cục bộ; độ trễ WAN/Upper-Tier trong Demo 9.1-1B &amp; 9.3-3 được giả lập minh bạch, còn cấu hình <code>nginx.conf</code>, biểu thức Cloudflare Cache Rules và kịch bản k6 là minh hoạ) — hãy dùng để rèn phản xạ kỹ sư, còn trên staging/production thật con số tuyệt đối sẽ khác.</p>

<div class="callout ok">
<p><strong>Mục tiêu: đạt từ 7/8 trở lên.</strong> Hai phản xạ về cache &amp; CDN phân tách kỹ sư backend/SRE bài bản với người chỉ biết gắn bừa Redis hay bật "Cache Everything" lên trên mã chậm: (1) <em>đo và kiểm chứng từ cửa trước chứ không bao giờ đọc tệp cấu hình rồi tin</em> — chạy <code>curl -sI</code> soi đủ mọi chặng (Next.js -&gt; nginx -&gt; Cloudflare) để lỗi nuốt <code>Cache-Control</code>, <code>Set-Cookie</code> vô tình, <code>Vary: User-Agent</code> hay đuôi <code>?fbclid=</code> không bao giờ kéo hit ratio về 0% trong im lặng; đo hit ratio theo từng endpoint, thời gian DB của miss và <code>p95</code>/<code>p99</code> ở cả pha nguội lẫn pha ấm với bộ khoá Zipf thực tế; và (2) <em>không bao giờ dùng cache che SQL hỏng hay lưu dữ liệu cá nhân ở tầng biên dùng chung</em> — sửa truy vấn thiếu index trước khi bọc Redis (luôn kiểm <code>pg_stat_statements</code> theo <code>mean_exec_time DESC</code> kèm bài đo tắt cache <code>cache=0</code>), tách vỏ công khai khỏi lớp cá nhân <code>private, no-store</code>, dập stampede đa container, và dũng cảm gỡ những lớp cache độ phân tán cao hit thấp làm chậm cả câu tra khoá chính vốn đã nhanh.</p>
</div>

<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi giải thích được đánh đổi giữa độ tươi và chi phí của đủ 5 tầng cache (Browser, CDN, nginx, App/Redis, PG <code>shared_buffers</code>), chứng minh được vì sao rút 0,9 ms ở Redis gốc thua xa cắt 20 ms RTT mạng WAN (thời gian đi–về mạng diện rộng) bằng CDN/Browser, xoá vách đá <code>p99</code> lúc hết hạn bằng <code>stale-while-revalidate</code>, và tránh cả lỗi thiếu <code>Vary: Accept-Encoding</code> lẫn lỗi vỡ cache <code>Vary: User-Agent</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-1-tang-cache">Bài 9.1</a>).</li>
<li>Tôi chặn được rò rỉ PII giữa hai người dùng và tấn công Web Cache Deception (<code>/api/account/me/avatar.css</code>) bằng phòng thủ 3 lớp (mặc định <code>private, no-store</code> cho route đăng nhập, định tuyến trả <code>404</code> chặt, luật CDN chỉ mở cho đường dẫn công khai tường minh), tách được trang trộn thành Vỏ công khai + Lớp cá nhân (<code>4,2×</code> RPS, giảm <code>42,7×</code> băng thông gốc), và lập được ngân sách 5 tầng cache cho VPS 6 GB như <code>cuongthai.com</code> mà không chết OOM <code>exit 137</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-1-tang-cache">Bài 9.1</a>).</li>
<li>Tôi dập được bão stampede đa container bằng hai lớp Local <code>Map</code> + Redis <code>SET NX PX</code> + mở khoá Lua so khớp token kèm trần số lần thử (hoặc Redis SWR khi chịu được trễ tươi ngắn), chặn được lỗi đua invalidation bằng Lua kiểm phiên bản, san phẳng bão hết hạn đồng loạt bằng TTL jitter, không bao giờ chạy <code>KEYS *</code> trên Redis đơn luồng, và nhận ra ngưỡng tỉ lệ ghi làm cache-aside phản tác dụng (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-2-neu-da-hoc-redis">Bài 9.2</a>).</li>
<li>Tôi giải thích được ngưỡng gãy tỉ lệ trúng theo toán phân vị (vì sao 92% HIT vẫn giữ <code>p95</code> kẹt ở độ trễ PG chậm và 98% HIT vẫn giữ <code>p99</code> cao), áp dụng được định luật Amdahl qua các chặng xử lý của endpoint, và bắt được hai cách Redis 100% HIT vẫn làm chậm <code>p95</code>/<code>p99</code> (40 lệnh <code>GET</code> nối tiếp vs 1 <code>MGET</code>, và blob 403 KB bắt <code>JSON.parse</code> chặn event loop) (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-2-neu-da-hoc-redis">Bài 9.2</a>).</li>
<li>Tôi viết được Cloudflare Cache Rules đặt <code>Bypass</code> ưu tiên trên cùng (dùng <code>Respect Origin</code>, cấm Override Origin toàn cục), lọc tham số marketing (<code>fbclid</code>/<code>utm_*</code>) khỏi Cache Key, đọc thuộc cả 7 giá trị <code>cf-cache-status</code> qua <code>curl -sI</code>, cô lập được 3 chặng bắt lỗi <code>nginx</code> nuốt <code>Cache-Control</code> lẫn bẫy <code>Set-Cookie</code> ép <code>BYPASS</code>, và phân biệt rạch ròi Edge Hit Ratio với Origin Offload đa POP khi bật Tiered Cache (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-3-cdn">Bài 9.3</a>).</li>
<li>Tôi gắn đo được hit ratio + thời gian DB của miss theo từng endpoint thay vì tin Redis <code>INFO</code> tổng, thay benchmark 1 ID giả bằng phân phối Zipf thật, chạy được k6 4 trạng thái Trước/Nguội/Ấm tách ngưỡng theo pha, lật mặt câu SQL chậm ẩn dưới lớp cache ấm bằng <code>mean_exec_time DESC</code> + <code>cache=0</code>, và biết khi nào gỡ bỏ lớp cache hit thấp độ phân tán cao giúp endpoint nhanh hơn (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-4-do-cache">Bài 9.4</a>).</li>
</ul>

<h3>Bảng tra cứu header, trạng thái &amp; dấu vân tay Chương 9</h3>
<table>
<thead><tr><th>Tín hiệu / Header / Khuôn mẫu</th><th>Ý nghĩa &amp; bẫy cần nhớ trong Chương 9</th></tr></thead>
<tbody>
<tr><td>5 tầng cache &amp; RTT WAN</td><td>Dù PG <code>shared_buffers</code> trúng <code>99,86%</code> (<code>397,7 RPS</code>, <code>p95=57,27 ms</code>), Redis tại gốc (<code>1,36 ms</code> cục bộ) và <code>304 ETag</code> (<code>0 B</code>) vẫn gánh <code>~22,4–22,9 ms</code> khi RTT WAN là <code>20 ms</code>, còn CDN biên đạt <code>4,16 ms</code> và Browser đạt <code>0,01 ms</code>. Cấm dùng <code>Map</code> JS không giới hạn trong RAM Node (OOM <code>exit 137</code>).</td></tr>
<tr><td><code>stale-while-revalidate</code> &amp; <code>Vary</code></td><td>Hết hạn cứng <code>max-age=1</code> có <code>p50=0,38 ms</code> đẹp mắt nhưng vọt <code>p99=61,22 ms</code>; thêm <code>stale-while-revalidate=5</code> hạ <code>p99</code> <code>50,6×</code> còn <code>1,21 ms</code> với đúng <code>3</code> lượt gọi origin. Thiếu <code>Vary: Accept-Encoding</code> hỏng byte gzip phía client <code>identity</code>; <code>Vary: User-Agent</code> giết sạch hit ratio (<code>0/50 = 0,0%</code> vs <code>98,0%</code>).</td></tr>
<tr><td>Vỏ công khai + Lớp cá nhân &amp; WCD</td><td>Cấm cache dữ liệu cá nhân ở CDN/nginx. Tách vỏ công khai <code>37,3 KB</code> + lớp cá nhân <code>130 B</code> (<code>private, no-store</code>) tăng <code>4,2×</code> RPS, giảm <code>42,7×</code> băng thông gốc, <code>0</code> rò rỉ. Chặn Web Cache Deception (<code>/api/account/me/avatar.css</code>) bằng đủ 3 lớp: mặc định <code>private, no-store</code> cho auth, định tuyến trả <code>404</code> chặt, luật CDN chỉ mở đường dẫn công khai tường minh.</td></tr>
<tr><td>Stampede: Local vs Hai lớp vs SWR</td><td>Qua 3 container, cache-aside naive bắn <code>120</code> SQL (<code>PoolQ=54</code>, <code>p99=216,93 ms</code>); Local Singleflight vẫn bắn <code>9</code> (<code>3×3</code>); Local <code>Map</code> + Redis <code>SET NX PX</code> + mở khoá Lua hạ còn <code>3</code> (<code>40×</code>, <code>PoolQ=0</code>); Redis SWR hạ <code>p99</code> <code>56,6×</code> còn <code>3,84 ms</code> (<code>max=5,0 ms</code>, <code>118×</code>). Cấm mở khoá bằng <code>DEL</code> trơn hay chờ vô hạn <code>while(true)</code>.</td></tr>
<tr><td>Lỗi đua invalidation, Jitter &amp; <code>KEYS *</code></td><td>Reader A chậm có thể ghi đè <code>v1</code> lên sau <code>v2</code> + <code>DEL</code> của Writer B ghim 60 giây -&gt; chặn bằng Lua kiểm phiên bản (<code>accepted=0</code>). Tỉ lệ ghi cao (<code>0% -&gt; 35%</code>) ăn mòn HIT (<code>100,0% -&gt; 55,7%</code>, <code>p95</code> tăng <code>11,7×</code> từ <code>0,25 -&gt; 2,92 ms</code>). Thêm TTL jitter (<code>1000..1900 ms</code>) giảm đỉnh DB/100ms <code>4,9×</code> (<code>176 -&gt; 36</code>). Cấm <code>KEYS *</code> trên Redis đơn luồng.</td></tr>
<tr><td>Ngưỡng gãy Hit Ratio, <code>MGET</code> &amp; Blob lớn</td><td><code>p95</code> chỉ rời độ trễ PG chậm khi hit ratio <code>&gt; 95%</code> (<code>92%</code> HIT vẫn kẹt <code>p95=23,11 ms</code> dù <code>p50</code> giảm <code>16,5×</code>); <code>p99</code> cần <code>&gt; 99%</code>. Dù <code>100%</code> HIT, 1 lệnh <code>MGET</code> thắng 40 lệnh <code>GET</code> nối tiếp <code>2,2×</code> (<code>2,91</code> vs <code>6,49 ms</code>) và blob <code>403 KB</code> làm <code>JSON.parse</code> chặn event loop (<code>p99=15,17 ms</code>).</td></tr>
<tr><td>Cloudflare <code>cf-cache-status</code> &amp; Key</td><td><code>DYNAMIC</code> = mặc định KHÔNG đủ điều kiện cache (HTML/JSON = <code>0%</code> hit nếu thiếu Cache Rule). Đặt luật <code>Bypass</code> (<code>/api/me/*</code>, <code>/admin/*</code>, cookie phiên) TRÊN luật công khai Eligible + <code>Respect Origin</code>. Đọc chuẩn <code>REVALIDATED</code> (304), <code>EXPIRED</code> (200), <code>UPDATING</code> (SWR). Lọc <code>fbclid</code>/<code>utm_*</code> khỏi Cache Key (<code>0,0% -&gt; 100,0%</code> HIT).</td></tr>
<tr><td><code>curl -sI</code> 3 chặng &amp; bẫy <code>Set-Cookie</code></td><td>Đừng tin <code>next.config.js</code> một mình. Soi đủ Next.js -&gt; nginx -&gt; Cloudflare bằng <code>curl -sI</code> để bắt lỗi <code>nginx</code> <code>proxy_hide_header Cache-Control</code> + <code>no-store</code> (sửa tăng <code>7,8×</code> RPS, giảm <code>1.499×</code> băng thông gốc) VÀ bẫy <code>Set-Cookie</code> vô tình trên route công khai (ép <code>BYPASS</code> dù có <code>public</code>).</td></tr>
<tr><td>Offload đa POP &amp; Tiered Cache</td><td>Sửa Cache Rules + header TRƯỚC rồi mới bật Tiered Cache: qua 12 POP, khiên Upper-Tier hứng <code>220</code> lượt trượt biên, giảm lượt đập gốc <code>12,0×</code> (<code>240 -&gt; 20</code>), kéo Origin Offload <code>66,7% -&gt; 97,2%</code>, hạ <code>p95</code> <code>5,4×</code> (<code>29,74 -&gt; 5,50 ms</code>). Đánh đổi: URL độc nhất 100% tốn thêm <code>+4,41 ms</code> chặng trung gian.</td></tr>
<tr><td>Đo theo endpoint, Nguội/Ấm &amp; Quả bom SQL</td><td>Số tổng <code>81,4%</code> HIT che <code>search</code> (<code>0,0%</code> HIT, <code>99,2%</code> DB time); benchmark 1 ID bịa ra <code>99,7%</code> HIT (nhẹ tải DB giả <code>106×</code> so với Zipf). Luôn đo Trước/Nguội/Ấm cùng seed. Lật mặt SQL chậm bị cache ấm che bằng <code>mean_exec_time DESC</code> + <code>cache=0</code> (<code>A2</code> <code>20,60 ms</code> -&gt; <code>A4</code> <code>2,59 ms</code>). Gỡ cache hit thấp (<code>6,6%</code>) trước câu PK <code>0,91 ms</code> (làm chậm <code>+41,8%</code>!).</td></tr>
</tbody>
</table>

<div class="callout ok">
<p><strong>Phỏng vấn viên sẽ hỏi — và ở công ty thật làm thế nào:</strong></p>
<ul>
<li><em>"Bên mình gắn Redis trước API, hit ratio lên 92% và độ trễ trung bình giảm 7 lần, nhưng SLA p95 vẫn đỏ — vì sao?"</em> — Thuần toán phân vị cộng định luật Amdahl: ở hit ratio 92%, vẫn còn 8% request trượt Redis rơi xuống PostgreSQL, nên mốc phân vị thứ 95 nằm gọn trong nhóm 8% trượt chậm đó (Demo 9.2-3A: <code>p50=1,36 ms</code> nhưng <code>p95=23,11 ms</code>). Tương tự, <code>p99</code> chỉ rơi mạnh khi hit ratio vượt 99%. Hãy tách hit ratio theo từng endpoint (đừng nhìn Redis <code>INFO</code> tổng), tối ưu luôn câu SQL gốc để lượt trượt cũng nhanh, và rà xem có chặng không cache, chuỗi <code>GET</code> nối tiếp hay blob <code>JSON.parse</code> lớn hay không.</li>
<li><em>"Mình đã đặt header Cache-Control công khai trong Next.js mà băng thông VPS vẫn tăng vọt và Cloudflare toàn báo BYPASS hoặc DYNAMIC — bạn debug theo thứ tự nào?"</em> — Không đọc tệp cấu hình rồi tin; chạy <code>curl -sI</code> cô lập đủ 3 chặng (Next.js -&gt; nginx -&gt; Cloudflare). Nếu Cloudflare báo <code>DYNAMIC</code>, HTML/JSON cần Cache Rule tường minh (đặt Bypass route riêng ở trên, Eligible + Respect Origin cho route công khai) kèm lọc <code>fbclid</code>/<code>utm_*</code> khỏi Cache Key. Nếu báo <code>BYPASS</code>, kiểm ngay xem <code>nginx</code> có nuốt <code>Cache-Control</code> bằng <code>proxy_hide_header</code> + <code>no-store</code> (đúng sự cố thật của <code>cuongthai.com</code>) HAY middleware Express/Next.js đang vô tình gửi kèm <code>Set-Cookie</code> trên trang công khai. Xác nhận <code>HIT</code> thật rồi mới bật Tiered Cache để nhân tỉ lệ chặn tải đa POP.</li>
<li><em>"Làm sao dập cache stampede trên 3+ container backend mà không đầu độc dữ liệu cũ hay làm đơ Redis?"</em> — Ghép hai lớp: Local Singleflight <code>Map</code> (gom luồng trong cùng container) + khoá phân tán Redis <code>SET lockKey token NX PX ...</code> mở khoá nguyên tử bằng script Lua so khớp token (cấm <code>DEL</code> trơn!) kèm trần số lần thử lại (cấm <code>while(true)</code> vô hạn). Với dữ liệu công khai chịu được trễ tươi vài giây, dùng Redis SWR (trả tạm bản cũ tức thì và làm mới ngầm — hạ <code>p99</code> tới <code>56,6×</code>). Thêm TTL jitter để chống bão hết hạn đồng loạt, dùng Lua kiểm phiên bản chống ghi đè cũ, và cấm <code>KEYS *</code>.</li>
<li><em>"Thêm Redis xong đo staging chạy rất mượt, nhưng vừa restart Redis trên production thì PostgreSQL sập luôn. Vì sao staging bỏ lọt, và lúc nào thì KHÔNG nên dùng cache?"</em> — Hai lỗ hổng: (1) staging chỉ đo pha cache ấm (hoặc bắn 1 ID cứng) và không soi <code>pg_stat_statements</code> theo <code>mean_exec_time DESC</code> kèm bài đo tắt cache <code>cache=0</code>, khiến lớp cache ấm 98% che khuất câu <code>Seq Scan</code> 25 ms thiếu index và phát nổ <code>10,4×</code> lúc xoá cache nguội; và (2) KHÔNG nên bọc cache cho câu tra khoá chính có index vốn dưới <code>1 ms</code> mà tổ hợp khoá phân tán cao (hit <code>6,6%</code> cộng thêm 2 chặng mạng + đẩy khoá LRU làm <code>p95</code> chậm thêm <code>+41,8%</code>), endpoint ghi liên tục khiến <code>DEL</code> phá cache, hay dữ liệu riêng từng người dùng ở tầng biên dùng chung.</li>
</ul>
<p><strong>Ở công ty thật làm thế nào:</strong> Các đội sản phẩm lập Ma trận Cache tường minh theo từng route (tầng nào, TTL, <code>Vary</code>, mức riêng tư), gắn chốt CI kiểm <code>curl -sI</code> + bài test 2 tài khoản chứng minh 0 rò rỉ PII, cấp trần <code>maxmemory</code> cho Redis theo đúng chính sách đẩy khoá (<code>allkeys-lru</code> cho cache thuần vs tách riêng instance cho phiên/hàng đợi), chạy k6 đủ 3 mốc Trước + Nguội + Ấm bằng bộ khoá Zipf rút từ log nginx thật, kiểm toán <code>pg_stat_statements</code> theo cả <code>total_exec_time</code> lẫn <code>mean_exec_time</code> cộng lượt diễn tập <code>cache=0</code>, và đặt cảnh báo khi hit ratio từng endpoint tụt đột ngột hoặc <code>evicted_keys</code> tăng vọt.</p>
</div>

<h3>Mạch Chương 9 nhìn một lượt</h3>
<p>Hãy tưởng tượng quán phở giờ trưa: khách quen đã thuộc bảng giá hôm nay khỏi cần bước lại cửa hỏi (<strong>L1 Browser cache</strong>); quầy mang đi đầu phố phát thực đơn công khai trong 3 giây mà không cần vào quán (<strong>L2 CDN Edge</strong>); kệ giữ nóng đặt ngay cửa bếp đưa ngay tô chuẩn bị sẵn cho khách khỏi gọi đầu bếp (<strong>L3 nginx / L4 Redis</strong>); còn nồi nước dùng đã ninh sẵn trên bếp đỡ công đun lại từ nước lạnh (<strong>L5 PostgreSQL <code>shared_buffers</code></strong>). Đầu tiên bạn chọn đúng tầng theo độ tươi từng món, lái các tầng bằng header HTTP (<code>stale-while-revalidate</code>, <code>Vary</code>), và giữ luật thép KHÔNG BAO GIỜ phát nhầm phiếu riêng của Minh cho Hoa ở quầy đầu phố (<strong>9.1 Cache ở đâu</strong>); tiếp theo bạn chặn cảnh 60 khách từ 3 cửa cùng xông vào bếp đúng giây khay giữ nóng vừa cạn (stampede -&gt; singleflight hai lớp / SWR), chặn nhân viên chậm tay đặt lại phiếu cũ lên quầy (Lua kiểm phiên bản), rải đều giờ thay khay (jitter), và nắm ngưỡng gãy 95% cùng gom lệnh <code>MGET</code> (<strong>9.2 Redis dưới tải</strong>); kế tiếp bạn tự đi ra cửa trước kiểm quầy đầu phố bằng <code>curl -sI</code> thay vì chỉ đọc tờ ghi chú trong bếp, bắt quả tang nhân viên đứng cửa (<code>nginx</code>) xoá nhãn "giữ nóng" hoặc nhét nhầm hoá đơn riêng (<code>Set-Cookie</code>) vào túi công khai, và đặt một trạm giữ nóng trung chuyển (Tiered Cache) chắn giữa 12 quầy phố với căn bếp VPS duy nhất (<strong>9.3 Cloudflare CDN</strong>); cuối cùng bạn đo tỉ lệ trúng riêng từng món thay vì gộp ly trà đá vào tô phở đặc biệt, đo cả lúc kệ trống mở cửa (nguội) lẫn giờ cao điểm (ấm) với lượng khách gọi đa dạng, vạch trần cái bếp nứt giấu sau kệ (<code>cache=0</code>), và dẹp bớt những chiếc kệ làm chậm thêm các món vốn đã cực nhanh (<strong>9.4 Đo tác động cache</strong>) trước khi ghép trọn vào <strong>9.5 Lab 9</strong>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1. Bài 9.1</span><span class="lz-t">5 tầng &amp; Biên an toàn</span><span class="lz-d">Chọn tầng theo độ tươi vs RTT WAN (22,9 -&gt; 0,01–4,16 ms), SWR xoá vách đá p99 (50,6×), luật Vary, chặn Web Cache Deception &amp; tách Vỏ công khai + Lớp cá nhân (4,2× RPS, 0 rò rỉ).</span></div>
<div class="lz-step"><span class="lz-k">2. Bài 9.2</span><span class="lz-t">Redis dưới tải</span><span class="lz-d">Singleflight hai lớp (120 -&gt; 3 SQL) &amp; SWR (56,6× p99), Lua kiểm phiên bản + TTL jitter (giảm đỉnh 4,9×, 176 -&gt; 36), cấm KEYS *, ngưỡng gãy p95 &gt;95%, MGET (2,2×) &amp; bẫy blob lớn.</span></div>
<div class="lz-step"><span class="lz-k">3. Bài 9.3</span><span class="lz-t">Cloudflare CDN &amp; curl -I</span><span class="lz-d">Cache Rules đặt Bypass lên trên + lọc fbclid/utm_*, đọc đủ 7 cf-cache-status bằng curl -sI, sửa nginx nuốt Cache-Control (giảm 1.499× băng thông) + Set-Cookie, Tiered Cache (12,0×).</span></div>
<div class="lz-step"><span class="lz-k">4. Bài 9.4</span><span class="lz-t">Đo cache, Nguội/Ấm &amp; Kiểm toán</span><span class="lz-d">Hit ratio theo endpoint (81,4% che search 99,2% DB), Zipf vs 1 ID (106×), k6 4 trạng thái Trước/Nguội/Ấm, lật mặt SQL chậm qua cache=0, và gỡ cache hit thấp gây hại.</span></div>
<div class="lz-step"><span class="lz-k">5. Tiếp: Lab 9</span><span class="lz-t">Lab 9 &amp; Mốc dự án 9</span><span class="lz-d">Áp trọn bốn kỷ luật cache &amp; CDN lên dự án LabFlow ở Bài 9.5 trước khi xuống tầng máy chủ, container và đường mạng ở Chương 10.</span></div>
</div>

<div class="callout warn">
<p><strong>Sự cố thật &amp; góc kẻ xấu — vì sao kỷ luật Chương 9 quan trọng:</strong> Trên <strong>cuongthai.com</strong> (Cloudflare -&gt; nginx -&gt; Docker Compose trên một VPS 6 GB RAM gồm Next.js/Express/PostgreSQL/Redis và Cloudflare R2 cho ảnh/video), các bài học vận hành thật khớp thẳng với Chương 9: ngày <strong>23/08/2026</strong>, <code>next.config.js</code> đã đặt cache 1 tuần cho 94 MB tài nguyên 3D <code>/playground/**</code> nhưng <code>nginx</code> <code>location /</code> có <code>proxy_hide_header Cache-Control</code> + <code>add_header Cache-Control "no-store"</code>, âm thầm ép Cloudflare <code>BYPASS</code> cho tới khi soi header bắt quả tang; build song song trên VPS 6 GB từng bị OOM giết <code>exit 137</code> (lý do cấm <code>Map</code> Node không giới hạn và phải đặt <code>maxmemory</code> cho Redis); Cloudflare cắt request gốc quá <code>~100–125 giây</code> bằng lỗi <code>524</code>; và một phép đo chạy chồng từng gây lỗi LLM giả (lý do phải chạy Trước/Nguội/Ấm cô lập cùng seed). Ở quy mô toàn cầu, <strong>Cloudflare (18/11/2025)</strong> gặp sự cố 5xx diện rộng khi đổi quyền ClickHouse làm tệp feature file của Bot Management gấp đôi vượt giới hạn 200 feature trong proxy lõi FL2 (nhắc phải kiểm tệp cấu hình biên tự sinh và có công tắc tắt toàn cục); <strong>Discord (06/03/2023)</strong> hạ <code>p99</code> đọc/ghi còn <code>15 ms</code>/<code>5 ms</code> nhờ tầng Rust gom request trùng (request coalescing — cùng nguyên lý singleflight); <strong>HealthCare.gov (01/10/2013)</strong> sập ngày ra mắt dưới tải; và <strong>AWS us-east-1 (07/12/2021)</strong> nghẽn mạng nội bộ do thao tác tự động mở rộng kích hoạt hành vi bất thường của client. <strong>Góc kẻ xấu &amp; rủi ro bảo mật:</strong> Web Cache Deception (lừa CDN cache <code>/api/account/me/avatar.css</code>), tấn công phá cache diện rộng Cache-Busting HTTP Flood (<code>?cb=random</code> / <code>?fbclid=random</code> đẩy hit ratio về 0%), Web Cache Poisoning (đầu độc cache qua header không nằm trong khoá như <code>X-Forwarded-Host</code>), Direct-to-Origin IP Bypass (đánh thẳng IP VPS vòng qua Cloudflare), và Cache Penetration + làm ngập đẩy khoá LRU (bắn ID ngẫu nhiên không tồn tại để đẩy khoá nóng khỏi Redis rồi đấm thẳng PostgreSQL).</p>
</div>

<h3>Bản đồ ôn lại theo từng câu hỏi</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">Câu 1</span><div class="lz-nbody"><div class="lz-ntitle">5 tầng cache, RTT WAN vs cục bộ, stale-while-revalidate &amp; luật Vary</div><div class="lz-nsub">Sai câu này? Xem lại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-1-tang-cache">Bài 9.1</a> (Demo 1–2: L5 PG <code>397,7</code> vs L4a Redis <code>16.864,8</code> vs L3 Proxy <code>0</code> lượt Node; RTT WAN <code>22,86</code>/<code>22,44</code> vs CDN <code>4,16</code>/Browser <code>0,01 ms</code>; SWR hạ <code>p99</code> <code>61,22 -&gt; 1,21 ms</code> [<code>50,6×</code>]; <code>Vary: Accept-Encoding</code> <code>98,0%</code> vs <code>Vary: User-Agent</code> <code>0,0%</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">Câu 2</span><div class="lz-nbody"><div class="lz-ntitle">Rò rỉ PII ở biên, Web Cache Deception &amp; tách Vỏ công khai + Lớp cá nhân</div><div class="lz-nsub">Sai câu này? Xem lại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-1-tang-cache">Bài 9.1</a> (Demo 3 &amp; Mục 4: lỗi trộn <code>Cookie</code> Minh/Hoa, chặn WCD <code>/api/account/me/avatar.css</code> bằng 3 lớp, tách Vỏ công khai + Lớp cá nhân tăng <code>4,2×</code> RPS / giảm <code>42,7×</code> băng thông / <code>0</code> rò rỉ, và vì sao <code>DB_nang=16</code> dẫn sang Bài 9.2).</div></div></div>
<div class="lz-node"><span class="lz-badge">Câu 3</span><div class="lz-nbody"><div class="lz-ntitle">Stampede đa container, mở khoá &amp; kiểm phiên bản Lua, TTL jitter, tỉ lệ ghi &amp; cấm KEYS *</div><div class="lz-nsub">Sai câu này? Xem lại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-2-neu-da-hoc-redis">Bài 9.2</a> (Demo 1–2: Naive <code>120</code> -&gt; Local <code>9</code> -&gt; Local+Redis <code>SET NX PX</code>+Lua <code>3</code> SQL; Redis SWR <code>p99=3,84 ms</code> [<code>56,6×</code>]; lỗi đua invalidation sửa bằng Lua <code>accepted=0</code>; ghi <code>0% -&gt; 35%</code> tăng <code>11,7×</code>; jitter <code>176 -&gt; 36</code> [<code>4,9×</code>]; cấm <code>KEYS *</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">Câu 4</span><div class="lz-nbody"><div class="lz-ntitle">Ngưỡng gãy hit ratio của p95/p99, định luật Amdahl, MGET vs 40 GET &amp; bẫy blob 403 KB</div><div class="lz-nsub">Sai câu này? Xem lại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-2-neu-da-hoc-redis">Bài 9.2</a> (Demo 3: <code>92%</code> HIT giảm <code>p50</code> <code>16,5×</code> nhưng kẹt <code>p95=23,11 ms</code>, <code>98%</code> kẹt <code>p99=21,07 ms</code>; Amdahl 2 chặng <code>34,36 -&gt; 5,69 -&gt; 3,77 ms</code>; <code>MGET</code> thắng 40 <code>GET</code> <code>2,2×</code>; blob <code>403 KB</code> <code>JSON.parse</code> <code>p99=15,17 ms</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">Câu 5</span><div class="lz-nbody"><div class="lz-ntitle">Cloudflare Cache Rules, đủ 7 trạng thái cf-cache-status &amp; lọc fbclid/utm_* khỏi Cache Key</div><div class="lz-nsub">Sai câu này? Xem lại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-3-cdn">Bài 9.3</a> (Demo 1: <code>DYNAMIC</code> <code>0%</code> -&gt; Cache Rule tăng <code>24,4×</code> RPS / giảm <code>19,2×</code> <code>p95</code>; đặt Bypass trước + <code>Respect Origin</code>; <code>REVALIDATED</code>/<code>EXPIRED</code>/<code>UPDATING</code>; lọc <code>?fbclid=random</code> kéo HIT <code>0,0% -&gt; 100,0%</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">Câu 6</span><div class="lz-nbody"><div class="lz-ntitle">curl -sI 3 chặng, nginx nuốt Cache-Control, bẫy Set-Cookie BYPASS &amp; Tiered Cache đa POP</div><div class="lz-nsub">Sai câu này? Xem lại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-3-cdn">Bài 9.3</a> (Demo 2–3 &amp; Mục 4: sửa <code>nginx</code> <code>no-store</code> tăng <code>7,8×</code> RPS / giảm <code>1.499×</code> băng thông gốc, bẫy <code>Set-Cookie</code> <code>BYPASS</code>, Tiered Cache giảm <code>240 -&gt; 20</code> lượt gốc [<code>12,0×</code>] / <code>Offload 97,2%</code> / <code>p95</code> giảm <code>5,4×</code>, và phụ phí <code>+4,41 ms</code> URL độc nhất).</div></div></div>
<div class="lz-node"><span class="lz-badge">Câu 7</span><div class="lz-nbody"><div class="lz-ntitle">Hit ratio theo endpoint, Zipf vs benchmark 1 ID giả &amp; k6 4 trạng thái Trước/Nguội/Ấm</div><div class="lz-nsub">Sai câu này? Xem lại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-4-do-cache">Bài 9.4</a> (Demo 1–2: số tổng <code>81,4%</code> che <code>search</code> <code>0,0%</code> / <code>99,2%</code> DB time; 1 ID <code>99,7%</code> vs Zipf nặng tải DB gấp <code>106×</code>; 4 trạng thái Trước <code>59,22</code> / Nguội <code>11,38</code> / Pre-warm20+SF <code>11,52</code> [<code>PoolQ=0</code>] / Ấm <code>2,29 ms</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">Câu 8</span><div class="lz-nbody"><div class="lz-ntitle">Cache ấm che SQL chậm (mean_exec_time + cache=0) &amp; khi nào Redis làm chậm hơn</div><div class="lz-nsub">Sai câu này? Xem lại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-4-do-cache">Bài 9.4</a> (Demo 3A &amp; 3B: A1 ấm <code>1,99 ms</code> che <code>Seq Scan</code> <code>24,94 ms</code> -&gt; A2 nguội <code>20,60 ms</code> [<code>10,4×</code>] vs có index A3 <code>6,86</code> &amp; A4 <code>2,59 ms</code>; B2 hit <code>6,6%</code> làm câu PK <code>0,91 ms</code> chậm hơn <code>+41,8%</code> kèm <code>239</code> lần đẩy khoá).</div></div></div>
</div>

<div class="pitfall co-tieu-de">
<p><strong>Bẫy — Tưởng cache là "bật lên rồi quên" mà không kiểm header hay sửa SQL gốc.</strong> Bốn lỗi âm thầm biến app "có cache" thành sự cố: (1) chỉ đọc <code>next.config.js</code> mà không chạy <code>curl -sI</code> trong khi <code>nginx</code> nuốt <code>Cache-Control</code>, middleware gắn <code>Set-Cookie</code>, <code>Vary: User-Agent</code> làm vỡ khoá, hay <code>?fbclid=</code> đẩy hit ratio CDN xuống <code>0,0%</code>; (2) bật Tiered Cache trước khi sửa <code>DYNAMIC</code>/<code>BYPASS</code>, hoặc bật "Cache Everything + Override Origin" toàn cục trên trang có đăng nhập (lộ PII hoặc mở cửa cho Web Cache Deception trên <code>/avatar.css</code>); (3) giấu câu <code>Seq Scan</code> 25 ms thiếu index sau lớp cache ấm <code>97,8%</code> khiến nó chìm dưới đáy <code>pg_stat_statements</code> <code>total_exec_time</code> cho tới khi restart Redis đẩy <code>p95</code> nổ <code>10,4×</code>; và (4) bọc mù Redis cho câu tra khoá chính có index <code>0,91 ms</code> độ phân tán cao (<code>6,6%</code> hit -&gt; <code>p95</code> chậm thêm <code>+41,8%</code> + <code>239</code> lần đẩy khoá LRU).</p>
</div>

<div class="pitfall co-tieu-de">
<p><strong>Bẫy — Tin số trung bình đẹp mắt, benchmark 1 ID giả và code Redis đồng thời ngây thơ.</strong> Bốn ảo giác đo đạc và đồng thời dễ đánh lừa kỹ sư: (1) ăn mừng <code>GLOBAL_HIT_RATIO=81,4%</code> (khi <code>search</code> đang <code>0,0%</code> HIT ăn <code>99,2%</code> thời gian DB) hoặc ăn mừng <code>92%</code> HIT hạ <code>p50</code> <code>16,5×</code> mà quên <code>p95</code> vẫn kẹt ở <code>23,11 ms</code> (vì <code>8% &gt; 5%</code>); (2) đo API có cache bằng đúng 1 ID cứng (<code>99,7%</code> HIT, che mất <code>106×</code> tải DB thực tế của Zipf) hoặc bỏ qua pha Khởi động nguội; (3) tưởng Local Singleflight gom được tải giữa nhiều container Docker, mở khoá Redis bằng <code>DEL</code> trơn, chờ bằng <code>while(true)</code> vô hạn, hay xoá nhóm khoá bằng <code>KEYS *</code> trên Redis đơn luồng; và (4) quên rằng ngay cả ở <code>100%</code> Redis HIT, 40 lệnh <code>GET</code> nối tiếp (chậm hơn <code>MGET</code> <code>2,2×</code>) hay blob <code>403 KB</code> <code>JSON.parse</code> (<code>p99=15,17 ms</code>) vẫn phá nát độ trễ đuôi.</p>
</div>

<h3>Học tiếp từ đây</h3>
<p>Đạt từ 7/8 trở lên là bạn đã làm chủ trọn vẹn hiệu năng cache &amp; CDN — từ chọn đúng tầng trong 5 tầng cache, kiến trúc biên an toàn không rò rỉ PII, dập stampede đa container trong Redis, kiểm toán Cloudflare bằng <code>curl -sI</code> và Tiered Cache cho tới đo trước/sau nguội vs ấm có kỷ luật. Hãy áp dụng trọn bộ lên dự án của bạn ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-5-lab">9.5 — 🧪 Lab chương 9 + 🛠 Mốc dự án 9</a>, rồi đi xuống tầng máy chủ, container và đường mạng ở Chương 10: <a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-1-60-giay">10.1 — Hiệu năng Linux trong 60 giây: uptime, vmstat, iostat, pidstat, sar</a>. Nếu đang chuẩn bị phỏng vấn backend hoặc hạ tầng, hãy ghép chương này với <a href="/roadmap/backend">Lộ trình Backend</a> và <a href="/roadmap/devops">Lộ trình DevOps</a>. Nếu dưới 6/8, hãy đọc kỹ phần giải thích của từng câu sai, mở lại bài tương ứng trong bản đồ ôn phía trên rồi làm lại bài kiểm tra.</p>
<p><strong>Các bài nền tảng ở khoá khác nối trực tiếp với Chương 9:</strong></p>
<ul>
<li><strong>Cache HTTP, CDN, nginx &amp; kho object:</strong> <a href="/courses/api-design/learn?lessonSlug=api-9-1-cache">API Design 9.1</a>, <a href="/courses/api-design/learn?lessonSlug=api-9-1-server-cache">API Design 9.2</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-12-4-cdn-tep-tinh">Deploy VPS 12.4</a>, <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-8-1-cdn">Networking 8.1</a>, <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-8-2-cache-dung">Networking 8.2</a>, <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-8-3-nginx-nuot-header">Networking 8.3</a>, <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-8-4-gioi-han-cdn">Networking 8.4</a>, <a href="/courses/nginx/learn?lessonSlug=nginx-4-2-etag-va-bo-dem">Nginx 4.2</a>, <a href="/courses/nginx/learn?lessonSlug=nginx-5-1-bat-bo-dem">Nginx 5.1</a>, <a href="/courses/nginx/learn?lessonSlug=nginx-5-2-cai-gi-duoc-cache">Nginx 5.2</a>, <a href="/courses/nginx/learn?lessonSlug=nginx-5-3-ai-quyet-dinh-thoi-han">Nginx 5.3</a>, <a href="/courses/nginx/learn?lessonSlug=nginx-5-4-con-giam-dap">Nginx 5.4</a> và <a href="/courses/object-storage/learn?lessonSlug=os-3-2-cache">Object Storage 3.2</a>.</li>
<li><strong>Khuôn Redis, giẫm đạp, Lua, đẩy khoá &amp; cache trong Node.js/Next.js:</strong> <a href="/courses/redis/learn?lessonSlug=rd-6-1-bon-khuon">Redis 6.1</a>, <a href="/courses/redis/learn?lessonSlug=rd-6-2-day-khoa-cu">Redis 6.2</a>, <a href="/courses/redis/learn?lessonSlug=rd-6-3-giam-dap">Redis 6.3</a>, <a href="/courses/redis/learn?lessonSlug=rd-6-4-nhat-quan">Redis 6.4</a>, <a href="/courses/redis/learn?lessonSlug=rd-6-5-do-bo-dem">Redis 6.5</a>, <a href="/courses/redis/learn?lessonSlug=rd-7-3-lua">Redis 7.3</a>, <a href="/courses/redis/learn?lessonSlug=rd-7-5-khoa-phan-tan">Redis 7.5</a>, <a href="/courses/redis/learn?lessonSlug=rd-9-2-day-khoa">Redis 9.2</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-2-cache-aside">Node.js 12.2</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-6-van-hanh-production">Node.js 12.6</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-16-5-ro-ri-bo-nho">Node.js 16.5</a>, <a href="/courses/nextjs/learn?lessonSlug=nextjs-10-2-cache">Next.js 10.2</a>, <a href="/courses/nextjs/learn?lessonSlug=nextjs-10-5-staleness-thuc-te">Next.js 10.5</a> và <a href="/courses/nextjs/learn?lessonSlug=nextjs-12-3-revalidate-sau-ghi">Next.js 12.3</a>.</li>
<li><strong>Bộ đệm PostgreSQL, log CDN, SLO &amp; debug trạng thái cũ:</strong> <a href="/courses/postgresql/learn?lessonSlug=postgresql-10-4-buffers-tinh-chinh">PostgreSQL 10.4</a>, <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-13-3-cdn-proxy">Logs 13.3</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-3-slo-va-toc-do-dot">Observability 9.3</a> và <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-8-3-cache">Debugging 8.3</a>.</li>
<li><strong>Các hướng sẽ học kỹ ở khoá tiếp theo:</strong> chống tấn công phá cache &amp; lũ tầng L7 (<a href="/courses/ddos-protection">/courses/ddos-protection</a>), nhất quán bộ đệm phân tán (<a href="/courses/distributed-systems">/courses/distributed-systems</a>), ứng phó sự cố tầng biên &amp; cache (<a href="/courses/incident-response">/courses/incident-response</a>) và vận hành lưu lượng triệu người dùng ngày cao điểm (<a href="/courses/van-hanh-he-thong-lon">/courses/van-hanh-he-thong-lon</a>).</li>
</ul>

<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — HTTP Caching, Cache-Control, ETag &amp; Vary</span><span class="lc-sub">Tài liệu chuẩn về s-maxage, stale-while-revalidate, private/no-store, ETag/304 và cách Vary hoạt động trên tầng cache dùng chung.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation</span><span class="lc-sub">Tài liệu chính thức về SET NX PX, script Lua, MGET/pipeline, thống kê INFO, chính sách đẩy khoá maxmemory và kỷ luật Redis đơn luồng.</span></span>
</a>
<a class="link-card" href="https://developers.cloudflare.com/support/troubleshooting/http-status-codes/cloudflare-5xx-errors/error-524/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Docs — Lỗi 524 &amp; hành vi tầng biên</span><span class="lc-sub">Tài liệu chính thức của Cloudflare giải thích ngưỡng cắt kết nối máy chủ gốc (~100–125 giây) và cách chẩn đoán giữa biên và gốc.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog — Postmortem sự cố 18/11/2025</span><span class="lc-sub">Báo cáo sự cố thật ở proxy biên minh hoạ vì sao mọi tệp cấu hình tự sinh đều cần chốt kiểm tra và công tắc tắt toàn cục.</span></span>
</a>
<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Grafana k6 Documentation</span><span class="lc-sub">Tài liệu chính thức về scenario mô hình mở constant-arrival-rate, chỉ số Rate tự định nghĩa và tách threshold cho pha nguội vs ấm.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/pgstatstatements.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Docs — pg_stat_statements</span><span class="lc-sub">Tài liệu chính thức hướng dẫn soi cả mean_exec_time lẫn total_exec_time để bắt truy vấn chậm bị che dưới lớp cache ấm 98%.</span></span>
</a>
<a class="link-card" href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Discord Engineering — How Discord Stores Trillions of Messages</span><span class="lc-sub">Case study thực tế về kỹ thuật gom request trùng (request coalescing — cùng nguyên lý singleflight) giúp hạ mạnh p99 đọc/ghi.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 1200,
        "questions": [
          {
            "question": "(Numbers from Lesson 9.1 Demos 1–2 on PostgreSQL 14.19, Redis 8.2.2, Node v26.8.1, macOS arm64, single run; WAN RTT simulated transparently.)\nYou benchmark LabFlow's public room catalog across all five cache layers (16 closed clients, 1,200 ms/layer):\n- Loopback (127.0.0.1): L5 PG shared_buffers (99.86% hit, EXPLAIN 18.311 ms, shared hit=450) = 397.7 RPS, p95=57.27 ms (493 DB hits); L4a Redis = 16,864.8 RPS (42.4x), p95=1.36 ms (0 DB hits); L4b App RAM Buffer = 27,095.7 RPS, p95=0.70 ms; L3 HTTP Reverse Proxy = 25,348.2 RPS, p95=0.77 ms (0 Node hits across 30,427 reqs); L1 Browser = 0.00 ms, 0 KB/s.\n- Simulated WAN RTT (Origin=20 ms, CDN Edge=3 ms): Origin Redis HIT = p95 22.86 ms; Origin 304 ETag = p95 22.44 ms (0 B body); CDN Edge HIT = p95 4.16 ms; Browser HIT = p95 0.01 ms.\n- Demo 2 (Origin=60 ms, TTL=1s across 2 expirations): hard expiry (max-age=1) gives p50=0.38 ms, p99=61.22 ms, max=63.2 ms (origin=3); adding stale-while-revalidate=5 drops p99 50.6x to 1.21 ms, max=2.2 ms (still origin=3).\n- Vary test: omitting Vary: Accept-Encoding serves gzip bytes to an identity client (JSON parse OK=false!); setting Vary: Accept-Encoding hits 49/50 (98.0%, origin=1), whereas Vary: User-Agent across 50 clients collapses to 0/50 (0.0%, origin=50).\nA teammate proposes: (1) spend a week tuning Redis from 1.36 ms to 0.4 ms instead of pushing public pages to CDN/Browser, (2) cache every API response in an unbounded plain JavaScript Map inside Node.js, (3) skip stale-while-revalidate because p50 is already 0.38 ms, and (4) add Vary: User-Agent while omitting Vary: Accept-Encoding.\nWhich evaluation is completely accurate?|||(Số đo từ Bài 9.1 Demo 1–2 trên PostgreSQL 14.19, Redis 8.2.2, Node v26.8.1, macOS arm64, một lần chạy; độ trễ WAN được giả lập minh bạch.)\nBạn đo danh mục phòng công khai LabFlow qua đủ năm tầng cache (16 client đóng, 1.200 ms/tầng):\n- Cục bộ (127.0.0.1): L5 PG shared_buffers (hit 99,86%, EXPLAIN 18,311 ms, shared hit=450) = 397,7 RPS, p95=57,27 ms (493 DB hits); L4a Redis = 16.864,8 RPS (42,4×), p95=1,36 ms (0 DB hits); L4b App RAM Buffer = 27.095,7 RPS, p95=0,70 ms; L3 HTTP Reverse Proxy = 25.348,2 RPS, p95=0,77 ms (0 lượt chạm Node trong 30.427 req); L1 Browser = 0,00 ms, 0 KB/s.\n- Giả lập RTT WAN (Origin=20 ms, CDN Edge=3 ms): Origin Redis HIT = p95 22,86 ms; Origin 304 ETag = p95 22,44 ms (body 0 B); CDN Edge HIT = p95 4,16 ms; Browser HIT = p95 0,01 ms.\n- Demo 2 (Origin=60 ms, TTL=1s qua 2 mốc hết hạn): hết hạn cứng (max-age=1) cho p50=0,38 ms, p99=61,22 ms, max=63,2 ms (origin=3); thêm stale-while-revalidate=5 hạ p99 giảm 50,6× còn 1,21 ms, max=2,2 ms (vẫn origin=3).\n- Kiểm thử Vary: thiếu Vary: Accept-Encoding khiến client identity nhận byte gzip hỏng (JSON parse OK=false!); đúng Vary: Accept-Encoding đạt 49/50 (98,0%, origin=1), còn Vary: User-Agent qua 50 client rơi về 0/50 (0,0%, origin=50).\nĐồng đội đề xuất: (1) dành cả tuần ép Redis từ 1,36 ms xuống 0,4 ms thay vì đẩy trang công khai ra CDN/Browser, (2) nhét mọi phản hồi API vào một Map JavaScript không giới hạn trong RAM Node.js, (3) bỏ stale-while-revalidate vì p50 đã 0,38 ms, và (4) đặt Vary: User-Agent rồi bỏ Vary: Accept-Encoding.\nĐánh giá nào hoàn toàn CHÍNH XÁC?",
            "options": [
              "Tuning Redis from 1.36 ms to 0.4 ms cuts WAN user latency in half because Origin 304 ETag (22.44 ms) proves RTT is negligible; an unbounded Node Map is safe on a 6 GB VPS; and Vary: User-Agent improves compression safety without hurting CDN hit ratio.|||Ép Redis từ 1,36 ms xuống 0,4 ms cắt đôi độ trễ WAN của người dùng vì Origin 304 ETag (22,44 ms) chứng minh RTT không đáng kể; một Map Node không giới hạn an toàn trên VPS 6 GB; và Vary: User-Agent giúp an toàn nén mà không làm tụt tỉ lệ trúng CDN.",
              "Keep L5 PG shared_buffers as your only cache whenever hit ratio reaches 99.86% because RAM reads cost zero CPU; skip stale-while-revalidate because it doubles origin calls from 3 to 6; and omit Vary: Accept-Encoding so gzip and identity clients share one cache entry cleanly.|||Giữ L5 PG shared_buffers làm tầng cache duy nhất miễn hit ratio đạt 99,86% vì đọc RAM không tốn CPU; bỏ stale-while-revalidate vì nó tăng gấp đôi lượt gọi origin từ 3 lên 6; và bỏ Vary: Accept-Encoding để client gzip và identity dùng chung gọn một bản ghi cache.",
              "Reject all four: CDN/Browser cuts WAN p95 from ~22.9 ms to 0.01–4.16 ms while offloading VPS; avoid unbounded Node Maps (OOM exit 137); use stale-while-revalidate to erase p99 cliffs (61.22 -> 1.21 ms, same 3 origin calls); set Vary: Accept-Encoding (not User-Agent, 0% hit).|||Bác cả bốn: CDN/Browser hạ p95 WAN từ ~22,9 ms còn 0,01–4,16 ms và gỡ tải VPS; cấm Map Node không giới hạn (OOM exit 137); dùng stale-while-revalidate xoá vách đá p99 (61,22 -> 1,21 ms, vẫn 3 lượt origin); đặt Vary: Accept-Encoding (cấm User-Agent, 0% hit).",
              "Origin 304 ETag eliminates the 20 ms WAN RTT completely because the response body is 0 bytes; L3 HTTP Reverse Proxy still hits Node.js on every request to validate headers; and stale-while-revalidate only helps p50 while leaving p99 stuck at 61.22 ms.|||Origin 304 ETag xoá hoàn toàn 20 ms RTT WAN vì phần thân phản hồi là 0 byte; L3 HTTP Reverse Proxy vẫn chạm Node.js trên mọi lượt để kiểm header; và stale-while-revalidate chỉ giúp p50 còn p99 vẫn kẹt ở 61,22 ms."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right (Lesson 9.1 Demos 1–2, Sections 1–2): (1) Even when Origin Redis answers in 1.36 ms (42.4x faster than PG's 57.27 ms) or returns 304 ETag with 0 bytes, a user 20 ms away still pays ~22.44–22.86 ms WAN RTT — shaving 0.9 ms off Redis is invisible, whereas CDN Edge HIT (4.16 ms) and Browser HIT (0.01 ms) slash latency AND offload the VPS completely (just as L3 proxy served 30,427 reqs with 0 Node hits); (2) An unbounded in-process JS Map without strict LRU caps leaks RAM until Linux OOM kills the container with exit 137 (real hazard on a 6 GB VPS like cuongthai.com); (3) Hard expiry lets p50 look spotless (0.38 ms) while unlucky users hitting the expiry boundary suffer a 61.22 ms p99 cliff — stale-while-revalidate=5 serves stale instantly and refreshes asynchronously, dropping p99 50.6x to 1.21 ms with the EXACT same 3 origin calls; and (4) Omitting Vary: Accept-Encoding corrupts identity clients with gzip bytes (JSON parse OK=false), while Vary: User-Agent shatters the cache key across browser strings (0/50 = 0.0% hit vs 49/50 = 98.0% with Vary: Accept-Encoding). B is the most tempting trap: trusting PG shared_buffers 99.86% hit (which still spends 18.311 ms of SQL/CPU per query -> only 397.7 RPS!) and assuming stale-while-revalidate increases origin load.|||C đúng (Bài 9.1 Demo 1–2, Mục 1–2): (1) Dù Redis tại gốc trả lời trong 1,36 ms (nhanh hơn PG 42,4×) hay 304 ETag trả 0 byte thân, người dùng cách VPS 20 ms vẫn tốn ~22,44–22,86 ms RTT WAN — rút 0,9 ms ở Redis gần như vô hình, trong khi CDN Edge HIT (4,16 ms) và Browser HIT (0,01 ms) vừa hạ độ trễ vừa gỡ tải hoàn toàn cho VPS (như L3 proxy phục vụ 30.427 lượt với 0 lượt chạm Node); (2) Một Map JS không có trần LRU trong RAM Node.js sẽ phình dần tới lúc OOM killer giết container với mã exit 137 (rủi ro có thật trên VPS 6 GB như cuongthai.com); (3) Hết hạn cứng làm p50 trông đẹp (0,38 ms) nhưng khách chạm đúng mốc hết hạn dính vách đá p99 = 61,22 ms — stale-while-revalidate=5 trả tạm bản cũ tức thì rồi làm mới ngầm, hạ p99 giảm 50,6× còn 1,21 ms với ĐÚNG 3 lượt gọi origin như cũ; và (4) Thiếu Vary: Accept-Encoding làm client identity nhận nhầm byte gzip (JSON parse OK=false), còn Vary: User-Agent làm vỡ khoá cache hoàn toàn (0/50 = 0,0% so với 49/50 = 98,0% khi đặt Vary: Accept-Encoding). B là bẫy hấp dẫn nhất: nhìn PG shared_buffers 99,86% hit tưởng đã nhanh (dù vẫn tốn 18,311 ms CPU/SQL mỗi lượt -> chỉ 397,7 RPS!) và tưởng nhầm stale-while-revalidate làm tăng số lượt gọi origin."
          },
          {
            "question": "(Numbers from Lesson 9.1 Demo 3 on Node v26.8.1, macOS arm64, Public shell=37.3 KB, 16 clients rotating 3 accounts, 1,200 ms, single run.)\nYou audit edge caching on an endpoint that combines a 37.3 KB public lesson body with 130 bytes of per-user progress read from Cookie:\n- Part A (buggy mixed URL /api/course-mixed-buggy cached at edge): Minh calls first -> X-Edge-Cache=MISS (receives minh.se1801@sv.example); Hoa calls right after -> X-Edge-Cache=HIT and receives Minh's email (PII leak!).\n- Part B (Web Cache Deception): origin omits Cache-Control on /api/account/me and uses loose prefix routing; victim Minh clicks /api/account/me/avatar.css (with Cookie) -> X-Edge-Cache=MISS; an unauthenticated attacker fetches the exact same URL (NO Cookie) -> X-Edge-Cache=HIT and steals Minh's name, email, and quota=45!\n- Part C (load test, 0 leaks): (1) Mixed endpoint with Cache-Control: private, no-store -> 1,241.5 RPS, p95=14.90 ms, DB_nang=1,504, Origin_BW=54.94 MB; (2) Split architecture (Public Shell 37.3 KB cached at CDN + tiny Private Overlay 130 B with private, no-store) -> 5,229.9 RPS (4.2x), p95=4.31 ms (3.5x), DB_nang=16, Origin_BW=1.29 MB (42.7x less bandwidth).\nA teammate suggests fixing Part A and B simply by keeping one mixed URL with Vary: Cookie on CDN, skipping Cache-Control on /api/account/me because 'CDNs never cache JSON', and ignoring why DB_nang was still 16 in Part C.\nWhich architecture and security decision is completely accurate?|||(Số đo từ Bài 9.1 Demo 3 trên Node v26.8.1, macOS arm64, Vỏ công khai=37,3 KB, 16 client xoay vòng 3 tài khoản, 1.200 ms, một lần chạy.)\nBạn kiểm toán cache biên trên một endpoint trộn 37,3 KB nội dung bài học công khai với 130 byte tiến độ cá nhân đọc từ Cookie:\n- Phần A (URL trộn lỗi /api/course-mixed-buggy được cache ở biên): Minh gọi trước -> X-Edge-Cache=MISS (nhận minh.se1801@sv.example); Hoa gọi ngay sau -> X-Edge-Cache=HIT và nhận trọn email của Minh (rò rỉ PII!).\n- Phần B (Web Cache Deception): origin bỏ trống Cache-Control trên /api/account/me và định tuyến lỏng; nạn nhân Minh bấm /api/account/me/avatar.css (có Cookie) -> X-Edge-Cache=MISS; kẻ tấn công gọi đúng URL đó (KHÔNG có Cookie) -> X-Edge-Cache=HIT và lấy gọn họ tên, email cùng quota=45 của Minh!\n- Phần C (đo tải, 0 rò rỉ): (1) Trộn chung đặt Cache-Control: private, no-store -> 1.241,5 RPS, p95=14,90 ms, DB_nang=1.504, Origin_BW=54,94 MB; (2) Tách Vỏ công khai 37,3 KB cache ở CDN + Lớp cá nhân 130 B đặt private, no-store -> 5.229,9 RPS (4,2×), p95=4,31 ms (3,5×), DB_nang=16, Origin_BW=1,29 MB (giảm 42,7× băng thông).\nĐồng đội đề xuất sửa Phần A và B bằng cách giữ nguyên một URL trộn kèm Vary: Cookie trên CDN, bỏ trống Cache-Control trên /api/account/me vì 'CDN không bao giờ cache JSON', và bỏ qua chuyện vì sao DB_nang vẫn bằng 16 ở Phần C.\nQuyết định kiến trúc và bảo mật nào hoàn toàn CHÍNH XÁC?",
            "options": [
              "Split into Public Shell (edge cached) + Private Overlay (private, no-store) for 4.2x RPS and 42.7x less egress with 0 leaks; stop Web Cache Deception with 3 layers (default private, no-store, strict 404 on /avatar.css, explicit public CDN paths); and note DB_nang=16 is a cold stampede.|||Tách Vỏ công khai (cache biên) + Lớp cá nhân (private, no-store) để tăng 4,2× RPS và giảm 42,7× băng thông với 0 rò rỉ; chặn Web Cache Deception bằng 3 lớp (mặc định private, no-store, trả 404 chặt cho /avatar.css, đường dẫn CDN công khai tường minh); và nhận ra DB_nang=16 là stampede lạnh.",
              "Keep the single mixed URL and add Vary: Cookie at the CDN so every logged-in student gets a fast shared edge cache with 98% hit ratio; omit Cache-Control on /api/account/me because Cloudflare refuses to cache any response containing JSON; and ignore trailing /avatar.css segments in Express routing.|||Giữ một URL trộn và thêm Vary: Cookie ở CDN để mỗi sinh viên đăng nhập đều đạt tỉ lệ trúng 98% ở biên; bỏ trống Cache-Control trên /api/account/me vì Cloudflare từ chối cache mọi phản hồi chứa JSON; và cứ bỏ qua phần đuôi /avatar.css trong định tuyến Express.",
              "Never split Public Shell from Private Overlay because making two HTTP requests always lowers throughput compared to one private, no-store request; fix Web Cache Deception only by renaming the session cookie header; and treat DB_nang=16 as proof that edge caching failed completely.|||Không tách Vỏ công khai khỏi Lớp cá nhân vì gọi hai request HTTP luôn làm tụt thông lượng hơn một request private, no-store; sửa Web Cache Deception chỉ bằng cách đổi tên cookie phiên; và coi DB_nang=16 là bằng chứng cache biên đã thất bại hoàn toàn.",
              "Cache the mixed response at the edge with Cache-Control: public, max-age=5 so any cross-user PII leak lasts at most 5 seconds; allow loose /api/account/me/* prefix matching for convenience; and store user session profiles in CDN cache while keeping course markdown uncached on PostgreSQL.|||Cache phản hồi trộn ở biên với Cache-Control: public, max-age=5 để nếu có rò rỉ PII giữa hai người dùng thì chỉ kéo dài tối đa 5 giây; giữ định tuyến lỏng /api/account/me/* cho tiện; và lưu hồ sơ phiên người dùng ở CDN còn nội dung bài học công khai thì để PostgreSQL tự đọc."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right (Lesson 9.1 Demo 3, Sections 3–4): (1) Never cache per-user data at a shared edge layer (CDN/nginx), and never rely on Vary: Cookie on a CDN (each user has a unique cookie so hit ratio collapses AND a misconfigured rule still risks cross-user leaks). Splitting into a 37.3 KB cacheable Public Shell + a 130 B private, no-store Private Overlay boosted RPS 4.2x (1,241.5 -> 5,229.9), cut p95 3.5x (14.90 -> 4.31 ms), and slashed origin bandwidth 42.7x (54.94 -> 1.29 MB) with 0 PII leaks; (2) Defense in depth against Web Cache Deception requires ALL THREE controls: middleware defaulting every authenticated route to Cache-Control: private, no-store, strict exact-path routing returning 404 for unexpected trailing suffixes like /avatar.css (never rely on 'CDN won't cache JSON' when the URL ends in .css!), and CDN cache rules scoped to explicit public paths instead of blind file-extension wildcards; and (3) DB_nang dropped from 1,504 to 16 (not 1) because all 16 cold clients hit the uncached shell simultaneously before the first 8 ms origin fill returned — the exact cache stampede problem tackled in Lesson 9.2! C is the most tempting trap: believing 'two HTTP requests are always slower than one', when Demo 3 Part C proved the split beats the single uncacheable request by 4.2x RPS and 42.7x origin bandwidth.|||A đúng (Bài 9.1 Demo 3, Mục 3–4): (1) Tuyệt đối không cache dữ liệu theo người dùng ở tầng dùng chung (CDN/nginx), và không trông cậy vào Vary: Cookie trên CDN (mỗi người một cookie nên tỉ lệ trúng tụt thê thảm mà vẫn tiềm ẩn rủi ro rò rỉ nếu luật lệch). Kiến trúc tách Vỏ công khai 37,3 KB cache ở biên + Lớp cá nhân 130 B đặt private, no-store tăng RPS 4,2× (1.241,5 -> 5.229,9), giảm p95 3,5× (14,90 -> 4,31 ms) và giảm băng thông VPS tới 42,7× (54,94 -> 1,29 MB) với 0 rò rỉ PII; (2) Phòng thủ nhiều lớp chống Web Cache Deception đòi hỏi ĐỦ BA chốt: middleware mặc định gắn Cache-Control: private, no-store cho mọi route đăng nhập, định tuyến khớp chính xác trả 404 cho đuôi thừa như /avatar.css (đừng tin 'CDN không cache JSON' khi URL kết thúc bằng .css!), và luật cache CDN chỉ áp lên đường dẫn công khai tường minh thay vì gom mù theo đuôi tệp; và (3) DB_nang giảm từ 1.504 xuống 16 (chứ chưa về 1) vì 16 client lạnh ập vào vỏ công khai cùng lúc trước khi lượt gốc 8 ms đầu tiên kịp điền cache — đúng hiện tượng cache stampede sẽ giải ở Bài 9.2! C là bẫy hấp dẫn nhất: nghĩ máy móc rằng 'hai request HTTP luôn chậm hơn một', trong khi Demo 3 Phần C chứng minh tách vỏ công khai thắng 4,2× RPS và giảm 42,7× băng thông gốc."
          },
          {
            "question": "(Numbers from Lesson 9.2 Demos 1–2 on 3 Express instances -> Redis 8.2.2 -> PG 14.19 pool max=6, Node v26.8.1, macOS arm64, single run.)\nYou test cache stampede, invalidation races, write ratios, and TTL jitter on LabFlow:\n- Demo 1 (60 concurrent clients, 3.2 s across 3 TTL=1000 ms expirations, SQL=29.477 ms):\n  1. Naive cache-aside: DB sql=120, PoolQ=54, p50=3.04 ms, p99=216.93 ms, max=590.1 ms.\n  2. Local Singleflight (3 instances): DB sql=9 (3x3), PoolQ=0, p99=35.77 ms, max=39.2 ms.\n  3. Two-layer Local Map + Redis SET NX PX + Lua unlock: DB sql=3 (40x fewer!), PoolQ=0, p95=3.66 ms, p99=29.57 ms.\n  4. Redis SWR (staleAt + async refresh): DB sql=3, STALE=332, p99=3.84 ms (56.6x better!), max=5.0 ms (118x better!).\n- Demo 2A1 (Invalidation race): Reader A misses -> reads PG v1 (seats=30), stalls 20 ms -> Writer B commits PG v2 (seats=29) + DEL -> Reader A wakes up and SETs v1 with EX 60 (poisoning cache 60 s!). Fixed with Lua version-guard (accepted=0).\n- Demo 2A2 (10 hot rooms, write ratio sweep): 0% write = 100.0% HIT, p95=0.25 ms; 5% write + DEL = 86.1% HIT, p95=1.45 ms (5.8x); 35% write + DEL = 55.7% HIT, p95=2.92 ms (11.7x, 6,282 DELs).\n- Demo 2B (300 keys): fixed PX 1000 -> peak DB/100ms=176, p99=5.30 ms (max=7.5 ms) vs jitter 1000..1900 ms -> peak DB/100ms=36 (4.9x lower!), p99=1.63 ms (max=3.2 ms).\nA teammate says: 'Local Singleflight alone caps DB queries to 1 per expiry across all 3 containers; unlock Redis locks with plain redis.del(lockKey) and an infinite while(true) wait loop; invalidate groups with KEYS labflow:room:*; and use identical fixed TTLs so keys expire cleanly together.'\nWhich engineering response is completely accurate?|||(Số đo từ Bài 9.2 Demo 1–2 trên 3 container Express -> Redis 8.2.2 -> PG 14.19 pool max=6, Node v26.8.1, macOS arm64, một lần chạy.)\nBạn đo cache stampede, lỗi đua invalidation, tỉ lệ ghi và TTL jitter trên LabFlow:\n- Demo 1 (60 client đồng thời, 3,2 s qua 3 mốc hết hạn TTL=1000 ms, SQL=29,477 ms):\n  1. Cache-aside không khoá (naive): DB sql=120, PoolQ=54, p50=3,04 ms, p99=216,93 ms, max=590,1 ms.\n  2. Local Singleflight (3 container): DB sql=9 (3×3), PoolQ=0, p99=35,77 ms, max=39,2 ms.\n  3. Hai lớp Local Map + Redis SET NX PX + mở khoá Lua: DB sql=3 (giảm 40×!), PoolQ=0, p95=3,66 ms, p99=29,57 ms.\n  4. Redis SWR (staleAt + làm mới ngầm): DB sql=3, STALE=332, p99=3,84 ms (giảm 56,6×!), max=5,0 ms (giảm 118×!).\n- Demo 2A1 (Lỗi đua invalidation): Reader A trượt -> đọc PG v1 (seats=30), trễ 20 ms -> Writer B commit PG v2 (seats=29) + DEL -> Reader A tỉnh dậy SET đè v1 với EX 60 (đầu độc cache 60 giây!). Sửa bằng Lua kiểm phiên bản (accepted=0).\n- Demo 2A2 (10 phòng nóng, quét tỉ lệ ghi): 0% ghi = 100,0% HIT, p95=0,25 ms; 5% ghi + DEL = 86,1% HIT, p95=1,45 ms (5,8×); 35% ghi + DEL = 55,7% HIT, p95=2,92 ms (11,7×, 6.282 DEL).\n- Demo 2B (300 khoá): PX 1000 cố định -> đỉnh DB/100ms=176, p99=5,30 ms (max=7,5 ms) vs jitter 1000..1900 ms -> đỉnh DB/100ms=36 (giảm 4,9×!), p99=1,63 ms (max=3,2 ms).\nĐồng đội nói: 'Chỉ cần Local Singleflight là gom về đúng 1 query DB mỗi mốc hết hạn trên cả 3 container; mở khoá Redis bằng redis.del(lockKey) trơn kèm vòng while(true) chờ vô hạn; xoá nhóm khoá bằng KEYS labflow:room:*; và đặt TTL cố định giống nhau để cả 300 khoá hết hạn đồng bộ.'\nPhản hồi kỹ thuật nào hoàn toàn CHÍNH XÁC?",
            "options": [
              "Local Singleflight shares memory automatically across Docker containers so DB sql drops from 120 to 3 without Redis SET NX; plain redis.del(lockKey) is always safe whenever lock TTL is 2,000 ms; and KEYS labflow:room:* runs in a background thread so it never stalls other Redis commands.|||Local Singleflight tự chia sẻ bộ nhớ giữa các container Docker nên DB sql tự giảm từ 120 xuống 3 mà không cần Redis SET NX; redis.del(lockKey) trơn luôn an toàn miễn TTL khoá là 2.000 ms; và KEYS labflow:room:* chạy ở luồng nền nên không bao giờ làm đứng lệnh Redis khác.",
              "Always run DEL BEFORE committing to PostgreSQL to eliminate the stale-cache race without Lua; keep fixed PX 1000 TTLs across all 300 keys so DB load arrives in predictable waves (176 queries/100 ms); and cache-aside with DEL stays 99% effective even at 35% write ratio.|||Luôn gọi DEL TRƯỚC khi commit xuống PostgreSQL để xoá lỗi đua dữ liệu cũ mà không cần Lua; giữ TTL cố định PX 1000 cho cả 300 khoá để tải DB dồn thành đợt dễ đoán (176 truy vấn/100 ms); và cache-aside kèm DEL vẫn đạt 99% hiệu quả ngay cả ở tỉ lệ ghi 35%.",
              "Use Redis SWR for strict financial balances because serving 332 stale reads is harmless for money; replace bounded retry loops with infinite while(true) polling so losing requests never hit PostgreSQL; and skip Local Singleflight once Redis SET NX is enabled across containers.|||Dùng Redis SWR cho số dư tiền tệ chặt chẽ vì trả 332 lượt dữ liệu cũ không hại gì cho tiền; thay vòng lặp thử lại có giới hạn bằng while(true) vô hạn để request thua khoá không bao giờ chạm PostgreSQL; và bỏ Local Singleflight ngay khi đã bật Redis SET NX giữa các container.",
              "Reject all four: layer Local Map + Redis SET NX PX + Lua token unlock with bounded retries (or SWR for 3.84 ms p99 when brief staleness is OK) since Local alone sends 9 SQL; add TTL jitter (peak 176 -> 36); guard stale writes with Lua versions; and never run KEYS * on single-threaded Redis.|||Bác cả bốn: ghép Local Map + Redis SET NX PX + mở khoá Lua so khớp token kèm trần thử lại (hoặc SWR đạt p99 3,84 ms khi chịu được trễ tươi ngắn) vì riêng Local vẫn gửi 9 SQL; thêm TTL jitter (đỉnh 176 -> 36); chặn ghi đè cũ bằng Lua kiểm phiên bản; và cấm KEYS * trên Redis đơn luồng."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right (Lesson 9.2 Demos 1–2, Sections 2–3): (1) Each container has its own process RAM, so Local Singleflight reduces 120 -> 9 queries across 3 containers (3x3); layering Local Map + distributed Redis SET NX PX drops it to 3 (40x fewer, PoolQ=0), and you MUST unlock atomically via a Lua compare-and-delete token script (plain DEL can accidentally delete another container's lock if your query outlived the lock TTL!) AND cap retries so a crashed lock holder cannot hang Node forever. When brief staleness is acceptable (catalogs/feeds, NOT strict balances/inventory!), Redis SWR cuts p99 56.6x to 3.84 ms (max 5.0 ms, 118x); (2) Even DEL-after-commit suffers the stale-cache race when a slow Reader A writes v1 after Writer B commits v2 + DEL — solve it with a monotonic version check inside Lua (accepted=0), and note that rising write ratios (0% -> 5% -> 35%) steadily erode cache-aside hit ratio (100% -> 86.1% -> 55.7%) and push p95 up 11.7x; (3) Fixed TTL across 300 keys creates synchronized expiry storms (peak 176 DB queries/100 ms), whereas jitter (1000..1900 ms) flattens peaks 4.9x to 36; and (4) Redis executes commands on a single main thread, so KEYS * freezes the entire instance — use versioned namespace prefixes (INCR ver), exact key sets, or offline SCAN. A is the most tempting trap: forgetting that Docker containers don't share JS Map memory, that plain DEL can unlock a neighbor's lock, and that KEYS * blocks single-threaded Redis.|||D đúng (Bài 9.2 Demo 1–2, Mục 2–3): (1) Mỗi container có RAM tiến trình riêng, nên Local Singleflight giảm 120 -> 9 câu qua 3 container (3×3); ghép hai lớp Local Map + Redis SET NX PX mới hạ tiếp về đúng 3 câu (giảm 40×, PoolQ=0), và BẮT BUỘC mở khoá nguyên tử bằng script Lua so khớp token (DEL trơn có thể xoá nhầm khoá của container B nếu truy vấn của A chạy lố TTL khoá!) KÈM trần số lần thử lại để tiến trình chết không treo cả server. Khi nghiệp vụ chịu được độ trễ tươi ngắn (danh mục/bảng tin, KHÔNG dùng cho số dư tiền!), Redis SWR hạ p99 giảm 56,6× còn 3,84 ms (max 5,0 ms, giảm 118×); (2) Ngay cả DEL sau commit vẫn dính lỗi đua khi Reader A chậm ghi đè v1 sau lúc Writer B đã commit v2 + DEL — chặn bằng Lua kiểm phiên bản đơn điệu (accepted=0), đồng thời nhớ tỉ lệ ghi tăng (0% -> 5% -> 35%) ăn mòn hit ratio (100% -> 86,1% -> 55,7%) và đẩy p95 tăng 11,7×; (3) TTL cố định cho 300 khoá tạo bão hết hạn đồng loạt (đỉnh 176 query/100 ms), còn thêm jitter (1000..1900 ms) san phẳng đỉnh giảm 4,9× còn 36; và (4) Redis chạy lệnh trên một luồng chính, nên KEYS * làm đóng băng toàn bộ máy chủ — hãy dùng tiền tố phiên bản (INCR ver), tập khoá cụ thể hoặc SCAN ngoài luồng chính. A là bẫy hấp dẫn nhất: quên rằng các container Docker không dùng chung RAM Map, DEL trơn có thể xoá nhầm khoá của container khác, và KEYS * chặn đứng Redis đơn luồng."
          },
          {
            "question": "(Numbers from Lesson 9.2 Demo 3 on PostgreSQL 14.19 90,000 bookings, Redis 8.2.2, Node v26.8.1, macOS arm64, open-model fixed arrival rate, single run.)\nYou measure end-to-end latency under an open-model load generator (no coordinated omission):\n- Part A (hit-ratio cliff, 200 req @ 120 RPS):\n  0% HIT -> mean=23.58 ms, p50=22.49 ms, p95=31.59 ms, p99=40.49 ms.\n  80% HIT -> mean=5.45 ms, p50=1.68 ms, p95=22.12 ms, p99=24.66 ms.\n  92% HIT -> mean=3.23 ms (7.3x faster), p50=1.36 ms (16.5x faster), YET p95=23.11 ms, p99=30.46 ms!\n  98% HIT -> p95 drops 10.7x to 2.96 ms, YET p99 stays 21.07 ms!\n  99.5% HIT -> p95=2.82 ms, p99 drops to 5.58 ms.\n- Part B (Amdahl's Law on 2-stage /api/v1/dashboard @ 80 RPS): No cache p95=34.36 ms -> Cache Stage 1 only p95=5.69 ms (6.0x) -> Fix/cache both stages p95=3.77 ms (9.1x).\n- Part C (100% Redis HIT @ 150 RPS): 40 sequential redis.get() = p95 6.49 ms (p99=10.99 ms) vs 1 redis.mget(40 keys) = p95 2.91 ms (2.2x faster, p99=6.39 ms) vs 1 GET 403 KB blob + JSON.parse = p95 4.58 ms (p99=15.17 ms).\nA teammate reports '92% hit ratio cut our average latency 7.3x so p95 SLO is guaranteed' and assumes 100% Redis HIT can never hurt p95/p99 regardless of command count or payload size.\nWhich diagnosis is completely accurate?|||(Số đo từ Bài 9.2 Demo 3 trên PostgreSQL 14.19 90.000 lượt đặt, Redis 8.2.2, Node v26.8.1, macOS arm64, tải mô hình mở nhịp cố định, một lần chạy.)\nBạn đo độ trễ toàn đường đi dưới máy phát tải mô hình mở (tránh coordinated omission):\n- Phần A (ngưỡng gãy tỉ lệ trúng, 200 req @ 120 RPS):\n  0% HIT -> mean=23,58 ms, p50=22,49 ms, p95=31,59 ms, p99=40,49 ms.\n  80% HIT -> mean=5,45 ms, p50=1,68 ms, p95=22,12 ms, p99=24,66 ms.\n  92% HIT -> mean=3,23 ms (nhanh 7,3×), p50=1,36 ms (nhanh 16,5×), NHƯNG p95=23,11 ms, p99=30,46 ms!\n  98% HIT -> p95 rơi 10,7× xuống 2,96 ms, NHƯNG p99 vẫn 21,07 ms!\n  99,5% HIT -> p95=2,82 ms, p99 rơi xuống 5,58 ms.\n- Phần B (Định luật Amdahl trên /api/v1/dashboard 2 chặng @ 80 RPS): Không cache p95=34,36 ms -> Chỉ cache Chặng 1 p95=5,69 ms (6,0×) -> Xử lý cả 2 chặng p95=3,77 ms (9,1×).\n- Phần C (100% Redis HIT @ 150 RPS): 40 lệnh redis.get() nối tiếp = p95 6,49 ms (p99=10,99 ms) vs 1 lệnh redis.mget(40 keys) = p95 2,91 ms (nhanh 2,2×, p99=6,39 ms) vs 1 GET blob 403 KB + JSON.parse = p95 4,58 ms (p99=15,17 ms).\nĐồng đội báo cáo 'tỉ lệ trúng 92% đã hạ độ trễ trung bình 7,3× nên SLO p95 chắc chắn đạt' và tin rằng 100% Redis HIT không bao giờ làm chậm p95/p99 bất kể số lệnh hay cỡ payload.\nChẩn đoán nào hoàn toàn CHÍNH XÁC?",
            "options": [
              "Once hit ratio exceeds 80%, both p95 and p99 automatically drop to Redis speed (~1.5 ms); 40 sequential redis.get() calls match 1 redis.mget() on a real VPC network because TCP pipelines automatically; and a 403 KB JSON.parse runs off the Node.js event loop thread.|||Khi hit ratio vượt 80%, cả p95 lẫn p99 tự động rơi về tốc độ Redis (~1,5 ms); 40 lệnh redis.get() nối tiếp ngang ngửa 1 lệnh redis.mget() trên mạng VPC thật vì TCP tự pipeline; và JSON.parse 403 KB chạy ngoài luồng event loop Node.js.",
              "Percentile math dictates the cliff: p95 only drops above 95% HIT (92% still leaves 8% misses at 23.11 ms PG) and p99 needs >99% HIT; Amdahl caps gains if Stage 2 stays uncached; and at 100% HIT, batch via MGET (2.2x faster) and avoid 403 KB blobs whose JSON.parse blocks Node (p99=15.17 ms).|||Toán phân vị quyết định ngưỡng gãy: p95 chỉ rơi khi hit >95% (92% vẫn để 8% miss ở 23,11 ms của PG) còn p99 cần hit >99%; Amdahl chặn trần nếu bỏ mặc Chặng 2; và ở 100% HIT, gom bằng MGET (nhanh 2,2×) và tránh blob 403 KB làm JSON.parse chặn Node (p99=15,17 ms).",
              "Always optimize exclusively for mean and p50 latency because p95 and p99 only reflect random OS scheduling jitter; ignore Stage 2 of /api/v1/dashboard because caching Stage 1 already cuts p95 by 6.0x; and store 400+ KB full-page aggregates in one Redis string for a single GET.|||Chỉ cần tối ưu theo mean và p50 vì p95 và p99 chỉ là nhiễu lập lịch hệ điều hành; bỏ qua Chặng 2 của /api/v1/dashboard vì cache Chặng 1 đã giảm p95 6,0×; và gom toàn bộ trang tổng hợp >400 KB vào đúng một chuỗi Redis để chỉ gọi 1 lệnh GET.",
              "Hit ratio 98% guarantees p99 will also stay below 3 ms regardless of PostgreSQL miss latency; optimizing the underlying slow SQL query is pointless once Redis is enabled; and switching from 40 sequential GETs to MGET slows Redis because one combined response blocks the network.|||Tỉ lệ trúng 98% đảm bảo p99 cũng dưới 3 ms bất kể độ trễ lúc trượt xuống PostgreSQL; tối ưu câu SQL gốc trở nên vô nghĩa khi đã bật Redis; và đổi từ 40 lệnh GET nối tiếp sang MGET làm Redis chậm đi vì một phản hồi gộp chặn mạng."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right (Lesson 9.2 Demo 3, Section 4): (1) By basic percentile math, if 8% of requests miss Redis (92% HIT), the 95th percentile sits solidly INSIDE the slow 8% miss tail — that is why 92% HIT cut mean 7.3x and p50 16.5x while leaving p95 trapped at 23.11 ms! Likewise, 98% HIT (2% misses) dropped p95 10.7x to 2.96 ms while p99 (1% tail) stayed stuck at 21.07 ms until hit ratio crossed 99.5% (p99=5.58 ms) — AND you must still speed up the underlying DB query for the unlucky misses; (2) By Amdahl's Law, caching only Stage 1 of /api/v1/dashboard leaves Stage 2 dictating the floor (5.69 ms vs 3.77 ms when both are handled); and (3) Even at 100% Redis HIT, Redis can self-sabotage p95/p99 via two traps: 40 sequential await redis.get() calls pay 40 round-trips (2.2x slower on localhost: 6.49 vs 2.91 ms for 1 MGET, and on a 0.8 ms VPC RTT that would add ~32 ms of pure network waits!), and fetching a 403 KB blob forces synchronous JSON.parse on Node's single-threaded event loop (p95=4.58 ms, p99=15.17 ms). C is the most tempting trap: celebrating mean/p50 drops while stuffing huge 400+ KB blobs into a single Redis key thinking '1 GET is always fastest'.|||B đúng (Bài 9.2 Demo 3, Mục 4): (1) Theo đúng toán phân vị, nếu 8% request trượt Redis (92% HIT), mốc phân vị thứ 95 nằm lọt trong nhóm 8% trượt chậm — đó là lý do 92% HIT hạ mean 7,3× và p50 16,5× nhưng p95 vẫn kẹt cứng ở 23,11 ms! Tương tự, 98% HIT (2% trượt) hạ p95 10,7× xuống 2,96 ms nhưng p99 (đuôi 1%) vẫn kẹt 21,07 ms cho tới khi hit ratio vượt 99,5% (p99=5,58 ms) — ĐỒNG THỜI vẫn phải tối ưu câu SQL gốc cho những lượt trượt; (2) Theo định luật Amdahl, chỉ cache Chặng 1 trên /api/v1/dashboard thì Chặng 2 dựng sàn (5,69 ms so với 3,77 ms khi xử lý cả hai); và (3) Ngay cả ở 100% Redis HIT, Redis vẫn tự làm chậm p95/p99 qua hai bẫy: 40 lệnh await redis.get() nối tiếp trả 40 vòng RTT (chậm 2,2× ngay trên localhost: 6,49 vs 2,91 ms của 1 MGET, còn trên VPC RTT 0,8 ms sẽ cộng thêm ~32 ms chỉ để chờ mạng!), và lấy blob 403 KB bắt JSON.parse chạy đồng bộ chặn event loop Node.js (p95=4,58 ms, p99=15,17 ms). C là bẫy hấp dẫn nhất: ăn mừng mean/p50 rồi dồn cả cục JSON >400 KB vào một khoá Redis vì tưởng '1 lệnh GET luôn nhanh nhất'."
          },
          {
            "question": "(Numbers from Lesson 9.3 Demo 1 on Node v26.8.1 + real curl -sI on 127.0.0.1:19732, macOS arm64, 16 closed clients, 1,200 ms, ORIGIN=15 ms, single run.)\nYou run real curl -sI checks and load tests against a Cloudflare-style CDN edge in front of LabFlow:\n- Default (no Cache Rule): /static/lab-map.css returns MISS -> HIT, whereas /courses/perf-9-3 (HTML) and /api/public/rooms (JSON) both return cf-cache-status: DYNAMIC despite Cache-Control: public, max-age=30, s-maxage=60 -> load test: 874.2 RPS, p95=19.86 ms, Origin hit=1,056, Hit Ratio=0.0%.\n- Enabling Cache Rules (Rule 1: Bypass /api/me/*, /admin/*, session cookie; Rule 2: Eligible + Respect Origin for /courses/* & /api/public/*): /api/public/rooms jumps 24.4x to 21,300.3 RPS, p95 drops 19.2x to 1.03 ms, Origin hit=1, Hit Ratio=100.0%; /api/me/bookings returns BYPASS.\n- Expiry lifecycle via curl -sI: after 1.1 s, unchanged ETag returns REVALIDATED (304 from origin), changed ETag v2 returns EXPIRED (fresh 200), and stale-while-revalidate returns UPDATING (age: 1) before returning to HIT.\n- Viral Facebook share appends ?fbclid=random -> Cache Key shatters: RPS crashes to 910.9, Origin hit=1,105, Hit Ratio=0.0% -> stripping fbclid/utm_* from the Cache Key restores 20,675.0 RPS, Origin hit=1, Hit Ratio=100.0%.\nA teammate concludes that DYNAMIC means 'dynamically cached by Cloudflare', suggests replacing both rules with a single global 'Cache Everything + Override Origin Cache-Control' rule, and ignores ?fbclid= marketing parameters.\nWhich diagnosis is completely accurate?|||(Số đo từ Bài 9.3 Demo 1 trên Node v26.8.1 + curl -sI thật trên 127.0.0.1:19732, macOS arm64, 16 client đóng, 1.200 ms, ORIGIN=15 ms, một lần chạy.)\nBạn chạy lệnh curl -sI thật và đo tải qua tầng biên kiểu Cloudflare trước LabFlow:\n- Mặc định (chưa có Cache Rule): /static/lab-map.css trả MISS -> HIT, nhưng /courses/perf-9-3 (HTML) và /api/public/rooms (JSON) đều trả cf-cache-status: DYNAMIC dù có Cache-Control: public, max-age=30, s-maxage=60 -> đo tải: 874,2 RPS, p95=19,86 ms, Origin hit=1.056, Hit Ratio=0,0%.\n- Bật Cache Rules (Rule 1: Bypass /api/me/*, /admin/*, cookie phiên; Rule 2: Eligible + Respect Origin cho /courses/* & /api/public/*): /api/public/rooms vọt 24,4× lên 21.300,3 RPS, p95 giảm 19,2× còn 1,03 ms, Origin hit=1, Hit Ratio=100,0%; /api/me/bookings trả BYPASS.\n- Vòng đời hết hạn qua curl -sI: sau 1,1 s, ETag giữ nguyên trả REVALIDATED (origin 304), ETag đổi sang v2 trả EXPIRED (origin 200 mới), còn stale-while-revalidate trả UPDATING (age: 1) rồi về HIT.\n- Bài đăng Facebook gắn đuôi ?fbclid=random -> vỡ Cache Key: RPS rơi còn 910,9, Origin hit=1.105, Hit Ratio=0,0% -> lọc bỏ fbclid/utm_* khỏi Cache Key khôi phục 20.675,0 RPS, Origin hit=1, Hit Ratio=100,0%.\nĐồng đội kết luận DYNAMIC nghĩa là 'Cloudflare đang cache động', đề xuất gom thành một luật toàn cục 'Cache Everything + Override Origin Cache-Control', và bỏ qua tham số marketing ?fbclid=.\nChẩn đoán nào hoàn toàn CHÍNH XÁC?",
            "options": [
              "DYNAMIC means NOT cached by default (0% hit on HTML/JSON without a Cache Rule); put Bypass rules (/api/me/*, /admin/*, session cookie) ABOVE public Eligible + Respect Origin (never global Override Origin); distinguish REVALIDATED/EXPIRED/UPDATING; and strip fbclid/utm_* from the Cache Key.|||DYNAMIC nghĩa là mặc định KHÔNG được cache (0% hit trên HTML/JSON nếu thiếu Cache Rule); đặt luật Bypass (/api/me/*, /admin/*, cookie phiên) TRÊN luật Eligible + Respect Origin công khai (cấm Override Origin toàn cục); phân biệt REVALIDATED/EXPIRED/UPDATING; và lọc fbclid/utm_* khỏi Cache Key.",
              "DYNAMIC means Cloudflare is caching the HTML/JSON dynamically in RAM; turning on global 'Cache Everything + Ignore Origin Cache-Control' is safe because Cloudflare automatically inspects JSON bodies for PII before caching; and ?fbclid= is already stripped from Cloudflare Cache Keys by default.|||DYNAMIC nghĩa là Cloudflare đang cache động HTML/JSON trên RAM; bật toàn cục 'Cache Everything + Ignore Origin Cache-Control' vẫn an toàn vì Cloudflare tự đọc thân JSON tìm PII trước khi cache; và ?fbclid= mặc định đã bị Cloudflare tự xoá khỏi Cache Key.",
              "EXPIRED and REVALIDATED both mean Cloudflare served the response without contacting the origin server; UPDATING means the request failed with HTTP 524; and you should strip ALL query strings globally (including ?page= and ?q= on search endpoints) without inspecting which parameters change content.|||EXPIRED và REVALIDATED đều có nghĩa Cloudflare trả phản hồi mà không liên lạc với máy chủ gốc; UPDATING nghĩa là request đã thất bại với lỗi HTTP 524; và nên xoá TOÀN BỘ query string trên cả tên miền (kể cả ?page= và ?q= của tìm kiếm) mà không cần phân biệt tham số nào đổi nội dung.",
              "Setting Cache-Control: public, s-maxage=60 on an Express JSON route automatically switches Cloudflare from DYNAMIC to HIT with zero Cache Rules needed; placing the public Eligible rule above Bypass /api/me/* speeds up evaluation; and ?fbclid= never changes the Cache Key.|||Chỉ cần đặt Cache-Control: public, s-maxage=60 trên route JSON của Express là Cloudflare tự đổi từ DYNAMIC sang HIT mà không cần Cache Rule nào; đặt luật Eligible công khai lên trên Bypass /api/me/* giúp đánh giá nhanh hơn; và ?fbclid= không bao giờ đổi Cache Key."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right (Lesson 9.3 Demo 1, Section 1): (1) By default, Cloudflare only caches classic static file extensions (.css, .js, images) — HTML and JSON API routes return cf-cache-status: DYNAMIC (NOT cached, 0.0% hit, 1,056 origin hits) even when the origin sends Cache-Control: public, s-maxage=60, until you add a Cache Rule; (2) Safe Cache Rule ordering ALWAYS places explicit Bypass rules (/api/me/*, /admin/*, session cookie present) at higher priority ABOVE public Eligible rules, and uses Respect Origin Cache-Control so an origin private, no-store header stays an ironclad safety net (NEVER use global Cache Everything + Override Origin on a domain with logged-in users!); (3) Knowing the 7 statuses prevents false alarms: REVALIDATED = TTL expired, origin returned 304 (unchanged ETag); EXPIRED = TTL expired, origin returned fresh 200; UPDATING = serving stale during SWR background refresh; and (4) Every random ?fbclid= or ?utm_* query parameter creates a brand-new Cache Key, dropping Hit Ratio from 100.0% to 0.0% (1,105 origin hits — also how Cache-Busting HTTP Floods work!) — strip known tracking params while keeping content-changing params like ?page= or ?category=. D is the most tempting trap: assuming origin Cache-Control: public alone makes Cloudflare cache JSON/HTML without a Cache Rule, and reversing rule priority above Bypass.|||A đúng (Bài 9.3 Demo 1, Mục 1): (1) Mặc định Cloudflare chỉ cache các đuôi tệp tĩnh kinh điển (.css, .js, ảnh) — trang HTML và API JSON trả cf-cache-status: DYNAMIC (KHÔNG được cache, 0,0% hit, 1.056 lượt đập về gốc) ngay cả khi origin đã gửi Cache-Control: public, s-maxage=60, cho tới khi bạn tạo Cache Rule; (2) Thứ tự luật an toàn LUÔN đặt luật Bypass tường minh (/api/me/*, /admin/*, có cookie phiên) ở mức ưu tiên CAO HƠN luật Eligible công khai, và chọn Respect Origin Cache-Control để header private, no-store từ origin luôn là lưới bảo vệ cứng (CẤM bật Cache Everything + Override Origin toàn cục trên tên miền có người dùng đăng nhập!); (3) Đọc chuẩn 7 trạng thái tránh báo động giả: REVALIDATED = hết hạn, origin trả 304 (ETag không đổi); EXPIRED = hết hạn, origin trả 200 mới; UPDATING = trả tạm bản cũ trong lúc SWR làm mới ngầm; và (4) Mỗi đuôi ?fbclid= hay ?utm_* ngẫu nhiên tạo một Cache Key mới tinh, kéo Hit Ratio từ 100,0% rơi thẳng xuống 0,0% (1.105 lượt về gốc — cũng chính là cơ chế tấn công Cache-Busting Flood!) — hãy lọc bỏ đúng các tham số tracking nhưng GIỮ các tham số đổi nội dung như ?page= hay ?category=. D là bẫy hấp dẫn nhất: tưởng đặt Cache-Control: public là Cloudflare tự cache JSON/HTML không cần Cache Rule, và đảo ngược thứ tự ưu tiên đặt Eligible lên trên Bypass."
          },
          {
            "question": "(Numbers from Lesson 9.3 Demos 2–3 on Node v26.8.1 + real curl -sI, macOS arm64, single run; Demo 3 latencies simulated transparently.)\nYou investigate a silent CDN cache miss on LabFlow's 128 KB /models/lab-circuit.bin (mirroring cuongthai.com's real 23/08/2026 incident) and evaluate Tiered Cache across 12 POPs:\n- Demo 2 Part A (3-hop curl -sI audit):\n  Hop 3 Next.js (:19733) -> Cache-Control: public, max-age=604800, s-maxage=604800.\n  Hop 2 nginx (:19734, location / has proxy_hide_header Cache-Control + add_header Cache-Control \"no-store\") -> cache-control: no-store.\n  Hop 1 CF Edge (:19735) -> cf-cache-status: BYPASS (x-bypass-reason: origin-no-store).\n  After splitting location /models/ in nginx: CF Edge returns MISS -> HIT; load test (16 clients, 1,200 ms, ORIGIN=6 ms) jumps 7.8x (1,251.0 -> 9,722.4 RPS), p95 drops 6.2x (15.97 -> 2.59 ms), and Origin Egress drops 1,499x (187.38 MB -> 0.13 MB).\n  Secondary trap: on a public route with valid Cache-Control: public, s-maxage=300, an accidental Set-Cookie: anon_sid=xyz123 STILL forces cf-cache-status: BYPASS until removed!\n- Demo 3 (12 independent POPs, 720 reqs / 20 lessons, ORIGIN=25 ms, UPPER_HOP=3 ms):\n  Part A: Flat CDN -> Edge HIT=480, Origin Hit=240 (7.50 MB), Offload=66.7%, p95=29.74 ms vs Tiered Cache (1 Upper-Tier Shield) -> Edge HIT=480, Upper HIT=220, Origin Hit=20 (12.0x fewer!, 0.63 MB), Offload=97.2%, p95=5.50 ms (5.4x faster!).\n  Part B (120 100%-unique never-repeated URLs): Flat CDN p50=27.46 ms (p95=28.99 ms) vs Tiered Cache p50=31.88 ms (p95=33.36 ms, +4.41 ms extra Upper-Tier hop).\nA teammate reads next.config.js, declares 'caching works', enables Tiered Cache BEFORE checking curl -sI or removing Set-Cookie, and expects Tiered Cache to speed up 100%-unique uncacheable routes too.\nWhich engineering judgment is completely accurate?|||(Số đo từ Bài 9.3 Demo 2–3 trên Node v26.8.1 + curl -sI thật, macOS arm64, một lần chạy; độ trễ Demo 3 được giả lập minh bạch.)\nBạn điều tra lỗi trượt CDN âm thầm trên tệp 128 KB /models/lab-circuit.bin của LabFlow (tái hiện sự cố thật 23/08/2026 của cuongthai.com) và đánh giá Tiered Cache qua 12 POP:\n- Demo 2 Phần A (kiểm toán 3 chặng bằng curl -sI):\n  Chặng 3 Next.js (:19733) -> Cache-Control: public, max-age=604800, s-maxage=604800.\n  Chặng 2 nginx (:19734, location / có proxy_hide_header Cache-Control + add_header Cache-Control \"no-store\") -> cache-control: no-store.\n  Chặng 1 CF Edge (:19735) -> cf-cache-status: BYPASS (x-bypass-reason: origin-no-store).\n  Sau khi tách location /models/ trong nginx: CF Edge trả MISS -> HIT; đo tải (16 client, 1.200 ms, ORIGIN=6 ms) tăng 7,8× (1.251,0 -> 9.722,4 RPS), p95 giảm 6,2× (15,97 -> 2,59 ms), và Origin Egress giảm 1.499× (187,38 MB -> 0,13 MB).\n  Bẫy phụ: trên một route công khai có Cache-Control: public, s-maxage=300 chuẩn, chỉ cần vô tình gửi kèm Set-Cookie: anon_sid=xyz123 là Cloudflare VẪN ép cf-cache-status: BYPASS cho tới khi gỡ bỏ!\n- Demo 3 (12 POP độc lập, 720 req / 20 bài học, ORIGIN=25 ms, UPPER_HOP=3 ms):\n  Phần A: Flat CDN -> Edge HIT=480, Origin Hit=240 (7,50 MB), Offload=66,7%, p95=29,74 ms vs Tiered Cache (1 Upper-Tier Shield) -> Edge HIT=480, Upper HIT=220, Origin Hit=20 (giảm 12,0×!, 0,63 MB), Offload=97,2%, p95=5,50 ms (nhanh 5,4×!).\n  Phần B (120 URL độc nhất 100% không lặp lại): Flat CDN p50=27,46 ms (p95=28,99 ms) vs Tiered Cache p50=31,88 ms (p95=33,36 ms, cộng thêm +4,41 ms chặng Upper-Tier).\nĐồng đội chỉ đọc next.config.js rồi kết luận 'cache đã chạy', bật Tiered Cache TRƯỚC khi kiểm curl -sI hay gỡ Set-Cookie, và kỳ vọng Tiered Cache tăng tốc luôn cả các route độc nhất 100% không cache được.\nNhận định kỹ thuật nào hoàn toàn CHÍNH XÁC?",
            "options": [
              "Reading next.config.js is sufficient proof because nginx never overrides upstream Cache-Control headers with proxy_hide_header; Set-Cookie is ignored whenever Cache-Control says public; and Tiered Cache automatically rescues BYPASS responses into edge HITs across all 12 POPs.|||Chỉ cần đọc next.config.js là đủ bằng chứng vì nginx không bao giờ ghi đè Cache-Control từ upstream bằng proxy_hide_header; Set-Cookie bị bỏ qua mỗi khi Cache-Control ghi public; và Tiered Cache tự động cứu các phản hồi BYPASS thành HIT trên cả 12 POP.",
              "Tiered Cache works by raising Edge HITs from 480 to 700 across the 12 lower POPs while eliminating all extra hop latency on 100%-unique URLs; and when debugging BYPASS you only need to read Cloudflare Dashboard settings rather than testing each hop with curl -sI.|||Tiered Cache hoạt động bằng cách nâng Edge HIT từ 480 lên 700 trên 12 POP cấp dưới đồng thời xoá sạch độ trễ chặng phụ trên URL độc nhất 100%; và khi debug BYPASS chỉ cần xem cấu hình trên Cloudflare Dashboard chứ không cần soi từng chặng bằng curl -sI.",
              "Verify all 3 hops with curl -sI (catching nginx proxy_hide_header/no-store AND accidental Set-Cookie forcing BYPASS); fix Cache Rules & headers FIRST so responses HIT, THEN enable Tiered Cache to lift Origin Offload (66.7% -> 97.2%, 12.0x fewer origin hits), knowing unique URLs pay +4.41 ms.|||Soi đủ 3 chặng bằng curl -sI (bắt nginx proxy_hide_header/no-store VÀ Set-Cookie vô tình ép BYPASS); sửa Cache Rules + header TRƯỚC để đạt HIT thật, RỒI bật Tiered Cache nâng Origin Offload (66,7% -> 97,2%, giảm 12,0× lượt đập gốc), đồng thời biết URL độc nhất tốn thêm +4,41 ms.",
              "Keep proxy_hide_header Cache-Control + no-store on nginx location / for every path including static 128 KB models and compensate with Redis in front of Next.js; and disable Tiered Cache on global public lessons because lower-tier Edge HIT stayed flat at 480.|||Giữ nguyên proxy_hide_header Cache-Control + no-store ở nginx location / cho mọi đường dẫn kể cả mô hình 128 KB rồi bù bằng Redis trước Next.js; và tắt Tiered Cache cho bài học công khai toàn cầu vì số Edge HIT cấp dưới vẫn giữ nguyên ở 480."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right (Lesson 9.3 Demos 2–3, Sections 2–4): (1) Never read next.config.js or Express code and assume CDN caching works — isolate all 3 hops (Next.js -> nginx -> Cloudflare Edge) with curl -sI to catch BOTH nginx swallowing Cache-Control (proxy_hide_header + no-store) AND Express/middleware accidentally emitting Set-Cookie on public routes (which forces cf-cache-status: BYPASS even when Cache-Control is public!); fixing nginx lifted RPS 7.8x and slashed origin egress 1,499x (187.38 -> 0.13 MB); (2) Tiered Cache CANNOT cache responses that are still DYNAMIC or BYPASS — always verify HIT with curl -sI first, THEN enable Tiered Cache so lower POPs fetch misses from an Upper-Tier Shield instead of hammering your VPS (cutting Origin Hits 12.0x from 240 -> 20, lifting Origin Offload 66.7% -> 97.2%, and dropping p95 5.4x from 29.74 -> 5.50 ms — notice Edge HIT stays 480 while Upper HIT absorbs 220 misses!); and (3) Understand the trade-off: for 100%-unique never-repeated URLs, routing misses through the Upper-Tier Shield adds an extra network hop (+4.41 ms in Demo 3 Part B). B is the most tempting trap: confusing Edge Hit Ratio (stayed 480/720) with Origin Offload (jumped 66.7% -> 97.2% thanks to 220 Upper HITs) and overlooking the +4.41 ms extra hop on unique URLs.|||C đúng (Bài 9.3 Demo 2–3, Mục 2–4): (1) Không bao giờ đọc next.config.js hay code Express rồi tin CDN đã cache — phải dùng curl -sI cô lập từng chặng trong cả 3 chặng (Next.js -> nginx -> Cloudflare Edge) để bắt quả tang CẢ lỗi nginx nuốt Cache-Control (proxy_hide_header + no-store) LẪN lỗi Express/middleware vô tình gắn Set-Cookie lên route công khai (ép cf-cache-status: BYPASS dù Cache-Control ghi public!); sửa nginx kéo RPS tăng 7,8× và giảm băng thông VPS tới 1.499× (187,38 -> 0,13 MB); (2) Tiered Cache KHÔNG thể cache các phản hồi đang là DYNAMIC hay BYPASS — luôn kiểm chứng HIT bằng curl -sI trước, SAU ĐÓ mới bật Tiered Cache để các POP cấp dưới gọi qua Upper-Tier Shield thay vì tự đập thẳng vào VPS (giảm lượt đập gốc 12,0× từ 240 -> 20, kéo Origin Offload từ 66,7% -> 97,2%, hạ p95 5,4× từ 29,74 -> 5,50 ms — để ý Edge HIT vẫn là 480 còn 220 lượt trượt được Upper HIT hứng trọn!); và (3) Hiểu đúng đánh đổi: với URL độc nhất 100% không bao giờ lặp lại, đi vòng qua Upper-Tier Shield tốn thêm một chặng mạng (+4,41 ms ở Demo 3 Phần B). B là bẫy hấp dẫn nhất: nhầm giữa Edge Hit Ratio (vẫn 480/720) với Origin Offload (nhảy từ 66,7% -> 97,2% nhờ 220 Upper HIT) và bỏ quên phụ phí +4,41 ms trên URL độc nhất."
          },
          {
            "question": "(Numbers from Lesson 9.4 Demos 1–2 on PostgreSQL 14.19, Redis 8.2.2, Node v26.8.1, macOS arm64, open-model load, single run.)\nYou instrument cache hit ratio per endpoint and run a 4-state before/after benchmark on LabFlow:\n- Demo 1A (140 req/s x 3 s): Global Redis INFO stats reports GLOBAL_HIT_RATIO=81.4% (342 hits / 78 misses). Per-endpoint breakdown reveals: config = 273 reqs, 100.0% HIT, p95=0.94 ms, 0.0% DB time; room_detail = 78 reqs, 88.5% HIT, p95=1.94 ms, 0.8% DB time; search = 69 reqs, 0.0% HIT, p95=26.84 ms, p99=38.14 ms, 1,211.2 ms = 99.2% of total DB time!\n- Demo 1B (/api/v1/rooms/:id @ 120 req/s): Fake 1-ID (/rooms/1 only) -> Hit=99.7%, p95=0.62 ms, DB_ms=0.8 ms vs Realistic Zipf (300 rooms) -> Hit=71.7%, p95=1.75 ms (2.8x), DB_ms=84.9 ms (106x more DB time!).\n- Demo 2 (360 req/s x 3 s, 1,080 reqs/run, same seed 202694, PG pool max=4, indexed SQL=13.176 ms -> Little's Law 360 x 0.0132 = 4.74 > 4, SLO p95 < 20 ms):\n  1. Before (No Cache): 0.0% HIT, DB_sql=1,080, PoolQ=19, p95=59.22 ms (FAIL).\n  2. After Cold (Naive): 90.6% HIT (0–1s: 85% HIT, p95=11.6 ms), DB_sql=102, PoolQ=1, p95=11.38 ms (PASS).\n  3. After Cold + Pre-warm20 + SF: 92.5% HIT, DB_sql=81, PoolQ=0, p95=11.52 ms (PASS).\n  4. After Warm Steady: 98.1% HIT, DB_sql=21 (51.4x fewer), PoolQ=0, p95=2.29 ms (25.9x faster than Before, 5.0x faster than Cold!).\nA teammate puts only 'GLOBAL_HIT_RATIO=81.4%' and the Warm Steady p95=2.29 ms (tested with /rooms/1) into the launch report, skips the Cold Cache run, and calls Pre-warm Top-20 'broken' because its p95 was 11.52 ms instead of 2.29 ms.\nWhich analysis is completely accurate?|||(Số đo từ Bài 9.4 Demo 1–2 trên PostgreSQL 14.19, Redis 8.2.2, Node v26.8.1, macOS arm64, tải mô hình mở, một lần chạy.)\nBạn gắn đo hit ratio theo từng endpoint và chạy bài đo trước/sau 4 trạng thái trên LabFlow:\n- Demo 1A (140 req/s × 3 s): Redis INFO tổng báo GLOBAL_HIT_RATIO=81,4% (342 hit / 78 miss). Tách theo endpoint lộ ra: config = 273 req, 100,0% HIT, p95=0,94 ms, 0,0% DB time; room_detail = 78 req, 88,5% HIT, p95=1,94 ms, 0,8% DB time; search = 69 req, 0,0% HIT, p95=26,84 ms, p99=38,14 ms, 1.211,2 ms = 99,2% tổng thời gian DB!\n- Demo 1B (/api/v1/rooms/:id @ 120 req/s): 1 ID giả (/rooms/1 duy nhất) -> Hit=99,7%, p95=0,62 ms, DB_ms=0,8 ms vs Zipf thực tế (300 phòng) -> Hit=71,7%, p95=1,75 ms (2,8×), DB_ms=84,9 ms (nhiều hơn 106× thời gian DB!).\n- Demo 2 (360 req/s × 3 s, 1.080 req/lượt, cùng seed 202694, PG pool max=4, SQL có index=13,176 ms -> Định luật Little 360 × 0,0132 = 4,74 > 4, SLO p95 < 20 ms):\n  1. Trước (Không cache): 0,0% HIT, DB_sql=1.080, PoolQ=19, p95=59,22 ms (FAIL).\n  2. Sau Nguội (Naive): 90,6% HIT (0–1s: 85% HIT, p95=11,6 ms), DB_sql=102, PoolQ=1, p95=11,38 ms (PASS).\n  3. Sau Nguội + Pre-warm20 + SF: 92,5% HIT, DB_sql=81, PoolQ=0, p95=11,52 ms (PASS).\n  4. Sau Ấm ổn định: 98,1% HIT, DB_sql=21 (giảm 51,4×), PoolQ=0, p95=2,29 ms (nhanh 25,9× trước và 5,0× nguội!).\nĐồng đội chỉ đưa 'GLOBAL_HIT_RATIO=81,4%' và p95 Ấm=2,29 ms (đo bằng /rooms/1) vào báo cáo ra mắt, bỏ pha Nguội, và chê Pre-warm Top-20 'hỏng' vì p95 vẫn là 11,52 ms thay vì 2,29 ms.\nPhân tích nào hoàn toàn CHÍNH XÁC?",
            "options": [
              "GLOBAL_HIT_RATIO=81.4% proves all three endpoints are healthy and well-cached; benchmarking /rooms/1 alone accurately predicts Zipf DB load across 300 rooms; and reporting only Warm Steady (2.29 ms) is standard practice because Redis never restarts or flushes in production.|||GLOBAL_HIT_RATIO=81,4% chứng minh cả ba endpoint đều khoẻ và cache tốt; đo riêng /rooms/1 phản ánh chính xác tải DB phân phối Zipf qua 300 phòng; và chỉ báo cáo pha Ấm ổn định (2,29 ms) là chuẩn vì Redis không bao giờ khởi động lại hay bị flush trên production.",
              "Pre-warm Top-20 really failed because any effective pre-warm must instantly drop p95 to 2.29 ms even while the remaining 10% tail rooms (21..180) are cold; and you should rotate random seeds between Before and After runs so every k6 benchmark covers fresh synthetic IDs.|||Pre-warm Top-20 thực sự thất bại vì bất kỳ pre-warm hiệu quả nào cũng phải hạ ngay p95 về 2,29 ms kể cả khi 10% phòng đuôi dài (21..180) còn nguội; và nên đổi seed ngẫu nhiên giữa lượt Trước và Sau để mỗi bài test k6 quét bộ ID mới.",
              "Global Redis INFO stats only mislead when hit ratio falls below 50%; at 360 req/s the 4-connection PG pool was never saturated because 13.176 ms stays under the 20 ms SLO; and k6 thresholds should average cold and warm windows into a single pass/fail metric.|||Thống kê tổng Redis INFO chỉ đánh lừa khi hit ratio dưới 50%; ở 360 req/s pool PG 4 kết nối không hề bão hoà vì 13,176 ms vẫn dưới SLO 20 ms; và threshold k6 nên gộp trung bình pha nguội và ấm thành một chỉ số đạt/không đạt chung.",
              "Global 81.4% hides search's 0% HIT / 99.2% DB time behind config's 100%; avoid 1-ID tests (106x less DB load than Zipf); run Before + Cold + Warm with identical seeds and separate k6 phase thresholds; and Pre-warm20 + SF worked (PoolQ 1 -> 0), with p95=11.52 ms purely because 7.5% cold tail misses > 5%.|||Số tổng 81,4% che search 0% HIT / 99,2% DB sau config 100%; cấm test 1 ID (nhẹ tải DB giả 106× so với Zipf); đo đủ Trước + Nguội + Ấm cùng seed và tách threshold pha k6; còn Pre-warm20 + SF có hiệu quả (PoolQ 1 -> 0), p95=11,52 ms thuần vì 7,5% miss đuôi lạnh > 5%."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right (Lesson 9.4 Demos 1–2, Sections 1–2): (1) Redis INFO keyspace_hits/misses mixes high-volume trivial keys (config: 273 reqs, 100% HIT) with slow uncached endpoints (search: 0% HIT, eating 99.2% of DB time!) — always instrument per-endpoint hit ratio, p95/p99, miss DB time, and evicted_keys; (2) Benchmarking a single hardcoded ID (/rooms/1) fabricates 99.7% HIT and hides 106x of real PostgreSQL load compared to realistic Zipf key distributions pulled from nginx logs; (3) Disciplined before/after testing uses the SAME open-model rate and random seed across Before (No Cache: Little's Law 360 x 0.0132 = 4.74 > pool 4 -> PoolQ=19, p95=59.22 ms FAIL), Cold Start (proving survival after a Redis restart or deploy), and Warm Steady (p95=2.29 ms — 5.0x faster than cold!) with separate k6 thresholds per phase (cold vs warm); and (4) Pre-warm Top-20 + Singleflight WAS working — it cut DB calls (102 -> 81) and eliminated PoolQ (1 -> 0) — and p95 stayed 11.52 ms strictly by percentile math because the 7.5% cold misses on tail rooms 21..180 exceed 5%! B is the most tempting trap: misreading Pre-warm Top-20 as 'broken' by forgetting the >95% hit threshold needed for p95 to leave the miss tail.|||D đúng (Bài 9.4 Demo 1–2, Mục 1–2): (1) Redis INFO keyspace_hits/misses trộn các khoá gọi nhiều nhưng nhẹ (config: 273 req, 100% HIT) với endpoint chậm không trúng (search: 0% HIT, nuốt trọn 99,2% thời gian DB!) — luôn tách hit ratio, p95/p99, thời gian DB của miss và evicted_keys theo từng endpoint; (2) Benchmark bằng 1 ID cứng (/rooms/1) bịa ra 99,7% HIT và che mất 106× tải PostgreSQL thật so với phân phối Zipf rút từ log nginx; (3) Phép đo trước/sau có kỷ luật giữ CÙNG tốc độ tải mở và CÙNG seed ngẫu nhiên qua đủ 3 mốc: Trước (không cache: Định luật Little 360 × 0,0132 = 4,74 > pool 4 -> PoolQ=19, p95=59,22 ms FAIL), Khởi động nguội (chứng minh sống sót sau khi Redis restart/deploy), và Ấm ổn định (p95=2,29 ms — nhanh hơn nguội 5,0×!) kèm threshold tách riêng cho từng pha cold/warm trong k6; và (4) Pre-warm Top-20 + Singleflight CÓ tác dụng thật — giảm truy vấn DB (102 -> 81) và xoá sạch hàng đợi PoolQ (1 -> 0) — còn p95 giữ ở 11,52 ms thuần tuý vì 7,5% lượt trượt trên nhóm phòng đuôi 21..180 vẫn vượt 5%! B là bẫy hấp dẫn nhất: chê Pre-warm Top-20 'hỏng' vì quên mất ngưỡng >95% hit mới đẩy được p95 ra khỏi đuôi trượt."
          },
          {
            "question": "(Numbers from Lesson 9.4 Demo 3A & 3B on PostgreSQL 14.19 320,000 rows + pg_stat_statements=ON, Redis 8.2.2, Node v26.8.1, macOS arm64, single run.)\nYou run two critical cache sanity checks on LabFlow:\n- Demo 3A (Cache masking slow SQL, 180 req/s open model, PG pool max=4; EXPLAIN unindexed Seq Scan=25.245 ms vs indexed Bitmap Index Scan=3.179 ms [7.9x]):\n  A1. Unindexed + Warm Cache (97.8% HIT): p95=1.99 ms, PoolQ=0 — looks green, yet pg_stat_statements records 10 calls, mean=24.94 ms, max=38.81 ms (~249 ms total_exec_time).\n  A2. Unindexed + Cold Flush (83.6% HIT): p95 explodes 10.4x to 20.60 ms, PoolQ=2.\n  A3. Indexed + NO Cache (0.0% HIT): p95=6.86 ms, PoolQ=0 (3.0x faster than A2 even with zero cache!).\n  A4. Indexed + Cold Flush (84.4% HIT): p95=2.59 ms (8.0x faster than A2!).\n- Demo 3B (Fast indexed PK lookup + high-cardinality keys on 2 MB allkeys-lru Redis, warmed shared_buffers & JIT):\n  B1. Direct Indexed PG (No Cache): p50=0.64 ms, p95=0.91 ms, p99=1.18 ms.\n  B2. With Redis (6.6% HIT, used_memory=2.00M, evicted_keys=239, keyspace_misses=467): p50=0.92 ms (+43.8%), p95=1.29 ms (+41.8%), p99=1.61 ms (+36.4%).\nA teammate says: 'A1 hit 1.99 ms and that query barely appeared when sorting pg_stat_statements by total_exec_time, so skip the index; and keep Redis in front of B1 because Redis is always faster than PostgreSQL.'\nWhich engineering judgment is completely accurate?|||(Số đo từ Bài 9.4 Demo 3A & 3B trên PostgreSQL 14.19 320.000 dòng + pg_stat_statements=ON, Redis 8.2.2, Node v26.8.1, macOS arm64, một lần chạy.)\nBạn chạy hai bài kiểm chứng tỉnh táo về cache trên LabFlow:\n- Demo 3A (Cache che SQL chậm, tải mở 180 req/s, PG pool max=4; EXPLAIN thiếu index Seq Scan=25,245 ms vs có index Bitmap Index Scan=3,179 ms [7,9×]):\n  A1. Thiếu index + Cache ấm (97,8% HIT): p95=1,99 ms, PoolQ=0 — nhìn xanh mượt, nhưng pg_stat_statements ghi 10 lượt, mean=24,94 ms, max=38,81 ms (total_exec_time chỉ ~249 ms).\n  A2. Thiếu index + Xoá cache nguội (83,6% HIT): p95 nổ 10,4× lên 20,60 ms, PoolQ=2.\n  A3. Có index + TẮT hẳn cache (0,0% HIT): p95=6,86 ms, PoolQ=0 (vẫn nhanh hơn A2 tới 3,0× dù không cache!).\n  A4. Có index + Xoá cache nguội (84,4% HIT): p95=2,59 ms (nhanh hơn A2 tới 8,0×!).\n- Demo 3B (Tra khoá chính có index cực nhanh + khoá độ phân tán cao trên Redis 2 MB allkeys-lru, đã làm ấm shared_buffers & JIT):\n  B1. Gọi thẳng PG có index (Không cache): p50=0,64 ms, p95=0,91 ms, p99=1,18 ms.\n  B2. Bọc thêm Redis (6,6% HIT, used_memory=2,00M, evicted_keys=239, keyspace_misses=467): p50=0,92 ms (+43,8%), p95=1,29 ms (+41,8%), p99=1,61 ms (+36,4%).\nĐồng đội nói: 'A1 đã đạt 1,99 ms mà câu SQL đó chìm dưới đáy khi xếp pg_stat_statements theo total_exec_time, nên khỏi cần index; và cứ giữ Redis trước B1 vì Redis lúc nào cũng nhanh hơn PostgreSQL.'\nNhận định kỹ thuật nào hoàn toàn CHÍNH XÁC?",
            "options": [
              "Sorting pg_stat_statements solely by total_exec_time under a 98% warm cache always surfaces every dangerous slow query; skip indexing whenever warm p95 stays under 5 ms; and keep Redis in B2 while raising maxmemory indefinitely so every unique key stays in RAM forever.|||Chỉ cần xếp pg_stat_statements theo total_exec_time khi cache ấm 98% là luôn lộ mọi câu SQL chậm nguy hiểm; bỏ qua index miễn p95 ấm dưới 5 ms; và giữ Redis ở B2 rồi nâng maxmemory vô hạn để mọi khoá độc nhất ở lại mãi trong RAM.",
              "Fix slow SQL BEFORE caching: under 97.8% warm cache, catch the 25 ms Seq Scan via mean_exec_time DESC (calls >= 5) + a cache=0 test (A3 6.86 ms & A4 2.59 ms vs A2 20.60 ms); and REMOVE Redis from B2 because 6.6% HIT on a 0.91 ms PK lookup adds double-hop + eviction cost (+41.8% p95).|||Sửa SQL chậm TRƯỚC khi bọc cache: dưới cache ấm 97,8%, bắt câu Seq Scan 25 ms bằng mean_exec_time DESC (calls >= 5) + bài test cache=0 (A3 6,86 ms & A4 2,59 ms vs A2 20,60 ms); và GỠ Redis khỏi B2 vì hit 6,6% trên câu PK 0,91 ms cộng phụ phí 2 chặng + đẩy khoá (+41,8% p95).",
              "Redis made B2 slower only because evicted_keys=239 happened under allkeys-lru — switching to noeviction eliminates the +41.8% latency penalty with zero errors; and in A2, the 10.4x p95 jump proves you should stretch TTL to 24 hours instead of adding the PostgreSQL index.|||Redis chỉ làm B2 chậm hơn vì xảy ra evicted_keys=239 dưới allkeys-lru — đổi sang noeviction sẽ xoá phụ phí +41,8% mà không sinh lỗi nào; và ở A2, cú nhảy p95 10,4× chứng minh nên kéo TTL lên 24 giờ thay vì thêm index PostgreSQL.",
              "Running a staging load test with cache=0 wastes time because production keeps Redis enabled 100% of the time; and adding Redis in front of PostgreSQL never increases p95 or p99 latency even when the direct indexed lookup already finishes in 0.91 ms.|||Chạy load test trên staging với cache=0 là lãng phí vì production luôn bật Redis 100% thời gian; và đặt Redis trước PostgreSQL không bao giờ làm tăng p95 hay p99 ngay cả khi câu tra có index trực tiếp vốn đã xong trong 0,91 ms."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right (Lesson 9.4 Demo 3A & 3B, Sections 3–4): (1) A 97.8% warm cache hides an unindexed 25.245 ms Seq Scan like pushing a cabinet in front of a cracked wall — it runs only 10 times (~249 ms total_exec_time), sinking to the bottom of total_exec_time DESC while turning into a 10.4x p95 explosion (1.99 -> 20.60 ms, PoolQ=2) the moment Redis restarts or gets flushed! Always do TWO checks before approving a cached endpoint: sort pg_stat_statements by mean_exec_time DESC (for calls >= 5) AND run a short cache-bypass (cache=0) load test on staging. Adding the index first drops cold-flush p95 8.0x (20.60 -> 2.59 ms) and keeps even 0%-cache p95 at 6.86 ms; and (2) Cache is NOT free: wrapping a fast 0.91 ms indexed PK lookup with high-cardinality keys (6.6% hit) forces 93.4% of requests to pay Redis GET (miss) + PG query + Redis SET + 239 LRU evictions, making EVERY percentile worse (p50 +43.8%, p95 +41.8%, p99 +36.4%) while adding RAM pressure (dangerous on a 6 GB VPS!) and stale-data debugging tax — remove that cache! C is the most tempting trap: switching to noeviction doesn't fix low-hit churn — it makes Redis reject SET commands with OOM errors once 2 MB fills, and stretching TTL to 24h only delays the unindexed time bomb until the next restart.|||B đúng (Bài 9.4 Demo 3A & 3B, Mục 3–4): (1) Lớp cache ấm 97,8% che giấu câu Seq Scan 25,245 ms thiếu index y như kê tủ che bức tường nứt — nó chỉ chạy 10 lần (~249 ms total_exec_time), chìm nghỉm dưới đáy bảng total_exec_time DESC rồi phát nổ đẩy p95 nhảy 10,4× (1,99 -> 20,60 ms, PoolQ=2) ngay khi Redis khởi động lại hay bị flush! Trước khi duyệt endpoint có cache luôn làm ĐỦ HAI bước: soi pg_stat_statements xếp theo mean_exec_time DESC (với calls >= 5) VÀ chạy bài đo ngắn bật cờ tắt cache (cache=0) trên staging. Thêm index trước giúp p95 lúc xoá cache nguội giảm 8,0× (20,60 -> 2,59 ms) và kể cả tắt sạch cache (0%) p95 vẫn chỉ 6,86 ms; và (2) Cache KHÔNG miễn phí: bọc Redis cho câu tra khoá chính có index vốn đã 0,91 ms với tổ hợp khoá độ phân tán cao (hit 6,6%) bắt 93,4% request gánh đủ Redis GET (trượt) + hỏi PG + Redis SET + 239 lần đẩy khoá LRU, khiến MỌI phân vị đều chậm hơn (p50 +43,8%, p95 +41,8%, p99 +36,4%) đồng thời đốt RAM (nguy hiểm trên VPS 6 GB!) và cộng thêm thuế debug dữ liệu cũ — hãy GỠ bỏ lớp cache đó! C là bẫy hấp dẫn nhất: đổi sang noeviction không chữa được lỗi hit thấp mà còn khiến Redis ném lỗi OOM từ chối lệnh SET ngay khi chạm trần 2 MB, còn kéo TTL lên 24 giờ chỉ hoãn quả bom thiếu index tới lần restart tiếp theo."
          }
        ]
      },
    },
  ],
};
