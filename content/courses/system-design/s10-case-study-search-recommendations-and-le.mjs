/**
 * system-design — Chapter 10 — Case study: search, recommendations and leaderboards / Chương 10 — Case study: tìm kiếm, gợi ý và bảng xếp hạng
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-system-design/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-28T09:45. GIỮ slug + title chương (seeder neo bằng chúng).
 */
import G10_1 from './giang/sysd-10-1.mjs';
import G10_2 from './giang/sysd-10-2.mjs';
import G10_3 from './giang/sysd-10-3.mjs';
import G10_4 from './giang/sysd-10-4.mjs';

export default {
  title: "Chapter 10 — Case study: search, recommendations and leaderboards|||Chương 10 — Case study: tìm kiếm, gợi ý và bảng xếp hạng",
  description: "Đọc nhiều, tính nặng, trả lời nhanh.",
  lessons: [
    {
      title: "10.1 — Search and typeahead as a system|||10.1 — Tìm kiếm và gợi ý gõ như một hệ thống",
      slug: "sysd-10-1-tim-kiem",
      type: "LESSON",
      isFreePreview: true,
      description: "Thiết kế tìm kiếm và gợi ý gõ (typeahead) như một hệ thống hoàn chỉnh: ước lượng bội số phím gõ và chi phí, đồng bộ chỉ mục không lệch bằng Transactional Outbox và Version Guard, reindex không downtime bằng Alias Swap, so sánh Trie Top-K vs Edge N-gram với tiếng Việt không dấu.",
      content: `
${G10_1}
<div class="ml-en">
<span class="eyebrow">Chapter 10 · Lesson 10.1 · Case study: search, recommendations and leaderboards</span>
<h2>Search and typeahead as a system: decoupled indexes, drift-free sync, and sub-50 ms responses on every keystroke</h2>
<p class="lead">In Chapter 9 you protected finite inventory under extreme write contention. In <strong>Chapter 10 (Search, Recommendations, and Leaderboards)</strong>, the physics flips to the opposite extreme: <strong>read-heavy, compute-heavy workloads that must answer in milliseconds</strong>. Adding a search box is never just writing one SQL query — once every keystroke fires a typeahead request and catalog rows change every second, search becomes a separate distributed system with its own data pipeline, index lifecycle, memory budget, and attack surface. In this lesson you will model keystroke amplification, index RAM/disk footprints, and monthly costs with runnable code; build a drift-free <strong>Transactional Outbox + Bulk Relay + Version Guard + Zero-Downtime Alias Reindex</strong> pipeline on <code>node:sqlite</code>; and benchmark a <strong>Pre-computed Top-K Trie</strong> against an <strong>Edge N-gram Inverted Index</strong> (with accent folding and 1-edit typo fallback) on 25,000 bilingual phrases.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/postgresql/learn?lessonSlug=postgresql-13-3-full-text-search">PostgreSQL — 13.3 Full-text search: tsvector, tsquery and ranking</a>, <a href="/courses/postgresql/learn?lessonSlug=postgresql-13-4-trigram">PostgreSQL — 13.4 Trigram search (pg_trgm)</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-5-5-trie">Coding Interview Prep — 5.4 Trie: prefix tree and search suggestions</a>, and <a href="/courses/api-design/learn?lessonSlug=api-12-3-mo-rong">API &amp; System Design — 12.5 Making it scale: cache, transactional outbox and queues</a> (plus frontend <code>useDebounce</code> in <a href="/courses/react/learn?lessonSlug=rx-4-4-custom-hook">React — 4.4</a> and the four Prisma query levels in <a href="/courses/prisma-orm/learn?lessonSlug=pr-5-5-tim-kiem">Prisma ORM — 5.5</a>): how lexemes, <code>GIN</code> indexes, basic Trie nodes, and email outbox tables work individually. We will <strong>not</strong> repeat <code>to_tsvector(&apos;english&apos;, ...)</code> syntax or booking-email outbox examples here — instead, this lesson elevates search and typeahead into a <strong>complete production system</strong>: keystroke QPS math, when to keep PostgreSQL vs. split out a dedicated search engine, preventing dual-write drift and out-of-order overwrites, zero-downtime alias reindexing, and comparing Top-K Trie vs. Edge N-gram at scale.</p></div>

<p>This lesson opens Chapter 10. Right after this, <a href="/courses/system-design/learn?lessonSlug=sysd-10-2-goi-y">Lesson 10.2</a> designs offline-plus-online recommendation pipelines and vector search for &quot;similar lessons&quot;, <a href="/courses/system-design/learn?lessonSlug=sysd-10-3-bang-xep-hang">Lesson 10.3</a> builds real-time leaderboards and approximate counters (Redis Sorted Sets, HyperLogLog, batched writes), and <a href="/courses/system-design/learn?lessonSlug=sysd-10-4-lab">Lesson 10.4</a> pulls the whole chapter together in a hands-on lab. Whenever you are ready to go deep into Lucene internals, custom Vietnamese analyzers, BM25 tuning, shard sizing, and operating Elasticsearch or OpenSearch clusters, you will study those in full detail in the dedicated <a href="/courses/search-elasticsearch">Search: Elasticsearch, OpenSearch &amp; PostgreSQL Full-Text</a> course.</p>

<p><em>EduHive in this lesson is a fictional learning platform for 50 universities. It is our worked example, and its numbers are assumptions. Your own capstone, LabFlow, only gets requirements and hints, so you design it yourself. The usage numbers of <code>cuongthai.com</code> in the tables are assumptions too, not measurements.</em></p>

<h3>1. Why search and typeahead are a separate system — not just another SQL query</h3>

<p>Most teams start by adding <code>WHERE title ILIKE &apos;%keyword%&apos;</code> to their main OLTP (<em>Online Transaction Processing</em> — the transactional primary database handling inserts, updates, and bookings) PostgreSQL table. At 500 rows it feels instant. At 500,000 rows with 200 users typing at once, three things break simultaneously: sequential scans chew through CPU and shared buffers, typeahead keystrokes multiply query volume by an order of magnitude, and slow search queries starve checkout or lab-booking transactions sharing the exact same database connection pool.</p>

<p><strong>Four everyday analogies to lock in how search systems work:</strong></p>
<ul>
  <li><strong>OLTP Primary DB vs. Search Index (Inverted Index) = The master invoice ledger filed by ID vs. the keyword index at the back of a textbook:</strong> The master ledger guarantees no record is ever lost or double-charged when someone edits row #4821. The keyword index at the back of the book maps every word (<code>oscilloscope</code>) directly to page numbers (<code>14, 88, 213</code>) so you find every match in one flip without reading all 600 pages.</li>
  <li><strong>Naive Dual-Write vs. Transactional Outbox / CDC = Updating the wall directory board by hand vs. dropping a carbon-copy slip into an outbox tray:</strong> If a clerk writes a new room assignment in the ledger and then walks over to update the lobby directory board, a power outage or phone call halfway through leaves the lobby board permanently wrong. Dropping a change slip into an outbox tray <em>in the same motion</em> as writing the ledger means the mail runner will always pick it up and update the lobby board — even after a crash.</li>
  <li><strong>Typeahead (Autocomplete) = A sharp librarian who hears two syllables and immediately holds up the 5 most borrowed books:</strong> Instead of waiting until you finish spelling an entire 30-character equipment model name and then walking down every aisle, the librarian already has the top 5 most popular matches pre-sorted by opening letters right on the front desk.</li>
  <li><strong>Zero-Downtime Reindex + Alias Swap = Building a brand-new index cabinet next door and swapping the &quot;Active Directory&quot; nameplate in 1 millisecond:</strong> You never close the library for two hours to rearrange cards inside the live cabinet. You fill Cabinet V2 in the background, copy any changes that arrived while you worked, verify the counts match, and flip the pointer from V1 to V2 atomically.</li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 · Client Guard &amp; Edge Prefix Cache</span><span class="lz-v">Frontend debounces keystrokes (200–300 ms), enforces minimum 2 characters, and cancels stale in-flight fetches with <code>AbortController</code>. CDN / Redis caches hot short prefixes (<code>&quot;po&quot;</code>, <code>&quot;may&quot;</code>, <code>&quot;re&quot;</code>) for 30–300s — typically modeled to absorb ~60–85% of typeahead traffic under skewed query distributions before requests reach origin servers.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · Low-Latency Typeahead Tier (&lt; 50 ms p99)</span><span class="lz-v">Serves instant prefix or multi-word suggestions from an in-memory <strong>Top-K Trie</strong>, an <strong>Edge N-gram</strong> index, or Redis. Ranked by query popularity + recency, decoupled from full-document storage so one slow catalog query never stalls keystrokes.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · Full-Text Search Engine (&lt; 200 ms p99)</span><span class="lz-v">PostgreSQL <code>tsvector</code> + <code>pg_trgm</code> at small scale, or a dedicated inverted-index cluster (Elasticsearch / OpenSearch / Meilisearch / Typesense) at larger scale. Handles multi-field BM25 relevance scoring, diacritic folding, faceted filters, highlights, and fuzzy typo tolerance.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 · OLTP Source of Truth &amp; Sync Pipeline</span><span class="lz-v">PostgreSQL owns canonical writes and writes a matching change record into <code>search_outbox</code> in the <strong>same ACID transaction</strong> (or streams WAL changes via CDC). A Bulk Relay worker batches updates to Layer 2 and Layer 3 with monotonic <code>version</code> guards so searches stay fresh without coupling write availability to search uptime.</span></div>
</div>

<h4>When PostgreSQL is enough vs. when to split out a dedicated search engine</h4>
<p>A common junior mistake is installing a full Elasticsearch cluster on day one because &quot;big tech uses it.&quot; A common senior mistake is keeping PostgreSQL past the point where fuzzy ranking, faceted aggregations, and Vietnamese/English analyzers drown OLTP writes. Decide using concrete boundaries, not hype:</p>

<table>
  <thead>
    <tr>
      <th>Criterion</th>
      <th>Stay on PostgreSQL (FTS + <code>pg_trgm</code> + Redis cache)</th>
      <th>Add a dedicated Search Engine (OpenSearch / Elasticsearch / Meilisearch / Typesense)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Dataset &amp; query volume</strong></td>
      <td>Up to ~100k–500k searchable rows; peak full-search QPS &lt; ~20–50 req/s.</td>
      <td>Hundreds of thousands to billions of documents; high concurrent search + faceted filter load.</td>
    </tr>
    <tr>
      <td><strong>Relevance &amp; language needs</strong></td>
      <td>Basic weighted title/body matching (<code>setweight</code>), simple accent removal (<code>unaccent</code>), trigram similarity on short fields.</td>
      <td>BM25 scoring across many fields, custom synonym dictionaries, multi-word Edge N-gram typeahead, phonetic/fuzzy matching, dynamic faceted counts, business-signal boosting.</td>
    </tr>
    <tr>
      <td><strong>Consistency &amp; ops overhead</strong></td>
      <td><strong>Strongest simplicity:</strong> zero sync lag, zero drift, one backup/restore pipeline, one database to secure.</td>
      <td><strong>Eventual consistency (typically 0.5–5s lag):</strong> requires Outbox/CDC sync pipeline, reindex + alias workflow, separate cluster monitoring, TLS/auth hardening, and extra RAM/cost.</td>
    </tr>
    <tr>
      <td><strong>Memory &amp; failure isolation</strong></td>
      <td>Shares RAM, CPU, and connection pool with primary OLTP writes — a bad search query can hurt checkout/bookings.</td>
      <td>Isolated compute and memory: search traffic spikes or complex aggregations never touch PostgreSQL OLTP transactions.</td>
    </tr>
  </tbody>
</table>

<div class="note-ct"><p><strong>Real-world constraints from <code>cuongthai.com</code> and EduHive:</strong> Remember two hard operational realities from <code>cuongthai.com</code>: (1) Production runs on a <strong>single 6 GB RAM VPS</strong> hosting Next.js, Express, PostgreSQL, Redis, and nginx — where heavy processes previously got OOM-killed (<code>Exited (137)</code>) and disk once dropped to <code>1.8 GB</code>. Dropping a JVM-based search engine onto that exact same 6 GB VPS would steal memory from PostgreSQL shared buffers and trigger OOM crashes. At <code>cuongthai.com</code> / EduHive&apos;s Stage 1 scale (tens of thousands of courses, lessons, CT Work tasks, and lab devices), <strong>PostgreSQL <code>tsvector</code> + <code>unaccent</code> + <code>pg_trgm</code></strong> paired with a lightweight <strong>in-memory Top-K Trie or Redis prefix cache</strong> costs almost zero extra RAM and has zero cluster-sync failure modes. (2) Because <strong>Cloudflare cuts HTTP requests running past ~100–125 seconds (HTTP 524)</strong>, whenever you later run a full search reindex, you must <em>never</em> trigger it as a blocking HTTP request — it must run as an asynchronous background worker with alias swap.</p></div>

<h3>2. Numbers first, diagrams second: keystroke amplification, index memory, and monthly cost</h3>

<p>Never size a search system from &quot;how many times users hit Enter.&quot; If a user types <code>may hien song</code> (13 characters), a naive typeahead input fires 13 requests before a single full search happens — multiplying peak QPS by <strong>10×–15×</strong>! Demo 1 (<code>chay/sysd-10-1-tim-kiem/01-uoc-luong-tim-kiem-va-chi-phi.mjs</code>) puts explicit, overridable assumptions on the table across three assumed scales (<code>cuongthai.com / EduHive</code> at 5k DAU, a mid-size LMS/e-commerce platform at 100k DAU, and a large marketplace at 2M DAU):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-10-1-tim-kiem/01-uoc-luong-tim-kiem-va-chi-phi.mjs (excerpt: keystroke QPS &amp; Trie RAM math)</span>
const dailySearches = sc.dau * SEARCHES_PER_DAU;
const fullAvgQps = dailySearches / 86_400;
const fullPeakQps = fullAvgQps * PEAK_MULTIPLIER;
const rawTypeaheadPeak = fullPeakQps * AVG_QUERY_CHARS;
const debouncedPeak = fullPeakQps * DEBOUNCE_REQ_PER_SEARCH;
const originTypeaheadPeak = debouncedPeak * (1 - PREFIX_CACHE_HIT_PCT / 100);

<span class="tok-comment">// Disk footprint (2 replicas) vs. in-memory Top-K Trie RAM</span>
const rawMB = (sc.docs * RAW_DOC_KB) / 1024;
const edgeMB = rawMB * 3.2 * 2;
const trieMB = (sc.phrases * 8.8 * (180 + 40 * TOP_K_SUGGESTIONS)) / (1024 * 1024);</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1 — all unit rates and multipliers are explicit back-of-the-envelope modeling assumptions you can override in Practice 1):</p>

<div class="out">=== PHAN A: BOI SO PHIM GO (TYPEAHEAD QPS vs FULL-SEARCH QPS) ===
Gia dinh: 4 luot tim/DAU/ngay | Dinh = 5x TB | Dai chuoi TB = 12 ky tu | Debounce = 3.5 req/luot | Cache tien to = 65%
Kich ban                 | Full TB/s | Full dinh |   Go tho/s | Sau deb./s |  Ve goc/s | Giam tai
-------------------------+-----------+-----------+------------+------------+-----------+----------
cuongthai.com / EduHive  |      0.23 |       1.2 |       13.9 |        4.1 |       1.4 | 9.8x
LMS / TMDDT vua          |      4.63 |      23.1 |      277.8 |       81.0 |      28.4 | 9.8x
San giao dich lon        |     92.59 |     463.0 |    5,555.6 |    1,620.4 |     567.1 | 9.8x

=== PHAN B: DUNG LUONG CHI MUC (DIA) vs RAM CHO TRIE TOP-K ===
Gia dinh: 2 KB/doc | Inverted = 1.6x | Edge N-gram = 3.2x | 2 ban (1 chinh + 1 sao) | Trie Top-5 (~380 B/node)
Kich ban                 |   Tai lieu |  Data tho | Inv. Index | Edge N-gram |  Trie RAM
-------------------------+------------+-----------+------------+-------------+----------
cuongthai.com / EduHive  |     25,000 |   48.8 MB |   156.3 MB |    312.5 MB |   47.8 MB
LMS / TMDDT vua          |    500,000 |  976.6 MB |    3.05 GB |     6.10 GB |  382.7 MB
San giao dich lon        | 10,000,000 |  19.07 GB |   61.04 GB |   122.07 GB |   1.56 GB

=== PHAN C: CHI PHI HANG THANG &amp; QUYET DINH KIEN TRUC (GIA DINH DON GIA CLOUD) ===
Gia dinh don gia: PA1 (PG FTS + Redis) = $15/thang | PA2 (1 VPS Search 8GB) = $65/thang | PA3 (Managed HA 3 node) = $720/thang
Kich ban                 |   Tim/thang |  PA1 $/1M |  PA2 $/1M |  PA3 $/1M | Khuyen nghi
-------------------------+-------------+-----------+-----------+-----------+----------------------------------
cuongthai.com / EduHive  |     600,000 |    $25.00 |   $108.33 | $1,200.00 | PA1: PG FTS + pg_trgm + Trie/Redis
LMS / TMDDT vua          |  12,000,000 |     $1.25 |     $5.42 |    $60.00 | PA2: Tach Search + Outbox worker
San giao dich lon        | 240,000,000 |     $0.06 |     $0.27 |     $3.00 | PA3: Cum HA + CDC + CDN cache</div>

<div class="callout warn"><p><strong>Four modeling takeaways from Demo 1 (under the stated assumptions):</strong></p>
<ol>
  <li><strong>Debounce + Edge/Redis Prefix Cache cuts modeled origin QPS by <code>9.8×</code>:</strong> On a 2M-DAU marketplace, peak full search is <code>463.0 req/s</code>, yet raw un-debounced keystrokes jump to <strong><code>5,555.6 req/s</code></strong> (12× higher under the 12-char query assumption). Applying a 250 ms client debounce (assumed <code>3.5</code> requests/search) drops that to <code>1,620.4 req/s</code>, and an assumed <code>65%</code> prefix cache hit rate leaves <strong><code>567.1 req/s</code></strong> reaching origin (real hit rates depend on query skew and cache TTL; measure yours before sizing hardware).</li>
  <li><strong>Under the sizing multipliers, Edge N-gram is budgeted at <code>2×</code> a plain Inverted Index:</strong> In Part B, the 2× disk jump for 10M documents (<code>61.04 GB → 122.07 GB</code> across 2 copies) comes directly from the explicit <em>input assumption</em> (<code>3.2×</code> vs. <code>1.6×</code> raw size — Demo 1 models storage ratios rather than measuring a live cluster). Actual expansion varies with token lengths and indexed fields (Demo 3 measures real posting counts), which is why you should enable Edge N-gram only on short title/tag fields — <em>never</em> on 5,000-word article bodies!</li>
  <li><strong>A Top-K Trie for curated phrases fits comfortably in RAM under the model:</strong> Assuming <code>8.8</code> new nodes/phrase and <code>~380 B/node</code>, <strong><code>500,000</code> curated phrases</strong> at a 2M-DAU marketplace require roughly <strong><code>1.56 GB</code> RAM</strong> (and only <code>47.8 MB</code> for EduHive&apos;s <code>15,000</code> phrases) — small enough to keep in memory on stateless Typeahead pods without hitting disk per keystroke.</li>
  <li><strong>Under the assumed cloud pricing tiers (<code>$15 / $65 / $720</code>), Managed Search HA costs 48× too much at small scale, yet only <code>$3.00 / 1M searches</code> at large scale:</strong> Paying <code>$720/month</code> for a 3-node HA cluster on a 5k-DAU app equals <strong><code>$1,200.00</code> per million searches</strong> compared to <code>$15/month</code> incremental PostgreSQL + Redis. At 240M searches/month, that same HA cluster costs just <code>$3.00</code> per million searches and isolates OLTP from search spikes.</li>
</ol></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — firing a backend search on every <code>onChange</code> keystroke without debounce AND without <code>AbortController</code>.</strong> Two failures happen together: (1) <strong>Traffic multiplication:</strong> typing 12 characters blasts 12 queries in 2 seconds instead of 2–3, exhausting your PostgreSQL connection pool (remember Little&apos;s Law <code>L = λ × W</code> from <a href="/courses/system-design/learn?lessonSlug=sysd-1-2-nut-that">Lesson 1.2</a>). (2) <strong>Out-of-order UI race condition:</strong> the user types <code>&quot;re&quot;</code> (slow query — matches 10,000 items, returns in 180 ms) then <code>&quot;redis&quot;</code> (fast query — matches 20 items, returns in 25 ms). Because <code>&quot;re&quot;</code> arrives <em>after</em> <code>&quot;redis&quot;</code>, the dropdown flashes <code>&quot;redis&quot;</code> and then overwrites itself with stale <code>&quot;re&quot;</code> suggestions! Fix both: debounce 200–300 ms, ignore inputs shorter than 2 characters, and cancel the previous request with <code>AbortController</code> (or track a monotonic client request ID and ignore older responses).</p></div>

<h3>3. Syncing the search index from the database: why dual-write always drifts, and Outbox / CDC + Zero-Downtime Alias Reindex</h3>

<p>Once search lives in a separate store (or even a separate Trie/Redis tier), you face the hardest operational problem in search engineering: <strong>keeping the search index synchronized with the primary database without ever losing updates, keeping deleted &quot;zombie&quot; items searchable, or letting slow retries overwrite newer edits</strong>.</p>

<table>
  <thead>
    <tr>
      <th>Sync Strategy</th>
      <th>Freshness Lag</th>
      <th>Drift &amp; Failure Behavior</th>
      <th>Delete Handling</th>
      <th>Operational Complexity &amp; Best Fit</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>1. Synchronous Dual-Write</strong> (app writes DB, then calls Search API in the same request)</td>
      <td>~10–50 ms when healthy</td>
      <td><strong>Guaranteed drift:</strong> if Search times out or app crashes between step 1 and step 2, DB committed while Search missed it. Concurrent updates also arrive out of order!</td>
      <td>Missed deletes leave &quot;zombie&quot; products/rooms forever searchable until manual reindex.</td>
      <td>Low code, <strong>high incident rate</strong>. Avoid for anything beyond throwaway prototypes.</td>
    </tr>
    <tr>
      <td><strong>2. Periodic Polling (<code>WHERE updated_at &gt; last_seen</code>)</strong></td>
      <td>10s – 5 min</td>
      <td>Low drift if using a safety lookback overlap window, but high wasted DB polling load when idle; misses updates sharing exact timestamp boundary unless tie-broken by ID.</td>
      <td><strong>Hard deletes invisible!</strong> Requires soft-delete column (<code>deleted_at</code>) on every table.</td>
      <td>Simple to start; good for nightly or minute-level batch catalog syncs.</td>
    </tr>
    <tr>
      <td><strong>3. Transactional Outbox + Bulk Relay Worker</strong></td>
      <td>0.5 – 3 s (or &lt; 100 ms with <code>LISTEN/NOTIFY</code>)</td>
      <td><strong>Converges to zero drift (with per-item Bulk error handling + periodic reconciliation):</strong> DB row + <code>search_outbox</code> row commit atomically in one transaction. Bulk API cuts HTTP overhead 10–50×; inspecting per-item Bulk responses (retrying <code>429</code>/<code>503</code>, accepting <code>409</code>, routing mapping errors to DLQ) plus periodic reconciliation keeps DB and index aligned.</td>
      <td>Explicit <code>DELETE</code> event with <code>version = old_version + 1</code> (tombstone) written in the same transaction.</td>
      <td><strong>Best default for Stage 2</strong> (Node/Express/Spring + PostgreSQL + BullMQ/worker). Zero extra infrastructure required.</td>
    </tr>
    <tr>
      <td><strong>4. Log-based CDC (PostgreSQL WAL → Debezium → Kafka → Indexer)</strong></td>
      <td>0.2 – 2 s</td>
      <td><strong>Zero extra app write SQL; converges to zero drift when the indexer guarantees at-least-once delivery, version guards, per-item Bulk error handling/DLQ, and periodic reconciliation:</strong> reads the database Write-Ahead Log directly (requires monitoring replication-slot retention so WAL is not lost); preserves exact commit order per row; naturally scales to multiple consumers (search, cache, analytics).</td>
      <td>WAL captures native <code>DELETE</code> records automatically without needing app-level outbox code.</td>
      <td>Highest ops complexity (Debezium + Kafka Connect + WAL slot disk monitoring). Best for <strong>Stage 3</strong> multi-service companies (studied in <a href="/courses/kafka">Apache Kafka</a> and <a href="/courses/data-engineering">Data Engineering</a>).</td>
    </tr>
  </tbody>
</table>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Atomic DB + Outbox TX</span><span class="lz-d">App updates <code>catalog_items</code> (incrementing monotonic <code>version</code>) and inserts an <code>UPSERT</code> or <code>DELETE</code> row into <code>search_outbox</code> inside ONE database transaction.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Bulk Relay Worker</span><span class="lz-d">Worker polls <code>search_outbox</code> with <code>FOR UPDATE SKIP LOCKED</code> and sends 20–500 events via Bulk API. Because ES/OpenSearch return HTTP <code>200</code> even on partial failures (<code>errors: true</code>), the worker inspects every entry in <code>items[]</code>: retry <code>429</code>/<code>503</code>, treat <code>409</code> conflict as already up-to-date, route <code>400</code>/mapping errors to a DLQ + alert, and mark <code>published_at</code> only per resolved item.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Version Guard (Idempotency)</span><span class="lz-d">Search engine compares incoming <code>version</code> against stored version (e.g. <code>version_type=external_gte</code>): stale out-of-order deliveries are safely ignored instead of overwriting fresh data.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Backfill + Safe Tail Catch-Up</span><span class="lz-d">On PostgreSQL, <code>IDENTITY</code> assigns <code>event_id</code> at <code>INSERT</code> time, not <code>COMMIT</code> time — an in-flight transaction with <code>id &lt;= watermark</code> can commit after backfill reads! Replay from a safety lookback watermark older than the longest open transaction (Version Guard + tombstones make overlap idempotent), OR dual-write <code>v1 + v2</code> from the relay before backfill starts, and run a reconciliation diff.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Atomic Alias Swap &amp; Safe Rollback</span><span class="lz-d">Verify <code>v2</code> count/audit and smoke queries match, then atomically repoint <code>catalog_active: v1 → v2</code> (0 ms downtime). To keep <code>v1</code> safe for instant rollback, keep dual-writing <code>v1 + v2</code> during the rollback window (or replay post-swap outbox events into <code>v1</code> before flipping back).</span></div>
</div>

<h4>Illustrative PostgreSQL Outbox DDL &amp; Search Engine Alias Swap</h4>
<p>In PostgreSQL, the outbox table uses a monotonic <code>version</code> per item and a partial index on unpublished rows so the relay scan stays tiny even if the table holds millions of historical events (this SQL and JSON snippet is illustrative — PostgreSQL and Elasticsearch daemons are not running on the authoring machine; the exact atomic outbox, version guard, and alias-swap behavior runs live on <code>node:sqlite</code> in Demo 2 right below):</p>

<pre><code class="language-sql"><span class="tok-comment">-- Illustrative PostgreSQL DDL (not executed here; equivalent runs on node:sqlite in Demo 2)</span>
<span class="tok-keyword">CREATE TABLE</span> catalog_items (
  id          <span class="tok-keyword">BIGINT PRIMARY KEY</span>,
  title       <span class="tok-keyword">TEXT NOT NULL</span>,
  price       <span class="tok-keyword">INTEGER NOT NULL</span>,
  version     <span class="tok-keyword">BIGINT NOT NULL DEFAULT</span> 1,
  updated_at  <span class="tok-keyword">TIMESTAMPTZ NOT NULL DEFAULT</span> now()
);

<span class="tok-keyword">CREATE TABLE</span> search_outbox (
  event_id     <span class="tok-keyword">BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY</span>,
  item_id      <span class="tok-keyword">BIGINT NOT NULL</span>,
  op_type      <span class="tok-keyword">TEXT NOT NULL CHECK</span> (op_type <span class="tok-keyword">IN</span> (<span class="tok-string">&apos;UPSERT&apos;</span>, <span class="tok-string">&apos;DELETE&apos;</span>)),
  version      <span class="tok-keyword">BIGINT NOT NULL</span>,
  payload      <span class="tok-keyword">JSONB</span>,
  published_at <span class="tok-keyword">TIMESTAMPTZ</span>
);

<span class="tok-comment">-- Partial index: only pending rows stay in the index -&gt; fast relay polling</span>
<span class="tok-keyword">CREATE INDEX</span> idx_search_outbox_pending
  <span class="tok-keyword">ON</span> search_outbox (event_id)
  <span class="tok-keyword">WHERE</span> published_at <span class="tok-keyword">IS NULL</span>;</code></pre>

<pre><code class="language-json">{
  "actions": [
    { "remove": { "index": "catalog_v1", "alias": "catalog_active" } },
    { "add":    { "index": "catalog_v2", "alias": "catalog_active" } }
  ]
}</code></pre>

<p><em>(The JSON payload above illustrates the atomic <code>POST /_aliases</code> swap in Elasticsearch/OpenSearch — not executed against a live cluster here; Demo 2 executes the exact same atomic alias flip in Node.js while live writes keep landing in SQLite.)</em></p>

<div class="callout warn"><p><strong>Two production edge cases every Outbox relay must handle (beyond the happy path):</strong></p>
<ul>
  <li><strong>Bulk API partial failures (HTTP <code>200</code> with <code>errors: true</code>):</strong> Elasticsearch and OpenSearch return HTTP status <code>200</code> for the entire Bulk request even when individual documents inside the batch failed! A relay that checks only <code>res.ok</code> and marks the whole batch <code>published_at = now()</code> silently drops failed events. Instead, always loop over <code>response.items[]</code> per event:
    <ul>
      <li><code>200</code> / <code>201</code> (or <code>404</code> on a <code>DELETE</code> that is already absent): mark <code>published_at</code>.</li>
      <li><code>409 Version Conflict</code>: the index already holds an equal or newer version — treat as idempotent success and mark <code>published_at</code> (never retry in an infinite loop!).</li>
      <li><code>429 Too Many Requests</code> / <code>503 Service Unavailable</code> / network timeout: leave <code>published_at = NULL</code> and retry that specific event with exponential backoff + jitter.</li>
      <li><code>400 Bad Request</code> / mapping error (e.g., <code>mapper_parsing_exception</code>): a poison pill that retrying will never fix — move it to a Dead Letter Queue (DLQ) and trigger an alert so it does not stall the relay.</li>
    </ul>
    With per-item error handling plus a periodic reconciliation job (comparing DB rows against index IDs/versions), the pipeline <em>converges to zero drift</em>.</li>
  <li><strong>Why PostgreSQL <code>IDENTITY</code> breaks naive <code>event_id &gt; high_water_mark</code> catch-up:</strong> Demo 2 below runs on <code>node:sqlite</code>, which has a single writer so <code>event_id</code> strictly follows commit order. On PostgreSQL, <code>GENERATED ALWAYS AS IDENTITY</code> allocates <code>event_id</code> at <code>INSERT</code> time, <em>not</em> at <code>COMMIT</code> time: Transaction A can grab <code>event_id = 198</code>, stay open while Transaction B commits <code>event_id = 200</code>, and commit <em>after</em> you record <code>high_water_mark = 200</code> and <em>after</em> the backfill snapshot finishes — so replaying strictly <code>event_id &gt; 200</code> silently misses event <code>198</code> (even if it was a <code>DELETE</code>!). In PostgreSQL production, either replay from a <strong>safety lookback watermark</strong> rolled back longer than your longest possible open transaction (Version Guard + tombstones make replaying overlap idempotent), OR switch the relay to <strong>dual-write both <code>v1</code> and <code>v2</code> starting before the backfill begins</strong> — and always run a reconciliation diff before swapping aliases.</li>
</ul></div>

<h4>Live proof on <code>node:sqlite</code>: Dual-Write Drift vs. Outbox + Version Guard + Alias Swap</h4>
<p>Demo 2 (<code>chay/sysd-10-1-tim-kiem/02-dong-bo-chi-muc-outbox-sqlite.mjs</code>) replays the <em>exact same 200 OLTP operations</em> (inserts, updates, deletes) with an <code>8%</code> transient search-engine failure rate and a delayed stale update packet across both designs, then executes a full zero-downtime <code>v1 → v2</code> Vietnamese accent-folding reindex while 5 new writes arrive mid-backfill:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-10-1-tim-kiem/02-dong-bo-chi-muc-outbox-sqlite.mjs (excerpt: atomic outbox + version guard)</span>
function applyWithVersionGuard(indexMap, verMap, ev, foldAccent) {
  const curVer = verMap.get(ev.item_id) ?? 0;
  if (ev.version &lt; curVer) return &apos;IGNORED_STALE&apos;; <span class="tok-comment">// blocks out-of-order overwrite!</span>
  verMap.set(ev.item_id, ev.version);
  if (ev.op_type === &apos;DELETE&apos;) {
    indexMap.delete(ev.item_id);
    return &apos;DELETED&apos;;
  }
  const p = JSON.parse(ev.payload);
  indexMap.set(ev.item_id, { ...p, version: ev.version, searchable: foldAccent ? foldVietnamese(p.title) : p.title.toLowerCase() });
  return &apos;UPSERTED&apos;;
}</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1):</p>

<div class="out">=== PHAN A: GHI KEP NGAY THO (DUAL-WRITE) ===
Tong thao tac OLTP: 200 | Ti le loi tam thoi Search: 8% | Goi HTTP le: 200 (that bai: 16)
Goi tin cu toi tre ghi de nguoc (khong Version Guard): 1
Ket qua kiem toan: DB=90 | Index=89 | Thieu=5 | Sai gia/ten=1 | Xac song (da xoa)=4 | TONG LECH=10

=== PHAN B: TRANSACTIONAL OUTBOX + BULK RELAY + VERSION GUARD ===
Co lo bulk: 20 | Tong goi bulk: 12 (trong do retry do loi tam thoi: 2) — giam 16.7x so HTTP request!
Thu bom su kien phien ban cu (version=1) vao ban ghi da len v2: IGNORED_STALE
Ket qua kiem toan: DB=90 | Index=90 | Thieu=0 | Sai gia/ten=0 | Xac song=0 | TONG LECH=0

=== PHAN C: REINDEX KHONG DOWNTIME BANG ALIAS SWAP (v1 -&gt; v2) ===
Truoc khi trao alias (catalog_v1, chua bo dau): tim &quot;may hien song&quot; -&gt; 0 ket qua
Trong luc backfill: co 5 thao tac ghi moi (chay duoi kip 5 su kien tu moc event_id &gt; 200)
Kiem toan catalog_v2 truoc khi trao alias: DB=92 | v2=92 | TONG LECH=0
Sau khi trao alias -&gt; catalog_v2 (0 ms downtime): tim &quot;may hien song&quot; -&gt; 16 ket qua
KHANG DINH DONG BO 100%: true</div>

<p>Read every single number in that output: under naive Dual-Write (Part A), just 200 writes produced <strong>10 drifted records</strong> — 5 missing items, 1 stale price/title overwritten by a late packet, and <strong>4 zombie deleted items</strong> still showing up in search results! Under Transactional Outbox + Bulk Relay + Version Guard (Part B), HTTP calls dropped <strong><code>16.7×</code></strong> (<code>200 → 12</code> bulk calls, automatically surviving 2 simulated failures via retry), the late <code>version=1</code> packet was cleanly rejected with <code>IGNORED_STALE</code>, and total drift dropped to <strong><code>0</code></strong>. In Part C, searching <code>&quot;may hien song&quot;</code> jumped from <code>0</code> hits on <code>v1</code> to <code>16</code> hits on <code>v2</code> with <strong>0 ms downtime</strong> and <strong>0 lost writes</strong> among the 5 live mutations that arrived mid-backfill.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — forgetting Delete Tombstone expiration (<code>index.gc_deletes</code> = 60s) and assuming every search engine supports <code>external_gte</code>.</strong> Suppose item #42 is updated (<code>v2</code>) and immediately deleted (<code>v3</code>); a delayed retry of <code>v2</code> then arrives. Without a delete tombstone remembering <code>v3</code>, <code>v2</code> resurrects #42 as a zombie! Two engine-specific subtleties catch teams in production: (1) <strong>Elasticsearch / OpenSearch</strong> only retain deleted-document version tombstones in memory for <code>index.gc_deletes</code> — <strong>60 seconds by default</strong> (and they do not survive shard restarts), so a retry arriving 90 seconds late can still resurrect a deleted document! Fix: raise <code>index.gc_deletes</code> above your maximum retry/outbox-lag window (watching shard heap) OR stop issuing immediate hard deletes and instead write a soft-delete update (<code>is_deleted: true</code> with incremented version, filtered out on read, purged later in an offline job). (2) <strong>Meilisearch and Typesense</strong> do <em>not</em> support external version guards like <code>version_type=external_gte</code> (and Meilisearch swaps indexes via atomic <code>swap-indexes</code> rather than aliases). On those engines, enforce ordering in your relay itself: either serialize events per <code>item_id</code> (single ordered consumer partitioned by key) OR have the worker re-read the latest authoritative row from PostgreSQL right before pushing to the index.</p></div>

<h3>4. Sub-50 ms Typeahead: Pre-computed Top-K Trie vs. Edge N-gram vs. pg_trgm — plus Vietnamese accent folding</h3>

<p>Full-text search answers &quot;give me the best 20 documents among millions.&quot; Typeahead (autocomplete) answers a completely different question: <strong>&quot;the user typed <code>may h</code> 15 milliseconds ago — give me the top 5 completions right now before their finger hits the next key.&quot;</strong> Picking the wrong data structure either blows your latency budget or fails whenever a user types the <em>second word</em> of an item name.</p>

<table>
  <thead>
    <tr>
      <th>Typeahead Architecture</th>
      <th>Lookup Speed</th>
      <th>Mid-Word / Multi-Word Match (e.g. <code>&quot;hien so&quot;</code> or <code>&quot;dht22&quot;</code>)</th>
      <th>Typo Tolerance</th>
      <th>Memory / Disk Footprint</th>
      <th>Best Fit</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Pre-computed Top-K Trie (in-memory)</strong></td>
      <td><strong>Fastest — <code>O(L)</code></strong> (microseconds, independent of corpus size!)</td>
      <td><strong>No</strong> (strictly left-anchored prefix unless you index every suffix, which multiplies RAM)</td>
      <td>No (needs separate fuzzy fallback)</td>
      <td>Very compact for curated query logs (~50 MB–1.6 GB RAM for 15k–500k phrases)</td>
      <td>Google-style query-suggestion box where users type from the start of common search queries.</td>
    </tr>
    <tr>
      <td><strong>Edge N-gram Inverted Index</strong></td>
      <td><strong>Fast — <code>O(k)</code> posting intersection</strong> (single-digit ms on clusters, microseconds in memory)</td>
      <td><strong>Yes!</strong> Indexes 2..10-char prefixes of <em>every word</em> in the title</td>
      <td>Easy to pair with 1-edit fuzzy fallback</td>
      <td>Higher (~2× plain inverted index on disk — limit to short title/SKU fields)</td>
      <td>E-commerce, LMS, EduHive equipment &amp; course pickers where users type model numbers (<code>&quot;dht22&quot;</code>) or middle words (<code>&quot;hien so&quot;</code>).</td>
    </tr>
    <tr>
      <td><strong>PostgreSQL <code>pg_trgm</code> + GIN</strong></td>
      <td>Good for <strong>&gt;= 3 chars</strong> (5–40 ms on &lt;= 200k rows); 2-char <code>ILIKE &apos;%ab%&apos;</code> extracts <em>zero</em> trigrams so GIN scans almost everything!</td>
      <td><strong>Yes</strong> (for &gt;= 3 chars; serve 2-char inputs via left-anchored string prefix <code>LIKE &apos;ab%&apos;</code> or cache — does not match 2-char words in the middle of a title)</td>
      <td><strong>Built-in</strong> via trigram similarity</td>
      <td>Lives inside PostgreSQL (note: <code>unaccent()</code> is <code>STABLE</code>, not <code>IMMUTABLE</code> — wrap it or store a pre-folded column)</td>
      <td>Stage 1 apps (<code>cuongthai.com</code>, team projects / EduHive) with &lt; 100k items and low QPS.</td>
    </tr>
    <tr>
      <td><strong>Redis Sorted Set (<code>ZRANGEBYLEX</code>)</strong></td>
      <td>Very fast (~1–3 ms over localhost/LAN)</td>
      <td>No (strict lexicographical prefix)</td>
      <td>No</td>
      <td>Compact in RAM, but sorting by <em>both</em> prefix AND popularity requires extra prefix keys (<code>ac:may</code> → ZSET top-K)</td>
      <td>Simple shared typeahead cache across multiple Node.js instances when you already run Redis.</td>
    </tr>
  </tbody>
</table>

<div class="callout warn"><p><strong>Two PostgreSQL Stage 1 gotchas when using <code>pg_trgm</code> + <code>unaccent</code> for typeahead:</strong> (1) <strong>2-character mid-string queries bypass GIN:</strong> a trigram needs 3 characters, so <code>WHERE title_folded ILIKE &apos;%ab%&apos;</code> extracts <em>zero</em> trigrams and forces GIN to scan nearly the entire index — even though our typeahead starts at 2 characters! Require <strong>&gt;= 3 characters</strong> for mid-string <code>%q%</code> queries, and serve 2-character inputs via left-anchored string-prefix matching (<code>LIKE &apos;ab%&apos;</code> with a <code>text_pattern_ops</code> B-tree — note that this only matches the start of the whole string, not a 2-character word in the middle of a title) or the Redis prefix cache. (2) <strong><code>unaccent()</code> is <code>STABLE</code>, not <code>IMMUTABLE</code>:</strong> PostgreSQL rejects <code>CREATE INDEX ... (unaccent(title))</code> and <code>GENERATED ALWAYS AS (unaccent(title)) STORED</code> because dictionary rules can change. Either wrap <code>public.unaccent(&apos;public.unaccent&apos;, $1)</code> inside an explicit <code>IMMUTABLE</code> SQL function (knowing you must reindex if rules change), or — cleaner and safer — store a pre-folded <code>title_folded TEXT</code> column written by your app/trigger and index that column directly.</p></div>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Keystroke arrives in browser</div><div class="lz-nsub">Wait 200–300 ms (debounce), require length ≥ 2, cancel any previous in-flight request with <code>AbortController</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Input normalization &amp; security guard</div><div class="lz-nsub">Reject wildcards (<code>*</code>, <code>?</code>), truncate over 64 chars, and normalize with <strong>Unicode NFC + lowercase while keeping diacritics intact</strong> for both the cache key and exact-field matching; compute the accent-folded copy (<code>&quot;máy hiện&quot; → &quot;may hien&quot;</code>) <em>only</em> to match the <code>folded_text</code> field. (Folding diacritics into the cache key itself collapses <code>&quot;bán&quot;</code> and <code>&quot;bàn&quot;</code> into one key — only do that if you explicitly trade away tone-exact ranking for a slightly higher cache hit rate.)</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Edge CDN / Redis prefix cache lookup</div><div class="lz-nsub">Short hot prefixes (2–4 chars like <code>&quot;ma&quot;</code>, <code>&quot;po&quot;</code>, <code>&quot;re&quot;</code>) hit cache in &lt; 5 ms; under typical skewed query distributions, this is modeled to shield origin servers from ~60–85% of keystrokes.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Top-K Trie or Edge N-gram retrieval</div><div class="lz-nsub">Pure prefix queries resolve in <code>O(L)</code> from Top-K Trie; multi-word/SKU queries intersect <strong>full</strong> Edge N-gram posting lists first (never cap per-gram lists before <code>AND</code>!) and slice Top-K only after intersecting and applying the <code>1.25×</code> exact-prefix bonus.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Zero-hit fuzzy fallback &amp; ranking</div><div class="lz-nsub">Only when exact/prefix returns 0 hits, run a bounded 1-edit typo correction (<code>&quot;postgreql&quot; → &quot;postgresql&quot;</code>) over top vocabulary terms so normal keystrokes stay ultra-fast.</div></div></div>
</div>

<h4>Vietnamese diacritics: the two-field boost pattern</h4>
<p>Vietnamese users routinely type <em>without</em> tone marks on mobile (<code>&quot;may hien song&quot;</code>) or <em>with</em> tone marks on desktop (<code>&quot;máy hiện sóng&quot;</code>). If you only store accent-folded text — or fold diacritics before building your cache key — typing <code>&quot;bán&quot;</code> (sell) collapses into the same bucket as <code>&quot;bàn&quot;</code> (table) and <code>&quot;bạn&quot;</code> (friend). The production pattern is <strong>two parallel fields</strong> paired with an <strong>NFC-preserved cache key</strong>: (1) an <code>exact_text</code> field preserving diacritics with higher boost (e.g., <code>2.0×</code>), and (2) a <code>folded_text</code> field stripped via Unicode NFD + <code>đ → d</code> with base boost (<code>1.0×</code>). That way unaccented queries always find Vietnamese items via <code>folded_text</code>, while accented queries keep their own cache entry and automatically rank exact tone matches first! (Deep Vietnamese analyzers and word segmentation are covered in <a href="/courses/search-elasticsearch">Search: Elasticsearch, OpenSearch &amp; PostgreSQL Full-Text</a>.)</p>

<h4>Live benchmark on 25,000 bilingual phrases: Linear Scan vs. Top-K Trie vs. Edge N-gram</h4>
<p>Demo 3 (<code>chay/sysd-10-1-tim-kiem/03-typeahead-trie-vs-edge-ngram.mjs</code>) builds both a pre-computed Top-5 Trie and an Edge N-gram Inverted Index on 25,000 Vietnamese-English technical phrases, measures real p50/p95/p99 query latencies, and contrasts prefix vs. mid-word vs. typo queries:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-10-1-tim-kiem/03-typeahead-trie-vs-edge-ngram.mjs (excerpt: Vietnamese folding &amp; Top-K Trie build)</span>
function foldVietnamese(s) {
  return s.normalize(&apos;NFD&apos;).replace(/[&#92;u0300-&#92;u036f]/g, &apos;&apos;)
    .replace(/đ/g, &apos;d&apos;).replace(/Đ/g, &apos;D&apos;).toLowerCase()
    .replace(/[^a-z0-9&#92;s]/g, &apos; &apos;).replace(/&#92;s+/g, &apos; &apos;).trim();
}
<span class="tok-comment">// Sort once by score descending -&gt; each Trie node simply pushes up to K items!</span>
for (const item of sorted) {
  let cur = root;
  for (let i = 0; i &lt; Math.min(item.folded.length, 24); i++) {
    let next = cur.children.get(item.folded[i]);
    if (!next) { next = new TrieNode(); cur.children.set(item.folded[i], next); }
    cur = next;
    if (cur.top.length &lt; k) cur.top.push(item);
  }
}</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1 — single run; exact microsecond timings will vary on your machine):</p>

<div class="out">=== PHAN A: CHI PHI XAY CHI MUC TREN TAP DU LIEU VIET-ANH ===
Tap du lieu: 25,000 cum tu | Top-K = 5 | Do tren: Node v26.8.1
1. Trie Top-5:        thoi gian xay = 25.8 ms | so nut = 20,775
2. Edge N-gram (2..10): thoi gian xay = 166.0 ms | so khoa gram = 25,346 | tong muc posting = 503,381

=== PHAN B: DO TRE TRUY VAN (5,000 luot cho Trie/Edge, 400 luot cho Linear) ===
Phuong an                |     p50 (us) |     p95 (us) |     p99 (us) | Nhanh hon Linear (p99)
-------------------------+--------------+--------------+--------------+-----------------------
Linear Prefix Scan       |        204.4 |        727.1 |        791.7 | 1.0x
Trie Top-5 (in-memory)  |          0.3 |          0.5 |          1.1 | 731x
Edge N-gram Inverted     |          1.6 |         32.6 |         35.5 | 22x

=== PHAN C: CHAT LUONG GOI Y — TIEN TO vs TU O GIUA vs GIAO NHIEU TU vs LOI CHINH TA ===
Truy van &quot;may h&quot;:
  Trie Top-5 (3 kq): Máy hiện sóng số Tektronix 200MHz | Máy hiện sóng cầm tay Rigol | Máy hàn nhiệt điều chỉnh điện tử
  Edge N-gram (3 kq): Máy hiện sóng số Tektronix 200MHz | Máy hiện sóng cầm tay Rigol | Máy hàn nhiệt điều chỉnh điện tử
Truy van &quot;hien so&quot;:
  Trie Top-5 (0 kq): (khong khop — khong phai tien to dau chuoi!)
  Edge N-gram (3 kq): Máy hiện sóng số Tektronix 200MHz | Máy hiện sóng cầm tay Rigol | Cảm biến hiện sóng phòng A302 #16268
Truy van &quot;dht22&quot;:
  Trie Top-5 (0 kq): (khong khop — khong phai tien to dau chuoi!)
  Edge N-gram (3 kq): Mạch cảm biến nhiệt độ DHT22 | Hệ thống nhiệt độ DHT22 bản sản xuất #15606 | Hướng dẫn nhiệt độ DHT22 bản sản xuất #20047
Truy van &quot;dht22 swp391&quot;:
  Trie Top-5 (0 kq): (khong khop — khong phai tien to dau chuoi!)
  Edge N-gram (3 kq): Hệ thống nhiệt độ DHT22 IOT201 #15535 | Hệ thống nhiệt độ DHT22 IOT201 #21364 | Bộ kit nhiệt độ DHT22 IOT201 #7209
Truy van &quot;khoa hoc redis&quot;:
  Trie Top-5 (3 kq): Khoá học Redis LAB #24070 | Khoá học Redis chống lỗi #13331 | Khoá học Redis IOT201 #2592
  Edge N-gram (3 kq): Khoá học Redis LAB #24070 | Khoá học Redis chống lỗi #13331 | Khoá học Redis IOT201 #2592
Loi go &quot;postgreql full&quot;: khop thang = 0 kq -&gt; Du phong Fuzzy sua thanh &quot;postgresql full&quot; (1 kq): PostgreSQL full-text search tsvector

=== PHAN D: CHOT CHAN BAO MAT INPUT TYPEAHEAD ===
Input &quot;a&quot; -&gt; CHAN (TOO_SHORT_MIN_2)
Input &quot;*may*hien*&quot; -&gt; CHAN (WILDCARD_REJECTED)
Input &lt;chuoi 120 ky tu&gt; -&gt; OK (cat con 64 ky tu, truncated=true)</div>

<p>Look at the real, un-truncated trade-off staring straight off the terminal: on 25,000 phrases, <strong>Trie Top-5</strong> is blazingly fast (<code>1.1 µs</code> p99 — <strong><code>731×</code></strong> faster than linear scan!) and uses only <code>20,775</code> nodes (<code>25.8 ms</code> to build), yet it returns <strong><code>0</code> results</strong> when a student types <code>&quot;hien so&quot;</code>, <code>&quot;dht22&quot;</code>, or <code>&quot;dht22 swp391&quot;</code> because those words sit in the <em>middle</em> of the item name! <strong>Edge N-gram</strong> keeps full posting lists (<strong><code>503,381</code> postings</strong> across <code>25,346</code> grams, taking <code>166.0 ms</code> — ~6.4× longer to build than the Trie) and measures <code>1.6 µs</code> p50 / <code>35.5 µs</code> p99 when intersecting multi-word queries (still <strong><code>22×</code></strong> faster than linear scan and ~1,400× under a 50 ms budget!), while effortlessly finding <code>&quot;hien so&quot;</code>, <code>&quot;dht22&quot;</code>, <code>&quot;dht22 swp391&quot;</code>, <code>&quot;khoa hoc redis&quot;</code>, and repairing <code>&quot;postgreql full&quot;</code> via 1-edit fuzzy fallback. <strong>Crucial bug to avoid:</strong> never truncate/cap each gram&apos;s posting list (e.g. keeping only top 40 items per gram) <em>before</em> performing the multi-term <code>AND</code> intersection — doing so silently drops valid matches whose items ranked below #40 in either individual term list (returning <code>0</code> for <code>&quot;dht22 swp391&quot;</code> or <code>&quot;khoa hoc redis&quot;</code>!). Always keep full posting lists during <code>AND</code> intersection and slice Top-K only <em>after</em> intersecting (using safe early termination once remaining items cannot beat the K-th score). That is why many real search bars combine <strong>both</strong>: a Top-K Trie for past user query completions and Edge N-gram for direct product/equipment/course matching.</p>

<h3>5. API &amp; schema design for EduHive Search + Typeahead</h3>

<p>Keeping typeahead and full search as <strong>two separate endpoints</strong> with distinct latency budgets, caching headers, and rate limits prevents heavy faceted searches from ever slowing down keystroke suggestions:</p>

<pre><code class="language-text">GET /api/v1/typeahead?q=may+h&amp;scope=equipment&amp;limit=5
  Budget: p99 &lt; 50 ms | Cache-Control: public, max-age=60 (for public catalog)
  Validation: 2 &lt;= len(q) &lt;= 64, no wildcards (*, ?)
  Response 200:
  {
    "query": "may h",
    "suggestions": [
      { "id": 1, "label": "Máy hiện sóng số Tektronix 200MHz", "type": "equipment", "room": "A302" }
    ]
  }

GET /api/v1/search?q=may+hien+song&amp;category=oscilloscope&amp;cursor=eyJzY29yZSI6OS4yLCJpZCI6NDJ9&amp;limit=20
  Budget: p99 &lt; 200 ms | Keyset / search_after cursor (NEVER deep OFFSET 10000!)
  Response 200:
  {
    "items": [ ... ],
    "facets": { "category": [{ "key": "oscilloscope", "count": 14 }], "available": { "true": 9 } },
    "nextCursor": "...",
    "degraded": false
  }

POST /api/v1/search/clicks   (async beacon / fire-and-forget for popularity ranking)
  Body: { "query": "may hien song", "clickedId": 1, "position": 1 }</code></pre>

<p>Notice the <code>degraded: false</code> field and the keyset <code>cursor</code> (known as <code>search_after</code> in Elasticsearch/OpenSearch). Deep offset pagination (<code>OFFSET 10000 LIMIT 20</code>) forces a sharded search cluster to fetch <code>10,020</code> top results from <em>every</em> shard and merge-sort them in coordinator RAM just to throw away the first 10,000! Always cap page depth (e.g., max 100 pages) and use cursor/<code>search_after</code> pagination.</p>

<h3>6. Attacker mindset &amp; &quot;What if…?&quot; failure scenarios</h3>

<ol>
  <li><strong>Exposed Search Cluster on the Public Internet (Port 9200 — Real Incident: the July 2020 &quot;Meow&quot; Bot Wipes):</strong> Leaving search HTTP ports exposed without authentication or TLS is not a theoretical risk. In <strong>July 2020</strong>, security researcher Bob Diachenko (reported by BleepingComputer, ESET WeLiveSecurity, and TechTarget) uncovered the automated <strong>&quot;Meow&quot; attack</strong>: bots scanned the public Internet for unauthenticated <strong>Elasticsearch</strong> (port <code>9200</code>) and <strong>MongoDB</strong> instances (later hitting Redis and Cassandra too) and wiped/overwrote their indices with random strings ending in <code>-meow</code> — leaving no ransom note and destroying <strong>over 4,000 exposed databases</strong> within about a week of discovery. Because search indexes also often hold denormalized copies of user profiles, orders, or internal logs, an exposed port means both mass data theft and instant destruction. <strong>Defense:</strong> bind search engines strictly to private VPCs or Docker internal bridges (never expose <code>9200</code> in nginx or cloud security groups), enforce authentication + TLS even inside private networks, index <em>only</em> fields required for search (never index password hashes, tokens, or payment secrets!), and ensure your search index can always be rebuilt cleanly from the OLTP source of truth.</li>
  <li><strong>Query-of-Death (Leading Wildcard / Regex / Deep Pagination DoS):</strong> An attacker sends <code>q=*a*b*c*d*</code> or <code>page=50000</code> simultaneously from 50 threads. Expanding leading wildcards scans the entire term dictionary across every shard, spiking search cluster CPU to 100% and starving real users. <strong>Defense:</strong> strip or reject regex/wildcard syntax in user input (just like Demo 3 Part D), cap query length (<code>&lt;= 64–100</code> chars), enforce strict per-query execution timeouts (e.g., <code>500 ms</code>), and forbid deep <code>OFFSET</code> pagination.</li>
  <li><strong>Typeahead Poisoning &amp; Multi-Tenant ACL Leakage:</strong> (a) Bots repeatedly search spam or offensive strings hoping to push them into the global Top-K Trie suggestions shown to every user. (b) In a multi-tenant app like EduHive (50 universities) or CT Work (private workspaces), indexing every document into one shared index and forgetting to filter by <code>tenant_id</code> leaks private project titles right inside another user&apos;s autocomplete dropdown! <strong>Defense:</strong> update global query popularity using <strong>unique authenticated users</strong> (not raw IP hits) + minimum frequency threshold + profanity/blocklist filter; and <strong>always enforce <code>tenant_id</code> and <code>visibility</code> filters inside the search query itself</strong> (never fetch top 20 globally and filter in Express afterwards, which leaks count and yields empty pages).</li>
  <li><strong>&quot;What if the entire Search Cluster crashes or outbox lag hits 10 minutes?&quot; (Graceful Degradation):</strong> Because OLTP writes only touch PostgreSQL + <code>search_outbox</code>, creating courses, booking lab rooms, or processing payments keeps running at 100% uptime even when Search is completely dead! On the read path, wrap Search calls in a tight timeout (<code>300–500 ms</code>) + circuit breaker: when open, typeahead serves cached popular prefixes (from Redis/CDN), and full search either falls back to a rate-limited, <code>500 ms</code>-timed PostgreSQL prefix/FTS query or returns a clean <code>degraded: true</code> banner — never cascading HTTP 500 across the homepage.</li>
</ol>

<h3>7. How companies actually run search &amp; typeahead in production</h3>

<p>Real engineering teams rarely jump straight to Kafka + Debezium + a 9-node OpenSearch cluster. They evolve search in three clear stages matched to document count, QPS, and team size:</p>

<table>
  <thead>
    <tr>
      <th>Stage</th>
      <th>Architecture</th>
      <th>Key Metrics to Alert On</th>
      <th>Trigger to Move to Next Stage</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Stage 1 · Startup / Campus</strong> (<code>cuongthai.com</code>, EduHive: &lt; 100k docs, &lt; 20 peak QPS)</td>
      <td>PostgreSQL <code>tsvector</code> + pre-folded column (or <code>IMMUTABLE</code> <code>unaccent</code> wrapper) + <code>pg_trgm</code> GIN (use <code>%q%</code> only for &gt;= 3 chars; serve 2-char prefixes via <code>LIKE &apos;ab%&apos;</code> or Redis cache) + optional scheduled in-memory Top-K Trie.</td>
      <td>Search query p99 (&lt; 100 ms), PostgreSQL CPU share from search queries, <code>zero_result_rate</code>.</td>
      <td>Search queries consume &gt; 25–30% of primary DB CPU, or product requires complex facets/synonyms/BM25 tuning PG cannot cleanly deliver.</td>
    </tr>
    <tr>
      <td><strong>Stage 2 · Growth</strong> (100k–5M docs, 20–300 peak QPS)</td>
      <td>Dedicated Search engine synced via <strong>Transactional Outbox + Bulk Relay</strong> (with per-item <code>items[]</code> error handling + DLQ + reconciliation): OpenSearch/Elasticsearch use <code>external_gte</code> (raise <code>index.gc_deletes</code> or soft-delete) + Alias Swap; Meilisearch (<code>swap-indexes</code>) and Typesense lack <code>external_gte</code>, so enforce ordering via a per-item ordered consumer or DB re-read. Pair with Edge/Redis prefix cache.</td>
      <td><code>outbox_lag_seconds</code> (alert &gt; 30s), Bulk error/retry rate, <code>typeahead_p99_ms</code> (&lt; 50 ms), index doc-count drift audit.</td>
      <td>Outbox write amplification impacts hot OLTP tables, multiple teams need the same DB change stream, or a single index exceeds shard size limits (~30–50 GB/shard).</td>
    </tr>
    <tr>
      <td><strong>Stage 3 · Large Scale</strong> (10M+ docs, 500+ peak QPS)</td>
      <td><strong>Log-based CDC</strong> (WAL → Debezium → Kafka) feeding sharded Search cluster + dedicated stateless Typeahead Trie fleet refreshed via offline snapshots (e.g., hourly/daily popularity aggregation) + CDN edge caching.</td>
      <td>CDC replication-slot lag (and WAL disk growth!), shard JVM heap / GC pause time, search CTR (click-through rate), zero-result rate by locale.</td>
      <td>Add hybrid semantic/vector retrieval and offline reranking (covered next in <a href="/courses/system-design/learn?lessonSlug=sysd-10-2-goi-y">Lesson 10.2</a>!).</td>
    </tr>
  </tbody>
</table>

<p><strong>Design doc, ADR, load testing, and rollback checklist at work:</strong> Before pitching a search engine in a design review, write an <strong>ADR (Architecture Decision Record)</strong> answering: <em>&quot;Why is PostgreSQL FTS + <code>pg_trgm</code> no longer enough, what exact lag (e.g., 2 seconds) can the business tolerate between a write and search visibility, and what is our monthly cluster budget?&quot;</em> Load-test both endpoints separately with <strong>k6</strong> (replaying real keystroke prefix distributions — never uniform random strings, which artificially destroy prefix cache hit rates; see <a href="/courses/performance-load-testing">Performance &amp; Load Testing</a>). Finally, make every schema/analyzer migration reversible without data loss: if you keep <code>catalog_v1</code> alive for 24 hours after flipping alias <code>catalog_active → catalog_v2</code>, your relay <strong>must continue dual-writing every update and delete to BOTH <code>v2</code> and <code>v1</code> throughout that rollback window</strong> (or you must replay the post-swap outbox/CDC tail into <code>v1</code> before flipping back) — otherwise flipping back to a frozen <code>v1</code> silently loses all price edits and resurrects deleted items created since cutover!</p>

<h3>8. What interviewers will ask</h3>

<ol>
  <li><strong>[Intern / Fresher] &quot;Why can&apos;t we just run <code>SELECT * FROM products WHERE name ILIKE &apos;%abc%&apos;</code> directly on PostgreSQL whenever the user types in the search box?&quot;</strong>
    <ul>
      <li><em>Sample answer:</em> First, a leading wildcard <code>%abc%</code> cannot use a standard B-tree index, forcing a full table scan on every query (until you add a GIN <code>tsvector</code> or <code>pg_trgm</code> index). Second, typeahead fires multiple requests per search as the user types — multiplying QPS by 10×+ if un-debounced — which can saturate the primary OLTP connection pool and slow down checkouts/writes. Third, <code>ILIKE</code> has no relevance ranking (exact title matches tie with random substring matches), no typo tolerance, and no Vietnamese accent folding unless explicitly built.</li>
      <li><em>&quot;Why&quot; follow-up:</em> &quot;So should every small app immediately install Elasticsearch?&quot; → No! For &lt; 100k rows and low QPS (like a startup or single-VPS app), PostgreSQL <code>tsvector</code> + <code>unaccent</code> + <code>pg_trgm</code> GIN plus a Redis prefix cache avoids dual-system sync bugs, extra RAM (crucial on a 6 GB VPS), and cluster ops costs.</li>
      <li><em>Common mistake:</em> Saying &quot;SQL databases cannot do full-text search at all&quot; — PostgreSQL has built-in GIN full-text and trigram search that easily handles Stage 1 scale.</li>
    </ul>
  </li>
  <li><strong>[Junior · 0–1 yr] &quot;We updated a product&apos;s price in PostgreSQL and immediately called the Search Engine API in the same Express route. Now 2% of search results show old prices or deleted products. Why did this happen and how do you fix it?&quot;</strong>
    <ul>
      <li><em>Sample answer:</em> That is the classic <strong>Dual-Write drift</strong> problem: PostgreSQL and the search engine do not share a single ACID transaction. Whenever the search API times out, restarts, or the Node process crashes between the two calls, PostgreSQL commits while Search misses the update (or misses a <code>DELETE</code>, leaving zombie items). Worse, two concurrent updates to the same item can arrive at Search out of order, overwriting the newer price with the older one. Fix: use a <strong>Transactional Outbox</strong> (write item + outbox event in one DB transaction), have a background worker send batches via Bulk API with retries, and attach a monotonic <code>version</code> per item (including delete tombstones) so the search engine rejects stale out-of-order deliveries.</li>
      <li><em>&quot;Why&quot; follow-up:</em> &quot;Why not just wrap the Search HTTP call inside the PostgreSQL transaction and rollback if Search fails?&quot; → Never hold a DB transaction open across an external network call! A slow search engine stalls DB locks and exhausts your connection pool, and if PostgreSQL fails to commit <em>after</em> Search succeeded, you still get drift in the opposite direction.</li>
      <li><em>Common mistake:</em> Suggesting &quot;just add <code>try/catch</code> with 3 retries inside the HTTP request&quot; — that still loses events on pod crash/restart and spikes user write latency when Search slows down.</li>
    </ul>
  </li>
  <li><strong>[Mid · 1–3 yr] &quot;Design a sub-50 ms Typeahead (autocomplete) service for 2 million DAU. Compare a Pre-computed Top-K Trie against an Edge N-gram Inverted Index — which one do you pick and how do you handle keystroke spikes?&quot;</strong>
    <ul>
      <li><em>Sample answer:</em> Start by cutting raw traffic 10×+ at the edge: 250 ms client debounce + min 2 chars + <code>AbortController</code> + CDN/Redis prefix cache (a modeling assumption of ~60–85% of keystrokes on hot short prefixes like <code>&quot;ma&quot;</code> or <code>&quot;po&quot;</code> — must be measured on real traffic). For the retrieval engine, pick based on the matching requirement: a <strong>Pre-computed Top-K Trie</strong> in memory gives <code>O(L)</code> microsecond lookup and fits ~500k phrases in ~1.5 GB RAM, ideal for pure left-anchored query completion (Google-style), but cannot match middle words (<code>&quot;dht22&quot;</code> inside <code>&quot;Mạch cảm biến DHT22&quot;</code>). An <strong>Edge N-gram Inverted Index</strong> (prefixes 2..10 per word on title/SKU fields only) solves mid-word matching and pairs easily with 1-edit fuzzy fallback at the cost of ~2× index size. Many systems serve a Trie for query completions and Edge N-gram for direct entity/product matches, refreshed asynchronously from click/query logs.</li>
      <li><em>&quot;Why&quot; follow-up:</em> &quot;Why not update the in-memory Trie live on every single search click?&quot; → Mutating a shared in-memory Trie on thousands of concurrent writes/sec creates lock contention and lets spam bots poison suggestions immediately. Instead, log queries/clicks asynchronously, aggregate popularity offline (hourly/daily) with unique-user filtering, build a fresh immutable Trie snapshot, and swap the pointer atomically.</li>
      <li><em>Common mistake:</em> Putting Edge N-gram on every long text column (explodes index size and indexing CPU) or forgetting Vietnamese accent folding + client <code>AbortController</code> race conditions.</li>
    </ul>
  </li>
  <li><strong>[Senior · 3+ yr] &quot;We need to change our search analyzer (adding Vietnamese diacritic folding and synonyms) on a live 10-million-document index serving 500 QPS with zero downtime and zero dropped writes. Walk through the exact migration and failure rollback plan.&quot;</strong>
    <ul>
      <li><em>Sample answer:</em> You cannot mutate an analyzer in place on existing inverted-index segments. Use <strong>Blue-Green Reindex with Atomic Alias Swap</strong>: (1) Always point application queries to an alias (<code>catalog_active → catalog_v1</code>), never a hardcoded physical index name. (2) Create <code>catalog_v2</code> with the new mapping/analyzer (using tuned refresh interval and 0 replicas temporarily during bulk load to speed ingestion). (3) Start dual-writing live changes from the relay into <strong>both <code>v1</code> and <code>v2</code></strong> <em>before</em> starting a throttled backfill from a PostgreSQL read replica — OR if replaying from the outbox table after backfill, step the replay watermark back by a <strong>safety lookback window longer than the longest open transaction</strong> (because PostgreSQL <code>IDENTITY</code> assigns <code>event_id</code> at <code>INSERT</code> time, not <code>COMMIT</code> time, so a concurrent transaction with <code>id &lt;= watermark</code> can commit after backfill reads!). (4) Both backfill and live writes must send the external <code>version</code>; Version Guards + delete tombstones (raise <code>index.gc_deletes</code> longer than the full backfill duration on <code>v2</code>, or use soft deletes!) make the overlap idempotent so older backfill rows never overwrite newer live writes or resurrect deleted items. (5) Re-enable replicas, run a reconciliation audit (doc counts + ID/version sampling) and shadow-replay production queries against <code>v2</code>, then atomically swap <code>catalog_active: v1 → v2</code> via <code>_aliases</code>. (6) Keep dual-writing <strong>both <code>v2</code> and <code>v1</code></strong> throughout your rollback window (e.g., 24h) — or replay the post-swap outbox tail into <code>v1</code> before flipping back — so rolling back never drops edits or revives deleted items made after cutover.</li>
      <li><em>&quot;Why&quot; follow-up:</em> &quot;What happens if an item is deleted during the 40-minute backfill, or by a transaction that started before backfill and committed right after backfill read that row?&quot; → Dual-writing <code>v1 + v2</code> from before backfill (or replaying from a safety lookback watermark older than the longest active transaction) ensures the <code>DELETE</code> event reaches <code>v2</code>, <em>provided</em> you close the tombstone race: in the dual-write path, the live <code>DELETE</code> can land in <code>v2</code> first and the backfill can later push an older snapshot row it already read — if that gap exceeds <code>index.gc_deletes</code> (60s default), the delete tombstone expires and the row resurrects as a zombie even with a version guard! To prevent zombies, <strong>backfill must also index every row with its external <code>version</code></strong>, AND on <code>v2</code> you must either <strong>use soft deletes</strong> (<code>is_deleted: true</code> with incremented version, filtered on read and purged later) or <strong>raise <code>index.gc_deletes</code> longer than the entire backfill duration (&gt; 40 minutes)</strong>, and still run a <strong>reconciliation diff before swapping aliases</strong>.</li>
      <li><em>Common mistake:</em> Recording a naive <code>MAX(event_id)</code> watermark on PostgreSQL and replaying strictly <code>&gt; watermark</code> (misses in-flight transactions with smaller IDs that commit later!), forgetting to keep <code>v1</code> synced during the rollback window, or running backfill unthrottled against the primary OLTP DB.</li>
    </ul>
  </li>
</ol>

<h3>9. Run all 3 demos step by step on your machine</h3>

<p>Prerequisites: <strong>Node.js 22.13+</strong> (<code>node:sqlite</code> runs without flags starting in Node 22.13 / 23.4; if you are on Node 22.5–22.12, add <code>--experimental-sqlite</code>; the authoring machine runs Node v26.8.1). All 3 scripts use only built-in Node.js modules — no external installs, no Docker, and no open network ports required. From the workspace root, run:</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Sizing sheet: keystroke QPS amplification, Inverted vs Edge N-gram disk vs Trie RAM, and monthly cost</span>
node chay/sysd-10-1-tim-kiem/01-uoc-luong-tim-kiem-va-chi-phi.mjs

<span class="tok-comment"># 2. Index sync on node:sqlite: Dual-Write drift vs Outbox + Bulk + Version Guard + Zero-Downtime Alias Swap</span>
node chay/sysd-10-1-tim-kiem/02-dong-bo-chi-muc-outbox-sqlite.mjs

<span class="tok-comment"># 3. Live Typeahead benchmark on 25,000 bilingual phrases: Linear Scan vs Top-K Trie vs Edge N-gram + Fuzzy</span>
node chay/sysd-10-1-tim-kiem/03-typeahead-trie-vs-edge-ngram.mjs</code></pre>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li><strong>Model a 5M-DAU marketplace with aggressive debouncing and 80% edge prefix caching:</strong> Run <code>DEBOUNCE_REQ_PER_SEARCH=2.5 PREFIX_CACHE_HIT_PCT=80 LARGE_DAU=5000000 LARGE_DOCS=20000000 LARGE_PHRASES=1000000 node chay/sysd-10-1-tim-kiem/01-uoc-luong-tim-kiem-va-chi-phi.mjs</code>. Verify that raw keystroke load hits <strong><code>13,888.9 req/s</code></strong>, yet debounce + 80% prefix caching slashes origin load by <strong><code>24.0×</code></strong> down to <code>578.7 req/s</code>; 20M documents expand to <strong><code>244.14 GB</code></strong> under Edge N-gram (2 copies) while a 1M-phrase Top-5 Trie needs only <strong><code>3.11 GB</code></strong> RAM; and a <code>$720/month</code> Managed HA cluster costs just <strong><code>$1.20</code></strong> per million searches at 600M searches/month.</li>
  <li><strong>Stress-test index synchronization under 15% transient search failures and 400 writes:</strong> Run <code>TOTAL_OPS=400 FAIL_PCT=15 BULK_SIZE=25 node chay/sysd-10-1-tim-kiem/02-dong-bo-chi-muc-outbox-sqlite.mjs</code>. Confirm that naive Dual-Write drifts on <strong><code>35</code> items</strong> (<code>17</code> missing, <code>6</code> stale, <code>12</code> zombie deletes), while Transactional Outbox + Bulk Relay + Version Guard cuts HTTP requests by <strong><code>22.2×</code></strong> (<code>18</code> bulk calls including <code>2</code> automatic retries), blocks the stale <code>version=1</code> packet against <code>v5</code> with <code>IGNORED_STALE</code>, finishes with <strong><code>TONG LECH=0</code></strong>, and finds <strong><code>28</code></strong> accent-folded matches after the atomic alias swap.</li>
  <li><strong>Double the Typeahead corpus to 50,000 phrases with Top-8 suggestions:</strong> Run <code>CORPUS_SIZE=50000 TOP_K=8 QUERY_RUNS=8000 node chay/sysd-10-1-tim-kiem/03-typeahead-trie-vs-edge-ngram.mjs</code>. Observe that the Trie grows to <code>26,646</code> nodes while Edge N-gram creates <code>50,346</code> unique grams and <strong><code>1,017,232</code> full postings</strong>; watch Linear Scan p99 latency roughly double while Trie Top-8 stays sub-microsecond and Edge N-gram stays ~20× faster than Linear Scan (exact microseconds vary by machine) while continuing to match mid-word (<code>&quot;hien so&quot;</code>, <code>&quot;dht22&quot;</code>) and multi-word intersection queries (<code>&quot;dht22 swp391&quot;</code>, <code>&quot;khoa hoc redis&quot;</code>) without dropping results.</li>
  <li><strong>Self-check design question for LabFlow (write your answer first, then use the hints):</strong> On <strong>LabFlow</strong> (the Chapter 13 capstone, 50 universities, ~80,000 lab devices, courses, and safety docs), students type both unaccented Vietnamese (<code>&quot;may hien&quot;</code>) and device model codes sitting at the end of names (<code>&quot;ESP32&quot;</code>, <code>&quot;DHT22&quot;</code>). Also, University A must <em>never</em> see University B&apos;s private lab rooms in typeahead or search results. Which Stage architecture do you start with vs. upgrade to, why is a pure left-anchored Trie insufficient on its own here, and where exactly do you enforce the <code>university_id</code> filter?</li>
</ol>
<p><strong>Hints for item 4.</strong> LabFlow is your own design, so there is no answer key here. Open one hint at a time, and only when you are stuck.</p>
<details><summary><strong>Hint 1 of 3 — how to think</strong></summary>
<ul>
  <li>Start from the numbers: how many documents, how many searches per second at the peak, how much RAM is left on the server? Pick the simplest option that fits, then name the number that would make you move on.</li>
  <li>Say the typed text out loud: <code>&quot;DHT22&quot;</code> sits at the end of a device name. What does a structure that only matches from the first character do with it?</li>
  <li>List every place where a result can be stored or reused. Each of those places can leak data between universities.</li>
</ul>
</details>
<details><summary><strong>Hint 2 of 3 — lessons to reread</strong></summary>
<p><a href="/courses/system-design/learn?lessonSlug=sysd-10-1-tim-kiem">sections 2–4 of this lesson</a> (cost table, Trie vs Edge N-gram, sync by Outbox); <a href="/courses/system-design/learn?lessonSlug=sysd-3-2-cache">Lesson 3.2</a> (what belongs in a cache key); <a href="/courses/system-design/learn?lessonSlug=sysd-10-4-lab">Lab 10.4</a> (a complete worked case: SkillArena).</p>
</details>
<details><summary><strong>Hint 3 of 3 — blank frame to fill in</strong></summary>
<table>
  <thead><tr><th>Decision</th><th>Your choice</th><th>Number behind it</th><th>When you would change it</th></tr></thead>
  <tbody>
    <tr><td>Search engine at the start</td><td>…</td><td>… documents, … queries/s</td><td>…</td></tr>
    <tr><td>Typeahead structure</td><td>…</td><td>…</td><td>…</td></tr>
    <tr><td>Where <code>university_id</code> is checked (list every place)</td><td>…</td><td>—</td><td>—</td></tr>
  </tbody>
</table>
</details>
<p><strong>Done when:</strong> All 3 scripts exit with code <code>0</code> under both default and override variables, Demo 2 reports <code>TONG LECH=0</code> and <code>KHANG DINH DONG BO 100%: true</code>, Demo 3 shows both speedups and the exact prefix vs. mid-word contrast, and your LabFlow table gives a number for every choice and lists every place that checks <code>university_id</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Inverted Index</span><span class="v">A search data structure mapping each normalized token/term directly to the list of document IDs (and positions) containing it — like the keyword index at the back of a textbook.</span></div>
  <div class="kv"><span class="k">Keystroke Amplification</span><span class="v">The 10×–15× QPS multiplier caused by typeahead firing requests on every character typed, tamed with client debounce, minimum query length, <code>AbortController</code>, and prefix caching.</span></div>
  <div class="kv"><span class="k">Dual-Write Drift</span><span class="v">Silent divergence between primary DB and search index (missing rows, stale prices, zombie deletes) caused by writing to two separate systems without a shared transaction.</span></div>
  <div class="kv"><span class="k">Transactional Outbox &amp; Version Guard</span><span class="v">Committing catalog writes and search change events in one ACID transaction, relayed in bulk with monotonic item versions (and delete tombstones) to reject stale out-of-order overwrites.</span></div>
  <div class="kv"><span class="k">Zero-Downtime Alias Swap</span><span class="v">Pointing app queries at an index alias (<code>catalog_active</code>), building and catching up <code>catalog_v2</code> in the background, and atomically flipping the alias with zero dropped queries.</span></div>
  <div class="kv"><span class="k">Pre-computed Top-K Trie</span><span class="v">A prefix tree storing the top <code>K</code> highest-ranked completions directly at every node so prefix lookup runs in <code>O(L)</code> microseconds regardless of corpus size.</span></div>
  <div class="kv"><span class="k">Edge N-gram</span><span class="v">Generating prefix tokens (e.g. length 2..10) for every word in a title so typeahead matches both opening prefixes and mid-string words/model codes like <code>&quot;dht22&quot;</code>.</span></div>
  <div class="kv"><span class="k">Diacritic Folding (Two-Field Pattern)</span><span class="v">Indexing both an exact accented field (higher boost) and an accent-stripped field (<code>đ → d</code>, NFD) so unaccented Vietnamese searches always match while exact tones rank first.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Size search from keystroke QPS, not Enter-press QPS:</strong> Demo 1 showed un-debounced typeahead amplifies peak search load by <code>12×</code> (<code>463 → 5,555.6 req/s</code> at 2M DAU), while an assumed 250 ms debounce (<code>3.5</code> req/search) + <code>65%</code> prefix cache cuts origin load by <strong><code>9.8×</code></strong> (<code>17.1×</code> at <code>80%</code> cache hit alone, or <strong><code>24.0×</code></strong> when debounce drops to <code>2.5</code> req/search combined with <code>80%</code> cache hit).</li>
  <li><strong>Do not deploy a dedicated search cluster prematurely:</strong> At Stage 1 scale (<code>cuongthai.com</code> / EduHive, &lt; 100k docs, 6 GB VPS), PostgreSQL <code>tsvector</code> + pre-folded column (or <code>IMMUTABLE</code> <code>unaccent</code> wrapper) + <code>pg_trgm</code> (&gt;= 3 chars for <code>%q%</code>) + Redis cache avoids sync drift, OOM crashes, and a <code>$1,200 / 1M searches</code> HA tax; split out a dedicated search engine when search steals OLTP CPU or requires rich BM25/facets/Edge N-gram.</li>
  <li><strong>Never rely on naive Dual-Write to keep indexes in sync:</strong> Demo 2 proved 200 writes at an 8% transient failure rate create <code>10</code> drifted records (missing, stale, and zombie deletes). Use <strong>Transactional Outbox + Bulk Relay</strong> (or WAL-based CDC at Stage 3): inspect every Bulk <code>items[]</code> entry (retry <code>429</code>/<code>503</code>, accept <code>409</code>, DLQ <code>400</code>/mapping errors), mind <code>index.gc_deletes</code> (60s default) or use soft deletes (and per-item ordered consumers / DB re-reads on Meilisearch/Typesense), plus periodic reconciliation so the index <strong>converges to zero drift</strong>.</li>
  <li><strong>Always reindex behind an Index Alias with commit-safe catch-up and synced rollback:</strong> On PostgreSQL, <code>IDENTITY</code> allocates <code>event_id</code> at <code>INSERT</code> time, not <code>COMMIT</code> time — replay from a safety lookback window older than your longest transaction (idempotent via Version Guard + tombstones) OR dual-write <code>v1 + v2</code> from before backfill, reconcile, then swap <code>catalog_active: v1 → v2</code> atomically. Keep dual-writing <code>v1 + v2</code> (or replay post-swap tail to <code>v1</code>) if you want safe instant rollback.</li>
  <li><strong>Match the Typeahead data structure to how users actually type:</strong> Demo 3 proved a <strong>Top-K Trie</strong> hits <code>1.1 µs</code> p99 (<code>731×</code> faster than linear scan) on left-anchored prefixes, whereas a full-posting <strong>Edge N-gram Inverted Index</strong> (<code>503,381</code> postings, <code>35.5 µs</code> p99, <code>22×</code> faster — never cap posting lists before <code>AND</code> intersection!) is required whenever users type middle words or multi-word SKUs (<code>&quot;hien so&quot;</code>, <code>&quot;dht22 swp391&quot;</code>), plus bounded 1-edit fuzzy fallback only on zero-hit queries.</li>
  <li><strong>Harden search against real attacks and outages:</strong> Remember the July 2020 <strong>&quot;Meow&quot;</strong> wipes of 4,000+ exposed Elasticsearch/MongoDB instances — never expose port 9200 publicly, reject wildcards/deep <code>OFFSET</code> pagination, enforce <code>tenant_id</code> inside query filters and NFC-normalized cache keys, and degrade gracefully if Search goes down so OLTP writes never fail — next up, <a href="/courses/system-design/learn?lessonSlug=sysd-10-2-goi-y">Lesson 10.2</a> builds recommendation pipelines and vector search.</li>
</ul>

<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Official Documentation — Full-Text Search &amp; pg_trgm</span><span class="lc-sub">Authoritative reference on <code>tsvector</code>, GIN indexes, <code>unaccent</code>, and trigram similarity for Stage 1 search systems without a separate cluster.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation — Caching &amp; Data Structures</span><span class="lc-sub">Reference for prefix caching, TTL strategies, and sorted sets used to absorb hot typeahead traffic before it hits origin search engines.</span></span>
</a>
<a class="link-card" href="https://github.com/donnemartin/system-design-primer" target="_blank" rel="noopener">
  <span class="lc-ico">🗺️</span>
  <span class="lc-body"><span class="lc-title">The System Design Primer (GitHub)</span><span class="lc-sub">Classic open reference on read-heavy scaling trade-offs, caching tiers, and designing search/typeahead services under high QPS.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Documentation — node:sqlite &amp; node:perf_hooks</span><span class="lc-sub">Reference for the built-in <code>DatabaseSync</code> SQLite module and high-resolution <code>performance.now()</code> timers used across Demos 1–3.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 10 · Bài 10.1 · Case study: tìm kiếm, gợi ý và bảng xếp hạng</span>
<h2>Tìm kiếm và gợi ý gõ như một hệ thống: tách chỉ mục, đồng bộ không lệch và phản hồi dưới 50 ms cho từng phím gõ</h2>
<p class="lead">Ở Chương 9, bạn đã bảo vệ tồn kho hữu hạn dưới áp lực ghi xung đột cực lớn. Sang <strong>Chương 10 (Tìm kiếm, gợi ý và bảng xếp hạng)</strong>, bài toán vật lý lật sang thái cực ngược lại: <strong>đọc cực nhiều, tính toán nặng, nhưng phải trả lời trong vài chục mili-giây</strong>. Thêm một ô tìm kiếm chưa bao giờ chỉ là viết một câu SQL — ngay khi mỗi phím gõ bắn đi một yêu cầu gợi ý gõ (<em>typeahead</em> / <em>autocomplete</em>) và bảng danh mục biến đổi từng giây, tìm kiếm trở thành một hệ thống phân tán riêng với đường ống đồng bộ dữ liệu, vòng đời chỉ mục, ngân sách RAM và bề mặt tấn công riêng. Trong bài này, bạn sẽ ước lượng bội số phím gõ, RAM/đĩa chỉ mục và chi phí hàng tháng bằng mã chạy thật; dựng đường ống <strong>Transactional Outbox + Relay gom lô (Bulk) + Version Guard + Reindex không downtime bằng Alias Swap</strong> trên <code>node:sqlite</code>; và đo tốc độ thực tế giữa <strong>Trie dựng sẵn Top-K</strong> với <strong>chỉ mục ngược Edge N-gram</strong> (kèm bỏ dấu tiếng Việt và sửa lỗi chính tả 1 ký tự) trên 25.000 cụm từ song ngữ.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/postgresql/learn?lessonSlug=postgresql-13-3-full-text-search">PostgreSQL — 13.3 Full-text search: tsvector, tsquery và xếp hạng</a>, <a href="/courses/postgresql/learn?lessonSlug=postgresql-13-4-trigram">PostgreSQL — 13.4 Tìm bằng trigram (pg_trgm)</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-5-5-trie">Coding Interview Prep — 5.4 Trie: cây tiền tố và ô gợi ý tìm kiếm</a>, và <a href="/courses/api-design/learn?lessonSlug=api-12-3-mo-rong">API &amp; System Design — 12.5 Làm nó chịu tải: cache, transactional outbox và hàng đợi thông báo</a> (kèm <code>useDebounce</code> phía giao diện ở <a href="/courses/react/learn?lessonSlug=rx-4-4-custom-hook">React — 4.4</a> và bốn cấp độ tìm kiếm Prisma ở <a href="/courses/prisma-orm/learn?lessonSlug=pr-5-5-tim-kiem">Prisma ORM — 5.5</a>): cách lexeme, chỉ mục <code>GIN</code>, nút Trie cơ bản và bảng outbox gửi email hoạt động rời rạc. Bài này <strong>không</strong> giảng lại cú pháp <code>to_tsvector(&apos;english&apos;, ...)</code> hay ví dụ outbox gửi email đặt lịch — thay vào đó, ta nâng tìm kiếm và gợi ý gõ lên tầm <strong>một hệ thống hoàn chỉnh ở môi trường sản xuất</strong>: toán học QPS phím gõ, ngưỡng nào ở lại PostgreSQL và ngưỡng nào tách cỗ máy tìm kiếm riêng, chặn lệch chỉ mục khi ghi kép (dual-write) và ghi đè ngược thứ tự, reindex không downtime bằng alias, và so kè Trie Top-K với Edge N-gram ở quy mô lớn.</p></div>

<p>Bài này mở màn Chương 10. Ngay sau đây, <a href="/courses/system-design/learn?lessonSlug=sysd-10-2-goi-y">Bài 10.2</a> thiết kế pipeline gợi ý (recommendations) kết hợp tính trước offline + phục vụ online và tìm kiếm vector cho &quot;bài học tương tự&quot;, <a href="/courses/system-design/learn?lessonSlug=sysd-10-3-bang-xep-hang">Bài 10.3</a> xây bảng xếp hạng thời gian thực và bộ đếm gần đúng (Redis Sorted Set, HyperLogLog, gom lô ghi CSDL), còn <a href="/courses/system-design/learn?lessonSlug=sysd-10-4-lab">Bài 10.4</a> gom cả chương vào bài lab thực hành. Khi bạn muốn đi sâu tận ruột Lucene, bộ phân tích (analyzer) tiếng Việt, tinh chỉnh điểm BM25, định cỡ shard và vận hành cụm Elasticsearch/OpenSearch, bạn sẽ học kỹ toàn bộ phần đó ở khoá chuyên sâu <a href="/courses/search-elasticsearch">Search: Elasticsearch, OpenSearch &amp; PostgreSQL Full-Text</a>.</p>

<p><em>EduHive trong bài này là một nền tảng học tập hư cấu cho 50 trường. Đây là ví dụ làm mẫu, các con số của nó là giả định. Còn LabFlow, dự án cuối khoá của bạn, chỉ có yêu cầu và gợi ý để bạn tự thiết kế. Lượng dùng của <code>cuongthai.com</code> trong các bảng cũng là giả định, không phải số đo.</em></p>

<h3>1. Vì sao tìm kiếm và gợi ý gõ là một HỆ THỐNG riêng — chứ không chỉ là một câu SQL</h3>

<p>Phần lớn nhóm làm đồ án bắt đầu bằng cách viết <code>WHERE title ILIKE &apos;%từ_khoá%&apos;</code> thẳng lên bảng chính trong CSDL giao dịch <strong>OLTP</strong> (<em>Online Transaction Processing</em> — CSDL chính xử lý các thao tác ghi/sửa/đặt chỗ/thanh toán) trên PostgreSQL. Lúc có 500 dòng thì chạy vèo vèo. Tới 500.000 dòng với 200 người cùng gõ một lúc, ba chuyện gãy đồng thời: quét tuần tự (sequential scan) đốt sạch CPU và bộ nhớ đệm trang của CSDL, mỗi phím gõ typeahead nhân lưu lượng truy vấn lên hàng chục lần, và các truy vấn tìm kiếm chậm chiếm hết kết nối trong pool làm nghẽn cả luồng thanh toán lẫn đặt phòng lab đang dùng chung đúng một CSDL.</p>

<p><strong>Bốn liên tưởng đời thường để nắm chắc cách hệ thống tìm kiếm vận hành:</strong></p>
<ul>
  <li><strong>CSDL chính (OLTP) vs Chỉ mục tìm kiếm (Inverted Index — chỉ mục ngược) = Sổ hoá đơn gốc xếp theo mã số vs Bảng mục lục từ khoá ở cuối sách giáo khoa:</strong> Sổ gốc bảo đảm không bao giờ mất hay sửa nhầm dòng #4821 khi có giao dịch. Còn mục lục cuối sách ánh xạ thẳng từng từ (<code>oscilloscope</code>) sang danh sách số trang (<code>14, 88, 213</code>) giúp bạn lật tới đúng chỗ trong tích tắc mà không cần đọc lướt cả 600 trang.</li>
  <li><strong>Ghi kép ngây thơ (Dual-Write) vs Transactional Outbox / CDC = Ghi sổ gốc xong tự đi ra sảnh sửa bảng tin vs Thả phiếu cập nhật vào khay thư ngay lúc ghi sổ:</strong> Nếu nhân viên ghi phòng mới vào sổ gốc rồi mới đi bộ ra sảnh lau bảng thông báo, giữa đường mất điện hay nghe điện thoại quên mất thì bảng ở sảnh sai mãi mãi. Thả phiếu cập nhật vào khay Outbox <em>trong cùng một thao tác</em> ghi sổ giúp người đưa thư luôn gom phiếu ra cập nhật bảng — dù mất điện khởi động lại cũng không sót phiếu nào.</li>
  <li><strong>Gợi ý gõ (Typeahead / Autocomplete) = Thủ thư nhanh ý mới nghe bạn đọc hai chữ đầu &quot;máy h...&quot; đã giơ ngay 5 cuốn được mượn nhiều nhất:</strong> Thay vì đợi bạn đọc xong cả tên thiết bị dài 30 ký tự rồi mới chạy vào kho tìm, thủ thư đã xếp sẵn 5 đầu sách phổ biến nhất theo từng chữ cái mở đầu ngay trên bàn lễ tân.</li>
  <li><strong>Reindex không downtime + Alias Swap = Xây xong tủ mục lục mới bên cạnh rồi chỉ tráo tấm biển tên &quot;Mục lục đang dùng&quot; trong 1 mili-giây:</strong> Không ai đóng cửa thư viện hai tiếng để sắp xếp lại từng thẻ trong tủ đang mở. Ta xây Tủ V2 chạy ngầm, chép bổ sung các thay đổi phát sinh trong lúc xây, đối soát đủ số lượng rồi lật biển trỏ từ V1 sang V2 trong tích tắc.</li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Chốt chặn trình duyệt &amp; Cache tiền tố ở biên (Edge/CDN)</span><span class="lz-v">Frontend trì hoãn nhịp gõ (<strong>debounce</strong> — đợi ngừng gõ 200–300 ms mới gửi), buộc tối thiểu 2 ký tự, và huỷ request cũ đang bay bằng <code>AbortController</code>. CDN / Redis lưu đệm các tiền tố ngắn nóng nhất (<code>&quot;po&quot;</code>, <code>&quot;may&quot;</code>, <code>&quot;re&quot;</code>) trong 30–300 giây — thường được mô hình hoá để hấp thụ khoảng 60–85% lưu lượng khi phân phối truy vấn lệch mạnh trước khi chạm máy chủ gốc.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Tầng gợi ý gõ độ trễ thấp (&lt; 50 ms p99)</span><span class="lz-v">Phục vụ gợi ý tức thì từ <strong>Trie Top-K</strong> nằm trên RAM, chỉ mục <strong>Edge N-gram</strong>, hoặc Redis. Xếp hạng theo độ phổ biến + độ mới, tách biệt khỏi kho tài liệu lớn để một truy vấn tìm kiếm nặng không bao giờ làm khựng từng phím gõ.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Cỗ máy tìm kiếm toàn văn (&lt; 200 ms p99)</span><span class="lz-v">Dùng PostgreSQL <code>tsvector</code> + <code>pg_trgm</code> ở quy mô nhỏ, hoặc cụm chỉ mục ngược chuyên dụng (Elasticsearch / OpenSearch / Meilisearch / Typesense) ở quy mô lớn. Lo chấm điểm liên quan <strong>BM25</strong> (<em>Best Matching 25</em> — công thức xếp hạng văn bản chuẩn tính tần suất từ và độ dài tài liệu), bỏ dấu tiếng Việt, bộ lọc phân nhánh (facet), tô sáng (highlight) và sửa lỗi chính tả.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · CSDL nguồn chân lý (OLTP) &amp; Đường ống đồng bộ</span><span class="lz-v">PostgreSQL giữ quyền ghi gốc và chèn bản ghi sự kiện vào bảng <code>search_outbox</code> trong <strong>cùng một giao dịch ACID</strong> (hoặc đọc nhật ký ghi WAL qua <strong>CDC</strong> — <em>Change Data Capture</em>, bắt thay đổi dữ liệu trực tiếp từ nhật ký CSDL). Worker gom lô (Bulk Relay) đẩy cập nhật lên Tầng 2 và Tầng 3 kèm chốt phiên bản <code>version</code> để chỉ mục luôn mới mà không làm hỏng thao tác ghi gốc khi Search sập.</span></div>
</div>

<h4>Khi nào PostgreSQL là đủ, và khi nào mới nên tách cỗ máy tìm kiếm riêng?</h4>
<p>Lỗi kinh điển của người mới là dựng ngay cụm Elasticsearch từ ngày đầu chỉ vì &quot;công ty lớn dùng thế&quot;. Lỗi kinh điển của đội đã lớn là cố giữ PostgreSQL quá lâu tới lúc truy vấn mờ, đếm bộ lọc (facet) và bộ phân tích tiếng Việt/Anh bóp nghẹt giao dịch OLTP. Hãy chọn bằng ranh giới rõ ràng thay vì chạy theo tên công nghệ:</p>

<table>
  <thead>
    <tr>
      <th>Tiêu chí</th>
      <th>Ở lại PostgreSQL (FTS + <code>pg_trgm</code> + cache Redis)</th>
      <th>Tách cỗ máy tìm kiếm riêng (OpenSearch / Elasticsearch / Meilisearch / Typesense)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Quy mô dữ liệu &amp; tải truy vấn</strong></td>
      <td>Dưới ~100.000–500.000 dòng cần tìm; đỉnh full-search QPS &lt; ~20–50 req/s.</td>
      <td>Từ hàng trăm nghìn tới hàng tỉ tài liệu; tải tìm kiếm + lọc nhiều chiều (facet) đồng thời cao.</td>
    </tr>
    <tr>
      <td><strong>Yêu cầu xếp hạng &amp; ngôn ngữ</strong></td>
      <td>Đánh trọng số tiêu đề/thân bài cơ bản (<code>setweight</code>), bỏ dấu đơn giản (<code>unaccent</code>), khớp mờ trigram trên trường ngắn.</td>
      <td>Chấm điểm BM25 đa trường, từ điển đồng nghĩa (synonym), typeahead Edge N-gram đa từ, đếm facet động, cộng điểm tín hiệu kinh doanh (lượt mua, tồn kho).</td>
    </tr>
    <tr>
      <td><strong>Tính nhất quán &amp; chi phí vận hành</strong></td>
      <td><strong>Đơn giản tuyệt đối:</strong> độ trễ đồng bộ = 0, không bao giờ lệch chỉ mục, một quy trình backup/restore, một CSDL cần bảo mật.</td>
      <td><strong>Nhất quán cuối cùng (eventual consistency, thường trễ 0,5–5 giây):</strong> phải xây đường ống Outbox/CDC, quy trình reindex + alias, giám sát cụm riêng, bật TLS/xác thực và tốn thêm RAM/tiền.</td>
    </tr>
    <tr>
      <td><strong>Cách ly RAM &amp; sự cố</strong></td>
      <td>Dùng chung RAM, CPU và connection pool với giao dịch OLTP — một câu tìm kiếm tệ có thể kéo chậm trang thanh toán/đặt lịch.</td>
      <td>Tách riêng CPU và bộ nhớ: bão tìm kiếm hay lọc tổng hợp phức tạp không bao giờ đụng tới giao dịch PostgreSQL.</td>
    </tr>
  </tbody>
</table>

<div class="note-ct"><p><strong>Thực tế vận hành của <code>cuongthai.com</code> và EduHive:</strong> Hãy nhớ hai ràng buộc thật của <code>cuongthai.com</code>: (1) Production chạy trên <strong>một VPS duy nhất 6 GB RAM</strong> gánh chung Next.js, Express, PostgreSQL, Redis và nginx — nơi tiến trình nặng từng bị hệ điều hành giết vì hết RAM (<code>Exited (137)</code>) và đĩa từng tụt còn <code>1,8 GB</code>. Nếu nhồi thêm một cụm tìm kiếm nền JVM (Elasticsearch/OpenSearch) lên đúng VPS 6 GB đó, nó sẽ giành sạch bộ nhớ đệm của PostgreSQL và kéo sập toàn máy bằng lỗi OOM 137. Ở quy mô Giai đoạn 1 của <code>cuongthai.com</code> / EduHive (vài chục nghìn khoá học, bài giảng, việc trên CT Work và thiết bị phòng lab), <strong>PostgreSQL <code>tsvector</code> + <code>unaccent</code> + <code>pg_trgm</code></strong> kết hợp <strong>Trie Top-K nhỏ trên RAM hoặc cache tiền tố Redis</strong> gần như không tốn thêm RAM và triệt tiêu 100% rủi ro lệch đồng bộ. (2) Vì <strong>Cloudflare cắt mọi request HTTP chạy quá ~100–125 giây (lỗi HTTP 524)</strong>, sau này khi cần chạy reindex toàn bộ dữ liệu, bạn <em>tuyệt đối không</em> được bấm nút gọi một API đồng bộ chờ xong — bắt buộc phải chạy qua worker nền rồi tráo alias.</p></div>

<h3>2. Con số trước, sơ đồ sau: bội số phím gõ, RAM chỉ mục và chi phí vận hành</h3>

<p>Đừng bao giờ ước lượng tải hệ thống tìm kiếm dựa trên &quot;số lần người dùng bấm Enter&quot;. Khi sinh viên gõ <code>may hien song</code> (13 ký tự), một ô gợi ý ngây thơ bắn đi 13 request trước khi có đúng 1 lần tìm kiếm đầy đủ — nhân QPS đỉnh lên <strong>10×–15×</strong>! Demo 1 (<code>chay/sysd-10-1-tim-kiem/01-uoc-luong-tim-kiem-va-chi-phi.mjs</code>) đặt toàn bộ giả định công khai (ghi đè được qua biến môi trường) cho ba quy mô giả định (<code>cuongthai.com / EduHive</code> 5.000 DAU, LMS/thương mại điện tử vừa 100.000 DAU, và sàn giao dịch lớn 2 triệu DAU):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-10-1-tim-kiem/01-uoc-luong-tim-kiem-va-chi-phi.mjs (trích: tính QPS phím gõ &amp; RAM Trie)</span>
const dailySearches = sc.dau * SEARCHES_PER_DAU;
const fullAvgQps = dailySearches / 86_400;
const fullPeakQps = fullAvgQps * PEAK_MULTIPLIER;
const rawTypeaheadPeak = fullPeakQps * AVG_QUERY_CHARS;
const debouncedPeak = fullPeakQps * DEBOUNCE_REQ_PER_SEARCH;
const originTypeaheadPeak = debouncedPeak * (1 - PREFIX_CACHE_HIT_PCT / 100);

<span class="tok-comment">// Dung lượng đĩa (2 bản: 1 chính + 1 sao) vs RAM cho Trie Top-K</span>
const rawMB = (sc.docs * RAW_DOC_KB) / 1024;
const edgeMB = rawMB * 3.2 * 2;
const trieMB = (sc.phrases * 8.8 * (180 + 40 * TOP_K_SUGGESTIONS)) / (1024 * 1024);</code></pre>

<p>Output chạy thật đo trên máy soạn (macOS arm64, Node v26.8.1 — mọi đơn giá và hệ số là giả định ước lượng back-of-the-envelope công khai, bạn có thể sửa và chạy lại ở Thực hành 1):</p>

<div class="out">=== PHAN A: BOI SO PHIM GO (TYPEAHEAD QPS vs FULL-SEARCH QPS) ===
Gia dinh: 4 luot tim/DAU/ngay | Dinh = 5x TB | Dai chuoi TB = 12 ky tu | Debounce = 3.5 req/luot | Cache tien to = 65%
Kich ban                 | Full TB/s | Full dinh |   Go tho/s | Sau deb./s |  Ve goc/s | Giam tai
-------------------------+-----------+-----------+------------+------------+-----------+----------
cuongthai.com / EduHive  |      0.23 |       1.2 |       13.9 |        4.1 |       1.4 | 9.8x
LMS / TMDDT vua          |      4.63 |      23.1 |      277.8 |       81.0 |      28.4 | 9.8x
San giao dich lon        |     92.59 |     463.0 |    5,555.6 |    1,620.4 |     567.1 | 9.8x

=== PHAN B: DUNG LUONG CHI MUC (DIA) vs RAM CHO TRIE TOP-K ===
Gia dinh: 2 KB/doc | Inverted = 1.6x | Edge N-gram = 3.2x | 2 ban (1 chinh + 1 sao) | Trie Top-5 (~380 B/node)
Kich ban                 |   Tai lieu |  Data tho | Inv. Index | Edge N-gram |  Trie RAM
-------------------------+------------+-----------+------------+-------------+----------
cuongthai.com / EduHive  |     25,000 |   48.8 MB |   156.3 MB |    312.5 MB |   47.8 MB
LMS / TMDDT vua          |    500,000 |  976.6 MB |    3.05 GB |     6.10 GB |  382.7 MB
San giao dich lon        | 10,000,000 |  19.07 GB |   61.04 GB |   122.07 GB |   1.56 GB

=== PHAN C: CHI PHI HANG THANG &amp; QUYET DINH KIEN TRUC (GIA DINH DON GIA CLOUD) ===
Gia dinh don gia: PA1 (PG FTS + Redis) = $15/thang | PA2 (1 VPS Search 8GB) = $65/thang | PA3 (Managed HA 3 node) = $720/thang
Kich ban                 |   Tim/thang |  PA1 $/1M |  PA2 $/1M |  PA3 $/1M | Khuyen nghi
-------------------------+-------------+-----------+-----------+-----------+----------------------------------
cuongthai.com / EduHive  |     600,000 |    $25.00 |   $108.33 | $1,200.00 | PA1: PG FTS + pg_trgm + Trie/Redis
LMS / TMDDT vua          |  12,000,000 |     $1.25 |     $5.42 |    $60.00 | PA2: Tach Search + Outbox worker
San giao dich lon        | 240,000,000 |     $0.06 |     $0.27 |     $3.00 | PA3: Cum HA + CDC + CDN cache</div>

<div class="callout warn"><p><strong>Bốn nhận định kiến trúc từ mô hình ước lượng Demo 1 (theo các giả định đã nêu):</strong></p>
<ol>
  <li><strong>Debounce + Cache tiền tố ở biên/Redis cắt <code>9,8×</code> QPS mô hình về máy chủ gốc:</strong> Ở sàn 2 triệu DAU, full-search đỉnh là <code>463,0 req/s</code>, nhưng phím gõ thô không debounce vọt thẳng lên <strong><code>5.555,6 req/s</code></strong> (gấp 12× theo giả định chuỗi TB 12 ký tự). Áp debounce 250 ms (giả định còn <code>3,5</code> request/lượt) kéo xuống <code>1.620,4 req/s</code>, thêm giả định tỉ lệ trúng cache tiền tố <code>65%</code> thì còn <strong><code>567,1 req/s</code></strong> đi tới máy chủ gốc (tỉ lệ trúng cache thực tế phụ thuộc độ lệch phân phối truy vấn và TTL; hãy đo trên dữ liệu thật trước khi chốt phần cứng).</li>
  <li><strong>Theo hệ số giả định đầu vào, Edge N-gram được dự trù gấp <code>2×</code> chỉ mục ngược thường:</strong> Ở Phần B, mức tăng gấp đôi dung lượng đĩa cho 10 triệu tài liệu (<code>61,04 GB → 122,07 GB</code> cho 2 bản) xuất phát trực tiếp từ <em>hệ số giả định đầu vào</em> (<code>3,2×</code> so với <code>1,6×</code> dữ liệu thô — Demo 1 tính toán theo mô hình, không đo trên cụm Lucene thật). Mức phình thực tế phụ thuộc độ dài token và số trường bật Edge N-gram (Demo 3 sẽ đo trực tiếp số mục posting), nên chỉ bật Edge N-gram cho trường ngắn như tiêu đề/mã thiết bị — <em>tuyệt đối không</em> bật trên cột nội dung bài viết dài 5.000 từ!</li>
  <li><strong>Trie Top-K cho danh sách cụm từ chọn lọc gọn trên RAM theo mô hình:</strong> Với giả định <code>8,8</code> nút mới/cụm từ và <code>~380 B/nút</code>, <strong><code>500.000</code> cụm từ</strong> ở sàn 2 triệu DAU chỉ tốn khoảng <strong><code>1,56 GB</code> RAM</strong> (và <code>47,8 MB</code> cho <code>15.000</code> cụm từ của EduHive) — đủ nhỏ để nạp thẳng trên RAM của các pod Typeahead không trạng thái mà không chạm đĩa ở từng phím gõ.</li>
  <li><strong>Theo khung đơn giá giả định (<code>$15 / $65 / $720</code>), cụm Managed HA đắt gấp 48 lần ở quy mô nhỏ, nhưng chỉ tốn <code>$3,00 / 1 triệu lượt tìm</code> ở quy mô lớn:</strong> Thuê cụm HA 3 node giá <code>$720/tháng</code> cho web 5.000 DAU tương đương <strong><code>$1.200,00</code> cho mỗi 1 triệu lượt tìm</strong> so với <code>$15/tháng</code> tận dụng PostgreSQL + Redis sẵn có. Ngược lại, ở 240 triệu lượt tìm/tháng, cụm HA đó chỉ tốn <code>$3,00 / 1M</code> lượt và cách ly CSDL OLTP khỏi bão tìm kiếm.</li>
</ol></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — bắn API tìm kiếm trên mỗi sự kiện <code>onChange</code> mà KHÔNG có debounce VÀ KHÔNG có <code>AbortController</code>.</strong> Hai thảm hoạ xảy ra cùng lúc: (1) <strong>Khuếch đại lưu lượng:</strong> gõ 12 chữ cái bắn 12 truy vấn trong 2 giây thay vì 2–3 lượt, dễ làm tràn pool kết nối PostgreSQL (nhớ Định luật Little <code>L = λ × W</code> ở <a href="/courses/system-design/learn?lessonSlug=sysd-1-2-nut-that">Bài 1.2</a>). (2) <strong>Đua ngược thứ tự trên giao diện (out-of-order UI race):</strong> người dùng gõ <code>&quot;re&quot;</code> (truy vấn rộng, khớp 10.000 dòng, trả về sau 180 ms) rồi gõ tiếp <code>&quot;redis&quot;</code> (truy vấn hẹp, khớp 20 dòng, trả về sau 25 ms). Vì kết quả của <code>&quot;re&quot;</code> về <em>sau</em> <code>&quot;redis&quot;</code>, hộp gợi ý vừa hiện <code>&quot;redis&quot;</code> đã lập tức bị ghi đè thành danh sách cũ của <code>&quot;re&quot;</code>! Cách sửa cả hai: debounce 200–300 ms, bỏ qua chuỗi dưới 2 ký tự, và huỷ request trước bằng <code>AbortController</code> (hoặc gắn số thứ tự request tăng dần ở frontend rồi vứt bỏ phản hồi có số nhỏ hơn).</p></div>

<h3>3. Đồng bộ chỉ mục từ CSDL: vì sao ghi kép (dual-write) luôn lệch, và kiến trúc Outbox / CDC + Reindex không downtime</h3>

<p>Một khi chỉ mục tìm kiếm nằm ở kho riêng (hoặc ở tầng Trie/Redis riêng), bạn đối mặt với bài toán vận hành khó nhất của hệ thống tìm kiếm: <strong>giữ chỉ mục khớp với CSDL chính mà không bao giờ bỏ sót dòng mới, không để món đã xoá thành &quot;xác sống&quot; (zombie) vẫn hiện trong kết quả, và không để gói tin đến trễ ghi đè ngược dữ liệu mới hơn</strong>.</p>

<table>
  <thead>
    <tr>
      <th>Chiến lược đồng bộ</th>
      <th>Độ trễ tươi mới</th>
      <th>Rủi ro lệch chỉ mục (Index Drift)</th>
      <th>Xử lý lệnh xoá (<code>DELETE</code>)</th>
      <th>Độ phức tạp vận hành &amp; Phù hợp khi nào</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>1. Ghi kép đồng bộ (Synchronous Dual-Write)</strong> (app ghi CSDL xong gọi API Search ngay trong request)</td>
      <td>~10–50 ms khi khoẻ</td>
      <td><strong>Chắc chắn bị lệch:</strong> Search timeout hay app sập giữa bước 1 và bước 2 thì CSDL đã commit còn Search mất trắng. Hai lệnh sửa song song còn dễ tới Search ngược thứ tự!</td>
      <td>Mất lệnh xoá để lại sản phẩm/phòng &quot;xác sống&quot; mãi mãi cho tới khi reindex tay.</td>
      <td>Code ít nhưng <strong>rất hay sinh sự cố</strong>. Tránh dùng cho mọi hệ chạy thật.</td>
    </tr>
    <tr>
      <td><strong>2. Quét định kỳ theo <code>updated_at &gt; last_seen</code> (Polling)</strong></td>
      <td>10 giây – 5 phút</td>
      <td>Ít lệch nếu có cửa sổ quét chồng lấn an toàn, nhưng tốn tải quét CSDL kể cả lúc nhàn rỗi; dễ sót dòng cùng dấu thời gian nếu không có khoá phụ <code>id</code>.</td>
      <td><strong>Không thấy lệnh xoá cứng!</strong> Bắt buộc phải dùng xoá mềm (<code>deleted_at</code>) ở mọi bảng.</td>
      <td>Đơn giản, hợp cho danh mục ít đổi cập nhật theo phút hoặc hằng đêm.</td>
    </tr>
    <tr>
      <td><strong>3. Transactional Outbox + Worker gom lô (Bulk Relay)</strong></td>
      <td>0,5 – 3 giây (hoặc &lt; 100 ms với <code>LISTEN/NOTIFY</code>)</td>
      <td><strong>Hội tụ về 0 lệch (nếu xử lý đủ lỗi từng mục Bulk và có đối soát định kỳ):</strong> bản ghi dữ liệu + dòng <code>search_outbox</code> commit nguyên tử trong một giao dịch. Gom lô Bulk giảm 10–50× số gọi HTTP; đọc kỹ phản hồi từng mục Bulk (thử lại <code>429</code>/<code>503</code>, chấp nhận <code>409</code>, đưa lỗi mapping vào DLQ) kèm đối soát định kỳ giữ CSDL và chỉ mục khớp nhau.</td>
      <td>Ghi rõ sự kiện <code>DELETE</code> mang <code>version = old_version + 1</code> (bia mộ — tombstone) trong cùng giao dịch.</td>
      <td><strong>Mặc định tốt nhất cho Giai đoạn 2</strong> (Node/Express/Spring + PostgreSQL + BullMQ/worker). Không cần thêm hạ tầng mới.</td>
    </tr>
    <tr>
      <td><strong>4. CDC đọc nhật ký WAL (PostgreSQL WAL → Debezium → Kafka → Indexer)</strong></td>
      <td>0,2 – 2 giây</td>
      <td><strong>Không thêm SQL ghi ở app; hội tụ về 0 lệch nếu indexer giao ít nhất một lần (at-least-once), có version guard, xử lý lỗi từng mục Bulk/DLQ và đối soát định kỳ:</strong> đọc thẳng Write-Ahead Log của CSDL (vẫn phải giám sát replication slot tránh mất WAL); giữ đúng thứ tự commit từng dòng; phục vụ nhiều bên nhận (search, cache, phân tích) cùng lúc.</td>
      <td>WAL tự ghi nhận lệnh <code>DELETE</code> gốc mà không cần app viết mã outbox.</td>
      <td>Vận hành phức tạp nhất (Debezium + Kafka Connect + canh đĩa WAL slot). Hợp <strong>Giai đoạn 3</strong> nhiều đội (sẽ học ở <a href="/courses/kafka">Apache Kafka</a> và <a href="/courses/data-engineering">Data Engineering</a>).</td>
    </tr>
  </tbody>
</table>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Giao dịch nguyên tử DB + Outbox</span><span class="lz-d">App sửa <code>catalog_items</code> (tăng <code>version</code> đơn điệu) và chèn dòng <code>UPSERT</code> hoặc <code>DELETE</code> vào <code>search_outbox</code> trong CÙNG MỘT transaction CSDL.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Worker Relay gom lô (Bulk)</span><span class="lz-d">Worker đọc <code>search_outbox</code> bằng <code>FOR UPDATE SKIP LOCKED</code> và gửi 20–500 sự kiện qua Bulk API. Vì ES/OpenSearch vẫn trả HTTP <code>200</code> dù từng mục bên trong lỗi (<code>errors: true</code>), worker bắt buộc duyệt <code>items[]</code>: thử lại <code>429</code>/<code>503</code>, coi <code>409</code> conflict là đã có bản bằng/mới hơn, đưa lỗi <code>400</code>/mapping vào DLQ + cảnh báo, và chỉ đánh dấu <code>published_at</code> cho từng mục đã xong.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Chốt phiên bản (Version Guard)</span><span class="lz-d">Cỗ máy tìm kiếm so <code>version</code> gửi tới với phiên bản đang lưu (vd <code>version_type=external_gte</code>): gói tin cũ đến trễ bị bỏ qua an toàn thay vì ghi đè dữ liệu mới.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Backfill + Đuổi kịp an toàn</span><span class="lz-d">Trên PostgreSQL, <code>IDENTITY</code> cấp <code>event_id</code> lúc <code>INSERT</code> chứ không theo thứ tự <code>COMMIT</code> — giao dịch mang <code>id &lt;= mốc</code> có thể commit sau khi backfill đã đọc! Hãy phát lại từ mốc lùi một khoảng an toàn dài hơn giao dịch dài nhất (Version Guard + tombstone làm việc này luỹ đẳng), HOẶC cho relay ghi kép <code>v1 + v2</code> từ trước khi backfill, kèm đối soát.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Tráo Alias nguyên tử &amp; Rollback an toàn</span><span class="lz-d">Đối soát số dòng/mẫu và chạy thử truy vấn trên <code>v2</code> khớp rồi tráo nguyên tử <code>catalog_active: v1 → v2</code> (0 ms downtime). Muốn giữ <code>v1</code> để lật ngược an toàn, relay phải tiếp tục ghi kép <code>v1 + v2</code> suốt cửa sổ rollback (hoặc phát lại phần đuôi vào <code>v1</code> trước khi lật về).</span></div>
</div>

<h4>DDL PostgreSQL Outbox minh hoạ &amp; Lệnh tráo Alias ở Search Engine</h4>
<p>Trên PostgreSQL, bảng outbox đi kèm cột <code>version</code> tăng dần trên từng mục và một <strong>chỉ mục bộ phận (partial index)</strong> chỉ đánh trên các dòng chưa xuất bản (<code>WHERE published_at IS NULL</code>) để worker quét cực nhanh dù bảng lịch sử có hàng triệu dòng (đoạn SQL và JSON dưới đây chỉ để minh hoạ — máy soạn không chạy dịch vụ PostgreSQL/Elasticsearch; hành vi outbox nguyên tử, version guard và tráo alias tương đương đã chạy thật trên <code>node:sqlite</code> ở Demo 2 ngay bên dưới):</p>

<pre><code class="language-sql"><span class="tok-comment">-- DDL PostgreSQL minh hoạ (không chạy trực tiếp ở đây; tương đương chạy trên node:sqlite ở Demo 2)</span>
<span class="tok-keyword">CREATE TABLE</span> catalog_items (
  id          <span class="tok-keyword">BIGINT PRIMARY KEY</span>,
  title       <span class="tok-keyword">TEXT NOT NULL</span>,
  price       <span class="tok-keyword">INTEGER NOT NULL</span>,
  version     <span class="tok-keyword">BIGINT NOT NULL DEFAULT</span> 1,
  updated_at  <span class="tok-keyword">TIMESTAMPTZ NOT NULL DEFAULT</span> now()
);

<span class="tok-keyword">CREATE TABLE</span> search_outbox (
  event_id     <span class="tok-keyword">BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY</span>,
  item_id      <span class="tok-keyword">BIGINT NOT NULL</span>,
  op_type      <span class="tok-keyword">TEXT NOT NULL CHECK</span> (op_type <span class="tok-keyword">IN</span> (<span class="tok-string">&apos;UPSERT&apos;</span>, <span class="tok-string">&apos;DELETE&apos;</span>)),
  version      <span class="tok-keyword">BIGINT NOT NULL</span>,
  payload      <span class="tok-keyword">JSONB</span>,
  published_at <span class="tok-keyword">TIMESTAMPTZ</span>
);

<span class="tok-comment">-- Partial index: chỉ giữ các dòng chưa gửi -&gt; quét hàng đợi luôn nhẹ</span>
<span class="tok-keyword">CREATE INDEX</span> idx_search_outbox_pending
  <span class="tok-keyword">ON</span> search_outbox (event_id)
  <span class="tok-keyword">WHERE</span> published_at <span class="tok-keyword">IS NULL</span>;</code></pre>

<pre><code class="language-json">{
  "actions": [
    { "remove": { "index": "catalog_v1", "alias": "catalog_active" } },
    { "add":    { "index": "catalog_v2", "alias": "catalog_active" } }
  ]
}</code></pre>

<p><em>(Khối JSON trên minh hoạ payload gửi tới <code>POST /_aliases</code> của Elasticsearch/OpenSearch để tráo nguyên tử — không gọi cụm thật ở đây; Demo 2 chạy đúng phép tráo alias nguyên tử đó bằng Node.js trong lúc lệnh ghi mới vẫn đổ vào SQLite.)</em></p>

<div class="callout warn"><p><strong>Hai tình huống biên ở production mà mọi Worker Outbox bắt buộc phải xử lý:</strong></p>
<ul>
  <li><strong>Lỗi từng phần của Bulk API (HTTP <code>200</code> nhưng <code>errors: true</code>):</strong> Elasticsearch và OpenSearch trả về mã HTTP <code>200</code> cho cả lô Bulk ngay cả khi một nửa số tài liệu bên trong bị lỗi! Nếu worker chỉ kiểm tra <code>res.ok</code> rồi cập nhật <code>published_at = now()</code> cho cả lô thì sẽ âm thầm làm mất sự kiện. Bắt buộc phải duyệt từng phần tử trong <code>response.items[]</code>:
    <ul>
      <li><code>200</code> / <code>201</code> (hoặc <code>404</code> với lệnh <code>DELETE</code> đã xoá rồi): đánh dấu <code>published_at</code>.</li>
      <li><code>409 Version Conflict</code>: chỉ mục đã giữ phiên bản bằng hoặc mới hơn — coi là hoàn tất luỹ đẳng và đánh dấu <code>published_at</code> (tuyệt đối không retry vô tận!).</li>
      <li><code>429 Too Many Requests</code> / <code>503 Service Unavailable</code> / timeout mạng: giữ <code>published_at = NULL</code> và thử lại riêng mục đó với exponential backoff + jitter.</li>
      <li><code>400 Bad Request</code> / lỗi mapping (vd <code>mapper_parsing_exception</code>): dữ liệu độc có retry mãi cũng hỏng — đưa sang hàng đợi lỗi (DLQ — <em>Dead Letter Queue</em>) và bắn cảnh báo để không làm kẹt cả hàng đợi.</li>
    </ul>
    Khi xử lý đủ lỗi từng mục như trên kèm tác vụ đối soát định kỳ (so ID/version giữa DB và chỉ mục), đường ống sẽ <em>hội tụ về 0 lệch</em>.</li>
  <li><strong>Vì sao <code>IDENTITY</code> của PostgreSQL làm hỏng kiểu đuổi kịp ngây thơ <code>event_id &gt; high_water_mark</code>:</strong> Demo 2 dưới đây chạy trên <code>node:sqlite</code> chỉ có một luồng ghi duy nhất nên <code>event_id</code> trùng khít thứ tự commit. Trên PostgreSQL, <code>GENERATED ALWAYS AS IDENTITY</code> cấp <code>event_id</code> tại thời điểm <code>INSERT</code>, <em>không</em> theo thứ tự <code>COMMIT</code>: Giao dịch A có thể lấy <code>event_id = 198</code>, chạy lâu hơn trong khi Giao dịch B commit <code>event_id = 200</code>, rồi A mới commit <em>sau khi</em> bạn chốt <code>high_water_mark = 200</code> và <em>sau khi</em> luồng backfill đã đọc qua — khiến phát lại đúng <code>event_id &gt; 200</code> âm thầm bỏ sót sự kiện <code>198</code> (kể cả khi đó là lệnh <code>DELETE</code>!). Ở PostgreSQL production, hãy phát lại từ <strong>mốc lùi một khoảng an toàn</strong> dài hơn giao dịch dài nhất có thể mở (Version Guard + tombstone khiến việc phát lại phần chồng lấn hoàn toàn luỹ đẳng), HOẶC bật relay <strong>ghi kép đồng thời cả <code>v1</code> và <code>v2</code> từ trước khi bắt đầu backfill</strong> — và luôn đối soát trước khi tráo alias.</li>
</ul></div>

<h4>Chứng minh chạy thật trên <code>node:sqlite</code>: Ghi kép bị lệch vs Outbox + Version Guard + Alias Swap</h4>
<p>Demo 2 (<code>chay/sysd-10-1-tim-kiem/02-dong-bo-chi-muc-outbox-sqlite.mjs</code>) chạy lại <em>đúng cùng 200 thao tác OLTP</em> (thêm, sửa, xoá) với tỉ lệ lỗi tạm thời <code>8%</code> từ phía Search và một gói tin cập nhật cũ đến trễ cho cả hai phương án, rồi thực hiện reindex không downtime <code>v1 → v2</code> (bật bộ lọc bỏ dấu tiếng Việt) ngay trong lúc có 5 thao tác ghi sống đang đổ vào:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-10-1-tim-kiem/02-dong-bo-chi-muc-outbox-sqlite.mjs (trích: chốt phiên bản Version Guard)</span>
function applyWithVersionGuard(indexMap, verMap, ev, foldAccent) {
  const curVer = verMap.get(ev.item_id) ?? 0;
  if (ev.version &lt; curVer) return &apos;IGNORED_STALE&apos;; <span class="tok-comment">// chặn gói cũ ghi đè ngược!</span>
  verMap.set(ev.item_id, ev.version);
  if (ev.op_type === &apos;DELETE&apos;) {
    indexMap.delete(ev.item_id);
    return &apos;DELETED&apos;;
  }
  const p = JSON.parse(ev.payload);
  indexMap.set(ev.item_id, { ...p, version: ev.version, searchable: foldAccent ? foldVietnamese(p.title) : p.title.toLowerCase() });
  return &apos;UPSERTED&apos;;
}</code></pre>

<p>Output chạy thật đo trên máy soạn (macOS arm64, Node v26.8.1):</p>

<div class="out">=== PHAN A: GHI KEP NGAY THO (DUAL-WRITE) ===
Tong thao tac OLTP: 200 | Ti le loi tam thoi Search: 8% | Goi HTTP le: 200 (that bai: 16)
Goi tin cu toi tre ghi de nguoc (khong Version Guard): 1
Ket qua kiem toan: DB=90 | Index=89 | Thieu=5 | Sai gia/ten=1 | Xac song (da xoa)=4 | TONG LECH=10

=== PHAN B: TRANSACTIONAL OUTBOX + BULK RELAY + VERSION GUARD ===
Co lo bulk: 20 | Tong goi bulk: 12 (trong do retry do loi tam thoi: 2) — giam 16.7x so HTTP request!
Thu bom su kien phien ban cu (version=1) vao ban ghi da len v2: IGNORED_STALE
Ket qua kiem toan: DB=90 | Index=90 | Thieu=0 | Sai gia/ten=0 | Xac song=0 | TONG LECH=0

=== PHAN C: REINDEX KHONG DOWNTIME BANG ALIAS SWAP (v1 -&gt; v2) ===
Truoc khi trao alias (catalog_v1, chua bo dau): tim &quot;may hien song&quot; -&gt; 0 ket qua
Trong luc backfill: co 5 thao tac ghi moi (chay duoi kip 5 su kien tu moc event_id &gt; 200)
Kiem toan catalog_v2 truoc khi trao alias: DB=92 | v2=92 | TONG LECH=0
Sau khi trao alias -&gt; catalog_v2 (0 ms downtime): tim &quot;may hien song&quot; -&gt; 16 ket qua
KHANG DINH DONG BO 100%: true</div>

<p>Hãy đọc kỹ từng con số trong output đó: với ghi kép ngây thơ (Phần A), chỉ 200 thao tác đã sinh ra <strong>10 bản ghi bị lệch</strong> — 5 mục biến mất khỏi tìm kiếm, 1 mục bị gói tin cũ đến trễ ghi đè ngược giá/tên cũ, và <strong>4 &quot;xác sống&quot; đã bị xoá</strong> nhưng vẫn hiện khi người dùng tìm! Sang Transactional Outbox + Bulk Relay + Version Guard (Phần B), số lượt gọi HTTP giảm tới <strong><code>16,7×</code></strong> (<code>200 → 12</code> lượt gom lô, tự động vượt qua 2 lần lỗi tạm thời bằng retry), gói tin cũ <code>version=1</code> bị chặn gọn bằng <code>IGNORED_STALE</code>, và tổng độ lệch về đúng <strong><code>0</code></strong>. Ở Phần C, gõ <code>&quot;may hien song&quot;</code> nhảy từ <code>0</code> kết quả trên <code>v1</code> lên <code>16</code> kết quả trên <code>v2</code> với <strong>0 ms downtime</strong> và không rơi bất kỳ thao tác nào trong 5 lệnh ghi mới phát sinh giữa lúc backfill.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — quên thời hạn bia mộ xoá (<code>index.gc_deletes</code> = 60 giây) và tưởng cỗ máy tìm kiếm nào cũng hỗ trợ <code>external_gte</code>.</strong> Giả sử mục #42 vừa sửa (<code>v2</code>) xong bị xoá ngay (<code>v3</code>), rồi một lượt retry đến trễ của <code>v2</code> mới tới: không có bia mộ xoá nhớ <code>v3</code>, <code>v2</code> sẽ hồi sinh #42 thành xác sống! Có hai điểm chết theo từng engine hay làm sập đội vận hành: (1) <strong>Elasticsearch / OpenSearch</strong> chỉ nhớ version của tài liệu đã xoá trong bộ nhớ suốt khoảng <code>index.gc_deletes</code> — <strong>mặc định chỉ 60 giây</strong> (và mất khi shard khởi động lại), nên một lượt retry trễ 90 giây vẫn có thể hồi sinh món đã xoá! Cách xử lý: tăng <code>index.gc_deletes</code> dài hơn cửa sổ retry/outbox lag tối đa (canh mức dùng heap) HOẶC thay lệnh xoá cứng tức thì bằng xoá mềm (cập nhật <code>is_deleted: true</code> kèm tăng <code>version</code>, lọc bỏ khi truy vấn rồi dọn vật lý sau bằng job nền). (2) <strong>Meilisearch và Typesense</strong> <em>không</em> có cơ chế external version như <code>version_type=external_gte</code> (và Meilisearch dùng <code>swap-indexes</code> nguyên tử thay cho alias). Với hai engine này, chính worker relay phải tự chặn thứ tự: hoặc tuần tự hoá sự kiện theo từng <code>item_id</code> (một consumer có thứ tự theo khoá phân vùng), hoặc đọc lại trạng thái bản ghi mới nhất từ PostgreSQL ngay trước khi đẩy sang chỉ mục.</p></div>

<h3>4. Gợi ý gõ (Typeahead) dưới 50 ms: Trie Top-K vs Edge N-gram vs pg_trgm — và bài toán dấu tiếng Việt</h3>

<p>Tìm kiếm toàn văn trả lời câu hỏi &quot;cho tôi 20 tài liệu khớp nhất trong hàng triệu dòng&quot;. Gợi ý gõ (typeahead) trả lời một câu hỏi hoàn toàn khác: <strong>&quot;người dùng vừa gõ <code>may h</code> cách đây 15 mili-giây — đưa ngay 5 gợi ý sáng giá nhất trước khi ngón tay họ chạm phím tiếp theo&quot;</strong>. Chọn sai cấu trúc dữ liệu sẽ hoặc vỡ ngân sách độ trễ, hoặc trả rỗng ngay khi sinh viên gõ từ <em>ở giữa</em> tên thiết bị.</p>

<table>
  <thead>
    <tr>
      <th>Kiến trúc Typeahead</th>
      <th>Tốc độ tra cứu</th>
      <th>Khớp từ ở giữa / nhiều từ (vd <code>&quot;hien so&quot;</code> hay <code>&quot;dht22&quot;</code>)</th>
      <th>Chịu lỗi chính tả</th>
      <th>Bộ nhớ RAM / Đĩa</th>
      <th>Phù hợp nhất cho</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Trie dựng sẵn Top-K (trên RAM)</strong></td>
      <td><strong>Nhanh nhất — <code>O(L)</code></strong> (vài micro-giây, không phụ thuộc số lượng cụm từ!)</td>
      <td><strong>Không</strong> (chỉ khớp tiền tố từ đầu chuỗi, trừ khi lập chỉ mục mọi hậu tố làm phình RAM mạnh)</td>
      <td>Không (cần tầng dự phòng sửa lỗi riêng)</td>
      <td>Rất gọn cho kho câu truy vấn phổ biến (~50 MB–1,6 GB RAM cho 15k–500k cụm từ)</td>
      <td>Ô gợi ý kiểu Google nơi người dùng gõ từ đầu một câu truy vấn phổ biến.</td>
    </tr>
    <tr>
      <td><strong>Chỉ mục ngược Edge N-gram</strong></td>
      <td><strong>Nhanh — giao danh sách posting <code>O(k)</code></strong> (vài ms trên cụm, vài micro-giây trên RAM)</td>
      <td><strong>Có!</strong> Lập chỉ mục tiền tố 2..10 ký tự của <em>từng từ</em> trong tiêu đề</td>
      <td>Dễ kẹp thêm dự phòng sửa lỗi 1 ký tự (fuzzy 1-edit)</td>
      <td>Nặng hơn (~2× chỉ mục ngược thường trên đĩa — chỉ bật cho trường ngắn)</td>
      <td>Thương mại điện tử, LMS, chọn thiết bị/khoá học EduHive nơi người dùng gõ mã linh kiện (<code>&quot;dht22&quot;</code>) hoặc từ giữa (<code>&quot;hien so&quot;</code>).</td>
    </tr>
    <tr>
      <td><strong>PostgreSQL <code>pg_trgm</code> + GIN</strong></td>
      <td>Tốt với chuỗi <strong>&gt;= 3 ký tự</strong> (5–40 ms ở &lt;= 200k dòng); <code>ILIKE &apos;%ab%&apos;</code> 2 ký tự không trích được trigram nào nên GIN gần như quét hết!</td>
      <td><strong>Có</strong> (từ 3 ký tự trở lên; 2 ký tự dùng khớp đầu chuỗi <code>LIKE &apos;ab%&apos;</code> hoặc cache — không bắt được từ 2 ký tự nằm giữa tên)</td>
      <td><strong>Có sẵn</strong> qua điểm tương đồng trigram</td>
      <td>Nằm gọn trong PostgreSQL (lưu ý: <code>unaccent()</code> là <code>STABLE</code>, không <code>IMMUTABLE</code> — phải bọc hàm hoặc lưu sẵn cột bỏ dấu)</td>
      <td>Ứng dụng Giai đoạn 1 (<code>cuongthai.com</code>, đồ án nhóm / EduHive) &lt; 100k mục, QPS thấp.</td>
    </tr>
    <tr>
      <td><strong>Redis Sorted Set (<code>ZRANGEBYLEX</code>)</strong></td>
      <td>Rất nhanh (~1–3 ms qua mạng nội bộ)</td>
      <td>Không (chỉ khớp tiền tố theo thứ tự từ điển)</td>
      <td>Không</td>
      <td>Gọn trên RAM, nhưng muốn vừa khớp tiền tố vừa xếp theo độ phổ biến phải tách nhiều khoá tiền tố (<code>ac:may</code> → ZSET Top-K)</td>
      <td>Cache typeahead dùng chung đơn giản cho nhiều bản Node.js khi hệ đã sẵn có Redis.</td>
    </tr>
  </tbody>
</table>

<div class="callout warn"><p><strong>Hai cạm bẫy PostgreSQL ở Giai đoạn 1 khi dùng <code>pg_trgm</code> + <code>unaccent</code> cho typeahead:</strong> (1) <strong>Chuỗi 2 ký tự khớp giữa chuỗi sẽ bỏ qua GIN:</strong> một trigram cần 3 ký tự, nên <code>WHERE title_folded ILIKE &apos;%ab%&apos;</code> trích ra <em>0</em> trigram và ép GIN gần như quét toàn bộ chỉ mục — dù ô gợi ý của ta bắt đầu từ 2 ký tự! Hãy đòi hỏi <strong>&gt;= 3 ký tự</strong> cho truy vấn giữa chuỗi <code>%q%</code>, còn chuỗi 2 ký tự phục vụ bằng khớp đầu chuỗi (<code>LIKE &apos;ab%&apos;</code> có B-tree <code>text_pattern_ops</code> — lưu ý cách này chỉ khớp đầu cả chuỗi, không bắt được từ 2 ký tự nằm giữa tên) hoặc cache tiền tố Redis. (2) <strong><code>unaccent()</code> là hàm <code>STABLE</code> chứ không <code>IMMUTABLE</code>:</strong> PostgreSQL từ chối cả <code>CREATE INDEX ... (unaccent(title))</code> lẫn <code>GENERATED ALWAYS AS (unaccent(title)) STORED</code> vì quy tắc từ điển có thể đổi. Hãy bọc <code>public.unaccent(&apos;public.unaccent&apos;, $1)</code> trong một hàm SQL đánh dấu <code>IMMUTABLE</code> (chấp nhận phải reindex nếu đổi từ điển), hoặc sạch và an toàn hơn là lưu sẵn cột <code>title_folded TEXT</code> do ứng dụng/trigger điền sẵn rồi đánh chỉ mục thẳng trên cột đó.</p></div>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Phím gõ xuất hiện trên trình duyệt</div><div class="lz-nsub">Đợi 200–300 ms (debounce), yêu cầu tối thiểu 2 ký tự, huỷ mọi request cũ đang bay bằng <code>AbortController</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Chuẩn hoá đầu vào &amp; chốt bảo mật</div><div class="lz-nsub">Chặn ký tự đại diện (<code>*</code>, <code>?</code>), cắt chuỗi vượt 64 ký tự, và chuẩn hoá <strong>Unicode NFC + chữ thường nhưng giữ nguyên dấu</strong> cho cả khoá cache lẫn truy vấn trường chính xác; chỉ tạo bản bỏ dấu (<code>&quot;máy hiện&quot; → &quot;may hien&quot;</code>) để khớp vào trường <code>folded_text</code>. (Nếu cố tình bỏ dấu ngay trong khoá cache thì <code>&quot;bán&quot;</code> và <code>&quot;bàn&quot;</code> bị gộp làm một — chỉ làm vậy khi bạn chủ động đánh đổi mất xếp hạng ưu tiên đúng dấu để tăng nhẹ tỉ lệ trúng cache.)</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Tra Cache tiền tố ở CDN / Redis</div><div class="lz-nsub">Các tiền tố ngắn nóng nhất (2–4 ký tự như <code>&quot;ma&quot;</code>, <code>&quot;po&quot;</code>, <code>&quot;re&quot;</code>) trúng cache dưới 5 ms; với phân phối truy vấn lệch điển hình, tầng này thường được mô hình hoá để chắn ~60–85% lượt gõ trước khi tới máy chủ gốc.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Truy xuất Trie Top-K hoặc Edge N-gram</div><div class="lz-nsub">Tiền tố thuần trả về trong <code>O(L)</code> từ Trie Top-K; truy vấn nhiều từ/mã thiết bị phải giao (<code>AND</code>) các danh sách posting Edge N-gram <strong>đầy đủ</strong> trước (tuyệt đối không cắt trần từng gram trước khi giao!) rồi mới cắt Top-K sau khi giao và cộng thưởng <code>1,25×</code> cho khớp đầu chuỗi.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Dự phòng sửa lỗi chính tả khi 0 kết quả</div><div class="lz-nsub">Chỉ khi khớp thẳng trả 0 kết quả mới chạy sửa lỗi 1 ký tự giới hạn (<code>&quot;postgreql&quot; → &quot;postgresql&quot;</code>) trên từ điển phổ biến để các phím gõ bình thường luôn giữ độ trễ siêu thấp.</div></div></div>
</div>

<h4>Dấu tiếng Việt: mẫu hai trường song song (Two-Field Boost)</h4>
<p>Người dùng Việt hay gõ <em>không dấu</em> trên điện thoại (<code>&quot;may hien song&quot;</code>) hoặc <em>có dấu</em> trên máy tính (<code>&quot;máy hiện sóng&quot;</code>). Nếu bạn chỉ lưu duy nhất bản đã bỏ dấu — hoặc bỏ dấu ngay ở bước tạo khoá cache — lúc người ta cố tình gõ có dấu <code>&quot;bán&quot;</code> nó sẽ bị gộp chung với <code>&quot;bàn&quot;</code> và <code>&quot;bạn&quot;</code>. Cách làm chuẩn ở production là <strong>lưu hai trường song song</strong> đi kèm <strong>khoá cache giữ nguyên dấu (NFC + chữ thường)</strong>: (1) trường <code>exact_text</code> giữ nguyên dấu với trọng số cao hơn (vd <code>2,0×</code>), và (2) trường <code>folded_text</code> đã tách dấu qua chuẩn Unicode NFD + đổi <code>đ → d</code> với trọng số nền (<code>1,0×</code>). Nhờ vậy gõ không dấu luôn tìm ra bài tiếng Việt qua <code>folded_text</code>, còn gõ đúng dấu giữ khoá cache riêng và tự động ưu tiên kết quả đúng thanh điệu lên đầu! (Phần phân tích sâu bộ tách từ và analyzer tiếng Việt sẽ học chi tiết ở khoá <a href="/courses/search-elasticsearch">Search: Elasticsearch, OpenSearch &amp; PostgreSQL Full-Text</a>.)</p>

<h4>Đo thật trên 25.000 cụm từ Việt-Anh: Quét tuyến tính vs Trie Top-K vs Edge N-gram</h4>
<p>Demo 3 (<code>chay/sysd-10-1-tim-kiem/03-typeahead-trie-vs-edge-ngram.mjs</code>) dựng đồng thời Trie Top-5 và chỉ mục ngược Edge N-gram trên 25.000 cụm từ kỹ thuật Việt-Anh, đo độ trễ p50/p95/p99 thực tế và đặt cạnh nhau kết quả cho tiền tố đầu chuỗi, từ ở giữa và lỗi chính tả:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-10-1-tim-kiem/03-typeahead-trie-vs-edge-ngram.mjs (trích: bỏ dấu tiếng Việt &amp; dựng Trie Top-K)</span>
function foldVietnamese(s) {
  return s.normalize(&apos;NFD&apos;).replace(/[&#92;u0300-&#92;u036f]/g, &apos;&apos;)
    .replace(/đ/g, &apos;d&apos;).replace(/Đ/g, &apos;D&apos;).toLowerCase()
    .replace(/[^a-z0-9&#92;s]/g, &apos; &apos;).replace(/&#92;s+/g, &apos; &apos;).trim();
}
<span class="tok-comment">// Sắp xếp giảm dần theo điểm phổ biến trước -&gt; mỗi nút Trie chỉ cần đẩy tối đa K mục!</span>
for (const item of sorted) {
  let cur = root;
  for (let i = 0; i &lt; Math.min(item.folded.length, 24); i++) {
    let next = cur.children.get(item.folded[i]);
    if (!next) { next = new TrieNode(); cur.children.set(item.folded[i], next); }
    cur = next;
    if (cur.top.length &lt; k) cur.top.push(item);
  }
}</code></pre>

<p>Output chạy thật đo trên máy soạn (macOS arm64, Node v26.8.1 — kết quả một lần chạy; số micro-giây chính xác sẽ khác trên máy bạn):</p>

<div class="out">=== PHAN A: CHI PHI XAY CHI MUC TREN TAP DU LIEU VIET-ANH ===
Tap du lieu: 25,000 cum tu | Top-K = 5 | Do tren: Node v26.8.1
1. Trie Top-5:        thoi gian xay = 25.8 ms | so nut = 20,775
2. Edge N-gram (2..10): thoi gian xay = 166.0 ms | so khoa gram = 25,346 | tong muc posting = 503,381

=== PHAN B: DO TRE TRUY VAN (5,000 luot cho Trie/Edge, 400 luot cho Linear) ===
Phuong an                |     p50 (us) |     p95 (us) |     p99 (us) | Nhanh hon Linear (p99)
-------------------------+--------------+--------------+--------------+-----------------------
Linear Prefix Scan       |        204.4 |        727.1 |        791.7 | 1.0x
Trie Top-5 (in-memory)  |          0.3 |          0.5 |          1.1 | 731x
Edge N-gram Inverted     |          1.6 |         32.6 |         35.5 | 22x

=== PHAN C: CHAT LUONG GOI Y — TIEN TO vs TU O GIUA vs GIAO NHIEU TU vs LOI CHINH TA ===
Truy van &quot;may h&quot;:
  Trie Top-5 (3 kq): Máy hiện sóng số Tektronix 200MHz | Máy hiện sóng cầm tay Rigol | Máy hàn nhiệt điều chỉnh điện tử
  Edge N-gram (3 kq): Máy hiện sóng số Tektronix 200MHz | Máy hiện sóng cầm tay Rigol | Máy hàn nhiệt điều chỉnh điện tử
Truy van &quot;hien so&quot;:
  Trie Top-5 (0 kq): (khong khop — khong phai tien to dau chuoi!)
  Edge N-gram (3 kq): Máy hiện sóng số Tektronix 200MHz | Máy hiện sóng cầm tay Rigol | Cảm biến hiện sóng phòng A302 #16268
Truy van &quot;dht22&quot;:
  Trie Top-5 (0 kq): (khong khop — khong phai tien to dau chuoi!)
  Edge N-gram (3 kq): Mạch cảm biến nhiệt độ DHT22 | Hệ thống nhiệt độ DHT22 bản sản xuất #15606 | Hướng dẫn nhiệt độ DHT22 bản sản xuất #20047
Truy van &quot;dht22 swp391&quot;:
  Trie Top-5 (0 kq): (khong khop — khong phai tien to dau chuoi!)
  Edge N-gram (3 kq): Hệ thống nhiệt độ DHT22 IOT201 #15535 | Hệ thống nhiệt độ DHT22 IOT201 #21364 | Bộ kit nhiệt độ DHT22 IOT201 #7209
Truy van &quot;khoa hoc redis&quot;:
  Trie Top-5 (3 kq): Khoá học Redis LAB #24070 | Khoá học Redis chống lỗi #13331 | Khoá học Redis IOT201 #2592
  Edge N-gram (3 kq): Khoá học Redis LAB #24070 | Khoá học Redis chống lỗi #13331 | Khoá học Redis IOT201 #2592
Loi go &quot;postgreql full&quot;: khop thang = 0 kq -&gt; Du phong Fuzzy sua thanh &quot;postgresql full&quot; (1 kq): PostgreSQL full-text search tsvector

=== PHAN D: CHOT CHAN BAO MAT INPUT TYPEAHEAD ===
Input &quot;a&quot; -&gt; CHAN (TOO_SHORT_MIN_2)
Input &quot;*may*hien*&quot; -&gt; CHAN (WILDCARD_REJECTED)
Input &lt;chuoi 120 ky tu&gt; -&gt; OK (cat con 64 ky tu, truncated=true)</div>

<p>Đánh đổi thật (trên chỉ mục chưa bị cắt cụt) hiện ra rõ mồn một ngay trên màn hình terminal: trên 25.000 cụm từ, <strong>Trie Top-5</strong> nhanh kinh khủng (<code>1,1 µs</code> ở p99 — nhanh gấp <strong><code>731×</code></strong> quét tuyến tính!) và chỉ tốn <code>20.775</code> nút (dựng hết <code>25,8 ms</code>), nhưng lại trả <strong><code>0</code> kết quả</strong> ngay khi sinh viên gõ <code>&quot;hien so&quot;</code>, <code>&quot;dht22&quot;</code> hay <code>&quot;dht22 swp391&quot;</code> vì những từ đó nằm ở <em>giữa/cuối</em> tên thiết bị! Trong khi đó, <strong>Edge N-gram</strong> giữ đầy đủ danh sách posting (<strong><code>503.381</code> mục posting</strong> trên <code>25.346</code> khoá gram, dựng hết <code>166,0 ms</code> — gấp ~6,4 lần Trie) và đo được <code>1,6 µs</code> ở p50 / <code>35,5 µs</code> ở p99 khi phải giao truy vấn nhiều từ (vẫn nhanh gấp <strong><code>22×</code></strong> quét tuyến tính và dư tới ~1.400 lần so với ngân sách 50 ms!), nhưng bắt gọn cả <code>&quot;hien so&quot;</code>, <code>&quot;dht22&quot;</code>, <code>&quot;dht22 swp391&quot;</code>, <code>&quot;khoa hoc redis&quot;</code> lẫn tự sửa lỗi gõ <code>&quot;postgreql full&quot;</code> qua dự phòng 1-edit. <strong>Lỗi thuật toán chết người cần tránh:</strong> tuyệt đối <em>không</em> cắt trần danh sách posting của từng gram (vd chỉ giữ top 40 mục cho mỗi gram) <em>trước khi</em> giao (<code>AND</code>) nhiều từ — làm vậy sẽ âm thầm vứt mất các kết quả hợp lệ nằm sau hạng #40 ở một trong hai danh sách (khiến <code>&quot;dht22 swp391&quot;</code> hay <code>&quot;khoa hoc redis&quot;</code> rơi thẳng về <code>0</code> kết quả!). Phải giữ đủ danh sách posting lúc giao <code>AND</code> và chỉ cắt Top-K <em>sau khi</em> giao (có thể ngắt sớm an toàn khi điểm tối đa phần còn lại không thể vượt qua mục hạng K). Đó là lý do nhiều thanh tìm kiếm thực tế chạy <strong>cả hai song song</strong>: Trie Top-K để gợi ý cụm từ tìm kiếm cũ, và Edge N-gram để gợi ý thẳng tên sản phẩm/thiết bị/khoá học.</p>

<h3>5. Thiết kế API &amp; Schema tổng thể cho Tìm kiếm + Gợi ý gõ trên EduHive</h3>

<p>Tách riêng <strong>hai endpoint độc lập</strong> cho gợi ý gõ và tìm kiếm đầy đủ với ngân sách độ trễ, header cache và rate limit riêng giúp một truy vấn lọc nặng không bao giờ làm khựng từng phím gõ:</p>

<pre><code class="language-text">GET /api/v1/typeahead?q=may+h&amp;scope=equipment&amp;limit=5
  Ngân sách: p99 &lt; 50 ms | Cache-Control: public, max-age=60 (cho danh mục công khai)
  Kiểm tra đầu vào: 2 &lt;= len(q) &lt;= 64, chặn ký tự đại diện (*, ?)
  Response 200:
  {
    "query": "may h",
    "suggestions": [
      { "id": 1, "label": "Máy hiện sóng số Tektronix 200MHz", "type": "equipment", "room": "A302" }
    ]
  }

GET /api/v1/search?q=may+hien+song&amp;category=oscilloscope&amp;cursor=eyJzY29yZSI6OS4yLCJpZCI6NDJ9&amp;limit=20
  Ngân sách: p99 &lt; 200 ms | Phân trang cursor / search_after (TUYỆT ĐỐI KHÔNG OFFSET 10000!)
  Response 200:
  {
    "items": [ ... ],
    "facets": { "category": [{ "key": "oscilloscope", "count": 14 }], "available": { "true": 9 } },
    "nextCursor": "...",
    "degraded": false
  }

POST /api/v1/search/clicks   (ghi nhận bất đồng bộ để cộng điểm phổ biến)
  Body: { "query": "may hien song", "clickedId": 1, "position": 1 }</code></pre>

<p>Hãy chú ý trường <code>degraded: false</code> (báo trạng thái suy giảm có chủ đích) và con trỏ phân trang <code>cursor</code> (gọi là <code>search_after</code> trong Elasticsearch/OpenSearch). Phân trang sâu kiểu <code>OFFSET 10000 LIMIT 20</code> ép cụm tìm kiếm phân mảnh phải kéo <code>10.020</code> bản ghi đầu từ <em>mọi</em> shard về nút điều phối để trộn sắp xếp trên RAM rồi vứt sạch 10.000 dòng đầu! Luôn đặt trần số trang sâu (vd tối đa 100 trang) và dùng phân trang theo con trỏ <code>cursor</code>/<code>search_after</code>.</p>

<h3>6. Góc nhìn kẻ xấu &amp; &quot;Nếu… thì sao?&quot;</h3>

<ol>
  <li><strong>Phơi cổng cụm tìm kiếm ra Internet (Cổng 9200 — Sự cố thật: đợt tấn công bot &quot;Meow&quot; tháng 7/2020):</strong> Để ngỏ cổng HTTP của cụm tìm kiếm mà không bật xác thực/TLS không hề là nguy cơ lý thuyết. Tháng <strong>7/2020</strong>, nhà nghiên cứu bảo mật Bob Diachenko (được BleepingComputer, ESET WeLiveSecurity và TechTarget đưa tin rộng rãi) phát hiện chiến dịch bot tự động mang tên <strong>&quot;Meow&quot;</strong>: bot quét khắp Internet tìm các cụm <strong>Elasticsearch</strong> (cổng <code>9200</code>) và <strong>MongoDB</strong> để ngỏ không mật khẩu (sau đó lan sang cả Redis, Cassandra) rồi xoá sạch và ghi đè toàn bộ chỉ mục bằng chuỗi ngẫu nhiên kết thúc bằng <code>-meow</code> — không hề đòi tiền chuộc, phá huỷ <strong>hơn 4.000 CSDL phơi ngoài mạng</strong> chỉ trong khoảng một tuần kể từ lúc phát hiện. Vì chỉ mục tìm kiếm còn thường chứa bản sao giải chuẩn hoá của hồ sơ người dùng, đơn hàng hoặc nhật ký nội bộ, mở cổng 9200 vừa gây rò rỉ dữ liệu vừa có nguy cơ bị xoá trắng. <strong>Cách phòng:</strong> chỉ lắng nghe trên VPC nội bộ/cầu Docker riêng (tuyệt đối không mở cổng <code>9200</code> qua nginx hay tường lửa cloud), bật xác thực + TLS ngay cả trong mạng riêng, chỉ lập chỉ mục <em>đúng</em> những trường cần tìm (không bao giờ đẩy hash mật khẩu, token hay bí mật thanh toán sang chỉ mục!), và bảo đảm chỉ mục luôn dựng lại sạch được từ CSDL OLTP nguồn.</li>
  <li><strong>Truy vấn sát thủ (Query-of-Death — Wildcard đầu chuỗi / Regex / Phân trang sâu DoS):</strong> Kẻ xấu gửi <code>q=*a*b*c*d*</code> hoặc <code>page=50000</code> từ 50 luồng song song. Ký tự đại diện ở đầu chuỗi buộc cỗ máy quét toàn bộ từ điển thuật ngữ trên mọi shard, đẩy CPU lên 100% làm tê liệt người dùng thật. <strong>Cách phòng:</strong> lọc bỏ hoặc từ chối cú pháp regex/wildcard từ người dùng (đúng như Demo 3 Phần D), giới hạn độ dài chuỗi tìm (<code>&lt;= 64–100</code> ký tự), đặt timeout cứng cho từng truy vấn (vd <code>500 ms</code>), và cấm phân trang <code>OFFSET</code> sâu.</li>
  <li><strong>Đầu độc gợi ý gõ (Typeahead Poisoning) &amp; Lộ dữ liệu đa tổ chức (Multi-Tenant ACL Leak):</strong> (a) Bot liên tục bắn các từ khoá rác hoặc nhạy cảm nhằm đẩy chúng leo lên Top-K Trie hiển thị cho mọi người dùng. (b) Ở hệ thống nhiều trường như EduHive (50 trường đại học) hoặc CT Work (không gian làm việc riêng), nếu đổ mọi tài liệu vào chung một chỉ mục mà quên lọc theo <code>tenant_id</code>, tên phòng/dự án riêng của trường A sẽ bật thẳng ra trong ô gợi ý gõ của sinh viên trường B! <strong>Cách phòng:</strong> chỉ tính độ phổ biến từ khoá toàn cục theo <strong>số người dùng đã đăng nhập duy nhất</strong> (không đếm thô theo IP) + ngưỡng tần suất tối thiểu + danh sách từ cấm; và <strong>luôn ép bộ lọc <code>tenant_id</code> và quyền xem (<code>visibility</code>) ngay bên trong câu truy vấn tìm kiếm</strong> (tuyệt đối không lấy top 20 toàn hệ rồi mới lọc ở Express, vừa làm lộ tổng số lượng vừa trả ra trang rỗng).</li>
  <li><strong>&quot;Nếu cả cụm Search sập hẳn hoặc độ trễ outbox vọt lên 10 phút thì sao?&quot; (Suy giảm có chủ đích — Graceful Degradation):</strong> Vì thao tác ghi OLTP chỉ chạm PostgreSQL + <code>search_outbox</code>, việc tạo khoá học, đặt phòng lab hay thanh toán vẫn sống 100% ngay cả khi Search chết hẳn! Ở đường đọc, bọc lời gọi Search bằng timeout ngắn (<code>300–500 ms</code>) + cầu dao (circuit breaker): khi cầu dao ngắt, typeahead trả về các tiền tố phổ biến đang nằm sẵn trong Redis/CDN, còn full search hoặc rơi dự phòng về một câu PostgreSQL FTS có rate limit + statement timeout <code>500 ms</code>, hoặc trả cờ <code>degraded: true</code> kèm thông báo rõ ràng — không bao giờ làm nổ lỗi 500 lan sang trang chủ.</li>
</ol>

<h3>7. Ở công ty làm thế nào?</h3>

<p>Các đội kỹ thuật thực chiến hiếm khi nhảy thẳng lên Kafka + Debezium + cụm OpenSearch 9 node từ tuần đầu. Họ tiến hoá tìm kiếm theo ba giai đoạn rõ ràng gắn với số tài liệu, QPS và nhân sự vận hành:</p>

<table>
  <thead>
    <tr>
      <th>Giai đoạn</th>
      <th>Kiến trúc chuẩn</th>
      <th>Chỉ số bắt buộc phải gắn cảnh báo</th>
      <th>Dấu hiệu cần bước sang giai đoạn tiếp</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Giai đoạn 1 · Khởi đầu / Quy mô trường</strong> (<code>cuongthai.com</code>, EduHive: &lt; 100k tài liệu, &lt; 20 QPS đỉnh)</td>
      <td>PostgreSQL <code>tsvector</code> + cột đã bỏ dấu sẵn (hoặc hàm bọc <code>unaccent</code> <code>IMMUTABLE</code>) + chỉ mục GIN <code>pg_trgm</code> (chỉ dùng <code>%q%</code> từ 3 ký tự trở lên; 2 ký tự dùng <code>LIKE &apos;ab%&apos;</code> hoặc cache Redis) + tuỳ chọn Trie Top-K dựng lại theo lịch.</td>
      <td>Độ trễ p99 tìm kiếm (&lt; 100 ms), tỉ lệ CPU PostgreSQL dành cho truy vấn tìm kiếm, tỉ lệ tìm không ra kết quả (<code>zero_result_rate</code>).</td>
      <td>Tìm kiếm ngốn &gt; 25–30% CPU của CSDL chính, hoặc sản phẩm cần bộ lọc facet phức tạp, từ đồng nghĩa, BM25 đa trường mà PG khó tinh chỉnh.</td>
    </tr>
    <tr>
      <td><strong>Giai đoạn 2 · Tăng trưởng</strong> (100k–5M tài liệu, 20–300 QPS đỉnh)</td>
      <td>Cỗ máy Search tách riêng đồng bộ qua <strong>Transactional Outbox + Bulk Relay</strong> (đọc lỗi từng mục <code>items[]</code> + DLQ + đối soát): OpenSearch/Elasticsearch dùng <code>external_gte</code> (tăng <code>index.gc_deletes</code> hoặc xoá mềm) + Alias Swap; Meilisearch (<code>swap-indexes</code>) và Typesense không có <code>external_gte</code> nên tự chặn thứ tự bằng consumer tuần tự theo <code>item_id</code> hoặc đọc lại bản mới nhất từ DB. Kèm cache tiền tố Edge/Redis.</td>
      <td>Độ trễ hàng đợi outbox (<code>outbox_lag_seconds</code>, báo động &gt; 30s), tỉ lệ lỗi/retry Bulk, <code>typeahead_p99_ms</code> (&lt; 50 ms), đối soát lệch tổng số tài liệu (index drift).</td>
      <td>Ghi thêm bảng outbox ảnh hưởng bảng OLTP quá nóng, nhiều đội cần cùng một luồng thay đổi CSDL, hoặc một chỉ mục vượt trần kích thước shard (~30–50 GB/shard).</td>
    </tr>
    <tr>
      <td><strong>Giai đoạn 3 · Quy mô lớn</strong> (10M+ tài liệu, 500+ QPS đỉnh)</td>
      <td><strong>CDC đọc WAL</strong> (PostgreSQL → Debezium → Kafka) nuôi cụm Search phân mảnh + cụm Typeahead Trie không trạng thái nạp lại theo ảnh chụp định kỳ (tổng hợp độ phổ biến theo giờ/ngày) + cache biên CDN.</td>
      <td>Độ trễ replication slot CDC (và dung lượng đĩa WAL phình lên!), mức dùng JVM heap / thời gian dừng GC của shard, tỉ lệ bấm kết quả (CTR), <code>zero_result_rate</code> theo ngôn ngữ.</td>
      <td>Bổ sung tìm kiếm lai ngữ nghĩa/vector và xếp hạng lại offline (học ngay ở <a href="/courses/system-design/learn?lessonSlug=sysd-10-2-goi-y">Bài 10.2</a>!).</td>
    </tr>
  </tbody>
</table>

<p><strong>Checklist design doc, ADR, đo tải và kế hoạch rollback khi đi làm:</strong> Trước khi đề xuất dựng cụm Search trong buổi review thiết kế, hãy viết một bản <strong>ADR (Architecture Decision Record — bản ghi quyết định kiến trúc)</strong> trả lời thẳng ba câu: <em>&quot;Vì sao PostgreSQL FTS + <code>pg_trgm</code> không còn đủ, nghiệp vụ chấp nhận độ trễ đồng bộ bao nhiêu giây (vd 2 giây) giữa lúc sửa và lúc tìm thấy, và ngân sách hạ tầng hằng tháng là bao nhiêu?&quot;</em> Khi đo tải bằng <strong>k6</strong>, phải đo riêng hai endpoint typeahead và full search, đồng thời phát lại phân phối tiền tố thật của người dùng — tuyệt đối không bắn chuỗi ngẫu nhiên đều vì nó phá sạch tỉ lệ trúng cache tiền tố làm kết quả đo sai lệch (xem thêm khoá <a href="/courses/performance-load-testing">Performance &amp; Load Testing</a>). Cuối cùng, mọi đợt đổi analyzer/schema đều phải quay lui được mà không mất dữ liệu: nếu bạn giữ <code>catalog_v1</code> ấm trong 24 giờ sau khi tráo alias <code>catalog_active → catalog_v2</code>, worker relay <strong>bắt buộc phải tiếp tục ghi kép mọi lệnh sửa/xoá vào CẢ <code>v2</code> lẫn <code>v1</code> suốt cửa sổ rollback đó</strong> (hoặc bạn phải phát lại toàn bộ phần đuôi outbox/CDC kể từ lúc tráo vào <code>v1</code> trước khi lật alias ngược về) — nếu không, lật về một bản <code>v1</code> đã ngừng đồng bộ sẽ đánh mất mọi lệnh sửa giá và hồi sinh hàng loạt xác sống đã xoá sau thời điểm tráo!</p>

<h3>8. Phỏng vấn viên sẽ hỏi</h3>

<ol>
  <li><strong>[Intern / Fresher] &quot;Sao không chạy thẳng <code>SELECT * FROM products WHERE name ILIKE &apos;%abc%&apos;</code> trên PostgreSQL mỗi lần người dùng gõ vào ô tìm kiếm?&quot;</strong>
    <ul>
      <li><em>Trả lời mẫu:</em> Thứ nhất, dấu <code>%</code> đứng đầu không dùng được chỉ mục B-tree thông thường, buộc CSDL quét toàn bảng mỗi lần truy vấn (trừ khi bạn thêm chỉ mục GIN <code>tsvector</code> hoặc <code>pg_trgm</code>). Thứ hai, ô gợi ý gõ bắn nhiều request cho mỗi lần tìm — nhân QPS lên hơn 10× nếu không debounce — rất dễ làm tràn pool kết nối CSDL chính và kéo chậm cả luồng thanh toán/đặt chỗ. Thứ ba, <code>ILIKE</code> không xếp hạng độ liên quan, không chịu lỗi chính tả và không tự bỏ dấu tiếng Việt.</li>
      <li><em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Vậy có phải app nhỏ nào cũng nên cài Elasticsearch ngay từ đầu không?&quot; → Không! Với &lt; 100k dòng và QPS thấp (như startup hay web chạy trên một VPS 6 GB RAM), PostgreSQL <code>tsvector</code> + <code>unaccent</code> + <code>pg_trgm</code> GIN kèm cache tiền tố Redis giúp tránh hẳn lỗi lệch đồng bộ giữa hai hệ, tiết kiệm RAM (tránh OOM) và không tốn công vận hành cụm riêng.</li>
      <li><em>Lỗi hay gặp:</em> Khẳng định &quot;CSDL SQL không làm được full-text search&quot; — PostgreSQL có sẵn GIN full-text và trigram đủ gánh trọn Giai đoạn 1.</li>
    </ul>
  </li>
  <li><strong>[Junior · 0–1 năm] &quot;Đội anh sửa giá sản phẩm trong PostgreSQL rồi gọi ngay API cập nhật Search Engine trong cùng route Express. Giờ 2% kết quả tìm kiếm hiện giá cũ hoặc món đã xoá. Nguyên nhân là gì và sửa thế nào?&quot;</strong>
    <ul>
      <li><em>Trả lời mẫu:</em> Đó là lỗi kinh điển <strong>lệch chỉ mục do ghi kép (Dual-Write drift)</strong>: PostgreSQL và cỗ máy tìm kiếm không có chung một giao dịch ACID. Hễ Search timeout, khởi động lại, hay tiến trình Node sập giữa hai bước thì PostgreSQL đã commit trong khi Search bỏ sót (hoặc bỏ sót lệnh <code>DELETE</code> tạo ra sản phẩm &quot;xác sống&quot;). Tệ hơn, hai lệnh sửa song song có thể tới Search ngược thứ tự làm giá cũ ghi đè giá mới. Cách sửa: dùng <strong>Transactional Outbox</strong> (ghi sản phẩm + dòng outbox trong cùng 1 transaction DB), để worker nền gửi theo lô Bulk API có retry, và gắn số <code>version</code> tăng dần cho từng mục (gồm cả bia mộ xoá tombstone) để Search tự loại bỏ gói tin cũ đến trễ.</li>
      <li><em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Sao không gọi HTTP sang Search ngay bên trong transaction PostgreSQL, nếu Search lỗi thì rollback?&quot; → Tuyệt đối không giữ transaction CSDL mở chờ lời gọi mạng ra ngoài! Search chậm sẽ giữ khoá dòng và bóp nghẹt pool kết nối PostgreSQL, chưa kể nếu PostgreSQL commit thất bại <em>sau khi</em> Search đã ghi xong thì vẫn lệch theo chiều ngược lại.</li>
      <li><em>Lỗi hay gặp:</em> Đề xuất &quot;thêm <code>try/catch</code> retry 3 lần ngay trong HTTP request&quot; — cách này vẫn mất sự kiện khi pod sập và làm người dùng chờ lâu mỗi lần Search chập chờn.</li>
    </ul>
  </li>
  <li><strong>[Mid · 1–3 năm] &quot;Thiết kế dịch vụ Typeahead (gợi ý gõ) dưới 50 ms cho 2 triệu DAU. So sánh Trie dựng sẵn Top-K với chỉ mục ngược Edge N-gram — bạn chọn cái nào và chống bão phím gõ ra sao?&quot;</strong>
    <ul>
      <li><em>Trả lời mẫu:</em> Trước hết giảm hơn 10× lưu lượng ở rìa: debounce 250 ms phía client + tối thiểu 2 ký tự + <code>AbortController</code> + cache tiền tố ở CDN/Redis (giả định mô hình khoảng 60–85% lượt gõ ở các tiền tố ngắn nóng như <code>&quot;ma&quot;</code>, <code>&quot;po&quot;</code> — phải đo trên dữ liệu thật). Về cấu trúc dữ liệu, chọn theo kiểu khớp: <strong>Trie Top-K trên RAM</strong> tra cứu <code>O(L)</code> chỉ tốn vài micro-giây và chứa ~500k cụm từ trong ~1,5 GB RAM, rất hợp gợi ý câu truy vấn bắt đầu từ đầu chuỗi (kiểu Google), nhưng không khớp được từ nằm giữa (<code>&quot;dht22&quot;</code> trong <code>&quot;Mạch cảm biến DHT22&quot;</code>). <strong>Edge N-gram</strong> (tiền tố 2..10 ký tự của từng từ, chỉ bật trên trường ngắn như tiêu đề/mã SKU) khớp tốt từ giữa chuỗi và dễ kẹp sửa lỗi 1 ký tự, đổi lại chỉ mục nặng gấp ~2 lần. Thực tế hay kết hợp Trie cho câu truy vấn phổ biến và Edge N-gram cho tên sản phẩm/thiết bị, nạp mới bất đồng bộ từ nhật ký tìm kiếm/click.</li>
      <li><em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Sao không cập nhật thẳng Trie trên RAM mỗi khi có người bấm một kết quả?&quot; → Sửa trực tiếp cây Trie dùng chung dưới hàng nghìn lượt ghi/giây gây tranh chấp khoá và khiến bot spam đầu độc gợi ý ngay lập tức. Thay vào đó, ghi log click bất đồng bộ, tổng hợp điểm phổ biến định kỳ theo giờ/ngày có lọc người dùng duy nhất, dựng ảnh chụp Trie bất biến mới rồi tráo con trỏ nguyên tử.</li>
      <li><em>Lỗi hay gặp:</em> Bật Edge N-gram lên mọi cột văn bản dài (làm nổ dung lượng chỉ mục và CPU đánh chỉ mục) hoặc quên bỏ dấu tiếng Việt và <code>AbortController</code>.</li>
    </ul>
  </li>
  <li><strong>[Senior · 3+ năm] &quot;Cần đổi bộ phân tích (analyzer — thêm bỏ dấu tiếng Việt và từ đồng nghĩa) trên một chỉ mục 10 triệu tài liệu đang phục vụ 500 QPS với 0 downtime và 0 mất dữ liệu ghi mới. Trình bày quy trình di trú và phương án rollback.&quot;</strong>
    <ul>
      <li><em>Trả lời mẫu:</em> Không thể sửa analyzer tại chỗ trên các segment chỉ mục ngược đã dựng. Dùng <strong>Reindex xanh-lam kết hợp tráo Alias nguyên tử (Blue-Green Alias Swap)</strong>: (1) Ứng dụng luôn gọi qua alias (<code>catalog_active → catalog_v1</code>), không bao giờ gọi cứng tên chỉ mục vật lý. (2) Tạo <code>catalog_v2</code> với mapping/analyzer mới (tạm tắt replica và giãn refresh interval lúc nạp số lượng lớn cho nhanh). (3) Cho worker relay bắt đầu <strong>ghi kép vào cả <code>v1</code> lẫn <code>v2</code></strong> <em>từ trước khi</em> chạy backfill có giới hạn tốc độ từ bản sao đọc (read replica) PostgreSQL — HOẶC nếu phát lại từ bảng outbox sau backfill, phải phát lại từ <strong>mốc lùi một khoảng an toàn dài hơn giao dịch dài nhất</strong> (vì <code>IDENTITY</code> của PostgreSQL cấp <code>event_id</code> lúc <code>INSERT</code> chứ không theo thứ tự <code>COMMIT</code>, nên giao dịch mang <code>id &lt;= mốc</code> có thể commit sau khi backfill đã đọc!). (4) Cả luồng backfill lẫn sự kiện trực tiếp đều phải ghi kèm external <code>version</code>; Version Guard + bia mộ xoá (tăng <code>index.gc_deletes</code> dài hơn toàn bộ thời gian backfill trên <code>v2</code>, hoặc dùng xoá mềm!) làm phần chồng lấn hoàn toàn luỹ đẳng để dữ liệu backfill cũ không ghi đè ghi mới hay hồi sinh mục đã xoá. (5) Bật lại replica, đối soát (tổng số tài liệu + lấy mẫu so ID/version) và chạy thử bóng (shadow query) trên <code>v2</code>, rồi tráo nguyên tử <code>catalog_active: v1 → v2</code> qua <code>_aliases</code>. (6) Tiếp tục ghi kép vào <strong>cả <code>v2</code> lẫn <code>v1</code></strong> suốt cửa sổ rollback (vd 24 giờ) — hoặc phát lại phần đuôi outbox vào <code>v1</code> trước khi lật ngược — để rollback không làm mất lệnh sửa/xoá phát sinh sau khi tráo.</li>
      <li><em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Nếu một mục bị xoá giữa lúc backfill kéo dài 40 phút, hoặc bởi một giao dịch mở từ trước lúc backfill nhưng commit ngay sau khi backfill kịp đọc qua dòng đó thì sao?&quot; → Việc ghi kép <code>v1 + v2</code> từ trước lúc backfill (hoặc phát lại từ mốc lùi một khoảng an toàn dài hơn giao dịch dài nhất) đưa được sự kiện <code>DELETE</code> vào <code>v2</code>, <em>với điều kiện</em> bịt kín kẽ hở hết hạn bia mộ: ở nhánh ghi kép, lệnh <code>DELETE</code> có thể vào <code>v2</code> trước rồi luồng backfill mới đẩy lên bản cũ đã đọc từ trước — nếu khoảng cách này dài hơn <code>index.gc_deletes</code> (mặc định 60 giây), bia mộ xoá đã bị dọn nên bản ghi vẫn bị hồi sinh thành xác sống dù có version guard! Để tránh xác sống, <strong>luồng backfill cũng bắt buộc ghi kèm external <code>version</code></strong>, đồng thời trên <code>v2</code> phải <strong>dùng xoá mềm</strong> (<code>is_deleted: true</code> kèm tăng version, lọc bỏ lúc đọc rồi dọn vật lý sau) hoặc <strong>tăng <code>index.gc_deletes</code> dài hơn toàn bộ thời gian backfill (&gt; 40 phút)</strong>, và vẫn phải <strong>đối soát trước khi tráo alias</strong>.</li>
      <li><em>Lỗi hay gặp:</em> Chốt ngây thơ <code>MAX(event_id)</code> trên PostgreSQL rồi chỉ phát lại đúng <code>&gt; mốc</code> (làm sót giao dịch đang mở có <code>id</code> nhỏ hơn commit sau!), quên tiếp tục đồng bộ <code>v1</code> trong cửa sổ rollback, hoặc chạy backfill hết công suất thẳng vào PostgreSQL chính không giới hạn tốc độ.</li>
    </ul>
  </li>
</ol>

<h3>9. Chạy thử từng bước trên máy bạn</h3>

<p>Yêu cầu: <strong>Node.js 22.13+</strong> (<code>node:sqlite</code> chạy thẳng không cần cờ từ Node 22.13 / 23.4; nếu máy bạn dùng Node 22.5–22.12 hãy thêm <code>--experimental-sqlite</code>; máy soạn chạy Node v26.8.1). Cả 3 chương trình chỉ dùng module tích hợp sẵn của Node.js — không cài gói ngoài, không cần Docker, không mở cổng mạng. Đứng ở thư mục gốc dự án và chạy:</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Bảng ước lượng: bội số phím gõ QPS, đĩa Inverted vs Edge N-gram, RAM Trie và chi phí tháng</span>
node chay/sysd-10-1-tim-kiem/01-uoc-luong-tim-kiem-va-chi-phi.mjs

<span class="tok-comment"># 2. Đồng bộ chỉ mục trên node:sqlite: Ghi kép bị lệch vs Outbox + Bulk + Version Guard + Alias Swap</span>
node chay/sysd-10-1-tim-kiem/02-dong-bo-chi-muc-outbox-sqlite.mjs

<span class="tok-comment"># 3. Đo thật Typeahead trên 25.000 cụm từ Việt-Anh: Linear Scan vs Trie Top-K vs Edge N-gram + Fuzzy</span>
node chay/sysd-10-1-tim-kiem/03-typeahead-trie-vs-edge-ngram.mjs</code></pre>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li><strong>Mô phỏng sàn 5 triệu DAU với debounce mạnh và cache tiền tố 80%:</strong> Chạy <code>DEBOUNCE_REQ_PER_SEARCH=2.5 PREFIX_CACHE_HIT_PCT=80 LARGE_DAU=5000000 LARGE_DOCS=20000000 LARGE_PHRASES=1000000 node chay/sysd-10-1-tim-kiem/01-uoc-luong-tim-kiem-va-chi-phi.mjs</code>. Kiểm tra xem tải gõ thô vọt tới <strong><code>13.888,9 req/s</code></strong>, nhưng nhờ debounce + cache tiền tố 80% tải về máy chủ gốc giảm tận <strong><code>24,0×</code></strong> xuống còn <code>578,7 req/s</code>; 20 triệu tài liệu phình lên <strong><code>244,14 GB</code></strong> với Edge N-gram (2 bản) trong khi Trie Top-5 cho 1 triệu cụm từ chỉ cần <strong><code>3,11 GB</code></strong> RAM; và cụm Managed HA <code>$720/tháng</code> chỉ tốn <strong><code>$1,20</code></strong> cho mỗi 1 triệu lượt tìm ở mức 600 triệu lượt/tháng.</li>
  <li><strong>Ép tải đồng bộ chỉ mục dưới 15% lỗi tạm thời và 400 thao tác ghi:</strong> Chạy <code>TOTAL_OPS=400 FAIL_PCT=15 BULK_SIZE=25 node chay/sysd-10-1-tim-kiem/02-dong-bo-chi-muc-outbox-sqlite.mjs</code>. Xác nhận ghi kép ngây thơ bị lệch tới <strong><code>35</code> mục</strong> (<code>17</code> thiếu, <code>6</code> sai giá/tên, <code>12</code> xác sống đã xoá), còn Transactional Outbox + Bulk Relay + Version Guard cắt số lượt gọi HTTP <strong><code>22,2×</code></strong> (<code>18</code> lượt bulk gồm <code>2</code> lần tự retry), chặn gói <code>version=1</code> đánh vào <code>v5</code> bằng <code>IGNORED_STALE</code>, chốt <strong><code>TONG LECH=0</code></strong> và tìm ra <strong><code>28</code></strong> kết quả không dấu sau khi tráo alias nguyên tử.</li>
  <li><strong>Tăng gấp đôi kho cụm từ Typeahead lên 50.000 mục với Top-8 gợi ý:</strong> Chạy <code>CORPUS_SIZE=50000 TOP_K=8 QUERY_RUNS=8000 node chay/sysd-10-1-tim-kiem/03-typeahead-trie-vs-edge-ngram.mjs</code>. Quan sát Trie tăng lên <code>26.646</code> nút còn Edge N-gram tạo <code>50.346</code> khoá gram và <strong><code>1.017.232</code> mục posting đầy đủ</strong>; độ trễ p99 của Linear Scan tăng gần gấp đôi trong khi Trie Top-8 giữ dưới 1 micro-giây và Edge N-gram vẫn nhanh hơn ~20× so với Linear Scan (số micro-giây cụ thể tuỳ máy), đồng thời tiếp tục khớp đúng cả từ ở giữa (<code>&quot;hien so&quot;</code>, <code>&quot;dht22&quot;</code>) lẫn truy vấn giao nhiều từ (<code>&quot;dht22 swp391&quot;</code>, <code>&quot;khoa hoc redis&quot;</code>) mà không bị rơi kết quả.</li>
  <li><strong>Câu hỏi tự kiểm thiết kế cho LabFlow (tự viết câu trả lời trước, rồi mới xem gợi ý):</strong> Trên <strong>LabFlow</strong> (50 trường đại học ở Chương 13, ~80.000 thiết bị lab, khoá học và tài liệu an toàn), sinh viên vừa gõ tiếng Việt không dấu (<code>&quot;may hien&quot;</code>) vừa hay gõ mã thiết bị nằm ở cuối tên (<code>&quot;ESP32&quot;</code>, <code>&quot;DHT22&quot;</code>). Ngoài ra, trường A <em>tuyệt đối không</em> được thấy phòng lab nội bộ của trường B trong gợi ý gõ hay kết quả tìm kiếm. Bạn chọn kiến trúc Giai đoạn nào để khởi đầu và khi nào nâng cấp, vì sao Trie thuần từ đầu chuỗi không đủ ở đây, và phải đặt bộ lọc <code>university_id</code> ở chính xác những chỗ nào?</li>
</ol>
<p><strong>Gợi ý cho mục 4.</strong> LabFlow là bản thiết kế của bạn nên bài không đưa đáp án. Kẹt ở đâu thì mở từng nấc một.</p>
<details><summary><strong>Gợi ý nấc 1/3 — hướng nghĩ</strong></summary>
<ul>
  <li>Đi từ con số: bao nhiêu tài liệu, lúc đông nhất bao nhiêu lượt tìm mỗi giây, máy chủ còn bao nhiêu RAM? Chọn cách đơn giản nhất còn đủ dùng, rồi nêu con số khiến bạn phải nâng cấp.</li>
  <li>Thử với chữ người ta gõ: <code>&quot;DHT22&quot;</code> nằm ở cuối tên thiết bị. Cấu trúc chỉ khớp từ ký tự đầu sẽ làm gì với nó?</li>
  <li>Liệt kê mọi chỗ kết quả được lưu hoặc dùng lại. Chỗ nào cũng có thể làm lộ dữ liệu giữa các trường.</li>
</ul>
</details>
<details><summary><strong>Gợi ý nấc 2/3 — bài cần ôn</strong></summary>
<p><a href="/courses/system-design/learn?lessonSlug=sysd-10-1-tim-kiem">mục 2–4 của bài này</a> (bảng chi phí, Trie so với Edge N-gram, đồng bộ bằng Outbox); <a href="/courses/system-design/learn?lessonSlug=sysd-3-2-cache">Bài 3.2</a> (khoá cache cần có gì); <a href="/courses/system-design/learn?lessonSlug=sysd-10-4-lab">Lab 10.4</a> (ví dụ làm trọn vẹn: SkillArena).</p>
</details>
<details><summary><strong>Gợi ý nấc 3/3 — khung trống để điền</strong></summary>
<table>
  <thead><tr><th>Quyết định</th><th>Bạn chọn</th><th>Con số đứng sau</th><th>Khi nào đổi</th></tr></thead>
  <tbody>
    <tr><td>Công cụ tìm kiếm lúc đầu</td><td>…</td><td>… tài liệu, … lượt/giây</td><td>…</td></tr>
    <tr><td>Cấu trúc gợi ý khi gõ</td><td>…</td><td>…</td><td>…</td></tr>
    <tr><td>Chỗ kiểm <code>university_id</code> (liệt kê hết)</td><td>…</td><td>—</td><td>—</td></tr>
  </tbody>
</table>
</details>
<p><strong>Đạt khi:</strong> Cả 3 script thoát mã <code>0</code> ở cả tham số mặc định lẫn ghi đè, Demo 2 in <code>TONG LECH=0</code> và <code>KHANG DINH DONG BO 100%: true</code>, Demo 3 hiện rõ chênh lệch tốc độ lẫn sự khác biệt tiền tố vs từ ở giữa, và bảng LabFlow của bạn có con số cho mỗi lựa chọn, liệt kê đủ mọi chỗ kiểm <code>university_id</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Inverted Index (chỉ mục ngược)</span><span class="v">Cấu trúc dữ liệu tìm kiếm ánh xạ thẳng từng từ đã chuẩn hoá tới danh sách ID tài liệu (và vị trí) chứa nó — giống bảng mục lục từ khoá ở cuối sách giáo khoa.</span></div>
  <div class="kv"><span class="k">Keystroke Amplification (bội số phím gõ)</span><span class="v">Hiện tượng gợi ý gõ bắn request theo từng ký tự làm QPS tăng 10×–15× so với tìm kiếm thường; kiểm soát bằng debounce, độ dài tối thiểu, <code>AbortController</code> và cache tiền tố.</span></div>
  <div class="kv"><span class="k">Dual-Write Drift (lệch chỉ mục do ghi kép)</span><span class="v">Sự sai lệch âm thầm giữa CSDL chính và chỉ mục tìm kiếm (thiếu dòng, sai giá cũ, xác sống đã xoá) khi ghi rời rạc vào hai hệ không chung giao dịch.</span></div>
  <div class="kv"><span class="k">Transactional Outbox &amp; Version Guard (hộp thư đi nguyên tử &amp; chốt phiên bản)</span><span class="v">Ghi dữ liệu gốc và sự kiện tìm kiếm trong cùng một transaction ACID, đẩy theo lô Bulk kèm số phiên bản tăng dần (và bia mộ xoá) để chặn gói cũ ghi đè ngược.</span></div>
  <div class="kv"><span class="k">Zero-Downtime Alias Swap (tráo bí danh không gián đoạn)</span><span class="v">Cho ứng dụng gọi qua bí danh (<code>catalog_active</code>), dựng và đuổi kịp chỉ mục <code>catalog_v2</code> ở nền rồi lật bí danh nguyên tử mà không rớt truy vấn nào.</span></div>
  <div class="kv"><span class="k">Pre-computed Top-K Trie (cây tiền tố dựng sẵn Top-K)</span><span class="v">Cây tiền tố lưu sẵn <code>K</code> gợi ý phổ biến nhất ngay tại từng nút để tra cứu tiền tố trong <code>O(L)</code> micro-giây bất kể kho cụm từ lớn tới đâu.</span></div>
  <div class="kv"><span class="k">Edge N-gram (tiền tố n-gram từng từ)</span><span class="v">Tách tiền tố độ dài 2..10 ký tự cho mọi từ trong tiêu đề để gợi ý gõ khớp cả đầu chuỗi lẫn từ ở giữa hoặc mã thiết bị như <code>&quot;dht22&quot;</code>.</span></div>
  <div class="kv"><span class="k">Diacritic Folding (bỏ dấu tiếng Việt song song)</span><span class="v">Đánh chỉ mục đồng thời trường giữ nguyên dấu (trọng số cao hơn) và trường bỏ dấu (NFD + <code>đ → d</code>) để gõ không dấu vẫn ra mà gõ đúng dấu được ưu tiên đầu.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Ước lượng tìm kiếm từ QPS phím gõ, đừng chỉ đếm lượt bấm Enter:</strong> Demo 1 cho thấy gõ thô không debounce nhân tải đỉnh lên <code>12×</code> (<code>463 → 5.555,6 req/s</code> ở 2M DAU), còn theo giả định debounce 250 ms (<code>3,5</code> req/lượt) + cache tiền tố <code>65%</code> cắt tải về máy chủ gốc <strong><code>9,8×</code></strong> (<code>17,1×</code> nếu chỉ nâng cache lên <code>80%</code>, hoặc <strong><code>24,0×</code></strong> khi debounce còn <code>2,5</code> req/lượt và cache <code>80%</code>).</li>
  <li><strong>Đừng dựng cụm tìm kiếm riêng quá sớm:</strong> Ở Giai đoạn 1 (<code>cuongthai.com</code> / EduHive, &lt; 100k tài liệu, VPS 6 GB RAM), PostgreSQL <code>tsvector</code> + cột bỏ dấu sẵn (hoặc hàm bọc <code>unaccent</code> <code>IMMUTABLE</code>) + <code>pg_trgm</code> (&gt;= 3 ký tự cho <code>%q%</code>) + cache Redis tránh hẳn lệch đồng bộ, tránh OOM 137 và tránh trả <code>$1.200 / 1M lượt tìm</code> cho cụm HA dư thừa; chỉ tách khi tìm kiếm ăn sâu vào CPU OLTP hoặc cần BM25/facet/Edge N-gram chuyên sâu.</li>
  <li><strong>Không bao giờ dùng ghi kép ngây thơ để đồng bộ chỉ mục:</strong> Demo 2 chứng minh 200 thao tác với 8% lỗi tạm thời tạo ra <code>10</code> bản ghi lệch (thiếu, sai giá cũ và xác sống đã xoá). Dùng <strong>Transactional Outbox + Bulk Relay</strong> (hoặc CDC từ WAL ở Giai đoạn 3): đọc kỹ từng mục trong Bulk <code>items[]</code> (thử lại <code>429</code>/<code>503</code>, chấp nhận <code>409</code>, đưa lỗi <code>400</code>/mapping vào DLQ), chú ý <code>index.gc_deletes</code> (mặc định 60 giây) hoặc dùng xoá mềm (và dùng consumer tuần tự theo item / đọc lại DB trên Meilisearch/Typesense), kèm đối soát định kỳ để chỉ mục <strong>hội tụ về 0 lệch</strong>.</li>
  <li><strong>Luôn reindex đứng sau Index Alias với bước đuổi kịp an toàn và rollback đồng bộ:</strong> Trên PostgreSQL, <code>IDENTITY</code> cấp <code>event_id</code> lúc <code>INSERT</code> chứ không theo thứ tự <code>COMMIT</code> — hãy phát lại từ mốc lùi một khoảng an toàn dài hơn giao dịch dài nhất (luỹ đẳng nhờ Version Guard + tombstone) HOẶC cho relay ghi kép <code>v1 + v2</code> từ trước khi backfill, đối soát rồi mới tráo <code>catalog_active: v1 → v2</code> nguyên tử. Giữ ghi kép <code>v1 + v2</code> (hoặc phát lại phần đuôi vào <code>v1</code>) nếu muốn lật ngược an toàn.</li>
  <li><strong>Chọn cấu trúc Typeahead theo đúng cách người dùng gõ:</strong> Demo 3 đo được <strong>Trie Top-K</strong> đạt <code>1,1 µs</code> p99 (nhanh gấp <code>731×</code> quét tuyến tính) cho tiền tố đầu chuỗi, còn <strong>Edge N-gram đầy đủ</strong> (<code>503.381</code> mục posting, <code>35,5 µs</code> p99, nhanh gấp <code>22×</code> — tuyệt đối không cắt trần posting trước khi giao <code>AND</code>!) là bắt buộc bất cứ khi nào người dùng gõ từ giữa hoặc truy vấn nhiều từ/mã linh kiện (<code>&quot;hien so&quot;</code>, <code>&quot;dht22 swp391&quot;</code>), cộng thêm sửa lỗi chính tả 1 ký tự chỉ bật khi 0 kết quả.</li>
  <li><strong>Bịt chặt lỗ hổng và thiết kế suy giảm an toàn:</strong> Nhớ đợt tấn công <strong>&quot;Meow&quot;</strong> tháng 7/2020 xoá hơn 4.000 cụm Elasticsearch/MongoDB để ngỏ — tuyệt đối không phơi cổng 9200 ra ngoài, chặn ký tự đại diện và <code>OFFSET</code> sâu, ép <code>tenant_id</code> trong cả bộ lọc truy vấn lẫn khoá cache giữ nguyên dấu NFC, và tách hẳn sự sống còn của lệnh ghi OLTP khỏi trạng thái cụm Search — tiếp theo, <a href="/courses/system-design/learn?lessonSlug=sysd-10-2-goi-y">Bài 10.2</a> sẽ thiết kế hệ thống gợi ý (recommendations) và tìm kiếm vector.</li>
</ul>

<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức PostgreSQL — Full-Text Search &amp; pg_trgm</span><span class="lc-sub">Tài liệu gốc về <code>tsvector</code>, chỉ mục GIN, <code>unaccent</code> và tìm kiếm mờ trigram cho hệ thống tìm kiếm Giai đoạn 1 không cần cụm riêng.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Redis — Bộ đệm &amp; Cấu trúc dữ liệu</span><span class="lc-sub">Tài liệu gốc về cache tiền tố, chiến lược TTL và Sorted Set giúp chắn phần lớn lưu lượng gợi ý gõ trước khi tới máy chủ gốc.</span></span>
</a>
<a class="link-card" href="https://github.com/donnemartin/system-design-primer" target="_blank" rel="noopener">
  <span class="lc-ico">🗺️</span>
  <span class="lc-body"><span class="lc-title">The System Design Primer (GitHub)</span><span class="lc-sub">Tài liệu mở kinh điển về đánh đổi mở rộng hệ thống đọc nhiều, phân tầng cache và thiết kế dịch vụ tìm kiếm/gợi ý gõ ở QPS cao.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Node.js API — node:sqlite &amp; node:perf_hooks</span><span class="lc-sub">Tài liệu gốc về module SQLite tích hợp sẵn <code>DatabaseSync</code> và bộ đếm thời gian độ phân giải cao <code>performance.now()</code> dùng trong Demo 1–3.</span></span>
</a>
</div>
`,
    },
    {
      title: "10.2 — Recommendations: offline pipelines and online serving|||10.2 — Gợi ý: pipeline offline và phục vụ online",
      slug: "sysd-10-2-goi-y",
      type: "LESSON",
      isFreePreview: true,
      description: "Thiết kế hệ thống gợi ý và tìm kiếm vector cho bài học tương tự: ước lượng tính toán và RAM vector (float32 vs halfvec), pipeline tính trước offline kèm tráo phiên bản nguyên tử, lọc online có over-fetch và phòng thủ đầu độc, so sánh Exact Scan vs IVF ANN và tránh bẫy post-filter đa trường.",
      content: `
${G10_2}
<div class="ml-en">
<span class="eyebrow">Chapter 10 · Lesson 10.2 · Case study: search, recommendations and leaderboards</span>
<h2>Recommendations as a system: offline pipelines, atomic serving swaps, and vector search for &quot;similar lessons&quot;</h2>
<p class="lead">In <a href="/courses/system-design/learn?lessonSlug=sysd-10-1-tim-kiem">Lesson 10.1</a>, the user told your system exactly what they wanted by typing keywords. In a <strong>recommendation system</strong> (<em>hệ thống gợi ý</em>), the user types nothing — they simply finish a lesson or open a lab equipment page, and your backend has <strong>under 50–100 ms</strong> to answer: <em>&quot;What are the 5 most useful lessons or lab guides they should read next?&quot;</em> Trying to compare one item against a million others live inside an HTTP request melts CPUs instantly. In this lesson you will model compute load, vector RAM (<code>float32</code> vs. <code>halfvec</code> vs. precomputed Top-K), and embedding bills with runnable code; build a complete <strong>Offline Batch → Content-Hash Gate → Quality Gate → Atomic Version Swap → Online Over-Fetch + Real-Time Filter</strong> pipeline on <code>node:sqlite</code> (with defense against co-occurrence poisoning); and benchmark <strong>Exact Brute-Force Scan vs. Coarse-Cluster ANN (IVF)</strong> on 20,000 vectors while exposing the multi-tenant post-filter starvation trap.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/api-design/learn?lessonSlug=api-9-1-server-cache">API &amp; System Design — 9.2 Server-side caching with Redis</a>, <a href="/courses/api-design/learn?lessonSlug=api-10-1-worker">API &amp; System Design — 10.2 Queues and workers</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-2-bullmq-co-ban">Node.js — 13.2 BullMQ queues and workers</a>, and <a href="/courses/redis/learn?lessonSlug=rd-4-4-zset-thuc-te">Redis — 4.4 Sorted Sets in practice</a>: how Redis cache keys, background job queues, and Sorted Sets work as individual primitives. We will <strong>not</strong> repeat basic cache-aside setup or BullMQ job creation here.</p></div>

<p>This lesson sits at the center of Chapter 10. Notice how it differs from <a href="/courses/system-design/learn?lessonSlug=sysd-6-3-xep-hang">Lesson 6.3</a>, which ranked posts from accounts you <em>already follow</em> in a social feed (Wilson score, time decay, session cursors): here we focus strictly on <strong>catalog-wide discovery and item-to-item recommendations</strong> — separating heavy offline computation from low-latency online serving, atomic model swaps, cold-start ladders, and vector similarity search. Next, <a href="/courses/system-design/learn?lessonSlug=sysd-10-3-bang-xep-hang">Lesson 10.3</a> builds real-time leaderboards and approximate counters (Redis Sorted Sets, HyperLogLog, batched DB writes), and <a href="/courses/system-design/learn?lessonSlug=sysd-10-4-lab">Lesson 10.4</a> combines search, recommendations, and leaderboards in one hands-on chapter lab. For deep dives into text chunking, choosing embedding models, tuning HNSW/IVFFlat in Prisma/PostgreSQL, cross-encoder rerankers, and grounded LLM citations, you will study those in full detail in <a href="/courses/rag-vector-search">RAG, Embeddings &amp; Vector Search</a> (and model training math in <a href="/courses/machine-learning">Machine Learning Fundamentals</a> and batch/streaming ETL in <a href="/courses/data-engineering">Data Engineering</a>).</p>

<p><em>EduHive in this lesson is a fictional learning platform for 50 universities. It is our worked example, and its numbers are assumptions. Your own capstone, LabFlow, only gets requirements and hints, so you design it yourself. The usage numbers of <code>cuongthai.com</code> in the tables are assumptions too, not measurements.</em></p>

<h3>1. Why you cannot compute recommendations from scratch on the request path (and the 3-tier architecture)</h3>

<p>When a backend developer adds a &quot;Similar Lessons&quot; box for the first time, the tempting shortcut is an online SQL join: <em>&quot;Find all students who completed lesson X, count which other lessons they completed, sort descending, return Top 5.&quot;</em> With 200 students it runs in 12 ms. With 150,000 active learners and millions of completion rows, every single page view triggers a giant self-join across <code>user_events</code> — locking buffers, spiking CPU to 100%, and choking login and checkout queries sharing the same PostgreSQL pool. Worse, if you try to compute semantic similarity across 100,000 high-dimensional vectors on every HTTP request, the math alone demands tens of billions of floating-point operations per second.</p>

<p>Two landmark engineering milestones solved this exact scaling wall and still define modern recommendation systems today:</p>
<ul>
  <li><strong>Amazon Item-to-Item Collaborative Filtering (Greg Linden, Brent Smith, and Jeremy York — <em>IEEE Internet Computing</em>, 2003):</strong> Traditional user-to-user matching had to scan millions of customers at request time to find &quot;people like you.&quot; Amazon flipped the axis: compute an <strong>item-to-item similar-items table offline</strong> (which products are bought together). At request time, online serving only looks up the few items the current customer touched and merges their precomputed neighbors — making online cost independent of total users and catalog size.</li>
  <li><strong>Netflix 3-Tier Personalization Architecture (Xavier Amatriain and Justin Basilico — Netflix TechBlog, March 27, 2013):</strong> Split recommendation work cleanly into <strong>Offline</strong> (heavy nightly/hourly batch computation over historical data), <strong>Nearline</strong> (event-driven incremental updates reacting within seconds to recent clicks, completions, or dismissals), and <strong>Online</strong> (ultra-low-latency request serving that reads precomputed results, applies fresh filters/context, and renders the response).</li>
</ul>

<p><strong>Four everyday analogies to lock in how recommendation systems work:</strong></p>
<ul>
  <li><strong>Offline Precompute + Online Serving = Restaurant prep work (<em>mise en place</em>) vs. boiling bone broth from scratch when a guest sits down:</strong> A busy pho shop simmers the broth for 8 hours overnight (Offline), keeps herbs and sliced beef ready in chilled trays (Serving Store), and assembles your exact bowl — &quot;no scallions, extra rare beef&quot; — in 45 seconds (Online Post-Filter). Cooking the broth per order would starve the whole dining room.</li>
  <li><strong>Embeddings &amp; Vector Search = Giving every textbook a GPS coordinate by meaning instead of alphabetical title:</strong> Two lessons titled <em>&quot;Preventing double-booking with UNIQUE constraints&quot;</em> and <em>&quot;PostgreSQL row locks, lost updates, and deadlocks&quot;</em> share almost zero words, so keyword search misses the link. An embedding model maps both to nearby coordinates in vector space — just like two cafes on the same street corner have close GPS coordinates even if their names share no letters.</li>
  <li><strong>ANN Index (IVF / HNSW) = Using highways to reach the right district before checking street addresses:</strong> Checking every house in a city of 1 million homes (Exact Brute-Force) guarantees the closest coffee shop but takes hours. Instead, you jump straight to the 4 nearest neighborhoods (IVF clusters / HNSW graph layers) and check only those streets — 10×–20× faster while still finding ~95–99% of the exact Top-10 matches.</li>
  <li><strong>Atomic Version Pointer Swap = Printing next week&apos;s menu board in the back kitchen and hanging it on the wall in one second:</strong> You never erase the live menu line by line while customers are ordering (which shows half-old, half-new dishes or an empty board if the printer jams). You build <code>v2</code> completely off to the side, verify every dish is present, and flip one pointer <code>v1 → v2</code> atomically.</li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tier 1 · Offline Pipeline (Minutes to Hours)</span><span class="lz-v">Batch workers read historical events and catalog text from a read replica or warehouse. They check <code>content_hash</code> to embed only changed items, compute Item-to-Item co-consumption + Vector ANN Top-K neighbors, run a <strong>Quality Gate</strong> (coverage &amp; sanity checks), write into a new <code>model_version</code> partition, and atomically flip <code>serving_pointer</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Tier 2 · Nearline Event Layer (Seconds)</span><span class="lz-v">Lightweight queue/stream consumers react immediately when a student completes or dismisses a lesson, when an admin archives an item, or when a brand-new lesson is published (single-item embedding + fast vector lookup so new items are recommendable in seconds instead of waiting until 03:00 AM).</span></div>
  <div class="lz-layer"><span class="lz-k">Tier 3 · Online Serving Path (&lt; 50 ms p99)</span><span class="lz-v">Stateless API reads precomputed <strong>Over-fetched Top-30</strong> candidates from Redis / PostgreSQL serving store, subtracts nearline exclusions (already completed, dismissed, archived, wrong tenant), enforces business rules (e.g., max 2 lessons per course + 1 exploration slot), and falls back cleanly on cold start or timeout.</span></div>
</div>

<div class="note-ct"><p><strong>Real-world constraints from <code>cuongthai.com</code> and EduHive:</strong> Three hard facts from <code>cuongthai.com</code> directly govern how you build recommendations here: (1) Production runs on a <strong>single 6 GB RAM VPS</strong> hosting Next.js, Express, PostgreSQL, Redis, and nginx — heavy jobs previously hit OS OOM kills (<code>Exited (137)</code>). Keeping a giant 10 GB standalone vector cluster on that VPS is impossible; instead, precomputing Top-30 similar lessons offline and storing a serving table in PostgreSQL/Redis fits comfortably — the theoretical raw binary payload lower bound is <strong>2.3 MB</strong> (16 B/pair), and even real PostgreSQL storage with row headers, <code>TEXT</code> columns, two B-tree indexes, and two live versions runs tens of MB at 5k items (measurable via <code>pg_total_relation_size(&apos;item_neighbors&apos;)</code>). (2) <strong>Cloudflare cuts HTTP requests running past ~100–125 seconds (HTTP 524)</strong> — batch embedding and neighbor calculation <em>must</em> run in background workers, never behind an admin HTTP button that waits for completion. (3) Background AI jobs on <code>cuongthai.com</code> are <strong>OFF by default</strong> and guarded by soft/hard daily spend caps — so any embedding pipeline <em>must</em> use <code>content_hash</code> gating so unchanged lessons never re-trigger paid embedding API calls.</p></div>

<h3>2. Numbers first, diagrams second: compute load, vector RAM, and embedding cost</h3>

<p>Never pick between &quot;compute online&quot;, &quot;pgvector&quot;, and &quot;dedicated Vector DB&quot; by gut feeling. Put explicit, overridable assumptions into code first. Demo 1 (<code>chay/sysd-10-2-goi-y/01-uoc-luong-goi-y-va-vector.mjs</code>) compares three assumed scales — <code>cuongthai.com / EduHive</code> (5k DAU, 5k items), a mid-size LMS/EdTech platform (150k DAU, 100k items), and a large content platform (2M DAU, 1M items) — across peak compute load, vector memory footprint, embedding API spend, and monthly infrastructure cost per million requests:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-10-2-goi-y/01-uoc-luong-goi-y-va-vector.mjs (excerpt: compute, RAM &amp; cost math)</span>
const dailyReqs = sc.dau * sc.viewsPerDau;
const peakQps = (dailyReqs / 86_400) * PEAK_MULT;
const originQps = peakQps * (1 - REC_CACHE_HIT_PCT / 100);
<span class="tok-comment">// Online brute-force: scan all N items x 2*DIM flops (mul+add) on every peak request</span>
const bruteMflops = (peakQps * sc.items * 2 * EMBED_DIM) / 1e6;
<span class="tok-comment">// Offline precompute: O(1) lookup + filter Top-K candidates</span>
const precomputeOps = originQps * TOP_K_STORE;

<span class="tok-comment">// Vector RAM: float32 (4 B/dim) vs halfvec float16 (2 B/dim) vs HNSW vs raw Top-K payload lower bound</span>
const f32Bytes = sc.items * EMBED_DIM * 4;
const f16Bytes = sc.items * EMBED_DIM * 2;
const hnswF16Bytes = f16Bytes * HNSW_OVERHEAD_MULT;
<span class="tok-comment">// Theoretical raw binary payload lower bound (16 B/pair); real PG + indexes + 2 versions or Redis JSON is much larger</span>
const topKBytes = sc.items * TOP_K_STORE * 16;</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1 — all multipliers and unit prices are explicit back-of-the-envelope modeling assumptions you can override in Practice 1):</p>

<div class="out">=== PHAN A: QPS GOI Y &amp; SO PHEP TINH: ONLINE BRUTE-FORCE vs OFFLINE PRECOMPUTE ===
Gia dinh: Dinh = 5x TB | Dim = 1536 | Cache hit = 70% | Luu san Top-30/muc
Kich ban                  | Dinh req/s |  Ve goc/s | Brute-force MFLOP/s | Precompute O(1)
------------------------------------------------------------------------------------------
cuongthai.com / EduHive   |        1.7 |       0.5 |                26.7 |        16 cmp/s
LMS / EdTech quy mo vua   |       69.4 |      20.8 |            21,333.3 |       625 cmp/s
Nen tang noi dung lon     |    1,157.4 |     347.2 |         3,555,555.6 |    10,417 cmp/s

=== PHAN B: BO NHO VECTOR (float32 vs halfvec vs HNSW) &amp; CAN DUOI PAYLOAD TOP-K ===
Gia dinh: Dim = 1536 | float32 = 6144 B/muc | halfvec = 3072 B/muc | HNSW = 1.6x | Top-30 payload tho = 480 B/muc (16 B/cap nhi phan, chua gom header PG/TEXT/index/2 ban)
Kich ban                  |     So muc |    float32 |    halfvec | HNSW (f16) |  Top-K tho
------------------------------------------------------------------------------------------
cuongthai.com / EduHive   |      5,000 |    29.3 MB |    14.6 MB |    23.4 MB |     2.3 MB
LMS / EdTech quy mo vua   |    100,000 |   585.9 MB |   293.0 MB |   468.8 MB |    45.8 MB
Nen tang noi dung lon     |  1,000,000 |    5.72 GB |    2.86 GB |    4.58 GB |   457.8 MB

=== PHAN C: CHI PHI EMBEDDING (BACKFILL vs CONTENT-HASH) &amp; HA TANG HANG THANG ===
Gia dinh: 500 tok/muc @ $0.02/1M tok | Thay doi 8%/thang | PA1=$15 | PA2=$85 | PA3=$950
Kich ban                  | Embed 100% | Hash/thang |  PA1 $/1M |  PA2 $/1M |  PA3 $/1M | Khuyen nghi
----------------------------------------------------------------------------------------------------------------------
cuongthai.com / EduHive   |      $0.05 |      $0.00 |    $16.67 |    $94.44 | $1,055.56 | PA1: Batch dem + PG/pgvector + Redis
LMS / EdTech quy mo vua   |      $1.00 |      $0.08 |     $0.42 |     $2.36 |    $26.39 | PA2: Tach worker + pgvector/Qdrant
Nen tang noi dung lon     |     $10.00 |      $0.80 |     $0.03 |     $0.14 |     $1.58 | PA3: Cum Vector HA + Nearline stream</div>

<div class="callout warn"><p><strong>Four decisive engineering insights from Demo 1 (under the stated modeling assumptions):</strong></p>
<ol>
  <li><strong>Online Brute-Force compute scales with the product <code>QPS &times; N &times; D</code>, while Precompute stays flat:</strong> This is not exponential growth, yet multiplying peak QPS, catalog size <code>N</code>, and vector dimension <code>D</code> still balloons rapidly: at 2M DAU and 1M items, scanning every 1,536-dim vector live demands <strong><code>3,555,555.6 MFLOP/s</code> (~3.56 TFLOP/s)</strong> at peak — requiring an entire cluster of servers just for dot products. Looking up a precomputed Top-30 list with 70% cache hit reduces origin work to <strong><code>10,417 comparisons/s</code></strong> — trivial for a single Node.js + Redis node!</li>
  <li><strong><code>halfvec</code> (float16) immediately slashes vector RAM by 50%, and the raw binary Top-30 payload lower bound is ~<code>6.4&times;</code> smaller than raw <code>halfvec</code> (<code>10&times;</code> smaller than <code>HNSW f16</code>):</strong> For 1M items at 1,536 dims, raw <code>float32</code> needs <code>5.72 GB</code> (<code>~9.15 GB</code> with HNSW graph edges), while <code>halfvec</code> needs <code>2.86 GB</code> raw / <code>4.58 GB</code> with HNSW (assumed <code>1.6&times;</code> factor). Note carefully: <strong><code>457.8 MB</code></strong> (and <strong><code>2.3 MB</code></strong> at 5k items) is strictly the <em>theoretical raw binary payload lower bound</em> at <code>16 B/pair</code>. In the real PostgreSQL DDL below (tuple headers, four <code>TEXT</code> columns, <code>reason_tag</code>, primary key + serving index, and 2 live versions kept for atomic swap) or Redis JSON arrays, actual storage runs a few hundred bytes per pair — <strong>tens of MB at 5k items</strong> and <strong>several GB to tens of GB at 1M items</strong> (always measure actual table + index bytes with <code>pg_total_relation_size(&apos;item_neighbors&apos;)</code>). Even accounting for real DB/cache overhead, serving precomputed Top-30 avoids keeping high-dimensional vector indexes hot in online RAM for static &quot;Similar Lessons&quot; pages.</li>
  <li><strong>Content-Hash Gating cuts monthly embedding spend by <code>12.5×</code>:</strong> Under 8% monthly catalog churn, re-embedding only modified items costs <code>$0.80/month</code> instead of <code>$10.00</code> per full run (and if someone mistakenly ran a full re-embed every night for 30 days, they would pay <code>$300/month</code> — <strong>375×</strong> more for identical vectors!).</li>
  <li><strong>Match infrastructure to request volume, not hype:</strong> Under the assumed pricing tiers (<code>$15 / $85 / $950</code>), a <code>$950/month</code> managed HA vector + nearline cluster costs an absurd <strong><code>$1,055.56 / 1M requests</code></strong> at 5k DAU, whereas it drops to just <strong><code>$1.58 / 1M requests</code></strong> at 2M DAU (600M requests/month).</li>
</ol></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — running a nightly cron job that re-embeds the entire catalog without checking <code>content_hash</code>.</strong> Two failures hit at once: (1) <strong>Runaway API spend and rate limits:</strong> re-embedding 100,000 unchanged documents every night burns 30× the monthly token bill and trips upstream embedding API rate limits. (2) <strong>Slow, fragile batch windows:</strong> a 15-minute job bloats into a 4-hour job that overlaps the next cycle or dies mid-run. Always store <code>content_hash = sha256(title + body + tags + embedding_model_version)</code> alongside <code>embedded_hash</code>, and call the embedding API <em>only</em> when the two differ (or when you intentionally upgrade the embedding model).</p></div>

<h3>3. Precompute, store, serve: offline pipeline, serving schema, and atomic version swaps</h3>

<p>Once you separate offline computation from online serving, the core system-design question becomes: <strong>how do you refresh millions of precomputed recommendations safely without ever showing empty widgets, half-updated lists, or stale recommendations for a lesson the student just finished 5 seconds ago?</strong></p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1 · Snapshot Read</span><span class="lz-t">Read replica + event log</span><span class="lz-d">Offline worker reads published items and filtered <code>user_events</code> (last 90–180 days, dwell &ge; 60s) from a read replica or analytical store so OLTP writes never slow down.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2 · Hash Gate</span><span class="lz-t">Incremental embedding</span><span class="lz-d">Compare <code>content_hash</code> vs. <code>embedded_hash</code>. Call the embedding API only for new or edited items, respecting daily budget caps.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3 · Candidate Gen</span><span class="lz-t">Co-consumption + Vector</span><span class="lz-d">Compute Item-to-Item cosine co-occurrence (with <code>MIN_SUPPORT</code> + shrinkage) and fuse with vector similarity to produce <strong>Over-fetched Top-30</strong> neighbors per item.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4 · Quality Gate</span><span class="lz-t">Automated sanity checks</span><span class="lz-d">Write into a staging partition (<code>model_version = &apos;v2&apos;</code>). Verify catalog coverage &ge; 95%, zero archived/deleted targets, and non-zero score variance before exposing anything.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5 · Atomic Swap</span><span class="lz-t">Flip serving_pointer</span><span class="lz-d">Update one row <code>serving_pointer: v1 → v2</code> inside a single transaction (or update Redis pointer key). Keep <code>v1</code> warm for 24h for instant 1-second rollback.</span></div>
</div>

<h4>Serving Schema (PostgreSQL + Redis) and API Contract</h4>
<p>Notice how clean the serving layer becomes when offline precomputation writes into versioned rows and online serving reads through an atomic pointer. <em>(The PostgreSQL DDL, Redis key layout, and HTTP contract below are illustrative syntax — this authoring environment does not run an external PostgreSQL server; the exact equivalent schema, atomic pointer swap, and filtering logic run live on <code>node:sqlite</code> in Demo 2 right below.)</em></p>

<pre><code class="language-sql"><span class="tok-comment">-- Illustrative PostgreSQL serving schema (versioned neighbors + atomic pointer)</span>
CREATE TABLE item_neighbors (
  model_version TEXT NOT NULL,           <span class="tok-comment">-- e.g. '2026-12-07_v2'</span>
  tenant_id     TEXT NOT NULL DEFAULT 'public',
  source_id     TEXT NOT NULL,
  target_id     TEXT NOT NULL,
  co_score      REAL NOT NULL,
  vec_score     REAL NOT NULL,
  hybrid_score  REAL NOT NULL,
  reason_tag    TEXT NOT NULL,           <span class="tok-comment">-- 'co+vector' | 'vector_coldstart'</span>
  PRIMARY KEY (model_version, tenant_id, source_id, target_id)
);
CREATE INDEX idx_neighbors_serve
  ON item_neighbors (model_version, tenant_id, source_id, hybrid_score DESC);

CREATE TABLE serving_pointers (
  feature_key    TEXT PRIMARY KEY,       <span class="tok-comment">-- 'similar_lessons'</span>
  active_version TEXT NOT NULL,          <span class="tok-comment">-- flipped atomically after Quality Gate</span>
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

<span class="tok-comment">-- Redis Serving Cache (TTL 15–60 min, key includes active_version + tenant_id!):
--   GET rec:ptr:similar_lessons             -> "2026-12-07_v2"
--   GET rec:2026-12-07_v2:public:pg-11-2    -> JSON array of Top-30 [{id, score, course, reason}]
--   SMEMBERS user:excl:khanh                -> Set of completed/dismissed item_ids (updated nearline)</span></code></pre>

<pre><code class="language-json">{
  "sourceItemId": "pg-11-2",
  "modelVersion": "v2",
  "fallbackUsed": false,
  "items": [
    { "id": "pg-14-2", "course": "postgresql", "score": 0.555, "reason": "co+vector" },
    { "id": "sysd-8-3", "course": "system-design", "score": 0.477, "reason": "co+vector" }
  ]
}</code></pre>

<h4>Online Serving Request Path: Over-Fetch → Filter → Diversify → Fallback</h4>
<p>Why do we store <strong>Top-30</strong> (or Top-15 in our compact Demo 2 catalog) when the UI only renders <strong>5 cards</strong>? Because offline jobs are inherently <em>stale by minutes or hours</em>, and personalized exclusions depend on <em>who is viewing the page right now</em>. Look at the exact 5-step request path:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1 · Pointer</span><span class="lz-t">Read active version</span><span class="lz-d">Fetch <code>active_version</code> from local 5s memory cache / Redis pointer (<code>v2</code>). Zero locks, zero partial reads.</span></div>
  <div class="lz-step"><span class="lz-k">2 · Over-Fetch</span><span class="lz-t">Pull Top-30 candidates</span><span class="lz-d">One <code>O(1)</code> Redis lookup by <code>rec:v2:{tenant}:{sourceId}</code> (miss → indexed Postgres query + fill cache with single-flight coalescing from <a href="/courses/system-design/learn?lessonSlug=sysd-3-2-cache">Lesson 3.2</a>).</span></div>
  <div class="lz-step"><span class="lz-k">3 · Real-Time Filter</span><span class="lz-t">Drop stale &amp; seen items</span><span class="lz-d">Remove items the user already completed, dismissed 5 seconds ago (nearline set), archived/unpublished items, and the source item itself.</span></div>
  <div class="lz-step"><span class="lz-k">4 · Business Rules</span><span class="lz-t">Diversify &amp; explore</span><span class="lz-d">Enforce <code>MAX_PER_COURSE = 2</code> so all 5 slots are not from one course, and optionally reserve 1 slot for a fresh high-vector item to avoid filter bubbles.</span></div>
  <div class="lz-step"><span class="lz-k">5 · Fallback Ladder</span><span class="lz-t">Never return empty</span><span class="lz-d">If fewer than 5 survive (heavy learner or brand-new item), backfill from vector-only neighbors → same-track popular lessons → global starter list.</span></div>
</div>

<div class="callout warn"><p><strong>Three subtle operational traps when mixing Nearline writes with Offline Batch swaps:</strong></p>
<ol>
  <li><strong>Snapshot-vs-Nearline cutover race:</strong> Suppose the offline batch takes a snapshot at <code>13:45</code> to build <code>v2</code>. At <code>14:00</code>, an instructor publishes a new lab and the nearline worker writes its neighbors into the <em>currently active</em> version <code>v1</code>. When the batch finishes at <code>14:15</code> and flips <code>serving_pointer: v1 &rarr; v2</code>, the new lab&apos;s recommendations suddenly vanish because <code>v2</code> did not see it! <strong>Fix:</strong> before (or immediately as part of) flipping to <code>v2</code>, run a <strong>delta catch-up backfill</strong> for all items published/edited after <code>T_snapshot</code> — or have the nearline worker dual-write to both <code>active_version</code> and any in-progress <code>staging_version</code>.</li>
  <li><strong>Redis cache invalidation on nearline writes:</strong> Writing new rows into PostgreSQL under <code>active_version</code> does nothing if Redis still holds a cached empty or stale JSON array for <code>rec:{active_version}:{tenant}:{sourceId}</code>! Always <code>DEL</code> (or overwrite) the affected Redis key immediately after a nearline write or backfill.</li>
  <li><strong>Reverse-edge visibility:</strong> Writing <code>source_id = new_lab</code> only fills the sidebar when a student is <em>already on</em> <code>new_lab</code>&apos;s page. For students to <em>discover</em> <code>new_lab</code> from existing lessons, nearline must also insert <code>new_lab</code> as a <strong>reverse neighbor</strong> (<code>target_id = new_lab</code>) into its closest existing lessons&apos; lists (and invalidate those lessons&apos; Redis keys) — or surface it via a dedicated online exploration slot.</li>
</ol></div>

<h4>How Item-to-Item Co-occurrence and Shrinkage Work (Before You Read Demo 2)</h4>
<p>Before running Demo 2, let&apos;s unpack the core collaborative-filtering formula it computes. Suppose we want to measure how strongly two lessons <code>A</code> and <code>B</code> are studied together:</p>
<ul>
  <li><strong>Cosine co-occurrence:</strong> <code>raw_co(A, B) = pw / denom</code>, where <code>pw</code> is the total trusted weight of learners who completed <strong>both</strong> <code>A</code> and <code>B</code> (if every verified student has weight <code>1.0</code>, <code>pw</code> is simply the shared-learner count), and <code>denom = sqrt(nA &times; nB)</code> where <code>nA</code> and <code>nB</code> are the weighted learner counts for <code>A</code> and <code>B</code> individually. Dividing by <code>sqrt(nA &times; nB)</code> prevents mega-popular beginner lessons from dominating every recommendation list purely by volume.</li>
  <li><strong>Why we multiply by Shrinkage (<code>pw / (pw + C)</code>, with <code>C = 5</code>):</strong> Raw cosine treats a 2-student coincidence as &quot;stronger&quot; than a 40-student pattern! Multiplying by the damping factor <code>pw / (pw + 5)</code> pulls tiny-sample pairs down toward zero while barely touching well-evidenced pairs:</li>
</ul>
<table>
  <thead>
    <tr>
      <th>Lesson pair</th>
      <th>Counts (<code>nA</code>, <code>nB</code>, <code>pw</code>)</th>
      <th>Raw cosine <code>pw / sqrt(nA &times; nB)</code></th>
      <th>Shrinkage <code>pw / (pw + 5)</code></th>
      <th>Final <code>co_score</code></th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Noisy tiny pair (2 / 2 learners)</strong></td>
      <td><code>nA = 2</code>, <code>nB = 2</code>, <code>pw = 2</code></td>
      <td><code>2 / sqrt(4) = 1.000</code> (misleadingly perfect!)</td>
      <td><code>2 / 7 = 0.286</code></td>
      <td><strong><code>0.286</code></strong> (and dropped to <code>0</code> by <code>MIN_SUPPORT = 3</code>)</td>
    </tr>
    <tr>
      <td><strong>Robust pair (40 / 50 learners)</strong></td>
      <td><code>nA = 50</code>, <code>nB = 50</code>, <code>pw = 40</code></td>
      <td><code>40 / sqrt(2500) = 0.800</code></td>
      <td><code>40 / 45 = 0.889</code></td>
      <td><strong><code>0.711</code></strong> (cleanly wins!)</td>
    </tr>
  </tbody>
</table>

<h4>Demo 2 (running live on <code>node:sqlite</code>): Offline Pipeline + Atomic Swap + Over-Fetch + Cold Start + Poisoning Defense</h4>
<p>Demo 2 (<code>chay/sysd-10-2-goi-y/02-pipeline-offline-online-sqlite.mjs</code>) builds all <strong>five tables</strong> in SQLite (<code>items</code>, <code>users</code>, <code>user_events</code>, <code>item_neighbors</code>, <code>serving_pointer</code>), computes shrinkage-adjusted Item-to-Item co-consumption, verifies Content-Hash skipping, runs a multi-check <strong>Quality Gate</strong> (coverage &ge; 95%, zero archived targets, warm-item <code>co_score</code> coverage &ge; 80%, and non-flat score spread &ge; 0.05 — checks that genuinely fail and roll back if event ingestion breaks, while production gates additionally compare Top-K overlap/rank-drift against <code>v1</code>), flips <code>serving_pointer</code> atomically from <code>v1 &rarr; v2</code>, proves why naive Top-5 storage starves active learner <code>khanh</code>, solves item cold-start for brand-new lesson <code>sysd-10-4</code>, and simulates a 90-bot fast-click poisoning attack. <em>Note on synthetic fixtures:</em> <code>vecScore</code> in Demo 2 is a <strong>simulated lookup by <code>topic_group</code></strong> (not a real embedding model), and the <code>86.7%</code> Content-Hash skip (<code>13/15</code>) comes from presetting 2 modified items in the fixture — it demonstrates the pipeline and gating mechanics, not real model quality or real catalog churn.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-10-2-goi-y/02-pipeline-offline-online-sqlite.mjs (excerpt: shrinkage + Quality Gate + atomic swap)</span>
if (trustedCnt &gt;= MIN_SUPPORT) {
  <span class="tok-comment">// Shrinkage penalty prevents tiny-sample pairs (e.g. 2/2) from outranking strong pairs (e.g. 40/50)</span>
  coScore = (pw / denom) * (pw / (pw + 5));
}
const vecScore = simVector(src, dst); <span class="tok-comment">// simulated by topic_group (not a real embedding model)</span>
const hybrid = coScore &gt; 0 ? 0.65 * coScore + 0.35 * vecScore : 0.35 * vecScore;

<span class="tok-comment">// Quality Gate (real fail-able checks) + Atomic Pointer Swap inside one BEGIN IMMEDIATE transaction</span>
if (coveragePct &lt; 95) throw new Error(&#96;QUALITY_GATE_FAILED: coverage=&#36;{coveragePct.toFixed(1)}%&#96;);
if (archivedTargets &gt; 0) throw new Error(&#96;QUALITY_GATE_FAILED: archivedTargets=&#36;{archivedTargets}&#96;);
if (warmCoPct &lt; 80) throw new Error(&#96;QUALITY_GATE_FAILED: warmCoPct=&#36;{warmCoPct.toFixed(1)}%&#96;);
if (scoreSpread &lt; 0.05) throw new Error(&#96;QUALITY_GATE_FAILED: scoreSpread=&#36;{scoreSpread.toFixed(4)}&#96;);
db.prepare('UPDATE serving_pointer SET active_version = ?, updated_at = ? WHERE key = ?')
  .run(targetVersion, 1700009999, 'similar_lessons');</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1 — simulated catalog, preset 2 changed items, and simulated <code>vecScore</code>; try <code>MIN_SUPPORT=50</code> to watch the Quality Gate genuinely fail and abort the swap):</p>

<div class="out">=== PHAN A: PIPELINE OFFLINE + CONTENT-HASH GATE + ATOMIC SWAP (DU LIEU &amp; vecScore GIA LAP) ===
Tong bai published: 15 | Dat san 2 bai doi noi dung -&gt; can re-embed: 2 | Bo qua nho content_hash: 13 (86.7%)
Quality Gate: coverage=100.0% | archived=0 | warm_co_cov=100.0% (13/13) | spread=0.861 -&gt; Atomic swap serving_pointer: v1 -&gt; v2

=== PHAN B: PHUC VU ONLINE (OVER-FETCH vs THIEU DU LIEU + COLD START) ===
1) Neu chi luu Top-5 (khong over-fetch) cho 'khanh' xem pg-11-2: lay 5 -&gt; bi loc 3 -&gt; chi con 2/5 bai!
2) Over-fetch Top-15 + loc real-time (da hoc/dismiss/archived) + MAX_PER_COURSE=2: lay 14 -&gt; loc 5 -&gt; tra du 5/5 bai:
   #1 [pg-14-2] (postgresql) score=0.555 [co+vector] — Connection pool va PgBouncer
   #2 [sysd-8-3] (system-design) score=0.477 [co+vector] — Idempotency key va doi soat tien
   #3 [sysd-8-1] (system-design) score=0.189 [vector_coldstart] — So cai but toan kep (double-entry)
   #4 [api-9-2] (api-design) score=0.063 [vector_coldstart] — Cache phia server bang Redis
   #5 [node-13-2] (nodejs) score=0.063 [vector_coldstart] — BullMQ: Queue, Worker va job
3) Item Cold-Start cho bai moi tinh 'sysd-10-4' (0 luot tuong tac) + nguoi dung moi 'new_student':
   #1 [sysd-10-1] (system-design) co=0.00 vec=0.88 [vector_coldstart] — Tim kiem va typeahead nhu he thong
   #2 [sysd-8-1] (system-design) co=0.00 vec=0.62 [vector_coldstart] — So cai but toan kep (double-entry)
   #3 [api-9-2] (api-design) co=0.00 vec=0.54 [vector_coldstart] — Cache phia server bang Redis

=== PHAN C: TAN CONG DAU DOC (90 BOT CLICK NHANH 4s) vs PHONG THU 3 LOP ===
KHONG phong thu (model v3_undefended): spam-999 leo len hang #4 trong Top-5 cua pg-11-2!
   #1 [sysd-9-2] co=0.580 hybrid=0.685 — Chong ban trung: UNIQUE va SKIP LOCKED
   #2 [pg-11-4] co=0.542 hybrid=0.661 — Khoa dong, lost update va deadlock
   #3 [rd-7-3] co=0.399 hybrid=0.567 — Lua script nguyen tu trong Redis
   #4 [spam-999] co=0.776 hybrid=0.519 — Mua khoa hoc sieu toc gia re (SPAM)
CO phong thu 3 lop (model v4_defended, loai 180 su kien dwell&lt;60s + MIN_SUPPORT=3): spam-999 tu nhom bot click 4s = BI LOAI KHOI TOP-5
   #1 [sysd-9-2] co=0.842 hybrid=0.855 — Chong ban trung: UNIQUE va SKIP LOCKED
   #2 [pg-11-4] co=0.788 hybrid=0.820 — Khoa dong, lost update va deadlock
   #3 [rd-7-3] co=0.519 hybrid=0.645 — Lua script nguyen tu trong Redis</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — precomputing and storing only Top-5 items because &quot;the UI only shows 5 cards.&quot;</strong> Look at Part B of Demo 2: learner <code>khanh</code> finished 3 related lessons and clicked &quot;Not interested&quot; on 1 more 5 seconds ago, while an admin archived <code>old-draft</code> 2 minutes ago. Storing only Top-5 left just <strong><code>2/5</code> cards</strong> (a visibly broken half-empty row!). Always over-fetch <code>3×–6×</code> the display count (e.g., store Top-30 to display Top-5) and apply real-time exclusion and diversity filtering on the serving path.</p></div>

<h4>Cold-Start Ladder: Handling Zero History Cleanly</h4>
<table>
  <thead>
    <tr>
      <th>Cold-start scenario</th>
      <th>Why naive collaborative filtering fails</th>
      <th>Production fallback strategy</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>New Item (Item Cold-Start)</strong><br />e.g., freshly published <code>sysd-10-4</code></td>
      <td>0 completions &rArr; <code>co_score = 0</code> everywhere; lesson is invisible forever (feedback loop).</td>
      <td>Trigger nearline embedding on publish (&lt; 2s), write forward vector neighbors AND insert it as a reverse neighbor into related existing lessons (or reserve 1 exploration slot), invalidate affected Redis keys, and backfill items published after <code>T_snapshot</code> when the next batch swaps.</td>
    </tr>
    <tr>
      <td><strong>New User (User Cold-Start)</strong><br />e.g., <code>new_student</code> on day 1</td>
      <td>No personal history to personalize against.</td>
      <td>Use page context (item-to-item similar lessons on the current page), onboarding track choice (e.g., Node.js vs. Spring Boot), and course-track popularity.</td>
    </tr>
    <tr>
      <td><strong>Serving Timeout / Dependency Outage</strong></td>
      <td>Vector DB or user-history lookup exceeds 80 ms budget.</td>
      <td>Trip circuit breaker and serve cached static course-level popular lessons with <code>fallbackUsed: true</code> — the page must never throw HTTP 500 because a sidebar widget timed out.</td>
    </tr>
  </tbody>
</table>

<h3>4. Vector search for &quot;similar lessons&quot;: embeddings, cosine similarity, ANN, and hybrid fusion</h3>

<p>Collaborative filtering (<em>&quot;students who finished A also finished B&quot;</em>) shines on popular lessons, but it is completely blind to <strong>new lessons</strong>, <strong>niche lab manuals</strong>, and <strong>semantic equivalence</strong>. That is where <strong>Vector Search</strong> (<em>tìm kiếm vector</em>) steps in:</p>

<ul>
  <li><strong>What is an embedding?</strong> An embedding model turns text (a lesson&apos;s title, summary, and key headings) into a fixed-length list of numbers — for example, 768 or 1,536 floats — where semantically similar texts land near each other in geometric space.</li>
  <li><strong>What is Cosine Similarity?</strong> It measures the <em>angle</em> between two vectors (from <code>-1</code> opposite to <code>1</code> identical direction), ignoring raw document length. When you L2-normalize every vector to length <code>1.0</code> offline, Cosine Similarity becomes a plain <strong>dot product</strong> (<code>sum(a[i] * b[i])</code>) — fast and SIMD-friendly.</li>
  <li><strong>Why Approximate Nearest Neighbor (ANN)?</strong> Exact scan checks every single vector (<code>O(N &times; D)</code>). At 5,000 items (e.g., 1,536 dims — roughly 3&times; the arithmetic of Demo 3&apos;s 20k &times; 128-dim scan), exact scan typically takes a few to a few dozen milliseconds; at low QPS that is often still acceptable, so always measure on your real database before building an ANN index! At 100,000–10,000,000 items, exact scan blows past your latency budget, so you build an <strong>ANN index</strong> (<strong>IVFFlat</strong> partitions vectors into <code>NLIST</code> centroid clusters and probes only the closest <code>nprobe</code> clusters; <strong>HNSW</strong> builds a multi-layer navigation graph) to trade a tiny 1–5% drop in recall for <strong>10&times;–50&times; faster queries</strong>.</li>
</ul>

<p><em>Want to go deep into embedding model benchmarks, chunking strategies, Prisma raw vector queries, cross-encoder reranking, and full LLM RAG pipelines?</em> Study the dedicated <a href="/courses/rag-vector-search">RAG, Embeddings &amp; Vector Search</a> course next — here we focus on the <strong>system-design trade-offs</strong>: index choice, RAM budget, latency vs. recall, and multi-tenant filtering.</p>

<h4>Comparing Vector Search Architectures (and pgvector vs. Dedicated Vector DB)</h4>
<table>
  <thead>
    <tr>
      <th>Approach</th>
      <th>How it works</th>
      <th>Memory &amp; Build cost</th>
      <th>Latency vs. Recall</th>
      <th>When to choose it</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Exact Brute-Force Scan</strong></td>
      <td>Computes cosine distance against every row (<code>O(N × D)</code>).</td>
      <td>Lowest RAM (raw vectors only); zero index build time.</td>
      <td><strong>100% recall</strong>; slow once <code>N &gt; 20k–50k</code> (especially with concurrent QPS).</td>
      <td>Small catalogs (&lt; 20k items, like <code>cuongthai.com</code> Stage 1) OR scanning inside a tiny pre-filtered tenant partition (~400 rows).</td>
    </tr>
    <tr>
      <td><strong>IVFFlat (Coarse Clusters)</strong></td>
      <td>Groups vectors into <code>lists</code> clusters (k-means); query scans only nearest <code>probes</code> clusters.</td>
      <td>Low RAM overhead; fast build; requires training data first and periodic rebuilds when distribution shifts.</td>
      <td>Tunable via <code>probes</code> (1 &rArr; fastest, lower recall; higher &rArr; near-exact).</td>
      <td>Tight RAM budgets where you can schedule offline rebuilds and want predictable memory usage.</td>
    </tr>
    <tr>
      <td><strong>HNSW (Multi-Layer Graph)</strong></td>
      <td>Hierarchical navigable small-world graph; starts at coarse top layer and zooms down to fine neighbors.</td>
      <td>Higher RAM (~<code>1.5×–2.0×</code> raw vectors — cut in half using <code>halfvec</code>); slower index build, supports incremental inserts.</td>
      <td><strong>Best latency-to-recall curve</strong> at high QPS; tunable via <code>hnsw.ef_search</code> (default <code>40</code> in <code>pgvector</code>).</td>
      <td>Online vector serving at 50k–5M+ items needing sub-10 ms p99 with &gt;95% recall.</td>
    </tr>
    <tr>
      <td><strong>PostgreSQL <code>pgvector</code> vs. Dedicated Vector DB</strong> (Qdrant / Milvus / Pinecone)</td>
      <td><code>pgvector</code> keeps vectors right next to ACID tables; dedicated Vector DBs shard horizontally across RAM nodes.</td>
      <td><code>pgvector</code>: zero extra service to operate (great up to ~1M–5M <code>halfvec</code> rows on one beefy replica). Dedicated: extra ops/cost, horizontal sharding.</td>
      <td>Dedicated engines excel at billion-scale distributed ANN + rich filtered HNSW; <code>pgvector</code> wins on ACID joins and simplicity.</td>
      <td>Stay on <strong><code>pgvector</code> + <code>halfvec</code></strong> until vector RAM or QPS crowds out your OLTP PostgreSQL; split out only at Stage 2/3.</td>
    </tr>
  </tbody>
</table>

<h4>Illustrative PostgreSQL <code>pgvector</code> + <code>halfvec</code> + Hybrid RRF Pattern</h4>
<p>Notice two critical <code>pgvector</code> production rules verified in the official <code>pgvector</code> documentation: (1) Using <code>halfvec(1536)</code> cuts storage and HNSW index size by <strong>50%</strong> compared to <code>vector(1536)</code> with minimal recall loss; (2) Your query operator <strong>must match</strong> the index operator class (<code>halfvec_cosine_ops</code> requires <code>&lt;=&gt;</code> — using Euclidean <code>&lt;-&gt;</code> silently bypasses the HNSW index and triggers a full table scan!). <em>(Illustrative SQL — not executed here because the authoring sandbox does not run PostgreSQL with the pgvector extension; the exact cosine math, IVF cluster probing, and pre-filter vs. post-filter behavior run live in Demo 3 below.)</em></p>

<pre><code class="language-sql"><span class="tok-comment">-- Illustrative pgvector DDL with halfvec (50% RAM savings) + HNSW cosine index</span>
CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE lesson_embeddings (
  lesson_id    TEXT PRIMARY KEY,
  tenant_id    TEXT NOT NULL DEFAULT 'public',
  content_hash TEXT NOT NULL,
  embedding    halfvec(1536) NOT NULL
);

CREATE INDEX idx_lesson_emb_hnsw
  ON lesson_embeddings
  USING hnsw (embedding halfvec_cosine_ops)
  WITH (m = 16, ef_construction = 64);

<span class="tok-comment">-- SET LOCAL only takes effect inside a transaction (outside BEGIN..COMMIT it emits a WARNING and is ignored!)</span>
BEGIN;
SET LOCAL hnsw.ef_search = 100;
<span class="tok-comment">-- On pgvector 0.8+, iterative scan is OFF by default; enable it when combining HNSW with selective WHERE filters:</span>
SET LOCAL hnsw.iterative_scan = strict_order; <span class="tok-comment">-- or relaxed_order (bounded by hnsw.max_scan_tuples)</span>

<span class="tok-comment">-- ALWAYS scope by tenant_id (use tenant_id IN ($3, 'public') if shared public docs are allowed)!</span>
<span class="tok-comment">-- Caution: filtering on an HNSW index can still return fewer than 30 rows if iterative_scan hits hnsw.max_scan_tuples</span>
<span class="tok-comment">-- (or is OFF) — see the Post-Filter pitfall right below for tenant partitioning &amp; small-tenant B-tree pre-filtering.</span>
SELECT lesson_id, 1 - (embedding &lt;=&gt; $1::halfvec(1536)) AS cosine_sim
FROM lesson_embeddings
WHERE lesson_id &lt;&gt; $2
  AND tenant_id = $3
ORDER BY embedding &lt;=&gt; $1::halfvec(1536)
LIMIT 30;
COMMIT;

<span class="tok-comment">-- Hybrid Reciprocal Rank Fusion (RRF, k = 60) merges Vector rank + Co-consumption rank
-- without struggling to calibrate different raw score scales:
--   rrf_score(item) = 1 / (60 + rank_vector) + 1 / (60 + rank_co_consumption)</span></code></pre>

<h4>Demo 3 (running live on Node.js): Cosine Formula Illustration + 20,000-Vector ANN Benchmark + Multi-Tenant Post-Filter Trap</h4>
<p>Demo 3 (<code>chay/sysd-10-2-goi-y/03-vector-search-bai-hoc-tuong-tu.mjs</code>) demonstrates three mechanisms with runnable code: (A) How the Cosine Similarity formula gives a high score to <code>sysd-9-2</code> and <code>pg-11-4</code> even with <strong>0 shared words</strong> using <strong>hand-authored 8-dimensional synthetic vectors</strong> (illustrating the math only — <em>not</em> empirical proof of a real embedding model&apos;s accuracy); (B) Measured <code>p50 / p95 / p99</code> latency and <code>Recall@10</code> of Exact Brute-Force vs. Coarse-Cluster IVF ANN across <code>20,000 &times; 128-dim Float32Array</code> synthetic vectors; and (C) What happens when a multi-tenant EduHive query post-filters an ANN Top-10 list for a single university occupying <code>1.79%</code> of the catalog:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-10-2-goi-y/03-vector-search-bai-hoc-tuong-tu.mjs (excerpt: IVF probe &amp; cosine dot)</span>
function dot(a, b) {
  let s = 0;
  for (let i = 0; i &lt; a.length; i++) s += a[i] * b[i];
  return s;
}
function ivfTopK(q, k, nprobe) {
  const cScores = centroids.map((cVec, c) =&gt; ({ c, s: dot(q, cVec) }));
  cScores.sort((a, b) =&gt; b.s - a.s);
  <span class="tok-comment">// Probe only the closest nprobe clusters instead of scanning all 20,000 vectors</span>
  for (let p = 0; p &lt; Math.min(nprobe, NLIST); p++) {
    for (const id of ivfLists[cScores[p].c]) { /* score dot(q, vectors[id]) */ }
  }
}</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1 — single run; exact millisecond timings vary by CPU and V8 JIT state). <strong>Important caveat on synthetic data:</strong> Part A uses <em>hand-authored 8-dim vectors</em> purely to illustrate the cosine formula (not a real embedding model). In Part B, the 20,000 synthetic vectors are generated around 64 preset centroids and IVF directly reuses those generating centroids (<strong>without running k-means</strong>), so measured <code>Recall@10</code> is cleaner/more optimistic than real embeddings, and <code>169.5 ms</code> is synthetic data generation + cluster assignment, <em>not</em> real IVFFlat k-means build time:</p>

<div class="out">=== PHAN A: MINH HOA CONG THUC COSINE (VECTOR 8 CHIEU GO TAY, 0 TU TRUNG) ===
Bai goc: [sysd-9-2] &quot;Chong ban trung ghe bang rang buoc duy nhat&quot;
  #1 [pg-11-4] cosine=0.996 | tu trung khop=0 | &quot;Khoa dong, lost update va deadlock&quot;
  #2 [sysd-8-3] cosine=0.957 | tu trung khop=0 | &quot;Idempotency key va giao dich lap&quot;
  #3 [rd-7-3] cosine=0.813 | tu trung khop=0 | &quot;Lua script nguyen tu trong Redis&quot;
  #4 [sysd-10-1] cosine=0.231 | tu trung khop=0 | &quot;Tim kiem va typeahead bang Edge N-gram&quot;

=== PHAN B: BENCHMARK EXACT SCAN vs IVF ANN (20,000 vector x 128 chieu, 64 cum, 200 truy van) ===
Sinh du lieu + gan cum vao tam co san (khong chay k-means): 169.5 ms | Bo nho Float32: 9.77 MB (vs halfvec f16: 4.88 MB)
Phuong phap        | Muc quet/req |   p50 (ms) |   p95 (ms) |   p99 (ms) | Recall@10 | Tang toc p95
----------------------------------------------------------------------------------------------------
Exact Brute-Force  |        20000 |      2.347 |      2.589 |      4.709 |    100.0% |         1.0x
IVF nprobe=1       |          312 |      0.104 |      0.157 |      0.198 |     92.7% |        16.4x
IVF nprobe=4       |         1250 |      0.288 |      0.396 |      0.435 |     97.4% |         6.5x
IVF nprobe=12      |         3750 |      0.846 |      1.221 |      1.396 |     99.4% |         2.1x

=== PHAN C: BAY POST-FILTER DA TRUONG (uni_42 chiem 358/20000 = 1.79% tai lieu) ===
Yeu cau: tra 5 tai lieu tuong tu CHI trong truong uni_42 (chay 50 truy van):
  1) Post-filter ngay tho (ANN Top-10 -&gt; WHERE tenant='uni_42'): TB 0.16/5 ket qua | Bi thieu/rong: 50/50 truy van (100%)!
  2) Pre-filter / Phan vung theo tenant_id='uni_42':             TB 5.00/5 ket qua | Lo du lieu truong khac: 0</div>

<p>Read Part B and Part C closely: on these 20,000 synthetic clustered vectors, probing just <code>4/64</code> clusters (<code>nprobe=4</code>) cuts scanned vectors by <code>16&times;</code>, speeds up p95 latency by <strong><code>6.5&times;</code></strong> (<code>2.589 ms &rarr; 0.396 ms</code>), and retains <strong><code>97.4%</code> Recall@10</strong> (real-world embeddings with trained k-means clusters typically see slightly lower recall for the same <code>nprobe</code>). Probing <code>12/64</code> clusters hits <strong><code>99.4%</code> Recall@10</strong> while still running <code>2.1&times;</code> faster than brute force. Meanwhile, Part C exposes one of the nastiest production bugs in vector search:</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — post-filtering an ANN Top-K query on a selective column like <code>tenant_id</code> or <code>course_access</code>.</strong> When a vector index first grabs the global Top-10 nearest neighbors and SQL applies <code>WHERE tenant_id = &apos;uni_42&apos;</code> <em>afterward</em>, a university holding <code>1.79%</code> of the catalog averages just <strong><code>0.16 / 5</code> results</strong> — starving <strong><code>50 / 50</code> queries (100%)</strong>! Fix it properly: (1) Partition the table or use per-tenant partial indexes / filtered vector search. In <code>pgvector</code> 0.8+, iterative index scan is <strong>OFF by default</strong> — you must explicitly enable it inside a transaction via <code>SET LOCAL hnsw.iterative_scan = strict_order</code> (or <code>relaxed_order</code>; IVFFlat uses <code>SET LOCAL ivfflat.iterative_scan = relaxed_order</code>), and even then scanning stops at <code>hnsw.max_scan_tuples</code> / <code>ivfflat.max_probes</code>, so very selective filters on huge tables can <em>still</em> return fewer rows than <code>LIMIT</code>! Alternatively, if a small tenant has only ~400 docs, a B-tree pre-filter on <code>tenant_id</code> + Exact Scan over those 400 rows finishes in <strong>sub-millisecond to a few milliseconds</strong> (400 &times; 1,536 dims &approx; 600k multiply-adds plus PostgreSQL row-fetch overhead) with 100% recall and zero leaks. (2) Always include <code>tenant_id</code> inside both the vector query predicate AND the Redis serving cache key (<code>rec:v2:uni_42:doc_17</code>).</p></div>

<h3>5. Attacker&apos;s angle &amp; real failure modes: co-occurrence poisoning, cross-tenant leaks, and embedding bill spikes</h3>

<p>Any system that learns automatically from user behavior or calls paid AI APIs is a prime target for abuse and silent failures:</p>
<ul>
  <li><strong>Attack 1 — Co-occurrence Poisoning (Shilling Attack):</strong> An attacker creates disposable accounts and scripts them to rapidly open your hottest lesson (<code>pg-11-2</code>) and then immediately open a spam or promotional target (<code>spam-999</code>) so the offline pipeline thinks &quot;everyone who reads MVCC also loves this spam course!&quot; Demo 2 Part C showed how <strong>90 crude fast-click bots (4s dwell)</strong> pushed <code>spam-999</code> to <strong><code>#4</code></strong> in Top-5 (and 200 bots push it to <code>#2</code>!). <strong>Important limitation:</strong> Demo 2&apos;s 3-layer filter only stops <em>crude</em> fast-click attacks — a smarter bot can simply sleep 60 seconds before firing the event, and if the backend trusts client-submitted <code>dwell_sec</code>, an attacker can forge <code>dwell_sec = 300</code> directly in the request body! <strong>Real production defense in depth</strong> requires: (1) <strong>Server-side timing &amp; verified completion</strong> (measure elapsed time from server-issued session tokens or require server-verified quiz/lab completion rather than trusting client <code>dwell_sec</code>); (2) <strong>Account trust weighting</strong> (enrolled/verified accounts, account age, <code>MIN_SUPPORT</code>, shrinkage) + per-user deduplication; and (3) <strong>Rate limiting &amp; coordinated-cluster anomaly detection</strong> (flagging sudden bursts of newly created accounts or shared IPs/ASNs co-visiting the same item pair before flipping <code>serving_pointer</code>).</li>
  <li><strong>Attack 2 — Cross-Tenant Vector Leakage (EduHive Multi-University Risk):</strong> If EduHive embeds private lab safety guides from 50 universities into one shared vector index and a developer forgets <code>WHERE tenant_id = currentUser.universityId</code> (or reuses a global Redis cache key <code>rec:v2:similar:doc_42</code> without <code>tenant_id</code>), University A&apos;s students suddenly see titles and links to University B&apos;s confidential lab protocols. Always enforce tenant scoping at <em>both</em> the database/vector filter layer and the serving cache key layer, and write an automated cross-tenant isolation test.</li>
  <li><strong>Attack 3 — Embedding Budget Exhaustion &amp; Environment Contamination:</strong> If user-generated content (comments, spam posts, or infinite edits) triggers synchronous embedding API calls without rate limits, debounce, or <code>content_hash</code> checks, a single script can burn through your monthly AI budget overnight. Remember the real operational safeguards of <code>cuongthai.com</code>: background AI batch jobs stay <strong>OFF by default</strong> unless explicitly enabled, every pipeline checks soft/hard daily spend ceilings, and test/dev runs use isolated sandbox stubs (never real production keys or buckets — a common way for teams to leak test files into production).</li>
</ul>

<h3>6. What if…? Four production failure playbooks and graceful degradation</h3>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">What if the 03:00 AM offline batch job crashes halfway or outputs empty neighbors?</div><div class="lz-nsub">Because the job writes to staging version <code>v2</code> and never overwrites <code>v1</code> in place, the <strong>Quality Gate</strong> catches low coverage (&lt; 95%), aborts before flipping <code>serving_pointer</code>, and fires an alert. Users continue seeing valid <code>v1</code> recommendations seamlessly (<em>stale-while-error</em>) while on-call engineers debug during working hours.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">What if the Vector DB or <code>pgvector</code> replica spikes past 80 ms during traffic peak?</div><div class="lz-nsub">Never let a &quot;Similar Lessons&quot; widget drag down the main lesson page! Wrap online vector lookups with a strict <strong>60–80 ms timeout + circuit breaker</strong>. When tripped, immediately return the precomputed Redis Top-K list (or static track-popular lessons) with <code>fallbackUsed: true</code> so main page p99 stays healthy.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">What if an instructor publishes a brand-new lesson at 14:00 right before class?</div><div class="lz-nsub">Waiting until the 03:00 AM batch leaves the new lesson with zero similar links all afternoon. Trigger a lightweight <strong>Nearline single-item job</strong> on publish: embed that 1 lesson (~200 ms), query the existing index for its Top-30 nearest neighbors, write them under the active version with tag <code>vector_coldstart</code>, and <strong>invalidate its Redis cache key</strong> (<code>DEL rec:{active_version}:{tenant}:{newId}</code>). Two extra rules keep it from breaking: (1) <strong>Reverse-edge visibility:</strong> also insert the new lesson as a reverse neighbor (<code>target_id = newId</code>) into its closest existing lessons&apos; lists (and invalidate their Redis keys) — or reserve an online exploration slot — otherwise nobody browsing existing pages will discover it; (2) <strong>Batch cutover safety:</strong> if an in-flight batch building <code>v2</code> took its snapshot before <code>14:00</code>, flipping <code>v1 &rarr; v2</code> will wipe out the new lab&apos;s recommendations unless the batch runs a <strong>delta backfill</strong> for items published after <code>T_snapshot</code> before/during cutover (or nearline dual-writes to both active and staging versions) and clears affected Redis keys.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">What if recommendations create a feedback loop (only the same 10 popular lessons ever get clicked)?</div><div class="lz-nsub">Pure co-consumption amplifies whatever is already popular because users can only click what you show them (<em>position bias / filter bubble</em>). Break the loop cleanly: cap <code>MAX_PER_COURSE = 2</code>, blend in content vector similarity (which does not depend on past clicks), and reserve 1 exploration slot (e.g., slot #5) for fresh or under-exposed high-vector items.</div></div></div>
</div>

<h3>7. How companies run it in production: 3-stage evolution, offline vs. online metrics, and rollback</h3>

<table>
  <thead>
    <tr>
      <th>Stage</th>
      <th>Recommended Architecture</th>
      <th>Key Metrics to Watch</th>
      <th>Trigger to Upgrade</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Stage 1 · Startup / Campus</strong><br />(<code>cuongthai.com</code>, EduHive: &lt; 50k items, single 6 GB VPS)</td>
      <td>Nightly Node.js/BullMQ batch computes Item-to-Item + <code>pgvector</code> <code>halfvec</code> cosine (exact scan or small HNSW) &rarr; writes versioned Top-30 table + Redis cache &rarr; online API filters seen/dismissed items.</td>
      <td>Serving p99 (&lt; 30 ms), cache hit rate (&gt; 70%), batch job duration &amp; coverage %, daily embedding spend ($).</td>
      <td>Catalog exceeds ~50k–100k items, batch job slows down OLTP primary, or product needs real-time personalized vector search per user session.</td>
    </tr>
    <tr>
      <td><strong>Stage 2 · Growth</strong><br />(50k–500k items, 20–200 QPS peak)</td>
      <td>Dedicated PostgreSQL read replica with <code>pgvector</code> HNSW (<code>halfvec</code>) or single-node Qdrant/Milvus + Nearline worker for instant new-item embedding and real-time exclusion sets + A/B model versioning.</td>
      <td>Offline <code>Recall@10</code> / <code>NDCG@10</code>, online CTR, <strong>lesson completion rate</strong> (not just clicks!), empty/fallback rate (&lt; 1%), nearline lag (&lt; 5s).</td>
      <td>Vector RAM exceeds single-node memory (~16–64 GB), QPS demands horizontal vector sharding, or multi-stage ML reranking is needed.</td>
    </tr>
    <tr>
      <td><strong>Stage 3 · Large Scale</strong><br />(1M+ items, 500+ QPS peak)</td>
      <td>Netflix-style 3-tier system: warehouse/Spark offline training &amp; two-tower embeddings &rarr; sharded HA Vector DB + nearline stream feature store &rarr; multi-stage candidate generation + online reranker + feature flags.</td>
      <td>End-to-end p99 (&lt; 100 ms), shadow-model drift, long-term retention / completion lift in A/B experiments, vector shard recall vs. tail latency.</td>
      <td>Multi-region serving cells and real-time contextual bandits.</td>
    </tr>
  </tbody>
</table>

<p><strong>Design doc, ADR, evaluation, load testing, and rollback checklist:</strong> Before asking for a separate Vector DB in a design review, write a short <strong>ADR (Architecture Decision Record)</strong> showing the exact Demo 1 math: <em>how many items &times; dimensions &times; 2 bytes (<code>halfvec</code>)</em>, whether a precomputed Top-30 table already solves 90% of use cases, and the monthly cost per million requests. Never judge a new recommendation model by offline <code>Recall@K</code> alone — offline metrics measure how well you predict <em>past</em> clicks (which suffer from position bias), so always gate launches with an <strong>online A/B test</strong> tracking a <em>quality metric</em> (such as <strong>lesson completion rate</strong> and <strong>dismiss rate</strong>, not raw clickbait CTR — remember Goodhart&apos;s Law from <a href="/courses/system-design/learn?lessonSlug=sysd-6-3-xep-hang">Lesson 6.3</a>). When load testing with <strong>k6</strong> (see <a href="/courses/performance-load-testing">Performance &amp; Load Testing</a>), replay realistic skewed item popularity (80/20 distribution) rather than uniform random IDs, and test the fallback path by injecting a 200 ms delay into the vector store. Finally, keep <code>model_version = v1</code> warm in both PostgreSQL and Redis for 24 hours after flipping <code>serving_pointer</code> to <code>v2</code> so rolling back a bad model is a single 1-millisecond pointer flip, never an emergency 2-hour re-run.</p>

<h3>8. What interviewers will ask</h3>

<ol>
  <li><strong>[Intern / Fresher] &quot;Why not just run a SQL <code>JOIN</code> on <code>user_events</code> every time a student opens a lesson to show &apos;Students who finished this also studied&apos;?&quot;</strong>
    <ul>
      <li><em>Model answer:</em> A live self-join over <code>user_events</code> scales with total historical interactions and runs repeatedly for the exact same popular lessons on every page load. Under concurrent traffic it exhausts PostgreSQL CPU and connection pools, hurting critical OLTP actions like login or lab booking. Because &quot;similar lessons&quot; do not need millisecond-fresh co-occurrence statistics, precomputing Top-30 neighbors offline in a batch job and caching them in Redis/PostgreSQL turns a heavy multi-second join into an <code>O(1)</code> sub-5 ms lookup.</li>
      <li><em>Follow-up &quot;why&quot;:</em> &quot;If it&apos;s precomputed last night, what if the student just finished lesson B five minutes ago?&quot; &rarr; That is why we separate <strong>candidate generation (offline, Top-30)</strong> from <strong>personal filtering (online)</strong>: the API reads Top-30 precomputed candidates and subtracts the student&apos;s real-time completed/dismissed set before returning Top-5.</li>
      <li><em>Common mistake:</em> Answering &quot;we need a neural network / Pinecone immediately&quot; instead of first explaining offline precomputation + online filtering.</li>
    </ul>
  </li>
  <li><strong>[Junior · 0–1 yr] &quot;We precomputed Top-5 similar lessons per item in Redis, but power users keep seeing only 1 or 2 cards — or sometimes an empty box. Why?&quot;</strong>
    <ul>
      <li><em>Model answer:</em> Classic <strong>under-fetching (no over-fetch margin)</strong>. Power users have already completed 3 or 4 of the Top-5 neighbors, or dismissed/archived items consume those slots. When the online filter removes them from a 5-item list, almost nothing remains. Fix: precompute and store <strong>Top-30</strong> candidates per item, filter seen/dismissed/archived items and enforce course diversity online, and attach a Cold-Start / popularity fallback ladder so the widget never renders fewer than 5 cards.</li>
      <li><em>Follow-up &quot;why&quot;:</em> &quot;Why not precompute a personalized Top-5 list for every <code>(user, item)</code> pair offline?&quot; &rarr; Combinatorial explosion! 150,000 users &times; 100,000 items = 15 billion pairs, most of which will never be viewed. Storing 100,000 item-level Top-30 lists + 150,000 small per-user exclusion sets is orders of magnitude smaller and reacts to completions in seconds.</li>
      <li><em>Common mistake:</em> Suggesting removing the &quot;already completed&quot; filter so the box stays full — recommending lessons the user just finished destroys trust immediately.</li>
    </ul>
  </li>
  <li><strong>[Mid · 1–3 yrs] &quot;Design &apos;Similar Lessons&apos; for 100,000 lessons where new lessons must get recommendations immediately and keyword search fails when titles use different wording. How do you combine vector search and co-consumption?&quot;</strong>
    <ul>
      <li><em>Model answer:</em> Use a <strong>hybrid offline + nearline architecture</strong>. Store <code>halfvec(1536)</code> embeddings in PostgreSQL <code>pgvector</code> with an HNSW cosine index (<code>~469 MB</code> RAM for 100k items — easily fits on one dedicated replica). Gate embedding calls by <code>content_hash</code> so only new/changed lessons incur API cost. Run a nightly batch job that computes shrinkage-adjusted Item-to-Item co-consumption + vector similarity, fuses them (weighted hybrid or Reciprocal Rank Fusion <code>1/(60+rank)</code>), checks Quality Gates, and atomically flips <code>serving_pointer</code>. When a brand-new lesson is published (Item Cold-Start), a nearline worker embeds that single item in &lt; 2s and writes its vector-only Top-30 neighbors immediately so it gets recommendations before receiving a single click.</li>
      <li><em>Follow-up &quot;why&quot;:</em> &quot;Why not drop collaborative filtering completely and use vector search alone?&quot; &rarr; Embeddings capture <em>textual topic similarity</em>, not <em>pedagogical progression</em> or <em>quality</em>. Two lessons might look textually similar while one is outdated or too advanced; real student completion patterns capture which next step actually helps learners succeed.</li>
      <li><em>Common mistake:</em> Running <code>ORDER BY embedding &lt;-&gt; $1</code> on a cosine-indexed column (operator mismatch silently disables the HNSW index!) or forgetting <code>content_hash</code> deduplication.</li>
    </ul>
  </li>
  <li><strong>[Senior · 3+ yrs] &quot;Our multi-tenant platform serves 50 universities from one vector index. Small universities (~1–2% of docs) complain their &apos;Similar Lab Guides&apos; box is almost always empty, AND one attacker tried to hijack our top course&apos;s recommendations with bots. Diagnose both and design the fix.&quot;</strong>
    <ul>
      <li><em>Model answer:</em> Problem 1 is <strong>ANN Post-Filter Starvation</strong>: the vector index fetches global Top-10 neighbors first, then filters <code>WHERE tenant_id = &apos;uni_42&apos;</code>; at 1–2% share, almost 0 of the Top-10 belong to that university (Demo 3 showed <code>0.16/5</code> average and 100% starved queries). Fix: use <strong>pre-filtering / tenant partitioning</strong> (per-tenant partition or partial index; for a small 400-doc tenant, B-tree pre-filter + exact cosine scan takes sub-millisecond to a few milliseconds with 100% recall, or explicitly enable iterative scans in <code>pgvector</code> 0.8+ via <code>SET LOCAL hnsw.iterative_scan = strict_order</code> / <code>relaxed_order</code> inside a transaction while watching <code>hnsw.max_scan_tuples</code>, or use tenant-aware payload indexes in Qdrant) AND include <code>tenant_id</code> in every Redis cache key to prevent cross-tenant leakage. Problem 2 is <strong>Co-occurrence Poisoning (Shilling)</strong>: defend beyond crude client-reported dwell gates by combining <strong>server-side timing / verified completion</strong>, account trust weighting + <code>MIN_SUPPORT</code> + shrinkage, per-user deduplication, <strong>rate limiting</strong>, and <strong>coordinated-cluster anomaly detection</strong> before flipping <code>serving_pointer</code>.</li>
      <li><em>Follow-up &quot;why&quot;:</em> &quot;What if one enterprise university grows to 200,000 private docs while 49 others have 500 docs each?&quot; &rarr; Use a <strong>tiered strategy</strong>: small tenants (&lt; 5,000 docs) use B-tree <code>tenant_id</code> pre-filter + exact scan (zero per-tenant HNSW overhead), while large tenants get their own partial HNSW index or dedicated partition/collection.</li>
      <li><em>Common mistake:</em> Simply raising global ANN <code>LIMIT</code> from 10 to 50 and hoping enough rows survive post-filtering — at 1% tenant share, even <code>LIMIT 50</code> still averages 0.5 hits and breaks unpredictably.</li>
    </ul>
  </li>
</ol>

<h3>9. Step-by-step hands-on run on your machine</h3>

<p>Requirements: <strong>Node.js 22.13+</strong> (<code>node:sqlite</code> runs without flags from Node 22.13 / 23.4; if you are on Node 22.5–22.12, pass <code>--experimental-sqlite</code>; the authoring machine runs Node v26.8.1). All 3 scripts use only built-in Node.js modules — zero <code>npm install</code>, zero Docker, zero network ports. From the project root directory, run:</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Estimation sheet: online brute-force vs offline precompute, vector RAM (f32/halfvec/HNSW), cost</span>
node chay/sysd-10-2-goi-y/01-uoc-luong-goi-y-va-vector.mjs

<span class="tok-comment"># 2. Full Offline -&gt; Atomic Swap -&gt; Online Over-fetch + Cold-Start + Poisoning defense on node:sqlite</span>
node chay/sysd-10-2-goi-y/02-pipeline-offline-online-sqlite.mjs

<span class="tok-comment"># 3. Vector search benchmark: 0-keyword semantic match, Exact vs IVF ANN (20k vectors), Post-filter trap</span>
node chay/sysd-10-2-goi-y/03-vector-search-bai-hoc-tuong-tu.mjs</code></pre>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li><strong>Model a 3,072-dim embedding upgrade at 5M DAU and 2M items:</strong> Run <code>EMBED_DIM=3072 REC_CACHE_HIT_PCT=85 LARGE_DAU=5000000 LARGE_ITEMS=2000000 node chay/sysd-10-2-goi-y/01-uoc-luong-goi-y-va-vector.mjs</code>. Verify that doubling dimensions + doubling catalog size pushes raw <code>float32</code> vector RAM to <strong><code>22.89 GB</code></strong> (and <code>HNSW f16</code> to <strong><code>18.31 GB</code></strong>), whereas the raw binary Top-30 payload lower bound stays at <strong><code>915.5 MB</code></strong> (keeping in mind real PostgreSQL rows + indexes + 2 versions will be several times larger — tens of GB at 2M items!). Also verify that <code>PA3</code> ($950/mo) drops to <strong><code>$0.63 / 1M requests</code></strong> while online brute-force reaches <code>35,555,555.6 MFLOP/s</code>.</li>
  <li><strong>Escalate the fast-click shilling attack to 200 bots, tighten diversity, and trigger a real Quality Gate failure:</strong> Run <code>BOT_ACCOUNTS=200 MAX_PER_COURSE=1 MIN_SUPPORT=5 node chay/sysd-10-2-goi-y/02-pipeline-offline-online-sqlite.mjs</code>. Confirm that without defense, <code>spam-999</code> climbs all the way to <strong><code>#2</code></strong> (<code>co=0.878</code>, beating <code>pg-11-4</code>!), while the 3-layer defense drops <strong><code>400</code></strong> fast-click events and removes <code>spam-999</code> from this crude bot batch — and <code>MAX_PER_COURSE=1</code> spreads <code>khanh</code>&apos;s 5 recommendations across <strong>5 distinct courses</strong> (<code>postgresql</code>, <code>system-design</code>, <code>api-design</code>, <code>nodejs</code>, <code>redis</code>). Then run <code>MIN_SUPPORT=50 node chay/sysd-10-2-goi-y/02-pipeline-offline-online-sqlite.mjs</code> and confirm the Quality Gate genuinely throws <code>QUALITY_GATE_FAILED: warmCoPct=23.1%</code> and aborts the pointer swap!</li>
  <li><strong>Double the vector catalog to 40,000 items with a 1% university tenant:</strong> Run <code>CATALOG_SIZE=40000 NLIST=100 TENANT_SHARE_PCT=1 node chay/sysd-10-2-goi-y/03-vector-search-bai-hoc-tuong-tu.mjs</code>. Observe Float32 memory doubling to <code>19.53 MB</code> (vs. <code>9.77 MB</code> <code>halfvec</code>), <code>IVF nprobe=1</code> accelerating p95 by ~<code>20×+</code> (~<code>89.9%</code> Recall@10) and <code>nprobe=4</code> reaching <strong><code>96.1%</code> Recall@10</strong> at ~<code>9×</code> speedup (exact ms depend on your CPU), while naive post-filtering on the <code>1.08%</code> tenant collapses to just <strong><code>0.10 / 5</code></strong> results (<code>50/50</code> queries starved) vs. <strong><code>5.00 / 5</code></strong> with <code>0</code> leaks under pre-filtering.</li>
  <li><strong>LabFlow design self-check for Chapter 13 (write your answer first, then use the hints):</strong> On <strong>LabFlow</strong> (50 universities, ~80,000 lab manuals and equipment guides), you need a &quot;Similar Lab Guides&quot; sidebar that: (a) works immediately when a lecturer uploads a new manual 10 minutes before class, (b) never shows University B&apos;s internal manual to University A, (c) never recommends a guide the student just completed, and (d) fits safely on Stage 1 infrastructure without surprise AI bills. Specify your offline/nearline split, vector storage choice, tenant filter placement, and cost guardrail.</li>
</ol>
<p><strong>Hints for item 4.</strong> LabFlow is your own design, so there is no answer key here. Open one hint at a time, and only when you are stuck.</p>
<details><summary><strong>Hint 1 of 3 — how to think</strong></summary>
<ul>
  <li>Split the work by speed: what can wait until night, what must happen within minutes of an upload, what must happen on every request?</li>
  <li>Requirement (a) breaks a nightly-only design. Which small job would fix it without recomputing everything?</li>
  <li>For (b), compare filtering before and after the nearest-neighbour search. Look at what happened to the 1% university in Demo 3.</li>
  <li>For (d), what stops the same manual from being embedded twice, and what stops the bill from growing past your limit?</li>
</ul>
</details>
<details><summary><strong>Hint 2 of 3 — lessons to reread</strong></summary>
<p><a href="/courses/system-design/learn?lessonSlug=sysd-10-2-goi-y">Demos 2 and 3 of this lesson</a> (quality gate, pre-filter vs post-filter); <a href="/courses/system-design/learn?lessonSlug=sysd-3-3-hang-doi">Lesson 3.3</a> (background jobs); <a href="/courses/system-design/learn?lessonSlug=sysd-10-4-lab">Lab 10.4</a> (a complete worked case: SkillArena).</p>
</details>
<details><summary><strong>Hint 3 of 3 — blank frame to fill in</strong></summary>
<table>
  <thead><tr><th>Requirement</th><th>Runs when (night / minutes / each request)</th><th>What you store</th><th>How you prove it works</th></tr></thead>
  <tbody>
    <tr><td>(a) new manual 10 minutes before class</td><td>…</td><td>…</td><td>…</td></tr>
    <tr><td>(b) no leak between universities</td><td>…</td><td>…</td><td>…</td></tr>
    <tr><td>(c) hide finished guides</td><td>…</td><td>…</td><td>…</td></tr>
    <tr><td>(d) no surprise bill</td><td>…</td><td>…</td><td>…</td></tr>
  </tbody>
</table>
</details>
<p><strong>Done when:</strong> All 3 scripts exit with code <code>0</code> under default and valid override variables, <code>MIN_SUPPORT=50</code> triggers <code>QUALITY_GATE_FAILED</code> in Demo 2, Demo 2 shows <code>spam-999</code> removed from the fast-click bot batch under <code>v4_defended</code> and <code>5/5</code> results with Over-fetch, Demo 3 shows the speed-vs-recall curve and <code>0</code> cross-tenant leaks, and every row of your LabFlow table has a time, a store and a test.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Offline / Nearline / Online Tiers</span><span class="v">The 3-tier recommendation split (Netflix 2013): heavy batch precomputation offline, fast event-driven updates nearline, and sub-50 ms lookup + filtering online.</span></div>
  <div class="kv"><span class="k">Item-to-Item Collaborative Filtering</span><span class="v">Precomputing similarity between items based on shared user interactions (Amazon 2003) so online serving cost depends only on a user&apos;s few recent items, not total users.</span></div>
  <div class="kv"><span class="k">Atomic Serving Pointer Swap</span><span class="v">Writing a complete new recommendation snapshot into version <code>v2</code>, passing automated Quality Gates, and flipping one pointer <code>v1 → v2</code> with zero downtime and 1-second rollback.</span></div>
  <div class="kv"><span class="k">Over-Fetch + Online Post-Filter</span><span class="v">Storing Top-30 candidates instead of Top-5 so real-time removal of completed, dismissed, or archived items still leaves a full, diverse set of 5 cards.</span></div>
  <div class="kv"><span class="k">Embedding &amp; Cosine Similarity</span><span class="v">Mapping text into a coordinate vector of meaning and measuring directional closeness (plain dot product for L2-normalized vectors) even with zero shared keywords.</span></div>
  <div class="kv"><span class="k">ANN (IVFFlat / HNSW) &amp; Recall@K</span><span class="v">Approximate Nearest Neighbor indexes that search a fraction of vectors for 10×–50× lower latency while measuring accuracy via Recall@K (overlap with exact brute-force Top-K).</span></div>
  <div class="kv"><span class="k">Post-Filter Starvation</span><span class="v">When an ANN index retrieves global Top-K items before applying a selective filter like <code>tenant_id</code>, leaving nearly empty results (fixed via pre-filtering, partitioning, or iterative scans).</span></div>
  <div class="kv"><span class="k">Content-Hash Gating</span><span class="v">Storing a SHA-256 hash of each item&apos;s text + model version so batch pipelines re-embed only modified items, preventing runaway API spend.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Precompute heavy work offline; keep online serving <code>O(1)</code>:</strong> Demo 1 showed naive online brute-force scanning grows as <code>QPS &times; N &times; D</code> (reaching <strong><code>3.56 TFLOP/s</code></strong> at 2M DAU / 1M items), whereas precomputing Top-30 neighbors with 70% cache hit drops origin work to <strong><code>10,417 cmp/s</code></strong>. The raw binary Top-30 payload lower bound is <strong><code>457.8 MB</code></strong> at 1M items (<code>2.3 MB</code> at 5k items), while real PostgreSQL storage (headers, <code>TEXT</code> columns, indexes, 2 versions) or Redis JSON runs a few hundred bytes per pair (tens of MB at 5k items; several to tens of GB at 1M items — check with <code>pg_total_relation_size</code>).</li>
  <li><strong>Always version snapshots, run a Quality Gate, and swap atomically:</strong> Never overwrite live recommendations row by row. Build <code>v2</code> off to the side, verify real quality gates (coverage, 0 archived targets, warm <code>co_score</code> coverage, score spread, and drift vs. <code>v1</code>), backfill nearline items published after <code>T_snapshot</code>, flip <code>serving_pointer: v1 &rarr; v2</code> atomically, and keep <code>v1</code> warm for 1-second rollback.</li>
  <li><strong>Over-fetch Top-30 and filter real-time exclusions online:</strong> Demo 2 proved storing only Top-5 leaves active learners with <code>2/5</code> cards after removing completed, dismissed, and archived lessons; over-fetching Top-15/Top-30 + enforcing <code>MAX_PER_COURSE</code> + a Cold-Start fallback ladder guarantees full, fresh results every time.</li>
  <li><strong>Pair Co-consumption with Vector Search (and use <code>halfvec</code>):</strong> Cosine Similarity conceptually connects semantically related lessons even with <strong>0 shared words</strong> (illustrated with hand-crafted 8-dim synthetic vectors in Demo 3 Part A to explain the formula — not proof of a real embedding model&apos;s quality) and helps solve Item Cold-Start; <code>halfvec</code> cuts vector RAM 50%, and probing <code>4/64</code> IVF clusters on synthetic preset-centroid data delivered <strong><code>6.5&times;</code> faster p95</strong> at <strong><code>97.4%</code> Recall@10</strong> (real trained k-means IVFFlat recall is typically lower).</li>
  <li><strong>Never post-filter selective tenants on a global ANN Top-K list — and harden against bots beyond client dwell checks:</strong> Demo 3 proved naive post-filtering starved <code>50/50</code> queries (<code>0.16/5</code> hits) on a <code>1.79%</code> tenant (fix via tenant partitioning, small-tenant B-tree pre-filter + exact scan, or explicitly enabled <code>hnsw.iterative_scan</code> + tenant-scoped cache keys), while Demo 2&apos;s 3-layer gate stops crude 4s fast-click bots — production defense also requires server-side dwell/completion verification, trust weighting, rate limits, and coordinated-cluster anomaly detection.</li>
  <li><strong>Keep learning across the map:</strong> Go deep into chunking, embedding models, HNSW tuning, and RAG pipelines in <a href="/courses/rag-vector-search">RAG, Embeddings &amp; Vector Search</a> — and next in this course, <a href="/courses/system-design/learn?lessonSlug=sysd-10-3-bang-xep-hang">Lesson 10.3</a> designs real-time leaderboards and approximate counters with Redis Sorted Sets and HyperLogLog.</li>
</ul>

<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Official Documentation — Indexes, Partitioning &amp; Extensions</span><span class="lc-sub">Reference for ACID serving tables, partial indexes, tenant partitioning, and extending PostgreSQL with vector workloads.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation — Caching, Sets &amp; Sorted Sets</span><span class="lc-sub">Reference for versioned Top-K serving caches, per-user nearline exclusion sets, and TTL strategies.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Site Reliability Engineering (Google SRE Book)</span><span class="lc-sub">Guidance on tail-latency SLOs, circuit breakers, and graceful degradation when secondary services like recommendation engines time out.</span></span>
</a>
<a class="link-card" href="https://github.com/donnemartin/system-design-primer" target="_blank" rel="noopener">
  <span class="lc-ico">🗺️</span>
  <span class="lc-body"><span class="lc-title">The System Design Primer (GitHub)</span><span class="lc-sub">Open reference on read-heavy serving caches, offline precomputation trade-offs, and back-of-the-envelope capacity planning.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API — node:sqlite, node:crypto &amp; node:perf_hooks</span><span class="lc-sub">Reference for built-in <code>DatabaseSync</code>, SHA-256 content hashing, and high-resolution <code>performance.now()</code> benchmarking used in Demos 1–3.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 10 · Bài 10.2 · Case study: tìm kiếm, gợi ý và bảng xếp hạng</span>
<h2>Hệ thống gợi ý thực chiến: pipeline offline, tráo phiên bản nguyên tử và vector search cho &quot;bài học tương tự&quot;</h2>
<p class="lead">Ở <a href="/courses/system-design/learn?lessonSlug=sysd-10-1-tim-kiem">Bài 10.1</a>, người dùng nói thẳng họ muốn gì bằng cách gõ từ khoá. Với một <strong>hệ thống gợi ý</strong> (<em>recommendation system</em>), người dùng không gõ gì cả — họ chỉ vừa đọc xong một bài học hay mở trang một thiết bị phòng lab, và backend của bạn có <strong>dưới 50–100 ms</strong> để trả lời: <em>&quot;5 bài học hoặc tài liệu hướng dẫn hữu ích nhất họ nên đọc tiếp là gì?&quot;</em> Nếu bạn cố so sánh một bài với hàng trăm nghìn bài khác ngay trong lúc HTTP request đang chạy, CPU sẽ quá tải ngay lập tức. Trong bài này, bạn sẽ ước lượng tải tính toán, RAM cho vector (<code>float32</code> vs <code>halfvec</code> vs bảng Top-K tính trước) và chi phí embedding bằng mã chạy thật; tự dựng trọn vẹn luồng <strong>Pipeline Offline → Cổng băm nội dung (Content-Hash Gate) → Cổng kiểm chất lượng (Quality Gate) → Tráo phiên bản nguyên tử → Phục vụ Online có Over-Fetch + Lọc thời gian thực</strong> trên <code>node:sqlite</code> (kèm phòng thủ chống đầu độc gợi ý); và đo thật <strong>Quét chính xác (Exact Brute-Force) vs Chỉ mục ANN phân cụm (IVF)</strong> trên 20.000 vector cùng cái bẫy post-filter đa trường.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/api-design/learn?lessonSlug=api-9-1-server-cache">API &amp; System Design — 9.2 Cache phía server bằng Redis</a>, <a href="/courses/api-design/learn?lessonSlug=api-10-1-worker">API &amp; System Design — 10.2 Hàng đợi và worker</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-2-bullmq-co-ban">Node.js — 13.2 BullMQ: Queue, Worker và job</a> và <a href="/courses/redis/learn?lessonSlug=rd-4-4-zset-thuc-te">Redis — 4.4 Sorted Set trong thực tế</a>: cách dùng khoá cache Redis, hàng đợi việc nền và Sorted Set riêng lẻ. Bài này <strong>KHÔNG</strong> giảng lại cách cài cache-aside hay tạo job BullMQ cơ bản.</p></div>

<p>Bài này nằm ở trung tâm Chương 10. Khác với <a href="/courses/system-design/learn?lessonSlug=sysd-6-3-xep-hang">Bài 6.3</a> vốn xếp hạng bài đăng từ người bạn <em>đã theo dõi</em> trên bảng tin (Wilson score, suy giảm thời gian, session cursor), bài này tập trung trọn vẹn vào <strong>khám phá mục mới trên toàn kho nội dung và gợi ý mục-tới-mục</strong> — tách pipeline tính nặng offline khỏi đường phục vụ online nhanh, tráo mô hình nguyên tử, xử lý khởi đầu lạnh (cold start) và tìm kiếm tương đồng bằng vector. Kế tiếp, <a href="/courses/system-design/learn?lessonSlug=sysd-10-3-bang-xep-hang">Bài 10.3</a> thiết kế bảng xếp hạng và bộ đếm thời gian thực (Redis Sorted Set, HyperLogLog, gom lô trước khi ghi CSDL), và <a href="/courses/system-design/learn?lessonSlug=sysd-10-4-lab">Bài 10.4</a> ghép cả tìm kiếm, gợi ý và bảng xếp hạng trong bài lab chương. Phần chuyên sâu về chia đoạn tài liệu (chunking), chọn model embedding, tinh chỉnh HNSW/IVFFlat trong Prisma/PostgreSQL, rerank bằng cross-encoder và trích dẫn RAG sẽ học kỹ ở khoá <a href="/courses/rag-vector-search">RAG, Embeddings &amp; Vector Search</a> (còn toán huấn luyện mô hình học kỹ ở khoá <a href="/courses/machine-learning">Machine Learning Fundamentals</a> và pipeline ETL dữ liệu lớn ở khoá <a href="/courses/data-engineering">Data Engineering</a>).</p>

<p><em>EduHive trong bài này là một nền tảng học tập hư cấu cho 50 trường. Đây là ví dụ làm mẫu, các con số của nó là giả định. Còn LabFlow, dự án cuối khoá của bạn, chỉ có yêu cầu và gợi ý để bạn tự thiết kế. Lượng dùng của <code>cuongthai.com</code> trong các bảng cũng là giả định, không phải số đo.</em></p>

<h3>1. Vì sao không thể tính gợi ý từ đầu trong lúc người dùng đang đợi? (và kiến trúc 3 tầng)</h3>

<p>Khi một bạn dev backend mới làm hộp &quot;Bài học tương tự&quot; lần đầu, cách dễ nghĩ ra nhất là viết thẳng một câu SQL <code>JOIN</code> ngay trong route Express: <em>&quot;Tìm tất cả sinh viên đã học xong bài X, đếm xem họ còn học xong những bài nào khác, sắp xếp giảm dần, lấy Top 5.&quot;</em> Với 200 sinh viên, câu SQL chạy trong 12 ms — nhìn có vẻ ổn. Nhưng tới 150.000 người học và hàng triệu dòng lịch sử <code>user_events</code>, mỗi lượt mở trang sẽ kích hoạt một phép tự ghép (self-join) khổng lồ trên bảng sự kiện: ngốn sạch bộ đệm RAM, đẩy CPU PostgreSQL lên 100% và làm nghẽn cả luồng đăng nhập lẫn đặt phòng lab đang dùng chung pool kết nối (như định luật Little ở <a href="/courses/system-design/learn?lessonSlug=sysd-1-2-nut-that">Bài 1.2</a>). Tệ hơn, nếu bạn tính độ tương đồng vector nhiều chiều trên 100.000 bài ngay trong lúc người dùng đợi HTTP response, riêng phép nhân cộng số thực đã đòi hàng chục tỉ phép tính mỗi giây.</p>

<p>Hai cột mốc kỹ thuật kinh điển đã giải quyết đúng bức tường mở rộng này và vẫn là khung xương của hệ thống gợi ý hiện đại:</p>
<ul>
  <li><strong>Lọc cộng tác mục-tới-mục của Amazon (<em>Item-to-Item Collaborative Filtering</em> — Greg Linden, Brent Smith và Jeremy York, tạp chí <em>IEEE Internet Computing</em>, năm 2003):</strong> Cách cũ là tìm &quot;người giống bạn&quot; (user-to-user) — phải quét hàng triệu khách hàng ngay lúc tải trang nên chậm dần khi người dùng tăng. Amazon lật ngược trục tính toán: tính trước một <strong>bảng các món tương tự nhau ở chế độ offline</strong> (món nào hay được mua cùng nhau). Khi người dùng mở trang, tầng online chỉ cần tra vài món khách vừa mua/xem rồi gộp danh sách hàng xóm đã tính sẵn — chi phí lúc phục vụ không còn phụ thuộc vào tổng số người dùng hay kích thước kho hàng.</li>
  <li><strong>Kiến trúc cá nhân hoá 3 tầng của Netflix (Xavier Amatriain và Justin Basilico — Netflix TechBlog, ngày 27/03/2013):</strong> Chia rõ hệ thống gợi ý thành 3 tầng: <strong>Offline</strong> (tính nặng theo lô ban đêm/hàng giờ trên lịch sử dài hạn), <strong>Nearline</strong> (gần thời gian thực — xử lý sự kiện mới trong vài giây khi người dùng vừa xem xong hoặc bấm ẩn một mục) và <strong>Online</strong> (phục vụ trực tiếp dưới vài chục mili-giây bằng cách đọc kết quả tính trước, lọc theo ngữ cảnh hiện tại và trả về).</li>
</ul>

<p><strong>Bốn liên tưởng đời thường để nhớ ngay cách hệ thống gợi ý vận hành:</strong></p>
<ul>
  <li><strong>Tính trước Offline + Phục vụ Online = Chuẩn bị sẵn nguyên liệu ở bếp phở (<em>mise en place</em>) vs ninh xương từ đầu khi khách mới ngồi xuống bàn:</strong> Quán phở đông khách ninh nồi nước dùng suốt 8 tiếng từ đêm trước (Offline), thái sẵn thịt và rau để sẵn trong tủ mát ngay quầy (Serving Store — kho phục vụ), rồi lúc khách gọi &quot;tô tái không hành&quot; thì chan bát trong 45 giây (Online Post-Filter — lọc trực tiếp lúc phục vụ). Nếu có khách mới bắt đầu bắc nồi ninh xương thì cả quán ngồi nhìn nhau đói meo.</li>
  <li><strong>Embedding &amp; Vector Search = Gắn toạ độ GPS theo ý nghĩa cho từng cuốn sách thay vì xếp theo bảng chữ cái:</strong> Hai bài học tên là <em>&quot;Chống bán trùng ghế bằng ràng buộc duy nhất&quot;</em> và <em>&quot;Khoá dòng, lost update và deadlock&quot;</em> không trùng lấy một chữ nào, nên tìm theo từ khoá sẽ bỏ sót. Mô hình embedding (<em>nhúng ngữ nghĩa</em>) biến nội dung mỗi bài thành một toạ độ số sao cho bài cùng bản chất nằm sát nhau — y như hai quán cà phê ở cùng ngã tư có toạ độ GPS gần nhau dù tên quán không chung chữ cái nào.</li>
  <li><strong>Chỉ mục ANN (IVF / HNSW — tìm hàng xóm gần đúng) = Đi đường cao tốc về đúng quận rồi mới rà từng số nhà:</strong> Muốn tìm quán cà phê gần nhất bằng cách đo khoảng cách tới cả 1 triệu căn nhà trong thành phố (Exact Brute-Force — quét toàn bộ) thì chắc chắn đúng 100% nhưng mất hàng tiếng. Thay vào đó, bạn nhảy thẳng tới 4 phường gần nhất (cụm IVF / tầng trên của đồ thị HNSW) rồi chỉ rà nhà trong 4 phường đó — nhanh hơn 10×–20× mà vẫn tìm đúng khoảng 95–99% Top-10 thật.</li>
  <li><strong>Tráo con trỏ phiên bản nguyên tử (<em>Atomic Version Pointer Swap</em>) = In sẵn bảng thực đơn tuần mới trong bếp rồi treo thay bảng cũ trong đúng 1 giây:</strong> Bạn không bao giờ vừa xoá từng dòng vừa viết lại ngay trên bảng thực đơn đang treo ngoài cửa (khách nhìn thấy nửa cũ nửa mới, hoặc máy in kẹt giữa chừng thì bảng trắng trơn). Bạn làm xong hoàn chỉnh bản <code>v2</code> ở hậu trường, kiểm tra không thiếu món nào, rồi đổi đúng một con trỏ <code>v1 → v2</code> trong tích tắc.</li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Pipeline Offline (tính bằng phút / giờ)</span><span class="lz-v">Worker chạy nền đọc lịch sử tương tác và văn bản bài học từ bản sao đọc (read replica) hoặc kho dữ liệu. Kiểm <code>content_hash</code> để chỉ nhúng vector các bài có thay đổi, tính đồng xuất hiện mục-tới-mục + Top-K hàng xóm vector, đi qua <strong>Cổng kiểm chất lượng (Quality Gate)</strong>, ghi vào phân vùng <code>model_version</code> mới rồi lật nguyên tử <code>serving_pointer</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Tầng Nearline (tính bằng giây)</span><span class="lz-v">Các consumer hàng đợi nhẹ phản ứng ngay trong vài giây khi sinh viên vừa hoàn thành hay bấm &quot;Không quan tâm&quot; một bài, khi quản trị viên ẩn (archive) một bài, hoặc khi có bài học mới tinh vừa xuất bản (nhúng lẻ 1 bài và tìm hàng xóm vector ngay để bài mới có gợi ý liền thay vì đợi tới 3 giờ sáng).</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Đường phục vụ Online (&lt; 50 ms p99)</span><span class="lz-v">API không trạng thái đọc sẵn danh sách <strong>Over-fetch Top-30</strong> (lấy dư 30 ứng viên) từ kho phục vụ Redis / PostgreSQL, trừ đi tập loại trừ nearline (đã học, vừa ẩn, đã lưu trữ, khác trường), áp luật nghiệp vụ (tối đa 2 bài cùng khoá + 1 ô khám phá) và rơi về dự phòng sạch sẽ khi gặp cold start hay quá giờ.</span></div>
</div>

<div class="note-ct"><p><strong>Ràng buộc thực tế từ <code>cuongthai.com</code> và EduHive:</strong> Ba sự thật vận hành của chính <code>cuongthai.com</code> quyết định thẳng cách thiết kế gợi ý ở Giai đoạn 1: (1) Production chạy trên <strong>một VPS duy nhất 6 GB RAM</strong> gánh cả Next.js, Express, PostgreSQL, Redis và nginx — tiến trình nặng từng bị hệ điều hành giết vì hết RAM (<code>Exited (137)</code>). Dựng thêm một cụm Vector DB riêng ngốn vài GB RAM ngay trên VPS đó sẽ làm chết dây chuyền; ngược lại, tính trước Top-30 bài tương tự ở chế độ offline và lưu bảng phục vụ trong PostgreSQL/Redis vừa nhẹ vừa an toàn — cận dưới payload nhị phân thô chỉ <strong>2,3 MB</strong> (16 B/cặp), và ngay cả khi tính đủ header dòng PostgreSQL, các cột <code>TEXT</code>, hai chỉ mục B-tree và 2 phiên bản chạy song song (cỡ vài trăm byte mỗi cặp, tức vài chục MB ở 5.000 bài — đo thật bằng <code>pg_total_relation_size(&apos;item_neighbors&apos;)</code>), vẫn nằm gọn trong giới hạn 6 GB RAM. (2) <strong>Cloudflare cắt mọi HTTP request chạy quá ~100–125 giây (lỗi HTTP 524)</strong> — job nhúng vector và tính hàng xóm <em>bắt buộc</em> chạy ở worker nền, không bao giờ gắn sau một nút bấm HTTP chờ đồng bộ. (3) Các việc AI chạy nền trên <code>cuongthai.com</code> luôn <strong>mặc định TẮT</strong> và có trần tiền mềm/cứng theo ngày — do đó mọi pipeline embedding <em>bắt buộc</em> có chốt <code>content_hash</code> để bài học không sửa thì tuyệt đối không gọi lại API tính tiền.</p></div>

<h3>2. Con số trước, sơ đồ sau: tải tính toán, RAM vector và chi phí embedding</h3>

<p>Đừng bao giờ chọn giữa &quot;tính online&quot;, &quot;<code>pgvector</code>&quot; và &quot;Vector DB chuyên dụng&quot; theo cảm tính. Hãy đưa giả định rõ ràng vào mã để tự kiểm và tự thay số. Demo 1 (<code>chay/sysd-10-2-goi-y/01-uoc-luong-goi-y-va-vector.mjs</code>) đặt lên bàn cân ba quy mô giả định — <code>cuongthai.com / EduHive</code> (5.000 DAU, 5.000 bài), nền tảng LMS/EdTech quy mô vừa (150.000 DAU, 100.000 bài) và nền tảng nội dung lớn (2 triệu DAU, 1 triệu bài) — trên 4 trục: phép tính lúc đỉnh, RAM cho vector, tiền gọi API embedding và chi phí hạ tầng trên mỗi 1 triệu lượt gợi ý:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-10-2-goi-y/01-uoc-luong-goi-y-va-vector.mjs (trích: tải tính toán, RAM vector &amp; chi phí)</span>
const dailyReqs = sc.dau * sc.viewsPerDau;
const peakQps = (dailyReqs / 86_400) * PEAK_MULT;
const originQps = peakQps * (1 - REC_CACHE_HIT_PCT / 100);
<span class="tok-comment">// Quét toàn bộ online: mỗi request đỉnh nhân N mục x 2*DIM phép tính (nhân + cộng)</span>
const bruteMflops = (peakQps * sc.items * 2 * EMBED_DIM) / 1e6;
<span class="tok-comment">// Tính trước offline: 1 lần tra khoá O(1) + lọc Top-K ứng viên</span>
const precomputeOps = originQps * TOP_K_STORE;

<span class="tok-comment">// RAM vector: float32 (4 B/chiều) vs halfvec float16 (2 B/chiều) vs HNSW vs cận dưới payload Top-K thô</span>
const f32Bytes = sc.items * EMBED_DIM * 4;
const f16Bytes = sc.items * EMBED_DIM * 2;
const hnswF16Bytes = f16Bytes * HNSW_OVERHEAD_MULT;
<span class="tok-comment">// Cận dưới payload nhị phân thô (16 B/cặp); bảng PostgreSQL + index + 2 phiên bản hoặc JSON Redis lớn hơn nhiều</span>
const topKBytes = sc.items * TOP_K_STORE * 16;</code></pre>

<p>Output chạy thật trên máy soạn (macOS arm64, Node v26.8.1 — mọi hệ số và đơn giá đều là giả định mô hình ước lượng công khai để bạn tự đổi trong Thực hành 1):</p>

<div class="out">=== PHAN A: QPS GOI Y &amp; SO PHEP TINH: ONLINE BRUTE-FORCE vs OFFLINE PRECOMPUTE ===
Gia dinh: Dinh = 5x TB | Dim = 1536 | Cache hit = 70% | Luu san Top-30/muc
Kich ban                  | Dinh req/s |  Ve goc/s | Brute-force MFLOP/s | Precompute O(1)
------------------------------------------------------------------------------------------
cuongthai.com / EduHive   |        1.7 |       0.5 |                26.7 |        16 cmp/s
LMS / EdTech quy mo vua   |       69.4 |      20.8 |            21,333.3 |       625 cmp/s
Nen tang noi dung lon     |    1,157.4 |     347.2 |         3,555,555.6 |    10,417 cmp/s

=== PHAN B: BO NHO VECTOR (float32 vs halfvec vs HNSW) &amp; CAN DUOI PAYLOAD TOP-K ===
Gia dinh: Dim = 1536 | float32 = 6144 B/muc | halfvec = 3072 B/muc | HNSW = 1.6x | Top-30 payload tho = 480 B/muc (16 B/cap nhi phan, chua gom header PG/TEXT/index/2 ban)
Kich ban                  |     So muc |    float32 |    halfvec | HNSW (f16) |  Top-K tho
------------------------------------------------------------------------------------------
cuongthai.com / EduHive   |      5,000 |    29.3 MB |    14.6 MB |    23.4 MB |     2.3 MB
LMS / EdTech quy mo vua   |    100,000 |   585.9 MB |   293.0 MB |   468.8 MB |    45.8 MB
Nen tang noi dung lon     |  1,000,000 |    5.72 GB |    2.86 GB |    4.58 GB |   457.8 MB

=== PHAN C: CHI PHI EMBEDDING (BACKFILL vs CONTENT-HASH) &amp; HA TANG HANG THANG ===
Gia dinh: 500 tok/muc @ $0.02/1M tok | Thay doi 8%/thang | PA1=$15 | PA2=$85 | PA3=$950
Kich ban                  | Embed 100% | Hash/thang |  PA1 $/1M |  PA2 $/1M |  PA3 $/1M | Khuyen nghi
----------------------------------------------------------------------------------------------------------------------
cuongthai.com / EduHive   |      $0.05 |      $0.00 |    $16.67 |    $94.44 | $1,055.56 | PA1: Batch dem + PG/pgvector + Redis
LMS / EdTech quy mo vua   |      $1.00 |      $0.08 |     $0.42 |     $2.36 |    $26.39 | PA2: Tach worker + pgvector/Qdrant
Nen tang noi dung lon     |     $10.00 |      $0.80 |     $0.03 |     $0.14 |     $1.58 | PA3: Cum Vector HA + Nearline stream</div>

<div class="callout warn"><p><strong>Bốn kết luận kỹ thuật rút ra từ Demo 1 (dưới các giả định mô hình đã nêu):</strong></p>
<ol>
  <li><strong>Chi phí quét toàn bộ online tăng theo tích <code>QPS &times; N &times; D</code>, còn Tính trước Offline giữ phẳng:</strong> Đây không phải tăng theo hàm mũ, nhưng khi đồng thời tăng lưu lượng đỉnh <code>QPS</code>, số mục <code>N</code> và số chiều <code>D</code>, tích ba đại lượng này vẫn phình cực nhanh: ở mức 2 triệu DAU và 1 triệu mục, quét toàn bộ vector 1.536 chiều lúc đỉnh đòi <strong><code>3.555.555,6 MFLOP/s</code> (~3,56 TFLOP/s)</strong> — phải đốt cả dàn máy chủ chỉ để nhân vector. Trong khi đó, tra bảng Top-30 tính trước kết hợp cache hit 70% chỉ tốn <strong><code>10.417 phép so sánh/giây</code></strong> về gốc — một nút Node.js + Redis xử lý dư sức!</li>
  <li><strong><code>halfvec</code> (float16 — số thực nửa độ chính xác) cắt ngay 50% RAM vector, và cận dưới payload Top-30 thô nhỏ hơn khoảng <code>6,4&times;</code> so với <code>halfvec</code> thô (<code>10&times;</code> so với <code>HNSW f16</code>):</strong> Với 1 triệu mục (1.536 chiều), <code>float32</code> thô cần <code>5,72 GB</code> (~<code>9,15 GB</code> nếu dựng đồ thị HNSW), còn <code>halfvec</code> chỉ cần <code>2,86 GB</code> thô / <code>4,58 GB</code> kèm HNSW (hệ số giả định <code>1,6&times;</code>). Lưu ý quan trọng: con số <strong><code>457,8 MB</code></strong> (và <strong><code>2,3 MB</code></strong> ở 5.000 bài) chỉ là <em>cận dưới lý thuyết của mảng nhị phân thô</em> <code>16 B/cặp</code>. Với DDL PostgreSQL thật bên dưới (header dòng, 4 cột <code>TEXT</code>, <code>reason_tag</code>, khoá chính + một chỉ mục phục vụ, lại còn giữ song song 2 phiên bản để tráo nguyên tử) hoặc chuỗi JSON trong Redis, dung lượng thực tế vào cỡ vài trăm byte mỗi cặp — tức <strong>hàng chục MB ở 5.000 bài</strong> và <strong>nhiều GB đến hàng chục GB ở 1 triệu bài</strong> (luôn đo thực tế bằng <code>pg_total_relation_size(&apos;item_neighbors&apos;)</code>). Dù vậy, phục vụ từ bảng Top-30 tính trước vẫn giúp tầng online <em>không cần</em> ôm chỉ mục vector nhiều chiều nóng trên RAM cho trang &quot;Bài học tương tự&quot;.</li>
  <li><strong>Cổng băm nội dung (Content-Hash Gating) cắt tiền embedding hằng tháng đi <code>12,5×</code>:</strong> Khi mỗi tháng chỉ có 8% tài liệu sửa hoặc thêm mới, chỉ nhúng lại phần thay đổi tốn <code>$0,80/tháng</code> thay vì <code>$10,00</code> mỗi lượt quét toàn bộ (nếu ai đó lỡ đặt cron nhúng lại 100% mỗi đêm suốt 30 ngày, hoá đơn vọt lên <code>$300/tháng</code> — đắt gấp <strong>375×</strong> cho đúng những vector y hệt hôm qua!).</li>
  <li><strong>Chọn hạ tầng theo lưu lượng thật, đừng chạy theo tên công nghệ:</strong> Dưới mức đơn giá giả định (<code>$15 / $85 / $950</code>), dựng cụm Vector HA + Nearline <code>$950/tháng</code> cho web 5.000 DAU ngốn tới <strong><code>$1.055,56 / 1 triệu lượt</code></strong>, nhưng ở mức 2 triệu DAU (600 triệu lượt/tháng) cụm đó chỉ còn <strong><code>$1,58 / 1 triệu lượt</code></strong> và cô lập hoàn toàn tải khỏi CSDL chính.</li>
</ol></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — đặt cron ban đêm nhúng lại (re-embed) toàn bộ kho bài học mà không kiểm <code>content_hash</code>.</strong> Hai hậu quả ập tới cùng lúc: (1) <strong>Cháy ví API và chạm rate limit:</strong> nhúng lại 100.000 tài liệu không đổi mỗi đêm đốt tiền gấp 30× mỗi tháng và dễ bị nhà cung cấp API chặn 429. (2) <strong>Cửa sổ chạy lô kéo dài và dễ gãy:</strong> job 15 phút phình thành 4 tiếng, chạy chồng lên chu kỳ sau hoặc chết giữa chừng. Luôn lưu <code>content_hash = sha256(title + body + tags + embedding_model_version)</code> cạnh <code>embedded_hash</code>, và chỉ gọi API embedding khi hai mã băm lệch nhau (hoặc khi bạn chủ động nâng cấp model embedding).</p></div>

<h3>3. Tính trước, lưu, phục vụ: pipeline offline, schema phục vụ và tráo phiên bản nguyên tử</h3>

<p>Một khi đã tách tính nặng offline khỏi phục vụ online, câu hỏi hệ thống cốt lõi là: <strong>làm sao làm mới hàng triệu dòng gợi ý tính trước mà người dùng không bao giờ thấy hộp rỗng, thấy danh sách nửa cũ nửa mới, hay bị gợi ý lại đúng bài họ vừa học xong 5 giây trước?</strong></p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1 · Đọc ảnh chụp</span><span class="lz-t">Read replica + nhật ký</span><span class="lz-d">Worker offline đọc danh sách bài đã xuất bản và <code>user_events</code> đã lọc (90–180 ngày gần nhất, thời lượng đọc &ge; 60s) từ bản sao đọc để không chạm vào tải ghi OLTP.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2 · Cổng băm</span><span class="lz-t">Nhúng tăng dần</span><span class="lz-d">So <code>content_hash</code> với <code>embedded_hash</code>. Chỉ gọi API embedding cho bài mới hoặc bài vừa sửa, tôn trọng trần chi phí theo ngày.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3 · Sinh ứng viên</span><span class="lz-t">Đồng xuất hiện + Vector</span><span class="lz-d">Tính độ tương đồng mục-tới-mục theo lượt cùng học (kèm <code>MIN_SUPPORT</code> + hệ số co shrinkage) rồi trộn với vector để xuất <strong>Over-fetch Top-30</strong> hàng xóm cho mỗi bài.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4 · Quality Gate</span><span class="lz-t">Cổng kiểm chất lượng</span><span class="lz-d">Ghi vào phân vùng chờ (<code>model_version = &apos;v2&apos;</code>). Kiểm tự động độ phủ &ge; 95%, 0 bài đã lưu trữ lọt vào, điểm không bị bằng 0 hàng loạt trước khi công bố.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5 · Tráo nguyên tử</span><span class="lz-t">Lật serving_pointer</span><span class="lz-d">Cập nhật đúng một dòng <code>serving_pointer: v1 → v2</code> trong một giao dịch duy nhất (hoặc đổi khoá con trỏ Redis). Giữ ấm <code>v1</code> 24 giờ để quay lui trong 1 giây nếu cần.</span></div>
</div>

<h4>Lược đồ phục vụ (PostgreSQL + Redis) và hợp đồng API</h4>
<p>Khi bảng kết quả có cột <code>model_version</code> và đường đọc đi qua con trỏ phiên bản nguyên tử, tầng phục vụ trở nên cực kỳ gọn gàng. <em>(Đoạn DDL PostgreSQL, cấu trúc khoá Redis và JSON API dưới đây chỉ để minh hoạ cú pháp vì môi trường soạn không chạy máy chủ PostgreSQL riêng; toàn bộ bảng, tráo con trỏ nguyên tử và bộ lọc tương đương chạy thật trên <code>node:sqlite</code> ở Demo 2 ngay bên dưới.)</em></p>

<pre><code class="language-sql"><span class="tok-comment">-- Minh hoạ lược đồ PostgreSQL phục vụ gợi ý (có phiên bản + con trỏ nguyên tử)</span>
CREATE TABLE item_neighbors (
  model_version TEXT NOT NULL,           <span class="tok-comment">-- vd '2026-12-07_v2'</span>
  tenant_id     TEXT NOT NULL DEFAULT 'public',
  source_id     TEXT NOT NULL,
  target_id     TEXT NOT NULL,
  co_score      REAL NOT NULL,
  vec_score     REAL NOT NULL,
  hybrid_score  REAL NOT NULL,
  reason_tag    TEXT NOT NULL,           <span class="tok-comment">-- 'co+vector' | 'vector_coldstart'</span>
  PRIMARY KEY (model_version, tenant_id, source_id, target_id)
);
CREATE INDEX idx_neighbors_serve
  ON item_neighbors (model_version, tenant_id, source_id, hybrid_score DESC);

CREATE TABLE serving_pointers (
  feature_key    TEXT PRIMARY KEY,       <span class="tok-comment">-- 'similar_lessons'</span>
  active_version TEXT NOT NULL,          <span class="tok-comment">-- lật nguyên tử sau khi qua Quality Gate</span>
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

<span class="tok-comment">-- Khoá cache Redis (TTL 15–60 phút, khoá BẮT BUỘC chứa active_version + tenant_id!):
--   GET rec:ptr:similar_lessons             -> "2026-12-07_v2"
--   GET rec:2026-12-07_v2:public:pg-11-2    -> mảng JSON Top-30 [{id, score, course, reason}]
--   SMEMBERS user:excl:khanh                -> tập ID bài đã học xong / vừa bấm ẩn (cập nhật nearline)</span></code></pre>

<pre><code class="language-json">{
  "sourceItemId": "pg-11-2",
  "modelVersion": "v2",
  "fallbackUsed": false,
  "items": [
    { "id": "pg-14-2", "course": "postgresql", "score": 0.555, "reason": "co+vector" },
    { "id": "sysd-8-3", "course": "system-design", "score": 0.477, "reason": "co+vector" }
  ]
}</code></pre>

<h4>Đường đọc phục vụ Online: Lấy dư (Over-Fetch) → Lọc → Đa dạng hoá → Dự phòng</h4>
<p>Vì sao giao diện chỉ hiện <strong>5 thẻ bài học</strong> mà ta lại phải lưu tới <strong>Top-30</strong> (hoặc Top-15 trong kho mẫu nhỏ của Demo 2)? Bởi vì dữ liệu offline luôn <em>cũ hơn hiện tại vài phút tới vài giờ</em>, còn danh sách bài cần ẩn lại phụ thuộc vào <em>đúng người đang xem lúc này</em>. Đây là 5 bước của đường phục vụ online:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1 · Con trỏ</span><span class="lz-t">Đọc phiên bản hiện hành</span><span class="lz-d">Lấy <code>active_version</code> từ bộ nhớ đệm cục bộ 5 giây / khoá Redis (<code>v2</code>). Không khoá bảng, không bao giờ đọc trúng dữ liệu ghi dở.</span></div>
  <div class="lz-step"><span class="lz-k">2 · Over-Fetch</span><span class="lz-t">Lấy dư Top-30 ứng viên</span><span class="lz-d">Một lần tra Redis <code>O(1)</code> theo <code>rec:v2:{tenant}:{sourceId}</code> (trượt cache &rArr; đọc Postgres theo chỉ mục + gom request chống giẫm đạp như <a href="/courses/system-design/learn?lessonSlug=sysd-3-2-cache">Bài 3.2</a>).</span></div>
  <div class="lz-step"><span class="lz-k">3 · Lọc thực tế</span><span class="lz-t">Bỏ bài đã học &amp; vừa ẩn</span><span class="lz-d">Loại bỏ các bài người học đã hoàn thành, vừa bấm &quot;Không quan tâm&quot; 5 giây trước (tập loại trừ nearline), bài vừa bị archive và chính bài đang xem.</span></div>
  <div class="lz-step"><span class="lz-k">4 · Luật nghiệp vụ</span><span class="lz-t">Đa dạng hoá &amp; khám phá</span><span class="lz-d">Ép trần <code>MAX_PER_COURSE = 2</code> để cả 5 ô không bị một khoá học chiếm trọn, và có thể dành 1 ô cho bài mới điểm vector cao nhằm phá bong bóng lọc.</span></div>
  <div class="lz-step"><span class="lz-k">5 · Thang dự phòng</span><span class="lz-t">Không bao giờ trả rỗng</span><span class="lz-d">Nếu sau khi lọc còn ít hơn 5 bài (người học siêng hoặc bài mới tinh), tự bồi thêm từ hàng xóm vector thuần &rarr; bài phổ biến cùng lộ trình &rarr; danh sách khởi đầu.</span></div>
</div>

<div class="callout warn"><p><strong>Ba cái bẫy vận hành tinh vi khi ghép tầng Nearline với bước lật phiên bản Batch Offline:</strong></p>
<ol>
  <li><strong>Tranh chấp mốc chụp ảnh (Snapshot vs Nearline):</strong> Giả sử batch offline chụp dữ liệu lúc <code>13:45</code> để dựng <code>v2</code>. Lúc <code>14:00</code>, giảng viên đăng bài lab mới và worker nearline ghi hàng xóm của bài đó vào phiên bản <em>đang chạy</em> <code>v1</code>. Tới <code>14:15</code>, batch xong việc và lật <code>serving_pointer: v1 &rarr; v2</code> — lập tức toàn bộ gợi ý của bài lab mới biến mất vì ảnh chụp <code>13:45</code> của <code>v2</code> chưa có bài đó! <strong>Cách sửa:</strong> ngay trước (hoặc trong bước) lật sang <code>v2</code>, chạy một bước <strong>nạp bù phần lệch (delta backfill)</strong> cho mọi mục xuất bản/sửa sau mốc <code>T_snapshot</code> — hoặc để worker nearline ghi song song vào cả <code>active_version</code> lẫn <code>staging_version</code> đang dựng.</li>
  <li><strong>Gỡ cache Redis sau khi nearline ghi:</strong> Ghi dòng mới vào PostgreSQL dưới <code>active_version</code> sẽ vô nghĩa nếu Redis vẫn đang giữ mảng JSON cũ (hoặc rỗng) cho khoá <code>rec:{active_version}:{tenant}:{sourceId}</code>! Bắt buộc <code>DEL</code> (hoặc ghi đè) khoá Redis tương ứng ngay sau khi nearline ghi hoặc nạp bù.</li>
  <li><strong>Chèn chiều ngược để bài mới được nhìn thấy:</strong> Ghi <code>source_id = bai_lab_moi</code> chỉ làm đầy khung gợi ý khi sinh viên <em>đã ở sẵn trên trang</em> của bài mới. Muốn người đang học bài cũ <em>nhìn thấy</em> bài lab mới, nearline còn phải chèn bài mới làm <strong>hàng xóm chiều ngược</strong> (<code>target_id = bai_lab_moi</code>) vào danh sách ứng viên của các bài cũ gần nghĩa nhất (và xoá khoá Redis của những bài cũ đó) — hoặc đẩy bài mới vào một ô khám phá riêng ở tầng online.</li>
</ol></div>

<h4>Cách tính đồng xuất hiện (Co-occurrence) và Hệ số co (Shrinkage) trước khi đọc Demo 2</h4>
<p>Trước khi chạy Demo 2, hãy nắm chắc công thức lõi của lọc cộng tác mục-tới-mục mà đoạn mã sử dụng để đo mức độ gắn bó giữa hai bài học <code>A</code> và <code>B</code>:</p>
<ul>
  <li><strong>Đồng xuất hiện cosin (<em>Cosine Co-occurrence</em>):</strong> <code>raw_co(A, B) = pw / denom</code>, trong đó <code>pw</code> (<em>pair weight</em>) là tổng trọng số người học đã hoàn thành <strong>cả A lẫn B</strong> (nếu mỗi sinh viên xác thực có trọng số <code>1,0</code> thì <code>pw</code> chính là số người học cả hai bài), còn mẫu số <code>denom = sqrt(nA &times; nB)</code> với <code>nA</code>, <code>nB</code> lần lượt là tổng trọng số người học bài <code>A</code> và bài <code>B</code>. Chia cho <code>sqrt(nA &times; nB)</code> giúp chuẩn hoá theo độ phổ biến (chính là Cosine Similarity trên vector nhị phân người-mục) để những bài nhập môn đông người học không đè bẹp mọi danh sách gợi ý.</li>
  <li><strong>Vì sao phải nhân thêm Hệ số co (<em>Shrinkage</em>: <code>pw / (pw + C)</code>, ở đây <code>C = 5</code>)?</strong> Nếu chỉ dùng <code>raw_co</code>, một sự trùng hợp ngẫu nhiên của đúng 2 người lại có điểm cao hơn cặp 40 người học chung! Nhân thêm hệ số hãm <code>pw / (pw + 5)</code> kéo mạnh các cặp ít mẫu xuống thấp trong khi gần như giữ nguyên cặp có nhiều bằng chứng:</li>
</ul>
<table>
  <thead>
    <tr>
      <th>Cặp bài học</th>
      <th>Số liệu (<code>nA</code>, <code>nB</code>, <code>pw</code>)</th>
      <th>Cosin thô <code>pw / sqrt(nA &times; nB)</code></th>
      <th>Hệ số co <code>pw / (pw + 5)</code></th>
      <th>Điểm <code>co_score</code> cuối</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Cặp nhiễu ít mẫu (2 / 2 người)</strong></td>
      <td><code>nA = 2</code>, <code>nB = 2</code>, <code>pw = 2</code></td>
      <td><code>2 / sqrt(4) = 1,000</code> (tuyệt đối giả tạo!)</td>
      <td><code>2 / 7 = 0,286</code></td>
      <td><strong><code>0,286</code></strong> (và bị <code>MIN_SUPPORT = 3</code> đẩy về <code>0</code>)</td>
    </tr>
    <tr>
      <td><strong>Cặp bền vững (40 / 50 người)</strong></td>
      <td><code>nA = 50</code>, <code>nB = 50</code>, <code>pw = 40</code></td>
      <td><code>40 / sqrt(2500) = 0,800</code></td>
      <td><code>40 / 45 = 0,889</code></td>
      <td><strong><code>0,711</code></strong> (thắng áp đảo!)</td>
    </tr>
  </tbody>
</table>

<h4>Demo 2 (chạy thật trên <code>node:sqlite</code>): Pipeline Offline + Tráo nguyên tử + Over-Fetch + Cold Start + Chống đầu độc</h4>
<p>Demo 2 (<code>chay/sysd-10-2-goi-y/02-pipeline-offline-online-sqlite.mjs</code>) dựng đủ <strong>5 bảng</strong> trên SQLite (<code>items</code>, <code>users</code>, <code>user_events</code>, <code>item_neighbors</code>, <code>serving_pointer</code>), tính đồng xuất hiện mục-tới-mục kèm hệ số co <code>pw / (pw + 5)</code>, kiểm chứng bỏ qua bài không đổi bằng <code>content_hash</code>, chạy <strong>Quality Gate nhiều chốt kiểm thực sự có thể trượt</strong> (độ phủ điểm &gt; 0 &ge; 95%, <code>0</code> bài archived lọt vào, độ phủ <code>co_score</code> trên các bài đã có tương tác <code>warm_co_cov &ge; 80%</code>, và biên độ điểm <code>spread &ge; 0,05</code> — trong production còn so thêm tỉ lệ trùng Top-K / lệch thứ hạng so với <code>v1</code>), tráo nguyên tử <code>serving_pointer: v1 &rarr; v2</code>, chứng minh lưu mỗi Top-5 sẽ làm người học <code>khanh</code> bị thiếu kết quả, giải bài toán cold-start cho bài mới tinh <code>sysd-10-4</code>, và mô phỏng đòn tấn công đầu độc bằng 90 tài khoản bot bấm nhanh 4 giây. <em>Lưu ý dữ liệu giả lập:</em> <code>vecScore</code> trong Demo 2 được <strong>gán cứng giả lập theo <code>topic_group</code></strong> (không gọi model embedding thật), và tỉ lệ bỏ qua <code>86,7%</code> (<code>13/15</code>) đến từ việc mã đặt sẵn 2 bài đổi nội dung — mục đích là minh hoạ cơ chế pipeline, cổng băm và công thức trộn, không chứng minh chất lượng model hay tỉ lệ biến động thật.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-10-2-goi-y/02-pipeline-offline-online-sqlite.mjs (trích: hệ số co + Quality Gate + tráo nguyên tử)</span>
if (trustedCnt &gt;= MIN_SUPPORT) {
  <span class="tok-comment">// Hệ số co (shrinkage) ngăn cặp ít mẫu (vd 2/2) vượt mặt cặp hàng chục người học (vd 40/50)</span>
  coScore = (pw / denom) * (pw / (pw + 5));
}
const vecScore = simVector(src, dst); <span class="tok-comment">// giả lập theo topic_group (không phải model embedding thật)</span>
const hybrid = coScore &gt; 0 ? 0.65 * coScore + 0.35 * vecScore : 0.35 * vecScore;

<span class="tok-comment">// Cổng kiểm chất lượng (có thể trượt thật) + Tráo con trỏ nguyên tử trong cùng giao dịch BEGIN IMMEDIATE</span>
if (coveragePct &lt; 95) throw new Error(&#96;QUALITY_GATE_FAILED: coverage=&#36;{coveragePct.toFixed(1)}%&#96;);
if (archivedTargets &gt; 0) throw new Error(&#96;QUALITY_GATE_FAILED: archivedTargets=&#36;{archivedTargets}&#96;);
if (warmCoPct &lt; 80) throw new Error(&#96;QUALITY_GATE_FAILED: warmCoPct=&#36;{warmCoPct.toFixed(1)}%&#96;);
if (scoreSpread &lt; 0.05) throw new Error(&#96;QUALITY_GATE_FAILED: scoreSpread=&#36;{scoreSpread.toFixed(4)}&#96;);
db.prepare('UPDATE serving_pointer SET active_version = ?, updated_at = ? WHERE key = ?')
  .run(targetVersion, 1700009999, 'similar_lessons');</code></pre>

<p>Output chạy thật trên máy soạn (macOS arm64, Node v26.8.1 — dữ liệu danh mục, 2 bài đổi nội dung đặt sẵn và <code>vecScore</code> đều là giả lập để minh hoạ luồng; thử chạy <code>MIN_SUPPORT=50</code> để thấy Quality Gate thật sự chặn và huỷ lệnh lật con trỏ):</p>

<div class="out">=== PHAN A: PIPELINE OFFLINE + CONTENT-HASH GATE + ATOMIC SWAP (DU LIEU &amp; vecScore GIA LAP) ===
Tong bai published: 15 | Dat san 2 bai doi noi dung -&gt; can re-embed: 2 | Bo qua nho content_hash: 13 (86.7%)
Quality Gate: coverage=100.0% | archived=0 | warm_co_cov=100.0% (13/13) | spread=0.861 -&gt; Atomic swap serving_pointer: v1 -&gt; v2

=== PHAN B: PHUC VU ONLINE (OVER-FETCH vs THIEU DU LIEU + COLD START) ===
1) Neu chi luu Top-5 (khong over-fetch) cho 'khanh' xem pg-11-2: lay 5 -&gt; bi loc 3 -&gt; chi con 2/5 bai!
2) Over-fetch Top-15 + loc real-time (da hoc/dismiss/archived) + MAX_PER_COURSE=2: lay 14 -&gt; loc 5 -&gt; tra du 5/5 bai:
   #1 [pg-14-2] (postgresql) score=0.555 [co+vector] — Connection pool va PgBouncer
   #2 [sysd-8-3] (system-design) score=0.477 [co+vector] — Idempotency key va doi soat tien
   #3 [sysd-8-1] (system-design) score=0.189 [vector_coldstart] — So cai but toan kep (double-entry)
   #4 [api-9-2] (api-design) score=0.063 [vector_coldstart] — Cache phia server bang Redis
   #5 [node-13-2] (nodejs) score=0.063 [vector_coldstart] — BullMQ: Queue, Worker va job
3) Item Cold-Start cho bai moi tinh 'sysd-10-4' (0 luot tuong tac) + nguoi dung moi 'new_student':
   #1 [sysd-10-1] (system-design) co=0.00 vec=0.88 [vector_coldstart] — Tim kiem va typeahead nhu he thong
   #2 [sysd-8-1] (system-design) co=0.00 vec=0.62 [vector_coldstart] — So cai but toan kep (double-entry)
   #3 [api-9-2] (api-design) co=0.00 vec=0.54 [vector_coldstart] — Cache phia server bang Redis

=== PHAN C: TAN CONG DAU DOC (90 BOT CLICK NHANH 4s) vs PHONG THU 3 LOP ===
KHONG phong thu (model v3_undefended): spam-999 leo len hang #4 trong Top-5 cua pg-11-2!
   #1 [sysd-9-2] co=0.580 hybrid=0.685 — Chong ban trung: UNIQUE va SKIP LOCKED
   #2 [pg-11-4] co=0.542 hybrid=0.661 — Khoa dong, lost update va deadlock
   #3 [rd-7-3] co=0.399 hybrid=0.567 — Lua script nguyen tu trong Redis
   #4 [spam-999] co=0.776 hybrid=0.519 — Mua khoa hoc sieu toc gia re (SPAM)
CO phong thu 3 lop (model v4_defended, loai 180 su kien dwell&lt;60s + MIN_SUPPORT=3): spam-999 tu nhom bot click 4s = BI LOAI KHOI TOP-5
   #1 [sysd-9-2] co=0.842 hybrid=0.855 — Chong ban trung: UNIQUE va SKIP LOCKED
   #2 [pg-11-4] co=0.788 hybrid=0.820 — Khoa dong, lost update va deadlock
   #3 [rd-7-3] co=0.519 hybrid=0.645 — Lua script nguyen tu trong Redis</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — tính trước và chỉ lưu đúng Top-5 bài vì &quot;giao diện chỉ hiện 5 thẻ.&quot;</strong> Nhìn Phần B của Demo 2: người học <code>khanh</code> đã hoàn thành 3 bài liên quan và vừa bấm &quot;Không quan tâm&quot; 1 bài 5 giây trước, còn admin vừa archive bài <code>old-draft</code> 2 phút trước. Nếu chỉ lưu Top-5, sau khi lọc chỉ còn đúng <strong><code>2/5</code> thẻ</strong> (giao diện bị khuyết lỗ chỗ!). Hãy luôn lưu dư gấp <code>3×–6×</code> số lượng hiển thị (ví dụ lưu Top-30 để hiện Top-5), rồi lọc loại trừ và ép đa dạng hoá ngay trên đường phục vụ online.</p></div>

<h4>Thang xử lý khởi đầu lạnh (Cold-Start Ladder): khi chưa có lịch sử thì trả gì?</h4>
<table>
  <thead>
    <tr>
      <th>Tình huống khởi đầu lạnh</th>
      <th>Vì sao lọc cộng tác thuần thất bại</th>
      <th>Chiến lược dự phòng trong production</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Bài mới tinh (Item Cold-Start)</strong><br />vd bài <code>sysd-10-4</code> vừa đăng</td>
      <td>0 lượt hoàn thành &rArr; <code>co_score = 0</code> khắp nơi; bài mới bị tàng hình vĩnh viễn (vòng lặp phản hồi).</td>
      <td>Kích hoạt worker nearline nhúng vector ngay lúc xuất bản (&lt; 2s), ghi hàng xóm vector chiều xuôi VÀ chèn bài mới làm hàng xóm chiều ngược của các bài cũ liên quan (hoặc dành 1 ô khám phá), xoá khoá Redis liên quan, và nạp bù các bài đăng sau mốc <code>T_snapshot</code> khi batch tiếp theo lật phiên bản.</td>
    </tr>
    <tr>
      <td><strong>Người dùng mới (User Cold-Start)</strong><br />vd <code>new_student</code> ngày đầu tiên</td>
      <td>Chưa có lịch sử học tập cá nhân để lọc hay cá nhân hoá.</td>
      <td>Dùng ngữ cảnh trang đang mở (gợi ý mục-tới-mục của bài đang đọc), chuyên ngành đã chọn lúc đăng ký (vd Node.js vs Spring Boot) và danh sách bài phổ biến cùng lộ trình.</td>
    </tr>
    <tr>
      <td><strong>Quá giờ / Dịch vụ phụ gặp sự cố</strong></td>
      <td>Vector DB hoặc truy vấn lịch sử người dùng vượt ngân sách 80 ms.</td>
      <td>Bật cầu dao (circuit breaker) và trả danh sách bài phổ biến của khoá học từ cache kèm <code>fallbackUsed: true</code> — trang bài học tuyệt đối không được trả lỗi 500 chỉ vì khung gợi ý bên cạnh bị chậm.</td>
    </tr>
  </tbody>
</table>

<h3>4. Vector search cho &quot;bài học tương tự&quot;: Embeddings, Cosine Similarity, ANN và tìm kiếm lai</h3>

<p>Lọc cộng tác (<em>&quot;người học xong bài A cũng học bài B&quot;</em>) rất mạnh với các bài đông người học, nhưng hoàn toàn mù trước <strong>bài mới đăng</strong>, <strong>tài liệu hướng dẫn lab ngách</strong> và <strong>những bài cùng bản chất nhưng khác cách diễn đạt</strong>. Đó là lúc <strong>Vector Search</strong> (<em>tìm kiếm vector</em>) toả sáng:</p>

<ul>
  <li><strong>Embedding (<em>vector nhúng ngữ nghĩa</em>) là gì?</strong> Là một danh sách số thực cố định (ví dụ 768 hoặc 1.536 số) do mô hình AI chuyển đổi từ tiêu đề, tóm tắt và ý chính của bài học sao cho hai văn bản gần nghĩa nhau sẽ có toạ độ nằm sát nhau trong không gian nhiều chiều.</li>
  <li><strong>Cosine Similarity (<em>độ tương đồng cosin</em>) là gì?</strong> Là phép đo <em>góc</em> giữa hai vector (từ <code>-1</code> ngược hướng tới <code>1</code> trùng hướng), không bị méo theo độ dài văn bản. Khi bạn chuẩn hoá độ dài (L2-normalize) mọi vector về <code>1.0</code> từ bước offline, Cosine Similarity thu gọn thành một phép <strong>tích vô hướng (dot product)</strong> <code>sum(a[i] * b[i])</code> — cực nhanh và thân thiện với CPU.</li>
  <li><strong>Vì sao cần ANN (<em>Approximate Nearest Neighbor — tìm hàng xóm gần nhất xấp xỉ</em>)?</strong> Quét chính xác (Exact Scan) phải nhân tới từng vector một (<code>O(N &times; D)</code>). Ở 5.000 bài (vd 1.536 chiều — gấp khoảng 3 lần khối lượng phép tính của phép đo 20k &times; 128 chiều ở Demo 3), quét thẳng thường mất cỡ vài đến vài chục ms; ở QPS thấp mức này thường vẫn chấp nhận được — hãy đo thật trên CSDL của bạn trước khi dựng chỉ mục ANN! Nhưng tới 100.000–10.000.000 mục, quét thẳng vỡ ngân sách độ trễ, nên ta dựng chỉ mục <strong>ANN</strong> (<strong>IVFFlat</strong> gom vector thành <code>NLIST</code> cụm tâm và chỉ rà <code>nprobe</code> cụm gần nhất; <strong>HNSW</strong> dựng đồ thị nhảy tầng từ thô xuống mịn) để đổi lấy 1–5% độ hụt recall lấy tốc độ nhanh hơn <strong>10&times;–50&times;</strong>.</li>
</ul>

<p><em>Muốn học chuyên sâu cách chọn model embedding, chiến lược chia đoạn (chunking), viết raw query Prisma với <code>pgvector</code>, rerank bằng cross-encoder và dựng pipeline RAG hoàn chỉnh?</em> Hãy học kỹ ở khoá <a href="/courses/rag-vector-search">RAG, Embeddings &amp; Vector Search</a> — trong bài này ta tập trung vào <strong>đánh đổi thiết kế hệ thống</strong>: chọn loại chỉ mục, ngân sách RAM, đường cong tốc độ vs độ phủ (recall) và lọc đa trường.</p>

<h4>Bảng so sánh kiến trúc Vector Search (và <code>pgvector</code> vs Vector DB chuyên dụng)</h4>
<table>
  <thead>
    <tr>
      <th>Phương án</th>
      <th>Cách hoạt động</th>
      <th>RAM &amp; Chi phí dựng chỉ mục</th>
      <th>Độ trễ vs Độ phủ (Recall)</th>
      <th>Khi nào nên chọn</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Quét chính xác (Exact Brute-Force)</strong></td>
      <td>Tính khoảng cách cosin với mọi dòng (<code>O(N × D)</code>).</td>
      <td>Tốn RAM ít nhất (chỉ lưu vector thô); 0 ms dựng chỉ mục.</td>
      <td><strong>100% recall</strong>; chậm dần khi <code>N &gt; 20k–50k</code> (nhất là dưới QPS đồng thời cao).</td>
      <td>Kho nhỏ (&lt; 20k bài như <code>cuongthai.com</code> Giai đoạn 1) HOẶC quét trong một phân vùng trường nhỏ (~400 dòng) sau khi đã lọc trước bằng B-tree.</td>
    </tr>
    <tr>
      <td><strong>IVFFlat (Phân cụm thô)</strong></td>
      <td>Gom vector vào <code>lists</code> cụm (k-means); lúc truy vấn chỉ rà <code>probes</code> cụm gần nhất.</td>
      <td>Phụ phí RAM thấp; dựng nhanh; cần dữ liệu mẫu trước và dựng lại định kỳ khi phân bố dữ liệu đổi.</td>
      <td>Chỉnh linh hoạt qua <code>probes</code> (1 &rArr; nhanh nhất, recall thấp hơn; tăng dần &rArr; gần như tuyệt đối).</td>
      <td>Ngân sách RAM eo hẹp, chấp nhận lên lịch dựng lại chỉ mục offline và muốn bộ nhớ dự đoán được.</td>
    </tr>
    <tr>
      <td><strong>HNSW (Đồ thị nhiều tầng)</strong></td>
      <td>Đồ thị thế giới nhỏ phân cấp; đi nhanh ở tầng trên rồi dò mịn xuống tầng dưới.</td>
      <td>Ngốn RAM hơn (~<code>1,5×–2,0×</code> vector thô — cắt ngay một nửa nhờ <code>halfvec</code>); dựng chậm hơn nhưng hỗ trợ thêm/sửa tăng dần tốt.</td>
      <td><strong>Đường cong tốc độ–recall tốt nhất</strong> ở QPS cao; tinh chỉnh lúc đọc bằng <code>hnsw.ef_search</code> (mặc định <code>40</code> trên <code>pgvector</code>).</td>
      <td>Phục vụ tìm vector online ở quy mô 50k–5M+ mục cần p99 dưới 10 ms và recall &gt; 95%.</td>
    </tr>
    <tr>
      <td><strong>PostgreSQL <code>pgvector</code> vs Vector DB riêng</strong> (Qdrant / Milvus / Pinecone)</td>
      <td><code>pgvector</code> đặt vector ngay cạnh bảng ACID; Vector DB riêng phân mảnh ngang qua nhiều nút RAM.</td>
      <td><code>pgvector</code>: không thêm dịch vụ vận hành (gánh tốt tới ~1M–5M dòng <code>halfvec</code> trên 1 replica đủ RAM). Vector DB riêng: thêm chi phí vận hành, mở rộng ngang tốt.</td>
      <td>Vector DB riêng mạnh ở quy mô hàng trăm triệu–tỉ vector và lọc metadata phức tạp; <code>pgvector</code> thắng ở sự đơn giản và giao dịch ACID.</td>
      <td>Ở lại <strong><code>pgvector</code> + <code>halfvec</code></strong> cho tới khi RAM/QPS vector lấn sân OLTP PostgreSQL; chỉ tách ra ở Giai đoạn 2/3.</td>
    </tr>
  </tbody>
</table>

<h4>Mẫu SQL <code>pgvector</code> + <code>halfvec</code> + Trộn lai RRF minh hoạ</h4>
<p>Ghi nhớ hai luật production cực kỳ quan trọng đã kiểm chứng theo tài liệu chính thức của <code>pgvector</code>: (1) Dùng kiểu <code>halfvec(1536)</code> giảm đúng <strong>50%</strong> dung lượng đĩa và RAM chỉ mục HNSW so với <code>vector(1536)</code> trong khi gần như giữ nguyên recall; (2) Toán tử lúc truy vấn <strong>bắt buộc phải khớp</strong> lớp toán tử lúc tạo chỉ mục (chỉ mục <code>halfvec_cosine_ops</code> buộc phải dùng toán tử <code>&lt;=&gt;</code> — nếu gõ nhầm toán tử Euclidean <code>&lt;-&gt;</code>, PostgreSQL sẽ âm thầm bỏ qua chỉ mục HNSW và quét toàn bảng!). <em>(Đoạn SQL chỉ để minh hoạ vì sandbox soạn bài không chạy PostgreSQL cài sẵn extension <code>pgvector</code>; phép toán cosin, thăm dò cụm IVF và bẫy post-filter vs pre-filter chạy thật ở Demo 3 ngay bên dưới.)</em></p>

<pre><code class="language-sql"><span class="tok-comment">-- Minh hoạ pgvector dùng halfvec (tiết kiệm 50% RAM) + chỉ mục HNSW cosine</span>
CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE lesson_embeddings (
  lesson_id    TEXT PRIMARY KEY,
  tenant_id    TEXT NOT NULL DEFAULT 'public',
  content_hash TEXT NOT NULL,
  embedding    halfvec(1536) NOT NULL
);

CREATE INDEX idx_lesson_emb_hnsw
  ON lesson_embeddings
  USING hnsw (embedding halfvec_cosine_ops)
  WITH (m = 16, ef_construction = 64);

<span class="tok-comment">-- SET LOCAL chỉ có tác dụng trong transaction (ngoài BEGIN..COMMIT PostgreSQL chỉ báo WARNING và bỏ qua!)</span>
BEGIN;
SET LOCAL hnsw.ef_search = 100;
<span class="tok-comment">-- Trên pgvector 0.8+, iterative scan mặc định TẮT; phải bật chủ động khi lọc WHERE đi kèm HNSW:</span>
SET LOCAL hnsw.iterative_scan = strict_order; <span class="tok-comment">-- hoặc relaxed_order (vẫn bị chặn bởi hnsw.max_scan_tuples)</span>

<span class="tok-comment">-- BẮT BUỘC lọc theo tenant_id (dùng tenant_id IN ($3, 'public') nếu cho phép xem tài liệu công khai)!</span>
<span class="tok-comment">-- Lưu ý: lọc trên chỉ mục HNSW vẫn có thể trả thiếu dòng dưới LIMIT 30 nếu tắt iterative_scan hoặc chạm hnsw.max_scan_tuples</span>
<span class="tok-comment">-- — xem hộp Bẫy post-filter ngay bên dưới về phân vùng theo tenant và lọc trước bằng B-tree cho trường nhỏ.</span>
SELECT lesson_id, 1 - (embedding &lt;=&gt; $1::halfvec(1536)) AS cosine_sim
FROM lesson_embeddings
WHERE lesson_id &lt;&gt; $2
  AND tenant_id = $3
ORDER BY embedding &lt;=&gt; $1::halfvec(1536)
LIMIT 30;
COMMIT;

<span class="tok-comment">-- Trộn lai bằng RRF (Reciprocal Rank Fusion, k = 60) ghép thứ hạng Vector + Đồng xuất hiện
-- mà không lo lệch thang điểm giữa hai hệ số:
--   rrf_score(item) = 1 / (60 + rank_vector) + 1 / (60 + rank_co_consumption)</span></code></pre>

<h4>Demo 3 (chạy thật trên Node.js): Minh hoạ công thức Cosine + Benchmark ANN 20.000 vector + Bẫy Post-Filter đa trường</h4>
<p>Demo 3 (<code>chay/sysd-10-2-goi-y/03-vector-search-bai-hoc-tuong-tu.mjs</code>) minh hoạ và đo ba cơ chế bằng mã chạy thật: (A) Cách công thức Cosine Similarity cho điểm cao giữa <code>sysd-9-2</code> và <code>pg-11-4</code> dù <strong>0 từ trùng khớp</strong> bằng <strong>vector 8 chiều gõ tay giả lập</strong> (chỉ minh hoạ công thức — <em>không</em> chứng minh chất lượng của model embedding thật); (B) Độ trễ đo thật <code>p50 / p95 / p99</code> và <code>Recall@10</code> của Exact Brute-Force vs Chỉ mục ANN phân cụm IVF trên <code>20.000 vector &times; 128 chiều Float32Array</code> giả lập; và (C) Điều gì xảy ra khi EduHive lọc sau (post-filter) một danh sách ANN Top-10 cho một trường đại học chỉ chiếm <code>1,79%</code> kho tài liệu:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-10-2-goi-y/03-vector-search-bai-hoc-tuong-tu.mjs (trích: thăm dò cụm IVF &amp; dot product)</span>
function dot(a, b) {
  let s = 0;
  for (let i = 0; i &lt; a.length; i++) s += a[i] * b[i];
  return s;
}
function ivfTopK(q, k, nprobe) {
  const cScores = centroids.map((cVec, c) =&gt; ({ c, s: dot(q, cVec) }));
  cScores.sort((a, b) =&gt; b.s - a.s);
  <span class="tok-comment">// Chỉ rà nprobe cụm gần nhất thay vì quét toàn bộ 20.000 vector</span>
  for (let p = 0; p &lt; Math.min(nprobe, NLIST); p++) {
    for (const id of ivfLists[cScores[p].c]) { /* chấm điểm dot(q, vectors[id]) */ }
  }
}</code></pre>

<p>Output chạy thật trên máy soạn (macOS arm64, Node v26.8.1 — một lần chạy; số mili-giây cụ thể sẽ khác tuỳ CPU và JIT máy bạn). <strong>Lưu ý quan trọng về dữ liệu giả lập:</strong> Phần A dùng <em>vector 8 chiều gõ tay</em> chỉ để minh hoạ công thức cosin (không phải đầu ra model embedding thật). Ở Phần B, 20.000 vector giả lập được sinh quanh 64 tâm có sẵn rồi IVF dùng luôn chính các tâm đó để gom cụm (<strong>không chạy k-means</strong>), nên <code>Recall@10</code> đẹp hơn dữ liệu thực tế và <code>169,5 ms</code> chỉ là thời gian sinh dữ liệu + gán cụm, <em>không</em> phải thời gian build chỉ mục IVFFlat thật:</p>

<div class="out">=== PHAN A: MINH HOA CONG THUC COSINE (VECTOR 8 CHIEU GO TAY, 0 TU TRUNG) ===
Bai goc: [sysd-9-2] &quot;Chong ban trung ghe bang rang buoc duy nhat&quot;
  #1 [pg-11-4] cosine=0.996 | tu trung khop=0 | &quot;Khoa dong, lost update va deadlock&quot;
  #2 [sysd-8-3] cosine=0.957 | tu trung khop=0 | &quot;Idempotency key va giao dich lap&quot;
  #3 [rd-7-3] cosine=0.813 | tu trung khop=0 | &quot;Lua script nguyen tu trong Redis&quot;
  #4 [sysd-10-1] cosine=0.231 | tu trung khop=0 | &quot;Tim kiem va typeahead bang Edge N-gram&quot;

=== PHAN B: BENCHMARK EXACT SCAN vs IVF ANN (20,000 vector x 128 chieu, 64 cum, 200 truy van) ===
Sinh du lieu + gan cum vao tam co san (khong chay k-means): 169.5 ms | Bo nho Float32: 9.77 MB (vs halfvec f16: 4.88 MB)
Phuong phap        | Muc quet/req |   p50 (ms) |   p95 (ms) |   p99 (ms) | Recall@10 | Tang toc p95
----------------------------------------------------------------------------------------------------
Exact Brute-Force  |        20000 |      2.347 |      2.589 |      4.709 |    100.0% |         1.0x
IVF nprobe=1       |          312 |      0.104 |      0.157 |      0.198 |     92.7% |        16.4x
IVF nprobe=4       |         1250 |      0.288 |      0.396 |      0.435 |     97.4% |         6.5x
IVF nprobe=12      |         3750 |      0.846 |      1.221 |      1.396 |     99.4% |         2.1x

=== PHAN C: BAY POST-FILTER DA TRUONG (uni_42 chiem 358/20000 = 1.79% tai lieu) ===
Yeu cau: tra 5 tai lieu tuong tu CHI trong truong uni_42 (chay 50 truy van):
  1) Post-filter ngay tho (ANN Top-10 -&gt; WHERE tenant='uni_42'): TB 0.16/5 ket qua | Bi thieu/rong: 50/50 truy van (100%)!
  2) Pre-filter / Phan vung theo tenant_id='uni_42':             TB 5.00/5 ket qua | Lo du lieu truong khac: 0</div>

<p>Hãy đọc kỹ Phần B và Phần C: trên bộ 20.000 vector phân cụm giả lập này, chỉ cần rà <code>4/64</code> cụm (<code>nprobe=4</code>) là số vector phải quét giảm <code>16&times;</code>, độ trễ p95 nhanh hơn <strong><code>6,5&times;</code></strong> (<code>2,589 ms &rarr; 0,396 ms</code>) và giữ <strong><code>97,4%</code> Recall@10</strong> (trên embedding thật huấn luyện k-means, recall ở cùng <code>nprobe</code> thường thấp hơn đôi chút). Nâng lên <code>12/64</code> cụm đạt <strong><code>99,4%</code> Recall@10</strong> mà vẫn nhanh gấp <code>2,1&times;</code> quét toàn bộ. Trong khi đó, Phần C phơi bày một trong những lỗi production đau đầu nhất của tìm kiếm vector:</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — lọc sau (post-filter) trên danh sách ANN Top-K theo một cột có độ chọn lọc cao như <code>tenant_id</code> hay <code>course_access</code>.</strong> Khi chỉ mục vector lấy ra Top-10 gần nhất toàn cục rồi SQL mới chạy <code>WHERE tenant_id = &apos;uni_42&apos;</code> ở bước <em>sau</em>, một trường đại học chiếm <code>1,79%</code> tổng tài liệu chỉ nhận trung bình <strong><code>0,16 / 5</code> kết quả</strong> — làm <strong><code>50 / 50</code> truy vấn (100%) bị thiếu hoặc rỗng!</strong> Cách sửa đúng: (1) Phân vùng bảng hoặc dùng chỉ mục cục bộ theo từng tenant / tìm kiếm vector có lọc tích hợp. Trên <code>pgvector</code> 0.8+, cơ chế iterative index scan <strong>mặc định TẮT</strong> — bạn phải bật chủ động trong transaction bằng <code>SET LOCAL hnsw.iterative_scan = strict_order</code> (hoặc <code>relaxed_order</code>; còn IVFFlat dùng <code>SET LOCAL ivfflat.iterative_scan = relaxed_order</code>), và việc quét vẫn bị chặn bởi ngưỡng <code>hnsw.max_scan_tuples</code> / <code>ivfflat.max_probes</code> nên với bộ lọc quá hẹp trên bảng lớn vẫn có thể trả thiếu dòng dưới <code>LIMIT</code>! Còn nếu một trường nhỏ chỉ có ~400 tài liệu, lọc trước bằng B-tree theo <code>tenant_id</code> rồi quét cosin chính xác trên 400 dòng đó mất <strong>cỡ dưới một đến vài mili-giây</strong> (400 &times; 1.536 chiều &approx; 600 nghìn phép nhân-cộng cộng chi phí đọc dòng trong PostgreSQL), đạt 100% recall và không bao giờ rò dữ liệu. (2) Luôn nhét <code>tenant_id</code> vào cả mệnh đề lọc truy vấn lẫn khoá cache Redis (<code>rec:v2:uni_42:doc_17</code>).</p></div>

<h3>5. Góc kẻ xấu &amp; sự cố thật: đầu độc gợi ý (shilling), rò rỉ vector đa trường và cháy ví embedding</h3>

<p>Bất kỳ hệ thống nào tự học từ hành vi người dùng hoặc gọi API AI tính phí đều là mục tiêu hấp dẫn của kẻ xấu và lỗi tốn tiền âm thầm:</p>
<ul>
  <li><strong>Đòn 1 — Đầu độc đồng xuất hiện (<em>Co-occurrence Poisoning / Shilling Attack</em>):</strong> Kẻ xấu tạo hàng loạt tài khoản rác rồi viết script mở thật nhanh bài học đông người xem nhất của bạn (<code>pg-11-2</code>) rồi bấm ngay sang một bài spam/quảng cáo (<code>spam-999</code>) để lừa pipeline offline tưởng rằng &quot;ai học MVCC cũng thích bài spam này!&quot; Demo 2 Phần C cho thấy chỉ <strong>90 bot click nhanh kiểu thô (4 giây)</strong> là đủ đẩy <code>spam-999</code> lên <strong><code>#4</code></strong> Top-5 (và 200 bot đẩy lên tận <code>#2</code>!). <strong>Giới hạn quan trọng:</strong> bộ lọc 3 lớp trong Demo 2 chỉ chặn được <em>kiểu tấn công thô</em> (bot bấm nhanh 4 giây, tài khoản chưa xác thực) — một bot thông minh hơn chỉ cần chờ đủ 60 giây là qua được cổng dwell, và nếu server tin vào trường <code>dwell_sec</code> do client gửi lên thì kẻ xấu có thể giả thẳng <code>dwell_sec = 300</code>! <strong>Phòng thủ thật ở production</strong> cần phối hợp: (1) <strong>Đo thời gian và xác minh hoàn thành ở phía server</strong> (dựa trên token phiên có chữ ký + dấu thời gian server hoặc lượt hoàn thành bài kiểm tra/lab thật, không tin <code>dwell_sec</code> từ client); (2) <strong>Trọng số tin cậy tài khoản</strong> (tài khoản đã xác thực/ghi danh, tuổi tài khoản, <code>MIN_SUPPORT</code>, hệ số co) + khử trùng theo từng <code>user_id</code>; và (3) <strong>Rate limit &amp; phát hiện cụm tài khoản bất thường</strong> (cảnh báo khi có làn sóng tài khoản mới hoặc chung IP/ASN đột ngột cùng mở một cặp bài trước khi lật <code>serving_pointer</code>).</li>
  <li><strong>Đòn 2 — Rò rỉ tài liệu liên trường qua Vector Index (Rủi ro đa trường của EduHive):</strong> Nếu EduHive nhúng tài liệu hướng dẫn an toàn phòng lab nội bộ của 50 trường đại học vào chung một chỉ mục vector mà lập trình viên quên <code>WHERE tenant_id = currentUser.universityId</code> (hoặc dùng chung khoá cache Redis <code>rec:v2:similar:doc_42</code> thiếu <code>tenant_id</code>), sinh viên trường A bỗng thấy tiêu đề và link tài liệu mật của trường B ngay trong khung &quot;Tài liệu tương tự&quot;. Luôn ép phạm vi <code>tenant_id</code> ở <em>cả hai tầng</em> (lọc truy vấn vector + khoá cache phục vụ) và viết bài test tự động kiểm tra cách ly chéo giữa các trường.</li>
  <li><strong>Đòn 3 — Đốt sạch ngân sách Embedding &amp; nhiễu môi trường:</strong> Nếu nội dung do người dùng gửi lên (bình luận, bài spam, sửa liên tục) kích hoạt gọi thẳng API embedding mà không có rate limit, debounce hay chốt <code>content_hash</code>, chỉ một vòng lặp lỗi hay một script phá hoại cũng đủ đốt sạch tiền API trong một đêm. Nhớ bài học vận hành thật của <code>cuongthai.com</code>: mọi job AI chạy nền phải <strong>mặc định TẮT</strong> trừ khi bật chủ động, mọi pipeline phải qua trần tiền mềm/cứng theo ngày, và môi trường dev/test bắt buộc dùng hộp cát giả lập (tuyệt đối không chạm khoá hay bucket thật — lỗi rất hay gặp khiến tệp thử lọt lên production).</li>
</ul>

<h3>6. Nếu… thì sao? 4 kịch bản sự cố và suy giảm có chủ đích</h3>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Nếu job batch 3 giờ sáng bị sập giữa chừng hoặc tính ra bảng hàng xóm rỗng thì sao?</div><div class="lz-nsub">Vì job luôn ghi vào phiên bản chờ <code>v2</code> chứ không bao giờ ghi đè tại chỗ lên <code>v1</code>, <strong>Quality Gate</strong> phát hiện ngay độ phủ tụt dưới 95%, dừng trước bước lật <code>serving_pointer</code> và bắn cảnh báo. Người dùng vẫn thấy gợi ý <code>v1</code> hợp lệ bình thường (<em>stale-while-error — dùng bản cũ an toàn khi bản mới lỗi</em>) trong lúc đội trực kiểm tra vào giờ hành chính.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Nếu Vector DB hoặc bản sao đọc <code>pgvector</code> đột ngột chậm quá 80 ms vào giờ cao điểm?</div><div class="lz-nsub">Tuyệt đối không để một khung &quot;Bài học tương tự&quot; làm sập hay kéo chậm trang học chính! Bọc mọi lệnh tra cứu vector online bằng <strong>timeout cứng 60–80 ms + cầu dao (circuit breaker)</strong>. Khi ngắt mạch, trả ngay danh sách Top-K cache trong Redis (hoặc bài phổ biến cùng khoá học) kèm cờ <code>fallbackUsed: true</code> để p99 trang chính luôn xanh.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Nếu giảng viên vừa đăng một bài lab mới lúc 14:00 ngay trước giờ học?</div><div class="lz-nsub">Đợi tới batch 3 giờ sáng nghĩa là cả buổi chiều bài mới đó không có gợi ý nào. Hãy bắn một <strong>job Nearline nhúng lẻ 1 mục</strong> ngay khi xuất bản: nhúng bài đó (~200 ms), tra chỉ mục hiện có lấy Top-30 hàng xóm vector gần nhất, ghi vào phiên bản hiện hành với nhãn <code>vector_coldstart</code> và <strong>xoá khoá cache Redis tương ứng</strong> (<code>DEL rec:{active_version}:{tenant}:{newId}</code>). Phải kèm thêm hai việc để không bị gãy: (1) <strong>Chèn hàng xóm chiều ngược:</strong> chèn chính bài mới làm hàng xóm (<code>target_id = newId</code>) của các bài cũ gần nghĩa nhất (và xoá khoá Redis của những bài cũ đó) — hoặc dành một ô khám phá online — nếu không thì người học các bài cũ chẳng bao giờ thấy bài lab mới; (2) <strong>An toàn khi batch lật phiên bản:</strong> nếu một batch dựng <code>v2</code> đang chạy từ ảnh chụp trước <code>14:00</code>, khi lật <code>v1 &rarr; v2</code> gợi ý của bài mới sẽ biến mất trừ khi trước hoặc ngay lúc lật bạn chạy <strong>nạp bù các mục xuất bản sau mốc <code>T_snapshot</code></strong> (hoặc nearline ghi song song vào cả bản hiện hành lẫn bản đang dựng) rồi xoá các khoá Redis liên quan.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Nếu hệ gợi ý tạo ra bong bóng lọc (chỉ quanh quẩn đúng 10 bài cũ phổ biến được bấm mãi)?</div><div class="lz-nsub">Đồng xuất hiện thuần sẽ khuếch đại mãi những bài đã nổi sẵn vì người dùng chỉ bấm được thứ bạn hiện ra (<em>position bias / filter bubble</em>). Phá vòng lặp gọn gàng bằng cách: ép trần <code>MAX_PER_COURSE = 2</code>, trộn thêm tín hiệu vector nội dung (không phụ thuộc lượt click cũ), và dành 1 ô khám phá (vd ô số #5) cho bài mới có điểm vector cao nhưng còn ít lượt hiển thị.</div></div></div>
</div>

<h3>7. Ở công ty làm thế nào? Tiến hoá 3 giai đoạn, đo offline/online và quy trình rollback</h3>

<table>
  <thead>
    <tr>
      <th>Giai đoạn</th>
      <th>Kiến trúc khuyến nghị</th>
      <th>Chỉ số bắt buộc theo dõi</th>
      <th>Ngưỡng kích hoạt nâng cấp</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Giai đoạn 1 · Khởi đầu / Quy mô trường</strong><br />(<code>cuongthai.com</code>, EduHive: &lt; 50k mục, 1 VPS 6 GB)</td>
      <td>Batch đêm bằng Node.js/BullMQ tính mục-tới-mục + <code>pgvector</code> <code>halfvec</code> (quét chính xác hoặc HNSW nhỏ) &rarr; ghi bảng Top-30 có phiên bản + cache Redis &rarr; API online lọc bài đã học/ẩn.</td>
      <td>p99 phục vụ (&lt; 30 ms), tỉ lệ trúng cache (&gt; 70%), thời gian chạy batch &amp; độ phủ %, tiền embedding mỗi ngày ($).</td>
      <td>Kho vượt ~50k–100k mục, job batch làm chậm CSDL ghi chính, hoặc sản phẩm cần tìm vector cá nhân hoá theo từng phiên thời gian thực.</td>
    </tr>
    <tr>
      <td><strong>Giai đoạn 2 · Tăng trưởng</strong><br />(50k–500k mục, 20–200 QPS đỉnh)</td>
      <td>Bản sao đọc PostgreSQL riêng chạy <code>pgvector</code> HNSW (<code>halfvec</code>) hoặc 1 node Qdrant/Milvus + worker Nearline nhúng bài mới và cập nhật tập loại trừ tức thì + phân phiên bản A/B.</td>
      <td>Offline <code>Recall@10</code> / <code>NDCG@10</code>, online CTR, <strong>tỉ lệ hoàn thành bài học</strong> (đừng chỉ nhìn click!), tỉ lệ fallback (&lt; 1%), độ trễ nearline (&lt; 5s).</td>
      <td>RAM vector vượt giới hạn 1 máy (~16–64 GB), QPS đòi phân mảnh ngang, hoặc cần mô hình rerank ML nhiều tầng.</td>
    </tr>
    <tr>
      <td><strong>Giai đoạn 3 · Quy mô lớn</strong><br />(1M+ mục, 500+ QPS đỉnh)</td>
      <td>Kiến trúc 3 tầng kiểu Netflix: warehouse/Spark huấn luyện offline &amp; embedding hai tháp (two-tower) &rarr; cụm Vector DB HA phân mảnh + kho đặc trưng nearline &rarr; sinh ứng viên đa nguồn + rerank online + feature flag.</td>
      <td>p99 đầu-cuối (&lt; 100 ms), lệch điểm chạy bóng (shadow drift), mức tăng tỉ lệ hoàn thành/giữ chân trong A/B test dài hạn, cân bằng recall vs độ trễ đuôi từng shard.</td>
      <td>Triển khai đa vùng (multi-region cells) và tối ưu khám phá theo ngữ cảnh thời gian thực.</td>
    </tr>
  </tbody>
</table>

<p><strong>Checklist design doc, ADR, đo lường, thử tải và rollback khi đi làm:</strong> Trước khi xin ngân sách dựng một Vector DB riêng trong buổi review thiết kế, hãy viết một bản <strong>ADR (Architecture Decision Record — bản ghi quyết định kiến trúc)</strong> kẹp đúng bảng tính Demo 1: <em>số mục &times; số chiều &times; 2 byte (<code>halfvec</code>)</em>, chứng minh xem bảng Top-30 tính trước đã giải được 90% nhu cầu chưa, và chi phí trên mỗi 1 triệu request là bao nhiêu. Tuyệt đối không chốt mô hình mới chỉ dựa vào điểm <code>Recall@K</code> offline — vì dữ liệu quá khứ luôn dính thiên lệch vị trí (position bias); mọi thay đổi mô hình phải qua <strong>A/B test online</strong> theo dõi <em>chỉ số chất lượng thật</em> (như <strong>tỉ lệ hoàn thành bài học</strong> và <strong>tỉ lệ bấm ẩn</strong>, không tối ưu mù quáng click câu view — nhớ định luật Goodhart ở <a href="/courses/system-design/learn?lessonSlug=sysd-6-3-xep-hang">Bài 6.3</a>). Khi thử tải bằng <strong>k6</strong> (xem thêm khoá <a href="/courses/performance-load-testing">Performance &amp; Load Testing</a>), phải phát lại phân phối độ phổ biến lệch thật (quy luật 80/20) thay vì bắn ID ngẫu nhiên đều, đồng thời tiêm thử độ trễ 200 ms vào tầng vector để kiểm chứng cầu dao fallback. Cuối cùng, giữ ấm <code>model_version = v1</code> trên cả PostgreSQL và Redis suốt 24 giờ sau khi lật <code>serving_pointer</code> sang <code>v2</code> để quay lui là một lệnh lật con trỏ 1 mili-giây chứ không phải chạy lại batch 2 tiếng giữa sự cố.</p>

<h3>8. Phỏng vấn viên sẽ hỏi</h3>

<ol>
  <li><strong>[Intern / Fresher] &quot;Sao không viết luôn một câu SQL <code>JOIN</code> trên bảng <code>user_events</code> mỗi lần sinh viên mở bài học để hiện hộp &apos;Người học bài này cũng học&apos;?&quot;</strong>
    <ul>
      <li><em>Trả lời mẫu:</em> Phép tự ghép (self-join) trực tiếp trên <code>user_events</code> nặng dần theo tổng lịch sử tương tác và chạy lặp đi lặp lại cho đúng những bài phổ biến nhất ở mỗi lượt tải trang. Khi có nhiều người xem cùng lúc, nó chiếm sạch CPU và pool kết nối PostgreSQL, làm chậm cả đăng nhập lẫn đặt chỗ. Vì danh sách &quot;bài tương tự&quot; không cần số liệu đồng xuất hiện tươi tới từng mili-giây, tính trước Top-30 ở batch offline rồi lưu vào bảng/Redis biến câu JOIN nhiều giây thành lệnh tra <code>O(1)</code> dưới 5 ms.</li>
      <li><em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Nếu tính từ đêm qua, lỡ sinh viên vừa học xong bài B cách đây 5 phút thì sao?&quot; &rarr; Đó là lý do ta tách <strong>sinh ứng viên (offline, Top-30)</strong> khỏi <strong>lọc cá nhân (online)</strong>: API lấy 30 ứng viên tính sẵn rồi trừ đi tập bài sinh viên vừa hoàn thành/bấm ẩn theo thời gian thực trước khi trả về Top-5.</li>
      <li><em>Lỗi hay gặp:</em> Đòi &quot;dựng ngay mạng nơ-ron / Pinecone&quot; thay vì giải thích trước nguyên lý tính trước offline + lọc online.</li>
    </ul>
  </li>
  <li><strong>[Junior · 0–1 năm] &quot;Đội anh đã tính trước và lưu Top-5 bài tương tự cho mỗi bài vào Redis, nhưng mấy bạn học chăm hay thấy khung gợi ý chỉ còn 1–2 thẻ, thậm chí trống trơn. Vì sao?&quot;</strong>
    <ul>
      <li><em>Trả lời mẫu:</em> Đó là lỗi kinh điển <strong>không lấy dư (thiếu over-fetch margin)</strong>. Người học chăm đã hoàn thành 3–4 bài trong Top-5 đó, hoặc có bài vừa bị ẩn/lưu trữ. Khi bộ lọc online gạt chúng ra khỏi danh sách 5 phần tử thì chẳng còn lại mấy thẻ. Cách sửa: tính trước và lưu <strong>Top-30</strong> ứng viên cho mỗi bài, lọc online các bài đã học/ẩn/lưu trữ kèm ép đa dạng khoá học, và nối thêm thang dự phòng (Cold-Start / phổ biến cùng lộ trình) để khung gợi ý không bao giờ thiếu thẻ.</li>
      <li><em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Sao không tính trước riêng một danh sách Top-5 cho từng cặp <code>(user, item)</code> ngay ở offline?&quot; &rarr; Nổ tổ hợp! 150.000 người &times; 100.000 bài = 15 tỉ cặp, mà phần lớn chẳng ai mở tới. Lưu 100.000 danh sách Top-30 theo bài + 150.000 tập loại trừ nhỏ theo từng người tiết kiệm bộ nhớ hàng nghìn lần và phản ứng với bài vừa học xong trong vài giây.</li>
      <li><em>Lỗi hay gặp:</em> Đề xuất bỏ bộ lọc &quot;bài đã học&quot; cho khỏi trống khung — gợi ý lại đúng bài người ta vừa học xong sẽ làm mất niềm tin ngay lập tức.</li>
    </ul>
  </li>
  <li><strong>[Mid · 1–3 năm] &quot;Thiết kế tính năng &apos;Bài học tương tự&apos; cho 100.000 bài, yêu cầu bài mới đăng có gợi ý ngay lập tức và vẫn nối được các bài cùng chủ đề dù khác hoàn toàn từ khoá. Bạn kết hợp vector search và đồng xuất hiện thế nào?&quot;</strong>
    <ul>
      <li><em>Trả lời mẫu:</em> Dùng <strong>kiến trúc lai offline + nearline</strong>. Lưu embedding dạng <code>halfvec(1536)</code> trong PostgreSQL <code>pgvector</code> có chỉ mục HNSW cosine (~<code>469 MB</code> RAM cho 100k bài — vừa gọn một bản sao đọc). Chốt gọi API embedding bằng <code>content_hash</code> để không đốt tiền cho bài cũ. Chạy batch đêm tính đồng xuất hiện mục-tới-mục có hệ số co (shrinkage) + độ tương đồng vector, trộn điểm (tổ hợp có trọng số hoặc Reciprocal Rank Fusion <code>1/(60+rank)</code>), qua Quality Gate rồi lật nguyên tử <code>serving_pointer</code>. Khi bài mới xuất bản (Item Cold-Start), worker nearline nhúng riêng bài đó trong &lt; 2 giây và ghi ngay Top-30 hàng xóm vector thuần để bài mới có gợi ý trước khi có lượt click đầu tiên.</li>
      <li><em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Sao không bỏ hẳn lọc cộng tác mà dùng mỗi vector search cho gọn?&quot; &rarr; Embedding chỉ đo <em>độ giống nhau về mặt câu chữ/chủ đề</em>, không biết được <em>thứ tự sư phạm</em> hay <em>chất lượng bài</em>. Hai bài có thể rất giống chữ nhưng một bài quá khó hoặc lỗi thời; hành vi hoàn thành thật của hàng nghìn học viên cho biết bài nào thực sự giúp họ tiến bộ tiếp theo.</li>
      <li><em>Lỗi hay gặp:</em> Viết truy vấn <code>ORDER BY embedding &lt;-&gt; $1</code> trên chỉ mục cosine (lệch toán tử làm PostgreSQL âm thầm bỏ qua HNSW!) hoặc quên kiểm <code>content_hash</code>.</li>
    </ul>
  </li>
  <li><strong>[Senior · 3+ năm] &quot;Hệ thống đa trường của công ty phục vụ 50 trường đại học trên cùng một chỉ mục vector. Các trường nhỏ (~1–2% tài liệu) kêu khung &apos;Tài liệu lab tương tự&apos; gần như luôn trống, ĐỒNG THỜI có kẻ dùng bot định đẩy bài spam lên Top gợi ý của khoá nóng nhất. Chẩn đoán và thiết kế phương án xử lý cả hai.&quot;</strong>
    <ul>
      <li><em>Trả lời mẫu:</em> Vấn đề 1 là <strong>đói kết quả do lọc sau (ANN Post-Filter Starvation)</strong>: chỉ mục vector lấy Top-10 toàn cục trước rồi mới lọc <code>WHERE tenant_id = &apos;uni_42&apos;</code>; ở tỉ trọng 1–2%, gần như không có mục nào trong Top-10 thuộc trường đó (Demo 3 đo trung bình <code>0,16/5</code> và 100% truy vấn bị thiếu/rỗng). Cách sửa: dùng <strong>lọc trước / phân vùng theo tenant</strong> (phân vùng bảng hoặc partial index theo trường; với trường nhỏ ~400 tài liệu, lọc B-tree theo <code>tenant_id</code> rồi quét cosin chính xác tốn cỡ dưới một đến vài mili-giây mà đạt 100% recall, hoặc bật chủ động iterative scan trên <code>pgvector</code> 0.8+ bằng <code>SET LOCAL hnsw.iterative_scan = strict_order</code> / <code>relaxed_order</code> trong transaction kèm để ý giới hạn <code>hnsw.max_scan_tuples</code>, hoặc dùng payload index trên Qdrant) VÀ đưa <code>tenant_id</code> vào mọi khoá cache Redis để chống rò dữ liệu liên trường. Vấn đề 2 là <strong>đầu độc đồng xuất hiện (Shilling Attack)</strong>: đừng chỉ dựa vào cổng dwell do client gửi — kết hợp <strong>đo thời gian / xác minh hoàn thành ở phía server</strong>, trọng số tin cậy tài khoản + <code>MIN_SUPPORT</code> + shrinkage, khử trùng mỗi người/mục, <strong>rate limit</strong> và <strong>phát hiện cụm tài khoản bất thường</strong> trước khi lật <code>serving_pointer</code>.</li>
      <li><em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Nếu có 1 trường lớn phình tới 200.000 tài liệu nội bộ trong khi 49 trường kia mỗi trường chỉ có 500 tài liệu thì sao?&quot; &rarr; Áp <strong>chiến lược phân tầng</strong>: trường nhỏ (&lt; 5.000 tài liệu) dùng B-tree <code>tenant_id</code> + quét chính xác (không tốn RAM dựng HNSW riêng), còn trường lớn cấp riêng một partial HNSW index hoặc partition/collection riêng.</li>
      <li><em>Lỗi hay gặp:</em> Chỉ tăng <code>LIMIT</code> toàn cục của ANN từ 10 lên 50 rồi hy vọng lọc sau sẽ đủ — ở tỉ trọng 1%, ngay cả <code>LIMIT 50</code> trung bình cũng chỉ vớt được 0,5 kết quả và vẫn gãy bất chợt.</li>
    </ul>
  </li>
</ol>

<h3>9. Chạy thử từng bước trên máy bạn</h3>

<p>Yêu cầu: <strong>Node.js 22.13+</strong> (<code>node:sqlite</code> chạy thẳng không cần cờ từ Node 22.13 / 23.4; nếu máy bạn dùng Node 22.5–22.12 hãy thêm <code>--experimental-sqlite</code>; máy soạn chạy Node v26.8.1). Cả 3 chương trình chỉ dùng module tích hợp sẵn của Node.js — không <code>npm install</code>, không Docker, không mở cổng mạng. Đứng ở thư mục gốc dự án và chạy:</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Bảng ước lượng: quét toàn bộ online vs tính trước offline, RAM vector (f32/halfvec/HNSW), chi phí</span>
node chay/sysd-10-2-goi-y/01-uoc-luong-goi-y-va-vector.mjs

<span class="tok-comment"># 2. Pipeline Offline -&gt; Tráo nguyên tử -&gt; Over-fetch Online + Cold-Start + Chống đầu độc trên node:sqlite</span>
node chay/sysd-10-2-goi-y/02-pipeline-offline-online-sqlite.mjs

<span class="tok-comment"># 3. Đo thật Vector Search: 0 từ trùng khớp, Exact vs IVF ANN (20k vector), Bẫy Post-Filter đa trường</span>
node chay/sysd-10-2-goi-y/03-vector-search-bai-hoc-tuong-tu.mjs</code></pre>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li><strong>Mô phỏng nâng cấp lên vector 3.072 chiều ở 5 triệu DAU và 2 triệu mục:</strong> Chạy <code>EMBED_DIM=3072 REC_CACHE_HIT_PCT=85 LARGE_DAU=5000000 LARGE_ITEMS=2000000 node chay/sysd-10-2-goi-y/01-uoc-luong-goi-y-va-vector.mjs</code>. Kiểm tra xem việc tăng gấp đôi số chiều + gấp đôi số mục đẩy RAM <code>float32</code> lên <strong><code>22,89 GB</code></strong> (và <code>HNSW f16</code> lên <strong><code>18,31 GB</code></strong>), trong khi cận dưới payload nhị phân Top-30 thô ở mức <strong><code>915,5 MB</code></strong> (lưu ý bảng PostgreSQL thật gồm header, index và 2 phiên bản sẽ lớn gấp nhiều lần — hàng chục GB ở 2 triệu mục!). Đồng thời xác nhận <code>PA3</code> ($950/tháng) giảm xuống còn <strong><code>$0,63 / 1 triệu lượt</code></strong> còn quét toàn bộ online lên tới <code>35.555.555,6 MFLOP/s</code>.</li>
  <li><strong>Tăng đòn tấn công đầu độc bấm nhanh lên 200 bot, siết đa dạng và thử làm trượt Quality Gate thật:</strong> Chạy <code>BOT_ACCOUNTS=200 MAX_PER_COURSE=1 MIN_SUPPORT=5 node chay/sysd-10-2-goi-y/02-pipeline-offline-online-sqlite.mjs</code>. Xác nhận khi không phòng thủ, <code>spam-999</code> leo thẳng lên <strong><code>#2</code></strong> (<code>co=0.878</code>, vượt qua cả <code>pg-11-4</code>!), còn bộ lọc 3 lớp gạt <strong><code>400</code></strong> sự kiện bấm nhanh 4s và loại <code>spam-999</code> từ nhóm bot thô này khỏi Top-5 — đồng thời <code>MAX_PER_COURSE=1</code> dàn đều 5 gợi ý cho <code>khanh</code> qua <strong>5 khoá học khác nhau</strong> (<code>postgresql</code>, <code>system-design</code>, <code>api-design</code>, <code>nodejs</code>, <code>redis</code>). Sau đó chạy thử <code>MIN_SUPPORT=50 node chay/sysd-10-2-goi-y/02-pipeline-offline-online-sqlite.mjs</code> để tận mắt thấy Quality Gate thật sự ném lỗi <code>QUALITY_GATE_FAILED: warmCoPct=23.1%</code> và huỷ lật con trỏ!</li>
  <li><strong>Tăng gấp đôi kho vector lên 40.000 mục với một trường đại học chỉ chiếm 1%:</strong> Chạy <code>CATALOG_SIZE=40000 NLIST=100 TENANT_SHARE_PCT=1 node chay/sysd-10-2-goi-y/03-vector-search-bai-hoc-tuong-tu.mjs</code>. Quan sát bộ nhớ Float32 tăng gấp đôi lên <code>19,53 MB</code> (so với <code>9,77 MB</code> <code>halfvec</code>), <code>IVF nprobe=1</code> tăng tốc p95 khoảng <code>20×+</code> (~<code>89,9%</code> Recall@10) và <code>nprobe=4</code> đạt <strong><code>96,1%</code> Recall@10</strong> ở mức tăng tốc ~<code>9×</code> (số mili-giây cụ thể tuỳ CPU máy bạn), trong khi lọc sau ngây thơ trên trường chiếm <code>1,08%</code> tụt thảm xuống chỉ còn <strong><code>0,10 / 5</code></strong> kết quả (<code>50/50</code> truy vấn đói) so với <strong><code>5,00 / 5</code></strong> và <code>0</code> rò rỉ khi lọc trước theo phân vùng.</li>
  <li><strong>Câu hỏi tự kiểm thiết kế cho LabFlow Chương 13 (tự viết câu trả lời trước, rồi mới xem gợi ý):</strong> Trên <strong>LabFlow</strong> (50 trường đại học, ~80.000 tài liệu hướng dẫn lab và thiết bị), bạn cần khung &quot;Tài liệu lab tương tự&quot; thoả 4 điều kiện: (a) giảng viên vừa tải lên tài liệu mới 10 phút trước giờ học là phải có gợi ý liền, (b) tuyệt đối không hiện tài liệu nội bộ trường B cho trường A, (c) không gợi ý lại tài liệu sinh viên vừa đọc xong, và (d) chạy gọn trên hạ tầng Giai đoạn 1 không phát sinh hoá đơn AI bất ngờ. Hãy nêu rõ cách chia offline/nearline, cách lưu vector, vị trí đặt bộ lọc trường và chốt chi phí.</li>
</ol>
<p><strong>Gợi ý cho mục 4.</strong> LabFlow là bản thiết kế của bạn nên bài không đưa đáp án. Kẹt ở đâu thì mở từng nấc một.</p>
<details><summary><strong>Gợi ý nấc 1/3 — hướng nghĩ</strong></summary>
<ul>
  <li>Chia việc theo tốc độ: việc nào để đêm được, việc nào phải xong trong vài phút sau khi tải lên, việc nào phải làm ở mỗi lượt xem?</li>
  <li>Yêu cầu (a) làm hỏng thiết kế chỉ chạy đêm. Thêm một việc nhỏ nào thì đủ mà không phải tính lại tất cả?</li>
  <li>Với (b), so lọc trước với lọc sau khi tìm hàng xóm gần nhất. Nhìn lại trường chiếm 1% ở Demo 3 đã bị gì.</li>
  <li>Với (d), cái gì ngăn một tài liệu bị nhúng hai lần, và cái gì chặn hoá đơn vượt mức bạn đặt?</li>
</ul>
</details>
<details><summary><strong>Gợi ý nấc 2/3 — bài cần ôn</strong></summary>
<p><a href="/courses/system-design/learn?lessonSlug=sysd-10-2-goi-y">Demo 2 và 3 của bài này</a> (chốt chất lượng, lọc trước so với lọc sau); <a href="/courses/system-design/learn?lessonSlug=sysd-3-3-hang-doi">Bài 3.3</a> (việc chạy nền); <a href="/courses/system-design/learn?lessonSlug=sysd-10-4-lab">Lab 10.4</a> (ví dụ làm trọn vẹn: SkillArena).</p>
</details>
<details><summary><strong>Gợi ý nấc 3/3 — khung trống để điền</strong></summary>
<table>
  <thead><tr><th>Yêu cầu</th><th>Chạy lúc nào (đêm / vài phút / mỗi lượt xem)</th><th>Lưu gì</th><th>Chứng minh thế nào</th></tr></thead>
  <tbody>
    <tr><td>(a) tài liệu mới 10 phút trước giờ học</td><td>…</td><td>…</td><td>…</td></tr>
    <tr><td>(b) không lộ giữa các trường</td><td>…</td><td>…</td><td>…</td></tr>
    <tr><td>(c) ẩn bài đã học xong</td><td>…</td><td>…</td><td>…</td></tr>
    <tr><td>(d) không có hoá đơn bất ngờ</td><td>…</td><td>…</td><td>…</td></tr>
  </tbody>
</table>
</details>
<p><strong>Đạt khi:</strong> Cả 3 script thoát mã <code>0</code> ở tham số mặc định và ghi đè hợp lệ, <code>MIN_SUPPORT=50</code> kích hoạt thật <code>QUALITY_GATE_FAILED</code> ở Demo 2, Demo 2 cho thấy <code>spam-999</code> từ nhóm bot click nhanh bị gạt khỏi Top-5 ở <code>v4_defended</code> và trả đủ <code>5/5</code> khi Over-fetch, Demo 3 hiện rõ đường cong tốc độ–recall cùng <code>0</code> rò rỉ liên trường, và mỗi dòng trong bảng LabFlow của bạn có thời điểm chạy, nơi lưu và cách kiểm.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Offline / Nearline / Online Tiers (kiến trúc gợi ý 3 tầng)</span><span class="v">Mô hình tách việc (Netflix 2013): tính nặng theo lô ở offline, cập nhật sự kiện trong vài giây ở nearline, và tra cứu + lọc dưới 50 ms ở online.</span></div>
  <div class="kv"><span class="k">Item-to-Item Collaborative Filtering (lọc cộng tác mục-tới-mục)</span><span class="v">Tính trước độ tương đồng giữa các mục dựa trên lượt cùng tương tác (Amazon 2003) để chi phí phục vụ online chỉ phụ thuộc vài mục người dùng vừa xem.</span></div>
  <div class="kv"><span class="k">Atomic Serving Pointer Swap (tráo con trỏ phục vụ nguyên tử)</span><span class="v">Ghi trọn vẹn ảnh chụp gợi ý mới vào phiên bản <code>v2</code>, kiểm qua Quality Gate rồi lật một con trỏ <code>v1 → v2</code> không gián đoạn và quay lui trong 1 giây.</span></div>
  <div class="kv"><span class="k">Over-Fetch + Online Post-Filter (lấy dư &amp; lọc thời gian thực)</span><span class="v">Lưu sẵn Top-30 ứng viên thay vì Top-5 để sau khi gạt bài đã học, vừa ẩn hoặc vừa archive vẫn còn đủ 5 thẻ đa dạng.</span></div>
  <div class="kv"><span class="k">Embedding &amp; Cosine Similarity (vector nhúng &amp; tương đồng cosin)</span><span class="v">Chuyển văn bản thành toạ độ ngữ nghĩa và đo độ gần theo góc (trở thành tích vô hướng khi chuẩn hoá L2), nối được hai bài dù không trùng từ khoá nào.</span></div>
  <div class="kv"><span class="k">ANN (IVFFlat / HNSW) &amp; Recall@K (tìm hàng xóm gần đúng &amp; độ phủ Top-K)</span><span class="v">Chỉ mục chỉ rà một phần nhỏ kho vector để nhanh hơn 10×–50×, đo độ chính xác bằng tỉ lệ trùng khớp với kết quả quét chính xác Top-K.</span></div>
  <div class="kv"><span class="k">Post-Filter Starvation (đói kết quả do lọc sau)</span><span class="v">Hiện tượng chỉ mục ANN lấy Top-K toàn cục trước rồi mới lọc theo <code>tenant_id</code> khiến trường nhỏ nhận kết quả rỗng (khắc phục bằng lọc trước, phân vùng hoặc iterative scan).</span></div>
  <div class="kv"><span class="k">Content-Hash Gating (cổng kiểm băm nội dung)</span><span class="v">Lưu mã băm SHA-256 của văn bản + phiên bản model để pipeline chỉ nhúng lại những mục thực sự thay đổi, chặn cháy ví API embedding.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Đẩy việc nặng sang offline; giữ đường phục vụ online ở mức <code>O(1)</code>:</strong> Demo 1 cho thấy quét toàn bộ online tăng theo tích <code>QPS &times; N &times; D</code> (lên tới <strong><code>3,56 TFLOP/s</code></strong> ở 2 triệu DAU / 1 triệu mục), trong khi tính trước Top-30 kèm cache hit 70% hạ tải về gốc còn <strong><code>10.417 cmp/s</code></strong>. Cận dưới payload nhị phân Top-30 thô là <strong><code>457,8 MB</code></strong> ở 1 triệu mục (<code>2,3 MB</code> ở 5.000 bài), còn dung lượng PostgreSQL thực tế (header dòng, cột <code>TEXT</code>, index, 2 phiên bản) hay JSON Redis cỡ vài trăm byte mỗi cặp (hàng chục MB ở 5k bài; nhiều GB đến hàng chục GB ở 1M bài — kiểm bằng <code>pg_total_relation_size</code>).</li>
  <li><strong>Luôn đánh phiên bản ảnh chụp, đặt Quality Gate và tráo con trỏ nguyên tử:</strong> Không bao giờ ghi đè từng dòng lên bảng gợi ý đang phục vụ. Dựng xong <code>v2</code> ở bên cạnh, kiểm các chốt thực sự có thể trượt (độ phủ, 0 bài archived, độ phủ <code>co_score</code> bài ấm, biên độ điểm và độ lệch so với <code>v1</code>), nạp bù mục nearline đăng sau <code>T_snapshot</code>, lật nguyên tử <code>serving_pointer: v1 &rarr; v2</code>, và giữ ấm <code>v1</code> để quay lui trong 1 giây.</li>
  <li><strong>Lấy dư Top-30 và lọc loại trừ theo thời gian thực ở tầng online:</strong> Demo 2 chứng minh lưu mỗi Top-5 làm người học chăm chỉ còn <code>2/5</code> thẻ sau khi bỏ bài đã học, vừa ẩn và vừa archive; over-fetch Top-15/Top-30 + ép trần <code>MAX_PER_COURSE</code> + thang dự phòng Cold-Start bảo đảm khung gợi ý luôn đầy đủ và tươi mới.</li>
  <li><strong>Ghép đồng xuất hiện với Vector Search (và nhớ dùng <code>halfvec</code>):</strong> Về nguyên lý, Cosine Similarity nối được hai bài cùng bản chất dù <strong>0 từ trùng khớp</strong> (Demo 3 Phần A dùng vector 8 chiều gõ tay giả lập chỉ để minh hoạ công thức, không chứng minh chất lượng model thật) và hỗ trợ khởi đầu lạnh bài mới; <code>halfvec</code> cắt 50% RAM vector, và rà <code>4/64</code> cụm IVF trên dữ liệu giả lập dùng lại tâm sinh đạt p95 nhanh hơn <strong><code>6,5&times;</code></strong> với <strong><code>97,4%</code> Recall@10</strong> (IVFFlat k-means thực tế thường có recall thấp hơn).</li>
  <li><strong>Cấm lọc sau ngây thơ cho tenant nhỏ trên ANN Top-K — và phòng thủ bot vượt trên cổng dwell ở client:</strong> Demo 3 chứng minh lọc sau ngây thơ làm đói <code>50/50</code> truy vấn (<code>0,16/5</code> kết quả) ở trường chiếm <code>1,79%</code> (sửa bằng phân vùng theo tenant, B-tree pre-filter + quét chính xác cho trường nhỏ, hoặc bật chủ động <code>hnsw.iterative_scan</code> + khoá cache kèm <code>tenant_id</code>), còn bộ lọc 3 lớp ở Demo 2 chặn được nhóm bot bấm nhanh 4 giây — trong production cần thêm đo thời gian/hoàn thành ở phía server, trọng số tin cậy, rate limit và phát hiện cụm tài khoản bất thường.</li>
  <li><strong>Đi tiếp trên bản đồ khoá học:</strong> Đào sâu kỹ thuật chunking, model embedding, tinh chỉnh HNSW và dựng RAG hoàn chỉnh ở khoá <a href="/courses/rag-vector-search">RAG, Embeddings &amp; Vector Search</a> — còn ngay bài tiếp theo trong khoá này, <a href="/courses/system-design/learn?lessonSlug=sysd-10-3-bang-xep-hang">Bài 10.3</a> sẽ thiết kế bảng xếp hạng và bộ đếm thời gian thực bằng Redis Sorted Set và HyperLogLog.</li>
</ul>

<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức PostgreSQL — Chỉ mục, Phân vùng &amp; Extension</span><span class="lc-sub">Tài liệu gốc về bảng phục vụ ACID, chỉ mục cục bộ (partial index), phân vùng theo tenant và mở rộng PostgreSQL cho tải vector.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Redis — Bộ đệm, Set &amp; Sorted Set</span><span class="lc-sub">Tài liệu gốc cho khoá cache Top-K có phiên bản, tập loại trừ nearline theo người dùng và chiến lược TTL.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Site Reliability Engineering (Google SRE Book)</span><span class="lc-sub">Kinh nghiệm về ngân sách độ trễ đuôi p99, cầu dao (circuit breaker) và suy giảm có chủ đích khi dịch vụ gợi ý quá giờ.</span></span>
</a>
<a class="link-card" href="https://github.com/donnemartin/system-design-primer" target="_blank" rel="noopener">
  <span class="lc-ico">🗺️</span>
  <span class="lc-body"><span class="lc-title">The System Design Primer (GitHub)</span><span class="lc-sub">Tài liệu mở kinh điển về hệ thống đọc nhiều, đánh đổi tính trước offline vs phục vụ online và ước lượng tải.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Node.js API — node:sqlite, node:crypto &amp; node:perf_hooks</span><span class="lc-sub">Tài liệu gốc về <code>DatabaseSync</code>, băm nội dung SHA-256 và đo độ trễ độ phân giải cao <code>performance.now()</code> dùng trong Demo 1–3.</span></span>
</a>
</div>
`,
    },
    {
      title: "10.3 — Real-time leaderboards and counters|||10.3 — Bảng xếp hạng và bộ đếm thời gian thực",
      slug: "sysd-10-3-bang-xep-hang",
      type: "LESSON",
      isFreePreview: true,
      description: "Thiết kế bảng xếp hạng và bộ đếm thời gian thực ở quy mô lớn: ước lượng RAM và tải ghi DB bằng mã, Redis Sorted Set với phá hoà 53-bit và Around-Me, đếm lượt xem duy nhất bằng HyperLogLog kèm PFMERGE, gom lô bộ đếm với Double-Buffer RENAME và idempotency chống cộng trùng, cùng phục hồi sau sự cố và chống bot.",
      content: `
${G10_3}
<div class="ml-en">
<span class="eyebrow">Chapter 10 · Lesson 10.3 · Case study: search, recommendations and leaderboards</span>
<h2>Real-time leaderboards and counters at scale: Sorted Sets, HyperLogLog, and batched database writes</h2>
<p class="lead">In <a href="/courses/system-design/learn?lessonSlug=sysd-10-1-tim-kiem">Lesson 10.1</a> and <a href="/courses/system-design/learn?lessonSlug=sysd-10-2-goi-y">Lesson 10.2</a>, you built fast search and offline-to-online recommendations over a mostly static catalog. Now flip the workload: <strong>tens of thousands of users are mutating scores and triggering page views every second</strong>, yet every student still expects their live rank, their neighbors (&quot;Around-Me&quot;), and a lesson&apos;s view counter to stay snappy under 50 ms. Running <code>ORDER BY score DESC</code>, <code>COUNT(DISTINCT user_id)</code>, or <code>UPDATE lessons SET views = views + 1</code> directly against PostgreSQL on every request collapses under row locks, MVCC dead-tuple bloat, and RAM pressure. In this lesson you will size leaderboard RAM, unique-viewer memory, and write contention with runnable code; benchmark real <strong>Redis Sorted Sets</strong> (53-bit tie-breaking, Lua atomic updates, Around-Me) and <strong>HyperLogLog</strong> (sparse-to-dense 12 KB payload, <code>PFMERGE</code> across days vs. exact <code>SET</code>) on a live local <code>redis-server</code>; and build a crash-safe <strong>batched write-behind counter flusher</strong> with atomic double-buffer <code>RENAME</code>, idempotent <code>flush_batches</code> recovery, ledger rebuild after Redis wipe, and bot-F5 defense.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/redis/learn?lessonSlug=rd-4-4-zset-thuc-te">Redis — 4.4 Sorted Sets in practice</a>, <a href="/courses/redis/learn?lessonSlug=rd-3-4-hyperloglog">Redis — 3.4 HyperLogLog: a billion unique items in 12KB</a>, <a href="/courses/redis/learn?lessonSlug=rd-3-2-bo-dem">Redis — 3.2 Counters that cannot go wrong</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-3-cau-truc-du-lieu">Node.js — 12.3 Choosing the right data structure is worth 95x RAM</a>, and <a href="/courses/postgresql/learn?lessonSlug=postgresql-8-2-ranking">PostgreSQL — 8.2 Ranking: ROW_NUMBER, RANK &amp; DENSE_RANK</a>: basic Redis Sorted Set commands, introductory HyperLogLog commands, atomic <code>INCR</code>, and SQL window functions. We will <strong>not</strong> repeat basic Redis syntax or SQL window definitions here — this lesson focuses on <strong>production system design at scale</strong>.</p></div>

<p>Notice where this lesson fits in the course. Earlier, <a href="/courses/system-design/learn?lessonSlug=sysd-6-2-luu-feed">Lesson 6.2</a> used Redis Sorted Sets for social-feed timelines (and solved 64-bit Snowflake truncation in float64), while <a href="/courses/system-design/learn?lessonSlug=sysd-8-1-so-cai">Lesson 8.1</a> built double-entry ledgers for money where losing even one cent is forbidden. Here we design <strong>live competitive rankings and high-frequency engagement counters</strong> — where you must explicitly separate exact durable score ledgers from approximate unique counts and loss-bounded batched view counters. Next, <a href="/courses/system-design/learn?lessonSlug=sysd-10-4-lab">Lesson 10.4</a> combines search, recommendations, and leaderboards in one hands-on chapter lab. For large-scale analytical rollups (ClickHouse, Flink, materialized views), batch job engines, load-testing hot keys, and DDoS/bot filtering, you will study those in depth in <a href="/courses/data-engineering">Data Engineering</a>, <a href="/courses/background-jobs">Queues &amp; Background Jobs</a>, <a href="/courses/performance-load-testing">Performance &amp; Load Testing</a>, and <a href="/courses/ddos-protection">DDoS Protection &amp; Traffic Defense</a>.</p>

<p><em>EduHive in this lesson is a fictional learning platform for 50 universities. It is our worked example, and its numbers are assumptions. Your own capstone, LabFlow, only gets requirements and hints, so you design it yourself. The usage numbers of <code>cuongthai.com</code> in the tables are assumptions too, not measurements.</em></p>

<h3>1. Why naive SQL rankings and per-view UPDATEs collapse under load (and the 4-tier architecture)</h3>

<p>When a backend developer adds a weekly XP leaderboard and a lesson view counter to an Express + Prisma + PostgreSQL app, the first draft almost always looks innocent:</p>
<ol>
  <li><strong>Live rank via SQL:</strong> <code>SELECT user_id, score, RANK() OVER (ORDER BY score DESC) FROM user_scores</code> (or a paginated <code>ORDER BY score DESC LIMIT 20</code> plus a subquery counting how many rows beat the current user). Fine at 500 students — catastrophic when 500,000 students refresh the leaderboard after an exam, scanning hundreds of thousands of index entries on every &quot;What is my rank?&quot; call.</li>
  <li><strong>Unique viewers via exact sets:</strong> <code>SELECT COUNT(DISTINCT user_id) FROM lesson_views WHERE lesson_id = $1</code> or storing every viewer ID in a <code>Redis SET</code>. Memory and index size grow linearly with every unique visitor — a single viral lesson or 10,000 active lessons per day eats gigabytes of RAM.</li>
  <li><strong>Per-view direct DB write:</strong> <code>UPDATE lessons SET views = views + 1 WHERE id = $1</code> inside every <code>GET /lessons/:id</code> request. As covered in <a href="/courses/postgresql/learn?lessonSlug=postgresql-11-4-khoa-deadlock">PostgreSQL — 11.4 Row locks, lost updates and deadlocks</a>, every <code>UPDATE</code> acquires a row-level lock (<code>FOR NO KEY UPDATE</code>) on that single hot row and writes a brand-new tuple version (MVCC) plus WAL bytes. When 700 users open the same newly published lesson in one second, 700 database transactions queue single-file behind one row lock, exhaust the connection pool, bloat the table with dead tuples, and starve login and checkout requests sharing the same PostgreSQL instance.</li>
</ol>

<p>Four verified engineering milestones explain how production systems solve these exact three bottlenecks:</p>
<ul>
  <li><strong>HyperLogLog algorithm (Philippe Flajolet, &Eacute;ric Fusy, Olivier Gandouet, and Fr&eacute;d&eacute;ric Meunier — <em>AOFA</em>, 2007):</strong> Proved you can estimate the number of distinct elements in a massive stream using a tiny fixed array of <code>m</code> registers combined via harmonic mean, achieving a standard error of approximately <code>1.04 / sqrt(m)</code> regardless of how many billions of items arrive.</li>
  <li><strong>HyperLogLog in Practice (Stefan Heule, Marc Nunkesser, and Alexander Hall — Google, <em>EDBT</em>, March 2013):</strong> Engineered the algorithm for real production databases by adding a <strong>sparse representation</strong> for small sets (avoiding wasting kilobytes on keys with only 20 visitors) and empirical bias correction across small-to-medium cardinalities.</li>
  <li><strong>Redis HyperLogLog (Salvatore Sanfilippo / antirez — Redis 2.8.9, April 2014):</strong> Brought HLL directly to mainstream web backends using <strong>16,384 6-bit registers</strong> — a maximum dense payload of <strong>12 KB</strong> per key (12,288 bytes + 16-byte header, plus allocator slab overhead measured in Demo 2), standard error <strong>0.81%</strong>, sparse auto-promotion, and constant-memory set union via <code>PFMERGE</code>.</li>
  <li><strong>YouTube retiring the &quot;301+&quot; view freeze (YouTube Creators official announcement, August 5, 2015):</strong> For years, viral YouTube videos froze publicly at <code>301+</code> views while offline fraud checks verified real humans vs. bots. Replacing that freeze with real-time verification taught the industry a lasting lesson: <strong>a production counter is not a raw <code>+1</code></strong> — it separates fast ingestion and deduplication from durable persistence and anti-fraud filtering.</li>
</ul>

<p><strong>Four everyday analogies to lock in the architecture before looking at numbers:</strong></p>
<ul>
  <li><strong>Redis Sorted Set Leaderboard = An electronic stadium scoreboard:</strong> Instead of dumping 10,000 paper scorecards onto a table and re-sorting them every time a spectator asks who is #3,624, the scoreboard keeps every player in sorted order the instant a referee clicks <code>+120</code> — answering Top-10 or &quot;my rank&quot; in <code>O(log N)</code>.</li>
  <li><strong>HyperLogLog = Estimating stadium crowd size from a coin-flip record instead of writing down every ID card:</strong> If someone flips a fair coin and records a streak of 20 heads in a row, you know roughly ~<code>2^20</code> (~1 million) attempts must have happened — without storing a single name. HLL hashes each viewer ID into random-looking bits and tracks only the longest leading-zero run across 16,384 independent buckets.</li>
  <li><strong>Batched Write-Behind Counter = A cinema cashier tallying tickets in a basket and posting one total line to the accounting ledger every 5 minutes:</strong> Opening the heavy bank vault and signing a receipt for every single person walking through the door causes a 200-meter queue outside. Tallying in fast memory and flushing one aggregated delta every 5 seconds keeps the door flying while the ledger stays accurate.</li>
  <li><strong>Atomic Double-Buffer <code>RENAME</code> = Swapping two donation boxes at the event entrance:</strong> When a volunteer picks up Box A to count cash and deposit it at the bank, they instantly place empty Box B on the table. Donors never stop dropping bills, and nobody loses a coin mid-count.</li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tier 1 · Edge &amp; Anti-Abuse Gate</span><span class="lz-v">Cloudflare / API rate limits + Redis <code>SET NX EX</code> deduplication window (e.g. 5 minutes per <code>lesson:viewer</code>) block F5 reload spam before hits inflate counters. Score awards are computed strictly server-side with <code>event_id</code> idempotency.</span></div>
  <div class="lz-layer"><span class="lz-k">Tier 2 · Hot In-Memory Serving &amp; Buffer (Redis)</span><span class="lz-v"><strong>Sorted Sets (ZSET)</strong> + companion points Hash serve <code>O(log N)</code> Top-K and Around-Me ranks; <strong>HyperLogLog</strong> keys track unique viewers per day/item in ~12–14 KB; <strong>Active Delta Hash</strong> (<code>views:{buf}:active</code>) absorbs thousands of <code>HINCRBY</code> increments/sec with zero DB lock contention.</span></div>
  <div class="lz-layer"><span class="lz-k">Tier 3 · Async Batch Flusher &amp; Ledger Worker</span><span class="lz-v">Every <code>5–10s</code>, a flush worker atomically swaps <code>views:{buf}:active &rarr; views:{buf}:flushing:&lt;batchId&gt;</code> via Lua <code>RENAME</code> (same <code>{buf}</code> hash tag for Redis Cluster), commits one bulk upsert + <code>flush_batches(batch_id)</code> into PostgreSQL, and deletes the flushing key only after <code>COMMIT</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Tier 4 · Durable Source of Truth (PostgreSQL) &amp; Analytics</span><span class="lz-v">Append-only <code>score_events</code> ledger + <code>lesson_counters</code> + archived <code>leaderboard_snapshots</code> survive any Redis crash/restart (enabling full ZSET rebuild). At massive scale, raw event streams also fan out to ClickHouse/warehouse for ad-hoc analytics.</span></div>
</div>

<div class="note-ct"><p><strong>Real-world constraints from <code>cuongthai.com</code> and EduHive:</strong> Two verified operational facts from <code>cuongthai.com</code> make this lesson immediately practical: (1) Everything runs inside Docker Compose on a <strong>single 6 GB RAM VPS</strong> sharing Next.js, Express, PostgreSQL, Redis, and nginx — keeping exact <code>Redis SET</code>s of viewer IDs across thousands of lessons would consume gigabytes of RAM and trigger OS OOM kills (<code>Exited (137)</code>), whereas HyperLogLog caps each dense key at ~14 KB (and under 1 KB in sparse mode for low-traffic lessons!). (2) On <strong>18/08/2026</strong>, the VPS disk dropped to <strong>1.8 GB free</strong> and failed a deploy with <code>no space left on device</code> — hammering PostgreSQL with unbatched per-view <code>UPDATE</code>s generates continuous MVCC dead tuples and WAL segments on that exact disk. Batching views in Redis before flushing protects both the connection pool and disk headroom. On <strong>EduHive</strong> (assume 50 universities), every university also wants its own weekly lab-activity leaderboard alongside a global board — requiring clean multi-tenant key scoping and durable rebuilds.</p></div>

<h3>2. Numbers first, diagrams second: leaderboard RAM, exact SET vs. HyperLogLog, DB write contention, and cost</h3>

<p>Never choose between SQL <code>ORDER BY</code>, Redis <code>ZSET</code>, exact <code>SET</code>, <code>HyperLogLog</code>, or batched flushing by intuition. Put explicit, overridable assumptions into code first. Demo 1 (<code>chay/sysd-10-3-bang-xep-hang/01-uoc-luong-bxh-va-bo-dem.mjs</code>) models three assumed scales — <code>cuongthai.com / EduHive</code> (10k DAU), a mid-size EdTech/Game platform (500k DAU), and a viral platform (5M DAU) — using per-entry byte sizes cross-checked directly against real Redis 8.2.2 <code>MEMORY USAGE ... SAMPLES 0</code> in Demo 2 (<strong><code>105 B/member</code></strong> for ZSET + <strong><code>76 B/member</code></strong> for the companion <code>:pts</code> Hash = <strong><code>181 B/member</code></strong> total, matching the measured <code>105.1 B + 75.7 B = 180.8 B</code>; <code>51 B/user</code> for SET; and <code>14,384 B</code> for dense HLL) alongside explicit assumed capacity ceilings for each infrastructure tier:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-10-3-bang-xep-hang/01-uoc-luong-bxh-va-bo-dem.mjs (excerpt: sizing &amp; capacity math)</span>
const totalBytesPerMember = ZSET_BYTES_PER_MEMBER + PTS_HASH_BYTES_PER_MEMBER; <span class="tok-comment">// 105 + 76 = 181 B</span>
const oneLbRam = sc.dau * totalBytesPerMember;
const allLbRam = oneLbRam * ROLLING_WINDOWS;

<span class="tok-comment">// Exact SET vs dense HyperLogLog crossover</span>
const setBytes = c.keys * c.uniqPerKey * SET_BYTES_PER_USER;
const hllBytes = c.keys * HLL_BYTES_PER_KEY;
const crossover = Math.ceil(HLL_BYTES_PER_KEY / SET_BYTES_PER_USER);

<span class="tok-comment">// Capacity-checked $/1M events (mark N/A if peak ops or RAM exceed tier ceiling)</span>
function fmtTierCost(tier, peakTotalOps, allLbRam, monthlyEventsM) {
  if (peakTotalOps &gt; tier.maxPeakOps || allLbRam &gt; tier.maxLbRam) return &apos;N/A (&gt;tai)&apos;;
  return &apos;$&apos; + fmtNum(tier.cost / monthlyEventsM, 2);
}</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1 — all traffic multipliers, skew shares, monthly tier prices, and tier capacity ceilings are explicit back-of-the-envelope modeling assumptions you can override in Practice 1):</p>

<div class="out">=== PHAN A: QPS &amp; RAM BANG XEP HANG (REDIS ZSET + HASH :pts) ===
Gia dinh: Dinh = 5x TB | ZSET = 105 B + Hash :pts = 76 B (= 181 B/nguoi) | 3 cua so
Kich ban                    | Dinh ghi/s | Dinh doc/s | 1 BXH (Z+H) | 3 BXH (Z+H)
---------------------------------------------------------------------------------
cuongthai.com / EduHive     |        4.6 |       11.6 |      1.7 MB |      5.2 MB
EdTech / Game quy mo vua    |      173.6 |      694.4 |     86.3 MB |    258.9 MB
Nen tang viral quy mo lon   |    1,157.4 |    5,787.0 |    863.1 MB |     2.53 GB
Luu y: Neu bo Hash :pts va de Lua lay diem cu bang floor(tonumber(ZSCORE or 0)/SCALE), RAM giam ~42% (chi con 105 B/nguoi).

=== PHAN B: DEM LUOT XEM DUY NHAT — EXACT SET vs HYPERLOGLOG (12 KB) ===
Gia dinh: SET = 51 B/nguoi | HLL dense = 14384 B/khoa (~12 KB, sai so chuan 0.81%)
Truong hop dem duy nhat            |   Exact SET | HLL (dense) |  Tiet kiem
---------------------------------------------------------------------------
1 bai hoc thuong (100 nguoi)       |      5.0 KB |     14.0 KB | 2.8x lon hon
1 bai hoc hot (50,000 nguoi)       |      2.4 MB |     14.0 KB | 177.3x nho hon
1 video viral (10,000,000 nguoi)   |    486.4 MB |     14.0 KB | 35,456.1x nho hon
10,000 bai x 10,000 nguoi/ngay     |     4.75 GB |    137.2 MB | 35.5x nho hon
100,000 bai x 5,000 nguoi/ngay     |    23.75 GB |     1.34 GB | 17.7x nho hon
=&gt; Nguong hoa von (dense HLL vs SET): ~283 phan tu/khoa (nho hon nguong nay Redis tu dung HLL sparse nho hon nua).

=== PHAN C: TAI GHI BO DEM (UPDATE TRUC TIEP vs GOM LO) &amp; CHI PHI THEO SUC CHUA ===
Gia dinh: Cua so gom lo = 5s (0.20 TX/s) | Bai hot chiem 15% dinh
Suc chua gia dinh: PA1=$15 (&lt;=300 ops/s, &lt;=256 MB BXH) | PA2=$110 (&lt;=5k ops/s, &lt;=1.5 GB) | PA3=$900 (&lt;=200k ops/s)
Kich ban                    | Dinh view/s | 1 dong hot/s | Giam hot-row |   PA1 $/1M |   PA2 $/1M |   PA3 $/1M
--------------------------------------------------------------------------------------------------------------
cuongthai.com / EduHive     |         6.9 |          1.0 |           5x |      $2.50 |     $18.33 |    $150.00
EdTech / Game quy mo vua    |       463.0 |         69.4 |         347x | N/A (&gt;tai) |      $0.33 |      $2.73
Nen tang viral quy mo lon   |     4,629.6 |        694.4 |       3,472x | N/A (&gt;tai) | N/A (&gt;tai) |      $0.30
Luu y: &quot;N/A (&gt;tai)&quot; = vuot suc chua gia dinh cua phuong an do (khong ap dung). Gom lo giam giao dich DB tu &quot;Dinh view/s&quot; xuong 0.20 TX/s va giam contention tren 1 dong hot xuong 1 UPDATE moi 5s.</div>

<div class="callout warn"><p><strong>Four decisive engineering insights from Demo 1 (under the stated modeling assumptions):</strong></p>
<ol>
  <li><strong>Count BOTH the ZSET and its companion <code>:pts</code> Hash when sizing leaderboard RAM:</strong> Because our 53-bit tie-break Lua script stores raw integer points in a companion Hash (measured at <code>75.7 B/player</code> in Demo 2 — adding ~72% on top of the ZSET&apos;s <code>105.1 B/player</code>), one <strong>5M-DAU</strong> leaderboard uses <strong><code>863.1 MB</code></strong> (~<code>0.84 GB</code>), and <strong>3 rolling windows</strong> (daily, weekly, seasonal) take <strong><code>2.53 GB</code></strong>. At <code>cuongthai.com / EduHive</code> scale (10k DAU), all 3 windows (ZSET + Hash) still take just <strong><code>5.2 MB</code></strong>! <em>RAM optimization option:</em> if you omit the <code>:pts</code> Hash and have Lua decode the previous score via <code>local old = redis.call(&apos;ZSCORE&apos;, KEYS[1], ARGV[1]); local pts = math.floor(tonumber(old or 0) / timeScale)</code> (the <code>old or 0</code> fallback is essential because <code>ZSCORE</code> returns <code>false</code> for a new member in Lua, so <code>tonumber(false)</code> would produce <code>nil</code> and throw a division error on the first score award!), you cut leaderboard RAM by ~<code>42%</code> (down to ~<code>500 MB</code> per window / ~<code>1.47 GB</code> for 3 windows at 5M DAU).</li>
  <li><strong>Exact <code>SET</code> destroys RAM on unique-viewer tracking, while HyperLogLog stays bounded:</strong> Tracking 10,000 lessons with 10,000 daily viewers each requires <strong><code>4.75 GB</code></strong> in exact Redis <code>SET</code>s (instantly blowing up a 6 GB VPS), whereas dense HyperLogLog needs <strong><code>137.2 MB</code></strong> (<strong><code>35.5&times;</code> less</strong>). For a single 10M-viewer viral video, exact <code>SET</code> consumes <strong><code>486.4 MB</code></strong> while HLL remains flat at <strong><code>14.0 KB</code></strong> (<strong><code>35,456&times;</code> less</strong>!). And below the ~<code>283</code>-viewer dense crossover, Redis automatically keeps HLL in <em>sparse</em> encoding using even less RAM (measured below: only <code>816 bytes</code> at 200 viewers!).</li>
  <li><strong>Hot-row contention — not average QPS — kills direct DB counters:</strong> At 5M DAU (<code>4,629.6 views/s</code> peak) with 15% landing on the #1 viral lesson, a single PostgreSQL row absorbs <strong><code>694.4 concurrent UPDATEs/s</code></strong>. Flushing a 5-second Redis buffer collapses those <code>4,629.6 TX/s</code> into <strong><code>0.20 TX/s</code></strong> (1 transaction every 5 seconds) and cuts contention on that hottest row by <strong><code>3,472&times;</code></strong>!</li>
  <li><strong>Never divide fixed cost by volume without checking capacity ceilings:</strong> Under the explicitly assumed capacity ceilings (not cloud benchmarks: <code>PA1</code> single <code>$15/mo</code> VPS &le; <code>300 peak ops/s</code> &amp; &le; <code>256 MB</code> LB RAM; <code>PA2</code> dedicated Redis+PG <code>$110/mo</code> &le; <code>5k peak ops/s</code> &amp; &le; <code>1.5 GB</code> LB RAM; <code>PA3</code> sharded cluster + Kafka/ClickHouse <code>$900/mo</code>), cells exceeding a tier&apos;s ceiling are marked <strong><code>N/A (&gt;tai)</code> (not applicable)</strong>. A <code>$15</code> VPS cannot serve 5M DAU (~11.6k peak ops/s and 2.53 GB LB RAM) — so you pick the <em>cheapest tier that fits your load</em>: <code>PA1</code> (<strong><code>$2.50 / 1M</code></strong>) at Stage 1, <code>PA2</code> (<strong><code>$0.33 / 1M</code></strong>) at Stage 2, and <code>PA3</code> (<strong><code>$0.30 / 1M</code></strong>) at Stage 3 (whereas overbuilding <code>PA3</code> at Stage 1 wastes <code>$150.00 / 1M</code>!).</li>
</ol></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — storing exact viewer IDs in a Redis <code>SET</code> per lesson &quot;just in case we need exact unique counts later.&quot;</strong> On day 1 with 300 users it takes 15 KB and looks harmless. Six months later, 10,000 lessons &times; 10,000 daily viewers consumes <strong><code>4.75 GB</code></strong> of Redis RAM — triggering silent key evictions or an OS OOM kill (<code>Exited (137)</code>) on a 6 GB VPS. Ask Product a blunt question first: <em>&quot;Does a lesson page badge saying <code>12.4K views</code> need 0% error, or is 0.81% standard error acceptable?&quot;</em> For analytics badges and dashboards, HyperLogLog wins by orders of magnitude. Reserve exact sets strictly for access control, billing quotas, or small bounded lists.</p></div>

<h3>3. Real-time leaderboards at scale: 53-bit tie-breaking, Around-Me, schema, and sharding trade-offs</h3>

<p>Basic Redis tutorials stop at <code>ZINCRBY lb 100 alice</code> and <code>ZREVRANGE lb 0 9</code>. In production, four real problems hit immediately after launch:</p>

<ol>
  <li><strong>Problem 1 — Unfair tie-breaking:</strong> When two students have the exact same score (<code>1,500 XP</code>), Redis breaks ties in <strong>reverse lexicographical order of the member string</strong> (<code>ZREVRANGE</code> puts <code>sv_minh</code> above <code>sv_an</code> because <code>&apos;m&apos; &gt; &apos;a&apos;</code>) — even if <code>sv_an</code> earned <code>1,500 XP</code> two hours earlier!</li>
  <li><strong>Fix — 53-bit Composite Score inside an atomic Lua script:</strong> Redis stores ZSET scores as IEEE-754 64-bit floating-point numbers, which represent integers <em>exactly</em> up to <code>2^53 - 1 = 9,007,199,254,740,991</code> (<code>Number.MAX_SAFE_INTEGER</code>). Unlike <a href="/courses/system-design/learn?lessonSlug=sysd-6-2-luu-feed">Lesson 6.2</a> (where 64-bit Snowflake IDs overflowed 53 bits), here we budget the 53 bits deliberately for a rolling season/week window:
    <pre><code class="language-text">composite_score = points * TIME_SCALE + clamp(seasonEndSec - reachedAtSec, 0, TIME_SCALE - 1)</code></pre>
    Because <code>1,000,000 seconds &approx; 11.57 days</code> safely covers a 7-day weekly window, reaching the score <em>earlier</em> produces a larger <code>seasonEndSec - reachedAtSec</code> bonus and ranks higher! Choose <code>TIME_SCALE</code> strictly larger than your window length in seconds so early events do not clamp at <code>TIME_SCALE - 1</code> and lose tie-breaking: <code>10^6</code> (&approx;11.57 days) for weekly boards (exact up to ~9 billion points), <code>10^7</code> (&approx;115.7 days) for a &le;90–115-day quarter (exact up to ~900 million points), or <strong><code>10^8</code> (100,000,000 seconds &approx; 3.17 years)</strong> for a <strong>4-month semester (~120–123 days, which exceeds 115.7 days!)</strong> — still exact up to <strong>~90 million points</strong> (<code>9 &times; 10^7 &times; 10^8 &lt; 2^53</code>). Always keep the raw integer points in a companion Hash with a shared Cluster hash tag (<code>{lb:weekly:2026-W49}</code> and <code>{lb:weekly:2026-W49}:pts</code>) — or decode old points via <code>local old = redis.call(&apos;ZSCORE&apos;, KEYS[1], ARGV[1]); local pts = math.floor(tonumber(old or 0) / TIME_SCALE)</code> inside Lua (with <code>old or 0</code> so new members where <code>ZSCORE</code> returns <code>false</code> start safely at <code>0</code>) if you want to save ~42% RAM — and overwrite via <code>ZADD</code> inside a single <strong>Lua script</strong> (1 RTT, zero read-modify-write races). <em>Why not <code>ZINCRBY</code>?</em> Calling <code>ZINCRBY lb (delta * SCALE) member</code> leaves the old <code>timeBonus</code> untouched instead of replacing it with the new timestamp (so a player who reaches the new higher score <em>later</em> unfairly inherits an <em>earlier</em> tie-break bonus from a previous score!), whereas calling <code>ZINCRBY lb delta member</code> without multiplying by <code>SCALE</code> mistakenly adds points into the timestamp-bonus digits!</li>
  <li><strong>Problem 2 — &quot;Around-Me&quot; and slim members:</strong> Never store <code>{name, avatarUrl, university}</code> JSON inside the Sorted Set member — changing a user&apos;s avatar would create a duplicate member or force a slow rebuild, and bloats RAM 5&times;. Store only compact <code>userId</code> (~<code>105.1 B/member</code> measured below), fetch rank with <code>r = ZREVRANK</code>, then slice <code>[max(0, r-2), r+2]</code> via <code>ZREVRANGE</code> — <strong>always clamp the lower bound to <code>0</code>!</strong> Why? In Redis, a negative start index counts backward from the <em>end</em> of the Sorted Set, so for #1 (<code>r = 0</code>) or #2 (<code>r = 1</code>), passing <code>r - 2</code> (<code>-2</code> or <code>-1</code>) returns an empty or wrong slice! Finally, hydrate profile cards via batch <code>HMGET user:profiles ...</code> (or short-TTL cache).</li>
  <li><strong>Problem 3 — Multi-window, Multi-tenant (EduHive 50 universities), and Redis Cluster <code>CROSSSLOT</code>:</strong> Maintain separate keys per window with automatic expiration (<code>{lb:daily:2026-12-07}</code> TTL 48h, <code>{lb:weekly:2026-W49}</code> TTL 14d, <code>{lb:uni:uni1:2026-W49}</code>). <strong>Crucial Redis Cluster rule:</strong> Every key touched by a single Lua script (or multi-key command like <code>RENAME</code> / <code>PFMERGE</code>) MUST map to the <strong>same hash slot</strong>, or Redis Cluster fails with <code>CROSSSLOT Keys in request don&apos;t hash to the same slot</code>! Wrapping the shared prefix in braces — <code>{lb:weekly:2026-W49}</code> and <code>{lb:weekly:2026-W49}:pts</code> — forces Redis to hash only the substring inside <code>{...}</code> so the ZSET and its companion Hash land on the exact same slot. By design, the global board (<code>{lb:weekly:2026-W49}</code>) and a university board (<code>{lb:uni:uni1:2026-W49}</code>) map to <em>different</em> slots so 50 universities spread across Cluster nodes — therefore, in Redis Cluster do <strong>not</strong> update both inside one Lua script; call <strong>two separate Lua scripts</strong> (one per board/slot). When a week ends, freeze a snapshot into PostgreSQL before TTL expires the key.</li>
</ol>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1 · Ledger Write</span><span class="lz-t">Append score_events</span><span class="lz-d">Backend validates completion server-side and inserts into PostgreSQL <code>score_events</code> with <code>event_id PRIMARY KEY</code> + <code>UNIQUE(user_id, lesson_id, reason)</code> + outbox/total row in one TX.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2 · Safe Sync</span><span class="lz-t">Outbox / monotonic Lua</span><span class="lz-d">Avoid raw dual-write drift: relay via Outbox/CDC with <code>event_id</code> dedup in Lua, OR push PG&apos;s absolute total monotonically into <code>{lb}</code> + <code>{lb}:pts</code> (same hash slot).</span></div>
  <div class="lz-step"><span class="lz-k">Step 3 · Top-K Cache</span><span class="lz-t">Short 1–2s app cache</span><span class="lz-d">90%+ of readers only open Top-50. Caching the serialized Top-50 payload for 1–2 seconds absorbs viral read spikes without touching Redis per request.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4 · Around-Me</span><span class="lz-t">Rank + clamped slice</span><span class="lz-d">For logged-in student <code>u</code>, fetch <code>r = ZREVRANK</code>, then <code>ZREVRANGE max(0, r-2) r+2 WITHSCORES</code> (clamping prevents negative-index wrap for #1/#2) and decode via <code>Math.floor(score / SCALE)</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5 · Hydrate</span><span class="lz-t">Batch profile lookup</span><span class="lz-d">Fetch display name &amp; avatar for those 5–50 <code>userId</code>s in one batch <code>HMGET</code> / cached SQL <code>WHERE id = ANY($1)</code> — never store JSON inside the ZSET!</span></div>
</div>

<div class="callout warn"><p><strong>Solving the PostgreSQL &rarr; Redis Dual-Write Problem (and Live Writes During Rebuild):</strong></p>
<ul>
  <li><strong>Why naive Step 1 &rarr; Step 2 breaks:</strong> Writing to PostgreSQL (<code>INSERT score_events</code>) and then calling Redis Lua directly is a classic <strong>dual-write</strong>. (a) If the app crashes <em>after</em> PostgreSQL commits but <em>before</em> Redis Lua runs, the ZSET is permanently missing those points — and retrying the HTTP request hits PostgreSQL&apos;s <code>ON CONFLICT DO NOTHING</code> and skips Redis! (b) If Redis executes Lua but the network times out, retrying Lua <code>HINCRBY</code> <strong>double-adds the points</strong> because <code>HINCRBY</code> is NOT idempotent!</li>
  <li><strong>Two production fixes:</strong> (1) <strong>Transactional Outbox / CDC + Idempotent Lua:</strong> Write <code>score_events</code> and an <code>outbox_events</code> row inside the same PostgreSQL transaction; an async relay worker delivers each event to a Lua script that checks/records <code>event_id</code> inside a bounded dedup key in the same hash slot (e.g., <code>{lb:w49}:seen</code>) before running <code>HINCRBY</code> + <code>ZADD</code>. (2) <strong>Write Absolute Totals from PostgreSQL (Monotonic Guard) + Reconciliation:</strong> Maintain <code>user_season_scores(total_pts, last_ts)</code> in the same PostgreSQL transaction, then send the exact <code>(total_pts, last_ts)</code> to Redis Lua that overwrites <strong>only if</strong> <code>newTotal &gt; currentTotal</code> (so an out-of-order stale retry can never roll back a newer score!), backed by a periodic reconciliation job comparing PostgreSQL totals against Redis.</li>
  <li><strong>Handling concurrent writes during a full rebuild:</strong> Never run blind <code>ZADD</code>/<code>HSET</code> from a PostgreSQL snapshot directly onto a live key receiving traffic, or stale snapshot values will overwrite fresh scores earned mid-rebuild! Instead, record a rebuild watermark (<code>max seq_id</code> / timestamp), load the snapshot (both ZSET and <code>:pts</code> Hash) into a staging key pair (<code>{lb:w49}:rebuild</code> and <code>{lb:w49}:rebuild:pts</code>), replay all <code>score_events</code> after the watermark (or briefly pause/drain the outbox relay for that season), and atomically swap via <code>RENAME</code> (same <code>{lb:w49}</code> slot!) or apply monotonic absolute-total writes.</li>
</ul></div>

<h4>Durable Source-of-Truth Schema (PostgreSQL) and API Contract</h4>
<p><em>(The PostgreSQL DDL and JSON API contract below are illustrative syntax — this authoring environment does not run an external PostgreSQL server; the exact equivalent append-only <code>score_events</code> with <code>UNIQUE(user_id, lesson_id, reason)</code> and full ZSET + Hash rebuild runs live on <code>node:sqlite</code> + real <code>redis-server</code> in Demo 3 below.)</em></p>

<pre><code class="language-sql"><span class="tok-comment">-- Illustrative PostgreSQL durable ledger + archived season snapshots</span>
CREATE TABLE score_events (
  event_id    UUID PRIMARY KEY,               <span class="tok-comment">-- deduplicates network retries of one submission</span>
  season_key  TEXT NOT NULL,                  <span class="tok-comment">-- e.g. '2026-W49'</span>
  tenant_id   TEXT NOT NULL DEFAULT 'global', <span class="tok-comment">-- university_id for EduHive multi-tenant boards</span>
  user_id     TEXT NOT NULL,
  lesson_id   TEXT NOT NULL,                  <span class="tok-comment">-- business entity being rewarded</span>
  reason      TEXT NOT NULL,                  <span class="tok-comment">-- e.g. 'lesson_complete', 'quiz_pass', 'lab_pass'</span>
  points      INTEGER NOT NULL CHECK (points &gt; 0 AND points &lt;= 1000),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  <span class="tok-comment">-- Enforces 1 XP award per lesson even if server generates a fresh UUID on resubmit;</span>
  <span class="tok-comment">-- include season_key in UNIQUE (season_key, user_id, lesson_id, reason) if rewards reset each season.</span>
  UNIQUE (user_id, lesson_id, reason)
);
CREATE INDEX idx_score_events_rebuild
  ON score_events (season_key, tenant_id, user_id);

CREATE TABLE leaderboard_snapshots (
  season_key  TEXT NOT NULL,
  tenant_id   TEXT NOT NULL,
  rank_pos    INTEGER NOT NULL,
  user_id     TEXT NOT NULL,
  total_pts   BIGINT NOT NULL,
  frozen_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (season_key, tenant_id, rank_pos)
);</code></pre>

<pre><code class="language-json">{
  &quot;season&quot;: &quot;2026-W49&quot;,
  &quot;scope&quot;: &quot;global&quot;,
  &quot;totalPlayers&quot;: 10000,
  &quot;top&quot;: [
    { &quot;rank&quot;: 1, &quot;userId&quot;: &quot;u_009668&quot;, &quot;points&quot;: 3999 },
    { &quot;rank&quot;: 2, &quot;userId&quot;: &quot;u_004816&quot;, &quot;points&quot;: 3999 }
  ],
  &quot;aroundMe&quot;: [
    { &quot;rank&quot;: 3623, &quot;userId&quot;: &quot;u_001153&quot;, &quot;points&quot;: 2570 },
    { &quot;rank&quot;: 3624, &quot;userId&quot;: &quot;sv_khanh&quot;, &quot;points&quot;: 2570, &quot;isMe&quot;: true },
    { &quot;rank&quot;: 3625, &quot;userId&quot;: &quot;u_003375&quot;, &quot;points&quot;: 2570 }
  ]
}</code></pre>

<h4>Live Measurement — Demo 2 Part A on real Redis 8.2.2</h4>
<p>Demo 2 (<code>chay/sysd-10-3-bang-xep-hang/02-redis-leaderboard-va-hll.mjs</code>) boots a real temporary <code>redis-server 8.2.2</code> on port <code>18741</code> via <code>batRedisTam</code>, reproduces the default tie-break bug, fixes it with our 53-bit composite Lua script on Cluster-safe hash-tagged keys (<code>{lb:weekly:2026-W49}</code> and <code>{lb:weekly:2026-W49}:pts</code>), loads <code>10,000</code> users, inspects exact <code>OBJECT ENCODING</code> and <code>MEMORY USAGE ... SAMPLES 0</code> for both ZSET and Hash, fetches Top-5 + clamped Around-Me for <code>sv_khanh</code>, and benchmarks 400 live reads and Lua updates:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-10-3-bang-xep-hang/02-redis-leaderboard-va-hll.mjs (excerpt: atomic 53-bit tie-break Lua)</span>
const lbKey = &apos;{lb:weekly:2026-W49}&apos;;
const ptsKey = &apos;{lb:weekly:2026-W49}:pts&apos;; <span class="tok-comment">// same {lb:weekly:2026-W49} hash tag -&gt; same Cluster slot</span>
const ADD_SCORE_TIEBREAK_LUA = [
  &quot;local lbKey, ptsKey = KEYS[1], KEYS[2]&quot;,
  &quot;local member, delta = ARGV[1], tonumber(ARGV[2])&quot;,
  &quot;local nowSec, seasonEnd, timeScale = tonumber(ARGV[3]), tonumber(ARGV[4]), tonumber(ARGV[5])&quot;,
  &quot;local newPoints = redis.call(&apos;HINCRBY&apos;, ptsKey, member, delta)&quot;,
  &quot;local timeBonus = math.max(0, math.min(timeScale - 1, seasonEnd - nowSec))&quot;,
  &quot;local composite = newPoints * timeScale + timeBonus&quot;,
  &quot;redis.call(&apos;ZADD&apos;, lbKey, composite, member)&quot;,
  &quot;return { newPoints, tostring(composite), redis.call(&apos;ZREVRANK&apos;, lbKey, member) }&quot;
].join(&quot;&#92;n&quot;);</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, Redis 8.2.2 — single run; latencies vary on your CPU):</p>

<div class="out">=== PHAN A: BANG XEP HANG ZSET (TIE-BREAK 53-BIT + AROUND-ME + DO THAT) ===
1) Loi tie-break mac dinh (cung 1500 diem, sv_an dat truoc 2 gio nhung thua bang chu cai):
   #1 sv_minh (1500 XP) | #2 sv_an (1500 XP)
2) Composite score (newPoints * 1,000,000 + (seasonEnd - nowSec), an toan &lt; 2^53):
   #1 sv_an (points=1500, composite=1500500000) | #2 sv_minh (points=1500, composite=1500492800)
   Kiem tra 53-bit: 1500500000 &lt;= Number.MAX_SAFE_INTEGER (9007199254740991) =&gt; true
3) Nap 10,000 nguoi dung: encoding=skiplist | ZSET=1026.9 KB (105.1 B/nguoi) | Hash :pts=739.0 KB (75.7 B/nguoi) | Tong=1765.8 KB (180.8 B/nguoi)
   Top-5 toan he thong: #1 u_009668=3999 | #2 u_004816=3999 | #3 u_005063=3999 | #4 u_003192=3999 | #5 u_004675=3998
   Sau khi sv_khanh +120 XP (tong 2570, hang #3624) — Around-Me (+/-2):
   #3622 u_007129=2571 | #3623 u_001153=2570 | #3624 *sv_khanh*=2570 | #3625 u_003375=2570 | #3626 u_000283=2570
4) Do tre thuc te (400 luot, 1 lan chay): ZREVRANGE Top-10 p50=0.053ms p95=0.137ms | Lua Cap nhat+Hang p50=0.066ms p95=0.156ms</div>

<p>Read those exact <code>SAMPLES 0</code> numbers carefully: with 10,000 players, the <code>skiplist</code> ZSET takes <strong><code>1,026.9 KB</code></strong> (<strong><code>105.1 B/player</code></strong>) and its companion <code>:pts</code> Hash adds <strong><code>739.0 KB</code></strong> (<strong><code>75.7 B/player</code></strong>), totaling <strong><code>1,765.8 KB</code></strong> (<strong><code>180.8 B/player</code></strong>). Top-10 read p95 is <strong><code>0.137 ms</code></strong>, and an atomic Lua score update + tie-break + new-rank lookup runs in <strong><code>0.156 ms</code> p95</strong>! Now ask: <em>when does a single Redis ZSET finally hit a ceiling, and how do you shard it?</em></p>

<table>
  <thead>
    <tr><th>Leaderboard Architecture</th><th>Scale Ceiling</th><th>Top-K &amp; Around-Me</th><th>Trade-offs &amp; When to Switch</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>PostgreSQL <code>ORDER BY</code> + B-tree index</strong></td><td>&lt; 5k–10k active players, low read/write QPS</td><td>Top-K fast via index; &quot;my rank&quot; (<code>COUNT(*) WHERE score &gt; $1</code>) gets slow O(N)</td><td>Zero extra infra. Switch to Redis ZSET as soon as live &quot;Around-Me&quot; or high-frequency updates appear.</td></tr>
    <tr><td><strong>Single Redis ZSET (+ <code>:pts</code> Hash &amp; PG ledger)</strong></td><td>Up to ~5M–10M active players (~<code>0.85–1.7 GB</code> per window with Hash; ~<code>0.5–1 GB</code> if Lua decodes <code>math.floor(tonumber(old or 0) / timeScale)</code>), tens of thousands ops/s</td><td>Exact <code>O(log N)</code> Top-K, exact <code>ZREVRANK</code>, exact clamped Around-Me</td><td><strong>Sweet spot for 95%+ of real apps</strong> (including <code>cuongthai.com</code> and EduHive). Add 1–2s app cache for Top-50 reads.</td></tr>
    <tr><td><strong>Hash-Sharded ZSETs (<code>k</code> shards by <code>hash(userId) % k</code>)</strong></td><td>10M–50M players or &gt; 50k writes/s across Redis Cluster nodes</td><td>Top-K: scatter-gather Top-K from all <code>k</code> shards and merge. Exact global rank requires summing <code>ZCOUNT</code> across shards (<code>k</code> calls)</td><td>Spreads write load evenly (tag each shard <code>{lb:w49:s0}</code> + <code>{lb:w49:s0}:pts</code> to avoid <code>CROSSSLOT</code>), but Around-Me across shards is awkward and slower.</td></tr>
    <tr><td><strong>Score-Range Buckets / Exact Top-1000 + Percentile Histogram</strong></td><td>50M–100M+ players (e.g. global mobile games)</td><td>Exact ZSET for Top-1000 only; everyone else sees exact score + &quot;Top 4.2%&quot; computed from score-bucket counters</td><td>Eliminates giant ZSETs completely. Huge operational win when rank #18,412,009 is meaningless to players compared to &quot;Top 5%&quot;.</td></tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap — treating Redis ZSET as the ONLY database for student XP or tournament scores (or rebuilding only the ZSET without <code>:pts</code>).</strong> Redis is an in-memory serving engine: a misconfigured <code>maxmemory-policy</code>, an accidental <code>FLUSHALL</code>, or a host reboot with AOF/RDB lag can wipe the Sorted Set. Persist every verified score award in PostgreSQL <code>score_events</code>, and when rebuilding, repopulate <strong>BOTH</strong> the ZSET (<code>ZADD</code>) and the companion <code>:pts</code> Hash (<code>HSET</code>) using the exact same tie-break formula — otherwise the very next Lua <code>HINCRBY</code> starts from <code>0</code> and wipes the user&apos;s rebuilt score (Demo 3 Part C)!</p></div>

<h3>4. Approximate unique counters with HyperLogLog: 12 KB internals, sparse-to-dense, and PFMERGE</h3>

<p>Suppose a course platform wants to display two numbers on every lesson and instructor dashboard: (1) <strong>total views</strong> (how many times the lesson was opened) and (2) <strong>unique viewers</strong> (how many distinct people opened it today, this week, and this month). Counting unique viewers across 30 days by summing daily unique counts is mathematically broken — if Khánh opens the lesson on Monday, Tuesday, and Wednesday, summing 3 daily counts counts him <strong>3 times</strong> instead of 1!</p>

<p>Why does <strong>HyperLogLog</strong> solve both RAM explosion and multi-day deduplication simultaneously?</p>
<ul>
  <li><strong>How it works intuitively:</strong> Every incoming viewer ID is hashed into a uniform 64-bit string. The first <strong>14 bits</strong> pick one of <code>2^14 = 16,384</code> registers (buckets). In the remaining 50 bits, HLL counts the position of the first <code>1</code> bit (leading zeros + 1) and stores only the <em>maximum</em> seen so far in that 6-bit register. Because 16,384 registers are combined with a <strong>harmonic mean</strong> (which resists outliers), a tiny <code>16,384 &times; 6 bits = 12,288 bytes</code> (~12 KB) structure estimates cardinalities up to billions!</li>
  <li><strong>What &quot;0.81% standard error&quot; actually means:</strong> Standard error (<code>&sigma; &approx; 1.04 / sqrt(16,384) = 0.008125</code>) is a <em>standard deviation</em>, NOT a hard upper bound. Roughly <strong>68%</strong> of estimates fall within <code>&plusmn;0.81%</code> of exact truth, ~<strong>95%</strong> fall within <code>&plusmn;1.62%</code> (two standard errors), and ~99.7% within <code>&plusmn;2.43%</code>. You will see this firsthand in Practice 2 (<code>+1.17%</code> at 100k unique viewers — totally normal!).</li>
  <li><strong>Sparse &rarr; Dense + real <code>MEMORY USAGE</code>:</strong> Following Google&apos;s 2013 paper, Redis starts every HLL in a compact <strong>sparse</strong> representation (a few hundred bytes for lessons with &lt; 1,000 viewers) and promotes it to the dense 12,304-byte payload automatically once cardinality grows. In Demo 2 below, notice that Redis 8.2.2 <code>MEMORY USAGE</code> reports <strong><code>14,384 bytes (14.0 KB)</code></strong> for a dense HLL — that extra ~2 KB comes from Redis SDS/object headers and <code>jemalloc</code> allocator slab rounding. Always budget with measured <code>MEMORY USAGE</code>, not just textbook payload math!</li>
  <li><strong>The superpower — <code>PFMERGE</code>:</strong> Because merging two HLLs simply takes <code>max(regA[i], regB[i])</code> for each of the 16,384 registers, merging <code>day1</code>, <code>day2</code>, and <code>day3</code> into <code>3days</code> takes constant ~14 KB RAM and produces a true deduplicated union — without ever storing a single user ID! <em>Redis Cluster note:</em> give all daily HLL keys of one scope the same hash tag (e.g. <code>hll:{views}:day1</code>, <code>hll:{views}:day2</code>, <code>hll:{views}:3days</code>) so <code>PFMERGE</code> stays in one slot and never hits <code>CROSSSLOT</code>.</li>
</ul>

<p>Demo 2 Part B (<code>chay/sysd-10-3-bang-xep-hang/02-redis-leaderboard-va-hll.mjs</code>) feeds <code>50,000</code> unique viewers across 3 overlapping days (+20% same-day reloads) into both exact Redis <code>SET</code> and <code>HyperLogLog</code> on real Redis 8.2.2:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-10-3-bang-xep-hang/02-redis-leaderboard-va-hll.mjs (excerpt: SET vs HLL + PFMERGE with Cluster hash tag)</span>
await redis.sadd(&apos;set:{views}:&apos; + d.name, ...ids, ...dups);
await redis.pfadd(&apos;hll:{views}:&apos; + d.name, ...ids, ...dups);
<span class="tok-comment">// Deduplicated 3-day union: exact SUNIONSTORE vs constant-RAM PFMERGE (same {views} slot)</span>
await redis.sunionstore(&apos;set:{views}:3days&apos;, &apos;set:{views}:day1&apos;, &apos;set:{views}:day2&apos;, &apos;set:{views}:day3&apos;);
await redis.pfmerge(&apos;hll:{views}:3days&apos;, &apos;hll:{views}:day1&apos;, &apos;hll:{views}:day2&apos;, &apos;hll:{views}:day3&apos;);</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, Redis 8.2.2):</p>

<div class="out">=== PHAN B: HYPERLOGLOG vs EXACT SET &amp; HOP NHAT DA NGAY (PFMERGE) ===
1) HLL sparse -&gt; dense: 10 nguoi -&gt; 144 B (est=10) | 200 nguoi -&gt; 816 B (est=201) | 1500 nguoi -&gt; 3120 B (est=1494) | 10000 nguoi -&gt; 14384 B (est=10067)
2) So sanh tung ngay &amp; hop nhat 3 ngay (co nguoi xem lap qua nhieu ngay):
   Cua so     | Exact SET |  HLL uoc luong |  Sai so |    RAM SET |   RAM HLL | Ti le RAM
   -------------------------------------------------------------------------------------
   day1       |     25000 |          25085 |  +0.34% |  1232.7 KB |   14.0 KB |    87.8x
   day2       |     25000 |          24972 |  -0.11% |  1232.7 KB |   14.0 KB |    87.8x
   day3       |     22500 |          22393 |  -0.48% |  1263.0 KB |   14.0 KB |    89.9x
   3days-merge |     50000 |          50352 |  +0.70% |  2465.2 KB |   14.0 KB |   175.5x
   =&gt; Cong tho 3 ngay = 72,500 (bi doi +45.0% do trung nguoi!), con PFMERGE khong dem trung chi ton 14.0 KB (12 KB payload + overhead).</div>

<table>
  <thead>
    <tr><th>Question You Need to Answer</th><th>Right Data Structure</th><th>Accuracy &amp; Memory</th><th>Hard Limit / Never Use When…</th></tr>
  </thead>
  <tbody>
    <tr><td>Total views / likes / clicks per item</td><td>Redis <code>HINCRBY</code> buffer &rarr; batched SQL <code>lesson_counters</code></td><td>Exact (within flush RPO window), tiny RAM</td><td>Never use write-behind buffer for wallet balances (see <a href="/courses/system-design/learn?lessonSlug=sysd-8-1-so-cai">Lesson 8.1</a>).</td></tr>
    <tr><td>Unique viewers / DAU / WAU / MAU across days</td><td><strong>Redis HyperLogLog</strong> (<code>PFADD</code> + <code>PFMERGE</code>)</td><td>~0.81% std error; <code>144 B</code> sparse &rarr; <strong><code>14.0 KB</code></strong> dense cap</td><td>Cannot list members, cannot check &quot;has user X viewed?&quot;, cannot delete a member (<code>PFREM</code> does not exist!), never for billing/quotas.</td></tr>
    <tr><td>&quot;Did user X already like this post?&quot; (exact membership + small set)</td><td>PostgreSQL <code>UNIQUE(post_id, user_id)</code> + bounded Redis <code>SET</code></td><td>100% exact; grows <code>O(N)</code> (~51 B/user in Redis)</td><td>Do not keep unbounded multi-million-member <code>SET</code>s in Redis RAM.</td></tr>
    <tr><td>Ad-hoc sliced analytics (&quot;unique viewers from one campus on mobile in Q4&quot;)</td><td>Analytical warehouse (<strong>ClickHouse</strong> <code>uniqCombined</code> / HLL columns)</td><td>Compressed columnar disk; fast multi-dimensional <code>GROUP BY</code></td><td>Overkill at Stage 1 — see <a href="/courses/data-engineering">Data Engineering</a> when product analytics outgrows Redis keys.</td></tr>
  </tbody>
</table>

<h3>5. Batched counter writes to the database: Double-Buffer Swap, idempotent flushing, and durability trade-offs</h3>

<p>Now solve the third core bottleneck in the syllabus: <strong>how do you persist high-frequency counters (views, impressions, equipment check-ins) into PostgreSQL without hammering hot rows with thousands of <code>UPDATE</code> transactions per second — and without losing or double-counting increments when a flush runs or crashes?</strong></p>

<p>Here is the exact trap almost every first-time write-behind implementation falls into:</p>
<ul>
  <li><strong>Broken Flush #1 (<code>HGETALL</code> then <code>DEL</code>):</strong> Worker reads <code>views:{buf}:active</code> at <code>t = 0 ms</code>, writes to PostgreSQL at <code>t = 12 ms</code>, then calls <code>DEL views:{buf}:active</code> at <code>t = 15 ms</code>. Every single view that arrived between <code>0 ms</code> and <code>15 ms</code> is <strong>silently deleted forever</strong>!</li>
  <li><strong>Broken Flush #2 (Swap without DB idempotency):</strong> Worker atomically renames <code>views:{buf}:active &rarr; views:{buf}:flushing:batch-005</code>, commits the batch to PostgreSQL, and <strong>crashes 1 millisecond before calling <code>DEL views:{buf}:flushing:batch-005</code></strong>. When the worker restarts, it scans leftover <code>views:{buf}:flushing:*</code> keys and retries <code>batch-005</code> — <strong>adding all 300 views a second time!</strong></li>
  <li><strong>Broken Flush #3 (<code>RENAME</code> without Redis Cluster hash tags):</strong> Naming keys <code>views:buf:active</code> and <code>views:buf:flushing:batch-005</code> works on a single Redis node, but immediately fails with <code>CROSSSLOT</code> in Redis Cluster because the two keys hash to different slots! Wrapping the shared tag in braces — <strong><code>views:{buf}:active</code></strong> and <strong><code>views:{buf}:flushing:&lt;batchId&gt;</code></strong> (or sharding across buckets <code>views:{buf:0}:active</code>..<code>views:{buf:15}:active</code>) — pins both keys to the exact same slot so atomic <code>RENAME</code> works seamlessly in Cluster.</li>
</ul>

<p>The production pattern solves ALL THREE issues cleanly by combining <strong>Hash-Tagged Atomic Double-Buffer <code>RENAME</code></strong> in Redis with a <strong><code>flush_batches(batch_id PRIMARY KEY)</code></strong> idempotency table inside the exact same database transaction:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1 · Buffer</span><span class="lz-t">App HINCRBY active</span><span class="lz-d">App servers increment <code>HINCRBY views:{buf}:active &lt;lessonId&gt; 1</code> (sub-ms, zero DB locks). At massive scale, pre-aggregate 1s locally in Node RAM first or shard across <code>{buf:0}..{buf:15}</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2 · Atomic Swap</span><span class="lz-t">Lua RENAME to batchId</span><span class="lz-d">Every 5s, flusher runs atomic Lua: if <code>views:{buf}:active</code> exists, <code>RENAME</code> it to <code>views:{buf}:flushing:&lt;batchId&gt;</code> (same <code>{buf}</code> Cluster slot). New views open a fresh <code>active</code> hash with zero loss!</span></div>
  <div class="lz-step"><span class="lz-k">Step 3 · Single DB TX</span><span class="lz-t">Idempotency + bulk upsert</span><span class="lz-d">Inside one ACID transaction: insert <code>batch_id</code> into <code>flush_batches</code> (<code>ON CONFLICT DO NOTHING</code>). Only if inserted (<code>changes === 1</code>), apply all lesson deltas via bulk upsert.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4 · Clean Redis</span><span class="lz-t">DEL flushing key</span><span class="lz-d">Only <em>after</em> PostgreSQL returns <code>COMMIT</code>, delete <code>views:{buf}:flushing:&lt;batchId&gt;</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5 · Crash Sweep</span><span class="lz-t">Safe retry on restart</span><span class="lz-d">On startup (and every 30s), worker scans any orphaned <code>views:{buf}:flushing:*</code> keys and replays Step 3–4. Already-committed batches skip cleanly via <code>batch_id</code>!</span></div>
</div>

<h4>Illustrative PostgreSQL Bulk Upsert SQL</h4>
<p><em>(PostgreSQL <code>unnest</code> bulk upsert syntax below is illustrative — this authoring environment does not run an external PostgreSQL server; the exact same atomic double-buffer swap, single-transaction upsert, and <code>flush_batches</code> crash-retry proof run live on disk-backed <code>node:sqlite</code> with <code>WAL + FULL</code> sync + real Redis 8.2.2 in Demo 3 below.)</em></p>

<pre><code class="language-sql"><span class="tok-comment">-- Illustrative PostgreSQL single-TX idempotent bulk counter flush</span>
BEGIN;
WITH inserted_batch AS (
  INSERT INTO flush_batches (batch_id, applied_rows, applied_views)
  VALUES ($1, $2, $3)
  ON CONFLICT (batch_id) DO NOTHING
  RETURNING batch_id
)
INSERT INTO lesson_counters (lesson_id, views, updated_at)
SELECT t.lesson_id, t.delta, now()
FROM unnest($4::text[], $5::bigint[]) AS t(lesson_id, delta)
WHERE EXISTS (SELECT 1 FROM inserted_batch)
ON CONFLICT (lesson_id)
DO UPDATE SET
  views = lesson_counters.views + EXCLUDED.views,
  updated_at = now();
COMMIT;</code></pre>

<h4>Live Proof — Demo 3 Parts A &amp; B on Real Redis 8.2.2 + Disk-Backed SQLite (WAL + FULL)</h4>
<p>Demo 3 (<code>chay/sysd-10-3-bang-xep-hang/03-bo-dem-gom-lo-va-chong-gian-lan.mjs</code>) writes <code>1,500</code> skewed view events (35% hitting one hot lesson <code>sysd-10-3-bang-xep-hang</code>) against a real disk-backed SQLite database (<code>PRAGMA journal_mode = WAL; PRAGMA synchronous = FULL;</code> — matching durable disk commits like PostgreSQL) in two modes, then intentionally crashes the worker right after DB <code>COMMIT</code> before Redis <code>DEL</code> to prove idempotent recovery:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-10-3-bang-xep-hang/03-bo-dem-gom-lo-va-chong-gian-lan.mjs (excerpt: atomic swap + idempotent flush)</span>
const SWAP_ACTIVE_BUFFER_LUA = [
  &quot;if redis.call(&apos;EXISTS&apos;, KEYS[1]) == 0 then return 0 end&quot;,
  &quot;redis.call(&apos;RENAME&apos;, KEYS[1], KEYS[2])&quot;,
  &quot;return 1&quot;
].join(&quot;&#92;n&quot;);

<span class="tok-comment">// Inside BEGIN IMMEDIATE ... COMMIT:</span>
const res = insertBatchLog.run(batchId, pairs.length, batchViews, new Date().toISOString());
if (res.changes === 1) {
  for (const [lessonId, deltaStr] of pairs) upsertBatched.run(lessonId, Number(deltaStr));
}</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, Redis 8.2.2, disk-backed SQLite WAL+FULL — single run):</p>

<div class="out">=== PHAN A: UPDATE TRUC TIEP vs GOM LO TRONG REDIS (DOUBLE-BUFFER RENAME) ===
1) Truc tiep (1 view = 1 TX DB):  1500 TX | tong=1500 | bai hot=525 | thoi gian=107.59 ms
2) Gom lo Redis (5 dot flush): 5 TX (100 row upsert) | tong=1500 | bai hot=525 | thoi gian=12.44 ms
   =&gt; Giam so giao dich DB: 300x | Nhanh hon: 8.6x (co ghi dia WAL+FULL) | Khop tong: true

=== PHAN B: WORKER SAP SAU DB COMMIT &amp; RETRY AN TOAN NHO batch_id ===
1) Sau su co: khoa views:{buf}:flushing:batch-20261207-005 van con trong Redis? CO (300 luot chua DEL)
2) Chay that retry KHONG co batch_id (bang rieng) -&gt; tong DB bi doi thanh 1800 (sai +300 luot!)
3) Retry CO flush_batches(batch-20261207-005): status=duplicate_skipped | tong DB=1500 (khop 1500) | khoa Redis con lai=0</div>

<div class="callout ok"><p><strong>Explicit durability trade-off (separate the two Redis persistence modes!):</strong> Write-behind batching reduced database transactions by <strong><code>300&times;</code></strong> (<code>1,500 &rarr; 5 TX</code>) and cut wall-clock time by <strong><code>8.6&times;</code></strong> (<code>107.59 ms &rarr; 12.44 ms</code>) even on a single-threaded local script — and on a concurrent multi-client PostgreSQL server, eliminating row-lock queuing on hot items yields an even larger stability gain. <strong>What do you actually lose if Redis suffers a sudden power crash?</strong> Separate the two cases carefully:</p>
<ul>
  <li><strong>Case 1 — No Redis persistence (AOF &amp; RDB disabled):</strong> You lose <em>all</em> unflushed deltas currently sitting in RAM. That is up to <strong>~5 seconds</strong> <em>only when the flush worker is healthy</em> on its 5-second cadence — if the flush worker was stalled for 10 minutes before Redis crashed, you lose all <strong>10 minutes</strong> of unflushed views!</li>
  <li><strong>Case 2 — Redis AOF <code>appendfsync everysec</code> enabled:</strong> Every <code>HINCRBY</code> into <code>views:{buf}:active</code> is written to the AOF log and fsynced every second, so a sudden Redis power loss typically loses only <strong>~1 second</strong> of recent writes (up to <strong>~2 seconds</strong> if disk I/O stalls) — regardless of whether the 5-second DB flush has run yet.</li>
</ul>
<p>Either bounded loss is acceptable for lesson views and impressions — and <strong>completely unacceptable</strong> for money, invoices, or seat reservations (where you must commit synchronously to PostgreSQL as in Chapters 8–9).</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — forgetting two subtle failure modes in batched flushing:</strong> (1) <strong>Calling <code>HGETALL</code> then <code>DEL</code></strong> drops every view arriving during the DB commit window — always swap atomically with hash-tagged <code>RENAME</code>. (2) <strong>Retrying a leftover flushing key without <code>flush_batches(batch_id)</code></strong> silently double-counts every view in that batch (Demo 3 Part B actually executes an unguarded retry into a separate SQLite table <code>lesson_counters_naive_retry</code> and proves it inflates <code>1,500 &rarr; 1,800</code>!). And one more: never let two flush workers run <code>RENAME</code> concurrently on the same <code>batchId</code> — generate a unique <code>batchId</code> (UUIDv7 or timestamp + random suffix) per swap and guard the periodic flush loop with a short distributed lease.</p></div>

<h3>6. Attacker&apos;s angle &amp; real-world lessons: F5 view flooding, XP farming, Redis wipe, and YouTube &quot;301+&quot;</h3>

<p>Any public number — a view count, a &quot;Most Popular&quot; badge, or a #1 rank on a student leaderboard — immediately becomes an incentive target. Remember <strong>YouTube&apos;s famous &quot;301+&quot; view freeze</strong> (finally retired on August 5, 2015 after YouTube built real-time verification): YouTube did not freeze viral videos at 301 because its servers could not add <code>+1</code>. It froze them because bots, autoplay embeds, and refresh scripts tried to game trending rankings, so views beyond 300 had to pass fraud verification before updating the public total.</p>

<p>In your backend (<code>cuongthai.com</code>, EduHive, or an EdTech/game service), three concrete attacks will hit your counters and leaderboards:</p>
<ol>
  <li><strong>F5 / Script View Inflation:</strong> An attacker (or an eager student trying to push their project to #1) fires 200 requests/second at <code>GET /lessons/sysd-10-3</code>. <strong>Defense layer 1:</strong> Gate raw view increments behind a Redis dedup key <code>SET view:dedup:&lt;lessonId&gt;:&lt;viewerHash&gt; 1 EX 300 NX</code> (where <code>viewerHash</code> combines logged-in <code>userId</code> or salted <code>IP + User-Agent</code>) so the same viewer only increments total views once per 5-minute window — and HyperLogLog naturally deduplicates repeated IDs. <strong>Honest limitation:</strong> A distributed botnet rotating residential IPs and cookies defeats simple IP/TTL deduplication; at larger scale you must pair this with edge bot scoring (Cloudflare), dwell-time / viewport telemetry checks, and asynchronous anomaly auditing (see <a href="/courses/ddos-protection">DDoS Protection &amp; Traffic Defense</a>).</li>
  <li><strong>Client-Side Score Tampering &amp; Replay Attacks:</strong> A beginner backend exposes <code>POST /api/v1/leaderboard/add { &quot;points&quot;: 500 }</code> and trusts the JSON body. Any student opens DevTools, replays the <code>fetch</code> 100 times, and jumps to #1 with 50,000 XP in two seconds. <strong>Defense:</strong> <em>Never</em> accept raw points from the client. Award points strictly inside server-side domain handlers (e.g. quiz grading passed or lab test suite green), enforce <code>UNIQUE (user_id, lesson_id, reason)</code> in PostgreSQL <code>score_events</code> (or <code>UNIQUE (season_key, user_id, lesson_id, reason)</code> if a lesson can grant XP again in a new season — matching our DDL in Section 3 so even a newly generated <code>event_id</code> UUID cannot double-award), and enforce per-user velocity caps.</li>
  <li><strong>Sudden Redis Wipe / OOM Eviction:</strong> If Redis restarts empty (or evicts keys under memory pressure), both the ZSET and the companion <code>:pts</code> Hash vanish. <strong>Defense:</strong> Rebuild <strong>BOTH</strong> structures for the target season from PostgreSQL <code>score_events</code> via <code>SELECT user_id, SUM(points) AS total_pts, EXTRACT(EPOCH FROM MAX(created_at))::bigint AS last_ts FROM score_events WHERE season_key = $1 GROUP BY user_id</code> (for a university board, add <code>AND tenant_id = $2</code> — never omit <code>WHERE season_key = $1</code> or a weekly board gets rebuilt with all-time totals across every season, and a university board mixes in students from other schools!), using <code>EXTRACT(EPOCH FROM MAX(created_at))::bigint</code> as <code>lastTs</code> because <code>created_at</code> is <code>TIMESTAMPTZ</code>, then pipeline <code>ZADD {lb} comp user</code> <strong>AND</strong> <code>HSET {lb}:pts user total</code> with the <strong>exact same clamped formula</strong> <code>max(0, min(SCALE - 1, seasonEnd - lastTs))</code> using that specific season&apos;s <code>seasonEnd</code> as the live Lua path! <em>Never rebuild only the ZSET:</em> because our Lua script calls <code>HINCRBY</code> on <code>:pts</code>, omitting <code>HSET</code> leaves <code>:pts</code> empty — so an 850-point student earning <code>+10 XP</code> after rebuild would start from <code>0</code> and get overwritten down to <code>10</code>! Also configure separate Redis instances (or <code>noeviction</code> for counter/leaderboard Redis vs. <code>volatile-lru</code> for pure read caches).</li>
</ol>

<p>Demo 3 Part C (<code>chay/sysd-10-3-bang-xep-hang/03-bo-dem-gom-lo-va-chong-gian-lan.mjs</code>) proves full ZSET + <code>:pts</code> Hash recovery after <code>REDIS FLUSHALL</code> (followed by a live post-rebuild <code>+10 XP</code> Lua increment!) and blocking a 200-req/s F5 bot flood:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-10-3-bang-xep-hang/03-bo-dem-gom-lo-va-chong-gian-lan.mjs (excerpt: season-filtered rebuild ZSET + Hash :pts + dedup gate)</span>
const rows = db
  .prepare(&apos;SELECT user_id, SUM(points) AS total_pts, MAX(created_at) AS last_ts FROM score_events WHERE season_key = ? GROUP BY user_id&apos;)
  .all(SEASON_KEY); <span class="tok-comment">// on PostgreSQL TIMESTAMPTZ: EXTRACT(EPOCH FROM MAX(created_at))::bigint; university board adds AND tenant_id = $2</span>
function computeComposite(totalPts, tsSec) {
  const timeBonus = Math.max(0, Math.min(TIME_SCALE - 1, SEASON_END_SEC - tsSec));
  return totalPts * TIME_SCALE + timeBonus;
}
for (const r of rows) {
  rebuildPipe.zadd(rebuiltLbKey, computeComposite(r.total_pts, r.last_ts), r.user_id);
  rebuildPipe.hset(rebuiltPtsKey, r.user_id, r.total_pts); <span class="tok-comment">// critical: without HSET, next Lua HINCRBY resets 850+10 to 10!</span>
}
await rebuildPipe.exec();
<span class="tok-comment">// Verify live post-rebuild increment via Lua + guard views with SET NX EX</span>
await redis.eval(ADD_SCORE_TIEBREAK_LUA, 2, rebuiltLbKey, rebuiltPtsKey, &apos;sv_khanh&apos;, 10, SEASON_END_SEC - 400_000, SEASON_END_SEC, TIME_SCALE);
const isFresh = await redis.set(&apos;view:dedup:&apos; + targetLesson + &apos;:&apos; + attackerId, &apos;1&apos;, &apos;EX&apos;, DEDUP_TTL_SEC, &apos;NX&apos;);</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, Redis 8.2.2):</p>

<div class="out">=== PHAN C: KHOI PHUC BXH (ZSET + HASH :pts) KHI REDIS SAP &amp; CHONG BOT F5 ===
1) Redis FLUSHALL (ZCARD=0) -&gt; Rebuild ZSET+Hash mua 2026-W49 tu score_events (3 nguoi, loc bo mua cu): #1 sv_khanh=850 | #2 sv_an=750 | #3 sv_minh=750
2) Cong tiep +10 XP cho sv_khanh qua Lua sau rebuild: Hash=860 | ZSET=860 | hang=#1 (khong bi reset ve 10!)
3) Bot F5 200 lan/giay (cua so dedup 300s): Khong chan=200 | Co SET NX EX=1 (chan 199 luot ao) | HLL=1 (pfadd_changed=1)</div>

<p>Notice two critical correctness proofs in lines 1–2 of Part C: (1) Both the Lua write path and the rebuild pipeline use the exact same clamped formula <code>max(0, min(TIME_SCALE - 1, SEASON_END_SEC - lastTs))</code> over real Unix-epoch timestamps (never a toy <code>999_999 - last_ts</code> that would go negative with real timestamps!), so tied 750-point students keep exact pre-crash order (<code>sv_an</code> beats <code>sv_minh</code>). (2) Because rebuild restored <strong>both</strong> the ZSET and the <code>:pts</code> Hash, giving <code>sv_khanh</code> <code>+10 XP</code> via Lua immediately after recovery advances him cleanly to <strong><code>860</code></strong> in both Hash and ZSET (instead of wiping him down to <code>10</code>!).</p>

<h3>7. What if…? Four production failure playbooks and graceful degradation</h3>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">What if Redis goes down completely during exam week?</div><div class="lz-nsub"><strong>Never let a counter or leaderboard crash a lesson page!</strong> Wrap Redis calls in a short timeout (50–100 ms) + circuit breaker. When Redis is down: lesson pages render using last-flushed PostgreSQL counts (or omit the badge cleanly); verified XP awards still commit to PostgreSQL <code>score_events</code> + outbox. Once Redis recovers, rebuild <strong>both ZSET and <code>:pts</code> Hash</strong> into a staging key pair using a snapshot watermark, replay/resume post-watermark outbox events (so live score writes arriving mid-rebuild are never lost or clobbered by stale snapshot rows!), then atomically swap live.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">What if the flush worker stalls for 10 minutes while views keep pouring in?</div><div class="lz-nsub">Views keep accumulating safely inside <code>views:{buf}:active</code> (one Hash field per lesson — bounded by catalog size, NOT by view count!). Alert immediately when <code>flush_lag_seconds &gt; 30s</code> or leftover <code>views:{buf}:flushing:*</code> keys exceed 2. On worker recovery, a single atomic swap flushes all 10 minutes of accumulated deltas in one transaction with zero lost views. <em>Durability caveat:</em> if Redis has persistence disabled and <strong>also</strong> crashes during that 10-minute stall, all 10 minutes of buffered views are lost — whereas with AOF <code>everysec</code>, a Redis crash still loses only ~1–2 seconds!</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">What if a single viral lesson hits 100,000 requests/sec (Hot Key on Redis)?</div><div class="lz-nsub">Even a single Redis shard saturates around ~100k–200k ops/sec on one hot key. Add a <strong>1-second in-process aggregation map</strong> inside each Node.js app server: accumulate <code>localMap.set(id, count + 1)</code> in RAM and send one pipelined <code>HINCRBY views:{buf}:active id delta</code> per second (or shard buffers across <code>{buf:0}..{buf:15}</code> in Redis Cluster, cutting single-key ops by 100&times;+), and cache <code>GET /leaderboard/top</code> for 1–2 seconds at the app/CDN layer.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">What if Monday 00:00 UTC hits (weekly leaderboard rollover)?</div><div class="lz-nsub">Never wipe a single mutable <code>lb:weekly</code> key with <code>DEL</code>! Name keys by ISO week with hash tags (<code>{lb:weekly:2026-W49}</code> &rarr; <code>{lb:weekly:2026-W50}</code>). At 00:00 Monday, new scores automatically route to <code>W50</code>, a background job freezes <code>W49</code> into PostgreSQL <code>leaderboard_snapshots</code> for permanent history, and the UI smoothly offers a &quot;Last Week&apos;s Winners&quot; tab so users never stare at an empty page at 00:01.</div></div></div>
</div>

<h3>8. How companies run it in production: 3-stage evolution, alerting, and load testing</h3>

<p>In a real engineering team, you do not jump straight to sharded Redis clusters and Kafka streams on day 1. You write a short <strong>Design Doc</strong> (see Chapter 12) stating your exact <strong>RPO</strong> (e.g. &quot;views tolerate ~1–2s loss on Redis crash with AOF <code>everysec</code> — or up to the 5s flush window while the worker is healthy if running without AOF; XP awards require 0s loss in PostgreSQL <code>score_events</code> synced via outbox/monotonic totals&quot;), pick the stage matching your measured QPS, and define quantitative triggers for moving to the next stage:</p>

<table>
  <thead>
    <tr><th>Stage &amp; Trigger</th><th>Leaderboard Engine</th><th>Unique &amp; Total Counters</th><th>Ops, Monitoring &amp; Rollback</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Stage 1 — Single VPS / Startup</strong><br>(<code>&lt; 50k DAU</code>, e.g. <code>cuongthai.com</code>, EduHive pilot)</td><td>1 Redis ZSET + <code>:pts</code> Hash per rolling window + PostgreSQL <code>score_events</code> ledger</td><td>Redis HyperLogLog (<code>PFADD</code>/<code>PFMERGE</code>) + 5s Double-Buffer flush to PostgreSQL</td><td>Monitor <code>redis_used_memory</code>, <code>flush_lag_seconds</code>, and disk space. Tested CLI script rebuilds both ZSET + <code>:pts</code> Hash from PG in seconds.</td></tr>
    <tr><td><strong>Stage 2 — Growth</strong><br>(<code>50k–2M DAU</code> or <code>&gt; 500 views/s</code> peak)</td><td>Dedicated Redis Primary + Read Replicas; 1–2s app cache on Top-50; Lua composite tie-break + outbox/monotonic sync</td><td>1s local Node.js pre-aggregation &rarr; Redis buffer (<code>views:{buf}:active</code>) &rarr; 5s idempotent flush; HLL daily snapshots stored in PG/R2</td><td>Separate cache Redis (<code>volatile-lru</code>) from counter/leaderboard Redis (<code>noeviction</code> + AOF <code>everysec</code> &rArr; ~1–2s crash loss). Run k6 skewed-traffic tests (80/20 hot key) before big launches.</td></tr>
    <tr><td><strong>Stage 3 — Massive Viral Scale</strong><br>(<code>&gt; 2M–5M DAU</code> or multi-region)</td><td>Hash-sharded ZSETs (with Cluster <code>{...}</code> hash tags) or Exact Top-1000 + Percentile Histogram buckets</td><td>Edge/app local rollups &rarr; Kafka &rarr; Flink / ClickHouse (<code>uniqCombined</code> + <code>SummingMergeTree</code>) + real-time fraud scoring</td><td>Multi-region approximate reads; async anti-fraud audit adjusts suspicious spikes; feature flag to fall back to cached snapshots during incidents.</td></tr>
  </tbody>
</table>

<p>Before shipping a major event (like a campus hackathon or viral campaign), run a <strong>skewed load test</strong> in <a href="/courses/performance-load-testing">Performance &amp; Load Testing</a> where 15–30% of traffic hits a single lesson ID — a uniform random load test hides hot-row lock contention completely! Track four production metrics on your dashboard: <code>counter_flush_lag_seconds</code>, <code>counter_leftover_flushing_keys</code>, <code>leaderboard_lua_p99_ms</code>, and <code>redis_memory_fragmentation_ratio</code>.</p>

<h3>9. What interviewers will ask</h3>

<ol>
  <li><strong>[Intern / Fresher] Why use a Redis Sorted Set instead of PostgreSQL <code>ORDER BY score DESC</code> for a live leaderboard, and what happens if Redis restarts?</strong>
    <ul>
      <li><em>Model answer:</em> PostgreSQL must scan/count rows to compute an arbitrary user&apos;s live rank (<code>O(N)</code>), and frequent score updates create row-lock contention and MVCC dead-tuple bloat. A Redis Sorted Set keeps players ordered in RAM with <code>O(log N)</code> updates (<code>ZADD</code>), <code>O(log N)</code> rank lookup (<code>ZREVRANK</code>), and <code>O(log N + K)</code> Top-K/Around-Me slices (<code>ZREVRANGE max(0, r-2) r+2</code>). Because Redis is in-memory, we still persist every verified score award in a durable PostgreSQL <code>score_events</code> ledger so if Redis wipes or restarts, a rebuild script filters the target season via <code>WHERE season_key = $1</code> (adding <code>AND tenant_id = $2</code> for a university board), aggregates <code>SUM(points)</code> and <code>EXTRACT(EPOCH FROM MAX(created_at))::bigint</code> as <code>lastTs</code> (because <code>created_at</code> is <code>TIMESTAMPTZ</code>), and replays <strong>both</strong> the ZSET (<code>ZADD</code> using that exact season&apos;s <code>seasonEnd</code>) and the companion <code>:pts</code> Hash (<code>HSET</code>) cleanly.</li>
      <li><em>Follow-up &quot;Why?&quot;:</em> &quot;Can we store the user&apos;s name and avatar JSON right inside the ZSET member to avoid an extra query?&quot; &rarr; No: mutating a user&apos;s profile would either create duplicate leaderboard entries or force slow removals, and storing ~500 B JSON inflates RAM 5&times; vs. storing a compact <code>userId</code> (~105 B/member) and hydrating profiles via batch <code>HMGET</code>.</li>
      <li><em>Common mistake:</em> Treating Redis as the only database, rebuilding only the ZSET while forgetting the <code>:pts</code> Hash (breaking the next Lua increment), or assuming <code>ORDER BY score DESC LIMIT 10</code> makes &quot;what is my rank?&quot; fast too.</li>
    </ul>
  </li>
  <li><strong>[1–2 years] Two players tie at 1,500 points — how do you guarantee the player who reached 1,500 <em>first</em> ranks higher in Redis ZSET without precision bugs?</strong>
    <ul>
      <li><em>Model answer:</em> By default, Redis breaks equal-score ties lexicographically descending (<code>sv_minh</code> beats <code>sv_an</code>). We pack points and an inverted timestamp into an IEEE-754 safe integer (&lt; <code>2^53</code>): <code>composite = points * TIME_SCALE + clamp(seasonEndSec - nowSec, 0, TIME_SCALE - 1)</code> (choosing <code>TIME_SCALE</code> strictly larger than the season duration, e.g., <code>10^6</code> for a week or <code>10^8</code> for a 4-month semester). Reaching 1,500 earlier gives a larger remainder, so it sorts higher. We keep raw integer points in a hash-tagged companion Hash (<code>{lb}:pts</code>, same Cluster slot as <code>{lb}</code>) and run <code>HINCRBY</code> + composite calculation + <code>ZADD</code> inside one atomic Lua script (or omit <code>:pts</code> and decode <code>local old = redis.call(&apos;ZSCORE&apos;, KEYS[1], ARGV[1]); local pts = math.floor(tonumber(old or 0) / TIME_SCALE)</code> in Lua — using <code>old or 0</code> because <code>ZSCORE</code> returns <code>false</code> for a new member — to save ~42% RAM).</li>
      <li><em>Follow-up &quot;Why?&quot;:</em> &quot;Why not just use <code>ZINCRBY</code> directly on the composite score?&quot; &rarr; Because <code>ZINCRBY lb (delta * SCALE) member</code> adds a multiple of <code>SCALE</code> and leaves the <em>old</em> timestamp bonus untouched — so a player who reaches the new tied total <em>later</em> unfairly keeps an <em>earlier</em> bonus from an older lower score! (And calling <code>ZINCRBY lb delta member</code> without multiplying by <code>SCALE</code> mistakenly adds points into the timestamp-bonus digits instead of the score digits.)</li>
      <li><em>Common mistake:</em> Using Unix milliseconds (13 digits) multiplied by huge scores (overflowing IEEE-754&apos;s 53-bit exact mantissa <code>9.007 &times; 10^15</code>), or choosing a <code>TIME_SCALE</code> smaller than the season length so early events clamp and lose tie-breaking.</li>
    </ul>
  </li>
  <li><strong>[Mid / 2–3 years] How does HyperLogLog count 10 million unique viewers in ~12–14 KB, how do you get 7-day uniques from daily keys, and when must you NEVER use it?</strong>
    <ul>
      <li><em>Model answer:</em> HLL hashes each viewer ID into 64 bits, uses 14 bits to pick one of 16,384 6-bit registers, tracks only the longest leading-zero run per bucket, and estimates cardinality via harmonic mean with ~0.81% standard error (about 68% of estimates within &plusmn;0.81%, ~95% within &plusmn;1.62%). Redis starts keys in sparse mode (hundreds of bytes) and caps dense keys at 12 KB payload (~14 KB measured with allocator overhead). For 7-day uniques, we never sum daily counts (which double-counts repeat users) — we call <code>PFMERGE</code> across the 7 daily HLL keys (sharing a Redis Cluster hash tag like <code>hll:{views}:day1..7</code>) in constant ~14 KB RAM. We <em>never</em> use HLL for money, billing quotas, seat limits, membership checks (<code>SISMEMBER</code>), or anywhere deletion of an element is required.</li>
      <li><em>Follow-up &quot;Why?&quot;:</em> &quot;Why can&apos;t you delete one user from a HyperLogLog?&quot; &rarr; Because each register stores only the running <code>max</code> leading-zero count across all hashed elements; removing one element cannot reconstruct what the second-largest run was.</li>
      <li><em>Common mistake:</em> Claiming &quot;0.81% is the maximum possible error&quot; (it is the <em>standard error</em>, not a hard ceiling) or proposing HLL for &quot;has this user already liked this post?&quot;.</li>
    </ul>
  </li>
  <li><strong>[Senior / 3+ years] Design a view counter for 50,000 views/sec with viral hot keys: how do you flush safely to PostgreSQL without losing increments or double-counting on worker crash?</strong>
    <ul>
      <li><em>Model answer:</em> Place a short dedup/anti-bot gate (<code>SET NX EX</code> + edge rate limit), optionally aggregate 1s locally inside each app server&apos;s RAM to shield Redis from hot-key saturation, and flush into a hash-tagged Redis active Hash (<code>HINCRBY views:{buf}:active lessonId delta</code>, or sharded <code>{buf:0}..{buf:15}</code>). Every 5 seconds, a single leased flush worker executes an atomic Lua <code>RENAME views:{buf}:active views:{buf}:flushing:&lt;uniqueBatchId&gt;</code> (same <code>{buf}</code> slot avoids Cluster <code>CROSSSLOT</code>!) so incoming traffic immediately opens a new active Hash with zero lost writes. The worker then runs one PostgreSQL transaction that inserts <code>batch_id</code> into <code>flush_batches (PRIMARY KEY)</code> with <code>ON CONFLICT DO NOTHING</code> and applies the bulk delta upsert only if the insert succeeded; only after <code>COMMIT</code> does it <code>DEL</code> the flushing key. If the worker crashes post-commit/pre-delete, restart recovery replays leftover <code>flushing:*</code> keys safely with zero double-counting. Explicitly separate the Redis crash RPO: <strong>with AOF <code>everysec</code></strong>, a sudden crash loses only <strong>~1–2 seconds</strong> of writes; <strong>without persistence</strong>, you lose all unflushed deltas in RAM (~5s only while the flush worker is healthy — or 10 minutes if the worker stalled for 10 minutes!).</li>
      <li><em>Follow-up &quot;Why?&quot;:</em> &quot;What if Redis fails over or loses the active buffer — is that a Sev-1 data-loss incident?&quot; &rarr; No for engagement view counters (bounded ~1–2s loss with AOF <code>everysec</code> is an explicit product-approved trade-off), whereas for ad billing or paid credits you would write to a durable append-only log (Kafka / PostgreSQL ledger) instead of an ephemeral Redis buffer.</li>
      <li><em>Common mistake:</em> Using <code>HGETALL</code> + <code>DEL</code> (loses views mid-flush), forgetting Cluster hash tags on <code>RENAME</code> (<code>CROSSSLOT</code>), or retrying a flush without a database-side <code>batch_id</code> idempotency guard (double-counts on crash).</li>
    </ul>
  </li>
</ol>

<h3>10. Step-by-step hands-on run on your machine</h3>
<p>All three demos run cleanly on macOS, Linux, or Windows with <strong>Node.js 22.13+</strong> (where built-in <code>node:sqlite</code> works without flags; Node 22.5–22.12 needs <code>--experimental-sqlite</code>). Demos 2 and 3 automatically boot and shut down a temporary local <code>redis-server</code> on ports <code>18741</code> and <code>18742</code> (make sure <code>redis-server</code> is installed on your PATH; Demo 1 runs with pure Node.js alone):</p>

<pre><code class="language-bash"><span class="tok-comment"># 0. Verify Node 22.13+ and redis-server on your machine</span>
node --version
redis-server --version

<span class="tok-comment"># 1. Back-of-the-envelope capacity, RAM (ZSET+Hash / SET vs HLL), hot-row contention &amp; tier cost</span>
node chay/sysd-10-3-bang-xep-hang/01-uoc-luong-bxh-va-bo-dem.mjs

<span class="tok-comment"># 2. Live Redis 8.2.2: 53-bit tie-break Lua ZSET + Around-Me + HLL sparse-&gt;dense + PFMERGE</span>
node chay/sysd-10-3-bang-xep-hang/02-redis-leaderboard-va-hll.mjs

<span class="tok-comment"># 3. Live Redis + disk SQLite (WAL+FULL): Double-Buffer flush + naive vs idempotent retry + ZSET+Hash rebuild + bot F5</span>
node chay/sysd-10-3-bang-xep-hang/03-bo-dem-gom-lo-va-chong-gian-lan.mjs</code></pre>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li><strong>Model a 10M-DAU viral event with 30% hot-item skew and a 10-second flush window:</strong> Run <code>BATCH_WINDOW_SEC=10 HOT_ITEM_SHARE_PCT=30 LARGE_DAU=10000000 node chay/sysd-10-3-bang-xep-hang/01-uoc-luong-bxh-va-bo-dem.mjs</code>. Verify that 3 rolling leaderboards (ZSET + companion <code>:pts</code> Hash) grow to <strong><code>5.06 GB</code></strong> RAM (<code>1.69 GB</code> each), peak incoming views hit <strong><code>9,259.3 views/s</code></strong> with <strong><code>2,777.8 UPDATEs/s</code></strong> hammering the single hottest row, a 10-second batched flush cuts hot-row contention by <strong><code>27,778&times;</code></strong>, and both <code>PA1</code> and <code>PA2</code> show <strong><code>N/A (&gt;tai)</code></strong> while <code>PA3</code> drops to <strong><code>$0.15 / 1M events</code></strong>.</li>
  <li><strong>Scale the live Redis benchmark to 25,000 leaderboard players and 100,000 unique viewers:</strong> Run <code>N_USERS=25000 UNIQUE_USERS=100000 node chay/sysd-10-3-bang-xep-hang/02-redis-leaderboard-va-hll.mjs</code>. Observe the 25,000-user ZSET occupying <strong><code>2,342.7 KB</code></strong> (<code>96.0 B/player</code>) plus <strong><code>1,751.3 KB</code></strong> (<code>71.7 B/player</code>) for the <code>:pts</code> Hash (total <strong><code>4,094.0 KB</code></strong>) while keeping sub-millisecond read/write p95, and watch the 3-day merged exact <code>SET</code> double to <strong><code>4,930.4 KB</code></strong> while merged <code>HyperLogLog</code> stays locked at <strong><code>14.0 KB</code></strong> (<strong><code>351.0&times;</code> less RAM</strong>, measured error <code>+1.17%</code> — right within 2 standard errors of <code>0.81%</code>!).</li>
  <li><strong>Stress the batched flusher with 3,000 views in 3 batches and a 500-req/s bot flood:</strong> Run <code>TOTAL_VIEWS=3000 FLUSH_BATCHES=3 BOT_BURST=500 node chay/sysd-10-3-bang-xep-hang/03-bo-dem-gom-lo-va-chong-gian-lan.mjs</code>. Confirm DB transactions drop <strong><code>1,000&times;</code></strong> (<code>3,000 &rarr; 3 TX</code>), the real unguarded retry inflates <code>lesson_counters_naive_retry</code> to <code>4,000</code> while idempotent recovery keeps <code>lesson_counters_batched</code> at exactly <code>3,000</code>, post-rebuild Lua <code>+10 XP</code> updates <code>sv_khanh</code> to <strong><code>860</code></strong> (not <code>10</code>), and the <code>SET NX EX</code> dedup gate blocks <strong><code>499 / 500</code></strong> fake bot reloads.</li>
  <li><strong>LabFlow design self-check for Chapter 13 (write your answer first, then use the hints):</strong> On <strong>LabFlow</strong> (50 universities), you need: (a) a real-time weekly leaderboard per university + global Top-50 + Around-Me for active students earning lab-completion XP, (b) daily and 30-day unique viewer counts on 80,000 lab manuals, and (c) total view counters that never freeze PostgreSQL during midterms — while fitting cleanly on Stage 1 VPS limits first and scaling to 50 universities later. Specify your Cluster-safe Redis key design, tie-break formula, PostgreSQL durability + dual-write/rebuild plan, flush idempotency, and where you would <em>not</em> use HyperLogLog.</li>
</ol>
<p><strong>Hints for item 4.</strong> LabFlow is your own design, so there is no answer key here. Open one hint at a time, and only when you are stuck.</p>
<details><summary><strong>Hint 1 of 3 — how to think</strong></summary>
<ul>
  <li>Which store is the truth and which one is only a fast copy? If the fast copy disappears tonight, how do you build it again?</li>
  <li>Two boards (one university, all universities) must both change after one award. Can one script touch both keys on a cluster?</li>
  <li>A retry after a crash must not count twice. What unique value could the database refuse the second time?</li>
  <li>Which numbers may be 1% wrong, and which ones may never be wrong?</li>
</ul>
</details>
<details><summary><strong>Hint 2 of 3 — lessons to reread</strong></summary>
<p><a href="/courses/system-design/learn?lessonSlug=sysd-10-3-bang-xep-hang">Demos 2 and 3 of this lesson</a> (ZSET, HyperLogLog, batched flush); <a href="/courses/system-design/learn?lessonSlug=sysd-8-3-nhat-quan">Lesson 8.3</a> (consistency between stores); <a href="/courses/system-design/learn?lessonSlug=sysd-9-1-bai-toan">Lesson 9.1</a> (numbers that must be exact); <a href="/courses/system-design/learn?lessonSlug=sysd-10-4-lab">Lab 10.4</a> (a complete worked case: SkillArena).</p>
</details>
<details><summary><strong>Hint 3 of 3 — blank frame to fill in</strong></summary>
<table>
  <thead><tr><th>Need</th><th>Exact or approximate?</th><th>Source of truth</th><th>Fast copy and key name</th><th>Recovery after losing Redis</th></tr></thead>
  <tbody>
    <tr><td>(a) weekly boards</td><td>…</td><td>…</td><td>…</td><td>…</td></tr>
    <tr><td>(b) unique viewers</td><td>…</td><td>…</td><td>…</td><td>…</td></tr>
    <tr><td>(c) total views</td><td>…</td><td>…</td><td>…</td><td>…</td></tr>
    <tr><td>Room capacity, equipment stock</td><td>…</td><td>…</td><td>—</td><td>—</td></tr>
  </tbody>
</table>
</details>
<p><strong>Done when:</strong> All 3 scripts exit with code <code>0</code> under default and override variables, Demo 2 shows <code>sv_an</code> ranking #1 over <code>sv_minh</code> and <code>14.0 KB</code> HLL vs. multi-MB <code>SET</code> with <code>PFMERGE</code>, Demo 3 proves naive retry inflation vs. <code>duplicate_skipped</code> and bot blocking across both runs (default: <code>1,500 &rarr; 1,800</code>, <code>199/200</code> bot hits blocked; override: <code>3,000 &rarr; 4,000</code>, <code>499/500</code> bot hits blocked) + exact season-filtered ZSET &amp; <code>:pts</code> Hash rebuild (with post-rebuild Lua <code>sv_khanh = 860</code>), and your LabFlow table separates exact numbers from approximate ones and has a recovery step for each fast copy.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Sorted Set (ZSET)</span><span class="v">Redis structure (skip list + hash table) storing unique members ordered by 64-bit float score, giving <code>O(log N)</code> updates and rank lookups.</span></div>
  <div class="kv"><span class="k">53-bit Composite Tie-Break Score</span><span class="v">Packing <code>points * timeScale + clamp(seasonEnd - nowSec, 0, timeScale - 1)</code> under IEEE-754&apos;s exact integer ceiling (<code>2^53 - 1</code>) so earlier achievers win ties deterministically.</span></div>
  <div class="kv"><span class="k">Around-Me Query</span><span class="v">Fetching a logged-in user&apos;s own rank (<code>r = ZREVRANK</code>) plus immediate neighbors via <code>ZREVRANGE max(0, r-k) r+k</code> (clamping at <code>0</code> prevents Redis negative-index wrap-around for #1/#2).</span></div>
  <div class="kv"><span class="k">HyperLogLog (HLL)</span><span class="v">Probabilistic cardinality estimator (Flajolet 2007; Redis 2.8.9) using 16,384 6-bit registers (12 KB payload, ~14 KB measured in Redis) with ~0.81% standard error.</span></div>
  <div class="kv"><span class="k">Sparse vs. Dense HLL</span><span class="v">Adaptive encoding (Heule et al. 2013) where small HLL keys use only hundreds of bytes and auto-promote to the fixed 12 KB dense register array as uniques grow.</span></div>
  <div class="kv"><span class="k">PFMERGE</span><span class="v">Constant-memory union of multiple HyperLogLog keys (taking element-wise max of registers, sharing a Cluster hash tag) to compute deduplicated multi-day/weekly unique viewers.</span></div>
  <div class="kv"><span class="k">Atomic Double-Buffer Swap</span><span class="v">Renaming <code>views:{buf}:active &rarr; views:{buf}:flushing:&lt;batchId&gt;</code> (shared <code>{buf}</code> Cluster hash tag) in one Lua call so live writers start a fresh buffer with zero lost increments during a DB flush.</span></div>
  <div class="kv"><span class="k">Idempotent Flush Batch</span><span class="v">Recording <code>batch_id PRIMARY KEY</code> in PostgreSQL inside the same transaction as the counter upsert so crash-recovery retries never double-count.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Keep live rankings in Redis Sorted Sets, keep truth in PostgreSQL, and budget full RAM:</strong> Demo 2 measured 10,000 players at <strong><code>1,026.9 KB</code></strong> ZSET (<code>105.1 B/player</code>) + <strong><code>739.0 KB</code></strong> companion <code>:pts</code> Hash (<code>75.7 B/player</code>) = <strong><code>1,765.8 KB</code></strong> total (or omit <code>:pts</code> and decode <code>math.floor(tonumber(old or 0) / timeScale)</code> in Lua to save ~42% RAM), with <strong><code>0.137 ms</code></strong> Top-10 read p95 and <strong><code>0.156 ms</code></strong> Lua update+rank p95. Prevent PG&rarr;Redis dual-write drift via outbox/CDC or monotonic absolute totals, and rebuild <strong>both</strong> ZSET and <code>:pts</code> Hash (Demo 3 proved post-rebuild <code>+10 XP</code> yields <code>860</code>, not <code>10</code>).</li>
  <li><strong>Fix default lexicographical ties inside the 53-bit integer budget &amp; use Cluster hash tags:</strong> Pack <code>points * TIME_SCALE + clamp(seasonEnd - nowSec, 0, TIME_SCALE - 1)</code> atomically via Lua (picking <code>TIME_SCALE</code> strictly larger than the window, e.g., <code>10^6</code> for a week or <code>10^8</code> for a 4-month semester) on same-slot hash-tagged keys (<code>{lb:w49}</code> + <code>{lb:w49}:pts</code>), and always clamp Around-Me with <code>max(0, r-2)</code>.</li>
  <li><strong>Use HyperLogLog + <code>PFMERGE</code> for unique-viewer analytics — never exact <code>SET</code>s:</strong> Demo 2 proved 3-day merged unique counting on 50,000 viewers used <strong><code>14.0 KB</code></strong> in HLL (<code>+0.70%</code> error) vs. <strong><code>2,465.2 KB</code></strong> in exact <code>SET</code> (<strong><code>175.5&times;</code> less RAM</strong>, and <strong><code>351&times;</code> less</strong> at 100k viewers!), while naive summing overcounted by <code>+45.0%</code>. Never use HLL for money, quotas, or membership checks.</li>
  <li><strong>Batch view writes to kill hot-row lock contention safely:</strong> Demo 3 cut durable disk-backed DB transactions by <strong><code>300&times;</code></strong> (<code>1,500 &rarr; 5 TX</code>, <strong><code>8.6&times;</code> faster</strong>) using hash-tagged Double-Buffer <code>RENAME</code>, executed an actual unguarded retry in SQLite proving inflation (<code>1,500 &rarr; 1,800</code>), and proved <code>flush_batches(batch_id)</code> keeps recovery exact (<code>1,500</code>). Document persistence RPO accurately: ~1–2s with AOF <code>everysec</code> vs. all unflushed RAM deltas without persistence.</li>
  <li><strong>Defend public numbers from day 1:</strong> Never trust client-supplied points; enforce <code>UNIQUE (user_id, lesson_id, reason)</code> in <code>score_events</code>; gate raw view increments behind <code>SET NX EX</code> deduplication (Demo 3 blocked <code>199/200</code> rapid bot hits) plus edge rate limits, and remember YouTube&apos;s &quot;301+&quot; lesson when designing fraud validation.</li>
  <li><strong>Next steps across the map:</strong> Put search, recommendations, and real-time leaderboards together in <a href="/courses/system-design/learn?lessonSlug=sysd-10-4-lab">Lesson 10.4 — Chapter 10 Lab</a>; compare write-behind views with strict financial ledgers in <a href="/courses/system-design/learn?lessonSlug=sysd-8-1-so-cai">Lesson 8.1</a>; and go deeper into streaming rollups and batch workers in <a href="/courses/data-engineering">Data Engineering</a> and <a href="/courses/background-jobs">Queues &amp; Background Jobs</a>.</li>
</ul>

<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation — Sorted Sets, HyperLogLog &amp; Lua Scripting</span><span class="lc-sub">Authoritative reference for <code>ZADD</code>/<code>ZREVRANK</code>, 12 KB <code>PFADD</code>/<code>PFMERGE</code> internals, atomic Lua execution, and <code>MEMORY USAGE</code> inspection.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/explicit-locking.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Official Docs — Explicit Locking &amp; Row-Level Locks</span><span class="lc-sub">Explains why concurrent <code>UPDATE</code> statements on one hot counter row serialize on row-level locks and why batching eliminates contention.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Official Documentation — MVCC, Upsert (ON CONFLICT) &amp; WAL</span><span class="lc-sub">Reference for durable <code>score_events</code> ledgers, idempotent <code>INSERT ... ON CONFLICT DO UPDATE</code> bulk flushes, and avoiding dead-tuple bloat.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Site Reliability Engineering (Google SRE Book)</span><span class="lc-sub">Guidance on graceful degradation, circuit breakers, load shedding, and declaring explicit RPO/SLO trade-offs for non-critical counters.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API — node:sqlite &amp; node:perf_hooks</span><span class="lc-sub">Reference for built-in <code>DatabaseSync</code> (WAL + FULL durable transactions) and high-resolution latency measurement used in Demos 1–3.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 10 · Bài 10.3 · Case study: tìm kiếm, gợi ý và bảng xếp hạng</span>
<h2>Bảng xếp hạng và bộ đếm thời gian thực ở quy mô lớn: Sorted Set, HyperLogLog và gom lô trước khi ghi CSDL</h2>
<p class="lead">Ở <a href="/courses/system-design/learn?lessonSlug=sysd-10-1-tim-kiem">Bài 10.1</a> và <a href="/courses/system-design/learn?lessonSlug=sysd-10-2-goi-y">Bài 10.2</a>, bạn đã thiết kế tìm kiếm nhanh và hệ gợi ý offline-sang-online trên một kho nội dung ít đổi. Giờ đảo ngược bài toán: <strong>hàng chục nghìn người dùng đang liên tục cộng điểm và mở xem bài học mỗi giây</strong>, nhưng mỗi sinh viên vẫn kỳ vọng bảng xếp hạng trực tiếp, nhóm người đứng sát mình (<em>Around-Me</em> — xếp hạng quanh tôi) và số lượt xem của bài học phải phản hồi dưới 50 ms. Nếu chạy thẳng <code>ORDER BY score DESC</code>, <code>COUNT(DISTINCT user_id)</code> hay <code>UPDATE lessons SET views = views + 1</code> xuống PostgreSQL trên từng request, CSDL sẽ sập ngay vì tranh chấp khoá dòng (<em>row-level lock</em>), phình xác dòng chết (<em>MVCC dead tuple</em>) và cạn RAM. Trong bài này, bạn sẽ ước lượng RAM bảng xếp hạng, RAM đếm người xem duy nhất và độ nghẽn dòng nóng bằng mã chạy thật; đo trực tiếp <strong>Redis Sorted Set</strong> (phá hoà 53-bit, Lua nguyên tử, Around-Me) và <strong>HyperLogLog</strong> (chế độ thưa sang đặc 12 KB, <code>PFMERGE</code> đa ngày so với <code>SET</code> chính xác) trên <code>redis-server</code> thật; và dựng một <strong>bộ gom lô bộ đếm (write-behind)</strong> an toàn khi sập máy bằng <code>RENAME</code> bộ đệm kép, bảng <code>flush_batches</code> luỹ đẳng, khôi phục BXH từ sổ cái khi Redis mất trắng và lá chắn chống bot bấm F5.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/redis/learn?lessonSlug=rd-4-4-zset-thuc-te">Redis — 4.4 Sorted set trong thực tế: năm khuôn mẫu</a>, <a href="/courses/redis/learn?lessonSlug=rd-3-4-hyperloglog">Redis — 3.4 HyperLogLog: một tỷ mục duy nhất trong 12KB</a>, <a href="/courses/redis/learn?lessonSlug=rd-3-2-bo-dem">Redis — 3.2 Bộ đếm không thể sai</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-3-cau-truc-du-lieu">Node.js — 12.3 Chọn đúng cấu trúc dữ liệu đáng giá 95 lần RAM</a> và <a href="/courses/postgresql/learn?lessonSlug=postgresql-8-2-ranking">PostgreSQL — 8.2 Xếp hạng: ROW_NUMBER, RANK &amp; DENSE_RANK</a>: cú pháp lệnh Sorted Set cơ bản, lệnh HyperLogLog nhập môn, <code>INCR</code> nguyên tử và hàm cửa sổ SQL. Bài này <strong>KHÔNG</strong> giảng lại cú pháp Redis cơ bản hay định nghĩa hàm cửa sổ — mà tập trung hoàn toàn vào <strong>thiết kế hệ thống ở quy mô thực chiến</strong>.</p></div>

<p>Hãy đặt bài này đúng vị trí trong cả khoá học. Trước đó, <a href="/courses/system-design/learn?lessonSlug=sysd-6-2-luu-feed">Bài 6.2</a> đã dùng Redis Sorted Set cho dòng thời gian bảng tin (và xử lý lỗi cắt bit float64 với ID Snowflake 64-bit), còn <a href="/courses/system-design/learn?lessonSlug=sysd-8-1-so-cai">Bài 8.1</a> thiết kế sổ cái bút toán kép cho tiền — nơi mất dù một đồng cũng không thể chấp nhận. Ở đây ta thiết kế <strong>bảng xếp hạng cạnh tranh trực tiếp và bộ đếm tương tác tần suất cao</strong> — nơi bạn phải tách bạch rạch ròi giữa sổ cái điểm bền vững, bộ đếm duy nhất gần đúng và bộ đếm lượt xem gom lô có giới hạn mất mát rõ ràng. Kế tiếp, <a href="/courses/system-design/learn?lessonSlug=sysd-10-4-lab">Bài 10.4</a> sẽ ghép cả tìm kiếm, gợi ý và bảng xếp hạng trong bài lab chương. Phần chuyên sâu về tổng hợp phân tích dữ liệu lớn (ClickHouse, Flink, materialized view), xử lý việc nền theo lô, thử tải khoá nóng và chống bot/DDoS bạn sẽ học kỹ ở các khoá <a href="/courses/data-engineering">Data Engineering</a>, <a href="/courses/background-jobs">Queues &amp; Background Jobs</a>, <a href="/courses/performance-load-testing">Performance &amp; Load Testing</a> và <a href="/courses/ddos-protection">DDoS Protection &amp; Traffic Defense</a>.</p>

<p><em>EduHive trong bài này là một nền tảng học tập hư cấu cho 50 trường. Đây là ví dụ làm mẫu, các con số của nó là giả định. Còn LabFlow, dự án cuối khoá của bạn, chỉ có yêu cầu và gợi ý để bạn tự thiết kế. Lượng dùng của <code>cuongthai.com</code> trong các bảng cũng là giả định, không phải số đo.</em></p>

<h3>1. Vì sao ORDER BY score DESC và UPDATE views = views + 1 sập khi có tải? (Kiến trúc 4 tầng)</h3>

<p>Khi một lập trình viên backend lần đầu thêm bảng xếp hạng điểm tuần và bộ đếm lượt xem bài học vào ứng dụng Express + Prisma + PostgreSQL, bản nháp đầu tiên gần như lúc nào cũng trông rất vô hại:</p>
<ol>
  <li><strong>Xếp hạng trực tiếp bằng SQL:</strong> <code>SELECT user_id, score, RANK() OVER (ORDER BY score DESC) FROM user_scores</code> (hoặc phân trang <code>ORDER BY score DESC LIMIT 20</code> kèm truy vấn con đếm bao nhiêu dòng có điểm cao hơn người hiện tại). Với 500 sinh viên thì mượt — nhưng khi 500.000 sinh viên cùng mở xem thứ hạng sau buổi thi, mỗi câu hỏi &quot;Mình đang đứng hạng mấy?&quot; quét hàng trăm nghìn mục chỉ mục làm CPU chạm trần.</li>
  <li><strong>Đếm người xem duy nhất bằng tập chính xác:</strong> <code>SELECT COUNT(DISTINCT user_id) FROM lesson_views WHERE lesson_id = $1</code> hoặc nhét toàn bộ ID người xem vào một <code>Redis SET</code>. RAM và dung lượng chỉ mục phình tuyến tính theo từng người xem mới — chỉ một bài học lan truyền (viral) hoặc 10.000 bài học hoạt động mỗi ngày đã ngốn nhiều gigabyte RAM.</li>
  <li><strong>Cập nhật trực tiếp từng lượt xem xuống CSDL:</strong> <code>UPDATE lessons SET views = views + 1 WHERE id = $1</code> ngay trong mỗi request <code>GET /lessons/:id</code>. Như đã biết ở <a href="/courses/postgresql/learn?lessonSlug=postgresql-11-4-khoa-deadlock">PostgreSQL — 11.4 Khoá dòng, lost update và deadlock</a>, mỗi câu <code>UPDATE</code> lấy một khoá mức dòng (<code>FOR NO KEY UPDATE</code>) lên đúng dòng bài học nóng đó và sinh thêm một phiên bản dòng mới (<em>MVCC</em>) cùng dữ liệu nhật ký WAL. Khi 700 người cùng mở một bài học vừa đăng trong một giây, 700 giao dịch phải xếp hàng một đi qua đúng 1 khoá dòng, làm cạn pool kết nối, phình rác dead tuple và kéo sập luôn cả trang đăng nhập lẫn thanh toán dùng chung cụm PostgreSQL.</li>
</ol>

<p>Bốn cột mốc kỹ thuật có nguồn chính thống cho thấy các hệ thống lớn giải quyết đúng ba nút thắt này như thế nào:</p>
<ul>
  <li><strong>Thuật toán HyperLogLog (Philippe Flajolet, &Eacute;ric Fusy, Olivier Gandouet và Fr&eacute;d&eacute;ric Meunier — <em>AOFA</em>, 2007):</strong> Chứng minh có thể ước lượng số phần tử duy nhất (<em>cardinality</em>) của luồng dữ liệu khổng lồ chỉ bằng một mảng cố định gồm <code>m</code> thanh ghi (<em>register</em>) gộp bằng trung bình điều hoà (<em>harmonic mean</em>), đạt sai số chuẩn xấp xỉ <code>1,04 / sqrt(m)</code> bất kể có bao nhiêu tỉ phần tử đi qua.</li>
  <li><strong>HyperLogLog trong thực tế (Stefan Heule, Marc Nunkesser và Alexander Hall — Google, <em>EDBT</em>, tháng 3/2013):</strong> Tinh chỉnh thuật toán cho CSDL thật bằng cách thêm <strong>biểu diễn thưa (<em>sparse representation</em>)</strong> cho tập nhỏ (tránh lãng phí kilobyte cho những khoá chỉ có 20 người xem) và hiệu chỉnh độ lệch (<em>bias correction</em>) ở dải trung bình.</li>
  <li><strong>Redis HyperLogLog (Salvatore Sanfilippo / antirez — Redis 2.8.9, tháng 4/2014):</strong> Đưa HLL vào tay mọi lập trình viên web bằng <strong>16.384 thanh ghi 6-bit</strong> — tải trọng tối đa ở chế độ đặc đúng <strong>12 KB</strong> mỗi khoá (12.288 byte thanh ghi + 16 byte tiêu đề, cộng thêm phần bù cấp phát bộ nhớ đo thật ở Demo 2), sai số chuẩn <strong>0,81%</strong>, tự động chuyển từ thưa sang đặc và hợp nhất tập không tốn thêm RAM bằng <code>PFMERGE</code>.</li>
  <li><strong>YouTube chấm dứt cơ chế đóng băng lượt xem &quot;301+&quot; (YouTube Creators công bố chính thức ngày 05/08/2015):</strong> Suốt nhiều năm, video YouTube tăng view nhanh bị đóng băng hiển thị ở con số <code>301+</code> để chạy kiểm tra gian lận tách người thật với bot. Khi thay bằng hệ thống xác thực thời gian thực, bài học đọng lại cho giới backend là: <strong>bộ đếm ngoài đời không chỉ là phép cộng <code>+1</code> ngây thơ</strong> — nó phải tách đường ghi nhanh + khử trùng khỏi đường lưu trữ bền vững và lọc gian lận.</li>
</ul>

<p><strong>Bốn liên tưởng đời thường giúp bạn hình dung kiến trúc ngay trước khi nhìn con số:</strong></p>
<ul>
  <li><strong>Bảng xếp hạng Redis Sorted Set = Bảng điểm điện tử trong nhà thi đấu:</strong> Thay vì mỗi lần khán giả hỏi vận động viên số 3.624 đứng thứ mấy lại lôi 10.000 phiếu giấy ra xếp lại từ đầu, bảng điện tử giữ sẵn thứ tự ngay lúc trọng tài bấm <code>+120</code> — trả lời Top-10 hay &quot;hạng của tôi&quot; chỉ trong <code>O(log N)</code>.</li>
  <li><strong>HyperLogLog = Ước lượng lượng khách qua cổng sân vận động bằng trò tung đồng xu thay vì chép 10 triệu số CCCD vào sổ:</strong> Nếu ai đó tung đồng xu công bằng và ghi được chuỗi 20 lần mặt ngửa liên tiếp, bạn đoán được phải có cỡ <code>2^20</code> (~1 triệu) lượt tung — mà chẳng cần ghi tên bất kỳ ai. HLL băm mỗi ID người xem thành chuỗi bit ngẫu nhiên và chỉ giữ chuỗi số 0 đứng đầu dài nhất trong 16.384 ngăn độc lập.</li>
  <li><strong>Bộ đếm gom lô (Write-Behind) = Thu ngân rạp phim gom cuống vé vào giỏ rồi mỗi 5 phút mới ghi 1 dòng tổng vào sổ cái:</strong> Nếu cứ 1 khán giả bước vào cửa lại mở két sắt ký một biên bản kế toán, hàng người sẽ tắc dài ra tận ngoài đường. Đếm nhanh trong bộ nhớ rồi xả một dòng chênh lệch (delta) mỗi 5 giây giúp cửa vào luôn thông thoáng mà sổ cái vẫn khớp.</li>
  <li><strong>Hoán đổi bộ đệm kép (Double-Buffer <code>RENAME</code>) = Hai thùng quyên góp ở cửa sự kiện:</strong> Khi tình nguyện viên nhấc Thùng A mang vào phòng đếm tiền và gửi ngân hàng, họ đặt ngay Thùng B trống ra cửa. Khách quyên góp không phải dừng tay giây nào, và không đồng nào bị thất lạc lúc đang kiểm đếm.</li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Cửa biên &amp; Chống lạm dụng</span><span class="lz-v">Giới hạn tần suất Cloudflare / API + khoá khử trùng Redis <code>SET NX EX</code> (vd 5 phút cho mỗi cặp <code>bài:người_xem</code>) chặn spam F5 trước khi làm phình bộ đếm. Cộng điểm xếp hạng chỉ tính ở server kèm khoá luỹ đẳng <code>event_id</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Phục vụ nóng &amp; Bộ đệm trong RAM (Redis)</span><span class="lz-v"><strong>Sorted Set (ZSET)</strong> + Hash điểm đi kèm phục vụ Top-K và Around-Me trong <code>O(log N)</code>; <strong>HyperLogLog</strong> đếm người xem duy nhất theo ngày/bài chỉ tốn ~12–14 KB; <strong>Hash đệm hoạt động</strong> (<code>views:{buf}:active</code>) hứng hàng nghìn lệnh <code>HINCRBY</code>/giây mà không khoá dòng CSDL nào.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Worker xả lô &amp; Sổ cái bất đồng bộ</span><span class="lz-v">Mỗi <code>5–10 giây</code>, worker chạy Lua <code>RENAME</code> nguyên tử tráo <code>views:{buf}:active &rarr; views:{buf}:flushing:&lt;batchId&gt;</code> (cùng hash tag <code>{buf}</code> cho Redis Cluster), ghi gọn 1 giao dịch bulk upsert + <code>flush_batches(batch_id)</code> vào PostgreSQL, rồi mới xoá khoá flushing sau khi <code>COMMIT</code> thành công.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · Nguồn chân lý bền vững (PostgreSQL) &amp; Phân tích</span><span class="lz-v">Bảng sổ cái chỉ ghi thêm <code>score_events</code> + <code>lesson_counters</code> + ảnh chụp mùa giải <code>leaderboard_snapshots</code> sống sót qua mọi sự cố sập Redis (dựng lại ZSET bất cứ lúc nào). Ở quy mô rất lớn, sự kiện thô chảy thêm sang ClickHouse/kho phân tích.</span></div>
</div>

<div class="note-ct"><p><strong>Ràng buộc thực tế từ <code>cuongthai.com</code> và EduHive:</strong> Hai sự thật vận hành đã ghi nhận trên <code>cuongthai.com</code> gắn thẳng vào bài này: (1) Toàn bộ hệ thống chạy trong Docker Compose trên <strong>một VPS 6 GB RAM</strong> gánh chung Next.js, Express, PostgreSQL, Redis và nginx — nếu lưu <code>Redis SET</code> chứa đầy đủ ID người xem cho hàng nghìn bài học sẽ ngốn nhiều GB RAM và kích hoạt OOM kill (<code>Exited (137)</code>), trong khi HyperLogLog chặn trần mỗi khoá đặc ở ~14 KB (và dưới 1 KB ở chế độ thưa cho bài ít người xem!). (2) Ngày <strong>18/08/2026</strong>, đĩa VPS từng tụt còn <strong>1,8 GB trống</strong> làm deploy chết với lỗi <code>no space left on device</code> — nếu để từng lượt xem bắn <code>UPDATE</code> thẳng vào PostgreSQL, dead tuple MVCC và file WAL sẽ liên tục cắn vào đúng ổ đĩa đó. Gom lô lượt xem trong Redis trước khi xả bảo vệ cả pool kết nối lẫn dung lượng đĩa. Với <strong>EduHive</strong> (giả định 50 trường đại học), mỗi trường còn muốn có bảng xếp hạng tuần riêng bên cạnh bảng toàn hệ thống — đòi hỏi đặt tên khoá đa trường (multi-tenant) gọn và có kịch bản dựng lại bền vững.</p></div>

<h3>2. Con số trước, sơ đồ sau: ước lượng RAM (ZSET vs SET vs HLL), tải ghi DB và chi phí</h3>

<p>Đừng chọn giữa SQL <code>ORDER BY</code>, Redis <code>ZSET</code>, <code>SET</code> chính xác, <code>HyperLogLog</code> hay gom lô bằng cảm tính. Hãy đưa giả định rõ ràng vào mã nguồn để tính ra con số trước. Demo 1 (<code>chay/sysd-10-3-bang-xep-hang/01-uoc-luong-bxh-va-bo-dem.mjs</code>) mô hình hoá 3 quy mô — <code>cuongthai.com / EduHive</code> (10 nghìn DAU), EdTech/Game quy mô vừa (500 nghìn DAU) và nền tảng viral quy mô lớn (5 triệu DAU) — dùng kích thước byte/phần tử khớp trực tiếp với lệnh đo thật <code>MEMORY USAGE ... SAMPLES 0</code> trên Redis 8.2.2 ở Demo 2 (<strong><code>105 B/người</code></strong> cho ZSET + <strong><code>76 B/người</code></strong> cho Hash <code>:pts</code> đi kèm = <strong><code>181 B/người</code></strong>, khớp với số đo thật <code>105,1 B + 75,7 B = 180,8 B</code>; <code>51 B/người</code> cho SET; và <code>14.384 B</code> cho HLL đặc) kèm ngưỡng sức chứa giả định rõ ràng cho từng phương án hạ tầng:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-10-3-bang-xep-hang/01-uoc-luong-bxh-va-bo-dem.mjs (trich: cong thuc RAM &amp; suc chua)</span>
const totalBytesPerMember = ZSET_BYTES_PER_MEMBER + PTS_HASH_BYTES_PER_MEMBER; <span class="tok-comment">// 105 + 76 = 181 B</span>
const oneLbRam = sc.dau * totalBytesPerMember;
const allLbRam = oneLbRam * ROLLING_WINDOWS;

<span class="tok-comment">// Nguong hoa von giua Exact SET va HyperLogLog che do dac</span>
const setBytes = c.keys * c.uniqPerKey * SET_BYTES_PER_USER;
const hllBytes = c.keys * HLL_BYTES_PER_KEY;
const crossover = Math.ceil(HLL_BYTES_PER_KEY / SET_BYTES_PER_USER);

<span class="tok-comment">// Tinh $/1M su kien CO kiem tra suc chua (danh dau N/A neu vuot QPS hoac RAM)</span>
function fmtTierCost(tier, peakTotalOps, allLbRam, monthlyEventsM) {
  if (peakTotalOps &gt; tier.maxPeakOps || allLbRam &gt; tier.maxLbRam) return &apos;N/A (&gt;tai)&apos;;
  return &apos;$&apos; + fmtNum(tier.cost / monthlyEventsM, 2);
}</code></pre>

<p>Output chạy thật trên máy soạn (macOS arm64, Node v26.8.1 — mọi hệ số đỉnh, tỉ lệ bài nóng, đơn giá hạ tầng và ngưỡng sức chứa mỗi phương án đều là giả định back-of-the-envelope công khai mà bạn có thể ghi đè ngay ở bài Thực hành 1):</p>

<div class="out">=== PHAN A: QPS &amp; RAM BANG XEP HANG (REDIS ZSET + HASH :pts) ===
Gia dinh: Dinh = 5x TB | ZSET = 105 B + Hash :pts = 76 B (= 181 B/nguoi) | 3 cua so
Kich ban                    | Dinh ghi/s | Dinh doc/s | 1 BXH (Z+H) | 3 BXH (Z+H)
---------------------------------------------------------------------------------
cuongthai.com / EduHive     |        4.6 |       11.6 |      1.7 MB |      5.2 MB
EdTech / Game quy mo vua    |      173.6 |      694.4 |     86.3 MB |    258.9 MB
Nen tang viral quy mo lon   |    1,157.4 |    5,787.0 |    863.1 MB |     2.53 GB
Luu y: Neu bo Hash :pts va de Lua lay diem cu bang floor(tonumber(ZSCORE or 0)/SCALE), RAM giam ~42% (chi con 105 B/nguoi).

=== PHAN B: DEM LUOT XEM DUY NHAT — EXACT SET vs HYPERLOGLOG (12 KB) ===
Gia dinh: SET = 51 B/nguoi | HLL dense = 14384 B/khoa (~12 KB, sai so chuan 0.81%)
Truong hop dem duy nhat            |   Exact SET | HLL (dense) |  Tiet kiem
---------------------------------------------------------------------------
1 bai hoc thuong (100 nguoi)       |      5.0 KB |     14.0 KB | 2.8x lon hon
1 bai hoc hot (50,000 nguoi)       |      2.4 MB |     14.0 KB | 177.3x nho hon
1 video viral (10,000,000 nguoi)   |    486.4 MB |     14.0 KB | 35,456.1x nho hon
10,000 bai x 10,000 nguoi/ngay     |     4.75 GB |    137.2 MB | 35.5x nho hon
100,000 bai x 5,000 nguoi/ngay     |    23.75 GB |     1.34 GB | 17.7x nho hon
=&gt; Nguong hoa von (dense HLL vs SET): ~283 phan tu/khoa (nho hon nguong nay Redis tu dung HLL sparse nho hon nua).

=== PHAN C: TAI GHI BO DEM (UPDATE TRUC TIEP vs GOM LO) &amp; CHI PHI THEO SUC CHUA ===
Gia dinh: Cua so gom lo = 5s (0.20 TX/s) | Bai hot chiem 15% dinh
Suc chua gia dinh: PA1=$15 (&lt;=300 ops/s, &lt;=256 MB BXH) | PA2=$110 (&lt;=5k ops/s, &lt;=1.5 GB) | PA3=$900 (&lt;=200k ops/s)
Kich ban                    | Dinh view/s | 1 dong hot/s | Giam hot-row |   PA1 $/1M |   PA2 $/1M |   PA3 $/1M
--------------------------------------------------------------------------------------------------------------
cuongthai.com / EduHive     |         6.9 |          1.0 |           5x |      $2.50 |     $18.33 |    $150.00
EdTech / Game quy mo vua    |       463.0 |         69.4 |         347x | N/A (&gt;tai) |      $0.33 |      $2.73
Nen tang viral quy mo lon   |     4,629.6 |        694.4 |       3,472x | N/A (&gt;tai) | N/A (&gt;tai) |      $0.30
Luu y: &quot;N/A (&gt;tai)&quot; = vuot suc chua gia dinh cua phuong an do (khong ap dung). Gom lo giam giao dich DB tu &quot;Dinh view/s&quot; xuong 0.20 TX/s va giam contention tren 1 dong hot xuong 1 UPDATE moi 5s.</div>

<div class="callout warn"><p><strong>Bốn kết luận kỹ thuật rút ra từ Demo 1 (dưới các giả định đã nêu):</strong></p>
<ol>
  <li><strong>Ước lượng RAM bảng xếp hạng phải cộng CẢ ZSET lẫn Hash <code>:pts</code> đi kèm:</strong> Vì script Lua phá hoà 53-bit giữ điểm nguyên gốc trong một Hash đi kèm (đo thật ở Demo 2 là <code>75,7 B/người</code> — cộng thêm ~72% lên trên <code>105,1 B/người</code> của ZSET), 1 bảng xếp hạng ở <strong>5 triệu DAU</strong> tốn <strong><code>863,1 MB</code></strong> (~<code>0,84 GB</code>), và <strong>3 cửa sổ cuốn chiếu</strong> (ngày/tuần/mùa) tốn <strong><code>2,53 GB</code></strong>. Ở quy mô <code>cuongthai.com / EduHive</code> (10 nghìn DAU), cả 3 cửa sổ (ZSET + Hash) chỉ chiếm <strong><code>5,2 MB</code></strong> RAM! <em>Phương án tiết kiệm RAM:</em> nếu bỏ Hash <code>:pts</code> và để Lua đọc điểm cũ bằng <code>local old = redis.call(&apos;ZSCORE&apos;, KEYS[1], ARGV[1]); local pts = math.floor(tonumber(old or 0) / timeScale)</code> (bắt buộc có <code>old or 0</code> vì với thành viên mới, <code>ZSCORE</code> trong Lua trả <code>false</code> khiến <code>tonumber(false)</code> ra <code>nil</code> và làm phép chia báo lỗi ngay lần cộng điểm đầu tiên!), bạn giảm được ~<code>42%</code> RAM (còn ~<code>500 MB</code> mỗi cửa sổ / ~<code>1,47 GB</code> cho 3 cửa sổ ở 5M DAU).</li>
  <li><strong><code>SET</code> chính xác đốt sạch RAM khi đếm người xem duy nhất, còn HyperLogLog có trần cứng:</strong> Theo dõi 10.000 bài học &times; 10.000 người xem/ngày cần tới <strong><code>4,75 GB</code></strong> trong <code>Redis SET</code> (đánh sập ngay VPS 6 GB), còn HyperLogLog đặc chỉ cần <strong><code>137,2 MB</code></strong> (<strong>nhỏ hơn <code>35,5&times;</code></strong>). Với 1 video viral 10 triệu người xem, <code>SET</code> tốn <strong><code>486,4 MB</code></strong> còn HLL đứng yên ở <strong><code>14,0 KB</code></strong> (<strong>nhỏ hơn <code>35.456&times;</code></strong>!). Dưới ngưỡng hoà vốn ~<code>283</code> người xem/khoá, Redis còn tự giữ HLL ở chế độ <em>thưa (sparse)</em> nhỏ hơn nữa (đo bên dưới: chỉ <code>816 byte</code> cho 200 người!).</li>
  <li><strong>Tranh chấp trên 1 dòng nóng — chứ không phải QPS trung bình — mới là sát thủ giết bộ đếm CSDL trực tiếp:</strong> Ở 5 triệu DAU (<code>4.629,6 lượt xem/s</code> đỉnh) với 15% đổ vào bài học #1 đang hot, đúng 1 dòng PostgreSQL phải hứng <strong><code>694,4 câu UPDATE đồng thời/giây</code></strong>. Gom lô 5 giây trong Redis ép <code>4.629,6 TX/s</code> xuống còn <strong><code>0,20 TX/s</code></strong> (1 giao dịch mỗi 5 giây) và giảm tranh chấp lên đúng dòng nóng đó tới <strong><code>3.472&times;</code></strong>!</li>
  <li><strong>Không bao giờ chia giá cố định cho số sự kiện mà bỏ qua ngưỡng sức chứa:</strong> Dưới các ngưỡng sức chứa giả định rõ ràng (chưa đo trên hạ tầng cloud thật: <code>PA1</code> 1 VPS <code>$15/tháng</code> &le; <code>300 ops/s</code> đỉnh &amp; &le; <code>256 MB</code> RAM BXH; <code>PA2</code> Redis+PG tách riêng <code>$110/tháng</code> &le; <code>5k ops/s</code> &amp; &le; <code>1,5 GB</code> RAM BXH; <code>PA3</code> cụm phân mảnh + Kafka/ClickHouse <code>$900/tháng</code>), các ô vượt sức chứa được đánh dấu <strong><code>N/A (&gt;tai)</code> (không áp dụng)</strong>. Một VPS <code>$15</code> không thể gánh 5M DAU (~11,6k ops/s đỉnh và 2,53 GB RAM BXH) — nên ta luôn chọn <em>phương án rẻ nhất chịu được tải của mình</em>: <code>PA1</code> (<strong><code>$2,50 / 1M</code></strong>) ở Giai đoạn 1, <code>PA2</code> (<strong><code>$0,33 / 1M</code></strong>) ở Giai đoạn 2, và <code>PA3</code> (<strong><code>$0,30 / 1M</code></strong>) ở Giai đoạn 3 (ngược lại, dựng sớm <code>PA3</code> ở Giai đoạn 1 đốt tới <code>$150,00 / 1M</code>!).</li>
</ol></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — lưu danh sách ID người xem vào <code>Redis SET</code> cho từng bài học &quot;phòng sau này cần số duy nhất chính xác tuyệt đối&quot;.</strong> Ngày đầu có 300 người dùng nó chỉ tốn 15 KB nên trông chẳng có gì đáng ngại. Sáu tháng sau, 10.000 bài học &times; 10.000 người xem/ngày ngốn <strong><code>4,75 GB</code></strong> RAM Redis — gây đẩy khoá ngầm (eviction) hoặc bị hệ điều hành giết tiến trình (<code>Exited (137)</code>) trên VPS 6 GB. Hãy hỏi thẳng bộ phận sản phẩm trước khi code: <em>&quot;Nhãn <code>12,4K lượt xem</code> trên trang bài học có cần sai số 0% không, hay sai số chuẩn 0,81% là hoàn toàn chấp nhận được?&quot;</em> Với nhãn hiển thị và biểu đồ thống kê, HyperLogLog thắng tuyệt đối. Chỉ giữ <code>SET</code> chính xác cho phân quyền, hạn mức tính tiền hoặc tập nhỏ có giới hạn cứng.</p></div>

<h3>3. Bảng xếp hạng thời gian thực ở quy mô lớn: phá hoà 53-bit, Around-Me, schema và phân mảnh</h3>

<p>Các bài hướng dẫn Redis cơ bản thường dừng ở <code>ZINCRBY lb 100 alice</code> và <code>ZREVRANGE lb 0 9</code>. Đưa ra chạy thật, bốn bài toán thực tế sẽ ập đến ngay tuần đầu tiên:</p>

<ol>
  <li><strong>Bài toán 1 — Phá hoà (<em>tie-breaking</em>) bất công:</strong> Khi hai sinh viên bằng điểm nhau (cùng <code>1.500 XP</code>), Redis tự phá hoà theo <strong>thứ tự từ điển giảm dần của chuỗi thành viên</strong> (<code>ZREVRANGE</code> xếp <code>sv_minh</code> trên <code>sv_an</code> chỉ vì chữ <code>&apos;m&apos; &gt; &apos;a&apos;</code>) — dù <code>sv_an</code> đạt <code>1.500 XP</code> sớm hơn tới 2 tiếng!</li>
  <li><strong>Cách giải — Điểm ghép (<em>composite score</em>) trong ngân sách 53-bit qua Lua nguyên tử:</strong> Redis lưu score của ZSET bằng số thực dấu phẩy động 64-bit chuẩn IEEE-754, biểu diễn <em>chính xác từng đơn vị</em> các số nguyên tối đa tới <code>2^53 - 1 = 9.007.199.254.740.991</code> (<code>Number.MAX_SAFE_INTEGER</code>). Khác với <a href="/courses/system-design/learn?lessonSlug=sysd-6-2-luu-feed">Bài 6.2</a> (nơi ID Snowflake 64-bit bị tràn 53 bit), ở đây ta chủ động chia ngân sách 53 bit cho cửa sổ tuần/mùa giải:
    <pre><code class="language-text">composite_score = points * TIME_SCALE + clamp(seasonEndSec - reachedAtSec, 0, TIME_SCALE - 1)</code></pre>
    Vì <code>1.000.000 giây &approx; 11,57 ngày</code> bao trọn 1 tuần 7 ngày, người đạt mốc điểm <em>sớm hơn</em> có phần dư <code>seasonEndSec - reachedAtSec</code> lớn hơn nên đứng trên! Phải chọn <code>TIME_SCALE</code> lớn hơn hẳn thời lượng cửa sổ (tính theo giây) để các ngày đầu kỳ không bị kẹp ở <code>TIME_SCALE - 1</code> làm mất phá hoà: <code>10^6</code> (&approx;11,57 ngày) cho bảng tuần (chính xác tới ~9 tỉ điểm), <code>10^7</code> (&approx;115,7 ngày) cho mùa &le;90–115 ngày (chính xác tới ~900 triệu điểm), còn với <strong>học kỳ 4 tháng (~120–123 ngày, dài hơn 115,7 ngày!)</strong> hãy đổi lên <strong><code>10^8</code> (100.000.000 giây &approx; 3,17 năm)</strong> — vẫn chính xác từng đơn vị tới <strong>~90 triệu điểm</strong> (<code>9 &times; 10^7 &times; 10^8 &lt; 2^53</code>). Luôn giữ điểm nguyên gốc trong Hash đi kèm cùng hash tag Cluster (<code>{lb:weekly:2026-W49}</code> và <code>{lb:weekly:2026-W49}:pts</code>) — hoặc bỏ Hash và đọc điểm cũ trong Lua bằng <code>local old = redis.call(&apos;ZSCORE&apos;, KEYS[1], ARGV[1]); local pts = math.floor(tonumber(old or 0) / TIME_SCALE)</code> (dùng <code>old or 0</code> để thành viên mới khi <code>ZSCORE</code> trả <code>false</code> bắt đầu an toàn từ <code>0</code>) nếu muốn tiết kiệm ~42% RAM — rồi ghi đè bằng <code>ZADD</code> trong cùng 1 <strong>script Lua</strong> (1 vòng mạng RTT, không có race condition). <em>Vì sao không dùng <code>ZINCRBY</code>?</em> Gọi <code>ZINCRBY lb (delta * SCALE) member</code> giữ nguyên phần bonus thời gian cũ chứ không cập nhật theo mốc thời gian mới (khiến người đạt tổng điểm mới <em>muộn hơn</em> vẫn mang oan bonus <em>sớm hơn</em> của mức điểm cũ!), còn gọi <code>ZINCRBY lb delta member</code> quên nhân hệ số thì cộng nhầm điểm thẳng vào phần chữ số thời gian!</li>
  <li><strong>Bài toán 2 — Xếp hạng quanh tôi (<em>Around-Me</em>) và giữ thành viên thật gọn:</strong> Tuyệt đối không nhét JSON <code>{name, avatarUrl, university}</code> vào chuỗi member của Sorted Set — chỉ cần người dùng đổi ảnh đại diện là sinh bản sao trùng hoặc phải xoá đi chèn lại, lại tốn gấp 5 lần RAM. Chỉ lưu mã <code>userId</code> ngắn gọn (~<code>105,1 B/người</code> đo bên dưới), lấy hạng bằng <code>r = ZREVRANK</code> rồi cắt lát <code>[max(0, r-2), r+2]</code> bằng <code>ZREVRANGE</code> — <strong>luôn kẹp cận dưới tại <code>0</code>!</strong> Vì sao? Trong Redis, chỉ số bắt đầu âm được đếm ngược từ <em>cuối</em> tập, nên với người đứng #1 (<code>r = 0</code>) hoặc #2 (<code>r = 1</code>), truyền <code>r - 2</code> (<code>-2</code> hoặc <code>-1</code>) sẽ trả về mảng rỗng hoặc sai kết quả! Sau đó mới ghép tên/ảnh đại diện (<em>hydrate</em>) bằng một lệnh <code>HMGET user:profiles ...</code> (hoặc cache TTL ngắn).</li>
  <li><strong>Bài toán 3 — Nhiều cửa sổ thời gian, đa trường (EduHive 50 trường) và lỗi <code>CROSSSLOT</code> trong Redis Cluster:</strong> Tách khoá riêng theo khung thời gian kèm TTL tự dọn (<code>{lb:daily:2026-12-07}</code> TTL 48 giờ, <code>{lb:weekly:2026-W49}</code> TTL 14 ngày, <code>{lb:uni:uni1:2026-W49}</code>). <strong>Quy tắc sống còn của Redis Cluster:</strong> Mọi khoá chạm tới trong cùng một script Lua (hoặc lệnh đa khoá như <code>RENAME</code> / <code>PFMERGE</code>) BẮT BUỘC phải nằm <strong>cùng một hash slot</strong>, nếu không Redis Cluster báo lỗi <code>CROSSSLOT Keys in request don&apos;t hash to the same slot</code>! Bọc phần tiền tố chung trong ngoặc nhọn — <code>{lb:weekly:2026-W49}</code> và <code>{lb:weekly:2026-W49}:pts</code> — buộc Redis chỉ băm chuỗi trong <code>{...}</code> để ZSET và Hash điểm chắc chắn ở cùng một slot. Ngược lại, bảng toàn cục (<code>{lb:weekly:2026-W49}</code>) và bảng trường (<code>{lb:uni:uni1:2026-W49}</code>) cố tình nằm ở <em>khác slot</em> để 50 trường dàn đều trên các node Cluster — vì vậy trong Redis Cluster <strong>KHÔNG</strong> gom cả hai vào chung một script Lua, mà gọi <strong>hai script Lua riêng</strong> (mỗi bảng/slot một lần). Cuối tuần thì chốt ảnh chụp (snapshot) xuống PostgreSQL trước khi TTL của Redis hết hạn.</li>
</ol>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1 · Ghi sổ cái</span><span class="lz-t">Chèn score_events</span><span class="lz-d">Backend tự kiểm tra bài làm phía server và ghi vào <code>score_events</code> với <code>event_id PRIMARY KEY</code> + <code>UNIQUE(user_id, lesson_id, reason)</code> kèm dòng outbox/tổng điểm trong 1 TX.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2 · Đồng bộ an toàn</span><span class="lz-t">Outbox / Lua đơn điệu</span><span class="lz-d">Tránh lệch ghi đôi: đẩy qua Outbox/CDC kèm khử trùng <code>event_id</code> trong Lua, HOẶC ghi tổng tuyệt đối từ PG theo hướng đơn điệu vào <code>{lb}</code> + <code>{lb}:pts</code> (cùng slot).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3 · Cache Top-K</span><span class="lz-t">Cache app 1–2 giây</span><span class="lz-d">Đa số lượt xem chỉ mở Top-50. Cache phản hồi Top-50 đúng 1–2 giây ở app/edge giúp chặn bão đọc khi sự kiện bùng nổ mà không chạm Redis từng request.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4 · Around-Me</span><span class="lz-t">Lấy hạng + lát đã kẹp</span><span class="lz-d">Với sinh viên <code>u</code>, gọi <code>r = ZREVRANK</code> rồi <code>ZREVRANGE max(0, r-2) r+2 WITHSCORES</code> (kẹp về 0 tránh chỉ số âm cho #1/#2) và giải mã bằng <code>Math.floor(score / SCALE)</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5 · Ghép hồ sơ</span><span class="lz-t">Tra cứu tên/ảnh theo lô</span><span class="lz-d">Lấy tên hiển thị và avatar cho đúng 5–50 <code>userId</code> đó bằng một lệnh <code>HMGET</code> / SQL <code>WHERE id = ANY($1)</code> — không lưu JSON trong ZSET!</span></div>
</div>

<div class="callout warn"><p><strong>Giải bài toán ghi đôi PostgreSQL &rarr; Redis (Dual-Write) và xử lý ghi đồng thời khi Rebuild:</strong></p>
<ul>
  <li><strong>Vì sao làm ngây thơ Bước 1 &rarr; Bước 2 sẽ lệch dữ liệu:</strong> Ghi PostgreSQL (<code>INSERT score_events</code>) rồi gọi thẳng Lua Redis là một ca <strong>ghi đôi (dual-write)</strong> kinh điển. (a) Nếu app sập <em>sau</em> khi PostgreSQL <code>COMMIT</code> nhưng <em>trước</em> khi chạy Lua, ZSET bị thiếu điểm vĩnh viễn — mà gọi lại HTTP thì đụng <code>ON CONFLICT DO NOTHING</code> ở PG và bỏ qua luôn bước gọi Redis! (b) Nếu Lua đã chạy trên Redis nhưng đứt mạng lúc trả về, gọi lại Lua <code>HINCRBY</code> sẽ <strong>cộng đôi điểm</strong> vì <code>HINCRBY</code> KHÔNG luỹ đẳng!</li>
  <li><strong>Hai cách giải chuẩn production:</strong> (1) <strong>Transactional Outbox / CDC + Lua luỹ đẳng:</strong> Ghi <code>score_events</code> cùng một dòng <code>outbox_events</code> trong đúng 1 giao dịch PostgreSQL; worker đọc outbox/CDC gọi script Lua có kiểm tra/đánh dấu <code>event_id</code> (trong khoá khử trùng cùng hash slot như <code>{lb:w49}:seen</code>) trước khi <code>HINCRBY</code> + <code>ZADD</code>. (2) <strong>Ghi tổng tuyệt đối từ PostgreSQL (bảo vệ đơn điệu) + Job đối soát:</strong> Cập nhật bảng tổng <code>user_season_scores(total_pts, last_ts)</code> ngay trong giao dịch ghi <code>score_events</code>, rồi gửi cặp <code>(total_pts, last_ts)</code> sang Lua và <strong>chỉ ghi đè khi</strong> <code>newTotal &gt; currentTotal</code> (không bao giờ để gói retry cũ đè lên điểm mới hơn!), kết hợp job đối soát định kỳ giữa PG và Redis.</li>
  <li><strong>Chặn hoặc bù các lượt ghi đến trong lúc đang Rebuild:</strong> Tuyệt đối không chạy <code>ZADD</code>/<code>HSET</code> mù từ ảnh chụp PG đè thẳng lên khoá đang nhận tải, kẻo số liệu cũ thời điểm bắt đầu rebuild ghi đè mất điểm người chơi vừa kiếm! Cách làm đúng: ghi nhận mốc (<em>watermark</em> <code>max seq_id</code> / thời điểm), nạp cả ZSET lẫn Hash <code>:pts</code> vào cặp khoá tạm (<code>{lb:w49}:rebuild</code> và <code>{lb:w49}:rebuild:pts</code>), phát lại toàn bộ <code>score_events</code> sau mốc watermark (hoặc tạm dừng/xả sạch worker outbox của mùa đó trong vài giây rebuild), rồi tráo nguyên tử bằng <code>RENAME</code> (cùng slot <code>{lb:w49}</code>!) hoặc áp dụng ghi tổng tuyệt đối đơn điệu.</li>
</ul></div>

<h4>Schema nguồn chân lý bền vững (PostgreSQL) và hợp đồng API</h4>
<p><em>(Đoạn DDL PostgreSQL và hợp đồng JSON API dưới đây là cú pháp minh hoạ — môi trường soạn không chạy dịch vụ PostgreSQL bên ngoài; hành vi tương đương của bảng <code>score_events</code> có <code>UNIQUE(user_id, lesson_id, reason)</code> và dựng lại trọn vẹn cả ZSET lẫn Hash chạy thật trên <code>node:sqlite</code> + <code>redis-server</code> thật ở Demo 3 bên dưới.)</em></p>

<pre><code class="language-sql"><span class="tok-comment">-- DDL PostgreSQL minh hoa: so cai diem ben vung + anh chup lich su mua giai</span>
CREATE TABLE score_events (
  event_id    UUID PRIMARY KEY,               <span class="tok-comment">-- khu trung retry mang cua cung mot lan nop</span>
  season_key  TEXT NOT NULL,                  <span class="tok-comment">-- vd '2026-W49'</span>
  tenant_id   TEXT NOT NULL DEFAULT 'global', <span class="tok-comment">-- ma truong cho bang da truong cua EduHive</span>
  user_id     TEXT NOT NULL,
  lesson_id   TEXT NOT NULL,                  <span class="tok-comment">-- doi tuong bai hoc/bai lab duoc thuong</span>
  reason      TEXT NOT NULL,                  <span class="tok-comment">-- vd 'lesson_complete', 'quiz_pass', 'lab_pass'</span>
  points      INTEGER NOT NULL CHECK (points &gt; 0 AND points &lt;= 1000),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  <span class="tok-comment">-- Bao dam 1 bai hoc chi thuong XP dung 1 lan du server sinh UUID moi khi nop lai;</span>
  <span class="tok-comment">-- dua season_key vao UNIQUE (season_key, user_id, lesson_id, reason) neu moi mua duoc thuong lai.</span>
  UNIQUE (user_id, lesson_id, reason)
);
CREATE INDEX idx_score_events_rebuild
  ON score_events (season_key, tenant_id, user_id);

CREATE TABLE leaderboard_snapshots (
  season_key  TEXT NOT NULL,
  tenant_id   TEXT NOT NULL,
  rank_pos    INTEGER NOT NULL,
  user_id     TEXT NOT NULL,
  total_pts   BIGINT NOT NULL,
  frozen_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (season_key, tenant_id, rank_pos)
);</code></pre>

<pre><code class="language-json">{
  &quot;season&quot;: &quot;2026-W49&quot;,
  &quot;scope&quot;: &quot;global&quot;,
  &quot;totalPlayers&quot;: 10000,
  &quot;top&quot;: [
    { &quot;rank&quot;: 1, &quot;userId&quot;: &quot;u_009668&quot;, &quot;points&quot;: 3999 },
    { &quot;rank&quot;: 2, &quot;userId&quot;: &quot;u_004816&quot;, &quot;points&quot;: 3999 }
  ],
  &quot;aroundMe&quot;: [
    { &quot;rank&quot;: 3623, &quot;userId&quot;: &quot;u_001153&quot;, &quot;points&quot;: 2570 },
    { &quot;rank&quot;: 3624, &quot;userId&quot;: &quot;sv_khanh&quot;, &quot;points&quot;: 2570, &quot;isMe&quot;: true },
    { &quot;rank&quot;: 3625, &quot;userId&quot;: &quot;u_003375&quot;, &quot;points&quot;: 2570 }
  ]
}</code></pre>

<h4>Đo thật — Demo 2 Phần A trên Redis 8.2.2 thật</h4>
<p>Demo 2 (<code>chay/sysd-10-3-bang-xep-hang/02-redis-leaderboard-va-hll.mjs</code>) bật một <code>redis-server 8.2.2</code> tạm trên cổng <code>18741</code> qua <code>batRedisTam</code>, tái hiện lỗi phá hoà mặc định, sửa bằng script Lua ghép điểm 53-bit trên cặp khoá có hash tag an toàn với Cluster (<code>{lb:weekly:2026-W49}</code> và <code>{lb:weekly:2026-W49}:pts</code>), nạp <code>10.000</code> sinh viên, kiểm tra thật <code>OBJECT ENCODING</code> và <code>MEMORY USAGE ... SAMPLES 0</code> cho cả ZSET lẫn Hash, lấy Top-5 + Around-Me đã kẹp cận dưới cho <code>sv_khanh</code>, và đo độ trễ trên 400 lượt đọc/ghi thật:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-10-3-bang-xep-hang/02-redis-leaderboard-va-hll.mjs (trich: Lua pha hoa 53-bit nguyen tu)</span>
const lbKey = &apos;{lb:weekly:2026-W49}&apos;;
const ptsKey = &apos;{lb:weekly:2026-W49}:pts&apos;; <span class="tok-comment">// cung hash tag {lb:weekly:2026-W49} -&gt; cung slot Cluster</span>
const ADD_SCORE_TIEBREAK_LUA = [
  &quot;local lbKey, ptsKey = KEYS[1], KEYS[2]&quot;,
  &quot;local member, delta = ARGV[1], tonumber(ARGV[2])&quot;,
  &quot;local nowSec, seasonEnd, timeScale = tonumber(ARGV[3]), tonumber(ARGV[4]), tonumber(ARGV[5])&quot;,
  &quot;local newPoints = redis.call(&apos;HINCRBY&apos;, ptsKey, member, delta)&quot;,
  &quot;local timeBonus = math.max(0, math.min(timeScale - 1, seasonEnd - nowSec))&quot;,
  &quot;local composite = newPoints * timeScale + timeBonus&quot;,
  &quot;redis.call(&apos;ZADD&apos;, lbKey, composite, member)&quot;,
  &quot;return { newPoints, tostring(composite), redis.call(&apos;ZREVRANK&apos;, lbKey, member) }&quot;
].join(&quot;&#92;n&quot;);</code></pre>

<p>Output chạy thật trên máy soạn (macOS arm64, Node v26.8.1, Redis 8.2.2 — một lần chạy; độ trễ trên máy bạn sẽ khác):</p>

<div class="out">=== PHAN A: BANG XEP HANG ZSET (TIE-BREAK 53-BIT + AROUND-ME + DO THAT) ===
1) Loi tie-break mac dinh (cung 1500 diem, sv_an dat truoc 2 gio nhung thua bang chu cai):
   #1 sv_minh (1500 XP) | #2 sv_an (1500 XP)
2) Composite score (newPoints * 1,000,000 + (seasonEnd - nowSec), an toan &lt; 2^53):
   #1 sv_an (points=1500, composite=1500500000) | #2 sv_minh (points=1500, composite=1500492800)
   Kiem tra 53-bit: 1500500000 &lt;= Number.MAX_SAFE_INTEGER (9007199254740991) =&gt; true
3) Nap 10,000 nguoi dung: encoding=skiplist | ZSET=1026.9 KB (105.1 B/nguoi) | Hash :pts=739.0 KB (75.7 B/nguoi) | Tong=1765.8 KB (180.8 B/nguoi)
   Top-5 toan he thong: #1 u_009668=3999 | #2 u_004816=3999 | #3 u_005063=3999 | #4 u_003192=3999 | #5 u_004675=3998
   Sau khi sv_khanh +120 XP (tong 2570, hang #3624) — Around-Me (+/-2):
   #3622 u_007129=2571 | #3623 u_001153=2570 | #3624 *sv_khanh*=2570 | #3625 u_003375=2570 | #3626 u_000283=2570
4) Do tre thuc te (400 luot, 1 lan chay): ZREVRANGE Top-10 p50=0.053ms p95=0.137ms | Lua Cap nhat+Hang p50=0.066ms p95=0.156ms</div>

<p>Hãy đọc kỹ các con số thật đo bằng <code>SAMPLES 0</code> này: với 10.000 người chơi, ZSET <code>skiplist</code> tốn <strong><code>1.026,9 KB</code></strong> (<strong><code>105,1 B/người</code></strong>) và Hash <code>:pts</code> đi kèm tốn thêm <strong><code>739,0 KB</code></strong> (<strong><code>75,7 B/người</code></strong>), tổng cộng <strong><code>1.765,8 KB</code></strong> (<strong><code>180,8 B/người</code></strong>). Đọc Top-10 có p95 chỉ <strong><code>0,137 ms</code></strong>, và lệnh Lua nguyên tử cộng điểm + phá hoà + trả về hạng mới chỉ mất <strong><code>0,156 ms</code> p95</strong>! Câu hỏi tiếp theo ở quy mô cực lớn: <em>khi nào một ZSET đơn mới đụng trần, và ta phân mảnh nó thế nào?</em></p>

<table>
  <thead>
    <tr><th>Kiến trúc bảng xếp hạng</th><th>Trần quy mô</th><th>Top-K &amp; Around-Me</th><th>Đánh đổi &amp; Khi nào chuyển</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>PostgreSQL <code>ORDER BY</code> + chỉ mục B-tree</strong></td><td>&lt; 5k–10k người chơi, QPS đọc/ghi thấp</td><td>Top-K nhanh nhờ chỉ mục; nhưng &quot;hạng của tôi&quot; (<code>COUNT(*) WHERE score &gt; $1</code>) chậm O(N)</td><td>Không thêm hạ tầng. Chuyển sang Redis ZSET ngay khi có &quot;Around-Me&quot; trực tiếp hoặc ghi điểm liên tục.</td></tr>
    <tr><td><strong>1 Redis ZSET (+ Hash <code>:pts</code> &amp; sổ cái PG)</strong></td><td>Tới ~5M–10M người hoạt động (~<code>0,85–1,7 GB</code> mỗi cửa sổ khi có Hash; ~<code>0,5–1 GB</code> nếu Lua giải mã <code>math.floor(tonumber(old or 0) / timeScale)</code>), hàng chục nghìn ops/s</td><td>Top-K <code>O(log N)</code>, <code>ZREVRANK</code> chính xác, Around-Me kẹp cận chính xác</td><td><strong>Điểm ngọt cho đại đa số ứng dụng thật</strong> (gồm cả <code>cuongthai.com</code> và EduHive). Kèm cache app 1–2s cho Top-50.</td></tr>
    <tr><td><strong>Phân mảnh ZSET theo băm (<code>k</code> mảnh theo <code>hash(userId) % k</code>)</strong></td><td>10M–50M người hoặc &gt; 50k ghi/s trên nhiều node Redis Cluster</td><td>Top-K: gom Top-K từ cả <code>k</code> mảnh rồi trộn (scatter-gather). Hạng toàn cục phải cộng <code>ZCOUNT</code> qua cả <code>k</code> mảnh</td><td>Dàn đều tải ghi (đặt hash tag <code>{lb:w49:s0}</code> + <code>{lb:w49:s0}:pts</code> cho từng mảnh để tránh <code>CROSSSLOT</code>), nhưng Around-Me xuyên mảnh phức tạp và chậm hơn.</td></tr>
    <tr><td><strong>Phân thùng theo khoảng điểm / Top-1000 chính xác + Bách phân vị</strong></td><td>50M–100M+ người (vd game di động toàn cầu)</td><td>Giữ ZSET chính xác cho riêng Top-1000; người ngoài Top-1000 xem điểm thật + &quot;Top 4,2%&quot; tính từ bộ đếm từng khoảng điểm</td><td>Xoá bỏ hoàn toàn ZSET khổng lồ. Thực tế người đứng hạng #18.412.009 không quan tâm số lẻ bằng &quot;mình đang ở Top 5%&quot;.</td></tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — coi Redis ZSET là CSDL DUY NHẤT lưu điểm XP (hoặc rebuild chỉ chạy <code>ZADD</code> mà quên Hash <code>:pts</code>).</strong> Redis là máy phục vụ trong RAM: cấu hình sai <code>maxmemory-policy</code>, bấm nhầm <code>FLUSHALL</code> hoặc VPS khởi động lại khi file AOF/RDB bị trễ đều có thể làm bay sạch dữ liệu. Hãy lưu mọi lượt cộng điểm hợp lệ vào <code>score_events</code> trên PostgreSQL, và khi rebuild phải dựng lại <strong>CẢ HAI</strong>: ZSET (<code>ZADD</code>) lẫn Hash <code>:pts</code> (<code>HSET</code>) theo đúng cùng công thức phá hoà — nếu quên <code>HSET :pts</code>, lần Lua <code>HINCRBY</code> kế tiếp sẽ cộng từ <code>0</code> và ghi đè xoá điểm đã khôi phục (Demo 3 Phần C)!</p></div>

<h3>4. Đếm lượt xem duy nhất gần đúng bằng HyperLogLog: từ cơ chế 12 KB tới hợp nhất đa cửa sổ (PFMERGE)</h3>

<p>Giả sử nền tảng học trực tuyến muốn hiện hai con số trên mỗi bài học và bảng điều khiển giảng viên: (1) <strong>tổng lượt xem</strong> (bài được mở bao nhiêu lần) và (2) <strong>người xem duy nhất</strong> (<em>unique viewers</em> — bao nhiêu người khác nhau đã mở hôm nay, tuần này, tháng này). Cộng dồn số người xem duy nhất của từng ngày để ra số của 30 ngày là <strong>sai toán học nghiêm trọng</strong> — nếu Khánh mở bài học vào thứ Hai, thứ Ba và thứ Tư, phép cộng thô sẽ đếm Khánh tới <strong>3 lần</strong> thay vì 1!</p>

<p>Vì sao <strong>HyperLogLog</strong> giải quyết cùng lúc cả bài toán bùng nổ RAM lẫn khử trùng nhiều ngày?</p>
<ul>
  <li><strong>Cơ chế trực quan:</strong> Mỗi ID người xem được băm thành chuỗi 64 bit phân bố đều. <strong>14 bit đầu</strong> chọn ra 1 trong <code>2^14 = 16.384</code> thanh ghi (ngăn). Trên 50 bit còn lại, HLL đếm vị trí bit <code>1</code> đầu tiên (số bit 0 đứng đầu + 1) và chỉ lưu giá trị <em>lớn nhất</em> từng thấy vào thanh ghi 6-bit đó. Nhờ gộp cả 16.384 thanh ghi bằng <strong>trung bình điều hoà</strong> (chống nhiễu cực tốt trước các giá trị ngoại lệ), một cấu trúc nhỏ xíu chỉ <code>16.384 &times; 6 bit = 12.288 byte</code> (~12 KB) ước lượng được tới hàng tỉ phần tử duy nhất!</li>
  <li><strong>&quot;Sai số chuẩn 0,81%&quot; thật sự có nghĩa gì?</strong> Sai số chuẩn (<em>standard error</em>, <code>&sigma; &approx; 1,04 / sqrt(16.384) = 0,008125</code>) là <em>độ lệch chuẩn</em>, KHÔNG phải trần sai số tuyệt đối. Khoảng <strong>68%</strong> ước lượng rơi trong <code>&plusmn;0,81%</code> so với số chính xác, khoảng <strong>95%</strong> rơi trong <code>&plusmn;1,62%</code> (2 độ lệch chuẩn) và ~99,7% trong <code>&plusmn;2,43%</code>. Bạn sẽ thấy tận mắt điều này ở bài Thực hành 2 (<code>+1,17%</code> trên 100 nghìn người xem — hoàn toàn bình thường!).</li>
  <li><strong>Thưa &rarr; Đặc (<em>Sparse &rarr; Dense</em>) và con số <code>MEMORY USAGE</code> đo thật:</strong> Theo bài báo năm 2013 của Google, Redis khởi tạo mọi HLL ở dạng <strong>thưa</strong> (chỉ vài trăm byte cho bài học ít người xem) rồi mới tự nâng lên mảng đặc 12.304 byte khi số người tăng cao. Ở Demo 2 dưới đây, chú ý lệnh <code>MEMORY USAGE</code> trên Redis 8.2.2 báo <strong><code>14.384 byte (14,0 KB)</code></strong> cho HLL đặc — phần dôi ~2 KB đến từ tiêu đề đối tượng SDS và bước làm tròn khối cấp phát <code>jemalloc</code>. Khi dự toán RAM, luôn dựa vào <code>MEMORY USAGE</code> đo thật chứ đừng chỉ nhân con số lý thuyết 12 KB!</li>
  <li><strong>Siêu năng lực — <code>PFMERGE</code>:</strong> Vì gộp hai HLL chỉ đơn giản là lấy <code>max(regA[i], regB[i])</code> trên từng ô trong 16.384 thanh ghi, lệnh <code>PFMERGE</code> hợp nhất <code>day1</code>, <code>day2</code>, <code>day3</code> thành <code>3days</code> chỉ tốn đúng ~14 KB RAM mà cho ra phép hợp (union) khử trùng hoàn toàn — không cần lưu bất kỳ ID người dùng nào! <em>Lưu ý Redis Cluster:</em> đặt chung hash tag cho các khoá HLL cần gộp (vd <code>hll:{views}:day1</code>, <code>hll:{views}:day2</code>, <code>hll:{views}:3days</code>) để <code>PFMERGE</code> nằm trong cùng một slot và không lỗi <code>CROSSSLOT</code>.</li>
</ul>

<p>Demo 2 Phần B (<code>chay/sysd-10-3-bang-xep-hang/02-redis-leaderboard-va-hll.mjs</code>) bơm <code>50.000</code> người xem duy nhất trải qua 3 ngày có giao nhau (+20% lượt tải lại trùng trong ngày) vào cả <code>SET</code> chính xác lẫn <code>HyperLogLog</code> trên Redis 8.2.2 thật:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-10-3-bang-xep-hang/02-redis-leaderboard-va-hll.mjs (trich: SET vs HLL + PFMERGE cung hash tag)</span>
await redis.sadd(&apos;set:{views}:&apos; + d.name, ...ids, ...dups);
await redis.pfadd(&apos;hll:{views}:&apos; + d.name, ...ids, ...dups);
<span class="tok-comment">// Hop nhat khong dem trung 3 ngay: SUNIONSTORE chinh xac vs PFMERGE co dinh ~14 KB (cung slot {views})</span>
await redis.sunionstore(&apos;set:{views}:3days&apos;, &apos;set:{views}:day1&apos;, &apos;set:{views}:day2&apos;, &apos;set:{views}:day3&apos;);
await redis.pfmerge(&apos;hll:{views}:3days&apos;, &apos;hll:{views}:day1&apos;, &apos;hll:{views}:day2&apos;, &apos;hll:{views}:day3&apos;);</code></pre>

<p>Output chạy thật trên máy soạn (macOS arm64, Node v26.8.1, Redis 8.2.2):</p>

<div class="out">=== PHAN B: HYPERLOGLOG vs EXACT SET &amp; HOP NHAT DA NGAY (PFMERGE) ===
1) HLL sparse -&gt; dense: 10 nguoi -&gt; 144 B (est=10) | 200 nguoi -&gt; 816 B (est=201) | 1500 nguoi -&gt; 3120 B (est=1494) | 10000 nguoi -&gt; 14384 B (est=10067)
2) So sanh tung ngay &amp; hop nhat 3 ngay (co nguoi xem lap qua nhieu ngay):
   Cua so     | Exact SET |  HLL uoc luong |  Sai so |    RAM SET |   RAM HLL | Ti le RAM
   -------------------------------------------------------------------------------------
   day1       |     25000 |          25085 |  +0.34% |  1232.7 KB |   14.0 KB |    87.8x
   day2       |     25000 |          24972 |  -0.11% |  1232.7 KB |   14.0 KB |    87.8x
   day3       |     22500 |          22393 |  -0.48% |  1263.0 KB |   14.0 KB |    89.9x
   3days-merge |     50000 |          50352 |  +0.70% |  2465.2 KB |   14.0 KB |   175.5x
   =&gt; Cong tho 3 ngay = 72,500 (bi doi +45.0% do trung nguoi!), con PFMERGE khong dem trung chi ton 14.0 KB (12 KB payload + overhead).</div>

<table>
  <thead>
    <tr><th>Câu hỏi cần trả lời</th><th>Cấu trúc dữ liệu đúng</th><th>Độ chính xác &amp; RAM</th><th>Giới hạn cứng / CẤM dùng khi…</th></tr>
  </thead>
  <tbody>
    <tr><td>Tổng lượt xem / lượt thích / lượt bấm theo bài</td><td>Đệm <code>HINCRBY</code> Redis &rarr; gom lô vào SQL <code>lesson_counters</code></td><td>Chính xác (trong giới hạn RPO cửa sổ xả), RAM rất nhỏ</td><td>Không bao giờ dùng bộ đệm ghi trễ cho số dư ví tiền (xem <a href="/courses/system-design/learn?lessonSlug=sysd-8-1-so-cai">Bài 8.1</a>).</td></tr>
    <tr><td>Người xem duy nhất / DAU / WAU / MAU nhiều ngày</td><td><strong>Redis HyperLogLog</strong> (<code>PFADD</code> + <code>PFMERGE</code>)</td><td>Sai số chuẩn ~0,81%; <code>144 B</code> thưa &rarr; trần <strong><code>14,0 KB</code></strong> đặc</td><td>Không liệt kê được thành viên, không hỏi được &quot;user X đã xem chưa?&quot;, không xoá phần tử được (không có <code>PFREM</code>!), cấm dùng cho tính tiền/hạn mức.</td></tr>
    <tr><td>&quot;User X đã thả tim bài này chưa?&quot; (kiểm thành viên chính xác + tập nhỏ)</td><td>PostgreSQL <code>UNIQUE(post_id, user_id)</code> + <code>Redis SET</code> có giới hạn</td><td>Chính xác 100%; tăng <code>O(N)</code> (~51 B/người trong Redis)</td><td>Không giữ <code>SET</code> không giới hạn hàng triệu phần tử trong RAM Redis.</td></tr>
    <tr><td>Phân tích cắt lát tuỳ ý (&quot;người xem duy nhất từ một cơ sở dùng điện thoại trong Q4&quot;)</td><td>Kho phân tích (<strong>ClickHouse</strong> <code>uniqCombined</code> / cột HLL)</td><td>Nén theo cột trên đĩa; <code>GROUP BY</code> đa chiều cực nhanh</td><td>Quá cồng kềnh ở Giai đoạn 1 — xem <a href="/courses/data-engineering">Data Engineering</a> khi phân tích sản phẩm vượt quá các khoá Redis cố định.</td></tr>
  </tbody>
</table>

<h3>5. Bộ đếm gom lô trước khi ghi CSDL: Double-Buffer Swap, luỹ đẳng và đánh đổi độ bền</h3>

<p>Giờ ta xử lý nút thắt thứ ba trong đề cương: <strong>làm sao lưu bền vững các bộ đếm tần suất cao (lượt xem bài, lượt hiển thị, lượt check-in thiết bị) xuống PostgreSQL mà không dội hàng nghìn giao dịch <code>UPDATE</code>/giây lên một dòng nóng — đồng thời KHÔNG làm mất lượt xem lúc đang xả và KHÔNG cộng trùng khi worker sập?</strong></p>

<p>Đây là ba lỗi kinh điển mà hầu hết các đoạn code gom lô (<em>write-behind</em>) viết lần đầu đều dính:</p>
<ul>
  <li><strong>Lỗi xả #1 (<code>HGETALL</code> rồi <code>DEL</code>):</strong> Worker đọc <code>views:{buf}:active</code> lúc <code>t = 0 ms</code>, ghi xuống PostgreSQL lúc <code>t = 12 ms</code>, rồi gọi <code>DEL views:{buf}:active</code> lúc <code>t = 15 ms</code>. Toàn bộ lượt xem đến trong khoảng <code>0 ms &rarr; 15 ms</code> bị <strong>xoá sạch vĩnh viễn trong im lặng</strong>!</li>
  <li><strong>Lỗi xả #2 (Đổi tên nhưng CSDL không có khoá luỹ đẳng):</strong> Worker đổi tên nguyên tử <code>views:{buf}:active &rarr; views:{buf}:flushing:batch-005</code>, <code>COMMIT</code> lô đó xong vào PostgreSQL, nhưng <strong>sập tiến trình đúng 1 mili-giây trước khi kịp gọi <code>DEL views:{buf}:flushing:batch-005</code></strong>. Khi worker bật lại, nó quét thấy khoá <code>views:{buf}:flushing:*</code> còn sót và xả lại <code>batch-005</code> — <strong>cộng dồn toàn bộ 300 lượt xem thêm một lần nữa!</strong></li>
  <li><strong>Lỗi xả #3 (<code>RENAME</code> thiếu hash tag trong Redis Cluster):</strong> Đặt tên khoá <code>views:buf:active</code> và <code>views:buf:flushing:batch-005</code> chạy êm trên 1 node Redis, nhưng đưa lên Redis Cluster sẽ văng lỗi <code>CROSSSLOT</code> vì hai khoá rơi vào hai slot khác nhau! Bọc thẻ chung trong ngoặc nhọn — <strong><code>views:{buf}:active</code></strong> và <strong><code>views:{buf}:flushing:&lt;batchId&gt;</code></strong> (hoặc phân mảnh thành nhiều thùng <code>views:{buf:0}:active</code>..<code>views:{buf:15}:active</code>) — giữ cả hai khoá trong đúng cùng một slot để <code>RENAME</code> nguyên tử chạy mượt trên Cluster.</li>
</ul>

<p>Khuôn mẫu production giải quyết triệt để CẢ BA lỗi bằng cách kết hợp <strong>Hoán đổi bộ đệm kép nguyên tử có hash tag (<em>Hash-Tagged Atomic Double-Buffer <code>RENAME</code></em>)</strong> trong Redis với bảng khoá luỹ đẳng <strong><code>flush_batches(batch_id PRIMARY KEY)</code></strong> nằm trong đúng cùng một giao dịch CSDL:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1 · Ghi đệm</span><span class="lz-t">App HINCRBY active</span><span class="lz-d">App server cộng dồn <code>HINCRBY views:{buf}:active &lt;lessonId&gt; 1</code> (dưới 1 ms, không khoá CSDL). Ở quy mô cực lớn, gom cục bộ 1s trong RAM Node trước hoặc chia mảnh <code>{buf:0}..{buf:15}</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2 · Tráo nguyên tử</span><span class="lz-t">Lua RENAME sang batchId</span><span class="lz-d">Mỗi 5 giây, worker chạy Lua nguyên tử: nếu <code>views:{buf}:active</code> tồn tại thì <code>RENAME</code> sang <code>views:{buf}:flushing:&lt;batchId&gt;</code> (cùng slot <code>{buf}</code>). Lượt xem mới mở ngay Hash <code>active</code> mới — mất 0 lượt!</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3 · 1 giao dịch DB</span><span class="lz-t">Luỹ đẳng + bulk upsert</span><span class="lz-d">Trong một giao dịch ACID duy nhất: chèn <code>batch_id</code> vào <code>flush_batches</code> (<code>ON CONFLICT DO NOTHING</code>). Chỉ khi chèn thành công (<code>changes === 1</code>) mới cộng lô delta vào <code>lesson_counters</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4 · Dọn Redis</span><span class="lz-t">DEL khoá flushing</span><span class="lz-d">Chỉ <em>sau khi</em> PostgreSQL trả <code>COMMIT</code> thành công mới gọi <code>DEL views:{buf}:flushing:&lt;batchId&gt;</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5 · Quét sót</span><span class="lz-t">Retry an toàn khi khởi động</span><span class="lz-d">Lúc khởi động (và mỗi 30 giây), worker quét các khoá <code>views:{buf}:flushing:*</code> bị bỏ lại và chạy lại Bước 3–4. Lô nào đã ghi rồi sẽ tự bỏ qua êm ái nhờ <code>batch_id</code>!</span></div>
</div>

<h4>Câu SQL gom lô luỹ đẳng minh hoạ trên PostgreSQL</h4>
<p><em>(Cú pháp <code>unnest</code> PostgreSQL dưới đây để minh hoạ — môi trường soạn không chạy dịch vụ PostgreSQL bên ngoài; toàn bộ cơ chế hoán đổi bộ đệm kép, giao dịch gom lô duy nhất và bằng chứng khôi phục khi worker sập chạy thật trên <code>node:sqlite</code> ghi đĩa <code>WAL + FULL</code> + Redis 8.2.2 thật ở Demo 3 ngay dưới.)</em></p>

<pre><code class="language-sql"><span class="tok-comment">-- SQL PostgreSQL minh hoa: xa lo bo dem luy dang trong 1 giao dich duy nhat</span>
BEGIN;
WITH inserted_batch AS (
  INSERT INTO flush_batches (batch_id, applied_rows, applied_views)
  VALUES ($1, $2, $3)
  ON CONFLICT (batch_id) DO NOTHING
  RETURNING batch_id
)
INSERT INTO lesson_counters (lesson_id, views, updated_at)
SELECT t.lesson_id, t.delta, now()
FROM unnest($4::text[], $5::bigint[]) AS t(lesson_id, delta)
WHERE EXISTS (SELECT 1 FROM inserted_batch)
ON CONFLICT (lesson_id)
DO UPDATE SET
  views = lesson_counters.views + EXCLUDED.views,
  updated_at = now();
COMMIT;</code></pre>

<h4>Bằng chứng chạy thật — Demo 3 Phần A &amp; B trên Redis 8.2.2 + SQLite ghi đĩa (WAL + FULL)</h4>
<p>Demo 3 (<code>chay/sysd-10-3-bang-xep-hang/03-bo-dem-gom-lo-va-chong-gian-lan.mjs</code>) bắn <code>1.500</code> lượt xem lệch (35% đổ vào đúng bài nóng <code>sysd-10-3-bang-xep-hang</code>) xuống một tệp SQLite ghi đĩa thật (<code>PRAGMA journal_mode = WAL; PRAGMA synchronous = FULL;</code> — tương đương độ bền ghi đĩa WAL của PostgreSQL) theo hai chế độ, sau đó cố tình cho worker sập ngay sau khi DB <code>COMMIT</code> nhưng trước lúc <code>DEL</code> khoá Redis để kiểm chứng cơ chế thử lại luỹ đẳng:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-10-3-bang-xep-hang/03-bo-dem-gom-lo-va-chong-gian-lan.mjs (trich: swap nguyen tu + flush luy dang)</span>
const SWAP_ACTIVE_BUFFER_LUA = [
  &quot;if redis.call(&apos;EXISTS&apos;, KEYS[1]) == 0 then return 0 end&quot;,
  &quot;redis.call(&apos;RENAME&apos;, KEYS[1], KEYS[2])&quot;,
  &quot;return 1&quot;
].join(&quot;&#92;n&quot;);

<span class="tok-comment">// Trong giao dich BEGIN IMMEDIATE ... COMMIT:</span>
const res = insertBatchLog.run(batchId, pairs.length, batchViews, new Date().toISOString());
if (res.changes === 1) {
  for (const [lessonId, deltaStr] of pairs) upsertBatched.run(lessonId, Number(deltaStr));
}</code></pre>

<p>Output chạy thật trên máy soạn (macOS arm64, Node v26.8.1, Redis 8.2.2, SQLite ghi đĩa WAL+FULL — một lần chạy):</p>

<div class="out">=== PHAN A: UPDATE TRUC TIEP vs GOM LO TRONG REDIS (DOUBLE-BUFFER RENAME) ===
1) Truc tiep (1 view = 1 TX DB):  1500 TX | tong=1500 | bai hot=525 | thoi gian=107.59 ms
2) Gom lo Redis (5 dot flush): 5 TX (100 row upsert) | tong=1500 | bai hot=525 | thoi gian=12.44 ms
   =&gt; Giam so giao dich DB: 300x | Nhanh hon: 8.6x (co ghi dia WAL+FULL) | Khop tong: true

=== PHAN B: WORKER SAP SAU DB COMMIT &amp; RETRY AN TOAN NHO batch_id ===
1) Sau su co: khoa views:{buf}:flushing:batch-20261207-005 van con trong Redis? CO (300 luot chua DEL)
2) Chay that retry KHONG co batch_id (bang rieng) -&gt; tong DB bi doi thanh 1800 (sai +300 luot!)
3) Retry CO flush_batches(batch-20261207-005): status=duplicate_skipped | tong DB=1500 (khop 1500) | khoa Redis con lai=0</div>

<div class="callout ok"><p><strong>Đánh đổi độ bền minh bạch (tách rõ hai chế độ lưu đĩa của Redis!):</strong> Gom lô ghi trễ giảm số giao dịch CSDL tới <strong><code>300&times;</code></strong> (<code>1.500 &rarr; 5 TX</code>) và tăng tốc <strong><code>8,6&times;</code></strong> (<code>107,59 ms &rarr; 12,44 ms</code>) ngay cả trong một script đơn luồng — còn trên máy chủ PostgreSQL thật có hàng trăm kết nối tranh nhau 1 khoá dòng, mức cải thiện độ ổn định còn lớn gấp nhiều lần. <strong>Nếu Redis mất điện đột ngột, bạn thật sự mất bao nhiêu lượt xem?</strong> Phải tách rạch ròi hai ca:</p>
<ul>
  <li><strong>Ca 1 — Không bật persistence (tắt cả AOF lẫn RDB):</strong> Mất <em>toàn bộ</em> phần delta chưa kịp xả đang nằm trong RAM. Mức mất khoảng <strong>~5 giây</strong> <em>chỉ đúng khi worker xả đang khoẻ</em> (xả đều mỗi 5 giây) — nếu worker đã bị treo 10 phút trước lúc Redis sập, bạn mất trắng cả <strong>10 phút</strong> lượt xem chưa xả!</li>
  <li><strong>Ca 2 — Có bật AOF <code>appendfsync everysec</code>:</strong> Mọi lệnh <code>HINCRBY</code> vào <code>views:{buf}:active</code> đã được ghi vào nhật ký AOF và đẩy xuống đĩa mỗi giây, nên khi Redis sập nguồn thường chỉ mất khoảng <strong>~1 giây</strong> ghi cuối cùng (đĩa chậm có thể lên khoảng <strong>~2 giây</strong>) — ngay cả khi chu kỳ xả 5 giây xuống PostgreSQL chưa kịp chạy!</li>
</ul>
<p>Cả hai mức mất có giới hạn này đều hoàn toàn ổn với lượt xem bài học hay lượt hiển thị — nhưng <strong>tuyệt đối cấm</strong> với tiền, hoá đơn hay giữ ghế đặt vé (phải commit đồng bộ xuống PostgreSQL như Chương 8–9).</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — bỏ sót hai ca lỗi tinh vi của bộ đếm gom lô:</strong> (1) <strong>Gọi <code>HGETALL</code> rồi <code>DEL</code></strong> sẽ đánh rơi toàn bộ lượt xem đến trong lúc CSDL đang commit — luôn hoán đổi nguyên tử bằng <code>RENAME</code> có hash tag. (2) <strong>Chạy lại (retry) một khoá flushing còn sót mà không kiểm <code>flush_batches(batch_id)</code></strong> sẽ âm thầm cộng đôi toàn bộ lô đó (Demo 3 Phần B chạy thật một lần retry không kiểm <code>batch_id</code> vào bảng SQLite riêng <code>lesson_counters_naive_retry</code> và chứng minh tổng vọt từ <code>1.500 &rarr; 1.800</code>!). Và thêm một chốt nữa: đừng bao giờ để hai worker xả cùng gọi <code>RENAME</code> lên cùng một <code>batchId</code> — hãy sinh <code>batchId</code> duy nhất (UUIDv7 hoặc mốc thời gian + hậu tố ngẫu nhiên) cho mỗi lần tráo và bọc vòng lặp xả bằng một khoá thuê ngắn (lease).</p></div>

<h3>6. Góc kẻ xấu &amp; sự cố thật: bom lượt xem F5, cày điểm ảo, sập Redis và bài học YouTube 301+</h3>

<p>Bất kỳ con số công khai nào — lượt xem bài học, nhãn &quot;Phổ biến nhất&quot; hay vị trí #1 trên bảng xếp hạng sinh viên — đều lập tức trở thành mục tiêu bị trục lợi. Hãy nhớ <strong>cơ chế đóng băng lượt xem &quot;301+&quot; nổi tiếng của YouTube</strong> (được YouTube chính thức cho nghỉ hưu ngày 05/08/2015 sau khi xây xong bộ lọc xác thực thời gian thực): YouTube không đóng băng video hot ở số 301 vì máy chủ của họ không biết cộng <code>+1</code>. Họ đóng băng vì bot, mã nhúng tự phát và script F5 tìm cách thổi phồng lượt xem để leo top đề xuất, nên mọi lượt vượt mốc 300 phải đi qua vòng kiểm tra gian lận trước khi cộng vào số công khai.</p>

<p>Trong hệ thống của bạn (<code>cuongthai.com</code>, EduHive hay nền tảng EdTech/game), ba mũi tấn công và sự cố sau sẽ xảy ra thật:</p>
<ol>
  <li><strong>Bom lượt xem bằng phím F5 / script lặp:</strong> Kẻ xấu (hoặc một bạn sinh viên muốn đẩy bài đồ án của nhóm lên top) bắn 200 request/giây vào <code>GET /lessons/sysd-10-3</code>. <strong>Lớp chắn 1:</strong> Đặt khoá khử trùng Redis <code>SET view:dedup:&lt;lessonId&gt;:&lt;viewerHash&gt; 1 EX 300 NX</code> (<code>viewerHash</code> kết hợp <code>userId</code> đã đăng nhập hoặc băm có muối từ <code>IP + User-Agent</code>) để cùng một người chỉ tăng tổng lượt xem 1 lần trong mỗi cửa sổ 5 phút — còn HyperLogLog vốn tự bỏ qua ID lặp. <strong>Giới hạn cần nói thật:</strong> Một mạng botnet xoay hàng nghìn IP dân cư và cookie sẽ vượt qua lớp khử trùng IP/TTL đơn giản; ở quy mô lớn cần kết hợp chấm điểm bot ở biên (Cloudflare), kiểm thời gian ở lại trang (dwell time) và hậu kiểm bất thường bất đồng bộ (xem <a href="/courses/ddos-protection">DDoS Protection &amp; Traffic Defense</a>).</li>
  <li><strong>Giả mạo điểm từ phía trình duyệt &amp; tấn công phát lại (<em>replay attack</em>):</strong> Backend sơ khai mở API <code>POST /api/v1/leaderboard/add { &quot;points&quot;: 500 }</code> và tin vào body JSON. Chỉ cần mở DevTools gọi lại <code>fetch</code> 100 lần, ai cũng nhảy lên #1 với 50.000 XP trong hai giây. <strong>Cách phòng:</strong> <em>Tuyệt đối không</em> nhận số điểm từ client. Chỉ cộng điểm ở luồng xử lý phía server (sau khi chấm quiz đạt hoặc bộ test lab chạy xanh), đặt ràng buộc <code>UNIQUE (user_id, lesson_id, reason)</code> trong bảng <code>score_events</code> (hoặc <code>UNIQUE (season_key, user_id, lesson_id, reason)</code> nếu mỗi mùa được thưởng lại — khớp DDL ở Mục 3 để kể cả khi server sinh <code>event_id</code> UUID mới vẫn không cộng trùng!), kèm trần tốc độ cộng điểm theo người dùng.</li>
  <li><strong>Redis mất trắng dữ liệu / bị đẩy khoá OOM:</strong> Nếu Redis khởi động lại trắng tinh (hoặc đẩy mất khoá khi hết RAM), cả ZSET lẫn Hash <code>:pts</code> đi kèm đều biến mất. <strong>Cách phòng:</strong> Dựng lại <strong>CẢ HAI</strong> cho đúng mùa cần khôi phục từ bảng <code>score_events</code> bằng truy vấn <code>SELECT user_id, SUM(points) AS total_pts, EXTRACT(EPOCH FROM MAX(created_at))::bigint AS last_ts FROM score_events WHERE season_key = $1 GROUP BY user_id</code> (với bảng riêng từng trường thêm <code>AND tenant_id = $2</code> — tuyệt đối không bỏ <code>WHERE season_key = $1</code> kẻo bảng tuần bị cộng dồn điểm của mọi mùa, còn bảng trường lẫn cả sinh viên trường khác!), lấy <code>EXTRACT(EPOCH FROM MAX(created_at))::bigint</code> làm <code>lastTs</code> vì cột <code>created_at</code> có kiểu <code>TIMESTAMPTZ</code>, rồi pipeline gọi đồng thời <code>ZADD {lb} comp user</code> <strong>VÀ</strong> <code>HSET {lb}:pts user total</code> với <strong>đúng cùng công thức phá hoà có kẹp</strong> <code>max(0, min(SCALE - 1, seasonEnd - lastTs))</code> dùng <code>seasonEnd</code> của đúng mùa đó như đường ghi Lua! <em>Đừng bao giờ chỉ <code>ZADD</code> mà bỏ quên <code>:pts</code>:</em> vì script Lua chạy <code>HINCRBY</code> trên <code>:pts</code>, nếu quên <code>HSET</code> thì lần cộng điểm kế tiếp bắt đầu từ <code>0</code> và ghi đè lên ZSET — người đang có 850 điểm được <code>+10 XP</code> sẽ tụt còn <code>10</code>! Đồng thời tách riêng instance Redis (hoặc dùng <code>noeviction</code> cho Redis chứa bộ đệm/BXH, để <code>volatile-lru</code> riêng cho cache đọc).</li>
</ol>

<p>Demo 3 Phần C (<code>chay/sysd-10-3-bang-xep-hang/03-bo-dem-gom-lo-va-chong-gian-lan.mjs</code>) chứng minh trọn vẹn khôi phục cả ZSET lẫn Hash <code>:pts</code> sau lệnh <code>REDIS FLUSHALL</code> (kèm 1 lượt cộng <code>+10 XP</code> thật qua Lua ngay sau rebuild!) và chặn đợt bot F5 200 lượt/giây:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-10-3-bang-xep-hang/03-bo-dem-gom-lo-va-chong-gian-lan.mjs (trich: rebuild theo mua ZSET + Hash :pts + chong bot)</span>
const rows = db
  .prepare(&apos;SELECT user_id, SUM(points) AS total_pts, MAX(created_at) AS last_ts FROM score_events WHERE season_key = ? GROUP BY user_id&apos;)
  .all(SEASON_KEY); <span class="tok-comment">// tren PostgreSQL TIMESTAMPTZ: EXTRACT(EPOCH FROM MAX(created_at))::bigint; bang truong them AND tenant_id = $2</span>
function computeComposite(totalPts, tsSec) {
  const timeBonus = Math.max(0, Math.min(TIME_SCALE - 1, SEASON_END_SEC - tsSec));
  return totalPts * TIME_SCALE + timeBonus;
}
for (const r of rows) {
  rebuildPipe.zadd(rebuiltLbKey, computeComposite(r.total_pts, r.last_ts), r.user_id);
  rebuildPipe.hset(rebuiltPtsKey, r.user_id, r.total_pts); <span class="tok-comment">// bat buoc: quen HSET la lan Lua ke tiep ghi de 850+10 thanh 10!</span>
}
await rebuildPipe.exec();
<span class="tok-comment">// Kiem chung luot cong +10 XP qua Lua ngay sau rebuild + chan bot bang SET NX EX</span>
await redis.eval(ADD_SCORE_TIEBREAK_LUA, 2, rebuiltLbKey, rebuiltPtsKey, &apos;sv_khanh&apos;, 10, SEASON_END_SEC - 400_000, SEASON_END_SEC, TIME_SCALE);
const isFresh = await redis.set(&apos;view:dedup:&apos; + targetLesson + &apos;:&apos; + attackerId, &apos;1&apos;, &apos;EX&apos;, DEDUP_TTL_SEC, &apos;NX&apos;);</code></pre>

<p>Output chạy thật trên máy soạn (macOS arm64, Node v26.8.1, Redis 8.2.2):</p>

<div class="out">=== PHAN C: KHOI PHUC BXH (ZSET + HASH :pts) KHI REDIS SAP &amp; CHONG BOT F5 ===
1) Redis FLUSHALL (ZCARD=0) -&gt; Rebuild ZSET+Hash mua 2026-W49 tu score_events (3 nguoi, loc bo mua cu): #1 sv_khanh=850 | #2 sv_an=750 | #3 sv_minh=750
2) Cong tiep +10 XP cho sv_khanh qua Lua sau rebuild: Hash=860 | ZSET=860 | hang=#1 (khong bi reset ve 10!)
3) Bot F5 200 lan/giay (cua so dedup 300s): Khong chan=200 | Co SET NX EX=1 (chan 199 luot ao) | HLL=1 (pfadd_changed=1)</div>

<p>Hãy để ý hai kiểm chứng độ đúng sống còn ở dòng 1–2 Phần C: (1) Cả đường ghi Lua lẫn đường rebuild đều dùng đúng một công thức có kẹp <code>max(0, min(TIME_SCALE - 1, SEASON_END_SEC - lastTs))</code> trên Unix timestamp thật (chứ không dùng kiểu <code>999_999 - last_ts</code> vốn sẽ ra số âm với timestamp thật và làm hỏng cả điểm lẫn phá hoà!), nên hai sinh viên cùng <code>750</code> điểm vẫn giữ đúng thứ hạng trước khi sập (<code>sv_an</code> đứng trên <code>sv_minh</code>). (2) Vì pipeline rebuild đã dựng lại <strong>cả</strong> ZSET lẫn Hash <code>:pts</code>, khi cộng tiếp <code>+10 XP</code> cho <code>sv_khanh</code> qua Lua ngay sau khôi phục, điểm của <code>sv_khanh</code> tăng chuẩn lên <strong><code>860</code></strong> ở cả Hash lẫn ZSET (không bị reset về <code>10</code>!).</p>

<h3>7. Nếu… thì sao? 4 kịch bản sự cố và cách suy giảm có chủ đích</h3>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Nếu Redis sập hoàn toàn ngay giữa tuần thi?</div><div class="lz-nsub"><strong>Tuyệt đối không để bộ đếm hay bảng xếp hạng làm sập trang bài học!</strong> Bọc lời gọi Redis trong timeout ngắn (50–100 ms) + cầu dao (circuit breaker). Khi Redis chết: trang bài học vẫn mở bình thường với số lượt xem lần xả cuối từ PostgreSQL (hoặc ẩn tạm huy hiệu); điểm XP hợp lệ vẫn ghi vào <code>score_events</code> + outbox trên PostgreSQL. Khi Redis sống lại, job rebuild nạp <strong>cả ZSET lẫn Hash <code>:pts</code></strong> vào cặp khoá tạm theo mốc watermark, chạy bù/mở lại worker outbox cho các sự kiện phát sinh sau mốc (để các lượt ghi đến trong lúc rebuild không bị mất hay bị bản cũ đè lên!), rồi tráo nguyên tử sang khoá thật.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Nếu worker xả lô bị treo 10 phút trong lúc lượt xem vẫn đổ về?</div><div class="lz-nsub">Lượt xem vẫn cộng dồn an toàn trong <code>views:{buf}:active</code> (mỗi bài học chỉ tốn 1 trường trong Hash — kích thước bị chặn bởi số bài học chứ KHÔNG tăng theo số lượt xem!). Bật cảnh báo ngay khi <code>flush_lag_seconds &gt; 30s</code> hoặc số khoá <code>views:{buf}:flushing:*</code> tồn đọng vượt quá 2. Khi worker hồi phục, một lần tráo duy nhất xả sạch 10 phút delta mà không mất lượt nào. <em>Lưu ý độ bền:</em> nếu tắt persistence trên Redis mà Redis <strong>cũng sập</strong> đúng lúc worker đang treo 10 phút đó, toàn bộ 10 phút lượt xem trong RAM sẽ mất sạch — còn nếu bật AOF <code>everysec</code>, sập Redis vẫn chỉ mất khoảng ~1–2 giây!</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Nếu một bài học viral hứng 100.000 request/giây (Hot Key trên Redis)?</div><div class="lz-nsub">Ngay cả một mảnh Redis đơn cũng chạm trần khoảng ~100k–200k lệnh/giây trên 1 khoá nóng. Thêm một <strong>bộ gom cục bộ 1 giây trong RAM của từng tiến trình Node.js</strong>: cộng <code>localMap.set(id, count + 1)</code> trong RAM rồi mỗi giây bắn một lệnh pipeline <code>HINCRBY views:{buf}:active id delta</code> sang Redis (hoặc phân mảnh bộ đệm ra <code>{buf:0}..{buf:15}</code> trên Redis Cluster, giảm số lệnh trên 1 khoá tới 100&times;+), đồng thời cache phản hồi <code>GET /leaderboard/top</code> 1–2 giây ở app/CDN.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Nếu đồng hồ điểm 00:00 thứ Hai UTC (chuyển tuần bảng xếp hạng)?</div><div class="lz-nsub">Đừng bao giờ xoá trắng một khoá <code>lb:weekly</code> dùng chung bằng <code>DEL</code>! Đặt tên khoá theo tuần ISO kèm hash tag (<code>{lb:weekly:2026-W49}</code> &rarr; <code>{lb:weekly:2026-W50}</code>). Đúng 00:00 thứ Hai, điểm mới tự chảy sang <code>W50</code>, một job nền chụp cứng <code>W49</code> vào bảng <code>leaderboard_snapshots</code> trên PostgreSQL làm lịch sử vĩnh viễn, còn giao diện mở thêm tab &quot;Top tuần trước&quot; để người dùng không nhìn thấy một bảng trống trơn lúc 00:01.</div></div></div>
</div>

<h3>8. Ở công ty làm thế nào? Tiến hoá 3 giai đoạn, cảnh báo và thử tải</h3>

<p>Ở công ty thật, không ai dựng cụm Redis phân mảnh và Kafka ngay từ ngày đầu. Kỹ sư sẽ viết một bản <strong>tài liệu thiết kế (Design Doc)</strong> ngắn (xem Chương 12) chốt rõ <strong>RPO</strong> (vd: &quot;lượt xem chấp nhận mất ~1–2 giây khi Redis sập với AOF <code>everysec</code> — hoặc mất phần chưa xả trong chu kỳ 5 giây khi worker khoẻ nếu chạy không AOF; điểm XP yêu cầu RPO = 0 trong <code>score_events</code> PostgreSQL đồng bộ qua outbox/tổng đơn điệu&quot;), chọn đúng giai đoạn khớp với QPS đo được và đặt ngưỡng định lượng để nâng tầng:</p>

<table>
  <thead>
    <tr><th>Giai đoạn &amp; Ngưỡng chuyển</th><th>Máy xếp hạng</th><th>Bộ đếm duy nhất &amp; tổng</th><th>Vận hành, cảnh báo &amp; Rollback</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Giai đoạn 1 — 1 VPS / Khởi đầu</strong><br>(<code>&lt; 50k DAU</code>, vd <code>cuongthai.com</code>, EduHive thí điểm)</td><td>1 Redis ZSET + Hash <code>:pts</code> cho mỗi cửa sổ + sổ cái PostgreSQL <code>score_events</code></td><td>Redis HyperLogLog (<code>PFADD</code>/<code>PFMERGE</code>) + xả bộ đệm kép 5 giây vào PostgreSQL</td><td>Giám sát <code>redis_used_memory</code>, <code>flush_lag_seconds</code> và dung lượng đĩa. Có sẵn CLI dựng lại cả ZSET + Hash <code>:pts</code> từ PG đã chạy thử.</td></tr>
    <tr><td><strong>Giai đoạn 2 — Tăng trưởng</strong><br>(<code>50k–2M DAU</code> hoặc đỉnh <code>&gt; 500 lượt xem/s</code>)</td><td>Redis Primary + bản sao đọc riêng; cache app 1–2s cho Top-50; Lua phá hoà 53-bit + đồng bộ outbox/đơn điệu</td><td>Gom cục bộ 1s trong Node.js &rarr; đệm Redis (<code>views:{buf}:active</code>) &rarr; xả luỹ đẳng 5s; lưu ảnh chụp HLL ngày xuống PG/R2</td><td>Tách Redis cache (<code>volatile-lru</code>) khỏi Redis bộ đếm/BXH (<code>noeviction</code> + AOF <code>everysec</code> &rArr; mất ~1–2s khi sập). Chạy thử tải lệch k6 (80/20 bài nóng) trước sự kiện lớn.</td></tr>
    <tr><td><strong>Giai đoạn 3 — Quy mô viral cực lớn</strong><br>(<code>&gt; 2M–5M DAU</code> hoặc đa vùng)</td><td>ZSET phân mảnh theo băm (có hash tag <code>{...}</code> cho Cluster) hoặc Top-1000 chính xác + biểu đồ bách phân vị</td><td>Gom biên/app &rarr; Kafka &rarr; Flink / ClickHouse (<code>uniqCombined</code> + <code>SummingMergeTree</code>) + lọc gian lận thời gian thực</td><td>Đọc gần đúng đa vùng; hậu kiểm chống bot điều chỉnh các đỉnh bất thường; bật feature flag lùi về ảnh chụp cache khi có sự cố.</td></tr>
  </tbody>
</table>

<p>Trước khi mở sự kiện lớn (như giải hackathon của trường hay chiến dịch lan truyền), hãy chạy bài <strong>thử tải lệch (skewed load test)</strong> ở khoá <a href="/courses/performance-load-testing">Performance &amp; Load Testing</a> với 15–30% lưu lượng đánh vào đúng 1 mã bài học — một bài test tải phân bố đều ngẫu nhiên sẽ che giấu hoàn toàn lỗi tắc khoá dòng nóng! Theo dõi 4 chỉ số cốt lõi trên bảng điều khiển: <code>counter_flush_lag_seconds</code>, <code>counter_leftover_flushing_keys</code>, <code>leaderboard_lua_p99_ms</code> và <code>redis_memory_fragmentation_ratio</code>.</p>

<h3>9. Phỏng vấn viên sẽ hỏi</h3>

<ol>
  <li><strong>[Intern / Fresher] Vì sao nên dùng Redis Sorted Set thay cho PostgreSQL <code>ORDER BY score DESC</code> làm bảng xếp hạng thời gian thực, và chuyện gì xảy ra nếu Redis khởi động lại?</strong>
    <ul>
      <li><em>Trả lời mẫu:</em> PostgreSQL phải quét/đếm dòng để tìm thứ hạng của một người bất kỳ (<code>O(N)</code>), và việc cộng điểm liên tục gây tranh chấp khoá dòng cùng phình dead tuple MVCC. Redis Sorted Set giữ người chơi đã sắp sẵn trong RAM với độ phức tạp <code>O(log N)</code> cho cả cập nhật (<code>ZADD</code>), tra hạng (<code>ZREVRANK</code>) và cắt Top-K / Around-Me (<code>ZREVRANGE max(0, r-2) r+2</code>). Vì Redis nằm trong RAM, ta vẫn lưu mọi lượt cộng điểm hợp lệ vào bảng sổ cái bền vững <code>score_events</code> trên PostgreSQL để nếu Redis sập hoặc mất trắng thì chạy script lọc đúng mùa bằng <code>WHERE season_key = $1</code> (bảng trường thêm <code>AND tenant_id = $2</code>), lấy <code>SUM(points)</code> cùng <code>EXTRACT(EPOCH FROM MAX(created_at))::bigint</code> làm <code>lastTs</code> (vì cột <code>created_at</code> là <code>TIMESTAMPTZ</code>), rồi dựng lại <strong>cả</strong> ZSET (<code>ZADD</code> với <code>seasonEnd</code> của đúng mùa đó) lẫn Hash <code>:pts</code> (<code>HSET</code>).</li>
      <li><em>Câu đào sâu &quot;Vì sao?&quot;:</em> &quot;Có nên nhét luôn tên và link avatar dạng JSON vào member của ZSET để đỡ gọi thêm 1 truy vấn không?&quot; &rarr; Không: khi người dùng đổi tên/avatar sẽ sinh member trùng hoặc phải xoá-chèn tốn công, và JSON ~500 B làm phình RAM gấp 5&times; so với lưu <code>userId</code> gọn (~105 B/người) rồi ghép hồ sơ theo lô bằng <code>HMGET</code>.</li>
      <li><em>Lỗi hay gặp:</em> Coi Redis là CSDL duy nhất quên đường dựng lại, chỉ rebuild ZSET mà quên Hash <code>:pts</code> (làm hỏng lần cộng điểm Lua tiếp theo), hoặc tưởng chỉ mục B-tree trên <code>ORDER BY score DESC LIMIT 10</code> làm nhanh được cả câu hỏi &quot;hạng của tôi là bao nhiêu?&quot;.</li>
    </ul>
  </li>
  <li><strong>[1–2 năm] Hai người bằng nhau ở 1.500 điểm — làm sao đảm bảo người đạt 1.500 <em>trước</em> xếp trên trong Redis ZSET mà không dính lỗi làm tròn số thực?</strong>
    <ul>
      <li><em>Trả lời mẫu:</em> Mặc định Redis phá hoà theo thứ tự từ điển giảm dần (<code>sv_minh</code> thắng <code>sv_an</code>). Ta ghép điểm và thời gian đảo ngược vào số nguyên an toàn của chuẩn IEEE-754 (&lt; <code>2^53</code>): <code>composite = points * TIME_SCALE + clamp(seasonEndSec - nowSec, 0, TIME_SCALE - 1)</code> (chọn <code>TIME_SCALE</code> lớn hơn thời lượng mùa giải, vd <code>10^6</code> cho tuần hoặc <code>10^8</code> cho học kỳ 4 tháng). Người đạt 1.500 sớm hơn có phần dư lớn hơn nên xếp trên. Ta giữ điểm nguyên gốc trong Hash đi kèm cùng hash tag (<code>{lb}:pts</code>, cùng slot Cluster với <code>{lb}</code>) và chạy <code>HINCRBY</code> + tính điểm ghép + <code>ZADD</code> trong một script Lua nguyên tử (hoặc bỏ <code>:pts</code> và giải mã <code>local old = redis.call(&apos;ZSCORE&apos;, KEYS[1], ARGV[1]); local pts = math.floor(tonumber(old or 0) / TIME_SCALE)</code> ngay trong Lua — dùng <code>old or 0</code> vì với thành viên mới <code>ZSCORE</code> trả <code>false</code> — để tiết kiệm ~42% RAM).</li>
      <li><em>Câu đào sâu &quot;Vì sao?&quot;:</em> &quot;Sao không gọi thẳng <code>ZINCRBY</code> lên điểm ghép cho ngắn?&quot; &rarr; Vì <code>ZINCRBY lb (delta * SCALE) member</code> cộng đúng bội số của <code>SCALE</code> nên giữ nguyên phần bonus thời gian <em>cũ</em> thay vì cập nhật theo mốc thời gian mới — khiến người đạt tổng điểm mới <em>muộn hơn</em> vẫn mang oan bonus <em>sớm hơn</em> của mức điểm cũ! (Còn gọi <code>ZINCRBY lb delta member</code> quên nhân <code>SCALE</code> thì cộng nhầm điểm thẳng vào phần chữ số thời gian.)</li>
      <li><em>Lỗi hay gặp:</em> Nhân điểm lớn với timestamp mili-giây 13 chữ số làm tràn ngưỡng chính xác 53-bit của IEEE-754 (<code>9,007 &times; 10^15</code>), hoặc chọn <code>TIME_SCALE</code> nhỏ hơn chiều dài mùa khiến các ngày đầu bị kẹp và mất phá hoà.</li>
    </ul>
  </li>
  <li><strong>[Mid / 2–3 năm] HyperLogLog đếm 10 triệu người xem duy nhất trong ~12–14 KB bằng cách nào, tính số duy nhất 7 ngày từ khoá theo ngày ra sao, và khi nào TUYỆT ĐỐI không được dùng nó?</strong>
    <ul>
      <li><em>Trả lời mẫu:</em> HLL băm mỗi ID thành 64 bit, dùng 14 bit chọn 1 trong 16.384 thanh ghi 6-bit, chỉ lưu độ dài chuỗi bit 0 đứng đầu lớn nhất ở từng ngăn và ước lượng bằng trung bình điều hoà với sai số chuẩn ~0,81% (~68% ước lượng trong &plusmn;0,81%, ~95% trong &plusmn;1,62%). Redis khởi tạo khoá nhỏ ở chế độ thưa (vài trăm byte) và chặn trần khoá đặc ở 12 KB tải trọng (~14 KB đo thật kèm overhead cấp phát). Để lấy người xem duy nhất 7 ngày, không bao giờ cộng thô 7 ngày (đếm trùng người quay lại) — mà gọi <code>PFMERGE</code> gộp 7 khoá HLL ngày (đặt chung hash tag như <code>hll:{views}:day1..7</code> cho Cluster) trong đúng ~14 KB RAM. <em>Tuyệt đối không</em> dùng HLL cho tiền, hạn mức tính phí, số ghế còn trống, kiểm tra thành viên (<code>SISMEMBER</code>) hay nơi cần xoá bớt một phần tử.</li>
      <li><em>Câu đào sâu &quot;Vì sao?&quot;:</em> &quot;Vì sao không xoá được một người khỏi HyperLogLog?&quot; &rarr; Vì mỗi thanh ghi chỉ nhớ giá trị <code>max</code> chuỗi số 0 lớn nhất từng gặp; bỏ đi một người không thể khôi phục được giá trị lớn thứ nhì trước đó là bao nhiêu.</li>
      <li><em>Lỗi hay gặp:</em> Nói nhầm &quot;0,81% là sai số tối đa&quot; (đó là <em>sai số chuẩn</em>, không phải trần cứng) hoặc đề xuất dùng HLL để kiểm tra &quot;người này đã like bài viết chưa?&quot;.</li>
    </ul>
  </li>
  <li><strong>[Senior / 3+ năm] Thiết kế bộ đếm lượt xem chịu 50.000 lượt/giây có bài viral cực nóng: xả xuống PostgreSQL thế nào để không mất lượt lúc đang xả và không cộng trùng khi worker sập?</strong>
    <ul>
      <li><em>Trả lời mẫu:</em> Đặt lớp chắn chống bot/khử trùng ngắn (<code>SET NX EX</code> + rate limit ở biên), gom cục bộ 1 giây trong RAM từng app server nếu khoá nóng sắp bão hoà Redis, rồi đẩy vào Hash hoạt động có hash tag (<code>HINCRBY views:{buf}:active lessonId delta</code>, hoặc chia mảnh <code>{buf:0}..{buf:15}</code>). Mỗi 5 giây, một worker xả (có khoá thuê lease) chạy Lua <code>RENAME views:{buf}:active views:{buf}:flushing:&lt;uniqueBatchId&gt;</code> nguyên tử (cùng slot <code>{buf}</code> để không lỗi <code>CROSSSLOT</code> trên Cluster!) để lưu lượng mới mở ngay Hash <code>active</code> mới mà không rơi lượt nào. Worker mở một giao dịch PostgreSQL duy nhất: chèn <code>batch_id</code> vào <code>flush_batches (PRIMARY KEY)</code> với <code>ON CONFLICT DO NOTHING</code> và chỉ áp bulk upsert delta nếu chèn thành công; chỉ <em>sau khi</em> <code>COMMIT</code> xong mới gọi <code>DEL</code> khoá flushing. Nếu worker sập sau commit/trước delete, vòng quét khôi phục chạy lại khoá <code>flushing:*</code> còn sót an toàn mà không cộng trùng. Tách rõ RPO khi Redis sập: <strong>có AOF <code>everysec</code></strong> chỉ mất khoảng <strong>~1–2 giây</strong> ghi cuối; <strong>không bật persistence</strong> thì mất toàn bộ delta chưa xả trong RAM (~5s chỉ khi worker khoẻ — worker treo 10 phút sẽ mất 10 phút!).</li>
      <li><em>Câu đào sâu &quot;Vì sao?&quot;:</em> &quot;Nếu Redis sập mất bộ đệm đang gom thì có thành sự cố mất dữ liệu mức độ 1 (Sev-1) không?&quot; &rarr; Với lượt xem bài học thì không (mất ~1–2 giây khi bật AOF <code>everysec</code> là đánh đổi đã chốt với sản phẩm), còn với tính tiền quảng cáo hay điểm tín dụng trả phí thì bắt buộc ghi vào nhật ký bền vững (Kafka / sổ cái PostgreSQL) thay vì chỉ đệm trong RAM Redis.</li>
      <li><em>Lỗi hay gặp:</em> Dùng <code>HGETALL</code> rồi <code>DEL</code> (mất lượt xem đến giữa lúc xả), quên hash tag Cluster trên <code>RENAME</code> (<code>CROSSSLOT</code>), hoặc retry mà không có bảng <code>batch_id</code> phía CSDL (cộng đôi khi worker sập).</li>
    </ul>
  </li>
</ol>

<h3>10. Chạy thử từng bước trên máy bạn</h3>
<p>Cả ba demo chạy mượt trên macOS, Linux và Windows với <strong>Node.js 22.13+</strong> (từ bản này <code>node:sqlite</code> chạy thẳng không cần cờ; Node 22.5–22.12 cần thêm <code>--experimental-sqlite</code>). Demo 2 và 3 tự bật rồi tự tắt một <code>redis-server</code> tạm trên cổng <code>18741</code> và <code>18742</code> (đảm bảo đã cài <code>redis-server</code> trên PATH; Demo 1 chạy thuần Node.js không cần Redis):</p>

<pre><code class="language-bash"><span class="tok-comment"># 0. Kiem tra phien ban Node 22.13+ va redis-server tren may ban</span>
node --version
redis-server --version

<span class="tok-comment"># 1. Uoc luong QPS, RAM (ZSET+Hash / SET vs HLL), tranh chap dong nong va chi phi theo suc chua</span>
node chay/sysd-10-3-bang-xep-hang/01-uoc-luong-bxh-va-bo-dem.mjs

<span class="tok-comment"># 2. Chay that Redis 8.2.2: Lua pha hoa 53-bit ZSET + Around-Me + HLL sparse-&gt;dense + PFMERGE</span>
node chay/sysd-10-3-bang-xep-hang/02-redis-leaderboard-va-hll.mjs

<span class="tok-comment"># 3. Chay that Redis + SQLite ghi dia (WAL+FULL): Double-Buffer flush + retry ngay tho vs luy dang + rebuild ZSET+Hash + bot F5</span>
node chay/sysd-10-3-bang-xep-hang/03-bo-dem-gom-lo-va-chong-gian-lan.mjs</code></pre>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li><strong>Mô phỏng sự kiện viral 10 triệu DAU với bài nóng chiếm 30% và cửa sổ xả 10 giây:</strong> Chạy <code>BATCH_WINDOW_SEC=10 HOT_ITEM_SHARE_PCT=30 LARGE_DAU=10000000 node chay/sysd-10-3-bang-xep-hang/01-uoc-luong-bxh-va-bo-dem.mjs</code>. Kiểm tra xem 3 bảng xếp hạng cuốn chiếu (gồm ZSET + Hash <code>:pts</code>) phình lên <strong><code>5,06 GB</code></strong> RAM (mỗi bảng <code>1,69 GB</code>), đỉnh lượt xem đạt <strong><code>9.259,3 lượt/s</code></strong> với <strong><code>2.777,8 UPDATE/s</code></strong> dội vào đúng 1 dòng nóng, gom lô 10 giây cắt tranh chấp dòng nóng đó tới <strong><code>27.778&times;</code></strong>, và cả <code>PA1</code> lẫn <code>PA2</code> đều báo <strong><code>N/A (&gt;tai)</code></strong> trong khi <code>PA3</code> hạ xuống còn <strong><code>$0,15 / 1M sự kiện</code></strong>.</li>
  <li><strong>Nâng tải benchmark Redis thật lên 25.000 người chơi và 100.000 người xem duy nhất:</strong> Chạy <code>N_USERS=25000 UNIQUE_USERS=100000 node chay/sysd-10-3-bang-xep-hang/02-redis-leaderboard-va-hll.mjs</code>. Quan sát ZSET 25.000 người chiếm <strong><code>2.342,7 KB</code></strong> (<code>96,0 B/người</code>) cộng thêm <strong><code>1.751,3 KB</code></strong> (<code>71,7 B/người</code>) cho Hash <code>:pts</code> (tổng <strong><code>4.094,0 KB</code></strong>) vẫn giữ p95 dưới 1 ms, còn <code>SET</code> chính xác gộp 3 ngày tăng gấp đôi lên <strong><code>4.930,4 KB</code></strong> trong khi <code>HyperLogLog</code> gộp vẫn đứng cứng ở <strong><code>14,0 KB</code></strong> (<strong>nhỏ hơn <code>351,0&times;</code> RAM</strong>, sai số đo được <code>+1,17%</code> — nằm gọn trong 2 sai số chuẩn của <code>0,81%</code>!).</li>
  <li><strong>Ép tải bộ xả lô với 3.000 lượt xem trong 3 lô và đợt bot 500 lượt/giây:</strong> Chạy <code>TOTAL_VIEWS=3000 FLUSH_BATCHES=3 BOT_BURST=500 node chay/sysd-10-3-bang-xep-hang/03-bo-dem-gom-lo-va-chong-gian-lan.mjs</code>. Xác nhận số giao dịch CSDL giảm <strong><code>1.000&times;</code></strong> (<code>3.000 &rarr; 3 TX</code>), lượt retry ngây thơ chạy thật làm bảng <code>lesson_counters_naive_retry</code> phình lên <code>4.000</code> còn vòng khôi phục luỹ đẳng giữ <code>lesson_counters_batched</code> đúng <code>3.000</code>, lượt cộng <code>+10 XP</code> qua Lua sau rebuild đưa <code>sv_khanh</code> lên <strong><code>860</code></strong> (không tụt về <code>10</code>), và cổng khử trùng <code>SET NX EX</code> chặn <strong><code>499 / 500</code></strong> lượt bot bấm lại.</li>
  <li><strong>Tự kiểm thiết kế cho LabFlow Chương 13 (tự viết câu trả lời trước, rồi mới xem gợi ý):</strong> Trên <strong>LabFlow</strong> (50 trường đại học), bạn cần: (a) bảng xếp hạng tuần thời gian thực theo từng trường + Top-50 toàn hệ thống + Around-Me cho sinh viên cày XP hoàn thành bài lab, (b) số người xem duy nhất theo ngày và 30 ngày cho 80.000 tài liệu phòng lab, và (c) bộ đếm tổng lượt xem không làm đơ PostgreSQL vào mùa thi giữa kỳ — chạy gọn trên VPS Giai đoạn 1 trước rồi mới mở lên 50 trường. Hãy chốt cách đặt tên khoá Redis an toàn Cluster, công thức phá hoà, kế hoạch lưu bền + chống lệch ghi đôi/rebuild trên PostgreSQL, cơ chế xả lô luỹ đẳng và chỉ rõ chỗ nào <em>cấm</em> dùng HyperLogLog.</li>
</ol>
<p><strong>Gợi ý cho mục 4.</strong> LabFlow là bản thiết kế của bạn nên bài không đưa đáp án. Kẹt ở đâu thì mở từng nấc một.</p>
<details><summary><strong>Gợi ý nấc 1/3 — hướng nghĩ</strong></summary>
<ul>
  <li>Kho nào là sự thật, kho nào chỉ là bản sao cho nhanh? Đêm nay mất bản sao thì dựng lại bằng cách nào?</li>
  <li>Một lần cộng điểm phải đổi hai bảng (từng trường và toàn hệ thống). Trên cluster, một script có chạm được cả hai khoá không?</li>
  <li>Chạy lại sau khi sập không được đếm hai lần. Giá trị duy nhất nào để CSDL từ chối lần thứ hai?</li>
  <li>Số nào được phép lệch 1%, số nào không bao giờ được sai?</li>
</ul>
</details>
<details><summary><strong>Gợi ý nấc 2/3 — bài cần ôn</strong></summary>
<p><a href="/courses/system-design/learn?lessonSlug=sysd-10-3-bang-xep-hang">Demo 2 và 3 của bài này</a> (ZSET, HyperLogLog, xả theo lô); <a href="/courses/system-design/learn?lessonSlug=sysd-8-3-nhat-quan">Bài 8.3</a> (nhất quán giữa các kho); <a href="/courses/system-design/learn?lessonSlug=sysd-9-1-bai-toan">Bài 9.1</a> (những con số phải chính xác); <a href="/courses/system-design/learn?lessonSlug=sysd-10-4-lab">Lab 10.4</a> (ví dụ làm trọn vẹn: SkillArena).</p>
</details>
<details><summary><strong>Gợi ý nấc 3/3 — khung trống để điền</strong></summary>
<table>
  <thead><tr><th>Nhu cầu</th><th>Chính xác hay gần đúng?</th><th>Nguồn sự thật</th><th>Bản sao nhanh và tên khoá</th><th>Khôi phục khi mất Redis</th></tr></thead>
  <tbody>
    <tr><td>(a) bảng xếp hạng tuần</td><td>…</td><td>…</td><td>…</td><td>…</td></tr>
    <tr><td>(b) người xem duy nhất</td><td>…</td><td>…</td><td>…</td><td>…</td></tr>
    <tr><td>(c) tổng lượt xem</td><td>…</td><td>…</td><td>…</td><td>…</td></tr>
    <tr><td>Sức chứa phòng, số thiết bị</td><td>…</td><td>…</td><td>—</td><td>—</td></tr>
  </tbody>
</table>
</details>
<p><strong>Đạt khi:</strong> Cả 3 script thoát với mã <code>0</code> ở cả tham số mặc định và tham số ghi đè, Demo 2 cho thấy <code>sv_an</code> xếp #1 trên <code>sv_minh</code> và HLL <code>14,0 KB</code> so với <code>SET</code> nhiều MB qua <code>PFMERGE</code>, Demo 3 chạy thật chứng minh retry ngây thơ so với <code>duplicate_skipped</code> và chặn bot ở cả hai lần chạy (mặc định: <code>1.500 &rarr; 1.800</code>, chặn <code>199/200</code>; ghi đè: <code>3.000 &rarr; 4.000</code>, chặn <code>499/500</code>) + dựng lại chính xác theo mùa cả ZSET lẫn Hash <code>:pts</code> (cộng tiếp Lua cho <code>sv_khanh = 860</code>), và bảng LabFlow của bạn tách rõ số chính xác với số gần đúng, có bước khôi phục cho từng bản sao nhanh.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Sorted Set / ZSET (Tập có thứ tự)</span><span class="v">Cấu trúc Redis (skip list + bảng băm) lưu thành viên duy nhất xếp theo điểm float 64-bit, cho phép cập nhật và tra hạng trong <code>O(log N)</code>.</span></div>
  <div class="kv"><span class="k">53-bit Composite Score (Điểm ghép phá hoà 53-bit)</span><span class="v">Gói <code>points * timeScale + clamp(seasonEnd - nowSec, 0, timeScale - 1)</code> dưới trần số nguyên chính xác IEEE-754 (<code>2^53 - 1</code>) để người đạt điểm trước luôn xếp trên khi hoà.</span></div>
  <div class="kv"><span class="k">Around-Me Query (Truy vấn xếp hạng quanh tôi)</span><span class="v">Lấy hạng hiện tại của người đang đăng nhập (<code>r = ZREVRANK</code>) cộng vài người đứng sát bằng <code>ZREVRANGE max(0, r-k) r+k</code> (kẹp cận dưới <code>0</code> tránh chỉ số âm đếm từ cuối tập cho #1/#2).</span></div>
  <div class="kv"><span class="k">HyperLogLog / HLL (Bộ đếm xác suất duy nhất)</span><span class="v">Thuật toán ước lượng số phần tử duy nhất (Flajolet 2007; Redis 2.8.9) dùng 16.384 thanh ghi 6-bit (12 KB tải trọng, ~14 KB đo thật) với sai số chuẩn ~0,81%.</span></div>
  <div class="kv"><span class="k">Sparse vs. Dense HLL (Biểu diễn thưa và đặc)</span><span class="v">Cơ chế thích ứng (Heule và cs. 2013): khoá HLL ít phần tử chỉ tốn vài trăm byte và tự động chuyển sang mảng đặc 12 KB khi lượng người tăng lên.</span></div>
  <div class="kv"><span class="k">PFMERGE (Hợp nhất HyperLogLog)</span><span class="v">Gộp nhiều khoá HLL trong bộ nhớ cố định (lấy max từng thanh ghi, đặt chung hash tag trên Cluster) để tính số người xem duy nhất nhiều ngày/tuần mà không đếm trùng.</span></div>
  <div class="kv"><span class="k">Atomic Double-Buffer Swap (Hoán đổi bộ đệm kép nguyên tử)</span><span class="v">Đổi tên <code>views:{buf}:active &rarr; views:{buf}:flushing:&lt;batchId&gt;</code> (cùng hash tag <code>{buf}</code> trên Cluster) trong 1 lệnh Lua để người ghi mở ngay bộ đệm mới, không rơi lượt nào lúc đang xả CSDL.</span></div>
  <div class="kv"><span class="k">Idempotent Flush Batch (Lô xả luỹ đẳng)</span><span class="v">Ghi <code>batch_id PRIMARY KEY</code> vào PostgreSQL trong cùng giao dịch cộng bộ đếm để vòng thử lại sau khi worker sập không bao giờ cộng trùng.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Xếp hạng nóng đặt ở Redis Sorted Set, chân lý đặt ở PostgreSQL và dự toán đủ RAM:</strong> Demo 2 đo 10.000 người chiếm <strong><code>1.026,9 KB</code></strong> cho ZSET (<code>105,1 B/người</code>) + <strong><code>739,0 KB</code></strong> cho Hash <code>:pts</code> đi kèm (<code>75,7 B/người</code>) = <strong><code>1.765,8 KB</code></strong> tổng cộng (hoặc bỏ <code>:pts</code> và đọc <code>math.floor(tonumber(old or 0) / timeScale)</code> trong Lua để giảm ~42% RAM), p95 đọc Top-10 là <strong><code>0,137 ms</code></strong> và Lua cộng điểm + lấy hạng là <strong><code>0,156 ms</code></strong>. Chống lệch ghi đôi PG&rarr;Redis bằng outbox/CDC hoặc ghi tổng tuyệt đối đơn điệu, và khi rebuild phải dựng lại <strong>cả</strong> ZSET lẫn Hash <code>:pts</code> (Demo 3 kiểm chứng cộng tiếp <code>+10 XP</code> ra <code>860</code>, không tụt về <code>10</code>).</li>
  <li><strong>Sửa lỗi phá hoà trong ngân sách 53-bit &amp; dùng hash tag cho Redis Cluster:</strong> Đóng gói <code>points * TIME_SCALE + clamp(seasonEnd - nowSec, 0, TIME_SCALE - 1)</code> nguyên tử bằng Lua (chọn <code>TIME_SCALE</code> lớn hơn thời lượng cửa sổ, vd <code>10^6</code> cho tuần hay <code>10^8</code> cho học kỳ 4 tháng) trên cặp khoá cùng slot (<code>{lb:w49}</code> + <code>{lb:w49}:pts</code>), và luôn kẹp Around-Me bằng <code>max(0, r-2)</code>.</li>
  <li><strong>Dùng HyperLogLog + <code>PFMERGE</code> cho thống kê người xem duy nhất — đừng dùng <code>SET</code>:</strong> Demo 2 chứng minh gộp 3 ngày trên 50.000 người xem chỉ tốn <strong><code>14,0 KB</code></strong> bằng HLL (sai số <code>+0,70%</code>) so với <strong><code>2.465,2 KB</code></strong> bằng <code>SET</code> chính xác (<strong>nhỏ hơn <code>175,5&times;</code> RAM</strong>, và <strong><code>351&times;</code></strong> ở 100k người!), còn cộng thô 3 ngày bị đội sai tới <code>+45,0%</code>. Cấm dùng HLL cho tiền, hạn mức hay kiểm tra thành viên.</li>
  <li><strong>Gom lô bộ đếm lượt xem để triệt tiêu tắc khoá dòng nóng an toàn:</strong> Demo 3 giảm giao dịch ghi đĩa CSDL tới <strong><code>300&times;</code></strong> (<code>1.500 &rarr; 5 TX</code>, <strong>nhanh hơn <code>8,6&times;</code></strong>) nhờ <code>RENAME</code> bộ đệm kép có hash tag, chạy thật một lần retry ngây thơ trong SQLite làm tổng đội <code>1.500 &rarr; 1.800</code>, và chứng minh <code>flush_batches(batch_id)</code> giữ khôi phục chuẩn <code>1.500</code>. Phân biệt rõ RPO: ~1–2 giây khi bật AOF <code>everysec</code> so với toàn bộ delta chưa xả trong RAM nếu tắt persistence.</li>
  <li><strong>Phòng thủ các con số công khai ngay từ ngày đầu:</strong> Không tin số điểm client gửi lên; đặt ràng buộc <code>UNIQUE (user_id, lesson_id, reason)</code> trong <code>score_events</code>; chắn lượt xem thô bằng khoá khử trùng <code>SET NX EX</code> (Demo 3 chặn <code>199/200</code> lượt bot F5) kết hợp rate limit biên, và nhớ bài học &quot;301+&quot; của YouTube khi tách đường ghi nhanh khỏi vòng kiểm tra gian lận.</li>
  <li><strong>Bước tiếp theo trên bản đồ khoá học:</strong> Ghép tìm kiếm, gợi ý và bảng xếp hạng thời gian thực trong <a href="/courses/system-design/learn?lessonSlug=sysd-10-4-lab">Bài 10.4 — Lab chương 10</a>; đối chiếu bộ đếm ghi trễ với sổ cái tài chính nghiêm ngặt ở <a href="/courses/system-design/learn?lessonSlug=sysd-8-1-so-cai">Bài 8.1</a>; và đi sâu vào tổng hợp luồng phân tích hay xử lý lô ở <a href="/courses/data-engineering">Data Engineering</a> và <a href="/courses/background-jobs">Queues &amp; Background Jobs</a>.</li>
</ul>

<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Redis — Sorted Set, HyperLogLog &amp; Lua Scripting</span><span class="lc-sub">Tài liệu gốc về <code>ZADD</code>/<code>ZREVRANK</code>, cơ chế <code>PFADD</code>/<code>PFMERGE</code> 12 KB, thực thi Lua nguyên tử và lệnh kiểm RAM <code>MEMORY USAGE</code>.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/explicit-locking.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức PostgreSQL — Explicit Locking &amp; Khoá mức dòng</span><span class="lc-sub">Giải thích vì sao nhiều câu <code>UPDATE</code> đồng thời lên một dòng bộ đếm nóng phải xếp hàng chờ khoá mức dòng và vì sao gom lô giải toả tắc nghẽn.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức PostgreSQL — MVCC, Upsert (ON CONFLICT) &amp; WAL</span><span class="lc-sub">Tra cứu thiết kế bảng sổ cái <code>score_events</code>, câu xả lô luỹ đẳng <code>INSERT ... ON CONFLICT DO UPDATE</code> và tránh phình dead tuple.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Site Reliability Engineering (Sách SRE của Google)</span><span class="lc-sub">Hướng dẫn suy giảm có chủ đích, cầu dao (circuit breaker), cắt tải và tuyên bố rõ đánh đổi RPO/SLO cho các bộ đếm không thiết yếu.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu API chính thức Node.js — node:sqlite &amp; node:perf_hooks</span><span class="lc-sub">Tra cứu <code>DatabaseSync</code> dựng sẵn (giao dịch ghi đĩa WAL + FULL) và đo độ trễ độ phân giải cao dùng trong Demo 1–3.</span></span>
</a>
</div>
`,
    },
    {
      title: "10.4 — 🧪 Lab 10: Search, Recs & Leaderboards (SkillArena) & 🛠 Milestone 10|||10.4 — 🧪 Lab 10: Tìm kiếm, Gợi ý & Bảng xếp hạng (SkillArena) & 🛠 Mốc dự án 10",
      slug: "sysd-10-4-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Tổng hợp trọn vẹn Chương 10 qua bài lab kiểm toán 3 cửa cho hệ học lập trình & thi đấu SkillArena chạy thật trên node:sqlite, node:crypto và redis-server 8.2.2 (Outbox + Bulk + Alias Swap v1→v2 + Typeahead Việt-Anh, pipeline gợi ý 3 tầng + Quality Gate + chống shilling + Vector IVF/Pre-Filter đa trường, bảng xếp hạng 53-bit Lua + HyperLogLog PFMERGE 3 ngày + bộ đếm Double-Buffer RENAME luỹ đẳng + dựng lại sau FLUSHALL) cùng Mốc dự án 10 và ADR-011.",
      content: `
${G10_4}
<div class="ml-en">
<span class="eyebrow">Chapter 10 · Lesson 10.4 · Lab &amp; Course Project Milestone 10</span>
<h2>Auditing a search, recommendation, and real-time leaderboard platform across three runnable verification gates</h2>
<p class="lead">One naive dual-write breaks search parity, one post-filtered vector query starves small tenants, and direct per-view <code>UPDATE views = views + 1</code> writes generate continuous MVCC dead-tuple/WAL pressure and hit a hard hot-row ceiling of <code>≈ 1 / lock_hold_time</code> whenever transactions slow down or traffic spikes. In this lab you audit and fix all three Chapter 10 failure modes on SkillArena (<code>skillarena.vn</code>) with self-contained runnable <code>node:sqlite</code>, <code>node:crypto</code>, and live <code>redis-server 8.2.2</code> code, then deliver Milestone 10 and <code>ADR-011</code> for your own course project.</p>

<div class="callout ok"><p>↪ Already covered in earlier courses: PostgreSQL full-text indexing in <a href="/courses/postgresql/learn?lessonSlug=postgresql-13-3-full-text-search">PostgreSQL 13.3</a> and trigram search in <a href="/courses/postgresql/learn?lessonSlug=postgresql-13-4-trigram">PostgreSQL 13.4</a>, basic Trie structure in <a href="/courses/dsa-interview/learn?lessonSlug=dsa-5-5-trie">Coding Interview 5.4</a>, server-side Redis caching and Transactional Outbox basics in <a href="/courses/api-design/learn?lessonSlug=api-9-1-server-cache">API Design 9.2</a> &amp; <a href="/courses/api-design/learn?lessonSlug=api-12-3-mo-rong">12.5</a>, plus Redis Sorted Sets, HyperLogLog commands, and basic counters in <a href="/courses/redis/learn?lessonSlug=rd-4-4-zset-thuc-te">Redis 4.4</a>, <a href="/courses/redis/learn?lessonSlug=rd-3-4-hyperloglog">3.4</a> &amp; <a href="/courses/redis/learn?lessonSlug=rd-3-2-bo-dem">3.2</a>. This lab skips those fundamentals and unites all three Chapter 10 pillars (Lessons 10.1–10.3) into one closed-loop system-design audit with real benchmarks, zero-drift index sync, multi-tenant vector pre-filtering, and live Redis 8.2.2 + SQLite WAL durability checks.</p></div>

<h3>1. Real-world context &amp; Lab 10 brief: Rescuing SkillArena before the VN DevQuest 2026 marathon</h3>
<p>Imagine running a <strong>national exam-prep library and robotics competition hall</strong> with <strong>three interconnected service counters</strong>. At Counter 1 (Search &amp; Typeahead), clerks who update the master ledger and run over to edit the index cards separately drop edits whenever the hallway gets crowded — and a receptionist who only files titles by their first letter cannot find a guide when a student searches a middle keyword without diacritics. At Counter 2 (Recommendations &amp; Vector Search), recomputing every study guide’s similarity while a student stands waiting freezes the room; you need an overnight preparation shelf inspected by a quality checker before flipping the shelf sign, grouped by meaning rather than exact spelling, and strictly partitioned by university room so School A never glimpses School B’s private exams. At Counter 3 (Leaderboards, Unique Viewers &amp; View Counters), an electronic scoreboard must break ties by who reached the score first, count unique marathon visitors across three days inside a tiny fixed-size notebook instead of listing every student ID, and swap twin ballot boxes atomically so high-volume page views never hammer the master ledger row by row.</p>

<p>Your team operates <strong>SkillArena (<code>skillarena.vn</code>)</strong>, a Vietnamese coding-challenge and micro-course platform hosting the <em>VN DevQuest 2026</em> university engineering marathon: <strong>120,000 daily active learners</strong> searching <strong>80,000 coding problems and guides</strong>, discovering similar challenges across multiple university workspaces, and competing on weekly XP leaderboards with <strong>1,200 peak views/s</strong>. The current prototype fails all three Chapter 10 verification gates. Your job is to fix every gate until all invariants pass under both the default load and a <strong>2× stress profile</strong>.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Gate 1 · 10.1</span><span class="lz-t">Search Sync &amp; Typeahead</span><span class="lz-d">Model keystroke QPS cuts with debounce + prefix cache, replace Dual-Write with Outbox + Bulk + version guard + live Alias Swap v1→v2 (with mid-backfill INSERT/UPDATE/DELETE), and fix middle-of-title Vietnamese/English typeahead with full Edge N-gram postings.</span></div>
  <div class="lz-step"><span class="lz-k">Gate 2 · 10.2</span><span class="lz-t">3-Tier Recs &amp; Vector Search</span><span class="lz-d">Replace online brute-force with precomputed Top-K + Content-Hash Gating, pass Quality Gate before Atomic Pointer Swap, defeat shilling bots with dwell filtering, and switch multi-tenant vector queries from Post-Filter to Pre-Filter.</span></div>
  <div class="lz-step"><span class="lz-k">Gate 3 · 10.3</span><span class="lz-t">53-bit LB, HLL &amp; Batch Flush</span><span class="lz-d">Run live on Redis 8.2.2 + disk-backed SQLite WAL: 53-bit tie-break Lua + Around-Me, 3-day HyperLogLog PFMERGE, Double-Buffer atomic RENAME (UUID batchId + no-such-key guard + SCAN orphan recovery) + idempotent flush_batches, FLUSHALL rebuild, and SET NX EX anti-F5.</span></div>
</div>

<p><strong>Quick reference map linking Lab 10 back to Lessons 10.1–10.3:</strong></p>
<table>
  <thead>
    <tr><th>Gate</th><th>Chapter 10 lesson</th><th>Core failure you must eliminate</th><th>Machine-verifiable pass target</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Gate 1</strong></td><td><a href="/courses/system-design/learn?lessonSlug=sysd-10-1-tim-kiem">10.1 — Search &amp; typeahead as a system</a></td><td>Raw keystroke QPS (<code>333.3 req/s</code>), Dual-Write index drift (<code>11</code> missing/stale/zombie docs), prefix-only typeahead blind to middle words (<code>"quy hoach"</code> → <code>0</code>)</td><td>Modelled origin typeahead cut <code>12.5×</code> (<code>26.7 req/s</code>), Outbox + Bulk retry + monotonic <code>version</code> guard (<code>IGNORED_STALE</code>) + live Alias Swap <code>problems_v1→problems_v2</code> handling mid-backfill INSERT/UPDATE/DELETE with <code>lech=0</code> on both <code>v1</code> &amp; <code>v2</code>, Edge N-gram matches middle/multi-word/typo queries &amp; guardrails block bad inputs</td></tr>
    <tr><td><strong>Gate 2</strong></td><td><a href="/courses/system-design/learn?lessonSlug=sysd-10-2-goi-y">10.2 — Recommendations &amp; vector search</a></td><td><code>10,240 MFLOP/s</code> online brute-force, daily 100% re-embedding (<code>$24/month</code>), Post-Filter starving <code>uni_demo_1</code> (<code>0/5</code> in starter sim), naive Top-5 dropping to <code>2/5</code> cards, bot shilling</td><td>Precompute Top-30 (<code>375 cmp/s</code>) + <code>halfvec</code> (<code>50%</code> RAM) + Content-Hash Gate (<code>13/15</code> skipped, <code>$0.06/mo</code>), Quality Gate fail keeps <code>v1</code> &amp; pass swaps <code>v1→v2</code>, Over-fetch Top-15 gives <code>5/5</code>, Cold-Start works, bots stripped, Pre-Filter yields <code>5.00/5</code> with <code>0</code> tenant leaks</td></tr>
    <tr><td><strong>Gate 3</strong></td><td><a href="/courses/system-design/learn?lessonSlug=sysd-10-3-bang-xep-hang">10.3 — Real-time leaderboards &amp; counters</a></td><td>Alphabetical ZSET tie-break (<code>sv_tuan</code> beats earlier <code>sv_linh</code>), Exact SET RAM bloat (<code>1.43 MB/item</code>), naive 3-day sum (<code>+45%</code>), direct hot-row <code>UPDATE</code> (<code>240/s</code> WAL/dead-tuple pressure; ceiling <code>≈ 1/lock_hold_time</code>)</td><td>Live Redis 8.2.2: 53-bit Lua ranks <code>sv_linh #1</code>, Around-Me works, 3-day <code>PFMERGE</code> uses <code>14.0 KB</code> (<code>101.7×</code> smaller than SET, <code>+0.44%</code> err), Double-Buffer with UUID + <code>no-such-key</code> guard + <code>SCAN</code> recovery collapses DB TXs (factor <code>≈ writes/s × flush_interval</code>), <code>flush_batches</code> stops crash double-count, <code>FLUSHALL</code> rebuilds ZSET + Hash <code>:pts</code>, <code>SET NX EX</code> blocks <code>199/200</code> F5 hits</td></tr>
  </tbody>
</table>

<h4>Gate 1 · Search Synchronization, Zero-Downtime Alias Swap &amp; Bilingual Typeahead (<a href="/courses/system-design/learn?lessonSlug=sysd-10-1-tim-kiem">Lesson 10.1</a>)</h4>
<ol>
  <li>Re-estimate peak Typeahead traffic after applying client-side <strong>debounce</strong> (<code>3.2 req/search</code>) and a <strong>prefix cache</strong> (<code>70%</code> hit rate), computing the modelled reduction from raw keystroke QPS (<code>333.3 req/s</code>) down to origin QPS (<code>12 / (3.2 × 0.30) = 12.5×</code>).</li>
  <li>Replace application Dual-Write on <code>node:sqlite</code> with a <strong>Transactional Outbox</strong> (<code>problems</code> + <code>search_outbox</code> in one <code>BEGIN IMMEDIATE ... COMMIT</code>), a <strong>Bulk Relay</strong> handling transient retries, a monotonic <code>version</code> guard (<code>external_gte</code> semantics returning <code>IGNORED_STALE</code> on out-of-order writes), and a real <strong>Zero-Downtime Alias Swap (<code>liveReadAlias: problems_v1 → problems_v2</code>)</strong> that freezes a high-water mark, backfills a diacritic-folded analyzer while <strong>mixed live mutations (2 INSERTs, 2 UPDATEs, 1 DELETE) arrive mid-backfill</strong>, replays tail events into both <code>v1</code> (for rollback safety) and <code>v2</code>, flips the live alias pointer, and converges to <code>0</code> drift on both indices.</li>
  <li>Build and benchmark <strong>Linear Scan vs Trie Top-K vs Edge N-gram</strong> on <code>15,000</code> Vietnamese/English phrases (<code>30,000</code> under 2× stress) <strong>without truncating posting lists before <code>AND</code> intersection</strong>; verify Edge N-gram resolves middle-of-title queries (<code>"quy hoach"</code>, <code>"redis lua"</code>), 1-character typo fallback (<code>"dijktra"</code> → <code>"dijkstra"</code>), and input guardrails (rejecting <code>&lt; 2</code> chars, rejecting <code>*</code> wildcards, clamping length to <code>64</code>).</li>
</ol>

<h4>Gate 2 · 3-Tier Recommendation Pipeline, Anti-Shilling &amp; Multi-Tenant Vector Search (<a href="/courses/system-design/learn?lessonSlug=sysd-10-2-goi-y">Lesson 10.2</a>)</h4>
<ol>
  <li>Quantify the shift from online brute-force cosine scans (<code>10,240.0 MFLOP/s</code>) to precomputed Top-30 serving (<code>375 cmp/s</code>), compare <code>float32</code> vs <code>halfvec (float16)</code> + HNSW memory, and apply <strong>Content-Hash Gating</strong> so unchanged challenges skip re-embedding (<code>13/15</code> skipped in SQLite, estimating a monthly API drop from <code>$24.00</code> to <code>$0.06</code>).</li>
  <li>Implement an offline pipeline on <code>node:sqlite</code> combining shrinkage co-occurrence (<code>(pw / sqrt(nA × nB)) × (pw / (pw + 5))</code>) with a rule-based mock vector score (<code>vecSimMock</code> standing in for real embeddings offline), protected by a <strong>Quality Gate</strong> (verify BOTH a deliberate failure test that keeps <code>serving_pointers</code> safely pinned to <code>v1</code> AND a clean pass that atomically swaps <code>v1 → v2</code>). Verify <strong>Over-fetch Top-15</strong> fills all <code>5/5</code> cards with a <code>MAX_PER_TRACK</code> diversity cap after excluding solved problems, <strong>Item Cold-Start</strong> serves brand-new <code>PRB-NEW</code> via vector fallback, and <strong>dwell-time filtering (<code>dwell &gt;= 60s</code>)</strong> ejects <code>PRB-SPAM</code> pushed by <code>90</code> shilling bots.</li>
  <li>Benchmark <code>16,000 × 128-dim</code> (<code>32,000</code> under stress) normalized <code>Float32Array</code> embeddings: illustrate cosine dot-product math with two hand-crafted 8-dim mock vectors (<code>0.999</code> — strictly an arithmetic illustration, NOT proof of real embedding model semantics), measure Exact Scan vs IVF (<code>nprobe = 1 / 4 / 12</code>) latency-vs-recall trade-off, and compare a <strong>simulated Post-Filter</strong> (global candidate pool <code>40</code> mirroring pgvector’s default <code>hnsw.ef_search = 40</code>, starving <code>uni_demo_1</code> to <code>0.70/5</code>) against <strong>Multi-Tenant Pre-Filtering</strong> (<code>5.00/5</code> with <code>0</code> cross-tenant leaks).</li>
</ol>

<h4>Gate 3 · Real-Time 53-Bit Leaderboard, HyperLogLog Merge &amp; Crash-Safe Batch Counters (<a href="/courses/system-design/learn?lessonSlug=sysd-10-3-bang-xep-hang">Lesson 10.3</a>)</h4>
<ol>
  <li>Run live on <code>redis-server 8.2.2</code> + <code>ioredis</code>: implement an atomic <strong>53-bit composite tie-break Lua script</strong> (<code>points × 10^6 + clamp(seasonEnd - nowSec, 0, 999999)</code>) sharing a Redis Cluster hash tag (<code>{lb:devquest:2026-W50}</code> + <code>{lb:devquest:2026-W50}:pts</code>) so earlier achiever <code>sv_linh</code> beats <code>sv_tuan</code> at <code>1500 XP</code>; measure real <code>MEMORY USAGE ... SAMPLES 0</code> across <code>8,000</code> users, verify <strong>Around-Me</strong> (<code>sv_khanh</code>), and benchmark 300 reads &amp; Lua writes.</li>
  <li>Measure real HyperLogLog <strong>sparse → dense</strong> memory growth (<code>10 → 200 → 1,500 → 10,000</code> items) and run 3-day marathon <strong><code>PFMERGE</code></strong> across <code>30,000</code> unique viewers (<code>60,000</code> under stress) directly against Exact <code>SET</code> (<code>SUNIONSTORE</code>) and naive daily sums.</li>
  <li>Run disk-backed <code>node:sqlite</code> (<code>WAL + FULL</code>) alongside Redis: compare direct per-view <code>UPDATE</code> against <strong>Double-Buffer atomic <code>RENAME views:{buf}:active views:{buf}:flushing:&lt;uuid&gt;</code></strong> using globally unique <code>randomUUID()</code> batch IDs (never resetting counters!) and safe handling of <code>ERR no such key</code> during idle intervals; simulate a worker crash AFTER SQLite <code>COMMIT</code> and BEFORE Redis <code>DEL</code> (dropping all in-memory state), then recover orphaned <code>flushing:*</code> keys via non-blocking <strong><code>SCAN</code></strong> (never <code>KEYS *</code>) to contrast naive retry double-counting against idempotent <code>flush_batches(batch_id PRIMARY KEY)</code>; simulate <code>FLUSHALL</code> disaster recovery rebuilding <strong>both ZSET and Hash <code>:pts</code></strong> from <code>score_events WHERE season_key = '2026-W50'</code> (ignoring old season <code>2026-W49</code>) + verifying a subsequent <code>+25 XP</code> Lua increment lands on <code>875</code> (not <code>25</code>); and block <code>199/200</code> rapid F5 hits with <code>SET NX EX</code>.</li>
</ol>

<h3>2. Starter code (complete, self-contained &amp; runnable) — watch all three Chapter 10 blind spots fail</h3>
<p>Save the complete starter file below as <code>01-khung-bat-dau.mjs</code> and run it directly — <strong>zero <code>npm install</code> packages are required</strong> for this starter file (Node 22.13+ / 23.4+ runs <code>node:sqlite</code> natively; Node 22.5–22.12 adds <code>--experimental-sqlite</code>). Unlike a static mockup, every gate computes real <code>PASS</code>/<code>FAIL</code> conditions: untouched, the starter script fails <code>0/3 CUA DAT | ALL_PASS=false</code>; as you fix each gate (or toggle and replace its naive logic), those same checks flip to <code>PASS</code>. Notice clearly which starter lines are live SQLite runs (Dual-Write drift) vs back-of-the-envelope estimates (QPS, MFLOP/s, RAM, 3-day 45% overlap) vs lightweight in-memory simulations (Post-Filter pool 40, Top-5 filter, 90 bot 3s clicks vs 40 human clicks, and alphabetical <code>ZREVRANGE</code> order — live Redis 8.2.2 + SQLite WAL checks run in the reference solution and your finished script).</p>

<pre><code class="language-bash"><span class="tok-comment"># Save the complete starter code below as 01-khung-bat-dau.mjs and run:</span>
node 01-khung-bat-dau.mjs
<span class="tok-comment"># (Inside the course repo: node chay/sysd-10-4-lab/01-khung-bat-dau.mjs)</span></code></pre>

<pre><code class="language-javascript">// chay/sysd-10-4-lab/01-khung-bat-dau.mjs
// KHUNG BAT DAU LAB CHUONG 10 — SkillArena (skillarena.vn, VN DevQuest 2026)
// Chay doc lap (khong can npm install; Node 22.13+ chay node:sqlite khong can co;
// Node 22.5-22.12 them --experimental-sqlite).
// Ban goc chua sua se tinh dieu kien PASS/FAIL that va ra 0/3 CUA DAT (ALL_PASS=false).
// Nguoi hoc sua tung cua ngay trong tep nay (hoac viet tep moi) cho toi khi ALL_PASS=true.

import { DatabaseSync } from 'node:sqlite';

const safetyTimer = setTimeout(() =&gt; {
  console.error('Qua thoi gian cho phep (18s), tu thoat.');
  process.exit(1);
}, 18_000);
safetyTimer.unref();

const CFG = {
  dau: Number(process.env.SA_DAU ?? 120_000),
  searchesPerUserDay: Number(process.env.SA_SEARCHES_DAY ?? 4),
  peakMult: Number(process.env.SA_PEAK_MULT ?? 5),
  avgKeystrokes: Number(process.env.SA_AVG_KEYS ?? 12),
  debounceReq: Number(process.env.SA_DEBOUNCE_REQ ?? 12),       // chua debounce = 12 req
  prefixCachePct: Number(process.env.SA_PREFIX_CACHE_PCT ?? 0), // chua cache = 0%
  catalogItems: Number(process.env.SA_ITEMS ?? 80_000),
  embedDim: Number(process.env.SA_EMBED_DIM ?? 1536),
  syncOps: Number(process.env.SA_SYNC_OPS ?? 180),
  syncFailPct: Number(process.env.SA_SYNC_FAIL_PCT ?? 10),
  uniqueViewers3d: Number(process.env.SA_UNIQUE_3D ?? 30_000),
  viewsPerSecPeak: Number(process.env.SA_VIEW_PEAK_S ?? 1_200),
  hotItemSharePct: Number(process.env.SA_HOT_SHARE_PCT ?? 20),
  // Cac co bat/tat de nguoi hoc chuyen doi tung co che khi sua khung nay:
  usePrecomputeTopK: false,
  useContentHashGate: false,
  minDwellSec: 0,           // 0s = chua loc bot bam 3s
  overfetchLimit: 5,        // 5 = Top-5 ngay tho
  useTenantPreFilter: false,
  useComposite53Bit: false, // false = mo phong ZREVRANGE mac dinh theo alphabet
  useHllMerge: false,       // false = uoc luong cong tho 3 ngay (trung lap gia dinh 45%)
  useDoubleBuffer: false,   // false = ghi truc tiep moi luot xem
};

function makeRng(seed = 20261207) {
  let s = seed &gt;&gt;&gt; 0;
  return () =&gt; {
    s = (Math.imul(1664525, s) + 1013904223) &gt;&gt;&gt; 0;
    return s / 4294967296;
  };
}
const fmt = (n, d = 1) =&gt; n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
const fmtInt = (n) =&gt; Math.round(n).toLocaleString('en-US');

console.log('=== SKILLARENA (skillarena.vn) — KIEM TOAN 3 DIEM MU CHUONG 10 (BAN KHOI DAU) ===');
console.log(
  &#96;Gia dinh: DAU=&#36;{fmtInt(CFG.dau)} | items=&#36;{fmtInt(CFG.catalogItems)} | embedDim=&#36;{CFG.embedDim} | peakMult=&#36;{CFG.peakMult}x | viewPeak=&#36;{fmtInt(CFG.viewsPerSecPeak)}/s&#96;
);

// ============================================================================
// CUA 1 (10.1): Dual-Write lech chi muc + go phim tho + typeahead mu tu giua chuoi
// ============================================================================
const peakSearchQps = ((CFG.dau * CFG.searchesPerUserDay) / 86_400) * CFG.peakMult;
const rawTypeaheadQps = peakSearchQps * CFG.avgKeystrokes;
const originTypeaheadQps = peakSearchQps * CFG.debounceReq * (1 - CFG.prefixCachePct / 100);
const qpsCutRatio = rawTypeaheadQps / Math.max(0.001, originTypeaheadQps);

const db1 = new DatabaseSync(':memory:');
db1.exec(&#96;
  CREATE TABLE problems (
    problem_id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    difficulty TEXT NOT NULL,
    deleted INTEGER NOT NULL DEFAULT 0,
    version INTEGER NOT NULL DEFAULT 1
  );
&#96;);
const searchIndexNaive = new Map();
const rng1 = makeRng(10101);
const createdIds = [];
let dualWriteErrors = 0;

const insProb = db1.prepare('INSERT INTO problems(problem_id, title, difficulty, deleted, version) VALUES (?, ?, ?, 0, 1)');
const updProb = db1.prepare('UPDATE problems SET difficulty = ?, version = version + 1 WHERE problem_id = ?');
const delProb = db1.prepare('UPDATE problems SET deleted = 1, version = version + 1 WHERE problem_id = ?');
const getProb = db1.prepare('SELECT problem_id, title, difficulty, deleted, version FROM problems WHERE problem_id = ?');

for (let i = 1; i &lt;= CFG.syncOps; i++) {
  const roll = rng1();
  const engineDrops = rng1() * 100 &lt; CFG.syncFailPct;
  if (createdIds.length &lt; 30 || roll &lt; 0.5) {
    const id = &#96;PRB-&#36;{String(createdIds.length + 1).padStart(4, '0')}&#96;;
    const title = &#96;Bai tap quy hoach dong va do thi &#36;{createdIds.length + 1}&#96;;
    const diff = i % 2 === 0 ? 'MEDIUM' : 'EASY';
    insProb.run(id, title, diff);
    createdIds.push(id);
    if (!engineDrops) searchIndexNaive.set(id, { title, difficulty: diff, version: 1 });
    else dualWriteErrors++;
  } else if (roll &lt; 0.8) {
    const id = createdIds[Math.floor(rng1() * createdIds.length)];
    const cur = getProb.get(id);
    if (cur &amp;&amp; cur.deleted === 0) {
      const nextDiff = cur.difficulty === 'HARD' ? 'MEDIUM' : 'HARD';
      updProb.run(nextDiff, id);
      if (!engineDrops) searchIndexNaive.set(id, { title: cur.title, difficulty: nextDiff, version: cur.version + 1 });
      else dualWriteErrors++;
    }
  } else {
    const id = createdIds[Math.floor(rng1() * createdIds.length)];
    const cur = getProb.get(id);
    if (cur &amp;&amp; cur.deleted === 0) {
      delProb.run(id);
      if (!engineDrops) searchIndexNaive.delete(id);
      else dualWriteErrors++;
    }
  }
}

const activeDbRows = db1.prepare('SELECT problem_id, title, difficulty, version FROM problems WHERE deleted = 0').all();
const activeDbMap = new Map(activeDbRows.map((r) =&gt; [r.problem_id, r]));
let missingIdx = 0;
let staleIdx = 0;
let zombieIdx = 0;
for (const [id, row] of activeDbMap) {
  const hit = searchIndexNaive.get(id);
  if (!hit) missingIdx++;
  else if (hit.difficulty !== row.difficulty) staleIdx++;
}
for (const id of searchIndexNaive.keys()) {
  if (!activeDbMap.has(id)) zombieIdx++;
}
const totalDrift = missingIdx + staleIdx + zombieIdx;

const sampleTitles = [
  'Thuat toan quy hoach dong tren cay',
  'Toi uu hoa duong di ngan nhat Dijkstra',
  'Thiet ke Redis Lua cho gioi han tan suat',
];
const naiveQuery = 'quy hoach';
const naiveMatches = sampleTitles.filter((t) =&gt; t.toLowerCase().startsWith(naiveQuery)).length;
db1.close();

const gate1Pass = totalDrift === 0 &amp;&amp; naiveMatches &gt;= 1 &amp;&amp; qpsCutRatio &gt;= 5;

console.log('&#92;n[CUA 1 · 10.1] Tim kiem &amp; Typeahead (Dual-Write chay that tren SQLite + uoc luong QPS)');
console.log(
  &#96;  Uoc luong QPS typeahead ve goc: &#36;{fmt(originTypeaheadQps)} req/s (go tho &#36;{fmt(rawTypeaheadQps)} req/s, giam &#36;{fmt(qpsCutRatio)}x)&#96;
);
console.log(
  &#96;  Dual-Write (&#36;{CFG.syncOps} thao tac, mang rot &#36;{CFG.syncFailPct}%): loi mang=&#36;{dualWriteErrors} | DB active=&#36;{activeDbMap.size} | Index=&#36;{searchIndexNaive.size}&#96;
);
console.log(&#96;  Lech chi muc: Thieu=&#36;{missingIdx} | Sai do kho=&#36;{staleIdx} | Xac song=&#36;{zombieIdx} | TONG LECH=&#36;{totalDrift}&#96;);
console.log(&#96;  Typeahead prefix-only cho "&#36;{naiveQuery}" (tu giua tieu de): &#36;{naiveMatches}/1 ket qua&#96;);
console.log(&#96;  =&gt; TRANG THAI CUA 1: &#36;{gate1Pass ? 'PASS' : 'FAIL'}&#96;);

// ============================================================================
// CUA 2 (10.2): Uoc luong brute-force + mo phong Post-Filter + Top-5 + bot shilling
// ============================================================================
const recPeakQps = ((CFG.dau * 6) / 86_400) * CFG.peakMult;
const onlineBruteMflops = (recPeakQps * CFG.catalogItems * CFG.embedDim * 2) / 1e6;
const float32Mb = (CFG.catalogItems * CFG.embedDim * 4) / (1024 * 1024);
const monthlyEmbedUsd = CFG.useContentHashGate
  ? ((CFG.catalogItems * 0.08 * 500) / 1e6) * 0.02
  : ((CFG.catalogItems * 500 * 30) / 1e6) * 0.02;

// Mo phong Post-Filter (tap ung vien toan cuc 40 nhu hnsw.ef_search mac dinh) vs Pre-Filter
const rng2 = makeRng(20202);
const tenantDocs = Array.from({ length: 4_000 }, (_, i) =&gt; ({
  id: i,
  tenant: rng2() &lt; 0.018 ? 'uni_demo_1' : 'uni_other',
  score: rng2(),
}));
const tenantResultCount = CFG.useTenantPreFilter
  ? tenantDocs.filter((d) =&gt; d.tenant === 'uni_demo_1').sort((a, b) =&gt; b.score - a.score).slice(0, 5).length
  : tenantDocs.sort((a, b) =&gt; b.score - a.score).slice(0, 40).filter((d) =&gt; d.tenant === 'uni_demo_1').slice(0, 5).length;

// Mo phong Top-5 ngay tho vs Over-fetch khi nguoi dung da giai 3 bai dau
const rankedCandidates = ['PRB-01', 'PRB-02', 'PRB-03', 'PRB-04', 'PRB-05', 'PRB-06', 'PRB-07', 'PRB-08'];
const solvedByUser = new Set(['PRB-01', 'PRB-02', 'PRB-04']);
const visibleCards = rankedCandidates.slice(0, CFG.overfetchLimit).filter((id) =&gt; !solvedByUser.has(id)).slice(0, 5).length;

// Mo phong bot shilling bam 3s (chay that trong RAM): 90 bot bam PRB-SPAM 3s vs 40 nguoi that doc 180s
const rawClicks = [
  ...Array.from({ length: 40 }, () =&gt; ({ item: 'PRB-GOOD', dwell: 180 })),
  ...Array.from({ length: 90 }, () =&gt; ({ item: 'PRB-SPAM', dwell: 3 })),
];
const keptClicks = rawClicks.filter((c) =&gt; c.dwell &gt;= CFG.minDwellSec);
const spamClicksKept = keptClicks.filter((c) =&gt; c.item === 'PRB-SPAM').length;
const goodClicksKept = keptClicks.filter((c) =&gt; c.item === 'PRB-GOOD').length;
const spamBeatsGood = spamClicksKept &gt; goodClicksKept;

const gate2Pass =
  CFG.usePrecomputeTopK &amp;&amp;
  CFG.useContentHashGate &amp;&amp;
  tenantResultCount === 5 &amp;&amp;
  visibleCards === 5 &amp;&amp;
  !spamBeatsGood;

console.log('&#92;n[CUA 2 · 10.2] Goi y &amp; Vector (uoc luong + mo phong Post-Filter / Top-5 / Bot shilling)');
console.log(
  &#96;  Uoc luong brute-force (&#36;{fmt(recPeakQps)} QPS x &#36;{fmtInt(CFG.catalogItems)} bai x &#36;{CFG.embedDim}d): &#36;{fmt(onlineBruteMflops)} MFLOP/s | RAM float32=&#36;{fmt(float32Mb)} MB&#96;
);
console.log(&#96;  Uoc luong chi phi nhung/thang (Content-Hash=&#36;{CFG.useContentHashGate}): $&#36;{fmt(monthlyEmbedUsd, 2)}/thang&#96;);
console.log(
  &#96;  Mo phong loc da truong uni_demo_1 1.8% (Pre-Filter=&#36;{CFG.useTenantPreFilter}, pool=40): nhan &#36;{tenantResultCount}/5 ket qua&#96;
);
console.log(
  &#96;  Mo phong loc bai da lam (limit=&#36;{CFG.overfetchLimit}): hien &#36;{visibleCards}/5 the | Mo phong bot 3s (minDwell=&#36;{CFG.minDwellSec}s): PRB-SPAM=&#36;{spamClicksKept} vs PRB-GOOD=&#36;{goodClicksKept}&#96;
);
console.log(&#96;  =&gt; TRANG THAI CUA 2: &#36;{gate2Pass ? 'PASS' : 'FAIL'}&#96;);

// ============================================================================
// CUA 3 (10.3): Mo phong ZREVRANGE tie-break + uoc luong SET/cong 3 ngay + ap luc dong hot
// ============================================================================
const tiedUsers = [
  { user: 'sv_linh', pts: 1500, finishedAtSec: 1_799_500_000 }, // dat truoc 2 gio
  { user: 'sv_tuan', pts: 1500, finishedAtSec: 1_799_507_200 }, // dat sau 2 gio
];
// Mo phong thu tu ZREVRANGE mac dinh khi cung score: nguoc bang chu cai (z -&gt; a)
const rankedTie = [...tiedUsers].sort((a, b) =&gt;
  CFG.useComposite53Bit
    ? b.pts - a.pts || a.finishedAtSec - b.finishedAtSec
    : b.pts - a.pts || (b.user &gt; a.user ? 1 : -1)
);
const exactSetKb = (CFG.uniqueViewers3d * 51) / 1024;
const sum3DaysEst = CFG.useHllMerge ? CFG.uniqueViewers3d : Math.round(CFG.uniqueViewers3d * 1.45);
const hotRowUpdatesPerSec = (CFG.viewsPerSecPeak * CFG.hotItemSharePct) / 100;

const gate3Pass = rankedTie[0].user === 'sv_linh' &amp;&amp; CFG.useHllMerge &amp;&amp; CFG.useDoubleBuffer;

console.log('&#92;n[CUA 3 · 10.3] BXH, dem duy nhat &amp; bo dem luot xem (mo phong/uoc luong; Redis that o ban loi giai)');
console.log(
  &#96;  Mo phong ZREVRANGE cung 1500 XP (53-bit=&#36;{CFG.useComposite53Bit}): #1 &#36;{rankedTie[0].user} | #2 &#36;{rankedTie[1].user}&#96;
);
console.log(
  &#96;  Uoc luong Exact SET (&#36;{fmtInt(CFG.uniqueViewers3d)} user): ~&#36;{fmt(exactSetKb)} KB/bai (10.000 bai -&gt; ~&#36;{fmt((exactSetKb * 10_000) / (1024 * 1024), 2)} GB RAM)&#96;
);
console.log(
  &#96;  Uoc luong 3 ngay (HLL PFMERGE=&#36;{CFG.useHllMerge}, gia dinh trung lap 45%): &#36;{fmtInt(sum3DaysEst)} vs thuc te &#36;{fmtInt(CFG.uniqueViewers3d)}&#96;
);
console.log(
  &#96;  Ghi DB truc tiep (Double-Buffer=&#36;{CFG.useDoubleBuffer}): &#36;{fmt(hotRowUpdatesPerSec)} UPDATE/s vao 1 dong hot (ap luc WAL/dead-tuple; tran dong ~ 1/thoi gian giu khoa)&#96;
);
console.log(&#96;  =&gt; TRANG THAI CUA 3: &#36;{gate3Pass ? 'PASS' : 'FAIL'}&#96;);

const passedCount = [gate1Pass, gate2Pass, gate3Pass].filter(Boolean).length;
const allPass = passedCount === 3;
console.log(
  &#96;&#92;nTONG KET BAN KHOI DAU: &#36;{passedCount}/3 CUA DAT | ALL_PASS=&#36;{allPass} (ban goc chua sua du kien FAIL; sua 3 cua de dat 3/3)&#96;
);</code></pre>

<div class="out">=== SKILLARENA (skillarena.vn) — KIEM TOAN 3 DIEM MU CHUONG 10 (BAN KHOI DAU) ===
Gia dinh: DAU=120,000 | items=80,000 | embedDim=1536 | peakMult=5x | viewPeak=1,200/s

[CUA 1 · 10.1] Tim kiem &amp; Typeahead (Dual-Write chay that tren SQLite + uoc luong QPS)
  Uoc luong QPS typeahead ve goc: 333.3 req/s (go tho 333.3 req/s, giam 1.0x)
  Dual-Write (180 thao tac, mang rot 10%): loi mang=16 | DB active=82 | Index=77
  Lech chi muc: Thieu=7 | Sai do kho=2 | Xac song=2 | TONG LECH=11
  Typeahead prefix-only cho "quy hoach" (tu giua tieu de): 0/1 ket qua
  =&gt; TRANG THAI CUA 1: FAIL

[CUA 2 · 10.2] Goi y &amp; Vector (uoc luong + mo phong Post-Filter / Top-5 / Bot shilling)
  Uoc luong brute-force (41.7 QPS x 80,000 bai x 1536d): 10,240.0 MFLOP/s | RAM float32=468.8 MB
  Uoc luong chi phi nhung/thang (Content-Hash=false): $24.00/thang
  Mo phong loc da truong uni_demo_1 1.8% (Pre-Filter=false, pool=40): nhan 0/5 ket qua
  Mo phong loc bai da lam (limit=5): hien 2/5 the | Mo phong bot 3s (minDwell=0s): PRB-SPAM=90 vs PRB-GOOD=40
  =&gt; TRANG THAI CUA 2: FAIL

[CUA 3 · 10.3] BXH, dem duy nhat &amp; bo dem luot xem (mo phong/uoc luong; Redis that o ban loi giai)
  Mo phong ZREVRANGE cung 1500 XP (53-bit=false): #1 sv_tuan | #2 sv_linh
  Uoc luong Exact SET (30,000 user): ~1,494.1 KB/bai (10.000 bai -&gt; ~14.25 GB RAM)
  Uoc luong 3 ngay (HLL PFMERGE=false, gia dinh trung lap 45%): 43,500 vs thuc te 30,000
  Ghi DB truc tiep (Double-Buffer=false): 240.0 UPDATE/s vao 1 dong hot (ap luc WAL/dead-tuple; tran dong ~ 1/thoi gian giu khoa)
  =&gt; TRANG THAI CUA 3: FAIL

TONG KET BAN KHOI DAU: 0/3 CUA DAT | ALL_PASS=false (ban goc chua sua du kien FAIL; sua 3 cua de dat 3/3)</div>

<div class="callout warn"><p><strong>About the estimation assumptions &amp; hot-row throughput ceiling:</strong> The estimation parameters in Gates 1–3 (<code>4</code> searches and <code>6</code> problem views per DAU/day, <code>5×</code> peak multiplier, <code>12</code> raw keystrokes vs <code>3.2</code> after debounce, <code>70%</code> prefix-cache hit rate, <code>500 tokens/item</code> at <code>$0.02/1M tokens</code> with <code>8%</code> monthly churn, <code>1.6×</code> HNSW overhead, <code>51 B/user</code> Exact SET baseline, and <code>20%</code> hot-item traffic share) are explicit back-of-the-envelope modelling assumptions — NOT vendor SLAs or measured traffic logs. Likewise, <code>240 UPDATE/s</code> on one row does <em>not</em> automatically stall/bottleneck PostgreSQL if each transaction is tiny and autocommitted (in fact, our local SQLite WAL demo executes <code>1,200</code> direct transactions in <code>~62 ms</code> — tens of microseconds, <code>~50 µs</code>, per transaction). The true single-row ceiling is <code>≈ 1 / lock_hold_time</code>: <code>240/s</code> first shows up as continuous WAL volume and MVCC dead-tuple churn for autovacuum, and turns into hard row-lock queueing as soon as transactions hold the lock for a few milliseconds (e.g., <code>5 ms</code> hold ⇒ ceiling <code>~200/s</code>) or viral traffic pushes much higher. In Gate 2C, the clustered vector benchmark reuses the 64 generating centroids directly without running k-means, so its latency reflects IVF probing rather than IVFFlat index-build time.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Assuming local SQLite + in-memory IVF prototypes expose every PostgreSQL / Elasticsearch production edge case.</strong> Three subtle differences only surface on real production engines: (1) PostgreSQL <code>IDENTITY</code>/<code>SERIAL</code> sequences commit out of order under concurrent writers, so freezing a single <code>MAX(event_id)</code> high-water mark during an Alias Swap can miss an uncommitted lower ID unless you replay from a safe lookback window (or dual-write <code>v1+v2</code> before backfill) and reconcile; (2) PostgreSQL <code>unaccent()</code> is <code>STABLE</code> (not <code>IMMUTABLE</code>), so you must store a pre-folded column or wrap an <code>IMMUTABLE</code> helper, and <code>pgvector</code> <code>halfvec</code> HNSW indexes require matching <code>halfvec_cosine_ops</code> with <code>&lt;=&gt;</code> plus explicitly enabling <code>SET LOCAL hnsw.iterative_scan = strict_order</code> (default is <code>off</code>, and iterative scans still stop at <code>hnsw.max_scan_tuples</code>, default <code>20,000</code>); (3) Elasticsearch Bulk API returns <code>HTTP 200</code> even when individual items fail (<code>errors: true</code>) and expires delete tombstones after <code>index.gc_deletes</code> (default <code>60s</code>).</p></div>

<h3>3. Progressive hints in 3 tiers (open the next tier only when stuck)</h3>
<p>Try fixing <code>01-khung-bat-dau.mjs</code> (or building your own Redis-backed solution script) first until every gate computes <code>PASS</code>. Use Tier 1 for architecture direction, Tier 2 for exact schemas and formulas, and Tier 3 for the nastiest production bugs.</p>

<div class="callout ok"><p><strong>Hint Tier 1 — Architectural direction (no code yet):</strong></p>
<ul>
  <li><strong>Gate 1:</strong> Write mutations and outbox rows inside one ACID transaction, ship them in batches with monotonic <code>version</code> checks so late retries cannot overwrite newer states, and switch analyzers via a real Alias Swap (<code>liveReadAlias: problems_v1 → problems_v2</code>) with mid-backfill INSERT/UPDATE/DELETE tail catch-up into both indices. For Vietnamese/English typeahead, fold NFC diacritics and index every token’s prefixes with Edge N-gram rather than only prefix-matching the start of a title.</li>
  <li><strong>Gate 2:</strong> Move heavy similarity math offline, gate embedding API calls by SHA-256 content hashes, validate candidate tables through a Quality Gate before flipping a single <code>serving_pointers</code> row, and pre-filter small tenants BEFORE running top-K vector search so they never starve.</li>
  <li><strong>Gate 3:</strong> Encode <code>(points, seasonEnd - nowSec)</code> into one safe 53-bit IEEE-754 integer inside a Redis Lua script alongside a <code>:pts</code> Hash sharing the same Cluster hash tag; merge multi-day unique counts with <code>PFMERGE</code>; and swap view buffers with atomic <code>RENAME</code> using UUID batch IDs, <code>no-such-key</code> handling, <code>SCAN</code> orphan recovery on startup, and an idempotent <code>flush_batches</code> transaction.</li>
</ul></div>

<div class="callout warn"><p><strong>Hint Tier 2 — Exact schemas, formulas &amp; invariants:</strong></p>
<ul>
  <li><strong>Gate 1 formulas &amp; tables:</strong> Modelled origin QPS: <code>originQps = peakSearchQps × debounceReq × (1 - cacheHitPct/100)</code> (reduction ratio <code>= avgKeystrokes / (debounceReq × (1 - cacheHitPct/100))</code>). Store <code>search_outbox(event_id, problem_id, op, version, payload, status)</code>; reject any incoming event where <code>ev.version &lt; max(doc.version, tombstone.version)</code> with <code>IGNORED_STALE</code>. In Edge N-gram, do NOT truncate each gram’s posting list before intersecting multi-word <code>AND</code> queries — intersect smallest list first, then slice <code>Top-K</code>.</li>
  <li><strong>Gate 2 formulas &amp; gates:</strong> Shrinkage co-occurrence: <code>co = (pw / sqrt(nA × nB)) × (pw / (pw + 5))</code>; hybrid score <code>0.65 × co + 0.35 × vecScore</code> (falling back to <code>0.35 × vecScore</code> for zero-interaction Cold-Start items). Filter <code>WHERE dwell_sec &gt;= 60</code> before computing pairs to defeat 3-second shilling bots. Over-fetch <code>LIMIT 15</code> from <code>item_neighbors</code>, exclude solved items, and enforce <code>trackCount[track] &lt; MAX_PER_TRACK</code>.</li>
  <li><strong>Gate 3 Lua &amp; Double-Buffer:</strong> Composite score: <code>points * 1_000_000 + clamp(seasonEnd - nowSec, 0, 999_999)</code> (stays safely below <code>2^53 - 1 = 9,007,199,254,740,991</code>). Batch compression factor in production is <code>≈ writes_per_sec × flush_interval_sec</code>. Always generate <code>batchId = randomUUID()</code> (or ULID/UUIDv7) so restarts never collide with old rows in <code>flush_batches</code>, wrap <code>RENAME</code> in a <code>/no such key/i</code> guard for idle cycles, and scan orphans on startup via <code>SCAN cursor MATCH views:{buf}:flushing:* COUNT 100</code>.</li>
</ul></div>

<div class="callout danger"><p><strong>Hint Tier 3 — The four nastiest implementation bugs (near-solution details):</strong></p>
<ul>
  <li><strong>Truncating Edge N-gram postings too early:</strong> If you cap every gram’s posting list at <code>Top-5</code> while building the index, a two-word query like <code>"redis lua"</code> can return <code>0</code> results even though both words appear together in lower-popularity items. Keep full posting lists per gram, sort candidate lists by length ascending, intersect, and slice <code>Top-K</code> at the end.</li>
  <li><strong>Forgetting Hash <code>:pts</code> or <code>WHERE season_key = ?</code> on leaderboard rebuild:</strong> If you rebuild only the ZSET after <code>FLUSHALL</code> and forget to repopulate <code>{lb:...}:pts</code>, the very next <code>HINCRBY</code> in Lua starts from <code>0</code> and resets a top learner’s <code>850 XP</code> down to <code>25 XP</code>! And if you forget <code>WHERE season_key = '2026-W50'</code>, last week’s <code>2026-W49</code> XP leaks straight into this week’s board.</li>
  <li><strong>Using a sequential counter (<code>batch-...-001</code>) for <code>batchId</code>:</strong> If the flush worker restarts and starts counting from <code>001</code> again, <code>INSERT OR IGNORE INTO flush_batches</code> sees the old <code>001</code> row, returns <code>changes === 0 (duplicate_skipped)</code>, and then <code>DEL</code> deletes brand-new view counts — <strong>permanent silent data loss!</strong> Always use <code>randomUUID()</code> or UUIDv7/ULID.</li>
  <li><strong>Using <code>HGETALL</code> + <code>DEL</code> or forgetting <code>SCAN</code> recovery &amp; <code>ERR no such key</code>:</strong> <code>HGETALL</code> + <code>DEL</code> drops concurrent clicks; unguarded <code>RENAME</code> crashes during idle traffic when <code>active</code> does not exist; and keeping <code>lastFlushingKey</code> in a JS variable fails after a real process restart. Use atomic <code>RENAME</code> with a <code>no such key</code> catch, and on startup run <code>SCAN</code> over <code>views:{buf}:flushing:*</code> (never blocking <code>KEYS *</code>) to replay and delete any orphaned keys idempotently.</li>
</ul></div>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Outbox + Bulk + Live Alias Swap (10.1)</div><div class="lz-nsub">1 ACID write → batched relay with version guard → backfill v2 while INSERT/UPDATE/DELETE arrive → tail catch-up into v1 &amp; v2 → flip liveReadAlias with 0 drift.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">3-Tier Recs + Vector Pre-Filter (10.2)</div><div class="lz-nsub">Content-Hash Gate → dwell-filtered co-occurrence + vector blend → Quality Gate → atomic serving_pointers swap + tenant B-tree/Pre-Filter.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">53-bit Lua + HLL + Crash-Safe Buffer (10.3)</div><div class="lz-nsub">Hash-tagged ZSET + :pts Lua 1-RTT tie-break, 14 KB PFMERGE across 3 days, UUID RENAME + SCAN recovery + flush_batches + full score_events rebuild.</div></div></div>
</div>

<h3>4. Lab 10 grading rubric (10 points total)</h3>
<table>
  <thead>
    <tr><th>Criterion</th><th>Max pts</th><th>Pass requirement (verifiable from code &amp; output)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. Gate 1 — Outbox sync, Live Alias Swap &amp; Bilingual Typeahead</strong></td><td>3.0</td><td>Modelled debounce + prefix cache cuts origin QPS <code>12.5×</code>; Outbox + Bulk recovers from retries, blocks stale writes (<code>IGNORED_STALE</code>), flips real <code>liveReadAlias</code> (<code>problems_v1→problems_v2</code>) after mid-backfill INSERT/UPDATE/DELETE with <code>0</code> drift on both <code>v1</code> &amp; <code>v2</code>; uncapped Edge N-gram matches middle/multi-word/typo queries and passes all 3 guardrails.</td></tr>
    <tr><td><strong>2. Gate 2 — 3-Tier Recs, Anti-Shilling &amp; Multi-Tenant Vector</strong></td><td>3.0</td><td>Content-Hash Gate skips <code>13/15</code> unchanged items; Quality Gate rejects bad build (keeps <code>v1</code>) and promotes valid build (<code>v1→v2</code>); Over-fetch Top-15 yields <code>5/5</code> diverse cards; Cold-Start works; dwell filter removes shilling spam; IVF recall curve &amp; Pre-Filter (<code>5.00/5</code>, <code>0</code> leaks) vs simulated <code>ef=40</code> Post-Filter pass.</td></tr>
    <tr><td><strong>3. Gate 3 — Live Redis 8.2.2 Leaderboard, HLL &amp; Crash-Safe Buffer</strong></td><td>3.0</td><td>53-bit Lua puts <code>sv_linh</code> above <code>sv_tuan</code> with real <code>MEMORY USAGE</code> &amp; Around-Me; 3-day <code>PFMERGE</code> saves <code>&gt;100×</code> RAM vs SET; Double-Buffer uses UUID <code>batchId</code>, handles <code>no such key</code>, recovers orphan via <code>SCAN</code> + <code>flush_batches</code> (zero double-count); <code>FLUSHALL</code> restores both ZSET &amp; Hash <code>:pts</code> (<code>+25 → 875</code>); <code>SET NX EX</code> blocks <code>199/200</code> F5 hits.</td></tr>
    <tr><td><strong>4. 2× Stress Run &amp; Production Trade-Off Discipline</strong></td><td>1.0</td><td>Same script passes 2× stress profile via <code>SA_*</code> env vars (<code>240k</code> DAU, <code>30k</code> phrases, <code>32k</code> vectors, <code>16k</code> LB users, <code>60k</code> uniques, <code>2,400</code> views) with <code>ALL_PASS=true</code> and explicit PostgreSQL/pgvector/Redis Cluster hot-shard trade-offs.</td></tr>
  </tbody>
</table>

<h3>✅ Reference solution (read only after finishing your attempt)</h3>
<p>First, here is the production <strong>PostgreSQL 17 + <code>pgvector</code> 0.8+</strong> schema &amp; query blueprint equivalent to Gates 1–3 (illustrative SQL — requires a PostgreSQL 17 server with <code>pgvector</code> installed; every equivalent invariant runs live on <code>node:sqlite</code> and <code>redis-server 8.2.2</code> right below). Notice how <code>problem_embeddings</code> adds a B-tree index on <code>tenant_id</code> so PostgreSQL can pre-filter small tenants with an exact scan, while also showing partial HNSW / list partitioning for very large tenants:</p>

<pre><code class="language-sql"><span class="tok-comment">-- Production PostgreSQL 17 + pgvector 0.8+ blueprint (illustrative SQL)</span>
<span class="tok-comment">-- 1) Gate 1: Transactional Outbox with partial pending index (10.1)</span>
CREATE TABLE search_outbox (
  event_id   BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  problem_id TEXT NOT NULL,
  op         TEXT NOT NULL CHECK (op IN ('UPSERT', 'DELETE')),
  version    INT NOT NULL,
  payload    JSONB NOT NULL,
  status     TEXT NOT NULL DEFAULT 'PENDING'
);
CREATE INDEX idx_search_outbox_pending ON search_outbox (event_id) WHERE status = 'PENDING';

<span class="tok-comment">-- 2) Gate 2: halfvec(1536) + tenant_id B-tree (Pre-Filter for small tenants) + HNSW (10.2)</span>
CREATE TABLE problem_embeddings (
  problem_id   TEXT PRIMARY KEY,
  tenant_id    TEXT NOT NULL,
  content_hash TEXT NOT NULL,
  embedding    halfvec(1536) NOT NULL
);
<span class="tok-comment">-- Small tenants (hundreds–few thousand rows): planner uses B-tree Pre-Filter + exact cosine sort (100% recall, 0 starvation)</span>
CREATE INDEX idx_problem_emb_tenant ON problem_embeddings (tenant_id);
<span class="tok-comment">-- Shared HNSW index for broad/medium queries</span>
CREATE INDEX idx_problem_emb_hnsw ON problem_embeddings USING hnsw (embedding halfvec_cosine_ops);
<span class="tok-comment">-- Large tenants (tens of thousands+ rows each): partial HNSW per big tenant, OR declarative PARTITION BY LIST (tenant_id)</span>
<span class="tok-comment">-- CREATE INDEX idx_emb_hnsw_uni_big ON problem_embeddings USING hnsw (embedding halfvec_cosine_ops) WHERE tenant_id = 'uni_big';</span>

<span class="tok-comment">-- When using shared HNSW on pgvector 0.8+: match &lt;=&gt; and enable iterative_scan inside TX</span>
<span class="tok-comment">-- Note: iterative_scan is still bounded by hnsw.max_scan_tuples (default 20,000), so tiny tenants still need idx_problem_emb_tenant!</span>
BEGIN;
SET LOCAL hnsw.ef_search = 100;
SET LOCAL hnsw.iterative_scan = strict_order;
SELECT problem_id, 1 - (embedding &lt;=&gt; $1::halfvec) AS cosine_sim
FROM problem_embeddings
WHERE tenant_id = $2 AND problem_id &lt;&gt; $3
ORDER BY embedding &lt;=&gt; $1::halfvec
LIMIT 15;
COMMIT;

<span class="tok-comment">-- 3) Gate 3: Score Ledger + Idempotent Batch Flush log (10.3)</span>
CREATE TABLE score_events (
  event_id   BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  season_key TEXT NOT NULL,
  user_id    TEXT NOT NULL,
  problem_id TEXT NOT NULL,
  reason     TEXT NOT NULL,
  points     INT NOT NULL CHECK (points &gt; 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (season_key, user_id, problem_id, reason)
);
CREATE TABLE flush_batches (batch_id TEXT PRIMARY KEY, applied_at TIMESTAMPTZ NOT NULL DEFAULT now());</code></pre>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1 · Collect</span><span class="lz-t">HINCRBY views:{buf}:active</span><span class="lz-d">Incoming views hit Redis in memory (after SET NX EX anti-F5 dedup) without hammering PostgreSQL hot rows.</span></div>
  <div class="lz-step"><span class="lz-k">2 · Atomic Swap</span><span class="lz-t">RENAME → flushing:&lt;uuid&gt;</span><span class="lz-d">Use randomUUID() so restarts never collide; catch ERR no such key on idle cycles; same {buf} tag keeps RENAME atomic on Cluster.</span></div>
  <div class="lz-step"><span class="lz-k">3 · ACID Commit</span><span class="lz-t">INSERT flush_batches + Upsert</span><span class="lz-d">Record batch_id PRIMARY KEY and bulk-add counts in ONE DB transaction (compression factor ≈ writes/s × flush_interval).</span></div>
  <div class="lz-step"><span class="lz-k">4 · SCAN Recovery</span><span class="lz-t">SCAN flushing:* → DEL</span><span class="lz-d">On worker restart, discover orphaned keys with non-blocking SCAN, replay idempotently (changes === 0 → duplicate_skipped), then DEL safely.</span></div>
</div>

<p><strong>How to run the complete self-contained reference solution on your own machine</strong> (no hidden repo helper needed — <code>connectOrStartRedis</code> is built right into the file; you only need <code>npm i ioredis</code> and either local <code>redis-server</code> on PATH or a disposable Docker Redis container via <code>REDIS_URL</code>):</p>

<div class="callout danger"><p><strong>WARNING — Destructive <code>FLUSHALL</code> in Gate 3:</strong> Gate 3C calls <code>redis.flushall()</code> (wiping EVERY key in EVERY database) to simulate a Redis wipe and verify rebuild from SQLite. <strong>ONLY point <code>REDIS_URL</code> at a disposable Redis instance — NEVER use a dev, staging, or production Redis server that holds data.</strong> As a safety guard on both connection paths, <code>connectOrStartRedis</code> refuses to attach to an already-listening <code>SA_REDIS_PORT</code> and aborts before any write if <code>DBSIZE &gt; 0</code> (or any DB has keys in <code>INFO keyspace</code>), unless you explicitly set <code>SA_ALLOW_FLUSHALL=1</code> (e.g., when re-running against the same disposable container).</p></div>

<pre><code class="language-bash"><span class="tok-comment"># 1) One-time folder setup on your machine</span>
mkdir -p lab10 &amp;&amp; cd lab10
npm init -y &amp;&amp; npm i ioredis

<span class="tok-comment"># 2a) If redis-server is on your PATH, save the full script below as 02-loi-giai-tham-khao.mjs and run directly:</span>
node 02-loi-giai-tham-khao.mjs

<span class="tok-comment"># 2b) Or start a DISPOSABLE Redis manually (or via Docker) and pass REDIS_URL</span>
<span class="tok-comment">#     WARNING: ONLY point at a disposable Redis — NEVER dev/staging/production with data (calls FLUSHALL)!</span>
<span class="tok-comment">#     Safety guard stops if DBSIZE &gt; 0 unless you explicitly pass SA_ALLOW_FLUSHALL=1.</span>
<span class="tok-comment"># redis-server --port 18745 --bind 127.0.0.1 --save "" --appendonly no</span>
<span class="tok-comment"># docker run --rm -p 18745:6379 redis:7-alpine</span>
REDIS_URL=redis://127.0.0.1:18745 node 02-loi-giai-tham-khao.mjs

<span class="tok-comment"># 3) 2x stress profile (240k DAU, 30k phrases, 32k vectors, 16k LB users, 60k uniques, 2,400 views)</span>
SA_DAU=240000 SA_ITEMS=160000 SA_SYNC_OPS=360 SA_SYNC_FAIL_PCT=15 SA_BULK_SIZE=30 SA_CORPUS_SIZE=30000 SA_QUERY_RUNS=4000 SA_VEC_CATALOG=32000 SA_BOT_ACCOUNTS=180 SA_LB_USERS=16000 SA_UNIQUE_3D=60000 SA_TOTAL_VIEWS=2400 SA_BOT_F5_BURST=400 SA_REDIS_PORT=18746 node 02-loi-giai-tham-khao.mjs</code></pre>

<p>Here is the <strong>complete, self-contained <code>02-loi-giai-tham-khao.mjs</code></strong> (every gate verified live; copy-paste as-is to run locally):</p>

<pre><code class="language-javascript">// chay/sysd-10-4-lab/02-loi-giai-tham-khao.mjs
// LOI GIAI THAM KHAO LAB CHUONG 10 — SkillArena (skillarena.vn, VN DevQuest 2026)
// Tu chay doc lap: npm i ioredis  (Node 22.13+ chay node:sqlite khong can co)
// CANH BAO: Cua 3 goi redis.flushall() (xoa MOI khoa o MOI DB) de mo phong su co.
//   CHI tro REDIS_URL vao Redis dung-mot-lan, TUYET DOI KHONG dung Redis
//   dev/staging/production dang co du lieu!
//   Chot an toan: tu dong dung neu DBSIZE &gt; 0 (hoac DB khac co khoa) tru khi dat SA_ALLOW_FLUSHALL=1.
// Redis: dat REDIS_URL=redis://127.0.0.1:18745 neu da bat redis-server/Docker dung-mot-lan;
//        neu khong dat REDIS_URL, script tu goi redis-server tam tren cong trong SA_REDIS_PORT.

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import net from 'node:net';
import { spawn } from 'node:child_process';
import { createHash, randomUUID } from 'node:crypto';
import { performance } from 'node:perf_hooks';
import { DatabaseSync } from 'node:sqlite';
import Redis from 'ioredis';

const safetyTimer = setTimeout(() =&gt; { console.error('Qua 20s, tu thoat.'); process.exit(1); }, 20_000);
safetyTimer.unref();

const CFG = {
  dau: Number(process.env.SA_DAU ?? 120_000),
  searchesPerUserDay: Number(process.env.SA_SEARCHES_DAY ?? 4),
  peakMult: Number(process.env.SA_PEAK_MULT ?? 5),
  avgKeystrokes: Number(process.env.SA_AVG_KEYS ?? 12),
  debounceReq: Number(process.env.SA_DEBOUNCE_REQ ?? 3.2),
  prefixCachePct: Number(process.env.SA_PREFIX_CACHE_PCT ?? 70),
  catalogItems: Number(process.env.SA_ITEMS ?? 80_000),
  embedDim: Number(process.env.SA_EMBED_DIM ?? 1536),
  syncOps: Number(process.env.SA_SYNC_OPS ?? 180),
  syncFailPct: Number(process.env.SA_SYNC_FAIL_PCT ?? 10),
  bulkSize: Number(process.env.SA_BULK_SIZE ?? 20),
  corpusSize: Number(process.env.SA_CORPUS_SIZE ?? 15_000),
  topK: Number(process.env.SA_TOP_K ?? 5),
  queryRuns: Number(process.env.SA_QUERY_RUNS ?? 2_000),
  vecCatalog: Number(process.env.SA_VEC_CATALOG ?? 16_000),
  vecDim: Number(process.env.SA_VEC_DIM ?? 128),
  vecNlist: Number(process.env.SA_VEC_NLIST ?? 64),
  botAccounts: Number(process.env.SA_BOT_ACCOUNTS ?? 90),
  maxPerTrack: Number(process.env.SA_MAX_PER_TRACK ?? 2),
  minSupport: Number(process.env.SA_MIN_SUPPORT ?? 3),
  lbUsers: Number(process.env.SA_LB_USERS ?? 8_000),
  unique3d: Number(process.env.SA_UNIQUE_3D ?? 30_000),
  totalViews: Number(process.env.SA_TOTAL_VIEWS ?? 1_200),
  flushBatches: Number(process.env.SA_FLUSH_BATCHES ?? 4),
  botF5Burst: Number(process.env.SA_BOT_F5_BURST ?? 200),
  redisPort: Number(process.env.SA_REDIS_PORT ?? 18745),
};

const TIME_SCALE = 1_000_000;
const SEASON_END_SEC = 1_800_000_000;

function makeRng(seed = 20261207) {
  let s = seed &gt;&gt;&gt; 0;
  return () =&gt; { s = (Math.imul(1664525, s) + 1013904223) &gt;&gt;&gt; 0; return s / 4294967296; };
}
const fmt = (n, d = 1) =&gt; n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
const fmtInt = (n) =&gt; Math.round(n).toLocaleString('en-US');
function percentile(arr, p) {
  if (!arr.length) return 0;
  const s = [...arr].sort((a, b) =&gt; a - b);
  return s[Math.min(s.length - 1, Math.floor((p / 100) * s.length))];
}
function foldVi(str) {
  return str.normalize('NFC').toLowerCase().replace(/đ/g, 'd')
    .normalize('NFD').replace(/[&#92;u0300-&#92;u036f]/g, '')
    .replace(/[^a-z0-9&#92;s]/g, ' ').replace(/&#92;s+/g, ' ').trim();
}
function editDist1(a, b) {
  if (Math.abs(a.length - b.length) &gt; 1) return false;
  let i = 0, j = 0, edits = 0;
  while (i &lt; a.length &amp;&amp; j &lt; b.length) {
    if (a[i] === b[j]) { i++; j++; }
    else {
      if (++edits &gt; 1) return false;
      if (a.length &gt; b.length) i++;
      else if (b.length &gt; a.length) j++;
      else { i++; j++; }
    }
  }
  return edits + (i &lt; a.length || j &lt; b.length ? 1 : 0) &lt;= 1;
}
function computeComposite(points, tsSec) {
  const bonus = Math.max(0, Math.min(TIME_SCALE - 1, SEASON_END_SEC - tsSec));
  return points * TIME_SCALE + bonus;
}

// Chot an toan TRUOC moi lenh ghi: tu choi chay neu Redis dang co du lieu (tranh FLUSHALL nham)
async function assertDisposableRedis(redis) {
  if (process.env.SA_ALLOW_FLUSHALL === '1') return;
  const dbSize = Number(await redis.dbsize());
  const keyspace = await redis.info('keyspace');
  const hasAnyDbKeys = /^db&#92;d+:keys=[1-9]/m.test(keyspace);
  if (dbSize &gt; 0 || hasAnyDbKeys) {
    const detail = dbSize &gt; 0 ? &#96;DBSIZE=&#36;{dbSize}&#96; : 'DBSIZE=0, DB khac co khoa';
    throw new Error(
      &#96;AN TOAN: Redis dang co du lieu (&#36;{detail}). Script nay goi FLUSHALL nen TU CHOI chay! &#96; +
      'CHI tro vao Redis dung-mot-lan, TUYET DOI KHONG dung Redis dev/staging/production. ' +
      'Neu CHAC CHAN la Redis tam, dat SA_ALLOW_FLUSHALL=1.'
    );
  }
}

// Helper bat redis-server tam (hoac dung REDIS_URL dung-mot-lan) — khong can tep ben ngoai
// Kiem tra cong trong + DBSIZE === 0 truoc moi lenh ghi, ap dung cho CA HAI duong ket noi.
async function connectOrStartRedis(port) {
  let redis, cleanup;
  if (process.env.REDIS_URL) {
    redis = new Redis(process.env.REDIS_URL, { maxRetriesPerRequest: 2 });
    cleanup = async () =&gt; { try { redis.disconnect(); } catch {} };
  } else {
    const busy = await new Promise((res) =&gt; {
      const s = net.connect(port, '127.0.0.1', () =&gt; { s.destroy(); res(true); });
      s.on('error', () =&gt; res(false));
    });
    if (busy) {
      throw new Error(
        &#96;AN TOAN: Cong 127.0.0.1:&#36;{port} da co tien trinh nghe — tu choi noi vao Redis co san de tranh FLUSHALL nham. &#96; +
        'Hay doi SA_REDIS_PORT sang cong trong, hoac chi tro REDIS_URL vao Redis dung-mot-lan.'
      );
    }
    const proc = spawn(
      'redis-server',
      ['--port', String(port), '--bind', '127.0.0.1', '--save', '', '--appendonly', 'no', '--protected-mode', 'yes'],
      { stdio: ['ignore', 'pipe', 'pipe'] }
    );
    let errLog = '';
    proc.stderr.on('data', (d) =&gt; (errLog += d));
    const deadline = Date.now() + 5_000;
    for (;;) {
      const ok = await new Promise((res) =&gt; {
        const s = net.connect(port, '127.0.0.1', () =&gt; { s.destroy(); res(true); });
        s.on('error', (e) =&gt; res(e.code));
      });
      if (ok === true) break;
      if (proc.exitCode !== null || Date.now() &gt; deadline) {
        proc.kill();
        throw new Error(&#96;Khong bat duoc redis-server cong &#36;{port}: &#36;{errLog.slice(-300)}&#96;);
      }
      await new Promise((r) =&gt; setTimeout(r, 50));
    }
    redis = new Redis({ host: '127.0.0.1', port, maxRetriesPerRequest: 2 });
    cleanup = async () =&gt; {
      try { redis.disconnect(); } catch {}
      await new Promise((r) =&gt; { if (proc.exitCode !== null) return r(); proc.once('exit', r); proc.kill('SIGTERM'); });
    };
  }
  try {
    await assertDisposableRedis(redis);
  } catch (err) {
    await cleanup();
    throw err;
  }
  return { redis, cleanup };
}

// Quet khoa bang SCAN (KHONG bao gio dung KEYS * ngoai production)
async function scanKeys(redis, pattern) {
  let cursor = '0';
  const found = [];
  do {
    const [next, keys] = await redis.scan(cursor, 'MATCH', pattern, 'COUNT', 100);
    cursor = next;
    found.push(...keys);
  } while (cursor !== '0');
  return found;
}

const ADD_SCORE_LUA = &#96;
local newPts = redis.call('HINCRBY', KEYS[2], ARGV[1], tonumber(ARGV[2]))
local bonus = tonumber(ARGV[4]) - tonumber(ARGV[3])
if bonus &lt; 0 then bonus = 0 end
if bonus &gt;= tonumber(ARGV[5]) then bonus = tonumber(ARGV[5]) - 1 end
local composite = newPts * tonumber(ARGV[5]) + bonus
redis.call('ZADD', KEYS[1], composite, ARGV[1])
return { newPts, tostring(composite), redis.call('ZREVRANK', KEYS[1], ARGV[1]) }
&#96;;

console.log('=== SKILLARENA (skillarena.vn) — LOI GIAI THAM KHAO LAB 10 (3 CUA XAC MINH) ===');
console.log(
  &#96;Cau hinh: DAU=&#36;{fmtInt(CFG.dau)} | corpus=&#36;{fmtInt(CFG.corpusSize)} | vecs=&#36;{fmtInt(CFG.vecCatalog)}x&#36;{CFG.vecDim}d | lbUsers=&#36;{fmtInt(CFG.lbUsers)} | unique3d=&#36;{fmtInt(CFG.unique3d)}&#96;
);

// ============================================================================
// CUA 1 (10.1): Outbox + Bulk + version guard + Alias Swap that + Typeahead
// ============================================================================
function runGate1() {
  const peakSearchQps = ((CFG.dau * CFG.searchesPerUserDay) / 86_400) * CFG.peakMult;
  const rawKeyQps = peakSearchQps * CFG.avgKeystrokes;
  const originTypeaheadQps = peakSearchQps * CFG.debounceReq * (1 - CFG.prefixCachePct / 100);
  const qpsReduction = rawKeyQps / originTypeaheadQps;

  const db = new DatabaseSync(':memory:');
  db.exec(&#96;
    CREATE TABLE problems (
      problem_id TEXT PRIMARY KEY, title TEXT NOT NULL, difficulty TEXT NOT NULL,
      deleted INTEGER NOT NULL DEFAULT 0, version INTEGER NOT NULL DEFAULT 1
    );
    CREATE TABLE search_outbox (
      event_id INTEGER PRIMARY KEY AUTOINCREMENT, problem_id TEXT NOT NULL,
      op TEXT NOT NULL, version INTEGER NOT NULL, payload TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'PENDING'
    );
  &#96;);
  const insProb = db.prepare('INSERT INTO problems(problem_id, title, difficulty, deleted, version) VALUES (?, ?, ?, 0, 1)');
  const updProb = db.prepare('UPDATE problems SET difficulty = ?, version = version + 1 WHERE problem_id = ?');
  const delProb = db.prepare('UPDATE problems SET deleted = 1, version = version + 1 WHERE problem_id = ?');
  const getProb = db.prepare('SELECT problem_id, title, difficulty, deleted, version FROM problems WHERE problem_id = ?');
  const insOutbox = db.prepare('INSERT INTO search_outbox(problem_id, op, version, payload) VALUES (?, ?, ?, ?)');

  const rng = makeRng(10101);
  const createdIds = [];
  const pool = [
    'Quy hoạch động trên cây nhị phân',
    'Tối ưu đường đi ngắn nhất Dijkstra',
    'Thiết kế Redis Lua chống tranh chấp',
    'Chỉ mục B-tree và GIN trong PostgreSQL',
    'Kiểm thử tải k6 cho API Node.js',
  ];
  for (let i = 1; i &lt;= CFG.syncOps; i++) {
    const roll = rng();
    db.exec('BEGIN IMMEDIATE');
    if (createdIds.length &lt; 30 || roll &lt; 0.5) {
      const id = &#96;PRB-&#36;{String(createdIds.length + 1).padStart(4, '0')}&#96;;
      const title = &#96;&#36;{pool[createdIds.length % pool.length]} #&#36;{createdIds.length + 1}&#96;;
      const diff = i % 2 === 0 ? 'MEDIUM' : 'EASY';
      insProb.run(id, title, diff);
      insOutbox.run(id, 'UPSERT', 1, JSON.stringify({ title, difficulty: diff }));
      createdIds.push(id);
    } else if (roll &lt; 0.8) {
      const cur = getProb.get(createdIds[Math.floor(rng() * createdIds.length)]);
      if (cur &amp;&amp; cur.deleted === 0) {
        const nextDiff = cur.difficulty === 'HARD' ? 'MEDIUM' : 'HARD';
        updProb.run(nextDiff, cur.problem_id);
        insOutbox.run(cur.problem_id, 'UPSERT', cur.version + 1, JSON.stringify({ title: cur.title, difficulty: nextDiff }));
      }
    } else {
      const cur = getProb.get(createdIds[Math.floor(rng() * createdIds.length)]);
      if (cur &amp;&amp; cur.deleted === 0) {
        delProb.run(cur.problem_id);
        insOutbox.run(cur.problem_id, 'DELETE', cur.version + 1, JSON.stringify({ deleted: true }));
      }
    }
    db.exec('COMMIT');
  }

  // Hai chi muc vat ly + con tro bi danh that (liveReadAlias)
  const indices = {
    problems_v1: { docs: new Map(), tombs: new Map(), fold: false },
    problems_v2: { docs: new Map(), tombs: new Map(), fold: true },
  };
  let liveReadAlias = 'problems_v1';
  const searchViaAlias = (q) =&gt; [...indices[liveReadAlias].docs.values()].filter((d) =&gt; d.titleFold.includes(q)).length;

  function applyDoc(target, ev) {
    const curVer = Math.max(target.docs.get(ev.problem_id)?.version ?? 0, target.tombs.get(ev.problem_id) ?? 0);
    if (ev.version &lt; curVer) return 'IGNORED_STALE';
    if (ev.op === 'DELETE') { target.docs.delete(ev.problem_id); target.tombs.set(ev.problem_id, ev.version); return 'DELETED'; }
    const p = JSON.parse(ev.payload);
    target.docs.set(ev.problem_id, {
      title: p.title, titleFold: target.fold ? foldVi(p.title) : p.title.toLowerCase(),
      difficulty: p.difficulty, version: ev.version,
    });
    return 'INDEXED';
  }

  const pickPending = db.prepare(&#96;SELECT * FROM search_outbox WHERE status = 'PENDING' ORDER BY event_id ASC LIMIT ?&#96;);
  const markDone = db.prepare(&#96;UPDATE search_outbox SET status = 'DONE' WHERE event_id = ?&#96;);
  let bulkCalls = 0, bulkRetries = 0, failRoll = 0;
  for (;;) {
    const batch = pickPending.all(CFG.bulkSize);
    if (!batch.length) break;
    bulkCalls++; failRoll++;
    const failEvery = Math.max(3, Math.floor(45 / Math.max(1, CFG.syncFailPct)));
    if (failRoll % failEvery === 0 &amp;&amp; bulkRetries &lt; 4) { bulkRetries++; continue; }
    for (const ev of batch) { applyDoc(indices.problems_v1, ev); markDone.run(ev.event_id); }
  }

  const sampleHigh = [...indices.problems_v1.docs.entries()].find(([, d]) =&gt; d.version &gt;= 2);
  const staleRes = sampleHigh
    ? applyDoc(indices.problems_v1, { problem_id: sampleHigh[0], op: 'UPSERT', version: 1, payload: '{"title":"STALE","difficulty":"EASY"}' })
    : 'IGNORED_STALE';

  // Alias Swap that: backfill v2 theo dot + chen 2 INSERT, 2 UPDATE, 1 DELETE GIUA luc backfill!
  const hitsBeforeFlip = searchViaAlias('quy hoach'); // doc qua liveReadAlias === 'problems_v1' -&gt; 0
  const hwm = db.prepare('SELECT MAX(event_id) AS m FROM search_outbox').get().m;
  const snapshot = db.prepare('SELECT problem_id, title, difficulty, version FROM problems WHERE deleted = 0 ORDER BY problem_id').all();
  const mid = Math.floor(snapshot.length / 2);

  // Nua dau backfill
  for (let i = 0; i &lt; mid; i++) {
    const r = snapshot[i];
    applyDoc(indices.problems_v2, { problem_id: r.problem_id, op: 'UPSERT', version: r.version, payload: JSON.stringify({ title: r.title, difficulty: r.difficulty }) });
  }

  // Bien dong song GIUA luc backfill: 2 INSERT + 2 UPDATE (tren dong da/chua copy) + 1 DELETE (tren dong da copy!)
  const updTarget1 = snapshot[0];
  const updTarget2 = snapshot[snapshot.length - 1];
  const delTarget = snapshot[1];
  db.exec('BEGIN IMMEDIATE');
  for (let k = 1; k &lt;= 2; k++) {
    const id = &#96;PRB-LIVE-&#36;{k}&#96;, title = &#96;Quy hoạch động nâng cao trực tuyến #&#36;{k}&#96;;
    insProb.run(id, title, 'HARD');
    insOutbox.run(id, 'UPSERT', 1, JSON.stringify({ title, difficulty: 'HARD' }));
  }
  for (const tgt of [updTarget1, updTarget2]) {
    const nextDiff = tgt.difficulty === 'HARD' ? 'EASY' : 'HARD';
    updProb.run(nextDiff, tgt.problem_id);
    insOutbox.run(tgt.problem_id, 'UPSERT', tgt.version + 1, JSON.stringify({ title: tgt.title, difficulty: nextDiff }));
  }
  delProb.run(delTarget.problem_id);
  insOutbox.run(delTarget.problem_id, 'DELETE', delTarget.version + 1, JSON.stringify({ deleted: true }));
  db.exec('COMMIT');

  // Nua sau backfill (chot version ngan snapshot cu ghi de su kien moi)
  for (let i = mid; i &lt; snapshot.length; i++) {
    const r = snapshot[i];
    applyDoc(indices.problems_v2, { problem_id: r.problem_id, op: 'UPSERT', version: r.version, payload: JSON.stringify({ title: r.title, difficulty: r.difficulty }) });
  }

  // Duoi duoi (2 INSERT + 2 UPDATE + 1 DELETE) vao CA v1 (rollback) LAN v2
  const tailEvents = db.prepare('SELECT * FROM search_outbox WHERE event_id &gt; ? ORDER BY event_id ASC').all(hwm);
  for (const ev of tailEvents) {
    applyDoc(indices.problems_v1, ev);
    applyDoc(indices.problems_v2, ev);
    markDone.run(ev.event_id);
  }

  // Lat con tro bi danh that: problems_v1 -&gt; problems_v2
  liveReadAlias = 'problems_v2';
  const hitsAfterFlip = searchViaAlias('quy hoach');

  const finalDbMap = new Map(db.prepare('SELECT problem_id, difficulty, version FROM problems WHERE deleted = 0').all().map((r) =&gt; [r.problem_id, r]));
  const countDrift = (docMap) =&gt; {
    let d = 0;
    for (const [id, r] of finalDbMap) { const x = docMap.get(id); if (!x || x.difficulty !== r.difficulty || x.version !== r.version) d++; }
    for (const id of docMap.keys()) if (!finalDbMap.has(id)) d++;
    return d;
  };
  const driftV1 = countDrift(indices.problems_v1.docs);
  const driftV2 = countDrift(indices.problems_v2.docs);
  db.close();

  // 1C: Typeahead — Linear vs Trie Top-K vs Edge N-gram (khong cat tran truoc AND)
  const seeds = [
    ['Bài tập quy hoạch động trên cây', 980], ['Khóa học tối ưu đường đi Dijkstra', 950],
    ['Thiết kế Redis Lua cho rate limiter', 920], ['Hướng dẫn kiểm thử tải k6 thực chiến', 910],
    ['Bài tập đồ thị DFS BFS nâng cao', 890], ['Chỉ mục B-tree và GIN PostgreSQL', 870],
    ['Thuật toán quy hoạch động balo 0-1', 860], ['Luyện phỏng vấn Redis Lua atomic', 850],
    ['Đường đi ngắn nhất Dijkstra heap', 840], ['Thực hành k6 đo p99 hệ thống web', 830],
  ];
  const corpus = seeds.map(([text, score], id) =&gt; ({ id, text, fold: foldVi(text), score }));
  const topics = ['thuat toan', 'co so du lieu', 'mang may tinh', 'he dieu hanh', 'kiem thu', 'bao mat', 'docker', 'nginx', 'typescript', 'spring boot'];
  const verbs = ['bai tap', 'thuc hanh', 'toi uu', 'thiet ke', 'phan tich', 'xay dung', 'on tap', 'lab'];
  const rngC = makeRng(10103);
  for (let i = seeds.length; i &lt; CFG.corpusSize; i++) {
    const txt = &#96;&#36;{verbs[i % verbs.length]} &#36;{topics[Math.floor(rngC() * topics.length)]} muc &#36;{i}&#96;;
    corpus.push({ id: i, text: txt, fold: txt, score: 100 + (i % 700) });
  }
  const byScore = [...corpus].sort((a, b) =&gt; b.score - a.score);

  const tT0 = performance.now();
  const trieRoot = { ch: new Map(), top: [] };
  let trieNodes = 1;
  for (const item of byScore) {
    let n = trieRoot;
    for (const c of item.fold.slice(0, 32)) {
      if (!n.ch.has(c)) { n.ch.set(c, { ch: new Map(), top: [] }); trieNodes++; }
      n = n.ch.get(c);
      if (n.top.length &lt; CFG.topK) n.top.push(item.id);
    }
  }
  const trieBuildMs = performance.now() - tT0;

  const tN0 = performance.now();
  const ngramIdx = new Map(), vocabSet = new Set();
  let totalPostings = 0;
  for (const item of byScore) {
    const seen = new Set();
    for (const tok of item.fold.split(' ')) {
      if (tok.length &gt;= 4) vocabSet.add(tok);
      for (let len = 2; len &lt;= Math.min(tok.length, 10); len++) {
        const g = tok.slice(0, len);
        if (seen.has(g)) continue;
        seen.add(g);
        if (!ngramIdx.has(g)) ngramIdx.set(g, []);
        ngramIdx.get(g).push(item.id);
        totalPostings++;
      }
    }
  }
  const vocabList = [...vocabSet];
  const ngramBuildMs = performance.now() - tN0;

  const guardInput = (raw) =&gt; {
    if (raw.includes('*')) return { ok: false, code: 'WILDCARD_REJECTED' };
    const f = foldVi(raw.length &gt; 64 ? raw.slice(0, 64) : raw);
    if (f.length &lt; 2) return { ok: false, code: 'TOO_SHORT_MIN_2' };
    return { ok: true, q: f, clamped: raw.length &gt; 64 };
  };
  const queryLinear = (q) =&gt; {
    const toks = q.split(' '), out = [];
    for (const item of byScore) {
      if (toks.every((t) =&gt; item.fold.includes(t))) { out.push(item.id); if (out.length &gt;= CFG.topK) break; }
    }
    return out;
  };
  const queryTrie = (q) =&gt; {
    let n = trieRoot;
    for (const c of q) { n = n.ch.get(c); if (!n) return []; }
    return n.top;
  };
  const queryNgram = (q, allowTypo = true) =&gt; {
    const toks = q.split(' ').filter((t) =&gt; t.length &gt;= 2);
    if (!toks.length) return [];
    const lists = [];
    for (const tok of toks) {
      let post = ngramIdx.get(tok.slice(0, 10));
      if (!post &amp;&amp; allowTypo &amp;&amp; tok.length &gt;= 4) {
        const fix = vocabList.find((w) =&gt; editDist1(w, tok));
        if (fix) post = ngramIdx.get(fix.slice(0, 10));
      }
      if (!post) return [];
      lists.push(post);
    }
    if (lists.length === 1) return lists[0].slice(0, CFG.topK);
    lists.sort((a, b) =&gt; a.length - b.length);
    const sets = lists.slice(1).map((l) =&gt; new Set(l));
    const out = [];
    for (const id of lists[0]) {
      if (sets.every((s) =&gt; s.has(id))) { out.push(id); if (out.length &gt;= CFG.topK) break; }
    }
    return out;
  };

  const qs = ['bai tap', 'quy hoach', 'dijkstra', 'redis lua', 'k6'];
  const linUs = [], trieUs = [], ngUs = [];
  for (let i = 0; i &lt; CFG.queryRuns; i++) {
    const q = qs[i % qs.length];
    let t = performance.now(); queryLinear(q); linUs.push((performance.now() - t) * 1000);
    t = performance.now(); queryTrie(q); trieUs.push((performance.now() - t) * 1000);
    t = performance.now(); queryNgram(q, false); ngUs.push((performance.now() - t) * 1000);
  }
  const hitsTrieMid = queryTrie('quy hoach').length;
  const hitsNgramMid = queryNgram('quy hoach').length;
  const hitsNgramMulti = queryNgram('redis lua').length;
  const hitsTypo = queryNgram('dijktra', true).length;
  const gShort = guardInput('a').code;
  const gWild = guardInput('*redis*lua*').code;
  const gLong = guardInput('a'.repeat(120)).clamped ? 'CLAMPED_64' : 'FAIL';

  const pass =
    driftV1 === 0 &amp;&amp; driftV2 === 0 &amp;&amp; staleRes === 'IGNORED_STALE' &amp;&amp;
    liveReadAlias === 'problems_v2' &amp;&amp; hitsBeforeFlip === 0 &amp;&amp; hitsAfterFlip &gt; 0 &amp;&amp;
    hitsTrieMid === 0 &amp;&amp; hitsNgramMid &gt;= 2 &amp;&amp; hitsNgramMulti &gt;= 2 &amp;&amp; hitsTypo &gt;= 2 &amp;&amp;
    gShort === 'TOO_SHORT_MIN_2' &amp;&amp; gWild === 'WILDCARD_REJECTED' &amp;&amp; gLong === 'CLAMPED_64';

  console.log('&#92;n[CUA 1 · 10.1] Dong bo Outbox + Bulk + Alias Swap &amp; Typeahead Viet-Anh');
  console.log(
    &#96;  1A Uoc luong tai Typeahead: go tho=&#36;{fmt(rawKeyQps)} req/s -&gt; debounce (&#36;{CFG.debounceReq} req) + cache &#36;{CFG.prefixCachePct}% = &#36;{fmt(originTypeaheadQps)} req/s ve goc (uoc tinh giam &#36;{fmt(qpsReduction)}x)&#96;
  );
  console.log(
    &#96;  1B Outbox+Bulk (&#36;{CFG.syncOps} ops): &#36;{bulkCalls} luot bulk (&#36;{bulkRetries} retry) | Version guard=&#36;{staleRes} | Alias &#36;{liveReadAlias} ("quy hoach"): &#36;{hitsBeforeFlip} -&gt; &#36;{hitsAfterFlip} kq | Duoi=&#36;{tailEvents.length} (2 INS, 2 UPD, 1 DEL) | DB=&#36;{finalDbMap.size} | v1=&#36;{indices.problems_v1.docs.size} (lech=&#36;{driftV1}) | v2=&#36;{indices.problems_v2.docs.size} (lech=&#36;{driftV2})&#96;
  );
  console.log(
    &#96;  1C Build (&#36;{fmtInt(CFG.corpusSize)} cum): Trie=&#36;{fmt(trieBuildMs)}ms (&#36;{fmtInt(trieNodes)} nut) | Edge N-gram=&#36;{fmt(ngramBuildMs)}ms (&#36;{fmtInt(ngramIdx.size)} gram, &#36;{fmtInt(totalPostings)} posting day du)&#96;
  );
  console.log(
    &#96;  1C Do tre p99 (&#36;{fmtInt(CFG.queryRuns)} truy van, 1 lan chay): Linear=&#36;{fmt(percentile(linUs, 99))}us | Trie=&#36;{fmt(percentile(trieUs, 99))}us | Edge N-gram=&#36;{fmt(percentile(ngUs, 99))}us&#96;
  );
  console.log(
    &#96;  1C Kiem chung: "quy hoach" Trie=&#36;{hitsTrieMid} vs EdgeNgram=&#36;{hitsNgramMid} | "redis lua"=&#36;{hitsNgramMulti} | Typo "dijktra"=&#36;{hitsTypo} | Guard: short=&#36;{gShort}, wild=&#36;{gWild}, long=&#36;{gLong}&#96;
  );
  console.log(&#96;  =&gt; TRANG THAI CUA 1: &#36;{pass ? 'PASS' : 'FAIL'}&#96;);
  return { pass, driftV2 };
}

// ============================================================================
// CUA 2 (10.2): Pipeline Goi y 3 tang, Chong Shilling &amp; Vector IVF / Pre-Filter
// ============================================================================
function runGate2() {
  const recPeakQps = ((CFG.dau * 6) / 86_400) * CFG.peakMult;
  const onlineBruteMflops = (recPeakQps * CFG.catalogItems * CFG.embedDim * 2) / 1e6;
  const precomputeCmps = recPeakQps * 0.3 * 30;
  const f32Mb = (CFG.catalogItems * CFG.embedDim * 4) / (1024 * 1024);
  const f16Mb = f32Mb / 2, hnswF16Mb = f16Mb * 1.6;
  const fullEmbedUsd = ((CFG.catalogItems * 500 * 30) / 1e6) * 0.02;
  const hashGateUsd = ((CFG.catalogItems * 0.08 * 500) / 1e6) * 0.02;

  const db = new DatabaseSync(':memory:');
  db.exec(&#96;
    CREATE TABLE items (item_id TEXT PRIMARY KEY, track TEXT, topic_group TEXT, content TEXT, content_hash TEXT, archived INTEGER DEFAULT 0);
    CREATE TABLE events (user_id TEXT, item_id TEXT, dwell_sec INTEGER);
    CREATE TABLE item_neighbors (version TEXT, source_id TEXT, target_id TEXT, score REAL, PRIMARY KEY (version, source_id, target_id));
    CREATE TABLE serving_pointers (key TEXT PRIMARY KEY, active_version TEXT);
    INSERT INTO serving_pointers VALUES ('similar_items', 'v1');
  &#96;);
  const seedItems = [
    ['DSA-01', 'dsa', 'dp', 'Quy hoach dong co ban'], ['DSA-02', 'dsa', 'dp', 'Quy hoach dong tren cay'],
    ['DSA-03', 'dsa', 'graph', 'Duong di ngan nhat Dijkstra'], ['DSA-04', 'dsa', 'graph', 'Cay khung nho nhat Kruskal'],
    ['SQL-01', 'sql', 'index', 'Chi muc B-tree PostgreSQL'], ['SQL-02', 'sql', 'index', 'Full-text search GIN PostgreSQL'],
    ['SQL-03', 'sql', 'lock', 'Khoa dong FOR UPDATE SKIP LOCKED'], ['RD-01', 'redis', 'cache', 'Cache-Aside va chong giam dap'],
    ['RD-02', 'redis', 'zset', 'Sorted Set bang xep hang 53-bit'], ['RD-03', 'redis', 'hll', 'HyperLogLog 12KB va PFMERGE'],
    ['SYS-01', 'sysd', 'search', 'Dong bo chi muc Outbox va Alias'], ['SYS-02', 'sysd', 'rec', 'Pipeline goi y 3 tang va Vector'],
    ['BE-01', 'backend', 'api', 'Idempotency key cho API Node.js'], ['PRB-SPAM', 'spam', 'spam', 'Bai rac mua tuong tac'],
    ['PRB-OLD', 'dsa', 'dp', 'Bai cu da luu tru (archived)'], ['PRB-NEW', 'sysd', 'index', 'Bai moi vua dang (0 tuong tac)'],
  ];
  const prevHashes = new Map();
  const insItem = db.prepare('INSERT INTO items VALUES (?, ?, ?, ?, ?, ?)');
  for (const [id, tr, grp, txt] of seedItems) {
    const h = createHash('sha256').update(txt).digest('hex').slice(0, 12);
    insItem.run(id, tr, grp, txt, h, id === 'PRB-OLD' ? 1 : 0);
    prevHashes.set(id, id === 'SQL-01' || id === 'SYS-01' ? 'old_hash_000' : h);
  }
  let reembedded = 0, hashSkipped = 0;
  for (const r of db.prepare('SELECT item_id, content_hash FROM items WHERE archived = 0').all()) {
    if (prevHashes.get(r.item_id) !== r.content_hash) reembedded++; else hashSkipped++;
  }

  const insEv = db.prepare('INSERT INTO events VALUES (?, ?, ?)');
  const sessions = [
    ['SQL-01', 'SQL-02', 'SQL-03', 'SYS-01', 'RD-01', 'BE-01', 'RD-02'],
    ['SQL-01', 'SQL-02', 'SYS-01', 'SYS-02', 'RD-01', 'RD-03'],
    ['DSA-01', 'DSA-02', 'DSA-03', 'DSA-04', 'SQL-01'],
    ['RD-01', 'RD-02', 'RD-03', 'SYS-01', 'SYS-02', 'BE-01'],
  ];
  for (let u = 1; u &lt;= 120; u++) for (const id of sessions[u % sessions.length]) insEv.run(&#96;user_&#36;{u}&#96;, id, 180 + (u % 120));
  for (let b = 1; b &lt;= CFG.botAccounts; b++) { insEv.run(&#96;bot_&#36;{b}&#96;, 'SQL-01', 3); insEv.run(&#96;bot_&#36;{b}&#96;, 'PRB-SPAM', 3); }

  const activeItems = db.prepare('SELECT * FROM items WHERE archived = 0').all();
  const activeMap = new Map(activeItems.map((r) =&gt; [r.item_id, r]));
  // Diem vector gia lap theo luat (khong goi API embedding that)
  const vecSimMock = (a, b) =&gt; {
    if (a.topic_group === b.topic_group) return 0.90;
    if (a.track === b.track) return 0.72;
    if ((a.track === 'sql' &amp;&amp; b.track === 'sysd') || (a.track === 'sysd' &amp;&amp; b.track === 'sql')) return 0.68;
    if ((a.track === 'redis' &amp;&amp; b.track === 'sysd') || (a.track === 'sysd' &amp;&amp; b.track === 'redis')) return 0.66;
    return (a.track === 'spam' || b.track === 'spam') ? 0.08 : 0.35;
  };

  function buildNeighbors(version, minDwellSec, minSupport) {
    db.prepare('DELETE FROM item_neighbors WHERE version = ?').run(version);
    const userItems = new Map(), itemCount = new Map(), pairCount = new Map();
    for (const r of db.prepare('SELECT DISTINCT user_id, item_id FROM events WHERE dwell_sec &gt;= ?').all(minDwellSec)) {
      if (!activeMap.has(r.item_id)) continue;
      if (!userItems.has(r.user_id)) userItems.set(r.user_id, []);
      userItems.get(r.user_id).push(r.item_id);
      itemCount.set(r.item_id, (itemCount.get(r.item_id) ?? 0) + 1);
    }
    for (const list of userItems.values()) {
      for (let i = 0; i &lt; list.length; i++) for (let j = 0; j &lt; list.length; j++) if (i !== j) {
        const k = &#96;&#36;{list[i]}|&#36;{list[j]}&#96;; pairCount.set(k, (pairCount.get(k) ?? 0) + 1);
      }
    }
    const insN = db.prepare('INSERT INTO item_neighbors VALUES (?, ?, ?, ?)');
    let warmWithCo = 0, warmTotal = 0; const allScores = [];
    for (const src of activeItems) {
      const nA = itemCount.get(src.item_id) ?? 0;
      const isWarm = nA &gt;= minSupport &amp;&amp; src.item_id !== 'PRB-SPAM';
      if (isWarm) warmTotal++;
      let hasCo = false; const cands = [];
      for (const tgt of activeItems) {
        if (tgt.item_id === src.item_id) continue;
        const pw = pairCount.get(&#96;&#36;{src.item_id}|&#36;{tgt.item_id}&#96;) ?? 0, nB = itemCount.get(tgt.item_id) ?? 0;
        let co = 0;
        if (pw &gt;= minSupport &amp;&amp; nA &gt; 0 &amp;&amp; nB &gt; 0) { co = (pw / Math.sqrt(nA * nB)) * (pw / (pw + 5)); hasCo = true; }
        const vs = vecSimMock(src, tgt);
        cands.push({ id: tgt.item_id, score: co &gt; 0 ? 0.65 * co + 0.35 * vs : 0.35 * vs });
      }
      if (isWarm &amp;&amp; hasCo) warmWithCo++;
      cands.sort((a, b) =&gt; b.score - a.score);
      for (const c of cands.slice(0, 15)) { insN.run(version, src.item_id, c.id, Number(c.score.toFixed(4))); allScores.push(c.score); }
    }
    const warmCoPct = warmTotal ? (warmWithCo / warmTotal) * 100 : 0;
    const spread = allScores.length ? Math.max(...allScores) - Math.min(...allScores) : 0;
    const archivedLeaks = db.prepare('SELECT COUNT(*) AS c FROM item_neighbors n JOIN items i ON i.item_id = n.target_id WHERE n.version = ? AND i.archived = 1').get(version).c;
    return { gateOk: warmCoPct &gt;= 80 &amp;&amp; archivedLeaks === 0 &amp;&amp; spread &gt;= 0.05, warmCoPct, archivedLeaks };
  }

  buildNeighbors('v_undefended', 0, CFG.minSupport);
  const spamRankUndef = db.prepare(&#96;SELECT target_id FROM item_neighbors WHERE version='v_undefended' AND source_id='SQL-01' ORDER BY score DESC LIMIT 5&#96;).all().map((r) =&gt; r.target_id).indexOf('PRB-SPAM') + 1;
  const failGate = buildNeighbors('v_bad', 60, 999);
  const ptrAfterFail = db.prepare(&#96;SELECT active_version FROM serving_pointers WHERE key='similar_items'&#96;).get().active_version;

  const botFiltered = db.prepare('SELECT COUNT(*) AS c FROM events WHERE dwell_sec &lt; 60').get().c;
  const passGate = buildNeighbors('v2', 60, CFG.minSupport);
  if (passGate.gateOk) db.prepare(&#96;UPDATE serving_pointers SET active_version='v2' WHERE key='similar_items'&#96;).run();
  const ptrAfterPass = db.prepare(&#96;SELECT active_version FROM serving_pointers WHERE key='similar_items'&#96;).get().active_version;

  const defTop5 = db.prepare(&#96;SELECT target_id FROM item_neighbors WHERE version='v2' AND source_id='SQL-01' ORDER BY score DESC LIMIT 5&#96;).all().map((r) =&gt; r.target_id);
  const spamRankDef = defTop5.indexOf('PRB-SPAM') + 1;
  const solved = new Set(defTop5.slice(0, 3));
  const naiveAfterFilter = defTop5.filter((id) =&gt; !solved.has(id)).length;
  const trackCount = new Map(), diverseTop5 = [];
  for (const r of db.prepare(&#96;SELECT target_id FROM item_neighbors WHERE version='v2' AND source_id='SQL-01' ORDER BY score DESC LIMIT 15&#96;).all()) {
    if (solved.has(r.target_id)) continue;
    const tr = activeMap.get(r.target_id).track;
    if ((trackCount.get(tr) ?? 0) &gt;= CFG.maxPerTrack) continue;
    trackCount.set(tr, (trackCount.get(tr) ?? 0) + 1);
    diverseTop5.push(r.target_id);
    if (diverseTop5.length &gt;= 5) break;
  }
  const coldTop3 = db.prepare(&#96;SELECT target_id FROM item_neighbors WHERE version='v2' AND source_id='PRB-NEW' ORDER BY score DESC LIMIT 3&#96;).all().map((r) =&gt; r.target_id);
  db.close();

  // 2C: Minh hoa cosine 8d gia lap + IVF vs Exact + Mo phong Post-Filter(ef=40) vs Pre-Filter
  const dot = (a, b) =&gt; { let s = 0; for (let i = 0; i &lt; a.length; i++) s += a[i] * b[i]; return s; };
  const norm = (v) =&gt; { const m = Math.sqrt(dot(v, v)) || 1; return Float32Array.from(v, (x) =&gt; x / m); };
  // Hai vector 8 chieu gia lap (minh hoa phep tinh cosine, KHONG thay the model embedding that)
  const mockCosine8d = dot(norm([0.92, 0.85, 0.10, 0.05, 0.78, 0.12, 0.04, 0.09]), norm([0.90, 0.88, 0.08, 0.06, 0.80, 0.10, 0.05, 0.08]));

  const N = CFG.vecCatalog, D = CFG.vecDim, K = CFG.vecNlist, rngV = makeRng(2026102);
  const centroids = Array.from({ length: K }, () =&gt; norm(Array.from({ length: D }, () =&gt; rngV() * 2 - 1)));
  const vecs = new Float32Array(N * D), tenants = new Uint8Array(N), buckets = Array.from({ length: K }, () =&gt; []), tenantIds = [];
  for (let i = 0; i &lt; N; i++) {
    const c = i % K, base = centroids[c], off = i * D; let sq = 0;
    for (let d = 0; d &lt; D; d++) { const val = base[d] + (rngV() - 0.5) * 0.5; vecs[off + d] = val; sq += val * val; }
    const inv = 1 / (Math.sqrt(sq) || 1);
    for (let d = 0; d &lt; D; d++) vecs[off + d] *= inv;
    buckets[c].push(i);
    if (rngV() &lt; 0.018) { tenants[i] = 1; tenantIds.push(i); }
  }
  const topKOver = (q, topN, idIter) =&gt; {
    const best = [];
    for (const i of idIter) {
      let s = 0; const off = i * D;
      for (let d = 0; d &lt; D; d++) s += q[d] * vecs[off + d];
      if (best.length &lt; topN) { best.push({ id: i, s }); if (best.length === topN) best.sort((a, b) =&gt; a.s - b.s); }
      else if (s &gt; best[0].s) { best[0] = { id: i, s }; best.sort((a, b) =&gt; a.s - b.s); }
    }
    return best.sort((a, b) =&gt; b.s - a.s);
  };
  const allIds = Array.from({ length: N }, (_, i) =&gt; i);
  const queries = Array.from({ length: 60 }, (_, q) =&gt; {
    const c = centroids[q % K], c2 = centroids[(q + 1) % K], c3 = centroids[(q + 2) % K];
    return norm(Array.from({ length: D }, (_, d) =&gt; c[d] + 0.72 * c2[d] + 0.45 * c3[d] + (rngV() - 0.5) * 0.42));
  });

  const exactMs = [], exactSets = [];
  for (const q of queries) {
    const t0 = performance.now(); const res = topKOver(q, 10, allIds);
    exactMs.push(performance.now() - t0); exactSets.push(new Set(res.map((r) =&gt; r.id)));
  }
  const ivfStats = {};
  for (const np of [1, 4, 12]) {
    const times = []; let hits = 0;
    for (let qi = 0; qi &lt; queries.length; qi++) {
      const t0 = performance.now();
      const topC = centroids.map((c, idx) =&gt; ({ idx, s: dot(queries[qi], c) })).sort((a, b) =&gt; b.s - a.s).slice(0, np);
      const ids = []; for (const { idx } of topC) for (const id of buckets[idx]) ids.push(id);
      const res = topKOver(queries[qi], 10, ids);
      times.push(performance.now() - t0);
      for (const r of res) if (exactSets[qi].has(r.id)) hits++;
    }
    ivfStats[np] = { p95: percentile(times, 95), recall: (hits / (queries.length * 10)) * 100 };
  }

  // Mo phong Post-Filter tren tap ung vien toan cuc 40 (tuong tu hnsw.ef_search=40 mac dinh)
  let postSum = 0, postStarved = 0, preSum = 0, preLeaks = 0;
  for (let qi = 0; qi &lt; 50; qi++) {
    const post = topKOver(queries[qi], 40, allIds).filter((r) =&gt; tenants[r.id] === 1).slice(0, 5);
    postSum += post.length; if (post.length &lt; 5) postStarved++;
    const pre = topKOver(queries[qi], 5, tenantIds);
    preSum += pre.length; for (const r of pre) if (tenants[r.id] !== 1) preLeaks++;
  }

  const pass =
    hashSkipped === 13 &amp;&amp; !failGate.gateOk &amp;&amp; ptrAfterFail === 'v1' &amp;&amp; passGate.gateOk &amp;&amp; ptrAfterPass === 'v2' &amp;&amp;
    spamRankUndef &gt; 0 &amp;&amp; spamRankDef === 0 &amp;&amp; naiveAfterFilter &lt; 5 &amp;&amp; diverseTop5.length === 5 &amp;&amp;
    coldTop3.length === 3 &amp;&amp; mockCosine8d &gt; 0.99 &amp;&amp; ivfStats[12].recall &gt;= 95 &amp;&amp; preSum / 50 === 5 &amp;&amp; preLeaks === 0;

  console.log('&#92;n[CUA 2 · 10.2] Pipeline Goi y 3 tang, Chong Shilling &amp; Vector Search da truong');
  console.log(
    &#96;  2A Uoc luong: Brute-force=&#36;{fmt(onlineBruteMflops)} MFLOP/s vs Precompute Top-30=&#36;{fmtInt(precomputeCmps)} cmp/s | float32=&#36;{fmt(f32Mb)}MB vs halfvec=&#36;{fmt(f16Mb)}MB (HNSW f16=&#36;{fmt(hnswF16Mb)}MB) | Hash-Gate: $&#36;{fmt(fullEmbedUsd, 2)} -&gt; $&#36;{fmt(hashGateUsd, 2)}/thang&#96;
  );
  console.log(
    &#96;  2B Pipeline SQLite (vecSimMock theo luat): Content-Hash bo qua=&#36;{hashSkipped}/&#36;{hashSkipped + reembedded} | Gate fail -&gt; ptr=&#36;{ptrAfterFail} | Gate pass (warmCo=&#36;{fmt(passGate.warmCoPct)}%, arch=&#36;{passGate.archivedLeaks}) -&gt; Swap &#36;{ptrAfterFail}-&gt;&#36;{ptrAfterPass}&#96;
  );
  console.log(
    &#96;  2B Serving &amp; Shilling: Top-5 ngay tho=&#36;{naiveAfterFilter}/5 vs Over-fetch Top-15=&#36;{diverseTop5.length}/5 (max &#36;{CFG.maxPerTrack}/track) | Cold-Start PRB-NEW=[&#36;{coldTop3.join(', ')}] | Bot(&#36;{CFG.botAccounts}): undef=#&#36;{spamRankUndef} vs def=loai (&#36;{botFiltered} ev dwell&lt;60s)&#96;
  );
  console.log(
    &#96;  2C Vector (&#36;{fmtInt(N)}x&#36;{D}d, 64 tam): Cosine gia lap 8d=&#36;{fmt(mockCosine8d, 3)} | Exact p95=&#36;{fmt(percentile(exactMs, 95), 2)}ms | IVF np=1: &#36;{fmt(ivfStats[1].p95, 2)}ms (&#36;{fmt(ivfStats[1].recall)}%) | np=4: &#36;{fmt(ivfStats[4].p95, 2)}ms (&#36;{fmt(ivfStats[4].recall)}%) | np=12: &#36;{fmt(ivfStats[12].p95, 2)}ms (&#36;{fmt(ivfStats[12].recall)}%)&#96;
  );
  console.log(
    &#96;  2C Da truong uni_demo_1 (&#36;{tenantIds.length}/&#36;{fmtInt(N)} = &#36;{fmt((tenantIds.length / N) * 100, 2)}%): Mo phong Post-Filter(ef=40) TB=&#36;{fmt(postSum / 50, 2)}/5 (doi=&#36;{postStarved}/50) vs Pre-Filter TB=&#36;{fmt(preSum / 50, 2)}/5 (ro ri=&#36;{preLeaks})&#96;
  );
  console.log(&#96;  =&gt; TRANG THAI CUA 2: &#36;{pass ? 'PASS' : 'FAIL'}&#96;);
  return { pass, preLeaks, spamRankDef };
}

// ============================================================================
// CUA 3 (10.3): Redis 8.2.2 + ioredis + SQLite WAL ghi dia
// ============================================================================
async function runGate3() {
  const { redis, cleanup } = await connectOrStartRedis(CFG.redisPort);
  const tmpDbPath = path.join(os.tmpdir(), &#96;skillarena-lab10-&#36;{process.pid}-&#36;{Date.now()}.sqlite&#96;);
  const db = new DatabaseSync(tmpDbPath);

  try {
    db.exec(&#96;
      PRAGMA journal_mode = WAL; PRAGMA synchronous = FULL;
      CREATE TABLE lesson_views_direct (item_id TEXT PRIMARY KEY, views INTEGER NOT NULL DEFAULT 0);
      CREATE TABLE lesson_views_batch (item_id TEXT PRIMARY KEY, views INTEGER NOT NULL DEFAULT 0);
      CREATE TABLE lesson_views_naive_retry (item_id TEXT PRIMARY KEY, views INTEGER NOT NULL DEFAULT 0);
      CREATE TABLE flush_batches (batch_id TEXT PRIMARY KEY, applied_at INTEGER NOT NULL);
      CREATE TABLE score_events (
        event_id INTEGER PRIMARY KEY AUTOINCREMENT, season_key TEXT NOT NULL, user_id TEXT NOT NULL,
        problem_id TEXT NOT NULL, reason TEXT NOT NULL, points INTEGER NOT NULL, created_at INTEGER NOT NULL,
        UNIQUE (season_key, user_id, problem_id, reason)
      );
    &#96;);

    const lbKey = '{lb:devquest:2026-W50}', ptsKey = '{lb:devquest:2026-W50}:pts';
    await redis.eval(ADD_SCORE_LUA, 2, lbKey, ptsKey, 'sv_linh', 1500, 1_799_500_000, SEASON_END_SEC, TIME_SCALE);
    await redis.eval(ADD_SCORE_LUA, 2, lbKey, ptsKey, 'sv_tuan', 1500, 1_799_507_200, SEASON_END_SEC, TIME_SCALE);
    const top2Tie = await redis.zrevrange(lbKey, 0, 1, 'WITHSCORES');

    const rngL = makeRng(30301), pipe = redis.pipeline();
    let khanhPts = 0;
    for (let i = 1; i &lt;= CFG.lbUsers - 2; i++) {
      const uid = i === 42 ? 'sv_khanh' : &#96;sv_u&#36;{String(i).padStart(5, '0')}&#96;;
      const pts = i === 42 ? 2250 : 100 + Math.floor(rngL() * 4_500);
      if (i === 42) khanhPts = pts;
      pipe.hset(ptsKey, uid, pts);
      pipe.zadd(lbKey, computeComposite(pts, 1_799_400_000 + Math.floor(rngL() * 400_000)), uid);
    }
    await pipe.exec();

    const lbMemBytes = Number(await redis.call('MEMORY', 'USAGE', lbKey, 'SAMPLES', '0')) + Number(await redis.call('MEMORY', 'USAGE', ptsKey, 'SAMPLES', '0'));
    const khanhRank0 = await redis.zrevrank(lbKey, 'sv_khanh');
    const aroundSlice = await redis.zrevrange(lbKey, Math.max(0, khanhRank0 - 2), khanhRank0 + 2);

    const readMs = [], writeMs = [];
    for (let i = 0; i &lt; 300; i++) {
      let t = performance.now(); await redis.zrevrange(lbKey, 0, 9, 'WITHSCORES'); readMs.push(performance.now() - t);
      t = performance.now(); await redis.eval(ADD_SCORE_LUA, 2, lbKey, ptsKey, 'sv_khanh', 1, 1_799_800_000 + i, SEASON_END_SEC, TIME_SCALE); writeMs.push(performance.now() - t);
    }

    // 3B: HLL sparse-&gt;dense + PFMERGE 3 ngay vs Exact SET
    const progSizes = [];
    for (const [idx, target] of [10, 200, 1500, 10000].entries()) {
      const prev = [0, 10, 200, 1500][idx];
      await redis.pfadd('hll:{prog}:demo', ...Array.from({ length: target - prev }, (_, k) =&gt; &#96;p_&#36;{prev + k}&#96;));
      progSizes.push(&#96;&#36;{target}-&gt;&#36;{await redis.call('MEMORY', 'USAGE', 'hll:{prog}:demo')}B&#96;);
    }
    const nUniq = CFG.unique3d, daySize = Math.round((nUniq * 1.45) / 3);
    const ranges = [[0, daySize], [Math.floor(nUniq * 0.275), Math.floor(nUniq * 0.275) + daySize], [nUniq - daySize, nUniq]];
    let naive3DaySum = 0;
    for (let d = 0; d &lt; 3; d++) {
      const [lo, hi] = ranges[d];
      for (let i = lo; i &lt; hi; i += 500) {
        const chunk = Array.from({ length: Math.min(500, hi - i) }, (_, k) =&gt; &#96;viewer_&#36;{i + k}&#96;);
        await redis.pfadd(&#96;hll:{views}:d&#36;{d + 1}&#96;, ...chunk);
        await redis.sadd(&#96;set:{views}:d&#36;{d + 1}&#96;, ...chunk);
      }
      naive3DaySum += await redis.pfcount(&#96;hll:{views}:d&#36;{d + 1}&#96;);
    }
    await redis.pfmerge('hll:{views}:3days', 'hll:{views}:d1', 'hll:{views}:d2', 'hll:{views}:d3');
    await redis.sunionstore('set:{views}:3days', 'set:{views}:d1', 'set:{views}:d2', 'set:{views}:d3');
    const exactCard = await redis.scard('set:{views}:3days');
    const hllCard = await redis.pfcount('hll:{views}:3days');
    const setMemKb = Number(await redis.call('MEMORY', 'USAGE', 'set:{views}:3days', 'SAMPLES', '0')) / 1024;
    const hllMemKb = Number(await redis.call('MEMORY', 'USAGE', 'hll:{views}:3days')) / 1024;
    const hllErrPct = ((hllCard - exactCard) / exactCard) * 100;
    const ramSavings = setMemKb / hllMemKb;

    // 3C: Double-Buffer RENAME (xu ly no-such-key + UUID + SCAN hoi phuc)
    const itemsList = Array.from({ length: 20 }, (_, i) =&gt; &#96;PRB-&#36;{String(i + 1).padStart(2, '0')}&#96;);
    const viewEvents = Array.from({ length: CFG.totalViews }, (_, i) =&gt; (i % 100 &lt; 35 ? 'PRB-01' : itemsList[1 + (i % 19)]));

    const upsertDirect = db.prepare('INSERT INTO lesson_views_direct VALUES (?, 1) ON CONFLICT(item_id) DO UPDATE SET views = views + 1');
    const tD0 = performance.now();
    for (const id of viewEvents) upsertDirect.run(id);
    const directMs = performance.now() - tD0;

    const upsertBatch = db.prepare('INSERT INTO lesson_views_batch VALUES (?, ?) ON CONFLICT(item_id) DO UPDATE SET views = views + excluded.views');
    const upsertNaiveRetry = db.prepare('INSERT INTO lesson_views_naive_retry VALUES (?, ?) ON CONFLICT(item_id) DO UPDATE SET views = views + excluded.views');
    const insBatchLog = db.prepare('INSERT OR IGNORE INTO flush_batches VALUES (?, ?)');
    const activeBufKey = 'views:{buf}:active';

    // Kiem chung xu ly an toan "ERR no such key" khi khong co luot xem moi trong chu ky xa
    let idleNoKeyHandled = false;
    try {
      await redis.rename(activeBufKey, &#96;views:{buf}:flushing:&#36;{randomUUID()}&#96;);
    } catch (err) {
      if (/no such key/i.test(err.message)) idleNoKeyHandled = true;
      else throw err;
    }

    const perBatch = Math.ceil(viewEvents.length / CFG.flushBatches);
    const tB0 = performance.now();
    for (let b = 0; b &lt; CFG.flushBatches; b++) {
      const slice = viewEvents.slice(b * perBatch, (b + 1) * perBatch);
      if (!slice.length) break;
      const pBuf = redis.pipeline();
      for (const id of slice) pBuf.hincrby(activeBufKey, id, 1);
      await pBuf.exec();

      // Dung UUID duy nhat qua moi lan restart (KHONG dem 001.. de tranh trung batchId -&gt; mat du lieu!)
      const batchId = randomUUID();
      const flushKey = &#96;views:{buf}:flushing:&#36;{batchId}&#96;;
      try {
        await redis.rename(activeBufKey, flushKey);
      } catch (err) {
        if (/no such key/i.test(err.message)) continue;
        throw err;
      }
      const entries = await redis.hgetall(flushKey);
      db.exec('BEGIN IMMEDIATE');
      if (insBatchLog.run(batchId, Date.now()).changes === 1) {
        for (const [itemId, cnt] of Object.entries(entries)) {
          upsertBatch.run(itemId, Number(cnt));
          upsertNaiveRetry.run(itemId, Number(cnt));
        }
      }
      db.exec('COMMIT');
      // Gia lap worker sap SAU COMMIT va TRUOC DEL o lo cuoi (khong luu bien trong RAM!)
      if (b !== CFG.flushBatches - 1) await redis.del(flushKey);
    }
    const batchMs = performance.now() - tB0;

    // Worker khoi dong lai: quet tim khoa mo coi bang SCAN (khong giu bien trong RAM, khong dung KEYS *)
    const orphanKeys = await scanKeys(redis, 'views:{buf}:flushing:*');
    let retryStatus = 'NONE';
    for (const orphanKey of orphanKeys) {
      const recoveredBatchId = orphanKey.split(':').pop();
      const entries = await redis.hgetall(orphanKey);
      // 1) Retry ngay tho (khong kiem flush_batches) -&gt; cong doi!
      db.exec('BEGIN IMMEDIATE');
      for (const [itemId, cnt] of Object.entries(entries)) upsertNaiveRetry.run(itemId, Number(cnt));
      db.exec('COMMIT');
      // 2) Retry luy dang (flush_batches PRIMARY KEY) -&gt; bo qua sach va DEL
      db.exec('BEGIN IMMEDIATE');
      const ins = insBatchLog.run(recoveredBatchId, Date.now());
      if (ins.changes === 0) retryStatus = 'duplicate_skipped';
      else for (const [itemId, cnt] of Object.entries(entries)) upsertBatch.run(itemId, Number(cnt));
      db.exec('COMMIT');
      await redis.del(orphanKey);
    }

    const sumDirect = db.prepare('SELECT SUM(views) AS s FROM lesson_views_direct').get().s;
    const sumBatch = db.prepare('SELECT SUM(views) AS s FROM lesson_views_batch').get().s;
    const sumNaiveRetry = db.prepare('SELECT SUM(views) AS s FROM lesson_views_naive_retry').get().s;
    const orphanLeft = (await scanKeys(redis, 'views:{buf}:flushing:*')).length;

    // Rebuild sau FLUSHALL (dung mua 2026-W50, loai 2026-W49, phuc hoi ca ZSET lan Hash :pts)
    const insScore = db.prepare('INSERT OR IGNORE INTO score_events(season_key, user_id, problem_id, reason, points, created_at) VALUES (?, ?, ?, ?, ?, ?)');
    insScore.run('2026-W49', 'sv_khanh', 'PRB-OLD', 'SOLVE', 999, 1_798_000_000);
    insScore.run('2026-W50', 'sv_khanh', 'PRB-01', 'SOLVE', 500, 1_799_500_000);
    insScore.run('2026-W50', 'sv_khanh', 'PRB-02', 'SOLVE', 350, 1_799_510_000);
    insScore.run('2026-W50', 'sv_linh', 'PRB-01', 'SOLVE', 750, 1_799_500_000);
    insScore.run('2026-W50', 'sv_tuan', 'PRB-01', 'SOLVE', 750, 1_799_505_000);

    await redis.flushall();
    const afterFlushCard = await redis.zcard(lbKey);
    const pReb = redis.pipeline();
    for (const r of db.prepare(&#96;SELECT user_id, SUM(points) AS pts, MAX(created_at) AS ts FROM score_events WHERE season_key=? GROUP BY user_id&#96;).all('2026-W50')) {
      pReb.hset(ptsKey, r.user_id, r.pts);
      pReb.zadd(lbKey, computeComposite(r.pts, r.ts), r.user_id);
    }
    await pReb.exec();
    const rebuiltTop = await redis.zrevrange(lbKey, 0, 2);
    const khanhPostRebuildPts = Number((await redis.eval(ADD_SCORE_LUA, 2, lbKey, ptsKey, 'sv_khanh', 25, 1_799_520_000, SEASON_END_SEC, TIME_SCALE))[0]);

    let botAllowed = 0, botBlocked = 0;
    for (let i = 0; i &lt; CFG.botF5Burst; i++) {
      if ((await redis.set('view:dedup:PRB-01:bot_f5', '1', 'EX', 300, 'NX')) === 'OK') {
        botAllowed++; await redis.pfadd('hll:{f5}:PRB-01', 'bot_f5');
      } else botBlocked++;
    }
    const f5Hll = await redis.pfcount('hll:{f5}:PRB-01');

    const pass =
      top2Tie[0] === 'sv_linh' &amp;&amp; top2Tie[2] === 'sv_tuan' &amp;&amp; aroundSlice.includes('sv_khanh') &amp;&amp;
      Math.abs(hllErrPct) &lt; 3.0 &amp;&amp; ramSavings &gt; 50 &amp;&amp; idleNoKeyHandled &amp;&amp; orphanKeys.length === 1 &amp;&amp;
      sumDirect === CFG.totalViews &amp;&amp; sumBatch === CFG.totalViews &amp;&amp; sumNaiveRetry &gt; CFG.totalViews &amp;&amp;
      retryStatus === 'duplicate_skipped' &amp;&amp; orphanLeft === 0 &amp;&amp; afterFlushCard === 0 &amp;&amp;
      rebuiltTop.join(',') === 'sv_khanh,sv_linh,sv_tuan' &amp;&amp; khanhPostRebuildPts === 875 &amp;&amp;
      botAllowed === 1 &amp;&amp; botBlocked === CFG.botF5Burst - 1 &amp;&amp; f5Hll === 1;

    console.log('&#92;n[CUA 3 · 10.3] BXH 53-bit Lua, HyperLogLog PFMERGE &amp; Bo dem gom lo (Redis 8.2.2 + SQLite WAL)');
    console.log(
      &#96;  3A BXH 53-bit: #1 &#36;{top2Tie[0]} (&#36;{top2Tie[1]}) | #2 &#36;{top2Tie[2]} (&#36;{top2Tie[3]}) | &#36;{fmtInt(CFG.lbUsers)} user: &#36;{fmt(lbMemBytes / 1024)} KB (&#36;{fmt(lbMemBytes / CFG.lbUsers)} B/user) | Around-Me sv_khanh (#&#36;{khanhRank0 + 1}, &#36;{khanhPts} XP, &#36;{aroundSlice.length} dong)&#96;
    );
    console.log(
      &#96;  3A Do tre (300 luot, 1 lan chay): ZREVRANGE Top-10 p50=&#36;{fmt(percentile(readMs, 50), 3)}ms p95=&#36;{fmt(percentile(readMs, 95), 3)}ms | Lua ghi+hang p50=&#36;{fmt(percentile(writeMs, 50), 3)}ms p95=&#36;{fmt(percentile(writeMs, 95), 3)}ms&#96;
    );
    console.log(&#96;  3B HLL sparse-&gt;dense: &#36;{progSizes.join(' | ')}&#96;);
    console.log(
      &#96;  3B PFMERGE 3 ngay: Exact SET=&#36;{fmtInt(exactCard)} (&#36;{fmt(setMemKb)} KB) vs HLL=&#36;{fmtInt(hllCard)} (&#36;{hllErrPct &gt;= 0 ? '+' : ''}&#36;{fmt(hllErrPct, 2)}%, &#36;{fmt(hllMemKb)} KB -&gt; nho hon &#36;{fmt(ramSavings)}x) | Cong tho=&#36;{fmtInt(naive3DaySum)}&#96;
    );
    console.log(
      &#96;  3C Bo dem gom lo: Truc tiep &#36;{fmtInt(CFG.totalViews)} TX (&#36;{fmt(directMs, 2)}ms) vs Double-Buffer &#36;{CFG.flushBatches} lo (&#36;{fmt(batchMs, 2)}ms, nhanh hon &#36;{fmt(directMs / batchMs)}x; demo gom &#36;{fmtInt(CFG.totalViews / CFG.flushBatches)}x TX, thuc te ~ luot_ghi/s x chu_ky_xa)&#96;
    );
    console.log(
      &#96;  3C Sap sau COMMIT (UUID + SCAN + no-such-key=&#36;{idleNoKeyHandled}): SCAN tim &#36;{orphanKeys.length} khoa mo coi | Retry ngay tho=&#36;{fmtInt(sumNaiveRetry)} (CONG DOI!) vs flush_batches=&#36;{fmtInt(sumBatch)} (&#36;{retryStatus}, khoa sot=&#36;{orphanLeft})&#96;
    );
    console.log(
      &#96;  3C Rebuild sau FLUSHALL (ZCARD=&#36;{afterFlushCard}): top3=[&#36;{rebuiltTop.join(', ')}] (loai mua cu W49) | +25 XP -&gt; sv_khanh=&#36;{khanhPostRebuildPts} | Chong bot F5 (&#36;{CFG.botF5Burst}): chan &#36;{botBlocked}, cho qua &#36;{botAllowed}, HLL=&#36;{f5Hll}&#96;
    );
    console.log(&#96;  =&gt; TRANG THAI CUA 3: &#36;{pass ? 'PASS' : 'FAIL'}&#96;);
    return { pass, khanhPostRebuildPts };
  } finally {
    try { db.close(); } catch {}
    for (const suf of ['', '-wal', '-shm']) { try { fs.unlinkSync(tmpDbPath + suf); } catch {} }
    await cleanup();
  }
}

const g1 = runGate1();
const g2 = runGate2();
const g3 = await runGate3();
const passed = [g1.pass, g2.pass, g3.pass].filter(Boolean).length;
const allPass = passed === 3;
console.log(
  &#96;&#92;nTONG KET KIEM TOAN SKILLARENA: &#36;{passed}/3 CUA DAT | Search-Drift=&#36;{g1.driftV2} | Tenant-Leak=&#36;{g2.preLeaks} | Shilling-Rank=&#36;{g2.spamRankDef} | Post-Rebuild-XP=&#36;{g3.khanhPostRebuildPts} | ALL_PASS=&#36;{allPass}&#96;
);
if (!allPass) process.exit(1);</code></pre>

<p>Live output captured verbatim from running the <strong>default SkillArena profile</strong> (macOS arm64, Node v26.8.1, Redis 8.2.2):</p>

<div class="out">=== SKILLARENA (skillarena.vn) — LOI GIAI THAM KHAO LAB 10 (3 CUA XAC MINH) ===
Cau hinh: DAU=120,000 | corpus=15,000 | vecs=16,000x128d | lbUsers=8,000 | unique3d=30,000

[CUA 1 · 10.1] Dong bo Outbox + Bulk + Alias Swap &amp; Typeahead Viet-Anh
  1A Uoc luong tai Typeahead: go tho=333.3 req/s -&gt; debounce (3.2 req) + cache 70% = 26.7 req/s ve goc (uoc tinh giam 12.5x)
  1B Outbox+Bulk (180 ops): 11 luot bulk (2 retry) | Version guard=IGNORED_STALE | Alias problems_v2 ("quy hoach"): 0 -&gt; 17 kq | Duoi=5 (2 INS, 2 UPD, 1 DEL) | DB=75 | v1=75 (lech=0) | v2=75 (lech=0)
  1C Build (15,000 cum): Trie=22.7ms (38,548 nut) | Edge N-gram=49.9ms (15,175 gram, 233,294 posting day du)
  1C Do tre p99 (2,000 truy van, 1 lan chay): Linear=388.4us | Trie=3.1us | Edge N-gram=143.8us
  1C Kiem chung: "quy hoach" Trie=0 vs EdgeNgram=2 | "redis lua"=2 | Typo "dijktra"=2 | Guard: short=TOO_SHORT_MIN_2, wild=WILDCARD_REJECTED, long=CLAMPED_64
  =&gt; TRANG THAI CUA 1: PASS

[CUA 2 · 10.2] Pipeline Goi y 3 tang, Chong Shilling &amp; Vector Search da truong
  2A Uoc luong: Brute-force=10,240.0 MFLOP/s vs Precompute Top-30=375 cmp/s | float32=468.8MB vs halfvec=234.4MB (HNSW f16=375.0MB) | Hash-Gate: $24.00 -&gt; $0.06/thang
  2B Pipeline SQLite (vecSimMock theo luat): Content-Hash bo qua=13/15 | Gate fail -&gt; ptr=v1 | Gate pass (warmCo=100.0%, arch=0) -&gt; Swap v1-&gt;v2
  2B Serving &amp; Shilling: Top-5 ngay tho=2/5 vs Over-fetch Top-15=5/5 (max 2/track) | Cold-Start PRB-NEW=[SQL-01, SQL-02, SYS-01] | Bot(90): undef=#4 vs def=loai (180 ev dwell&lt;60s)
  2C Vector (16,000x128d, 64 tam): Cosine gia lap 8d=0.999 | Exact p95=4.56ms | IVF np=1: 0.11ms (89.3%) | np=4: 0.27ms (99.5%) | np=12: 0.72ms (100.0%)
  2C Da truong uni_demo_1 (304/16,000 = 1.90%): Mo phong Post-Filter(ef=40) TB=0.70/5 (doi=50/50) vs Pre-Filter TB=5.00/5 (ro ri=0)
  =&gt; TRANG THAI CUA 2: PASS

[CUA 3 · 10.3] BXH 53-bit Lua, HyperLogLog PFMERGE &amp; Bo dem gom lo (Redis 8.2.2 + SQLite WAL)
  3A BXH 53-bit: #1 sv_linh (1500500000) | #2 sv_tuan (1500492800) | 8,000 user: 1,231.8 KB (157.7 B/user) | Around-Me sv_khanh (#4243, 2250 XP, 5 dong)
  3A Do tre (300 luot, 1 lan chay): ZREVRANGE Top-10 p50=0.047ms p95=0.124ms | Lua ghi+hang p50=0.054ms p95=0.137ms
  3B HLL sparse-&gt;dense: 10-&gt;144B | 200-&gt;560B | 1500-&gt;3120B | 10000-&gt;14384B
  3B PFMERGE 3 ngay: Exact SET=30,000 (1,428.0 KB) vs HLL=30,132 (+0.44%, 14.0 KB -&gt; nho hon 101.7x) | Cong tho=43,508
  3C Bo dem gom lo: Truc tiep 1,200 TX (61.88ms) vs Double-Buffer 4 lo (4.20ms, nhanh hon 14.7x; demo gom 300x TX, thuc te ~ luot_ghi/s x chu_ky_xa)
  3C Sap sau COMMIT (UUID + SCAN + no-such-key=true): SCAN tim 1 khoa mo coi | Retry ngay tho=1,500 (CONG DOI!) vs flush_batches=1,200 (duplicate_skipped, khoa sot=0)
  3C Rebuild sau FLUSHALL (ZCARD=0): top3=[sv_khanh, sv_linh, sv_tuan] (loai mua cu W49) | +25 XP -&gt; sv_khanh=875 | Chong bot F5 (200): chan 199, cho qua 1, HLL=1
  =&gt; TRANG THAI CUA 3: PASS

TONG KET KIEM TOAN SKILLARENA: 3/3 CUA DAT | Search-Drift=0 | Tenant-Leak=0 | Shilling-Rank=0 | Post-Rebuild-XP=875 | ALL_PASS=true</div>

<p>Now inspect the <strong>2× stress profile</strong> (<code>240,000</code> DAU, <code>30,000</code> phrases, <code>32,000 × 128-dim</code> vectors, <code>16,000</code> leaderboard users, <code>60,000</code> 3-day uniques, <code>2,400</code> views): notice how Outbox handles <code>4</code> bulk retries and <code>5</code> mid-backfill mutations (<code>2 INS, 2 UPD, 1 DEL</code>) with <code>0</code> drift on both <code>v1</code> and <code>v2</code>, <code>180</code> shilling bots push spam all the way to <code>#2</code> undefended yet are stripped by the 60s dwell filter, HyperLogLog stays pinned at <code>14.0 KB</code> (<code>203.3×</code> smaller than Exact SET, <code>-0.18%</code> error), and Double-Buffer collapses <code>2,400</code> demo views into <code>4</code> batches (<code>600×</code> fewer TXs in this 4-batch demo; in production, batch factor <code>≈ writes/s × flush_interval</code>) while recovering the post-crash orphan key cleanly via <code>SCAN</code> + <code>flush_batches</code>:</p>

<div class="out">=== SKILLARENA (skillarena.vn) — LOI GIAI THAM KHAO LAB 10 (3 CUA XAC MINH) ===
Cau hinh: DAU=240,000 | corpus=30,000 | vecs=32,000x128d | lbUsers=16,000 | unique3d=60,000

[CUA 1 · 10.1] Dong bo Outbox + Bulk + Alias Swap &amp; Typeahead Viet-Anh
  1A Uoc luong tai Typeahead: go tho=666.7 req/s -&gt; debounce (3.2 req) + cache 70% = 53.3 req/s ve goc (uoc tinh giam 12.5x)
  1B Outbox+Bulk (360 ops): 15 luot bulk (4 retry) | Version guard=IGNORED_STALE | Alias problems_v2 ("quy hoach"): 0 -&gt; 30 kq | Duoi=5 (2 INS, 2 UPD, 1 DEL) | DB=151 | v1=151 (lech=0) | v2=151 (lech=0)
  1C Build (30,000 cum): Trie=41.4ms (75,158 nut) | Edge N-gram=82.1ms (30,175 gram, 477,677 posting day du)
  1C Do tre p99 (4,000 truy van, 1 lan chay): Linear=1,063.5us | Trie=3.0us | Edge N-gram=303.6us
  1C Kiem chung: "quy hoach" Trie=0 vs EdgeNgram=2 | "redis lua"=2 | Typo "dijktra"=2 | Guard: short=TOO_SHORT_MIN_2, wild=WILDCARD_REJECTED, long=CLAMPED_64
  =&gt; TRANG THAI CUA 1: PASS

[CUA 2 · 10.2] Pipeline Goi y 3 tang, Chong Shilling &amp; Vector Search da truong
  2A Uoc luong: Brute-force=40,960.0 MFLOP/s vs Precompute Top-30=750 cmp/s | float32=937.5MB vs halfvec=468.8MB (HNSW f16=750.0MB) | Hash-Gate: $48.00 -&gt; $0.13/thang
  2B Pipeline SQLite (vecSimMock theo luat): Content-Hash bo qua=13/15 | Gate fail -&gt; ptr=v1 | Gate pass (warmCo=100.0%, arch=0) -&gt; Swap v1-&gt;v2
  2B Serving &amp; Shilling: Top-5 ngay tho=2/5 vs Over-fetch Top-15=5/5 (max 2/track) | Cold-Start PRB-NEW=[SQL-01, SQL-02, SYS-01] | Bot(180): undef=#2 vs def=loai (360 ev dwell&lt;60s)
  2C Vector (32,000x128d, 64 tam): Cosine gia lap 8d=0.999 | Exact p95=8.22ms | IVF np=1: 0.18ms (87.0%) | np=4: 0.44ms (99.8%) | np=12: 1.42ms (100.0%)
  2C Da truong uni_demo_1 (569/32,000 = 1.78%): Mo phong Post-Filter(ef=40) TB=0.88/5 (doi=50/50) vs Pre-Filter TB=5.00/5 (ro ri=0)
  =&gt; TRANG THAI CUA 2: PASS

[CUA 3 · 10.3] BXH 53-bit Lua, HyperLogLog PFMERGE &amp; Bo dem gom lo (Redis 8.2.2 + SQLite WAL)
  3A BXH 53-bit: #1 sv_linh (1500500000) | #2 sv_tuan (1500492800) | 16,000 user: 2,466.3 KB (157.8 B/user) | Around-Me sv_khanh (#8394, 2250 XP, 5 dong)
  3A Do tre (300 luot, 1 lan chay): ZREVRANGE Top-10 p50=0.047ms p95=0.151ms | Lua ghi+hang p50=0.056ms p95=0.173ms
  3B HLL sparse-&gt;dense: 10-&gt;144B | 200-&gt;560B | 1500-&gt;3120B | 10000-&gt;14384B
  3B PFMERGE 3 ngay: Exact SET=60,000 (2,855.9 KB) vs HLL=59,891 (-0.18%, 14.0 KB -&gt; nho hon 203.3x) | Cong tho=87,205
  3C Bo dem gom lo: Truc tiep 2,400 TX (108.83ms) vs Double-Buffer 4 lo (8.86ms, nhanh hon 12.3x; demo gom 600x TX, thuc te ~ luot_ghi/s x chu_ky_xa)
  3C Sap sau COMMIT (UUID + SCAN + no-such-key=true): SCAN tim 1 khoa mo coi | Retry ngay tho=3,000 (CONG DOI!) vs flush_batches=2,400 (duplicate_skipped, khoa sot=0)
  3C Rebuild sau FLUSHALL (ZCARD=0): top3=[sv_khanh, sv_linh, sv_tuan] (loai mua cu W49) | +25 XP -&gt; sv_khanh=875 | Chong bot F5 (400): chan 399, cho qua 1, HLL=1
  =&gt; TRANG THAI CUA 3: PASS

TONG KET KIEM TOAN SKILLARENA: 3/3 CUA DAT | Search-Drift=0 | Tenant-Leak=0 | Shilling-Rank=0 | Post-Rebuild-XP=875 | ALL_PASS=true</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Treating Redis as the primary source of truth, ignoring Cluster hash-tag hot shards, or reusing sequential batch IDs.</strong> Three real-world traps bite teams here: (1) <em>Redis is a rebuildable projection:</em> if a Redis container is ever OOM-killed (<code>Exited (137)</code> — a real hazard on a tight 6 GB VPS, where <code>cuongthai.com</code> already experienced <code>Exited (137)</code> during parallel Docker builds and racing deploys on 06/07/2026), only an ACID <code>score_events</code> ledger lets you rebuild BOTH ZSET and <code>:pts</code> cleanly. (2) <em>Hash tags fix <code>CROSSSLOT</code> but create a hot-shard trade-off:</em> on Redis Cluster (16,384 slots), paired keys in Lua/<code>RENAME</code> require identical <code>{hash-tag}</code> braces — yet putting ALL view counters under one <code>{buf}</code> tag or millions of users into one ZSET <code>{lb:devquest:2026-W50}</code> pins <strong>100% of writes to a single slot on a single shard</strong>! At scale, shard view buffers across <code>N</code> buckets (<code>views:{buf:0}:active</code> … <code>views:{buf:N-1}:active</code> by <code>hash(itemId) % N</code> or random shard per write since counts are additive), and split huge leaderboards by cohort/university/league (~50–100 users per league) or cap the global ZSET to Top-K while using score histograms for long-tail ranks. (3) <em>Never use sequential <code>batch-001</code> IDs:</em> if a worker restarts and resets its counter to <code>001</code>, <code>flush_batches</code> skips the new batch as <code>duplicate_skipped</code> and <code>DEL</code> wipes real views — always use UUID/ULID.</p></div>

<h3>What if… &amp; Attacker’s perspective: 4 failure and abuse drills</h3>
<ul>
  <li><strong>Attacker drill 1 — Exposed search port 9200, Query-of-Death &amp; Cross-Tenant ACL leaks:</strong> In July 2020, the automated "Meow" bot campaign scanned the Internet for unauthenticated Elasticsearch (port 9200) and MongoDB clusters and wiped over 4,000 databases within a week. Never expose search ports publicly — bind to private Docker/VPC networks, enforce auth + mandatory <code>tenant_id</code> filters on every search/vector query (Gate 2C), and reject leading <code>*</code> wildcards and oversized inputs (Gate 1C).</li>
  <li><strong>Attacker drill 2 — Shilling bots &amp; runaway embedding bills:</strong> A coordinated group spins up 180 throwaway accounts clicking a spam guide for 3 seconds each to hijack "Similar challenges", or an automated loop triggers full catalog re-embedding overnight. Gate 2 defeats shilling via server-measured dwell filtering (<code>&gt;= 60s</code>), per-user dedup, and minimum support thresholds, while Content-Hash Gating + default-OFF background AI jobs with daily spend caps (the exact cost guardrail used on <code>cuongthai.com</code>) stop runaway embedding bills.</li>
  <li><strong>Attacker drill 3 — Client-supplied XP &amp; F5 view inflation:</strong> An attacker opens DevTools and replays <code>POST /api/xp { points: 5000 }</code> or hammers <code>F5</code> 400 times/second to climb "Most Viewed". Never trust client-supplied points — compute XP exclusively server-side from verified submissions with <code>UNIQUE (season_key, user_id, problem_id, reason)</code>, and guard view increments with <code>SET NX EX</code> deduplication (blocking <code>399/400</code> burst hits in Gate 3C) plus HyperLogLog for unique counts.</li>
  <li><strong>What if Redis loses all memory mid-marathon or a flush worker crashes between <code>COMMIT</code> and <code>DEL</code>?</strong> For XP/leaderboards, run the rebuild job from <code>score_events WHERE season_key = $1</code> restoring BOTH ZSET and <code>:pts</code> (Gate 3C verifies <code>sv_khanh</code> resumes at <code>850 + 25 = 875</code>). For view counters, if the worker crashes after SQLite/PostgreSQL <code>COMMIT</code> and before Redis <code>DEL</code>, the restarted worker runs non-blocking <code>SCAN</code> on <code>views:{buf}:flushing:*</code>, parses the UUID <code>batchId</code>, replays idempotently via <code>flush_batches</code> (<code>duplicate_skipped</code>, zero overcount), and calls <code>DEL</code>; note the explicit durability trade-off: views sitting in <code>views:{buf}:active</code> without Redis AOF are lost on a crash (acceptable for approximate page views, NEVER acceptable for money or XP!).</li>
</ul>

<h3>🚀 Stretch challenges (for learners who want to go further)</h3>
<ol>
  <li><strong>Real PostgreSQL 17 + <code>pgvector</code> 0.8+ lab:</strong> Spin up a local <code>pgvector/pgvector:pg17</code> Docker container, create <code>problem_embeddings</code> with <code>halfvec(1536)</code>, <code>idx_problem_emb_tenant</code> (B-tree), and <code>hnsw (embedding halfvec_cosine_ops)</code>, load 20,000 synthetic vectors where one tenant holds <code>1.5%</code> of rows, and run <code>EXPLAIN ANALYZE</code> comparing B-tree Pre-Filter vs HNSW <code>iterative_scan = off</code> vs <code>strict_order</code> (and test hitting <code>hnsw.max_scan_tuples</code>).</li>
  <li><strong>Drop Hash <code>:pts</code> to save ~42% leaderboard RAM:</strong> Refactor <code>ADD_SCORE_LUA</code> in Gate 3A to decode existing points directly from <code>ZSCORE</code> (<code>local old = redis.call('ZSCORE', KEYS[1], ARGV[1]); local pts = math.floor(tonumber(old or 0) / timeScale)</code> — safely handling <code>false</code> for brand-new members), then re-measure <code>MEMORY USAGE</code> at <code>16,000</code> users and verify the exact RAM drop!</li>
  <li><strong>Sharded Double-Buffer (<code>{buf:0..3}</code>) + Hybrid RRF endpoint:</strong> Refactor Gate 3C to distribute writes across 4 sharded Redis buffers <code>views:{buf:0..3}:active</code> (eliminating the single-slot hot shard), and combine Gate 1C’s Edge N-gram keyword rank with Gate 2C’s vector rank via <code>score(d) = 1/(60 + rank_kw) + 1/(60 + rank_vec)</code> inside a local <code>node:http</code> endpoint on port <code>18748</code>.</li>
</ol>

<h3>🛠 Course Project Milestone 10: Search, Recommendations &amp; Real-Time Leaderboards Architecture + ADR-011</h3>
<p>Extend your existing <code>my-system-design-portfolio/</code> Git repository (tagged <code>milestone-9</code> in <a href="/courses/system-design/learn?lessonSlug=sysd-9-5-lab">Lab 9</a>) by designing and prototyping the complete <strong>search/typeahead synchronization, 3-tier recommendation &amp; vector search, and real-time leaderboard/counter architecture</strong> for the <strong>course-long topic you registered in <a href="/courses/system-design/learn?lessonSlug=sysd-0-8-bat-dau-tai-day">Lesson 0.8</a></strong>:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 · docs/10-search-recommendations-and-leaderboards.md</span><span class="lz-v">Complete Chapter 10 design doc for your topic: keystroke/vector/counter math with explicit assumptions, PostgreSQL vs dedicated search engine decision threshold, Outbox/CDC + Alias Swap plan, 3-tier recommendation &amp; tenant-safe vector architecture (B-tree Pre-Filter / partial HNSW / partition), and 53-bit leaderboard + HLL + sharded Double-Buffer counter spec.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · prototypes/10-chapter10-search-rec-lb.mjs</span><span class="lz-v">Runnable Node.js prototype (<code>node:sqlite</code> + <code>node:crypto</code> + live <code>redis-server</code> / <code>ioredis</code>) verifying all three Chapter 10 gates using your own topic’s catalog items, tenants, and counters.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · prototypes/10-chapter10-search-rec-lb.txt</span><span class="lz-v">Verbatim terminal outputs from both your default scale run and a 2× stress run showing <code>Search-Drift=0</code>, <code>Tenant-Leak=0</code>, <code>Shilling-Rank=0</code>, and crash-safe UUID + <code>SCAN</code> batch/rebuild verification.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 · docs/12-adrs/011-search-sync-vector-rec-and-counters.md</span><span class="lz-v">One-page Architecture Decision Record (ADR) listing every rejected shortcut (application Dual-Write, prefix-only Trie for Vietnamese middle words, online brute-force similarity, Post-Filter on small tenants, direct per-view <code>UPDATE</code>, sequential batch IDs, single hot-shard buffer, Exact SET for 10k+ unique counters) plus concrete numeric thresholds to revisit each choice.</span></div>
</div>

<p><strong>What Milestone 10 means for each registered topic:</strong></p>
<table>
  <thead>
    <tr><th>Registered topic (from Lesson 0.8)</th><th>Search &amp; Typeahead (10.1)</th><th>Recommendations &amp; Vector (10.2)</th><th>Leaderboards &amp; Counters (10.3)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. LabFlow AI at scale (Default)</strong></td><td>Requirement: students and lecturers of 50 universities find manuals and devices, with or without accents, and never see another university's private items. You decide: which engine, how the index stays in sync, where the university check sits.</td><td>Requirement: a "similar manuals" box that already works for a manual uploaded today. You decide: what runs at night, what runs right after an upload, how you cap the cost.</td><td>Requirement: weekly contributors per university and overall, unique readers, total views. You decide: which numbers must be exact and how you rebuild the fast copy.</td></tr>
    <tr><td><strong>2. Online learning &amp; student community</strong></td><td>Course, lesson &amp; Q&amp;A search with Outbox + Alias Swap for Vietnamese diacritic folding and debounce + prefix cache on the top search bar</td><td>"Next lessons &amp; related courses" offline co-occurrence + vector embeddings with Quality Gate, Over-fetch excluding completed lessons, and dwell anti-shilling</td><td>Weekly study-streak / XP 53-bit leaderboard with Around-Me, HLL unique lesson viewers across 7-day windows, Double-Buffer batch view flush</td></tr>
    <tr><td><strong>3. Event ticketing &amp; clinic booking</strong></td><td>Instant venue, artist, doctor &amp; specialty typeahead (middle-of-name matching + 1-char typo tolerance) synced from booking DB via Outbox</td><td>"Similar concerts / nearby specialists" precomputed offline + semantic vector matching with strict city/specialty pre-filtering</td><td>"Trending events this week" 53-bit ZSET + HLL unique event-page visitors across 3-day presale windows + Double-Buffer view counters</td></tr>
    <tr><td><strong>4. Multi-restaurant food delivery &amp; table booking</strong></td><td>Bilingual Vietnamese dish &amp; restaurant Edge N-gram typeahead (<code>"bun bo"</code>, <code>"com tam"</code>) synced via Outbox so sold-out/closed menus vanish cleanly</td><td>"Frequently ordered together" shrinkage co-occurrence + dish vector similarity with geo-zone pre-filtering and Quality Gate</td><td>Top-rated neighborhood restaurants / weekly foodie-reviewer leaderboard + HLL unique menu viewers + Double-Buffer promo-click counters</td></tr>
    <tr><td><strong>5. Multi-user URL shortener &amp; file sharing</strong></td><td>Workspace-scoped link, tag &amp; shared-file search synced via Outbox with strict <code>workspace_id</code> tenant isolation and wildcard guardrails</td><td>"Related documents &amp; links in your workspace" semantic vector search with Content-Hash Gating and strict workspace Pre-Filter (<code>0</code> leaks)</td><td>Top clicked links per workspace (53-bit ZSET) + HLL <code>PFMERGE</code> unique link visitors across 30 days + Double-Buffer click batch flush</td></tr>
    <tr><td><strong>6. Self-chosen topic (e.g. your team project)</strong></td><td>Outbox + Alias Swap + Vietnamese/English typeahead over your main catalog entities with input guardrails</td><td>Offline/Nearline/Online similar-item pipeline with Content-Hash Gate, Quality Gate, anti-shilling, and tenant-safe vector search</td><td>53-bit tie-break leaderboard + HLL multi-day unique viewer merge + crash-safe Double-Buffer counter flush + <code>ADR-011</code></td></tr>
  </tbody>
</table>

<p>Your repository tree after Milestone 10 (illustrative structure — not executed by Node):</p>
<pre><code class="language-text">my-system-design-portfolio/
  README.md                                                         # Update with Milestone 10 summary + link to ADR-011
  docs/
    00-requirements-and-slos.md                                     # From Milestone 0
    ...
    09-ticket-booking-and-sagas.md                                  # From Milestone 9
    10-search-recommendations-and-leaderboards.md                   # NEW: Search sync, 3-tier Recs/Vector &amp; LB/HLL/Counters
    12-adrs/
      001-stage1-single-vps-r2.md                                   # From Milestone 0
      ...
      010-booking-locks-waiting-room-and-sagas.md                   # From Milestone 9
      011-search-sync-vector-rec-and-counters.md                    # NEW: Rejected shortcuts + numeric revisit thresholds
  prototypes/
    00-chapter0-audit.mjs                                           # From Milestone 0
    ...
    09-chapter9-booking-saga.mjs                                    # From Milestone 9
    10-chapter10-search-rec-lb.mjs                                  # NEW: Runnable 3-gate Chapter 10 audit for your topic
    10-chapter10-search-rec-lb.txt                                  # NEW: Real terminal output (default + 2x stress)</code></pre>

<div class="callout ok"><p><strong>🎯 Done when (Milestone 10):</strong></p>
<ul>
  <li>Your repo contains <code>docs/10-search-recommendations-and-leaderboards.md</code>, <code>docs/12-adrs/011-search-sync-vector-rec-and-counters.md</code>, and <code>prototypes/10-chapter10-search-rec-lb.mjs</code> + <code>.txt</code>.</li>
  <li>Your prototype runs cleanly on <code>node:sqlite</code> + <code>redis-server</code>/<code>ioredis</code> and passes all 3 gates under both default and 2× stress profiles with <code>Search-Drift=0</code>, <code>Tenant-Leak=0</code>, <code>Shilling-Rank=0</code>, and verified <code>FLUSHALL</code> rebuild + UUID/<code>SCAN</code> crash-safe batch replay.</li>
  <li><code>ADR-011</code> explicitly lists every rejected shortcut with concrete numeric thresholds to revisit, and you have tagged the commit with <code>git tag milestone-10</code>.</li>
</ul></div>

<h3>How teams do this at work</h3>
<p>Real engineering teams never treat search, recommendations, and leaderboards as isolated toys — they design them as <strong>asynchronous, rebuildable read projections</strong> hanging off an authoritative ACID database. Industry milestones confirm this exact split: Amazon’s 2003 Item-to-Item Collaborative Filtering paper moved heavy similarity computation offline so online lookup latency stays constant regardless of catalog size; Netflix’s 2013 three-tier personalization architecture formalized the boundary between Offline batch training, Nearline event updates, and Online low-latency serving; Redis introduced HyperLogLog in version 2.8.9 (2014, built on Flajolet 2007 and Google’s 2013 sparse optimization) to keep billion-item cardinality within ~12 KB payload; and YouTube retired its famous "301+" view-count freeze in August 2015 by separating fast approximate serving from continuous anti-abuse validation. On a lean production VPS like <code>cuongthai.com</code> (6 GB RAM hosting Next.js, Express/TypeScript, PostgreSQL/Prisma, Redis, and R2), real operational incidents already showed how tight RAM and disk headroom are: parallel Docker builds on the VPS and racing backend deploys (06/07/2026) triggered OOM kills (<code>Exited (137)</code>), and a Next.js build on 18/08/2026 dropped free disk space to <code>1.8 GB</code> (<code>no space left on device</code>). While those past outages were caused by builds and deploys — NOT by Elasticsearch or view-counter WAL — they show why hypothetically cramming a heavy JVM search cluster or unchecked high-volume MVCC/WAL churn onto the same 6 GB box would create severe OOM and disk-full risks. Similarly, Cloudflare cuts synchronous requests past <code>~100–125s</code> (HTTP 524), forcing reindexing and embedding jobs offline; <code>cuongthai.com</code> keeps background AI jobs OFF by default with daily spend caps, matching the discipline of Content-Hash Gating; and one very common mistake (running local dev/test with real storage keys, which leaves test files on production and sends real emails) shows why dev/test search and embedding pipelines must always run in sandboxed environments away from production credentials. As companion courses finish, you will explore dedicated search clusters in <a href="/courses/search-elasticsearch">Search: Elasticsearch &amp; OpenSearch</a>, deep embedding pipelines in <a href="/courses/rag-vector-search">RAG, Embeddings &amp; Vector Search</a>, analytical clickstreams in <a href="/courses/data-engineering">Data Engineering</a>, and k6 load testing in <a href="/courses/performance-load-testing">Performance &amp; Load Testing</a>.</p>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] "Why shouldn’t our Express endpoint just update PostgreSQL and then call Elasticsearch in the same HTTP handler?"</strong><br>
  <em>Sample answer:</em> That is an application Dual-Write: if PostgreSQL commits and the network drops (or the container crashes) before Elasticsearch responds, the index permanently drifts — producing missing documents, stale attributes, or zombie deleted items (11 drifted rows in our starter script). Write both the entity and a <code>search_outbox</code> row in ONE database transaction, then let an asynchronous Bulk Relay push batches with a monotonic <code>version</code> guard.<br>
  <em>Follow-up "why":</em> "Why do we need a monotonic <code>version</code> check if we already use an Outbox?" — Because retries or parallel workers can deliver version 1 after version 2; without <code>external_gte</code> / version guarding, an old retry overwrites newer data.<br>
  <em>Common mistake:</em> Saying "just wrap both calls in a try/catch and retry 3 times in the HTTP handler" — which blocks the request, risks Cloudflare 524 timeouts, and still drifts if the process restarts.</li>

  <li><strong>[1–2 years] "Our Vietnamese typeahead uses a Trie on item titles, yet users searching <code>'quy hoach'</code> or <code>'dijkstra'</code> get zero results. Why, and how do you fix it without blowing up memory?"</strong><br>
  <em>Sample answer:</em> A standard title Trie only indexes prefixes from character 0, so middle-of-title keywords return 0 hits. Switch to an <strong>Edge N-gram inverted index</strong> (folding Unicode NFC Vietnamese diacritics per token) with client debounce (250–300 ms) and a prefix cache (estimated 12.5×–24× origin QPS drop under typical assumptions). Keep full posting lists per gram until AFTER intersecting multi-word <code>AND</code> queries, and add a 1-edit-distance typo fallback plus wildcard/length guardrails.<br>
  <em>Follow-up "why":</em> "Why not just run PostgreSQL <code>ILIKE '%ab%'</code> with <code>pg_trgm</code>?" — Trigrams require at least 3 characters; a 2-character query like <code>'%k6%'</code> extracts 0 trigrams and degrades into a full scan unless paired with prefix matching or cache.<br>
  <em>Common mistake:</em> Truncating each n-gram’s posting list to Top-5 during indexing, which silently breaks multi-word <code>AND</code> intersections.</li>

  <li><strong>[2–3 years] "In a multi-tenant SaaS app using <code>pgvector</code> HNSW, our largest university gets 5 great recommendations, while a smaller university holding 1.8% of the catalog often gets 0 or 1 result. What happened?"</strong><br>
  <em>Sample answer:</em> You hit <strong>Post-Filter starvation</strong>: with default settings (<code>hnsw.iterative_scan = off</code>), pgvector’s HNSW index retrieves at most <code>hnsw.ef_search</code> candidates (default <strong>40</strong>) globally BEFORE PostgreSQL applies <code>WHERE tenant_id = 'uni_demo_1'</code>, so a 1.8% tenant expects fewer than 1 surviving row (mirrored by our simulated <code>ef=40</code> post-filter in Gate 2C averaging <code>0.70/5</code>, starved on <code>50/50</code> queries). Fix it by adding a B-tree index on <code>tenant_id</code> so small tenants run a <strong>Pre-Filter + exact cosine scan</strong> (fast, 100% recall), using <strong>partial HNSW indexes</strong> or <strong><code>PARTITION BY LIST (tenant_id)</code></strong> for large tenants, or enabling <code>SET LOCAL hnsw.iterative_scan = strict_order</code> on <code>pgvector</code> 0.8+ (keeping in mind it is still bounded by <code>hnsw.max_scan_tuples</code>, default <code>20,000</code>, so tiny tenants in huge tables can still starve!).<br>
  <em>Follow-up "why":</em> "Why can’t we skip the Quality Gate when swapping new recommendation tables?" — A bad threshold or broken ETL can wipe out co-occurrence coverage or leak archived items; checking coverage, zero archived leaks, and score spread before atomically flipping <code>serving_pointers</code> keeps production pinned safely on <code>v1</code>.<br>
  <em>Common mistake:</em> Saying "just raise <code>LIMIT</code> from 5 to 50" — raising <code>LIMIT</code> does NOT expand the HNSW candidate pool beyond <code>hnsw.ef_search</code> (default 40), so the small tenant still starves!</li>

  <li><strong>[Senior / Staff] "Walk me through designing a real-time weekly leaderboard and 3-day unique view counter for millions of users that survives Redis memory loss, worker crashes, and Redis Cluster hot shards."</strong><br>
  <em>Sample answer:</em> First, persist every earned XP event in an ACID PostgreSQL <code>score_events</code> ledger with <code>UNIQUE (season_key, user_id, problem_id, reason)</code> as the source of truth. Project rankings into Redis using a 1-RTT Lua script encoding <code>points × TIME_SCALE + clamp(seasonEnd - nowSec)</code> inside 53-bit IEEE-754 integers (breaking ties by earliest achiever) alongside a hash-tagged <code>:pts</code> Hash (or decoding <code>floor(ZSCORE / TIME_SCALE)</code> to save ~42% RAM); after <code>FLUSHALL</code>/OOM, rebuild BOTH ZSET and <code>:pts</code> filtered by <code>WHERE season_key = $1</code>. At millions of users, a single ZSET key is a <strong>hot shard</strong> on Redis Cluster: partition leaderboards by scope/cohort (per-university, per-region, or ~50–100-user league tiers) or cap the global ZSET to Top-K while serving long-tail ranks from score histograms. Second, track multi-day unique viewers with HyperLogLog (<code>PFADD</code> + <code>PFMERGE</code>, ~14 KB/key, ~0.81% standard error). Third, buffer high-frequency view counts across <strong>sharded buffers</strong> <code>views:{buf:0..N-1}:active</code> (avoiding a single <code>{buf}</code> hot shard!), swap each shard atomically via <code>RENAME</code> to <code>views:{buf:k}:flushing:&lt;uuid&gt;</code> (catching <code>ERR no such key</code> on idle cycles), commit into PostgreSQL with <code>flush_batches(batch_id PRIMARY KEY)</code> (batch compression factor <code>≈ writes/s × flush_interval</code>), and on worker startup run non-blocking <code>SCAN</code> to recover and idempotently replay any orphaned <code>flushing:*</code> keys.<br>
  <em>Follow-up "why":</em> "Why not use HyperLogLog to count billable API quota or wallet points?" — HLL has a 0.81% standard error (~95% within ±1.62%) and cannot answer membership queries; probabilistic structures are ONLY for approximate analytics like unique views, never for money, XP, or strict quotas.<br>
  <em>Common mistake:</em> Using <code>HGETALL</code> + <code>DEL</code> (drops concurrent views), using a single <code>{buf}</code> tag or single ZSET for millions of writes (melts one Redis shard), reusing sequential <code>batch-001</code> IDs across restarts (causes silent data loss via <code>duplicate_skipped</code> + <code>DEL</code>), or forgetting to restore Hash <code>:pts</code> during rebuild.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
  <li>Save and run the starter audit <code>node 01-khung-bat-dau.mjs</code> (no npm packages required) and record all 3 baseline <code>FAIL</code> metrics (<code>11</code> drifted search docs, <code>0/5</code> simulated Post-Filter tenant recall, alphabetical tie-break &amp; <code>240 UPDATE/s</code> hot-row WAL/dead-tuple pressure; this unmodified starter file is expected to end with <code>0/3 CUA DAT | ALL_PASS=false</code>).</li>
  <li>Install <code>ioredis</code> (<code>npm init -y &amp;&amp; npm i ioredis</code>), ensure <code>redis-server</code> is on PATH (or start a fresh disposable Redis via <code>redis-server --port 18745 --save "" --appendonly no</code> / Docker + <code>REDIS_URL=redis://127.0.0.1:18745</code> — <strong>WARNING: ONLY point at a disposable Redis, NEVER a dev/staging/production Redis with existing data</strong>, as Gate 3 calls <code>FLUSHALL</code>; the script aborts automatically if <code>DBSIZE &gt; 0</code> unless <code>SA_ALLOW_FLUSHALL=1</code> is set), save and run <code>node 02-loi-giai-tham-khao.mjs</code>, and inspect every Gate 1–3 metric — including live Alias Swap (<code>problems_v2</code>, <code>0</code> drift on <code>v1</code> &amp; <code>v2</code>), live Redis <code>MEMORY USAGE</code>, <code>PFMERGE</code> RAM ratio (<code>101.7×</code>), UUID + <code>SCAN</code> crash recovery, and <code>FLUSHALL</code> rebuild (<code>875 XP</code>).</li>
  <li>Run a custom stricter-tuning drill with environment overrides:<br>
  <code>SA_DEBOUNCE_REQ=2.5 SA_PREFIX_CACHE_PCT=80 SA_MAX_PER_TRACK=1 SA_BOT_ACCOUNTS=150 SA_FLUSH_BATCHES=6 SA_BOT_F5_BURST=500 SA_REDIS_PORT=18747 node 02-loi-giai-tham-khao.mjs</code><br>
  Verify how modelled origin typeahead QPS drops by <code>24.0×</code> (to <code>13.9 req/s</code>), <code>150</code> bots push spam to <code>#2</code> undefended yet are completely stripped (<code>300</code> events removed), diversity spreads across 5 distinct tracks (<code>max 1/track</code>), <code>6</code> Double-Buffer batches collapse <code>1,200</code> demo views by <code>200×</code> while catching a naive retry jump to <code>1,400</code> (keeping <code>1,200</code> via <code>SCAN</code> + <code>flush_batches</code>), and <code>SET NX EX</code> blocks <code>499/500</code> F5 hits.</li>
  <li>Scaffold your Milestone 10 files (<code>docs/10-search-recommendations-and-leaderboards.md</code>, <code>docs/12-adrs/011-search-sync-vector-rec-and-counters.md</code>, and <code>prototypes/10-chapter10-search-rec-lb.mjs</code>) inside <code>my-system-design-portfolio/</code>, run default + 2× stress tests, and tag <code>milestone-10</code>.</li>
</ol><p><strong>Done when:</strong> Your fixed script, your Milestone 10 prototype, and all reference solution runs (default, 2× stress, and custom tuning drill — NOT the unmodified starter baseline) end with <code>ALL_PASS=true</code>, <code>Search-Drift=0</code>, <code>Tenant-Leak=0</code>, <code>Shilling-Rank=0</code>, and <code>Post-Rebuild-XP=875</code>, and your Milestone 10 repo has all 4 deliverables committed and tagged <code>milestone-10</code>. Next up: test your Chapter 10 mastery in <a href="/courses/system-design/learn?lessonSlug=sysd-10-5-quiz">Quiz 10.5</a>, then move on to <a href="/courses/system-design/learn?lessonSlug=sysd-11-1-upload">Lesson 11.1 — Resumable media uploads</a>.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Transactional Outbox &amp; Alias Swap</span><span class="v">Writing search events in the same DB transaction as business rows and flipping a live read alias (v1 → v2) after backfill + mixed-mutation tail catch-up for zero drift and zero downtime.</span></div>
  <div class="kv"><span class="k">Edge N-gram Typeahead</span><span class="v">Inverted index storing prefixes of every normalized token so middle-of-title and multi-word Vietnamese/English queries stay fast without full scans.</span></div>
  <div class="kv"><span class="k">Content-Hash Gating</span><span class="v">Comparing SHA-256 hashes of item text before calling embedding APIs so unchanged items are skipped instead of re-billed.</span></div>
  <div class="kv"><span class="k">Quality Gate &amp; Atomic Pointer Swap</span><span class="v">Validating coverage, zero archived leaks, and score spread on offline recommendation tables before flipping a single serving_pointers row.</span></div>
  <div class="kv"><span class="k">Vector Pre-Filter vs Post-Filter</span><span class="v">Filtering by tenant_id via B-tree/partition before (or iteratively inside, up to max_scan_tuples) ANN vector search so small tenants never starve or leak cross-tenant items.</span></div>
  <div class="kv"><span class="k">53-Bit Composite Tie-Break Score</span><span class="v">Packing points and inverted timestamp inside an exact IEEE-754 double integer (&lt; 2^53) in Redis ZSET so earlier achievers outrank later ties.</span></div>
  <div class="kv"><span class="k">HyperLogLog &amp; PFMERGE</span><span class="v">Probabilistic cardinality structure (~12 KB payload, ~14 KB Redis memory, 0.81% standard error) that merges multi-day unique counts without listing every ID.</span></div>
  <div class="kv"><span class="k">Double-Buffer Atomic RENAME &amp; SCAN Recovery</span><span class="v">Swapping a hash-tagged active buffer to flushing:&lt;uuid&gt; (handling no-such-key), recovering orphans via SCAN on restart, and committing via flush_batches(batch_id) with sharded {buf:0..N} tags at scale.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Search synchronization fails silently under Dual-Write: pair a Transactional Outbox, Bulk retries, monotonic <code>version</code> guards, and a real Alias Swap (<code>problems_v1→problems_v2</code>) handling mid-backfill INSERT/UPDATE/DELETE to converge to zero drift, and use uncapped Edge N-gram postings + debounce + prefix cache for bilingual typeahead.</li>
  <li>Never compute similarity brute-force online: move co-occurrence and vector work to a 3-tier pipeline guarded by Content-Hash Gating, dwell-time anti-shilling, Quality Gates, Over-fetch Top-15, and multi-tenant Pre-Filtering (B-tree index on <code>tenant_id</code> for small tenants, partial HNSW / partitioning for large tenants, or <code>pgvector</code> <code>iterative_scan</code> within <code>max_scan_tuples</code>).</li>
  <li>Real-time leaderboards need 53-bit composite tie-breaking in a 1-RTT hash-tagged Lua script backed by an ACID <code>score_events</code> ledger so an OOM/<code>FLUSHALL</code> rebuild restores BOTH ZSET and <code>:pts</code> for the exact season; at millions of users, partition by cohort/league or cap the global ZSET to avoid a Redis Cluster hot shard.</li>
  <li>HyperLogLog <code>PFMERGE</code> cuts multi-day unique-viewer RAM by <code>100×–200×</code> compared to Exact SETs (with ~0.81% standard error) — ideal for approximate analytics, strictly forbidden for money, XP, or hard quotas.</li>
  <li>High-frequency view counters protect PostgreSQL hot rows (whose ceiling is <code>≈ 1 / lock_hold_time</code> plus WAL/dead-tuple pressure) via hash-tagged Double-Buffer atomic <code>RENAME</code> with UUID batch IDs, <code>no-such-key</code> handling, <code>SCAN</code> orphan recovery, and idempotent <code>flush_batches</code> — collapsing DB transactions by roughly <code>writes/s × flush_interval</code> (and sharding buffers across <code>{buf:0..N}</code> to avoid a hot Redis shard).</li>
</ul>

<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Official Documentation</span><span class="lc-sub">Authoritative reference for ACID transactions, partial indexes, MVCC, full-text search, and pg_trgm referenced in Gates 1–3.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">🔴</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation</span><span class="lc-sub">Reference for Sorted Sets, Lua scripting, Cluster hash tags, SCAN, HyperLogLog (PFADD/PFMERGE), and atomic RENAME used live in Gate 3.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/explicit-locking.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL — Explicit Locking &amp; MVCC Contention</span><span class="lc-sub">Explains row-level UPDATE locking (ceiling ≈ 1 / lock_hold_time) and MVCC/WAL churn when high-frequency counters are not batched.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google Site Reliability Engineering (SRE Book)</span><span class="lc-sub">Production engineering practices for graceful degradation, error budgets, idempotent batch recovery, and handling cascading load.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Documentation</span><span class="lc-sub">Reference for built-in node:sqlite, node:crypto (randomUUID/SHA-256), and node:perf_hooks used across all runnable Lab 10 verification scripts.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 10 · Bài 10.4 · Lab tổng hợp &amp; Mốc dự án cuối khoá 10</span>
<h2>Kiểm toán hệ tìm kiếm, gợi ý và bảng xếp hạng thời gian thực qua 3 cửa xác minh chạy thật</h2>
<p class="lead">Chỉ một đoạn ghi kép (dual-write) sơ hở là chỉ mục tìm kiếm lệch dần so với cơ sở dữ liệu (CSDL), một câu truy vấn vector lọc sau (post-filter) làm trường nhỏ bị đói kết quả, và việc bắn thẳng từng lệnh <code>UPDATE views = views + 1</code> vào một dòng nóng sẽ tạo áp lực WAL/dead-tuple liên tục đồng thời đụng trần thông lượng <code>≈ 1 / thời gian giữ khoá</code> ngay khi giao dịch chậm đi hoặc lưu lượng tăng vọt. Trong bài lab này, bạn tự tay kiểm toán và sửa trọn 3 điểm mù Chương 10 trên hệ thống mẫu SkillArena (<code>skillarena.vn</code>) bằng mã chạy độc lập trên <code>node:sqlite</code>, <code>node:crypto</code> và <code>redis-server 8.2.2</code>, rồi hoàn thiện Mốc dự án 10 kèm <code>ADR-011</code> cho đề tài của chính bạn.</p>

<div class="callout ok"><p>↪ Đã học ở các khoá trước: tìm kiếm toàn văn PostgreSQL ở <a href="/courses/postgresql/learn?lessonSlug=postgresql-13-3-full-text-search">PostgreSQL 13.3</a> và trigram ở <a href="/courses/postgresql/learn?lessonSlug=postgresql-13-4-trigram">PostgreSQL 13.4</a>, cấu trúc cây tiền tố Trie ở <a href="/courses/dsa-interview/learn?lessonSlug=dsa-5-5-trie">Luyện phỏng vấn thuật toán 5.4</a>, cache phía server bằng Redis và mẫu Transactional Outbox ở <a href="/courses/api-design/learn?lessonSlug=api-9-1-server-cache">API Design 9.2</a> &amp; <a href="/courses/api-design/learn?lessonSlug=api-12-3-mo-rong">12.5</a>, cùng Sorted Set, HyperLogLog và bộ đếm Redis cơ bản ở <a href="/courses/redis/learn?lessonSlug=rd-4-4-zset-thuc-te">Redis 4.4</a>, <a href="/courses/redis/learn?lessonSlug=rd-3-4-hyperloglog">3.4</a> &amp; <a href="/courses/redis/learn?lessonSlug=rd-3-2-bo-dem">3.2</a>. Bài lab này không giảng lại phần cơ bản đó mà ghép trọn 3 trụ cột Chương 10 (Bài 10.1–10.3) thành một cuộc kiểm toán kiến trúc khép kín có số đo thật, đồng bộ chỉ mục không lệch, lọc trước vector đa trường và chạy thật trên Redis 8.2.2 + SQLite WAL ghi đĩa.</p></div>

<h3>1. Bối cảnh thực tế &amp; Đề bài Lab 10: Giải cứu 3 điểm mù của SkillArena trước mùa thi VN DevQuest 2026</h3>
<p>Hãy hình dung bạn đang điều hành một <strong>thư viện luyện thi quốc gia kết hợp nhà thi đấu lập trình</strong> với <strong>3 quầy phục vụ liên thông</strong>. Ở Quầy 1 (Tìm kiếm &amp; Gợi ý gõ — Search &amp; Typeahead), nếu thủ thư tự ghi sổ chính rồi mới chạy sang sửa thẻ tra cứu, hễ hành lang kẹt là thẻ tra cứu mất đồng bộ — còn nhân viên lễ tân chỉ xếp thẻ theo chữ cái đầu sẽ bó tay khi sinh viên tìm một cụm từ nằm giữa tên bài và không gõ dấu tiếng Việt. Ở Quầy 2 (Gợi ý &amp; Tìm kiếm Vector — Recommendations &amp; Vector Search), không thể bắt hàng nghìn thí sinh đứng chờ trong khi thủ thư so từng cặp đề thi từ đầu; bạn cần kệ gợi ý soạn sẵn ban đêm, có người kiểm định chất lượng (Quality Gate) trước khi lật biển tên kệ, nhóm theo ngữ nghĩa chứ không chỉ từ trùng mặt chữ, và ngăn vách cứng theo từng trường để Trường A không bao giờ thấy đề nội bộ của Trường B. Ở Quầy 3 (Bảng xếp hạng, Đếm người xem duy nhất &amp; Bộ đếm lượt xem — Leaderboards, Unique Viewers &amp; Counters), bảng điểm điện tử phải xử lý hoà điểm theo nguyên tắc ai đạt trước xếp trên, đếm lượng người xem duy nhất gộp 3 ngày thi trong một cuốn sổ bỏ túi cố định thay vì chép tên từng người, và dùng 2 thùng phiếu hoán đổi luân phiên để các lượt xem dồn dập không cày nát sổ cái chính từng dòng một.</p>

<p>Đội của bạn đang vận hành <strong>SkillArena (<code>skillarena.vn</code>)</strong> — nền tảng luyện bài tập lập trình và khoá học ngắn tại Việt Nam, chuẩn bị mở mùa thi sinh viên <em>VN DevQuest 2026</em>: <strong>120.000 người học hoạt động hằng ngày (DAU)</strong> tìm kiếm trong <strong>80.000 bài tập và tài liệu</strong>, nhận gợi ý bài tương tự trong không gian riêng của từng trường đại học, và đua bảng xếp hạng điểm XP theo tuần với <strong>1.200 lượt xem/giây lúc đỉnh</strong>. Bản mẫu hiện tại đang trượt cả 3 cửa kiểm toán Chương 10. Nhiệm vụ của bạn là sửa lần lượt từng cửa cho tới khi mọi bất biến đều đạt chuẩn ở cả cấu hình mặc định lẫn kịch bản tải nặng (stress) gấp <strong>2×</strong>.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Cửa 1 · 10.1</span><span class="lz-t">Tìm kiếm &amp; Typeahead</span><span class="lz-d">Ước tính mức giảm QPS gõ phím bằng debounce + cache tiền tố, thay Ghi kép bằng Outbox + Bulk + chốt version + Tráo bí danh thật v1→v2 (kèm INSERT/UPDATE/DELETE giữa lúc backfill), và xử lý từ giữa tiêu đề Việt-Anh bằng Edge N-gram không cắt trần sớm.</span></div>
  <div class="lz-step"><span class="lz-k">Cửa 2 · 10.2</span><span class="lz-t">Gợi ý 3 tầng &amp; Vector</span><span class="lz-d">Bỏ brute-force online sang tính trước Top-K + Cổng băm nội dung (Content-Hash Gating), kiểm duyệt bằng Quality Gate trước khi tráo con trỏ nguyên tử, chặn bot shilling bằng lọc thời gian đọc và chuyển vector đa trường sang Lọc trước (Pre-Filter).</span></div>
  <div class="lz-step"><span class="lz-k">Cửa 3 · 10.3</span><span class="lz-t">BXH 53-bit, HLL &amp; Gom lô</span><span class="lz-d">Chạy thật trên Redis 8.2.2 + SQLite WAL ghi đĩa: Lua phá hoà 53-bit + Around-Me, gộp 3 ngày HyperLogLog PFMERGE, Double-Buffer RENAME (UUID batchId + chặn no-such-key + SCAN hồi phục) + flush_batches luỹ đẳng, dựng lại sau FLUSHALL và chống F5 bằng SET NX EX.</span></div>
</div>

<p><strong>Bảng tra nhanh nối 3 cửa Lab 10 về đúng 3 bài dạy Chương 10:</strong></p>
<table>
  <thead>
    <tr><th>Cửa</th><th>Bài Chương 10</th><th>Điểm mù phải diệt tận gốc</th><th>Tiêu chí đạt kiểm được bằng máy</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Cửa 1</strong></td><td><a href="/courses/system-design/learn?lessonSlug=sysd-10-1-tim-kiem">10.1 — Tìm kiếm và gợi ý gõ như một hệ thống</a></td><td>QPS gõ phím thô (<code>333,3 req/s</code>), Ghi kép làm lệch chỉ mục (<code>11</code> bản ghi thiếu/cũ/xác sống), typeahead chỉ khớp đầu chuỗi mù từ giữa tên (<code>"quy hoach"</code> → <code>0</code>)</td><td>Ước tính QPS typeahead về gốc giảm <code>12,5×</code> (<code>26,7 req/s</code>), Outbox + Bulk có retry + chốt <code>version</code> (<code>IGNORED_STALE</code>) + Tráo bí danh thật <code>problems_v1→problems_v2</code> chịu được INSERT/UPDATE/DELETE giữa backfill với <code>lech=0</code> ở cả <code>v1</code> &amp; <code>v2</code>, Edge N-gram khớp từ giữa/nhiều từ/lỗi gõ &amp; chặn đủ 3 ca xấu</td></tr>
    <tr><td><strong>Cửa 2</strong></td><td><a href="/courses/system-design/learn?lessonSlug=sysd-10-2-goi-y">10.2 — Gợi ý: pipeline offline và phục vụ online</a></td><td>Brute-force online <code>10.240 MFLOP/s</code>, nhúng lại 100% mỗi ngày (<code>$24/tháng</code>), Post-Filter làm trường <code>uni_demo_1</code> đói (<code>0/5</code> ở mô phỏng khởi đầu), Top-5 ngây thơ hụt còn <code>2/5</code> thẻ, bot shilling</td><td>Tính trước Top-30 (<code>375 cmp/s</code>) + <code>halfvec</code> (giảm <code>50%</code> RAM) + Content-Hash Gate (bỏ qua <code>13/15</code>, <code>$0,06/tháng</code>), Quality Gate trượt giữ <code>v1</code> &amp; đạt tráo <code>v1→v2</code>, Over-fetch Top-15 trả đủ <code>5/5</code>, Cold-Start chạy tốt, bot bị loại, Pre-Filter đạt <code>5,00/5</code> với <code>0</code> rò rỉ đa trường</td></tr>
    <tr><td><strong>Cửa 3</strong></td><td><a href="/courses/system-design/learn?lessonSlug=sysd-10-3-bang-xep-hang">10.3 — Bảng xếp hạng và bộ đếm thời gian thực</a></td><td>Phá hoà ZSET theo bảng chữ cái (<code>sv_tuan</code> thắng <code>sv_linh</code> dù về sau 2h), Exact SET tốn RAM (<code>1,43 MB/bài</code>), cộng thô 3 ngày đội <code>+45%</code>, <code>UPDATE</code> trực tiếp dòng nóng (<code>240/s</code> gây áp lực WAL/dead-tuple; trần <code>≈ 1/thời gian giữ khoá</code>)</td><td>Chạy thật Redis 8.2.2: Lua 53-bit xếp <code>sv_linh #1</code>, Around-Me chạy đúng, <code>PFMERGE</code> 3 ngày tốn <code>14,0 KB</code> (nhỏ hơn SET <code>101,7×</code>, sai số <code>+0,44%</code>), Double-Buffer dùng UUID + xử lý <code>no-such-key</code> + <code>SCAN</code> hồi phục gom TX (hệ số <code>≈ lượt ghi/s × chu kỳ xả</code>), <code>flush_batches</code> chặn cộng đôi sau sập, <code>FLUSHALL</code> dựng lại đủ ZSET + Hash <code>:pts</code>, <code>SET NX EX</code> chặn <code>199/200</code> bot F5</td></tr>
  </tbody>
</table>

<h4>Cửa 1 · Đồng bộ chỉ mục tìm kiếm, Tráo bí danh không gián đoạn &amp; Typeahead Việt-Anh (<a href="/courses/system-design/learn?lessonSlug=sysd-10-1-tim-kiem">Bài 10.1</a>)</h4>
<ol>
  <li>Tính lại lưu lượng Typeahead đỉnh sau khi bật <strong>debounce</strong> (gộp phím gõ, còn <code>3,2 req/lượt</code>) và <strong>cache tiền tố (prefix cache)</strong> (tỉ lệ trúng <code>70%</code>), đưa ra mức giảm ước tính theo mô hình từ QPS gõ thô (<code>333,3 req/s</code>) xuống QPS đánh về máy chủ gốc (<code>12 / (3,2 × 0,30) = 12,5×</code>).</li>
  <li>Thay Ghi kép (Dual-Write) trên <code>node:sqlite</code> bằng <strong>Transactional Outbox</strong> (ghi bảng <code>problems</code> và <code>search_outbox</code> trong cùng 1 giao dịch <code>BEGIN IMMEDIATE ... COMMIT</code>), kèm <strong>Bulk Relay</strong> (gửi lô + thử lại khi lỗi mạng), chốt <strong><code>version</code> tăng đơn điệu</strong> (hành vi <code>external_gte</code> trả <code>IGNORED_STALE</code> khi gói cũ tới trễ), và quy trình <strong>Tráo bí danh thật không downtime (<code>liveReadAlias: problems_v1 → problems_v2</code>)</strong>: chốt mốc <code>high_water_mark</code>, đổ dữ liệu vào <code>v2</code> có bộ phân tích bỏ dấu tiếng Việt trong khi <strong>5 biến động hỗn hợp (2 INSERT, 2 UPDATE, 1 DELETE) chen vào giữa lúc backfill</strong>, phát lại đuôi sự kiện vào cả <code>v1</code> (phòng rollback) lẫn <code>v2</code>, lật con trỏ bí danh thật, và kiểm chứng <code>0</code> lệch trên cả hai chỉ mục.</li>
  <li>Dựng và đo tốc độ <strong>Quét tuyến tính (Linear Scan) vs Trie Top-K vs Edge N-gram</strong> trên <code>15.000</code> cụm từ Việt-Anh (<code>30.000</code> ở kịch bản stress 2×) <strong>KHÔNG cắt trần danh sách posting trước khi giao <code>AND</code></strong>; kiểm chứng Edge N-gram tìm đúng từ nằm giữa tiêu đề (<code>"quy hoach"</code>, <code>"redis lua"</code>), tự sửa lỗi gõ sai 1 ký tự (<code>"dijktra"</code> → <code>"dijkstra"</code>) và chốt chặn đầu vào (chặn chuỗi <code>&lt; 2</code> ký tự, chặn wildcard <code>*</code> gây treo máy, cắt trần <code>64</code> ký tự).</li>
</ol>

<h4>Cửa 2 · Pipeline gợi ý 3 tầng, Chống shilling &amp; Tìm kiếm Vector đa trường (<a href="/courses/system-design/learn?lessonSlug=sysd-10-2-goi-y">Bài 10.2</a>)</h4>
<ol>
  <li>Ước lượng sự khác biệt giữa quét cosin trực tiếp lúc đọc (brute-force <code>10.240,0 MFLOP/s</code>) với phục vụ danh sách Top-30 tính trước (<code>375 cmp/s</code>), so sánh RAM <code>float32</code> với <code>halfvec (float16)</code> + chỉ mục HNSW, và áp <strong>Cổng băm nội dung (Content-Hash Gating)</strong> để bỏ qua bài không đổi nội dung (bỏ qua <code>13/15</code> bài trên SQLite, ước tính cắt chi phí nhúng từ <code>$24,00</code> xuống <code>$0,06/tháng</code>).</li>
  <li>Xây pipeline offline trên <code>node:sqlite</code> kết hợp đồng xuất hiện có co cụm chống nhiễu (shrinkage co-occurrence: <code>(pw / sqrt(nA × nB)) × (pw / (pw + 5))</code>) và điểm vector giả lập theo luật (<code>vecSimMock</code> đóng vai thay thế khi chạy cục bộ không gọi API embedding), được bảo vệ bởi <strong>Cổng kiểm định chất lượng (Quality Gate)</strong> (kiểm chứng CẢ ca cố tình làm trượt để <code>serving_pointers</code> giữ nguyên <code>v1</code> LẪN ca đạt chuẩn tráo nguyên tử <code>v1 → v2</code>). Kiểm chứng <strong>Lấy dư (Over-fetch) Top-15</strong> bù đủ <code>5/5</code> thẻ kèm trần đa dạng <code>MAX_PER_TRACK</code> sau khi loại bài đã làm, <strong>Khởi động lạnh mục mới (Item Cold-Start)</strong> phục vụ bài mới tinh <code>PRB-NEW</code> nhờ vector, và <strong>lọc thời gian đọc (<code>dwell &gt;= 60s</code>)</strong> quét sạch bài rác <code>PRB-SPAM</code> do <code>90</code> bot shilling bơm lên.</li>
  <li>Đo tốc độ <code>16.000 × 128 chiều</code> (<code>32.000</code> ở stress 2×) trên mảng <code>Float32Array</code> đã chuẩn hoá: minh hoạ phép tính tích vô hướng cosine bằng hai vector 8 chiều giả lập (<code>0,999</code> — chỉ để minh hoạ công thức, KHÔNG chứng minh khả năng hiểu ngữ nghĩa của model thật), đo đánh đổi tốc độ/độ phủ (Recall@10) giữa Quét chính xác (Exact Scan) và IVF (<code>nprobe = 1 / 4 / 12</code>), và so <strong>mô phỏng Lọc sau (Post-Filter)</strong> (tập ứng viên toàn cục <code>40</code> phản ánh <code>hnsw.ef_search = 40</code> mặc định của pgvector, làm <code>uni_demo_1</code> đói còn <code>0,70/5</code>) với <strong>Lọc trước đa trường (Pre-Filter)</strong> (<code>5,00/5</code>, <code>0</code> rò rỉ dữ liệu trường khác).</li>
</ol>

<h4>Cửa 3 · Bảng xếp hạng 53-bit, HyperLogLog gộp 3 ngày &amp; Bộ đếm gom lô chịu sập (<a href="/courses/system-design/learn?lessonSlug=sysd-10-3-bang-xep-hang">Bài 10.3</a>)</h4>
<ol>
  <li>Chạy thật trên <code>redis-server 8.2.2</code> + <code>ioredis</code>: viết script Lua nguyên tử <strong>phá hoà bằng điểm ghép 53-bit</strong> (<code>points × 10^6 + clamp(seasonEnd - nowSec, 0, 999999)</code>) gắn chung nhãn băm Redis Cluster (hash tag <code>{lb:devquest:2026-W50}</code> + <code>{lb:devquest:2026-W50}:pts</code>) để người đạt <code>1500 XP</code> trước (<code>sv_linh</code>) xếp trên người đạt sau (<code>sv_tuan</code>); đo RAM thật bằng <code>MEMORY USAGE ... SAMPLES 0</code> trên <code>8.000</code> người học, kiểm chứng <strong>Xung quanh tôi (Around-Me)</strong> cho <code>sv_khanh</code>, và đo p50/p95 qua 300 lượt đọc &amp; ghi Lua.</li>
  <li>Đo thật bước nhảy RAM <strong>thưa → đặc (sparse → dense)</strong> của HyperLogLog (<code>10 → 200 → 1.500 → 10.000</code> phần tử) và chạy gộp 3 ngày thi <strong><code>PFMERGE</code></strong> trên <code>30.000</code> người xem duy nhất (<code>60.000</code> ở stress 2×), so thẳng với Exact <code>SET</code> (<code>SUNIONSTORE</code>) và cách cộng thô từng ngày.</li>
  <li>Chạy song song <code>node:sqlite</code> ghi đĩa thật (<code>WAL + FULL</code>) và Redis: so sánh <code>UPDATE</code> trực tiếp mỗi lượt xem với <strong>Hoán đổi bộ đệm kép (Double-Buffer) bằng <code>RENAME views:{buf}:active views:{buf}:flushing:&lt;uuid&gt;</code></strong> dùng <code>randomUUID()</code> làm <code>batchId</code> duy nhất qua mọi lần restart và xử lý an toàn lỗi <code>ERR no such key</code> lúc không có lưu lượng; giả lập worker sập SAU <code>COMMIT</code> SQLite và TRƯỚC <code>DEL</code> Redis (mất sạch biến trong RAM), sau đó quét tìm khoá <code>flushing:*</code> mồ côi bằng <strong><code>SCAN</code></strong> (tuyệt đối không dùng <code>KEYS *</code>) để đối chiếu retry ngây thơ (cộng đôi!) với bảng <code>flush_batches(batch_id PRIMARY KEY)</code> luỹ đẳng; giả lập thảm hoạ <code>FLUSHALL</code> rồi dựng lại <strong>cả ZSET lẫn Hash <code>:pts</code></strong> từ sổ cái <code>score_events WHERE season_key = '2026-W50'</code> (lọc bỏ mùa cũ <code>2026-W49</code>) + cộng tiếp <code>+25 XP</code> để kiểm chứng ra <code>875</code> (không tụt về <code>25</code>); và dùng <code>SET NX EX</code> chặn <code>199/200</code> cú bấm F5 của bot.</li>
</ol>

<h3>2. Mã khởi đầu (đủ mã, tự chạy độc lập) — tận mắt thấy cả 3 điểm mù Chương 10 hỏng bằng con số</h3>
<p>Lưu trọn vẹn tệp khởi đầu dưới đây thành <code>01-khung-bat-dau.mjs</code> rồi chạy thẳng — <strong>KHÔNG cần cài bất kỳ gói npm nào</strong> cho tệp khởi đầu này (Node 22.13+ / 23.4+ chạy <code>node:sqlite</code> không cần cờ; Node 22.5–22.12 cũ hơn thêm <code>--experimental-sqlite</code>). Khác với bản in cứng chữ <code>FAIL</code>, mọi cửa trong khung đều tính điều kiện <code>PASS</code>/<code>FAIL</code> thật: bản gốc chưa sửa sẽ cho <code>0/3 CUA DAT | ALL_PASS=false</code>, còn khi bạn sửa đúng từng cửa thì chính các điều kiện kiểm đó sẽ tự chuyển sang <code>PASS</code>. Hãy để ý rõ phần nào trong khung chạy thật trên SQLite (lệch Ghi kép), phần nào là ước tính nhanh (QPS, MFLOP/s, RAM, giả định trùng lặp 3 ngày 45%) và phần nào là mô phỏng nhẹ trong RAM (Post-Filter tập 40, lọc Top-5, 90 bot bấm 3s đấu 40 người thật, thứ tự <code>ZREVRANGE</code> theo bảng chữ cái — phần chạy thật trên Redis 8.2.2 + SQLite WAL nằm ở bản lời giải và bản hoàn thiện của bạn).</p>

<pre><code class="language-bash"><span class="tok-comment"># Lưu trọn mã khởi đầu bên dưới thành 01-khung-bat-dau.mjs rồi chạy:</span>
node 01-khung-bat-dau.mjs
<span class="tok-comment"># (Nếu chạy trong kho bài học: node chay/sysd-10-4-lab/01-khung-bat-dau.mjs)</span></code></pre>

<pre><code class="language-javascript">// chay/sysd-10-4-lab/01-khung-bat-dau.mjs
// KHUNG BAT DAU LAB CHUONG 10 — SkillArena (skillarena.vn, VN DevQuest 2026)
// Chay doc lap (khong can npm install; Node 22.13+ chay node:sqlite khong can co;
// Node 22.5-22.12 them --experimental-sqlite).
// Ban goc chua sua se tinh dieu kien PASS/FAIL that va ra 0/3 CUA DAT (ALL_PASS=false).
// Nguoi hoc sua tung cua ngay trong tep nay (hoac viet tep moi) cho toi khi ALL_PASS=true.

import { DatabaseSync } from 'node:sqlite';

const safetyTimer = setTimeout(() =&gt; {
  console.error('Qua thoi gian cho phep (18s), tu thoat.');
  process.exit(1);
}, 18_000);
safetyTimer.unref();

const CFG = {
  dau: Number(process.env.SA_DAU ?? 120_000),
  searchesPerUserDay: Number(process.env.SA_SEARCHES_DAY ?? 4),
  peakMult: Number(process.env.SA_PEAK_MULT ?? 5),
  avgKeystrokes: Number(process.env.SA_AVG_KEYS ?? 12),
  debounceReq: Number(process.env.SA_DEBOUNCE_REQ ?? 12),       // chua debounce = 12 req
  prefixCachePct: Number(process.env.SA_PREFIX_CACHE_PCT ?? 0), // chua cache = 0%
  catalogItems: Number(process.env.SA_ITEMS ?? 80_000),
  embedDim: Number(process.env.SA_EMBED_DIM ?? 1536),
  syncOps: Number(process.env.SA_SYNC_OPS ?? 180),
  syncFailPct: Number(process.env.SA_SYNC_FAIL_PCT ?? 10),
  uniqueViewers3d: Number(process.env.SA_UNIQUE_3D ?? 30_000),
  viewsPerSecPeak: Number(process.env.SA_VIEW_PEAK_S ?? 1_200),
  hotItemSharePct: Number(process.env.SA_HOT_SHARE_PCT ?? 20),
  // Cac co bat/tat de nguoi hoc chuyen doi tung co che khi sua khung nay:
  usePrecomputeTopK: false,
  useContentHashGate: false,
  minDwellSec: 0,           // 0s = chua loc bot bam 3s
  overfetchLimit: 5,        // 5 = Top-5 ngay tho
  useTenantPreFilter: false,
  useComposite53Bit: false, // false = mo phong ZREVRANGE mac dinh theo alphabet
  useHllMerge: false,       // false = uoc luong cong tho 3 ngay (trung lap gia dinh 45%)
  useDoubleBuffer: false,   // false = ghi truc tiep moi luot xem
};

function makeRng(seed = 20261207) {
  let s = seed &gt;&gt;&gt; 0;
  return () =&gt; {
    s = (Math.imul(1664525, s) + 1013904223) &gt;&gt;&gt; 0;
    return s / 4294967296;
  };
}
const fmt = (n, d = 1) =&gt; n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
const fmtInt = (n) =&gt; Math.round(n).toLocaleString('en-US');

console.log('=== SKILLARENA (skillarena.vn) — KIEM TOAN 3 DIEM MU CHUONG 10 (BAN KHOI DAU) ===');
console.log(
  &#96;Gia dinh: DAU=&#36;{fmtInt(CFG.dau)} | items=&#36;{fmtInt(CFG.catalogItems)} | embedDim=&#36;{CFG.embedDim} | peakMult=&#36;{CFG.peakMult}x | viewPeak=&#36;{fmtInt(CFG.viewsPerSecPeak)}/s&#96;
);

// ============================================================================
// CUA 1 (10.1): Dual-Write lech chi muc + go phim tho + typeahead mu tu giua chuoi
// ============================================================================
const peakSearchQps = ((CFG.dau * CFG.searchesPerUserDay) / 86_400) * CFG.peakMult;
const rawTypeaheadQps = peakSearchQps * CFG.avgKeystrokes;
const originTypeaheadQps = peakSearchQps * CFG.debounceReq * (1 - CFG.prefixCachePct / 100);
const qpsCutRatio = rawTypeaheadQps / Math.max(0.001, originTypeaheadQps);

const db1 = new DatabaseSync(':memory:');
db1.exec(&#96;
  CREATE TABLE problems (
    problem_id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    difficulty TEXT NOT NULL,
    deleted INTEGER NOT NULL DEFAULT 0,
    version INTEGER NOT NULL DEFAULT 1
  );
&#96;);
const searchIndexNaive = new Map();
const rng1 = makeRng(10101);
const createdIds = [];
let dualWriteErrors = 0;

const insProb = db1.prepare('INSERT INTO problems(problem_id, title, difficulty, deleted, version) VALUES (?, ?, ?, 0, 1)');
const updProb = db1.prepare('UPDATE problems SET difficulty = ?, version = version + 1 WHERE problem_id = ?');
const delProb = db1.prepare('UPDATE problems SET deleted = 1, version = version + 1 WHERE problem_id = ?');
const getProb = db1.prepare('SELECT problem_id, title, difficulty, deleted, version FROM problems WHERE problem_id = ?');

for (let i = 1; i &lt;= CFG.syncOps; i++) {
  const roll = rng1();
  const engineDrops = rng1() * 100 &lt; CFG.syncFailPct;
  if (createdIds.length &lt; 30 || roll &lt; 0.5) {
    const id = &#96;PRB-&#36;{String(createdIds.length + 1).padStart(4, '0')}&#96;;
    const title = &#96;Bai tap quy hoach dong va do thi &#36;{createdIds.length + 1}&#96;;
    const diff = i % 2 === 0 ? 'MEDIUM' : 'EASY';
    insProb.run(id, title, diff);
    createdIds.push(id);
    if (!engineDrops) searchIndexNaive.set(id, { title, difficulty: diff, version: 1 });
    else dualWriteErrors++;
  } else if (roll &lt; 0.8) {
    const id = createdIds[Math.floor(rng1() * createdIds.length)];
    const cur = getProb.get(id);
    if (cur &amp;&amp; cur.deleted === 0) {
      const nextDiff = cur.difficulty === 'HARD' ? 'MEDIUM' : 'HARD';
      updProb.run(nextDiff, id);
      if (!engineDrops) searchIndexNaive.set(id, { title: cur.title, difficulty: nextDiff, version: cur.version + 1 });
      else dualWriteErrors++;
    }
  } else {
    const id = createdIds[Math.floor(rng1() * createdIds.length)];
    const cur = getProb.get(id);
    if (cur &amp;&amp; cur.deleted === 0) {
      delProb.run(id);
      if (!engineDrops) searchIndexNaive.delete(id);
      else dualWriteErrors++;
    }
  }
}

const activeDbRows = db1.prepare('SELECT problem_id, title, difficulty, version FROM problems WHERE deleted = 0').all();
const activeDbMap = new Map(activeDbRows.map((r) =&gt; [r.problem_id, r]));
let missingIdx = 0;
let staleIdx = 0;
let zombieIdx = 0;
for (const [id, row] of activeDbMap) {
  const hit = searchIndexNaive.get(id);
  if (!hit) missingIdx++;
  else if (hit.difficulty !== row.difficulty) staleIdx++;
}
for (const id of searchIndexNaive.keys()) {
  if (!activeDbMap.has(id)) zombieIdx++;
}
const totalDrift = missingIdx + staleIdx + zombieIdx;

const sampleTitles = [
  'Thuat toan quy hoach dong tren cay',
  'Toi uu hoa duong di ngan nhat Dijkstra',
  'Thiet ke Redis Lua cho gioi han tan suat',
];
const naiveQuery = 'quy hoach';
const naiveMatches = sampleTitles.filter((t) =&gt; t.toLowerCase().startsWith(naiveQuery)).length;
db1.close();

const gate1Pass = totalDrift === 0 &amp;&amp; naiveMatches &gt;= 1 &amp;&amp; qpsCutRatio &gt;= 5;

console.log('&#92;n[CUA 1 · 10.1] Tim kiem &amp; Typeahead (Dual-Write chay that tren SQLite + uoc luong QPS)');
console.log(
  &#96;  Uoc luong QPS typeahead ve goc: &#36;{fmt(originTypeaheadQps)} req/s (go tho &#36;{fmt(rawTypeaheadQps)} req/s, giam &#36;{fmt(qpsCutRatio)}x)&#96;
);
console.log(
  &#96;  Dual-Write (&#36;{CFG.syncOps} thao tac, mang rot &#36;{CFG.syncFailPct}%): loi mang=&#36;{dualWriteErrors} | DB active=&#36;{activeDbMap.size} | Index=&#36;{searchIndexNaive.size}&#96;
);
console.log(&#96;  Lech chi muc: Thieu=&#36;{missingIdx} | Sai do kho=&#36;{staleIdx} | Xac song=&#36;{zombieIdx} | TONG LECH=&#36;{totalDrift}&#96;);
console.log(&#96;  Typeahead prefix-only cho "&#36;{naiveQuery}" (tu giua tieu de): &#36;{naiveMatches}/1 ket qua&#96;);
console.log(&#96;  =&gt; TRANG THAI CUA 1: &#36;{gate1Pass ? 'PASS' : 'FAIL'}&#96;);

// ============================================================================
// CUA 2 (10.2): Uoc luong brute-force + mo phong Post-Filter + Top-5 + bot shilling
// ============================================================================
const recPeakQps = ((CFG.dau * 6) / 86_400) * CFG.peakMult;
const onlineBruteMflops = (recPeakQps * CFG.catalogItems * CFG.embedDim * 2) / 1e6;
const float32Mb = (CFG.catalogItems * CFG.embedDim * 4) / (1024 * 1024);
const monthlyEmbedUsd = CFG.useContentHashGate
  ? ((CFG.catalogItems * 0.08 * 500) / 1e6) * 0.02
  : ((CFG.catalogItems * 500 * 30) / 1e6) * 0.02;

// Mo phong Post-Filter (tap ung vien toan cuc 40 nhu hnsw.ef_search mac dinh) vs Pre-Filter
const rng2 = makeRng(20202);
const tenantDocs = Array.from({ length: 4_000 }, (_, i) =&gt; ({
  id: i,
  tenant: rng2() &lt; 0.018 ? 'uni_demo_1' : 'uni_other',
  score: rng2(),
}));
const tenantResultCount = CFG.useTenantPreFilter
  ? tenantDocs.filter((d) =&gt; d.tenant === 'uni_demo_1').sort((a, b) =&gt; b.score - a.score).slice(0, 5).length
  : tenantDocs.sort((a, b) =&gt; b.score - a.score).slice(0, 40).filter((d) =&gt; d.tenant === 'uni_demo_1').slice(0, 5).length;

// Mo phong Top-5 ngay tho vs Over-fetch khi nguoi dung da giai 3 bai dau
const rankedCandidates = ['PRB-01', 'PRB-02', 'PRB-03', 'PRB-04', 'PRB-05', 'PRB-06', 'PRB-07', 'PRB-08'];
const solvedByUser = new Set(['PRB-01', 'PRB-02', 'PRB-04']);
const visibleCards = rankedCandidates.slice(0, CFG.overfetchLimit).filter((id) =&gt; !solvedByUser.has(id)).slice(0, 5).length;

// Mo phong bot shilling bam 3s (chay that trong RAM): 90 bot bam PRB-SPAM 3s vs 40 nguoi that doc 180s
const rawClicks = [
  ...Array.from({ length: 40 }, () =&gt; ({ item: 'PRB-GOOD', dwell: 180 })),
  ...Array.from({ length: 90 }, () =&gt; ({ item: 'PRB-SPAM', dwell: 3 })),
];
const keptClicks = rawClicks.filter((c) =&gt; c.dwell &gt;= CFG.minDwellSec);
const spamClicksKept = keptClicks.filter((c) =&gt; c.item === 'PRB-SPAM').length;
const goodClicksKept = keptClicks.filter((c) =&gt; c.item === 'PRB-GOOD').length;
const spamBeatsGood = spamClicksKept &gt; goodClicksKept;

const gate2Pass =
  CFG.usePrecomputeTopK &amp;&amp;
  CFG.useContentHashGate &amp;&amp;
  tenantResultCount === 5 &amp;&amp;
  visibleCards === 5 &amp;&amp;
  !spamBeatsGood;

console.log('&#92;n[CUA 2 · 10.2] Goi y &amp; Vector (uoc luong + mo phong Post-Filter / Top-5 / Bot shilling)');
console.log(
  &#96;  Uoc luong brute-force (&#36;{fmt(recPeakQps)} QPS x &#36;{fmtInt(CFG.catalogItems)} bai x &#36;{CFG.embedDim}d): &#36;{fmt(onlineBruteMflops)} MFLOP/s | RAM float32=&#36;{fmt(float32Mb)} MB&#96;
);
console.log(&#96;  Uoc luong chi phi nhung/thang (Content-Hash=&#36;{CFG.useContentHashGate}): $&#36;{fmt(monthlyEmbedUsd, 2)}/thang&#96;);
console.log(
  &#96;  Mo phong loc da truong uni_demo_1 1.8% (Pre-Filter=&#36;{CFG.useTenantPreFilter}, pool=40): nhan &#36;{tenantResultCount}/5 ket qua&#96;
);
console.log(
  &#96;  Mo phong loc bai da lam (limit=&#36;{CFG.overfetchLimit}): hien &#36;{visibleCards}/5 the | Mo phong bot 3s (minDwell=&#36;{CFG.minDwellSec}s): PRB-SPAM=&#36;{spamClicksKept} vs PRB-GOOD=&#36;{goodClicksKept}&#96;
);
console.log(&#96;  =&gt; TRANG THAI CUA 2: &#36;{gate2Pass ? 'PASS' : 'FAIL'}&#96;);

// ============================================================================
// CUA 3 (10.3): Mo phong ZREVRANGE tie-break + uoc luong SET/cong 3 ngay + ap luc dong hot
// ============================================================================
const tiedUsers = [
  { user: 'sv_linh', pts: 1500, finishedAtSec: 1_799_500_000 }, // dat truoc 2 gio
  { user: 'sv_tuan', pts: 1500, finishedAtSec: 1_799_507_200 }, // dat sau 2 gio
];
// Mo phong thu tu ZREVRANGE mac dinh khi cung score: nguoc bang chu cai (z -&gt; a)
const rankedTie = [...tiedUsers].sort((a, b) =&gt;
  CFG.useComposite53Bit
    ? b.pts - a.pts || a.finishedAtSec - b.finishedAtSec
    : b.pts - a.pts || (b.user &gt; a.user ? 1 : -1)
);
const exactSetKb = (CFG.uniqueViewers3d * 51) / 1024;
const sum3DaysEst = CFG.useHllMerge ? CFG.uniqueViewers3d : Math.round(CFG.uniqueViewers3d * 1.45);
const hotRowUpdatesPerSec = (CFG.viewsPerSecPeak * CFG.hotItemSharePct) / 100;

const gate3Pass = rankedTie[0].user === 'sv_linh' &amp;&amp; CFG.useHllMerge &amp;&amp; CFG.useDoubleBuffer;

console.log('&#92;n[CUA 3 · 10.3] BXH, dem duy nhat &amp; bo dem luot xem (mo phong/uoc luong; Redis that o ban loi giai)');
console.log(
  &#96;  Mo phong ZREVRANGE cung 1500 XP (53-bit=&#36;{CFG.useComposite53Bit}): #1 &#36;{rankedTie[0].user} | #2 &#36;{rankedTie[1].user}&#96;
);
console.log(
  &#96;  Uoc luong Exact SET (&#36;{fmtInt(CFG.uniqueViewers3d)} user): ~&#36;{fmt(exactSetKb)} KB/bai (10.000 bai -&gt; ~&#36;{fmt((exactSetKb * 10_000) / (1024 * 1024), 2)} GB RAM)&#96;
);
console.log(
  &#96;  Uoc luong 3 ngay (HLL PFMERGE=&#36;{CFG.useHllMerge}, gia dinh trung lap 45%): &#36;{fmtInt(sum3DaysEst)} vs thuc te &#36;{fmtInt(CFG.uniqueViewers3d)}&#96;
);
console.log(
  &#96;  Ghi DB truc tiep (Double-Buffer=&#36;{CFG.useDoubleBuffer}): &#36;{fmt(hotRowUpdatesPerSec)} UPDATE/s vao 1 dong hot (ap luc WAL/dead-tuple; tran dong ~ 1/thoi gian giu khoa)&#96;
);
console.log(&#96;  =&gt; TRANG THAI CUA 3: &#36;{gate3Pass ? 'PASS' : 'FAIL'}&#96;);

const passedCount = [gate1Pass, gate2Pass, gate3Pass].filter(Boolean).length;
const allPass = passedCount === 3;
console.log(
  &#96;&#92;nTONG KET BAN KHOI DAU: &#36;{passedCount}/3 CUA DAT | ALL_PASS=&#36;{allPass} (ban goc chua sua du kien FAIL; sua 3 cua de dat 3/3)&#96;
);</code></pre>

<div class="out">=== SKILLARENA (skillarena.vn) — KIEM TOAN 3 DIEM MU CHUONG 10 (BAN KHOI DAU) ===
Gia dinh: DAU=120,000 | items=80,000 | embedDim=1536 | peakMult=5x | viewPeak=1,200/s

[CUA 1 · 10.1] Tim kiem &amp; Typeahead (Dual-Write chay that tren SQLite + uoc luong QPS)
  Uoc luong QPS typeahead ve goc: 333.3 req/s (go tho 333.3 req/s, giam 1.0x)
  Dual-Write (180 thao tac, mang rot 10%): loi mang=16 | DB active=82 | Index=77
  Lech chi muc: Thieu=7 | Sai do kho=2 | Xac song=2 | TONG LECH=11
  Typeahead prefix-only cho "quy hoach" (tu giua tieu de): 0/1 ket qua
  =&gt; TRANG THAI CUA 1: FAIL

[CUA 2 · 10.2] Goi y &amp; Vector (uoc luong + mo phong Post-Filter / Top-5 / Bot shilling)
  Uoc luong brute-force (41.7 QPS x 80,000 bai x 1536d): 10,240.0 MFLOP/s | RAM float32=468.8 MB
  Uoc luong chi phi nhung/thang (Content-Hash=false): $24.00/thang
  Mo phong loc da truong uni_demo_1 1.8% (Pre-Filter=false, pool=40): nhan 0/5 ket qua
  Mo phong loc bai da lam (limit=5): hien 2/5 the | Mo phong bot 3s (minDwell=0s): PRB-SPAM=90 vs PRB-GOOD=40
  =&gt; TRANG THAI CUA 2: FAIL

[CUA 3 · 10.3] BXH, dem duy nhat &amp; bo dem luot xem (mo phong/uoc luong; Redis that o ban loi giai)
  Mo phong ZREVRANGE cung 1500 XP (53-bit=false): #1 sv_tuan | #2 sv_linh
  Uoc luong Exact SET (30,000 user): ~1,494.1 KB/bai (10.000 bai -&gt; ~14.25 GB RAM)
  Uoc luong 3 ngay (HLL PFMERGE=false, gia dinh trung lap 45%): 43,500 vs thuc te 30,000
  Ghi DB truc tiep (Double-Buffer=false): 240.0 UPDATE/s vao 1 dong hot (ap luc WAL/dead-tuple; tran dong ~ 1/thoi gian giu khoa)
  =&gt; TRANG THAI CUA 3: FAIL

TONG KET BAN KHOI DAU: 0/3 CUA DAT | ALL_PASS=false (ban goc chua sua du kien FAIL; sua 3 cua de dat 3/3)</div>

<div class="callout warn"><p><strong>Về các giả định ước lượng &amp; trần thông lượng dòng nóng:</strong> Các tham số ước lượng ở Cửa 1–3 (<code>4</code> lượt tìm và <code>6</code> lượt xem bài/DAU/ngày, đỉnh <code>5×</code>, <code>12</code> phím gõ thô so với <code>3,2</code> sau debounce, tỉ lệ trúng cache tiền tố <code>70%</code>, <code>500 token/bài</code> giá <code>$0,02/1M token</code> với <code>8%</code> nội dung đổi mỗi tháng, hệ số chỉ mục HNSW <code>1,6×</code>, <code>51 B/user</code> cho Exact SET, và <code>20%</code> lượt xem dồn vào bài hot nhất) là giả định ước lượng nhanh (back-of-the-envelope) công khai — KHÔNG phải báo giá cố định hay số đo từ production thật. Tương tự, mức <code>240 UPDATE/s</code> vào một dòng <em>không</em> tự động làm nghẽn/khựng PostgreSQL nếu mỗi giao dịch rất ngắn (chính demo SQLite WAL của chúng ta chạy <code>1.200</code> giao dịch trực tiếp trong <code>~62 ms</code> — mỗi giao dịch chỉ khoảng vài chục micro-giây, <code>~50 µs</code>). Trần thật của một dòng nóng nằm ở <code>≈ 1 / thời gian giữ khoá</code>: mức <code>240/s</code> trước hết tạo áp lực ghi WAL liên tục và sinh dead-tuple MVCC bắt autovacuum chạy rát, và chỉ biến thành tắc nghẽn xếp hàng khi giao dịch giữ khoá vài mili-giây (ví dụ giữ khoá <code>5 ms</code> ⇒ trần chỉ còn <code>~200/s</code>) hoặc lưu lượng tăng vọt cao hơn nhiều. Ở Cửa 2C, phép đo vector tái sử dụng trực tiếp 64 tâm cụm đã sinh dữ liệu mà không chạy k-means, nên thời gian đo phản ánh tốc độ dò cụm IVF chứ không phải thời gian dựng chỉ mục IVFFlat.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tưởng bản mẫu SQLite + IVF trong RAM đã phơi bày hết mọi ca khó của PostgreSQL / Elasticsearch thật.</strong> Ba khác biệt tinh vi chỉ lộ ra trên hệ production thật: (1) Chuỗi số <code>IDENTITY</code>/<code>SERIAL</code> của PostgreSQL có thể commit lệch thứ tự khi nhiều phiên ghi đồng thời, nên chốt cứng một mốc <code>MAX(event_id)</code> lúc Tráo bí danh (Alias Swap) vẫn có thể sót ID nhỏ hơn chưa commit xong — cần phát lại từ mốc lùi an toàn (hoặc ghi kép <code>v1+v2</code> trước lúc backfill) kèm đối soát; (2) Hàm <code>unaccent()</code> của PostgreSQL mang thuộc tính <code>STABLE</code> (không phải <code>IMMUTABLE</code>), nên phải lưu sẵn cột đã bỏ dấu hoặc bọc hàm <code>IMMUTABLE</code>, còn <code>pgvector</code> <code>halfvec</code> HNSW bắt buộc khớp lớp toán tử <code>halfvec_cosine_ops</code> với <code>&lt;=&gt;</code> và chủ động bật <code>SET LOCAL hnsw.iterative_scan = strict_order</code> (mặc định đang <code>off</code>, và vẫn bị chặn bởi <code>hnsw.max_scan_tuples</code> mặc định <code>20.000</code>); (3) Bulk API của Elasticsearch vẫn trả <code>HTTP 200</code> dù từng mục lỗi (<code>errors: true</code>) và xoá bia mộ (delete tombstone) sau <code>index.gc_deletes</code> (mặc định <code>60s</code>).</p></div>

<h3>3. Gợi ý theo 3 bậc (bí mới mở bậc tiếp theo)</h3>
<p>Bạn hãy tự sửa <code>01-khung-bat-dau.mjs</code> (hoặc viết tệp lời giải kết nối Redis thật của riêng bạn) cho tới khi mọi cửa tính ra <code>PASS</code>. Chỉ đọc Bậc 1 để lấy hướng kiến trúc, Bậc 2 để soát công thức/schema, và Bậc 3 khi vướng các lỗi tinh vi nhất.</p>

<div class="callout ok"><p><strong>Gợi ý Bậc 1 — Hướng kiến trúc (chưa có mã):</strong></p>
<ul>
  <li><strong>Cửa 1:</strong> Ghi thay đổi bài tập và dòng outbox trong cùng một giao dịch ACID, gửi theo lô (Bulk) có kiểm tra <code>version</code> tăng đơn điệu để gói cũ tới trễ không ghi đè bản mới, và đổi bộ phân tích tiếng Việt bằng Tráo bí danh thật (<code>liveReadAlias: problems_v1 → problems_v2</code>) có đuổi đuôi hỗn hợp INSERT/UPDATE/DELETE vào cả hai chỉ mục. Với typeahead Việt-Anh, bỏ dấu chuẩn Unicode NFC và lập chỉ mục tiền tố cho từng từ bằng Edge N-gram thay vì chỉ khớp từ đầu tiêu đề.</li>
  <li><strong>Cửa 2:</strong> Đưa phép tính tương tự nặng xuống pipeline offline, gắn cổng SHA-256 Content-Hash để không gọi API embedding cho bài không đổi, cho bảng gợi ý ứng viên đi qua Quality Gate trước khi lật 1 dòng <code>serving_pointers</code>, và lọc trước theo <code>tenant_id</code> cho trường nhỏ trước khi tìm Top-K vector.</li>
  <li><strong>Cửa 3:</strong> Nén cặp <code>(điểm, seasonEnd - nowSec)</code> vào một số nguyên 53-bit an toàn trong script Lua kèm Hash <code>:pts</code> dùng chung hash tag Redis Cluster; gộp người xem 3 ngày bằng <code>PFMERGE</code>; và hoán đổi bộ đệm lượt xem bằng <code>RENAME</code> nguyên tử kèm <code>batchId</code> UUID, xử lý <code>no-such-key</code>, quét hồi phục bằng <code>SCAN</code> lúc khởi động và giao dịch <code>flush_batches</code> luỹ đẳng.</li>
</ul></div>

<div class="callout warn"><p><strong>Gợi ý Bậc 2 — Công thức, schema và bất biến chính xác:</strong></p>
<ul>
  <li><strong>Cửa 1:</strong> QPS ước tính về gốc: <code>originQps = peakSearchQps × debounceReq × (1 - cacheHitPct/100)</code> (hệ số giảm ước tính <code>= avgKeystrokes / (debounceReq × (1 - cacheHitPct/100))</code>). Bảng <code>search_outbox(event_id, problem_id, op, version, payload, status)</code>; mọi sự kiện có <code>ev.version &lt; max(doc.version, tombstone.version)</code> phải trả <code>IGNORED_STALE</code>. Với Edge N-gram, KHÔNG cắt trần danh sách posting của từng gram trước khi giao <code>AND</code> cho truy vấn nhiều từ — giao từ danh sách ngắn nhất trước rồi mới cắt <code>Top-K</code>.</li>
  <li><strong>Cửa 2:</strong> Đồng xuất hiện co cụm: <code>co = (pw / sqrt(nA × nB)) × (pw / (pw + 5))</code>; điểm lai <code>0,65 × co + 0,35 × vecScore</code> (mục Cold-Start 0 tương tác dùng <code>0,35 × vecScore</code>). Lọc <code>WHERE dwell_sec &gt;= 60</code> trước khi tính cặp để chặn bot shilling bấm 3 giây. Lấy dư <code>LIMIT 15</code> từ <code>item_neighbors</code>, bỏ bài người dùng đã giải, và giữ <code>trackCount[track] &lt; MAX_PER_TRACK</code>.</li>
  <li><strong>Cửa 3:</strong> Điểm ghép 53-bit: <code>points * 1_000_000 + clamp(seasonEnd - nowSec, 0, 999_999)</code> (nằm gọn dưới trần chính xác <code>2^53 - 1 = 9.007.199.254.740.991</code>). Hệ số gom lô ngoài production <code>≈ lượt ghi/giây × chu kỳ xả</code>. Luôn sinh <code>batchId = randomUUID()</code> (hoặc ULID/UUIDv7) để restart không trùng khoá cũ trong <code>flush_batches</code>, bọc <code>RENAME</code> bắt lỗi <code>/no such key/i</code> cho chu kỳ rảnh, và lúc worker khởi động chạy <code>SCAN cursor MATCH views:{buf}:flushing:* COUNT 100</code>.</li>
</ul></div>

<div class="callout danger"><p><strong>Gợi ý Bậc 3 — Bốn lỗi hay dính nhất ở lần code đầu tiên (gần lời giải):</strong></p>
<ul>
  <li><strong>Cắt trần posting của Edge N-gram quá sớm:</strong> Nếu bạn cắt mỗi khoá gram chỉ còn <code>Top-5</code> ngay lúc dựng chỉ mục, truy vấn 2 từ như <code>"redis lua"</code> có thể trả <code>0</code> kết quả dù cả hai từ đều xuất hiện cùng nhau ở các bài có độ phổ biến thấp hơn. Hãy giữ đủ danh sách posting cho từng gram, sắp xếp các danh sách theo độ dài tăng dần rồi mới giao <code>AND</code> và lấy <code>Top-K</code> ở bước cuối.</li>
  <li><strong>Quên dựng lại Hash <code>:pts</code> hoặc thiếu <code>WHERE season_key = ?</code> khi khôi phục BXH:</strong> Nếu sau <code>FLUSHALL</code> bạn chỉ dựng lại ZSET mà bỏ quên <code>{lb:...}:pts</code>, ngay lượt <code>HINCRBY</code> tiếp theo trong Lua sẽ cộng từ <code>0</code> và kéo thí sinh đang có <code>850 XP</code> tụt về <code>25 XP</code>! Và nếu thiếu điều kiện lọc <code>WHERE season_key = '2026-W50'</code>, điểm của tuần cũ <code>2026-W49</code> sẽ tràn sang bảng tuần mới.</li>
  <li><strong>Dùng bộ đếm tuần tự (<code>batch-...-001</code>) làm <code>batchId</code>:</strong> Nếu worker khởi động lại rồi đếm lại từ <code>001</code>, lệnh <code>INSERT OR IGNORE INTO flush_batches</code> gặp dòng <code>001</code> cũ nên trả <code>changes === 0 (duplicate_skipped)</code>, sau đó lệnh <code>DEL</code> xoá sạch lô lượt xem MỚI — <strong>mất dữ liệu âm thầm vĩnh viễn!</strong> Bắt buộc dùng <code>randomUUID()</code> hoặc UUIDv7/ULID.</li>
  <li><strong>Dùng <code>HGETALL</code> + <code>DEL</code> hoặc quên <code>SCAN</code> hồi phục &amp; lỗi <code>ERR no such key</code>:</strong> <code>HGETALL</code> + <code>DEL</code> làm rơi lượt xem đến xen giữa; <code>RENAME</code> không bắt lỗi sẽ văng ngoại lệ khi chu kỳ rảnh chưa có khoá <code>active</code>; còn giữ tên khoá <code>lastFlushingKey</code> trong biến JS sẽ mất sạch khi tiến trình chết thật. Hãy dùng <code>RENAME</code> có bắt <code>no such key</code>, và khi worker khởi động chạy <code>SCAN</code> trên <code>views:{buf}:flushing:*</code> (không bao giờ dùng <code>KEYS *</code> gây chặn Redis) để phát lại luỹ đẳng rồi xoá sạch.</li>
</ul></div>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Outbox + Bulk + Tráo bí danh thật (10.1)</div><div class="lz-nsub">1 giao dịch ACID → gửi lô có chốt version → backfill v2 khi INSERT/UPDATE/DELETE chen vào → đuổi đuôi cả v1 &amp; v2 → lật liveReadAlias với 0 lệch.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Gợi ý 3 tầng + Vector Pre-Filter (10.2)</div><div class="lz-nsub">Content-Hash Gate → đồng xuất hiện lọc dwell + vector → Quality Gate → tráo serving_pointers nguyên tử + B-tree/Pre-Filter đa trường.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Lua 53-bit + HLL + Bộ đệm chịu sập (10.3)</div><div class="lz-nsub">ZSET + Hash :pts cùng hash tag 1 RTT, PFMERGE 14 KB cho 3 ngày, UUID RENAME + SCAN hồi phục + flush_batches + dựng lại đủ từ score_events.</div></div></div>
</div>

<h3>4. Thang chấm Lab 10 (tổng 10 điểm)</h3>
<table>
  <thead>
    <tr><th>Tiêu chí</th><th>Điểm tối đa</th><th>Yêu cầu đạt (kiểm được trực tiếp từ mã &amp; output)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. Cửa 1 — Đồng bộ Outbox, Tráo bí danh thật &amp; Typeahead Việt-Anh</strong></td><td>3,0</td><td>Ước tính debounce + cache tiền tố giảm QPS về gốc <code>12,5×</code>; Outbox + Bulk vượt qua retry, chặn gói cũ (<code>IGNORED_STALE</code>), lật con trỏ <code>liveReadAlias</code> thật (<code>problems_v1→problems_v2</code>) sau INSERT/UPDATE/DELETE giữa backfill với <code>0</code> lệch ở cả <code>v1</code> &amp; <code>v2</code>; Edge N-gram không cắt trần khớp từ giữa/nhiều từ/lỗi gõ và qua đủ 3 chốt chặn input.</td></tr>
    <tr><td><strong>2. Cửa 2 — Pipeline gợi ý 3 tầng, Chống shilling &amp; Vector đa trường</strong></td><td>3,0</td><td>Content-Hash Gate bỏ qua <code>13/15</code> bài không đổi; Quality Gate chặn bản xấu (giữ <code>v1</code>) và duyệt bản tốt (<code>v1→v2</code>); Over-fetch Top-15 trả đủ <code>5/5</code> thẻ đa dạng; Cold-Start chạy tốt; lọc dwell loại sạch bài rác; đường cong recall IVF &amp; Pre-Filter (<code>5,00/5</code>, <code>0</code> rò rỉ) so với mô phỏng Post-Filter <code>ef=40</code> đạt chuẩn.</td></tr>
    <tr><td><strong>3. Cửa 3 — BXH, HLL &amp; Bộ đệm chịu sập chạy thật trên Redis 8.2.2</strong></td><td>3,0</td><td>Lua 53-bit xếp <code>sv_linh</code> trên <code>sv_tuan</code> kèm <code>MEMORY USAGE</code> &amp; Around-Me thật; <code>PFMERGE</code> 3 ngày tiết kiệm <code>&gt;100×</code> RAM so với SET; Double-Buffer dùng UUID <code>batchId</code>, xử lý <code>no such key</code>, quét hồi phục bằng <code>SCAN</code> + <code>flush_batches</code> (0 cộng đôi); <code>FLUSHALL</code> dựng lại cả ZSET lẫn Hash <code>:pts</code> (<code>+25 → 875</code>); <code>SET NX EX</code> chặn <code>199/200</code> bot F5.</td></tr>
    <tr><td><strong>4. Chạy tải nặng 2× &amp; Kỷ luật đánh đổi production</strong></td><td>1,0</td><td>Cùng một kịch bản vượt qua cấu hình stress 2× qua biến <code>SA_*</code> (<code>240k</code> DAU, <code>30k</code> cụm từ, <code>32k</code> vector, <code>16k</code> user BXH, <code>60k</code> người xem, <code>2.400</code> lượt xem) với <code>ALL_PASS=true</code> và ghi rõ đánh đổi PostgreSQL/pgvector/hot shard Redis Cluster.</td></tr>
  </tbody>
</table>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Trước tiên là bản thiết kế <strong>PostgreSQL 17 + <code>pgvector</code> 0.8+</strong> dùng ngoài production tương đương Cửa 1–3 (đoạn SQL minh hoạ — cần máy chủ PostgreSQL 17 cài <code>pgvector</code>; mọi bất biến tương đương chạy thật trên <code>node:sqlite</code> và <code>redis-server 8.2.2</code> ngay bên dưới). Hãy chú ý bảng <code>problem_embeddings</code> có thêm chỉ mục B-tree trên <code>tenant_id</code> để bộ lập kế hoạch lọc trước và quét chính xác cho trường nhỏ, kèm phương án partial HNSW hoặc phân vùng (partition) cho trường lớn:</p>

<pre><code class="language-sql"><span class="tok-comment">-- DDL PostgreSQL 17 + pgvector 0.8+ minh hoạ</span>
<span class="tok-comment">-- 1) Cửa 1: Bảng Transactional Outbox có partial index cho dòng đang chờ (10.1)</span>
CREATE TABLE search_outbox (
  event_id   BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  problem_id TEXT NOT NULL,
  op         TEXT NOT NULL CHECK (op IN ('UPSERT', 'DELETE')),
  version    INT NOT NULL,
  payload    JSONB NOT NULL,
  status     TEXT NOT NULL DEFAULT 'PENDING'
);
CREATE INDEX idx_search_outbox_pending ON search_outbox (event_id) WHERE status = 'PENDING';

<span class="tok-comment">-- 2) Cửa 2: halfvec(1536) + B-tree tenant_id (Lọc trước cho trường nhỏ) + HNSW (10.2)</span>
CREATE TABLE problem_embeddings (
  problem_id   TEXT PRIMARY KEY,
  tenant_id    TEXT NOT NULL,
  content_hash TEXT NOT NULL,
  embedding    halfvec(1536) NOT NULL
);
<span class="tok-comment">-- Trường nhỏ (vài trăm đến vài nghìn dòng): bộ lập kế hoạch dùng B-tree lọc trước + quét cosine chính xác (100% recall, 0 đói)</span>
CREATE INDEX idx_problem_emb_tenant ON problem_embeddings (tenant_id);
<span class="tok-comment">-- Chỉ mục HNSW dùng chung cho truy vấn rộng / trường cỡ vừa</span>
CREATE INDEX idx_problem_emb_hnsw ON problem_embeddings USING hnsw (embedding halfvec_cosine_ops);
<span class="tok-comment">-- Trường lớn (hàng chục nghìn dòng trở lên): dùng partial HNSW cho từng trường lớn, HOẶC PARTITION BY LIST (tenant_id)</span>
<span class="tok-comment">-- CREATE INDEX idx_emb_hnsw_uni_big ON problem_embeddings USING hnsw (embedding halfvec_cosine_ops) WHERE tenant_id = 'uni_big';</span>

<span class="tok-comment">-- Khi dùng HNSW dùng chung trên pgvector 0.8+: khớp toán tử &lt;=&gt; và bật iterative_scan trong giao dịch</span>
<span class="tok-comment">-- Lưu ý: iterative_scan vẫn bị chặn trần bởi hnsw.max_scan_tuples (mặc định 20.000), nên trường rất nhỏ vẫn cần idx_problem_emb_tenant!</span>
BEGIN;
SET LOCAL hnsw.ef_search = 100;
SET LOCAL hnsw.iterative_scan = strict_order;
SELECT problem_id, 1 - (embedding &lt;=&gt; $1::halfvec) AS cosine_sim
FROM problem_embeddings
WHERE tenant_id = $2 AND problem_id &lt;&gt; $3
ORDER BY embedding &lt;=&gt; $1::halfvec
LIMIT 15;
COMMIT;

<span class="tok-comment">-- 3) Cửa 3: Sổ cái điểm XP + Bảng lô xả luỹ đẳng (10.3)</span>
CREATE TABLE score_events (
  event_id   BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  season_key TEXT NOT NULL,
  user_id    TEXT NOT NULL,
  problem_id TEXT NOT NULL,
  reason     TEXT NOT NULL,
  points     INT NOT NULL CHECK (points &gt; 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (season_key, user_id, problem_id, reason)
);
CREATE TABLE flush_batches (batch_id TEXT PRIMARY KEY, applied_at TIMESTAMPTZ NOT NULL DEFAULT now());</code></pre>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1 · Gom</span><span class="lz-t">HINCRBY views:{buf}:active</span><span class="lz-d">Mọi lượt xem (sau chốt chống F5 SET NX EX) cộng thẳng vào RAM Redis, không đụng dòng nóng PostgreSQL.</span></div>
  <div class="lz-step"><span class="lz-k">2 · Hoán đổi</span><span class="lz-t">RENAME → flushing:&lt;uuid&gt;</span><span class="lz-d">Dùng randomUUID() để restart không trùng ID; bắt ERR no such key lúc rảnh; chung hash tag {buf} để RENAME nguyên tử trên Cluster.</span></div>
  <div class="lz-step"><span class="lz-k">3 · Ghi ACID</span><span class="lz-t">INSERT flush_batches + Upsert</span><span class="lz-d">Ghi batch_id PRIMARY KEY và cộng dồn lượt xem trong ĐÚNG 1 giao dịch (hệ số gom ≈ lượt ghi/giây × chu kỳ xả).</span></div>
  <div class="lz-step"><span class="lz-k">4 · Quét SCAN</span><span class="lz-t">SCAN flushing:* → DEL</span><span class="lz-d">Worker khởi động lại quét khoá mồ côi bằng SCAN không chặn, phát lại luỹ đẳng (changes === 0 → duplicate_skipped) rồi mới DEL sạch.</span></div>
</div>

<p><strong>Cách chạy trọn vẹn bản lời giải độc lập trên máy bạn</strong> (KHÔNG phụ thuộc tệp phụ trợ ngoài kho — hàm <code>connectOrStartRedis</code> đã gắn sẵn ngay trong mã; bạn chỉ cần <code>npm i ioredis</code> và có <code>redis-server</code> trên PATH hoặc bật container Docker Redis dùng-một-lần qua <code>REDIS_URL</code>):</p>

<div class="callout danger"><p><strong>CẢNH BÁO — Cửa 3 có gọi <code>FLUSHALL</code>:</strong> Cửa 3C chạy <code>redis.flushall()</code> (xoá MỌI khoá ở MỌI DB) để mô phỏng mất sạch RAM Redis và kiểm chứng dựng lại từ SQLite. <strong>Chỉ trỏ <code>REDIS_URL</code> vào Redis dùng-một-lần, TUYỆT ĐỐI không dùng Redis dev/staging/production đang có dữ liệu.</strong> Như chốt an toàn cho cả hai đường kết nối, <code>connectOrStartRedis</code> từ chối nối vào cổng <code>SA_REDIS_PORT</code> đang có tiến trình khác nghe và dừng ngay trước mọi lệnh ghi nếu <code>DBSIZE &gt; 0</code> (hoặc bất kỳ DB nào có khoá trong <code>INFO keyspace</code>), trừ khi bạn đặt rõ <code>SA_ALLOW_FLUSHALL=1</code> (ví dụ khi chạy lại lần hai trên cùng container Redis tạm).</p></div>

<pre><code class="language-bash"><span class="tok-comment"># 1) Khởi tạo thư mục một lần trên máy bạn</span>
mkdir -p lab10 &amp;&amp; cd lab10
npm init -y &amp;&amp; npm i ioredis

<span class="tok-comment"># 2a) Nếu máy đã cài redis-server trên PATH, lưu trọn mã bên dưới thành 02-loi-giai-tham-khao.mjs rồi chạy thẳng:</span>
node 02-loi-giai-tham-khao.mjs

<span class="tok-comment"># 2b) Hoặc tự bật Redis DÙNG-MỘT-LẦN thủ công (hay qua Docker) rồi truyền REDIS_URL</span>
<span class="tok-comment">#     CẢNH BÁO: Chỉ trỏ vào Redis dùng-một-lần, TUYỆT ĐỐI không dùng Redis dev/staging/production đang có dữ liệu (script gọi FLUSHALL)!</span>
<span class="tok-comment">#     Chốt an toàn tự dừng nếu DBSIZE &gt; 0, trừ khi đặt rõ SA_ALLOW_FLUSHALL=1.</span>
<span class="tok-comment"># redis-server --port 18745 --bind 127.0.0.1 --save "" --appendonly no</span>
<span class="tok-comment"># docker run --rm -p 18745:6379 redis:7-alpine</span>
REDIS_URL=redis://127.0.0.1:18745 node 02-loi-giai-tham-khao.mjs

<span class="tok-comment"># 3) Kịch bản stress 2x (240k DAU, 30k cụm từ, 32k vector, 16k user BXH, 60k người xem, 2.400 lượt xem)</span>
SA_DAU=240000 SA_ITEMS=160000 SA_SYNC_OPS=360 SA_SYNC_FAIL_PCT=15 SA_BULK_SIZE=30 SA_CORPUS_SIZE=30000 SA_QUERY_RUNS=4000 SA_VEC_CATALOG=32000 SA_BOT_ACCOUNTS=180 SA_LB_USERS=16000 SA_UNIQUE_3D=60000 SA_TOTAL_VIEWS=2400 SA_BOT_F5_BURST=400 SA_REDIS_PORT=18746 node 02-loi-giai-tham-khao.mjs</code></pre>

<p>Đây là <strong>toàn bộ mã nguồn tự chạy độc lập của <code>02-loi-giai-tham-khao.mjs</code></strong> (chép nguyên khối ra tệp là chạy được ngay):</p>

<pre><code class="language-javascript">// chay/sysd-10-4-lab/02-loi-giai-tham-khao.mjs
// LOI GIAI THAM KHAO LAB CHUONG 10 — SkillArena (skillarena.vn, VN DevQuest 2026)
// Tu chay doc lap: npm i ioredis  (Node 22.13+ chay node:sqlite khong can co)
// CANH BAO: Cua 3 goi redis.flushall() (xoa MOI khoa o MOI DB) de mo phong su co.
//   CHI tro REDIS_URL vao Redis dung-mot-lan, TUYET DOI KHONG dung Redis
//   dev/staging/production dang co du lieu!
//   Chot an toan: tu dong dung neu DBSIZE &gt; 0 (hoac DB khac co khoa) tru khi dat SA_ALLOW_FLUSHALL=1.
// Redis: dat REDIS_URL=redis://127.0.0.1:18745 neu da bat redis-server/Docker dung-mot-lan;
//        neu khong dat REDIS_URL, script tu goi redis-server tam tren cong trong SA_REDIS_PORT.

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import net from 'node:net';
import { spawn } from 'node:child_process';
import { createHash, randomUUID } from 'node:crypto';
import { performance } from 'node:perf_hooks';
import { DatabaseSync } from 'node:sqlite';
import Redis from 'ioredis';

const safetyTimer = setTimeout(() =&gt; { console.error('Qua 20s, tu thoat.'); process.exit(1); }, 20_000);
safetyTimer.unref();

const CFG = {
  dau: Number(process.env.SA_DAU ?? 120_000),
  searchesPerUserDay: Number(process.env.SA_SEARCHES_DAY ?? 4),
  peakMult: Number(process.env.SA_PEAK_MULT ?? 5),
  avgKeystrokes: Number(process.env.SA_AVG_KEYS ?? 12),
  debounceReq: Number(process.env.SA_DEBOUNCE_REQ ?? 3.2),
  prefixCachePct: Number(process.env.SA_PREFIX_CACHE_PCT ?? 70),
  catalogItems: Number(process.env.SA_ITEMS ?? 80_000),
  embedDim: Number(process.env.SA_EMBED_DIM ?? 1536),
  syncOps: Number(process.env.SA_SYNC_OPS ?? 180),
  syncFailPct: Number(process.env.SA_SYNC_FAIL_PCT ?? 10),
  bulkSize: Number(process.env.SA_BULK_SIZE ?? 20),
  corpusSize: Number(process.env.SA_CORPUS_SIZE ?? 15_000),
  topK: Number(process.env.SA_TOP_K ?? 5),
  queryRuns: Number(process.env.SA_QUERY_RUNS ?? 2_000),
  vecCatalog: Number(process.env.SA_VEC_CATALOG ?? 16_000),
  vecDim: Number(process.env.SA_VEC_DIM ?? 128),
  vecNlist: Number(process.env.SA_VEC_NLIST ?? 64),
  botAccounts: Number(process.env.SA_BOT_ACCOUNTS ?? 90),
  maxPerTrack: Number(process.env.SA_MAX_PER_TRACK ?? 2),
  minSupport: Number(process.env.SA_MIN_SUPPORT ?? 3),
  lbUsers: Number(process.env.SA_LB_USERS ?? 8_000),
  unique3d: Number(process.env.SA_UNIQUE_3D ?? 30_000),
  totalViews: Number(process.env.SA_TOTAL_VIEWS ?? 1_200),
  flushBatches: Number(process.env.SA_FLUSH_BATCHES ?? 4),
  botF5Burst: Number(process.env.SA_BOT_F5_BURST ?? 200),
  redisPort: Number(process.env.SA_REDIS_PORT ?? 18745),
};

const TIME_SCALE = 1_000_000;
const SEASON_END_SEC = 1_800_000_000;

function makeRng(seed = 20261207) {
  let s = seed &gt;&gt;&gt; 0;
  return () =&gt; { s = (Math.imul(1664525, s) + 1013904223) &gt;&gt;&gt; 0; return s / 4294967296; };
}
const fmt = (n, d = 1) =&gt; n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
const fmtInt = (n) =&gt; Math.round(n).toLocaleString('en-US');
function percentile(arr, p) {
  if (!arr.length) return 0;
  const s = [...arr].sort((a, b) =&gt; a - b);
  return s[Math.min(s.length - 1, Math.floor((p / 100) * s.length))];
}
function foldVi(str) {
  return str.normalize('NFC').toLowerCase().replace(/đ/g, 'd')
    .normalize('NFD').replace(/[&#92;u0300-&#92;u036f]/g, '')
    .replace(/[^a-z0-9&#92;s]/g, ' ').replace(/&#92;s+/g, ' ').trim();
}
function editDist1(a, b) {
  if (Math.abs(a.length - b.length) &gt; 1) return false;
  let i = 0, j = 0, edits = 0;
  while (i &lt; a.length &amp;&amp; j &lt; b.length) {
    if (a[i] === b[j]) { i++; j++; }
    else {
      if (++edits &gt; 1) return false;
      if (a.length &gt; b.length) i++;
      else if (b.length &gt; a.length) j++;
      else { i++; j++; }
    }
  }
  return edits + (i &lt; a.length || j &lt; b.length ? 1 : 0) &lt;= 1;
}
function computeComposite(points, tsSec) {
  const bonus = Math.max(0, Math.min(TIME_SCALE - 1, SEASON_END_SEC - tsSec));
  return points * TIME_SCALE + bonus;
}

// Chot an toan TRUOC moi lenh ghi: tu choi chay neu Redis dang co du lieu (tranh FLUSHALL nham)
async function assertDisposableRedis(redis) {
  if (process.env.SA_ALLOW_FLUSHALL === '1') return;
  const dbSize = Number(await redis.dbsize());
  const keyspace = await redis.info('keyspace');
  const hasAnyDbKeys = /^db&#92;d+:keys=[1-9]/m.test(keyspace);
  if (dbSize &gt; 0 || hasAnyDbKeys) {
    const detail = dbSize &gt; 0 ? &#96;DBSIZE=&#36;{dbSize}&#96; : 'DBSIZE=0, DB khac co khoa';
    throw new Error(
      &#96;AN TOAN: Redis dang co du lieu (&#36;{detail}). Script nay goi FLUSHALL nen TU CHOI chay! &#96; +
      'CHI tro vao Redis dung-mot-lan, TUYET DOI KHONG dung Redis dev/staging/production. ' +
      'Neu CHAC CHAN la Redis tam, dat SA_ALLOW_FLUSHALL=1.'
    );
  }
}

// Helper bat redis-server tam (hoac dung REDIS_URL dung-mot-lan) — khong can tep ben ngoai
// Kiem tra cong trong + DBSIZE === 0 truoc moi lenh ghi, ap dung cho CA HAI duong ket noi.
async function connectOrStartRedis(port) {
  let redis, cleanup;
  if (process.env.REDIS_URL) {
    redis = new Redis(process.env.REDIS_URL, { maxRetriesPerRequest: 2 });
    cleanup = async () =&gt; { try { redis.disconnect(); } catch {} };
  } else {
    const busy = await new Promise((res) =&gt; {
      const s = net.connect(port, '127.0.0.1', () =&gt; { s.destroy(); res(true); });
      s.on('error', () =&gt; res(false));
    });
    if (busy) {
      throw new Error(
        &#96;AN TOAN: Cong 127.0.0.1:&#36;{port} da co tien trinh nghe — tu choi noi vao Redis co san de tranh FLUSHALL nham. &#96; +
        'Hay doi SA_REDIS_PORT sang cong trong, hoac chi tro REDIS_URL vao Redis dung-mot-lan.'
      );
    }
    const proc = spawn(
      'redis-server',
      ['--port', String(port), '--bind', '127.0.0.1', '--save', '', '--appendonly', 'no', '--protected-mode', 'yes'],
      { stdio: ['ignore', 'pipe', 'pipe'] }
    );
    let errLog = '';
    proc.stderr.on('data', (d) =&gt; (errLog += d));
    const deadline = Date.now() + 5_000;
    for (;;) {
      const ok = await new Promise((res) =&gt; {
        const s = net.connect(port, '127.0.0.1', () =&gt; { s.destroy(); res(true); });
        s.on('error', (e) =&gt; res(e.code));
      });
      if (ok === true) break;
      if (proc.exitCode !== null || Date.now() &gt; deadline) {
        proc.kill();
        throw new Error(&#96;Khong bat duoc redis-server cong &#36;{port}: &#36;{errLog.slice(-300)}&#96;);
      }
      await new Promise((r) =&gt; setTimeout(r, 50));
    }
    redis = new Redis({ host: '127.0.0.1', port, maxRetriesPerRequest: 2 });
    cleanup = async () =&gt; {
      try { redis.disconnect(); } catch {}
      await new Promise((r) =&gt; { if (proc.exitCode !== null) return r(); proc.once('exit', r); proc.kill('SIGTERM'); });
    };
  }
  try {
    await assertDisposableRedis(redis);
  } catch (err) {
    await cleanup();
    throw err;
  }
  return { redis, cleanup };
}

// Quet khoa bang SCAN (KHONG bao gio dung KEYS * ngoai production)
async function scanKeys(redis, pattern) {
  let cursor = '0';
  const found = [];
  do {
    const [next, keys] = await redis.scan(cursor, 'MATCH', pattern, 'COUNT', 100);
    cursor = next;
    found.push(...keys);
  } while (cursor !== '0');
  return found;
}

const ADD_SCORE_LUA = &#96;
local newPts = redis.call('HINCRBY', KEYS[2], ARGV[1], tonumber(ARGV[2]))
local bonus = tonumber(ARGV[4]) - tonumber(ARGV[3])
if bonus &lt; 0 then bonus = 0 end
if bonus &gt;= tonumber(ARGV[5]) then bonus = tonumber(ARGV[5]) - 1 end
local composite = newPts * tonumber(ARGV[5]) + bonus
redis.call('ZADD', KEYS[1], composite, ARGV[1])
return { newPts, tostring(composite), redis.call('ZREVRANK', KEYS[1], ARGV[1]) }
&#96;;

console.log('=== SKILLARENA (skillarena.vn) — LOI GIAI THAM KHAO LAB 10 (3 CUA XAC MINH) ===');
console.log(
  &#96;Cau hinh: DAU=&#36;{fmtInt(CFG.dau)} | corpus=&#36;{fmtInt(CFG.corpusSize)} | vecs=&#36;{fmtInt(CFG.vecCatalog)}x&#36;{CFG.vecDim}d | lbUsers=&#36;{fmtInt(CFG.lbUsers)} | unique3d=&#36;{fmtInt(CFG.unique3d)}&#96;
);

// ============================================================================
// CUA 1 (10.1): Outbox + Bulk + version guard + Alias Swap that + Typeahead
// ============================================================================
function runGate1() {
  const peakSearchQps = ((CFG.dau * CFG.searchesPerUserDay) / 86_400) * CFG.peakMult;
  const rawKeyQps = peakSearchQps * CFG.avgKeystrokes;
  const originTypeaheadQps = peakSearchQps * CFG.debounceReq * (1 - CFG.prefixCachePct / 100);
  const qpsReduction = rawKeyQps / originTypeaheadQps;

  const db = new DatabaseSync(':memory:');
  db.exec(&#96;
    CREATE TABLE problems (
      problem_id TEXT PRIMARY KEY, title TEXT NOT NULL, difficulty TEXT NOT NULL,
      deleted INTEGER NOT NULL DEFAULT 0, version INTEGER NOT NULL DEFAULT 1
    );
    CREATE TABLE search_outbox (
      event_id INTEGER PRIMARY KEY AUTOINCREMENT, problem_id TEXT NOT NULL,
      op TEXT NOT NULL, version INTEGER NOT NULL, payload TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'PENDING'
    );
  &#96;);
  const insProb = db.prepare('INSERT INTO problems(problem_id, title, difficulty, deleted, version) VALUES (?, ?, ?, 0, 1)');
  const updProb = db.prepare('UPDATE problems SET difficulty = ?, version = version + 1 WHERE problem_id = ?');
  const delProb = db.prepare('UPDATE problems SET deleted = 1, version = version + 1 WHERE problem_id = ?');
  const getProb = db.prepare('SELECT problem_id, title, difficulty, deleted, version FROM problems WHERE problem_id = ?');
  const insOutbox = db.prepare('INSERT INTO search_outbox(problem_id, op, version, payload) VALUES (?, ?, ?, ?)');

  const rng = makeRng(10101);
  const createdIds = [];
  const pool = [
    'Quy hoạch động trên cây nhị phân',
    'Tối ưu đường đi ngắn nhất Dijkstra',
    'Thiết kế Redis Lua chống tranh chấp',
    'Chỉ mục B-tree và GIN trong PostgreSQL',
    'Kiểm thử tải k6 cho API Node.js',
  ];
  for (let i = 1; i &lt;= CFG.syncOps; i++) {
    const roll = rng();
    db.exec('BEGIN IMMEDIATE');
    if (createdIds.length &lt; 30 || roll &lt; 0.5) {
      const id = &#96;PRB-&#36;{String(createdIds.length + 1).padStart(4, '0')}&#96;;
      const title = &#96;&#36;{pool[createdIds.length % pool.length]} #&#36;{createdIds.length + 1}&#96;;
      const diff = i % 2 === 0 ? 'MEDIUM' : 'EASY';
      insProb.run(id, title, diff);
      insOutbox.run(id, 'UPSERT', 1, JSON.stringify({ title, difficulty: diff }));
      createdIds.push(id);
    } else if (roll &lt; 0.8) {
      const cur = getProb.get(createdIds[Math.floor(rng() * createdIds.length)]);
      if (cur &amp;&amp; cur.deleted === 0) {
        const nextDiff = cur.difficulty === 'HARD' ? 'MEDIUM' : 'HARD';
        updProb.run(nextDiff, cur.problem_id);
        insOutbox.run(cur.problem_id, 'UPSERT', cur.version + 1, JSON.stringify({ title: cur.title, difficulty: nextDiff }));
      }
    } else {
      const cur = getProb.get(createdIds[Math.floor(rng() * createdIds.length)]);
      if (cur &amp;&amp; cur.deleted === 0) {
        delProb.run(cur.problem_id);
        insOutbox.run(cur.problem_id, 'DELETE', cur.version + 1, JSON.stringify({ deleted: true }));
      }
    }
    db.exec('COMMIT');
  }

  // Hai chi muc vat ly + con tro bi danh that (liveReadAlias)
  const indices = {
    problems_v1: { docs: new Map(), tombs: new Map(), fold: false },
    problems_v2: { docs: new Map(), tombs: new Map(), fold: true },
  };
  let liveReadAlias = 'problems_v1';
  const searchViaAlias = (q) =&gt; [...indices[liveReadAlias].docs.values()].filter((d) =&gt; d.titleFold.includes(q)).length;

  function applyDoc(target, ev) {
    const curVer = Math.max(target.docs.get(ev.problem_id)?.version ?? 0, target.tombs.get(ev.problem_id) ?? 0);
    if (ev.version &lt; curVer) return 'IGNORED_STALE';
    if (ev.op === 'DELETE') { target.docs.delete(ev.problem_id); target.tombs.set(ev.problem_id, ev.version); return 'DELETED'; }
    const p = JSON.parse(ev.payload);
    target.docs.set(ev.problem_id, {
      title: p.title, titleFold: target.fold ? foldVi(p.title) : p.title.toLowerCase(),
      difficulty: p.difficulty, version: ev.version,
    });
    return 'INDEXED';
  }

  const pickPending = db.prepare(&#96;SELECT * FROM search_outbox WHERE status = 'PENDING' ORDER BY event_id ASC LIMIT ?&#96;);
  const markDone = db.prepare(&#96;UPDATE search_outbox SET status = 'DONE' WHERE event_id = ?&#96;);
  let bulkCalls = 0, bulkRetries = 0, failRoll = 0;
  for (;;) {
    const batch = pickPending.all(CFG.bulkSize);
    if (!batch.length) break;
    bulkCalls++; failRoll++;
    const failEvery = Math.max(3, Math.floor(45 / Math.max(1, CFG.syncFailPct)));
    if (failRoll % failEvery === 0 &amp;&amp; bulkRetries &lt; 4) { bulkRetries++; continue; }
    for (const ev of batch) { applyDoc(indices.problems_v1, ev); markDone.run(ev.event_id); }
  }

  const sampleHigh = [...indices.problems_v1.docs.entries()].find(([, d]) =&gt; d.version &gt;= 2);
  const staleRes = sampleHigh
    ? applyDoc(indices.problems_v1, { problem_id: sampleHigh[0], op: 'UPSERT', version: 1, payload: '{"title":"STALE","difficulty":"EASY"}' })
    : 'IGNORED_STALE';

  // Alias Swap that: backfill v2 theo dot + chen 2 INSERT, 2 UPDATE, 1 DELETE GIUA luc backfill!
  const hitsBeforeFlip = searchViaAlias('quy hoach'); // doc qua liveReadAlias === 'problems_v1' -&gt; 0
  const hwm = db.prepare('SELECT MAX(event_id) AS m FROM search_outbox').get().m;
  const snapshot = db.prepare('SELECT problem_id, title, difficulty, version FROM problems WHERE deleted = 0 ORDER BY problem_id').all();
  const mid = Math.floor(snapshot.length / 2);

  // Nua dau backfill
  for (let i = 0; i &lt; mid; i++) {
    const r = snapshot[i];
    applyDoc(indices.problems_v2, { problem_id: r.problem_id, op: 'UPSERT', version: r.version, payload: JSON.stringify({ title: r.title, difficulty: r.difficulty }) });
  }

  // Bien dong song GIUA luc backfill: 2 INSERT + 2 UPDATE (tren dong da/chua copy) + 1 DELETE (tren dong da copy!)
  const updTarget1 = snapshot[0];
  const updTarget2 = snapshot[snapshot.length - 1];
  const delTarget = snapshot[1];
  db.exec('BEGIN IMMEDIATE');
  for (let k = 1; k &lt;= 2; k++) {
    const id = &#96;PRB-LIVE-&#36;{k}&#96;, title = &#96;Quy hoạch động nâng cao trực tuyến #&#36;{k}&#96;;
    insProb.run(id, title, 'HARD');
    insOutbox.run(id, 'UPSERT', 1, JSON.stringify({ title, difficulty: 'HARD' }));
  }
  for (const tgt of [updTarget1, updTarget2]) {
    const nextDiff = tgt.difficulty === 'HARD' ? 'EASY' : 'HARD';
    updProb.run(nextDiff, tgt.problem_id);
    insOutbox.run(tgt.problem_id, 'UPSERT', tgt.version + 1, JSON.stringify({ title: tgt.title, difficulty: nextDiff }));
  }
  delProb.run(delTarget.problem_id);
  insOutbox.run(delTarget.problem_id, 'DELETE', delTarget.version + 1, JSON.stringify({ deleted: true }));
  db.exec('COMMIT');

  // Nua sau backfill (chot version ngan snapshot cu ghi de su kien moi)
  for (let i = mid; i &lt; snapshot.length; i++) {
    const r = snapshot[i];
    applyDoc(indices.problems_v2, { problem_id: r.problem_id, op: 'UPSERT', version: r.version, payload: JSON.stringify({ title: r.title, difficulty: r.difficulty }) });
  }

  // Duoi duoi (2 INSERT + 2 UPDATE + 1 DELETE) vao CA v1 (rollback) LAN v2
  const tailEvents = db.prepare('SELECT * FROM search_outbox WHERE event_id &gt; ? ORDER BY event_id ASC').all(hwm);
  for (const ev of tailEvents) {
    applyDoc(indices.problems_v1, ev);
    applyDoc(indices.problems_v2, ev);
    markDone.run(ev.event_id);
  }

  // Lat con tro bi danh that: problems_v1 -&gt; problems_v2
  liveReadAlias = 'problems_v2';
  const hitsAfterFlip = searchViaAlias('quy hoach');

  const finalDbMap = new Map(db.prepare('SELECT problem_id, difficulty, version FROM problems WHERE deleted = 0').all().map((r) =&gt; [r.problem_id, r]));
  const countDrift = (docMap) =&gt; {
    let d = 0;
    for (const [id, r] of finalDbMap) { const x = docMap.get(id); if (!x || x.difficulty !== r.difficulty || x.version !== r.version) d++; }
    for (const id of docMap.keys()) if (!finalDbMap.has(id)) d++;
    return d;
  };
  const driftV1 = countDrift(indices.problems_v1.docs);
  const driftV2 = countDrift(indices.problems_v2.docs);
  db.close();

  // 1C: Typeahead — Linear vs Trie Top-K vs Edge N-gram (khong cat tran truoc AND)
  const seeds = [
    ['Bài tập quy hoạch động trên cây', 980], ['Khóa học tối ưu đường đi Dijkstra', 950],
    ['Thiết kế Redis Lua cho rate limiter', 920], ['Hướng dẫn kiểm thử tải k6 thực chiến', 910],
    ['Bài tập đồ thị DFS BFS nâng cao', 890], ['Chỉ mục B-tree và GIN PostgreSQL', 870],
    ['Thuật toán quy hoạch động balo 0-1', 860], ['Luyện phỏng vấn Redis Lua atomic', 850],
    ['Đường đi ngắn nhất Dijkstra heap', 840], ['Thực hành k6 đo p99 hệ thống web', 830],
  ];
  const corpus = seeds.map(([text, score], id) =&gt; ({ id, text, fold: foldVi(text), score }));
  const topics = ['thuat toan', 'co so du lieu', 'mang may tinh', 'he dieu hanh', 'kiem thu', 'bao mat', 'docker', 'nginx', 'typescript', 'spring boot'];
  const verbs = ['bai tap', 'thuc hanh', 'toi uu', 'thiet ke', 'phan tich', 'xay dung', 'on tap', 'lab'];
  const rngC = makeRng(10103);
  for (let i = seeds.length; i &lt; CFG.corpusSize; i++) {
    const txt = &#96;&#36;{verbs[i % verbs.length]} &#36;{topics[Math.floor(rngC() * topics.length)]} muc &#36;{i}&#96;;
    corpus.push({ id: i, text: txt, fold: txt, score: 100 + (i % 700) });
  }
  const byScore = [...corpus].sort((a, b) =&gt; b.score - a.score);

  const tT0 = performance.now();
  const trieRoot = { ch: new Map(), top: [] };
  let trieNodes = 1;
  for (const item of byScore) {
    let n = trieRoot;
    for (const c of item.fold.slice(0, 32)) {
      if (!n.ch.has(c)) { n.ch.set(c, { ch: new Map(), top: [] }); trieNodes++; }
      n = n.ch.get(c);
      if (n.top.length &lt; CFG.topK) n.top.push(item.id);
    }
  }
  const trieBuildMs = performance.now() - tT0;

  const tN0 = performance.now();
  const ngramIdx = new Map(), vocabSet = new Set();
  let totalPostings = 0;
  for (const item of byScore) {
    const seen = new Set();
    for (const tok of item.fold.split(' ')) {
      if (tok.length &gt;= 4) vocabSet.add(tok);
      for (let len = 2; len &lt;= Math.min(tok.length, 10); len++) {
        const g = tok.slice(0, len);
        if (seen.has(g)) continue;
        seen.add(g);
        if (!ngramIdx.has(g)) ngramIdx.set(g, []);
        ngramIdx.get(g).push(item.id);
        totalPostings++;
      }
    }
  }
  const vocabList = [...vocabSet];
  const ngramBuildMs = performance.now() - tN0;

  const guardInput = (raw) =&gt; {
    if (raw.includes('*')) return { ok: false, code: 'WILDCARD_REJECTED' };
    const f = foldVi(raw.length &gt; 64 ? raw.slice(0, 64) : raw);
    if (f.length &lt; 2) return { ok: false, code: 'TOO_SHORT_MIN_2' };
    return { ok: true, q: f, clamped: raw.length &gt; 64 };
  };
  const queryLinear = (q) =&gt; {
    const toks = q.split(' '), out = [];
    for (const item of byScore) {
      if (toks.every((t) =&gt; item.fold.includes(t))) { out.push(item.id); if (out.length &gt;= CFG.topK) break; }
    }
    return out;
  };
  const queryTrie = (q) =&gt; {
    let n = trieRoot;
    for (const c of q) { n = n.ch.get(c); if (!n) return []; }
    return n.top;
  };
  const queryNgram = (q, allowTypo = true) =&gt; {
    const toks = q.split(' ').filter((t) =&gt; t.length &gt;= 2);
    if (!toks.length) return [];
    const lists = [];
    for (const tok of toks) {
      let post = ngramIdx.get(tok.slice(0, 10));
      if (!post &amp;&amp; allowTypo &amp;&amp; tok.length &gt;= 4) {
        const fix = vocabList.find((w) =&gt; editDist1(w, tok));
        if (fix) post = ngramIdx.get(fix.slice(0, 10));
      }
      if (!post) return [];
      lists.push(post);
    }
    if (lists.length === 1) return lists[0].slice(0, CFG.topK);
    lists.sort((a, b) =&gt; a.length - b.length);
    const sets = lists.slice(1).map((l) =&gt; new Set(l));
    const out = [];
    for (const id of lists[0]) {
      if (sets.every((s) =&gt; s.has(id))) { out.push(id); if (out.length &gt;= CFG.topK) break; }
    }
    return out;
  };

  const qs = ['bai tap', 'quy hoach', 'dijkstra', 'redis lua', 'k6'];
  const linUs = [], trieUs = [], ngUs = [];
  for (let i = 0; i &lt; CFG.queryRuns; i++) {
    const q = qs[i % qs.length];
    let t = performance.now(); queryLinear(q); linUs.push((performance.now() - t) * 1000);
    t = performance.now(); queryTrie(q); trieUs.push((performance.now() - t) * 1000);
    t = performance.now(); queryNgram(q, false); ngUs.push((performance.now() - t) * 1000);
  }
  const hitsTrieMid = queryTrie('quy hoach').length;
  const hitsNgramMid = queryNgram('quy hoach').length;
  const hitsNgramMulti = queryNgram('redis lua').length;
  const hitsTypo = queryNgram('dijktra', true).length;
  const gShort = guardInput('a').code;
  const gWild = guardInput('*redis*lua*').code;
  const gLong = guardInput('a'.repeat(120)).clamped ? 'CLAMPED_64' : 'FAIL';

  const pass =
    driftV1 === 0 &amp;&amp; driftV2 === 0 &amp;&amp; staleRes === 'IGNORED_STALE' &amp;&amp;
    liveReadAlias === 'problems_v2' &amp;&amp; hitsBeforeFlip === 0 &amp;&amp; hitsAfterFlip &gt; 0 &amp;&amp;
    hitsTrieMid === 0 &amp;&amp; hitsNgramMid &gt;= 2 &amp;&amp; hitsNgramMulti &gt;= 2 &amp;&amp; hitsTypo &gt;= 2 &amp;&amp;
    gShort === 'TOO_SHORT_MIN_2' &amp;&amp; gWild === 'WILDCARD_REJECTED' &amp;&amp; gLong === 'CLAMPED_64';

  console.log('&#92;n[CUA 1 · 10.1] Dong bo Outbox + Bulk + Alias Swap &amp; Typeahead Viet-Anh');
  console.log(
    &#96;  1A Uoc luong tai Typeahead: go tho=&#36;{fmt(rawKeyQps)} req/s -&gt; debounce (&#36;{CFG.debounceReq} req) + cache &#36;{CFG.prefixCachePct}% = &#36;{fmt(originTypeaheadQps)} req/s ve goc (uoc tinh giam &#36;{fmt(qpsReduction)}x)&#96;
  );
  console.log(
    &#96;  1B Outbox+Bulk (&#36;{CFG.syncOps} ops): &#36;{bulkCalls} luot bulk (&#36;{bulkRetries} retry) | Version guard=&#36;{staleRes} | Alias &#36;{liveReadAlias} ("quy hoach"): &#36;{hitsBeforeFlip} -&gt; &#36;{hitsAfterFlip} kq | Duoi=&#36;{tailEvents.length} (2 INS, 2 UPD, 1 DEL) | DB=&#36;{finalDbMap.size} | v1=&#36;{indices.problems_v1.docs.size} (lech=&#36;{driftV1}) | v2=&#36;{indices.problems_v2.docs.size} (lech=&#36;{driftV2})&#96;
  );
  console.log(
    &#96;  1C Build (&#36;{fmtInt(CFG.corpusSize)} cum): Trie=&#36;{fmt(trieBuildMs)}ms (&#36;{fmtInt(trieNodes)} nut) | Edge N-gram=&#36;{fmt(ngramBuildMs)}ms (&#36;{fmtInt(ngramIdx.size)} gram, &#36;{fmtInt(totalPostings)} posting day du)&#96;
  );
  console.log(
    &#96;  1C Do tre p99 (&#36;{fmtInt(CFG.queryRuns)} truy van, 1 lan chay): Linear=&#36;{fmt(percentile(linUs, 99))}us | Trie=&#36;{fmt(percentile(trieUs, 99))}us | Edge N-gram=&#36;{fmt(percentile(ngUs, 99))}us&#96;
  );
  console.log(
    &#96;  1C Kiem chung: "quy hoach" Trie=&#36;{hitsTrieMid} vs EdgeNgram=&#36;{hitsNgramMid} | "redis lua"=&#36;{hitsNgramMulti} | Typo "dijktra"=&#36;{hitsTypo} | Guard: short=&#36;{gShort}, wild=&#36;{gWild}, long=&#36;{gLong}&#96;
  );
  console.log(&#96;  =&gt; TRANG THAI CUA 1: &#36;{pass ? 'PASS' : 'FAIL'}&#96;);
  return { pass, driftV2 };
}

// ============================================================================
// CUA 2 (10.2): Pipeline Goi y 3 tang, Chong Shilling &amp; Vector IVF / Pre-Filter
// ============================================================================
function runGate2() {
  const recPeakQps = ((CFG.dau * 6) / 86_400) * CFG.peakMult;
  const onlineBruteMflops = (recPeakQps * CFG.catalogItems * CFG.embedDim * 2) / 1e6;
  const precomputeCmps = recPeakQps * 0.3 * 30;
  const f32Mb = (CFG.catalogItems * CFG.embedDim * 4) / (1024 * 1024);
  const f16Mb = f32Mb / 2, hnswF16Mb = f16Mb * 1.6;
  const fullEmbedUsd = ((CFG.catalogItems * 500 * 30) / 1e6) * 0.02;
  const hashGateUsd = ((CFG.catalogItems * 0.08 * 500) / 1e6) * 0.02;

  const db = new DatabaseSync(':memory:');
  db.exec(&#96;
    CREATE TABLE items (item_id TEXT PRIMARY KEY, track TEXT, topic_group TEXT, content TEXT, content_hash TEXT, archived INTEGER DEFAULT 0);
    CREATE TABLE events (user_id TEXT, item_id TEXT, dwell_sec INTEGER);
    CREATE TABLE item_neighbors (version TEXT, source_id TEXT, target_id TEXT, score REAL, PRIMARY KEY (version, source_id, target_id));
    CREATE TABLE serving_pointers (key TEXT PRIMARY KEY, active_version TEXT);
    INSERT INTO serving_pointers VALUES ('similar_items', 'v1');
  &#96;);
  const seedItems = [
    ['DSA-01', 'dsa', 'dp', 'Quy hoach dong co ban'], ['DSA-02', 'dsa', 'dp', 'Quy hoach dong tren cay'],
    ['DSA-03', 'dsa', 'graph', 'Duong di ngan nhat Dijkstra'], ['DSA-04', 'dsa', 'graph', 'Cay khung nho nhat Kruskal'],
    ['SQL-01', 'sql', 'index', 'Chi muc B-tree PostgreSQL'], ['SQL-02', 'sql', 'index', 'Full-text search GIN PostgreSQL'],
    ['SQL-03', 'sql', 'lock', 'Khoa dong FOR UPDATE SKIP LOCKED'], ['RD-01', 'redis', 'cache', 'Cache-Aside va chong giam dap'],
    ['RD-02', 'redis', 'zset', 'Sorted Set bang xep hang 53-bit'], ['RD-03', 'redis', 'hll', 'HyperLogLog 12KB va PFMERGE'],
    ['SYS-01', 'sysd', 'search', 'Dong bo chi muc Outbox va Alias'], ['SYS-02', 'sysd', 'rec', 'Pipeline goi y 3 tang va Vector'],
    ['BE-01', 'backend', 'api', 'Idempotency key cho API Node.js'], ['PRB-SPAM', 'spam', 'spam', 'Bai rac mua tuong tac'],
    ['PRB-OLD', 'dsa', 'dp', 'Bai cu da luu tru (archived)'], ['PRB-NEW', 'sysd', 'index', 'Bai moi vua dang (0 tuong tac)'],
  ];
  const prevHashes = new Map();
  const insItem = db.prepare('INSERT INTO items VALUES (?, ?, ?, ?, ?, ?)');
  for (const [id, tr, grp, txt] of seedItems) {
    const h = createHash('sha256').update(txt).digest('hex').slice(0, 12);
    insItem.run(id, tr, grp, txt, h, id === 'PRB-OLD' ? 1 : 0);
    prevHashes.set(id, id === 'SQL-01' || id === 'SYS-01' ? 'old_hash_000' : h);
  }
  let reembedded = 0, hashSkipped = 0;
  for (const r of db.prepare('SELECT item_id, content_hash FROM items WHERE archived = 0').all()) {
    if (prevHashes.get(r.item_id) !== r.content_hash) reembedded++; else hashSkipped++;
  }

  const insEv = db.prepare('INSERT INTO events VALUES (?, ?, ?)');
  const sessions = [
    ['SQL-01', 'SQL-02', 'SQL-03', 'SYS-01', 'RD-01', 'BE-01', 'RD-02'],
    ['SQL-01', 'SQL-02', 'SYS-01', 'SYS-02', 'RD-01', 'RD-03'],
    ['DSA-01', 'DSA-02', 'DSA-03', 'DSA-04', 'SQL-01'],
    ['RD-01', 'RD-02', 'RD-03', 'SYS-01', 'SYS-02', 'BE-01'],
  ];
  for (let u = 1; u &lt;= 120; u++) for (const id of sessions[u % sessions.length]) insEv.run(&#96;user_&#36;{u}&#96;, id, 180 + (u % 120));
  for (let b = 1; b &lt;= CFG.botAccounts; b++) { insEv.run(&#96;bot_&#36;{b}&#96;, 'SQL-01', 3); insEv.run(&#96;bot_&#36;{b}&#96;, 'PRB-SPAM', 3); }

  const activeItems = db.prepare('SELECT * FROM items WHERE archived = 0').all();
  const activeMap = new Map(activeItems.map((r) =&gt; [r.item_id, r]));
  // Diem vector gia lap theo luat (khong goi API embedding that)
  const vecSimMock = (a, b) =&gt; {
    if (a.topic_group === b.topic_group) return 0.90;
    if (a.track === b.track) return 0.72;
    if ((a.track === 'sql' &amp;&amp; b.track === 'sysd') || (a.track === 'sysd' &amp;&amp; b.track === 'sql')) return 0.68;
    if ((a.track === 'redis' &amp;&amp; b.track === 'sysd') || (a.track === 'sysd' &amp;&amp; b.track === 'redis')) return 0.66;
    return (a.track === 'spam' || b.track === 'spam') ? 0.08 : 0.35;
  };

  function buildNeighbors(version, minDwellSec, minSupport) {
    db.prepare('DELETE FROM item_neighbors WHERE version = ?').run(version);
    const userItems = new Map(), itemCount = new Map(), pairCount = new Map();
    for (const r of db.prepare('SELECT DISTINCT user_id, item_id FROM events WHERE dwell_sec &gt;= ?').all(minDwellSec)) {
      if (!activeMap.has(r.item_id)) continue;
      if (!userItems.has(r.user_id)) userItems.set(r.user_id, []);
      userItems.get(r.user_id).push(r.item_id);
      itemCount.set(r.item_id, (itemCount.get(r.item_id) ?? 0) + 1);
    }
    for (const list of userItems.values()) {
      for (let i = 0; i &lt; list.length; i++) for (let j = 0; j &lt; list.length; j++) if (i !== j) {
        const k = &#96;&#36;{list[i]}|&#36;{list[j]}&#96;; pairCount.set(k, (pairCount.get(k) ?? 0) + 1);
      }
    }
    const insN = db.prepare('INSERT INTO item_neighbors VALUES (?, ?, ?, ?)');
    let warmWithCo = 0, warmTotal = 0; const allScores = [];
    for (const src of activeItems) {
      const nA = itemCount.get(src.item_id) ?? 0;
      const isWarm = nA &gt;= minSupport &amp;&amp; src.item_id !== 'PRB-SPAM';
      if (isWarm) warmTotal++;
      let hasCo = false; const cands = [];
      for (const tgt of activeItems) {
        if (tgt.item_id === src.item_id) continue;
        const pw = pairCount.get(&#96;&#36;{src.item_id}|&#36;{tgt.item_id}&#96;) ?? 0, nB = itemCount.get(tgt.item_id) ?? 0;
        let co = 0;
        if (pw &gt;= minSupport &amp;&amp; nA &gt; 0 &amp;&amp; nB &gt; 0) { co = (pw / Math.sqrt(nA * nB)) * (pw / (pw + 5)); hasCo = true; }
        const vs = vecSimMock(src, tgt);
        cands.push({ id: tgt.item_id, score: co &gt; 0 ? 0.65 * co + 0.35 * vs : 0.35 * vs });
      }
      if (isWarm &amp;&amp; hasCo) warmWithCo++;
      cands.sort((a, b) =&gt; b.score - a.score);
      for (const c of cands.slice(0, 15)) { insN.run(version, src.item_id, c.id, Number(c.score.toFixed(4))); allScores.push(c.score); }
    }
    const warmCoPct = warmTotal ? (warmWithCo / warmTotal) * 100 : 0;
    const spread = allScores.length ? Math.max(...allScores) - Math.min(...allScores) : 0;
    const archivedLeaks = db.prepare('SELECT COUNT(*) AS c FROM item_neighbors n JOIN items i ON i.item_id = n.target_id WHERE n.version = ? AND i.archived = 1').get(version).c;
    return { gateOk: warmCoPct &gt;= 80 &amp;&amp; archivedLeaks === 0 &amp;&amp; spread &gt;= 0.05, warmCoPct, archivedLeaks };
  }

  buildNeighbors('v_undefended', 0, CFG.minSupport);
  const spamRankUndef = db.prepare(&#96;SELECT target_id FROM item_neighbors WHERE version='v_undefended' AND source_id='SQL-01' ORDER BY score DESC LIMIT 5&#96;).all().map((r) =&gt; r.target_id).indexOf('PRB-SPAM') + 1;
  const failGate = buildNeighbors('v_bad', 60, 999);
  const ptrAfterFail = db.prepare(&#96;SELECT active_version FROM serving_pointers WHERE key='similar_items'&#96;).get().active_version;

  const botFiltered = db.prepare('SELECT COUNT(*) AS c FROM events WHERE dwell_sec &lt; 60').get().c;
  const passGate = buildNeighbors('v2', 60, CFG.minSupport);
  if (passGate.gateOk) db.prepare(&#96;UPDATE serving_pointers SET active_version='v2' WHERE key='similar_items'&#96;).run();
  const ptrAfterPass = db.prepare(&#96;SELECT active_version FROM serving_pointers WHERE key='similar_items'&#96;).get().active_version;

  const defTop5 = db.prepare(&#96;SELECT target_id FROM item_neighbors WHERE version='v2' AND source_id='SQL-01' ORDER BY score DESC LIMIT 5&#96;).all().map((r) =&gt; r.target_id);
  const spamRankDef = defTop5.indexOf('PRB-SPAM') + 1;
  const solved = new Set(defTop5.slice(0, 3));
  const naiveAfterFilter = defTop5.filter((id) =&gt; !solved.has(id)).length;
  const trackCount = new Map(), diverseTop5 = [];
  for (const r of db.prepare(&#96;SELECT target_id FROM item_neighbors WHERE version='v2' AND source_id='SQL-01' ORDER BY score DESC LIMIT 15&#96;).all()) {
    if (solved.has(r.target_id)) continue;
    const tr = activeMap.get(r.target_id).track;
    if ((trackCount.get(tr) ?? 0) &gt;= CFG.maxPerTrack) continue;
    trackCount.set(tr, (trackCount.get(tr) ?? 0) + 1);
    diverseTop5.push(r.target_id);
    if (diverseTop5.length &gt;= 5) break;
  }
  const coldTop3 = db.prepare(&#96;SELECT target_id FROM item_neighbors WHERE version='v2' AND source_id='PRB-NEW' ORDER BY score DESC LIMIT 3&#96;).all().map((r) =&gt; r.target_id);
  db.close();

  // 2C: Minh hoa cosine 8d gia lap + IVF vs Exact + Mo phong Post-Filter(ef=40) vs Pre-Filter
  const dot = (a, b) =&gt; { let s = 0; for (let i = 0; i &lt; a.length; i++) s += a[i] * b[i]; return s; };
  const norm = (v) =&gt; { const m = Math.sqrt(dot(v, v)) || 1; return Float32Array.from(v, (x) =&gt; x / m); };
  // Hai vector 8 chieu gia lap (minh hoa phep tinh cosine, KHONG thay the model embedding that)
  const mockCosine8d = dot(norm([0.92, 0.85, 0.10, 0.05, 0.78, 0.12, 0.04, 0.09]), norm([0.90, 0.88, 0.08, 0.06, 0.80, 0.10, 0.05, 0.08]));

  const N = CFG.vecCatalog, D = CFG.vecDim, K = CFG.vecNlist, rngV = makeRng(2026102);
  const centroids = Array.from({ length: K }, () =&gt; norm(Array.from({ length: D }, () =&gt; rngV() * 2 - 1)));
  const vecs = new Float32Array(N * D), tenants = new Uint8Array(N), buckets = Array.from({ length: K }, () =&gt; []), tenantIds = [];
  for (let i = 0; i &lt; N; i++) {
    const c = i % K, base = centroids[c], off = i * D; let sq = 0;
    for (let d = 0; d &lt; D; d++) { const val = base[d] + (rngV() - 0.5) * 0.5; vecs[off + d] = val; sq += val * val; }
    const inv = 1 / (Math.sqrt(sq) || 1);
    for (let d = 0; d &lt; D; d++) vecs[off + d] *= inv;
    buckets[c].push(i);
    if (rngV() &lt; 0.018) { tenants[i] = 1; tenantIds.push(i); }
  }
  const topKOver = (q, topN, idIter) =&gt; {
    const best = [];
    for (const i of idIter) {
      let s = 0; const off = i * D;
      for (let d = 0; d &lt; D; d++) s += q[d] * vecs[off + d];
      if (best.length &lt; topN) { best.push({ id: i, s }); if (best.length === topN) best.sort((a, b) =&gt; a.s - b.s); }
      else if (s &gt; best[0].s) { best[0] = { id: i, s }; best.sort((a, b) =&gt; a.s - b.s); }
    }
    return best.sort((a, b) =&gt; b.s - a.s);
  };
  const allIds = Array.from({ length: N }, (_, i) =&gt; i);
  const queries = Array.from({ length: 60 }, (_, q) =&gt; {
    const c = centroids[q % K], c2 = centroids[(q + 1) % K], c3 = centroids[(q + 2) % K];
    return norm(Array.from({ length: D }, (_, d) =&gt; c[d] + 0.72 * c2[d] + 0.45 * c3[d] + (rngV() - 0.5) * 0.42));
  });

  const exactMs = [], exactSets = [];
  for (const q of queries) {
    const t0 = performance.now(); const res = topKOver(q, 10, allIds);
    exactMs.push(performance.now() - t0); exactSets.push(new Set(res.map((r) =&gt; r.id)));
  }
  const ivfStats = {};
  for (const np of [1, 4, 12]) {
    const times = []; let hits = 0;
    for (let qi = 0; qi &lt; queries.length; qi++) {
      const t0 = performance.now();
      const topC = centroids.map((c, idx) =&gt; ({ idx, s: dot(queries[qi], c) })).sort((a, b) =&gt; b.s - a.s).slice(0, np);
      const ids = []; for (const { idx } of topC) for (const id of buckets[idx]) ids.push(id);
      const res = topKOver(queries[qi], 10, ids);
      times.push(performance.now() - t0);
      for (const r of res) if (exactSets[qi].has(r.id)) hits++;
    }
    ivfStats[np] = { p95: percentile(times, 95), recall: (hits / (queries.length * 10)) * 100 };
  }

  // Mo phong Post-Filter tren tap ung vien toan cuc 40 (tuong tu hnsw.ef_search=40 mac dinh)
  let postSum = 0, postStarved = 0, preSum = 0, preLeaks = 0;
  for (let qi = 0; qi &lt; 50; qi++) {
    const post = topKOver(queries[qi], 40, allIds).filter((r) =&gt; tenants[r.id] === 1).slice(0, 5);
    postSum += post.length; if (post.length &lt; 5) postStarved++;
    const pre = topKOver(queries[qi], 5, tenantIds);
    preSum += pre.length; for (const r of pre) if (tenants[r.id] !== 1) preLeaks++;
  }

  const pass =
    hashSkipped === 13 &amp;&amp; !failGate.gateOk &amp;&amp; ptrAfterFail === 'v1' &amp;&amp; passGate.gateOk &amp;&amp; ptrAfterPass === 'v2' &amp;&amp;
    spamRankUndef &gt; 0 &amp;&amp; spamRankDef === 0 &amp;&amp; naiveAfterFilter &lt; 5 &amp;&amp; diverseTop5.length === 5 &amp;&amp;
    coldTop3.length === 3 &amp;&amp; mockCosine8d &gt; 0.99 &amp;&amp; ivfStats[12].recall &gt;= 95 &amp;&amp; preSum / 50 === 5 &amp;&amp; preLeaks === 0;

  console.log('&#92;n[CUA 2 · 10.2] Pipeline Goi y 3 tang, Chong Shilling &amp; Vector Search da truong');
  console.log(
    &#96;  2A Uoc luong: Brute-force=&#36;{fmt(onlineBruteMflops)} MFLOP/s vs Precompute Top-30=&#36;{fmtInt(precomputeCmps)} cmp/s | float32=&#36;{fmt(f32Mb)}MB vs halfvec=&#36;{fmt(f16Mb)}MB (HNSW f16=&#36;{fmt(hnswF16Mb)}MB) | Hash-Gate: $&#36;{fmt(fullEmbedUsd, 2)} -&gt; $&#36;{fmt(hashGateUsd, 2)}/thang&#96;
  );
  console.log(
    &#96;  2B Pipeline SQLite (vecSimMock theo luat): Content-Hash bo qua=&#36;{hashSkipped}/&#36;{hashSkipped + reembedded} | Gate fail -&gt; ptr=&#36;{ptrAfterFail} | Gate pass (warmCo=&#36;{fmt(passGate.warmCoPct)}%, arch=&#36;{passGate.archivedLeaks}) -&gt; Swap &#36;{ptrAfterFail}-&gt;&#36;{ptrAfterPass}&#96;
  );
  console.log(
    &#96;  2B Serving &amp; Shilling: Top-5 ngay tho=&#36;{naiveAfterFilter}/5 vs Over-fetch Top-15=&#36;{diverseTop5.length}/5 (max &#36;{CFG.maxPerTrack}/track) | Cold-Start PRB-NEW=[&#36;{coldTop3.join(', ')}] | Bot(&#36;{CFG.botAccounts}): undef=#&#36;{spamRankUndef} vs def=loai (&#36;{botFiltered} ev dwell&lt;60s)&#96;
  );
  console.log(
    &#96;  2C Vector (&#36;{fmtInt(N)}x&#36;{D}d, 64 tam): Cosine gia lap 8d=&#36;{fmt(mockCosine8d, 3)} | Exact p95=&#36;{fmt(percentile(exactMs, 95), 2)}ms | IVF np=1: &#36;{fmt(ivfStats[1].p95, 2)}ms (&#36;{fmt(ivfStats[1].recall)}%) | np=4: &#36;{fmt(ivfStats[4].p95, 2)}ms (&#36;{fmt(ivfStats[4].recall)}%) | np=12: &#36;{fmt(ivfStats[12].p95, 2)}ms (&#36;{fmt(ivfStats[12].recall)}%)&#96;
  );
  console.log(
    &#96;  2C Da truong uni_demo_1 (&#36;{tenantIds.length}/&#36;{fmtInt(N)} = &#36;{fmt((tenantIds.length / N) * 100, 2)}%): Mo phong Post-Filter(ef=40) TB=&#36;{fmt(postSum / 50, 2)}/5 (doi=&#36;{postStarved}/50) vs Pre-Filter TB=&#36;{fmt(preSum / 50, 2)}/5 (ro ri=&#36;{preLeaks})&#96;
  );
  console.log(&#96;  =&gt; TRANG THAI CUA 2: &#36;{pass ? 'PASS' : 'FAIL'}&#96;);
  return { pass, preLeaks, spamRankDef };
}

// ============================================================================
// CUA 3 (10.3): Redis 8.2.2 + ioredis + SQLite WAL ghi dia
// ============================================================================
async function runGate3() {
  const { redis, cleanup } = await connectOrStartRedis(CFG.redisPort);
  const tmpDbPath = path.join(os.tmpdir(), &#96;skillarena-lab10-&#36;{process.pid}-&#36;{Date.now()}.sqlite&#96;);
  const db = new DatabaseSync(tmpDbPath);

  try {
    db.exec(&#96;
      PRAGMA journal_mode = WAL; PRAGMA synchronous = FULL;
      CREATE TABLE lesson_views_direct (item_id TEXT PRIMARY KEY, views INTEGER NOT NULL DEFAULT 0);
      CREATE TABLE lesson_views_batch (item_id TEXT PRIMARY KEY, views INTEGER NOT NULL DEFAULT 0);
      CREATE TABLE lesson_views_naive_retry (item_id TEXT PRIMARY KEY, views INTEGER NOT NULL DEFAULT 0);
      CREATE TABLE flush_batches (batch_id TEXT PRIMARY KEY, applied_at INTEGER NOT NULL);
      CREATE TABLE score_events (
        event_id INTEGER PRIMARY KEY AUTOINCREMENT, season_key TEXT NOT NULL, user_id TEXT NOT NULL,
        problem_id TEXT NOT NULL, reason TEXT NOT NULL, points INTEGER NOT NULL, created_at INTEGER NOT NULL,
        UNIQUE (season_key, user_id, problem_id, reason)
      );
    &#96;);

    const lbKey = '{lb:devquest:2026-W50}', ptsKey = '{lb:devquest:2026-W50}:pts';
    await redis.eval(ADD_SCORE_LUA, 2, lbKey, ptsKey, 'sv_linh', 1500, 1_799_500_000, SEASON_END_SEC, TIME_SCALE);
    await redis.eval(ADD_SCORE_LUA, 2, lbKey, ptsKey, 'sv_tuan', 1500, 1_799_507_200, SEASON_END_SEC, TIME_SCALE);
    const top2Tie = await redis.zrevrange(lbKey, 0, 1, 'WITHSCORES');

    const rngL = makeRng(30301), pipe = redis.pipeline();
    let khanhPts = 0;
    for (let i = 1; i &lt;= CFG.lbUsers - 2; i++) {
      const uid = i === 42 ? 'sv_khanh' : &#96;sv_u&#36;{String(i).padStart(5, '0')}&#96;;
      const pts = i === 42 ? 2250 : 100 + Math.floor(rngL() * 4_500);
      if (i === 42) khanhPts = pts;
      pipe.hset(ptsKey, uid, pts);
      pipe.zadd(lbKey, computeComposite(pts, 1_799_400_000 + Math.floor(rngL() * 400_000)), uid);
    }
    await pipe.exec();

    const lbMemBytes = Number(await redis.call('MEMORY', 'USAGE', lbKey, 'SAMPLES', '0')) + Number(await redis.call('MEMORY', 'USAGE', ptsKey, 'SAMPLES', '0'));
    const khanhRank0 = await redis.zrevrank(lbKey, 'sv_khanh');
    const aroundSlice = await redis.zrevrange(lbKey, Math.max(0, khanhRank0 - 2), khanhRank0 + 2);

    const readMs = [], writeMs = [];
    for (let i = 0; i &lt; 300; i++) {
      let t = performance.now(); await redis.zrevrange(lbKey, 0, 9, 'WITHSCORES'); readMs.push(performance.now() - t);
      t = performance.now(); await redis.eval(ADD_SCORE_LUA, 2, lbKey, ptsKey, 'sv_khanh', 1, 1_799_800_000 + i, SEASON_END_SEC, TIME_SCALE); writeMs.push(performance.now() - t);
    }

    // 3B: HLL sparse-&gt;dense + PFMERGE 3 ngay vs Exact SET
    const progSizes = [];
    for (const [idx, target] of [10, 200, 1500, 10000].entries()) {
      const prev = [0, 10, 200, 1500][idx];
      await redis.pfadd('hll:{prog}:demo', ...Array.from({ length: target - prev }, (_, k) =&gt; &#96;p_&#36;{prev + k}&#96;));
      progSizes.push(&#96;&#36;{target}-&gt;&#36;{await redis.call('MEMORY', 'USAGE', 'hll:{prog}:demo')}B&#96;);
    }
    const nUniq = CFG.unique3d, daySize = Math.round((nUniq * 1.45) / 3);
    const ranges = [[0, daySize], [Math.floor(nUniq * 0.275), Math.floor(nUniq * 0.275) + daySize], [nUniq - daySize, nUniq]];
    let naive3DaySum = 0;
    for (let d = 0; d &lt; 3; d++) {
      const [lo, hi] = ranges[d];
      for (let i = lo; i &lt; hi; i += 500) {
        const chunk = Array.from({ length: Math.min(500, hi - i) }, (_, k) =&gt; &#96;viewer_&#36;{i + k}&#96;);
        await redis.pfadd(&#96;hll:{views}:d&#36;{d + 1}&#96;, ...chunk);
        await redis.sadd(&#96;set:{views}:d&#36;{d + 1}&#96;, ...chunk);
      }
      naive3DaySum += await redis.pfcount(&#96;hll:{views}:d&#36;{d + 1}&#96;);
    }
    await redis.pfmerge('hll:{views}:3days', 'hll:{views}:d1', 'hll:{views}:d2', 'hll:{views}:d3');
    await redis.sunionstore('set:{views}:3days', 'set:{views}:d1', 'set:{views}:d2', 'set:{views}:d3');
    const exactCard = await redis.scard('set:{views}:3days');
    const hllCard = await redis.pfcount('hll:{views}:3days');
    const setMemKb = Number(await redis.call('MEMORY', 'USAGE', 'set:{views}:3days', 'SAMPLES', '0')) / 1024;
    const hllMemKb = Number(await redis.call('MEMORY', 'USAGE', 'hll:{views}:3days')) / 1024;
    const hllErrPct = ((hllCard - exactCard) / exactCard) * 100;
    const ramSavings = setMemKb / hllMemKb;

    // 3C: Double-Buffer RENAME (xu ly no-such-key + UUID + SCAN hoi phuc)
    const itemsList = Array.from({ length: 20 }, (_, i) =&gt; &#96;PRB-&#36;{String(i + 1).padStart(2, '0')}&#96;);
    const viewEvents = Array.from({ length: CFG.totalViews }, (_, i) =&gt; (i % 100 &lt; 35 ? 'PRB-01' : itemsList[1 + (i % 19)]));

    const upsertDirect = db.prepare('INSERT INTO lesson_views_direct VALUES (?, 1) ON CONFLICT(item_id) DO UPDATE SET views = views + 1');
    const tD0 = performance.now();
    for (const id of viewEvents) upsertDirect.run(id);
    const directMs = performance.now() - tD0;

    const upsertBatch = db.prepare('INSERT INTO lesson_views_batch VALUES (?, ?) ON CONFLICT(item_id) DO UPDATE SET views = views + excluded.views');
    const upsertNaiveRetry = db.prepare('INSERT INTO lesson_views_naive_retry VALUES (?, ?) ON CONFLICT(item_id) DO UPDATE SET views = views + excluded.views');
    const insBatchLog = db.prepare('INSERT OR IGNORE INTO flush_batches VALUES (?, ?)');
    const activeBufKey = 'views:{buf}:active';

    // Kiem chung xu ly an toan "ERR no such key" khi khong co luot xem moi trong chu ky xa
    let idleNoKeyHandled = false;
    try {
      await redis.rename(activeBufKey, &#96;views:{buf}:flushing:&#36;{randomUUID()}&#96;);
    } catch (err) {
      if (/no such key/i.test(err.message)) idleNoKeyHandled = true;
      else throw err;
    }

    const perBatch = Math.ceil(viewEvents.length / CFG.flushBatches);
    const tB0 = performance.now();
    for (let b = 0; b &lt; CFG.flushBatches; b++) {
      const slice = viewEvents.slice(b * perBatch, (b + 1) * perBatch);
      if (!slice.length) break;
      const pBuf = redis.pipeline();
      for (const id of slice) pBuf.hincrby(activeBufKey, id, 1);
      await pBuf.exec();

      // Dung UUID duy nhat qua moi lan restart (KHONG dem 001.. de tranh trung batchId -&gt; mat du lieu!)
      const batchId = randomUUID();
      const flushKey = &#96;views:{buf}:flushing:&#36;{batchId}&#96;;
      try {
        await redis.rename(activeBufKey, flushKey);
      } catch (err) {
        if (/no such key/i.test(err.message)) continue;
        throw err;
      }
      const entries = await redis.hgetall(flushKey);
      db.exec('BEGIN IMMEDIATE');
      if (insBatchLog.run(batchId, Date.now()).changes === 1) {
        for (const [itemId, cnt] of Object.entries(entries)) {
          upsertBatch.run(itemId, Number(cnt));
          upsertNaiveRetry.run(itemId, Number(cnt));
        }
      }
      db.exec('COMMIT');
      // Gia lap worker sap SAU COMMIT va TRUOC DEL o lo cuoi (khong luu bien trong RAM!)
      if (b !== CFG.flushBatches - 1) await redis.del(flushKey);
    }
    const batchMs = performance.now() - tB0;

    // Worker khoi dong lai: quet tim khoa mo coi bang SCAN (khong giu bien trong RAM, khong dung KEYS *)
    const orphanKeys = await scanKeys(redis, 'views:{buf}:flushing:*');
    let retryStatus = 'NONE';
    for (const orphanKey of orphanKeys) {
      const recoveredBatchId = orphanKey.split(':').pop();
      const entries = await redis.hgetall(orphanKey);
      // 1) Retry ngay tho (khong kiem flush_batches) -&gt; cong doi!
      db.exec('BEGIN IMMEDIATE');
      for (const [itemId, cnt] of Object.entries(entries)) upsertNaiveRetry.run(itemId, Number(cnt));
      db.exec('COMMIT');
      // 2) Retry luy dang (flush_batches PRIMARY KEY) -&gt; bo qua sach va DEL
      db.exec('BEGIN IMMEDIATE');
      const ins = insBatchLog.run(recoveredBatchId, Date.now());
      if (ins.changes === 0) retryStatus = 'duplicate_skipped';
      else for (const [itemId, cnt] of Object.entries(entries)) upsertBatch.run(itemId, Number(cnt));
      db.exec('COMMIT');
      await redis.del(orphanKey);
    }

    const sumDirect = db.prepare('SELECT SUM(views) AS s FROM lesson_views_direct').get().s;
    const sumBatch = db.prepare('SELECT SUM(views) AS s FROM lesson_views_batch').get().s;
    const sumNaiveRetry = db.prepare('SELECT SUM(views) AS s FROM lesson_views_naive_retry').get().s;
    const orphanLeft = (await scanKeys(redis, 'views:{buf}:flushing:*')).length;

    // Rebuild sau FLUSHALL (dung mua 2026-W50, loai 2026-W49, phuc hoi ca ZSET lan Hash :pts)
    const insScore = db.prepare('INSERT OR IGNORE INTO score_events(season_key, user_id, problem_id, reason, points, created_at) VALUES (?, ?, ?, ?, ?, ?)');
    insScore.run('2026-W49', 'sv_khanh', 'PRB-OLD', 'SOLVE', 999, 1_798_000_000);
    insScore.run('2026-W50', 'sv_khanh', 'PRB-01', 'SOLVE', 500, 1_799_500_000);
    insScore.run('2026-W50', 'sv_khanh', 'PRB-02', 'SOLVE', 350, 1_799_510_000);
    insScore.run('2026-W50', 'sv_linh', 'PRB-01', 'SOLVE', 750, 1_799_500_000);
    insScore.run('2026-W50', 'sv_tuan', 'PRB-01', 'SOLVE', 750, 1_799_505_000);

    await redis.flushall();
    const afterFlushCard = await redis.zcard(lbKey);
    const pReb = redis.pipeline();
    for (const r of db.prepare(&#96;SELECT user_id, SUM(points) AS pts, MAX(created_at) AS ts FROM score_events WHERE season_key=? GROUP BY user_id&#96;).all('2026-W50')) {
      pReb.hset(ptsKey, r.user_id, r.pts);
      pReb.zadd(lbKey, computeComposite(r.pts, r.ts), r.user_id);
    }
    await pReb.exec();
    const rebuiltTop = await redis.zrevrange(lbKey, 0, 2);
    const khanhPostRebuildPts = Number((await redis.eval(ADD_SCORE_LUA, 2, lbKey, ptsKey, 'sv_khanh', 25, 1_799_520_000, SEASON_END_SEC, TIME_SCALE))[0]);

    let botAllowed = 0, botBlocked = 0;
    for (let i = 0; i &lt; CFG.botF5Burst; i++) {
      if ((await redis.set('view:dedup:PRB-01:bot_f5', '1', 'EX', 300, 'NX')) === 'OK') {
        botAllowed++; await redis.pfadd('hll:{f5}:PRB-01', 'bot_f5');
      } else botBlocked++;
    }
    const f5Hll = await redis.pfcount('hll:{f5}:PRB-01');

    const pass =
      top2Tie[0] === 'sv_linh' &amp;&amp; top2Tie[2] === 'sv_tuan' &amp;&amp; aroundSlice.includes('sv_khanh') &amp;&amp;
      Math.abs(hllErrPct) &lt; 3.0 &amp;&amp; ramSavings &gt; 50 &amp;&amp; idleNoKeyHandled &amp;&amp; orphanKeys.length === 1 &amp;&amp;
      sumDirect === CFG.totalViews &amp;&amp; sumBatch === CFG.totalViews &amp;&amp; sumNaiveRetry &gt; CFG.totalViews &amp;&amp;
      retryStatus === 'duplicate_skipped' &amp;&amp; orphanLeft === 0 &amp;&amp; afterFlushCard === 0 &amp;&amp;
      rebuiltTop.join(',') === 'sv_khanh,sv_linh,sv_tuan' &amp;&amp; khanhPostRebuildPts === 875 &amp;&amp;
      botAllowed === 1 &amp;&amp; botBlocked === CFG.botF5Burst - 1 &amp;&amp; f5Hll === 1;

    console.log('&#92;n[CUA 3 · 10.3] BXH 53-bit Lua, HyperLogLog PFMERGE &amp; Bo dem gom lo (Redis 8.2.2 + SQLite WAL)');
    console.log(
      &#96;  3A BXH 53-bit: #1 &#36;{top2Tie[0]} (&#36;{top2Tie[1]}) | #2 &#36;{top2Tie[2]} (&#36;{top2Tie[3]}) | &#36;{fmtInt(CFG.lbUsers)} user: &#36;{fmt(lbMemBytes / 1024)} KB (&#36;{fmt(lbMemBytes / CFG.lbUsers)} B/user) | Around-Me sv_khanh (#&#36;{khanhRank0 + 1}, &#36;{khanhPts} XP, &#36;{aroundSlice.length} dong)&#96;
    );
    console.log(
      &#96;  3A Do tre (300 luot, 1 lan chay): ZREVRANGE Top-10 p50=&#36;{fmt(percentile(readMs, 50), 3)}ms p95=&#36;{fmt(percentile(readMs, 95), 3)}ms | Lua ghi+hang p50=&#36;{fmt(percentile(writeMs, 50), 3)}ms p95=&#36;{fmt(percentile(writeMs, 95), 3)}ms&#96;
    );
    console.log(&#96;  3B HLL sparse-&gt;dense: &#36;{progSizes.join(' | ')}&#96;);
    console.log(
      &#96;  3B PFMERGE 3 ngay: Exact SET=&#36;{fmtInt(exactCard)} (&#36;{fmt(setMemKb)} KB) vs HLL=&#36;{fmtInt(hllCard)} (&#36;{hllErrPct &gt;= 0 ? '+' : ''}&#36;{fmt(hllErrPct, 2)}%, &#36;{fmt(hllMemKb)} KB -&gt; nho hon &#36;{fmt(ramSavings)}x) | Cong tho=&#36;{fmtInt(naive3DaySum)}&#96;
    );
    console.log(
      &#96;  3C Bo dem gom lo: Truc tiep &#36;{fmtInt(CFG.totalViews)} TX (&#36;{fmt(directMs, 2)}ms) vs Double-Buffer &#36;{CFG.flushBatches} lo (&#36;{fmt(batchMs, 2)}ms, nhanh hon &#36;{fmt(directMs / batchMs)}x; demo gom &#36;{fmtInt(CFG.totalViews / CFG.flushBatches)}x TX, thuc te ~ luot_ghi/s x chu_ky_xa)&#96;
    );
    console.log(
      &#96;  3C Sap sau COMMIT (UUID + SCAN + no-such-key=&#36;{idleNoKeyHandled}): SCAN tim &#36;{orphanKeys.length} khoa mo coi | Retry ngay tho=&#36;{fmtInt(sumNaiveRetry)} (CONG DOI!) vs flush_batches=&#36;{fmtInt(sumBatch)} (&#36;{retryStatus}, khoa sot=&#36;{orphanLeft})&#96;
    );
    console.log(
      &#96;  3C Rebuild sau FLUSHALL (ZCARD=&#36;{afterFlushCard}): top3=[&#36;{rebuiltTop.join(', ')}] (loai mua cu W49) | +25 XP -&gt; sv_khanh=&#36;{khanhPostRebuildPts} | Chong bot F5 (&#36;{CFG.botF5Burst}): chan &#36;{botBlocked}, cho qua &#36;{botAllowed}, HLL=&#36;{f5Hll}&#96;
    );
    console.log(&#96;  =&gt; TRANG THAI CUA 3: &#36;{pass ? 'PASS' : 'FAIL'}&#96;);
    return { pass, khanhPostRebuildPts };
  } finally {
    try { db.close(); } catch {}
    for (const suf of ['', '-wal', '-shm']) { try { fs.unlinkSync(tmpDbPath + suf); } catch {} }
    await cleanup();
  }
}

const g1 = runGate1();
const g2 = runGate2();
const g3 = await runGate3();
const passed = [g1.pass, g2.pass, g3.pass].filter(Boolean).length;
const allPass = passed === 3;
console.log(
  &#96;&#92;nTONG KET KIEM TOAN SKILLARENA: &#36;{passed}/3 CUA DAT | Search-Drift=&#36;{g1.driftV2} | Tenant-Leak=&#36;{g2.preLeaks} | Shilling-Rank=&#36;{g2.spamRankDef} | Post-Rebuild-XP=&#36;{g3.khanhPostRebuildPts} | ALL_PASS=&#36;{allPass}&#96;
);
if (!allPass) process.exit(1);</code></pre>

<p>Output chạy thật chép nguyên văn ở <strong>cấu hình mặc định SkillArena</strong> (macOS arm64, Node v26.8.1, Redis 8.2.2):</p>

<div class="out">=== SKILLARENA (skillarena.vn) — LOI GIAI THAM KHAO LAB 10 (3 CUA XAC MINH) ===
Cau hinh: DAU=120,000 | corpus=15,000 | vecs=16,000x128d | lbUsers=8,000 | unique3d=30,000

[CUA 1 · 10.1] Dong bo Outbox + Bulk + Alias Swap &amp; Typeahead Viet-Anh
  1A Uoc luong tai Typeahead: go tho=333.3 req/s -&gt; debounce (3.2 req) + cache 70% = 26.7 req/s ve goc (uoc tinh giam 12.5x)
  1B Outbox+Bulk (180 ops): 11 luot bulk (2 retry) | Version guard=IGNORED_STALE | Alias problems_v2 ("quy hoach"): 0 -&gt; 17 kq | Duoi=5 (2 INS, 2 UPD, 1 DEL) | DB=75 | v1=75 (lech=0) | v2=75 (lech=0)
  1C Build (15,000 cum): Trie=22.7ms (38,548 nut) | Edge N-gram=49.9ms (15,175 gram, 233,294 posting day du)
  1C Do tre p99 (2,000 truy van, 1 lan chay): Linear=388.4us | Trie=3.1us | Edge N-gram=143.8us
  1C Kiem chung: "quy hoach" Trie=0 vs EdgeNgram=2 | "redis lua"=2 | Typo "dijktra"=2 | Guard: short=TOO_SHORT_MIN_2, wild=WILDCARD_REJECTED, long=CLAMPED_64
  =&gt; TRANG THAI CUA 1: PASS

[CUA 2 · 10.2] Pipeline Goi y 3 tang, Chong Shilling &amp; Vector Search da truong
  2A Uoc luong: Brute-force=10,240.0 MFLOP/s vs Precompute Top-30=375 cmp/s | float32=468.8MB vs halfvec=234.4MB (HNSW f16=375.0MB) | Hash-Gate: $24.00 -&gt; $0.06/thang
  2B Pipeline SQLite (vecSimMock theo luat): Content-Hash bo qua=13/15 | Gate fail -&gt; ptr=v1 | Gate pass (warmCo=100.0%, arch=0) -&gt; Swap v1-&gt;v2
  2B Serving &amp; Shilling: Top-5 ngay tho=2/5 vs Over-fetch Top-15=5/5 (max 2/track) | Cold-Start PRB-NEW=[SQL-01, SQL-02, SYS-01] | Bot(90): undef=#4 vs def=loai (180 ev dwell&lt;60s)
  2C Vector (16,000x128d, 64 tam): Cosine gia lap 8d=0.999 | Exact p95=4.56ms | IVF np=1: 0.11ms (89.3%) | np=4: 0.27ms (99.5%) | np=12: 0.72ms (100.0%)
  2C Da truong uni_demo_1 (304/16,000 = 1.90%): Mo phong Post-Filter(ef=40) TB=0.70/5 (doi=50/50) vs Pre-Filter TB=5.00/5 (ro ri=0)
  =&gt; TRANG THAI CUA 2: PASS

[CUA 3 · 10.3] BXH 53-bit Lua, HyperLogLog PFMERGE &amp; Bo dem gom lo (Redis 8.2.2 + SQLite WAL)
  3A BXH 53-bit: #1 sv_linh (1500500000) | #2 sv_tuan (1500492800) | 8,000 user: 1,231.8 KB (157.7 B/user) | Around-Me sv_khanh (#4243, 2250 XP, 5 dong)
  3A Do tre (300 luot, 1 lan chay): ZREVRANGE Top-10 p50=0.047ms p95=0.124ms | Lua ghi+hang p50=0.054ms p95=0.137ms
  3B HLL sparse-&gt;dense: 10-&gt;144B | 200-&gt;560B | 1500-&gt;3120B | 10000-&gt;14384B
  3B PFMERGE 3 ngay: Exact SET=30,000 (1,428.0 KB) vs HLL=30,132 (+0.44%, 14.0 KB -&gt; nho hon 101.7x) | Cong tho=43,508
  3C Bo dem gom lo: Truc tiep 1,200 TX (61.88ms) vs Double-Buffer 4 lo (4.20ms, nhanh hon 14.7x; demo gom 300x TX, thuc te ~ luot_ghi/s x chu_ky_xa)
  3C Sap sau COMMIT (UUID + SCAN + no-such-key=true): SCAN tim 1 khoa mo coi | Retry ngay tho=1,500 (CONG DOI!) vs flush_batches=1,200 (duplicate_skipped, khoa sot=0)
  3C Rebuild sau FLUSHALL (ZCARD=0): top3=[sv_khanh, sv_linh, sv_tuan] (loai mua cu W49) | +25 XP -&gt; sv_khanh=875 | Chong bot F5 (200): chan 199, cho qua 1, HLL=1
  =&gt; TRANG THAI CUA 3: PASS

TONG KET KIEM TOAN SKILLARENA: 3/3 CUA DAT | Search-Drift=0 | Tenant-Leak=0 | Shilling-Rank=0 | Post-Rebuild-XP=875 | ALL_PASS=true</div>

<p>Giờ đối chiếu sang <strong>kịch bản tải nặng 2×</strong> (<code>240.000</code> DAU, <code>30.000</code> cụm từ, <code>32.000 × 128 chiều</code> vector, <code>16.000</code> thí sinh BXH, <code>60.000</code> người xem duy nhất 3 ngày, <code>2.400</code> lượt xem): hãy để ý Outbox vượt qua <code>4</code> lần retry và <code>5</code> biến động giữa backfill (<code>2 INS, 2 UPD, 1 DEL</code>) với <code>0</code> lệch ở cả <code>v1</code> lẫn <code>v2</code>, <code>180</code> bot shilling đẩy bài rác lên tận <code>#2</code> khi không phòng thủ nhưng vẫn bị quét sạch bởi bộ lọc 60 giây, HyperLogLog vẫn đứng yên ở đúng <code>14,0 KB</code> (nhỏ hơn Exact SET <code>203,3×</code>, sai số chỉ <code>-0,18%</code>), còn Double-Buffer gom <code>2.400</code> lượt xem demo vào <code>4</code> lô (giảm <code>600×</code> TX trong cấu hình demo 4 lô; ngoài thực tế hệ số gom <code>≈ lượt ghi/giây × chu kỳ xả</code>) đồng thời tìm và hồi phục khoá mồ côi sau sập bằng <code>SCAN</code> + <code>flush_batches</code>:</p>

<div class="out">=== SKILLARENA (skillarena.vn) — LOI GIAI THAM KHAO LAB 10 (3 CUA XAC MINH) ===
Cau hinh: DAU=240,000 | corpus=30,000 | vecs=32,000x128d | lbUsers=16,000 | unique3d=60,000

[CUA 1 · 10.1] Dong bo Outbox + Bulk + Alias Swap &amp; Typeahead Viet-Anh
  1A Uoc luong tai Typeahead: go tho=666.7 req/s -&gt; debounce (3.2 req) + cache 70% = 53.3 req/s ve goc (uoc tinh giam 12.5x)
  1B Outbox+Bulk (360 ops): 15 luot bulk (4 retry) | Version guard=IGNORED_STALE | Alias problems_v2 ("quy hoach"): 0 -&gt; 30 kq | Duoi=5 (2 INS, 2 UPD, 1 DEL) | DB=151 | v1=151 (lech=0) | v2=151 (lech=0)
  1C Build (30,000 cum): Trie=41.4ms (75,158 nut) | Edge N-gram=82.1ms (30,175 gram, 477,677 posting day du)
  1C Do tre p99 (4,000 truy van, 1 lan chay): Linear=1,063.5us | Trie=3.0us | Edge N-gram=303.6us
  1C Kiem chung: "quy hoach" Trie=0 vs EdgeNgram=2 | "redis lua"=2 | Typo "dijktra"=2 | Guard: short=TOO_SHORT_MIN_2, wild=WILDCARD_REJECTED, long=CLAMPED_64
  =&gt; TRANG THAI CUA 1: PASS

[CUA 2 · 10.2] Pipeline Goi y 3 tang, Chong Shilling &amp; Vector Search da truong
  2A Uoc luong: Brute-force=40,960.0 MFLOP/s vs Precompute Top-30=750 cmp/s | float32=937.5MB vs halfvec=468.8MB (HNSW f16=750.0MB) | Hash-Gate: $48.00 -&gt; $0.13/thang
  2B Pipeline SQLite (vecSimMock theo luat): Content-Hash bo qua=13/15 | Gate fail -&gt; ptr=v1 | Gate pass (warmCo=100.0%, arch=0) -&gt; Swap v1-&gt;v2
  2B Serving &amp; Shilling: Top-5 ngay tho=2/5 vs Over-fetch Top-15=5/5 (max 2/track) | Cold-Start PRB-NEW=[SQL-01, SQL-02, SYS-01] | Bot(180): undef=#2 vs def=loai (360 ev dwell&lt;60s)
  2C Vector (32,000x128d, 64 tam): Cosine gia lap 8d=0.999 | Exact p95=8.22ms | IVF np=1: 0.18ms (87.0%) | np=4: 0.44ms (99.8%) | np=12: 1.42ms (100.0%)
  2C Da truong uni_demo_1 (569/32,000 = 1.78%): Mo phong Post-Filter(ef=40) TB=0.88/5 (doi=50/50) vs Pre-Filter TB=5.00/5 (ro ri=0)
  =&gt; TRANG THAI CUA 2: PASS

[CUA 3 · 10.3] BXH 53-bit Lua, HyperLogLog PFMERGE &amp; Bo dem gom lo (Redis 8.2.2 + SQLite WAL)
  3A BXH 53-bit: #1 sv_linh (1500500000) | #2 sv_tuan (1500492800) | 16,000 user: 2,466.3 KB (157.8 B/user) | Around-Me sv_khanh (#8394, 2250 XP, 5 dong)
  3A Do tre (300 luot, 1 lan chay): ZREVRANGE Top-10 p50=0.047ms p95=0.151ms | Lua ghi+hang p50=0.056ms p95=0.173ms
  3B HLL sparse-&gt;dense: 10-&gt;144B | 200-&gt;560B | 1500-&gt;3120B | 10000-&gt;14384B
  3B PFMERGE 3 ngay: Exact SET=60,000 (2,855.9 KB) vs HLL=59,891 (-0.18%, 14.0 KB -&gt; nho hon 203.3x) | Cong tho=87,205
  3C Bo dem gom lo: Truc tiep 2,400 TX (108.83ms) vs Double-Buffer 4 lo (8.86ms, nhanh hon 12.3x; demo gom 600x TX, thuc te ~ luot_ghi/s x chu_ky_xa)
  3C Sap sau COMMIT (UUID + SCAN + no-such-key=true): SCAN tim 1 khoa mo coi | Retry ngay tho=3,000 (CONG DOI!) vs flush_batches=2,400 (duplicate_skipped, khoa sot=0)
  3C Rebuild sau FLUSHALL (ZCARD=0): top3=[sv_khanh, sv_linh, sv_tuan] (loai mua cu W49) | +25 XP -&gt; sv_khanh=875 | Chong bot F5 (400): chan 399, cho qua 1, HLL=1
  =&gt; TRANG THAI CUA 3: PASS

TONG KET KIEM TOAN SKILLARENA: 3/3 CUA DAT | Search-Drift=0 | Tenant-Leak=0 | Shilling-Rank=0 | Post-Rebuild-XP=875 | ALL_PASS=true</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Coi Redis là nguồn sự thật duy nhất, quên mặt trái hot shard của hash tag trên Redis Cluster, hoặc dùng bộ đếm tuần tự làm <code>batchId</code>.</strong> Ba cái bẫy hay làm đội vận hành trả giá: (1) <em>Redis chỉ là bản chiếu dựng lại được:</em> nếu container Redis bị hệ điều hành giết vì hết RAM (OOM <code>Exited (137)</code> — nguy cơ có thật trên VPS 6 GB chật chội, nơi <code>cuongthai.com</code> từng gặp <code>Exited (137)</code> khi build Docker song song và khi deploy đua nhau ngày 06/07/2026), chỉ sổ cái ACID <code>score_events</code> mới cho phép dựng lại đủ cả ZSET lẫn Hash <code>:pts</code>. (2) <em>Hash tag giải quyết <code>CROSSSLOT</code> nhưng tạo đánh đổi hot shard:</em> trên Redis Cluster (16.384 slot), các khoá chạm cùng trong Lua/<code>RENAME</code> bắt buộc chung <code>{hash-tag}</code> — nhưng dồn TOÀN BỘ bộ đếm lượt xem vào một tag <code>{buf}</code> hay nhồi hàng triệu người dùng vào một khoá ZSET <code>{lb:devquest:2026-W50}</code> sẽ ép <strong>100% lưu lượng ghi dồn vào đúng 1 slot trên 1 node duy nhất</strong>! Ở tải lớn, hãy chia bộ đệm lượt xem thành <code>N</code> khoá độc lập (<code>views:{buf:0}:active</code> … <code>views:{buf:N-1}:active</code> theo <code>hash(itemId) % N</code> hoặc chọn shard ngẫu nhiên vì phép cộng có tính giao hoán), và chia bảng xếp hạng theo phạm vi/nhóm (theo trường, khu vực, hoặc chia giải đấu 50–100 người như Duolingo) hay cắt trần ZSET toàn cục ở Top-K kèm biểu đồ phân vị (histogram) cho phần đuôi. (3) <em>Tuyệt đối không dùng <code>batch-001</code> tăng dần:</em> nếu worker khởi động lại và đếm lại từ <code>001</code>, <code>flush_batches</code> sẽ tưởng lô mới là <code>duplicate_skipped</code> rồi lệnh <code>DEL</code> xoá mất lượt xem thật — luôn dùng UUID/ULID.</p></div>

<h3>Nếu… thì sao &amp; Góc kẻ xấu: 4 tình huống sự cố và tấn công</h3>
<ul>
  <li><strong>Kẻ xấu 1 — Phơi cổng Search 9200, Query-of-Death &amp; Rò rỉ đa trường (ACL):</strong> Tháng 7/2020, chiến dịch bot tự động "Meow" quét Internet tìm các cụm Elasticsearch (cổng 9200) và MongoDB mở không mật khẩu rồi xoá sạch hơn 4.000 CSDL chỉ trong một tuần. Tuyệt đối không phơi cổng tìm kiếm ra mạng công cộng — khoá vào mạng Docker/VPC nội bộ, bắt buộc xác thực + điều kiện <code>tenant_id</code> trên mọi truy vấn tìm kiếm/vector (Cửa 2C), và chặn wildcard đầu chuỗi <code>*</code> lẫn chuỗi quá dài (Cửa 1C).</li>
  <li><strong>Kẻ xấu 2 — Đầu độc gợi ý (Shilling) &amp; Đốt ví API embedding:</strong> Một nhóm lập 180 tài khoản ảo bấm bài rác 3 giây để chiếm chỗ mục "Bài tập tương tự", hoặc lỗi vòng lặp cron gọi nhúng lại toàn bộ kho mỗi đêm. Cửa 2 chặn shilling bằng lọc thời gian đọc phía server (<code>&gt;= 60s</code>), khử trùng theo user và ngưỡng tối thiểu; đồng thời kết hợp Content-Hash Gating + mặc định TẮT job AI nền kèm trần tiền theo ngày (đúng kỷ luật kiểm soát chi phí AI của <code>cuongthai.com</code>) để không bao giờ cháy ví API.</li>
  <li><strong>Kẻ xấu 3 — Giả mạo điểm XP từ trình duyệt &amp; Bot bấm F5 cày lượt xem:</strong> Kẻ xấu mở DevTools gửi thẳng <code>POST /api/xp { points: 5000 }</code> hoặc nhấn F5 400 lần/giây để đẩy bài lên bảng "Xem nhiều nhất". Không bao giờ tin điểm client gửi lên — chỉ tính XP ở server từ bài nộp hợp lệ với ràng buộc <code>UNIQUE (season_key, user_id, problem_id, reason)</code>, và gắn chốt <code>SET NX EX</code> cho lượt xem (Cửa 3C chặn <code>399/400</code> cú F5) kết hợp HyperLogLog cho người xem duy nhất.</li>
  <li><strong>Nếu Redis mất sạch RAM giữa mùa thi hoặc worker xả bộ đếm sập đúng giữa <code>COMMIT</code> và <code>DEL</code> thì sao?</strong> Với BXH/XP, chạy job dựng lại từ <code>score_events WHERE season_key = $1</code> khôi phục ĐỦ cả ZSET lẫn Hash <code>:pts</code> (Cửa 3C kiểm chứng <code>sv_khanh</code> cộng tiếp <code>850 + 25 = 875</code>). Với bộ đếm lượt xem, nếu worker sập sau <code>COMMIT</code> SQLite/PostgreSQL và trước <code>DEL</code> Redis, worker khi khởi động lại sẽ quét không chặn bằng <code>SCAN</code> trên <code>views:{buf}:flushing:*</code>, rút <code>batchId</code> dạng UUID, phát lại luỹ đẳng qua <code>flush_batches</code> (<code>duplicate_skipped</code>, không cộng đôi) rồi mới gọi <code>DEL</code>; lưu ý rõ đánh đổi độ bền: lượt xem đang nằm trong <code>views:{buf}:active</code> khi chưa bật AOF sẽ mất nếu Redis sập (chấp nhận được cho lượt xem gần đúng, TUYỆT ĐỐI cấm dùng cho tiền hoặc XP!).</li>
</ul>

<h3>🚀 Thử thách thêm (cho người muốn đào sâu)</h3>
<ol>
  <li><strong>Chạy thật PostgreSQL 17 + <code>pgvector</code> 0.8+:</strong> Bật container Docker <code>pgvector/pgvector:pg17</code> trên máy, tạo bảng <code>problem_embeddings</code> với <code>halfvec(1536)</code>, chỉ mục B-tree <code>idx_problem_emb_tenant</code> và <code>hnsw (embedding halfvec_cosine_ops)</code>, nạp 20.000 vector trong đó một trường chiếm <code>1,5%</code> dòng, rồi chạy <code>EXPLAIN ANALYZE</code> so trực tiếp Lọc trước B-tree với HNSW <code>iterative_scan = off</code> và <code>strict_order</code> (và thử chạm trần <code>hnsw.max_scan_tuples</code>).</li>
  <li><strong>Bỏ Hash <code>:pts</code> để cắt ~42% RAM bảng xếp hạng:</strong> Sửa lại <code>ADD_SCORE_LUA</code> ở Cửa 3A để giải mã điểm hiện tại thẳng từ <code>ZSCORE</code> (<code>local old = redis.call('ZSCORE', KEYS[1], ARGV[1]); local pts = math.floor(tonumber(old or 0) / timeScale)</code> — xử lý an toàn giá trị <code>false</code> cho thí sinh mới), rồi đo lại <code>MEMORY USAGE</code> ở mốc <code>16.000</code> người xem RAM giảm đúng bao nhiêu!</li>
  <li><strong>Chia bộ đệm Double-Buffer (<code>{buf:0..3}</code>) + Endpoint tìm kiếm lai RRF:</strong> Sửa Cửa 3C để rải lượt ghi đều ra 4 bộ đệm <code>views:{buf:0..3}:active</code> (xoá điểm nghẽn hot shard 1 slot), rồi ghép thứ hạng từ khoá Edge N-gram (Cửa 1C) với thứ hạng vector (Cửa 2C) bằng công thức <code>score(d) = 1/(60 + rank_kw) + 1/(60 + rank_vec)</code> trong máy chủ <code>node:http</code> cục bộ ở cổng <code>18748</code>.</li>
</ol>

<h3>🛠 Mốc dự án 10: Kiến trúc Tìm kiếm, Gợi ý &amp; Bảng xếp hạng thời gian thực + ADR-011</h3>
<p>Mở rộng kho Git <code>my-system-design-portfolio/</code> của bạn (đã gắn thẻ <code>milestone-9</code> ở <a href="/courses/system-design/learn?lessonSlug=sysd-9-5-lab">Lab 9</a>) bằng cách thiết kế và dựng thử trọn bộ kiến trúc <strong>đồng bộ tìm kiếm/typeahead, gợi ý 3 tầng &amp; vector search đa trường, cùng bảng xếp hạng/bộ đếm thời gian thực</strong> cho <strong>đề tài xuyên suốt khoá bạn đã đăng ký ở <a href="/courses/system-design/learn?lessonSlug=sysd-0-8-bat-dau-tai-day">Bài 0.8</a></strong>:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · docs/10-search-recommendations-and-leaderboards.md</span><span class="lz-v">Tài liệu thiết kế (design doc) hoàn chỉnh Chương 10 cho đề tài của bạn: bảng ước lượng gõ phím/vector/bộ đếm có giả định rõ, ngưỡng chọn PostgreSQL vs Search Engine riêng, kế hoạch Outbox/CDC + Alias Swap, kiến trúc gợi ý 3 tầng &amp; vector cách ly đa trường (B-tree Pre-Filter / partial HNSW / partition), và đặc tả BXH 53-bit + HLL + bộ đệm Double-Buffer chia shard.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · prototypes/10-chapter10-search-rec-lb.mjs</span><span class="lz-v">Chương trình dựng thử chạy được bằng Node.js (<code>node:sqlite</code> + <code>node:crypto</code> + <code>redis-server</code> / <code>ioredis</code>) kiểm chứng đủ 3 cửa Chương 10 trên đúng thực thể, tenant và bộ đếm của đề tài bạn.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · prototypes/10-chapter10-search-rec-lb.txt</span><span class="lz-v">Output terminal chép nguyên văn từ cả lần chạy mặc định lẫn lần chạy stress 2× cho thấy <code>Search-Drift=0</code>, <code>Tenant-Leak=0</code>, <code>Shilling-Rank=0</code>, cùng kiểm chứng xả lô UUID + <code>SCAN</code> chịu sập và dựng lại sau <code>FLUSHALL</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · docs/12-adrs/011-search-sync-vector-rec-and-counters.md</span><span class="lz-v">Bản ghi quyết định kiến trúc (ADR) dài 1 trang nêu rõ mọi đường tắt bạn đã chủ động từ chối (Dual-Write ở tầng app, Trie đầu chuỗi cho tiếng Việt có từ ở giữa, tính tương tự brute-force online, Post-Filter trên tenant nhỏ, <code>UPDATE</code> trực tiếp mỗi lượt xem, <code>batchId</code> tuần tự, gom tất cả vào 1 hot shard <code>{buf}</code>, dùng Exact SET cho &gt;10k bộ đếm) kèm ngưỡng con số cụ thể để xem xét lại.</span></div>
</div>

<p><strong>Mốc dự án 10 nghĩa là gì với từng đề tài bạn đã đăng ký:</strong></p>
<table>
  <thead>
    <tr><th>Đề tài đăng ký (từ Bài 0.8)</th><th>Tìm kiếm &amp; Typeahead (10.1)</th><th>Gợi ý &amp; Vector Search (10.2)</th><th>Bảng xếp hạng &amp; Bộ đếm (10.3)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. LabFlow AI ở quy mô lớn (Mặc định)</strong></td><td>Yêu cầu: sinh viên, giảng viên của 50 trường tìm được tài liệu và thiết bị, có dấu hay không dấu, và không bao giờ thấy đồ nội bộ của trường khác. Bạn quyết: dùng công cụ nào, đồng bộ chỉ mục ra sao, kiểm trường ở đâu.</td><td>Yêu cầu: khung "tài liệu tương tự" chạy được cả với tài liệu vừa đăng hôm nay. Bạn quyết: việc gì chạy đêm, việc gì chạy ngay sau khi đăng, chặn chi phí thế nào.</td><td>Yêu cầu: người đóng góp theo tuần của từng trường và toàn hệ thống, số người đọc duy nhất, tổng lượt xem. Bạn quyết: số nào phải chính xác, dựng lại bản sao nhanh bằng cách nào.</td></tr>
    <tr><td><strong>2. Nền tảng học online &amp; cộng đồng sinh viên</strong></td><td>Tìm khoá học, bài giảng &amp; hỏi đáp bằng Outbox + Alias Swap bỏ dấu tiếng Việt, kèm debounce + cache tiền tố trên thanh tìm kiếm</td><td>"Bài học tiếp theo &amp; khoá tương tự" bằng đồng xuất hiện offline + vector, có Quality Gate, Over-fetch loại bài đã học và lọc dwell chống shilling</td><td>BXH chuỗi ngày học / điểm XP 53-bit kèm Around-Me, HLL đếm người học duy nhất gộp 7 ngày, xả lô lượt xem Double-Buffer</td></tr>
    <tr><td><strong>3. Đặt vé sự kiện &amp; đặt lịch phòng khám</strong></td><td>Typeahead tức thì tên địa điểm, nghệ sĩ, bác sĩ &amp; chuyên khoa (khớp từ giữa tên + sửa lỗi gõ 1 ký tự) đồng bộ từ CSDL đặt chỗ qua Outbox</td><td>"Sự kiện tương tự / bác sĩ chuyên khoa gần bạn" tính trước offline + vector ngữ nghĩa có lọc trước theo thành phố/chuyên khoa</td><td>BXH "Sự kiện hot tuần này" bằng ZSET 53-bit + HLL đếm khách xem trang sự kiện duy nhất qua 3 ngày mở bán + bộ đếm Double-Buffer</td></tr>
    <tr><td><strong>4. Giao đồ ăn nhiều quán &amp; đặt bàn</strong></td><td>Typeahead món ăn &amp; quán Việt-Anh bằng Edge N-gram (<code>"bun bo"</code>, <code>"com tam"</code>) đồng bộ Outbox để quán đóng cửa/hết món biến mất sạch</td><td>"Hay đặt kèm nhau" bằng đồng xuất hiện co cụm + vector món ăn có lọc trước theo khu vực giao hàng và Quality Gate</td><td>BXH quán nổi bật theo quận / người đánh giá tích cực tuần + HLL đếm khách xem thực đơn duy nhất + bộ đếm bấm ưu đãi Double-Buffer</td></tr>
    <tr><td><strong>5. Rút gọn link &amp; chia sẻ tệp đa người dùng</strong></td><td>Tìm kiếm link, thẻ tag &amp; tệp chia sẻ theo không gian làm việc (<code>workspace_id</code>) đồng bộ Outbox kèm chặn wildcard</td><td>"Tài liệu &amp; link liên quan trong workspace" bằng vector ngữ nghĩa có Content-Hash Gate và Pre-Filter cứng theo workspace (<code>0</code> rò rỉ)</td><td>Top link được bấm nhiều nhất theo workspace (ZSET 53-bit) + HLL <code>PFMERGE</code> khách bấm duy nhất 30 ngày + xả lô lượt click Double-Buffer</td></tr>
    <tr><td><strong>6. Đề tài tự chọn (vd đồ án nhóm của bạn)</strong></td><td>Outbox + Alias Swap + Typeahead Việt-Anh trên danh mục chính của hệ thống kèm chốt chặn input</td><td>Pipeline gợi ý 3 tầng có Content-Hash Gate, Quality Gate, chống shilling và vector search cách ly đa trường</td><td>BXH phá hoà 53-bit + HLL gộp nhiều ngày + bộ đếm gom lô Double-Buffer chịu sập + <code>ADR-011</code></td></tr>
  </tbody>
</table>

<p>Cây thư mục kho dự án của bạn sau Mốc 10 (cấu trúc minh hoạ — không chạy bằng Node):</p>
<pre><code class="language-text">my-system-design-portfolio/
  README.md                                                         # Cập nhật tóm tắt Mốc 10 + link tới ADR-011
  docs/
    00-requirements-and-slos.md                                     # Từ Mốc 0
    ...
    09-ticket-booking-and-sagas.md                                  # Từ Mốc 9
    10-search-recommendations-and-leaderboards.md                   # MỚI: Đồng bộ tìm kiếm, Gợi ý 3 tầng/Vector &amp; BXH/HLL/Bộ đếm
    12-adrs/
      001-stage1-single-vps-r2.md                                   # Từ Mốc 0
      ...
      010-booking-locks-waiting-room-and-sagas.md                   # Từ Mốc 9
      011-search-sync-vector-rec-and-counters.md                    # MỚI: Đường tắt đã loại + ngưỡng số xem xét lại
  prototypes/
    00-chapter0-audit.mjs                                           # Từ Mốc 0
    ...
    09-chapter9-booking-saga.mjs                                    # Từ Mốc 9
    10-chapter10-search-rec-lb.mjs                                  # MỚI: Kiểm toán 3 cửa Chương 10 chạy thật cho đề tài bạn
    10-chapter10-search-rec-lb.txt                                  # MỚI: Output chạy thật (mặc định + stress 2x)</code></pre>

<div class="callout ok"><p><strong>🎯 Đạt khi (Mốc dự án 10):</strong></p>
<ul>
  <li>Kho của bạn có đủ <code>docs/10-search-recommendations-and-leaderboards.md</code>, <code>docs/12-adrs/011-search-sync-vector-rec-and-counters.md</code> và <code>prototypes/10-chapter10-search-rec-lb.mjs</code> + <code>.txt</code>.</li>
  <li>Chương trình dựng thử chạy xanh trên <code>node:sqlite</code> + <code>redis-server</code>/<code>ioredis</code>, qua trọn 3 cửa ở cả cấu hình mặc định lẫn stress 2× với <code>Search-Drift=0</code>, <code>Tenant-Leak=0</code>, <code>Shilling-Rank=0</code>, đồng thời kiểm chứng xả lô UUID + <code>SCAN</code> chịu sập và dựng lại sau <code>FLUSHALL</code>.</li>
  <li><code>ADR-011</code> liệt kê tường minh mọi đường tắt bị loại kèm ngưỡng số cụ thể để đổi ý về sau, và bạn đã gắn thẻ <code>git tag milestone-10</code>.</li>
</ul></div>

<h3>Ở công ty làm thế nào</h3>
<p>Các đội kỹ sư ngoài thực tế không bao giờ coi tìm kiếm, gợi ý và bảng xếp hạng là các mảnh ghép rời rạc — họ thiết kế cả ba thành <strong>các bản chiếu đọc bất đồng bộ có thể dựng lại bất cứ lúc nào (rebuildable read projections)</strong> treo sau một CSDL ACID gốc. Các cột mốc công nghiệp lớn đều đi theo đúng ranh giới này: bài báo Item-to-Item Collaborative Filtering của Amazon (2003) chuyển phần tính tương tự nặng sang offline để độ trễ lúc đọc luôn hằng số bất chấp kho hàng lớn tới đâu; kiến trúc cá nhân hoá 3 tầng của Netflix (2013) tách rõ Offline theo lô, Nearline theo sự kiện và Online độ trễ thấp; Redis đưa HyperLogLog vào bản 2.8.9 (2014, dựa trên công trình Flajolet 2007 và tối ưu thưa của Google 2013) để nén bài toán đếm hàng tỉ phần tử vào ~12 KB dữ liệu; và YouTube bỏ cơ chế đóng băng lượt xem "301+" (tháng 8/2015) bằng cách tách đường hiển thị nhanh khỏi bộ lọc chống bot liên tục. Trên một VPS gọn như <code>cuongthai.com</code> (6 GB RAM chạy Next.js, Express/TypeScript, PostgreSQL/Prisma, Redis và R2), các sự cố vận hành thật đã cho thấy biên độ RAM và đĩa chật hẹp đến mức nào: build Docker song song ngay trên VPS và hai quy trình deploy đua nhau (06/07/2026) từng khiến container chết OOM <code>Exited (137)</code>, còn một lần build Next.js ngày 18/08/2026 làm đĩa VPS tụt còn <code>1,8 GB</code> (<code>no space left on device</code>). Dù các sự cố quá khứ đó xuất phát từ build/deploy — KHÔNG phải do cụm Elasticsearch hay WAL lượt xem — chúng cho thấy nếu giả định nhồi thêm một cụm tìm kiếm JVM nặng hay để WAL/dead-tuple lượt xem phình không kiểm soát trên cùng máy 6 GB thì nguy cơ OOM và đầy đĩa lặp lại là rất rõ ràng. Tương tự, Cloudflare cắt request đồng bộ quá <code>~100–125 giây</code> (HTTP 524) nên việc reindex/nhúng bắt buộc chạy nền; <code>cuongthai.com</code> đặt việc AI chạy nền mặc định TẮT kèm trần tiền theo ngày, trùng khớp với kỷ luật Content-Hash Gating; còn một lỗi rất hay gặp (chạy dev/test ở máy cá nhân với khoá lưu trữ thật, làm tệp rác lọt lên bucket production và gửi email thật ra ngoài) nhắc rằng mọi job thử nghiệm tìm kiếm/embedding phải luôn nằm trong hộp cát tách khỏi khoá production. Về sau, bạn sẽ học kỹ hơn ở các khoá <a href="/courses/search-elasticsearch">Search: Elasticsearch &amp; OpenSearch</a>, <a href="/courses/rag-vector-search">RAG, Embeddings &amp; Vector Search</a>, <a href="/courses/data-engineering">Data Engineering</a> và <a href="/courses/performance-load-testing">Performance &amp; Load Testing</a>.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] "Tại sao trong route Express mình không cập nhật PostgreSQL xong rồi gọi luôn Elasticsearch ngay trong cùng một request HTTP cho gọn?"</strong><br>
  <em>Trả lời mẫu:</em> Đó là lỗi Ghi kép (Dual-Write): nếu PostgreSQL commit xong mà rớt mạng (hoặc container khởi động lại) trước khi Elasticsearch nhận được, chỉ mục sẽ lệch vĩnh viễn — sinh ra bài thiếu, thông tin cũ hoặc "xác sống" (11 bản ghi lệch trong kịch bản khởi đầu). Cách đúng là ghi bản ghi nghiệp vụ và dòng <code>search_outbox</code> trong CÙNG 1 giao dịch CSDL, rồi để Bulk Relay bất đồng bộ đẩy theo lô kèm chốt <code>version</code> tăng đơn điệu.<br>
  <em>Câu hỏi đào sâu "vì sao":</em> "Đã có bảng Outbox rồi sao còn cần chốt <code>version</code> tăng đơn điệu?" — Vì khi retry hoặc chạy nhiều worker song song, gói <code>version=1</code> có thể đến sau <code>version=2</code>; thiếu chốt <code>external_gte</code> thì gói cũ sẽ đè mất dữ liệu mới.<br>
  <em>Lỗi hay gặp:</em> Trả lời "bọc try/catch rồi retry 3 lần ngay trong route Express" — vừa kéo dài request dễ dính Cloudflare 524, vừa vẫn lệch chỉ mục nếu tiến trình chết giữa chừng.</li>

  <li><strong>[1–2 năm] "Ô gợi ý gõ tiếng Việt của bên mình dùng Trie trên tiêu đề bài học, nhưng người dùng gõ <code>'quy hoach'</code> hay <code>'dijkstra'</code> đều ra 0 kết quả. Vì sao và sửa thế nào mà không tốn quá nhiều tài nguyên?"</strong><br>
  <em>Trả lời mẫu:</em> Trie tiêu đề chỉ lập chỉ mục tiền tố từ ký tự đầu tiên, nên mọi từ nằm giữa tiêu đề đều trả 0 kết quả. Hãy chuyển sang <strong>chỉ mục đảo Edge N-gram</strong> (chuẩn hoá NFC + bỏ dấu tiếng Việt cho từng từ), ghép với debounce phía trình duyệt (250–300 ms) và cache tiền tố (ước tính giảm 12,5×–24× QPS về gốc theo giả định phổ biến). Giữ nguyên danh sách posting đầy đủ cho từng gram tới SAU khi giao <code>AND</code> nhiều từ, kèm dự phòng sửa lỗi gõ 1 ký tự và chốt chặn wildcard/độ dài.<br>
  <em>Câu hỏi đào sâu "vì sao":</em> "Sao không dùng luôn PostgreSQL <code>ILIKE '%ab%'</code> với <code>pg_trgm</code>?" — Trigram cần ít nhất 3 ký tự; chuỗi 2 ký tự như <code>'%k6%'</code> trích được 0 trigram nên chỉ mục GIN không cứu được mà phải phối hợp khớp đầu chuỗi hoặc cache.<br>
  <em>Lỗi hay gặp:</em> Cắt danh sách posting mỗi gram xuống còn Top-5 ngay lúc lập chỉ mục, khiến các truy vấn nhiều từ giao <code>AND</code> bị rỗng âm thầm.</li>

  <li><strong>[2–3 năm] "Hệ SaaS nhiều trường dùng <code>pgvector</code> HNSW: trường lớn nhận đủ 5 bài gợi ý rất chuẩn, còn trường nhỏ chiếm 1,8% dữ liệu lại hay bị trả 0 hoặc 1 bài. Chuyện gì xảy ra?"</strong><br>
  <em>Trả lời mẫu:</em> Hệ đang dính <strong>đói kết quả do Lọc sau (Post-Filter starvation)</strong>: với cấu hình mặc định (<code>hnsw.iterative_scan = off</code>), chỉ mục HNSW của pgvector chỉ rút tối đa <code>hnsw.ef_search</code> ứng viên (mặc định <strong>40</strong>) trên toàn kho TRƯỚC khi PostgreSQL áp điều kiện <code>WHERE tenant_id = 'uni_demo_1'</code>, nên trường chiếm 1,8% trung bình chỉ còn dưới 1 dòng sống sót (tương tự phép mô phỏng Post-Filter <code>ef=40</code> ở Cửa 2C chỉ còn TB <code>0,70/5</code>, bị đói <code>50/50</code> truy vấn). Cách sửa là thêm chỉ mục B-tree trên <code>tenant_id</code> để trường nhỏ chạy <strong>Lọc trước + quét cosine chính xác</strong> (nhanh, 100% recall), dùng <strong>partial HNSW</strong> hoặc <strong><code>PARTITION BY LIST (tenant_id)</code></strong> cho trường lớn, hoặc bật <code>SET LOCAL hnsw.iterative_scan = strict_order</code> trên <code>pgvector</code> 0.8+ (nhưng cần nhớ nó vẫn bị chặn bởi trần <code>hnsw.max_scan_tuples</code> mặc định <code>20.000</code>, nên trường cực nhỏ trong bảng triệu dòng vẫn có thể đói!).<br>
  <em>Câu hỏi đào sâu "vì sao":</em> "Sao không bỏ qua bước Quality Gate khi đổi bảng gợi ý mới?" — Chỉ một lỗi ngưỡng lọc hoặc ETL hỏng có thể làm tụt độ phủ đồng xuất hiện hay lọt bài đã xoá; kiểm độ phủ, 0 bài archived và độ phân tách điểm trước khi lật <code>serving_pointers</code> sẽ giữ nguyên bản <code>v1</code> an toàn.<br>
  <em>Lỗi hay gặp:</em> Nói "chỉ cần tăng <code>LIMIT</code> từ 5 lên 50" — tăng <code>LIMIT</code> KHÔNG hề mở rộng tập ứng viên HNSW vì số ứng viên do <code>hnsw.ef_search</code> (mặc định 40) quyết định, nên trường nhỏ vẫn đói y nguyên!</li>

  <li><strong>[Senior / Staff] "Hãy thiết kế bảng xếp hạng theo tuần và bộ đếm người xem duy nhất 3 ngày cho hàng triệu người dùng, chịu được Redis mất RAM, worker xả bộ đếm sập và tránh hot shard trên Redis Cluster."</strong><br>
  <em>Trả lời mẫu:</em> Thứ nhất, ghi mọi sự kiện nhận XP vào sổ cái PostgreSQL <code>score_events</code> có <code>UNIQUE (season_key, user_id, problem_id, reason)</code> làm nguồn sự thật gốc. Chiếu sang Redis bằng 1 script Lua (1 RTT) mã hoá <code>points × TIME_SCALE + clamp(seasonEnd - nowSec)</code> gọn trong số nguyên 53-bit IEEE-754 (phá hoà theo người đạt sớm hơn) kèm Hash <code>:pts</code> dùng chung hash tag Cluster (hoặc giải mã <code>floor(ZSCORE / TIME_SCALE)</code> tiết kiệm ~42% RAM); khi <code>FLUSHALL</code>/OOM, dựng lại ĐỦ cả ZSET lẫn <code>:pts</code> với <code>WHERE season_key = $1</code>. Ở quy mô hàng triệu người dùng, dồn tất cả vào 1 khoá ZSET sẽ tạo <strong>hot shard</strong> trên Redis Cluster: cần chia BXH theo phạm vi/nhóm (theo trường, khu vực, hoặc chia bảng đấu 50–100 người như Duolingo) hay cắt trần ZSET toàn cục ở Top-K và dùng biểu đồ phân vị cho phần đuôi. Thứ hai, đếm người xem duy nhất đa ngày bằng HyperLogLog (<code>PFADD</code> + <code>PFMERGE</code>, ~14 KB/khoá, sai số chuẩn ~0,81%). Thứ ba, rải bộ đếm lượt xem sang <strong>nhiều bộ đệm chia shard</strong> <code>views:{buf:0..N-1}:active</code> (tránh dồn mọi ghi vào một tag <code>{buf}</code>!), xả từng shard bằng <code>RENAME</code> sang <code>views:{buf:k}:flushing:&lt;uuid&gt;</code> (bắt <code>ERR no such key</code> lúc rảnh) vào 1 giao dịch DB có <code>flush_batches(batch_id PRIMARY KEY)</code> (hệ số gom <code>≈ lượt ghi/giây × chu kỳ xả</code>), và lúc worker khởi động lại chạy <code>SCAN</code> không chặn để phát lại luỹ đẳng mọi khoá <code>flushing:*</code> mồ côi.<br>
  <em>Câu hỏi đào sâu "vì sao":</em> "Có dùng HyperLogLog đếm hạn mức API tính tiền hay điểm ví được không?" — Tuyệt đối không: HLL có sai số chuẩn 0,81% (~95% nằm trong ±1,62%) và không trả lời được một phần tử cụ thể có trong tập hay chưa; chỉ dùng cho phân tích gần đúng như lượt xem.<br>
  <em>Lỗi hay gặp:</em> Dùng <code>HGETALL</code> + <code>DEL</code> (làm rơi lượt xem), dồn hàng triệu lượt ghi vào một tag <code>{buf}</code> hay một khoá ZSET (quá tải 1 shard Redis), dùng <code>batch-001</code> đếm lại từ đầu sau restart (mất dữ liệu vì bị <code>duplicate_skipped</code> rồi <code>DEL</code>), hoặc quên khôi phục Hash <code>:pts</code> lúc rebuild.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
  <li>Lưu và chạy kịch bản khởi đầu <code>node 01-khung-bat-dau.mjs</code> (không cần gói npm nào) và ghi lại trọn bộ 3 chỉ số <code>FAIL</code> gốc (<code>11</code> bản ghi tìm kiếm lệch, <code>0/5</code> mô phỏng Post-Filter trường nhỏ, phá hoà sai chữ cái &amp; áp lực WAL/dead-tuple <code>240 UPDATE/s</code> vào dòng nóng; bản gốc chưa sửa này dự kiến kết thúc với <code>0/3 CUA DAT | ALL_PASS=false</code>).</li>
  <li>Cài <code>ioredis</code> (<code>npm init -y &amp;&amp; npm i ioredis</code>), bảo đảm có <code>redis-server</code> trên PATH (hoặc tự bật Redis tạm mới tinh bằng <code>redis-server --port 18745 --save "" --appendonly no</code> / Docker kèm <code>REDIS_URL=redis://127.0.0.1:18745</code> — <strong>CẢNH BÁO: chỉ trỏ vào Redis dùng-một-lần, TUYỆT ĐỐI không dùng Redis dev/staging/production đang có dữ liệu</strong> vì Cửa 3 gọi <code>FLUSHALL</code>; script tự dừng nếu <code>DBSIZE &gt; 0</code> trừ khi đặt rõ <code>SA_ALLOW_FLUSHALL=1</code>), lưu và chạy <code>node 02-loi-giai-tham-khao.mjs</code> rồi đối chiếu mọi số đo Cửa 1–3 — gồm Tráo bí danh thật (<code>problems_v2</code>, <code>0</code> lệch cả <code>v1</code> &amp; <code>v2</code>), <code>MEMORY USAGE</code> thật, tỉ lệ nén RAM của <code>PFMERGE</code> (<code>101,7×</code>), hồi phục sập bằng UUID + <code>SCAN</code>, và kết quả dựng lại sau <code>FLUSHALL</code> (<code>875 XP</code>).</li>
  <li>Chạy bài tập siết cấu hình bằng biến môi trường:<br>
  <code>SA_DEBOUNCE_REQ=2.5 SA_PREFIX_CACHE_PCT=80 SA_MAX_PER_TRACK=1 SA_BOT_ACCOUNTS=150 SA_FLUSH_BATCHES=6 SA_BOT_F5_BURST=500 SA_REDIS_PORT=18747 node 02-loi-giai-tham-khao.mjs</code><br>
  Kiểm chứng QPS typeahead ước tính về gốc giảm hẳn <code>24,0×</code> (còn <code>13,9 req/s</code>), <code>150</code> bot đẩy bài rác lên <code>#2</code> khi chưa phòng thủ nhưng bị loại sạch (<code>300</code> sự kiện bị gạt), độ đa dạng trải đều 5 nhánh (<code>max 1/track</code>), <code>6</code> lô Double-Buffer gom <code>1.200</code> lượt demo giảm <code>200×</code> TX đồng thời bắt lỗi retry ngây thơ nhảy lên <code>1.400</code> (giữ đúng <code>1.200</code> qua <code>SCAN</code> + <code>flush_batches</code>), và <code>SET NX EX</code> chặn <code>499/500</code> cú F5.</li>
  <li>Tạo trọn bộ 4 tệp Mốc dự án 10 (<code>docs/10-search-recommendations-and-leaderboards.md</code>, <code>docs/12-adrs/011-search-sync-vector-rec-and-counters.md</code> và <code>prototypes/10-chapter10-search-rec-lb.mjs</code> + <code>.txt</code>) trong <code>my-system-design-portfolio/</code>, chạy đủ mặc định + stress 2× và gắn thẻ <code>milestone-10</code>.</li>
</ol><p><strong>Đạt khi:</strong> Bản bạn tự sửa, chương trình Mốc dự án 10 của bạn và mọi lần chạy bản lời giải tham khảo (mặc định, stress 2× và bài siết cấu hình — KHÔNG áp cho bản khởi đầu gốc chưa sửa) đều kết thúc với <code>ALL_PASS=true</code>, <code>Search-Drift=0</code>, <code>Tenant-Leak=0</code>, <code>Shilling-Rank=0</code>, <code>Post-Rebuild-XP=875</code> và kho Mốc dự án 10 có đủ 4 đầu ra kèm thẻ <code>milestone-10</code>. Bước tiếp theo: tự kiểm tra kiến thức Chương 10 qua <a href="/courses/system-design/learn?lessonSlug=sysd-10-5-quiz">Kiểm tra Chương 10 (Bài 10.5)</a>, rồi sang <a href="/courses/system-design/learn?lessonSlug=sysd-11-1-upload">Bài 11.1 — Tải lên nối tiếp được thẳng vào lưu trữ đối tượng</a>.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Transactional Outbox &amp; Alias Swap (Hộp thư đi ACID &amp; Tráo bí danh)</span><span class="v">Ghi sự kiện tìm kiếm trong cùng giao dịch CSDL với dữ liệu chính và lật con trỏ bí danh đọc thật (v1 → v2) sau khi backfill + đuổi đuôi hỗn hợp để không lệch chỉ mục và không gián đoạn.</span></div>
  <div class="kv"><span class="k">Edge N-gram Typeahead (Gợi ý gõ theo tiền tố từng từ)</span><span class="v">Chỉ mục đảo lưu các tiền tố của mọi từ đã bỏ dấu để tìm nhanh từ nằm giữa tiêu đề và truy vấn nhiều từ Việt-Anh.</span></div>
  <div class="kv"><span class="k">Content-Hash Gating (Cổng băm nội dung)</span><span class="v">So mã băm SHA-256 của văn bản trước khi gọi API embedding để bỏ qua bài không đổi và tránh tốn tiền lặp lại.</span></div>
  <div class="kv"><span class="k">Quality Gate &amp; Atomic Pointer Swap (Cổng kiểm định &amp; Tráo con trỏ nguyên tử)</span><span class="v">Kiểm độ phủ, 0 bài lưu trữ và độ phân tách điểm của bảng gợi ý offline trước khi lật 1 dòng serving_pointers sang bản mới.</span></div>
  <div class="kv"><span class="k">Vector Pre-Filter vs Post-Filter (Lọc trước vs Lọc sau khi tìm vector)</span><span class="v">Lọc theo tenant_id bằng B-tree/partition trước (hoặc lặp trong, tới trần max_scan_tuples) lúc tìm láng giềng gần nhất để trường nhỏ không bị đói kết quả hay rò rỉ dữ liệu.</span></div>
  <div class="kv"><span class="k">53-Bit Composite Tie-Break Score (Điểm ghép 53-bit phá hoà)</span><span class="v">Gói điểm số và mốc thời gian đảo ngược vào 1 số nguyên chính xác (&lt; 2^53) trong Redis ZSET để người đạt điểm sớm hơn xếp trên.</span></div>
  <div class="kv"><span class="k">HyperLogLog &amp; PFMERGE (Cấu trúc đếm gần đúng 12 KB &amp; Gộp tập)</span><span class="v">Cấu trúc xác suất (~12 KB dữ liệu, ~14 KB RAM Redis, sai số chuẩn 0,81%) gộp lượng người xem duy nhất nhiều ngày mà không lưu từng ID.</span></div>
  <div class="kv"><span class="k">Double-Buffer Atomic RENAME &amp; SCAN Recovery (Hoán đổi bộ đệm kép &amp; Hồi phục bằng SCAN)</span><span class="v">Đổi tên khoá bộ đệm sang flushing:&lt;uuid&gt; (bắt lỗi no-such-key), quét hồi phục bằng SCAN khi restart, xả kèm flush_batches(batch_id) và chia shard {buf:0..N} ở tải lớn.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Đồng bộ tìm kiếm bằng Ghi kép (Dual-Write) luôn lệch âm thầm khi mạng rớt: hãy ghép Transactional Outbox, Bulk retry, chốt <code>version</code> đơn điệu và Tráo bí danh thật (<code>problems_v1→problems_v2</code>) chịu được INSERT/UPDATE/DELETE giữa lúc backfill để hội tụ 0 lệch, cùng Edge N-gram không cắt trần sớm + debounce + cache tiền tố cho typeahead Việt-Anh.</li>
  <li>Không tính tương tự brute-force lúc người dùng chờ: chuyển sang pipeline gợi ý 3 tầng có Content-Hash Gating, lọc dwell chống shilling, Quality Gate, Over-fetch Top-15 và Lọc trước đa trường (B-tree trên <code>tenant_id</code> cho trường nhỏ, partial HNSW / partition cho trường lớn, hoặc <code>pgvector</code> <code>iterative_scan</code> trong trần <code>max_scan_tuples</code>).</li>
  <li>Bảng xếp hạng thời gian thực cần phá hoà 53-bit trong 1 script Lua gắn hash tag và dựa trên sổ cái ACID <code>score_events</code> để sau sự cố OOM/<code>FLUSHALL</code> dựng lại đủ CẢ ZSET lẫn Hash <code>:pts</code> theo đúng mùa; ở quy mô hàng triệu người dùng, chia theo nhóm/giải đấu hoặc giới hạn Top-K để tránh hot shard trên Redis Cluster.</li>
  <li>HyperLogLog <code>PFMERGE</code> tiết kiệm <code>100×–200×</code> RAM so với Exact SET khi gộp người xem duy nhất nhiều ngày (sai số chuẩn ~0,81%) — lý tưởng cho phân tích gần đúng, tuyệt đối cấm dùng cho tiền, XP hay hạn mức cứng.</li>
  <li>Bộ đếm lượt xem tần suất cao bảo vệ dòng nóng PostgreSQL (có trần <code>≈ 1 / thời gian giữ khoá</code> kèm áp lực WAL/dead-tuple) bằng Hoán đổi bộ đệm kép <code>RENAME</code> dùng UUID <code>batchId</code>, xử lý <code>no-such-key</code>, quét hồi phục bằng <code>SCAN</code> và <code>flush_batches</code> luỹ đẳng — hệ số gom TX thực tế <code>≈ lượt ghi/giây × chu kỳ xả</code> (và chia shard <code>{buf:0..N}</code> để tránh quá tải 1 node Redis).</li>
</ul>

<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức PostgreSQL</span><span class="lc-sub">Tài liệu chuẩn về giao dịch ACID, partial index, MVCC, tìm kiếm toàn văn và pg_trgm dùng xuyên suốt Cửa 1–3.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">🔴</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Redis</span><span class="lc-sub">Tra cứu Sorted Set, script Lua, hash tag Redis Cluster, SCAN, HyperLogLog (PFADD/PFMERGE) và RENAME nguyên tử chạy thật ở Cửa 3.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/explicit-locking.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL — Khoá tường minh &amp; Tranh chấp MVCC</span><span class="lc-sub">Giải thích cơ chế khoá dòng mức UPDATE (trần ≈ 1 / thời gian giữ khoá) và áp lực WAL/MVCC khi không gom lô bộ đếm.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google Site Reliability Engineering (SRE Book)</span><span class="lc-sub">Kinh nghiệm vận hành thực tế về suy giảm có chủ đích, ngân sách lỗi, hồi phục luỹ đẳng và bảo vệ hệ thống trước tải đột biến.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Tài liệu API chính thức Node.js</span><span class="lc-sub">Tài liệu cho các module chuẩn node:sqlite, node:crypto (randomUUID/SHA-256) và node:perf_hooks dùng trong toàn bộ kịch bản kiểm toán Lab 10.</span></span>
</a>
</div>
`,
    },
    {
      title: "10.5 — Chapter 10 quiz|||10.5 — Kiểm tra Chương 10",
      slug: "sysd-10-5-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống tổng hợp Chương 10 (Tìm kiếm, gợi ý và bảng xếp hạng): đồng bộ chỉ mục Outbox/CDC + Bulk API + Version Guard & Alias Swap không downtime, Typeahead tiếng Việt (debounce, cache tiền tố NFC, Trie Top-K vs Edge N-gram, bẫy pg_trgm & chốt chặn input), pipeline gợi ý 3 tầng (Precompute Top-30, Content-Hash, Quality Gate, Over-fetch Top-15 & Cold-Start), chống shilling & Vector Search đa trường (halfvec/HNSW, IVF nprobe, Post-Filter vs Pre-Filter), bảng xếp hạng Redis ZSET 53-bit qua Lua + Hash :pts & rebuild đúng mùa, HyperLogLog sparse-dense & PFMERGE đa ngày, bộ đếm gom lô Double-Buffer RENAME (UUID/SCAN) + flush_batches luỹ đẳng & chống bot F5, và quyết định kiến trúc/chi phí theo quy mô Chương 10.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 10 · Lesson 10.5 · Chapter 10 Quiz</span>
<h2>Verify your Chapter 10 instincts: search and typeahead, offline-to-online recommendations, vector search, and real-time leaderboards</h2>
<p class="lead">Eight production-scenario questions testing how you design the three read-heavy, compute-heavy pillars of Chapter 10 — zero-drift search indexing (Outbox/CDC, Bulk API partial failures, monotonic version guards, Alias Swap) and Vietnamese-English typeahead (debounce, NFC prefix cache, Edge N-gram vs Trie, input guards), three-tier recommendations (precomputed Top-30, Content-Hash Gating, Quality Gate, Over-fetch, anti-shilling, and multi-tenant <code>pgvector</code> <code>halfvec</code>/HNSW Pre-Filter), and real-time leaderboards plus counters (53-bit Lua composite scores, HyperLogLog <code>PFMERGE</code>, and idempotent Double-Buffer flushing). You have 12 minutes; choose by failure modes, trade-offs, and system invariants rather than memorizing numbers.</p>

<div class="callout ok"><p><strong>Target: at least 7/8.</strong> The questions follow the exact order of Chapter 10 (<a href="/courses/system-design/learn?lessonSlug=sysd-10-1-tim-kiem">10.1 Search &amp; Typeahead as a System</a> &rarr; <a href="/courses/system-design/learn?lessonSlug=sysd-10-2-goi-y">10.2 Recommendations: Offline Pipelines &amp; Online Serving</a> &rarr; <a href="/courses/system-design/learn?lessonSlug=sysd-10-3-bang-xep-hang">10.3 Real-Time Leaderboards &amp; Counters</a> &rarr; <a href="/courses/system-design/learn?lessonSlug=sysd-10-4-lab">10.4 Lab 10 &amp; Milestone 10</a>). Every explanation links back to the exact lesson to review before you move on to media uploads and adaptive video streaming in <a href="/courses/system-design/learn?lessonSlug=sysd-11-1-upload">Chapter 11</a>.</p></div>

<h3>Mental model: three read-heavy engines across Chapter 10 (10.1 &rarr; 10.3)</h3>
<p>Follow how Chapter 10 keeps p99 reads fast while moving heavy indexing, similarity math, and counter writes off the hot OLTP path:</p>
<pre><code class="language-text">[PostgreSQL OLTP: Source of Truth (catalog_items, interactions, score_events)]
      |
      +--&gt; (10.1 Search &amp; Typeahead: Read-heavy text + prefix queries &lt; 50 ms)
      |      DB + search_outbox (ACID / WAL CDC) -&gt; Bulk API (inspect items[] on HTTP 200)
      |      -&gt; Monotonic version (external_gte) + gc_deletes / soft-delete
      |      -&gt; Reindex v1 -&gt; v2 (dual-write/tail catch-up -&gt; atomic Alias Swap)
      |      -&gt; Typeahead: Debounce + AbortController + NFC Cache + Edge N-gram (full postings before AND)
      |
      +--&gt; (10.2 Recommendations &amp; Vector Search: Precompute heavy math off the hot path)
      |      Offline Batch: Content-Hash Gate -&gt; Embed changed docs -&gt; Co-occurrence (shrinkage + dwell&gt;=60s)
      |      -&gt; Quality Gate (coverage, archived=0, warm_co_cov, spread) -&gt; Atomic swap serving_pointer
      |      -&gt; Online O(1): Over-fetch Top-15 -&gt; real-time filter + MAX_PER_COURSE -&gt; 5/5 cards
      |      -&gt; Cold-Start / Multi-Tenant Vector: halfvec(1536) + HNSW (&lt;=&gt;) + tenant Pre-Filter (0 leaks)
      |
      +--&gt; (10.3 Leaderboards, Unique Views &amp; Batched Counters: In-memory speed + ACID durability)
             Leaderboard: 1-RTT Lua 53-bit composite score + Hash :pts ({cluster_tag}) + Around-Me
             -&gt; Rebuild BOTH ZSET &amp; :pts by WHERE season_key = $1 after Redis loss
             Unique Views: HyperLogLog (auto sparse -&gt; dense ~14 KB) + PFMERGE multi-day (0.81% std error)
             View Counters: SET NX EX (block F5 bots) -&gt; Double-Buffer RENAME (UUID + SCAN)
             -&gt; Bulk UPSERT + flush_batches(batch_id PK) in 1 ACID tx before DEL</code></pre>

<p><strong>Everyday analogy — a university knowledge hall with three specialized stations:</strong></p>
<ul>
  <li><strong>Station 1 · Card catalog &amp; instant desk lookup (<a href="/courses/system-design/learn?lessonSlug=sysd-10-1-tim-kiem">10.1 Search &amp; Typeahead</a>):</strong> Never search 100,000 books by walking every shelf during rush hour, and never update the card catalog casually by hand (Dual-Write drifts whenever a librarian gets interrupted). Instead, log every shelf change in one ledger slip (Outbox), file slips in neat batches checking every rejected card (Bulk API <code>items[]</code>), stamp sequence numbers so old slips never overwrite new ones (<code>external_gte</code>), build a new catalog cabinet beside the old one before swapping the sign (Alias Swap), and index mid-title keywords (Edge N-gram) instead of only the first letter of the cover (Trie).</li>
  <li><strong>Station 2 · Prep kitchen &amp; semantic map (<a href="/courses/system-design/learn?lessonSlug=sysd-10-2-goi-y">10.2 Recommendations &amp; Vector Search</a>):</strong> Just like a pho kitchen simmers broth overnight (Offline Batch) instead of boiling bones while a customer waits at the counter (Online Brute-Force), precompute Top-30 pairings overnight, taste-test the pot before serving (Quality Gate + Atomic Swap), scoop 15 candidates so 5 full bowls remain after removing dishes the guest already ate (Over-fetch), ignore prank orders placed in 4 seconds (anti-shilling <code>dwell &gt;= 60 s</code>), and filter by each university&apos;s dining room <em>before</em> picking the 5 closest dishes (Pre-Filter) so small campuses never get an empty plate.</li>
  <li><strong>Station 3 · Arena scoreboard, coin-flip counter &amp; twin donation boxes (<a href="/courses/system-design/learn?lessonSlug=sysd-10-3-bang-xep-hang">10.3 Leaderboards &amp; Counters</a>):</strong> Keep a live arena scoreboard sorted on the wall (Redis ZSET with 53-bit tie-break favoring whoever scored first) backed by the official match ledger (PostgreSQL <code>score_events</code> for full season rebuilds); estimate crowd size across 3 days with a tiny 14 KB statistical tally (HyperLogLog <code>PFMERGE</code>) while keeping exact receipts for ticket revenue; and count rapid applause by swapping twin collection boxes atomically (Double-Buffer <code>RENAME</code> with a unique UUID receipt in <code>flush_batches</code>) so no coin drops mid-count and no box gets tallied twice.</li>
</ul>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">10.1</span><div class="lz-nbody"><div class="lz-ntitle">Search &amp; Typeahead &rarr; Outbox/Bulk, Alias Swap &amp; Edge N-gram</div><div class="lz-nsub">Replace drifting Dual-Write with Transactional Outbox (or WAL CDC) + Bulk API checking <code>items[]</code> even on HTTP <code>200</code>, monotonic <code>version</code> (<code>external_gte</code>) + tuned <code>index.gc_deletes</code>/soft-delete, and atomic Alias Swap <code>v1 &rarr; v2</code> (bridging PostgreSQL <code>IDENTITY</code> commit gaps). For Typeahead, cut keystroke QPS with debounce + <code>AbortController</code> + NFC-accented prefix cache (preserving Two-Field Boost), and use Edge N-gram with full postings before <code>AND</code> so mid-string queries (<code>&quot;dht22&quot;</code>, <code>&quot;hien so&quot;</code>) succeed where a prefix Trie returns <code>0</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">10.2</span><div class="lz-nbody"><div class="lz-ntitle">Recommendations &amp; Vector Search &rarr; 3-Tier Pipeline, Anti-Shilling &amp; Pre-Filter</div><div class="lz-nsub">At 2M DAU / 1M items on the <strong>same 347.2 req/s origin rate</strong> (after 70% cache), online brute-force needs ~<code>1,066,667 MFLOP/s</code> (or <code>3,555,555.6 MFLOP/s</code> at the full <code>1,157.4 req/s</code> peak before cache) vs ~<code>10,417</code> filter ops/s with precomputed Top-30 (an order-of-magnitude contrast across different units: float ops vs scalar comparisons). Gate nightly builds with Content-Hash + Quality Gate + atomic <code>serving_pointer</code> swap, serve via Over-fetch Top-15 + 3-layer anti-shilling (<code>dwell &gt;= 60 s</code>, shrinkage, <code>MIN_SUPPORT</code>), and run <code>halfvec(1536)</code> + HNSW (<code>&lt;=&gt;</code>) with multi-tenant Pre-Filter so small tenants never starve.</div></div></div>
  <div class="lz-node"><span class="lz-badge">10.3</span><div class="lz-nbody"><div class="lz-ntitle">Leaderboards &amp; Counters &rarr; 53-Bit Lua ZSET, HLL PFMERGE &amp; Double-Buffer</div><div class="lz-nsub">Avoid reverse-alphabetical ties and <code>ZINCRBY</code> stale-bonus corruption using a 1-RTT Lua 53-bit composite score (<code>points * TIME_SCALE + clamp(seasonEnd - nowSec, 0, TIME_SCALE - 1)</code>, choosing <code>TIME_SCALE</code> larger than season length in seconds) + Hash <code>:pts</code> under one Cluster hash tag, and rebuild <em>both</em> ZSET and <code>:pts</code> filtered by <code>WHERE season_key = $1</code> after Redis loss. Use HyperLogLog (<code>~14 KB</code> dense, <code>0.81%</code> standard error) + <code>PFMERGE</code> for multi-day analytics only, and batch hot view counts via <code>SET NX EX</code> + atomic Double-Buffer <code>RENAME</code> (<code>UUID</code> + <code>SCAN</code>) + <code>flush_batches(batch_id PK)</code> inside the same ACID transaction.</div></div></div>
</div>

<h3>How companies do it &amp; real-world connection (<code>cuongthai.com</code> / LabFlow / SkillArena)</h3>
<div class="note-ct">
  <p><strong>Real 6 GB VPS lessons from <code>cuongthai.com</code> (Cloudflare &rarr; nginx &rarr; Docker Compose):</strong> Real operational lessons shape Chapter 10 choices without mixing real incidents with hypothetical risks: (1) <strong>OOM during parallel VPS builds:</strong> building Docker images directly on the 6 GB VPS triggered OS OOM kills (<code>exit 137</code>), and the build cache bloated to <code>7.6 GB</code> on the same disk hosting PostgreSQL — the real fix is <strong>building images on a separate build machine</strong>, pushing to a registry, and having the VPS only pull images and swap containers; (2) <strong>06/07/2026 competing deploy race (separate from build OOM):</strong> two deploy-on-push workflows raced while recreating the backend container, leaving an <code>Exited (137)</code> container and orphan containers — the real fix was <strong>removing deploy-on-push</strong> and deploying only through <strong>one script with a fixed sequence</strong>; (3) Cloudflare cutting requests past <code>~100–125 s</code> with HTTP <code>524</code> means full reindex, backfill, and embedding batches must run asynchronously in background workers (<strong>10.1 / 10.2</strong>); (4) keeping background AI jobs <strong>OFF by default</strong> with daily soft/hard spend caps (real <code>cuongthai.com</code> safeguard) pairs directly with Content-Hash Gating so embedding bills never run away silently (<strong>10.2</strong>); and (5) a common mistake (dev/test hitting production storage and sending real emails) reinforces strict dev/prod isolation — echoed in Lab 10&apos;s <code>assertDisposableRedis</code> guard blocking unguarded <code>FLUSHALL</code> on shared Redis. Separately, on <strong>18/08/2026</strong>, a deploy failed mid-way with <code>no space left on device</code> (VPS disk had <code>1.8 GB</code> left during a Next.js build); the safeguard against a full disk is a weekly disk-cleanup job. Together, those real hardware limits (6 GB RAM and a disk shared with PostgreSQL) explain why stuffing a JVM Search node or high-rate view <code>UPDATE</code>s onto the same 6 GB VPS would be a heavy hypothetical risk, so starting lean (PG FTS + <code>pg_trgm</code>, nightly precompute + <code>halfvec</code>, Redis ZSET/HLL/Double-Buffer) is the disciplined call.</p>
  <p><strong>LabFlow &amp; SkillArena context:</strong> When you design <strong>LabFlow</strong> (your own capstone, assuming 50 universities) and work through <a href="/courses/system-design/learn?lessonSlug=sysd-10-4-lab">Lab 10</a>&apos;s simulated <strong>SkillArena</strong> project (<code>ADR-011</code>, <code>milestone-10</code>), you model all three engines with multi-tenant Pre-Filter — where <code>Drift = 0</code> and <code>0</code> cross-tenant leaks are demo audit results from the lab, not live production metrics.</p>
  <p><strong>Industry milestones:</strong> The <strong>&quot;Meow&quot; bot campaign (July 2020)</strong> wiped over 4,000 publicly exposed Elasticsearch (port 9200) and MongoDB databases in a week; <strong>Amazon Item-to-Item CF (2003)</strong> and <strong>Netflix&apos;s 3-tier Offline/Nearline/Online architecture (2013)</strong> established precomputed serving; <strong>HyperLogLog</strong> evolved from Flajolet et al. (2007) &rarr; Google&apos;s sparse optimization (2013) &rarr; Redis 2.8.9 (April 2014); and <strong>YouTube retired its &quot;301+&quot; view-count freeze (05/08/2015)</strong> in favor of real-time view validation.</p>
</div>

<h3>Self-check before you start</h3>
<ul>
  <li><strong>10.1 Zero-Drift Indexing &amp; Alias Swap:</strong> I can explain why Dual-Write drifts (missing docs, stale overwrites, deleted zombies), inspect Bulk API <code>items[]</code> even on HTTP <code>200</code> (<code>429/503</code> retry, <code>409</code> done, <code>400</code> DLQ), guard writes with monotonic <code>version</code> (<code>external_gte</code>) plus <code>index.gc_deletes</code>/soft-delete, and execute zero-downtime Alias Swap <code>v1 &rarr; v2</code> while handling PostgreSQL <code>IDENTITY</code> commit gaps and keeping <code>v1+v2</code> dual-write through the rollback window (<a href="/courses/system-design/learn?lessonSlug=sysd-10-1-tim-kiem">Lesson 10.1</a>).</li>
  <li><strong>10.1 Typeahead, Vietnamese Normalization &amp; Security:</strong> I can cut raw keystroke QPS with debounce + <code>AbortController</code> + NFC-lowercase prefix cache (preserving accents for Two-Field Boost), choose Edge N-gram (full posting lists before <code>AND</code>) over a prefix Trie for mid-string tokens (<code>&quot;hien so&quot;</code>, <code>&quot;dht22&quot;</code>), avoid the two <code>pg_trgm</code> traps (2-char <code>%ab%</code> extracts 0 trigrams; <code>unaccent()</code> is <code>STABLE</code>, not <code>IMMUTABLE</code>), and enforce input guards + server-side tenant ACL + private port 9200 (<a href="/courses/system-design/learn?lessonSlug=sysd-10-1-tim-kiem">Lesson 10.1</a>).</li>
  <li><strong>10.2 Three-Tier Recommendations &amp; Anti-Shilling:</strong> I can prove why online brute-force similarity fails at scale, cut embedding costs with Content-Hash Gating, block broken nightly builds via a Quality Gate (<code>coverage</code>, <code>archived=0</code>, <code>warm_co_cov</code>, <code>spread</code>) before atomic <code>serving_pointer</code> swap, fix Top-5 depletion via Over-fetch Top-15 + <code>MAX_PER_COURSE</code>, serve Item Cold-Start via nearline embedding, and stop shilling bots via server-tracked <code>dwell &gt;= 60 s</code> + shrinkage <code>pw/(pw+5)</code> + <code>MIN_SUPPORT</code> (<a href="/courses/system-design/learn?lessonSlug=sysd-10-2-goi-y">Lesson 10.2</a>).</li>
  <li><strong>10.2 Vector Search, <code>halfvec</code> &amp; Multi-Tenant Pre-Filter:</strong> I can size <code>float32</code> vs <code>halfvec(1536)</code> + HNSW RAM, match <code>halfvec_cosine_ops</code> with <code>&lt;=&gt;</code> (avoiding silent Seq Scan on <code>&lt;-&gt;</code>), tune ANN speed vs Recall@10 (<code>nprobe</code> / <code>hnsw.ef_search</code>), and eliminate multi-tenant Post-Filter starvation via Pre-Filter (<code>tenant_id</code> index for small tenants, partial HNSW / <code>PARTITION BY LIST</code> for large tenants, or explicit <code>hnsw.iterative_scan</code> within <code>max_scan_tuples</code>) (<a href="/courses/system-design/learn?lessonSlug=sysd-10-2-goi-y">Lesson 10.2</a>).</li>
  <li><strong>10.3 Real-Time Leaderboards &amp; Season Rebuilds:</strong> I can build a 1-RTT Lua 53-bit composite score with properly sized <code>TIME_SCALE</code> and <code>[0, TIME_SCALE-1]</code> clamping + Hash <code>:pts</code> under one Redis Cluster hash tag (avoiding <code>ZINCRBY</code> stale bonuses and <code>CROSSSLOT</code>), serve Around-Me with <code>HMGET</code> profile hydration, and rebuild <em>both</em> ZSET and <code>:pts</code> filtered by <code>WHERE season_key = $1</code> from <code>score_events</code> (<a href="/courses/system-design/learn?lessonSlug=sysd-10-3-bang-xep-hang">Lesson 10.3</a>).</li>
  <li><strong>10.3 HyperLogLog &amp; Idempotent Batched Counters:</strong> I can explain HLL sparse &rarr; dense sizing (~12 KB payload / ~14 KB <code>MEMORY USAGE</code>), merge multi-day unique counts via <code>PFMERGE</code> while treating <code>0.81%</code> as standard error (never for billing/quotas/membership), replace <code>HGETALL + DEL</code> with atomic Double-Buffer <code>RENAME</code> (<code>randomUUID()</code>, <code>ERR no such key</code>, <code>SCAN</code> orphan recovery) + <code>flush_batches(batch_id PK)</code> inside the same ACID tx, and block F5 bot bursts with <code>SET NX EX</code> (<a href="/courses/system-design/learn?lessonSlug=sysd-10-3-bang-xep-hang">Lesson 10.3</a>).</li>
</ul>

<h3>Quick jargon decoder (1-line refreshers)</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">CDC (Change Data Capture · <a href="/courses/system-design/learn?lessonSlug=sysd-10-1-tim-kiem">10.1</a>)</span><span class="v">Reads committed inserts, updates, and deletes straight from PostgreSQL&apos;s WAL log to sync Search without app-level Dual-Write.</span></div>
  <div class="kv"><span class="k">DLQ (Dead-Letter Queue · <a href="/courses/system-design/learn?lessonSlug=sysd-10-1-tim-kiem">10.1</a>)</span><span class="v">Side queue that isolates permanently failing items (such as HTTP <code>400</code> mapping errors in Bulk <code>items[]</code>) so they never stall retries.</span></div>
  <div class="kv"><span class="k">Two-Field Boost (<a href="/courses/system-design/learn?lessonSlug=sysd-10-1-tim-kiem">10.1</a>)</span><span class="v">Indexes both exact-accent and accent-stripped text fields so typing exact Vietnamese accents ranks higher; requires keeping NFC accents in cache keys.</span></div>
  <div class="kv"><span class="k">Edge N-gram vs Trie &amp; Alias Swap (<a href="/courses/system-design/learn?lessonSlug=sysd-10-1-tim-kiem">10.1</a>)</span><span class="v">Edge N-gram matches mid-string tokens (<code>&quot;dht22&quot;</code>) with full postings before <code>AND</code> where prefix Trie misses; Alias Swap flips <code>v1 &rarr; v2</code> atomically with 0 downtime.</span></div>
  <div class="kv"><span class="k">Shrinkage (<a href="/courses/system-design/learn?lessonSlug=sysd-10-2-goi-y">10.2</a>)</span><span class="v">Damps noisy low-count similarity scores toward zero using a factor like <code>pw / (pw + 5)</code> so a handful of bot or random clicks cannot dominate rankings.</span></div>
  <div class="kv"><span class="k">ANN (Approximate Nearest Neighbor · <a href="/courses/system-design/learn?lessonSlug=sysd-10-2-goi-y">10.2</a>)</span><span class="v">Index structures like HNSW or IVF that trade a tiny bit of exactness to find similar vectors orders of magnitude faster than scanning every row.</span></div>
  <div class="kv"><span class="k"><code>nprobe</code> (<a href="/courses/system-design/learn?lessonSlug=sysd-10-2-goi-y">10.2</a>)</span><span class="v">Number of nearest IVF clusters scanned per query — higher <code>nprobe</code> raises Recall@10 at the cost of extra latency (<code>nprobe=1</code> is fast but drops recall).</span></div>
  <div class="kv"><span class="k">Recall@10 (<a href="/courses/system-design/learn?lessonSlug=sysd-10-2-goi-y">10.2</a>)</span><span class="v">Fraction of the true brute-force Top-10 neighbors that an ANN search actually returns (e.g., <code>97.4%</code> means ~9.74 of the true 10 appear).</span></div>
  <div class="kv"><span class="k">Content-Hash, Quality Gate &amp; Pre-Filter (<a href="/courses/system-design/learn?lessonSlug=sysd-10-2-goi-y">10.2</a>)</span><span class="v">Skip re-embedding unchanged docs via SHA-256, require Quality Gate checks before flipping <code>serving_pointer</code>, and scope <code>halfvec</code>/HNSW (<code>&lt;=&gt;</code>) by <code>tenant_id</code> before ANN to avoid small-tenant starvation.</span></div>
  <div class="kv"><span class="k">53-Bit Composite Score (<a href="/courses/system-design/learn?lessonSlug=sysd-10-3-bang-xep-hang">10.3</a>)</span><span class="v"><code>points * TIME_SCALE + clamp(seasonEnd - nowSec, 0, TIME_SCALE - 1) &lt;= 2^53 - 1</code>. Clamping to <code>[0, TIME_SCALE - 1]</code> stops time from bleeding into points, and <code>TIME_SCALE</code> must exceed season duration in seconds (demo uses <code>1,000,000</code> &approx; 11.6 days: fits a 7-day weekly board, too short for a 30-day monthly board). Example at <code>1,500</code> XP: <code>sv_an</code> reaches it with <code>500,000 s</code> left &rarr; <code>1,500,500,000</code>; <code>sv_minh</code> reaches it 2 h later (<code>492,800 s</code> left) &rarr; <code>1,500,492,800</code>, so <code>sv_an</code> wins <code>#1</code>.</span></div>
  <div class="kv"><span class="k">HyperLogLog &amp; <code>PFMERGE</code> (<a href="/courses/system-design/learn?lessonSlug=sysd-10-3-bang-xep-hang">10.3</a>)</span><span class="v">Probabilistic unique-viewer counter (~12 KB payload / ~14 KB <code>MEMORY USAGE</code>, <code>0.81%</code> standard error) that unions multi-day counts cleanly, strictly for analytics — never for billing or membership.</span></div>
  <div class="kv"><span class="k">Double-Buffer <code>RENAME</code> &amp; <code>flush_batches</code> (<a href="/courses/system-design/learn?lessonSlug=sysd-10-3-bang-xep-hang">10.3</a>)</span><span class="v">Atomically rename <code>views:{buf}:active</code> to <code>flushing:&lt;uuid&gt;</code> (<code>randomUUID()</code> + <code>SCAN</code> orphan recovery) and insert <code>batch_id PK</code> inside the same ACID tx as the bulk UPSERT so retries never double-count.</span></div>
</div>

<div class="pitfall co-tieu-de">
  <p><strong>Trap — Five Chapter 10 reflexes that cost the most points:</strong></p>
  <ul>
    <li><strong>Search sync &amp; reindex (10.1):</strong> Trusting Bulk API HTTP <code>200</code> without checking <code>items[]</code>, forgetting default 60 s <code>index.gc_deletes</code> (resurrecting deleted zombies), pinning Alias Swap blindly to <code>MAX(event_id)</code> despite PostgreSQL <code>IDENTITY</code> commit gaps (or stopping <code>v1+v2</code> writes too early), or exposing port 9200 publicly.</li>
    <li><strong>Typeahead &amp; Vietnamese text (10.1):</strong> Stripping accents in Redis cache keys (breaking Two-Field Boost), capping Edge N-gram posting lists before multi-word <code>AND</code> intersection, assuming <code>pg_trgm</code> indexes 2-char <code>%ab%</code> or <code>unaccent()</code> is <code>IMMUTABLE</code>, or accepting raw <code>*wildcard*</code> queries.</li>
    <li><strong>Recommendations &amp; vector filters (10.2):</strong> Storing only Top-5 precomputed items (starving active users after exclusions), running <code>&lt;-&gt;</code> on a <code>halfvec_cosine_ops</code> HNSW index (silent Seq Scan), or assuming raising SQL <code>LIMIT</code> fixes Post-Filter starvation while <code>hnsw.ef_search = 40</code> and <code>hnsw.iterative_scan = off</code> stay untouched.</li>
    <li><strong>Leaderboards &amp; HyperLogLog (10.3):</strong> Using <code>ZINCRBY</code> on composite scores (stacking old time bonuses), reusing <code>TIME_SCALE = 1,000,000</code> for a 30-day board, rebuilding ZSET without Hash <code>:pts</code> or without <code>WHERE season_key = $1</code>, or treating HLL&apos;s <code>0.81%</code> standard error as a hard cap for billing/membership.</li>
    <li><strong>Batched counters &amp; Redis ops (10.3 / 10.4):</strong> Flushing with <code>HGETALL + DEL</code>, writing <code>flush_batches</code> outside the bulk UPSERT transaction, using restart-resetting <code>batch-001</code> IDs or blocking <code>KEYS *</code> instead of <code>randomUUID()</code> + <code>SCAN</code>, promising a 5 s loss cap with persistence off even if a worker hangs 10 min, or running unguarded <code>FLUSHALL</code> on shared Redis.</li>
  </ul>
</div>

<h3>Chapter 10 map at a glance</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">10.1 · Search</span><span class="lz-t">Outbox, Alias Swap &amp; Typeahead</span><span class="lz-d">Sync DB to Search via Outbox/CDC + Bulk <code>items[]</code> + <code>external_gte</code> + Alias Swap; keep Typeahead under 50 ms with debounce, NFC cache, Edge N-gram, and input/ACL guards.</span></div>
  <div class="lz-step"><span class="lz-k">10.2 · Recs &amp; Vector</span><span class="lz-t">3-Tier Pipeline &amp; Pre-Filter</span><span class="lz-d">Precompute Top-30 with Content-Hash + Quality Gate + atomic swap; serve via Over-fetch Top-15 + anti-shilling; run multi-tenant <code>halfvec</code>/HNSW with Pre-Filter for 0 leaks.</span></div>
  <div class="lz-step"><span class="lz-k">10.3 · Rank &amp; Count</span><span class="lz-t">53-Bit ZSET, HLL &amp; Double-Buffer</span><span class="lz-d">1-RTT Lua 53-bit leaderboard + full season rebuild; HyperLogLog <code>PFMERGE</code> for multi-day uniques; atomic Double-Buffer <code>RENAME</code> + <code>flush_batches</code> + <code>SET NX EX</code>.</span></div>
  <div class="lz-step"><span class="lz-k">10.4 &rarr; 11.1</span><span class="lz-t">Lab 10, Milestone 10 &amp; Ch. 11</span><span class="lz-d">Pass SkillArena&apos;s 3-gate lab audit and tag <code>milestone-10</code> (<code>ADR-011</code>), finish this 8-question quiz, then move to Chapter 11 for resumable media uploads and HLS/DASH streaming.</span></div>
</div>

<h3>What an interviewer will ask (Chapter 10 synthesis)</h3>
<div class="callout warn">
  <p>After the 8 multiple-choice questions, practice answering these three open-ended synthesis prompts out loud (3–5 minutes each) — interviewers test how cleanly you separate hot-path reads from heavy offline/asynchronous pipelines while protecting consistency and budget:</p>
  <ol>
    <li><strong>&quot;Design Vietnamese-English search and sub-50 ms typeahead for a multi-tenant learning platform growing from 25,000 docs (1 VPS) to 10,000,000 docs, with zero index drift and zero-downtime analyzer upgrades.&quot;</strong>
      <br><em>Strong structure:</em> (1) Start lean with PG FTS + <code>pg_trgm</code> (noting 2-char <code>%ab%</code> and non-<code>IMMUTABLE</code> <code>unaccent()</code> traps) at 25k docs before splitting out a dedicated Search Engine, and cut raw keystroke QPS via debounce + <code>AbortController</code> + NFC-lowercase prefix cache (preserving accents for Two-Field Boost); (2) eliminate Dual-Write drift with Transactional Outbox (or WAL CDC) + Bulk API checking <code>items[]</code> even on HTTP <code>200</code> (<code>429/503</code> retry, <code>409</code> done, <code>400</code> DLQ) + monotonic <code>version</code> (<code>external_gte</code>) + tuned <code>index.gc_deletes</code>/soft-delete; (3) upgrade analyzers via Alias Swap <code>v1 &rarr; v2</code> (rewinding watermark or dual-writing <code>v1+v2</code> across PostgreSQL <code>IDENTITY</code> commit gaps and the rollback window), use Edge N-gram with full postings before <code>AND</code> for mid-string tokens (<code>&quot;hien so&quot;</code>, <code>&quot;dht22&quot;</code>), and lock down port 9200 + input guards + server-side tenant ACL.</li>
    <li><strong>&quot;Design a &apos;Similar Lessons&apos; recommendation engine for 50 universities (EduHive) that handles newly published lessons, resists click-bot shilling, and never leaks or starves small universities.&quot;</strong>
      <br><em>Strong structure:</em> (1) Use the 3-tier Offline/Nearline/Online architecture: compute Top-30 offline with Content-Hash Gating (re-embedding only changed docs) and keep background AI jobs OFF by default with spend caps; (2) gate atomic <code>serving_pointer</code> swaps behind a Quality Gate (<code>coverage</code>, <code>archived=0</code>, <code>warm_co_cov</code>, <code>spread</code>), serve O(1) via Over-fetch Top-15 + real-time exclusions + <code>MAX_PER_COURSE</code> (fixing Top-5 depletion), and embed new items nearline for Item Cold-Start; (3) defeat shilling bots with server-tracked <code>dwell &gt;= 60 s</code> + rate/cluster anomaly checks + shrinkage <code>pw/(pw+5)</code> + <code>MIN_SUPPORT</code>; (4) store <code>pgvector</code> <code>halfvec(1536)</code> (50% less RAM than <code>float32</code>) with HNSW <code>halfvec_cosine_ops</code> matching <code>&lt;=&gt;</code>, and eliminate small-tenant Post-Filter starvation via Pre-Filter (<code>tenant_id</code> index for small tenants, partial HNSW / <code>PARTITION BY LIST</code> for large tenants, or explicit <code>hnsw.iterative_scan</code> within <code>max_scan_tuples</code>).</li>
    <li><strong>&quot;Design a real-time weekly leaderboard, 3-day unique viewer counter, and viral view-count pipeline that survives a Redis restart and a 200-req/s F5 bot without double-counting or corrupting XP.&quot;</strong>
      <br><em>Strong structure:</em> (1) Keep PostgreSQL <code>score_events</code> (with <code>season_key</code> and <code>UNIQUE (user_id, lesson_id, reason)</code>) as the ACID source of truth, and serve live rankings from Redis ZSET using a 1-RTT Lua 53-bit composite score <code>points * TIME_SCALE + clamp(seasonEnd - nowSec, 0, TIME_SCALE - 1) &lt;= 2^53 - 1</code> (choosing <code>TIME_SCALE</code> larger than the season length in seconds — e.g., <code>1,000,000</code> &approx; 11.6 days fits a 7-day weekly board so at 1,500 XP <code>sv_an</code> at <code>1,500,500,000</code> beats <code>sv_minh</code> 2 h later at <code>1,500,492,800</code>, while a 30-day board needs a larger scale) + Hash <code>:pts</code> under one Cluster hash tag, fetching profiles via <code>HMGET</code>; after Redis loss, rebuild <em>both</em> ZSET and <code>:pts</code> filtered by <code>WHERE season_key = $1</code>; (2) count multi-day unique viewers via HyperLogLog (<code>~14 KB</code> dense, <code>0.81%</code> standard error) + <code>PFMERGE</code>, keeping exact DB/SET records for billing/quotas; (3) gate F5 bots with <code>SET NX EX</code>, batch views via Double-Buffer atomic <code>RENAME</code> (<code>randomUUID()</code>, <code>ERR no such key</code>, <code>SCAN</code> orphan recovery, sharding <code>{buf:0..N}</code> if hot), and commit bulk UPSERT + <code>flush_batches(batch_id PK)</code> inside one ACID tx before <code>DEL</code>.</li>
  </ol>
</div>

<h3>Missed a question? Jump straight to the lesson</h3>
<table>
  <thead>
    <tr><th>Quiz questions</th><th>Topic tested</th><th>Review lesson</th></tr>
  </thead>
  <tbody>
    <tr><td>Q1 &amp; Q2</td><td>Dual-Write drift vs Transactional Outbox/CDC + Bulk API <code>items[]</code> + <code>external_gte</code> + <code>index.gc_deletes</code> + Alias Swap (<code>IDENTITY</code> gaps), keystroke QPS debounce + NFC prefix cache, Edge N-gram vs Trie, <code>pg_trgm</code> traps &amp; input/ACL guards</td><td><a href="/courses/system-design/learn?lessonSlug=sysd-10-1-tim-kiem">10.1 Search &amp; Typeahead as a System</a></td></tr>
    <tr><td>Q3 &amp; Q4</td><td>Offline/Nearline/Online 3-tier pipeline, Content-Hash Gating, Quality Gate + Atomic Swap, Over-fetch Top-15 + Item Cold-Start, 3-layer anti-shilling (<code>dwell &gt;= 60 s</code>, shrinkage), <code>halfvec</code> + HNSW <code>&lt;=&gt;</code>, IVF <code>nprobe</code> &amp; multi-tenant Pre-Filter</td><td><a href="/courses/system-design/learn?lessonSlug=sysd-10-2-goi-y">10.2 Recommendations: Offline Pipelines &amp; Online Serving</a></td></tr>
    <tr><td>Q5, Q6 &amp; Q7</td><td>53-bit Lua composite ZSET (<code>TIME_SCALE</code> + <code>clamp</code>) + Hash <code>:pts</code> + Cluster hash tag + full season rebuild after <code>FLUSHALL</code>, HyperLogLog sparse &rarr; dense + <code>PFMERGE</code> + <code>0.81%</code> standard error boundaries, Double-Buffer <code>RENAME</code> (<code>UUID</code>/<code>SCAN</code>) + <code>flush_batches</code> + <code>SET NX EX</code></td><td><a href="/courses/system-design/learn?lessonSlug=sysd-10-3-bang-xep-hang">10.3 Real-Time Leaderboards &amp; Counters</a></td></tr>
    <tr><td>Q8 &amp; All (stress)</td><td>Scale-appropriate architecture &amp; cost modeling (<code>cuongthai.com</code> 6 GB VPS &rarr; SkillArena lab), operational guardrails (port 9200, AI spend caps, Cloudflare 524, safe <code>FLUSHALL</code>) &amp; Milestone 10 (<code>ADR-011</code>)</td><td><a href="/courses/system-design/learn?lessonSlug=sysd-10-4-lab">10.4 Lab 10 &amp; Milestone 10</a></td></tr>
  </tbody>
</table>

<h3>Review references</h3>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Official Documentation</span><span class="lc-sub">Official reference for Full-Text Search, <code>pg_trgm</code>, transactions, <code>IDENTITY</code> columns, and <code>INSERT ... ON CONFLICT</code> across Chapter 10 (for the Transactional Outbox pattern itself, review Lesson 10.1 in the table above).</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation</span><span class="lc-sub">Official specification for Sorted Sets, Lua scripting, Cluster hash tags, HyperLogLog (<code>PFADD</code>/<code>PFCOUNT</code>/<code>PFMERGE</code>), <code>RENAME</code>, and <code>SCAN</code>.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/explicit-locking.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Official Documentation — Explicit Locking</span><span class="lc-sub">Reference explaining row-level <code>FOR NO KEY UPDATE</code> locks and why hot-row view updates benefit from Double-Buffer batching in Lesson 10.3.</span></span>
</a>
<a class="link-card" href="https://github.com/donnemartin/system-design-primer" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">The System Design Primer (GitHub)</span><span class="lc-sub">Structured system design reference covering typeahead, caching layers, asynchronous indexing, and read-heavy scaling trade-offs.</span></span>
</a>
<a class="link-card" href="/courses/postgresql/learn?lessonSlug=postgresql-13-3-full-text-search">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL 13.3 — Full-Text Search: tsvector, tsquery &amp; Ranking</span><span class="lc-sub">Review the PostgreSQL search foundation extended into Outbox sync, Alias Swap, and dedicated Search Engine sizing in Lesson 10.1.</span></span>
</a>
<a class="link-card" href="/courses/dsa-interview/learn?lessonSlug=dsa-5-5-trie">
  <span class="lc-ico">🌳</span>
  <span class="lc-body"><span class="lc-title">Coding Interview Prep 5.4 — Trie: Prefix Trees &amp; Search Autocomplete</span><span class="lc-sub">Review Trie internals contrasted against Top-K memory sizing and mid-string Edge N-gram matching in Lesson 10.1.</span></span>
</a>
<a class="link-card" href="/courses/redis/learn?lessonSlug=rd-4-4-zset-thuc-te">
  <span class="lc-ico">🏆</span>
  <span class="lc-body"><span class="lc-title">Redis 4.4 — Sorted Sets in Practice: Five Patterns</span><span class="lc-sub">Review core ZSET commands upgraded into 53-bit tie-breaking Lua scripts, Around-Me queries, and full season rebuilds in Lesson 10.3.</span></span>
</a>
<a class="link-card" href="/courses/redis/learn?lessonSlug=rd-3-4-hyperloglog">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">Redis 3.4 — HyperLogLog: One Billion Unique Items in 12 KB</span><span class="lc-sub">Review foundational HyperLogLog commands extended into sparse-to-dense sizing, <code>PFMERGE</code> multi-day rollups, and accuracy boundaries in Lesson 10.3.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 10 · Bài 10.5 · Kiểm tra Chương 10</span>
<h2>Kiểm tra phản xạ Chương 10: tìm kiếm và gợi ý gõ, gợi ý 3 tầng, vector search và bảng xếp hạng thời gian thực</h2>
<p class="lead">Tám câu hỏi tình huống thực chiến kiểm tra cách bạn thiết kế ba trụ cột đọc nhiều – tính nặng – trả lời nhanh của Chương 10: đồng bộ chỉ mục không lệch (Outbox/CDC, lỗi từng mục Bulk API, version guard tăng đơn điệu, Alias Swap) và Typeahead Việt-Anh (debounce, cache tiền tố NFC, Edge N-gram vs Trie, chốt chặn input), hệ gợi ý 3 tầng (tính trước Top-30, Content-Hash Gating, Quality Gate, Over-fetch, chống shilling và <code>pgvector</code> <code>halfvec</code>/HNSW Pre-Filter đa trường), cùng bảng xếp hạng và bộ đếm thời gian thực (điểm ghép 53-bit bằng Lua, HyperLogLog <code>PFMERGE</code> và xả lô Double-Buffer luỹ đẳng). Bạn có 12 phút; hãy chọn theo cơ chế hỏng, đánh đổi thiết kế và bất biến hệ thống thay vì học vẹt con số.</p>

<div class="callout ok"><p><strong>Mục tiêu: đạt ít nhất 7/8 câu.</strong> Tám câu đi đúng theo thứ tự mạch bài của Chương 10 (<a href="/courses/system-design/learn?lessonSlug=sysd-10-1-tim-kiem">10.1 Tìm kiếm và gợi ý gõ như một hệ thống</a> &rarr; <a href="/courses/system-design/learn?lessonSlug=sysd-10-2-goi-y">10.2 Gợi ý: pipeline offline và phục vụ online</a> &rarr; <a href="/courses/system-design/learn?lessonSlug=sysd-10-3-bang-xep-hang">10.3 Bảng xếp hạng và bộ đếm thời gian thực</a> &rarr; <a href="/courses/system-design/learn?lessonSlug=sysd-10-4-lab">10.4 Lab 10 &amp; Mốc dự án 10</a>). Mỗi lời giải đều gắn sẵn liên kết tới đúng bài cần ôn lại trước khi bạn bước sang tải lên media và phát video thích ứng ở <a href="/courses/system-design/learn?lessonSlug=sysd-11-1-upload">Chương 11</a>.</p></div>

<h3>Hình dung mạch Chương 10: ba động cơ đọc nhiều – tính nặng – trả lời nhanh (10.1 &rarr; 10.3)</h3>
<p>Theo dõi cách Chương 10 giữ độ trễ đọc p99 cực thấp bằng cách đẩy lập chỉ mục, phép tính tương đồng và lượt ghi bộ đếm ra khỏi đường nóng OLTP:</p>
<pre><code class="language-text">[PostgreSQL OLTP: Nguon su that (catalog_items, interactions, score_events)]
      |
      +--&gt; (10.1 Tim kiem &amp; Typeahead: Doc nhieu chu &amp; tien to &lt; 50 ms)
      |      DB + search_outbox (ACID / WAL CDC) -&gt; Bulk API (duyet items[] du HTTP 200)
      |      -&gt; Version don dieu (external_gte) + gc_deletes / xoa mem
      |      -&gt; Reindex v1 -&gt; v2 (ghi kep/duoi duoi -&gt; trao bi danh Alias Swap nguyen tu)
      |      -&gt; Typeahead: Debounce + AbortController + Cache NFC + Edge N-gram (du posting truoc AND)
      |
      +--&gt; (10.2 Goi y &amp; Vector Search: Day tinh toan nang ra khoi duong nong)
      |      Offline Batch: Content-Hash Gate -&gt; Embed bai doi -&gt; Dong xuat hien (shrinkage + dwell&gt;=60s)
      |      -&gt; Quality Gate (coverage, archived=0, warm_co_cov, spread) -&gt; Lat nguyen tu serving_pointer
      |      -&gt; Online O(1): Over-fetch Top-15 -&gt; loc bai da hoc + MAX_PER_COURSE -&gt; du 5/5 the
      |      -&gt; Cold-Start / Vector da truong: halfvec(1536) + HNSW (&lt;=&gt;) + Pre-Filter tenant (0 ro ri)
      |
      +--&gt; (10.3 Bang xep hang, Luot xem duy nhat &amp; Bo dem gom lo: Toc do RAM + Ben ACID)
             BXH: Lua 1 RTT diem ghep 53-bit + Hash :pts ({cluster_tag}) + Around-Me
             -&gt; Rebuild CA ZSET lan :pts theo WHERE season_key = $1 sau khi mat Redis
             Luot xem duy nhat: HyperLogLog (tu thua -&gt; dac ~14 KB) + PFMERGE nhieu ngay (sai so chuan 0,81%)
             Bo dem luot xem: SET NX EX (chan bot F5) -&gt; Double-Buffer RENAME (UUID + SCAN)
             -&gt; Bulk UPSERT + flush_batches(batch_id PK) trong 1 giao dich ACID truoc khi DEL</code></pre>

<p><strong>Liên tưởng đời thường — khu học thuật đại học với ba trạm chuyên biệt:</strong></p>
<ul>
  <li><strong>Trạm 1 · Tủ phiếu mục lục thư viện và quầy tra cứu tức thì (<a href="/courses/system-design/learn?lessonSlug=sysd-10-1-tim-kiem">10.1 Tìm kiếm &amp; Typeahead</a>):</strong> Đừng bắt bạn đọc tự đi dò từng kệ giữa giờ cao điểm, và đừng sửa sổ sách rồi mới chạy tay sang rút phiếu mục lục (ghi kép Dual-Write hễ đứt giữa chừng là lệch ngay). Thay vào đó, ghi mọi biến động vào cùng một cuống phiếu (Outbox), xếp lô cập nhật và soát từng phiếu lỗi dù cả tập đã nhận (Bulk API <code>items[]</code>), đóng số thứ tự để phiếu đến trễ không đè phiếu mới (<code>external_gte</code>), dựng tủ mới bên cạnh trước khi đổi biển chỉ dẫn (Alias Swap), và đánh chỉ mục cả từ nằm giữa nhan đề (Edge N-gram) chứ không chỉ chữ cái đầu bìa sách (Trie).</li>
  <li><strong>Trạm 2 · Bếp phở ninh nước dùng từ đêm và bản đồ ngữ nghĩa (<a href="/courses/system-design/learn?lessonSlug=sysd-10-2-goi-y">10.2 Gợi ý &amp; Vector Search</a>):</strong> Giống bếp phở ninh sẵn nước dùng ban đêm (Offline Batch) thay vì khách vào mới bắc nồi hầm xương (Online Brute-Force), hãy tính sẵn Top-30 mỗi đêm, nếm thử trước khi dọn ra (Quality Gate + tráo nguyên tử), múc dư 15 ứng viên để sau khi gạt món khách đã ăn vẫn còn đủ 5 bát đa dạng (Over-fetch), bỏ qua đơn bấm trêu trong 4 giây (chống shilling <code>dwell &gt;= 60 s</code>), và khoanh đúng phòng ăn của từng trường <em>trước khi</em> chọn 5 món gần nhất (Pre-Filter) để trường nhỏ không bao giờ nhận đĩa trắng.</li>
  <li><strong>Trạm 3 · Bảng điểm nhà thi đấu, máy ước lượng khán giả và đôi thùng quyên góp hoán đổi (<a href="/courses/system-design/learn?lessonSlug=sysd-10-3-bang-xep-hang">10.3 Bảng xếp hạng &amp; Bộ đếm</a>):</strong> Treo bảng xếp hạng cập nhật tức thì trên tường (Redis ZSET mã hoá 53-bit thưởng cho người đạt điểm trước) có sổ gốc trận đấu chống lưng (PostgreSQL <code>score_events</code> để dựng lại trọn mùa); ước lượng khán giả 3 ngày bằng sổ thống kê nhỏ gọn 14 KB (HyperLogLog <code>PFMERGE</code>) trong khi vẫn giữ biên lai chính xác tuyệt đối cho tiền vé; và đếm lượt vỗ tay dày đặc bằng cách tráo nguyên tử hai thùng hứng (Double-Buffer <code>RENAME</code> gắn mã biên lai UUID trong <code>flush_batches</code>) để không rơi đồng nào lúc đếm và không đếm trùng một thùng hai lần.</li>
</ul>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">10.1</span><div class="lz-nbody"><div class="lz-ntitle">Tìm kiếm &amp; Typeahead &rarr; Outbox/Bulk, Alias Swap &amp; Edge N-gram</div><div class="lz-nsub">Thay Dual-Write hay lệch bằng Transactional Outbox (hoặc WAL CDC) + Bulk API duyệt <code>items[]</code> dù HTTP <code>200</code>, chặn gói trễ bằng <code>version</code> tăng đơn điệu (<code>external_gte</code>) + chỉnh <code>index.gc_deletes</code>/xoá mềm, và tráo bí danh nguyên tử Alias Swap <code>v1 &rarr; v2</code> (tránh khoảng trống commit <code>IDENTITY</code> PostgreSQL). Ở Typeahead, cắt QPS phím gõ bằng debounce + <code>AbortController</code> + cache tiền tố chuẩn NFC giữ dấu (bảo toàn Two-Field Boost), và dùng Edge N-gram giữ đủ posting trước <code>AND</code> để bắt từ giữa chuỗi (<code>&quot;dht22&quot;</code>, <code>&quot;hien so&quot;</code>) nơi Trie tiền tố trả <code>0</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">10.2</span><div class="lz-nbody"><div class="lz-ntitle">Gợi ý &amp; Vector Search &rarr; Pipeline 3 tầng, Chống Shilling &amp; Pre-Filter</div><div class="lz-nsub">Ở 2M DAU / 1M mục trên <strong>cùng cơ sở 347,2 req/s về gốc</strong> (sau cache 70%), quét thô online cần khoảng <code>1.066.667 MFLOP/s</code> (hoặc <code>3.555.555,6 MFLOP/s</code> trên đỉnh <code>1.157,4 req/s</code> chưa qua cache) so với khoảng <code>10.417</code> phép lọc/s khi tính trước Top-30 (đây là so bậc độ lớn giữa hai đơn vị khác nhau: triệu phép tính số thực/s và phép so sánh lọc/s). Khoá batch đêm bằng Content-Hash + Quality Gate + tráo nguyên tử <code>serving_pointer</code>, phục vụ bằng Over-fetch Top-15 + chống shilling 3 lớp (<code>dwell &gt;= 60 s</code>, shrinkage, <code>MIN_SUPPORT</code>), và chạy <code>halfvec(1536)</code> + HNSW (<code>&lt;=&gt;</code>) kèm Pre-Filter đa trường để trường nhỏ không bị đói kết quả.</div></div></div>
  <div class="lz-node"><span class="lz-badge">10.3</span><div class="lz-nbody"><div class="lz-ntitle">Bảng xếp hạng &amp; Bộ đếm &rarr; Lua ZSET 53-bit, HLL PFMERGE &amp; Double-Buffer</div><div class="lz-nsub">Tránh phá hoà từ điển ngược và lỗi cộng chồng bonus cũ của <code>ZINCRBY</code> bằng script Lua 1 RTT tính điểm ghép 53-bit (<code>points * TIME_SCALE + clamp(seasonEnd - nowSec, 0, TIME_SCALE - 1)</code>, chọn <code>TIME_SCALE</code> lớn hơn độ dài mùa tính bằng giây) + Hash <code>:pts</code> chung hash tag Cluster, và rebuild <em>cả</em> ZSET lẫn <code>:pts</code> lọc theo <code>WHERE season_key = $1</code> sau khi mất Redis. Dùng HyperLogLog (<code>~14 KB</code> đặc, sai số chuẩn <code>0,81%</code>) + <code>PFMERGE</code> chỉ cho thống kê nhiều ngày, và gom lô bộ đếm lượt xem bằng <code>SET NX EX</code> + Double-Buffer <code>RENAME</code> nguyên tử (<code>UUID</code> + <code>SCAN</code>) + <code>flush_batches(batch_id PK)</code> trong cùng một giao dịch ACID.</div></div></div>
</div>

<h3>Ở công ty làm thế nào &amp; Liên hệ thực tế (<code>cuongthai.com</code> / LabFlow / SkillArena)</h3>
<div class="note-ct">
  <p><strong>Bài học vận hành thật từ 1 VPS 6 GB (<code>cuongthai.com</code>: Cloudflare &rarr; nginx &rarr; Docker Compose):</strong> Các bài học thật định hình trực tiếp các quyết định Chương 10 mà không trộn lẫn sự cố thật với rủi ro giả định: (1) <strong>Hết RAM khi build Docker song song trên VPS:</strong> build ảnh ngay trên VPS 6 GB từng bị hệ điều hành giết vì hết RAM (<code>exit 137</code>), và cache build từng phình <code>7,6 GB</code> trên chính đĩa chứa PostgreSQL — cách sửa thật là <strong>build ảnh Docker ở máy build riêng</strong>, đẩy lên registry, VPS chỉ kéo ảnh về và tráo container; (2) <strong>Cuộc đua deploy ngày 06/07/2026 (tách biệt với lỗi OOM khi build):</strong> hai quy trình deploy tự chạy khi push đua nhau lúc tạo lại container backend, để lại container <code>Exited (137)</code> và container mồ côi — cách phòng thật là <strong>bỏ deploy-khi-push</strong>, chỉ deploy bằng <strong>một script chạy tay với trình tự cố định</strong>; (3) Cloudflare cắt request quá <code>~100–125 giây</code> với lỗi HTTP <code>524</code> buộc mọi tác vụ reindex, backfill và batch embedding phải chạy bất đồng bộ ở nền (<strong>10.1 / 10.2</strong>); (4) luật giữ job AI chạy nền <strong>mặc định TẮT</strong> kèm trần tiền mềm/cứng hằng ngày (luật thật của <code>cuongthai.com</code>) đi cặp với Content-Hash Gating để chặn cháy ví embedding (<strong>10.2</strong>); và (5) một lỗi hay gặp (dev/test dùng khoá lưu trữ thật và gửi email thật) nhắc chặt kỷ luật cô lập môi trường — nối thẳng sang chốt <code>assertDisposableRedis</code> ở Lab 10 chặn lệnh <code>FLUSHALL</code> nhầm vào Redis dùng chung. Riêng ngày <strong>18/08/2026</strong>, một lần deploy chết giữa chừng vì <code>no space left on device</code> (đĩa VPS còn <code>1,8 GB</code> khi build Next.js); lá chắn cho đĩa đầy là job dọn đĩa chạy hằng tuần. Chính các giới hạn phần cứng thật ấy (RAM 6 GB và đĩa dùng chung PostgreSQL) cho thấy việc nhồi cụm Search JVM hay thả nổi <code>UPDATE</code> lượt xem làm phình MVCC/WAL trên cùng VPS 6 GB là rủi ro giả định rất nặng, nên khởi đầu gọn (PG FTS + <code>pg_trgm</code>, tính trước ban đêm + <code>halfvec</code>, Redis ZSET/HLL/Double-Buffer) là quyết định kỹ thuật có căn cứ.</p>
  <p><strong>Bối cảnh LabFlow &amp; SkillArena:</strong> Khi bạn thiết kế <strong>LabFlow</strong> (dự án cuối khoá của chính bạn, giả định 50 trường đại học) và làm <a href="/courses/system-design/learn?lessonSlug=sysd-10-4-lab">Lab 10</a> với dự án mô phỏng <strong>SkillArena</strong> (<code>ADR-011</code>, <code>milestone-10</code>), bạn áp dụng và mô phỏng cả ba động cơ kèm Pre-Filter đa trường — lưu ý <code>Drift = 0</code> và <code>0</code> rò rỉ là kết quả kiểm toán từ demo của lab, không phải số đo hệ thống đang chạy thật.</p>
  <p><strong>Các mốc ngành:</strong> Chiến dịch bot <strong>&quot;Meow&quot; (tháng 7/2020)</strong> xoá sạch hơn 4.000 cụm Elasticsearch (cổng 9200) và MongoDB để hở mật khẩu chỉ trong một tuần; <strong>Amazon Item-to-Item CF (2003)</strong> và <strong>kiến trúc 3 tầng Offline/Nearline/Online của Netflix (2013)</strong> đặt nền móng cho gợi ý tính trước; <strong>HyperLogLog</strong> tiến hoá từ Flajolet et al. (2007) &rarr; tối ưu dạng thưa của Google (2013) &rarr; Redis 2.8.9 (tháng 4/2014); và <strong>YouTube chấm dứt đóng băng lượt xem &quot;301+&quot; (05/08/2015)</strong> để chuyển sang xác thực lượt xem thời gian thực.</p>
</div>

<h3>Tự kiểm trước khi làm</h3>
<ul>
  <li><strong>10.1 Đồng bộ không lệch &amp; Alias Swap:</strong> Tôi giải thích được vì sao Dual-Write luôn lệch (thiếu, ghi đè ngược, xác sống), biết duyệt <code>items[]</code> của Bulk API dù nhận HTTP <code>200</code> (<code>429/503</code> retry, <code>409</code> xong, <code>400</code> DLQ), chặn gói trễ bằng <code>version</code> đơn điệu (<code>external_gte</code>) kèm tăng <code>index.gc_deletes</code>/xoá mềm, và thực hiện Alias Swap <code>v1 &rarr; v2</code> không downtime mà tránh được bẫy khoảng trống commit của <code>IDENTITY</code> PostgreSQL đồng thời giữ ghi kép <code>v1+v2</code> suốt cửa sổ rollback (<a href="/courses/system-design/learn?lessonSlug=sysd-10-1-tim-kiem">Bài 10.1</a>).</li>
  <li><strong>10.1 Typeahead, Chuẩn hoá tiếng Việt &amp; Bảo mật:</strong> Tôi cắt được tải gõ phím bằng debounce + <code>AbortController</code> + cache tiền tố chữ thường chuẩn NFC (giữ dấu để không phá Two-Field Boost), chọn Edge N-gram (giữ đủ danh sách posting trước <code>AND</code>) thay cho Trie khi người dùng gõ từ giữa chuỗi (<code>&quot;hien so&quot;</code>, <code>&quot;dht22&quot;</code>), tránh 2 bẫy <code>pg_trgm</code> (2 ký tự <code>%ab%</code> trích 0 trigram; <code>unaccent()</code> là <code>STABLE</code> không phải <code>IMMUTABLE</code>), và đặt đủ chốt input + lọc ACL phía server + khoá kín cổng 9200 (<a href="/courses/system-design/learn?lessonSlug=sysd-10-1-tim-kiem">Bài 10.1</a>).</li>
  <li><strong>10.2 Pipeline gợi ý 3 tầng &amp; Chống Shilling:</strong> Tôi chứng minh được vì sao quét thô online bất khả thi ở quy mô lớn, giảm chi phí nhúng nhờ Content-Hash Gating, chặn bản lỗi bằng Quality Gate (<code>coverage</code>, <code>archived=0</code>, <code>warm_co_cov</code>, <code>spread</code>) trước khi lật nguyên tử <code>serving_pointer</code>, khắc phục hụt thẻ Top-5 bằng Over-fetch Top-15 + <code>MAX_PER_COURSE</code>, xử lý Item Cold-Start bằng nhúng lẻ nearline, và chặn bot shilling bằng <code>dwell &gt;= 60 s</code> đo phía server + shrinkage <code>pw/(pw+5)</code> + <code>MIN_SUPPORT</code> (<a href="/courses/system-design/learn?lessonSlug=sysd-10-2-goi-y">Bài 10.2</a>).</li>
  <li><strong>10.2 Vector Search, <code>halfvec</code> &amp; Pre-Filter đa trường:</strong> Tôi ước lượng được RAM <code>float32</code> vs <code>halfvec(1536)</code> + HNSW, khớp lớp <code>halfvec_cosine_ops</code> với toán tử <code>&lt;=&gt;</code> (tránh rơi âm thầm về Seq Scan khi dùng <code>&lt;-&gt;</code>), cân bằng tốc độ và Recall@10 (<code>nprobe</code> / <code>hnsw.ef_search</code>), và triệt tiêu đói kết quả Post-Filter bằng Pre-Filter (chỉ mục <code>tenant_id</code> cho trường nhỏ, partial HNSW / <code>PARTITION BY LIST</code> cho trường lớn, hoặc bật chủ động <code>hnsw.iterative_scan</code> trên <code>pgvector</code> 0.8+ trong trần <code>max_scan_tuples</code>) (<a href="/courses/system-design/learn?lessonSlug=sysd-10-2-goi-y">Bài 10.2</a>).</li>
  <li><strong>10.3 Bảng xếp hạng thời gian thực &amp; Dựng lại theo mùa:</strong> Tôi thiết kế được script Lua 1 RTT tính điểm ghép 53-bit với <code>TIME_SCALE</code> lớn hơn độ dài mùa và <code>clamp</code> trong <code>[0, TIME_SCALE-1]</code> + Hash <code>:pts</code> chung hash tag Redis Cluster (tránh lỗi bonus cũ của <code>ZINCRBY</code> và lỗi <code>CROSSSLOT</code>), trả Around-Me kèm ghép hồ sơ <code>HMGET</code>, và dựng lại <em>cả</em> ZSET lẫn <code>:pts</code> lọc đúng <code>WHERE season_key = $1</code> từ <code>score_events</code> (<a href="/courses/system-design/learn?lessonSlug=sysd-10-3-bang-xep-hang">Bài 10.3</a>).</li>
  <li><strong>10.3 HyperLogLog &amp; Bộ đếm gom lô luỹ đẳng:</strong> Tôi nắm rõ chế độ thưa &rarr; đặc của HLL (~12 KB payload / ~14 KB <code>MEMORY USAGE</code>), hợp nhất đa ngày bằng <code>PFMERGE</code> và hiểu <code>0,81%</code> là sai số chuẩn (cấm dùng cho tiền/hạn mức/kiểm thành viên), thay <code>HGETALL + DEL</code> bằng Double-Buffer <code>RENAME</code> nguyên tử (<code>randomUUID()</code>, <code>ERR no such key</code>, <code>SCAN</code> hồi phục khoá mồ côi) + <code>flush_batches(batch_id PK)</code> trong cùng 1 TX ACID, và chặn bão bot F5 bằng <code>SET NX EX</code> (<a href="/courses/system-design/learn?lessonSlug=sysd-10-3-bang-xep-hang">Bài 10.3</a>).</li>
</ul>

<h3>Giải nghĩa nhanh thuật ngữ Chương 10 (mỗi ý 1 dòng)</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">CDC (Change Data Capture — bắt thay đổi từ WAL · <a href="/courses/system-design/learn?lessonSlug=sysd-10-1-tim-kiem">10.1</a>)</span><span class="v">Đọc trực tiếp nhật ký WAL của PostgreSQL để đẩy các lệnh thêm/sửa/xoá đã commit sang Search mà không cần app tự ghi kép Dual-Write.</span></div>
  <div class="kv"><span class="k">DLQ (Dead-Letter Queue — hàng đợi thư chết · <a href="/courses/system-design/learn?lessonSlug=sysd-10-1-tim-kiem">10.1</a>)</span><span class="v">Hàng đợi phụ tách riêng các mục lỗi vĩnh viễn (như lỗi schema HTTP <code>400</code> trong Bulk <code>items[]</code>) để không làm kẹt vòng lặp retry.</span></div>
  <div class="kv"><span class="k">Two-Field Boost (ưu tiên khớp đúng dấu · <a href="/courses/system-design/learn?lessonSlug=sysd-10-1-tim-kiem">10.1</a>)</span><span class="v">Đánh chỉ mục song song bản giữ dấu và bản bỏ dấu để gõ đúng dấu tiếng Việt được xếp cao hơn; vì vậy khoá cache phải giữ dấu NFC.</span></div>
  <div class="kv"><span class="k">Edge N-gram vs Trie &amp; Alias Swap (gợi ý giữa chuỗi &amp; tráo bí danh · <a href="/courses/system-design/learn?lessonSlug=sysd-10-1-tim-kiem">10.1</a>)</span><span class="v">Edge N-gram khớp được từ giữa chuỗi (<code>&quot;dht22&quot;</code>) khi giữ đủ posting trước <code>AND</code> nơi Trie trả <code>0</code>; Alias Swap lật <code>v1 &rarr; v2</code> nguyên tử với 0 downtime.</span></div>
  <div class="kv"><span class="k">Shrinkage (co điểm về 0 khi mẫu ít · <a href="/courses/system-design/learn?lessonSlug=sysd-10-2-goi-y">10.2</a>)</span><span class="v">Nhân điểm tương đồng với hệ số co như <code>pw / (pw + 5)</code> để vài lượt bấm ngẫu nhiên hoặc bot số lượng nhỏ không thể nhảy lên đầu bảng gợi ý.</span></div>
  <div class="kv"><span class="k">ANN (Approximate Nearest Neighbor — láng giềng gần nhất xấp xỉ · <a href="/courses/system-design/learn?lessonSlug=sysd-10-2-goi-y">10.2</a>)</span><span class="v">Nhóm chỉ mục như HNSW hoặc IVF chấp nhận sai lệch cực nhỏ để tìm vector gần nhất nhanh gấp nhiều lần so với quét toàn bảng.</span></div>
  <div class="kv"><span class="k"><code>nprobe</code> (số cụm IVF cần dò · <a href="/courses/system-design/learn?lessonSlug=sysd-10-2-goi-y">10.2</a>)</span><span class="v">Số cụm gần nhất mà chỉ mục IVF mở ra quét mỗi truy vấn — tăng <code>nprobe</code> tăng Recall@10 nhưng tăng độ trễ (<code>nprobe=1</code> nhanh nhưng dễ bỏ sót).</span></div>
  <div class="kv"><span class="k">Recall@10 (độ phủ Top-10 thật · <a href="/courses/system-design/learn?lessonSlug=sysd-10-2-goi-y">10.2</a>)</span><span class="v">Tỉ lệ bài nằm trong Top-10 gần nhất thật (khi quét toàn bộ) được ANN tìm trúng (ví dụ <code>97,4%</code> nghĩa là trung bình tìm trúng ~9,74/10 bài thật).</span></div>
  <div class="kv"><span class="k">Content-Hash, Quality Gate &amp; Pre-Filter (tiết kiệm nhúng &amp; lọc trước · <a href="/courses/system-design/learn?lessonSlug=sysd-10-2-goi-y">10.2</a>)</span><span class="v">Dùng SHA-256 bỏ qua nhúng bài không đổi, vượt cổng chất lượng trước khi lật <code>serving_pointer</code>, và khoanh <code>tenant_id</code> trước ANN trên <code>halfvec</code>/HNSW (<code>&lt;=&gt;</code>) để trường nhỏ không bị đói kết quả.</span></div>
  <div class="kv"><span class="k">Điểm ghép 53-bit (phá hoà an toàn trong float64 · <a href="/courses/system-design/learn?lessonSlug=sysd-10-3-bang-xep-hang">10.3</a>)</span><span class="v"><code>points * TIME_SCALE + clamp(seasonEnd - nowSec, 0, TIME_SCALE - 1) &lt;= 2^53 - 1</code>. Kẹp phần thời gian trong <code>[0, TIME_SCALE - 1]</code> để không tràn sang hàng điểm, và <code>TIME_SCALE</code> phải lớn hơn độ dài mùa tính bằng giây (demo dùng <code>1.000.000</code> &approx; 11,6 ngày: đủ cho bảng tuần 7 ngày nhưng <strong>không đủ</strong> cho bảng tháng 30 ngày). Ví dụ cùng <code>1.500</code> XP: <code>sv_an</code> đạt lúc còn <code>500.000 s</code> &rarr; <code>1.500.500.000</code>; <code>sv_minh</code> đạt muộn hơn 2 giờ (còn <code>492.800 s</code>) &rarr; <code>1.500.492.800</code>, nên <code>sv_an</code> đứng <code>#1</code>.</span></div>
  <div class="kv"><span class="k">HyperLogLog &amp; <code>PFMERGE</code> (đếm duy nhất gần đúng · <a href="/courses/system-design/learn?lessonSlug=sysd-10-3-bang-xep-hang">10.3</a>)</span><span class="v">Cấu trúc ước lượng tập duy nhất (~12 KB payload / ~14 KB <code>MEMORY USAGE</code>, sai số chuẩn <code>0,81%</code>) hợp nhất nhiều ngày không đếm trùng, chỉ cho thống kê — cấm dùng tính tiền hay kiểm thành viên.</span></div>
  <div class="kv"><span class="k">Double-Buffer <code>RENAME</code> &amp; <code>flush_batches</code> (hoán đổi bộ đệm luỹ đẳng · <a href="/courses/system-design/learn?lessonSlug=sysd-10-3-bang-xep-hang">10.3</a>)</span><span class="v">Đổi tên nguyên tử <code>views:{buf}:active</code> sang <code>flushing:&lt;uuid&gt;</code> (<code>randomUUID()</code> + <code>SCAN</code> hồi phục khoá sót) rồi ghi <code>batch_id PK</code> trong cùng giao dịch ACID với bulk UPSERT để retry không cộng đôi.</span></div>
</div>

<div class="pitfall co-tieu-de">
  <p><strong>Bẫy — Năm phản xạ sai ở Chương 10 khiến bạn mất điểm nhiều nhất:</strong></p>
  <ul>
    <li><strong>Đồng bộ tìm kiếm &amp; Reindex (10.1):</strong> Tin HTTP <code>200</code> của Bulk API mà không duyệt <code>items[]</code>, quên <code>index.gc_deletes</code> mặc định 60 giây (hồi sinh xác sống đã xoá), chốt mù mốc Alias Swap theo <code>MAX(event_id)</code> bất chấp khoảng trống commit <code>IDENTITY</code> PostgreSQL (hoặc ngắt ghi kép <code>v1+v2</code> quá sớm), hay phơi cổng 9200 ra Internet.</li>
    <li><strong>Typeahead &amp; tiếng Việt (10.1):</strong> Bỏ dấu trong khoá cache Redis (phá Two-Field Boost), cắt trần danh sách posting Edge N-gram trước khi giao <code>AND</code> nhiều từ, tưởng <code>pg_trgm</code> đánh chỉ mục được chuỗi 2 ký tự <code>%ab%</code> hay <code>unaccent()</code> là <code>IMMUTABLE</code>, hoặc mở ngỏ <code>*wildcard*</code>.</li>
    <li><strong>Gợi ý &amp; lọc vector (10.2):</strong> Chỉ lưu sẵn Top-5 (khiến người học chăm chỉ bị hụt thẻ sau khi lọc bài đã học), gọi toán tử <code>&lt;-&gt;</code> lệch lớp trên HNSW <code>halfvec_cosine_ops</code> (rơi âm thầm về Seq Scan), hay tưởng tăng SQL <code>LIMIT</code> là hết đói Post-Filter trong khi <code>hnsw.ef_search = 40</code> và <code>hnsw.iterative_scan = off</code> không đổi.</li>
    <li><strong>Bảng xếp hạng &amp; HyperLogLog (10.3):</strong> Dùng <code>ZINCRBY</code> cho điểm ghép (cộng chồng bonus thời gian cũ), tái dùng <code>TIME_SCALE = 1.000.000</code> cho bảng tháng 30 ngày, rebuild ZSET mà quên Hash <code>:pts</code> hoặc quên lọc <code>WHERE season_key = $1</code>, hay tưởng <code>0,81%</code> của HLL là trần cứng để mang đi tính tiền/kiểm quyền.</li>
    <li><strong>Bộ đếm gom lô &amp; vận hành Redis (10.3 / 10.4):</strong> Xả bằng <code>HGETALL + DEL</code>, ghi <code>flush_batches</code> ngoài giao dịch bulk UPSERT, đặt tên <code>batch-001</code> đếm lại sau restart hay gọi <code>KEYS *</code> thay vì <code>randomUUID()</code> + <code>SCAN</code>, cam kết mất tối đa 5 s khi tắt persistence dù worker treo 10 phút, hay chạy <code>FLUSHALL</code> không chốt chặn trên Redis dùng chung.</li>
  </ul>
</div>

<h3>Ôn nhanh mạch Chương 10</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">10.1 · Tìm kiếm</span><span class="lz-t">Outbox, Alias Swap &amp; Typeahead</span><span class="lz-d">Đồng bộ DB sang Search bằng Outbox/CDC + Bulk <code>items[]</code> + <code>external_gte</code> + Alias Swap; giữ Typeahead dưới 50 ms với debounce, cache NFC, Edge N-gram và chốt input/ACL.</span></div>
  <div class="lz-step"><span class="lz-k">10.2 · Gợi ý &amp; Vector</span><span class="lz-t">Pipeline 3 tầng &amp; Pre-Filter</span><span class="lz-d">Tính trước Top-30 kèm Content-Hash + Quality Gate + tráo nguyên tử; phục vụ bằng Over-fetch Top-15 + chống shilling; chạy <code>halfvec</code>/HNSW có Pre-Filter đa trường đạt 0 rò rỉ.</span></div>
  <div class="lz-step"><span class="lz-k">10.3 · BXH &amp; Đếm</span><span class="lz-t">ZSET 53-bit, HLL &amp; Double-Buffer</span><span class="lz-d">Lua 1 RTT 53-bit + rebuild trọn mùa; HyperLogLog <code>PFMERGE</code> cho người xem duy nhất nhiều ngày; Double-Buffer <code>RENAME</code> nguyên tử + <code>flush_batches</code> + <code>SET NX EX</code>.</span></div>
  <div class="lz-step"><span class="lz-k">10.4 &rarr; 11.1</span><span class="lz-t">Lab 10, Mốc 10 &amp; Chương 11</span><span class="lz-d">Qua trọn kiểm toán 3 cửa của lab SkillArena và gắn thẻ <code>milestone-10</code> (<code>ADR-011</code>), hoàn thành bài kiểm tra 8 câu này, rồi sang Chương 11 học tải lên media nối tiếp và phát video HLS/DASH.</span></div>
</div>

<h3>Phỏng vấn viên sẽ hỏi (tổng hợp Chương 10)</h3>
<div class="callout warn">
  <p>Sau khi làm xong 8 câu trắc nghiệm, hãy tập nói thành tiếng 3 câu tổng hợp mở dưới đây (mỗi câu 3–5 phút) — phỏng vấn viên luôn kiểm tra cách bạn tách đường đọc nóng khỏi các đường ống nền/offline nặng mà vẫn giữ chặt tính nhất quán và ngân sách:</p>
  <ol>
    <li><strong>&quot;Thiết kế tìm kiếm Việt-Anh và gợi ý gõ dưới 50 ms cho nền tảng học đa trường mở rộng từ 25.000 tài liệu (1 VPS) lên 10.000.000 tài liệu, đảm bảo 0 lệch chỉ mục và nâng cấp bộ phân tích từ không downtime.&quot;</strong>
      <br><em>Khung trả lời mạnh:</em> (1) Khởi đầu gọn bằng PG FTS + <code>pg_trgm</code> (chỉ rõ 2 bẫy 2 ký tự <code>%ab%</code> và <code>unaccent()</code> không <code>IMMUTABLE</code>) ở 25k tài liệu trước khi tách Search Engine riêng, và cắt QPS gõ phím bằng debounce + <code>AbortController</code> + cache tiền tố chữ thường chuẩn NFC (giữ dấu cho Two-Field Boost); (2) xoá lệch Dual-Write bằng Transactional Outbox (hoặc WAL CDC) + Bulk API duyệt <code>items[]</code> dù nhận HTTP <code>200</code> (<code>429/503</code> retry, <code>409</code> xong, <code>400</code> DLQ) + <code>version</code> tăng đơn điệu (<code>external_gte</code>) + tăng <code>index.gc_deletes</code>/xoá mềm; (3) nâng cấp analyzer bằng Alias Swap <code>v1 &rarr; v2</code> (lùi mốc hoặc ghi kép <code>v1+v2</code> vượt khoảng trống commit <code>IDENTITY</code> và xuyên cửa sổ rollback), dùng Edge N-gram giữ đủ posting trước <code>AND</code> để bắt từ giữa chuỗi (<code>&quot;hien so&quot;</code>, <code>&quot;dht22&quot;</code>), đồng thời khoá cổng 9200 + chốt input + lọc ACL phía server.</li>
    <li><strong>&quot;Thiết kế động cơ gợi ý &apos;Bài học tương tự&apos; cho 50 trường đại học (EduHive) xử lý được bài mới đăng, chống bot shilling và tuyệt đối không làm rò rỉ hay bỏ đói trường nhỏ.&quot;</strong>
      <br><em>Khung trả lời mạnh:</em> (1) Áp kiến trúc 3 tầng Offline/Nearline/Online: tính trước Top-30 offline kèm Content-Hash Gating (chỉ nhúng lại bài đổi nội dung) và giữ job AI nền mặc định TẮT kèm trần chi phí; (2) chặn bản xấu trước khi lật nguyên tử <code>serving_pointer</code> bằng Quality Gate (<code>coverage</code>, <code>archived=0</code>, <code>warm_co_cov</code>, <code>spread</code>), phục vụ O(1) qua Over-fetch Top-15 + lọc bài đã học thời gian thực + <code>MAX_PER_COURSE</code> (chữa hụt thẻ Top-5), và nhúng lẻ bài mới nearline cho Item Cold-Start; (3) chặn shilling bằng <code>dwell &gt;= 60 s</code> đo phía server + giới hạn tần suất/phát hiện cụm + shrinkage <code>pw/(pw+5)</code> + <code>MIN_SUPPORT</code>; (4) lưu <code>pgvector</code> <code>halfvec(1536)</code> (giảm 50% RAM so với <code>float32</code>) với chỉ mục HNSW <code>halfvec_cosine_ops</code> khớp <code>&lt;=&gt;</code>, và triệt tiêu đói Post-Filter ở trường nhỏ bằng Pre-Filter (chỉ mục <code>tenant_id</code> cho trường nhỏ, partial HNSW / <code>PARTITION BY LIST</code> cho trường lớn, hoặc bật chủ động <code>hnsw.iterative_scan</code> trong trần <code>max_scan_tuples</code>).</li>
    <li><strong>&quot;Thiết kế bảng xếp hạng tuần thời gian thực, bộ đếm người xem duy nhất 3 ngày và đường ống đếm lượt xem bài viral chịu được Redis khởi động lại và bot F5 200 lần/giây mà không cộng đôi hay mất XP.&quot;</strong>
      <br><em>Khung trả lời mạnh:</em> (1) Giữ PostgreSQL <code>score_events</code> (có <code>season_key</code> và <code>UNIQUE (user_id, lesson_id, reason)</code>) làm sổ cái gốc cho XP, phục vụ xếp hạng sống trên Redis ZSET bằng script Lua 1 RTT tính điểm ghép 53-bit <code>points * TIME_SCALE + clamp(seasonEnd - nowSec, 0, TIME_SCALE - 1) &lt;= 2^53 - 1</code> (chọn <code>TIME_SCALE</code> lớn hơn độ dài mùa tính bằng giây — ví dụ <code>1.000.000</code> &approx; 11,6 ngày đủ cho bảng tuần để ở mốc 1.500 XP, <code>sv_an</code> <code>1.500.500.000</code> thắng <code>sv_minh</code> đạt muộn hơn 2 giờ ở <code>1.500.492.800</code>, còn bảng tháng 30 ngày phải tăng hệ số lớn hơn) + Hash <code>:pts</code> chung hash tag Cluster, ghép hồ sơ bằng <code>HMGET</code>; khi mất Redis thì dựng lại <em>cả</em> ZSET lẫn <code>:pts</code> lọc đúng <code>WHERE season_key = $1</code>; (2) đếm người xem duy nhất nhiều ngày bằng HyperLogLog (<code>~14 KB</code> đặc, sai số chuẩn <code>0,81%</code>) + <code>PFMERGE</code>, tách rạch ròi kho chính xác cho tính tiền/hạn mức; (3) chặn bot F5 bằng <code>SET NX EX</code>, gom lô bằng Double-Buffer <code>RENAME</code> nguyên tử (<code>randomUUID()</code>, bắt <code>ERR no such key</code>, dùng <code>SCAN</code> hồi phục khoá sót, chia <code>{buf:0..N}</code> trên Cluster khi nóng), và commit bulk UPSERT + <code>flush_batches(batch_id PK)</code> trong cùng 1 giao dịch ACID trước khi <code>DEL</code>.</li>
  </ol>
</div>

<h3>Sai câu nào? Nhảy thẳng tới bài ôn</h3>
<table>
  <thead>
    <tr><th>Câu hỏi</th><th>Chủ đề kiểm tra</th><th>Bài cần ôn lại</th></tr>
  </thead>
  <tbody>
    <tr><td>Câu 1 &amp; Câu 2</td><td>Dual-Write lệch vs Transactional Outbox/CDC + Bulk API <code>items[]</code> + <code>external_gte</code> + <code>index.gc_deletes</code> + Alias Swap (khoảng trống <code>IDENTITY</code>), debounce QPS phím gõ + cache tiền tố NFC, Edge N-gram vs Trie, bẫy <code>pg_trgm</code> &amp; chốt chặn input/ACL</td><td><a href="/courses/system-design/learn?lessonSlug=sysd-10-1-tim-kiem">10.1 Tìm kiếm và gợi ý gõ như một hệ thống</a></td></tr>
    <tr><td>Câu 3 &amp; Câu 4</td><td>Pipeline 3 tầng Offline/Nearline/Online, Content-Hash Gating, Quality Gate + Atomic Swap, Over-fetch Top-15 + Item Cold-Start, chống shilling 3 lớp (<code>dwell &gt;= 60 s</code>, shrinkage), <code>halfvec</code> + HNSW <code>&lt;=&gt;</code>, IVF <code>nprobe</code> &amp; Pre-Filter đa trường</td><td><a href="/courses/system-design/learn?lessonSlug=sysd-10-2-goi-y">10.2 Gợi ý: pipeline offline và phục vụ online</a></td></tr>
    <tr><td>Câu 5, Câu 6 &amp; Câu 7</td><td>BXH ZSET 53-bit qua Lua (<code>TIME_SCALE</code> + <code>clamp</code>) + Hash <code>:pts</code> + hash tag Cluster + rebuild trọn mùa sau <code>FLUSHALL</code>, HyperLogLog thưa &rarr; đặc + <code>PFMERGE</code> + ranh giới sai số chuẩn <code>0,81%</code>, Double-Buffer <code>RENAME</code> (<code>UUID</code>/<code>SCAN</code>) + <code>flush_batches</code> + <code>SET NX EX</code></td><td><a href="/courses/system-design/learn?lessonSlug=sysd-10-3-bang-xep-hang">10.3 Bảng xếp hạng và bộ đếm thời gian thực</a></td></tr>
    <tr><td>Câu 8 &amp; Cả 8 câu (stress)</td><td>Chọn kiến trúc &amp; mô hình chi phí đúng quy mô (VPS 6 GB <code>cuongthai.com</code> &rarr; lab SkillArena), hàng rào vận hành (cổng 9200, trần tiền AI, Cloudflare 524, an toàn <code>FLUSHALL</code>) &amp; Mốc dự án 10 (<code>ADR-011</code>)</td><td><a href="/courses/system-design/learn?lessonSlug=sysd-10-4-lab">10.4 Lab 10 &amp; Mốc dự án 10</a></td></tr>
  </tbody>
</table>

<h3>Tài liệu ôn tập</h3>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Official Documentation</span><span class="lc-sub">Tài liệu chính thức về Full-Text Search, <code>pg_trgm</code>, giao dịch, cột <code>IDENTITY</code> và <code>INSERT ... ON CONFLICT</code> trong Chương 10 (riêng mẫu Transactional Outbox xem lại Bài 10.1 ở bảng trên).</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation</span><span class="lc-sub">Đặc tả chính thức về Sorted Set, script Lua, hash tag Redis Cluster, HyperLogLog (<code>PFADD</code>/<code>PFCOUNT</code>/<code>PFMERGE</code>), <code>RENAME</code> và <code>SCAN</code>.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/explicit-locking.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Official Documentation — Explicit Locking</span><span class="lc-sub">Tài liệu giải thích khoá dòng <code>FOR NO KEY UPDATE</code> và vì sao lệnh <code>UPDATE</code> lượt xem dòng nóng cần gom lô Double-Buffer ở Bài 10.3.</span></span>
</a>
<a class="link-card" href="https://github.com/donnemartin/system-design-primer" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">The System Design Primer (GitHub)</span><span class="lc-sub">Tài liệu hệ thống hoá đánh đổi thiết kế cho typeahead, các tầng cache, lập chỉ mục bất đồng bộ và mở rộng hệ đọc nhiều.</span></span>
</a>
<a class="link-card" href="/courses/postgresql/learn?lessonSlug=postgresql-13-3-full-text-search">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL 13.3 — Full-text search: tsvector, tsquery và xếp hạng</span><span class="lc-sub">Ôn lại nền tảng tìm kiếm trong PostgreSQL được mở rộng sang đồng bộ Outbox, Alias Swap và ngưỡng tách Search Engine ở Bài 10.1.</span></span>
</a>
<a class="link-card" href="/courses/dsa-interview/learn?lessonSlug=dsa-5-5-trie">
  <span class="lc-ico">🌳</span>
  <span class="lc-body"><span class="lc-title">Coding Interview Prep 5.4 — Trie: cây tiền tố và ô gợi ý tìm kiếm</span><span class="lc-sub">Ôn lại cấu trúc Trie đối chiếu cùng ước lượng RAM Top-K và khớp từ giữa chuỗi bằng Edge N-gram ở Bài 10.1.</span></span>
</a>
<a class="link-card" href="/courses/redis/learn?lessonSlug=rd-4-4-zset-thuc-te">
  <span class="lc-ico">🏆</span>
  <span class="lc-body"><span class="lc-title">Redis 4.4 — Sorted set trong thực tế: năm khuôn mẫu</span><span class="lc-sub">Ôn lại các lệnh ZSET cốt lõi được nâng cấp lên điểm ghép 53-bit bằng Lua, truy vấn Around-Me và dựng lại trọn mùa ở Bài 10.3.</span></span>
</a>
<a class="link-card" href="/courses/redis/learn?lessonSlug=rd-3-4-hyperloglog">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">Redis 3.4 — HyperLogLog: một tỷ mục duy nhất trong 12KB</span><span class="lc-sub">Ôn lại nền tảng HyperLogLog được đào sâu sang chuyển chế độ thưa–đặc, hợp nhất <code>PFMERGE</code> nhiều ngày và ranh giới sai số ở Bài 10.3.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "A catalog service writes to PostgreSQL and sends single HTTP calls to a Search Engine right inside the request handler. Transient errors leave zombie deleted rows, Bulk API HTTP 200 responses silently drop items, and an in-place reindex breaks live search. Which architecture fixes all three?|||Một dịch vụ danh mục ghi vào PostgreSQL rồi gọi HTTP lẻ tới Search Engine ngay trong request handler. Lỗi mạng tạm để sót xác sống bản ghi đã xoá, phản hồi HTTP 200 của Bulk API làm rớt âm thầm vài mục, còn reindex tại chỗ làm đứt tìm kiếm đang chạy. Kiến trúc nào sửa đúng cả ba?",
            "options": [
              "Commit data + search_outbox in one ACID tx and run an atomic Alias Swap v1 -> v2 after backfill, but treat Bulk API HTTP 200 as complete batch success without inspecting items[] and keep default 60 s index.gc_deletes without soft-deletes.|||Commit dữ liệu + search_outbox trong một giao dịch ACID và tráo Alias Swap v1 -> v2 nguyên tử sau nạp bù, nhưng coi HTTP 200 của Bulk API là xong trọn lô không duyệt items[] và giữ mặc định index.gc_deletes 60 giây không xoá mềm.",
              "Commit data + search_outbox in one ACID tx (or WAL CDC), inspect Bulk items[] on HTTP 200 (retry 429/503, 409 done, DLQ 400), guard writes with monotonic external_gte + gc_deletes/soft-delete, and build v2 with safe tail catch-up before Alias Swap.|||Commit dữ liệu + search_outbox trong một giao dịch ACID (hoặc WAL CDC), duyệt Bulk items[] dù HTTP 200 (retry 429/503, 409 xong, DLQ 400), chặn ghi ngược bằng external_gte + gc_deletes/xoá mềm, và dựng v2 đuổi đuôi an toàn trước Alias Swap.",
              "Commit data + search_outbox in one ACID tx, inspect Bulk API items[], and guard writes with external_gte + soft-deletes, but pin the v2 backfill watermark strictly to MAX(event_id) despite PostgreSQL IDENTITY commit gaps and stop v1 writes right after swapping the alias.|||Commit dữ liệu + search_outbox trong một giao dịch ACID, duyệt items[] của Bulk API và chặn ghi ngược bằng external_gte + xoá mềm, nhưng chốt cứng mốc nạp bù v2 tại MAX(event_id) bất chấp khoảng trống commit IDENTITY của PostgreSQL và ngắt ghi v1 ngay sau khi tráo bí danh.",
              "Commit data + search_outbox in one ACID tx and inspect Bulk API items[] (retrying 429/503 and sending 400 to DLQ), but skip external_gte document version checks (relying on worker retry order) and flip the read alias to v2 before historical backfill completes.|||Commit dữ liệu + search_outbox trong một giao dịch ACID và duyệt items[] của Bulk API (retry 429/503, đẩy 400 vào DLQ), nhưng bỏ kiểm tra version external_gte (tin vào thứ tự retry của worker) và đổi bí danh đọc sang v2 trước khi nạp bù dữ liệu cũ xong."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "(1) Why B is right: Outbox/WAL CDC captures every committed DB change atomically; inspecting Bulk items[] catches partial failures hidden behind HTTP 200 (retry 429/503, stop on 409, send 400 to DLQ); monotonic external_gte + tuned index.gc_deletes (or soft-delete) stops late packets from reviving deleted zombies; and safe tail catch-up + atomic Alias Swap achieves 0 ms downtime.\n(2) Why A and C fail: A uses Outbox and Alias Swap, but trusting HTTP 200 silently drops failed items and default 60 s gc_deletes lets delayed updates resurrect deleted rows. C misses uncommitted lower IDENTITY IDs during backfill and loses instant rollback by stopping v1 dual-write too early.\n(3) Review: Lesson 10.1 (/courses/system-design/learn?lessonSlug=sysd-10-1-tim-kiem).|||(1) Vì sao B đúng: Outbox/WAL CDC ghi nhận nguyên tử mọi thay đổi đã commit; duyệt items[] bắt được lỗi từng mục ẩn sau HTTP 200 (retry 429/503, coi 409 xong, đẩy 400 sang DLQ); version đơn điệu external_gte kèm tăng index.gc_deletes (hoặc xoá mềm) chặn gói trễ hồi sinh xác sống; còn đuổi đuôi an toàn + Alias Swap đạt 0 ms downtime.\n(2) Vì sao A và C sai: A có Outbox và Alias Swap nhưng tin HTTP 200 nên rớt mục âm thầm, lại giữ gc_deletes 60 giây nên dễ hồi sinh bản ghi đã xoá. C chốt cứng MAX(event_id) nên bỏ sót giao dịch IDENTITY commit trễ và ngắt ghi v1 sớm làm mất đường rollback.\n(3) Bài cần ôn: Bài 10.1 (/courses/system-design/learn?lessonSlug=sysd-10-1-tim-kiem)."
          },
          {
            "question": "A Vietnamese-English typeahead box fires an API call on every keystroke, uses an in-memory Trie that returns zero hits for mid-string tokens like 'dht22' or 'hien so', and accepts raw '*may*' wildcards from clients. Which redesign fixes all three?|||Ô gợi ý gõ tiếng Việt-Anh gửi API ở từng phím bấm, dùng cây Trie trong RAM nên trả 0 kết quả khi gõ từ giữa chuỗi như 'dht22' hay 'hien so', và cho phép client gửi trực tiếp ký tự đại diện '*may*'. Thiết kế lại nào xử lý đúng cả ba?",
            "options": [
              "Add debounce + AbortController, switch to Edge N-gram, and enforce input guards + server-side tenant ACL, but strip Vietnamese accents before creating Redis cache keys so accented/unaccented share one bucket and cap each posting list to top-5 before multi-word AND.|||Thêm debounce + AbortController, đổi sang Edge N-gram và đặt chốt input + ACL phía server, nhưng xoá hết dấu tiếng Việt trước khi tạo khoá cache Redis để dùng chung một ô và cắt trần mỗi danh sách posting còn top-5 trước khi giao AND nhiều từ.",
              "Add debounce + AbortController + NFC-lowercase prefix cache and reject leading wildcards with server-side tenant ACL, but keep a prefix Trie for 3+ char words and fall back to PostgreSQL pg_trgm ILIKE '%ab%' on 2-char inputs plus unaccent() directly in GENERATED STORED.|||Thêm debounce + AbortController + cache tiền tố NFC chữ thường và cấm wildcard đầu chuỗi kèm ACL phía server, nhưng vẫn giữ Trie tiền tố cho từ >= 3 ký tự và rẽ sang PostgreSQL pg_trgm ILIKE '%ab%' cho chuỗi 2 ký tự kèm gọi thẳng unaccent() trong GENERATED STORED.",
              "Add 250 ms debounce and Edge N-gram keeping full posting lists before AND plus 1-edit fuzzy fallback, but omit AbortController on in-flight requests, allow '*wildcard*' queries under 64 chars, and filter tenant permissions only after pulling top-5 cached items.|||Thêm debounce 250 ms và Edge N-gram giữ đủ danh sách posting trước AND kèm fuzzy 1 lỗi, nhưng bỏ AbortController cho request đang bay, cho phép truy vấn '*wildcard*' ngắn hơn 64 ký tự, và chỉ lọc quyền theo trường sau khi lấy top-5 mục từ cache.",
              "Add debounce + AbortController + NFC-lowercase cache (preserving accents for Two-Field Boost), use Edge N-gram with full postings before AND (+ 1-edit fuzzy) for mid-string/multi-word hits, and enforce input guards (min 2 chars, reject wildcards, clamp 64) plus server-side tenant ACL.|||Thêm debounce + AbortController + cache NFC chữ thường (giữ dấu cho Two-Field Boost), dùng Edge N-gram đủ posting trước AND (+ fuzzy 1 lỗi) cho từ giữa chuỗi, và đặt chốt input (tối thiểu 2 ký tự, cấm wildcard, cắt 64) kèm ACL phía server."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "(1) Why D is right: Debounce + AbortController + prefix cache cuts keystroke QPS while avoiding out-of-order UI flashes; keeping NFC accents in cache keys preserves Two-Field Boost (exact accents rank above unaccented hits); Edge N-gram with full postings before AND matches mid-string tokens ('dht22', 'hien so') that a prefix Trie misses; and input guards + server-side ACL stop wildcard Query-of-Death and tenant leaks.\n(2) Why A and B fail: A looks close, but stripping accents in cache keys breaks Two-Field Boost and capping postings before AND drops valid multi-word intersections. B hits both PostgreSQL pg_trgm traps: 2-char '%ab%' extracts zero trigrams, and unaccent() is STABLE (not IMMUTABLE) so GENERATED STORED fails.\n(3) Review: Lesson 10.1 (/courses/system-design/learn?lessonSlug=sysd-10-1-tim-kiem).|||(1) Vì sao D đúng: Debounce + AbortController + cache tiền tố cắt mạnh QPS phím gõ và tránh kết quả về ngược thứ tự; giữ dấu NFC trong khoá cache bảo toàn Two-Field Boost (ưu tiên gõ đúng dấu); Edge N-gram giữ đủ posting trước phép giao AND bắt được từ giữa chuỗi ('dht22', 'hien so') nơi Trie trả 0; còn chốt input + ACL phía server chặn wildcard gây treo và rò rỉ đa trường.\n(2) Vì sao A và B sai: A rất gần đúng nhưng bỏ dấu khoá cache làm hỏng Two-Field Boost, còn cắt trần posting trước AND làm rơi kết quả nhiều từ. B vướng cả hai bẫy pg_trgm: chuỗi 2 ký tự '%ab%' trích 0 trigram, và unaccent() là STABLE (không IMMUTABLE) nên không đưa thẳng vào GENERATED STORED được.\n(3) Bài cần ôn: Bài 10.1 (/courses/system-design/learn?lessonSlug=sysd-10-1-tim-kiem)."
          },
          {
            "question": "A course platform re-embeds its entire catalog nightly, swaps new offline recommendations live without validation, and stores only Top-5 precomputed neighbors — leaving active learners with 2/5 cards after filtering completed lessons and newly published lessons with zero recommendations. Which pipeline fixes all four?|||Một nền tảng học trực tuyến gọi API nhúng lại toàn bộ kho mỗi đêm, lật thẳng bảng gợi ý mới ra production không qua kiểm định, và chỉ lưu sẵn Top-5 bài tương tự — khiến học viên chăm chỉ chỉ còn 2/5 thẻ sau khi lọc bài đã học còn bài mới đăng bị trắng gợi ý. Pipeline nào sửa đúng cả bốn?",
            "options": [
              "Precompute Top-30 offline with Content-Hash Gating (re-embed only changed docs), enforce a Quality Gate (coverage, archived=0, warm_co_cov, spread) before atomic serving_pointer swap, over-fetch Top-15 online with real-time exclusions + MAX_PER_COURSE, and embed new items nearline for vector Cold-Start.|||Tính trước Top-30 offline kèm Content-Hash Gating (chỉ nhúng bài đổi nội dung), qua Quality Gate (coverage, archived=0, warm_co_cov, spread) trước khi lật nguyên tử serving_pointer, Over-fetch Top-15 online kèm lọc bài đã học + MAX_PER_COURSE, và nhúng lẻ bài mới nearline cho Cold-Start.",
              "Precompute Top-30 offline with Content-Hash Gating, over-fetch Top-15 online with real-time exclusions + MAX_PER_COURSE, and embed new items nearline for Cold-Start, but skip the Quality Gate and flip serving_pointer (or overwrite the live table) as soon as the nightly batch exits code 0.|||Tính trước Top-30 offline kèm Content-Hash Gating, đọc dư Over-fetch Top-15 online có lọc bài đã học + MAX_PER_COURSE và nhúng lẻ bài mới nearline cho Cold-Start, nhưng bỏ cổng Quality Gate và lật thẳng serving_pointer (hoặc ghi đè bảng sống) ngay khi batch đêm thoát mã 0.",
              "Enforce a Quality Gate before atomic serving_pointer swap and embed new items nearline for Cold-Start, but store only Top-5 precomputed neighbors per item to cut storage and trigger the nightly full-catalog re-embed through a synchronous HTTP cron endpoint behind Cloudflare.|||Chạy cổng Quality Gate trước khi lật nguyên tử serving_pointer và nhúng lẻ bài mới nearline cho Cold-Start, nhưng chỉ lưu sẵn Top-5 hàng xóm mỗi bài để tiết kiệm đĩa và kích hoạt job nhúng lại toàn kho mỗi đêm qua một HTTP cron đồng bộ đi qua Cloudflare.",
              "Precompute Top-30 offline behind a Quality Gate and atomic serving_pointer swap, and over-fetch Top-15 online with real-time exclusions + MAX_PER_COURSE, but disable Content-Hash Gating (re-embedding the whole catalog nightly for freshness) and wait for the nightly batch to serve newly published lessons.|||Tính trước Top-30 offline có Quality Gate và lật nguyên tử serving_pointer, đồng thời đọc dư Over-fetch Top-15 online kèm lọc bài đã học + MAX_PER_COURSE, nhưng tắt Content-Hash Gating (nhúng lại toàn kho mỗi đêm cho mới) và chờ tới batch đêm kế tiếp mới gợi ý cho bài mới đăng."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "(1) Why A is right: Precomputing Top-30 offline moves heavy similarity math off the hot path — at 2M DAU / 1M items on the same 347.2 req/s origin rate (after 70% cache), brute-force needs ~1,066,667 MFLOP/s (3,555,555.6 MFLOP/s at 1,157.4 req/s peak before cache) vs ~10,417 filter ops/s precomputed (an order-of-magnitude contrast across different units). Content-Hash Gating re-embeds only changed docs, Quality Gate blocks bad builds before atomic swap, Over-fetch Top-15 + MAX_PER_COURSE prevents Top-5 starvation, and nearline embedding covers Item Cold-Start immediately.\n(2) Why B and D fail: B exits code 0 even on a broken/empty build and swaps bad data live without a Quality Gate. D still wastes nightly embedding budget without Content-Hash Gating and leaves newly published lessons empty until the next night.\n(3) Review: Lesson 10.2 (/courses/system-design/learn?lessonSlug=sysd-10-2-goi-y).|||(1) Vì sao A đúng: Tính trước Top-30 offline đẩy tính toán nặng khỏi đường nóng — ở 2M DAU / 1M mục trên cùng cơ sở 347,2 req/s về gốc (sau cache 70%), quét thô cần khoảng 1.066.667 MFLOP/s (3.555.555,6 MFLOP/s ở đỉnh 1.157,4 req/s chưa qua cache) so với khoảng 10.417 phép lọc/s khi tính trước (so bậc độ lớn giữa hai đơn vị khác nhau). Content-Hash Gating chỉ nhúng bài đổi nội dung, Quality Gate chặn bản lỗi trước khi tráo nguyên tử, Over-fetch Top-15 + MAX_PER_COURSE giữ đủ 5/5 thẻ sau khi lọc, còn nhúng nearline giải quyết ngay Item Cold-Start.\n(2) Vì sao B và D sai: B bỏ Quality Gate nên một batch lỗi thoát mã 0 vẫn lật dữ liệu hỏng lên production. D tắt Content-Hash nên vẫn tốn tiền nhúng lại toàn kho mỗi đêm và để bài mới đăng trắng gợi ý tới hôm sau.\n(3) Bài cần ôn: Bài 10.2 (/courses/system-design/learn?lessonSlug=sysd-10-2-goi-y)."
          },
          {
            "question": "In a multi-tenant learning platform, 90 click-bots push a spam course into co-occurrence recommendations, full-precision vectors squeeze VPS RAM, and global ANN retrieval followed by WHERE tenant_id='uni_42' starves a small university (<2% of docs) down to empty results. Which design fixes all three?|||Trên nền tảng học đa trường, 90 bot bấm nhanh đẩy một khoá rác vào danh sách gợi ý đồng xuất hiện, vector độ chính xác đầy đủ bóp nghẹt RAM VPS, còn chạy ANN toàn cục rồi mới lọc WHERE tenant_id='uni_42' khiến một trường nhỏ (<2% tài liệu) bị đói sạch kết quả. Thiết kế nào sửa đúng cả ba?",
            "options": [
              "Filter short clicks with server-tracked dwell >= 60 s and shrinkage, switch to halfvec(1536) on a halfvec_cosine_ops HNSW index queried with L2 <->, and keep global Post-Filter while raising SQL LIMIT from 5 to 20 without changing hnsw.ef_search or enabling iterative_scan.|||Lọc cú bấm ngắn bằng dwell >= 60 s đo phía server và shrinkage, đổi sang halfvec(1536) trên chỉ mục HNSW halfvec_cosine_ops nhưng truy vấn bằng toán tử L2 <->, và giữ Post-Filter toàn cục rồi chỉ tăng SQL LIMIT từ 5 lên 20 mà không đổi hnsw.ef_search hay bật iterative_scan.",
              "Switch to pgvector halfvec(1536) with HNSW halfvec_cosine_ops matching <=> and replace Post-Filter with tenant_id Pre-Filter (eliminating starvation and leaks), but skip shrinkage and MIN_SUPPORT by trusting a client-reported dwell timer alone to stop coordinated click-bots.|||Đổi sang pgvector halfvec(1536) có HNSW halfvec_cosine_ops khớp <=> và thay Post-Filter bằng Pre-Filter theo tenant_id (hết đói và 0 rò rỉ), nhưng bỏ shrinkage cùng MIN_SUPPORT và chỉ tin đồng hồ dwell do trình duyệt gửi lên để chặn bot bấm có tổ chức.",
              "Apply 3-layer anti-shilling (server dwell >= 60 s + rate/cluster guards, shrinkage pw/(pw+5), MIN_SUPPORT), use halfvec(1536) with HNSW halfvec_cosine_ops matching <=>, and switch to Pre-Filter (tenant_id index for small tenants, partial HNSW / LIST partitions, or iterative_scan within max_scan_tuples).|||Áp phòng thủ shilling 3 lớp (dwell >= 60 s phía server + chống cụm, shrinkage pw/(pw+5), MIN_SUPPORT), dùng halfvec(1536) với HNSW halfvec_cosine_ops khớp <=>, và đổi sang Pre-Filter (index tenant_id cho trường nhỏ, partial HNSW / LIST partition, hoặc iterative_scan trong max_scan_tuples).",
              "Apply 3-layer anti-shilling (server dwell >= 60 s, shrinkage, MIN_SUPPORT) and switch to halfvec(1536) with <=>, but keep global Post-Filter assuming pgvector turns on hnsw.iterative_scan automatically with no scan cap, and set IVF nprobe=1 everywhere to keep latency minimal.|||Áp phòng thủ shilling 3 lớp (dwell >= 60 s phía server, shrinkage, MIN_SUPPORT) và đổi sang halfvec(1536) khớp <=>, nhưng giữ Post-Filter toàn cục vì cho rằng pgvector tự bật sẵn hnsw.iterative_scan không giới hạn quét, đồng thời ép IVF nprobe=1 ở mọi nơi cho độ trễ thấp nhất."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "(1) Why C is right: 3-layer anti-shilling (server-tracked dwell >= 60 s + rate/cluster limits, shrinkage pw/(pw+5), MIN_SUPPORT) removes click-bot spam; halfvec(1536) halves vector and HNSW RAM vs float32 while matching halfvec_cosine_ops with <=> keeps the HNSW index active; and Pre-Filter scopes by tenant_id before ANN so a <2% small tenant never starves or leaks data.\n(2) Why A and D fail: In A, mismatched <-> on a cosine index falls back silently to Seq Scan, and raising SQL LIMIT does not expand HNSW's default 40-candidate pool (ef_search). In D, hnsw.iterative_scan defaults to off (and is bounded by max_scan_tuples), while nprobe=1 hurts Recall@10.\n(3) Review: Lesson 10.2 (/courses/system-design/learn?lessonSlug=sysd-10-2-goi-y).|||(1) Vì sao C đúng: Phòng thủ 3 lớp (dwell >= 60 s đo phía server + chống cụm, shrinkage pw/(pw+5), MIN_SUPPORT) gạt sạch bot shilling; halfvec(1536) giảm một nửa RAM vector và HNSW so với float32 còn khớp halfvec_cosine_ops với <=> giúp chỉ mục hoạt động thật; và Pre-Filter khoanh đúng tenant_id trước ANN nên trường nhỏ <2% không bị đói hay rò rỉ.\n(2) Vì sao A và D sai: Ở A, toán tử <-> lệch lớp cosine rơi âm thầm về Seq Scan, còn chỉ tăng SQL LIMIT không nới được tập 40 ứng viên mặc định của HNSW (ef_search). Ở D, hnsw.iterative_scan mặc định tắt (và bị chặn bởi max_scan_tuples), còn ép nprobe=1 làm tụt Recall@10.\n(3) Bài cần ôn: Bài 10.2 (/courses/system-design/learn?lessonSlug=sysd-10-2-goi-y)."
          },
          {
            "question": "On a Redis Sorted Set leaderboard, two tied students sort backwards alphabetically ('sv_minh' beats earlier 'sv_an'), Redis Cluster throws CROSSSLOT when updating ZSET + Hash together, and after a FLUSHALL rebuild the next +10 XP resets 'sv_khanh' down to 10. Which fix is right?|||Trên bảng xếp hạng Redis Sorted Set, hai sinh viên bằng điểm bị xếp ngược theo bảng chữ cái ('sv_minh' thắng 'sv_an' đạt sớm hơn), Redis Cluster báo lỗi CROSSSLOT khi cập nhật ZSET + Hash cùng lúc, và sau khi dựng lại sau FLUSHALL thì lượt +10 XP kế tiếp kéo 'sv_khanh' tụt về 10. Cách sửa nào đúng?",
            "options": [
              "Encode 53-bit composite score points * TIME_SCALE + clamp(seasonEnd - nowSec, 0, TIME_SCALE - 1) <= 2^53 - 1 (TIME_SCALE > season length) in 1-RTT Lua sharing one Cluster hash tag ({lb:weekly:...} + :pts), fetch profiles via HMGET, and rebuild BOTH ZSET and :pts with WHERE season_key = $1.|||Mã hoá điểm ghép 53-bit points * TIME_SCALE + clamp(seasonEnd - nowSec, 0, TIME_SCALE - 1) <= 2^53 - 1 (TIME_SCALE > độ dài mùa) trong Lua 1 RTT chung hash tag ({lb:weekly:...} + :pts), ghép hồ sơ HMGET, và rebuild CẢ ZSET lẫn :pts theo WHERE season_key = $1.",
              "Update composite scores with ZINCRBY (adding delta * TIME_SCALE + timeBonus on each award), share one Cluster hash tag across ZSET and :pts with HMGET profile hydration, and rebuild only the ZSET after FLUSHALL because Hash :pts repopulates itself lazily on the next XP award.|||Cập nhật điểm ghép bằng ZINCRBY (cộng delta * TIME_SCALE + timeBonus ở mỗi lần thưởng), dùng chung một hash tag Cluster cho ZSET và :pts kèm ghép hồ sơ HMGET, và sau FLUSHALL chỉ cần rebuild ZSET vì Hash :pts sẽ tự nạp lại ở lần cộng điểm tiếp theo.",
              "Use a 1-RTT Lua 53-bit composite score with one Cluster hash tag + HMGET and rebuild BOTH ZSET and :pts from PostgreSQL score_events after FLUSHALL, but omit WHERE season_key = $1 during rebuild and reuse TIME_SCALE = 1,000,000 (~11.6 days) for a 30-day monthly leaderboard.|||Dùng Lua 1 RTT tính điểm ghép 53-bit chung hash tag Cluster + HMGET và rebuild CẢ ZSET lẫn :pts từ bảng score_events sau FLUSHALL, nhưng bỏ lọc WHERE season_key = $1 lúc rebuild và dùng lại TIME_SCALE = 1.000.000 (~11,6 ngày) cho bảng xếp hạng tháng 30 ngày.",
              "Rebuild BOTH ZSET and :pts filtered by WHERE season_key = $1 from PostgreSQL score_events and hydrate profiles via HMGET, but update the weekly and school leaderboards inside one multi-key Lua script across different hash tags and pack a 64-bit millisecond timestamp into the float64 ZSET score.|||Rebuild CẢ ZSET lẫn :pts lọc đúng WHERE season_key = $1 từ bảng score_events và ghép hồ sơ qua HMGET, nhưng cập nhật chung bảng tuần và bảng trường trong một script Lua khác hash tag rồi nhét thẳng mốc mili-giây 64-bit vào điểm số thực float64 của ZSET."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "(1) Why A is right: 1-RTT Lua computes points * TIME_SCALE + clamp(seasonEnd - nowSec, 0, TIME_SCALE - 1) <= 2^53 - 1. Clamping to [0, TIME_SCALE - 1] keeps time out of points, and TIME_SCALE must exceed the season length in seconds (demo 1,000,000 ~ 11.6 days fits a weekly board: at 1,500 XP, sv_an at 500,000 s left gets 1,500,500,000 vs sv_minh 2 h later at 492,800 s left getting 1,500,492,800, so sv_an ranks #1). One Cluster hash tag prevents CROSSSLOT, and rebuilding BOTH ZSET and :pts by WHERE season_key = $1 fixes the 850 -> 10 reset.\n(2) Why B and C fail: B stacks stale time bonuses via ZINCRBY and skips :pts rebuild (HINCRBY restarts at 0). C omits season_key (mixing old seasons) and reuses TIME_SCALE = 1,000,000 (~11.6 days) on a 30-day board (~2.59M s), clamping early weeks to the same ceiling.\n(3) Review: Lesson 10.3 (/courses/system-design/learn?lessonSlug=sysd-10-3-bang-xep-hang).|||(1) Vì sao A đúng: Lua 1 RTT tính points * TIME_SCALE + clamp(seasonEnd - nowSec, 0, TIME_SCALE - 1) <= 2^53 - 1. Kẹp trong [0, TIME_SCALE - 1] giữ thời gian không tràn sang hàng điểm, và TIME_SCALE phải lớn hơn độ dài mùa tính bằng giây (demo 1.000.000 ~ 11,6 ngày đủ cho bảng tuần: cùng 1.500 XP, sv_an còn 500.000 s ra 1.500.500.000 thắng sv_minh muộn hơn 2 giờ ở 1.500.492.800). Chung hash tag Cluster tránh CROSSSLOT, còn rebuild CẢ ZSET lẫn :pts theo WHERE season_key = $1 chặn lỗi tụt 850 về 10.\n(2) Vì sao B và C sai: B dùng ZINCRBY cộng chồng bonus cũ và quên dựng :pts (HINCRBY cộng từ 0). C bỏ lọc season_key (trộn mùa cũ) và dùng TIME_SCALE = 1.000.000 (~11,6 ngày) cho bảng tháng 30 ngày (~2,59 triệu giây), khiến các tuần đầu cùng bị kẹp trần.\n(3) Bài cần ôn: Bài 10.3 (/courses/system-design/learn?lessonSlug=sysd-10-3-bang-xep-hang)."
          },
          {
            "question": "A video platform stores daily unique viewers in Redis SETs (consuming gigabytes of RAM), sums 3 daily counts naively (overcounting returning viewers), and also plans to use HyperLogLog to check whether a user already unlocked a paid lesson and bill per-view creator payouts. Which decision is sound?|||Một nền tảng video lưu người xem duy nhất hằng ngày bằng Redis SET (ngốn hàng GB RAM), cộng thô 3 con số từng ngày (đếm trùng người quay lại), và còn định dùng HyperLogLog để kiểm tra người dùng đã mở khoá bài trả phí chưa lẫn tính tiền trả tác giả theo lượt xem. Quyết định nào đúng?",
            "options": [
              "Replace daily SETs with HyperLogLog + PFMERGE across both unique-view analytics and per-view creator payout billing, treat 0.81% as a strict worst-case error ceiling, and inspect the PFADD return value to verify whether a specific user already unlocked a paid lesson.|||Thay SET hằng ngày bằng HyperLogLog + PFMERGE cho cả thống kê người xem duy nhất lẫn tính tiền trả tác giả theo lượt xem, coi 0,81% là trần sai số cứng tối đa, và đọc giá trị trả về của PFADD để kiểm tra một người cụ thể đã mở khoá bài trả phí hay chưa.",
              "Use HyperLogLog for daily unique-viewer analytics and keep exact PostgreSQL records for creator billing and paid-lesson membership, but compute 3-day and 7-day unique totals by summing each day's PFCOUNT output because HyperLogLog keys cannot be merged without double-counting.|||Dùng HyperLogLog cho thống kê người xem hằng ngày và giữ bản ghi PostgreSQL chính xác cho tính tiền lẫn kiểm quyền bài trả phí, nhưng tính tổng 3 ngày và 7 ngày bằng cách cộng thô PFCOUNT từng ngày vì khoá HyperLogLog không thể gộp mà không đếm trùng.",
              "Use Redis HyperLogLog (auto sparse -> dense ~14 KB MEMORY USAGE) with PFMERGE (shared hash tag) for multi-day unique-viewer analytics, treat 0.81% as standard error (~68%/~95% bands), and keep exact PostgreSQL/SET records for billing, quotas, and membership checks.|||Dùng Redis HyperLogLog (tự thưa -> đặc ~14 KB MEMORY USAGE) kèm PFMERGE (chung hash tag) cho thống kê người xem nhiều ngày, hiểu 0,81% là sai số chuẩn (dải ~68%/~95%), và giữ kho chính xác PostgreSQL/SET cho tính tiền, hạn mức và kiểm quyền thành viên.",
              "Use HyperLogLog + PFMERGE across arbitrary untagged Redis Cluster keys for multi-day analytics, enforce strict per-user free-tier view quotas via HyperLogLog (assuming <= 0.81% is accurate enough for quotas), and reserve PostgreSQL exclusively for creator payout billing.|||Dùng HyperLogLog + PFMERGE qua các khoá Redis Cluster bất kỳ không cần hash tag cho thống kê nhiều ngày, ép hạn mức lượt xem gói miễn phí theo từng người bằng HyperLogLog (cho rằng <= 0,81% đủ chuẩn cho hạn mức), và chỉ giữ PostgreSQL riêng cho tính tiền tác giả."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "(1) Why C is right: HyperLogLog auto-scales from sparse to dense (~12 KB payload / ~14 KB MEMORY USAGE), merges multi-day keys losslessly via PFMERGE (taking per-register max under one Cluster hash tag), has a 0.81% standard error (~68% within +/-0.81%, ~95% within +/-1.62% — NOT a hard cap), and must be paired with exact PostgreSQL/SET records for money, quotas, and membership.\n(2) Why A and B fail: A misuses HLL for payouts and membership (PFADD only tells if a register changed, never reliable membership) and mistakes standard error for a hard cap. B keeps exact billing but sums daily PFCOUNT values, which still overcounts returning viewers across days.\n(3) Review: Lesson 10.3 (/courses/system-design/learn?lessonSlug=sysd-10-3-bang-xep-hang).|||(1) Vì sao C đúng: HyperLogLog tự chuyển thưa sang đặc (~12 KB payload / ~14 KB MEMORY USAGE), hợp nhất nhiều ngày không đếm trùng qua PFMERGE (lấy max từng thanh ghi, chung hash tag trên Cluster), có sai số chuẩn 0,81% (~68% trong ±0,81%, ~95% trong ±1,62% — KHÔNG phải trần cứng), và phải tách riêng kho PostgreSQL/SET chính xác cho tiền, hạn mức và kiểm quyền.\n(2) Vì sao A và B sai: A mang HLL đi trả tiền và kiểm thành viên (PFADD chỉ báo thanh ghi có đổi không, không kiểm được ai đã mua) đồng thời nhầm sai số chuẩn là trần cứng. B giữ đúng phần tính tiền nhưng cộng thô PFCOUNT từng ngày nên vẫn đếm trùng người quay lại.\n(3) Bài cần ôn: Bài 10.3 (/courses/system-design/learn?lessonSlug=sysd-10-3-bang-xep-hang)."
          },
          {
            "question": "A view-counter service runs HGETALL + DEL in Redis every 5 s (dropping views arriving mid-flush), double-counts views when a worker crashes after DB COMMIT before deleting the flushed key, and counts 200 rapid F5 refreshes from one bot. Which counter pipeline fixes all three?|||Một dịch vụ đếm lượt xem chạy HGETALL rồi DEL trong Redis mỗi 5 giây (làm rơi lượt xem đến đúng lúc xả), cộng đôi số liệu mỗi khi worker sập sau DB COMMIT nhưng trước khi xoá khoá Redis, và đếm đủ 200 lần bấm F5 liên tiếp từ một bot. Đường ống bộ đếm nào sửa đúng cả ba?",
            "options": [
              "Gate F5 bursts with Redis SET NX EX and flush via atomic Double-Buffer RENAME (randomUUID(), catching ERR no such key, recovering orphans via SCAN), but commit the bulk UPSERT first and record batch_id into flush_batches in a separate second DB query right before DEL.|||Chặn bão F5 bằng Redis SET NX EX và xả lô qua Double-Buffer RENAME nguyên tử (randomUUID(), bắt ERR no such key, hồi phục khoá sót bằng SCAN), nhưng commit bulk UPSERT trước rồi mới ghi batch_id vào bảng flush_batches ở câu lệnh DB thứ hai ngay trước khi DEL.",
              "Gate F5 bursts with SET NX EX, flush via atomic Double-Buffer RENAME views:{buf}:active -> views:{buf}:flushing:<uuid> (randomUUID(), catch ERR no such key, recover orphans via SCAN), and commit bulk UPSERT + flush_batches(batch_id PK) in one ACID tx before DEL (shard {buf:0..N} if hot).|||Chặn F5 bằng SET NX EX, xả lô bằng Double-Buffer RENAME nguyên tử views:{buf}:active -> views:{buf}:flushing:<uuid> (randomUUID(), bắt ERR no such key, hồi phục khoá sót qua SCAN), và commit bulk UPSERT + flush_batches(batch_id PK) trong 1 TX ACID trước DEL (chia {buf:0..N} khi nóng).",
              "Gate F5 bursts with Redis SET NX EX and commit bulk UPSERT + flush_batches(batch_id PK) inside one ACID tx after atomic RENAME, but name flushing keys sequentially (batch-001, batch-002) resetting to 1 on every worker restart and scan leftover keys at startup with KEYS *.|||Chặn F5 bằng Redis SET NX EX và commit bulk UPSERT + flush_batches(batch_id PK) trong một giao dịch ACID sau RENAME nguyên tử, nhưng đặt tên khoá xả tuần tự (batch-001, batch-002) đếm lại từ 1 mỗi lần worker khởi động lại và tìm khoá sót lúc khởi động bằng KEYS *.",
              "Gate F5 bursts with Redis SET NX EX and insert batch_id into flush_batches inside the bulk UPSERT transaction, but keep HGETALL + DEL inside a Redis pipeline instead of RENAME and guarantee at most 5 s data loss with Redis persistence off even if the worker hangs 10 minutes.|||Chặn F5 bằng Redis SET NX EX và ghi batch_id vào flush_batches trong cùng giao dịch bulk UPSERT, nhưng giữ HGETALL + DEL trong Redis pipeline thay vì RENAME và cam kết mất tối đa 5 giây lượt xem khi tắt persistence ngay cả lúc worker bị treo 10 phút."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "(1) Why B is right: SET NX EX drops rapid F5 bursts before incrementing; atomic Double-Buffer RENAME swaps active -> flushing:<uuid> with zero lost views (randomUUID() prevents ID reuse, catching ERR no such key handles idle intervals, SCAN recovers crashed leftovers without blocking Redis); and writing flush_batches(batch_id PK) inside the SAME ACID transaction as the bulk UPSERT makes crash-after-COMMIT retries idempotent.\n(2) Why A and C fail: A writes batch_id outside the UPSERT transaction — a crash between the two queries leaves views added without a batch_id record, so retry double-counts them. C resets sequential IDs to batch-001 after restart (colliding with past batches and dropping new views) and blocks Redis with KEYS *.\n(3) Review: Lesson 10.3 (/courses/system-design/learn?lessonSlug=sysd-10-3-bang-xep-hang).|||(1) Vì sao B đúng: SET NX EX chặn bão F5 trước khi cộng; Double-Buffer RENAME nguyên tử đổi active -> flushing:<uuid> không rơi lượt xem nào (randomUUID() tránh trùng mã, bắt ERR no such key khi rảnh, SCAN hồi phục khoá sót không chặn Redis); và ghi flush_batches(batch_id PK) trong CÙNG giao dịch ACID với bulk UPSERT giúp thử lại sau sập hoàn toàn luỹ đẳng.\n(2) Vì sao A và C sai: A ghi batch_id ở câu lệnh riêng ngoài giao dịch UPSERT — nếu sập giữa hai lệnh, lượt xem đã cộng nhưng chưa có dấu batch_id nên retry sẽ cộng đôi. C đánh số lại từ batch-001 sau restart (trùng lô cũ nên bỏ qua và mất lượt xem mới) và dùng KEYS * khoá cứng Redis.\n(3) Bài cần ôn: Bài 10.3 (/courses/system-design/learn?lessonSlug=sysd-10-3-bang-xep-hang)."
          },
          {
            "question": "You are designing search, 'similar lessons', and weekly leaderboards for cuongthai.com / EduHive on one 6 GB RAM VPS (~5,000 DAU), with a growth path toward 120,000+ DAU like SkillArena. Which architecture and operational safeguards match the numbers?|||Bạn thiết kế tìm kiếm, 'bài học tương tự' và bảng xếp hạng tuần cho cuongthai.com / EduHive trên một VPS 6 GB RAM (~5.000 DAU), có lộ trình mở rộng tới 120.000+ DAU như SkillArena. Kiến trúc và hàng rào vận hành nào khớp đúng con số?",
            "options": [
              "Start on day one with a 3-node managed HA Elasticsearch cluster ($720/mo), managed Vector DB ($950/mo), and sharded Redis Cluster ($900/mo) in a private VPC so you never migrate later, and keep nightly full-catalog AI re-embedding enabled by default without daily spend caps.|||Thuê ngay từ ngày đầu cụm Elasticsearch HA 3 node ($720/tháng), Vector DB chuyên dụng ($950/tháng) và Redis Cluster phân mảnh ($900/tháng) trong mạng nội bộ để sau khỏi chuyển đổi, và bật mặc định job AI nhúng lại toàn kho mỗi đêm không cần trần tiền theo ngày.",
              "Start with nightly Top-30 + pgvector halfvec (with Content-Hash Gating and AI spend caps) and Redis ZSET 53-bit + HLL + Double-Buffer, but run a single-node Elasticsearch JVM inside the same 6 GB VPS alongside Next.js/Express/PG and trigger full reindex synchronously via an admin HTTP route behind Cloudflare.|||Khởi đầu bằng Top-30 ban đêm + pgvector halfvec (có Content-Hash Gating và trần tiền AI) và Redis ZSET 53-bit + HLL + Double-Buffer, nhưng chạy luôn một node Elasticsearch JVM trên cùng VPS 6 GB chung với Next.js/Express/PG và gọi reindex toàn kho đồng bộ qua route admin đi qua Cloudflare.",
              "Start lean with PG FTS + pg_trgm, pgvector halfvec with global Post-Filter, and Redis ZSET 53-bit + HLL + Double-Buffer behind private ports, but skip Content-Hash Gating (re-embedding everything nightly) and run integration test resets against the shared Redis instance without an assertDisposableRedis guard.|||Khởi đầu gọn bằng PG FTS + pg_trgm, pgvector halfvec dùng Post-Filter toàn cục và Redis ZSET 53-bit + HLL + Double-Buffer sau cổng nội bộ, nhưng bỏ Content-Hash Gating (nhúng lại hết mỗi đêm) và chạy lệnh reset test tích hợp trên Redis dùng chung không có chốt assertDisposableRedis.",
              "Start lean with PG FTS + pg_trgm/Edge N-gram, nightly Top-30 + pgvector halfvec (Content-Hash, Quality Gate, Pre-Filter), and Redis ZSET 53-bit + HLL + Double-Buffer; keep port 9200 private, AI jobs OFF with spend caps, async reindex, guarded FLUSHALL, and split clusters later.|||Khởi đầu gọn với PG FTS + pg_trgm/Edge N-gram, Top-30 đêm + pgvector halfvec (Content-Hash, Quality Gate, Pre-Filter), Redis ZSET 53-bit + HLL + Double-Buffer; khoá cổng 9200, job AI TẮT kèm trần tiền, reindex nền, chốt FLUSHALL và chỉ tách cụm khi lớn."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "(1) Why D is right: At ~5,000 DAU on one 6 GB VPS, starting lean (~$15/mo per subsystem in the Chapter 10 models) fits RAM comfortably while keeping every safeguard intact (Content-Hash, Quality Gate, tenant Pre-Filter, private port 9200, background AI OFF by default with spend caps, async reindex avoiding Cloudflare's ~100-125 s HTTP 524, and guarded FLUSHALL).\n(2) Why B and C fail: B risks OOM on a 6 GB VPS by cramming a heavy JVM search node alongside Next.js/Express/PG (remember cuongthai.com's real RAM ceiling during parallel VPS builds) and hits Cloudflare 524 on synchronous reindex. C causes small-tenant Post-Filter starvation, wastes embedding spend, and risks wiping shared Redis during tests.\n(3) Review: Lessons 10.1-10.4 (/courses/system-design/learn?lessonSlug=sysd-10-4-lab).|||(1) Vì sao D đúng: Ở ~5.000 DAU trên 1 VPS 6 GB, khởi đầu gọn (~$15/tháng mỗi phân hệ trong mô hình Chương 10) vừa khít RAM mà vẫn giữ đủ mọi hàng rào vận hành (Content-Hash, Quality Gate, Pre-Filter đa trường, khoá kín cổng 9200, job AI nền mặc định TẮT kèm trần tiền, chạy reindex nền tránh lỗi Cloudflare 524 ~100-125 s, và chốt chặn FLUSHALL).\n(2) Vì sao B và C sai: B nhồi thêm một node JVM search nặng lên chung VPS 6 GB dễ OOM (nhắc giới hạn RAM thật của cuongthai.com khi build Docker song song trên VPS) và dính Cloudflare 524 khi reindex đồng bộ. C làm trường nhỏ đói kết quả do Post-Filter, tốn phí nhúng lại và dễ xoá nhầm Redis dùng chung lúc test.\n(3) Bài cần ôn: Các Bài 10.1-10.4 (/courses/system-design/learn?lessonSlug=sysd-10-4-lab)."
          }
        ]
      },
    },
  ],
};
