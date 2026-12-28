/**
 * performance-load-testing — Chapter 8 — The database under load / Chương 8 — Cơ sở dữ liệu dưới tải
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-performance-load-testing/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-28T04:53. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 8 — The database under load|||Chương 8 — Cơ sở dữ liệu dưới tải",
  description: "Nút thắt phổ biến nhất của một web nhỏ là PostgreSQL, và thường là do cách gọi nó.",
  lessons: [
    {
      title: "8.1 — If you took PostgreSQL: index, EXPLAIN and pooling in one page|||8.1 — Nếu đã học PostgreSQL: index, EXPLAIN và pool trong một trang",
      slug: "perf-8-1-neu-da-hoc-pg",
      type: "LESSON",
      isFreePreview: true,
      description: "Gom chỉ mục, EXPLAIN (ANALYZE, BUFFERS) và connection pool vào một trang dưới tải thật: vì sao Seq Scan không luôn xấu, tìm đúng truy vấn đáng sửa bằng tổng thời gian và số trang buffer, và vì sao tăng cỡ pool không cứu được truy vấn chậm.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 8 · Lesson 8.1 · The database under load</span>
<h2>Index, EXPLAIN and pool tell you how one query behaves; under load, BUFFERS and total time tell you which one is killing your system</h2>
<p class="lead">In Chapters 6 and 7 you learned how to profile Node.js and Java when CPU, event loop lag, or garbage collection spike. When all of those application gauges stay calm while client <code>p95</code> still climbs, the bottleneck on a typical web stack is almost always <strong>PostgreSQL</strong> — and usually how your application calls it. If you already took the PostgreSQL course (Chapters 9, 10 and 14), you know B-tree indexes, <code>EXPLAIN ANALYZE</code>, and connection pooling. This lesson condenses all three onto one under-load cheat sheet, proves why <code>EXPLAIN (ANALYZE, BUFFERS)</code> beats raw milliseconds and why <strong>Seq Scan is not always bad</strong> (Demo 1), shows how to find the <em>one</em> query actually worth fixing under mixed load where fixing the wrong query changed TPS by <strong>1.00&times;</strong> while fixing the #1 total-time query boosted TPS by <strong>67.3&times;</strong> (Demo 2), and proves why expanding a connection pool from 4 to 64 cannot rescue a slow query whereas a tiny 4-connection pool with the right index delivered <strong>46.9&times;</strong> higher TPS (Demo 3).</p>

<h3>1. PostgreSQL Chapters 9, 10 and 14 in one page: three pillars under real load</h3>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/postgresql/learn?lessonSlug=postgresql-9-1-chi-muc-la-gi">PostgreSQL 9.1 — What an index is: B-tree, Seq Scan vs Index Scan</a>, <a href="/courses/postgresql/learn?lessonSlug=postgresql-10-1-doc-explain">10.1 — Reading a plan: EXPLAIN vs EXPLAIN ANALYZE</a>, and <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-2-pool-pgbouncer">14.2 — Pools: inside the app and in front of the app</a>: you already know how a B-tree lets Postgres jump to matching rows instead of reading an entire table, how to read a plan tree from the innermost node outward (comparing estimated <code>rows=</code> against <code>actual rows=</code> and multiplying by <code>loops=</code>), and why each PostgreSQL connection is an OS process whose pool must stay small and fit under <code>max_connections</code> (or sit behind PgBouncer). Here we do <strong>not</strong> re-teach those fundamentals — we bring all three together <em>under concurrent traffic</em> so you know which query to fix first and why.</p></div>

<p><strong>Haven&#39;t taken the PostgreSQL course yet?</strong> Three short ideas are enough to read every measurement in this lesson: (1) an <strong>index</strong> (default: B-tree) is a sorted lookup structure stored alongside a table so PostgreSQL can locate matching rows in a few hops instead of scanning every row (<em>Seq Scan</em>); (2) <strong><code>EXPLAIN</code></strong> asks PostgreSQL&#39;s cost-based planner to show the execution plan without running the query, while <strong><code>EXPLAIN ANALYZE</code></strong> actually runs the query and prints real timings and row counts (always wrap writes in <code>BEGIN; EXPLAIN ANALYZE ...; ROLLBACK;</code>); (3) a <strong>connection pool</strong> keeps a small, fixed set of open PostgreSQL connections ready to lend out because every PostgreSQL connection forks a dedicated OS backend process — too many active processes fighting for a few CPU cores make everyone slower.</p>

<p>Picture our <strong>lunchtime pho shop</strong> during peak rush hour. An <strong>index</strong> is a labeled shelf map so the chef grabs star anise in two seconds instead of rummaging through every crate in the storeroom. <strong><code>EXPLAIN (ANALYZE, BUFFERS)</code></strong> is an inspection sheet counting <em>how many crates the chef opened</em> for one bowl, not just how many seconds one bowl took when the shop was empty. And the <strong>connection pool</strong> is the number of dining tables matched to the kitchen&#39;s stoves: cramming 16&times; more tables into the room will never speed up lunch if every order still sends the chef rummaging through the entire storeroom!</p>

<p>Keep this <strong>one-page bridge table</strong> beside your terminal whenever a load test points toward PostgreSQL (from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-6-1-neu-da-hoc-obs">Lesson 6.1</a>: high client <code>p95</code>, calm Node/JVM CPU and event loop):</p>

<table>
<thead>
<tr><th>PostgreSQL Pillar</th><th>What You Know on One Quiet Query</th><th>What Changes Under Real Load</th><th>Where Chapter 8 Goes Deeper</th></tr>
</thead>
<tbody>
<tr>
  <td><strong>Indexes</strong><br>(<a href="/courses/postgresql/learn?lessonSlug=postgresql-9-1-chi-muc-la-gi">PG 9.1</a>, <a href="/courses/postgresql/learn?lessonSlug=postgresql-9-3-khong-dung-selectivity-partial">9.3</a>)</td>
  <td>B-tree turns a slow Seq Scan into an Index Scan; extra indexes slow writes</td>
  <td>Plans flip between small staging data and large prod data; Seq Scan is <em>faster</em> on small tables or low-selectivity filters; one missing index on a hot endpoint saturates CPU and buffers for every other query</td>
  <td>Finding the #1 missing index under mixed load (this lesson &amp; <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-2-tim-cham">8.2</a>), fixing ORM N+1 storms (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-3-n-cong-1">8.3</a>), keyset pagination (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-5-phan-trang-khoa">8.5</a>)</td>
</tr>
<tr>
  <td><strong>EXPLAIN</strong><br>(<a href="/courses/postgresql/learn?lessonSlug=postgresql-10-1-doc-explain">PG 10.1</a>, <a href="/courses/postgresql/learn?lessonSlug=postgresql-10-4-buffers-tinh-chinh">10.4</a>)</td>
  <td>Read tree inside-out; compare estimated vs actual rows; check <code>loops</code></td>
  <td>Single-run <code>Execution Time</code> varies with warm/cold cache and CPU jitter — <code>BUFFERS</code> (8 KB pages touched) measures true work; you must only EXPLAIN queries that actually dominate total load</td>
  <td><code>EXPLAIN (ANALYZE, BUFFERS)</code> (this lesson), <code>pg_stat_statements</code> + <code>auto_explain</code> + ORM query logging (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-2-tim-cham">8.2</a>)</td>
</tr>
<tr>
  <td><strong>Connection Pool</strong><br>(<a href="/courses/postgresql/learn?lessonSlug=postgresql-14-1-gia-ket-noi">PG 14.1</a>, <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-2-pool-pgbouncer">14.2</a>)</td>
  <td>Reuse connections; keep <code>instances &times; pool &lt; max_connections</code>; use PgBouncer if needed</td>
  <td>A slow query holds a pool slot 100&times; longer, starving fast routes by Little&#39;s Law; raising pool size to &quot;fix&quot; timeouts increases CPU contention and inflates latency further</td>
  <td>Pool vs slow query interaction (this lesson), measuring optimal pool size for Prisma/HikariCP &amp; PgBouncer (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-4-pool">8.4</a>), lock contention (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-5-phan-trang-khoa">8.5</a>)</td>
</tr>
</tbody>
</table>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Layer 1 · Load Test &amp; App Gauges</span><span class="lz-v">Client <code>p95/p99</code> violates SLO while Node/JVM CPU and event loop lag stay calm &rarr; bottleneck is downstream I/O (PostgreSQL).</span></div>
<div class="lz-layer"><span class="lz-k">Layer 2 · System-Wide Triage</span><span class="lz-v">Query <code>pg_stat_statements</code> ranked by <code>total_exec_time</code> and <code>shared_blks_hit + read</code> (plus <code>pg_stat_activity</code> for live waits/locks) to pick the #1 culprit.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 3 · Single-Query Dissection</span><span class="lz-v">Run <code>EXPLAIN (ANALYZE, BUFFERS)</code> on that exact top query with realistic data volume to see 8 KB pages touched, filter waste, and sort/disk spills.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 4 · One-Change Fix &amp; Re-measure</span><span class="lz-v">Add one index, eliminate N+1, or tune pool size guided by measurements &rarr; reset stats, re-run identical load, verify TPS and <code>p95</code>.</span></div>
</div>

<h3>2. EXPLAIN (ANALYZE, BUFFERS): why Execution Time alone can lie, while 8 KB buffer counts do not</h3>
<p>Every developer starts with <code>EXPLAIN ANALYZE</code> and looks straight at the bottom line: <code>Execution Time: 19.2 ms</code>. On a quiet laptop, 19 ms sounds harmless — well under a 200 ms API budget. Under real concurrent load, that single number is dangerously misleading for two reasons:</p>
<ul>
  <li><strong>Cache warmth and CPU noise distort wall-clock time:</strong> The first run might read pages from disk and take 120 ms; the second run hits RAM and takes 19 ms; a sub-millisecond query might read <code>0.046 ms</code> on one pass and <code>0.033 ms</code> on the next purely from OS scheduling jitter.</li>
  <li><strong>Time hides I/O and memory bandwidth amplification:</strong> PostgreSQL stores all table and index data in fixed <strong>8 KB pages (blocks)</strong> (<code>block_size = 8192</code>). A query taking 19 ms on an idle laptop because it scanned <strong>4,500 pages (&approx; 35 MB)</strong> in RAM will, at 200 requests/second, demand <strong>7 GB/second</strong> of buffer scans and pin every CPU core to 100%!</li>
</ul>

<p>Adding one word — <strong><code>BUFFERS</code></strong> — inside <code>EXPLAIN (ANALYZE, BUFFERS)</code> reveals the objective amount of data PostgreSQL had to touch, regardless of how busy your machine happened to be:</p>
<ul>
  <li><strong><code>shared hit=N</code>:</strong> <code>N</code> pages of 8 KB found already in PostgreSQL&#39;s <code>shared_buffers</code> RAM cache. Fast per page, yet <em>never free</em> — thousands of <code>shared hit</code> per call still burn CPU and internal buffer-pool latches under concurrency.</li>
  <li><strong><code>shared read=M</code>:</strong> <code>M</code> pages missed in <code>shared_buffers</code> and requested from the OS page cache or physical SSD/disk. When your working set outgrows RAM under peak traffic, <code>shared hit</code> flips into physical <code>shared read</code> and latency jumps by an order of magnitude.</li>
  <li><strong><code>temp read / temp written</code>:</strong> A <code>Sort</code> or <code>Hash</code> ran out of <code>work_mem</code> and spilled temporary files to disk — a major red flag under concurrent load because every active connection gets its own <code>work_mem</code> slices.</li>
</ul>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1 · Count Pages</span><span class="lz-t">Read <code>Buffers:</code> first</span><span class="lz-d">Multiply <code>(shared hit + read) &times; 8 KB</code>. Thousands of pages to return 10 rows is a huge red flag; any <code>temp written</code> means disk spill.</span></div>
<div class="lz-step"><span class="lz-k">Step 2 · Check Reality</span><span class="lz-t">Compare <code>rows=</code> &amp; <code>loops=</code></span><span class="lz-d">Huge gap between estimated <code>rows=</code> and <code>actual rows=</code> means stale stats (run <code>ANALYZE</code>) or skewed data; always multiply node time by <code>loops</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 3 · Spot Waste</span><span class="lz-t">Look for Filter &amp; Sort</span><span class="lz-d"><code>Rows Removed by Filter: 179985</code> or an in-memory <code>Sort</code> right before <code>LIMIT 10</code> points straight to a missing (or wrongly ordered) composite index.</span></div>
<div class="lz-step"><span class="lz-k">Step 4 · Judge Seq Scan</span><span class="lz-t">Ask &quot;is it actually bad?&quot;</span><span class="lz-d">If the table is tiny (1&ndash;10 pages) or the filter matches a large share of rows, Seq Scan touches <em>fewer</em> pages than an index — leave it alone!</span></div>
</div>

<h3>3. Seq Scan is not always bad — and plans flip with data volume and selectivity (Demo 1)</h3>
<p>A classic beginner reflex after reading Chapter 9 of PostgreSQL is hunting down every single <code>Seq Scan</code> in the codebase and slapping an index on it. PostgreSQL&#39;s planner is cost-based: sometimes a <strong>Sequential Scan</strong> (reading table pages straight through in order) touches <em>fewer</em> 8 KB buffers and does <em>less</em> random work than an Index Scan. Adding an index where Seq Scan wins wastes RAM, bloats disk, and slows down every <code>INSERT</code>/<code>UPDATE</code>/<code>DELETE</code>.</p>

<p>Let&#39;s prove all four cases live on real PostgreSQL 14 using LabFlow&#39;s equipment-loan schema: a tiny 60-row lookup table <code>lab_devices</code> (1 page = 8 KB) and a realistic 180,000-row table <code>equipment_loans</code> (4,500 pages = 35 MB). <em>Note: all three demos in this lesson require <code>cong-cu/pg-tam.mjs</code> built in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Lesson 0.3 — Building the lab</a> (create the <code>cong-cu/</code> folder from that lesson first so Node finds the module).</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-8-1-neu-da-hoc-pg/01-explain-buffers-seq-scan.mjs (core excerpt)</span>
<span class="tok-comment">// Requires cong-cu/pg-tam.mjs from Lesson 0.3 (perf-0-3-cai-lab)</span>
import { batPgTam } from &#39;../../cong-cu/pg-tam.mjs&#39;;

<span class="tok-comment">// Disable parallel workers in this diagnostic session so single-worker BUFFERS totals are crystal clear</span>
const explainOne = (sql, forceNoSeq = false) =&gt; {
  const prefix = forceNoSeq
    ? &#39;SET max_parallel_workers_per_gather = 0; SET enable_seqscan = off; &#39;
    : &#39;SET max_parallel_workers_per_gather = 0; &#39;;
  return pg.psql(&#96;&#36;{prefix}EXPLAIN (ANALYZE, BUFFERS) &#36;{sql}&#96;);
};

<span class="tok-comment">// Case A: tiny table (60 rows, 1 page) even WITH idx_lab_devices_category</span>
<span class="tok-comment">// Case B: large table (180k rows), low selectivity (~78% match status=&#39;RETURNED&#39;)</span>
<span class="tok-comment">// Case C: large table (180k rows), high selectivity (0.5% match status=&#39;OVERDUE&#39;)</span>
<span class="tok-comment">// Case D: student loan history (15/180k rows, LIMIT 10) BEFORE vs AFTER composite index</span></code></pre>

<p>Run Demo 1 on your machine (takes ~3 seconds):</p>
<pre><code class="language-bash">node chay/perf-8-1-neu-da-hoc-pg/01-explain-buffers-seq-scan.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, PostgreSQL 14.19, one run — timings on your machine will differ, but page counts follow the same math):</p>

<div class="out">=== DEMO 1: EXPLAIN (ANALYZE, BUFFERS) &amp; VI SAO SEQ SCAN KHONG PHAI LUC NAO CUNG XAU ===
Env: darwin arm64 | Node v26.8.1 | PG 127.0.0.1:19741
PostgreSQL: 14.19 (Homebrew) | block_size = 8192 bytes

Tables: lab_devices = 60 rows, 8192 bytes (1 pages) | equipment_loans = 180,000 rows, 35 MB (4500 pages)

--- CASE A: BANG NHO (lab_devices, 60 dong) DU DA CO INDEX ---
  Planner tu chon     : Seq Scan on lab_devices  (cost=0.00..1.75 rows=12 width=30) (actual time=0.006..0.009 rows=12 loops=1)
    -&gt; Buffers: shared hit=1 | Execution Time: 0.046 ms
  Ep tat Seq Scan     : Index Scan using idx_lab_devices_category on lab_devices  (cost=0.14..8.35 rows=12 width=30) (actual time=0.011..0.014 rows=12 loops=1)
    -&gt; Buffers: shared hit=1 read=1 | Execution Time: 0.033 ms

--- CASE B: DO CHON LOC THAP (~77.5% cua 180,000 dong khop status=RETURNED) ---
  Planner tu chon     : -&gt;  Seq Scan on equipment_loans  (cost=0.00..6750.00 rows=140628 width=4) (actual time=0.009..18.557 rows=140400 loops=1)
    -&gt; Buffers: shared hit=4500 | Execution Time: 25.319 ms
  Ep tat Seq Scan     : -&gt;  Bitmap Heap Scan on equipment_loans  (cost=1578.16..7836.01 rows=140628 width=4) (actual time=3.226..15.214 rows=140400 loops=1)
    -&gt; Buffers: shared hit=4500 read=122 | Execution Time: 23.765 ms

--- CASE C: DO CHON LOC CAO (0.5% = 900/180,000 dong khop status=OVERDUE) ---
  Planner tu chon     : Index Scan using idx_loans_status on equipment_loans  (cost=0.29..2109.13 rows=1014 width=21) (actual time=0.008..1.335 rows=900 loops=1)
    -&gt; Buffers: shared hit=902 | Execution Time: 1.377 ms

--- CASE D: TRUY VAN THIEU INDEX (15/180,000 dong, LIMIT 10) — TRUOC VS SAU ---
  TRUOC (khong index) : Limit  (cost=6750.29..6750.32 rows=10 width=20) (actual time=19.235..19.236 rows=10 loops=1)
    Scan              : -&gt;  Seq Scan on equipment_loans  (cost=0.00..6750.00 rows=15 width=20) (actual time=0.664..19.187 rows=15 loops=1)
    Filter waste      : Rows Removed by Filter: 179985
    -&gt; Buffers: shared hit=4503 | Execution Time: 19.251 ms
  SAU (co composite)  : Limit  (cost=0.42..43.17 rows=10 width=20) (actual time=0.018..0.043 rows=10 loops=1)
    Scan              : -&gt;  Index Scan using idx_loans_borrower_time on equipment_loans  (cost=0.42..64.55 rows=15 width=20) (actual time=0.018..0.042 rows=10 loops=1)
    -&gt; Buffers: shared hit=10 read=3 | Execution Time: 0.074 ms</div>

<p>Read every single case closely — four crucial engineering insights jump straight out of those real numbers:</p>
<ol>
  <li><strong>Case A (Tiny table, 60 rows = 1 page):</strong> Even though <code>idx_lab_devices_category</code> exists, PostgreSQL intentionally ignores it and picks <strong><code>Seq Scan</code> touching just <code>1</code> page (8 KB)</strong>. Forcing <code>enable_seqscan = off</code> doubles the pages touched (<code>shared hit=1 read=1</code> = <strong>2 pages</strong>: 1 index page + 1 heap page). Also notice how <code>Execution Time</code> (<code>0.046 ms</code> vs <code>0.033 ms</code>) jittered in the wrong direction on a single sub-millisecond run — proving why <strong><code>BUFFERS</code> is the deterministic yardstick</strong>!</li>
  <li><strong>Case B (Low selectivity — 140,400 / 180,000 rows &approx; 78% match <code>&#39;RETURNED&#39;</code>):</strong> Because matching rows live on <em>every</em> single one of the 4,500 table pages, <code>Seq Scan</code> reads those <strong>4,500 pages</strong> straight through once. Forcing <code>enable_seqscan = off</code> forces a <code>Bitmap Heap Scan</code> that STILL has to read all <strong>4,500</strong> heap pages <em>plus</em> <strong>122 extra index pages</strong> (<code>shared hit=4500 read=122</code> = <strong>4,622 pages</strong>)! Again, single-run wall time (<code>25.319 ms</code> vs <code>23.765 ms</code>) fluctuated because the first query warmed up the process, while <code>BUFFERS</code> exposed the extra 122-page overhead unambiguously.</li>
  <li><strong>Case C (High selectivity — 900 / 180,000 rows = 0.5% match <code>&#39;OVERDUE&#39;</code>):</strong> Using the <em>exact same</em> index <code>idx_loans_status</code>, PostgreSQL automatically flips to <strong><code>Index Scan</code></strong>, dropping touched pages ~5&times; (<code>4,500 &rarr; 902</code> pages) and cutting execution to <code>1.377 ms</code>. (Even better in production: a <em>partial index</em> <code>WHERE status = &#39;OVERDUE&#39;</code> from <a href="/courses/postgresql/learn?lessonSlug=postgresql-9-3-khong-dung-selectivity-partial">PostgreSQL 9.3</a> indexes only the 0.5% rare rows instead of all 180,000!)</li>
  <li><strong>Case D (Missing composite index — the real villain):</strong> Fetching 10 recent loans for one student (<code>SE174200</code>) without an index forces a <code>Seq Scan</code> + <code>Sort</code> that discards <strong>179,985 rows</strong> and burns <strong><code>4,503</code> pages (~35.2 MB scanned!)</strong> in <code>19.251 ms</code>. Adding the composite index <code>(borrower_code, borrowed_at DESC)</code> lets PostgreSQL walk the index already in descending order, stop after 10 rows (zero <code>Sort</code>!), and touch only <strong><code>13</code> pages</strong> (<code>shared hit=10 read=3</code> = 104 KB — <strong>346&times; fewer buffers</strong>) in <strong><code>0.074 ms</code></strong> (<strong>260&times; faster</strong>)!</li>
</ol>

<p><strong>Why plans flip between staging and production:</strong> On a staging database seeded with only 300 rows (just ~8 pages), Case D behaves exactly like Case A — PostgreSQL runs a <code>Seq Scan</code> in 0.2 ms and every functional test passes green. The moment production grows to 180,000 rows, the exact same SQL statement without an index starts burning 4,503 pages per call. That is why <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-5-moi-truong">Lesson 2.5</a> and <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Lesson 0.3</a> insist on seeding realistic data volumes (and running <code>ANALYZE</code> so table statistics stay fresh) before trusting any query plan!</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Treating every <code>Seq Scan</code> as a bug (or putting <code>enable_seqscan = off</code> into config).</strong> Blindly indexing tiny lookup tables (<code>lab_devices</code>) or low-selectivity flags (<code>status = &#39;RETURNED&#39;</code>, booleans like <code>is_active = true</code>) creates unused indexes that eat RAM, bloat storage, and slow every <code>INSERT</code>/<code>UPDATE</code>. Worse, setting <code>enable_seqscan = off</code> globally forces PostgreSQL into disastrous full-table index hops. Use <code>SET enable_seqscan = off</code> <em>only</em> inside a local diagnostic session to test whether an index would actually touch fewer <code>BUFFERS</code>.</p></div>

<h3>4. Going deeper: finding which query is ACTUALLY worth fixing under load (Demo 2)</h3>
<p>Knowing how to read <code>EXPLAIN (ANALYZE, BUFFERS)</code> for one query is only half the battle. During a real peak traffic window (like LabFlow opening registration), PostgreSQL executes <strong>dozens of different query templates simultaneously</strong>. Which one do you inspect first? Two common instincts lead engineers straight into a wasted afternoon:</p>
<ul>
  <li><strong>Trap 1 — Sorting by slowest single call (<code>mean_exec_time DESC</code>):</strong> You spot an admin report averaging <code>19.5 ms</code>, spend half a day optimizing it to <code>0.6 ms</code> — and overall system throughput does not move by 1% because that report only runs 1% of the time! (This is <strong>Amdahl&#39;s Law</strong>: making a 4% slice infinitely fast caps total system speedup at ~1.04&times;.)</li>
  <li><strong>Trap 2 — Sorting by call count (<code>calls DESC</code>):</strong> You see the <code>lab_devices</code> catalog lookup running more often than anything else, yet each call takes <code>0.04 ms</code> and touches <code>1</code> page (0.4% of total DB work).</li>
</ul>

<p><strong>The right compass under load:</strong> Turn on <code>pg_stat_statements</code> (plus <code>track_io_timing = on</code>), reset counters with <code>SELECT pg_stat_statements_reset();</code> right before your load window, and rank queries by <strong><code>total_exec_time DESC</code> alongside total buffers burned (<code>shared_blks_hit + shared_blks_read</code>)</strong> — a skill we build out further with <code>auto_explain</code> and Prisma/Hibernate logs in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-2-tim-cham">Lesson 8.2</a> (and <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-4-giam-sat">PostgreSQL 14.4</a> introduced the view basics).</p>

<p>Demo 2 (<code>chay/perf-8-1-neu-da-hoc-pg/02-tim-truy-van-dang-sua.mjs</code>) boots PostgreSQL 14 with <code>shared_preload_libraries=pg_stat_statements</code>, populates three LabFlow tables (<code>lab_devices</code> 60 rows, <code>equipment_loans</code> 160,000 rows, <code>iot_sensor_logs</code> 240,000 rows), and runs a weighted mixed <code>pgbench</code> workload (<code>-c 10 -j 2 -T 3</code>) across three phases — proving the exact cost of picking the wrong query versus the right one:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-8-1-neu-da-hoc-pg/02-tim-truy-van-dang-sua.mjs (core workload excerpt)</span>
<span class="tok-comment">// Requires cong-cu/pg-tam.mjs from Lesson 0.3 (perf-0-3-cai-lab)</span>
pg = await batPgTam(PG_PORT, {
  conf: [
    &#39;shared_preload_libraries=pg_stat_statements&#39;,
    &#39;pg_stat_statements.track=all&#39;,
    &#39;track_io_timing=on&#39;,
  ],
});
pg.psql(&#39;CREATE EXTENSION pg_stat_statements;&#39;);

<span class="tok-comment">// Weighted realistic LabFlow traffic mix (total weight = 100):</span>
<span class="tok-comment">// Q1 (@1):  rare admin IoT aggregate (240k rows, no index -&gt; highest mean_exec_time!)</span>
<span class="tok-comment">// Q2 (@44): frequent student &quot;My Loans&quot; page (160k rows, no index -&gt; #1 total_exec_time!)</span>
<span class="tok-comment">// Q3 (@55): tiny device catalog lookup (60 rows -&gt; highest calls, tiny total time)</span>
const out = pg.chay(&#39;pgbench&#39;, [
  &#39;-n&#39;, &#39;-c&#39;, &#39;10&#39;, &#39;-j&#39;, &#39;2&#39;, &#39;-T&#39;, &#39;3&#39;,
  &#39;-f&#39;, &#96;&#36;{fReport}@1&#96;, &#39;-f&#39;, &#96;&#36;{fLoans}@44&#96;, &#39;-f&#39;, &#96;&#36;{fDevices}@55&#96;, &#39;postgres&#39;,
]);</code></pre>

<p>Run Demo 2 on your machine (takes ~12 seconds):</p>
<pre><code class="language-bash">node chay/perf-8-1-neu-da-hoc-pg/02-tim-truy-van-dang-sua.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, PostgreSQL 14.19, one run — numbers on your machine will differ):</p>

<div class="out">=== DEMO 2: TIM TRUY VAN DANG SUA KHI CA HE THONG DANG CHIU TAI ===
Env: darwin arm64 | Node v26.8.1 | PG 127.0.0.1:19742
PostgreSQL: 14.19 (Homebrew) | pg_stat_statements=ON

--- PHA A: MOC BAN DAU (pgbench c=10, T=3s, tron 3 truy van) ---
Mixed workload: TPS = 1345.0 | avg_latency = 7.43 ms | tx = 4046

1) Neu xep theo mean_exec_time DESC (BAY -&gt; chi nham vao Q1):
Query                             |  Calls |   Mean ms |   Total ms |  Share |  Blks(8KB)
----------------------------------+--------+-----------+------------+--------+-----------
Q1: Admin IoT report (weight 1)   |     47 |   19.53ms |    917.7ms |   3.9% |     239982
Q2: Student loans    (weight 44)  |   1798 |   12.40ms |  22300.2ms |  95.6% |    5600732
Q3: Device catalog   (weight 55)  |   2201 |    0.04ms |     98.1ms |   0.4% |       2201

2) Xep theo total_exec_time DESC (DUNG -&gt; lo thu pham that Q2):
Query                             |  Calls |   Mean ms |   Total ms |  Share |  Blks(8KB)
----------------------------------+--------+-----------+------------+--------+-----------
Q2: Student loans    (weight 44)  |   1798 |   12.40ms |  22300.2ms |  95.6% |    5600732
Q1: Admin IoT report (weight 1)   |     47 |   19.53ms |    917.7ms |   3.9% |     239982
Q3: Device catalog   (weight 55)  |   2201 |    0.04ms |     98.1ms |   0.4% |       2201

--- PHA B: SUA NHAM MUC TIEU (chi them index cho Q1 co mean cham nhat) ---
Mixed workload: TPS = 1341.1 | avg_latency = 7.46 ms | tx = 4039

--- PHA C: SUA DUNG MUC TIEU (them composite index cho Q2 #1 total_exec_time) ---
Mixed workload: TPS = 90473.4 | avg_latency = 0.11 ms | tx = 270997
Query                             |  Calls |   Mean ms |   Total ms |  Share |  Blks(8KB)
----------------------------------+--------+-----------+------------+--------+-----------
Q1: Admin IoT report (weight 1)   |   2594 |    0.59ms |   1522.8ms |  39.0% |    2500232
Q2: Student loans    (weight 44)  | 118773 |    0.01ms |   1275.6ms |  32.7% |    1546742
Q3: Device catalog   (weight 55)  | 149630 |    0.01ms |   1102.7ms |  28.3% |     149630

=&gt; Tong ket: Sua Q1 (cham nhat theo mean) chi doi TPS 1.00x (1345.0 -&gt; 1341.1).
=&gt; Sua Q2 (#1 total_exec_time + Blks) tang TPS 67.3x (1345.0 -&gt; 90473.4) va giam avg_latency 7.43ms -&gt; 0.11ms.</div>

<p>Look at how decisively real measurements settle the argument:</p>
<ol>
  <li><strong>Phase A exposes why <code>mean_exec_time</code> and <code>calls</code> both lie:</strong> Q1 looks slowest per call (<code>19.53 ms</code> vs Q2&#39;s <code>12.40 ms</code>), and Q3 runs the most times (<code>2,201</code> calls). Yet Q2 quietly consumes <strong><code>22,300.2 ms</code> — 95.6% of all database execution time</strong> — and scans <strong><code>5,600,732</code> blocks of 8 KB (&approx; 42.7 GB of buffer touches in 3 seconds!)</strong>.</li>
  <li><strong>Phase B proves Amdahl&#39;s Law painfully:</strong> Adding <code>idx_iot_sensor_code</code> for Q1 sped up Q1 by ~33&times; (<code>19.53 &rarr; 0.59 ms</code>), yet overall system TPS stayed dead flat at <strong><code>1,341.1</code> vs <code>1,345.0</code> (1.00&times;)</strong> and average latency stayed at <code>7.46 ms</code>! Hours of engineering effort on the wrong query produce zero relief for users.</li>
  <li><strong>Phase C unlocks the real bottleneck:</strong> Adding one composite index for Q2 (<code>equipment_loans(borrower_code, borrowed_at DESC)</code>) sends overall TPS soaring <strong>67.3&times;</strong> (<code>1,345.0 &rarr; 90,473.4 TPS</code>) and slashes average latency <strong>67.5&times;</strong> (<code>7.43 &rarr; 0.11 ms</code>). Look at Q2&#39;s buffer efficiency: it dropped from <code>5,600,732 / 1,798 = 3,115 blocks/call</code> down to <code>1,546,742 / 118,773 = 13.0 blocks/call</code> — <strong>239&times; less buffer work per query</strong>!</li>
  <li><strong>Notice how the #1 bottleneck shifts after Phase C:</strong> Once Q2 drops to <code>32.7%</code>, Q1 rises to <code>39.0%</code> (2,594 calls in 3 seconds because total throughput grew 67&times;!) and Q3 reaches <code>28.3%</code>. Every optimization changes the pie chart — which is why you re-query <code>pg_stat_statements</code> after every single change.</li>
</ol>

<p>Bookmark this reusable production triage SQL for PostgreSQL 13+ (<em>illustrative query — not run standalone here; the same ranking columns ran in Demo 2 above; note that PG 12 and older named the columns <code>total_time</code> / <code>mean_time</code></em>):</p>

<pre><code class="language-sql"><span class="tok-comment">-- Production triage query (PostgreSQL 13+): rank by TOTAL execution time + buffers burned</span>
SELECT
  calls,
  round(total_exec_time::numeric, 1) AS total_ms,
  round((total_exec_time * 100.0 / NULLIF(sum(total_exec_time) OVER (), 0))::numeric, 1) AS pct_time,
  round(mean_exec_time::numeric, 2) AS mean_ms,
  (shared_blks_hit + shared_blks_read) AS total_blks_8kb,
  temp_blks_written AS temp_spill_blks,
  left(query, 90) AS query_snippet
FROM pg_stat_statements
ORDER BY total_exec_time DESC
LIMIT 10;</code></pre>

<h3>5. Connecting all three pillars under load: why a bigger pool cannot save a slow query (Demo 3)</h3>
<p>Now tie <strong>Index + EXPLAIN + Connection Pool</strong> into one mental picture. Imagine LabFlow starts throwing HTTP 500s during registration rush with <code>Timed out fetching a new connection from the connection pool</code> (Prisma) or <code>HikariPool - Connection is not available</code> (Spring Boot). The knee-jerk reaction on almost every junior team is: <em>&quot;The pool is full! Raise <code>connection_limit</code> from 10 to 64!&quot;</em></p>

<p>Why does that backfire violently? Apply <strong>Little&#39;s Law</strong> from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-2-thong-luong">Lesson 1.2</a> (<code>L = &lambda; &times; W</code>): if a missing-index query holds a connection for <code>W = 10&ndash;20 ms</code> burning CPU and buffers, opening 64 simultaneous connections does <strong>not</strong> give PostgreSQL 64 CPU cores. Instead, 64 PostgreSQL OS backend processes fight over the same CPU cores, context-switching constantly while scanning the same 4,500 heap pages over and over — throughput hits a ceiling while per-query latency explodes!</p>

<p>Demo 3 (<code>chay/perf-8-1-neu-da-hoc-pg/03-pool-khong-cuu-duoc-truy-van-cham.mjs</code>) proves this directly on PostgreSQL 14 (<code>max_connections=100</code>) by running a 2&times;3 matrix with <code>pgbench</code> (a <strong>closed workload model</strong> where <code>-c 4 / 16 / 64</code> holds exactly 4, 16, or 64 active pool connections continuously busy against our 10-core machine) before and after adding the composite index:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-8-1-neu-da-hoc-pg/03-pool-khong-cuu-duoc-truy-van-cham.mjs (core matrix excerpt)</span>
<span class="tok-comment">// Requires cong-cu/pg-tam.mjs from Lesson 0.3 (perf-0-3-cai-lab)</span>
const pools = [4, 16, 64];

function benchMatrix(stageLabel) {
  for (const c of pools) {
    const threads = Math.min(c, 4);
    const out = pg.chay(&#39;pgbench&#39;, [&#39;-n&#39;, &#39;-c&#39;, String(c), &#39;-j&#39;, String(threads), &#39;-T&#39;, &#39;2&#39;, &#39;-f&#39;, qFile, &#39;postgres&#39;]);
    rows.push({ stageLabel, c, ...parsePgbench(out) });
  }
}
<span class="tok-comment">// Stage 1: NO index (Seq Scan) at pool = 4, 16, 64</span>
<span class="tok-comment">// Stage 2: WITH composite index (borrower_code, borrowed_at DESC) at pool = 4, 16, 64</span></code></pre>

<p>Run Demo 3 on your machine (takes ~14 seconds):</p>
<pre><code class="language-bash">node chay/perf-8-1-neu-da-hoc-pg/03-pool-khong-cuu-duoc-truy-van-cham.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, 10 CPU cores, Node v26.8.1, PostgreSQL 14.19, one run — numbers on your machine will differ):</p>

<div class="out">=== DEMO 3: TANG CO POOL KHONG CUU DUOC TRUY VAN CHAM (INDEX + POOL DUOI TAI) ===
Env: darwin arm64 | Node v26.8.1 | CPU cores=10 | PG 127.0.0.1:19743
PostgreSQL: 14.19 (Homebrew) | max_connections=100

Giai doan                 | Pool(c) |       TPS | Avg Latency |  Tx (2s)
--------------------------+---------+-----------+-------------+---------
1. KHONG index (Seq Scan) |       4 |     442.0 |     9.05 ms |      885
1. KHONG index (Seq Scan) |      16 |     748.6 |    21.37 ms |     1512
1. KHONG index (Seq Scan) |      64 |     911.4 |    70.22 ms |     1827
2. CO composite index     |       4 |   42723.7 |     0.09 ms |    85579
2. CO composite index     |      16 |   88349.4 |     0.18 ms |   176522
2. CO composite index     |      64 |   98982.4 |     0.65 ms |   194555

=&gt; Khong index: nang pool 4 -&gt; 64 (16x ket noi) khong cuu duoc TPS (442.0 -&gt; 911.4), nhung latency phinh 7.8x (9.05ms -&gt; 70.22ms)!
=&gt; Co index: chi can pool=4 da dat 42723.7 TPS (46.9x hon pool=64 khong index!); va khi tang pool len 64, latency tang tu 0.18ms (pool 16) len 0.65ms (pool 64).</div>

<p>Look at all three lessons proven by that 6-row table (note that <code>pgbench</code> uses a closed workload model simulating <code>c</code> saturated pool connections; under an Open web workload, queued HTTP requests wait on top of these query latencies until pool timeout fires):</p>
<ol>
  <li><strong>Raising pool size 16&times; (<code>4 &rarr; 64</code>) cannot rescue an unindexed query:</strong> Throughput barely doubled (<code>442.0 &rarr; 911.4 TPS</code>) because CPU cores were already saturated scanning 150,000 rows, while average query latency exploded <strong>7.8&times;</strong> (<code>9.05 &rarr; 70.22 ms</code>) — obeying Little&#39;s Law (<code>64 / 0.07022 s &approx; 911.4 TPS</code>)!</li>
  <li><strong>Fixing the query beats adding connections by orders of magnitude:</strong> A tiny <strong><code>pool = 4</code></strong> with the composite index delivered <strong><code>42,723.7 TPS</code> at <code>0.09 ms</code></strong> — <strong>46.9&times; more throughput</strong> and ~780&times; lower latency than a bloated 64-connection pool without the index!</li>
  <li><strong>Even on fast indexed queries, oversized pools hurt latency and waste connection budget:</strong> Moving from <code>pool = 16</code> (right near the 10-core machine&#39;s sweet spot) to <code>pool = 64</code> added only 12% more TPS while <strong>multiplying latency 3.6&times;</strong> (<code>0.18 &rarr; 0.65 ms</code>) and burning 64% of PostgreSQL&#39;s <code>max_connections = 100</code> for a single service! In <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-4-pool">Lesson 8.4</a> we will measure exact Prisma/HikariCP pool sizing and PgBouncer multiplexing in depth.</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Trap — Seeing &quot;pool timeout&quot; errors and immediately raising <code>connection_limit</code> and <code>max_connections</code> before checking <code>pg_stat_statements</code>.</strong> A full pool is almost always a <em>symptom</em> of slow queries (missing index, N+1 storm, or lock wait) holding slots too long — not a shortage of connections. Raising pool limits before fixing the #1 query pushes PostgreSQL past its CPU knee, multiplies latency across every endpoint, and risks pushing a 6 GB VPS into Linux OOM kill (<code>exit 137</code>).</p></div>

<div class="note-ct"><p><strong>Applying this directly to <code>cuongthai.com</code> and your LabFlow project:</strong></p>
<ul>
  <li><strong>On <code>cuongthai.com</code> (single 6 GB VPS: Cloudflare &rarr; nginx &rarr; Docker Compose with Next.js, Express/Prisma, PostgreSQL, Redis):</strong> Remember two hard realities of that box: (1) PostgreSQL defaults to <code>max_connections = 100</code> (where 12 processes &times; pool 10 already exceeded the cap!), and (2) RAM is shared across all containers — parallel Docker builds once triggered Linux OOM kill (<code>exit 137</code>), and Cloudflare cuts requests past <code>~100&ndash;125 s</code> (<code>524</code>). Never raise <code>max_connections</code> blindly on that 6 GB VPS; enable <code>pg_stat_statements</code>, fix the #1 <code>total_exec_time</code> query first, and keep Prisma&#39;s <code>connection_limit</code> compact.</li>
  <li><strong>On LabFlow (team project):</strong> Before demo day or registration rush, seed at least 100,000+ rows into <code>equipment_loans</code>, <code>lab_bookings</code>, and <code>iot_sensor_logs</code>, run your load scenario, and inspect Top 5 queries by <code>total_exec_time</code> + <code>BUFFERS</code>. Fixing one missing composite index before launch protects the whole app far better than tripling pool size.</li>
</ul></div>

<h3>6. &quot;What if…?&quot; scenarios, real incidents, and the attacker&#39;s angle</h3>

<h4>Three &quot;What if…?&quot; scenarios</h4>
<ul>
  <li><strong>What if <code>EXPLAIN (ANALYZE, BUFFERS)</code> shows <code>shared hit=4500</code> and <code>shared read=0</code> (100% RAM cache hit) on your dev laptop — why will it still collapse in production?</strong> Because <code>shared hit</code> is <em>not</em> zero-cost: touching 4,500 pages (~35 MB) in RAM per query still burns CPU cycles and buffer-mapping locks at 200 req/s (just like Demo 2 Phase A, where all 5.6 million block touches were RAM hits and TPS still stalled at 1,345!). Even worse, when production tables grow larger than RAM, those <code>shared hit</code> blocks turn into disk <code>shared read</code> and latency spikes 10&ndash;100&times;.</li>
  <li><strong>What if you run plain <code>CREATE INDEX idx_loans_borrower_time ON equipment_loans (...)</code> directly on a live 50-million-row production table during peak traffic?</strong> Plain <code>CREATE INDEX</code> acquires a <code>SHARE</code> lock on the table, which lets <code>SELECT</code> continue but <strong>blocks every <code>INSERT</code>, <code>UPDATE</code>, and <code>DELETE</code></strong> until the index build finishes — freezing checkout or booking writes for minutes and piling up every connection in the pool! In production, always use <strong><code>CREATE INDEX CONCURRENTLY</code></strong> (takes longer, cannot run inside a transaction block, and if interrupted leaves an <code>INVALID</code> index you must drop/rebuild).</li>
  <li><strong>What if you add an index, run <code>EXPLAIN (ANALYZE, BUFFERS)</code>, and PostgreSQL STILL picks <code>Seq Scan</code> on a huge table even for a selective filter?</strong> Check four culprits immediately: (1) stale statistics — run <code>ANALYZE table_name;</code> and compare estimated <code>rows=</code> vs <code>actual rows=</code>; (2) a function or implicit cast wrapping the indexed column (<code>WHERE lower(borrower_code) = ...</code> or passing an integer to a <code>TEXT</code> column); (3) leading wildcard (<code>LIKE &#39;%174200&#39;</code>); or (4) wrong column order in a composite index (filtering only on the second column).</li>
</ul>

<h4>Real incidents &amp; engineering lessons</h4>
<ul>
  <li><strong>Cloudflare global 5xx outage triggered by a database query change (18/11/2025):</strong> In their official postmortem, Cloudflare documented how a ClickHouse permission change at 11:05 UTC caused a metadata query generating Bot Management&#39;s &quot;feature file&quot; to return duplicate rows, nearly doubling the file past a pre-allocated 200-feature limit in Cloudflare&#39;s FL2 core proxy (triggering a Rust <code>unwrap()</code> panic and global 5xx errors from 11:20 UTC until core recovery at 14:30 UTC and full recovery at 17:06 UTC). <em>Lesson:</em> database query behavior and returned row volume are part of your production reliability boundary — monitor query row counts and validate generated data like untrusted input.</li>
  <li><strong>GitLab.com database outage under load crisis (31/01/2017):</strong> In their public postmortem, GitLab documented how spam load caused severe database replication lag; during frantic troubleshooting, an engineer accidentally wiped the primary data directory (thinking it was the lagging secondary), and silent backup failures (version-mismatched <code>pg_dump</code>, blocked alert emails) forced recovery from a staging LVM snapshot, losing roughly six hours of production data. <em>Lesson:</em> when a database slows down under load, rely on calm, pre-configured diagnostics (<code>pg_stat_statements</code>, <code>pg_stat_activity</code>) and tested backups — never improvise destructive commands under panic.</li>
  <li><strong>Real lesson on <code>cuongthai.com</code> (03/07/2026 &amp; 06/07/2026 deploy races):</strong> Two overlapping auto-deploys triggered by pushes to <code>main</code> raced each other so the feed returned HTTP 500 because the database schema trailed the new backend image; three days later another race killed the backend container (<code>Exited (137)</code>). <em>Lesson:</em> database schema migrations, index builds, and backend rollouts must run through one serialized script with pre-checks — never racing jobs.</li>
</ul>

<h4>Attacker&#39;s angle</h4>
<ul>
  <li><strong>Threat 1 — Database Query-Amplification DoS (turning one missing index into a cheap outage):</strong> An attacker does not need gigabits of bandwidth to knock down a PostgreSQL-backed API. By discovering one public or authenticated endpoint that triggers a full-table <code>Seq Scan</code> (an unindexed search/filter parameter, <code>ILIKE &#39;%...%&#39;</code>, or huge <code>OFFSET</code> pagination) and sending just a few dozen requests per second, they force PostgreSQL to scan gigabytes of buffers per second, pin CPU at 100%, and starve the entire connection pool for every legitimate user. <em>Defense:</em> allowlist filter and sort columns (see <a href="/courses/api-design/learn?lessonSlug=api-3-4-sap-xep">API Design 3.4</a>), enforce strict <code>LIMIT</code> ceilings and keyset pagination (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-5-phan-trang-khoa">Lesson 8.5</a>), set a per-role <code>statement_timeout</code> (e.g., 3&ndash;5 s for web APIs) so no runaway query holds a pool slot indefinitely, and pair with rate limiting (you will study traffic defense in depth in <a href="/courses/ddos-protection">DDoS Protection</a>).</li>
  <li><strong>Threat 2 — Exposing SQL structure or user PII via error responses and shared <code>EXPLAIN</code> dumps:</strong> Leaving raw Prisma/PostgreSQL error messages in HTTP 500 responses reveals table/column names and constraint logic; pasting raw <code>EXPLAIN (ANALYZE, BUFFERS)</code> outputs from production into public web visualizers or chat leaks real user emails, student codes, or tokens embedded in <code>Filter:</code> and <code>Index Cond:</code> lines. <em>Defense:</em> never return raw DB errors to clients (see <a href="/courses/web-security">Web Security</a>), use parameterized queries everywhere, and scrub literal user values before sharing any execution plan.</li>
</ul>

<h3>7. How companies do this in practice</h3>
<p>Mature backend and SRE teams never wait for a launch-day crash to inspect PostgreSQL — they follow a four-stage database performance loop on every release:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Day-1 Instrumentation &amp; Guardrails</div><div class="lz-nsub">Enable <code>pg_stat_statements</code>, <code>track_io_timing</code>, <code>log_min_duration_statement</code>, and a web-role <code>statement_timeout</code> from day one — never try to restart production to turn them on mid-outage.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Approved Staging Load Test with Reset Stats</div><div class="lz-nsub">Seed staging with production-scale row counts, notify the team, run <code>SELECT pg_stat_statements_reset();</code>, execute the SLO-gated load test, and export Top 10 queries ranked by <code>total_exec_time</code> and <code>shared_blks_hit + read</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">EXPLAIN (ANALYZE, BUFFERS) + Safe Rollout</div><div class="lz-nsub">Dissect only the top impact queries, apply ONE isolated change (using <code>CREATE INDEX CONCURRENTLY</code> in production), re-run the exact load test, and attach the before/after report (TPS, <code>p95</code>, Buffers/call) to the PR for Tech Lead review.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Continuous Guard &amp; Index Hygiene</div><div class="lz-nsub">Keep smoke perf thresholds in CI, alert on DB pool wait + buffer-hit drops + slow queries, and audit <code>pg_stat_user_indexes</code> periodically to drop unused indexes that slow writes.</div></div></div>
</div>

<h3>8. What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] &quot;I created a B-tree index on <code>equipment_loans(status)</code>, ran <code>EXPLAIN ANALYZE</code> for <code>WHERE status = &#39;RETURNED&#39;</code>, and PostgreSQL still chose <code>Seq Scan</code>. Is the index broken?&quot;</strong>
    <ul>
      <li><em>Model answer:</em> Usually no — PostgreSQL&#39;s cost-based planner likely chose <code>Seq Scan</code> because it is actually cheaper! If <code>&#39;RETURNED&#39;</code> matches ~75&ndash;80% of rows (low selectivity), those rows span almost every page of the table, so scanning the table sequentially touches fewer 8 KB buffers than traversing an index plus visiting all heap pages (as we proved in Demo 1: 4,500 vs 4,622 pages). Same thing happens on tiny tables of a few pages. Only if the filter is highly selective (e.g., 0.5% of rows) and Postgres still Seq Scans should I check stale statistics (<code>ANALYZE</code>), functions/casts on the column, or wrong composite column order.</li>
      <li><em>Follow-up &quot;Why?&quot;:</em> &quot;What if you still need fast queries for the rare 0.5% <code>status = &#39;OVERDUE&#39;</code> rows without indexing the 78% <code>RETURNED</code> rows?&quot; &rarr; Create a <strong>partial index</strong>: <code>CREATE INDEX idx_loans_overdue ON equipment_loans (borrowed_at) WHERE status = &#39;OVERDUE&#39;;</code> — tiny footprint on disk/RAM, zero write overhead for <code>RETURNED</code> rows, and instant lookups for overdue loans.</li>
      <li><em>Common mistake:</em> Saying &quot;Seq Scan is always bad, set <code>enable_seqscan = off</code> to force the index.&quot;</li>
    </ul>
  </li>
  <li><strong>[Junior · 1&ndash;2 years] &quot;Why do experienced engineers always ask for <code>EXPLAIN (ANALYZE, BUFFERS)</code> instead of plain <code>EXPLAIN ANALYZE</code>?&quot;</strong>
    <ul>
      <li><em>Model answer:</em> Plain <code>EXPLAIN ANALYZE</code> only shows wall-clock <code>Execution Time</code>, which fluctuates with OS scheduling, CPU contention, and whether pages happened to be warm in RAM. Adding <code>BUFFERS</code> prints exact 8 KB page counts — <code>shared hit</code> (RAM), <code>shared read</code> (OS/disk), and <code>temp written</code> (disk spill) — which measure the objective work PostgreSQL did. A query running in 19 ms on an idle laptop while burning 4,503 buffers (~35 MB) for 10 rows is a ticking bomb under 200 req/s load, and <code>BUFFERS</code> exposes it immediately.</li>
      <li><em>Follow-up &quot;Why?&quot;:</em> &quot;Does <code>shared hit=4500</code> with <code>shared read=0</code> mean the query is fast enough for production?&quot; &rarr; No! Scanning 35 MB in RAM per request still burns CPU and buffer-pool latches under concurrency, and once production data outgrows RAM, those hits turn into disk reads.</li>
      <li><em>Common mistake:</em> Judging a query safe just because <code>Execution Time &lt; 25 ms</code> on a quiet dev laptop, or running <code>EXPLAIN ANALYZE DELETE ...</code> without wrapping in <code>BEGIN; ... ROLLBACK;</code>.</li>
    </ul>
  </li>
  <li><strong>[Mid-level] &quot;Under load, <code>pg_stat_statements</code> shows Query A (<code>mean = 45 ms</code>, <code>calls = 30</code>) and Query B (<code>mean = 12 ms</code>, <code>calls = 4,000</code>). Which query do you optimize first, and how do you measure success?&quot;</strong>
    <ul>
      <li><em>Model answer:</em> Query B first! Multiply calls by mean: Query A spent <code>1,350 ms</code> total (~2.7% of DB time), whereas Query B spent <code>48,000 ms</code> total (~97.3% of DB time). By Amdahl&#39;s Law, optimizing Query A first cannot move total system throughput meaningfully (we measured <code>1.00&times;</code> in Demo 2 Phase B), whereas fixing Query B directly relieves the database for every endpoint. To measure success, I inspect Query B with <code>EXPLAIN (ANALYZE, BUFFERS)</code>, reset <code>pg_stat_statements</code>, apply one isolated fix, and re-run the exact same mixed load test comparing overall TPS, client <code>p95</code>, and buffers per call.</li>
      <li><em>Follow-up &quot;Why?&quot;:</em> &quot;When would you still care about Query A even though its total time is only 2.7%?&quot; &rarr; If Query A directly backs a user-facing endpoint with a strict per-endpoint SLO, if it holds heavy locks blocking other transactions, or if it risks timing out (e.g., hitting Cloudflare&#39;s ~100&ndash;125 s <code>524</code> ceiling) — and of course right after fixing Query B, Query A&#39;s percentage share rises!</li>
      <li><em>Common mistake:</em> Always chasing the single slowest query in the slow-query log without checking call frequency and total execution share.</li>
    </ul>
  </li>
  <li><strong>[Senior / SRE · 3+ years] &quot;During peak traffic, our Node.js/Spring API throws connection pool timeouts while PostgreSQL CPU sits at 95%. A teammate suggests increasing the app pool from 10 to 60 and raising <code>max_connections</code> from 100 to 400. What do you do?&quot;</strong>
    <ul>
      <li><em>Model answer:</em> I push back against raising pool size or <code>max_connections</code> while DB CPU is already 95%. Pool exhaustion is a symptom of slow queries (or lock waits / N+1 loops) holding slots too long — adding 6&times; more active PostgreSQL processes onto saturated CPU cores worsens context switching, multiplies latency (as Demo 3 showed: <code>9.05 &rarr; 70.22 ms</code>), and risks OOM killing Postgres when <code>work_mem</code> multiplies across 400 backends. Instead, I immediately check <code>pg_stat_activity</code> (active queries, <code>wait_event</code>, <code>idle in transaction</code>) and <code>pg_stat_statements</code> (top <code>total_exec_time</code> and buffer burners), verify whether a runaway query or missing index is saturating CPU, apply a targeted fix (e.g., <code>CREATE INDEX CONCURRENTLY</code>, <code>statement_timeout</code>, or shedding non-critical traffic), and only revisit pool sizing or PgBouncer after query work is under control.</li>
      <li><em>Follow-up &quot;Why?&quot;:</em> &quot;When DOES raising connection count or adding PgBouncer actually help?&quot; &rarr; When queries are already fast, DB CPU has plenty of headroom, and many app replicas/serverless workers hold mostly idle connections that exceed <code>max_connections</code> — then PgBouncer in transaction mode multiplexes hundreds of client connections onto a small, CPU-matched pool of server connections.</li>
      <li><em>Common mistake:</em> Treating &quot;pool exhausted&quot; as &quot;pool too small&quot; and blindly cranking up <code>max_connections</code> during a CPU saturation incident.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li><strong>Verify your lab helper and run all three demos locally</strong> on <code>127.0.0.1</code> (requires <code>cong-cu/pg-tam.mjs</code> from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Lesson 0.3</a>):<br>
  <code>node chay/perf-8-1-neu-da-hoc-pg/01-explain-buffers-seq-scan.mjs</code><br>
  <code>node chay/perf-8-1-neu-da-hoc-pg/02-tim-truy-van-dang-sua.mjs</code><br>
  <code>node chay/perf-8-1-neu-da-hoc-pg/03-pool-khong-cuu-duoc-truy-van-cham.mjs</code></li>
  <li><strong>Test selectivity flipping yourself (Demo 1):</strong> In <code>chay/perf-8-1-neu-da-hoc-pg/01-explain-buffers-seq-scan.mjs</code>, add a fifth check filtering <code>status = &#39;BORROWED&#39;</code> (~22% of 180,000 rows) with <code>EXPLAIN (ANALYZE, BUFFERS)</code> and observe whether PostgreSQL chooses <code>Seq Scan</code>, <code>Bitmap Heap Scan</code>, or <code>Index Scan</code> — compare touched pages against Case B (78%) and Case C (0.5%), then revert your temporary edit.</li>
  <li><strong>Find the knee of your own CPU core count (Demo 3):</strong> In <code>chay/perf-8-1-neu-da-hoc-pg/03-pool-khong-cuu-duoc-truy-van-cham.mjs</code>, edit <code>const pools = [4, 16, 64];</code> to include your machine&#39;s core count and 2&times; core count (for example <code>[2, 4, 8, 16, 32, 64]</code>), re-run, and note the exact pool size where TPS plateaus while average latency starts climbing rapidly. Restore <code>[4, 16, 64]</code> afterward.</li>
  <li><strong>Log your Chapter 8 opening baseline in <code>perf-log.md</code>:</strong> Append a short entry to your <code>perf-log.md</code> (started in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-4-lab">Lab 0</a>) recording your local Demo 2 (Phase A &rarr; B &rarr; C TPS and Q2 buffers/call) and Demo 3 (<code>pool=4</code> indexed vs <code>pool=64</code> unindexed) results, plus one sentence explaining why you will never sort <code>pg_stat_statements</code> by <code>mean_exec_time</code> alone.</li>
</ol>
<p><strong>Done when:</strong> All three scripts exit with status <code>0</code> cleanly (zero leftover temp PostgreSQL processes), you have verified the exact <code>Buffers: shared hit/read</code> drop on Case D and the TPS jump in Demo 2 Phase C on your own hardware, and your <code>perf-log.md</code> contains your local before/after table.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">EXPLAIN (ANALYZE, BUFFERS)</span><span class="v">Executes a query and reports both actual timings/row counts and exact 8 KB pages touched (<code>shared hit</code>, <code>shared read</code>, <code>temp</code>).</span></div>
  <div class="kv"><span class="k">Shared Buffer Hit / Read</span><span class="v">8 KB pages served from PostgreSQL&#39;s RAM cache (<code>hit</code>) versus fetched from OS cache or physical disk (<code>read</code>).</span></div>
  <div class="kv"><span class="k">Selectivity</span><span class="v">The fraction of rows matched by a filter; high selectivity (few rows) favors Index Scan, while low selectivity (most rows) favors Seq Scan.</span></div>
  <div class="kv"><span class="k">Sequential Scan (Seq Scan)</span><span class="v">Reading every table page in order; faster than an index on tiny tables or low-selectivity queries, harmful when filtering a handful of rows from a large table.</span></div>
  <div class="kv"><span class="k">pg_stat_statements</span><span class="v">Built-in PostgreSQL extension tracking cumulative calls, execution time, and buffer usage per normalized query template.</span></div>
  <div class="kv"><span class="k">Total Execution Time Share</span><span class="v">Percentage of total database CPU/execution time consumed by one query template (<code>calls &times; mean_exec_time</code>); the primary ranking metric under load.</span></div>
  <div class="kv"><span class="k">CREATE INDEX CONCURRENTLY</span><span class="v">Non-blocking index build in PostgreSQL that avoids locking out production <code>INSERT</code>/<code>UPDATE</code>/<code>DELETE</code> writes.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>PostgreSQL Chapters 9, 10 and 14 give you the building blocks (indexes, <code>EXPLAIN</code>, pooling); Chapter 8 teaches you how to combine them <em>under concurrent traffic</em> so you fix the query that actually bottlenecks the whole system.</li>
  <li>Always run <code>EXPLAIN (ANALYZE, BUFFERS)</code> rather than relying on <code>Execution Time</code> alone: wall-clock time fluctuates with cache warmth and jitter, whereas 8 KB buffer counts expose true work (in Demo 1 Case D, a composite index cut buffers <strong>346&times;</strong> from <code>4,503</code> to <code>13</code> pages and latency <strong>260&times;</strong> from <code>19.251</code> to <code>0.074 ms</code>).</li>
  <li><strong>Seq Scan is not always bad:</strong> on tiny tables (Demo 1 Case A: <code>1</code> page vs <code>2</code> pages forced) and low-selectivity filters matching ~78% of rows (Case B: <code>4,500</code> vs <code>4,622</code> pages forced), Seq Scan genuinely touches fewer buffers than an index.</li>
  <li>When the whole system is under load, rank <code>pg_stat_statements</code> by <strong><code>total_exec_time</code> and total buffers burned</strong>, never by <code>mean_exec_time</code> or <code>calls</code> alone: in Demo 2, fixing the slowest single query (Q1, 3.9% share) yielded <strong>1.00&times;</strong> TPS gain, while fixing the #1 total-time query (Q2, 95.6% share) jumped overall TPS <strong>67.3&times;</strong> (<code>1,345.0 &rarr; 90,473.4</code>).</li>
  <li><strong>A bigger connection pool cannot save a slow query:</strong> in Demo 3, raising pool size 16&times; (<code>4 &rarr; 64</code>) on an unindexed query only inflated average latency <strong>7.8&times;</strong> (<code>9.05 &rarr; 70.22 ms</code>), whereas fixing the index let a tiny <code>pool = 4</code> achieve <strong>46.9&times;</strong> more TPS than <code>pool = 64</code> without index.</li>
  <li>Protect production safely: enable <code>pg_stat_statements</code> and <code>statement_timeout</code> from day one, build live indexes with <code>CREATE INDEX CONCURRENTLY</code>, and guard search/pagination routes against query-amplification DoS.</li>
</ul>

<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Official Documentation</span><span class="lc-sub">Authoritative reference for Using EXPLAIN, B-tree/partial indexes, planner statistics, and CREATE INDEX CONCURRENTLY.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/pgstatstatements.html" target="_blank" rel="noopener">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Docs — pg_stat_statements</span><span class="lc-sub">Exact configuration parameters, view columns (total_exec_time, shared_blks_hit/read, temp_blks_written), and reset functions.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/pgbench.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Docs — pgbench</span><span class="lc-sub">How to benchmark custom SQL files with weighted workloads (-f file@weight) and simulate concurrent connection pools.</span></span>
</a>
<a class="link-card" href="https://github.com/brettwooldridge/HikariCP/wiki/About-Pool-Sizing" target="_blank" rel="noopener">
  <span class="lc-ico">🧵</span>
  <span class="lc-body"><span class="lc-title">HikariCP Wiki — About Pool Sizing</span><span class="lc-sub">Why smaller connection pools outperform oversized pools under CPU/disk contention (deepened further in Lesson 8.4).</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog — 18 November 2025 Outage Postmortem</span><span class="lc-sub">Real incident showing how a database query row-count change cascaded past a downstream 200-feature memory limit.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">GitLab Blog — Postmortem of Database Outage (31/01/2017)</span><span class="lc-sub">Why calm diagnostics and tested backups matter when heavy database load pushes a team into crisis mode.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 8 · Bài 8.1 · Cơ sở dữ liệu dưới tải</span>
<h2>Index, EXPLAIN và pool cho biết một truy vấn chạy ra sao; dưới tải, BUFFERS và tổng thời gian mới chỉ ra truy vấn nào đang giết cả hệ thống</h2>
<p class="lead">Ở Chương 6 và Chương 7, bạn đã học cách bắt profile Node.js và Java khi CPU, event loop lag hay GC nhảy vọt. Nhưng khi mọi đồng hồ ở tầng ứng dụng đều êm ru mà <code>p95</code> phía người dùng vẫn leo thang, nút thắt phổ biến nhất của một hệ thống web lại chính là <strong>PostgreSQL</strong> — và thường là do cách ứng dụng gọi nó. Nếu bạn đã học khoá PostgreSQL (Chương 9, 10 và 14), bạn đã nắm chỉ mục B-tree, <code>EXPLAIN ANALYZE</code> và bể kết nối (connection pool). Bài này gói cả ba trụ cột đó vào đúng một trang tra cứu dưới tải thật, chứng minh vì sao <code>EXPLAIN (ANALYZE, BUFFERS)</code> đáng tin hơn mili-giây đơn lẻ và vì sao <strong>Seq Scan không phải lúc nào cũng xấu</strong> (Demo 1), đi sâu cách tìm <em>đúng một</em> truy vấn đáng sửa khi cả hệ thống đang chịu tải hỗn hợp — nơi sửa nhầm truy vấn chậm nhất theo trung bình chỉ đổi TPS <strong>1,00 lần</strong> còn sửa đúng truy vấn #1 theo tổng thời gian kéo TPS vọt lên <strong>67,3 lần</strong> (Demo 2), và chứng minh tăng cỡ pool từ 4 lên 64 không cứu được truy vấn chậm trong khi chỉ cần pool 4 kết nối đi kèm đúng index đã đạt TPS cao gấp <strong>46,9 lần</strong> (Demo 3).</p>

<h3>1. Ôn PostgreSQL Chương 9, 10, 14 trong một trang: ba trụ cột khi đặt dưới tải thật</h3>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/postgresql/learn?lessonSlug=postgresql-9-1-chi-muc-la-gi">PostgreSQL 9.1 — Chỉ mục là gì: B-tree, Seq Scan vs Index Scan</a>, <a href="/courses/postgresql/learn?lessonSlug=postgresql-10-1-doc-explain">10.1 — Đọc một plan: EXPLAIN vs EXPLAIN ANALYZE</a> và <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-2-pool-pgbouncer">14.2 — Pool: trong app, và đứng trước app</a>: bạn đã biết cây B-tree giúp Postgres nhảy thẳng tới dòng khớp thay vì quét cả bảng, cách đọc cây kế hoạch từ nút thụt sâu nhất đi ra (so <code>rows=</code> ước lượng với <code>actual rows=</code> và nhân với <code>loops=</code>), và vì sao mỗi kết nối PostgreSQL là một tiến trình hệ điều hành nên pool phải nhỏ gọn, lọt dưới <code>max_connections</code> (hoặc đứng sau PgBouncer). Ở đây ta <strong>KHÔNG</strong> giảng lại phần nền đó — ta đặt cả ba trụ cột cạnh nhau <em>khi nhiều luồng tải đang đập vào cùng lúc</em> để chọn đúng chỗ cần sửa trước.</p></div>

<p><strong>Chưa học khoá PostgreSQL?</strong> Chỉ cần nắm ba ý ngắn sau là bạn theo trọn vẹn mọi phép đo trong bài: (1) <strong>Index (chỉ mục, mặc định là cây B-tree)</strong> là cấu trúc tra cứu đã sắp xếp nằm cạnh bảng giúp PostgreSQL nhảy tới dòng cần tìm trong vài bước thay vì đọc lần lượt từ đầu tới cuối bảng (<em>Seq Scan — quét tuần tự</em>); (2) <strong><code>EXPLAIN</code></strong> hỏi bộ lập kế hoạch (planner) dự định chạy truy vấn thế nào mà không chạy thật, còn <strong><code>EXPLAIN ANALYZE</code></strong> chạy thật câu lệnh rồi in thời gian và số dòng thực tế (với lệnh sửa/xoá luôn bọc trong <code>BEGIN; EXPLAIN ANALYZE ...; ROLLBACK;</code>); (3) <strong>Connection pool (bể kết nối)</strong> giữ sẵn một số lượng nhỏ kết nối PostgreSQL mở sẵn để cho các request mượn vì mỗi kết nối PostgreSQL là một tiến trình hệ điều hành riêng — quá nhiều tiến trình cùng chạy trên ít nhân CPU chỉ làm tất cả chậm đi.</p>

<p>Hãy quay lại hình ảnh <strong>quán phở giờ trưa cao điểm</strong>. <strong>Index (chỉ mục)</strong> giống sơ đồ dán nhãn từng ngăn tủ để đầu bếp lấy ngay hoa hồi trong hai giây thay vì bới tung cả kho. <strong><code>EXPLAIN (ANALYZE, BUFFERS)</code></strong> là bảng chấm công đếm rõ đầu bếp phải <em>mở bao nhiêu ngăn tủ</em> để nấu một bát, chứ không chỉ bấm đồng hồ giây lúc quán vắng khách. Còn <strong>connection pool (bể kết nối)</strong> là số bàn đặt sẵn vừa khít sức bếp: kê thêm gấp 16 lần số bàn sẽ chẳng giúp quán ra món nhanh hơn chút nào nếu mỗi tô phở đầu bếp vẫn phải chạy vào bới tung cả kho!</p>

<p>Ghim ngay <strong>bảng nối một trang</strong> này cạnh terminal mỗi khi bài load test chỉ thẳng về PostgreSQL (từ <a href="/courses/performance-load-testing/learn?lessonSlug=perf-6-1-neu-da-hoc-obs">Bài 6.1</a>: <code>p95</code> phía khách cao nhưng CPU và event loop của Node/JVM đều êm):</p>

<table>
<thead>
<tr><th>Trụ cột PostgreSQL</th><th>Điều đã biết trên một truy vấn lúc rảnh</th><th>Điều thay đổi khi đặt dưới tải thật</th><th>Chương 8 đi sâu thêm ở đâu</th></tr>
</thead>
<tbody>
<tr>
  <td><strong>Chỉ mục (Index)</strong><br>(<a href="/courses/postgresql/learn?lessonSlug=postgresql-9-1-chi-muc-la-gi">PG 9.1</a>, <a href="/courses/postgresql/learn?lessonSlug=postgresql-9-3-khong-dung-selectivity-partial">9.3</a>)</td>
  <td>B-tree biến Seq Scan chậm thành Index Scan; thừa index làm chậm lệnh ghi</td>
  <td>Kế hoạch lật mặt giữa staging ít dòng và production nhiều dòng; Seq Scan lại <em>nhanh hơn</em> ở bảng nhỏ hoặc bộ lọc khớp nhiều dòng; chỉ một truy vấn nóng thiếu index đủ làm nghẽn CPU và buffer của mọi truy vấn khác</td>
  <td>Tìm đúng truy vấn thiếu index dưới tải hỗn hợp (bài này &amp; <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-2-tim-cham">8.2</a>), diệt bão N+1 trong Prisma/JPA (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-3-n-cong-1">8.3</a>), phân trang keyset (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-5-phan-trang-khoa">8.5</a>)</td>
</tr>
<tr>
  <td><strong>EXPLAIN</strong><br>(<a href="/courses/postgresql/learn?lessonSlug=postgresql-10-1-doc-explain">PG 10.1</a>, <a href="/courses/postgresql/learn?lessonSlug=postgresql-10-4-buffers-tinh-chinh">10.4</a>)</td>
  <td>Đọc cây từ trong ra; so số dòng ước lượng với thực tế; nhân với <code>loops</code></td>
  <td><code>Execution Time</code> một lần chạy bị nhiễu bởi cache nóng/lạnh và nhịp CPU — <code>BUFFERS</code> (số trang 8 KB chạm tới) mới đo đúng khối lượng việc; chỉ chạy EXPLAIN cho truy vấn thực sự chiếm tỉ trọng lớn tổng thời gian</td>
  <td><code>EXPLAIN (ANALYZE, BUFFERS)</code> (bài này), <code>pg_stat_statements</code> + <code>auto_explain</code> + log truy vấn ORM (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-2-tim-cham">8.2</a>)</td>
</tr>
<tr>
  <td><strong>Connection Pool</strong><br>(<a href="/courses/postgresql/learn?lessonSlug=postgresql-14-1-gia-ket-noi">PG 14.1</a>, <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-2-pool-pgbouncer">14.2</a>)</td>
  <td>Tái dùng kết nối; giữ <code>số instance &times; pool &lt; max_connections</code>; cần thì thêm PgBouncer</td>
  <td>Một truy vấn chậm giữ suất pool lâu gấp trăm lần, làm chết đói cả các route nhanh theo định luật Little; tăng cỡ pool để &quot;chữa&quot; timeout chỉ tăng tranh chấp CPU và làm độ trễ phình to hơn</td>
  <td>Tương tác pool với truy vấn chậm (bài này), đo chọn cỡ pool Prisma/HikariCP &amp; PgBouncer (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-4-pool">8.4</a>), tranh chấp khoá (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-5-phan-trang-khoa">8.5</a>)</td>
</tr>
</tbody>
</table>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tầng 1 · Load Test &amp; Đồng hồ App</span><span class="lz-v"><code>p95/p99</code> phía khách vỡ SLO nhưng CPU và event loop lag của Node/JVM đều êm &rarr; nút thắt nằm ở I/O hạ nguồn (PostgreSQL).</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 2 · Phân loại toàn hệ thống</span><span class="lz-v">Soi <code>pg_stat_statements</code> xếp theo <code>total_exec_time</code> và <code>shared_blks_hit + read</code> (kèm <code>pg_stat_activity</code> xem chờ khoá/I/O trực tiếp) để khoanh thủ phạm #1.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 3 · Giải phẫu một truy vấn</span><span class="lz-v">Chạy <code>EXPLAIN (ANALYZE, BUFFERS)</code> trên đúng truy vấn top đầu với cỡ dữ liệu thật để đọc số trang 8 KB, lượng dòng lọc bỏ và tràn Sort ra đĩa.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 4 · Sửa một thứ &amp; Đo lại</span><span class="lz-v">Thêm đúng một index, bỏ N+1 hoặc chỉnh cỡ pool theo số đo &rarr; reset thống kê, chạy lại y hệt bài tải, kiểm chứng TPS và <code>p95</code>.</span></div>
</div>

<h3>2. EXPLAIN (ANALYZE, BUFFERS): vì sao Execution Time một mình biết nói dối, còn số trang 8 KB thì không</h3>
<p>Hầu hết lập trình viên khi mới dùng <code>EXPLAIN ANALYZE</code> đều nhìn thẳng xuống dòng cuối: <code>Execution Time: 19,2 ms</code>. Trên chiếc laptop đang rảnh rỗi, 19 ms nghe có vẻ quá ổn — còn cách rất xa ngưỡng SLO 200 ms của API. Nhưng dưới tải đồng thời thật, chỉ nhìn mỗi con số mili-giây ấy rất dễ bị đánh lừa vì hai lý do:</p>
<ul>
  <li><strong>Cache nóng/lạnh và nhiễu CPU bóp méo thời gian thực thi:</strong> Lần chạy đầu đọc đĩa có thể mất 120 ms; lần hai trúng RAM chỉ còn 19 ms; một câu dưới 1 ms có khi lúc ra <code>0,046 ms</code> lúc ra <code>0,033 ms</code> thuần tuý do lịch lập trình của hệ điều hành.</li>
  <li><strong>Mili-giây che giấu mức độ đốt băng thông bộ nhớ và đĩa:</strong> PostgreSQL lưu mọi dữ liệu bảng và chỉ mục thành các <strong>trang cố định 8 KB (page/block)</strong> (<code>block_size = 8192</code>). Một truy vấn chạy mất 19 ms lúc máy vắng vì phải quét <strong>4.500 trang (&approx; 35 MB)</strong> trong RAM sẽ đòi tới <strong>7 GB/giây</strong> băng thông quét buffer khi gặp 200 request/giây — ép mọi nhân CPU lên 100%!</li>
</ul>

<p>Chỉ cần thêm đúng một từ — <strong><code>BUFFERS</code></strong> — vào lệnh <code>EXPLAIN (ANALYZE, BUFFERS)</code>, bạn sẽ thấy khối lượng dữ liệu <em>khách quan</em> mà PostgreSQL thực sự phải chạm tay vào, bất chấp máy lúc đó rảnh hay bận:</p>
<ul>
  <li><strong><code>shared hit=N</code> (trúng bộ đệm dùng chung):</strong> <code>N</code> trang 8 KB đã nằm sẵn trong vùng RAM <code>shared_buffers</code> của PostgreSQL. Nhanh hơn đọc đĩa rất nhiều nhưng <em>không hề miễn phí</em> — hàng nghìn <code>shared hit</code> mỗi lần gọi vẫn đốt CPU và gây tranh chấp chốt khoá nội bộ (buffer latch) khi nhiều luồng chạy song song.</li>
  <li><strong><code>shared read=M</code> (đọc từ ngoài shared_buffers):</strong> <code>M</code> trang trượt khỏi <code>shared_buffers</code>, phải xin từ page cache của hệ điều hành hoặc đọc đĩa SSD thật. Khi tập dữ liệu nóng phình to hơn RAM ở giờ cao điểm, <code>shared hit</code> biến thành <code>shared read</code> từ đĩa và độ trễ nhảy gấp cả chục lần.</li>
  <li><strong><code>temp read / temp written</code> (tràn tạm ra đĩa):</strong> Phép <code>Sort</code> hoặc <code>Hash</code> vượt quá ngưỡng <code>work_mem</code> nên phải đổ tệp tạm xuống đĩa — tín hiệu báo động đỏ dưới tải đồng thời vì mỗi kết nối đang chạy lại chiếm riêng phần <code>work_mem</code> của nó.</li>
</ul>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1 · Đếm trang</span><span class="lz-t">Đọc <code>Buffers:</code> trước tiên</span><span class="lz-d">Nhân <code>(shared hit + read) &times; 8 KB</code>. Đốt hàng nghìn trang chỉ để lấy 10 dòng là cờ đỏ; hễ thấy <code>temp written</code> là đang tràn đĩa.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2 · So thực tế</span><span class="lz-t">Kiểm <code>rows=</code> &amp; <code>loops=</code></span><span class="lz-d">Lệch xa giữa <code>rows=</code> ước lượng và <code>actual rows=</code> là thống kê cũ (chạy <code>ANALYZE</code>) hoặc dữ liệu lệch; nhớ nhân thời gian nút với <code>loops</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3 · Tìm lãng phí</span><span class="lz-t">Soi Filter và Sort</span><span class="lz-d"><code>Rows Removed by Filter: 179985</code> hay bước <code>Sort</code> trước <code>LIMIT 10</code> chỉ thẳng vào chỉ mục tổ hợp bị thiếu hoặc ngược thứ tự cột.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4 · Xét Seq Scan</span><span class="lz-t">Hỏi &quot;có thật là xấu?&quot;</span><span class="lz-d">Nếu bảng rất nhỏ (1&ndash;10 trang) hoặc bộ lọc khớp tỉ lệ dòng lớn, Seq Scan chạm <em>ít trang hơn</em> index — đừng sửa thứ không hỏng!</span></div>
</div>

<h3>3. Seq Scan không phải lúc nào cũng xấu — và plan đổi mặt theo dữ liệu (Demo 1)</h3>
<p>Một phản xạ rất hay gặp sau khi học xong Chương 9 khoá PostgreSQL là cứ thấy chữ <code>Seq Scan</code> ở đâu là lập tức thêm chỉ mục vào đó. Bộ lập kế hoạch (planner) của PostgreSQL tối ưu theo <em>chi phí</em>: có những tình huống <strong>Sequential Scan (quét tuần tự)</strong> đọc thẳng các trang bảng theo thứ tự lại chạm <em>ít trang 8 KB hơn</em> và ít nhảy ngẫu nhiên hơn Index Scan. Cố nhồi chỉ mục vào chỗ Seq Scan thắng chỉ làm tốn RAM, phình đĩa và kéo chậm mọi lệnh <code>INSERT</code>/<code>UPDATE</code>/<code>DELETE</code>.</p>

<p>Hãy chứng minh cả bốn tình huống trên PostgreSQL 14 thật với sơ đồ mượn thiết bị của LabFlow: một bảng danh mục nhỏ <code>lab_devices</code> (60 dòng = 1 trang 8 KB) và một bảng lịch sử mượn lớn <code>equipment_loans</code> (180.000 dòng = 4.500 trang = 35 MB). <em>Lưu ý: cả ba demo trong bài này cần tệp <code>cong-cu/pg-tam.mjs</code> đã dựng ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Bài 0.3 — Dựng lab</a> (hãy tạo thư mục <code>cong-cu/</code> theo đúng bài đó trước khi chạy để không gặp lỗi <code>Cannot find module</code>).</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-8-1-neu-da-hoc-pg/01-explain-buffers-seq-scan.mjs (trích phần cốt lõi)</span>
<span class="tok-comment">// Cần cong-cu/pg-tam.mjs dựng ở bài 0.3 (perf-0-3-cai-lab)</span>
import { batPgTam } from &#39;../../cong-cu/pg-tam.mjs&#39;;

<span class="tok-comment">// Tắt parallel worker trong phiên chẩn đoán để tổng số trang BUFFERS của 1 worker hiện ra sạch sẽ</span>
const explainOne = (sql, forceNoSeq = false) =&gt; {
  const prefix = forceNoSeq
    ? &#39;SET max_parallel_workers_per_gather = 0; SET enable_seqscan = off; &#39;
    : &#39;SET max_parallel_workers_per_gather = 0; &#39;;
  return pg.psql(&#96;&#36;{prefix}EXPLAIN (ANALYZE, BUFFERS) &#36;{sql}&#96;);
};

<span class="tok-comment">// Case A: bảng nhỏ (60 dòng, 1 trang) dù ĐÃ có idx_lab_devices_category</span>
<span class="tok-comment">// Case B: bảng lớn (180k dòng), độ chọn lọc thấp (~78% khớp status=&#39;RETURNED&#39;)</span>
<span class="tok-comment">// Case C: bảng lớn (180k dòng), độ chọn lọc cao (0,5% khớp status=&#39;OVERDUE&#39;)</span>
<span class="tok-comment">// Case D: lịch sử mượn của 1 sinh viên (15/180k dòng, LIMIT 10) TRƯỚC vs SAU composite index</span></code></pre>

<p>Chạy Demo 1 trên máy bạn (mất ~3 giây):</p>
<pre><code class="language-bash">node chay/perf-8-1-neu-da-hoc-pg/01-explain-buffers-seq-scan.mjs</code></pre>

<p>Output thật đo trên máy soạn (macOS arm64, Node v26.8.1, PostgreSQL 14.19, một lần chạy — mili-giây trên máy bạn sẽ khác, còn số trang 8 KB giữ nguyên bản chất):</p>

<div class="out">=== DEMO 1: EXPLAIN (ANALYZE, BUFFERS) &amp; VI SAO SEQ SCAN KHONG PHAI LUC NAO CUNG XAU ===
Env: darwin arm64 | Node v26.8.1 | PG 127.0.0.1:19741
PostgreSQL: 14.19 (Homebrew) | block_size = 8192 bytes

Tables: lab_devices = 60 rows, 8192 bytes (1 pages) | equipment_loans = 180,000 rows, 35 MB (4500 pages)

--- CASE A: BANG NHO (lab_devices, 60 dong) DU DA CO INDEX ---
  Planner tu chon     : Seq Scan on lab_devices  (cost=0.00..1.75 rows=12 width=30) (actual time=0.006..0.009 rows=12 loops=1)
    -&gt; Buffers: shared hit=1 | Execution Time: 0.046 ms
  Ep tat Seq Scan     : Index Scan using idx_lab_devices_category on lab_devices  (cost=0.14..8.35 rows=12 width=30) (actual time=0.011..0.014 rows=12 loops=1)
    -&gt; Buffers: shared hit=1 read=1 | Execution Time: 0.033 ms

--- CASE B: DO CHON LOC THAP (~77.5% cua 180,000 dong khop status=RETURNED) ---
  Planner tu chon     : -&gt;  Seq Scan on equipment_loans  (cost=0.00..6750.00 rows=140628 width=4) (actual time=0.009..18.557 rows=140400 loops=1)
    -&gt; Buffers: shared hit=4500 | Execution Time: 25.319 ms
  Ep tat Seq Scan     : -&gt;  Bitmap Heap Scan on equipment_loans  (cost=1578.16..7836.01 rows=140628 width=4) (actual time=3.226..15.214 rows=140400 loops=1)
    -&gt; Buffers: shared hit=4500 read=122 | Execution Time: 23.765 ms

--- CASE C: DO CHON LOC CAO (0.5% = 900/180,000 dong khop status=OVERDUE) ---
  Planner tu chon     : Index Scan using idx_loans_status on equipment_loans  (cost=0.29..2109.13 rows=1014 width=21) (actual time=0.008..1.335 rows=900 loops=1)
    -&gt; Buffers: shared hit=902 | Execution Time: 1.377 ms

--- CASE D: TRUY VAN THIEU INDEX (15/180,000 dong, LIMIT 10) — TRUOC VS SAU ---
  TRUOC (khong index) : Limit  (cost=6750.29..6750.32 rows=10 width=20) (actual time=19.235..19.236 rows=10 loops=1)
    Scan              : -&gt;  Seq Scan on equipment_loans  (cost=0.00..6750.00 rows=15 width=20) (actual time=0.664..19.187 rows=15 loops=1)
    Filter waste      : Rows Removed by Filter: 179985
    -&gt; Buffers: shared hit=4503 | Execution Time: 19.251 ms
  SAU (co composite)  : Limit  (cost=0.42..43.17 rows=10 width=20) (actual time=0.018..0.043 rows=10 loops=1)
    Scan              : -&gt;  Index Scan using idx_loans_borrower_time on equipment_loans  (cost=0.42..64.55 rows=15 width=20) (actual time=0.018..0.042 rows=10 loops=1)
    -&gt; Buffers: shared hit=10 read=3 | Execution Time: 0.074 ms</div>

<p>Đọc kỹ từng trường hợp — bốn bài học kỹ thuật cực kỳ giá trị hiện ngay trên những con số thật ấy:</p>
<ol>
  <li><strong>Case A (Bảng nhỏ 60 dòng = 1 trang 8 KB):</strong> Dù <code>idx_lab_devices_category</code> đã tạo sẵn, PostgreSQL vẫn chủ động bỏ qua và chọn <strong><code>Seq Scan</code> chỉ chạm đúng <code>1</code> trang (8 KB)</strong>. Khi ép <code>enable_seqscan = off</code>, số trang chạm vào tăng gấp đôi (<code>shared hit=1 read=1</code> = <strong>2 trang</strong>: 1 trang index + 1 trang bảng). Cũng để ý ngay chi tiết rất thật: <code>Execution Time</code> (<code>0,046 ms</code> so với <code>0,033 ms</code>) rung nhiễu ngược chiều ở lượt đo dưới 1 ms — chứng minh vì sao <strong><code>BUFFERS</code> mới là thước đo khách quan</strong>!</li>
  <li><strong>Case B (Độ chọn lọc thấp — 140.400 / 180.000 dòng &approx; 78% khớp <code>&#39;RETURNED&#39;</code>):</strong> Vì các dòng khớp nằm rải rác trên <em>mọi</em> trang trong 4.500 trang của bảng, <code>Seq Scan</code> chỉ cần đọc thẳng <strong>4.500 trang</strong> đúng một lượt. Khi ép tắt Seq Scan, PostgreSQL phải dùng <code>Bitmap Heap Scan</code> và VẪN đọc đủ cả <strong>4.500</strong> trang bảng <em>cộng thêm</em> <strong>122 trang chỉ mục</strong> (<code>shared hit=4500 read=122</code> = <strong>4.622 trang</strong>)! Một lần nữa, mili-giây chạy đơn lẻ (<code>25,319 ms</code> vs <code>23,765 ms</code>) dao động vì lượt đầu làm ấm tiến trình, còn <code>BUFFERS</code> vạch rõ 122 trang dư thừa không lệch một trang nào.</li>
  <li><strong>Case C (Độ chọn lọc cao — 900 / 180.000 dòng = 0,5% khớp <code>&#39;OVERDUE&#39;</code>):</strong> Với <em>đúng cùng chỉ mục</em> <code>idx_loans_status</code>, PostgreSQL tự động chuyển sang <strong><code>Index Scan</code></strong>, cắt số trang chạm xuống còn <code>902</code> (~5&times; ít hơn) và chạy trong <code>1,377 ms</code>. (Trên production còn gọn hơn nữa với <em>partial index — chỉ mục bán phần</em> <code>WHERE status = &#39;OVERDUE&#39;</code> đã học ở <a href="/courses/postgresql/learn?lessonSlug=postgresql-9-3-khong-dung-selectivity-partial">PostgreSQL 9.3</a>: chỉ lập chỉ mục cho 0,5% dòng hiếm thay vì cả 180.000 dòng!)</li>
  <li><strong>Case D (Thiếu chỉ mục tổ hợp — thủ phạm thật):</strong> Lấy 10 lượt mượn mới nhất của một sinh viên (<code>SE174200</code>) khi thiếu index buộc PostgreSQL chạy <code>Seq Scan</code> + <code>Sort</code>, vứt bỏ <strong>179.985 dòng</strong> và đốt <strong><code>4.503</code> trang (~35,2 MB dữ liệu!)</strong> mất <code>19,251 ms</code>. Thêm chỉ mục tổ hợp <code>(borrower_code, borrowed_at DESC)</code> giúp PostgreSQL duyệt ngay theo thứ tự giảm dần, dừng sau 10 dòng (mất luôn bước <code>Sort</code>!), chỉ chạm <strong><code>13</code> trang</strong> (<code>shared hit=10 read=3</code> = 104 KB — <strong>giảm 346 lần số trang</strong>) trong <strong><code>0,074 ms</code></strong> (<strong>nhanh hơn 260 lần</strong>)!</li>
</ol>

<p><strong>Vì sao plan lật mặt giữa staging và production:</strong> Trên môi trường staging chỉ gieo 300 dòng (~8 trang), Case D chạy y hệt Case A — PostgreSQL dùng <code>Seq Scan</code> trong 0,2 ms và mọi bài kiểm thử chức năng đều xanh rờn. Đến ngày lên production có 180.000 dòng, đúng câu SQL thiếu index đó bắt đầu đốt 4.503 trang cho mỗi lượt gọi. Đó là lý do <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-5-moi-truong">Bài 2.5</a> và <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Bài 0.3</a> luôn bắt buộc gieo dữ liệu đủ lớn (và chạy <code>ANALYZE</code> để giữ thống kê mới) trước khi tin vào bất kỳ kế hoạch thực thi nào!</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Hễ thấy <code>Seq Scan</code> là coi đó là lỗi (hoặc bật <code>enable_seqscan = off</code> vào cấu hình).</strong> Thêm chỉ mục mù quáng cho bảng danh mục nhỏ (<code>lab_devices</code>) hay cột ít giá trị như <code>status = &#39;RETURNED&#39;</code>, cột boolean <code>is_active = true</code> chỉ tạo ra chỉ mục thừa ngốn RAM, phình đĩa và làm chậm mọi lệnh <code>INSERT</code>/<code>UPDATE</code>. Tệ hơn, tắt <code>enable_seqscan = off</code> toàn cục sẽ ép PostgreSQL đi những kế hoạch index thảm hoạ. Chỉ dùng <code>SET enable_seqscan = off</code> trong <em>một phiên chẩn đoán cục bộ</em> để kiểm chứng xem dùng index có thật sự chạm ít <code>BUFFERS</code> hơn không.</p></div>

<h3>4. Đi sâu: tìm truy vấn nào ĐÁNG SỬA khi cả hệ thống đang chịu tải (Demo 2)</h3>
<p>Biết đọc <code>EXPLAIN (ANALYZE, BUFFERS)</code> cho một truy vấn mới chỉ là một nửa công việc. Vào giờ cao điểm thật (như lúc LabFlow mở đăng ký phòng và mượn thiết bị), PostgreSQL đang chạy <strong>hàng chục mẫu truy vấn khác nhau cùng lúc</strong>. Bạn sẽ giải phẫu câu nào trước? Hai bản năng rất phổ biến thường kéo lập trình viên đi đốt cả buổi chiều sai chỗ:</p>
<ul>
  <li><strong>Bẫy 1 — Xếp theo lần chạy chậm nhất (<code>mean_exec_time DESC</code>):</strong> Bạn thấy một báo cáo admin trung bình mất <code>19,5 ms</code>, hì hục tối ưu xuống còn <code>0,6 ms</code> — nhưng thông lượng toàn hệ thống không nhúc nhích nổi 1% vì báo cáo đó chỉ chiếm 1% lưu lượng! (Đây chính là <strong>định luật Amdahl</strong>: làm nhanh vô hạn một mảnh chiếm 4% thời gian cũng chỉ giúp toàn hệ thống tăng tốc tối đa ~1,04&times;.)</li>
  <li><strong>Bẫy 2 — Xếp theo số lần gọi (<code>calls DESC</code>):</strong> Bạn thấy câu lấy danh mục <code>lab_devices</code> chạy dày nhất, nhưng mỗi lượt chỉ tốn <code>0,04 ms</code> và chạm <code>1</code> trang (chỉ chiếm 0,4% tổng sức PostgreSQL).</li>
</ul>

<p><strong>La bàn đúng dưới tải:</strong> Bật <code>pg_stat_statements</code> (kèm <code>track_io_timing = on</code>), reset bộ đếm bằng <code>SELECT pg_stat_statements_reset();</code> ngay trước cửa sổ tải, rồi xếp hạng truy vấn theo <strong><code>total_exec_time DESC</code> đi kèm tổng số trang buffer đã đốt (<code>shared_blks_hit + shared_blks_read</code>)</strong> — kỹ thuật ta sẽ mở rộng sâu hơn cùng <code>auto_explain</code> và log Prisma/Hibernate ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-2-tim-cham">Bài 8.2</a> (và <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-4-giam-sat">PostgreSQL 14.4</a> đã giới thiệu khung nhìn này ở mức giám sát cơ bản).</p>

<p>Demo 2 (<code>chay/perf-8-1-neu-da-hoc-pg/02-tim-truy-van-dang-sua.mjs</code>) bật PostgreSQL 14 với <code>shared_preload_libraries=pg_stat_statements</code>, dựng ba bảng LabFlow (<code>lab_devices</code> 60 dòng, <code>equipment_loans</code> 160.000 dòng, <code>iot_sensor_logs</code> 240.000 dòng) và bắn tải hỗn hợp bằng <code>pgbench</code> (<code>-c 10 -j 2 -T 3</code>) qua ba pha — chứng minh thẳng hậu quả của việc chọn sai mục tiêu so với chọn đúng mục tiêu:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-8-1-neu-da-hoc-pg/02-tim-truy-van-dang-sua.mjs (trích tải hỗn hợp)</span>
<span class="tok-comment">// Cần cong-cu/pg-tam.mjs dựng ở bài 0.3 (perf-0-3-cai-lab)</span>
pg = await batPgTam(PG_PORT, {
  conf: [
    &#39;shared_preload_libraries=pg_stat_statements&#39;,
    &#39;pg_stat_statements.track=all&#39;,
    &#39;track_io_timing=on&#39;,
  ],
});
pg.psql(&#39;CREATE EXTENSION pg_stat_statements;&#39;);

<span class="tok-comment">// Tải LabFlow hỗn hợp theo tỉ lệ thật (tổng trọng số = 100):</span>
<span class="tok-comment">// Q1 (@1):  báo cáo IoT admin hiếm gọi (240k dòng, thiếu index -&gt; mean_exec_time cao nhất!)</span>
<span class="tok-comment">// Q2 (@44): trang &quot;Thiết bị tôi mượn&quot; gọi liên tục (160k dòng, thiếu index -&gt; #1 total_exec_time!)</span>
<span class="tok-comment">// Q3 (@55): danh mục thiết bị bảng nhỏ 60 dòng (-&gt; calls cao nhất, tổng thời gian siêu nhỏ)</span>
const out = pg.chay(&#39;pgbench&#39;, [
  &#39;-n&#39;, &#39;-c&#39;, &#39;10&#39;, &#39;-j&#39;, &#39;2&#39;, &#39;-T&#39;, &#39;3&#39;,
  &#39;-f&#39;, &#96;&#36;{fReport}@1&#96;, &#39;-f&#39;, &#96;&#36;{fLoans}@44&#96;, &#39;-f&#39;, &#96;&#36;{fDevices}@55&#96;, &#39;postgres&#39;,
]);</code></pre>

<p>Chạy Demo 2 trên máy bạn (mất ~12 giây):</p>
<pre><code class="language-bash">node chay/perf-8-1-neu-da-hoc-pg/02-tim-truy-van-dang-sua.mjs</code></pre>

<p>Output thật đo trên máy soạn (macOS arm64, Node v26.8.1, PostgreSQL 14.19, một lần chạy — máy bạn sẽ khác):</p>

<div class="out">=== DEMO 2: TIM TRUY VAN DANG SUA KHI CA HE THONG DANG CHIU TAI ===
Env: darwin arm64 | Node v26.8.1 | PG 127.0.0.1:19742
PostgreSQL: 14.19 (Homebrew) | pg_stat_statements=ON

--- PHA A: MOC BAN DAU (pgbench c=10, T=3s, tron 3 truy van) ---
Mixed workload: TPS = 1345.0 | avg_latency = 7.43 ms | tx = 4046

1) Neu xep theo mean_exec_time DESC (BAY -&gt; chi nham vao Q1):
Query                             |  Calls |   Mean ms |   Total ms |  Share |  Blks(8KB)
----------------------------------+--------+-----------+------------+--------+-----------
Q1: Admin IoT report (weight 1)   |     47 |   19.53ms |    917.7ms |   3.9% |     239982
Q2: Student loans    (weight 44)  |   1798 |   12.40ms |  22300.2ms |  95.6% |    5600732
Q3: Device catalog   (weight 55)  |   2201 |    0.04ms |     98.1ms |   0.4% |       2201

2) Xep theo total_exec_time DESC (DUNG -&gt; lo thu pham that Q2):
Query                             |  Calls |   Mean ms |   Total ms |  Share |  Blks(8KB)
----------------------------------+--------+-----------+------------+--------+-----------
Q2: Student loans    (weight 44)  |   1798 |   12.40ms |  22300.2ms |  95.6% |    5600732
Q1: Admin IoT report (weight 1)   |     47 |   19.53ms |    917.7ms |   3.9% |     239982
Q3: Device catalog   (weight 55)  |   2201 |    0.04ms |     98.1ms |   0.4% |       2201

--- PHA B: SUA NHAM MUC TIEU (chi them index cho Q1 co mean cham nhat) ---
Mixed workload: TPS = 1341.1 | avg_latency = 7.46 ms | tx = 4039

--- PHA C: SUA DUNG MUC TIEU (them composite index cho Q2 #1 total_exec_time) ---
Mixed workload: TPS = 90473.4 | avg_latency = 0.11 ms | tx = 270997
Query                             |  Calls |   Mean ms |   Total ms |  Share |  Blks(8KB)
----------------------------------+--------+-----------+------------+--------+-----------
Q1: Admin IoT report (weight 1)   |   2594 |    0.59ms |   1522.8ms |  39.0% |    2500232
Q2: Student loans    (weight 44)  | 118773 |    0.01ms |   1275.6ms |  32.7% |    1546742
Q3: Device catalog   (weight 55)  | 149630 |    0.01ms |   1102.7ms |  28.3% |     149630

=&gt; Tong ket: Sua Q1 (cham nhat theo mean) chi doi TPS 1.00x (1345.0 -&gt; 1341.1).
=&gt; Sua Q2 (#1 total_exec_time + Blks) tang TPS 67.3x (1345.0 -&gt; 90473.4) va giam avg_latency 7.43ms -&gt; 0.11ms.</div>

<p>Nhìn cách con số đo thật kết thúc mọi tranh cãi:</p>
<ol>
  <li><strong>Pha A vạch trần cả hai cái bẫy <code>mean_exec_time</code> và <code>calls</code>:</strong> Q1 trông chậm nhất mỗi lượt (<code>19,53 ms</code> so với <code>12,40 ms</code> của Q2), còn Q3 bị gọi nhiều lần nhất (<code>2.201</code> lượt). Nhưng chính Q2 mới đang nuốt <strong><code>22.300,2 ms</code> — 95,6% tổng thời gian thực thi của cả CSDL</strong> — và đốt tới <strong><code>5.600.732</code> trang 8 KB (&approx; 42,7 GB lượt đọc buffer chỉ trong 3 giây!)</strong>.</li>
  <li><strong>Pha B cho thấy cái giá cay đắng của định luật Amdahl:</strong> Thêm chỉ mục <code>idx_iot_sensor_code</code> giúp bản thân Q1 nhanh gấp ~33 lần (<code>19,53 &rarr; 0,59 ms</code>), nhưng TPS toàn hệ thống vẫn đứng im tại chỗ: <strong><code>1.341,1</code> so với <code>1.345,0</code> (1,00 lần)</strong> và độ trễ trung bình vẫn <code>7,46 ms</code>! Bỏ cả buổi sửa sai truy vấn thì người dùng không hề cảm thấy nhanh hơn chút nào.</li>
  <li><strong>Pha C tháo đúng nút thắt thật:</strong> Thêm một chỉ mục tổ hợp duy nhất cho Q2 (<code>equipment_loans(borrower_code, borrowed_at DESC)</code>) đẩy TPS toàn hệ thống vọt lên <strong>67,3 lần</strong> (<code>1.345,0 &rarr; 90.473,4 TPS</code>) và kéo độ trễ trung bình giảm <strong>67,5 lần</strong> (<code>7,43 &rarr; 0,11 ms</code>). Xét mức đốt buffer của Q2: từ <code>5.600.732 / 1.798 = 3.115 trang/lượt</code> rớt xuống còn <code>1.546.742 / 118.773 = 13,0 trang/lượt</code> — <strong>giảm 239 lần công sức quét trang cho mỗi truy vấn</strong>!</li>
  <li><strong>Để ý cách nút thắt #1 dịch chuyển ngay sau Pha C:</strong> Khi Q2 giảm còn <code>32,7%</code>, Q1 leo lên <code>39,0%</code> (chạy tới 2.594 lượt trong 3 giây vì tổng thông lượng vừa tăng 67 lần!) và Q3 chiếm <code>28,3%</code>. Mỗi lần tối ưu lại làm chiếc bánh phần trăm xoay sang chỗ mới — đó là lý do ta luôn đo lại <code>pg_stat_statements</code> sau từng thay đổi một.</li>
</ol>

<p>Lưu ngay câu SQL phân loại chuẩn cho production trên PostgreSQL 13+ (<em>đoạn SQL minh hoạ — không chạy độc lập thành <code>.out</code> ở đây; chính các cột xếp hạng này đã chạy thật trong Demo 2 phía trên; lưu ý PostgreSQL 12 trở về trước gọi hai cột thời gian là <code>total_time</code> và <code>mean_time</code></em>):</p>

<pre><code class="language-sql"><span class="tok-comment">-- Câu SQL phân loại production (PostgreSQL 13+): xếp theo TỔNG thời gian + lượng buffer đốt</span>
SELECT
  calls,
  round(total_exec_time::numeric, 1) AS total_ms,
  round((total_exec_time * 100.0 / NULLIF(sum(total_exec_time) OVER (), 0))::numeric, 1) AS pct_time,
  round(mean_exec_time::numeric, 2) AS mean_ms,
  (shared_blks_hit + shared_blks_read) AS total_blks_8kb,
  temp_blks_written AS temp_spill_blks,
  left(query, 90) AS query_snippet
FROM pg_stat_statements
ORDER BY total_exec_time DESC
LIMIT 10;</code></pre>

<h3>5. Nối cả ba trụ cột dưới tải: vì sao tăng cỡ pool KHÔNG cứu được truy vấn chậm (Demo 3)</h3>
<p>Giờ hãy ghép đủ cả ba mảnh <strong>Index + EXPLAIN + Connection Pool</strong> vào cùng một bức tranh. Hãy tưởng tượng LabFlow bắt đầu ném lỗi HTTP 500 giữa giờ mở đăng ký với dòng log <code>Timed out fetching a new connection from the connection pool</code> (Prisma) hoặc <code>HikariPool - Connection is not available</code> (Spring Boot). Phản xạ đầu tiên của hầu hết nhóm mới đi làm là: <em>&quot;Hết kết nối trong pool rồi! Tăng <code>connection_limit</code> từ 10 lên 64 đi!&quot;</em></p>

<p>Vì sao cách đó lại phản tác dụng dữ dội? Hãy áp <strong>định luật Little</strong> ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-2-thong-luong">Bài 1.2</a> (<code>L = &lambda; &times; W</code>): nếu một truy vấn thiếu index giữ chặt một suất kết nối suốt <code>W = 10&ndash;20 ms</code> để đốt CPU và quét trang, việc mở 64 kết nối đồng thời <strong>không hề</strong> đẻ thêm cho PostgreSQL 64 nhân CPU. Ngược lại, 64 tiến trình hệ điều hành của PostgreSQL lao vào giành giật vài nhân CPU có sẵn, chuyển ngữ cảnh (context switch) liên tục trong khi cùng quét đi quét lại 4.500 trang bảng — thông lượng chạm trần còn độ trễ của mọi request phình to gấp nhiều lần!</p>

<p>Demo 3 (<code>chay/perf-8-1-neu-da-hoc-pg/03-pool-khong-cuu-duoc-truy-van-cham.mjs</code>) chứng minh thẳng điều này trên PostgreSQL 14 (<code>max_connections=100</code>) bằng ma trận 2&times;3 với <code>pgbench</code> (dùng <strong>mô hình tải đóng</strong> với <code>-c 4 / 16 / 64</code> mô phỏng đúng 4, 16 hoặc 64 suất kết nối trong pool luôn bị lấp kín trên máy 10 nhân CPU) trước và sau khi thêm chỉ mục tổ hợp:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-8-1-neu-da-hoc-pg/03-pool-khong-cuu-duoc-truy-van-cham.mjs (trích ma trận đo)</span>
<span class="tok-comment">// Cần cong-cu/pg-tam.mjs dựng ở bài 0.3 (perf-0-3-cai-lab)</span>
const pools = [4, 16, 64];

function benchMatrix(stageLabel) {
  for (const c of pools) {
    const threads = Math.min(c, 4);
    const out = pg.chay(&#39;pgbench&#39;, [&#39;-n&#39;, &#39;-c&#39;, String(c), &#39;-j&#39;, String(threads), &#39;-T&#39;, &#39;2&#39;, &#39;-f&#39;, qFile, &#39;postgres&#39;]);
    rows.push({ stageLabel, c, ...parsePgbench(out) });
  }
}
<span class="tok-comment">// Giai đoạn 1: KHÔNG index (Seq Scan) ở pool = 4, 16, 64</span>
<span class="tok-comment">// Giai đoạn 2: CÓ chỉ mục tổ hợp (borrower_code, borrowed_at DESC) ở pool = 4, 16, 64</span></code></pre>

<p>Chạy Demo 3 trên máy bạn (mất ~14 giây):</p>
<pre><code class="language-bash">node chay/perf-8-1-neu-da-hoc-pg/03-pool-khong-cuu-duoc-truy-van-cham.mjs</code></pre>

<p>Output thật đo trên máy soạn (macOS arm64, 10 nhân CPU, Node v26.8.1, PostgreSQL 14.19, một lần chạy — máy bạn sẽ khác):</p>

<div class="out">=== DEMO 3: TANG CO POOL KHONG CUU DUOC TRUY VAN CHAM (INDEX + POOL DUOI TAI) ===
Env: darwin arm64 | Node v26.8.1 | CPU cores=10 | PG 127.0.0.1:19743
PostgreSQL: 14.19 (Homebrew) | max_connections=100

Giai doan                 | Pool(c) |       TPS | Avg Latency |  Tx (2s)
--------------------------+---------+-----------+-------------+---------
1. KHONG index (Seq Scan) |       4 |     442.0 |     9.05 ms |      885
1. KHONG index (Seq Scan) |      16 |     748.6 |    21.37 ms |     1512
1. KHONG index (Seq Scan) |      64 |     911.4 |    70.22 ms |     1827
2. CO composite index     |       4 |   42723.7 |     0.09 ms |    85579
2. CO composite index     |      16 |   88349.4 |     0.18 ms |   176522
2. CO composite index     |      64 |   98982.4 |     0.65 ms |   194555

=&gt; Khong index: nang pool 4 -&gt; 64 (16x ket noi) khong cuu duoc TPS (442.0 -&gt; 911.4), nhung latency phinh 7.8x (9.05ms -&gt; 70.22ms)!
=&gt; Co index: chi can pool=4 da dat 42723.7 TPS (46.9x hon pool=64 khong index!); va khi tang pool len 64, latency tang tu 0.18ms (pool 16) len 0.65ms (pool 64).</div>

<p>Đọc trọn ba bài học đanh thép từ bảng 6 dòng đó (nhớ rằng <code>pgbench</code> chạy theo mô hình tải đóng mô phỏng đúng <code>c</code> kết nối pool luôn kín việc; dưới tải web mô hình Mở ngoài đời, các request HTTP xếp hàng chờ bên ngoài pool sẽ cộng dồn thêm độ trễ cho tới khi nổ timeout):</p>
<ol>
  <li><strong>Tăng cỡ pool gấp 16 lần (<code>4 &rarr; 64</code>) không cứu nổi truy vấn thiếu index:</strong> TPS chỉ nhích gấp đôi một chút (<code>442,0 &rarr; 911,4 TPS</code>) vì các nhân CPU đã kẹt cứng quét 150.000 dòng, trong khi độ trễ trung bình mỗi truy vấn phình <strong>7,8 lần</strong> (<code>9,05 &rarr; 70,22 ms</code>) — khớp khít định luật Little (<code>64 / 0,07022 s &approx; 911,4 TPS</code>)!</li>
  <li><strong>Sửa đúng truy vấn đè bẹp việc tăng kết nối hàng chục lần:</strong> Chỉ một pool bé xíu <strong><code>pool = 4</code></strong> đi kèm chỉ mục tổ hợp đã đạt <strong><code>42.723,7 TPS</code> ở mức <code>0,09 ms</code></strong> — <strong>thông lượng cao gấp 46,9 lần</strong> và độ trễ thấp hơn ~780 lần so với một pool khổng lồ 64 kết nối chạy truy vấn chưa có index!</li>
  <li><strong>Ngay cả khi truy vấn đã nhanh, pool quá to vẫn kéo tệ độ trễ và đốt sạch ngân sách kết nối:</strong> Đẩy pool từ <code>16</code> (gần điểm ngọt của máy 10 nhân) lên <code>64</code> chỉ mua thêm được 12% TPS nhưng làm <strong>độ trễ nhảy gấp 3,6 lần</strong> (<code>0,18 &rarr; 0,65 ms</code>) và chiếm tới 64% hạn mức <code>max_connections = 100</code> chỉ cho riêng một dịch vụ! Ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-4-pool">Bài 8.4</a> ta sẽ đi sâu cách đo chọn cỡ pool Prisma/HikariCP và ghép kênh qua PgBouncer.</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Thấy lỗi hết suất pool (pool timeout) là vội tăng <code>connection_limit</code> và <code>max_connections</code> trước khi soi <code>pg_stat_statements</code>.</strong> Pool bị đầy gần như luôn là <em>triệu chứng</em> của truy vấn chậm (thiếu index, bão N+1 hay chờ khoá) giữ kết nối quá lâu — không phải do thiếu kết nối. Nâng trần pool trước khi sửa truy vấn #1 sẽ đẩy PostgreSQL trượt qua điểm gãy CPU, nhân độ trễ lên khắp mọi endpoint và đẩy VPS 6 GB vào nguy cơ bị OOM killer giết (<code>exit 137</code>).</p></div>

<div class="note-ct"><p><strong>Áp thẳng vào <code>cuongthai.com</code> và đồ án nhóm LabFlow của bạn:</strong></p>
<ul>
  <li><strong>Trên <code>cuongthai.com</code> (một VPS 6 GB chạy Cloudflare &rarr; nginx &rarr; Docker Compose gồm Next.js, Express/Prisma, PostgreSQL, Redis):</strong> Hãy nhớ hai giới hạn cứng của chính máy chủ này: (1) PostgreSQL mặc định <code>max_connections = 100</code> (trường hợp 12 tiến trình &times; pool 10 từng vượt trần 120 &gt; 100!), và (2) RAM phải chia cho mọi container — build Docker song song từng bị hệ điều hành giết vì hết RAM (<code>exit 137</code>), còn Cloudflare cắt request quá <code>~100&ndash;125 giây</code> (lỗi <code>524</code>). Tuyệt đối không nâng mù <code>max_connections</code> trên VPS 6 GB; hãy bật <code>pg_stat_statements</code>, sửa truy vấn #1 theo <code>total_exec_time</code> trước và giữ <code>connection_limit</code> của Prisma thật gọn.</li>
  <li><strong>Trên LabFlow (đồ án nhóm):</strong> Trước ngày bảo vệ hoặc đợt mở đăng ký phòng lab, hãy gieo tối thiểu 100.000+ dòng vào <code>equipment_loans</code>, <code>lab_bookings</code> và <code>iot_sensor_logs</code>, chạy kịch bản tải và kiểm tra Top 5 truy vấn theo <code>total_exec_time</code> + <code>BUFFERS</code>. Thêm đúng một chỉ mục tổ hợp trước giờ ra mắt bảo vệ cả hệ thống tốt hơn gấp nhiều lần việc tăng gấp ba cỡ pool.</li>
</ul></div>

<h3>6. &quot;Nếu… thì sao?&quot;, sự cố thật và góc kẻ xấu</h3>

<h4>Ba tình huống &quot;Nếu… thì sao?&quot;</h4>
<ul>
  <li><strong>Nếu <code>EXPLAIN (ANALYZE, BUFFERS)</code> trên máy dev báo <code>shared hit=4500</code> và <code>shared read=0</code> (100% trúng RAM) — tại sao lên production vẫn sập?</strong> Vì <code>shared hit</code> <em>không</em> miễn phí: chạm 4.500 trang (~35 MB) trong RAM cho mỗi request vẫn đốt CPU và khoá nội bộ ở mức 200 req/s (y hệt Demo 2 Pha A: toàn bộ 5,6 triệu trang đều là RAM hit mà TPS vẫn kẹt ở 1.345!). Tệ hơn nữa, khi dữ liệu production phình vượt RAM, đống <code>shared hit</code> đó lập tức biến thành <code>shared read</code> từ đĩa và độ trễ nhảy gấp 10&ndash;100 lần.</li>
  <li><strong>Nếu bạn chạy thẳng <code>CREATE INDEX idx_loans_borrower_time ON equipment_loans (...)</code> lên bảng production 50 triệu dòng đang chạy giờ cao điểm thì sao?</strong> Lệnh <code>CREATE INDEX</code> thường sẽ lấy khoá <code>SHARE</code> lên cả bảng: <code>SELECT</code> vẫn chạy, nhưng <strong>mọi lệnh <code>INSERT</code>, <code>UPDATE</code>, <code>DELETE</code> đều bị chặn đứng</strong> cho tới khi dựng xong chỉ mục — làm đóng băng toàn bộ luồng đặt phòng/thanh toán hàng phút liền và làm nghẽn cứng cả connection pool! Trên production, luôn dùng <strong><code>CREATE INDEX CONCURRENTLY</code></strong> (chạy lâu hơn, không nằm trong khối transaction, và nếu giữa chừng bị lỗi thì nhớ kiểm tra/xoá chỉ mục trạng thái <code>INVALID</code>).</li>
  <li><strong>Nếu đã thêm chỉ mục, chạy <code>EXPLAIN (ANALYZE, BUFFERS)</code> mà PostgreSQL VẪN chọn <code>Seq Scan</code> trên bảng lớn dù bộ lọc rất chọn lọc thì sao?</strong> Kiểm tra ngay bốn nguyên nhân phổ biến: (1) thống kê cũ — chạy <code>ANALYZE ten_bang;</code> rồi so <code>rows=</code> ước lượng với <code>actual rows=</code>; (2) bọc hàm hoặc ép kiểu ngầm lên cột có index (<code>WHERE lower(borrower_code) = ...</code> hoặc truyền số nguyên vào cột <code>TEXT</code>); (3) tìm chuỗi có dấu phần trăm ở đầu (<code>LIKE &#39;%174200&#39;</code>); hoặc (4) ngược thứ tự cột trong chỉ mục tổ hợp (chỉ lọc theo cột đứng thứ hai).</li>
</ul>

<h4>Sự cố thật &amp; bài học kỹ thuật</h4>
<ul>
  <li><strong>Sự cố Cloudflare 5xx toàn cầu bắt nguồn từ một truy vấn CSDL (18/11/2025):</strong> Theo postmortem chính thức của Cloudflare, lúc 11:05 UTC một thay đổi quyền truy cập CSDL ClickHouse khiến truy vấn sinh tệp cấu hình &quot;feature file&quot; của Bot Management trả về dòng trùng, làm tệp phình gần gấp đôi và vượt giới hạn cấp phát trước 200 feature trong proxy lõi FL2 (gây lỗi <code>unwrap()</code> trên Rust và bùng lỗi 5xx từ 11:20 UTC, lưu lượng lõi ổn lại lúc 14:30 UTC và toàn bộ hồi phục 17:06 UTC). <em>Bài học:</em> hành vi và số dòng trả về của một truy vấn CSDL nằm ngay trên ranh giới độ tin cậy của toàn hệ thống — phải giám sát số dòng truy vấn trả ra và kiểm biên tệp sinh tự động như kiểm dữ liệu người dùng nhập.</li>
  <li><strong>Sự cố CSDL GitLab.com giữa khủng hoảng tải (31/01/2017):</strong> Theo postmortem công khai của GitLab, tải spam gây trễ nhân bản (replication lag) nghiêm trọng trên CSDL; trong lúc căng thẳng xử lý, kỹ sư đã xoá nhầm thư mục dữ liệu trên máy CHÍNH (tưởng là máy phụ đang trễ), và các lớp sao lưu đều hỏng im lặng (<code>pg_dump</code> lệch phiên bản, email cảnh báo bị chặn) buộc phải khôi phục từ bản chụp LVM của staging, mất khoảng sáu giờ dữ liệu production. <em>Bài học:</em> khi CSDL nghẽn nặng dưới tải, phải dựa vào công cụ chẩn đoán bật sẵn (<code>pg_stat_statements</code>, <code>pg_stat_activity</code>) và bản sao lưu đã diễn tập — không bao giờ gõ lệnh nguy hiểm ứng biến trong cơn hoảng loạn.</li>
  <li><strong>Bài học thật trên <code>cuongthai.com</code> (03/07/2026 &amp; 06/07/2026 đua deploy):</strong> Hai lượt deploy tự chạy khi push lên <code>main</code> đua nhau khiến feed trả lỗi 500 vì schema CSDL đi sau ảnh backend mới; ba ngày sau cuộc đua tương tự làm container backend chết <code>Exited (137)</code>. <em>Bài học:</em> mọi thay đổi schema, dựng chỉ mục và tráo container phải đi qua một kịch bản tuần tự duy nhất có bước kiểm tra trước, không bao giờ để nhiều lượt chạy chồng lên nhau.</li>
</ul>

<h4>Góc kẻ xấu (Attacker&#39;s angle)</h4>
<ul>
  <li><strong>Mối đe doạ 1 — Tấn công khuếch đại truy vấn CSDL (Query-Amplification DoS):</strong> Kẻ xấu không cần botnet băng thông hàng chục Gbps để đánh sập một API dùng PostgreSQL. Chỉ cần dò ra một endpoint có tham số tìm kiếm/lọc/sắp xếp thiếu chỉ mục (như <code>ILIKE &#39;%...%&#39;</code>, lọc trên cột không index hay phân trang <code>OFFSET</code> khổng lồ) rồi gửi vài chục request mỗi giây, chúng ép PostgreSQL quét hàng GB buffer mỗi giây, ghim CPU 100% và hút cạn sạch bể kết nối của toàn bộ người dùng thật. <em>Cách phòng:</em> chỉ cho phép lọc/sắp xếp theo danh sách cột được duyệt (allowlist, xem <a href="/courses/api-design/learn?lessonSlug=api-3-4-sap-xep">API Design 3.4</a>), chặn trần <code>LIMIT</code> và dùng phân trang keyset (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-5-phan-trang-khoa">Bài 8.5</a>), đặt <code>statement_timeout</code> riêng cho tài khoản CSDL của web (vd 3&ndash;5 giây) để không câu nào giữ suất pool mãi mãi, và kết hợp giới hạn tốc độ (bạn sẽ học kỹ về phòng thủ lưu lượng ở <a href="/courses/ddos-protection">DDoS Protection</a>).</li>
  <li><strong>Mối đe doạ 2 — Lộ cấu trúc SQL hoặc dữ liệu cá nhân (PII) qua thông báo lỗi và bản <code>EXPLAIN</code> chia sẻ ra ngoài:</strong> Trả thẳng thông báo lỗi gốc của Prisma/PostgreSQL ra HTTP 500 sẽ phơi bày tên bảng, tên cột và ràng buộc cho kẻ tấn công; còn việc dán nguyên văn kết quả <code>EXPLAIN (ANALYZE, BUFFERS)</code> từ production lên các trang xem plan công cộng hoặc nhóm chat có thể làm lộ email, mã sinh viên hay token thật nằm ngay trong dòng <code>Filter:</code> / <code>Index Cond:</code>. <em>Cách phòng:</em> luôn che lỗi CSDL gốc trước khi trả về client (xem <a href="/courses/web-security">Web Security</a>), dùng truy vấn tham số hoá ở mọi nơi và xoá/thay giá trị người dùng thật trước khi chia sẻ plan.</li>
</ul>

<h3>7. Ở công ty làm thế nào</h3>
<p>Các đội backend và SRE chuyên nghiệp không bao giờ đợi ngày ra mắt sập mới mở PostgreSQL ra soi — họ chạy đều một quy trình bốn bước trên từng bản phát hành:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Bật sẵn quan trắc &amp; rào chắn từ ngày đầu</div><div class="lz-nsub">Bật <code>pg_stat_statements</code>, <code>track_io_timing</code>, <code>log_min_duration_statement</code> và <code>statement_timeout</code> cho tài khoản app ngay khi dựng máy — đừng đợi giữa sự cố mới khởi động lại CSDL để bật.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Chạy load test staging đã duyệt &amp; reset thống kê</div><div class="lz-nsub">Gieo dữ liệu staging sát cỡ production, báo trước cho đội, chạy <code>SELECT pg_stat_statements_reset();</code>, chạy bài tải có ngưỡng SLO và xuất Top 10 truy vấn theo <code>total_exec_time</code> cùng <code>shared_blks_hit + read</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">EXPLAIN (ANALYZE, BUFFERS) &amp; triển khai an toàn</div><div class="lz-nsub">Chỉ giải phẫu nhóm truy vấn top đầu, sửa ĐÚNG MỘT thay đổi (trên production dùng <code>CREATE INDEX CONCURRENTLY</code>), đo lại y hệt và đính bảng trước/sau (TPS, <code>p95</code>, Buffers/lượt) vào PR cho Tech Lead duyệt.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Chốt chặn CI &amp; vệ sinh chỉ mục định kỳ</div><div class="lz-nsub">Giữ smoke perf test trong CI, đặt cảnh báo chờ pool + tụt cache hit + truy vấn chậm, và định kỳ soi <code>pg_stat_user_indexes</code> để dọn chỉ mục không ai dùng gây chậm lệnh ghi.</div></div></div>
</div>

<h3>8. Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] &quot;Em đã tạo chỉ mục B-tree trên <code>equipment_loans(status)</code>, chạy <code>EXPLAIN ANALYZE</code> cho điều kiện <code>WHERE status = &#39;RETURNED&#39;</code> mà PostgreSQL vẫn chọn <code>Seq Scan</code>. Có phải chỉ mục bị hỏng không?&quot;</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Thường là không — bộ lập kế hoạch dựa trên chi phí của PostgreSQL chọn <code>Seq Scan</code> vì cách đó thực sự rẻ hơn! Nếu <code>&#39;RETURNED&#39;</code> khớp khoảng 75&ndash;80% số dòng (độ chọn lọc thấp), các dòng khớp nằm trên hầu hết mọi trang của bảng, nên quét thẳng cả bảng chạm ít trang 8 KB hơn đi qua cây index rồi vẫn phải đọc đủ mọi trang bảng (như Demo 1 đo được: 4.500 so với 4.622 trang). Trường hợp bảng quá nhỏ vài trang cũng tương tự. Chỉ khi bộ lọc rất chọn lọc (vd 0,5% số dòng) mà vẫn bị Seq Scan thì em mới kiểm tra thống kê cũ (<code>ANALYZE</code>), hàm/ép kiểu bọc quanh cột hoặc sai thứ tự cột trong chỉ mục tổ hợp.</li>
      <li><em>Câu hỏi đào sâu &quot;Vì sao?&quot;:</em> &quot;Nếu vẫn muốn truy vấn 0,5% dòng <code>status = &#39;OVERDUE&#39;</code> thật nhanh mà không lập chỉ mục cho 78% dòng <code>RETURNED</code> thì làm thế nào?&quot; &rarr; Tạo <strong>partial index (chỉ mục bán phần)</strong>: <code>CREATE INDEX idx_loans_overdue ON equipment_loans (borrowed_at) WHERE status = &#39;OVERDUE&#39;;</code> — siêu gọn trên RAM/đĩa, không tốn phí ghi cho các dòng <code>RETURNED</code> và tra cứu dòng quá hạn tức thì.</li>
      <li><em>Lỗi hay gặp:</em> Khẳng định &quot;Seq Scan lúc nào cũng xấu, tắt <code>enable_seqscan = off</code> để ép dùng index.&quot;</li>
    </ul>
  </li>
  <li><strong>[Junior · 1&ndash;2 năm] &quot;Vì sao kỹ sư giàu kinh nghiệm luôn đòi <code>EXPLAIN (ANALYZE, BUFFERS)</code> thay vì chỉ chạy <code>EXPLAIN ANALYZE</code>?&quot;</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> <code>EXPLAIN ANALYZE</code> trơn chỉ báo thời gian đồng hồ <code>Execution Time</code>, vốn dễ bị nhiễu bởi lập lịch CPU và trạng thái cache nóng/lạnh. Thêm <code>BUFFERS</code> in rõ chính xác số trang 8 KB phải chạm — <code>shared hit</code> (trong RAM), <code>shared read</code> (OS/đĩa) và <code>temp written</code> (tràn đĩa) — phản ánh đúng khối lượng việc khách quan. Một truy vấn chạy 19 ms trên máy dev nhưng đốt 4.503 trang (~35 MB) chỉ để trả 10 dòng là quả bom hẹn giờ khi gặp 200 req/s, và <code>BUFFERS</code> vạch trần nó ngay lập tức.</li>
      <li><em>Câu hỏi đào sâu &quot;Vì sao?&quot;:</em> &quot;Thấy <code>shared hit=4500</code> và <code>shared read=0</code> có nghĩa là truy vấn đã đủ an toàn cho production chưa?&quot; &rarr; Chưa! Quét 35 MB trong RAM mỗi request vẫn đốt CPU và gây tranh chấp chốt buffer dưới tải đồng thời, và khi bảng phình lớn hơn RAM thì các lượt hit đó lập tức biến thành đọc đĩa.</li>
      <li><em>Lỗi hay gặp:</em> Thấy <code>Execution Time &lt; 25 ms</code> trên máy dev vắng là kết luận ổn, hoặc chạy <code>EXPLAIN ANALYZE DELETE ...</code> mà quên bọc trong <code>BEGIN; ... ROLLBACK;</code>.</li>
    </ul>
  </li>
  <li><strong>[Mid-level] &quot;Dưới tải, <code>pg_stat_statements</code> báo Truy vấn A (<code>mean = 45 ms</code>, <code>calls = 30</code>) và Truy vấn B (<code>mean = 12 ms</code>, <code>calls = 4.000</code>). Bạn tối ưu câu nào trước và kiểm chứng thành công ra sao?&quot;</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Tối ưu Truy vấn B trước! Nhân số lần gọi với trung bình: Truy vấn A chỉ tốn <code>1.350 ms</code> tổng (~2,7% thời gian CSDL), còn Truy vấn B ngốn <code>48.000 ms</code> tổng (~97,3% thời gian CSDL). Theo định luật Amdahl, tối ưu A trước hầu như không nhúc nhích nổi thông lượng chung (Demo 2 Pha B đo được <code>1,00&times;</code>), còn sửa B giải phóng sức CSDL cho toàn hệ thống. Để kiểm chứng, em soi B bằng <code>EXPLAIN (ANALYZE, BUFFERS)</code>, reset <code>pg_stat_statements</code>, áp đúng một thay đổi và chạy lại y hệt bài tải hỗn hợp để so TPS chung, <code>p95</code> phía khách và số trang buffer mỗi lượt gọi.</li>
      <li><em>Câu hỏi đào sâu &quot;Vì sao?&quot;:</em> &quot;Khi nào vẫn phải để tâm tới Truy vấn A dù tổng thời gian chỉ chiếm 2,7%?&quot; &rarr; Khi A phục vụ trực tiếp một endpoint có SLO riêng khắt khe, khi A giữ khoá nặng làm kẹt các giao dịch khác, hoặc khi A có nguy cơ chạm trần timeout (vd lỗi <code>524</code> ~100&ndash;125 giây của Cloudflare) — và đương nhiên ngay sau khi sửa xong B thì tỉ trọng phần trăm của A sẽ tự động nổi lên!</li>
      <li><em>Lỗi hay gặp:</em> Chỉ chăm chăm tìm câu chậm nhất đơn lẻ trong slow query log mà quên nhân với tần suất gọi.</li>
    </ul>
  </li>
  <li><strong>[Senior / SRE · 3+ năm] &quot;Giờ cao điểm, API Node.js/Spring báo timeout hết kết nối pool trong khi CPU PostgreSQL chạm 95%. Đồng đội đề xuất tăng pool app từ 10 lên 60 và nâng <code>max_connections</code> từ 100 lên 400. Bạn xử lý thế nào?&quot;</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Em phản đối việc nâng cỡ pool hay <code>max_connections</code> khi CPU CSDL đã ở 95%. Cạn pool lúc này là triệu chứng của truy vấn chậm (hoặc chờ khoá / N+1) giữ suất kết nối quá lâu — đẩy thêm gấp 6 lần tiến trình PostgreSQL lên các nhân CPU đang bão hoà chỉ tăng chuyển ngữ cảnh, nhân độ trễ lên nhiều lần (như Demo 3: <code>9,05 &rarr; 70,22 ms</code>) và có nguy cơ kích hoạt OOM killer khi <code>work_mem</code> nhân lên trên 400 backend. Thay vào đó, em kiểm tra ngay <code>pg_stat_activity</code> (câu đang chạy, <code>wait_event</code>, <code>idle in transaction</code>) và <code>pg_stat_statements</code> (top <code>total_exec_time</code> và lượng buffer đốt), khoanh truy vấn/khoá thủ phạm, áp biện pháp trúng đích (<code>CREATE INDEX CONCURRENTLY</code>, <code>statement_timeout</code>, hoặc tạm cắt tải không thiết yếu), rồi mới cân nhắc chỉnh lại cỡ pool hoặc PgBouncer sau khi CSDL đã thoáng.</li>
      <li><em>Câu hỏi đào sâu &quot;Vì sao?&quot;:</em> &quot;Vậy khi NÀO thì thêm PgBouncer hoặc tăng giới hạn kết nối mới thật sự có ích?&quot; &rarr; Khi truy vấn đã nhanh, CPU CSDL còn dư nhiều khoảng trống, nhưng bạn có quá nhiều replica/worker giữ các kết nối phần lớn đang rảnh (<code>idle</code>) làm chạm trần <code>max_connections</code> — lúc đó PgBouncer ở chế độ transaction ghép hàng trăm kết nối client xuống một bể nhỏ kết nối máy chủ khớp với số nhân CPU.</li>
      <li><em>Lỗi hay gặp:</em> Đồng nhất &quot;cạn pool&quot; với &quot;pool nhỏ quá&quot; rồi nâng bừa <code>max_connections</code> giữa lúc CPU CSDL đang kịch trần.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li><strong>Kiểm tra tệp hỗ trợ lab và chạy cả ba demo trên máy bạn</strong> tại <code>127.0.0.1</code> (cần <code>cong-cu/pg-tam.mjs</code> đã dựng ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Bài 0.3</a>):<br>
  <code>node chay/perf-8-1-neu-da-hoc-pg/01-explain-buffers-seq-scan.mjs</code><br>
  <code>node chay/perf-8-1-neu-da-hoc-pg/02-tim-truy-van-dang-sua.mjs</code><br>
  <code>node chay/perf-8-1-neu-da-hoc-pg/03-pool-khong-cuu-duoc-truy-van-cham.mjs</code></li>
  <li><strong>Tự tay thử ngưỡng lật plan theo độ chọn lọc (Demo 1):</strong> Trong tệp <code>chay/perf-8-1-neu-da-hoc-pg/01-explain-buffers-seq-scan.mjs</code>, thêm một phép kiểm thứ năm lọc <code>status = &#39;BORROWED&#39;</code> (~22% của 180.000 dòng) bằng <code>EXPLAIN (ANALYZE, BUFFERS)</code> để xem PostgreSQL chọn <code>Seq Scan</code>, <code>Bitmap Heap Scan</code> hay <code>Index Scan</code> — so số trang chạm vào với Case B (78%) và Case C (0,5%), sau đó khôi phục tệp như cũ.</li>
  <li><strong>Tìm điểm gãy theo đúng số nhân CPU máy bạn (Demo 3):</strong> Trong tệp <code>chay/perf-8-1-neu-da-hoc-pg/03-pool-khong-cuu-duoc-truy-van-cham.mjs</code>, sửa dòng <code>const pools = [4, 16, 64];</code> thành dải phủ quanh số nhân CPU máy bạn và gấp đôi số nhân đó (ví dụ <code>[2, 4, 8, 16, 32, 64]</code>), chạy lại và ghi nhận đúng cỡ pool mà từ đó TPS đi ngang trong khi độ trễ trung bình tăng vọt. Khôi phục lại <code>[4, 16, 64]</code> sau khi đo xong.</li>
  <li><strong>Ghi mốc mở đầu Chương 8 vào <code>perf-log.md</code>:</strong> Ghi thêm một mục ngắn vào <code>perf-log.md</code> (đã mở từ <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-4-lab">Lab 0</a>) lưu kết quả Demo 2 (TPS Pha A &rarr; B &rarr; C và số trang/lượt của Q2) và Demo 3 (<code>pool=4</code> có index so với <code>pool=64</code> không index) đo trên máy bạn, kèm một câu giải thích vì sao không bao giờ chỉ xếp <code>pg_stat_statements</code> theo <code>mean_exec_time</code>.</li>
</ol>
<p><strong>Đạt khi:</strong> Cả ba kịch bản thoát sạch với mã <code>0</code> (không còn tiến trình PostgreSQL tạm nào chạy nền), bạn tự kiểm chứng được mức giảm <code>Buffers: shared hit/read</code> ở Case D và cú nhảy TPS ở Demo 2 Pha C trên máy mình, và <code>perf-log.md</code> có đủ bảng số đo trước/sau.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">EXPLAIN (ANALYZE, BUFFERS) (Kế hoạch kèm thống kê trang bộ đệm)</span><span class="v">Chạy thật truy vấn và in cả thời gian, số dòng thực tế lẫn chính xác số trang 8 KB phải chạm (<code>shared hit</code>, <code>shared read</code>, <code>temp</code>).</span></div>
  <div class="kv"><span class="k">Shared Buffer Hit / Read (Trúng / đọc bộ đệm dùng chung)</span><span class="v">Số trang 8 KB lấy sẵn từ RAM cache của PostgreSQL (<code>hit</code>) so với số trang phải đọc từ OS cache hoặc đĩa thật (<code>read</code>).</span></div>
  <div class="kv"><span class="k">Selectivity (Độ chọn lọc)</span><span class="v">Tỉ lệ số dòng khớp với điều kiện lọc; độ chọn lọc cao (khớp ít dòng) hợp Index Scan, còn độ chọn lọc thấp (khớp phần lớn bảng) hợp Seq Scan.</span></div>
  <div class="kv"><span class="k">Sequential Scan / Seq Scan (Quét tuần tự)</span><span class="v">Đọc lần lượt từng trang của bảng; nhanh hơn index trên bảng nhỏ hoặc truy vấn lấy tỉ lệ lớn dữ liệu, nhưng tai hại khi lọc vài dòng trên bảng lớn.</span></div>
  <div class="kv"><span class="k">pg_stat_statements (Thống kê truy vấn tích luỹ)</span><span class="v">Phần mở rộng chuẩn của PostgreSQL gom số lần gọi, tổng thời gian thực thi và số trang buffer tiêu thụ theo từng mẫu truy vấn đã chuẩn hoá.</span></div>
  <div class="kv"><span class="k">Total Execution Time Share (Tỉ trọng tổng thời gian thực thi)</span><span class="v">Phần trăm tổng thời gian CSDL bị một mẫu truy vấn chiếm (<code>calls &times; mean_exec_time</code>); thước đo xếp hạng số 1 khi đang chịu tải.</span></div>
  <div class="kv"><span class="k">CREATE INDEX CONCURRENTLY (Tạo chỉ mục đồng thời không chặn ghi)</span><span class="v">Cú pháp dựng chỉ mục an toàn trên production của PostgreSQL để không khoá chặn các lệnh <code>INSERT</code>/<code>UPDATE</code>/<code>DELETE</code> đang chạy.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>PostgreSQL Chương 9, 10 và 14 trang bị từng mảnh ghép rời (chỉ mục, <code>EXPLAIN</code>, pool); Chương 8 dạy bạn kết hợp cả ba <em>dưới tải đồng thời</em> để sửa đúng truy vấn đang kéo sập cả hệ thống.</li>
  <li>Luôn dùng <code>EXPLAIN (ANALYZE, BUFFERS)</code> thay vì chỉ tin vào <code>Execution Time</code>: thời gian chạy dao động theo cache nóng/lạnh và nhiễu CPU, còn số trang 8 KB phơi bày khối lượng việc thật (Demo 1 Case D: thêm chỉ mục tổ hợp giảm số trang chạm <strong>346 lần</strong> từ <code>4.503</code> xuống <code>13</code> trang và giảm độ trễ <strong>260 lần</strong> từ <code>19,251</code> xuống <code>0,074 ms</code>).</li>
  <li><strong>Seq Scan không phải lúc nào cũng xấu:</strong> trên bảng nhỏ (Demo 1 Case A: <code>1</code> trang vs <code>2</code> trang khi ép index) và bộ lọc độ chọn lọc thấp khớp ~78% dòng (Case B: <code>4.500</code> vs <code>4.622</code> trang khi ép index), Seq Scan thực sự chạm ít trang hơn.</li>
  <li>Khi cả hệ thống đang chịu tải, luôn xếp <code>pg_stat_statements</code> theo <strong><code>total_exec_time</code> và tổng số trang buffer đốt</strong>, không bao giờ chỉ theo <code>mean_exec_time</code> hay <code>calls</code>: trong Demo 2, sửa câu chậm nhất đơn lẻ (Q1, chiếm 3,9%) chỉ đổi TPS <strong>1,00 lần</strong>, còn sửa câu #1 tổng thời gian (Q2, chiếm 95,6%) kéo TPS tăng <strong>67,3 lần</strong> (<code>1.345,0 &rarr; 90.473,4</code>).</li>
  <li><strong>Tăng cỡ connection pool không cứu được truy vấn chậm:</strong> trong Demo 3, tăng pool 16 lần (<code>4 &rarr; 64</code>) trên truy vấn thiếu index chỉ làm độ trễ phình <strong>7,8 lần</strong> (<code>9,05 &rarr; 70,22 ms</code>), còn thêm đúng index giúp riêng <code>pool = 4</code> đạt TPS cao gấp <strong>46,9 lần</strong> <code>pool = 64</code> không index.</li>
  <li>Bảo vệ production từ sớm: bật sẵn <code>pg_stat_statements</code> và <code>statement_timeout</code> từ ngày đầu, dựng index trên production bằng <code>CREATE INDEX CONCURRENTLY</code> và chặn tấn công khuếch đại truy vấn bằng allowlist + giới hạn phân trang.</li>
</ul>

<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức PostgreSQL</span><span class="lc-sub">Tài liệu gốc về Using EXPLAIN, chỉ mục B-tree/bán phần, thống kê planner và CREATE INDEX CONCURRENTLY.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/pgstatstatements.html" target="_blank" rel="noopener">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Docs — pg_stat_statements</span><span class="lc-sub">Chi tiết cấu hình, các cột thống kê (total_exec_time, shared_blks_hit/read, temp_blks_written) và hàm reset.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/pgbench.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Docs — pgbench</span><span class="lc-sub">Cách đo tải bằng tệp SQL tự viết có trọng số (-f file@weight) và mô phỏng các cỡ connection pool đồng thời.</span></span>
</a>
<a class="link-card" href="https://github.com/brettwooldridge/HikariCP/wiki/About-Pool-Sizing" target="_blank" rel="noopener">
  <span class="lc-ico">🧵</span>
  <span class="lc-body"><span class="lc-title">HikariCP Wiki — About Pool Sizing</span><span class="lc-sub">Giải thích vì sao connection pool nhỏ gọn vượt trội pool quá cỡ khi tranh chấp CPU/đĩa (học sâu ở Bài 8.4).</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog — Postmortem sự cố 18/11/2025</span><span class="lc-sub">Sự cố thật cho thấy thay đổi số dòng trả về từ truy vấn CSDL có thể đánh sập tầng proxy phía sau khi vượt giới hạn cấp phát.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">GitLab Blog — Postmortem sự cố CSDL 31/01/2017</span><span class="lc-sub">Bài học xương máu về bình tĩnh chẩn đoán CSDL dưới tải cao và giữ sao lưu đã diễn tập.</span></span>
</a>
</div>
`,
    },
    {
      title: "8.2 — Finding slow queries: pg_stat_statements, auto_explain, slow log|||8.2 — Tìm truy vấn chậm: pg_stat_statements, auto_explain, log truy vấn chậm",
      slug: "perf-8-2-tim-cham",
      type: "LESSON",
      isFreePreview: true,
      description: "Tìm đúng truy vấn đang ăn sập cơ sở dữ liệu dưới tải bằng pg_stat_statements xếp theo total_exec_time, reset hoặc Snapshot-Delta giữa các lần đo, cấu hình auto_explain.log_min_duration an toàn có đo chi phí thật, và nối log truy vấn Prisma/Hibernate với số đo tải HTTP.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 8 · Lesson 8.2 · The database under load</span>
<h2>Finding slow queries under load: rank by total time, isolate every test run, tune auto_explain safely, and bridge ORM logs back to PostgreSQL</h2>
<p class="lead">In <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-1-neu-da-hoc-pg">Lesson 8.1</a> you saw that fixing the wrong query under load barely moves system throughput (<code>1.00&times;</code>), while fixing the real bottleneck unlocks an order-of-magnitude jump. This lesson turns slow-query hunting into a repeatable engineering workflow: proving why ranking <code>pg_stat_statements</code> by <strong><code>total_exec_time</code></strong> beats hunting the single slowest call (<code>max_exec_time</code>) and slow logs alone (Demo 1), showing how forgetting <code>pg_stat_statements_reset()</code> poisons your before/after load-test table — and how to use <strong>Snapshot-Delta (<code>T2 &minus; T1</code>)</strong> safely on shared databases (Demo 1), measuring the real throughput and disk-log cost of <code>auto_explain.log_min_duration</code> across five configurations where <code>min=0, timing=on</code> slashes TPS by <strong>92.1%</strong> (Demo 2), and wiring <strong>Prisma</strong> and <strong>Hibernate</strong> slow-query logs end-to-end with HTTP load metrics and <code>pg_stat_statements</code> so you can separate <em>pool queueing</em> from <em>database execution</em> (Demo 3).</p>

<h3>1. Where three earlier courses stop — and what load testing adds</h3>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-12-2-slow-query">Reading &amp; Mastering Logs 12.2 — Slow queries (log_min_duration_statement, auto_explain, pg_stat_statements, pgBadger)</a>, <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-4-giam-sat">PostgreSQL 14.4 — Monitoring: answering &quot;why is it slow?&quot;</a>, and <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-7-1-sql-that">Debugging Methodically 7.1 — Seeing real SQL in Prisma, Hibernate and pg_stat_statements</a>: you already know the basic setup of <code>log_min_duration_statement</code>, <code>shared_preload_libraries</code>, <code>pgBadger</code> reports, live connection inspection in <code>pg_stat_activity</code>, and printing raw ORM queries during local debugging. Here we do <strong>not</strong> repeat those setup tutorials — we focus on how these four instruments behave <em>while a load test is pounding your API</em>, how they contradict each other when you misread them, and how to turn their output into clean before/after evidence.</p></div>

<p><strong>Haven&#39;t taken those courses yet?</strong> Four quick definitions are enough to follow every demo here: (1) <strong>slow query log (<code>log_min_duration_statement</code>)</strong> writes a log line whenever a single SQL statement runs longer than a millisecond threshold; (2) <strong><code>auto_explain</code></strong> is a built-in PostgreSQL module that automatically logs the actual execution plan of slow statements without you re-running <code>EXPLAIN</code> manually; (3) <strong><code>pg_stat_statements</code></strong> is a PostgreSQL extension that strips literal values (replacing them with <code>$1</code>, <code>$2</code>) and accumulates total calls, total execution time, mean/max time, and 8 KB buffer counts per query shape; and (4) <strong>ORM query logging</strong> lets Node.js (Prisma) or Java (Hibernate/Spring Boot) record which HTTP route and request triggered a slow database call.</p>

<p>Picture our <strong>lunchtime pho shop</strong> during peak registration hour. The <strong>slow query log</strong> is a bell that rings only when a single bowl takes more than 10 minutes — it screams about one customer who ordered a special hotpot (<code>max_exec_time</code>), yet stays completely silent while 400 customers each wait 45 seconds for a chef hunting for scallions in an unindexed pantry (<code>total_exec_time</code>). <strong><code>pg_stat_statements</code></strong> is the kitchen ledger summing total chef-minutes spent on every dish across the shift. <strong>Resetting stats</strong> before each test run is wiping the chalkboard before a new lunch trial — or, if another team shares the kitchen, photographing the counter at the start and end of your shift and subtracting (<strong>Snapshot-Delta</strong>). And turning <code>auto_explain</code> to <code>min=0, timing=on</code> is hiring a cameraman to stop and film every single chop of every single onion in 4K — the camera crew ends up blocking the stoves and collapsing the shop&#39;s output!</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Signal 1 · Load Test (k6 / HTTP)</span><span class="lz-v">Tells you <em>which HTTP route</em> broke your <code>p95/p99</code> SLO and at what RPS — cannot see SQL inside the database.</span></div>
<div class="lz-layer"><span class="lz-k">Signal 2 · ORM Slow Log (Prisma / Hibernate)</span><span class="lz-v">Tells you <em>which endpoint + request ID</em> waited longest, including <code>poolWait</code> + network + DB execution — blind to total DB CPU share.</span></div>
<div class="lz-layer"><span class="lz-k">Signal 3 · pg_stat_statements (Total Time)</span><span class="lz-v">Tells you <em>which normalized SQL shape</em> consumed the largest share of total DB execution time and 8 KB buffers across thousands of calls — has no timestamps or per-request params.</span></div>
<div class="lz-layer"><span class="lz-k">Signal 4 · Slow Log + auto_explain</span><span class="lz-v">Captures the <em>exact runtime plan and BUFFERS</em> of specific slow executions (catching parameter-dependent plan flips and lock waits) — expensive if thresholds or sampling are misconfigured.</span></div>
</div>

<h3>2. Rank by total_exec_time, not max_exec_time — and why slow logs miss the real killer (Demo 1)</h3>
<p>When an API slows down during a LabFlow load test, the most natural instinct is opening the slow query log or sorting <code>pg_stat_statements</code> by <strong><code>max_exec_time DESC</code></strong> (the single slowest execution). That instinct fails constantly under real traffic because of a simple equation:</p>
<p><strong>Database CPU load of a query shape &approx; <code>calls &times; mean_exec_time</code> = <code>total_exec_time</code>.</strong></p>
<p>A rare administrative audit query that takes <code>46 ms</code> once every few minutes looks dramatic in the slow log (every single call crosses a <code>25 ms</code> threshold!) and sits proudly at <code>#1</code> when sorted by <code>max_exec_time</code>. Meanwhile, a student booking lookup (<code>Q_HOT</code>) averaging <code>9.6 ms</code> with a peak of <code>22.4 ms</code> never crosses the <code>25 ms</code> slow log threshold at all — producing <strong>zero lines</strong> in the slow log — yet at 35% of live traffic it quietly burns <strong>99.1% of PostgreSQL&#39;s total execution time</strong> and millions of 8 KB buffer reads!</p>

<p>Even more importantly, remember a second failure mode that trips up teams during optimization cycles: <strong>forgetting to isolate statistics between load-test runs</strong>. Because <code>pg_stat_statements</code> is a <em>cumulative counter since the last reset (or server start)</em>, adding an index and immediately re-running your load test without clearing or diffing counters mixes old slow totals with new fast totals. Your index may have made the API <strong>40&times; faster</strong>, yet <code>pg_stat_statements</code> still reports <code>Q_HOT</code> stuck at <code>#1</code> with <code>95%+</code> of total time and the old <code>max_exec_time</code> from Phase 1!</p>

<p>Demo 1 (<code>chay/perf-8-2-tim-cham/01-total-vs-max-va-reset-stat.mjs</code>) proves both lessons live on real PostgreSQL 14 across three LabFlow tables (<code>lab_rooms</code> 40 rows, <code>room_bookings</code> 140,000 rows, <code>checkin_events</code> 220,000 rows) with <code>log_min_duration_statement=25ms</code> and <code>pg_stat_statements</code> enabled. <em>Note: all three demos in this lesson require <code>cong-cu/pg-tam.mjs</code> built in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Lesson 0.3 — Building the lab</a> (create the <code>cong-cu/</code> directory from that lesson first so Node resolves the import).</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-8-2-tim-cham/01-total-vs-max-va-reset-stat.mjs (core excerpt)</span>
<span class="tok-comment">// Requires cong-cu/pg-tam.mjs from Lesson 0.3 (perf-0-3-cai-lab)</span>
import { batPgTam } from &#39;../../cong-cu/pg-tam.mjs&#39;;

pg = await batPgTam(PG_PORT, {
  conf: [
    &#39;shared_preload_libraries=pg_stat_statements&#39;,
    &#39;pg_stat_statements.track=all&#39;,
    &#39;track_io_timing=on&#39;,
    &#39;log_min_duration_statement=25ms&#39;,
    &#39;log_line_prefix=%m [%p] qid=%Q &#39;,
    &#39;max_parallel_workers_per_gather=0&#39;,
  ],
});

<span class="tok-comment">// Phase 1: warm up -&gt; reset stats -&gt; run mixed load (3x Q_RARE + pgbench Q_HOT@35 / Q_FAST@65)</span>
pg.psql(&#39;SELECT pg_stat_statements_reset();&#39;);
const p1 = runMixedLoad(pg);
const snapT1 = fetchStats(pg, &#39;total_exec_time DESC&#39;); <span class="tok-comment">// Save T1 snapshot</span>

<span class="tok-comment">// Add the composite index on room_bookings(student_id, status, slot_date DESC)</span>
pg.psql(&#39;CREATE INDEX idx_bookings_student_status_date ON room_bookings (student_id, status, slot_date DESC);&#39;);
pg.psql(&#39;ANALYZE room_bookings;&#39;);

<span class="tok-comment">// Phase 2: re-run WITHOUT reset (shows stale cumulative bias vs T2 - T1 Snapshot-Delta)</span>
const p2 = runMixedLoad(pg);
const rawAfterP2 = fetchStats(pg, &#39;total_exec_time DESC&#39;);

<span class="tok-comment">// Phase 3: clean reset on isolated staging -&gt; re-run for clean max/mean/total numbers</span>
pg.psql(&#39;SELECT pg_stat_statements_reset();&#39;);
const p3 = runMixedLoad(pg);</code></pre>

<p>Run Demo 1 on your machine (takes ~13 seconds):</p>
<pre><code class="language-bash">node chay/perf-8-2-tim-cham/01-total-vs-max-va-reset-stat.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, PostgreSQL 14.19, one run — numbers on your machine will vary with CPU speed):</p>

<div class="out">=== DEMO 1: TOTAL_EXEC_TIME VS MAX_EXEC_TIME &amp; RESET / SNAPSHOT-DELTA ===
Env: darwin arm64 | Node v26.8.1 | PG 127.0.0.1:19744
PostgreSQL: 14.19 (Homebrew) | log_min_duration_statement=25ms | pg_stat_statements=ON

--- PHA 1: MOC BAN DAU (da reset stats; pgbench c=6, T=3s + 3 lan Q_RARE) ---
Mixed pgbench: TPS = 1728.3 | avg_latency = 3.47 ms | tx = 5189
Slow log (&gt;= 25ms): Q_RARE = 3 dong | Q_HOT = 0 dong | Q_FAST = 0 dong

1A) Xep theo max_exec_time DESC (BAY -&gt; chi nhin lan cham nhat):
Query                          |  Calls |  Max ms | Mean ms |  Total ms |  Share |  Blks(8KB)
-------------------------------+--------+---------+---------+-----------+--------+-----------
Q_RARE: Audit report (3x)      |      3 |   46.38 |   46.09 |     138.3 |   0.8% |      10821
Q_HOT : Student bookings (@35) |   1767 |   22.41 |    9.59 |   16945.0 |  99.1% |    4057050
Q_FAST: Room by PK       (@65) |   3422 |    1.04 |    0.00 |      17.0 |   0.1% |       3422

1B) Xep theo total_exec_time DESC (DUNG -&gt; thay ro thu pham chiem &gt;90% DB):
Query                          |  Calls |  Max ms | Mean ms |  Total ms |  Share |  Blks(8KB)
-------------------------------+--------+---------+---------+-----------+--------+-----------
Q_HOT : Student bookings (@35) |   1767 |   22.41 |    9.59 |   16945.0 |  99.1% |    4057050
Q_RARE: Audit report (3x)      |      3 |   46.38 |   46.09 |     138.3 |   0.8% |      10821
Q_FAST: Room by PK       (@65) |   3422 |    1.04 |    0.00 |      17.0 |   0.1% |       3422

--- PHA 2: SAU KHI THEM INDEX — QUEN GOI pg_stat_statements_reset() ---
Mixed pgbench: TPS = 73572.2 | avg_latency = 0.08 ms | tx = 220881
2A) Doc thang pg_stat_statements KHONG reset (nhiem so cu tu Pha 1!):
Query                          |  Calls |  Max ms | Mean ms |  Total ms |  Share |  Blks(8KB)
-------------------------------+--------+---------+---------+-----------+--------+-----------
Q_HOT : Student bookings (@35) |  78882 |   22.41 |    0.22 |   17511.2 |  95.4% |    4596280
Q_FAST: Room by PK       (@65) | 147188 |    1.04 |    0.00 |     590.3 |   3.2% |     147188
Q_RARE: Audit report (3x)      |      6 |   46.38 |   43.49 |     260.9 |   1.4% |      21642

2B) Snapshot-Delta (T2 - T1, khong can reset — dung cho staging/prod dung chung):
Query                          | dCalls | dMean ms | dTotal ms | dShare | dBlks(8KB)
-------------------------------+--------+----------+-----------+--------+-----------
Q_FAST: Room by PK       (@65) | 143766 |     0.00 |     573.3 |  45.4% |     143766
Q_HOT : Student bookings (@35) |  77115 |     0.01 |     566.3 |  44.9% |     539230
Q_RARE: Audit report (3x)      |      3 |    40.88 |     122.7 |   9.7% |      10821

--- PHA 3: SAU KHI GOI pg_stat_statements_reset() VA DO LAI ---
Mixed pgbench: TPS = 70704.7 | avg_latency = 0.09 ms | tx = 212256
Query                          |  Calls |  Max ms | Mean ms |  Total ms |  Share |  Blks(8KB)
-------------------------------+--------+---------+---------+-----------+--------+-----------
Q_HOT : Student bookings (@35) |  73759 |    3.15 |    0.01 |     574.1 |  45.0% |     516042
Q_FAST: Room by PK       (@65) | 138497 |    3.30 |    0.00 |     573.1 |  44.9% |     138497
Q_RARE: Audit report (3x)      |      3 |   43.03 |   42.80 |     128.4 |  10.1% |      10821

=&gt; Ket luan: Them index cho Q_HOT tang TPS 40.9x (1728.3 -&gt; 70704.7).
=&gt; Neu quen reset stats (2A), Q_HOT van dung #1 voi so tich luy cu; Snapshot-Delta (2B) va Reset (Pha 3) cho thay su that.</div>

<p>Dissect every block of Demo 1 — four diagnostic lessons sit right there in black and white:</p>
<ol>
  <li><strong>Slow log at <code>25 ms</code> was completely blind to the 99.1% culprit:</strong> Look at <code>Slow log (&gt;= 25ms): Q_RARE = 3 dong | Q_HOT = 0 dong | Q_FAST = 0 dong</code>. An engineer who only checks the slow log sees 3 lines of <code>Q_RARE</code> and zero lines of <code>Q_HOT</code>, then spends the afternoon optimizing a query worth <strong>0.8%</strong> of database time!</li>
  <li><strong><code>max_exec_time DESC</code> (1A) vs <code>total_exec_time DESC</code> (1B):</strong> In Table 1A, <code>Q_RARE</code> sits at #1 (<code>46.38 ms</code> max). Flipping the sort to <code>total_exec_time DESC</code> (1B) exposes <code>Q_HOT</code> burning <strong><code>16,945.0 ms</code> (99.1%)</strong> and touching <strong><code>4,057,050</code> blocks of 8 KB (&approx; 31.0 GB of buffer scans in 3 seconds!)</strong> across <code>1,767</code> calls (<code>2,296</code> pages per call).</li>
  <li><strong>Why forgetting <code>pg_stat_statements_reset()</code> fools you completely (Phase 2A):</strong> After adding the composite index on <code>room_bookings</code>, real throughput jumped <strong>42.6&times;</strong> (<code>1,728.3 &rarr; 73,572.2 TPS</code>). Yet reading <code>pg_stat_statements</code> without resetting (2A) still displays <code>Q_HOT</code> as <code>#1</code> with <strong><code>95.4%</code> share</strong>, <code>17,511.2 ms</code> total, and <code>Max = 22.41 ms</code> — because <code>16,945.0 ms</code> of that total is stale garbage from Phase 1! Even <code>Mean ms</code> reads <code>0.22 ms</code> instead of the true <code>0.01 ms</code>.</li>
  <li><strong>Snapshot-Delta (2B) vs Clean Reset (Phase 3):</strong> Subtracting the saved <code>T1</code> snapshot from <code>T2</code> (<code>dCalls</code>, <code>dTotal</code>, <code>dBlks</code>) reveals the exact truth without ever resetting PostgreSQL: <code>Q_HOT</code> fell to <strong><code>0.01 ms</code></strong> per call, <code>44.9%</code> share, and just <strong><code>7.0</code> blocks/call</strong> (<code>539,230 / 77,115</code> — a <strong>328&times; reduction</strong> in buffers per query!). Notice one subtle detail: you <em>cannot</em> subtract <code>max_exec_time</code> in a snapshot delta because <code>max</code> is a high-water mark, not an additive counter (only Phase 3&#39;s clean reset reveals the new post-index <code>Max = 3.15 ms</code>).</li>
</ol>

<h3>3. Resetting stats before every run vs Snapshot-Delta on shared databases</h3>
<p>Always ask one question before running <code>SELECT pg_stat_statements_reset();</code>: <strong>who else is reading this PostgreSQL instance?</strong></p>
<ul>
  <li><strong>On a dedicated staging or local lab database (only your load test is running):</strong> Warm up caches first (so cold-start reads do not skew the run), then call <code>SELECT pg_stat_statements_reset();</code> right before starting k6 or <code>pgbench</code>. That gives you clean additive counters (<code>calls</code>, <code>total_exec_time</code>, <code>shared_blks_*</code>) <em>and</em> clean high-water marks (<code>min_exec_time</code>, <code>max_exec_time</code>, <code>stddev_exec_time</code>).</li>
  <li><strong>On a shared staging database or production (Prometheus <code>postgres_exporter</code>, Grafana dashboards, Datadog, or another teammate is reading stats):</strong> <strong>NEVER</strong> call <code>pg_stat_statements_reset()</code> globally! Wiping counters breaks rate calculations on monitoring dashboards and erases historical baselines for your teammates. Instead, use <strong>Snapshot-Delta</strong>: copy <code>pg_stat_statements</code> into a temporary table (or JSON file in your benchmark script) at <code>T1</code> before your window and at <code>T2</code> after your window, then compute <code>T2 &minus; T1</code> keyed by <code>(userid, dbid, toplevel, queryid)</code> on PostgreSQL 14+ (or <code>(userid, dbid, queryid)</code> on PostgreSQL 13; when <code>pg_stat_statements.track = all</code> is active on PG 14+, omitting <code>toplevel</code> causes duplicate-row cross-joins when the same <code>queryid</code> runs both top-level and inside a function/trigger — or filter <code>WHERE toplevel</code> if you only measure top-level statements). (From PostgreSQL 12+, <code>pg_stat_statements_reset(userid, dbid, queryid)</code> can reset a single query, though Snapshot-Delta remains the safest read-only habit on production.)</li>
</ul>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1 · Warm Up</span><span class="lz-t">Heat caches first</span><span class="lz-d">Run a short warm-up burst so cold OS/buffer reads and JIT compilation do not pollute your baseline window.</span></div>
<div class="lz-step"><span class="lz-k">Step 2 · Mark T1</span><span class="lz-t">Reset OR snapshot</span><span class="lz-d">Isolated lab/staging: <code>SELECT pg_stat_statements_reset();</code>. Shared/prod DB: save <code>T1</code> counters by <code>queryid</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 3 · Run Load</span><span class="lz-t">Record exact window</span><span class="lz-d">Run k6 / <code>pgbench</code> for a fixed duration (no overlapping jobs!), recording client RPS and <code>p50/p95/p99</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 4 · Diff &amp; Rank</span><span class="lz-t">Sort by total time</span><span class="lz-d">Rank by <code>total_exec_time</code> (or <code>dTotal</code>) + total 8 KB blocks + <code>temp_blks_written</code>. Fix ONE culprit, then repeat.</span></div>
</div>

<p>Keep this reusable <strong>Snapshot-Delta SQL</strong> handy for any shared staging or production investigation (PostgreSQL 14+ — include <code>toplevel</code> in the temp table and <code>ON</code> condition so <code>pg_stat_statements.track = all</code> never cross-joins top-level and nested function/trigger rows, or filter <code>WHERE toplevel</code> in both queries if you only measure top-level statements; on PostgreSQL 13, omit <code>toplevel</code> — <em>illustrative SQL; not run standalone here, while the exact same delta math ran in Demo 1 Phase 2B above</em>):</p>

<pre><code class="language-sql"><span class="tok-comment">-- Snapshot-Delta pattern (PostgreSQL 14+; safe on shared staging/production: zero reset needed!)</span>
<span class="tok-comment">-- On PostgreSQL 13, omit toplevel; if measuring only top-level SQL, filter WHERE toplevel in both queries</span>
<span class="tok-comment">-- 1) Before load window (T1): capture counters into a session-local temp table</span>
CREATE TEMP TABLE pss_t1 AS
SELECT userid, dbid, toplevel, queryid, calls, total_exec_time,
       shared_blks_hit + shared_blks_read AS total_blks,
       temp_blks_written, query
FROM pg_stat_statements;

<span class="tok-comment">-- ... run your 5-minute load window or observe peak traffic ...</span>

<span class="tok-comment">-- 2) After load window (T2): subtract T1 from T2 on PG 14+ unique key (userid, dbid, toplevel, queryid)</span>
SELECT
  t2.toplevel,
  t2.calls - COALESCE(t1.calls, 0) AS d_calls,
  round((t2.total_exec_time - COALESCE(t1.total_exec_time, 0))::numeric, 1) AS d_total_ms,
  round(((t2.total_exec_time - COALESCE(t1.total_exec_time, 0))
        / NULLIF(t2.calls - COALESCE(t1.calls, 0), 0))::numeric, 2) AS d_mean_ms,
  (t2.shared_blks_hit + t2.shared_blks_read) - COALESCE(t1.total_blks, 0) AS d_blks_8kb,
  t2.temp_blks_written - COALESCE(t1.temp_blks_written, 0) AS d_temp_blks,
  left(t2.query, 85) AS query_snippet
FROM pg_stat_statements t2
LEFT JOIN pss_t1 t1
  ON t1.userid = t2.userid
 AND t1.dbid = t2.dbid
 AND t1.toplevel = t2.toplevel
 AND t1.queryid = t2.queryid
WHERE t2.calls - COALESCE(t1.calls, 0) &gt; 0
ORDER BY d_total_ms DESC
LIMIT 10;</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — Assuming <code>pg_stat_statements</code> catches everything without checking <code>pg_stat_statements.max</code> or <code>stats_reset</code>.</strong> By default <code>pg_stat_statements</code> tracks up to 5,000 distinct normalized query shapes (<code>pg_stat_statements.max = 5000</code>). If an application generates dynamic SQL with unparameterized <code>IN (1, 2, 3...)</code> lists of varying lengths or random comments/identifiers, the table fills up and evicts entries continuously (check <code>dealloc</code> in <code>pg_stat_statements_info</code> on PostgreSQL 14+). Also remember: <code>pg_stat_statements</code> only records queries that <em>finished</em> — a query still hanging for 90 seconds right now will only appear in <code>pg_stat_activity</code> until it completes or times out!</p></div>

<h3>4. auto_explain.log_min_duration: catching real plans under load — and measuring its exact cost (Demo 2)</h3>
<p><code>pg_stat_statements</code> tells you <em>which</em> query shape ate 99% of database time, but it does <strong>not</strong> store execution plans. Why can&#39;t you just copy the SQL from <code>pg_stat_statements</code> and run <code>EXPLAIN (ANALYZE, BUFFERS)</code> manually later? Three reasons happen constantly in production:</p>
<ol>
  <li><strong>Parameter-skew plan flips:</strong> Student <code>SE170001</code> has 5 bookings (fast Index Scan), while a club account <code>CLUB_ADMIN</code> has 40,000 bookings (slow Seq Scan or Sort spill). Running manual <code>EXPLAIN</code> with your own test ID misses the bad plan completely.</li>
  <li><strong>Prepared statements / generic plans:</strong> ORMs like Prisma and JDBC reuse prepared statements; after several executions PostgreSQL may switch from a <em>custom plan</em> to a <em>generic plan</em> that behaves worse for skewed parameters.</li>
  <li><strong>Transient lock waits or bloat:</strong> The query was slow at 09:05 AM during registration surge, not at 02:00 PM when you investigate.</li>
</ol>

<p><strong><code>auto_explain</code></strong> solves this by recording the exact runtime plan straight into PostgreSQL&#39;s server log whenever a query exceeds <strong><code>auto_explain.log_min_duration</code></strong>. Just like <code>pg_stat_statements</code>, it must be preloaded in <code>shared_preload_libraries</code> (requires one restart), after which every threshold and flag can be adjusted live with <code>ALTER SYSTEM</code> + <code>SELECT pg_reload_conf();</code>.</p>

<p><strong>The dangerous part nobody measures:</strong> Many blog posts tell developers to set <code>auto_explain.log_min_duration = 0</code> and <code>auto_explain.log_analyze = on</code> &quot;to see every plan.&quot; What does that actually do to PostgreSQL throughput and disk space under load? Notice two separate costs inside <code>auto_explain</code>:</p>
<ul>
  <li><strong>Instrumentation cost (<code>log_analyze = on</code> + <code>log_timing = on</code>):</strong> Even when a query runs faster than <code>log_min_duration</code> and logs <em>nothing</em>, PostgreSQL must instrument the executor <em>before</em> the query finishes because it cannot know in advance whether the query will exceed the threshold! Reading the OS clock at every single plan node (<code>log_timing = on</code>, the default whenever <code>log_analyze = on</code>!) is astonishingly expensive on fast OLTP queries. Always pair <code>log_analyze = on</code> with <strong><code>auto_explain.log_timing = off</code></strong> and a fraction <strong><code>auto_explain.sample_rate = 0.05</code>&ndash;<code>0.1</code></strong> on busy servers!</li>
  <li><strong>Log serialization &amp; disk I/O cost (<code>log_min_duration = 0</code>):</strong> Printing a multi-line execution plan for every 0.1 ms query turns your log pipeline into a firehose that saturates disk I/O and fills a small VPS disk in minutes.</li>
</ul>

<p>Demo 2 (<code>chay/perf-8-2-tim-cham/02-auto-explain-nguong-va-chi-phi.mjs</code>) captures a real <code>auto_explain</code> plan with <code>BUFFERS</code> on LabFlow&#39;s <code>room_bookings</code> table (Part 1), then indexes the table and benchmarks <strong>five real <code>auto_explain</code> configurations</strong> under identical <code>pgbench</code> load (<code>-c 6 -j 2 -T 2</code>, closed model) writing to PostgreSQL&#39;s real log file via <code>logging_collector=on</code> (Part 2):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-8-2-tim-cham/02-auto-explain-nguong-va-chi-phi.mjs (core excerpt)</span>
<span class="tok-comment">// Requires cong-cu/pg-tam.mjs from Lesson 0.3 (perf-0-3-cai-lab)</span>
pg = await batPgTam(PG_PORT, {
  giu: true,
  conf: [
    &#39;shared_preload_libraries=pg_stat_statements,auto_explain&#39;,
    &#39;logging_collector=on&#39;,
    &#39;log_directory=pg_log&#39;,
    &#39;log_filename=postgresql.log&#39;,
    &#39;log_line_prefix=%m [%p] &#39;,
    &#39;max_parallel_workers_per_gather=0&#39;,
  ],
});

<span class="tok-comment">// Part 1: Capture real plan when duration &gt;= 5ms (with BUFFERS, timing OFF)</span>
<span class="tok-comment">// ALTER SYSTEM SET auto_explain.log_min_duration = &#39;5ms&#39;</span>
<span class="tok-comment">// ALTER SYSTEM SET auto_explain.log_analyze = on; log_buffers = on; log_timing = off;</span>

<span class="tok-comment">// Part 2: Benchmark 5 live configs via ALTER SYSTEM + pg_reload_conf():</span>
<span class="tok-comment">// 1. OFF (min=-1) | 2. PLAN-ONLY (min=50ms, an=off) | 3. PROD-SAFE (min=50ms, sr=0.1, timing=off)</span>
<span class="tok-comment">// 4. TRAP (min=0, timing=off) | 5. WORST (min=0, timing=on)</span></code></pre>

<p>Run Demo 2 on your machine (takes ~16 seconds):</p>
<pre><code class="language-bash">node chay/perf-8-2-tim-cham/02-auto-explain-nguong-va-chi-phi.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, PostgreSQL 14.19, one run — numbers on your machine will differ):</p>

<div class="out">=== DEMO 2: AUTO_EXPLAIN.LOG_MIN_DURATION — BAT PLAN &amp; DO CHI PHI DUOI TAI ===
Env: darwin arm64 | Node v26.8.1 | PG 127.0.0.1:19745
PostgreSQL: 14.19 (Homebrew) | shared_preload_libraries = pg_stat_statements,auto_explain

--- PHAN 1: KE HOACH THUC TE DO AUTO_EXPLAIN GHI VAO LOG (log_min_duration=5ms) ---
LOG:  duration: 12.903 ms  plan:
	Query Text: SELECT id, room_id, slot_date FROM room_bookings WHERE student_id = &#39;SE172345&#39; AND status = &#39;CONFIRMED&#39; ORDER BY slot_date DESC LIMIT 5;
	Limit  (cost=4254.37..4254.38 rows=5 width=16) (actual rows=5 loops=1)
	  Buffers: shared hit=2157
	  -&gt;  Sort  (cost=4254.37..4254.42 rows=22 width=16) (actual rows=5 loops=1)
	        Sort Key: slot_date DESC
	        Sort Method: top-N heapsort  Memory: 25kB
	        Buffers: shared hit=2157
	        -&gt;  Seq Scan on room_bookings  (cost=0.00..4254.00 rows=22 width=16) (actual rows=28 loops=1)
	              Filter: ((student_id = &#39;SE172345&#39;::text) AND (status = &#39;CONFIRMED&#39;::text))
	              Rows Removed by Filter: 139972
	              Buffers: shared hit=2154

--- PHAN 2: DO CHI PHI AUTO_EXPLAIN DUOI TAI (pgbench c=6, j=2, T=2s) ---
Cau hinh auto_explain           |      TPS | Avg Lat | Log sinh (2s) | So voi OFF
--------------------------------+----------+---------+---------------+-----------
1. OFF (min=-1)                 |  50295.0 |  0.12ms |        0.0 KB |     100.0%
2. PLAN-ONLY (min=50ms, an=off) |  52678.3 |  0.11ms |        0.0 KB |     104.7%
3. PROD-SAFE (min=50ms, sr=0.1) |  52950.5 |  0.11ms |        0.0 KB |     105.3%
4. TRAP (min=0, timing=off)     |  11652.3 |  0.52ms |      12.82 MB |      23.2%
5. WORST (min=0, timing=on)     |   3982.3 |  1.51ms |       4.65 MB |       7.9%</div>

<p>Stare at Part 2 — those five lines are worth memorizing for every production PostgreSQL server you will ever operate:</p>
<ol>
  <li><strong>Rows 1&ndash;3 (<code>OFF</code>, <code>PLAN-ONLY</code>, <code>PROD-SAFE</code>) stay in the same ballpark (~50&ndash;53k TPS, <code>0.0 KB</code> log noise):</strong> With a sensible threshold (<code>50ms</code> in this lab; <code>200&ndash;500ms</code> on a typical web API), <code>log_timing = off</code>, and <code>sample_rate = 0.1</code> (instrumenting 10% of queries), <code>auto_explain</code> imposes virtually zero measurable drag on fast OLTP queries while still catching real plans with <code>actual rows</code> and <code>Buffers</code> whenever a query goes slow! (The <code>+4.7%&ndash;5.3%</code> above <code>OFF</code> is normal run-to-run CPU/cache variance.)</li>
  <li><strong>Row 4 (<code>TRAP: min=0, timing=off</code>) collapses TPS by 76.8% (<code>50,295 &rarr; 11,652 TPS</code>) and sprays <code>12.82 MB</code> of logs in 2 seconds:</strong> At <code>6.4 MB/second</code>, that single misconfiguration writes <strong>~23 GB per hour</strong> — enough to fill an entire VPS disk and crash PostgreSQL with <code>no space left on device</code>!</li>
  <li><strong>Row 5 (<code>WORST: min=0, timing=on</code>) obliterates throughput by 92.1% (<code>50,295 &rarr; 3,982 TPS</code>, 12.6&times; slower!):</strong> Average latency explodes <code>12.6&times;</code> (<code>0.12 &rarr; 1.51 ms</code>). Notice a fascinating detail: Row 5 wrote <em>less</em> log (<code>4.65 MB</code>) than Row 4 (<code>12.82 MB</code>) <em>only because</em> per-node clock timing choked PostgreSQL so badly that it could execute almost 3&times; fewer queries in 2 seconds!</li>
</ol>

<div class="note-ct"><strong>Real cuongthai.com connection:</strong> On 18/08/2026, a cuongthai.com deploy failed mid-way with <code>no space left on device</code> when the single VPS disk dropped to 1.8 GB (on the same disk holding PostgreSQL). Leaving <code>auto_explain.log_min_duration = 0</code> or <code>log_min_duration_statement = 0</code> enabled on a small VPS can burn through 1.8 GB of free space in <strong>under five minutes</strong> — turning a debugging tool into a self-inflicted outage!</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Setting <code>auto_explain.log_analyze = on</code> without explicitly setting <code>auto_explain.log_timing = off</code>.</strong> In PostgreSQL, <code>auto_explain.log_timing</code> defaults to <strong><code>on</code></strong> whenever <code>log_analyze = on</code>! Many engineers turn on <code>log_analyze</code> and forget <code>log_timing</code>, silently triggering per-node OS clock calls on every sampled query. Always pair <code>log_analyze = on</code> with <code>log_buffers = on</code>, <code>log_timing = off</code>, and <code>sample_rate = 0.05</code>&ndash;<code>0.2</code> (or keep <code>log_analyze = off</code> for near-zero-cost planner trees).</p></div>

<h3>5. ORM query logging under load: Prisma (Node.js) and Hibernate (Spring Boot)</h3>
<p>PostgreSQL&#39;s <code>pg_stat_statements</code> and <code>auto_explain</code> tell you <em>which SQL</em> is slow, yet on a real backend with 80 routes and shared service helpers, you still face a crucial question: <strong>&quot;Which HTTP endpoint and which line of TypeScript or Java generated this SQL?&quot;</strong> That is where ORM slow-query logging and SQL comment tagging bridge the gap — <em>if</em> you configure them for load testing instead of local console spam.</p>

<table>
<thead>
<tr><th>Stack</th><th>What Beginners Turn On (BAD Under Load)</th><th>What to Use Under Load / Staging / Prod</th><th>What It Reveals</th></tr>
</thead>
<tbody>
<tr>
  <td><strong>Node.js + Prisma</strong><br>(<a href="/courses/prisma-orm">Prisma ORM</a>)</td>
  <td><code>log: [&#39;query&#39;]</code> printing every SQL to stdout synchronously</td>
  <td><code>log: [{ emit: &#39;event&#39;, level: &#39;query&#39; }]</code> + <code>prisma.$on(&#39;query&#39;)</code> filtering <code>e.duration &gt;= thresholdMs</code> (structured JSON, <strong>never</strong> logging <code>e.params</code> in prod) + SQL comment tag</td>
  <td>Query text, <code>e.duration</code> (client-side total), correlation with current route/request ID via <code>AsyncLocalStorage</code></td>
</tr>
<tr>
  <td><strong>Java + Spring Boot / Hibernate</strong><br>(<a href="/courses/spring-boot">Spring Boot</a>)</td>
  <td><code>spring.jpa.show-sql=true</code> (prints straight to synchronous <code>System.out</code> with a per-line lock, bypassing Logback log-level filtering and <code>AsyncAppender</code> — similar to the synchronous log-lock bottleneck studied in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-7-5-spring-sua">Lesson 7.5</a>!)</td>
  <td><code>spring.jpa.properties.hibernate.session.events.log.LOG_QUERIES_SLOWER_THAN_MS=50</code> (Hibernate built-in slow log via SLF4J) + <code>hibernate.use_sql_comments=true</code> (or <code>datasource-proxy</code> / Micrometer JDBC spans)</td>
  <td>Only slow statements routed through async Logback/SLF4J + comment tags showing JPQL/entity origin</td>
</tr>
</tbody>
</table>

<p>Below are the exact production-safe snippets for both stacks (<em>illustrative config — not executed directly here because Prisma/Spring Boot JARs are not installed in this lab environment; the exact same threshold filter, pool-wait breakdown, and SQL comment tagging run live against PostgreSQL 14 in Demo 3 below</em>):</p>

<pre><code class="language-typescript"><span class="tok-comment">// Prisma (Node.js / Express — e.g., cuongthai.com &amp; LabFlow)</span>
<span class="tok-comment">// Illustrative config — requires @prisma/client; equivalent logger runs live in Demo 3 below</span>
import { PrismaClient } from &#39;@prisma/client&#39;;
import { AsyncLocalStorage } from &#39;node:async_hooks&#39;;

export const reqCtx = new AsyncLocalStorage&lt;{ rid: string; route: string }&gt;();
const SLOW_QUERY_MS = Number(process.env.SLOW_QUERY_MS ?? 50);

export const prisma = new PrismaClient({
  log: [{ emit: &#39;event&#39;, level: &#39;query&#39; }],
});

<span class="tok-comment">// Log ONLY queries exceeding threshold; omit e.params on production to avoid leaking PII!</span>
prisma.$on(&#39;query&#39;, (e) =&gt; {
  if (e.duration &lt; SLOW_QUERY_MS) return;
  const ctx = reqCtx.getStore();
  console.warn(JSON.stringify({
    event: &#39;prisma_slow_query&#39;,
    rid: ctx?.rid ?? &#39;bg&#39;,
    route: ctx?.route ?? &#39;unknown&#39;,
    durationMs: e.duration,
    sql: e.query.slice(0, 200),
  }));
});
<span class="tok-comment">// Note on SQL comment tags: Prisma has no built-in flag like Hibernate&#39;s use_sql_comments.</span>
<span class="tok-comment">// In practice, use Prisma Client Extensions ($extends with query.$allOperations) or</span>
<span class="tok-comment">// middleware/sqlcommenter to attach /* route=... rid=... */ before SQL leaves the app.</span></code></pre>

<p><strong>How Prisma injects SQL comment tags:</strong> Unlike Hibernate&#39;s built-in <code>hibernate.use_sql_comments: true</code> flag, Prisma does not expose a single boolean toggle to prepend comments to every generated query. In practice, teams use <strong>Prisma Client Extensions</strong> (<code>$extends</code> with <code>query.$allOperations</code>) or a <code>middleware</code> / <code>sqlcommenter</code> layer to read <code>reqCtx</code> and attach <code>/* route=... rid=... */</code> before the statement leaves the app (Demo 3 below implements this exact tagging pattern live against PostgreSQL 14).</p>

<pre><code class="language-yaml"><span class="tok-comment"># Spring Boot / Hibernate (application-staging.yml — e.g., LabFlow Java service)</span>
<span class="tok-comment"># Illustrative config — requires Spring Boot / Hibernate; equivalent threshold logger runs live in Demo 3</span>
spring:
  jpa:
    show-sql: false              <span class="tok-comment"># NEVER true under load (synchronous System.out!)</span>
    open-in-view: false          <span class="tok-comment"># Avoid holding DB connections across view rendering (Lesson 7.5)</span>
    properties:
      hibernate:
        use_sql_comments: true   <span class="tok-comment"># Adds /* JPQL/Criteria hint */ into SQL visible in PG logs</span>
        session:
          events:
            log:
              LOG_QUERIES_SLOWER_THAN_MS: 50
logging:
  level:
    org.hibernate.SQL_SLOW: INFO <span class="tok-comment"># Dedicated logger for slow queries ONLY (async appender)</span></code></pre>

<p><strong>Crucial nuance between ORM time and PostgreSQL time:</strong> When Prisma reports <code>e.duration = 15.3 ms</code> (or your ORM wrapper times a call), that clock starts on the <strong>application side</strong> — it includes waiting for a free connection in the pool (<code>poolWait</code>), TCP network round-trip, and PostgreSQL execution (<code>dbExec</code>). PostgreSQL&#39;s <code>pg_stat_statements.mean_exec_time</code> measures <em>only</em> execution inside the database engine! Comparing the two reveals an insight neither side can see alone — let&#39;s prove it live in Demo 3.</p>

<h3>6. End-to-end triage: wiring HTTP load &rarr; ORM slow log &rarr; pg_stat_statements (Demo 3)</h3>
<p>Demo 3 (<code>chay/perf-8-2-tim-cham/03-api-orm-log-noi-voi-pg-stat.mjs</code>) builds a complete mini LabFlow HTTP API on <code>node:http</code> talking to real PostgreSQL 14 through a fixed <code>POOL_SIZE = 4</code> connection pool, with three routes (<code>/api/rooms/:id</code> fast PK lookup, <code>/api/bookings/my</code> missing index, <code>/api/audit/summary</code> rare scan), an ORM slow-query logger (<code>&gt;= 12 ms</code>) that measures <code>poolWait</code> and <code>dbExec</code> separately and prepends <code>/* route=... rid=... */</code> to every SQL query, and a <strong>closed workload model</strong> HTTP load generator (12 concurrent clients for 2.5 seconds) before and after adding a single composite index (with <code>pg_stat_statements_reset()</code> between phases):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-8-2-tim-cham/03-api-orm-log-noi-voi-pg-stat.mjs (core ORM hook excerpt)</span>
<span class="tok-comment">// Requires cong-cu/pg-tam.mjs from Lesson 0.3 (perf-0-3-cai-lab)</span>
async function ormQuery(route, rid, rawSql) {
  const t0 = performance.now();
  const conn = await pool.acquire();
  const poolWaitMs = performance.now() - t0; <span class="tok-comment">// Time queued waiting for a pool slot</span>
  const t1 = performance.now();
  <span class="tok-comment">// Prepend SQL comment carrying route + request id (sqlcommenter pattern)</span>
  const taggedSql = &#96;/* route=&#36;{route} rid=&#36;{rid} */ &#36;{rawSql}&#96;;
  let rows;
  try { rows = await conn.query(taggedSql); } finally { pool.release(conn); }
  const dbExecMs = performance.now() - t1;   <span class="tok-comment">// Network + PostgreSQL execution time</span>
  const totalOrmMs = poolWaitMs + dbExecMs;
  if (totalOrmMs &gt;= SLOW_ORM_THRESHOLD_MS) {
    <span class="tok-comment">// Emit structured [ORM-SLOW] line with rid, route, poolWait and dbExec</span>
  }
  return rows;
}</code></pre>

<p>Run Demo 3 on your machine (takes ~7 seconds):</p>
<pre><code class="language-bash">node chay/perf-8-2-tim-cham/03-api-orm-log-noi-voi-pg-stat.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, PostgreSQL 14.19, one run — numbers on your machine will differ):</p>

<div class="out">=== DEMO 3: NOI HTTP LOAD TEST -&gt; ORM SLOW-QUERY LOG -&gt; PG_STAT_STATEMENTS ===
Env: darwin arm64 | Node v26.8.1 | PG :19746 | HTTP :19747
PostgreSQL: 14.19 (Homebrew) | Pool size = 4 | ORM slow log &gt;= 12ms

--- PHA A: TRUOC TOI UU (closed model: 12 HTTP client dong thoi, 2.5s) ---
HTTP overall : RPS = 1210.1 | p50 = 8.2ms | p95 = 15.5ms | p99 = 19.0ms (n=3038)
HTTP p95/route: /api/rooms = 8.6ms | /api/bookings/my = 15.6ms | /api/audit = 22.6ms
ORM slow-log (&gt;=12ms): 815 su kien. Mau 3 dong dau:
  [ORM-SLOW] rid=r0332 route=/api/bookings/my total=15.3ms (poolWait=7.7ms, dbExec=7.6ms) sql=&quot;SELECT id, room_id, slot_date FROM room_bookings WHERE stu...&quot;
  [ORM-SLOW] rid=r0336 route=/api/bookings/my total=14.7ms (poolWait=7.1ms, dbExec=7.6ms) sql=&quot;SELECT id, room_id, slot_date FROM room_bookings WHERE stu...&quot;
  [ORM-SLOW] rid=r0337 route=/api/bookings/my total=14.8ms (poolWait=7.2ms, dbExec=7.6ms) sql=&quot;SELECT id, room_id, slot_date FROM room_bookings WHERE stu...&quot;

So sanh goc nhin ORM (App) vs pg_stat_statements (DB) o Pha A:
  /api/rooms/:id     | n=1823 | ORM avg poolWait=  7.15ms | dbExec=  0.21ms | total=  7.36ms
  /api/bookings/my   | n=1155 | ORM avg poolWait=  4.73ms | dbExec=  7.56ms | total= 12.30ms
  /api/audit/summary | n=  60 | ORM avg poolWait=  4.51ms | dbExec= 14.56ms | total= 19.07ms
DB pg_stat_statements (top theo total_exec_time):
  calls=1155 | total= 8470.0ms ( 90.7%) | mean=  7.33ms | /* route=/api/bookings/my rid=r0322 */ SELECT id, room_id, slot_date
  calls=  60 | total=  860.2ms (  9.2%) | mean= 14.34ms | /* route=/api/audit/summary rid=r0371 */ SELECT count(*) FROM checki
  calls=1823 | total=    7.4ms (  0.1%) | mean=  0.00ms | /* route=/api/rooms/:id rid=r0325 */ SELECT id, room_code, capacity

--- PHA B: SAU KHI THEM INDEX CHO /api/bookings/my (da reset stats) ---
HTTP overall : RPS = 8928.0 | p50 = 1.0ms | p95 = 1.6ms | p99 = 15.3ms (n=22426)
HTTP p95/route: /api/rooms = 1.4ms | /api/bookings/my = 1.4ms | /api/audit = 16.3ms
ORM slow-log (&gt;=12ms): 450 su kien (giam tu 815).
DB pg_stat_statements (top theo total_exec_time):
  calls= 448 | total= 6452.9ms ( 98.3%) | mean= 14.40ms | /* route=/api/audit/summary rid=r3409 */ SELECT count(*) FROM checki
  calls=8523 | total=   57.5ms (  0.9%) | mean=  0.01ms | /* route=/api/bookings/my rid=r3360 */ SELECT id, room_id, slot_date
  calls=13455 | total=   51.3ms (  0.8%) | mean=  0.00ms | /* route=/api/rooms/:id rid=r3362 */ SELECT id, room_code, capacity

=&gt; Tong ket: HTTP RPS tang 7.4x (1210.1 -&gt; 8928.0), p95 giam 9.7x (15.5ms -&gt; 1.6ms).
=&gt; Ke ca route nhanh /api/rooms cung giam p95 tu 8.6ms xuong 1.4ms vi het phai cho pool sau /api/bookings/my!</div>

<p>Read those numbers like a detective — four production realities jump off the screen:</p>
<ol>
  <li><strong>Why comparing ORM time against <code>pg_stat_statements</code> exposes pool starvation immediately:</strong> Look at the innocent <code>/api/rooms/:id</code> route in Phase A. PostgreSQL says its SQL takes <strong><code>0.00 ms</code></strong> (<code>0.1%</code> of DB time), yet the ORM sees <strong><code>7.36 ms</code></strong> average (and HTTP <code>p95 = 8.6 ms</code>)! The breakdown tells the whole story: <code>poolWait = 7.15 ms</code> vs <code>dbExec = 0.21 ms</code> — 97% of <code>/api/rooms/:id</code>&#39;s latency was spent sitting in line waiting for one of the 4 pool connections occupied by <code>/api/bookings/my</code> (which hogged <code>90.7%</code> of DB time)!</li>
  <li><strong>Fixing ONE query rescues unrelated routes:</strong> Adding one composite index on <code>room_bookings</code> lifted overall HTTP throughput <strong>7.4&times;</strong> (<code>1,210.1 &rarr; 8,928.0 RPS</code>), slashed overall <code>p95</code> <strong>9.7&times;</strong> (<code>15.5 &rarr; 1.6 ms</code>), and dropped the completely untouched <code>/api/rooms/:id</code> route&#39;s <code>p95</code> from <strong><code>8.6 ms</code> to <code>1.4 ms</code></strong> (6.1&times; faster)!</li>
  <li><strong>Watch how SQL comments behave inside <code>pg_stat_statements</code>:</strong> Notice that all <code>1,155</code> calls to <code>/api/bookings/my</code> carried <em>different</em> request IDs (<code>rid=r0322</code>, <code>r0332</code>, <code>r0336</code>...), yet PostgreSQL grouped all <code>1,155</code> calls into <strong>ONE single row</strong> in <code>pg_stat_statements</code> because its query parser ignores SQL comments when computing <code>queryid</code>! That is great news (comments do not explode <code>pg_stat_statements.max</code>), with one caveat: the <code>rid=r0322</code> shown in <code>pg_stat_statements.query</code> is merely the <em>first</em> request that created that entry — to trace a <em>specific</em> slow request, grep that <code>rid</code> in your ORM slow log or PostgreSQL&#39;s slow log / <code>auto_explain</code>!</li>
  <li><strong>The bottleneck shifts in Phase B:</strong> Once <code>/api/bookings/my</code> drops from <code>90.7%</code> to <code>0.9%</code>, overall throughput multiplies 7.4&times;, which means <code>/api/audit/summary</code> (still 2% of requests) now runs <code>448</code> times instead of <code>60</code> and becomes the new <code>#1</code> at <strong><code>98.3%</code></strong> of DB time (<code>p99 = 15.3 ms</code>)! Your next sprint now has a crystal-clear #2 target — and notice this lesson&#39;s single-SQL bottleneck sets up <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-3-n-cong-1">Lesson 8.3 (N+1 queries in Prisma &amp; JPA)</a> where even fast <code>0.1 ms</code> queries kill throughput when called 101 times per request!</li>
</ol>

<p>Here is the exact <strong>4-step triage workflow</strong> combining all four signals:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1 · Spot Route</span><span class="lz-t">Check HTTP <code>p95/p99</code></span><span class="lz-d">Identify which endpoint breaches SLO and verify Node/JVM CPU is calm (so the wait is DB I/O).</span></div>
<div class="lz-step"><span class="lz-k">Step 2 · Rank DB</span><span class="lz-t">Query <code>pg_stat_statements</code></span><span class="lz-d">Use reset (staging) or Snapshot-Delta (prod) ranked by <code>total_exec_time</code> + 8 KB blocks to find the #1 SQL shape.</span></div>
<div class="lz-step"><span class="lz-k">Step 3 · Separate Wait</span><span class="lz-t">Compare ORM vs DB</span><span class="lz-d">If ORM duration &gg; DB <code>mean_exec_time</code>, suspect pool queueing (check who hogs the pool) or network RTT — not just that SQL!</span></div>
<div class="lz-step"><span class="lz-k">Step 4 · Capture Plan</span><span class="lz-t"><code>auto_explain</code> / <code>EXPLAIN</code></span><span class="lz-d">Read <code>auto_explain</code> (safe threshold + <code>log_timing=off</code>) or run <code>EXPLAIN (ANALYZE, BUFFERS)</code>, fix ONE item, reset/diff, re-measure.</span></div>
</div>

<h3>7. What if…? Attacker angle and real incidents</h3>
<p>Think through four high-stakes &quot;what if…?&quot; scenarios before touching logging on a real server:</p>
<ul>
  <li><strong>What if you turn on <code>auto_explain.log_min_duration = 0</code> or <code>spring.jpa.show-sql = true</code> on production during a traffic spike?</strong> As Demo 2 measured, <code>min=0, timing=on</code> drops database TPS by <strong>92.1%</strong> and dumps megabytes per second to disk. On a single VPS like <code>cuongthai.com</code> (where PostgreSQL shares the same disk that hit 1.8 GB free on 18/08/2026), your own logging finishes killing the database via disk exhaustion.</li>
  <li><strong>What if another benchmark or background cron overlaps your staging load test?</strong> Just as <code>cuongthai.com</code> once nearly misdiagnosed an LLM error (<code>Upstream stream ended without a terminal response event</code>) before discovering an overlapping measurement run, an overlapping cron job on staging injects noise into <code>pg_stat_statements</code> and ruins your before/after comparison. Always announce your staging test window and check <code>pg_stat_activity</code> first.</li>
  <li><strong>Attacker angle 1 — Log-amplification &amp; disk-exhaustion DoS:</strong> Suppose an attacker discovers a search or filter endpoint that triggers an unindexed query crossing your <code>log_min_duration_statement</code> / <code>auto_explain</code> threshold (say 50 ms) and fires repeated requests. Not only does each request burn PostgreSQL CPU (which you will study in depth in <a href="/courses/ddos-protection">/courses/ddos-protection</a>), it also forces PostgreSQL to write multi-kilobyte execution plans to disk on every request — filling <code>/var/log</code> or the data volume! <strong>Defense:</strong> Set <code>auto_explain.sample_rate</code> (e.g., <code>0.05</code>&ndash;<code>0.1</code>), cap log rotation (<code>log_rotation_size</code>, <code>log_truncate_on_rotation = on</code>), put logs on a separate partition/volume when possible, enforce <code>statement_timeout</code>, and rate-limit search endpoints.</li>
  <li><strong>Attacker angle 2 — PII and credential leakage in slow query &amp; ORM logs:</strong> Enabling <code>log_min_duration_statement</code>, <code>auto_explain</code>, or printing Prisma&#39;s <code>e.params</code> / Hibernate&#39;s bind parameters dumps raw user emails, phone numbers, reset tokens, or session lookup keys straight into plain-text logs shipped to third-party log aggregators. <strong>Defense:</strong> On PostgreSQL, set <code>log_parameter_max_length = 0</code> (or a tiny byte cap) when shipping logs externally; in Prisma, <strong>never</strong> log <code>e.params</code> in production; in Hibernate, never enable <code>org.hibernate.orm.jdbc.bind=TRACE</code> in production.</li>
  <li><strong>Real incidents that reinforce calm, disciplined DB diagnostics:</strong>
    <ul>
      <li><strong>GitLab.com (31/01/2017):</strong> Heavy spam traffic caused database replication lag; during frantic troubleshooting under pressure, an engineer accidentally deleted the data directory on the <em>primary</em> instead of the secondary, and broken backups forced recovery from a staging LVM snapshot — losing roughly six hours of production data (<a href="https://about.gitlab.com/blog/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">GitLab Postmortem</a>). Lesson: have your read-only diagnostic queries (<code>pg_stat_statements</code>, <code>pg_stat_activity</code>, safe <code>auto_explain</code>) prepared and tested <em>before</em> an incident so nobody improvises dangerous commands under stress.</li>
      <li><strong>Cloudflare (18/11/2025):</strong> A ClickHouse database permission change at 11:05 UTC caused a query generating Bot Management&#39;s feature file to emit duplicate rows, doubling the file beyond the 200-feature preallocation limit in the FL2 Rust proxy (triggering an unhandled <code>unwrap()</code> panic and global 5xx errors from 11:20 UTC until core traffic recovered around 14:30 UTC; <a href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">Cloudflare Postmortem</a>). Lesson: monitor not only query <em>duration</em> in <code>pg_stat_statements</code>, but also <code>rows</code> per call (<code>rows / calls</code>) — a sudden 2&times; jump in rows returned per query is an early warning before downstream memory or proxy limits snap!</li>
    </ul>
  </li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Debugging a slow-query outage with destructive commands or unguarded <code>e.params</code> logging.</strong> Never run ad-hoc <code>EXPLAIN ANALYZE</code> on an <code>UPDATE</code>/<code>DELETE</code> without <code>BEGIN; ... ROLLBACK;</code>, never call <code>pg_stat_statements_reset()</code> on shared production without team consent, and never leave debug-level ORM parameter logging or <code>log_min_duration = 0</code> enabled after a ticket closes. Every temporary threshold change must have a ticket owner and a rollback step.</p></div>

<h3>8. How teams do this at work</h3>
<p>At a software company (from outsourcing teams to product startups running microservices), slow-query hunting is never a chaotic SSH session into production. It follows a clear four-stage discipline:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Approved Staging Runbook &amp; SLO Gate</div><div class="lz-nsub">Write a short load-test plan (target routes, realistic staging data volume, pass/fail thresholds from SLO such as <code>p95 &lt; 100 ms</code>, error rate <code>&lt; 0.5%</code>), get Tech Lead sign-off, and post the test window in Slack/Teams so nobody overlaps jobs.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Baseline Capture (Reset or Snapshot-Delta)</div><div class="lz-nsub">Warm up staging, run <code>SELECT pg_stat_statements_reset();</code> (or take a <code>T1</code> snapshot on shared DBs), run k6, and archive Top 10 SQL by <code>total_exec_time</code> + <code>shared_blks_hit + read</code> alongside ORM slow logs and <code>auto_explain</code> (<code>log_timing=off</code>, <code>sample_rate=0.1</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">One Change, Re-measure, Before/After Report</div><div class="lz-nsub">Fix ONE top culprit (e.g., composite index deployed via <code>CREATE INDEX CONCURRENTLY</code> on production), reset/diff stats, re-run the exact same k6 scenario, and attach a crisp before/after table (HTTP RPS, <code>p95</code>, DB <code>total_exec_time</code>, blocks/call) to your PR.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">CI Smoke Guard &amp; Release Regression Watch</div><div class="lz-nsub">Keep a lightweight smoke perf test in CI, track <code>pg_stat_statements</code> deltas across releases via Prometheus/Grafana dashboards, and never ship <code>show-sql=true</code>, <code>e.params</code> logging, or <code>log_min_duration=0</code> into production configs.</div></div></div>
</div>

<h3>9. What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] &quot;You enabled PostgreSQL&#39;s slow query log at <code>200 ms</code> and saw only one rare admin report taking <code>1.2 s</code>. Does that mean the rest of the database is healthy?&quot;</strong>
    <ul>
      <li><em>Sample answer:</em> Not at all. The slow query log only records individual executions slower than the threshold; it is completely blind to &quot;death by a thousand cuts&quot; — a query taking <code>15 ms</code> that runs 1,000 times per second consumes 15 full CPU-seconds every second while leaving zero lines in a <code>200 ms</code> slow log (just like Demo 1 where <code>Q_HOT</code> had 0 slow-log lines yet ate 99.1% of DB time). I would immediately check <code>pg_stat_statements</code> sorted by <code>total_exec_time DESC</code> and total buffer blocks touched.</li>
      <li><em>Follow-up &quot;Why?&quot;:</em> &quot;Why not just set <code>log_min_duration_statement = 0</code> so the slow log catches those <code>15 ms</code> queries too?&quot; &rarr; Logging every single statement forces lock contention on the log pipe and massive disk writes, severely hurting TPS and risking disk exhaustion on production; use <code>pg_stat_statements</code> for aggregates and sampling (<code>log_min_duration_sample</code> / <code>log_statement_sample_rate</code>) if you ever need sub-threshold examples.</li>
      <li><em>Common mistake:</em> Saying &quot;Yes, if the slow log is quiet, the database is fine&quot; or suggesting setting threshold to <code>0</code> permanently.</li>
    </ul>
  </li>
  <li><strong>[Junior · 1&ndash;2 years] &quot;During a staging load test, you added an index and re-ran k6. Client <code>p95</code> dropped from 150 ms to 12 ms, yet <code>pg_stat_statements</code> still shows the exact same query at #1 with 92% of total time. What happened?&quot;</strong>
    <ul>
      <li><em>Sample answer:</em> <code>pg_stat_statements</code> is a cumulative counter since server start or the last reset — we forgot to isolate the measurement window! The old slow run&#39;s <code>total_exec_time</code> and <code>max_exec_time</code> are still sitting in the counters, swamping the tiny new totals from the indexed run (exactly like Demo 1 Phase 2A). On an isolated staging DB I would call <code>SELECT pg_stat_statements_reset();</code> after warm-up and before each test run; on a shared staging/production DB I would take a <code>T1</code> snapshot before the test and compute <code>T2 &minus; T1</code> (Snapshot-Delta) without wiping global counters.</li>
      <li><em>Follow-up &quot;Why?&quot;:</em> &quot;What is one metric that Snapshot-Delta (<code>T2 &minus; T1</code>) cannot cleanly compute?&quot; &rarr; <code>max_exec_time</code> (and <code>min_exec_time</code>), because they are high-water marks rather than additive counters; you get accurate <code>dCalls</code>, <code>dTotal</code>, <code>dMean</code>, and <code>dBlks</code>, while fresh <code>max</code> requires a reset or reading time-bucketed logs/APM traces.</li>
      <li><em>Common mistake:</em> Assuming the index was not used without checking <code>EXPLAIN</code> or realizing <code>pg_stat_statements</code> is cumulative.</li>
    </ul>
  </li>
  <li><strong>[Mid-level] &quot;We want to enable <code>auto_explain</code> in production to capture real execution plans for slow queries. What exact parameters would you set, and what traps do you avoid?&quot;</strong>
    <ul>
      <li><em>Sample answer:</em> First, load <code>auto_explain</code> in <code>shared_preload_libraries</code> during a planned maintenance window (it needs a restart; list modules unquoted or individually quoted, never as one comma-containing string). Set a sensible <code>auto_explain.log_min_duration</code> (e.g., <code>200ms</code>&ndash;<code>500ms</code> for web OLTP, never <code>0</code>), enable <code>log_analyze = on</code> and <code>log_buffers = on</code>, and crucially set <strong><code>auto_explain.log_timing = off</code></strong> plus <strong><code>auto_explain.sample_rate = 0.05</code>&ndash;<code>0.1</code></strong> so per-node OS clock instrumentation does not crush fast-query throughput (Demo 2 showed <code>min=0, timing=on</code> slashed TPS by 92.1%). Also check <code>log_parameter_max_length</code> to protect PII and verify log rotation caps.</li>
      <li><em>Follow-up &quot;Why?&quot;:</em> &quot;Why does <code>log_analyze = on</code> still cost CPU on fast 0.2 ms queries that never exceed <code>log_min_duration = 500ms</code>?&quot; &rarr; Because PostgreSQL does not know how long a query will take until it finishes, so it has to attach instrumentation hooks at query start for every sampled query — that is why <code>sample_rate</code> and <code>log_timing = off</code> matter even with a high threshold.</li>
      <li><em>Common mistake:</em> Turning on <code>log_analyze = on</code> while forgetting that <code>log_timing</code> defaults to <code>on</code>, or setting <code>log_min_duration = 0</code>.</li>
    </ul>
  </li>
  <li><strong>[Senior / SRE · 3+ years] &quot;Prisma slow-query logs report <code>GET /api/rooms/:id</code> taking <code>120 ms</code> during peak load, yet PostgreSQL&#39;s <code>pg_stat_statements</code> shows that exact primary-key query averaging <code>0.1 ms</code>. How do you explain the 1,200&times; gap and find the root cause?&quot;</strong>
    <ul>
      <li><em>Sample answer:</em> Client/ORM timers measure wall-clock time from the application side (connection pool wait + serialization + network RTT + DB execution), whereas <code>pg_stat_statements</code> measures only execution inside PostgreSQL. When a 0.1 ms PK lookup shows 120 ms in the ORM, the query itself is almost certainly healthy — it is either <strong>waiting in line for a connection pool slot</strong> hogged by another slow/N+1 query (just like Demo 3 where <code>/api/rooms/:id</code> spent 7.15 ms waiting on the pool while <code>/api/bookings/my</code> held 90.7% of DB time), suffering event-loop starvation in Node.js (delaying the promise callback), or hitting network/proxy congestion. I would instrument pool-wait time separately, check <code>pg_stat_statements</code> by <code>total_exec_time</code> for the real pool hog, inspect <code>pg_stat_activity</code> for <code>wait_event</code>/<code>idle in transaction</code>, and tag SQL with <code>/* route=... rid=... */</code> comments so ORM logs and DB logs correlate directly.</li>
      <li><em>Follow-up &quot;Why?&quot;:</em> &quot;If we attach unique <code>/* rid=... */</code> comments to every SQL query, will that blow up <code>pg_stat_statements.max</code> (5,000 entries)?&quot; &rarr; No — PostgreSQL strips SQL comments when computing <code>queryid</code>, so all requests with different <code>rid</code> values still aggregate cleanly into one row in <code>pg_stat_statements</code> (keeping only the first seen comment text as sample; per-request tracing uses the slow log or <code>auto_explain</code>).</li>
      <li><em>Common mistake:</em> Blaming PostgreSQL for the PK lookup or blindly raising connection pool size instead of finding which other query is saturating the pool.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li><strong>Run all three demos locally on <code>127.0.0.1</code></strong> (requires <code>cong-cu/pg-tam.mjs</code> from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Lesson 0.3</a>):<br>
  <code>node chay/perf-8-2-tim-cham/01-total-vs-max-va-reset-stat.mjs</code><br>
  <code>node chay/perf-8-2-tim-cham/02-auto-explain-nguong-va-chi-phi.mjs</code><br>
  <code>node chay/perf-8-2-tim-cham/03-api-orm-log-noi-voi-pg-stat.mjs</code></li>
  <li><strong>Verify the <code>auto_explain.sample_rate</code> vs <code>log_timing</code> tradeoff (Demo 2):</strong> In <code>chay/perf-8-2-tim-cham/02-auto-explain-nguong-va-chi-phi.mjs</code>, temporarily add a 6th entry to <code>configs</code> with <code>log_min_duration = &#39;50ms&#39;</code>, <code>log_analyze = on</code>, <code>log_timing = on</code>, and <code>sample_rate = 1</code> (no sampling, timing ON, high threshold). Run it and observe how much TPS drops <em>even when 0 KB of logs are written</em>! Revert the file afterward.</li>
  <li><strong>Expose the #2 bottleneck after fixing #1 (Demo 3):</strong> Look at Phase B of <code>chay/perf-8-2-tim-cham/03-api-orm-log-noi-voi-pg-stat.mjs</code> where <code>/api/audit/summary</code> rose to <code>98.3%</code> of DB time. Check why <code>WHERE note LIKE &#39;%AUDIT-FLAG%&#39;</code> did a full scan, and note in <code>perf-log.md</code> (from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-4-lab">Lab 0</a>) why a standard B-tree index cannot accelerate leading-wildcard <code>%...%</code> (hint: trigram GIN <code>pg_trgm</code> or a dedicated boolean/enum flag column + partial index).</li>
  <li><strong>Record your Lesson 8.2 measurements in <code>perf-log.md</code>:</strong> Save your local machine&#39;s numbers from Demo 1 (TPS before/after + stale 2A vs Snapshot-Delta 2B), Demo 2 (5-config TPS &amp; MB table), and Demo 3 (<code>/api/rooms/:id</code> ORM <code>poolWait</code> vs DB <code>mean_exec_time</code>).</li>
</ol>
<p><strong>Done when:</strong> All three scripts exit with code <code>0</code> leaving no stray PostgreSQL processes, you observed the TPS drop of <code>log_timing = on</code> with zero log bytes written in Step 2, and <code>perf-log.md</code> contains your local before/after tables.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">total_exec_time</span><span class="v">Cumulative milliseconds PostgreSQL spent executing a normalized query shape across all calls (<code>calls &times; mean_exec_time</code>) — primary ranking metric under load.</span></div>
  <div class="kv"><span class="k">max_exec_time</span><span class="v">Single slowest execution time recorded since the last reset — useful for spotting tail spikes, dangerous if used alone to prioritize optimization.</span></div>
  <div class="kv"><span class="k">pg_stat_statements_reset()</span><span class="v">Function that clears <code>pg_stat_statements</code> counters; use before isolated staging runs, never casually on shared production databases.</span></div>
  <div class="kv"><span class="k">Snapshot-Delta (T2 &minus; T1)</span><span class="v">Capturing <code>pg_stat_statements</code> counters before and after a load window and subtracting by <code>(userid, dbid, toplevel, queryid)</code> on PG 14+ — safe isolation on shared/production DBs.</span></div>
  <div class="kv"><span class="k">auto_explain.log_min_duration</span><span class="v">Threshold (in ms) above which PostgreSQL automatically writes the actual execution plan of a slow statement to the server log; <code>-1</code> disables it.</span></div>
  <div class="kv"><span class="k">auto_explain.log_timing &amp; sample_rate</span><span class="v">Controls per-node clock measurement (turn <code>off</code> under load) and fraction of queries instrumented (e.g., <code>0.05</code>&ndash;<code>0.1</code>) to keep overhead negligible.</span></div>
  <div class="kv"><span class="k">SQL Comment Tagging (sqlcommenter)</span><span class="v">Prepending <code>/* route=... rid=... */</code> to ORM queries to trace SQL back to HTTP routes/requests while keeping <code>pg_stat_statements</code> grouping intact.</span></div>
  <div class="kv"><span class="k">Pool Wait vs DB Execution Time</span><span class="v">Time a request waits in the app&#39;s connection pool queue versus time PostgreSQL actually executes the SQL — revealed by comparing ORM logs against <code>pg_stat_statements</code>.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Under load, always rank <code>pg_stat_statements</code> by <strong><code>total_exec_time DESC</code></strong> (and total 8 KB blocks burned), never solely by <code>max_exec_time</code> or slow query log lines: in Demo 1, <code>Q_HOT</code> produced <strong>0 lines</strong> in a <code>25 ms</code> slow log yet consumed <strong>99.1%</strong> of DB time (<code>16,945.0 ms</code>, <code>4,057,050</code> blocks) while <code>Q_RARE</code> (<code>46.38 ms</code> max) was only <code>0.8%</code>.</li>
  <li>Always isolate statistics between load-test runs: forgetting <code>pg_stat_statements_reset()</code> in Demo 1 Phase 2A left <code>Q_HOT</code> falsely stuck at <code>#1</code> (<code>95.4%</code>) even after TPS surged <strong>42.6&times;</strong>; use <code>pg_stat_statements_reset()</code> on isolated staging, and <strong>Snapshot-Delta (<code>T2 &minus; T1</code>)</strong> on shared staging or production.</li>
  <li>Configure <code>auto_explain</code> defensively: a realistic threshold (<code>50ms</code> in lab / <code>200&ndash;500ms</code> in prod) + <code>log_buffers = on</code> + <strong><code>log_timing = off</code></strong> + <strong><code>sample_rate = 0.05&ndash;0.1</code></strong> kept throughput intact in Demo 2, whereas <code>min=0, timing=off</code> slashed TPS by <strong>76.8%</strong> (<code>12.82 MB / 2s</code>) and <code>min=0, timing=on</code> crushed TPS by <strong>92.1%</strong> (<code>12.6&times;</code> slower).</li>
  <li>In Prisma, filter slow queries via <code>$on(&#39;query&#39;)</code> (never log <code>e.params</code> on production); in Spring Boot / Hibernate, keep <code>spring.jpa.show-sql=false</code> and use <code>LOG_QUERIES_SLOWER_THAN_MS</code> + <code>hibernate.use_sql_comments=true</code>.</li>
  <li>Comparing ORM slow logs against <code>pg_stat_statements</code> exposes hidden pool starvation: in Demo 3, <code>/api/rooms/:id</code> took <code>0.00 ms</code> in PostgreSQL yet waited <code>7.15 ms</code> in the pool behind <code>/api/bookings/my</code>; fixing the single missing index raised HTTP RPS <strong>7.4&times;</strong>, cut overall <code>p95</code> <strong>9.7&times;</strong> (<code>15.5 &rarr; 1.6 ms</code>), and cut <code>/api/rooms</code> <code>p95</code> from <code>8.6 &rarr; 1.4 ms</code>.</li>
  <li>Protect production logs from both <strong>PII leaks</strong> (<code>log_parameter_max_length = 0</code>, omit ORM params) and <strong>disk-exhaustion DoS</strong> (sampling + log rotation + <code>statement_timeout</code>).</li>
</ul>

<a class="link-card" href="https://www.postgresql.org/docs/current/pgstatstatements.html" target="_blank" rel="noopener">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Docs — pg_stat_statements</span><span class="lc-sub">Official reference for total_exec_time, max_exec_time, shared_blks_hit/read, pg_stat_statements.max, and pg_stat_statements_reset().</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Official Documentation</span><span class="lc-sub">Authoritative manuals covering auto_explain (log_min_duration, log_timing, sample_rate), log_min_duration_statement, and log_parameter_max_length.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/pgbench.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Docs — pgbench</span><span class="lc-sub">How to build weighted multi-query SQL workloads (-f file@weight) to test slow-query tools safely on local or staging clusters.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Monitoring Distributed Systems</span><span class="lc-sub">How the Four Golden Signals tie latency, traffic, errors and saturation together across API and database layers.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">GitLab Blog — Postmortem of Database Outage (31/01/2017)</span><span class="lc-sub">Real database incident highlighting why pre-tested read-only diagnostics and verified backups matter when troubleshooting under pressure.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog — 18 November 2025 Outage Postmortem</span><span class="lc-sub">Why tracking rows returned per query alongside execution time catches unexpected query growth before downstream limits break.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 8 · Bài 8.2 · Cơ sở dữ liệu dưới tải</span>
<h2>Tìm truy vấn chậm dưới tải: xếp theo tổng thời gian, cô lập từng lần đo, cấu hình auto_explain an toàn và nối log ORM về PostgreSQL</h2>
<p class="lead">Ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-1-neu-da-hoc-pg">Bài 8.1</a>, bạn đã thấy sửa nhầm truy vấn dưới tải hầu như không nhúc nhích nổi thông lượng (<code>1,00&times;</code>), còn sửa đúng nút thắt giúp hệ thống bật vọt hàng chục lần. Bài này biến việc săn truy vấn chậm thành một quy trình thực chiến lặp lại được: chứng minh vì sao xếp <code>pg_stat_statements</code> theo <strong><code>total_exec_time</code> (tổng thời gian thực thi)</strong> thắng đứt việc chỉ săn lần chạy chậm nhất (<code>max_exec_time</code>) hay chỉ đọc slow query log (Demo 1); cho thấy quên gọi <code>pg_stat_statements_reset()</code> làm sai lệch hoàn toàn bảng số liệu trước/sau — cùng mẫu <strong>Snapshot-Delta (<code>T2 &minus; T1</code> — chụp ảnh lấy hiệu)</strong> an toàn trên CSDL dùng chung (Demo 1); đo thật cái giá lên TPS và dung lượng đĩa của 5 cấu hình <code>auto_explain.log_min_duration</code> nơi <code>min=0, timing=on</code> bóp mất <strong>92,1%</strong> thông lượng (Demo 2); và nối thông suốt tải HTTP &rarr; log truy vấn chậm của <strong>Prisma / Hibernate</strong> &rarr; <code>pg_stat_statements</code> để tách bạch <em>chờ pool</em> với <em>chạy trong CSDL</em> (Demo 3).</p>

<h3>1. Ba khoá cũ đã dạy gì — và khoá hiệu năng này đi sâu thêm ở đâu</h3>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-12-2-slow-query">Log từ A đến Z 12.2 — Truy vấn chậm (log_min_duration_statement, auto_explain, pg_stat_statements, pgBadger)</a>, <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-4-giam-sat">PostgreSQL 14.4 — Giám sát: trả lời câu &quot;sao nó chậm thế?&quot;</a> và <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-7-1-sql-that">Debug có phương pháp 7.1 — Nhìn thấy SQL thật (Prisma, Hibernate, pg_stat_statements)</a>: bạn đã biết cú pháp bật <code>log_min_duration_statement</code>, nạp <code>shared_preload_libraries</code>, tạo báo cáo <code>pgBadger</code>, soi phiên đang chạy bằng <code>pg_stat_activity</code> và in câu SQL thật từ ORM lúc gỡ lỗi cục bộ. Bài này <strong>không</strong> giảng lại những bước nhập môn đó — toàn bộ dung lượng tập trung vào cách bốn công cụ này hoạt động <em>khi đang chạy load test thật</em>, vì sao chúng &quot;nói khác nhau&quot; nếu đọc sai cách, và cách nối chúng thành bằng chứng trước/sau thuyết phục.</p></div>

<p><strong>Nếu bạn chưa học ba khoá trên?</strong> Chỉ cần nắm bốn ý ngắn là đọc thông mọi demo trong bài: (1) <strong>slow query log (log truy vấn chậm — <code>log_min_duration_statement</code>)</strong> ghi ra một dòng log mỗi khi có một câu SQL đơn lẻ chạy lâu hơn ngưỡng mili-giây bạn đặt; (2) <strong><code>auto_explain</code> (tự động ghi kế hoạch thực thi)</strong> là module có sẵn của PostgreSQL tự ghi luôn cây kế hoạch <code>EXPLAIN</code> vào log khi câu SQL vượt ngưỡng; (3) <strong><code>pg_stat_statements</code> (thống kê truy vấn tích luỹ)</strong> là phần mở rộng thay mọi giá trị cụ thể bằng tham số <code>$1</code>, <code>$2</code> rồi cộng dồn số lần gọi, tổng thời gian, thời gian trung bình/lớn nhất và số trang bộ đệm 8 KB theo từng mẫu truy vấn; và (4) <strong>ORM query log (log truy vấn phía ORM)</strong> giúp backend Node.js (Prisma) hoặc Java (Hibernate/Spring Boot) ghi lại chính xác endpoint HTTP và request nào đã phát ra câu SQL chậm.</p>

<p>Hãy hình dung lại <strong>quán phở giờ trưa</strong> vào đúng ngày mở đăng ký phòng lab. <strong>Slow query log</strong> giống chiếc chuông chỉ reo khi có MỘT bát mất quá 10 phút — nó báo ầm ĩ về một vị khách gọi nồi lẩu đặc biệt (<code>max_exec_time</code> — lần chậm nhất), nhưng im phăng phắc trong lúc 400 khách gọi phở tái phải chờ đầu bếp lục tìm hành lá mất 45 giây mỗi bát (<code>total_exec_time</code> — tổng thời gian). <strong><code>pg_stat_statements</code></strong> là cuốn sổ bếp cộng tổng số phút đầu bếp bỏ ra cho từng món trong cả ca. <strong>Reset thống kê</strong> trước mỗi lần đo giống việc xoá sạch bảng phấn trước ca tổng duyệt mới — còn nếu bếp đang dùng chung với đội khác, bạn chụp số công-tơ đầu ca và cuối ca rồi lấy hiệu (<strong>Snapshot-Delta</strong>). Còn đặt <code>auto_explain</code> ở mức <code>min=0, timing=on</code> chẳng khác nào thuê đoàn quay phim 4K dừng tay đầu bếp để bấm giờ từng nhát thái hành — đoàn quay phim đứng chật bếp làm quán tắc luôn!</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tín hiệu 1 · Máy phát tải (k6 / HTTP)</span><span class="lz-v">Cho biết <em>route HTTP nào</em> vỡ ngưỡng SLO (<code>p95/p99</code>) ở mức RPS nào — nhưng không nhìn thấy câu SQL bên trong CSDL.</span></div>
<div class="lz-layer"><span class="lz-k">Tín hiệu 2 · ORM Slow Log (Prisma / Hibernate)</span><span class="lz-v">Cho biết <em>endpoint + mã request (request ID)</em> nào phải chờ lâu, gồm cả <code>poolWait</code> (chờ pool) + mạng + chạy DB — nhưng không thấy tỉ trọng tổng CPU CSDL.</span></div>
<div class="lz-layer"><span class="lz-k">Tín hiệu 3 · pg_stat_statements (Tổng thời gian)</span><span class="lz-v">Cho biết <em>mẫu SQL chuẩn hoá nào</em> đang ăn tỉ trọng tổng thời gian CSDL và số trang 8 KB lớn nhất qua hàng nghìn lượt gọi — không có mốc giờ từng request hay giá trị tham số.</span></div>
<div class="lz-layer"><span class="lz-k">Tín hiệu 4 · Slow Log + auto_explain</span><span class="lz-v">Chụp lại <em>đúng kế hoạch thực thi thật + BUFFERS</em> của từng lượt chạy chậm (bắt được lỗi lệch plan theo tham số, chờ khoá) — nhưng rất tốn tài nguyên nếu đặt ngưỡng hoặc lấy mẫu sai.</span></div>
</div>

<h3>2. Xếp theo total_exec_time chứ không theo max_exec_time — và vì sao slow log bỏ sót thủ phạm thật (Demo 1)</h3>
<p>Khi API LabFlow chậm đi lúc chạy load test, phản xạ tự nhiên nhất của người mới là mở file slow query log hoặc xếp <code>pg_stat_statements</code> theo <strong><code>max_exec_time DESC</code></strong> (lần chạy đơn lẻ chậm nhất). Phản xạ này trượt liên tục dưới tải thật vì một phép nhân rất đơn giản:</p>
<p><strong>Tải CPU CSDL do một mẫu truy vấn gây ra &approx; <code>calls (số lần gọi) &times; mean_exec_time (thời gian trung bình)</code> = <code>total_exec_time (tổng thời gian thực thi)</code>.</strong></p>
<p>Một câu truy vấn kiểm toán hiếm gặp chạy <code>46 ms</code> mỗi vài phút trông rất &quot;ồn ào&quot; trong slow log (cả 3 lần đều vượt ngưỡng <code>25 ms</code>!) và chễm chệ đứng <code>#1</code> khi xếp theo <code>max_exec_time</code>. Trong khi đó, câu truy vấn lịch đặt phòng của sinh viên (<code>Q_HOT</code>) trung bình <code>9,6 ms</code>, đỉnh <code>22,4 ms</code> — <strong>không lần nào chạm ngưỡng 25 ms</strong> nên để lại đúng <strong>0 dòng</strong> trong slow log — nhưng vì chiếm 35% lưu lượng nên nó âm thầm nuốt trọn <strong>99,1% tổng thời gian CSDL</strong> cùng hàng triệu trang bộ đệm 8 KB!</p>

<p>Chưa hết, còn một cái bẫy thứ hai hay gặp ở đồ án nhóm lẫn lúc đi thực tập: <strong>quên cô lập thống kê giữa các lần đo tải</strong>. Vì <code>pg_stat_statements</code> là bộ đếm <em>cộng dồn từ lần reset gần nhất (hoặc lúc bật máy chủ)</em>, nếu bạn thêm chỉ mục rồi chạy lại load test mà quên reset (hoặc quên lấy hiệu), tổng thời gian khổng lồ của lượt đo cũ sẽ đè bẹp lượt đo mới. Dù hệ thống vừa tăng tốc hơn <strong>40 lần</strong>, bảng <code>pg_stat_statements</code> vẫn chỉ vào <code>Q_HOT</code> đứng <code>#1</code> với <code>95%+</code> tổng thời gian và giữ nguyên <code>max_exec_time</code> cũ từ Pha 1!</p>

<p>Demo 1 (<code>chay/perf-8-2-tim-cham/01-total-vs-max-va-reset-stat.mjs</code>) chứng minh trọn vẹn cả hai hiện tượng trên PostgreSQL 14 thật với ba bảng LabFlow (<code>lab_rooms</code> 40 dòng, <code>room_bookings</code> 140.000 dòng, <code>checkin_events</code> 220.000 dòng), bật sẵn <code>log_min_duration_statement=25ms</code> và <code>pg_stat_statements</code>. <em>Lưu ý: cả ba demo trong bài đều cần <code>cong-cu/pg-tam.mjs</code> đã dựng ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Bài 0.3 — Dựng lab</a> (tạo đúng thư mục <code>cong-cu/</code> từ bài đó trước khi chạy để Node không báo thiếu module).</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-8-2-tim-cham/01-total-vs-max-va-reset-stat.mjs (đoạn lõi)</span>
<span class="tok-comment">// Cần cong-cu/pg-tam.mjs đã dựng ở Bài 0.3 (perf-0-3-cai-lab)</span>
import { batPgTam } from &#39;../../cong-cu/pg-tam.mjs&#39;;

pg = await batPgTam(PG_PORT, {
  conf: [
    &#39;shared_preload_libraries=pg_stat_statements&#39;,
    &#39;pg_stat_statements.track=all&#39;,
    &#39;track_io_timing=on&#39;,
    &#39;log_min_duration_statement=25ms&#39;,
    &#39;log_line_prefix=%m [%p] qid=%Q &#39;,
    &#39;max_parallel_workers_per_gather=0&#39;,
  ],
});

<span class="tok-comment">// Pha 1: làm ấm cache -&gt; reset thống kê -&gt; chạy tải trộn (3 lần Q_RARE + pgbench Q_HOT@35 / Q_FAST@65)</span>
pg.psql(&#39;SELECT pg_stat_statements_reset();&#39;);
const p1 = runMixedLoad(pg);
const snapT1 = fetchStats(pg, &#39;total_exec_time DESC&#39;); <span class="tok-comment">// Lưu ảnh chụp T1</span>

<span class="tok-comment">// Thêm chỉ mục tổ hợp cho room_bookings(student_id, status, slot_date DESC)</span>
pg.psql(&#39;CREATE INDEX idx_bookings_student_status_date ON room_bookings (student_id, status, slot_date DESC);&#39;);
pg.psql(&#39;ANALYZE room_bookings;&#39;);

<span class="tok-comment">// Pha 2: đo lại NHƯNG QUÊN reset (lộ số cũ đè số mới vs Snapshot-Delta T2 - T1)</span>
const p2 = runMixedLoad(pg);
const rawAfterP2 = fetchStats(pg, &#39;total_exec_time DESC&#39;);

<span class="tok-comment">// Pha 3: gọi pg_stat_statements_reset() trên staging riêng rồi đo lại sạch sẽ</span>
pg.psql(&#39;SELECT pg_stat_statements_reset();&#39;);
const p3 = runMixedLoad(pg);</code></pre>

<p>Chạy thử Demo 1 trên máy bạn (mất khoảng 13 giây):</p>
<pre><code class="language-bash">node chay/perf-8-2-tim-cham/01-total-vs-max-va-reset-stat.mjs</code></pre>

<p>Output chạy thật đo trên máy soạn (macOS arm64, Node v26.8.1, PostgreSQL 14.19, một lần chạy — con số trên máy bạn sẽ khác tuỳ tốc độ CPU):</p>

<div class="out">=== DEMO 1: TOTAL_EXEC_TIME VS MAX_EXEC_TIME &amp; RESET / SNAPSHOT-DELTA ===
Env: darwin arm64 | Node v26.8.1 | PG 127.0.0.1:19744
PostgreSQL: 14.19 (Homebrew) | log_min_duration_statement=25ms | pg_stat_statements=ON

--- PHA 1: MOC BAN DAU (da reset stats; pgbench c=6, T=3s + 3 lan Q_RARE) ---
Mixed pgbench: TPS = 1728.3 | avg_latency = 3.47 ms | tx = 5189
Slow log (&gt;= 25ms): Q_RARE = 3 dong | Q_HOT = 0 dong | Q_FAST = 0 dong

1A) Xep theo max_exec_time DESC (BAY -&gt; chi nhin lan cham nhat):
Query                          |  Calls |  Max ms | Mean ms |  Total ms |  Share |  Blks(8KB)
-------------------------------+--------+---------+---------+-----------+--------+-----------
Q_RARE: Audit report (3x)      |      3 |   46.38 |   46.09 |     138.3 |   0.8% |      10821
Q_HOT : Student bookings (@35) |   1767 |   22.41 |    9.59 |   16945.0 |  99.1% |    4057050
Q_FAST: Room by PK       (@65) |   3422 |    1.04 |    0.00 |      17.0 |   0.1% |       3422

1B) Xep theo total_exec_time DESC (DUNG -&gt; thay ro thu pham chiem &gt;90% DB):
Query                          |  Calls |  Max ms | Mean ms |  Total ms |  Share |  Blks(8KB)
-------------------------------+--------+---------+---------+-----------+--------+-----------
Q_HOT : Student bookings (@35) |   1767 |   22.41 |    9.59 |   16945.0 |  99.1% |    4057050
Q_RARE: Audit report (3x)      |      3 |   46.38 |   46.09 |     138.3 |   0.8% |      10821
Q_FAST: Room by PK       (@65) |   3422 |    1.04 |    0.00 |      17.0 |   0.1% |       3422

--- PHA 2: SAU KHI THEM INDEX — QUEN GOI pg_stat_statements_reset() ---
Mixed pgbench: TPS = 73572.2 | avg_latency = 0.08 ms | tx = 220881
2A) Doc thang pg_stat_statements KHONG reset (nhiem so cu tu Pha 1!):
Query                          |  Calls |  Max ms | Mean ms |  Total ms |  Share |  Blks(8KB)
-------------------------------+--------+---------+---------+-----------+--------+-----------
Q_HOT : Student bookings (@35) |  78882 |   22.41 |    0.22 |   17511.2 |  95.4% |    4596280
Q_FAST: Room by PK       (@65) | 147188 |    1.04 |    0.00 |     590.3 |   3.2% |     147188
Q_RARE: Audit report (3x)      |      6 |   46.38 |   43.49 |     260.9 |   1.4% |      21642

2B) Snapshot-Delta (T2 - T1, khong can reset — dung cho staging/prod dung chung):
Query                          | dCalls | dMean ms | dTotal ms | dShare | dBlks(8KB)
-------------------------------+--------+----------+-----------+--------+-----------
Q_FAST: Room by PK       (@65) | 143766 |     0.00 |     573.3 |  45.4% |     143766
Q_HOT : Student bookings (@35) |  77115 |     0.01 |     566.3 |  44.9% |     539230
Q_RARE: Audit report (3x)      |      3 |    40.88 |     122.7 |   9.7% |      10821

--- PHA 3: SAU KHI GOI pg_stat_statements_reset() VA DO LAI ---
Mixed pgbench: TPS = 70704.7 | avg_latency = 0.09 ms | tx = 212256
Query                          |  Calls |  Max ms | Mean ms |  Total ms |  Share |  Blks(8KB)
-------------------------------+--------+---------+---------+-----------+--------+-----------
Q_HOT : Student bookings (@35) |  73759 |    3.15 |    0.01 |     574.1 |  45.0% |     516042
Q_FAST: Room by PK       (@65) | 138497 |    3.30 |    0.00 |     573.1 |  44.9% |     138497
Q_RARE: Audit report (3x)      |      3 |   43.03 |   42.80 |     128.4 |  10.1% |      10821

=&gt; Ket luan: Them index cho Q_HOT tang TPS 40.9x (1728.3 -&gt; 70704.7).
=&gt; Neu quen reset stats (2A), Q_HOT van dung #1 voi so tich luy cu; Snapshot-Delta (2B) va Reset (Pha 3) cho thay su that.</div>

<p>Đọc kỹ từng phần kết quả của Demo 1 — bốn bài học chẩn đoán hiện ra rõ mồn một:</p>
<ol>
  <li><strong>Slow query log ở ngưỡng <code>25 ms</code> mù tịt trước thủ phạm ăn 99,1% DB:</strong> Nhìn dòng <code>Slow log (&gt;= 25ms): Q_RARE = 3 dong | Q_HOT = 0 dong | Q_FAST = 0 dong</code>. Nếu chỉ mở slow log, bạn chỉ thấy 3 dòng <code>Q_RARE</code> và không hề thấy bóng dáng <code>Q_HOT</code>, rồi mất cả buổi đi tối ưu một truy vấn chỉ chiếm <strong>0,8%</strong> tổng thời gian CSDL!</li>
  <li><strong>Xếp theo <code>max_exec_time DESC</code> (1A) vs <code>total_exec_time DESC</code> (1B):</strong> Ở bảng 1A, <code>Q_RARE</code> đứng đầu (<code>46,38 ms</code> max). Chỉ cần đổi cột sắp xếp sang <code>total_exec_time DESC</code> (bảng 1B), <code>Q_HOT</code> lập tức lộ mặt: ngốn <strong><code>16.945,0 ms</code> (99,1%)</strong> và quét <strong><code>4.057.050</code> trang 8 KB (&approx; 31,0 GB dữ liệu trong 3 giây!)</strong> qua <code>1.767</code> lượt gọi (<code>2.296</code> trang/lượt).</li>
  <li><strong>Cái giá của việc quên gọi <code>pg_stat_statements_reset()</code> (Pha 2A):</strong> Sau khi thêm chỉ mục tổ hợp cho <code>room_bookings</code>, TPS thật bật tăng <strong>42,6 lần</strong> (<code>1.728,3 &rarr; 73.572,2 TPS</code>). Vậy mà đọc thẳng <code>pg_stat_statements</code> không reset (2A) vẫn báo <code>Q_HOT</code> đứng <code>#1</code> với <strong><code>95,4%</code></strong> tỉ trọng, tổng <code>17.511,2 ms</code> và <code>Max = 22,41 ms</code> — vì <code>16.945,0 ms</code> trong số đó là rác tích luỹ từ Pha 1! Kể cả cột <code>Mean ms</code> cũng bị kéo lệch thành <code>0,22 ms</code> thay vì con số thật <code>0,01 ms</code>.</li>
  <li><strong>Snapshot-Delta (2B) so với Reset sạch (Pha 3):</strong> Lấy ảnh chụp <code>T2</code> trừ <code>T1</code> (<code>dCalls</code>, <code>dTotal</code>, <code>dBlks</code>) phơi bày sự thật mà không cần đụng tới nút reset: <code>Q_HOT</code> rơi xuống <strong><code>0,01 ms</code></strong> mỗi lượt, <code>44,9%</code> tỉ trọng và chỉ còn <strong><code>7,0</code> trang/lượt</strong> (<code>539.230 / 77.115</code> — giảm <strong>328 lần</strong> lượng trang quét mỗi câu!). Lưu ý một chi tiết tinh tế: bạn <em>không thể</em> lấy hiệu <code>T2 &minus; T1</code> cho cột <code>max_exec_time</code> vì nó là mốc đỉnh tích luỹ chứ không phải tổng cộng dồn (chỉ Pha 3 sau khi reset sạch mới lộ mốc <code>Max = 3,15 ms</code> mới).</li>
</ol>

<h3>3. Reset thống kê trước mỗi lần đo hay dùng Snapshot-Delta trên CSDL dùng chung?</h3>
<p>Trước khi gõ <code>SELECT pg_stat_statements_reset();</code>, hãy luôn tự hỏi một câu: <strong>có ai hoặc hệ thống nào khác đang đọc cùng máy chủ PostgreSQL này không?</strong></p>
<ul>
  <li><strong>Trên máy lab cá nhân hoặc staging riêng (chỉ có bài load test của bạn đang chạy):</strong> Hãy chạy một lượt làm ấm cache (warm-up) trước để loại trừ độ trễ đọc đĩa nguội, sau đó gọi <code>SELECT pg_stat_statements_reset();</code> ngay trước khi bấm chạy k6 hoặc <code>pgbench</code>. Cách này cho bạn trọn vẹn cả bộ đếm cộng dồn (<code>calls</code>, <code>total_exec_time</code>, <code>shared_blks_*</code>) lẫn mốc đỉnh mới (<code>min_exec_time</code>, <code>max_exec_time</code>, <code>stddev_exec_time</code>).</li>
  <li><strong>Trên staging dùng chung hoặc production (đang có Prometheus <code>postgres_exporter</code>, bảng Grafana, Datadog hay đồng đội cùng theo dõi):</strong> <strong>TUYỆT ĐỐI KHÔNG</strong> gọi <code>pg_stat_statements_reset()</code> toàn cục! Xoá bộ đếm làm gãy biểu đồ tốc độ của hệ thống giám sát và xoá sạch lịch sử theo dõi của cả đội. Thay vào đó, hãy dùng <strong>Snapshot-Delta</strong>: lưu bảng <code>pg_stat_statements</code> vào một bảng tạm theo phiên (hoặc tệp JSON trong script đo) ở mốc <code>T1</code> trước khung đo và <code>T2</code> sau khung đo, rồi lấy <code>T2 &minus; T1</code> ghép theo <code>(userid, dbid, toplevel, queryid)</code> trên PostgreSQL 14+ (hoặc <code>(userid, dbid, queryid)</code> trên PostgreSQL 13; khi bật <code>pg_stat_statements.track = all</code> ở PG 14+, bỏ sót <code>toplevel</code> sẽ gây nhân chéo khi cùng một <code>queryid</code> chạy cả ở mức ngoài lẫn trong hàm/trigger — hoặc lọc <code>WHERE toplevel</code> nếu chỉ đo câu lệnh gốc). (Từ PostgreSQL 12+, hàm <code>pg_stat_statements_reset(userid, dbid, queryid)</code> cho phép reset riêng từng câu, nhưng Snapshot-Delta vẫn là thói quen chỉ-đọc an toàn nhất trên production.)</li>
</ul>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1 · Làm ấm</span><span class="lz-t">Warm-up cache trước</span><span class="lz-d">Chạy tải nhẹ vài giây để làm ấm bộ đệm trang và JIT, tránh lần đọc nguội làm méo số liệu gốc.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2 · Chốt T1</span><span class="lz-t">Reset HOẶC chụp ảnh</span><span class="lz-d">Staging riêng: <code>SELECT pg_stat_statements_reset();</code>. DB dùng chung/prod: lưu bảng tạm <code>T1</code> theo <code>queryid</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3 · Bắn tải</span><span class="lz-t">Giữ khung giờ sạch</span><span class="lz-d">Chạy k6 / <code>pgbench</code> đủ thời lượng cố định (không chạy job chồng chéo), ghi lại RPS và <code>p50/p95/p99</code> phía khách.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4 · Xếp hạng</span><span class="lz-t">Xếp theo tổng thời gian</span><span class="lz-d">Sắp theo <code>total_exec_time</code> (hoặc <code>dTotal</code>) + tổng trang 8 KB + <code>temp_blks_written</code>. Sửa ĐÚNG 1 thủ phạm rồi đo lại.</span></div>
</div>

<p>Lưu sẵn đoạn SQL <strong>Snapshot-Delta</strong> này để dùng lại trên mọi máy chủ PostgreSQL 14+ dùng chung (thêm <code>toplevel</code> vào bảng tạm và điều kiện <code>ON</code> để khi bật <code>pg_stat_statements.track = all</code> phép <code>LEFT JOIN</code> không nhân chéo dòng mức ngoài với dòng trong hàm/trigger, hoặc lọc <code>WHERE toplevel</code> ở cả hai câu nếu chỉ đo câu lệnh gốc; với PostgreSQL 13 thì bỏ cột <code>toplevel</code> — <em>mã SQL minh hoạ, không chạy độc lập ở đây; đúng phép trừ hiệu này đã chạy thật trong Demo 1 Pha 2B phía trên</em>):</p>

<pre><code class="language-sql"><span class="tok-comment">-- Mẫu Snapshot-Delta (PostgreSQL 14+; an toàn cho staging dùng chung / production: KHÔNG cần reset!)</span>
<span class="tok-comment">-- Trên PostgreSQL 13 thì bỏ toplevel; nếu chỉ đo câu lệnh gốc thì lọc WHERE toplevel ở cả hai câu</span>
<span class="tok-comment">-- 1) Trước khung đo (T1): chụp bộ đếm vào bảng tạm riêng của phiên</span>
CREATE TEMP TABLE pss_t1 AS
SELECT userid, dbid, toplevel, queryid, calls, total_exec_time,
       shared_blks_hit + shared_blks_read AS total_blks,
       temp_blks_written, query
FROM pg_stat_statements;

<span class="tok-comment">-- ... chạy khung tải 5 phút hoặc quan sát giờ cao điểm ...</span>

<span class="tok-comment">-- 2) Sau khung đo (T2): lấy T2 trừ T1 theo khoá duy nhất PG 14+ (userid, dbid, toplevel, queryid)</span>
SELECT
  t2.toplevel,
  t2.calls - COALESCE(t1.calls, 0) AS d_calls,
  round((t2.total_exec_time - COALESCE(t1.total_exec_time, 0))::numeric, 1) AS d_total_ms,
  round(((t2.total_exec_time - COALESCE(t1.total_exec_time, 0))
        / NULLIF(t2.calls - COALESCE(t1.calls, 0), 0))::numeric, 2) AS d_mean_ms,
  (t2.shared_blks_hit + t2.shared_blks_read) - COALESCE(t1.total_blks, 0) AS d_blks_8kb,
  t2.temp_blks_written - COALESCE(t1.temp_blks_written, 0) AS d_temp_blks,
  left(t2.query, 85) AS query_snippet
FROM pg_stat_statements t2
LEFT JOIN pss_t1 t1
  ON t1.userid = t2.userid
 AND t1.dbid = t2.dbid
 AND t1.toplevel = t2.toplevel
 AND t1.queryid = t2.queryid
WHERE t2.calls - COALESCE(t1.calls, 0) &gt; 0
ORDER BY d_total_ms DESC
LIMIT 10;</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tin rằng <code>pg_stat_statements</code> ghi lại tất cả mà quên kiểm <code>pg_stat_statements.max</code> hoặc <code>stats_reset</code>.</strong> Mặc định <code>pg_stat_statements</code> chỉ giữ tối đa 5.000 mẫu truy vấn chuẩn hoá khác nhau (<code>pg_stat_statements.max = 5000</code>). Nếu ứng dụng sinh SQL động kiểu <code>IN (1, 2, 3...)</code> có độ dài thay đổi liên tục hoặc ghép chuỗi bừa bãi, bảng sẽ đầy và liên tục đẩy bỏ mẫu cũ (kiểm cột <code>dealloc</code> trong <code>pg_stat_statements_info</code> từ PostgreSQL 14+). Ngoài ra, <code>pg_stat_statements</code> chỉ ghi nhận truy vấn <em>đã chạy xong</em> — một câu đang treo 90 giây ngay lúc này sẽ chỉ xuất hiện trong <code>pg_stat_activity</code> cho tới khi nó kết thúc hoặc bị cắt bởi timeout!</p></div>

<h3>4. auto_explain.log_min_duration: bắt kế hoạch thật dưới tải — và đo cái giá thật của nó (Demo 2)</h3>
<p><code>pg_stat_statements</code> chỉ mặt gọi tên <em>mẫu SQL nào</em> ngốn 99% thời gian CSDL, nhưng nó <strong>không</strong> lưu kế hoạch thực thi (execution plan). Vì sao bạn không thể cứ chép câu SQL đó ra chạy tay <code>EXPLAIN (ANALYZE, BUFFERS)</code> sau sự cố? Có ba lý do cực hay gặp ngoài đời:</p>
<ol>
  <li><strong>Lệch kế hoạch theo tham số (parameter skew):</strong> Sinh viên <code>SE170001</code> chỉ có 5 lượt đặt phòng (Index Scan cực nhanh), nhưng tài khoản câu lạc bộ <code>CLUB_ADMIN</code> có 40.000 lượt (Seq Scan hoặc Sort tràn đĩa). Bạn chạy tay <code>EXPLAIN</code> bằng mã sinh viên của mình sẽ thấy toàn màu xanh!</li>
  <li><strong>Prepared statement (câu lệnh chuẩn bị sẵn) và generic plan (kế hoạch tổng quát):</strong> ORM như Prisma hay JDBC dùng lại prepared statement; sau vài lần chạy PostgreSQL có thể chuyển từ <em>custom plan</em> (tối ưu theo giá trị cụ thể) sang <em>generic plan</em> vốn chạy rất tệ với tham số lệch phân bố.</li>
  <li><strong>Sự cố thoáng qua:</strong> Truy vấn chậm đúng lúc 09:05 sáng khi cao điểm đăng ký, chứ 14:00 chiều lúc bạn kiểm tra thì bảng đã thoáng.</li>
</ol>

<p><strong><code>auto_explain</code></strong> giải quyết gọn việc này bằng cách tự động ghi đúng kế hoạch thực thi thật vào log máy chủ mỗi khi câu lệnh vượt ngưỡng <strong><code>auto_explain.log_min_duration</code></strong>. Giống <code>pg_stat_statements</code>, bạn phải khai báo nó trong <code>shared_preload_libraries</code> (cần khởi động lại một lần), sau đó mọi ngưỡng và cờ bật/tắt đều đổi nóng được bằng <code>ALTER SYSTEM</code> + <code>SELECT pg_reload_conf();</code>.</p>

<p><strong>Cái bẫy đắt giá mà ít bài hướng dẫn chịu đo thật:</strong> Rất nhiều bài trên mạng khuyên dev đặt <code>auto_explain.log_min_duration = 0</code> và <code>auto_explain.log_analyze = on</code> &quot;để xem cho đủ hết mọi plan&quot;. Đặt như vậy sẽ gây ra chuyện gì dưới tải? Có hai lớp chi phí tách biệt bên trong <code>auto_explain</code>:</p>
<ul>
  <li><strong>Chi phí gắn cảm biến đo (<code>log_analyze = on</code> + <code>log_timing = on</code>):</strong> Kể cả khi câu SQL chạy nhanh hơn <code>log_min_duration</code> và <em>không ghi một byte log nào</em>, PostgreSQL vẫn phải gắn bộ đếm đo đạc ngay từ lúc bắt đầu chạy vì nó đâu biết trước câu này có vượt ngưỡng hay không! Việc gọi đồng hồ hệ điều hành ở từng nút kế hoạch (<code>log_timing = on</code> — đáng sợ là nó lại <strong>mặc định BẬT</strong> mỗi khi <code>log_analyze = on</code>!) đắt khủng khiếp với truy vấn OLTP nhanh. Vì thế luôn phải ghép <code>log_analyze = on</code> với <strong><code>auto_explain.log_timing = off</code></strong> và tỉ lệ lấy mẫu <strong><code>auto_explain.sample_rate = 0.05</code>&ndash;<code>0.1</code></strong>!</li>
  <li><strong>Chi phí định dạng &amp; ghi đĩa log (<code>log_min_duration = 0</code>):</strong> Ghi nguyên một cây kế hoạch nhiều dòng cho mọi câu truy vấn 0,1 ms biến luồng log thành vòi rồng bóp nghẹt đĩa và làm đầy ổ VPS chỉ trong vài phút.</li>
</ul>

<p>Demo 2 (<code>chay/perf-8-2-tim-cham/02-auto-explain-nguong-va-chi-phi.mjs</code>) vừa chụp kế hoạch thật kèm <code>BUFFERS</code> do <code>auto_explain</code> tự ghi trên bảng <code>room_bookings</code> (Phần 1), vừa thêm chỉ mục rồi đo thẳng <strong>5 cấu hình <code>auto_explain</code></strong> dưới cùng một mức tải <code>pgbench</code> (<code>-c 6 -j 2 -T 2</code>, mô hình đóng) ghi ra tệp log thật bằng <code>logging_collector=on</code> (Phần 2):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-8-2-tim-cham/02-auto-explain-nguong-va-chi-phi.mjs (đoạn lõi)</span>
<span class="tok-comment">// Cần cong-cu/pg-tam.mjs đã dựng ở Bài 0.3 (perf-0-3-cai-lab)</span>
pg = await batPgTam(PG_PORT, {
  giu: true,
  conf: [
    &#39;shared_preload_libraries=pg_stat_statements,auto_explain&#39;,
    &#39;logging_collector=on&#39;,
    &#39;log_directory=pg_log&#39;,
    &#39;log_filename=postgresql.log&#39;,
    &#39;log_line_prefix=%m [%p] &#39;,
    &#39;max_parallel_workers_per_gather=0&#39;,
  ],
});

<span class="tok-comment">// Phần 1: Chụp kế hoạch thật khi câu chạy &gt;= 5ms (bật BUFFERS, tắt timing)</span>
<span class="tok-comment">// ALTER SYSTEM SET auto_explain.log_min_duration = &#39;5ms&#39;</span>
<span class="tok-comment">// ALTER SYSTEM SET auto_explain.log_analyze = on; log_buffers = on; log_timing = off;</span>

<span class="tok-comment">// Phần 2: Đo 5 cấu hình đổi nóng bằng ALTER SYSTEM + pg_reload_conf():</span>
<span class="tok-comment">// 1. OFF (min=-1) | 2. PLAN-ONLY (min=50ms, an=off) | 3. PROD-SAFE (min=50ms, sr=0.1, timing=off)</span>
<span class="tok-comment">// 4. TRAP (min=0, timing=off) | 5. WORST (min=0, timing=on)</span></code></pre>

<p>Chạy thử Demo 2 trên máy bạn (mất khoảng 16 giây):</p>
<pre><code class="language-bash">node chay/perf-8-2-tim-cham/02-auto-explain-nguong-va-chi-phi.mjs</code></pre>

<p>Output chạy thật đo trên máy soạn (macOS arm64, Node v26.8.1, PostgreSQL 14.19, một lần chạy — máy bạn sẽ có con số khác):</p>

<div class="out">=== DEMO 2: AUTO_EXPLAIN.LOG_MIN_DURATION — BAT PLAN &amp; DO CHI PHI DUOI TAI ===
Env: darwin arm64 | Node v26.8.1 | PG 127.0.0.1:19745
PostgreSQL: 14.19 (Homebrew) | shared_preload_libraries = pg_stat_statements,auto_explain

--- PHAN 1: KE HOACH THUC TE DO AUTO_EXPLAIN GHI VAO LOG (log_min_duration=5ms) ---
LOG:  duration: 12.903 ms  plan:
	Query Text: SELECT id, room_id, slot_date FROM room_bookings WHERE student_id = &#39;SE172345&#39; AND status = &#39;CONFIRMED&#39; ORDER BY slot_date DESC LIMIT 5;
	Limit  (cost=4254.37..4254.38 rows=5 width=16) (actual rows=5 loops=1)
	  Buffers: shared hit=2157
	  -&gt;  Sort  (cost=4254.37..4254.42 rows=22 width=16) (actual rows=5 loops=1)
	        Sort Key: slot_date DESC
	        Sort Method: top-N heapsort  Memory: 25kB
	        Buffers: shared hit=2157
	        -&gt;  Seq Scan on room_bookings  (cost=0.00..4254.00 rows=22 width=16) (actual rows=28 loops=1)
	              Filter: ((student_id = &#39;SE172345&#39;::text) AND (status = &#39;CONFIRMED&#39;::text))
	              Rows Removed by Filter: 139972
	              Buffers: shared hit=2154

--- PHAN 2: DO CHI PHI AUTO_EXPLAIN DUOI TAI (pgbench c=6, j=2, T=2s) ---
Cau hinh auto_explain           |      TPS | Avg Lat | Log sinh (2s) | So voi OFF
--------------------------------+----------+---------+---------------+-----------
1. OFF (min=-1)                 |  50295.0 |  0.12ms |        0.0 KB |     100.0%
2. PLAN-ONLY (min=50ms, an=off) |  52678.3 |  0.11ms |        0.0 KB |     104.7%
3. PROD-SAFE (min=50ms, sr=0.1) |  52950.5 |  0.11ms |        0.0 KB |     105.3%
4. TRAP (min=0, timing=off)     |  11652.3 |  0.52ms |      12.82 MB |      23.2%
5. WORST (min=0, timing=on)     |   3982.3 |  1.51ms |       4.65 MB |       7.9%</div>

<p>Hãy nhìn thật kỹ bảng số đo Phần 2 — năm dòng này đáng để nhớ suốt sự nghiệp vận hành PostgreSQL:</p>
<ol>
  <li><strong>Dòng 1&ndash;3 (<code>OFF</code>, <code>PLAN-ONLY</code>, <code>PROD-SAFE</code>) giữ nguyên mặt bằng ~50&ndash;53 nghìn TPS và <code>0,0 KB</code> log rác:</strong> Với ngưỡng hợp lý (<code>50ms</code> ở lab này; <code>200&ndash;500ms</code> trên API web thật), <code>log_timing = off</code> và lấy mẫu <code>sample_rate = 0.1</code> (chỉ gắn cảm biến cho 10% truy vấn), <code>auto_explain</code> gần như không tạo gánh nặng đo thấy được lên các câu OLTP nhanh mà vẫn bắt gọn kế hoạch thật kèm <code>actual rows</code> và <code>Buffers</code> mỗi khi có truy vấn bị chậm! (Mức chênh <code>+4,7%&ndash;5,3%</code> so với <code>OFF</code> là dao động CPU/cache bình thường giữa các lần chạy.)</li>
  <li><strong>Dòng 4 (<code>TRAP: min=0, timing=off</code>) đánh sập TPS tới 76,8% (<code>50.295 &rarr; 11.652 TPS</code>) và xả <code>12,82 MB</code> log chỉ trong 2 giây:</strong> Nhân lên theo tốc độ <code>6,4 MB/giây</code> là <strong>~23 GB mỗi giờ</strong> — đủ làm đầy ổ đĩa VPS và đánh sập PostgreSQL bằng lỗi <code>no space left on device</code>!</li>
  <li><strong>Dòng 5 (<code>WORST: min=0, timing=on</code>) bóp chết 92,1% thông lượng (<code>50.295 &rarr; 3.982 TPS</code>, chậm hơn 12,6 lần!):</strong> Độ trễ trung bình phình gấp <code>12,6 lần</code> (<code>0,12 &rarr; 1,51 ms</code>). Hãy để ý chi tiết cực thú vị: Dòng 5 ghi ra <em>ít</em> log hơn (<code>4,65 MB</code>) so với Dòng 4 (<code>12,82 MB</code>) <em>chỉ vì</em> đo đồng hồ từng nút đã làm PostgreSQL chậm tới mức chỉ kịp xử lý số giao dịch ít hơn gần 3 lần trong cùng 2 giây!</li>
</ol>

<div class="note-ct"><strong>Liên hệ thật với cuongthai.com:</strong> Ngày 18/08/2026, một lần deploy trên <code>cuongthai.com</code> chết giữa chừng vì lỗi <code>no space left on device</code> khi đĩa VPS tụt còn 1,8 GB (trên chính ổ đĩa chứa PostgreSQL). Nếu bạn vô tình để quên <code>auto_explain.log_min_duration = 0</code> hay <code>log_min_duration_statement = 0</code> trên VPS nhỏ, 1,8 GB trống ấy sẽ bốc hơi trong <strong>chưa đầy 5 phút</strong> — công cụ chẩn đoán biến thành thủ phạm gây sập web!</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Bật <code>auto_explain.log_analyze = on</code> mà quên tắt <code>auto_explain.log_timing = off</code>.</strong> Trong PostgreSQL, <code>auto_explain.log_timing</code> mặc định là <strong><code>on</code></strong> mỗi khi bạn bật <code>log_analyze = on</code>! Rất nhiều lập trình viên bật <code>log_analyze</code> rồi bỏ qua <code>log_timing</code>, vô tình kích hoạt lệnh gọi đồng hồ hệ điều hành ở mọi nút kế hoạch trên từng truy vấn được lấy mẫu. Luôn viết đủ bộ: <code>log_analyze = on</code>, <code>log_buffers = on</code>, <code>log_timing = off</code>, và <code>sample_rate = 0.05</code>&ndash;<code>0.2</code> (hoặc để <code>log_analyze = off</code> nếu chỉ cần xem cây ước lượng gần như miễn phí).</p></div>

<h3>5. Log truy vấn chậm phía ORM dưới tải: Prisma (Node.js) và Hibernate (Spring Boot)</h3>
<p><code>pg_stat_statements</code> và <code>auto_explain</code> chỉ ra <em>câu SQL nào</em> chậm, nhưng trên một backend có 80 endpoint và hàng chục hàm service dùng chung, câu hỏi ngay sau đó luôn là: <strong>&quot;Route HTTP nào và dòng code TypeScript/Java nào đã sinh ra câu SQL này?&quot;</strong> Đó là việc của log truy vấn chậm phía ORM kèm thẻ chú thích SQL (SQL comment tagging) — với điều kiện cấu hình đúng cho tải cao chứ không xả log đồng bộ ra màn hình kiểu lúc dev.</p>

<table>
<thead>
<tr><th>Ngăn xếp (Stack)</th><th>Kiểu người mới hay bật (NGUY HIỂM dưới tải)</th><th>Cách cấu hình đúng khi load test / staging / prod</th><th>Thấy được gì</th></tr>
</thead>
<tbody>
<tr>
  <td><strong>Node.js + Prisma</strong><br>(<a href="/courses/prisma-orm">Prisma ORM</a>)</td>
  <td><code>log: [&#39;query&#39;]</code> in toàn bộ mọi câu SQL thẳng ra stdout đồng bộ</td>
  <td><code>log: [{ emit: &#39;event&#39;, level: &#39;query&#39; }]</code> + <code>prisma.$on(&#39;query&#39;)</code> chỉ lọc <code>e.duration &gt;= thresholdMs</code> (JSON có cấu trúc, <strong>không</strong> in <code>e.params</code> trên prod) + gắn thẻ comment SQL</td>
  <td>Câu SQL, <code>e.duration</code> (tổng phía app), nối chính xác với route và request ID qua <code>AsyncLocalStorage</code></td>
</tr>
<tr>
  <td><strong>Java + Spring Boot / Hibernate</strong><br>(<a href="/courses/spring-boot">Spring Boot</a>)</td>
  <td><code>spring.jpa.show-sql=true</code> (in thẳng ra <code>System.out</code> đồng bộ có khoá từng dòng, bỏ qua cấu hình mức log/<code>AsyncAppender</code> của Logback — tương tự cơ chế nghẽn khoá log đồng bộ ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-7-5-spring-sua">Bài 7.5</a>!)</td>
  <td><code>spring.jpa.properties.hibernate.session.events.log.LOG_QUERIES_SLOWER_THAN_MS=50</code> (log chậm có sẵn của Hibernate qua SLF4J) + <code>hibernate.use_sql_comments=true</code> (hoặc <code>datasource-proxy</code> / Micrometer JDBC)</td>
  <td>Chỉ ghi câu vượt ngưỡng qua Logback bất đồng bộ + thẻ comment chỉ rõ nguồn JPQL/Entity</td>
</tr>
</tbody>
</table>

<p>Dưới đây là cấu hình chuẩn an toàn cho cả hai ngôn ngữ (<em>đoạn này không chạy trực tiếp trong bài — cần cài gói <code>@prisma/client</code> hoặc Spring Boot/Hibernate; hành vi lọc ngưỡng chậm, tách thời gian chờ pool và gắn comment SQL tương đương đã chạy thật với PostgreSQL 14 ở Demo 3 ngay dưới</em>):</p>

<pre><code class="language-typescript"><span class="tok-comment">// Prisma (Node.js / Express — dùng cho cuongthai.com &amp; LabFlow)</span>
<span class="tok-comment">// Mã minh hoạ — cần @prisma/client; bộ ghi log chậm tương đương chạy thật ở Demo 3</span>
import { PrismaClient } from &#39;@prisma/client&#39;;
import { AsyncLocalStorage } from &#39;node:async_hooks&#39;;

export const reqCtx = new AsyncLocalStorage&lt;{ rid: string; route: string }&gt;();
const SLOW_QUERY_MS = Number(process.env.SLOW_QUERY_MS ?? 50);

export const prisma = new PrismaClient({
  log: [{ emit: &#39;event&#39;, level: &#39;query&#39; }],
});

<span class="tok-comment">// Chỉ ghi câu vượt ngưỡng; bỏ e.params trên production để không lộ dữ liệu cá nhân!</span>
prisma.$on(&#39;query&#39;, (e) =&gt; {
  if (e.duration &lt; SLOW_QUERY_MS) return;
  const ctx = reqCtx.getStore();
  console.warn(JSON.stringify({
    event: &#39;prisma_slow_query&#39;,
    rid: ctx?.rid ?? &#39;bg&#39;,
    route: ctx?.route ?? &#39;unknown&#39;,
    durationMs: e.duration,
    sql: e.query.slice(0, 200),
  }));
});
<span class="tok-comment">// Lưu ý về gắn thẻ comment SQL: Prisma không có cờ bật sẵn như use_sql_comments của Hibernate.</span>
<span class="tok-comment">// Thực tế dùng Prisma Client Extensions ($extends với query.$allOperations) hoặc</span>
<span class="tok-comment">// middleware/sqlcommenter để gắn /* route=... rid=... */ trước khi câu lệnh rời app.</span></code></pre>

<p><strong>Cách Prisma chèn thẻ comment vào SQL thật:</strong> Khác với cờ bật sẵn <code>hibernate.use_sql_comments: true</code> của Hibernate, Prisma không có tuỳ chọn một dòng để tự thêm comment vào mọi câu SQL sinh ra. Trên thực tế, các đội Node.js dùng <strong>Prisma Client Extensions</strong> (<code>$extends</code> với <code>query.$allOperations</code>) hoặc tầng <code>middleware</code> / <code>sqlcommenter</code> để đọc <code>reqCtx</code> và gắn <code>/* route=... rid=... */</code> trước khi câu lệnh rời app (Demo 3 ngay dưới minh hoạ trực tiếp mẫu gắn thẻ này trên PostgreSQL 14).</p>

<pre><code class="language-yaml"><span class="tok-comment"># Spring Boot / Hibernate (application-staging.yml — dịch vụ Java LabFlow)</span>
<span class="tok-comment"># Cấu hình minh hoạ — cần Spring Boot / Hibernate; bộ lọc ngưỡng chậm tương đương chạy ở Demo 3</span>
spring:
  jpa:
    show-sql: false              <span class="tok-comment"># TUYỆT ĐỐI không bật true dưới tải (ghi System.out đồng bộ!)</span>
    open-in-view: false          <span class="tok-comment"># Tránh giữ kết nối CSDL suốt lúc render view (Bài 7.5)</span>
    properties:
      hibernate:
        use_sql_comments: true   <span class="tok-comment"># Tự thêm /* chú thích JPQL/Criteria */ hiện rõ trong log PG</span>
        session:
          events:
            log:
              LOG_QUERIES_SLOWER_THAN_MS: 50
logging:
  level:
    org.hibernate.SQL_SLOW: INFO <span class="tok-comment"># Logger riêng CHỈ nhận câu chậm (ghi bất đồng bộ)</span></code></pre>

<p><strong>Điểm tinh tế cực quan trọng giữa đồng hồ ORM và đồng hồ PostgreSQL:</strong> Khi Prisma báo <code>e.duration = 15,3 ms</code> (hoặc tầng ORM của bạn bấm giờ một lời gọi), chiếc đồng hồ đó bấm ở <strong>phía ứng dụng</strong> — nó cộng gộp cả thời gian xếp hàng xin kết nối trong connection pool (<code>poolWait</code>), thời gian đi về qua mạng TCP, lẫn thời gian PostgreSQL thực thi (<code>dbExec</code>). Còn <code>pg_stat_statements.mean_exec_time</code> chỉ đo riêng phần chạy bên trong nhân PostgreSQL! Đặt hai con số này cạnh nhau sẽ lộ ra thứ mà từng bên đứng riêng không bao giờ nhìn thấy — ta chứng minh ngay bằng Demo 3.</p>

<h3>6. Nối trọn mạch: tải HTTP &rarr; log chậm ORM &rarr; pg_stat_statements (Demo 3)</h3>
<p>Demo 3 (<code>chay/perf-8-2-tim-cham/03-api-orm-log-noi-voi-pg-stat.mjs</code>) dựng một API LabFlow thu nhỏ bằng <code>node:http</code> nối thẳng tới PostgreSQL 14 thật qua connection pool cố định <code>POOL_SIZE = 4</code>, gồm ba route (<code>/api/rooms/:id</code> tra khoá chính cực nhanh, <code>/api/bookings/my</code> thiếu chỉ mục, <code>/api/audit/summary</code> quét bảng hiếm gặp), một lớp bọc ORM slow-query logger (<code>&gt;= 12 ms</code>) tách riêng <code>poolWait</code> với <code>dbExec</code> và tự dán chú thích <code>/* route=... rid=... */</code> đầu câu SQL, cùng máy phát tải HTTP theo <strong>mô hình đóng (closed model)</strong> (12 client đồng thời trong 2,5 giây) trước và sau khi thêm đúng một chỉ mục (có reset <code>pg_stat_statements</code> giữa hai pha):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-8-2-tim-cham/03-api-orm-log-noi-voi-pg-stat.mjs (đoạn hook ORM lõi)</span>
<span class="tok-comment">// Cần cong-cu/pg-tam.mjs đã dựng ở Bài 0.3 (perf-0-3-cai-lab)</span>
async function ormQuery(route, rid, rawSql) {
  const t0 = performance.now();
  const conn = await pool.acquire();
  const poolWaitMs = performance.now() - t0; <span class="tok-comment">// Thời gian xếp hàng chờ suất kết nối pool</span>
  const t1 = performance.now();
  <span class="tok-comment">// Gắn chú thích SQL mang ngữ cảnh route + request id (mẫu sqlcommenter)</span>
  const taggedSql = &#96;/* route=&#36;{route} rid=&#36;{rid} */ &#36;{rawSql}&#96;;
  let rows;
  try { rows = await conn.query(taggedSql); } finally { pool.release(conn); }
  const dbExecMs = performance.now() - t1;   <span class="tok-comment">// Thời gian mạng + thực thi trong PostgreSQL</span>
  const totalOrmMs = poolWaitMs + dbExecMs;
  if (totalOrmMs &gt;= SLOW_ORM_THRESHOLD_MS) {
    <span class="tok-comment">// Ghi dòng [ORM-SLOW] có cấu trúc gồm rid, route, poolWait và dbExec</span>
  }
  return rows;
}</code></pre>

<p>Chạy thử Demo 3 trên máy bạn (mất khoảng 7 giây):</p>
<pre><code class="language-bash">node chay/perf-8-2-tim-cham/03-api-orm-log-noi-voi-pg-stat.mjs</code></pre>

<p>Output chạy thật đo trên máy soạn (macOS arm64, Node v26.8.1, PostgreSQL 14.19, một lần chạy — máy bạn sẽ có con số khác):</p>

<div class="out">=== DEMO 3: NOI HTTP LOAD TEST -&gt; ORM SLOW-QUERY LOG -&gt; PG_STAT_STATEMENTS ===
Env: darwin arm64 | Node v26.8.1 | PG :19746 | HTTP :19747
PostgreSQL: 14.19 (Homebrew) | Pool size = 4 | ORM slow log &gt;= 12ms

--- PHA A: TRUOC TOI UU (closed model: 12 HTTP client dong thoi, 2.5s) ---
HTTP overall : RPS = 1210.1 | p50 = 8.2ms | p95 = 15.5ms | p99 = 19.0ms (n=3038)
HTTP p95/route: /api/rooms = 8.6ms | /api/bookings/my = 15.6ms | /api/audit = 22.6ms
ORM slow-log (&gt;=12ms): 815 su kien. Mau 3 dong dau:
  [ORM-SLOW] rid=r0332 route=/api/bookings/my total=15.3ms (poolWait=7.7ms, dbExec=7.6ms) sql=&quot;SELECT id, room_id, slot_date FROM room_bookings WHERE stu...&quot;
  [ORM-SLOW] rid=r0336 route=/api/bookings/my total=14.7ms (poolWait=7.1ms, dbExec=7.6ms) sql=&quot;SELECT id, room_id, slot_date FROM room_bookings WHERE stu...&quot;
  [ORM-SLOW] rid=r0337 route=/api/bookings/my total=14.8ms (poolWait=7.2ms, dbExec=7.6ms) sql=&quot;SELECT id, room_id, slot_date FROM room_bookings WHERE stu...&quot;

So sanh goc nhin ORM (App) vs pg_stat_statements (DB) o Pha A:
  /api/rooms/:id     | n=1823 | ORM avg poolWait=  7.15ms | dbExec=  0.21ms | total=  7.36ms
  /api/bookings/my   | n=1155 | ORM avg poolWait=  4.73ms | dbExec=  7.56ms | total= 12.30ms
  /api/audit/summary | n=  60 | ORM avg poolWait=  4.51ms | dbExec= 14.56ms | total= 19.07ms
DB pg_stat_statements (top theo total_exec_time):
  calls=1155 | total= 8470.0ms ( 90.7%) | mean=  7.33ms | /* route=/api/bookings/my rid=r0322 */ SELECT id, room_id, slot_date
  calls=  60 | total=  860.2ms (  9.2%) | mean= 14.34ms | /* route=/api/audit/summary rid=r0371 */ SELECT count(*) FROM checki
  calls=1823 | total=    7.4ms (  0.1%) | mean=  0.00ms | /* route=/api/rooms/:id rid=r0325 */ SELECT id, room_code, capacity

--- PHA B: SAU KHI THEM INDEX CHO /api/bookings/my (da reset stats) ---
HTTP overall : RPS = 8928.0 | p50 = 1.0ms | p95 = 1.6ms | p99 = 15.3ms (n=22426)
HTTP p95/route: /api/rooms = 1.4ms | /api/bookings/my = 1.4ms | /api/audit = 16.3ms
ORM slow-log (&gt;=12ms): 450 su kien (giam tu 815).
DB pg_stat_statements (top theo total_exec_time):
  calls= 448 | total= 6452.9ms ( 98.3%) | mean= 14.40ms | /* route=/api/audit/summary rid=r3409 */ SELECT count(*) FROM checki
  calls=8523 | total=   57.5ms (  0.9%) | mean=  0.01ms | /* route=/api/bookings/my rid=r3360 */ SELECT id, room_id, slot_date
  calls=13455 | total=   51.3ms (  0.8%) | mean=  0.00ms | /* route=/api/rooms/:id rid=r3362 */ SELECT id, room_code, capacity

=&gt; Tong ket: HTTP RPS tang 7.4x (1210.1 -&gt; 8928.0), p95 giam 9.7x (15.5ms -&gt; 1.6ms).
=&gt; Ke ca route nhanh /api/rooms cung giam p95 tu 8.6ms xuong 1.4ms vi het phai cho pool sau /api/bookings/my!</div>

<p>Đọc các con số này như một thám tử — bốn sự thật thực chiến bật lên ngay trước mắt:</p>
<ol>
  <li><strong>Đặt đồng hồ ORM cạnh <code>pg_stat_statements</code> bóc trần ngay nạn đói kết nối pool:</strong> Nhìn route vô tội <code>/api/rooms/:id</code> ở Pha A. PostgreSQL báo câu SQL này chạy <strong><code>0,00 ms</code></strong> (<code>0,1%</code> thời gian CSDL), nhưng phía ORM lại đo trung bình <strong><code>7,36 ms</code></strong> (và HTTP <code>p95 = 8,6 ms</code>)! Bóc tách hai thành phần là hiểu ngay: <code>poolWait = 7,15 ms</code> còn <code>dbExec = 0,21 ms</code> — tới 97% thời gian của <code>/api/rooms/:id</code> bị tiêu tốn vào việc xếp hàng chờ một trong 4 kết nối pool đang bị <code>/api/bookings/my</code> chiếm trọn (<code>90,7%</code> thời gian CSDL)!</li>
  <li><strong>Sửa ĐÚNG MỘT truy vấn cứu luôn cả những route không liên quan:</strong> Thêm đúng một chỉ mục tổ hợp cho <code>room_bookings</code> kéo tổng HTTP RPS tăng <strong>7,4 lần</strong> (<code>1.210,1 &rarr; 8.928,0 RPS</code>), hạ tổng <code>p95</code> <strong>9,7 lần</strong> (<code>15,5 &rarr; 1,6 ms</code>), và kéo <code>p95</code> của chính route <code>/api/rooms/:id</code> (ta không hề đụng một dòng code nào!) tụt từ <strong><code>8,6 ms</code> xuống <code>1,4 ms</code></strong> (nhanh hơn 6,1 lần)!</li>
  <li><strong>Cách chú thích SQL hoạt động trong <code>pg_stat_statements</code>:</strong> Hãy để ý cả <code>1.155</code> lời gọi tới <code>/api/bookings/my</code> đều gắn mã <code>rid</code> <em>khác nhau</em> (<code>r0322</code>, <code>r0332</code>, <code>r0336</code>…), thế nhưng PostgreSQL vẫn gom gọn cả <code>1.155</code> lượt vào <strong>ĐÚNG MỘT dòng</strong> trong <code>pg_stat_statements</code> vì bộ phân tích cú pháp bỏ qua chú thích SQL khi tính <code>queryid</code>! Tin cực vui là thẻ comment không làm tràn giới hạn <code>pg_stat_statements.max</code> — chỉ cần nhớ một lưu ý nhỏ: mã <code>rid=r0322</code> hiển thị trong cột <code>query</code> chỉ là request <em>đầu tiên</em> tạo ra dòng thống kê đó; muốn lần theo một request chậm <em>cụ thể</em>, hãy grep <code>rid</code> đó trong ORM slow log hoặc PostgreSQL slow log / <code>auto_explain</code>!</li>
  <li><strong>Nút thắt dịch chuyển ngay ở Pha B:</strong> Khi <code>/api/bookings/my</code> rơi từ <code>90,7%</code> xuống <code>0,9%</code>, thông lượng chung tăng 7,4 lần khiến <code>/api/audit/summary</code> (vẫn chiếm 2% lưu lượng) giờ chạy <code>448</code> lần thay vì <code>60</code> và lập tức leo lên ngôi <code>#1</code> với <strong><code>98,3%</code></strong> thời gian CSDL (<code>p99 = 15,3 ms</code>)! Sprint tiếp theo của bạn đã có mục tiêu số 2 rõ ràng — và từ truy vấn đơn lẻ chậm ở bài này, <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-3-n-cong-1">Bài 8.3 (Truy vấn N+1 trong Prisma và JPA)</a> sẽ đi tiếp tới kiểu lỗi nơi từng câu SQL chạy <code>0,1 ms</code> nhưng bị ORM bắn 101 lần cho một trang danh sách!</li>
</ol>

<p>Ghim quy trình <strong>4 bước khoanh vùng truy vấn chậm dưới tải</strong> nối liền cả bốn nguồn tín hiệu:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1 · Khoanh route</span><span class="lz-t">Xem HTTP <code>p95/p99</code></span><span class="lz-d">Xác định endpoint nào vỡ SLO và kiểm tra CPU Node/JVM vẫn rảnh (khẳng định nút thắt nằm ở CSDL).</span></div>
<div class="lz-step"><span class="lz-k">Bước 2 · Xếp hạng DB</span><span class="lz-t">Soi <code>pg_stat_statements</code></span><span class="lz-d">Dùng reset (staging riêng) hoặc Snapshot-Delta (prod/dùng chung), xếp theo <code>total_exec_time</code> + số trang 8 KB để bắt mẫu SQL #1.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3 · Tách thời gian</span><span class="lz-t">So ORM với DB</span><span class="lz-d">Nếu thời gian phía ORM lớn hơn hẳn <code>mean_exec_time</code> trong DB, kiểm tra ngay hàng đợi pool (ai đang giữ pool?) hoặc RTT mạng.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4 · Bắt kế hoạch</span><span class="lz-t"><code>auto_explain</code> / <code>EXPLAIN</code></span><span class="lz-d">Đọc kế hoạch từ <code>auto_explain</code> (ngưỡng hợp lý + <code>log_timing=off</code>) hoặc <code>EXPLAIN (ANALYZE, BUFFERS)</code>, sửa 1 thứ, reset/trừ hiệu, đo lại.</span></div>
</div>

<h3>7. Nếu… thì sao? Góc kẻ xấu và sự cố thật</h3>
<p>Trước khi động vào cấu hình log trên một máy chủ đang chạy, hãy trả lời trước bốn tình huống &quot;nếu… thì sao?&quot; này:</p>
<ul>
  <li><strong>Nếu bật <code>auto_explain.log_min_duration = 0</code> hoặc <code>spring.jpa.show-sql = true</code> trên production đúng giờ cao điểm thì sao?</strong> Như Demo 2 vừa đo thật, <code>min=0, timing=on</code> bóp mất <strong>92,1%</strong> TPS và xả hàng MB mỗi giây ra đĩa. Trên một VPS đơn như <code>cuongthai.com</code> (nơi đĩa từng tụt còn 1,8 GB ngày 18/08/2026), chính hệ thống log sẽ giết nốt CSDL bằng lỗi hết đĩa.</li>
  <li><strong>Nếu có một job nền hay lượt test khác chạy chồng lên khung đo tải staging thì sao?</strong> Đúng như bài học thật của <code>cuongthai.com</code> khi suýt ghi nhận sai lỗi <code>Upstream stream ended without a terminal response event</code> là &quot;model hỏng&quot; trước khi phát hiện có phép đo khác chạy chồng, bất kỳ cron job nào chạy xen vào staging cũng làm bẩn bảng <code>pg_stat_statements</code>. Luôn thông báo khung giờ đo và kiểm tra <code>pg_stat_activity</code> trước khi bắt đầu.</li>
  <li><strong>Góc kẻ xấu 1 — Tấn công khuếch đại log làm đầy đĩa (Log-amplification DoS):</strong> Kẻ xấu chỉ cần dò ra một endpoint tìm kiếm hoặc lọc dữ liệu chạy quét bảng vượt ngưỡng <code>log_min_duration_statement</code> / <code>auto_explain</code> (vd 50 ms) rồi bắn liên tục. Mỗi request không chỉ đốt CPU CSDL (bạn sẽ học kỹ cơ chế phòng thủ ở <a href="/courses/ddos-protection">/courses/ddos-protection</a>) mà còn ép PostgreSQL ghi kế hoạch dài hàng kilobyte ra ổ cứng liên tục cho tới khi <code>/var/log</code> hoặc ổ dữ liệu đầy cứng! <strong>Cách phòng:</strong> Luôn đặt <code>auto_explain.sample_rate</code> (vd <code>0.05</code>&ndash;<code>0.1</code>), giới hạn xoay vòng log (<code>log_rotation_size</code>, <code>log_truncate_on_rotation = on</code>), tách phân vùng log nếu có thể, đặt <code>statement_timeout</code> và giới hạn tần suất (rate limit) trên các route tìm kiếm.</li>
  <li><strong>Góc kẻ xấu 2 — Lộ dữ liệu cá nhân (PII) và khoá bí mật qua log truy vấn chậm:</strong> Bật <code>log_min_duration_statement</code>, <code>auto_explain</code> hay in <code>e.params</code> của Prisma / tham số bind của Hibernate sẽ đổ thẳng email, số điện thoại, mã đặt lại mật khẩu hay token tra cứu vào tệp log văn bản thuần rồi đẩy ra dịch vụ gom log bên thứ ba. <strong>Cách phòng:</strong> Trên PostgreSQL đặt <code>log_parameter_max_length = 0</code> (hoặc giới hạn thật nhỏ) khi đẩy log ra ngoài; trong Prisma <strong>tuyệt đối không</strong> in <code>e.params</code> trên production; trong Hibernate không bật <code>org.hibernate.orm.jdbc.bind=TRACE</code> trên production.</li>
  <li><strong>Sự cố thật nhắc nhở kỷ luật chẩn đoán CSDL dưới tải:</strong>
    <ul>
      <li><strong>GitLab.com (31/01/2017):</strong> Tải spam khiến bản sao CSDL bị trễ nặng; trong lúc xử lý vội vã dưới áp lực, kỹ sư xoá nhầm thư mục dữ liệu trên máy <em>chính</em> vì tưởng là máy phụ, lại gặp các bản sao lưu đều hỏng nên phải phục hồi từ bản chụp LVM của staging — mất khoảng sáu giờ dữ liệu (<a href="https://about.gitlab.com/blog/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">Postmortem GitLab</a>). Bài học: chuẩn bị và thử trước sẵn bộ câu truy vấn chẩn đoán chỉ-đọc (<code>pg_stat_statements</code>, <code>pg_stat_activity</code>, cấu hình <code>auto_explain</code> an toàn) <em>trước khi</em> có sự cố để không ai phải thao tác ứng biến nguy hiểm lúc hoảng loạn.</li>
      <li><strong>Cloudflare (18/11/2025):</strong> Thay đổi quyền truy cập CSDL ClickHouse lúc 11:05 UTC làm truy vấn sinh &quot;feature file&quot; của Bot Management trả ra dòng trùng, phình tệp vượt trần cấp phát trước 200 feature trong proxy lõi FL2 viết bằng Rust (lỗi <code>unwrap()</code> làm nổ 5xx từ 11:20 UTC tới khi lưu lượng lõi gần bình thường lúc 14:30 UTC; <a href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">Postmortem Cloudflare</a>). Bài học: khi soi <code>pg_stat_statements</code>, đừng chỉ nhìn mỗi <code>total_exec_time</code> — hãy theo dõi cả cột <code>rows</code> trên mỗi lượt gọi (<code>rows / calls</code>), vì số dòng trả về đột ngột tăng gấp đôi là tín hiệu báo động sớm trước khi bộ nhớ ứng dụng hay proxy phía sau vỡ trận!</li>
    </ul>
  </li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Chẩn đoán sự cố truy vấn chậm bằng thao tác phá huỷ hoặc bỏ quên log tham số.</strong> Không bao giờ chạy <code>EXPLAIN ANALYZE</code> trên câu <code>UPDATE</code>/<code>DELETE</code> mà quên bọc trong <code>BEGIN; ... ROLLBACK;</code>, không tự ý gọi <code>pg_stat_statements_reset()</code> trên production dùng chung khi chưa hỏi cả đội, và không bao giờ để quên <code>e.params</code> hay <code>log_min_duration = 0</code> sau khi đóng ticket gỡ lỗi. Mọi thay đổi ngưỡng tạm thời đều phải ghi vào ticket kèm bước trả lại cấu hình cũ.</p></div>

<h3>8. Ở công ty làm thế nào</h3>
<p>Ở các công ty phần mềm (từ đội outsourcing tới đội sản phẩm chạy nhiều dịch vụ), việc săn truy vấn chậm không bao giờ là chuyện SSH bừa vào production rồi bật log lung tung. Quy trình chuẩn gồm bốn chặng rõ ràng:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Kế hoạch đo staging có duyệt &amp; tiêu chí SLO</div><div class="lz-nsub">Viết kế hoạch đo tải ngắn (route mục tiêu, cỡ dữ liệu staging sát thật, ngưỡng đạt/không đạt lấy từ SLO như <code>p95 &lt; 100 ms</code>, lỗi <code>&lt; 0,5%</code>), xin Tech Lead duyệt và báo khung giờ chạy trên nhóm chat để không ai chạy job chồng chéo.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Chốt mốc nền (Reset hoặc Snapshot-Delta)</div><div class="lz-nsub">Làm ấm staging, chạy <code>SELECT pg_stat_statements_reset();</code> (hoặc chụp bảng <code>T1</code> nếu CSDL dùng chung), chạy k6 và xuất Top 10 truy vấn theo <code>total_exec_time</code> + <code>shared_blks_hit + read</code> cạnh ORM slow log và <code>auto_explain</code> (<code>log_timing=off</code>, <code>sample_rate=0.1</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Sửa đúng 1 thứ, đo lại và gửi báo cáo trước/sau</div><div class="lz-nsub">Sửa ĐÚNG MỘT thủ phạm hàng đầu (trên production tạo chỉ mục bằng <code>CREATE INDEX CONCURRENTLY</code>), reset hoặc trừ hiệu thống kê, chạy lại đúng kịch bản k6 đó và đính bảng trước/sau (HTTP RPS, <code>p95</code>, DB <code>total_exec_time</code>, số trang/lượt) vào PR cho Tech Lead duyệt.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Smoke perf trong CI &amp; canh thoái lui mỗi bản phát hành</div><div class="lz-nsub">Giữ bài smoke perf nhẹ trong CI, theo dõi biến động <code>pg_stat_statements</code> theo từng bản phát hành trên Grafana/Prometheus, và đưa luật review chặn tuyệt đối <code>show-sql=true</code>, log <code>e.params</code> hay <code>log_min_duration=0</code> lọt lên production.</div></div></div>
</div>

<h3>9. Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] &quot;Em bật slow query log của PostgreSQL ở mức <code>200 ms</code> và cả ngày chỉ thấy đúng một câu báo cáo quản trị chạy <code>1,2 giây</code>. Vậy có kết luận được phần còn lại của CSDL đang khoẻ không?&quot;</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Không thể kết luận vậy ạ. Slow query log chỉ bắt các lần chạy đơn lẻ vượt ngưỡng <code>200 ms</code>, nên hoàn toàn mù trước lỗi &quot;nghìn vết cắt nhỏ&quot; — một câu truy vấn mất <code>15 ms</code> nhưng chạy 1.000 lần mỗi giây sẽ đốt trọn 15 giây CPU mỗi giây mà không để lại một dòng nào trong slow log (như Demo 1: <code>Q_HOT</code> có 0 dòng slow log nhưng ăn 99,1% thời gian CSDL). Em sẽ kiểm ngay <code>pg_stat_statements</code> xếp theo <code>total_exec_time DESC</code> kèm tổng số trang buffer chạm vào.</li>
      <li><em>Câu hỏi đào sâu &quot;Vì sao?&quot;:</em> &quot;Sao không hạ thẳng <code>log_min_duration_statement = 0</code> để slow log bắt luôn mấy câu <code>15 ms</code> đó?&quot; &rarr; Ghi log mọi câu lệnh gây nghẽn khoá ống log và xả đĩa khổng lồ, đánh tụt TPS và có thể làm đầy ổ đĩa production; muốn xem tổng thể hãy dùng <code>pg_stat_statements</code>, còn nếu cần mẫu dưới ngưỡng thì dùng lấy mẫu (<code>log_min_duration_sample</code> + <code>log_statement_sample_rate</code>).</li>
      <li><em>Lỗi hay gặp:</em> Trả lời &quot;Slow log trống nghĩa là CSDL ổn&quot; hoặc đề xuất đặt ngưỡng <code>0</code> vĩnh viễn.</li>
    </ul>
  </li>
  <li><strong>[Junior · 1&ndash;2 năm] &quot;Trong lần load test trên staging, em thêm chỉ mục rồi chạy lại k6. <code>p95</code> phía khách giảm từ 150 ms xuống 12 ms, nhưng mở <code>pg_stat_statements</code> vẫn thấy đúng câu SQL đó đứng #1 chiếm 92% tổng thời gian. Chuyện gì xảy ra?&quot;</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Vì <code>pg_stat_statements</code> cộng dồn liên tục từ lúc bật máy chủ hoặc lần reset gần nhất — mình đã quên cô lập hai khung đo! Tổng thời gian lớn của lần chạy chậm trước khi có chỉ mục vẫn nằm nguyên trong bộ đếm, che khuất con số siêu nhỏ của lần chạy mới (đúng như Demo 1 Pha 2A). Trên staging riêng em sẽ làm ấm cache rồi gọi <code>SELECT pg_stat_statements_reset();</code> trước mỗi lần đo; còn trên staging dùng chung hoặc production em sẽ chụp bảng <code>T1</code> trước khi chạy và lấy hiệu <code>T2 &minus; T1</code> (Snapshot-Delta) để không xoá thống kê của đồng đội và Prometheus.</li>
      <li><em>Câu hỏi đào sâu &quot;Vì sao?&quot;:</em> &quot;Có chỉ số nào trong <code>pg_stat_statements</code> mà Snapshot-Delta (<code>T2 &minus; T1</code>) không trừ ra được không?&quot; &rarr; Cột <code>max_exec_time</code> (và <code>min_exec_time</code>), vì đó là mốc đỉnh chứ không phải bộ đếm cộng dồn; Snapshot-Delta tính chuẩn xác <code>dCalls</code>, <code>dTotal</code>, <code>dMean</code>, <code>dBlks</code>, còn muốn biết <code>max</code> riêng của lượt mới thì cần reset trên staging riêng hoặc đọc log/APM theo khung giờ.</li>
      <li><em>Lỗi hay gặp:</em> Tưởng chỉ mục không ăn rồi vội sửa lại SQL mà quên kiểm <code>EXPLAIN</code> hoặc không biết <code>pg_stat_statements</code> là bộ đếm cộng dồn.</li>
    </ul>
  </li>
  <li><strong>[Mid-level] &quot;Đội muốn bật <code>auto_explain</code> trên production để bắt kế hoạch thực thi thật của các câu truy vấn chậm. Bạn sẽ cấu hình cụ thể thế nào và cần tránh bẫy nào?&quot;</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Trước hết nạp <code>auto_explain</code> vào <code>shared_preload_libraries</code> trong một khung bảo trì có kế hoạch (cần restart một lần; liệt kê danh sách không gộp thành một chuỗi có dấu phẩy). Đặt ngưỡng <code>auto_explain.log_min_duration</code> hợp lý (vd <code>200ms</code>&ndash;<code>500ms</code> cho OLTP web, tuyệt đối không để <code>0</code>), bật <code>log_analyze = on</code> và <code>log_buffers = on</code>, nhưng <strong>bắt buộc tắt <code>auto_explain.log_timing = off</code></strong> và đặt <strong><code>auto_explain.sample_rate = 0.05</code>&ndash;<code>0.1</code></strong> để chi phí đo đồng hồ từng nút không giết thông lượng (Demo 2 đo được <code>min=0, timing=on</code> làm TPS tụt tới 92,1%). Đồng thời rà <code>log_parameter_max_length</code> để tránh lộ PII và giới hạn xoay vòng log chống đầy đĩa.</li>
      <li><em>Câu hỏi đào sâu &quot;Vì sao?&quot;:</em> &quot;Tại sao đã đặt ngưỡng cao <code>500ms</code> rồi mà <code>log_analyze = on</code> vẫn tốn CPU trên các câu nhanh 0,2 ms?&quot; &rarr; Vì PostgreSQL không thể biết trước một câu sẽ chạy bao lâu trước khi nó chạy xong, nên vẫn phải gắn bộ đo vào mọi câu được lấy mẫu ngay lúc bắt đầu — đó là lý do phải luôn kết hợp <code>sample_rate</code> nhỏ và <code>log_timing = off</code>.</li>
      <li><em>Lỗi hay gặp:</em> Bật <code>log_analyze = on</code> mà quên mất <code>log_timing</code> mặc định là <code>on</code>, hoặc đặt <code>log_min_duration = 0</code>.</li>
    </ul>
  </li>
  <li><strong>[Senior / SRE · 3+ năm] &quot;Log chậm của Prisma báo <code>GET /api/rooms/:id</code> mất tới <code>120 ms</code> vào giờ cao điểm, trong khi <code>pg_stat_statements</code> của PostgreSQL báo đúng câu tra khoá chính đó trung bình chỉ <code>0,1 ms</code>. Bạn giải thích độ vênh 1.200 lần này thế nào và khoanh vùng ra sao?&quot;</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Đồng hồ của ORM/Prisma bấm ở phía ứng dụng (gồm chờ suất kết nối trong pool + tuần tự hoá + RTT mạng + thực thi trong DB), còn <code>pg_stat_statements</code> chỉ đo riêng phần chạy trong nhân PostgreSQL. Khi một câu tra khoá chính 0,1 ms bị báo 120 ms ở ORM, bản thân câu SQL đó gần như chắc chắn không chậm — mà đang <strong>xếp hàng chờ kết nối pool</strong> do một truy vấn chậm/N+1 khác chiếm hết bể kết nối (giống hệt Demo 3: <code>/api/rooms/:id</code> chờ pool 7,15 ms vì <code>/api/bookings/my</code> ôm 90,7% thời gian DB), hoặc bị nghẽn event loop phía Node.js làm trễ callback, hoặc nghẽn mạng. Em sẽ đo tách riêng thời gian chờ pool, soi <code>pg_stat_statements</code> theo <code>total_exec_time</code> để bắt kẻ chiếm pool, kiểm <code>pg_stat_activity</code> xem <code>wait_event</code> và <code>idle in transaction</code>, đồng thời gắn comment <code>/* route=... rid=... */</code> để khớp thẳng hai phía log.</li>
      <li><em>Câu hỏi đào sâu &quot;Vì sao?&quot;:</em> &quot;Nếu gắn <code>/* rid=... */</code> khác nhau vào mỗi request, liệu bảng <code>pg_stat_statements</code> (mặc định 5.000 dòng) có bị phình nổ không?&quot; &rarr; Không, vì PostgreSQL bỏ qua chú thích SQL khi băm <code>queryid</code> nên mọi request vẫn gom gọn vào một dòng duy nhất (cột <code>query</code> chỉ giữ mẫu comment của lần chạy đầu tiên; muốn truy từng request cụ thể thì đọc ở slow log hoặc <code>auto_explain</code>).</li>
      <li><em>Lỗi hay gặp:</em> Đổ oan cho PostgreSQL xử lý chậm câu tra khoá chính, hoặc vội tăng cỡ connection pool thay vì tìm truy vấn đang giữ pool quá lâu.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li><strong>Chạy cả ba demo trên máy bạn tại <code>127.0.0.1</code></strong> (cần <code>cong-cu/pg-tam.mjs</code> đã dựng ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Bài 0.3</a>):<br>
  <code>node chay/perf-8-2-tim-cham/01-total-vs-max-va-reset-stat.mjs</code><br>
  <code>node chay/perf-8-2-tim-cham/02-auto-explain-nguong-va-chi-phi.mjs</code><br>
  <code>node chay/perf-8-2-tim-cham/03-api-orm-log-noi-voi-pg-stat.mjs</code></li>
  <li><strong>Tự kiểm chứng cái giá ẩn của <code>log_timing = on</code> dù log bằng 0 KB (Demo 2):</strong> Trong tệp <code>chay/perf-8-2-tim-cham/02-auto-explain-nguong-va-chi-phi.mjs</code>, tạm thêm một cấu hình thứ 6 vào mảng <code>configs</code> với <code>log_min_duration = &#39;50ms&#39;</code>, <code>log_analyze = on</code>, <code>log_timing = on</code> và <code>sample_rate = 1</code> (không lấy mẫu, bật timing, ngưỡng cao). Chạy lại để thấy TPS tụt bao nhiêu phần trăm <em>dù cột Log sinh vẫn là 0,0 KB</em>! Sau khi ghi nhận thì khôi phục tệp như cũ.</li>
  <li><strong>Nhìn trước nút thắt số 2 sau khi sửa nút thắt số 1 (Demo 3):</strong> Xem lại Pha B của <code>chay/perf-8-2-tim-cham/03-api-orm-log-noi-voi-pg-stat.mjs</code> nơi <code>/api/audit/summary</code> vọt lên chiếm <code>98,3%</code> thời gian DB. Kiểm tra vì sao điều kiện <code>WHERE note LIKE &#39;%AUDIT-FLAG%&#39;</code> quét cả bảng và ghi vào <code>perf-log.md</code> (từ <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-4-lab">Lab 0</a>) lý do B-tree thường không tăng tốc được mẫu có dấu <code>%</code> ở đầu (gợi ý: GIN trigram <code>pg_trgm</code> hoặc tách cột cờ boolean + chỉ mục bán phần).</li>
  <li><strong>Cập nhật sổ đo <code>perf-log.md</code> cho Bài 8.2:</strong> Lưu bảng số đo chạy trên máy bạn từ Demo 1 (TPS trước/sau + sự sai lệch 2A so với Snapshot-Delta 2B), Demo 2 (bảng TPS và MB log của 5 cấu hình) và Demo 3 (so sánh <code>poolWait</code> phía ORM với <code>mean_exec_time</code> phía DB trên <code>/api/rooms/:id</code>).</li>
</ol>
<p><strong>Đạt khi:</strong> Cả ba kịch bản thoát với mã <code>0</code> không còn tiến trình PostgreSQL tạm nào chạy nền, bạn tự quan sát được độ sụt TPS của <code>log_timing = on</code> ở Bước 2 khi 0 KB log được ghi, và <code>perf-log.md</code> có đủ bảng số đo trước/sau trên máy của bạn.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">total_exec_time (Tổng thời gian thực thi)</span><span class="v">Tổng số mili-giây PostgreSQL đã bỏ ra để chạy một mẫu truy vấn chuẩn hoá qua mọi lượt gọi (<code>calls &times; mean_exec_time</code>) — thước đo xếp hạng số 1 dưới tải.</span></div>
  <div class="kv"><span class="k">max_exec_time (Thời gian thực thi lớn nhất)</span><span class="v">Lần chạy đơn lẻ chậm nhất ghi nhận từ lần reset gần nhất — hữu ích để soi gai độ trễ nhưng rất dễ đánh lạc hướng nếu dùng một mình để chọn thứ cần tối ưu.</span></div>
  <div class="kv"><span class="k">pg_stat_statements_reset() (Đặt lại thống kê truy vấn)</span><span class="v">Hàm xoá sạch bộ đếm của <code>pg_stat_statements</code>; dùng trước mỗi lần đo trên staging riêng, tránh gọi bừa trên production dùng chung.</span></div>
  <div class="kv"><span class="k">Snapshot-Delta (T2 &minus; T1 — Chụp ảnh lấy hiệu)</span><span class="v">Chụp bộ đếm <code>pg_stat_statements</code> trước và sau khung đo tải rồi lấy hiệu ghép theo <code>(userid, dbid, toplevel, queryid)</code> trên PG 14+ — cách cô lập số liệu an toàn cho DB dùng chung.</span></div>
  <div class="kv"><span class="k">auto_explain.log_min_duration (Ngưỡng tự ghi kế hoạch)</span><span class="v">Ngưỡng thời gian (ms) để PostgreSQL tự ghi kế hoạch thực thi thật của câu truy vấn chậm vào tệp log máy chủ; giá trị <code>-1</code> để tắt.</span></div>
  <div class="kv"><span class="k">auto_explain.log_timing &amp; sample_rate (Đo giờ từng nút &amp; tỉ lệ lấy mẫu)</span><span class="v">Hai tham số quyết định chi phí của <code>auto_explain</code>: luôn tắt <code>log_timing = off</code> và giữ <code>sample_rate</code> nhỏ (<code>0.05</code>&ndash;<code>0.1</code>) dưới tải cao.</span></div>
  <div class="kv"><span class="k">SQL Comment Tagging (Gắn thẻ chú thích SQL / sqlcommenter)</span><span class="v">Thêm <code>/* route=... rid=... */</code> đầu câu SQL từ ORM để lần ngược về endpoint và request mà không phá vỡ cơ chế gom nhóm của <code>pg_stat_statements</code>.</span></div>
  <div class="kv"><span class="k">Pool Wait vs DB Execution (Chờ bể kết nối vs Thực thi trong CSDL)</span><span class="v">Khoảng thời gian request xếp hàng chờ kết nối rảnh trong app so với thời gian PostgreSQL thực sự chạy SQL — lộ rõ khi đặt log ORM cạnh <code>pg_stat_statements</code>.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Dưới tải, luôn xếp <code>pg_stat_statements</code> theo <strong><code>total_exec_time DESC</code></strong> (kèm tổng số trang 8 KB đốt), không bao giờ chỉ tin vào <code>max_exec_time</code> hay slow query log: trong Demo 1, <code>Q_HOT</code> có <strong>0 dòng</strong> trong slow log <code>25 ms</code> nhưng lại chiếm <strong>99,1%</strong> thời gian CSDL (<code>16.945,0 ms</code>, <code>4.057.050</code> trang), còn <code>Q_RARE</code> (<code>46,38 ms</code> max) chỉ chiếm <code>0,8%</code>.</li>
  <li>Luôn cô lập thống kê giữa các lần đo tải: quên gọi <code>pg_stat_statements_reset()</code> ở Demo 1 Pha 2A khiến <code>Q_HOT</code> vẫn đứng giả ở <code>#1</code> (<code>95,4%</code>) dù TPS vừa tăng <strong>42,6 lần</strong>; hãy reset trên staging riêng, còn trên staging dùng chung hoặc production hãy dùng <strong>Snapshot-Delta (<code>T2 &minus; T1</code>)</strong>.</li>
  <li>Cấu hình <code>auto_explain</code> có kiểm soát: ngưỡng hợp lý (<code>50ms</code> ở lab / <code>200&ndash;500ms</code> ở prod) + <code>log_buffers = on</code> + <strong><code>log_timing = off</code></strong> + <strong><code>sample_rate = 0.05&ndash;0.1</code></strong> giữ nguyên thông lượng trong Demo 2, còn đặt <code>min=0, timing=off</code> làm tụt <strong>76,8%</strong> TPS (xả <code>12,82 MB / 2s</code>) và <code>min=0, timing=on</code> đánh sập tới <strong>92,1%</strong> TPS (chậm hơn <code>12,6 lần</code>).</li>
  <li>Với Prisma, chỉ lọc ghi câu chậm qua <code>$on(&#39;query&#39;)</code> (không in <code>e.params</code> trên production); với Spring Boot / Hibernate, giữ <code>spring.jpa.show-sql=false</code> và dùng <code>LOG_QUERIES_SLOWER_THAN_MS</code> kết hợp <code>hibernate.use_sql_comments=true</code>.</li>
  <li>Đặt log chậm ORM cạnh <code>pg_stat_statements</code> vạch trần ngay lỗi xếp hàng chờ pool: trong Demo 3, <code>/api/rooms/:id</code> chạy <code>0,00 ms</code> trong PostgreSQL nhưng chờ pool tới <code>7,15 ms</code> sau lưng <code>/api/bookings/my</code>; thêm đúng một chỉ mục kéo HTTP RPS tăng <strong>7,4 lần</strong>, hạ tổng <code>p95</code> <strong>9,7 lần</strong> (<code>15,5 &rarr; 1,6 ms</code>) và kéo <code>p95</code> của riêng <code>/api/rooms</code> từ <code>8,6 &rarr; 1,4 ms</code>.</li>
  <li>Bảo vệ hệ thống log production trước hai rủi ro: <strong>lộ dữ liệu cá nhân</strong> (<code>log_parameter_max_length = 0</code>, không in tham số ORM) và <strong>tấn công làm đầy đĩa</strong> (lấy mẫu, xoay vòng log, <code>statement_timeout</code>).</li>
</ul>

<a class="link-card" href="https://www.postgresql.org/docs/current/pgstatstatements.html" target="_blank" rel="noopener">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Docs — pg_stat_statements</span><span class="lc-sub">Tài liệu chính thức về các cột total_exec_time, max_exec_time, shared_blks_hit/read, pg_stat_statements.max và hàm pg_stat_statements_reset().</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức PostgreSQL</span><span class="lc-sub">Hướng dẫn gốc về auto_explain (log_min_duration, log_timing, sample_rate), log_min_duration_statement và log_parameter_max_length.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/pgbench.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Docs — pgbench</span><span class="lc-sub">Cách tạo tải hỗn hợp nhiều tệp SQL có trọng số (-f file@weight) để tự kiểm chứng công cụ tìm truy vấn chậm trên máy lab.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Monitoring Distributed Systems</span><span class="lc-sub">Cách bốn tín hiệu vàng kết nối độ trễ, lưu lượng, lỗi và bão hoà giữa tầng API và tầng cơ sở dữ liệu.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">GitLab Blog — Postmortem sự cố CSDL 31/01/2017</span><span class="lc-sub">Bài học thật về việc chuẩn bị sẵn bộ truy vấn chẩn đoán chỉ-đọc và sao lưu đã kiểm chứng trước khi sự cố xảy ra.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog — Postmortem sự cố 18/11/2025</span><span class="lc-sub">Vì sao theo dõi thêm số dòng trả về mỗi lượt truy vấn (rows/calls) giúp phát hiện sớm biến động bất thường trước khi vỡ giới hạn tầng sau.</span></span>
</a>
</div>
`,
    },
    {
      title: "8.3 — N+1 queries in Prisma and JPA|||8.3 — Truy vấn N+1 trong Prisma và JPA",
      slug: "perf-8-3-n-cong-1",
      type: "LESSON",
      isFreePreview: true,
      description: "Đo thật hậu quả N+1 (101 truy vấn/trang) dưới tải mô hình mở và độ trễ mạng nội bộ, so sánh Prisma include/select và JPA JOIN FETCH/@EntityGraph/@BatchSize, đo lỗi nạp quá nhiều và vụ nổ tích Đề-các, và viết test tự động đếm số SQL mỗi request bằng AsyncLocalStorage.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 8 &middot; Lesson 8.3 &middot; The database under load</span>
<h2>One list page quietly fires 101 queries — and fetching too much breaks your API just as hard</h2>
<p class="lead">In <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-1-neu-da-hoc-pg">Lesson 8.1</a> and <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-2-tim-cham">Lesson 8.2</a> you learned to spot slow queries with <code>EXPLAIN (ANALYZE, BUFFERS)</code> and <code>pg_stat_statements</code>. Yet one of the nastiest database killers never trips a 100 ms slow-query log at all: <strong>N+1 queries</strong>, where every single SQL statement runs in 8 microseconds on a proper primary-key index, but one list page fires 101 of them. In this lesson you will measure N+1 against real PostgreSQL 14 under Open-model load and simulated VPC round-trip time — watching a modest 55 req/s workload blow up to <code>p95 = 855.8 ms</code> and collapse <strong>276.1&times;</strong> down to <code>3.1 ms</code> once fixed (Demo 1) — compare how <strong>Prisma</strong> (<code>include</code>, <code>select</code>, <code>relationLoadStrategy</code>) and <strong>JPA/Hibernate</strong> (<code>JOIN FETCH</code>, <code>@EntityGraph</code>, <code>@BatchSize</code>, DTO projections) generate SQL, prove why <strong>over-fetching and Cartesian <code>JOIN FETCH</code> explosions</strong> make 1 SQL query <strong>174.7&times; slower</strong> than 3 batched queries (Demo 2), and build a live <code>node:test</code> + <code>AsyncLocalStorage</code> query-budget guard that blocks N+1 regressions before code ever merges (Demo 3).</p>

<h3>1. How one list page turns into 101 queries — and the &quot;10 ms on my laptop&quot; illusion (Demo 1)</h3>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/api-design/learn?lessonSlug=api-3-4-sap-xep">API Design 3.4 — Sorting, sparse fieldsets and embedding relations</a> (and introduced for individual stacks in <a href="/courses/prisma-orm/learn?lessonSlug=pr-9-2-n-cong-1">Prisma 9.2 — N+1 in every shape</a>, <a href="/courses/spring-boot/learn?lessonSlug=sb-7-1-n-cong-1">Spring Boot 7.1 — The N+1 problem: detecting and fixing</a>, and <a href="/courses/nodejs/learn?lessonSlug=nodejs-7-4-quan-he-va-n-plus-1">Node.js 7.4 — Relations and the N+1 trap</a>): what N+1 means conceptually, why an API offers <code>include</code> and <code>fields</code> from an allowlist, and the basic difference between looping queries versus batching. Here we do <strong>not</strong> repeat those introductions — we measure how N+1 behaves <strong>under concurrent Open-model load and real network round-trip latency</strong> on PostgreSQL 14, dissect the exact Prisma and JPA mechanisms side by side, prove how over-fetching hurts just as badly, and automate per-request SQL counting in CI.</p></div>

<p><strong>Need a 30-second refresher?</strong> An <strong>N+1 query bug</strong> happens when your endpoint executes <strong>1</strong> query to load a list of <code>N</code> parent rows (say 100 LabFlow maintenance tickets), and then fires <strong>N</strong> additional queries — one per row — to load a related record (each ticket&#39;s lab room). One page of 100 items becomes <code>1 + 100 = 101</code> database round-trips. If the page also loads an assignee and a device count per ticket inside the loop, one HTTP request silently explodes into <code>1 + 100 + 100 + 100 = 301</code> SQL queries.</p>

<p>Picture our <strong>lunchtime pho shop</strong> again. A tour bus of 100 guests orders 100 bowls of pho, each needing a side dish of sliced lime and chili. With <strong>N+1</strong>, one waiter brings all 100 bowls, then walks back and forth between the dining room and the kitchen <strong>100 separate times</strong>, carrying a single lime slice per trip. When the restaurant is empty and the kitchen door is two steps away (your laptop&#39;s <code>127.0.0.1</code>), running 100 tiny trips feels fast — barely 10 ms. Put the kitchen across the courtyard (a managed database with 0.5&ndash;1 ms network round-trip time) and fill the dining room with 55 tables ordering at once, and the kitchen doorway jams solid.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Naive N+1</span><span class="lz-t">1 + 100 = 101 round-trips</span><span class="lz-d">1 query loads 100 tickets, then 100 sequential <code>WHERE id = $1</code> lookups pay network RTT, protocol parsing, and pool checkouts 100 extra times.</span></div>
<div class="lz-step"><span class="lz-k">Batch IN (Prisma / @BatchSize)</span><span class="lz-t">2 constant round-trips</span><span class="lz-d">1 query loads 100 tickets; app deduplicates room IDs and runs 1 <code>WHERE id IN (...)</code> query; stitches in RAM with a <code>Map</code>. Always 2 queries whether N=5 or N=100.</span></div>
<div class="lz-step"><span class="lz-k">Single JOIN (JOIN FETCH / EntityGraph)</span><span class="lz-t">1 round-trip</span><span class="lz-d">1 SQL <code>JOIN</code> returns ticket + room columns together. Saves one network RTT — great for <code>@ManyToOne</code>, dangerous when joining multiple <code>@OneToMany</code> collections (Demo 2).</span></div>
</div>

<p>Let us measure all three strategies on real <strong>PostgreSQL 14</strong> with <code>pg_stat_statements</code> enabled, a 6-connection pool, and LabFlow&#39;s maintenance-ticket tables (80 lab rooms, 2,000 tickets, properly indexed on <code>lab_tickets(created_at DESC, id DESC)</code> and primary keys). Notice that <strong>every single query hits an index</strong> — this is a pure N+1 test with zero missing-index noise. <em>Note: all three demos in this lesson require <code>cong-cu/pg-tam.mjs</code> from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Lesson 0.3 — Building the lab</a> (create the <code>cong-cu/</code> folder from that lesson first).</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-8-3-n-cong-1/01-n-cong-1-duoi-tai.mjs (core route excerpt)</span>
<span class="tok-comment">// Requires cong-cu/pg-tam.mjs from Lesson 0.3 (perf-0-3-cai-lab) and ./pg-wire.mjs</span>
if (u.pathname === &#39;/n1&#39;) {
  const tickets = await pool.query(
    &#96;SELECT id, room_id, title, priority, status, created_at FROM lab_tickets ORDER BY created_at DESC, id DESC LIMIT &#36;{limit}&#96;
  );
  data = [];
  for (const t of tickets) {
    <span class="tok-comment">// 100 sequential round-trips — identical to a manual loop or lazy-loading getter</span>
    const [room] = await pool.query(
      &#96;SELECT id, code, building, manager_name FROM lab_rooms WHERE id = &#36;{Number(t.room_id)}&#96;
    );
    data.push({ ...t, room });
  }
} else if (u.pathname === &#39;/batch&#39;) {
  <span class="tok-comment">// 2 SQL queries: matches Prisma default include and Hibernate @BatchSize</span>
  const tickets = await pool.query(
    &#96;SELECT id, room_id, title, priority, status, created_at FROM lab_tickets ORDER BY created_at DESC, id DESC LIMIT &#36;{limit}&#96;
  );
  const roomIds = [...new Set(tickets.map((t) =&gt; Number(t.room_id)))];
  const rooms = await pool.query(
    &#96;SELECT id, code, building, manager_name FROM lab_rooms WHERE id IN (&#36;{roomIds.join(&#39;,&#39;)})&#96;
  );
  const roomMap = new Map(rooms.map((r) =&gt; [r.id, r]));
  data = tickets.map((t) =&gt; ({ ...t, room: roomMap.get(t.room_id) }));
} else if (u.pathname === &#39;/join&#39;) {
  <span class="tok-comment">// 1 SQL query: matches JPA JOIN FETCH / @EntityGraph / Prisma relationLoadStrategy: &#39;join&#39;</span>
  const rows = await pool.query(
    &#96;SELECT t.id, t.room_id, t.title, t.priority, t.status, t.created_at,
            r.code AS room_code, r.building AS room_building, r.manager_name AS room_manager
     FROM lab_tickets t JOIN lab_rooms r ON r.id = t.room_id
     ORDER BY t.created_at DESC, t.id DESC LIMIT &#36;{limit}&#96;
  );
  <span class="tok-comment">// map flat JOIN rows into { ...ticket, room: { ... } }</span>
}</code></pre>

<p>Run Demo 1 locally (finishes in ~6 seconds):</p>
<pre><code class="language-bash">node chay/perf-8-3-n-cong-1/01-n-cong-1-duoi-tai.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, PostgreSQL 14.19, one run — numbers on your machine will differ):</p>

<div class="out">=== DEMO 1: 1 TRANG DANH SACH (100 DONG) = 101 TRUY VAN N+1 vs BATCH IN vs JOIN ===
Env: darwin arm64 | Node v26.8.1 | PostgreSQL 14.19 (Homebrew)
Target: http://127.0.0.1:19734 -&gt; PG 127.0.0.1:19733 | Pool=6 | Page=100 tickets

--- PHAN A: 1 REQUEST DON LE (AO GIAC &quot;MAY EM CHAY NHANH LAM&quot;) ---
  Localhost (RTT ~0ms):
    N+1 (101 SQL): 10.6ms (101 SQL)
    Batch IN (2 SQL): 1.3ms (2 SQL)
    JOIN (1 SQL): 0.9ms (1 SQL)
  Mang noi bo VPC (gia lap RTT +0.8ms/SQL):
    N+1 (101 SQL): 152.6ms (101 SQL)
    Batch IN (2 SQL): 4.9ms (2 SQL)
    JOIN (1 SQL): 3.0ms (1 SQL)

--- PHAN B: TAI MO HINH MO (260 req/s x 1.2s = 312 req, RTT=0ms, PG that) ---

A) Naive N+1 (1 + 100 = 101 SQL/req)
  HTTP   : ok=312/312 err=0 | RPS=258.9 | payload=23.0KB
  Latency: p50=14.9ms | p95=43.4ms | p99=47.2ms
  Pool   : total_sql=31512 (101.0 SQL/req) | avg_pool_wait=0.033ms/sql | peak_queue=7
  pg_stat_statements top (calls | total_ms | mean_ms | query):
    31200|237.22|0.008|SELECT id, code, building, manager_name FROM lab_rooms WHERE id = $1
    312|25.80|0.083|SELECT id, room_id, title, priority, status, created_at FROM lab_tickets

B) Batch IN / Prisma include / JPA @BatchSize (2 SQL/req)
  HTTP   : ok=312/312 err=0 | RPS=260.6 | payload=23.0KB
  Latency: p50=1.2ms | p95=2.5ms | p99=5.6ms
  Pool   : total_sql=624 (2.0 SQL/req) | avg_pool_wait=0.004ms/sql | peak_queue=0
  pg_stat_statements top (calls | total_ms | mean_ms | query):
    312|24.95|0.080|SELECT id, room_id, title, priority, status, created_at FROM lab_tickets
    312|8.01|0.026|SELECT id, code, building, manager_name FROM lab_rooms WHERE id IN ($1,$

C) Single JOIN / JPA JOIN FETCH / @EntityGraph (1 SQL/req)
  HTTP   : ok=312/312 err=0 | RPS=258.1 | payload=23.0KB
  Latency: p50=1.4ms | p95=18.6ms | p99=30.9ms
  Pool   : total_sql=312 (1.0 SQL/req) | avg_pool_wait=0.050ms/sql | peak_queue=3
  pg_stat_statements top (calls | total_ms | mean_ms | query):
    312|169.15|0.542|SELECT t.id, t.room_id, t.title, t.priority, t.status, t.created_at, r.c

--- PHAN C: TAI MODEST 55 req/s KHI CO MANG NOI BO (+0.5ms RTT/SQL, Pool=6) ---
  A) /n1    | ok=66/66 | p50=728.3ms p95=855.8ms p99=861.4ms | avg_wait=5.34ms/sql peak_q=36
  B) /batch | ok=66/66 | p50=3.9ms p95=4.4ms p99=4.9ms | avg_wait=0.00ms/sql peak_q=0
  C) /join  | ok=66/66 | p50=2.4ms p95=3.1ms p99=5.7ms | avg_wait=0.01ms/sql peak_q=0</div>

<p>Read every block of that output carefully — four hard engineering lessons jump straight off the screen:</p>

<table>
<thead>
<tr><th>Scenario</th><th>Naive N+1 (101 SQL)</th><th>Batch IN (2 SQL)</th><th>Single JOIN (1 SQL)</th><th>Takeaway</th></tr>
</thead>
<tbody>
<tr><td>1 quiet req, localhost (RTT ~0 ms)</td><td>10.6 ms</td><td>1.3 ms</td><td><strong>0.9 ms</strong></td><td>10.6 ms fools developers on localhost into shipping N+1</td></tr>
<tr><td>1 quiet req, VPC RTT (+0.8 ms/SQL)</td><td><strong>152.6 ms</strong></td><td>4.9 ms</td><td><strong>3.0 ms</strong></td><td>101 network hops inflate latency <strong>50.9&times;</strong> vs JOIN</td></tr>
<tr><td>260 req/s Open load, RTT = 0 ms</td><td><code>p95=43.4 ms</code> · <strong>31,512 SQL</strong></td><td><strong><code>p95=2.5 ms</code></strong> · 624 SQL</td><td><code>p95=18.6 ms</code> · 312 SQL</td><td>Even at 0 ms RTT, N+1 burns <strong>17.4&times;</strong> worse <code>p95</code> than Batch IN</td></tr>
<tr><td>55 req/s Open load, VPC RTT (+0.5 ms/SQL, Pool=6)</td><td><strong><code>p95=855.8 ms</code></strong> · <code>peak_q=36</code></td><td><code>p95=4.4 ms</code> · <code>peak_q=0</code></td><td><strong><code>p95=3.1 ms</code></strong> · <code>peak_q=0</code></td><td>Pool collapses at just 55 req/s; Batch IN cuts <code>p95</code> <strong>194.5&times;</strong>, JOIN cuts <strong>276.1&times;</strong></td></tr>
</tbody>
</table>

<ul>
  <li><strong>Why <code>Batch IN</code> beat <code>Single JOIN</code> in Part B (RTT = 0 ms), while <code>Single JOIN</code> won in Part C (RTT &gt; 0 ms):</strong> Look at <code>pg_stat_statements</code> in Part B! <code>Batch IN</code> spent only <code>24.95 + 8.01 = 32.96 ms</code> inside PostgreSQL because the first query walked <code>idx_tickets_created_id</code> for 100 rows and the second did a tiny primary-key lookup on 80 room IDs. Meanwhile, on a 2,000-row table, the <code>JOIN ... ORDER BY ... LIMIT 100</code> query cost <code>169.15 ms</code> (<code>mean 0.542 ms</code>) because the planner chose a broader join+sort plan. Once realistic network RTT enters the picture in Part C, saving 1 network round-trip lets <code>Single JOIN</code> edge ahead (<code>3.1 ms</code> vs <code>4.4 ms</code>). Both destroy N+1 by two orders of magnitude — always measure on your actual schema and network!</li>
  <li><strong>Why <code>peak_q = 36</code> happened at just 55 req/s in Part C:</strong> By Little&#39;s Law (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-2-thong-luong">Lesson 1.2</a>), 55 req/s firing 101 queries/req equals <code>5,555 SQL/s</code>. Each query holds a connection for ~1.1 ms (OS timer granularity for 0.5 ms RTT + execution), demanding <code>5,555 &times; 0.0011 &approx; 6.1</code> concurrent connections on a 6-connection pool. Crossing 100% utilization sends the queue climbing to 36 waiters and inflates <code>p95</code> to <code>855.8 ms</code>!</li>
</ul>

<div class="note-ct"><strong>On cuongthai.com:</strong> Express + Prisma and PostgreSQL share one 6 GB RAM VPS inside Docker Compose, so loopback RTT looks deceptively small in single-user tests — just like Part A&#39;s <code>10.6 ms</code>. Yet under a traffic spike (or once you move PostgreSQL to a managed database across a VPC), a single N+1 endpoint on a list page saturates Prisma&#39;s small connection pool and pushes slow requests toward Cloudflare&#39;s ~100&ndash;125 second <code>524</code> timeout wall.</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — trusting <code>log_min_duration_statement = 100ms</code> to spot N+1.</strong> Look back at Demo 1 Part B&#39;s <code>pg_stat_statements</code> line for Naive N+1: <code>31200 calls | 237.22 ms total | 0.008 ms mean</code>. Every single <code>SELECT ... FROM lab_rooms WHERE id = $1</code> finished in <strong>8 microseconds</strong>! A slow-query log threshold of 50 ms or 100 ms records <strong>zero lines</strong> while your API melts down. To catch N+1 in production, look at <code>pg_stat_statements</code> sorted by <code>calls</code> and <code>total_exec_time</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-2-tim-cham">Lesson 8.2</a>), and inspect query-count-per-request in tests (Section 5).</p></div>

<h3>2. Prisma: <code>include</code>, <code>select</code>, and where N+1 still sneaks in</h3>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/prisma-orm/learn?lessonSlug=pr-4-2-select-include">Prisma 4.2 — select, include, and shaping results</a>: basic Prisma syntax for projecting fields and nesting relations. Here we focus on the <strong>exact SQL strategy Prisma executes under the hood</strong> and the three performance traps Node.js developers still hit with Prisma under load.</p></div>

<p>A common misconception among Node.js learners is that <code>prisma.labTicket.findMany({ include: { room: true } })</code> causes N+1 queries. <strong>It does not!</strong> By default, Prisma uses its <strong>query-splitting batch strategy</strong> (<code>relationLoadStrategy: &#39;query&#39;</code>): it runs 1 query to fetch the 100 tickets, collects the unique <code>roomId</code> values in memory, and fires <strong>1 batched query</strong> <code>SELECT ... FROM &quot;LabRoom&quot; WHERE &quot;id&quot; IN ($1, $2, ...)</code> — the exact 2-query strategy we measured as Mode B in Demo 1! On PostgreSQL and MySQL, newer Prisma versions also let you opt into <code>relationLoadStrategy: &#39;join&#39;</code>, which compiles into a single SQL query using <code>LEFT JOIN LATERAL</code> (the 1-query strategy in Mode C).</p>

<p>So how does N+1 still sneak into real Prisma codebases (like team projects or cuongthai.com)? Through <strong>application-level loops</strong> and <strong>helper functions called inside <code>.map()</code></strong>! The snippet below is illustrative Prisma TypeScript code (not executed directly here because <code>@prisma/client</code> is not installed in this lab workspace; the exact SQL behavior — 101 queries vs 2 batched <code>IN</code> queries vs 1 <code>JOIN</code> — ran against real PostgreSQL 14 in Demo 1 and Demo 2):</p>

<pre><code class="language-typescript"><span class="tok-comment">// Illustrative Prisma Client code (not run directly here; SQL behavior measured in Demos 1 &amp; 2)</span>

<span class="tok-comment">// BAD 1 — Classic N+1 loop (1 + 100 = 101 SQL queries)</span>
const tickets = await prisma.labTicket.findMany({
  take: 100,
  orderBy: [{ createdAt: &#39;desc&#39; }, { id: &#39;desc&#39; }],
});
const resultBad = [];
for (const t of tickets) {
  const room = await prisma.labRoom.findUnique({ where: { id: t.roomId } });
  resultBad.push({ ...t, room });
}

<span class="tok-comment">// BAD 2 — Over-fetching with wide include (4 SQL — 1 parent + 3 batched queries, and drags heavy TEXT/JSON &amp; sensitive columns!)</span>
const resultBloated = await prisma.labTicket.findMany({
  take: 100,
  orderBy: [{ createdAt: &#39;desc&#39; }, { id: &#39;desc&#39; }],
  include: { room: true, devices: true, logs: true }, <span class="tok-comment">// pulls rawDiagnosticDump &amp; floorBlueprintJson!</span>
});

<span class="tok-comment">// GOOD — Lean select (2 SQL with default &#39;query&#39;, OR 1 SQL with relationLoadStrategy: &#39;join&#39;)</span>
const resultGood = await prisma.labTicket.findMany({
  take: 100,
  orderBy: [{ createdAt: &#39;desc&#39; }, { id: &#39;desc&#39; }],
  select: {
    id: true,
    title: true,
    priority: true,
    status: true,
    createdAt: true,
    room: {
      select: { id: true, code: true, building: true, managerName: true },
    },
  },
});</code></pre>

<table>
<thead>
<tr><th>Prisma Pattern</th><th>SQL Queries (Page = 100)</th><th>Payload Risk</th><th>When to Use</th></tr>
</thead>
<tbody>
<tr><td><code>for (const t of list) await prisma.room.findUnique(...)</code></td><td><strong>101</strong> (N+1)</td><td>Low/medium</td><td><strong>Never</strong> inside a list route</td></tr>
<tr><td><code>Promise.all(list.map(t =&gt; prisma.device.findMany(...)))</code></td><td><strong>101</strong> (N+1 burst!)</td><td>Medium</td><td><strong>Never</strong> — <code>findMany</code> is NOT auto-batched by Prisma and floods the pool all at once</td></tr>
<tr><td><code>findMany({ include: { room: true } })</code></td><td><strong>2</strong> (<code>IN (...)</code>)</td><td><strong>High</strong> (fetches all scalar columns of both tables)</td><td>Only on tiny tables with no heavy/sensitive columns</td></tr>
<tr><td><code>findMany({ select: { ..., room: { select: { ... } } } })</code></td><td><strong>2</strong> (or <strong>1</strong> with <code>relationLoadStrategy: &#39;join&#39;</code>)</td><td><strong>Minimal</strong></td><td><strong>Default choice</strong> for every list API endpoint</td></tr>
</tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap — replacing <code>for ... await</code> with <code>Promise.all(items.map(...))</code> and thinking N+1 is &quot;fixed&quot;.</strong> Students often turn a sequential loop into <code>Promise.all(tickets.map(t =&gt; prisma.ticketDevice.findMany({ where: { ticketId: t.id } })))</code>. Yes, Prisma has an internal dataloader that batches identical <code>findUnique</code> calls fired in the same event-loop tick — <strong>but it does NOT batch <code>findMany</code> or <code>findFirst</code></strong>! Instead of 100 queries dribbling out one by one, <code>Promise.all</code> slams all 100 queries into your 6-connection pool at the exact same millisecond, starving every other user on the server. Fix N+1 with <code>select</code>/<code>include</code> or a single <code>where: { ticketId: { in: ids } }</code>, never by throwing <code>Promise.all</code> at a loop of queries.</p></div>

<h3>3. JPA and Hibernate (Spring Boot): <code>JOIN FETCH</code>, <code>@EntityGraph</code>, <code>@BatchSize</code> and the silent <code>EAGER</code> trap</h3>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/spring-boot/learn?lessonSlug=sb-7-2-lazy-eager">Spring Boot 7.2 — Lazy vs eager, LazyInitializationException and open-in-view</a> and <a href="/courses/spring-boot/learn?lessonSlug=sb-4-2-dto">Spring Boot 4.2 — DTOs</a>: how Hibernate proxies work, what <code>LazyInitializationException</code> is, and why you never return entities directly. Here we compare the exact <strong>JPA fetching tools</strong> and the four subtle traps that still break Spring Boot APIs under load.</p></div>

<p>In <a href="/courses/performance-load-testing/learn?lessonSlug=perf-7-5-spring-sua">Lesson 7.5 — Common Spring Boot fixes</a>, we already saw how leaving <code>spring.jpa.open-in-view=true</code> pins HikariCP connections through non-DB work. Now let us focus on how Hibernate fetches relationships itself.</p>

<p>In Prisma, relations are only fetched when you explicitly ask for them. In <strong>Jakarta Persistence (JPA) / Hibernate</strong>, relationships live directly on Java entity classes — and the JPA specification&#39;s defaults catch almost every newcomer:</p>
<ul>
  <li><code>@OneToMany</code> and <code>@ManyToMany</code> default to <strong><code>FetchType.LAZY</code></strong> — accessing <code>ticket.getDevices()</code> inside a loop (or during Jackson JSON serialization when <code>open-in-view=true</code>) silently fires N extra <code>SELECT</code> queries.</li>
  <li><code>@ManyToOne</code> and <code>@OneToOne</code> default to <strong><code>FetchType.EAGER</code></strong>! Even if your JPQL query is <code>SELECT t FROM LabTicket t</code> and your code <em>never calls</em> <code>t.getRoom()</code>, Hibernate still has to satisfy <code>EAGER</code> by issuing extra <code>SELECT</code> queries for every distinct room! <strong>Rule #1 of JPA performance:</strong> explicitly put <code>fetch = FetchType.LAZY</code> on every <code>@ManyToOne</code> and <code>@OneToOne</code> association, and set <code>spring.jpa.open-in-view: false</code>.</li>
</ul>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tool 1 &middot; JPQL JOIN FETCH</span><span class="lz-v"><code>SELECT t FROM LabTicket t JOIN FETCH t.room</code> compiles to 1 SQL <code>JOIN</code>. Ideal for <code>@ManyToOne</code> / <code>@OneToOne</code>; watch out for pagination + multiple collections.</span></div>
<div class="lz-layer"><span class="lz-k">Tool 2 &middot; @EntityGraph</span><span class="lz-v">Declarative Spring Data JPA annotation <code>@EntityGraph(attributePaths = {&quot;room&quot;})</code> generating <code>LEFT OUTER JOIN</code> without hand-writing JPQL. Same pagination/multi-bag rules as <code>JOIN FETCH</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Tool 3 &middot; @BatchSize / default_batch_fetch_size</span><span class="lz-v">Sets <code>hibernate.default_batch_fetch_size=50</code> so Hibernate loads lazy relations in batched <code>IN (...)</code> / <code>= ANY(?)</code> chunks. Works cleanly with SQL <code>LIMIT/OFFSET</code> and multiple <code>@OneToMany</code> collections!</span></div>
<div class="lz-layer"><span class="lz-k">Tool 4 &middot; DTO Projection</span><span class="lz-v"><code>SELECT new com.labflow.TicketRowDto(t.id, t.title, r.code)</code> fetches <strong>only</strong> needed columns, skips Hibernate dirty-checking proxies, and cures both N+1 and over-fetching at once.</span></div>
</div>

<p>Here is how all four JPA solutions look in a Spring Boot 3 / Spring Data JPA repository (illustrative Java code — not executed directly here because Spring/Hibernate JARs are not installed in this lab workspace; the exact underlying SQL patterns — 1 <code>JOIN</code>, batched <code>IN</code>, Cartesian 2-collection <code>JOIN</code>, and lean DTO projection — are measured live on PostgreSQL 14 in Demos 1 and 2):</p>

<pre><code class="language-java"><span class="tok-comment">// Illustrative Spring Data JPA entity &amp; repository (not run directly here; SQL measured in Demos 1 &amp; 2)</span>
@Entity
public class LabTicket {
    @Id private Long id;
    private String title;
    <span class="tok-comment">// ALWAYS override JPA&#39;s EAGER default on @ManyToOne!</span>
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = &quot;room_id&quot;)
    private LabRoom room;
    @OneToMany(mappedBy = &quot;ticket&quot;, fetch = FetchType.LAZY)
    private List&lt;TicketDevice&gt; devices = new ArrayList&lt;&gt;();
}

public interface LabTicketRepository extends JpaRepository&lt;LabTicket, Long&gt; {
    <span class="tok-comment">// 1) JPQL JOIN FETCH (1 SQL JOIN — safe with Pageable ONLY for @ManyToOne, plus countQuery)</span>
    @Query(value = &quot;SELECT t FROM LabTicket t JOIN FETCH t.room ORDER BY t.createdAt DESC, t.id DESC&quot;,
           countQuery = &quot;SELECT count(t) FROM LabTicket t&quot;)
    Page&lt;LabTicket&gt; findPageWithRoom(Pageable pageable);

    <span class="tok-comment">// 2) @EntityGraph — cleaner declarative LEFT OUTER JOIN for @ManyToOne</span>
    @EntityGraph(attributePaths = {&quot;room&quot;})
    Page&lt;LabTicket&gt; findAllByOrderByCreatedAtDescIdDesc(Pageable pageable);

    <span class="tok-comment">// 3) Lean DTO projection (Java record) — solves BOTH N+1 and over-fetching!</span>
    @Query(&quot;SELECT new com.labflow.dto.TicketSummaryDto(t.id, t.title, t.status, r.code, r.building) &quot;
         + &quot;FROM LabTicket t JOIN t.room r ORDER BY t.createdAt DESC, t.id DESC&quot;)
    Page&lt;TicketSummaryDto&gt; findSummaryPage(Pageable pageable);
}</code></pre>

<p><strong>Two classic Hibernate pagination &amp; multi-collection gotchas to memorize:</strong></p>
<ol>
  <li><strong><code>JOIN FETCH</code> + <code>Pageable</code> on a <code>@OneToMany</code> collection = silent in-memory pagination:</strong> If you write <code>JOIN FETCH t.devices</code> with a <code>Pageable</code>, PostgreSQL returns multiple rows per ticket, so SQL <code>LIMIT 50</code> would cut a ticket in half! Hibernate therefore drops <code>LIMIT</code> from the SQL, loads the <strong>entire table</strong> into JVM heap, slices 50 tickets in RAM, and logs <code>HHH90003004: firstResult/maxResults specified with collection fetch; applying in memory</code>. Fix: paginate parent IDs first (or keep <code>@OneToMany</code> lazy and set <code>hibernate.default_batch_fetch_size: 50</code> so Hibernate runs 1 paginated query + 1 batched <code>IN</code> query!).</li>
  <li><strong><code>JOIN FETCH</code> on TWO <code>@OneToMany</code> collections at once:</strong> Fetching both <code>t.devices</code> and <code>t.logs</code> as Java <code>List</code>s throws Hibernate&#39;s <code>MultipleBagFetchException</code>. Some developers &quot;fix&quot; it by changing both fields from <code>List</code> to <code>Set</code> — which makes the exception vanish and silently triggers a <strong>Cartesian product explosion</strong>. Let us measure how bad that explosion is right now!</li>
</ol>

<h3>4. Fetching too much is also a bug: wide columns and Cartesian product explosions (Demo 2)</h3>

<p>Fixing N+1 often makes developers swing to the opposite extreme: <em>&quot;Let&#39;s fetch everything in 1 giant query so we never hit N+1 again!&quot;</em> That creates two silent killers that look completely clean if you only count SQL queries:</p>
<ul>
  <li><strong>Over-fetching wide columns (<code>SELECT *</code> / unpruned <code>include</code>):</strong> Your ticket list screen only renders 5 short columns (<code>id</code>, <code>title</code>, <code>status</code>, <code>room.code</code>, <code>room.building</code>), yet <code>SELECT *</code> or <code>include: { room: true }</code> also drags a 5.2 KB <code>raw_diagnostic_dump</code> blob per ticket and a 4.0 KB <code>floor_blueprint_json</code> per room across PostgreSQL buffers, TCP sockets, JSON serialization, and mobile user data plans.</li>
  <li><strong>Cartesian product explosion (2+ <code>@OneToMany</code> JOINs in 1 SQL query):</strong> Suppose 50 tickets each have 12 devices and 15 status logs. Joining both child tables in one SQL query multiplies rows: <code>50 &times; 12 &times; 15 = 9,000 duplicate rows</code> transferred from PostgreSQL and deduplicated in application RAM — whereas splitting into <strong>3 clean batched queries</strong> (<code>tickets</code> + <code>devices WHERE ticket_id IN (...)</code> + <code>logs WHERE ticket_id IN (...)</code>) transfers only <code>50 + 600 + 750 = 1,400 rows</code> (<strong>6.4&times; less data</strong>) for the <strong>exact same JSON output</strong>!</li>
</ul>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1-SQL Cartesian JOIN</span><span class="lz-t">50 &times; 12 &times; 15 = 9,000 rows</span><span class="lz-d">PostgreSQL builds every (device, log) pair per ticket; app parses 9,000 wire rows and deduplicates them in RAM just to build 50 JSON objects.</span></div>
<div class="lz-step"><span class="lz-k">3-SQL Split Batch</span><span class="lz-t">50 + 600 + 750 = 1,400 rows</span><span class="lz-d">1 query for 50 tickets + 1 <code>IN</code> query for 600 devices + 1 <code>IN</code> query for 750 logs. Zero multiplication; identical 109.8 KB JSON response!</span></div>
<div class="lz-step"><span class="lz-k">Lean select / DTO</span><span class="lz-t">Only columns the UI shows</span><span class="lz-d">Drops 5.2 KB/ticket &amp; 4.0 KB/room unused blobs &rarr; slashes JSON payload from 471.5 KB down to 8.7 KB (<strong>54.2&times; smaller</strong>).</span></div>
</div>

<p>Let us prove both effects live on real PostgreSQL 14 in Demo 2 under an Open-model load of <code>140 req/s &times; 1.5 s</code> (210 requests per mode):</p>
<pre><code class="language-bash">node chay/perf-8-3-n-cong-1/02-nap-qua-nhieu-va-tich-de-cac.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, PostgreSQL 14.19, one run — numbers on your machine will differ):</p>

<div class="out">=== DEMO 2: NAP QUA NHIEU (OVER-FETCHING) &amp; TICH DE-CAC (CARTESIAN PRODUCT) ===
Env: darwin arm64 | Node v26.8.1 | PostgreSQL 14.19 (Homebrew)
Dataset: 50 tickets/page | each ticket has 12 devices + 15 logs | heavy columns: ~5.2KB/ticket + ~4.0KB/room
Workload: Open arrival 140 req/s x 1.5s (210 reqs per mode)

A) Lean select / DTO (chi lay cot UI can, 2 SQL)
  DB     : 2.0 SQL/req | 100 rows transferred/req | avg_exec=0.68ms/req
  HTTP   : ok=210/210 | payload=8.7KB/req | egress=1.20MB/s
  Latency: p50=1.30ms | p95=2.16ms | p99=4.28ms

B) Over-fetch SELECT * (keo them cot TEXT/JSON nang, 2 SQL)
  DB     : 2.0 SQL/req | 100 rows transferred/req | avg_exec=0.82ms/req
  HTTP   : ok=210/210 | payload=471.5KB/req | egress=64.67MB/s
  Latency: p50=1.82ms | p95=2.22ms | p99=2.72ms

C) 1 JOIN ghep 2 bang con 1-nhieu (Cartesian 50x12x15 = 9000 rows, 1 SQL)
  DB     : 1.0 SQL/req | 9000 rows transferred/req | avg_exec=22.94ms/req
  HTTP   : ok=210/210 | payload=109.8KB/req | egress=10.89MB/s
  Latency: p50=360.34ms | p95=564.32ms | p99=573.17ms

D) Tach 3 batch queries (50 + 600 + 750 = 1400 rows, 3 SQL — cung JSON voi C)
  DB     : 3.0 SQL/req | 1400 rows transferred/req | avg_exec=1.44ms/req
  HTTP   : ok=210/210 | payload=109.8KB/req | egress=15.05MB/s
  Latency: p50=2.25ms | p95=3.23ms | p99=4.09ms</div>

<p>Pause and appreciate Mode C versus Mode D — they return the <strong>byte-for-byte identical 109.8 KB JSON response</strong>:</p>

<table>
<thead>
<tr><th>Mode</th><th>SQL / req</th><th>DB Rows / req</th><th>HTTP Payload</th><th>Egress</th><th>p50 / p95 / p99</th></tr>
</thead>
<tbody>
<tr><td>A) Lean <code>select</code> / DTO</td><td>2</td><td>100</td><td><strong>8.7 KB</strong></td><td>1.20 MB/s</td><td>1.30 / <strong>2.16</strong> / 4.28 ms</td></tr>
<tr><td>B) Over-fetch <code>SELECT *</code></td><td>2</td><td>100</td><td><strong>471.5 KB (54.2&times;)</strong></td><td><strong>64.67 MB/s</strong></td><td>1.82 / 2.22 / 2.72 ms</td></tr>
<tr><td>C) 1 Cartesian <code>JOIN</code> (2 child tables)</td><td><strong>1</strong></td><td><strong>9,000</strong></td><td>109.8 KB</td><td>10.89 MB/s</td><td>360.34 / <strong>564.32</strong> / 573.17 ms</td></tr>
<tr><td>D) Split 3 batch queries (same JSON as C)</td><td><strong>3</strong></td><td><strong>1,400</strong></td><td>109.8 KB</td><td>15.05 MB/s</td><td>2.25 / <strong>3.23</strong> / 4.09 ms</td></tr>
</tbody>
</table>

<ul>
  <li><strong>3 SQL queries beat 1 SQL query by 174.7&times; on <code>p95</code></strong> (<code>3.23 ms</code> vs <code>564.32 ms</code>) and <strong>15.9&times; on DB execution time</strong> (<code>1.44 ms</code> vs <code>22.94 ms</code>)! Reducing query count is only good when you do not explode row count.</li>
  <li><strong>Look at Mode B&#39;s hidden bill:</strong> Even on localhost where loopback bandwidth is huge, Mode B pumped <strong>64.67 MB/s</strong> (over 500 Mbps!) just to serve 140 req/s of a simple list page — <strong>53.9&times; more network egress</strong> than Mode A. On a real VPS or cloud NAT gateway (and on a student&#39;s 4G phone downloading 471.5 KB per page turn), Mode B chokes network bandwidth and burns nginx gzip CPU long before PostgreSQL sweats!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — &quot;fixing&quot; Hibernate&#39;s <code>MultipleBagFetchException</code> by changing <code>List</code> to <code>Set</code>.</strong> When Hibernate throws <code>MultipleBagFetchException</code> on a query with two <code>JOIN FETCH</code> collections, it is actually trying to save you from a Cartesian product! Turning <code>List&lt;TicketDevice&gt;</code> and <code>List&lt;TicketLog&gt;</code> into <code>Set</code> silences the exception, lets the <code>50 &times; 12 &times; 15 = 9,000</code>-row SQL run, and wrecks your <code>p95</code> by 174&times; under load. Instead, split into two sequential queries inside the same <code>@Transactional(readOnly = true)</code> block (Hibernate&#39;s persistence context merges both collections onto the managed parent entities automatically!) or rely on <code>hibernate.default_batch_fetch_size</code>.</p></div>

<h3>5. Counting queries per request automatically in tests so N+1 never sneaks back (Demo 3)</h3>

<p>Manual code review catches N+1 the week you fix it — and misses it two months later when a teammate adds a helper function <code>enrichTicketWithOwner(ticket)</code> inside a <code>.map()</code>. The durable engineering fix is turning query count into an <strong>automated CI regression test</strong> (<a href="/courses/testing/learn?lessonSlug=tst-4-3-testcontainers">Testing 4.3 — Testcontainers</a>). Every critical list endpoint gets three assertions:</p>
<ol>
  <li><strong>Absolute query budget:</strong> <code>queries &lt;= maxQueries</code> (e.g., <code>&lt;= 3</code> SQL queries for a ticket list page).</li>
  <li><strong><code>O(1)</code> page-size invariance:</strong> Call the endpoint with <code>limit=5</code> and again with <code>limit=50</code>, then assert <strong><code>queriesAt50 === queriesAt5</code></strong>. If an N+1 slips in, <code>limit=5</code> runs 6 queries while <code>limit=50</code> runs 51 queries — caught immediately even if someone picks a loose budget!</li>
  <li><strong>Row &amp; payload budget:</strong> Assert <code>rowsFromDb &lt;= maxRows</code> and <code>payloadBytes &lt;= maxPayloadBytes</code> so over-fetching and Cartesian JOINs trip CI just like N+1 does!</li>
</ol>

<p><strong>Why you must use <code>AsyncLocalStorage</code> (not a global <code>let sqlCount = 0</code>):</strong> If two integration tests or two concurrent requests run at the same time, a global counter mixes their SQL counts together and creates flaky tests. Node&#39;s built-in <code>AsyncLocalStorage</code> (<code>node:async_hooks</code>) attaches an isolated <code>{ queries: 0, rows: 0 }</code> box to each HTTP request&#39;s async chain, so every query hook automatically increments only the request that triggered it.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-8-3-n-cong-1/03-dem-truy-van-trong-test.mjs (core excerpt)</span>
import { AsyncLocalStorage } from &#39;node:async_hooks&#39;;
const reqQueryStore = new AsyncLocalStorage();

<span class="tok-comment">// Hook attached to the DB pool (in Prisma, attach the same callback to prisma.$on(&#39;query&#39;, ...))</span>
pool = await MiniPgPool.create(PG_PORT, 6, {
  onQuery: ({ rowCount }) =&gt; {
    const ctx = reqQueryStore.getStore();
    if (ctx) { ctx.queries++; ctx.rows += rowCount; }
  },
});

<span class="tok-comment">// Wrap each HTTP request in its own isolated store; expose debug headers in test env only</span>
server = http.createServer((req, res) =&gt; {
  const ctx = { queries: 0, rows: 0 };
  reqQueryStore.run(ctx, async () =&gt; {
    <span class="tok-comment">// ... run route handler, then attach X-Debug-SQL-Count &amp; X-Debug-SQL-Rows ...</span>
  });
});</code></pre>

<p>Run Demo 3 with Node&#39;s built-in test runner against real PostgreSQL 14 (finishes in ~1.1 seconds):</p>
<pre><code class="language-bash">node --test chay/perf-8-3-n-cong-1/03-dem-truy-van-trong-test.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, PostgreSQL 14.19, one run):</p>

<div class="out">  [Check 1] /tickets-n1?limit=25 -&gt; 26 SQL, 50 rows, 2071 bytes
  [Caught ] QueryBudgetExceeded: /tickets-n1?limit=25 ran 26 SQL queries (budget &lt;= 3)
▶ LabFlow CI Guard: Dem truy van SQL moi request &amp; chan N+1 / over-fetching
  ✔ 1) Bat duoc loi N+1 ngay khi route vuot ngan sach &lt;= 3 SQL (13.317375ms)
  [Check 2] /tickets-batch: limit=5 -&gt; 2 SQL | limit=50 -&gt; 2 SQL
  ✔ 2) Kiem tra tinh bat bien O(1): tang trang 10 lan (5 -&gt; 50), so SQL KHONG doi (4.394958ms)
  [Check 3] 8 concurrent reqs SQL counts: [2, 1, 2, 1, 2, 1, 2, 1]
  ✔ 3) AsyncLocalStorage co lap bo dem giua 8 request dong thoi (khong lan nhau) (4.722709ms)
  [Check 4] /tickets-overfetch?limit=50 -&gt; 2 SQL, payload=380369 bytes
  [Caught ] PayloadBudgetExceeded: /tickets-overfetch?limit=50 returned 380369 bytes (budget &lt;= 25000)
  ✔ 4) Chan loi nap qua nhieu (over-fetching) du so SQL chi la 2 (3.020125ms)
✔ LabFlow CI Guard: Dem truy van SQL moi request &amp; chan N+1 / over-fetching (1044.357541ms)
ℹ tests 4
ℹ suites 1
ℹ pass 4
ℹ fail 0</div>

<p>Look at how cleanly the same guard plugs into production <strong>Prisma</strong> (Express/NestJS) and <strong>Spring Boot / JPA</strong> (illustrative code — not run directly here because Prisma/Spring packages are not installed in this lab workspace; the exact <code>AsyncLocalStorage</code> + query-budget test logic ran live in Demo 3 above):</p>

<pre><code class="language-typescript"><span class="tok-comment">// Illustrative Prisma query counter in Express integration tests (not run directly here; see Demo 3)</span>
const prisma = new PrismaClient({ log: [{ emit: &#39;event&#39;, level: &#39;query&#39; }] });
prisma.$on(&#39;query&#39;, (e) =&gt; {
  const ctx = reqQueryStore.getStore();
  if (ctx) ctx.queries.push(e.query);
});
<span class="tok-comment">// In Express test setup: app.use((req, res, next) =&gt; reqQueryStore.run({ queries: [] }, next));</span></code></pre>

<pre><code class="language-java"><span class="tok-comment">// Illustrative Spring Boot / Hibernate query counter in @SpringBootTest (not run directly here; see Demo 3)</span>
<span class="tok-comment">// Option A (quick, single-threaded test): spring.jpa.properties.hibernate.generate_statistics=true</span>
Statistics stats = entityManagerFactory.unwrap(SessionFactory.class).getStatistics();
stats.clear();
mockMvc.perform(get(&quot;/api/v1/tickets?limit=50&quot;)).andExpect(status().isOk());
assertThat(stats.getPrepareStatementCount()).isLessThanOrEqualTo(3);
<span class="tok-comment">// Option B (recommended for parallel/JDBC-accurate counting): wrap DataSource with</span>
<span class="tok-comment">// ProxyDataSourceBuilder.create(dataSource).countQuery().build() (net.ttddyy:datasource-proxy)</span>
QueryCountHolder.clear();
mockMvc.perform(get(&quot;/api/v1/tickets?limit=50&quot;)).andExpect(status().isOk());
assertThat(QueryCountHolder.getGrandTotal().getSelect()).isLessThanOrEqualTo(3);
<span class="tok-comment">// (Or add io.hypersistence:hypersistence-utils-* on top to use SQLStatementCountValidator.assertSelectCount(2))</span></code></pre>

<h3>6. What if…? The attacker&#39;s angle and real production incidents</h3>

<p><strong>What if…</strong></p>
<ul>
  <li><strong>…your page size is unbounded (<code>?limit=5000</code>)?</strong> On an N+1 endpoint, a single user requesting 5,000 rows fires <strong>5,001 SQL queries</strong>, locking a database connection for several seconds. Even on a fixed 2-query endpoint, 5,000 rows with <code>SELECT *</code> can allocate tens of megabytes of JSON in Node heap and crash a small container with OOM (<code>exit 137</code>). Always enforce a hard upper bound on the server (<code>Math.min(Math.max(limit, 1), 100)</code>).</li>
  <li><strong>…you put a Redis cache in front of an N+1 endpoint instead of fixing the query?</strong> Cache hits look great in happy-path demos, but the moment the cache key expires (cold start or stampede, <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-1-tang-cache">Lesson 9.1</a>), dozens of requests fall through at once and trigger thousands of N+1 queries simultaneously. Fix the SQL first; add cache second.</li>
  <li><strong>…you move PostgreSQL off the app VPS onto a managed cloud DB?</strong> As Demo 1 Part A &amp; Part C proved, adding even 0.5&ndash;0.8 ms of cross-host network RTT turns an &quot;okay&quot; 10.6 ms N+1 endpoint into a <code>152.6 ms</code> single-user slog and an <code>855.8 ms</code> pool pile-up under just 55 req/s.</li>
</ul>

<p><strong>The attacker&#39;s angle (and how to defend):</strong></p>
<ul>
  <li><strong>Query Amplification DoS:</strong> Attackers do not need a massive botnet to knock down an API with N+1 or a Cartesian JOIN. Sending just 10&ndash;30 cheap HTTP GET requests per second to <code>/api/v1/tickets?limit=500&amp;include=room,devices,logs</code> — far below normal WAF/Cloudflare DDoS rate limits — can unleash tens of thousands of SQL queries per second, pin PostgreSQL CPU to 100%, and exhaust your connection pool for every legitimate user.</li>
  <li><strong>Sensitive data leakage via over-fetching:</strong> Using <code>include: { owner: true }</code> in Prisma or returning a raw JPA entity without a DTO routinely leaks <code>passwordHash</code>, private emails, phone numbers, or internal moderation flags straight into public JSON (<a href="/courses/web-security">Web Security</a>).</li>
  <li><strong>Concrete defenses you control:</strong> (1) Clamp <code>limit</code> on the server and validate <code>include</code> against a strict allowlist; (2) use explicit Prisma <code>select</code> / JPA DTO <code>record</code> projections everywhere; (3) never return raw entities; (4) run the Demo 3 query-count + payload-byte guard in CI on every PR.</li>
</ul>

<p><strong>Real-world lessons from public engineering postmortems:</strong></p>
<ul>
  <li><strong>Cloudflare outage (18 November 2025):</strong> After a ClickHouse permission change at 11:05 UTC, a query generating Bot Management&#39;s feature file unexpectedly returned <strong>duplicate rows</strong>, nearly doubling the file size and exceeding a hardcoded 200-feature preallocation limit in Cloudflare&#39;s FL2 Rust proxy (triggering an unhandled <code>unwrap()</code> panic and global 5xx errors until core traffic recovered around 14:30 UTC). While not an ORM N+1 bug, it is a textbook production lesson on the exact hazard you measured in Demo 2: <strong>row-count multiplication from a database query can silently blow past memory or array bounds downstream</strong>. Always bound and validate database result sizes!</li>
  <li><strong>Discord (blog published 6 March 2023):</strong> While migrating trillions of messages from 177 Cassandra nodes to 72 ScyllaDB nodes, Discord built Rust data services that eliminated redundant per-request database work through request coalescing — helping drop read <code>p99</code> from <code>40&ndash;125 ms</code> down to <code>15 ms</code> and write <code>p99</code> from <code>5&ndash;70 ms</code> down to <code>5 ms</code>. At any scale — from a 6 GB VPS to trillions of messages — cutting unnecessary database round-trips is one of the highest-leverage wins in backend engineering.</li>
</ul>

<h3>7. How teams do this at work</h3>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Safe ORM defaults from day one</div><div class="lz-nsub">In Spring Boot: set <code>spring.jpa.open-in-view=false</code>, mark every <code>@ManyToOne</code>/<code>@OneToOne</code> as <code>FetchType.LAZY</code>, and set <code>hibernate.default_batch_fetch_size</code> as a safety net. In Prisma: default to <code>select</code> DTOs instead of wide <code>include</code> and clamp every pagination <code>take</code>/<code>limit</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Automated query-count &amp; O(1) tests in PR CI</div><div class="lz-nsub">Every list endpoint has an integration test asserting <code>queries &lt;= budget</code>, <code>queries(limit=50) == queries(limit=5)</code>, and a response-byte cap — failing PRs automatically before a single slow query reaches staging.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Staging load test with real network separation</div><div class="lz-nsub">Never sign off on ORM fixes using localhost timings alone. Run an approved Open-model load test against staging with a realistic database size and separate DB host, resetting <code>pg_stat_statements</code> before/after and sharing a before/after table (<code>p95</code>, SQL/req, <code>calls</code>, payload KB) with the tech lead.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Production query-rate alerts &amp; PR checklist</div><div class="lz-nsub">Alert on sudden jumps in <code>pg_stat_statements</code> <code>calls/sec</code> (not just <code>mean_exec_time</code>!), keep <code>statement_timeout</code> enabled, and inspect SQL logs in <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-7-1-sql-that">Debugging 7.1</a> whenever a new list feature ships.</div></div></div>
</div>

<h3>8. What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] &quot;You test a list endpoint locally and it responds in 12 ms, yet our slow-query log on production is empty while the page times out under load. Could that still be an N+1 bug?&quot;</strong>
    <ul>
      <li><em>Sample answer:</em> Yes — that is the classic N+1 signature! On localhost, 101 tiny primary-key lookups take ~10&ndash;15 ms because network RTT is near zero and each query takes microseconds (in Demo 1, <code>0.008 ms</code> mean). A slow-query log threshold like 100 ms records zero lines because no <em>individual</em> query is slow. Under production network RTT and concurrent users, those 101 round-trips per request multiply into thousands of SQL calls/second and saturate the connection pool. Checking <code>pg_stat_statements</code> by <code>calls</code> and <code>total_exec_time</code> (or counting SQL per request) exposes it immediately.</li>
      <li><em>Follow-up &quot;Why?&quot;:</em> &quot;Does adding a B-tree index fix an N+1 query?&quot; &rarr; No! In Demo 1 every single query already used a primary-key index scan; the cost comes from <em>100 extra round-trips, pool checkouts, and protocol/parse overhead</em>, not missing indexes.</li>
      <li><em>Common mistake:</em> Saying &quot;If the slow-query log is empty, PostgreSQL isn&#39;t the bottleneck&quot; or suggesting adding more indexes on <code>id</code>.</li>
    </ul>
  </li>
  <li><strong>[Junior &middot; 1&ndash;2 years] &quot;How does Prisma&#39;s <code>include</code> avoid N+1 by default, and why do we still prefer <code>select</code> over <code>include</code>?&quot;</strong>
    <ul>
      <li><em>Sample answer:</em> By default (<code>relationLoadStrategy: &#39;query&#39;</code>), Prisma runs 1 query for the parent list, extracts unique foreign keys, and runs 1 batched <code>WHERE id IN (...)</code> query per included relation — so 100 items stay at 2 constant SQL queries instead of 101 (and on PostgreSQL you can also opt into <code>relationLoadStrategy: &#39;join&#39;</code> for 1 query). We still prefer <code>select</code> over <code>include</code> because <code>include</code> fetches <em>every</em> column of both tables: as Demo 2 measured, pulling unused <code>TEXT</code>/JSON columns inflated payload <strong>54.2&times;</strong> (<code>8.7 KB &rarr; 471.5 KB</code>) and risks leaking sensitive fields like <code>passwordHash</code>.</li>
      <li><em>Follow-up &quot;Why?&quot;:</em> &quot;What if I wrap <code>prisma.device.findMany(...)</code> inside <code>Promise.all(tickets.map(...))</code>?&quot; &rarr; Still N+1 and actually worse for concurrency! Prisma only auto-batches identical <code>findUnique</code> calls in the same tick, not <code>findMany</code>, so <code>Promise.all</code> fires 100 queries simultaneously and starves the connection pool.</li>
      <li><em>Common mistake:</em> Claiming Prisma <code>include</code> always runs a SQL <code>JOIN</code>, or claiming <code>Promise.all</code> eliminates N+1.</li>
    </ul>
  </li>
  <li><strong>[Mid-level] &quot;In Spring Boot JPA, you replaced N+1 with <code>JOIN FETCH</code> on two <code>@OneToMany</code> collections, got <code>MultipleBagFetchException</code>, and a teammate suggests changing both fields from <code>List</code> to <code>Set</code>. What happens if you approve that PR?&quot;</strong>
    <ul>
      <li><em>Sample answer:</em> I would request changes! Switching <code>List</code> to <code>Set</code> only hides the exception and silently creates a <strong>Cartesian product</strong>: every parent row is multiplied by <code>M &times; K</code> child combinations (in Demo 2, 50 tickets &times; 12 devices &times; 15 logs transferred <strong>9,000 rows</strong> and drove <code>p95</code> to <code>564.32 ms</code>, whereas splitting into 3 batched queries transferred 1,400 rows at <code>p95 = 3.23 ms</code> — <strong>174.7&times; faster</strong>!). Also, combining <code>JOIN FETCH</code> on a <code>@OneToMany</code> collection with <code>Pageable</code> causes Hibernate to paginate in JVM memory (<code>HHH90003004</code>). Better fixes: split into two queries inside one read-only transaction, use <code>hibernate.default_batch_fetch_size</code>, or fetch a flat DTO projection.</li>
      <li><em>Follow-up &quot;Why?&quot;:</em> &quot;Why must <code>@ManyToOne</code> be explicitly annotated <code>FetchType.LAZY</code>?&quot; &rarr; Because JPA defaults <code>@ManyToOne</code> and <code>@OneToOne</code> to <code>EAGER</code>, triggering hidden queries even on endpoints that never touch those associations.</li>
      <li><em>Common mistake:</em> Assuming &quot;1 SQL query is always faster than 2 or 3 SQL queries&quot; or approving the <code>List &rarr; Set</code> workaround.</li>
    </ul>
  </li>
  <li><strong>[Senior / SRE &middot; 3+ years] &quot;How would you prevent N+1 and over-fetching regressions permanently across a team of 15 backend engineers shipping daily PRs?&quot;</strong>
    <ul>
      <li><em>Sample answer:</em> Combine three layers rather than relying on code review memory: (1) <strong>Architectural defaults</strong> — <code>open-in-view=false</code>, <code>FetchType.LAZY</code> everywhere, mandatory DTO/<code>select</code> types, and server-side <code>limit</code> caps; (2) <strong>CI query-budget tests</strong> — wrap the test client/datasource (<code>AsyncLocalStorage</code> + Prisma <code>$on(&#39;query&#39;)</code> in Node, or <code>datasource-proxy</code> in Spring Boot) and assert both a hard query ceiling AND <strong><code>O(1)</code> page-size invariance</strong> (<code>queries(limit=50) === queries(limit=5)</code>) plus a payload-size cap; (3) <strong>Production observability</strong> — track <code>pg_stat_statements</code> <code>calls/sec</code> and <code>rows/call</code> per release so any sneaky regression that slips past tests triggers an alert right after deploy.</li>
      <li><em>Follow-up &quot;Why?&quot;:</em> &quot;Why check <code>queries(limit=50) === queries(limit=5)</code> instead of only checking <code>queries &lt;= 10</code>?&quot; &rarr; Because a fixture with only 3 seed rows makes an N+1 bug run <code>1 + 3 = 4</code> queries, which silently passes a <code>&lt;= 10</code> threshold! Comparing two different page sizes proves scaling is <code>O(1)</code>, not <code>O(N)</code>.</li>
      <li><em>Common mistake:</em> Suggesting only &quot;turn on SQL logging in dev&quot; or &quot;use a global counter variable in tests&quot; (which breaks under parallel tests).</li>
    </ul>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li><strong>Run all three demos locally against real PostgreSQL 14</strong> at <code>127.0.0.1</code> (requires <code>cong-cu/pg-tam.mjs</code> from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Lesson 0.3</a>):<br>
  <code>node chay/perf-8-3-n-cong-1/01-n-cong-1-duoi-tai.mjs</code><br>
  <code>node chay/perf-8-3-n-cong-1/02-nap-qua-nhieu-va-tich-de-cac.mjs</code><br>
  <code>node --test chay/perf-8-3-n-cong-1/03-dem-truy-van-trong-test.mjs</code></li>
  <li><strong>Test how N+1 scales with page size (Demo 1):</strong> In <code>chay/perf-8-3-n-cong-1/01-n-cong-1-duoi-tai.mjs</code>, temporarily change <code>const PAGE_LIMIT = 100;</code> to <code>20</code> and then to <code>150</code>, re-run Part A and Part C, and observe how <code>/n1</code> latency grows roughly linearly with <code>PAGE_LIMIT</code> while <code>/batch</code> and <code>/join</code> stay nearly flat. Restore <code>PAGE_LIMIT = 100</code> afterward.</li>
  <li><strong>Add a 5th automated guard test for Cartesian row explosion (Demo 3):</strong> In <code>chay/perf-8-3-n-cong-1/03-dem-truy-van-trong-test.mjs</code>, inspect how <code>assertQueryBudget</code> checks <code>maxRows</code>. Add a tiny route or test assertion verifying that fetching 50 tickets with rooms must never exceed <code>maxRows: 100</code> (50 tickets + at most 30 unique rooms = 80 rows), run <code>node --test</code> to confirm it passes, then revert your experiment or save it in your own LabFlow repo.</li>
  <li><strong>Record your Chapter 8.3 milestone in <code>perf-log.md</code>:</strong> Append a short entry to your <code>perf-log.md</code> (started in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-4-lab">Lab 0</a>) noting your machine&#39;s measured Demo 1 Part C <code>p95</code> drop (<code>/n1</code> &rarr; <code>/batch</code> &rarr; <code>/join</code>), Demo 2&#39;s Cartesian <code>p95</code> drop (Mode C &rarr; Mode D), and one list endpoint in your own project where you will add an <code>O(1)</code> query-count test.</li>
</ol>
<p><strong>Done when:</strong> All three scripts exit with code <code>0</code> (with 4/4 passing tests in Demo 3 and zero leftover PostgreSQL processes), you have verified linear vs constant scaling in Demo 1, and your <code>perf-log.md</code> records the before/after numbers from your machine.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">N+1 Query Problem</span><span class="v">Executing 1 query for a list of N items followed by N separate queries (one per item) for related data — turning 1 page into 101+ round-trips.</span></div>
  <div class="kv"><span class="k">Batched IN / ANY Fetch</span><span class="v">Loading related rows for an entire page in 1 extra query (<code>WHERE id IN (...)</code>); default strategy of Prisma <code>include</code> and Hibernate <code>@BatchSize</code>.</span></div>
  <div class="kv"><span class="k">JOIN FETCH / @EntityGraph</span><span class="v">JPA mechanisms that eagerly fetch chosen associations in a single SQL <code>JOIN</code> for a specific query without flipping global <code>FetchType.EAGER</code>.</span></div>
  <div class="kv"><span class="k">Over-fetching</span><span class="v">Loading unused heavy columns (<code>SELECT *</code>, wide <code>include</code>) or deep relations that inflate DB I/O, RAM, JSON payload, and egress bandwidth.</span></div>
  <div class="kv"><span class="k">Cartesian Product Explosion</span><span class="v">Row multiplication (<code>M &times; K</code> per parent) caused by <code>JOIN</code>ing two or more <code>@OneToMany</code> collections in one SQL query.</span></div>
  <div class="kv"><span class="k">AsyncLocalStorage</span><span class="v">Node.js built-in async context store that tracks per-request state (such as SQL query counts) safely across concurrent HTTP requests.</span></div>
  <div class="kv"><span class="k">O(1) Query Invariance Test</span><span class="v">An automated test proving an endpoint executes the exact same number of SQL queries whether the page has 5 items or 50 items.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>One unoptimized list page of 100 items silently fires <strong>101 SQL queries</strong> — fast enough on quiet localhost (<code>10.6 ms</code>) to fool developers, yet devastating once network RTT and concurrency arrive (Demo 1 Part C: <code>p95 = 855.8 ms</code> and <code>peak_q = 36</code> at just 55 req/s).</li>
  <li>Individual N+1 queries take microseconds (<code>0.008 ms</code> mean in Demo 1) and are <strong>invisible to slow-query logs</strong> — spot them via <code>pg_stat_statements</code> (<code>calls</code> + <code>total_exec_time</code>) and per-request query-count tests.</li>
  <li>In <strong>Prisma</strong>, default <code>include</code> already batches into 2 SQL queries (<code>IN (...)</code>), while <code>select</code> avoids over-fetching heavy/sensitive columns; never assume <code>Promise.all(items.map(...findMany...))</code> fixes N+1.</li>
  <li>In <strong>JPA / Hibernate</strong>, always override <code>@ManyToOne</code>/<code>@OneToOne</code> to <code>FetchType.LAZY</code>, disable <code>open-in-view</code>, and choose per-query <code>JOIN FETCH</code> / <code>@EntityGraph</code> (for to-one), <code>default_batch_fetch_size</code> (for paginated or multiple to-many), or DTO projections.</li>
  <li><strong>Fewer SQL queries is not always faster:</strong> in Demo 2, over-fetching <code>SELECT *</code> inflated JSON payload <strong>54.2&times;</strong> (<code>8.7 &rarr; 471.5 KB</code>), and 1 Cartesian <code>JOIN</code> across two child tables (9,000 rows, <code>p95 = 564.32 ms</code>) lost by <strong>174.7&times;</strong> to 3 clean batched queries (1,400 rows, <code>p95 = 3.23 ms</code>) returning the exact same JSON.</li>
  <li>Lock in your wins permanently with an automated <strong>query-count + <code>O(1)</code> scaling + payload-byte test</strong> using <code>AsyncLocalStorage</code> (Node) or <code>datasource-proxy</code> (Spring Boot) — next, <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-4-pool">Lesson 8.4</a> measures how to size the connection pool itself.</li>
</ul>

<a class="link-card" href="https://www.postgresql.org/docs/current/pgstatstatements.html" target="_blank" rel="noopener">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Docs — pg_stat_statements</span><span class="lc-sub">Official reference for tracking query call counts and total_exec_time to catch high-frequency N+1 queries invisible to slow logs.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Official Documentation</span><span class="lc-sub">Reference for join strategies, EXPLAIN plans, and why planner choices differ between batched IN lookups and multi-table JOINs.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Documentation</span><span class="lc-sub">Documentation for AsyncLocalStorage (node:async_hooks) and the built-in node:test runner used to build per-request SQL guards in Demo 3.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog — 18 November 2025 Outage Postmortem</span><span class="lc-sub">Real incident showing how unexpected duplicate rows from a database query doubled output size and crashed downstream preallocation limits.</span></span>
</a>
<a class="link-card" href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">
  <span class="lc-ico">💬</span>
  <span class="lc-body"><span class="lc-title">Discord Engineering — How Discord Stores Trillions of Messages</span><span class="lc-sub">Production case study on cutting redundant database round-trips and coalescing requests to drop read p99 from 40–125 ms to 15 ms.</span></span>
</a>
<a class="link-card" href="https://github.com/brettwooldridge/HikariCP/wiki/About-Pool-Sizing" target="_blank" rel="noopener">
  <span class="lc-ico">🧵</span>
  <span class="lc-body"><span class="lc-title">HikariCP Wiki — About Pool Sizing</span><span class="lc-sub">Explains why database connection pools stay intentionally small — and why N+1 round-trips saturate them so fast (deep dive in Lesson 8.4).</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 8 &middot; Bài 8.3 &middot; Cơ sở dữ liệu dưới tải</span>
<h2>Một trang danh sách âm thầm bắn 101 truy vấn — và nạp quá nhiều cũng đánh sập API chẳng kém</h2>
<p class="lead">Ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-1-neu-da-hoc-pg">Bài 8.1</a> và <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-2-tim-cham">Bài 8.2</a>, bạn đã biết dùng <code>EXPLAIN (ANALYZE, BUFFERS)</code> và <code>pg_stat_statements</code> để tìm truy vấn chậm. Nhưng có một sát thủ cơ sở dữ liệu khét tiếng KHÔNG BAO GIỜ lọt vào slow-query log ngưỡng 100 ms: <strong>truy vấn N+1 (N+1 queries)</strong> — nơi từng câu SQL đơn lẻ chỉ tốn 8 micro-giây trên đúng chỉ mục khoá chính, nhưng một trang danh sách lại bắn ra tới 101 câu như thế. Trong bài này, bạn sẽ tự tay đo N+1 trên PostgreSQL 14 thật dưới tải mô hình mở và độ trễ mạng nội bộ VPC — chứng kiến mức tải nhẹ 55 req/s phình lên <code>p95 = 855,8 ms</code> rồi rơi <strong>276,1 lần</strong> xuống <code>3,1 ms</code> sau khi sửa (Demo 1) — so sánh cơ chế sinh SQL của <strong>Prisma</strong> (<code>include</code>, <code>select</code>, <code>relationLoadStrategy</code>) và <strong>JPA/Hibernate</strong> (<code>JOIN FETCH</code>, <code>@EntityGraph</code>, <code>@BatchSize</code>, DTO projection), chứng minh vì sao <strong>nạp quá nhiều (over-fetching) và vụ nổ tích Đề-các (Cartesian product)</strong> khiến 1 câu SQL <code>JOIN</code> chậm gấp <strong>174,7 lần</strong> 3 câu truy vấn gom lô (Demo 2), và dựng bộ test tự động <code>node:test</code> + <code>AsyncLocalStorage</code> đếm số SQL mỗi request để chặn N+1 ngay trong CI trước khi merge code (Demo 3).</p>

<h3>1. Một trang danh sách thành 101 truy vấn — và ảo giác &quot;máy em chạy 10 ms&quot; (Demo 1)</h3>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/api-design/learn?lessonSlug=api-3-4-sap-xep">API Design 3.4 — Sắp xếp, chọn trường và nhúng quan hệ</a> (và đã giới thiệu riêng từng công nghệ ở <a href="/courses/prisma-orm/learn?lessonSlug=pr-9-2-n-cong-1">Prisma 9.2 — N+1 ở đủ mọi dạng</a>, <a href="/courses/spring-boot/learn?lessonSlug=sb-7-1-n-cong-1">Spring Boot 7.1 — Vấn đề N+1: phát hiện và sửa</a>, và <a href="/courses/nodejs/learn?lessonSlug=nodejs-7-4-quan-he-va-n-plus-1">Node.js 7.4 — Quan hệ, và bẫy N+1 đo bằng số thật</a>): khái niệm N+1 là gì, vì sao API cho phép <code>include</code>/<code>fields</code> theo danh sách đóng, và sự khác biệt căn bản giữa truy vấn lặp với truy vấn gộp. Ở đây chúng ta <strong>không</strong> giảng lại phần nhập môn đó — mà đi thẳng vào <strong>đo tác động N+1 dưới tải đồng thời mô hình mở và độ trễ mạng thật</strong> trên PostgreSQL 14, đặt Prisma cạnh JPA để tránh các bẫy đặc thù, đo cả chiều ngược lại (nạp quá nhiều), và tự động hoá chốt chặn đếm SQL trong test.</p></div>

<p><strong>Chưa học mấy bài kia? Tóm gọn trong 30 giây:</strong> Lỗi <strong>N+1</strong> xảy ra khi một API chạy <strong>1</strong> câu SQL để lấy danh sách <code>N</code> bản ghi cha (ví dụ 100 phiếu bảo trì LabFlow), rồi với mỗi dòng lại chạy thêm <strong>1</strong> câu SQL nữa để lấy dữ liệu liên quan (thông tin phòng lab của phiếu đó). Một trang 100 dòng lập tức biến thành <code>1 + 100 = 101</code> lượt đi-về (round-trip) xuống cơ sở dữ liệu. Nếu trong vòng lặp đó bạn còn nạp thêm người phụ trách và danh sách thiết bị, một cú tải trang âm thầm nhân thành <code>1 + 100 + 100 + 100 = 301</code> câu SQL.</p>

<p>Hãy hình dung lại <strong>quán phở giờ trưa</strong>. Một đoàn khách 100 người gọi 100 bát phở, mỗi bát kèm đĩa chanh ớt. Làm kiểu <strong>N+1</strong> giống hệt anh phục vụ bưng xong 100 bát rồi chạy đi chạy lại vào bếp đúng <strong>100 chuyến riêng biệt</strong>, mỗi chuyến chỉ cầm ĐÚNG một lát chanh. Lúc quán vắng tanh và cửa bếp cách bàn đúng hai bước chân (chính là <code>127.0.0.1</code> trên máy Mac dev của bạn), chạy 100 chuyến nhoáng cái xong — chỉ hơn 10 ms! Nhưng khi bếp nằm cách một khoảng sân (CSDL đặt ở máy khác trong mạng nội bộ VPC, mỗi lượt đi-về tốn 0,5&ndash;1 ms) và 55 bàn cùng gọi đồ một lúc, cửa bếp kẹt cứng ngay lập tức.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">N+1 ngây thơ</span><span class="lz-t">1 + 100 = 101 lượt đi-về</span><span class="lz-d">1 câu lấy 100 phiếu, rồi 100 câu <code>WHERE id = $1</code> nối tiếp nhau — trả tiền độ trễ mạng (RTT), phân tích gói tin và mượn kết nối pool thêm 100 lần.</span></div>
<div class="lz-step"><span class="lz-k">Gom lô IN (Prisma / @BatchSize)</span><span class="lz-t">2 lượt cố định</span><span class="lz-d">1 câu lấy 100 phiếu; app lọc các <code>room_id</code> duy nhất rồi chạy ĐÚNG 1 câu <code>WHERE id IN (...)</code>; ghép trong RAM bằng <code>Map</code>. Dù N=5 hay N=100 vẫn chỉ 2 câu.</span></div>
<div class="lz-step"><span class="lz-k">1 câu JOIN (JOIN FETCH / EntityGraph)</span><span class="lz-t">1 lượt đi-về duy nhất</span><span class="lz-d">1 câu SQL <code>JOIN</code> kéo cột phiếu + cột phòng về luôn. Tiết kiệm thêm 1 lượt mạng — rất đẹp cho quan hệ <code>@ManyToOne</code>, nhưng nguy hiểm nếu ghép nhiều bảng con <code>@OneToMany</code> (Demo 2).</span></div>
</div>

<p>Giờ hãy đo cả ba cách trên <strong>PostgreSQL 14 thật</strong> có bật <code>pg_stat_statements</code>, connection pool cỡ 6, với bảng phiếu bảo trì LabFlow (80 phòng lab, 2.000 phiếu, đã đánh đầy đủ chỉ mục trên <code>lab_tickets(created_at DESC, id DESC)</code> và khoá chính). Lưu ý: <strong>mọi câu truy vấn đều trúng chỉ mục</strong> — đây là phép đo thuần tuý tác hại của N+1 chứ không phải thiếu index. <em>Lưu ý: cả ba demo trong bài cần tệp <code>cong-cu/pg-tam.mjs</code> đã dựng ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Bài 0.3 — Dựng lab</a> (hãy tạo thư mục <code>cong-cu/</code> theo bài đó trước để Node tìm thấy module).</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-8-3-n-cong-1/01-n-cong-1-duoi-tai.mjs (trích đoạn ba nhánh xử lý chính)</span>
<span class="tok-comment">// Cần cong-cu/pg-tam.mjs dựng ở Bài 0.3 (perf-0-3-cai-lab) và ./pg-wire.mjs</span>
if (u.pathname === &#39;/n1&#39;) {
  const tickets = await pool.query(
    &#96;SELECT id, room_id, title, priority, status, created_at FROM lab_tickets ORDER BY created_at DESC, id DESC LIMIT &#36;{limit}&#96;
  );
  data = [];
  for (const t of tickets) {
    <span class="tok-comment">// 100 lượt đi-về nối tiếp — y hệt vòng lặp tự viết hoặc lazy-loading trong ORM</span>
    const [room] = await pool.query(
      &#96;SELECT id, code, building, manager_name FROM lab_rooms WHERE id = &#36;{Number(t.room_id)}&#96;
    );
    data.push({ ...t, room });
  }
} else if (u.pathname === &#39;/batch&#39;) {
  <span class="tok-comment">// 2 câu SQL: giống hệt Prisma include mặc định và Hibernate @BatchSize</span>
  const tickets = await pool.query(
    &#96;SELECT id, room_id, title, priority, status, created_at FROM lab_tickets ORDER BY created_at DESC, id DESC LIMIT &#36;{limit}&#96;
  );
  const roomIds = [...new Set(tickets.map((t) =&gt; Number(t.room_id)))];
  const rooms = await pool.query(
    &#96;SELECT id, code, building, manager_name FROM lab_rooms WHERE id IN (&#36;{roomIds.join(&#39;,&#39;)})&#96;
  );
  const roomMap = new Map(rooms.map((r) =&gt; [r.id, r]));
  data = tickets.map((t) =&gt; ({ ...t, room: roomMap.get(t.room_id) }));
} else if (u.pathname === &#39;/join&#39;) {
  <span class="tok-comment">// 1 câu SQL: giống hệt JPA JOIN FETCH / @EntityGraph / Prisma relationLoadStrategy: &#39;join&#39;</span>
  const rows = await pool.query(
    &#96;SELECT t.id, t.room_id, t.title, t.priority, t.status, t.created_at,
            r.code AS room_code, r.building AS room_building, r.manager_name AS room_manager
     FROM lab_tickets t JOIN lab_rooms r ON r.id = t.room_id
     ORDER BY t.created_at DESC, t.id DESC LIMIT &#36;{limit}&#96;
  );
  <span class="tok-comment">// chuyển từng dòng JOIN phẳng thành { ...ticket, room: { ... } }</span>
}</code></pre>

<p>Chạy Demo 1 trên máy bạn (mất khoảng 6 giây):</p>
<pre><code class="language-bash">node chay/perf-8-3-n-cong-1/01-n-cong-1-duoi-tai.mjs</code></pre>

<p>Kết quả đo thật trên máy soạn (macOS arm64, Node v26.8.1, PostgreSQL 14.19, một lần chạy — con số trên máy bạn sẽ khác):</p>

<div class="out">=== DEMO 1: 1 TRANG DANH SACH (100 DONG) = 101 TRUY VAN N+1 vs BATCH IN vs JOIN ===
Env: darwin arm64 | Node v26.8.1 | PostgreSQL 14.19 (Homebrew)
Target: http://127.0.0.1:19734 -&gt; PG 127.0.0.1:19733 | Pool=6 | Page=100 tickets

--- PHAN A: 1 REQUEST DON LE (AO GIAC &quot;MAY EM CHAY NHANH LAM&quot;) ---
  Localhost (RTT ~0ms):
    N+1 (101 SQL): 10.6ms (101 SQL)
    Batch IN (2 SQL): 1.3ms (2 SQL)
    JOIN (1 SQL): 0.9ms (1 SQL)
  Mang noi bo VPC (gia lap RTT +0.8ms/SQL):
    N+1 (101 SQL): 152.6ms (101 SQL)
    Batch IN (2 SQL): 4.9ms (2 SQL)
    JOIN (1 SQL): 3.0ms (1 SQL)

--- PHAN B: TAI MO HINH MO (260 req/s x 1.2s = 312 req, RTT=0ms, PG that) ---

A) Naive N+1 (1 + 100 = 101 SQL/req)
  HTTP   : ok=312/312 err=0 | RPS=258.9 | payload=23.0KB
  Latency: p50=14.9ms | p95=43.4ms | p99=47.2ms
  Pool   : total_sql=31512 (101.0 SQL/req) | avg_pool_wait=0.033ms/sql | peak_queue=7
  pg_stat_statements top (calls | total_ms | mean_ms | query):
    31200|237.22|0.008|SELECT id, code, building, manager_name FROM lab_rooms WHERE id = $1
    312|25.80|0.083|SELECT id, room_id, title, priority, status, created_at FROM lab_tickets

B) Batch IN / Prisma include / JPA @BatchSize (2 SQL/req)
  HTTP   : ok=312/312 err=0 | RPS=260.6 | payload=23.0KB
  Latency: p50=1.2ms | p95=2.5ms | p99=5.6ms
  Pool   : total_sql=624 (2.0 SQL/req) | avg_pool_wait=0.004ms/sql | peak_queue=0
  pg_stat_statements top (calls | total_ms | mean_ms | query):
    312|24.95|0.080|SELECT id, room_id, title, priority, status, created_at FROM lab_tickets
    312|8.01|0.026|SELECT id, code, building, manager_name FROM lab_rooms WHERE id IN ($1,$

C) Single JOIN / JPA JOIN FETCH / @EntityGraph (1 SQL/req)
  HTTP   : ok=312/312 err=0 | RPS=258.1 | payload=23.0KB
  Latency: p50=1.4ms | p95=18.6ms | p99=30.9ms
  Pool   : total_sql=312 (1.0 SQL/req) | avg_pool_wait=0.050ms/sql | peak_queue=3
  pg_stat_statements top (calls | total_ms | mean_ms | query):
    312|169.15|0.542|SELECT t.id, t.room_id, t.title, t.priority, t.status, t.created_at, r.c

--- PHAN C: TAI MODEST 55 req/s KHI CO MANG NOI BO (+0.5ms RTT/SQL, Pool=6) ---
  A) /n1    | ok=66/66 | p50=728.3ms p95=855.8ms p99=861.4ms | avg_wait=5.34ms/sql peak_q=36
  B) /batch | ok=66/66 | p50=3.9ms p95=4.4ms p99=4.9ms | avg_wait=0.00ms/sql peak_q=0
  C) /join  | ok=66/66 | p50=2.4ms p95=3.1ms p99=5.7ms | avg_wait=0.01ms/sql peak_q=0</div>

<p>Đọc kỹ từng khối số liệu đó — bốn bài học xương máu hiện ra ngay trước mắt:</p>

<table>
<thead>
<tr><th>Kịch bản</th><th>N+1 ngây thơ (101 SQL)</th><th>Batch IN (2 SQL)</th><th>Single JOIN (1 SQL)</th><th>Bài học rút ra</th></tr>
</thead>
<tbody>
<tr><td>1 request vắng, localhost (RTT ~0 ms)</td><td>10,6 ms</td><td>1,3 ms</td><td><strong>0,9 ms</strong></td><td>10,6 ms đánh lừa dev trên máy cá nhân khiến N+1 lọt ra production</td></tr>
<tr><td>1 request vắng, mạng VPC (+0,8 ms/SQL)</td><td><strong>152,6 ms</strong></td><td>4,9 ms</td><td><strong>3,0 ms</strong></td><td>101 lượt mạng thổi phồng độ trễ gấp <strong>50,9 lần</strong> so với JOIN</td></tr>
<tr><td>260 req/s mô hình mở, RTT = 0 ms</td><td><code>p95=43,4 ms</code> &middot; <strong>31.512 SQL</strong></td><td><strong><code>p95=2,5 ms</code></strong> &middot; 624 SQL</td><td><code>p95=18,6 ms</code> &middot; 312 SQL</td><td>Ngay cả khi RTT = 0 ms, N+1 vẫn có <code>p95</code> tệ gấp <strong>17,4 lần</strong> Batch IN</td></tr>
<tr><td>55 req/s mô hình mở, mạng VPC (+0,5 ms/SQL, Pool=6)</td><td><strong><code>p95=855,8 ms</code></strong> &middot; <code>peak_q=36</code></td><td><code>p95=4,4 ms</code> &middot; <code>peak_q=0</code></td><td><strong><code>p95=3,1 ms</code></strong> &middot; <code>peak_q=0</code></td><td>Pool sập hàng đợi ngay ở mức 55 req/s; Batch IN giảm <code>p95</code> <strong>194,5 lần</strong>, JOIN giảm <strong>276,1 lần</strong></td></tr>
</tbody>
</table>

<ul>
  <li><strong>Vì sao <code>Batch IN</code> thắng <code>Single JOIN</code> ở Phần B (RTT = 0 ms), còn <code>Single JOIN</code> nhỉnh hơn ở Phần C (RTT &gt; 0 ms)?</strong> Nhìn vào <code>pg_stat_statements</code> ở Phần B: <code>Batch IN</code> chỉ đốt <code>24,95 + 8,01 = 32,96 ms</code> trong PostgreSQL vì câu đầu đi thẳng theo chỉ mục <code>idx_tickets_created_id</code> lấy 100 dòng, câu sau tra nhanh 80 khoá chính; còn câu <code>JOIN ... ORDER BY ... LIMIT 100</code> trên bảng 2.000 dòng tốn <code>169,15 ms</code> (<code>mean 0,542 ms</code>) do planner chọn phương án join+sort rộng hơn. Khi có độ trễ mạng thật ở Phần C, bớt được 1 lượt đi-về giúp <code>Single JOIN</code> vượt lên (<code>3,1 ms</code> so với <code>4,4 ms</code>). Cả hai đều đè bẹp N+1 hàng trăm lần — còn chọn 1 hay 2 câu thì luôn đo trên chính schema và mạng của bạn!</li>
  <li><strong>Vì sao <code>peak_q = 36</code> bùng lên ngay ở 55 req/s trong Phần C?</strong> Theo định luật Little (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-2-thong-luong">Bài 1.2</a>), 55 req/s &times; 101 SQL/req = <code>5.555 SQL/giây</code>. Mỗi câu giữ một kết nối khoảng ~1,1 ms (độ mịn bộ hẹn giờ OS cho RTT 0,5 ms + thời gian chạy), đòi hỏi <code>5.555 &times; 0,0011 &approx; 6,1</code> kết nối đồng thời trên bể chỉ có 6 suất. Vừa chạm 100% bão hoà là hàng đợi vọt lên 36 lượt chờ và kéo <code>p95</code> lên <code>855,8 ms</code>!</li>
</ul>

<div class="note-ct"><strong>Liên hệ cuongthai.com:</strong> Express + Prisma và PostgreSQL hiện chạy chung trên một VPS 6 GB RAM qua Docker Compose, nên thử tay một mình trên loopback thấy độ trễ cực nhỏ — y hệt con số <code>10,6 ms</code> ở Phần A. Nhưng khi nhiều người dùng vào cùng lúc (hoặc sau này tách PostgreSQL sang máy chủ/CSDL quản lý riêng qua mạng VPC), chỉ một API danh sách dính N+1 là đủ làm nghẽn connection pool nhỏ của Prisma và đẩy các request chậm lao thẳng vào bức tường timeout <code>524</code> (~100&ndash;125 giây) của Cloudflare.</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — tin vào <code>log_min_duration_statement = 100ms</code> để tìm N+1.</strong> Nhìn lại dòng <code>pg_stat_statements</code> của N+1 ngây thơ ở Demo 1 Phần B: <code>31200 calls | 237.22 ms total | 0.008 ms mean</code>. Mỗi câu <code>SELECT ... FROM lab_rooms WHERE id = $1</code> chỉ chạy hết <strong>8 micro-giây</strong>! Nhật ký truy vấn chậm đặt ngưỡng 50 ms hay 100 ms sẽ ghi nhận <strong>0 dòng</strong> trong khi API đang treo cứng. Muốn bắt N+1 trên production, phải xếp <code>pg_stat_statements</code> theo <code>calls</code> và <code>total_exec_time</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-2-tim-cham">Bài 8.2</a>), và đếm số truy vấn mỗi request ngay trong bộ test (Mục 5).</p></div>

<h3>2. Prisma: <code>include</code>, <code>select</code> và những chỗ N+1 vẫn lẻn vào</h3>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/prisma-orm/learn?lessonSlug=pr-4-2-select-include">Prisma 4.2 — select, include, và nắn hình kết quả</a>: cú pháp cơ bản để chọn cột và nhúng quan hệ trong Prisma. Ở đây ta đi sâu vào <strong>chiến lược SQL thật mà Prisma sinh ra bên dưới</strong> và ba cái bẫy hiệu năng mà lập trình viên Node.js vẫn dính khi hệ thống chịu tải.</p></div>

<p>Một hiểu nhầm rất phổ biến khi mới học Node.js là nghĩ <code>prisma.labTicket.findMany({ include: { room: true } })</code> gây ra N+1. <strong>Không hề!</strong> Mặc định, Prisma dùng chiến lược <strong>tách truy vấn gom lô</strong> (<code>relationLoadStrategy: &#39;query&#39;</code>): nó chạy 1 câu lấy 100 phiếu, tự rút danh sách <code>roomId</code> duy nhất trong bộ nhớ, rồi bắn <strong>1 câu gộp</strong> <code>SELECT ... FROM &quot;LabRoom&quot; WHERE &quot;id&quot; IN ($1, $2, ...)</code> — đúng hệt chế độ B (2 câu SQL) ta vừa đo ở Demo 1! Trên PostgreSQL và MySQL, các bản Prisma mới còn hỗ trợ tuỳ chọn <code>relationLoadStrategy: &#39;join&#39;</code>, biên dịch thành 1 câu SQL duy nhất dùng <code>LEFT JOIN LATERAL</code> (chế độ C).</p>

<p>Vậy N+1 vẫn lẻn vào dự án Prisma (đồ án nhóm hay backend cuongthai.com) bằng đường nào? Qua <strong>vòng lặp ở tầng code ứng dụng</strong> và các <strong>hàm phụ gọi DB nằm trong <code>.map()</code></strong>! Đoạn mã TypeScript dưới đây dùng để minh hoạ cú pháp Prisma chuẩn (đoạn này không chạy trực tiếp trong bài — cần cài gói <code>@prisma/client</code> và sinh schema; hành vi SQL tương đương — 101 câu so với 2 câu <code>IN</code> và 1 câu <code>JOIN</code> — đã chạy đo thật trên PostgreSQL 14 ở Demo 1 và Demo 2):</p>

<pre><code class="language-typescript"><span class="tok-comment">// Mã Prisma Client minh hoạ (không chạy trực tiếp trong bài; cơ chế SQL đã đo thật ở Demo 1 &amp; 2)</span>

<span class="tok-comment">// XẤU 1 — Vòng lặp N+1 kinh điển (1 + 100 = 101 câu SQL)</span>
const tickets = await prisma.labTicket.findMany({
  take: 100,
  orderBy: [{ createdAt: &#39;desc&#39; }, { id: &#39;desc&#39; }],
});
const resultBad = [];
for (const t of tickets) {
  const room = await prisma.labRoom.findUnique({ where: { id: t.roomId } });
  resultBad.push({ ...t, room });
}

<span class="tok-comment">// XẤU 2 — Nạp quá nhiều bằng include rộng (4 SQL — 1 câu cha + 3 câu gom lô, và kéo cả cột TEXT/JSON nặng &amp; cột nhạy cảm!)</span>
const resultBloated = await prisma.labTicket.findMany({
  take: 100,
  orderBy: [{ createdAt: &#39;desc&#39; }, { id: &#39;desc&#39; }],
  include: { room: true, devices: true, logs: true }, <span class="tok-comment">// kéo theo rawDiagnosticDump &amp; floorBlueprintJson!</span>
});

<span class="tok-comment">// TỐT — select tinh gọn (2 SQL với &#39;query&#39; mặc định, hoặc 1 SQL với relationLoadStrategy: &#39;join&#39;)</span>
const resultGood = await prisma.labTicket.findMany({
  take: 100,
  orderBy: [{ createdAt: &#39;desc&#39; }, { id: &#39;desc&#39; }],
  select: {
    id: true,
    title: true,
    priority: true,
    status: true,
    createdAt: true,
    room: {
      select: { id: true, code: true, building: true, managerName: true },
    },
  },
});</code></pre>

<table>
<thead>
<tr><th>Cách viết Prisma</th><th>Số câu SQL (Trang = 100)</th><th>Rủi ro phình payload</th><th>Khi nào nên dùng</th></tr>
</thead>
<tbody>
<tr><td><code>for (const t of list) await prisma.room.findUnique(...)</code></td><td><strong>101</strong> (N+1)</td><td>Thấp/trung bình</td><td><strong>Không bao giờ</strong> trong API danh sách</td></tr>
<tr><td><code>Promise.all(list.map(t =&gt; prisma.device.findMany(...)))</code></td><td><strong>101</strong> (N+1 dội bom cùng lúc!)</td><td>Trung bình</td><td><strong>Không bao giờ</strong> — <code>findMany</code> KHÔNG được Prisma tự gom lô và làm nghẽn pool tức thì</td></tr>
<tr><td><code>findMany({ include: { room: true } })</code></td><td><strong>2</strong> (<code>IN (...)</code>)</td><td><strong>Cao</strong> (kéo đủ mọi cột của cả hai bảng)</td><td>Chỉ dùng cho bảng siêu gọn, không có cột nặng/nhạy cảm</td></tr>
<tr><td><code>findMany({ select: { ..., room: { select: { ... } } } })</code></td><td><strong>2</strong> (hoặc <strong>1</strong> với <code>relationLoadStrategy: &#39;join&#39;</code>)</td><td><strong>Tối thiểu</strong></td><td><strong>Lựa chọn mặc định</strong> cho mọi endpoint danh sách</td></tr>
</tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — đổi <code>for ... await</code> thành <code>Promise.all(items.map(...))</code> rồi tưởng đã &quot;chữa xong N+1&quot;.</strong> Rất nhiều bạn sửa vòng lặp tuần tự thành <code>Promise.all(tickets.map(t =&gt; prisma.ticketDevice.findMany({ where: { ticketId: t.id } })))</code>. Đúng là Prisma có cơ chế tự gom lô (auto-batching) cho các lệnh <code>findUnique</code> giống nhau bắn trong cùng một nhịp event loop — <strong>nhưng nó KHÔNG gom lô <code>findMany</code> hay <code>findFirst</code></strong>! Thay vì 100 truy vấn chạy lần lượt, <code>Promise.all</code> nã cả 100 truy vấn đập cùng một mili-giây vào bể 6 kết nối, làm mọi người dùng khác phải đứng chờ. Hãy chữa N+1 bằng <code>select</code>/<code>include</code> hoặc một câu <code>where: { ticketId: { in: ids } }</code>, tuyệt đối không lấy <code>Promise.all</code> bọc vòng lặp truy vấn.</p></div>

<h3>3. JPA và Hibernate (Spring Boot): <code>JOIN FETCH</code>, <code>@EntityGraph</code>, <code>@BatchSize</code> và cái bẫy <code>EAGER</code> mặc định</h3>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/spring-boot/learn?lessonSlug=sb-7-2-lazy-eager">Spring Boot 7.2 — Lazy vs eager, LazyInitializationException và open-in-view</a> và <a href="/courses/spring-boot/learn?lessonSlug=sb-4-2-dto">Spring Boot 4.2 — DTO</a>: cơ chế proxy của Hibernate, lỗi <code>LazyInitializationException</code> là gì và vì sao không trả thẳng Entity. Ở đây ta đặt bốn công cụ nạp quan hệ của JPA cạnh nhau và chỉ thẳng bốn cái bẫy khiến API Spring Boot vẫn sập dưới tải.</p></div>

<p>Ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-7-5-spring-sua">Bài 7.5 — Cách sửa thường gặp trong Spring Boot</a>, bạn đã thấy để <code>spring.jpa.open-in-view=true</code> làm ghim chặt kết nối HikariCP trong suốt lúc render. Giờ hãy đi sâu vào chính cách Hibernate nạp quan hệ.</p>

<p>Trong Prisma, bạn xin quan hệ nào mới nạp quan hệ đó. Còn trong <strong>Jakarta Persistence (JPA) / Hibernate</strong>, quan hệ gắn trực tiếp lên class Entity Java — và giá trị mặc định của chuẩn JPA đánh bẫy gần như mọi người mới:</p>
<ul>
  <li><code>@OneToMany</code> và <code>@ManyToMany</code> mặc định là <strong><code>FetchType.LAZY</code></strong> (nạp lười) — chỉ cần vòng lặp (hoặc Jackson khi chuyển JSON lúc <code>open-in-view=true</code>) chạm vào <code>ticket.getDevices()</code> là Hibernate âm thầm bắn thêm N câu <code>SELECT</code>.</li>
  <li><code>@ManyToOne</code> và <code>@OneToOne</code> lại mặc định là <strong><code>FetchType.EAGER</code></strong> (nạp sẵn)! Ngay cả khi câu JPQL của bạn là <code>SELECT t FROM LabTicket t</code> và code <em>không bao giờ gọi</em> <code>t.getRoom()</code>, Hibernate vẫn buộc phải thoả mãn <code>EAGER</code> bằng cách bắn thêm hàng loạt <code>SELECT</code> cho từng phòng khác nhau! <strong>Luật số 1 về hiệu năng JPA:</strong> luôn ghi rõ <code>fetch = FetchType.LAZY</code> cho mọi <code>@ManyToOne</code> và <code>@OneToOne</code>, đồng thời tắt <code>spring.jpa.open-in-view: false</code>.</li>
</ul>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Công cụ 1 &middot; JPQL JOIN FETCH</span><span class="lz-v"><code>SELECT t FROM LabTicket t JOIN FETCH t.room</code> sinh ra 1 câu SQL <code>JOIN</code>. Rất chuẩn cho <code>@ManyToOne</code> / <code>@OneToOne</code>; coi chừng khi phân trang hoặc ghép nhiều danh sách con.</span></div>
<div class="lz-layer"><span class="lz-k">Công cụ 2 &middot; @EntityGraph</span><span class="lz-v">Annotation khai báo gọn của Spring Data JPA <code>@EntityGraph(attributePaths = {&quot;room&quot;})</code> sinh <code>LEFT OUTER JOIN</code> mà không cần tự gõ JPQL. Vẫn chịu cùng giới hạn phân trang/nhiều danh sách con như <code>JOIN FETCH</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Công cụ 3 &middot; @BatchSize / default_batch_fetch_size</span><span class="lz-v">Đặt <code>hibernate.default_batch_fetch_size=50</code> để Hibernate nạp quan hệ lazy theo từng lô <code>IN (...)</code> / <code>= ANY(?)</code>. Chạy mượt với phân trang SQL <code>LIMIT/OFFSET</code> và nhiều bảng con <code>@OneToMany</code>!</span></div>
<div class="lz-layer"><span class="lz-k">Công cụ 4 &middot; DTO Projection</span><span class="lz-v"><code>SELECT new com.labflow.TicketRowDto(t.id, t.title, r.code)</code> chỉ lấy <strong>đúng</strong> cột cần thiết, bỏ qua proxy theo dõi thay đổi (dirty checking) của Hibernate, chữa cùng lúc cả N+1 lẫn nạp quá nhiều.</span></div>
</div>

<p>Dưới đây là cách viết cả bốn phương án trong Spring Boot 3 / Spring Data JPA (đoạn mã Java minh hoạ — không chạy trực tiếp trong bài vì máy soạn chạy OpenJDK thuần không cài gói Spring/Hibernate; các mẫu SQL sinh ra bên dưới — 1 câu <code>JOIN</code>, gom lô <code>IN</code>, <code>JOIN</code> tích Đề-các 2 bảng con, và chiếu cột DTO gọn — đều đã được đo thật trên PostgreSQL 14 ở Demo 1 và Demo 2):</p>

<pre><code class="language-java"><span class="tok-comment">// Mã Spring Data JPA minh hoạ (không chạy trực tiếp trong bài; SQL tương đương đã đo ở Demo 1 &amp; 2)</span>
@Entity
public class LabTicket {
    @Id private Long id;
    private String title;
    <span class="tok-comment">// LUÔN ghi đè mặc định EAGER của JPA trên @ManyToOne!</span>
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = &quot;room_id&quot;)
    private LabRoom room;
    @OneToMany(mappedBy = &quot;ticket&quot;, fetch = FetchType.LAZY)
    private List&lt;TicketDevice&gt; devices = new ArrayList&lt;&gt;();
}

public interface LabTicketRepository extends JpaRepository&lt;LabTicket, Long&gt; {
    <span class="tok-comment">// 1) JPQL JOIN FETCH (1 SQL JOIN — an toàn với Pageable CHỈ cho @ManyToOne, kèm countQuery)</span>
    @Query(value = &quot;SELECT t FROM LabTicket t JOIN FETCH t.room ORDER BY t.createdAt DESC, t.id DESC&quot;,
           countQuery = &quot;SELECT count(t) FROM LabTicket t&quot;)
    Page&lt;LabTicket&gt; findPageWithRoom(Pageable pageable);

    <span class="tok-comment">// 2) @EntityGraph — khai báo gọn LEFT OUTER JOIN cho @ManyToOne</span>
    @EntityGraph(attributePaths = {&quot;room&quot;})
    Page&lt;LabTicket&gt; findAllByOrderByCreatedAtDescIdDesc(Pageable pageable);

    <span class="tok-comment">// 3) Chiếu DTO tinh gọn (Java record) — diệt cả N+1 lẫn lỗi nạp quá nhiều!</span>
    @Query(&quot;SELECT new com.labflow.dto.TicketSummaryDto(t.id, t.title, t.status, r.code, r.building) &quot;
         + &quot;FROM LabTicket t JOIN t.room r ORDER BY t.createdAt DESC, t.id DESC&quot;)
    Page&lt;TicketSummaryDto&gt; findSummaryPage(Pageable pageable);
}</code></pre>

<p><strong>Hai cái bẫy kinh điển của Hibernate với phân trang và nhiều bảng con bạn bắt buộc phải nhớ:</strong></p>
<ol>
  <li><strong><code>JOIN FETCH</code> + <code>Pageable</code> trên quan hệ <code>@OneToMany</code> = phân trang trong RAM:</strong> Nếu bạn viết <code>JOIN FETCH t.devices</code> kèm <code>Pageable</code>, PostgreSQL trả nhiều dòng cho mỗi phiếu nên <code>LIMIT 50</code> ở SQL sẽ cắt ngang một phiếu! Hibernate buộc phải bỏ <code>LIMIT</code> khỏi SQL, tải <strong>toàn bộ bảng</strong> lên heap JVM rồi tự cắt 50 phiếu trong RAM, đồng thời in cảnh báo <code>HHH90003004: firstResult/maxResults specified with collection fetch; applying in memory</code>. Cách chữa: phân trang lấy danh sách ID cha trước, hoặc giữ <code>@OneToMany</code> ở chế độ <code>LAZY</code> kết hợp <code>hibernate.default_batch_fetch_size: 50</code> để Hibernate chạy 1 câu có <code>LIMIT</code> + 1 câu gom lô <code>IN</code>!</li>
  <li><strong><code>JOIN FETCH</code> đồng thời HAI danh sách <code>@OneToMany</code>:</strong> Nạp chung cả <code>t.devices</code> và <code>t.logs</code> kiểu <code>List</code> sẽ khiến Hibernate ném lỗi <code>MultipleBagFetchException</code>. Có người &quot;chữa cháy&quot; bằng cách đổi cả hai sang <code>Set</code> — lỗi biến mất, nhưng âm thầm kích hoạt <strong>vụ nổ tích Đề-các (Cartesian product)</strong>. Hãy đo thật xem vụ nổ đó kinh khủng cỡ nào ở mục tiếp theo!</li>
</ol>

<h3>4. Nạp quá nhiều cũng là lỗi: cột nặng và vụ nổ tích Đề-các (Demo 2)</h3>

<p>Sau khi bị N+1 cắn một lần, nhiều dev quay ngoắt sang thái cực ngược lại: <em>&quot;Gom sạch mọi thứ vào 1 câu SQL khổng lồ cho chắc, khỏi bao giờ sợ N+1!&quot;</em> Thái cực đó tạo ra hai lỗi hiệu năng chết người mà bộ đếm số câu SQL đơn thuần không hề thấy:</p>
<ul>
  <li><strong>Nạp thừa cột nặng (over-fetching qua <code>SELECT *</code> / <code>include</code> rộng):</strong> Màn hình danh sách phiếu chỉ hiển thị 5 cột ngắn (<code>id</code>, <code>title</code>, <code>status</code>, <code>room.code</code>, <code>room.building</code>), nhưng <code>SELECT *</code> hay <code>include: { room: true }</code> lôi luôn cả cột <code>raw_diagnostic_dump</code> nặng 5,2 KB mỗi phiếu và <code>floor_blueprint_json</code> nặng 4,0 KB mỗi phòng qua bộ đệm PostgreSQL, qua socket TCP, qua bộ mã hoá JSON và tốn sạch 4G của người dùng.</li>
  <li><strong>Vụ nổ tích Đề-các (Cartesian product — <code>JOIN</code> 2 bảng con 1-nhiều trong cùng 1 câu SQL):</strong> Giả sử 50 phiếu, mỗi phiếu có 12 thiết bị và 15 dòng nhật ký. Khi <code>LEFT JOIN</code> cả hai bảng con cùng lúc, PostgreSQL nhân chéo mọi cặp: <code>50 &times; 12 &times; 15 = 9.000 dòng trùng lặp</code> bắn qua dây mạng rồi app phải lọc trùng trong RAM — trong khi tách thành <strong>3 câu gom lô sạch</strong> (<code>tickets</code> + <code>devices WHERE ticket_id IN (...)</code> + <code>logs WHERE ticket_id IN (...)</code>) chỉ truyền <code>50 + 600 + 750 = 1.400 dòng</code> (<strong>ít hơn 6,4 lần</strong>) để tạo ra <strong>cùng một chuỗi JSON giống hệt từng byte</strong>!</li>
</ul>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1 câu JOIN tích Đề-các</span><span class="lz-t">50 &times; 12 &times; 15 = 9.000 dòng</span><span class="lz-d">PostgreSQL ghép đủ mọi cặp (thiết bị, nhật ký) cho từng phiếu; app phải giải mã 9.000 dòng rồi lọc trùng trong RAM chỉ để dựng 50 đối tượng JSON.</span></div>
<div class="lz-step"><span class="lz-k">Tách 3 câu gom lô</span><span class="lz-t">50 + 600 + 750 = 1.400 dòng</span><span class="lz-d">1 câu lấy 50 phiếu + 1 câu <code>IN</code> lấy 600 thiết bị + 1 câu <code>IN</code> lấy 750 nhật ký. Không nhân bội; trả về đúng 109,8 KB JSON y hệt!</span></div>
<div class="lz-step"><span class="lz-k">select / DTO tinh gọn</span><span class="lz-t">Chỉ lấy cột UI hiển thị</span><span class="lz-d">Bỏ các cột nặng 5,2 KB/phiếu và 4,0 KB/phòng không dùng &rarr; nén payload JSON từ 471,5 KB xuống còn 8,7 KB (<strong>nhỏ hơn 54,2 lần</strong>).</span></div>
</div>

<p>Hãy chứng minh cả hai hiện tượng trên PostgreSQL 14 thật ở Demo 2 dưới tải mô hình mở <code>140 req/s &times; 1,5 giây</code> (210 request cho mỗi chế độ):</p>
<pre><code class="language-bash">node chay/perf-8-3-n-cong-1/02-nap-qua-nhieu-va-tich-de-cac.mjs</code></pre>

<p>Kết quả đo thật trên máy soạn (macOS arm64, Node v26.8.1, PostgreSQL 14.19, một lần chạy — con số trên máy bạn sẽ khác):</p>

<div class="out">=== DEMO 2: NAP QUA NHIEU (OVER-FETCHING) &amp; TICH DE-CAC (CARTESIAN PRODUCT) ===
Env: darwin arm64 | Node v26.8.1 | PostgreSQL 14.19 (Homebrew)
Dataset: 50 tickets/page | each ticket has 12 devices + 15 logs | heavy columns: ~5.2KB/ticket + ~4.0KB/room
Workload: Open arrival 140 req/s x 1.5s (210 reqs per mode)

A) Lean select / DTO (chi lay cot UI can, 2 SQL)
  DB     : 2.0 SQL/req | 100 rows transferred/req | avg_exec=0.68ms/req
  HTTP   : ok=210/210 | payload=8.7KB/req | egress=1.20MB/s
  Latency: p50=1.30ms | p95=2.16ms | p99=4.28ms

B) Over-fetch SELECT * (keo them cot TEXT/JSON nang, 2 SQL)
  DB     : 2.0 SQL/req | 100 rows transferred/req | avg_exec=0.82ms/req
  HTTP   : ok=210/210 | payload=471.5KB/req | egress=64.67MB/s
  Latency: p50=1.82ms | p95=2.22ms | p99=2.72ms

C) 1 JOIN ghep 2 bang con 1-nhieu (Cartesian 50x12x15 = 9000 rows, 1 SQL)
  DB     : 1.0 SQL/req | 9000 rows transferred/req | avg_exec=22.94ms/req
  HTTP   : ok=210/210 | payload=109.8KB/req | egress=10.89MB/s
  Latency: p50=360.34ms | p95=564.32ms | p99=573.17ms

D) Tach 3 batch queries (50 + 600 + 750 = 1400 rows, 3 SQL — cung JSON voi C)
  DB     : 3.0 SQL/req | 1400 rows transferred/req | avg_exec=1.44ms/req
  HTTP   : ok=210/210 | payload=109.8KB/req | egress=15.05MB/s
  Latency: p50=2.25ms | p95=3.23ms | p99=4.09ms</div>

<p>Hãy dừng lại nhìn thật kỹ chế độ C so với chế độ D — hai API trả về <strong>cùng một gói JSON 109,8 KB giống hệt từng ký tự</strong>:</p>

<table>
<thead>
<tr><th>Chế độ</th><th>SQL / req</th><th>Số dòng DB trả / req</th><th>Payload HTTP</th><th>Băng thông ra</th><th>p50 / p95 / p99</th></tr>
</thead>
<tbody>
<tr><td>A) <code>select</code> / DTO tinh gọn</td><td>2</td><td>100</td><td><strong>8,7 KB</strong></td><td>1,20 MB/s</td><td>1,30 / <strong>2,16</strong> / 4,28 ms</td></tr>
<tr><td>B) Nạp thừa <code>SELECT *</code></td><td>2</td><td>100</td><td><strong>471,5 KB (54,2&times;)</strong></td><td><strong>64,67 MB/s</strong></td><td>1,82 / 2,22 / 2,72 ms</td></tr>
<tr><td>C) 1 <code>JOIN</code> tích Đề-các (2 bảng con)</td><td><strong>1</strong></td><td><strong>9.000</strong></td><td>109,8 KB</td><td>10,89 MB/s</td><td>360,34 / <strong>564,32</strong> / 573,17 ms</td></tr>
<tr><td>D) Tách 3 câu gom lô (cùng JSON với C)</td><td><strong>3</strong></td><td><strong>1.400</strong></td><td>109,8 KB</td><td>15,05 MB/s</td><td>2,25 / <strong>3,23</strong> / 4,09 ms</td></tr>
</tbody>
</table>

<ul>
  <li><strong>3 câu SQL đè bẹp 1 câu SQL tới 174,7 lần về <code>p95</code></strong> (<code>3,23 ms</code> so với <code>564,32 ms</code>) và nhanh hơn <strong>15,9 lần về thời gian chạy DB</strong> (<code>1,44 ms</code> so với <code>22,94 ms</code>)! Ít câu SQL hơn CHỈ tốt khi bạn không làm bùng nổ số dòng.</li>
  <li><strong>Nhìn hoá đơn ẩn của chế độ B:</strong> Ngay trên localhost vốn có băng thông loopback cực rộng, chế độ B vẫn bơm ra tới <strong>64,67 MB/s</strong> (hơn 500 Mbps!) chỉ để phục vụ 140 req/s một trang danh sách — tốn băng thông ra gấp <strong>53,9 lần</strong> chế độ A. Trên VPS thật (và trên điện thoại 4G của sinh viên tải 471,5 KB mỗi lần lật trang), chế độ B bóp nghẹt card mạng và đốt CPU nén gzip của nginx rất lâu trước khi PostgreSQL kịp đổ mồ hôi!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — &quot;chữa&quot; lỗi <code>MultipleBagFetchException</code> của Hibernate bằng cách đổi <code>List</code> sang <code>Set</code>.</strong> Khi Hibernate ném <code>MultipleBagFetchException</code> cho câu truy vấn có hai <code>JOIN FETCH</code> bảng con, nó thực ra đang cứu bạn khỏi một vụ nổ tích Đề-các! Đổi <code>List&lt;TicketDevice&gt;</code> và <code>List&lt;TicketLog&gt;</code> sang <code>Set</code> làm ngoại lệ biến mất, cho phép câu SQL <code>50 &times; 12 &times; 15 = 9.000</code> dòng chạy ngầm và phá nát <code>p95</code> gấp 174 lần dưới tải. Cách sửa đúng: tách thành hai truy vấn nối tiếp trong cùng một <code>@Transactional(readOnly = true)</code> (Persistence Context của Hibernate sẽ tự ghép hai danh sách con vào đúng các entity cha đang quản lý!) hoặc dùng <code>hibernate.default_batch_fetch_size</code>.</p></div>

<h3>5. Đếm số truy vấn mỗi request tự động trong test để chặn N+1 trước khi merge (Demo 3)</h3>

<p>Review code bằng mắt chỉ bắt được N+1 vào tuần bạn vừa sửa — rồi để lọt ngay hai tháng sau khi đồng đội thêm một hàm nhỏ <code>enrichTicketWithOwner(ticket)</code> vào trong <code>.map()</code>. Cách làm bền vững ở công ty là biến số câu SQL thành một <strong>bài test chống thoái lui chạy tự động trong CI</strong> (<a href="/courses/testing/learn?lessonSlug=tst-4-3-testcontainers">Testing 4.3 — Testcontainers</a>). Mỗi endpoint danh sách quan trọng cần đủ ba chốt kiểm:</p>
<ol>
  <li><strong>Ngân sách truy vấn tuyệt đối (query budget):</strong> <code>queries &lt;= maxQueries</code> (ví dụ <code>&lt;= 3</code> câu SQL cho trang danh sách phiếu).</li>
  <li><strong>Kiểm tính bất biến <code>O(1)</code> theo cỡ trang:</strong> Gọi cùng endpoint với <code>limit=5</code> rồi gọi lại với <code>limit=50</code>, và khẳng định <strong><code>queriesAt50 === queriesAt5</code></strong>. Nếu N+1 lẻn vào, <code>limit=5</code> chạy 6 câu còn <code>limit=50</code> chạy 51 câu — bị tóm gọn ngay cả khi bạn đặt trần ngân sách hơi rộng!</li>
  <li><strong>Ngân sách dòng và kích thước phản hồi (row &amp; payload budget):</strong> Khẳng định <code>rowsFromDb &lt;= maxRows</code> và <code>payloadBytes &lt;= maxPayloadBytes</code> để lỗi nạp thừa và <code>JOIN</code> tích Đề-các cũng làm đỏ CI y như N+1!</li>
</ol>

<p><strong>Vì sao phải dùng <code>AsyncLocalStorage</code> (không dùng biến toàn cục <code>let sqlCount = 0</code>)?</strong> Nếu hai test hoặc hai HTTP request chạy song song cùng lúc, biến đếm toàn cục sẽ cộng lẫn lộn truy vấn của request này vào request kia, gây ra test chập chờn (flaky). <code>AsyncLocalStorage</code> có sẵn trong <code>node:async_hooks</code> gắn một chiếc hộp <code>{ queries: 0, rows: 0 }</code> riêng cho chuỗi bất đồng bộ của từng HTTP request, nên hook đếm SQL luôn cộng trúng request đã gọi nó.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-8-3-n-cong-1/03-dem-truy-van-trong-test.mjs (trích đoạn lõi)</span>
import { AsyncLocalStorage } from &#39;node:async_hooks&#39;;
const reqQueryStore = new AsyncLocalStorage();

<span class="tok-comment">// Gắn hook vào DB pool (trong Prisma, gắn đúng hàm này vào prisma.$on(&#39;query&#39;, ...))</span>
pool = await MiniPgPool.create(PG_PORT, 6, {
  onQuery: ({ rowCount }) =&gt; {
    const ctx = reqQueryStore.getStore();
    if (ctx) { ctx.queries++; ctx.rows += rowCount; }
  },
});

<span class="tok-comment">// Bọc mỗi HTTP request trong kho lưu trữ cô lập; chỉ bật header đếm ở môi trường test</span>
server = http.createServer((req, res) =&gt; {
  const ctx = { queries: 0, rows: 0 };
  reqQueryStore.run(ctx, async () =&gt; {
    <span class="tok-comment">// ... chạy handler, rồi trả X-Debug-SQL-Count và X-Debug-SQL-Rows ...</span>
  });
});</code></pre>

<p>Chạy Demo 3 bằng trình chạy test có sẵn của Node trên PostgreSQL 14 thật (mất ~1,1 giây):</p>
<pre><code class="language-bash">node --test chay/perf-8-3-n-cong-1/03-dem-truy-van-trong-test.mjs</code></pre>

<p>Kết quả chạy thật trên máy soạn (macOS arm64, Node v26.8.1, PostgreSQL 14.19, một lần chạy):</p>

<div class="out">  [Check 1] /tickets-n1?limit=25 -&gt; 26 SQL, 50 rows, 2071 bytes
  [Caught ] QueryBudgetExceeded: /tickets-n1?limit=25 ran 26 SQL queries (budget &lt;= 3)
▶ LabFlow CI Guard: Dem truy van SQL moi request &amp; chan N+1 / over-fetching
  ✔ 1) Bat duoc loi N+1 ngay khi route vuot ngan sach &lt;= 3 SQL (13.317375ms)
  [Check 2] /tickets-batch: limit=5 -&gt; 2 SQL | limit=50 -&gt; 2 SQL
  ✔ 2) Kiem tra tinh bat bien O(1): tang trang 10 lan (5 -&gt; 50), so SQL KHONG doi (4.394958ms)
  [Check 3] 8 concurrent reqs SQL counts: [2, 1, 2, 1, 2, 1, 2, 1]
  ✔ 3) AsyncLocalStorage co lap bo dem giua 8 request dong thoi (khong lan nhau) (4.722709ms)
  [Check 4] /tickets-overfetch?limit=50 -&gt; 2 SQL, payload=380369 bytes
  [Caught ] PayloadBudgetExceeded: /tickets-overfetch?limit=50 returned 380369 bytes (budget &lt;= 25000)
  ✔ 4) Chan loi nap qua nhieu (over-fetching) du so SQL chi la 2 (3.020125ms)
✔ LabFlow CI Guard: Dem truy van SQL moi request &amp; chan N+1 / over-fetching (1044.357541ms)
ℹ tests 4
ℹ suites 1
ℹ pass 4
ℹ fail 0</div>

<p>Nhìn cách cắm đúng chốt chặn này vào dự án <strong>Prisma</strong> (Express/NestJS) và <strong>Spring Boot / JPA</strong> ngoài đời (hai đoạn dưới đây là mã minh hoạ — không chạy trực tiếp trong bài vì không cài gói Prisma/Spring ở thư mục lab; cơ chế <code>AsyncLocalStorage</code> + ngân sách truy vấn tương đương đã chạy xanh ở Demo 3 phía trên):</p>

<pre><code class="language-typescript"><span class="tok-comment">// Minh hoạ gắn bộ đếm truy vấn Prisma trong test tích hợp Express (không chạy ở đây; xem Demo 3)</span>
const prisma = new PrismaClient({ log: [{ emit: &#39;event&#39;, level: &#39;query&#39; }] });
prisma.$on(&#39;query&#39;, (e) =&gt; {
  const ctx = reqQueryStore.getStore();
  if (ctx) ctx.queries.push(e.query);
});
<span class="tok-comment">// Trong app test Express: app.use((req, res, next) =&gt; reqQueryStore.run({ queries: [] }, next));</span></code></pre>

<pre><code class="language-java"><span class="tok-comment">// Minh hoạ đếm truy vấn Spring Boot / Hibernate trong @SpringBootTest (không chạy ở đây; xem Demo 3)</span>
<span class="tok-comment">// Cách A (nhanh, dùng cho test đơn luồng): spring.jpa.properties.hibernate.generate_statistics=true</span>
Statistics stats = entityManagerFactory.unwrap(SessionFactory.class).getStatistics();
stats.clear();
mockMvc.perform(get(&quot;/api/v1/tickets?limit=50&quot;)).andExpect(status().isOk());
assertThat(stats.getPrepareStatementCount()).isLessThanOrEqualTo(3);
<span class="tok-comment">// Cách B (khuyên dùng khi chạy song song &amp; đếm chính xác ở tầng JDBC): bọc DataSource bằng</span>
<span class="tok-comment">// ProxyDataSourceBuilder.create(dataSource).countQuery().build() (net.ttddyy:datasource-proxy)</span>
QueryCountHolder.clear();
mockMvc.perform(get(&quot;/api/v1/tickets?limit=50&quot;)).andExpect(status().isOk());
assertThat(QueryCountHolder.getGrandTotal().getSelect()).isLessThanOrEqualTo(3);
<span class="tok-comment">// (Hoặc thêm io.hypersistence:hypersistence-utils-* nếu muốn gọi SQLStatementCountValidator.assertSelectCount(2))</span></code></pre>

<h3>6. Nếu… thì sao? Góc kẻ xấu và sự cố thật</h3>

<p><strong>Nếu… thì sao?</strong></p>
<ul>
  <li><strong>…tham số <code>limit</code> không có trần (người dùng gửi <code>?limit=5000</code>)?</strong> Trên endpoint bị N+1, một cú gọi đòi 5.000 dòng sẽ bắn <strong>5.001 câu SQL</strong>, chiếm cứng một kết nối CSDL suốt nhiều giây. Ngay cả khi đã sửa thành 2 câu, 5.000 dòng kèm <code>SELECT *</code> vẫn có thể phình hàng chục MB JSON trên heap Node và khiến container nhỏ bị OOM killer giết (<code>exit 137</code>). Luôn kẹp trần cứng ở phía server (<code>Math.min(Math.max(limit, 1), 100)</code>).</li>
  <li><strong>…bạn đắp Redis cache đè lên endpoint N+1 thay vì sửa câu truy vấn?</strong> Lúc trúng cache (cache hit) trông rất đẹp, nhưng khoảnh khắc cache hết hạn hoặc khởi động nguội (stampede, xem <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-1-tang-cache">Bài 9.1</a>), hàng chục request xuyên qua cùng lúc sẽ bắn hàng nghìn truy vấn N+1 xuống CSDL. Luôn sửa SQL gốc trước, rồi mới đặt cache.</li>
  <li><strong>…bạn dời PostgreSQL ra khỏi VPS app lên một máy CSDL riêng (managed DB)?</strong> Như Demo 1 Phần A và Phần C vừa chứng minh, chỉ cần thêm 0,5&ndash;0,8 ms độ trễ mạng nội bộ là endpoint N+1 vốn &quot;mượt&quot; 10,6 ms trên localhost lập tức nhảy lên <code>152,6 ms</code> với một người và tắc nghẽn <code>855,8 ms</code> ngay ở 55 req/s.</li>
</ul>

<p><strong>Góc kẻ xấu (và cách phòng thủ):</strong></p>
<ul>
  <li><strong>Tấn công khuếch đại truy vấn (Query Amplification DoS):</strong> Kẻ tấn công không cần thuê botnet khổng lồ để đánh sập một API bị N+1 hay <code>JOIN</code> tích Đề-các. Chỉ cần gửi 10&ndash;30 request HTTP GET rẻ tiền mỗi giây vào <code>/api/v1/tickets?limit=500&amp;include=room,devices,logs</code> — thấp hơn nhiều ngưỡng chặn DDoS thông thường của WAF/Cloudflare — là đủ kích nổ hàng chục nghìn câu SQL/giây, đẩy CPU PostgreSQL lên 100% và hút cạn connection pool của toàn bộ người dùng thật.</li>
  <li><strong>Lộ dữ liệu nhạy cảm do nạp thừa (Over-fetching):</strong> Viết <code>include: { owner: true }</code> trong Prisma hay trả thẳng Entity JPA không qua DTO là nguyên nhân kinh điển làm lộ <code>passwordHash</code>, email cá nhân, số điện thoại hoặc cờ quản trị nội bộ ra JSON công khai (<a href="/courses/web-security">Web Security</a>).</li>
  <li><strong>Cách phòng cụ thể bạn tự làm được:</strong> (1) Kẹp trần <code>limit</code> ở server và đối chiếu <code>include</code> qua danh sách cho phép (allowlist); (2) luôn dùng <code>select</code> tường minh (Prisma) hoặc DTO <code>record</code> (JPA); (3) không bao giờ trả thẳng Entity; (4) gắn bài test đếm SQL + giới hạn dung lượng payload (Demo 3) vào CI cho mọi PR.</li>
</ul>

<p><strong>Bài học từ sự cố và hệ thống thật có nguồn công khai:</strong></p>
<ul>
  <li><strong>Sự cố Cloudflare (18/11/2025):</strong> Sau một thay đổi quyền truy cập CSDL ClickHouse lúc 11:05 UTC, truy vấn sinh tệp cấu hình tính năng (feature file) của Bot Management trả về <strong>các dòng trùng lặp</strong>, khiến tệp gần như phình gấp đôi và vượt giới hạn cấp phát trước 200 feature trong proxy lõi FL2 viết bằng Rust (gặp lỗi <code>unwrap()</code> không xử lý, gây lỗi 5xx diện rộng cho tới khi lưu lượng lõi phục hồi khoảng 14:30 UTC). Dù đây không phải lỗi N+1 của ORM, nó là bài học production sống động cho chính mối nguy bạn vừa đo ở Demo 2: <strong>việc một truy vấn CSDL bất ngờ nhân bội số dòng có thể đánh gục các giới hạn bộ nhớ ở tầng phía sau</strong>. Hãy luôn kiểm biên và giới hạn kích thước dữ liệu trả về từ CSDL!</li>
  <li><strong>Discord (blog kỹ thuật 06/03/2023):</strong> Trong đợt chuyển hàng nghìn tỉ tin nhắn từ 177 nút Cassandra sang 72 nút ScyllaDB, đội kỹ sư viết tầng data services bằng Rust để gom các truy vấn trùng lặp (request coalescing) và bỏ bớt lượt đi-về thừa — góp phần hạ <code>p99</code> đọc tin cũ từ <code>40&ndash;125 ms</code> xuống <code>15 ms</code> và <code>p99</code> ghi từ <code>5&ndash;70 ms</code> xuống <code>5 ms</code>. Ở bất kỳ quy mô nào — từ VPS 6 GB đến hệ thống triệu người dùng — cắt bỏ lượt đi-về thừa xuống CSDL luôn là đòn bẩy hiệu năng lớn nhất.</li>
</ul>

<h3>7. Ở công ty làm thế nào</h3>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Đặt cấu hình mặc định an toàn cho ORM từ ngày đầu</div><div class="lz-nsub">Ở Spring Boot: đặt <code>spring.jpa.open-in-view=false</code>, gắn <code>FetchType.LAZY</code> cho mọi <code>@ManyToOne</code>/<code>@OneToOne</code> và bật <code>hibernate.default_batch_fetch_size</code> làm lưới an toàn. Ở Prisma: ưu tiên <code>select</code>/DTO thay vì <code>include</code> rộng và luôn kẹp trần <code>take</code>/<code>limit</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Chốt chặn đếm SQL &amp; tính bất biến O(1) trong CI mỗi PR</div><div class="lz-nsub">Mọi endpoint danh sách đều có test tích hợp khẳng định <code>queries &lt;= ngân sách</code>, <code>queries(limit=50) == queries(limit=5)</code> và trần dung lượng JSON — PR nào lỡ gài N+1 hoặc nạp thừa sẽ đỏ CI ngay trước khi lên staging.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Load test trên staging có tách mạng DB &amp; bảng trước/sau</div><div class="lz-nsub">Không bao giờ ký duyệt tối ưu ORM chỉ dựa vào số đo trên localhost. Chạy load test mô hình mở đã báo trước trên staging (CSDL tách máy, dữ liệu sát cỡ thật), reset <code>pg_stat_statements</code> giữa hai lượt và gửi bảng so sánh trước/sau (<code>p95</code>, SQL/req, <code>calls</code>, payload KB) cho tech lead.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Cảnh báo tần suất truy vấn trên production &amp; checklist review</div><div class="lz-nsub">Đặt cảnh báo khi <code>calls/giây</code> trong <code>pg_stat_statements</code> nhảy vọt (không chỉ canh <code>mean_exec_time</code>!), giữ <code>statement_timeout</code> luôn bật, và soi SQL thật như <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-7-1-sql-that">Debug 7.1</a> mỗi khi ra tính năng danh sách mới.</div></div></div>
</div>

<h3>8. Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] &quot;Em test một API danh sách trên máy cá nhân chỉ mất 12 ms, nhật ký truy vấn chậm trên production cũng trống trơn, nhưng khi có tải thật trang đó lại timeout. Có thể là lỗi N+1 không?&quot;</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Hoàn toàn có thể — đó chính là dấu hiệu kinh điển của N+1! Trên localhost, 101 câu tra cứu khoá chính chỉ tốn khoảng 10&ndash;15 ms vì độ trễ mạng gần như bằng 0 và mỗi câu chỉ mất vài micro-giây (ở Demo 1 trung bình chỉ <code>0,008 ms</code>). Nhật ký truy vấn chậm đặt ngưỡng 100 ms không ghi dòng nào vì chẳng có câu <em>đơn lẻ</em> nào chậm. Nhưng khi ra mạng nội bộ thật có RTT và nhiều người dùng đồng thời, 101 lượt đi-về mỗi request nhân lên thành hàng nghìn câu SQL/giây và hút cạn connection pool. Soi <code>pg_stat_statements</code> theo <code>calls</code> và <code>total_exec_time</code> (hoặc đếm SQL mỗi request) sẽ lật mặt nó ngay.</li>
      <li><em>Câu hỏi đào sâu &quot;Vì sao?&quot;:</em> &quot;Tạo thêm chỉ mục B-tree có chữa được N+1 không?&quot; &rarr; Không! Trong Demo 1 mọi truy vấn đều đã dùng chỉ mục khoá chính; chi phí đến từ <em>100 lượt đi-về mạng, mượn trả pool và phân tích giao thức</em> chứ không phải do quét bảng.</li>
      <li><em>Lỗi hay gặp:</em> Kết luận &quot;slow query log trống nghĩa là PostgreSQL ổn&quot; hoặc đề xuất đánh thêm index lên cột <code>id</code>.</li>
    </ul>
  </li>
  <li><strong>[Junior &middot; 1&ndash;2 năm] &quot;<code>include</code> trong Prisma tránh N+1 bằng cách nào, và vì sao đi làm người ta vẫn khuyên dùng <code>select</code> thay vì <code>include</code>?&quot;</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Mặc định (<code>relationLoadStrategy: &#39;query&#39;</code>), Prisma chạy 1 câu lấy danh sách cha, gom các khoá ngoại duy nhất rồi chạy ĐÚNG 1 câu gộp <code>WHERE id IN (...)</code> cho mỗi quan hệ được nhúng — nên trang 100 dòng chỉ tốn 2 câu SQL cố định thay vì 101 (trên PostgreSQL còn có thể chọn <code>relationLoadStrategy: &#39;join&#39;</code> để gộp thành 1 câu). Dù vậy ta vẫn ưu tiên <code>select</code> hơn <code>include</code> vì <code>include</code> lôi <em>tất cả</em> cột của cả hai bảng: như Demo 2 đã đo, kéo thêm các cột <code>TEXT</code>/JSON không dùng làm payload phình gấp <strong>54,2 lần</strong> (<code>8,7 KB &rarr; 471,5 KB</code>) và rất dễ làm lộ cột nhạy cảm như <code>passwordHash</code>.</li>
      <li><em>Câu hỏi đào sâu &quot;Vì sao?&quot;:</em> &quot;Nếu em bọc <code>prisma.device.findMany(...)</code> trong <code>Promise.all(tickets.map(...))</code> thì sao?&quot; &rarr; Vẫn là N+1 mà còn nguy hiểm hơn cho tính đồng thời! Prisma chỉ tự gom lô các lời gọi <code>findUnique</code> giống nhau trong cùng một tick, không gom <code>findMany</code>, nên <code>Promise.all</code> bắn cả 100 câu cùng lúc làm nghẽn pool ngay lập tức.</li>
      <li><em>Lỗi hay gặp:</em> Nói Prisma <code>include</code> luôn sinh câu SQL <code>JOIN</code>, hoặc tưởng <code>Promise.all</code> xoá bỏ được N+1.</li>
    </ul>
  </li>
  <li><strong>[Mid-level] &quot;Trong Spring Boot JPA, bạn sửa N+1 bằng cách <code>JOIN FETCH</code> hai quan hệ <code>@OneToMany</code> cùng lúc, gặp <code>MultipleBagFetchException</code>, và đồng đội đề xuất đổi cả hai trường từ <code>List</code> sang <code>Set</code>. Bạn có duyệt PR đó không?&quot;</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Em sẽ yêu cầu sửa lại (request changes)! Đổi <code>List</code> sang <code>Set</code> chỉ che giấu ngoại lệ chứ không giải quyết vấn đề — nó âm thầm sinh ra <strong>tích Đề-các (Cartesian product)</strong> nhân chéo <code>M &times; K</code> dòng cho mỗi bản ghi cha (trong Demo 2, 50 phiếu &times; 12 thiết bị &times; 15 nhật ký truyền <strong>9.000 dòng</strong> khiến <code>p95</code> vọt lên <code>564,32 ms</code>, trong khi tách 3 câu gom lô chỉ truyền 1.400 dòng với <code>p95 = 3,23 ms</code> — nhanh gấp <strong>174,7 lần</strong>!). Ngoài ra, ghép <code>JOIN FETCH</code> bảng con <code>@OneToMany</code> với <code>Pageable</code> còn ép Hibernate tải cả bảng vào RAM để phân trang (<code>HHH90003004</code>). Cách đúng: tách hai truy vấn nối tiếp trong cùng transaction chỉ đọc, bật <code>hibernate.default_batch_fetch_size</code>, hoặc dùng DTO projection phẳng.</li>
      <li><em>Câu hỏi đào sâu &quot;Vì sao?&quot;:</em> &quot;Tại sao phải ghi tường minh <code>FetchType.LAZY</code> trên <code>@ManyToOne</code>?&quot; &rarr; Vì chuẩn JPA mặc định <code>@ManyToOne</code> và <code>@OneToOne</code> là <code>EAGER</code>, âm thầm bắn truy vấn phụ ngay cả ở những endpoint không hề đụng tới quan hệ đó.</li>
      <li><em>Lỗi hay gặp:</em> Tin mù quáng &quot;1 câu SQL lúc nào cũng nhanh hơn 2 hay 3 câu&quot; hoặc duyệt mẹo đổi <code>List &rarr; Set</code>.</li>
    </ul>
  </li>
  <li><strong>[Senior / SRE &middot; 3+ năm] &quot;Làm sao chặn vĩnh viễn lỗi N+1 và over-fetching quay lại trên một dự án có 15 kỹ sư backend merge PR mỗi ngày?&quot;</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Em dựng phòng tuyến ba lớp thay vì trông chờ trí nhớ khi review code: (1) <strong>Mặc định an toàn ở tầng kiến trúc</strong> — tắt <code>open-in-view</code>, <code>FetchType.LAZY</code> toàn bộ, bắt buộc dùng <code>select</code>/DTO và kẹp trần <code>limit</code> ở server; (2) <strong>Test ngân sách truy vấn trong CI</strong> — bọc client/datasource trong test (<code>AsyncLocalStorage</code> + <code>prisma.$on(&#39;query&#39;)</code> cho Node, hoặc <code>datasource-proxy</code> cho Spring Boot) để khẳng định đồng thời trần số câu SQL, <strong>tính bất biến <code>O(1)</code> theo cỡ trang</strong> (<code>queries(limit=50) === queries(limit=5)</code>) và trần dung lượng JSON; (3) <strong>Quan trắc production</strong> — theo dõi <code>calls/giây</code> và số dòng/lượt gọi trong <code>pg_stat_statements</code> theo từng bản phát hành để cảnh báo ngay nếu có thoái lui lọt lưới.</li>
      <li><em>Câu hỏi đào sâu &quot;Vì sao?&quot;:</em> &quot;Vì sao cần so <code>queries(limit=50) === queries(limit=5)</code> thay vì chỉ kiểm <code>queries &lt;= 10</code>?&quot; &rarr; Vì nếu dữ liệu mẫu trong test chỉ có 3 dòng, lỗi N+1 chỉ chạy <code>1 + 3 = 4</code> câu và vẫn qua lọt ngưỡng <code>&lt;= 10</code>! So hai cỡ trang khác nhau mới chứng minh được độ phức tạp truy vấn là <code>O(1)</code> thay vì <code>O(N)</code>.</li>
      <li><em>Lỗi hay gặp:</em> Chỉ khuyên &quot;bật log SQL ở máy dev để mắt nhìn&quot; hoặc dùng biến đếm toàn cục trong test (hỏng ngay khi test chạy song song).</li>
    </ul>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li><strong>Chạy cả ba demo trên máy bạn với PostgreSQL 14 thật</strong> tại <code>127.0.0.1</code> (cần <code>cong-cu/pg-tam.mjs</code> đã dựng ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Bài 0.3</a>):<br>
  <code>node chay/perf-8-3-n-cong-1/01-n-cong-1-duoi-tai.mjs</code><br>
  <code>node chay/perf-8-3-n-cong-1/02-nap-qua-nhieu-va-tich-de-cac.mjs</code><br>
  <code>node --test chay/perf-8-3-n-cong-1/03-dem-truy-van-trong-test.mjs</code></li>
  <li><strong>Kiểm chứng độ trễ N+1 tăng tuyến tính theo cỡ trang (Demo 1):</strong> Trong <code>chay/perf-8-3-n-cong-1/01-n-cong-1-duoi-tai.mjs</code>, tạm đổi <code>const PAGE_LIMIT = 100;</code> sang <code>20</code> rồi sang <code>150</code>, chạy lại Phần A và Phần C để tự nhìn thấy độ trễ <code>/n1</code> phình tuyến tính theo <code>PAGE_LIMIT</code> trong khi <code>/batch</code> và <code>/join</code> gần như đi ngang. Khôi phục lại <code>PAGE_LIMIT = 100</code> sau khi đo xong.</li>
  <li><strong>Thêm chốt chặn thứ 5 cho số dòng DB trong bộ test (Demo 3):</strong> Mở <code>chay/perf-8-3-n-cong-1/03-dem-truy-van-trong-test.mjs</code>, đọc cách <code>assertQueryBudget</code> kiểm tra <code>maxRows</code>. Tự thêm một khẳng định đảm bảo route lấy 50 phiếu kèm phòng không bao giờ kéo quá <code>maxRows: 100</code> (50 phiếu + tối đa 30 phòng duy nhất = 80 dòng), chạy lại <code>node --test</code> thấy xanh, rồi hoàn nguyên tệp hoặc mang mẫu này sang dự án LabFlow của bạn.</li>
  <li><strong>Cập nhật mốc Bài 8.3 vào <code>perf-log.md</code>:</strong> Ghi thêm một mục vào <code>perf-log.md</code> (đã mở từ <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-4-lab">Lab 0</a>) lưu mức giảm <code>p95</code> Phần C của Demo 1 (<code>/n1</code> &rarr; <code>/batch</code> &rarr; <code>/join</code>), mức giảm <code>p95</code> của Demo 2 (Chế độ C &rarr; Chế độ D) đo trên máy bạn, và tên một endpoint danh sách trong dự án riêng của bạn sẽ gắn test bất biến <code>O(1)</code>.</li>
</ol>
<p><strong>Đạt khi:</strong> Cả ba kịch bản thoát sạch với mã <code>0</code> (Demo 3 xanh 4/4 test và không còn tiến trình PostgreSQL tạm nào chạy nền), bạn tự kiểm chứng được sự khác biệt giữa tăng tuyến tính và bất biến <code>O(1)</code> ở Demo 1, và <code>perf-log.md</code> có đủ số liệu đo trên máy mình.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">N+1 Query Problem (Vấn đề truy vấn N+1)</span><span class="v">Chạy 1 câu SQL lấy danh sách N phần tử rồi bắn thêm N câu riêng (mỗi dòng 1 câu) lấy dữ liệu liên quan — biến 1 trang thành 101+ lượt đi-về.</span></div>
  <div class="kv"><span class="k">Batched IN / ANY Fetch (Nạp gom lô theo danh sách ID)</span><span class="v">Tải dữ liệu liên quan cho cả trang trong đúng 1 câu phụ (<code>WHERE id IN (...)</code>); chiến lược mặc định của Prisma <code>include</code> và Hibernate <code>@BatchSize</code>.</span></div>
  <div class="kv"><span class="k">JOIN FETCH / @EntityGraph (Nạp sẵn theo từng câu trong JPA)</span><span class="v">Cơ chế JPA giúp tải sẵn quan hệ trong 1 câu SQL <code>JOIN</code> cho đúng truy vấn cần dùng mà không phải bật <code>FetchType.EAGER</code> toàn cục.</span></div>
  <div class="kv"><span class="k">Over-fetching (Nạp quá nhiều dữ liệu)</span><span class="v">Kéo thừa cột nặng không hiển thị (<code>SELECT *</code>, <code>include</code> rộng) hoặc quan hệ sâu, làm phình I/O CSDL, RAM, JSON payload và băng thông mạng.</span></div>
  <div class="kv"><span class="k">Cartesian Product Explosion (Vụ nổ tích Đề-các)</span><span class="v">Nhân bội số dòng (<code>M &times; K</code> trên mỗi dòng cha) khi <code>JOIN</code> đồng thời từ hai bảng con <code>@OneToMany</code> trở lên trong một câu SQL.</span></div>
  <div class="kv"><span class="k">AsyncLocalStorage (Bộ lưu ngữ cảnh bất đồng bộ)</span><span class="v">API có sẵn của Node.js giúp tách biệt dữ liệu theo từng request (như bộ đếm số SQL) an toàn giữa các HTTP request chạy song song.</span></div>
  <div class="kv"><span class="k">O(1) Query Invariance Test (Test bất biến số truy vấn)</span><span class="v">Bài test tự động chứng minh một endpoint chạy đúng số câu SQL như nhau dù trang có 5 dòng hay 50 dòng.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Một trang danh sách 100 dòng dính N+1 sẽ âm thầm bắn <strong>101 câu SQL</strong> — đủ nhanh trên localhost vắng (<code>10,6 ms</code>) để đánh lừa lập trình viên, nhưng sụp đổ ngay khi có độ trễ mạng và tải đồng thời (Demo 1 Phần C: <code>p95 = 855,8 ms</code> và <code>peak_q = 36</code> ở mức tải chỉ 55 req/s).</li>
  <li>Từng câu N+1 đơn lẻ chạy siêu nhanh (trung bình <code>0,008 ms</code> ở Demo 1) nên <strong>vô hình trước slow-query log</strong> — hãy bắt chúng bằng <code>pg_stat_statements</code> (xếp theo <code>calls</code> và <code>total_exec_time</code>) và test đếm truy vấn mỗi request.</li>
  <li>Trong <strong>Prisma</strong>, <code>include</code> mặc định đã gom lô về 2 câu SQL (<code>IN (...)</code>), còn <code>select</code> giúp tránh nạp thừa cột nặng/nhạy cảm; tuyệt đối đừng tưởng <code>Promise.all(items.map(...findMany...))</code> là hết N+1.</li>
  <li>Trong <strong>JPA / Hibernate</strong>, luôn đặt <code>@ManyToOne</code>/<code>@OneToOne</code> về <code>FetchType.LAZY</code>, tắt <code>open-in-view</code>, rồi chọn đúng công cụ: <code>JOIN FETCH</code> / <code>@EntityGraph</code> (quan hệ đến-một), <code>default_batch_fetch_size</code> (phân trang hoặc nhiều bảng con đến-nhiều), hoặc DTO projection.</li>
  <li><strong>Ít câu SQL hơn không phải lúc nào cũng nhanh hơn:</strong> ở Demo 2, nạp thừa <code>SELECT *</code> làm JSON phình gấp <strong>54,2 lần</strong> (<code>8,7 &rarr; 471,5 KB</code>), còn 1 câu <code>JOIN</code> tích Đề-các ghép hai bảng con (9.000 dòng, <code>p95 = 564,32 ms</code>) thua tới <strong>174,7 lần</strong> so với tách 3 câu gom lô (1.400 dòng, <code>p95 = 3,23 ms</code>) trả về đúng gói JSON y hệt.</li>
  <li>Khoá chặt thành quả bằng <strong>test đếm SQL + kiểm bất biến <code>O(1)</code> + giới hạn payload</strong> dùng <code>AsyncLocalStorage</code> (Node) hoặc <code>datasource-proxy</code> (Spring Boot) — sang <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-4-pool">Bài 8.4</a>, bạn sẽ đo cách chọn cỡ connection pool tối ưu.</li>
</ul>

<a class="link-card" href="https://www.postgresql.org/docs/current/pgstatstatements.html" target="_blank" rel="noopener">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">Tài liệu PostgreSQL — pg_stat_statements</span><span class="lc-sub">Tham chiếu chính thức về theo dõi số lần gọi (calls) và tổng thời gian (total_exec_time) để tóm các truy vấn N+1 tần suất cao lọt khỏi slow log.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức PostgreSQL</span><span class="lc-sub">Tài liệu gốc về chiến lược JOIN, kế hoạch EXPLAIN và vì sao planner chọn cách chạy khác nhau giữa gom lô IN với JOIN nhiều bảng.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Node.js API</span><span class="lc-sub">Tham chiếu về AsyncLocalStorage (node:async_hooks) và trình chạy node:test dùng để dựng chốt chặn đếm SQL theo từng request ở Demo 3.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog — Postmortem sự cố 18/11/2025</span><span class="lc-sub">Sự cố thật cho thấy các dòng trùng lặp bất ngờ từ truy vấn CSDL có thể nhân đôi kích thước kết quả và đánh sập giới hạn bộ nhớ tầng sau.</span></span>
</a>
<a class="link-card" href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">
  <span class="lc-ico">💬</span>
  <span class="lc-body"><span class="lc-title">Discord Engineering — Cách Discord lưu hàng nghìn tỉ tin nhắn</span><span class="lc-sub">Bài học thực tế về cắt lượt đi-về thừa và gom truy vấn trùng (request coalescing) giúp giảm p99 đọc từ 40–125 ms xuống 15 ms.</span></span>
</a>
<a class="link-card" href="https://github.com/brettwooldridge/HikariCP/wiki/About-Pool-Sizing" target="_blank" rel="noopener">
  <span class="lc-ico">🧵</span>
  <span class="lc-body"><span class="lc-title">HikariCP Wiki — About Pool Sizing</span><span class="lc-sub">Giải thích vì sao connection pool luôn cố tình giữ cỡ nhỏ — và vì sao bão lượt đi-về N+1 lại làm nó bão hoà nhanh đến vậy (học sâu ở Bài 8.4).</span></span>
</a>
</div>
`,
    },
    {
      title: "8.4 — Connection pool sizing by measurement|||8.4 — Chọn cỡ connection pool bằng phép đo",
      slug: "perf-8-4-pool",
      type: "LESSON",
      isFreePreview: true,
      description: "Đo quét cỡ connection pool (2 đến 120) trên PostgreSQL 14 để thấy vì sao pool lớn hơn lại chậm hơn, đối chiếu cấu hình Prisma connection_limit và HikariCP maximumPoolSize, tính ngân sách nhiều instance tránh lỗi 53300, và đo thực nghiệm khi nào PgBouncer thật sự giúp được.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 8 &middot; Lesson 8.4 &middot; The database under load</span>
<h2>A bigger connection pool does not make your database faster — measure the knee, budget every instance, and know when PgBouncer actually helps</h2>
<p class="lead">In <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-1-neu-da-hoc-pg">Lesson 8.1</a> you proved that expanding a pool from 4 to 64 cannot rescue a missing index, and in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-3-n-cong-1">Lesson 8.3</a> you eliminated N+1 query storms. Once your SQL queries are fast and indexed, the next bottleneck under real traffic is <strong>connection pool sizing</strong>. In this lesson you will sweep pool sizes from <code>2</code> to <code>120</code> against real PostgreSQL 14 — watching <code>Pool=24</code> peak at <strong><code>16,319.6 RPS</code></strong> and <strong><code>p95=9.4 ms</code></strong> while <code>Pool=120</code> drops throughput by <strong>21.2%</strong> and slows DB execution <strong>3.9&times;</strong> despite <code>0.0 ms</code> queue wait (Demo 1) — align <strong>Prisma</strong> (<code>connection_limit</code>, <code>pool_timeout</code>) and <strong>HikariCP</strong> (<code>maximumPoolSize</code>, <code>connectionTimeout</code>) knobs side by side, reproduce a multi-instance <code>53300</code> outage hidden by lazy pools during quiet hours and fix it with budget math + fail-fast timeouts (Demo 2), and measure the exact boundary where <strong>PgBouncer</strong> transaction multiplexing saves your database versus where <code>idle in transaction</code> and saturated DB CPU defeat it (Demo 3).</p>

<h3>1. HikariCP&#39;s sizing heuristic — and why a bigger pool makes your API slower (Demo 1)</h3>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-1-gia-ket-noi">PostgreSQL 14.1 — What a connection costs</a> and <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-2-pool-pgbouncer">PostgreSQL 14.2 — Pools: inside the app and in front of the app</a> (and applied in <a href="/courses/nodejs/learn?lessonSlug=nodejs-7-1-ket-noi-va-pool">Node.js 7.1 — Why a database needs a pool</a>): PostgreSQL forks a dedicated OS process per client connection (making opening a fresh connection per query vastly slower than reusing a pool), <code>max_connections</code> caps total processes, and raising <code>max_connections</code> recklessly risks OOM-killing Postgres. Here we do <strong>not</strong> re-teach those basics — we <strong>measure the full pool-size curve under concurrent load</strong>, splitting application queue wait from database execution time so you can see with your own eyes why a smaller pool wins.</p></div>

<p><strong>Need a 30-second refresher?</strong> Every active PostgreSQL connection is an operating-system backend process competing for your database server&#39;s physical CPU cores, memory bandwidth, and internal locks (such as buffer and snapshot locks). A <strong>connection pool</strong> keeps a bounded set of open connections in your application and makes excess concurrent requests wait briefly in a lightweight RAM queue instead of slamming the database all at once.</p>

<p>Picture our <strong>lunchtime pho shop</strong> with 4 stoves in the kitchen (your DB&#39;s CPU cores) and 120 hungry customers walking in at noon. Your gut instinct says: <em>&quot;Hire 120 waiters so zero customers wait at the counter!&quot;</em> What actually happens? All 120 waiters sprint into the tiny kitchen at once, elbowing each other around the 4 stoves, dropping ladles, and waiting turns on the same soup pot. Every single bowl now takes 4&times; longer to cook, and <em>fewer</em> bowls leave the kitchen per minute! Now cap the waiters at 10 (the connection pool) and let guests wait calmly in a neat line at the door for 3.6 ms. Each waiter flies in and out of an uncluttered kitchen, total bowls per minute climb to the physical maximum, and even the 95th-percentile guest eats sooner.</p>

<p>That exact intuition is behind the famous starting heuristic from the <strong>HikariCP wiki (&quot;About Pool Sizing&quot;)</strong>, originally formulated for PostgreSQL on spinning-disk servers:</p>

<pre><code class="language-text">connections = (core_count * 2) + effective_spindle_count</code></pre>

<ul>
  <li><strong>What it means:</strong> On a 4-core database with 1 SSD (<code>effective_spindle_count &approx; 0&ndash;1</code> because SSDs have no mechanical seek arm), the heuristic points to roughly <strong><code>8&ndash;10</code> total active connections across the entire database</strong> — NOT 100, and NOT 100 per app container!</li>
  <li><strong>Why it is a <em>starting point</em>, never a fixed law:</strong> Pure CPU-bound in-RAM queries often peak near <code>1&times;&ndash;2&times; cores</code>, whereas workloads with frequent disk reads or network latency between app and DB may peak slightly higher while some connections wait on I/O. Conversely, heavy write-lock contention on hot rows can peak <em>below</em> <code>cores</code>. The only way to know the true optimum for <em>your</em> queries and hardware is to <strong>sweep pool sizes under realistic load and read the curve</strong>.</li>
</ul>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Zone 1 &middot; Too Small</span><span class="lz-t">DB cores sit idle</span><span class="lz-d"><code>pool_wait</code> dominates latency; <code>db_exec</code> is tiny, but RPS is artificially capped because requests queue outside an under-used database.</span></div>
<div class="lz-step"><span class="lz-k">Zone 2 &middot; Sweet Spot (Knee)</span><span class="lz-t">Peak RPS &amp; lowest p95/p99</span><span class="lz-d">DB cores run smoothly near peak efficiency. Requests wait a few ms in cheap app RAM, then finish fast inside Postgres.</span></div>
<div class="lz-step"><span class="lz-k">Zone 3 &middot; Too Large</span><span class="lz-t">Context-switch thrashing</span><span class="lz-d"><code>pool_wait</code> drops to 0 ms, yet OS scheduling, CPU cache misses, and PG lock contention stretch <code>db_exec</code> 3&ndash;5&times;, cutting RPS and doubling p95!</span></div>
</div>

<p>Let us prove all three zones on real <strong>PostgreSQL 14</strong>! Demo 1 seeds 120,000 LabFlow room-booking rows with a proper composite index <code>(room_id, slot_day)</code> (zero missing-index noise), keeps incoming load fixed at <code>120</code> concurrent HTTP clients (closed model, 1.6 s per step), and sweeps <strong>only</strong> the connection pool size across <code>2 &rarr; 6 &rarr; 12 &rarr; 24 &rarr; 60 &rarr; 120</code> while separately timing <code>avg wait</code> (queueing in Node RAM) and <code>avg DB exec</code> (actual time inside PostgreSQL). <em>Note: all three demos in this lesson require <code>cong-cu/pg-tam.mjs</code> created in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Lesson 0.3 — Building the lab</a> (plus <code>chay/perf-8-4-pool/pg-wire.mjs</code> in the same demo folder).</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-8-4-pool/01-do-co-pool-tu-1-toi-150.mjs (core sweep excerpt)</span>
<span class="tok-comment">// Requires cong-cu/pg-tam.mjs from Lesson 0.3 (perf-0-3-cai-lab) and ./pg-wire.mjs</span>
const POOL_SIZES = [2, 6, 12, 24, 60, 120];
for (const size of POOL_SIZES) {
  activePool = new PgPool(PG_PORT, { max: size, appName: &#96;labflow-p&#36;{size}&#96;, poolTimeoutMs: 5000 });
  await activePool.prewarm(size);
  await runClosedLoad(HTTP_PORT, Math.min(20, CONCURRENCY), 150); <span class="tok-comment">// brief warm-up</span>
  activePool.resetStats();

  const r = await runClosedLoad(HTTP_PORT, CONCURRENCY, DURATION_MS);
  const avgWait = activePool.totalPoolWaitMs / activePool.totalQueries;
  const avgDb = activePool.totalDbExecMs / activePool.totalQueries;
  <span class="tok-comment">// print RPS, p50, p95, p99, avgWait, avgDb, peakQueue, and live pg_stat_activity count</span>
  activePool.close();
}</code></pre>

<p>Run Demo 1 locally (takes ~12 seconds):</p>
<pre><code class="language-bash">node chay/perf-8-4-pool/01-do-co-pool-tu-1-toi-150.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, 10 CPU cores, Node v26.8.1, PostgreSQL 14.19, one run — numbers on your machine will differ):</p>

<div class="out">=== DEMO 1: DO QUET CO CONNECTION POOL (2 -&gt; 120) TREN POSTGRESQL 14 THAT ===
Env: darwin arm64 | Node v26.8.1 | CPU cores=10
PostgreSQL: 14.19 (Homebrew) | max_connections=200 | Workload: 120 concurrent clients (closed model), 1600ms/step
HikariCP starting heuristic on 10 cores (SSD): (cores * 2) + 1 = 21 (start low, then measure!)

Pool |   HTTP RPS |   p50 ms |   p95 ms |   p99 ms | avg wait | avg DB exec | peak Q | PG conns
-----+------------+----------+----------+----------+----------+-------------+--------+---------
   2 |     4010.3 |     27.0 |     43.1 |     46.4 |   28.8ms |       0.5ms |    118 |        2
   6 |     5592.0 |     17.3 |     43.4 |    142.5 |   20.0ms |       1.1ms |    114 |        6
  12 |    12379.2 |      9.0 |     15.6 |     21.6 |    8.2ms |       1.0ms |    108 |       12
  24 |    16319.6 |      7.0 |      9.4 |     13.0 |    3.6ms |       1.5ms |     96 |       24
  60 |    12611.1 |      8.5 |     18.6 |     25.4 |    1.9ms |       4.3ms |     60 |       60
 120 |    12860.5 |      7.6 |     20.1 |     30.5 |    0.0ms |       5.8ms |      0 |      120

=&gt; Dinh thong luong (best measured): Pool=24 -&gt; 16319.6 RPS, p95=9.4ms (avg wait=3.6ms, avg DB=1.5ms)
=&gt; Pool qua lon (Pool=120): RPS=12860.5 (21.2% thap hon dinh), p95=20.1ms (2.14x te hon), avg DB exec=5.8ms (3.9x cham hon!)</div>

<p>Stare at the <code>Pool = 24</code> and <code>Pool = 120</code> rows side by side — this single table overturns how most junior engineers think about pools:</p>

<table>
<thead>
<tr><th>Metric (120 concurrent clients)</th><th>Pool = 2 (Too Small)</th><th>Pool = 24 (Measured Peak)</th><th>Pool = 120 (5&times; Oversized)</th><th>What Happened</th></tr>
</thead>
<tbody>
<tr><td><strong>HTTP RPS</strong></td><td>4,010.3</td><td><strong>16,319.6</strong></td><td>12,860.5 (<strong>&minus;21.2%</strong>)</td><td>Adding 96 extra DB connections <em>destroyed</em> a fifth of total throughput</td></tr>
<tr><td><strong>p50 / p95 / p99</strong></td><td>27.0 / 43.1 / 46.4 ms</td><td><strong>7.0 / 9.4 / 13.0 ms</strong></td><td>7.6 / <strong>20.1</strong> / <strong>30.5 ms</strong></td><td><code>p95</code> worsened <strong>2.14&times;</strong> and <code>p99</code> worsened <strong>2.35&times;</strong></td></tr>
<tr><td><strong>avg pool wait (RAM queue)</strong></td><td>28.8 ms (<code>peak Q=118</code>)</td><td><strong>3.6 ms</strong> (<code>peak Q=96</code>)</td><td>0.0 ms (<code>peak Q=0</code>)</td><td>Zero queue wait is a <em>mirage</em> when DB exec explodes</td></tr>
<tr><td><strong>avg DB exec (inside PG)</strong></td><td>0.5 ms</td><td><strong>1.5 ms</strong></td><td><strong>5.8 ms (3.9&times; slower)</strong></td><td>120 OS processes fighting 10 CPU cores thrash cache &amp; locks</td></tr>
<tr><td><strong>Live PG backend processes</strong></td><td>2</td><td><strong>24</strong></td><td><strong>120 (5&times; RAM footprint)</strong></td><td>Same machine, 5&times; higher memory risk for worse performance</td></tr>
</tbody>
</table>

<p>Notice two remarkable details: first, the HikariCP starting heuristic on this 10-core machine was <code>(10 &times; 2) + 1 = 21</code>, and our empirical peak landed right beside it at <strong><code>Pool = 24</code></strong> (on a 2-core or 4-core VPS, your peak will land far lower — around <code>5&ndash;10</code>!). Second, at <code>Pool = 24</code>, up to <strong>96 requests</strong> waited politely in Node&#39;s RAM queue for an average of <code>3.6 ms</code> — and STILL finished <strong>2.14&times; faster at p95</strong> than when <code>Pool = 120</code> gave every single client an immediate connection (<code>0.0 ms</code> wait)!</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — tuning your pool until <code>pool_wait = 0 ms</code> (or matching Tomcat&#39;s <code>threads.max = 200</code>).</strong> Seeing a non-zero pool wait metric on a dashboard often tempts engineers to crank up <code>connection_limit</code> or <code>maximumPoolSize</code> until the queue disappears. Demo 1 just proved that chasing <code>pool_wait = 0</code> is chasing the wrong metric: at <code>Pool = 120</code>, <code>avg wait</code> hit <code>0.0 ms</code>, yet <code>avg DB exec</code> jumped <strong>3.9&times;</strong>, <code>p95</code> more than doubled, and throughput fell <strong>21.2%</strong>. As <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-3-bao-hoa">Lesson 1.3 — Saturation</a> taught, you want queueing to happen in <em>cheap application memory</em> (in front of the pool), never as OS process contention inside PostgreSQL!</p></div>

<h3>2. Prisma <code>connection_limit</code> and HikariCP <code>maximumPoolSize</code>: tuning the real knobs</h3>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/prisma-orm/learn?lessonSlug=pr-9-4-connection-pool">Prisma 9.4 — Connection pool, by arithmetic</a> and <a href="/courses/spring-boot/learn?lessonSlug=sb-16-1-hikari-pool">Spring Boot 16.1 — Sizing HikariCP</a> (and <a href="/courses/api-design/learn?lessonSlug=api-12-2-xay-dung">API Design 12.3 — Pool, transactions and DB rules</a>): how to append pool query parameters to Prisma&#39;s URL and configure Spring Boot&#39;s default HikariCP properties. Here we put <strong>both stacks side by side under load</strong>, focusing on the hidden defaults that bite you in Docker containers, timeout alignment, and Java 21 virtual threads.</p></div>

<p>Whether you write Node.js + Prisma (like <code>cuongthai.com</code> and your coursework) or Java + Spring Boot + HikariCP (like LabFlow&#39;s Java track and enterprise backends), every production pool exposes the same four operational knobs — just under different parameter names:</p>

<table>
<thead>
<tr><th>Operational Role</th><th>Prisma (PostgreSQL URL params)</th><th>HikariCP (Spring Boot <code>application.yml</code>)</th><th>What Happens Under Load</th></tr>
</thead>
<tbody>
<tr>
  <td><strong>Max open connections per process</strong></td>
  <td><code>connection_limit</code><br><em>Default:</em> <code>num_physical_cpus &times; 2 + 1</code></td>
  <td><code>maximum-pool-size</code><br><em>Default:</em> <code>10</code></td>
  <td>Hard ceiling of PG backends <em>this one process</em> can open. Must obey the multi-instance budget (Section 3)!</td>
</tr>
<tr>
  <td><strong>Max wait for a free slot</strong></td>
  <td><code>pool_timeout</code> (seconds)<br><em>Default:</em> <code>10</code> (s)</td>
  <td><code>connection-timeout</code> (ms)<br><em>Default:</em> <code>30000</code> (30 s!)</td>
  <td>How long a request waits in queue before throwing a timeout error. Set far shorter than your gateway/Cloudflare timeout (e.g. <code>2&ndash;5 s</code>) so overload fails fast with HTTP <code>503</code>!</td>
</tr>
<tr>
  <td><strong>Minimum / idle warm connections</strong></td>
  <td>Managed internally (grows lazily on demand up to <code>connection_limit</code>)</td>
  <td><code>minimum-idle</code><br><em>Default:</em> equals <code>maximum-pool-size</code> (fixed size)</td>
  <td>HikariCP recommends fixed-size pools (<code>minimum-idle == maximum-pool-size</code>) for steady servers to avoid connection-creation storms during spikes. Lazy pools look &quot;green&quot; at idle and blow up on spikes (Demo 2!).</td>
</tr>
<tr>
  <td><strong>Leak &amp; lifetime guards</strong></td>
  <td>Set PG server <code>statement_timeout</code> &amp; <code>idle_in_transaction_session_timeout</code></td>
  <td><code>max-lifetime</code> (default <code>1800000</code> ms = 30 min), <code>leak-detection-threshold</code> (e.g. <code>5000</code> ms)</td>
  <td><code>leak-detection-threshold</code> logs a stack trace whenever code holds a connection longer than X ms — priceless for catching forgotten transactions or <code>open-in-view</code> leaks.</td>
</tr>
</tbody>
</table>

<p>Below are clean production configurations for both stacks (illustrative config — not executed directly in this workspace because <code>@prisma/client</code> and Spring Boot JARs are not installed here; the exact pool ceiling and <code>pool_timeout</code> mechanics ran against real PostgreSQL 14 in Demos 1 and 2):</p>

<pre><code class="language-bash"><span class="tok-comment"># Illustrative Prisma DATABASE_URL (Node.js / Express — not run directly here; pool behavior measured in Demos 1 &amp; 2)</span>
<span class="tok-comment"># Always set connection_limit, pool_timeout, and application_name explicitly!</span>
DATABASE_URL=&quot;postgresql://labflow_app:SECRET@db.internal:5432/labflow?schema=public&amp;connection_limit=6&amp;pool_timeout=3&amp;connect_timeout=5&amp;application_name=labflow-api&quot;</code></pre>

<p><strong>Using a Prisma driver adapter (e.g. <code>@prisma/adapter-pg</code> in Prisma 7)?</strong> The <code>connection_limit</code> and <code>pool_timeout</code> URL parameters above only apply to Prisma&#39;s built-in query engine pool. When you use <code>@prisma/adapter-pg</code> backed by <code>node-postgres</code> (<code>pg.Pool</code>), those URL parameters are ignored — pass <code>max</code> (default <code>10</code>) and <code>connectionTimeoutMillis</code> (default <code>0</code>, meaning wait forever!) directly into <code>new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 6, connectionTimeoutMillis: 3000 })</code> before wrapping it in <code>new PrismaPg(pool)</code>.</p>

<pre><code class="language-yaml"><span class="tok-comment"># Illustrative Spring Boot 3 application.yml (HikariCP — not run directly here; pool behavior measured in Demos 1 &amp; 2)</span>
spring:
  jpa:
    open-in-view: false                   <span class="tok-comment"># Mandatory (Lesson 7.5): never pin DB connections during JSON rendering!</span>
  datasource:
    url: jdbc:postgresql://db.internal:5432/labflow?ApplicationName=labflow-api
    hikari:
      pool-name: labflow-hikari
      maximum-pool-size: 6                <span class="tok-comment"># Sized by measurement AND multi-instance budget</span>
      minimum-idle: 6                     <span class="tok-comment"># Fixed-size steady pool (HikariCP recommendation)</span>
      connection-timeout: 3000            <span class="tok-comment"># 3s fail-fast (override dangerous 30s default!)</span>
      max-lifetime: 1500000               <span class="tok-comment"># 25 min — slightly below any proxy/NAT idle cutoff</span>
      leak-detection-threshold: 5000      <span class="tok-comment"># Log stack trace if any code holds a conn &gt; 5s</span></code></pre>

<p><strong>What about Java 21 Virtual Threads?</strong> Remember <a href="/courses/performance-load-testing/learn?lessonSlug=perf-7-4-thread-pool">Lesson 7.4 — Thread pools, Tomcat limits and virtual threads</a>: enabling <code>spring.threads.virtual.enabled=true</code> lets Tomcat handle thousands of concurrent waiting requests cheaply — <strong>it does NOT add a single CPU core to PostgreSQL!</strong> Keep HikariCP&#39;s <code>maximum-pool-size</code> just as small (<code>6&ndash;20</code>) with virtual threads; the virtual threads simply park cheaply while waiting for a free database connection.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — leaving Prisma&#39;s <code>connection_limit</code> unset inside Docker, or leaving HikariCP&#39;s <code>connection-timeout</code> at 30 seconds.</strong> Two silent production bugs: (1) Prisma&#39;s default <code>num_physical_cpus &times; 2 + 1</code> can read the <em>host</em> machine&#39;s CPU count inside a container — putting a 1-vCPU container on a 32-core cloud host can silently request <code>65</code> connections per pod and instantly trigger <code>53300</code>! Always pass <code>connection_limit=</code> explicitly. (2) HikariCP&#39;s default <code>30000 ms</code> timeout lets waiting HTTP requests pile up for 30 full seconds during a DB slowdown, exhausting Tomcat threads and tripping upstream gateway timeouts before a single request fails cleanly. Tune <code>pool_timeout</code> / <code>connection-timeout</code> to <code>2&ndash;5 seconds</code>, aligned with your endpoint SLO.</p></div>

<h3>3. The dangerous multiplication: Multiple instances &times; pool &gt; <code>max_connections</code> (Demo 2)</h3>

<p>Most developers size a connection pool for <strong>one</strong> instance and forget what happens the day the team scales horizontally from 1 container to 4 (or configures Kubernetes HPA <code>maxReplicas: 10</code>). Worse, a single deployment rarely consists of just API servers — workers, cron jobs, migration runners, Prometheus exporters, and your own <code>psql</code> shell all share the exact same PostgreSQL <code>max_connections</code> ceiling.</p>

<p>Use this exact <strong>connection budget inequality</strong> before every deployment or autoscaling change:</p>

<pre><code class="language-text">usable_slots = max_connections - superuser_reserved_connections

(N_api_peak * pool_api) + (N_worker_peak * pool_worker) + ops_headroom &lt;= usable_slots</code></pre>

<p>Notice the word <strong><code>peak</code></strong> in <code>N_api_peak</code>! During a <strong>rolling deploy or blue-green swap</strong>, the old containers are still draining live requests while the new containers have already booted and opened their pools — temporarily running up to <strong><code>2&times;</code></strong> your normal container count! If you budget for <code>4</code> instances and a deploy briefly runs <code>8</code>, the deploy itself will trigger <code>53300</code>.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">PostgreSQL Ceiling</span><span class="lz-v"><code>max_connections = 40</code> (small managed DB or tight VPS container in Demo 2).</span></div>
<div class="lz-layer"><span class="lz-k">Reserved for Ops</span><span class="lz-v"><code>superuser_reserved_connections = 3</code> &rarr; <strong>37 usable slots</strong> for the non-superuser role <code>labflow_app</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Ops Headroom</span><span class="lz-v">Reserve <strong>9 slots</strong> for migrations, cron jobs, monitoring exporters, and admin/<code>psql</code> (at most enough for a single-pod surge <code>maxSurge = 1</code> adding <code>+6</code> slots, leaving <code>3</code> ops slots — <strong>not</strong> a full <code>2&times;</code> overlap!).</span></div>
<div class="lz-layer"><span class="lz-k">Background Worker</span><span class="lz-v">1 worker process &times; <code>pool = 4</code> = <strong>4 slots</strong>.</span></div>
<div class="lz-layer"><span class="lz-k">API Fleet (4 instances)</span><span class="lz-v">Steady-state budget in Demo 2: remaining <code>37 &minus; 9 &minus; 4 = 24</code> slots &divide; 4 API instances = <strong><code>pool = 6</code> per instance</strong> (28/37 used). To survive a full <code>2&times;</code> blue-green/rolling overlap (<code>8</code> live API instances) under <code>usable = 37</code>, shrink to <strong><code>pool = 3</code></strong> (<code>8 &times; 3 + 4 = 28 &lt;= 37</code>, keeping all 9 ops slots intact)!</span></div>
</div>

<p>Why does over-budget pool math survive staging and code review so easily? Because of <strong>lazy pool growth</strong>! Demo 2 proves this live on PostgreSQL 14 with <code>max_connections = 40</code> (37 usable slots for non-superuser <code>labflow_app</code>):</p>
<ul>
  <li><strong>Scenario A (Over-budget: 4 APIs &times; <code>pool=12</code> + 1 worker &times; <code>pool=4</code> = <code>52 &gt; 37</code>):</strong> First we send light traffic (2 concurrent requests/instance — just like staging or off-peak hours). Lazy pools open only <code>12/37</code> connections — <strong>100% green!</strong> Then a registration spike hits (14 concurrent requests/instance): all 4 pools race to expand and slam into PostgreSQL&#39;s <code>53300</code> wall!</li>
  <li><strong>Scenario B (Budgeted: 4 APIs &times; <code>pool=6</code> + 1 worker &times; <code>pool=4</code> = <code>28 &lt;= 37</code>):</strong> Exact same spike, zero <code>53300</code> errors, symmetric allocation across all 4 instances, 9 headroom slots intact.</li>
  <li><strong>Scenario C (<code>pool_timeout</code> trade-off under a slow DB):</strong> When 24 requests hit a 4-connection pool running slow 80 ms queries, compare <code>pool_timeout = 150 ms</code> (fail fast so healthy calls stay snappy) vs <code>pool_timeout = 2000 ms</code> (queue everything, tripling <code>p95</code>).</li>
</ul>

<pre><code class="language-bash">node chay/perf-8-4-pool/02-nhieu-instance-tran-max-connections.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, PostgreSQL 14.19, one run — timings on your machine will differ):</p>

<div class="out">=== DEMO 2: NHIEU INSTANCE x POOL &gt; max_connections &amp; POOL_TIMEOUT ===
Env: darwin arm64 | Node v26.8.1 | PG 127.0.0.1:19713
Budget DB: max_connections=40, superuser_reserved=3 =&gt; app_usable=37 slots (role=labflow_app)

--- KICH BAN A: 4 API x pool=12 + 1 worker x pool=4 (tong cau hinh 52 &gt; 37 cho phep) ---
  Pha A1 (tai vang - lazy pool): ok=16, err53300=0, open_pg_conns=12/37 -&gt; XANH GIA!
  Pha A2 (dot bien tai)        : ok=118, err53300=50, errTimeout=0 | p95=32.8ms
  Loi that tu PostgreSQL       : PG 53300: remaining connection slots are reserved for non-replication superuser connections
  pg_stat_activity (bi chia meo): labflow-api-1=12, labflow-api-2=12, labflow-api-3=7, labflow-api-4=2, labflow-worker=4

--- KICH BAN B: QUY HOACH DUNG (4 API x pool=6 + 1 worker x pool=4 = 28 &lt;= 37, du 9 suat) ---
  Pha B (cung dot bien 4x14x3=168 req): ok=168, err53300=0, errTimeout=0 | p50=35.5ms p95=49.8ms p99=62.8ms
  pg_stat_activity (tong 28/37) : labflow-api-1=6, labflow-api-2=6, labflow-api-3=6, labflow-api-4=6, labflow-worker=4

--- KICH BAN C: POOL_TIMEOUT (pool=4, 24 req cung ap toi, moi truy van cham 80ms) ---
  pool_timeout= 150ms (fail-fast 503): ok=8/24, timeouts=16, p95_ok=166.5ms, peak_q=20
    Mau loi: PoolTimeoutError: timed out fetching connection after 150ms (max=4)
  pool_timeout=2000ms (cho don hang) : ok=24/24, timeouts=0, p95_ok=494.2ms, peak_q=20</div>

<p>Look closely at two eye-opening details in Demo 2&#39;s real output:</p>
<ul>
  <li><strong>Skewed starvation in Scenario A:</strong> Look at the <code>pg_stat_activity</code> breakdown: <code>labflow-api-1=12, labflow-api-2=12, labflow-api-3=7, labflow-api-4=2, labflow-worker=4</code>! The first two instances grabbed all 12 of their slots, leaving <code>api-4</code> crippled with just <strong>2 connections</strong> and triggering <strong>50 hard <code>53300</code> failures</strong> during the burst! That is why an over-budget outage in production feels so bizarre when debugging: <em>&quot;Why is Pod 1 fine while Pod 4 is throwing 500s?&quot;</em></li>
  <li><strong>Always set <code>application_name</code> in every connection string</strong> (as we did in Demo 2!) so this single diagnostic query immediately reveals who is holding every connection on production:</li>
</ul>

<pre><code class="language-sql"><span class="tok-comment">-- Run on PostgreSQL during a load test or incident to audit live pool distribution</span>
<span class="tok-keyword">SELECT</span> application_name, usename, state, count(*) <span class="tok-keyword">AS</span> conns
<span class="tok-keyword">FROM</span> pg_stat_activity
<span class="tok-keyword">WHERE</span> backend_type = <span class="tok-string">&#39;client backend&#39;</span>
<span class="tok-keyword">GROUP BY</span> application_name, usename, state
<span class="tok-keyword">ORDER BY</span> conns <span class="tok-keyword">DESC</span>;</code></pre>

<div class="note-ct"><strong>On cuongthai.com:</strong> Express + Prisma, Next.js, PostgreSQL, and Redis all share a single 6 GB RAM VPS inside Docker Compose. Keeping <code>connection_limit</code> explicitly small (and setting <code>application_name</code> per service) ensures that even during a container recreate (remember the 06/07/2026 container race that briefly left orphan containers behind!) total connections stay well beneath PostgreSQL&#39;s <code>max_connections</code> ceiling and leave RAM untouched for <code>shared_buffers</code>.</div>

<h3>4. PgBouncer: when you actually need it — and when it will NOT save you (Demo 3)</h3>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-2-pool-pgbouncer">PostgreSQL 14.2 — Pools: inside the app and in front of the app</a>: PgBouncer&#39;s three pooling modes (<code>session</code>, <code>transaction</code>, <code>statement</code>), why <code>transaction</code> mode breaks session-scoped features (prepared statements &rarr; pass <code>pgbouncer=true</code> in Prisma, <code>SET</code> &rarr; <code>SET LOCAL</code>, session advisory locks/temp tables, <code>LISTEN/NOTIFY</code>), and keeping a separate <code>DIRECT_URL</code> for migrations. Here we measure <strong>when PgBouncer truly rescues your architecture versus two common failure modes where it cannot help at all</strong>.</p></div>

<p>Students often ask: <em>&quot;Should I add PgBouncer to my Docker Compose from day one?&quot;</em> <strong>No!</strong> Every extra hop adds another component to configure, monitor, and debug. Use this concrete four-step decision path:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1 &middot; Check Budget</span><span class="lz-t">Compute <code>N_max &times; pool</code></span><span class="lz-d">Multiply peak replicas (including rolling deploy &amp; workers) by optimal pool size. Fits comfortably under ~70% of <code>max_connections</code>? Stop — app pool alone is enough!</span></div>
<div class="lz-step"><span class="lz-k">Step 2 &middot; Shrink First</span><span class="lz-t">Trim oversized app pools</span><span class="lz-d">Before adding PgBouncer, shrink bloated per-pod pools (e.g. 20 &rarr; 5) and re-measure. Often <code>8 pods &times; 5 = 40</code> fits cleanly with zero extra infrastructure.</span></div>
<div class="lz-step"><span class="lz-k">Step 3 &middot; Add PgBouncer</span><span class="lz-t">Many pods / serverless / bursts</span><span class="lz-d">Still over budget even at tiny per-pod pools (e.g. 40 microservices, Kubernetes HPA, or serverless functions)? Put PgBouncer (<code>pool_mode = transaction</code>) in front with <code>default_pool_size</code> sized to DB cores!</span></div>
<div class="lz-step"><span class="lz-k">Step 4 &middot; Guard Rules</span><span class="lz-t">Short tx + watch <code>cl_waiting</code></span><span class="lz-d">Keep transactions tiny (no external HTTP calls inside <code>BEGIN..COMMIT</code>), set <code>pgbouncer=true</code> + <code>DIRECT_URL</code>, and alert on <code>cl_waiting</code> (the number of client connections queued waiting for a free backend slot in PgBouncer&#39;s <code>SHOW POOLS</code> output).</span></div>
</div>

<p>Let us prove all three regimes empirically on real <strong>PostgreSQL 14</strong> (<code>max_connections = 30</code> &rarr; 27 usable slots for <code>labflow_app</code>)! Because the <code>pgbouncer</code> binary is not installed in this lab environment, Demo 3 runs an in-process <strong>Transaction-Mode Multiplexer</strong> in Node.js implementing PgBouncer&#39;s exact <code>pool_mode = transaction</code> rule: accepting <code>60</code> logical client sessions while maintaining only <code>10</code> real backend connections to PostgreSQL 14, lending a backend on <code>BEGIN</code> and returning it immediately on <code>COMMIT</code>:</p>
<ul>
  <li><strong>Case 1 (Where PgBouncer WINS):</strong> 60 distributed clients (like 30 pods &times; 2 connections or 60 serverless workers) running short indexed transactions separated by 30 ms of app work. Direct connections fail <code>33/60</code> with <code>53300</code>; Transaction Multiplexing serves <code>300/300</code> transactions with <strong>0 errors</strong> on just <strong>10 PG backends</strong>!</li>
  <li><strong>Case 2 (Where <code>idle in transaction</code> DEFEATS PgBouncer):</strong> 10 clients make a 150 ms external HTTP call (payment/LLM/email) <em>inside</em> <code>BEGIN ... COMMIT</code>. Because transaction mode cannot reclaim a backend until <code>COMMIT</code>, those 10 slow transactions pin all 10/10 server connections and starve 30 fast <code>&lt;1 ms</code> transactions!</li>
  <li><strong>Case 3 (Where saturated DB CPU DEFEATS PgBouncer):</strong> 40 clients fire unindexed full-table scans through the exact same pooler. PgBouncer protects Postgres from crashing with <code>53300</code> — yet <code>p95</code> still balloons 44&times; because PgBouncer cannot invent CPU cores or indexes!</li>
</ul>

<p>In the Demo 3 output and summary table below, <code>cl_wait</code> is the time a client waits to borrow a real backend connection from the pooler, and <code>peak_cl_waiting</code> is the peak number of clients queued at once (mirroring <code>cl_waiting</code> in PgBouncer&#39;s <code>SHOW POOLS</code>).</p>

<pre><code class="language-bash">node chay/perf-8-4-pool/03-khi-nao-can-pgbouncer.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, PostgreSQL 14.19, one run — numbers on your machine will differ):</p>

<div class="out">=== DEMO 3: KHI NAO PGBOUNCER (TRANSACTION MODE) CUU DUOC vs KHONG CUU DUOC ===
Env: darwin arm64 | Node v26.8.1 | PG 127.0.0.1:19714
PostgreSQL limit: max_connections=30 (superuser_reserved=3 =&gt; 27 usable slots for labflow_app)

--- CASE 1: 60 CLIENT PHAN TAN, GIAO DICH NGAN + NGHI 30ms (THUONG GAP O NHIEU POD/SERVERLESS) ---
  1A) Noi thang PG (60 client) : thanh_cong=27/60, bi_tu_choi_53300=33/60 | PG backends=27/27
  1B) Qua Transaction Pooler   : 60 client x 5 tx = 300/300 OK, 0 loi 53300 | PG backends=10/27
      Do tre tx: p50=0.53ms p95=0.89ms | cl_wait p95=0.00ms | peak_cl_waiting=2

--- CASE 2: GOI API NGOAI 150ms BEN TRONG TRANSACTION (IDLE IN TRANSACTION) ---
  10 tx giu 150ms ben trong BEGIN..COMMIT da ghim cung 10/10 server conn:
  30 tx ngan (&lt;1ms) phai xep hang: p50=139.0ms p95=139.6ms | cl_wait p95=139.1ms | peak_cl_waiting=30

--- CASE 3: TRUY VAN NANG QUET TOAN BANG (BAO HOA CPU DB) — PGBOUNCER KHONG TAO THEM CPU ---
  40 client ban truy van quet toan bang qua Pooler (10 server conn, 0 loi 53300):
  Do tre: p50=25.5ms p95=39.3ms | cl_wait p95=32.5ms | peak_cl_waiting=30
  =&gt; Ket luan: Pooler bao ve PG khoi sap 53300/OOM, nhung KHONG chua duoc truy van cham hay transaction giu lau!</div>

<table>
<thead>
<tr><th>Demo 3 Case (PG <code>usable=27</code>, Pooler <code>server=10</code>)</th><th>53300 Errors</th><th>Live PG Backends</th><th>p50 / p95</th><th><code>cl_wait p95</code> / <code>peak_cl_waiting</code> (backend wait / peak queue)</th><th>Verdict</th></tr>
</thead>
<tbody>
<tr><td><strong>1A) Direct PG (60 clients)</strong></td><td><strong>33 / 60 rejected!</strong></td><td>27 / 27 (full)</td><td>&mdash;</td><td>&mdash;</td><td>Crashes immediately on connection limit</td></tr>
<tr><td><strong>1B) Tx Pooler (60 clients, short tx)</strong></td><td><strong>0</strong></td><td><strong>10 / 27</strong></td><td><strong>0.53 / 0.89 ms</strong></td><td><strong>0.00 ms</strong> / 2</td><td><strong>PgBouncer wins massively</strong> (6:1 multiplexing)</td></tr>
<tr><td><strong>2) Tx Pooler + 10 slow 150 ms external calls in tx</strong></td><td>0</td><td>10 / 27</td><td>139.0 / <strong>139.6 ms</strong></td><td><strong>139.1 ms</strong> / 30</td><td><strong>156.9&times; worse p95</strong> — long tx pins server pool!</td></tr>
<tr><td><strong>3) Tx Pooler + 40 unindexed full-table scans</strong></td><td>0</td><td>10 / 27</td><td>25.5 / <strong>39.3 ms</strong></td><td><strong>32.5 ms</strong> / 30</td><td><strong>44.2&times; worse p95</strong> — pooler cannot add CPU/indexes</td></tr>
</tbody>
</table>

<p>When you do cross the threshold into Step 3, here is a clean starting <code>pgbouncer.ini</code> + Prisma URL pair (illustrative production config — not executed directly in this lab because the <code>pgbouncer</code> binary is not installed here; the exact <code>pool_mode = transaction</code> multiplexing behavior was measured against real PostgreSQL 14 in Demo 3):</p>

<pre><code class="language-text"><span class="tok-comment">; Illustrative pgbouncer.ini (not run directly here — equivalent transaction pooling measured in Demo 3)</span>
[databases]
labflow = host=127.0.0.1 port=5432 dbname=labflow

[pgbouncer]
listen_addr = 0.0.0.0
listen_port = 6432
auth_type = scram-sha-256
auth_file = /etc/pgbouncer/userlist.txt <span class="tok-comment">; Required for password lookup (or configure auth_query)</span>
pool_mode = transaction
max_client_conn = 500            <span class="tok-comment">; Accepts hundreds of lightweight app connections</span>
default_pool_size = 12           <span class="tok-comment">; Real PG backends — sized by Demo 1 measurement, NOT client count!</span>
reserve_pool_size = 4            <span class="tok-comment">; Small burst buffer when a client waits &gt; reserve_pool_timeout</span>
reserve_pool_timeout = 3
query_wait_timeout = 5           <span class="tok-comment">; Fail fast in 5s rather than hanging forever</span>
server_idle_timeout = 300</code></pre>

<pre><code class="language-bash"><span class="tok-comment"># Illustrative Prisma env behind PgBouncer (not run directly here; see PostgreSQL 14.2)</span>
DATABASE_URL=&quot;postgresql://labflow_app:SECRET@pgbouncer:6432/labflow?pgbouncer=true&amp;connection_limit=5&amp;pool_timeout=3&quot;
DIRECT_URL=&quot;postgresql://labflow_app:SECRET@db.internal:5432/labflow&quot;  <span class="tok-comment"># Used by prisma migrate only</span></code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — calling a payment gateway, email service, or LLM API <em>inside</em> a database transaction (<code>prisma.&#36;transaction</code> / <code>@Transactional</code>).</strong> Look back at Demo 3 Case 2: just 10 transactions pausing 150 ms for an external call pinned all 10/10 server connections and forced 30 innocent <code>&lt;1 ms</code> reads to wait <code>139.1 ms</code> (a <strong>156.9&times;</strong> p95 blow-up!). If that third-party API stalls for 10 seconds, your entire database pool freezes solid — whether or not you run PgBouncer! Always perform external HTTP calls <em>outside</em> transactions, persist state transitions cleanly (outbox / idempotency), and enforce <code>idle_in_transaction_session_timeout = &#39;10s&#39;</code> on PostgreSQL.</p></div>

<h3>5. What if…? The attacker&#39;s angle and real-world incidents</h3>

<p><strong>What if…</strong></p>
<ul>
  <li><strong>…autoscaling spins your API from 2 pods up to 10 pods during a traffic spike without recalculating <code>connection_limit</code>?</strong> If each pod holds <code>pool = 15</code> against <code>max_connections = 100</code>, pods 1&ndash;6 take 90 slots and pods 7&ndash;10 fail with <code>53300</code> on startup or first burst. Failing health checks cause Kubernetes/Docker to restart them endlessly, hammering Postgres with failed handshakes! (You will explore large-scale connection storms in depth in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-5-3-ket-noi">Operating Systems at Scale 5.3 — Connections at scale</a>.)</li>
  <li><strong>…you &quot;fix&quot; <code>53300</code> by cranking PostgreSQL&#39;s <code>max_connections</code> from 100 to 1,000 on a 6 GB VPS?</strong> Two disasters follow: first, Demo 1 already proved that 120 active backends cut RPS 21.2% and slowed DB execution 3.9&times; on 10 cores — 1,000 active processes thrash CPU into a standstill. Second, every active backend allocates private memory and <code>work_mem</code> slices, inviting Linux&#39;s OOM killer (<a href="/courses/deploy-vps/learn?lessonSlug=deploy-8-2-giet-ai">Deploy VPS 8.2 — Who the OOM killer picks</a>) to kill <code>postmaster</code> and crash the entire database!</li>
  <li><strong>…a bug leaks connections (missing <code>release()</code> on an error path, or an unclosed stream)?</strong> Your pool silently shrinks by 1 slot per error until <code>active == max</code> and the whole API freezes on <code>PoolTimeoutError</code>. Catch this before production with a soak test (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-1-loai-test">Lesson 2.1</a>) and HikariCP&#39;s <code>leak-detection-threshold</code>!</li>
</ul>

<p><strong>The attacker&#39;s angle (Connection Pool Exhaustion DoS):</strong></p>
<ul>
  <li><strong>Low-rate pool pinning:</strong> An attacker does not need gigabits of DDoS bandwidth to take down an API with a 10-connection pool. If they discover <em>one</em> endpoint that runs a 3-second unindexed report query — or holds an open transaction while waiting on a slow downstream call — sending just <strong>15 concurrent requests</strong> (far below Cloudflare&#39;s volumetric DDoS thresholds!) pins 100% of the pool and blocks every legitimate user&#39;s login and booking with <code>503</code> or <code>524</code> timeouts!</li>
  <li><strong>Concrete defenses you can apply today:</strong> (1) Set <code>statement_timeout</code> (e.g., <code>3s&ndash;5s</code>) and <code>idle_in_transaction_session_timeout</code> (e.g., <code>10s</code>) on the application database role so no single request can hold a slot indefinitely; (2) configure short fail-fast <code>pool_timeout</code> / <code>connection-timeout</code> (<code>2&ndash;5s</code>) returning HTTP <code>503</code> instead of queuing into Cloudflare&#39;s ~100&ndash;125 s <code>524</code> cutoff; (3) isolate heavy admin/report endpoints onto a separate small pool (or read replica) using the bulkhead pattern (<a href="/courses/system-design/learn?lessonSlug=sysd-1-4-slo-budget">System Design 1.4 — Design for failure</a>); (4) rate-limit expensive search/export endpoints.</li>
</ul>

<p><strong>Lessons from real public incidents:</strong></p>
<ul>
  <li><strong>AWS us-east-1 (07/12/2021):</strong> An automated scale-up activity for a service on the main network triggered unexpected behavior across a large fleet of internal clients, congesting networking devices between two networks. The architectural lesson maps directly onto Demo 2: <strong>scaling out a caller tier automatically without budgeting downstream capacity can turn a normal growth event into an outage</strong>. Never enable autoscaling on your API without checking <code>maxReplicas &times; pool_size</code> (or fronting Postgres with PgBouncer).</li>
  <li><strong>GitLab.com (31/01/2017):</strong> Heavy spam load drove PostgreSQL into severe overload and replication lag; in the heat of emergency triage, an engineer accidentally deleted the primary data directory and backups failed to restore cleanly, losing roughly six hours of data. Protecting database headroom — keeping pools bounded, timeouts sharp, and <code>superuser_reserved_connections</code> intact so operators can still log in calmly — is your first line of defense against cascading human-plus-system incidents.</li>
</ul>

<h3>6. How teams do this in production</h3>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Fix slow queries and N+1 BEFORE touching pool size</div><div class="lz-nsub">As <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-1-neu-da-hoc-pg">Lesson 8.1</a> and <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-3-n-cong-1">Lesson 8.3</a> proved, tuning a pool around slow SQL hides the real root cause. Always clear top <code>pg_stat_statements</code> offenders first.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Write down the fleet connection budget in the repo / ADR (Architecture Decision Record)</div><div class="lz-nsub">Document <code>max_connections</code>, <code>superuser_reserved_connections</code>, worker/cron/migration slots, and <code>maxReplicas &times; pool</code> (including <code>2&times;</code> rolling-deploy overlap). Re-verify whenever HPA limits or DB instance tiers change.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Sweep pool sizes on staging and send a before/after table</div><div class="lz-nsub">Start near HikariCP&#39;s heuristic, test <code>0.5&times;</code>, <code>1&times;</code>, <code>2&times;</code>, and <code>4&times;</code> on staging under realistic concurrency (with advance notice), recording RPS, <code>p95</code>, <code>p99</code>, pool wait time, and DB CPU (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-2-container">Lesson 10.2</a> covers container CPU limits!). Pick the smallest pool that hits your RPS/SLO knee.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Alert on pool wait, utilization %, and <code>idle in transaction</code></div><div class="lz-nsub">Track <code>hikaricp_connections_pending</code> / Prisma pool wait, total <code>pg_stat_activity</code> connections &gt; 75% of <code>max_connections</code>, PgBouncer <code>cl_waiting</code>, and any session stuck <code>idle in transaction</code> &gt; 5 seconds.</div></div></div>
</div>

<h3>7. What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] &quot;We expect 200 concurrent users on launch day. Why shouldn&#39;t we just set <code>connection_limit = 200</code> so nobody waits for a database connection?&quot;</strong>
    <ul>
      <li><em>Model answer:</em> Because each active PostgreSQL connection is an OS process competing for a small number of DB CPU cores and internal locks. Setting the pool to 200 moves waiting out of cheap application RAM into expensive OS context switching and lock contention inside Postgres. In our Demo 1 benchmark on a 10-core machine with 120 concurrent clients, <code>Pool = 24</code> achieved <strong>16,319.6 RPS</strong> and <strong><code>p95 = 9.4 ms</code></strong> (even with 3.6 ms average queue wait), whereas <code>Pool = 120</code> eliminated queue wait (<code>0.0 ms</code>) yet dropped throughput <strong>21.2%</strong> and slowed DB execution <strong>3.9&times;</strong> (<code>p95 = 20.1 ms</code>). Waiting briefly in the pool queue is faster than thrashing the database.</li>
      <li><em>Follow-up &quot;Why?&quot;:</em> &quot;So how do you pick the starting number before load testing?&quot; &rarr; Use HikariCP&#39;s starting heuristic <code>(DB_cores &times; 2) + effective_spindles</code> (roughly <code>8&ndash;10</code> on a 4-core SSD DB) as a hypothesis, then sweep nearby sizes under load to measure the actual knee.</li>
      <li><em>Common mistake:</em> Saying &quot;more connections = more parallelism&quot; or confusing concurrent HTTP users with concurrent active SQL queries.</li>
    </ul>
  </li>
  <li><strong>[Junior &middot; 1&ndash;2 years] &quot;The team scaled our Express + Prisma API from 2 containers to 6 containers and suddenly started seeing <code>sorry, too many clients already</code> during peak traffic — even though it worked fine right after deployment. Why, and how do you fix it?&quot;</strong>
    <ul>
      <li><em>Model answer:</em> Connection pools are <strong>per process</strong> and grow lazily under load. Right after deploy during quiet traffic, 6 containers might only open 2&ndash;3 connections each (15 total), looking completely healthy. The moment traffic spikes, all 6 pools expand simultaneously toward <code>connection_limit</code> (e.g. <code>6 &times; 15 = 90</code>, plus workers, cron, and rolling-deploy overlap), blowing past <code>max_connections - superuser_reserved_connections</code> and causing skewed starvation plus <code>53300</code> errors (just like Demo 2 Scenario A). Fix: audit every consumer via <code>pg_stat_activity GROUP BY application_name</code>, enforce <code>(N_max &times; pool) + workers + headroom &lt;= usable_slots</code> by explicitly shrinking <code>connection_limit</code> per container, or introduce PgBouncer if the fleet is too large to fit.</li>
      <li><em>Follow-up &quot;Why?&quot;:</em> &quot;Why does a rolling deploy make this worse?&quot; &rarr; During a rolling swap, old and new containers overlap briefly — temporarily doubling total connection demand unless headroom is budgeted.</li>
      <li><em>Common mistake:</em> Suggesting &quot;just raise <code>max_connections</code> to 500&quot; without checking RAM/CPU or OOM risk.</li>
    </ul>
  </li>
  <li><strong>[Mid-level] &quot;Compare Prisma&#39;s <code>connection_limit</code> / <code>pool_timeout</code> with HikariCP&#39;s <code>maximumPoolSize</code> / <code>connectionTimeout</code>. If we upgrade Spring Boot to Java 21 Virtual Threads, should we raise HikariCP&#39;s pool size to 500?&quot;</strong>
    <ul>
      <li><em>Model answer:</em> <code>connection_limit</code> and <code>maximumPoolSize</code> both cap open DB connections per process, while <code>pool_timeout</code> (default 10 s) and <code>connectionTimeout</code> (default 30 s — usually too long!) bound queue wait before failing fast. Note that Prisma&#39;s default limit scales with host CPU count (dangerous inside Docker if unset), whereas HikariCP defaults to 10 and recommends fixed-size <code>minimumIdle == maximumPoolSize</code>. And <strong>no — never raise HikariCP to 500 for Java 21 Virtual Threads!</strong> Virtual threads make <em>waiting</em> in the JVM cheap, but PostgreSQL still has the same physical CPU cores; keeping HikariCP small (<code>10&ndash;20</code>) protects the database while thousands of virtual threads park cleanly in queue.</li>
      <li><em>Follow-up &quot;Why?&quot;:</em> &quot;Why lower HikariCP&#39;s <code>connectionTimeout</code> from 30 s to 3&ndash;5 s?&quot; &rarr; Fail-fast backpressure: during a DB slowdown, returning HTTP <code>503</code> quickly sheds excess load and protects surviving requests instead of letting queues grow until upstream gateways time out.</li>
      <li><em>Common mistake:</em> Thinking Virtual Threads remove database concurrency limits or leaving HikariCP&#39;s 30 s timeout untouched.</li>
    </ul>
  </li>
  <li><strong>[Senior / SRE &middot; 3+ years] &quot;When is PgBouncer worth adding, and if you already run PgBouncer in <code>transaction</code> mode yet <code>p95</code> spikes to 500 ms with rising <code>cl_waiting</code>, what do you check first?&quot;</strong>
    <ul>
      <li><em>Model answer:</em> Add PgBouncer when many app processes, autoscaled pods, or serverless functions hold mostly-idle connections whose sum exceeds ~70% of <code>max_connections</code> even after trimming app pools — so PgBouncer multiplexes hundreds of lightweight client sessions onto a small, CPU-sized server pool (<code>default_pool_size</code>). If <code>cl_waiting</code> spikes behind PgBouncer, PgBouncer itself is rarely the villain — it is simply queuing because its server backends are pinned. I check three things immediately in <code>pg_stat_activity</code> and <code>pg_stat_statements</code>: (1) sessions stuck <code>idle in transaction</code> (external HTTP calls inside <code>BEGIN..COMMIT</code> — Demo 3 Case 2 showed 10 slow tx inflating fast reads 156.9&times;!); (2) slow/unindexed queries saturating DB CPU (Demo 3 Case 3); (3) row/table lock contention blocking transactions (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-5-phan-trang-khoa">Lesson 8.5</a>).</li>
      <li><em>Follow-up &quot;Why?&quot;:</em> &quot;Why must <code>prisma migrate</code> bypass PgBouncer via <code>DIRECT_URL</code>?&quot; &rarr; Migrations use session-scoped advisory locks and DDL patterns that break under transaction-mode pooling.</li>
      <li><em>Common mistake:</em> Treating PgBouncer as a magic speed booster for slow SQL or setting <code>default_pool_size</code> equal to <code>max_client_conn</code> (which defeats multiplexing!).</li>
    </ul>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li><strong>Run all three demos locally against real PostgreSQL 14</strong> on <code>127.0.0.1</code> (requires <code>cong-cu/pg-tam.mjs</code> from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Lesson 0.3</a>):<br>
  <code>node chay/perf-8-4-pool/01-do-co-pool-tu-1-toi-150.mjs</code><br>
  <code>node chay/perf-8-4-pool/02-nhieu-instance-tran-max-connections.mjs</code><br>
  <code>node chay/perf-8-4-pool/03-khi-nao-can-pgbouncer.mjs</code></li>
  <li><strong>Pinpoint the exact knee on YOUR machine (Demo 1):</strong> Check your machine&#39;s CPU core count printed at the top of Demo 1. Temporarily edit <code>const POOL_SIZES = [2, 6, 12, 24, 60, 120];</code> inside <code>chay/perf-8-4-pool/01-do-co-pool-tu-1-toi-150.mjs</code> to inspect finer steps around your own <code>cores</code> and <code>cores &times; 2</code> (for example <code>[4, 8, 12, 16, 20, 24, 32]</code>), re-run, and note the exact pool size that gives the best combination of peak RPS and lowest <code>p95</code>. Restore the original array afterward.</li>
  <li><strong>Re-budget for 6 API instances (Demo 2):</strong> Suppose LabFlow scales from 4 to <strong>6 API instances</strong> alongside <code>1 worker (pool=4)</code> and needs <code>5</code> spare slots for migrations/cron under <code>usable = 37</code>. Compute the safe maximum pool per API instance (<code>floor((37 &minus; 4 &minus; 5) / 6) = 4</code>), temporarily adjust Scenario B&#39;s loop in <code>chay/perf-8-4-pool/02-nhieu-instance-tran-max-connections.mjs</code> to 6 instances &times; <code>max: 4</code>, run it, and verify <code>err53300=0</code> and total <code>pg_stat_activity = 28/37</code>. Restore the file when done.</li>
  <li><strong>Log Lesson 8.4 in <code>perf-log.md</code>:</strong> Append a section to <code>perf-log.md</code> (started in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-4-lab">Lab 0</a>) recording your machine&#39;s optimal <code>Pool</code> size (RPS, <code>p95</code>, <code>avg wait</code> vs <code>avg DB exec</code>), the degradation at <code>Pool = 120</code>, and the explicit connection budget table for LabFlow (or your own project) including rolling-deploy headroom.</li>
</ol>
<p><strong>Done when:</strong> All three scripts exit with code <code>0</code> (leaving no stray PostgreSQL processes), you have empirically measured your own machine&#39;s optimal pool knee in Demo 1, verified a 6-instance zero-<code>53300</code> budget in Demo 2, and recorded both measurements and your fleet budget in <code>perf-log.md</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Connection Pool Sizing</span><span class="v">Choosing the bounded number of open DB connections per process by measuring throughput and tail latency across pool sizes rather than guessing.</span></div>
  <div class="kv"><span class="k">HikariCP Sizing Heuristic</span><span class="v">Starting formula <code>(core_count &times; 2) + effective_spindle_count</code> emphasizing that optimal pools are small and tied to DB hardware, not client count.</span></div>
  <div class="kv"><span class="k">Pool Queue Wait vs DB Exec</span><span class="v">Splitting request latency into cheap RAM waiting before acquiring a slot versus actual execution time inside PostgreSQL; oversizing shrinks wait to 0 while inflating DB exec.</span></div>
  <div class="kv"><span class="k"><code>connection_limit</code> / <code>maximumPoolSize</code></span><span class="v">The per-process ceiling of open DB connections in Prisma and HikariCP; always multiply by peak instances (including rolling deploys) against <code>max_connections</code>.</span></div>
  <div class="kv"><span class="k"><code>pool_timeout</code> / <code>connectionTimeout</code></span><span class="v">Maximum time a request waits for a free pool slot before failing fast (typically returning HTTP <code>503</code>) to prevent unbounded queue pileups.</span></div>
  <div class="kv"><span class="k">Transaction Multiplexing (PgBouncer)</span><span class="v">Sharing a small pool of real PostgreSQL backend connections across hundreds of lightweight client sessions by assigning a backend only for the duration of each transaction.</span></div>
  <div class="kv"><span class="k"><code>idle in transaction</code></span><span class="v">A session holding an open <code>BEGIN</code> block while waiting on application logic or external HTTP calls — pinning a backend connection and starving other requests even behind PgBouncer.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>A bigger connection pool often makes your system slower:</strong> in Demo 1 on 10 cores with 120 concurrent clients, <code>Pool = 24</code> hit peak throughput (<strong><code>16,319.6 RPS</code></strong>) and lowest tail latency (<strong><code>p95 = 9.4 ms</code></strong>) with <code>3.6 ms</code> queue wait, whereas <code>Pool = 120</code> dropped RPS <strong>21.2%</strong> and inflated DB execution <strong>3.9&times;</strong> despite <code>0.0 ms</code> queue wait.</li>
  <li>Treat HikariCP&#39;s <code>(cores &times; 2) + effective_spindles</code> formula as a <strong>starting point only</strong> — always sweep nearby pool sizes under realistic load on your real schema and hardware.</li>
  <li>Explicitly set <code>connection_limit</code> + <code>pool_timeout</code> in <strong>Prisma</strong> (never trust host-CPU defaults inside Docker) and <code>maximum-pool-size</code> + fail-fast <code>connection-timeout</code> (<code>2&ndash;5 s</code>, not <code>30 s</code>) + <code>open-in-view: false</code> in <strong>HikariCP / Spring Boot</strong> — even with Java 21 Virtual Threads.</li>
  <li>Lazy pools hide over-budget math during quiet traffic and explode with skewed starvation + <code>PG 53300</code> on spikes (Demo 2); always enforce <code>(N_peak &times; pool) + workers + headroom &lt;= max_connections &minus; superuser_reserved</code> and tag every app with <code>application_name</code>.</li>
  <li>Add <strong>PgBouncer</strong> (<code>pool_mode = transaction</code>) only when many processes/pods/serverless functions cannot fit under <code>max_connections</code> even after trimming per-app pools — remember Demo 3 proved PgBouncer rescues 60 scattered clients on 10 PG backends (<code>0.89 ms</code> p95), yet <strong>cannot</strong> fix <code>idle in transaction</code> external calls (<code>156.9&times;</code> worse p95) or unindexed queries saturating DB CPU (<code>44.2&times;</code> worse p95).</li>
  <li>Next in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-5-phan-trang-khoa">Lesson 8.5 — Pagination, locks and write contention</a>, you will measure deep <code>OFFSET</code> versus keyset pagination and hot-row lock contention under load.</li>
</ul>

<a class="link-card" href="https://github.com/brettwooldridge/HikariCP/wiki/About-Pool-Sizing" target="_blank" rel="noopener">
  <span class="lc-ico">🧵</span>
  <span class="lc-body"><span class="lc-title">HikariCP Wiki — About Pool Sizing</span><span class="lc-sub">The classic explanation of why smaller connection pools beat oversized pools, context-switching math, and the starting sizing formula.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Official Documentation</span><span class="lc-sub">Reference for max_connections, superuser_reserved_connections, pg_stat_activity, statement_timeout, and idle_in_transaction_session_timeout.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/pgbench.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Documentation — pgbench</span><span class="lc-sub">Official guide to sweeping client concurrency (-c) and threads (-j) to locate the empirical throughput knee on your own PostgreSQL host.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/message/12721/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">AWS Post-Event Summary — us-east-1 (07/12/2021)</span><span class="lc-sub">Real incident showing how an automated scale-up event triggered unexpected client load that congested downstream capacity.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">GitLab Postmortem — Database Outage of January 31, 2017</span><span class="lc-sub">Real production database overload incident illustrating why protecting DB headroom and clean operational access matters under pressure.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 8 &middot; Bài 8.4 &middot; Cơ sở dữ liệu dưới tải</span>
<h2>Connection pool lớn hơn không làm cơ sở dữ liệu nhanh hơn — hãy đo điểm gãy, chia ngân sách từng instance và biết khi nào PgBouncer thật sự cần</h2>
<p class="lead">Ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-1-neu-da-hoc-pg">Bài 8.1</a>, bạn đã chứng minh việc nâng pool từ 4 lên 64 không cứu được một truy vấn thiếu index; ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-3-n-cong-1">Bài 8.3</a>, bạn đã dọn sạch bão truy vấn N+1. Khi các câu SQL đã nhanh và có index tử tế, nút thắt tiếp theo dưới tải thật chính là <strong>chọn cỡ bể kết nối (connection pool sizing)</strong>. Trong bài này, bạn sẽ đo quét cỡ pool từ <code>2</code> tới <code>120</code> trên PostgreSQL 14 thật — tận mắt thấy <code>Pool=24</code> đạt đỉnh <strong><code>16.319,6 RPS</code></strong> và <strong><code>p95=9,4 ms</code></strong> trong khi <code>Pool=120</code> làm thông lượng tụt <strong>21,2%</strong> và thời gian chạy trong DB chậm đi <strong>3,9 lần</strong> dù thời gian chờ pool bằng <code>0,0 ms</code> (Demo 1) — đặt <strong>Prisma</strong> (<code>connection_limit</code>, <code>pool_timeout</code>) cạnh <strong>HikariCP</strong> (<code>maximumPoolSize</code>, <code>connectionTimeout</code>), tái hiện lỗi <code>53300</code> do nhiều instance &times; pool vượt <code>max_connections</code> vốn bị ẩn dưới tải vắng rồi xử lý bằng ngân sách + timeout fail-fast (Demo 2), và đo đúng ranh giới khi nào <strong>PgBouncer</strong> ghép kênh giao dịch cứu được hệ thống so với khi <code>idle in transaction</code> và CPU DB bão hoà đánh bại nó (Demo 3).</p>

<h3>1. Công thức gợi ý của HikariCP — và vì sao pool lớn hơn lại chậm hơn (Demo 1)</h3>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-1-gia-ket-noi">PostgreSQL 14.1 — Một kết nối tốn những gì</a> và <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-2-pool-pgbouncer">PostgreSQL 14.2 — Pool: trong app, và đứng trước app</a> (và áp dụng ở <a href="/courses/nodejs/learn?lessonSlug=nodejs-7-1-ket-noi-va-pool">Node.js 7.1 — Vì sao cần cơ sở dữ liệu, và một kết nối thật sự tốn gì</a>): mỗi kết nối PostgreSQL là một tiến trình hệ điều hành riêng tốn RAM nên phải dùng lại qua pool, <code>max_connections</code> chặn trần tổng kết nối, và tăng bừa <code>max_connections</code> dễ bị OOM killer giết. Ở bài này ta <strong>không</strong> giảng lại các ý nền đó — ta <strong>đo nguyên đường cong cỡ pool dưới tải đồng thời</strong>, tách riêng thời gian chờ ở hàng đợi RAM với thời gian chạy thật bên trong PostgreSQL để tự thấy vì sao pool nhỏ lại thắng.</p></div>

<p><strong>Nhắc nhanh trong 30 giây nếu bạn mới tới phần này:</strong> Mỗi kết nối đang chạy truy vấn trên PostgreSQL là một tiến trình hệ điều hành (OS process) cùng tranh nhau số nhân CPU vật lý ít ỏi của máy chủ CSDL, bộ đệm RAM và các khoá nội bộ (lock trên bảng tiến trình và bộ đệm trang). <strong>Bể kết nối (connection pool)</strong> giữ một số lượng nhỏ kết nối mở sẵn trong ứng dụng và cho các request đến thừa xếp hàng gọn gàng trong bộ nhớ RAM siêu nhẹ, thay vì thả tất cả xông thẳng vào PostgreSQL cùng lúc.</p>

<p>Hãy hình dung lại <strong>quán phở giờ trưa</strong> có đúng 4 bếp đun (tương ứng 4 nhân CPU của CSDL) và 120 vị khách kéo tới lúc 12 giờ. Bản năng mách ta: <em>&quot;Thuê luôn 120 phục vụ để không vị khách nào phải chờ ở cửa!&quot;</em> Điều gì xảy ra thật? Cả 120 người ùa vào gian bếp chật hẹp cùng lúc, chen lấn quanh 4 cái bếp, liên tục dừng tay nhường nhau (<strong>context switch — chuyển ngữ cảnh CPU</strong>) và giành nhau từng cái muôi (<strong>lock contention — tranh chấp khoá</strong>). Kết quả: mỗi bát phở giờ mất thời gian nấu gấp 4 lần, tổng số bát ra mỗi phút còn <em>giảm đi</em>! Ngược lại, nếu chỉ cho 10 phục vụ luân phiên vào bếp (cỡ pool) còn khách xếp hàng ngay ngắn ngoài cửa chờ 3,6 ms, gian bếp thông thoáng chạy hết công suất, số bát mỗi phút đạt đỉnh và ngay cả vị khách xui thứ 95 (<code>p95</code>) cũng có phở ăn nhanh hơn.</p>

<p>Chính trực giác đó là nền tảng cho công thức gợi ý nổi tiếng trên <strong>HikariCP wiki (&quot;About Pool Sizing&quot;)</strong>, vốn được viết cho PostgreSQL thời ổ cứng quay (HDD):</p>

<pre><code class="language-text">connections = (core_count * 2) + effective_spindle_count</code></pre>

<ul>
  <li><strong>Đọc công thức sao cho đúng:</strong> Trên máy chủ CSDL 4 nhân dùng 1 ổ SSD (<code>effective_spindle_count</code> — số đầu đĩa quay hiệu dụng &approx; <code>0&ndash;1</code> vì SSD không có tay đọc cơ học), công thức gợi ý chỉ khoảng <strong><code>8&ndash;10</code> kết nối hoạt động trên TOÀN BỘ cơ sở dữ liệu</strong> — KHÔNG phải 100, và càng không phải 100 cho mỗi container app!</li>
  <li><strong>Vì sao chỉ là <em>điểm khởi đầu</em> chứ không phải chân lý cứng:</strong> Truy vấn nặng CPU đọc dữ liệu đã nằm sẵn trong RAM thường đạt đỉnh quanh <code>1&times;&ndash;2&times; số nhân</code>; ngược lại, truy vấn hay phải chờ đĩa thật hoặc chờ mạng RTT có thể đạt đỉnh nhỉnh hơn chút vì các kết nối luân phiên nghỉ chờ I/O; còn tải ghi nặng tranh khoá một dòng nóng có khi đạt đỉnh <em>thấp hơn cả số nhân CPU</em>. Cách duy nhất biết điểm tối ưu thật cho mã và phần cứng của bạn là <strong>đo quét nhiều cỡ pool dưới tải thật rồi đọc đường cong</strong>.</li>
</ul>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Vùng 1 &middot; Quá nhỏ</span><span class="lz-t">Nhân CPU DB rảnh rỗi</span><span class="lz-d"><code>pool_wait</code> (chờ suất pool) chiếm trọn độ trễ; <code>db_exec</code> rất nhỏ nhưng RPS bị bóp thấp vì request xếp hàng dài ngoài một CSDL còn thừa sức.</span></div>
<div class="lz-step"><span class="lz-k">Vùng 2 &middot; Điểm ngọt (Đầu gối)</span><span class="lz-t">Đỉnh RPS &amp; p95/p99 thấp nhất</span><span class="lz-d">Các nhân CPU của DB chạy mượt ở hiệu suất cao nhất. Request chờ vài ms trong RAM app siêu rẻ rồi chạy vèo qua PostgreSQL.</span></div>
<div class="lz-step"><span class="lz-k">Vùng 3 &middot; Quá lớn</span><span class="lz-t">Hỗn loạn chuyển ngữ cảnh</span><span class="lz-d"><code>pool_wait</code> tụt về 0 ms, nhưng đổi tiến trình CPU, trượt cache L1/L2 và tranh khoá nội bộ kéo <code>db_exec</code> dài gấp 3&ndash;5 lần, làm tụt RPS và nhân đôi p95!</span></div>
</div>

<p>Ta hãy đo thật cả ba vùng trên <strong>PostgreSQL 14</strong>! Demo 1 tạo 120.000 dòng lịch đặt phòng LabFlow đã gắn đầy đủ composite index <code>(room_id, slot_day)</code> (không hề có lỗi thiếu index), giữ cố định áp lực đầu vào ở <code>120</code> client HTTP đồng thời (mô hình đóng — closed model, 1,6 giây mỗi bậc), rồi quét <strong>duy nhất</strong> cỡ connection pool qua <code>2 &rarr; 6 &rarr; 12 &rarr; 24 &rarr; 60 &rarr; 120</code>, đo tách bạch <code>avg wait</code> (thời gian chờ trong hàng đợi RAM của Node) và <code>avg DB exec</code> (thời gian chạy thật trong PostgreSQL). <em>Lưu ý: cả ba demo trong bài đều cần tệp <code>cong-cu/pg-tam.mjs</code> đã dựng ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Bài 0.3 — Dựng lab</a> (kèm tệp <code>chay/perf-8-4-pool/pg-wire.mjs</code> trong cùng thư mục demo).</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-8-4-pool/01-do-co-pool-tu-1-toi-150.mjs (trích đoạn vòng quét cỡ pool)</span>
<span class="tok-comment">// Cần cong-cu/pg-tam.mjs dựng ở Bài 0.3 (perf-0-3-cai-lab) và ./pg-wire.mjs</span>
const POOL_SIZES = [2, 6, 12, 24, 60, 120];
for (const size of POOL_SIZES) {
  activePool = new PgPool(PG_PORT, { max: size, appName: &#96;labflow-p&#36;{size}&#96;, poolTimeoutMs: 5000 });
  await activePool.prewarm(size);
  await runClosedLoad(HTTP_PORT, Math.min(20, CONCURRENCY), 150); <span class="tok-comment">// làm ấm cache ngắn</span>
  activePool.resetStats();

  const r = await runClosedLoad(HTTP_PORT, CONCURRENCY, DURATION_MS);
  const avgWait = activePool.totalPoolWaitMs / activePool.totalQueries;
  const avgDb = activePool.totalDbExecMs / activePool.totalQueries;
  <span class="tok-comment">// in RPS, p50, p95, p99, avgWait, avgDb, peakQueue và số kết nối thật trong pg_stat_activity</span>
  activePool.close();
}</code></pre>

<p>Chạy Demo 1 trên máy bạn (mất khoảng 12 giây):</p>
<pre><code class="language-bash">node chay/perf-8-4-pool/01-do-co-pool-tu-1-toi-150.mjs</code></pre>

<p>Kết quả đo thật trên máy soạn (macOS arm64, 10 nhân CPU, Node v26.8.1, PostgreSQL 14.19, một lần chạy — máy bạn sẽ khác):</p>

<div class="out">=== DEMO 1: DO QUET CO CONNECTION POOL (2 -&gt; 120) TREN POSTGRESQL 14 THAT ===
Env: darwin arm64 | Node v26.8.1 | CPU cores=10
PostgreSQL: 14.19 (Homebrew) | max_connections=200 | Workload: 120 concurrent clients (closed model), 1600ms/step
HikariCP starting heuristic on 10 cores (SSD): (cores * 2) + 1 = 21 (start low, then measure!)

Pool |   HTTP RPS |   p50 ms |   p95 ms |   p99 ms | avg wait | avg DB exec | peak Q | PG conns
-----+------------+----------+----------+----------+----------+-------------+--------+---------
   2 |     4010.3 |     27.0 |     43.1 |     46.4 |   28.8ms |       0.5ms |    118 |        2
   6 |     5592.0 |     17.3 |     43.4 |    142.5 |   20.0ms |       1.1ms |    114 |        6
  12 |    12379.2 |      9.0 |     15.6 |     21.6 |    8.2ms |       1.0ms |    108 |       12
  24 |    16319.6 |      7.0 |      9.4 |     13.0 |    3.6ms |       1.5ms |     96 |       24
  60 |    12611.1 |      8.5 |     18.6 |     25.4 |    1.9ms |       4.3ms |     60 |       60
 120 |    12860.5 |      7.6 |     20.1 |     30.5 |    0.0ms |       5.8ms |      0 |      120

=&gt; Dinh thong luong (best measured): Pool=24 -&gt; 16319.6 RPS, p95=9.4ms (avg wait=3.6ms, avg DB=1.5ms)
=&gt; Pool qua lon (Pool=120): RPS=12860.5 (21.2% thap hon dinh), p95=20.1ms (2.14x te hon), avg DB exec=5.8ms (3.9x cham hon!)</div>

<p>Hãy đặt dòng <code>Pool = 24</code> và dòng <code>Pool = 120</code> cạnh nhau — chỉ một bảng này đủ đảo ngược trực giác sai lầm phổ biến nhất về connection pool:</p>

<table>
<thead>
<tr><th>Chỉ số (120 client đồng thời)</th><th>Pool = 2 (Quá nhỏ)</th><th>Pool = 24 (Đỉnh đo thật)</th><th>Pool = 120 (Phình gấp 5 lần)</th><th>Chuyện gì đã xảy ra</th></tr>
</thead>
<tbody>
<tr><td><strong>HTTP RPS (thông lượng)</strong></td><td>4.010,3</td><td><strong>16.319,6</strong></td><td>12.860,5 (<strong>&minus;21,2%</strong>)</td><td>Mở thêm 96 kết nối lại làm <em>bốc hơi</em> hơn một phần năm thông lượng</td></tr>
<tr><td><strong>p50 / p95 / p99</strong></td><td>27,0 / 43,1 / 46,4 ms</td><td><strong>7,0 / 9,4 / 13,0 ms</strong></td><td>7,6 / <strong>20,1</strong> / <strong>30,5 ms</strong></td><td><code>p95</code> tệ hơn <strong>2,14 lần</strong> và <code>p99</code> tệ hơn <strong>2,35 lần</strong></td></tr>
<tr><td><strong>avg pool wait (chờ ở RAM)</strong></td><td>28,8 ms (<code>peak Q=118</code>)</td><td><strong>3,6 ms</strong> (<code>peak Q=96</code>)</td><td>0,0 ms (<code>peak Q=0</code>)</td><td>Chờ pool bằng 0 ms chỉ là <em>ảo giác</em> khi thời gian trong DB phình lên</td></tr>
<tr><td><strong>avg DB exec (chạy trong PG)</strong></td><td>0,5 ms</td><td><strong>1,5 ms</strong></td><td><strong>5,8 ms (chậm 3,9 lần)</strong></td><td>120 tiến trình tranh 10 nhân CPU làm trượt cache &amp; nghẽn khoá</td></tr>
<tr><td><strong>Tiến trình backend PG mở</strong></td><td>2</td><td><strong>24</strong></td><td><strong>120 (gấp 5 lần RAM)</strong></td><td>Cùng một máy, rủi ro RAM tăng 5 lần mà lại chạy chậm hơn</td></tr>
</tbody>
</table>

<p>Nhìn hai chi tiết cực đắt giá: thứ nhất, công thức gợi ý HikariCP trên máy 10 nhân này cho <code>(10 &times; 2) + 1 = 21</code>, và đỉnh đo thật rơi sát ngay cạnh ở <strong><code>Pool = 24</code></strong> (trên một VPS 2 hay 4 nhân, đỉnh đo thật sẽ nhỏ hơn nhiều — chỉ khoảng <code>5&ndash;10</code>!). Thứ hai, ở <code>Pool = 24</code>, có tới <strong>96 request</strong> xếp hàng ngoan ngoãn trong RAM Node chờ trung bình <code>3,6 ms</code> — vậy mà tổng thời gian <code>p95</code> vẫn <strong>nhanh gấp 2,14 lần</strong> so với khi <code>Pool = 120</code> cấp kết nối ngay lập tức (<code>0,0 ms</code> chờ)!</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — tăng cỡ pool tới khi <code>pool_wait = 0 ms</code> (hoặc đặt bằng <code>server.tomcat.threads.max = 200</code>).</strong> Nhìn thấy biểu đồ thời gian chờ pool lớn hơn 0, phản xạ tự nhiên của nhiều lập trình viên là tăng <code>connection_limit</code> hay <code>maximumPoolSize</code> cho tới khi hàng đợi biến mất. Demo 1 vừa chứng minh đuổi theo <code>pool_wait = 0</code> là đuổi sai mục tiêu: ở <code>Pool = 120</code>, <code>avg wait</code> đúng bằng <code>0,0 ms</code>, nhưng <code>avg DB exec</code> vọt lên gấp <strong>3,9 lần</strong>, <code>p95</code> hơn gấp đôi và thông lượng tụt <strong>21,2%</strong>. Đúng như <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-3-bao-hoa">Bài 1.3 — Bão hoà</a> đã dạy: hãy để việc xếp hàng diễn ra trong <em>bộ nhớ RAM giá rẻ của ứng dụng</em> (trước pool), đừng bao giờ đẩy sự chen lấn đó vào bên trong các tiến trình hệ điều hành của PostgreSQL!</p></div>

<h3>2. Prisma <code>connection_limit</code> và HikariCP <code>maximumPoolSize</code>: chỉnh đúng các nút vặn thực chiến</h3>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/prisma-orm/learn?lessonSlug=pr-9-4-connection-pool">Prisma 9.4 — Connection pool, tính bằng số học</a> và <a href="/courses/spring-boot/learn?lessonSlug=sb-16-1-hikari-pool">Spring Boot 16.1 — Kích thước pool kết nối với HikariCP</a> (cùng <a href="/courses/api-design/learn?lessonSlug=api-12-2-xay-dung">API Design 12.3 — Pool, transaction và luật do CSDL giữ</a>): cú pháp truyền tham số pool vào chuỗi kết nối Prisma và cấu hình HikariCP cơ bản trong Spring Boot. Ở đây ta đặt <strong>hai hệ sinh thái cạnh nhau dưới góc nhìn chịu tải</strong>, tập trung vào các giá trị mặc định dễ gây tai nạn trong Docker, căn chỉnh timeout và tương tác với Java 21 virtual threads.</p></div>

<p>Dù bạn viết Node.js + Prisma (như <code>cuongthai.com</code> và các môn học ở trường) hay Java + Spring Boot + HikariCP (như nhánh Java của LabFlow và hệ thống doanh nghiệp ở một công ty outsourcing), mọi connection pool đều có đúng bốn nút vặn sống còn — chỉ khác tên tham số:</p>

<table>
<thead>
<tr><th>Vai trò vận hành</th><th>Prisma (tham số trên URL PostgreSQL)</th><th>HikariCP (Spring Boot <code>application.yml</code>)</th><th>Tác động khi chịu tải</th></tr>
</thead>
<tbody>
<tr>
  <td><strong>Trần số kết nối mỗi tiến trình</strong></td>
  <td><code>connection_limit</code><br><em>Mặc định:</em> <code>num_physical_cpus &times; 2 + 1</code></td>
  <td><code>maximum-pool-size</code><br><em>Mặc định:</em> <code>10</code></td>
  <td>Số kết nối PG tối đa <em>riêng một tiến trình app</em> được phép mở. Bắt buộc phải nằm trong ngân sách đa instance (Mục 3)!</td>
</tr>
<tr>
  <td><strong>Thời gian chờ suất pool tối đa</strong></td>
  <td><code>pool_timeout</code> (giây)<br><em>Mặc định:</em> <code>10</code> (giây)</td>
  <td><code>connection-timeout</code> (ms)<br><em>Mặc định:</em> <code>30000</code> (30 giây!)</td>
  <td>Request được xếp hàng chờ tối đa bao lâu trước khi ném lỗi timeout. Cần đặt ngắn hơn nhiều so với timeout của proxy/Cloudflare (vd <code>2&ndash;5 s</code>) để quá tải trả <code>503</code> nhanh (fail-fast)!</td>
</tr>
<tr>
  <td><strong>Kết nối giữ ấm tối thiểu</strong></td>
  <td>Tự quản nội bộ (mở lười — lazy — khi có tải tới trần <code>connection_limit</code>)</td>
  <td><code>minimum-idle</code><br><em>Mặc định:</em> bằng <code>maximum-pool-size</code> (cỡ cố định)</td>
  <td>HikariCP khuyên giữ pool cỡ cố định (<code>minimum-idle == maximum-pool-size</code>) cho server chạy liên tục để tránh bão mở kết nối lúc tải vọt. Pool mở lười dễ gây &quot;xanh giả&quot; lúc vắng rồi sập lúc đông (Demo 2!).</td>
</tr>
<tr>
  <td><strong>Chống rò rỉ &amp; vòng đời kết nối</strong></td>
  <td>Đặt <code>statement_timeout</code> &amp; <code>idle_in_transaction_session_timeout</code> phía PostgreSQL</td>
  <td><code>max-lifetime</code> (mặc định <code>1800000</code> ms = 30 phút), <code>leak-detection-threshold</code> (vd <code>5000</code> ms)</td>
  <td><code>leak-detection-threshold</code> in ngay stack trace mỗi khi đoạn code nào giữ kết nối quá X ms — cực hữu ích để tóm transaction quên đóng hoặc lỗi <code>open-in-view</code>.</td>
</tr>
</tbody>
</table>

<p>Dưới đây là cấu hình chuẩn production cho cả hai ngăn xếp (đoạn cấu hình minh hoạ — không chạy trực tiếp trong bài vì không cài gói <code>@prisma/client</code> và thư viện Spring Boot ở thư mục lab; hành vi trần pool và <code>pool_timeout</code> tương đương đã đo thật trên PostgreSQL 14 ở Demo 1 và Demo 2):</p>

<pre><code class="language-bash"><span class="tok-comment"># Minh hoạ Prisma DATABASE_URL (Node.js / Express — không chạy trực tiếp ở đây; hành vi đo ở Demo 1 &amp; 2)</span>
<span class="tok-comment"># Luôn khai báo tường minh connection_limit, pool_timeout và application_name!</span>
DATABASE_URL=&quot;postgresql://labflow_app:SECRET@db.internal:5432/labflow?schema=public&amp;connection_limit=6&amp;pool_timeout=3&amp;connect_timeout=5&amp;application_name=labflow-api&quot;</code></pre>

<p><strong>Lưu ý khi dùng Prisma driver adapter (như <code>@prisma/adapter-pg</code> ở Prisma 7):</strong> Các tham số <code>connection_limit</code> và <code>pool_timeout</code> trên <code>DATABASE_URL</code> chỉ có tác dụng với pool mặc định trong engine của Prisma. Nếu dự án gắn <code>@prisma/adapter-pg</code> chạy trên <code>node-postgres</code> (<code>pg.Pool</code>), Prisma sẽ bỏ qua các tham số URL này — bạn phải truyền trực tiếp <code>max</code> (mặc định <code>10</code>) và <code>connectionTimeoutMillis</code> (mặc định <code>0</code>, tức chờ vô hạn!) vào <code>new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 6, connectionTimeoutMillis: 3000 })</code> rồi đưa pool đó vào <code>new PrismaPg(pool)</code>.</p>

<pre><code class="language-yaml"><span class="tok-comment"># Minh hoạ Spring Boot 3 application.yml (HikariCP — không chạy trực tiếp ở đây; hành vi đo ở Demo 1 &amp; 2)</span>
spring:
  jpa:
    open-in-view: false                   <span class="tok-comment"># Bắt buộc (Bài 7.5): không ghim kết nối DB khi đang tuần tự hoá JSON!</span>
  datasource:
    url: jdbc:postgresql://db.internal:5432/labflow?ApplicationName=labflow-api
    hikari:
      pool-name: labflow-hikari
      maximum-pool-size: 6                <span class="tok-comment"># Chọn theo phép đo VÀ ngân sách nhiều instance</span>
      minimum-idle: 6                     <span class="tok-comment"># Giữ cỡ cố định ổn định (khuyến nghị của HikariCP)</span>
      connection-timeout: 3000            <span class="tok-comment"># 3 giây fail-fast (ghi đè mặc định 30 giây quá dài!)</span>
      max-lifetime: 1500000               <span class="tok-comment"># 25 phút — ngắn hơn ngưỡng cắt kết nối rảnh của proxy/NAT</span>
      leak-detection-threshold: 5000      <span class="tok-comment"># Báo stack trace nếu code nào giữ kết nối lâu hơn 5 giây</span></code></pre>

<p><strong>Còn Java 21 Virtual Threads (luồng ảo) thì sao?</strong> Nhớ lại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-7-4-thread-pool">Bài 7.4 — Thread pool, giới hạn Tomcat và virtual thread</a>: bật <code>spring.threads.virtual.enabled=true</code> giúp Tomcat gánh hàng nghìn request đang chờ với chi phí RAM rất nhỏ — nhưng nó <strong>KHÔNG tạo thêm một nhân CPU nào cho PostgreSQL!</strong> Hãy giữ <code>maximum-pool-size</code> của HikariCP nhỏ y như cũ (<code>6&ndash;20</code>); hàng nghìn luồng ảo sẽ tự động tạm dừng siêu nhẹ để xếp hàng chờ suất kết nối CSDL.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — quên đặt <code>connection_limit</code> của Prisma trong Docker, hoặc để nguyên <code>connection-timeout = 30000 ms</code> của HikariCP.</strong> Hai tai nạn production cực hay gặp: (1) công thức mặc định <code>num_physical_cpus &times; 2 + 1</code> của Prisma trong container đôi khi đọc ra số nhân CPU của <em>máy chủ vật lý (host)</em> — chạy container 1 vCPU trên máy chủ cloud 32 nhân mà quên ghi <code>connection_limit</code> có thể khiến mỗi pod âm thầm đòi <code>65</code> kết nối và nổ <code>53300</code> ngay lập tức! Luôn ghi tường minh <code>connection_limit=</code>. (2) Mặc định 30 giây của HikariCP khiến các request xếp hàng chờ suốt nửa phút khi DB chậm, làm cạn thread Tomcat và kéo sập luôn tầng proxy phía trước. Hãy hạ <code>pool_timeout</code> / <code>connection-timeout</code> xuống <code>2&ndash;5 giây</code> khớp với SLO của endpoint.</p></div>

<h3>3. Phép nhân nguy hiểm: Nhiều instance &times; pool &gt; <code>max_connections</code> (Demo 2)</h3>

<p>Phần lớn lập trình viên chỉnh cỡ pool cho <strong>một</strong> tiến trình rồi quên bẵng khi đội nhân bản ngang từ 1 container lên 4 (hoặc bật tự co giãn Kubernetes HPA tới <code>maxReplicas: 10</code>). Hơn nữa, một hệ thống thật hiếm khi chỉ có máy chủ API: worker chạy nền, job cron, tiến trình chạy migration, exporter đo chỉ số và cửa sổ <code>psql</code> của chính bạn đều dùng chung một trần <code>max_connections</code> duy nhất của PostgreSQL.</p>

<p>Hãy luôn kiểm bất đẳng thức <strong>ngân sách kết nối (connection budget)</strong> này trước mỗi lần deploy hoặc thay đổi số bản sao:</p>

<pre><code class="language-text">suat_dung_duoc = max_connections - superuser_reserved_connections

(N_api_dinh * pool_api) + (N_worker_dinh * pool_worker) + du_phong_van_hanh &lt;= suat_dung_duoc</code></pre>

<p>Chú ý chữ <strong><code>dinh</code> (peak)</strong> trong <code>N_api_dinh</code>! Lúc <strong>deploy cuốn chiếu (rolling deploy) hay đổi chỗ blue-green</strong>, các container cũ vẫn đang phục vụ nốt request dở trong khi container mới đã khởi động và mở pool — tức tạm thời có tới <strong><code>2&times;</code></strong> số container bình thường cùng cắm vào CSDL! Nếu bạn chia vừa khít cho 4 instance mà quên khoảng overlap lúc deploy, chính cú deploy sẽ bắn ra lỗi <code>53300</code>.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Trần PostgreSQL</span><span class="lz-v"><code>max_connections = 40</code> (gói DB nhỏ hoặc container VPS giới hạn RAM trong Demo 2).</span></div>
<div class="lz-layer"><span class="lz-k">Dự trữ quản trị</span><span class="lz-v"><code>superuser_reserved_connections = 3</code> &rarr; còn <strong>37 suất dùng được</strong> cho role thường <code>labflow_app</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Dự phòng vận hành</span><span class="lz-v">Chừa sẵn <strong>9 suất</strong> cho migration, cron job, exporter giám sát và <code>psql</code> quản trị (tối đa chỉ gánh thêm 1 bản sao <code>maxSurge = 1</code> tốn <code>+6</code> suất, còn <code>3</code> suất vận hành — <strong>không</strong> đủ cho chồng lấn <code>2&times;</code>!).</span></div>
<div class="lz-layer"><span class="lz-k">Worker chạy nền</span><span class="lz-v">1 tiến trình worker &times; <code>pool = 4</code> = <strong>4 suất</strong>.</span></div>
<div class="lz-layer"><span class="lz-k">Đội API (4 instance)</span><span class="lz-v">Ngân sách chạy thường của Demo 2: còn <code>37 &minus; 9 &minus; 4 = 24</code> suất &divide; 4 instance = <strong><code>pool = 6</code> mỗi instance</strong> (tổng dùng 28/37 suất). Nếu muốn chịu trọn chồng lấn <code>2&times;</code> khi blue-green/rolling deploy (<code>8</code> API chạy đồng thời) dưới trần <code>usable = 37</code>, phải hạ xuống <strong><code>pool = 3</code></strong> (<code>8 &times; 3 + 4 = 28 &lt;= 37</code>, vẫn giữ nguyên 9 suất vận hành)!</span></div>
</div>

<p>Vì sao cấu hình vượt trần lại lọt qua staging và review code êm ru? Câu trả lời nằm ở <strong>mở kết nối lười (lazy pool growth)</strong>! Demo 2 tái hiện trọn vẹn điều đó trên PostgreSQL 14 thật với <code>max_connections = 40</code> (37 suất cho role không phải superuser <code>labflow_app</code>):</p>
<ul>
  <li><strong>Kịch bản A (Vượt trần: 4 API &times; <code>pool=12</code> + 1 worker &times; <code>pool=4</code> = <code>52 &gt; 37</code>):</strong> Pha A1 gửi tải vắng (2 request đồng thời/instance — giống staging hay giờ thấp điểm). Các pool mở lười chỉ chiếm <code>12/37</code> suất — <strong>XANH GIẢ 100%!</strong> Sang Pha A2 (đột biến 14 request đồng thời/instance), cả 4 pool đồng loạt bung lên 12 và đâm sầm vào tường <code>53300</code>!</li>
  <li><strong>Kịch bản B (Quy hoạch đúng: 4 API &times; <code>pool=6</code> + 1 worker &times; <code>pool=4</code> = <code>28 &lt;= 37</code>):</strong> Đúng cơn đột biến ấy, 0 lỗi <code>53300</code>, cả 4 instance chia đều đúng 6 suất, còn nguyên 9 suất dự phòng.</li>
  <li><strong>Kịch bản C (Đánh đổi <code>pool_timeout</code> khi DB bị chậm):</strong> Khi 24 request cùng ập vào pool cỡ 4 đang chạy truy vấn chậm 80 ms, so sánh <code>pool_timeout = 150 ms</code> (ngắt nhanh fail-fast để bảo vệ request sống sót) với <code>pool_timeout = 2000 ms</code> (cho chờ dồn hàng, kéo <code>p95</code> vọt gấp 3 lần).</li>
</ul>

<pre><code class="language-bash">node chay/perf-8-4-pool/02-nhieu-instance-tran-max-connections.mjs</code></pre>

<p>Kết quả đo thật trên máy soạn (macOS arm64, Node v26.8.1, PostgreSQL 14.19, một lần chạy — máy bạn sẽ khác):</p>

<div class="out">=== DEMO 2: NHIEU INSTANCE x POOL &gt; max_connections &amp; POOL_TIMEOUT ===
Env: darwin arm64 | Node v26.8.1 | PG 127.0.0.1:19713
Budget DB: max_connections=40, superuser_reserved=3 =&gt; app_usable=37 slots (role=labflow_app)

--- KICH BAN A: 4 API x pool=12 + 1 worker x pool=4 (tong cau hinh 52 &gt; 37 cho phep) ---
  Pha A1 (tai vang - lazy pool): ok=16, err53300=0, open_pg_conns=12/37 -&gt; XANH GIA!
  Pha A2 (dot bien tai)        : ok=118, err53300=50, errTimeout=0 | p95=32.8ms
  Loi that tu PostgreSQL       : PG 53300: remaining connection slots are reserved for non-replication superuser connections
  pg_stat_activity (bi chia meo): labflow-api-1=12, labflow-api-2=12, labflow-api-3=7, labflow-api-4=2, labflow-worker=4

--- KICH BAN B: QUY HOACH DUNG (4 API x pool=6 + 1 worker x pool=4 = 28 &lt;= 37, du 9 suat) ---
  Pha B (cung dot bien 4x14x3=168 req): ok=168, err53300=0, errTimeout=0 | p50=35.5ms p95=49.8ms p99=62.8ms
  pg_stat_activity (tong 28/37) : labflow-api-1=6, labflow-api-2=6, labflow-api-3=6, labflow-api-4=6, labflow-worker=4

--- KICH BAN C: POOL_TIMEOUT (pool=4, 24 req cung ap toi, moi truy van cham 80ms) ---
  pool_timeout= 150ms (fail-fast 503): ok=8/24, timeouts=16, p95_ok=166.5ms, peak_q=20
    Mau loi: PoolTimeoutError: timed out fetching connection after 150ms (max=4)
  pool_timeout=2000ms (cho don hang) : ok=24/24, timeouts=0, p95_ok=494.2ms, peak_q=20</div>

<p>Đọc kỹ hai phát hiện cực thực chiến trong output Demo 2:</p>
<ul>
  <li><strong>Chia suất lệch (skewed starvation) ở Kịch bản A:</strong> Nhìn dòng <code>pg_stat_activity</code>: <code>labflow-api-1=12, labflow-api-2=12, labflow-api-3=7, labflow-api-4=2, labflow-worker=4</code>! Hai instance đầu đã vơ trọn 12 suất mỗi bên, khiến <code>api-4</code> bị bóp còn đúng <strong>2 kết nối</strong> và gây ra <strong>50 lỗi <code>53300</code></strong> ngay trong đợt đột biến! Đó là lý do ngoài đời sự cố tràn kết nối gây rối khi debug: <em>&quot;Sao Pod 1 bình thường mà Pod 4 bắn 500 liên tục?&quot;</em></li>
  <li><strong>Luôn gắn <code>application_name</code> vào mọi chuỗi kết nối</strong> (như Demo 2 đã làm) để chỉ một câu SQL kiểm tra là lộ ngay ai đang giữ bao nhiêu kết nối trên production:</li>
</ul>

<pre><code class="language-sql"><span class="tok-comment">-- Chạy trên PostgreSQL khi đang load test hoặc xử lý sự cố để soi phân bổ pool thật</span>
<span class="tok-keyword">SELECT</span> application_name, usename, state, count(*) <span class="tok-keyword">AS</span> conns
<span class="tok-keyword">FROM</span> pg_stat_activity
<span class="tok-keyword">WHERE</span> backend_type = <span class="tok-string">&#39;client backend&#39;</span>
<span class="tok-keyword">GROUP BY</span> application_name, usename, state
<span class="tok-keyword">ORDER BY</span> conns <span class="tok-keyword">DESC</span>;</code></pre>

<div class="note-ct"><strong>Trên cuongthai.com:</strong> Express + Prisma, Next.js, PostgreSQL và Redis nằm chung một VPS 6 GB RAM trong Docker Compose. Ghi tường minh <code>connection_limit</code> cỡ nhỏ (và đặt <code>application_name</code> riêng cho từng dịch vụ) giúp ngay cả khi tráo container (nhớ vụ 06/07/2026 đua nhau tạo lại container để lọt container mồ côi!) tổng kết nối vẫn nằm gọn dưới <code>max_connections</code> và không gặm vào RAM của <code>shared_buffers</code>.</div>

<h3>4. PgBouncer: khi nào thật sự cần — và khi nào nó KHÔNG cứu được bạn (Demo 3)</h3>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-2-pool-pgbouncer">PostgreSQL 14.2 — Pool: trong app, và đứng trước app</a>: ba chế độ của PgBouncer (<code>session</code>, <code>transaction</code>, <code>statement</code>), bốn thứ chế độ <code>transaction</code> làm hỏng (prepared statement &rarr; thêm <code>pgbouncer=true</code> ở Prisma, <code>SET</code> &rarr; <code>SET LOCAL</code>, advisory lock/bảng tạm phiên, <code>LISTEN/NOTIFY</code>) và việc tách <code>DIRECT_URL</code> riêng cho migration. Ở bài này ta đo <strong>đúng ranh giới khi nào PgBouncer cứu hệ thống ngoạn mục so với hai tình huống nó hoàn toàn bất lực</strong>.</p></div>

<p>Nhiều bạn hỏi: <em>&quot;Có nên cài sẵn PgBouncer vào Docker Compose ngay từ ngày đầu không?&quot;</em> <strong>Không!</strong> Mỗi tầng trung gian thêm vào là thêm một chỗ phải cấu hình, giám sát và gỡ lỗi. Hãy đi theo đúng cây quyết định 4 bước này:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1 &middot; Tính ngân sách</span><span class="lz-t">So <code>N_dinh &times; pool</code></span><span class="lz-d">Nhân số bản sao tối đa (tính cả rolling deploy và worker) với cỡ pool đo được. Nằm gọn dưới ~70% <code>max_connections</code>? Dừng — chỉ cần pool trong app!</span></div>
<div class="lz-step"><span class="lz-k">Bước 2 &middot; Thu gọn trước</span><span class="lz-t">Cắt bớt pool app bị phình</span><span class="lz-d">Trước khi thêm PgBouncer, hãy thu nhỏ pool mỗi pod (vd 20 &rarr; 5) rồi đo lại. Rất nhiều hệ thống <code>8 pod &times; 5 = 40</code> lọt êm mà không cần thêm dịch vụ mới.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3 &middot; Thêm PgBouncer</span><span class="lz-t">Nhiều pod / serverless / đột biến</span><span class="lz-d">Đã ép pool mỗi pod xuống nhỏ mà vẫn vượt trần (vd 40 microservice, Kubernetes tự co giãn, hay hàm serverless)? Đặt PgBouncer (<code>pool_mode = transaction</code>) với <code>default_pool_size</code> theo số nhân CPU DB!</span></div>
<div class="lz-step"><span class="lz-k">Bước 4 &middot; Giữ kỷ luật</span><span class="lz-t">Giao dịch ngắn + canh <code>cl_waiting</code></span><span class="lz-d">Giữ giao dịch siêu ngắn (tuyệt đối không gọi API ngoài trong <code>BEGIN..COMMIT</code>), gắn <code>pgbouncer=true</code> + <code>DIRECT_URL</code>, và cảnh báo <code>cl_waiting</code> (số kết nối client đang xếp hàng chờ suất backend trong lệnh <code>SHOW POOLS</code> của PgBouncer).</span></div>
</div>

<p>Hãy kiểm chứng thực nghiệm cả ba tình huống trên <strong>PostgreSQL 14 thật</strong> (<code>max_connections = 30</code> &rarr; 27 suất cho <code>labflow_app</code>)! Vì máy soạn không cài sẵn tệp thực thi <code>pgbouncer</code>, Demo 3 dựng một bộ <strong>ghép kênh chế độ giao dịch (Transaction-Mode Multiplexer)</strong> ngay trong Node.js tái hiện đúng nguyên tắc <code>pool_mode = transaction</code> của PgBouncer: nhận <code>60</code> phiên client logic nhưng chỉ giữ đúng <code>10</code> kết nối thật tới PostgreSQL 14, mượn kết nối lúc <code>BEGIN</code> và trả lại NGAY lúc <code>COMMIT</code>:</p>
<ul>
  <li><strong>Tình huống 1 (Nơi PgBouncer THẮNG ÁP ĐẢO):</strong> 60 client phân tán (tương đương 30 pod &times; 2 kết nối hay 60 hàm serverless) chạy các giao dịch ngắn có index, xen kẽ 30 ms xử lý ở tầng app. Nối thẳng PG bị từ chối <code>33/60</code> với lỗi <code>53300</code>; qua bộ ghép kênh giao dịch chạy trọn <code>300/300</code> giao dịch, <strong>0 lỗi</strong> trên đúng <strong>10 backend PG</strong>!</li>
  <li><strong>Tình huống 2 (Nơi <code>idle in transaction</code> ĐÁNH BẠI PgBouncer):</strong> 10 client gọi một API ngoài mất 150 ms (thanh toán/LLM/email) ngay <em>bên trong</em> <code>BEGIN ... COMMIT</code>. Vì chế độ transaction không thể thu hồi backend trước khi <code>COMMIT</code>, 10 giao dịch chậm đó ghim cứng cả 10/10 kết nối thật và làm 30 giao dịch <code>&lt;1 ms</code> khác chết đói chờ xếp hàng!</li>
  <li><strong>Tình huống 3 (Nơi CPU DB bão hoà ĐÁNH BẠI PgBouncer):</strong> 40 client bắn câu truy vấn quét toàn bảng không index qua chính bộ pooler đó. PgBouncer cứu được PostgreSQL khỏi sập <code>53300</code> — nhưng <code>p95</code> vẫn vọt gấp 44 lần vì PgBouncer không thể sinh thêm nhân CPU hay tự tạo index!</li>
</ul>

<p>Trong output và bảng tóm tắt Demo 3 bên dưới, <code>cl_wait</code> là thời gian một client phải chờ để mượn được kết nối backend thật từ pooler, còn <code>peak_cl_waiting</code> là đỉnh số client cùng xếp hàng chờ (tương ứng cột <code>cl_waiting</code> trong <code>SHOW POOLS</code> của PgBouncer).</p>

<pre><code class="language-bash">node chay/perf-8-4-pool/03-khi-nao-can-pgbouncer.mjs</code></pre>

<p>Kết quả đo thật trên máy soạn (macOS arm64, Node v26.8.1, PostgreSQL 14.19, một lần chạy — máy bạn sẽ khác):</p>

<div class="out">=== DEMO 3: KHI NAO PGBOUNCER (TRANSACTION MODE) CUU DUOC vs KHONG CUU DUOC ===
Env: darwin arm64 | Node v26.8.1 | PG 127.0.0.1:19714
PostgreSQL limit: max_connections=30 (superuser_reserved=3 =&gt; 27 usable slots for labflow_app)

--- CASE 1: 60 CLIENT PHAN TAN, GIAO DICH NGAN + NGHI 30ms (THUONG GAP O NHIEU POD/SERVERLESS) ---
  1A) Noi thang PG (60 client) : thanh_cong=27/60, bi_tu_choi_53300=33/60 | PG backends=27/27
  1B) Qua Transaction Pooler   : 60 client x 5 tx = 300/300 OK, 0 loi 53300 | PG backends=10/27
      Do tre tx: p50=0.53ms p95=0.89ms | cl_wait p95=0.00ms | peak_cl_waiting=2

--- CASE 2: GOI API NGOAI 150ms BEN TRONG TRANSACTION (IDLE IN TRANSACTION) ---
  10 tx giu 150ms ben trong BEGIN..COMMIT da ghim cung 10/10 server conn:
  30 tx ngan (&lt;1ms) phai xep hang: p50=139.0ms p95=139.6ms | cl_wait p95=139.1ms | peak_cl_waiting=30

--- CASE 3: TRUY VAN NANG QUET TOAN BANG (BAO HOA CPU DB) — PGBOUNCER KHONG TAO THEM CPU ---
  40 client ban truy van quet toan bang qua Pooler (10 server conn, 0 loi 53300):
  Do tre: p50=25.5ms p95=39.3ms | cl_wait p95=32.5ms | peak_cl_waiting=30
  =&gt; Ket luan: Pooler bao ve PG khoi sap 53300/OOM, nhung KHONG chua duoc truy van cham hay transaction giu lau!</div>

<table>
<thead>
<tr><th>Tình huống Demo 3 (PG <code>usable=27</code>, Pooler <code>server=10</code>)</th><th>Lỗi 53300</th><th>Backend PG thật</th><th>p50 / p95</th><th><code>cl_wait p95</code> / <code>peak_cl_waiting</code> (chờ mượn backend / đỉnh hàng chờ)</th><th>Kết luận</th></tr>
</thead>
<tbody>
<tr><td><strong>1A) Nối thẳng PG (60 client)</strong></td><td><strong>33 / 60 bị từ chối!</strong></td><td>27 / 27 (kịch trần)</td><td>&mdash;</td><td>&mdash;</td><td>Sập ngay tại trần kết nối</td></tr>
<tr><td><strong>1B) Tx Pooler (60 client, tx ngắn)</strong></td><td><strong>0</strong></td><td><strong>10 / 27</strong></td><td><strong>0,53 / 0,89 ms</strong></td><td><strong>0,00 ms</strong> / 2</td><td><strong>PgBouncer thắng áp đảo</strong> (ghép kênh 6:1)</td></tr>
<tr><td><strong>2) Tx Pooler + 10 lệnh gọi ngoài 150 ms trong tx</strong></td><td>0</td><td>10 / 27</td><td>139,0 / <strong>139,6 ms</strong></td><td><strong>139,1 ms</strong> / 30</td><td><strong>p95 tệ hơn 156,9 lần</strong> — tx dài ghim cứng pool!</td></tr>
<tr><td><strong>3) Tx Pooler + 40 câu quét toàn bảng không index</strong></td><td>0</td><td>10 / 27</td><td>25,5 / <strong>39,3 ms</strong></td><td><strong>32,5 ms</strong> / 30</td><td><strong>p95 tệ hơn 44,2 lần</strong> — pooler không thêm CPU/index</td></tr>
</tbody>
</table>

<p>Khi hệ thống của bạn thật sự bước sang Bước 3, đây là cặp cấu hình khởi điểm sạch cho <code>pgbouncer.ini</code> và Prisma (đoạn cấu hình minh hoạ — không chạy trực tiếp trong bài vì không cài nhị phân <code>pgbouncer</code> ở đây; cơ chế ghép kênh <code>pool_mode = transaction</code> tương đương đã đo thật trên PostgreSQL 14 ở Demo 3):</p>

<pre><code class="language-text"><span class="tok-comment">; Minh hoạ pgbouncer.ini (không chạy trực tiếp ở đây — ghép kênh transaction tương đương đã đo ở Demo 3)</span>
[databases]
labflow = host=127.0.0.1 port=5432 dbname=labflow

[pgbouncer]
listen_addr = 0.0.0.0
listen_port = 6432
auth_type = scram-sha-256
auth_file = /etc/pgbouncer/userlist.txt <span class="tok-comment">; Bắt buộc để tra tài khoản/mật khẩu (hoặc dùng auth_query)</span>
pool_mode = transaction
max_client_conn = 500            <span class="tok-comment">; Đón hàng trăm kết nối nhẹ từ các pod/app</span>
default_pool_size = 12           <span class="tok-comment">; Kết nối PG thật — chọn theo phép đo Demo 1, KHÔNG theo số client!</span>
reserve_pool_size = 4            <span class="tok-comment">; Đệm đột biến nhỏ khi client chờ quá reserve_pool_timeout</span>
reserve_pool_timeout = 3
query_wait_timeout = 5           <span class="tok-comment">; Fail-fast sau 5s thay vì treo vô hạn</span>
server_idle_timeout = 300</code></pre>

<pre><code class="language-bash"><span class="tok-comment"># Minh hoạ biến môi trường Prisma đứng sau PgBouncer (không chạy ở đây; xem thêm PostgreSQL 14.2)</span>
DATABASE_URL=&quot;postgresql://labflow_app:SECRET@pgbouncer:6432/labflow?pgbouncer=true&amp;connection_limit=5&amp;pool_timeout=3&quot;
DIRECT_URL=&quot;postgresql://labflow_app:SECRET@db.internal:5432/labflow&quot;  <span class="tok-comment"># Chỉ dùng cho prisma migrate</span></code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — gọi cổng thanh toán, gửi email hay gọi API LLM <em>bên trong</em> một giao dịch CSDL (<code>prisma.&#36;transaction</code> / <code>@Transactional</code>).</strong> Nhìn lại Demo 3 Tình huống 2: chỉ 10 giao dịch dừng 150 ms chờ gọi ngoài đã ghim kín 10/10 kết nối máy chủ và bắt 30 truy vấn đọc <code>&lt;1 ms</code> vô tội phải xếp hàng suốt <code>139,1 ms</code> (<code>p95</code> phình gấp <strong>156,9 lần</strong>!). Nếu API bên thứ ba đó khựng 10 giây, toàn bộ pool CSDL đóng băng dù bạn có chạy PgBouncer hay không! Luôn đưa lời gọi HTTP ra <em>ngoài</em> transaction, lưu trạng thái sạch bằng idempotency/outbox, và bật <code>idle_in_transaction_session_timeout = &#39;10s&#39;</code> trên PostgreSQL.</p></div>

<h3>5. Nếu… thì sao? Góc kẻ xấu và sự cố thật</h3>

<p><strong>Nếu… thì sao?</strong></p>
<ul>
  <li><strong>…tự động co giãn (autoscaling) nhân bản API từ 2 pod lên 10 pod trong ngày flash sale mà quên tính lại <code>connection_limit</code>?</strong> Nếu mỗi pod giữ <code>pool = 15</code> trước trần <code>max_connections = 100</code>, pod 1&ndash;6 chiếm 90 suất còn pod 7&ndash;10 chết ngay với lỗi <code>53300</code> khi khởi động hoặc đón đợt tải đầu. Health check hỏng khiến Kubernetes/Docker khởi động lại liên tục, dội thêm bão bắt tay kết nối vào PostgreSQL! (Bạn sẽ học kỹ về bão kết nối quy mô lớn ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-5-3-ket-noi">Vận hành hệ thống lớn 5.3 — Kết nối ở quy mô lớn</a>.)</li>
  <li><strong>…bạn &quot;chữa&quot; lỗi <code>53300</code> bằng cách tăng <code>max_connections</code> của PostgreSQL từ 100 lên 1.000 trên một VPS 6 GB?</strong> Hai thảm hoạ xảy ra cùng lúc: thứ nhất, Demo 1 đã chứng minh mới tới 120 backend hoạt động mà RPS đã tụt 21,2% và DB chạy chậm 3,9 lần trên 10 nhân — 1.000 tiến trình hoạt động sẽ làm CPU kẹt cứng. Thứ hai, mỗi backend đều ăn RAM riêng cộng thêm các lát <code>work_mem</code>, mời gọi OOM killer của Linux (<a href="/courses/deploy-vps/learn?lessonSlug=deploy-8-2-giet-ai">Deploy VPS 8.2 — OOM killer bắt AI</a>) giết thẳng tiến trình <code>postmaster</code> làm sập cả cơ sở dữ liệu!</li>
  <li><strong>…code bị rò rỉ kết nối (quên <code>release()</code> ở nhánh lỗi hoặc giữ stream mở)?</strong> Pool bị rút cạn dần từng suất một tới khi <code>active == max</code> và cả API đơ cứng với <code>PoolTimeoutError</code>. Hãy bắt sớm bằng soak test (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-1-loai-test">Bài 2.1</a>) và cờ <code>leak-detection-threshold</code> của HikariCP!</li>
</ul>

<p><strong>Góc kẻ xấu (Tấn công cạn bể kết nối — Connection Pool Exhaustion DoS):</strong></p>
<ul>
  <li><strong>Ghim pool ở băng thông thấp:</strong> Kẻ tấn công không cần thuê botnet hàng gigabit để đánh gục một API dùng pool 10 kết nối. Chỉ cần tìm ra <em>một</em> endpoint chạy truy vấn báo cáo thiếu index mất 3 giây — hoặc mở transaction rồi chờ gọi dịch vụ chậm — rồi bắn đều chỉ <strong>15 request song song</strong> (thấp hơn rất xa ngưỡng chặn DDoS lưu lượng lớn của Cloudflare!) là đủ ghim kín 100% bể kết nối, khiến mọi người dùng thật đăng nhập hay đặt phòng đều gặp lỗi <code>503</code> hoặc <code>524</code>!</li>
  <li><strong>Cách phòng cụ thể bạn tự làm được ngay hôm nay:</strong> (1) Đặt <code>statement_timeout</code> (vd <code>3s&ndash;5s</code>) và <code>idle_in_transaction_session_timeout</code> (vd <code>10s</code>) cho role ứng dụng trên PostgreSQL để không request nào được ôm kết nối vô hạn; (2) đặt <code>pool_timeout</code> / <code>connection-timeout</code> ngắn theo kiểu fail-fast (<code>2&ndash;5s</code>) trả về HTTP <code>503</code> thay vì xếp hàng kéo tới ngưỡng cắt ~100&ndash;125 s (<code>524</code>) của Cloudflare; (3) tách riêng một pool nhỏ (hoặc bản sao đọc — read replica) cho các route báo cáo/tìm kiếm nặng theo khuôn vách ngăn bulkhead (<a href="/courses/system-design/learn?lessonSlug=sysd-1-4-slo-budget">System Design 1.4 — Thiết kế cho hỏng hóc</a>); (4) đặt rate limit lên các endpoint nặng.</li>
</ul>

<p><strong>Bài học từ sự cố thật có nguồn công khai:</strong></p>
<ul>
  <li><strong>AWS us-east-1 (07/12/2021):</strong> Một hoạt động tự động tăng dung lượng (scale-up) của một dịch vụ trên mạng chính đã kích hoạt hành vi bất thường của rất nhiều client trong mạng nội bộ, làm nghẽn thiết bị mạng giữa hai mạng. Bài học kiến trúc nối thẳng với Demo 2: <strong>tự động nhân bản tầng gọi mà không tính ngân sách sức chịu tải của tầng phía sau có thể biến thao tác mở rộng thành sự cố sập hệ thống</strong>. Đừng bao giờ bật autoscaling cho API trước khi kiểm <code>maxReplicas &times; pool_size</code> (hoặc đặt PgBouncer phía trước).</li>
  <li><strong>GitLab.com (31/01/2017):</strong> Tải spam nặng đẩy PostgreSQL vào quá tải và làm bản sao bị trễ; trong cơn căng thẳng xử lý khẩn cấp, kỹ sư xoá nhầm thư mục dữ liệu trên máy chính và các bản sao lưu không phục hồi được, gây mất khoảng sáu giờ dữ liệu. Giữ khoảng trống an toàn cho CSDL — giới hạn cỡ pool chặt, timeout rõ ràng, giữ nguyên <code>superuser_reserved_connections</code> để người trực vẫn vào soi bình tĩnh được — là tuyến phòng thủ đầu tiên trước chuỗi sự cố người-cộng-máy.</li>
</ul>

<h3>6. Ở công ty làm thế nào</h3>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Sửa truy vấn chậm và N+1 TRƯỚC KHI đụng vào cỡ pool</div><div class="lz-nsub">Như <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-1-neu-da-hoc-pg">Bài 8.1</a> và <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-3-n-cong-1">Bài 8.3</a> đã chứng minh, vặn cỡ pool quanh câu SQL chậm chỉ che giấu gốc rễ. Luôn dọn sạch nhóm đứng đầu <code>pg_stat_statements</code> trước.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Ghi rõ bảng ngân sách kết nối toàn cụm trong repo / ADR (Architecture Decision Record — tài liệu ghi quyết định kiến trúc)</div><div class="lz-nsub">Ghi thành tài liệu: <code>max_connections</code>, <code>superuser_reserved_connections</code>, suất cho worker/cron/migration, và <code>maxReplicas &times; pool</code> (đã tính chồng lấn <code>2&times;</code> khi rolling deploy). Kiểm lại mỗi khi đổi giới hạn HPA hay nâng/hạ gói DB.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Đo quét cỡ pool trên staging và gửi bảng trước/sau cho tech lead</div><div class="lz-nsub">Xuất phát quanh công thức gợi ý của HikariCP, đo thử các mốc <code>0,5&times;</code>, <code>1&times;</code>, <code>2&times;</code> và <code>4&times;</code> trên staging có báo trước dưới tải đồng thời thật, ghi đủ RPS, <code>p95</code>, <code>p99</code>, thời gian chờ pool và CPU DB (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-2-container">Bài 10.2</a> dạy kiểm thêm giới hạn CPU container!). Chọn cỡ pool NHỎ NHẤT đạt đỉnh RPS và SLO.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Đặt cảnh báo thời gian chờ pool, % kết nối và <code>idle in transaction</code></div><div class="lz-nsub">Theo dõi <code>hikaricp_connections_pending</code> / thời gian chờ pool Prisma, tổng kết nối trong <code>pg_stat_activity</code> vượt 75% <code>max_connections</code>, chỉ số <code>cl_waiting</code> của PgBouncer và mọi phiên kẹt <code>idle in transaction</code> quá 5 giây.</div></div></div>
</div>

<h3>7. Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] &quot;Ngày ra mắt dự kiến có 200 người dùng đồng thời. Sao em không đặt thẳng <code>connection_limit = 200</code> luôn để chẳng ai phải chờ kết nối CSDL?&quot;</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Vì mỗi kết nối PostgreSQL đang chạy là một tiến trình hệ điều hành cùng tranh một số lượng nhỏ nhân CPU và khoá nội bộ của máy CSDL. Đặt pool lên 200 chỉ dời việc xếp hàng từ RAM app siêu rẻ sang chuyển ngữ cảnh tiến trình và tranh khoá đắt đỏ bên trong Postgres. Ở phép đo Demo 1 trên máy 10 nhân với 120 client đồng thời, <code>Pool = 24</code> đạt <strong>16.319,6 RPS</strong> và <strong><code>p95 = 9,4 ms</code></strong> (dù chờ pool trung bình 3,6 ms), trong khi <code>Pool = 120</code> xoá sạch thời gian chờ (<code>0,0 ms</code>) nhưng làm thông lượng tụt <strong>21,2%</strong> và DB chạy chậm <strong>3,9 lần</strong> (<code>p95 = 20,1 ms</code>). Xếp hàng ngắn ở pool nhanh hơn để DB đánh nhau!</li>
      <li><em>Câu hỏi đào sâu &quot;Vì sao?&quot;:</em> &quot;Vậy trước khi đo tải thì lấy con số khởi điểm từ đâu?&quot; &rarr; Dùng công thức gợi ý HikariCP <code>(số_nhân_DB &times; 2) + số_đĩa_hiệu_dụng</code> (khoảng <code>8&ndash;10</code> cho DB 4 nhân SSD) làm giả thuyết khởi đầu, rồi đo quét vài bậc xung quanh để tìm đúng đầu gối thật.</li>
      <li><em>Lỗi hay gặp:</em> Nói &quot;càng nhiều kết nối càng xử lý song song tốt&quot; hoặc đánh đồng số người dùng HTTP đồng thời với số câu SQL đang chạy đồng thời.</li>
    </ul>
  </li>
  <li><strong>[Junior &middot; 1&ndash;2 năm] &quot;Đội vừa nhân bản API Express + Prisma từ 2 container lên 6 container thì giờ cao điểm bắt đầu báo <code>sorry, too many clients already</code>, dù ngay sau khi deploy chạy rất êm. Vì sao và sửa thế nào?&quot;</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Connection pool tính <strong>theo từng tiến trình</strong> và mặc định mở lười theo tải. Lúc mới deploy còn vắng khách, 6 container có thể chỉ mở 2&ndash;3 kết nối mỗi cái (tổng ~15), trông hoàn toàn bình thường. Tới giờ cao điểm cả 6 pool cùng bung lên trần <code>connection_limit</code> (vd <code>6 &times; 15 = 90</code>, cộng thêm worker, cron và chồng lấn lúc rolling deploy), vượt qua <code>max_connections &minus; superuser_reserved_connections</code> gây chia suất lệch và lỗi <code>53300</code> (như Demo 2 Kịch bản A). Cách sửa: soi <code>pg_stat_activity GROUP BY application_name</code> để đếm đủ mọi bên dùng DB, siết <code>connection_limit</code> tường minh thoả mãn <code>(N_dinh &times; pool) + worker + dự phòng &lt;= suất dùng được</code>, hoặc đặt PgBouncer phía trước nếu số instance quá lớn.</li>
      <li><em>Câu hỏi đào sâu &quot;Vì sao?&quot;:</em> &quot;Tại sao lúc rolling deploy lại dễ chạm trần hơn bình thường?&quot; &rarr; Vì trong vài chục giây đổi chỗ, container cũ và container mới cùng sống song song, tạm thời nhân đôi nhu cầu kết nối.</li>
      <li><em>Lỗi hay gặp:</em> Đề xuất &quot;tăng <code>max_connections</code> lên 500 cho rộng&quot; mà quên RAM/CPU và nguy cơ OOM killer.</li>
    </ul>
  </li>
  <li><strong>[Mid-level] &quot;So sánh <code>connection_limit</code> / <code>pool_timeout</code> của Prisma với <code>maximumPoolSize</code> / <code>connectionTimeout</code> của HikariCP. Nếu lên Java 21 dùng Virtual Threads thì có nên nâng HikariCP lên 500 không?&quot;</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> <code>connection_limit</code> và <code>maximumPoolSize</code> đều chặn trần kết nối DB mỗi tiến trình, còn <code>pool_timeout</code> (mặc định 10 s) và <code>connectionTimeout</code> (mặc định 30 s — thường quá dài!) giới hạn thời gian chờ suất trước khi báo lỗi fail-fast. Lưu ý mặc định của Prisma phụ thuộc số nhân CPU máy chủ (rất nguy hiểm trong Docker nếu quên ghi rõ), còn HikariCP mặc định 10 và khuyên đặt <code>minimumIdle == maximumPoolSize</code>. Và <strong>tuyệt đối KHÔNG tăng HikariCP lên 500 cho Java 21 Virtual Threads!</strong> Virtual threads chỉ làm việc <em>chờ</em> trong JVM trở nên siêu nhẹ chứ không thêm nhân CPU nào cho PostgreSQL; vẫn giữ HikariCP nhỏ (<code>10&ndash;20</code>) để hàng nghìn luồng ảo xếp hàng gọn gàng.</li>
      <li><em>Câu hỏi đào sâu &quot;Vì sao?&quot;:</em> &quot;Vì sao nên giảm <code>connectionTimeout</code> của HikariCP từ 30 s xuống 3&ndash;5 s?&quot; &rarr; Để xả tải nhanh (fail-fast backpressure): khi DB khựng, trả <code>503</code> sớm giúp giải phóng tài nguyên cho các request sống sót thay vì để hàng đợi phình tới lúc proxy/Cloudflare cắt timeout.</li>
      <li><em>Lỗi hay gặp:</em> Tưởng Virtual Threads xoá bỏ giới hạn đồng thời của CSDL hoặc giữ nguyên mặc định 30 s của HikariCP.</li>
    </ul>
  </li>
  <li><strong>[Senior / SRE &middot; 3+ năm] &quot;Khi nào nên thêm PgBouncer, và nếu đã chạy PgBouncer chế độ <code>transaction</code> mà <code>p95</code> vẫn nhảy lên 500 ms kèm <code>cl_waiting</code> tăng cao thì bạn kiểm tra gì trước tiên?&quot;</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Chỉ thêm PgBouncer khi nhiều tiến trình/pod/hàm serverless giữ các kết nối phần lớn ở trạng thái rảnh khiến tổng số vượt ~70% <code>max_connections</code> dù đã thu gọn pool từng app — lúc đó PgBouncer ghép hàng trăm phiên client nhẹ lên một nhóm nhỏ kết nối máy chủ (<code>default_pool_size</code> cỡ theo nhân CPU DB). Nếu <code>cl_waiting</code> vọt lên, bản thân PgBouncer hiếm khi là thủ phạm mà chỉ đang xếp hàng vì các kết nối máy chủ bị ghim chặt. Em kiểm tra ngay ba thứ qua <code>pg_stat_activity</code> và <code>pg_stat_statements</code>: (1) phiên kẹt <code>idle in transaction</code> do gọi API ngoài trong <code>BEGIN..COMMIT</code> (Demo 3 Tình huống 2: 10 tx chậm làm p95 vọt gấp 156,9 lần!); (2) truy vấn chậm/thiếu index đốt 100% CPU DB (Demo 3 Tình huống 3); (3) tranh chấp khoá dòng/bảng làm giao dịch xếp hàng (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-5-phan-trang-khoa">Bài 8.5</a>).</li>
      <li><em>Câu hỏi đào sâu &quot;Vì sao?&quot;:</em> &quot;Vì sao <code>prisma migrate</code> phải đi đường thẳng <code>DIRECT_URL</code> vòng qua PgBouncer?&quot; &rarr; Vì migration cần advisory lock phạm vi phiên và chạy DDL vốn không tương thích với chế độ transaction của PgBouncer.</li>
      <li><em>Lỗi hay gặp:</em> Coi PgBouncer là thuốc tăng tốc cho câu SQL chậm hoặc đặt <code>default_pool_size</code> bằng luôn <code>max_client_conn</code> (phá huỷ hoàn toàn tác dụng ghép kênh!).</li>
    </ul>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li><strong>Chạy cả ba demo trên máy bạn với PostgreSQL 14 thật</strong> tại <code>127.0.0.1</code> (cần <code>cong-cu/pg-tam.mjs</code> đã dựng ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Bài 0.3</a>):<br>
  <code>node chay/perf-8-4-pool/01-do-co-pool-tu-1-toi-150.mjs</code><br>
  <code>node chay/perf-8-4-pool/02-nhieu-instance-tran-max-connections.mjs</code><br>
  <code>node chay/perf-8-4-pool/03-khi-nao-can-pgbouncer.mjs</code></li>
  <li><strong>Tìm đúng &quot;đầu gối&quot; cỡ pool trên CHÍNH máy bạn (Demo 1):</strong> Đọc số nhân CPU máy bạn in ở dòng đầu Demo 1. Tạm sửa <code>const POOL_SIZES = [2, 6, 12, 24, 60, 120];</code> trong <code>chay/perf-8-4-pool/01-do-co-pool-tu-1-toi-150.mjs</code> thành các bước mịn quanh mốc <code>cores</code> và <code>cores &times; 2</code> của máy bạn (ví dụ <code>[4, 8, 12, 16, 20, 24, 32]</code>), chạy lại và ghi ra đúng cỡ pool đạt đỉnh RPS kèm <code>p95</code> thấp nhất. Khôi phục lại mảng gốc sau khi đo xong.</li>
  <li><strong>Tính lại ngân sách cho 6 API instance (Demo 2):</strong> Giả sử LabFlow mở rộng từ 4 lên <strong>6 API instance</strong> cùng <code>1 worker (pool=4)</code> và cần chừa <code>5</code> suất cho migration/cron trên tổng <code>usable = 37</code>. Tính cỡ pool an toàn tối đa mỗi API (<code>floor((37 &minus; 4 &minus; 5) / 6) = 4</code>), tạm chỉnh vòng lặp Kịch bản B trong <code>chay/perf-8-4-pool/02-nhieu-instance-tran-max-connections.mjs</code> thành 6 instance &times; <code>max: 4</code>, chạy lại xác nhận <code>err53300=0</code> và tổng <code>pg_stat_activity = 28/37</code>. Hoàn nguyên tệp khi xong.</li>
  <li><strong>Cập nhật mốc Bài 8.4 vào <code>perf-log.md</code>:</strong> Ghi thêm một mục vào <code>perf-log.md</code> (mở từ <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-4-lab">Lab 0</a>) lưu cỡ <code>Pool</code> tối ưu trên máy bạn (RPS, <code>p95</code>, <code>avg wait</code> so với <code>avg DB exec</code>), mức suy giảm ở <code>Pool = 120</code>, và bảng ngân sách kết nối tường minh cho LabFlow (hoặc dự án riêng của bạn) đã tính phần chồng lấn rolling deploy.</li>
</ol>
<p><strong>Đạt khi:</strong> Cả ba kịch bản thoát sạch với mã <code>0</code> (không còn tiến trình PostgreSQL tạm chạy nền), bạn tự đo ra đúng điểm gãy cỡ pool trên máy mình ở Demo 1, kiểm chứng xong ngân sách 6 instance đạt 0 lỗi <code>53300</code> ở Demo 2, và đã ghi đủ số đo lẫn bảng ngân sách vào <code>perf-log.md</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Connection Pool Sizing (Chọn cỡ bể kết nối)</span><span class="v">Xác định số kết nối CSDL tối đa mỗi tiến trình bằng phép đo thông lượng và độ trễ đuôi qua nhiều mức tải thay vì đoán.</span></div>
  <div class="kv"><span class="k">HikariCP Sizing Heuristic (Công thức gợi ý HikariCP)</span><span class="v">Công thức khởi điểm <code>(số_nhân &times; 2) + số_đĩa_hiệu_dụng</code> nhấn mạnh cỡ pool tối ưu luôn nhỏ và phụ thuộc phần cứng DB, không theo số người dùng.</span></div>
  <div class="kv"><span class="k">Pool Queue Wait vs DB Exec (Chờ suất pool vs chạy trong DB)</span><span class="v">Tách độ trễ thành phần chờ rẻ ở RAM ứng dụng và phần chạy thật trong PostgreSQL; phình pool kéo chờ về 0 nhưng làm phần chạy trong DB phình gấp nhiều lần.</span></div>
  <div class="kv"><span class="k"><code>connection_limit</code> / <code>maximumPoolSize</code> (Trần kết nối của pool)</span><span class="v">Giới hạn số kết nối DB mỗi tiến trình của Prisma và HikariCP; luôn phải nhân với số bản sao tối đa (kể cả rolling deploy) so với <code>max_connections</code>.</span></div>
  <div class="kv"><span class="k"><code>pool_timeout</code> / <code>connectionTimeout</code> (Hạn chờ suất pool)</span><span class="v">Thời gian tối đa một request chờ kết nối rảnh trước khi báo lỗi fail-fast (thường trả HTTP <code>503</code>) để chặn hàng đợi phình vô hạn.</span></div>
  <div class="kv"><span class="k">Transaction Multiplexing (Ghép kênh theo giao dịch — PgBouncer)</span><span class="v">Chia sẻ một nhóm nhỏ kết nối máy chủ PostgreSQL thật cho hàng trăm phiên client nhẹ bằng cách chỉ gán kết nối suốt thời gian mỗi giao dịch.</span></div>
  <div class="kv"><span class="k"><code>idle in transaction</code> (Rảnh nhưng còn mở giao dịch)</span><span class="v">Phiên đã <code>BEGIN</code> mà dừng chờ xử lý app hoặc gọi API ngoài — ghim chặt một kết nối máy chủ làm đói các request khác kể cả khi có PgBouncer.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Pool lớn hơn thường làm hệ thống chậm hơn:</strong> ở Demo 1 trên máy 10 nhân với 120 client đồng thời, <code>Pool = 24</code> đạt đỉnh thông lượng (<strong><code>16.319,6 RPS</code></strong>) và độ trễ đuôi thấp nhất (<strong><code>p95 = 9,4 ms</code></strong>) dù chờ pool trung bình <code>3,6 ms</code>, còn <code>Pool = 120</code> tụt RPS <strong>21,2%</strong> và làm DB chạy chậm <strong>3,9 lần</strong> dù chờ pool bằng <code>0,0 ms</code>.</li>
  <li>Chỉ coi công thức <code>(số_nhân &times; 2) + số_đĩa_hiệu_dụng</code> của HikariCP là <strong>điểm xuất phát</strong> — luôn đo quét các bậc lân cận dưới tải thật trên đúng schema và phần cứng của bạn.</li>
  <li>Khai báo tường minh <code>connection_limit</code> + <code>pool_timeout</code> ở <strong>Prisma</strong> (không phó mặc công thức theo CPU host trong Docker) và <code>maximum-pool-size</code> + <code>connection-timeout</code> ngắn (<code>2&ndash;5 s</code>, đừng để <code>30 s</code>) + <code>open-in-view: false</code> ở <strong>HikariCP / Spring Boot</strong> — kể cả khi bật Java 21 Virtual Threads.</li>
  <li>Pool mở lười che giấu cấu hình vượt trần lúc vắng khách rồi nổ lỗi <code>PG 53300</code> kèm chia suất lệch khi đột biến (Demo 2); luôn giữ chặt <code>(N_dinh &times; pool) + worker + dự phòng &lt;= max_connections &minus; superuser_reserved</code> và gắn <code>application_name</code> cho mọi dịch vụ.</li>
  <li>Chỉ thêm <strong>PgBouncer</strong> (<code>pool_mode = transaction</code>) khi nhiều pod/microservice/serverless đã thu nhỏ pool mà tổng vẫn vượt trần — nhớ Demo 3 chứng minh PgBouncer cứu 60 client trên 10 backend PG (<code>p95 = 0,89 ms</code>), nhưng <strong>không</strong> cứu được giao dịch gọi API ngoài lâu (<code>p95</code> tệ hơn <code>156,9 lần</code>) hay truy vấn thiếu index đốt CPU DB (<code>p95</code> tệ hơn <code>44,2 lần</code>).</li>
  <li>Sang <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-5-phan-trang-khoa">Bài 8.5 — Phân trang, khoá và tranh chấp ghi</a>, bạn sẽ đo sự khác biệt giữa <code>OFFSET</code> lớn với keyset pagination và đo tranh chấp khoá trên dòng nóng dưới tải.</li>
</ul>

<a class="link-card" href="https://github.com/brettwooldridge/HikariCP/wiki/About-Pool-Sizing" target="_blank" rel="noopener">
  <span class="lc-ico">🧵</span>
  <span class="lc-body"><span class="lc-title">HikariCP Wiki — About Pool Sizing</span><span class="lc-sub">Bài giải thích kinh điển vì sao connection pool nhỏ đánh bại pool lớn, chi phí chuyển ngữ cảnh CPU và công thức khởi điểm.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức PostgreSQL</span><span class="lc-sub">Tham chiếu về max_connections, superuser_reserved_connections, pg_stat_activity, statement_timeout và idle_in_transaction_session_timeout.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/pgbench.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Tài liệu PostgreSQL — pgbench</span><span class="lc-sub">Hướng dẫn chính thức quét độ đồng thời (-c) và số luồng (-j) để tìm điểm gãy thông lượng trên chính máy chủ PostgreSQL của bạn.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/message/12721/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Báo cáo sự cố AWS — us-east-1 (07/12/2021)</span><span class="lc-sub">Sự cố thực tế cho thấy một thao tác tự động mở rộng dung lượng có thể kích hoạt tải bất thường làm nghẽn tầng phía sau.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">GitLab Postmortem — Sự cố CSDL ngày 31/01/2017</span><span class="lc-sub">Sự cố quá tải CSDL thật trên production nhấn mạnh tầm quan trọng của khoảng trống an toàn và quyền truy cập khẩn cấp cho người trực.</span></span>
</a>
</div>
`,
    },
    {
      title: "8.5 — Pagination, locks and write contention|||8.5 — Phân trang, khoá và tranh chấp ghi",
      slug: "perf-8-5-phan-trang-khoa",
      type: "LESSON",
      isFreePreview: true,
      description: "Đo thực tế OFFSET sâu vs keyset pagination và deferred join trên PostgreSQL 14 (300.000 dòng), tái hiện tranh chấp ghi trên dòng nóng kèm soi trực tiếp pg_locks và pg_stat_activity khi đang chịu tải, rồi giải cứu bằng chia shard, gom ghi Redis và hàng đợi worker.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 8 &middot; Lesson 8.5 &middot; The database under load</span>
<h2>Deep OFFSET burns CPU for rows you throw away, and one hot row turns a 10-core database into a single-file queue</h2>
<p class="lead">By <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-4-pool">Lesson 8.4</a>, you fixed slow queries with indexes, wiped out N+1 storms, and sized your connection pool by measurement. Yet two classic database patterns can still bring a healthy, well-indexed PostgreSQL server to its knees under real load: <strong>deep <code>OFFSET</code> pagination</strong> on reads and <strong>hot-row write contention</strong> on writes. In this lesson you will measure <code>OFFSET</code> versus <strong>keyset (seek) pagination</strong> and <strong>deferred join</strong> across 300,000 LabFlow log rows — watching keyset deliver <strong>22.5&times; higher RPS</strong>, <strong>21.0&times; lower p95</strong>, and <strong>1,755&times; fewer 8 KB pages read</strong> at row 200,000 (Demo 1) — then hammer a single hot room-counter row under 24 concurrent writers to watch throughput collapse <strong>1,294.6&times;</strong> when 20 ms of work sits inside a transaction, diagnose the live lock chain with <strong><code>pg_stat_activity</code></strong>, <strong><code>pg_locks</code></strong>, and <strong><code>pg_blocking_pids()</code></strong> while catching PostgreSQL&#39;s subtle <code>lock_timeout</code> vs <code>statement_timeout</code> blind spot (Demo 2), and rescue the hot row using <strong>16-way sharding</strong> (<strong>17.0&times;</strong> RPS), <strong>Redis write coalescing</strong> (<strong>79.0&times;</strong> RPS, <strong>1,884&times;</strong> fewer DB writes), and a <strong>Redis queue + <code>UNNEST</code> batch worker</strong> (<strong>46.6&times;</strong> RPS) (Demo 3).</p>

<h3>1. Deep <code>OFFSET</code> vs keyset pagination — and deferred join when page numbers are mandatory (Demo 1)</h3>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/api-design/learn?lessonSlug=api-3-1-offset">API Design 3.1 — Offset pagination and its flaws</a>, <a href="/courses/api-design/learn?lessonSlug=api-3-2-cursor">API Design 3.2 — Cursor pagination done right</a>, and <a href="/courses/prisma-orm/learn?lessonSlug=pr-5-3-sap-xep-phan-trang">Prisma 5.3 — Sorting and pagination that survive</a>: why <code>OFFSET</code> drifts or duplicates rows when new items arrive, how opaque Base64 cursors hide internal columns, and how to tie-break sorting with a unique column like <code>(created_at, id)</code>. Here we do <strong>not</strong> re-teach cursor API design — we <strong>measure the exact CPU, 8 KB buffer page, and tail-latency cost of deep <code>OFFSET</code> under concurrent load</strong>, quantify the hidden tax of <code>SELECT count(*)</code>, and compare both <strong>Keyset</strong> and <strong>Deferred Join</strong> on real PostgreSQL 14.</p></div>

<p><strong>Need a 30-second refresher?</strong> When you ask PostgreSQL for <code>ORDER BY created_at DESC, id DESC LIMIT 20 OFFSET 200000</code>, PostgreSQL does <strong>not</strong> teleport straight to row 200,001. Even with a perfect B-tree index on <code>(created_at DESC, id DESC)</code>, a B-tree does not store row counts per subtree (because MVCC lets different transactions see different live rows!). Therefore, PostgreSQL must walk through <strong>200,020 entries</strong>, fetch heap pages to verify visibility, throw away the first 200,000 rows, and hand you the last 20. By contrast, <strong>keyset pagination</strong> (also called <strong>seek pagination</strong>) passes the last seen boundary <code>WHERE (created_at, id) &lt; (last_ts, last_id)</code>, letting PostgreSQL descend the B-tree directly to row 200,001 in <code>O(log N)</code> time and read only 20 rows.</p>

<p>Think of our <strong>lunchtime pho shop&#39;s paper order book</strong> with 300,000 receipts. Asking for <code>OFFSET 200000 LIMIT 20</code> is telling the cashier: <em>&quot;Start from page 1, count 200,000 receipts out loud one by one, throw all 200,000 aside, and read me the next 20.&quot;</em> Asking with <strong>keyset pagination</strong> is saying: <em>&quot;Open the book straight to receipt timestamp 11:05:12 #100001 and read the next 20 lines.&quot;</em> What if your manager insists on a jump-to-page UI (<em>&quot;Page 1 &middot; 2 &middot; 3 &hellip; 10,000&quot;</em>)? Then <strong>deferred join (late row lookup)</strong> is the compromise: count 200,000 tiny receipt IDs from a thin index slip (<code>Index Only Scan</code>) first, and only pull full bulky receipt folders from the shelf for the final 20 IDs.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">OFFSET 200,000</span><span class="lz-t">Walk &amp; discard 200k rows</span><span class="lz-d">Scans 200,020 index entries + thousands of 8 KB heap pages just to return 20 rows. Cost grows linearly <code>O(OFFSET + LIMIT)</code>.</span></div>
<div class="lz-step"><span class="lz-k">Deferred Join</span><span class="lz-t">Index-only skip, late fetch</span><span class="lz-d">Subquery skips 200,000 IDs inside the thin index (no heap fetches for discarded rows), then joins back for only 20 full rows. Still <code>O(OFFSET)</code>, but far fewer pages.</span></div>
<div class="lz-step"><span class="lz-k">Keyset (Seek)</span><span class="lz-t">Direct B-tree seek</span><span class="lz-d"><code>WHERE (created_at, id) &lt; ($1, $2)</code> jumps straight to the cursor position in ~4&ndash;5 pages whether on page 1 or page 12,500 — true <code>O(log N + LIMIT)</code>!</span></div>
</div>

<p>Let us measure all three on real <strong>PostgreSQL 14</strong>! Demo 1 seeds <code>lab_activity_logs</code> with <strong>300,000 realistic rows</strong> (73 MB table, 9,256 kB composite index on <code>(created_at DESC, id DESC)</code>), warms the buffer cache so disk I/O noise is excluded, runs <code>EXPLAIN (ANALYZE, BUFFERS)</code> from depth <code>0</code> down to <code>250,000</code>, measures the hidden tax of <code>SELECT count(*)</code>, and then fires <strong>24 concurrent HTTP clients</strong> (closed model, 1.4 s each, <code>pool=12</code>) hitting the exact same 20 rows (<code>id 100000..99981</code>) at depth <code>200,000</code> while reading <code>pg_stat_statements</code> pages per query. <em>Note: all demos in this lesson require <code>cong-cu/pg-tam.mjs</code> (and Demo 3 also requires <code>cong-cu/redis-tam.mjs</code>) built in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Lesson 0.3 — Building the lab</a>, plus <code>chay/perf-8-5-phan-trang-khoa/pg-wire.mjs</code> in the demo directory.</em></p>

<pre><code class="language-sql"><span class="tok-comment">-- Composite index matching exact ORDER BY direction (crucial for Keyset &amp; Index-Only Scan)</span>
CREATE INDEX idx_activity_created_id ON lab_activity_logs (created_at DESC, id DESC);

<span class="tok-comment">-- 1. Naive OFFSET: PostgreSQL scans &amp; discards 200,000 rows</span>
SELECT id, room_id, actor_id, action, created_at, payload
FROM lab_activity_logs
ORDER BY created_at DESC, id DESC
LIMIT 20 OFFSET 200000;

<span class="tok-comment">-- 2. Deferred Join (Late Row Lookup): skip inside thin index, fetch heap only for 20 IDs</span>
SELECT l.id, l.room_id, l.actor_id, l.action, l.created_at, l.payload
FROM lab_activity_logs l
JOIN (
  SELECT id FROM lab_activity_logs
  ORDER BY created_at DESC, id DESC
  LIMIT 20 OFFSET 200000
) sub ON sub.id = l.id
ORDER BY l.created_at DESC, l.id DESC;

<span class="tok-comment">-- 3. Keyset (Seek) Pagination: row-value comparison jumps straight into the B-tree</span>
SELECT id, room_id, actor_id, action, created_at, payload
FROM lab_activity_logs
WHERE (created_at, id) &lt; (TIMESTAMPTZ &#39;2026-01-03 07:33:22+00&#39;, 100001)
ORDER BY created_at DESC, id DESC
LIMIT 20;</code></pre>

<p>Run Demo 1 locally (~11 seconds):</p>
<pre><code class="language-bash">node chay/perf-8-5-phan-trang-khoa/01-offset-vs-keyset-duoi-tai.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, PostgreSQL 14.19, one run — numbers on your machine will differ):</p>

<div class="out">=== DEMO 1: OFFSET SAU VS KEYSET PAGINATION VS DEFERRED JOIN TREN POSTGRESQL 14 THAT ===
Env: darwin arm64 | Node v26.8.1 | PostgreSQL 14.19 (Homebrew)
Bang lab_activity_logs: 300,000 dong | table=73 MB | index=9256 kB | page_size=20

--- PHAN A: EXPLAIN (ANALYZE, BUFFERS) theo do sau trang (cung du lieu da am trong RAM) ---
Do sau (OFFSET) | OFFSET (ms / trang 8KB)   | Keyset (ms / trang 8KB)   | Deferred Join (ms / trang)
----------------+---------------------------+---------------------------+---------------------------
              0 |   0.03 ms /      4 pg     |   0.02 ms /      4 pg     |   0.07 ms /     90 pg
          10000 |   1.17 ms /    355 pg     |   0.04 ms /      5 pg     |   0.89 ms /    128 pg
         100000 |  12.76 ms /   3512 pg     |   0.05 ms /      4 pg     |   7.44 ms /    473 pg
         250000 |  29.62 ms /   8774 pg     |   0.06 ms /      5 pg     |  21.06 ms /   1047 pg

Chi phi phu &quot;tong so trang&quot;: SELECT count(*) = 31.24 ms (824 trang 8KB) | pg_class.reltuples uoc luong = 300000 (&lt;0.1 ms)

--- PHAN B: TAI DONG THOI (24 client, mo hinh dong, pool=12, 1400ms/cach) tai trang sau 200,000 dong ---
Kiem chung dung cung du lieu: offset=100000..99981 | deferred=100000..99981 | keyset=100000..99981
Chien luoc          |   HTTP RPS |   p50 ms |   p95 ms |   p99 ms |  Trang 8KB / truy van
--------------------+------------+----------+----------+----------+----------------------
OFFSET 200,000      |      478.9 |    48.32 |    68.23 |    78.59 |                7020.0
Deferred Join       |      816.2 |    24.85 |    53.11 |    86.86 |                 850.1
Keyset (Seek)       |    10782.0 |     2.08 |     3.25 |     5.66 |                   4.0

=&gt; Keyset vs OFFSET 200,000: RPS cao hon 22.5x, p95 nhanh hon 21.0x!
=&gt; Deferred Join vs OFFSET 200,000: RPS cao hon 1.7x (van O(N), dung khi UI bat buoc so trang).</div>

<p>Read those numbers carefully — they reveal <strong>three lessons</strong> that never show up on a 50-row dev database:</p>
<ol>
  <li><strong><code>OFFSET</code> looks innocent on page 1 (<code>0.03 ms / 4 pg</code>) and explodes at depth:</strong> at <code>OFFSET 250,000</code>, a single query reads <strong>8,774 pages</strong> (~70 MB of RAM!) and takes <code>29.62 ms</code> — <strong>493&times; slower</strong> and <strong>1,755&times; more buffer pages</strong> than Keyset (<code>0.06 ms / 5 pg</code>) even when the entire table fits in RAM! Under 24 concurrent clients at <code>OFFSET 200,000</code>, throughput collapses from <strong>10,782.0 RPS</strong> (Keyset, <code>p95 = 3.25 ms</code>, <code>4.0 pg/query</code>) down to <strong>478.9 RPS</strong> (<code>p95 = 68.23 ms</code>, <code>7,020.0 pg/query</code>) — a <strong>22.5&times; throughput crash</strong>!</li>
  <li><strong>Deferred Join helps when UX insists on numbered pages, but is still <code>O(N)</code>:</strong> it slashed buffer pages <strong>8.3&times;</strong> (<code>7,020 &rarr; 850.1 pg</code>) and lifted RPS <strong>1.7&times;</strong> (<code>478.9 &rarr; 816.2 RPS</code>) because the inner subquery did an Index-Only Scan without touching wide heap pages — yet it still trailed Keyset by <strong>13&times;</strong>. Use Deferred Join only with a strict cap (e.g. max page 100) for admin tables that truly require page numbers; use Keyset for feeds, logs, notifications, and infinite scroll.</li>
  <li><strong>The hidden <code>COUNT(*)</code> tax:</strong> notice <code>SELECT count(*)</code> alone cost <strong><code>31.24 ms</code> (824 pages)</strong> — MORE expensive than even <code>OFFSET 250,000</code>! Many teams migrate to Keyset pagination and then ruin their own victory by running <code>SELECT count(*)</code> on every page to display <em>&quot;Page 1 of 15,000&quot;</em>. Ask for <code>LIMIT 21</code> (i.e. <code>pageSize + 1</code>) to know whether a &quot;Next&quot; button exists (<code>hasMore = rows.length &gt; 20</code>), and use <code>pg_class.reltuples</code> (<code>&lt;0.1 ms</code>) or cached approximate counts when an approximate total is enough.</li>
</ol>

<p>How do you write true keyset pagination in <strong>Prisma</strong> (Node.js) without accidentally falling back to <code>OFFSET</code>? (Illustrative application code — not executed directly in this workspace because <code>@prisma/client</code> is not installed here; the exact underlying SQL ran on PostgreSQL 14 in Demo 1):</p>

<pre><code class="language-typescript"><span class="tok-comment">// Illustrative Node.js / Prisma keyset pagination (not run directly here; SQL measured in Demo 1)</span>
<span class="tok-comment">// Note: Prisma&#39;s built-in &#96;cursor: { id }&#96; needs a unique field (or a compound @@unique) as the</span>
<span class="tok-comment">// cursor; to control the exact (created_at, id) row comparison yourself, use a typed $queryRaw or</span>
<span class="tok-comment">// explicit OR filter matching the composite index (created_at DESC, id DESC):</span>
type ActivityLogRow = {
  id: bigint;
  room_id: number;
  actor_id: number;
  action: string;
  created_at: Date;
  payload: string;
};

async function listActivityLogs(limit: number, cursor?: { createdAt: Date; id: bigint }) {
  const safeLimit = Math.min(Math.max(limit, 1), 100);
  const rows = cursor
    ? await prisma.$queryRaw&lt;ActivityLogRow[]&gt;&#96;
        SELECT id, room_id, actor_id, action, created_at, payload
        FROM lab_activity_logs
        WHERE (created_at, id) &lt; (&#36;{cursor.createdAt}::timestamptz, &#36;{cursor.id})
        ORDER BY created_at DESC, id DESC
        LIMIT &#36;{safeLimit + 1}
      &#96;
    : await prisma.$queryRaw&lt;ActivityLogRow[]&gt;&#96;
        SELECT id, room_id, actor_id, action, created_at, payload
        FROM lab_activity_logs
        ORDER BY created_at DESC, id DESC
        LIMIT &#36;{safeLimit + 1}
      &#96;;
  const hasMore = rows.length &gt; safeLimit;
  const items = hasMore ? rows.slice(0, safeLimit) : rows;
  const last = items[items.length - 1];
  const nextCursor = hasMore ? encodeCursor(last.created_at, last.id) : null;
  return { items, nextCursor, hasMore };
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — mixing sort directions in a tuple comparison <code>(created_at, id) &lt; ($1, $2)</code> or using <code>OFFSET</code> on a table whose index misses the tie-breaker.</strong> In PostgreSQL, row-value comparison <code>(a, b) &lt; ($1, $2)</code> uses a single B-tree index scan cleanly ONLY when both columns share the same direction (both <code>DESC</code> or both <code>ASC</code>) matching the index <code>(a DESC, b DESC)</code>. If you sort <code>ORDER BY created_at DESC, id ASC</code>, a naive <code>(created_at, id) &lt; ($1, $2)</code> returns <em>wrong</em> rows — you must either align the index direction or expand to <code>(created_at &lt; $1 OR (created_at = $1 AND id &gt; $2))</code> and verify with <code>EXPLAIN (ANALYZE, BUFFERS)</code> that PostgreSQL still picks an Index Scan (4&ndash;5 pages) instead of a Seq Scan!</p></div>

<h3>2. Hot-row write contention: when 24 writers fight over one row (Demo 2, Part A)</h3>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/postgresql/learn?lessonSlug=postgresql-11-4-khoa-deadlock">PostgreSQL 11.4 — Row locks, lost updates and deadlocks</a> (and in <a href="/courses/prisma-orm/learn?lessonSlug=pr-7-3-khoa">Prisma 7.3 — Pessimistic, optimistic and advisory locks</a> and <a href="/courses/spring-boot/learn?lessonSlug=sb-7-5-khoa-lac-quan">Spring Boot 7.5 — Optimistic and pessimistic locking</a>): readers never block writers under MVCC (<a href="/courses/postgresql/learn?lessonSlug=postgresql-11-2-mvcc">PostgreSQL 11.2</a>), but <strong>writers DO block writers</strong> on the same row; an <code>UPDATE</code> holds an exclusive row lock until <code>COMMIT</code>/<code>ROLLBACK</code>, not just until the SQL statement ends; and locking multiple rows in opposite orders causes deadlocks. Here we do <strong>not</strong> repeat 2-session account-transfer basics — we <strong>measure what happens to system throughput, p95/p99, MVCC dead tuples, and timeout guards when 24 concurrent requests hammer a single &quot;hot&quot; row under load</strong>.</p></div>

<p><strong>Need a 30-second refresher?</strong> A <strong>hot row (dòng nóng)</strong> is a single database row updated by many concurrent requests at the same time — for example: the remaining seat count of a popular LabFlow room at 07:00 registration opening, the stock counter of a Shopee flash-sale item, the view/like counter of a viral post, or a shared global sequence/wallet balance row. Because PostgreSQL serializes writes to the same row to prevent lost updates, <strong>no matter how many CPU cores or app servers you buy, a single hot row can only be updated by ONE transaction at a time!</strong></p>

<p>Think of a <strong>single checkout register</strong> at a busy supermarket: even if the store has 10 open doors (10 CPU cores) and 24 shoppers rushing in, if every shopper must write their name in the <em>same</em> physical notebook on one desk, they form a single-file line. If each shopper signs and leaves in 0.1 ms, the line moves fast; if each shopper holds the pen for <strong>20 ms</strong> to make a phone call before stepping away (an external HTTP call or slow code inside <code>BEGIN..COMMIT</code>), the theoretical ceiling drops immediately to <code>1,000 ms / 20 ms = 50 shoppers/second</code>, and shopper #24 waits <code>24 &times; 20 ms = 480+ ms</code>!</p>

<p>Demo 2 Part A puts exact numbers on that law on real <strong>PostgreSQL 14</strong> with 24 concurrent writers across five scenarios — and uncovers a subtle PostgreSQL internals trap about <strong><code>lock_timeout</code> vs <code>statement_timeout</code></strong> that catches even experienced backend engineers!</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-8-5-phan-trang-khoa/02-dong-nong-pg-locks.mjs (Part A scenarios excerpt)</span>
<span class="tok-comment">// 1. Cold spread: 24 clients update 500 different rooms (no shared row lock)</span>
<span class="tok-comment">// 2. Hot row (short tx): all 24 clients UPDATE room_id = 1 (auto-commit)</span>
<span class="tok-comment">// 3. Hot row + 20ms work inside BEGIN..COMMIT (simulating webhook/payment/logic in tx)</span>
<span class="tok-comment">// 4. Same + SET LOCAL lock_timeout = &#39;80ms&#39; (watch what happens when each ctid — physical row-version — hop is 20ms!)</span>
<span class="tok-comment">// 5. Same + SET LOCAL statement_timeout = &#39;80ms&#39; (caps TOTAL statement duration -&gt; 57014)</span>
await conn.query(&#39;BEGIN;&#39;);
await conn.query(&quot;SET LOCAL statement_timeout = &#39;80ms&#39;;&quot;);
await conn.query(&#39;UPDATE lab_room_stats SET view_count = view_count + 1, updated_at = now() WHERE room_id = 1;&#39;);
await sleep(20); <span class="tok-comment">// slow app work accidentally placed inside the transaction!</span>
await conn.query(&#39;COMMIT;&#39;);</code></pre>

<p>Run Demo 2 locally (~8 seconds):</p>
<pre><code class="language-bash">node chay/perf-8-5-phan-trang-khoa/02-dong-nong-pg-locks.mjs</code></pre>

<p>Real output of Demo 2 Part A on the authoring machine (macOS arm64, Node v26.8.1, PostgreSQL 14.19, one run — numbers on your machine will differ):</p>

<div class="out">=== DEMO 2: DONG NONG TRANH CHAP GHI &amp; SOI PG_LOCKS / PG_STAT_ACTIVITY KHI CHIU TAI ===
Env: darwin arm64 | Node v26.8.1 | PostgreSQL 14.19 (Homebrew)
Workload: 24 client ghi dong thoi (mo hinh dong, 1200ms/kich ban)

--- PHAN A: SO SANH THONG LUONG &amp; DO TRE KHI TRANH CHAP DONG NONG ---
Kich ban (24 client ghi)        |  Write RPS |   p50 ms |   p95 ms |   p99 ms | OK / 55P03 / 57014
--------------------------------+------------+----------+----------+----------+-------------------
1. Rai deu 500 phong (cold)     |    56199.2 |     0.37 |     0.75 |     1.55 | 67461 /   0 /   0
2. Dong nong room=1 (tx ngan)   |    10059.6 |     1.67 |     6.93 |    11.10 | 12087 /   0 /   0
3. Dong nong + 20ms trong tx    |       43.4 |   360.64 |  1176.97 |  1458.97 |    75 /   0 /   0
4. Them lock_timeout=80ms       |       44.3 |   392.11 |  1199.83 |  1607.52 |    77 /   0 /   0
5. Them statement_timeout=80ms  |       47.3 |    65.69 |    97.15 |    99.71 |    61 /   0 / 311

=&gt; 1 dong nong (tx ngan): thong luong tut 5.6x, p95 tang 9.2x.
=&gt; Them 20ms viec trong BEGIN..COMMIT: thong luong roi xuong 43.4 RPS (tran 1000/20 = 50 RPS, giam 1294.6x), p95 phinh 1569.7x!
=&gt; Bat ngo: lock_timeout=80ms bat 0 loi 55P03 vi moi buoc nhay ctid chi ~20ms; phai ket hop statement_timeout=80ms de cat p95 tu 1177.0ms xuong 97.1ms (311 loi 57014 fail-fast)!
MVCC sau dot ghi: n_tup_upd=79746 | n_tup_hot_upd=79563 (fillfactor=80 giup HOT update) | n_dead_tup=1597</div>

<p>Pause and absorb every single row of that benchmark:</p>
<ul>
  <li><strong>Row 1 vs Row 2 (pure hot-row serialization):</strong> updating 500 distinct rooms hit <strong>56,199.2 Write RPS</strong> (<code>p95 = 0.75 ms</code>). Pointing the exact same 24 clients at <code>room_id = 1</code> immediately cut throughput <strong>5.6&times;</strong> (<code>10,059.6 RPS</code>) and inflated <code>p95</code> <strong>9.2&times;</strong> (<code>6.93 ms</code>) — even with zero work inside the transaction.</li>
  <li><strong>Row 3 (the production killer — work inside <code>BEGIN..COMMIT</code>):</strong> adding just <strong>20 ms</strong> of application delay while holding the row lock crushed throughput from <code>56,199.2 RPS</code> down to <strong><code>43.4 RPS</code></strong> (a <strong>1,294.6&times; collapse</strong>, pinned just below the mathematical ceiling <code>1,000 ms / 20 ms = 50 RPS</code>!) and exploded <code>p95</code> <strong>1,569.7&times;</strong> to <strong><code>1,176.97 ms</code></strong>!</li>
  <li><strong>Row 4 vs Row 5 (the PostgreSQL <code>lock_timeout</code> surprise!):</strong> why did <code>lock_timeout = &#39;80ms&#39;</code> throw <strong>ZERO</strong> <code>55P03</code> errors even while requests waited <code>1,199.83 ms</code>?! Because PostgreSQL resets the <code>lock_timeout</code> timer on <em>each individual lock acquisition</em>. On a busy hot row whose holders commit every 20 ms, each <code>UPDATE</code> under MVCC creates a brand-new row version with a new <strong><code>ctid</code></strong> (the physical <code>(page, offset)</code> address of a tuple version inside a PostgreSQL table file, e.g. <code>(14,131)</code>). Each commit wakes waiters to hop onto the next <code>ctid</code>&#39;s lock (~20 ms &lt; 80 ms per hop!), resetting the timer every time so <code>lock_timeout = &#39;80ms&#39;</code> never fires! Adding <strong><code>statement_timeout = &#39;80ms&#39;</code></strong> bounded total statement duration, slashing <code>p95</code> from <strong><code>1,177.0 ms</code> down to <code>97.15 ms</code></strong> with <code>311</code> clean fail-fast <code>57014</code> cancellations. Meanwhile, as you will see in Part B, <code>lock_timeout = &#39;80ms&#39;</code> <em>does</em> fire immediately (<code>55P03</code>) when a single slow blocker holds a lock for &gt; 80 ms. <strong>In production, always set BOTH <code>lock_timeout</code> AND <code>statement_timeout</code> (plus <code>idle_in_transaction_session_timeout</code>)!</strong></li>
  <li><strong>Bonus MVCC check (<code>HOT updates</code>):</strong> notice <code>n_tup_upd = 79,746</code> and <code>n_tup_hot_upd = 79,563</code> (<strong>99.8% Heap-Only Tuple updates!</strong>). Because we created <code>lab_room_stats</code> with <code>WITH (fillfactor = 80)</code> (leaving 20% free space on each 8 KB page) and did <strong>not</strong> create an index on the frequently-updated <code>view_count</code> / <code>updated_at</code> columns, PostgreSQL reused space on the same heap page without rewriting indexes — keeping dead-tuple bloat tiny (see <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-3-vacuum-bloat">PostgreSQL 14.3 — VACUUM, autovacuum and bloat</a>).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — relying solely on <code>lock_timeout</code> to cap tail latency on a hot row, or indexing a hot counter column.</strong> Demo 2 proved two real-world surprises: (1) If 50 fast transactions each hold a hot row for 20 ms, a waiter can queue for 1,000+ ms without ever tripping <code>lock_timeout = &#39;80ms&#39;</code> because each individual tuple-lock hop lasts only 20 ms — you MUST pair <code>lock_timeout</code> with <code>statement_timeout</code>! (2) Putting a B-tree index on a hot counter like <code>view_count</code> or <code>updated_at</code> disables PostgreSQL&#39;s <strong>HOT (Heap-Only Tuple)</strong> optimization, forcing every single increment to write new index entries and triggering rapid table &amp; index bloat.</p></div>

<h3>3. Diagnosing live lock chains under load: <code>pg_stat_activity</code>, <code>pg_locks</code>, and <code>pg_blocking_pids()</code> (Demo 2, Part B)</h3>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-4-giam-sat">PostgreSQL 14.4 — Monitoring: answering &quot;why is it slow?&quot;</a>: the meaning of <code>active</code>, <code>idle</code>, and <code>idle in transaction</code> in <code>pg_stat_activity</code>, plus <code>pg_cancel_backend(pid)</code> vs <code>pg_terminate_backend(pid)</code>. Here we go deeper: <strong>joining <code>pg_stat_activity</code>, <code>pg_locks</code>, and <code>pg_blocking_pids()</code> while traffic is actively piled up on a hot row</strong> so you can distinguish the root blocker from innocent waiters and read <code>Lock/transactionid</code> vs <code>Lock/tuple</code> in seconds.</p></div>

<p>When your Grafana dashboard suddenly shows API <code>p95</code> rocketing from 15 ms to 12 seconds while DB CPU sits strangely <em>low</em> (say 12%), your database is probably not computing — it is <strong>waiting on locks</strong>. Run this diagnostic query immediately against PostgreSQL to expose the entire lock chain:</p>

<pre><code class="language-sql"><span class="tok-comment">-- Live lock-chain diagnostic query: joins pg_stat_activity + pg_locks + pg_blocking_pids()</span>
SELECT
  a.pid,
  a.application_name AS app,
  a.state,
  COALESCE(a.wait_event_type || &#39;/&#39; || a.wait_event, &#39;-&#39;) AS wait_ev,
  pg_blocking_pids(a.pid) AS blocked_by,
  l.locktype,
  l.mode,
  l.granted,
  round(extract(epoch FROM now() - a.state_change) * 1000)::int AS wait_ms,
  left(regexp_replace(a.query, &#39;[[:space:]]+&#39;, &#39; &#39;, &#39;g&#39;), 38) AS sql_head
FROM pg_stat_activity a
LEFT JOIN pg_locks l
  ON l.pid = a.pid
 AND (NOT l.granted OR l.locktype = &#39;transactionid&#39;)
<span class="tok-comment">-- Note: LIKE &#39;api-%&#39; only filters Demo 2&#39;s sessions. On a real DB (Prisma/Express/JDBC), replace</span>
<span class="tok-comment">-- the WHERE clause below with (adding the IN subquery also includes the root blocker itself):</span>
<span class="tok-comment">--   WHERE a.pid &lt;&gt; pg_backend_pid() AND a.backend_type = &#39;client backend&#39;</span>
<span class="tok-comment">--     AND (a.wait_event_type = &#39;Lock&#39; OR cardinality(pg_blocking_pids(a.pid)) &gt; 0</span>
<span class="tok-comment">--          OR a.pid IN (SELECT unnest(pg_blocking_pids(pid)) FROM pg_stat_activity))</span>
WHERE a.application_name LIKE &#39;api-%&#39;
ORDER BY a.application_name;</code></pre>

<p>In Demo 2 Part B, one session (<code>api-checkout-slow</code>) runs <code>BEGIN; UPDATE lab_room_stats ... WHERE room_id = 1;</code> and pauses without committing, while four other sessions (<code>api-checkin-1..4</code>, with <code>api-checkin-4</code> setting <code>lock_timeout = &#39;80ms&#39;</code>) try to update the same row. Here is the <strong>exact live snapshot</strong> captured 130 ms into the lock pileup (along with PostgreSQL&#39;s automatic <code>log_lock_waits = on</code> log lines):</p>

<div class="out">--- PHAN B: SOI TRUC TIEP PG_STAT_ACTIVITY + PG_LOCKS + PG_BLOCKING_PIDS() LUC DANG KHOA ---
pid | app | state | wait_ev | blocked_by | locktype | mode | granted | wait_ms | sql_head
54625 | api-checkin-1 | active | Lock/transactionid | {54624} | transactionid | ShareLock | f | 173 | UPDATE lab_room_stats SET view_count =
54625 | api-checkin-1 | active | Lock/transactionid | {54624} | transactionid | ExclusiveLock | t | 173 | UPDATE lab_room_stats SET view_count =
54626 | api-checkin-2 | active | Lock/tuple | {54625} | tuple | ExclusiveLock | f | 169 | UPDATE lab_room_stats SET view_count =
54626 | api-checkin-2 | active | Lock/tuple | {54625} | transactionid | ExclusiveLock | t | 169 | UPDATE lab_room_stats SET view_count =
54627 | api-checkin-3 | active | Lock/tuple | {54625,54626} | transactionid | ExclusiveLock | t | 166 | UPDATE lab_room_stats SET view_count =
54627 | api-checkin-3 | active | Lock/tuple | {54625,54626} | tuple | ExclusiveLock | f | 166 | UPDATE lab_room_stats SET view_count =
54631 | api-checkin-4 | idle | Client/ClientRead | {} |  |  |  | 80 | ROLLBACK;
54624 | api-checkout-slow | idle in transaction | Client/ClientRead | {} | transactionid | ExclusiveLock | t | 175 | UPDATE lab_room_stats SET view_count =

=&gt; Khi 1 blocker giu khoa &gt; 80ms, api-checkin-4 (dat lock_timeout=&#39;80ms&#39;) thoat ngay: 55P03: PG 55P03: canceling statement due to lock timeout

--- LOG TU DONG TU log_lock_waits=on (deadlock_timeout=50ms) ---
2026-12-28 01:13:33.921 +07 [54625] LOG:  process 54625 still waiting for ShareLock on transaction 80807 after 50.875 ms
2026-12-28 01:13:33.926 +07 [54626] LOG:  process 54626 still waiting for ExclusiveLock on tuple (14,131) of relation 16384 of database 14225 after 51.694 ms</div>

<p>Read that live snapshot like a seasoned SRE — every column tells part of the story:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Root Blocker: <code>pid 54624</code> (<code>api-checkout-slow</code>)</div><div class="lz-nsub"><code>state = idle in transaction</code>, <code>blocked_by = {}</code> (blocked by NOBODY!), holding <code>transactionid / ExclusiveLock (granted = t)</code> for 175 ms. It ran an <code>UPDATE</code> and then sat waiting on app code instead of committing!</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">First Waiter: <code>pid 54625</code> (<code>api-checkin-1</code>)</div><div class="lz-nsub"><code>wait_ev = Lock/transactionid</code>, <code>blocked_by = {54624}</code>, waiting for <code>ShareLock</code> (<code>granted = f</code>) on the blocker&#39;s transaction ID to know whether <code>54624</code> commits or rolls back.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Cascading Waiters: <code>pid 54626</code> &amp; <code>54627</code> (<code>api-checkin-2, 3</code>)</div><div class="lz-nsub"><code>wait_ev = Lock/tuple</code>, <code>blocked_by = {54625}</code> and <code>{54625,54626}</code>! PostgreSQL serializes multiple concurrent waiters for the same row via an internal <code>tuple</code> ExclusiveLock queue behind Waiter #1.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Fail-Fast Survivor: <code>pid 54631</code> (<code>api-checkin-4</code>)</div><div class="lz-nsub">Had <code>SET LOCAL lock_timeout = &#39;80ms&#39;</code>. Because a <em>single</em> blocker held the lock past 80 ms, it bailed out cleanly with <code>SQLSTATE 55P03</code> and rolled back — freeing its connection pool slot instead of hanging!</div></div></div>
</div>

<p><strong>Operational rule during an incident:</strong> NEVER kill the waiters (<code>54625</code>, <code>54626</code>, <code>54627</code>) — new waiters will immediately take their place! Follow <code>pg_blocking_pids(pid)</code> up the tree until you find the root PID with <strong><code>blocked_by = {}</code></strong> (here <code>54624</code>). If its state is <code>active</code>, try <code>SELECT pg_cancel_backend(54624);</code> first; if it is stuck <code>idle in transaction</code> (as <code>54624</code> is!), <code>pg_cancel_backend</code> has no running query to cancel — you must run <code>SELECT pg_terminate_backend(54624);</code> (or let <code>idle_in_transaction_session_timeout</code> terminate it automatically!). And turn on <strong><code>log_lock_waits = on</code></strong> in <code>postgresql.conf</code> from day one so every lock wait longer than <code>deadlock_timeout</code> (default 1 s) leaves forensic proof in your PostgreSQL logs!</p>

<h3>4. Breaking write contention: sharding, write coalescing, and async queues (Demo 3)</h3>

<p>Tuning timeouts and killing blockers stops the bleeding, but it does <strong>not</strong> raise the physical ceiling of a single row. When real traffic genuinely needs thousands of writes per second to the same logical entity (LabFlow check-in counts, room popularity counters, IoT telemetry bursts, flash-sale analytics), you must <strong>redesign how writes reach PostgreSQL</strong>. There are three battle-tested architectural patterns — each with a clear durability vs latency trade-off:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1. Sharded Counters (PG)</span><span class="lz-v">Split 1 hot row into <code>K</code> rows (e.g. <code>16</code> shards keyed by <code>(room_id, shard_id)</code>). Each request updates a random/round-robin shard. Reads use <code>SUM(view_count)</code>. <strong>100% ACID durable inside Postgres</strong>, zero extra infra, cuts lock contention <code>K&times;</code>!</span></div>
<div class="lz-layer"><span class="lz-k">2. Write Coalescing (Redis &rarr; PG)</span><span class="lz-v">Increment an atomic counter in Redis RAM (<code>INCR</code> / <code>HINCRBY</code>) and flush the accumulated delta to PostgreSQL in <strong>1 single <code>UPDATE</code></strong> every 100 ms&ndash;5 s using an atomic Lua swap. Turns 26,000 DB updates into ~14! Trade-off: up to 1 flush window of counts can be lost if Redis crashes without AOF.</span></div>
<div class="lz-layer"><span class="lz-k">3. Async Queue + Batch Worker</span><span class="lz-v">When every write carries a distinct payload (check-in logs, audit trails, booking confirmations, emails — not just a counter), push to a queue (returning HTTP <code>202 Accepted</code>) and let background workers drain batches of 100 events into <strong>1 SQL <code>INSERT ... SELECT * FROM unnest(...)</code></strong>. You will study production queues (BullMQ, retries, idempotency, dead-letter queues) in depth in <a href="/courses/background-jobs">Queues &amp; Background Jobs</a> (and streaming logs in <a href="/courses/kafka">Apache Kafka</a>).</span></div>
</div>

<p>Let us measure all three fixes side by side against the exact same baseline on real <strong>PostgreSQL 14 + Redis 8.2.2</strong>! Demo 3 runs an HTTP server handling <strong>32 concurrent <code>POST</code> clients</strong> (1.4 s per strategy). In Baseline and Sharded modes, each request runs a realistic transaction holding a row lock for ~3 ms (simulating check-in validation + counter increment inside <code>BEGIN..COMMIT</code>). In Coalesced mode, the API increments Redis RAM and a background timer atomically pops the delta via Lua and flushes every 100 ms. In Queued mode, the API pushes events to a Redis list (<code>202 Accepted</code>) while a worker pulls batches of 100 events and persists them in one PostgreSQL <code>UNNEST</code> statement. Finally, Demo 3 queries PostgreSQL to verify <strong>100% exact row/count conservation</strong> across all four strategies!</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-8-5-phan-trang-khoa/03-gom-ghi-hang-doi.mjs (core optimization handlers)</span>
<span class="tok-comment">// Requires cong-cu/pg-tam.mjs and cong-cu/redis-tam.mjs from Lesson 0.3 (perf-0-3-cai-lab)</span>

<span class="tok-comment">// Strategy 2: Atomic Lua pop + single coalesced UPDATE every 100ms</span>
const POP_DELTA_LUA = &#96;
  local v = redis.call(&#39;GET&#39;, KEYS[1])
  if not v or tonumber(v) == 0 then return 0 end
  redis.call(&#39;DEL&#39;, KEYS[1])
  return tonumber(v)
&#96;;
const delta = Number(await redis.eval(POP_DELTA_LUA, 1, &#39;labflow:room:2:views&#39;));
if (delta &gt; 0) {
  await pool.query(&#96;UPDATE lab_room_views SET view_count = view_count + &#36;{delta} WHERE room_id = 2;&#96;);
}

<span class="tok-comment">// Strategy 3: Queue worker draining up to 100 events into ONE SQL UNNEST INSERT</span>
const raw = await redis.lpop(&#39;labflow:queue:checkins&#39;, 100);
if (!raw || raw.length === 0) return;
const roomIds = [];
const userIds = [];
const tsList = [];
for (const item of raw) {
  const [r, u, t] = item.split(&#39;:&#39;); <span class="tok-comment">// payload pushed as &quot;roomId:userId:timestampMs&quot;</span>
  roomIds.push(Number(r));
  userIds.push(Number(u));
  tsList.push(Number(t));
}
await pool.query(&#96;
  INSERT INTO lab_checkin_events (room_id, user_id, created_ms)
  SELECT * FROM unnest(
    ARRAY[&#36;{roomIds.join(&#39;,&#39;)}]::int[],
    ARRAY[&#36;{userIds.join(&#39;,&#39;)}]::int[],
    ARRAY[&#36;{tsList.join(&#39;,&#39;)}]::bigint[]
  );
&#96;);</code></pre>

<p>Run Demo 3 locally (~8 seconds):</p>
<pre><code class="language-bash">node chay/perf-8-5-phan-trang-khoa/03-gom-ghi-hang-doi.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, PostgreSQL 14.19, Redis 8.2.2, one run — numbers on your machine will differ):</p>

<div class="out">=== DEMO 3: GIAI CUU DONG NONG — SHARDING, GOM GHI REDIS VA HANG DOI WORKER ===
Env: darwin arm64 | Node v26.8.1 | PostgreSQL 14.19 (Homebrew) | Redis 8.2.2
Workload: 32 client HTTP POST dong thoi (mo hinh dong, 1400ms/cach; tx truc tiep/shard co 3ms viec)

Chien luoc                      |   HTTP RPS |   p50 ms |   p95 ms |   p99 ms | So lenh ghi PG | Luu du?
--------------------------------+------------+----------+----------+----------+----------------+--------
0. Truc tiep 1 dong (Baseline)  |      238.3 |   113.11 |   256.24 |   342.21 |            363 | 363/363
1. Chia 16 shard trong PG       |     4044.4 |     7.85 |     9.81 |    12.62 |           5707 | 5707/5707
2. Gom ghi Redis -&gt; flush 100ms |    18825.4 |     1.60 |     2.11 |     3.50 |             14 | 26372/26372
3. Hang doi Redis -&gt; UNNEST 100 |    11115.6 |     2.04 |     5.51 |    12.70 |            485 | 15599/15599

=&gt; Chia 16 shard PG: RPS tang 17.0x, p95 giam 26.1x (van ben vung 100% trong PG).
=&gt; Gom ghi Redis + flush: RPS tang 79.0x, giam so cau UPDATE vao PG tu 26372 xuong 14 lenh (1884x it ghi hon!).
=&gt; Hang doi Redis + Worker UNNEST: RPS tang 46.6x, ghi tron 15599 su kien rieng chi bang 485 cau INSERT!</div>

<p>Look at that before-and-after table and pick the right tool for your business rule:</p>

<table>
<thead>
<tr><th>Strategy</th><th>Measured RPS &amp; p95 (Demo 3)</th><th>PG Writes</th><th>Durability &amp; Consistency</th><th>Best Fit</th></tr>
</thead>
<tbody>
<tr>
  <td><strong>0. Direct single row</strong></td>
  <td>238.3 RPS &middot; <code>256.24 ms</code></td>
  <td>363</td>
  <td>Strong ACID, immediate read</td>
  <td>Low-traffic updates (&lt;50 writes/s/row), strict financial balance</td>
</tr>
<tr>
  <td><strong>1. 16-shard counter (PG)</strong></td>
  <td><strong>4,044.4 RPS (17.0&times;)</strong> &middot; <strong><code>9.81 ms</code> (26.1&times;)</strong></td>
  <td>5,707</td>
  <td><strong>Strong ACID</strong>, exact sum on read</td>
  <td>High-rate counters/quotas that CANNOT lose a single committed increment</td>
</tr>
<tr>
  <td><strong>2. Redis coalescing &rarr; flush</strong></td>
  <td><strong>18,825.4 RPS (79.0&times;)</strong> &middot; <strong><code>2.11 ms</code> (121.4&times;)</strong></td>
  <td><strong>14 (1,884&times; less!)</strong></td>
  <td>Eventual (100 ms lag), small window risk if Redis dies</td>
  <td>Page views, likes, lesson progress pings, non-financial metrics</td>
</tr>
<tr>
  <td><strong>3. Queue + <code>UNNEST</code> worker</strong></td>
  <td><strong>11,115.6 RPS (46.6&times;)</strong> &middot; <strong><code>5.51 ms</code> (46.5&times;)</strong></td>
  <td><strong>485</strong> (for 15,599 rows!)</td>
  <td>Eventual (async <code>202 Accepted</code>); durable with BullMQ + retries</td>
  <td>IoT telemetry, audit events, notification/booking pipelines (<a href="/courses/background-jobs">/courses/background-jobs</a>)</td>
</tr>
</tbody>
</table>

<p><strong>Crucial caveat for strict inventory (like the last seat in LabFlow or the last item in a flash sale):</strong> you CANNOT use eventual Redis write-behind if overselling is forbidden! Instead, either keep the reservation transaction ultra-short (zero external calls inside <code>BEGIN..COMMIT</code> — move payment/email to <a href="/courses/background-jobs">Queues &amp; Background Jobs</a>), use atomic Redis <code>DECR</code> with a pre-allocated quota + asynchronous DB settlement, or shard seat inventory into individual seat rows (<code>seat_id = 1..50</code>) so two students book different rows instead of fighting over one <code>rooms.remaining_seats</code> row!</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — non-atomic &quot;GET then SET 0&quot; when flushing coalesced counters from Redis.</strong> If your flusher runs <code>const delta = await redis.get(key)</code>, writes <code>UPDATE ... + delta</code> to PostgreSQL, and THEN calls <code>await redis.del(key)</code>, every single <code>INCR</code> that arrived during those 2 milliseconds between <code>GET</code> and <code>DEL</code> is <strong>silently erased forever</strong>! Always swap/pop atomically (using a Lua script like <code>POP_DELTA_LUA</code> in Demo 3, or <code>GETSET</code> / <code>RENAME</code> to a processing key) — and if the PostgreSQL flush fails, add <code>delta</code> back with <code>INCRBY</code> so no counts vanish.</p></div>

<h3>5. What if&hellip;? Attacker angle and real-world incidents</h3>

<ul>
  <li><strong>What if a scraper or attacker sends <code>GET /api/logs?page=50000&amp;limit=20</code> in a loop? (Deep-<code>OFFSET</code> Amplification DoS):</strong> Remember Demo 1 — one innocent-looking 100-byte HTTP request with <code>OFFSET 200,000</code> forced PostgreSQL to scan <strong>7,020 pages</strong> (~56 MB!) and slashed throughput <strong>22.5&times;</strong>. An attacker does not need a massive botnet to take down your VPS: just 20 concurrent requests cycling deep pages can pin PostgreSQL CPU at 100% and starve legitimate users! <em>Defense:</em> replace public <code>OFFSET</code> with opaque keyset cursors; if an endpoint must keep <code>page</code>, hard-cap <code>offset &lt;= 2000</code> (return <code>400 Bad Request</code> beyond that), cap <code>limit &lt;= 100</code>, add per-IP rate limiting (you will study traffic defense in depth in <a href="/courses/ddos-protection">/courses/ddos-protection</a>), and enforce <code>statement_timeout</code>.</li>
  <li><strong>What if an attacker intentionally holds hot-row locks open? (Lock-Pinning / Inventory Starvation):</strong> If your booking API opens a transaction, locks a hot room row, and then calls a slow or attacker-controlled webhook/callback before committing, just 1&ndash;5 slow connections can lock out every legitimate student trying to book that room! <em>Defense:</em> never perform network calls, file I/O, or user-controlled work inside <code>BEGIN..COMMIT</code>; set <code>lock_timeout</code> (e.g. <code>2s</code>), <code>statement_timeout</code> (e.g. <code>5s</code>), and <code>idle_in_transaction_session_timeout</code> (e.g. <code>10s</code>) on the app DB role; and offload side effects to <a href="/courses/background-jobs">/courses/background-jobs</a>.</li>
  <li><strong>Real incident — Ticketmaster Eras Tour presale (15/11/2022):</strong> When demand for Taylor Swift presale tickets surged simultaneously onto a bounded pool of hot event/seat inventory, extreme concurrency and contention overwhelmed the ticketing platform and caused widespread queues and failures. <em>Lesson:</em> no single hot row or single synchronous checkout path can absorb flash-sale spikes directly — you need waiting rooms, asynchronous queues, and partitioned inventory rows.</li>
  <li><strong>Real engineering case — Discord (06/03/2023):</strong> In their official post <em>&quot;How Discord Stores Trillions of Messages&quot;</em>, Discord described building Rust &quot;data services&quot; in front of their database with <strong>request coalescing</strong> (combining duplicate concurrent requests for the same hot channel/partition into a single database trip) alongside migrating from 177 Cassandra nodes to 72 ScyllaDB nodes — cutting read p99 from <code>40&ndash;125 ms</code> to <code>15 ms</code> and write p99 from <code>5&ndash;70 ms</code> to <code>5 ms</code>. <em>Lesson:</em> absorbing hot-key traffic in a coalescing/buffering layer before it hits storage yields order-of-magnitude tail-latency wins.</li>
</ul>

<div class="note-ct"><strong>Real connection to cuongthai.com:</strong> Remember from our operational notes that Cloudflare cuts any origin HTTP request exceeding <strong>~100&ndash;125 seconds</strong> with <code>HTTP 524</code>. If a forgotten <code>idle in transaction</code> or a slow migration locks a hot table on our 6 GB VPS, queued Express requests will sit waiting until Cloudflare terminates them with <code>524</code> — even while Express itself looks alive! Notice also how CT Work handles concurrent AI agents claiming tasks: instead of holding a long PostgreSQL row lock while an agent thinks, it uses a short-lived <strong>lease + heartbeat</strong> row updated briefly, with a 60-second sweeper marking expired leases as <code>Blocked</code> — the exact right way to avoid holding DB locks across slow work.</div>

<h3>6. How companies do this in production</h3>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Seed staging with production-scale row counts before load testing</div><div class="lz-nsub">A 500-row staging table makes <code>OFFSET 20</code> and <code>SELECT count(*)</code> look instantaneous (<code>0.1 ms</code>). Before approving a release, seed staging to production-like cardinality (100k&ndash;10M rows), define SLO pass/fail criteria (e.g. <code>p95 &lt; 100 ms</code> on deep pages and hot writes), and run scheduled load tests with advance notice.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Turn on lock forensics &amp; guardrails on day one</div><div class="lz-nsub">Enable <code>log_lock_waits = on</code> in <code>postgresql.conf</code>, and set role-level defaults on the app user: <code>lock_timeout = &#39;2s&#39;</code>, <code>statement_timeout = &#39;5s&#39;</code>, and <code>idle_in_transaction_session_timeout = &#39;10s&#39;</code>. Alert when blocked sessions in <code>pg_stat_activity</code> stay &gt; 0 for over 10 seconds.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Protect DDL migrations with <code>lock_timeout</code> + retry</div><div class="lz-nsub">Even a &quot;fast&quot; <code>ALTER TABLE</code> requests an <code>ACCESS EXCLUSIVE</code> lock. If one long <code>SELECT</code> is running, the <code>ALTER TABLE</code> waits — and <em>every subsequent <code>SELECT</code> and <code>UPDATE</code> queues behind the waiting <code>ALTER TABLE</code></em>, freezing the entire app! Always wrap migrations in <code>SET lock_timeout = &#39;2s&#39;</code> and retry with backoff if it fails, and use <code>CREATE INDEX CONCURRENTLY</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Document before/after numbers and guard CI</div><div class="lz-nsub">Send tech leads a concise before/after performance report (like Demo 1 &amp; Demo 3 tables: RPS, p95, pages/query, PG writes/sec) and add a smoke performance check in CI to reject new unbounded <code>OFFSET</code> endpoints or long transactions before merge.</div></div></div>
</div>

<h3>7. What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] &quot;Why does <code>LIMIT 20 OFFSET 200000</code> get slow even when we already have an index on <code>(created_at DESC, id DESC)</code>, and how do you fix it?&quot;</strong>
    <ul>
      <li><em>Model answer:</em> Because a PostgreSQL B-tree index does not store subtree row counts (due to MVCC visibility rules), so PostgreSQL must walk through all 200,020 entries, check visibility on heap pages, discard the first 200,000 rows, and return only the last 20. In Demo 1 on 300,000 rows, <code>OFFSET 200,000</code> read <strong>7,020 pages/query</strong> at <code>478.9 RPS</code> (<code>p95 = 68.23 ms</code>), whereas switching to <strong>keyset pagination</strong> (<code>WHERE (created_at, id) &lt; ($1, $2) ORDER BY created_at DESC, id DESC LIMIT 20</code>) jumped straight to the cursor in <strong>4.0 pages/query</strong> — delivering <strong>10,782.0 RPS</strong> (<strong>22.5&times; faster</strong>) and <code>p95 = 3.25 ms</code>! Also remove unnecessary <code>SELECT count(*)</code> calls by fetching <code>LIMIT + 1</code> rows to detect <code>hasMore</code>.</li>
      <li><em>Follow-up &quot;Why?&quot;:</em> &quot;What if product managers insist users must be able to click Page 50 directly?&quot; &rarr; Use a <strong>Deferred Join (late row lookup)</strong> so the inner subquery skips rows via an Index-Only Scan without fetching wide heap pages (1.7&times; higher RPS and 8.3&times; fewer pages in Demo 1), AND cap the maximum allowed page number (e.g. page 100) while encouraging filters/search.</li>
      <li><em>Common mistake:</em> Saying &quot;just add an index on <code>created_at</code> and <code>OFFSET</code> will become <code>O(1)</code>&quot; or forgetting to add a unique tie-breaker column like <code>id</code> to the cursor.</li>
    </ul>
  </li>
  <li><strong>[Junior &middot; 1&ndash;2 years] &quot;During a flash sale or lab registration opening, API latency shoots above 1 second while PostgreSQL CPU stays below 15%. What is probably happening and how do you confirm it live?&quot;</strong>
    <ul>
      <li><em>Model answer:</em> Low CPU paired with exploding latency is the classic signature of <strong>lock contention</strong> (most likely a hot row or an unclosed <code>idle in transaction</code> session blocking writers). I immediately run a diagnostic query joining <code>pg_stat_activity</code>, <code>pg_locks</code>, and <code>pg_blocking_pids(pid)</code>, looking for sessions with <code>wait_event_type = &#39;Lock&#39;</code> (<code>Lock/transactionid</code> for the first waiter and <code>Lock/tuple</code> for queued waiters) and tracing <code>blocked_by</code> back to the root blocker whose <code>blocked_by = {}</code> (often sitting <code>idle in transaction</code>).</li>
      <li><em>Follow-up &quot;Why?&quot;:</em> &quot;Once you spot the root blocker sitting <code>idle in transaction</code>, why doesn&#39;t <code>pg_cancel_backend(pid)</code> fix it?&quot; &rarr; Because <code>pg_cancel_backend</code> only cancels an actively running query; an <code>idle in transaction</code> session is waiting on the client, so you must use <code>pg_terminate_backend(pid)</code> (and prevent recurrence with <code>idle_in_transaction_session_timeout</code>).</li>
      <li><em>Common mistake:</em> Restarting the API servers blindly or killing the blocked waiter PIDs instead of tracing <code>pg_blocking_pids()</code> to the root blocker.</li>
    </ul>
  </li>
  <li><strong>[Mid-level] &quot;We set <code>lock_timeout = &#39;80ms&#39;</code> on our hot-row <code>UPDATE</code>, yet under load p95 still hit 1,200 ms with ZERO <code>55P03</code> errors. How is that even possible?&quot;</strong>
    <ul>
      <li><em>Model answer:</em> In PostgreSQL, <code>lock_timeout</code> applies <strong>per individual lock acquisition</strong>, not across the entire statement. When 24 clients queue behind a hot row whose holders commit every 20 ms, each MVCC <code>UPDATE</code> + commit creates a new tuple version with a new <code>ctid</code> (the physical <code>(page, offset)</code> row address), waking waiters to hop onto the next tuple/transaction lock — resetting the <code>lock_timeout</code> timer every 20 ms! Because 20 ms &lt; 80 ms, <code>lock_timeout</code> never triggers even though cumulative wait crosses 1,200 ms (exactly as measured in Demo 2 Scenario 4!). The fix is to pair <strong><code>lock_timeout</code></strong> (catches a single long blocker) with <strong><code>statement_timeout</code></strong> (caps total statement wait, cutting p95 from <code>1,177 ms &rarr; 97 ms</code> in Demo 2 Scenario 5), and remove slow work from inside <code>BEGIN..COMMIT</code>.</li>
      <li><em>Follow-up &quot;Why?&quot;:</em> &quot;Why did setting <code>fillfactor = 80</code> and avoiding an index on <code>view_count</code> matter for that hot table?&quot; &rarr; It enables PostgreSQL <strong>HOT (Heap-Only Tuple)</strong> updates (99.8% in Demo 2), letting Postgres keep new row versions on the same 8 KB page without touching B-tree indexes.</li>
      <li><em>Common mistake:</em> Thinking <code>lock_timeout</code> caps total query latency or raising <code>deadlock_timeout</code> to &quot;fix&quot; lock waits.</li>
    </ul>
  </li>
  <li><strong>[Senior / SRE &middot; 3+ years] &quot;A single room/product counter gets 15,000 increments per second during peak events. Compare sharded counters in PostgreSQL, Redis write coalescing, and an async queue + batch worker — when do you choose each?&quot;</strong>
    <ul>
      <li><em>Model answer:</em> Choose based on <strong>durability requirement</strong> and <strong>payload shape</strong>:
        (1) <strong>Sharded counters in PG</strong> (e.g. 16 shards, <code>17.0&times;</code> higher RPS in Demo 3) when you need <strong>100% ACID durability</strong> inside PostgreSQL and cannot risk losing committed increments if Redis restarts; reads sum the 16 shard rows.
        (2) <strong>Redis write coalescing + periodic atomic Lua flush</strong> (<code>79.0&times;</code> higher RPS and <code>1,884&times;</code> fewer PG writes in Demo 3) when the write is an aggregatable counter (views, likes, telemetry) and losing a few hundred ms of deltas on an ungraceful Redis crash is acceptable.
        (3) <strong>Async queue (e.g. BullMQ/Redis) + <code>UNNEST</code> batch worker</strong> (<code>46.6&times;</code> higher RPS, 15,599 rows in 485 SQL inserts in Demo 3) when every request has a distinct event payload (audit logs, check-in records, orders) that cannot be collapsed into a single integer — accepting HTTP <code>202 Accepted</code> with retries and idempotency handled in the worker.</li>
      <li><em>Follow-up &quot;Why?&quot;:</em> &quot;What happens during a flash sale for the last 5 seats where overselling is strictly illegal?&quot; &rarr; Do not use eventual write-behind; either split inventory into individual seat rows (so buyers lock distinct rows), or atomically reserve quota in Redis (<code>DECR</code> &ge; 0) / ultra-short DB transaction with zero external calls inside <code>BEGIN..COMMIT</code>, pushing payment/email to background jobs.</li>
      <li><em>Common mistake:</em> Using non-atomic <code>GET</code> + <code>DEL</code> in a Redis flusher (silently losing increments between the two commands) or putting payment webhooks inside the inventory lock transaction.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li><strong>Run all three real benchmarks locally</strong> on <code>127.0.0.1</code> (requires <code>cong-cu/pg-tam.mjs</code> and <code>cong-cu/redis-tam.mjs</code> from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Lesson 0.3</a>):<br>
  <code>node chay/perf-8-5-phan-trang-khoa/01-offset-vs-keyset-duoi-tai.mjs</code><br>
  <code>node chay/perf-8-5-phan-trang-khoa/02-dong-nong-pg-locks.mjs</code><br>
  <code>node chay/perf-8-5-phan-trang-khoa/03-gom-ghi-hang-doi.mjs</code></li>
  <li><strong>Verify the <code>O(1)</code> in page depth vs <code>O(N)</code> for <code>OFFSET</code> curve (Demo 1):</strong> Open <code>chay/perf-8-5-phan-trang-khoa/01-offset-vs-keyset-duoi-tai.mjs</code>, temporarily change <code>const DEEP = 200_000;</code> to <code>280_000</code>, re-run, and confirm that <code>OFFSET</code> RPS drops further and pages/query rise linearly (~9,800 pages) while <code>Keyset (Seek)</code> stays pinned at <strong>4.0 pages/query</strong> and nearly identical RPS (constant in page depth, while still <code>O(log N)</code> in total table rows). Restore <code>200_000</code> afterward.</li>
  <li><strong>Tune shard count vs concurrency (Demo 3):</strong> In <code>chay/perf-8-5-phan-trang-khoa/03-gom-ghi-hang-doi.mjs</code>, temporarily change <code>const SHARDS = 16;</code> to <code>4</code>, run Demo 3, and compare Strategy 1&#39;s RPS and <code>p95</code> against <code>SHARDS = 16</code> — notice how throughput scales roughly with shard count until the 20-connection pool becomes the ceiling. Restore <code>SHARDS = 16</code> when finished.</li>
  <li><strong>Log Lesson 8.5 in <code>perf-log.md</code>:</strong> Append a Lesson 8.5 entry to <code>perf-log.md</code> (started in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-4-lab">Lab 0</a>) recording your machine&#39;s Keyset vs <code>OFFSET</code> speedup, the hot-row RPS drop with 20 ms work inside a transaction, and which LabFlow endpoints should use Keyset pagination, PG sharding, Redis coalescing, or an async queue.</li>
</ol>
<p><strong>Done when:</strong> All three scripts exit with code <code>0</code> (leaving zero stray PostgreSQL or Redis processes), you have observed Keyset holding <code>4.0</code> pages/query even at depth <code>280,000</code>, measured the <code>SHARDS = 4</code> vs <code>16</code> jump in Demo 3, and logged your measurements and LabFlow architecture choices in <code>perf-log.md</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Keyset (Seek) Pagination</span><span class="v">Paginating via an indexed boundary condition like <code>WHERE (created_at, id) &lt; ($1, $2)</code> so page 12,500 reads the same ~4&ndash;5 B-tree pages as page 1.</span></div>
  <div class="kv"><span class="k">Deferred Join (Late Row Lookup)</span><span class="v">Skipping deep <code>OFFSET</code> rows inside a thin Index-Only Scan subquery and joining back to fetch full heap rows only for the final 20 IDs.</span></div>
  <div class="kv"><span class="k">Hot-Row Write Contention</span><span class="v">Throughput collapse caused when many concurrent transactions serialize on exclusive row locks for the exact same database row.</span></div>
  <div class="kv"><span class="k"><code>pg_locks</code> &amp; <code>pg_blocking_pids()</code></span><span class="v">PostgreSQL system catalog view and helper function used alongside <code>pg_stat_activity</code> to trace live lock queues (<code>Lock/transactionid</code> &rarr; <code>Lock/tuple</code>) back to the root blocker.</span></div>
  <div class="kv"><span class="k"><code>lock_timeout</code> vs <code>statement_timeout</code></span><span class="v"><code>lock_timeout</code> (<code>55P03</code>) bounds waiting on one single lock acquisition, while <code>statement_timeout</code> (<code>57014</code>) bounds total SQL execution time across rapid hot-row lock hops.</span></div>
  <div class="kv"><span class="k">Sharded Counter</span><span class="v">Splitting one hot counter row into <code>K</code> rows inside PostgreSQL to multiply write concurrency while preserving full ACID durability.</span></div>
  <div class="kv"><span class="k">Write Coalescing &amp; Async Batching</span><span class="v">Absorbing high-rate writes in Redis RAM (periodic atomic Lua flush) or a queue + <code>UNNEST</code> batch worker to slash PostgreSQL write operations by orders of magnitude.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Deep <code>OFFSET</code> is linear work you throw away:</strong> in Demo 1 (300,000 rows, 24 concurrent clients at depth 200,000), <strong>Keyset pagination</strong> delivered <strong>22.5&times; higher RPS</strong> (<code>10,782.0</code> vs <code>478.9</code>), <strong>21.0&times; faster p95</strong> (<code>3.25 ms</code> vs <code>68.23 ms</code>), and <strong>1,755&times; fewer pages</strong> (<code>4.0</code> vs <code>7,020.0</code>); when numbered pages are mandatory, <strong>Deferred Join</strong> cuts pages <code>8.3&times;</code> (still <code>O(N)</code> — always cap max page and drop <code>SELECT count(*)</code>).</li>
  <li><strong>One hot row serializes your entire fleet:</strong> in Demo 2, adding just 20 ms of work inside <code>BEGIN..COMMIT</code> on <code>room_id = 1</code> collapsed throughput <strong>1,294.6&times;</strong> (<code>56,199.2 &rarr; 43.4 RPS</code>) and inflated <code>p95</code> <strong>1,569.7&times;</strong> (<code>0.75 &rarr; 1,176.97 ms</code>). Keep transactions tiny and never call external APIs while holding row locks!</li>
  <li><strong>Always pair <code>lock_timeout</code> AND <code>statement_timeout</code> (plus <code>idle_in_transaction_session_timeout</code>):</strong> Demo 2 proved <code>lock_timeout = &#39;80ms&#39;</code> catches a single slow blocker (<code>55P03</code>) but misses rapid 20 ms tuple-hop queues where only <code>statement_timeout = &#39;80ms&#39;</code> (<code>57014</code>) slashes <code>p95</code> from <code>1,177 ms</code> down to <code>97.15 ms</code>.</li>
  <li><strong>Diagnose live locks by tracing to <code>blocked_by = {}</code>:</strong> join <code>pg_stat_activity</code> + <code>pg_locks</code> + <code>pg_blocking_pids(pid)</code> to separate the root blocker from cascading <code>Lock/transactionid</code> and <code>Lock/tuple</code> waiters, and turn on <code>log_lock_waits = on</code> before incidents happen.</li>
  <li><strong>Match the write-scaling fix to your durability contract (Demo 3):</strong> use <strong>16-shard PG counters</strong> (<code>17.0&times;</code> RPS) for strict ACID counts, <strong>Redis write coalescing with atomic Lua flush</strong> (<code>79.0&times;</code> RPS, <code>1,884&times;</code> fewer PG writes) for aggregatable counters, and <strong>async queues + <code>UNNEST</code> batch workers</strong> (<code>46.6&times;</code> RPS) for distinct event payloads (deep dive in <a href="/courses/background-jobs">/courses/background-jobs</a>).</li>
  <li>Next, put every Chapter 8 skill together in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-6-lab">Lesson 8.6 — 🧪 Chapter 8 Lab + 🛠 Project Milestone 8</a>, before moving to <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-1-tang-cache">Chapter 9 — Caching and CDN</a>.</li>
</ul>

<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Official Documentation — Concurrency Control &amp; System Views</span><span class="lc-sub">Reference for row-level locks, pg_locks, pg_stat_activity, pg_blocking_pids(), lock_timeout, statement_timeout, log_lock_waits, and fillfactor/HOT updates.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/pgstatstatements.html" target="_blank" rel="noopener">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Documentation — pg_stat_statements</span><span class="lc-sub">How to track shared_blks_hit and total_exec_time per normalized SQL query to spot deep OFFSET queries burning buffer pages under load.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation</span><span class="lc-sub">Reference for atomic INCR/HINCRBY counters, Lua scripts (EVAL) for race-free delta flushing, and list/stream queues behind write-heavy APIs.</span></span>
</a>
<a class="link-card" href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">
  <span class="lc-ico">💬</span>
  <span class="lc-body"><span class="lc-title">Discord Engineering — How Discord Stores Trillions of Messages</span><span class="lc-sub">Real production story of request coalescing in Rust data services and storage tuning that cut read and write p99 latencies dramatically.</span></span>
</a>
<a class="link-card" href="https://developers.cloudflare.com/support/troubleshooting/http-status-codes/cloudflare-5xx-errors/error-524/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Docs — Error 524: A Timeout Occurred</span><span class="lc-sub">Why origin lock queues that hang past 125 seconds trigger 524 timeouts at Cloudflare, and why fast timeouts and async queues are mandatory.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 8 &middot; Bài 8.5 &middot; Cơ sở dữ liệu dưới tải</span>
<h2>OFFSET sâu đốt CPU cho những dòng bạn vứt bỏ, còn một dòng nóng biến CSDL 10 nhân thành hàng xếp một cột</h2>
<p class="lead">Tới hết <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-4-pool">Bài 8.4</a>, bạn đã biết gắn index cho truy vấn chậm, dọn sạch bão N+1 và chọn cỡ connection pool bằng phép đo. Thế nhưng hai khuôn mẫu CSDL kinh điển vẫn có thể đánh gục một máy chủ PostgreSQL khoẻ mạnh, đủ index ngay khi tải tăng: <strong>phân trang <code>OFFSET</code> sâu</strong> ở nhánh đọc và <strong>tranh chấp ghi trên dòng &quot;nóng&quot; (hot-row write contention)</strong> ở nhánh ghi. Trong bài này, bạn sẽ đo trực tiếp <code>OFFSET</code> so với <strong>phân trang keyset (keyset / seek pagination)</strong> và <strong>deferred join</strong> trên 300.000 dòng nhật ký LabFlow — tận mắt thấy keyset đạt <strong>RPS cao hơn 22,5 lần</strong>, <strong>p95 nhanh hơn 21,0 lần</strong> và đọc <strong>ít hơn 1.755 lần số trang 8 KB</strong> tại độ sâu 200.000 dòng (Demo 1) — rồi cho 24 client ghi dồn vào cùng một dòng đếm lượt phòng để thấy thông lượng sụp đổ <strong>1.294,6 lần</strong> khi kẹt thêm 20 ms việc trong giao dịch, soi trực tiếp dây chuyền khoá bằng <strong><code>pg_stat_activity</code></strong>, <strong><code>pg_locks</code></strong> và <strong><code>pg_blocking_pids()</code></strong> đồng thời phát hiện điểm mù tinh vi giữa <code>lock_timeout</code> và <code>statement_timeout</code> (Demo 2), cuối cùng giải cứu dòng nóng bằng <strong>chia 16 mảnh (sharding) trong PostgreSQL</strong> (tăng <strong>17,0 lần</strong> RPS), <strong>gom ghi qua Redis (write coalescing)</strong> (tăng <strong>79,0 lần</strong> RPS, giảm <strong>1.884 lần</strong> số lệnh ghi vào DB) và <strong>hàng đợi Redis + worker gom lô <code>UNNEST</code></strong> (tăng <strong>46,6 lần</strong> RPS) (Demo 3).</p>

<h3>1. <code>OFFSET</code> lớn so với keyset pagination — và deferred join khi giao diện bắt buộc số trang (Demo 1)</h3>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/api-design/learn?lessonSlug=api-3-1-offset">API Design 3.1 — Phân trang offset và vấn đề của nó</a>, <a href="/courses/api-design/learn?lessonSlug=api-3-2-cursor">API Design 3.2 — Phân trang con trỏ làm cho đúng</a> và <a href="/courses/prisma-orm/learn?lessonSlug=pr-5-3-sap-xep-phan-trang">Prisma 5.3 — Sắp xếp, và phân trang sống sót được</a>: vì sao <code>OFFSET</code> gây trùng hoặc sót dòng khi có dữ liệu mới chèn vào, cách mã hoá con trỏ mờ (opaque cursor) bằng Base64 và cách thêm cột khoá phụ duy nhất như <code>(created_at, id)</code> để thứ tự ổn định. Ở bài này ta <strong>không</strong> giảng lại hợp đồng thiết kế API phân trang — ta <strong>đo tận tay chi phí CPU, số trang bộ nhớ 8 KB và đuôi độ trễ của <code>OFFSET</code> sâu dưới tải đồng thời</strong>, đo thêm &quot;thuế ngầm&quot; của <code>SELECT count(*)</code>, rồi đặt <strong>Keyset</strong> cạnh <strong>Deferred Join</strong> trên PostgreSQL 14 thật.</p></div>

<p><strong>Nhắc nhanh trong 30 giây nếu bạn mới tới phần này:</strong> Khi bạn gửi câu <code>ORDER BY created_at DESC, id DESC LIMIT 20 OFFSET 200000</code>, PostgreSQL <strong>KHÔNG</strong> nhảy cóc thẳng tới dòng thứ 200.001. Ngay cả khi bạn đã tạo chỉ mục B-tree hoàn hảo trên <code>(created_at DESC, id DESC)</code>, cây B-tree không lưu &quot;số dòng ở mỗi nhánh&quot; (vì cơ chế MVCC khiến mỗi giao dịch nhìn thấy một tập dòng sống khác nhau!). Kết quả là PostgreSQL phải đi qua đủ <strong>200.020 mục</strong>, ghé các trang bảng (heap page) để kiểm tra tính khả kiến, vứt sạch 200.000 dòng đầu đi rồi mới trả về 20 dòng cuối. Ngược lại, <strong>phân trang keyset (keyset / seek pagination — phân trang theo khoá mốc)</strong> truyền giá trị của dòng cuối trang trước vào <code>WHERE (created_at, id) &lt; (last_ts, last_id)</code>, giúp PostgreSQL rẽ thẳng trên cây B-tree tới đúng dòng 200.001 trong độ phức tạp <code>O(log N)</code> và chỉ đọc đúng 20 dòng.</p>

<p>Hãy liên tưởng tới <strong>cuốn sổ ghi hoá đơn 300.000 tờ của quán phở</strong>. Gọi <code>OFFSET 200000 LIMIT 20</code> giống như bảo thu ngân: <em>&quot;Lật từ tờ số 1, đếm nhẩm đúng 200.000 hoá đơn rồi vứt sang một bên, xong đọc cho tôi 20 tờ kế tiếp!&quot;</em> Còn gọi <strong>keyset pagination</strong> giống như nói: <em>&quot;Mở thẳng tới tờ có dấu giờ 11:05:12 số #100001 rồi đọc tiếp 20 tờ sau đó.&quot;</em> Thế nếu sếp hoặc khách hàng bắt buộc trang quản trị phải có nút bấm số trang <em>&quot;Trang 1 &middot; 2 &middot; 3 &hellip; 10.000&quot;</em>? Lúc đó ta có phương án trung gian là <strong>deferred join (late row lookup — nối trễ / tra dòng muộn)</strong>: chỉ đếm lướt 200.000 mã ID nhỏ xíu nằm gọn trong tờ mục lục mỏng (<code>Index Only Scan</code> — quét chỉ mục không chạm bảng), rồi tới 20 mã ID cuối mới ra kệ lấy đủ hồ sơ dày cộm về!</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">OFFSET 200.000</span><span class="lz-t">Quét &amp; vứt 200k dòng</span><span class="lz-d">Đọc 200.020 mục chỉ mục + hàng nghìn trang bảng 8 KB chỉ để giữ 20 dòng. Chi phí tăng tuyến tính <code>O(OFFSET + LIMIT)</code>.</span></div>
<div class="lz-step"><span class="lz-k">Deferred Join</span><span class="lz-t">Bỏ qua trong index, lấy bảng sau</span><span class="lz-d">Truy vấn con lướt 200.000 ID trên chỉ mục mỏng (không kéo trang bảng cho dòng bị bỏ), rồi mới <code>JOIN</code> lấy đủ cột cho 20 ID. Vẫn là <code>O(OFFSET)</code> nhưng giảm mạnh số trang đọc.</span></div>
<div class="lz-step"><span class="lz-k">Keyset (Seek)</span><span class="lz-t">Nhảy thẳng trên cây B-tree</span><span class="lz-d"><code>WHERE (created_at, id) &lt; ($1, $2)</code> đi thẳng tới mốc con trỏ chỉ tốn ~4&ndash;5 trang dù đang ở trang 1 hay trang 12.500 — đúng chuẩn <code>O(log N + LIMIT)</code>!</span></div>
</div>

<p>Ta hãy đo cả ba cách trên <strong>PostgreSQL 14</strong> thật! Demo 1 tạo bảng <code>lab_activity_logs</code> gồm <strong>300.000 dòng nhật ký LabFlow</strong> (bảng nặng 73 MB, chỉ mục kép <code>(created_at DESC, id DESC)</code> nặng 9.256 kB), làm ấm bộ đệm RAM để loại nhiễu ổ đĩa, chạy <code>EXPLAIN (ANALYZE, BUFFERS)</code> từ độ sâu <code>0</code> tới <code>250.000</code>, đo luôn chi phí ngầm của <code>SELECT count(*)</code>, rồi bắn <strong>24 client HTTP đồng thời</strong> (mô hình đóng — closed model, 1,4 giây mỗi cách, <code>pool=12</code>) vào đúng cùng 20 dòng (<code>id 100000..99981</code>) ở độ sâu <code>200.000</code> và đọc số trang 8 KB/truy vấn từ <code>pg_stat_statements</code>. <em>Lưu ý: cả ba demo trong bài đều cần <code>cong-cu/pg-tam.mjs</code> (Demo 3 cần thêm <code>cong-cu/redis-tam.mjs</code>) đã dựng ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Bài 0.3 — Dựng lab</a>, kèm tệp <code>chay/perf-8-5-phan-trang-khoa/pg-wire.mjs</code> trong cùng thư mục demo.</em></p>

<pre><code class="language-sql"><span class="tok-comment">-- Chỉ mục kép khớp ĐÚNG chiều ORDER BY (sống còn cho cả Keyset lẫn Index-Only Scan)</span>
CREATE INDEX idx_activity_created_id ON lab_activity_logs (created_at DESC, id DESC);

<span class="tok-comment">-- 1. OFFSET ngây thơ: PostgreSQL đọc và vứt 200.000 dòng</span>
SELECT id, room_id, actor_id, action, created_at, payload
FROM lab_activity_logs
ORDER BY created_at DESC, id DESC
LIMIT 20 OFFSET 200000;

<span class="tok-comment">-- 2. Deferred Join (Tra dòng muộn): lướt 200.000 ID trong index mỏng, chỉ kéo bảng cho 20 ID cuối</span>
SELECT l.id, l.room_id, l.actor_id, l.action, l.created_at, l.payload
FROM lab_activity_logs l
JOIN (
  SELECT id FROM lab_activity_logs
  ORDER BY created_at DESC, id DESC
  LIMIT 20 OFFSET 200000
) sub ON sub.id = l.id
ORDER BY l.created_at DESC, l.id DESC;

<span class="tok-comment">-- 3. Keyset (Seek) Pagination: so sánh bộ giá trị (row-value) nhảy thẳng vào cây B-tree</span>
SELECT id, room_id, actor_id, action, created_at, payload
FROM lab_activity_logs
WHERE (created_at, id) &lt; (TIMESTAMPTZ &#39;2026-01-03 07:33:22+00&#39;, 100001)
ORDER BY created_at DESC, id DESC
LIMIT 20;</code></pre>

<p>Chạy Demo 1 trên máy bạn (~11 giây):</p>
<pre><code class="language-bash">node chay/perf-8-5-phan-trang-khoa/01-offset-vs-keyset-duoi-tai.mjs</code></pre>

<p>Output chạy thật đo trên máy soạn (macOS arm64, Node v26.8.1, PostgreSQL 14.19, một lần chạy — máy bạn sẽ khác):</p>

<div class="out">=== DEMO 1: OFFSET SAU VS KEYSET PAGINATION VS DEFERRED JOIN TREN POSTGRESQL 14 THAT ===
Env: darwin arm64 | Node v26.8.1 | PostgreSQL 14.19 (Homebrew)
Bang lab_activity_logs: 300,000 dong | table=73 MB | index=9256 kB | page_size=20

--- PHAN A: EXPLAIN (ANALYZE, BUFFERS) theo do sau trang (cung du lieu da am trong RAM) ---
Do sau (OFFSET) | OFFSET (ms / trang 8KB)   | Keyset (ms / trang 8KB)   | Deferred Join (ms / trang)
----------------+---------------------------+---------------------------+---------------------------
              0 |   0.03 ms /      4 pg     |   0.02 ms /      4 pg     |   0.07 ms /     90 pg
          10000 |   1.17 ms /    355 pg     |   0.04 ms /      5 pg     |   0.89 ms /    128 pg
         100000 |  12.76 ms /   3512 pg     |   0.05 ms /      4 pg     |   7.44 ms /    473 pg
         250000 |  29.62 ms /   8774 pg     |   0.06 ms /      5 pg     |  21.06 ms /   1047 pg

Chi phi phu &quot;tong so trang&quot;: SELECT count(*) = 31.24 ms (824 trang 8KB) | pg_class.reltuples uoc luong = 300000 (&lt;0.1 ms)

--- PHAN B: TAI DONG THOI (24 client, mo hinh dong, pool=12, 1400ms/cach) tai trang sau 200,000 dong ---
Kiem chung dung cung du lieu: offset=100000..99981 | deferred=100000..99981 | keyset=100000..99981
Chien luoc          |   HTTP RPS |   p50 ms |   p95 ms |   p99 ms |  Trang 8KB / truy van
--------------------+------------+----------+----------+----------+----------------------
OFFSET 200,000      |      478.9 |    48.32 |    68.23 |    78.59 |                7020.0
Deferred Join       |      816.2 |    24.85 |    53.11 |    86.86 |                 850.1
Keyset (Seek)       |    10782.0 |     2.08 |     3.25 |     5.66 |                   4.0

=&gt; Keyset vs OFFSET 200,000: RPS cao hon 22.5x, p95 nhanh hon 21.0x!
=&gt; Deferred Join vs OFFSET 200,000: RPS cao hon 1.7x (van O(N), dung khi UI bat buoc so trang).</div>

<p>Đọc kỹ bảng số đo này — nó phơi bày <strong>ba sự thật</strong> bạn sẽ không bao giờ thấy trên máy dev có 50 dòng dữ liệu:</p>
<ol>
  <li><strong><code>OFFSET</code> ngây thơ ở trang 1 (<code>0,03 ms / 4 trang</code>) nhưng sập mạnh khi đi sâu:</strong> ở <code>OFFSET 250.000</code>, một câu truy vấn đọc tới <strong>8.774 trang 8 KB</strong> (~70 MB RAM!) và mất <code>29,62 ms</code> — chậm hơn <strong>493 lần</strong> và ngốn số trang gấp <strong>1.755 lần</strong> so với Keyset (<code>0,06 ms / 5 trang</code>) ngay cả khi cả bảng đã nằm sẵn trong RAM! Dưới tải 24 client ở độ sâu <code>200.000</code>, thông lượng tụt từ <strong>10.782,0 RPS</strong> (Keyset, <code>p95 = 3,25 ms</code>, <code>4,0 trang/truy vấn</code>) xuống chỉ còn <strong>478,9 RPS</strong> (<code>p95 = 68,23 ms</code>, <code>7.020,0 trang/truy vấn</code>) — mất <strong>22,5 lần</strong> thông lượng!</li>
  <li><strong>Deferred Join giúp ích khi giao diện bắt buộc số trang, nhưng bản chất vẫn là <code>O(N)</code>:</strong> nó cắt số trang bộ nhớ giảm <strong>8,3 lần</strong> (<code>7.020 &rarr; 850,1 trang</code>) và kéo RPS tăng <strong>1,7 lần</strong> (<code>478,9 &rarr; 816,2 RPS</code>) nhờ truy vấn con chạy Index-Only Scan không chạm vào bảng chính — nhưng vẫn thua Keyset tới <strong>13 lần</strong>. Chỉ dùng Deferred Join (kèm trần tối đa như trang 100) cho bảng quản trị thật sự cần bấm số trang; còn feed, nhật ký, thông báo và cuộn vô tận luôn dùng Keyset.</li>
  <li><strong>Thuế ngầm mang tên <code>COUNT(*)</code>:</strong> để ý dòng <code>SELECT count(*) = 31,24 ms (824 trang 8 KB)</code> — ĐẮT HƠN cả câu <code>OFFSET 250.000</code>! Rất nhiều nhóm cực khổ chuyển sang Keyset xong lại tự phá thành quả vì chạy thêm <code>SELECT count(*)</code> ở mỗi trang để hiện chữ <em>&quot;Trang 1 / 15.000&quot;</em>. Hãy hỏi <code>LIMIT 21</code> (tức <code>pageSize + 1</code>) để biết còn trang sau không (<code>hasMore = rows.length &gt; 20</code>), và dùng <code>pg_class.reltuples</code> (<code>&lt;0,1 ms</code>) hoặc bộ đếm ước lượng lưu cache khi chỉ cần con số gần đúng.</li>
</ol>

<p>Viết keyset pagination đúng cách trong <strong>Prisma</strong> (Node.js) như thế nào để không vô tình bị kéo ngược về <code>OFFSET</code>? (Đoạn mã minh hoạ — không chạy trực tiếp trong bài vì máy soạn không cài <code>@prisma/client</code>; đúng câu SQL lõi bên trong đã chạy đo thật trên PostgreSQL 14 ở Demo 1):</p>

<pre><code class="language-typescript"><span class="tok-comment">// Mã minh hoạ Prisma keyset pagination (không chạy trong bài — SQL lõi đã đo ở Demo 1)</span>
<span class="tok-comment">// Lưu ý: &#96;cursor: { id }&#96; của Prisma cần một trường duy nhất (hoặc @@unique kép); muốn tự nắm</span>
<span class="tok-comment">// đúng phép so sánh cặp (created_at, id), dùng $queryRaw có kiểu hoặc bộ lọc tường minh khớp index kép:</span>
type ActivityLogRow = {
  id: bigint;
  room_id: number;
  actor_id: number;
  action: string;
  created_at: Date;
  payload: string;
};

async function listActivityLogs(limit: number, cursor?: { createdAt: Date; id: bigint }) {
  const safeLimit = Math.min(Math.max(limit, 1), 100);
  const rows = cursor
    ? await prisma.$queryRaw&lt;ActivityLogRow[]&gt;&#96;
        SELECT id, room_id, actor_id, action, created_at, payload
        FROM lab_activity_logs
        WHERE (created_at, id) &lt; (&#36;{cursor.createdAt}::timestamptz, &#36;{cursor.id})
        ORDER BY created_at DESC, id DESC
        LIMIT &#36;{safeLimit + 1}
      &#96;
    : await prisma.$queryRaw&lt;ActivityLogRow[]&gt;&#96;
        SELECT id, room_id, actor_id, action, created_at, payload
        FROM lab_activity_logs
        ORDER BY created_at DESC, id DESC
        LIMIT &#36;{safeLimit + 1}
      &#96;;
  const hasMore = rows.length &gt; safeLimit;
  const items = hasMore ? rows.slice(0, safeLimit) : rows;
  const last = items[items.length - 1];
  const nextCursor = hasMore ? encodeCursor(last.created_at, last.id) : null;
  return { items, nextCursor, hasMore };
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — trộn ngược chiều sắp xếp trong phép so sánh bộ giá trị <code>(created_at, id) &lt; ($1, $2)</code> hoặc tạo index thiếu cột phụ <code>id</code>.</strong> Trong PostgreSQL, so sánh bộ giá trị <code>(a, b) &lt; ($1, $2)</code> chỉ đi gọn vào một lần quét cây B-tree khi cả hai cột cùng chiều (cùng <code>DESC</code> hoặc cùng <code>ASC</code>) khớp với index <code>(a DESC, b DESC)</code>. Nếu bạn sắp <code>ORDER BY created_at DESC, id ASC</code>, câu <code>(created_at, id) &lt; ($1, $2)</code> sẽ trả về <em>SAI dữ liệu</em> — bạn phải chỉnh lại chiều index cho đồng nhất hoặc tách thành <code>(created_at &lt; $1 OR (created_at = $1 AND id &gt; $2))</code> rồi soi <code>EXPLAIN (ANALYZE, BUFFERS)</code> xác nhận PostgreSQL vẫn chỉ tốn 4&ndash;5 trang thay vì tụt về Seq Scan!</p></div>

<h3>2. Dòng &quot;nóng&quot; bị nhiều request cùng cập nhật (Demo 2, Phần A)</h3>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/postgresql/learn?lessonSlug=postgresql-11-4-khoa-deadlock">PostgreSQL 11.4 — Khoá dòng, lost update và deadlock</a> (và áp dụng ở <a href="/courses/prisma-orm/learn?lessonSlug=pr-7-3-khoa">Prisma 7.3 — Khoá: bi quan, lạc quan, advisory</a>, <a href="/courses/spring-boot/learn?lessonSlug=sb-7-5-khoa-lac-quan">Spring Boot 7.5 — Khoá lạc quan và bi quan</a>): nhờ MVCC (<a href="/courses/postgresql/learn?lessonSlug=postgresql-11-2-mvcc">PostgreSQL 11.2</a>), người đọc không chặn người ghi nhưng <strong>người ghi CÓ chặn người ghi</strong> trên cùng một dòng; câu <code>UPDATE</code> giữ khoá độc quyền trên dòng tới tận lúc <code>COMMIT</code>/<code>ROLLBACK</code> chứ không thả khi câu SQL xong; và khoá nhiều dòng ngược thứ tự gây deadlock. Ở đây ta <strong>không</strong> lặp lại ví dụ hai phiên rút tiền cơ bản — ta <strong>đo xem thông lượng, p95/p99, dead tuple MVCC và các bộ đếm timeout thay đổi ra sao khi 24 request ghi đồng thời dội vào CÙNG MỘT dòng nóng</strong>.</p></div>

<p><strong>Nhắc nhanh trong 30 giây nếu bạn mới tới phần này:</strong> <strong>Dòng &quot;nóng&quot; (hot row)</strong> là một dòng duy nhất trong CSDL bị rất nhiều request cùng <code>UPDATE</code> trong một thời điểm — ví dụ: số chỗ còn trống của phòng lab &quot;hot&quot; nhất LabFlow lúc 07:00 mở đăng ký, tồn kho một món hàng flash sale trên Shopee, bộ đếm lượt xem/thích của một bài đăng lan truyền, hay dòng ví tổng dùng chung. Vì PostgreSQL buộc các lệnh ghi lên cùng một dòng phải đi tuần tự để chống mất cập nhật (lost update), <strong>dù bạn có mua máy chủ CSDL 64 nhân CPU hay bật 20 container backend, một dòng nóng chỉ có thể được cập nhật bởi ĐÚNG MỘT giao dịch tại một thời điểm!</strong></p>

<p>Hãy hình dung <strong>một quầy ký sổ duy nhất</strong> ở siêu thị: dù cửa hàng có mở 10 cửa ra vào (10 nhân CPU) và 24 khách ùa tới cùng lúc, nếu cả 24 người đều phải ký vào <em>cùng một quyển sổ</em> đặt trên một cái bàn thì tất cả phải xếp thành một hàng dọc duy nhất. Nếu mỗi người ký rồi đi trong 0,1 ms, hàng trôi khá nhanh; nhưng nếu mỗi người cầm bút giữ sổ suốt <strong>20 ms</strong> để nghe điện thoại rồi mới trả bút (giống như gọi API bên thứ ba hoặc xử lý nặng bên trong <code>BEGIN..COMMIT</code>), trần thông lượng lập tức rơi tự do về đúng <code>1.000 ms / 20 ms = 50 người/giây</code>, còn người thứ 24 phải đứng chờ <code>24 &times; 20 ms = 480+ ms</code>!</p>

<p>Demo 2 Phần A đo chính xác quy luật đó trên <strong>PostgreSQL 14</strong> thật với 24 client ghi song song qua 5 kịch bản — và tình cờ phơi bày một cái bẫy nội tại cực tinh vi của PostgreSQL giữa <strong><code>lock_timeout</code></strong> và <strong><code>statement_timeout</code></strong> mà ngay cả lập trình viên nhiều năm kinh nghiệm cũng hay dính!</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-8-5-phan-trang-khoa/02-dong-nong-pg-locks.mjs (trích đoạn 5 kịch bản Phần A)</span>
<span class="tok-comment">// 1. Rải đều 500 phòng (cold): 24 client ghi trên 500 dòng khác nhau (không đụng khoá)</span>
<span class="tok-comment">// 2. Dòng nóng (tx ngắn): cả 24 client cùng UPDATE room_id = 1</span>
<span class="tok-comment">// 3. Dòng nóng + 20ms việc bên trong BEGIN..COMMIT (mô phỏng gọi webhook/logic trong tx)</span>
<span class="tok-comment">// 4. Thêm SET LOCAL lock_timeout = &#39;80ms&#39; (xem chuyện gì xảy ra khi mỗi bước nhảy ctid — phiên bản dòng vật lý — chỉ 20ms!)</span>
<span class="tok-comment">// 5. Thêm SET LOCAL statement_timeout = &#39;80ms&#39; (chặn TỔNG thời gian câu lệnh -&gt; 57014)</span>
await conn.query(&#39;BEGIN;&#39;);
await conn.query(&quot;SET LOCAL statement_timeout = &#39;80ms&#39;;&quot;);
await conn.query(&#39;UPDATE lab_room_stats SET view_count = view_count + 1, updated_at = now() WHERE room_id = 1;&#39;);
await sleep(20); <span class="tok-comment">// việc app chậm lỡ đặt bên trong giao dịch đang giữ khoá dòng!</span>
await conn.query(&#39;COMMIT;&#39;);</code></pre>

<p>Chạy Demo 2 trên máy bạn (~8 giây):</p>
<pre><code class="language-bash">node chay/perf-8-5-phan-trang-khoa/02-dong-nong-pg-locks.mjs</code></pre>

<p>Output chạy thật Phần A đo trên máy soạn (macOS arm64, Node v26.8.1, PostgreSQL 14.19, một lần chạy — máy bạn sẽ khác):</p>

<div class="out">=== DEMO 2: DONG NONG TRANH CHAP GHI &amp; SOI PG_LOCKS / PG_STAT_ACTIVITY KHI CHIU TAI ===
Env: darwin arm64 | Node v26.8.1 | PostgreSQL 14.19 (Homebrew)
Workload: 24 client ghi dong thoi (mo hinh dong, 1200ms/kich ban)

--- PHAN A: SO SANH THONG LUONG &amp; DO TRE KHI TRANH CHAP DONG NONG ---
Kich ban (24 client ghi)        |  Write RPS |   p50 ms |   p95 ms |   p99 ms | OK / 55P03 / 57014
--------------------------------+------------+----------+----------+----------+-------------------
1. Rai deu 500 phong (cold)     |    56199.2 |     0.37 |     0.75 |     1.55 | 67461 /   0 /   0
2. Dong nong room=1 (tx ngan)   |    10059.6 |     1.67 |     6.93 |    11.10 | 12087 /   0 /   0
3. Dong nong + 20ms trong tx    |       43.4 |   360.64 |  1176.97 |  1458.97 |    75 /   0 /   0
4. Them lock_timeout=80ms       |       44.3 |   392.11 |  1199.83 |  1607.52 |    77 /   0 /   0
5. Them statement_timeout=80ms  |       47.3 |    65.69 |    97.15 |    99.71 |    61 /   0 / 311

=&gt; 1 dong nong (tx ngan): thong luong tut 5.6x, p95 tang 9.2x.
=&gt; Them 20ms viec trong BEGIN..COMMIT: thong luong roi xuong 43.4 RPS (tran 1000/20 = 50 RPS, giam 1294.6x), p95 phinh 1569.7x!
=&gt; Bat ngo: lock_timeout=80ms bat 0 loi 55P03 vi moi buoc nhay ctid chi ~20ms; phai ket hop statement_timeout=80ms de cat p95 tu 1177.0ms xuong 97.1ms (311 loi 57014 fail-fast)!
MVCC sau dot ghi: n_tup_upd=79746 | n_tup_hot_upd=79563 (fillfactor=80 giup HOT update) | n_dead_tup=1597</div>

<p>Dừng lại đọc từng dòng của bảng trên — mỗi dòng là một bài học đắt giá:</p>
<ul>
  <li><strong>Dòng 1 so với Dòng 2 (cái giá thuần của tuần tự hoá dòng nóng):</strong> khi ghi rải đều trên 500 phòng khác nhau, PostgreSQL 14 đạt <strong>56.199,2 Write RPS</strong> (<code>p95 = 0,75 ms</code>). Chỉ cần dồn đúng 24 client đó vào <code>room_id = 1</code>, thông lượng lập tức tụt <strong>5,6 lần</strong> (<code>10.059,6 RPS</code>) và <code>p95</code> phình <strong>9,2 lần</strong> (<code>6,93 ms</code>) dù trong giao dịch chẳng làm thêm việc gì.</li>
  <li><strong>Dòng 3 (sát thủ production — ôm việc chậm trong <code>BEGIN..COMMIT</code>):</strong> chỉ cần đặt thêm đúng <strong>20 ms</strong> xử lý ứng dụng khi đang giữ khoá dòng, thông lượng rơi tự do từ <code>56.199,2 RPS</code> xuống <strong><code>43,4 RPS</code></strong> (giảm <strong>1.294,6 lần</strong>, chạm sát trần toán học <code>1.000 ms / 20 ms = 50 RPS</code>!) còn <code>p95</code> nổ tung <strong>1.569,7 lần</strong> lên <strong><code>1.176,97 ms</code></strong>!</li>
  <li><strong>Dòng 4 so với Dòng 5 (bất ngờ lớn về <code>lock_timeout</code> trong PostgreSQL!):</strong> vì sao đặt <code>lock_timeout = &#39;80ms&#39;</code> mà số lỗi <code>55P03</code> vẫn bằng <strong>0</strong> trong khi request chờ tới <code>1.199,83 ms</code>?! Bởi vì PostgreSQL đặt lại (reset) đồng hồ <code>lock_timeout</code> cho <em>từng lần xin khoá đơn lẻ</em>. Trên dòng nóng có nhiều giao dịch commit đều mỗi 20 ms, mỗi lệnh <code>UPDATE</code> theo cơ chế MVCC lại sinh ra một phiên bản dòng mới với một <strong><code>ctid</code></strong> mới (<code>ctid</code> là địa chỉ vật lý <code>(trang, vị trí)</code> của một phiên bản dòng trong bảng PostgreSQL, ví dụ <code>(14,131)</code>). Mỗi khi phiên đang giữ khoá commit, các phiên chờ tỉnh dậy đuổi theo khoá của <code>ctid</code> mới (~20 ms &lt; 80 ms mỗi bước nhảy!) và đồng hồ bị đặt lại từ đầu, nên <code>lock_timeout = &#39;80ms&#39;</code> không bao giờ nổ! Khi đặt thêm <strong><code>statement_timeout = &#39;80ms&#39;</code></strong> để chặn TỔNG thời gian của cả câu lệnh, <code>p95</code> lập tức bị cắt gọn từ <strong><code>1.177,0 ms</code> xuống <code>97,15 ms</code></strong> với <code>311</code> lần huỷ nhanh <code>57014</code>. Còn ở Phần B ngay dưới đây, khi <em>một</em> phiên duy nhất giữ khoá lâu hơn 80 ms, <code>lock_timeout = &#39;80ms&#39;</code> lại bắt trúng ngay lập tức (<code>55P03</code>). <strong>Trên production, luôn đặt CẢ HAI: <code>lock_timeout</code> VÀ <code>statement_timeout</code> (cộng thêm <code>idle_in_transaction_session_timeout</code>)!</strong></li>
  <li><strong>Điểm cộng MVCC (<code>HOT updates</code> — cập nhật ngay trong trang bảng):</strong> nhìn dòng cuối <code>n_tup_upd = 79.746</code> và <code>n_tup_hot_upd = 79.563</code> (<strong>99,8% là HOT update!</strong>). Nhờ tạo bảng <code>lab_room_stats</code> với <code>WITH (fillfactor = 80)</code> (chừa sẵn 20% chỗ trống trên mỗi trang 8 KB) và <strong>không</strong> gắn index lên hai cột hay bị sửa là <code>view_count</code> / <code>updated_at</code>, PostgreSQL ghi phiên bản dòng mới ngay trong cùng trang cũ mà không phải sửa cây B-tree, hạn chế phình bảng (xem <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-3-vacuum-bloat">PostgreSQL 14.3 — VACUUM, autovacuum và bloat</a>).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — chỉ đặt <code>lock_timeout</code> mà tưởng đuôi p95 đã an toàn trên dòng nóng, hoặc gắn index lên cột bộ đếm hay thay đổi.</strong> Demo 2 vừa chứng minh hai bẫy thật: (1) Nếu 50 giao dịch nhanh mỗi cái giữ dòng nóng 20 ms, một request có thể xếp hàng hơn 1.000 ms mà không hề chạm <code>lock_timeout = &#39;80ms&#39;</code> vì từng bước nhảy <code>ctid</code> chỉ tốn 20 ms — bạn BẮT BUỘC phải cặp <code>lock_timeout</code> cùng <code>statement_timeout</code>! (2) Gắn chỉ mục B-tree lên cột đếm nóng như <code>view_count</code> hay <code>updated_at</code> sẽ vô hiệu hoá tối ưu <strong>HOT (Heap-Only Tuple)</strong>, ép mỗi lần cộng 1 phải cập nhật cả chỉ mục và làm bảng lẫn index phình cực nhanh.</p></div>

<h3>3. Soi <code>pg_locks</code> và <code>pg_stat_activity</code> khi hệ thống đang chịu tải (Demo 2, Phần B)</h3>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-4-giam-sat">PostgreSQL 14.4 — Giám sát: trả lời câu &quot;sao nó chậm thế?&quot;</a>: ý nghĩa các trạng thái <code>active</code>, <code>idle</code>, <code>idle in transaction</code> trong <code>pg_stat_activity</code> và khác biệt giữa <code>pg_cancel_backend(pid)</code> với <code>pg_terminate_backend(pid)</code>. Ở phần này ta đi sâu hơn: <strong>ghép trực tiếp <code>pg_stat_activity</code>, <code>pg_locks</code> và <code>pg_blocking_pids()</code> ngay giữa lúc tải ghi đang tắc nghẽn trên dòng nóng</strong> để lần ra đúng kẻ chặn gốc (root blocker) giữa rừng phiên chờ và phân biệt <code>Lock/transactionid</code> với <code>Lock/tuple</code> trong vài giây.</p></div>

<p>Khi bảng Grafana báo <code>p95</code> của API bỗng vọt từ 15 ms lên 12 giây nhưng CPU của PostgreSQL lại <em>thấp một cách kỳ lạ</em> (ví dụ 12%), CSDL gần như chắc chắn không bận tính toán — nó đang <strong>đứng chờ khoá</strong>. Hãy chạy ngay câu truy vấn chẩn đoán dây chuyền khoá dưới đây trên PostgreSQL:</p>

<pre><code class="language-sql"><span class="tok-comment">-- Câu SQL chẩn đoán dây chuyền khoá trực tiếp: ghép pg_stat_activity + pg_locks + pg_blocking_pids()</span>
SELECT
  a.pid,
  a.application_name AS app,
  a.state,
  COALESCE(a.wait_event_type || &#39;/&#39; || a.wait_event, &#39;-&#39;) AS wait_ev,
  pg_blocking_pids(a.pid) AS blocked_by,
  l.locktype,
  l.mode,
  l.granted,
  round(extract(epoch FROM now() - a.state_change) * 1000)::int AS wait_ms,
  left(regexp_replace(a.query, &#39;[[:space:]]+&#39;, &#39; &#39;, &#39;g&#39;), 38) AS sql_head
FROM pg_stat_activity a
LEFT JOIN pg_locks l
  ON l.pid = a.pid
 AND (NOT l.granted OR l.locktype = &#39;transactionid&#39;)
<span class="tok-comment">-- Lưu ý: LIKE &#39;api-%&#39; chỉ dùng lọc phiên của Demo 2. Trên CSDL thật (Prisma/Express/JDBC),</span>
<span class="tok-comment">-- thay dòng WHERE dưới đây bằng (nhánh IN giúp hiện luôn cả PID chặn gốc):</span>
<span class="tok-comment">--   WHERE a.pid &lt;&gt; pg_backend_pid() AND a.backend_type = &#39;client backend&#39;</span>
<span class="tok-comment">--     AND (a.wait_event_type = &#39;Lock&#39; OR cardinality(pg_blocking_pids(a.pid)) &gt; 0</span>
<span class="tok-comment">--          OR a.pid IN (SELECT unnest(pg_blocking_pids(pid)) FROM pg_stat_activity))</span>
WHERE a.application_name LIKE &#39;api-%&#39;
ORDER BY a.application_name;</code></pre>

<p>Ở Demo 2 Phần B, một phiên (<code>api-checkout-slow</code>) chạy <code>BEGIN; UPDATE lab_room_stats ... WHERE room_id = 1;</code> rồi dừng lại chưa commit, trong khi bốn phiên khác (<code>api-checkin-1..4</code>, riêng <code>api-checkin-4</code> đặt <code>lock_timeout = &#39;80ms&#39;</code>) lao vào cập nhật đúng dòng đó. Đây là <strong>ảnh chụp sống</strong> ghi lại sau 130 ms kẹt khoá (kèm log tự động từ cấu hình <code>log_lock_waits = on</code>):</p>

<div class="out">--- PHAN B: SOI TRUC TIEP PG_STAT_ACTIVITY + PG_LOCKS + PG_BLOCKING_PIDS() LUC DANG KHOA ---
pid | app | state | wait_ev | blocked_by | locktype | mode | granted | wait_ms | sql_head
54625 | api-checkin-1 | active | Lock/transactionid | {54624} | transactionid | ShareLock | f | 173 | UPDATE lab_room_stats SET view_count =
54625 | api-checkin-1 | active | Lock/transactionid | {54624} | transactionid | ExclusiveLock | t | 173 | UPDATE lab_room_stats SET view_count =
54626 | api-checkin-2 | active | Lock/tuple | {54625} | tuple | ExclusiveLock | f | 169 | UPDATE lab_room_stats SET view_count =
54626 | api-checkin-2 | active | Lock/tuple | {54625} | transactionid | ExclusiveLock | t | 169 | UPDATE lab_room_stats SET view_count =
54627 | api-checkin-3 | active | Lock/tuple | {54625,54626} | transactionid | ExclusiveLock | t | 166 | UPDATE lab_room_stats SET view_count =
54627 | api-checkin-3 | active | Lock/tuple | {54625,54626} | tuple | ExclusiveLock | f | 166 | UPDATE lab_room_stats SET view_count =
54631 | api-checkin-4 | idle | Client/ClientRead | {} |  |  |  | 80 | ROLLBACK;
54624 | api-checkout-slow | idle in transaction | Client/ClientRead | {} | transactionid | ExclusiveLock | t | 175 | UPDATE lab_room_stats SET view_count =

=&gt; Khi 1 blocker giu khoa &gt; 80ms, api-checkin-4 (dat lock_timeout=&#39;80ms&#39;) thoat ngay: 55P03: PG 55P03: canceling statement due to lock timeout

--- LOG TU DONG TU log_lock_waits=on (deadlock_timeout=50ms) ---
2026-12-28 01:13:33.921 +07 [54625] LOG:  process 54625 still waiting for ShareLock on transaction 80807 after 50.875 ms
2026-12-28 01:13:33.926 +07 [54626] LOG:  process 54626 still waiting for ExclusiveLock on tuple (14,131) of relation 16384 of database 14225 after 51.694 ms</div>

<p>Hãy tập đọc bảng ảnh chụp sống này như một kỹ sư SRE — từng cột khớp lại thành một bức tranh rõ như ban ngày:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Kẻ chặn gốc (Root Blocker): <code>pid 54624</code> (<code>api-checkout-slow</code>)</div><div class="lz-nsub"><code>state = idle in transaction</code>, <code>blocked_by = {}</code> (KHÔNG bị ai chặn!), đang giữ <code>transactionid / ExclusiveLock (granted = t)</code> suốt 175 ms. Nó vừa chạy <code>UPDATE</code> xong rồi nằm im chờ mã ứng dụng thay vì commit!</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Người chờ đầu hàng: <code>pid 54625</code> (<code>api-checkin-1</code>)</div><div class="lz-nsub"><code>wait_ev = Lock/transactionid</code>, <code>blocked_by = {54624}</code>, đang chờ <code>ShareLock</code> (<code>granted = f</code>) lên mã giao dịch của <code>54624</code> để biết <code>54624</code> sẽ commit hay rollback.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Hàng người chờ nối đuôi: <code>pid 54626</code> &amp; <code>54627</code> (<code>api-checkin-2, 3</code>)</div><div class="lz-nsub"><code>wait_ev = Lock/tuple</code>, <code>blocked_by = {54625}</code> và <code>{54625,54626}</code>! PostgreSQL xếp những người chờ cùng một dòng phía sau người chờ #1 thông qua hàng đợi khoá <code>tuple ExclusiveLock</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Người thoát sớm an toàn: <code>pid 54631</code> (<code>api-checkin-4</code>)</div><div class="lz-nsub">Có đặt <code>SET LOCAL lock_timeout = &#39;80ms&#39;</code>. Vì <em>một</em> blocker giữ khoá quá 80 ms, nó thoát gọn với lỗi <code>SQLSTATE 55P03</code> rồi rollback — trả ngay suất kết nối cho pool thay vì đứng treo!</div></div></div>
</div>

<p><strong>Nguyên tắc xử lý giữa sự cố:</strong> TUYỆT ĐỐI không giết nhầm các phiên đang chờ (<code>54625</code>, <code>54626</code>, <code>54627</code>) — giết chúng thì request mới lại vào xếp hàng y hệt! Hãy lần theo mảng <code>pg_blocking_pids(pid)</code> ngược lên tới đúng PID có <strong><code>blocked_by = {}</code></strong> (ở đây là <code>54624</code>). Nếu nó đang <code>active</code>, thử <code>SELECT pg_cancel_backend(54624);</code> trước; nếu nó kẹt ở <code>idle in transaction</code> (như <code>54624</code>!), <code>pg_cancel_backend</code> không huỷ được vì chẳng có câu SQL nào đang chạy — buộc phải dùng <code>SELECT pg_terminate_backend(54624);</code> (hoặc để <code>idle_in_transaction_session_timeout</code> tự cắt!). Và nhớ bật sẵn <strong><code>log_lock_waits = on</code></strong> trong <code>postgresql.conf</code> từ ngày đầu để mọi lần chờ khoá quá <code>deadlock_timeout</code> (mặc định 1 giây) đều tự in bằng chứng vào log PostgreSQL!</p>

<h3>4. Giải cứu tranh chấp ghi: chia shard, gom ghi và hàng đợi (Demo 3)</h3>

<p>Đặt timeout hay giết phiên chặn chỉ giúp cầm máu, chứ <strong>không</strong> nâng nổi trần vật lý của một dòng duy nhất. Khi lưu lượng thật đòi hỏi hàng nghìn lệnh ghi mỗi giây lên cùng một đối tượng (bộ đếm check-in phòng LabFlow, lượt xem bài học, dữ liệu cảm biến IoT, sự kiện flash sale), bạn phải <strong>thiết kế lại đường đi của lệnh ghi vào PostgreSQL</strong>. Có ba khuôn mẫu thực chiến — mỗi cách có đánh đổi rõ ràng giữa độ bền dữ liệu và độ trễ:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1. Chia mảnh bộ đếm (Sharded Counter)</span><span class="lz-v">Tách 1 dòng nóng thành <code>K</code> dòng nhỏ (vd <code>16</code> shard theo khoá <code>(room_id, shard_id)</code>). Mỗi request chọn ngẫu nhiên/xoay vòng 1 shard để <code>UPDATE</code>. Lúc đọc thì gọi <code>SUM(view_count)</code>. <strong>Bền vững ACID 100% trong PostgreSQL</strong>, không thêm hạ tầng, giảm đụng khoá <code>K</code> lần!</span></div>
<div class="lz-layer"><span class="lz-k">2. Gom ghi (Write Coalescing qua Redis)</span><span class="lz-v">Cộng nguyên tử trong RAM của Redis (<code>INCR</code> / <code>HINCRBY</code>), rồi định kỳ mỗi 100 ms&ndash;5 giây dùng Lua script rút sạch phần chênh lệch (delta) và ghi <strong>DUY NHẤT 1 câu <code>UPDATE</code></strong> vào PostgreSQL. Biến 26.000 lệnh ghi thành ~14 lệnh! Đánh đổi: có thể mất dữ liệu trong 1 cửa sổ flush nếu Redis sập đột ngột khi không bật AOF.</span></div>
<div class="lz-layer"><span class="lz-k">3. Hàng đợi + Worker gom lô (Queue + Batch)</span><span class="lz-v">Khi mỗi lệnh ghi mang nội dung riêng không gộp thành 1 con số được (nhật ký check-in, audit log, xác nhận đặt phòng, gửi email), đẩy sự kiện vào hàng đợi (trả HTTP <code>202 Accepted</code>) rồi để worker chạy nền rút từng lô 100 sự kiện ghi gọn bằng <strong>1 câu SQL <code>INSERT ... SELECT * FROM unnest(...)</code></strong>. Bạn sẽ học kỹ thiết kế hàng đợi, BullMQ, retry, idempotency và xử lý job chết ở <a href="/courses/background-jobs">Hàng đợi &amp; Việc chạy nền (/courses/background-jobs)</a> (và luồng sự kiện lớn ở <a href="/courses/kafka">Apache Kafka</a>).</span></div>
</div>

<p>Ta hãy đo cả ba cách sửa đặt cạnh mốc ban đầu trên <strong>PostgreSQL 14 + Redis 8.2.2</strong> thật! Demo 3 dựng một HTTP server nhận <strong>32 client <code>POST</code> đồng thời</strong> (1,4 giây mỗi chiến lược). Ở mốc Baseline và Sharding, mỗi request chạy một giao dịch thực tế giữ khoá dòng ~3 ms (mô phỏng kiểm tra nghiệp vụ + cộng bộ đếm trong <code>BEGIN..COMMIT</code>). Ở chiến lược Gom ghi, API tăng bộ đếm trên Redis RAM và bộ hẹn giờ chạy nền rút delta nguyên tử bằng Lua để xả xuống PostgreSQL mỗi 100 ms. Ở chiến lược Hàng đợi, API đẩy sự kiện vào danh sách Redis (<code>202 Accepted</code>) còn worker chạy nền gom từng lô 100 sự kiện ghi một phát bằng <code>UNNEST</code>. Cuối cùng Demo 3 truy vấn ngược PostgreSQL để kiểm chứng <strong>không mất một lượt ghi nào</strong> ở cả 4 cách!</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-8-5-phan-trang-khoa/03-gom-ghi-hang-doi.mjs (trích đoạn lõi các chiến lược tối ưu)</span>
<span class="tok-comment">// Cần cong-cu/pg-tam.mjs và cong-cu/redis-tam.mjs dựng ở Bài 0.3 (perf-0-3-cai-lab)</span>

<span class="tok-comment">// Cách 2: Lua rút delta nguyên tử + 1 câu UPDATE gom vào PostgreSQL mỗi 100ms</span>
const POP_DELTA_LUA = &#96;
  local v = redis.call(&#39;GET&#39;, KEYS[1])
  if not v or tonumber(v) == 0 then return 0 end
  redis.call(&#39;DEL&#39;, KEYS[1])
  return tonumber(v)
&#96;;
const delta = Number(await redis.eval(POP_DELTA_LUA, 1, &#39;labflow:room:2:views&#39;));
if (delta &gt; 0) {
  await pool.query(&#96;UPDATE lab_room_views SET view_count = view_count + &#36;{delta} WHERE room_id = 2;&#96;);
}

<span class="tok-comment">// Cách 3: Worker rút tối đa 100 sự kiện từ hàng đợi Redis -&gt; 1 câu SQL INSERT UNNEST</span>
const raw = await redis.lpop(&#39;labflow:queue:checkins&#39;, 100);
if (!raw || raw.length === 0) return;
const roomIds = [];
const userIds = [];
const tsList = [];
for (const item of raw) {
  const [r, u, t] = item.split(&#39;:&#39;); <span class="tok-comment">// dữ liệu đẩy vào dạng &quot;roomId:userId:timestampMs&quot;</span>
  roomIds.push(Number(r));
  userIds.push(Number(u));
  tsList.push(Number(t));
}
await pool.query(&#96;
  INSERT INTO lab_checkin_events (room_id, user_id, created_ms)
  SELECT * FROM unnest(
    ARRAY[&#36;{roomIds.join(&#39;,&#39;)}]::int[],
    ARRAY[&#36;{userIds.join(&#39;,&#39;)}]::int[],
    ARRAY[&#36;{tsList.join(&#39;,&#39;)}]::bigint[]
  );
&#96;);</code></pre>

<p>Chạy Demo 3 trên máy bạn (~8 giây):</p>
<pre><code class="language-bash">node chay/perf-8-5-phan-trang-khoa/03-gom-ghi-hang-doi.mjs</code></pre>

<p>Output chạy thật đo trên máy soạn (macOS arm64, Node v26.8.1, PostgreSQL 14.19, Redis 8.2.2, một lần chạy — máy bạn sẽ khác):</p>

<div class="out">=== DEMO 3: GIAI CUU DONG NONG — SHARDING, GOM GHI REDIS VA HANG DOI WORKER ===
Env: darwin arm64 | Node v26.8.1 | PostgreSQL 14.19 (Homebrew) | Redis 8.2.2
Workload: 32 client HTTP POST dong thoi (mo hinh dong, 1400ms/cach; tx truc tiep/shard co 3ms viec)

Chien luoc                      |   HTTP RPS |   p50 ms |   p95 ms |   p99 ms | So lenh ghi PG | Luu du?
--------------------------------+------------+----------+----------+----------+----------------+--------
0. Truc tiep 1 dong (Baseline)  |      238.3 |   113.11 |   256.24 |   342.21 |            363 | 363/363
1. Chia 16 shard trong PG       |     4044.4 |     7.85 |     9.81 |    12.62 |           5707 | 5707/5707
2. Gom ghi Redis -&gt; flush 100ms |    18825.4 |     1.60 |     2.11 |     3.50 |             14 | 26372/26372
3. Hang doi Redis -&gt; UNNEST 100 |    11115.6 |     2.04 |     5.51 |    12.70 |            485 | 15599/15599

=&gt; Chia 16 shard PG: RPS tang 17.0x, p95 giam 26.1x (van ben vung 100% trong PG).
=&gt; Gom ghi Redis + flush: RPS tang 79.0x, giam so cau UPDATE vao PG tu 26372 xuong 14 lenh (1884x it ghi hon!).
=&gt; Hang doi Redis + Worker UNNEST: RPS tang 46.6x, ghi tron 15599 su kien rieng chi bang 485 cau INSERT!</div>

<p>Đặt bảng so sánh trước/sau này trước mặt để chọn đúng phương án theo yêu cầu nghiệp vụ:</p>

<table>
<thead>
<tr><th>Chiến lược</th><th>Số đo RPS &amp; p95 (Demo 3)</th><th>Số lệnh ghi PG</th><th>Độ bền &amp; nhất quán</th><th>Hợp với bài toán nào</th></tr>
</thead>
<tbody>
<tr>
  <td><strong>0. Ghi trực tiếp 1 dòng</strong></td>
  <td>238,3 RPS &middot; <code>256,24 ms</code></td>
  <td>363</td>
  <td>ACID chặt, đọc thấy ngay</td>
  <td>Tải ghi thấp (&lt;50 ghi/giây/dòng), số dư tiền chặt chẽ</td>
</tr>
<tr>
  <td><strong>1. Chia 16 shard (PG)</strong></td>
  <td><strong>4.044,4 RPS (17,0&times;)</strong> &middot; <strong><code>9,81 ms</code> (26,1&times;)</strong></td>
  <td>5.707</td>
  <td><strong>ACID chặt 100%</strong>, đọc cộng <code>SUM</code></td>
  <td>Bộ đếm/hạn mức ghi cao nhưng KHÔNG ĐƯỢC mất lượt đã commit</td>
</tr>
<tr>
  <td><strong>2. Gom ghi Redis &rarr; flush</strong></td>
  <td><strong>18.825,4 RPS (79,0&times;)</strong> &middot; <strong><code>2,11 ms</code> (121,4&times;)</strong></td>
  <td><strong>14 (ít hơn 1.884&times;!)</strong></td>
  <td>Nhất quán cuối (trễ 100 ms), rủi ro nhỏ nếu Redis sập</td>
  <td>Lượt xem, lượt thích, nhịp tim tiến độ học, thống kê phi tài chính</td>
</tr>
<tr>
  <td><strong>3. Hàng đợi + Worker <code>UNNEST</code></strong></td>
  <td><strong>11.115,6 RPS (46,6&times;)</strong> &middot; <strong><code>5,51 ms</code> (46,5&times;)</strong></td>
  <td><strong>485</strong> (lưu đủ 15.599 dòng!)</td>
  <td>Bất đồng bộ (<code>202 Accepted</code>); bền khi dùng BullMQ + retry</td>
  <td>Dữ liệu IoT, nhật ký check-in, xử lý đặt phòng nền (<a href="/courses/background-jobs">/courses/background-jobs</a>)</td>
</tr>
</tbody>
</table>

<p><strong>Lưu ý sống còn với tồn kho chặt (như chỗ ngồi cuối cùng trong phòng LabFlow hay món hàng cuối ngày flash sale):</strong> bạn KHÔNG thể dùng gom ghi trì hoãn (eventual write-behind) nếu tuyệt đối cấm bán lố (oversell)! Thay vào đó, hãy làm giao dịch giữ chỗ thật ngắn (cấm mọi lời gọi mạng ngoài bên trong <code>BEGIN..COMMIT</code> — đẩy thanh toán/email sang <a href="/courses/background-jobs">Hàng đợi &amp; Việc chạy nền</a>), hoặc giữ suất nguyên tử trên Redis (<code>DECR</code> &ge; 0) rồi chốt sổ bất đồng bộ, hoặc <strong>tách tồn kho thành từng dòng ghế riêng</strong> (<code>seat_id = 1..50</code>) để hai sinh viên khoá hai dòng khác nhau thay vì giành nhau một ô <code>rooms.remaining_seats</code>!</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — đọc <code>GET</code> rồi mới gọi <code>DEL</code> (không nguyên tử) khi xả bộ đếm gom ghi từ Redis.</strong> Nếu bộ xả chạy <code>const delta = await redis.get(key)</code>, gửi <code>UPDATE ... + delta</code> vào PostgreSQL, rồi sau đó mới gọi <code>await redis.del(key)</code>, thì MỌI lệnh <code>INCR</code> chạy tới trong khoảng 2 mili-giây giữa <code>GET</code> và <code>DEL</code> sẽ bị <strong>xoá sạch không dấu vết</strong>! Luôn rút delta một cách nguyên tử (bằng Lua script như <code>POP_DELTA_LUA</code> ở Demo 3, hoặc <code>GETSET</code> / <code>RENAME</code> sang khoá tạm) — và nếu câu <code>UPDATE</code> vào PostgreSQL báo lỗi thì cộng trả <code>delta</code> lại bằng <code>INCRBY</code> để không mất dữ liệu.</p></div>

<h3>5. Nếu&hellip; thì sao? Góc kẻ xấu và sự cố thật</h3>

<ul>
  <li><strong>Nếu kẻ xấu hoặc bot cào dữ liệu liên tục gọi <code>GET /api/logs?page=50000&amp;limit=20</code>? (Tấn công khuếch đại <code>OFFSET</code> sâu):</strong> Nhớ lại Demo 1 — chỉ một HTTP request dài chưa tới 100 byte chứa <code>OFFSET 200.000</code> đã ép PostgreSQL quét <strong>7.020 trang 8 KB</strong> (~56 MB!) và kéo sập thông lượng <strong>22,5 lần</strong>. Kẻ tấn công không cần botnet khổng lồ để đánh sập VPS của bạn: chỉ 20 kết nối bắn vòng lặp vào các trang sâu đủ làm CPU PostgreSQL chạm 100% và làm người dùng thật đứng hình! <em>Cách phòng:</em> đổi API công khai sang keyset cursor mờ; nếu bắt buộc giữ <code>page</code> thì chặn cứng <code>offset &lt;= 2000</code> (quá ngưỡng trả <code>400 Bad Request</code>), chặn <code>limit &lt;= 100</code>, giới hạn tần suất theo IP (bạn sẽ học kỹ phòng thủ lưu lượng ở <a href="/courses/ddos-protection">/courses/ddos-protection</a>) và bật <code>statement_timeout</code>.</li>
  <li><strong>Nếu kẻ xấu cố tình ghim khoá trên dòng nóng? (Ghim khoá / làm đói hàng tồn):</strong> Nếu API đặt phòng mở giao dịch, khoá dòng phòng nóng rồi gọi một webhook chậm hoặc chờ bước phía client trước khi commit, chỉ 1&ndash;5 kết nối cố ý chậm có thể khoá cứng cả phòng lab không ai đặt được! <em>Cách phòng:</em> cấm tuyệt đối gọi mạng ngoài, đọc đĩa hay chờ người dùng bên trong <code>BEGIN..COMMIT</code>; đặt sẵn <code>lock_timeout</code> (vd <code>2s</code>), <code>statement_timeout</code> (vd <code>5s</code>) và <code>idle_in_transaction_session_timeout</code> (vd <code>10s</code>) trên role ứng dụng; đẩy tác vụ phụ ra <a href="/courses/background-jobs">/courses/background-jobs</a>.</li>
  <li><strong>Sự cố thật — Ticketmaster đợt bán trước vé Eras Tour (15/11/2022):</strong> Khi lượng người mua vé tour diễn Taylor Swift dồn đồng loạt vào cùng một nhóm suất vé/sự kiện hữu hạn, tranh chấp cực lớn và quá tải đã làm hệ thống bán vé tắc nghẽn và gặp sự cố diện rộng. <em>Bài học:</em> không một dòng nóng hay luồng thanh toán đồng bộ đơn lẻ nào chịu nổi sóng flash sale trực tiếp — hệ thống buộc phải có phòng chờ (waiting room), hàng đợi bất đồng bộ và phân mảnh tồn kho.</li>
  <li><strong>Bài học kiến trúc thật — Discord (06/03/2023):</strong> Trong bài viết kỹ thuật chính thức <em>&quot;How Discord Stores Trillions of Messages&quot;</em>, Discord kể việc tự viết tầng &quot;data services&quot; bằng Rust đứng trước CSDL có cơ chế <strong>gom request trùng (request coalescing)</strong> cho cùng kênh/phân vùng nóng, kết hợp chuyển từ 177 nút Cassandra sang 72 nút ScyllaDB — kéo p99 đọc tin cũ từ <code>40&ndash;125 ms</code> xuống <code>15 ms</code> và p99 ghi từ <code>5&ndash;70 ms</code> xuống <code>5 ms</code>. <em>Bài học:</em> gom/đệm lưu lượng nóng trước khi chạm tới tầng lưu trữ mang lại cú nhảy vọt cho đuôi độ trễ.</li>
</ul>

<div class="note-ct"><strong>Liên hệ thật với cuongthai.com:</strong> Nhớ lại ghi chú vận hành thật của web ta: Cloudflare cắt mọi request gốc kéo dài quá <strong>~100&ndash;125 giây</strong> bằng lỗi <code>HTTP 524</code>. Nếu một giao dịch quên đóng (<code>idle in transaction</code>) hay một lệnh migration chậm khoá cứng bảng nóng trên VPS 6 GB, hàng đợi request Express sẽ treo cho tới khi Cloudflare cắt đứt bằng <code>524</code> dù container Express trông vẫn đang sống! Hãy để ý cách CT Work xử lý nhiều agent AI cùng nhận việc: thay vì ôm một khoá dòng PostgreSQL suốt lúc agent suy nghĩ, nó dùng cơ chế <strong>thuê việc có hạn (lease) + gửi nhịp tim (heartbeat)</strong> bằng các lệnh cập nhật siêu ngắn, kèm bộ quét mỗi 60 giây đánh dấu <code>Blocked</code> nếu lease hết hạn — đúng khuôn mẫu chuẩn để không bao giờ ôm khoá DB qua việc chậm.</div>

<h3>6. Ở công ty làm thế nào</h3>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Bơm dữ liệu staging đủ lớn trước khi load test</div><div class="lz-nsub">Bảng staging có 500 dòng sẽ làm <code>OFFSET 20</code> và <code>SELECT count(*)</code> trông nhanh như chớp (<code>0,1 ms</code>). Trước khi duyệt bản phát hành, đội phải bơm bảng staging lên cỡ gần production (100 nghìn&ndash;10 triệu dòng), chốt tiêu chí đạt/không đạt từ SLO (vd <code>p95 &lt; 100 ms</code> ở trang sâu và ghi nóng), báo trước lịch test và chạy trên staging có người duyệt.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Bật sẵn công cụ ghi dấu khoá và hàng rào timeout từ ngày đầu</div><div class="lz-nsub">Bật <code>log_lock_waits = on</code> trong <code>postgresql.conf</code>, và đặt mặc định theo role ứng dụng: <code>lock_timeout = &#39;2s&#39;</code>, <code>statement_timeout = &#39;5s&#39;</code>, <code>idle_in_transaction_session_timeout = &#39;10s&#39;</code>. Đặt cảnh báo ngay khi số phiên bị chặn trong <code>pg_stat_activity</code> lớn hơn 0 kéo dài quá 10 giây.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Bảo vệ lệnh migration DDL bằng <code>lock_timeout</code> + thử lại</div><div class="lz-nsub">Ngay cả một câu <code>ALTER TABLE</code> &quot;nhanh&quot; cũng xin khoá <code>ACCESS EXCLUSIVE</code>. Nếu đang có 1 câu <code>SELECT</code> báo cáo chạy chậm, câu <code>ALTER TABLE</code> phải đứng chờ — và <em>MỌI câu <code>SELECT</code>, <code>UPDATE</code> đến sau đều bị xếp hàng kẹt cứng sau câu <code>ALTER TABLE</code> đang chờ đó</em>, làm đơ toàn bộ web! Luôn bọc migration bằng <code>SET lock_timeout = &#39;2s&#39;</code> rồi thử lại có lùi dần (backoff), và tạo chỉ mục bằng <code>CREATE INDEX CONCURRENTLY</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Gửi báo cáo trước/sau và gắn chốt chặn trong CI</div><div class="lz-nsub">Gửi tech lead bảng số đo trước/sau ngắn gọn (như bảng Demo 1 và Demo 3: RPS, p95, số trang/truy vấn, số lệnh ghi PG/giây) và đặt bài smoke hiệu năng trong CI để chặn sớm các endpoint <code>OFFSET</code> không trần hoặc giao dịch ôm việc chậm trước khi gộp nhánh.</div></div></div>
</div>

<h3>7. Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] &quot;Vì sao <code>LIMIT 20 OFFSET 200000</code> vẫn chậm dù đã có index trên <code>(created_at DESC, id DESC)</code>, và bạn sửa thế nào?&quot;</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Vì chỉ mục B-tree trong PostgreSQL không lưu sẵn số lượng dòng của từng nhánh con (do MVCC làm mỗi giao dịch thấy một ảnh chụp khác nhau), nên PostgreSQL vẫn phải duyệt qua đủ 200.020 mục, kiểm tra trang bảng rồi vứt bỏ 200.000 dòng đầu chỉ để trả 20 dòng cuối. Ở Demo 1 trên 300.000 dòng, <code>OFFSET 200.000</code> đọc tới <strong>7.020 trang/truy vấn</strong> và chỉ đạt <code>478,9 RPS</code> (<code>p95 = 68,23 ms</code>), trong khi đổi sang <strong>keyset pagination</strong> (<code>WHERE (created_at, id) &lt; ($1, $2) ORDER BY created_at DESC, id DESC LIMIT 20</code>) nhảy thẳng tới mốc con trỏ chỉ tốn <strong>4,0 trang/truy vấn</strong> — đạt <strong>10.782,0 RPS</strong> (<strong>nhanh gấp 22,5 lần</strong>) với <code>p95 = 3,25 ms</code>! Đồng thời bỏ <code>SELECT count(*)</code> thừa bằng cách lấy <code>LIMIT + 1</code> dòng để kiểm tra <code>hasMore</code>.</li>
      <li><em>Câu hỏi đào sâu &quot;Vì sao?&quot;:</em> &quot;Nếu quản lý sản phẩm nhất quyết đòi giao diện bấm nhảy thẳng tới Trang 50 thì sao?&quot; &rarr; Dùng <strong>Deferred Join (tra dòng muộn)</strong> để truy vấn con lướt qua các ID trong Index-Only Scan mà không kéo trang bảng (tăng 1,7 lần RPS và giảm 8,3 lần số trang ở Demo 1), KÈM chặn trần số trang tối đa (vd trang 100) và khuyến khích lọc/tìm kiếm.</li>
      <li><em>Lỗi hay gặp:</em> Trả lời &quot;thêm index cho <code>created_at</code> là <code>OFFSET</code> thành <code>O(1)</code>&quot; hoặc quên thêm cột khoá phụ duy nhất như <code>id</code> vào con trỏ nên sót/trùng dòng khi nhiều bản ghi trùng dấu giờ.</li>
    </ul>
  </li>
  <li><strong>[Junior &middot; 1&ndash;2 năm] &quot;Lúc mở đăng ký phòng lab hay flash sale, độ trễ API vọt lên trên 1 giây nhưng CPU PostgreSQL chỉ dưới 15%. Chuyện gì đang xảy ra và bạn kiểm tra trực tiếp thế nào?&quot;</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> CPU thấp đi kèm độ trễ vọt cao là dấu hiệu kinh điển của <strong>tranh chấp khoá (lock contention)</strong> — thường do nhiều request cùng ghi một dòng nóng hoặc có phiên <code>idle in transaction</code> đang giữ khoá. Tôi chạy ngay câu truy vấn ghép <code>pg_stat_activity</code>, <code>pg_locks</code> và <code>pg_blocking_pids(pid)</code>, lọc các phiên có <code>wait_event_type = &#39;Lock&#39;</code> (người chờ #1 mang <code>Lock/transactionid</code>, người chờ sau mang <code>Lock/tuple</code>) rồi lần theo cột <code>blocked_by</code> tới đúng kẻ chặn gốc có <code>blocked_by = {}</code> (rất hay đang ở trạng thái <code>idle in transaction</code>).</li>
      <li><em>Câu hỏi đào sâu &quot;Vì sao?&quot;:</em> &quot;Tìm ra PID chặn gốc đang <code>idle in transaction</code> rồi, sao chạy <code>pg_cancel_backend(pid)</code> lại không ăn thua?&quot; &rarr; Vì <code>pg_cancel_backend</code> chỉ huỷ câu SQL đang chạy (<code>active</code>); phiên <code>idle in transaction</code> đang ngồi chờ client nên phải dùng <code>pg_terminate_backend(pid)</code>, và về lâu dài bật <code>idle_in_transaction_session_timeout</code>.</li>
      <li><em>Lỗi hay gặp:</em> Khởi động lại container API một cách mù quáng hoặc giết nhầm các PID đang chờ thay vì lần theo <code>pg_blocking_pids()</code> lên đúng PID chặn gốc.</li>
    </ul>
  </li>
  <li><strong>[Mid-level] &quot;Nhóm mình đã đặt <code>lock_timeout = &#39;80ms&#39;</code> cho câu <code>UPDATE</code> dòng nóng, vậy mà dưới tải <code>p95</code> vẫn vọt lên 1.200 ms với 0 lỗi <code>55P03</code>. Sao lại có chuyện vô lý thế?&quot;</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Trong PostgreSQL, <code>lock_timeout</code> chỉ giới hạn <strong>từng lần xin khoá đơn lẻ</strong>, không giới hạn tổng thời gian cả câu lệnh. Khi 24 client xếp hàng trên một dòng nóng mà các phiên trước commit mỗi 20 ms, mỗi lệnh <code>UPDATE</code> + commit theo MVCC sinh ra một <code>ctid</code> mới (địa chỉ vật lý <code>(trang, vị trí)</code> của phiên bản dòng trong bảng), đánh thức hàng chờ nhảy sang khoá phiên bản mới — và đặt lại đồng hồ <code>lock_timeout</code> mỗi 20 ms! Vì 20 ms &lt; 80 ms nên <code>lock_timeout</code> không bao giờ nổ dù tổng chờ đã qua 1.200 ms (đúng như Demo 2 Kịch bản 4 đã đo!). Cách sửa là đặt song song <strong><code>lock_timeout</code></strong> (bắt một blocker chậm đơn lẻ) cùng <strong><code>statement_timeout</code></strong> (chặn tổng thời gian câu lệnh — cắt <code>p95</code> từ <code>1.177 ms</code> xuống <code>97 ms</code> ở Demo 2 Kịch bản 5), đồng thời lôi việc chậm ra khỏi <code>BEGIN..COMMIT</code>.</li>
      <li><em>Câu hỏi đào sâu &quot;Vì sao?&quot;:</em> &quot;Vì sao bảng dòng nóng nên đặt <code>fillfactor = 80</code> và tránh gắn index lên cột <code>view_count</code>?&quot; &rarr; Để PostgreSQL dùng được <strong>HOT (Heap-Only Tuple) update</strong> (đạt 99,8% ở Demo 2), ghi phiên bản mới ngay trong cùng trang bảng 8 KB mà không phải cập nhật cây B-tree.</li>
      <li><em>Lỗi hay gặp:</em> Tưởng <code>lock_timeout</code> chặn được tổng thời gian chạy câu SQL, hoặc tăng <code>deadlock_timeout</code> lên để &quot;bớt lỗi khoá&quot;.</li>
    </ul>
  </li>
  <li><strong>[Senior / SRE &middot; 3+ năm] &quot;Một bộ đếm phòng/sản phẩm nhận 15.000 lượt tăng mỗi giây lúc cao điểm. Hãy so sánh chia shard trong PostgreSQL, gom ghi qua Redis và hàng đợi + worker gom lô — khi nào chọn cách nào?&quot;</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Chọn dựa trên <strong>cam kết độ bền dữ liệu</strong> và <strong>hình dạng dữ liệu ghi</strong>:
        (1) <strong>Chia mảnh (Sharded counter) trong PG</strong> (vd 16 shard, tăng <code>17,0&times;</code> RPS ở Demo 3) khi cần <strong>bền vững ACID 100%</strong> trong PostgreSQL, không được mất lượt nào nếu Redis khởi động lại; lúc đọc lấy <code>SUM</code> trên 16 shard.
        (2) <strong>Gom ghi qua Redis + xả định kỳ bằng Lua nguyên tử</strong> (tăng <code>79,0&times;</code> RPS, giảm <code>1.884&times;</code> số lệnh ghi PG ở Demo 3) khi dữ liệu gộp được thành con số cộng dồn (lượt xem, lượt thích, telemetry) và chấp nhận rủi ro mất vài trăm mili-giây delta nếu Redis sập đột ngột.
        (3) <strong>Hàng đợi bất đồng bộ (BullMQ/Redis) + worker <code>UNNEST</code></strong> (tăng <code>46,6&times;</code> RPS, ghi 15.599 dòng bằng 485 câu INSERT ở Demo 3) khi mỗi request là một sự kiện riêng (audit log, check-in, đơn hàng) không gộp thành 1 số được — API trả <code>202 Accepted</code>, còn retry và idempotency do worker lo.</li>
      <li><em>Câu hỏi đào sâu &quot;Vì sao?&quot;:</em> &quot;Với 5 ghế lab cuối cùng tuyệt đối không được đặt lố (oversell) thì xử lý thế nào?&quot; &rarr; Không dùng gom ghi trì hoãn; hãy tách thành từng dòng ghế riêng (người đặt khoá các dòng khác nhau), hoặc trừ hạn mức nguyên tử trên Redis (<code>DECR</code> &ge; 0) / giao dịch DB siêu ngắn không chứa lời gọi mạng ngoài, đẩy phần thanh toán và email ra hàng đợi nền.</li>
      <li><em>Lỗi hay gặp:</em> Dùng <code>GET</code> rồi <code>DEL</code> tách rời khi flush Redis (làm mất âm thầm các lượt tăng chen giữa hai lệnh) hoặc nhét lời gọi cổng thanh toán vào trong giao dịch đang giữ khoá tồn kho.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li><strong>Chạy đủ cả ba chương trình đo thật trên máy bạn</strong> ở địa chỉ <code>127.0.0.1</code> (cần <code>cong-cu/pg-tam.mjs</code> và <code>cong-cu/redis-tam.mjs</code> dựng ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Bài 0.3</a>):<br>
  <code>node chay/perf-8-5-phan-trang-khoa/01-offset-vs-keyset-duoi-tai.mjs</code><br>
  <code>node chay/perf-8-5-phan-trang-khoa/02-dong-nong-pg-locks.mjs</code><br>
  <code>node chay/perf-8-5-phan-trang-khoa/03-gom-ghi-hang-doi.mjs</code></li>
  <li><strong>Kiểm chứng đường cong <code>O(1)</code> theo độ sâu trang so với <code>O(N)</code> của <code>OFFSET</code> (Demo 1):</strong> Mở <code>chay/perf-8-5-phan-trang-khoa/01-offset-vs-keyset-duoi-tai.mjs</code>, tạm sửa <code>const DEEP = 200_000;</code> thành <code>280_000</code>, chạy lại và xác nhận RPS của <code>OFFSET</code> tụt sâu hơn cùng số trang/truy vấn tăng tuyến tính (~9.800 trang), trong khi <code>Keyset (Seek)</code> vẫn đứng im ở <strong>4,0 trang/truy vấn</strong> và RPS gần như không đổi (hằng số theo độ sâu trang, còn theo tổng số dòng bảng vẫn là <code>O(log N)</code>). Xong nhớ trả lại <code>200_000</code>.</li>
  <li><strong>Đo thử độ nhạy số shard (Demo 3):</strong> Mở <code>chay/perf-8-5-phan-trang-khoa/03-gom-ghi-hang-doi.mjs</code>, tạm sửa <code>const SHARDS = 16;</code> thành <code>4</code>, chạy lại Demo 3 rồi so RPS và <code>p95</code> của Cách 1 giữa <code>4</code> shard và <code>16</code> shard — quan sát thông lượng tăng gần tỉ lệ thuận với số shard cho tới khi chạm trần pool 20 kết nối. Trả lại <code>SHARDS = 16</code> khi xong.</li>
  <li><strong>Ghi nhật ký Bài 8.5 vào <code>perf-log.md</code>:</strong> Nối thêm mục Bài 8.5 vào tệp <code>perf-log.md</code> (tạo từ <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-4-lab">Lab 0</a>), ghi lại mức tăng tốc Keyset vs <code>OFFSET</code> trên máy bạn, mức sập RPS khi kẹt 20 ms trong giao dịch dòng nóng, và bảng phân loại endpoint của LabFlow (endpoint nào dùng Keyset, endpoint nào dùng shard PG, gom ghi Redis hay hàng đợi nền).</li>
</ol>
<p><strong>Đạt khi:</strong> Cả ba lệnh đều thoát với mã <code>0</code> (không để sót tiến trình PostgreSQL hay Redis nào chạy nền), bạn tự đo và xác nhận Keyset giữ nguyên <code>4,0</code> trang/truy vấn tại độ sâu <code>280.000</code>, đo được chênh lệch giữa <code>SHARDS = 4</code> và <code>16</code> ở Demo 3, và đã cập nhật đủ số liệu cùng quyết định thiết kế LabFlow vào <code>perf-log.md</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Keyset / Seek Pagination (Phân trang theo khoá mốc)</span><span class="v">Phân trang bằng điều kiện mốc có chỉ mục như <code>WHERE (created_at, id) &lt; ($1, $2)</code> để trang 12.500 đọc đúng 4&ndash;5 trang B-tree y như trang 1.</span></div>
  <div class="kv"><span class="k">Deferred Join (Nối trễ / Tra dòng muộn)</span><span class="v">Lướt qua các dòng bị bỏ của <code>OFFSET</code> trên chỉ mục mỏng (Index-Only Scan) rồi mới nối ngược về bảng chính cho đúng 20 ID cuối.</span></div>
  <div class="kv"><span class="k">Hot-Row Write Contention (Tranh chấp ghi trên dòng nóng)</span><span class="v">Hiện tượng thông lượng sập mạnh khi nhiều giao dịch đồng thời phải xếp hàng chờ khoá độc quyền trên cùng một dòng CSDL.</span></div>
  <div class="kv"><span class="k"><code>pg_locks</code> &amp; <code>pg_blocking_pids()</code> (Khung nhìn khoá &amp; hàm truy PID chặn)</span><span class="v">Công cụ hệ thống của PostgreSQL ghép cùng <code>pg_stat_activity</code> để lần ngược hàng chờ khoá (<code>Lock/transactionid</code> &rarr; <code>Lock/tuple</code>) về đúng phiên chặn gốc.</span></div>
  <div class="kv"><span class="k"><code>lock_timeout</code> vs <code>statement_timeout</code> (Hạn chờ khoá vs Hạn chạy câu lệnh)</span><span class="v"><code>lock_timeout</code> (<code>55P03</code>) chặn thời gian chờ một lần xin khoá đơn lẻ, còn <code>statement_timeout</code> (<code>57014</code>) chặn tổng thời gian cả câu SQL qua nhiều bước nhảy khoá liên tiếp.</span></div>
  <div class="kv"><span class="k">Sharded Counter (Bộ đếm chia mảnh)</span><span class="v">Tách một dòng đếm nóng thành <code>K</code> dòng trong PostgreSQL để nhân song song lượt ghi mà vẫn giữ nguyên độ bền ACID.</span></div>
  <div class="kv"><span class="k">Write Coalescing &amp; Async Batching (Gom ghi &amp; Xử lý lô bất đồng bộ)</span><span class="v">Hấp thụ lưu lượng ghi lớn bằng bộ đệm Redis (xả định kỳ bằng Lua nguyên tử) hoặc hàng đợi + worker <code>UNNEST</code> để giảm hàng trăm tới hàng nghìn lần số lệnh ghi vào PostgreSQL.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong><code>OFFSET</code> sâu là công sức tuyến tính rồi đem vứt bỏ:</strong> ở Demo 1 (300.000 dòng, 24 client ở độ sâu 200.000), <strong>Keyset pagination</strong> cho <strong>RPS cao gấp 22,5 lần</strong> (<code>10.782,0</code> so với <code>478,9</code>), <strong>p95 nhanh gấp 21,0 lần</strong> (<code>3,25 ms</code> so với <code>68,23 ms</code>) và đọc <strong>ít hơn 1.755 lần số trang</strong> (<code>4,0</code> so với <code>7.020,0</code>); khi giao diện bắt buộc số trang, <strong>Deferred Join</strong> giảm <code>8,3 lần</code> số trang (vẫn là <code>O(N)</code> — luôn chặn trần số trang và bỏ <code>SELECT count(*)</code> thừa).</li>
  <li><strong>Một dòng nóng tuần tự hoá cả dàn máy chủ:</strong> ở Demo 2, chỉ thêm 20 ms việc trong <code>BEGIN..COMMIT</code> trên <code>room_id = 1</code> làm thông lượng sụp đổ <strong>1.294,6 lần</strong> (<code>56.199,2 &rarr; 43,4 RPS</code>) và <code>p95</code> phình <strong>1.569,7 lần</strong> (<code>0,75 &rarr; 1.176,97 ms</code>). Giữ giao dịch cực ngắn và tuyệt đối không gọi API bên ngoài khi đang giữ khoá dòng!</li>
  <li><strong>Luôn đặt song song <code>lock_timeout</code> VÀ <code>statement_timeout</code> (cùng <code>idle_in_transaction_session_timeout</code>):</strong> Demo 2 chứng minh <code>lock_timeout = &#39;80ms&#39;</code> bắt gọn một blocker đơn lẻ (<code>55P03</code>) nhưng lọt hàng chờ nhảy <code>ctid</code> mỗi 20 ms, còn <code>statement_timeout = &#39;80ms&#39;</code> (<code>57014</code>) cắt <code>p95</code> từ <code>1.177 ms</code> xuống <code>97,15 ms</code>.</li>
  <li><strong>Chẩn đoán khoá sống bằng cách truy về <code>blocked_by = {}</code>:</strong> ghép <code>pg_stat_activity</code> + <code>pg_locks</code> + <code>pg_blocking_pids(pid)</code> để tách kẻ chặn gốc khỏi hàng người chờ <code>Lock/transactionid</code> và <code>Lock/tuple</code>, đồng thời bật sẵn <code>log_lock_waits = on</code> trước khi sự cố xảy ra.</li>
  <li><strong>Chọn cách giải cứu ghi theo cam kết dữ liệu (Demo 3):</strong> dùng <strong>chia 16 shard PG</strong> (tăng <code>17,0&times;</code> RPS) cho bộ đếm cần ACID chặt, <strong>gom ghi Redis bằng Lua nguyên tử</strong> (tăng <code>79,0&times;</code> RPS, giảm <code>1.884&times;</code> số lệnh ghi PG) cho bộ đếm cộng dồn, và <strong>hàng đợi + worker <code>UNNEST</code></strong> (tăng <code>46,6&times;</code> RPS) cho từng sự kiện riêng biệt (sẽ học kỹ ở <a href="/courses/background-jobs">/courses/background-jobs</a>).</li>
  <li>Bài tiếp theo, bạn sẽ tổng hợp toàn bộ Chương 8 trong <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-6-lab">Bài 8.6 — 🧪 Lab chương 8 + 🛠 Mốc dự án 8</a>, trước khi bước sang <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-1-tang-cache">Chương 9 — Cache và CDN</a>.</li>
</ul>

<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức PostgreSQL — Concurrency Control &amp; System Views</span><span class="lc-sub">Tra cứu khoá dòng, pg_locks, pg_stat_activity, pg_blocking_pids(), lock_timeout, statement_timeout, log_lock_waits và tối ưu fillfactor/HOT update.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/pgstatstatements.html" target="_blank" rel="noopener">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">Tài liệu PostgreSQL — pg_stat_statements</span><span class="lc-sub">Cách theo dõi shared_blks_hit và total_exec_time theo từng câu SQL chuẩn hoá để phát hiện các truy vấn OFFSET sâu đang đốt bộ đệm dưới tải.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Redis</span><span class="lc-sub">Tra cứu bộ đếm nguyên tử INCR/HINCRBY, Lua script (EVAL) để xả delta không mất lượt và hàng đợi danh sách/stream sau các API ghi nặng.</span></span>
</a>
<a class="link-card" href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">
  <span class="lc-ico">💬</span>
  <span class="lc-body"><span class="lc-title">Discord Engineering — How Discord Stores Trillions of Messages</span><span class="lc-sub">Bài viết kỹ thuật thật về cơ chế gom request trùng (request coalescing) trong tầng dịch vụ Rust và tối ưu lưu trữ giúp giảm mạnh p99 đọc và ghi.</span></span>
</a>
<a class="link-card" href="https://developers.cloudflare.com/support/troubleshooting/http-status-codes/cloudflare-5xx-errors/error-524/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Cloudflare — Error 524: A Timeout Occurred</span><span class="lc-sub">Giải thích vì sao hàng chờ khoá trên máy chủ gốc kéo dài quá 125 giây sẽ bị Cloudflare cắt bằng 524, và vì sao cần fail-fast cùng hàng đợi nền.</span></span>
</a>
</div>
`,
    },
    {
      title: "8.6 — 🧪 Lab 8: PostgreSQL Under Load — pg_stat_statements, EXPLAIN BUFFERS, N+1, Pool Sizing & Hot-Row Locks + 🛠 Project Milestone 8|||8.6 — 🧪 Lab chương 8 + 🛠 Mốc dự án 8",
      slug: "perf-8-6-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Bài lab tổng hợp trọn Chương 8 và Mốc dự án 8: chẩn đoán 5 nút thắt PostgreSQL trên LabFlow v8.0 (truy vấn thiếu composite index, bẫy xếp theo max_exec_time và quên reset pg_stat_statements, N+1 31 SQL + SELECT * kéo cột nặng, phân trang OFFSET 95.000, phép nhân pool vượt max_connections nổ PG 53300 và tranh chấp khoá dòng nóng), tối ưu từng bước cô lập theo Luật vàng v0 → v5 trên PostgreSQL 14 + Redis 8 thật kèm bộ test CI node:test chặn N+1, vượt đủ 8 cổng SLO và chốt thẻ milestone-8.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 8 · Lab 8.6 &amp; Project Milestone 8 · The Database Under Load (PostgreSQL + Redis)</span>
<h2>Diagnose five real PostgreSQL bottlenecks on LabFlow v8.0, prove every fix on a strict Golden Rule staircase with pg_stat_statements, EXPLAIN BUFFERS, pool sweeps and a node:test N+1 CI guard, and ship Milestone 8</h2>
<p class="lead">This capstone lab merges every lesson in Chapter 8 into one realistic internship / team-project engineering ticket (<strong>PERF-806</strong>): stop a teammate from blindly cranking <code>max_connections=500</code> and <code>pool=80</code> per instance, diagnose five distinct PostgreSQL bottlenecks under live load on <strong>LabFlow v8.0</strong> (missing composite index + <code>max_exec_time</code> ranking trap, 31-query N+1 with bloated <code>SELECT *</code>, deep <code>OFFSET 95000</code> pagination, multi-instance pool overflow causing <code>PG 53300</code>, and hot-row lock contention on check-ins), apply <strong>one isolated change at a time</strong> from <code>v0 &rarr; v5</code> until all eight SLO gates pass, add an automated <code>node:test</code> N+1 guard, and ship <strong>Project Milestone 8</strong>.</p>

<div class="callout ok"><p><strong>🧭 Synthesising all of Chapter 8:</strong> This lab connects every skill across Chapter 8 — <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-1-neu-da-hoc-pg">8.1 Index, EXPLAIN &amp; Pooling Under Load</a> (reading 8 KB page counts in <code>EXPLAIN (ANALYZE, BUFFERS)</code> instead of trusting one noisy wall-clock number, and knowing why a bigger pool cannot rescue a full-table scan), <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-2-tim-cham">8.2 Finding Slow Queries</a> (ranking <code>pg_stat_statements</code> by <code>total_exec_time</code> instead of <code>max_exec_time</code>, avoiding the forgotten-reset trap via <code>pg_stat_statements_reset()</code> or Snapshot-Delta <code>T2 &minus; T1</code>, and capturing safe <code>auto_explain</code> plans with <code>log_timing=off</code>), <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-3-n-cong-1">8.3 N+1 Queries in Prisma &amp; JPA</a> (collapsing 31 queries + bloated <code>audit_blob</code> into 1 lean <code>JOIN</code> and locking an <code>O(1)</code> SQL budget inside <code>node:test</code> using <code>AsyncLocalStorage</code>), <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-4-pool">8.4 Connection Pool Sizing by Measurement</a> (proving <code>4 &times; 15 + 4 = 64 &gt; 42</code> explodes with <code>PG 53300</code> and sweeping pool size <code>4 &rarr; 12 &rarr; 24 &rarr; 40</code> to show oversized pools hurt throughput and <code>p95</code>), and <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-5-phan-trang-khoa">8.5 Pagination, Locks &amp; Write Contention</a> (replacing <code>OFFSET 95000</code> with Keyset pagination, inspecting live <code>pg_stat_activity</code> + <code>pg_blocking_pids()</code> on a hot row, and rescuing hot check-in writes with Redis <code>INCR</code> + atomic Lua write-behind).</p></div>

<div class="callout ok"><p>↪ Already learned in foundational courses (quick links if you need a refresher): <a href="/courses/postgresql/learn?lessonSlug=postgresql-9-1-chi-muc-la-gi">PostgreSQL 9.1</a>, <a href="/courses/postgresql/learn?lessonSlug=postgresql-10-1-doc-explain">10.1</a>, <a href="/courses/postgresql/learn?lessonSlug=postgresql-10-4-buffers-tinh-chinh">10.4</a>, <a href="/courses/postgresql/learn?lessonSlug=postgresql-11-4-khoa-deadlock">11.4</a>, <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-1-gia-ket-noi">14.1</a>, <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-2-pool-pgbouncer">14.2</a> &amp; <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-4-giam-sat">14.4</a> (B-tree indexes, EXPLAIN/BUFFERS, row locks, connection cost, PgBouncer, monitoring), <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-12-2-slow-query">Logs A–Z 12.2</a> (slow query logging), <a href="/courses/api-design/learn?lessonSlug=api-3-1-offset">API Design 3.1</a>, <a href="/courses/api-design/learn?lessonSlug=api-3-2-cursor">3.2</a> &amp; <a href="/courses/api-design/learn?lessonSlug=api-3-4-sap-xep">3.4</a> (offset vs cursor &amp; embeds), <a href="/courses/prisma-orm/learn?lessonSlug=pr-4-2-select-include">Prisma ORM 4.2</a>, <a href="/courses/prisma-orm/learn?lessonSlug=pr-5-3-sap-xep-phan-trang">5.3</a>, <a href="/courses/prisma-orm/learn?lessonSlug=pr-9-2-n-cong-1">9.2</a> &amp; <a href="/courses/prisma-orm/learn?lessonSlug=pr-9-4-connection-pool">9.4</a>, <a href="/courses/spring-boot/learn?lessonSlug=sb-7-1-n-cong-1">Spring Boot 7.1</a> &amp; <a href="/courses/spring-boot/learn?lessonSlug=sb-16-1-hikari-pool">16.1</a>, <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-7-1-sql-that">Debugging 7.1</a> &amp; <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-7-4-khoa">7.4</a>, and <a href="/courses/testing/learn?lessonSlug=tst-4-3-testcontainers">Testing 4.3</a>. Here we unite all of them inside one live PostgreSQL 14 + Redis 8 load-testing and optimisation lab.</p></div>

<h3>1. Context and real-world assignment</h3>
<p>After fixing Node.js bottlenecks in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-6-7-lab">Milestone 6</a> and JVM/Spring Boot bottlenecks in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-7-6-lab">Milestone 7</a>, your <strong>internship team at an outsourcing company</strong> (or your <strong></strong>project group running <strong>LabFlow v8.0</strong>) runs a full staging dress rehearsal backed by real PostgreSQL 14 (<code>120,000</code> booking rows across <code>800</code> rooms) and Redis. Within seconds, overall API <code>p95</code> shoots past <code>160 ms</code>, room check-ins stall above <code>300 ms</code>, and spinning up 4 API replicas with your teammate&rsquo;s pool config (<code>pool = 15</code> per replica) throws <code>PG 53300: sorry, too many clients already</code>.</p>
<p>Your teammate looks at high PostgreSQL CPU and opens a PR: <em>&ldquo;PostgreSQL is rejecting connections and CPU is pegged — let us bump <code>max_connections</code> to 500, set every instance&rsquo;s pool to 80, and buy double the VPS RAM!&rdquo;</em></p>
<p>Your Tech Lead blocks the PR and assigns ticket <strong>PERF-806</strong> to you: <em>&ldquo;Raising <code>max_connections</code> and pool sizes while queries scan 11,000 pages, fire 31 N+1 queries per request, walk 95,000 discarded OFFSET rows, and pile up behind one hot row lock will only amplify CPU context switching and crash PostgreSQL faster. Prove all five database bottlenecks with hard evidence (<code>pg_stat_statements</code>, <code>EXPLAIN (ANALYZE, BUFFERS)</code>, safe <code>auto_explain</code>, live <code>pg_stat_activity</code> + <code>pg_blocking_pids()</code>, and a real pool-size sweep), fix them <strong>one isolated change at a time</strong> from <code>v0 &rarr; v5</code>, lock in an automated <code>node:test</code> N+1 CI guard, pass all eight SLO checks, and tag <code>milestone-8</code>.&rdquo;</em></p>
<p><strong>Environment requirement on your machine:</strong> Node.js 22+, local PostgreSQL 14+, local Redis, and the lab helper modules <code>cong-cu/pg-tam.mjs</code> and <code>cong-cu/redis-tam.mjs</code> built in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Lesson 0.3</a> (plus <code>ioredis</code> already present in this course&rsquo;s workspace; every PostgreSQL call uses our zero-dependency <code>chay/perf-8-6-lab/pg-wire.mjs</code> client on <code>127.0.0.1</code>).</p>
<p>Picture PostgreSQL in LabFlow v8.0 as the <strong>main kitchen of a busy lunchtime pho shop</strong> hit by five simultaneous kitchen disasters: (1) every time a student searches bookings for one room (<code>/api/bookings/search</code>), a cook flips through all <code>11,000</code> recipe pages from page 1 because there is no index tab; (2) when someone asks for 30 recent bookings (<code>/api/bookings/recent</code>), the waiter makes <strong>31 separate trips</strong> to the kitchen and hauls back <code>30.7 KB</code> of useless storage boxes (<code>SELECT *</code> pulling <code>audit_blob</code>); (3) opening deep history page <code>/api/bookings/history</code> forces the cook to count and throw away <code>95,000</code> bowls before serving the 20 bowls requested (<code>OFFSET 95000</code>); (4) four dining rooms each demand 15 dedicated waiters (<code>4 &times; 15 + 4 jobs = 64</code>) when the kitchen only has <code>42</code> usable badges (<code>PG 53300</code>), and stuffing too many cooks into a small kitchen makes everyone bump elbows; and (5) all students checking into Lab Room 1 crowd around one single logbook while each waiter pauses <code>12 ms</code> holding the pen (<code>hot-row lock queue</code>). Buying a bigger restaurant sign or issuing 500 kitchen badges fixes none of those five root causes.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Stage 0 · Triage</span><span class="lz-t">Expose 5 DB failure signatures</span><span class="lz-d">Run starter <code>01</code> against PostgreSQL 14 on <code>127.0.0.1:19731–19732</code> to expose all 5 defects, compare <code>max_exec_time</code> (trap) vs. <code>total_exec_time</code> (truth), and capture live <code>pg_blocking_pids()</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 1 · 8.1 &amp; 8.2</span><span class="lz-t">Safe <code>auto_explain</code> &amp; Reset Trap</span><span class="lz-d">Capture slow plans safely (<code>min_duration=25ms</code>, <code>buffers=on</code>, <code>timing=off</code>), prove forgotten <code>pg_stat_statements_reset()</code> leaves stale totals, and show Snapshot-Delta (<code>T2 &minus; T1</code>) for shared DBs.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 2 · Golden Rule</span><span class="lz-t">Isolated staircase <code>v0 &rarr; v5</code></span><span class="lz-d">Apply one fix per step — <code>v1</code> composite index, <code>v2</code> lean 1-SQL JOIN, <code>v3</code> Keyset pagination, <code>v4</code> right-sized pool + timeouts, <code>v5</code> Redis write-behind — watching the Dominant Bottleneck shift live.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 3 · 8.4 &amp; 8.3</span><span class="lz-t">Pool sweep &amp; <code>node:test</code> N+1 guard</span><span class="lz-d">Prove <code>4&times;15+4 &gt; 42</code> fails with <code>PG 53300</code> while <code>4&times;8+4 &le; 42</code> has zero errors, sweep <code>Pool = 4/12/24/40</code>, and run <code>04-n1-budget.test.mjs</code> to lock <code>O(1)</code> SQL budgets in CI.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 4 · Milestone 8</span><span class="lz-t">8-check SLO gate &amp; report</span><span class="lz-d">Verify <code>v5</code> passes all 8 SLO checks (<code>RPS &gt; 14k</code>, <code>ALL_p95 = 1.5 ms</code>, <code>100%</code> check-in reconciliation), export <code>m8-perf-report.json</code>, update <code>perf-log.md</code>, and tag <code>milestone-8</code>.</span></div>
</div>

<h3>2. Required tasks</h3>
<p>Complete all <strong>five numbered tasks</strong> on your own machine before reading the reference solution:</p>
<ol>
  <li><strong>Run the starter audit and separate all 5 database failure modes (8.1–8.5):</strong> Execute <code>node chay/perf-8-6-lab/01-chapter8-triage-starter.mjs</code> and explain why raising <code>max_connections=500</code> or <code>pool=80</code> worsens the outage. Document all five measured signatures: (1) <code>/api/bookings/search</code> scans <code>11,000</code> 8 KB pages via <code>Seq Scan</code>; (2) <code>/api/bookings/recent</code> fires <code>31 SQL/req</code> and ships <code>30.7 KB/req</code> (<code>SELECT *</code>); (3) <code>/api/bookings/history</code> discards <code>95,000</code> rows on every call (<code>p95 = 111.6 ms</code>, <code>10,910</code> pages/call); (4) <code>4 &times; 15 + 4 = 64 &gt; 42</code> usable slots triggers <code>22</code> <code>PG 53300</code> errors; and (5) <code>/api/checkins/hot-room</code> stalls at <code>p95 = 304.8 ms</code> with live <code>Lock/transactionid</code> blocking in <code>pg_stat_activity</code>.</li>
  <li><strong>Expose the <code>max_exec_time</code> trap, forgotten-reset trap &amp; safe <code>auto_explain</code> (8.2):</strong> Show why ranking <code>pg_stat_statements</code> by <code>max_exec_time DESC</code> promotes <code>/api/reports/rare-audit</code> (<code>142.7 ms</code>, only <code>2</code> calls = <code>1.1%</code> of DB time) above <code>/api/bookings/search</code> (<code>17.6%</code>) and <code>/api/bookings/history</code> (<code>26.0%</code>). Capture an <code>auto_explain</code> plan using safe thresholds (<code>min_duration=25ms</code>, <code>buffers=on</code>, <code>timing=off</code> — never <code>0ms + timing=on</code>), then prove how forgetting <code>pg_stat_statements_reset()</code> leaves stale totals (<code>4,090.4 ms</code>) while <strong>Snapshot-Delta (<code>T2 &minus; T1</code>)</strong> recovers the true <code>0.01 ms/call</code> mean without wiping a shared database.</li>
  <li><strong>Execute the strictly isolated Golden Rule staircase <code>v0 &rarr; v5</code> (8.1, 8.3, 8.4, 8.5):</strong> Apply exactly one fix per stage on <code>LabFlow v8.0</code> (resetting <code>pg_stat_statements</code> cleanly between stages): <code>v1</code> composite index <code>(room_id, status, created_at DESC, id DESC)</code> &rarr; <code>v2</code> 1-SQL <code>JOIN</code> + lean columns &rarr; <code>v3</code> Keyset pagination index <code>(created_at DESC, id DESC)</code> + tuple comparison &rarr; <code>v4</code> right-sized <code>poolMax=8</code> + <code>pool_timeout</code> + <code>statement_timeout</code> &rarr; <code>v5</code> moving extra work outside transactions + Redis <code>INCR</code> &amp; atomic Lua write-behind flush. Explain why overall RPS stays stuck around <code>~350</code> through <code>v1–v4</code> until the <strong>Dominant Bottleneck</strong> (<code>hot-room</code> lock) is removed in <code>v5</code>, and verify <code>100%</code> counter reconciliation.</li>
  <li><strong>Verify multi-instance pool math &amp; pool-size sweep by measurement (8.4):</strong> On PostgreSQL with <code>max_connections=45</code> and <code>superuser_reserved_connections=3</code> (<code>usable = 42</code> for normal role <code>labflow_app</code>), prove <code>4 &times; 15 + 4 = 64</code> leaves instance 4 starved with <code>0</code> connections and <code>22</code> <code>PG 53300</code> errors, whereas <code>4 &times; 8 + 4 = 36</code> achieves <code>72/72 OK</code> and <code>0</code> errors. Then sweep <code>Pool = 4, 12, 24, 40</code> under <code>48</code> concurrent clients on indexed queries to prove that oversizing the pool past the knee (<code>24 &rarr; 40</code>) lowers RPS and worsens <code>p95</code>.</li>
  <li><strong>Lock in an automated <code>node:test</code> N+1 CI guard &amp; pass the 8-check SLO gate (8.3 &amp; Milestone 8):</strong> Run <code>04-n1-budget.test.mjs</code> (confirming 4/4 tests pass: SQL budget <code>&le; 2</code>, <code>O(1)</code> invariance between <code>limit=5</code> and <code>limit=30</code>, lean payload <code>&le; 15 KB</code>, and 8-way concurrent <code>AsyncLocalStorage</code> isolation), pass all eight combined SLO checks in <code>03-chapter8-pool-guard-gate-solution.mjs</code>, generate <code>m8-perf-report.json</code>, update <code>docs/m8-db-perf-report.md</code> + <code>perf-log.md</code>, and tag <code>milestone-8</code>.</li>
</ol>

<div class="callout danger"><p><strong>Legal &amp; safety boundary (mandatory):</strong> Every script in this lab runs strictly against local ephemeral PostgreSQL 14 and Redis 8 instances on <code>127.0.0.1</code> (ports <code>19731–19740</code>, inside this course&rsquo;s reserved port range), uses a hard safety timeout, and shuts down and deletes temporary data directories inside <code>finally</code>. Never run <code>pg_stat_statements_reset()</code>, <code>auto_explain.log_min_duration=0</code>, or load generators against production databases or third-party hosts (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Lesson 0.2</a>).</p></div>

<h3>3. Starter code (runs for real — PostgreSQL 14 via <code>cong-cu/pg-tam.mjs</code>)</h3>
<p>To run these scripts on your own machine, make sure you have created <code>cong-cu/pg-tam.mjs</code> and <code>cong-cu/redis-tam.mjs</code> from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Lesson 0.3</a>. The starter script <code>chay/perf-8-6-lab/01-chapter8-triage-starter.mjs</code> boots an ephemeral PostgreSQL 14 cluster on port <code>19731</code> (<code>max_connections=45</code>, <code>superuser_reserved_connections=3</code>, <code>shared_preload_libraries=pg_stat_statements</code>), seeds <code>120,000</code> LabFlow bookings, starts the buggy <code>v0</code> HTTP API on port <code>19732</code>, runs 16 closed-model workers, and prints all five bottleneck signatures:</p>

<pre><code class="language-javascript">// chay/perf-8-6-lab/01-chapter8-triage-starter.mjs (core excerpt — full file in chay/perf-8-6-lab/)
// Requires cong-cu/pg-tam.mjs built in Lesson 0.3 (perf-0-3-cai-lab)
pg = await batPgTam(PG_PORT, {
  conf: [
    'shared_preload_libraries=pg_stat_statements',
    'pg_stat_statements.track=all',
    'max_connections=45',
    'superuser_reserved_connections=3',
    'log_lock_waits=on',
    'deadlock_timeout=50ms',
  ],
});
seedLabFlowV8(pg); // 120,000 lab_bookings + 800 lab_rooms + hot counter row room_id=1

srv = await startLabFlowV8Server({
  pgPort: PG_PORT, httpPort: HTTP_PORT, poolMax: 16,
  fixN1: false, fixKeyset: false, fixHotWrite: false, hotWriteTxWorkMs: 12,
});

pg.psql('SELECT pg_stat_statements_reset();');
const res = await runMixedHttpLoad({
  httpPort: HTTP_PORT, concurrency: 16, durationMs: 2200, includeRareAudit: true,
});
// Then inspect: pg_stat_statements (max_exec_time vs total_exec_time),
// EXPLAIN (ANALYZE, BUFFERS), 4x15 pool overflow (PG 53300), and live pg_blocking_pids()</code></pre>

<p>Run the starter audit on your machine:</p>
<pre><code class="language-bash">node chay/perf-8-6-lab/01-chapter8-triage-starter.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node <code>v26.8.1</code>, PostgreSQL <code>14.19</code>, one run — your machine will vary):</p>
<div class="out">=== Lab 8.6 Starter — LabFlow v8.0 Database Audit Under Load (127.0.0.1:19732, PG 14.19) ===
Env: darwin arm64 | Node v26.8.1 | Mode: v0 (ALL 5 DB DEFECTS ACTIVE, 16 closed-model workers)
Teammate Guess : "PostgreSQL CPU is high — raise max_connections=500, pool=80/instance, and buy 2x RAM!"
Overall v0     : RPS=310.8 | ok=715 err=0 | ALL p50=17.4ms p95=160.3ms p99=304.8ms
--- 5 Real Chapter 8 Bottleneck Signatures ---
  [Defect 1 - 8.1/8.2] /api/bookings/search    : p95=28.8ms (n=324) | EXPLAIN Seq Scan 10.830ms | Buffers: shared hit=11000
  [Defect 2 - 8.3    ] /api/bookings/recent    : p95=35.2ms (n=144) | SQL/req=31 (N+1!) | payload=30.7 KB/req (SELECT *!)
  [Defect 3 - 8.5    ] /api/bookings/history   : p95=111.6ms (n=105) | OFFSET 95000 scans &amp; discards 95k rows every request
  [Defect 4 - 8.4    ] Pool math 4x15 &gt; 42 cap : opened=26/48 | PG 53300 errors=22 (too many clients already!)
  [Defect 5 - 8.5    ] /api/checkins/hot-room  : p95=304.8ms (n=140) | row lock queue on room_id=1
--- pg_stat_statements TRAP: Ranked by max_exec_time DESC (misleads to rare report!) ---
  695.3ms | calls=140 | share=55.2% | /* route=hot-direct */ UPDATE lab_room_counters SET checkin_coun
  142.7ms | calls=2 | share=1.1% | /* route=rare-audit */ SELECT student_code, status, count(*)::in
  122.7ms | calls=105 | share=26.0% | /* route=history-offset */ SELECT id, room_id, student_code, sta
--- pg_stat_statements TRUTH: Ranked by total_exec_time DESC (real load killers!) ---
  14515.5ms (55.2%) | calls=140 | blks/call=24 | /* route=hot-direct */ UPDATE lab_room_counters SET checki
  6845.8ms (26.0%) | calls=105 | blks/call=10910 | /* route=history-offset */ SELECT id, room_id, student_cod
  4634.3ms (17.6%) | calls=324 | blks/call=10991 | /* route=search */ SELECT id, student_code, slot_label, cr
  284.1ms (1.1%) | calls=2 | blks/call=10989 | /* route=rare-audit */ SELECT student_code, status, count(
--- Live pg_stat_activity + pg_blocking_pids() Snapshot on Hot Row room_id=1 ---
  checkin-blocker | state=idle in transaction | wait=Client/ClientRead | blocked_by={}
  checkin-waiter | state=active | wait=Lock/transactionid | blocked_by={53714}</div>

<p><strong>Reading the crime scene:</strong> Look closely at how every tool from Chapter 8 exposes a different angle of the same crisis. First, <code>/api/bookings/search</code> looks harmless if you only eyeball a single <code>10.830 ms</code> execution — yet <code>EXPLAIN (ANALYZE, BUFFERS)</code> reveals it reads <strong><code>11,000</code> 8 KB pages</strong> (~86 MB of buffer traffic) on every single call! Second, ranking <code>pg_stat_statements</code> by <code>max_exec_time DESC</code> puts <code>/api/reports/rare-audit</code> (<code>142.7 ms</code>, only <code>2</code> calls = <code>1.1%</code> of DB time) ahead of both <code>history-offset</code> (<code>26.0%</code>) and <code>search</code> (<code>17.6%</code>), whereas <code>total_exec_time DESC</code> immediately nails the three queries eating <strong><code>98.8%</code></strong> of total DB time (<code>hot-direct 55.2%</code>, <code>history-offset 26.0%</code>, <code>search 17.6%</code>). Third, <code>/api/bookings/recent</code> fires <strong><code>31</code> SQL queries per request</strong> (<code>1 + 30</code> N+1) and ships <code>30.7 KB</code> because of <code>SELECT *</code> pulling <code>audit_blob</code>. Fourth, <code>4</code> instances opening <code>15</code> connections each (plus <code>4</code> background jobs) exceed <code>42</code> usable slots and trigger <code>22</code> <code>PG 53300</code> failures. Finally, <code>pg_stat_activity + pg_blocking_pids()</code> catches <code>checkin-blocker</code> sitting <code>idle in transaction</code> while <code>checkin-waiter</code> freezes on <code>Lock/transactionid</code>.</p>

<h3>4. Three-tier hints (open one tier at a time)</h3>
<p>Try designing your fix sequence and SQL changes on your own first. Read Tier 1 for direction, Tier 2 for script structure, and Tier 3 only when you need concrete details.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tier 1 · Direction</span><span class="lz-v">Never tune <code>max_connections</code> or pool size before fixing your top <code>total_exec_time</code> queries and buffer reads. Follow this order: (1) check <code>EXPLAIN (ANALYZE, BUFFERS)</code> and add composite index <code>(room_id, status, created_at DESC, id DESC)</code> for <code>search</code> (equality columns first, sort columns second); (2) collapse the <code>for</code> loop in <code>recent</code> into 1 <code>JOIN</code> and project only needed columns (drop <code>audit_blob</code>); (3) replace <code>OFFSET 95000</code> with tuple comparison <code>WHERE (created_at, id) &lt; ($1, $2)</code> backed by <code>(created_at DESC, id DESC)</code>; (4) size per-instance pools using <code>usable = max_connections &minus; superuser_reserved_connections</code> and sweep pool sizes under load; (5) remove business work from inside <code>BEGIN..COMMIT</code> and coalesce hot-row increments in Redis with atomic Lua flushes.</span></div>
  <div class="lz-layer"><span class="lz-k">Tier 2 · Structure</span><span class="lz-v">Split verification into two solution scripts plus one standalone test file sharing <code>labflow-v8-schema.mjs</code> and <code>pg-wire.mjs</code>: (A) <code>02-chapter8-golden-ladder-solution.mjs</code> (ports <code>19733–19735</code>) captures safe <code>auto_explain</code>, compares forgotten-reset vs. Snapshot-Delta (<code>T2 &minus; T1</code>), and steps cleanly through <code>v0 &rarr; v1 &rarr; v2 &rarr; v3 &rarr; v4 &rarr; v5</code> with <code>pg_stat_statements_reset()</code> between every stage; (B) <code>03-chapter8-pool-guard-gate-solution.mjs</code> (ports <code>19736–19738</code>) proves <code>4&times;15+4 &gt; 42</code> vs. <code>4&times;8+4 &le; 42</code>, sweeps <code>Pool = 4/12/24/40</code>, invokes <code>04-n1-budget.test.mjs</code> via async <code>execFile</code>, runs the final 8-check SLO gate, and writes <code>m8-perf-report.json</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Tier 3 · Near-solution</span><span class="lz-v">Four engineering details keep the lab accurate and deadlock-free: (1) inside <code>pg-wire.mjs</code>, capture <code>const ctx = reqSqlStore.getStore()</code> at the start of <code>conn.query()</code> (before returning the Promise), not inside <code>sock.on('data')</code>, otherwise socket reuse drops the <code>AsyncLocalStorage</code> context; (2) in <code>03</code>, invoke <code>node --test 04-n1-budget.test.mjs</code> with async <code>execFile</code> rather than <code>execFileSync</code>, because a sync child call blocks the exact Event Loop serving HTTP port <code>19737</code>; (3) in Redis write-behind, track the active <code>flushPromise</code> so the final reconciliation awaits any in-flight interval flush before draining the last delta (preventing a lost count race); (4) always use an atomic Lua <code>GET</code> + <code>SET 0</code> script (never two separate <code>GET</code> then <code>SET</code> commands) so increments arriving mid-flush are never wiped.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Watching overall RPS stay flat (~340–373 RPS) across <code>v1 &rarr; v3</code> and thinking your index, N+1 and Keyset fixes failed!</strong> Look at Stage C of Part 1 below: after <code>v1</code> cut <code>search_p95</code> from <code>29.2 &rarr; 1.5 ms</code>, <code>v2</code> cut <code>recent_p95</code> from <code>10.5 &rarr; 1.3 ms</code> (<code>31 &rarr; 1 SQL</code>), and <code>v3</code> cut <code>history_p95</code> from <code>66.3 &rarr; 1.0 ms</code> (<code>blks/req 6,628 &rarr; 29</code>), overall RPS barely moved (<code>340.8 &rarr; 342.1</code>) while <code>hot_p95</code> actually <em>climbed</em> from <code>394.9 &rarr; 596.9 ms</code>! Why? Because in a closed-model mixed workload, making read endpoints 50&times; faster causes all 16 workers to cycle back into <code>POST /api/checkins/hot-room</code> faster, piling deeper onto the single row lock on <code>room_id=1</code> (the <strong>Dominant Bottleneck</strong>). Only when <code>v5</code> removes that hot-row lock do all four read fixes unlock together, launching RPS from <code>340.8 &rarr; 14,821.4</code> (<strong><code>43.5&times;</code></strong>)! Always inspect per-endpoint latency and <code>blks/req</code> alongside total RPS.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Running <code>auto_explain.log_min_duration = 0</code> with <code>log_timing = on</code>, forgetting to reset <code>pg_stat_statements</code>, or shrinking a pool without fixing a lock holder!</strong> Three subtle operational traps show up in Chapter 8: (1) Turning on <code>auto_explain</code> at <code>0 ms</code> with <code>log_timing = on</code> can destroy throughput by &gt;90% and flood disk (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-2-tim-cham">Lesson 8.2</a>) — always set a sane threshold (e.g., <code>25–100 ms</code>), <code>log_timing = off</code>, and <code>sample_rate &lt; 1</code> in production. (2) Forgetting <code>pg_stat_statements_reset()</code> after deploying Fix 1 left <code>search</code> showing a stale <code>total = 4,090.4 ms</code> even though live <code>search_p95</code> was <code>0.6 ms</code> — use reset on dedicated staging or <strong>Snapshot-Delta (<code>T2 &minus; T1</code>)</strong> on shared DBs. (3) Notice <code>v4</code> below: shrinking <code>poolMax</code> from <code>24 &rarr; 8</code> while <code>hot-room</code> still held locks for <code>12 ms</code> caused innocent <code>search_p95</code> to jump from <code>2.2 &rarr; 56.3 ms</code> because blocked writers occupied all 8 pool slots — proving why long locks starve shared pools (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-4-pool">Lesson 8.4</a>).</p></div>

<h3>5. Grading rubric (Total: 10 points)</h3>
<p>Grade your lab honestly across all five criteria before tagging Milestone 8:</p>
<table>
  <thead>
    <tr><th>Criterion</th><th>Full-credit standard</th><th>Points</th></tr>
  </thead>
  <tbody>
    <tr><td>1. Starter Audit &amp; <code>max_exec_time</code> vs. <code>total_exec_time</code> (8.1 &amp; 8.2)</td><td>Run <code>01-chapter8-triage-starter.mjs</code>, document all 5 DB failure signatures (including <code>11,000</code> buffer pages on <code>search</code> and live <code>Lock/transactionid</code> in <code>pg_stat_activity</code>), and explain why ranking by <code>max_exec_time</code> misleads to <code>rare-audit</code> (<code>1.1%</code>) instead of the real <code>98.8%</code> culprits.</td><td>2.0</td></tr>
    <tr><td>2. Safe <code>auto_explain</code> &amp; Reset vs. Snapshot-Delta (8.2)</td><td>Capture a real <code>auto_explain</code> plan with <code>min_duration=25ms</code>, <code>buffers=on</code>, <code>timing=off</code>; prove forgotten reset leaves stale <code>4,090.4 ms</code> totals; and compute accurate Snapshot-Delta (<code>dMean = 0.01 ms</code>) without resetting.</td><td>2.0</td></tr>
    <tr><td>3. Strict Golden Rule Staircase <code>v0 &rarr; v5</code> (8.1, 8.3, 8.5)</td><td>Isolate every fix one stage at a time (<code>v1</code> composite index, <code>v2</code> 1-SQL lean <code>JOIN</code>, <code>v3</code> Keyset pagination, <code>v4</code> pool=8 + timeouts, <code>v5</code> Redis write-behind), explain the Dominant Bottleneck effect in <code>v1–v4</code>, and prove <code>100%</code> counter integrity (<code>5,336 / 5,336</code> in <code>23</code> batches).</td><td>2.0</td></tr>
    <tr><td>4. Pool Math, Pool-Size Sweep &amp; N+1 CI Guard (8.3 &amp; 8.4)</td><td>Prove <code>4&times;15+4 &gt; 42</code> explodes with <code>22</code> <code>PG 53300</code> errors and instance-4 starvation (<code>0</code> conns) vs. <code>4&times;8+4 &le; 42</code> (<code>0</code> errors), explain why <code>Pool=40</code> underperforms <code>Pool=24</code> (<code>73.6k</code> vs. <code>83.3k RPS</code>), and pass all <code>4/4</code> tests in <code>04-n1-budget.test.mjs</code>.</td><td>2.0</td></tr>
    <tr><td>5. Combined 8-Check SLO Gate &amp; Milestone 8 Deliverables</td><td>Pass all 8 SLO checks in <code>03-chapter8-pool-guard-gate-solution.mjs</code>, generate <code>m8-perf-report.json</code>, write <code>docs/m8-db-perf-report.md</code> with your <code>max_connections</code> budget table + updated <code>perf-log.md</code>, and tag Git <code>milestone-8</code>.</td><td>2.0</td></tr>
  </tbody>
</table>

<h3>✅ Reference solution (read only after trying)</h3>

<h4>Part 1 — Safe <code>auto_explain</code>, Reset Trap vs. Snapshot-Delta &amp; Golden Rule Staircase <code>v0 &rarr; v5</code> (<code>02-chapter8-golden-ladder-solution.mjs</code>)</h4>
<p>Part 1 boots PostgreSQL 14 on port <code>19733</code> (with <code>shared_preload_libraries=pg_stat_statements,auto_explain</code>, <code>auto_explain.log_min_duration=25ms</code>, <code>auto_explain.log_buffers=on</code>, <code>auto_explain.log_timing=off</code>) and Redis 8 on port <code>19735</code> via <code>cong-cu/pg-tam.mjs</code> and <code>cong-cu/redis-tam.mjs</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Lesson 0.3</a>), then isolates every single Chapter 8 fix from <code>v0</code> through <code>v5</code>:</p>

<pre><code class="language-javascript">// chay/perf-8-6-lab/02-chapter8-golden-ladder-solution.mjs (core excerpt — full file in chay/perf-8-6-lab/)
// Fix 1 (8.1/8.2): Composite index — equality columns (room_id, status) first, sort (created_at DESC, id DESC) second
applyFix1SearchIndex(pg);

// Prove Forgotten-Reset Trap vs Snapshot-Delta (T2 - T1) before running clean v1
const v1NoReset = await runStage({ pg, label: 'v1a +SearchIndex (NO reset)', resetStats: false, ... });
const deltaMeanMs = (statSearchNoReset.totalMs - statSearchBefore.totalMs) / (statSearchNoReset.calls - statSearchBefore.calls);

// Strictly isolated staircase: v1 (+Index) -&gt; v2 (+Fix N+1) -&gt; v3 (+Keyset) -&gt; v4 (+Pool=8) -&gt; v5 (+Redis Write-Behind)
// Every stage resets pg_stat_statements cleanly and runs the identical 16-worker mixed workload</code></pre>

<p>Run Part 1 on your machine:</p>
<pre><code class="language-bash">node chay/perf-8-6-lab/02-chapter8-golden-ladder-solution.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node <code>v26.8.1</code>, PostgreSQL <code>14.19</code>, Redis <code>8.2.2</code>, one run — your machine will vary):</p>
<div class="out">=== Lab 8.6 Solution Part 1 — auto_explain, Reset Trap &amp; Golden Rule Ladder v0-&gt;v5 (PG 14.19 + Redis) ===
Env: darwin arm64 | Node v26.8.1 | 16 closed-model workers x 1.8s/stage (1 run)

--- Stage A: auto_explain Safe Capture (min_duration=25ms, buffers=on, timing=off) ---
  duration: 26.200 ms  plan:
  Query Text: /* route=search */ SELECT id, student_code, slot_label, created_at
  FROM lab_bookings
  WHERE room_id = 92 AND status = 'CONFIRMED'
  ORDER BY created_at DESC, id DESC
  LIMIT 15
  Limit  (cost=12660.03..12660.50 rows=4 width=32) (actual rows=0 loops=1)
  After Fix 1 EXPLAIN (ANALYZE, BUFFERS): 0.028ms | Buffers: shared hit=3

--- Stage B: Reset Trap vs Snapshot-Delta (T2 - T1) on /api/bookings/search ---
  Before index (T1)      : calls=300 | total=4086.3ms | blks/call=10993.7
  Forgot reset (raw T2)  : calls=633 | total=4090.4ms (STALE!) | search_p95=0.6ms
  Snapshot-Delta (T2-T1) : dCalls=333 | dTotal=4.1ms | dMean=0.01ms (accurate without reset!)
  Clean reset (v1)       : calls=333 | total=3.0ms | blks/call=3.4

--- Stage C: Strictly Isolated Golden Rule Staircase (v0 -&gt; v5) ---
v0 Baseline (all 5 bugs)      | RPS=  340.8 | ALL_p95= 171.1ms | srch= 29.2ms | rec= 47.1ms (31SQL,30.7KB) | hist=117.0ms | hot=394.9ms | blks/req=6628
v1 +SearchIndex (8.1/8.2)     | RPS=  373.0 | ALL_p95= 207.3ms | srch=  1.5ms | rec= 10.5ms (31SQL,30.7KB) | hist= 88.4ms | hot=382.1ms | blks/req=1639
v2 +Fix N+1 &amp; LeanCols (8.3)  | RPS=  365.5 | ALL_p95= 236.7ms | srch=  0.8ms | rec=  1.3ms ( 1SQL, 5.0KB) | hist= 66.3ms | hot=414.2ms | blks/req=1663
v3 +Keyset Pagination (8.5)   | RPS=  342.1 | ALL_p95= 296.8ms | srch=  2.2ms | rec=  2.0ms ( 1SQL, 5.0KB) | hist=  1.0ms | hot=596.9ms | blks/req=  29
v4 +Pool=8 &amp; Timeouts (8.4)   | RPS=  356.5 | ALL_p95= 152.2ms | srch= 56.3ms | rec=  4.7ms ( 1SQL, 5.0KB) | hist=  5.5ms | hot=318.8ms | blks/req=  26
v5 +Redis Write-Behind (8.5)  | RPS=14821.4 | ALL_p95=   1.5ms | srch=  1.4ms | rec=  1.7ms ( 1SQL, 5.0KB) | hist=  1.6ms | hot=  1.4ms | blks/req=  22

--- Stage D: Hot-Row Data Integrity Check (v5 Redis Write-Behind) ---
  HTTP 200 check-ins=5336 | PG lab_room_counters(room_id=1)=5336 | match=EXACT_100% | PG UPDATE batches=23
  Overall Gain v0 -&gt; v5 : RPS 340.8 -&gt; 14821.4 (43.5x) | ALL_p95 171.1 -&gt; 1.5ms (114.8x faster) | blks/req 6628 -&gt; 21.8</div>

<p><strong>What Part 1 proves line by line:</strong></p>
<ul>
  <li><strong>Stage A (8.1 &amp; 8.2):</strong> Safe <code>auto_explain</code> (<code>min_duration=25ms</code>, <code>buffers=on</code>, <code>timing=off</code>) caught the exact unindexed <code>/* route=search */</code> plan live under load (<code>26.200 ms</code>, cost <code>12660</code>). Adding composite index <code>(room_id, status, created_at DESC, id DESC)</code> dropped <code>EXPLAIN (ANALYZE, BUFFERS)</code> from <code>10.830 ms / 11,000 pages</code> down to <strong><code>0.028 ms / 3 pages</code></strong> (<strong><code>3,667&times;</code> fewer 8 KB pages</strong>!).</li>
  <li><strong>Stage B (8.2):</strong> Forgetting <code>pg_stat_statements_reset()</code> after Fix 1 left raw <code>total = 4,090.4 ms</code> looking almost identical to pre-fix <code>4,086.3 ms</code>, even though live <code>search_p95</code> had already fallen to <code>0.6 ms</code>! Computing <strong>Snapshot-Delta (<code>T2 &minus; T1</code>)</strong> gave <code>dCalls = 333</code>, <code>dTotal = 4.1 ms</code>, <code>dMean = 0.01 ms</code> without touching shared stats — matching the clean-reset <code>v1</code> run (<code>3.0 ms</code>, <code>3.4 blks/call</code>).</li>
  <li><strong>Stage C (Golden Rule staircase):</strong> Every single fix shows its exact surgical impact: <code>v1</code> cut <code>search_p95</code> <code>19.5&times;</code> (<code>29.2 &rarr; 1.5 ms</code>) and <code>blks/req</code> <code>4.0&times;</code> (<code>6,628 &rarr; 1,639</code>); <code>v2</code> cut <code>recent_p95</code> <code>8.1&times;</code> (<code>10.5 &rarr; 1.3 ms</code>), queries <code>31 &rarr; 1</code>, and payload <code>6.1&times;</code> (<code>30.7 &rarr; 5.0 KB</code>); <code>v3</code> cut <code>history_p95</code> <code>66.3&times;</code> (<code>66.3 &rarr; 1.0 ms</code>) and <code>blks/req</code> another <code>57&times;</code> (<code>1,663 &rarr; 29</code>); <code>v4</code> tightened the pool to <code>8</code> + timeouts (exposing how blocked hot-row writers starved shared pool slots for <code>search</code>); and <code>v5</code> eliminated the Dominant Bottleneck, jumping total RPS <strong><code>43.5&times;</code></strong> (<code>340.8 &rarr; 14,821.4</code>) and cutting overall <code>p95</code> <strong><code>114.8&times;</code></strong> (<code>171.1 &rarr; 1.5 ms</code>) while reconciling <strong><code>5,336 / 5,336</code> (<code>100%</code>)</strong> check-ins in just <strong><code>23</code></strong> PostgreSQL <code>UPDATE</code> batches (<strong><code>232&times;</code> fewer DB writes</strong>).</li>
</ul>

<h4>Part 2 — Multi-Instance Pool Math, Pool-Size Sweep, <code>node:test</code> N+1 CI Guard &amp; Final 8-Check SLO Gate (<code>03-chapter8-pool-guard-gate-solution.mjs</code>)</h4>
<p>Part 2 boots PostgreSQL 14 on port <code>19736</code> (<code>max_connections=45</code>, <code>superuser_reserved_connections=3</code> &rArr; <code>usable = 42</code>) and Redis 8 on port <code>19738</code>, runs the pool overflow test, sweeps pool sizes <code>4 &rarr; 12 &rarr; 24 &rarr; 40</code>, invokes <code>04-n1-budget.test.mjs</code> via <code>node --test</code>, and executes the final 8-check SLO gate for Milestone 8:</p>

<pre><code class="language-javascript">// chay/perf-8-6-lab/03-chapter8-pool-guard-gate-solution.mjs (core excerpt — full file in chay/perf-8-6-lab/)
// Stage 1A (8.4): Multi-instance pool math against max_connections=45 (usable=42 for role labflow_app)
const badMath  = await testMultiInstancePoolMath(PG_PORT, 4, 15, 4); // 4x15 + 4 = 64 &gt; 42 -&gt; PG 53300!
const goodMath = await testMultiInstancePoolMath(PG_PORT, 4, 8, 4);  // 4x8  + 4 = 36 &lt;= 42 -&gt; 0 errors

// Stage 1B (8.4): Sweep Pool = 4, 12, 24, 40 under 48 concurrent clients on indexed queries
for (const sz of [4, 12, 24, 40]) await sweepPoolSize(PG_PORT, sz, 48, 1200);

// Stage 2 (8.3): Run standalone node:test N+1 + payload CI guard asynchronously (never execFileSync!)
const { stdout: testOut } = await execFileAsync(process.execPath, ['--test', path.join(DIR, '04-n1-budget.test.mjs')], {
  env: { ...process.env, LABFLOW_TEST_URL: &#96;http://127.0.0.1:&#36;{HTTP_PORT}&#96; }, encoding: 'utf8',
});

// Stage 3: Final 8-check combined SLO gate on v5 -&gt; writes chay/perf-8-6-lab/m8-perf-report.json</code></pre>

<p>Run Part 2 on your machine:</p>
<pre><code class="language-bash">node chay/perf-8-6-lab/03-chapter8-pool-guard-gate-solution.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node <code>v26.8.1</code>, PostgreSQL <code>14.19</code>, Redis <code>8.2.2</code>, one run — your machine will vary):</p>
<div class="out">=== Lab 8.6 Solution Part 2 — Pool Math, N+1 CI Guard &amp; Milestone 8 SLO Gate (PG 14.19 + Redis) ===
Env: darwin arm64 | Node v26.8.1 | PG max_connections=45 (superuser_reserved=3 =&gt; usable=42)

--- Stage 1A: Multi-Instance Pool Math vs max_connections=45 (usable=42) ---
  BAD  (4x15 + 4 jobs = 64 &gt; 42) : ok=47/72 | PG_53300=22 | timeout=3 | opened/inst=[15,15,8,0]
  GOOD (4x8  + 4 jobs = 36 &lt;=42) : ok=72/72 | PG_53300=0 | timeout=0 | opened/inst=[8,8,8,8]

--- Stage 1B: Pool Size Sweep (48 concurrent clients, indexed search query) ---
  Pool= 4 | RPS=39665.4 | p50=  1.2ms | p95=  1.4ms | avgPoolWait=  1.1ms | err=0
  Pool=12 | RPS=77442.4 | p50=  0.6ms | p95=  0.8ms | avgPoolWait=  0.5ms | err=0
  Pool=24 | RPS=83338.4 | p50=  0.5ms | p95=  0.8ms | avgPoolWait=  0.3ms | err=0
  Pool=40 | RPS=73627.4 | p50=  0.6ms | p95=  1.1ms | avgPoolWait=  0.1ms | err=0

--- Stage 2: Automated node:test N+1 &amp; Payload CI Guard (04-n1-budget.test.mjs) ---
  ✔ 1. /api/bookings/recent stays within SQL budget (&lt;= 2 queries) (15.127ms)
  ✔ 2. Query count is O(1) invariant between limit=5 and limit=30 (5.188125ms)
  ✔ 3. Payload size stays lean (&lt;= 15 KB for 30 rows, no audit_blob) (2.980584ms)
  ✔ 4. AsyncLocalStorage isolates SQL counts across 8 concurrent requests (6.422792ms)
  ℹ tests 4
  ℹ pass 4
  ℹ fail 0

--- Stage 3: Final Combined SLO Gate on LabFlow v8.0 (v5 ALL FIXES ACTIVE, 2.5s mixed load) ---
v5 Final (16 workers) : RPS=14707.7 | ALL_p95=1.5ms | search=1.5ms | recent=1.7ms (1SQL,5.0KB) | history=1.6ms | hot=1.4ms | blks/req=21.8 | err=0
SLO Gate Checks       : search_p95 &lt; 15ms=PASS | recent_p95 &lt; 15ms=PASS | history_p95 &lt; 15ms=PASS | hotWrite_p95 &lt; 15ms=PASS | recent_SQL &lt;= 2=PASS | blks_per_req &lt; 25=PASS | pool_math_53300 == 0=PASS | hot_counter_100%_match=PASS
Final Verdict         : PASS — READY FOR MILESTONE 8 TAG
Saved report          : chay/perf-8-6-lab/m8-perf-report.json</div>

<p><strong>What Part 2 proves line by line:</strong></p>
<ul>
  <li><strong>Stage 1A (8.4 — Multi-instance pool overflow):</strong> Under <code>BAD (4 &times; 15 + 4 = 64 &gt; 42)</code>, instances 1 and 2 grabbed <code>15</code> slots each, instance 3 grabbed <code>8</code>, and <strong>instance 4 starved at <code>0</code> connections</strong> (<code>opened/inst=[15,15,8,0]</code>, <code>22</code> <code>PG 53300</code> errors + <code>3</code> timeouts). Setting <code>GOOD (4 &times; 8 + 4 = 36 &le; 42)</code> balanced every replica cleanly at <code>[8,8,8,8]</code> with <code>72/72 OK</code> and <code>0</code> errors.</li>
  <li><strong>Stage 1B (8.4 — Oversized pool hurts):</strong> Even with indexed queries, pushing the pool from <code>24 &rarr; 40</code> dropped <code>avgPoolWait</code> to <code>0.1 ms</code> yet <strong>cut throughput by <code>11.7%</code></strong> (<code>83,338.4 &rarr; 73,627.4 RPS</code>) and <strong>worsened <code>p95</code> by <code>37.5%</code></strong> (<code>0.8 &rarr; 1.1 ms</code>) because 40 PostgreSQL backend processes fighting for 10 CPU cores spent more time context-switching and contending on shared buffer locks than executing queries.</li>
  <li><strong>Stage 2 &amp; Stage 3 (8.3 &amp; Milestone 8 Gate):</strong> All <code>4/4</code> automated tests in <code>04-n1-budget.test.mjs</code> passed (proving <code>O(1)</code> SQL count, lean payload, and safe concurrent counting), and <code>v5</code> passed all <strong>8/8 combined SLO checks</strong> (<code>RPS = 14,707.7</code>, <code>ALL_p95 = 1.5 ms</code>, <code>blks/req = 21.8</code>, <code>err = 0</code>, <code>7,356/7,356</code> check-ins reconciled <code>100%</code>), saving <code>chay/perf-8-6-lab/m8-perf-report.json</code>.</li>
</ul>

<h4>Applying the same fixes in production Prisma (Node.js) and Spring Boot (HikariCP)</h4>
<p><em>(The two configuration/query snippets below are illustrative and not executed directly here — they require <code>@prisma/client</code> or Spring Boot + HikariCP; the exact SQL, connection-pool, and timeout behaviours ran for real on PostgreSQL 14 in Parts 1 and 2 above.)</em></p>

<pre><code class="language-typescript">// Prisma (Node.js / Express) — Fix 2 (lean select, no N+1) + Fix 4 (pool in DATABASE_URL; timeouts on PG role or @prisma/adapter-pg)
// DATABASE_URL="postgresql://labflow_app:***@pg:5432/labflow?connection_limit=7&amp;pool_timeout=5"
// Note: Prisma Client (quaint) does NOT support ?statement_timeout=3000 in DATABASE_URL (it is ignored).
// Enforce timeouts at the PostgreSQL role level (recommended):
//   ALTER ROLE labflow_app SET statement_timeout = '3s';
//   ALTER ROLE labflow_app SET idle_in_transaction_session_timeout = '5s';
//   ALTER ROLE labflow_app SET lock_timeout = '1s';
// Or pass options: '-c statement_timeout=3000 -c idle_in_transaction_session_timeout=5000' via @prisma/adapter-pg + pg.Pool.
const recent = await prisma.labBooking.findMany({
  take: limit,
  orderBy: { id: 'desc' },
  select: {
    id: true, studentCode: true, status: true, slotLabel: true, createdAt: true,
    room: { select: { code: true, building: true } }, // 2 batch SQLs (or 1 JOIN with relationLoadStrategy: 'join') — zero N+1, zero audit_blob!
  },
});</code></pre>

<pre><code class="language-yaml"># Spring Boot 3 / HikariCP — Fix 4 (explicit small pool + fast-fail timeout + DB guardrails)
spring:
  datasource:
    hikari:
      maximum-pool-size: 7          # 4 replicas x 1 (no deploy overlap) x 7 + 4 jobs = 32 &lt;= 35 (0.85 x 42 usable); use PgBouncer for 2x rolling deploy
      connection-timeout: 3000      # fail fast with 503 instead of hanging 30s default
      leak-detection-threshold: 10000
      data-source-properties:
        options: "-c statement_timeout=3000 -c idle_in_transaction_session_timeout=5000 -c lock_timeout=1000"</code></pre>

<h3>🚀 Stretch challenges</h3>
<ul>
  <li><strong>Stretch 1 — Prove the CI guard catches an N+1 regression immediately:</strong> Run <code>BREAK_N1=1 node --test chay/perf-8-6-lab/04-n1-budget.test.mjs</code>. Watch tests 1, 2, and 3 immediately turn red (catching <code>31 SQL</code> vs. budget <code>&le; 2</code>, non-<code>O(1)</code> growth between <code>limit=5</code> and <code>limit=30</code>, and <code>30.7 KB &gt; 15 KB</code> payload bloat), just like a GitHub Actions PR gate (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-3-n-cong-1">Lesson 8.3</a>).</li>
  <li><strong>Stretch 2 — Compare Redis write-behind vs. 16-shard PostgreSQL on hot check-ins:</strong> In <code>02-chapter8-golden-ladder-solution.mjs</code>, pass <code>redisClient: null</code> into the <code>v5</code> stage so <code>labflow-v8-schema.mjs</code> falls back to its built-in <code>lab_room_counter_shards</code> (16 shards, no Redis) and compare RPS, <code>hot_p95</code>, and durability trade-offs (100% durable on PostgreSQL WAL vs. small write-behind window in Redis; <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-5-phan-trang-khoa">Lesson 8.5</a>).</li>
  <li><strong>Stretch 3 — Measure a rolling-deploy <code>2&times;</code> overlap wave:</strong> Temporarily change <code>testMultiInstancePoolMath(PG_PORT, 4, 8, 4)</code> to <code>8</code> replicas (<code>8 &times; 8 + 4 = 68 &gt; 42</code>) inside <code>03-chapter8-pool-guard-gate-solution.mjs</code> to simulate zero-downtime blue/green deploy overlap where old and new pods coexist briefly — and observe why you must either budget <code>2&times;</code> deploy headroom or place <strong>PgBouncer</strong> in <code>transaction</code> mode in front of PostgreSQL (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-4-pool">Lesson 8.4</a>).</li>
</ul>

<h3>🛠 Project Milestone 8: Database Performance Report, Pool Budget &amp; N+1 CI Guard</h3>
<p>Now apply all of Chapter 8 to the <strong>course-wide capstone project</strong> you chose in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-4-lab">Milestone 0</a> and advanced through <a href="/courses/performance-load-testing/learn?lessonSlug=perf-7-6-lab">Milestone 7</a>. Milestone 8 eliminates the single most common production bottleneck on small and medium web backends — PostgreSQL under load — before we layer caching and CDN in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-1-tang-cache">Chapter 9</a> and assemble the full capstone report in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-1-moc">Chapter 14</a>.</p>

<h4>What Project Milestone 8 means for each suggested topic</h4>
<table>
  <thead>
    <tr><th>Your chosen topic</th><th>Chapter 8 deliverables for Project Milestone 8</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>LabFlow (Default)</strong></td><td>Index <code>lab_bookings(room_id, status, created_at DESC, id DESC)</code> · fix 31-SQL N+1 on <code>/api/bookings/recent</code> + add <code>node:test</code> SQL budget guard · convert <code>/api/bookings/history</code> to Keyset · size pools vs. <code>max_connections</code> · decouple hot room check-in counter.</td></tr>
    <tr><td><strong>Mini Flash-Sale E-Commerce</strong></td><td>Find top <code>total_exec_time</code> product-filter queries via <code>pg_stat_statements</code> · fix order-list N+1 (<code>orders &rarr; items &rarr; products</code>) · convert deep catalog pages to Keyset · shard or queue flash-sale SKU inventory / view-count hot rows so lock queues never starve checkout.</td></tr>
    <tr><td><strong>Event Ticketing / Clinic Booking</strong></td><td>Composite index on <code>(doctor_id, slot_date, status)</code> or <code>(event_id, seat_status)</code> · kill N+1 on schedule feeds · guard multi-instance pool math + <code>lock_timeout</code>/<code>statement_timeout</code> so competing seat/slot bookings fail fast cleanly.</td></tr>
    <tr><td><strong>Online Exam Portal</strong></td><td>Index <code>(exam_id, student_id, submitted_at DESC)</code> · eliminate N+1 when loading 50 questions &times; 4 choices · convert submission history to Keyset · batch/coalesce live heartbeat or leaderboard writes instead of hammering one exam stats row.</td></tr>
    <tr><td><strong>Community Blog &amp; API (like cuongthai.com)</strong></td><td>Audit top <code>total_exec_time</code> feed/course queries on real row counts · replace deep <code>OFFSET</code> feed pages with Keyset · keep Prisma <code>connection_limit</code> + worker jobs safely below PostgreSQL <code>max_connections</code> on a 6 GB VPS · coalesce post view/like counters in Redis.</td></tr>
    <tr><td><strong>Self-Chosen Topic (team project / own API)</strong></td><td>Seed realistic row counts (&ge;50k–100k rows), capture <code>pg_stat_statements</code> ranked by <code>total_exec_time</code>, apply at least 1 composite index verified with <code>EXPLAIN (ANALYZE, BUFFERS)</code>, 1 N+1 fix + automated SQL-count test, 1 Keyset or hot-write fix, and 1 explicit pool-budget calculation, then tag <code>milestone-8</code>.</td></tr>
  </tbody>
</table>

<h4>Connection budget formula for a single VPS (6 GB RAM) or multi-replica deployment</h4>
<div class="callout ok"><p><strong>Safe PostgreSQL connection budget:</strong> <code>total_app_conns = (max_replicas &times; deploy_overlap &times; pool_per_replica) + workers + migrations + monitoring &le; 0.85 &times; (max_connections &minus; superuser_reserved_connections)</code>.</p>
<ul>
  <li><strong>Example (our Lab 8.6 PostgreSQL <code>max_connections = 45</code>, <code>superuser_reserved = 3</code> &rArr; <code>usable = 42</code>, 85% safe ceiling <code>0.85 &times; 42 = 35.7 &asymp; 35</code>):</strong> Assuming <code>deploy_overlap = 1</code> (no pod overlap during rolling deploy), Stage 1A&rsquo;s <code>4 &times; 8 + 4 = 36 &le; 42</code> stays under the hard limit with zero <code>PG 53300</code> errors, but <code>36</code> slightly exceeds the <code>0.85 &times; 42 &asymp; 35</code> safety ceiling — to stay strictly within <code>&le; 35</code> without deploy overlap, cap each of the 4 replicas at <strong><code>pool = 7</code></strong>: <code>(4 &times; 1 &times; 7) + 4 = 32 &le; 35</code> (leaving <code>10</code> slots below the hard cap <code>42</code> for migrations, monitoring, and <code>psql</code>). If you enable a <code>2&times;</code> zero-downtime rolling deploy (<code>deploy_overlap = 2</code>), <code>pool = 8</code> would spike to <code>4 &times; 2 &times; 8 + 4 = 68 &gt; 42</code> (as Stretch 3 warns), so either place <strong>PgBouncer</strong> in <code>transaction</code> mode in front of PostgreSQL or shrink per-replica pools to fit (<code>4 &times; 2 &times; 3 + 4 = 28 &le; 35</code>).</li>
  <li><strong>Example (6 GB VPS like <code>cuongthai.com</code> running PostgreSQL <code>max_connections = 100</code>, <code>superuser_reserved = 3</code> &rArr; <code>usable = 97</code>, 85% safe ceiling <code>&asymp; 82</code>):</strong> If Express runs <code>1</code> replica with <code>deploy_overlap = 2</code> containers during a rolling swap at <code>connection_limit = 10</code> each, plus <code>1</code> worker container (<code>5</code>), plus cron/migrations/monitoring (<code>5</code>), peak demand is <code>(1 &times; 2 &times; 10) + 5 + 5 = 30 &le; 82</code> — leaving ample RAM and zero risk of <code>PG 53300</code>. If horizontal scaling later pushes total replicas past ~10–15, introduce <strong>PgBouncer</strong> in <code>transaction</code> mode rather than raising <code>max_connections</code> to 500.</li>
</ul></div>

<h4>Deliverables to commit to Git for Project Milestone 8</h4>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><code>docs/m8-db-perf-report.md</code> — One-page database performance report</div><div class="lz-nsub">Includes <code>pg_stat_statements</code> before/after top queries (ranked by <code>total_exec_time</code> + <code>blks/call</code>), <code>EXPLAIN (ANALYZE, BUFFERS)</code> page-count drop, pool-budget math table, and hot-row lock diagnosis.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Isolated Golden Rule commits + <code>m8-perf-report.json</code></div><div class="lz-nsub">One commit per change (composite index migration, N+1 + lean projection fix, Keyset pagination, pool + timeout config, hot-write decoupling) with before/after measurements recorded in each PR.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Automated N+1 &amp; payload CI test (<code>04-n1-budget.test.mjs</code> pattern)</div><div class="lz-nsub">Runs on every pull request in CI so nobody can reintroduce a loop query or <code>SELECT *</code> blob leak on hot list endpoints.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Updated <code>perf-log.md</code> + Git tag <code>milestone-8</code></div><div class="lz-nsub">Append your Chapter 8 staircase numbers (with OS, Node, PostgreSQL version, and sample counts) and tag the commit <code>milestone-8</code> ready for Chapter 9 (Caching &amp; CDN) and Chapter 14.</div></div></div>
</div>

<div class="note-ct"><p><strong>Real incidents, &ldquo;What if&hellip;?&rdquo; &amp; attacker angle for Milestone 8:</strong> (1) <strong>Real <code>cuongthai.com</code> lessons:</strong> on a single 6 GB VPS (Cloudflare &rarr; nginx &rarr; Docker Compose with Express + Prisma + PostgreSQL + Redis), the <strong>03/07/2026</strong> and <strong>06/07/2026</strong> deploy races proved how easily overlapping containers and schema drift break live queries and leave orphaned containers (always reserve pool headroom for deploys and run migrations in a single controlled step), the <strong>18/08/2026</strong> disk exhaustion (<code>1.8 GB</code> free, <code>no space left on device</code>) warns why verbose <code>auto_explain</code>/slow logs at <code>0 ms</code> can kill a small VPS disk, and <strong>Cloudflare&rsquo;s ~100–125 s timeout (HTTP 524)</strong> turns lock queues or unindexed scans into hard user errors. (2) <strong>Verified public incidents:</strong> <a href="https://about.gitlab.com/blog/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">GitLab.com (31/01/2017)</a> suffered replica lag under heavy write/spam load that cascaded into an operator wiping the primary data directory and losing ~6 hours of data; <a href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">Discord (06/03/2023)</a> eliminated hot-partition contention and cut read <code>p99</code> from <code>40–125 &rarr; 15 ms</code> and write <code>p99</code> from <code>5–70 &rarr; 5 ms</code> using Rust data services with request coalescing; <a href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">Cloudflare (18/11/2025)</a> saw a ClickHouse permission change produce duplicate rows that doubled a Bot Management feature file past FL2&rsquo;s 200-feature limit; <a href="https://aws.amazon.com/message/12721/" target="_blank" rel="noopener">AWS us-east-1 (07/12/2021)</a> showed how automated scaling can trigger abnormal client connection storms; and qualitatively, <strong>Ticketmaster (15/11/2022)</strong> collapsed under flash-sale write/lock surges during the Eras Tour presale. (3) <strong>&ldquo;What if&hellip;?&rdquo; &amp; attacker angle:</strong> What if an attacker sends <code>?page=50000</code> on an <code>OFFSET</code> endpoint, passes <code>?limit=5000</code> on an N+1 route, or holds slow requests that pin DB connections and hot-row locks? With just a few dozen low-bandwidth requests, an attacker can saturate PostgreSQL CPU, exhaust your connection pool (Connection Pool Exhaustion DoS), or flood logs with PII if ORM slow-query logs print raw query parameters! Defend with strict server-side caps (<code>limit &le; 50</code>, Keyset cursors instead of arbitrary <code>OFFSET</code>), <code>statement_timeout</code> + <code>idle_in_transaction_session_timeout</code> + <code>lock_timeout</code>, fast-fail <code>pool_timeout</code> returning <code>503</code>, scrubbed slow logs (never log raw PII params), and rate limiting/queueing (which you will study in depth in <a href="/courses/ddos-protection">DDoS Protection</a>, <a href="/courses/background-jobs">Background Jobs</a>, and <a href="/courses/kafka">Apache Kafka</a>).</p></div>

<div class="callout ok"><p><strong>🎯 Project Milestone 8 — Done when:</strong></p><ul><li>All four files in <code>chay/perf-8-6-lab/</code> execute cleanly with exit code <code>0</code>: Starter <code>01</code> exposes all 5 DB defects, Part 1 <code>02</code> runs safe <code>auto_explain</code> + Snapshot-Delta + full <code>v0 &rarr; v5</code> staircase with <code>100%</code> counter match, Part 2 <code>03</code> verifies pool math + pool sweep + <code>4/4</code> N+1 CI tests + <code>PASS — READY FOR MILESTONE 8 TAG</code> across all 8 SLO checks, and standalone <code>node --test chay/perf-8-6-lab/04-n1-budget.test.mjs</code> passes <code>4/4</code>.</li><li><code>docs/m8-db-perf-report.md</code>, your isolated SQL/pool/pagination/hot-write commits, an automated N+1 budget test, and updated <code>perf-log.md</code> exist in your capstone repo.</li><li>Your repo is tagged <code>milestone-8</code>.</li></ul></div>

<h3>How companies do this</h3>
<p>Production backend and SRE teams turn Chapter 8 database tuning into a disciplined release lifecycle:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Seed staging to production-scale cardinality</div><div class="lz-nsub">Because PostgreSQL&rsquo;s planner switches from <code>Seq Scan</code> to <code>Index Scan</code> based on table size and selectivity, teams anonymise or synthetically seed staging to realistic row counts before trusting any <code>EXPLAIN</code> plan.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Rank weekly by <code>total_exec_time</code> &amp; <code>shared_blks</code> deltas</div><div class="lz-nsub">SREs scrape <code>pg_stat_statements</code> deltas into Prometheus/Grafana (never wiping production stats mid-day) and pair them with sampled <code>auto_explain</code> (<code>log_timing=off</code>) and <code>log_lock_waits=on</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Enforce DB guardrails &amp; safe DDL migrations</div><div class="lz-nsub">Every app role gets <code>statement_timeout</code> and <code>idle_in_transaction_session_timeout</code>; schema migrations use <code>CREATE INDEX CONCURRENTLY</code> + short <code>lock_timeout</code> so an <code>ALTER TABLE</code> never queues behind a long read and blocks all traffic.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Block regressions in CI before merge</div><div class="lz-nsub">Automated SQL-count budget tests stop N+1 regressions on every PR, while pool-math checks in Terraform/Helm values ensure <code>replicas &times; pool</code> never exceeds <code>max_connections</code> (or PgBouncer handles multiplexing).</div></div></div>
</div>

<h3>What interviewers will ask</h3>
<p>Database-under-load triage is one of the highest-signal topics on both the <a href="/roadmap/sql">SQL roadmap</a> and the <a href="/roadmap/backend">Backend roadmap</a>:</p>
<ol>
  <li><strong>Intern / Fresher — &ldquo;Our API slows down whenever traffic spikes and PostgreSQL CPU hits 90%. Should we increase <code>max_connections</code> and the Prisma/HikariCP pool size?&rdquo;</strong><br><em>Model answer:</em> No — increasing <code>max_connections</code> and pool size when PostgreSQL CPU is already saturated makes performance worse because more backend processes fight over the same CPU cores and locks (as our sweep proved when <code>Pool=40</code> dropped RPS <code>11.7%</code> and worsened <code>p95</code> <code>37.5%</code> vs. <code>Pool=24</code>). First inspect <code>pg_stat_statements</code> ranked by <code>total_exec_time DESC</code> and <code>EXPLAIN (ANALYZE, BUFFERS)</code> to cut scanned 8 KB pages, fix N+1 loops, and shorten lock holds.<br><em>Follow-up &ldquo;why&rdquo;:</em> Why can&rsquo;t you trust a single slow-query log entry (<code>max_exec_time</code>) alone? Because a rare 140 ms report running twice accounts for ~1% of load, whereas a 15 ms unindexed query running hundreds of times per second burns most of PostgreSQL&rsquo;s CPU and buffer I/O.<br><em>Common mistake:</em> Suggesting adding an index on every single column without checking composite column order (equality first, range/sort second) or write overhead.</li>
  <li><strong>Junior (1–2 years) — &ldquo;How do you detect and permanently prevent N+1 queries in Prisma or Spring Boot JPA, and why can fixing N+1 still leave an endpoint slow?&rdquo;</strong><br><em>Model answer:</em> Under load, inspect <code>pg_stat_statements</code> call ratios (e.g., 30&times; more calls to <code>lab_rooms</code> than <code>lab_bookings</code>) and add an automated test asserting <code>sqlCount</code> stays <code>O(1)</code> between <code>limit=5</code> and <code>limit=30</code>. In Node.js/Prisma, keep <code>AsyncLocalStorage</code> context intact across concurrent requests by wrapping calls with a Prisma Client Extension (<code>$extends</code> / <code>$allOperations</code>) or instrumenting at the driver/adapter layer (<code>@prisma/adapter-pg</code> / <code>pg</code>) — note that Prisma&rsquo;s global <code>prisma.$on('query')</code> fires from the query engine outside the request&rsquo;s async chain (so <code>AsyncLocalStorage.getStore()</code> is <code>undefined</code>) and can only count sequentially in single-threaded tests. In Spring Boot JPA, use Hibernate <code>Statistics</code> or <code>datasource-proxy</code>. Even after fixing N+1, an endpoint can remain slow if it over-fetches huge columns (<code>SELECT *</code> pulling <code>audit_blob</code>) or builds a Cartesian product by joining two one-to-many collections in a single SQL query — use lean <code>select</code>/DTO projections and split multi-bag fetches into separate batched queries.<br><em>Follow-up &ldquo;why&rdquo;:</em> Why did we capture <code>reqSqlStore.getStore()</code> at the start of <code>conn.query()</code> instead of inside the TCP socket callback (or Prisma <code>$on('query')</code>)? Because pooled sockets and engine-emitted event callbacks run outside the initiating request&rsquo;s async context, so reading the store there yields <code>undefined</code> or cross-contaminates concurrent requests.<br><em>Common mistake:</em> Only testing N+1 manually on a 3-row dev database where 4 queries take 1 ms and hide the problem — or assuming <code>prisma.$on('query')</code> isolates parallel requests with <code>AsyncLocalStorage</code>.</li>
  <li><strong>Mid-level (2–3 years) — &ldquo;Why did overall RPS stay flat (~340–370 RPS) in Lab 8.6 after fixing the missing index, N+1, and deep <code>OFFSET</code>, and how do you diagnose a hot-row lock queue live?&rdquo;</strong><br><em>Model answer:</em> That is the <strong>Dominant Bottleneck</strong> (Amdahl&rsquo;s Law) in action: speeding up the read endpoints made closed-model workers cycle faster into <code>POST /api/checkins/hot-room</code>, where a <code>12 ms</code> transaction lock on <code>room_id=1</code> serialized every writer (pushing <code>hot_p95</code> to <code>596.9 ms</code>). To diagnose it live, query <code>pg_stat_activity</code> joined with <code>pg_blocking_pids(pid)</code> and <code>pg_locks</code> (watching for <code>state = 'idle in transaction'</code> blockers and <code>Lock/transactionid</code> or <code>Lock/tuple</code> waiters) and enable <code>log_lock_waits = on</code>. Fix by moving non-DB work out of transactions and decoupling the hot counter via sharding, Redis <code>INCR</code> + atomic Lua write-behind, or an async queue.<br><em>Follow-up &ldquo;why&rdquo;:</em> What durability trade-off does Redis write-behind introduce compared to 16-shard PostgreSQL? If Redis crashes before the 80 ms flush interval, you can lose the unflushed delta (acceptable for view/check-in counters, unacceptable for financial ledger balances — where sharded PG rows or durable queues are required).<br><em>Common mistake:</em> Reaching straight for <code>LOCK TABLE</code> or raising <code>deadlock_timeout</code> instead of shortening the transaction and breaking the single-row hotspot.</li>
  <li><strong>Senior / SRE (3+ years) — &ldquo;You run 4 API replicas (<code>pool=8</code> each) + 4 background workers against PostgreSQL (<code>max_connections=45</code>, <code>usable=42</code>). What happens during a zero-downtime rolling deploy, and when do you actually introduce PgBouncer?&rdquo;</strong><br><em>Model answer:</em> During a rolling deploy, old and new pods briefly overlap (up to <code>8 &times; 8 + 4 = 68 &gt; 42</code>), causing <code>PG 53300</code> errors and uneven starvation across pods unless you budget deploy overlap (e.g., <code>maxSurge: 1</code> + smaller pools) or place <strong>PgBouncer</strong> in <code>transaction</code> pooling mode in front of PostgreSQL so hundreds of idle/bursty app connections multiplex onto a small, optimal set of PostgreSQL backends (e.g., <code>16–24</code>). However, PgBouncer cannot fix slow queries or <code>idle in transaction</code> sessions because a connection stays pinned until <code>COMMIT</code>/<code>ROLLBACK</code> — you must still enforce <code>statement_timeout</code>, <code>idle_in_transaction_session_timeout</code>, and fast-fail <code>pool_timeout</code>.<br><em>Follow-up &ldquo;why&rdquo;:</em> Why do we use Snapshot-Delta (<code>T2 &minus; T1</code>) instead of <code>pg_stat_statements_reset()</code> on production? Because resetting wipes shared cumulative baselines for every engineer, dashboard, and alerting rule watching the database at the same time.<br><em>Common mistake:</em> Turning on PgBouncer <code>transaction</code> mode with Prisma/JDBC prepared statements without configuring <code>pgbouncer=true</code> / disabling server-side prepared statements, triggering prepared-statement collision errors.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Run all four Lab 8.6 scripts sequentially on your machine (Node 22+, PostgreSQL 14+, Redis, plus <code>cong-cu/pg-tam.mjs</code> &amp; <code>cong-cu/redis-tam.mjs</code> from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Lesson 0.3</a>):</strong> Run <code>node chay/perf-8-6-lab/01-chapter8-triage-starter.mjs</code>, then <code>node chay/perf-8-6-lab/02-chapter8-golden-ladder-solution.mjs</code>, then <code>node chay/perf-8-6-lab/03-chapter8-pool-guard-gate-solution.mjs</code>, and finally <code>node --test chay/perf-8-6-lab/04-n1-budget.test.mjs</code>. Confirm every run exits with code <code>0</code> and produces <code>chay/perf-8-6-lab/m8-perf-report.json</code>.</li>
    <li><strong>Watch the N+1 CI guard catch a real regression:</strong> Run <code>BREAK_N1=1 node --test chay/perf-8-6-lab/04-n1-budget.test.mjs</code> and observe tests 1, 2, and 3 fail with exact SQL-count and payload-KB diagnostics; then re-run without <code>BREAK_N1=1</code> to confirm all 4 tests return green.</li>
    <li><strong>Verify the SLO gate fails when a fix is removed:</strong> Open <code>chay/perf-8-6-lab/03-chapter8-pool-guard-gate-solution.mjs</code>, temporarily change <code>fixKeyset: true</code> to <code>fixKeyset: false</code> in Stage 3, and run <code>03</code>. Confirm <code>history_p95 &lt; 15ms=FAIL</code> and <code>blks_per_req &lt; 25=FAIL</code> flip <code>Final Verdict</code> to <code>FAIL</code>; then restore <code>fixKeyset: true</code> and confirm <code>PASS</code>.</li>
    <li><strong>Ship Project Milestone 8 &amp; continue:</strong> Commit <code>docs/m8-db-perf-report.md</code>, your isolated database optimisation PRs/commits, your automated N+1 budget test, and updated <code>perf-log.md</code>, tag <code>milestone-8</code>, then complete <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-7-quiz">Chapter 8 Quiz (8.7)</a> before moving on to <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-1-tang-cache">Chapter 9 — Caching and CDN</a>.</li>
  </ol>
  <p><strong>Done when:</strong> All four commands in <code>chay/perf-8-6-lab/</code> exit with code <code>0</code>, <code>m8-perf-report.json</code> shows <code>"verdict": "PASS"</code> across all 8 SLO checks, you verified both <code>BREAK_N1=1</code> and <code>fixKeyset: false</code> flip the guards to <code>FAIL</code> and recover to <code>PASS</code> when restored, and your capstone repo is tagged <code>milestone-8</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k"><code>total_exec_time</code> vs. <code>max_exec_time</code></span><span class="v">Ranking <code>pg_stat_statements</code> by cumulative time (plus <code>shared_blks</code>) finds real load killers, whereas ranking by single slowest call gets tricked by rare batch reports.</span></div>
  <div class="kv"><span class="k">Snapshot-Delta (<code>T2 &minus; T1</code>)</span><span class="v">Subtracting two <code>pg_stat_statements</code> snapshots to isolate one test window on shared/production databases without calling <code>pg_stat_statements_reset()</code>.</span></div>
  <div class="kv"><span class="k">Safe <code>auto_explain</code></span><span class="v">Logging real execution plans + <code>BUFFERS</code> only above a duration threshold with <code>log_timing = off</code> and sampling so profiling itself never collapses TPS or fills disk.</span></div>
  <div class="kv"><span class="k"><code>O(1)</code> SQL Budget Test</span><span class="v">An automated CI test (using <code>AsyncLocalStorage</code> with Prisma extensions / driver adapters or Hibernate <code>Statistics</code>) proving query count stays constant as page size grows (<code>limit=5</code> vs. <code>limit=30</code>), blocking N+1 regressions before merge.</span></div>
  <div class="kv"><span class="k">Keyset (Seek) Pagination</span><span class="v">Paging via indexed tuple comparison <code>(created_at, id) &lt; (cursor)</code> so deep pages read a handful of 8 KB pages instead of scanning and discarding tens of thousands of <code>OFFSET</code> rows.</span></div>
  <div class="kv"><span class="k">Usable Connections &amp; Pool Knee</span><span class="v"><code>usable = max_connections &minus; superuser_reserved_connections</code>; sizing pools above the measured knee increases context switching and lock contention, reducing RPS and hurting <code>p95</code>.</span></div>
  <div class="kv"><span class="k">Dominant Bottleneck</span><span class="v">A single serialised resource (such as a hot-row lock) that caps overall throughput even after other endpoints are sped up 50&times;, until that bottleneck itself is removed.</span></div>
  <div class="kv"><span class="k">Atomic Redis Write-Behind</span><span class="v">Absorbing hot-row counter increments via Redis <code>INCR</code> and flushing batched deltas to PostgreSQL with an atomic Lua <code>GET</code> + reset script so zero counts are lost mid-flush.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Raising <code>max_connections</code> or connection pool size never fixes unindexed scans, N+1 loops, deep <code>OFFSET</code> queries, or hot-row locks — on LabFlow v8.0, <code>4 &times; 15 + 4 = 64 &gt; 42</code> triggered <code>22</code> <code>PG 53300</code> errors and starved replica 4, while sweeping <code>Pool = 24 &rarr; 40</code> dropped RPS <code>11.7%</code> and worsened <code>p95</code> <code>37.5%</code>.</li>
  <li>Rank <code>pg_stat_statements</code> by <code>total_exec_time</code> and <code>shared_blks</code> (not <code>max_exec_time</code>), use <code>pg_stat_statements_reset()</code> on dedicated labs or Snapshot-Delta (<code>T2 &minus; T1</code>) on shared databases, and configure <code>auto_explain</code> safely (<code>min_duration &gt; 0</code>, <code>buffers = on</code>, <code>timing = off</code>).</li>
  <li>Enforcing the Golden Rule staircase <code>v0 &rarr; v5</code> exposed a textbook Dominant Bottleneck: composite indexing (<code>11,000 &rarr; 3</code> pages), lean 1-SQL <code>JOIN</code> (<code>31 &rarr; 1 SQL</code>, <code>30.7 &rarr; 5.0 KB</code>), and Keyset pagination (<code>blks/req 6,628 &rarr; 29</code>) only unlocked full system throughput once <code>v5</code> removed the hot-row lock on <code>room_id=1</code>.</li>
  <li>Removing business work from transactions and coalescing hot-room check-ins via Redis <code>INCR</code> + atomic Lua flush launched LabFlow v8.0 from <code>340.8 &rarr; 14,821.4 RPS</code> (<strong><code>43.5&times;</code></strong>) and cut overall <code>p95</code> from <code>171.1 &rarr; 1.5 ms</code> (<strong><code>114.8&times;</code></strong>) with <strong><code>100%</code></strong> counter reconciliation in <code>232&times;</code> fewer PostgreSQL <code>UPDATE</code>s.</li>
  <li>Lock in an automated <code>node:test</code> SQL-budget guard (<code>04-n1-budget.test.mjs</code>) so N+1 loops and <code>SELECT *</code> payload leaks fail CI before merge.</li>
  <li>Budget <code>replicas &times; deploy_overlap &times; pool + jobs &le; 0.85 &times; usable</code>, pair pools with <code>statement_timeout</code> / <code>idle_in_transaction_session_timeout</code> / fast-fail <code>pool_timeout</code>, and complete Project Milestone 8 with <code>docs/m8-db-perf-report.md</code>, <code>m8-perf-report.json</code>, <code>perf-log.md</code>, and Git tag <code>milestone-8</code>.</li>
</ul>

<a class="link-card" href="https://www.postgresql.org/docs/current/pgstatstatements.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Official Docs — pg_stat_statements</span><span class="lc-sub">Reference for total_exec_time, shared_blks_hit/read, pg_stat_statements_reset(), and query normalisation.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Official Documentation</span><span class="lc-sub">Authoritative guide to EXPLAIN (ANALYZE, BUFFERS), auto_explain, pg_stat_activity, pg_locks, and timeout settings.</span></span>
</a>
<a class="link-card" href="https://github.com/brettwooldridge/HikariCP/wiki/About-Pool-Sizing" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">HikariCP Wiki — About Pool Sizing</span><span class="lc-sub">The classic explanation of why smaller connection pools outperform oversized pools under CPU and lock contention.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation</span><span class="lc-sub">Reference for atomic INCR counters and server-side Lua scripting used in hot-row write-behind coalescing.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">GitLab — Postmortem of Database Outage of January 31, 2017</span><span class="lc-sub">Real-world incident report showing how heavy DB load and operational mistakes cascade when guardrails fail.</span></span>
</a>
<a class="link-card" href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">
  <span class="lc-ico">💬</span>
  <span class="lc-body"><span class="lc-title">Discord Engineering — How Discord Stores Trillions of Messages (2023)</span><span class="lc-sub">Real-world case study eliminating hot-partition contention with request coalescing (read p99 40–125 to 15 ms, write p99 5–70 to 5 ms).</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 8 · Lab 8.6 &amp; Mốc dự án 8 · Cơ Sở Dữ Liệu Dưới Tải (PostgreSQL + Redis)</span>
<h2>Chẩn đoán năm nút thắt PostgreSQL thật trên LabFlow v8.0, chứng minh từng bản sửa theo bậc thang Luật vàng bằng pg_stat_statements, EXPLAIN BUFFERS, quét cỡ pool và bộ test CI chặn N+1, rồi chốt Mốc dự án 8</h2>
<p class="lead">Bài lab tổng hợp này gom trọn năm bài dạy của Chương 8 vào một phiếu việc thực tế kiểu thực tập / đồ án nhóm (<strong>PERF-806</strong>): ngăn đồng đội nâng mù <code>max_connections=500</code> và <code>pool=80</code> mỗi instance, chẩn đoán đủ năm nút thắt PostgreSQL khác nhau dưới tải thật trên <strong>LabFlow v8.0</strong> (thiếu chỉ mục ghép + bẫy xếp theo <code>max_exec_time</code>, truy vấn N+1 31 câu kèm <code>SELECT *</code> phình to, phân trang <code>OFFSET 95000</code>, phép nhân pool nhiều instance tràn ngưỡng nổ <code>PG 53300</code>, và tranh chấp khoá dòng nóng khi điểm danh), sửa <strong>từng thay đổi cô lập một</strong> từ <code>v0 &rarr; v5</code> tới khi vượt đủ tám cổng SLO (Service Level Objective — mục tiêu mức dịch vụ), gắn bộ test tự động <code>node:test</code> chặn N+1 và chốt <strong>Mốc dự án 8</strong>.</p>

<div class="callout ok"><p><strong>🧭 Tổng hợp trọn Chương 8:</strong> Bài lab nối liền mọi kỹ năng của Chương 8 — <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-1-neu-da-hoc-pg">8.1 Index, EXPLAIN &amp; Pool dưới tải</a> (đọc số trang 8 KB trong <code>EXPLAIN (ANALYZE, BUFFERS)</code> thay vì tin một con số thời gian nhiễu, và hiểu vì sao tăng pool không cứu được truy vấn quét toàn bảng), <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-2-tim-cham">8.2 Tìm truy vấn chậm</a> (xếp <code>pg_stat_statements</code> theo <code>total_exec_time</code> thay vì <code>max_exec_time</code>, tránh bẫy quên reset bằng <code>pg_stat_statements_reset()</code> hoặc Snapshot-Delta <code>T2 &minus; T1</code>, và bật <code>auto_explain</code> an toàn với <code>log_timing=off</code>), <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-3-n-cong-1">8.3 Truy vấn N+1 trong Prisma &amp; JPA</a> (gom 31 câu SQL + cột phình <code>audit_blob</code> về 1 câu <code>JOIN</code> gọn cột và khoá ngân sách SQL <code>O(1)</code> trong <code>node:test</code> bằng <code>AsyncLocalStorage</code>), <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-4-pool">8.4 Chọn cỡ connection pool bằng phép đo</a> (chứng minh <code>4 &times; 15 + 4 = 64 &gt; 42</code> nổ <code>PG 53300</code> và quét cỡ pool <code>4 &rarr; 12 &rarr; 24 &rarr; 40</code> để thấy pool quá to làm tụt RPS và xấu <code>p95</code>), và <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-5-phan-trang-khoa">8.5 Phân trang, khoá và tranh chấp ghi</a> (thay <code>OFFSET 95000</code> bằng Keyset pagination, soi sống <code>pg_stat_activity</code> + <code>pg_blocking_pids()</code> trên dòng nóng, và giải cứu ghi điểm danh bằng Redis <code>INCR</code> + Lua xả nguyên tử).</p></div>

<div class="callout ok"><p>↪ Đã học ở các khoá nền (mở xem lại nhanh nếu cần): <a href="/courses/postgresql/learn?lessonSlug=postgresql-9-1-chi-muc-la-gi">PostgreSQL 9.1</a>, <a href="/courses/postgresql/learn?lessonSlug=postgresql-10-1-doc-explain">10.1</a>, <a href="/courses/postgresql/learn?lessonSlug=postgresql-10-4-buffers-tinh-chinh">10.4</a>, <a href="/courses/postgresql/learn?lessonSlug=postgresql-11-4-khoa-deadlock">11.4</a>, <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-1-gia-ket-noi">14.1</a>, <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-2-pool-pgbouncer">14.2</a> &amp; <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-4-giam-sat">14.4</a> (chỉ mục B-tree, EXPLAIN/BUFFERS, khoá dòng, chi phí kết nối, PgBouncer, giám sát), <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-12-2-slow-query">Log từ A–Z 12.2</a> (log truy vấn chậm), <a href="/courses/api-design/learn?lessonSlug=api-3-1-offset">Thiết kế API 3.1</a>, <a href="/courses/api-design/learn?lessonSlug=api-3-2-cursor">3.2</a> &amp; <a href="/courses/api-design/learn?lessonSlug=api-3-4-sap-xep">3.4</a> (offset vs con trỏ &amp; nhúng quan hệ), <a href="/courses/prisma-orm/learn?lessonSlug=pr-4-2-select-include">Prisma ORM 4.2</a>, <a href="/courses/prisma-orm/learn?lessonSlug=pr-5-3-sap-xep-phan-trang">5.3</a>, <a href="/courses/prisma-orm/learn?lessonSlug=pr-9-2-n-cong-1">9.2</a> &amp; <a href="/courses/prisma-orm/learn?lessonSlug=pr-9-4-connection-pool">9.4</a>, <a href="/courses/spring-boot/learn?lessonSlug=sb-7-1-n-cong-1">Spring Boot 7.1</a> &amp; <a href="/courses/spring-boot/learn?lessonSlug=sb-16-1-hikari-pool">16.1</a>, <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-7-1-sql-that">Debug có phương pháp 7.1</a> &amp; <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-7-4-khoa">7.4</a>, và <a href="/courses/testing/learn?lessonSlug=tst-4-3-testcontainers">Testing 4.3</a>. Ở bài lab này ta ghép toàn bộ vào một ca đo tải và tối ưu hoàn chỉnh trên PostgreSQL 14 + Redis 8 thật.</p></div>

<h3>1. Bối cảnh và yêu cầu công việc thực tế</h3>
<p>Sau khi đã giải cứu tầng Node.js ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-6-7-lab">Mốc dự án 6</a> và tầng JVM/Spring Boot ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-7-6-lab">Mốc dự án 7</a>, đội <strong>thực tập ở một công ty outsourcing</strong> (hoặc nhóm đồ án<strong></strong> làm <strong>LabFlow v8.0</strong>) chạy buổi tổng duyệt tải trên staging có PostgreSQL 14 thật (<code>120.000</code> phiếu đặt phòng trên <code>800</code> phòng lab) cùng Redis. Chỉ sau vài giây, <code>p95</code> toàn API vọt qua <code>160 ms</code>, tuyến điểm danh phòng nóng kẹt trên <code>300 ms</code>, còn lúc bật 4 bản sao API với cấu hình pool của đồng đội (<code>pool = 15</code> mỗi bản sao) thì PostgreSQL nổ lỗi <code>PG 53300: sorry, too many clients already</code>.</p>
<p>Đồng đội nhìn thấy CPU PostgreSQL tăng cao liền mở PR đề xuất: <em>&ldquo;PostgreSQL từ chối kết nối và CPU cao quá — nâng <code>max_connections</code> lên 500, đặt pool mỗi instance lên 80, rồi mua gấp đôi RAM VPS cho kịp ngày mở đăng ký!&rdquo;</em></p>
<p>Tech Lead chặn PR đó và giao phiếu việc <strong>PERF-806</strong> cho bạn: <em>&ldquo;Tăng <code>max_connections</code> và cỡ pool khi truy vấn đang quét 11.000 trang, nổ 31 câu N+1 mỗi request, đào bỏ 95.000 dòng OFFSET và xếp hàng sau một khoá dòng nóng chỉ làm PostgreSQL đổi ngữ cảnh điên cuồng và sập sớm hơn. Hãy chứng minh đủ năm nút thắt CSDL bằng bằng chứng cứng (<code>pg_stat_statements</code>, <code>EXPLAIN (ANALYZE, BUFFERS)</code>, <code>auto_explain</code> ngưỡng an toàn, ảnh chụp sống <code>pg_stat_activity</code> + <code>pg_blocking_pids()</code> và bảng quét cỡ pool), sửa <strong>từng thay đổi cô lập một</strong> từ <code>v0 &rarr; v5</code>, khoá bộ test tự động <code>node:test</code> chặn N+1 trong CI, vượt đủ tám cổng SLO rồi gắn thẻ <code>milestone-8</code>.&rdquo;</em></p>
<p><strong>Yêu cầu môi trường trên máy người học:</strong> Node.js 22+, PostgreSQL 14+, Redis cục bộ, và hai tệp công cụ <code>cong-cu/pg-tam.mjs</code> cùng <code>cong-cu/redis-tam.mjs</code> đã dựng ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Bài 0.3</a> (gói <code>ioredis</code> đã có sẵn trong thư mục làn; toàn bộ truy vấn PostgreSQL dùng client không cần cài gói ngoài <code>chay/perf-8-6-lab/pg-wire.mjs</code> chạy trên <code>127.0.0.1</code>).</p>
<p>Hãy tưởng tượng PostgreSQL trong LabFlow v8.0 giống <strong>gian bếp chính của một quán phở giờ trưa</strong> đang hứng liền năm tai hoạ cùng lúc: (1) mỗi lần sinh viên tìm lịch của một phòng (<code>/api/bookings/search</code>), đầu bếp phải lật từ trang 1 hết <code>11.000</code> trang sổ vì không có thẻ mục lục (thiếu composite index); (2) mỗi khi khách hỏi 30 phiếu gần nhất (<code>/api/bookings/recent</code>), phục vụ chạy đi chạy lại <strong>31 chuyến lẻ</strong> và bê ra cả <code>30,7 KB</code> hộp rác kho lưu trữ (<code>SELECT *</code> kéo theo <code>audit_blob</code>); (3) mở trang lịch sử sâu <code>/api/bookings/history</code> bắt bếp múc rồi đổ bỏ <code>95.000</code> bát chỉ để lấy 20 bát cuối (<code>OFFSET 95000</code>); (4) bốn sảnh ăn cùng đòi mỗi sảnh 15 nhân viên ra vào bếp (<code>4 &times; 15 + 4 việc nền = 64</code>) trong khi bếp chỉ phát đúng <code>42</code> thẻ ra vào (<code>PG 53300</code>), mà nhồi quá đông người vào bếp chật thì va khuỷu tay nhau chậm hẳn lại; và (5) cả trăm sinh viên điểm danh Phòng 1 đều chen chúc quanh đúng một cuốn sổ ký tên trong khi mỗi người lại cầm bút đứng suy nghĩ <code>12 ms</code> (tranh chấp khoá dòng nóng). In thêm 500 thẻ bếp hay đổi biển hiệu to hơn không chữa nổi một tai hoạ nào trong năm lỗi ấy.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Chặng 0 · Phân loại</span><span class="lz-t">Phơi bày 5 dấu vân tay lỗi DB</span><span class="lz-d">Chạy script khởi đầu <code>01</code> trên PostgreSQL 14 (<code>127.0.0.1:19731–19732</code>) để lộ đủ 5 lỗi, đối chiếu bẫy <code>max_exec_time</code> vs sự thật <code>total_exec_time</code> và chụp sống <code>pg_blocking_pids()</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 1 · 8.1 &amp; 8.2</span><span class="lz-t"><code>auto_explain</code> an toàn &amp; Bẫy Reset</span><span class="lz-d">Chụp kế hoạch chậm an toàn (<code>min_duration=25ms</code>, <code>buffers=on</code>, <code>timing=off</code>), chứng minh quên <code>pg_stat_statements_reset()</code> để lại số cũ, và dùng Snapshot-Delta (<code>T2 &minus; T1</code>) cho CSDL dùng chung.</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 2 · Luật vàng</span><span class="lz-t">Bậc thang cô lập <code>v0 &rarr; v5</code></span><span class="lz-d">Sửa từng bước một — <code>v1</code> composite index, <code>v2</code> 1 câu <code>JOIN</code> gọn cột, <code>v3</code> Keyset pagination, <code>v4</code> cỡ pool chuẩn + timeout, <code>v5</code> gom ghi Redis — chứng kiến Nút thắt chủ dịch chuyển trực tiếp.</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 3 · 8.4 &amp; 8.3</span><span class="lz-t">Quét pool &amp; Test CI chặn N+1</span><span class="lz-d">Chứng minh <code>4&times;15+4 &gt; 42</code> nổ <code>PG 53300</code> còn <code>4&times;8+4 &le; 42</code> đạt 0 lỗi, quét <code>Pool = 4/12/24/40</code>, và chạy <code>04-n1-budget.test.mjs</code> khoá ngân sách SQL <code>O(1)</code> trong CI.</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 4 · Mốc 8</span><span class="lz-t">Cổng SLO 8 tiêu chí &amp; báo cáo</span><span class="lz-d">Kiểm chứng <code>v5</code> đạt đủ 8 cổng SLO (<code>RPS &gt; 14k</code>, <code>ALL_p95 = 1,5 ms</code>, đối soát điểm danh <code>100%</code>), xuất <code>m8-perf-report.json</code>, cập nhật <code>perf-log.md</code> và gắn thẻ <code>milestone-8</code>.</span></div>
</div>

<h3>2. Yêu cầu bắt buộc</h3>
<p>Tự tay hoàn thành <strong>năm yêu cầu đánh số</strong> dưới đây trước khi mở lời giải tham khảo:</p>
<ol>
  <li><strong>Chạy kiểm toán khởi đầu và tách đủ 5 dấu vân tay lỗi CSDL (8.1–8.5):</strong> Thực thi <code>node chay/perf-8-6-lab/01-chapter8-triage-starter.mjs</code> và giải thích vì sao nâng <code>max_connections=500</code> hay <code>pool=80</code> chỉ làm sự cố tệ hơn. Ghi lại đủ 5 dấu vân tay đo được: (1) <code>/api/bookings/search</code> quét <code>11.000</code> trang 8 KB bằng <code>Seq Scan</code>; (2) <code>/api/bookings/recent</code> bắn <code>31 SQL/req</code> và trả <code>30,7 KB/req</code> (<code>SELECT *</code>); (3) <code>/api/bookings/history</code> đọc bỏ <code>95.000</code> dòng mỗi lượt (<code>p95 = 111,6 ms</code>, <code>10.910</code> trang/lượt); (4) <code>4 &times; 15 + 4 = 64 &gt; 42</code> suất dùng được gây <code>22</code> lỗi <code>PG 53300</code>; và (5) <code>/api/checkins/hot-room</code> tắc ở <code>p95 = 304,8 ms</code> với bằng chứng sống <code>Lock/transactionid</code> trong <code>pg_stat_activity</code>.</li>
  <li><strong>Phơi bày bẫy <code>max_exec_time</code>, bẫy quên reset &amp; <code>auto_explain</code> an toàn (8.2):</strong> Chỉ rõ vì sao xếp <code>pg_stat_statements</code> theo <code>max_exec_time DESC</code> đẩy tuyến hiếm <code>/api/reports/rare-audit</code> (<code>142,7 ms</code>, chỉ <code>2</code> lượt = <code>1,1%</code> thời gian DB) lên trên <code>/api/bookings/search</code> (<code>17,6%</code>) và <code>/api/bookings/history</code> (<code>26,0%</code>). Chụp kế hoạch <code>auto_explain</code> bằng cấu hình an toàn (<code>min_duration=25ms</code>, <code>buffers=on</code>, <code>timing=off</code> — tuyệt đối không đặt <code>0ms + timing=on</code>), rồi chứng minh quên <code>pg_stat_statements_reset()</code> để lại số giả cũ (<code>4.090,4 ms</code>) trong khi <strong>Snapshot-Delta (<code>T2 &minus; T1</code>)</strong> khôi phục đúng trung bình <code>0,01 ms/lượt</code> mà không cần xoá thống kê của CSDL dùng chung.</li>
  <li><strong>Thực thi bậc thang Luật vàng cô lập <code>v0 &rarr; v5</code> (8.1, 8.3, 8.4, 8.5):</strong> Bật đúng một bản sửa mỗi chặng trên <code>LabFlow v8.0</code> (reset sạch <code>pg_stat_statements</code> giữa mỗi chặng): <code>v1</code> chỉ mục ghép <code>(room_id, status, created_at DESC, id DESC)</code> &rarr; <code>v2</code> 1 câu <code>JOIN</code> + chọn cột gọn &rarr; <code>v3</code> chỉ mục Keyset <code>(created_at DESC, id DESC)</code> + so sánh cặp cột &rarr; <code>v4</code> chỉnh <code>poolMax=8</code> + <code>pool_timeout</code> + <code>statement_timeout</code> &rarr; <code>v5</code> rút việc phụ ra khỏi giao dịch + gom ghi Redis <code>INCR</code> &amp; Lua xả nguyên tử. Giải thích vì sao tổng RPS vẫn bị ghìm quanh <code>~350</code> suốt <code>v1–v4</code> cho tới khi <strong>Nút thắt chủ</strong> (khoá dòng nóng) được tháo ở <code>v5</code>, và kiểm chứng đối soát dữ liệu điểm danh khớp <code>100%</code>.</li>
  <li><strong>Kiểm chứng phép nhân pool nhiều instance &amp; quét cỡ pool bằng số đo (8.4):</strong> Trên PostgreSQL có <code>max_connections=45</code> và <code>superuser_reserved_connections=3</code> (<code>usable = 42</code> cho vai trò thường <code>labflow_app</code>), chứng minh <code>4 &times; 15 + 4 = 64</code> làm instance 4 chết đói với <code>0</code> kết nối và nổ <code>22</code> lỗi <code>PG 53300</code>, trong khi <code>4 &times; 8 + 4 = 36</code> đạt <code>72/72 OK</code> và <code>0</code> lỗi. Sau đó quét <code>Pool = 4, 12, 24, 40</code> dưới <code>48</code> client đồng thời trên truy vấn đã có index để chứng minh tăng pool quá điểm gãy (<code>24 &rarr; 40</code>) làm tụt RPS và xấu <code>p95</code>.</li>
  <li><strong>Khoá bộ test CI <code>node:test</code> chống N+1 &amp; vượt cổng SLO 8 tiêu chí (8.3 &amp; Mốc 8):</strong> Chạy <code>04-n1-budget.test.mjs</code> (xác nhận 4/4 test xanh: ngân sách SQL <code>&le; 2</code>, bất biến <code>O(1)</code> giữa <code>limit=5</code> và <code>limit=30</code>, payload gọn <code>&le; 15 KB</code>, và cô lập 8 request đồng thời bằng <code>AsyncLocalStorage</code>), vượt đủ tám kiểm tra SLO tổng hợp trong <code>03-chapter8-pool-guard-gate-solution.mjs</code>, xuất <code>m8-perf-report.json</code>, viết <code>docs/m8-db-perf-report.md</code> + cập nhật <code>perf-log.md</code> và gắn thẻ <code>milestone-8</code>.</li>
</ol>

<div class="callout danger"><p><strong>Nhắc nhở an toàn &amp; pháp lý (bắt buộc):</strong> Mọi script trong bài lab này chỉ chạy với cụm PostgreSQL 14 và Redis 8 tạm cục bộ trên <code>127.0.0.1</code> (cổng <code>19731–19740</code>, nằm gọn trong dải cổng riêng của khoá), luôn đặt hẹn giờ tự thoát an toàn và tự tắt/xoá thư mục dữ liệu tạm trong <code>finally</code>. Tuyệt đối không chạy <code>pg_stat_statements_reset()</code>, không bật <code>auto_explain.log_min_duration=0</code> hay bắn tải vào cơ sở dữ liệu production hoặc máy chủ của người khác (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Bài 0.2</a>).</p></div>

<h3>3. Mã khởi đầu (chạy thật — PostgreSQL 14 qua <code>cong-cu/pg-tam.mjs</code>)</h3>
<p>Để chạy lại các script này trên máy mình, bạn cần sẵn <code>cong-cu/pg-tam.mjs</code> và <code>cong-cu/redis-tam.mjs</code> đã dựng ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Bài 0.3</a>. Tệp khởi đầu <code>chay/perf-8-6-lab/01-chapter8-triage-starter.mjs</code> tự bật cụm PostgreSQL 14 tạm ở cổng <code>19731</code> (<code>max_connections=45</code>, <code>superuser_reserved_connections=3</code>, <code>shared_preload_libraries=pg_stat_statements</code>), bơm <code>120.000</code> phiếu đặt phòng LabFlow, dựng HTTP API <code>v0</code> đầy đủ 5 lỗi ở cổng <code>19732</code>, chạy 16 worker mô hình đóng và in ra đủ năm dấu vân tay nút thắt:</p>

<pre><code class="language-javascript">// chay/perf-8-6-lab/01-chapter8-triage-starter.mjs (trích đoạn lõi — tệp đầy đủ ở chay/perf-8-6-lab/)
// Cần cong-cu/pg-tam.mjs dựng ở Bài 0.3 (perf-0-3-cai-lab)
pg = await batPgTam(PG_PORT, {
  conf: [
    'shared_preload_libraries=pg_stat_statements',
    'pg_stat_statements.track=all',
    'max_connections=45',
    'superuser_reserved_connections=3',
    'log_lock_waits=on',
    'deadlock_timeout=50ms',
  ],
});
seedLabFlowV8(pg); // 120.000 lab_bookings + 800 lab_rooms + dòng đếm nóng room_id=1

srv = await startLabFlowV8Server({
  pgPort: PG_PORT, httpPort: HTTP_PORT, poolMax: 16,
  fixN1: false, fixKeyset: false, fixHotWrite: false, hotWriteTxWorkMs: 12,
});

pg.psql('SELECT pg_stat_statements_reset();');
const res = await runMixedHttpLoad({
  httpPort: HTTP_PORT, concurrency: 16, durationMs: 2200, includeRareAudit: true,
});
// Sau đó đối chiếu: pg_stat_statements (max_exec_time vs total_exec_time),
// EXPLAIN (ANALYZE, BUFFERS), tràn pool 4x15 (PG 53300), và ảnh chụp sống pg_blocking_pids()</code></pre>

<p>Chạy script khởi đầu trên máy bạn:</p>
<pre><code class="language-bash">node chay/perf-8-6-lab/01-chapter8-triage-starter.mjs</code></pre>

<p>Output thật đo trên máy soạn (macOS arm64, Node <code>v26.8.1</code>, PostgreSQL <code>14.19</code>, một lần chạy — máy bạn sẽ khác):</p>
<div class="out">=== Lab 8.6 Starter — LabFlow v8.0 Database Audit Under Load (127.0.0.1:19732, PG 14.19) ===
Env: darwin arm64 | Node v26.8.1 | Mode: v0 (ALL 5 DB DEFECTS ACTIVE, 16 closed-model workers)
Teammate Guess : "PostgreSQL CPU is high — raise max_connections=500, pool=80/instance, and buy 2x RAM!"
Overall v0     : RPS=310.8 | ok=715 err=0 | ALL p50=17.4ms p95=160.3ms p99=304.8ms
--- 5 Real Chapter 8 Bottleneck Signatures ---
  [Defect 1 - 8.1/8.2] /api/bookings/search    : p95=28.8ms (n=324) | EXPLAIN Seq Scan 10.830ms | Buffers: shared hit=11000
  [Defect 2 - 8.3    ] /api/bookings/recent    : p95=35.2ms (n=144) | SQL/req=31 (N+1!) | payload=30.7 KB/req (SELECT *!)
  [Defect 3 - 8.5    ] /api/bookings/history   : p95=111.6ms (n=105) | OFFSET 95000 scans &amp; discards 95k rows every request
  [Defect 4 - 8.4    ] Pool math 4x15 &gt; 42 cap : opened=26/48 | PG 53300 errors=22 (too many clients already!)
  [Defect 5 - 8.5    ] /api/checkins/hot-room  : p95=304.8ms (n=140) | row lock queue on room_id=1
--- pg_stat_statements TRAP: Ranked by max_exec_time DESC (misleads to rare report!) ---
  695.3ms | calls=140 | share=55.2% | /* route=hot-direct */ UPDATE lab_room_counters SET checkin_coun
  142.7ms | calls=2 | share=1.1% | /* route=rare-audit */ SELECT student_code, status, count(*)::in
  122.7ms | calls=105 | share=26.0% | /* route=history-offset */ SELECT id, room_id, student_code, sta
--- pg_stat_statements TRUTH: Ranked by total_exec_time DESC (real load killers!) ---
  14515.5ms (55.2%) | calls=140 | blks/call=24 | /* route=hot-direct */ UPDATE lab_room_counters SET checki
  6845.8ms (26.0%) | calls=105 | blks/call=10910 | /* route=history-offset */ SELECT id, room_id, student_cod
  4634.3ms (17.6%) | calls=324 | blks/call=10991 | /* route=search */ SELECT id, student_code, slot_label, cr
  284.1ms (1.1%) | calls=2 | blks/call=10989 | /* route=rare-audit */ SELECT student_code, status, count(
--- Live pg_stat_activity + pg_blocking_pids() Snapshot on Hot Row room_id=1 ---
  checkin-blocker | state=idle in transaction | wait=Client/ClientRead | blocked_by={}
  checkin-waiter | state=active | wait=Lock/transactionid | blocked_by={53714}</div>

<p><strong>Đọc kỹ hiện trường:</strong> Hãy nhìn cách từng công cụ của Chương 8 phơi bày một góc khác nhau của cùng một vụ tắc nghẽn. Thứ nhất, <code>/api/bookings/search</code> nhìn qua có vẻ &ldquo;hiền&rdquo; khi chỉ tốn <code>10,830 ms</code> một lượt — nhưng <code>EXPLAIN (ANALYZE, BUFFERS)</code> vạch trần mỗi lần gọi nó đọc tới <strong><code>11.000</code> trang 8 KB</strong> (~86 MB lưu lượng bộ đệm)! Thứ hai, xếp <code>pg_stat_statements</code> theo <code>max_exec_time DESC</code> đẩy <code>/api/reports/rare-audit</code> (<code>142,7 ms</code>, chỉ <code>2</code> lượt = <code>1,1%</code> thời gian DB) lên trên cả <code>history-offset</code> (<code>26,0%</code>) lẫn <code>search</code> (<code>17,6%</code>), trong khi xếp theo <code>total_exec_time DESC</code> tóm ngay ba thủ phạm ăn tới <strong><code>98,8%</code></strong> tổng thời gian CSDL (<code>hot-direct 55,2%</code>, <code>history-offset 26,0%</code>, <code>search 17,6%</code>). Thứ ba, <code>/api/bookings/recent</code> bắn <strong><code>31</code> câu SQL mỗi request</strong> (<code>1 + 30</code> N+1) và gửi đi <code>30,7 KB</code> vì <code>SELECT *</code> kéo luôn <code>audit_blob</code>. Thứ tư, <code>4</code> instance mở <code>15</code> kết nối (cộng <code>4</code> job nền) vượt quá <code>42</code> suất dùng được và nổ <code>22</code> lỗi <code>PG 53300</code>. Cuối cùng, <code>pg_stat_activity + pg_blocking_pids()</code> bắt quả tang <code>checkin-blocker</code> đứng <code>idle in transaction</code> làm <code>checkin-waiter</code> treo cứng ở <code>Lock/transactionid</code>.</p>

<h3>4. Gợi ý theo 3 bậc (mở từng bậc một)</h3>
<p>Hãy tự lên thứ tự sửa và câu lệnh SQL trước. Chỉ đọc Bậc 1 để định hướng, Bậc 2 để dựng khung script, và Bậc 3 khi cần chốt chi tiết kỹ thuật.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Bậc 1 · Hướng nghĩ</span><span class="lz-v">Đừng bao giờ chỉnh <code>max_connections</code> hay cỡ pool trước khi xử lý các câu truy vấn top <code>total_exec_time</code> và lượng trang đọc. Đi theo đúng thứ tự: (1) xem <code>EXPLAIN (ANALYZE, BUFFERS)</code> rồi thêm chỉ mục ghép <code>(room_id, status, created_at DESC, id DESC)</code> cho <code>search</code> (cột lọc bằng <code>=</code> đứng trước, cột sắp xếp đứng sau); (2) bỏ vòng lặp <code>for</code> trong <code>recent</code> bằng 1 câu <code>JOIN</code> và chỉ chọn cột cần (bỏ <code>audit_blob</code>); (3) thay <code>OFFSET 95000</code> bằng so sánh cặp cột <code>WHERE (created_at, id) &lt; ($1, $2)</code> dựa trên chỉ mục <code>(created_at DESC, id DESC)</code>; (4) tính cỡ pool mỗi instance theo <code>usable = max_connections &minus; superuser_reserved_connections</code> rồi quét cỡ pool dưới tải; (5) rút việc phụ ra khỏi <code>BEGIN..COMMIT</code> và gom lượt tăng dòng nóng trên Redis bằng Lua xả nguyên tử.</span></div>
  <div class="lz-layer"><span class="lz-k">Bậc 2 · Cấu trúc</span><span class="lz-v">Tách kiểm chứng thành hai script lời giải cộng một tệp test độc lập dùng chung <code>labflow-v8-schema.mjs</code> và <code>pg-wire.mjs</code>: (A) <code>02-chapter8-golden-ladder-solution.mjs</code> (cổng <code>19733–19735</code>) chụp <code>auto_explain</code> an toàn, đối chiếu quên reset vs Snapshot-Delta (<code>T2 &minus; T1</code>), rồi chạy sạch <code>v0 &rarr; v1 &rarr; v2 &rarr; v3 &rarr; v4 &rarr; v5</code> có <code>pg_stat_statements_reset()</code> giữa mỗi bước; (B) <code>03-chapter8-pool-guard-gate-solution.mjs</code> (cổng <code>19736–19738</code>) chứng minh <code>4&times;15+4 &gt; 42</code> vs <code>4&times;8+4 &le; 42</code>, quét <code>Pool = 4/12/24/40</code>, gọi <code>04-n1-budget.test.mjs</code> bằng <code>execFile</code> bất đồng bộ, chạy cổng SLO 8 tiêu chí và lưu <code>m8-perf-report.json</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Bậc 3 · Gần lời giải</span><span class="lz-v">Bốn chi tiết kỹ thuật giúp phép đo trung thực và không tự deadlock: (1) trong <code>pg-wire.mjs</code>, phải chụp <code>const ctx = reqSqlStore.getStore()</code> ngay đầu hàm <code>conn.query()</code> (trước khi tạo Promise), không đọc trong <code>sock.on('data')</code>, nếu không tái sử dụng socket sẽ làm mất ngữ cảnh <code>AsyncLocalStorage</code>; (2) trong <code>03</code>, chạy <code>node --test 04-n1-budget.test.mjs</code> bằng <code>execFile</code> bất đồng bộ chứ tuyệt đối không dùng <code>execFileSync</code>, vì lệnh đồng bộ sẽ chặn chính Event Loop đang phục vụ HTTP cổng <code>19737</code>; (3) khi gom ghi Redis, giữ tham chiếu <code>flushPromise</code> đang chạy để lần xả chốt cuối cùng đợi lượt xả định kỳ hoàn tất trước khi vét nốt phần dư (tránh thiếu số khi đối soát); (4) luôn dùng Lua nguyên tử <code>GET</code> + <code>SET 0</code> (không tách hai lệnh <code>GET</code> rồi <code>SET</code>) để không mất lượt <code>INCR</code> xen vào giữa.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Thấy tổng RPS đứng im (~340–373 RPS) suốt từ <code>v1 &rarr; v3</code> rồi tưởng sửa index, N+1 và Keyset không có tác dụng!</strong> Hãy nhìn Chặng C của Phần 1 bên dưới: sau khi <code>v1</code> hạ <code>search_p95</code> từ <code>29,2 &rarr; 1,5 ms</code>, <code>v2</code> hạ <code>recent_p95</code> từ <code>10,5 &rarr; 1,3 ms</code> (<code>31 &rarr; 1 SQL</code>), và <code>v3</code> hạ <code>history_p95</code> từ <code>66,3 &rarr; 1,0 ms</code> (<code>blks/req 6.628 &rarr; 29</code>), tổng RPS gần như không nhúc nhích (<code>340,8 &rarr; 342,1</code>), còn <code>hot_p95</code> thậm chí <em>vọt lên</em> <code>394,9 &rarr; 596,9 ms</code>! Vì sao? Vì trong tải hỗn hợp mô hình đóng, các tuyến đọc càng nhanh thì 16 worker càng quay vòng nhanh hơn về <code>POST /api/checkins/hot-room</code> và dồn sâu hơn vào duy nhất một khoá dòng trên <code>room_id=1</code> (<strong>Nút thắt chủ</strong> — Dominant Bottleneck). Chỉ tới khi <code>v5</code> tháo nút thắt chủ đó, cả bốn bản sửa đọc mới đồng loạt phát huy sức mạnh, đẩy RPS nhảy vọt từ <code>340,8 &rarr; 14.821,4</code> (<strong><code>43,5&times;</code></strong>)! Luôn đọc độ trễ từng endpoint và <code>blks/req</code> song song với tổng RPS.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Bật <code>auto_explain.log_min_duration = 0</code> kèm <code>log_timing = on</code>, quên reset <code>pg_stat_statements</code>, hoặc thu nhỏ pool khi chưa gỡ khoá giữ lâu!</strong> Ba cái bẫy vận hành tinh vi xuất hiện ngay trong Chương 8: (1) Đặt <code>auto_explain</code> ở <code>0 ms</code> kèm <code>log_timing = on</code> có thể đánh sập thông lượng hơn 90% và làm đầy đĩa (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-2-tim-cham">Bài 8.2</a>) — trên production luôn đặt ngưỡng hợp lý (vd <code>25–100 ms</code>), <code>log_timing = off</code> và <code>sample_rate &lt; 1</code>. (2) Quên gọi <code>pg_stat_statements_reset()</code> sau Fix 1 khiến <code>search</code> vẫn hiện con số cũ <code>total = 4.090,4 ms</code> dù <code>search_p95</code> thật đã rơi xuống <code>0,6 ms</code> — hãy reset trên staging riêng hoặc dùng <strong>Snapshot-Delta (<code>T2 &minus; T1</code>)</strong> trên CSDL dùng chung. (3) Nhìn <code>v4</code> bên dưới: giảm <code>poolMax</code> từ <code>24 &rarr; 8</code> khi <code>hot-room</code> vẫn ôm khoá <code>12 ms</code> khiến tuyến vô tội <code>search_p95</code> nhảy vọt từ <code>2,2 &rarr; 56,3 ms</code> vì các giao dịch chờ khoá chiếm sạch 8 khe kết nối — minh chứng sống rằng khoá lâu sẽ bỏ đói cả pool dùng chung (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-4-pool">Bài 8.4</a>).</p></div>

<h3>5. Bảng chấm điểm (Tổng: 10 điểm)</h3>
<p>Tự chấm trung thực đủ năm tiêu chí dưới đây trước khi gắn thẻ Mốc dự án 8:</p>
<table>
  <thead>
    <tr><th>Tiêu chí</th><th>Đạt điểm tối đa khi</th><th>Điểm</th></tr>
  </thead>
  <tbody>
    <tr><td>1. Kiểm toán khởi đầu &amp; <code>max_exec_time</code> vs <code>total_exec_time</code> (8.1 &amp; 8.2)</td><td>Chạy <code>01-chapter8-triage-starter.mjs</code>, ghi đủ 5 dấu vân tay lỗi DB (gồm <code>11.000</code> trang đệm trên <code>search</code> và <code>Lock/transactionid</code> sống trong <code>pg_stat_activity</code>), và giải thích vì sao xếp theo <code>max_exec_time</code> đánh lạc hướng sang <code>rare-audit</code> (<code>1,1%</code>) thay vì nhóm <code>98,8%</code> thật.</td><td>2,0</td></tr>
    <tr><td>2. <code>auto_explain</code> an toàn &amp; Reset vs Snapshot-Delta (8.2)</td><td>Chụp kế hoạch <code>auto_explain</code> thật với <code>min_duration=25ms</code>, <code>buffers=on</code>, <code>timing=off</code>; chứng minh quên reset giữ nguyên số cũ <code>4.090,4 ms</code>; và tính đúng Snapshot-Delta (<code>dMean = 0,01 ms</code>) mà không cần reset.</td><td>2,0</td></tr>
    <tr><td>3. Bậc thang Luật vàng cô lập <code>v0 &rarr; v5</code> (8.1, 8.3, 8.5)</td><td>Tách đúng một thay đổi mỗi bước (<code>v1</code> composite index, <code>v2</code> 1 câu <code>JOIN</code> gọn cột, <code>v3</code> Keyset pagination, <code>v4</code> pool=8 + timeout, <code>v5</code> gom ghi Redis), giải thích hiệu ứng Nút thắt chủ ở <code>v1–v4</code> và đối soát khớp <code>100%</code> (<code>5.336 / 5.336</code> trong <code>23</code> đợt xả).</td><td>2,0</td></tr>
    <tr><td>4. Toán pool, quét cỡ pool &amp; Test CI chặn N+1 (8.3 &amp; 8.4)</td><td>Chứng minh <code>4&times;15+4 &gt; 42</code> nổ <code>22</code> lỗi <code>PG 53300</code> và bỏ đói instance 4 (<code>0</code> kết nối) vs <code>4&times;8+4 &le; 42</code> (<code>0</code> lỗi), giải thích vì sao <code>Pool=40</code> thua <code>Pool=24</code> (<code>73,6k</code> vs <code>83,3k RPS</code>), và vượt đủ <code>4/4</code> test trong <code>04-n1-budget.test.mjs</code>.</td><td>2,0</td></tr>
    <tr><td>5. Cổng SLO 8 tiêu chí &amp; đầu ra Mốc dự án 8</td><td>Vượt đủ 8 kiểm tra SLO trong <code>03-chapter8-pool-guard-gate-solution.mjs</code>, sinh <code>m8-perf-report.json</code>, viết <code>docs/m8-db-perf-report.md</code> kèm bảng ngân sách <code>max_connections</code> + cập nhật <code>perf-log.md</code> và gắn thẻ Git <code>milestone-8</code>.</td><td>2,0</td></tr>
  </tbody>
</table>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>

<h4>Phần 1 — <code>auto_explain</code> an toàn, Bẫy Reset vs Snapshot-Delta &amp; Bậc thang Luật vàng <code>v0 &rarr; v5</code> (<code>02-chapter8-golden-ladder-solution.mjs</code>)</h4>
<p>Phần 1 bật PostgreSQL 14 ở cổng <code>19733</code> (cấu hình <code>shared_preload_libraries=pg_stat_statements,auto_explain</code>, <code>auto_explain.log_min_duration=25ms</code>, <code>auto_explain.log_buffers=on</code>, <code>auto_explain.log_timing=off</code>) cùng Redis 8 ở cổng <code>19735</code> qua <code>cong-cu/pg-tam.mjs</code> và <code>cong-cu/redis-tam.mjs</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Bài 0.3</a>), rồi tách lẻ từng bản sửa của Chương 8 từ <code>v0</code> tới <code>v5</code>:</p>

<pre><code class="language-javascript">// chay/perf-8-6-lab/02-chapter8-golden-ladder-solution.mjs (trích đoạn lõi — tệp đầy đủ ở chay/perf-8-6-lab/)
// Sửa 1 (8.1/8.2): Chỉ mục ghép — cột lọc bằng (room_id, status) trước, cột sắp xếp (created_at DESC, id DESC) sau
applyFix1SearchIndex(pg);

// Chứng minh Bẫy quên reset vs Snapshot-Delta (T2 - T1) trước khi chạy v1 sạch
const v1NoReset = await runStage({ pg, label: 'v1a +SearchIndex (NO reset)', resetStats: false, ... });
const deltaMeanMs = (statSearchNoReset.totalMs - statSearchBefore.totalMs) / (statSearchNoReset.calls - statSearchBefore.calls);

// Bậc thang cô lập tuyệt đối: v1 (+Index) -&gt; v2 (+Sửa N+1) -&gt; v3 (+Keyset) -&gt; v4 (+Pool=8) -&gt; v5 (+Gom ghi Redis)
// Mỗi chặng reset sạch pg_stat_statements và chạy cùng một tải hỗn hợp 16 worker</code></pre>

<p>Chạy Phần 1 trên máy bạn:</p>
<pre><code class="language-bash">node chay/perf-8-6-lab/02-chapter8-golden-ladder-solution.mjs</code></pre>

<p>Output thật đo trên máy soạn (macOS arm64, Node <code>v26.8.1</code>, PostgreSQL <code>14.19</code>, Redis <code>8.2.2</code>, một lần chạy — máy bạn sẽ khác):</p>
<div class="out">=== Lab 8.6 Solution Part 1 — auto_explain, Reset Trap &amp; Golden Rule Ladder v0-&gt;v5 (PG 14.19 + Redis) ===
Env: darwin arm64 | Node v26.8.1 | 16 closed-model workers x 1.8s/stage (1 run)

--- Stage A: auto_explain Safe Capture (min_duration=25ms, buffers=on, timing=off) ---
  duration: 26.200 ms  plan:
  Query Text: /* route=search */ SELECT id, student_code, slot_label, created_at
  FROM lab_bookings
  WHERE room_id = 92 AND status = 'CONFIRMED'
  ORDER BY created_at DESC, id DESC
  LIMIT 15
  Limit  (cost=12660.03..12660.50 rows=4 width=32) (actual rows=0 loops=1)
  After Fix 1 EXPLAIN (ANALYZE, BUFFERS): 0.028ms | Buffers: shared hit=3

--- Stage B: Reset Trap vs Snapshot-Delta (T2 - T1) on /api/bookings/search ---
  Before index (T1)      : calls=300 | total=4086.3ms | blks/call=10993.7
  Forgot reset (raw T2)  : calls=633 | total=4090.4ms (STALE!) | search_p95=0.6ms
  Snapshot-Delta (T2-T1) : dCalls=333 | dTotal=4.1ms | dMean=0.01ms (accurate without reset!)
  Clean reset (v1)       : calls=333 | total=3.0ms | blks/call=3.4

--- Stage C: Strictly Isolated Golden Rule Staircase (v0 -&gt; v5) ---
v0 Baseline (all 5 bugs)      | RPS=  340.8 | ALL_p95= 171.1ms | srch= 29.2ms | rec= 47.1ms (31SQL,30.7KB) | hist=117.0ms | hot=394.9ms | blks/req=6628
v1 +SearchIndex (8.1/8.2)     | RPS=  373.0 | ALL_p95= 207.3ms | srch=  1.5ms | rec= 10.5ms (31SQL,30.7KB) | hist= 88.4ms | hot=382.1ms | blks/req=1639
v2 +Fix N+1 &amp; LeanCols (8.3)  | RPS=  365.5 | ALL_p95= 236.7ms | srch=  0.8ms | rec=  1.3ms ( 1SQL, 5.0KB) | hist= 66.3ms | hot=414.2ms | blks/req=1663
v3 +Keyset Pagination (8.5)   | RPS=  342.1 | ALL_p95= 296.8ms | srch=  2.2ms | rec=  2.0ms ( 1SQL, 5.0KB) | hist=  1.0ms | hot=596.9ms | blks/req=  29
v4 +Pool=8 &amp; Timeouts (8.4)   | RPS=  356.5 | ALL_p95= 152.2ms | srch= 56.3ms | rec=  4.7ms ( 1SQL, 5.0KB) | hist=  5.5ms | hot=318.8ms | blks/req=  26
v5 +Redis Write-Behind (8.5)  | RPS=14821.4 | ALL_p95=   1.5ms | srch=  1.4ms | rec=  1.7ms ( 1SQL, 5.0KB) | hist=  1.6ms | hot=  1.4ms | blks/req=  22

--- Stage D: Hot-Row Data Integrity Check (v5 Redis Write-Behind) ---
  HTTP 200 check-ins=5336 | PG lab_room_counters(room_id=1)=5336 | match=EXACT_100% | PG UPDATE batches=23
  Overall Gain v0 -&gt; v5 : RPS 340.8 -&gt; 14821.4 (43.5x) | ALL_p95 171.1 -&gt; 1.5ms (114.8x faster) | blks/req 6628 -&gt; 21.8</div>

<p><strong>Phần 1 chứng minh điều gì qua từng dòng số liệu:</strong></p>
<ul>
  <li><strong>Chặng A (8.1 &amp; 8.2):</strong> Cấu hình <code>auto_explain</code> an toàn (<code>min_duration=25ms</code>, <code>buffers=on</code>, <code>timing=off</code>) bắt trúng kế hoạch thật của <code>/* route=search */</code> ngay dưới tải (<code>26,200 ms</code>, chi phí ước lượng <code>12660</code>). Sau khi thêm chỉ mục ghép <code>(room_id, status, created_at DESC, id DESC)</code>, <code>EXPLAIN (ANALYZE, BUFFERS)</code> sập từ <code>10,830 ms / 11.000 trang</code> xuống chỉ còn <strong><code>0,028 ms / 3 trang</code></strong> (<strong>ít hơn <code>3.667&times;</code> số trang 8 KB</strong>!).</li>
  <li><strong>Chặng B (8.2):</strong> Quên gọi <code>pg_stat_statements_reset()</code> sau Fix 1 làm <code>total</code> vẫn đứng ở <code>4.090,4 ms</code> trông gần y hệt mức cũ <code>4.086,3 ms</code>, dù <code>search_p95</code> ngoài thực tế đã tụt còn <code>0,6 ms</code>! Áp dụng <strong>Snapshot-Delta (<code>T2 &minus; T1</code>)</strong> rút ra ngay <code>dCalls = 333</code>, <code>dTotal = 4,1 ms</code>, <code>dMean = 0,01 ms</code> mà không phải xoá thống kê dùng chung — khớp sát bản reset sạch <code>v1</code> (<code>3,0 ms</code>, <code>3,4 blks/call</code>).</li>
  <li><strong>Chặng C (Bậc thang Luật vàng):</strong> Mỗi bản sửa đều có bằng chứng rõ ràng: <code>v1</code> hạ <code>search_p95</code> <code>19,5&times;</code> (<code>29,2 &rarr; 1,5 ms</code>) và <code>blks/req</code> <code>4,0&times;</code> (<code>6.628 &rarr; 1.639</code>); <code>v2</code> hạ <code>recent_p95</code> <code>8,1&times;</code> (<code>10,5 &rarr; 1,3 ms</code>), số câu SQL <code>31 &rarr; 1</code> và payload <code>6,1&times;</code> (<code>30,7 &rarr; 5,0 KB</code>); <code>v3</code> hạ <code>history_p95</code> <code>66,3&times;</code> (<code>66,3 &rarr; 1,0 ms</code>) và cắt tiếp <code>blks/req</code> <code>57&times;</code> (<code>1.663 &rarr; 29</code>); <code>v4</code> siết pool về <code>8</code> + timeout (phơi bày cảnh khoá dòng nóng bỏ đói khe pool của tuyến đọc); và <code>v5</code> tháo Nút thắt chủ cuối cùng, đẩy tổng RPS tăng <strong><code>43,5&times;</code></strong> (<code>340,8 &rarr; 14.821,4</code>) và giảm <code>p95</code> chung <strong><code>114,8&times;</code></strong> (<code>171,1 &rarr; 1,5 ms</code>) trong khi đối soát khớp <strong><code>5.336 / 5.336</code> (<code>100%</code>)</strong> lượt điểm danh chỉ qua <strong><code>23</code></strong> lệnh <code>UPDATE</code> PostgreSQL (<strong>ít ghi hơn <code>232&times;</code></strong>).</li>
</ul>

<h4>Phần 2 — Phép nhân Pool nhiều instance, Quét cỡ Pool, Bộ test CI chặn N+1 &amp; Cổng SLO 8 tiêu chí (<code>03-chapter8-pool-guard-gate-solution.mjs</code>)</h4>
<p>Phần 2 bật PostgreSQL 14 ở cổng <code>19736</code> (<code>max_connections=45</code>, <code>superuser_reserved_connections=3</code> &rArr; <code>usable = 42</code>) cùng Redis 8 ở cổng <code>19738</code>, chạy kiểm thử tràn pool, quét cỡ pool <code>4 &rarr; 12 &rarr; 24 &rarr; 40</code>, gọi <code>04-n1-budget.test.mjs</code> bằng <code>node --test</code> và chạy cổng SLO 8 tiêu chí chốt Mốc dự án 8:</p>

<pre><code class="language-javascript">// chay/perf-8-6-lab/03-chapter8-pool-guard-gate-solution.mjs (trích đoạn lõi — tệp đầy đủ ở chay/perf-8-6-lab/)
// Chặng 1A (8.4): Phép nhân pool nhiều instance trên max_connections=45 (usable=42 cho role labflow_app)
const badMath  = await testMultiInstancePoolMath(PG_PORT, 4, 15, 4); // 4x15 + 4 = 64 &gt; 42 -&gt; nổ PG 53300!
const goodMath = await testMultiInstancePoolMath(PG_PORT, 4, 8, 4);  // 4x8  + 4 = 36 &lt;= 42 -&gt; 0 lỗi

// Chặng 1B (8.4): Quét cỡ Pool = 4, 12, 24, 40 với 48 client đồng thời trên truy vấn đã có index
for (const sz of [4, 12, 24, 40]) await sweepPoolSize(PG_PORT, sz, 48, 1200);

// Chặng 2 (8.3): Chạy bộ test CI node:test bất đồng bộ (tuyệt đối không dùng execFileSync!)
const { stdout: testOut } = await execFileAsync(process.execPath, ['--test', path.join(DIR, '04-n1-budget.test.mjs')], {
  env: { ...process.env, LABFLOW_TEST_URL: &#96;http://127.0.0.1:&#36;{HTTP_PORT}&#96; }, encoding: 'utf8',
});

// Chặng 3: Cổng SLO 8 tiêu chí tổng hợp trên v5 -&gt; xuất chay/perf-8-6-lab/m8-perf-report.json</code></pre>

<p>Chạy Phần 2 trên máy bạn:</p>
<pre><code class="language-bash">node chay/perf-8-6-lab/03-chapter8-pool-guard-gate-solution.mjs</code></pre>

<p>Output thật đo trên máy soạn (macOS arm64, Node <code>v26.8.1</code>, PostgreSQL <code>14.19</code>, Redis <code>8.2.2</code>, một lần chạy — máy bạn sẽ khác):</p>
<div class="out">=== Lab 8.6 Solution Part 2 — Pool Math, N+1 CI Guard &amp; Milestone 8 SLO Gate (PG 14.19 + Redis) ===
Env: darwin arm64 | Node v26.8.1 | PG max_connections=45 (superuser_reserved=3 =&gt; usable=42)

--- Stage 1A: Multi-Instance Pool Math vs max_connections=45 (usable=42) ---
  BAD  (4x15 + 4 jobs = 64 &gt; 42) : ok=47/72 | PG_53300=22 | timeout=3 | opened/inst=[15,15,8,0]
  GOOD (4x8  + 4 jobs = 36 &lt;=42) : ok=72/72 | PG_53300=0 | timeout=0 | opened/inst=[8,8,8,8]

--- Stage 1B: Pool Size Sweep (48 concurrent clients, indexed search query) ---
  Pool= 4 | RPS=39665.4 | p50=  1.2ms | p95=  1.4ms | avgPoolWait=  1.1ms | err=0
  Pool=12 | RPS=77442.4 | p50=  0.6ms | p95=  0.8ms | avgPoolWait=  0.5ms | err=0
  Pool=24 | RPS=83338.4 | p50=  0.5ms | p95=  0.8ms | avgPoolWait=  0.3ms | err=0
  Pool=40 | RPS=73627.4 | p50=  0.6ms | p95=  1.1ms | avgPoolWait=  0.1ms | err=0

--- Stage 2: Automated node:test N+1 &amp; Payload CI Guard (04-n1-budget.test.mjs) ---
  ✔ 1. /api/bookings/recent stays within SQL budget (&lt;= 2 queries) (15.127ms)
  ✔ 2. Query count is O(1) invariant between limit=5 and limit=30 (5.188125ms)
  ✔ 3. Payload size stays lean (&lt;= 15 KB for 30 rows, no audit_blob) (2.980584ms)
  ✔ 4. AsyncLocalStorage isolates SQL counts across 8 concurrent requests (6.422792ms)
  ℹ tests 4
  ℹ pass 4
  ℹ fail 0

--- Stage 3: Final Combined SLO Gate on LabFlow v8.0 (v5 ALL FIXES ACTIVE, 2.5s mixed load) ---
v5 Final (16 workers) : RPS=14707.7 | ALL_p95=1.5ms | search=1.5ms | recent=1.7ms (1SQL,5.0KB) | history=1.6ms | hot=1.4ms | blks/req=21.8 | err=0
SLO Gate Checks       : search_p95 &lt; 15ms=PASS | recent_p95 &lt; 15ms=PASS | history_p95 &lt; 15ms=PASS | hotWrite_p95 &lt; 15ms=PASS | recent_SQL &lt;= 2=PASS | blks_per_req &lt; 25=PASS | pool_math_53300 == 0=PASS | hot_counter_100%_match=PASS
Final Verdict         : PASS — READY FOR MILESTONE 8 TAG
Saved report          : chay/perf-8-6-lab/m8-perf-report.json</div>

<p><strong>Phần 2 chứng minh điều gì qua từng dòng số liệu:</strong></p>
<ul>
  <li><strong>Chặng 1A (8.4 — Tràn kết nối nhiều instance):</strong> Ở cấu hình <code>BAD (4 &times; 15 + 4 = 64 &gt; 42)</code>, instance 1 và 2 giật trọn mỗi đứa <code>15</code> suất, instance 3 lấy <code>8</code> suất, còn <strong>instance 4 chết đói với <code>0</code> kết nối</strong> (<code>opened/inst=[15,15,8,0]</code>, <code>22</code> lỗi <code>PG 53300</code> + <code>3</code> lỗi timeout). Chỉnh về <code>GOOD (4 &times; 8 + 4 = 36 &le; 42)</code> chia đều <code>[8,8,8,8]</code>, đạt <code>72/72 OK</code> và <code>0</code> lỗi.</li>
  <li><strong>Chặng 1B (8.4 — Pool quá lớn lại chậm hơn):</strong> Dù truy vấn đã có chỉ mục, tăng pool từ <code>24 &rarr; 40</code> làm <code>avgPoolWait</code> giảm còn <code>0,1 ms</code> nhưng <strong>thông lượng tụt <code>11,7%</code></strong> (<code>83.338,4 &rarr; 73.627,4 RPS</code>) và <strong><code>p95</code> xấu đi <code>37,5%</code></strong> (<code>0,8 &rarr; 1,1 ms</code>) do 40 tiến trình PostgreSQL tranh nhau 10 nhân CPU và khoá bộ đệm chung.</li>
  <li><strong>Chặng 2 &amp; Chặng 3 (8.3 &amp; Cổng SLO Mốc 8):</strong> Toàn bộ <code>4/4</code> test trong <code>04-n1-budget.test.mjs</code> xanh sạch (chứng minh số SQL bất biến <code>O(1)</code>, payload gọn và đếm đồng thời an toàn), và <code>v5</code> vượt đủ <strong>8/8 kiểm tra SLO</strong> (<code>RPS = 14.707,7</code>, <code>ALL_p95 = 1,5 ms</code>, <code>blks/req = 21,8</code>, <code>err = 0</code>, đối soát khớp <code>7.356/7.356</code> lượt điểm danh <code>100%</code>), lưu báo cáo <code>chay/perf-8-6-lab/m8-perf-report.json</code>.</li>
</ul>

<h4>Áp cùng bản sửa vào Prisma (Node.js) và Spring Boot (HikariCP) ngoài thực tế</h4>
<p><em>(Hai đoạn mã/cấu hình dưới đây không chạy trực tiếp trong bài — cần gói <code>@prisma/client</code> hoặc dự án Spring Boot + HikariCP; toàn bộ hành vi SQL, cỡ pool và timeout tương đương đã chạy đo thật trên PostgreSQL 14 ở Phần 1 và Phần 2 phía trên.)</em></p>

<pre><code class="language-typescript">// Prisma (Node.js / Express) — Sửa 2 (select gọn, không N+1) + Sửa 4 (pool trong DATABASE_URL; timeout đặt ở role PG hoặc @prisma/adapter-pg)
// DATABASE_URL="postgresql://labflow_app:***@pg:5432/labflow?connection_limit=7&amp;pool_timeout=5"
// Lưu ý: Prisma Client (quaint) KHÔNG hỗ trợ tham số ?statement_timeout=3000 trong DATABASE_URL (sẽ bị bỏ qua).
// Đặt timeout ở cấp role PostgreSQL (khuyến nghị):
//   ALTER ROLE labflow_app SET statement_timeout = '3s';
//   ALTER ROLE labflow_app SET idle_in_transaction_session_timeout = '5s';
//   ALTER ROLE labflow_app SET lock_timeout = '1s';
// Hoặc truyền options: '-c statement_timeout=3000 -c idle_in_transaction_session_timeout=5000' qua @prisma/adapter-pg + pg.Pool.
const recent = await prisma.labBooking.findMany({
  take: limit,
  orderBy: { id: 'desc' },
  select: {
    id: true, studentCode: true, status: true, slotLabel: true, createdAt: true,
    room: { select: { code: true, building: true } }, // 2 SQL gom lô (hoặc 1 JOIN với relationLoadStrategy: 'join') — không N+1, không kéo audit_blob!
  },
});</code></pre>

<pre><code class="language-yaml"># Spring Boot 3 / HikariCP — Sửa 4 (pool nhỏ đo được + fail-fast timeout + hàng rào CSDL)
spring:
  datasource:
    hikari:
      maximum-pool-size: 7          # 4 bản sao x 1 (chưa chồng deploy) x 7 + 4 việc nền = 32 &lt;= 35 (0,85 x 42 usable); dùng PgBouncer nếu bật rolling deploy 2x
      connection-timeout: 3000      # báo 503 nhanh thay vì treo mặc định 30 giây
      leak-detection-threshold: 10000
      data-source-properties:
        options: "-c statement_timeout=3000 -c idle_in_transaction_session_timeout=5000 -c lock_timeout=1000"</code></pre>

<h3>🚀 Thử thách thêm</h3>
<ul>
  <li><strong>Thử thách 1 — Xem bộ test CI bắt sống một lỗi N+1 quay lại:</strong> Chạy <code>BREAK_N1=1 node --test chay/perf-8-6-lab/04-n1-budget.test.mjs</code>. Quan sát các test 1, 2 và 3 lập tức báo đỏ (chỉ ra <code>31 SQL</code> vượt trần <code>&le; 2</code>, số câu tăng theo <code>limit=5</code> vs <code>limit=30</code>, và payload <code>30,7 KB &gt; 15 KB</code>), y hệt chốt chặn PR trên GitHub Actions (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-3-n-cong-1">Bài 8.3</a>).</li>
  <li><strong>Thử thách 2 — So sánh gom ghi Redis với chia 16 shard trên PostgreSQL:</strong> Trong <code>02-chapter8-golden-ladder-solution.mjs</code>, truyền <code>redisClient: null</code> ở chặng <code>v5</code> để <code>labflow-v8-schema.mjs</code> chuyển sang bảng <code>lab_room_counter_shards</code> (16 shard PG, không dùng Redis) rồi so RPS, <code>hot_p95</code> và sự đánh đổi độ bền (100% bền trên WAL PostgreSQL so với cửa sổ trễ xả ngắn trên Redis; <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-5-phan-trang-khoa">Bài 8.5</a>).</li>
  <li><strong>Thử thách 3 — Mô phỏng đợt chồng <code>2&times;</code> khi rolling deploy:</strong> Đổi tạm <code>testMultiInstancePoolMath(PG_PORT, 4, 8, 4)</code> thành <code>8</code> bản sao (<code>8 &times; 8 + 4 = 68 &gt; 42</code>) trong <code>03-chapter8-pool-guard-gate-solution.mjs</code> để mô phỏng khoảnh khắc container mới và cũ chạy chồng nhau lúc deploy không gián đoạn — và thấy rõ vì sao phải chừa dự phòng hoặc đặt <strong>PgBouncer</strong> chế độ <code>transaction</code> trước PostgreSQL (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-4-pool">Bài 8.4</a>).</li>
</ul>

<h3>🛠 Mốc dự án 8: Báo cáo hiệu năng CSDL, Ngân sách Pool &amp; Bộ test CI chặn N+1</h3>
<p>Giờ hãy áp trọn Chương 8 vào <strong>đề tài dự án xuyên suốt</strong> bạn đã chọn ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-4-lab">Mốc dự án 0</a> và nâng cấp tới <a href="/courses/performance-load-testing/learn?lessonSlug=perf-7-6-lab">Mốc dự án 7</a>. Mốc dự án 8 tháo gỡ nút thắt phổ biến nhất của mọi backend vừa và nhỏ — cơ sở dữ liệu PostgreSQL dưới tải — trước khi ta phủ thêm tầng cache/CDN ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-1-tang-cache">Chương 9</a> và tổng hợp báo cáo hoàn chỉnh ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-1-moc">Chương 14</a>.</p>

<h4>Mốc dự án 8 nghĩa là gì với từng đề tài gợi ý</h4>
<table>
  <thead>
    <tr><th>Đề tài bạn đã chọn</th><th>Đầu ra Chương 8 cho Mốc dự án 8</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>LabFlow (Mặc định)</strong></td><td>Tạo chỉ mục ghép <code>lab_bookings(room_id, status, created_at DESC, id DESC)</code> · sửa N+1 31 câu trên <code>/api/bookings/recent</code> + thêm test CI <code>node:test</code> · đổi <code>/api/bookings/history</code> sang Keyset · tính cỡ pool vs <code>max_connections</code> · tách ghi điểm danh phòng nóng.</td></tr>
    <tr><td><strong>Thương mại điện tử Flash Sale mini</strong></td><td>Tìm top truy vấn lọc sản phẩm theo <code>total_exec_time</code> trong <code>pg_stat_statements</code> · sửa N+1 danh sách đơn (<code>orders &rarr; items &rarr; products</code>) · đổi phân trang danh mục sâu sang Keyset · chia shard hoặc xếp hàng ghi tồn kho/lượt xem SKU nóng để không tắc thanh toán.</td></tr>
    <tr><td><strong>Đặt vé sự kiện / Đặt lịch phòng khám</strong></td><td>Chỉ mục ghép trên <code>(doctor_id, slot_date, status)</code> hoặc <code>(event_id, seat_status)</code> · diệt N+1 lịch khám · khoá phép toán pool nhiều instance + <code>lock_timeout</code>/<code>statement_timeout</code> để tranh ghế/giờ trả lỗi rõ ràng thay vì treo.</td></tr>
    <tr><td><strong>Cổng thi trực tuyến</strong></td><td>Chỉ mục <code>(exam_id, student_id, submitted_at DESC)</code> · diệt N+1 nạp 50 câu hỏi &times; 4 phương án · đổi lịch sử bài nộp sang Keyset · gom ghi heartbeat hoặc bảng xếp hạng thay vì dồn cập nhật vào 1 dòng thống kê kỳ thi.</td></tr>
    <tr><td><strong>Blog cộng đồng &amp; API (giống cuongthai.com)</strong></td><td>Kiểm toán top <code>total_exec_time</code> bảng bài viết/khoá học trên dữ liệu lớn · thay <code>OFFSET</code> sâu bằng Keyset · giữ <code>connection_limit</code> của Prisma + job nền gọn dưới <code>max_connections</code> trên VPS 6 GB · gom bộ đếm lượt xem/thích trên Redis.</td></tr>
    <tr><td><strong>Đề tài tự chọn (đồ án nhóm / API riêng)</strong></td><td>Bơm dữ liệu đủ lớn (&ge;50k–100k dòng), chụp <code>pg_stat_statements</code> xếp theo <code>total_exec_time</code>, áp tối thiểu 1 chỉ mục ghép có kiểm <code>EXPLAIN (ANALYZE, BUFFERS)</code>, 1 bản sửa N+1 + test đếm SQL tự động, 1 bản sửa Keyset hoặc dòng nóng, 1 bảng tính ngân sách pool rồi gắn thẻ <code>milestone-8</code>.</td></tr>
  </tbody>
</table>

<h4>Công thức ngân sách kết nối cho VPS 6 GB hoặc cụm nhiều bản sao</h4>
<div class="callout ok"><p><strong>Ngân sách kết nối PostgreSQL an toàn:</strong> <code>tong_ket_noi_app = (so_ban_sao_toi_da &times; he_so_chong_deploy &times; pool_moi_ban_sao) + worker + migration + giam_sat &le; 0,85 &times; (max_connections &minus; superuser_reserved_connections)</code>.</p>
<ul>
  <li><strong>Ví dụ (PostgreSQL Lab 8.6 có <code>max_connections = 45</code>, <code>superuser_reserved = 3</code> &rArr; <code>usable = 42</code>, trần an toàn 85% là <code>0,85 &times; 42 = 35,7 &asymp; 35</code> suất):</strong> Giả định <code>he_so_chong_deploy = 1</code> (chưa tính chồng pod lúc rolling deploy), cấu hình <code>4 &times; 8 + 4 = 36 &le; 42</code> ở Chặng 1A không chạm trần cứng nên đạt <code>0</code> lỗi <code>PG 53300</code>, nhưng <code>36</code> hơi vượt trần an toàn <code>0,85 &times; 42 &asymp; 35</code> — để bám chặt ngưỡng <code>&le; 35</code> khi không chồng deploy, chỉ dùng tối đa <strong><code>pool = 7</code></strong> cho 4 bản sao: <code>(4 &times; 1 &times; 7) + 4 = 32 &le; 35</code> (chừa <code>10</code> suất dưới trần cứng <code>42</code> cho migration, giám sát và <code>psql</code>). Nếu bật rolling deploy không gián đoạn <code>2&times;</code> (<code>he_so_chong_deploy = 2</code>), giữ <code>pool = 8</code> sẽ vọt lên <code>4 &times; 2 &times; 8 + 4 = 68 &gt; 42</code> (như Thử thách 3 đã cảnh báo), nên cần đặt <strong>PgBouncer</strong> chế độ <code>transaction</code> trước PostgreSQL hoặc hạ cỡ pool mỗi bản sao xuống cho vừa (<code>4 &times; 2 &times; 3 + 4 = 28 &le; 35</code>).</li>
  <li><strong>Ví dụ (VPS 6 GB giống <code>cuongthai.com</code> chạy PostgreSQL <code>max_connections = 100</code>, <code>superuser_reserved = 3</code> &rArr; <code>usable = 97</code>, trần an toàn 85% <code>&asymp; 82</code>):</strong> Nếu Express chạy <code>1</code> bản sao với hệ số chồng deploy <code>2</code> container lúc tráo bản phát hành (<code>connection_limit = 10</code> mỗi container), cộng <code>1</code> worker (<code>5</code>), cộng cron/migration/giám sát (<code>5</code>), đỉnh nhu cầu là <code>(1 &times; 2 &times; 10) + 5 + 5 = 30 &le; 82</code> — dư RAM và không bao giờ dính <code>PG 53300</code>. Sau này nếu mở rộng ngang vượt ~10–15 bản sao, hãy đặt <strong>PgBouncer</strong> chế độ <code>transaction</code> phía trước thay vì nâng <code>max_connections</code> lên 500.</li>
</ul></div>

<h4>Đầu ra cần commit lên Git cho Mốc dự án 8</h4>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><code>docs/m8-db-perf-report.md</code> — Báo cáo hiệu năng CSDL một trang</div><div class="lz-nsub">Gồm top truy vấn <code>pg_stat_statements</code> trước/sau (xếp theo <code>total_exec_time</code> + <code>blks/call</code>), mức giảm trang <code>EXPLAIN (ANALYZE, BUFFERS)</code>, bảng tính ngân sách pool và ảnh chụp khoá dòng nóng.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Các commit Luật vàng tách lẻ + <code>m8-perf-report.json</code></div><div class="lz-nsub">Mỗi thay đổi một commit riêng (migration chỉ mục ghép, sửa N+1 + chọn cột gọn, Keyset pagination, cấu hình pool + timeout, tách ghi dòng nóng) kèm số đo trước/sau.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Test CI tự động chặn N+1 &amp; phình payload (mẫu <code>04-n1-budget.test.mjs</code>)</div><div class="lz-nsub">Chạy trên mọi PR để không ai vô tình đưa vòng lặp truy vấn hay <code>SELECT *</code> cột nặng quay lại tuyến danh sách nóng.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Cập nhật <code>perf-log.md</code> + gắn thẻ Git <code>milestone-8</code></div><div class="lz-nsub">Ghi nối bảng bậc thang Chương 8 (kèm OS, phiên bản Node, PostgreSQL và số mẫu), rồi gắn thẻ <code>milestone-8</code> sẵn sàng cho Chương 9 (Cache &amp; CDN) và Chương 14.</div></div></div>
</div>

<div class="note-ct"><p><strong>Sự cố thật, &ldquo;Nếu… thì sao?&rdquo; &amp; góc kẻ xấu cho Mốc dự án 8:</strong> (1) <strong>Bài học vận hành thật từ <code>cuongthai.com</code>:</strong> trên một VPS 6 GB (Cloudflare &rarr; nginx &rarr; Docker Compose chạy Express + Prisma + PostgreSQL + Redis), hai vụ đua deploy ngày <strong>03/07/2026</strong> và <strong>06/07/2026</strong> cho thấy container chồng chéo và lệch schema đánh sập truy vấn thật nhanh thế nào (luôn chừa suất pool cho lúc tráo container và chạy migration theo một quy trình duy nhất), vụ cạn đĩa ngày <strong>18/08/2026</strong> (tụt còn <code>1,8 GB</code>, <code>no space left on device</code>) là lời cảnh báo sống vì sao bật <code>auto_explain</code>/slow log ở <code>0 ms</code> sẽ giết chết đĩa VPS nhỏ, còn ngưỡng <strong>Cloudflare cắt request quá ~100–125 giây (lỗi 524)</strong> biến mọi hàng đợi khoá dòng hay truy vấn quét toàn bảng thành lỗi trắng trang với người dùng. (2) <strong>Sự cố công khai đã kiểm nguồn:</strong> <a href="https://about.gitlab.com/blog/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">GitLab.com (31/01/2017)</a> bị tải spam làm trễ bản sao CSDL rồi dẫn tới thao tác xoá nhầm thư mục máy chính và mất khoảng 6 giờ dữ liệu; <a href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">Discord (06/03/2023)</a> giải quyết tranh chấp phân vùng nóng và hạ <code>p99</code> đọc từ <code>40–125 &rarr; 15 ms</code>, ghi từ <code>5–70 &rarr; 5 ms</code> nhờ dịch vụ Rust gom request trùng (request coalescing); <a href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">Cloudflare (18/11/2025)</a> đổi quyền ClickHouse làm truy vấn sinh tệp Bot Management trả dòng trùng phình gấp đôi vượt giới hạn 200 feature của proxy FL2; <a href="https://aws.amazon.com/message/12721/" target="_blank" rel="noopener">AWS us-east-1 (07/12/2021)</a> cho thấy hoạt động tự tăng dung lượng có thể kích hoạt bão kết nối từ client nội bộ; và nói định tính, <strong>Ticketmaster (15/11/2022)</strong> sụp đổ dưới làn sóng tranh ghi/khoá đợt bán trước vé Eras Tour. (3) <strong>&ldquo;Nếu… thì sao?&rdquo; &amp; góc kẻ xấu:</strong> Nếu kẻ xấu gửi <code>?page=50000</code> vào tuyến dùng <code>OFFSET</code>, truyền <code>?limit=5000</code> vào tuyến dính N+1, hoặc giữ các request chậm để ghim hết kết nối pool và khoá dòng nóng thì sao? Chỉ cần vài chục request băng thông cực thấp, kẻ tấn công có thể vắt kiệt CPU PostgreSQL, làm cạn connection pool (tấn công Connection Pool Exhaustion DoS), hoặc làm lộ dữ liệu cá nhân (PII) vào tệp log nếu log chậm ORM in thẳng tham số truy vấn! Cách phòng: ép trần cứng phía server (<code>limit &le; 50</code>, con trỏ Keyset thay vì cho truyền <code>OFFSET</code> tuỳ ý), đặt <code>statement_timeout</code> + <code>idle_in_transaction_session_timeout</code> + <code>lock_timeout</code>, trả lỗi nhanh <code>503</code> bằng <code>pool_timeout</code>, không ghi tham số chứa PII ra log chậm, và kết hợp giới hạn tần suất / hàng đợi nền (bạn sẽ học kỹ ở <a href="/courses/ddos-protection">Chống DDoS</a>, <a href="/courses/background-jobs">Hàng đợi &amp; Việc nền</a> và <a href="/courses/kafka">Apache Kafka</a>).</p></div>

<div class="callout ok"><p><strong>🎯 Mốc dự án 8 — Đạt khi:</strong></p><ul><li>Cả bốn tệp trong <code>chay/perf-8-6-lab/</code> chạy xong sạch sẽ với mã thoát <code>0</code>: Khởi đầu <code>01</code> phơi bày đủ 5 lỗi DB, Phần 1 <code>02</code> chạy <code>auto_explain</code> an toàn + Snapshot-Delta + trọn bậc thang <code>v0 &rarr; v5</code> khớp đối soát <code>100%</code>, Phần 2 <code>03</code> chứng minh toán pool + quét pool + <code>4/4</code> test CI N+1 + <code>PASS — READY FOR MILESTONE 8 TAG</code> trên đủ 8 cổng SLO, và lệnh độc lập <code>node --test chay/perf-8-6-lab/04-n1-budget.test.mjs</code> xanh <code>4/4</code>.</li><li>Tệp <code>docs/m8-db-perf-report.md</code>, các commit tối ưu SQL/pool/phân trang/dòng nóng tách lẻ, bộ test CI đếm SQL và tệp <code>perf-log.md</code> đã được cập nhật trong repo dự án cuối khoá.</li><li>Repo đã gắn thẻ Git <code>milestone-8</code>.</li></ul></div>

<h3>Ở công ty làm thế nào</h3>
<p>Các đội backend và SRE chuyên nghiệp biến quy trình tối ưu CSDL của Chương 8 thành nhịp vận hành kỷ luật qua từng bản phát hành:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Bơm dữ liệu staging gần cỡ production</div><div class="lz-nsub">Vì trình lập kế hoạch (planner) của PostgreSQL tự đổi giữa <code>Seq Scan</code> và <code>Index Scan</code> theo cỡ bảng và độ chọn lọc, đội kỹ thuật ẩn danh hoặc bơm dữ liệu giả lập đủ lớn trên staging rồi mới tin kết quả <code>EXPLAIN</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Soi <code>total_exec_time</code> &amp; <code>shared_blks</code> theo vi sai hằng tuần</div><div class="lz-nsub">SRE thu vi sai <code>pg_stat_statements</code> đẩy lên Prometheus/Grafana (không bao giờ reset bừa trên production giữa ngày) và ghép với <code>auto_explain</code> có lấy mẫu (<code>log_timing=off</code>) cùng <code>log_lock_waits=on</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Đặt hàng rào timeout &amp; chạy migration an toàn</div><div class="lz-nsub">Mọi tài khoản app đều gắn <code>statement_timeout</code> và <code>idle_in_transaction_session_timeout</code>; migration tạo chỉ mục dùng <code>CREATE INDEX CONCURRENTLY</code> + <code>lock_timeout</code> ngắn để lệnh <code>ALTER TABLE</code> không chờ truy vấn dài rồi khoá chết cả hệ thống.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Chặn thoái lui ngay trong CI trước khi merge</div><div class="lz-nsub">Test ngân sách số câu SQL tự động chặn lỗi N+1 trên từng PR, còn kiểm tra cấu hình Helm/Terraform bảo đảm <code>số bản sao &times; pool</code> không vượt trần <code>max_connections</code> (hoặc gom qua PgBouncer).</div></div></div>
</div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p>Chẩn đoán cơ sở dữ liệu dưới tải là một trong những nhóm câu hỏi phân loại ứng viên rõ nhất trên cả <a href="/roadmap/sql">lộ trình SQL</a> và <a href="/roadmap/backend">lộ trình Backend</a>:</p>
<ol>
  <li><strong>Intern / Fresher — &ldquo;API chậm hẳn khi tải tăng và CPU PostgreSQL chạm 90%. Mình có nên tăng <code>max_connections</code> và cỡ pool Prisma/HikariCP lên không?&rdquo;</strong><br><em>Trả lời mẫu:</em> Không — tăng <code>max_connections</code> và cỡ pool khi CPU PostgreSQL đã bão hoà chỉ làm hệ thống chậm thêm vì nhiều tiến trình backend giành nhau cùng số nhân CPU và khoá nội bộ (như phép quét trong bài đã đo: nâng <code>Pool=24 &rarr; 40</code> làm RPS tụt <code>11,7%</code> và <code>p95</code> xấu đi <code>37,5%</code>). Trước hết phải soi <code>pg_stat_statements</code> xếp theo <code>total_exec_time DESC</code> cùng <code>EXPLAIN (ANALYZE, BUFFERS)</code> để cắt số trang 8 KB bị quét, diệt vòng lặp N+1 và rút ngắn thời gian giữ khoá.<br><em>Câu hỏi đào sâu &ldquo;vì sao&rdquo;:</em> Vì sao không thể chỉ dựa vào dòng chậm nhất trong slow log (<code>max_exec_time</code>)? Vì một báo cáo hiếm chạy 2 lần mất 140 ms chỉ chiếm ~1% tổng tải, còn truy vấn 15 ms thiếu index chạy hàng trăm lần/giây mới là thứ đốt cạn CPU và I/O bộ đệm.<br><em>Lỗi trả lời hay gặp:</em> Đề xuất gắn index lên tất cả mọi cột mà không xét thứ tự cột trong chỉ mục ghép (cột <code>=</code> trước, cột sắp xếp/khoảng sau) và chi phí ghi.</li>
  <li><strong>Junior (1–2 năm) — &ldquo;Làm sao phát hiện và ngăn vĩnh viễn lỗi N+1 trong Prisma hoặc Spring Boot JPA, và vì sao sửa xong N+1 rồi API vẫn có thể chậm?&rdquo;</strong><br><em>Trả lời mẫu:</em> Dưới tải, soi tỉ lệ số lượt gọi trong <code>pg_stat_statements</code> (vd bảng phòng bị gọi gấp 30 lần bảng phiếu đặt) và thêm bài test CI khẳng định <code>sqlCount</code> bất biến <code>O(1)</code> giữa <code>limit=5</code> và <code>limit=30</code>. Với Node.js/Prisma, để giữ nguyên ngữ cảnh <code>AsyncLocalStorage</code> qua nhiều request chạy song song, hãy bọc truy vấn bằng Prisma Client Extension (<code>$extends</code> / <code>$allOperations</code>) hoặc đo ở lớp driver/adapter (<code>@prisma/adapter-pg</code> / <code>pg</code>) — lưu ý sự kiện toàn cục <code>prisma.$on('query')</code> chạy từ query engine ngoài chuỗi async của request (nên <code>AsyncLocalStorage.getStore()</code> trả <code>undefined</code>), chỉ dùng được để đếm tuần tự trong test đơn luồng. Với Spring Boot JPA, dùng Hibernate <code>Statistics</code> hoặc <code>datasource-proxy</code>. Sửa xong N+1 vẫn có thể chậm nếu nạp thừa cột nặng (<code>SELECT *</code> kéo <code>audit_blob</code>) hoặc <code>JOIN</code> hai quan hệ 1-nhiều gây nổ tích Đề-các — cần chọn đúng cột bằng <code>select</code>/DTO và tách truy vấn lô khi có nhiều bảng con.<br><em>Câu hỏi đào sâu &ldquo;vì sao&rdquo;:</em> Vì sao trong <code>pg-wire.mjs</code> ta phải chụp <code>reqSqlStore.getStore()</code> ngay đầu <code>conn.query()</code> chứ không đọc trong callback socket (hoặc <code>prisma.$on('query')</code>)? Vì socket tái sử dụng trong pool và callback sự kiện từ engine đều chạy ngoài chuỗi async của request khởi phát, nên đọc store ở đó sẽ bị <code>undefined</code> hoặc lẫn ngữ cảnh giữa các request song song.<br><em>Lỗi trả lời hay gặp:</em> Chỉ kiểm tra N+1 bằng mắt trên máy dev có 3 dòng dữ liệu (4 câu SQL chỉ tốn 1 ms nên không lộ vấn đề), hoặc tưởng <code>prisma.$on('query')</code> tự cô lập được nhiều request song song bằng <code>AsyncLocalStorage</code>.</li>
  <li><strong>Mid-level (2–3 năm) — &ldquo;Tại sao trong Lab 8.6 tổng RPS gần như đứng im (~340–370 RPS) dù đã sửa xong index, N+1 và <code>OFFSET</code> sâu, và bạn soi hàng đợi khoá dòng nóng đang xảy ra thế nào?&rdquo;</strong><br><em>Trả lời mẫu:</em> Đó là hiệu ứng <strong>Nút thắt chủ</strong> (Định luật Amdahl): khi các tuyến đọc chạy nhanh hơn nhiều chục lần, 16 worker mô hình đóng quay vòng nhanh hơn về <code>POST /api/checkins/hot-room</code>, nơi giao dịch giữ khoá <code>12 ms</code> trên <code>room_id=1</code> xếp hàng tuần tự mọi lượt ghi (đẩy <code>hot_p95</code> lên <code>596,9 ms</code>). Để soi sống, truy vấn <code>pg_stat_activity</code> kết hợp <code>pg_blocking_pids(pid)</code> và <code>pg_locks</code> (tìm phiên giữ khoá <code>idle in transaction</code> và phiên chờ <code>Lock/transactionid</code> hoặc <code>Lock/tuple</code>) kèm bật <code>log_lock_waits = on</code>. Cách giải cứu: đẩy việc ngoài CSDL ra khỏi giao dịch và tách điểm nóng bằng chia shard, gom ghi Redis <code>INCR</code> + Lua xả nguyên tử hoặc hàng đợi bất đồng bộ.<br><em>Câu hỏi đào sâu &ldquo;vì sao&rdquo;:</em> Gom ghi Redis đánh đổi độ bền thế nào so với chia 16 shard trên PostgreSQL? Nếu Redis sập trước chu kỳ xả 80 ms thì có thể mất phần delta chưa xả (chấp nhận được với bộ đếm lượt xem/điểm danh, không chấp nhận được với số dư ví tiền — lúc đó phải dùng dòng shard trên PostgreSQL hoặc hàng đợi bền).<br><em>Lỗi trả lời hay gặp:</em> Đề xuất khoá cả bảng hay tăng <code>deadlock_timeout</code> thay vì rút ngắn giao dịch và phá điểm nóng một dòng.</li>
  <li><strong>Senior / SRE (3+ năm) — &ldquo;Hệ thống chạy 4 bản sao API (<code>pool=8</code> mỗi bản) + 4 worker nền nối PostgreSQL (<code>max_connections=45</code>, <code>usable=42</code>). Chuyện gì xảy ra lúc rolling deploy không gián đoạn, và khi nào mới thật sự cần PgBouncer?&rdquo;</strong><br><em>Trả lời mẫu:</em> Lúc rolling deploy, pod cũ và pod mới chạy chồng nhau trong chốc lát (có thể chạm <code>8 &times; 8 + 4 = 68 &gt; 42</code>), làm nổ lỗi <code>PG 53300</code> và chia suất lệch giữa các pod nếu không chừa dự phòng chồng deploy (vd <code>maxSurge: 1</code> + pool nhỏ hơn) hoặc đặt <strong>PgBouncer</strong> ở chế độ <code>transaction</code> trước PostgreSQL để hàng trăm kết nối app ghép kênh xuống đúng cỡ backend tối ưu (vd <code>16–24</code>). Tuy nhiên PgBouncer không chữa được truy vấn chậm hay phiên <code>idle in transaction</code> vì kết nối vẫn bị giữ tới khi <code>COMMIT</code>/<code>ROLLBACK</code> — vẫn bắt buộc gắn <code>statement_timeout</code>, <code>idle_in_transaction_session_timeout</code> và <code>pool_timeout</code> fail-fast.<br><em>Câu hỏi đào sâu &ldquo;vì sao&rdquo;:</em> Vì sao trên production ta dùng Snapshot-Delta (<code>T2 &minus; T1</code>) thay vì <code>pg_stat_statements_reset()</code>? Vì lệnh reset xoá sạch đường nền tích luỹ chung của mọi kỹ sư, bảng theo dõi Grafana và luật cảnh báo đang đọc cùng CSDL.<br><em>Lỗi trả lời hay gặp:</em> Bật PgBouncer chế độ <code>transaction</code> với Prisma/JDBC nhưng quên đặt <code>pgbouncer=true</code> / tắt server-side prepared statements, dẫn tới lỗi đụng tên prepared statement trên production.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Chạy lần lượt cả bốn script của Lab 8.6 trên máy bạn (Node 22+, PostgreSQL 14+, Redis, kèm <code>cong-cu/pg-tam.mjs</code> &amp; <code>cong-cu/redis-tam.mjs</code> từ <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Bài 0.3</a>):</strong> Chạy <code>node chay/perf-8-6-lab/01-chapter8-triage-starter.mjs</code>, rồi <code>node chay/perf-8-6-lab/02-chapter8-golden-ladder-solution.mjs</code>, tiếp <code>node chay/perf-8-6-lab/03-chapter8-pool-guard-gate-solution.mjs</code>, và cuối cùng <code>node --test chay/perf-8-6-lab/04-n1-budget.test.mjs</code>. Xác nhận cả bốn lệnh thoát với mã <code>0</code> và sinh ra tệp <code>chay/perf-8-6-lab/m8-perf-report.json</code>.</li>
    <li><strong>Xem bộ test CI chặn N+1 bắt sống lỗi quay lại:</strong> Chạy <code>BREAK_N1=1 node --test chay/perf-8-6-lab/04-n1-budget.test.mjs</code> để thấy các test 1, 2 và 3 lập tức đỏ với chẩn đoán chính xác số câu SQL và dung lượng KB; sau đó chạy lại không có <code>BREAK_N1=1</code> để xác nhận cả 4 test xanh lại.</li>
    <li><strong>Kiểm tra cổng SLO báo đỏ khi bỏ một bản sửa:</strong> Mở <code>chay/perf-8-6-lab/03-chapter8-pool-guard-gate-solution.mjs</code>, đổi tạm <code>fixKeyset: true</code> thành <code>fixKeyset: false</code> ở Chặng 3 rồi chạy lại <code>03</code>. Xác nhận <code>history_p95 &lt; 15ms=FAIL</code> và <code>blks_per_req &lt; 25=FAIL</code> kéo <code>Final Verdict</code> thành <code>FAIL</code>; khôi phục <code>fixKeyset: true</code> rồi chạy lại để thấy <code>PASS</code>.</li>
    <li><strong>Chốt Mốc dự án 8 &amp; học tiếp:</strong> Commit <code>docs/m8-db-perf-report.md</code>, các commit tối ưu CSDL tách lẻ, bộ test CI ngân sách SQL và tệp <code>perf-log.md</code>, gắn thẻ <code>milestone-8</code>, rồi làm <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-7-quiz">Kiểm tra Chương 8 (8.7)</a> trước khi bước sang <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-1-tang-cache">Chương 9 — Cache và CDN</a>.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Cả bốn lệnh trong <code>chay/perf-8-6-lab/</code> thoát với mã <code>0</code>, tệp <code>m8-perf-report.json</code> ghi <code>"verdict": "PASS"</code> trên đủ 8 cổng SLO, bạn đã tự kiểm chứng cả hai cờ <code>BREAK_N1=1</code> và <code>fixKeyset: false</code> đều làm chốt chặn báo <code>FAIL</code> rồi xanh lại khi khôi phục, và repo dự án cuối khoá đã gắn thẻ <code>milestone-8</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k"><code>total_exec_time</code> vs <code>max_exec_time</code> (Tổng thời gian vs Lần chậm nhất)</span><span class="v">Xếp <code>pg_stat_statements</code> theo tổng thời gian (và số trang <code>shared_blks</code>) bắt trúng thủ phạm ngốn tải thật, còn xếp theo lần chậm nhất dễ bị đánh lừa bởi báo cáo hiếm.</span></div>
  <div class="kv"><span class="k">Snapshot-Delta (Vi sai hai mốc <code>T2 &minus; T1</code>)</span><span class="v">Lấy hiệu hai ảnh chụp <code>pg_stat_statements</code> để cô lập một cửa sổ đo trên CSDL dùng chung/production mà không cần gọi <code>pg_stat_statements_reset()</code>.</span></div>
  <div class="kv"><span class="k">Safe <code>auto_explain</code> (Ghi kế hoạch tự động an toàn)</span><span class="v">Chỉ ghi kế hoạch + <code>BUFFERS</code> cho truy vấn vượt ngưỡng thời gian với <code>log_timing = off</code> và có lấy mẫu để bản thân việc ghi log không đánh sập TPS hay làm đầy đĩa.</span></div>
  <div class="kv"><span class="k"><code>O(1)</code> SQL Budget Test (Test CI ngân sách SQL)</span><span class="v">Bài test tự động (dùng <code>AsyncLocalStorage</code> qua Prisma extension / driver adapter hoặc Hibernate <code>Statistics</code>) chứng minh số câu SQL không tăng khi cỡ trang tăng (<code>limit=5</code> vs <code>limit=30</code>), chặn N+1 ngay trước khi merge.</span></div>
  <div class="kv"><span class="k">Keyset Pagination (Phân trang khoá/con trỏ)</span><span class="v">Phân trang bằng so sánh cặp cột có chỉ mục <code>(created_at, id) &lt; (con_tro)</code> để trang sâu chỉ đọc vài trang 8 KB thay vì quét bỏ hàng chục nghìn dòng <code>OFFSET</code>.</span></div>
  <div class="kv"><span class="k">Usable Connections &amp; Pool Knee (Suất kết nối dùng được &amp; Điểm gãy pool)</span><span class="v"><code>usable = max_connections &minus; superuser_reserved_connections</code>; đẩy cỡ pool vượt quá điểm gãy đo được làm tăng đổi ngữ cảnh và tranh khoá, khiến RPS tụt và <code>p95</code> xấu đi.</span></div>
  <div class="kv"><span class="k">Dominant Bottleneck (Nút thắt chủ)</span><span class="v">Một tài nguyên bị xếp hàng tuần tự (như khoá dòng nóng) ghìm chặt tổng thông lượng dù các tuyến khác đã nhanh gấp 50 lần, cho tới khi chính nút thắt đó được tháo bỏ.</span></div>
  <div class="kv"><span class="k">Atomic Redis Write-Behind (Gom ghi Redis nguyên tử)</span><span class="v">Hứng lượt tăng dòng nóng bằng Redis <code>INCR</code> rồi xả lô về PostgreSQL qua tập lệnh Lua <code>GET</code> + đặt lại <code>0</code> nguyên tử để không rơi mất lượt tăng nào giữa chừng.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Tăng <code>max_connections</code> hay cỡ connection pool không bao giờ chữa được truy vấn thiếu index, vòng lặp N+1, <code>OFFSET</code> sâu hay khoá dòng nóng — trên LabFlow v8.0, <code>4 &times; 15 + 4 = 64 &gt; 42</code> nổ <code>22</code> lỗi <code>PG 53300</code> và bỏ đói bản sao thứ 4, còn quét <code>Pool = 24 &rarr; 40</code> làm RPS tụt <code>11,7%</code> và <code>p95</code> xấu đi <code>37,5%</code>.</li>
  <li>Luôn xếp <code>pg_stat_statements</code> theo <code>total_exec_time</code> và <code>shared_blks</code> (không theo <code>max_exec_time</code>), dùng <code>pg_stat_statements_reset()</code> trên lab riêng hoặc Snapshot-Delta (<code>T2 &minus; T1</code>) trên CSDL dùng chung, và cấu hình <code>auto_explain</code> an toàn (<code>min_duration &gt; 0</code>, <code>buffers = on</code>, <code>timing = off</code>).</li>
  <li>Bậc thang Luật vàng <code>v0 &rarr; v5</code> cho thấy bài học kinh điển về Nút thắt chủ: thêm chỉ mục ghép (<code>11.000 &rarr; 3</code> trang), gom N+1 thành 1 <code>JOIN</code> gọn cột (<code>31 &rarr; 1 SQL</code>, <code>30,7 &rarr; 5,0 KB</code>) và đổi sang Keyset (<code>blks/req 6.628 &rarr; 29</code>) chỉ giải phóng trọn thông lượng hệ thống khi <code>v5</code> tháo khoá dòng nóng <code>room_id=1</code>.</li>
  <li>Rút việc phụ khỏi giao dịch và gom lượt điểm danh phòng nóng qua Redis <code>INCR</code> + Lua xả nguyên tử đẩy LabFlow v8.0 từ <code>340,8 &rarr; 14.821,4 RPS</code> (<strong><code>43,5&times;</code></strong>) và cắt <code>p95</code> chung từ <code>171,1 &rarr; 1,5 ms</code> (<strong><code>114,8&times;</code></strong>), đối soát khớp <strong><code>100%</code></strong> chỉ bằng số lệnh <code>UPDATE</code> ít hơn <code>232&times;</code>.</li>
  <li>Khoá chốt chặn tự động bằng <code>node:test</code> (<code>04-n1-budget.test.mjs</code>) để mọi vòng lặp N+1 hay <code>SELECT *</code> rò cột nặng bị chặn đỏ ngay trên CI trước khi merge.</li>
  <li>Tính ngân sách <code>số_bản_sao &times; hệ_số_chồng_deploy &times; pool + jobs &le; 0,85 &times; usable</code>, kết hợp <code>statement_timeout</code> / <code>idle_in_transaction_session_timeout</code> / <code>pool_timeout</code> fail-fast, và hoàn tất Mốc dự án 8 với <code>docs/m8-db-perf-report.md</code>, <code>m8-perf-report.json</code>, <code>perf-log.md</code> cùng thẻ Git <code>milestone-8</code>.</li>
</ul>

<a class="link-card" href="https://www.postgresql.org/docs/current/pgstatstatements.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức PostgreSQL — pg_stat_statements</span><span class="lc-sub">Tra cứu cột total_exec_time, shared_blks_hit/read, pg_stat_statements_reset() và cách chuẩn hoá truy vấn.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức PostgreSQL</span><span class="lc-sub">Tài liệu gốc về EXPLAIN (ANALYZE, BUFFERS), auto_explain, pg_stat_activity, pg_locks và các tham số timeout.</span></span>
</a>
<a class="link-card" href="https://github.com/brettwooldridge/HikariCP/wiki/About-Pool-Sizing" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">HikariCP Wiki — About Pool Sizing</span><span class="lc-sub">Bài viết kinh điển giải thích vì sao connection pool nhỏ đo đúng lại chạy nhanh hơn pool quá cỡ dưới tranh chấp CPU và khoá.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Redis</span><span class="lc-sub">Tham chiếu lệnh đếm nguyên tử INCR và tập lệnh Lua phía server dùng để gom ghi dòng nóng an toàn.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">GitLab — Postmortem sự cố cơ sở dữ liệu ngày 31/01/2017</span><span class="lc-sub">Báo cáo sự cố thật cho thấy tải ghi lớn và thiếu hàng rào vận hành có thể leo thang nghiêm trọng thế nào.</span></span>
</a>
<a class="link-card" href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">
  <span class="lc-ico">💬</span>
  <span class="lc-body"><span class="lc-title">Discord Engineering — Cách Discord lưu hàng nghìn tỷ tin nhắn (2023)</span><span class="lc-sub">Tình huống thực tế tháo tranh chấp phân vùng nóng bằng gom request trùng (p99 đọc 40–125 xuống 15 ms, ghi 5–70 xuống 5 ms).</span></span>
</a>
</div>
`,
    },
    {
      title: "8.7 — Chapter 8 quiz|||8.7 — Kiểm tra Chương 8",
      slug: "perf-8-7-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống tổng hợp Chương 8: đọc EXPLAIN (ANALYZE, BUFFERS) và nhận ra Seq Scan không phải lúc nào cũng xấu; xếp pg_stat_statements theo total_exec_time, dùng Snapshot-Delta/reset và đo chi phí auto_explain cùng log chậm Prisma/Hibernate (poolWait vs dbExec); triệt N+1, nạp thừa, vụ nổ tích Đề-các và chặn bằng test ngân sách O(1) với AsyncLocalStorage; chọn cỡ connection pool bằng phép đo, tránh bẫy nhiều instance × pool > max_connections (53300) và nắm ranh giới PgBouncer; và thay OFFSET sâu bằng keyset/deferred join, soi pg_locks/pg_blocking_pids(), nhận ra điểm mù lock_timeout vs statement_timeout cùng giải cứu dòng nóng bằng shard/Redis/hàng đợi.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 8 · Lesson 8.7 · Chapter 8 Quiz</span>
<h2>Verify you can diagnose and fix PostgreSQL bottlenecks under load before Chapter 9</h2>
<p class="lead">Eight scenario questions in 20 minutes covering every teaching lesson of Chapter 8 — from reading <code>EXPLAIN (ANALYZE, BUFFERS)</code> by 8 KB pages, knowing when <code>Seq Scan</code> actually wins, and proving why a bigger connection pool cannot rescue a missing index; ranking <code>pg_stat_statements</code> by <code>total_exec_time</code> instead of <code>max_exec_time</code>, isolating runs with reset vs Snapshot-Delta (<code>T2 - T1</code>), measuring <code>auto_explain</code> overhead under load, and correlating ORM slow logs (<code>poolWait</code> vs <code>dbExec</code>) with PostgreSQL; eliminating Prisma/JPA N+1 queries, over-fetching, and Cartesian product explosions while enforcing <code>O(1)</code> query + payload budgets in CI via <code>AsyncLocalStorage</code>; sizing connection pools by measurement against <code>max_connections - superuser_reserved_connections</code> (plus rolling-deploy headroom and fail-fast <code>pool_timeout</code>) and knowing exactly where PgBouncer transaction mode wins vs fails; to replacing deep <code>OFFSET</code> with composite-key Keyset pagination or Deferred Join, tracing live lock trees via <code>pg_stat_activity</code> + <code>pg_locks</code> + <code>pg_blocking_pids()</code>, pairing <code>lock_timeout</code> with <code>statement_timeout</code>, preserving HOT updates, and scaling hot-row writes with PG shards, Redis batching, or queues. Note: every measurement cited in the review map, traps, and questions comes verbatim from Lessons 8.1–8.5 running real PostgreSQL <code>14.19</code>, Redis <code>8.2.2</code>, and Node.js <code>v26.8.1</code> on macOS arm64 (single local runs; Prisma, Spring Boot/Hibernate, and <code>pgbouncer.ini</code> snippets were illustrative only) — use them to sharpen diagnostic reflexes while remembering real staging numbers will differ.</p>

<div class="callout ok">
<p><strong>Target: 7/8.</strong> Two database-under-load instincts separate methodical backend/SRE engineers from people who blindly crank up pools or sprinkle random indexes: (1) <em>measure total DB work and isolate every layer before touching settings</em> — read 8 KB <code>BUFFERS</code> instead of noisy single-run <code>Execution Time</code>, rank <code>pg_stat_statements</code> by <code>total_exec_time</code> (not slow logs or <code>max_exec_time</code>), use Snapshot-Delta on shared databases instead of global reset, separate app <code>poolWait</code> from DB <code>dbExec</code>, and check <code>pg_stat_activity</code> + <code>pg_blocking_pids()</code> for hung/blocked queries; and (2) <em>fix SQL access patterns and transaction scope BEFORE scaling infrastructure</em> — neither a 120-connection pool nor PgBouncer can save an unindexed scan, a 101-SQL N+1 endpoint, an <code>OFFSET 200,000</code> crawl, a 9,000-row Cartesian JOIN, or a 20 ms external API call trapped inside <code>BEGIN..COMMIT</code> on a single hot row.</p>
</div>

<h3>Self-check before you start</h3>
<ul>
<li>I can read <code>EXPLAIN (ANALYZE, BUFFERS)</code> by 8 KB pages (<code>shared hit</code> / <code>read</code> / <code>temp</code>), explain why <code>Seq Scan</code> beats an index on 1-page tables and low-selectivity (~77.5%) filters, never put <code>enable_seqscan=off</code> in production, rank queries by <code>total_exec_time</code> + pages, and explain why raising pool size <code>4 -&gt; 64</code> cannot rescue an unindexed query (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-1-neu-da-hoc-pg">Lesson 8.1</a>).</li>
<li>I can catch high-frequency "death by a thousand cuts" queries that slip below <code>log_min_duration_statement</code> using <code>pg_stat_statements</code>, choose between <code>pg_stat_statements_reset()</code> (isolated lab) and Snapshot-Delta <code>T2 - T1</code> (shared staging/prod), configure <code>auto_explain</code> safely (<code>min &gt;= 50ms</code>, <code>sample_rate &lt;= 0.1</code>, <code>log_timing=off</code> — never <code>min=0</code>), and correlate ORM <code>poolWait</code> vs <code>dbExec</code> without leaking PII in <code>e.params</code> or turning on <code>show-sql</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-2-tim-cham">Lesson 8.2</a>).</li>
<li>I can spot N+1 hidden behind fast localhost RTT, choose properly among Prisma <code>include</code>/<code>select</code> and JPA <code>LAZY</code> / <code>JOIN FETCH</code> / <code>@EntityGraph</code> / <code>@BatchSize</code> (avoiding global <code>FetchType.EAGER</code> and <code>HHH90003004</code>), detect over-fetching (<code>SELECT *</code>) and two-child Cartesian explosions (<code>3</code> batch queries beating <code>1</code> JOIN by <code>174.7x</code>), and write <code>AsyncLocalStorage</code> CI tests enforcing both <code>O(1)</code> SQL count and payload budgets (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-3-n-cong-1">Lesson 8.3</a>).</li>
<li>I can sweep connection pool size to find the measured peak instead of chasing <code>0.0 ms</code> pool wait, set explicit <code>connection_limit</code> / <code>maximumPoolSize</code> (avoiding Docker host-CPU defaults), budget <code>instances x pool + workers + rolling-deploy 2x &lt;= max_connections - superuser_reserved_connections</code> with fail-fast <code>pool_timeout</code>, and explain when PgBouncer transaction mode saves you vs when <code>idle in transaction</code> or CPU saturation defeats it (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-4-pool">Lesson 8.4</a>).</li>
<li>I can replace deep <code>OFFSET</code> with deterministic composite-key Keyset pagination <code>(created_at, id)</code> (or Deferred Join + max-page cap + dropping per-click <code>SELECT count(*)</code>), trace root blockers (<code>blocked_by={}</code>) in <code>pg_stat_activity</code> + <code>pg_locks</code> + <code>pg_blocking_pids()</code>, pair <code>lock_timeout</code> with <code>statement_timeout</code> + <code>idle_in_transaction_session_timeout</code>, preserve HOT updates (<code>fillfactor=80</code>, unindexed counters), and pick between PG shards, Redis <code>INCR</code>+Lua flush, and Redis queue+<code>UNNEST</code> by durability needs (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-5-phan-trang-khoa">Lesson 8.5</a>).</li>
</ul>

<h3>Symbol, error code &amp; Chapter 8 diagnostic quick reference</h3>
<table>
<thead><tr><th>Signal / Code / Setting</th><th>Meaning &amp; trap to watch in Chapter 8</th></tr></thead>
<tbody>
<tr><td><code>EXPLAIN (ANALYZE, BUFFERS)</code> &amp; 8 KB pages</td><td><code>shared hit + read + temp</code> is stable under load, unlike noisy <code>Execution Time</code>. Tiny 1-page tables and ~77.5% matches legitimately choose <code>Seq Scan</code> (never set <code>enable_seqscan=off</code> in prod); high-selectivity scans with huge <code>Rows Removed by Filter</code> (<code>179,985</code>) need a composite index (<code>4,503 -&gt; 13</code> pages, <code>346x</code>).</td></tr>
<tr><td><code>pg_stat_statements</code>: Reset vs Snapshot-Delta</td><td>Always sort by <code>total_exec_time DESC</code> + blocks, NEVER <code>max_exec_time DESC</code>. Only call <code>pg_stat_statements_reset()</code> on isolated lab/staging DBs; on shared staging/prod take Snapshot <code>T1</code> and <code>T2</code> and subtract (<code>T2 - T1</code>). Remember it only logs <em>finished</em> queries (use <code>pg_stat_activity</code> for hung ones).</td></tr>
<tr><td><code>auto_explain</code> &amp; ORM Slow Logs</td><td><code>log_min_duration=0</code> slashes TPS by <code>76.8%</code> (<code>timing=off</code>, <code>12.82 MB/2s</code>) to <code>92.1%</code> (<code>timing=on</code>)! Safe prod: <code>min &gt;= 50ms</code>, <code>sample_rate &lt;= 0.1</code>, <code>log_analyze=on</code>, <code>log_buffers=on</code>, <code>log_timing=off</code>. Never log Prisma <code>e.params</code> (PII leak) or Spring <code>show-sql: true</code>; SQL comments <code>/* route=... rid=... */</code> still group cleanly in <code>pg_stat_statements</code>.</td></tr>
<tr><td><code>poolWait</code> vs <code>dbExec</code></td><td>When ORM logs show <code>7.36 ms</code> on <code>/api/rooms/:id</code> while DB <code>pg_stat_statements</code> shows <code>0.00 ms</code>, split the timer: <code>poolWait=7.15 ms</code> vs <code>dbExec=0.21 ms</code> proves another heavy route (<code>/api/bookings/my</code> at <code>90.7%</code>) is starving the pool.</td></tr>
<tr><td>N+1, <code>HHH90003004</code> &amp; Cartesian Product</td><td>N+1 looks fast at 0 ms localhost RTT (<code>10.6 ms</code>) but hits <code>p95=855.8 ms</code> at 55 req/s with +0.5 ms VPC RTT. In Prisma, <code>Promise.all(findMany)</code> does NOT auto-batch. In JPA, <code>@ManyToOne</code> defaults to <code>EAGER</code>, and collection <code>JOIN FETCH</code> + pagination triggers <code>HHH90003004</code> (in-memory pagination). Joining two 1-to-many child tables explodes rows (<code>9,000</code> rows, <code>564.32 ms</code> vs <code>3</code> batch queries <code>3.23 ms</code> = <code>174.7x</code> faster!).</td></tr>
<tr><td><code>AsyncLocalStorage</code> CI Query &amp; Payload Guard</td><td>Never use a global SQL counter in Node.js (concurrent <code>await</code>s interleave). Isolate per request with <code>AsyncLocalStorage</code>, assert <code>SQL &lt;= budget</code>, check <code>O(1)</code> invariance across <code>limit=5</code> vs <code>limit=50</code>, AND enforce a payload byte ceiling (catching <code>SELECT *</code> <code>54.2x</code> bloat even at 2 SQL).</td></tr>
<tr><td><code>PG 53300</code> &amp; Pool-Size Curve</td><td><code>PG 53300</code> = <code>remaining connection slots are reserved for non-replication superuser connections</code>. Always subtract <code>superuser_reserved_connections</code> (default 3) and leave rolling-deploy headroom. Pushing pool to <code>0.0 ms</code> wait (<code>Pool=120</code>) slows DB exec <code>3.9x</code> and drops RPS <code>21.2%</code> vs peak <code>Pool=24</code>. Set explicit limits and short fail-fast <code>pool_timeout</code> (not HikariCP's 30 s default).</td></tr>
<tr><td>PgBouncer <code>pool_mode = transaction</code></td><td>Great for connection fan-out (60 dispersed clients -&gt; 10 PG backends, 0 <code>53300</code>, <code>p95=0.89 ms</code>). Useless against <code>idle in transaction</code> (<code>150 ms</code> pins all 10 backends -&gt; <code>156.9x</code> p95) or full-table-scan CPU saturation (<code>44.2x</code> p95). Often unneeded on a single VPS with 1 app container.</td></tr>
<tr><td><code>OFFSET</code> vs Keyset vs Deferred Join</td><td><code>OFFSET 200,000</code> scans &amp; discards <code>7,020</code> pages (<code>478.9 RPS</code>); Keyset with deterministic tie-breaker <code>(created_at, id)</code> touches <code>4.0</code> pages (<code>10,782.0 RPS</code> = <code>22.5x</code>). Use Deferred Join (<code>850.1</code> pages, <code>1.7x</code>) + hard max-page cap ONLY when numbered UI pages are required; replace per-click <code>SELECT count(*)</code> (<code>31.24 ms</code>) with <code>LIMIT+1</code> or <code>pg_class.reltuples</code>.</td></tr>
<tr><td><code>PG 55P03</code>, <code>PG 57014</code>, <code>pg_blocking_pids()</code> &amp; HOT</td><td><code>lock_timeout</code> (<code>55P03</code>) catches a single long blocker and protects DDL migrations, yet misses a hot-row queue whose predecessors commit every <code>20 ms &lt; 80 ms</code> (timer resets per <code>ctid</code> hop!) — pair with <code>statement_timeout</code> (<code>57014</code>) and <code>idle_in_transaction_session_timeout</code>. Trace live locks to the root blocker (<code>blocked_by={}</code>). Keep hot counter columns unindexed + <code>fillfactor=80</code> (<code>99.8%</code> HOT updates).</td></tr>
</tbody>
</table>

<div class="callout ok">
<p><strong>What interviewers ask — and what engineering teams do in production:</strong></p>
<ul>
<li><em>"Our database CPU hit 100%, yet the PostgreSQL slow query log (threshold 200 ms) is completely empty — how do you find the culprit?"</em> — Never rely on slow logs alone; high-frequency 10–25 ms queries ("death by a thousand cuts") can consume 99% of DB time while logging zero lines. Query <code>pg_stat_statements</code> ordered by <code>total_exec_time DESC</code> (and <code>shared_blks_hit + shared_blks_read</code>) using a 1–5 minute Snapshot-Delta (<code>T2 - T1</code>) so stale cumulative totals never mislead you, check <code>pg_stat_activity</code> for hung/blocked queries not yet in <code>pg_stat_statements</code>, then inspect the #1 culprit with <code>EXPLAIN (ANALYZE, BUFFERS)</code>.</li>
<li><em>"Our API latency spikes during flash sales, so we raised Prisma <code>connection_limit</code> from 10 to 100 per container across 4 pods — now everything is throwing errors and running even slower. Why?"</em> — Two compounding mistakes: (1) <code>4 x 100 = 400</code> exceeds <code>max_connections - superuser_reserved_connections</code>, exploding with <code>PG 53300</code> during spikes after looking "fake green" under lazy light traffic; and (2) even if PostgreSQL allowed 400 connections, context switching and internal lock contention thrash DB CPU and slow query execution (Demo 1: <code>Pool=120</code> slowed DB exec <code>3.9x</code> and cut RPS <code>21.2%</code>). Fix slow queries first, cap each pod tightly so total + 2x rolling deploy fits usable slots, set short fail-fast <code>pool_timeout</code>, and add PgBouncer in transaction mode if pod count scales high.</li>
<li><em>"We fixed an N+1 endpoint in Prisma/JPA down to 1 single SQL JOIN, yet under load p95 shot up to 560 ms — how can 1 SQL query be slower than 3?"</em> — Two classic traps: (1) joining two 1-to-many child tables multiplies rows into a Cartesian product (<code>50 x 12 x 15 = 9,000</code> rows vs <code>1,400</code> rows across 3 batch queries — <code>174.7x</code> slower in Demo 2!); and (2) combining collection <code>JOIN FETCH</code> with pagination in Hibernate triggers <code>HHH90003004</code>, pulling the whole table into JVM RAM before slicing. Split into separate batch queries (or 2-step ID pagination + <code>@BatchSize</code>), project only needed columns (avoiding <code>54.2x</code> <code>SELECT *</code> bloat), and lock it in with an <code>AsyncLocalStorage</code> CI query + payload budget test.</li>
<li><em>"A flash-sale counter / room check-in endpoint drops to 40 RPS even though PostgreSQL CPU is barely 15% and we already added <code>lock_timeout='80ms'</code> — what is happening and how do you fix it?"</em> — Hot-row write serialization inside PostgreSQL: one row can only be updated by one transaction at a time, so 20 ms of work inside <code>BEGIN..COMMIT</code> caps throughput at <code>1,000 / 20 = 50 RPS</code> regardless of CPU cores, and <code>lock_timeout='80ms'</code> resets on every ~20 ms tuple-version (<code>ctid</code>) hop so it catches zero timeouts! Check <code>pg_stat_activity</code> + <code>pg_locks</code> + <code>pg_blocking_pids()</code> to find root blockers, move non-DB work out of transactions, pair <code>lock_timeout</code> + <code>statement_timeout</code> + <code>idle_in_transaction_session_timeout</code>, keep counter columns unindexed with <code>fillfactor=80</code> (HOT updates), and scale writes by durability: 16 PG shards (strict ACID), Redis <code>INCR</code> + atomic Lua flush (loss-tolerant counters), or Redis queue + <code>UNNEST</code> worker (distinct async events).</li>
</ul>
<p><strong>In real companies:</strong> Production PostgreSQL teams pre-enable <code>pg_stat_statements</code> and safe sampled <code>auto_explain</code> (<code>log_timing=off</code>) plus <code>log_lock_waits=on</code>, scrub SQL parameters from app/DB logs, enforce <code>O(1)</code> SQL + payload budgets in CI via <code>AsyncLocalStorage</code> or <code>datasource-proxy</code>, calculate a formal connection budget sheet (including 2x rolling deploy and <code>superuser_reserved_connections</code>) with explicit <code>application_name</code> and fail-fast timeouts, require <code>lock_timeout</code> on every DDL migration, seed staging with production-scale row counts so planner plans match reality, and validate every index or pool change with before/after Snapshot-Delta + k6 load reports.</p>
</div>

<h3>Chapter 8 arc at a glance</h3>
<p>Picture PostgreSQL as the central kitchen behind your pho restaurant: first you learn to count actual bowls washed (8 KB <code>BUFFERS</code> pages) rather than trusting one lucky stopwatch reading, knowing when walking the whole pantry (<code>Seq Scan</code>) beats checking the index card, and proving that adding 64 waiters cannot speed up a chef missing a spice index (<strong>8.1 EXPLAIN, BUFFERS &amp; Pool vs Index</strong>); next you hang a kitchen counter (<code>pg_stat_statements</code>) that ranks dishes by <em>total</em> stove minutes instead of the single slowest VIP order, take before/after snapshots without wiping everyone's chalkboard, avoid recording every knife chop at <code>auto_explain min=0</code>, and check whether a quick dish was actually stuck waiting for a burner (<code>poolWait</code> vs <code>dbExec</code>) (<strong>8.2 Finding Slow Queries</strong>); then you stop waiters from making 101 tiny trips to the kitchen for one table (N+1), stop carrying the entire pantry on every tray (<code>SELECT *</code>) or multiplying side dishes into 9,000 duplicate plates (Cartesian JOIN), and post an automated trip-counter at the kitchen door in CI (<strong>8.3 N+1 &amp; Over-Fetching</strong>); next you test the exact number of stoves that maximizes bowls/minute without chefs colliding in the aisle, make sure 4 restaurant branches times 12 stoves never exceed the building's 37 gas lines (<code>PG 53300</code>), and install a transaction-mode dispatcher (PgBouncer) only when many intermittent branches share those lines (<strong>8.4 Pool Sizing &amp; PgBouncer</strong>); finally you stop throwing away the first 200,000 order slips just to read slip #200,001 (<code>OFFSET</code> -&gt; Keyset), spot the one stalled customer holding the single cash register (<code>pg_blocking_pids()</code>) so the line moves again, and open 16 registers, tally cheap counts on a fast Redis notepad, or drop events into a worker queue (<strong>8.5 Pagination, Locks &amp; Write Contention</strong>) before tying everything together in <strong>8.6 Lab 8</strong>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1. Lesson 8.1</span><span class="lz-t">EXPLAIN, BUFFERS &amp; Pool</span><span class="lz-d">Count 8 KB pages, know when Seq Scan wins (tiny/low-selectivity), rank by total_exec_time (67.3x), and fix indexes before scaling pool (46.9x).</span></div>
<div class="lz-step"><span class="lz-k">2. Lesson 8.2</span><span class="lz-t">Slow Queries Under Load</span><span class="lz-d">total_exec_time vs max_exec_time &amp; slow-log blind spot, Reset vs Snapshot-Delta (T2-T1), auto_explain cost (-92.1% at min=0), and ORM poolWait vs dbExec.</span></div>
<div class="lz-step"><span class="lz-k">3. Lesson 8.3</span><span class="lz-t">N+1, Over-Fetch &amp; CI</span><span class="lz-d">VPC RTT exposes N+1 (855.8 ms), Prisma/JPA fetch rules (LAZY, HHH90003004), Cartesian JOIN (174.7x slower than 3 batches), and AsyncLocalStorage CI guards.</span></div>
<div class="lz-step"><span class="lz-k">4. Lesson 8.4</span><span class="lz-t">Pool Sizing &amp; PgBouncer</span><span class="lz-d">Sweep to measured peak (Pool=24 vs Pool=120 -21.2%), explicit limits, multi-instance PG 53300 math + fail-fast timeout, and PgBouncer boundaries.</span></div>
<div class="lz-step"><span class="lz-k">5. Lesson 8.5</span><span class="lz-t">Pagination &amp; Hot Locks</span><span class="lz-d">Keyset (created_at,id) 22.5x over OFFSET, pg_locks + pg_blocking_pids(), lock_timeout + statement_timeout, 99.8% HOT, and PG shards / Redis / queues.</span></div>
<div class="lz-step"><span class="lz-k">6. Next: Lab 8</span><span class="lz-t">Lab 8 &amp; Milestone 8</span><span class="lz-d">Apply all five PostgreSQL disciplines end-to-end on your LabFlow project in Lesson 8.6 before moving to Caching &amp; CDN in Chapter 9.</span></div>
</div>

<div class="callout warn">
<p><strong>Real incidents &amp; attacker angles — why Chapter 8 discipline matters:</strong> On <strong>cuongthai.com</strong> (Cloudflare -&gt; nginx -&gt; Docker Compose on one 6 GB RAM VPS with Express/Prisma/PostgreSQL/Redis), real operational incidents mirror Chapter 8's lessons: on <strong>18/08/2026</strong> free VPS disk plunged to <code>1.8 GB</code> (<code>no space left on device</code> — exactly what happens when verbose <code>auto_explain min=0</code> or uncapped slow logs dump <code>12.82 MB</code> every 2 seconds onto the PostgreSQL volume); on <strong>06/07/2026</strong> a deploy race left orphan containers (which quietly burn extra PostgreSQL connection-pool slots toward <code>PG 53300</code>); Cloudflare cuts requests past <code>~100–125 s</code> with <code>524</code> (why 30 s <code>pool_timeout</code>, deep <code>OFFSET</code>, and lock queues destroy UX); an overlapping test run once triggered a false LLM error (why isolated runs or Snapshot-Delta matter); and CT Work uses bounded leases + a 60 s heartbeat scanner instead of holding open DB locks across long AI jobs. Publicly, <strong>GitLab.com (31/01/2017)</strong> began with spam load lagging a PostgreSQL replica before an operator deleted the primary data directory and failed backups cost ~6 hours of data; <strong>Cloudflare (18/11/2025)</strong> suffered 5xx outages after a ClickHouse permission change doubled a Bot Management feature file past FL2's 200-feature limit (showing why unbounded query results and missing payload caps break systems); <strong>AWS us-east-1 (07/12/2021)</strong> saw scaling trigger anomalous client connection/network congestion; <strong>Discord (06/03/2023)</strong> cut p99 read/write latency to <code>15 ms</code>/<code>5 ms</code> partly via request coalescing (the same principle as batching hot writes); and <strong>Ticketmaster (15/11/2022)</strong> collapsed under flash-sale surge traffic. <strong>Attacker/security traps:</strong> deep <code>?page=50000</code> OFFSET amplification, uncapped <code>?limit=10000&amp;include=*</code> N+1/over-fetch amplification, PII/token leakage via Prisma <code>e.params</code> or uncapped SQL parameter logs, disk-filling log floods when <code>auto_explain min=0</code> is left on, low-bandwidth Connection Pool Exhaustion DoS, and hot-row lock pinning.</p>
</div>

<h3>Review map by question</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">Q1</span><div class="lz-nbody"><div class="lz-ntitle">EXPLAIN (ANALYZE, BUFFERS), when Seq Scan wins, total_exec_time &amp; pool vs missing index</div><div class="lz-nsub">Missed this? Revisit <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-1-neu-da-hoc-pg">Lesson 8.1</a> (Demos 1–3: 60-row / 77.5% Seq Scan wins, Case D <code>4,503 -&gt; 13</code> pages [<code>346x</code>], Q2 <code>95.6%</code> <code>67.3x</code> TPS vs Q1 <code>1.00x</code>, and <code>pool=4</code> indexed beating <code>pool=64</code> unindexed <code>46.9x</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">Q2</span><div class="lz-nbody"><div class="lz-ntitle">pg_stat_statements total_exec_time vs max_exec_time, slow-log blind spot &amp; Reset vs Snapshot-Delta</div><div class="lz-nsub">Missed this? Revisit <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-2-tim-cham">Lesson 8.2</a> (Demo 1: slow log <code>&gt;=25ms</code> logging <code>0</code> lines of <code>99.1%</code> <code>Q_HOT</code>, Phase 2A stale <code>95.4%</code> trap vs Phase 2B Snapshot-Delta <code>T2-T1</code> <code>328x</code> fewer pages/call &amp; Phase 3 clean reset <code>40.9x</code> TPS).</div></div></div>
<div class="lz-node"><span class="lz-badge">Q3</span><div class="lz-nbody"><div class="lz-ntitle">auto_explain cost under load, safe Prisma/Hibernate slow logs &amp; ORM poolWait vs dbExec</div><div class="lz-nsub">Missed this? Revisit <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-2-tim-cham">Lesson 8.2</a> (Demos 2–3: <code>min=0</code> crashing TPS <code>-76.8%</code>/<code>-92.1%</code> + <code>12.82 MB/2s</code>, no <code>e.params</code> / <code>show-sql: false</code>, normalized <code>/* route=... */</code> comments, and <code>/api/rooms/:id</code> <code>poolWait=7.15 ms</code> vs <code>dbExec=0.21 ms</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">Q4</span><div class="lz-nbody"><div class="lz-ntitle">N+1 under VPC RTT + concurrency, Prisma include/Promise.all &amp; JPA LAZY/JOIN FETCH/HHH90003004</div><div class="lz-nsub">Missed this? Revisit <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-3-n-cong-1">Lesson 8.3</a> (Demo 1: localhost <code>10.6 ms</code> vs 55 req/s +0.5 ms RTT <code>855.8 ms</code> vs Batch IN <code>4.4 ms</code>, Prisma <code>findMany</code> not auto-batched, JPA <code>@ManyToOne</code> default <code>EAGER</code> &amp; <code>HHH90003004</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">Q5</span><div class="lz-nbody"><div class="lz-ntitle">Over-fetching (SELECT *), Cartesian JOIN explosion (174.7x) &amp; AsyncLocalStorage CI guards</div><div class="lz-nsub">Missed this? Revisit <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-3-n-cong-1">Lesson 8.3</a> (Demos 2–3: <code>SELECT *</code> <code>54.2x</code> payload / <code>64.67 MB/s</code>, 2-child Cartesian <code>9,000</code> rows <code>564.32 ms</code> vs 3 batch queries <code>3.23 ms</code>, and <code>AsyncLocalStorage</code> <code>O(1)</code> + payload CI budget tests).</div></div></div>
<div class="lz-node"><span class="lz-badge">Q6</span><div class="lz-nbody"><div class="lz-ntitle">Connection pool sizing curve, explicit container limits, multi-instance PG 53300 &amp; fail-fast timeout</div><div class="lz-nsub">Missed this? Revisit <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-4-pool">Lesson 8.4</a> (Demos 1–2: <code>Pool=24</code> peak <code>16,319.6 RPS</code> vs <code>Pool=120</code> <code>0.0 ms</code> wait trap <code>-21.2%</code> / DB <code>3.9x</code> slower, lazy-pool fake green <code>12/37</code> -&gt; <code>50</code> <code>PG 53300</code>, and <code>pool_timeout=150ms</code> vs <code>2000ms</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">Q7</span><div class="lz-nbody"><div class="lz-ntitle">PgBouncer transaction-mode boundaries &amp; deep OFFSET vs Keyset (created_at,id) / Deferred Join</div><div class="lz-nsub">Missed this? Revisit <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-4-pool">Lesson 8.4</a> (Demo 3: 60 clients -&gt; 10 backends vs <code>idle in transaction</code> <code>156.9x</code> &amp; scan <code>44.2x</code>) and <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-5-phan-trang-khoa">Lesson 8.5</a> (Demo 1: Keyset <code>22.5x</code> RPS / <code>4.0</code> vs <code>7,020</code> pg, Deferred Join, dropping <code>count(*)</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">Q8</span><div class="lz-nbody"><div class="lz-ntitle">Hot-row contention, lock_timeout blind spot vs statement_timeout, live lock tree, HOT &amp; write scaling</div><div class="lz-nsub">Missed this? Revisit <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-5-phan-trang-khoa">Lesson 8.5</a> (Demos 2–3: 20 ms tx work <code>-1,294.6x</code> RPS, <code>lock_timeout=80ms</code> <code>0</code> <code>55P03</code> vs <code>statement_timeout</code> <code>311</code> <code>57014</code>, root blocker <code>blocked_by={}</code> <code>pid 54624</code>, <code>99.8%</code> HOT, and 16 PG shards vs Redis <code>INCR</code>+Lua vs queue+<code>UNNEST</code>).</div></div></div>
</div>

<div class="pitfall co-tieu-de">
<p><strong>Trap — Reaching for infrastructure knobs instead of fixing the query or transaction.</strong> Four recurring illusions burn hours on PostgreSQL incidents: (1) cranking connection pools up to <code>120</code> to chase <code>0.0 ms</code> wait (actually slowing DB execution <code>3.9x</code> and dropping RPS <code>21.2%</code> — and blowing past <code>max_connections - superuser_reserved_connections</code> into <code>PG 53300</code> once multiple pods or rolling deploys overlap); (2) dropping PgBouncer in front of slow full-table scans or <code>idle in transaction</code> code (still inflating <code>p95</code> <code>44.2x</code>–<code>156.9x</code>); (3) assuming "1 SQL JOIN is always better than 3 queries" and silencing Hibernate's <code>MultipleBagFetchException</code> with <code>Set</code> (triggering a <code>9,000</code>-row Cartesian explosion <code>174.7x</code> slower than 3 batch queries); and (4) putting <code>enable_seqscan=off</code> or a B-tree index on a hot counter column (hurting 1-page/low-selectivity scans and destroying <code>99.8%</code> HOT updates).</p>
</div>

<div class="pitfall co-tieu-de">
<p><strong>Trap — Misreading diagnostics and opening production logging/lock hazards.</strong> Four diagnostic mistakes make incidents worse: (1) trusting slow logs (<code>&gt;= 25 ms</code>) or <code>max_exec_time DESC</code> while a <code>9.59 ms</code> high-frequency query burns <code>99.1%</code> of DB time, or reading <code>pg_stat_statements</code> after a fix without Snapshot-Delta / isolated reset (or calling global reset on shared production); (2) leaving <code>auto_explain.log_min_duration=0</code> on (<code>-76.8%</code> to <code>-92.1%</code> TPS and <code>12.82 MB/2s</code> disk flood) or dumping Prisma <code>e.params</code> (PII/token leak) and Spring <code>show-sql: true</code>; (3) expecting <code>lock_timeout='80ms'</code> alone to stop a hot-row queue whose predecessors commit every 20 ms (the timer resets every <code>ctid</code> hop — pair it with <code>statement_timeout</code> and <code>idle_in_transaction_session_timeout</code>); and (4) terminating a middle lock victim (<code>pid 54625</code>) instead of tracing <code>pg_blocking_pids()</code> to the root blocker with <code>blocked_by={}</code> (<code>pid 54624</code>).</p>
</div>

<h3>Where to go next</h3>
<p>Score 7/8 or higher and you have mastered diagnosing and optimizing PostgreSQL under load from <code>EXPLAIN BUFFERS</code> and <code>pg_stat_statements</code> down to ORM fetch plans, connection pools, keyset pagination, and hot-row write scaling — apply everything end-to-end in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-6-lab">8.6 — Lab 8 &amp; Milestone 8</a>, then move straight into the next big performance lever in Chapter 9: <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-1-tang-cache">9.1 — Where to cache: browser, CDN, nginx, application, database</a>. Preparing for backend or SQL interviews? Pair this chapter with the <a href="/roadmap/backend">Backend Roadmap</a> and <a href="/roadmap/sql">SQL Roadmap</a>. If you score below 6/8, read the explanation for every missed question, revisit the matching lesson in the review map above, and retake the quiz.</p>
<p><strong>Cross-course foundations connected to Chapter 8:</strong></p>
<ul>
<li><strong>PostgreSQL indexing, EXPLAIN, MVCC, locks, pools &amp; monitoring:</strong> <a href="/courses/postgresql/learn?lessonSlug=postgresql-9-1-chi-muc-la-gi">PostgreSQL 9.1</a>, <a href="/courses/postgresql/learn?lessonSlug=postgresql-9-3-khong-dung-selectivity-partial">PostgreSQL 9.3</a>, <a href="/courses/postgresql/learn?lessonSlug=postgresql-10-1-doc-explain">PostgreSQL 10.1</a>, <a href="/courses/postgresql/learn?lessonSlug=postgresql-10-4-buffers-tinh-chinh">PostgreSQL 10.4</a>, <a href="/courses/postgresql/learn?lessonSlug=postgresql-11-2-mvcc">PostgreSQL 11.2</a>, <a href="/courses/postgresql/learn?lessonSlug=postgresql-11-4-khoa-deadlock">PostgreSQL 11.4</a>, <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-1-gia-ket-noi">PostgreSQL 14.1</a>, <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-2-pool-pgbouncer">PostgreSQL 14.2</a>, <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-3-vacuum-bloat">PostgreSQL 14.3</a>, and <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-4-giam-sat">PostgreSQL 14.4</a>.</li>
<li><strong>Prisma ORM, Spring Boot JPA &amp; Node.js database access:</strong> <a href="/courses/prisma-orm/learn?lessonSlug=pr-4-2-select-include">Prisma 4.2</a>, <a href="/courses/prisma-orm/learn?lessonSlug=pr-5-3-sap-xep-phan-trang">Prisma 5.3</a>, <a href="/courses/prisma-orm/learn?lessonSlug=pr-7-3-khoa">Prisma 7.3</a>, <a href="/courses/prisma-orm/learn?lessonSlug=pr-9-2-n-cong-1">Prisma 9.2</a>, <a href="/courses/prisma-orm/learn?lessonSlug=pr-9-4-connection-pool">Prisma 9.4</a>, <a href="/courses/spring-boot/learn?lessonSlug=sb-4-2-dto">Spring Boot 4.2</a>, <a href="/courses/spring-boot/learn?lessonSlug=sb-7-1-n-cong-1">Spring Boot 7.1</a>, <a href="/courses/spring-boot/learn?lessonSlug=sb-7-2-lazy-eager">Spring Boot 7.2</a>, <a href="/courses/spring-boot/learn?lessonSlug=sb-7-5-khoa-lac-quan">Spring Boot 7.5</a>, <a href="/courses/spring-boot/learn?lessonSlug=sb-16-1-hikari-pool">Spring Boot 16.1</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-7-1-ket-noi-va-pool">Node.js 7.1</a>, and <a href="/courses/nodejs/learn?lessonSlug=nodejs-7-4-quan-he-va-n-plus-1">Node.js 7.4</a>.</li>
<li><strong>API pagination, slow query logs, debugging, testing &amp; security:</strong> <a href="/courses/api-design/learn?lessonSlug=api-3-1-offset">API Design 3.1</a>, <a href="/courses/api-design/learn?lessonSlug=api-3-2-cursor">API Design 3.2</a>, <a href="/courses/api-design/learn?lessonSlug=api-3-4-sap-xep">API Design 3.4</a>, <a href="/courses/api-design/learn?lessonSlug=api-12-2-xay-dung">API Design 12.3</a>, <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-12-2-slow-query">Logs 12.2</a>, <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-7-1-sql-that">Debugging 7.1</a>, <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-7-3-cham">Debugging 7.3</a>, <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-7-4-khoa">Debugging 7.4</a>, <a href="/courses/testing/learn?lessonSlug=tst-4-3-testcontainers">Testing 4.3</a>, and <a href="/courses/web-security">Web Security</a>.</li>
<li><strong>Upcoming tracks you will study in depth later:</strong> asynchronous workers &amp; write queues (<a href="/courses/background-jobs">/courses/background-jobs</a>), event streaming (<a href="/courses/kafka">/courses/kafka</a>), connection-storm &amp; L7 DoS defense (<a href="/courses/ddos-protection">/courses/ddos-protection</a>), and large-scale connection &amp; peak-traffic operations (<a href="/courses/van-hanh-he-thong-lon">/courses/van-hanh-he-thong-lon</a>, <a href="/courses/kubernetes">/courses/kubernetes</a>).</li>
</ul>

<a class="link-card" href="https://www.postgresql.org/docs/current/pgstatstatements.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Docs — pg_stat_statements</span><span class="lc-sub">Official reference for total_exec_time, shared_blks_hit/read, pg_stat_statements_reset(), and query normalization under load.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Official Documentation</span><span class="lc-sub">Authoritative manuals for Using EXPLAIN (BUFFERS), auto_explain, pg_locks, pg_stat_activity, HOT updates, and timeout parameters.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/pgbench.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Docs — pgbench</span><span class="lc-sub">Official guide to running reproducible mixed-workload SQL benchmarks with custom scripts and weighted transactions.</span></span>
</a>
<a class="link-card" href="https://github.com/brettwooldridge/HikariCP/wiki/About-Pool-Sizing" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">HikariCP Wiki — About Pool Sizing</span><span class="lc-sub">Classic explanation of why small database connection pools outperform oversized pools and how to use the heuristic as a starting point for measurement.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation</span><span class="lc-sub">Official reference for atomic INCR, Lua scripts, and list/stream queues used to absorb hot-row write bursts before flushing to PostgreSQL.</span></span>
</a>
<a class="link-card" href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Discord Engineering — How Discord Stores Trillions of Messages</span><span class="lc-sub">Real-world production case study showing how request coalescing and database architecture cut read/write p99 latency dramatically.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 8 · Bài 8.7 · Kiểm tra Chương 8</span>
<h2>Kiểm tra năng lực chẩn đoán và tối ưu PostgreSQL dưới tải trước khi sang Chương 9</h2>
<p class="lead">Tám câu hỏi tình huống trong 20 phút phủ trọn mọi bài dạy của Chương 8 — từ đọc <code>EXPLAIN (ANALYZE, BUFFERS)</code> theo số trang 8 KB (đơn vị đọc/ghi bộ đệm của PostgreSQL), biết lúc nào <code>Seq Scan</code> (quét tuần tự cả bảng) thực sự thắng, và chứng minh vì sao tăng cỡ connection pool (bể kết nối tái sử dụng) không cứu được truy vấn thiếu chỉ mục; xếp <code>pg_stat_statements</code> (bảng thống kê tích luỹ truy vấn) theo <code>total_exec_time</code> (tổng thời gian thực thi) thay vì <code>max_exec_time</code> (lần chậm nhất), cô lập số đo bằng reset vs Snapshot-Delta (<code>T2 - T1</code> — chụp trước/sau rồi trừ), đo chi phí thật của <code>auto_explain</code> (tự động ghi kế hoạch truy vấn chậm) dưới tải, và nối log chậm ORM (<code>poolWait</code> — chờ mượn kết nối vs <code>dbExec</code> — thời gian DB chạy) với PostgreSQL; triệt truy vấn N+1, nạp thừa (over-fetching) và vụ nổ tích Đề-các (Cartesian product) trong Prisma/JPA kèm chốt chặn CI đếm số câu SQL <code>O(1)</code> + trần payload bằng <code>AsyncLocalStorage</code> (bộ nhớ ngữ cảnh theo từng request); định cỡ connection pool bằng phép đo trong khung <code>max_connections - superuser_reserved_connections</code> (cộng suất dự phòng deploy cuốn chiếu và <code>pool_timeout</code> thất bại nhanh) cùng ranh giới chỗ PgBouncer chế độ transaction thắng vs thua; cho tới thay phân trang <code>OFFSET</code> sâu bằng Keyset pagination (phân trang theo khoá con trỏ) hay Deferred Join (truy vấn ID trước rồi mới lấy cột), truy cây khoá sống bằng <code>pg_stat_activity</code> + <code>pg_locks</code> + <code>pg_blocking_pids()</code>, ghép <code>lock_timeout</code> với <code>statement_timeout</code>, giữ HOT update (cập nhật tại chỗ trong trang heap không sửa index), và giải cứu dòng nóng bằng chia shard PG, gom ghi Redis hay hàng đợi worker. Lưu ý: mọi số đo trích trong bản đồ ôn, hộp bẫy và câu hỏi đều lấy nguyên văn từ Bài 8.1–8.5 chạy thật trên PostgreSQL <code>14.19</code>, Redis <code>8.2.2</code> và Node.js <code>v26.8.1</code> ở máy soạn macOS arm64 (một lần chạy cục bộ; các đoạn cấu hình Prisma, Spring Boot/Hibernate và <code>pgbouncer.ini</code> chỉ là minh hoạ) — hãy dùng để rèn phản xạ chẩn đoán, còn trên staging thật con số tuyệt đối sẽ khác.</p>

<div class="callout ok">
<p><strong>Mục tiêu: đạt từ 7/8 trở lên.</strong> Hai phản xạ làm việc với cơ sở dữ liệu dưới tải phân tách kỹ sư backend/SRE bài bản với người chỉ biết vặn to pool hay gắn index bừa bãi: (1) <em>đo tổng gánh nặng DB và tách rõ từng tầng trước khi đụng nút vặn cấu hình</em> — đọc số trang 8 KB trong <code>BUFFERS</code> thay vì tin một con số <code>Execution Time</code> nhiễu, xếp <code>pg_stat_statements</code> theo <code>total_exec_time</code> (không tin slow log hay <code>max_exec_time</code>), dùng Snapshot-Delta trên DB dùng chung thay vì gọi reset toàn cục, tách <code>poolWait</code> phía app khỏi <code>dbExec</code> phía DB, và soi <code>pg_stat_activity</code> + <code>pg_blocking_pids()</code> cho truy vấn đang treo/bị khoá; và (2) <em>sửa cách gọi SQL và phạm vi giao dịch TRƯỚC khi mở rộng hạ tầng</em> — cả pool 120 kết nối lẫn PgBouncer đều không cứu nổi một câu quét thiếu index, một route N+1 bắn 101 SQL, một trang <code>OFFSET 200.000</code>, một câu JOIN tích Đề-các 9.000 dòng, hay 20 ms gọi API ngoài nằm kẹt trong <code>BEGIN..COMMIT</code> trên một dòng nóng.</p>
</div>

<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi đọc được <code>EXPLAIN (ANALYZE, BUFFERS)</code> theo trang 8 KB (<code>shared hit</code> / <code>read</code> / <code>temp</code>), giải thích được vì sao <code>Seq Scan</code> thắng index trên bảng 1 trang và bộ lọc độ chọn lọc thấp (~77,5%), không bao giờ đặt <code>enable_seqscan=off</code> trên production, xếp ưu tiên theo <code>total_exec_time</code> + số trang, và chứng minh được tăng pool <code>4 -&gt; 64</code> không cứu nổi truy vấn thiếu index (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-1-neu-da-hoc-pg">Bài 8.1</a>).</li>
<li>Tôi bắt được nhóm truy vấn gọi dày đặc lọt dưới ngưỡng <code>log_min_duration_statement</code> bằng <code>pg_stat_statements</code>, phân biệt lúc nào gọi <code>pg_stat_statements_reset()</code> (lab cô lập) với lúc nào bắt buộc dùng Snapshot-Delta <code>T2 - T1</code> (staging/prod dùng chung), đặt <code>auto_explain</code> an toàn (<code>min &gt;= 50ms</code>, <code>sample_rate &lt;= 0.1</code>, <code>log_timing=off</code> — cấm <code>min=0</code>), và nối <code>poolWait</code> vs <code>dbExec</code> phía ORM mà không làm lộ PII trong <code>e.params</code> hay bật <code>show-sql</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-2-tim-cham">Bài 8.2</a>).</li>
<li>Tôi nhận ra N+1 ẩn sau độ trễ localhost thấp, chọn đúng công cụ giữa Prisma <code>include</code>/<code>select</code> và JPA <code>LAZY</code> / <code>JOIN FETCH</code> / <code>@EntityGraph</code> / <code>@BatchSize</code> (tránh <code>FetchType.EAGER</code> toàn cục và cảnh báo <code>HHH90003004</code>), bắt được lỗi nạp thừa (<code>SELECT *</code>) cùng vụ nổ tích Đề-các hai bảng con (<code>3</code> câu batch thắng <code>1</code> câu JOIN tới <code>174,7×</code>), và viết được chốt chặn CI bằng <code>AsyncLocalStorage</code> kiểm cả số câu SQL <code>O(1)</code> lẫn trần payload (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-3-n-cong-1">Bài 8.3</a>).</li>
<li>Tôi biết quét cỡ connection pool để tìm đỉnh đo thật thay vì đuổi theo mức chờ pool <code>0,0 ms</code>, luôn khai báo tường minh <code>connection_limit</code> / <code>maximumPoolSize</code> (tránh bẫy đọc nhầm CPU host trong Docker), tính đúng phép nhân <code>số instance × pool + worker + 2× deploy cuốn chiếu &lt;= max_connections - superuser_reserved_connections</code> kèm <code>pool_timeout</code> thất bại nhanh, và nắm rõ ranh giới chỗ PgBouncer chế độ transaction cứu được vs bất lực (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-4-pool">Bài 8.4</a>).</li>
<li>Tôi thay được <code>OFFSET</code> sâu bằng Keyset pagination dùng cặp khoá phá hoà <code>(created_at, id)</code> (hoặc Deferred Join + trần số trang + bỏ <code>SELECT count(*)</code> mỗi cú bấm), truy được kẻ chặn gốc (<code>blocked_by={}</code>) qua <code>pg_stat_activity</code> + <code>pg_locks</code> + <code>pg_blocking_pids()</code>, ghép đủ <code>lock_timeout</code> + <code>statement_timeout</code> + <code>idle_in_transaction_session_timeout</code>, giữ tỉ lệ HOT update cao (<code>fillfactor=80</code>, cột đếm không index), và chọn đúng giữa chia shard PG, gom ghi Redis <code>INCR</code>+Lua và hàng đợi Redis+<code>UNNEST</code> theo độ bền dữ liệu (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-5-phan-trang-khoa">Bài 8.5</a>).</li>
</ul>

<h3>Bảng tra cứu tín hiệu, mã lỗi &amp; dấu vân tay Chương 8</h3>
<table>
<thead><tr><th>Tín hiệu / Mã lỗi / Cấu hình</th><th>Ý nghĩa &amp; bẫy cần nhớ trong Chương 8</th></tr></thead>
<tbody>
<tr><td><code>EXPLAIN (ANALYZE, BUFFERS)</code> &amp; trang 8 KB</td><td><code>shared hit + read + temp</code> ổn định dưới tải, khác với <code>Execution Time</code> hay nhiễu. Bảng nhỏ 1 trang và bộ lọc khớp ~77,5% chọn <code>Seq Scan</code> là đúng (cấm <code>enable_seqscan=off</code> trên prod); còn truy vấn độ chọn lọc cao có <code>Rows Removed by Filter</code> lớn (<code>179.985</code>) cần composite index (<code>4.503 -&gt; 13</code> trang, giảm <code>346×</code>).</td></tr>
<tr><td><code>pg_stat_statements</code>: Reset vs Snapshot-Delta</td><td>Luôn xếp theo <code>total_exec_time DESC</code> + số trang, CẤM xếp theo <code>max_exec_time DESC</code>. Chỉ gọi <code>pg_stat_statements_reset()</code> trên DB lab/staging cô lập; trên staging/prod dùng chung chụp Snapshot <code>T1</code>, <code>T2</code> rồi lấy hiệu <code>T2 - T1</code>. Nhớ nó chỉ ghi câu <em>đã chạy xong</em> (câu đang treo soi <code>pg_stat_activity</code>).</td></tr>
<tr><td><code>auto_explain</code> &amp; Log chậm ORM</td><td><code>log_min_duration=0</code> đánh tụt TPS từ <code>76,8%</code> (<code>timing=off</code>, <code>12,82 MB/2s</code>) tới <code>92,1%</code> (<code>timing=on</code>)! Mức an toàn prod: <code>min &gt;= 50ms</code>, <code>sample_rate &lt;= 0.1</code>, <code>log_analyze=on</code>, <code>log_buffers=on</code>, <code>log_timing=off</code>. Cấm in Prisma <code>e.params</code> (lộ PII) hay Spring <code>show-sql: true</code>; chú thích <code>/* route=... rid=... */</code> vẫn gom gọn trong <code>pg_stat_statements</code>.</td></tr>
<tr><td><code>poolWait</code> vs <code>dbExec</code></td><td>Khi log ORM báo <code>/api/rooms/:id</code> mất <code>7,36 ms</code> còn <code>pg_stat_statements</code> phía DB báo <code>0,00 ms</code>, tách bộ đếm sẽ lộ <code>poolWait=7,15 ms</code> vs <code>dbExec=0,21 ms</code> — chứng tỏ route nặng khác (<code>/api/bookings/my</code> chiếm <code>90,7%</code>) đang chiếm cạn pool.</td></tr>
<tr><td>N+1, <code>HHH90003004</code> &amp; Tích Đề-các</td><td>N+1 trông nhanh ở localhost 0 ms RTT (<code>10,6 ms</code>) nhưng nổ <code>p95=855,8 ms</code> ở 55 req/s kèm +0,5 ms RTT VPC. Trong Prisma, <code>Promise.all(findMany)</code> KHÔNG tự gom lô. Trong JPA, <code>@ManyToOne</code> mặc định là <code>EAGER</code>, còn <code>JOIN FETCH</code> bảng con 1-nhiều + phân trang sinh <code>HHH90003004</code> (phân trang trên RAM). JOIN 2 bảng con 1-nhiều gây nổ tích Đề-các (<code>9.000</code> dòng, <code>564,32 ms</code> vs tách <code>3</code> câu batch <code>3,23 ms</code> = nhanh <code>174,7×</code>!).</td></tr>
<tr><td>Chốt chặn CI <code>AsyncLocalStorage</code></td><td>Cấm dùng biến đếm SQL toàn cục trong Node.js (các <code>await</code> đồng thời xen kẽ nhau). Cô lập từng request bằng <code>AsyncLocalStorage</code>, kiểm <code>SQL &lt;= trần</code>, kiểm tính bất biến <code>O(1)</code> giữa <code>limit=5</code> và <code>limit=50</code>, VÀ kiểm trần byte payload (bắt phình <code>54,2×</code> của <code>SELECT *</code> dù chỉ có 2 SQL).</td></tr>
<tr><td><code>PG 53300</code> &amp; Đường cong cỡ pool</td><td><code>PG 53300</code> = hết suất kết nối dành cho role thường. Luôn trừ <code>superuser_reserved_connections</code> (mặc định 3) và chừa suất cho deploy cuốn chiếu. Đẩy pool lên mức chờ <code>0,0 ms</code> (<code>Pool=120</code>) làm DB exec chậm <code>3,9×</code> và tụt <code>21,2%</code> RPS so với đỉnh <code>Pool=24</code>. Khai báo tường minh cỡ pool và đặt <code>pool_timeout</code> ngắn (không để mặc định 30 giây của HikariCP).</td></tr>
<tr><td>PgBouncer <code>pool_mode = transaction</code></td><td>Rất mạnh khi nhiều pod/worker phân tán giữ kết nối nhàn rỗi (60 client -&gt; 10 tiến trình PG, 0 lỗi <code>53300</code>, <code>p95=0,89 ms</code>). Bất lực trước <code>idle in transaction</code> (<code>150 ms</code> ghim cứng 10 kết nối -&gt; p95 phình <code>156,9×</code>) hay bão hoà CPU do quét toàn bảng (p95 phình <code>44,2×</code>). Trên 1 VPS chỉ có 1 app container thường chưa cần dựng.</td></tr>
<tr><td><code>OFFSET</code> vs Keyset vs Deferred Join</td><td><code>OFFSET 200.000</code> đọc bỏ <code>7.020</code> trang (<code>478,9 RPS</code>); Keyset dùng cặp khoá phá hoà <code>(created_at, id)</code> chỉ chạm <code>4,0</code> trang (<code>10.782,0 RPS</code> = <code>22,5×</code>). Chỉ dùng Deferred Join (<code>850,1</code> trang, <code>1,7×</code>) + trần số trang tối đa khi UI bắt buộc nhảy số trang; thay <code>SELECT count(*)</code> mỗi cú bấm (<code>31,24 ms</code>) bằng <code>LIMIT+1</code> hoặc <code>pg_class.reltuples</code>.</td></tr>
<tr><td><code>PG 55P03</code>, <code>PG 57014</code>, <code>pg_blocking_pids()</code> &amp; HOT</td><td><code>lock_timeout</code> (<code>55P03</code>) bắt 1 kẻ chặn lâu và bảo vệ DDL migration, nhưng có điểm mù trên hàng đợi dòng nóng khi phiên trước commit đều mỗi <code>20 ms &lt; 80 ms</code> (đồng hồ đặt lại theo từng bước nhảy <code>ctid</code>!) — phải ghép với <code>statement_timeout</code> (<code>57014</code>) và <code>idle_in_transaction_session_timeout</code>. Luôn truy về kẻ chặn gốc (<code>blocked_by={}</code>). Giữ cột đếm nóng không index + <code>fillfactor=80</code> (<code>99,8%</code> HOT update).</td></tr>
</tbody>
</table>

<div class="callout ok">
<p><strong>Phỏng vấn viên sẽ hỏi — và ở công ty thật làm thế nào:</strong></p>
<ul>
<li><em>"CPU cơ sở dữ liệu chạm 100%, nhưng slow query log (ngưỡng 200 ms) trống trơn — bạn tìm thủ phạm bằng cách nào?"</em> — Không bao giờ chỉ dựa vào slow log; truy vấn 10–25 ms gọi dày đặc ("chết vì nghìn vết cắt nhỏ") có thể ngốn 99% thời gian DB mà ghi đúng 0 dòng log chậm. Truy vấn <code>pg_stat_statements</code> xếp theo <code>total_exec_time DESC</code> (cùng <code>shared_blks_hit + shared_blks_read</code>) bằng Snapshot-Delta 1–5 phút (<code>T2 - T1</code>) để không dính số tích luỹ cũ, soi thêm <code>pg_stat_activity</code> cho câu đang treo chưa kịp vào <code>pg_stat_statements</code>, rồi mới chạy <code>EXPLAIN (ANALYZE, BUFFERS)</code> trên thủ phạm #1.</li>
<li><em>"API bị chậm lúc flash sale, nhóm nâng <code>connection_limit</code> của Prisma từ 10 lên 100 trên cả 4 pod — giờ vừa nổ lỗi vừa chậm hơn nữa. Vì sao?"</em> — Hai lỗi chồng nhau: (1) <code>4 × 100 = 400</code> vượt trần <code>max_connections - superuser_reserved_connections</code> nên gặp đột biến là nổ <code>PG 53300</code> (dù lúc tải vắng pool mở lười báo "xanh giả"); và (2) kể cả DB cho mở 400 kết nối, tranh chấp CPU và khoá nội bộ trong PostgreSQL làm từng truy vấn chậm đi (Demo 1: <code>Pool=120</code> làm DB exec chậm <code>3,9×</code>, RPS tụt <code>21,2%</code>). Phải sửa truy vấn chậm trước, khống chế cỡ pool mỗi pod sao cho tổng + 2× deploy cuốn chiếu nằm gọn trong suất khả dụng, đặt <code>pool_timeout</code> ngắn để thất bại nhanh, và chỉ thêm PgBouncer chế độ transaction khi số pod phình lớn.</li>
<li><em>"Nhóm đã sửa lỗi N+1 trong Prisma/JPA xuống còn đúng 1 câu SQL JOIN, nhưng dưới tải p95 lại vọt lên 560 ms — sao 1 câu SQL lại chậm hơn 3 câu?"</em> — Hai cái bẫy kinh điển: (1) JOIN hai bảng con 1-nhiều nhân dòng thành tích Đề-các (<code>50 × 12 × 15 = 9.000</code> dòng so với <code>1.400</code> dòng khi tách 3 câu batch — chậm hơn <code>174,7×</code> ở Demo 2!); và (2) kết hợp <code>JOIN FETCH</code> bảng con 1-nhiều với phân trang trong Hibernate sinh cảnh báo <code>HHH90003004</code>, kéo cả bảng lên RAM JVM rồi mới cắt trang. Hãy tách thành các câu batch độc lập (hoặc phân trang 2 bước theo ID + <code>@BatchSize</code>), chỉ chọn đúng cột cần dùng (tránh phình <code>54,2×</code> do <code>SELECT *</code>), và khoá chặt bằng test CI <code>AsyncLocalStorage</code> kiểm cả số câu SQL lẫn kích thước payload.</li>
<li><em>"Endpoint đếm lượt xem / check-in phòng lab tụt còn 40 RPS dù CPU PostgreSQL mới 15% và nhóm đã đặt <code>lock_timeout='80ms'</code> — chuyện gì đang xảy ra và sửa thế nào?"</em> — Tranh chấp tuần tự trên một dòng nóng trong PostgreSQL: một dòng chỉ cho đúng 1 giao dịch cập nhật tại một thời điểm, nên 20 ms việc trong <code>BEGIN..COMMIT</code> khoá trần ở <code>1.000 / 20 = 50 RPS</code> bất chấp bao nhiêu nhân CPU, còn <code>lock_timeout='80ms'</code> bị đặt lại ở mỗi bước nhảy phiên bản dòng (<code>ctid</code>) ~20 ms nên không cắt nổi hàng đợi! Hãy soi <code>pg_stat_activity</code> + <code>pg_locks</code> + <code>pg_blocking_pids()</code> tìm kẻ chặn gốc, đưa việc ngoài DB ra khỏi giao dịch, ghép đủ <code>lock_timeout</code> + <code>statement_timeout</code> + <code>idle_in_transaction_session_timeout</code>, bỏ index khỏi cột đếm kèm <code>fillfactor=80</code> (giữ HOT update), và chọn mẫu mở rộng ghi theo độ bền: 16 shard PG (ACID chặt), Redis <code>INCR</code> + Lua xả định kỳ (bộ đếm chịu mất cửa sổ ngắn), hoặc hàng đợi Redis + worker <code>UNNEST</code> (sự kiện riêng chạy nền).</li>
</ul>
<p><strong>Ở công ty thật làm thế nào:</strong> Đội vận hành PostgreSQL bật sẵn <code>pg_stat_statements</code>, <code>auto_explain</code> có ngưỡng và lấy mẫu (<code>log_timing=off</code>) cùng <code>log_lock_waits=on</code>; lọc sạch tham số nhạy cảm khỏi log app/DB; cài chốt chặn CI đếm SQL <code>O(1)</code> + trần payload bằng <code>AsyncLocalStorage</code> hoặc <code>datasource-proxy</code>; lập bảng ngân sách kết nối chính thức (có tính 2× deploy cuốn chiếu và <code>superuser_reserved_connections</code>) kèm <code>application_name</code> và timeout thất bại nhanh; bắt buộc đặt <code>lock_timeout</code> cho mọi migration DDL <code>ALTER TABLE</code>; bơm dữ liệu staging đủ lớn để planner chọn kế hoạch giống production; và nghiệm thu từng thay đổi index/pool bằng báo cáo trước–sau có Snapshot-Delta + số đo k6.</p>
</div>

<h3>Mạch Chương 8 nhìn một lượt</h3>
<p>Hãy hình dung PostgreSQL là gian bếp trung tâm của quán phở: bước đầu bạn học đếm số bát phải rửa thật (trang 8 KB trong <code>BUFFERS</code>) thay vì tin một lần bấm giờ may mắn, hiểu lúc nào quét thẳng kho (<code>Seq Scan</code>) nhanh hơn tra sổ mục lục, và thấy rõ thuê thêm 64 người bưng bê không cứu nổi đầu bếp thiếu chỉ mục gia vị (<strong>8.1 EXPLAIN, BUFFERS &amp; Pool vs Index</strong>); tiếp đó bạn treo bảng đếm món (<code>pg_stat_statements</code>) xếp theo <em>tổng</em> phút chiếm bếp chứ không theo một đơn VIP hiếm gặp, biết chụp ảnh bảng trước/sau để trừ mà không xoá sạch bảng chung của cả quán, không bật máy quay từng nhát dao (<code>auto_explain min=0</code>), và kiểm tra xem món nhanh bị chậm thật hay chỉ đang đứng đợi trống bếp (<code>poolWait</code> vs <code>dbExec</code>) (<strong>8.2 Tìm truy vấn chậm</strong>); sang bài ba bạn chấm dứt cảnh nhân viên chạy 101 chuyến lặt vặt cho một bàn (N+1), ngừng bê cả kho lên khay (<code>SELECT *</code>) hay nhân hai đĩa rau thành 9.000 đĩa trùng (tích Đề-các), và đặt máy đếm lượt ra vào tự động ngay cửa bếp trong CI (<strong>8.3 N+1 &amp; Nạp thừa</strong>); kế tiếp bạn đo đúng số bếp tối ưu để đầu bếp không chen nhau đổ nồi, tính phép nhân 4 chi nhánh × 12 bếp không vượt quá 37 đầu ga của toà nhà (<code>PG 53300</code>), và chỉ đặt điều phối viên chia bếp theo từng lượt nấu (PgBouncer) khi có quá nhiều chi nhánh thỉnh thoảng ghé bếp (<strong>8.4 Chọn cỡ pool &amp; PgBouncer</strong>); cuối cùng bạn thôi trò đếm vứt 200.000 phiếu cũ chỉ để lấy phiếu #200.001 (<code>OFFSET</code> -&gt; Keyset), tìm đúng vị khách đang ôm quầy thu ngân làm tắc cả hàng (<code>pg_blocking_pids()</code>), rồi mở 16 quầy tính tiền, ghi nháp lượt đếm rẻ tiền lên sổ Redis hay bỏ đơn vào hàng đợi nhân viên xử lý theo lô (<strong>8.5 Phân trang, Khoá &amp; Tranh chấp ghi</strong>) trước khi gom toàn bộ vào <strong>8.6 Lab 8</strong>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1. Bài 8.1</span><span class="lz-t">EXPLAIN, BUFFERS &amp; Pool</span><span class="lz-d">Đếm trang 8 KB, biết khi nào Seq Scan thắng (bảng nhỏ/chọn lọc thấp), xếp theo total_exec_time (67,3×), sửa index trước khi tăng pool (46,9×).</span></div>
<div class="lz-step"><span class="lz-k">2. Bài 8.2</span><span class="lz-t">Truy vấn chậm dưới tải</span><span class="lz-d">total_exec_time vs max_exec_time &amp; điểm mù slow log, Reset vs Snapshot-Delta (T2-T1), chi phí auto_explain (-92,1% ở min=0), nối ORM poolWait vs dbExec.</span></div>
<div class="lz-step"><span class="lz-k">3. Bài 8.3</span><span class="lz-t">N+1, Nạp thừa &amp; CI</span><span class="lz-d">RTT mạng VPC lật mặt N+1 (855,8 ms), luật Prisma/JPA (LAZY, HHH90003004), tích Đề-các (chậm 174,7× so với 3 batch), chốt CI AsyncLocalStorage.</span></div>
<div class="lz-step"><span class="lz-k">4. Bài 8.4</span><span class="lz-t">Cỡ Pool &amp; PgBouncer</span><span class="lz-d">Quét tìm đỉnh đo thật (Pool=24 vs Pool=120 -21,2%), khai báo tường minh, phép nhân PG 53300 + timeout nhanh, và ranh giới PgBouncer.</span></div>
<div class="lz-step"><span class="lz-k">5. Bài 8.5</span><span class="lz-t">Phân trang &amp; Khoá nóng</span><span class="lz-d">Keyset (created_at,id) thắng OFFSET 22,5×, pg_locks + pg_blocking_pids(), lock_timeout + statement_timeout, 99,8% HOT, và shard PG / Redis / hàng đợi.</span></div>
<div class="lz-step"><span class="lz-k">6. Tiếp: Lab 8</span><span class="lz-t">Lab 8 &amp; Mốc dự án 8</span><span class="lz-d">Áp trọn 5 kỹ năng PostgreSQL vào dự án LabFlow ở Bài 8.6 trước khi chuyển sang tầng Cache &amp; CDN ở Chương 9.</span></div>
</div>

<div class="callout warn">
<p><strong>Sự cố thật &amp; góc kẻ xấu — vì sao kỷ luật Chương 8 sống còn:</strong> Trên <strong>cuongthai.com</strong> (Cloudflare -&gt; nginx -&gt; Docker Compose trên một VPS 6 GB RAM chạy Express/Prisma/PostgreSQL/Redis), nhiều sự cố thật chạm đúng bài học Chương 8: ngày <strong>18/08/2026</strong> đĩa VPS tụt còn <code>1,8 GB</code> (<code>no space left on device</code> — đúng thảm hoạ xảy ra nếu để <code>auto_explain min=0</code> hay slow log xả <code>12,82 MB</code> mỗi 2 giây lên ổ chứa PostgreSQL); ngày <strong>06/07/2026</strong> hai tiến trình deploy đua nhau để lại container mồ côi (âm thầm ăn thêm suất kết nối đẩy DB về sát <code>PG 53300</code>); Cloudflare cắt request quá <code>~100–125 giây</code> với lỗi <code>524</code> (lý do <code>pool_timeout</code> 30 giây, <code>OFFSET</code> sâu và hàng đợi khoá giết trải nghiệm); một phép đo chạy chồng từng tạo lỗi giả tưởng hỏng model LLM (lý do cần cô lập lần đo hoặc dùng Snapshot-Delta); và CT Work dùng cơ chế thuê việc có hạn (lease) + bộ quét heartbeat 60 giây thay vì giữ khoá CSDL mở suốt lúc chạy AI. Ở hệ thống lớn công khai, <strong>GitLab.com (31/01/2017)</strong> khởi phát từ tải spam làm bản sao PostgreSQL trễ, dẫn tới thao tác xoá nhầm thư mục máy chính và hỏng sao lưu mất ~6 giờ dữ liệu; <strong>Cloudflare (18/11/2025)</strong> gặp lỗi 5xx sau khi đổi quyền ClickHouse làm tệp feature Bot Management phình gấp đôi vượt trần 200 feature của proxy FL2 (bài học về giới hạn kích thước kết quả truy vấn); <strong>AWS us-east-1 (07/12/2021)</strong> ghi nhận đợt tự tăng dung lượng kích hoạt nghẽn kết nối/mạng nội bộ; <strong>Discord (06/03/2023)</strong> hạ p99 đọc/ghi xuống <code>15 ms</code>/<code>5 ms</code> một phần nhờ gom request trùng (request coalescing — cùng nguyên lý gom ghi dòng nóng); và <strong>Ticketmaster (15/11/2022)</strong> quá tải trong đợt mở bán vé cao điểm. <strong>Góc kẻ xấu &amp; bảo mật:</strong> tấn công khuếch đại bằng <code>?page=50000</code> (<code>OFFSET</code> sâu), khuếch đại N+1/nạp thừa qua <code>?limit=10000&amp;include=*</code>, lộ PII/token qua Prisma <code>e.params</code> hay log tham số SQL không cắt ngắn, bơm đầy đĩa khi bật <code>auto_explain min=0</code>, tấn công cạn pool băng thông thấp (Connection Pool Exhaustion DoS), và cố tình ghim khoá dòng nóng.</p>
</div>

<h3>Bản đồ ôn lại theo từng câu</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">Câu 1</span><div class="lz-nbody"><div class="lz-ntitle">EXPLAIN (ANALYZE, BUFFERS), khi nào Seq Scan thắng, total_exec_time &amp; pool vs thiếu index</div><div class="lz-nsub">Sai câu này? Xem lại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-1-neu-da-hoc-pg">Bài 8.1</a> (Demo 1–3: Seq Scan thắng ở bảng 60 dòng / chọn lọc 77,5%, Ca D <code>4.503 -&gt; 13</code> trang [<code>346×</code>], Q2 <code>95,6%</code> <code>67,3×</code> TPS so với Q1 <code>1,00×</code>, và <code>pool=4</code> có index vượt <code>pool=64</code> không index <code>46,9×</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">Câu 2</span><div class="lz-nbody"><div class="lz-ntitle">pg_stat_statements total_exec_time vs max_exec_time, điểm mù slow log &amp; Reset vs Snapshot-Delta</div><div class="lz-nsub">Sai câu này? Xem lại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-2-tim-cham">Bài 8.2</a> (Demo 1: slow log <code>&gt;=25ms</code> ghi <code>0</code> dòng của <code>Q_HOT</code> chiếm <code>99,1%</code>, bẫy Pha 2A số cũ <code>95,4%</code> vs Pha 2B Snapshot-Delta <code>T2-T1</code> giảm <code>328×</code> trang/lượt &amp; Pha 3 reset sạch <code>40,9×</code> TPS).</div></div></div>
<div class="lz-node"><span class="lz-badge">Câu 3</span><div class="lz-nbody"><div class="lz-ntitle">Chi phí auto_explain dưới tải, log chậm Prisma/Hibernate an toàn &amp; ORM poolWait vs dbExec</div><div class="lz-nsub">Sai câu này? Xem lại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-2-tim-cham">Bài 8.2</a> (Demo 2–3: <code>min=0</code> đánh tụt TPS <code>-76,8%</code>/<code>-92,1%</code> + <code>12,82 MB/2s</code>, bỏ <code>e.params</code> / <code>show-sql: false</code>, chú thích <code>/* route=... */</code> vẫn gom gọn, và <code>/api/rooms/:id</code> <code>poolWait=7,15 ms</code> vs <code>dbExec=0,21 ms</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">Câu 4</span><div class="lz-nbody"><div class="lz-ntitle">N+1 dưới RTT mạng VPC + tải đồng thời, Prisma include/Promise.all &amp; JPA LAZY/JOIN FETCH/HHH90003004</div><div class="lz-nsub">Sai câu này? Xem lại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-3-n-cong-1">Bài 8.3</a> (Demo 1: localhost <code>10,6 ms</code> vs 55 req/s +0,5 ms RTT <code>855,8 ms</code> so với Batch IN <code>4,4 ms</code>, Prisma <code>findMany</code> không tự gom lô, JPA <code>@ManyToOne</code> mặc định <code>EAGER</code> &amp; <code>HHH90003004</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">Câu 5</span><div class="lz-nbody"><div class="lz-ntitle">Nạp quá nhiều (SELECT *), vụ nổ tích Đề-các (174,7×) &amp; chốt chặn CI AsyncLocalStorage</div><div class="lz-nsub">Sai câu này? Xem lại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-3-n-cong-1">Bài 8.3</a> (Demo 2–3: <code>SELECT *</code> phình payload <code>54,2×</code> / <code>64,67 MB/s</code>, JOIN 2 bảng con <code>9.000</code> dòng <code>564,32 ms</code> vs 3 câu batch <code>3,23 ms</code>, và test CI <code>AsyncLocalStorage</code> kiểm <code>O(1)</code> + trần payload).</div></div></div>
<div class="lz-node"><span class="lz-badge">Câu 6</span><div class="lz-nbody"><div class="lz-ntitle">Đường cong cỡ pool, khai báo tường minh trong container, nhiều instance PG 53300 &amp; timeout nhanh</div><div class="lz-nsub">Sai câu này? Xem lại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-4-pool">Bài 8.4</a> (Demo 1–2: đỉnh <code>Pool=24</code> <code>16.319,6 RPS</code> vs bẫy chờ <code>0,0 ms</code> ở <code>Pool=120</code> tụt <code>21,2%</code> / DB chậm <code>3,9×</code>, xanh giả pool mở lười <code>12/37</code> -&gt; <code>50</code> lỗi <code>PG 53300</code>, và <code>pool_timeout=150ms</code> vs <code>2000ms</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">Câu 7</span><div class="lz-nbody"><div class="lz-ntitle">Ranh giới PgBouncer chế độ transaction &amp; OFFSET sâu vs Keyset (created_at,id) / Deferred Join</div><div class="lz-nsub">Sai câu này? Xem lại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-4-pool">Bài 8.4</a> (Demo 3: 60 client -&gt; 10 kết nối nền vs <code>idle in transaction</code> <code>156,9×</code> &amp; quét bảng <code>44,2×</code>) và <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-5-phan-trang-khoa">Bài 8.5</a> (Demo 1: Keyset <code>22,5×</code> RPS / <code>4,0</code> vs <code>7.020</code> trang, Deferred Join, bỏ <code>count(*)</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">Câu 8</span><div class="lz-nbody"><div class="lz-ntitle">Tranh chấp dòng nóng, điểm mù lock_timeout vs statement_timeout, cây khoá sống, HOT &amp; mở rộng ghi</div><div class="lz-nsub">Sai câu này? Xem lại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-5-phan-trang-khoa">Bài 8.5</a> (Demo 2–3: 20 ms việc trong tx tụt <code>1.294,6×</code> RPS, <code>lock_timeout=80ms</code> <code>0</code> lỗi <code>55P03</code> vs <code>statement_timeout</code> <code>311</code> lỗi <code>57014</code>, kẻ chặn gốc <code>blocked_by={}</code> <code>pid 54624</code>, <code>99,8%</code> HOT, và 16 shard PG vs Redis <code>INCR</code>+Lua vs hàng đợi+<code>UNNEST</code>).</div></div></div>
</div>

<div class="pitfall co-tieu-de">
<p><strong>Bẫy — Vặn nút hạ tầng thay vì sửa câu SQL hay phạm vi giao dịch.</strong> Bốn ảo tưởng lặp đi lặp lại làm tốn cả ngày khi xử lý sự cố PostgreSQL: (1) đẩy cỡ connection pool lên <code>120</code> để đuổi theo mức chờ <code>0,0 ms</code> (thực tế làm DB chạy chậm <code>3,9×</code>, tụt <code>21,2%</code> RPS — và nổ <code>PG 53300</code> khi nhiều pod hay deploy cuốn chiếu vượt <code>max_connections - superuser_reserved_connections</code>); (2) dựng PgBouncer che trước câu quét toàn bảng hay code <code>idle in transaction</code> (p95 vẫn phình <code>44,2×</code>–<code>156,9×</code>); (3) tin cứng "1 câu JOIN luôn nhanh hơn 3 câu" rồi đổi <code>List</code> sang <code>Set</code> để né <code>MultipleBagFetchException</code> trong Hibernate (thả ra vụ nổ tích Đề-các <code>9.000</code> dòng chậm hơn <code>174,7×</code> so với tách 3 câu batch); và (4) đặt <code>enable_seqscan=off</code> hay gắn B-tree index lên cột đếm nóng (làm chậm bảng nhỏ/chọn lọc thấp và phá huỷ <code>99,8%</code> HOT update).</p>
</div>

<div class="pitfall co-tieu-de">
<p><strong>Bẫy — Đọc nhầm công cụ chẩn đoán và tự mở rủi ro log/khoá trên production.</strong> Bốn sai lầm chẩn đoán khiến sự cố nặng thêm: (1) tin vào slow log (<code>&gt;= 25 ms</code>) hay <code>max_exec_time DESC</code> trong khi truy vấn <code>9,59 ms</code> gọi dày đặc ăn trọn <code>99,1%</code> DB, hoặc đọc thẳng <code>pg_stat_statements</code> sau sửa mà quên Snapshot-Delta / reset cô lập (hay gọi reset toàn cục trên production dùng chung); (2) để <code>auto_explain.log_min_duration=0</code> (tụt <code>76,8%</code>–<code>92,1%</code> TPS và bơm <code>12,82 MB/2s</code> đầy đĩa) hoặc in Prisma <code>e.params</code> (lộ PII/token) và Spring <code>show-sql: true</code>; (3) kỳ vọng một mình <code>lock_timeout='80ms'</code> chặn được hàng đợi dòng nóng khi phiên trước commit đều mỗi 20 ms (đồng hồ bị đặt lại qua từng bước nhảy <code>ctid</code> — phải ghép cùng <code>statement_timeout</code> và <code>idle_in_transaction_session_timeout</code>); và (4) giết nhầm nạn nhân đứng giữa hàng (<code>pid 54625</code>) thay vì lần theo <code>pg_blocking_pids()</code> về kẻ chặn gốc có <code>blocked_by={}</code> (<code>pid 54624</code>).</p>
</div>

<h3>Học tiếp từ đây</h3>
<p>Đạt từ 7/8 trở lên là bạn đã làm chủ trọn mạch chẩn đoán và tối ưu PostgreSQL dưới tải từ <code>EXPLAIN BUFFERS</code>, <code>pg_stat_statements</code> tới chiến lược nạp ORM, cỡ pool, phân trang keyset và mở rộng ghi dòng nóng — hãy thực hành tổng hợp trên LabFlow ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-6-lab">8.6 — Lab chương 8 &amp; Mốc dự án 8</a>, rồi chuyển thẳng sang đòn bẩy hiệu năng lớn tiếp theo ở Chương 9: <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-1-tang-cache">9.1 — Cache ở đâu: trình duyệt, CDN, nginx, ứng dụng, cơ sở dữ liệu</a>. Đang ôn phỏng vấn backend hoặc SQL? Ghép thêm <a href="/roadmap/backend">Lộ trình Backend</a> và <a href="/roadmap/sql">Lộ trình SQL</a>. Nếu dưới 6/8, hãy đọc kỹ giải thích từng câu sai, mở lại đúng bài ở bản đồ ôn trên rồi làm lại lượt nữa.</p>
<p><strong>Kiến thức nền các khoá khác nối với Chương 8:</strong></p>
<ul>
<li><strong>PostgreSQL chỉ mục, EXPLAIN, MVCC, khoá, pool &amp; giám sát:</strong> <a href="/courses/postgresql/learn?lessonSlug=postgresql-9-1-chi-muc-la-gi">PostgreSQL 9.1</a>, <a href="/courses/postgresql/learn?lessonSlug=postgresql-9-3-khong-dung-selectivity-partial">PostgreSQL 9.3</a>, <a href="/courses/postgresql/learn?lessonSlug=postgresql-10-1-doc-explain">PostgreSQL 10.1</a>, <a href="/courses/postgresql/learn?lessonSlug=postgresql-10-4-buffers-tinh-chinh">PostgreSQL 10.4</a>, <a href="/courses/postgresql/learn?lessonSlug=postgresql-11-2-mvcc">PostgreSQL 11.2</a>, <a href="/courses/postgresql/learn?lessonSlug=postgresql-11-4-khoa-deadlock">PostgreSQL 11.4</a>, <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-1-gia-ket-noi">PostgreSQL 14.1</a>, <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-2-pool-pgbouncer">PostgreSQL 14.2</a>, <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-3-vacuum-bloat">PostgreSQL 14.3</a>, và <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-4-giam-sat">PostgreSQL 14.4</a>.</li>
<li><strong>Prisma ORM, Spring Boot JPA &amp; tầng CSDL Node.js:</strong> <a href="/courses/prisma-orm/learn?lessonSlug=pr-4-2-select-include">Prisma 4.2</a>, <a href="/courses/prisma-orm/learn?lessonSlug=pr-5-3-sap-xep-phan-trang">Prisma 5.3</a>, <a href="/courses/prisma-orm/learn?lessonSlug=pr-7-3-khoa">Prisma 7.3</a>, <a href="/courses/prisma-orm/learn?lessonSlug=pr-9-2-n-cong-1">Prisma 9.2</a>, <a href="/courses/prisma-orm/learn?lessonSlug=pr-9-4-connection-pool">Prisma 9.4</a>, <a href="/courses/spring-boot/learn?lessonSlug=sb-4-2-dto">Spring Boot 4.2</a>, <a href="/courses/spring-boot/learn?lessonSlug=sb-7-1-n-cong-1">Spring Boot 7.1</a>, <a href="/courses/spring-boot/learn?lessonSlug=sb-7-2-lazy-eager">Spring Boot 7.2</a>, <a href="/courses/spring-boot/learn?lessonSlug=sb-7-5-khoa-lac-quan">Spring Boot 7.5</a>, <a href="/courses/spring-boot/learn?lessonSlug=sb-16-1-hikari-pool">Spring Boot 16.1</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-7-1-ket-noi-va-pool">Node.js 7.1</a>, và <a href="/courses/nodejs/learn?lessonSlug=nodejs-7-4-quan-he-va-n-plus-1">Node.js 7.4</a>.</li>
<li><strong>Phân trang API, log truy vấn chậm, debug, kiểm thử &amp; bảo mật:</strong> <a href="/courses/api-design/learn?lessonSlug=api-3-1-offset">API Design 3.1</a>, <a href="/courses/api-design/learn?lessonSlug=api-3-2-cursor">API Design 3.2</a>, <a href="/courses/api-design/learn?lessonSlug=api-3-4-sap-xep">API Design 3.4</a>, <a href="/courses/api-design/learn?lessonSlug=api-12-2-xay-dung">API Design 12.3</a>, <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-12-2-slow-query">Log từ A đến Z 12.2</a>, <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-7-1-sql-that">Debug có phương pháp 7.1</a>, <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-7-3-cham">Debug có phương pháp 7.3</a>, <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-7-4-khoa">Debug có phương pháp 7.4</a>, <a href="/courses/testing/learn?lessonSlug=tst-4-3-testcontainers">Testing 4.3</a>, và <a href="/courses/web-security">Web Security</a>.</li>
<li><strong>Các hướng sẽ học kỹ ở khoá tiếp theo:</strong> hàng đợi việc nền &amp; worker (<a href="/courses/background-jobs">/courses/background-jobs</a>), dòng sự kiện phân tán (<a href="/courses/kafka">/courses/kafka</a>), phòng thủ bão kết nối &amp; DoS tầng 7 (<a href="/courses/ddos-protection">/courses/ddos-protection</a>), và vận hành kết nối quy mô lớn ngày cao điểm (<a href="/courses/van-hanh-he-thong-lon">/courses/van-hanh-he-thong-lon</a>, <a href="/courses/kubernetes">/courses/kubernetes</a>).</li>
</ul>

<a class="link-card" href="https://www.postgresql.org/docs/current/pgstatstatements.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu PostgreSQL — pg_stat_statements</span><span class="lc-sub">Tài liệu chính thức về total_exec_time, shared_blks_hit/read, pg_stat_statements_reset() và cách chuẩn hoá truy vấn dưới tải.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức PostgreSQL</span><span class="lc-sub">Nguồn gốc cho Using EXPLAIN (BUFFERS), auto_explain, pg_locks, pg_stat_activity, HOT updates và bộ tham số timeout.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/pgbench.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu PostgreSQL — pgbench</span><span class="lc-sub">Hướng dẫn chính thức chạy benchmark SQL hỗn hợp tái lập được với kịch bản tuỳ chỉnh và trọng số giao dịch.</span></span>
</a>
<a class="link-card" href="https://github.com/brettwooldridge/HikariCP/wiki/About-Pool-Sizing" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">HikariCP Wiki — About Pool Sizing</span><span class="lc-sub">Bài viết kinh điển giải thích vì sao connection pool nhỏ chạy nhanh hơn pool phình to và cách dùng công thức gợi ý làm mốc khởi điểm để đo.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Redis</span><span class="lc-sub">Tài liệu tham chiếu cho INCR nguyên tử, Lua script và hàng đợi danh sách/stream giúp hấp thụ đợt ghi dòng nóng trước khi xả về PostgreSQL.</span></span>
</a>
<a class="link-card" href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Discord Engineering — How Discord Stores Trillions of Messages</span><span class="lc-sub">Bài học production thực tế về cách gom request trùng (request coalescing) và tối ưu tầng dữ liệu hạ mạnh độ trễ p99 đọc/ghi.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 1200,
        "questions": [
          {
            "question": "(Numbers from Lesson 8.1 Demos 1–3 on PostgreSQL 14.19, Node v26.8.1, macOS arm64, 10 CPU cores, single run.)\nYou inspect four EXPLAIN (ANALYZE, BUFFERS) plans and two pgbench workloads on LabFlow:\n- Case A: lab_devices (60 rows, 1 page) -> Seq Scan: shared hit=1 (0.046 ms) vs forced Index Scan: shared hit=1 read=1 (0.033 ms).\n- Case B: equipment_loans (180,000 rows, 4,500 pages / 35 MB), status='RETURNED' (~77.5% match) -> Seq Scan: shared hit=4,500 vs forced Bitmap Heap Scan: shared hit=4,500 read=122.\n- Case D: borrower_id + created_at (15/180,000 rows, LIMIT 10) -> Seq Scan: Rows Removed by Filter: 179,985, shared hit=4,503 (19.251 ms) -> after composite index: Index Scan shared hit=10 read=3 (0.074 ms).\n- Demo 2 (pgbench c=10, 3s mixed): Q1 (mean=19.53 ms, 47 calls, 3.9% total) vs Q2 (mean=12.40 ms, 1,798 calls, 95.6% total, 5,600,732 pages). Indexing Q1 kept TPS flat (1,345.0 -> 1,341.1, 1.00x); indexing Q2 jumped TPS 67.3x (1,345.0 -> 90,473.4, avg 7.43 -> 0.11 ms).\n- Demo 3 (no index vs composite index across pool c=4, 16, 64): without index, raising pool 4 -> 64 changed TPS 442.0 -> 911.4 while bloating latency 7.8x (9.05 -> 70.22 ms); with index, pool=4 alone hit 42,723.7 TPS (0.09 ms).\nA teammate proposes forcing enable_seqscan=off globally, fixing Q1 first because its mean is highest, and raising the connection pool from 4 to 64 before adding any index.\nWhich diagnosis is completely accurate?|||(Số đo từ Bài 8.1 Demo 1–3 trên PostgreSQL 14.19, Node v26.8.1, macOS arm64, 10 nhân CPU, một lần chạy.)\nBạn soi bốn kế hoạch EXPLAIN (ANALYZE, BUFFERS) và hai đợt tải pgbench trên LabFlow:\n- Ca A: lab_devices (60 dòng, 1 trang) -> Seq Scan: shared hit=1 (0,046 ms) vs ép Index Scan: shared hit=1 read=1 (0,033 ms).\n- Ca B: equipment_loans (180.000 dòng, 4.500 trang / 35 MB), status='RETURNED' (~77,5% khớp) -> Seq Scan: shared hit=4.500 vs ép Bitmap Heap Scan: shared hit=4.500 read=122.\n- Ca D: borrower_id + created_at (15/180.000 dòng, LIMIT 10) -> Seq Scan: Rows Removed by Filter: 179.985, shared hit=4.503 (19,251 ms) -> sau composite index: Index Scan shared hit=10 read=3 (0,074 ms).\n- Demo 2 (pgbench c=10, 3s trộn): Q1 (mean=19,53 ms, 47 lượt, chiếm 3,9%) vs Q2 (mean=12,40 ms, 1.798 lượt, chiếm 95,6%, 5.600.732 trang). Thêm index cho Q1 giữ TPS đi ngang (1.345,0 -> 1.341,1, 1,00×); thêm index cho Q2 kéo TPS vọt 67,3× (1.345,0 -> 90.473,4, TB 7,43 -> 0,11 ms).\n- Demo 3 (không index vs có composite index qua pool c=4, 16, 64): không index, nâng pool 4 -> 64 chỉ đổi TPS 442,0 -> 911,4 nhưng đẩy độ trễ phình 7,8× (9,05 -> 70,22 ms); có index, riêng pool=4 đã đạt 42.723,7 TPS (0,09 ms).\nĐồng đội đề xuất đặt enable_seqscan=off toàn cục, sửa Q1 trước vì mean cao nhất, và nâng connection pool từ 4 lên 64 trước khi thêm index.\nChẩn đoán nào hoàn toàn CHÍNH XÁC?",
            "options": [
              "Set enable_seqscan=off in production so PostgreSQL picks indexes even on 60-row tables and 77.5% filters; fix Q1 first because its 19.53 ms mean exceeds Q2's 12.40 ms; and raise pool from 4 to 64 before indexing since TPS already doubles from 442.0 to 911.4.|||Đặt enable_seqscan=off trên production để PostgreSQL dùng index cả với bảng 60 dòng lẫn bộ lọc khớp 77,5%; sửa Q1 trước vì mean 19,53 ms cao hơn 12,40 ms của Q2; và nâng pool 4 -> 64 trước khi thêm index vì TPS đã tăng gấp đôi từ 442,0 lên 911,4.",
              "Never set enable_seqscan=off globally: Seq Scan wins on 1-page tables and ~77.5% filters, while BUFFERS proves real waste (4,503 -> 13 pages, 346x); fix Q2 first by total_exec_time (67.3x TPS vs Q1's 1.00x); and add the index before scaling pool (pool=4 indexed beats pool=64 unindexed 46.9x).|||Không đặt enable_seqscan=off toàn cục: Seq Scan thắng ở bảng 1 trang và bộ lọc ~77,5%, còn BUFFERS lộ lãng phí thật (4.503 -> 13 trang, giảm 346×); sửa Q2 trước theo total_exec_time (67,3× TPS so với 1,00× của Q1); và thêm index trước khi tăng pool (pool=4 có index vượt pool=64 không index 46,9×).",
              "Trust single-run Execution Time over BUFFERS because RAM hits cost almost zero CPU; skip indexing Q2 because 12.40 ms is already under 20 ms; and keep pool=64 permanently on a 10-core host because 98,982.4 TPS always outweighs 3.6x higher latency (0.18 -> 0.65 ms).|||Tin vào Execution Time một lần chạy hơn BUFFERS vì trang trúng RAM hầu như không tốn CPU; khỏi cần thêm index cho Q2 vì 12,40 ms đã dưới 20 ms; và giữ cứng pool=64 trên máy 10 nhân vì 98.982,4 TPS luôn đáng đổi lấy độ trễ tăng 3,6× (0,18 -> 0,65 ms).",
              "If EXPLAIN ANALYZE on a small 200-row staging table shows Seq Scan, you can safely skip adding the index for production too; ignore Rows Removed by Filter whenever LIMIT 10 stops early; and rely on pool=64 to mask missing composite indexes during peak load.|||Nếu EXPLAIN ANALYZE trên staging nhỏ 200 dòng hiện Seq Scan thì có thể yên tâm bỏ qua index trên production; bỏ qua dòng Rows Removed by Filter mỗi khi có LIMIT 10 dừng sớm; và dựa vào pool=64 để che các composite index còn thiếu trong giờ cao điểm."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right (Lesson 8.1 Demos 1–3, Sections 1–5): (1) Seq Scan is NOT automatically bad — on a 1-page table (Case A, 60 rows) or low-selectivity filter matching ~77.5% of rows (Case B, 140,400/180,000 rows), forcing an index reads extra index pages on top of the heap (1 -> 2 pages; 4,500 -> 4,622 pages), so enable_seqscan=off is a diagnostic-only session toggle, NEVER a production setting; (2) BUFFERS (8 KB pages touched: shared hit + read + temp) is stable and load-independent compared to noisy Execution Time — Case D dropped 4,503 -> 13 pages (346x fewer pages, 260x faster) once Rows Removed by Filter: 179,985 disappeared; (3) By Amdahl's Law under load (Demo 2), fixing the highest-mean rare query Q1 (3.9% share) yielded 1.00x TPS (1,345.0 -> 1,341.1), while fixing Q2 (#1 total_exec_time at 95.6%, 5.6M pages) lifted overall TPS 67.3x (90,473.4); and (4) Demo 3 proved a larger pool cannot rescue an unindexed Seq Scan — pushing pool 4 -> 64 bloated latency 7.8x (9.05 -> 70.22 ms), whereas pool=4 with the composite index delivered 42,723.7 TPS (46.9x higher than pool=64 without index!). C is the most tempting trap: trusting Execution Time over BUFFERS and overlooking why 12.40 ms x 1,798 calls/3s dominates 95.6% of DB time.|||B đúng (Bài 8.1 Demo 1–3, Mục 1–5): (1) Seq Scan KHÔNG tự động là xấu — trên bảng 1 trang (Ca A, 60 dòng) hay bộ lọc độ chọn lọc thấp khớp ~77,5% bảng (Ca B, 140.400/180.000 dòng), ép dùng index bắt PostgreSQL đọc thêm trang index chồng lên heap (1 -> 2 trang; 4.500 -> 4.622 trang), nên enable_seqscan=off chỉ là công tắc thử trong phiên chứ CẤM đặt trên production; (2) BUFFERS (số trang 8 KB chạm tới: shared hit + read + temp) ổn định và không bị nhiễu CPU như Execution Time đơn lẻ — Ca D giảm 4.503 -> 13 trang (ít hơn 346×, nhanh 260×) khi xoá sạch Rows Removed by Filter: 179.985; (3) Theo định luật Amdahl dưới tải (Demo 2), sửa Q1 có mean cao nhất nhưng chỉ chiếm 3,9% cho đúng 1,00× TPS (1.345,0 -> 1.341,1), còn sửa Q2 (#1 total_exec_time chiếm 95,6%, 5,6 triệu trang) kéo tổng TPS vọt 67,3× (90.473,4); và (4) Demo 3 chứng minh tăng pool không cứu được truy vấn thiếu index — đẩy pool 4 -> 64 làm độ trễ phình 7,8× (9,05 -> 70,22 ms), trong khi chỉ pool=4 có composite index đã đạt 42.723,7 TPS (gấp 46,9× pool=64 không index!). C là bẫy hấp dẫn nhất: tin vào Execution Time hơn BUFFERS và tưởng 12,40 ms nhỏ hơn 20 ms là vô hại dù nó bị gọi 1.798 lần/3 giây và ăn trọn 95,6% thời gian CSDL."
          },
          {
            "question": "(Numbers from Lesson 8.2 Demo 1 on PostgreSQL 14.19, Node v26.8.1, macOS arm64, log_min_duration_statement=25ms, pg_stat_statements=ON, single run.)\nYou run a three-phase benchmark on LabFlow's bookings database:\n- Phase 1 (baseline, pgbench c=6, 3s + 3 rare audit calls): Mixed TPS = 1,728.3 (avg 3.47 ms). Slow log (>= 25 ms) records Q_RARE = 3 lines, Q_HOT = 0 lines, Q_FAST = 0 lines. Ranking pg_stat_statements by max_exec_time DESC puts Q_RARE (max=46.38 ms, total=138.3 ms, 0.8%) at #1, while total_exec_time DESC puts Q_HOT (1,767 calls, max=22.41 ms, mean=9.59 ms, total=16,945.0 ms, 99.1%, 4,057,050 pages) at #1.\n- Phase 2 (after indexing Q_HOT, WITHOUT calling pg_stat_statements_reset()): Mixed TPS jumps 42.6x to 73,572.2 (avg 0.08 ms), yet reading pg_stat_statements directly STILL shows Q_HOT at #1 with 95.4% share (17,511.2 ms) and Max=22.41 ms. Computing Snapshot-Delta (T2 - T1) reveals Q_HOT dMean=0.01 ms, dShare=44.9%, 539,230 pages / 77,115 calls = 7.0 pages/call.\n- Phase 3 (after calling pg_stat_statements_reset() on the isolated lab DB): Mixed TPS = 70,704.7 (40.9x over Phase 1), Q_HOT Max=3.15 ms, Mean=0.01 ms, 45.0%.\nA junior engineer concludes from slow logs and Phase 2A that Q_RARE is the main bottleneck, that indexing Q_HOT failed, and proposes running pg_stat_statements_reset() on a shared production database before every single ad-hoc check.\nWhich diagnosis and measurement protocol is completely accurate?|||(Số đo từ Bài 8.2 Demo 1 trên PostgreSQL 14.19, Node v26.8.1, macOS arm64, log_min_duration_statement=25ms, pg_stat_statements=ON, một lần chạy.)\nBạn chạy bài đo ba pha trên CSDL đặt phòng LabFlow:\n- Pha 1 (mốc ban đầu, pgbench c=6, 3s + 3 lượt báo cáo hiếm): Mixed TPS = 1.728,3 (TB 3,47 ms). Slow log (>= 25 ms) ghi Q_RARE = 3 dòng, Q_HOT = 0 dòng, Q_FAST = 0 dòng. Xếp pg_stat_statements theo max_exec_time DESC đưa Q_RARE (max=46,38 ms, total=138,3 ms, 0,8%) lên #1, còn theo total_exec_time DESC đưa Q_HOT (1.767 lượt, max=22,41 ms, mean=9,59 ms, total=16.945,0 ms, 99,1%, 4.057.050 trang) lên #1.\n- Pha 2 (sau khi thêm index cho Q_HOT, QUÊN gọi pg_stat_statements_reset()): Mixed TPS vọt 42,6× lên 73.572,2 (TB 0,08 ms), nhưng đọc thẳng pg_stat_statements VẪN thấy Q_HOT đứng #1 với 95,4% (17.511,2 ms) và Max=22,41 ms. Tính Snapshot-Delta (T2 - T1) lộ ngay Q_HOT dMean=0,01 ms, dShare=44,9%, 539.230 trang / 77.115 lượt = 7,0 trang/lượt.\n- Pha 3 (sau khi gọi pg_stat_statements_reset() trên DB lab cô lập): Mixed TPS = 70.704,7 (40,9× so với Pha 1), Q_HOT Max=3,15 ms, Mean=0,01 ms, 45,0%.\nMột kỹ sư mới nhìn slow log và Pha 2A kết luận Q_RARE mới là thủ phạm chính, thêm index cho Q_HOT đã thất bại, rồi định gọi pg_stat_statements_reset() trên CSDL production dùng chung trước mỗi lần kiểm tra lẻ.\nChẩn đoán và quy trình đo nào hoàn toàn CHÍNH XÁC?",
            "options": [
              "Slow log (>= 25 ms) caught every real bottleneck because queries under 25 ms cannot saturate PostgreSQL; Phase 2A proves indexing Q_HOT failed since it still sits at 95.4% share; and always call pg_stat_statements_reset() on shared production before inspecting stats.|||Slow log (>= 25 ms) đã bắt đủ mọi nút thắt thật vì truy vấn dưới 25 ms không làm bão hoà được PostgreSQL; Pha 2A chứng minh index Q_HOT thất bại vì nó vẫn giữ 95,4% tỉ trọng; và luôn gọi pg_stat_statements_reset() trên production dùng chung trước khi đọc số liệu.",
              "Rank pg_stat_statements by max_exec_time DESC so rare 46.38 ms outliers always get fixed first; skip Snapshot-Delta because cumulative counters automatically expire every 60 seconds; and lower log_min_duration_statement to 0 ms on production so Q_HOT never slips through.|||Xếp pg_stat_statements theo max_exec_time DESC để luôn sửa ngoại lệ hiếm 46,38 ms trước; bỏ qua Snapshot-Delta vì bộ đếm tích luỹ tự xoá sau mỗi 60 giây; và hạ log_min_duration_statement xuống 0 ms trên production để Q_HOT không bao giờ lọt khỏi lưới lọc.",
              "Call pg_stat_statements_reset() freely on shared production before every check because resets are per-session and never disrupt Prometheus/Grafana rate charts; ignore Phase 2B's dBlks/call drop since TPS is enough; and rely on pg_stat_statements to catch currently hung queries.|||Gọi pg_stat_statements_reset() thoải mái trên production dùng chung vì reset chỉ ảnh hưởng phiên hiện tại, không làm gãy đồ thị Prometheus/Grafana; bỏ qua mức giảm dBlks/call ở Pha 2B vì chỉ cần TPS; và dùng pg_stat_statements để soi cả truy vấn đang bị treo.",
              "Slow log missed Q_HOT (0 lines since max 22.41 ms < 25 ms) though it ate 99.1% of DB time; rank by total_exec_time + blocks, not max_exec_time; Phase 2A held stale cumulative totals (TPS actually jumped 40.9–42.6x); reset ONLY on isolated lab/staging, and use Snapshot-Delta (T2 - T1) on shared DBs.|||Slow log bỏ sót Q_HOT (0 dòng vì max 22,41 ms < 25 ms) dù nó ăn 99,1% DB; xếp theo total_exec_time + trang, không theo max_exec_time; Pha 2A dính số tích luỹ cũ (thực tế TPS tăng 40,9–42,6×); chỉ reset trên lab/staging cô lập, còn DB dùng chung dùng Snapshot-Delta (T2 - T1)."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right (Lesson 8.2 Demo 1, Sections 2–3): (1) Slow log with log_min_duration_statement=25ms logged 0 lines of Q_HOT (max=22.41 ms < 25 ms) yet Q_HOT consumed 99.1% of total_exec_time (16,945.0 ms) and 4,057,050 8 KB pages ('death by a thousand cuts') — always rank pg_stat_statements by total_exec_time DESC (+ shared_blks_hit + shared_blks_read), NEVER max_exec_time DESC; (2) Because pg_stat_statements accumulates forever until reset, reading it directly in Phase 2A after indexing Q_HOT kept stale Phase 1 totals (17,511.2 ms, 95.4%, Max=22.41 ms), tricking an unwary engineer into thinking the fix failed even though TPS jumped 42.6x; (3) On an isolated lab/staging DB before a controlled load test, call pg_stat_statements_reset() (Phase 3 cleanly showed Max=3.15 ms, Mean=0.01 ms, TPS 40.9x), whereas on a SHARED staging/production DB NEVER call global reset (it wipes counters for every teammate and breaks Prometheus/Grafana rate scrapers) — take Snapshot T1 before, Snapshot T2 after, and subtract (T2 - T1, Phase 2B: dMean=0.01 ms, 7.0 pages/call vs ~2,296 before = 328x reduction); and remember pg_stat_statements only records FINISHED queries (check pg_stat_activity for hung queries). C is the most tempting trap: falsely thinking pg_stat_statements_reset() is per-session and assuming pg_stat_statements shows hung queries.|||D đúng (Bài 8.2 Demo 1, Mục 2–3): (1) Slow log với log_min_duration_statement=25ms ghi 0 dòng Q_HOT (max=22,41 ms < 25 ms) dù Q_HOT ngốn 99,1% total_exec_time (16.945,0 ms) và 4.057.050 trang 8 KB ('chết vì nghìn vết cắt nhỏ') — luôn xếp pg_stat_statements theo total_exec_time DESC (+ shared_blks_hit + shared_blks_read), KHÔNG theo max_exec_time DESC; (2) Vì pg_stat_statements cộng dồn mãi cho tới khi reset, đọc thẳng ở Pha 2A sau khi thêm index vẫn dính số cũ của Pha 1 (17.511,2 ms, 95,4%, Max=22,41 ms), dễ làm tưởng bản sửa thất bại dù TPS đã vọt 42,6×; (3) Trên DB lab/staging cô lập trước một lần load test có kiểm soát thì gọi pg_stat_statements_reset() (Pha 3 cho số sạch Max=3,15 ms, Mean=0,01 ms, TPS 40,9×), còn trên staging/production DÙNG CHUNG thì CẤM gọi reset toàn cục (vì xoá sạch bộ đếm của cả nhóm và làm gãy đồ thị Prometheus/Grafana) — hãy chụp Snapshot T1 trước, T2 sau rồi lấy hiệu T2 - T1 (Pha 2B lộ ngay dMean=0,01 ms, 7,0 trang/lượt so với ~2.296 trang trước đó = giảm 328×); và nhớ pg_stat_statements chỉ ghi truy vấn ĐÃ CHẠY XONG (truy vấn đang treo phải soi pg_stat_activity). C là bẫy hấp dẫn nhất: tưởng nhầm pg_stat_statements_reset() chỉ ảnh hưởng phiên riêng và tưởng pg_stat_statements hiện cả truy vấn đang treo."
          },
          {
            "question": "(Numbers from Lesson 8.2 Demos 2–3 on PostgreSQL 14.19, Node v26.8.1, macOS arm64, single run; Prisma/Hibernate snippets illustrative.)\nYou measure auto_explain overhead and correlate HTTP -> ORM slow log -> pg_stat_statements:\n- Demo 2 (pgbench c=6, j=2, 2s, logging_collector=on): OFF (min=-1) = 50,295.0 TPS (0.0 KB log); PROD-SAFE (min=50ms, sample_rate=0.1, log_analyze=on, log_buffers=on, log_timing=off) = 52,950.5 TPS (0.0 KB log); TRAP (min=0, timing=off) = 11,652.3 TPS (-76.8%, 12.82 MB log in 2s!); WORST (min=0, timing=on) = 3,982.3 TPS (-92.1%, 12.6x slower).\n- Demo 3 Phase A (12 closed HTTP clients, POOL_SIZE=4, SQL comments /* route=... rid=... */): HTTP RPS=1,210.1, p95=15.5 ms. On /api/rooms/:id, ORM reports avg total=7.36 ms (poolWait=7.15 ms, dbExec=0.21 ms) while DB pg_stat_statements reports mean=0.00 ms (0.1% share) — meanwhile /api/bookings/my eats 90.7% (8,470.0 ms). Indexing /api/bookings/my lifts HTTP RPS 7.4x (8,928.0), cuts overall p95 9.7x (15.5 -> 1.6 ms), and drops /api/rooms p95 from 8.6 -> 1.4 ms.\nA teammate wants to enable auto_explain.log_min_duration=0 + log_timing=on in production, log e.params in Prisma + spring.jpa.show-sql=true in Spring Boot, and optimize the SELECT on /api/rooms/:id first because its ORM total is 7.36 ms.\nWhich engineering response is completely accurate?|||(Số đo từ Bài 8.2 Demo 2–3 trên PostgreSQL 14.19, Node v26.8.1, macOS arm64, một lần chạy; cấu hình Prisma/Hibernate là minh hoạ.)\nBạn đo chi phí auto_explain và nối trọn mạch HTTP -> log chậm ORM -> pg_stat_statements:\n- Demo 2 (pgbench c=6, j=2, 2s, logging_collector=on): OFF (min=-1) = 50.295,0 TPS (0,0 KB log); PROD-SAFE (min=50ms, sample_rate=0.1, log_analyze=on, log_buffers=on, log_timing=off) = 52.950,5 TPS (0,0 KB log); TRAP (min=0, timing=off) = 11.652,3 TPS (-76,8%, 12,82 MB log trong 2s!); WORST (min=0, timing=on) = 3.982,3 TPS (-92,1%, chậm 12,6×).\n- Demo 3 Pha A (12 client HTTP đóng, POOL_SIZE=4, gắn chú thích /* route=... rid=... */): HTTP RPS=1.210,1, p95=15,5 ms. Trên /api/rooms/:id, phía ORM báo TB total=7,36 ms (poolWait=7,15 ms, dbExec=0,21 ms) trong khi pg_stat_statements phía DB báo mean=0,00 ms (0,1%) — còn /api/bookings/my ăn tới 90,7% (8.470,0 ms). Thêm index cho /api/bookings/my kéo HTTP RPS tăng 7,4× (8.928,0), hạ p95 chung 9,7× (15,5 -> 1,6 ms), và hạ luôn p95 của /api/rooms từ 8,6 -> 1,4 ms.\nĐồng đội muốn bật auto_explain.log_min_duration=0 + log_timing=on trên production, in luôn e.params trong Prisma + bật spring.jpa.show-sql=true trong Spring Boot, và tối ưu câu SELECT của /api/rooms/:id trước vì tổng thời gian ORM là 7,36 ms.\nPhản hồi kỹ thuật nào hoàn toàn CHÍNH XÁC?",
            "options": [
              "Reject all three: never set auto_explain min=0 or log_timing=on (-76.8% to -92.1% TPS, 12.82 MB/2s) — use min>=50ms, sample_rate<=0.1, timing=off; skip Prisma e.params (PII) and show-sql=true (use thresholded logger + SQL comments that still group in pg_stat_statements); and /api/rooms/:id's 7.15 ms poolWait is starvation from /api/bookings/my (90.7%).|||Bác cả ba: cấm đặt auto_explain min=0 hay log_timing=on (tụt 76,8–92,1% TPS, 12,82 MB/2s) — dùng min>=50ms, sample_rate<=0.1, timing=off; bỏ Prisma e.params (lộ PII) và show-sql=true (dùng logger lọc ngưỡng + chú thích SQL vẫn gom gọn trong pg_stat_statements); và 7,15 ms poolWait của /api/rooms/:id là bị /api/bookings/my (90,7%) chiếm pool.",
              "Enable auto_explain.log_min_duration=0 with log_timing=off because disabling timing eliminates disk I/O completely; log Prisma e.params and set log_parameter_max_length=-1 so support engineers can copy user emails and tokens quickly; and avoid /* route=... rid=... */ comments because each rid explodes pg_stat_statements cardinality.|||Bật auto_explain.log_min_duration=0 kèm log_timing=off vì tắt timing sẽ xoá sạch gánh nặng ghi đĩa; in luôn Prisma e.params cùng log_parameter_max_length=-1 để đội hỗ trợ chép nhanh email và token; và tránh chú thích /* route=... rid=... */ vì mỗi rid khác nhau sẽ làm bùng nổ số dòng trong pg_stat_statements.",
              "Because PROD-SAFE measured 52,950.5 TPS (+5.3% above OFF's 50,295.0 TPS), enabling auto_explain actually accelerates PostgreSQL execution; turn on spring.jpa.show-sql=true with format_sql=true under load for readability; and rewrite the primary-key lookup on /api/rooms/:id before indexing /api/bookings/my.|||Vì PROD-SAFE đo được 52.950,5 TPS (+5,3% so với OFF 50.295,0 TPS) nên bật auto_explain thực sự giúp PostgreSQL chạy nhanh hơn; bật spring.jpa.show-sql=true kèm format_sql=true dưới tải cho dễ đọc; và viết lại câu tra khoá chính của /api/rooms/:id trước khi thêm index cho /api/bookings/my.",
              "Set auto_explain.log_analyze=on and log_timing=on at min=50ms so every slow query gets per-node wall-clock timings at zero overhead; trust ORM slow-query logs without checking pg_stat_statements because ORM durations always measure pure DB execution; and skip splitting poolWait from dbExec on /api/rooms/:id.|||Đặt auto_explain.log_analyze=on cùng log_timing=on với min=50ms để mọi truy vấn chậm có thời gian từng nút mà không tốn chi phí; chỉ cần đọc log chậm của ORM không cần pg_stat_statements vì bộ đếm ORM luôn đo thuần thời gian DB chạy; và bỏ qua việc tách poolWait khỏi dbExec trên /api/rooms/:id."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right (Lesson 8.2 Demos 2–3, Sections 4–6): (1) Demo 2 proved auto_explain.log_min_duration=0 crushes throughput by 76.8% (timing=off) and 92.1% (timing=on, 12.6x slower!) while spewing 12.82 MB of logs in just 2 seconds (think of cuongthai.com's 18/08/2026 disk drop to 1.8 GB -> no space left on device!) — safe production config sets a meaningful threshold (e.g., >=50–200 ms), log_sample_rate<=0.1, log_analyze=on, log_buffers=on, and log_timing=off (note: PROD-SAFE's +5.3% over OFF is normal ±5% scheduling noise in a 2-second local run, NOT a speedup); (2) On the ORM side, never dump Prisma e.params or uncapped SQL parameters (leaks emails, tokens, passwords into logs — PII/security breach), and never leave spring.jpa.show-sql=true on under load (synchronous stdout flood; use Hibernate LOG_QUERIES_SLOWER_THAN_MS + use_sql_comments=true via async logger); (3) Demo 3 proved PostgreSQL normalizes SQL comments (/* route=/api/bookings/my rid=r0322 */ stayed grouped as 1 row of 1,155 calls in pg_stat_statements, keeping only the representative text without cardinality explosion); and (4) Separating poolWait (7.15 ms) from dbExec (0.21 ms) exposed why /api/rooms/:id looked slow in the app despite 0.00 ms in DB — /api/bookings/my (90.7%) hogged all 4 pool slots, so indexing /api/bookings/my cut /api/rooms p95 from 8.6 -> 1.4 ms automatically! B is the most tempting trap: misreading /* rid=... */ as exploding pg_stat_statements cardinality and underestimating the 12.82 MB/2s log flood when min=0 + timing=off.|||A đúng (Bài 8.2 Demo 2–3, Mục 4–6): (1) Demo 2 chứng minh auto_explain.log_min_duration=0 đánh tụt thông lượng 76,8% (timing=off) và 92,1% (timing=on, chậm 12,6×!) đồng thời xả tới 12,82 MB log chỉ trong 2 giây (nhớ sự cố cuongthai.com 18/08/2026 tụt đĩa còn 1,8 GB -> no space left on device!) — cấu hình an toàn cho production phải đặt ngưỡng rõ ràng (vd >=50–200 ms), log_sample_rate<=0.1, log_analyze=on, log_buffers=on và log_timing=off (lưu ý mức +5,3% của PROD-SAFE so với OFF chỉ là nhiễu lập lịch ±5% trong lần đo 2 giây cục bộ, KHÔNG phải tăng tốc); (2) Phía ORM, cấm in Prisma e.params hay tham số SQL không cắt ngắn (lộ email, token, mật khẩu vào log — vi phạm bảo mật/PII), và cấm bật spring.jpa.show-sql=true dưới tải (bão stdout đồng bộ; hãy dùng Hibernate LOG_QUERIES_SLOWER_THAN_MS + use_sql_comments=true qua logger bất đồng bộ); (3) Demo 3 chứng minh PostgreSQL chuẩn hoá cả chú thích SQL (/* route=/api/bookings/my rid=r0322 */ vẫn gom gọn thành 1 dòng 1.155 lượt trong pg_stat_statements, không hề làm phình số dòng); và (4) Tách poolWait (7,15 ms) khỏi dbExec (0,21 ms) giải mã vì sao /api/rooms/:id chậm phía app dù DB đo 0,00 ms — /api/bookings/my (90,7%) đã ôm cứng 4 suất pool, nên chỉ cần thêm index cho /api/bookings/my là p95 của /api/rooms tự tụt từ 8,6 -> 1,4 ms! B là bẫy hấp dẫn nhất: tưởng nhầm chú thích /* rid=... */ làm bùng nổ số dòng pg_stat_statements và xem nhẹ cơn lũ 12,82 MB/2s khi min=0 + timing=off."
          },
          {
            "question": "(Numbers from Lesson 8.3 Demo 1 on PostgreSQL 14.19, Node v26.8.1, macOS arm64, 100 tickets/page, Pool=6, single run; Prisma/JPA syntax illustrative.)\nYou benchmark GET /tickets?limit=100 across three query patterns (N+1 = 101 SQL, Batch IN = 2 SQL, Single JOIN = 1 SQL):\n- Single request on localhost (0 ms RTT): N+1 = 10.6 ms vs Batch IN = 1.3 ms vs JOIN = 0.9 ms.\n- Single request with simulated VPC RTT (+0.8 ms/SQL): N+1 jumps to 152.6 ms vs Batch IN = 4.9 ms vs JOIN = 3.0 ms.\n- Open load 260 req/s (0 ms RTT): N+1 fires 31,512 SQL (101.0 SQL/req, p95=43.4 ms, peak_queue=7) vs Batch IN 624 SQL (2.0 SQL/req, p95=2.5 ms, peak_queue=0) vs Single JOIN 312 SQL (1.0 SQL/req, p95=18.6 ms).\n- Modest open load 55 req/s with simulated VPC RTT (+0.5 ms/SQL): N+1 collapses to p95=855.8 ms (peak_queue=36) vs Batch IN p95=4.4 ms (peak_queue=0) and JOIN p95=3.1 ms (peak_queue=0).\nNow a teammate wraps a Prisma loop in Promise.all(tickets.map(t => prisma.labRoom.findMany(...))) or changes every JPA @OneToMany to FetchType.EAGER and adds JOIN FETCH to a paginated collection query (which logs HHH90003004).\nWhich evaluation is completely accurate?|||(Số đo từ Bài 8.3 Demo 1 trên PostgreSQL 14.19, Node v26.8.1, macOS arm64, 100 phiếu/trang, Pool=6, một lần chạy; cú pháp Prisma/JPA là minh hoạ.)\nBạn đo GET /tickets?limit=100 qua ba cách gọi SQL (N+1 = 101 SQL, Batch IN = 2 SQL, Single JOIN = 1 SQL):\n- 1 request đơn lẻ ở localhost (0 ms RTT): N+1 = 10,6 ms vs Batch IN = 1,3 ms vs JOIN = 0,9 ms.\n- 1 request với RTT mạng nội bộ VPC giả lập (+0,8 ms/SQL): N+1 vọt lên 152,6 ms vs Batch IN = 4,9 ms vs JOIN = 3,0 ms.\n- Tải Mở 260 req/s (0 ms RTT): N+1 bắn 31.512 SQL (101,0 SQL/req, p95=43,4 ms, peak_queue=7) vs Batch IN 624 SQL (2,0 SQL/req, p95=2,5 ms, peak_queue=0) vs Single JOIN 312 SQL (1,0 SQL/req, p95=18,6 ms).\n- Tải Mở vừa phải 55 req/s kèm RTT mạng VPC (+0,5 ms/SQL): N+1 sập xuống p95=855,8 ms (peak_queue=36) vs Batch IN p95=4,4 ms (peak_queue=0) và JOIN p95=3,1 ms (peak_queue=0).\nGiờ đồng đội bọc vòng lặp Prisma trong Promise.all(tickets.map(t => prisma.labRoom.findMany(...))) hoặc đổi mọi @OneToMany trong JPA sang FetchType.EAGER và gắn JOIN FETCH lên truy vấn tập hợp có phân trang (sinh cảnh báo HHH90003004).\nĐánh giá nào hoàn toàn CHÍNH XÁC?",
            "options": [
              "10.6 ms on localhost proves N+1 is acceptable below 1,000 req/s; wrapping Prisma findMany in Promise.all automatically batches all 100 calls into 1 SQL query via dataloader; and switching JPA @OneToMany to FetchType.EAGER fixes N+1 globally with zero memory or query penalty.|||Mức 10,6 ms ở localhost chứng minh N+1 chấp nhận được nếu dưới 1.000 req/s; bọc Prisma findMany trong Promise.all tự động gom cả 100 lời gọi thành 1 câu SQL qua dataloader; và đổi @OneToMany sang FetchType.EAGER triệt N+1 toàn cục mà không tốn thêm RAM hay truy vấn.",
              "Single JOIN (1 SQL) beats Batch IN (2 SQL) under every workload regardless of column duplication; ignore HHH90003004 because Hibernate only logs it as a cosmetic SQL formatting notice; and remember JPA @ManyToOne defaults to FetchType.LAZY so it never triggers hidden queries.|||Một câu JOIN (1 SQL) luôn thắng Batch IN (2 SQL) ở mọi tải bất kể lặp cột; bỏ qua cảnh báo HHH90003004 vì Hibernate chỉ in để báo định dạng SQL; và nhớ @ManyToOne trong JPA mặc định là FetchType.LAZY nên không bao giờ tự bắn thêm truy vấn ẩn ngoài ý muốn.",
              "N+1 hides on localhost (10.6 ms) but explodes under VPC RTT + load (855.8 ms vs Batch IN 4.4 ms); use Prisma include/select (Promise.all with findMany is NOT auto-batched); in JPA keep LAZY (even on @ManyToOne, default EAGER!) and use JOIN FETCH/@EntityGraph or @BatchSize/2-step IDs to avoid HHH90003004.|||N+1 ẩn ở localhost (10,6 ms) nhưng nổ dưới RTT VPC + tải (855,8 ms vs Batch IN 4,4 ms); dùng Prisma include/select (Promise.all với findMany KHÔNG tự gom); trong JPA giữ LAZY (kể cả @ManyToOne mặc định EAGER!) và dùng JOIN FETCH/@EntityGraph hoặc @BatchSize/ID 2 bước tránh HHH90003004.",
              "Fix N+1 by scaling Prisma's connection pool from 6 to 101 so all 101 queries run concurrently without waiting; keep JPA @OneToMany as EAGER and attach JOIN FETCH directly to Pageable queries; and sign off endpoint performance whenever single-request localhost latency stays under 15 ms.|||Sửa N+1 bằng cách nâng connection pool Prisma từ 6 lên 101 để 101 truy vấn chạy song song không chờ; giữ JPA @OneToMany là EAGER và gắn thẳng JOIN FETCH với Pageable; và nghiệm thu hiệu năng endpoint miễn độ trễ 1 request cục bộ dưới 15 ms."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right (Lesson 8.3 Demo 1, Sections 1–3): (1) N+1 looks harmless on a single localhost call (10.6 ms at 0 ms RTT), yet adding just +0.5 ms VPC RTT under modest 55 req/s open load blows p95 to 855.8 ms (peak_queue=36) while Batch IN stays at 4.4 ms (194x faster!) and JOIN at 3.1 ms — and note at 260 req/s on 0 ms RTT, Batch IN (2.5 ms) actually beat Single JOIN (18.6 ms) because fetching deduplicated rooms once avoids repeating room columns across 100 ticket rows; (2) In Prisma, always prefer include/select (which defaults to clean 2-SQL Batch IN via relationLoadStrategy: 'query', or 'join' when desired) — Promise.all around findMany does NOT auto-batch and still fires N+1 queries slamming the pool (only same-tick findUnique by unique key gets Prisma's dataloader batching); (3) In JPA/Hibernate, @ManyToOne and @OneToOne default to FetchType.EAGER (a classic hidden-query trap!) — explicitly set FetchType.LAZY on relationships, NEVER patch N+1 with global FetchType.EAGER on @OneToMany, use JOIN FETCH / @EntityGraph for to-one joins or DTO projections, and NEVER combine collection JOIN FETCH with SQL LIMIT/Pageable (Hibernate logs HHH90003004: firstResult/maxResults specified with collection fetch; applying in memory, pulling the whole table into JVM RAM -> use 2-step ID pagination or @BatchSize / default_batch_fetch_size!). A is the most tempting trap: thinking Promise.all auto-batches Prisma findMany and that FetchType.EAGER fixes N+1 cleanly.|||C đúng (Bài 8.3 Demo 1, Mục 1–3): (1) N+1 trông vô hại khi gọi lẻ ở localhost (10,6 ms ở 0 ms RTT), nhưng chỉ thêm +0,5 ms RTT mạng VPC dưới tải Mở 55 req/s đã đẩy p95 nổ lên 855,8 ms (peak_queue=36) trong khi Batch IN giữ 4,4 ms (nhanh 194×!) và JOIN giữ 3,1 ms — đồng thời ở 260 req/s với 0 ms RTT, Batch IN (2,5 ms) thậm chí còn thắng Single JOIN (18,6 ms) vì tải bảng phòng gọn không lặp cột trên 100 dòng; (2) Trong Prisma luôn ưu tiên include/select (mặc định relationLoadStrategy: 'query' chạy 2 SQL Batch IN gọn gàng, hoặc 'join' khi phù hợp) — bọc findMany trong Promise.all KHÔNG tự gom lô mà vẫn bắn N+1 làm nghẽn pool (chỉ findUnique trong cùng tick mới có cơ chế dataloader gom lô); (3) Trong JPA/Hibernate, @ManyToOne và @OneToOne MẶC ĐỊNH là FetchType.EAGER (bẫy truy vấn ẩn kinh điển!) — phải đặt tường minh FetchType.LAZY, CẤM vá N+1 bằng FetchType.EAGER trên @OneToMany, dùng JOIN FETCH / @EntityGraph cho quan hệ to-one hoặc DTO projection, và CẤM kết hợp JOIN FETCH bảng con 1-nhiều với Pageable/LIMIT (Hibernate báo HHH90003004: tải cả bảng lên RAM JVM rồi mới cắt trang -> phải dùng phân trang 2 bước theo ID hoặc @BatchSize / default_batch_fetch_size!). A là bẫy hấp dẫn nhất: tưởng Promise.all tự gom Prisma findMany và tưởng FetchType.EAGER sửa N+1 êm đẹp."
          },
          {
            "question": "(Numbers from Lesson 8.3 Demos 2–3 on PostgreSQL 14.19, Node v26.8.1, macOS arm64, 50 tickets/page with 12 devices + 15 logs each, 140 req/s open load, single run.)\nAfter eliminating N+1 down to 1–2 SQL queries, you run Demo 2 and Demo 3:\n- Demo 2A (Lean select / DTO, 2 SQL): 100 rows, payload=8.7 KB/req, egress=1.20 MB/s, p95=2.16 ms.\n- Demo 2B (Over-fetch SELECT *, 2 SQL): 100 rows, payload=471.5 KB/req (54.2x larger), egress=64.67 MB/s, p95=2.22 ms.\n- Demo 2C (1 JOIN combining TWO 1-to-many child tables: 50 x 12 x 15 = 9,000 rows, 1 SQL): avg_exec=22.94 ms, p95=564.32 ms, payload=109.8 KB.\n- Demo 2D (3 separate batch queries: 50 + 600 + 750 = 1,400 rows, 3 SQL — exact same 109.8 KB JSON as 2C): avg_exec=1.44 ms, p95=3.23 ms (174.7x faster than 2C!).\n- Demo 3 (node --test CI guard with AsyncLocalStorage): catches /tickets-n1?limit=25 (26 SQL > budget 3), verifies O(1) invariance on /tickets-batch (limit=5 -> 2 SQL, limit=50 -> 2 SQL), isolates 8 concurrent requests ([2,1,2,1,2,1,2,1]), and catches /tickets-overfetch?limit=50 (2 SQL yet 380,369 bytes > 25,000-byte budget).\nA teammate argues: 'Fewer SQL queries is ALWAYS faster, so keep 1 JOIN (2C) instead of 3 queries (2D); a CI guard only needs to assert sqlCount <= 3 using a global counter variable; and SELECT * is harmless because 2B kept p95 at 2.22 ms.'\nWhich engineering judgment is completely accurate?|||(Số đo từ Bài 8.3 Demo 2–3 trên PostgreSQL 14.19, Node v26.8.1, macOS arm64, 50 phiếu/trang có 12 thiết bị + 15 nhật ký mỗi phiếu, tải Mở 140 req/s, một lần chạy.)\nSau khi hạ N+1 xuống còn 1–2 câu SQL, bạn chạy Demo 2 và Demo 3:\n- Demo 2A (Lean select / DTO, 2 SQL): 100 dòng, payload=8,7 KB/req, lưu lượng ra=1,20 MB/s, p95=2,16 ms.\n- Demo 2B (Nạp thừa SELECT *, 2 SQL): 100 dòng, payload=471,5 KB/req (phình 54,2×), lưu lượng ra=64,67 MB/s, p95=2,22 ms.\n- Demo 2C (1 câu JOIN ghép HAI bảng con 1-nhiều: 50 × 12 × 15 = 9.000 dòng, 1 SQL): avg_exec=22,94 ms, p95=564,32 ms, payload=109,8 KB.\n- Demo 2D (tách 3 câu batch: 50 + 600 + 750 = 1.400 dòng, 3 SQL — trả đúng gói JSON 109,8 KB như 2C): avg_exec=1,44 ms, p95=3,23 ms (nhanh hơn 2C tới 174,7×!).\n- Demo 3 (chốt chặn CI bằng node --test + AsyncLocalStorage): bắt /tickets-n1?limit=25 (26 SQL > trần 3), kiểm tính bất biến O(1) trên /tickets-batch (limit=5 -> 2 SQL, limit=50 -> 2 SQL), cô lập 8 request đồng thời ([2,1,2,1,2,1,2,1]), và chặn /tickets-overfetch?limit=50 (chỉ 2 SQL nhưng 380.369 byte > trần 25.000 byte).\nĐồng đội lập luận: 'Càng ít câu SQL càng luôn nhanh hơn, nên giữ 1 câu JOIN (2C) thay vì 3 câu (2D); chốt chặn CI chỉ cần kiểm sqlCount <= 3 bằng một biến đếm toàn cục; và SELECT * vô hại vì 2B vẫn giữ p95 ở 2,22 ms.'\nNhận định kỹ thuật nào hoàn toàn CHÍNH XÁC?",
            "options": [
              "All three claims fail: joining two 1-to-many tables explodes rows (9,000 rows, 564.32 ms) where 3 batches (3.23 ms) are 174.7x faster; SELECT * bloats payload 54.2x (64.67 MB/s + GC/PII risk); and CI guards need AsyncLocalStorage, O(1) checks across limits, AND a payload ceiling.|||Cả ba ý đều sai: JOIN 2 bảng con 1-nhiều gây nổ tích Đề-các (9.000 dòng, 564,32 ms) khiến 3 câu batch (3,23 ms) nhanh 174,7×; SELECT * làm phình payload 54,2× (64,67 MB/s + rủi ro GC/PII); và chốt CI cần AsyncLocalStorage, kiểm O(1) theo limit VÀ trần kích thước payload.",
              "Keep 1 JOIN (2C) because 1 SQL round-trip always beats 3 round-trips in PostgreSQL and JPA (even if Hibernate throws MultipleBagFetchException, convert Lists to Sets so the Cartesian JOIN runs); use a global counter in CI because Node.js is single-threaded; and ignore SELECT * size on loopback.|||Giữ 1 câu JOIN (2C) vì 1 lượt gọi SQL luôn thắng 3 lượt trong PostgreSQL và JPA (dù Hibernate ném MultipleBagFetchException, cứ đổi List sang Set để JOIN chạy lọt); dùng biến đếm toàn cục trong CI vì Node.js đơn luồng; và bỏ qua cỡ SELECT * khi đo trên localhost.",
              "Replace 3 batch queries (2D) with N+1 because 2D still runs 3 SQL statements per page; skip comparing limit=5 vs limit=50 because testing one 5-row page always exposes N+1 clearly; and let clients pass arbitrary ?limit=10000&include=* parameters whenever SQL count stays <= 3.|||Thay 3 câu batch (2D) bằng N+1 vì 2D vẫn chạy tới 3 câu SQL mỗi trang; bỏ bước so limit=5 với limit=50 vì kiểm 1 trang 5 dòng luôn lộ N+1 rõ ràng; và cho phép client truyền tuỳ ý ?limit=10000&include=* miễn số câu SQL vẫn giữ được <= 3.",
              "Over-fetching (2B) only degrades real production traffic once SQL count exceeds 10; AsyncLocalStorage is unnecessary in Node.js because concurrent HTTP handlers never interleave across await calls; and byte-size payload budgets cannot detect missing Prisma select clauses at 2 SQL.|||Nạp thừa (2B) chỉ làm chậm production thật khi số câu SQL vượt quá 10; AsyncLocalStorage là dư thừa trong Node.js vì các request HTTP đồng thời không bao giờ xen kẽ qua lệnh await; và trần payload theo byte không bắt được lỗi thiếu select của Prisma khi chỉ có 2 SQL."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right (Lesson 8.3 Demos 2–3, Sections 4–6): (1) Fewer SQL queries is NOT always faster: joining two 1-to-many child tables (12 devices x 15 logs per ticket) multiplies rows into a Cartesian product (50 x 12 x 15 = 9,000 rows, avg_exec=22.94 ms, p95=564.32 ms; in Hibernate this triggers MultipleBagFetchException, and blindly switching Lists to Sets to bypass it STILL triggers the exact same Cartesian explosion!) — splitting into 3 clean batch queries drops rows to 1,400 (50+600+750) and cuts p95 174.7x to 3.23 ms for the identical 109.8 KB JSON; (2) Over-fetching via SELECT * / unpruned Prisma include kept loopback p95 at 2.22 ms ONLY because localhost bandwidth is practically infinite, yet inflated payload 54.2x (8.7 -> 471.5 KB) and egress to 64.67 MB/s (crushing real networks, Node/JVM JSON GC, and risking accidental leaks of internal/PII columns); and (3) A solid CI guard uses AsyncLocalStorage (because Node.js interleaves concurrent requests across awaits — a global counter corrupts counts!), asserts BOTH a fixed query budget (<= 3 SQL) AND O(1) invariance across limit=5 vs limit=50 (plus a hard cap on user-supplied limit/include to block query-amplification attacks), AND enforces a payload-byte budget (catching 380,369 bytes even at 2 SQL). B is the most tempting trap: the classic JPA mistake of changing List to Set to silence MultipleBagFetchException (unleashing a 174.7x Cartesian slowdown) and assuming Node.js single-threadedness makes global counters safe across await.|||A đúng (Bài 8.3 Demo 2–3, Mục 4–6): (1) Ít câu SQL hơn KHÔNG phải lúc nào cũng nhanh hơn: JOIN hai bảng con 1-nhiều (12 thiết bị × 15 nhật ký mỗi phiếu) nhân số dòng thành tích Đề-các (50 × 12 × 15 = 9.000 dòng, avg_exec=22,94 ms, p95=564,32 ms; bên Hibernate sẽ ném MultipleBagFetchException, và mẹo đổi List sang Set để né ngoại lệ VẪN gây đúng vụ nổ tích Đề-các đó!) — tách thành 3 câu batch gọn giảm xuống 1.400 dòng (50+600+750) và hạ p95 tới 174,7× còn 3,23 ms với cùng gói JSON 109,8 KB; (2) Nạp thừa bằng SELECT * / Prisma include không chọn trường chỉ giữ được p95 2,22 ms trên localhost nhờ băng thông cục bộ gần như vô hạn, nhưng đã làm payload phình 54,2× (8,7 -> 471,5 KB) và lưu lượng ra vọt 64,67 MB/s (bóp nghẹt mạng thật, tăng áp lực GC JSON và dễ lộ nhầm cột nội bộ/PII); và (3) Chốt chặn CI chuẩn phải dùng AsyncLocalStorage (vì Node.js xen kẽ các request đồng thời tại mỗi await — biến đếm toàn cục sẽ trộn lẫn số đếm!), kiểm ĐỒNG THỜI trần số câu SQL (<= 3), tính bất biến O(1) giữa limit=5 và limit=50 (kèm trần cứng cho tham số limit/include của client chống tấn công khuếch đại), VÀ trần kích thước payload theo byte (bắt gọn 380.369 byte dù chỉ có 2 SQL). B là bẫy hấp dẫn nhất: sai lầm kinh điển đổi List sang Set trong JPA để bịt miệng MultipleBagFetchException (thả ra vụ nổ tích Đề-các chậm 174,7×) và nhầm lẫn rằng Node.js đơn luồng thì biến toàn cục không bị lẫn giữa các await."
          },
          {
            "question": "(Numbers from Lesson 8.4 Demos 1–2 on PostgreSQL 14.19, Node v26.8.1, macOS arm64, 10 CPU cores, single run; Prisma/HikariCP config illustrative.)\nYou sweep connection pool size and test multi-instance math on LabFlow (with composite index already in place):\n- Demo 1 (120 concurrent clients, max_connections=200, HikariCP starting heuristic on 10-core SSD = (10*2)+1 = 21):\n  Pool=2 -> 4,010.3 RPS, p95=43.1 ms (wait 28.8 ms, DB 0.5 ms)\n  Pool=12 -> 12,379.2 RPS, p95=15.6 ms (wait 8.2 ms, DB 1.0 ms)\n  Pool=24 -> 16,319.6 RPS (peak!), p95=9.4 ms (wait 3.6 ms, DB 1.5 ms)\n  Pool=60 -> 12,611.1 RPS, p95=18.6 ms (wait 1.9 ms, DB 4.3 ms)\n  Pool=120 -> 12,860.5 RPS (-21.2%), p95=20.1 ms (2.14x worse; wait 0.0 ms, DB 5.8 ms [3.9x slower!]).\n- Demo 2 (max_connections=40, superuser_reserved=3 => 37 usable for labflow_app):\n  Scenario A (4 API x pool=12 + 1 worker x pool=4 = 52 > 37): light traffic with lazy pools looks GREEN (12/37 conns, 0 errors), then traffic spike triggers 50 PG 53300 errors with skewed grabs (api-1=12, api-2=12, api-3=7, api-4=2, worker=4).\n  Scenario B (4 API x pool=6 + 1 worker x pool=4 = 28 <= 37, leaving 9 headroom): 168/168 OK, 0 errors.\n  Scenario C (pool=4, 24 slow 80 ms reqs): pool_timeout=150 ms fails fast (8/24 OK, 16 timeouts, p95_ok=166.5 ms) vs pool_timeout=2,000 ms queues everyone (p95_ok=494.2 ms).\nA teammate sets pool=120 to reach '0.0 ms pool wait', omits explicit Prisma connection_limit in a 1-vCPU Docker container on a 12-core host, and uses HikariCP's default 30-second connection-timeout with zero headroom for rolling deploys.\nWhich sizing conclusion is completely accurate?|||(Số đo từ Bài 8.4 Demo 1–2 trên PostgreSQL 14.19, Node v26.8.1, macOS arm64, 10 nhân CPU, một lần chạy; cấu hình Prisma/HikariCP là minh hoạ.)\nBạn quét cỡ connection pool và thử phép nhân nhiều instance trên LabFlow (đã có composite index chuẩn):\n- Demo 1 (120 client đồng thời, max_connections=200, công thức gợi ý khởi điểm của HikariCP trên SSD 10 nhân = (10*2)+1 = 21):\n  Pool=2 -> 4.010,3 RPS, p95=43,1 ms (chờ 28,8 ms, DB 0,5 ms)\n  Pool=12 -> 12.379,2 RPS, p95=15,6 ms (chờ 8,2 ms, DB 1,0 ms)\n  Pool=24 -> 16.319,6 RPS (đỉnh!), p95=9,4 ms (chờ 3,6 ms, DB 1,5 ms)\n  Pool=60 -> 12.611,1 RPS, p95=18,6 ms (chờ 1,9 ms, DB 4,3 ms)\n  Pool=120 -> 12.860,5 RPS (-21,2%), p95=20,1 ms (xấu 2,14×; chờ 0,0 ms, DB 5,8 ms [chậm 3,9×!]).\n- Demo 2 (max_connections=40, superuser_reserved=3 => còn 37 suất cho labflow_app):\n  Kịch bản A (4 API × pool=12 + 1 worker × pool=4 = 52 > 37): lúc tải vắng pool mở lười báo XANH GIẢ (12/37 kết nối, 0 lỗi), rồi gặp đột biến nổ 50 lỗi PG 53300 kèm chia suất lệch (api-1=12, api-2=12, api-3=7, api-4=2, worker=4).\n  Kịch bản B (4 API × pool=6 + 1 worker × pool=4 = 28 <= 37, dư 9 suất dự phòng): 168/168 OK, 0 lỗi.\n  Kịch bản C (pool=4, 24 request chậm 80 ms): pool_timeout=150 ms thất bại nhanh (8/24 OK, 16 timeout, p95_ok=166,5 ms) vs pool_timeout=2.000 ms xếp hàng dài (p95_ok=494,2 ms).\nĐồng đội đặt pool=120 để đạt '0,0 ms chờ pool', không khai báo tường minh connection_limit của Prisma trong container 1 vCPU chạy trên host 12 nhân, và giữ nguyên connection-timeout mặc định 30 giây của HikariCP cùng 0 suất dự phòng cho deploy cuốn chiếu.\nKết luận định cỡ nào hoàn toàn CHÍNH XÁC?",
            "options": [
              "Pool=120 is optimal because avg wait dropped to 0.0 ms and peak queue hit 0; always budget against full max_connections (40) without subtracting superuser_reserved_connections; and keep HikariCP's 30-second connection-timeout to hide transient spikes safely.|||Pool=120 là tối ưu vì avg wait về 0,0 ms và peak queue bằng 0; luôn tính ngân sách theo trọn max_connections (40) không cần trừ superuser_reserved_connections; và giữ connection-timeout mặc định 30 giây của HikariCP để che mượt mọi đợt đột biến ngắn.",
              "Because Scenario A passed Phase A1 with 0 errors at 12/37 open connections, the 4x12 + 4 = 52 budget is safe for production; omit connection_limit so Prisma auto-detects container cgroups; and treat HikariCP's (cores*2)+1 formula as a rigid law that never needs sweeping.|||Vì Kịch bản A qua Pha A1 với 0 lỗi ở mức 12/37 kết nối nên ngân sách 4×12 + 4 = 52 đủ an toàn cho production; bỏ trống connection_limit để Prisma tự đọc cgroup container; và coi công thức (cores*2)+1 của HikariCP là định luật cứng không cần đo quét lại.",
              "0.0 ms pool wait (Pool=120) is a trap — extra PG backends slow DB exec 3.9x and cut RPS 21.2% vs peak Pool=24; set connection_limit/maximumPoolSize explicitly (avoid host-CPU defaults); budget instances x pool + workers + 2x rolling deploy <= max_connections - superuser_reserved; and use short fail-fast pool_timeout.|||Chờ pool 0,0 ms (Pool=120) là bẫy — thừa tiến trình PG làm DB exec chậm 3,9×, tụt 21,2% RPS so với đỉnh Pool=24; luôn khai báo tường minh connection_limit/maximumPoolSize; tính tổng instance × pool + worker + 2× deploy cuốn chiếu <= max_connections - superuser_reserved; và đặt pool_timeout ngắn.",
              "Fix PG 53300 errors by raising PostgreSQL max_connections from 40 to 2,000 on a 6 GB VPS and assigning pool=200 per instance; ignore rolling-deploy overlap because old containers close connections before new ones boot; and skip application_name tags in connection strings.|||Sửa lỗi PG 53300 bằng cách nâng max_connections của PostgreSQL từ 40 lên 2.000 trên VPS 6 GB và cấp pool=200 mỗi instance; bỏ qua chồng lấn deploy cuốn chiếu vì container cũ luôn đóng kết nối trước khi container mới lên; và bỏ gắn application_name trong chuỗi kết nối."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right (Lesson 8.4 Demos 1–2, Sections 1–3): (1) Demo 1 proved the '0.0 ms pool wait' illusion: HikariCP's (cores*2)+1 (~21 on 10 cores) is only a starting heuristic — sweeping 2 -> 120 measured the sweet spot at Pool=24 (16,319.6 RPS, p95=9.4 ms, avg wait=3.6 ms, DB=1.5 ms), while pushing to Pool=120 cut wait to 0.0 ms ONLY by moving the queue inside PostgreSQL's 120 competing backend processes, slowing DB exec 3.9x (1.5 -> 5.8 ms), slashing RPS 21.2%, and worsening p95 2.14x (20.1 ms); (2) Always set Prisma connection_limit and HikariCP maximumPoolSize EXPLICITLY (never trust defaults that may read the 12-core host CPU instead of a 1-vCPU container or change across ORM versions/adapters); (3) Demo 2 proved why lazy pools create a 'fake green' deployment: 4x12 + 4 = 52 > 37 usable slots (remember to subtract superuser_reserved_connections=3!) looked clean at 12/37 under light load, then blew up with 50 PG 53300 errors and skewed instance starvation (12, 12, 7, 2) under spike — budget total instances x pool + workers + migrations + 2x rolling-deploy overlap (and watch for orphan containers like cuongthai.com's 06/07/2026 race!) <= usable slots, tagging each service with application_name; and (4) Shorten HikariCP's default 30-second connection-timeout / Prisma pool_timeout (e.g., 2–5 s) so overloaded systems fail fast with 503 instead of queueing requests past client/Cloudflare ~100–125 s 524 timeouts. B is the most tempting trap: being fooled by Phase A1's lazy-pool 'fake green' (12/37) and treating HikariCP's heuristic as a rigid rule without measuring.|||C đúng (Bài 8.4 Demo 1–2, Mục 1–3): (1) Demo 1 chứng minh ảo giác 'chờ pool 0,0 ms': công thức (cores*2)+1 của HikariCP (~21 trên 10 nhân) chỉ là mốc khởi điểm để đo — quét từ 2 -> 120 cho đỉnh thật tại Pool=24 (16.319,6 RPS, p95=9,4 ms, chờ 3,6 ms, DB 1,5 ms), còn đẩy lên Pool=120 đưa chờ pool về 0,0 ms CHỈ BẰNG CÁCH đẩy hàng đợi vào bên trong 120 tiến trình PostgreSQL tranh CPU/khoá lẫn nhau, làm DB exec chậm 3,9× (1,5 -> 5,8 ms), tụt 21,2% RPS và p95 xấu 2,14× (20,1 ms); (2) LUÔN khai báo tường minh connection_limit (Prisma) và maximumPoolSize (HikariCP), không tin mặc định vì container dễ đọc nhầm số nhân host hoặc mặc định đổi theo bản ORM/driver adapter; (3) Demo 2 chứng minh vì sao pool mở lười tạo ra bản deploy 'xanh giả': 4×12 + 4 = 52 > 37 suất dùng được (nhớ trừ superuser_reserved_connections=3!) chạy êm 12/37 lúc vắng rồi nổ 50 lỗi PG 53300 và chia suất lệch (12, 12, 7, 2) khi gặp đột biến — luôn tính tổng instance × pool + worker + migration + nhân đôi lúc deploy cuốn chiếu (và canh container mồ côi như sự cố 06/07/2026 của cuongthai.com!) <= số suất khả dụng, kèm gắn application_name; và (4) Rút ngắn connection-timeout mặc định 30 giây của HikariCP / pool_timeout của Prisma (vd 2–5 giây) để thất bại nhanh bằng 503 thay vì xếp hàng quá ngưỡng 524 (~100–125 giây) của Cloudflare. B là bẫy hấp dẫn nhất: bị đánh lừa bởi Pha A1 'xanh giả' của pool mở lười (12/37) và coi công thức HikariCP là định luật cứng khỏi cần đo."
          },
          {
            "question": "(Numbers from Lesson 8.4 Demo 3 & Lesson 8.5 Demo 1 on PostgreSQL 14.19, Node v26.8.1, macOS arm64, single run; PgBouncer config & Prisma $queryRaw illustrative.)\nYou run two real PostgreSQL 14 experiments on LabFlow:\n- Pooler test (Lesson 8.4 Demo 3, max_connections=30 => 27 usable, 10 backend server conns in transaction mode):\n  Case 1 (60 dispersed clients, short tx + 30 ms think time): direct PG rejects 33/60 with PG 53300, whereas transaction pooler achieves 300/300 OK, p95=0.89 ms using only 10/27 PG backends.\n  Case 2 (10 clients sleep 150 ms calling external API inside BEGIN..COMMIT): 30 short (<1 ms) txs inflate 156.9x to p95=139.6 ms (cl_wait=139.1 ms, peak_waiting=30).\n  Case 3 (40 clients running full-table scans): 0 PG 53300 errors, yet p95 inflates 44.2x to 39.3 ms (cl_wait=32.5 ms).\n- Deep pagination test (Lesson 8.5 Demo 1, 300,000 rows in lab_activity_logs, 73 MB table, page_size=20):\n  Single EXPLAIN at depth 250,000: OFFSET = 29.62 ms / 8,774 pages vs Deferred Join = 21.06 ms / 1,047 pages vs Keyset = 0.06 ms / 5 pages (493x faster, 1,755x fewer pages!). Exact SELECT count(*) = 31.24 ms / 824 pages vs pg_class.reltuples estimate < 0.1 ms.\n  24 concurrent clients at depth 200,000: OFFSET = 478.9 RPS / p95=68.23 ms / 7,020.0 pg -> Deferred Join = 816.2 RPS / p95=53.11 ms / 850.1 pg -> Keyset = 10,782.0 RPS (22.5x) / p95=3.25 ms (21.0x) / 4.0 pg.\nA teammate proposes deploying PgBouncer in front of PostgreSQL to cure both slow full-table scans and deep OFFSET 200,000 pagination, while running SELECT count(*) on every page click and using WHERE created_at < $1 (without id tie-breaker) for keyset pagination.\nWhich architectural verdict is completely accurate?|||(Số đo từ Bài 8.4 Demo 3 & Bài 8.5 Demo 1 trên PostgreSQL 14.19, Node v26.8.1, macOS arm64, một lần chạy; cấu hình PgBouncer & Prisma $queryRaw là minh hoạ.)\nBạn chạy hai thực nghiệm PostgreSQL 14 thật trên LabFlow:\n- Thử nghiệm Pooler (Bài 8.4 Demo 3, max_connections=30 => 27 suất khả dụng, 10 kết nối PG nền ở chế độ transaction):\n  Ca 1 (60 client phân tán, tx ngắn + nghỉ 30 ms): nối thẳng PG từ chối 33/60 bằng PG 53300, còn qua transaction pooler đạt 300/300 OK, p95=0,89 ms chỉ dùng 10/27 tiến trình PG.\n  Ca 2 (10 client gọi API ngoài 150 ms bên trong BEGIN..COMMIT): 30 tx ngắn (<1 ms) phình 156,9× lên p95=139,6 ms (cl_wait=139,1 ms, peak_waiting=30).\n  Ca 3 (40 client chạy quét toàn bảng): 0 lỗi PG 53300, nhưng p95 phình 44,2× lên 39,3 ms (cl_wait=32,5 ms).\n- Thử nghiệm phân trang sâu (Bài 8.5 Demo 1, 300.000 dòng lab_activity_logs, bảng 73 MB, 20 dòng/trang):\n  EXPLAIN đơn lẻ ở độ sâu 250.000: OFFSET = 29,62 ms / 8.774 trang vs Deferred Join = 21,06 ms / 1.047 trang vs Keyset = 0,06 ms / 5 trang (nhanh 493×, ít hơn 1.755× trang!). Đếm đúng SELECT count(*) = 31,24 ms / 824 trang vs ước lượng pg_class.reltuples < 0,1 ms.\n  24 client đồng thời ở độ sâu 200.000: OFFSET = 478,9 RPS / p95=68,23 ms / 7.020,0 trang -> Deferred Join = 816,2 RPS / p95=53,11 ms / 850,1 trang -> Keyset = 10.782,0 RPS (22,5×) / p95=3,25 ms (21,0×) / 4,0 trang.\nĐồng đội đề xuất dựng PgBouncer trước PostgreSQL để chữa cả truy vấn quét toàn bảng lẫn phân trang OFFSET 200.000, vẫn chạy SELECT count(*) mỗi lần chuyển trang và viết keyset chỉ bằng WHERE created_at < $1 (không kèm khoá phụ id phá hoà).\nKết luận kiến trúc nào hoàn toàn CHÍNH XÁC?",
            "options": [
              "PgBouncer transaction mode cures both full-table-scan CPU saturation and idle-in-transaction stalls by multiplexing queries across extra virtual CPU cores; keep OFFSET 200,000 because PgBouncer caches all 7,020 page reads; and run SELECT count(*) on every click since 31.24 ms stays tiny under concurrency.|||PgBouncer chế độ transaction chữa cả bão hoà CPU quét toàn bảng lẫn kẹt idle-in-transaction nhờ thêm nhân CPU ảo; giữ OFFSET 200.000 vì PgBouncer tự cache 7.020 trang đọc; và cứ chạy SELECT count(*) mỗi cú bấm vì 31,24 ms vẫn rất nhỏ dưới tải đồng thời.",
              "Deploy PgBouncer even on a single-VPS stack with 1 Express container and pool=10; write keyset as WHERE created_at < $1 without id because PostgreSQL timestamps never collide within the same millisecond; and avoid Deferred Join because it still touches all 7,020 heap pages like plain OFFSET.|||Dựng PgBouncer ngay cả trên 1 VPS chỉ có 1 container Express dùng pool=10; viết keyset bằng WHERE created_at < $1 không cần id vì mốc thời gian PostgreSQL không bao giờ trùng nhau; và tránh Deferred Join vì nó vẫn chạm đủ 7.020 trang heap y hệt OFFSET thường.",
              "Deferred Join makes deep pagination O(1) just like Keyset, so use Deferred Join everywhere and drop Keyset cursors; leave ?page= uncapped because attackers cannot amplify OFFSET cost; and keep external 150 ms HTTP calls inside BEGIN..COMMIT since PgBouncer transaction mode frees idle connections mid-transaction.|||Deferred Join biến phân trang sâu thành O(1) y hệt Keyset nên dùng nó ở mọi nơi thay Keyset; khỏi đặt trần ?page= vì kẻ tấn công không khuếch đại được OFFSET; và cứ để gọi HTTP ngoài 150 ms trong BEGIN..COMMIT vì PgBouncer transaction tự nhả kết nối giữa giao dịch.",
              "PgBouncer fixes connection fan-out (60 -> 10 backends, 0 53300), NOT idle-in-transaction (156.9x) or slow-scan CPU saturation (44.2x); use composite-key Keyset (created_at, id) (22.5x RPS, 4.0 pg), reserve Deferred Join + max-page cap for mandatory numbered UI, and replace per-click count(*) with LIMIT+1 or reltuples.|||PgBouncer giải quyết phân tán nhiều kết nối (60 -> 10 nền, 0 lỗi 53300), KHÔNG chữa idle-in-transaction (156,9×) hay bão hoà CPU (44,2×); dùng Keyset cặp khoá (created_at, id) (22,5× RPS, 4,0 trang), chỉ dùng Deferred Join + trần trang khi UI ép nhảy số, và thay count(*) bằng LIMIT+1 hoặc reltuples."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right (Lesson 8.4 Demo 3 & Lesson 8.5 Demo 1): (1) PgBouncer in transaction mode shines when many dispersed pods/serverless workers hold idle connections (Case 1: 60 clients -> 10 PG backends, eliminating 33/60 PG 53300 rejections at p95=0.89 ms; note a single VPS with 1 app container and pool=10 usually does NOT even need PgBouncer yet!), yet it CANNOT add DB CPU or fix bad transactions: 150 ms idle-in-transaction pinned all 10 server connections inflating short txs 156.9x (p95=139.6 ms), and full-table scans still inflated p95 44.2x (39.3 ms); (2) OFFSET N is O(N) because PostgreSQL must scan and discard N rows (depth 250k: 8,774 pages / 29.62 ms; concurrent depth 200k: 478.9 RPS / 7,020 pg) — Keyset pagination is O(1) (4.0 pages, 10,782.0 RPS = 22.5x RPS, 21.0x faster p95), and MUST use a deterministic tie-breaker tuple (created_at, id) with a matching composite index so equal timestamps never drop or duplicate rows; (3) Deferred Join (scanning only index IDs first, then joining back for 20 rows) cuts pages from 7,020 -> 850.1 (1.7x RPS) as a pragmatic fallback when business UI mandates numbered page jumps, STILL O(N) so pair it with a hard max-page cap to block ?page=50000 DoS amplification; and (4) Drop exact SELECT count(*) (31.24 ms / 824 pages every click!) — fetch LIMIT + 1 for hasNext or read pg_class.reltuples (<0.1 ms) for approximate totals. C is the most tempting trap: mistaking Deferred Join for O(1) and assuming PgBouncer releases a backend connection mid-transaction during idle-in-transaction.|||D đúng (Bài 8.4 Demo 3 & Bài 8.5 Demo 1): (1) PgBouncer chế độ transaction toả sáng khi hàng chục pod/worker phân tán giữ nhiều kết nối nhàn rỗi (Ca 1: 60 client -> 10 tiến trình PG nền, xoá sạch 33/60 lỗi PG 53300 với p95=0,89 ms; lưu ý 1 VPS chỉ có 1 app dùng pool=10 thường CHƯA cần dựng thêm PgBouncer!), nhưng nó KHÔNG tạo thêm CPU cho DB hay chữa được giao dịch xấu: 150 ms idle-in-transaction ghim cứng 10 kết nối nền làm tx ngắn phình 156,9× (p95=139,6 ms), và quét toàn bảng vẫn đẩy p95 phình 44,2× (39,3 ms); (2) OFFSET N có độ phức tạp O(N) vì PostgreSQL phải duyệt rồi bỏ N dòng (độ sâu 250k: 8.774 trang / 29,62 ms; tải đồng thời độ sâu 200k: 478,9 RPS / 7.020 trang) — Keyset pagination là O(1) (4,0 trang, 10.782,0 RPS = 22,5× RPS, p95 nhanh 21,0×), và BẮT BUỘC dùng cặp khoá phá hoà xác định (created_at, id) kèm composite index khớp để các dòng trùng mốc thời gian không bị rớt hay lặp; (3) Deferred Join (duyệt chỉ mục lấy ID trước rồi mới JOIN lại lấy 20 dòng) hạ trang từ 7.020 -> 850,1 (1,7× RPS) làm phương án thực dụng khi UI bắt buộc nhảy số trang, nhưng VẪN là O(N) nên phải kèm trần số trang tối đa chống tấn công khuếch đại ?page=50000; và (4) Bỏ SELECT count(*) chính xác (31,24 ms / 824 trang mỗi cú bấm!) — lấy LIMIT + 1 để biết hasNext hoặc đọc ước lượng pg_class.reltuples (<0,1 ms). C là bẫy hấp dẫn nhất: nhầm Deferred Join thành O(1) và tưởng PgBouncer nhả kết nối PG giữa giao dịch đang idle-in-transaction."
          },
          {
            "question": "(Numbers from Lesson 8.5 Demos 2–3 on PostgreSQL 14.19 + Redis 8.2.2, Node v26.8.1, macOS arm64, single run.)\nYou stress-test hot-row write contention on lab_room_stats (24–32 concurrent writers) and inspect live locks:\n- Demo 2A (24 writers): spread across 500 rooms = 56,199.2 RPS (p95=0.75 ms) -> 1 hot row short tx = 10,059.6 RPS (-5.6x, p95=6.93 ms) -> adding 20 ms work inside BEGIN..COMMIT collapses throughput 1,294.6x to 43.4 RPS (p95=1,176.97 ms, +1,569.7x!). Adding lock_timeout='80ms' alone catches 0 PG 55P03 errors (p95=1,199.83 ms!), whereas adding statement_timeout='80ms' cuts p95 to 97.15 ms (311 fail-fast 57014 errors). Meanwhile fillfactor=80 + no index on view_count yields 79,563/79,746 (99.8%) HOT updates.\n- Demo 2B (live lock tree): api-checkout-slow (pid 54624, state='idle in transaction', blocked_by={}) blocks api-checkin-1 (Lock/transactionid, {54624}), which queues api-checkin-2..3 (Lock/tuple, {54625} and {54625,54626}); api-checkin-4 (lock_timeout='80ms') exits immediately with PG 55P03; log_lock_waits=on logs waits past deadlock_timeout=50ms.\n- Demo 3 (32 HTTP POST writers, 3 ms tx work): 1 hot row baseline = 238.3 RPS (p95=256.24 ms) -> 16 PG shards = 4,044.4 RPS (17.0x, p95=9.81 ms, 100% PG durable) -> Redis INCR + atomic Lua flush every 100 ms = 18,825.4 RPS (79.0x, p95=2.11 ms, only 14 PG UPDATEs for 26,372 hits = 1,884x fewer writes) -> Redis queue + Worker UNNEST(100) = 11,115.6 RPS (46.6x, p95=5.51 ms, 485 INSERTs for 15,599 distinct events).\nA teammate wants to fix the 20 ms hot-row stall with lock_timeout='80ms' alone, add a B-tree index on view_count, kill api-checkin-1 (pid 54625) first during the lock incident, and move strict financial/slot-inventory writes to lossy Redis INCR batching.\nWhich synthesis fixes EVERY mistake?|||(Số đo từ Bài 8.5 Demo 2–3 trên PostgreSQL 14.19 + Redis 8.2.2, Node v26.8.1, macOS arm64, một lần chạy.)\nBạn đo tranh chấp ghi trên dòng nóng lab_room_stats (24–32 client ghi đồng thời) và soi khoá sống:\n- Demo 2A (24 client ghi): rải đều 500 phòng = 56.199,2 RPS (p95=0,75 ms) -> 1 dòng nóng tx ngắn = 10.059,6 RPS (-5,6×, p95=6,93 ms) -> thêm 20 ms việc trong BEGIN..COMMIT làm thông lượng rơi 1.294,6× còn 43,4 RPS (p95=1.176,97 ms, phình 1.569,7×!). Chỉ thêm lock_timeout='80ms' bắt đúng 0 lỗi PG 55P03 (p95=1.199,83 ms!), còn thêm statement_timeout='80ms' cắt p95 xuống 97,15 ms (311 lỗi 57014 thất bại nhanh). Đồng thời fillfactor=80 + không gắn index lên view_count giúp đạt 79.563/79.746 (99,8%) HOT update.\n- Demo 2B (cây khoá sống): api-checkout-slow (pid 54624, state='idle in transaction', blocked_by={}) chặn api-checkin-1 (Lock/transactionid, {54624}), kéo theo api-checkin-2..3 xếp hàng (Lock/tuple, {54625} và {54625,54626}); api-checkin-4 (lock_timeout='80ms') thoát ngay với PG 55P03; log_lock_waits=on tự ghi log khi chờ quá deadlock_timeout=50ms.\n- Demo 3 (32 client HTTP POST, 3 ms việc trong tx): mốc 1 dòng nóng = 238,3 RPS (p95=256,24 ms) -> chia 16 shard PG = 4.044,4 RPS (17,0×, p95=9,81 ms, bền vững 100% trong PG) -> gom ghi Redis INCR + Lua xả nguyên tử mỗi 100 ms = 18.825,4 RPS (79,0×, p95=2,11 ms, chỉ 14 lệnh UPDATE PG cho 26.372 lượt = ít ghi hơn 1.884×) -> hàng đợi Redis + Worker UNNEST(100) = 11.115,6 RPS (46,6×, p95=5,51 ms, 485 INSERT cho 15.599 sự kiện riêng).\nĐồng đội muốn chữa kẹt dòng nóng 20 ms chỉ bằng lock_timeout='80ms', gắn thêm B-tree index lên cột view_count, huỷ api-checkin-1 (pid 54625) trước trong sự cố khoá, và chuyển cả giao dịch trừ suất/tài chính nghiêm ngặt sang gom ghi Redis INCR.\nTổng hợp nào sửa ĐÚNG mọi sai lầm?",
            "options": [
              "Keep lock_timeout='80ms' alone since it caps total wait across all ctid hops; add a B-tree index on view_count to accelerate HOT updates; kill api-checkin-1 (pid 54625) because it holds the Lock/tuple blocking pid 54626; and move strict financial/inventory counters to Redis INCR + 100 ms flush since 79.0x RPS has zero trade-offs.|||Giữ một mình lock_timeout='80ms' vì nó chặn trọn tổng thời gian chờ qua mọi bước nhảy ctid; thêm B-tree index lên view_count để tăng tốc HOT update; huỷ api-checkin-1 (pid 54625) vì nó giữ Lock/tuple chặn pid 54626; và đưa bộ đếm tài chính/tồn kho sang Redis INCR + xả 100 ms vì 79,0× RPS không có đánh đổi gì.",
              "Move non-DB work out of transactions; pair lock_timeout + statement_timeout + idle_in_transaction_session_timeout (lock_timeout resets per ~20 ms ctid hop!); keep view_count unindexed + fillfactor=80 (99.8% HOT); handle root blocker blocked_by={} (pid 54624, not 54625); and match durability (16 PG shards for strict ACID, Redis INCR only for loss-tolerant counters, queue+UNNEST for async events).|||Đưa việc ngoài DB ra khỏi giao dịch; ghép lock_timeout + statement_timeout + idle_in_transaction_session_timeout (lock_timeout đặt lại theo từng bước ctid ~20 ms!); giữ view_count không index + fillfactor=80 (99,8% HOT); xử kẻ chặn gốc blocked_by={} (pid 54624, không phải 54625); và chọn theo độ bền (16 shard PG cho ACID chặt, Redis INCR cho bộ đếm chịu mất ngắn, hàng đợi+UNNEST cho sự kiện nền).",
              "Raise deadlock_timeout from 50 ms to 30 seconds so log_lock_waits stops firing; move the 20 ms external work inside SERIALIZABLE transactions for extra safety; always index every hot counter column to reduce MVCC bloat; and replace all sharded PG writes with Redis INCR even when losing 100 ms of bookings on crash is unacceptable.|||Tăng deadlock_timeout từ 50 ms lên 30 giây để log_lock_waits ngừng ghi; đưa 20 ms việc ngoài vào giao dịch SERIALIZABLE cho an toàn hơn; luôn gắn index lên mọi cột đếm nóng để giảm phình MVCC; và thay toàn bộ ghi shard PG bằng Redis INCR kể cả khi không chấp nhận mất 100 ms đơn đặt phòng lúc sập máy.",
              "Query pg_stat_statements to spot root blocker pid 54624 while it is still stuck idle in transaction; trust lock_timeout='80ms' to cancel any hot-row queue regardless of commit speed; set fillfactor=100 so heap pages pack tighter for HOT updates; and skip lock_timeout during production DDL ALTER TABLE migrations.|||Tra pg_stat_statements để tìm kẻ chặn gốc pid 54624 trong lúc nó đang kẹt idle in transaction; tin rằng lock_timeout='80ms' cắt được mọi hàng đợi dòng nóng bất kể tốc độ commit; đặt fillfactor=100 để trang heap nén chặt hơn cho HOT update; và bỏ qua lock_timeout khi chạy migration DDL ALTER TABLE trên production."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right (Lesson 8.5 Demos 2–3, Sections 2–4): (1) Holding 20 ms of non-DB work inside BEGIN..COMMIT on 1 hot row caps throughput at 1,000/20 = 50 RPS (measured 43.4 RPS, -1,294.6x, p95=1,176.97 ms!) — move every non-DB call outside the transaction; (2) Demo 2A revealed the subtle lock_timeout blind spot: when predecessors commit every ~20 ms (< 80 ms), waiting sessions hop from tuple version (ctid) to tuple version and reset the lock_timeout timer each hop (0 55P03 errors, p95=1,199.83 ms!) — you MUST pair lock_timeout (which catches a single long blocker like pid 54624 in Demo 2B and protects DDL ALTER TABLE migrations!) WITH statement_timeout (cutting p95 to 97.15 ms via 311 fail-fast 57014 errors) AND idle_in_transaction_session_timeout; (3) Indexing view_count DESTROYS HOT (Heap-Only Tuple) updates, forcing index bloat and heavier VACUUM — keep hot counter columns unindexed and leave free space per page with fillfactor=80 (99.8% HOT updates!); (4) In Demo 2B's live lock tree (pg_stat_activity + pg_locks + pg_blocking_pids(), NOT pg_stat_statements which only logs finished queries!), pid 54625 is a VICTIM waiting on {54624} — always trace to the root blocker with blocked_by={} (pid 54624 api-checkout-slow, idle in transaction); and (5) Match write scaling to durability: 16 PG shards (17.0x RPS, 4,044.4) keeps 100% PostgreSQL ACID durability (sum shards on read) for strict inventory/financial totals; Redis INCR + atomic Lua flush (79.0x RPS, 1,884x fewer PG UPDATEs) fits loss-tolerant view/hit counters (a crash loses at most the unflushed 100 ms window); and Redis Queue + Worker UNNEST batching (46.6x RPS, 485 INSERTs for 15,599 rows) fits distinct async audit/event logs. A is the most tempting trap: trusting lock_timeout alone, thinking an index speeds up HOT updates, killing the middle victim pid 54625, and ignoring Redis flush durability trade-offs.|||B đúng (Bài 8.5 Demo 2–3, Mục 2–4): (1) Ôm 20 ms việc ngoài DB trong BEGIN..COMMIT trên 1 dòng nóng khoá cứng trần thông lượng ở 1.000/20 = 50 RPS (đo thật 43,4 RPS, tụt 1.294,6×, p95=1.176,97 ms!) — phải đưa mọi việc ngoài DB ra khỏi giao dịch; (2) Demo 2A phơi bày điểm mù tinh vi của lock_timeout: khi các phiên trước commit đều mỗi ~20 ms (< 80 ms), phiên chờ tỉnh dậy nhảy qua từng phiên bản dòng (ctid) và đồng hồ lock_timeout bị đặt lại mỗi bước (bắt 0 lỗi 55P03, p95=1.199,83 ms!) — BẮT BUỘC ghép lock_timeout (bắt 1 kẻ chặn lâu như pid 54624 ở Demo 2B và bảo vệ DDL ALTER TABLE khi migration!) CÙNG statement_timeout (cắt p95 còn 97,15 ms với 311 lỗi 57014 thất bại nhanh) VÀ idle_in_transaction_session_timeout; (3) Gắn index lên cột view_count sẽ PHÁ HUỶ HOT (Heap-Only Tuple) update, gây phình index và nặng VACUUM — giữ cột đếm nóng không có index và chừa khoảng trống trên trang bằng fillfactor=80 (đạt 99,8% HOT update!); (4) Trong cây khoá sống ở Demo 2B (pg_stat_activity + pg_locks + pg_blocking_pids(), KHÔNG phải pg_stat_statements vì nó chỉ ghi câu đã xong!), pid 54625 chỉ là NẠN NHÂN đang chờ {54624} — luôn truy về kẻ chặn gốc có blocked_by={} (pid 54624 api-checkout-slow, idle in transaction); và (5) Chọn kiến trúc ghi theo yêu cầu độ bền: chia 16 shard PG (17,0× RPS, 4.044,4) giữ 100% độ bền ACID trong PG (cộng dồn khi đọc) cho tồn kho/tài chính nghiêm ngặt; gom ghi Redis INCR + Lua xả nguyên tử (79,0× RPS, ít hơn 1.884× lệnh UPDATE PG) chỉ dành cho bộ đếm chịu mất cửa sổ 100 ms lúc sập máy (lượt xem/nhấp); và Hàng đợi Redis + Worker UNNEST (46,6× RPS, 485 INSERT cho 15.599 dòng) cho nhật ký/sự kiện riêng chạy nền. A là bẫy hấp dẫn nhất: tin một mình lock_timeout, tưởng gắn index tăng tốc HOT update, giết nhầm nạn nhân giữa hàng pid 54625 và bỏ qua đánh đổi mất dữ liệu của gom ghi Redis."
          }
        ]
      },
    },
  ],
};
