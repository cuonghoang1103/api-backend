/**
 * system-design — Chapter 6 — Case study: news feed and notifications / Chương 6 — Case study: news feed và thông báo
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-system-design/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-06T19:38. GIỮ slug + title chương (seeder neo bằng chúng).
 */
import G06_1 from './giang/sysd-06-1.mjs';
import G06_2 from './giang/sysd-06-2.mjs';
import G06_3 from './giang/sysd-06-3.mjs';
import G06_4 from './giang/sysd-06-4.mjs';
import G06_5 from './giang/sysd-06-5.mjs';

export default {
  title: "Chapter 6 — Case study: news feed and notifications|||Chương 6 — Case study: news feed và thông báo",
  description: "Nếu đã học api-design Ch11.3: fan-out ở mức ý tưởng — ở đây là fan-out lai, xếp hạng và hệ thông báo đa kênh.",
  lessons: [
    {
      title: "6.1 — Data model and the fan-out decision|||6.1 — Mô hình dữ liệu và quyết định fan-out",
      slug: "sysd-6-1-mo-hinh-feed",
      type: "LESSON",
      isFreePreview: true,
      description: "Thiết kế lược đồ CSDL quan hệ + đồ thị theo dõi + transactional outbox, định lượng phân phối đuôi dài và chọn ngưỡng fan-out lai cho bảng tin quy mô 10 triệu DAU (kèm xử lý người nổi tiếng triệu follower và chống rung lắc ngưỡng).",
      content: `
${G06_1}
<div class="ml-en">
<span class="eyebrow">Chapter 6 · Lesson 6.1 · Case study: news feed and notifications</span>
<h2>Data model and the fan-out decision: when to push, when to pull, and how to pick the hybrid threshold</h2>
<p class="lead">Saying "use hybrid fan-out with a 10,000-follower threshold" is an easy sentence to recite in a 45-minute interview — and a dangerous guess in production. Pick the wrong strategy or threshold and a single post from a <strong>5,000,000-follower celebrity</strong> stalls your worker queues for over a minute, burns millions of writes into dormant accounts, or forces every feed read to join hundreds of tables until PostgreSQL collapses. In Chapter 6, we design <strong>CampusPulse</strong> — the university, alumni, and tech-creator news feed inside <strong>LabFlow AI</strong> serving <strong>10 million DAU</strong>, <strong>5 million new posts/day</strong>, and <strong>500 million feed reads/day</strong> (a <strong>100:1 read-to-write ratio</strong>). In this opening lesson, you will model power-law follower skew and monthly infrastructure costs across seven threshold settings, build a real relational schema with two-sided indexes, idempotency, tombstones, and a transactional outbox in <code>node:sqlite</code>, and simulate queue head-of-line blocking, threshold hysteresis, and the super-fan ceiling.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/api-design/learn?lessonSlug=api-11-3-feed-chat">API &amp; System Design — 11.4 Interview: designing a news feed API</a>: the 45-minute interview walkthrough for a 100k-follower campus club app, basic REST routes, the dorm-mailbox analogy, an introductory Redis push/pull benchmark, and offset-vs-cursor pagination. This chapter does <strong>not</strong> repeat that interview script — instead, we go deep into production data modeling (two-sided social-graph indexes, partial indexes, blocks, transactional outbox), power-law capacity and cost modeling, million-follower celebrity failure modes, hysteresis-protected hybrid thresholds, and queue isolation.</p></div>

<p>The rest of Chapter 6 builds directly on the data model and fan-out boundary you establish here: storing timelines in Redis Sorted Sets, composite time+ID cursors, and inactive-user backfill (<a href="/courses/system-design/learn?lessonSlug=sysd-6-2-luu-feed">Lesson 6.2</a>), ranking from chronological order to scored feeds (<a href="/courses/system-design/learn?lessonSlug=sysd-6-3-xep-hang">Lesson 6.3</a>), and multi-channel notifications with deduplication and batching (<a href="/courses/system-design/learn?lessonSlug=sysd-6-4-thong-bao">Lesson 6.4</a>).</p>

<h3>1. Requirements, SLOs, and the power-law trap of CampusPulse</h3>

<p>Every social feed looks trivial on Day 1: a <code>posts</code> table, a <code>follows</code> table, and a <code>SELECT ... JOIN ... ORDER BY created_at DESC LIMIT 20</code>. That query works wonderfully on a single VPS for thousands of students. What breaks it at scale is not just volume — it is <strong>two simultaneous asymmetries</strong>: (1) people <em>read</em> feeds roughly <strong>100× more often</strong> than they <em>post</em>, and (2) follower counts follow a brutal <strong>power-law distribution</strong> where, in our CampusPulse workload below, 97% of posts come from authors with fewer than 10,000 followers while just 0.15% of posts come from mega-accounts above 250,000 followers (reaching hundreds of thousands to millions of followers).</p>

<p><strong>Everyday analogy:</strong> Imagine running a massive food festival serving 50 universities with hundreds of food stalls:</p>
<ul>
  <li><strong>Fan-out on Write (Push):</strong> Every time any stall cooks a dish, runners immediately box it up and place a copy onto the pre-assembled tray of every guest who follows that stall. Sitting down to eat is instant — your tray is already ready. The disaster strikes when a <strong>celebrity chef with 5,000,000 fans</strong> cooks one dish: every runner in the entire festival drops everything to pack 5,000,000 boxes for two straight hours, starving all other tables — and 65% of those boxes sit untouched because those guests did not even come to the festival today!</li>
  <li><strong>Fan-out on Read (Pull):</strong> No stall delivers anything in advance. Whenever a guest gets hungry, they walk around to all <strong>300 stalls</strong> they follow, check what is fresh, and pick the newest 20 dishes themselves. Cooking is effortless for every chef — even the celebrity — but 29,000 hungry guests per second stampeding across 300 stalls at once creates nearly <strong>9 million stall lookups per second</strong> and grinds the festival to a halt.</li>
  <li><strong>Hybrid Fan-Out by Threshold:</strong> Ordinary stalls pre-box dishes onto the trays of guests who actually showed up recently (active attendees). Meanwhile, celebrity chefs keep their fresh dishes at a central express counter: when you sit down, you pick up your pre-assembled tray <em>plus</em> grab the latest dishes from the handful of celebrity chefs you follow, then merge them in seconds.</li>
</ul>

<p>Before writing a single SQL statement, lock down <strong>CampusPulse&#39;s production requirements and SLOs</strong> (applying <a href="/courses/system-design/learn?lessonSlug=sysd-0-2-yeu-cau">Lesson 0.2</a> and <a href="/courses/system-design/learn?lessonSlug=sysd-1-4-slo-budget">Lesson 1.4</a>):</p>

<table>
  <thead>
    <tr>
      <th>Dimension</th>
      <th>Target for CampusPulse (LabFlow AI)</th>
      <th>Architectural consequence</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Scale &amp; R/W ratio</strong></td>
      <td><strong>10M DAU</strong>, <strong>5M posts/day</strong> (~58/s avg, ~289/s peak 5×), <strong>500M feed reads/day</strong> (~5,787/s avg, ~28,935/s peak 5×)</td>
      <td><strong>100:1 read-heavy</strong> workload. Pure Pull multiplies 28,935 reads/s by 300 followees = ~8.7M lookups/s.</td>
    </tr>
    <tr>
      <td><strong>Social graph &amp; skew</strong></td>
      <td>One-way follow graph; avg <strong>300 followees/user</strong>; <strong>35%</strong> of followers active in last 30 days; top creators up to <strong>5,000,000 followers</strong></td>
      <td>Must filter out dormant followers on push AND isolate celebrity accounts from push workers.</td>
    </tr>
    <tr>
      <td><strong>Read SLO (Hot path — live request path users wait on directly)</strong></td>
      <td><strong>99.95%</strong> availability (~21.6 min/month <em>error budget</em> — max allowed downtime/error minutes per 30-day month; see <a href="/courses/system-design/learn?lessonSlug=sysd-1-4-slo-budget">Lesson 1.4</a>); <strong>p95 &lt; 120 ms</strong>, <strong>p99 &lt; 250 ms</strong> end-to-end (95% / 99% of requests finish faster than these bounds)</td>
      <td>Feed read cannot wait on unindexed DB joins or 500 sequential network calls to celebrity stores.</td>
    </tr>
    <tr>
      <td><strong>Write SLO &amp; Freshness</strong></td>
      <td><code>POST /v1/posts</code> returns <code>201</code> in <strong>p95 &lt; 150 ms</strong>; normal posts appear in active followers&#39; feeds within <strong>&lt; 5 s</strong> (<em>eventual consistency</em> — followers catch up within seconds rather than in the same DB transaction); author sees own post <strong>immediately</strong></td>
      <td>Fan-out to followers MUST run asynchronously off a transactional outbox — never synchronously inside the HTTP request! For the author&#39;s own post (<em>read-your-writes</em>), synchronously insert the new post ID into the author&#39;s own inbox during the write request (or merge from the author&#39;s <code>posts</code>/cache on read).</td>
    </tr>
    <tr>
      <td><strong>Hard safety invariants</strong></td>
      <td>Never show a soft-deleted post (<code>deleted_at</code>) or a post from a blocked author (<code>user_blocks</code>); retry-safe posting via <code>Idempotency-Key</code></td>
      <td>Timelines store <strong>IDs only</strong>, never full post copies; blocks and tombstones are enforced during read-time <em>hydration</em> (loading full post payloads from cache/DB by ID).</td>
    </tr>
  </tbody>
</table>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 · Edge &amp; API Gateway</span><span class="lz-v">Cloudflare / nginx + GateGuard rate limiter (<a href="/courses/system-design/learn?lessonSlug=sysd-5-1-thuat-toan">Chapter 5</a>) protecting <code>POST /v1/posts</code> from spam fan-out bombs and <code>GET /v1/feed</code> from scraping floods.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · Write Service + Outbox</span><span class="lz-v">Commits <code>posts</code> + <code>post_fanout_outbox</code> in ONE PostgreSQL transaction (for <code>push</code>-tier authors) or writes only to <code>posts</code> + author cache (for <code>pull</code>-tier celebrities). Media binaries go straight to Cloudflare R2 (<a href="/courses/system-design/learn?lessonSlug=sysd-3-4-luu-tru">Lesson 3.4</a>).</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · Async Fan-Out Workers</span><span class="lz-v">Reads outbox events via queue (<a href="/courses/system-design/learn?lessonSlug=sysd-3-3-hang-doi">Lesson 3.3</a>), paginates active followers in 1,000-user chunks via <code>idx_follows_followee</code>, and pushes <code>(post_id, author_id)</code> into materialized timelines.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 · Read Merge &amp; Hydration</span><span class="lz-v">Fetches 1 pre-computed timeline + recent posts from the user&#39;s <code>pull</code>-tier followees, runs an in-memory <strong>K-way merge</strong> (merging K already-sorted ID lists into one sorted feed without re-sorting everything), filters <code>user_blocks</code>, and batch-hydrates (fetches full text/media by ID for) live posts while dropping tombstones.</span></div>
</div>

<div class="note-ct"><p><strong>Real-world tie-in (<code>cuongthai.com</code>):</strong> On a single <strong>6 GB RAM VPS</strong> running Next.js, Express, PostgreSQL, and Redis behind Cloudflare and nginx (with media on Cloudflare R2), do <em>not</em> build distributed fan-out workers on Day 1! At a few thousand users, <strong>Pure Pull on PostgreSQL</strong> with a covering composite index takes a few milliseconds, consumes zero extra Redis timeline RAM, and has zero outbox lag. Just as importantly, recall the real <strong>03/07/2026 incident on <code>cuongthai.com</code></strong>: two racing deploys on push to <code>main</code> left the database schema lagging behind the new backend image, causing the feed endpoint to return HTTP <code>500</code>. As soon as a feed grows columns like <code>fanout_tier</code>, <code>post_fanout_outbox</code>, and composite indexes, schema discipline (expand-and-contract migrations + single-script deployment) is just as critical as your fan-out algorithm.</p></div>

<h3>2. Numbers first: capacity, power-law skew, and the hybrid threshold sweep</h3>

<p>Never choose a fan-out threshold by gut feeling. Demo 1 (<code>chay/sysd-6-1-mo-hinh-feed/01-uoc-luong-fanout-va-nguong.mjs</code>) models CampusPulse&#39;s exact 6-tier power-law distribution (from nano accounts averaging <code>120</code> followers up to mega accounts averaging <code>1,500,000</code> followers, summing to <code>100%</code> of daily posts and <code>300</code> average followees per reader), then sweeps across <strong>seven threshold configurations</strong> — from <code>Pure Pull (T=0)</code> to <code>Pure Push (T=∞)</code> — computing peak ops/sec, worker nodes, Redis shards, and an illustrative monthly infrastructure cost:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-6-1-mo-hinh-feed/01-uoc-luong-fanout-va-nguong.mjs (power-law tiers &amp; threshold sweep)</span>
const TIERS = [
  { id: &#39;nano&#39;,   label: &#39;&lt;= 500&#39;,     maxF: 500,      avgF: 120,       postShare: 0.8200, followShare: 230 },
  { id: &#39;micro&#39;,  label: &#39;501 - 5k&#39;,   maxF: 5_000,    avgF: 1_800,     postShare: 0.1200, followShare: 45  },
  { id: &#39;mid&#39;,    label: &#39;5k - 10k&#39;,   maxF: 10_000,   avgF: 7_500,     postShare: 0.0300, followShare: 13  },
  { id: &#39;rising&#39;, label: &#39;10k - 50k&#39;,  maxF: 50_000,   avgF: 25_000,    postShare: 0.0200, followShare: 7   },
  { id: &#39;macro&#39;,  label: &#39;50k - 250k&#39;, maxF: 250_000,  avgF: 120_000,   postShare: 0.0085, followShare: 4   },
  { id: &#39;mega&#39;,   label: &#39;&gt; 250k&#39;,     maxF: Infinity, avgF: 1_500_000, postShare: 0.0015, followShare: 1   },
];

<span class="tok-comment">// For each candidate threshold T: authors with maxF &lt;= T push to active followers; above T are pulled on read</span>
for (const r of tierRows) {
  if (r.maxF &lt;= cfg.T) pushWritesDay += r.writesAll * ACTIVE_RATIO;
  else pullAccountsPerRead += r.followShare;
}</code></pre>

<p>Real output computed on the authoring machine (macOS arm64, Node v26.8.1 — deterministic math, identical across operating systems; all hardware unit prices and per-node capacities in Part B are <strong>explicit back-of-the-envelope modeling assumptions</strong> that you can override via environment variables):</p>

<div class="out">=== PHAN A: QUY MO &amp; PHAN PHOI DUOI DAI CUA CAMPUSPULSE ===
Gia dinh: DAU = 10,000,000 | Bai moi/ngay = 5,000,000 | Doc feed/ngay = 500,000,000 (100:1) | Dinh = 5x | Ty le follower hoat dong = 35%
- Luu luong GHI (POST /v1/posts): TB = 57.9 req/s | Dinh (5x) = 289.4 req/s
- Luu luong DOC (GET /v1/feed)  : TB = 5,787.0 req/s | Dinh (5x) = 28,935.2 req/s

Tang tac gia  | Ty le bai | Bai/ngay   | TB follower | Ghi fan-out (tat ca)/ngay | Ty trong ghi
------------------------------------------------------------------------------------------------
&lt;= 500        |    82.00% |  4,100,000 |         120 |                    492.0M |         2.3%
501 - 5k      |    12.00% |    600,000 |       1,800 |                  1,080.0M |         5.0%
5k - 10k      |     3.00% |    150,000 |       7,500 |                  1,125.0M |         5.2%
10k - 50k     |     2.00% |    100,000 |      25,000 |                  2,500.0M |        11.6%
50k - 250k    |     0.85% |     42,500 |     120,000 |                  5,100.0M |        23.7%
&gt; 250k        |     0.15% |      7,500 |   1,500,000 |                 11,250.0M |        52.2%
------------------------------------------------------------------------------------------------
Tong Pure Push (tat ca follower): 21.55 ty luot ghi/ngay (249,387 writes/s TB | 1,246,933 writes/s dinh)
Tong Pure Push (chi 35% active): 7.54 ty luot ghi/ngay (87,285 writes/s TB | 436,427 writes/s dinh)

=== PHAN B: QUET NGUONG FAN-OUT LAI (HYBRID THRESHOLD T, CHI DAY FOLLOWER HOAT DONG) ===
Chien luoc            | Push active/s (dinh) | Pull/lan doc | Tong ops/s (dinh) | Worker | Redis shard | Chi phi/thang
----------------------------------------------------------------------------------------------------------------------
Pure Pull (T=0)       |                    0 |     300 (+0) |         8,680,556 |      0 |         109 |       $33,260
Hybrid (T=500)        |                9,965 |      70 (+1) |         2,064,363 |      2 |          26 |       $11,320
Hybrid (T=5,000)      |               31,840 |      25 (+1) |           784,155 |      2 |          10 |        $4,680
Hybrid (T=10,000)     |               54,627 |      12 (+1) |           430,784 |      3 |           6 |        $3,000
Hybrid (T=50,000)     |              105,263 |       5 (+1) |           278,874 |      5 |           4 |        $2,240
Hybrid (T=250,000)    |              208,562 |       1 (+1) |           266,432 |      9 |           4 |        $2,320
Pure Push (T=vo cuc)  |              436,427 |       0 (+1) |           465,362 |     18 |           6 |        $3,400

=== PHAN C: BAN KINH PHA HUY CUA 1 BAI DANG TU NGUOI NOI TIENG (5,000,000 FOLLOWER) ===
- Pure Push (tat ca follower)  : 5,000,000 luot ghi (5,000 chunk x 1,000) | Mat 100.0 giay o 50,000 writes/s | RAM +305.2 MiB (gia dinh 64 B/muc ZSET)
- Lang phi cho follower ngu    : 3,250,000 luot ghi (65%) vao tai khoan khong mo app 30 ngay qua
- Pure Push (chi active 35%)   : 1,750,000 luot ghi | Van mat 35.0 giay | RAM +106.8 MiB (gia dinh 64 B/muc ZSET)
- Hybrid (fanout_tier='pull')  : 1 ghi PostgreSQL + 1 ghi cache tac gia | Do tre fan-out = 0.0 giay | Lang phi = 0 luot ghi</div>

<p>Study those three tables — four non-obvious engineering truths jump straight out of the numbers:</p>

<ol>
  <li><strong>Power-law skew destroys naive "average follower" math:</strong> If you multiplied <code>5,000,000 posts/day × 300 avg followers</code>, you would estimate <code>1.5 billion</code> writes/day and completely under-provision your system. Because top creators post actively and reach huge audiences, real Pure Push generates <strong><code>21.55 billion</code> writes/day</strong> (<code>1,246,933 writes/s</code> peak) — <strong>14.4× higher</strong> than the naive average! Just <strong><code>0.15%</code> of posts</strong> (mega accounts &gt; 250k) create <strong><code>52.2%</code></strong> of all writes, and the top <strong><code>3.0%</code></strong> (&gt; 10k followers) create <strong><code>87.5%</code></strong> of all writes!</li>
  <li><strong>Filtering dormant followers is a free 2.86× win before changing architecture:</strong> Simply skipping followers who have not opened the app in 30 days (<code>65%</code> dormant → <code>35%</code> active) drops Pure Push from <code>21.55 billion</code> to <code>7.54 billion</code> writes/day (and we handle how dormant users rebuild their feed when they return in <a href="/courses/system-design/learn?lessonSlug=sysd-6-2-luu-feed">Lesson 6.2</a>).</li>
  <li><strong>Monthly infrastructure cost forms a clean U-shaped curve across threshold <code>T</code>:</strong> Pure Pull (<code>T = 0</code>) explodes to <code>8.68M ops/s</code> peak (<code>109</code> Redis shards, <strong><code>$33,260/mo</code></strong>). Raising <code>T</code> cuts read amplification dramatically: <code>$11,320</code> (<code>T=500</code>) → <code>$4,680</code> (<code>T=5k</code>) → <code>$3,000</code> (<code>T=10k</code>) → bottoming out at <strong><code>$2,240/mo</code> at <code>T = 50,000</code></strong> (<code>5</code> pull merges/read, <code>4</code> Redis shards, <code>5</code> workers) — then climbing back up to <code>$2,320</code> (<code>T=250k</code>) and <code>$3,400</code> (<code>Pure Push</code>, <code>18</code> workers) while suffering catastrophic tail latency! Notice why memorizing "always use <code>T = 10,000</code>" is flawed: under CampusPulse&#39;s traffic profile, <strong><code>T = 50,000</code> minimizes total infrastructure cost</strong> (max active push per post is <code>50,000 × 35% = 17,500</code> writes = <code>0.35 s</code> at 50k writes/s), whereas <strong><code>T = 10,000</code></strong> is chosen when you want half the peak write-worker pressure (<code>54.6k</code> vs <code>105.3k writes/s</code>) and can comfortably merge 12 celebrity accounts per read.</li>
  <li><strong>One 5M-follower celebrity post has a massive blast radius under Pure Push:</strong> Even with 1,000-follower batch chunks at <code>50,000 writes/s</code>, pushing to all 5,000,000 followers takes <strong><code>100.0 seconds</code></strong> (still <strong><code>35.0 seconds</code></strong> even if active-only), wastes <strong><code>3,250,000 writes</code></strong> on dormant accounts, and writes <strong><code>+305.2 MiB</code></strong> of Redis timeline data (assuming <code>64 B</code> per ZSET entry: <code>5,000,000 × 64 B ≈ 305.2 MiB</code>; even <code>35%</code> active-only adds <code>+106.8 MiB</code>) for a <em>single</em> post. Under Hybrid (<code>fanout_tier = &#39;pull&#39;</code>), that post costs <strong>1 DB write + 1 author-cache write, <code>0.0 s</code> fan-out delay, and <code>0</code> wasted writes</strong>.</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Trap — sizing fan-out from average follower count or blindly copying "<code>T = 10,000</code>" without measuring your own follower histogram.</strong> Average-based estimates miss heavy-tailed celebrities by an order of magnitude, and a fixed textbook threshold ignores your real read:write ratio, active-follower ratio, and Redis/worker cost structure. Always query your production follower distribution percentiles (<code>p50</code>, <code>p95</code>, <code>p99</code>, <code>p99.9</code>) and run a threshold sweep like Demo 1 before setting <code>T</code>.</p></div>

<h3>3. Production data model: PostgreSQL schema, two-sided indexes, and transactional outbox</h3>

<p>A news feed&#39;s fan-out architecture only works if the <strong>underlying database schema</strong> supports both sides of the social graph cleanly, guarantees <strong>no lost fan-out jobs on crash</strong>, and enforces <strong>privacy and deletion</strong> without mutating millions of timelines. Study this production PostgreSQL schema (<em>illustrative PostgreSQL DDL — not run directly in this sandbox; Demo 2 executes the exact equivalent relational model in <code>node:sqlite</code> right below</em>):</p>

<pre><code class="language-sql"><span class="tok-comment">-- Illustrative PostgreSQL production DDL (not executed in sandbox; equivalent runs in SQLite Demo 2)</span>
CREATE TABLE users (
  user_id         BIGINT PRIMARY KEY,
  handle          TEXT NOT NULL UNIQUE,
  follower_count  INTEGER NOT NULL DEFAULT 0,          <span class="tok-comment">-- Updated asynchronously in batches (never hot-row locked!)</span>
  fanout_tier     TEXT NOT NULL DEFAULT &#39;push&#39;
                  CHECK (fanout_tier IN (&#39;push&#39;, &#39;pull&#39;)),
  tier_updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_active_at  TIMESTAMPTZ NOT NULL DEFAULT now()   <span class="tok-comment">-- Used to skip dormant users during push fan-out</span>
);

<span class="tok-comment">-- Social graph: TWO-SIDED access pattern requires TWO complementary indexes!</span>
CREATE TABLE follows (
  follower_id     BIGINT NOT NULL REFERENCES users(user_id),
  followee_id     BIGINT NOT NULL REFERENCES users(user_id),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (follower_id, followee_id)               <span class="tok-comment">-- Side 1: &quot;Who does user U follow?&quot; (read path + pull celebs)</span>
);
CREATE INDEX idx_follows_followee
  ON follows (followee_id, created_at DESC, follower_id); <span class="tok-comment">-- Side 2: &quot;Who follows author A?&quot; (cursor-paginated fan-out!)</span>

<span class="tok-comment">-- Posts: time-ordered ID (Lesson 3.5: 64-bit Snowflake BIGINT, or UUID column for 128-bit UUIDv7), R2 media keys, tombstone delete, idempotency</span>
CREATE TABLE posts (
  post_id         BIGINT PRIMARY KEY,                  <span class="tok-comment">-- Time-ordered 64-bit Snowflake ID (avoids random B-tree page splits)</span>
  author_id       BIGINT NOT NULL REFERENCES users(user_id),
  body            TEXT NOT NULL,
  media_keys      TEXT[] NOT NULL DEFAULT &#39;{}&#39;,        <span class="tok-comment">-- Cloudflare R2 object keys (never store binaries in PG!)</span>
  visibility      TEXT NOT NULL DEFAULT &#39;public&#39;
                  CHECK (visibility IN (&#39;public&#39;, &#39;followers&#39;)),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at      TIMESTAMPTZ,                         <span class="tok-comment">-- Soft-delete tombstone: read hydration drops it immediately</span>
  idempotency_key TEXT,
  UNIQUE (author_id, idempotency_key)                  <span class="tok-comment">-- Retried mobile POST never creates duplicate posts or fan-outs</span>
);
CREATE INDEX idx_posts_author_active
  ON posts (author_id, post_id DESC)
  WHERE deleted_at IS NULL;                            <span class="tok-comment">-- Partial index: instant top-20 pull for celebrities &amp; profiles</span>

CREATE TABLE user_blocks (
  blocker_id      BIGINT NOT NULL,
  blocked_id      BIGINT NOT NULL,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (blocker_id, blocked_id)
);

<span class="tok-comment">-- Transactional Outbox: committed in the SAME transaction as INSERT INTO posts (zero dual-write loss!)</span>
CREATE TABLE post_fanout_outbox (
  outbox_id       BIGSERIAL PRIMARY KEY,
  post_id         BIGINT NOT NULL,
  author_id       BIGINT NOT NULL,
  status          TEXT NOT NULL DEFAULT &#39;pending&#39; CHECK (status IN (&#39;pending&#39;, &#39;dispatched&#39;)),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_outbox_pending ON post_fanout_outbox (outbox_id) WHERE status = &#39;pending&#39;;</code></pre>

<p>Notice five deliberate schema decisions that separate a production feed from a toy CRUD app:</p>
<ol>
  <li><strong>Two-sided covering indexes on <code>follows</code>:</strong> The primary key <code>(follower_id, followee_id)</code> answers "who does reader <code>U</code> follow?" (needed on read to find <code>U</code>&#39;s <code>pull</code>-tier celebrities). The covering secondary index <code>(followee_id, created_at DESC, follower_id)</code> (<a href="/courses/postgresql/learn?lessonSlug=postgresql-9-2-to-hop-covering">lesson <code>postgresql-9-2</code> — Composite &amp; covering indexes</a>) answers "give me the next 1,000 followers of author <code>A</code>" via cursor pagination — zero <code>OFFSET</code> scans, and index-only scans avoid touching the main table heap whenever PostgreSQL&#39;s visibility map is clean (i.e., autovacuum keeps up on write-heavy tables)!</li>
  <li><strong>Time-ordered <code>post_id</code> + partial index on <code>posts</code>:</strong> Using a time-ordered ID such as 64-bit Snowflake (Twitter, 2010 — includes a 12-bit per-millisecond sequence counter) or 128-bit UUIDv7 (RFC 9562, 2024 — see <a href="/courses/system-design/learn?lessonSlug=sysd-3-5-dinh-danh">Lesson 3.5</a>; practically unique via its random bits, while strict ordering within the same millisecond requires a monotonic counter/sequence) lets you sort by <code>post_id DESC</code> chronologically while breaking timestamp ties cleanly. Combining it with the partial index <code>(author_id, post_id DESC) WHERE deleted_at IS NULL</code> (<a href="/courses/postgresql/learn?lessonSlug=postgresql-9-3-khong-dung-selectivity-partial">lesson <code>postgresql-9-3</code> — Selectivity &amp; partial indexes</a>) turns every celebrity pull into a tiny index-range read.</li>
  <li><strong>Transactional Outbox (<code>post_fanout_outbox</code>):</strong> If your Express server runs <code>INSERT INTO posts</code> and then calls <code>bullmqQueue.add(...)</code> separately, a process crash or Redis blip between the two lines permanently loses the fan-out (dual-write bug!). Committing both <code>posts</code> and <code>post_fanout_outbox</code> inside <strong>one atomic PostgreSQL transaction</strong> (<a href="/courses/postgresql/learn?lessonSlug=postgresql-11-1-giao-dich">lesson <code>postgresql-11-1</code> — Transactions</a> and <a href="/courses/api-design/learn?lessonSlug=api-12-3-mo-rong">lesson <code>api-12-3</code> — 12.5 Cache, transactional outbox &amp; queues</a>) guarantees every <code>push</code>-tier post is eventually fanned out by a relay worker using <code>SELECT ... FOR UPDATE SKIP LOCKED</code> (note: SQLite lacks <code>SKIP LOCKED</code>, which is a PostgreSQL-specific concurrency feature for multi-worker relays).</li>
  <li><strong><code>UNIQUE (author_id, idempotency_key)</code>:</strong> When a student on shaky campus Wi-Fi retries <code>POST /v1/posts</code>, the unique constraint prevents creating two posts and triggering two fan-out waves!</li>
  <li><strong>Async <code>follower_count</code> (never synchronous <code>UPDATE users</code> on follow):</strong> If 50,000 users follow a newly verified celebrity in one minute, running <code>UPDATE users SET follower_count = follower_count + 1 WHERE user_id = 1</code> synchronously serializes all 50,000 requests on a single PostgreSQL row lock (<a href="/courses/postgresql/learn?lessonSlug=postgresql-11-4-khoa-deadlock">lesson <code>postgresql-11-4</code> — Row locks &amp; deadlocks</a>). Instead, increment counters in Redis/queue and batch-flush to <code>users.follower_count</code> every few seconds.</li>
</ol>

<p>Now let us run this exact data model in <code>node:sqlite</code>! Demo 2 (<code>chay/sysd-6-1-mo-hinh-feed/02-mo-hinh-du-lieu-sqlite-pull-vs-push.mjs</code>) seeds <strong>4,000 users</strong> (3 celebrities with 3,000 followers each + 3,997 normal users), <code>100</code> posts per followed author (<strong>20,300+</strong> posts in the reader&#39;s follow graph), a blocked author, and a soft-deleted post, then verifies idempotency, outbox routing, write cost, read cost, row-scan reduction, and real <code>EXPLAIN QUERY PLAN</code> outputs:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-6-1-mo-hinh-feed/02-mo-hinh-du-lieu-sqlite-pull-vs-push.mjs (atomic write + hybrid K-way merge)</span>
function createPost({ authorId, body, idempotencyKey }) {
  db.exec(&#39;BEGIN IMMEDIATE&#39;);
  try {
    const existing = selExistingIdem.get(authorId, idempotencyKey);
    if (existing) { db.exec(&#39;COMMIT&#39;); return { postId: existing.post_id, deduplicated: true, enqueuedOutbox: false }; }
    const { fanout_tier } = selUserTier.get(authorId);
    const pid = ++nextPostId;
    insPost.run(pid, authorId, body, baseTs + pid, null, idempotencyKey);
    let enqueuedOutbox = false;
    if (fanout_tier === &#39;push&#39;) { insOutbox.run(pid, authorId, baseTs + pid); enqueuedOutbox = true; }
    db.exec(&#39;COMMIT&#39;);
    return { postId: pid, deduplicated: false, enqueuedOutbox, tier: fanout_tier };
  } catch (err) { db.exec(&#39;ROLLBACK&#39;); throw err; }
}</code></pre>

<p>Real output measured in a single run on the authoring machine (macOS arm64, Node v26.8.1, built-in <code>node:sqlite</code> — timings will differ on your machine; pay special attention to the deterministic row-scan counts and query plans):</p>

<div class="out">=== PHAN A: GHI BAI CO IDEMPOTENCY-KEY &amp; TRANSACTIONAL OUTBOX ===
- Tac gia thuong (id=201, tier=push) lan 1: post_id=1020301 | deduplicated=false | outbox=true
- Tac gia thuong (id=201) gui lai (retry) : post_id=1020301 | deduplicated=true | outbox=false
- Nguoi noi tieng (id=1, tier=pull)       : post_id=1020302 | deduplicated=false | outbox=false
- Tong su kien trong post_fanout_outbox   : 1 (chi 1 bai thuong, 0 bai celeb)

=== PHAN B: SO SANH CHI PHI GHI FAN-OUT TREN SQLITE ===
- Tac gia thuong (120 follower) | Pure Push (tat ca)     :   120 dong feed_inbox | 0.15 ms
- Tac gia thuong (120 follower) | Hybrid (chi active)    :    55 dong feed_inbox | 0.15 ms
- Nguoi noi tieng (3000 follower) | Pure Push (tat ca) :  3000 dong feed_inbox | 3.47 ms
- Nguoi noi tieng (3000 follower) | Hybrid (tier=pull) :     0 dong feed_inbox | 0.00 ms (0 fan-out write)

=== PHAN C: SO SANH DOC FEED (TRUNG BINH 50 LAN, LIMIT 20, NGUOI DOC id=100) ===
- Pure Pull (SQL JOIN 203 followees + ORDER BY) : 0.180 ms/lan | quet 20301 dong | top1=1020302 (author=1)
- Pure Push (doc feed_inbox, thieu celeb)       : 0.023 ms/lan | quet   20 dong | top1=1020301 (author=201)
- Hybrid (inbox + 3 celeb + K-way merge + loc)  : 0.122 ms/lan | quet  100 dong | top1=1020302 (author=1)

=== PHAN D: KIEM CHUNG DUNG DAN &amp; EXPLAIN QUERY PLAN ===
- Hybrid khop 100% ket qua voi Pure Pull?       : CO (20/20 trung thu tu)
- Giam so dong phai quet (Pure Pull / Hybrid)   : 203.0x it hon (20301 -&gt; 100 dong)
- Bai da xoa mem (post_id=1020099) bi loc bo? : CO (an toan)
- Bai tac gia bi chan (post_id=1020102) bi loc? : CO (an toan)
- Bai moi cua celeb_1 (post_id=1020302) len top 1?: CO (ngay lap tuc)

--- EXPLAIN QUERY PLAN: Pure Pull (SQL JOIN) ---
  SEARCH f USING COVERING INDEX sqlite_autoindex_follows_1 (follower_id=?)
  SEARCH p USING INDEX idx_posts_author_active (author_id=?)
  CORRELATED SCALAR SUBQUERY 1
  SEARCH b USING COVERING INDEX sqlite_autoindex_user_blocks_1 (blocker_id=? AND blocked_id=?)
  USE TEMP B-TREE FOR ORDER BY
--- EXPLAIN QUERY PLAN: Author Recent Posts (Partial Index) ---
  SEARCH posts USING INDEX idx_posts_author_active (author_id=?)
--- EXPLAIN QUERY PLAN: Paginating Followers (Covering Index) ---
  SEARCH follows USING COVERING INDEX idx_follows_followee (followee_id=?)</div>

<p>Wait — notice one crucial detail when reading Part C and Part D (and look closely at the <code>EXPLAIN QUERY PLAN</code> lines, which tell the real production story even better than in-memory SQLite milliseconds!):</p>
<ul>
  <li><strong>Look at <code>USE TEMP B-TREE FOR ORDER BY</code> and <code>20,301</code> scanned rows:</strong> Because Demo 2 runs inside an in-memory SQLite database on an Apple Silicon CPU, sorting <code>20,301</code> rows in C RAM only took <code>0.180 ms</code>. Do <em>not</em> let that in-memory millisecond trick you! On a real production PostgreSQL server holding 500 million posts across disk pages (or sharded across multiple DB nodes), scanning <code>20,301</code> posts from 203 random authors and building a temporary sort tree on <strong>28,935 reads/second</strong> destroys disk I/O and CPU. Hybrid touched only <strong><code>100</code> rows</strong> (40 inbox rows + 3 × 20 celebrity rows) — a <strong><code>203.0×</code> reduction in scanned work</strong> — and in production (<a href="/courses/system-design/learn?lessonSlug=sysd-6-2-luu-feed">Lesson 6.2</a>) those 100 entries sit hot in Redis Sorted Sets!</li>
  <li><strong>100% exact parity with Pure Pull, zero safety leaks:</strong> Hybrid produced the <strong>exact same 20 posts in the exact same order</strong> as Pure Pull, immediately placed <code>celeb_1</code>&#39;s brand-new post (<code>1020302</code>) at position #1 with <code>0</code> fan-out writes, and cleanly stripped both the soft-deleted tombstone (<code>1020099</code>) and the blocked author&#39;s post (<code>1020102</code>) even though both IDs were still sitting inside <code>feed_inbox</code>! Notice also why Hybrid prefetched <code>40</code> inbox entries (<code>2×</code> over-fetch) and hydrated <code>25</code> candidates in <strong>one batch <code>WHERE post_id IN (...)</code> query</strong>: if 2–3 entries turn out to be deleted or blocked, you still return a full 20-item page without an N+1 query storm.</li>
  <li><strong>Look at the two covering/partial index plans:</strong> Pulling a celebrity&#39;s recent posts hits <code>idx_posts_author_active (author_id=?)</code> with zero temp sort, and paginating followers hits <code>idx_follows_followee (followee_id=?)</code> directly!</li>
</ul>

<h3>4. Fan-out on write vs. read vs. hybrid: pipelines and the million-follower celebrity problem</h3>

<p>Now zoom out from SQL tables to the <strong>runtime data flow</strong> of a Hybrid system. Every post and every feed load follows one of two clean pipelines:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Write 1</span><span class="lz-t">Atomic PG commit</span><span class="lz-d">Check <code>Idempotency-Key</code>. Insert into <code>posts</code>. If <code>fanout_tier = &#39;push&#39;</code>, insert into <code>post_fanout_outbox</code> in the same transaction. Also insert the ID into the author&#39;s own inbox (or read-merge from <code>posts</code>) for read-your-writes, then return <code>201 Created</code> immediately (&lt; 150 ms).</span></div>
  <div class="lz-step"><span class="lz-k">Write 2</span><span class="lz-t">Route by tier</span><span class="lz-d">If author is <code>pull</code>-tier (celebrity), append <code>post_id</code> to their tiny <code>author_posts:{authorId}</code> cache and <strong>STOP</strong> — zero fan-out jobs enqueued.</span></div>
  <div class="lz-step"><span class="lz-k">Write 3</span><span class="lz-t">Chunked pagination</span><span class="lz-d">Outbox relay sends job to queue (<a href="/courses/nodejs/learn?lessonSlug=nodejs-13-2-bullmq-co-ban">BullMQ</a> / Kafka). Fan-out worker pages active followers in chunks of <code>1,000</code> using <code>idx_follows_followee</code> + cursor.</span></div>
  <div class="lz-step"><span class="lz-k">Write 4</span><span class="lz-t">Idempotent push</span><span class="lz-d">Worker pipelines <code>ZADD</code> / <code>INSERT ON CONFLICT DO NOTHING</code> of <code>(post_id, author_id)</code> into each active follower&#39;s timeline and trims to max length (covered in <a href="/courses/system-design/learn?lessonSlug=sysd-6-2-luu-feed">Lesson 6.2</a>).</span></div>
</div>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Read 1</span><span class="lz-t">Fetch inbox + blocks</span><span class="lz-d">Read 1 slice (<code>limit × 2</code> IDs) from reader&#39;s pre-computed timeline plus their cached <code>blocked_ids</code> and <code>pull</code>-tier followee list.</span></div>
  <div class="lz-step"><span class="lz-k">Read 2</span><span class="lz-t">Pull celebrity slices</span><span class="lz-d">Batch-fetch top <code>limit</code> post IDs of each followed <code>pull</code>-tier celebrity from L1 RAM cache / pipelined Redis (typically 0–20 accounts).</span></div>
  <div class="lz-step"><span class="lz-k">Read 3</span><span class="lz-t">In-memory K-way merge</span><span class="lz-d">Merge sorted streams (1 inbox + K celebrity lists) descending by <code>post_id</code>, deduplicating IDs and stripping blocked authors.</span></div>
  <div class="lz-step"><span class="lz-k">Read 4</span><span class="lz-t">Batch hydrate &amp; return</span><span class="lz-d">Load full post payloads in 1 batched call (cache → DB fallback), automatically dropping any soft-deleted tombstones, and return top <code>limit</code> + opaque cursor.</span></div>
</div>

<p>Why do million-follower celebrities break Pure Push in <strong>four distinct ways</strong> — not just "slow writes"?</p>
<ol>
  <li><strong>Queue Head-of-Line Blocking (HOL blocking):</strong> When a 2M–5M-follower celebrity enqueues 2,000–5,000 fan-out chunks onto the same FIFO queue used by normal students, every normal post published over the next 40–100 seconds sits trapped behind the celebrity&#39;s chunks. The entire platform&#39;s feed feels frozen!</li>
  <li><strong>Delivery Skew (temporal inconsistency):</strong> Follower #1 receives the celebrity&#39;s post at <code>t = 0.02 s</code> and shares/replies to it immediately; Follower #2,000,000 sees notifications or replies mentioning the post 40–200 seconds <em>before</em> the post even shows up in their own feed!</li>
  <li><strong>Hot Key / Hot Shard on <code>follows</code>:</strong> Reading 5,000,000 follower rows for a single <code>followee_id</code> hammers whichever PostgreSQL/social-graph shard owns that creator — starving neighbor tenants on the same shard.</li>
  <li><strong>Dormant-Follower Write Waste:</strong> As Demo 1 Part C proved, <code>65%</code> of writes (3.25 million writes for one post!) land in timelines of users who have not opened the app in weeks and may never read them before eviction.</li>
</ol>

<p>Here is the complete <strong>decision matrix</strong> comparing all three fan-out strategies across seven production dimensions (notation: <code>F</code> = total followers of the author, <code>F_active</code> = followers active in the lookback window, <code>M</code> = total accounts the reader follows, <code>K</code> = followed <code>pull</code>-tier celebrities):</p>

<table>
  <thead>
    <tr>
      <th>Dimension</th>
      <th>Pure Pull (Fan-out on Read)</th>
      <th>Pure Push (Fan-out on Write)</th>
      <th>Hybrid (Push &lt; <code>T</code>, Pull ≥ <code>T</code>)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Write path cost</strong></td>
      <td><code>O(1)</code> — 1 DB write per post</td>
      <td><code>O(F)</code> — up to millions of writes/post</td>
      <td><code>O(F_active)</code> for normal (&lt; <code>T</code>); <code>O(1)</code> for celebrities</td>
    </tr>
    <tr>
      <td><strong>Read path cost</strong></td>
      <td><code>O(M)</code> — merge all <code>M</code> followees (300+)</td>
      <td><code>O(1)</code> — 1 timeline lookup</td>
      <td><code>O(1 + K)</code> — 1 inbox + <code>K</code> celebrities (typically 0–20)</td>
    </tr>
    <tr>
      <td><strong>5M-follower celebrity</strong></td>
      <td>Zero write spike; smooth</td>
      <td><strong>Catastrophic:</strong> 100 s push, HOL blocking, skew</td>
      <td><strong>Handled cleanly:</strong> 0 fan-out writes, 0 s skew</td>
    </tr>
    <tr>
      <td><strong>Timeline RAM / Storage</strong></td>
      <td>Zero timeline storage</td>
      <td>High (wasted on dormant users if unfiltered)</td>
      <td>Bounded (only active users + normal posts)</td>
    </tr>
    <tr>
      <td><strong>Freshness &amp; Skew</strong></td>
      <td>Instant (strong read-after-write)</td>
      <td>Eventual; massive skew on big accounts</td>
      <td>Fast for normal (&lt; 5 s), instant for celebrities</td>
    </tr>
    <tr>
      <td><strong>Unfollow / Block / Delete</strong></td>
      <td>Instant (evaluated on query)</td>
      <td>Needs read-time filter + async cleanup</td>
      <td>Read-time filter on IDs + batch hydration</td>
    </tr>
    <tr>
      <td><strong>Best production fit</strong></td>
      <td>Early-stage apps (&lt; 100k DAU), VPS like <code>cuongthai.com</code>, write-heavy streams</td>
      <td>Strictly capped graphs (e.g., private friend networks max 500 friends)</td>
      <td><strong>Standard choice for large public social feeds</strong> (unbounded asymmetric followers)</td>
    </tr>
  </tbody>
</table>

<h3>5. Simulating queue blocking, threshold hysteresis, and the super-fan ceiling</h3>

<p>Words alone cannot convey how violent queue head-of-line blocking or threshold flapping really is. Demo 3 (<code>chay/sysd-6-1-mo-hinh-feed/03-mo-phong-hang-doi-nguoi-noi-tieng-va-hysteresis.mjs</code>) simulates three real operational scenarios:</p>
<ul>
  <li><strong>Part A (Queue Head-of-Line Blocking):</strong> One celebrity (<code>2,000,000</code> followers) posts at <code>t = 0 ms</code>, followed by <code>200</code> normal users (<code>300</code> followers each, every 50 ms) hitting a <code>50,000 writes/s</code> worker pool under (1) a single FIFO queue, (2) separated 80%/20% worker lanes (still Pure Push), and (3) Hybrid (<code>T = 10,000</code>).</li>
  <li><strong>Part B &amp; B2 (Threshold Hysteresis + Transition Grace Window):</strong> A rising creator oscillates around <code>10,000</code> followers over 12 days (<code>9,850 → 10,120 → 9,940 → 10,080 → 9,910 → 10,250 → 12,300 → 11,400 → 9,700 → 8,400 → 7,800 → 8,500</code>). Compare a naive single cutoff (<code>T = 10,000</code>) against a <strong>hysteresis band</strong> (promote to <code>pull</code> at <code>&gt;= 12,000</code>, demote back to <code>push</code> only at <code>&lt;= 8,000</code>). Then in <strong>Part B2</strong>, simulate actual posts across both transition directions (<code>push → pull</code> and <code>pull → push</code>) to count missing and duplicate posts with vs. without a transition window and ID deduplication.</li>
  <li><strong>Part C (Super-Fan Ceiling):</strong> Model read latency when one user follows <code>K = 3, 20, 50, 150, 500</code> celebrity accounts under sequential Redis calls, Redis pipelining, and L1 in-process RAM caching + capping synchronous celebrity merges at <code>K &lt;= 50</code>.</li>
</ul>

<p>Before running the code, visualize the <strong>two-threshold hysteresis state machine (<code>8,000 ↔ 12,000</code>)</strong> — notice the "dead zone" between <code>8,001</code> and <code>11,999</code> where normal follower noise causes <em>zero</em> tier changes:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">State: push</span><span class="lz-t">Normal tier (&lt; 12k while growing)</span><span class="lz-d">Posts push to active followers&#39; inboxes. If followers wiggle between <code>8,001</code> and <code>11,999</code>, <strong>stay in <code>push</code></strong> (zero migrations).</span></div>
  <div class="lz-step"><span class="lz-k">Arrow: ≥ 12k</span><span class="lz-t">Promote push → pull</span><span class="lz-d">Enable read-side pull + <strong>dedupe by <code>post_id</code></strong> (old pushed IDs still sit in inboxes and age out naturally); stop pushing new posts.</span></div>
  <div class="lz-step"><span class="lz-k">State: pull</span><span class="lz-t">Celebrity tier (&gt; 8k while shrinking)</span><span class="lz-d">Write once to <code>posts</code> + author cache. If followers dip to <code>9,700</code> or <code>8,400</code>, <strong>stay in <code>pull</code></strong> (dead zone absorbs churn).</span></div>
  <div class="lz-step"><span class="lz-k">Arrow: ≤ 8k</span><span class="lz-t">Demote pull → push</span><span class="lz-d">Record <code>tier_updated_at</code>, resume pushing new posts, AND <strong>keep pulling during a grace window</strong> so recent <code>pull</code>-era posts never vanish!</span></div>
</div>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-6-1-mo-hinh-feed/03-mo-phong-hang-doi-nguoi-noi-tieng-va-hysteresis.mjs (hysteresis + transition merge)</span>
let nextHyst = hystTier;
if (hystTier === &#39;push&#39; &amp;&amp; pt.f &gt;= PROMOTE_T) nextHyst = &#39;pull&#39;;
else if (hystTier === &#39;pull&#39; &amp;&amp; pt.f &lt;= DEMOTE_T) nextHyst = &#39;push&#39;;
const hystChanged = nextHyst !== hystTier;

<span class="tok-comment">// Merge inbox + author pull streams; deduplicate by post_id to avoid duplicates during push-&gt;pull / grace window</span>
function mergeStreams(inboxIds, pullIds, { dedupe }) {
  const combined = [...inboxIds, ...pullIds].sort((a, b) =&gt; b - a);
  if (!dedupe) return combined;
  return [...new Set(combined)];
}</code></pre>

<div class="out">=== PHAN A: CHAN DAU HANG DOI (HEAD-OF-LINE BLOCKING) &amp; LECH THOI DIEM NHIN THAY ===
Kich ban: 1 celeb (2,000,000 follower) dang o t=0ms + 200 bai thuong (300 follower/bai, cach 50ms) | Cum worker = 50,000 writes/s
Kien truc                           | Tong ghi   | Bai thuong p50 | Bai thuong p99 | Celeb xong | Lech thay (skew)
------------------------------------------------------------------------------------------------------------------
1. Pure Push (1 hang doi FIFO)      |  2,060,000 |     35556.0 ms |     39868.0 ms |     40.0 s |          39.98 s
2. Pure Push (tach lan 80%/20%)     |  2,060,000 |         7.5 ms |         7.5 ms |    200.0 s |         199.90 s
3. Hybrid (T=10,000 -&gt; celeb pull)  |     60,000 |         6.0 ms |         6.0 ms |      0.0 s |           0.00 s

=== PHAN B: CHONG RUNG LAC NGUONG CHUYEN TANG (SINGLE T=10,000 vs HYSTERESIS 8,000..12,000) ===
Ngay    | Follower | 1 nguong (10,000) | Doi tang? | Hysteresis (8k..12k) | Doi tang?
--------------------------------------------------------------------------------------
Ngay 01 |    9,850 | push              | -         | push                 | -
Ngay 02 |   10,120 | pull              | CHUYEN!   | push                 | -
Ngay 03 |    9,940 | push              | CHUYEN!   | push                 | -
Ngay 04 |   10,080 | pull              | CHUYEN!   | push                 | -
Ngay 05 |    9,910 | push              | CHUYEN!   | push                 | -
Ngay 06 |   10,250 | pull              | CHUYEN!   | push                 | -
Ngay 07 |   12,300 | pull              | -         | pull                 | CHUYEN!
Ngay 08 |   11,400 | pull              | -         | pull                 | -
Ngay 09 |    9,700 | push              | CHUYEN!   | pull                 | -
Ngay 10 |    8,400 | push              | -         | pull                 | -
Ngay 11 |    7,800 | push              | -         | push                 | CHUYEN!
Ngay 12 |    8,500 | push              | -         | push                 | -
=&gt; Tong so lan chuyen tang (migration/backfill): 1 nguong = 6 lan | Hysteresis = 2 lan

=== PHAN B2: CUA SO CHUYEN TIEP KHI DOI TANG (KIEM TRA BAI MAT &amp; BAI TRUNG) ===
Kich ban chuyen tang                             | Ky vong | Hien thi | Bai mat | Bai trung | Ket qua
----------------------------------------------------------------------------------------------------------
push -&gt; pull (khong khu trung ID)                |       4 |        6 |       0 |         2 | Inbox cu con P101, P102 -&gt; trung 2 bai!
push -&gt; pull (bat pull + khu trung ID)           |       4 |        4 |       0 |         0 | Du 4/4 bai, 0 trung (ID cu tu troi di)
pull -&gt; push (tat pull ngay, khong cua so)       |       6 |        4 |       2 |         0 | Mat P103, P104 (chua tung day inbox!)
pull -&gt; push (co cua so chuyen tiep + khu trung) |       6 |        6 |       0 |         0 | Du 6/6 bai, 0 mat, 0 trung

=== PHAN C: CHI PHI DOC KHI NGUOI DUNG THEO DOI NHIEU NGUOI NOI TIENG (MO HINH DO TRE) ===
Gia dinh: 1 lenh Redis tuan tu = 0.40 ms | Pipeline 20 lenh/lo = 0.80 ms/lo | L1 RAM cache hit = 0.02 ms/celeb
So celeb theo doi (K) | Tuan tu (ms) | Redis Pipeline (ms) | L1 RAM + Cap K&lt;=50 (ms) | Ghi chu
--------------------------------------------------------------------------------------------------
                    3 |         1.60 |                1.23 |                    0.46 | Binh thuong (&lt; 2 ms)
                   20 |         8.40 |                1.40 |                    0.80 | Binh thuong (&lt; 2 ms)
                   50 |        20.40 |                3.30 |                    1.40 | Can pipeline / L1 cache
                  150 |        60.40 |                8.30 |                    1.40 | Super-fan! Phai gioi han K hoac tach luong
                  500 |       200.40 |               25.40 |                    1.40 | Super-fan! Phai gioi han K hoac tach luong</div>

<p>Read every column of Demo 3 closely — it explains three patterns senior engineers always design upfront:</p>
<ol>
  <li><strong>Why "just add a separate celebrity queue" is NOT enough (Part A):</strong> Putting celebrities on an isolated 20% worker lane fixes normal users&#39; p99 latency (<code>39,868 ms → 7.5 ms</code>), <em>but</em> makes the celebrity&#39;s own delivery skew <strong>5× worse</strong> (<strong><code>199.90 seconds</code></strong> — over three minutes between first and last follower!) and still burns <strong><code>2,060,000</code> writes</strong>. Switching celebrities to Hybrid <code>pull</code> drops total writes <strong>34.3×</strong> (<code>2,060,000 → 60,000</code>), keeps normal p99 at <code>6.0 ms</code>, and makes the celebrity&#39;s post visible to all 2,000,000 followers at <code>t = 0.0 s</code> with <strong><code>0.00 s</code> skew</strong>.</li>
  <li><strong>Why Hysteresis + Transition Window prevents both missing and duplicate posts (Parts B &amp; B2):</strong> With a single cutoff <code>10,000</code>, normal viral churn triggers <strong>6 tier transitions in 12 days</strong>, whereas the <strong>hysteresis band</strong> (<code>promote &gt;= 12,000</code>, <code>demote &lt;= 8,000</code>) cuts it to <strong>2 clean transitions</strong>. Part B2 quantifies what goes wrong during each transition direction if handled naively: (a) on <strong><code>push → pull</code></strong>, older pushed IDs (<code>P101, P102</code>) are still sitting in followers&#39; inboxes when read-side pull starts returning <code>P101..P104</code> — without <code>post_id</code> deduplication during K-way merge, readers see <strong><code>2</code> duplicate posts</strong> (<code>6</code> items shown for <code>4</code> unique posts); enabling pull + deduplicating by <code>post_id</code> yields <strong><code>4/4</code> posts, <code>0</code> missing, <code>0</code> duplicates</strong> while old inbox IDs age out naturally; (b) on <strong><code>pull → push</code></strong>, shutting off pull immediately loses <strong><code>2</code> posts (<code>P103, P104</code>)</strong> that were published during the <code>pull</code> phase and never pushed to inboxes! Keeping read-side pull active for one grace window via <code>tier_updated_at</code> + ID deduplication restores all <strong><code>6/6</code> posts with <code>0</code> missing and <code>0</code> duplicates</strong>.</li>
  <li><strong>Why Hybrid needs L1 RAM caching for celebrities (Part C):</strong> Most users follow <code>3–20</code> celebrities (<code>1.23–1.40 ms</code> with Redis pipelining). Yet a "super-fan" (or bot) following <code>500</code> celebrities hits <strong><code>200.40 ms</code></strong> with sequential reads and <code>25.40 ms</code> even with pipelining. Because the global set of celebrities is tiny (say 10,000 accounts × 20 recent post IDs × 16 B = <code>3,200,000 B</code> ≈ <strong>~3.05 MiB (≈ 3.2 MB) total!</strong>), every API server can cache celebrity recent-post lists in <strong>local L1 process RAM</strong> with a 5–10 second TTL (plus cap synchronous celebrity merges at <code>K &lt;= 50</code>, rotating or pre-aggregating the rest), locking read overhead at <strong><code>1.40 ms</code></strong>!</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Trap — changing an account&#39;s <code>fanout_tier</code> directly from <code>pull</code> to <code>push</code> with zero grace window (or letting a celebrity-hoarder read 500 uncached streams synchronously).</strong> The moment you flip a creator from <code>pull</code> to <code>push</code> without a grace window, their posts from the previous 24 hours — which were never pushed into followers&#39; timelines — instantly vanish from every follower&#39;s feed! Always track <code>tier_updated_at</code> and keep pulling a newly demoted creator for one lookback window (or backfill their last 20 posts), and always cache celebrity recent-post lists in L1 RAM + cap synchronous <code>K</code> merges.</p></div>

<h3>6. What if…? &amp; Attacker perspective</h3>

<p>Fan-out multiplies one HTTP request into thousands or millions of internal writes or reads — making it a prime target for <strong>amplification attacks</strong> and silent privacy leaks:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Attacker: Sub-Threshold Bot Fan-Out Amplification</div><div class="lz-nsub">An attacker buys 9,900 bot accounts (deliberately staying just under <code>T = 10,000</code> so the account stays <code>push</code>-tier!) and posts 60 spam updates per minute ⇒ <code>9,900 × 60 = 594,000</code> timeline writes/minute from <em>one</em> account! <strong>Defense:</strong> enforce GateGuard rate limits (<a href="/courses/system-design/learn?lessonSlug=sysd-5-1-thuat-toan">Chapter 5</a>) on <code>POST /v1/posts</code> (e.g., 5 posts/min), push only to active/verified followers, and cap per-author fan-out writes/minute (auto-demoting high-frequency posters to <code>pull</code> temporarily!).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Attacker: Super-Fan Celebrity-Hoarder Read DoS</div><div class="lz-nsub">A bot account follows 2,000 <code>pull</code>-tier celebrities and spams <code>GET /v1/feed</code>, turning every single GET into 2,000 celebrity lookups. <strong>Defense:</strong> cap maximum <code>following</code> count (e.g., 2,000–5,000) and maximum synchronous celebrity merges (<code>K &lt;= 50</code>), serve celebrity recent-post IDs from L1 in-process RAM cache (~3.05 MiB / ≈ 3.2 MB for 10,000 celebrities), and rate-limit <code>GET /v1/feed</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Privacy Leak: Deleted Post or Blocked Author Still Sitting in Timelines</div><div class="lz-nsub">A student accidentally posts sensitive credentials and hits Delete, or blocks a harasser — yet that <code>post_id</code> was already pushed into 8,000 timelines. <strong>Defense:</strong> never store post body text inside materialized timelines (store <code>(post_id, author_id)</code> only); always filter <code>user_blocks</code> and hydrate live rows <code>WHERE deleted_at IS NULL</code> on read (as verified in Demo 2), then clean stale IDs asynchronously.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">What if the app crashes right after <code>INSERT INTO posts</code> before enqueuing fan-out?</div><div class="lz-nsub">If writing to PostgreSQL and publishing to BullMQ/Kafka are two separate network calls, a crash or network timeout leaves the post saved on the author&#39;s profile yet invisible in every follower&#39;s feed forever! <strong>Defense:</strong> commit <code>posts</code> + <code>post_fanout_outbox</code> in ONE PostgreSQL transaction, relay pending outbox rows to the queue with retry, and make fan-out workers idempotent (<code>ON CONFLICT DO NOTHING</code> / Redis <code>ZADD</code>).</div></div></div>
</div>

<div class="callout warn"><p><strong>Verified public fan-out case study — Twitter&#39;s "celebrity problem" (<em>Timelines at Scale</em>, Raffi Krikorian, QCon / InfoQ 2013):</strong> At the time of that engineering talk, Twitter served roughly <strong>~300,000 home-timeline read QPS</strong> against <strong>~4,000–6,000 tweet write QPS</strong> — a heavy read imbalance that made Pure Pull unsustainable and pushed Twitter to fan-out-on-write into in-memory Redis timelines for ordinary accounts. However, accounts with tens of millions of followers hit a severe fan-out bottleneck (worker lag and queue backlogs), forcing Twitter into a <strong>hybrid model</strong> that merges high-follower celebrity tweets at read time instead of pushing millions of copies on write. Contrast that with the <code>03/07/2026</code> outage on <code>cuongthai.com</code> cited below: <code>cuongthai.com</code>&#39;s incident was a deployment/schema race (not a fan-out bottleneck), whereas Twitter&#39;s 2013 architecture talk is the canonical public record of fan-out scaling limits.</p></div>

<h3>7. How teams build and operate feed fan-out in production</h3>

<p>In real engineering organizations, nobody jumps straight to a multi-tier distributed fan-out pipeline on Day 1 — and nobody guesses threshold <code>T</code> on a whiteboard. Teams follow five operational habits:</p>

<ul>
  <li><strong>Start with Pure Pull until real telemetry demands Hybrid:</strong> On a single VPS like <code>cuongthai.com</code> (6 GB RAM, PostgreSQL + Redis), an indexed SQL pull query serves thousands of DAU cleanly with zero queue maintenance and zero timeline RAM. Move to Hybrid only when read-path DB CPU or <code>p95</code> feed latency crosses your SLO budget (e.g., <code>&gt; 150 ms</code> under peak load).</li>
  <li><strong>Anchor threshold <code>T</code> in a Design Doc + ADR with your actual follower histogram:</strong> Query <code>PERCENTILE_CONT</code> over <code>users.follower_count</code>, run a cost/ops sweep like Demo 1, and document why you chose <code>(PROMOTE_T, DEMOTE_T)</code> and what metric triggers re-tuning. <em>Industry context &amp; transparency:</em> Twitter&#39;s 2010 Snowflake 64-bit ID design and Raffi Krikorian&#39;s public engineering talk <em>"Timelines at Scale"</em> (QCon / InfoQ, 2013) documented the classic shift from Pure Pull to Redis push fan-out and then Hybrid read-time merging for multi-million-follower celebrities. However, exact internal thresholds and active-user cutoffs at X, Instagram, or TikTok today are proprietary and evolve continuously — never treat an old conference number as a universal constant.</li>
  <li><strong>Keep <code>FANOUT_MODE</code> feature-flagged for instant rollback &amp; safe schema evolution:</strong> Remembering the <code>03/07/2026</code> racing-deploy feed <code>500</code> outage on <code>cuongthai.com</code>, ship feed schema changes via expand-and-contract migrations (add <code>fanout_tier</code> with default <code>&#39;push&#39;</code> → backfill → deploy code → switch flag). Keep an operational kill-switch (<code>FANOUT_MODE = pull | hybrid</code> plus dynamic <code>PROMOTE_T</code> config) so on-call engineers can instantly divert a sudden viral spike to <code>pull</code> without redeploying!</li>
  <li><strong>Isolate high-write fan-out queues and protect <code>users.follower_count</code>:</strong> Even inside Hybrid, bucket push workers by follower size (e.g., <code>&lt; 1,000</code> vs <code>1,000..10,000</code>) with backpressure (<a href="/courses/system-design/learn?lessonSlug=sysd-3-3-hang-doi">Lesson 3.3</a>) so a burst of 9,000-follower accounts never delays 100-follower friends. Aggregate <code>follower_count</code> changes asynchronously instead of locking hot celebrity rows in PostgreSQL.</li>
  <li><strong>Monitor the four feed vitals &amp; load-test skew with k6:</strong> Alert on (1) <code>fanout_outbox_lag_seconds</code> (how far behind push workers are), (2) <code>feed_read_celeb_pull_p99</code> (are super-fans inflating read latency?), (3) <code>fanout_active_follower_ratio</code> (are you wasting writes on dormant accounts?), and (4) <code>feed_hydration_drop_ratio</code> (spiking tombstones/blocks indicating you need larger over-fetch). Validate skewed celebrity bursts in staging with k6 (covered in the <a href="/courses/performance-load-testing">Performance &amp; Load Testing</a> course).</li>
</ul>

<h3>8. What interviewers will ask</h3>

<ol>
  <li><strong>Intern / Fresher — "Explain Fan-Out on Write vs. Fan-Out on Read. Which one would you build for a 5,000-student campus app?"</strong>
    <p><em>Model answer:</em> Fan-out on Write (Push) pre-copies each new post ID into every follower&#39;s timeline, making reads <code>O(1)</code> but writes <code>O(followers)</code>. Fan-out on Read (Pull) writes once and merges followed authors at read time, making writes <code>O(1)</code> but reads <code>O(following)</code>. For a 5,000-student app on one VPS (like <code>cuongthai.com</code>), I would start with <strong>Pure Pull on PostgreSQL</strong> using composite/partial indexes — fast enough at low QPS, strongly consistent, and zero extra Redis RAM or queue complexity.</p>
    <p><em>Follow-up "why":</em> "When would you finally migrate off Pure Pull?" → When real metrics show <code>SELECT ... JOIN ... ORDER BY</code> scanning tens of thousands of rows per read (like the <code>20,301</code> rows + <code>USE TEMP B-TREE FOR ORDER BY</code> in Demo 2) and pushing PostgreSQL CPU or p95 latency past our SLO (e.g., &gt; 150 ms at peak).</p>
    <p><em>Common mistake:</em> Immediately proposing Kafka + Redis Cluster + Hybrid Fan-Out for 5,000 users, proving you over-engineer without checking QPS first.</p>
  </li>
  <li><strong>1–2 years — "Why do million-follower celebrities break Pure Push? What if we just give them a separate worker queue?"</strong>
    <p><em>Model answer:</em> A 5M-follower post creates 5M writes (100 s at 50k writes/s), causes Queue Head-of-Line Blocking for normal users (39.9 s p99 in Demo 3), wastes ~65% of writes on dormant accounts, and hammers the creator&#39;s <code>follows</code> shard. Giving celebrities a separate 20% queue lane protects normal users (7.5 ms p99), <em>but</em> does not solve the core problem: it stretches the celebrity&#39;s own delivery skew to ~200 s (so comments arrive minutes before the post!) and still burns millions of writes. Hybrid solves both by switching celebrities to <code>pull</code> (0 fan-out writes, 0 s skew).</p>
    <p><em>Follow-up "why":</em> "How do you prevent a deleted post or blocked user from showing up in already-pushed timelines?" → Store only <code>(post_id, author_id)</code> in timelines, filter <code>user_blocks</code> before merging, and batch-hydrate live rows <code>WHERE deleted_at IS NULL</code> on read (over-fetching slightly so a full page still returns).</p>
    <p><em>Common mistake:</em> Saying "delete the post synchronously from all 50,000 timelines" or "just add more workers to push faster."</p>
  </li>
  <li><strong>2–3 years — "How do you pick the Hybrid threshold <code>T</code>, and what happens when a creator hovers right around <code>T</code>?"</strong>
    <p><em>Model answer:</em> Never guess <code>10,000</code> blindly — run a threshold sweep against your actual follower histogram, read:write ratio, active-follower ratio, and infrastructure unit costs (in Demo 1, monthly cost formed a U-curve bottoming at <code>$2,240/mo</code> at <code>T = 50,000</code>, while <code>T = 10,000</code> halved peak write pressure at <code>$3,000/mo</code>). To stop accounts hovering near <code>T</code> from flapping back and forth (6 transitions in 12 days in Demo 3), use a <strong>hysteresis band</strong> (e.g., promote <code>push → pull</code> at <code>&gt;= 12,000</code>, demote <code>pull → push</code> only at <code>&lt;= 8,000</code>) paired with a lookback grace window so recent posts do not vanish during demotion.</p>
    <p><em>Follow-up "why":</em> "What if a user follows 500 celebrities — does Hybrid read latency blow up?" → Yes if unoptimized (200 ms sequentially in Demo 3). Fix it by caching the tiny global set of celebrity recent-post IDs in L1 app RAM (~3.05 MiB / ≈ 3.2 MB for 10,000 celebrities) and capping synchronous celebrity merges (e.g., <code>K &lt;= 50</code>).</p>
    <p><em>Common mistake:</em> Treating <code>T = 10,000</code> as a universal rule and ignoring tier-transition flapping or super-fan reads.</p>
  </li>
  <li><strong>Senior (3+ years) — "Walk me through the exact write path, database indexes, and failure recovery for <code>POST /v1/posts</code> at 10M DAU."</strong>
    <p><em>Model answer:</em> The client sends <code>POST /v1/posts</code> with an <code>Idempotency-Key</code> (protected by GateGuard rate limiting). Inside ONE PostgreSQL transaction, we check <code>UNIQUE (author_id, idempotency_key)</code>, insert the row with a time-ordered 64-bit ID (Snowflake/UUIDv7) and R2 media keys, and — only if <code>fanout_tier = &#39;push&#39;</code> — insert an event into <code>post_fanout_outbox</code>; then return <code>201 Created</code> immediately (&lt; 150 ms). For <code>pull</code>-tier authors, we update their tiny author-posts cache and enqueue nothing. Outbox relays use <code>FOR UPDATE SKIP LOCKED</code> to dispatch jobs to a queue; workers paginate active followers in 1,000-row cursor chunks via the covering index <code>follows(followee_id, created_at DESC, follower_id)</code> and perform idempotent timeline writes. If a spammer uses 9,900 bots just below <code>T</code>, per-author fan-out write budgets auto-divert them to <code>pull</code>.</p>
    <p><em>Follow-up "why":</em> "Why not update <code>users.follower_count</code> synchronously inside <code>POST /v1/me/following/{id}</code>?" → During a viral celebrity follow surge, tens of thousands of concurrent <code>UPDATE</code>s collide on one single PostgreSQL row lock; batch-aggregating increments asynchronously eliminates that hot-row bottleneck.</p>
    <p><em>Common mistake:</em> Dual-writing to PostgreSQL and Kafka/BullMQ without a transactional outbox, or forgetting the reverse covering index on <code>follows</code>.</p>
  </li>
</ol>

<h3>9. Step-by-step hands-on run</h3>

<p>Run all three scripts directly on your machine (requires Node 22.13+ for flag-free built-in <code>node:sqlite</code> on macOS, Windows, or Linux; older Node 22.x needs <code>node --experimental-sqlite</code>; zero external packages or servers required):</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. CampusPulse capacity, power-law skew, 7-threshold sweep &amp; 5M-celebrity blast radius</span>
node chay/sysd-6-1-mo-hinh-feed/01-uoc-luong-fanout-va-nguong.mjs

<span class="tok-comment"># 2. Real node:sqlite schema (two-sided indexes, outbox, blocks, tombstones) &amp; EXPLAIN QUERY PLAN</span>
node chay/sysd-6-1-mo-hinh-feed/02-mo-hinh-du-lieu-sqlite-pull-vs-push.mjs

<span class="tok-comment"># 3. Queue head-of-line blocking, hysteresis vs single threshold, and super-fan latency ceiling</span>
node chay/sysd-6-1-mo-hinh-feed/03-mo-phong-hang-doi-nguoi-noi-tieng-va-hysteresis.mjs</code></pre>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Stress-test a hyper-engaged platform and a 10M-follower megastar:</strong> Run <code>ACTIVE_RATIO=0.60 CELEB_FOLLOWERS=10000000 node chay/sysd-6-1-mo-hinh-feed/01-uoc-luong-fanout-va-nguong.mjs</code>. Observe how raising active followers from 35% to 60% shifts the U-shaped cost curve and doubles a celebrity&#39;s Pure Push time.</li>
    <li><strong>Grow post history 2.5× in SQLite:</strong> Run <code>POSTS_PER_AUTHOR=250 node chay/sysd-6-1-mo-hinh-feed/02-mo-hinh-du-lieu-sqlite-pull-vs-push.mjs</code>. Compare how many rows Pure Pull must scan versus Hybrid (which stays flat at <code>100</code> rows!) and verify that Hybrid still matches Pure Pull 20/20.</li>
    <li><strong>Simulate a 5M-follower celebrity and tighten the hysteresis band:</strong> Run <code>CELEB_FOLLOWERS=5000000 PROMOTE_T=11000 DEMOTE_T=9000 node chay/sysd-6-1-mo-hinh-feed/03-mo-phong-hang-doi-nguoi-noi-tieng-va-hysteresis.mjs</code>. Compare normal-post p99 latency under 1 FIFO queue vs Hybrid, observe how even a tighter <code>9k..11k</code> band still absorbs Days 2–6 churn while demoting 1 day earlier (Day 10 at 8,400 vs Day 11 under <code>8k..12k</code>), and verify Part B2&#39;s missing/duplicate post counts across both transition directions.</li>
    <li><strong>Draft a 1-page Fan-Out Decision ADR for LabFlow AI (CampusPulse):</strong> Pick your exact <code>(PROMOTE_T, DEMOTE_T)</code> band, active-follower lookback window (e.g., 14 or 30 days), L1 celebrity cache TTL, and rollback plan (<code>FANOUT_MODE</code>) — justifying every number from Demos 1–3.</li>
  </ol>
  <p><strong>Done when:</strong> Demo 1 prints <code>$2,700</code>/month at <code>T = 50,000</code> (<code>$5,240</code> for Pure Push) and <code>200.0 giay</code> (<code>120.0 giay</code> active-only) for the 10M-follower celebrity; Demo 2 prints <code>507.5x it hon (50751 -&gt; 100 dong)</code> with <code>CO (20/20 trung thu tu)</code>; Demo 3 prints <code>99868.0 ms</code> normal p99 (<code>499.90 s</code> skew on separated lanes) vs <code>6.0 ms</code> normal p99 / <code>0.00 s</code> skew on Hybrid, <code>Hysteresis = 2 lan</code> flips (promoting Day 07, demoting Day 10) vs <code>1 nguong = 6 lan</code>, and Part B2 prints <code>0</code> missing / <code>0</code> duplicates for both safe transitions.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Write Amplification (Fan-Out)</span><span class="v">The multiplier turning 1 user post into F timeline writes; under heavy-tailed skew, 0.15% of posts can cause over half of all writes.</span></div>
  <div class="kv"><span class="k">Power-Law Distribution</span><span class="v">Skewed social-graph distribution where most accounts have few followers while a tiny celebrity tail holds millions.</span></div>
  <div class="kv"><span class="k">Hybrid Fan-Out</span><span class="v">Pushing normal authors (&lt; T followers) to active followers&#39; timelines while pulling celebrity authors (&gt;= T) and K-way merging on read.</span></div>
  <div class="kv"><span class="k">Head-of-Line Blocking</span><span class="v">One massive celebrity fan-out job clogging a shared FIFO queue and delaying thousands of ordinary users&#39; posts behind it.</span></div>
  <div class="kv"><span class="k">Delivery Skew</span><span class="v">The time gap between the first and last follower receiving a celebrity&#39;s post under Push (causing replies to arrive before the post).</span></div>
  <div class="kv"><span class="k">Threshold Hysteresis</span><span class="v">Using two separate cutoffs (e.g., promote at 12k, demote at 8k) so creators hovering near T do not flap tiers repeatedly.</span></div>
  <div class="kv"><span class="k">Transactional Outbox</span><span class="v">Writing the post and its fan-out event in the same database transaction so crashes never silently lose fan-out jobs.</span></div>
  <div class="kv"><span class="k">K-Way Merge &amp; Hydration</span><span class="v">Merging 1 pre-computed inbox + K sorted celebrity streams in memory, filtering blocks, and batch-fetching live post bodies (dropping tombstones).</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>At <strong>10M DAU / 100:1 read-to-write</strong>, power-law skew dominates everything: just <strong><code>0.15%</code> of mega posts generate <code>52.2%</code></strong> of Pure Push writes (<code>21.55B/day</code> vs <code>1.5B/day</code> naive average). Always filter out dormant followers first (<code>35%</code> active cuts writes <code>2.86×</code>).</li>
  <li>Infrastructure cost across hybrid thresholds <code>T</code> forms a <strong>U-shaped curve</strong> (<code>$33,260/mo</code> Pure Pull → bottoming at <code>$2,240/mo</code> at <code>T = 50,000</code> → rising back to <code>$3,400/mo</code> Pure Push): pick <code>T</code> from your real follower histogram and write-worker budget, never by memorizing "10,000."</li>
  <li>A production feed schema needs <strong>two-sided covering indexes on <code>follows</code></strong>, monotonic time-ordered <code>post_id</code> + partial index <code>WHERE deleted_at IS NULL</code>, <code>UNIQUE (author_id, idempotency_key)</code>, async <code>follower_count</code>, and a <strong>transactional outbox</strong> so crashes never lose fan-out jobs.</li>
  <li>In Demo 2&#39;s <code>node:sqlite</code> benchmark, Hybrid matched Pure Pull <strong>20/20</strong> while scanning <strong><code>203.0×</code> fewer rows</strong> (<code>20,301 → 100</code>), surfacing a celebrity&#39;s new post at #1 immediately with <code>0</code> fan-out writes and filtering both blocked authors and soft-deleted tombstones on read.</li>
  <li>Separating celebrity push workers into a slow lane stops normal-post HOL blocking (<code>39.9 s → 7.5 ms</code>) but worsens celebrity skew to <code>199.9 s</code>; <strong>Hybrid + Hysteresis (<code>8k..12k</code>) + L1 celebrity RAM cache (<code>K &lt;= 50</code>)</strong> eliminates skew, stops flapping (<code>6 → 2</code> flips), and tames super-fan reads (<code>200.4 ms → 1.40 ms</code>).</li>
  <li>Next step: move the materialized timeline into real <strong>Redis Sorted Sets</strong>, design tie-free <strong>time + ID cursors</strong>, and handle <strong>inactive-user backfill</strong> in <a href="/courses/system-design/learn?lessonSlug=sysd-6-2-luu-feed">Lesson 6.2 — Storing and paginating feeds</a>.</li>
</ul>

<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Official Documentation (Indexes, Partial Indexes &amp; EXPLAIN)</span><span class="lc-sub">Reference for covering composite indexes, partial indexes (<code>WHERE deleted_at IS NULL</code>), transactions, and <code>SKIP LOCKED</code> outbox relays.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation (Sorted Sets &amp; Pipelining)</span><span class="lc-sub">Foundation for storing materialized timelines and batching celebrity pull slices via pipelining (deep dive in Lesson 6.2).</span></span>
</a>
<a class="link-card" href="https://github.com/donnemartin/system-design-primer" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">The System Design Primer (GitHub)</span><span class="lc-sub">Reference on back-of-the-envelope capacity planning, fan-out trade-offs, and read-heavy social timeline architectures.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google Site Reliability Engineering (SRE) Book</span><span class="lc-sub">Engineering principles for SLOs, queue overload isolation, graceful degradation, and safe rollout switches.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Documentation (node:sqlite &amp; perf_hooks)</span><span class="lc-sub">Reference for built-in <code>DatabaseSync</code> and high-resolution timers used to benchmark the feed data model locally.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 6 · Bài 6.1 · Case study: news feed và thông báo</span>
<h2>Mô hình dữ liệu và quyết định fan-out: khi nào đẩy, khi nào kéo, và cách chọn ngưỡng lai bằng con số</h2>
<p class="lead">Nói "dùng fan-out lai với ngưỡng 10.000 người theo dõi" là câu trả lời rất dễ đọc thuộc trong buổi phỏng vấn 45 phút — nhưng đoán mò con số đó ở production sẽ trả giá đắt. Chọn nhầm chiến lược hoặc nhầm ngưỡng, chỉ một bài đăng của <strong>người nổi tiếng 5.000.000 người theo dõi (follower)</strong> sẽ làm kẹt cứng hàng đợi worker hơn một phút, đốt hàng triệu lượt ghi vào tài khoản bỏ hoang, hoặc buộc mỗi lượt mở bảng tin phải JOIN hàng trăm bảng tới khi PostgreSQL gục ngã. Trong Chương 6, chúng ta thiết kế <strong>CampusPulse</strong> — bảng tin kỹ thuật &amp; cộng đồng sinh viên/cựu sinh viên trong <strong>LabFlow AI</strong> phục vụ <strong>10 triệu DAU</strong> (người dùng hoạt động hằng ngày), <strong>5 triệu bài mới/ngày</strong> và <strong>500 triệu lượt đọc feed/ngày</strong> (tỉ lệ <strong>đọc:ghi 100:1</strong>). Trong bài mở đầu này, bạn sẽ mô hình hoá phân phối đuôi dài và chi phí hạ tầng hằng tháng qua bảy mức ngưỡng, dựng lược đồ quan hệ thật có chỉ mục hai chiều, idempotency, tombstone và transactional outbox trên <code>node:sqlite</code>, rồi mô phỏng chặn đầu hàng đợi, vùng đệm chống rung lắc (hysteresis) và trần super-fan.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/api-design/learn?lessonSlug=api-11-3-feed-chat">API &amp; System Design — 11.4 Phỏng vấn: thiết kế API cho news feed</a>: khung trả lời phỏng vấn 45 phút cho app CLB 100.000 người theo dõi, hợp đồng REST cơ bản, ví dụ hộp thư ký túc xá, phép đo Redis push/pull nhập môn và phân trang offset vs cursor. Chương này <strong>không</strong> giảng lại phần đó — toàn bộ bài đi sâu vào mô hình dữ liệu production (chỉ mục đồ thị theo dõi hai chiều, partial index, bảng chặn, transactional outbox), ước lượng độ lệch đuôi dài &amp; chi phí theo ngưỡng, các điểm hỏng của người nổi tiếng triệu follower, vùng đệm hysteresis và cô lập hàng đợi.</p></div>

<p>Các bài tiếp theo trong Chương 6 nối thẳng từ mô hình dữ liệu và ranh giới fan-out của bài này: lưu timeline trong Redis Sorted Set, cursor thời gian + ID và xử lý người dùng lâu không vào (<a href="/courses/system-design/learn?lessonSlug=sysd-6-2-luu-feed">Bài 6.2</a>), xếp hạng từ thứ tự thời gian tới chấm điểm (<a href="/courses/system-design/learn?lessonSlug=sysd-6-3-xep-hang">Bài 6.3</a>), và hệ thống thông báo đa kênh có khử trùng &amp; gom lô (<a href="/courses/system-design/learn?lessonSlug=sysd-6-4-thong-bao">Bài 6.4</a>).</p>

<h3>1. Yêu cầu, SLO và cái bẫy phân phối đuôi dài của CampusPulse</h3>

<p>Mọi bảng tin (news feed) ngày đầu tiên đều trông cực kỳ đơn giản: một bảng <code>posts</code>, một bảng <code>follows</code> và một câu <code>SELECT ... JOIN ... ORDER BY created_at DESC LIMIT 20</code>. Câu SQL đó chạy rất mượt trên một VPS cho vài nghìn sinh viên. Thứ đánh sập nó khi lên quy mô lớn không chỉ là tổng lượng truy cập — mà là <strong>hai sự bất đối xứng xảy ra cùng lúc</strong>: (1) người dùng <em>đọc</em> bảng tin nhiều hơn <em>đăng bài</em> gấp <strong>100 lần</strong>, và (2) số người theo dõi tuân theo <strong>phân phối đuôi dài (power-law distribution)</strong> cực gắt — trong hồ sơ tải CampusPulse bên dưới, 97% bài đăng đến từ tác giả có dưới 10.000 người theo dõi, trong khi chỉ 0,15% bài đăng đến từ nhóm trên 250.000 người theo dõi (những tài khoản có hàng trăm nghìn tới hàng triệu follower).</p>

<p><strong>Liên tưởng đời thường:</strong> Hãy tưởng tượng bạn vận hành một khu ẩm thực hội chợ cho 50 trường đại học với hàng trăm quầy đồ ăn:</p>
<ul>
  <li><strong>Fan-out khi ghi (Push — đẩy):</strong> Cứ mỗi lần bất kỳ quầy nào nấu xong một món, nhân viên chạy bàn lập tức đóng hộp mang đặt sẵn lên khay của <em>mọi</em> thực khách có theo dõi quầy đó. Lúc thực khách ngồi xuống bàn ăn là có ngay — cực nhanh. Thảm hoạ xảy ra khi một <strong>đầu bếp ngôi sao có 5.000.000 người hâm mộ</strong> vừa nấu xong một món: toàn bộ nhân viên chạy bàn của cả hội chợ bỏ hết việc để đóng 5.000.000 hộp suốt hai tiếng, khiến mọi bàn khác ngồi chờ đói meo — mà 65% số hộp đó bị bỏ thiu vì khách còn chẳng đi hội chợ hôm nay!</li>
  <li><strong>Fan-out khi đọc (Pull — kéo):</strong> Không quầy nào giao sẵn cả. Hễ khách đói bụng thì tự đi bộ vòng qua đủ <strong>300 quầy</strong> mình theo dõi, ngó từng quầy xem có món mới không rồi tự nhặt 20 món mới nhất. Đầu bếp nấu siêu nhàn — kể cả ngôi sao — nhưng 29.000 khách mỗi giây đồng loạt tràn qua 300 quầy tạo ra gần <strong>9 triệu lượt hỏi quầy/giây</strong> làm vỡ trận toàn hội chợ.</li>
  <li><strong>Fan-out lai theo ngưỡng (Hybrid fan-out):</strong> Các quầy nhỏ vẫn đóng hộp đặt sẵn lên khay cho những vị khách gần đây có ghé hội chợ (người dùng hoạt động). Riêng các đầu bếp ngôi sao chỉ bày món mới ngay tại một quầy đảo trung tâm: khi khách ngồi xuống, họ nhận khay đồ ăn sẵn từ bạn bè <em>cộng thêm</em> ghé nhặt nhanh vài món mới của số ít ngôi sao mình theo dõi rồi ghép lại thành bữa ăn hoàn chỉnh.</li>
</ul>

<p>Trước khi viết một dòng SQL nào, hãy chốt <strong>bảng yêu cầu và SLO của CampusPulse</strong> (áp dụng <a href="/courses/system-design/learn?lessonSlug=sysd-0-2-yeu-cau">Bài 0.2</a> và <a href="/courses/system-design/learn?lessonSlug=sysd-1-4-slo-budget">Bài 1.4</a>):</p>

<table>
  <thead>
    <tr>
      <th>Chiều yêu cầu</th>
      <th>Mục tiêu cho CampusPulse (LabFlow AI)</th>
      <th>Hệ quả kiến trúc trực tiếp</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Quy mô &amp; tỉ lệ đọc:ghi</strong></td>
      <td><strong>10 triệu DAU</strong>, <strong>5 triệu bài/ngày</strong> (~58/s TB, ~289/s đỉnh 5×), <strong>500 triệu lượt đọc/ngày</strong> (~5.787/s TB, ~28.935/s đỉnh 5×)</td>
      <td>Tải thiên đọc <strong>100:1</strong>. Kéo thuần (Pure Pull) nhân 28.935 đọc/s với 300 người theo dõi = ~8,7 triệu lượt tra/giây.</td>
    </tr>
    <tr>
      <td><strong>Đồ thị &amp; độ lệch</strong></td>
      <td>Theo dõi một chiều; TB <strong>300 followee/người</strong>; <strong>35%</strong> follower hoạt động trong 30 ngày qua; tài khoản lớn tới <strong>5.000.000 follower</strong></td>
      <td>Phải lọc bỏ follower ngủ (dormant) khi đẩy VÀ tách người nổi tiếng khỏi đội worker đẩy.</td>
    </tr>
    <tr>
      <td><strong>SLO đọc (Đường nóng — luồng request trực tiếp người dùng đang chờ màn hình tải)</strong></td>
      <td>Độ sẵn sàng <strong>99,95%</strong> (~21,6 phút <em>ngân sách lỗi</em>/tháng — tổng thời gian lỗi tối đa cho phép trong tháng 30 ngày; xem <a href="/courses/system-design/learn?lessonSlug=sysd-1-4-slo-budget">Bài 1.4</a>); <strong>p95 &lt; 120 ms</strong>, <strong>p99 &lt; 250 ms</strong> đầu-cuối (95% / 99% số request nhanh hơn mức này)</td>
      <td>Đọc feed không thể chờ câu JOIN quét đĩa lớn hay 500 lệnh mạng tuần tự tới kho người nổi tiếng.</td>
    </tr>
    <tr>
      <td><strong>SLO ghi &amp; độ tươi</strong></td>
      <td><code>POST /v1/posts</code> trả <code>201</code> trong <strong>p95 &lt; 150 ms</strong>; bài thường xuất hiện ở feed follower hoạt động trong <strong>&lt; 5 s</strong> (<em>nhất quán cuối cùng</em> — feed follower đuổi kịp sau vài giây thay vì đồng thời trong cùng giao dịch); tác giả thấy bài mình <strong>ngay lập tức</strong></td>
      <td>Fan-out tới follower BẮT BUỘC chạy bất đồng bộ qua transactional outbox — tuyệt đối không chờ fan-out ngay trong request HTTP! Với bài của chính tác giả (<em>read-your-writes</em>), chèn thẳng ID bài vào inbox của chính tác giả ngay trong request ghi (hoặc đọc gộp từ bảng <code>posts</code>/cache của tác giả lúc mở feed).</td>
    </tr>
    <tr>
      <td><strong>Bất biến an toàn cứng</strong></td>
      <td>Không bao giờ hiện bài đã xoá mềm (<code>deleted_at</code>) hay bài của người đã chặn (<code>user_blocks</code>); đăng bài gửi lại an toàn bằng <code>Idempotency-Key</code></td>
      <td>Timeline chỉ lưu <strong>ID bài</strong>, không lưu bản sao nội dung; lọc chặn và bài xoá thực hiện lúc đọc/<em>bơm dữ liệu (hydration</em> — nạp nội dung đầy đủ từ cache/DB theo danh sách ID).</td>
    </tr>
  </tbody>
</table>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Biên &amp; API Gateway</span><span class="lz-v">Cloudflare / nginx + bộ giới hạn tần suất GateGuard (<a href="/courses/system-design/learn?lessonSlug=sysd-5-1-thuat-toan">Chương 5</a>) chặn bom spam fan-out trên <code>POST /v1/posts</code> và lũ cào dữ liệu trên <code>GET /v1/feed</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Dịch vụ ghi + Outbox</span><span class="lz-v">Ghi <code>posts</code> + <code>post_fanout_outbox</code> trong CÙNG MỘT giao dịch PostgreSQL (với tác giả tầng <code>push</code>), hoặc chỉ ghi <code>posts</code> + cache tác giả (với ngôi sao tầng <code>pull</code>). Ảnh/video lên thẳng Cloudflare R2 (<a href="/courses/system-design/learn?lessonSlug=sysd-3-4-luu-tru">Bài 3.4</a>).</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Worker Fan-out nền</span><span class="lz-v">Đọc sự kiện outbox qua hàng đợi (<a href="/courses/system-design/learn?lessonSlug=sysd-3-3-hang-doi">Bài 3.3</a>), phân trang follower hoạt động theo từng lô 1.000 người bằng chỉ mục <code>idx_follows_followee</code>, rồi đẩy <code>(post_id, author_id)</code> vào timeline vật hoá.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · Trộn đọc &amp; Hydration</span><span class="lz-v">Đọc 1 timeline dựng sẵn + bài mới từ các tài khoản tầng <code>pull</code> người dùng theo dõi, chạy <strong>trộn K luồng (K-way merge</strong> — ghép K danh sách ID đã sắp sẵn thành 1 danh sách mà không phải sắp xếp lại toàn bộ) trong RAM, lọc <code>user_blocks</code>, rồi bơm nội dung (hydration — nạp chữ/ảnh theo ID) theo lô và loại bài đã xoá.</span></div>
</div>

<div class="note-ct"><p><strong>Liên hệ thực tế (<code>cuongthai.com</code>):</strong> Trên một VPS duy nhất <strong>6 GB RAM</strong> chạy Next.js, Express, PostgreSQL và Redis sau Cloudflare + nginx (ảnh/video để trên Cloudflare R2), đừng vội dựng hàng đợi fan-out ngay ngày đầu! Ở mức vài nghìn người dùng, <strong>Pure Pull ngay trên PostgreSQL</strong> kèm chỉ mục tổ hợp chỉ tốn vài mili-giây, không tốn thêm một MB RAM Redis nào cho timeline và không phải vận hành worker. Đồng thời hãy nhớ sự cố thật ngày <strong>03/07/2026 trên <code>cuongthai.com</code></strong>: hai quy trình deploy tự chạy khi push lên <code>main</code> đua nhau khiến schema CSDL đi sau ảnh backend mới, làm <strong>feed trả lỗi HTTP 500</strong>. Khi bảng tin có thêm các cột/bảng như <code>fanout_tier</code>, <code>post_fanout_outbox</code> và chỉ mục tổ hợp, kỷ luật di chuyển schema (expand-and-contract + một script deploy duy nhất) quan trọng chẳng kém gì thuật toán fan-out.</p></div>

<h3>2. Số liệu trước: ước lượng tải, độ lệch đuôi dài và quét ngưỡng fan-out lai</h3>

<p>Đừng bao giờ chọn ngưỡng fan-out bằng cảm tính. Demo 1 (<code>chay/sysd-6-1-mo-hinh-feed/01-uoc-luong-fanout-va-nguong.mjs</code>) mô hình hoá phân phối đuôi dài 6 tầng của CampusPulse (từ tài khoản nhỏ TB <code>120</code> follower tới mega TB <code>1.500.000</code> follower, tổng tỉ lệ bài = <code>100%</code> và tổng trung bình người đọc theo dõi = <code>300</code>), sau đó quét qua <strong>bảy cấu hình ngưỡng</strong> — từ <code>Pure Pull (T=0)</code> tới <code>Pure Push (T=vô cực)</code> — để tính tổng ops/s lúc đỉnh, số worker, số shard Redis và chi phí hạ tầng tham khảo hằng tháng:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-6-1-mo-hinh-feed/01-uoc-luong-fanout-va-nguong.mjs (6 tang duoi dai &amp; quet nguong T)</span>
const TIERS = [
  { id: &#39;nano&#39;,   label: &#39;&lt;= 500&#39;,     maxF: 500,      avgF: 120,       postShare: 0.8200, followShare: 230 },
  { id: &#39;micro&#39;,  label: &#39;501 - 5k&#39;,   maxF: 5_000,    avgF: 1_800,     postShare: 0.1200, followShare: 45  },
  { id: &#39;mid&#39;,    label: &#39;5k - 10k&#39;,   maxF: 10_000,   avgF: 7_500,     postShare: 0.0300, followShare: 13  },
  { id: &#39;rising&#39;, label: &#39;10k - 50k&#39;,  maxF: 50_000,   avgF: 25_000,    postShare: 0.0200, followShare: 7   },
  { id: &#39;macro&#39;,  label: &#39;50k - 250k&#39;, maxF: 250_000,  avgF: 120_000,   postShare: 0.0085, followShare: 4   },
  { id: &#39;mega&#39;,   label: &#39;&gt; 250k&#39;,     maxF: Infinity, avgF: 1_500_000, postShare: 0.0015, followShare: 1   },
];

<span class="tok-comment">// Voi moi nguong ung vien T: tac gia maxF &lt;= T day toi follower hoat dong; vuot T thi keo luc doc</span>
for (const r of tierRows) {
  if (r.maxF &lt;= cfg.T) pushWritesDay += r.writesAll * ACTIVE_RATIO;
  else pullAccountsPerRead += r.followShare;
}</code></pre>

<p>Output chạy thật trên máy soạn (macOS arm64, Node v26.8.1 — phép tính tất định, ra y hệt trên mọi hệ điều hành; đơn giá máy chủ và năng lực mỗi node ở Phần B là <strong>giả định mô hình ước lượng công khai</strong> để bạn tự đổi qua biến môi trường):</p>

<div class="out">=== PHAN A: QUY MO &amp; PHAN PHOI DUOI DAI CUA CAMPUSPULSE ===
Gia dinh: DAU = 10,000,000 | Bai moi/ngay = 5,000,000 | Doc feed/ngay = 500,000,000 (100:1) | Dinh = 5x | Ty le follower hoat dong = 35%
- Luu luong GHI (POST /v1/posts): TB = 57.9 req/s | Dinh (5x) = 289.4 req/s
- Luu luong DOC (GET /v1/feed)  : TB = 5,787.0 req/s | Dinh (5x) = 28,935.2 req/s

Tang tac gia  | Ty le bai | Bai/ngay   | TB follower | Ghi fan-out (tat ca)/ngay | Ty trong ghi
------------------------------------------------------------------------------------------------
&lt;= 500        |    82.00% |  4,100,000 |         120 |                    492.0M |         2.3%
501 - 5k      |    12.00% |    600,000 |       1,800 |                  1,080.0M |         5.0%
5k - 10k      |     3.00% |    150,000 |       7,500 |                  1,125.0M |         5.2%
10k - 50k     |     2.00% |    100,000 |      25,000 |                  2,500.0M |        11.6%
50k - 250k    |     0.85% |     42,500 |     120,000 |                  5,100.0M |        23.7%
&gt; 250k        |     0.15% |      7,500 |   1,500,000 |                 11,250.0M |        52.2%
------------------------------------------------------------------------------------------------
Tong Pure Push (tat ca follower): 21.55 ty luot ghi/ngay (249,387 writes/s TB | 1,246,933 writes/s dinh)
Tong Pure Push (chi 35% active): 7.54 ty luot ghi/ngay (87,285 writes/s TB | 436,427 writes/s dinh)

=== PHAN B: QUET NGUONG FAN-OUT LAI (HYBRID THRESHOLD T, CHI DAY FOLLOWER HOAT DONG) ===
Chien luoc            | Push active/s (dinh) | Pull/lan doc | Tong ops/s (dinh) | Worker | Redis shard | Chi phi/thang
----------------------------------------------------------------------------------------------------------------------
Pure Pull (T=0)       |                    0 |     300 (+0) |         8,680,556 |      0 |         109 |       $33,260
Hybrid (T=500)        |                9,965 |      70 (+1) |         2,064,363 |      2 |          26 |       $11,320
Hybrid (T=5,000)      |               31,840 |      25 (+1) |           784,155 |      2 |          10 |        $4,680
Hybrid (T=10,000)     |               54,627 |      12 (+1) |           430,784 |      3 |           6 |        $3,000
Hybrid (T=50,000)     |              105,263 |       5 (+1) |           278,874 |      5 |           4 |        $2,240
Hybrid (T=250,000)    |              208,562 |       1 (+1) |           266,432 |      9 |           4 |        $2,320
Pure Push (T=vo cuc)  |              436,427 |       0 (+1) |           465,362 |     18 |           6 |        $3,400

=== PHAN C: BAN KINH PHA HUY CUA 1 BAI DANG TU NGUOI NOI TIENG (5,000,000 FOLLOWER) ===
- Pure Push (tat ca follower)  : 5,000,000 luot ghi (5,000 chunk x 1,000) | Mat 100.0 giay o 50,000 writes/s | RAM +305.2 MiB (gia dinh 64 B/muc ZSET)
- Lang phi cho follower ngu    : 3,250,000 luot ghi (65%) vao tai khoan khong mo app 30 ngay qua
- Pure Push (chi active 35%)   : 1,750,000 luot ghi | Van mat 35.0 giay | RAM +106.8 MiB (gia dinh 64 B/muc ZSET)
- Hybrid (fanout_tier='pull')  : 1 ghi PostgreSQL + 1 ghi cache tac gia | Do tre fan-out = 0.0 giay | Lang phi = 0 luot ghi</div>

<p>Đọc kỹ ba bảng số liệu này — bốn sự thật kỹ thuật không hề hiển nhiên lập tức lộ diện:</p>

<ol>
  <li><strong>Phân phối đuôi dài đập tan phép tính "lấy trung bình":</strong> Nếu bạn ngây thơ nhân <code>5.000.000 bài/ngày × 300 follower TB</code>, bạn sẽ tính ra <code>1,5 tỉ</code> lượt ghi/ngày và cấp thiếu hạ tầng trầm trọng. Vì nhóm tác giả lớn đăng đều và phủ tệp khổng lồ, Pure Push thật sự phát sinh tới <strong><code>21,55 tỉ</code> lượt ghi/ngày</strong> (đỉnh <code>1.246.933 writes/s</code>) — <strong>gấp 14,4 lần</strong> phép tính trung bình! Chỉ riêng <strong><code>0,15%</code> số bài</strong> (nhóm mega &gt; 250k) đã tạo ra <strong><code>52,2%</code></strong> tổng số lượt ghi, còn top <strong><code>3,0%</code></strong> (&gt; 10k follower) tạo ra tới <strong><code>87,5%</code></strong> tổng tải ghi!</li>
  <li><strong>Lọc bỏ follower "ngủ" cho mức giảm 2,86× miễn phí trước cả khi đổi kiến trúc:</strong> Chỉ cần không đẩy bài vào timeline của tài khoản không mở app trong 30 ngày qua (<code>65%</code> ngủ → còn <code>35%</code> hoạt động), tổng ghi Pure Push giảm từ <code>21,55 tỉ</code> xuống <code>7,54 tỉ</code> lượt/ngày (cách dựng lại feed khi người dùng ngủ quay lại sẽ học kỹ ở <a href="/courses/system-design/learn?lessonSlug=sysd-6-2-luu-feed">Bài 6.2</a>).</li>
  <li><strong>Chi phí hạ tầng theo ngưỡng <code>T</code> tạo thành một đường cong chữ U cực rõ:</strong> Pure Pull (<code>T = 0</code>) vọt lên đỉnh <code>8,68 triệu ops/s</code> (<code>109</code> shard Redis, <strong><code>$33.260/tháng</code></strong>). Nâng dần <code>T</code> làm chi phí lao dốc mạnh: <code>$11.320</code> (<code>T=500</code>) → <code>$4.680</code> (<code>T=5k</code>) → <code>$3.000</code> (<code>T=10k</code>) → chạm đáy <strong><code>$2.240/tháng</code> tại <code>T = 50.000</code></strong> (chỉ <code>5</code> nguồn kéo/lần đọc, <code>4</code> shard Redis, <code>5</code> worker) — rồi tăng ngược lại lên <code>$2.320</code> (<code>T=250k</code>) và <code>$3.400</code> (<code>Pure Push</code>, <code>18</code> worker) kèm độ trễ đuôi thảm hoạ! Đây là bằng chứng vì sao học vẹt "luôn lấy <code>T = 10.000</code>" là sai: với hồ sơ tải CampusPulse, <strong><code>T = 50.000</code> mới tối ưu tổng chi phí</strong> (một bài tối đa chỉ đẩy <code>50.000 × 35% = 17.500</code> lượt = <code>0,35 giây</code> ở 50k writes/s), còn <strong><code>T = 10.000</code></strong> được chọn khi bạn muốn giảm một nửa áp lực đỉnh cho worker ghi (<code>54,6k</code> so với <code>105,3k writes/s</code>) và chấp nhận trộn 12 tài khoản lớn lúc đọc.</li>
  <li><strong>Bán kính phá huỷ của 1 bài đăng từ người nổi tiếng 5 triệu follower:</strong> Ngay cả khi chia lô 1.000 follower ở tốc độ <code>50.000 writes/s</code>, đẩy tới đủ 5.000.000 follower tốn <strong><code>100,0 giây</code></strong> (lọc còn 35% active vẫn tốn <strong><code>35,0 giây</code></strong>), lãng phí <strong><code>3.250.000 lượt ghi</code></strong> cho tài khoản ngủ, và ghi thêm <strong><code>+305,2 MiB</code></strong> dữ liệu timeline Redis (giả định <code>64 B</code>/mục ZSET: <code>5.000.000 × 64 B ≈ 305,2 MiB</code>; ngay cả khi chỉ đẩy <code>35%</code> active vẫn tốn <code>+106,8 MiB</code>) chỉ cho <em>một</em> bài viết. Với Hybrid (<code>fanout_tier = &#39;pull&#39;</code>), bài đó chỉ tốn <strong>1 lượt ghi PostgreSQL + 1 lượt ghi cache tác giả, độ trễ fan-out <code>0,0 giây</code> và <code>0</code> lượt ghi thừa</strong>.</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — tính toán sức chứa fan-out từ số follower trung bình hoặc chép cứng "<code>T = 10.000</code>" mà không đo phân phối follower thật của sản phẩm mình.</strong> Phép tính trung bình bỏ sót hoàn toàn phần đuôi người nổi tiếng (lệch hơn một bậc độ lớn), còn ngưỡng cố định trong sách không phản ánh đúng tỉ lệ đọc:ghi, tỉ lệ người dùng hoạt động và cấu trúc chi phí cụm của bạn. Luôn chạy truy vấn phân vị (<code>p50</code>, <code>p95</code>, <code>p99</code>, <code>p99.9</code>) trên dữ liệu thật rồi quét ngưỡng như Demo 1 trước khi chốt <code>T</code>.</p></div>

<h3>3. Mô hình dữ liệu production: lược đồ PostgreSQL, chỉ mục hai chiều và transactional outbox</h3>

<p>Kiến trúc fan-out chỉ chạy ổn khi <strong>lược đồ cơ sở dữ liệu bên dưới</strong> phục vụ tốt cả hai chiều của đồ thị theo dõi, bảo đảm <strong>không bao giờ rớt việc fan-out khi app sập</strong>, và giữ vững <strong>quyền riêng tư / xoá bài</strong> mà không phải đi sửa hàng triệu timeline. Hãy xem kỹ lược đồ PostgreSQL chuẩn production dưới đây <em>(đoạn DDL PostgreSQL minh hoạ — không chạy trực tiếp trong sandbox; hành vi tương đương trên lược đồ y hệt được chạy thật trong Demo 2 SQLite ngay phía dưới)</em>:</p>

<pre><code class="language-sql"><span class="tok-comment">-- Luoc do PostgreSQL production minh hoa (khong chay trong sandbox; ban tuong duong chay o Demo 2 SQLite)</span>
CREATE TABLE users (
  user_id         BIGINT PRIMARY KEY,
  handle          TEXT NOT NULL UNIQUE,
  follower_count  INTEGER NOT NULL DEFAULT 0,          <span class="tok-comment">-- Cap nhat bat dong bo theo lo (khong khoa dong nong!)</span>
  fanout_tier     TEXT NOT NULL DEFAULT &#39;push&#39;
                  CHECK (fanout_tier IN (&#39;push&#39;, &#39;pull&#39;)),
  tier_updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_active_at  TIMESTAMPTZ NOT NULL DEFAULT now()   <span class="tok-comment">-- Dung de bo qua nguoi dung ngu khi day fan-out</span>
);

<span class="tok-comment">-- Do thi theo doi: MAU TRUY CAP HAI CHIEU bat buoc phai co HAI CHI MUC bo tro!</span>
CREATE TABLE follows (
  follower_id     BIGINT NOT NULL REFERENCES users(user_id),
  followee_id     BIGINT NOT NULL REFERENCES users(user_id),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (follower_id, followee_id)               <span class="tok-comment">-- Chieu 1: &quot;User U dang theo doi ai?&quot; (duong doc + pull celeb)</span>
);
CREATE INDEX idx_follows_followee
  ON follows (followee_id, created_at DESC, follower_id); <span class="tok-comment">-- Chieu 2: &quot;Ai dang theo doi tac gia A?&quot; (fan-out theo cursor!)</span>

<span class="tok-comment">-- Bai dang: ID tang theo thoi gian (Bai 3.5: Snowflake 64-bit kieu BIGINT, hoac cot UUID neu dung UUIDv7 128-bit), key R2, xoa mem tombstone, idempotency</span>
CREATE TABLE posts (
  post_id         BIGINT PRIMARY KEY,                  <span class="tok-comment">-- Snowflake 64-bit tang theo thoi gian: tranh chia trang B-tree ngau nhien</span>
  author_id       BIGINT NOT NULL REFERENCES users(user_id),
  body            TEXT NOT NULL,
  media_keys      TEXT[] NOT NULL DEFAULT &#39;{}&#39;,        <span class="tok-comment">-- Khoa doi tuong tren Cloudflare R2 (khong luu anh trong PG!)</span>
  visibility      TEXT NOT NULL DEFAULT &#39;public&#39;
                  CHECK (visibility IN (&#39;public&#39;, &#39;followers&#39;)),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at      TIMESTAMPTZ,                         <span class="tok-comment">-- Dau xoa mem (tombstone): hydration luc doc tu dong bo qua</span>
  idempotency_key TEXT,
  UNIQUE (author_id, idempotency_key)                  <span class="tok-comment">-- Gui lai tren mang chập chon khong tao bai trung / fan-out kep</span>
);
CREATE INDEX idx_posts_author_active
  ON posts (author_id, post_id DESC)
  WHERE deleted_at IS NULL;                            <span class="tok-comment">-- Partial index: keo top 20 bai cua celeb trong tich tac</span>

CREATE TABLE user_blocks (
  blocker_id      BIGINT NOT NULL,
  blocked_id      BIGINT NOT NULL,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (blocker_id, blocked_id)
);

<span class="tok-comment">-- Transactional Outbox: commit trong CUNG giao dich voi INSERT INTO posts (khong bao gio mat su kien!)</span>
CREATE TABLE post_fanout_outbox (
  outbox_id       BIGSERIAL PRIMARY KEY,
  post_id         BIGINT NOT NULL,
  author_id       BIGINT NOT NULL,
  status          TEXT NOT NULL DEFAULT &#39;pending&#39; CHECK (status IN (&#39;pending&#39;, &#39;dispatched&#39;)),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_outbox_pending ON post_fanout_outbox (outbox_id) WHERE status = &#39;pending&#39;;</code></pre>

<p>Hãy chú ý năm quyết định thiết kế lược đồ tạo nên sự khác biệt giữa hệ thống thật và bài tập CRUD cơ bản:</p>
<ol>
  <li><strong>Chỉ mục bao phủ (covering index) hai chiều trên <code>follows</code>:</strong> Khoá chính <code>(follower_id, followee_id)</code> trả lời câu hỏi "người đọc <code>U</code> đang theo dõi ai?" (cần lúc đọc để tìm các ngôi sao tầng <code>pull</code>). Chỉ mục phụ <code>(followee_id, created_at DESC, follower_id)</code> (<a href="/courses/postgresql/learn?lessonSlug=postgresql-9-2-to-hop-covering">bài <code>postgresql-9-2</code> — Chỉ mục tổ hợp &amp; covering</a>) trả lời "lấy 1.000 follower tiếp theo của tác giả <code>A</code>" theo con trỏ — không dùng <code>OFFSET</code> chậm và tránh chạm bảng chính (heap) qua index-only scan khi <em>visibility map</em> còn sạch (tức autovacuum chạy đủ kịp trên bảng ghi nhiều)!</li>
  <li><strong><code>post_id</code> tăng theo thời gian + chỉ mục bán phần (partial index) trên <code>posts</code>:</strong> Dùng ID có thứ tự thời gian như Snowflake 64-bit (Twitter, 2010 — có sẵn 12 bit bộ đếm thứ tự trong mỗi mili-giây) hoặc UUIDv7 128-bit (RFC 9562, 2024 — xem <a href="/courses/system-design/learn?lessonSlug=sysd-3-5-dinh-danh">Bài 3.5</a>; gần như duy nhất nhờ phần bit ngẫu nhiên, còn muốn đảm bảo thứ tự chặt trong cùng một mili-giây cần thêm bộ đếm đơn điệu/sequence) giúp sắp xếp theo <code>post_id DESC</code> đúng thứ tự thời gian và tách rõ bài trùng mili-giây. Ghép với partial index <code>(author_id, post_id DESC) WHERE deleted_at IS NULL</code> (<a href="/courses/postgresql/learn?lessonSlug=postgresql-9-3-khong-dung-selectivity-partial">bài <code>postgresql-9-3</code> — Độ chọn lọc &amp; partial index</a>) biến mỗi lần kéo bài người nổi tiếng thành một lượt đọc dải chỉ mục cực gọn.</li>
  <li><strong>Transactional Outbox (<code>post_fanout_outbox</code> — hộp thư đi theo giao dịch):</strong> Nếu server Express chạy <code>INSERT INTO posts</code> xong mới gọi <code>bullmqQueue.add(...)</code> riêng lẻ, chỉ cần tiến trình sập hoặc Redis chớp mạng ở giữa là bài đăng mất fan-out vĩnh viễn (lỗi ghi kép — dual-write!). Ghi cả <code>posts</code> lẫn <code>post_fanout_outbox</code> trong <strong>cùng một giao dịch PostgreSQL nguyên tử</strong> (<a href="/courses/postgresql/learn?lessonSlug=postgresql-11-1-giao-dich">bài <code>postgresql-11-1</code> — Giao dịch</a> và <a href="/courses/api-design/learn?lessonSlug=api-12-3-mo-rong">bài <code>api-12-3</code> — 12.5 Cache, transactional outbox &amp; hàng đợi</a>) bảo đảm mọi bài tầng <code>push</code> chắc chắn được worker chuyển tiếp đi bằng <code>SELECT ... FOR UPDATE SKIP LOCKED</code> (lưu ý: SQLite không có <code>SKIP LOCKED</code> — đây là tính năng khoá đồng thời riêng của PostgreSQL cho nhiều worker chạy song song).</li>
  <li><strong><code>UNIQUE (author_id, idempotency_key)</code>:</strong> Khi sinh viên dùng Wi-Fi trường chập chờn bấm gửi lại <code>POST /v1/posts</code>, ràng buộc duy nhất chặn đứng việc tạo hai bài trùng và kích hoạt hai đợt fan-out!</li>
  <li><strong>Cập nhật <code>follower_count</code> bất đồng bộ (không <code>UPDATE users</code> đồng bộ khi bấm Theo dõi):</strong> Nếu 50.000 người cùng bấm theo dõi một tài khoản ngôi sao mới mở trong một phút, chạy <code>UPDATE users SET follower_count = follower_count + 1 WHERE user_id = 1</code> đồng bộ sẽ khiến cả 50.000 request xếp hàng tranh chấp đúng một khoá dòng PostgreSQL (<a href="/courses/postgresql/learn?lessonSlug=postgresql-11-4-khoa-deadlock">bài <code>postgresql-11-4</code> — Khoá dòng &amp; deadlock</a>). Hãy gom lượt tăng trong Redis/hàng đợi rồi xả theo lô vài giây một lần.</li>
</ol>

<p>Giờ chạy thật đúng mô hình dữ liệu này trên <code>node:sqlite</code>! Demo 2 (<code>chay/sysd-6-1-mo-hinh-feed/02-mo-hinh-du-lieu-sqlite-pull-vs-push.mjs</code>) nạp <strong>4.000 người dùng</strong> (3 người nổi tiếng có 3.000 follower mỗi người + 3.997 người dùng thường), <code>100</code> bài/tác giả được theo dõi (hơn <strong>20.300 bài</strong> trong đồ thị người đọc), một tác giả bị chặn và một bài đã xoá mềm, rồi đo thật idempotency, outbox, chi phí ghi, chi phí đọc, số dòng phải quét và <code>EXPLAIN QUERY PLAN</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-6-1-mo-hinh-feed/02-mo-hinh-du-lieu-sqlite-pull-vs-push.mjs (ghi nguyen tu + outbox theo tang)</span>
function createPost({ authorId, body, idempotencyKey }) {
  db.exec(&#39;BEGIN IMMEDIATE&#39;);
  try {
    const existing = selExistingIdem.get(authorId, idempotencyKey);
    if (existing) { db.exec(&#39;COMMIT&#39;); return { postId: existing.post_id, deduplicated: true, enqueuedOutbox: false }; }
    const { fanout_tier } = selUserTier.get(authorId);
    const pid = ++nextPostId;
    insPost.run(pid, authorId, body, baseTs + pid, null, idempotencyKey);
    let enqueuedOutbox = false;
    if (fanout_tier === &#39;push&#39;) { insOutbox.run(pid, authorId, baseTs + pid); enqueuedOutbox = true; }
    db.exec(&#39;COMMIT&#39;);
    return { postId: pid, deduplicated: false, enqueuedOutbox, tier: fanout_tier };
  } catch (err) { db.exec(&#39;ROLLBACK&#39;); throw err; }
}</code></pre>

<p>Output đo thật trong một lần chạy trên máy soạn (macOS arm64, Node v26.8.1, <code>node:sqlite</code> tích hợp sẵn — thời gian mili-giây trên máy bạn sẽ khác; hãy chú ý kỹ số dòng quét tất định và kế hoạch truy vấn <code>EXPLAIN QUERY PLAN</code>):</p>

<div class="out">=== PHAN A: GHI BAI CO IDEMPOTENCY-KEY &amp; TRANSACTIONAL OUTBOX ===
- Tac gia thuong (id=201, tier=push) lan 1: post_id=1020301 | deduplicated=false | outbox=true
- Tac gia thuong (id=201) gui lai (retry) : post_id=1020301 | deduplicated=true | outbox=false
- Nguoi noi tieng (id=1, tier=pull)       : post_id=1020302 | deduplicated=false | outbox=false
- Tong su kien trong post_fanout_outbox   : 1 (chi 1 bai thuong, 0 bai celeb)

=== PHAN B: SO SANH CHI PHI GHI FAN-OUT TREN SQLITE ===
- Tac gia thuong (120 follower) | Pure Push (tat ca)     :   120 dong feed_inbox | 0.15 ms
- Tac gia thuong (120 follower) | Hybrid (chi active)    :    55 dong feed_inbox | 0.15 ms
- Nguoi noi tieng (3000 follower) | Pure Push (tat ca) :  3000 dong feed_inbox | 3.47 ms
- Nguoi noi tieng (3000 follower) | Hybrid (tier=pull) :     0 dong feed_inbox | 0.00 ms (0 fan-out write)

=== PHAN C: SO SANH DOC FEED (TRUNG BINH 50 LAN, LIMIT 20, NGUOI DOC id=100) ===
- Pure Pull (SQL JOIN 203 followees + ORDER BY) : 0.180 ms/lan | quet 20301 dong | top1=1020302 (author=1)
- Pure Push (doc feed_inbox, thieu celeb)       : 0.023 ms/lan | quet   20 dong | top1=1020301 (author=201)
- Hybrid (inbox + 3 celeb + K-way merge + loc)  : 0.122 ms/lan | quet  100 dong | top1=1020302 (author=1)

=== PHAN D: KIEM CHUNG DUNG DAN &amp; EXPLAIN QUERY PLAN ===
- Hybrid khop 100% ket qua voi Pure Pull?       : CO (20/20 trung thu tu)
- Giam so dong phai quet (Pure Pull / Hybrid)   : 203.0x it hon (20301 -&gt; 100 dong)
- Bai da xoa mem (post_id=1020099) bi loc bo? : CO (an toan)
- Bai tac gia bi chan (post_id=1020102) bi loc? : CO (an toan)
- Bai moi cua celeb_1 (post_id=1020302) len top 1?: CO (ngay lap tuc)

--- EXPLAIN QUERY PLAN: Pure Pull (SQL JOIN) ---
  SEARCH f USING COVERING INDEX sqlite_autoindex_follows_1 (follower_id=?)
  SEARCH p USING INDEX idx_posts_author_active (author_id=?)
  CORRELATED SCALAR SUBQUERY 1
  SEARCH b USING COVERING INDEX sqlite_autoindex_user_blocks_1 (blocker_id=? AND blocked_id=?)
  USE TEMP B-TREE FOR ORDER BY
--- EXPLAIN QUERY PLAN: Author Recent Posts (Partial Index) ---
  SEARCH posts USING INDEX idx_posts_author_active (author_id=?)
--- EXPLAIN QUERY PLAN: Paginating Followers (Covering Index) ---
  SEARCH follows USING COVERING INDEX idx_follows_followee (followee_id=?)</div>

<p>Đọc kỹ Phần C và Phần D — chính các dòng <code>EXPLAIN QUERY PLAN</code> mới kể câu chuyện production thật sự, chứ không phải con số mili-giây trong RAM:</p>
<ul>
  <li><strong>Nhìn vào <code>USE TEMP B-TREE FOR ORDER BY</code> và <code>20.301</code> dòng bị quét:</strong> Vì Demo 2 chạy SQLite hoàn toàn trong RAM (<code>:memory:</code>) trên CPU Apple Silicon, sắp xếp <code>20.301</code> dòng trong bộ nhớ chỉ mất <code>0,180 ms</code>. Đừng để con số mili-giây trong RAM đánh lừa bạn! Trên máy chủ PostgreSQL thật chứa 500 triệu bài nằm rải rác trên trang đĩa (hoặc chia mảnh trên nhiều shard), quét <code>20.301</code> bài từ 203 tác giả ngẫu nhiên rồi dựng cây sắp xếp tạm ở tốc độ <strong>28.935 lượt đọc/giây</strong> sẽ bóp nghẹt đĩa và CPU. Trong khi đó, Hybrid chỉ chạm đúng <strong><code>100</code> dòng</strong> (40 dòng inbox + 3 × 20 dòng celeb) — <strong>giảm <code>203,0 lần</code> khối lượng quét</strong> — và ở production (<a href="/courses/system-design/learn?lessonSlug=sysd-6-2-luu-feed">Bài 6.2</a>), 100 mục đó còn nằm nóng sẵn trong Redis Sorted Set!</li>
  <li><strong>Khớp 100% kết quả với Pure Pull, không rò rỉ dữ liệu xoá/chặn:</strong> Hybrid trả ra <strong>đúng 20 bài theo đúng thứ tự</strong> như Pure Pull, đưa bài mới tinh của <code>celeb_1</code> (<code>1020302</code>) lên vị trí #1 ngay lập tức với <code>0</code> lượt ghi fan-out, và loại sạch cả bài đã xoá mềm (<code>1020099</code>) lẫn bài của tác giả bị chặn (<code>1020102</code>) dù ID của chúng vẫn còn nằm trong <code>feed_inbox</code>! Chú ý kỹ mẹo lấy dư (over-fetch) <code>40</code> mục từ inbox và bơm dữ liệu (hydration) <code>25</code> ứng viên chỉ trong <strong>một câu SQL lô <code>WHERE post_id IN (...)</code></strong>: nếu có 2–3 bài bị xoá hay bị chặn, trang kết quả vẫn đủ tròn 20 bài mà không sinh bão truy vấn N+1.</li>
  <li><strong>Hai kế hoạch chỉ mục gọn gàng:</strong> Kéo bài mới của người nổi tiếng dùng thẳng <code>idx_posts_author_active (author_id=?)</code> không cần sắp xếp tạm, còn phân trang danh sách follower của tác giả dùng thẳng chỉ mục bao phủ <code>idx_follows_followee (followee_id=?)</code>!</li>
</ul>

<h3>4. Fan-out khi ghi, khi đọc và fan-out lai: đường ống xử lý và bài toán người nổi tiếng triệu follower</h3>

<p>Giờ hãy nâng góc nhìn từ bảng SQL lên <strong>luồng dữ liệu lúc chạy (runtime data flow)</strong> của hệ thống Hybrid. Mọi lượt đăng bài và mọi lượt mở feed đi theo hai đường ống tách bạch:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Ghi 1</span><span class="lz-t">Commit PG nguyên tử</span><span class="lz-d">Kiểm <code>Idempotency-Key</code>. Chèn vào <code>posts</code>. Nếu <code>fanout_tier = &#39;push&#39;</code>, chèn thêm vào <code>post_fanout_outbox</code> trong cùng giao dịch. Đồng thời chèn ID bài vào inbox của chính tác giả (hoặc đọc gộp từ <code>posts</code>) để đảm bảo read-your-writes, rồi trả <code>201 Created</code> ngay (&lt; 150 ms).</span></div>
  <div class="lz-step"><span class="lz-k">Ghi 2</span><span class="lz-t">Rẽ nhánh theo tầng</span><span class="lz-d">Nếu tác giả ở tầng <code>pull</code> (người nổi tiếng), thêm <code>post_id</code> vào cache nhỏ <code>author_posts:{authorId}</code> rồi <strong>DỪNG</strong> — không đẩy job fan-out nào vào hàng đợi.</span></div>
  <div class="lz-step"><span class="lz-k">Ghi 3</span><span class="lz-t">Phân trang lô follower</span><span class="lz-d">Relay đọc outbox gửi việc vào hàng đợi (<a href="/courses/nodejs/learn?lessonSlug=nodejs-13-2-bullmq-co-ban">BullMQ</a> / Kafka). Worker phân trang các follower hoạt động theo lô <code>1.000</code> người qua <code>idx_follows_followee</code> + cursor.</span></div>
  <div class="lz-step"><span class="lz-k">Ghi 4</span><span class="lz-t">Đẩy idempotent</span><span class="lz-d">Worker gom pipeline <code>ZADD</code> / <code>INSERT ON CONFLICT DO NOTHING</code> ghi <code>(post_id, author_id)</code> vào timeline từng follower hoạt động và cắt trần độ dài (chi tiết ở <a href="/courses/system-design/learn?lessonSlug=sysd-6-2-luu-feed">Bài 6.2</a>).</span></div>
</div>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Đọc 1</span><span class="lz-t">Lấy inbox + danh sách chặn</span><span class="lz-d">Đọc 1 lát cắt (<code>limit × 2</code> ID) từ timeline dựng sẵn của người đọc cùng danh sách <code>blocked_ids</code> và danh sách tài khoản tầng <code>pull</code> họ đang theo dõi.</span></div>
  <div class="lz-step"><span class="lz-k">Đọc 2</span><span class="lz-t">Kéo bài người nổi tiếng</span><span class="lz-d">Lấy theo lô top <code>limit</code> ID bài mới nhất của từng ngôi sao tầng <code>pull</code> từ cache RAM L1 / Redis pipeline (thường chỉ 0–20 tài khoản).</span></div>
  <div class="lz-step"><span class="lz-k">Đọc 3</span><span class="lz-t">Trộn K luồng trong RAM</span><span class="lz-d">Chạy <strong>K-way merge</strong> (1 inbox + K danh sách celeb) giảm dần theo <code>post_id</code>, khử trùng ID và bỏ bài của tác giả bị chặn.</span></div>
  <div class="lz-step"><span class="lz-k">Đọc 4</span><span class="lz-t">Hydrate lô &amp; trả về</span><span class="lz-d">Nạp nội dung bài đầy đủ trong 1 lệnh lô (cache → DB), tự động bỏ mọi bài đã xoá mềm (tombstone), rồi trả top <code>limit</code> kèm cursor mờ.</span></div>
</div>

<p>Vì sao người nổi tiếng triệu follower đánh sập Pure Push theo <strong>bốn cách khác nhau</strong> — chứ không chỉ "ghi chậm"?</p>
<ol>
  <li><strong>Chặn đầu hàng đợi (Head-of-Line Blocking):</strong> Khi một ngôi sao 2–5 triệu follower đẩy 2.000–5.000 lô (chunk) vào chung hàng đợi FIFO với sinh viên thường, mọi bài đăng bình thường trong 40–100 giây kế tiếp đều bị kẹt cứng phía sau. Cả nền tảng trông như bị đứng hình!</li>
  <li><strong>Lệch thời điểm nhìn thấy (Delivery Skew):</strong> Follower #1 thấy bài của ngôi sao lúc <code>t = 0,02 giây</code> và bình luận/chia sẻ ngay; Follower #2.000.000 thấy thông báo bình luận nhắc tới bài viết trước tới 40–200 giây rồi mới thấy bài xuất hiện trên bảng tin của mình!</li>
  <li><strong>Điểm nóng khoá / shard (Hot Shard) trên bảng <code>follows</code>:</strong> Quét 5.000.000 dòng follower cho đúng một <code>followee_id</code> nện dồn dập lên đúng mảnh CSDL chứa tài khoản đó — kéo chậm mọi người dùng hàng xóm nằm chung mảnh.</li>
  <li><strong>Lãng phí lượt ghi cho follower "ngủ" (Dormant-Follower Write Waste):</strong> Như Demo 1 Phần C vừa đo, <code>65%</code> lượt ghi (3,25 triệu lượt ghi chỉ cho một bài!) chui vào timeline của những tài khoản nhiều tuần chẳng mở app và sẽ bị đẩy khỏi cache trước khi kịp đọc.</li>
</ol>

<p>Dưới đây là <strong>bảng quyết định tổng hợp</strong> so sánh cả ba chiến lược fan-out qua bảy chiều production (ký hiệu: <code>F</code> = tổng số follower của tác giả, <code>F_active</code> = số follower đang hoạt động trong cửa sổ theo dõi, <code>M</code> = tổng số tài khoản người đọc đang theo dõi, <code>K</code> = số người nổi tiếng tầng <code>pull</code> người đọc đang theo dõi):</p>

<table>
  <thead>
    <tr>
      <th>Chiều đánh đổi</th>
      <th>Pure Pull (Fan-out khi đọc)</th>
      <th>Pure Push (Fan-out khi ghi)</th>
      <th>Hybrid (Đẩy &lt; <code>T</code>, Kéo ≥ <code>T</code>)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Chi phí đường ghi</strong></td>
      <td><code>O(1)</code> — 1 lượt ghi CSDL/bài</td>
      <td><code>O(F)</code> — tới hàng triệu lượt ghi/bài</td>
      <td><code>O(F_active)</code> cho người thường (&lt; <code>T</code>); <code>O(1)</code> cho người nổi tiếng</td>
    </tr>
    <tr>
      <td><strong>Chi phí đường đọc</strong></td>
      <td><code>O(M)</code> — trộn toàn bộ <code>M</code> người theo dõi (300+)</td>
      <td><code>O(1)</code> — 1 lệnh đọc timeline</td>
      <td><code>O(1 + K)</code> — 1 inbox + <code>K</code> ngôi sao (thường 0–20)</td>
    </tr>
    <tr>
      <td><strong>Người nổi tiếng 5M</strong></td>
      <td>Không có xung ghi; mượt</td>
      <td><strong>Thảm hoạ:</strong> 100 s đẩy, kẹt hàng đợi, lệch giờ</td>
      <td><strong>Xử lý gọn:</strong> 0 lượt ghi fan-out, lệch giờ 0 s</td>
    </tr>
    <tr>
      <td><strong>RAM / Lưu trữ timeline</strong></td>
      <td>0 byte timeline</td>
      <td>Rất cao (lãng phí cho người ngủ nếu không lọc)</td>
      <td>Có trần (chỉ người hoạt động + bài thường)</td>
    </tr>
    <tr>
      <td><strong>Độ tươi &amp; lệch giờ</strong></td>
      <td>Tức thì (đọc-sau-ghi mạnh)</td>
      <td>Cuối cùng; lệch cực lớn ở tài khoản khủng</td>
      <td>Nhanh với người thường (&lt; 5 s), tức thì với ngôi sao</td>
    </tr>
    <tr>
      <td><strong>Bỏ theo dõi / Chặn / Xoá</strong></td>
      <td>Đúng ngay lập tức trên câu truy vấn</td>
      <td>Cần lọc lúc đọc + dọn nền bất đồng bộ</td>
      <td>Lọc lúc đọc trên ID + hydration theo lô</td>
    </tr>
    <tr>
      <td><strong>Phù hợp nhất cho</strong></td>
      <td>App giai đoạn đầu (&lt; 100k DAU), VPS như <code>cuongthai.com</code>, luồng thiên ghi</td>
      <td>Đồ thị có trần cứng nhỏ (vd mạng bạn bè riêng tối đa 500 bạn)</td>
      <td><strong>Lựa chọn chuẩn cho bảng tin mạng xã hội quy mô lớn</strong> (theo dõi một chiều không giới hạn)</td>
    </tr>
  </tbody>
</table>

<h3>5. Mô phỏng chặn đầu hàng đợi, vùng đệm chống rung lắc (hysteresis) và trần super-fan</h3>

<p>Nói suông rất khó hình dung mức độ khốc liệt của việc chặn đầu hàng đợi hay rung lắc ngưỡng chuyển tầng. Demo 3 (<code>chay/sysd-6-1-mo-hinh-feed/03-mo-phong-hang-doi-nguoi-noi-tieng-va-hysteresis.mjs</code>) mô phỏng ba kịch bản vận hành có thật:</p>
<ul>
  <li><strong>Phần A (Chặn đầu hàng đợi — Head-of-Line Blocking):</strong> Một người nổi tiếng (<code>2.000.000</code> follower) đăng bài lúc <code>t = 0 ms</code>, ngay sau đó <code>200</code> sinh viên thường (<code>300</code> follower/bài, cách nhau 50 ms) đăng bài vào cụm worker <code>50.000 writes/s</code> theo 3 cách: (1) 1 hàng đợi FIFO chung, (2) tách 2 làn worker 80%/20% (vẫn Pure Push), và (3) Hybrid (<code>T = 10.000</code>).</li>
  <li><strong>Phần B &amp; B2 (Vùng đệm chống rung lắc — Threshold Hysteresis + Cửa sổ chuyển tiếp):</strong> Một nhà sáng tạo nội dung đang nổi dao động quanh mốc <code>10.000</code> follower suốt 12 ngày (<code>9.850 → 10.120 → 9.940 → 10.080 → 9.910 → 10.250 → 12.300 → 11.400 → 9.700 → 8.400 → 7.800 → 8.500</code>). So sánh ngưỡng đơn ngây thơ (<code>T = 10.000</code>) với <strong>dải hysteresis</strong> (lên tầng <code>pull</code> ở <code>&gt;= 12.000</code>, hạ lại về <code>push</code> chỉ khi tụt xuống <code>&lt;= 8.000</code>). Tiếp theo ở <strong>Phần B2</strong>, mô phỏng bài đăng thật đi qua cả hai chiều đổi tầng (<code>push → pull</code> và <code>pull → push</code>) để đếm số bài bị mất và số bài bị trùng khi có/không có cửa sổ chuyển tiếp và khử trùng ID.</li>
  <li><strong>Phần C (Trần Super-Fan):</strong> Mô hình độ trễ đọc khi một người dùng theo dõi <code>K = 3, 20, 50, 150, 500</code> tài khoản nổi tiếng theo 3 cách: gọi Redis tuần tự, gom Redis Pipeline, và cache RAM L1 trong tiến trình app + giới hạn trộn đồng bộ <code>K &lt;= 50</code>.</li>
</ul>

<p>Trước khi chạy mã, hãy nhìn sơ đồ <strong>máy trạng thái hai mốc hysteresis (<code>8.000 ↔ 12.000</code>)</strong> — chú ý "vùng chết" giữa <code>8.001</code> và <code>11.999</code> nơi nhiễu follower bình thường <em>không</em> gây ra bất kỳ lần đổi tầng nào:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Trạng thái: push</span><span class="lz-t">Tầng thường (&lt; 12k khi tăng)</span><span class="lz-d">Đẩy bài vào inbox follower hoạt động. Nếu follower nhấp nhô trong <code>8.001..11.999</code>, <strong>giữ nguyên <code>push</code></strong> (0 lần chuyển tầng).</span></div>
  <div class="lz-step"><span class="lz-k">Mũi tên: ≥ 12k</span><span class="lz-t">Nâng push → pull</span><span class="lz-d">Bật đọc kéo + <strong>khử trùng theo <code>post_id</code></strong> (ID đã đẩy cũ vẫn nằm trong inbox và sẽ tự trôi đi); ngừng đẩy bài mới.</span></div>
  <div class="lz-step"><span class="lz-k">Trạng thái: pull</span><span class="lz-t">Tầng ngôi sao (&gt; 8k khi giảm)</span><span class="lz-d">Chỉ ghi 1 lần vào <code>posts</code> + cache tác giả. Nếu follower tụt về <code>9.700</code> hay <code>8.400</code>, <strong>giữ nguyên <code>pull</code></strong> (vùng chết hấp thụ dao động).</span></div>
  <div class="lz-step"><span class="lz-k">Mũi tên: ≤ 8k</span><span class="lz-t">Hạ pull → push</span><span class="lz-d">Lưu <code>tier_updated_at</code>, bật đẩy trở lại cho bài mới, ĐỒNG THỜI <strong>tiếp tục kéo trong cửa sổ chuyển tiếp</strong> để bài thời kỳ <code>pull</code> không biến mất!</span></div>
</div>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-6-1-mo-hinh-feed/03-mo-phong-hang-doi-nguoi-noi-tieng-va-hysteresis.mjs (hysteresis + tron chuyen tiep)</span>
let nextHyst = hystTier;
if (hystTier === &#39;push&#39; &amp;&amp; pt.f &gt;= PROMOTE_T) nextHyst = &#39;pull&#39;;
else if (hystTier === &#39;pull&#39; &amp;&amp; pt.f &lt;= DEMOTE_T) nextHyst = &#39;push&#39;;
const hystChanged = nextHyst !== hystTier;

<span class="tok-comment">// Tron inbox + luong keo tac gia; khu trung theo post_id de tranh trung bai luc push-&gt;pull / cua so chuyen tiep</span>
function mergeStreams(inboxIds, pullIds, { dedupe }) {
  const combined = [...inboxIds, ...pullIds].sort((a, b) =&gt; b - a);
  if (!dedupe) return combined;
  return [...new Set(combined)];
}</code></pre>

<div class="out">=== PHAN A: CHAN DAU HANG DOI (HEAD-OF-LINE BLOCKING) &amp; LECH THOI DIEM NHIN THAY ===
Kich ban: 1 celeb (2,000,000 follower) dang o t=0ms + 200 bai thuong (300 follower/bai, cach 50ms) | Cum worker = 50,000 writes/s
Kien truc                           | Tong ghi   | Bai thuong p50 | Bai thuong p99 | Celeb xong | Lech thay (skew)
------------------------------------------------------------------------------------------------------------------
1. Pure Push (1 hang doi FIFO)      |  2,060,000 |     35556.0 ms |     39868.0 ms |     40.0 s |          39.98 s
2. Pure Push (tach lan 80%/20%)     |  2,060,000 |         7.5 ms |         7.5 ms |    200.0 s |         199.90 s
3. Hybrid (T=10,000 -&gt; celeb pull)  |     60,000 |         6.0 ms |         6.0 ms |      0.0 s |           0.00 s

=== PHAN B: CHONG RUNG LAC NGUONG CHUYEN TANG (SINGLE T=10,000 vs HYSTERESIS 8,000..12,000) ===
Ngay    | Follower | 1 nguong (10,000) | Doi tang? | Hysteresis (8k..12k) | Doi tang?
--------------------------------------------------------------------------------------
Ngay 01 |    9,850 | push              | -         | push                 | -
Ngay 02 |   10,120 | pull              | CHUYEN!   | push                 | -
Ngay 03 |    9,940 | push              | CHUYEN!   | push                 | -
Ngay 04 |   10,080 | pull              | CHUYEN!   | push                 | -
Ngay 05 |    9,910 | push              | CHUYEN!   | push                 | -
Ngay 06 |   10,250 | pull              | CHUYEN!   | push                 | -
Ngay 07 |   12,300 | pull              | -         | pull                 | CHUYEN!
Ngay 08 |   11,400 | pull              | -         | pull                 | -
Ngay 09 |    9,700 | push              | CHUYEN!   | pull                 | -
Ngay 10 |    8,400 | push              | -         | pull                 | -
Ngay 11 |    7,800 | push              | -         | push                 | CHUYEN!
Ngay 12 |    8,500 | push              | -         | push                 | -
=&gt; Tong so lan chuyen tang (migration/backfill): 1 nguong = 6 lan | Hysteresis = 2 lan

=== PHAN B2: CUA SO CHUYEN TIEP KHI DOI TANG (KIEM TRA BAI MAT &amp; BAI TRUNG) ===
Kich ban chuyen tang                             | Ky vong | Hien thi | Bai mat | Bai trung | Ket qua
----------------------------------------------------------------------------------------------------------
push -&gt; pull (khong khu trung ID)                |       4 |        6 |       0 |         2 | Inbox cu con P101, P102 -&gt; trung 2 bai!
push -&gt; pull (bat pull + khu trung ID)           |       4 |        4 |       0 |         0 | Du 4/4 bai, 0 trung (ID cu tu troi di)
pull -&gt; push (tat pull ngay, khong cua so)       |       6 |        4 |       2 |         0 | Mat P103, P104 (chua tung day inbox!)
pull -&gt; push (co cua so chuyen tiep + khu trung) |       6 |        6 |       0 |         0 | Du 6/6 bai, 0 mat, 0 trung

=== PHAN C: CHI PHI DOC KHI NGUOI DUNG THEO DOI NHIEU NGUOI NOI TIENG (MO HINH DO TRE) ===
Gia dinh: 1 lenh Redis tuan tu = 0.40 ms | Pipeline 20 lenh/lo = 0.80 ms/lo | L1 RAM cache hit = 0.02 ms/celeb
So celeb theo doi (K) | Tuan tu (ms) | Redis Pipeline (ms) | L1 RAM + Cap K&lt;=50 (ms) | Ghi chu
--------------------------------------------------------------------------------------------------
                    3 |         1.60 |                1.23 |                    0.46 | Binh thuong (&lt; 2 ms)
                   20 |         8.40 |                1.40 |                    0.80 | Binh thuong (&lt; 2 ms)
                   50 |        20.40 |                3.30 |                    1.40 | Can pipeline / L1 cache
                  150 |        60.40 |                8.30 |                    1.40 | Super-fan! Phai gioi han K hoac tach luong
                  500 |       200.40 |               25.40 |                    1.40 | Super-fan! Phai gioi han K hoac tach luong</div>

<p>Đọc từng cột trong Demo 3 — nó giải thích ba mẫu thiết kế mà kỹ sư senior luôn chốt sẵn ngay từ đầu:</p>
<ol>
  <li><strong>Vì sao "chỉ cần tách riêng một hàng đợi cho người nổi tiếng" là CHƯA ĐỦ (Phần A):</strong> Tách riêng 20% worker cho người nổi tiếng cứu được p99 của bài thường (từ <code>39.868 ms → 7,5 ms</code>), <em>nhưng</em> làm độ lệch thời điểm nhìn thấy của chính người nổi tiếng tệ gấp <strong>5 lần</strong> (<strong><code>199,90 giây</code></strong> — hơn ba phút giữa follower đầu và cuối!) và vẫn đốt sạch <strong><code>2.060.000</code> lượt ghi</strong>. Chuyển người nổi tiếng sang Hybrid <code>pull</code> cắt tổng lượt ghi đi <strong>34,3 lần</strong> (<code>2.060.000 → 60.000</code>), giữ p99 bài thường ở <code>6,0 ms</code> và giúp toàn bộ 2.000.000 follower nhìn thấy bài ngay tại <code>t = 0,0 giây</code> với độ lệch <strong><code>0,00 giây</code></strong>.</li>
  <li><strong>Vì sao Hysteresis + cửa sổ chuyển tiếp chặn cả mất bài lẫn trùng bài (Phần B &amp; B2):</strong> Dùng một ngưỡng cứng <code>10.000</code> gây tới <strong>6 lần chuyển tầng trong 12 ngày</strong>, còn <strong>vùng đệm hysteresis</strong> (<code>lên &gt;= 12.000</code>, <code>xuống &lt;= 8.000</code>) rút gọn còn đúng <strong>2 lần chuyển tầng sạch sẽ</strong>. Phần B2 đo rõ điều gì hỏng ở từng chiều nếu làm ngây thơ: (a) chiều <strong><code>push → pull</code></strong>, các ID đã đẩy cũ (<code>P101, P102</code>) vẫn còn nằm trong inbox follower trong lúc đường đọc bắt đầu kéo <code>P101..P104</code> từ kho tác giả — nếu không khử trùng theo <code>post_id</code> khi trộn K luồng, người đọc dính <strong><code>2</code> bài trùng</strong> (hiện <code>6</code> mục dù chỉ có <code>4</code> bài); bật đọc kéo + khử trùng ID cho ra đủ <strong><code>4/4</code> bài, <code>0</code> mất, <code>0</code> trùng</strong> trong khi ID cũ tự trôi đi; (b) chiều <strong><code>pull → push</code></strong>, tắt kéo ngay lập tức làm mất trắng <strong><code>2</code> bài (<code>P103, P104</code>)</strong> vốn đăng trong giai đoạn <code>pull</code> nên chưa từng được đẩy vào inbox! Giữ đọc kéo thêm một khoảng cửa sổ dựa trên <code>tier_updated_at</code> + khử trùng ID giữ đủ <strong><code>6/6</code> bài với <code>0</code> bài mất và <code>0</code> bài trùng</strong>.</li>
  <li><strong>Vì sao Hybrid cần cache RAM L1 cho danh sách bài người nổi tiếng (Phần C):</strong> Người dùng bình thường theo dõi <code>3–20</code> người nổi tiếng (<code>1,23–1,40 ms</code> với Redis Pipeline). Nhưng một "super-fan" (hoặc bot) theo dõi <code>500</code> người nổi tiếng sẽ kéo độ trễ đọc lên <strong><code>200,40 ms</code></strong> nếu gọi tuần tự và <code>25,40 ms</code> dù đã pipeline. Vì tổng số người nổi tiếng toàn nền tảng rất nhỏ (vd 10.000 tài khoản × 20 ID bài mới nhất × 16 B = <code>3.200.000 B</code> ≈ <strong>chỉ ~3,05 MiB (≈ 3,2 MB) tổng cộng!</strong>), mọi API server có thể giữ danh sách bài mới của người nổi tiếng ngay trong <strong>cache RAM L1 cục bộ</strong> với TTL 5–10 giây (cộng thêm giới hạn trộn đồng bộ <code>K &lt;= 50</code>, phần dư xoay vòng hoặc gom trước), ghim độ trễ đọc xuống chỉ <strong><code>1,40 ms</code></strong>!</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — lật <code>fanout_tier</code> trực tiếp từ <code>pull</code> về <code>push</code> mà không có cửa sổ chuyển tiếp (hoặc để một super-fan kéo đồng bộ 500 luồng không cache).</strong> Khoảnh khắc bạn đổi một tác giả từ <code>pull</code> về <code>push</code> không có cửa sổ chồng lấn, toàn bộ bài họ đăng trong 24 giờ trước — vốn chưa từng được đẩy vào timeline follower — sẽ bỗng dưng biến mất khỏi bảng tin mọi người! Luôn lưu <code>tier_updated_at</code> để tiếp tục kéo tác giả vừa hạ tầng thêm một khoảng cửa sổ (hoặc bù 20 bài gần nhất), và luôn cache danh sách bài celeb trong RAM L1 + giới hạn số <code>K</code> trộn đồng bộ.</p></div>

<h3>6. Nếu… thì sao? &amp; Góc kẻ xấu</h3>

<p>Fan-out nhân một request HTTP thành hàng nghìn hoặc hàng triệu lượt ghi/đọc nội bộ — biến nó thành đích ngắm béo bở cho <strong>tấn công khuếch đại (amplification attack)</strong> và các lỗi rò rỉ riêng tư:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Kẻ xấu: Tấn công khuếch đại fan-out bằng bot dưới ngưỡng <code>T</code></div><div class="lz-nsub">Kẻ tấn công mua 9.900 tài khoản bot (cố tình đứng ngay dưới ngưỡng <code>T = 10.000</code> để vẫn ở tầng <code>push</code>!) rồi xả 60 bài spam/phút ⇒ <code>9.900 × 60 = 594.000</code> lượt ghi timeline/phút chỉ từ <em>một</em> tài khoản! <strong>Cách phòng:</strong> đặt GateGuard (<a href="/courses/system-design/learn?lessonSlug=sysd-5-1-thuat-toan">Chương 5</a>) giới hạn <code>POST /v1/posts</code> (vd 5 bài/phút), chỉ đẩy cho follower hoạt động/đã xác thực, và áp trần lượt ghi fan-out/phút theo tác giả (tự tạm đẩy tài khoản đăng dày sang tầng <code>pull</code>!).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Kẻ xấu: DoS đường đọc bằng tài khoản "ôm" toàn bộ người nổi tiếng</div><div class="lz-nsub">Một tài khoản bot theo dõi 2.000 người nổi tiếng tầng <code>pull</code> rồi spam <code>GET /v1/feed</code>, biến mỗi lệnh GET thành 2.000 lượt kéo bài celeb. <strong>Cách phòng:</strong> giới hạn tổng số người được theo dõi (vd 2.000–5.000) và giới hạn số celeb trộn đồng bộ (<code>K &lt;= 50</code>), phục vụ ID bài celeb từ cache RAM L1 (~3,05 MiB / ≈ 3,2 MB cho 10.000 celeb) và rate limit <code>GET /v1/feed</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Lộ riêng tư: Bài đã xoá hoặc người bị chặn vẫn nằm trong timeline dựng sẵn</div><div class="lz-nsub">Sinh viên lỡ đăng nhầm ảnh chứa khoá API rồi bấm Xoá ngay, hoặc vừa chặn một người quấy rối — nhưng <code>post_id</code> đó đã kịp đẩy vào 8.000 timeline. <strong>Cách phòng:</strong> tuyệt đối không lưu nội dung bài trong timeline (chỉ lưu <code>(post_id, author_id)</code>); luôn lọc <code>user_blocks</code> và hydrate bài sống <code>WHERE deleted_at IS NULL</code> lúc đọc (như Demo 2 đã kiểm chứng), sau đó dọn ID cũ ở nền.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Nếu app sập ngay sau <code>INSERT INTO posts</code> trước khi gửi job vào hàng đợi thì sao?</div><div class="lz-nsub">Nếu ghi PostgreSQL và đẩy job vào BullMQ/Kafka là hai lời gọi mạng tách rời, chỉ một lần mất mạng hay crash là bài đã lưu ở trang cá nhân nhưng mãi mãi không tới feed của bất kỳ follower nào! <strong>Cách phòng:</strong> ghi <code>posts</code> + <code>post_fanout_outbox</code> trong CÙNG MỘT giao dịch PostgreSQL, relay đọc outbox gửi hàng đợi có retry, và viết worker fan-out kiểu idempotent (<code>ON CONFLICT DO NOTHING</code> / Redis <code>ZADD</code>).</div></div></div>
</div>

<div class="callout warn"><p><strong>Ca thực tế công khai đã kiểm chứng về fan-out — "bài toán người nổi tiếng" của Twitter (<em>Timelines at Scale</em>, Raffi Krikorian, QCon / InfoQ 2013):</strong> Ở thời điểm bài nói kỹ thuật đó, Twitter phục vụ khoảng <strong>~300.000 QPS đọc home timeline</strong> so với <strong>~4.000–6.000 QPS ghi tweet</strong> — mức lệch thiên đọc nặng khiến Pure Pull không trụ nổi và buộc Twitter chuyển sang fan-out khi ghi vào timeline Redis trong RAM cho tài khoản thường. Tuy nhiên, các tài khoản người nổi tiếng có hàng chục triệu follower gây ra nút thắt fan-out nghiêm trọng (trễ hàng đợi và quá tải worker), buộc Twitter phải áp dụng <strong>mô hình lai (hybrid)</strong> trộn tweet của tài khoản rất nhiều follower lúc đọc thay vì đẩy hàng chục triệu bản ghi lúc viết. Lưu ý phân biệt rõ với sự cố ngày <code>03/07/2026</code> của <code>cuongthai.com</code> ở dưới: sự cố của <code>cuongthai.com</code> là lỗi đua deploy/schema (không phải sự cố fan-out), còn bài nói năm 2013 của Twitter mới là tư liệu công khai kinh điển về giới hạn mở rộng của fan-out.</p></div>

<h3>7. Ở công ty làm thế nào</h3>

<p>Ở công ty thật, không đội nào nhảy cóc dựng hệ thống fan-out phân tán ngay ngày đầu tiên — và cũng không ai đoán mò ngưỡng <code>T</code> trên bảng trắng. Các đội backend giữ năm thói quen vận hành rõ ràng:</p>

<ul>
  <li><strong>Bắt đầu bằng Pure Pull cho tới khi số đo thật buộc chuyển sang Hybrid:</strong> Trên một VPS như <code>cuongthai.com</code> (6 GB RAM, PostgreSQL + Redis), một câu SQL pull có chỉ mục phục vụ gọn hàng nghìn DAU mà không phải bảo trì hàng đợi hay tốn RAM timeline. Chỉ chuyển sang Hybrid khi CPU CSDL đường đọc hoặc độ trễ <code>p95</code> chạm sát SLO (vd <code>&gt; 150 ms</code> lúc đỉnh).</li>
  <li><strong>Gắn ngưỡng <code>T</code> vào Design Doc + ADR dựa trên biểu đồ phân phối follower thật:</strong> Chạy <code>PERCENTILE_CONT</code> trên cột <code>users.follower_count</code>, quét chi phí/ops như Demo 1, rồi ghi rõ vì sao chọn cặp <code>(PROMOTE_T, DEMOTE_T)</code> và chỉ số nào sẽ kích hoạt chỉnh lại ngưỡng. <em>Ghi chú minh bạch về tham chiếu ngành:</em> thiết kế ID 64-bit Snowflake (Twitter, 2010) và bài nói kỹ thuật công khai <em>"Timelines at Scale"</em> của Raffi Krikorian (Twitter, QCon / InfoQ 2013) là các nguồn kinh điển ghi nhận quá trình chuyển từ Pure Pull sang đẩy vào Redis rồi sang mô hình lai cho người nổi tiếng hàng chục triệu follower. Tuy nhiên, ngưỡng nội bộ hiện tại của X, Instagram hay TikTok là bí mật vận hành thay đổi liên tục — tuyệt đối không coi một con số hội thảo cũ là hằng số vĩnh viễn.</li>
  <li><strong>Luôn có công tắc <code>FANOUT_MODE</code> để rollback tức thì &amp; di chuyển schema an toàn:</strong> Nhắc lại sự cố thật ngày <code>03/07/2026</code> trên <code>cuongthai.com</code> (đua deploy khiến schema đi sau ảnh làm feed trả <code>500</code>), mọi thay đổi bảng feed đều phải đi theo quy trình expand-and-contract (thêm cột <code>fanout_tier</code> mặc định <code>&#39;push&#39;</code> → backfill → deploy code → bật cờ). Đặt sẵn feature flag <code>FANOUT_MODE = pull | hybrid</code> và <code>PROMOTE_T</code> động để kỹ sư trực sự cố có thể gạt một tài khoản bùng nổ sang <code>pull</code> ngay lập tức mà không cần deploy lại!</li>
  <li><strong>Tách làn cho nhóm đẩy nặng &amp; bảo vệ dòng <code>users.follower_count</code>:</strong> Ngay trong nhóm tầng <code>push</code>, vẫn nên chia làn ưu tiên theo cỡ follower (vd <code>&lt; 1.000</code> và <code>1.000..10.000</code>) kèm cơ chế backpressure (<a href="/courses/system-design/learn?lessonSlug=sysd-3-3-hang-doi">Bài 3.3</a>) để đợt đăng bài từ nhóm 9.000 follower không làm chậm bạn bè 100 follower. Gom lượt tăng <code>follower_count</code> bất đồng bộ để tránh khoá nóng trên PostgreSQL.</li>
  <li><strong>Theo dõi 4 chỉ số sống còn của feed &amp; thử tải lệch bằng k6:</strong> Đặt cảnh báo cho (1) <code>fanout_outbox_lag_seconds</code> (worker đẩy có đang tụt hậu không), (2) <code>feed_read_celeb_pull_p99</code> (nhóm super-fan có đang kéo chậm đường đọc không), (3) <code>fanout_active_follower_ratio</code> (có đang ghi thừa cho tài khoản ngủ không), và (4) <code>feed_hydration_drop_ratio</code> (tỉ lệ bài bị loại do xoá/chặn tăng vọt thì cần tăng mức lấy dư). Dùng k6 thử tải kịch bản có xung người nổi tiếng ở staging (sẽ học kỹ ở khoá <a href="/courses/performance-load-testing">Performance &amp; Load Testing</a>).</li>
</ul>

<h3>8. Phỏng vấn viên sẽ hỏi</h3>

<ol>
  <li><strong>Intern / Fresher — "Giải thích Fan-out khi ghi và Fan-out khi đọc. Với một app trường học 5.000 sinh viên, bạn chọn cách nào?"</strong>
    <p><em>Câu trả lời mẫu:</em> Fan-out khi ghi (Push) chép sẵn ID bài mới vào timeline của từng follower, giúp đọc <code>O(1)</code> nhưng ghi <code>O(follower)</code>. Fan-out khi đọc (Pull) ghi 1 lần rồi trộn bài của những người đang theo dõi lúc đọc, giúp ghi <code>O(1)</code> nhưng đọc <code>O(following)</code>. Với app 5.000 sinh viên chạy trên 1 VPS (như <code>cuongthai.com</code>), em chọn <strong>Pure Pull ngay trên PostgreSQL</strong> có chỉ mục tổ hợp/bán phần — đủ nhanh ở QPS thấp, nhất quán mạnh, và không phải tốn thêm RAM Redis hay vận hành hàng đợi.</p>
    <p><em>Câu hỏi đào sâu "vì sao":</em> "Khi nào bạn mới quyết định bỏ Pure Pull để lên Hybrid?" → Khi đo thật thấy câu <code>SELECT ... JOIN ... ORDER BY</code> phải quét hàng chục nghìn dòng mỗi lượt đọc (như <code>20.301</code> dòng + <code>USE TEMP B-TREE FOR ORDER BY</code> ở Demo 2) và đẩy CPU PostgreSQL hoặc độ trễ p95 vượt ngân sách SLO (vd &gt; 150 ms lúc đỉnh).</p>
    <p><em>Lỗi hay gặp:</em> Mới nghe "news feed" đã vẽ ngay Kafka + Redis Cluster + Hybrid Fan-out cho 5.000 người dùng — dấu hiệu thiết kế thừa (over-engineering) không dựa trên QPS.</p>
  </li>
  <li><strong>1–2 năm — "Vì sao người nổi tiếng triệu follower làm sập Pure Push? Nếu chỉ tách riêng cho họ một hàng đợi worker thì đã ổn chưa?"</strong>
    <p><em>Câu trả lời mẫu:</em> Một bài từ tài khoản 5 triệu follower tạo ra 5 triệu lượt ghi (tốn 100 giây ở 50k writes/s), gây chặn đầu hàng đợi (HOL blocking) cho toàn bộ người thường (p99 nhảy lên 39,9 giây ở Demo 3), lãng phí ~65% lượt ghi vào tài khoản ngủ và đánh nóng shard bảng <code>follows</code>. Tách riêng làn 20% worker cứu được bài thường (7,5 ms p99), <em>nhưng</em> không giải quyết gốc rễ: độ lệch thời điểm nhìn thấy của chính người nổi tiếng tệ lên tới ~200 giây (bình luận tới trước cả bài viết!) và vẫn đốt hàng triệu lượt ghi. Hybrid giải quyết triệt để bằng cách chuyển họ sang tầng <code>pull</code> (0 lượt ghi fan-out, lệch giờ 0 giây).</p>
    <p><em>Câu hỏi đào sâu "vì sao":</em> "Làm sao ngăn bài đã xoá hoặc tác giả bị chặn hiện ra trên các timeline đã lỡ đẩy?" → Timeline chỉ lưu <code>(post_id, author_id)</code>, lọc <code>user_blocks</code> trước khi trộn, và hydrate lô <code>WHERE deleted_at IS NULL</code> lúc đọc (lấy dư vài mục để trang vẫn đủ 20 bài).</p>
    <p><em>Lỗi hay gặp:</em> Đề xuất "xoá đồng bộ khỏi toàn bộ 50.000 timeline" hoặc "chỉ cần mua thêm worker đẩy cho nhanh."</p>
  </li>
  <li><strong>2–3 năm — "Bạn chọn ngưỡng Hybrid <code>T</code> thế nào, và xử lý ra sao khi một tài khoản lên xuống ngay quanh mốc <code>T</code>?"</strong>
    <p><em>Câu trả lời mẫu:</em> Không đoán mò <code>10.000</code> — chạy quét ngưỡng trên phân phối follower thật, tỉ lệ đọc:ghi, tỉ lệ follower hoạt động và chi phí máy/Redis (ở Demo 1, chi phí tạo đường cong chữ U chạm đáy <code>$2.240/tháng</code> tại <code>T = 50.000</code>, còn <code>T = 10.000</code> giảm một nửa đỉnh tải ghi ở mức <code>$3.000/tháng</code>). Để chặn tài khoản quanh mốc <code>T</code> đổi tầng liên tục (6 lần trong 12 ngày ở Demo 3), em dùng <strong>dải hysteresis</strong> (lên <code>pull</code> ở <code>&gt;= 12.000</code>, hạ về <code>push</code> chỉ khi <code>&lt;= 8.000</code>) kèm cửa sổ chuyển tiếp để bài cũ 24 giờ gần nhất không bị mất khi hạ tầng.</p>
    <p><em>Câu hỏi đào sâu "vì sao":</em> "Nếu một user theo dõi 500 người nổi tiếng thì đường đọc Hybrid có sập không?" → Có nếu kéo tuần tự (200 ms ở Demo 3). Khắc phục bằng cách cache tập nhỏ ID bài mới của các celeb ngay trong RAM L1 của app server (~3,05 MiB / ≈ 3,2 MB cho 10.000 celeb) và giới hạn số celeb trộn đồng bộ (vd <code>K &lt;= 50</code>).</p>
    <p><em>Lỗi hay gặp:</em> Học thuộc <code>T = 10.000</code> như chân lý và bỏ sót hiện tượng rung lắc ngưỡng hoặc super-fan.</p>
  </li>
  <li><strong>Senior (3+ năm) — "Trình bày chi tiết đường ghi, chỉ mục CSDL và cơ chế chống lỗi cho <code>POST /v1/posts</code> ở quy mô 10 triệu DAU."</strong>
    <p><em>Câu trả lời mẫu:</em> Client gửi <code>POST /v1/posts</code> kèm <code>Idempotency-Key</code> (được GateGuard bảo vệ). Trong CÙNG MỘT giao dịch PostgreSQL, kiểm <code>UNIQUE (author_id, idempotency_key)</code>, chèn bài với ID 64-bit tăng theo thời gian (Snowflake/UUIDv7) + khoá media R2, và — chỉ khi <code>fanout_tier = &#39;push&#39;</code> — chèn thêm dòng vào <code>post_fanout_outbox</code>, rồi trả <code>201 Created</code> ngay (&lt; 150 ms). Với tầng <code>pull</code>, cập nhật cache bài tác giả và không đẩy outbox. Relay dùng <code>FOR UPDATE SKIP LOCKED</code> đẩy job sang hàng đợi; worker phân trang follower hoạt động theo lô 1.000 dòng bằng chỉ mục bao phủ <code>follows(followee_id, created_at DESC, follower_id)</code> và ghi timeline kiểu idempotent. Nếu spammer dùng 9.900 bot dưới ngưỡng <code>T</code>, hạn mức ghi fan-out/phút theo tác giả sẽ tự đẩy họ tạm sang <code>pull</code>.</p>
    <p><em>Câu hỏi đào sâu "vì sao":</em> "Vì sao không tăng <code>users.follower_count</code> đồng bộ ngay trong API theo dõi?" → Khi ngôi sao bùng nổ hàng chục nghìn lượt theo dõi mỗi phút, mọi <code>UPDATE</code> sẽ đụng nhau trên cùng một khoá dòng PostgreSQL; gom lô bất đồng bộ loại bỏ điểm nóng đó.</p>
    <p><em>Lỗi hay gặp:</em> Ghi kép vào PostgreSQL và Kafka/BullMQ mà không có transactional outbox, hoặc quên chỉ mục bao phủ chiều ngược trên <code>follows</code>.</p>
  </li>
</ol>

<h3>9. Chạy thử từng bước</h3>

<p>Chạy trực tiếp cả ba chương trình trên máy bạn (cần Node 22.13+ để dùng <code>node:sqlite</code> không cần cờ trên macOS, Windows hoặc Linux; bản Node 22 cũ hơn chạy với <code>node --experimental-sqlite</code>; không cần cài gói ngoài hay bật server):</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Uoc luong CampusPulse, phan phoi duoi dai, quet 7 nguong &amp; ban kinh pha huy celeb 5M</span>
node chay/sysd-6-1-mo-hinh-feed/01-uoc-luong-fanout-va-nguong.mjs

<span class="tok-comment"># 2. Luoc do node:sqlite that (chi muc 2 chieu, outbox, block, tombstone) &amp; EXPLAIN QUERY PLAN</span>
node chay/sysd-6-1-mo-hinh-feed/02-mo-hinh-du-lieu-sqlite-pull-vs-push.mjs

<span class="tok-comment"># 3. Mo phong chan dau hang doi, vung dem hysteresis va tran super-fan</span>
node chay/sysd-6-1-mo-hinh-feed/03-mo-phong-hang-doi-nguoi-noi-tieng-va-hysteresis.mjs</code></pre>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Thử tải nền tảng cực kỳ sôi động và siêu sao 10 triệu follower:</strong> Chạy <code>ACTIVE_RATIO=0.60 CELEB_FOLLOWERS=10000000 node chay/sysd-6-1-mo-hinh-feed/01-uoc-luong-fanout-va-nguong.mjs</code>. Quan sát đường cong chi phí chữ U dịch chuyển ra sao khi tỉ lệ follower hoạt động tăng từ 35% lên 60% và thời gian đẩy của siêu sao tăng gấp đôi thế nào.</li>
    <li><strong>Tăng lịch sử bài đăng gấp 2,5 lần trên SQLite:</strong> Chạy <code>POSTS_PER_AUTHOR=250 node chay/sysd-6-1-mo-hinh-feed/02-mo-hinh-du-lieu-sqlite-pull-vs-push.mjs</code>. So sánh số dòng Pure Pull phải quét tăng vọt ra sao trong khi Hybrid vẫn giữ nguyên đúng <code>100</code> dòng, và kiểm chứng Hybrid vẫn khớp 20/20 với Pure Pull.</li>
    <li><strong>Mô phỏng người nổi tiếng 5 triệu follower và thu hẹp dải hysteresis:</strong> Chạy <code>CELEB_FOLLOWERS=5000000 PROMOTE_T=11000 DEMOTE_T=9000 node chay/sysd-6-1-mo-hinh-feed/03-mo-phong-hang-doi-nguoi-noi-tieng-va-hysteresis.mjs</code>. So sánh độ trễ p99 bài thường giữa 1 hàng đợi FIFO với Hybrid, quan sát dải hẹp hơn <code>9k..11k</code> vẫn lọc sạch dao động Ngày 2–6 nhưng hạ tầng sớm hơn 1 ngày (Ngày 10 ở 8.400 thay vì Ngày 11 ở dải <code>8k..12k</code>), và kiểm tra bảng Phần B2 đếm bài mất/bài trùng ở cả hai chiều chuyển tầng.</li>
    <li><strong>Viết bản ADR 1 trang chọn chiến lược Fan-Out cho LabFlow AI (CampusPulse):</strong> Chốt rõ cặp ngưỡng <code>(PROMOTE_T, DEMOTE_T)</code>, cửa sổ xác định follower hoạt động (vd 14 hay 30 ngày), TTL cache RAM L1 cho celeb và kế hoạch rollback (<code>FANOUT_MODE</code>) — mỗi con số dẫn chứng từ Demo 1–3.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Demo 1 in <code>$2,700</code>/tháng ở <code>T = 50,000</code> (so với <code>$5,240</code> của Pure Push) và <code>200.0 giay</code> (<code>120.0 giay</code> chỉ active) cho siêu sao 10M; Demo 2 in <code>507.5x it hon (50751 -&gt; 100 dong)</code> cùng <code>CO (20/20 trung thu tu)</code>; Demo 3 in <code>99868.0 ms</code> p99 bài thường (lệch <code>499.90 s</code> khi tách làn) so với <code>6.0 ms</code> p99 / <code>0.00 s</code> lệch ở Hybrid, <code>Hysteresis = 2 lan</code> đổi tầng (lên Ngày 07, xuống Ngày 10) so với <code>1 nguong = 6 lan</code>, và Phần B2 in <code>0</code> bài mất / <code>0</code> bài trùng cho cả hai chiều chuyển tầng an toàn.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Write Amplification (Khuếch đại ghi)</span><span class="v">Hệ số nhân biến 1 bài đăng thành F lượt ghi timeline; dưới phân phối đuôi dài, 0,15% số bài có thể tạo hơn một nửa tổng lượt ghi.</span></div>
  <div class="kv"><span class="k">Power-Law Distribution (Phân phối đuôi dài)</span><span class="v">Phân phối lệch mạnh trong mạng xã hội: đa số tài khoản rất ít follower, còn một nhóm cực nhỏ nắm hàng triệu follower.</span></div>
  <div class="kv"><span class="k">Hybrid Fan-Out (Fan-out lai)</span><span class="v">Đẩy bài của tác giả thường (&lt; T follower) vào timeline người hoạt động, còn tác giả lớn (&gt;= T) thì kéo và trộn K luồng lúc đọc.</span></div>
  <div class="kv"><span class="k">Head-of-Line Blocking (Chặn đầu hàng đợi)</span><span class="v">Một job fan-out khổng lồ của người nổi tiếng làm tắc hàng đợi FIFO chung, kéo chậm hàng nghìn bài người thường đứng sau.</span></div>
  <div class="kv"><span class="k">Delivery Skew (Lệch thời điểm nhìn thấy)</span><span class="v">Khoảng chênh thời gian giữa follower đầu tiên và cuối cùng nhận được bài người nổi tiếng dưới Push (khiến bình luận tới trước bài viết).</span></div>
  <div class="kv"><span class="k">Threshold Hysteresis (Vùng đệm ngưỡng)</span><span class="v">Dùng hai mốc riêng (vd lên ở 12k, xuống ở 8k) để tài khoản dao động quanh T không bị lật tầng qua lại liên tục.</span></div>
  <div class="kv"><span class="k">Transactional Outbox (Hộp thư đi theo giao dịch)</span><span class="v">Ghi bài đăng và sự kiện fan-out trong cùng một giao dịch CSDL để app sập không bao giờ làm rớt việc fan-out.</span></div>
  <div class="kv"><span class="k">K-Way Merge &amp; Hydration (Trộn K luồng &amp; bơm dữ liệu)</span><span class="v">Trộn 1 inbox dựng sẵn + K danh sách bài celeb trong RAM, lọc người bị chặn và nạp nội dung bài sống theo lô (bỏ tombstone).</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Ở quy mô <strong>10 triệu DAU / tỉ lệ đọc:ghi 100:1</strong>, phân phối đuôi dài chi phối mọi quyết định: chỉ <strong><code>0,15%</code> bài của nhóm mega đã tạo ra <code>52,2%</code></strong> tổng lượt ghi Pure Push (<code>21,55 tỉ/ngày</code> so với phép tính trung bình ngây thơ <code>1,5 tỉ/ngày</code>). Luôn lọc bỏ follower ngủ trước tiên (<code>35%</code> hoạt động cắt giảm <code>2,86×</code> lượt ghi).</li>
  <li>Chi phí hạ tầng theo ngưỡng <code>T</code> tạo thành <strong>đường cong chữ U</strong> (<code>$33.260/tháng</code> Pure Pull → chạm đáy <code>$2.240/tháng</code> ở <code>T = 50.000</code> → tăng ngược lên <code>$3.400/tháng</code> Pure Push): hãy chọn <code>T</code> từ phân phối follower thật và ngân sách worker của bạn, đừng học thuộc "10.000".</li>
  <li>Lược đồ feed chuẩn production cần <strong>chỉ mục bao phủ hai chiều trên <code>follows</code></strong>, <code>post_id</code> tăng theo thời gian + partial index <code>WHERE deleted_at IS NULL</code>, <code>UNIQUE (author_id, idempotency_key)</code>, cập nhật <code>follower_count</code> bất đồng bộ và <strong>transactional outbox</strong> để không bao giờ mất fan-out.</li>
  <li>Trong phép đo thật <code>node:sqlite</code> ở Demo 2, Hybrid khớp Pure Pull <strong>20/20</strong> nhưng giảm số dòng phải quét tới <strong><code>203,0 lần</code></strong> (<code>20.301 → 100</code>), đưa bài mới của người nổi tiếng lên vị trí #1 ngay với <code>0</code> lượt ghi fan-out và chặn sạch bài đã xoá mềm lẫn tác giả bị chặn ngay lúc đọc.</li>
  <li>Tách làn worker chậm cho người nổi tiếng giúp cứu bài thường khỏi chặn đầu hàng đợi (<code>39,9 s → 7,5 ms</code>) nhưng làm lệch giờ của celeb phình lên <code>199,9 s</code>; <strong>Hybrid + Hysteresis (<code>8k..12k</code>) + cache RAM L1 cho celeb (<code>K &lt;= 50</code>)</strong> triệt tiêu lệch giờ, chống rung lắc (<code>6 → 2</code> lần) và ghim độ trễ super-fan (<code>200,4 ms → 1,40 ms</code>).</li>
  <li>Bước tiếp theo: đưa timeline vật hoá sang <strong>Redis Sorted Set</strong> thật, thiết kế <strong>cursor thời gian + ID</strong> chống trùng bài và xử lý <strong>người dùng lâu không vào</strong> trong <a href="/courses/system-design/learn?lessonSlug=sysd-6-2-luu-feed">Bài 6.2 — Lưu và phân trang feed</a>.</li>
</ul>

<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức PostgreSQL (Chỉ mục, Partial Index &amp; EXPLAIN)</span><span class="lc-sub">Tài liệu chuẩn cho chỉ mục tổ hợp bao phủ, partial index (<code>WHERE deleted_at IS NULL</code>), giao dịch và <code>SKIP LOCKED</code> cho outbox relay.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Redis (Sorted Set &amp; Pipelining)</span><span class="lc-sub">Nền tảng để lưu timeline vật hoá và gom lô lệnh kéo bài người nổi tiếng qua pipeline (đi sâu ở Bài 6.2).</span></span>
</a>
<a class="link-card" href="https://github.com/donnemartin/system-design-primer" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">The System Design Primer (GitHub)</span><span class="lc-sub">Tài liệu mở về ước lượng sức chứa nhanh, đánh đổi fan-out và kiến trúc bảng tin thiên đọc.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Sách Google Site Reliability Engineering (SRE)</span><span class="lc-sub">Nguyên tắc SLO, cô lập quá tải hàng đợi, suy giảm có chủ đích và công tắc rollback an toàn.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu API chính thức Node.js (node:sqlite &amp; perf_hooks)</span><span class="lc-sub">Tham chiếu cho <code>DatabaseSync</code> tích hợp sẵn và bộ đo thời gian dùng để kiểm chứng mô hình dữ liệu feed trên máy.</span></span>
</a>
</div>
`,
    },
    {
      title: "6.2 — Storing and paginating feeds|||6.2 — Lưu và phân trang feed",
      slug: "sysd-6-2-luu-feed",
      type: "LESSON",
      isFreePreview: true,
      description: "Thiết kế lưu trữ timeline trên Redis Sorted Set ở quy mô lớn (listpack vs skiplist, bẫy float64 53-bit với Snowflake, Lua nguyên tử, volatile-lru), phân trang bằng cursor tổ hợp (thời gian + ID) ký HMAC xuyên ranh giới nóng–lạnh và phục hồi feed chống giẫm đạp cho người dùng ngủ.",
      content: `
${G06_2}
<div class="ml-en">
<span class="eyebrow">Chapter 6 · Lesson 6.2 · Case study: news feed and notifications</span>
<h2>Storing and paginating feeds at scale: Redis Sorted Sets, composite (time + ID) cursors, and dormant-user recovery</h2>
<p class="lead">In <a href="/courses/system-design/learn?lessonSlug=sysd-6-1-mo-hinh-feed">Lesson 6.1</a>, we chose Hybrid Fan-Out for <strong>CampusPulse</strong> (LabFlow AI: 10M DAU, 30M registered accounts, 500M feed reads/day). Now comes the harder engineering question: <strong>how do you actually store 10.5–16.5 million active timelines in Redis without burning $180,000/month in RAM, how do you paginate smoothly across same-millisecond bursts and the hot-to-cold boundary without dropping or duplicating a single post, and what happens when 20,000 users who have been gone for 45 days suddenly reopen the app?</strong> In this lesson, you will model Redis memory budgets with real <code>MEMORY USAGE</code> measurements on Redis 8.2.2, prove the 53-bit float64 Snowflake score trap, build an HMAC-signed composite <code>(ts, id)</code> cursor across Redis and <code>node:sqlite</code>, and stop a dormant-user backfill stampede with a single-flight lock.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/api-design/learn?lessonSlug=api-11-3-feed-chat">API &amp; System Design — 11.4 Interview: designing a news feed API</a> and <a href="/courses/redis/learn?lessonSlug=rd-4-4-zset-thuc-te">Redis — 4.4 Sorted sets in practice</a>: the basic idea of storing a timeline in a Redis Sorted Set, why offset pagination duplicates items when new posts arrive while a basic cursor does not, and the five standard Sorted Set command patterns. This lesson does <strong>not</strong> repeat those basics — instead, it goes deep into production RAM math (<code>listpack</code> vs. <code>skiplist</code>, sliding window cap <code>L</code>, <code>volatile-lru</code>), the 64-bit Snowflake float64 precision trap, composite <code>(ts, id)</code> HMAC cursors across hybrid streams and hot-to-cold PostgreSQL seams, and single-flight recovery for long-inactive users.</p></div>

<p>Everything we build here feeds straight into the next two lessons of Chapter 6: shifting from chronological <code>(ts, id)</code> order to ranked scoring while keeping the opaque cursor intact (<a href="/courses/system-design/learn?lessonSlug=sysd-6-3-xep-hang">Lesson 6.3</a>), and building the multi-channel notification pipeline (<a href="/courses/system-design/learn?lessonSlug=sysd-6-4-thong-bao">Lesson 6.4</a>).</p>

<h3>1. Why &quot;just put the feed in Redis&quot; breaks RAM and pagination</h3>

<p>When teams move from a single PostgreSQL table to materialized timelines in Redis, three quiet traps usually blow up within months: (1) storing full JSON post objects inside every follower&apos;s timeline inflates memory by ~4.6× on its own (591.7 vs. 127.5 B/entry) — and combined with keeping all 30M accounts instead of TTL-expiring dormant users, multiplies total RAM by 13.3×; (2) keeping timelines forever for users who stopped opening the app wastes a huge share of the Redis cluster on ghost accounts; and (3) paginating by timestamp alone — or stuffing a 64-bit Snowflake ID straight into a Redis Sorted Set score — silently drops posts created in the same millisecond.</p>

<p><strong>Everyday analogy:</strong> Think of the morning magazine rack in the lobby of a 30,000-apartment complex:</p>
<ul>
  <li><strong>Store slips, not whole magazines:</strong> Each resident&apos;s cubby only holds thin paper slips listing the <em>issue numbers</em> (<code>postId:authorId</code>) of the latest <strong>500</strong> articles. The thick printed magazines with photos stay in one shared archive room (post cache + PostgreSQL + Cloudflare R2). If an article is retracted (deleted), the concierge simply pulls it from the archive room — you do not need to visit 10,000 cubbies to tear out pages.</li>
  <li><strong>Clear abandoned cubbies (TTL + sliding cap):</strong> If a resident has not picked up mail for <strong>14 days</strong>, building management clears their lobby cubby so active residents have room. When that resident returns from a 45-day trip, the concierge quickly hands them the latest 20 issues from the archive room (<strong>Sync Page 1</strong>) and refills their cubby in the background (<strong>Async Backfill</strong>).</li>
  <li><strong>Bookmark by time AND issue number:</strong> If five flyers arrive at the exact same second (<code>10:00:01.500</code>), a bookmark that only says &quot;older than <code>10:00:01.500</code>&quot; skips every remaining flyer from that millisecond. You need the pair <code>(timestamp, issue_id)</code> to resume at the exact slip where you stopped.</li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 · Hot Redis ZSET (<code>tl:{uid}</code>)</span><span class="lz-v">Capped at <code>L</code> recent entries (e.g. 200–500), <code>score = timestamp_ms</code>, <code>member = pad19(postId):authorId</code>, 14-day TTL, running under <code>volatile-lru</code>. Serves &gt;99% of feed reads in &lt;1 ms.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · Celebrity &amp; Post Hydration Cache</span><span class="lz-v">L1 RAM / Redis cache for <code>pull</code>-tier celebrity ID lists (<code>author_posts:{cid}</code>) plus shared post-body cache (<code>post:{id}</code>) so 10,000 readers hydrate the same post once without hammering PostgreSQL.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · Cold PostgreSQL Keyset Archive</span><span class="lz-v">Source of truth with per-author composite index <code>(author_id, created_at_ms DESC, post_id DESC) WHERE deleted_at IS NULL</code>, queried via per-followee K-way merge (<code>LATERAL</code>). Serves deep scrolls past truncated item <code>#L</code> and dormant cold starts.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 · Single-Flight &amp; Backfill Worker</span><span class="lz-v">Coalesces concurrent cold-start requests per user (<code>SET backfill:lock:{uid} token NX PX</code>, idempotent writes, Lua compare-and-delete release), serves Page 1 synchronously, warms up to <code>L</code> entries asynchronously, and sets a short negative sentinel (<code>tl:empty:{uid}</code>) only when <code>following_count === 0</code> or both push and pull branches are empty.</span></div>
</div>

<div class="note-ct"><p><strong>Real-world connection (<code>cuongthai.com</code>):</strong> On a single <strong>6 GB RAM VPS</strong> running Next.js, Express, PostgreSQL, and Redis behind Cloudflare and nginx (with media on Cloudflare R2), RAM is your scarcest resource — remember how parallel Docker builds on that same VPS were killed by the OS for running out of memory (<code>exit 137</code>). If you ever cache a small feed in Redis on a single VPS, never store full JSON posts inside ZSETs and always cap Redis <code>maxmemory</code> well below total VPS RAM so Redis copy-on-write forks never starve PostgreSQL.</p></div>

<h3>2. Numbers first: Redis memory budget, sliding cap L, and the dormant-user storm</h3>

<p>Never pick a timeline length <code>L</code> or TTL by gut feeling. Demo 1 (<code>chay/sysd-6-2-luu-feed/01-uoc-luong-bo-nho-timeline.mjs</code>) plugs real per-entry byte sizes measured on Redis 8.2.2 (from Demo 2 below) into CampusPulse&apos;s scale — <strong>30,000,000 registered users</strong> and <strong>500M feed reads/day</strong> (28,935 peak QPS at 5×) — with a production multiplier of <strong><code>2.70×</code></strong> (<code>2×</code> primary+replica HA × <code>1.35×</code> fragmentation &amp; copy-on-write snapshot headroom). Note a critical sizing detail: CampusPulse has <strong>10M DAU (~33% of 30M)</strong>, and the set of users active within a <strong>14-day TTL window (14d-AU)</strong> is always strictly larger than DAU (typically <code>1.5–2× DAU</code>, i.e., 15M–20M accounts). Therefore, Demo 1&apos;s default <strong><code>ACTIVE_RATIO = 0.35</code></strong> (10.5M active timelines, 19.5M dormant) is a <strong>lower-bound (minimum) assumption</strong> — real 14-day RAM will be higher, so Exercise 1 tests the more realistic <strong><code>55%</code></strong> (16.5M active, ~1.65× DAU) scenario:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-6-2-luu-feed/01-uoc-luong-bo-nho-timeline.mjs (excerpt: RAM &amp; cost model)</span>
const REPLICA_FACTOR = Number(process.env.REPLICA_FACTOR ?? 2);
const HEADROOM_FACTOR = Number(process.env.HEADROOM_FACTOR ?? 1.35);
const NODE_RAM_GIB = Number(process.env.NODE_RAM_GIB ?? 64);

function calcRedis(users, limitL, bytesPerEntry) {
  const rawBytes = users * limitL * bytesPerEntry;
  const rawGiB = rawBytes / (1024 ** 3);
  const provisionedGiB = rawGiB * REPLICA_FACTOR * HEADROOM_FACTOR;
  const nodes = Math.max(2, Math.ceil(provisionedGiB / NODE_RAM_GIB));
  const monthlyUsd = nodes * COST_PER_REDIS_NODE;
  return { rawGiB, provisionedGiB, nodes, monthlyUsd };
}</code></pre>

<p>Actual deterministic output on the authoring machine (macOS arm64, Node v26.8.1 — identical on every OS; node prices, replica capacity, and deep-scroll decay rates are <strong>explicit model assumptions</strong> you can override via environment variables):</p>

<div class="out">=== PHAN A: NGAN SACH RAM &amp; CHI PHI REDIS THEO DINH DANG &amp; TTL (CAMPUSPULSE) ===
Gia dinh: Tong user = 30,000,000 | Active (35% - gia dinh toi thieu ~DAU; thuc te 14d-AU thuong 1.5-2x DAU) = 10,500,000 | Ngu = 19,500,000
Ha tang (gia dinh): 2x HA * 1.35x headroom = 2.70x | Node 64 GiB = $520/thang

Kich ban luu tru (L=500 tru listpack)        | RAM tho (GiB) | RAM cap (GiB) | So node | Chi phi/thang
---------------------------------------------+---------------+---------------+---------+--------------
1. Full JSON, giu ca 30M user (khong TTL)    |        8266.0 |       22318.1 |     349 | $     181,480
2. postId:authorId, giu ca 30M (khong TTL)   |        1781.2 |        4809.1 |      76 | $      39,520
3. postId:authorId, chi active (TTL 14d)     |         623.4 |        1683.2 |      27 | $      14,040
4. Chi postId, chi active (TTL 14d)          |         542.7 |        1465.4 |      23 | $      11,960
5. Chi postId, listpack L=100 (TTL 14d)      |          35.4 |          95.6 |       2 | $       1,040
=&gt; Rieng doi JSON -&gt; postId:authorId giam 4.6x RAM tho; cong TTL 14d giam tong 13.3x RAM tho (8266 -&gt; 623 GiB, 12.9x chi phi)!

=== PHAN B: CHON CUA SO TRUOT L (RAM REDIS vs QPS ROI XUONG POSTGRESQL) ===
Gia dinh doc: 500,000,000/ngay (TB 5,787 QPS, Dinh 5x = 28,935 QPS) | 1 PG replica chiu 800 cold QPS ($900/thang)

Cap L | Member          | Encoding | RAM cap (GiB) | % roi DB (gia dinh) | Cold QPS dinh | PG replica | Tong Redis+PG/thang
------+-----------------+----------+---------------+---------------------+---------------+------------+--------------------
  100 | postId (tran)   | listpack |          95.6 |              14.00% |         4,051 |          6 | $             6,440
  200 | postId:authorId | skiplist |         673.3 |               4.50% |         1,302 |          2 | $             7,520
  500 | postId:authorId | skiplist |        1683.2 |               0.80% |           231 |          1 | $            14,940
  800 | postId:authorId | skiplist |        2693.1 |               0.30% |            87 |          1 | $            23,260
 2000 | postId:authorId | skiplist |        6732.8 |               0.05% |            14 |          1 | $            56,020
Luu y: Hang L=100 dung postId tran (khong co authorId) + listpack; % roi xuong DB la GIA DINH, can do scroll-depth that.

=== PHAN C: CON BAO NGUOI DUNG NGU QUAY LAI (COLD-START BACKFILL) ===
Kich ban: 20,000 tai khoan ngu quay lai trong 1 phut (333.3 user/s), moi user retry/mo 3 tab
1) Rebuild dong bo 500 bai KHONG lock:  1000.0 query nang/s | ~15,000,000 dong/s quet tren DB
2) Sync Trang 1 (20 bai) + Single-flight + Async Backfill: 333.3 query nhe/s | ~500,000 dong/s (giam 30.0x)</div>

<div class="callout warn"><p><strong>Read Part B carefully — two caveats so you do not misinterpret the table:</strong> (1) Row <code>L = 100</code> changes <strong>two variables at once</strong> — it stores bare <code>postId</code> (no <code>authorId</code>, so you lose in-RAM block filtering) <em>and</em> fits inside Redis&apos;s compact <code>listpack</code> encoding, whereas <code>L &gt;= 200</code> stores <code>postId:authorId</code> in a <code>skiplist</code>. Its tiny RAM bill is the combined effect of both changes, not <code>L</code> alone. (2) <strong>The DB spill rates (14% / 4.5% / 0.8% / 0.3% / 0.05%) are illustrative model assumptions — in production, you MUST measure your real scroll-depth curve before locking in <code>L</code>.</strong></p></div>

<p>Read three design lessons straight out of those numbers:</p>
<ul>
  <li><strong>Format (<code>4.6×</code>) + TTL (<code>~2.9×</code> at the 35% lower bound) = <code>13.3×</code> raw RAM cut:</strong> Keeping full JSON posts for all 30M accounts demands <code>22,318 GiB</code> provisioned (<code>349</code> nodes, <code>$181,480/month</code>). Switching to compact <code>postId:authorId</code> alone cuts raw RAM by <code>4.6×</code> (<code>8,266 → 1,781 GiB</code>); adding a 14-day TTL for the 35% minimum active cohort brings it to <code>1,683 GiB</code> provisioned (<code>27</code> nodes, <code>$14,040/month</code> — <code>13.3×</code> less raw RAM, <code>12.9×</code> lower cost). With a more realistic <code>55%</code> 14-day active cohort (Exercise 1), total savings are still <code>8.4×</code> raw RAM (<code>8.3×</code> cost, <code>$21,840/month</code>). Adding <code>authorId</code> inside each member costs only <code>+15%</code> RAM over bare <code>postId</code>, yet lets you drop blocked authors in RAM <em>before</em> hydrating from PostgreSQL.</li>
  <li><strong>The <code>listpack</code> cliff and the cap <code>L</code> trade-off:</strong> At <code>L = 100</code> (bare <code>postId</code> without <code>authorId</code>), Redis stores the ZSET as a compact contiguous <code>listpack</code> (<code>36.2 B/entry</code>), costing just <code>$1,040/month</code> in Redis RAM — but under our assumed scroll-depth curve, <code>14%</code> of reads spill past post #100 onto PostgreSQL (<code>4,051</code> peak cold QPS, needing <code>6</code> PG replicas). At <code>L = 500</code> (<code>postId:authorId</code>), assumed cold fallback drops to <code>231</code> peak QPS (just <code>1</code> PG replica, protecting p99 latency). Pushing <code>L = 2,000</code> quadruples RAM to <code>$56,020/month</code> just to save 217 QPS — classic diminishing returns!</li>
  <li><strong>Dormant surges amplify <code>30×</code> without guards:</strong> If 20,000 dormant users wake up in one minute (e.g., semester grades released) and each retries or opens 3 tabs, unguarded synchronous 500-post rebuilds fire <code>1,000</code> heavy queries/s scanning <code>~15,000,000</code> DB rows/s. Serving Page 1 synchronously behind a single-flight lock and offloading the rest to a rate-limited async backfill cuts DB scan load by <strong><code>30.0×</code></strong>.</li>
</ul>

<h3>3. Inside Redis Sorted Sets: listpack vs. skiplist, the 53-bit float64 trap, and atomic Lua</h3>

<p>Before writing a single line of fan-out worker code, you need to know how Redis physically stores your timeline key <code>tl:{userId}</code> (see <a href="/courses/redis/learn?lessonSlug=rd-5-2-ma-hoa-bo-nho">Redis 5.2 — Memory encoding</a> and <a href="/courses/redis/learn?lessonSlug=rd-9-2-day-khoa">Redis 9.2 — maxmemory &amp; eviction</a> for deeper Redis internals):</p>

<ul>
  <li><strong>Hash tag <code>{userId}</code> for Redis Cluster:</strong> Redis Cluster hashes keys into 16,384 slots. Wrapping the user ID in braces — <code>tl:{u42}</code>, <code>backfill:lock:{u42}</code>, <code>tl:empty:{u42}</code> — forces all keys for user <code>u42</code> onto the <strong>exact same hash slot</strong> so multi-key Lua scripts and pipelines never fail with <code>CROSSSLOT</code>.</li>
  <li><strong><code>listpack</code> vs. <code>skiplist</code>:</strong> By default, Redis keeps a small ZSET in a compact contiguous byte array called a <strong>listpack</strong> as long as it has <code>&lt;= 128</code> entries (<code>zset-max-listpack-entries</code>) and small members (<code>&lt;= 64</code> bytes). The instant entry #129 arrives, Redis converts the key into a <strong>skiplist + hash table</strong>, roughly <strong>tripling</strong> memory per entry (<code>36.2 B → 111.0 B</code> measured below) in exchange for <code>O(log N)</code> lookups at large <code>N</code>.</li>
  <li><strong>The 64-bit Snowflake float64 precision trap:</strong> In <a href="/courses/system-design/learn?lessonSlug=sysd-3-5-dinh-danh">Lesson 3.5</a>, we generated 64-bit time-ordered Snowflake IDs (Twitter, 2010: 41-bit ms + 10-bit worker + 12-bit sequence). Many developers naively run <code>ZADD tl:{uid} &lt;snowflakeId&gt; &lt;snowflakeId&gt;</code>. <strong>That silently corrupts ordering!</strong> A Redis ZSET score is an IEEE 754 <code>double</code> (float64), which only represents integers accurately up to <strong>53 bits</strong> (<code>Number.MAX_SAFE_INTEGER = 9,007,199,254,740,991</code>). Any 58-to-63-bit Snowflake ID loses its lowest sequence bits to rounding — collapsing multiple posts from the same millisecond onto the exact same score!</li>
  <li><strong>The production fix + atomic Lua:</strong> Put <strong><code>score = timestamp_ms</code></strong> (41–48 bits — exact in float64 for over 280,000 years!) and <strong><code>member = pad19(snowflake):authorId</code></strong> (fixed-width zero-padded decimal, or 36-char UUIDv7 from RFC 9562). When two entries share the exact same score, Redis deterministically breaks ties in <strong>lexicographical byte order of <code>member</code></strong>! Wrap <code>ZADD</code> + <code>ZREMRANGEBYRANK</code> + <code>EXPIRE</code> in one Lua script (<a href="/courses/system-design/learn?lessonSlug=sysd-5-2-redis-lua">Lesson 5.2</a>) so concurrent fan-out workers never leave an uncapped or TTL-less timeline.</li>
</ul>

<table>
  <thead>
    <tr>
      <th>Design choice</th>
      <th>What you gain</th>
      <th>What you pay</th>
      <th>When to pick it</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Bare <code>postId</code> (19 B), <code>L = 100</code> (<code>listpack</code>)</strong></td>
      <td><code>36.2 B/entry</code> (<code>3×</code> denser than <code>skiplist</code>); tiny Redis cluster</td>
      <td>Higher cold DB fallback (~14%); cannot filter blocked authors before DB hydration</td>
      <td>Tight RAM budget or apps where users rarely scroll past 5 pages</td>
    </tr>
    <tr>
      <td><strong><code>postId:authorId</code> (31 B), <code>L = 500</code> (<code>skiplist</code>)</strong></td>
      <td><code>127.5 B/entry</code> (+15% vs bare ID); filters blocked/unfollowed authors in RAM before DB hydration; &gt;99% hot hit rate</td>
      <td><code>skiplist</code> overhead above 128 entries; requires separate post-body cache</td>
      <td><strong>Default production choice</strong> for social feeds like CampusPulse</td>
    </tr>
    <tr>
      <td><strong>Full JSON (~520 B), <code>L = 500</code></strong></td>
      <td>Zero hydration step on read</td>
      <td><code>591.7 B/entry</code> (<code>5.3×</code> RAM); stale likes/edits/deleted posts trapped across 10,000 timelines</td>
      <td>Never for large fan-out feeds — keep post bodies in a separate shared <code>post:{id}</code> cache</td>
    </tr>
  </tbody>
</table>

<p>Demo 2 (<code>chay/sysd-6-2-luu-feed/02-redis-zset-timeline-va-bo-nho.mjs</code>) runs live against two temporary <code>redis-server 8.2.2</code> instances (ports <code>18731</code> and <code>18732</code>) to measure <code>MEMORY USAGE</code>, prove the float64 rounding bug, test atomic Lua capping, and compare <code>volatile-lru</code> against <code>noeviction</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-6-2-luu-feed/02-redis-zset-timeline-va-bo-nho.mjs (atomic Lua append + cap + TTL)</span>
const APPEND_TIMELINE_LUA = [
  'local key = KEYS[1]',
  'local score = tonumber(ARGV[1])',
  'local member = ARGV[2]',
  'local keepLimit = tonumber(ARGV[3])',
  'local ttlSeconds = tonumber(ARGV[4])',
  'redis.call("ZADD", key, score, member)',
  'local removed = 0',
  'local size = redis.call("ZCARD", key)',
  'if size &gt; keepLimit then',
  '  removed = redis.call("ZREMRANGEBYRANK", key, 0, size - keepLimit - 1)',
  'end',
  'redis.call("EXPIRE", key, ttlSeconds)',
  'return { redis.call("ZCARD", key), removed, redis.call("TTL", key) }',
].join('&#92;n');</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, Redis 8.2.2 — single run; exact <code>skiplist</code> bytes vary slightly between runs because skiplist tower heights are randomized, and your OS allocator may differ):</p>

<div class="out">=== PHAN A: DO BO NHO &amp; MA HOA ZSET THAT TREN REDIS ===
Cau hinh mac dinh Redis: zset-max-listpack-entries = 128

Phuong an luu tru                       | Encoding | Tong byte | Byte/muc | Ty le vs ID(L)
----------------------------------------+----------+-----------+----------+---------------
postId (19 byte), L=100                 | listpack |      3616 |     36.2 |          0.33x
postId (19 byte), L=500                 | skiplist |     55496 |    111.0 |          1.00x
postId:authorId (31 byte), L=500        | skiplist |     63752 |    127.5 |          1.15x
Full JSON (~520 byte), L=500            | skiplist |    295864 |    591.7 |          5.33x

=== PHAN B: BAY FLOAT64 (53-BIT) VOI SNOWFLAKE 64-BIT &amp; SUA BANG LUA ===
1) Cach LOI (score = Snowflake 64-bit truc tiep):
   Number.MAX_SAFE_INTEGER (53 bit) = 9007199254740991
   Snowflake 64-bit mau (seq=0)     = 272630181527621632 (vuot 53 bit!)
   member=272630181527621636  |  score_redis=272630181527621632
   member=272630181527621635  |  score_redis=272630181527621632
   member=272630181527621634  |  score_redis=272630181527621632
   member=272630181527621633  |  score_redis=272630181527621632
   member=272630181527621632  |  score_redis=272630181527621632
   =&gt; So score phan biet trong Redis: 1/5 (tat ca bi lam tron thanh 1 score!)
   =&gt; Trang 2 dung ZREVRANGEBYSCORE (272630181527621632 -inf tra ve: 0 bai (MAT SACH 4 bai cung cum!)

2) Cach DUNG (score = timestamp_ms, member = pad19(snowflake):authorId, Lua cap L=500, TTL=1209600s):
   Sau khi chen 507 bai: ZCARD=500, lan cuoi cat=1 bai cu, TTL con=1209600s
   5 bai dau tien (cung 1 ms, Redis tu pha hoa theo thu tu tu dien member giam dan):
   score=1765000100500  |  member=0272630181527621636:u0106
   score=1765000100500  |  member=0272630181527621635:u0105
   score=1765000100500  |  member=0272630181527621634:u0104
   score=1765000100500  |  member=0272630181527621633:u0103
   score=1765000100500  |  member=0272630181527621632:u0102

=== PHAN C: KIEM CHUNG MAXMEMORY (VOLATILE-LRU vs NOEVICTION) ===
1) Duoi volatile-lru (maxmemory=2mb): used_memory=1.98M, evicted_keys=205
   Khoa khong TTL cfg:fanout:threshold con song? =&gt; CO (50000)
2) Khi doi sang noeviction va ghi vuot tran: OOM command not allowed when used memory &gt; 'maxmemory'.
3) Chuyen lai volatile-lru -&gt; ZADD phuc hoi thanh cong ngay lap tuc.</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — putting a 64-bit Snowflake ID directly into a Redis ZSET score, or leaving timeline Redis on <code>noeviction</code>.</strong> As Part B just proved live on Redis 8.2.2, all 5 consecutive Snowflake IDs (<code>...632</code> through <code>...636</code>) rounded to the exact same float64 score <code>272630181527621632</code>, causing an exclusive score query to drop all 4 remaining posts! And as Part C proved, hitting <code>maxmemory</code> under <code>noeviction</code> crashes every fan-out worker with <code>OOM</code>, whereas <code>volatile-lru</code> smoothly evicts the least-recently-used TTL timelines (<code>205</code> keys evicted) while leaving persistent non-TTL keys like <code>cfg:fanout:threshold</code> untouched. Better still: in production, isolate evictable timelines on their own Redis cluster separate from locks, queues, and sessions.</p></div>

<h3>4. Composite (time + ID) cursor pagination across ties, hybrid merge, and the hot-to-cold seam</h3>

<p>You already saw basic opaque keyset cursors in <a href="/courses/api-design/learn?lessonSlug=api-3-2-cursor">API Design 3.2</a>. On a real Hybrid Fan-Out feed backed by Redis + PostgreSQL, four subtle edge cases break naive cursors in production:</p>

<ol>
  <li><strong>Same-millisecond ties (and why a fixed <code>limit + 12</code> buffer is not enough):</strong> At 289 peak posts/s (or during a scheduled broadcast at <code>:00.000</code>), many posts share the exact same <code>created_at_ms</code>. If Page 1 ends mid-cluster and Page 2 queries Redis with exclusive score <code>(lastTs</code>, every remaining post in that millisecond is <strong>permanently skipped</strong>! Querying with an <strong>inclusive</strong> upper bound <code>score &lt;= cursor.ts</code> and filtering strictly in memory with <code>item.ts &lt; cursor.ts || (item.ts === cursor.ts &amp;&amp; item.id &lt; cursor.id)</code> fixes small bursts — <strong>but watch the limit of a fixed buffer like <code>limit + 12</code></strong>: because inclusive <code>LIMIT 0 (limit + 12)</code> re-fetches every post already emitted at <code>cursor.ts</code>, if more than <code>limit + 12</code> posts share the exact same millisecond, a later page fetches only already-seen items, returns <code>[]</code>, and stalls the cursor forever! <strong>Production fix:</strong> (a) when the exact cursor member is still in <code>tl:{uid}</code>, call <code>ZREVRANK</code> to jump directly to <code>rank + 1</code> in <code>O(log N + M)</code> without re-scanning prior ties; and (b) for celebrity ZSETs or deleted cursor members, run <code>ZRANGE … BYSCORE REV LIMIT offset count</code> (or <code>ZREVRANGEBYSCORE … LIMIT offset count</code>) in an <strong>expanding loop</strong> (advancing <code>offset</code> and growing <code>count</code> as in Demo 3) until you collect enough strictly older items or exhaust the ZSET.</li>
  <li><strong>Tamper-proof, user-bound, expiring opaque cursor (HMAC-SHA256 + <code>uid</code> + <code>exp</code>):</strong> Encode <code>{ v: 1, uid: hashUid(userId), ts, id, src: &apos;hot&apos; | &apos;cold&apos;, exp }</code> as Base64URL and append a truncated HMAC-SHA256 tag (<code>payload.sig</code>), verified with <code>crypto.timingSafeEqual</code>. Signing stops clients from forging <code>src: &apos;cold&apos;</code>; binding <code>uid</code> (or its hash) rejects user A&apos;s valid cursor if replayed by user B (<code>CURSOR_USER_MISMATCH</code>); and <code>exp</code> (e.g., 1-hour TTL) stops indefinite replay of stale tokens (<code>CURSOR_EXPIRED</code>). Next quarter, <a href="/courses/system-design/learn?lessonSlug=sysd-6-3-xep-hang">Lesson 6.3</a> can bump to <code>v: 2</code> without breaking mobile apps. <strong>Crucial boundary:</strong> HMAC does <em>not</em> replace rate limiting — an attacker can still legitimately scroll once to obtain a valid signed <code>cold</code> cursor of their own and replay it at 2,000 req/s against PostgreSQL, so you MUST pair signed cursors with per-user cold-path rate limits (<a href="/courses/system-design/learn?lessonSlug=sysd-5-1-thuat-toan">Chapter 5</a>).</li>
  <li><strong>Short pages from tombstones &amp; blocks:</strong> If a user asks for <code>limit = 20</code> and 4 entries in the Redis slice belong to deleted posts or blocked authors, returning 16 items makes infinite scroll flicker (and returning 0 items with a valid cursor tricks some clients into thinking the feed ended!). Over-fetching (<code>limit + buffer</code>) plus a bounded refill loop (max 2–3 rounds) keeps every page full.</li>
  <li><strong>The hot-Redis → cold-PostgreSQL seam (and knowing when the ZSET is actually truncated):</strong> Two subtle bugs live at the bottom of <code>tl:{uid}</code>. <strong>First — celebrity gap:</strong> suppose Redis <code>tl:{uid}</code> holds only the latest <code>40</code> regular-author posts (ending at <code>t = 50</code>), while a celebrity&apos;s pull cache still has older posts at <code>t = 30</code> and <code>t = 20</code>. If your merge keeps the celebrity&apos;s <code>t = 30</code> post before switching to cold SQL, the cursor jumps past regular-author posts between <code>t = 49</code> and <code>t = 31</code> in PostgreSQL! <strong>Second — truncated vs. genuinely exhausted:</strong> hitting the end of <code>tl:{uid}</code> does <em>not</em> automatically mean older posts exist in PostgreSQL. A user with few followees or a freshly backfilled timeline often has <code>ZCARD tl:{uid} &lt; L</code> — blindly flipping <code>src = &apos;cold&apos;</code> wastes DB queries or causes awkward empty cold pages, while assuming &quot;end of feed&quot; during an in-flight backfill cuts the feed short! <strong>Production rule:</strong> pipeline <code>ZCARD tl:{uid}</code> alongside the read. Only cut at <code>oldestInboxItem</code> and flip <code>src = &apos;cold&apos;</code> when <strong><code>ZCARD &gt;= L</code></strong> (proving the sliding window actually truncated older history — or if a <code>trimmed</code> flag / active <code>backfill:lock:{uid}</code> indicates more history exists in DB). If <strong><code>ZCARD &lt; L</code></strong> and backfill is complete, push history is genuinely finished: emit any remaining older celebrity pull posts and end cleanly (<code>nextCursor = null</code>).</li>
</ol>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Verify HMAC + uid + exp</span><span class="lz-d">Validate Base64URL payload, HMAC-SHA256 via <code>timingSafeEqual</code>, user binding (<code>uid</code>), and TTL (<code>exp</code>). Reject tampered, foreign, or expired tokens with HTTP 400 (and enforce cold-path rate limits).</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Read Hot ZCARD + Celebs</span><span class="lz-d">If <code>src === &apos;hot&apos;</code>, read <code>ZCARD tl:{uid}</code> and fetch <code>tl:{uid}</code> + followed <code>pull</code> celebs via <code>ZREVRANK</code> fast-path or an expanding <code>BYSCORE REV LIMIT offset count</code> loop so large same-ms bursts never stall.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Merge &amp; ZCARD &gt;= L cut</span><span class="lz-d">Deduplicate by <code>postId</code>, filter strictly older than <code>(ts, id)</code>, sort descending. Only cut at <code>oldestInboxItem</code> and switch <code>src = &apos;cold&apos;</code> if inbox exhausted AND <code>ZCARD &gt;= L</code>; if <code>&lt; L</code> and backfill done, finish pull celebs and stop cleanly.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Filter blocks &amp; hydrate</span><span class="lz-d">Drop blocked <code>authorId</code>s in RAM before touching DB; batch-hydrate live rows (<code>WHERE deleted_at IS NULL</code>); refill up to 3 rounds if short.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Per-author cold SQL keyset</span><span class="lz-d">When <code>src === &apos;cold&apos;</code>, run per-followee K-way keyset SQL on <code>(author_id, created_at_ms DESC, post_id DESC)</code> and sign the new <code>uid</code>+<code>exp</code> cursor.</span></div>
</div>

<p>In PostgreSQL production, pay close attention to the index leading column. A <strong>global</strong> time index <code>(created_at_ms DESC, post_id DESC)</code> is only fast for a <strong>global feed</strong> (&quot;all public posts&quot;) — NOT a following feed! If a user follows 200 authors out of millions, scanning a global time index forces PostgreSQL to read and discard thousands of unfollowed posts per query (the exact scan amplification modeled as <code>~15,000</code> rows/query in Demo 1 Part C). Instead, build a <strong>per-author</strong> composite partial index <code>(author_id, created_at_ms DESC, post_id DESC) WHERE deleted_at IS NULL</code> and run a <strong>K-way merge per followee</strong> via <code>CROSS JOIN LATERAL</code> (so each followee seeks straight to <code>(author_id, $2, $3)</code> and stops after at most <code>$4</code> rows; alternatively, pass <code>p.author_id = ANY($1)</code> with a bounded time window and <code>LIMIT</code>, or K-way merge in the app across sharded DBs). <em>(This PostgreSQL snippet is illustrative — we do not run a PostgreSQL server in this sandbox; the equivalent per-author indexed keyset query runs live on <code>node:sqlite</code> in Demo 3 below.)</em></p>

<pre><code class="language-sql"><span class="tok-comment">-- PostgreSQL cold archive: per-author index + K-way LATERAL merge (illustrative; SQLite runs in Demo 3)</span>
<span class="tok-comment">-- Note: a global (created_at_ms DESC, post_id DESC) index only works for a global feed, NOT a following feed!</span>
<span class="tok-keyword">CREATE INDEX</span> idx_posts_author_time_id
  <span class="tok-keyword">ON</span> posts (author_id, created_at_ms <span class="tok-keyword">DESC</span>, post_id <span class="tok-keyword">DESC</span>)
  <span class="tok-keyword">WHERE</span> deleted_at <span class="tok-keyword">IS NULL</span>;

<span class="tok-keyword">SELECT</span> lp.post_id, lp.author_id, lp.created_at_ms, lp.body
<span class="tok-keyword">FROM</span> follows f
<span class="tok-keyword">LEFT JOIN</span> user_blocks b
  <span class="tok-keyword">ON</span> b.blocker_id = f.follower_id <span class="tok-keyword">AND</span> b.blocked_id = f.followee_id
<span class="tok-keyword">CROSS JOIN LATERAL</span> (
  <span class="tok-keyword">SELECT</span> p.post_id, p.author_id, p.created_at_ms, p.body
  <span class="tok-keyword">FROM</span> posts p
  <span class="tok-keyword">WHERE</span> p.author_id = f.followee_id
    <span class="tok-keyword">AND</span> p.deleted_at <span class="tok-keyword">IS NULL</span>
    <span class="tok-keyword">AND</span> (p.created_at_ms, p.post_id) &lt; ($2, $3)
  <span class="tok-keyword">ORDER BY</span> p.created_at_ms <span class="tok-keyword">DESC</span>, p.post_id <span class="tok-keyword">DESC</span>
  <span class="tok-keyword">LIMIT</span> $4
) lp
<span class="tok-keyword">WHERE</span> f.follower_id = $1
  <span class="tok-keyword">AND</span> b.blocked_id <span class="tok-keyword">IS NULL</span>
<span class="tok-keyword">ORDER BY</span> lp.created_at_ms <span class="tok-keyword">DESC</span>, lp.post_id <span class="tok-keyword">DESC</span>
<span class="tok-keyword">LIMIT</span> $4;</code></pre>

<p>Demo 3 (<code>chay/sysd-6-2-luu-feed/03-cursor-thoi-gian-id-va-backfill.mjs</code>) puts Redis 8.2.2 (port <code>18733</code>) and <code>node:sqlite</code> together to test all edge cases at once: 5 posts sharing the exact same millisecond right across the Page 1 → Page 2 split (read via an expanding <code>LIMIT offset count</code> loop), HMAC + <code>uid</code> + <code>exp</code> cursor checks, 14 interleaved celebrity <code>pull</code> posts, 5 soft-deleted tombstones, 4 blocked-author posts, 2 brand-new posts injected live mid-scroll, and a Redis cap of <code>40</code> (verified via <code>ZCARD &gt;= HOT_CAP</code>) forcing a hot-to-cold transition across 99 live posts:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-6-2-luu-feed/03-cursor-thoi-gian-id-va-backfill.mjs (user-bound expiring HMAC cursor)</span>
function encodeCursor(obj, userId, ttlSec = CURSOR_TTL_SEC) {
  const full = {
    v: 1, uid: hashUid(userId), ts: obj.ts, id: obj.id, src: obj.src,
    exp: Math.floor(Date.now() / 1000) + ttlSec,
  };
  const payload = Buffer.from(JSON.stringify(full), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', CURSOR_SECRET).update(payload).digest('base64url').slice(0, 16);
  return payload + '.' + sig;
}

function isOlderThanCursor(item, cursor) {
  if (!cursor) return true;
  if (item.ts &lt; cursor.ts) return true;
  if (item.ts === cursor.ts &amp;&amp; item.id &lt; cursor.id) return true;
  return false;
}</code></pre>

<p>Real output of Part A on the authoring machine (macOS arm64, Node v26.8.1, Redis 8.2.2):</p>

<div class="out">=== PHAN A: CURSOR CHI CO TIMESTAMP (LOI) vs CURSOR (ts, id) KY HMAC ===
1) Cursor LOI (chi score &lt; 1765000082000):
   Trang 1 ket thuc giua cum 5 bai cung ms=1765000082000 -&gt; Trang 2 bo sot 3 bai cung ms!
   ID bi roi vinh vien: 2098, 2097, 2096
2) Cursor mo ky HMAC-SHA256 (kem uid + exp): do dai=155 ky tu | Sua 1 ky tu -&gt; INVALID_CURSOR_SIGNATURE | Doi user -&gt; CURSOR_USER_MISMATCH | Het han -&gt; CURSOR_EXPIRED
3) Quet tron ven 10 trang (limit=10, Redis cap=40, chen 2 bai moi giua Trang 1-2):
   Tong bai thu duoc=99/99 (hot Redis=40, cold SQLite=59, celeb=14)
   Bai trung=0 | Bai thieu=0 | Lo spam/block=0 | Khop 100% thu tu goc=CO
   So lan chuyen ranh gioi hot-&gt;cold=1 | Tong truy van SQLite cold=6</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — taking celebrity posts older than the bottom of the hot Redis ZSET before switching to cold SQL.</strong> Look at why Demo 3 achieved <code>0</code> missing posts across the hot→cold transition: when <code>tl:{u_cuong}</code> hit its bottom at item #40, the reader strictly cut off the hot merge at <code>oldestInboxItem</code> before handing off to SQLite cold keyset pagination. Without that boundary cut, an older celebrity post from <code>author_posts:{u_celeb}</code> would have jumped the cursor ahead and skipped every regular-author post between them!</p></div>

<h3>5. Feeds for long-inactive (dormant) users: TTL eviction, Sync Page 1 + Async Backfill, and stampede control</h3>

<p>Keeping timelines in Redis for 19.5 million inactive users wastes over <code>$25,000/month</code> (Demo 1 Part A). Setting a 14-day sliding TTL (refreshed on every feed read and optionally on active fan-out) solves the RAM problem — but creates the <strong>cold-start return problem</strong>: when a student opens CampusPulse after 45 days away, <code>EXISTS tl:{uid}</code> is <code>0</code>.</p>

<p>How should your backend rebuild their feed without hanging their phone or melting PostgreSQL?</p>

<table>
  <thead>
    <tr>
      <th>Dormant recovery strategy</th>
      <th>Page 1 latency</th>
      <th>DB load under return surge</th>
      <th>Verdict</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>1. Sync full rebuild (500 posts in HTTP request)</strong></td>
      <td>Slow (hundreds of ms to a few seconds normally; under DB overload and retry cascades, queued requests can hit mobile timeouts or Cloudflare 524 after ~100–125s)</td>
      <td>Huge — retries multiply heavy DB scans by 3–5×</td>
      <td>Avoid — classic cause of post-notification DB outages</td>
    </tr>
    <tr>
      <td><strong>2. Keep dormant user on Pure Pull forever</strong></td>
      <td>Slow on every single page</td>
      <td>Permanent elevated DB read QPS</td>
      <td>Only viable for tiny apps (&lt;10k DAU)</td>
    </tr>
    <tr>
      <td><strong>3. Sync Page 1 (20 posts) + Single-Flight + Async Bounded Backfill (<code>L</code> posts)</strong></td>
      <td>Fast (~30–100 ms); Page 2 already hits hot Redis</td>
      <td>Bounded: <code>SET NX PX</code> lock ensures 1 backfill/user; async queue absorbs spikes</td>
      <td><strong>Production standard</strong> — best balance of UX and DB safety</td>
    </tr>
    <tr>
      <td><strong>4. Pre-warm before sending a re-engagement push</strong></td>
      <td>&lt;5 ms (already in Redis when user taps!)</td>
      <td>Smoothed over 30–60 minutes before the push goes out</td>
      <td>Great companion to Strategy 3 for planned marketing/exam blasts</td>
    </tr>
  </tbody>
</table>

<p>Notice one subtle detail often missed in interviews: <strong>brand-new or empty accounts</strong> (users following 0 people, or whose followees have not posted in 90 days) can trigger classic <strong>cache penetration</strong> (<a href="/courses/system-design/learn?lessonSlug=sysd-3-2-cache">Lesson 3.2</a>) because every pull-to-refresh looks like an expired dormant timeline. Fix it with a lightweight <strong>negative sentinel</strong> key <code>tl:empty:{uid}</code> (short TTL, e.g., 300s) — <strong>with one crucial Hybrid Fan-Out rule</strong>: an empty push ZSET (<code>ZCARD tl:{uid} == 0</code>) does <em>not</em> mean the feed is empty! A user who only follows pull-tier celebrities legitimately has <code>ZCARD == 0</code> while still receiving celeb posts from <code>author_posts:{cid}</code>. Therefore, <strong>only set <code>tl:empty:{uid}</code> when <code>following_count === 0</code> OR when both the push branch and the celebrity pull branch return zero posts</strong> — and delete <code>tl:empty:{uid}</code> immediately whenever the user follows <strong>anyone</strong> (push or pull, new or re-followed).</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Check sentinel, hot key &amp; pull</span><span class="lz-d">If <code>tl:empty:{uid}</code> exists (set only when <code>following_count === 0</code> or both push &amp; pull were empty), return <code>[]</code> in &lt;1 ms without touching DB. Otherwise, if <code>ZCARD tl:{uid} &gt; 0</code> or the user follows pull celebs (even with <code>ZCARD === 0</code>), serve from Redis + merge pull celebs.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Coalesce Page 1 (Single-flight)</span><span class="lz-d">Multiple retries or tabs for the same returning user share ONE lightweight Page 1 DB query (<code>LIMIT 20</code>, recent window).</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Acquire idempotent lock</span><span class="lz-d">Run <code>SET backfill:lock:{uid} uniqueToken PX 10000 NX</code>. Only the winner enqueues an async backfill job. Because a slow backfill (&gt;10s) can outlive the TTL, the lock is only a deduplication optimization: backfill writes MUST be idempotent (<code>ZADD</code> overwriting the same member is harmless), and releasing early MUST use a Lua compare-and-delete script on <code>uniqueToken</code> (never a blind <code>DEL</code> that could delete another worker&apos;s lock!).</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Async bounded backfill</span><span class="lz-d">Background worker pulls up to <code>L</code> recent <code>push</code>-tier posts from PostgreSQL, writes <code>tl:{uid}</code> via pipeline + <code>EXPIRE</code>, updates <code>users.last_active_at</code> so fan-out resumes, and releases the lock via Lua token check.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Mark empty only if all 0</span><span class="lz-d">Set <code>tl:empty:{uid}</code> (TTL 300s) only when <code>following_count === 0</code> or both push and pull branches return zero posts; <code>DEL</code> it immediately whenever the user follows anyone.</span></div>
</div>

<p>Demo 3 Part B simulates <code>u_dormant</code> returning after 45 days with <code>5</code> concurrent requests hitting the API at the exact same millisecond (mobile retry + pull-to-refresh + web tab), plus <code>u_newbie</code> (<code>following_count = 0</code>) refreshing 5 times and <code>u_celeb_fan</code> (following only <code>u_celeb</code>, so <code>ZCARD = 0</code>) proving the sentinel never blocks pull-only feeds:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-6-2-luu-feed/03-cursor-thoi-gian-id-va-backfill.mjs (single-flight lock + safe Lua release)</span>
const lockKey = 'backfill:lock:{' + userId + '}';
const lockToken = 'worker-' + crypto.randomUUID().slice(0, 8);
const lockAcquired = await redis.set(lockKey, lockToken, 'PX', 10_000, 'NX');
if (lockAcquired === 'OK') {
  try {
    <span class="tok-comment">// Idempotent ZADD backfill up to HOT_CAP push-tier posts + 14d TTL</span>
    await runAsyncBackfill(userId, HOT_CAP, TTL_SECONDS);
  } finally {
    <span class="tok-comment">// Never blind DEL: compare owner token atomically in Lua</span>
    await redis.eval(RELEASE_LOCK_LUA, 1, lockKey, lockToken);
  }
}</code></pre>

<p>Real output of Part B on the authoring machine (macOS arm64, Node v26.8.1, Redis 8.2.2):</p>

<div class="out">=== PHAN B: NGUOI DUNG NGU 45 NGAY QUAY LAI &amp; CHONG STAMPEDE BACKFILL ===
Trang thai luc u_dormant mo app sau 45 ngay: EXISTS tl:{u_dormant} = 0 (da het han TTL!)
1) KHONG co single-flight lock (5 request dong thoi): 5 truy van backfill nang dap thang vao DB!
2) CO Single-flight + Sync Trang 1 + Async Backfill (5 request dong thoi):
   Truy van DB Trang 1=1 | Job Async Backfill=1 | Tat ca 5 client deu nhan du 10 bai
   Sau backfill nen: ZCARD tl:{u_dormant} = 40, TTL = 1209600s -&gt; Lan doc ke tiep: hot_redis
3) Negative sentinel cho u_newbie (following_count=0, 5 lan lam moi): chi 1/5 lan cham DB (4 lan chan tai Redis TTL=300s).
   u_celeb_fan (chi follow celeb): ZCARD=0, sentinel=0 -&gt; van nhan 10 bai tu nhanh pull!</div>

<h3>6. What if…? &amp; Attacker perspective</h3>

<p>Feed pagination and cold-start recovery are direct gateways from public HTTP endpoints straight to your most expensive PostgreSQL queries — making them prime targets for amplification and cache-bypass attacks:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Attacker: Forged or replayed cold cursor to DoS PostgreSQL</div><div class="lz-nsub">An attacker decodes an unsigned Base64 cursor to forge <code>src: &quot;cold&quot;</code>, steals another user&apos;s cursor, or legitimately scrolls once to grab their own valid signed <code>cold</code> cursor and replays it at 2,000 req/s straight into PostgreSQL! <strong>Defense:</strong> bind <code>uid</code> (hash) + <code>exp</code> TTL inside the HMAC-SHA256 cursor (verified in Demo 3) to stop forgery, cross-user theft, and stale replay — <strong>and remember HMAC does not replace rate limiting</strong>: enforce strict per-user rate limits (<a href="/courses/system-design/learn?lessonSlug=sysd-5-1-thuat-toan">Chapter 5</a>) on cold-path hits and cap maximum scroll depth per session (e.g., 50–100 pages).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Attacker: Cache penetration via empty/bot accounts</div><div class="lz-nsub">A botnet spins up 5,000 fresh accounts following 0 users and hammers <code>GET /v1/feed</code>. Every request misses Redis and falls through to PostgreSQL. <strong>Defense:</strong> write negative sentinel <code>tl:empty:{uid}</code> (TTL 300s, Demo 3 Part B) only when <code>following_count === 0</code> or both push and pull branches are empty (never for celeb-only users!), delete it whenever the user follows anyone, and never enqueue a backfill job when <code>following_count === 0</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">What if a Redis timeline shard crashes and restarts completely empty?</div><div class="lz-nsub">Remember: Redis timelines are <em>materialized caches</em>, not the source of truth — PostgreSQL still holds every post and follow edge. If a shard loses RAM, do <strong>not</strong> let 100% of users trigger full backfills simultaneously: use a global backfill rate limit (admission control), serve degraded top-20 from PostgreSQL read replicas backed by short author-post caches, and let active timelines warm lazily over 10–15 minutes.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">What if a user blocks or unfollows an author who still has 40 posts inside their ZSET?</div><div class="lz-nsub">Because each ZSET member stores <code>postId:authorId</code>, the feed reader strips all 40 entries in RAM <em>before</em> hydrating from PostgreSQL (0 leaked posts, 0 wasted DB reads), then a low-priority cleanup job removes stale entries lazily.</div></div></div>
</div>

<div class="callout warn"><p><strong>Verified industry reference — bounded Redis timelines and inactive-user eviction in Twitter&apos;s <em>Timelines at Scale</em> (Raffi Krikorian, QCon / InfoQ 2013):</strong> In that classic engineering talk, Twitter explained why storing full infinite timelines for every registered account in Redis RAM does not scale economically: each user&apos;s home timeline in Redis is capped to a fixed sliding window of recent tweet IDs (hundreds of entries, not years of history), and timelines for inactive accounts are evicted from RAM and reconstructed from persistent storage only when those users return. Exact internal limits change over time and are not public constants — always derive your own <code>L</code> and TTL from your scroll-depth curve and memory budget as in Demo 1.</p></div>

<h3>7. How teams build and operate feed storage in production</h3>

<p>In production engineering teams, feed storage is designed around operability and predictable failure modes rather than clever tricks:</p>

<ul>
  <li><strong>Isolate evictable timelines on a dedicated Redis cluster:</strong> Run timeline Redis with <code>maxmemory-policy volatile-lru</code> and mandatory TTLs on every <code>tl:{uid}</code> key. Keep sessions, BullMQ queues, distributed locks, and GateGuard rate limiters on a separate Redis instance with <code>noeviction</code> so a feed traffic spike can never evict an active lock or break login.</li>
  <li><strong>Drive cap <code>L</code> and TTL from real scroll-depth telemetry in an ADR:</strong> Log the page number of every <code>GET /v1/feed</code> request for 2 weeks before picking <code>L</code>. If 99% of sessions stop before page 10 (<code>200</code> items), capping <code>L = 200</code> instead of <code>500</code> saves more than half your Redis RAM while keeping cold PostgreSQL traffic tiny. Document the trade-off in your Design Doc / ADR.</li>
  <li><strong>Version opaque cursors and rotate HMAC keys with zero downtime:</strong> Include <code>v: 1</code> inside every cursor payload and support verifying against <code>[CURRENT_SECRET, PREVIOUS_SECRET]</code> during key rotation so users mid-scroll never get hit with HTTP 400. Keeping cursors opaque also lets you introduce ML ranking scores in <a href="/courses/system-design/learn?lessonSlug=sysd-6-3-xep-hang">Lesson 6.3</a> without forcing mobile app upgrades.</li>
  <li><strong>Guard schema/index rollouts and Redis fork memory:</strong> Echoing <code>cuongthai.com</code>&apos;s real <code>03/07/2026</code> deploy-race 500 incident and VPS memory/disk limits, always create the cold keyset index <code>CREATE INDEX CONCURRENTLY</code> before enabling cold fallback, leave <code>&gt;= 30–35%</code> RAM headroom on Redis nodes if snapshots/replication forks are enabled, and run load tests simulating a dormant-user return wave in staging (covered deeply in <a href="/courses/performance-load-testing">Performance &amp; Load Testing</a>).</li>
  <li><strong>Alert on five feed-storage vital signs:</strong> (1) <code>feed_hot_hit_ratio</code> (target &gt;98% — sudden drop signals TTL too short or Redis evictions), (2) <code>feed_cold_fallback_qps</code> &amp; p99, (3) <code>backfill_queue_depth</code> + <code>backfill_lock_contention</code>, (4) Redis <code>evicted_keys/s</code> &amp; <code>mem_fragmentation_ratio</code>, and (5) <code>feed_short_page_refill_ratio</code> (spike indicates heavy deletions or spam cleanup).</li>
</ul>

<h3>8. What interviewers will ask</h3>

<ol>
  <li><strong>Intern / Fresher — &quot;Why store only post IDs in Redis Sorted Sets instead of the full JSON post, and why cap the timeline length?&quot;</strong>
    <p><em>Sample answer:</em> Storing full JSON duplicates every post across thousands of follower timelines — on Redis 8.2.2 in Demo 2, full JSON (~520 B) took <code>591.7 B/entry</code> vs. <code>127.5 B/entry</code> for <code>postId:authorId</code> (<code>4.6×</code> larger, and <code>13.3×</code> larger once you add dormant TTL). It also traps stale likes, edits, and deleted posts inside every follower&apos;s key. Capping at <code>L</code> (e.g., 200–500) bounds Redis RAM linearly per active user, while rare deep scrolls fall back to PostgreSQL.</p>
    <p><em>Follow-up &quot;why&quot;:</em> &quot;Why add <code>authorId</code> into the ZSET member if it uses +15% more RAM?&quot; → It lets us filter blocked or unfollowed authors in RAM <em>before</em> querying PostgreSQL/post cache for hydration, preventing wasted DB reads and privacy leaks.</p>
    <p><em>Common mistake:</em> Saying &quot;Redis is only for strings, not JSON&quot; or forgetting that storing full posts breaks deletion/edit consistency.</p>
  </li>
  <li><strong>1–2 years — &quot;Why is a timestamp-only cursor buggy on a busy feed, and what goes wrong if you use a 64-bit Snowflake ID directly as the Redis ZSET score?&quot;</strong>
    <p><em>Sample answer:</em> First, when multiple posts land in the same millisecond across a page boundary, an exclusive timestamp cursor (<code>score &lt; lastTs</code>) permanently drops the remaining posts in that millisecond (Demo 3 lost 3 posts at <code>ts = 1765000082000</code>). Second, Redis ZSET scores are IEEE 754 float64 with only 53 bits of exact integer precision (<code>9,007,199,254,740,991</code>): stuffing a 64-bit Snowflake ID into the score rounds off the lower sequence bits so distinct posts collapse onto one score (Demo 2 proved 5/5 collapsed to 1 score). Fix: use <code>score = timestamp_ms</code>, fixed-width <code>member = pad19(snowflake):authorId</code>, and composite <code>(ts, id)</code> cursor filtering with inclusive score fetch.</p>
    <p><em>Follow-up &quot;why&quot;:</em> &quot;Why include <code>uid</code> and <code>exp</code> in an HMAC-signed cursor, and is HMAC enough to stop cold-DB DoS?&quot; → HMAC stops tampering with <code>src = &apos;cold&apos;</code>, <code>uid</code> blocks cross-user cursor replay, and <code>exp</code> expires stale tokens — but HMAC does <em>not</em> replace rate limiting, because an attacker can still replay their own valid signed <code>cold</code> cursor at 2,000 req/s.</p>
    <p><em>Common mistake:</em> Assuming Redis ZSET scores are 64-bit integers, assuming a fixed <code>limit + 12</code> over-fetch survives a 50-post same-millisecond broadcast (you need <code>ZREVRANK</code> or an expanding <code>LIMIT offset count</code> loop), or claiming <code>OFFSET</code> is fine &quot;because Redis is fast.&quot;</p>
  </li>
  <li><strong>2–3 years — &quot;How do you paginate cleanly across Hybrid Fan-Out (Redis inbox + celebrity pull) AND cross the hot-Redis to cold-PostgreSQL seam without missing posts?&quot;</strong>
    <p><em>Sample answer:</em> Query the Redis inbox and each followed celebrity&apos;s pull cache with the same composite <code>(ts, id)</code> cursor (using <code>ZREVRANK</code> or an expanding <code>LIMIT offset count</code> loop for ties, plus bounded refill for tombstones), K-way merge and deduplicate by <code>postId</code>, filter blocks, and hydrate live rows. At the bottom of the Redis ZSET, check <code>ZCARD tl:{uid}</code>: only cut the hot merge at <code>oldestInboxItem</code> and flip <code>src = &apos;cold&apos;</code> when <code>ZCARD &gt;= L</code> (proving the timeline was truncated); if <code>ZCARD &lt; L</code> and backfill is done, finish remaining celeb pull posts and stop cleanly. On the cold path, use a per-author index <code>(author_id, created_at_ms DESC, post_id DESC)</code> with a per-followee K-way merge (<code>LATERAL</code>) — never a global time index. Demo 3 verified 99/99 posts with 0 duplicates and 0 gaps across that seam.</p>
    <p><em>Follow-up &quot;why&quot;:</em> &quot;What if new posts arrive at the top of the feed while the user is scrolling from Page 1 to Page 2?&quot; → Because the cursor anchors on <code>(ts, id)</code> rather than an integer offset, new posts at the top have larger timestamps and never shift Page 2.</p>
    <p><em>Common mistake:</em> Switching to cold DB only after both inbox and celebrity caches run completely dry (skipping regular-author posts in the gap), or indexing cold PostgreSQL by global <code>(created_at_ms DESC, post_id DESC)</code> instead of leading with <code>author_id</code>.</p>
  </li>
  <li><strong>Senior (3+ years) — &quot;A viral push notification brings 200,000 dormant users (expired from Redis) back to the app in 5 minutes. How do you stop PostgreSQL from collapsing?&quot;</strong>
    <p><em>Sample answer:</em> Four coordinated layers: (1) <strong>Never</strong> rebuild 500 posts synchronously in the HTTP request — serve only a lightweight <strong>Sync Page 1</strong> (20 posts, recent time window) behind an in-process single-flight map; (2) guard background warming with a Redis distributed lock (<code>SET backfill:lock:{uid} token NX PX</code>) where backfill writes are idempotent (<code>ZADD</code> safely overwrites if a slow job exceeds the 10s TTL) and early release uses a Lua compare-and-delete on <code>token</code>; (3) push async backfill jobs through a rate-limited queue with backpressure so PostgreSQL read replicas stay under target CPU; and (4) for planned push campaigns, pre-warm target cohorts over 30–60 minutes before firing the push, plus keep a short negative sentinel (<code>tl:empty:{uid}</code>) only when <code>following_count === 0</code> or both push and pull branches are empty (so celeb-only users are never blocked).</p>
    <p><em>Follow-up &quot;why&quot;:</em> &quot;What if the entire Redis timeline cluster fails over to an empty node?&quot; → Treat it as a controlled degradation: cap global backfill concurrency, serve cached author timelines + short TTL page caches on app servers, and let active users re-warm Redis gradually.</p>
    <p><em>Common mistake:</em> Suggesting &quot;remove TTL so dormant users never expire&quot; (multiplies Redis bill by 3×) or &quot;just scale PostgreSQL vertically.&quot;</p>
  </li>
</ol>

<h3>9. Step-by-step hands-on run</h3>

<p>Run all three scripts on your machine (Node 22.13+ recommended so <code>node:sqlite</code> runs without flags on macOS/Windows/Linux; older Node 22 requires <code>node --experimental-sqlite</code>). Demos 2 and 3 also require <code>redis-server</code> on your <code>PATH</code> and automatically start and shut down temporary local instances on ports <code>18731–18733</code> inside <code>finally</code>:</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Deterministic RAM &amp; cost estimator (format x TTL x cap L x dormant surge)</span>
node chay/sysd-6-2-luu-feed/01-uoc-luong-bo-nho-timeline.mjs

<span class="tok-comment"># 2. Live Redis 8.2.2 ZSET memory, float64 Snowflake bug, atomic Lua &amp; volatile-lru</span>
node chay/sysd-6-2-luu-feed/02-redis-zset-timeline-va-bo-nho.mjs

<span class="tok-comment"># 3. Live Redis + node:sqlite: (ts, id) HMAC cursor, hot-&gt;cold seam &amp; dormant single-flight</span>
node chay/sysd-6-2-luu-feed/03-cursor-thoi-gian-id-va-backfill.mjs</code></pre>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Simulate a more realistic 14-day active ratio (55%) and a 3× larger return surge:</strong> Run <code>ACTIVE_RATIO=0.55 RETURNING_PER_MIN=60000 node chay/sysd-6-2-luu-feed/01-uoc-luong-bo-nho-timeline.mjs</code>. Observe how the RAM savings of TTL shift when the 14-day active cohort is a realistic 55% (16.5M ≈ 1.65× DAU) instead of the 35% lower bound, how <code>L = 200</code> vs. <code>L = 500</code> monthly totals change, and how fast naive DB scans explode at 60,000 returning users/minute.</li>
    <li><strong>Tighten the Redis sliding window and TTL:</strong> Run <code>KEEP_LIMIT=200 TTL_SECONDS=604800 node chay/sysd-6-2-luu-feed/02-redis-zset-timeline-va-bo-nho.mjs</code>. Confirm that <code>L = 200</code> still converts to <code>skiplist</code> (since <code>200 &gt; 128</code>), verify that the Lua script trims the ZSET to exact <code>ZCARD = 200</code> with 7-day <code>TTL = 604800s</code>, and check that the 53-bit float64 trap still collapses all 5 Snowflake IDs into 1 score.</li>
    <li><strong>Shrink the hot Redis cap and amplify dormant concurrency:</strong> Run <code>HOT_CAP=25 PAGE_SIZE=10 CONCURRENT_RETRIES=8 node chay/sysd-6-2-luu-feed/03-cursor-thoi-gian-id-va-backfill.mjs</code>. Watch how 74 of 99 posts now come from cold SQLite across 8 cold queries while still maintaining 0 duplicates, 0 missing posts, and 100% order accuracy — and how 8 concurrent dormant requests collapse to 1 Sync Page 1 query + 1 Async Backfill job.</li>
    <li><strong>Extend your LabFlow AI (CampusPulse) Design Doc (1 page):</strong> Add a &quot;Timeline Storage &amp; Pagination&quot; section specifying your Redis key/member format, chosen cap <code>L</code> + TTL + <code>maxmemory-policy</code>, versioned HMAC cursor JSON schema, and dormant backfill flow — citing measured numbers from Demos 1–3.</li>
  </ol>
  <p><strong>Done when:</strong> Exercise 1 prints <code>$21,840</code>/month for <code>postId:authorId</code> + TTL 14d (<code>8.4x</code> raw RAM reduction from <code>8,266 → 980 GiB</code>, <code>8.3x</code> cost reduction from <code>$181,480</code>), <code>$10,640</code> total at <code>L=200</code> vs. <code>$22,740</code> at <code>L=500</code>, and <code>~45,000,000</code> vs. <code>~1,500,000</code> DB rows/s; Exercise 2 prints <code>ZCARD=200</code>, <code>TTL con=604800s</code>, and <code>1/5</code> distinct scores in the float64 bug; Exercise 3 prints <code>99/99 (hot Redis=25, cold SQLite=74, celeb=14)</code>, <code>Bai trung=0 | Bai thieu=0</code>, <code>Khop 100% thu tu goc=CO</code>, <code>Truy van DB Trang 1=1 | Job Async Backfill=1</code> under 8 concurrent retries, and <code>u_celeb_fan (chi follow celeb): ZCARD=0, sentinel=0 -&gt; van nhan 10 bai tu nhanh pull!</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Listpack vs. Skiplist</span><span class="v">Redis&apos;s two internal encodings for Sorted Sets: compact byte array up to 128 small entries (~36 B/entry) vs. skiplist + hash table above that (~111–128 B/entry).</span></div>
  <div class="kv"><span class="k">IEEE 754 Float64 Precision Limit</span><span class="v">Redis ZSET scores are 64-bit floats with only 53 bits of exact integer precision (9,007,199,254,740,991) — too narrow for raw 64-bit Snowflake IDs.</span></div>
  <div class="kv"><span class="k">Composite (Time + ID) Cursor</span><span class="v">A keyset pagination anchor using both timestamp and unique post ID so posts created in the same millisecond are never dropped or duplicated.</span></div>
  <div class="kv"><span class="k">HMAC-Signed Opaque Cursor</span><span class="v">A Base64URL cursor token embedding <code>uid</code> and <code>exp</code> and authenticated with HMAC-SHA256 to stop tampering, cross-user replay, and stale tokens (still paired with rate limiting).</span></div>
  <div class="kv"><span class="k">Hot-to-Cold Seam</span><span class="v">The transition point where a truncated Redis timeline (<code>ZCARD &gt;= L</code>) hits bottom and seamlessly hands off to per-author indexed PostgreSQL keyset queries.</span></div>
  <div class="kv"><span class="k">Short-Page Refill</span><span class="v">Over-fetching plus a bounded loop when hydrating a feed page so deleted posts (tombstones) and blocked authors do not leave jagged half-empty pages.</span></div>
  <div class="kv"><span class="k">Single-Flight Backfill</span><span class="v">Coalescing concurrent cold-start requests and guarding idempotent background Redis warming with <code>SET NX PX</code> + Lua token release so returning dormant users do not stampede PostgreSQL.</span></div>
  <div class="kv"><span class="k">Negative Sentinel</span><span class="v">A short-TTL Redis marker (<code>tl:empty:{uid}</code>) set only when <code>following_count === 0</code> or both push and pull branches are empty, and deleted upon following anyone.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Store IDs + author, cap at <code>L</code>, and expire dormant timelines:</strong> Switching from full JSON to <code>postId:authorId</code> (<code>127.5 B/entry</code> measured on Redis 8.2.2) cuts raw RAM by <code>4.6×</code> on its own; adding a 14-day TTL for the 35% minimum active baseline brings total savings to <strong><code>13.3×</code> raw RAM</strong> (<code>8,266 → 623 GiB</code>, <code>12.9×</code> cost; or <code>8.4×</code> raw RAM / <code>8.3×</code> cost at a realistic <code>55%</code> 14-day active cohort).</li>
  <li><strong>Watch the <code>listpack</code> cliff and isolate <code>volatile-lru</code>:</strong> Below 128 entries, Redis uses <code>listpack</code> (<code>36.2 B/entry</code> for bare <code>postId</code>); above 128, <code>skiplist</code> triples per-entry RAM. Always measure real scroll depth before picking <code>L</code>, and isolate evictable timelines on a dedicated <code>volatile-lru</code> Redis cluster.</li>
  <li><strong>Never put a 64-bit Snowflake ID directly into a Redis ZSET score:</strong> Float64&apos;s 53-bit integer limit silently rounds away lower sequence bits (collapsing 5 distinct posts into 1 score in Demo 2). Use <code>score = timestamp_ms</code>, fixed-width <code>member = pad19(snowflake):authorId</code>, and atomic Lua (<code>ZADD</code> + <code>ZREMRANGEBYRANK</code> + <code>EXPIRE</code>).</li>
  <li><strong>Paginate with an HMAC-signed <code>(ts, id)</code> cursor bound to <code>uid</code> + <code>exp</code>:</strong> Use <code>ZREVRANK</code> or an expanding <code>LIMIT offset count</code> loop to handle arbitrarily large same-ms bursts, pair HMAC with cold-path rate limiting, transition to per-author indexed cold SQL only when <code>ZCARD &gt;= L</code> (cutting at <code>oldestInboxItem</code>), and verify <code>99/99</code> exact order across the seam.</li>
  <li><strong>Recover dormant users without melting PostgreSQL:</strong> Pair <strong>Sync Page 1</strong> + in-process single-flight + idempotent <strong>Async Backfill</strong> behind <code>SET NX PX</code> + Lua token release (cutting return-surge DB scans by <code>30×</code> in Demo 1 and collapsing 5 concurrent requests to 1+1 in Demo 3), plus a short-TTL <code>tl:empty:{uid}</code> sentinel set only when <code>following_count === 0</code> or both push and pull are empty.</li>
  <li><strong>Next step:</strong> Keep this exact opaque cursor contract while moving from chronological timelines to engagement-scored feeds in <a href="/courses/system-design/learn?lessonSlug=sysd-6-3-xep-hang">Lesson 6.3 — Ranking: from chronological to scored</a>.</li>
</ul>

<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Official Redis Documentation (Sorted Sets, Memory Optimization &amp; Eviction)</span><span class="lc-sub">Authoritative reference for ZSET encodings (listpack/skiplist), ZRANGE/ZREVRANGEBYSCORE, Lua scripting, and maxmemory policies like volatile-lru.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Official PostgreSQL Documentation (Row Constructors, LATERAL &amp; Composite Indexes)</span><span class="lc-sub">Reference for per-author composite partial indexes <code>(author_id, created_at_ms DESC, post_id DESC)</code>, <code>LATERAL</code> K-way merges, and tuple keyset comparison <code>(created_at_ms, post_id) &lt; ($2, $3)</code>.</span></span>
</a>
<a class="link-card" href="https://www.rfc-editor.org/rfc/rfc9562" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">RFC 9562 — Universally Unique IDentifiers (UUIDv7)</span><span class="lc-sub">Standard specification for 48-bit millisecond time-ordered UUIDv7 identifiers that sort lexicographically as fixed-width Redis ZSET members.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Handling Overload &amp; Graceful Degradation</span><span class="lc-sub">Operational principles for admission control, load shedding, and surviving cold-cache storms when dormant users return or shards restart.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Documentation (node:crypto &amp; node:sqlite)</span><span class="lc-sub">Documentation for HMAC-SHA256 cursor signing with <code>timingSafeEqual</code> and built-in <code>DatabaseSync</code> used in the hands-on demos.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 6 · Bài 6.2 · Case study: news feed và thông báo</span>
<h2>Lưu và phân trang bảng tin ở quy mô lớn: Redis Sorted Set, cursor (thời gian + ID) và phục hồi người dùng ngủ</h2>
<p class="lead">Ở <a href="/courses/system-design/learn?lessonSlug=sysd-6-1-mo-hinh-feed">Bài 6.1</a>, chúng ta đã chọn <strong>Fan-out lai (Hybrid Fan-Out)</strong> cho <strong>CampusPulse</strong> (LabFlow AI: 10 triệu DAU, 30 triệu tài khoản đăng ký, 500 triệu lượt đọc feed/ngày). Giờ đến câu hỏi kỹ thuật hóc búa tiếp theo: <strong>lưu 10,5–16,5 triệu timeline hoạt động trong Redis thế nào để không đốt 180.000 USD tiền RAM mỗi tháng, phân trang ra sao để đi xuyên qua các bài trùng mili-giây và ranh giới nóng–lạnh mà không rớt hay lặp một bài nào, và xử lý thế nào khi 20.000 người dùng nghỉ 45 ngày bỗng đồng loạt mở lại app?</strong> Trong bài này, bạn sẽ tính ngân sách RAM Redis bằng số đo <code>MEMORY USAGE</code> thật trên Redis 8.2.2, tự tay thấy bẫy làm tròn 53-bit float64 với Snowflake 64-bit, dựng cursor tổ hợp <code>(ts, id)</code> ký HMAC-SHA256 đi xuyên qua Redis và <code>node:sqlite</code>, rồi chặn đứng cơn bão backfill của người dùng ngủ bằng khoá single-flight.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/api-design/learn?lessonSlug=api-11-3-feed-chat">API &amp; System Design — 11.4 Phỏng vấn: thiết kế API cho news feed</a> và <a href="/courses/redis/learn?lessonSlug=rd-4-4-zset-thuc-te">Redis — 4.4 Sorted set trong thực tế</a>: ý tưởng lưu timeline bằng Redis Sorted Set, vì sao phân trang <code>offset</code> lặp bài khi có bài mới còn cursor cơ bản thì không, và năm khuôn mẫu lệnh ZSET nền tảng. Bài này <strong>không</strong> giảng lại phần đó — toàn bộ dung lượng đi sâu vào bài toán RAM production (<code>listpack</code> vs <code>skiplist</code>, cửa sổ trượt <code>L</code>, <code>volatile-lru</code>), bẫy mất độ chính xác float64 53-bit với ID Snowflake 64-bit, cursor tổ hợp <code>(ts, id)</code> ký HMAC xuyên qua luồng trộn Hybrid lẫn ranh giới Redis nóng → PostgreSQL lạnh, và chiến lược phục hồi chống giẫm đạp cho người dùng lâu không vào.</p></div>

<p>Mọi quyết định ở bài này nối thẳng sang hai bài cuối của Chương 6: nâng cấp từ sắp xếp theo thời gian <code>(ts, id)</code> lên chấm điểm xếp hạng mà vẫn giữ nguyên hợp đồng cursor mờ (<a href="/courses/system-design/learn?lessonSlug=sysd-6-3-xep-hang">Bài 6.3</a>), và dựng hệ thống thông báo đa kênh (<a href="/courses/system-design/learn?lessonSlug=sysd-6-4-thong-bao">Bài 6.4</a>).</p>

<h3>1. Vì sao &quot;nhét feed vào Redis&quot; nhanh chóng vỡ RAM và vỡ phân trang?</h3>

<p>Khi nâng cấp bảng tin từ một bảng PostgreSQL lên timeline dựng sẵn trong Redis, phần lớn đội mới làm lần đầu vướng đúng ba cái bẫy âm thầm: (1) lưu nguyên cục JSON bài viết vào từng timeline follower làm RAM nặng gấp ~4,6× (591,7 vs 127,5 B/mục) — và nếu cộng thêm việc giữ cả 30 triệu tài khoản không đặt TTL cho người dùng ngủ thì tổng phình tới 13,3×; (2) giữ mãi timeline cho những tài khoản đã bỏ app nhiều tháng khiến phần lớn cụm Redis chỉ chứa dữ liệu nguội; và (3) phân trang chỉ bằng dấu thời gian (<code>timestamp</code>) — hoặc nhét thẳng ID Snowflake 64-bit vào điểm số (<code>score</code>) của Redis Sorted Set — làm <strong>rơi mất bài viết</strong> tạo trong cùng một mili-giây mà không hề báo lỗi.</p>

<p><strong>Liên tưởng đời thường:</strong> Hãy hình dung <strong>kệ báo sáng ở sảnh một khu chung cư 30.000 căn hộ</strong>:</p>
<ul>
  <li><strong>Chỉ để phiếu mã số, không nhét cả quyển tạp chí:</strong> Hộc thư của mỗi cư dân chỉ giữ những mảnh giấy mỏng ghi <em>mã số bài + mã tác giả</em> (<code>postId:authorId</code>) cho tối đa <strong>500</strong> bài mới nhất. Bản tạp chí dày có chữ và ảnh nằm ở kho lưu trữ dùng chung (cache bài viết + PostgreSQL + Cloudflare R2). Khi một bài bị rút/xoá, lễ tân chỉ việc rút nó khỏi kho chung — không phải đi gõ cửa 10.000 hộc thư để xé giấy.</li>
  <li><strong>Dọn hộc thư của căn hộ vắng chủ (TTL + cửa sổ trượt):</strong> Căn hộ nào <strong>14 ngày</strong> không ai xuống sảnh lấy báo thì ban quản lý dọn trống hộc để nhường chỗ cho cư dân đang ở. Khi chủ nhà đi công tác 45 ngày quay về, lễ tân lấy nhanh 20 tờ mới nhất từ kho đưa ngay lên tay (<strong>Sync Trang 1</strong>), rồi cử người xếp lại đầy đủ xấp báo mới vào hộc ở phía sau (<strong>Async Backfill</strong>).</li>
  <li><strong>Đánh dấu trang bằng CẢ giờ lẫn mã tờ báo:</strong> Nếu có 5 tờ rơi cùng đến vào đúng một mili-giây (<code>10:00:01.500</code>), tờ kẹp trang chỉ ghi &quot;cũ hơn <code>10:00:01.500</code>&quot; sẽ bỏ sót sạch những tờ còn lại trong mili-giây đó. Bạn bắt buộc phải đánh dấu bằng cặp <code>(thời_gian, mã_bài)</code> để lần đọc sau nối đúng khít vào tờ ngay kế tiếp.</li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Redis ZSET nóng (<code>tl:{uid}</code>)</span><span class="lz-v">Giới hạn <code>L</code> mục mới nhất (vd 200–500), <code>score = timestamp_ms</code>, <code>member = pad19(postId):authorId</code>, TTL 14 ngày, chạy chính sách <code>volatile-lru</code>. Phục vụ &gt;99% lượt đọc dưới 1 ms.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Cache người nổi tiếng &amp; bơm dữ liệu (Hydration)</span><span class="lz-v">Cache RAM L1 / Redis cho danh sách ID bài của người nổi tiếng tầng <code>pull</code> (<code>author_posts:{cid}</code>) cộng cache nội dung bài dùng chung (<code>post:{id}</code>) để 10.000 người đọc không đập lặp vào PostgreSQL.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Kho lạnh PostgreSQL (Keyset Archive)</span><span class="lz-v">Nguồn sự thật gốc có chỉ mục tổ hợp theo tác giả <code>(author_id, created_at_ms DESC, post_id DESC) WHERE deleted_at IS NULL</code>, truy vấn gộp K-way theo từng followee (<code>LATERAL</code>). Phục vụ cuộn sâu quá mốc bị cắt <code>#L</code> và khởi động lạnh.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · Single-Flight &amp; Worker Backfill</span><span class="lz-v">Gom các request đồng thời của cùng người dùng quay lại (<code>SET backfill:lock:{uid} token NX PX</code>, ghi idempotent, nhả khoá bằng Lua so token), trả Trang 1 đồng bộ, làm ấm tối đa <code>L</code> mục ở nền, và chỉ gắn cờ rỗng (<code>tl:empty:{uid}</code>) khi <code>following_count === 0</code> hoặc cả nhánh push lẫn pull đều rỗng.</span></div>
</div>

<div class="note-ct"><p><strong>Liên hệ thực tế (<code>cuongthai.com</code>):</strong> Trên một VPS duy nhất <strong>6 GB RAM</strong> chạy chung Next.js, Express, PostgreSQL và Redis sau Cloudflare + nginx (ảnh/video để trên Cloudflare R2), RAM là tài nguyên quý nhất — hãy nhớ việc build Docker song song trên chính VPS đó từng bị hệ điều hành giết vì hết RAM (<code>exit 137</code>). Nếu sau này bạn dùng Redis cache một bảng tin nhỏ trên VPS đơn, tuyệt đối đừng lưu nguyên JSON bài viết vào ZSET và luôn đặt trần <code>maxmemory</code> thấp hơn hẳn tổng RAM VPS để tiến trình fork nền của Redis không bao giờ bóp nghẹt PostgreSQL.</p></div>

<h3>2. Số liệu trước: ngân sách RAM Redis, cửa sổ trượt L và cơn bão người dùng ngủ</h3>

<p>Đừng bao giờ chọn độ dài timeline <code>L</code> hay thời hạn TTL bằng cảm tính. Demo 1 (<code>chay/sysd-6-2-luu-feed/01-uoc-luong-bo-nho-timeline.mjs</code>) đưa đúng số byte/mục đo thật từ Redis 8.2.2 (ở Demo 2 bên dưới) vào quy mô của CampusPulse — <strong>30.000.000 tài khoản đăng ký</strong> và <strong>500 triệu lượt đọc/ngày</strong> (28.935 QPS đỉnh 5×) — kèm hệ số hạ tầng production <strong><code>2,70×</code></strong> (<code>2×</code> bản chính + bản sao dự phòng HA × <code>1,35×</code> dự phòng phân mảnh bộ nhớ và copy-on-write fork). Cần chú ý một điểm ước lượng quan trọng: CampusPulse có <strong>10 triệu DAU (~33% của 30 triệu)</strong>, mà tập người dùng hoạt động trong <strong>cửa sổ TTL 14 ngày (14d-AU)</strong> luôn lớn hơn DAU (thực tế thường bằng <code>1,5–2× DAU</code>, tức 15–20 triệu tài khoản). Vì vậy mức mặc định <strong><code>ACTIVE_RATIO = 0.35</code></strong> (10,5 triệu timeline hoạt động, 19,5 triệu ngủ) trong Demo 1 chỉ là <strong>giả định tối thiểu (cận dưới)</strong> — RAM thực tế sẽ cao hơn, nên Bài tập 1 kiểm chứng kịch bản thực tế hơn ở mức <strong><code>55%</code></strong> (16,5 triệu active, ~1,65× DAU):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-6-2-luu-feed/01-uoc-luong-bo-nho-timeline.mjs (trich: mo hinh RAM &amp; chi phi)</span>
const REPLICA_FACTOR = Number(process.env.REPLICA_FACTOR ?? 2);
const HEADROOM_FACTOR = Number(process.env.HEADROOM_FACTOR ?? 1.35);
const NODE_RAM_GIB = Number(process.env.NODE_RAM_GIB ?? 64);

function calcRedis(users, limitL, bytesPerEntry) {
  const rawBytes = users * limitL * bytesPerEntry;
  const rawGiB = rawBytes / (1024 ** 3);
  const provisionedGiB = rawGiB * REPLICA_FACTOR * HEADROOM_FACTOR;
  const nodes = Math.max(2, Math.ceil(provisionedGiB / NODE_RAM_GIB));
  const monthlyUsd = nodes * COST_PER_REDIS_NODE;
  return { rawGiB, provisionedGiB, nodes, monthlyUsd };
}</code></pre>

<p>Output chạy thật trên máy soạn (macOS arm64, Node v26.8.1 — phép tính tất định, ra giống hệt trên mọi hệ điều hành; đơn giá node, năng lực PG replica và tỉ lệ cuộn sâu là <strong>giả định mô hình ước lượng công khai</strong> để bạn tự chỉnh qua biến môi trường):</p>

<div class="out">=== PHAN A: NGAN SACH RAM &amp; CHI PHI REDIS THEO DINH DANG &amp; TTL (CAMPUSPULSE) ===
Gia dinh: Tong user = 30,000,000 | Active (35% - gia dinh toi thieu ~DAU; thuc te 14d-AU thuong 1.5-2x DAU) = 10,500,000 | Ngu = 19,500,000
Ha tang (gia dinh): 2x HA * 1.35x headroom = 2.70x | Node 64 GiB = $520/thang

Kich ban luu tru (L=500 tru listpack)        | RAM tho (GiB) | RAM cap (GiB) | So node | Chi phi/thang
---------------------------------------------+---------------+---------------+---------+--------------
1. Full JSON, giu ca 30M user (khong TTL)    |        8266.0 |       22318.1 |     349 | $     181,480
2. postId:authorId, giu ca 30M (khong TTL)   |        1781.2 |        4809.1 |      76 | $      39,520
3. postId:authorId, chi active (TTL 14d)     |         623.4 |        1683.2 |      27 | $      14,040
4. Chi postId, chi active (TTL 14d)          |         542.7 |        1465.4 |      23 | $      11,960
5. Chi postId, listpack L=100 (TTL 14d)      |          35.4 |          95.6 |       2 | $       1,040
=&gt; Rieng doi JSON -&gt; postId:authorId giam 4.6x RAM tho; cong TTL 14d giam tong 13.3x RAM tho (8266 -&gt; 623 GiB, 12.9x chi phi)!

=== PHAN B: CHON CUA SO TRUOT L (RAM REDIS vs QPS ROI XUONG POSTGRESQL) ===
Gia dinh doc: 500,000,000/ngay (TB 5,787 QPS, Dinh 5x = 28,935 QPS) | 1 PG replica chiu 800 cold QPS ($900/thang)

Cap L | Member          | Encoding | RAM cap (GiB) | % roi DB (gia dinh) | Cold QPS dinh | PG replica | Tong Redis+PG/thang
------+-----------------+----------+---------------+---------------------+---------------+------------+--------------------
  100 | postId (tran)   | listpack |          95.6 |              14.00% |         4,051 |          6 | $             6,440
  200 | postId:authorId | skiplist |         673.3 |               4.50% |         1,302 |          2 | $             7,520
  500 | postId:authorId | skiplist |        1683.2 |               0.80% |           231 |          1 | $            14,940
  800 | postId:authorId | skiplist |        2693.1 |               0.30% |            87 |          1 | $            23,260
 2000 | postId:authorId | skiplist |        6732.8 |               0.05% |            14 |          1 | $            56,020
Luu y: Hang L=100 dung postId tran (khong co authorId) + listpack; % roi xuong DB la GIA DINH, can do scroll-depth that.

=== PHAN C: CON BAO NGUOI DUNG NGU QUAY LAI (COLD-START BACKFILL) ===
Kich ban: 20,000 tai khoan ngu quay lai trong 1 phut (333.3 user/s), moi user retry/mo 3 tab
1) Rebuild dong bo 500 bai KHONG lock:  1000.0 query nang/s | ~15,000,000 dong/s quet tren DB
2) Sync Trang 1 (20 bai) + Single-flight + Async Backfill: 333.3 query nhe/s | ~500,000 dong/s (giam 30.0x)</div>

<div class="callout warn"><p><strong>Đọc kỹ Phần B — hai lưu ý để không hiểu nhầm bảng số liệu:</strong> (1) Hàng <code>L = 100</code> đang đổi <strong>cùng lúc hai biến</strong> — dùng <code>postId</code> trần (<strong>không có <code>authorId</code></strong>, nên mất khả năng lọc chặn trong RAM) <em>và</em> nằm trong ngưỡng mã hoá nén <code>listpack</code>, trong khi các hàng <code>L &gt;= 200</code> dùng <code>postId:authorId</code> + <code>skiplist</code>. Tiền RAM thấp ở <code>L = 100</code> là tổng hợp của cả hai yếu tố, không phải chỉ riêng <code>L</code>. (2) <strong>Tỉ lệ % rơi xuống DB (14% / 4,5% / 0,8% / 0,3% / 0,05%) hoàn toàn là GIẢ ĐỊNH minh hoạ — ở production bắt buộc phải đo đường cong scroll-depth thật của người dùng trước khi chốt <code>L</code>.</strong></p></div>

<p>Đọc thẳng ba bài học thiết kế từ bảng số liệu trên:</p>
<ul>
  <li><strong>Định dạng gọn (<code>4,6×</code>) + TTL (<code>~2,9×</code> ở cận dưới 35%) = giảm <code>13,3×</code> RAM thô:</strong> Giữ nguyên JSON cho cả 30 triệu người dùng ngốn tới <code>22.318 GiB</code> RAM cấp phát (<code>349</code> node, <code>$181.480/tháng</code>). Riêng việc đổi sang <code>postId:authorId</code> đã giảm <code>4,6×</code> RAM thô (<code>8.266 → 1.781 GiB</code>); cộng thêm TTL 14 ngày cho mức tối thiểu 35% người hoạt động kéo xuống còn <code>1.683 GiB</code> cấp phát (<code>27</code> node, <code>$14.040/tháng</code> — giảm <code>13,3×</code> RAM thô, <code>12,9×</code> chi phí). Ở kịch bản thực tế hơn <code>55%</code> active 14 ngày (Bài tập 1), mức giảm vẫn đạt <code>8,4×</code> RAM thô (<code>8,3×</code> chi phí, <code>$21.840/tháng</code>). Kèm thêm <code>authorId</code> chỉ tốn thêm <code>+15%</code> RAM so với lưu mỗi <code>postId</code>, nhưng giúp lọc sạch tác giả bị chặn ngay trong RAM <em>trước khi</em> tốn truy vấn xuống PostgreSQL.</li>
  <li><strong>Vách đá mã hoá <code>listpack</code> và bài toán chọn trần <code>L</code>:</strong> Ở <code>L = 100</code> (chỉ lưu <code>postId</code> trần, không có <code>authorId</code>), Redis nén ZSET bằng cấu trúc <code>listpack</code> (<code>36,2 B/mục</code>), chỉ tốn <code>$1.040/tháng</code> tiền Redis — nhưng theo giả định độ sâu cuộn, <code>14%</code> lượt đọc cuộn quá bài #100 sẽ rơi xuống PostgreSQL (<code>4.051</code> cold QPS đỉnh, cần tới <code>6</code> PG read replica). Lên <code>L = 500</code> (<code>postId:authorId</code>), tải rơi xuống DB giả định tụt còn <code>231</code> QPS đỉnh (chỉ <code>1</code> PG replica, độ trễ p99 siêu êm). Ngược lại, đẩy <code>L = 2.000</code> làm chi phí phình gấp bốn lên <code>$56.020/tháng</code> chỉ để tiết kiệm 217 QPS — hiệu quả biên tụt dốc rõ rệt!</li>
  <li><strong>Cơn bão người dùng ngủ nhân tải gấp <code>30×</code> nếu thiếu chốt bảo vệ:</strong> Khi 20.000 tài khoản ngủ quay lại trong 1 phút (vd sáng có điểm thi học kỳ) và mỗi người thử tải lại / mở 3 tab, việc dựng đồng bộ 500 bài không có khoá tạo ra <code>1.000</code> truy vấn nặng/giây quét <code>~15.000.000</code> dòng DB/giây. Trả Trang 1 đồng bộ sau khoá single-flight và đẩy phần còn lại ra worker backfill nền cắt giảm khối lượng quét DB tới <strong><code>30,0 lần</code></strong>.</li>
</ul>

<h3>3. Bên trong Redis Sorted Set: mã hoá listpack/skiplist, bẫy float64 53-bit và script Lua nguyên tử</h3>

<p>Trước khi viết code cho worker fan-out, bạn phải hiểu Redis thật sự lưu khoá <code>tl:{userId}</code> dưới RAM như thế nào (xem thêm chi tiết nội bộ Redis ở <a href="/courses/redis/learn?lessonSlug=rd-5-2-ma-hoa-bo-nho">Redis 5.2 — Mã hoá và bộ nhớ</a> và <a href="/courses/redis/learn?lessonSlug=rd-9-2-day-khoa">Redis 9.2 — maxmemory và tám chính sách đẩy khoá</a>):</p>

<ul>
  <li><strong>Thẻ băm <code>{userId}</code> (hash tag) cho Redis Cluster:</strong> Redis Cluster chia toàn bộ khoá vào 16.384 ô (slot). Bọc mã người dùng trong dấu ngoặc nhọn — <code>tl:{u42}</code>, <code>backfill:lock:{u42}</code>, <code>tl:empty:{u42}</code> — ép mọi khoá của người dùng <code>u42</code> rơi vào <strong>cùng một ô</strong> để script Lua nhiều khoá và pipeline không bao giờ gặp lỗi <code>CROSSSLOT</code>.</li>
  <li><strong><code>listpack</code> so với <code>skiplist</code>:</strong> Mặc định, Redis lưu ZSET nhỏ dưới dạng mảng byte nén liền kề gọi là <strong>listpack</strong> miễn số phần tử <code>&lt;= 128</code> (<code>zset-max-listpack-entries</code>) và mỗi phần tử nhỏ (<code>&lt;= 64</code> byte). Ngay khoảnh khắc phần tử thứ 129 được chèn vào, Redis chuyển cả khoá sang <strong>skiplist + bảng băm</strong>, khiến RAM trên mỗi mục <strong>tăng vọt gấp ba</strong> (<code>36,2 B → 111,0 B</code> đo ngay dưới đây) để đổi lấy tốc độ tra cứu <code>O(log N)</code> khi <code>N</code> lớn.</li>
  <li><strong>Bẫy mất độ chính xác float64 53-bit với ID Snowflake 64-bit:</strong> Ở <a href="/courses/system-design/learn?lessonSlug=sysd-3-5-dinh-danh">Bài 3.5</a>, chúng ta dùng ID Snowflake 64-bit tăng theo thời gian (Twitter, 2010: 41 bit ms + 10 bit máy + 12 bit thứ tự). Rất nhiều lập trình viên hồn nhiên chạy <code>ZADD tl:{uid} &lt;snowflakeId&gt; &lt;snowflakeId&gt;</code>. <strong>Cách này âm thầm phá hỏng thứ tự!</strong> Điểm số (<code>score</code>) trong Redis ZSET là số thực dấu phẩy động <strong>IEEE 754 <code>double</code> (float64)</strong>, chỉ biểu diễn chính xác số nguyên tới <strong>53 bit</strong> (<code>Number.MAX_SAFE_INTEGER = 9.007.199.254.740.991</code>). Mọi ID Snowflake 58–63 bit đều bị làm tròn mất sạch các bit thứ tự cuối — khiến nhiều bài đăng trong cùng mili-giây bị ép về đúng một điểm số duy nhất!</li>
  <li><strong>Cách sửa chuẩn production + Lua nguyên tử:</strong> Đặt <strong><code>score = timestamp_ms</code></strong> (41–48 bit — giữ chính xác tuyệt đối trong float64 hơn 280.000 năm!) và <strong><code>member = pad19(snowflake):authorId</code></strong> (chuỗi số đệm 0 cố định 19 ký tự, hoặc UUIDv7 chuẩn RFC 9562 dài 36 ký tự). Khi hai bài có cùng điểm số <code>score</code>, Redis tự động phá hoà tất định theo <strong>thứ tự từ điển theo byte của <code>member</code></strong>! Gom <code>ZADD</code> + <code>ZREMRANGEBYRANK</code> + <code>EXPIRE</code> vào một script Lua duy nhất (<a href="/courses/system-design/learn?lessonSlug=sysd-5-2-redis-lua">Bài 5.2</a>) để nhiều worker ghi đồng thời không bao giờ tạo ra timeline phình vô hạn hay quên đặt TTL.</li>
</ul>

<table>
  <thead>
    <tr>
      <th>Phương án lưu member</th>
      <th>Được gì</th>
      <th>Mất gì</th>
      <th>Khi nào nên chọn</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Chỉ <code>postId</code> (19 B), <code>L = 100</code> (<code>listpack</code>)</strong></td>
      <td><code>36,2 B/mục</code> (gọn gấp <code>3×</code> so với <code>skiplist</code>); cụm Redis cực nhẹ</td>
      <td>Tỉ lệ rơi xuống DB cao hơn (~14%); không lọc được tác giả bị chặn trước khi hydrate</td>
      <td>Ngân sách RAM cực hẹp hoặc app hiếm ai cuộn quá 5 trang</td>
    </tr>
    <tr>
      <td><strong><code>postId:authorId</code> (31 B), <code>L = 500</code> (<code>skiplist</code>)</strong></td>
      <td><code>127,5 B/mục</code> (chỉ +15% so với mỗi ID); lọc chặn/bỏ theo dõi ngay trong RAM trước khi chạm DB; &gt;99% trúng cache nóng</td>
      <td>Chi phí cấu trúc <code>skiplist</code> khi vượt 128 mục; cần cache nội dung bài tách riêng</td>
      <td><strong>Lựa chọn production mặc định</strong> cho bảng tin mạng xã hội như CampusPulse</td>
    </tr>
    <tr>
      <td><strong>Full JSON (~520 B), <code>L = 500</code></strong></td>
      <td>Không cần bước bơm dữ liệu (hydration) khi đọc</td>
      <td><code>591,7 B/mục</code> (tốn <code>5,3×</code> RAM); lượt thích cũ, bài đã sửa/xoá bị kẹt cứng trên 10.000 timeline</td>
      <td>Tuyệt đối không dùng cho feed fan-out lớn — nội dung bài phải để ở cache dùng chung <code>post:{id}</code></td>
    </tr>
  </tbody>
</table>

<p>Demo 2 (<code>chay/sysd-6-2-luu-feed/02-redis-zset-timeline-va-bo-nho.mjs</code>) chạy thật trên hai tiến trình <code>redis-server 8.2.2</code> tạm (cổng <code>18731</code> và <code>18732</code>) để đo <code>MEMORY USAGE</code>, chứng minh bẫy làm tròn float64, chạy Lua cắt đuôi nguyên tử và đối chiếu <code>volatile-lru</code> với <code>noeviction</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-6-2-luu-feed/02-redis-zset-timeline-va-bo-nho.mjs (Lua nguyen tu: chen + cat + TTL)</span>
const APPEND_TIMELINE_LUA = [
  'local key = KEYS[1]',
  'local score = tonumber(ARGV[1])',
  'local member = ARGV[2]',
  'local keepLimit = tonumber(ARGV[3])',
  'local ttlSeconds = tonumber(ARGV[4])',
  'redis.call("ZADD", key, score, member)',
  'local removed = 0',
  'local size = redis.call("ZCARD", key)',
  'if size &gt; keepLimit then',
  '  removed = redis.call("ZREMRANGEBYRANK", key, 0, size - keepLimit - 1)',
  'end',
  'redis.call("EXPIRE", key, ttlSeconds)',
  'return { redis.call("ZCARD", key), removed, redis.call("TTL", key) }',
].join('&#92;n');</code></pre>

<p>Output đo thật trên máy soạn (macOS arm64, Node v26.8.1, Redis 8.2.2 — một lần chạy; số byte của <code>skiplist</code> dao động nhẹ vài trăm byte giữa các lần chạy do chiều cao tháp skiplist mang tính xác suất, và máy bạn có thể hơi khác):</p>

<div class="out">=== PHAN A: DO BO NHO &amp; MA HOA ZSET THAT TREN REDIS ===
Cau hinh mac dinh Redis: zset-max-listpack-entries = 128

Phuong an luu tru                       | Encoding | Tong byte | Byte/muc | Ty le vs ID(L)
----------------------------------------+----------+-----------+----------+---------------
postId (19 byte), L=100                 | listpack |      3616 |     36.2 |          0.33x
postId (19 byte), L=500                 | skiplist |     55496 |    111.0 |          1.00x
postId:authorId (31 byte), L=500        | skiplist |     63752 |    127.5 |          1.15x
Full JSON (~520 byte), L=500            | skiplist |    295864 |    591.7 |          5.33x

=== PHAN B: BAY FLOAT64 (53-BIT) VOI SNOWFLAKE 64-BIT &amp; SUA BANG LUA ===
1) Cach LOI (score = Snowflake 64-bit truc tiep):
   Number.MAX_SAFE_INTEGER (53 bit) = 9007199254740991
   Snowflake 64-bit mau (seq=0)     = 272630181527621632 (vuot 53 bit!)
   member=272630181527621636  |  score_redis=272630181527621632
   member=272630181527621635  |  score_redis=272630181527621632
   member=272630181527621634  |  score_redis=272630181527621632
   member=272630181527621633  |  score_redis=272630181527621632
   member=272630181527621632  |  score_redis=272630181527621632
   =&gt; So score phan biet trong Redis: 1/5 (tat ca bi lam tron thanh 1 score!)
   =&gt; Trang 2 dung ZREVRANGEBYSCORE (272630181527621632 -inf tra ve: 0 bai (MAT SACH 4 bai cung cum!)

2) Cach DUNG (score = timestamp_ms, member = pad19(snowflake):authorId, Lua cap L=500, TTL=1209600s):
   Sau khi chen 507 bai: ZCARD=500, lan cuoi cat=1 bai cu, TTL con=1209600s
   5 bai dau tien (cung 1 ms, Redis tu pha hoa theo thu tu tu dien member giam dan):
   score=1765000100500  |  member=0272630181527621636:u0106
   score=1765000100500  |  member=0272630181527621635:u0105
   score=1765000100500  |  member=0272630181527621634:u0104
   score=1765000100500  |  member=0272630181527621633:u0103
   score=1765000100500  |  member=0272630181527621632:u0102

=== PHAN C: KIEM CHUNG MAXMEMORY (VOLATILE-LRU vs NOEVICTION) ===
1) Duoi volatile-lru (maxmemory=2mb): used_memory=1.98M, evicted_keys=205
   Khoa khong TTL cfg:fanout:threshold con song? =&gt; CO (50000)
2) Khi doi sang noeviction va ghi vuot tran: OOM command not allowed when used memory &gt; 'maxmemory'.
3) Chuyen lai volatile-lru -&gt; ZADD phuc hoi thanh cong ngay lap tuc.</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — nhét thẳng ID Snowflake 64-bit vào <code>score</code> của Redis ZSET, hoặc để Redis lưu timeline chạy <code>noeviction</code>.</strong> Như Phần B vừa chứng minh sống trên Redis 8.2.2, cả 5 ID Snowflake liên tiếp (<code>...632</code> tới <code>...636</code>) đều bị làm tròn về đúng một điểm số float64 <code>272630181527621632</code>, khiến lệnh lọc cận mở <code>(score</code> làm mất sạch 4 bài còn lại! Còn ở Phần C, khi chạm trần <code>maxmemory</code> dưới <code>noeviction</code>, mọi worker fan-out lập tức văng lỗi <code>OOM</code>; trong khi <code>volatile-lru</code> đuổi êm <code>205</code> timeline ít dùng nhất có TTL mà vẫn giữ sống nguyên vẹn khoá cấu hình không TTL <code>cfg:fanout:threshold</code>. Tốt nhất ở production: tách riêng cụm Redis lưu timeline khỏi cụm lưu phiên đăng nhập, hàng đợi và khoá phân tán.</p></div>

<h3>4. Phân trang bằng cursor tổ hợp (thời gian + ID): đi xuyên qua trùng mili-giây, trộn Hybrid và ranh giới nóng–lạnh</h3>

<p>Bạn đã biết nguyên lý cursor mờ (opaque cursor) và keyset cơ bản ở <a href="/courses/api-design/learn?lessonSlug=api-3-2-cursor">API Design 3.2</a>. Trên một bảng tin Fan-out lai kết hợp Redis + PostgreSQL ngoài đời thật, có bốn tình huống biên tinh vi làm vỡ sạch các cách cài đặt cursor ngây thơ:</p>

<ol>
  <li><strong>Trùng mili-giây (và vì sao vùng đệm cố định <code>limit + 12</code> là chưa đủ):</strong> Ở mức đỉnh 289 bài/giây (hoặc đợt broadcast đăng hẹn giờ đúng mốc <code>:00.000</code>), rất nhiều bài mang cùng một giá trị <code>created_at_ms</code>. Nếu Trang 1 dừng giữa cụm đó và Trang 2 gọi Redis với cận mở <code>(lastTs</code>, mọi bài còn lại trong cùng mili-giây sẽ bị <strong>bỏ sót vĩnh viễn</strong>! Đọc cận <strong>đóng</strong> <code>score &lt;= cursor.ts</code> rồi lọc chặt trong RAM bằng <code>item.ts &lt; cursor.ts || (item.ts === cursor.ts &amp;&amp; item.id &lt; cursor.id)</code> xử lý được các cụm nhỏ — <strong>nhưng hãy chú ý giới hạn của con số đệm cố định <code>limit + 12</code></strong>: vì lệnh cận đóng <code>LIMIT 0 (limit + 12)</code> lấy lại toàn bộ các bài cùng mili-giây đã phát ở trang trước, nếu có <strong>nhiều hơn <code>limit + 12</code> bài</strong> trùng một mili-giây, trang sau sẽ chỉ nhận lại toàn bài đã phát, lọc ra rỗng và làm cursor đứng im vĩnh viễn! <strong>Cách sửa chuẩn production:</strong> (a) khi phần tử cursor vẫn còn trong <code>tl:{uid}</code>, gọi <code>ZREVRANK</code> để nhảy thẳng tới vị trí <code>rank + 1</code> trong <code>O(log N + M)</code> mà không đọc lại các bài trùng trước đó; và (b) với ZSET người nổi tiếng hoặc khi phần tử cursor đã bị xoá, dùng <code>ZRANGE … BYSCORE REV LIMIT offset count</code> (hoặc <code>ZREVRANGEBYSCORE … LIMIT offset count</code>) trong một <strong>vòng lặp mở rộng</strong> (tăng <code>offset</code> và nới <code>count</code> như Demo 3) cho tới khi gom đủ bài cũ hơn hoặc chạm đáy ZSET.</li>
  <li><strong>Cursor mờ chống giả mạo, gắn chủ sở hữu và có hạn dùng (HMAC-SHA256 + <code>uid</code> + <code>exp</code>):</strong> Mã hoá đối tượng <code>{ v: 1, uid: hashUid(userId), ts, id, src: &apos;hot&apos; | &apos;cold&apos;, exp }</code> sang Base64URL rồi nối chữ ký HMAC-SHA256 rút gọn (<code>payload.sig</code>), kiểm bằng <code>crypto.timingSafeEqual</code>. Chữ ký chặn sửa lén <code>src: &apos;cold&apos;</code>; trường <code>uid</code> (hoặc mã băm) chặn việc lấy cursor hợp lệ của user A đem phát lại dưới tài khoản user B (<code>CURSOR_USER_MISMATCH</code>); còn <code>exp</code> (vd TTL 1 giờ) chặn phát lại cursor cũ vô thời hạn (<code>CURSOR_EXPIRED</code>). Sang <a href="/courses/system-design/learn?lessonSlug=sysd-6-3-xep-hang">Bài 6.3</a> bạn có thể nâng lên <code>v: 2</code> mà không làm gãy app cũ. <strong>Ranh giới bảo mật bắt buộc nhớ:</strong> HMAC <em>không thay thế</em> rate limit — kẻ xấu vẫn có thể tự cuộn bình thường một lần để lấy cursor <code>cold</code> hợp lệ có chữ ký của chính mình rồi bắn phát lại ở mức 2.000 req/s thẳng xuống PostgreSQL, nên luôn phải ghép cursor ký HMAC với rate limit chặt theo từng user cho nhánh lạnh (<a href="/courses/system-design/learn?lessonSlug=sysd-5-1-thuat-toan">Chương 5</a>).</li>
  <li><strong>Trang cụt (short page) do bài đã xoá (tombstone) &amp; tác giả bị chặn:</strong> Nếu client xin <code>limit = 20</code> mà 4 mục trong lát cắt Redis thuộc bài đã xoá mềm hoặc tác giả bị chặn, trả về 16 mục làm giao diện cuộn giật cục (thậm chí trả 0 mục kèm cursor còn khiến một số client tưởng nhầm là hết feed!). Kỹ thuật lấy dư (<code>limit + buffer</code>) kèm vòng lặp bù trang có trần (tối đa 2–3 vòng) giữ mọi trang luôn đầy đặn.</li>
  <li><strong>Ranh giới Redis nóng → PostgreSQL lạnh (và cách phân biệt đáy bị cắt với hết bài thật):</strong> Có hai bẫy tinh vi ở đáy <code>tl:{uid}</code>. <strong>Thứ nhất — lỗ hổng bài người nổi tiếng:</strong> giả sử Redis <code>tl:{uid}</code> chỉ giữ <code>40</code> bài mới nhất của tác giả thường (chạm đáy tại <code>t = 50</code>), trong khi cache kéo của celeb vẫn còn bài cũ ở <code>t = 30</code> và <code>t = 20</code>. Nếu vòng trộn nhặt luôn bài celeb ở <code>t = 30</code> trước khi chuyển sang SQL lạnh, cursor sẽ nhảy cóc qua toàn bộ bài của tác giả thường giữa <code>t = 49</code> và <code>t = 31</code> trong PostgreSQL! <strong>Thứ hai — đáy bị cắt trần hay đã hết bài thật:</strong> chạm đáy <code>tl:{uid}</code> <em>không</em> tự động có nghĩa là còn bài cũ trong DB. Người ít follow hoặc timeline mới backfill thường có <code>ZCARD tl:{uid} &lt; L</code> — chuyển mù quáng sang <code>src = &apos;cold&apos;</code> vừa tốn truy vấn DB vô ích vừa dễ sinh trang lạnh rỗng, còn vội kết luận &quot;hết feed&quot; khi job backfill đang chạy dở lại làm cụt bảng tin! <strong>Quy tắc vàng:</strong> gọi kèm <code>ZCARD tl:{uid}</code> trong pipeline đọc. Chỉ cắt tại <code>oldestInboxItem</code> và lật <code>src = &apos;cold&apos;</code> khi <strong><code>ZCARD &gt;= L</code></strong> (chứng tỏ cửa sổ trượt đã từng cắt bớt lịch sử cũ — hoặc khi cờ <code>trimmed</code> / khoá <code>backfill:lock:{uid}</code> cho biết backfill chưa xong). Nếu <strong><code>ZCARD &lt; L</code></strong> và backfill đã hoàn tất, lịch sử nhánh push đã hết thật: chỉ việc xuất nốt các bài pull celeb còn lại rồi kết thúc gọn (<code>nextCursor = null</code>).</li>
</ol>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Kiểm HMAC + uid + exp</span><span class="lz-d">Giải mã Base64URL, đối chiếu HMAC-SHA256 bằng <code>timingSafeEqual</code>, kiểm ràng buộc <code>uid</code> và hạn <code>exp</code>. Cursor giả, sai người hay hết hạn ⇒ HTTP 400 (kèm rate limit nhánh lạnh).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Đọc ZCARD nóng + Celeb</span><span class="lz-d">Khi <code>src === &apos;hot&apos;</code>, đọc <code>ZCARD tl:{uid}</code> và lấy <code>tl:{uid}</code> + celeb tầng <code>pull</code> bằng đường tắt <code>ZREVRANK</code> hoặc vòng lặp mở rộng <code>BYSCORE REV LIMIT offset count</code> để cụm trùng ms lớn không bị kẹt.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Trộn &amp; cắt khi ZCARD &gt;= L</span><span class="lz-d">Khử trùng <code>postId</code>, lọc chặt cũ hơn <code>(ts, id)</code>, sắp giảm dần. Chỉ cắt tại <code>oldestInboxItem</code> và đổi <code>src = &apos;cold&apos;</code> khi cạn inbox VÀ <code>ZCARD &gt;= L</code>; nếu <code>&lt; L</code> và backfill xong, xuất nốt bài pull rồi dừng gọn.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Lọc chặn &amp; bơm dữ liệu</span><span class="lz-d">Loại <code>authorId</code> bị chặn ngay trong RAM trước khi chạm DB; bơm theo lô bài sống (<code>WHERE deleted_at IS NULL</code>); lặp bù tối đa 3 vòng nếu trang bị cụt.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">SQL lạnh theo từng tác giả</span><span class="lz-d">Khi <code>src === &apos;cold&apos;</code>, chạy keyset gộp K-way dùng chỉ mục <code>(author_id, created_at_ms DESC, post_id DESC)</code> rồi ký trả về <code>nextCursor</code> mới có <code>uid</code> + <code>exp</code>.</span></div>
</div>

<p>Ở PostgreSQL production, hãy đặc biệt chú ý cột đứng đầu chỉ mục. Một chỉ mục thời gian <strong>toàn cục</strong> <code>(created_at_ms DESC, post_id DESC)</code> chỉ đủ cho <strong>feed toàn cục</strong> (&quot;mọi bài công khai trên toàn hệ thống&quot;), KHÔNG đủ cho <strong>feed theo follow</strong>! Nếu một người chỉ theo dõi 200 trong hàng triệu tác giả, quét chỉ mục toàn cục sẽ ép PostgreSQL đọc và bỏ đi hàng nghìn bài của người lạ mới nhặt đủ 20 bài (chính là chi phí quét ~15.000 dòng/truy vấn mà Demo 1 Phần C đã mô hình hoá). Thay vào đó, hãy tạo chỉ mục bán phần <strong>theo tác giả</strong> <code>(author_id, created_at_ms DESC, post_id DESC) WHERE deleted_at IS NULL</code> và gộp <strong>K-way theo từng followee</strong> bằng <code>CROSS JOIN LATERAL</code> (mỗi followee tra thẳng vào đúng vị trí <code>(author_id, $2, $3)</code> và dừng ngay sau tối đa <code>$4</code> dòng; hoặc dùng <code>p.author_id = ANY($1)</code> kèm cửa sổ thời gian + <code>LIMIT</code>, hay gộp K-way ở tầng app khi DB bị shard). <em>(Đoạn SQL PostgreSQL dưới đây để minh hoạ — môi trường soạn không bật máy chủ PostgreSQL; logic keyset dùng chỉ mục theo tác giả chạy thật trên <code>node:sqlite</code> ở Demo 3 ngay dưới.)</em></p>

<pre><code class="language-sql"><span class="tok-comment">-- Kho lanh PostgreSQL: chi muc theo tac gia + gop K-way bang LATERAL (minh hoa; SQLite chay that o Demo 3)</span>
<span class="tok-comment">-- Luu y: chi muc toan cuc (created_at_ms DESC, post_id DESC) chi du cho feed toan cuc, KHONG du cho feed theo follow!</span>
<span class="tok-keyword">CREATE INDEX</span> idx_posts_author_time_id
  <span class="tok-keyword">ON</span> posts (author_id, created_at_ms <span class="tok-keyword">DESC</span>, post_id <span class="tok-keyword">DESC</span>)
  <span class="tok-keyword">WHERE</span> deleted_at <span class="tok-keyword">IS NULL</span>;

<span class="tok-keyword">SELECT</span> lp.post_id, lp.author_id, lp.created_at_ms, lp.body
<span class="tok-keyword">FROM</span> follows f
<span class="tok-keyword">LEFT JOIN</span> user_blocks b
  <span class="tok-keyword">ON</span> b.blocker_id = f.follower_id <span class="tok-keyword">AND</span> b.blocked_id = f.followee_id
<span class="tok-keyword">CROSS JOIN LATERAL</span> (
  <span class="tok-keyword">SELECT</span> p.post_id, p.author_id, p.created_at_ms, p.body
  <span class="tok-keyword">FROM</span> posts p
  <span class="tok-keyword">WHERE</span> p.author_id = f.followee_id
    <span class="tok-keyword">AND</span> p.deleted_at <span class="tok-keyword">IS NULL</span>
    <span class="tok-keyword">AND</span> (p.created_at_ms, p.post_id) &lt; ($2, $3)
  <span class="tok-keyword">ORDER BY</span> p.created_at_ms <span class="tok-keyword">DESC</span>, p.post_id <span class="tok-keyword">DESC</span>
  <span class="tok-keyword">LIMIT</span> $4
) lp
<span class="tok-keyword">WHERE</span> f.follower_id = $1
  <span class="tok-keyword">AND</span> b.blocked_id <span class="tok-keyword">IS NULL</span>
<span class="tok-keyword">ORDER BY</span> lp.created_at_ms <span class="tok-keyword">DESC</span>, lp.post_id <span class="tok-keyword">DESC</span>
<span class="tok-keyword">LIMIT</span> $4;</code></pre>

<p>Demo 3 (<code>chay/sysd-6-2-luu-feed/03-cursor-thoi-gian-id-va-backfill.mjs</code>) ghép Redis 8.2.2 thật (cổng <code>18733</code>) với <code>node:sqlite</code> để thử lửa tất cả tình huống biên cùng lúc: 5 bài đăng cùng đúng một mili-giây vắt ngang ranh giới Trang 1 → Trang 2 (đọc qua vòng lặp mở rộng <code>LIMIT offset count</code>), kiểm tra chữ ký HMAC + ràng buộc <code>uid</code> + hạn dùng <code>exp</code>, 14 bài người nổi tiếng tầng <code>pull</code> xen kẽ, 5 bài đã xoá mềm (tombstone), 4 bài của tác giả bị chặn, 2 bài mới tinh chèn sống ngay giữa lúc cuộn, và trần Redis <code>40</code> bài (kiểm qua <code>ZCARD &gt;= HOT_CAP</code>) ép bước qua ranh giới nóng–lạnh trên tổng 99 bài sống:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-6-2-luu-feed/03-cursor-thoi-gian-id-va-backfill.mjs (cursor HMAC gan uid + exp)</span>
function encodeCursor(obj, userId, ttlSec = CURSOR_TTL_SEC) {
  const full = {
    v: 1, uid: hashUid(userId), ts: obj.ts, id: obj.id, src: obj.src,
    exp: Math.floor(Date.now() / 1000) + ttlSec,
  };
  const payload = Buffer.from(JSON.stringify(full), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', CURSOR_SECRET).update(payload).digest('base64url').slice(0, 16);
  return payload + '.' + sig;
}

function isOlderThanCursor(item, cursor) {
  if (!cursor) return true;
  if (item.ts &lt; cursor.ts) return true;
  if (item.ts === cursor.ts &amp;&amp; item.id &lt; cursor.id) return true;
  return false;
}</code></pre>

<p>Output chạy thật Phần A trên máy soạn (macOS arm64, Node v26.8.1, Redis 8.2.2):</p>

<div class="out">=== PHAN A: CURSOR CHI CO TIMESTAMP (LOI) vs CURSOR (ts, id) KY HMAC ===
1) Cursor LOI (chi score &lt; 1765000082000):
   Trang 1 ket thuc giua cum 5 bai cung ms=1765000082000 -&gt; Trang 2 bo sot 3 bai cung ms!
   ID bi roi vinh vien: 2098, 2097, 2096
2) Cursor mo ky HMAC-SHA256 (kem uid + exp): do dai=155 ky tu | Sua 1 ky tu -&gt; INVALID_CURSOR_SIGNATURE | Doi user -&gt; CURSOR_USER_MISMATCH | Het han -&gt; CURSOR_EXPIRED
3) Quet tron ven 10 trang (limit=10, Redis cap=40, chen 2 bai moi giua Trang 1-2):
   Tong bai thu duoc=99/99 (hot Redis=40, cold SQLite=59, celeb=14)
   Bai trung=0 | Bai thieu=0 | Lo spam/block=0 | Khop 100% thu tu goc=CO
   So lan chuyen ranh gioi hot-&gt;cold=1 | Tong truy van SQLite cold=6</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — lấy luôn bài người nổi tiếng cũ hơn đáy Redis ZSET trước khi chuyển sang SQL lạnh.</strong> Hãy nhìn lý do Demo 3 đạt <code>0</code> bài thiếu xuyên qua ranh giới nóng–lạnh: ngay khi <code>tl:{u_cuong}</code> chạm đáy ở bài #40, bộ đọc cắt gọn tập trộn nóng ngay tại <code>oldestInboxItem</code> trước khi bàn giao sang SQLite keyset lạnh. Nếu không cắt mốc đó, một bài celeb cũ hơn trong <code>author_posts:{u_celeb}</code> sẽ kéo vọt cursor xuống dưới và bỏ sót toàn bộ bài của tác giả thường nằm ở khoảng giữa!</p></div>

<h3>5. Phục hồi feed cho người dùng không hoạt động lâu: TTL, Sync Trang 1 + Async Backfill và chốt chống giẫm đạp</h3>

<p>Giữ timeline Redis cho 19,5 triệu tài khoản ngủ lãng phí hơn <code>$25.000/tháng</code> (Demo 1 Phần A). Đặt TTL trượt 14 ngày (làm mới mỗi lần người dùng mở feed và khi có bài đẩy tới người hoạt động) giải quyết bài toán RAM — nhưng đẻ ra bài toán <strong>khởi động lạnh (cold-start recovery)</strong>: khi một sinh viên mở lại CampusPulse sau 45 ngày không vào, <code>EXISTS tl:{uid}</code> trả về <code>0</code>.</p>

<p>Backend nên dựng lại bảng tin cho họ theo chiến lược nào để điện thoại không quay vòng vòng mà PostgreSQL cũng không sập?</p>

<table>
  <thead>
    <tr>
      <th>Chiến lược phục hồi người dùng ngủ</th>
      <th>Độ trễ Trang 1</th>
      <th>Tải DB khi bùng nổ quay lại</th>
      <th>Đánh giá</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>1. Rebuild đồng bộ 500 bài ngay trong request HTTP</strong></td>
      <td>Chậm (vài trăm ms tới vài giây lúc thường; khi DB quá tải gây nghẽn dây chuyền và xếp hàng chờ mới dẫn tới timeout điện thoại hoặc Cloudflare 524 sau ~100–125 giây)</td>
      <td>Khổng lồ — người dùng bấm thử lại nhân tải quét DB lên 3–5×</td>
      <td>Tránh xa — nguyên nhân kinh điển làm sập DB sau mỗi đợt gửi thông báo đẩy</td>
    </tr>
    <tr>
      <td><strong>2. Để người dùng ngủ chạy Pure Pull mãi mãi</strong></td>
      <td>Chậm ở mọi trang cuộn</td>
      <td>Tải đọc DB luôn cao kéo dài</td>
      <td>Chỉ hợp hệ nhỏ (&lt;10.000 DAU)</td>
    </tr>
    <tr>
      <td><strong>3. Sync Trang 1 (20 bài) + Single-Flight + Async Backfill có trần (<code>L</code> bài)</strong></td>
      <td>Nhanh (~30–100 ms); tới Trang 2 đã đọc thẳng Redis nóng</td>
      <td>Có kiểm soát: khoá <code>SET NX PX</code> đảm bảo chỉ 1 backfill/user; hàng đợi nền điều tốc xung tải</td>
      <td><strong>Chuẩn production</strong> — cân bằng tốt nhất giữa trải nghiệm người dùng và an toàn DB</td>
    </tr>
    <tr>
      <td><strong>4. Làm ấm trước (pre-warm) khi sắp bắn chiến dịch push</strong></td>
      <td>&lt;5 ms (bấm thông báo là có ngay trong Redis!)</td>
      <td>Trải đều trong 30–60 phút trước giờ gửi thông báo</td>
      <td>Cặp bài trùng hoàn hảo với Chiến lược 3 cho các đợt sự kiện đã lên lịch</td>
    </tr>
  </tbody>
</table>

<p>Lưu ý thêm một chi tiết rất dễ bị bỏ sót: <strong>tài khoản mới tinh hoặc feed rỗng</strong> (chưa theo dõi ai, hoặc người mình theo dõi 90 ngày chưa đăng bài) dễ gây lỗi <strong>xuyên thủng cache (cache penetration</strong>, xem <a href="/courses/system-design/learn?lessonSlug=sysd-3-2-cache">Bài 3.2</a>) vì mỗi lần kéo làm mới đều giống hệt người dùng ngủ hết hạn TTL. Cách chặn là dùng một <strong>cờ rỗng âm tính (negative sentinel)</strong> nhẹ <code>tl:empty:{uid}</code> (TTL ngắn 300 giây) — <strong>nhưng phải tuân thủ đúng một quy tắc sống còn của Fan-out lai</strong>: ZSET nhánh push rỗng (<code>ZCARD tl:{uid} == 0</code>) <em>không</em> đồng nghĩa với bảng tin rỗng! Một người dùng chỉ theo dõi người nổi tiếng tầng <code>pull</code> hoàn toàn hợp lệ khi có <code>ZCARD == 0</code> nhưng vẫn nhận đủ bài từ <code>author_posts:{cid}</code>. Vì thế, <strong>chỉ được đặt <code>tl:empty:{uid}</code> khi <code>following_count === 0</code> HOẶC khi cả nhánh push lẫn nhánh pull celeb đều trả về 0 bài</strong> — và phải xoá ngay <code>tl:empty:{uid}</code> mỗi khi người dùng theo dõi <strong>bất kỳ ai</strong> (tác giả thường hay celeb, mới hay follow lại).</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Kiểm cờ rỗng, khoá nóng &amp; pull</span><span class="lz-d">Nếu có <code>tl:empty:{uid}</code> (chỉ đặt khi <code>following_count === 0</code> hoặc cả push lẫn pull đều rỗng), trả <code>[]</code> trong &lt;1 ms, không chạm DB. Ngược lại, nếu <code>ZCARD tl:{uid} &gt; 0</code> hoặc user có follow celeb tầng pull (dù <code>ZCARD === 0</code>), đọc từ Redis và gộp nhánh pull.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Gom Trang 1 (Single-flight)</span><span class="lz-d">Nhiều request bấm thử lại hay mở nhiều tab của cùng một người dùng chia sẻ đúng MỘT truy vấn Trang 1 nhẹ (<code>LIMIT 20</code>, cửa sổ gần nhất).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Giành khoá backfill idempotent</span><span class="lz-d">Chạy <code>SET backfill:lock:{uid} uniqueToken PX 10000 NX</code>. Chỉ luồng thắng khoá mới đẩy job backfill nền. Vì backfill nặng vượt quá 10 giây sẽ làm khoá hết hạn và có thể chạy trùng, khoá chỉ là tối ưu chống chạy trùng nên thao tác backfill bắt buộc phải idempotent (<code>ZADD</code> ghi lại cùng member là vô hại), và khi nhả khoá sớm phải dùng script Lua so khớp <code>uniqueToken</code> (tuyệt đối không <code>DEL</code> mù kẻo xoá nhầm khoá của worker khác!).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Async Backfill có trần</span><span class="lz-d">Worker nền kéo tối đa <code>L</code> bài gần nhất của các tác giả tầng <code>push</code> từ PostgreSQL, ghi <code>tl:{uid}</code> bằng pipeline + <code>EXPIRE</code>, cập nhật <code>users.last_active_at</code> để fan-out hoạt động lại, rồi nhả khoá bằng Lua so token.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Chỉ gắn cờ rỗng khi cả 2 nhánh = 0</span><span class="lz-d">Chỉ ghi <code>tl:empty:{uid}</code> (TTL 300s) khi <code>following_count === 0</code> hoặc cả nhánh push lẫn pull celeb đều 0 bài; xoá ngay bằng <code>DEL</code> khi user follow bất kỳ ai.</span></div>
</div>

<p>Demo 3 Phần B mô phỏng <code>u_dormant</code> quay lại sau 45 ngày với <code>5</code> request bắn đồng thời vào API đúng một mili-giây (retry trên điện thoại + kéo làm mới + mở tab web), cộng thêm <code>u_newbie</code> (<code>following_count = 0</code>) kéo làm mới 5 lần và <code>u_celeb_fan</code> (chỉ follow <code>u_celeb</code> nên <code>ZCARD = 0</code>) để chứng minh cờ rỗng không bao giờ chặn mất feed nhánh pull:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-6-2-luu-feed/03-cursor-thoi-gian-id-va-backfill.mjs (khoa single-flight + nha khoa Lua an toan)</span>
const lockKey = 'backfill:lock:{' + userId + '}';
const lockToken = 'worker-' + crypto.randomUUID().slice(0, 8);
const lockAcquired = await redis.set(lockKey, lockToken, 'PX', 10_000, 'NX');
if (lockAcquired === 'OK') {
  try {
    <span class="tok-comment">// Backfill ZADD idempotent toi da HOT_CAP bai tang push + TTL 14 ngay</span>
    await runAsyncBackfill(userId, HOT_CAP, TTL_SECONDS);
  } finally {
    <span class="tok-comment">// Khong DEL mu: so khop token chu so huu nguyen tu bang Lua</span>
    await redis.eval(RELEASE_LOCK_LUA, 1, lockKey, lockToken);
  }
}</code></pre>

<p>Output chạy thật Phần B trên máy soạn (macOS arm64, Node v26.8.1, Redis 8.2.2):</p>

<div class="out">=== PHAN B: NGUOI DUNG NGU 45 NGAY QUAY LAI &amp; CHONG STAMPEDE BACKFILL ===
Trang thai luc u_dormant mo app sau 45 ngay: EXISTS tl:{u_dormant} = 0 (da het han TTL!)
1) KHONG co single-flight lock (5 request dong thoi): 5 truy van backfill nang dap thang vao DB!
2) CO Single-flight + Sync Trang 1 + Async Backfill (5 request dong thoi):
   Truy van DB Trang 1=1 | Job Async Backfill=1 | Tat ca 5 client deu nhan du 10 bai
   Sau backfill nen: ZCARD tl:{u_dormant} = 40, TTL = 1209600s -&gt; Lan doc ke tiep: hot_redis
3) Negative sentinel cho u_newbie (following_count=0, 5 lan lam moi): chi 1/5 lan cham DB (4 lan chan tai Redis TTL=300s).
   u_celeb_fan (chi follow celeb): ZCARD=0, sentinel=0 -&gt; van nhan 10 bai tu nhanh pull!</div>

<h3>6. Nếu… thì sao? &amp; Góc kẻ xấu</h3>

<p>Phân trang feed và cơ chế phục hồi lạnh là hai cánh cửa nối thẳng từ HTTP công khai xuống các câu truy vấn tốn tài nguyên nhất của PostgreSQL — nên rất hay bị kẻ xấu nhắm vào để khuếch đại tải hoặc đánh xuyên cache:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Kẻ xấu: Giả mạo hoặc phát lại cursor lạnh để DoS PostgreSQL</div><div class="lz-nsub">Kẻ tấn công giải mã cursor Base64 không chữ ký để sửa <code>src</code> thành <code>&quot;cold&quot;</code>, đánh cắp cursor của người khác, hoặc tự cuộn một lần lấy cursor <code>cold</code> hợp lệ của chính mình rồi bắn phát lại ở mức 2.000 req/s đâm thẳng xuống PostgreSQL! <strong>Cách phòng:</strong> gắn <code>uid</code> (mã băm) + hạn dùng <code>exp</code> vào payload trước khi ký HMAC-SHA256 (đã kiểm chứng ở Demo 3) để chặn giả mạo, dùng chéo người và phát lại cursor cũ — <strong>và nhớ HMAC không thay thế rate limit</strong>: phải áp hạn mức GateGuard chặt theo user (<a href="/courses/system-design/learn?lessonSlug=sysd-5-1-thuat-toan">Chương 5</a>) cho nhánh lạnh và giới hạn độ sâu cuộn tối đa mỗi phiên (vd 50–100 trang).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Kẻ xấu: Đánh xuyên cache bằng hàng nghìn tài khoản rỗng</div><div class="lz-nsub">Mạng bot tạo 5.000 tài khoản mới không theo dõi ai rồi spam <code>GET /v1/feed</code>. Mọi request đều trượt Redis và chọc thẳng xuống PostgreSQL. <strong>Cách phòng:</strong> chỉ ghi cờ rỗng âm tính <code>tl:empty:{uid}</code> (TTL 300s, Demo 3 Phần B) khi <code>following_count === 0</code> hoặc cả nhánh push lẫn pull đều rỗng (tuyệt đối không gắn cho người chỉ follow celeb!), xoá ngay khi bấm follow bất kỳ ai, và không đẩy job backfill khi <code>following_count === 0</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Nếu một shard Redis lưu timeline sập và khởi động lại trống trơn thì sao?</div><div class="lz-nsub">Hãy nhớ: timeline trong Redis chỉ là <em>khung nhìn vật hoá (materialized cache)</em>, không phải nguồn sự thật gốc — PostgreSQL vẫn giữ đủ mọi bài viết và cạnh theo dõi. Khi một shard mất sạch RAM, <strong>tuyệt đối không</strong> để 100% người dùng chạy backfill đồng loạt: bật kiểm soát lượt vào (admission control) giới hạn tốc độ backfill toàn cục, tạm phục vụ top-20 rút gọn từ PG read replica kèm cache bài theo tác giả, rồi để các timeline hoạt động tự ấm dần trong 10–15 phút.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Nếu người dùng chặn hoặc bỏ theo dõi một tác giả đang có sẵn 40 bài trong ZSET của họ thì sao?</div><div class="lz-nsub">Nhờ định dạng member <code>postId:authorId</code>, bộ đọc gạt sạch cả 40 mục ngay trong RAM <em>trước khi</em> gọi PostgreSQL bơm dữ liệu (0 bài lọt ra ngoài, 0 truy vấn DB lãng phí), còn một job dọn nền ưu tiên thấp sẽ xoá dần các mục cũ sau.</div></div></div>
</div>

<div class="callout warn"><p><strong>Tham chiếu thực tế công khai đã kiểm chứng — giới hạn kích thước timeline Redis và loại bỏ người dùng không hoạt động trong <em>Timelines at Scale</em> của Twitter (Raffi Krikorian, QCon / InfoQ 2013):</strong> Trong bài nói kỹ thuật kinh điển này, Twitter phân tích rõ vì sao lưu vô hạn toàn bộ lịch sử bảng tin cho mọi tài khoản đăng ký trong RAM Redis là bất khả thi về chi phí: mỗi home timeline trong Redis bị cắt trần ở một cửa sổ trượt cố định (hàng trăm mục mới nhất, không phải lịch sử nhiều năm), và timeline của các tài khoản lâu không hoạt động được loại khỏi RAM rồi dựng lại từ kho lưu trữ bền vững khi họ quay lại. Con số trần nội bộ thật thay đổi theo thời gian và không phải hằng số công khai — luôn tự tính <code>L</code> và TTL từ đường cong độ sâu cuộn và ngân sách RAM của chính hệ thống bạn như Demo 1.</p></div>

<h3>7. Ở công ty làm thế nào</h3>

<p>Ở các đội kỹ thuật chạy hệ thống lớn thật, phần lưu trữ và phân trang feed xoay quanh khả năng vận hành êm và hỏng có kiểm soát hơn là mẹo vặt:</p>

<ul>
  <li><strong>Tách cụm Redis timeline (<code>volatile-lru</code>) khỏi Redis chứa phiên và khoá (<code>noeviction</code>):</strong> Cụm timeline chạy <code>volatile-lru</code> và mọi khoá <code>tl:{uid}</code> bắt buộc có TTL. Phiên đăng nhập, hàng đợi BullMQ, khoá phân tán và bộ đếm rate limit GateGuard nằm trên cụm Redis riêng dùng <code>noeviction</code> để một đợt tăng đột biến feed không bao giờ đẩy mất khoá hay làm văng đăng nhập người dùng.</li>
  <li><strong>Chốt <code>L</code> và TTL trong Design Doc / ADR dựa trên dữ liệu đo độ sâu cuộn thật:</strong> Ghi log số trang cuộn của <code>GET /v1/feed</code> trong 2 tuần trước khi quyết định <code>L</code>. Nếu 99% phiên người dùng dừng trước trang 10 (<code>200</code> bài), đặt <code>L = 200</code> thay vì <code>500</code> cắt hơn một nửa hóa đơn RAM Redis mà tải rơi xuống PostgreSQL vẫn cực nhỏ.</li>
  <li><strong>Đánh phiên bản cursor mờ và xoay vòng khoá HMAC không gián đoạn:</strong> Luôn gắn <code>v: 1</code> trong payload cursor và cho phép hàm kiểm chữ ký chấp nhận cả <code>[CURRENT_SECRET, PREVIOUS_SECRET]</code> trong giai đoạn xoay khoá để người dùng đang cuộn dở không bị văng lỗi HTTP 400. Giữ cursor mờ cũng giúp sang <a href="/courses/system-design/learn?lessonSlug=sysd-6-3-xep-hang">Bài 6.3</a> bạn đổi sang điểm xếp hạng ML mà không phải ép người dùng cập nhật app.</li>
  <li><strong>An toàn khi thêm chỉ mục kho lạnh và dự phòng RAM cho tiến trình fork của Redis:</strong> Gắn với bài học sự cố đua deploy <code>03/07/2026</code> và trần RAM/đĩa của <code>cuongthai.com</code>, luôn tạo chỉ mục keyset kho lạnh bằng <code>CREATE INDEX CONCURRENTLY</code> trước khi mở luồng fallback, chừa <code>&gt;= 30–35%</code> RAM trống trên node Redis nếu bật snapshot/replication, và thử tải kịch bản làn sóng người dùng ngủ quay lại ở staging (sẽ học kỹ ở khoá <a href="/courses/performance-load-testing">Performance &amp; Load Testing</a>).</li>
  <li><strong>Đặt cảnh báo cho 5 chỉ số sống còn của kho feed:</strong> (1) <code>feed_hot_hit_ratio</code> (mục tiêu &gt;98% — tụt bất thường báo hiệu TTL quá ngắn hoặc Redis đang đuổi khoá gắt), (2) <code>feed_cold_fallback_qps</code> &amp; p99, (3) <code>backfill_queue_depth</code> + <code>backfill_lock_contention</code>, (4) <code>evicted_keys/s</code> &amp; <code>mem_fragmentation_ratio</code> của Redis, và (5) <code>feed_short_page_refill_ratio</code> (tăng vọt báo hiệu làn sóng xoá bài hoặc dọn spam).</li>
</ul>

<h3>8. Phỏng vấn viên sẽ hỏi</h3>

<ol>
  <li><strong>Intern / Fresher — &quot;Vì sao chỉ lưu ID bài viết trong Redis Sorted Set thay vì lưu cả cục JSON bài viết, và vì sao phải cắt trần số bài trong timeline?&quot;</strong>
    <p><em>Câu trả lời mẫu:</em> Lưu nguyên JSON làm nhân bản nội dung mỗi bài sang hàng nghìn timeline — đo thật trên Redis 8.2.2 ở Demo 2, full JSON (~520 B) ngốn <code>591,7 B/mục</code> so với <code>127,5 B/mục</code> của <code>postId:authorId</code> (nặng gấp <code>4,6×</code>, và tới <code>13,3×</code> khi tính thêm TTL người dùng ngủ). Ngoài ra bài bị sửa, tăng like hay bị xoá sẽ bị kẹt bản cũ ở khắp 10.000 timeline. Cắt trần ở <code>L</code> (vd 200–500) ghim RAM Redis tuyến tính theo người dùng hoạt động, còn số ít lượt cuộn sâu thì rơi xuống PostgreSQL.</p>
    <p><em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Sao lại ghép thêm <code>authorId</code> vào member ZSET dù tốn thêm 15% RAM?&quot; → Nhờ có <code>authorId</code> sẵn trong member, backend lọc sạch bài của tác giả bị chặn hoặc vừa bỏ theo dõi ngay trong RAM <em>trước khi</em> tốn truy vấn DB/cache bơm dữ liệu.</p>
    <p><em>Lỗi hay gặp:</em> Trả lời &quot;vì Redis không lưu được JSON&quot; hoặc quên nói tới vấn đề đồng bộ khi bài viết bị sửa/xoá.</p>
  </li>
  <li><strong>1–2 năm — &quot;Vì sao cursor chỉ dùng <code>timestamp</code> bị lỗi trên feed đông người, và chuyện gì xảy ra nếu đưa thẳng ID Snowflake 64-bit làm <code>score</code> trong Redis ZSET?&quot;</strong>
    <p><em>Câu trả lời mẫu:</em> Thứ nhất, khi nhiều bài đăng rơi vào cùng một mili-giây vắt ngang ranh giới hai trang, cursor chỉ lọc <code>score &lt; lastTs</code> sẽ bỏ sót vĩnh viễn các bài còn lại trong mili-giây đó (Demo 3 rớt mất 3 bài tại mốc <code>1765000082000</code>). Thứ hai, <code>score</code> của Redis ZSET là số thực IEEE 754 float64 chỉ chính xác nguyên tới 53 bit (<code>9.007.199.254.740.991</code>): nhét thẳng Snowflake 64-bit làm mất sạch các bit thứ tự cuối và gom 5 bài khác nhau về đúng 1 điểm số (đã chứng minh ở Demo 2). Cách sửa: <code>score = timestamp_ms</code>, <code>member = pad19(snowflake):authorId</code> cố định độ dài, đọc cận đóng và lọc tổ hợp <code>(ts, id)</code>.</p>
    <p><em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Vì sao phải đưa thêm <code>uid</code> và <code>exp</code> vào cursor ký HMAC-SHA256, và chỉ HMAC có đủ chặn DoS kho lạnh không?&quot; → HMAC chặn sửa tay <code>src = &apos;cold&apos;</code>, <code>uid</code> chặn lấy cursor của user A phát lại cho user B, còn <code>exp</code> làm hết hạn cursor cũ — nhưng HMAC <em>không</em> thay thế rate limit vì kẻ xấu vẫn có thể bắn lại chính cursor <code>cold</code> hợp lệ của mình ở 2.000 req/s.</p>
    <p><em>Lỗi hay gặp:</em> Tưởng nhầm Redis ZSET score là số nguyên 64-bit, tưởng lấy dư cố định <code>limit + 12</code> là đủ cho đợt broadcast 50 bài cùng mili-giây (cần <code>ZREVRANK</code> hoặc vòng lặp mở rộng <code>LIMIT offset count</code>), hoặc nghĩ dùng <code>OFFSET</code> trên Redis thì không sao.</p>
  </li>
  <li><strong>2–3 năm — &quot;Bạn phân trang thế nào để đi mượt qua cả Fan-out lai (inbox Redis + kéo celeb) LẪN ranh giới Redis nóng → PostgreSQL lạnh mà không lặp hay mất bài?&quot;</strong>
    <p><em>Câu trả lời mẫu:</em> Dùng cùng một cursor tổ hợp <code>(ts, id)</code> để gọi inbox Redis và cache bài của các celeb tầng <code>pull</code> (dùng <code>ZREVRANK</code> hoặc vòng lặp mở rộng <code>LIMIT offset count</code> qua cụm trùng ms, cộng vòng bù trang cho tombstone), trộn K luồng + khử trùng theo <code>postId</code>, lọc chặn và bơm dữ liệu. Ở đáy ZSET, kiểm tra <code>ZCARD tl:{uid}</code>: chỉ cắt tập trộn nóng tại <code>oldestInboxItem</code> và lật <code>src = &apos;cold&apos;</code> khi <code>ZCARD &gt;= L</code> (tức timeline thật sự đã bị cắt trần); nếu <code>ZCARD &lt; L</code> và backfill xong, xuất nốt bài pull rồi dừng gọn. Trên đường lạnh, dùng chỉ mục theo tác giả <code>(author_id, created_at_ms DESC, post_id DESC)</code> kết hợp gộp K-way theo từng followee (<code>LATERAL</code>) — không dùng chỉ mục thời gian toàn cục. Demo 3 kiểm chứng 99/99 bài đạt 0 trùng, 0 thiếu và khớp 100% thứ tự.</p>
    <p><em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Nếu có bài mới đăng lên đầu feed trong lúc người dùng chuyển từ Trang 1 sang Trang 2 thì sao?&quot; → Vì cursor neo vào <code>(ts, id)</code> thay vì chỉ số thứ tự (offset), bài mới có thời điểm lớn hơn sẽ nằm trên đầu và hoàn toàn không xô lệch Trang 2.</p>
    <p><em>Lỗi hay gặp:</em> Chỉ chuyển sang DB lạnh khi cả inbox lẫn celeb đều cạn (làm nhảy cóc mất sạch bài tác giả thường ở khoảng giữa), hoặc đánh chỉ mục kho lạnh bằng <code>(created_at_ms DESC, post_id DESC)</code> toàn cục thay vì đứng đầu bằng <code>author_id</code>.</p>
  </li>
  <li><strong>Senior (3+ năm) — &quot;Một thông báo đẩy lan truyền kéo 200.000 người dùng ngủ (đã hết hạn Redis) quay lại app trong 5 phút. Bạn thiết kế luồng phục hồi thế nào để PostgreSQL không sập?&quot;</strong>
    <p><em>Câu trả lời mẫu:</em> Kết hợp bốn lớp bảo vệ: (1) <strong>Không bao giờ</strong> dựng đồng bộ 500 bài trong request HTTP — chỉ trả nhanh <strong>Sync Trang 1</strong> (20 bài trong cửa sổ gần nhất) đi qua bảng single-flight trong tiến trình; (2) chặn trùng việc nền bằng khoá Redis <code>SET backfill:lock:{uid} token NX PX</code> kèm thiết kế backfill idempotent (<code>ZADD</code> ghi đè vô hại nếu việc nặng quá TTL 10 giây) và nhả khoá sớm bằng Lua so khớp <code>token</code>; (3) đưa job Async Backfill qua hàng đợi có giới hạn tốc độ (backpressure) để CPU PG read replica luôn nằm trong ngưỡng an toàn; và (4) với các chiến dịch thông báo chủ động, chạy pre-warm rải rác trước 30–60 phút, đồng thời chỉ gắn cờ rỗng <code>tl:empty:{uid}</code> khi <code>following_count === 0</code> hoặc cả push lẫn pull đều rỗng (tránh chặn mất người chỉ follow celeb).</p>
    <p><em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Nếu cả cụm Redis timeline sập và khởi động lại trống hoàn toàn thì sao?&quot; → Coi đó là chế độ suy giảm có kiểm soát: siết trần tốc độ backfill toàn cục, phục vụ top-20 rút gọn kèm cache theo tác giả có TTL ngắn trên app server và để người dùng hoạt động tự làm ấm cụm dần.</p>
    <p><em>Lỗi hay gặp:</em> Đề xuất &quot;bỏ TTL để người dùng ngủ không bao giờ bị xoá khỏi Redis&quot; (đội chi phí Redis lên gấp 3×) hoặc chỉ nói chung chung &quot;tăng cấu hình PostgreSQL.&quot;</p>
  </li>
</ol>

<h3>9. Chạy thử từng bước</h3>

<p>Chạy trực tiếp cả ba chương trình trên máy bạn (cần Node 22.13+ để dùng <code>node:sqlite</code> không cần cờ trên macOS/Windows/Linux; bản Node 22 cũ hơn chạy với <code>node --experimental-sqlite</code>). Demo 2 và Demo 3 cần có <code>redis-server</code> trên <code>PATH</code> và tự bật rồi tắt các tiến trình Redis tạm cục bộ ở cổng <code>18731–18733</code> trong khối <code>finally</code>:</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Uoc luong RAM &amp; chi phi tat dinh (dinh dang x TTL x tran L x bao nguoi dung ngu)</span>
node chay/sysd-6-2-luu-feed/01-uoc-luong-bo-nho-timeline.mjs

<span class="tok-comment"># 2. Do bo nho ZSET that tren Redis 8.2.2, bay float64 Snowflake, Lua nguyen tu &amp; volatile-lru</span>
node chay/sysd-6-2-luu-feed/02-redis-zset-timeline-va-bo-nho.mjs

<span class="tok-comment"># 3. Chay that Redis + node:sqlite: cursor (ts, id) HMAC, ranh gioi nong-&gt;lanh &amp; single-flight</span>
node chay/sysd-6-2-luu-feed/03-cursor-thoi-gian-id-va-backfill.mjs</code></pre>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Mô phỏng tỉ lệ active 14 ngày thực tế hơn (55%) và cơn bão quay lại gấp 3 lần:</strong> Chạy <code>ACTIVE_RATIO=0.55 RETURNING_PER_MIN=60000 node chay/sysd-6-2-luu-feed/01-uoc-luong-bo-nho-timeline.mjs</code>. Quan sát mức tiết kiệm RAM của TTL thay đổi ra sao khi tập active 14 ngày ở mức thực tế 55% (16,5 triệu ≈ 1,65× DAU) thay vì cận dưới 35%, tổng chi phí Redis+PG giữa <code>L = 200</code> và <code>L = 500</code> chênh nhau thế nào, và tốc độ quét DB ngây thơ vọt lên bao nhiêu ở mức 60.000 người quay lại/phút.</li>
    <li><strong>Thu hẹp cửa sổ trượt Redis và rút ngắn TTL xuống 7 ngày:</strong> Chạy <code>KEEP_LIMIT=200 TTL_SECONDS=604800 node chay/sysd-6-2-luu-feed/02-redis-zset-timeline-va-bo-nho.mjs</code>. Kiểm tra xem <code>L = 200</code> vẫn chuyển sang <code>skiplist</code> (do <code>200 &gt; 128</code>), xác nhận script Lua cắt ZSET giữ đúng <code>ZCARD = 200</code> kèm <code>TTL = 604800s</code>, và thấy bẫy float64 53-bit vẫn làm gộp cả 5 ID Snowflake thành 1 điểm số.</li>
    <li><strong>Hạ trần Redis nóng và tăng tranh chấp người dùng ngủ lên 8 luồng:</strong> Chạy <code>HOT_CAP=25 PAGE_SIZE=10 CONCURRENT_RETRIES=8 node chay/sysd-6-2-luu-feed/03-cursor-thoi-gian-id-va-backfill.mjs</code>. Quan sát 74/99 bài giờ đi qua kho lạnh SQLite trong 8 truy vấn mà vẫn giữ 0 trùng, 0 thiếu, khớp 100% thứ tự — và 8 request đồng thời của <code>u_dormant</code> được gom gọn thành đúng 1 truy vấn Trang 1 + 1 job Async Backfill.</li>
    <li><strong>Bổ sung mục &quot;Lưu trữ &amp; Phân trang Timeline&quot; (1 trang) vào Design Doc LabFlow AI (CampusPulse):</strong> Chốt định dạng khoá/member Redis, trần <code>L</code> + TTL + <code>maxmemory-policy</code>, lược đồ JSON cursor ký HMAC có phiên bản và luồng phục hồi người dùng ngủ — mỗi quyết định kèm số đo dẫn chứng từ Demo 1–3.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Bài tập 1 in <code>$21,840</code>/tháng cho <code>postId:authorId</code> + TTL 14d (giảm <code>8,4×</code> RAM thô từ <code>8.266 → 980 GiB</code>, <code>8,3×</code> chi phí từ <code>$181,480</code>), tổng <code>$10,640</code> ở <code>L=200</code> so với <code>$22,740</code> ở <code>L=500</code>, và <code>~45,000,000</code> so với <code>~1,500,000</code> dòng DB/s; Bài tập 2 in <code>ZCARD=200</code>, <code>TTL con=604800s</code> và <code>1/5</code> điểm số phân biệt ở bẫy float64; Bài tập 3 in <code>99/99 (hot Redis=25, cold SQLite=74, celeb=14)</code>, <code>Bai trung=0 | Bai thieu=0</code>, <code>Khop 100% thu tu goc=CO</code>, <code>Truy van DB Trang 1=1 | Job Async Backfill=1</code> dưới 8 request đồng thời, và <code>u_celeb_fan (chi follow celeb): ZCARD=0, sentinel=0 -&gt; van nhan 10 bai tu nhanh pull!</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Listpack vs Skiplist (Hai cách mã hoá ZSET)</span><span class="v">Hai cấu trúc nội bộ của Redis Sorted Set: mảng byte nén gọn tới 128 mục nhỏ (~36 B/mục) so với skiplist + bảng băm khi vượt ngưỡng (~111–128 B/mục).</span></div>
  <div class="kv"><span class="k">Float64 53-bit Precision (Giới hạn chính xác 53 bit)</span><span class="v">Điểm số Redis ZSET là số thực IEEE 754 double chỉ chính xác nguyên tới 9.007.199.254.740.991 — không đủ chứa trực tiếp ID Snowflake 64-bit.</span></div>
  <div class="kv"><span class="k">Composite Cursor (Con trỏ tổ hợp thời gian + ID)</span><span class="v">Mốc phân trang keyset kết hợp cả dấu thời gian lẫn mã bài duy nhất để không bao giờ bỏ sót hay lặp bài cùng mili-giây.</span></div>
  <div class="kv"><span class="k">HMAC-Signed Opaque Cursor (Cursor mờ có chữ ký)</span><span class="v">Mã trang Base64URL nhúng <code>uid</code> và <code>exp</code> kèm chữ ký HMAC-SHA256 để chặn sửa tay, dùng chéo người và token cũ (vẫn phải đi kèm rate limit).</span></div>
  <div class="kv"><span class="k">Hot-to-Cold Seam (Ranh giới nóng–lạnh)</span><span class="v">Điểm chuyển tiếp khi Redis ZSET đã bị cắt trần (<code>ZCARD &gt;= L</code>) chạm đáy và bàn giao mượt sang truy vấn keyset PostgreSQL đánh chỉ mục theo tác giả.</span></div>
  <div class="kv"><span class="k">Short-Page Refill (Bù trang cụt)</span><span class="v">Lấy dư phần tử kèm vòng lặp bù có trần lúc bơm dữ liệu để bài đã xoá (tombstone) và tác giả bị chặn không làm trang bị thiếu hụt.</span></div>
  <div class="kv"><span class="k">Single-Flight Backfill (Phục hồi gom luồng đơn)</span><span class="v">Gom các request khởi động lạnh đồng thời và bảo vệ backfill nền idempotent bằng <code>SET NX PX</code> + Lua so token để người dùng ngủ quay lại không gây giẫm đạp PostgreSQL.</span></div>
  <div class="kv"><span class="k">Negative Sentinel (Cờ rỗng âm tính)</span><span class="v">Khoá Redis TTL ngắn (<code>tl:empty:{uid}</code>) chỉ đặt khi <code>following_count === 0</code> hoặc cả nhánh push lẫn pull đều rỗng, và xoá ngay khi follow bất kỳ ai.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Chỉ lưu ID + tác giả, cắt trần <code>L</code> và đặt TTL cho tài khoản ngủ:</strong> Riêng việc đổi full JSON sang <code>postId:authorId</code> (<code>127,5 B/mục</code> đo thật trên Redis 8.2.2) giảm <code>4,6×</code> RAM thô; cộng thêm TTL 14 ngày cho cận dưới 35% người hoạt động giảm tổng <strong><code>13,3×</code> RAM thô</strong> (<code>8.266 → 623 GiB</code>, <code>12,9×</code> chi phí; ở kịch bản thực tế <code>55%</code> active 14 ngày là <code>8,4×</code> RAM thô / <code>8,3×</code> chi phí).</li>
  <li><strong>Chú ý vách đá <code>listpack</code> và tách riêng cụm <code>volatile-lru</code>:</strong> Dưới 128 mục, Redis nén bằng <code>listpack</code> (<code>36,2 B/mục</code> với <code>postId</code> trần); vượt 128 mục, <code>skiplist</code> tăng gấp ba RAM mỗi mục. Luôn đo scroll-depth thật trước khi chốt <code>L</code> và để timeline trên cụm Redis <code>volatile-lru</code> tách riêng.</li>
  <li><strong>Tuyệt đối không đặt thẳng Snowflake 64-bit làm <code>score</code> ZSET:</strong> Trần nguyên 53-bit của float64 âm thầm làm tròn mất các bit thứ tự cuối (gộp 5 bài khác nhau thành 1 điểm số ở Demo 2). Hãy dùng <code>score = timestamp_ms</code>, <code>member = pad19(snowflake):authorId</code> và script Lua nguyên tử (<code>ZADD</code> + <code>ZREMRANGEBYRANK</code> + <code>EXPIRE</code>).</li>
  <li><strong>Phân trang bằng cursor tổ hợp <code>(ts, id)</code> ký HMAC kèm <code>uid</code> + <code>exp</code>:</strong> Dùng <code>ZREVRANK</code> hoặc vòng lặp mở rộng <code>LIMIT offset count</code> qua cụm trùng ms lớn, ghép HMAC với rate limit đường lạnh, chỉ chuyển sang SQL lạnh theo tác giả khi <code>ZCARD &gt;= L</code> (cắt tại <code>oldestInboxItem</code>) và đạt khớp <code>99/99</code> xuyên ranh giới nóng–lạnh.</li>
  <li><strong>Phục hồi người dùng ngủ an toàn cho PostgreSQL:</strong> Kết hợp <strong>Sync Trang 1</strong> + single-flight trong tiến trình + <strong>Async Backfill</strong> idempotent sau khoá <code>SET NX PX</code> nhả bằng Lua so token (giảm <code>30×</code> khối lượng quét DB ở Demo 1 và gom 5 request đồng thời còn 1+1 ở Demo 3), cùng cờ rỗng <code>tl:empty:{uid}</code> chỉ gắn khi <code>following_count === 0</code> hoặc cả nhánh push lẫn pull đều rỗng.</li>
  <li><strong>Bước tiếp theo:</strong> Giữ nguyên hợp đồng cursor mờ này khi chuyển từ bảng tin theo thời gian sang bảng tin chấm điểm xếp hạng ở <a href="/courses/system-design/learn?lessonSlug=sysd-6-3-xep-hang">Bài 6.3 — Xếp hạng: từ theo thời gian tới chấm điểm</a>.</li>
</ul>

<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Redis (Sorted Set, Tối ưu bộ nhớ &amp; Eviction)</span><span class="lc-sub">Nguồn chuẩn về mã hoá listpack/skiplist, lệnh ZRANGE/ZREVRANGEBYSCORE, script Lua và chính sách maxmemory như volatile-lru.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức PostgreSQL (So sánh bộ giá trị, LATERAL &amp; Chỉ mục tổ hợp)</span><span class="lc-sub">Tài liệu chuẩn cho chỉ mục bán phần theo tác giả <code>(author_id, created_at_ms DESC, post_id DESC)</code>, gộp K-way bằng <code>LATERAL</code> và keyset <code>(created_at_ms, post_id) &lt; ($2, $3)</code>.</span></span>
</a>
<a class="link-card" href="https://www.rfc-editor.org/rfc/rfc9562" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">RFC 9562 — Chuẩn định danh UUIDv7</span><span class="lc-sub">Đặc tả chuẩn cho định danh 48-bit thời gian mili-giây đứng đầu, sắp xếp được theo thứ tự từ điển khi làm member cố định trong Redis ZSET.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Sách Google SRE — Xử lý quá tải &amp; Suy giảm có chủ đích</span><span class="lc-sub">Nguyên tắc vận hành kiểm soát lượt vào (admission control), xả tải và vượt qua cơn bão khởi động lạnh khi người dùng ngủ quay lại hoặc shard khởi động lại.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Node.js (node:crypto &amp; node:sqlite)</span><span class="lc-sub">Tài liệu hàm ký HMAC-SHA256 kèm <code>timingSafeEqual</code> chống tấn công thời gian và <code>DatabaseSync</code> dùng trực tiếp trong các bản dựng thử.</span></span>
</a>
</div>
`,
    },
    {
      title: "6.3 — Ranking: from chronological to scored|||6.3 — Xếp hạng: từ theo thời gian tới chấm điểm",
      slug: "sysd-6-3-xep-hang",
      type: "LESSON",
      isFreePreview: true,
      description: "Thiết kế hệ thống xếp hạng bảng tin production: tín hiệu tương tác dương và âm, kiến trúc 2 tầng offline + online trong ngân sách 150 ms, phân trang bằng Session Snapshot và phòng thủ 5 lớp chống click farm, rage-bait.",
      content: `
${G06_3}
<div class="ml-en">
<span class="eyebrow">Chapter 6 · Lesson 6.3 · Case study: news feed and notifications</span>
<h2>Ranking feeds at scale: engagement signals, offline vs. online scoring, and stopping spam from hijacking the top</h2>
<p class="lead">In <a href="/courses/system-design/learn?lessonSlug=sysd-6-1-mo-hinh-feed">Lesson 6.1</a> and <a href="/courses/system-design/learn?lessonSlug=sysd-6-2-luu-feed">Lesson 6.2</a>, we built a chronological feed for <strong>CampusPulse</strong> (LabFlow AI: 10M DAU, 500M feed reads/day) backed by Hybrid Fan-Out, Redis Sorted Sets, and HMAC-signed opaque cursors. Now the product grows: an active student follows 200+ classmates, clubs, and lecturers, and <strong>pure reverse-chronological order starts breaking down</strong> — one noisy spammer posting 10 times at 7:00 AM buries the lecturer&apos;s exam schedule change posted 15 minutes earlier. In this lesson, you will budget a <strong>150 ms p99</strong> ranking pipeline, compare four offline/online architectures with real numbers, build a two-stage scorer + Session Snapshot paginator on <code>node:sqlite</code>, and defeat a 60-bot click farm plus rage-bait using five layers of anti-spam defense.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/api-design/learn?lessonSlug=api-11-3-feed-chat">API &amp; System Design — 11.4 Interview: designing a news feed API</a>: why a feed cursor must stay opaque to clients so you can switch from chronological order to ranked scoring later without breaking <code>/v1/feed</code>. Ranking itself was left out of scope there — this lesson builds the entire ranking and anti-spam system from scratch with latency budgets, schemas, pagination snapshots, and runnable defenses.</p></div>

<p>Everything here connects straight to <a href="/courses/system-design/learn?lessonSlug=sysd-6-4-thong-bao">Lesson 6.4</a> (multi-channel notifications, where high-priority posts trigger alerts) and lays the architectural foundation for <a href="/courses/system-design/learn?lessonSlug=sysd-10-2-goi-y">Lesson 10.2</a> (vector search and ML recommendation pipelines) and <a href="/courses/system-design/learn?lessonSlug=sysd-10-3-bang-xep-hang">Lesson 10.3</a> (real-time leaderboards and batched counters).</p>

<h3>1. Why reverse-chronological feeds break once users follow 200+ accounts</h3>

<p>Reverse-chronological order (<code>ORDER BY created_at DESC</code>) is simple, predictable, and <strong>the right starting point for every young product</strong>. Yet as soon as a user follows a few hundred accounts and opens the app only two or three times a day, three structural failures appear:</p>

<ul>
  <li><strong>Volume beats quality (flooding):</strong> If a single club or spammer posts 10 flyers in five minutes, they occupy the entire first screen and push down a critical announcement posted an hour ago.</li>
  <li><strong>Missing posts while busy:</strong> A student in a 4-hour lab session misses 150 posts from friends; when they open the app, the highest-value study notes are buried on Page 8.</li>
  <li><strong>No protection against low-value or malicious bursts:</strong> Pure time ordering gives every brand-new spam post free top-of-feed placement for several minutes until moderators manually delete it.</li>
</ul>

<p><strong>Everyday analogy:</strong> Imagine switching from a <strong>hallway corkboard</strong> to a <strong>morning newspaper editorial desk</strong>:</p>
<ul>
  <li><strong>Chronological (the corkboard):</strong> Whoever pins a flyer last covers everything pinned earlier. One noisy promoter can plaster 20 flyers over an exam notice.</li>
  <li><strong>Engagement signals (watching the hallway):</strong> The editor notices which articles readers stop to read for 30 seconds (<em>dwell time</em>), comment on, or share with classmates — and also notices which articles make readers wrinkle their nose and walk away (<em>hide / report</em> negative signals).</li>
  <li><strong>Offline vs. online stages (night shift + morning shift):</strong> The Chief Editor cannot carefully read 5,000 raw submissions in 50 milliseconds every time a student walks up. So the <em>night shift (Offline)</em> precomputes each reader&apos;s closeness to favorite authors (affinity) and baseline author trust, while the <em>morning shift (Online)</em> pulls ~500 fresh candidates, drops garbage, scores the top ~80 carefully, and arranges the front page so one author never takes four slots in a row (<em>Re-ranking</em>).</li>
  <li><strong>Anti-spam (spotting paid clappers):</strong> If a promoter hires 60 strangers to applaud a scam flyer in one minute, a naive counter promotes it to Page 1. A sharp editor checks <em>who</em> is clapping (brand-new accounts from two IP blocks who clapped in 0.3 seconds without reading), discounts their applause, freezes the score spike, and sends the flyer to review.</li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Stage 1 · Candidate Generation</span><span class="lz-v">Pulls ~300–500 candidate IDs per request from Hybrid Fan-Out (<code>tl:{uid}</code> + pull-tier celebrities from Lessons 6.1–6.2, plus optional out-of-network discovery pool).</span></div>
  <div class="lz-layer"><span class="lz-k">Stage 2 · Hard Filtering (Eligibility)</span><span class="lz-v">Drops deleted posts (tombstones), blocked/muted authors, policy-quarantined items, and recently seen post IDs (seen filter) before spending CPU on scoring.</span></div>
  <div class="lz-layer"><span class="lz-k">Stage 3 · Light Scoring (L1)</span><span class="lz-v">Fast arithmetic/log formula using pre-fetched Feature Store values (counters + offline affinity) to trim ~500 candidates down to ~50–100 finalists in ~2 ms.</span></div>
  <div class="lz-layer"><span class="lz-k">Stage 4 · Heavy Scoring (L2)</span><span class="lz-v">Richer feature set (Wilson quality bound, negative-rate penalties, contextual or GBDT/ML model) scoring only the ~80 finalists within ~15 ms.</span></div>
  <div class="lz-layer"><span class="lz-k">Stage 5 · Re-ranking &amp; Session Snapshot</span><span class="lz-v">Enforces author diversity caps, inserts cold-start exploration slots, freezes the ordered ID list into a short-lived Session Snapshot (5–15 min TTL), and hydrates Page 1.</span></div>
</div>

<p>In industry, this exact multi-stage funnel is the standard pattern across large social platforms (for example, X/Twitter&apos;s published reference architecture for its recommendation pipeline follows the same retrieval → heavy ranker → heuristic filtering/diversity → mixing progression; we describe the stages qualitatively rather than quoting shifting internal weights).</p>

<div class="note-ct"><p><strong>Real-world connection (<code>cuongthai.com</code>):</strong> On a single <strong>6 GB RAM VPS</strong> running Next.js, Express, PostgreSQL, and Redis behind Cloudflare and nginx, <strong>do not build a five-stage ML ranking cluster on day one</strong>. At a few thousand users, a clean chronological feed — or a lightweight SQL/Redis time-decay score cached for 30–60 seconds plus basic rate limits — delivers most of the user value at a fraction of the RAM and complexity. Remember also that Cloudflare cuts requests exceeding ~100–125 seconds (524 timeout), and feed APIs must answer in tens of milliseconds: never run slow background aggregations or synchronous LLM calls inside <code>GET /v1/feed</code>.</p></div>

<h3>2. Numbers first: p99 latency budget, four architectures, and Feature Store load</h3>

<p>Every ranking design starts with a <strong>latency budget</strong> and a <strong>compute bill</strong>. At CampusPulse scale (<strong>10M DAU</strong>, <strong>30M registered accounts</strong>, <strong>500M reads/day</strong> = <code>5,787</code> avg QPS and <code>28,935</code> peak QPS at <code>5×</code>, and <strong>5M new posts/day</strong>), recall from <a href="/courses/system-design/learn?lessonSlug=sysd-6-2-luu-feed">Lesson 6.2</a> that the 14-day active cohort (<code>14d-AU</code>) sits at roughly <code>1.5–2× DAU</code> (<code>15M–20M</code> users); we adopt <strong><code>15M</code></strong> (<code>1.5× DAU</code>) as our explicit sizing baseline for both 14-day offline affinity storage and the naive Pure Offline batch loop. Suppose our end-to-end SLO for <code>GET /v1/feed</code> is <strong><code>p99 &lt;= 150 ms</code></strong>. Fixed request work (API gateway/auth <code>8 ms</code> + Hybrid candidate fetch <code>12 ms</code> + Feature Store pipelined <code>HGETALL</code>/<code>HMGET</code> across Hash keys in one Redis round-trip <code>10 ms</code> — note that <code>MGET</code> only reads string keys, so use pipelined Hash reads unless features are stored as serialized JSON/protobuf strings + re-ranking/snapshot <code>6 ms</code> + hydration/JSON serialization <code>18 ms</code>) already consumes <strong><code>54 ms</code></strong>, leaving at most <strong><code>96 ms</code></strong> for scoring itself.</p>

<p>Demo 1 (<code>chay/sysd-6-3-xep-hang/01-uoc-luong-ngan-sach-ranking.mjs</code>) puts explicit hardware and pricing assumptions in code so you can override any parameter via environment variables and watch the trade-offs shift:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-6-3-xep-hang/01-uoc-luong-ngan-sach-ranking.mjs (excerpt: compute &amp; Redis cost model)</span>
const LIGHT_US_PER_ITEM = Number(process.env.LIGHT_US_PER_ITEM ?? 4);   <span class="tok-comment">// 4 µs/item (arithmetic/log)</span>
const HEAVY_US_PER_ITEM = Number(process.env.HEAVY_US_PER_ITEM ?? 180); <span class="tok-comment">// 180 µs/item (rich features/GBDT)</span>
const VCPU_TARGET_UTIL = 0.60;

function calcRankCost(computeQps, cpuMsPerReq, extraRedisGiB, label, freshness, personalization) {
  const rawCores = (computeQps * cpuMsPerReq) / 1000;
  const neededCores = Math.ceil(rawCores / VCPU_TARGET_UTIL);
  const rankNodes = Math.max(2, Math.ceil(neededCores / 16));
  const provisionedRedisGiB = extraRedisGiB * REDIS_HA_HEADROOM;
  const redisNodes = extraRedisGiB &gt; 0 ? Math.max(2, Math.ceil(provisionedRedisGiB / 64)) : 0;
  return { label, computeQps, neededCores, rankNodes, redisNodes,
           totalUsd: rankNodes * USD_PER_RANK_NODE_16VCPU + redisNodes * USD_PER_REDIS_NODE_64GIB };
}</code></pre>

<p>Actual deterministic output on the authoring machine (macOS arm64, Node v26.8.1 — note that per-item CPU times, node prices, and target utilization are <strong>explicit back-of-the-envelope assumptions</strong> to expose architecture trade-offs, not fixed cloud quotes):</p>

<div class="out">=== PHAN A: UOC LUONG DO TRE 1 REQUEST GET /v1/feed (MUC TIEU SLO p99 &lt;= 150 ms) ===
Gia dinh: DAU = 10,000,000 | Doc/ngay = 500,000,000 (TB 5,787 QPS, Dinh 5x = 28,935 QPS)
Mo hinh CPU: Light = 4 us/bai | Heavy = 180 us/bai | Ung vien = 500 -&gt; Heavy = 80

Phuong an cham diem                         | Co dinh | Light  | Heavy   | Tong uoc luong | Vuot 150ms?
--------------------------------------------+---------+--------+---------+----------------+------------
1. Pure Online Heavy (2,000 ung vien)       |  54.0ms |  0.0ms | 360.0ms |        414.0ms | VO (+264.0 ms)
2. 1-Stage Heavy (500 ung vien)             |  54.0ms |  0.0ms |  90.0ms |        144.0ms | DAT
3. 2-Stage Hybrid (500 Light -&gt; 80 Heavy)   |  54.0ms |  2.0ms |  14.4ms |         70.4ms | DAT
4. Session Snapshot Hit (Trang 2+ / cache 60s) |  30.0ms |  0.0ms |   0.0ms |         30.0ms | DAT
Luu y: Tong uoc luong = do tre co dinh + CPU tuan tu (chua song song hoa lo Heavy).
       Cong cac p99 thanh phan KHONG ra p99 tong — p99 that phai do bang load test.

=== PHAN B: SO SANH CHI PHI KIEN TRUC (CO VA KHONG CO SESSION CACHE) ===
Gia dinh: 14d-AU = 15,000,000 (1.5x DAU tu Bai 6.2) | Cache hit = 45% | Rank node = 16 vCPU ($320/thang, 60% util)

Kien truc                               | QPS tinh | CPU/req |   vCPU | RankN | RedisN | Chi phi/thang | Do tuoi
----------------------------------------+----------+---------+--------+-------+--------+---------------+-------------
1a. Pure Online Heavy (2,000, 0% cache) |   28,935 | 360.0ms | 17,362 |  1086 |      2 | $     348,560 | Tuc thi (&lt;1s)
1b. Pure Online Heavy (2,000 + cache)   |   15,914 | 360.0ms |  9,549 |   597 |      2 | $     192,080 | Tuc thi (&lt;5s)
2a. 1-Stage Heavy (500, 0% cache)       |   28,935 |  90.0ms |  4,341 |   272 |      2 | $      88,080 | Tuc thi (&lt;1s)
2b. 1-Stage Heavy (500 + cache)         |   15,914 |  90.0ms |  2,388 |   150 |      2 | $      49,040 | Tuc thi (&lt;5s)
3.  Pure Offline (15M user / 10 phut)   |   25,000 |  16.4ms |    684 |    43 |     15 | $      21,560 | Tre 10 phut
4a. Hybrid 2-Stage (0% cache)           |   28,935 |  16.4ms |    791 |    50 |      2 | $      17,040 | Tuc thi (&lt;1s)
4b. Hybrid 2-Stage + Session Cache      |   15,914 |  16.4ms |    435 |    28 |      2 | $      10,000 | Tuc thi (&lt;5s)
5.  Global Time-Decay ZSET (chung)      |    1,667 |   0.2ms |      1 |     2 |      2 | $       1,680 | Tre ~1 phut
Tach dong luc: 2-tang giam CPU/req 22.0x (360.0ms -&gt; 16.4ms): cung 0% cache re hon 20.5x, cung cache 45% re hon 19.2x (va 4.9x vs 1-Stage).
Cong them Session Cache 45% (can tren mo hinh 4b vs 1a khong cache): 34.9x.

=== PHAN C: LUU LUONG SU KIEN TUONG TAC &amp; RAM FEATURE STORE ===
Su kien/ngay (40 imp + 3 action / DAU): 430,000,000 su kien/ngay
Toc do thu nhan (Ingest): TB 4,977 ev/s | Dinh 5x = 24,884 ev/s (~5.9 MiB/s)
Feature Store RAM tho:
  - Bo dem 35M bai nong (7 ngay, ~220 B/bai):          7.2 GiB
  - Affinity top-100 cua 15M user (~2.4 KB/user):     33.5 GiB
  - Session Snapshot 1M phien dang cuon (~4.8 KB):     4.5 GiB
  =&gt; Tong RAM tho = 45.2 GiB | Cap HA+headroom (2.7x) = 122.0 GiB (2 node 64 GiB)</div>

<p>Four concrete engineering conclusions jump straight off those tables (note carefully: Part A reports <strong>estimated single-thread latency = fixed latency + sequential CPU</strong>, because summing individual p99 budgets does <em>not</em> yield true end-to-end p99, and Heavy scoring can be parallelized across batches to cut wall-clock latency at the same total CPU cost — always measure real p99 with a load test):</p>
<ul>
  <li><strong>Why two stages (Light → Heavy) are the dominant lever (<code>360.0 ms</code> vs. <code>16.4 ms</code> CPU/req):</strong> Running the heavy model sequentially on 2,000 candidates consumes <code>360.0 ms</code> of CPU alone (<code>414.0 ms</code> estimated total, blowing past the <code>150 ms</code> SLO by <code>+264.0 ms</code>). Even 1-stage heavy on 500 items sits dangerously at <code>144.0 ms</code> estimated (zero headroom for GC pauses or network jitter). Adding a <code>2.0 ms</code> Light filter (500 → 80) cuts per-request scoring CPU by <strong><code>22.0×</code></strong> (<code>360.0 ms</code> → <code>16.4 ms</code>) and lowers estimated single-thread latency to <strong><code>70.4 ms</code></strong>.</li>
  <li><strong>Fair apples-to-apples cost comparison (separating 2-stage from Session Cache):</strong> Session Snapshot caching works for Pure Online and 1-Stage too, so Part B compares every online option both <em>without</em> and <em>with</em> the same 45% cache hit rate. At <code>0%</code> cache, Hybrid 2-Stage (<code>$17,040/mo</code>) is already <strong><code>20.5×</code></strong> cheaper than Pure Online (<code>$348,560/mo</code>) and <strong><code>5.2×</code></strong> cheaper than 1-Stage Heavy (<code>$88,080/mo</code>). With the <em>exact same</em> 45% Session Cache applied to both, Hybrid (<code>$10,000/mo</code>) is still <strong><code>19.2×</code></strong> cheaper than cached Pure Online (<code>$192,080/mo</code>) and <strong><code>4.9×</code></strong> cheaper than cached 1-Stage Heavy (<code>$49,040/mo</code>). The headline <strong><code>34.9×</code></strong> figure (<code>$10,000</code> vs. <code>$348,560</code>) is strictly a <strong>model upper bound</strong> comparing cached Hybrid against uncached Pure Online — most of the real savings come from cutting per-request CPU from <code>360.0 ms</code> to <code>16.4 ms</code>.</li>
  <li><strong>Why Pure Offline Precompute loses to Hybrid here:</strong> Precomputing personalized feeds for all 15M 14-day active users every 10 minutes demands <code>25,000</code> continuous rank QPS <em>even for sleeping users</em>, plus <code>15</code> Redis nodes to materialize 15M ranked lists — costing <strong><code>$21,560/month</code></strong> while delivering 10-minute-stale feeds (and even if narrowed to only the 10M DAU cohort, it would still burn <code>16,667</code> continuous QPS plus ~10 Redis nodes, remaining more expensive and staler than Hybrid).</li>
  <li><strong>Feature Store RAM is surprisingly compact:</strong> All 35M hot post counters (7 days) + top-100 author affinities for 15M 14-day active users + 1M live session snapshots fit in <strong><code>45.2 GiB</code> raw</strong> (<code>122.0 GiB</code> with <code>2.7×</code> HA + headroom = just <strong><code>2</code></strong> 64-GiB Redis nodes!). The event stream (<code>24,884</code> peak events/s, <code>~5.9 MiB/s</code>) easily flows through Kafka or Redis Streams (<a href="/courses/system-design/learn?lessonSlug=sysd-3-3-hang-doi">Lesson 3.3</a>).</li>
</ul>

<table>
  <thead>
    <tr>
      <th>Ranking architecture</th>
      <th>Freshness</th>
      <th>Personalization</th>
      <th>Cost &amp; complexity</th>
      <th>Best fit</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Global Time-Decay ZSET</strong></td>
      <td>~1 minute</td>
      <td>None (same top list for everyone)</td>
      <td>Lowest (<code>~$1,680/mo</code> in model)</td>
      <td>Trending / Explore tab, small forums, Hacker News / Reddit-style boards</td>
    </tr>
    <tr>
      <td><strong>Pure Offline Precompute</strong></td>
      <td>Stale (10–60 min)</td>
      <td>High (can run heavy batch jobs)</td>
      <td>Medium-high (<code>~$21.6k/mo</code>; wastes CPU on idle users + big Redis RAM)</td>
      <td>Daily digest emails, &quot;Weekly Top&quot; newsletters, low-churn catalogs</td>
    </tr>
    <tr>
      <td><strong>Pure Online Heavy (2,000 items)</strong></td>
      <td>Real-time (&lt;1–5 s)</td>
      <td>Highest</td>
      <td>Prohibitive (<code>~$192k–$349k/mo</code> with/without cache; <code>360 ms</code> CPU/req)</td>
      <td>Almost never used directly on large candidate pools</td>
    </tr>
    <tr>
      <td><strong>Hybrid 2-Stage + Session Cache</strong></td>
      <td>Near real-time (&lt;5 s)</td>
      <td>High (offline affinity + online context)</td>
      <td>Balanced (<code>~$10,000/mo</code> cached / <code>$17,040</code> uncached; <code>~70.4 ms</code> est.)</td>
      <td><strong>Production default</strong> for personalized social feeds like CampusPulse</td>
    </tr>
  </tbody>
</table>

<h3>3. Engagement signals: scoring math, time decay, Wilson bounds, and negative signals</h3>

<p>A ranking formula is only as healthy as the signals you feed into it. Production feed systems organize signals into four distinct buckets:</p>

<ul>
  <li><strong>Explicit positive signals:</strong> Likes, comments, shares, bookmarks, replies. Not all clicks carry equal effort — a <strong>share</strong> or thoughtful <strong>comment</strong> indicates far stronger value than a passive double-tap like, so weights typically scale upward (e.g., <code>like = 1</code>, <code>comment = 3</code>, <code>share = 6</code>).</li>
  <li><strong>Implicit positive signals:</strong> <strong>Dwell time</strong> (how long the viewport paused on the post, e.g., <code>&gt; 10 seconds</code>), expanding &quot;Read more&quot;, opening an attached image, or watching <code>&gt; 75%</code> of a video. Implicit signals capture silent readers who rarely click Like (a huge share of real users!). A landmark industry example is <strong>YouTube (2012)</strong>: in August 2012, Eric Meyerson published <em>&quot;YouTube Now: Why We Focus on Watch Time&quot;</em> on the YouTube Creator Blog, documenting YouTube&apos;s shift (Suggested Videos in March 2012, Search in October 2012) from raw <strong>views/clicks</strong> — which rewarded misleading clickbait thumbnails that viewers abandoned within seconds — to <strong>watch time</strong> (an implicit retention signal).</li>
  <li><strong>Negative signals (non-negotiable):</strong> &quot;Hide this post&quot;, &quot;Show less like this&quot;, &quot;Mute/Block author&quot;, &quot;Report spam/abuse&quot;, and instant scroll-past (<code>&lt; 0.5 s</code>). Without strong negative weights, inflammatory clickbait wins every time.</li>
  <li><strong>Relationship &amp; context signals:</strong> <strong>User-to-author affinity</strong> (how often viewer <code>u</code> interacted with author <code>a</code> over the last 30 days — computed offline), topic match, and format preference (text vs. photo vs. video).</li>
</ul>

<p>When you turn these signals into a numeric score, three mathematical traps hit almost every first-time implementation:</p>

<ol>
  <li><strong>Trap 1 — No time decay (frozen top posts):</strong> If you sum <code>likes + 3*comments + 5*shares</code> without dividing by post age, a viral meme from 5 days ago stays stuck at #1 forever. The classic remedy is a <strong>gravity time-decay curve</strong> (popularized by classic news aggregators): <code>decay = 1 / (age_hours + 2)^G</code>. Adding <code>+2</code> prevents division-by-zero instability for brand-new posts, while increasing gravity <code>G</code> (e.g., from <code>1.5</code> to <code>2.2</code>) accelerates how fast old posts sink.</li>
  <li><strong>Trap 2 — Linear engagement (runaway virality &amp; cheap gaming):</strong> If 1,000 likes score <code>100×</code> higher than 10 likes, one mega-viral post crushes fresh posts from close friends, and a spammer can buy a linear boost. Wrapping weighted engagement in <strong><code>Math.log1p(x)</code> (logarithmic diminishing returns)</strong> means the first 10 real engagements matter roughly as much as the next 100 and the next 1,000 — forcing attackers to pay exponentially more for each tiny score increment.</li>
  <li><strong>Trap 3 — Raw conversion rate on tiny samples (small-sample bias):</strong> Suppose Post A has <code>1 like / 1 impression = 100%</code>, while Post B has <code>218 engagements / 900 impressions = 24.2%</code>. Which post is more reliably good? Post B! Using raw <code>positive / impressions</code> launches noisy 1-view posts to the top. The mathematically sound fix is the <strong>Wilson Score Interval Lower Bound</strong> (Edwin B. Wilson, 1927): it computes the conservative 95% confidence lower bound of the true engagement rate, shrinking <code>1 / 1 (100%)</code> down to <strong><code>20.7%</code></strong> while keeping <code>218 / 900 (24.2%)</code> at <strong><code>21.5%</code></strong> — immediately ranking the proven post higher!</li>
</ol>

<h4>Worked example by hand: how every signal turns into one final score</h4>
<p>Seeing <code>log1p</code>, Wilson, gravity decay, <code>affinityBoost</code>, and <code>safetyMult</code> all at once can feel abstract on a first read. <strong>Important note on constants:</strong> every numeric weight in Demo 2&apos;s formula (<code>like=1.0</code>, <code>comment=3.0</code>, <code>share=6.0</code>, <code>deep_dwell=0.5</code>, negative log factor <code>0.85</code>, Wilson weight <code>4.0</code>, affinity multiplier <code>1.2</code>, gravity <code>G=1.5</code>, and negative-rate slope <code>12</code>) is an <strong>illustrative demo constant</strong> chosen to make the mechanics visible — never copy them blindly to production; real systems tune weights per product via offline replay and online A/B tests. The table below walks through Demo 2&apos;s exact calculation side by side for <strong>Post <code>#1004</code></strong> (high-value OJT exam schedule by <code>clb_it</code>) versus <strong>Post <code>#1008</code></strong> (fresher rage-bait post with 110 likes and 85 comments, but 46 hides and 14 reports):</p>

<table>
  <thead>
    <tr>
      <th>Step &amp; formula (illustrative demo weights)</th>
      <th>Post <code>#1004</code> (Quality · age 1.8h · aff 0.65)</th>
      <th>Post <code>#1008</code> (Rage-Bait · age 1.2h · aff 0.10)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>1. Weighted positive (<code>posRaw</code>)</strong><br><code>likes×1 + cmts×3 + shares×6 + dwells×0.5</code></td>
      <td><code>145×1 + 42×3 + 31×6 + 380×0.5 = 647.0</code></td>
      <td><code>110×1 + 85×3 + 5×6 + 180×0.5 = 485.0</code></td>
    </tr>
    <tr>
      <td><strong>2. Weighted negative (<code>negRaw</code>)</strong><br><code>hides×4 + reports×10</code></td>
      <td><code>0×4 + 0×10 = 0.0</code></td>
      <td><code>46×4 + 14×10 = 324.0</code></td>
    </tr>
    <tr>
      <td><strong>3. Log engagement (<code>engLog</code>)</strong><br><code>ln(1 + posRaw) - 0.85 × ln(1 + negRaw)</code></td>
      <td><code>ln(648) - 0 = 6.4739</code></td>
      <td><code>ln(486) - 0.85×ln(325) = 6.1862 - 4.9162 = 1.2700</code></td>
    </tr>
    <tr>
      <td><strong>4. Wilson quality bonus (<code>4.0 × wilson</code>)</strong><br><code>4.0 × wilson95(likes+cmts+shares, imp)</code></td>
      <td><code>4.0 × wilson(218, 900) = 4.0 × 0.2154 = 0.8615</code></td>
      <td><code>4.0 × wilson(200, 1400) = 4.0 × 0.1255 = 0.5020</code></td>
    </tr>
    <tr>
      <td><strong>5. Affinity boost (<code>affinityBoost</code>)</strong><br><code>1 + 1.2 × affinity</code></td>
      <td><code>1 + 1.2 × 0.65 = 1.780</code></td>
      <td><code>1 + 1.2 × 0.10 = 1.120</code></td>
    </tr>
    <tr>
      <td><strong>6. Time decay (<code>decay</code>)</strong><br><code>1 / (age_hours + 2)^1.5</code></td>
      <td><code>1 / (1.8 + 2)^1.5 = 0.1350</code></td>
      <td><code>1 / (1.2 + 2)^1.5 = 0.1747</code> (fresher!)</td>
    </tr>
    <tr>
      <td><strong>7. Pre-safety score (<code>rawScore</code>)</strong><br><code>(engLog + 4.0×wilson) × affinityBoost × decay</code></td>
      <td><code>(6.4739 + 0.8615) × 1.780 × 0.1350 = 1.7626</code></td>
      <td><code>(1.2700 + 0.5020) × 1.120 × 0.1747 = 0.3467</code></td>
    </tr>
    <tr>
      <td><strong>8. Safety multiplier (<code>safetyMult</code>)</strong><br><code>negRate = (hides + 2×reports)/imp</code>; if <code>&gt;2%</code>: <code>max(0.05, 1 - 12×negRate)</code></td>
      <td><code>negRate = 0.00%</code> → <code>safetyMult = 1.000</code></td>
      <td><code>negRate = 74/1400 = 5.29%</code> → <code>safetyMult = 0.3657</code></td>
    </tr>
    <tr>
      <td><strong>Final score (<code>rawScore × safetyMult</code>)</strong></td>
      <td><strong><code>1.763</code></strong> (Ranks <strong>#1</strong> in Demo 2)</td>
      <td><strong><code>0.127</code></strong> (Sinks out of Top 6 — <code>13.9×</code> lower!)</td>
    </tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap — Goodhart&apos;s Law &amp; the Rage-Bait Feed (Real-world incident: Facebook 2018 MSI).</strong> &quot;When a measure becomes a target, it ceases to be a good measure.&quot; On <strong>January 11, 2018</strong>, Facebook announced its News Feed overhaul toward <strong>Meaningful Social Interactions (MSI)</strong> (Adam Mosseri &amp; Mark Zuckerberg, <em>&quot;Bringing People Closer Together&quot;</em>, Facebook Newsroom), weighting back-and-forth comments, shares, and strong emotional reactions (including angry reactions) far above passive likes. Internal Facebook research later revealed by <em>The Wall Street Journal</em>&apos;s <em>&quot;The Facebook Files&quot;</em> (September 2021) showed the unintended consequence: because polarizing arguments and outrage naturally sparked intense comment threads and angry reactions, the ranking formula amplified divisive and toxic posts. Always pair positive engagement with a steep negative-signal penalty (<code>hides</code>, <code>reports</code>) and treat hide/report rates and long-term retention as non-negotiable release <strong>guardrail metrics</strong>.</p></div>

<h3>4. Offline vs. online scoring: two-stage pipeline, re-ranking, and the ranked pagination trap</h3>

<p>Now map each calculation to the right execution tier so you neither waste CPU nor blow your <code>150 ms</code> read SLO:</p>

<table>
  <thead>
    <tr>
      <th>Computation tier</th>
      <th>What runs here</th>
      <th>Cadence / Latency</th>
      <th>Where results live</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Offline (Batch)</strong></td>
      <td>30-day <code>user_author_affinity</code> matrix, baseline <code>author_trust</code>, topic embeddings, ML model weight training</td>
      <td>Hourly or nightly (Spark / SQL batch jobs)</td>
      <td>PostgreSQL / Data Warehouse → synced into Redis Feature Store</td>
    </tr>
    <tr>
      <td><strong>Near-line (Streaming)</strong></td>
      <td>Aggregating live <code>likes / comments / shares / deep_dwells / hides / reports</code>, subnet &amp; velocity anomaly counters</td>
      <td>Every 1–5 seconds (Kafka / Redis Streams consumer)</td>
      <td>Redis Feature Store Hashes (<code>feat:post:{postId}</code>, 7-day TTL)</td>
    </tr>
    <tr>
      <td><strong>Online (Request path)</strong></td>
      <td>Candidate fetch, hard filters, batch feature read, time decay at exact <code>now()</code>, L1+L2 score, diversity &amp; exploration re-rank, Session Snapshot</td>
      <td><code>&lt; 75 ms</code> p99 inside <code>GET /v1/feed</code></td>
      <td>Redis Session Snapshot (<code>feed_sess:{uid}:{sid}</code>, 5–15 min TTL)</td>
    </tr>
  </tbody>
</table>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Hybrid candidates</span><span class="lz-d">Read ~400 IDs from <code>tl:{uid}</code> (push) + ~100 IDs from pull-tier celebrities (Lessons 6.1–6.2), deduplicated by <code>post_id</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Hard filter</span><span class="lz-d">Drop blocked/muted authors, quarantined spam IDs, and posts already seen in the user&apos;s recent seen-set.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Pipelined Hash Fetch</span><span class="lz-d">One pipelined Redis round-trip runs <code>HGETALL</code>/<code>HMGET</code> across <code>feat:post:{id}</code> hashes + viewer&apos;s offline <code>aff:{uid}</code> hash (~10 ms; <code>MGET</code> only works if features are stored as string keys).</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">L1 Light → L2 Heavy</span><span class="lz-d">Score 500 items with fast log+decay+affinity (~2 ms), take Top 80, run Wilson + safety + rich features (~14 ms).</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Re-rank</span><span class="lz-d">Apply author diversity cap (e.g., max 2 posts/author in Top 10) and inject 1 cold-start exploration slot for fresh 0-like posts.</span></div>
  <div class="lz-step"><span class="lz-k">Step 6</span><span class="lz-t">Freeze &amp; Hydrate</span><span class="lz-d">Save ordered IDs to <code>feed_sess:{uid}:{sid}</code> (TTL 10 min), return HMAC cursor <code>{uid, sid, off}</code> bound to the caller&apos;s <code>uid</code>, hydrate Page 1.</span></div>
</div>

<h4>Production schema (PostgreSQL + Redis Feature Store)</h4>
<p>The DDL and Redis layout below illustrate the production storage contract (not executed directly in this lesson because the authoring sandbox does not run a PostgreSQL/Redis server; the exact relational and scoring logic executes live on <code>node:sqlite</code> in Demo 2 right below):</p>

<pre><code class="language-sql"><span class="tok-comment">-- PostgreSQL production schema (illustrative — equivalent runs on node:sqlite in Demo 2)</span>
<span class="tok-keyword">CREATE TABLE</span> user_author_affinity (
  viewer_id      BIGINT <span class="tok-keyword">NOT NULL</span>,
  author_id      BIGINT <span class="tok-keyword">NOT NULL</span>,
  affinity_score REAL   <span class="tok-keyword">NOT NULL CHECK</span> (affinity_score &gt;= 0 <span class="tok-keyword">AND</span> affinity_score &lt;= 1),
  updated_at     TIMESTAMPTZ <span class="tok-keyword">NOT NULL DEFAULT</span> now(),
  <span class="tok-keyword">PRIMARY KEY</span> (viewer_id, author_id)
);

<span class="tok-keyword">CREATE TABLE</span> post_signal_counters (
  post_id      BIGINT <span class="tok-keyword">PRIMARY KEY</span>,
  impressions  INTEGER <span class="tok-keyword">NOT NULL DEFAULT</span> 0,
  deep_dwells  INTEGER <span class="tok-keyword">NOT NULL DEFAULT</span> 0,
  likes        INTEGER <span class="tok-keyword">NOT NULL DEFAULT</span> 0,
  comments     INTEGER <span class="tok-keyword">NOT NULL DEFAULT</span> 0,
  shares       INTEGER <span class="tok-keyword">NOT NULL DEFAULT</span> 0,
  hides        INTEGER <span class="tok-keyword">NOT NULL DEFAULT</span> 0,
  reports      INTEGER <span class="tok-keyword">NOT NULL DEFAULT</span> 0,
  safety_state TEXT    <span class="tok-keyword">NOT NULL DEFAULT</span> <span class="tok-string">'ok'</span> <span class="tok-comment">-- 'ok' | 'demoted' | 'quarantined'</span>
);</code></pre>

<pre><code class="language-text"># Redis Feature Store &amp; Session Snapshot keys (illustrative — same data model as Demo 2)
HSET feat:post:{postId} imp 900 dwell 380 like 145 cmt 42 share 31 hide 0 rpt 0   # EXPIRE 604800 (7d)
HSET aff:{viewerId} gv_minh 0.95 friend_an 0.85 clb_it 0.65                       # Refreshed offline hourly
SET  feed_sess:{viewerId}:{sessionId} "[1004,1006,1011,1009,1005,...]" EX 600     # Frozen re-ranked list (10 min)</code></pre>

<h4>Why ranked feeds break chronological cursors — and how Session Snapshots fix it</h4>
<p>In <a href="/courses/system-design/learn?lessonSlug=sysd-6-2-luu-feed">Lesson 6.2</a>, our composite cursor <code>(timestamp_ms, post_id)</code> worked cleanly because a post&apos;s creation timestamp <strong>never changes</strong>. In a ranked feed, <strong>every post&apos;s score changes continuously</strong> as new likes, hides, and elapsed minutes arrive — and re-ranking injects lower-scored <code>[EXPLORE]</code> posts onto Page 1! If Page 1 ends at <code>score = 1.142</code> and ten seconds later the client asks for Page 2 with <code>WHERE score &lt; 1.142</code>:</p>
<ul>
  <li><strong>Duplicate post bug:</strong> A post you <em>already saw</em> on Page 1 receives hides and drops from <code>1.579</code> below <code>1.142</code> (and any lower-scored <code>[EXPLORE]</code> post already shown on Page 1 sits below <code>1.142</code>) → they show up a <strong>second time</strong> on Page 2!</li>
  <li><strong>Skipped post bug:</strong> A post waiting on Page 2 (<code>#1012</code>) suddenly receives 90 likes and jumps above <code>1.142</code> → it is now <em>above</em> your cursor, so you <strong>never see it</strong> on Page 1 or Page 2!</li>
</ul>
<p><strong>The production fix (plus owner-bound HMAC security):</strong> Freeze the <em>already re-ranked</em> post ID list for the current scroll session in Redis under a user-scoped key (<code>feed_sess:{uid}:{sessionId}</code>, TTL 5–15 minutes) and issue an HMAC-signed opaque cursor encoding <code>{ uid, sid, off }</code>. Why sign with HMAC? <strong>Signing prevents a client from tampering with <code>off</code> or forging arbitrary <code>sid</code> values.</strong> Yet HMAC alone does <em>not</em> stop User B from copying a leaked cursor belonging to User A and replaying it — so you must <strong>bind <code>uid</code> into both the signed payload and the Redis key</strong>, verify the HMAC first, assert <code>decoded.uid === authUser.id</code> (taken from the caller&apos;s verified JWT/session, never from query parameters), and read strictly <code>feed_sess:{authUser.id}:{decoded.sid}</code>. Because Lesson 6.2 kept the cursor opaque, <strong>mobile and web clients require zero API contract changes</strong>! Page 2+ slices straight from the frozen snapshot (0 duplicates, 0 skips, ~<code>30 ms</code> est.), while pull-to-refresh creates a brand-new <code>sessionId</code> and re-ranks fresh posts. Remember to still hydrate from the post store so deleted posts never leak out of a 10-minute snapshot.</p>

<p>Demo 2 (<code>chay/sysd-6-3-xep-hang/02-pipeline-offline-online-va-session-cursor.mjs</code>) builds this entire two-stage pipeline, re-ranker (Author Diversity + Cold-Start Exploration), and Session Snapshot paginator on <code>node:sqlite</code>, then benchmarks scoring 500 vs. 5,000 candidates:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-6-3-xep-hang/02-pipeline-offline-online-va-session-cursor.mjs (excerpt: scoring &amp; Wilson bound)</span>
function wilsonLowerBound(positive, total, z = 1.96) {
  if (total &lt;= 0) return 0;
  const p = Math.min(1, positive / total);
  const z2 = z * z;
  const num = p + z2 / (2 * total) - z * Math.sqrt((p * (1 - p) + z2 / (4 * total)) / total);
  return Math.max(0, num / (1 + z2 / total));
}

function scoreHybrid(row, gravity = GRAVITY) {
  const posRaw = row.likes * 1.0 + row.comments * 3.0 + row.shares * 6.0 + row.deep_dwells * 0.5;
  const negRaw = row.hides * 4.0 + row.reports * 10.0;
  const engLog = Math.log1p(posRaw) - 0.85 * Math.log1p(negRaw);
  const wilson = wilsonLowerBound(row.likes + row.comments + row.shares, row.impressions);
  const decay = 1 / Math.pow(row.created_age_hours + 2, gravity);
  const affinityBoost = 1 + 1.2 * row.affinity;
  const rawScore = Math.max(0.01, (engLog + 4.0 * wilson) * affinityBoost) * decay;
  const negRate = (row.hides + row.reports * 2) / Math.max(10, row.impressions);
  const safetyMult = negRate &gt; 0.02 ? Math.max(0.05, 1 - negRate * 12) : 1.0;
  return rawScore * safetyMult;
}</code></pre>

<p>Actual output measured on the authoring machine (macOS arm64, Node v26.8.1 — one run; timing in Part C will differ on your CPU):</p>

<div class="out">=== PHAN A: SO SANH 4 CHE DO XEP HANG (GRAVITY=1.5, MAX_PER_AUTHOR=2) ===
Kiem chung Wilson Lower Bound (chan bay mau nho):
  - Bai #1012 (1 like / 1 imp = 100.0% tho)    -&gt; Wilson 95% = 20.7%
  - Bai #1004 (218 tuong tac / 900 imp = 24.2%) -&gt; Wilson 95% = 21.5%

1) Chronological (thuan thoi gian -&gt; bi xa bai spam chiem Top 3!):
  #1 [1001] spam_poster | age=0.05h | Ban khoa hoc cap toc #1 (xa bai)
  #2 [1002] spam_poster | age=0.08h | Ban khoa hoc cap toc #2 (xa bai)
  #3 [1003] spam_poster | age=0.12h | Ban khoa hoc cap toc #3 (xa bai)
  #4 [1009] new_student | age=0.25h | Hoi loi Docker exit 137 tren VPS 6GB (bai moi)
  #5 [1012] lucky_one   | age=1.00h | Bai 1 view 1 like (100% ty le tho!)
  #6 [1008] rage_bait   | age=1.20h | Tranh cai gay gat cau tuong tac (nhieu an)

2) Naive Linear (khong decay/tin hieu am -&gt; bai 5 ngay + rage-bait len top!):
  #1 [1007] viral_old   | score=3520.000 | Meme sinh vien di thuc tap (bai cu 5 ngay)
  #2 [1005] gv_minh     | score=672.000 | Doi lich bao ve do an SWP391 sang Thu 6
  #3 [1004] clb_it      | score=426.000 | Lich thi thu OJT FPT Software + bo de
  #4 [1008] rage_bait   | score=390.000 | Tranh cai gay gat cau tuong tac (nhieu an)
  #5 [1006] friend_an   | score=156.000 | Chia se note hoc Redis &amp; System Design
  #6 [1011] clb_it      | score=143.000 | Tong ket hackathon tuan truoc

3) Hybrid Score + Re-ranking (Diversity + Exploration):
  #1 [1004] clb_it      | score=1.763 | Lich thi thu OJT FPT Software + bo de
  #2 [1006] friend_an   | score=1.579 | Chia se note hoc Redis &amp; System Design
  #3 [1011] clb_it      | score=1.142 | Tong ket hackathon tuan truoc
  #4 [1009] new_student | score=0.149 | Hoi loi Docker exit 137 tren VPS 6GB (bai moi) [EXPLORE]
  #5 [1005] gv_minh     | score=1.142 | Doi lich bao ve do an SWP391 sang Thu 6
  #6 [1012] lucky_one   | score=0.355 | Bai 1 view 1 like (100% ty le tho!)

=== PHAN B: BAY PHAN TRANG KHI DIEM DOI GIUA TRANG 1 VA TRANG 2 ===
Trang 1 (5 bai da re-rank):        [1004, 1006, 1011, 1009, 1005] (nguong cuoi P1 score=1.142)
Live Cursor (score &lt; 1.142) P2: [1010, 1006, 1009, 1008, 1007] -&gt; Trung=2 (1006,1009), Bo sot bai nhay hang=1 (1012)
Session Snapshot Cursor P2:        [1012, 1008, 1007, 1003, 1002] -&gt; HMAC+uid hop le=CO, Trung=0, Bo sot=0
Thu dung cursor cua u_cuong bang u_other_user: bi chan (UID_MISMATCH)

=== PHAN C: DO HIEU NANG THUC TE TREN MAY SOAN (500 vs 5,000 UNG VIEN) ===
Cham + sort 500 ung vien (TB 100 lan):   0.118 ms/request
Cham + sort 5,000 ung vien (TB 100 lan): 1.333 ms/request (cham hon 11.3x)
Luu y: day moi la cong thuc JS thuan (chua tinh mang + pipeline HGETALL/HMGET Redis + ML model).</div>

<p>Read every line of that output carefully:</p>
<ul>
  <li><strong>Chronological fails to spam flooding:</strong> <code>spam_poster</code> hijacked positions <code>#1, #2, #3</code> simply by posting three ads in 7 minutes.</li>
  <li><strong>Naive linear fails to age and rage-bait:</strong> A 5-day-old meme (<code>#1007</code>) locked down <code>#1</code>, while the high-hide rage-bait post (<code>#1008</code>) climbed to <code>#4</code>.</li>
  <li><strong>Hybrid + Re-ranking fixes all four issues at once:</strong> High-value posts from close authors (<code>#1004</code>, <code>#1006</code>, <code>#1005</code>) lead the feed; <code>clb_it</code>&apos;s third post (<code>#1010</code>) is deferred out of Page 1 by the <code>MAX_PER_AUTHOR = 2</code> diversity cap (so Page 1 in Part B is identically <code>[1004, 1006, 1011, 1009, 1005]</code>); brand-new zero-like post <code>#1009</code> gets a fair chance via slot <code>#4 [EXPLORE]</code> to escape the cold-start deadlock; and both spam and rage-bait drop out of Top 6.</li>
  <li><strong>Pagination &amp; cursor-binding proof:</strong> Starting from that exact re-ranked Page 1, Live Cursor pagination simultaneously <strong>duplicated 2 posts</strong> (<code>#1006</code> which dropped below <code>1.142</code> after hides, plus <code>#1009</code> which was already injected on Page 1 via <code>[EXPLORE]</code>) and <strong>silently dropped <code>#1012</code></strong> (which surged above <code>1.142</code>). The owner-bound HMAC Session Snapshot cursor delivered <code>0</code> duplicates and <code>0</code> skips — and rejected <code>u_other_user</code> trying to replay <code>u_cuong</code>&apos;s cursor with <code>UID_MISMATCH</code>.</li>
  <li><strong>CPU scaling proof:</strong> Scoring and sorting 5,000 candidates took <strong><code>11.3×</code></strong> longer than 500 candidates (<code>1.333 ms</code> vs. <code>0.118 ms</code>) even in pure JS — before adding Redis pipelined <code>HGETALL</code>/<code>HMGET</code> reads or ML inference. Cutting the candidate pool early is mandatory.</li>
</ul>

<h3>5. Stopping spam from hijacking the top: five-layer anti-gaming defense</h3>

<p>The moment your feed uses engagement scores, you create a financial incentive for attackers. Think like an adversary — how do real spammers attack a scored feed?</p>

<ul>
  <li><strong>Click farms &amp; bot rings:</strong> A scammer posts a fraudulent link and pays 60–500 newly created accounts to like it within 60 seconds so the post rockets to #1 before moderators notice.</li>
  <li><strong>Smart bots that fake dwell time:</strong> Once attackers notice instant likes are ignored, they add <code>sleep(2000)</code> before calling <code>POST /likes</code> — yet they still run out of a handful of cheap proxy subnets (<code>/24</code>) using fresh accounts.</li>
  <li><strong>Rage-bait / engagement bait:</strong> &quot;Comment YES if you agree!&quot; or provocative rumors that farm real human comments while annoying a large share of viewers into clicking Hide or Report.</li>
  <li><strong>Author flooding:</strong> A commercial account blasts 5–10 promotional posts back-to-back to saturate the candidate pool.</li>
</ul>

<p>A single rule never stops all four attacks. Production ranking pipelines use <strong>five layers of defense-in-depth</strong> before engagement events can move a post to the top:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Layer 1</span><span class="lz-t">Account Trust Weight</span><span class="lz-d">Scale each actor&apos;s vote by <code>0.05..1.0</code> based on account age, email/phone verification, and prior strikes. Brand-new unverified accounts cannot equal 1-year verified students.</span></div>
  <div class="lz-step"><span class="lz-k">Layer 2</span><span class="lz-t">Dwell-Time Gate</span><span class="lz-d">Require minimum viewport dwell (e.g., <code>&gt;= 1,500 ms</code>) before a like counts toward ranking score — silently dropping blind API click bots.</span></div>
  <div class="lz-step"><span class="lz-k">Layer 3</span><span class="lz-t">Unique-Actor Subnet Cap</span><span class="lz-d">Cap unique actors per <code>/24</code> subnet (or device fingerprint/co-engagement cluster) per post — stopping smart bots that added <code>sleep(2s)</code> from one proxy farm.</span></div>
  <div class="lz-step"><span class="lz-k">Layer 4</span><span class="lz-t">Velocity Anomaly Freeze</span><span class="lz-d">If engagement spikes sharply in 1 minute while the share of trusted accounts is low (<code>&lt; 35%</code>), freeze the score boost and route the post to shadow moderation review.</span></div>
  <div class="lz-step"><span class="lz-k">Layer 5</span><span class="lz-t">Demotion &amp; Diversity Cap</span><span class="lz-d">Apply heavy penalties to Hide/Report rates (sinking rage-bait) and exponential decay per repeated author (sinking author flooding).</span></div>
</div>

<div class="callout warn"><p><strong>Campus Wi-Fi edge case (do not block shared NAT blindly!):</strong> On a university campus like FPTU, hundreds of real students share one public NAT IP / subnet. That is why Layer 3 should <strong>never</strong> hard-block or ban an IP: instead, combine subnet caps with <strong>Layer 1 Account Trust</strong> (exempting or raising caps for verified aged accounts) and <strong>device/session fingerprints</strong>, and only trigger Layer 4 quarantine when <em>both</em> velocity spikes <em>and</em> the trusted-account ratio is suspiciously low.</p></div>

<p>Demo 3 (<code>chay/sysd-6-3-xep-hang/03-chong-spam-va-click-farm.mjs</code>) pits a naive scorer against this five-layer defense under a live simulated attack: <strong>60 bots</strong> attack scam post <code>#2001</code> in one minute (34 naive bots with <code>300 ms</code> dwell + 26 &quot;smarter&quot; bots that deliberately sleep <code>2,100 ms</code> to bypass Layer 2, all sharing two <code>/24</code> subnets), alongside a rage-bait post (<code>#2004</code>), an author flooding 3 ads (<code>#2005–#2007</code>), and two genuine high-value posts (<code>#2002</code>, <code>#2003</code>) — crucially, on <code>#2002</code>, <strong>12 verified real students (<code>stu_1..stu_12</code>, <code>tw = 1.0</code>) all share one campus Wi-Fi NAT subnet (<code>103.101.160.0/24</code>, 4× above <code>MAX_PER_SUBNET = 3</code>)</strong> so we can directly verify that Layer 3 exempts trusted accounts:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-6-3-xep-hang/03-chong-spam-va-click-farm.mjs (excerpt: layers 1–3 per event)</span>
if (e.dwell_ms &lt; MIN_DWELL_MS) { droppedDwell++; continue; }   <span class="tok-comment">// Layer 2: Dwell-time gate</span>

if (tw &lt; 0.7) {                                                <span class="tok-comment">// Layer 3: Subnet cap ONLY for low-trust accounts</span>
  let actorsInSubnet = subnetCounts.get(e.subnet);             <span class="tok-comment">// (verified aged students on campus NAT are exempt)</span>
  if (!actorsInSubnet) { actorsInSubnet = new Set(); subnetCounts.set(e.subnet, actorsInSubnet); }
  if (!actorsInSubnet.has(e.actor_id) &amp;&amp; actorsInSubnet.size &gt;= MAX_PER_SUBNET) {
    droppedSubnet++; continue;
  }
  actorsInSubnet.add(e.actor_id);
}

effPos += WEIGHT_BY_TYPE[e.event_type] * tw;                   <span class="tok-comment">// Layer 1: Account Trust Weight</span></code></pre>

<p>Actual output on the authoring machine (macOS arm64, Node v26.8.1):</p>

<div class="out">=== MO PHONG TAN CONG CLICK FARM (60 BOT, DWELL &lt; 1500ms, SUBNET CAP=3) ===

1) TRUOC PHONG THU (Bo cham diem ngay tho - khong loc bot/tin hieu am):
  #1 [2001] score= 9.81 | SPAM: Link dau tu lai 300% (duoc bot click farm bom)
  #2 [2004] score= 9.01 | RAGE-BAIT: Bai gay war cau binh luan (nhieu an/bao cao)
  #3 [2002] score= 7.23 | THAT: Tai lieu on tap System Design + de mau OJT
  #4 [2003] score= 6.97 | THAT: Giai thich loi deadlock PostgreSQL do an SWP391
  #5 [2005] score= 3.63 | FLOOD #1: Quang cao ban phim gia re
  #6 [2006] score= 3.45 | FLOOD #2: Quang cao tai nghe gia re
  #7 [2007] score= 3.28 | FLOOD #3: Quang cao chuot gia re

2) SAU PHONG THU 5 LOP (Trust Weight + Dwell Gate + Subnet Cap + Velocity Freeze + Demotion/Diversity):
  #1 [2002] score= 7.23 | effPos= 92.0 effNeg=  0.0 | OK                              | THAT: Tai lieu on tap System Design + de mau OJT
  #2 [2003] score= 6.97 | effPos= 53.0 effNeg=  0.0 | OK                              | THAT: Giai thich loi deadlock PostgreSQL do an SWP391
  #3 [2005] score= 3.63 | effPos=  5.0 effNeg=  0.0 | OK                              | FLOOD #1: Quang cao ban phim gia re
  #4 [2006] score= 1.55 | effPos=  5.0 effNeg=  0.0 | DIVERSITY_PENALTY(#2)           | FLOOD #2: Quang cao tai nghe gia re
  #5 [2007] score= 0.66 | effPos=  5.0 effNeg=  0.0 | DIVERSITY_PENALTY(#3)           | FLOOD #3: Quang cao chuot gia re
  #6 [2001] score= 0.05 | effPos=  0.6 effNeg= 16.5 | QUARANTINED(velocity+low_trust) | SPAM: Link dau tu lai 300% (duoc bot click farm bom)
  #7 [2004] score= 0.01 | effPos= 67.0 effNeg=126.0 | DEMOTED(neg_signals)            | RAGE-BAIT: Bai gay war cau binh luan (nhieu an/bao cao)

=== CHI TIET PHONG THU CHIEU SAU VOI BAI CLICK FARM #2001 ===
Tong su kien bom trong 1 phut: 60 | Ty le tai khoan tin cay: 0.0%
Bi loai o Lop 2 Dwell Gate (&lt;1500ms): 34 | Bi loai o Lop 3 Subnet Cap (tw&lt;0.7): 20
Lop 1 Trust Weight giu lai effPos: 0.62 (tu 60 like gia!) | Lop 4+5: QUARANTINED(velocity+low_trust)

=== KIEM CHUNG WI-FI NAT TRUONG HOC VOI BAI THAT #2002 ===
12 sinh vien xac thuc (tw=1.0) chung NAT 103.101.160.0/24 (&gt; cap 3): bi loai o Lop 3 = 0 | effPos giu nguyen = 92.0</div>

<p>Look at how defense-in-depth dismantled the attack layer by layer: under the naive ranker, the scam click farm took <strong><code>#1</code></strong> and rage-bait took <strong><code>#2</code></strong>, pushing both real posts down to <code>#3–#4</code>. Under the hardened pipeline, Layer 2 dropped the <code>34</code> instant bots; Layer 3 (restricted to <code>tw &lt; 0.7</code>) caught <code>20</code> of the <code>26</code> &quot;smart&quot; low-trust bots that faked 2.1s dwell time; Layer 1 crushed the remaining <code>6</code> bots down to just <strong><code>effPos = 0.62</code></strong> (out of 60 fake likes!); and Layer 4 spotted <code>60</code> events/min at <code>0.0%</code> trusted ratio and quarantined <code>#2001</code> to <code>0.05</code>. Meanwhile, rage-bait <code>#2004</code> was demoted to <code>#7</code>, author flooding was compressed by diversity penalties, and the two genuine posts returned cleanly to <strong><code>#1</code> and <code>#2</code></strong> — and the campus NAT check confirms all <code>12</code> verified students sharing <code>103.101.160.0/24</code> (&gt; cap <code>3</code>) suffered <code>0</code> Layer-3 drops (<code>effPos = 92.0</code> intact). Keep the remaining trade-off in mind: a brand-new <em>unverified</em> freshman on shared campus Wi-Fi will still hit the low-trust cap until they verify their campus email or build account age.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Returning explicit anti-spam error messages to bots.</strong> Never reply <code>400 { "error": "Like ignored because dwell_ms &lt; 1500 or subnet cap reached" }</code>. Giving attackers real-time oracle feedback lets them reverse-engineer every threshold in 10 minutes! Always accept the UI action normally (<code>200 OK</code> so the bot thinks it succeeded, paired with upstream rate limits from <a href="/courses/system-design/learn?lessonSlug=sysd-5-1-thuat-toan">Chapter 5</a> to cap raw volume), while <strong>silently discounting</strong> untrusted votes inside the ranking ingestion pipeline and applying <strong>shadow demotion</strong>.</p></div>

<h3>6. What if…? — Four production incidents and graceful degradation</h3>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">What if the Ranking Service or Feature Store times out (&gt; 60 ms) or crashes?</div><div class="lz-nsub">Apply Google SRE <strong>graceful degradation</strong>: wrap the ranking call in a strict timeout (e.g., <code>60 ms</code>) + circuit breaker. On timeout or 5xx, immediately fall back to the chronological Hybrid list from <a href="/courses/system-design/learn?lessonSlug=sysd-6-2-luu-feed">Lesson 6.2</a> (<code>tl:{uid}</code> + celeb merge). Users still read fresh posts instead of seeing a 500 blank screen!</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">What if a feedback loop starves new creators (&quot;rich get richer&quot;)?</div><div class="lz-nsub">Posts at #1 get 10× more views simply because they are at #1 (<strong>position bias</strong>), earning more likes and staying at #1 while new creators sit at 0 impressions. Reserve 5–10% exploration slots (like <code>[EXPLORE]</code> in Demo 2) to test fresh posts with small audiences, and log serving position so offline model training corrects for position bias.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">What if a new scoring formula spikes Hide/Report rates right after deploy?</div><div class="lz-nsub">Never hardcode ranking weights inside compiled application code without a versioned config/feature flag. Roll out new weights via <strong>Shadow Mode → 1% → 10% → 50% A/B test</strong> with automated rollback triggers on guardrail metrics (p99 latency, fallback rate, hide/report rate) so you can revert in seconds without redeploying containers.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">What if a post is deleted or banned while sitting inside a 10-minute Session Snapshot?</div><div class="lz-nsub">Session Snapshots store <strong>IDs only</strong>, never full post JSON. Every page request still hydrates through the post cache / database and checks <code>deleted_at IS NULL</code> and <code>safety_state != &apos;quarantined&apos;</code>, silently dropping removed items just as we enforced in Lessons 6.1–6.2.</div></div></div>
</div>

<h3>7. How companies actually do this</h3>

<ul>
  <li><strong>Evolve in stages — do not jump to Deep Learning on day one:</strong> Real teams follow four clear steps: (1) Chronological feed until users follow enough accounts that good posts get buried; (2) Simple deterministic formula (log engagement + gravity time decay + negative penalty + basic diversity cap); (3) Two-stage Hybrid pipeline (Offline affinity + Redis Feature Store + Online L1/L2 + Session Snapshot); (4) Learned ML models (GBDT / neural two-tower rankers — covered in <a href="/courses/system-design/learn?lessonSlug=sysd-10-2-goi-y">Lesson 10.2</a>, and you will study ML fundamentals in <a href="/courses/machine-learning">/courses/machine-learning</a>).</li>
  <li><strong>Learn from documented ranking-metric incidents in industry:</strong> Signal design has massive real-world consequences. In <strong>August 2012</strong>, <strong>YouTube</strong> documented moving from raw clicks/views to <strong>watch time</strong> (Eric Meyerson, <em>&quot;YouTube Now: Why We Focus on Watch Time&quot;</em>, YouTube Creator Blog) because click-based ranking rewarded misleading thumbnails that viewers abandoned immediately. Conversely, after <strong>Facebook</strong>&apos;s <strong>January 11, 2018</strong> News Feed overhaul toward <strong>Meaningful Social Interactions (MSI)</strong> (Adam Mosseri &amp; Mark Zuckerberg, <em>&quot;Bringing People Closer Together&quot;</em>, Facebook Newsroom), internal company research reported in <em>The Wall Street Journal</em>&apos;s <em>&quot;The Facebook Files&quot;</em> (September 2021) showed that heavily weighting comments and angry reactions amplified divisive, outrage-driven content. Both cases reinforce the same engineering rule: optimize for implicit retention + explicit negative guardrails, not raw click/comment volume.</li>
  <li><strong>Shadow Mode &amp; A/B Testing before 100% rollout:</strong> Before changing ranking weights for real users, teams run the new scorer in <em>Shadow Mode</em> (compute scores asynchronously, log them, do not serve them) to verify CPU/latency and inspect top-10 diffs, then run controlled A/B tests comparing a <strong>North Star Metric</strong> (meaningful engagements, 7-day retention) against <strong>Guardrail Metrics</strong> (p99 latency, hide/report rate, fallback rate, creator diversity).</li>
  <li><strong>Always log score breakdowns &amp; isolate test environments:</strong> Every production ranker logs sampled <code>(viewer_id, post_id, rank_pos, feature_snapshot, score_components, model_version)</code> to an analytics pipeline (you will explore event pipelines in <a href="/courses/data-engineering">/courses/data-engineering</a>) so engineers can answer &quot;why did this spam post rank #1?&quot; in minutes. And just like the <code>cuongthai.com</code> incident on <strong>10/10/2026</strong> (where dev tests polluted production R2 storage and triggered real emails) and the <strong>03/07/2026</strong> deploy race, keep ranking experiments strictly sandboxed with separate Feature Store namespaces and single-pipeline config rollouts.</li>
  <li><strong>Respect upstream proxy &amp; API timeouts:</strong> Recall that <code>cuongthai.com</code> sits behind Cloudflare (which aborts requests past ~100–125 s with 524) and applies layered anti-spam quotas (per-minute, per-day, per-IP) on AI questions. Feed ranking applies the exact same mindset at tighter scale: enforce a hard <code>50–60 ms</code> budget on the ranker, and keep anti-spam quotas layered across edge rate limits (<a href="/courses/system-design/learn?lessonSlug=sysd-5-4-dat-dau">Lesson 5.4</a>) and ranking trust weights.</li>
</ul>

<h3>8. What interviewers will ask</h3>

<ol>
  <li><strong>[Intern / Fresher] &quot;Why can&apos;t we just sort the feed by <code>ORDER BY likes DESC</code> or <code>created_at DESC</code>?&quot;</strong>
    <br><em>Model answer:</em> Pure <code>created_at DESC</code> lets noisy spammers flood the top and buries high-value posts while a user is away; pure <code>likes DESC</code> freezes 5-day-old viral posts at #1 forever and rewards clickbait. A practical starting point combines logarithmic engagement (diminishing returns), negative-signal penalties (hide/report), and time decay <code>1 / (age + 2)^G</code>.
    <br><em>Follow-up &quot;why?&quot;:</em> &quot;Why use <code>log1p</code> instead of raw like counts, and why add <code>+2</code> to age in hours?&quot; (Answer: diminishing returns prevent viral lock-in and force spammers into exponential cost; <code>+2</code> avoids division-by-zero spikes when a 10-second-old post gets 1 like.)
    <br><em>Common mistake:</em> Suggesting &quot;let&apos;s train a neural network&quot; before explaining basic signals, time decay, and negative feedback.</li>
  <li><strong>[1–2 years] &quot;How do you paginate a ranked feed without repeating or skipping posts when scores keep changing?&quot;</strong>
    <br><em>Model answer:</em> Unlike chronological timestamps, ranking scores mutate every second — and re-ranking injects low-score exploration posts onto Page 1. Querying live <code>score &lt; cursorScore</code> duplicates posts that dropped from Page 1 (plus exploration slots) and skips posts that jumped above the threshold. Instead, freeze the re-ranked ID list per scroll session in Redis under a user-scoped key (<code>feed_sess:{uid}:{sid}</code>, 5–15 min TTL) and issue an HMAC-signed opaque cursor <code>{uid, sid, off}</code>: HMAC prevents tampering with <code>off</code>/<code>sid</code>, while binding and checking <code>decoded.uid === authUser.id</code> stops another user from copying and replaying someone else&apos;s session cursor. Pull-to-refresh starts a new session.
    <br><em>Follow-up &quot;why?&quot;:</em> &quot;What if a post in that 10-minute snapshot gets deleted or flagged as spam?&quot; (Answer: the snapshot stores IDs only; every page hydrates live post bodies and filters out tombstones/quarantined items.)
    <br><em>Common mistake:</em> Reusing chronological <code>(score, post_id)</code> keyset pagination without realizing scores are mutable, or signing only <code>{sid, off}</code> without binding <code>uid</code>.</li>
  <li><strong>[2–3 years] &quot;Should you compute feed scores offline or online?&quot;</strong>
    <br><em>Model answer:</em> Neither extreme scales cleanly alone. Pure online heavy scoring on 2,000 candidates burns <code>360 ms</code> CPU/req (blowing a 150 ms p99 SLO and needing hundreds to a thousand+ rank servers even with caching); pure offline precomputation wastes CPU on millions of dormant users and serves stale feeds. Production systems split work: <strong>Offline</strong> batch computes slow features (30-day user-author affinity, account trust), <strong>Near-line</strong> streams update hot post Hash counters (<code>feat:post:{id}</code>) in Redis, and <strong>Online</strong> reads them in one pipelined <code>HGETALL</code>/<code>HMGET</code> round-trip and runs a two-stage funnel (500 Light → 80 Heavy, <code>16.4 ms</code> CPU/req, ~<code>70 ms</code> estimated sequential latency — validated via load testing) plus Session Snapshot caching.
    <br><em>Follow-up &quot;why?&quot;:</em> &quot;What happens if the Ranking Service or Feature Store goes down?&quot; (Answer: strict 60 ms timeout + circuit breaker falling back to the chronological Hybrid feed so availability stays intact.)
    <br><em>Common mistake:</em> Saying &quot;precompute every user&apos;s ranked feed every minute in Redis&quot; without calculating QPS/RAM for dormant users, or calling <code>MGET</code> on Redis Hash keys instead of pipelining <code>HGETALL</code>/<code>HMGET</code>.</li>
  <li><strong>[Senior 3+ years] &quot;An attacker buys 500 accounts to boost a scam post to #1. They already added <code>sleep(2s)</code> before liking. How do you stop them without banning a university Wi-Fi NAT?&quot;</strong>
    <br><em>Model answer:</em> Use layered defense-in-depth and silent discounting: (1) weight votes by Account Trust (age, verification, history); (2) cap unique actors per <code>/24</code> subnet only for low-trust accounts (protecting verified students on campus NAT); (3) detect velocity spikes paired with low trusted-account ratios and freeze the score into shadow moderation review; (4) apply heavy negative-signal demotion when real users report/hide; and (5) return normal <code>200 OK</code> responses instead of leaking which threshold tripped.
    <br><em>Follow-up &quot;why?&quot;:</em> &quot;How do you verify your anti-spam rule didn&apos;t accidentally suppress genuine breaking news from a new lecturer account?&quot; (Answer: shadow-mode replay, trusted-domain verification for faculty/official accounts, and monitoring false-positive appeal rates + exploration slot impressions.)
    <br><em>Common mistake:</em> Relying only on IP rate limiting or returning detailed block errors that teach the bot author how to bypass the rule.</li>
</ol>

<h3>9. Step-by-step: run all three demos on your machine</h3>

<p>All three demos require only <strong>Node 22+</strong> (Mac, Windows, or Linux — no external packages or Docker required). Note: <code>node:sqlite</code> runs without flags starting in Node 22.13 / 23.4; if you are on an older Node 22.x build, add <code>--experimental-sqlite</code> right after <code>node</code>:</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Latency budget, 4 ranking architectures, and Feature Store RAM</span>
node chay/sysd-6-3-xep-hang/01-uoc-luong-ngan-sach-ranking.mjs

<span class="tok-comment"># 2. Two-stage scoring, Wilson bound, Session Snapshot pagination &amp; 500 vs 5,000 benchmark</span>
node chay/sysd-6-3-xep-hang/02-pipeline-offline-online-va-session-cursor.mjs

<span class="tok-comment"># 3. Click-farm (60 bots) + rage-bait + author flooding vs. 5-layer anti-spam defense</span>
node chay/sysd-6-3-xep-hang/03-chong-spam-va-click-farm.mjs</code></pre>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Stress-test the latency budget &amp; cache hit rate (Demo 1):</strong> Run <code>CANDIDATE_K=1000 HEAVY_K=150 CACHE_HIT_RATE=0.20 node chay/sysd-6-3-xep-hang/01-uoc-luong-ngan-sach-ranking.mjs</code>. Observe how 1-Stage Heavy breaks the <code>150 ms</code> budget (<code>234.0 ms</code> est., <code>VO +84.0 ms</code>) while 2-Stage Hybrid stays at <code>85.0 ms</code> est., and how dropping the session cache hit rate from 45% to 20% pushes cached Hybrid cost from <code>$10,000</code> to <code>$25,040/month</code> (still <code>5.6×</code> cheaper than cached 1-Stage Heavy at <code>$140,240/month</code>).</li>
    <li><strong>Tune gravity and diversity caps (Demo 2):</strong> Run <code>GRAVITY=2.2 MAX_PER_AUTHOR=1 node chay/sysd-6-3-xep-hang/02-pipeline-offline-online-va-session-cursor.mjs</code>. Verify that <code>clb_it</code> now keeps only 1 post (<code>#1004</code>) in the Top 6 (pushing <code>#1011</code> out of Top 6), <code>#1005</code> moves up to <code>#3</code>, and Session Snapshot pagination still reports <code>Trung=0, Bo sot=0</code> (and blocks <code>u_other_user</code> with <code>UID_MISMATCH</code>) while Live Cursor suffers <code>Trung=2 (1009,1006), Bo sot bai nhay hang=2 (1010,1011)</code>.</li>
    <li><strong>Double the click farm &amp; tighten subnet caps (Demo 3):</strong> Run <code>BOT_COUNT=120 MAX_PER_SUBNET=2 MIN_DWELL_MS=1500 node chay/sysd-6-3-xep-hang/03-chong-spam-va-click-farm.mjs</code>. Check that <code>#2001</code> drops <code>69</code> naive bots at Layer 2 Dwell Gate, blocks <code>47</code> low-trust smart bots at Layer 3 Subnet Cap, leaves only <code>effPos = 0.42</code> from 120 fake likes, and still keeps all 12 verified students on campus NAT <code>103.101.160.0/24</code> at <code>bi loai o Lop 3 = 0</code> with real posts <code>#2002</code> (<code>effPos = 92.0</code>) and <code>#2003</code> (<code>effPos = 53.0</code>) intact at <code>#1</code> and <code>#2</code>.</li>
    <li><strong>Mini design exercise (LabFlow AI):</strong> Write a 10-line ranking spec for your own LabFlow campus feed: list (a) your 3 positive and 2 negative signals with weights, (b) what runs offline vs. online, (c) your fallback behavior if ranking exceeds 60 ms, and (d) how you prevent bots on campus Wi-Fi from hijacking Top 1 without blocking legitimate students.</li>
  </ol>
  <p><strong>Done when:</strong> All three modified runs reproduce the exact numbers above (<code>85.0 ms</code> est. / <code>$25,040</code> in Exercise 1; <code>Trung=0, Bo sot=0</code>, <code>UID_MISMATCH</code> blocked, and 1 <code>clb_it</code> post in Top 6 in Exercise 2; <code>effPos = 0.42</code> quarantined and <code>bi loai o Lop 3 = 0</code> for the 12 campus-NAT students on <code>#2002</code> in Exercise 3), and you can explain why owner-bound HMAC Session Snapshot cursors protect ranked pagination.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Multi-stage Ranking Funnel</span><span class="v">Splitting ranking into Candidate Generation → Hard Filter → Light Scoring → Heavy Scoring → Re-ranking to fit inside a strict p99 latency budget.</span></div>
  <div class="kv"><span class="k">Engagement Signals (Positive / Negative)</span><span class="v">User actions (like, comment, share, dwell time vs. hide, report, mute) used to estimate a post&apos;s real value.</span></div>
  <div class="kv"><span class="k">Time Decay (Gravity)</span><span class="v">Dividing score by <code>(age + c)^G</code> so older viral posts naturally sink and fresh posts can surface.</span></div>
  <div class="kv"><span class="k">Wilson Score Lower Bound</span><span class="v">A statistical confidence bound (Wilson, 1927) that prevents tiny-sample posts (1 like / 1 view = 100%) from beating proven posts.</span></div>
  <div class="kv"><span class="k">Feature Store</span><span class="v">Low-latency storage (typically Redis) holding precomputed offline features (user-author affinity) and near-line counters for fast batch reads during online scoring.</span></div>
  <div class="kv"><span class="k">Session Snapshot Cursor</span><span class="v">Freezing a user&apos;s ranked post ID list for 5–15 minutes behind an opaque HMAC cursor so Page 2+ never duplicates or skips posts as live scores shift.</span></div>
  <div class="kv"><span class="k">Cold-Start Exploration</span><span class="v">Reserving a small percentage of feed slots for brand-new posts with zero engagement so they can collect initial feedback.</span></div>
  <div class="kv"><span class="k">Shadow Demotion &amp; Quarantine</span><span class="v">Silently discounting suspected bot votes or freezing suspicious velocity spikes without leaking block rules back to attackers.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Reverse-chronological feeds break once users follow hundreds of accounts: noisy spammers flood the top and good posts vanish while users are busy — yet simple products on a single VPS should stay chronological or use lightweight cached decay before adding heavy pipelines.</li>
  <li>A <strong>two-stage Hybrid pipeline</strong> (500 Light → 80 Heavy + Session Snapshot cache) keeps estimated sequential latency at <code>70.4 ms</code> inside a <code>150 ms</code> p99 SLO (validate real p99 by load testing), and cuts cost <code>19.2×</code> apples-to-apples against cached Pure Online (up to <code>34.9×</code> model upper bound vs. uncached Pure Online) — driven primarily by cutting per-request scoring CPU from <code>360.0 ms</code> to <code>16.4 ms</code>.</li>
  <li>Healthy scoring combines <strong>log-scaled positive signals</strong> (explicit + implicit dwell/watch time, as YouTube proved in 2012), <strong>strong negative-signal penalties</strong> (hide/report — avoiding Goodhart&apos;s Law traps like Facebook&apos;s 2018 MSI outrage amplification), <strong>time decay</strong>, <strong>Wilson lower bounds</strong> for small samples, and <strong>offline user-author affinity</strong> — with weights tuned by A/B testing rather than hardcoded guesses.</li>
  <li>Ranked scores change every second and re-ranking injects exploration slots, breaking live score cursors (causing duplicates and skips); freezing the re-ranked ID list in a short-lived <strong>Session Snapshot</strong> (<code>feed_sess:{uid}:{sid}</code>) behind an owner-bound HMAC opaque cursor <code>{uid, sid, off}</code> solves pagination safely without changing the client API.</li>
  <li>Stop click farms, rage-bait, and flooding with <strong>five silent layers</strong> — Account Trust Weight, Dwell-Time Gate, Unique-Actor Subnet Cap (respecting shared campus NAT), Velocity Anomaly Freeze, and Negative Demotion + Author Diversity — never leaking rejection thresholds to bots.</li>
  <li>Always protect feed availability with a strict timeout + <strong>chronological fallback</strong>, roll out weight changes via Shadow Mode and A/B tests with guardrail metrics, and hydrate live tombstones so deleted posts never escape a session snapshot.</li>
</ul>

<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation</span><span class="lc-sub">Reference for Hashes, Sorted Sets, pipelining, and TTL patterns used in Feature Stores and Session Snapshots.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Official Documentation</span><span class="lc-sub">Reference for composite primary keys, CHECK constraints, and batch aggregation queries behind offline affinity tables.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google Site Reliability Engineering (SRE Book)</span><span class="lc-sub">Foundational guidance on p99 latency SLOs, error budgets, and graceful degradation when ranking dependencies slow down.</span></span>
</a>
<a class="link-card" href="https://github.com/donnemartin/system-design-primer" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">The System Design Primer</span><span class="lc-sub">Broad reference on caching layers, asynchronous pipelines, and latency-vs-freshness trade-offs in read-heavy systems.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Documentation</span><span class="lc-sub">Reference for built-in node:sqlite, node:crypto (HMAC cursors), and perf_hooks used in this lesson&apos;s three runnable demos.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 6 · Bài 6.3 · Case study: bảng tin và thông báo</span>
<h2>Xếp hạng bảng tin ở quy mô lớn: tín hiệu tương tác, tính điểm offline vs online và chặn spam chiếm đầu feed</h2>
<p class="lead">Ở <a href="/courses/system-design/learn?lessonSlug=sysd-6-1-mo-hinh-feed">Bài 6.1</a> và <a href="/courses/system-design/learn?lessonSlug=sysd-6-2-luu-feed">Bài 6.2</a>, ta đã dựng xong bảng tin theo thời gian (chronological feed) cho <strong>CampusPulse</strong> (LabFlow AI: 10 triệu DAU, 500 triệu lượt đọc feed/ngày) dựa trên fan-out lai (Hybrid Fan-Out), Redis Sorted Set và con trỏ phân trang mờ ký HMAC (HMAC-signed opaque cursor). Nay sản phẩm lớn dần: một sinh viên theo dõi 200+ bạn bè, CLB và giảng viên, và <strong>thứ tự mới nhất lên đầu bắt đầu hỏng</strong> — một tài khoản spam xả 10 bài liên tiếp lúc 7 giờ sáng sẽ chôn vùi thông báo đổi lịch thi của giảng viên đăng trước đó 15 phút. Trong bài này, bạn sẽ lập ngân sách độ trễ <strong>150 ms ở p99</strong> cho đường ống xếp hạng (ranking pipeline), so sánh bốn kiến trúc tính điểm offline/online bằng con số, tự tay chạy bộ chấm điểm 2 tầng + phân trang bằng ảnh chụp phiên (Session Snapshot) trên <code>node:sqlite</code>, và đánh bại cuộc tấn công 60 bot click farm lẫn bài câu tương tác độc hại (rage-bait) bằng 5 lớp phòng thủ.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/api-design/learn?lessonSlug=api-11-3-feed-chat">API &amp; System Design — 11.4 Phỏng vấn: thiết kế API cho news feed</a>: vì sao con trỏ phân trang (cursor) của feed phải là chuỗi mờ (opaque) để sau này đổi từ xếp theo thời gian sang xếp hạng theo điểm mà không làm vỡ hợp đồng <code>/v1/feed</code>. Phần xếp hạng ở bài đó được để ngoài phạm vi — bài này dựng trọn vẹn hệ thống xếp hạng và chống spam từ con số 0, tới mức ngân sách độ trễ, lược đồ dữ liệu, phân trang khi điểm biến động và phòng thủ chạy thật.</p></div>

<p>Toàn bộ kiến thức bài này nối thẳng sang <a href="/courses/system-design/learn?lessonSlug=sysd-6-4-thong-bao">Bài 6.4</a> (hệ thông báo đa kênh, nơi các bài viết điểm cao được đẩy thông báo) và mở đường cho <a href="/courses/system-design/learn?lessonSlug=sysd-10-2-goi-y">Bài 10.2</a> (gợi ý bằng tìm kiếm vector và pipeline học máy) cùng <a href="/courses/system-design/learn?lessonSlug=sysd-10-3-bang-xep-hang">Bài 10.3</a> (bảng xếp hạng thời gian thực và bộ đếm gom lô).</p>

<h3>1. Vì sao bảng tin theo thời gian bắt đầu hỏng khi người dùng theo dõi 200+ tài khoản?</h3>

<p>Xếp theo thời gian ngược (reverse-chronological — <code>ORDER BY created_at DESC</code>) đơn giản, dễ đoán và <strong>là điểm khởi đầu đúng đắn cho mọi sản phẩm còn nhỏ</strong>. Nhưng ngay khi một người dùng theo dõi vài trăm tài khoản và chỉ mở app hai đến ba lần mỗi ngày, ba vết nứt cấu trúc lập tức lộ ra:</p>

<ul>
  <li><strong>Số lượng đè bẹp chất lượng (flooding — xả bài liên tiếp):</strong> Một CLB hoặc tài khoản quảng cáo đăng 10 bài trong năm phút là chiếm trọn màn hình đầu tiên, đẩy tụt thông báo quan trọng đăng từ một tiếng trước.</li>
  <li><strong>Bỏ lỡ bài hay khi đang bận:</strong> Một sinh viên ngồi thực hành 4 tiếng trong phòng lab, bỏ lỡ 150 bài của bạn bè; lúc mở app lại thì bài ghi chú ôn thi hay nhất đã trôi xuống Trang 8.</li>
  <li><strong>Không có lá chắn trước bài rác mới đăng:</strong> Thứ tự thuần thời gian tặng miễn phí vị trí #1 đầu bảng tin cho mọi bài spam mới toanh trong vài phút cho tới khi quản trị viên xoá tay.</li>
</ul>

<p><strong>Liên tưởng đời thường:</strong> Hãy hình dung việc nâng cấp từ một <strong>bảng ghim tờ rơi ở hành lang trường</strong> lên một <strong>bàn biên tập báo sáng</strong>:</p>
<ul>
  <li><strong>Theo thời gian (bảng ghim hành lang):</strong> Ai dán tờ rơi sau cùng thì đè lên tờ dán trước. Một người bán hàng chỉ cần dán 20 tờ liên tiếp là che kín thông báo đổi lịch thi.</li>
  <li><strong>Tín hiệu tương tác (engagement signals — quan sát hành lang):</strong> Biên tập viên để ý sinh viên hay đứng lại đọc lâu tờ nào 30 giây (<em>dwell time</em> — thời gian dừng đọc), ghi chú bàn luận (<em>comment</em>), hay chụp gửi cho bạn (<em>share</em>) — và cả những tờ khiến sinh viên nhăn mặt quay đi hoặc gỡ xuống (<em>hide / report</em> — tín hiệu âm).</li>
  <li><strong>Tính điểm offline vs online (ca đêm + ca sáng):</strong> Tổng biên tập không thể đọc kỹ 5.000 bài nháp trong 50 mili-giây ngay lúc mỗi sinh viên bước tới quầy. Vì thế <em>ca đêm (Offline — chạy nền theo lô)</em> tính sẵn độ thân thiết giữa từng người đọc với từng tác giả (affinity) và điểm uy tín nền của tác giả; còn <em>ca sáng (Online — ngay lúc đọc)</em> chỉ nhặt khoảng 500 ứng viên mới, bỏ bài rác, chấm kỹ top 80 bài, rồi xếp trang nhất sao cho không tác giả nào chiếm liền bốn ô (<em>Re-ranking — tái xếp hạng</em>).</li>
  <li><strong>Chống spam (nhận diện cò mồi vỗ tay thuê):</strong> Nếu một kẻ lừa đảo thuê 60 người đứng vỗ tay ầm ĩ trước tờ quảng cáo trong một phút, máy đếm ngây thơ sẽ đẩy tờ đó lên trang nhất. Biên tập viên tinh mắt nhìn ngay ra <em>ai</em> đang vỗ tay (tài khoản mới lập 1 ngày, cùng hai dải mạng, bấm thích sau 0,3 giây chưa kịp đọc chữ nào), gạt bỏ tiếng vỗ tay giả, đóng băng đột biến điểm và chuyển tờ đó sang hàng đợi kiểm duyệt.</li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Candidate Generation (Tạo tập ứng viên)</span><span class="lz-v">Gom khoảng 300–500 ID bài ứng viên mỗi request từ Fan-out lai (<code>tl:{uid}</code> + tác giả tầng pull từ Bài 6.1–6.2, cộng thêm nguồn khám phá ngoài mạng lưới nếu có).</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Hard Filtering (Lọc cứng điều kiện)</span><span class="lz-v">Loại ngay bài đã xoá (tombstone), tác giả bị chặn/tắt tiếng, bài đang bị cách ly vi phạm và bài người dùng vừa xem (seen filter — bộ lọc đã xem) trước khi tốn CPU chấm điểm.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Light Scoring (Chấm điểm nhẹ — L1)</span><span class="lz-v">Chạy công thức số học/log cực nhanh bằng đặc trưng đọc sẵn từ kho đặc trưng (Feature Store: bộ đếm + độ thân thiết offline) để lọc 500 ứng viên xuống còn ~50–100 bài vào chung kết trong ~2 ms.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · Heavy Scoring (Chấm điểm sâu — L2)</span><span class="lz-v">Dùng tập đặc trưng giàu hơn (cận dưới Wilson, phạt tỉ lệ tín hiệu âm, ngữ cảnh hoặc mô hình học máy GBDT/ML) chỉ trên ~80 bài chung kết để giữ thời gian trong ~15 ms.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 5 · Re-ranking &amp; Session Snapshot (Tái xếp hạng &amp; Ảnh chụp phiên)</span><span class="lz-v">Áp trần đa dạng tác giả (diversity cap), chèn khe thử nghiệm bài mới (cold-start exploration), đóng băng danh sách ID vào Session Snapshot ngắn hạn (TTL 5–15 phút) rồi bơm nội dung Trang 1.</span></div>
</div>

<p>Trong thực tế ngành phần mềm, phễu đa tầng (multi-stage funnel) này là khuôn mẫu chuẩn của các mạng xã hội lớn (ví dụ kiến trúc tham khảo công khai thuật toán đề xuất của X/Twitter cũng đi đúng trục lấy ứng viên → chấm điểm nặng → lọc heuristic/đa dạng hoá → trộn kết quả; ở đây ta mô tả định tính theo cấu trúc tầng chứ không bịa trọng số nội bộ vốn thay đổi liên tục).</p>

<div class="note-ct"><p><strong>Liên hệ thực tế (<code>cuongthai.com</code>):</strong> Trên một <strong>VPS 6 GB RAM duy nhất</strong> chạy Next.js, Express, PostgreSQL và Redis sau Cloudflare + nginx, <strong>đừng vội dựng cụm xếp hạng học máy 5 tầng ngay từ ngày đầu</strong>. Ở quy mô vài nghìn người dùng, một bảng tin theo thời gian sạch sẽ — hoặc một công thức suy giảm theo thời gian lưu cache 30–60 giây cộng rate limit cơ bản — đã giải quyết phần lớn giá trị sản phẩm mà không đốt RAM hay tăng độ phức tạp. Nhớ thêm rằng Cloudflare cắt request vượt ~100–125 giây (lỗi 524), còn API bảng tin phải trả về trong vài chục mili-giây: tuyệt đối không chạy truy vấn tổng hợp nặng hay gọi LLM đồng bộ bên trong <code>GET /v1/feed</code>.</p></div>

<h3>2. Số liệu trước: ngân sách độ trễ p99, 4 kiến trúc và tải Feature Store</h3>

<p>Mọi thiết kế xếp hạng đều phải bắt đầu từ <strong>ngân sách độ trễ (latency budget)</strong> và <strong>hoá đơn tính toán</strong>. Ở quy mô CampusPulse (<strong>10 triệu DAU</strong>, <strong>30 triệu tài khoản đăng ký</strong>, <strong>500 triệu lượt đọc/ngày</strong> = <code>5.787</code> QPS trung bình và <code>28.935</code> QPS đỉnh <code>5×</code>, và <strong>5 triệu bài mới/ngày</strong>), hãy nhớ lại từ <a href="/courses/system-design/learn?lessonSlug=sysd-6-2-luu-feed">Bài 6.2</a> rằng tập người dùng hoạt động trong cửa sổ 14 ngày (<code>14d-AU</code>) luôn lớn hơn DAU, rơi vào khoảng <code>1,5–2× DAU</code> (<code>15–20 triệu</code> tài khoản); bài này chọn mốc <strong><code>15 triệu</code></strong> (<code>1,5× DAU</code>) làm giả định tính dung lượng tường minh cho cả bảng affinity 14 ngày lẫn vòng lặp tính trước Pure Offline. Giả sử mục tiêu mức dịch vụ (SLO) đầu-cuối cho <code>GET /v1/feed</code> là <strong><code>p99 &lt;= 150 ms</code></strong>. Phần việc cố định (cổng API/xác thực <code>8 ms</code> + lấy ứng viên lai <code>12 ms</code> + đọc lô Feature Store bằng pipeline nhiều lệnh <code>HGETALL</code>/<code>HMGET</code> cho các khoá Hash trong một vòng round-trip Redis <code>10 ms</code> — lưu ý <code>MGET</code> chỉ đọc được khoá kiểu string nên chỉ dùng được nếu lưu đặc trưng dạng chuỗi JSON/protobuf + tái xếp hạng/ảnh chụp phiên <code>6 ms</code> + bơm nội dung bài viết và đóng gói JSON <code>18 ms</code>) đã tiêu tốn <strong><code>54 ms</code></strong>, để lại tối đa <strong><code>96 ms</code></strong> cho bước chấm điểm.</p>

<p>Demo 1 (<code>chay/sysd-6-3-xep-hang/01-uoc-luong-ngan-sach-ranking.mjs</code>) đưa thẳng các giả định phần cứng và đơn giá vào mã để bạn tự thay đổi qua biến môi trường và thấy ngay các đánh đổi dịch chuyển thế nào:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-6-3-xep-hang/01-uoc-luong-ngan-sach-ranking.mjs (trich: mo hinh CPU &amp; chi phi Redis)</span>
const LIGHT_US_PER_ITEM = Number(process.env.LIGHT_US_PER_ITEM ?? 4);   <span class="tok-comment">// 4 micro-giay/bai (cong thuc log/so hoc)</span>
const HEAVY_US_PER_ITEM = Number(process.env.HEAVY_US_PER_ITEM ?? 180); <span class="tok-comment">// 180 micro-giay/bai (feature giau/GBDT)</span>
const VCPU_TARGET_UTIL = 0.60;

function calcRankCost(computeQps, cpuMsPerReq, extraRedisGiB, label, freshness, personalization) {
  const rawCores = (computeQps * cpuMsPerReq) / 1000;
  const neededCores = Math.ceil(rawCores / VCPU_TARGET_UTIL);
  const rankNodes = Math.max(2, Math.ceil(neededCores / 16));
  const provisionedRedisGiB = extraRedisGiB * REDIS_HA_HEADROOM;
  const redisNodes = extraRedisGiB &gt; 0 ? Math.max(2, Math.ceil(provisionedRedisGiB / 64)) : 0;
  return { label, computeQps, neededCores, rankNodes, redisNodes,
           totalUsd: rankNodes * USD_PER_RANK_NODE_16VCPU + redisNodes * USD_PER_REDIS_NODE_64GIB };
}</code></pre>

<p>Output tất định chạy thật trên máy soạn (macOS arm64, Node v26.8.1 — lưu ý: thời gian CPU mỗi bài, đơn giá máy chủ và ngưỡng tải 60% là <strong>giả định mô hình ước lượng</strong> công khai để phơi bày hình dạng đánh đổi, không phải báo giá cố định của một hãng cloud):</p>

<div class="out">=== PHAN A: UOC LUONG DO TRE 1 REQUEST GET /v1/feed (MUC TIEU SLO p99 &lt;= 150 ms) ===
Gia dinh: DAU = 10,000,000 | Doc/ngay = 500,000,000 (TB 5,787 QPS, Dinh 5x = 28,935 QPS)
Mo hinh CPU: Light = 4 us/bai | Heavy = 180 us/bai | Ung vien = 500 -&gt; Heavy = 80

Phuong an cham diem                         | Co dinh | Light  | Heavy   | Tong uoc luong | Vuot 150ms?
--------------------------------------------+---------+--------+---------+----------------+------------
1. Pure Online Heavy (2,000 ung vien)       |  54.0ms |  0.0ms | 360.0ms |        414.0ms | VO (+264.0 ms)
2. 1-Stage Heavy (500 ung vien)             |  54.0ms |  0.0ms |  90.0ms |        144.0ms | DAT
3. 2-Stage Hybrid (500 Light -&gt; 80 Heavy)   |  54.0ms |  2.0ms |  14.4ms |         70.4ms | DAT
4. Session Snapshot Hit (Trang 2+ / cache 60s) |  30.0ms |  0.0ms |   0.0ms |         30.0ms | DAT
Luu y: Tong uoc luong = do tre co dinh + CPU tuan tu (chua song song hoa lo Heavy).
       Cong cac p99 thanh phan KHONG ra p99 tong — p99 that phai do bang load test.

=== PHAN B: SO SANH CHI PHI KIEN TRUC (CO VA KHONG CO SESSION CACHE) ===
Gia dinh: 14d-AU = 15,000,000 (1.5x DAU tu Bai 6.2) | Cache hit = 45% | Rank node = 16 vCPU ($320/thang, 60% util)

Kien truc                               | QPS tinh | CPU/req |   vCPU | RankN | RedisN | Chi phi/thang | Do tuoi
----------------------------------------+----------+---------+--------+-------+--------+---------------+-------------
1a. Pure Online Heavy (2,000, 0% cache) |   28,935 | 360.0ms | 17,362 |  1086 |      2 | $     348,560 | Tuc thi (&lt;1s)
1b. Pure Online Heavy (2,000 + cache)   |   15,914 | 360.0ms |  9,549 |   597 |      2 | $     192,080 | Tuc thi (&lt;5s)
2a. 1-Stage Heavy (500, 0% cache)       |   28,935 |  90.0ms |  4,341 |   272 |      2 | $      88,080 | Tuc thi (&lt;1s)
2b. 1-Stage Heavy (500 + cache)         |   15,914 |  90.0ms |  2,388 |   150 |      2 | $      49,040 | Tuc thi (&lt;5s)
3.  Pure Offline (15M user / 10 phut)   |   25,000 |  16.4ms |    684 |    43 |     15 | $      21,560 | Tre 10 phut
4a. Hybrid 2-Stage (0% cache)           |   28,935 |  16.4ms |    791 |    50 |      2 | $      17,040 | Tuc thi (&lt;1s)
4b. Hybrid 2-Stage + Session Cache      |   15,914 |  16.4ms |    435 |    28 |      2 | $      10,000 | Tuc thi (&lt;5s)
5.  Global Time-Decay ZSET (chung)      |    1,667 |   0.2ms |      1 |     2 |      2 | $       1,680 | Tre ~1 phut
Tach dong luc: 2-tang giam CPU/req 22.0x (360.0ms -&gt; 16.4ms): cung 0% cache re hon 20.5x, cung cache 45% re hon 19.2x (va 4.9x vs 1-Stage).
Cong them Session Cache 45% (can tren mo hinh 4b vs 1a khong cache): 34.9x.

=== PHAN C: LUU LUONG SU KIEN TUONG TAC &amp; RAM FEATURE STORE ===
Su kien/ngay (40 imp + 3 action / DAU): 430,000,000 su kien/ngay
Toc do thu nhan (Ingest): TB 4,977 ev/s | Dinh 5x = 24,884 ev/s (~5.9 MiB/s)
Feature Store RAM tho:
  - Bo dem 35M bai nong (7 ngay, ~220 B/bai):          7.2 GiB
  - Affinity top-100 cua 15M user (~2.4 KB/user):     33.5 GiB
  - Session Snapshot 1M phien dang cuon (~4.8 KB):     4.5 GiB
  =&gt; Tong RAM tho = 45.2 GiB | Cap HA+headroom (2.7x) = 122.0 GiB (2 node 64 GiB)</div>

<p>Bốn bài học thiết kế nhảy thẳng ra từ ba bảng số liệu trên (lưu ý quan trọng: Phần A trình bày <strong>độ trễ ước lượng đơn luồng = độ trễ cố định + tổng CPU tuần tự</strong>, bởi cộng các p99 thành phần <em>không</em> cho ra p99 tổng, đồng thời bước Heavy có thể chia lô chạy song song để giảm thời gian thực tế dù tổng chi phí CPU không đổi — p99 thật bắt buộc phải đo bằng load test):</p>
<ul>
  <li><strong>Vì sao 2 tầng (Light → Heavy) là đòn bẩy chính (<code>360,0 ms</code> so với <code>16,4 ms</code> CPU/request):</strong> Đem mô hình nặng chấm tuần tự 2.000 ứng viên mất riêng <code>360,0 ms</code> CPU (tổng ước lượng <code>414,0 ms</code>, vượt mục tiêu <code>150 ms</code> tới <code>+264,0 ms</code>). Ngay cả 1 tầng nặng trên 500 bài cũng nằm sát trần <code>144,0 ms</code> ước lượng (chỉ cần một đợt dọn rác GC hay nhiễu mạng là vỡ p99). Chèn thêm bước lọc nhẹ <code>2,0 ms</code> (500 → 80) cắt CPU chấm điểm mỗi request xuống <strong><code>22,0×</code></strong> (<code>360,0 ms</code> → <code>16,4 ms</code>), đưa độ trễ ước lượng đơn luồng về <strong><code>70,4 ms</code></strong> an toàn.</li>
  <li><strong>So sánh chi phí công bằng (tách riêng 2 tầng khỏi Session Cache):</strong> Cache ảnh chụp phiên cũng áp dụng được cho Pure Online và 1-Stage, nên Phần B tính mọi phương án online ở cả hai mức <em>không cache (0%)</em> lẫn <em>có cache 45%</em>. Khi cùng <code>0%</code> cache, Hybrid 2-Stage (<code>$17.040/tháng</code>) đã rẻ hơn <strong><code>20,5×</code></strong> so với Pure Online (<code>$348.560/tháng</code>) và <strong><code>5,2×</code></strong> so với 1-Stage Heavy (<code>$88.080/tháng</code>). Khi cùng hưởng mức Session Cache 45%, Hybrid (<code>$10.000/tháng</code>) vẫn rẻ hơn <strong><code>19,2×</code></strong> so với Pure Online có cache (<code>$192.080/tháng</code>) và <strong><code>4,9×</code></strong> so với 1-Stage có cache (<code>$49.040/tháng</code>). Con số <strong><code>34,9×</code></strong> (<code>$10.000</code> so với <code>$348.560</code>) chỉ là <strong>cận trên theo mô hình</strong> khi so Hybrid có cache với Pure Online không cache — phần lớn chênh lệch đến từ việc giảm CPU mỗi request từ <code>360,0 ms</code> xuống <code>16,4 ms</code>.</li>
  <li><strong>Vì sao Pure Offline (tính trước hoàn toàn) thua Hybrid ở đây:</strong> Tính sẵn bảng tin cá nhân hoá cho cả 15 triệu người dùng hoạt động 14 ngày mỗi 10 phút đòi hỏi <code>25.000</code> QPS tính toán liên tục <em>kể cả cho hàng triệu người đang ngủ</em>, cộng thêm <code>15</code> node Redis chứa 15 triệu danh sách xếp sẵn — tốn <strong><code>$21.560/tháng</code></strong> mà bảng tin vẫn trễ 10 phút (ngay cả khi thu hẹp chỉ tính cho 10 triệu DAU thì vẫn đốt <code>16.667</code> QPS liên tục + ~10 node Redis, vẫn đắt và trễ hơn Hybrid).</li>
  <li><strong>RAM của kho đặc trưng (Feature Store) gọn bất ngờ:</strong> Toàn bộ bộ đếm của 35 triệu bài nóng trong 7 ngày + top-100 tác giả thân thiết của 15 triệu người dùng hoạt động 14 ngày + 1 triệu ảnh chụp phiên đang cuộn chỉ chiếm <strong><code>45,2 GiB</code> thô</strong> (<code>122,0 GiB</code> khi nhân hệ số <code>2,7×</code> cho dự phòng cao HA + vùng đệm phân mảnh = đúng <strong><code>2</code></strong> node Redis 64 GiB!). Còn dòng sự kiện tương tác (<code>24.884</code> sự kiện/giây đỉnh, <code>~5,9 MiB/s</code>) đi nhẹ nhàng qua Kafka hoặc Redis Streams (<a href="/courses/system-design/learn?lessonSlug=sysd-3-3-hang-doi">Bài 3.3</a>).</li>
</ul>

<table>
  <thead>
    <tr>
      <th>Kiến trúc xếp hạng</th>
      <th>Độ tươi mới</th>
      <th>Cá nhân hoá</th>
      <th>Chi phí &amp; độ phức tạp</th>
      <th>Hợp nhất cho trường hợp nào</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Global Time-Decay ZSET</strong> (điểm chung một bảng)</td>
      <td>~1 phút</td>
      <td>Không (mọi người thấy cùng top)</td>
      <td>Thấp nhất (<code>~$1.680/tháng</code> theo mô hình)</td>
      <td>Tab Khám phá / Xu hướng, diễn đàn nhỏ kiểu Hacker News / Reddit</td>
    </tr>
    <tr>
      <td><strong>Pure Offline Precompute</strong> (tính sẵn toàn bộ)</td>
      <td>Trễ 10–60 phút</td>
      <td>Cao (chạy được job nền rất nặng)</td>
      <td>Trung bình–cao (<code>~$21,6k/tháng</code>; lãng phí CPU người ngủ + tốn RAM Redis)</td>
      <td>Email tổng hợp hằng ngày, bản tin top tuần, danh mục ít biến động</td>
    </tr>
    <tr>
      <td><strong>Pure Online Heavy (2.000 bài)</strong></td>
      <td>Tức thì (&lt;1–5 giây)</td>
      <td>Cao nhất</td>
      <td>Quá đắt (<code>~$192k–$349k/tháng</code> tuỳ có cache; <code>360 ms</code> CPU/req)</td>
      <td>Hầu như không dùng trực tiếp trên tập ứng viên lớn</td>
    </tr>
    <tr>
      <td><strong>Hybrid 2-Stage + Session Cache</strong></td>
      <td>Gần tức thì (&lt;5 giây)</td>
      <td>Cao (affinity offline + ngữ cảnh online)</td>
      <td>Cân bằng (<code>~$10.000/tháng</code> có cache / <code>$17.040</code> không cache; ước lượng <code>~70,4 ms</code>)</td>
      <td><strong>Chuẩn production mặc định</strong> cho bảng tin cá nhân hoá như CampusPulse</td>
    </tr>
  </tbody>
</table>

<h3>3. Tín hiệu tương tác (Engagement Signals): công thức chấm điểm, suy giảm thời gian và tín hiệu âm</h3>

<p>Một công thức xếp hạng chỉ tốt đúng bằng những tín hiệu bạn đưa vào. Các hệ thống bảng tin production chia tín hiệu thành bốn nhóm rõ rệt:</p>

<ul>
  <li><strong>Tín hiệu dương rõ ràng (Explicit positive signals):</strong> Thích (like), bình luận (comment), chia sẻ (share), lưu bài (bookmark). Không phải cú bấm nào cũng nặng ngang nhau — một lượt <strong>chia sẻ</strong> hay <strong>bình luận</strong> tốn công sức hơn nhiều so với một cú chạm thích lướt qua, nên trọng số thường tăng dần (ví dụ <code>like = 1</code>, <code>comment = 3</code>, <code>share = 6</code>).</li>
  <li><strong>Tín hiệu dương ngầm (Implicit positive signals):</strong> <strong>Thời gian dừng đọc (dwell time)</strong> (ví dụ màn hình dừng ở bài viết <code>&gt; 10 giây</code>), bấm &quot;Xem thêm&quot;, mở ảnh phóng to, hoặc xem <code>&gt; 75%</code> thời lượng video. Tín hiệu ngầm giúp lắng nghe nhóm người đọc âm thầm không bao giờ bấm thích (chiếm một phần rất lớn người dùng thật!). Một cột mốc nổi tiếng trong ngành là <strong>YouTube (2012)</strong>: tháng 8/2012, Eric Meyerson đăng bài chính thức <em>&quot;YouTube Now: Why We Focus on Watch Time&quot;</em> trên YouTube Creator Blog, giải thích việc YouTube chuyển thuật toán Đề xuất (tháng 3/2012) và Tìm kiếm (tháng 10/2012) từ <strong>lượt xem/click thô</strong> — vốn vô tình thưởng cho ảnh bìa và tiêu đề câu view khiến người xem thoát ra sau vài giây — sang <strong>thời lượng xem (watch time)</strong> (một tín hiệu giữ chân ngầm).</li>
  <li><strong>Tín hiệu âm (Negative signals — bắt buộc phải có):</strong> &quot;Ẩn bài viết này&quot; (hide), &quot;Ít hiện nội dung kiểu này hơn&quot;, &quot;Tắt tiếng/Chặn tác giả&quot; (mute/block), &quot;Báo cáo spam/vi phạm&quot; (report), và lướt qua tức thì (<code>&lt; 0,5 giây</code>). Thiếu trọng số phạt âm đủ mạnh, các bài câu view gây tranh cãi sẽ thắng tuyệt đối.</li>
  <li><strong>Tín hiệu quan hệ &amp; ngữ cảnh (Relationship &amp; context signals):</strong> <strong>Độ thân thiết người xem–tác giả (user-author affinity)</strong> (người xem <code>u</code> tương tác với tác giả <code>a</code> nhiều cỡ nào trong 30 ngày qua — tính offline), khớp chủ đề và định dạng ưa thích (chữ, ảnh hay video).</li>
</ul>

<p>Khi biến các tín hiệu đó thành điểm số, hầu như mọi lập trình viên làm lần đầu đều vướng ba cái bẫy toán học kinh điển:</p>

<ol>
  <li><strong>Bẫy 1 — Quên suy giảm theo thời gian (Time Decay — bài cũ đóng băng):</strong> Nếu chỉ cộng <code>likes + 3*comments + 5*shares</code> mà không chia cho tuổi bài, một tấm ảnh chế nổi tiếng từ 5 ngày trước sẽ nằm lì ở #1 mãi mãi. Cách chữa kinh điển là <strong>đường cong trọng lực (gravity decay)</strong>: <code>decay = 1 / (age_hours + 2)^G</code>. Hằng số <code>+2</code> chặn lỗi chia cho 0 hoặc điểm vọt vô cực với bài mới đăng 5 giây, còn trọng lực <code>G</code> (ví dụ tăng từ <code>1,5</code> lên <code>2,2</code>) điều chỉnh tốc độ chìm của bài cũ.</li>
  <li><strong>Bẫy 2 — Cộng tuyến tính ngây thơ (tương tác không giới hạn):</strong> Nếu 1.000 lượt thích cho điểm gấp đúng <code>100×</code> so với 10 lượt thích, một bài viral duy nhất sẽ đè bẹp mọi bài mới của bạn thân, và kẻ spam chỉ cần mua lượt thích là đẩy điểm tăng tuyến tính. Bọc tổng tương tác trong <strong>hàm log <code>Math.log1p(x)</code> (suy giảm biên — diminishing returns)</strong> khiến 10 tương tác thật đầu tiên có giá trị gần tương đương 100 tương tác tiếp theo và 1.000 tương tác kế tiếp — ép kẻ tấn công phải bỏ chi phí tăng theo hàm mũ cho mỗi nhích điểm nhỏ.</li>
  <li><strong>Bẫy 3 — Dùng tỉ lệ thô trên mẫu quá nhỏ (Small-sample bias):</strong> Giả sử Bài A có <code>1 thích / 1 lượt xem = 100%</code>, còn Bài B có <code>218 tương tác / 900 lượt xem = 24,2%</code>. Bài nào đáng tin cậy hơn? Chắc chắn là Bài B! Nếu lấy tỉ lệ thô <code>positive / impressions</code>, các bài mới 1 lượt xem ăn may sẽ nhảy thẳng lên đầu bảng. Lời giải toán học chuẩn là <strong>cận dưới khoảng tin cậy Wilson (Wilson Score Interval Lower Bound</strong> — Edwin B. Wilson, 1927): nó tính cận dưới ở độ tin cậy 95% của tỉ lệ thật, nén <code>1 / 1 (100%)</code> xuống chỉ còn <strong><code>20,7%</code></strong> trong khi giữ <code>218 / 900 (24,2%)</code> ở <strong><code>21,5%</code></strong> — lập tức xếp bài đã được kiểm chứng lên trên!</li>
</ol>

<h4>Ví dụ tính tay từng bước: cách mỗi tín hiệu cộng lại thành điểm cuối</h4>
<p>Khi mới gặp cùng lúc <code>log1p</code>, Wilson, gravity decay, <code>affinityBoost</code> và <code>safetyMult</code>, công thức rất dễ trông rối rắm. <strong>Lưu ý quan trọng về các hằng số:</strong> toàn bộ hệ số trong công thức Demo 2 (<code>like=1,0</code>, <code>comment=3,0</code>, <code>share=6,0</code>, <code>deep_dwell=0,5</code>, hệ số log âm <code>0,85</code>, trọng số Wilson <code>4,0</code>, hệ số thân thiết <code>1,2</code>, trọng lực <code>G=1,5</code> và độ dốc phạt âm <code>12</code>) đều là <strong>giá trị minh hoạ tự chọn để demo</strong> giúp phơi bày cơ chế — tuyệt đối không chép nguyên xi lên production; ngoài thực tế mọi trọng số phải được tinh chỉnh theo từng sản phẩm bằng phát lại offline (offline replay) và thử nghiệm A/B. Bảng dưới tính tay từng thành phần của Demo 2 cho <strong>Bài <code>#1004</code></strong> (lịch thi thử OJT chất lượng của <code>clb_it</code>) đặt cạnh <strong>Bài <code>#1008</code></strong> (bài câu phẫn nộ mới hơn, có 110 like và 85 comment nhưng nhận 46 lượt ẩn và 14 báo cáo):</p>

<table>
  <thead>
    <tr>
      <th>Bước &amp; công thức (hệ số minh hoạ)</th>
      <th>Bài <code>#1004</code> (Chất lượng · 1,8h · aff 0,65)</th>
      <th>Bài <code>#1008</code> (Rage-Bait · 1,2h · aff 0,10)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>1. Tổng dương có trọng số (<code>posRaw</code>)</strong><br><code>likes×1 + cmts×3 + shares×6 + dwells×0,5</code></td>
      <td><code>145×1 + 42×3 + 31×6 + 380×0,5 = 647,0</code></td>
      <td><code>110×1 + 85×3 + 5×6 + 180×0,5 = 485,0</code></td>
    </tr>
    <tr>
      <td><strong>2. Tổng âm có trọng số (<code>negRaw</code>)</strong><br><code>hides×4 + reports×10</code></td>
      <td><code>0×4 + 0×10 = 0,0</code></td>
      <td><code>46×4 + 14×10 = 324,0</code></td>
    </tr>
    <tr>
      <td><strong>3. Tương tác dạng log (<code>engLog</code>)</strong><br><code>ln(1 + posRaw) - 0,85 × ln(1 + negRaw)</code></td>
      <td><code>ln(648) - 0 = 6,4739</code></td>
      <td><code>ln(486) - 0,85×ln(325) = 6,1862 - 4,9162 = 1,2700</code></td>
    </tr>
    <tr>
      <td><strong>4. Thưởng chất lượng Wilson (<code>4,0 × wilson</code>)</strong><br><code>4,0 × wilson95(likes+cmts+shares, imp)</code></td>
      <td><code>4,0 × wilson(218, 900) = 4,0 × 0,2154 = 0,8615</code></td>
      <td><code>4,0 × wilson(200, 1400) = 4,0 × 0,1255 = 0,5020</code></td>
    </tr>
    <tr>
      <td><strong>5. Nhân độ thân thiết (<code>affinityBoost</code>)</strong><br><code>1 + 1,2 × affinity</code></td>
      <td><code>1 + 1,2 × 0,65 = 1,780</code></td>
      <td><code>1 + 1,2 × 0,10 = 1,120</code></td>
    </tr>
    <tr>
      <td><strong>6. Suy giảm thời gian (<code>decay</code>)</strong><br><code>1 / (age_hours + 2)^1,5</code></td>
      <td><code>1 / (1,8 + 2)^1,5 = 0,1350</code></td>
      <td><code>1 / (1,2 + 2)^1,5 = 0,1747</code> (mới hơn!)</td>
    </tr>
    <tr>
      <td><strong>7. Điểm trước lọc an toàn (<code>rawScore</code>)</strong><br><code>(engLog + 4,0×wilson) × affinityBoost × decay</code></td>
      <td><code>(6,4739 + 0,8615) × 1,780 × 0,1350 = 1,7626</code></td>
      <td><code>(1,2700 + 0,5020) × 1,120 × 0,1747 = 0,3467</code></td>
    </tr>
    <tr>
      <td><strong>8. Hệ số phạt an toàn (<code>safetyMult</code>)</strong><br><code>negRate = (hides + 2×reports)/imp</code>; nếu <code>&gt;2%</code>: <code>max(0,05, 1 - 12×negRate)</code></td>
      <td><code>negRate = 0,00%</code> → <code>safetyMult = 1,000</code></td>
      <td><code>negRate = 74/1400 = 5,29%</code> → <code>safetyMult = 0,3657</code></td>
    </tr>
    <tr>
      <td><strong>Điểm cuối (<code>rawScore × safetyMult</code>)</strong></td>
      <td><strong><code>1,763</code></strong> (Đứng <strong>#1</strong> ở Demo 2)</td>
      <td><strong><code>0,127</code></strong> (Văng khỏi Top 6 — thấp hơn <code>13,9×</code>!)</td>
    </tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Định luật Goodhart và bảng tin &quot;câu phẫn nộ&quot; (Sự cố thật: Facebook 2018 MSI).</strong> &quot;Khi một chỉ số đo trở thành mục tiêu tối ưu duy nhất, nó không còn là chỉ số đo tốt nữa.&quot; Ngày <strong>11/01/2018</strong>, Facebook công bố đợt cải tổ News Feed sang ưu tiên <strong>Meaningful Social Interactions (MSI)</strong> (Adam Mosseri &amp; Mark Zuckerberg, <em>&quot;Bringing People Closer Together&quot;</em>, Facebook Newsroom), đặt trọng số cho bình luận trao đổi qua lại, chia sẻ và cảm xúc mạnh (bao gồm biểu cảm phẫn nộ) cao hơn hẳn lượt thích thông thường. Tài liệu nghiên cứu nội bộ của chính Facebook do <em>The Wall Street Journal</em> tiết lộ trong loạt bài <em>&quot;The Facebook Files&quot;</em> (tháng 9/2021) cho thấy hệ quả ngoài ý muốn: vì nội dung gây tranh cãi, kích động phẫn nộ tạo ra nhiều chuỗi bình luận và biểu cảm phẫn nộ nhất, thuật toán vô tình đẩy các bài chia rẽ và độc hại lan nhanh hơn. Luôn ghép tín hiệu dương với hệ số phạt nặng cho <code>hides</code>, <code>reports</code> và đặt tỉ lệ ẩn/báo cáo cùng tỉ lệ giữ chân dài hạn làm <strong>chỉ số rào chắn (guardrail metrics)</strong> bắt buộc mỗi lần phát hành.</p></div>

<h3>4. Tính điểm offline vs online: kiến trúc 2 tầng, tái xếp hạng và bẫy phân trang của feed có điểm</h3>

<p>Giờ hãy đặt từng phép tính vào đúng tầng thực thi để vừa không lãng phí CPU, vừa giữ vững SLO đọc <code>150 ms</code>:</p>

<table>
  <thead>
    <tr>
      <th>Tầng tính toán</th>
      <th>Việc chạy ở đây</th>
      <th>Nhịp chạy / Độ trễ</th>
      <th>Nơi lưu kết quả</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Offline (Chạy lô — Batch)</strong></td>
      <td>Ma trận độ thân thiết 30 ngày <code>user_author_affinity</code>, điểm uy tín nền <code>author_trust</code>, vector chủ đề, huấn luyện trọng số mô hình</td>
      <td>Mỗi giờ hoặc hằng đêm (Spark / SQL batch)</td>
      <td>PostgreSQL / Kho dữ liệu → đồng bộ sang Redis Feature Store</td>
    </tr>
    <tr>
      <td><strong>Near-line (Gần thời gian thực — Streaming)</strong></td>
      <td>Cộng dồn bộ đếm nóng <code>likes / comments / shares / deep_dwells / hides / reports</code>, bộ đếm subnet và đột biến tốc độ</td>
      <td>Mỗi 1–5 giây (consumer Kafka / Redis Streams)</td>
      <td>Hash trong Redis Feature Store (<code>feat:post:{postId}</code>, TTL 7 ngày)</td>
    </tr>
    <tr>
      <td><strong>Online (Trên đường đọc request)</strong></td>
      <td>Gom ứng viên, lọc cứng, đọc lô feature, tính suy giảm thời gian tại đúng <code>now()</code>, chấm L1+L2, tái xếp hạng đa dạng + khám phá, lưu Session Snapshot</td>
      <td><code>&lt; 75 ms</code> p99 bên trong <code>GET /v1/feed</code></td>
      <td>Ảnh chụp phiên Redis (<code>feed_sess:{uid}:{sid}</code>, TTL 5–15 phút)</td>
    </tr>
  </tbody>
</table>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Gom ứng viên lai</span><span class="lz-d">Đọc ~400 ID từ <code>tl:{uid}</code> (push) + ~100 ID từ tác giả lớn (pull ở Bài 6.1–6.2), khử trùng theo <code>post_id</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Lọc cứng</span><span class="lz-d">Loại tác giả bị chặn/tắt tiếng, bài spam đang bị cách ly và bài nằm trong tập đã xem gần đây (seen-set).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Đọc lô Hash qua pipeline</span><span class="lz-d">Một vòng pipeline Redis gửi hàng loạt <code>HGETALL</code>/<code>HMGET</code> đọc các Hash <code>feat:post:{id}</code> + bảng độ thân thiết offline <code>aff:{uid}</code> (~10 ms; <code>MGET</code> chỉ dùng được nếu lưu dạng khoá string).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">L1 Nhẹ → L2 Nặng</span><span class="lz-d">Chấm 500 bài bằng công thức log+decay+affinity (~2 ms), chọn Top 80, chạy Wilson + hệ số an toàn + đặc trưng sâu (~14 ms).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Tái xếp hạng</span><span class="lz-d">Áp trần đa dạng tác giả (vd tối đa 2 bài/tác giả trong Top 10) và chèn 1 khe khám phá (exploration) cho bài mới 0 like.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 6</span><span class="lz-t">Đóng băng &amp; Bơm bài</span><span class="lz-d">Lưu danh sách ID vào <code>feed_sess:{uid}:{sid}</code> (TTL 10 phút), trả cursor mờ HMAC <code>{uid, sid, off}</code> gắn chặt với <code>uid</code> người gọi, bơm nội dung Trang 1.</span></div>
</div>

<h4>Lược đồ lưu trữ production (PostgreSQL + Redis Feature Store)</h4>
<p>Hai khối lược đồ dưới đây minh hoạ cấu trúc lưu trữ ngoài thực tế (đoạn này không chạy trực tiếp trong bài — cần máy chủ PostgreSQL và Redis riêng; toàn bộ logic quan hệ và chấm điểm tương đương đã chạy thật trên <code>node:sqlite</code> ở Demo 2 ngay bên dưới):</p>

<pre><code class="language-sql"><span class="tok-comment">-- Luoc do PostgreSQL production (minh hoa — ban tuong duong chay tren node:sqlite o Demo 2)</span>
<span class="tok-keyword">CREATE TABLE</span> user_author_affinity (
  viewer_id      BIGINT <span class="tok-keyword">NOT NULL</span>,
  author_id      BIGINT <span class="tok-keyword">NOT NULL</span>,
  affinity_score REAL   <span class="tok-keyword">NOT NULL CHECK</span> (affinity_score &gt;= 0 <span class="tok-keyword">AND</span> affinity_score &lt;= 1),
  updated_at     TIMESTAMPTZ <span class="tok-keyword">NOT NULL DEFAULT</span> now(),
  <span class="tok-keyword">PRIMARY KEY</span> (viewer_id, author_id)
);

<span class="tok-keyword">CREATE TABLE</span> post_signal_counters (
  post_id      BIGINT <span class="tok-keyword">PRIMARY KEY</span>,
  impressions  INTEGER <span class="tok-keyword">NOT NULL DEFAULT</span> 0,
  deep_dwells  INTEGER <span class="tok-keyword">NOT NULL DEFAULT</span> 0,
  likes        INTEGER <span class="tok-keyword">NOT NULL DEFAULT</span> 0,
  comments     INTEGER <span class="tok-keyword">NOT NULL DEFAULT</span> 0,
  shares       INTEGER <span class="tok-keyword">NOT NULL DEFAULT</span> 0,
  hides        INTEGER <span class="tok-keyword">NOT NULL DEFAULT</span> 0,
  reports      INTEGER <span class="tok-keyword">NOT NULL DEFAULT</span> 0,
  safety_state TEXT    <span class="tok-keyword">NOT NULL DEFAULT</span> <span class="tok-string">'ok'</span> <span class="tok-comment">-- 'ok' | 'demoted' | 'quarantined'</span>
);</code></pre>

<pre><code class="language-text"># Khoa Redis Feature Store &amp; Session Snapshot (minh hoa — cung mo hinh du lieu voi Demo 2)
HSET feat:post:{postId} imp 900 dwell 380 like 145 cmt 42 share 31 hide 0 rpt 0   # EXPIRE 604800 (7 ngay)
HSET aff:{viewerId} gv_minh 0.95 friend_an 0.85 clb_it 0.65                       # Cap nhat offline hang gio
SET  feed_sess:{viewerId}:{sessionId} "[1004,1006,1011,1009,1005,...]" EX 600     # Danh sach ID da re-rank (10 phut)</code></pre>

<h4>Vì sao bảng tin chấm điểm làm gãy cursor thời gian — và cách Session Snapshot sửa triệt để</h4>
<p>Ở <a href="/courses/system-design/learn?lessonSlug=sysd-6-2-luu-feed">Bài 6.2</a>, cursor tổ hợp <code>(timestamp_ms, post_id)</code> chạy êm ru vì mốc thời gian tạo bài <strong>không bao giờ thay đổi</strong>. Nhưng sang bảng tin chấm điểm, <strong>điểm của mọi bài biến động từng giây</strong> khi có thêm like, ẩn bài và thời gian trôi qua — chưa kể bước tái xếp hạng còn chèn bài <code>[EXPLORE]</code> điểm thấp lên Trang 1! Nếu Trang 1 kết thúc ở ngưỡng <code>score = 1,142</code> và 10 giây sau client xin Trang 2 bằng truy vấn trực tiếp <code>WHERE score &lt; 1.142</code>:</p>
<ul>
  <li><strong>Lỗi lặp bài (duplicate):</strong> Một bài bạn <em>đã thấy ở Trang 1</em> bị người khác bấm ẩn nên tụt điểm từ <code>1,579</code> xuống dưới <code>1,142</code> (và bài <code>[EXPLORE]</code> vốn có điểm thấp hơn <code>1,142</code> đã hiện ở Trang 1) → lập tức hiện lại <strong>lần thứ hai</strong> ở Trang 2!</li>
  <li><strong>Lỗi rớt bài (skipped):</strong> Một bài đang chờ ở Trang 2 (<code>#1012</code>) đột ngột nhận 90 lượt thích và vọt điểm lên trên <code>1,142</code> → nó nằm <em>phía trên</em> ngưỡng cursor, thế là người dùng <strong>không bao giờ thấy nó</strong> ở cả Trang 1 lẫn Trang 2!</li>
</ul>
<p><strong>Cách làm chuẩn production (kèm gắn chặt chủ sở hữu trên cursor HMAC):</strong> Đóng băng danh sách ID bài <em>đã tái xếp hạng</em> của phiên cuộn hiện tại trong Redis theo khoá gắn người dùng (<code>feed_sess:{uid}:{sessionId}</code>, TTL 5–15 phút) rồi phát cho client một cursor mờ ký HMAC chứa <code>{ uid, sid, off }</code>. Vì sao phải ký HMAC? <strong>Chữ ký HMAC chống client tự sửa <code>off</code> (nhảy trang tuỳ ý) hoặc giả mạo <code>sid</code>.</strong> Tuy nhiên riêng HMAC <em>không</em> ngăn được Người B sao chép cursor hợp lệ bị lộ của Người A rồi gửi lại — vì vậy bắt buộc phải <strong>gắn <code>uid</code> vào cả payload đã ký lẫn khoá Redis</strong>, xác minh HMAC trước, đối chiếu <code>decoded.uid === authUser.id</code> (lấy từ JWT/session đã xác thực, không bao giờ tin tham số query), rồi mới đọc đúng khoá <code>feed_sess:{authUser.id}:{decoded.sid}</code>. Nhờ Bài 6.2 đã giữ cursor mờ ngay từ đầu, <strong>app mobile và web không phải sửa một dòng hợp đồng API nào</strong>! Trang 2+ chỉ việc cắt lát từ ảnh chụp phiên (0 trùng, 0 sót, ước lượng ~<code>30 ms</code>); còn khi người dùng kéo để làm mới (pull-to-refresh) thì tạo <code>sessionId</code> mới và chấm điểm lại từ đầu. Lưu ý quan trọng: ảnh chụp chỉ lưu ID nên lúc trả Trang 2 vẫn phải bơm nội dung bài viết từ cache/CSDL để bài vừa bị xoá không bao giờ lọt ra ngoài.</p>

<p>Demo 2 (<code>chay/sysd-6-3-xep-hang/02-pipeline-offline-online-va-session-cursor.mjs</code>) dựng trọn vẹn bộ chấm điểm 2 tầng, tái xếp hạng (đa dạng tác giả + khe khám phá bài mới 0 like) và phân trang Session Snapshot trên <code>node:sqlite</code>, sau đó đo thời gian thật khi chấm 500 so với 5.000 ứng viên:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-6-3-xep-hang/02-pipeline-offline-online-va-session-cursor.mjs (trich: cham diem &amp; Wilson)</span>
function wilsonLowerBound(positive, total, z = 1.96) {
  if (total &lt;= 0) return 0;
  const p = Math.min(1, positive / total);
  const z2 = z * z;
  const num = p + z2 / (2 * total) - z * Math.sqrt((p * (1 - p) + z2 / (4 * total)) / total);
  return Math.max(0, num / (1 + z2 / total));
}

function scoreHybrid(row, gravity = GRAVITY) {
  const posRaw = row.likes * 1.0 + row.comments * 3.0 + row.shares * 6.0 + row.deep_dwells * 0.5;
  const negRaw = row.hides * 4.0 + row.reports * 10.0;
  const engLog = Math.log1p(posRaw) - 0.85 * Math.log1p(negRaw);
  const wilson = wilsonLowerBound(row.likes + row.comments + row.shares, row.impressions);
  const decay = 1 / Math.pow(row.created_age_hours + 2, gravity);
  const affinityBoost = 1 + 1.2 * row.affinity;
  const rawScore = Math.max(0.01, (engLog + 4.0 * wilson) * affinityBoost) * decay;
  const negRate = (row.hides + row.reports * 2) / Math.max(10, row.impressions);
  const safetyMult = negRate &gt; 0.02 ? Math.max(0.05, 1 - negRate * 12) : 1.0;
  return rawScore * safetyMult;
}</code></pre>

<p>Output chạy thật đo trên máy soạn (macOS arm64, Node v26.8.1 — một lần chạy; thời gian đo ở Phần C trên máy bạn sẽ khác):</p>

<div class="out">=== PHAN A: SO SANH 4 CHE DO XEP HANG (GRAVITY=1.5, MAX_PER_AUTHOR=2) ===
Kiem chung Wilson Lower Bound (chan bay mau nho):
  - Bai #1012 (1 like / 1 imp = 100.0% tho)    -&gt; Wilson 95% = 20.7%
  - Bai #1004 (218 tuong tac / 900 imp = 24.2%) -&gt; Wilson 95% = 21.5%

1) Chronological (thuan thoi gian -&gt; bi xa bai spam chiem Top 3!):
  #1 [1001] spam_poster | age=0.05h | Ban khoa hoc cap toc #1 (xa bai)
  #2 [1002] spam_poster | age=0.08h | Ban khoa hoc cap toc #2 (xa bai)
  #3 [1003] spam_poster | age=0.12h | Ban khoa hoc cap toc #3 (xa bai)
  #4 [1009] new_student | age=0.25h | Hoi loi Docker exit 137 tren VPS 6GB (bai moi)
  #5 [1012] lucky_one   | age=1.00h | Bai 1 view 1 like (100% ty le tho!)
  #6 [1008] rage_bait   | age=1.20h | Tranh cai gay gat cau tuong tac (nhieu an)

2) Naive Linear (khong decay/tin hieu am -&gt; bai 5 ngay + rage-bait len top!):
  #1 [1007] viral_old   | score=3520.000 | Meme sinh vien di thuc tap (bai cu 5 ngay)
  #2 [1005] gv_minh     | score=672.000 | Doi lich bao ve do an SWP391 sang Thu 6
  #3 [1004] clb_it      | score=426.000 | Lich thi thu OJT FPT Software + bo de
  #4 [1008] rage_bait   | score=390.000 | Tranh cai gay gat cau tuong tac (nhieu an)
  #5 [1006] friend_an   | score=156.000 | Chia se note hoc Redis &amp; System Design
  #6 [1011] clb_it      | score=143.000 | Tong ket hackathon tuan truoc

3) Hybrid Score + Re-ranking (Diversity + Exploration):
  #1 [1004] clb_it      | score=1.763 | Lich thi thu OJT FPT Software + bo de
  #2 [1006] friend_an   | score=1.579 | Chia se note hoc Redis &amp; System Design
  #3 [1011] clb_it      | score=1.142 | Tong ket hackathon tuan truoc
  #4 [1009] new_student | score=0.149 | Hoi loi Docker exit 137 tren VPS 6GB (bai moi) [EXPLORE]
  #5 [1005] gv_minh     | score=1.142 | Doi lich bao ve do an SWP391 sang Thu 6
  #6 [1012] lucky_one   | score=0.355 | Bai 1 view 1 like (100% ty le tho!)

=== PHAN B: BAY PHAN TRANG KHI DIEM DOI GIUA TRANG 1 VA TRANG 2 ===
Trang 1 (5 bai da re-rank):        [1004, 1006, 1011, 1009, 1005] (nguong cuoi P1 score=1.142)
Live Cursor (score &lt; 1.142) P2: [1010, 1006, 1009, 1008, 1007] -&gt; Trung=2 (1006,1009), Bo sot bai nhay hang=1 (1012)
Session Snapshot Cursor P2:        [1012, 1008, 1007, 1003, 1002] -&gt; HMAC+uid hop le=CO, Trung=0, Bo sot=0
Thu dung cursor cua u_cuong bang u_other_user: bi chan (UID_MISMATCH)

=== PHAN C: DO HIEU NANG THUC TE TREN MAY SOAN (500 vs 5,000 UNG VIEN) ===
Cham + sort 500 ung vien (TB 100 lan):   0.118 ms/request
Cham + sort 5,000 ung vien (TB 100 lan): 1.333 ms/request (cham hon 11.3x)
Luu y: day moi la cong thuc JS thuan (chua tinh mang + pipeline HGETALL/HMGET Redis + ML model).</div>

<p>Đọc kỹ từng chi tiết trong output thật trên:</p>
<ul>
  <li><strong>Chronological đầu hàng trước xả bài spam:</strong> <code>spam_poster</code> chiếm sạch vị trí <code>#1, #2, #3</code> chỉ bằng cách đăng liền 3 bài bán khoá học trong 7 phút.</li>
  <li><strong>Cộng tuyến tính ngây thơ đầu hàng trước bài cũ &amp; rage-bait:</strong> Tấm meme cũ 5 ngày (<code>#1007</code>) khoá cứng vị trí <code>#1</code>, còn bài tranh cãi nhiều lượt ẩn (<code>#1008</code>) vẫn leo lên <code>#4</code>.</li>
  <li><strong>Hybrid + Re-ranking giải quyết cả 4 vấn đề cùng lúc:</strong> Các bài chất lượng từ người thân thiết (<code>#1004</code>, <code>#1006</code>, <code>#1005</code>) dẫn đầu bảng tin; bài thứ 3 của <code>clb_it</code> (<code>#1010</code>) bị trần <code>MAX_PER_AUTHOR = 2</code> dời khỏi Trang 1 (nên Trang 1 ở Phần B khớp chính xác <code>[1004, 1006, 1011, 1009, 1005]</code>); bài mới 0 like (<code>#1009</code>) được khe <code>#4 [EXPLORE]</code> kéo lên để thoát bẫy khởi động lạnh (cold-start); còn spam và rage-bait văng khỏi Top 6.</li>
  <li><strong>Bằng chứng sống về bẫy phân trang &amp; gắn <code>uid</code>:</strong> Xuất phát từ đúng Trang 1 đã tái xếp hạng đó, Live Cursor đồng thời <strong>lặp lại 2 bài</strong> (<code>#1006</code> vừa tụt dưới ngưỡng <code>1,142</code> sau khi bị ẩn, cộng thêm <code>#1009</code> đã hiện ở Trang 1 nhờ <code>[EXPLORE]</code>) và <strong>làm mất tích bài <code>#1012</code></strong> (vừa bùng tương tác vượt ngưỡng <code>1,142</code>). Cursor mờ ký HMAC gắn <code>uid</code> trỏ Session Snapshot cho đúng <code>0</code> trùng, <code>0</code> sót — và chặn ngay <code>u_other_user</code> mượn cursor của <code>u_cuong</code> bằng lỗi <code>UID_MISMATCH</code>.</li>
  <li><strong>Bằng chứng chi phí CPU:</strong> Chấm + sắp xếp 5.000 ứng viên chậm hơn <strong><code>11,3×</code></strong> so với 500 ứng viên (<code>1,333 ms</code> vs <code>0,118 ms</code>) dù đây mới chỉ là toán tử JS thuần chưa tính mạng, pipeline <code>HGETALL</code>/<code>HMGET</code> Redis hay chạy mô hình ML. Cắt gọn tập ứng viên từ sớm là nguyên tắc bắt buộc.</li>
</ul>

<h3>5. Chống spam và gian lận tương tác lên đầu feed: phòng thủ 5 lớp</h3>

<p>Ngay khoảnh khắc bảng tin của bạn dùng điểm tương tác, bạn đã tạo ra động cơ kinh tế cho kẻ xấu. Hãy nhìn bằng góc nhìn kẻ tấn công — ngoài đời thực, spammer công phá bảng tin chấm điểm bằng bốn đòn quen thuộc:</p>

<ul>
  <li><strong>Click farm &amp; mạng bot (bot ring):</strong> Kẻ lừa đảo đăng một đường link giả mạo rồi thuê 60–500 tài khoản mới lập bấm thích dồn dập trong 60 giây để bài bay lên #1 trước khi quản trị viên kịp thấy.</li>
  <li><strong>Bot &quot;khôn hơn&quot; giả lập thời gian đọc:</strong> Khi phát hiện lượt thích tức thì bị bỏ qua, kẻ viết bot thêm <code>sleep(2000)</code> trước khi gọi <code>POST /likes</code> — nhưng cả dàn bot vẫn chạy từ vài dải proxy rẻ tiền (<code>/24</code>) và dùng tài khoản mới tạo.</li>
  <li><strong>Bài câu phẫn nộ (rage-bait / engagement bait):</strong> Kiểu bài &quot;Bình luận CÓ nếu bạn đồng ý!&quot; hoặc tin gây chia rẽ thu hút nhiều bình luận thật nhưng làm rất nhiều người xem khó chịu bấm Ẩn hoặc Báo cáo.</li>
  <li><strong>Xả bài liên tục (author flooding):</strong> Một tài khoản thương mại bắn liền 5–10 bài quảng cáo để áp đảo tập ứng viên.</li>
</ul>

<p>Một quy tắc đơn lẻ không bao giờ chặn hết bốn kiểu tấn công trên. Hệ thống xếp hạng production dùng <strong>phòng thủ chiều sâu 5 lớp (defense-in-depth)</strong> trước khi sự kiện tương tác được phép đẩy bài lên đầu feed:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Lớp 1</span><span class="lz-t">Account Trust Weight (Trọng số uy tín)</span><span class="lz-d">Nhân phiếu của mỗi tài khoản với trọng số <code>0,05..1,0</code> theo tuổi tài khoản, trạng thái xác thực email/SĐT và lịch sử vi phạm. Tài khoản mới lập chưa xác thực không thể ngang phiếu sinh viên 1 năm tuổi.</span></div>
  <div class="lz-step"><span class="lz-k">Lớp 2</span><span class="lz-t">Dwell-Time Gate (Cổng thời gian đọc)</span><span class="lz-d">Yêu cầu thời gian hiển thị tối thiểu (vd <code>&gt;= 1.500 ms</code>) mới tính điểm xếp hạng — âm thầm gạt bỏ bot bắn API thẳng mà không đọc.</span></div>
  <div class="lz-step"><span class="lz-k">Lớp 3</span><span class="lz-t">Unique-Actor Subnet Cap (Trần tài khoản/dải mạng)</span><span class="lz-d">Giới hạn số tài khoản khác nhau (unique actor) trong cùng một dải mạng <code>/24</code> (hoặc dấu vân tay thiết bị/cụm tương tác kín) được tính điểm cho một bài — chặn gọn bot &quot;khôn&quot; đã thêm <code>sleep(2s)</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Lớp 4</span><span class="lz-t">Velocity Anomaly Freeze (Đóng băng đột biến tốc độ)</span><span class="lz-d">Nếu tốc độ tương tác/phút vọt bất thường trong khi tỉ lệ tài khoản tin cậy quá thấp (<code>&lt; 35%</code>), lập tức đóng băng điểm cộng và đẩy bài vào hàng đợi kiểm duyệt ngầm (shadow quarantine).</span></div>
  <div class="lz-step"><span class="lz-k">Lớp 5</span><span class="lz-t">Demotion &amp; Diversity Cap (Hạ bậc &amp; Trần tác giả)</span><span class="lz-d">Phạt nặng tỉ lệ Ẩn/Báo cáo (dìm bài rage-bait) và giảm điểm theo cấp số nhân cho mỗi bài lặp cùng tác giả (dập tắt xả bài flooding).</span></div>
</div>

<div class="callout warn"><p><strong>Tình huống Wi-Fi trường học (tuyệt đối không chặn cứng IP NAT dùng chung!):</strong> Ở trường đại học như FPTU, hàng trăm sinh viên thật ngồi cùng một địa chỉ IP NAT công cộng / dải mạng <code>/24</code>. Vì vậy Lớp 3 <strong>không bao giờ</strong> khoá tài khoản hay chặn cứng IP: ta chỉ áp trần mạng kết hợp với <strong>Lớp 1 Uy tín tài khoản</strong> (miễn hoặc nới trần cho tài khoản lâu năm đã xác thực) cùng dấu vân tay thiết bị/phiên, và chỉ bật cách ly Lớp 4 khi <em>đồng thời</em> có đột biến tốc độ <em>lẫn</em> tỉ lệ tài khoản tin cậy cực thấp.</p></div>

<p>Demo 3 (<code>chay/sysd-6-3-xep-hang/03-chong-spam-va-click-farm.mjs</code>) cho bộ chấm điểm ngây thơ đối đầu trực diện với phòng thủ 5 lớp dưới một đợt tấn công mô phỏng: <strong>60 bot</strong> dội like vào bài lừa đảo <code>#2001</code> trong 1 phút (34 bot ngây thơ dwell <code>300 ms</code> + 26 bot &quot;khôn hơn&quot; cố tình ngủ <code>2.100 ms</code> để lách Lớp 2, tất cả nằm trên 2 dải mạng <code>/24</code>), đặt cạnh một bài rage-bait (<code>#2004</code>), một tài khoản xả 3 bài quảng cáo (<code>#2005–#2007</code>) và hai bài viết thật chất lượng cao (<code>#2002</code>, <code>#2003</code>) — đặc biệt, ở bài <code>#2002</code>, <strong>12 sinh viên thật đã xác thực (<code>stu_1..stu_12</code>, <code>tw = 1,0</code>) cùng ngồi trên một dải Wi-Fi NAT trường học (<code>103.101.160.0/24</code>, gấp 4× trần <code>MAX_PER_SUBNET = 3</code>)</strong> để kiểm chứng trực tiếp rằng Lớp 3 miễn trần cho tài khoản tin cậy:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-6-3-xep-hang/03-chong-spam-va-click-farm.mjs (trich: lop 1-3 cho tung su kien)</span>
if (e.dwell_ms &lt; MIN_DWELL_MS) { droppedDwell++; continue; }   <span class="tok-comment">// Lop 2: Cong thoi gian doc</span>

if (tw &lt; 0.7) {                                                <span class="tok-comment">// Lop 3: CHI ap tran subnet voi tai khoan uy tin thap</span>
  let actorsInSubnet = subnetCounts.get(e.subnet);             <span class="tok-comment">// (mien tran cho sinh vien da xac thuc chung NAT truong)</span>
  if (!actorsInSubnet) { actorsInSubnet = new Set(); subnetCounts.set(e.subnet, actorsInSubnet); }
  if (!actorsInSubnet.has(e.actor_id) &amp;&amp; actorsInSubnet.size &gt;= MAX_PER_SUBNET) {
    droppedSubnet++; continue;
  }
  actorsInSubnet.add(e.actor_id);
}

effPos += WEIGHT_BY_TYPE[e.event_type] * tw;                   <span class="tok-comment">// Lop 1: Trong so uy tin tai khoan</span></code></pre>

<p>Output chạy thật trên máy soạn (macOS arm64, Node v26.8.1):</p>

<div class="out">=== MO PHONG TAN CONG CLICK FARM (60 BOT, DWELL &lt; 1500ms, SUBNET CAP=3) ===

1) TRUOC PHONG THU (Bo cham diem ngay tho - khong loc bot/tin hieu am):
  #1 [2001] score= 9.81 | SPAM: Link dau tu lai 300% (duoc bot click farm bom)
  #2 [2004] score= 9.01 | RAGE-BAIT: Bai gay war cau binh luan (nhieu an/bao cao)
  #3 [2002] score= 7.23 | THAT: Tai lieu on tap System Design + de mau OJT
  #4 [2003] score= 6.97 | THAT: Giai thich loi deadlock PostgreSQL do an SWP391
  #5 [2005] score= 3.63 | FLOOD #1: Quang cao ban phim gia re
  #6 [2006] score= 3.45 | FLOOD #2: Quang cao tai nghe gia re
  #7 [2007] score= 3.28 | FLOOD #3: Quang cao chuot gia re

2) SAU PHONG THU 5 LOP (Trust Weight + Dwell Gate + Subnet Cap + Velocity Freeze + Demotion/Diversity):
  #1 [2002] score= 7.23 | effPos= 92.0 effNeg=  0.0 | OK                              | THAT: Tai lieu on tap System Design + de mau OJT
  #2 [2003] score= 6.97 | effPos= 53.0 effNeg=  0.0 | OK                              | THAT: Giai thich loi deadlock PostgreSQL do an SWP391
  #3 [2005] score= 3.63 | effPos=  5.0 effNeg=  0.0 | OK                              | FLOOD #1: Quang cao ban phim gia re
  #4 [2006] score= 1.55 | effPos=  5.0 effNeg=  0.0 | DIVERSITY_PENALTY(#2)           | FLOOD #2: Quang cao tai nghe gia re
  #5 [2007] score= 0.66 | effPos=  5.0 effNeg=  0.0 | DIVERSITY_PENALTY(#3)           | FLOOD #3: Quang cao chuot gia re
  #6 [2001] score= 0.05 | effPos=  0.6 effNeg= 16.5 | QUARANTINED(velocity+low_trust) | SPAM: Link dau tu lai 300% (duoc bot click farm bom)
  #7 [2004] score= 0.01 | effPos= 67.0 effNeg=126.0 | DEMOTED(neg_signals)            | RAGE-BAIT: Bai gay war cau binh luan (nhieu an/bao cao)

=== CHI TIET PHONG THU CHIEU SAU VOI BAI CLICK FARM #2001 ===
Tong su kien bom trong 1 phut: 60 | Ty le tai khoan tin cay: 0.0%
Bi loai o Lop 2 Dwell Gate (&lt;1500ms): 34 | Bi loai o Lop 3 Subnet Cap (tw&lt;0.7): 20
Lop 1 Trust Weight giu lai effPos: 0.62 (tu 60 like gia!) | Lop 4+5: QUARANTINED(velocity+low_trust)

=== KIEM CHUNG WI-FI NAT TRUONG HOC VOI BAI THAT #2002 ===
12 sinh vien xac thuc (tw=1.0) chung NAT 103.101.160.0/24 (&gt; cap 3): bi loai o Lop 3 = 0 | effPos giu nguyen = 92.0</div>

<p>Hãy xem phòng thủ chiều sâu tháo gỡ đợt tấn công từng lớp một: dưới bộ chấm điểm ngây thơ, bài spam click farm lên thẳng <strong><code>#1</code></strong> còn bài rage-bait chiếm <strong><code>#2</code></strong>, đẩy hai bài thật xuống <code>#3–#4</code>. Sau khi bật 5 lớp phòng thủ, Lớp 2 loại gọn <code>34</code> bot bấm tức thì; Lớp 3 (chỉ áp cho <code>tw &lt; 0,7</code>) tóm tiếp <code>20</code> trong số <code>26</code> bot &quot;khôn&quot; uy tín thấp đã giả ngủ 2,1 giây; Lớp 1 bóp <code>6</code> con bot lọt lưới xuống chỉ còn <strong><code>effPos = 0,62</code></strong> (từ 60 lượt thích giả!); và Lớp 4 bắt quả tang đột biến <code>60</code> sự kiện/phút với <code>0,0%</code> tài khoản tin cậy nên cách ly bài <code>#2001</code> về <code>0,05</code>. Cùng lúc đó, bài rage-bait <code>#2004</code> bị hạ bậc xuống <code>#7</code>, loạt xả bài quảng cáo bị nén bằng phạt đa dạng, và hai bài thật quay vững về <strong><code>#1</code> và <code>#2</code></strong> — còn phần kiểm chứng Wi-Fi NAT xác nhận cả <code>12</code> sinh viên đã xác thực dùng chung dải <code>103.101.160.0/24</code> (vượt trần <code>3</code>) đều có <code>0</code> lượt bị loại ở Lớp 3 (<code>effPos = 92,0</code> giữ nguyên). Lưu ý đánh đổi còn lại: một tân sinh viên <em>mới lập tài khoản chưa xác thực</em> ngồi trên Wi-Fi trường vẫn sẽ chạm trần uy tín thấp cho tới khi xác thực email trường hoặc tích đủ tuổi tài khoản.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Trả về thông báo lỗi chống spam quá chi tiết cho bot.</strong> Tuyệt đối không trả <code>400 { "error": "Like bi bo qua vi dwell_ms &lt; 1500 hoac vuot tran subnet" }</code>. Phản hồi chi tiết như vậy biến API của bạn thành cái máy chấm thử miễn phí giúp kẻ viết bot dò ra mọi ngưỡng chặn trong 10 phút! Hãy trả <code>200 OK</code> bình thường trên giao diện (kết hợp rate limit ở lớp ngoài từ <a href="/courses/system-design/learn?lessonSlug=sysd-5-1-thuat-toan">Chương 5</a> để chặn lưu lượng rác thô), đồng thời <strong>âm thầm hạ trọng số (silent discounting)</strong> phiếu không đáng tin trong pipeline xếp hạng và áp dụng <strong>hạ bậc ngầm (shadow demotion)</strong>.</p></div>

<h3>6. Nếu… thì sao? — 4 sự cố sản xuất và suy giảm có chủ đích (Graceful Degradation)</h3>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Nếu Ranking Service hoặc Feature Store chậm quá 60 ms hay sập hoàn toàn thì sao?</div><div class="lz-nsub">Áp dụng tư duy <strong>suy giảm có chủ đích (graceful degradation)</strong> trong Google SRE: bọc lời gọi xếp hạng bằng timeout cứng (vd <code>60 ms</code>) + cầu dao (circuit breaker). Khi timeout hoặc gặp lỗi 5xx, hệ thống tự động rơi về bảng tin theo thời gian (Hybrid chronological) từ <a href="/courses/system-design/learn?lessonSlug=sysd-6-2-luu-feed">Bài 6.2</a>. Người dùng vẫn đọc được bài mới thay vì nhìn màn hình trắng lỗi 500!</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Nếu vòng lặp phản hồi (feedback loop) làm bài cũ/tác giả lớn nuốt sạch lượt xem thì sao?</div><div class="lz-nsub">Bài đứng #1 nhận lượt hiển thị gấp 10 lần chỉ vì nó đang ở #1 (<strong>thiên lệch vị trí — position bias</strong>), kéo theo thêm like rồi bám chặt #1 trong khi tác giả mới mãi 0 lượt xem. Dành 5–10% khe khám phá (như <code>[EXPLORE]</code> ở Demo 2) để thử nghiệm bài mới với nhóm nhỏ người đọc, và ghi log vị trí hiển thị để khử thiên lệch vị trí khi huấn luyện lại mô hình.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Nếu công thức trọng số mới vừa deploy làm tỉ lệ Ẩn bài tăng vọt thì sao?</div><div class="lz-nsub">Đừng bao giờ viết cứng (hardcode) trọng số xếp hạng trong mã biên dịch mà không có cấu hình theo phiên bản / cờ tính năng (feature flag). Đưa trọng số mới qua lộ trình <strong>Shadow Mode → A/B Test 1% → 10% → 50%</strong> kèm chốt tự động quay lui (rollback) theo chỉ số rào chắn (p99, tỉ lệ fallback, tỉ lệ ẩn/báo cáo) để hạ cấp trong vài giây mà không cần deploy lại container.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Nếu một bài viết bị tác giả xoá hoặc bị gỡ vi phạm khi đang nằm trong Session Snapshot 10 phút thì sao?</div><div class="lz-nsub">Ảnh chụp phiên chỉ chứa <strong>mảng ID bài</strong>, không bao giờ chép cả nội dung JSON. Mỗi request tải trang vẫn phải bơm nội dung từ cache/CSDL và kiểm <code>deleted_at IS NULL</code> cùng <code>safety_state != &apos;quarantined&apos;</code>, âm thầm gạt bài đã gỡ đúng như kỷ luật của Bài 6.1–6.2.</div></div></div>
</div>

<h3>7. Ở công ty làm thế nào?</h3>

<ul>
  <li><strong>Tiến hoá từng chặng — đừng nhảy thẳng lên Deep Learning ngày đầu:</strong> Các đội ngũ thật đi qua bốn bậc rõ ràng: (1) Xếp theo thời gian cho đến khi người dùng theo dõi đủ nhiều để bài hay bị chôn; (2) Công thức tất định đơn giản (tương tác log + suy giảm thời gian + phạt tín hiệu âm + trần đa dạng); (3) Kiến trúc lai 2 tầng (affinity offline + Redis Feature Store + chấm online L1/L2 + Session Snapshot); (4) Mô hình học máy (GBDT / mạng hai tháp — sẽ học ở <a href="/courses/system-design/learn?lessonSlug=sysd-10-2-goi-y">Bài 10.2</a>, và bạn sẽ học nền tảng học máy ở khoá <a href="/courses/machine-learning">/courses/machine-learning</a>).</li>
  <li><strong>Bài học từ các sự cố chỉ số xếp hạng đã công khai trong ngành:</strong> Thiết kế tín hiệu tạo hệ quả trực tiếp lên hành vi toàn nền tảng. Tháng <strong>8/2012</strong>, <strong>YouTube</strong> công bố chuyển từ lượt xem/click thô sang <strong>thời lượng xem (watch time)</strong> (Eric Meyerson, <em>&quot;YouTube Now: Why We Focus on Watch Time&quot;</em>, YouTube Creator Blog) vì tối ưu lượt click thưởng cho ảnh bìa giật gân khiến người xem bỏ đi sau vài giây. Ngược lại, sau đợt cải tổ News Feed ngày <strong>11/01/2018</strong> của <strong>Facebook</strong> sang <strong>Meaningful Social Interactions (MSI)</strong> (Adam Mosseri &amp; Mark Zuckerberg, <em>&quot;Bringing People Closer Together&quot;</em>, Facebook Newsroom), nghiên cứu nội bộ của công ty được <em>The Wall Street Journal</em> công bố trong loạt <em>&quot;The Facebook Files&quot;</em> (tháng 9/2021) chỉ ra việc đặt trọng số cao cho bình luận và biểu cảm phẫn nộ đã vô tình khuếch đại nội dung chia rẽ, gây bức xúc. Cả hai ca thật chốt cùng một nguyên tắc kỹ thuật: tối ưu tín hiệu giữ chân ngầm kèm rào chắn tín hiệu âm, không chạy theo tổng lượt click hay bình luận thô.</li>
  <li><strong>Chạy bóng (Shadow Mode) &amp; Thử nghiệm A/B (A/B Testing) trước khi bật 100%:</strong> Trước khi đổi công thức cho người dùng thật, kỹ sư chạy bộ chấm điểm mới ở chế độ <em>Shadow Mode</em> (tính điểm bất đồng bộ và ghi log, chưa trả ra giao diện) để kiểm CPU/độ trễ và soi chênh lệch Top 10, rồi chạy A/B test đối chiếu <strong>Chỉ số Bắc Đẩu (North Star Metric</strong> — tương tác chất lượng, tỉ lệ quay lại sau 7 ngày) với <strong>Chỉ số rào chắn (Guardrail Metrics</strong> — độ trễ p99, tỉ lệ ẩn/báo cáo, tỉ lệ rơi về fallback, độ đa dạng tác giả).</li>
  <li><strong>Luôn ghi log phân rã điểm &amp; cách ly môi trường thử nghiệm:</strong> Hệ thống production lấy mẫu ghi lại <code>(viewer_id, post_id, rank_pos, feature_snapshot, score_components, model_version)</code> đổ vào pipeline dữ liệu (sẽ học kỹ ở khoá <a href="/courses/data-engineering">/courses/data-engineering</a>) để khi ai đó hỏi &quot;vì sao bài spam này lại đứng #1?&quot; thì truy ra đúng thành phần điểm trong vài phút. Và giống bài học từ sự cố <strong>10/10/2026</strong> của <code>cuongthai.com</code> (chạy test ở máy dev chạm kho lưu trữ production và gửi email thật) hay vụ đua deploy <strong>03/07/2026</strong>, mọi thí nghiệm xếp hạng phải tách riêng namespace trong Feature Store và đi qua một đường ống phát hành cấu hình duy nhất.</li>
  <li><strong>Tôn trọng ngân sách timeout &amp; chặn rác nhiều lớp:</strong> Hãy nhớ <code>cuongthai.com</code> đứng sau Cloudflare (cắt request sau ~100–125 giây với lỗi 524) và chống spam câu hỏi AI bằng hạn mức nhiều lớp (theo phút, theo ngày, theo IP). Xếp hạng bảng tin áp dụng đúng tư duy đó ở nhịp chặt hơn nhiều: đặt timeout cứng <code>50–60 ms</code> cho dịch vụ xếp hạng, và ghép chặn lưu lượng ở biên/gateway (<a href="/courses/system-design/learn?lessonSlug=sysd-5-4-dat-dau">Bài 5.4</a>) với trọng số uy tín bên trong pipeline xếp hạng.</li>
</ul>

<h3>8. Phỏng vấn viên sẽ hỏi</h3>

<ol>
  <li><strong>[Intern / Fresher] &quot;Sao không đơn giản là <code>ORDER BY likes DESC</code> hay <code>created_at DESC</code> cho xong?&quot;</strong>
    <br><em>Câu trả lời mẫu ngắn:</em> <code>created_at DESC</code> thuần khiến người xả bài chiếm hết màn hình và làm người bận bỏ lỡ bài hay; còn <code>likes DESC</code> thuần làm bài viral 5 ngày trước đóng băng mãi ở #1 và tiếp tay cho bài câu view độc hại. Công thức khởi đầu tốt kết hợp tương tác dạng log (suy giảm biên), phạt tín hiệu âm (ẩn/báo cáo) và suy giảm theo thời gian <code>1 / (age + 2)^G</code>.
    <br><em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Vì sao bọc trong <code>log1p</code> thay vì cộng thẳng, và vì sao cộng thêm <code>+2</code> vào số giờ tuổi bài?&quot; (Đáp: suy giảm biên chống bài cũ độc chiếm và ép kẻ spam trả chi phí hàm mũ; cộng <code>+2</code> tránh chia cho 0 và tránh bài mới 10 giây có 1 like vọt điểm bất thường.)
    <br><em>Lỗi trả lời hay gặp:</em> Nhảy ngay sang &quot;em sẽ huấn luyện mạng nơ-ron sâu&quot; trong khi chưa giải thích được tín hiệu âm, time decay và điểm mẫu nhỏ.</li>
  <li><strong>[1–2 năm] &quot;Khi bảng tin xếp theo điểm và điểm đổi liên tục mỗi giây, bạn phân trang thế nào để Trang 2 không bị trùng bài hay rớt bài?&quot;</strong>
    <br><em>Câu trả lời mẫu ngắn:</em> Khác với mốc thời gian bất biến ở feed chronological, điểm xếp hạng thay đổi từng giây — và bước tái xếp hạng còn chèn bài khám phá điểm thấp lên Trang 1. Truy vấn trực tiếp <code>score &lt; cursorScore</code> sẽ lặp lại bài Trang 1 vừa tụt điểm (cùng bài khám phá) và bỏ sót bài Trang 2 tăng điểm vượt ngưỡng. Giải pháp là đóng băng danh sách ID đã tái xếp hạng cho phiên cuộn trong Redis theo khoá gắn người dùng (<code>feed_sess:{uid}:{sid}</code>, TTL 5–15 phút) và trả cursor mờ ký HMAC <code>{uid, sid, off}</code>: HMAC chống client sửa <code>off</code>/<code>sid</code>, còn gắn và đối chiếu <code>decoded.uid === authUser.id</code> ngăn người khác sao chép cursor phiên rồi dùng lại. Kéo làm mới thì tạo phiên mới.
    <br><em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Nếu một bài trong ảnh chụp 10 phút đó vừa bị tác giả xoá hoặc bị khoá vi phạm thì sao?&quot; (Đáp: ảnh chụp chỉ giữ ID, lúc bơm nội dung Trang 2 vẫn đọc nguồn sự thật và lọc sạch tombstone/bài bị cách ly.)
    <br><em>Lỗi trả lời hay gặp:</em> Bê nguyên keyset cursor <code>(score, post_id)</code> từ feed thời gian sang mà quên rằng <code>score</code> biến đổi liên tục, hoặc chỉ ký <code>{sid, off}</code> mà quên gắn và kiểm <code>uid</code>.</li>
  <li><strong>[2–3 năm] &quot;Nên tính điểm xếp hạng offline hay online?&quot;</strong>
    <br><em>Câu trả lời mẫu ngắn:</em> Làm thuần một cực đều gãy. Tính nặng online trực tiếp trên 2.000 ứng viên đốt <code>360 ms</code> CPU/request (vỡ SLO 150 ms p99 và ngốn hàng trăm đến hơn nghìn máy chủ ngay cả khi có cache); còn tính sẵn offline cho mọi người dùng mỗi 10 phút lại đốt CPU cho hàng triệu người ngủ và trả feed trễ. Thiết kế chuẩn tách ba nhịp: <strong>Offline</strong> tính đặc trưng chậm (độ thân thiết 30 ngày, uy tín tác giả), <strong>Near-line</strong> cập nhật bộ đếm dạng Hash (<code>feat:post:{id}</code>) vào Redis, và <strong>Online</strong> đọc lô bằng một vòng pipeline <code>HGETALL</code>/<code>HMGET</code> rồi chạy phễu 2 tầng (500 Nhẹ → 80 Nặng, <code>16,4 ms</code> CPU/req, độ trễ ước lượng tuần tự ~<code>70 ms</code> — đo p99 thật bằng load test) kèm Session Snapshot.
    <br><em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Nếu dịch vụ xếp hạng hoặc Feature Store chết thì toàn bộ app có chết theo không?&quot; (Đáp: không — đặt timeout cứng 60 ms + circuit breaker tự rơi về bảng tin theo thời gian từ Bài 6.2 để giữ tính sẵn sàng.)
    <br><em>Lỗi trả lời hay gặp:</em> Nói chung chung &quot;chạy cron mỗi phút tính lại bảng tin mọi user lưu vào Redis&quot; mà không tính QPS/RAM cho người dùng ngủ, hoặc gọi <code>MGET</code> lên khoá Hash Redis thay vì pipeline <code>HGETALL</code>/<code>HMGET</code>.</li>
  <li><strong>[Senior 3+ năm] &quot;Kẻ xấu mua 500 tài khoản để bơm một bài lừa đảo lên #1, thậm chí đã thêm <code>sleep(2s)</code> trước khi like. Bạn chặn thế nào mà không khoá oan mạng Wi-Fi trường đại học?&quot;</strong>
    <br><em>Câu trả lời mẫu ngắn:</em> Áp dụng phòng thủ nhiều lớp và hạ trọng số âm thầm: (1) nhân trọng số uy tín tài khoản (tuổi, xác thực, lịch sử); (2) giới hạn số tài khoản khác nhau trên mỗi dải <code>/24</code> nhưng chỉ siết với tài khoản uy tín thấp (nới trần cho tài khoản sinh viên lâu năm đã xác thực trên NAT trường); (3) phát hiện đột biến tốc độ kèm tỉ lệ tài khoản tin cậy thấp để đóng băng điểm và đẩy vào hàng đợi kiểm duyệt ngầm; (4) phạt mạnh tín hiệu ẩn/báo cáo từ người dùng thật; (5) vẫn trả <code>200 OK</code> thay vì lộ ngưỡng chặn cho kẻ viết bot.
    <br><em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Làm sao đảm bảo luật chống spam không dìm nhầm tin khẩn chính thống từ một tài khoản giảng viên mới lập?&quot; (Đáp: chạy bóng shadow-mode trước khi bật, xác thực huy hiệu tài khoản chính thức/domain trường để cấp sẵn uy tín cao, và theo dõi tỉ lệ khiếu nại báo nhầm cùng khe khám phá.)
    <br><em>Lỗi trả lời hay gặp:</em> Chỉ dựa vào rate limit theo IP (làm chết mạng NAT trường học) hoặc trả thông báo lỗi chỉ rõ ngưỡng giúp bot lách luật ngay lập tức.</li>
</ol>

<h3>9. Chạy thử từng bước trên máy bạn</h3>

<p>Cả ba chương trình demo chỉ cần <strong>Node 22+</strong> (chạy thẳng trên macOS, Windows hoặc Linux — không cần cài gói ngoài hay bật Docker). Lưu ý phiên bản: mô-đun tích hợp <code>node:sqlite</code> chạy không cần cờ từ Node 22.13 / 23.4; nếu máy bạn đang dùng bản Node 22 cũ hơn, hãy thêm <code>--experimental-sqlite</code> ngay sau chữ <code>node</code>:</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Uoc luong ngan sach do tre p99, 4 kien truc xep hang va RAM Feature Store</span>
node chay/sysd-6-3-xep-hang/01-uoc-luong-ngan-sach-ranking.mjs

<span class="tok-comment"># 2. Cham diem 2 tang, Wilson bound, phan trang Session Snapshot &amp; do toc do 500 vs 5,000 ung vien</span>
node chay/sysd-6-3-xep-hang/02-pipeline-offline-online-va-session-cursor.mjs

<span class="tok-comment"># 3. Tan cong click farm (60 bot) + rage-bait + xa bai vs phong thu 5 lop</span>
node chay/sysd-6-3-xep-hang/03-chong-spam-va-click-farm.mjs</code></pre>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Thử áp lực ngân sách độ trễ &amp; tỉ lệ trúng cache (Demo 1):</strong> Chạy <code>CANDIDATE_K=1000 HEAVY_K=150 CACHE_HIT_RATE=0.20 node chay/sysd-6-3-xep-hang/01-uoc-luong-ngan-sach-ranking.mjs</code>. Quan sát cách phương án 1-Stage Heavy vượt ngân sách <code>150 ms</code> (ước lượng <code>234.0 ms</code>, <code>VO +84.0 ms</code>) trong khi 2-Stage Hybrid vẫn nằm ở <code>85.0 ms</code> ước lượng, và việc tỉ lệ trúng Session Cache giảm từ 45% xuống 20% đẩy chi phí Hybrid có cache từ <code>$10.000</code> lên <code>$25.040/tháng</code> (vẫn rẻ hơn <code>5,6×</code> so với 1-Stage có cache ở <code>$140.240/tháng</code>).</li>
    <li><strong>Siết trọng lực thời gian &amp; trần đa dạng tác giả (Demo 2):</strong> Chạy <code>GRAVITY=2.2 MAX_PER_AUTHOR=1 node chay/sysd-6-3-xep-hang/02-pipeline-offline-online-va-session-cursor.mjs</code>. Kiểm tra xem <code>clb_it</code> giờ chỉ còn đúng 1 bài (<code>#1004</code>) trong Top 6 (đẩy <code>#1011</code> ra khỏi Top 6), bài <code>#1005</code> leo lên <code>#3</code>, và phân trang Session Snapshot vẫn giữ <code>Trung=0, Bo sot=0</code> (đồng thời chặn <code>u_other_user</code> bằng <code>UID_MISMATCH</code>) trong khi Live Cursor bị <code>Trung=2 (1009,1006), Bo sot bai nhay hang=2 (1010,1011)</code>.</li>
    <li><strong>Tăng gấp đôi dàn bot click farm &amp; siết trần subnet (Demo 3):</strong> Chạy <code>BOT_COUNT=120 MAX_PER_SUBNET=2 MIN_DWELL_MS=1500 node chay/sysd-6-3-xep-hang/03-chong-spam-va-click-farm.mjs</code>. Xác nhận bài spam <code>#2001</code> bị loại <code>69</code> bot ngây thơ ở Lớp 2 Dwell Gate, chặn <code>47</code> bot &quot;khôn&quot; uy tín thấp ở Lớp 3 Subnet Cap, chỉ còn <code>effPos = 0.42</code> từ 120 like giả và bị đóng băng <code>QUARANTINED</code>, trong khi cả 12 sinh viên đã xác thực trên Wi-Fi NAT trường <code>103.101.160.0/24</code> vẫn có <code>bi loai o Lop 3 = 0</code> và hai bài thật <code>#2002</code> (<code>effPos = 92.0</code>), <code>#2003</code> (<code>effPos = 53.0</code>) giữ nguyên <code>#1</code> và <code>#2</code>.</li>
    <li><strong>Bài tập thiết kế mini (LabFlow AI):</strong> Viết một bản đặc tả xếp hạng dài 10 dòng cho bảng tin sinh viên LabFlow của bạn: nêu rõ (a) 3 tín hiệu dương + 2 tín hiệu âm kèm trọng số, (b) phần nào tính offline và phần nào tính online, (c) phương án fallback khi xếp hạng quá 60 ms, và (d) cách chặn bot trên Wi-Fi trường mà không khoá oan sinh viên thật.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Cả ba lần chạy đổi biến môi trường đều tái tạo đúng các con số kiểm chứng trên (ước lượng <code>85.0 ms</code> / <code>$25.040</code> ở Bài 1; <code>Trung=0, Bo sot=0</code>, chặn <code>UID_MISMATCH</code> và <code>clb_it</code> chỉ có 1 bài trong Top 6 ở Bài 2; <code>effPos = 0.42</code> bị cách ly còn <code>bi loai o Lop 3 = 0</code> cho 12 sinh viên NAT trường trên <code>#2002</code> tại Bài 3), và bạn giải thích trôi chảy vì sao Session Snapshot + cursor mờ HMAC gắn <code>uid</code> bảo vệ phân trang bảng tin có điểm.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Multi-stage Ranking Funnel (Phễu xếp hạng đa tầng)</span><span class="v">Tách xếp hạng thành Tạo ứng viên → Lọc cứng → Chấm nhẹ → Chấm nặng → Tái xếp hạng để nằm gọn trong ngân sách p99.</span></div>
  <div class="kv"><span class="k">Engagement Signals (Tín hiệu tương tác dương/âm)</span><span class="v">Hành vi người dùng (like, comment, share, thời gian dừng đọc đối lập với ẩn bài, báo cáo, tắt tiếng) dùng để ước lượng giá trị thật của bài.</span></div>
  <div class="kv"><span class="k">Time Decay / Gravity (Suy giảm thời gian / Trọng lực)</span><span class="v">Chia điểm cho <code>(tuổi bài + c)^G</code> để bài cũ tự chìm dần và nhường chỗ cho nội dung mới.</span></div>
  <div class="kv"><span class="k">Wilson Score Lower Bound (Cận dưới khoảng Wilson)</span><span class="v">Ước lượng thống kê cận dưới độ tin cậy (Wilson, 1927) ngăn bài mẫu quá nhỏ (1 like / 1 view = 100%) thắng bài đã kiểm chứng.</span></div>
  <div class="kv"><span class="k">Feature Store (Kho đặc trưng)</span><span class="v">Kho đọc cực nhanh (thường là Redis) lưu sẵn đặc trưng tính offline (độ thân thiết) và bộ đếm near-line để đọc theo lô lúc chấm online.</span></div>
  <div class="kv"><span class="k">Session Snapshot Cursor (Con trỏ ảnh chụp phiên)</span><span class="v">Đóng băng danh sách ID bài đã xếp hạng trong 5–15 phút sau một cursor mờ ký HMAC để Trang 2+ không lặp hay sót bài khi điểm đổi.</span></div>
  <div class="kv"><span class="k">Cold-Start Exploration (Khám phá bài khởi động lạnh)</span><span class="v">Dành một tỉ lệ nhỏ vị trí đầu feed cho bài mới đăng 0 tương tác để thu phản hồi ban đầu và phá vòng lặp &quot;bài cũ nuốt hết lượt xem&quot;.</span></div>
  <div class="kv"><span class="k">Shadow Demotion &amp; Quarantine (Hạ bậc &amp; Cách ly ngầm)</span><span class="v">Âm thầm giảm trọng số phiếu đáng ngờ hoặc đóng băng đột biến điểm bất thường mà không trả thông báo lỗi lộ ngưỡng cho kẻ tấn công.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Bảng tin theo thời gian gãy khi người dùng theo dõi hàng trăm tài khoản vì nạn xả bài và bỏ lỡ tin hay — nhưng sản phẩm nhỏ trên một VPS nên giữ chronological hoặc công thức suy giảm đơn giản có cache trước khi dựng hệ thống phức tạp.</li>
  <li>Kiến trúc <strong>lai 2 tầng (500 Nhẹ → 80 Nặng) + Session Cache</strong> giữ độ trễ ước lượng tuần tự ở <code>70,4 ms</code> trong mục tiêu SLO <code>150 ms</code> p99 (p99 thật kiểm bằng load test), rẻ hơn <code>19,2×</code> khi so sòng phẳng cùng có cache với Pure Online (tối đa <code>34,9×</code> là cận trên mô hình so với Pure Online không cache) — chủ yếu nhờ giảm CPU chấm điểm mỗi request từ <code>360,0 ms</code> xuống <code>16,4 ms</code>.</li>
  <li>Chấm điểm lành mạnh kết hợp <strong>tín hiệu dương dạng log</strong> (rõ ràng + thời gian dừng đọc/xem như bước ngoặt 2012 của YouTube), <strong>phạt mạnh tín hiệu âm</strong> (ẩn/báo cáo — tránh bẫy Goodhart như đợt MSI 2018 của Facebook), <strong>suy giảm thời gian</strong>, <strong>cận dưới Wilson</strong> cho mẫu nhỏ và <strong>độ thân thiết offline</strong> — với các hệ số tinh chỉnh bằng A/B test thay vì đoán cứng.</li>
  <li>Vì điểm số biến đổi từng giây và tái xếp hạng chèn khe khám phá, phân trang trực tiếp theo điểm sẽ gây trùng bài và sót bài; đóng băng danh sách ID đã tái xếp hạng vào <strong>Session Snapshot</strong> (<code>feed_sess:{uid}:{sid}</code>) sau cursor mờ ký HMAC gắn <code>uid</code> (<code>{uid, sid, off}</code>) giải quyết triệt để và an toàn mà không cần sửa API phía client.</li>
  <li>Chặn click farm, rage-bait và xả bài bằng <strong>5 lớp phòng thủ âm thầm</strong> — Uy tín tài khoản, Cổng thời gian đọc, Trần tài khoản theo dải mạng (tôn trọng NAT Wi-Fi trường), Đóng băng đột biến tốc độ và Hạ bậc/Đa dạng tác giả — tuyệt đối không lộ ngưỡng chặn cho bot.</li>
  <li>Luôn bảo vệ tính sẵn sàng bằng timeout cứng + <strong>fallback về bảng tin theo thời gian</strong>, phát hành trọng số mới qua Shadow Mode &amp; A/B test có chỉ số rào chắn, và luôn bơm dữ liệu thật để lọc bài đã xoá khỏi ảnh chụp phiên.</li>
</ul>

<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation</span><span class="lc-sub">Tài liệu chính thức về Hash, Sorted Set, pipeline và TTL dùng để dựng Feature Store và Session Snapshot.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Official Documentation</span><span class="lc-sub">Tài liệu chính thức về khoá chính tổ hợp, ràng buộc CHECK và truy vấn tổng hợp lô đứng sau bảng độ thân thiết offline.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google Site Reliability Engineering (SRE Book)</span><span class="lc-sub">Nền tảng về SLO độ trễ p99, ngân sách lỗi và suy giảm có chủ đích (graceful degradation) khi dịch vụ xếp hạng gặp sự cố.</span></span>
</a>
<a class="link-card" href="https://github.com/donnemartin/system-design-primer" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">The System Design Primer</span><span class="lc-sub">Tài liệu tổng hợp về các tầng cache, xử lý bất đồng bộ và đánh đổi độ trễ – độ tươi mới trong hệ thống thiên đọc.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Documentation</span><span class="lc-sub">Tài liệu chính thức cho node:sqlite, node:crypto (ký cursor HMAC) và perf_hooks dùng trong ba demo chạy thật của bài.</span></span>
</a>
</div>
`,
    },
    {
      title: "6.4 — A notification system: in-app, push, email, batching|||6.4 — Hệ thông báo: trong app, push, email, gom lô",
      slug: "sysd-6-4-thong-bao",
      type: "LESSON",
      isFreePreview: true,
      description: "Thiết kế hệ thông báo đa kênh ở quy mô lớn với con số chi phí, lược đồ tuỳ chọn người dùng, khử trùng 3 lớp, gom lô, giờ yên lặng theo múi giờ IANA chống thundering herd và hàng đợi ưu tiên cô lập kênh.",
      content: `
${G06_4}
<div class="ml-en">
<span class="eyebrow">Chapter 6 · Lesson 6.4 · Case study: news feed and notifications</span>
<h2>Designing a multi-channel notification system: preferences, 3-layer deduplication, quiet hours, batching, and channel-isolated priority queues</h2>
<p class="lead">In <a href="/courses/system-design/learn?lessonSlug=sysd-6-1-mo-hinh-feed">Lessons 6.1–6.3</a>, we built a ranked news feed for <strong>CampusPulse</strong> (LabFlow AI: 10M DAU, 30M registered accounts). Now a lecturer updates an exam deadline, a classmate mentions you, 50 peers like your lab notes, and a student requests a login OTP at 23:15 — all at the exact moment Marketing blasts a weekly newsletter. Sending every raw trigger straight to push, email, and SMS burns millions in provider fees, wakes users up at midnight, buries critical OTPs behind promotional campaigns, and destroys your email domain reputation. In this lesson, you will model multi-channel traffic and FinOps costs, design a production preference, inbox, and partitioned delivery schema, run a stateful 3-layer deduplication + IANA quiet-hours router on <code>node:sqlite</code>, and prove with discrete-event simulation why channel bulkheads, weighted priority lanes, and a dedicated P0 Email worker pool keep P0 Push and P0 Email queue wait at <code>0 ms</code> even while SMTP slows down.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/api-design/learn?lessonSlug=api-12-3-mo-rong">API &amp; System Design — 12.5 Making it handle load: cache, transactional outbox, and notification queue</a>: why you must never send email synchronously inside an HTTP request, and how a transactional outbox + relay + retry queue moves a single booking event off the request path without losing it. We will not repeat the outbox mechanics here — this lesson builds the full <strong>multi-channel notification platform</strong> downstream of the event stream: user preferences, stateful 3-layer dedup and coalescing, timezone-aware quiet hours with anti-thundering-herd jitter, priority queues with channel bulkheads, security abuse defenses, and email deliverability boundaries.</p></div>

<p>This lesson builds on queuing fundamentals from <a href="/courses/system-design/learn?lessonSlug=sysd-3-3-hang-doi">Lesson 3.3</a>, time-ordered IDs from <a href="/courses/system-design/learn?lessonSlug=sysd-3-5-dinh-danh">Lesson 3.5</a>, and rate limiting from <a href="/courses/system-design/learn?lessonSlug=sysd-5-1-thuat-toan">Lesson 5.1</a>, and leads directly into real-time WebSocket gateways in <a href="/courses/system-design/learn?lessonSlug=sysd-7-1-ket-noi">Lesson 7.1</a>, multi-device read synchronization in <a href="/courses/system-design/learn?lessonSlug=sysd-7-2-thu-tu">Lesson 7.2</a>, and payment webhooks in <a href="/courses/system-design/learn?lessonSlug=sysd-8-2-luong-thanh-toan">Lesson 8.2</a>.</p>

<h3>1. Why &quot;just send a notification&quot; breaks at scale: four channels, four completely different physics</h3>

<p>Beginners treat In-App, Mobile Push, Email, and SMS as four interchangeable <code>if/else</code> branches inside one worker. In production, each channel has radically different latency, cost, reliability, legal rules, and failure modes:</p>

<table>
  <thead>
    <tr>
      <th>Channel</th>
      <th>Delivery mechanism</th>
      <th>Typical latency</th>
      <th>Direct unit cost (illustrative)</th>
      <th>Primary failure / abuse risk</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>In-App (Bell / Inbox)</strong></td>
      <td>PostgreSQL inbox row + WebSocket/SSE push if online</td>
      <td><code>&lt; 200 ms</code></td>
      <td>Internal DB + Redis RAM only</td>
      <td>Unbounded inbox table growth; hot unread-count queries (solved via denormalized counters in §3)</td>
    </tr>
    <tr>
      <td><strong>Mobile Push</strong></td>
      <td>Apple APNs (iOS) / Google FCM HTTP v1 (Android) over HTTP/2</td>
      <td><code>0.5–3 s</code> (best effort)</td>
      <td><code>$0</code> protocol fee (worker infra only)</td>
      <td>Dead tokens (APNs <code>410 Unregistered</code> / <code>400 BadDeviceToken</code>; FCM v1 <code>404 UNREGISTERED</code>), OS battery throttling, lock-screen PII leaks</td>
    </tr>
    <tr>
      <td><strong>Email</strong></td>
      <td>Provider API / SMTP (Amazon SES, Postmark, Resend)</td>
      <td><code>2–30 s</code></td>
      <td><code>~$0.10 / 1,000</code> emails (SES-class)</td>
      <td>Hard bounces &amp; spam complaints burn domain reputation → OTP lands in Spam!</td>
    </tr>
    <tr>
      <td><strong>SMS</strong></td>
      <td>Telecom aggregators (Twilio, SNS, local VN gateways)</td>
      <td><code>2–15 s</code></td>
      <td><code>~$0.045 / SMS</code> (<code>~450×</code> email!)</td>
      <td>SMS Pumping / Toll Fraud draining thousands of dollars in minutes</td>
    </tr>
  </tbody>
</table>

<p><strong>Everyday analogy:</strong> Think of a notification system like a <strong>hospital nurse triage desk and dispatch center</strong>, not a megaphone shouting in the hallway:</p>
<ul>
  <li><strong>In-App (chart at the patient&apos;s bedside):</strong> Every update is quietly logged in the bedside chart so the patient sees the full history whenever they wake up and check.</li>
  <li><strong>Mobile Push (wireless pager):</strong> Beeps in the pocket when the person steps out of the room — helpful for real alerts, deeply annoying if it buzzes 50 times in two minutes, and muted between <code>22:00</code> and <code>07:00</code> unless it is a medical emergency.</li>
  <li><strong>Email (official sealed letter):</strong> Formal written record (booking receipt, password reset, weekly summary) with an official seal (SPF/DKIM/DMARC) so the post office trusts it is not forged.</li>
  <li><strong>SMS (expensive emergency flare):</strong> Costs hundreds of times more than a letter; reserved strictly for critical security fallback (e.g., 2FA when no authenticator app is set up).</li>
  <li><strong>Batching / Coalescing (waiting 5 minutes before knocking):</strong> Instead of knocking on the door 12 separate times as 12 friends drop off flowers, the nurse waits 5 minutes and knocks once: <em>&quot;An, Binh, and 10 others sent you flowers.&quot;</em></li>
  <li><strong>Priority Queues + Channel Bulkheads (separate ambulance lane &amp; separate mailroom):</strong> A code-blue ambulance (<code>P0 OTP</code>) never sits in traffic behind a truck delivering 2,000 flyers (<code>P3 Newsletter</code>), and a traffic jam at the post office (slow SMTP) never blocks the wireless pager desk (Push).</li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 · Ingestion &amp; Normalization</span><span class="lz-v">Receives domain events from Kafka / Redis Streams / Outbox (<code>booking.approved</code>, <code>post.liked</code>, <code>auth.otp_requested</code>), validates schema, assigns priority (<code>P0–P3</code>), and attaches an idempotent <code>event_id</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · Routing, Preferences &amp; Quiet Hours</span><span class="lz-v">Reads cached user preferences, IANA timezone, active WebSocket presence, device tokens, and email suppression list; decides per channel: <code>SEND</code>, <code>DEFER (07:00 + jitter)</code>, or <code>SUPPRESS</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · Dedup &amp; Coalescing Engine</span><span class="lz-v">Claims stateful dedup leases (<code>QUEUED</code> + short TTL → <code>SENT</code>) so crashed workers never drop OTPs, folds noisy <code>P2</code> bursts in Redis buckets + delayed flush jobs, and batches <code>P3</code> items into scheduled digests.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 · Channel-Isolated Priority Queues</span><span class="lz-v">Physical queue and worker-pool bulkheads per channel (<code>in_app</code>, <code>push</code>, <code>email</code>, <code>sms</code>), with dedicated <code>P0</code> workers on slow channels + weighted <code>P1:P2:P3</code> lanes + per-provider token buckets.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 5 · Provider Adapters &amp; Feedback Loop</span><span class="lz-v">Renders versioned templates, calls APNs/FCM/SES, writes hashed delivery audit logs (zero raw OTPs), revokes dead tokens per provider (APNs <code>410</code>/<code>400 BadDeviceToken</code>, FCM v1 <code>404 UNREGISTERED</code>), inspects <code>400</code> payload bugs without wiping live tokens, retries <code>429/500/503</code> via <code>Retry-After</code> → DLQ, and feeds stream-scoped email webhooks back into Layer 2.</span></div>
</div>

<div class="note-ct"><p><strong>Real-world connection (<code>cuongthai.com</code>):</strong> On a single <strong>6 GB RAM VPS</strong> (Cloudflare → nginx → Docker Compose with Next.js, Express + TypeScript, PostgreSQL/Prisma, and Redis), start with one PostgreSQL <code>notifications</code> table for In-App + one BullMQ email queue — never deploy Kafka and five microservices on day one. Yet <strong>one production safeguard is mandatory even on a solo VPS</strong>: recall <code>cuongthai.com</code>&apos;s real incident on <strong>10/10/2026</strong>, when an automated local test/dev run sent <strong>real report emails</strong> to fake test addresses and triggered dozens of bounced emails (alongside test files written to production R2). The permanent fix was a mandatory <strong>environment sandbox</strong> (automatically enabled in test/dev) that intercepts outbound emails into a local sink so non-production code can never burn your domain reputation.</p></div>

<h3>2. Numbers first: multi-channel traffic, the SMS cost trap, and the 07:00 AM Thundering Herd</h3>

<p>Before drawing any queue diagram, put every assumption in code and inspect the numbers. For <strong>CampusPulse</strong> (<code>10M DAU</code>, <code>30M</code> registered accounts, <code>12</code> raw notification triggers/DAU/day = <strong><code>120M</code> raw triggers/day</strong>, <code>1,389</code> avg ev/s, <code>5×</code> peak = <code>6,944</code> ev/s, <code>10×</code> exam-schedule burst = <code>13,889</code> ev/s), Demo 1 (<code>chay/sysd-6-4-thong-bao/01-uoc-luong-va-chi-phi-thong-bao.mjs</code>) compares a naive broadcaster against an optimized system with coalescing, online cross-channel suppression, and SMS discipline:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-6-4-thong-bao/01-uoc-luong-va-chi-phi-thong-bao.mjs (excerpt: volume &amp; Thundering Herd model)</span>
const COALESCE_RATIO = Number(process.env.COALESCE_RATIO ?? 0.22);      <span class="tok-comment">// Keep 22% of P2 social triggers (78% folded)</span>
const ONLINE_SUPPRESS = Number(process.env.ONLINE_SUPPRESS ?? 0.30);    <span class="tok-comment">// Skip Push/Email when user is active in-app</span>
const OPT_OUT_MARKETING = Number(process.env.OPT_OUT_MARKETING ?? 0.40);
const QUIET_SHARE = Number(process.env.QUIET_SHARE ?? 0.35);            <span class="tok-comment">// 35% of P2 Push + P3 Email hit 22:00-07:00</span>
const JITTER_WINDOW_S = Number(process.env.JITTER_WINDOW_S ?? 1800);    <span class="tok-comment">// Spread 07:00 wake-up over 30 minutes</span>

const deferredOvernight = (optP2Push + optP3Email) * QUIET_SHARE;
const burstNoJitter10s = deferredOvernight / 10;                        <span class="tok-comment">// All dumped in 10 s at 07:00:00</span>
const burstWithJitter = deferredOvernight / JITTER_WINDOW_S;            <span class="tok-comment">// Uniform deterministic jitter</span></code></pre>

<p>Model calculation run on the authoring machine (macOS arm64, Node v26.8.1 — note that every ratio and unit price is an <strong>explicit input assumption</strong>, not a universal production measurement):</p>

<div class="out">=== PHAN A: LUU LUONG SU KIEN &amp; HIEU QUA GOM LO + CHAN CHEO KENH ===
Gia dinh: DAU = 10,000,000 | Dang ky = 30,000,000 | Su kien tho = 12/DAU/ngay
Tong su kien kich thong bao tho/ngay: 120,000,000 (TB 1,389 ev/s | Dinh 5x = 6,944 ev/s | Dot bien 10x = 13,889 ev/s)
Gom lo P2 giu 22% (giam 78%) | Chan Push/Email khi dang online: 30% | Opt-out P3: 40%

Kenh gui            | Ngay tho (/ngay)   | Toi uu (/ngay)     | Giam tai  | QPS dinh 5x (Toi uu)
--------------------+--------------------+--------------------+-----------+---------------------
In-App (DB+WS)      |        120,000,000 |         40,230,000 |     66.5% |          2,328 msg/s
Mobile Push         |        111,000,000 |         22,771,200 |     79.5% |          1,318 msg/s
Email (SES/SMTP)    |         50,100,000 |          8,927,400 |     82.2% |            517 msg/s
SMS (OTP/Du phong)  |          3,480,000 |            120,000 |     96.6% |              7 msg/s
TONG LUOT GIAO      |        284,580,000 |         72,048,600 |     74.7% |          4,169 msg/s

=== PHAN B: UOC LUONG CHI PHI HANG THANG (30 NGAY - GIA DINH MINH HOA) ===
Don gia gia dinh: Email $0.10/1,000 thu | SMS $0.045/tin (~450x Email) | Push APNs/FCM $0 | Worker $120/node
Hang muc chi phi            | Kien truc ngay tho | Kien truc toi uu | Ghi chu
----------------------------+--------------------+------------------+---------------------------------------
Ha tang Worker (42 vs 11 N) |             $5,040 |           $1,320 | Dinh 5x + 1.5x headroom
Phi gui Push (APNs/FCM)     |                 $0 |               $0 | Mien phi giao thuc gui, chi ton worker
Phi nha cung cap Email      |           $150,300 |          $26,782 | Bo email le cho like -&gt; giam manh
Cong In-App + Push + Email  |           $155,340 |          $28,102 | Re hon 5.5x (chua tinh SMS)
Phi nha cung cap SMS        |         $4,698,000 |         $162,000 | Chi dung SMS lam du phong 10% P0
TONG CHI PHI (CO SMS)/THANG |         $4,853,340 |         $190,102 | Re hon 25.5x (tranh bay dot tien SMS!)

=== PHAN C: CU SOC 07:00 AM KHI KET THUC GIO YEN LANG (THUNDERING HERD) ===
Gia dinh: 35% P2 Push + P3 Digest Email roi vao 22:00-07:00 (cung mui gio VN)
Tong thong bao bi hoan qua dem can xa luc 07:00: 3,467,520 thong bao
  - QPS trung binh binh thuong (Push+Email):               367 msg/s
  - Khong jitter (xa trong 10s luc 07:00:00):          346,752 msg/s (gap 945x TB -&gt; vo han muc 429!)
  - Co jitter rai deu trong 1800s (30 phut):          1,926 msg/s (giam 180x ap luc!)

=== PHAN D: DUNG LUONG LUU TRU POSTGRESQL (INBOX + DELIVERIES) &amp; RAM REDIS ===
In-App Inbox (~320 B/dong da gom lo, ~40,230,000 dong/ngay):
  - Luu nong 90 ngay (partition theo thang):                  1079.1 GiB (~1.05 TiB)
  - Luu 1 nam (neu khong drop partition / archive sang R2):   4.27 TiB
Delivery Audit Log (~180 B/dong, ~72,048,600 dong/ngay ~ 2.16 ty dong/thang):
  - Luu nong 30 ngay (partition theo ngay/thang):             362.3 GiB (~0.35 TiB)
  - Luu nong 90 ngay (truoc khi drop partition -&gt; R2 lanh):   1087.0 GiB (~1.06 TiB)
Redis RAM (primary headroom gia dinh 2.5x cho phan manh + fork/COW; replica HA la node rieng):
  - Cache tuy chon &amp; mui gio 10M DAU (~260 B/user):           2.42 GiB
  - Khoa khu trung 24h (~110 B/khoa):                         7.38 GiB
  =&gt; Tong RAM Redis tho = 9.80 GiB | Primary du phong 2.5x = 24.51 GiB (1 primary 32 GiB + 1 replica 32 GiB)</div>

<div class="callout warn"><p><strong>How to read these numbers — Assumed Inputs vs. Calculated Model Outputs:</strong> Do not mistake the percentages above for universal lab measurements. They are <strong>derived outputs</strong> of the assumptions plugged into Demo 1:</p>
<ul>
  <li><strong>Parameters YOU choose (or measure in your own product):</strong> <code>COALESCE_RATIO=0.22</code> (78% social folding), <code>ONLINE_SUPPRESS=0.30</code>, <code>OPT_OUT_MARKETING=0.40</code>, P3 digest compression <code>0.25</code>, <code>QUIET_SHARE=0.35</code>, the assumed <strong>10-second</strong> unjittered burst window at <code>07:00:00</code>, the SMS policy contrast (naive: 100% P0 + 10% P1 vs. optimized: 10% P0 fallback), unit prices (<code>$0.10/1k</code> email, <code>$0.045/SMS</code>), and Redis <code>2.5×</code> primary headroom.</li>
  <li><strong>Derived outputs of those inputs:</strong> <code>74.7%</code> delivery reduction, <code>5.5×</code> non-SMS savings, <code>25.5×</code> total savings (which compares two different SMS policies), and <code>346,752 msg/s</code> (<code>945×</code> baseline). <strong>Change <code>COALESCE_RATIO</code> (say from <code>0.22</code> to <code>0.50</code>) and every derived number changes immediately</strong> — treat Demo 1 as an interactive sensitivity calculator (you will test this in Practice Task 1).</li>
</ul></div>

<p>With those assumptions clear, four architectural levers stand out immediately:</p>
<ul>
  <li><strong>Non-SMS architectural savings (<code>5.5×</code>: <code>$155,340 → $28,102/month</code>):</strong> Under our assumed ratios, coalescing noisy social events (<code>78%</code> P2 reduction), skipping Push/Email when the user is already active in-app (<code>30%</code>), and dropping per-like emails cut daily deliveries by <strong><code>74.7%</code></strong> (<code>284.6M → 72.0M</code>) — shrinking worker + email costs by <code>5.5×</code> while directly fighting notification fatigue.</li>
  <li><strong>SMS policy savings (<code>25.5×</code> total: <code>$4,853,340 → $190,102/month</code>):</strong> Separate this cleanly from the <code>5.5×</code> architectural savings above — the <code>25.5×</code> gap compares two <em>product SMS policies</em> at an assumed <code>~450×</code> SMS-vs-email price ratio! Sending SMS for 100% of P0 alerts plus 10% of P1 reminders burns <code>$4.70M/month</code>; shifting 2FA to Authenticator apps / Passkeys / Push approval and keeping SMS strictly as a 10% P0 fallback cuts SMS spend to <code>$162k/month</code>.</li>
  <li><strong>The 07:00 AM Quiet-Hours Thundering Herd:</strong> In a single-timezone market like Vietnam (<code>Asia/Ho_Chi_Minh</code>), millions exit Quiet Hours together at <code>07:00:00</code>. Assuming all <code>3.47M</code> deferred overnight messages flush inside a 10-second burst produces <strong><code>346,752 msg/s</code></strong> (<code>945×</code> the <code>367 msg/s</code> average), smashing SMTP/FCM quotas with <code>429 Too Many Requests</code>. Spreading wake-ups across a 30-minute deterministic jitter window (<code>1,800 s</code>) cuts the spike by <strong><code>180×</code></strong> down to <code>1,926 msg/s</code>.</li>
  <li><strong>Partition BOTH large tables &amp; size Redis primary headroom honestly:</strong> <code>notifications_inbox</code> (<code>40.2M</code> rows/day) takes <code>~1.05 TiB</code> for 90 hot days, and the even larger <strong><code>notification_deliveries</code></strong> audit table (<code>72.0M</code> rows/day ≈ <strong><code>2.16B</code> rows/month</strong>) takes <code>~362 GiB</code> for 30 hot days (<code>~1.06 TiB</code> for 90 days). Both MUST be range-partitioned by day/month so expired partitions are dropped in milliseconds (never slow <code>DELETE</code> vacuums) after archiving cold audit logs to R2. For Redis, raw data is <code>9.80 GiB</code>; applying an assumed <code>2.5×</code> primary headroom (roughly <code>~1.3×</code> allocator fragmentation + fork/copy-on-write snapshot buffer) gives <code>24.51 GiB</code> on the primary — provisioned as <strong>one 32 GiB primary + one 32 GiB HA replica</strong> (an HA replica is a separate node, not a multiplier on primary RAM).</li>
</ul>

<h3>3. Data model, user preferences, 3-layer deduplication, and timezone-aware quiet hours</h3>

<p>A production notification system is really a <strong>deterministic policy router</strong> backed by six core tables (plus a thin Redis cache). Here is the reference PostgreSQL schema <em>(illustrative DDL — not executed directly against a live PostgreSQL server here; Demo 2 runs the routing, stateful lease, and suppression logic on unpartitioned <code>node:sqlite</code> using direct <code>UNIQUE(dedup_key)</code> and <code>UNIQUE(user_id, coalesce_key)</code>, whereas partitioned PostgreSQL requires the explicit lock table and bucket-pinned unique index shown below)</em>:</p>

<pre><code class="language-sql"><span class="tok-comment">-- Illustrative PostgreSQL DDL (partitioned inbox &amp; audit + unpartitioned dedup lock table)</span>
CREATE TABLE notification_preferences (
  user_id          UUID NOT NULL,
  category         TEXT NOT NULL,          <span class="tok-comment">-- 'security_otp' | 'booking' | 'social_like' | 'marketing'</span>
  in_app_enabled   BOOLEAN NOT NULL DEFAULT TRUE,
  push_enabled     BOOLEAN NOT NULL DEFAULT TRUE,
  email_enabled    BOOLEAN NOT NULL DEFAULT TRUE,
  digest_freq      TEXT NOT NULL DEFAULT 'instant'
                   CHECK (digest_freq IN ('instant', 'hourly', 'daily', 'off')),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, category)
);

CREATE TABLE user_notification_settings (
  user_id          UUID PRIMARY KEY,
  timezone         TEXT NOT NULL DEFAULT 'Asia/Ho_Chi_Minh', <span class="tok-comment">-- IANA TZ name, NEVER fixed UTC offset!</span>
  quiet_start_min  SMALLINT NOT NULL DEFAULT 1320 CHECK (quiet_start_min BETWEEN 0 AND 1439),
  quiet_end_min    SMALLINT NOT NULL DEFAULT 420  CHECK (quiet_end_min BETWEEN 0 AND 1439),
  unread_count     INTEGER NOT NULL DEFAULT 0 CHECK (unread_count &gt;= 0), <span class="tok-comment">-- Denormalized O(1) bell badge</span>
  last_read_all_at TIMESTAMPTZ             <span class="tok-comment">-- "Mark all read" resets unread_count=0 + updates timestamp</span>
);

CREATE TABLE user_devices (
  device_token     TEXT PRIMARY KEY,       <span class="tok-comment">-- Upserted via POST /v1/devices; 1 user can own N active devices</span>
  user_id          UUID NOT NULL,
  platform         TEXT NOT NULL CHECK (platform IN ('ios', 'android', 'web')),
  app_version      TEXT,
  status           TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'REVOKED')),
  last_seen_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  revoked_reason   TEXT
);
CREATE INDEX idx_devices_user_active ON user_devices (user_id) WHERE status = 'ACTIVE';

CREATE TABLE notifications_inbox (
  id               UUID NOT NULL,          <span class="tok-comment">-- UUIDv7 (Lesson 3.5) for time-ordered cursor pagination</span>
  user_id          UUID NOT NULL,
  coalesce_key     TEXT,                   <span class="tok-comment">-- e.g. 'like:post_1004' (NULL for non-coalesced alerts)</span>
  category         TEXT NOT NULL,
  payload          JSONB NOT NULL,         <span class="tok-comment">-- compact template vars + actor sample, NEVER raw OTP/PII</span>
  read_at          TIMESTAMPTZ,
  created_at       TIMESTAMPTZ NOT NULL,   <span class="tok-comment">-- Deterministic bucket timestamp (NOT now()!) so UPSERT hits same partition</span>
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, created_at, id)
) PARTITION BY RANGE (created_at);         <span class="tok-comment">-- Hot 90 days in PG, then DROP partition + archive to R2</span>
CREATE UNIQUE INDEX uq_inbox_coalesce
  ON notifications_inbox (user_id, coalesce_key, created_at)
  WHERE coalesce_key IS NOT NULL;          <span class="tok-comment">-- Includes partition key created_at; late likes pass same bucket created_at</span>

CREATE TABLE delivery_dedup_locks (
  dedup_key        TEXT PRIMARY KEY,       <span class="tok-comment">-- Unpartitioned lock table: real global UNIQUE(dedup_key), 24-72h TTL</span>
  status           TEXT NOT NULL CHECK (status IN ('QUEUED', 'SENT', 'DEFERRED', 'SUPPRESSED')),
  lease_until      TIMESTAMPTZ,            <span class="tok-comment">-- Short lease (30-60s) while QUEUED; reclaimable if worker crashes</span>
  expires_at       TIMESTAMPTZ NOT NULL    <span class="tok-comment">-- Swept after 24-72h (paired with Redis SET NX PX &lt;lease&gt; on hot path)</span>
);
CREATE INDEX idx_dedup_locks_expires ON delivery_dedup_locks (expires_at);

CREATE TABLE notification_deliveries (
  id               BIGSERIAL NOT NULL,
  dedup_key        TEXT NOT NULL,          <span class="tok-comment">-- Audit reference only (NOT a dedup constraint on a partitioned table!)</span>
  user_id          UUID NOT NULL,
  channel          TEXT NOT NULL,
  priority         TEXT NOT NULL,
  status           TEXT NOT NULL CHECK (status IN ('QUEUED', 'SENT', 'DEFERRED', 'SUPPRESSED', 'FAILED_DLQ')),
  template_id      TEXT NOT NULL,          <span class="tok-comment">-- Audit stores template_id + payload_hash ONLY, NEVER raw OTP!</span>
  payload_hash     TEXT NOT NULL,
  provider_msg_id  TEXT,
  deliver_at       TIMESTAMPTZ NOT NULL,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (id, created_at)
) PARTITION BY RANGE (created_at);         <span class="tok-comment">-- ~2.16B rows/mo -> append-only audit, hot 30-90d -> DROP + R2 cold</span>

CREATE TABLE email_suppression (
  email_lower      TEXT PRIMARY KEY,
  scope            TEXT NOT NULL CHECK (scope IN ('ALL', 'MARKETING')),
  reason           TEXT NOT NULL CHECK (reason IN ('HARD_BOUNCE_PERMANENT', 'SPAM_COMPLAINT', 'MARKETING_UNSUB')),
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);                                         <span class="tok-comment">-- 5.1.1 Permanent -> ALL; Unsub/Complaint -> MARKETING only!</span></code></pre>

<div class="callout warn"><p><strong>PostgreSQL partitioning constraint trap (why <code>UNIQUE (dedup_key, created_at)</code> fails):</strong> PostgreSQL requires every <code>UNIQUE</code> index on a partitioned table to include the partition key. If you put <code>UNIQUE (dedup_key, created_at)</code> on <code>notification_deliveries</code> while <code>created_at</code> defaults to <code>now()</code>, each retry gets a different microsecond timestamp so the constraint <strong>never collides and cannot deduplicate at all</strong>! In production PostgreSQL, pick one of two real designs: <strong>(a)</strong> make the partition column deterministic from the source event (e.g., deterministic event timestamp or <code>bucket_day</code> in <code>UNIQUE (dedup_key, bucket_day)</code>); or <strong>(b)</strong> split out a small <strong>unpartitioned lock table</strong> <code>delivery_dedup_locks</code> with true <code>PRIMARY KEY (dedup_key)</code> and a 24–72 h TTL (as shown above), so real deduplication lives in Redis <code>SET NX PX &lt;lease&gt;</code> or <code>delivery_dedup_locks</code> while the huge partitioned <code>notification_deliveries</code> table remains an append-only audit log. Likewise, <code>UPSERT</code> on partitioned <code>notifications_inbox</code> needs a unique index containing the partition key — <code>uq_inbox_coalesce (user_id, coalesce_key, created_at)</code> — with <code>created_at</code> fixed deterministically to the coalescing bucket rather than <code>now()</code>. (Demo 2 below uses unpartitioned SQLite, where direct <code>dedup_key UNIQUE</code> and <code>UNIQUE (user_id, coalesce_key)</code> work natively.)</p></div>

<p>Look carefully at how a single event moves through the 6-step decision pipeline before a single third-party API call is ever made:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Stateful Dedup + Short Lease</span><span class="lz-d">Never set a 24h &quot;done&quot; lock before calling the provider — if the worker crashes mid-flight, retries drop the OTP forever! Claim <code>QUEUED</code> with a short lease (30–60 s) in Redis (<code>SET NX PX &lt;lease&gt;</code>) or the unpartitioned <code>delivery_dedup_locks</code> table, block duplicates only while <code>SENT</code> or lease active, allow reclaiming if the lease expires, and mark <code>SENT</code> (+ 24–72 h TTL) only after provider 200 OK while appending to partitioned <code>notification_deliveries</code> for audit. Across the external provider boundary, delivery remains <strong>at-least-once</strong> unless the provider accepts an idempotency key.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Stream-Scoped Preferences &amp; Suppression</span><span class="lz-d">Evaluate <code>(user, category, channel)</code>. <code>P0</code> security alerts bypass social/marketing mutes. Email checks <code>email_suppression</code> <strong>by stream</strong>: Permanent Hard Bounce (<code>550 5.1.1</code>) blocks <code>ALL</code> streams, whereas <code>MARKETING_UNSUB</code> / <code>SPAM_COMPLAINT</code> block <code>MARKETING</code> only (never blocking OTPs or password resets!).</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Cross-Channel Online Suppression</span><span class="lz-d">Check Redis presence key <code>presence:{uid}</code> (TTL 30–60 s from WebSocket heartbeat). If the user is actively reading in-app, deliver In-App immediately and skip redundant Push/Email for <strong><code>P2</code></strong> (as in Demo 2); for <strong><code>P1</code></strong>, apply product policy (e.g., booking confirmations may still send email as a permanent receipt).</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Stateful Coalescing &amp; Digest Window</span><span class="lz-d">For noisy <code>P2</code> social events, append into a Redis Hash/Set bucket keyed by <code>(user, post, type)</code> anchored on the first event + a delayed flush job with <code>max-wait</code>; queue <code>P3</code> into daily/hourly digest tables.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Quiet Hours + Deterministic Jitter</span><span class="lz-d">Convert UTC now to the user&apos;s IANA timezone (handling overnight wrap <code>22:00 → 07:00</code>). Keep In-App silent writes immediate; defer non-<code>P0</code> Push/Email to <code>07:00 + hash(uid) % 1800s</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 6</span><span class="lz-t">Priority Enqueue &amp; Safe Template Render</span><span class="lz-d">Push lightweight IDs/variables into the channel&apos;s dedicated priority queue; workers render locale-aware templates in memory, send raw OTPs only over Email/SMS (neutral alerts on Push/In-App), and log only <code>template_id</code> + <code>payload_hash</code>.</span></div>
</div>

<h4>Why three layers of deduplication are all necessary</h4>
<p>In interviews, candidates often mention only one kind of deduplication. Production systems need <strong>all three</strong> because they stop completely different bugs:</p>
<ol>
  <li><strong>Layer 1 — Stateful Transport Dedup (<code>dedup_key</code> + lease):</strong> Protects against <em>at-least-once</em> broker/relay retries (<a href="/courses/api-design/learn?lessonSlug=api-5-1-idempotency">API Design — 5.1 Idempotency</a>) without silently dropping OTPs on mid-flight worker crashes: claim <code>QUEUED</code> with a short lease via Redis <code>SET NX PX &lt;lease&gt;</code> or the unpartitioned <code>delivery_dedup_locks</code> table (<code>UNIQUE(dedup_key)</code>, 24–72 h TTL — never a broken <code>UNIQUE(dedup_key, created_at)</code> with <code>now()</code> on a partitioned audit table!), mark <code>SENT</code> only after provider acknowledgement, and record immutable audit rows in partitioned <code>notification_deliveries</code>.</li>
  <li><strong>Layer 2 — Semantic Coalescing / Batching:</strong> Protects against <em>legitimate distinct events</em> that are noisy when sent individually (12 different classmates liking Post <code>#1004</code> are 12 distinct <code>event_id</code>s, so Layer 1 lets all 12 pass — only a stateful coalescing bucket collapses them into 1 alert!).</li>
  <li><strong>Layer 3 — Cross-Channel Suppression:</strong> Protects against <em>channel redundancy</em>: if Cuong is actively scrolling LabFlow right now, delivering In-App + mobile Push + Email for the same social like feels broken and triggers mute/uninstall.</li>
</ol>

<h4>How stateful coalescing works in production (and handling boundary &amp; late likes)</h4>
<p>A naive in-memory <code>groupBy</code> using fixed clock buckets (<code>Math.floor(ts / 5min)</code>) has two serious flaws: (1) a burst straddling <code>16:14:55 → 16:15:05</code> splits into <strong>two</strong> separate notifications; (2) it does not answer where in-flight events live between servers or what happens when Like #13 arrives 10 minutes after flush. Production uses a stateful Redis bucket + delayed flush job + inbox upsert:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1. Open Bucket</span><span class="lz-t">First Event Creates Redis Hash + Delayed Job</span><span class="lz-d">When Like #1 arrives for <code>coalesce:{uid}:{post}:like</code>, create the Redis Hash/Set (actors + <code>first_ts</code> + safety TTL) and enqueue <strong>one</strong> delayed flush job for <code>now + 5 min</code> (capped by <code>max-wait</code> so viral posts still flush instead of resetting forever).</span></div>
  <div class="lz-step"><span class="lz-k">2. Accumulate</span><span class="lz-t">Subsequent Likes Append Only</span><span class="lz-d">Likes #2..#12 hit the existing Redis bucket (<code>SADD</code> / <code>HINCRBY</code>) with <strong>zero new delayed jobs</strong>. Because the window anchors to <code>first_ts</code> instead of wall-clock 5-minute boundaries, bursts crossing <code>16:15:00</code> stay inside a single bucket.</span></div>
  <div class="lz-step"><span class="lz-k">3. Flush</span><span class="lz-t">Atomic Pop + Upsert Inbox + 1 Push</span><span class="lz-d">When the delayed job fires (or <code>max-wait</code> expires), atomically rename/pop the Redis bucket, <code>UPSERT</code> the row in <code>notifications_inbox</code> via <code>(user_id, coalesce_key, created_at)</code> using the bucket&apos;s deterministic <code>created_at</code>, and emit at most 1 grouped Push.</span></div>
  <div class="lz-step"><span class="lz-k">4. Late Like #13</span><span class="lz-t">Update Existing Inbox Row Quietly</span><span class="lz-d">When Like #13 arrives after flush, <code>UPSERT</code> updates the existing inbox row in place (<em>&quot;An, Binh, and 11 others liked post #1004&quot;</em>) without firing a fresh Push (enforcing a per-post push cooldown, e.g., 1 Push/hour).</span></div>
</div>

<h4>Solving hot unread counts, device token lifecycle (POST /v1/devices), and multi-device read sync</h4>
<ul>
  <li><strong>Denormalized unread counters (no hot <code>SELECT COUNT(*)</code>):</strong> Never query <code>SELECT COUNT(*) FROM notifications_inbox WHERE user_id=? AND read_at IS NULL</code> on every page load. Maintain an <code>O(1)</code> denormalized counter in Redis (<code>INCR unread:{uid}</code> on new inbox row, <code>DECR</code> on single read) backed by <code>unread_count</code> + <code>last_read_all_at</code> on <code>user_notification_settings</code>. Tapping <em>&quot;Mark all as read&quot;</em> simply resets <code>unread_count = 0</code> and bumps <code>last_read_all_at = now()</code> in one row update instead of locking thousands of historical inbox rows!</li>
  <li><strong>Device token lifecycle (multiple devices per user):</strong> A student uses LabFlow on an iPhone, an iPad, and Chrome web simultaneously — every user owns <code>0..N</code> active rows in <code>user_devices</code>. On app launch and whenever FCM/APNs rotates a token, the client calls idempotent <code>POST /v1/devices</code> (<code>UPSERT</code> on <code>device_token</code>, rebinding <code>user_id</code> exclusively to the current account and refreshing <code>last_seen_at</code>). On logout, the client calls <code>DELETE /v1/devices/:token</code>; background jobs prune idle tokens after 60–90 days, and provider workers revoke permanently dead tokens immediately (§4).</li>
  <li><strong>Multi-device read synchronization:</strong> When a user reads a notification (or taps <em>&quot;Mark all read&quot;</em>) on Device A, the backend updates <code>unread_count</code> and fans out a read-cursor event to other connected devices over WebSocket. On mobile, <code>apns-collapse-id</code> (and Android&apos;s collapse key) only lets newer pushes for the same post/thread replace each other — it cannot delete notifications already displayed on Device B. Instead, send a <strong>best-effort background/silent push</strong> so the app invokes OS cleanup APIs (e.g., iOS <code>removeDeliveredNotifications</code>) to clear delivered alerts and reset the badge (bearing in mind silent push is best-effort/throttled as noted in §5, and the badge also updates on the next push). The source of truth remains <code>unread_count</code> on the server, reconciled whenever the user opens the app — see <a href="/courses/system-design/learn?lessonSlug=sysd-7-2-thu-tu">Lesson 7.2</a> for full multi-device read-cursor sync mechanics.</li>
</ul>

<p>Demo 2 (<code>chay/sysd-6-4-thong-bao/02-tuy-chon-khu-trung-gio-yen-lang.mjs</code>) executes this entire router live on <code>node:sqlite</code>: first-event coalescing across the <code>16:15:00</code> clock boundary + late Like #13 inbox upsert, stateful <code>QUEUED</code> lease reclaim after a simulated worker crash on an OTP email, zero raw OTP digits in Push/In-App or <code>notification_deliveries</code>, stream-scoped <code>email_suppression</code> (<code>MARKETING_UNSUB</code> blocking P3 marketing while still delivering P1 booking email vs. <code>HARD_BOUNCE_PERMANENT</code> blocking all streams), and IANA Quiet Hours with deterministic jitter:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-6-4-thong-bao/02-tuy-chon-khu-trung-gio-yen-lang.mjs (excerpt: stateful lease + stream-scoped suppression)</span>
const sup = getSuppressed.get(userEmails[evt.userId]);
const isMarketingStream = evt.category === 'marketing' || evt.priority === 'P3';
if (sup &amp;&amp; (sup.scope === 'ALL' || (sup.scope === 'MARKETING' &amp;&amp; isMarketingStream))) {
  decision = 'SUPPRESSED';
  reason = 'EMAIL_SUPPRESS_' + sup.reason; <span class="tok-comment">// Unsub blocks MARKETING only; 5.1.1 blocks ALL!</span>
}
<span class="tok-comment">// Stateful dedup: reclaim if previous worker died mid-flight (QUEUED &amp; lease expired), else block duplicate</span>
if (existing &amp;&amp; existing.status === 'QUEUED' &amp;&amp; existing.lease_until_ms &lt;= nowMs) {
  reclaimExpiredLease.run(nowMs + LEASE_TTL_MS, dedupKey, nowMs);
  wasReclaimed = true;
} else if (existing) {
  stats.dupBlocked++; continue;
}
<span class="tok-comment">// Call provider AFTER claiming lease; transition to SENT only after 200 OK!</span>
const providerRes = mockSendToProvider(channel, dedupKey);
if (providerRes.ok) markSent.run(finalReason, providerRes.providerMsgId, dedupKey);</code></pre>

<p>Actual output measured on the authoring machine (macOS arm64, Node v26.8.1):</p>

<div class="out">=== PHAN A: BOI CANH THOI GIAN &amp; MUI GIO IANA THAT ===
Moc UTC: 2026-10-15T16:15:00.000Z
  - Asia/Ho_Chi_Minh: 23:15:00 (TRONG gio yen lang 22:00-07:00)
  - America/New_York: 12:15:00 (NGOAI gio yen lang 23:00-07:00, tu dong tinh DST)
Tham so: LIKE_BURST=12 | USER_ACTIVE_ONLINE=1 | QUIET_JITTER_MAX_S=1800

=== PHAN B: GOM LO (FIRST-EVENT WINDOW), LIKE DEN MUON &amp; DEDUP CO LEASE ===
Like tho vao bai #1004 cua u_cuong (vat qua 16:15:00): 12 -&gt; Sau gom lo: 1 thong bao (giam 91.7%)
Noi dung khi xa xo:      &quot;An, Binh va 10 nguoi khac da thich bai #1004&quot;
Sau like thu 13 den muon: &quot;An, Binh va 11 nguoi khac da thich bai #1004&quot; (upsert inbox, 0 Push moi!)
Lease het han cua worker chet duoc claim lai: 1 (evt_otp_901:email khong bi mat!)
Replay trung lap sau khi SENT bi chan: 3 | So dong lo ma OTP tho trong DB audit: 0

=== PHAN C: BANG QUYET DINH DINH TUYEN THUC TE TRONG SQLITE ===
User      | Pri | Category     | Channel | Status     | Template                | Ly do / Thoi diem xa
----------+-----+--------------+---------+------------+-------------------------+-----------------------------------------
u_cuong   | P2  | social_like  | in_app  | SENT       | social_like_grouped_v1  | OK
u_cuong   | P2  | social_like  | push    | SUPPRESSED | social_like_grouped_v1  | ACTIVE_IN_APP_CROSS_SUPPRESS
u_lan     | P2  | social_like  | in_app  | SENT       | comment_new_v1          | OK
u_lan     | P2  | social_like  | push    | DEFERRED   | comment_new_v1          | QUIET_HOURS(+1103s_jitter-&gt;07:18:23)
u_lan     | P0  | security_otp | email   | SENT       | otp_code_email_v1       | P0_BYPASS_QUIET_HOURS+RECLAIMED
u_lan     | P0  | security_otp | in_app  | SENT       | otp_notice_neutral_v1   | OK
u_lan     | P0  | security_otp | push    | SENT       | otp_notice_neutral_v1   | P0_BYPASS_QUIET_HOURS
u_minh    | P2  | social_like  | in_app  | SENT       | social_like_single_v1   | OK
u_minh    | P2  | social_like  | push    | SUPPRESSED | social_like_single_v1   | USER_PREF_OFF
u_minh    | P3  | marketing    | email   | SUPPRESSED | weekly_digest_v1        | EMAIL_SUPPRESS_MARKETING_UNSUB
u_minh    | P1  | booking      | email   | SENT       | booking_approved_v2     | OK
u_bounced | P1  | booking      | in_app  | SENT       | booking_approved_v2     | OK
u_bounced | P1  | booking      | email   | SUPPRESSED | booking_approved_v2     | EMAIL_SUPPRESS_HARD_BOUNCE_PERMANENT

Tong ket SQLite: SENT=8 | DEFERRED=1 | SUPPRESSED=4 | RECLAIMED=1 | DUP_BLOCKED=3</div>

<p>Trace every row of that live SQLite table — every production safeguard works in harmony:</p>
<ul>
  <li><strong>First-Event Coalescing + Late Like #13 + Cross-Channel Suppression (<code>u_cuong</code>):</strong> 12 likes starting at <code>16:14:40Z</code> and crossing the <code>16:15:00Z</code> clock boundary still fold into <strong>1</strong> notification (<code>91.7%</code> reduction). Because <code>u_cuong</code> is online in-app, <code>push</code> is <code>SUPPRESSED (ACTIVE_IN_APP_CROSS_SUPPRESS)</code>. When Like #13 arrives 10 minutes later, it upserts the existing <code>notifications_inbox</code> row to <em>&quot;An, Binh va 11 nguoi khac da thich bai #1004&quot;</em> with <strong>zero</strong> new Push!</li>
  <li><strong>Lease Reclaim + Safe OTP Routing + Quiet Hours (<code>u_lan</code>):</strong> At <code>23:15</code> Vietnam time, her <code>P2</code> comment writes silently to <code>in_app</code> while <code>push</code> is <code>DEFERRED</code> to <strong><code>07:18:23</code></strong> (<code>+1,103 s</code> deterministic jitter). For her <code>P0 security_otp</code>, the email row left <code>QUEUED</code> with an expired lease by a crashed worker is <strong>reclaimed</strong> (<code>RECLAIMED=1</code>, <code>P0_BYPASS_QUIET_HOURS+RECLAIMED</code>) instead of losing the OTP! Raw OTP digits travel ONLY via <code>email</code> (<code>otp_code_email_v1</code>), while <code>in_app</code> and <code>push</code> use the neutral notice (<code>otp_notice_neutral_v1</code>: <em>&quot;Login code sent to your email&quot;</em>), leaving <strong><code>0</code></strong> rows with raw OTP digits in <code>notification_deliveries</code> — and the post-<code>SENT</code> replay is blocked cleanly (<code>DUP_BLOCKED=3</code>).</li>
  <li><strong>Stream-Scoped Email Suppression (<code>u_minh</code>, <code>u_bounced</code>):</strong> <code>u_minh</code> unsubscribed from marketing (<code>scope = 'MARKETING'</code>), so his <code>P3</code> newsletter is blocked (<code>EMAIL_SUPPRESS_MARKETING_UNSUB</code>), yet his transactional <code>P1</code> lab booking email STILL delivers (<code>SENT</code>)! By contrast, <code>u_bounced</code> has a permanent <code>550 5.1.1</code> hard bounce (<code>scope = 'ALL'</code>), so even his <code>P1</code> email is suppressed before touching SMTP while <code>in_app</code> still delivers.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Storing fixed UTC offsets (<code>-5</code>) instead of IANA timezone names (<code>America/New_York</code>), and waking everyone at <code>07:00:00</code> sharp.</strong> Fixed offsets break twice a year on Daylight Saving Time (waking users at <code>06:00</code> or delaying them to <code>08:00</code>). Checking <code>start &lt;= now &lt; end</code> without an overnight-wrap branch breaks every single <code>22:00 → 07:00</code> Quiet Hours rule. And scheduling every deferred notification for exact <code>07:00:00</code> manufactures a <strong><code>945×</code> self-inflicted DDoS</strong> against your own workers and third-party providers every morning! Always store IANA timezone strings, test overnight intervals explicitly, use a timezone-aware wall-clock library (Temporal / <code>luxon</code>) for DST transition nights, and add deterministic per-user jitter (15–60 min).</p></div>

<h3>4. Priority queues, channel bulkheads, rate limiting, and provider error handling</h3>

<p>Even with perfect routing and coalescing, one bad queue topology can ruin the entire platform at 09:00 AM. Three classic queuing failures strike multi-channel notification systems:</p>
<ol>
  <li><strong>Head-of-Line (HoL) Blocking:</strong> Putting <code>P0</code> login OTPs and <code>P3</code> marketing newsletters in a single FIFO queue means a 2,000-email campaign traps every OTP behind it — users wait minutes and abandon login.</li>
  <li><strong>Shared Worker Pool Exhaustion:</strong> Even if you add priority sorting, sharing one worker pool across Email and Push is dangerous! When the Email SMTP upstream slows down to <code>400 ms</code>/call, all worker threads/slots get stuck waiting on slow Email sockets — dragging healthy <code>5 ms</code> Push notifications down with them.</li>
  <li><strong>Priority Starvation:</strong> Under strict priority (always drain <code>P0 → P1 → P2 → P3</code>), a steady morning stream of <code>P1</code> bookings can freeze <code>P3</code> digests at <code>0%</code> progress for hours.</li>
</ol>

<p>The production remedy combines <strong>Channel Bulkheads (Cô lập theo kênh — separate queues and separate worker pools per channel)</strong> with <strong>Weighted Priority Lanes</strong> (<code>P0</code> strict fast-lane + Weighted Round-Robin <code>P1:P2:P3 = 6:3:1</code> so lower priorities keep guaranteed forward progress), plus a <strong>per-provider Token Bucket</strong> (<a href="/courses/system-design/learn?lessonSlug=sysd-5-1-thuat-toan">Lesson 5.1</a>) so your workers never exceed SES/FCM/APNs rate quotas:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Router</span><span class="lz-t">Split by Channel First</span><span class="lz-d">Never mix Email, Push, In-App, and SMS into the same queue or worker pool. Each channel gets its own bulkhead so one slow provider cannot starve the others.</span></div>
  <div class="lz-step"><span class="lz-k">Lanes</span><span class="lz-t">P0 Front-of-Queue + Dedicated P0 Pool + WRR 6:3:1</span><span class="lz-d">Priority queues are <strong>non-preemptive</strong> — they reorder waiting jobs, but cannot interrupt an in-flight <code>400 ms</code> SMTP call! Within a channel, reserve a <strong>dedicated P0 worker pool</strong> for slow channels (like Email) while <code>P1:P2:P3</code> share capacity at <code>6:3:1</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Throttle</span><span class="lz-t">Per-Provider Token Bucket</span><span class="lz-d">Pace outbound calls to stay under upstream quotas (e.g., SES max send rate/s, FCM per-device/project burst limits) before getting hit with <code>429</code> penalties.</span></div>
  <div class="lz-step"><span class="lz-k">Error Split</span><span class="lz-t">Provider-Specific Permanent vs. Transient</span><span class="lz-d">Revoke dead tokens per provider (APNs <code>410 Unregistered</code> / <code>400 BadDeviceToken</code>; FCM v1 <code>404 UNREGISTERED</code>). Inspect <code>400 INVALID_ARGUMENT</code> payloads before revoking! Suppress email <code>ALL</code> only on permanent <code>550 5.1.1</code>. Retry <code>429/500/503</code> respecting <code>Retry-After</code> → DLQ.</span></div>
</div>

<h4>Provider-specific error classification table (do NOT treat all 4xx/550 alike!)</h4>
<p>Legacy FCM errors (<code>InvalidRegistration</code>, <code>NotRegistered</code>) belonged to the shut-down legacy API. On modern APNs and FCM HTTP v1, blindly revoking tokens on every HTTP <code>400</code> can wipe out healthy users whenever a bad payload deploys — and treating every SMTP <code>550</code> (such as policy/spam rejection <code>550 5.7.1</code>) as a dead mailbox wrongly locks users out of OTPs:</p>

<table>
  <thead>
    <tr>
      <th>Provider</th>
      <th>Status / Error Code</th>
      <th>Meaning</th>
      <th>Required Action</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Apple APNs</strong></td>
      <td><code>410 Unregistered</code>, <code>400 BadDeviceToken</code></td>
      <td>App uninstalled or token permanently invalid</td>
      <td><strong>Revoke token immediately</strong>, <code>0</code> retries</td>
    </tr>
    <tr>
      <td><strong>Apple APNs</strong></td>
      <td>Other <code>400</code> (e.g., <code>PayloadTooLarge</code>, <code>BadTopic</code>)</td>
      <td>Sender payload/config bug — token may still be valid</td>
      <td><strong>Keep token ACTIVE</strong>; log/alert &amp; route to DLQ for payload fix</td>
    </tr>
    <tr>
      <td><strong>Google FCM HTTP v1</strong></td>
      <td><code>404 UNREGISTERED</code></td>
      <td>App uninstalled or registration expired</td>
      <td><strong>Revoke token immediately</strong>, <code>0</code> retries</td>
    </tr>
    <tr>
      <td><strong>Google FCM HTTP v1</strong></td>
      <td><code>400 INVALID_ARGUMENT</code></td>
      <td>Bad payload field OR malformed token string</td>
      <td><strong>Inspect payload/error detail first</strong>; do NOT blindly revoke token</td>
    </tr>
    <tr>
      <td><strong>Email (SES / SMTP)</strong></td>
      <td>Permanent Hard Bounce (<code>550 5.1.1</code> User Unknown)</td>
      <td>Mailbox does not exist permanently</td>
      <td>Add to <code>email_suppression (scope='ALL')</code>, <code>0</code> retries</td>
    </tr>
    <tr>
      <td><strong>Email (SES / SMTP)</strong></td>
      <td><code>550 5.7.1</code> (policy/spam) or <code>SPAM_COMPLAINT</code> / <code>UNSUB</code></td>
      <td>Reputation block or marketing opt-out — address still exists!</td>
      <td><code>550 5.7.1</code>: fix sender auth/reputation (no permanent OTP block). Complaint/Unsub: suppress <code>MARKETING</code> only</td>
    </tr>
    <tr>
      <td><strong>Any Provider</strong></td>
      <td><code>429</code>, <code>500</code>, <code>503</code>, network timeout</td>
      <td>Transient rate limit or upstream outage</td>
      <td><strong>Retry respecting <code>Retry-After</code></strong> + exponential backoff + jitter → DLQ</td>
    </tr>
  </tbody>
</table>

<p>Demo 3 (<code>chay/sysd-6-4-thong-bao/03-hang-doi-uu-tien-va-co-lap-kenh.mjs</code>) runs a discrete-event simulation with <code>2,000</code> P3 marketing emails dumped at <code>t = 0</code> while SMTP is degraded at <code>400 ms</code>/email, Push mock API service time is <code>5 ms</code> (remember: real end-to-end phone delivery is <code>0.5–3 s</code> per §1, so focus on <strong>queue wait</strong>!), and 25 P0 OTPs + 60 P1 bookings + 150 P2 pushes arrive concurrently across 8 total workers — comparing 4 topologies including a <strong>dedicated P0 Email pool</strong>, then testing provider-specific APNs vs. FCM HTTP v1 error classification on <code>node:sqlite</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-6-4-thong-bao/03-hang-doi-uu-tien-va-co-lap-kenh.mjs (excerpt: provider-specific error split)</span>
function classifyProviderError(provider, res) {
  if (res.code === 200) return 'OK';
  if (provider === 'apns' &amp;&amp; (res.code === 410 || (res.code === 400 &amp;&amp; res.err === 'BadDeviceToken'))) {
    return 'REVOKE_TOKEN';                                   <span class="tok-comment">// APNs permanent dead token -&gt; revoke, 0 retries</span>
  }
  if (provider === 'fcm' &amp;&amp; res.code === 404 &amp;&amp; res.err === 'UNREGISTERED') {
    return 'REVOKE_TOKEN';                                   <span class="tok-comment">// FCM HTTP v1 dead token -&gt; revoke, 0 retries</span>
  }
  if (res.code === 400) return 'INSPECT_PAYLOAD_DLQ';        <span class="tok-comment">// FCM 400 INVALID_ARGUMENT -&gt; inspect payload FIRST!</span>
  if (res.code === 429 || res.code === 500 || res.code === 503) return 'RETRY_TRANSIENT'; <span class="tok-comment">// Honor Retry-After</span>
  return 'INSPECT_PAYLOAD_DLQ';
}</code></pre>

<p>Actual output measured on the authoring machine (macOS arm64, Node v26.8.1):</p>

<div class="out">=== PHAN A: HEAD-OF-LINE BLOCKING, BULKHEAD KENH &amp; POOL RIENG CHO P0 EMAIL ===
Tai mo phong: 2000 Email P3 + 25 OTP P0 (Email+Push) + 60 Booking P1 + 150 Push P2
Mock service time: Email=400 ms (SMTP cham) | Push=5 ms (API mock; giao toi may that 0.5-3s) | Tong worker=8

Kien truc (8 worker)            | P0 Push cho/tong | P0 Email cho/tong | P2 Push cho/tong | P3 xong 5s
--------------------------------+------------------+-------------------+------------------+-----------
1. 1 Hang doi FIFO chung        | 100575/100580 ms |  100570/100970 ms | 100575/100580 ms |     96 thu
2. Strict Priority chung pool   |       365/370 ms |        350/750 ms |     4315/4320 ms |      8 thu
3. Bulkhead (5E+3P) + WRR       |           0/5 ms |        350/750 ms |           0/5 ms |      9 thu
4. Bulkhead + P0 rieng (3+3+2)  |           0/5 ms |          0/400 ms |           0/5 ms |      7 thu

=== PHAN B: PHAN LOAI LOI THEO NHA CUNG CAP (APNs vs FCM HTTP v1) ===
  job_p_1 | fcm_tok_cuong_ok     -&gt; DELIVERED (lan thu 1)
  job_p_2 | apns_tok_lan_stale   -&gt; REVOKED_TOKEN (apns 410 Unregistered, 0 retry)
  job_p_3 | apns_tok_binh_bad    -&gt; REVOKED_TOKEN (apns 400 BadDeviceToken, 0 retry)
  job_p_4 | fcm_tok_hoa_stale    -&gt; REVOKED_TOKEN (fcm 404 UNREGISTERED, 0 retry)
  job_p_5 | fcm_tok_nam_payload  -&gt; PAYLOAD_ERROR_DLQ (fcm 400 INVALID_ARGUMENT -&gt; GIU token ACTIVE, kiem payload!)
  job_p_6 | fcm_tok_minh_503     -&gt; MOVED_TO_DLQ (fcm 503 sau 3 lan, Retry-After=2s)
  job_p_7 | fcm_tok_an_429       -&gt; DELIVERED (lan thu 3)
Trang thai SQLite sau xu ly: ACTIVE tokens=4 | REVOKED tokens=3 | DLQ jobs=2</div>

<p>Look closely at what those queue-wait vs. total numbers prove:</p>
<ul>
  <li><strong>Single FIFO queue collapses under bulk campaigns:</strong> At the default <code>2,000</code> marketing emails, every P0 OTP sits in queue for <strong><code>100.6 seconds</code></strong> — burning <strong><code>~56%</code></strong> of a 3-minute (<code>180 s</code>) OTP TTL before the user even receives it; raising just <code>MARKETING_BULK=5000</code> (at default <code>400 ms</code> email latency) pushes FIFO wait to <strong><code>250.6 s</code></strong>, or combining it with <code>EMAIL_LATENCY_MS=600</code> (Practice Task 3) drives wait to <strong><code>377.6 s</code></strong> — both exceeding the <code>180 s</code> OTP TTL and expiring nearly every OTP in transit!</li>
  <li><strong>Shared-pool Strict Priority still suffers cross-channel contagion:</strong> Slow <code>400 ms</code> SMTP calls monopolize all 8 shared workers, forcing <code>P0 Push</code> to wait <strong><code>365 ms</code></strong> in queue (<code>370 ms</code> total) and <code>P2 Push</code> to wait <strong><code>4,315 ms</code></strong>, while starving <code>P3</code> to zero new emails after the initial 8 slots.</li>
  <li><strong>Channel Bulkheads (5 Email + 3 Push) + WRR <code>6:3:1</code> drop Push queue wait to <code>0 ms</code> — but P0 Email is STILL stuck at <code>350 ms</code> wait!</strong> Both <code>P0 Push</code> and <code>P2 Push</code> achieve <strong><code>0 ms</code> queue wait</strong> (<code>5 ms</code> simulated mock API call time — remember real phone delivery takes <code>0.5–3 s</code>, so the real win is zero queueing delay!). However, look honestly at <code>P0 Email</code>: its p99 is STILL <strong><code>350 ms</code> queue wait / <code>750 ms</code> total</strong>, identical to Strict Priority! Why? Because a priority queue only reorders waiting jobs — it <strong>cannot preempt an in-flight <code>400 ms</code> P3 SMTP call</strong> already occupying an email worker.</li>
  <li><strong>The fix for slow channels — Dedicated P0 Email Pool (Row 4: <code>3 P0-Email + 3 Bulk-Email + 2 Push</code> = same 8 workers):</strong> Giving <code>P0 Email</code> its own isolated workers means marketing SMTP calls can never occupy P0 slots. Both <code>P0 Push</code> AND <code>P0 Email</code> drop to <strong><code>0 ms</code> queue wait</strong> (<code>5 ms</code> mock Push / <code>400 ms</code> pure SMTP service time), while <code>P3</code> still makes steady progress!</li>
  <li><strong>Provider-Specific Error Split (Part B):</strong> APNs <code>410 Unregistered</code>, APNs <code>400 BadDeviceToken</code>, and FCM HTTP v1 <code>404 UNREGISTERED</code> revoke 3 dead tokens on attempt 1 with <code>0</code> retries. Crucially, FCM <code>400 INVALID_ARGUMENT</code> (<code>payload_too_large</code>) routes to DLQ for payload inspection while keeping <code>fcm_tok_nam_payload</code> <strong><code>ACTIVE</code></strong> (preventing a bad deploy from deleting live user tokens!). Transient <code>429</code> recovers on attempt 3 and persistent <code>503</code> honors <code>Retry-After=2s</code> before landing in DLQ.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Blindly revoking tokens on every HTTP <code>400</code>, retrying dead tokens, or suppressing transactional emails on every <code>550</code>.</strong> Retrying APNs <code>410 Unregistered</code> / <code>400 BadDeviceToken</code>, FCM v1 <code>404 UNREGISTERED</code>, or SMTP permanent <code>550 5.1.1</code> wastes workers and gets your sender throttled. Conversely, revoking tokens on <em>every</em> HTTP <code>400</code> (like FCM <code>400 INVALID_ARGUMENT</code> from a buggy payload) wipes out healthy devices, and treating SMTP <code>550 5.7.1</code> (policy/spam block) or marketing unsubscribes as a global suppression permanently breaks login OTPs. Always classify by provider + error code, honor <code>Retry-After</code> on <code>429/500/503</code>, and scope email suppression by stream.</p></div>

<h3>5. Email deliverability boundary &amp; security / attacker perspective</h3>

<p>Push and In-App are technical transport problems; <strong>Email is a reputation problem</strong>. You will study DNS records, SMTP handshakes, warm-up schedules, and webhook handling in depth in the dedicated course <a href="/courses/email-infrastructure">Email Infrastructure &amp; Deliverability</a> (currently in progress). At the <strong>system design</strong> level, four non-negotiable architectural boundaries belong right inside your notification design doc:</p>

<ul>
  <li><strong>Authenticate your sending domain (SPF, DKIM, DMARC):</strong> Configure DNS records declaring which IPs/providers may send for your domain (SPF), cryptographically sign every message (DKIM), and publish a DMARC policy so Gmail/Outlook do not reject or silently spam-folder your OTPs.</li>
  <li><strong>Separate transactional and marketing streams (domains &amp; IPs):</strong> Never send password resets from the same subdomain/IP pool as promotional newsletters. Route <code>P0/P1</code> via <code>notify.labflow.edu</code> (transactional pool) and <code>P3</code> via <code>news.labflow.edu</code> (marketing pool). If a marketing blast triggers spam complaints, your OTPs still land in Primary Inbox!</li>
  <li><strong>Close the webhook feedback loop by stream:</strong> Subscribe to your email provider&apos;s bounce and complaint webhooks. Only <strong>Permanent Hard Bounces</strong> (<code>550 5.1.1</code> User Unknown) write into <code>email_suppression</code> with <code>scope = 'ALL'</code> (blocking all streams). Policy/spam rejections like <code>550 5.7.1</code> must trigger deliverability alerts rather than permanently banning OTPs, while <strong>Spam Complaints</strong> and <strong>Unsubscribes</strong> write <code>scope = 'MARKETING'</code> so transactional password resets and OTPs still reach the user.</li>
  <li><strong>Mandatory Non-Production Sandbox Guard (<code>cuongthai.com</code> 10/10/2026 lesson):</strong> Never let dev/staging/CI tests hold production SMTP/SES or R2 credentials without an automatic sink guard:</li>
</ul>

<pre><code class="language-javascript"><span class="tok-comment">// Illustrative email adapter routing + mandatory non-prod sandbox guard (not executed here;</span>
<span class="tok-comment">// suppression-list enforcement is executed live in Demo 2 on node:sqlite)</span>
function selectEmailStream(priority, env) {
  if (env.NODE_ENV !== 'production') {
    return { mode: 'SANDBOX_SINK', transport: 'local-mailpit', from: 'dev-sink@local.test' };
  }
  if (priority === 'P0' || priority === 'P1') {
    return { mode: 'LIVE', pool: 'transactional', from: 'no-reply@notify.labflow.edu' };
  }
  return { mode: 'LIVE', pool: 'marketing', from: 'digest@news.labflow.edu', requireListUnsub: true };
}</code></pre>

<h4>Attacker &amp; abuse perspective: four ways adversaries weaponize notifications</h4>
<p>Any endpoint that triggers outbound Push, Email, or SMS is a prime target for attackers:</p>
<ul>
  <li><strong>SMS Pumping / OTP Bombing (Toll Fraud):</strong> Attackers script thousands of requests to <code>POST /auth/send-otp</code> targeting premium-rate phone ranges they control (earning a revenue share per SMS) or bombing a victim&apos;s phone/inbox. <em>Defense:</em> multi-layer rate limiting (per phone number, per IP/subnet, per account from <a href="/courses/system-design/learn?lessonSlug=sysd-5-4-dat-dau">Lesson 5.4</a>), CAPTCHA/bot challenge on spikes, geo-allowlisting, daily SMS spend circuit breaker, and preferring Authenticator apps / Passkeys over SMS.</li>
  <li><strong>Stale Device Token Hijacking:</strong> A student logs out on a shared lab tablet or sells their old phone, but the backend forgets to detach <code>device_token</code> from <code>user_id</code>. The next person holding that device keeps receiving private Push previews! <em>Defense:</em> explicitly call <code>DELETE /v1/devices/:token</code> on logout, rebind a token exclusively to the newly authenticated user on login (<code>UPSERT</code> overwriting <code>user_id</code>), and expire idle tokens after 60–90 days of inactivity.</li>
  <li><strong>Sensitive PII Leakage in Push Payloads:</strong> APNs and FCM payloads pass through Apple/Google servers and appear directly on a locked phone screen. Never send raw OTP codes over Push/In-App (route OTPs via Email/SMS only, send a neutral alert on Push/In-App like <em>&quot;A login code was sent to your email&quot;</em>, and log only <code>template_id</code> + hash in <code>notification_deliveries</code>). For sensitive app notifications, do <strong>not</strong> rely on iOS silent push (<code>content-available</code>) — iOS treats silent background pushes as best-effort and aggressively throttles them! Instead, use <strong>iOS <code>mutable-content: 1</code> + a Notification Service Extension (NSE)</strong> and <strong>Android FCM data messages + local notifications</strong>: the push carries neutral fallback text while the extension/service fetches and decrypts the real content over HTTPS before displaying it.</li>
  <li><strong>Template / Header Injection &amp; Dev Leak:</strong> Allowing unsanitized user display names containing HTML/links inside email templates enables phishing links sent from <em>your</em> verified domain! Always HTML-escape all template variables, ban raw user URLs in system emails, and enforce the non-prod email sandbox guard learned from <code>cuongthai.com</code>&apos;s 10/10/2026 incident.</li>
</ul>

<h3>6. What if…? — Four production failure modes and how to survive them</h3>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">What if your primary Email or Push provider goes down for 30 minutes?</div><div class="lz-nsub">Wrap each provider adapter in a <strong>circuit breaker</strong> (mirroring <code>cuongthai.com</code>&apos;s multi-gateway failover pattern). For <code>P0</code> Email/SMS, fail over automatically to a secondary pre-warmed provider (e.g., SES → Postmark). For <code>P2/P3</code>, pause dequeueing on that channel bulkhead (backpressure) so jobs stay safely in the queue without thrashing retries, while In-App and healthy channels keep running untouched.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">What if 5 million users exit Quiet Hours at 07:00 AM simultaneously?</div><div class="lz-nsub">Never schedule overnight deferrals for exact <code>07:00:00</code>. Spread wake-up timestamps with deterministic per-user jitter (<code>hash(user_id) % 1800s</code> or <code>3600s</code>), and combine with per-provider Token Buckets so the drain stays flat inside upstream quotas (<code>346,752 msg/s → 1,926 msg/s</code> in Demo 1).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">What if a celebrity lecturer with 500,000 followers posts an urgent announcement?</div><div class="lz-nsub">Never expand 500,000 user rows inside one synchronous transaction or one giant queue message. Emit a <strong>broadcast job</strong> that chunks recipients via cursor pagination, sends <strong>batches of up to 500 tokens per call for FCM</strong> (<code>sendEachForMulticast</code>, which still fans out individually under the hood) and <strong>concurrent individual HTTP/2 requests for APNs</strong> (APNs has no multicast API — one request per device token), and caps throughput on the <code>P2</code> lane so <code>P0</code> OTPs never feel the fan-out storm. Reserve <strong>FCM Topics</strong> strictly for global system alerts that do not need per-user preferences or Quiet Hours (topics bypass both!).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">What if a bug triggers an infinite notification loop (a bounce or reply triggers another alert)?</div><div class="lz-nsub">Add a <strong>per-user frequency cap</strong> (e.g., max 5 social pushes per user per hour, max 10 emails per user per day outside <code>P0</code>), enforce strict <code>dedup_key</code> windows, and wire an automated <strong>kill switch / spend circuit breaker</strong> (like <code>cuongthai.com</code>&apos;s soft/hard daily cost cap) that halts <code>P2/P3</code> workers the moment volume exceeds <code>3×</code> normal baseline.</div></div></div>
</div>

<h3>7. How companies run notification systems in production</h3>

<ul>
  <li><strong>Start boring, extract when pain is real:</strong> A startup or <code>cuongthai.com</code> on a single <strong>6 GB RAM VPS</strong> starts with a PostgreSQL <code>notifications</code> table + one BullMQ worker (<a href="/courses/nodejs/learn?lessonSlug=nodejs-13-2-bullmq-co-ban">Node.js — 13.2 BullMQ basics</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-3-thu-lai-va-idempotent">13.3 Retries &amp; idempotency</a>) + one transactional email provider. You split out a dedicated Notification Service with separate priority queues and Redis coalescing only when multiple product teams emit notifications, volume hits tens of thousands/minute, or marketing blasts start delaying OTPs.</li>
  <li><strong>Centralize versioned templates with strict i18n and dry-run previews:</strong> Never hardcode Vietnamese/English notification strings inside five microservices. Store versioned templates (<code>booking_approved.v2</code>) with typed schema variables so product/copy teams update text without redeploying backend services, and every queue message carries compact JSON variables (<code>~200 B</code>) instead of bloated 20 KB HTML bodies.</li>
  <li><strong>Track the right SLOs and business guardrails:</strong> Monitor <strong>end-to-end latency per priority</strong> (<code>P0 p99 &lt; 5 s</code>, <code>P1 p99 &lt; 30 s</code>), <strong>queue depth &amp; oldest message age per bulkhead</strong>, <strong>provider 4xx/5xx &amp; dead-token revocation rates</strong> (APNs <code>410</code>/<code>400 BadDeviceToken</code>, FCM v1 <code>404 UNREGISTERED</code>), <strong>email hard-bounce &amp; spam-complaint rates</strong>, and <strong>opt-out spike alerts</strong> (if unsubscribes double after a release, you shipped noisy spam!).</li>
  <li><strong>Compliance &amp; auditability:</strong> Record an immutable delivery audit trail (who was notified, on which channel, with which template version, when, and why suppressed) to answer support tickets (<em>&quot;Why didn&apos;t I receive the exam change?&quot;</em>) and satisfy privacy/anti-spam rules (one-click <code>List-Unsubscribe</code> for bulk emails — covered further in <a href="/courses/privacy-data-law">/courses/privacy-data-law</a> and <a href="/courses/incident-response">/courses/incident-response</a>).</li>
  <li><strong>Isolate test/dev environments unconditionally:</strong> Carrying forward <code>cuongthai.com</code>&apos;s 10/10/2026 lesson, CI and local environments must default to a local mail sink (such as Mailpit) and mock push adapters; production provider keys live exclusively in production secrets, and background digest jobs default to <strong>OFF</strong> unless explicitly enabled (just like <code>cuongthai.com</code>&apos;s scheduled AI jobs).</li>
</ul>

<h3>8. What interviewers will ask</h3>

<ol>
  <li><strong>[Intern / Fresher] &quot;A user complains they got 35 push notifications in one minute when their post went viral. How do you fix that?&quot;</strong>
    <br><em>Short model answer:</em> Add <strong>coalescing (batching)</strong> over a short debounce window (2–5 minutes) keyed by <code>(user_id, post_id, event_type)</code> so 35 likes collapse into one grouped alert (<em>&quot;An, Binh, and 33 others liked your post&quot;</em>), plus a per-user push frequency cap and cross-channel suppression if they are already active in-app.
    <br><em>Follow-up &quot;why&quot;:</em> &quot;Why doesn&apos;t an idempotency key alone solve this?&quot; (Answer: each of the 35 likes is a distinct legitimate event with a different <code>event_id</code>; idempotency only stops duplicate replays of the <em>same</em> event, whereas coalescing folds distinct events semantically.)
    <br><em>Common mistake:</em> Saying &quot;just rate-limit and drop the other 34 likes silently&quot; — dropping them loses the true count (<code>35</code>) instead of aggregating them cleanly.</li>
  <li><strong>[1–2 years] &quot;How do you implement Quiet Hours (22:00–07:00) for users across multiple countries, and what breaks at 07:00 AM?&quot;</strong>
    <br><em>Short model answer:</em> Store each user&apos;s <strong>IANA timezone name</strong> (<code>Asia/Ho_Chi_Minh</code>, <code>America/New_York</code> — never a fixed UTC offset because of DST), handle overnight wrap-around (<code>localMin &gt;= start || localMin &lt; end</code>), allow <code>P0</code> security alerts to bypass Quiet Hours, write In-App silently, and defer non-<code>P0</code> Push/Email to <code>07:00 + deterministic per-user jitter</code> (15–60 min) so millions of deferred messages do not trigger a 07:00 AM Thundering Herd (<code>945×</code> spike in Demo 1).
    <br><em>Follow-up &quot;why&quot;:</em> &quot;Why use deterministic hash jitter per user instead of <code>Math.random()</code>?&quot; (Answer: if a job is retried or re-evaluated, deterministic jitter produces the same scheduled wake-up timestamp instead of shifting randomly or defeating dedup keys.)
    <br><em>Common mistake:</em> Storing <code>utc_offset = -5</code> or dropping overnight notifications completely instead of deferring them.</li>
  <li><strong>[2–3 years] &quot;Marketing just queued 2 million newsletter emails and now login OTP emails and mobile push alerts are delayed by 2 minutes. Diagnose and redesign.&quot;</strong>
    <br><em>Short model answer:</em> Two separate bugs are happening: (1) <strong>Head-of-Line Blocking</strong> because <code>P0</code> OTPs and <code>P3</code> newsletters share one FIFO queue; (2) <strong>Shared Worker Pool Exhaustion</strong> because slow SMTP calls occupy workers needed by Push. Fix both with <strong>Channel Bulkheads</strong> (isolated queues and worker pools for Email vs. Push vs. In-App vs. SMS), a <strong>dedicated P0 Email worker pool</strong> (because priority queues are non-preemptive and cannot interrupt an in-flight slow SMTP call!), and <strong>Weighted Priority Lanes</strong> (WRR <code>P1:P2:P3 = 6:3:1</code>) for bulk traffic so <code>P3</code> never starves, plus separate transactional vs. marketing email domains/IPs.
    <br><em>Follow-up &quot;why&quot;:</em> &quot;Why isn&apos;t a single Email priority queue enough to eliminate P0 Email waiting?&quot; (Answer: priority queues only reorder waiting jobs; they do not preempt in-flight HTTP/SMTP calls, so P0 still waits for a slow marketing SMTP call to finish unless P0 has dedicated workers.)
    <br><em>Common mistake:</em> Only adding &quot;more workers&quot; — adding workers without channel bulkheads and per-provider token buckets just makes your fleet hit SMTP <code>429</code> throttling faster!</li>
  <li><strong>[Senior 3+ years] &quot;How do you stop attackers from abusing your notification system to burn $50,000 in SMS fees or ruin your email domain reputation?&quot;</strong>
    <br><em>Short model answer:</em> Defense-in-depth across product, rate limits, and feedback loops: (1) avoid SMS by default (prefer Authenticator/Passkey/Push; keep SMS as gated fallback); (2) enforce multi-dimensional rate limits (per phone, per IP/subnet, per account) + geo-rules + an automated daily SMS spend circuit breaker; (3) separate transactional vs. marketing email subdomains with strict SPF/DKIM/DMARC; (4) ingest bounce/complaint webhooks into stream-scoped <code>email_suppression</code> (permanent <code>550 5.1.1</code> → <code>ALL</code>; unsub/complaint → <code>MARKETING</code> only) and revoke dead push tokens per provider (APNs <code>410</code>/<code>400 BadDeviceToken</code>, FCM v1 <code>404 UNREGISTERED</code>) with zero retries while inspecting <code>400 INVALID_ARGUMENT</code> payloads first; (5) mandate non-production sandbox sinks so test runs can never hit real providers.
    <br><em>Follow-up &quot;why&quot;:</em> &quot;What happens when a user sells their phone without logging out?&quot; (Answer: reassign <code>device_token</code> exclusively to the new user on login via <code>POST /v1/devices</code>, revoke on logout, prune inactive tokens, and use iOS <code>mutable-content</code> NSE / Android data messages instead of putting PII in lock-screen push alerts.)
    <br><em>Common mistake:</em> Focusing purely on queue architecture while ignoring SMS Toll Fraud, stream-scoped bounce suppression, and stale token privacy leaks.</li>
</ol>

<h3>9. Step-by-step: run all three demos on your machine</h3>

<p>All three demos require only <strong>Node 22+</strong> (macOS, Windows, or Linux — zero external packages, zero Docker needed). Version note: the built-in <code>node:sqlite</code> module works without flags starting in Node 22.13 / 23.4; if you are on an older Node 22 release, add <code>--experimental-sqlite</code> right after <code>node</code>:</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Multi-channel QPS, FinOps cost (SMS trap), 07:00 AM Thundering Herd &amp; storage/RAM model</span>
node chay/sysd-6-4-thong-bao/01-uoc-luong-va-chi-phi-thong-bao.mjs

<span class="tok-comment"># 2. Live SQLite notification router: preferences, 3-layer dedup, coalescing &amp; IANA quiet hours</span>
node chay/sysd-6-4-thong-bao/02-tuy-chon-khu-trung-gio-yen-lang.mjs

<span class="tok-comment"># 3. Discrete-event queue simulation (FIFO vs Strict vs Bulkhead+WRR vs Dedicated P0) &amp; APNs/FCM v1 error split</span>
node chay/sysd-6-4-thong-bao/03-hang-doi-uu-tien-va-co-lap-kenh.mjs</code></pre>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Relax coalescing &amp; widen the Quiet Hours jitter window (Demo 1):</strong> Run <code>COALESCE_RATIO=0.50 JITTER_WINDOW_S=3600 node chay/sysd-6-4-thong-bao/01-uoc-luong-va-chi-phi-thong-bao.mjs</code>. Observe how changing just one assumption pushes daily Mobile Push up to <code>31,944,000/day</code> (<code>1,849 msg/s</code> peak) and total deliveries to <code>103,061,400/day</code> (<code>5,964 msg/s</code> peak; 30-day delivery audit log grows to <code>518.3 GiB</code>), while widening the 07:00 AM jitter window from 30 min to 60 min (<code>3,600 s</code>) cuts the morning wake-up spike by <strong><code>360×</code></strong> down to <code>1,855 msg/s</code>.</li>
    <li><strong>Simulate a heavier like burst with an offline user (Demo 2):</strong> Run <code>LIKE_BURST=25 USER_ACTIVE_ONLINE=0 QUIET_JITTER_MAX_S=3600 node chay/sysd-6-4-thong-bao/02-tuy-chon-khu-trung-gio-yen-lang.mjs</code>. Verify that 25 raw likes collapse by <code>96.0%</code> into <code>&quot;An, Binh va 23 nguoi khac da thich bai #1004&quot;</code>, late Like #26 upserts the inbox row to <code>&quot;24 nguoi khac&quot;</code> with <code>0</code> new Push, <code>u_cuong</code>&apos;s push shifts from <code>SUPPRESSED</code> to <code>DEFERRED (QUIET_HOURS(+3243s_jitter-&gt;07:54:03))</code>, and <code>u_minh</code>&apos;s transactional <code>P1</code> booking email still delivers despite <code>MARKETING_UNSUB</code> (SQLite summary: <code>SENT=8 | DEFERRED=2 | SUPPRESSED=3 | RECLAIMED=1 | DUP_BLOCKED=3</code>).</li>
    <li><strong>Stress-test a severe SMTP slowdown under a 5,000-email campaign (Demo 3):</strong> Run <code>MARKETING_BULK=5000 EMAIL_LATENCY_MS=600 node chay/sysd-6-4-thong-bao/03-hang-doi-uu-tien-va-co-lap-kenh.mjs</code>. Confirm that single FIFO balloons <code>P0 Push</code> queue wait to <code>377,575 ms</code> (<code>377,580 ms</code> total &gt; 6 minutes — expiring nearly every 3-minute OTP!), while Channel Bulkheads keep both <code>P0 Push</code> and <code>P2 Push</code> queue wait pinned at <strong><code>0 ms</code></strong> (<code>5 ms</code> mock service time). Notice also how at <code>600 ms</code> SMTP latency the fixed 3-worker P0 Email pool saturates (<code>1200/1800 ms</code>), proving Little&apos;s Law (<code>6.67 OTP/s × 0.6 s = 4</code> workers needed to keep P0 Email wait at <code>0 ms</code>!).</li>
    <li><strong>Mini design-doc task (LabFlow AI):</strong> Write a 10-line notification policy matrix for your LabFlow AI project specifying: (a) 4 event types mapped to <code>P0–P3</code> and allowed channels (keeping raw OTPs off Push/In-App), (b) which events coalesce and over what window + <code>max-wait</code>, (c) which events bypass Quiet Hours, and (d) your exact non-production sandbox safeguard.</li>
  </ol>
  <p><strong>Done when:</strong> All three overridden runs reproduce the exact verification numbers above (<code>1,855 msg/s</code> at <code>360×</code> jitter reduction in Task 1; <code>96.0%</code> folding, <code>DEFERRED=2</code> with <code>07:54:03</code>, and <code>RECLAIMED=1</code> in Task 2; <code>377,575/377,580 ms</code> FIFO vs. <code>0/5 ms</code> Bulkhead Push in Task 3), and you can explain why a non-preemptive priority queue needs a dedicated P0 Email pool on slow channels.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Coalescing / Batching</span><span class="v">Folding multiple distinct noisy events (e.g., 25 likes in a first-event window with max-wait) into one Redis bucket and upserting one inbox row to cut load and user fatigue.</span></div>
  <div class="kv"><span class="k">Cross-Channel Suppression</span><span class="v">Skipping redundant Push or Email alerts (for P2, and P1 per policy) when real-time presence shows the user already saw the notification in-app.</span></div>
  <div class="kv"><span class="k">Quiet Hours (DND) + Jitter</span><span class="v">Deferring non-critical alerts during a user&apos;s local IANA night window to 07:00 plus deterministic per-user offset to avoid a 07:00 AM Thundering Herd.</span></div>
  <div class="kv"><span class="k">Head-of-Line (HoL) Blocking</span><span class="v">High-priority notifications (P0 OTP) trapped behind a massive bulk campaign (P3 newsletter) inside a single shared FIFO queue.</span></div>
  <div class="kv"><span class="k">Channel Bulkhead</span><span class="v">Isolating queues and worker pools per delivery channel (plus dedicated P0 pools on slow channels) so degraded SMTP never blocks Push or in-flight P0 OTPs.</span></div>
  <div class="kv"><span class="k">Weighted Round-Robin (WRR)</span><span class="v">Scheduling priority lanes by ratio (e.g., P1:P2:P3 = 6:3:1) beneath P0 so low-priority traffic never suffers starvation.</span></div>
  <div class="kv"><span class="k">Stream-Scoped Suppression List</span><span class="v">Email blocklist separating permanent hard bounces (550 5.1.1 → block ALL streams) from marketing unsubscribes/complaints (block MARKETING only so OTPs still deliver).</span></div>
  <div class="kv"><span class="k">Stale Device Token Pruning</span><span class="v">Revoking dead push tokens per provider (APNs 410 Unregistered / 400 BadDeviceToken; FCM v1 404 UNREGISTERED) with 0 retries while inspecting 400 INVALID_ARGUMENT payloads first.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>In-App, Mobile Push, Email, and SMS have completely different latency, cost, and reputation physics — especially SMS (<code>~450×</code> email cost in our model), making undisciplined SMS usage a massive FinOps and Toll Fraud trap.</li>
  <li>Under Demo 1&apos;s explicit assumptions, <strong>3-layer deduplication</strong> (stateful <code>QUEUED</code>+lease dedup, Redis-backed coalescing with inbox upsert, and cross-channel suppression) cuts deliveries by <code>74.7%</code> and trims non-SMS costs by <code>5.5×</code> (<code>$155k → $28k/mo</code>), while moving off naive SMS saves <code>25.5×</code> total — and both <code>notifications_inbox</code> and <code>notification_deliveries</code> (~2.16B rows/mo) must be partitioned.</li>
  <li>Always store <strong>IANA timezone names</strong> (never fixed UTC offsets), support overnight wrap (<code>22:00 → 07:00</code>), let <code>P0</code> security alerts bypass Quiet Hours, and spread 07:00 AM wake-ups with deterministic jitter to collapse a 10-second burst spike by <code>180×</code>.</li>
  <li>Priority queues are <strong>non-preemptive</strong>: pair <strong>Channel Bulkheads</strong> (keeping P0/P2 Push queue wait at <code>0 ms</code> / <code>5 ms</code> mock service time) with a <strong>dedicated P0 Email worker pool</strong> (dropping P0 Email queue wait from <code>350 ms</code> to <code>0 ms</code>) and WRR <code>6:3:1</code> for bulk lanes.</li>
  <li>Classify provider errors by vendor: revoke APNs <code>410 Unregistered</code> / <code>400 BadDeviceToken</code> and FCM v1 <code>404 UNREGISTERED</code> with 0 retries, inspect FCM <code>400 INVALID_ARGUMENT</code> payloads before touching tokens, scope email suppression by stream (permanent <code>550 5.1.1</code> → <code>ALL</code>; unsub/complaint → <code>MARKETING</code>), and retry <code>429/500/503</code> honoring <code>Retry-After</code>.</li>
  <li>Protect privacy and deliverability: send raw OTPs only over Email/SMS (neutral Push/In-App, hashed audit logs), use iOS <code>mutable-content</code> NSE / Android data messages instead of unreliable silent push, separate transactional vs. marketing email domains (SPF/DKIM/DMARC), and enforce an automatic non-production sandbox sink (<code>cuongthai.com</code>&apos;s 10/10/2026 lesson).</li>
</ul>

<a class="link-card" href="https://stripe.com/blog/idempotency" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering — Designing Robust and Predictable APIs with Idempotency</span><span class="lc-sub">Classic production blueprint for idempotency keys and safely deduplicating at-least-once retries.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders&apos; Library</span><span class="lc-sub">Deep engineering essays on queue isolation, timeouts, retries with exponential backoff and jitter, and preventing Thundering Herds.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google Site Reliability Engineering (SRE Book)</span><span class="lc-sub">Handling overload, load shedding, per-priority SLOs, and preventing cascading failures when an upstream provider degrades.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Official Documentation</span><span class="lc-sub">Reference for declarative range partitioning (including partition-key rules for unique indexes), partial indexes, and unpartitioned dedup lock tables.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation</span><span class="lc-sub">Reference for stateful dedup leases, denormalized unread counters, coalescing hashes, presence TTL keys, and token-bucket rate limiters.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 6 · Bài 6.4 · Case study: news feed và thông báo</span>
<h2>Thiết kế hệ thông báo đa kênh: tuỳ chọn người dùng, khử trùng 3 lớp, giờ yên lặng, gom lô và hàng đợi ưu tiên cô lập kênh</h2>
<p class="lead">Ở <a href="/courses/system-design/learn?lessonSlug=sysd-6-1-mo-hinh-feed">Bài 6.1–6.3</a>, ta đã xây xong bảng tin có xếp hạng cho <strong>CampusPulse</strong> (LabFlow AI: 10 triệu DAU, 30 triệu tài khoản đăng ký). Giờ một giảng viên đổi lịch thi, bạn cùng lớp nhắc tên bạn, 50 người bấm thích bài ghi chép lab, và một sinh viên yêu cầu mã OTP đăng nhập lúc 23:15 — ngay giữa lúc đội Marketing vừa bấm gửi bản tin tuần. Bắn thẳng mọi sự kiện thô ra push, email và SMS sẽ đốt hàng triệu đô phí dịch vụ, đánh thức người dùng nửa đêm, chôn vùi mã OTP sau hàng nghìn thư quảng cáo và phá hỏng uy tín tên miền email của bạn. Trong bài này, bạn sẽ ước lượng tải và chi phí đa kênh bằng mã thật, thiết kế lược đồ tuỳ chọn, hộp thư và nhật ký giao tin phân vùng, chạy bộ định tuyến khử trùng 3 lớp có trạng thái + giờ yên lặng theo múi giờ IANA trên <code>node:sqlite</code>, và chứng minh bằng mô phỏng sự kiện rời rạc vì sao cô lập kênh, làn ưu tiên có trọng số và nhóm worker riêng cho P0 Email đưa thời gian chờ hàng đợi của P0 Push lẫn P0 Email về <code>0 ms</code> ngay cả khi SMTP bị chậm.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/api-design/learn?lessonSlug=api-12-3-mo-rong">API &amp; System Design — 12.5 Làm nó chịu tải: cache, transactional outbox và hàng đợi thông báo</a>: vì sao tuyệt đối không gửi email đồng bộ ngay trong HTTP request, và cách transactional outbox + relay + hàng đợi thử lại tách một sự kiện đặt phòng ra khỏi đường request mà không làm mất thư. Bài này không giảng lại cơ chế outbox — ta đi sâu toàn bộ <strong>nền tảng thông báo đa kênh (multi-channel notification platform)</strong> đứng sau dòng sự kiện: tuỳ chọn người dùng, khử trùng 3 lớp có trạng thái và gom lô, giờ yên lặng theo múi giờ chống thundering herd, hàng đợi ưu tiên cô lập kênh, phòng thủ kẻ xấu và ranh giới hạ tầng email.</p></div>

<p>Bài này nối tiếp kiến thức hàng đợi ở <a href="/courses/system-design/learn?lessonSlug=sysd-3-3-hang-doi">Bài 3.3</a>, sinh ID theo thời gian ở <a href="/courses/system-design/learn?lessonSlug=sysd-3-5-dinh-danh">Bài 3.5</a> và giới hạn tần suất ở <a href="/courses/system-design/learn?lessonSlug=sysd-5-1-thuat-toan">Bài 5.1</a>, đồng thời mở đường cho tầng kết nối WebSocket ở <a href="/courses/system-design/learn?lessonSlug=sysd-7-1-ket-noi">Bài 7.1</a>, đồng bộ trạng thái đã đọc nhiều thiết bị ở <a href="/courses/system-design/learn?lessonSlug=sysd-7-2-thu-tu">Bài 7.2</a> và webhook thanh toán ở <a href="/courses/system-design/learn?lessonSlug=sysd-8-2-luong-thanh-toan">Bài 8.2</a>.</p>

<h3>1. Vì sao &quot;chỉ cần gửi thông báo&quot; gãy ở quy mô lớn: bốn kênh, bốn quy luật vật lý khác hẳn nhau</h3>

<p>Người mới hay coi thông báo trong app (In-App), thông báo đẩy điện thoại (Mobile Push), Email và SMS như bốn nhánh <code>if/else</code> thay thế được cho nhau trong cùng một worker. Ở môi trường thật, bốn kênh này khác nhau một trời một vực về độ trễ, chi phí, độ tin cậy, luật pháp và kiểu hỏng hóc:</p>

<table>
  <thead>
    <tr>
      <th>Kênh thông báo</th>
      <th>Cơ chế giao tin</th>
      <th>Độ trễ thường gặp</th>
      <th>Chi phí đơn vị trực tiếp (minh hoạ)</th>
      <th>Rủi ro hỏng hóc / bị lạm dụng chính</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Trong app (In-App / Chuông)</strong></td>
      <td>Ghi dòng bảng PostgreSQL + đẩy qua WebSocket/SSE nếu đang online</td>
      <td><code>&lt; 200 ms</code></td>
      <td>Chỉ tốn CSDL + RAM Redis nội bộ</td>
      <td>Bảng hộp thư phình vô hạn; truy vấn đếm số chưa đọc (unread count) bị nóng (giải bằng bộ đếm phi chuẩn hoá ở Mục 3)</td>
    </tr>
    <tr>
      <td><strong>Mobile Push</strong></td>
      <td>Apple APNs (iOS) / Google FCM HTTP v1 (Android) qua HTTP/2</td>
      <td><code>0,5–3 giây</code> (nỗ lực tối đa, không cam kết)</td>
      <td><code>$0</code> phí giao thức (chỉ tốn hạ tầng worker)</td>
      <td>Token thiết bị chết (APNs <code>410 Unregistered</code> / <code>400 BadDeviceToken</code>; FCM v1 <code>404 UNREGISTERED</code>), hệ điều hành bóp pin, lộ tin nhạy cảm trên màn hình khoá</td>
    </tr>
    <tr>
      <td><strong>Email</strong></td>
      <td>API / SMTP nhà cung cấp (Amazon SES, Postmark, Resend)</td>
      <td><code>2–30 giây</code></td>
      <td><code>~$0,10 / 1.000</code> thư (nhóm SES)</td>
      <td>Thư bị trả về cứng (hard bounce) &amp; báo spam phá uy tín tên miền → OTP rơi vào mục Thư rác!</td>
    </tr>
    <tr>
      <td><strong>SMS</strong></td>
      <td>Cổng viễn thông (Twilio, SNS, nhà cung cấp trong nước)</td>
      <td><code>2–15 giây</code></td>
      <td><code>~$0,045 / tin</code> (đắt gấp <code>~450×</code> email!)</td>
      <td>Tấn công bơm SMS (SMS Pumping / Toll Fraud) đốt hàng chục nghìn đô trong vài phút</td>
    </tr>
  </tbody>
</table>

<p><strong>Liên tưởng đời thường:</strong> Hãy hình dung hệ thông báo như <strong>trạm điều phối y tá trực của một bệnh viện</strong>, chứ không phải một cái loa phóng thanh gào ầm hành lang:</p>
<ul>
  <li><strong>In-App (sổ theo dõi đặt đầu giường):</strong> Mọi cập nhật đều được ghi lại yên lặng vào sổ; khi nào người dùng mở mắt xem thì thấy đủ lịch sử, không làm phiền giấc ngủ.</li>
  <li><strong>Mobile Push (máy nhắn tin cầm tay):</strong> Kêu tít trong túi áo khi người dùng rời khỏi màn hình — rất hữu ích cho việc cần chú ý, cực kỳ khó chịu nếu rung 50 lần trong hai phút, và phải tắt chuông từ <code>22:00</code> tới <code>07:00</code> trừ ca cấp cứu.</li>
  <li><strong>Email (thư đóng dấu gửi về nhà):</strong> Biên bản chính thức (xác nhận đặt phòng lab, đặt lại mật khẩu, bản tin tuần) có con dấu xác thực (SPF/DKIM/DMARC) để bưu điện tin không phải thư giả mạo.</li>
  <li><strong>SMS (pháo hiệu khẩn cấp đắt đỏ):</strong> Chi phí cao gấp hàng trăm lần gửi thư; chỉ giữ làm phương án dự phòng bắt buộc (ví dụ 2FA khi người dùng chưa cài app xác thực).</li>
  <li><strong>Gom lô / Coalescing (đợi 5 phút rồi mới gõ cửa một lần):</strong> Thay vì gõ cửa phòng bệnh 12 lần liên tiếp khi 12 người bạn gửi hoa tới, y tá gom trong 5 phút rồi gõ đúng 1 lần: <em>&quot;An, Bình và 10 người khác vừa gửi hoa cho bạn.&quot;</em></li>
  <li><strong>Hàng đợi ưu tiên + Cô lập kênh (làn xe cứu thương riêng &amp; phòng thư riêng):</strong> Xe cứu thương <code>P0</code> (OTP) không bao giờ kẹt sau đoàn xe tải chở 2.000 tờ rơi <code>P3</code> (Newsletter), và đường ra bưu điện kẹt xe (SMTP chậm) tuyệt đối không chặn lối đi của phòng trực máy nhắn tin (Push).</li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Tiếp nhận &amp; Chuẩn hoá (Ingestion)</span><span class="lz-v">Nhận sự kiện nghiệp vụ từ Kafka / Redis Streams / Outbox (<code>booking.approved</code>, <code>post.liked</code>, <code>auth.otp_requested</code>), kiểm lược đồ, gán độ ưu tiên (<code>P0–P3</code>) và gắn mã <code>event_id</code> tất định.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Định tuyến, Tuỳ chọn &amp; Giờ yên lặng</span><span class="lz-v">Đọc cache tuỳ chọn người dùng, múi giờ IANA, trạng thái đang online WebSocket, danh sách token thiết bị và danh sách chặn email; quyết định theo từng kênh: <code>SEND</code> (gửi), <code>DEFER</code> (hoãn tới 07:00 + jitter) hoặc <code>SUPPRESS</code> (chặn).</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Động cơ Khử trùng &amp; Gom lô (Coalescing)</span><span class="lz-v">Đặt khoá khử trùng gắn trạng thái + lease ngắn (<code>QUEUED</code> → <code>SENT</code>) để worker chết không làm mất OTP, gom đợt <code>P2</code> ồn ào bằng xô Redis + job xả trễ có <code>max-wait</code>, và dồn <code>P3</code> vào bảng bản tin tổng hợp theo lịch.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · Hàng đợi Ưu tiên Cô lập theo Kênh</span><span class="lz-v">Tách riêng hàng đợi và nhóm worker (bulkhead) cho từng kênh (<code>in_app</code>, <code>push</code>, <code>email</code>, <code>sms</code>), dành pool worker riêng cho <code>P0</code> trên kênh chậm + làn có trọng số <code>P1:P2:P3</code> + xô token giới hạn tốc độ theo nhà cung cấp.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 5 · Bộ gọi Nhà cung cấp &amp; Vòng phản hồi</span><span class="lz-v">Điền mẫu chữ có phiên bản, gọi APNs/FCM/SES, ghi nhật ký giao tin dạng băm (không lưu OTP thô), thu hồi token chết đúng theo từng nhà cung cấp (APNs <code>410</code>/<code>400 BadDeviceToken</code>, FCM v1 <code>404 UNREGISTERED</code>), kiểm payload trước khi đụng token với lỗi <code>400</code>, retry <code>429/500/503</code> theo <code>Retry-After</code> → DLQ và đổ webhook email tách theo luồng về Tầng 2.</span></div>
</div>

<div class="note-ct"><p><strong>Liên hệ thực tế (<code>cuongthai.com</code>):</strong> Trên một <strong>VPS 6 GB RAM</strong> duy nhất (Cloudflare → nginx → Docker Compose chạy Next.js, Express + TypeScript, PostgreSQL/Prisma, Redis), ngày đầu chỉ cần một bảng <code>notifications</code> trong PostgreSQL cho chuông In-App + một hàng đợi BullMQ gửi email — tuyệt đối đừng dựng Kafka và năm microservice sớm. Nhưng có <strong>một rào chắn bắt buộc phải làm ngay từ VPS đầu tiên</strong>: nhớ lại sự cố thật ngày <strong>10/10/2026</strong> của <code>cuongthai.com</code>, khi một lượt chạy test/dev ở máy cá nhân đã gửi <strong>email báo cáo THẬT</strong> ra ngoài tới các địa chỉ giả và gây hàng chục thư bị trả về (cùng 98 tệp rác test lọt lên bucket R2 thật). Cách sửa dứt điểm là cơ chế <strong>hộp cát môi trường (environment sandbox)</strong> tự bật khi không phải production (test thì bắt buộc), chặn mọi thư đi ra vào hộp thư giả nội bộ để không bao giờ làm bẩn uy tín tên miền.</p></div>

<h3>2. Số liệu trước: lưu lượng đa kênh, bẫy đốt tiền SMS và cú sốc Thundering Herd lúc 07:00 sáng</h3>

<p>Trước khi vẽ bất kỳ hàng đợi nào, hãy đưa mọi giả định vào mã nguồn để nhìn thấy rõ con số. Kế thừa quy mô <strong>CampusPulse</strong> từ Bài 6.1–6.3 (<code>10M DAU</code>, <code>30M</code> tài khoản đăng ký, <code>12</code> sự kiện kích thông báo thô/DAU/ngày = <strong><code>120 triệu</code> sự kiện thô/ngày</strong>, trung bình <code>1.389 ev/s</code>, đỉnh <code>5×</code> = <code>6.944 ev/s</code>, đột biến <code>10×</code> lúc công bố lịch thi = <code>13.889 ev/s</code>), Demo 1 (<code>chay/sysd-6-4-thong-bao/01-uoc-luong-va-chi-phi-thong-bao.mjs</code>) đối chiếu kiến trúc bắn ngây thơ với kiến trúc tối ưu có gom lô, chặn chéo kênh khi đang online và kỷ luật dùng SMS:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-6-4-thong-bao/01-uoc-luong-va-chi-phi-thong-bao.mjs (trich: mo hinh luu luong &amp; Thundering Herd)</span>
const COALESCE_RATIO = Number(process.env.COALESCE_RATIO ?? 0.22);      <span class="tok-comment">// P2: giu 22% (gom 78% luot like/cmt)</span>
const ONLINE_SUPPRESS = Number(process.env.ONLINE_SUPPRESS ?? 0.30);    <span class="tok-comment">// Bo qua Push/Email khi dang mo app</span>
const OPT_OUT_MARKETING = Number(process.env.OPT_OUT_MARKETING ?? 0.40);
const QUIET_SHARE = Number(process.env.QUIET_SHARE ?? 0.35);            <span class="tok-comment">// 35% P2 Push + P3 Email roi vao 22:00-07:00</span>
const JITTER_WINDOW_S = Number(process.env.JITTER_WINDOW_S ?? 1800);    <span class="tok-comment">// Rai deu 30 phut luc 07:00</span>

const deferredOvernight = (optP2Push + optP3Email) * QUIET_SHARE;
const burstNoJitter10s = deferredOvernight / 10;                        <span class="tok-comment">// Xa het trong 10s luc 07:00:00</span>
const burstWithJitter = deferredOvernight / JITTER_WINDOW_S;            <span class="tok-comment">// Rai deu co jitter tat dinh</span></code></pre>

<p>Kết quả tính toán mô hình chạy thật trên máy soạn (macOS arm64, Node v26.8.1 — lưu ý mọi tỉ lệ và đơn giá dưới đây là <strong>tham số giả định đầu vào tường minh</strong>, không phải số đo thực nghiệm cố định của ngành):</p>

<div class="out">=== PHAN A: LUU LUONG SU KIEN &amp; HIEU QUA GOM LO + CHAN CHEO KENH ===
Gia dinh: DAU = 10,000,000 | Dang ky = 30,000,000 | Su kien tho = 12/DAU/ngay
Tong su kien kich thong bao tho/ngay: 120,000,000 (TB 1,389 ev/s | Dinh 5x = 6,944 ev/s | Dot bien 10x = 13,889 ev/s)
Gom lo P2 giu 22% (giam 78%) | Chan Push/Email khi dang online: 30% | Opt-out P3: 40%

Kenh gui            | Ngay tho (/ngay)   | Toi uu (/ngay)     | Giam tai  | QPS dinh 5x (Toi uu)
--------------------+--------------------+--------------------+-----------+---------------------
In-App (DB+WS)      |        120,000,000 |         40,230,000 |     66.5% |          2,328 msg/s
Mobile Push         |        111,000,000 |         22,771,200 |     79.5% |          1,318 msg/s
Email (SES/SMTP)    |         50,100,000 |          8,927,400 |     82.2% |            517 msg/s
SMS (OTP/Du phong)  |          3,480,000 |            120,000 |     96.6% |              7 msg/s
TONG LUOT GIAO      |        284,580,000 |         72,048,600 |     74.7% |          4,169 msg/s

=== PHAN B: UOC LUONG CHI PHI HANG THANG (30 NGAY - GIA DINH MINH HOA) ===
Don gia gia dinh: Email $0.10/1,000 thu | SMS $0.045/tin (~450x Email) | Push APNs/FCM $0 | Worker $120/node
Hang muc chi phi            | Kien truc ngay tho | Kien truc toi uu | Ghi chu
----------------------------+--------------------+------------------+---------------------------------------
Ha tang Worker (42 vs 11 N) |             $5,040 |           $1,320 | Dinh 5x + 1.5x headroom
Phi gui Push (APNs/FCM)     |                 $0 |               $0 | Mien phi giao thuc gui, chi ton worker
Phi nha cung cap Email      |           $150,300 |          $26,782 | Bo email le cho like -&gt; giam manh
Cong In-App + Push + Email  |           $155,340 |          $28,102 | Re hon 5.5x (chua tinh SMS)
Phi nha cung cap SMS        |         $4,698,000 |         $162,000 | Chi dung SMS lam du phong 10% P0
TONG CHI PHI (CO SMS)/THANG |         $4,853,340 |         $190,102 | Re hon 25.5x (tranh bay dot tien SMS!)

=== PHAN C: CU SOC 07:00 AM KHI KET THUC GIO YEN LANG (THUNDERING HERD) ===
Gia dinh: 35% P2 Push + P3 Digest Email roi vao 22:00-07:00 (cung mui gio VN)
Tong thong bao bi hoan qua dem can xa luc 07:00: 3,467,520 thong bao
  - QPS trung binh binh thuong (Push+Email):               367 msg/s
  - Khong jitter (xa trong 10s luc 07:00:00):          346,752 msg/s (gap 945x TB -&gt; vo han muc 429!)
  - Co jitter rai deu trong 1800s (30 phut):          1,926 msg/s (giam 180x ap luc!)

=== PHAN D: DUNG LUONG LUU TRU POSTGRESQL (INBOX + DELIVERIES) &amp; RAM REDIS ===
In-App Inbox (~320 B/dong da gom lo, ~40,230,000 dong/ngay):
  - Luu nong 90 ngay (partition theo thang):                  1079.1 GiB (~1.05 TiB)
  - Luu 1 nam (neu khong drop partition / archive sang R2):   4.27 TiB
Delivery Audit Log (~180 B/dong, ~72,048,600 dong/ngay ~ 2.16 ty dong/thang):
  - Luu nong 30 ngay (partition theo ngay/thang):             362.3 GiB (~0.35 TiB)
  - Luu nong 90 ngay (truoc khi drop partition -&gt; R2 lanh):   1087.0 GiB (~1.06 TiB)
Redis RAM (primary headroom gia dinh 2.5x cho phan manh + fork/COW; replica HA la node rieng):
  - Cache tuy chon &amp; mui gio 10M DAU (~260 B/user):           2.42 GiB
  - Khoa khu trung 24h (~110 B/khoa):                         7.38 GiB
  =&gt; Tong RAM Redis tho = 9.80 GiB | Primary du phong 2.5x = 24.51 GiB (1 primary 32 GiB + 1 replica 32 GiB)</div>

<div class="callout warn"><p><strong>Cách đọc bảng số liệu — Số nào là tham số bạn tự đặt, số nào là kết quả tính ra:</strong> Đừng nhầm các tỉ lệ trên là hằng số đo đạc cố định. Chúng là <strong>kết quả tính ra</strong> từ bộ giả định bạn nạp vào Demo 1:</p>
<ul>
  <li><strong>Tham số ĐẦU VÀO bạn tự đặt (hoặc đo trên sản phẩm của mình):</strong> <code>COALESCE_RATIO=0,22</code> (gom 78% tương tác P2), <code>ONLINE_SUPPRESS=0,30</code>, <code>OPT_OUT_MARKETING=0,40</code>, tỉ lệ nén digest P3 <code>0,25</code>, <code>QUIET_SHARE=0,35</code>, giả định xả không jitter trong <strong>10 giây</strong> lúc <code>07:00:00</code>, hai kịch bản chính sách SMS khác nhau (ngây thơ: 100% P0 + 10% P1 so với tối ưu: 10% P0 dự phòng), đơn giá (<code>$0,10/1k</code> email, <code>$0,045/SMS</code>) và hệ số dự phòng primary Redis <code>2,5×</code>.</li>
  <li><strong>Kết quả TÍNH RA từ các tham số đó:</strong> giảm <code>74,7%</code> lượt giao, rẻ hơn <code>5,5×</code> (chưa tính SMS), rẻ hơn <code>25,5×</code> (có tính SMS — thực chất là so hai chính sách SMS khác nhau), và đỉnh <code>346.752 msg/s</code> (<code>945×</code>). <strong>Đổi <code>COALESCE_RATIO</code> (vd từ <code>0,22</code> sang <code>0,50</code>) là mọi con số kết quả đổi theo ngay</strong> — hãy coi Demo 1 là bảng tính độ nhạy để tự thử (xem Bài tập 1 cuối bài).</li>
</ul></div>

<p>Khi đã tách bạch giả định với kết quả, bốn đòn bẩy kiến trúc hiện lên rất rõ:</p>
<ul>
  <li><strong>Mức tiết kiệm kiến trúc KHÔNG tính SMS (<code>5,5×</code>: <code>$155.340 → $28.102/tháng</code>):</strong> Với các tỉ lệ giả định trên, gom lô sự kiện xã hội (giảm <code>78%</code> tải P2), chặn Push/Email khi người dùng đang mở app (<code>30%</code>) và bỏ email lẻ cho từng like cắt <strong><code>74,7%</code></strong> tổng lượt giao (<code>284,6 triệu → 72,0 triệu/ngày</code>) — giảm <code>5,5×</code> chi phí Worker + Email đồng thời chống chứng mệt mỏi thông báo.</li>
  <li><strong>Mức tiết kiệm do chính sách SMS (<code>25,5×</code> tổng cộng: <code>$4.853.340 → $190.102/tháng</code>):</strong> Cần tách riêng con số này khỏi <code>5,5×</code> ở trên — mức <code>25,5×</code> so sánh hai <em>chính sách dùng SMS khác nhau</em> ở đơn giá giả định SMS đắt gấp <code>~450×</code> email! Bắn SMS cho 100% P0 cộng 10% P1 đốt <code>$4,70 triệu/tháng</code>; chuyển 2FA sang Authenticator/Passkey/Push và giữ SMS cho 10% dự phòng P0 kéo hoá đơn SMS về <code>$162 nghìn/tháng</code>.</li>
  <li><strong>Cú sốc 07:00 sáng (Quiet-Hours Thundering Herd):</strong> Với sản phẩm tập trung một múi giờ như Việt Nam (<code>Asia/Ho_Chi_Minh</code>), hàng triệu người thoát Giờ yên lặng cùng lúc đúng <code>07:00:00</code>. Nếu giả định toàn bộ <code>3,47 triệu</code> thông báo dồn qua đêm bị xả trong 10 giây, lưu lượng vọt lên <strong><code>346.752 msg/s</code></strong> (<code>945×</code> mức trung bình <code>367 msg/s</code>), lập tức ăn hàng loạt lỗi <code>429 Too Many Requests</code>. Rải thời điểm thức dậy đều trong cửa sổ jitter 30 phút (<code>1.800 giây</code>) hạ đỉnh xả <strong><code>180×</code></strong> về mức an toàn <code>1.926 msg/s</code>.</li>
  <li><strong>Phân vùng CẢ hai bảng lớn &amp; tính đúng RAM dự phòng của Redis:</strong> Không chỉ <code>notifications_inbox</code> (<code>40,2 triệu</code> dòng/ngày, <code>~1,05 TiB</code> cho 90 ngày nóng) mà bảng lớn nhất là <strong><code>notification_deliveries</code></strong> (<code>72,0 triệu</code> dòng/ngày ≈ <strong><code>2,16 tỷ</code> dòng/tháng</strong>, tốn <code>~362 GiB</code> cho 30 ngày nóng hoặc <code>~1,06 TiB</code> cho 90 ngày nóng) cũng BẮT BUỘC phải chia phân vùng theo ngày/tháng để <code>DROP TABLE</code> phân vùng cũ trong vài mili-giây sau khi đẩy nhật ký audit lạnh sang R2. Với Redis, dữ liệu thô là <code>9,80 GiB</code>; nhân hệ số dự phòng primary giả định <code>2,5×</code> (khoảng <code>~1,3×</code> phân mảnh bộ nhớ + bộ đệm fork/copy-on-write khi snapshot) ra <code>24,51 GiB</code> trên primary — cấp hạ tầng là <strong>một primary 32 GiB + một replica HA 32 GiB</strong> (replica HA chạy trên máy riêng, không nhân đôi RAM của primary).</li>
</ul>

<h3>3. Mô hình dữ liệu, tuỳ chọn người dùng, khử trùng 3 lớp và giờ yên lặng theo múi giờ IANA</h3>

<p>Thực chất, hệ thông báo production là một <strong>bộ định tuyến chính sách tất định (deterministic policy router)</strong> chạy trên sáu bảng lõi (kèm một tầng cache Redis mỏng). Dưới đây là lược đồ PostgreSQL tham chiếu <em>(đoạn DDL này chỉ minh hoạ thiết kế PostgreSQL, không chạy trực tiếp trên máy chủ PostgreSQL thật trong bài; Demo 2 chạy logic định tuyến, lease có trạng thái và danh sách chặn trên <code>node:sqlite</code> không phân vùng nên dùng trực tiếp <code>UNIQUE(dedup_key)</code> và <code>UNIQUE(user_id, coalesce_key)</code>, còn PostgreSQL có phân vùng cần bảng khoá riêng và unique index kèm cột phân vùng như bên dưới)</em>:</p>

<pre><code class="language-sql"><span class="tok-comment">-- Luoc do PostgreSQL minh hoa (phan vung inbox &amp; audit + bang khoa dedup khong phan vung)</span>
CREATE TABLE notification_preferences (
  user_id          UUID NOT NULL,
  category         TEXT NOT NULL,          <span class="tok-comment">-- 'security_otp' | 'booking' | 'social_like' | 'marketing'</span>
  in_app_enabled   BOOLEAN NOT NULL DEFAULT TRUE,
  push_enabled     BOOLEAN NOT NULL DEFAULT TRUE,
  email_enabled    BOOLEAN NOT NULL DEFAULT TRUE,
  digest_freq      TEXT NOT NULL DEFAULT 'instant'
                   CHECK (digest_freq IN ('instant', 'hourly', 'daily', 'off')),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, category)
);

CREATE TABLE user_notification_settings (
  user_id          UUID PRIMARY KEY,
  timezone         TEXT NOT NULL DEFAULT 'Asia/Ho_Chi_Minh', <span class="tok-comment">-- Ten mui gio IANA, TUYET DOI khong luu offset co dinh!</span>
  quiet_start_min  SMALLINT NOT NULL DEFAULT 1320 CHECK (quiet_start_min BETWEEN 0 AND 1439),
  quiet_end_min    SMALLINT NOT NULL DEFAULT 420  CHECK (quiet_end_min BETWEEN 0 AND 1439),
  unread_count     INTEGER NOT NULL DEFAULT 0 CHECK (unread_count &gt;= 0), <span class="tok-comment">-- Bo dem chua doc phi chuan hoa O(1)</span>
  last_read_all_at TIMESTAMPTZ             <span class="tok-comment">-- "Danh dau tat ca da doc" chi reset unread_count=0 + cap nhat moc gio</span>
);

CREATE TABLE user_devices (
  device_token     TEXT PRIMARY KEY,       <span class="tok-comment">-- Upsert qua POST /v1/devices; 1 user co the co nhieu thiet bi ACTIVE</span>
  user_id          UUID NOT NULL,
  platform         TEXT NOT NULL CHECK (platform IN ('ios', 'android', 'web')),
  app_version      TEXT,
  status           TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'REVOKED')),
  last_seen_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  revoked_reason   TEXT
);
CREATE INDEX idx_devices_user_active ON user_devices (user_id) WHERE status = 'ACTIVE';

CREATE TABLE notifications_inbox (
  id               UUID NOT NULL,          <span class="tok-comment">-- UUIDv7 (Bai 3.5) de phan trang cursor theo thoi gian</span>
  user_id          UUID NOT NULL,
  coalesce_key     TEXT,                   <span class="tok-comment">-- vd 'like:post_1004' (NULL cho tin khong gom lo)</span>
  category         TEXT NOT NULL,
  payload          JSONB NOT NULL,         <span class="tok-comment">-- bien template ngan + ten tac gia, KHONG luu OTP/PII tho</span>
  read_at          TIMESTAMPTZ,
  created_at       TIMESTAMPTZ NOT NULL,   <span class="tok-comment">-- Moc gio tat dinh theo bucket (KHONG dung now()!) de UPSERT trung dung phan vung</span>
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, created_at, id)
) PARTITION BY RANGE (created_at);         <span class="tok-comment">-- Giu nong 90 ngay trong PG, sau do DROP partition + day sang R2</span>
CREATE UNIQUE INDEX uq_inbox_coalesce
  ON notifications_inbox (user_id, coalesce_key, created_at)
  WHERE coalesce_key IS NOT NULL;          <span class="tok-comment">-- Kem cot phan vung created_at; like den muon truyen cung created_at cua bucket</span>

CREATE TABLE delivery_dedup_locks (
  dedup_key        TEXT PRIMARY KEY,       <span class="tok-comment">-- Bang khoa khong phan vung: UNIQUE(dedup_key) that, TTL 24-72h</span>
  status           TEXT NOT NULL CHECK (status IN ('QUEUED', 'SENT', 'DEFERRED', 'SUPPRESSED')),
  lease_until      TIMESTAMPTZ,            <span class="tok-comment">-- Lease ngan (30-60s) khi QUEUED; het lease -> worker khac claim lai</span>
  expires_at       TIMESTAMPTZ NOT NULL    <span class="tok-comment">-- Don dep sau 24-72h (ghep Redis SET NX PX &lt;lease&gt; tren duong nong)</span>
);
CREATE INDEX idx_dedup_locks_expires ON delivery_dedup_locks (expires_at);

CREATE TABLE notification_deliveries (
  id               BIGSERIAL NOT NULL,
  dedup_key        TEXT NOT NULL,          <span class="tok-comment">-- Chi de doi chieu audit (KHONG dat UNIQUE voi now() tren bang phan vung!)</span>
  user_id          UUID NOT NULL,
  channel          TEXT NOT NULL,
  priority         TEXT NOT NULL,
  status           TEXT NOT NULL CHECK (status IN ('QUEUED', 'SENT', 'DEFERRED', 'SUPPRESSED', 'FAILED_DLQ')),
  template_id      TEXT NOT NULL,          <span class="tok-comment">-- Bang giao tin chi luu template_id + payload_hash, KHONG luu ma OTP!</span>
  payload_hash     TEXT NOT NULL,
  provider_msg_id  TEXT,
  deliver_at       TIMESTAMPTZ NOT NULL,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (id, created_at)
) PARTITION BY RANGE (created_at);         <span class="tok-comment">-- ~2.16 ty dong/thang -> bang audit chi ghi them, nong 30-90d -> DROP + R2 lanh</span>

CREATE TABLE email_suppression (
  email_lower      TEXT PRIMARY KEY,
  scope            TEXT NOT NULL CHECK (scope IN ('ALL', 'MARKETING')),
  reason           TEXT NOT NULL CHECK (reason IN ('HARD_BOUNCE_PERMANENT', 'SPAM_COMPLAINT', 'MARKETING_UNSUB')),
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);                                         <span class="tok-comment">-- Hard bounce 5.1.1 -> ALL; Huy ban tin / Spam complaint -> CHI MARKETING!</span></code></pre>

<div class="callout warn"><p><strong>Bẫy ràng buộc <code>UNIQUE</code> trên bảng phân vùng PostgreSQL (vì sao <code>UNIQUE (dedup_key, created_at)</code> vô tác dụng):</strong> PostgreSQL bắt buộc mọi chỉ mục <code>UNIQUE</code> trên bảng phân vùng phải chứa cột phân vùng. Nếu bạn đặt <code>UNIQUE (dedup_key, created_at)</code> trên <code>notification_deliveries</code> trong khi <code>created_at</code> mặc định là <code>now()</code>, mỗi lần <code>INSERT</code> thử lại lại có một mốc thời gian micro-giây khác nhau nên ràng buộc này <strong>không bao giờ va chạm và hoàn toàn không khử trùng được</strong>! Trên PostgreSQL production, phải chọn một trong hai cách thật: <strong>(a)</strong> đặt cột phân vùng <em>tất định</em> theo thời điểm sự kiện gốc (hoặc dùng cột <code>bucket_day</code> trong <code>UNIQUE (dedup_key, bucket_day)</code>); hoặc <strong>(b)</strong> tách riêng một <strong>bảng khoá dedup không phân vùng</strong> <code>delivery_dedup_locks</code> với <code>PRIMARY KEY (dedup_key)</code> thật và TTL 24–72 giờ (như DDL ở trên) — khi đó chặn trùng thật nằm ở Redis <code>SET NX PX &lt;lease&gt;</code> hoặc bảng khoá này, còn bảng phân vùng <code>notification_deliveries</code> chỉ dùng làm nhật ký audit. Tương tự, lệnh <code>UPSERT</code> theo <code>coalesce_key</code> trên bảng phân vùng <code>notifications_inbox</code> bắt buộc cần unique index chứa cột phân vùng — <code>uq_inbox_coalesce (user_id, coalesce_key, created_at)</code> — với <code>created_at</code> cố định tất định theo bucket gom lô thay vì <code>now()</code>. (Demo 2 bên dưới chạy trên SQLite không phân vùng nên dùng trực tiếp được <code>dedup_key UNIQUE</code> và <code>UNIQUE (user_id, coalesce_key)</code>.)</p></div>

<p>Hãy theo dõi đường đi 6 bước của một sự kiện thông báo trước khi bất kỳ lời gọi API ra bên ngoài nào được phép thực thi:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Khử trùng gắn trạng thái + Lease ngắn</span><span class="lz-d">Tuyệt đối không đặt khoá &quot;đã gửi&quot; 24h trước khi gọi nhà cung cấp — nếu worker chết giữa chừng, lần retry sẽ bị chặn là trùng và làm mất OTP vĩnh viễn! Hãy claim <code>QUEUED</code> kèm lease ngắn (30–60 giây) trên Redis (<code>SET NX PX &lt;lease&gt;</code>) hoặc bảng khoá không phân vùng <code>delivery_dedup_locks</code>, chỉ chặn khi đã <code>SENT</code> (hoặc lease còn hạn), cho phép claim lại khi lease hết, và chỉ chuyển <code>SENT</code> (+ TTL 24–72h) sau khi nhà cung cấp trả 200 OK đồng thời ghi nhật ký audit vào bảng phân vùng <code>notification_deliveries</code>. Ở ranh giới nhà cung cấp ngoài, cam kết giao tin vẫn là <strong>at-least-once</strong> trừ khi đối tác hỗ trợ idempotency key.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Ma trận Tuỳ chọn &amp; Chặn tách theo Luồng</span><span class="lz-d">Tra <code>(user, category, channel)</code>. Tin bảo mật <code>P0</code> vượt mọi nút tắt xã hội/marketing. Email tra <code>email_suppression</code> <strong>tách theo luồng</strong>: Hard Bounce vĩnh viễn (<code>550 5.1.1</code>) chặn <code>ALL</code>, còn <code>MARKETING_UNSUB</code> / <code>SPAM_COMPLAINT</code> chỉ chặn luồng <code>MARKETING</code> (tuyệt đối không chặn OTP hay đặt lại mật khẩu!).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Chặn chéo kênh khi đang Online</span><span class="lz-d">Kiểm khoá trạng thái trong Redis <code>presence:{uid}</code> (TTL 30–60 giây từ heartbeat WebSocket). Nếu người dùng đang mở app xem trực tiếp, giao In-App ngay và bỏ qua Push/Email dư thừa cho <strong><code>P2</code></strong> (đúng như trong Demo 2); còn với <strong><code>P1</code></strong> thì tuỳ chính sách sản phẩm (vd xác nhận đặt phòng lab vẫn cần gửi email làm biên nhận).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Gom lô có trạng thái &amp; Bản tin tổng hợp</span><span class="lz-d">Với sự kiện xã hội <code>P2</code>, dồn vào xô Redis Hash/Set theo khoá <code>(user, post, type)</code> neo theo sự kiện đầu tiên + job xả trễ có <code>max-wait</code>; dồn <code>P3</code> vào bảng bản tin tổng hợp theo giờ/ngày.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Giờ yên lặng + Jitter tất định</span><span class="lz-d">Đổi giờ UTC sang múi giờ IANA của người dùng (xử lý khung qua đêm <code>22:00 → 07:00</code>). Vẫn ghi In-App yên lặng; hoãn Push/Email ngoài <code>P0</code> sang <code>07:00 + hash(uid) % 1800s</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 6</span><span class="lz-t">Đẩy hàng đợi ưu tiên &amp; Render an toàn</span><span class="lz-d">Chỉ nhét ID + biến JSON nhỏ vào hàng đợi riêng của kênh; worker điền mẫu chữ trong RAM, chỉ gửi mã OTP thô qua Email/SMS (Push/In-App mang nội dung trung tính) và chỉ ghi <code>template_id</code> + <code>payload_hash</code> vào bảng giao tin.</span></div>
</div>

<h4>Vì sao một hệ thống cần đủ cả 3 lớp khử trùng?</h4>
<p>Khi đi phỏng vấn, ứng viên thường chỉ nhắc đúng một lớp khử trùng. Hệ thống thật phải có <strong>cả ba</strong> vì mỗi lớp trị một căn bệnh hoàn toàn khác nhau:</p>
<ol>
  <li><strong>Lớp 1 — Khử trùng truyền tải gắn trạng thái (<code>dedup_key</code> + lease):</strong> Chống cơ chế phát lại <em>at-least-once</em> từ broker/relay (<a href="/courses/api-design/learn?lessonSlug=api-5-1-idempotency">API Design — 5.1 Idempotency</a>) mà không làm mất OTP khi worker chết giữa chừng: claim <code>QUEUED</code> kèm lease ngắn qua Redis <code>SET NX PX &lt;lease&gt;</code> hoặc bảng khoá không phân vùng <code>delivery_dedup_locks</code> (<code>UNIQUE(dedup_key)</code>, TTL 24–72h — không bao giờ dùng <code>UNIQUE(dedup_key, created_at)</code> với <code>now()</code> trên bảng phân vùng vì không thể chặn trùng!), chỉ chuyển <code>SENT</code> sau khi nhà cung cấp xác nhận, và ghi lịch sử vào bảng phân vùng <code>notification_deliveries</code> chỉ để audit.</li>
  <li><strong>Lớp 2 — Gom lô theo ngữ nghĩa (Semantic Coalescing / Batching):</strong> Chống <em>nhiều sự kiện hợp lệ khác nhau</em> nhưng quá ồn nếu bắn lẻ (12 bạn học khác nhau thích Bài <code>#1004</code> là 12 <code>event_id</code> hoàn toàn khác nhau — Lớp 1 sẽ cho cả 12 đi qua, chỉ có xô gom lô có trạng thái mới nén được thành 1 tin duy nhất!).</li>
  <li><strong>Lớp 3 — Chặn chéo kênh (Cross-Channel Suppression):</strong> Chống <em>dư thừa giữa các kênh</em>: Cường đang mở app LabFlow nhìn thẳng vào màn hình mà điện thoại vẫn rung Push rồi 5 giây sau Gmail lại báo tin nhắn mới cho lượt like là trải nghiệm tệ khiến người dùng tắt sạch thông báo.</li>
</ol>

<h4>Cơ chế gom lô có trạng thái ngoài đời thật (xử lý ranh giới cửa sổ &amp; like đến muộn)</h4>
<p>Một hàm <code>groupBy</code> trên mảng dùng cửa sổ đồng hồ cố định (<code>Math.floor(ts / 5 phút)</code>) vướng hai lỗ hổng lớn: (1) đợt like vắt qua mốc <code>16:14:55 → 16:15:05</code> bị cắt đôi thành <strong>2</strong> thông báo riêng; (2) không trả lời được sự kiện đang chờ nằm ở đâu giữa nhiều máy chủ và phải xử lý thế nào khi lượt like thứ 13 đến sau khi đã xả. Ngoài production, gom lô chạy bằng xô Redis + job xả trễ + upsert hộp thư:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1. Mở xô</span><span class="lz-t">Lần đầu tạo Redis Hash + 1 Job trễ</span><span class="lz-d">Khi like #1 tới khoá <code>coalesce:{uid}:{post}:like</code>, tạo Redis Hash/Set (danh sách người thích + <code>first_ts</code> + TTL an toàn) và đặt đúng <strong>một</strong> job xả trễ sau <code>5 phút</code> (chặn trần bằng <code>max-wait</code> để bài viral liên tục vẫn xả đúng hạn chứ không dời vô tận).</span></div>
  <div class="lz-step"><span class="lz-k">2. Cộng dồn</span><span class="lz-t">Các like sau chỉ cộng vào xô</span><span class="lz-d">Các lượt like #2..#12 chỉ <code>SADD</code> / <code>HINCRBY</code> vào xô Redis sẵn có, <strong>không tạo thêm job trễ</strong>. Vì cửa sổ neo theo <code>first_ts</code> chứ không chia theo ranh giới đồng hồ cố định, đợt like vắt qua <code>16:15:00</code> vẫn nằm gọn trong 1 xô.</span></div>
  <div class="lz-step"><span class="lz-k">3. Xả xô</span><span class="lz-t">Pop nguyên tử + Upsert Inbox + 1 Push</span><span class="lz-d">Khi job trễ nổ (hoặc chạm trần <code>max-wait</code>), đổi tên/lấy xô nguyên tử trong Redis, <code>UPSERT</code> dòng <code>notifications_inbox</code> theo <code>(user_id, coalesce_key, created_at)</code> với <code>created_at</code> cố định theo bucket, rồi bắn tối đa 1 Push gộp.</span></div>
  <div class="lz-step"><span class="lz-k">4. Like #13 đến muộn</span><span class="lz-t">Cập nhật dòng cũ, không bắn Push mới</span><span class="lz-d">Nếu like thứ 13 tới sau khi đã xả, chỉ cần <code>UPSERT</code> cập nhật đè dòng hộp thư cũ (<em>&quot;An, Bình và 11 người khác đã thích bài #1004&quot;</em>) một cách yên lặng thay vì bắn thêm Push (kèm thời gian nghỉ, vd tối đa 1 Push/giờ cho mỗi bài).</span></div>
</div>

<h4>Giải bài toán đếm chưa đọc nóng, vòng đời device token (POST /v1/devices) và đồng bộ đã đọc nhiều thiết bị</h4>
<ul>
  <li><strong>Bộ đếm chưa đọc phi chuẩn hoá (không chạy <code>SELECT COUNT(*)</code> nóng):</strong> Đừng bao giờ chạy <code>SELECT COUNT(*) FROM notifications_inbox WHERE user_id=? AND read_at IS NULL</code> mỗi lần mở trang. Hãy duy trì bộ đếm <code>O(1)</code> trong Redis (<code>INCR unread:{uid}</code> khi có dòng mới, <code>DECR</code> khi đọc 1 tin) sao lưu bởi cột <code>unread_count</code> + <code>last_read_all_at</code> trên <code>user_notification_settings</code>. Khi người dùng bấm <em>&quot;Đánh dấu tất cả đã đọc&quot;</em>, chỉ cần reset <code>unread_count = 0</code> và cập nhật <code>last_read_all_at = now()</code> trên đúng 1 dòng thay vì chạy <code>UPDATE</code> hàng nghìn dòng lịch sử!</li>
  <li><strong>Vòng đời device token (nhiều thiết bị mỗi người dùng):</strong> Một sinh viên dùng LabFlow đồng thời trên iPhone, iPad và trình duyệt Web — mỗi người dùng sở hữu <code>0..N</code> dòng <code>ACTIVE</code> trong <code>user_devices</code>. Khi mở app hoặc khi FCM/APNs làm mới (rotate) token, client gọi API idempotent <code>POST /v1/devices</code> (<code>UPSERT</code> theo <code>device_token</code>, gán độc quyền lại <code>user_id</code> cho tài khoản hiện tại và cập nhật <code>last_seen_at</code>). Khi đăng xuất thì gọi <code>DELETE /v1/devices/:token</code>; job nền dọn token im lặng quá 60–90 ngày, còn worker thu hồi ngay token chết vĩnh viễn (Mục 4).</li>
  <li><strong>Đồng bộ trạng thái đã đọc giữa nhiều thiết bị:</strong> Khi người dùng mở đọc một thông báo (hoặc bấm <em>&quot;Đánh dấu tất cả đã đọc&quot;</em>) trên thiết bị A, backend hạ <code>unread_count</code> và phát sự kiện đồng bộ con trỏ đã đọc tới các thiết bị đang mở kết nối qua WebSocket. Trên di động, <code>apns-collapse-id</code> (và <code>collapse_key</code> trên Android) chỉ giúp các push mới cùng bài thay thế nhau khi gửi tới — nó <strong>không xoá được</strong> thông báo đã hiện trên thiết bị B. Thay vào đó, backend gửi <strong>push nền (background/silent push) ở mức best-effort</strong> để app gọi API xoá thông báo đã hiện (như <code>removeDeliveredNotifications</code> trên iOS) và đặt lại badge (nhưng cần nhớ silent push chỉ là best-effort đúng như Mục 5 đã nêu, còn badge cũng sẽ cập nhật lại khi có push kế tiếp). Nguồn sự thật vẫn là <code>unread_count</code> trên server, khi người dùng mở app trên thiết bị B thì đồng bộ lại — xem cơ chế đồng bộ con trỏ nhiều thiết bị chi tiết ở <a href="/courses/system-design/learn?lessonSlug=sysd-7-2-thu-tu">Bài 7.2</a>.</li>
</ul>

<p>Demo 2 (<code>chay/sysd-6-4-thong-bao/02-tuy-chon-khu-trung-gio-yen-lang.mjs</code>) chạy toàn bộ bộ định tuyến này trên <code>node:sqlite</code> thật: gom lô neo theo sự kiện đầu vắt qua ranh giới <code>16:15:00</code> + like #13 đến muộn upsert inbox, khử trùng gắn trạng thái + claim lại lease hết hạn của worker chết cho email OTP, tuyệt đối không ghi mã OTP thô ra Push/In-App hay <code>notification_deliveries</code>, <code>email_suppression</code> tách theo luồng (<code>MARKETING_UNSUB</code> chỉ chặn bản tin P3, vẫn giao email đặt phòng P1 vs <code>HARD_BOUNCE_PERMANENT</code> chặn mọi luồng) và Giờ yên lặng theo múi giờ IANA kèm jitter tất định:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-6-4-thong-bao/02-tuy-chon-khu-trung-gio-yen-lang.mjs (trich: dedup co lease + chan email theo luong)</span>
const sup = getSuppressed.get(userEmails[evt.userId]);
const isMarketingStream = evt.category === 'marketing' || evt.priority === 'P3';
if (sup &amp;&amp; (sup.scope === 'ALL' || (sup.scope === 'MARKETING' &amp;&amp; isMarketingStream))) {
  decision = 'SUPPRESSED';
  reason = 'EMAIL_SUPPRESS_' + sup.reason; <span class="tok-comment">// Unsub chi chan MARKETING; 5.1.1 chan ALL!</span>
}
<span class="tok-comment">// Dedup gan trang thai: claim lai neu worker truoc chet giua chung (QUEUED &amp; het lease), nguoc lai chan trung</span>
if (existing &amp;&amp; existing.status === 'QUEUED' &amp;&amp; existing.lease_until_ms &lt;= nowMs) {
  reclaimExpiredLease.run(nowMs + LEASE_TTL_MS, dedupKey, nowMs);
  wasReclaimed = true;
} else if (existing) {
  stats.dupBlocked++; continue;
}
<span class="tok-comment">// Chi goi nha cung cap SAU KHI claim lease; chi danh dau SENT sau 200 OK!</span>
const providerRes = mockSendToProvider(channel, dedupKey);
if (providerRes.ok) markSent.run(finalReason, providerRes.providerMsgId, dedupKey);</code></pre>

<p>Output chạy thật trên máy soạn (macOS arm64, Node v26.8.1):</p>

<div class="out">=== PHAN A: BOI CANH THOI GIAN &amp; MUI GIO IANA THAT ===
Moc UTC: 2026-10-15T16:15:00.000Z
  - Asia/Ho_Chi_Minh: 23:15:00 (TRONG gio yen lang 22:00-07:00)
  - America/New_York: 12:15:00 (NGOAI gio yen lang 23:00-07:00, tu dong tinh DST)
Tham so: LIKE_BURST=12 | USER_ACTIVE_ONLINE=1 | QUIET_JITTER_MAX_S=1800

=== PHAN B: GOM LO (FIRST-EVENT WINDOW), LIKE DEN MUON &amp; DEDUP CO LEASE ===
Like tho vao bai #1004 cua u_cuong (vat qua 16:15:00): 12 -&gt; Sau gom lo: 1 thong bao (giam 91.7%)
Noi dung khi xa xo:      &quot;An, Binh va 10 nguoi khac da thich bai #1004&quot;
Sau like thu 13 den muon: &quot;An, Binh va 11 nguoi khac da thich bai #1004&quot; (upsert inbox, 0 Push moi!)
Lease het han cua worker chet duoc claim lai: 1 (evt_otp_901:email khong bi mat!)
Replay trung lap sau khi SENT bi chan: 3 | So dong lo ma OTP tho trong DB audit: 0

=== PHAN C: BANG QUYET DINH DINH TUYEN THUC TE TRONG SQLITE ===
User      | Pri | Category     | Channel | Status     | Template                | Ly do / Thoi diem xa
----------+-----+--------------+---------+------------+-------------------------+-----------------------------------------
u_cuong   | P2  | social_like  | in_app  | SENT       | social_like_grouped_v1  | OK
u_cuong   | P2  | social_like  | push    | SUPPRESSED | social_like_grouped_v1  | ACTIVE_IN_APP_CROSS_SUPPRESS
u_lan     | P2  | social_like  | in_app  | SENT       | comment_new_v1          | OK
u_lan     | P2  | social_like  | push    | DEFERRED   | comment_new_v1          | QUIET_HOURS(+1103s_jitter-&gt;07:18:23)
u_lan     | P0  | security_otp | email   | SENT       | otp_code_email_v1       | P0_BYPASS_QUIET_HOURS+RECLAIMED
u_lan     | P0  | security_otp | in_app  | SENT       | otp_notice_neutral_v1   | OK
u_lan     | P0  | security_otp | push    | SENT       | otp_notice_neutral_v1   | P0_BYPASS_QUIET_HOURS
u_minh    | P2  | social_like  | in_app  | SENT       | social_like_single_v1   | OK
u_minh    | P2  | social_like  | push    | SUPPRESSED | social_like_single_v1   | USER_PREF_OFF
u_minh    | P3  | marketing    | email   | SUPPRESSED | weekly_digest_v1        | EMAIL_SUPPRESS_MARKETING_UNSUB
u_minh    | P1  | booking      | email   | SENT       | booking_approved_v2     | OK
u_bounced | P1  | booking      | in_app  | SENT       | booking_approved_v2     | OK
u_bounced | P1  | booking      | email   | SUPPRESSED | booking_approved_v2     | EMAIL_SUPPRESS_HARD_BOUNCE_PERMANENT

Tong ket SQLite: SENT=8 | DEFERRED=1 | SUPPRESSED=4 | RECLAIMED=1 | DUP_BLOCKED=3</div>

<p>Đọc từng dòng trong bảng SQLite thật trên để thấy mọi rào chắn production ăn khớp với nhau như thế nào:</p>
<ul>
  <li><strong>Gom lô neo theo sự kiện đầu + Like #13 đến muộn + Chặn chéo kênh (<code>u_cuong</code>):</strong> 12 lượt like bắt đầu từ <code>16:14:40Z</code> vắt qua mốc <code>16:15:00Z</code> vẫn nén gọn thành đúng <strong>1</strong> thông báo (giảm <code>91,7%</code>). Vì <code>u_cuong</code> đang mở app, <code>push</code> bị chặn gọn (<code>ACTIVE_IN_APP_CROSS_SUPPRESS</code>). Khi like thứ 13 đến muộn 10 phút sau, hệ thống chỉ upsert dòng cũ trong <code>notifications_inbox</code> thành <em>&quot;An, Binh va 11 nguoi khac da thich bai #1004&quot;</em> với <strong>0</strong> Push mới!</li>
  <li><strong>Claim lại lease + Tách OTP an toàn + Giờ yên lặng (<code>u_lan</code>):</strong> Lúc <code>23:15</code> giờ Việt Nam, bình luận <code>P2</code> ghi yên lặng vào <code>in_app</code>, còn <code>push</code> hoãn sang <strong><code>07:18:23</code></strong> (<code>+1.103 s</code> jitter tất định). Với <code>P0 security_otp</code>, bản ghi email còn kẹt <code>QUEUED</code> với lease hết hạn do worker cũ chết được <strong>claim lại</strong> (<code>RECLAIMED=1</code>, <code>P0_BYPASS_QUIET_HOURS+RECLAIMED</code>) nên không mất OTP! Mã OTP thật CHỈ đi qua <code>email</code> (<code>otp_code_email_v1</code>), còn <code>in_app</code> và <code>push</code> dùng thông báo trung tính (<code>otp_notice_neutral_v1</code>: <em>&quot;Mã đăng nhập mới đã gửi tới email của bạn&quot;</em>), kết quả là <strong><code>0</code></strong> dòng lộ mã OTP trong <code>notification_deliveries</code> — và lượt replay sau khi <code>SENT</code> bị chặn sạch (<code>DUP_BLOCKED=3</code>).</li>
  <li><strong>Chặn email tách theo luồng (<code>u_minh</code>, <code>u_bounced</code>):</strong> <code>u_minh</code> đã huỷ bản tin (<code>scope = 'MARKETING'</code>) nên thư quảng cáo <code>P3</code> bị chặn (<code>EMAIL_SUPPRESS_MARKETING_UNSUB</code>), nhưng email giao dịch duyệt phòng lab <code>P1</code> của anh VẪN giao thành công (<code>SENT</code>)! Ngược lại, <code>u_bounced</code> bị hard bounce vĩnh viễn <code>550 5.1.1</code> (<code>scope = 'ALL'</code>) nên email <code>P1</code> bị chặn trước khi chạm SMTP, trong khi <code>in_app</code> vẫn nhận bình thường.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Lưu độ lệch UTC cố định (<code>-5</code>) thay vì tên múi giờ IANA (<code>America/New_York</code>), và đánh thức toàn bộ người dùng đúng <code>07:00:00</code>.</strong> Lưu độ lệch cố định sẽ sai hai lần mỗi năm vào mùa đổi giờ DST (gửi tin lúc <code>06:00</code> sáng hoặc trễ tới <code>08:00</code>). Kiểm tra <code>start &lt;= now &lt; end</code> mà quên nhánh qua đêm sẽ làm hỏng toàn bộ luật <code>22:00 → 07:00</code>. Và hẹn giờ xả tất cả thư hoãn vào đúng <code>07:00:00</code> sẽ tự tạo một đợt <strong>DDoS nội bộ gấp <code>945×</code></strong> dội thẳng vào worker và nhà cung cấp mỗi sáng! Luôn lưu chuỗi IANA, kiểm kỹ khung qua đêm, dùng thư viện hiểu lịch DST (Temporal / <code>luxon</code>) cho hai đêm đổi giờ, và rải jitter tất định 15–60 phút theo người dùng.</p></div>

<h3>4. Hàng đợi ưu tiên, cô lập kênh (Channel Bulkheads), giới hạn tốc độ và phân loại lỗi nhà cung cấp</h3>

<p>Dù bộ định tuyến ở Mục 3 có chuẩn tới đâu, chỉ một sai lầm về cấu trúc hàng đợi cũng đủ đánh gục cả hệ thống lúc 09:00 sáng. Ba lỗi hàng đợi kinh điển hay giết chết hệ thông báo đa kênh:</p>
<ol>
  <li><strong>Chặn đầu hàng (Head-of-Line / HoL Blocking):</strong> Nhét chung mã OTP <code>P0</code> và bản tin quảng cáo <code>P3</code> vào một hàng đợi FIFO duy nhất khiến chiến dịch 2.000 email khoá cứng toàn bộ OTP phía sau — người dùng chờ vài phút và bỏ cuộc.</li>
  <li><strong>Cạn kiệt nhóm worker dùng chung (Shared Worker Pool Exhaustion):</strong> Kể cả khi bạn đã sắp xếp ưu tiên, việc cho Email và Push <em>dùng chung một nhóm worker</em> vẫn rất nguy hiểm! Khi máy chủ SMTP chậm lại còn <code>400 ms</code>/thư, toàn bộ luồng worker bị kẹt chờ socket SMTP — kéo chết luôn cả kênh Push vốn đang rất khoẻ (<code>5 ms</code>).</li>
  <li><strong>Bỏ đói hàng ưu tiên thấp (Priority Starvation):</strong> Nếu áp ưu tiên cứng tuyệt đối (luôn xả cạn <code>P0 → P1 → P2 → P3</code>), một làn sóng tin đặt phòng <code>P1</code> liên tục buổi sáng có thể đóng băng hoàn toàn bản tin <code>P3</code> ở mức <code>0%</code> hàng giờ liền.</li>
</ol>

<p>Lời giải production kết hợp <strong>Cô lập theo kênh (Channel Bulkheads — tách hẳn hàng đợi và nhóm worker riêng cho từng kênh)</strong> với <strong>Làn ưu tiên có trọng số (Weighted Priority Lanes)</strong> (làn nhanh <code>P0</code> chạy trước tuyệt đối + chia vòng có trọng số <code>P1:P2:P3 = 6:3:1</code> để <code>P3</code> không bao giờ chết đói), đi kèm <strong>Xô token theo nhà cung cấp (Per-Provider Token Bucket</strong> từ <a href="/courses/system-design/learn?lessonSlug=sysd-5-1-thuat-toan">Bài 5.1</a>) để không bao giờ vượt hạn mức gửi của SES/FCM/APNs:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Tách kênh</span><span class="lz-t">Cô lập Bulkhead theo Kênh trước</span><span class="lz-d">Không bao giờ trộn Email, Push, In-App và SMS trong cùng một hàng đợi hay cùng một pool worker. Một nhà cung cấp bị chậm tuyệt đối không kéo lây kênh khác.</span></div>
  <div class="lz-step"><span class="lz-k">Chia làn</span><span class="lz-t">Xếp đầu P0 + Pool riêng P0 + WRR 6:3:1</span><span class="lz-d">Hàng đợi ưu tiên <strong>không ngắt được job đang chạy (non-preemptive)</strong> — nó chỉ xếp lại thứ tự job đang chờ, không cắt ngang cuộc gọi SMTP <code>400 ms</code> đang chạy! Với kênh chậm (như Email), hãy dành hẳn <strong>một pool worker riêng cho P0</strong>, còn <code>P1:P2:P3</code> chia lượt theo tỉ lệ <code>6:3:1</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Điều tiết</span><span class="lz-t">Xô token theo Nhà cung cấp</span><span class="lz-d">Giữ nhịp gọi ra nằm gọn dưới hạn mức đối tác (tốc độ thư/giây của SES, giới hạn burst FCM/APNs) thay vì xả bừa rồi ăn án phạt <code>429</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Tách lỗi</span><span class="lz-t">Theo từng Nhà cung cấp: Vĩnh viễn vs. Tạm thời</span><span class="lz-d">Thu hồi token chết đúng chuẩn từng hãng (APNs <code>410 Unregistered</code> / <code>400 BadDeviceToken</code>; FCM v1 <code>404 UNREGISTERED</code>). Với <code>400 INVALID_ARGUMENT</code> phải kiểm payload trước! Chỉ chặn email <code>ALL</code> khi bounce vĩnh viễn <code>550 5.1.1</code>. Retry <code>429/500/503</code> theo <code>Retry-After</code> → DLQ.</span></div>
</div>

<h4>Bảng phân loại lỗi riêng theo từng nhà cung cấp (TUYỆT ĐỐI không gộp chung 4xx/550!)</h4>
<p>Mã lỗi <code>InvalidRegistration</code> và <code>NotRegistered</code> thuộc API FCM cũ đã bị Google tắt. Trên APNs và FCM HTTP v1 hiện đại, thu hồi token ở MỌI lỗi HTTP <code>400</code> sẽ khiến một bản deploy lỗi payload xoá sạch hàng loạt token đang sống — còn coi mọi mã SMTP <code>550</code> (như <code>550 5.7.1</code> bị chặn chính sách/spam) là hộp thư chết sẽ chặn oan mã OTP của người dùng thật:</p>

<table>
  <thead>
    <tr>
      <th>Nhà cung cấp</th>
      <th>Mã HTTP / SMTP</th>
      <th>Ý nghĩa thật</th>
      <th>Hành động bắt buộc</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Apple APNs</strong></td>
      <td><code>410 Unregistered</code>, <code>400 BadDeviceToken</code></td>
      <td>Đã gỡ app hoặc token sai vĩnh viễn</td>
      <td><strong>Thu hồi token ngay</strong>, <code>0</code> lần retry</td>
    </tr>
    <tr>
      <td><strong>Apple APNs</strong></td>
      <td>Các lỗi <code>400</code> khác (vd <code>PayloadTooLarge</code>, <code>BadTopic</code>)</td>
      <td>Lỗi payload/cấu hình phía gửi — token vẫn có thể đang sống</td>
      <td><strong>Giữ token ACTIVE</strong>; cảnh báo &amp; đẩy DLQ để sửa payload</td>
    </tr>
    <tr>
      <td><strong>Google FCM HTTP v1</strong></td>
      <td><code>404 UNREGISTERED</code></td>
      <td>Đã gỡ app hoặc đăng ký thiết bị hết hiệu lực</td>
      <td><strong>Thu hồi token ngay</strong>, <code>0</code> lần retry</td>
    </tr>
    <tr>
      <td><strong>Google FCM HTTP v1</strong></td>
      <td><code>400 INVALID_ARGUMENT</code></td>
      <td>Sai trường payload HOẶC chuỗi token lỗi định dạng</td>
      <td><strong>Kiểm payload/chi tiết lỗi trước</strong>; KHÔNG thu hồi mù quáng!</td>
    </tr>
    <tr>
      <td><strong>Email (SES / SMTP)</strong></td>
      <td>Hard Bounce vĩnh viễn (<code>550 5.1.1</code> User Unknown)</td>
      <td>Địa chỉ hộp thư không tồn tại vĩnh viễn</td>
      <td>Ghi <code>email_suppression (scope='ALL')</code>, <code>0</code> lần retry</td>
    </tr>
    <tr>
      <td><strong>Email (SES / SMTP)</strong></td>
      <td><code>550 5.7.1</code> (chính sách/spam) hoặc <code>SPAM_COMPLAINT</code> / <code>UNSUB</code></td>
      <td>Bị chặn uy tín hoặc huỷ nhận bản tin — hộp thư vẫn tồn tại!</td>
      <td><code>550 5.7.1</code>: sửa xác thực/uy tín gửi (không chặn vĩnh viễn OTP). Complaint/Unsub: chỉ chặn luồng <code>MARKETING</code></td>
    </tr>
    <tr>
      <td><strong>Mọi nhà cung cấp</strong></td>
      <td><code>429</code>, <code>500</code>, <code>503</code>, timeout mạng</td>
      <td>Quá hạn mức hoặc lỗi tạm thời phía đối tác</td>
      <td><strong>Retry tôn trọng <code>Retry-After</code></strong> + backoff luỹ thừa + jitter → DLQ</td>
    </tr>
  </tbody>
</table>

<p>Demo 3 (<code>chay/sysd-6-4-thong-bao/03-hang-doi-uu-tien-va-co-lap-kenh.mjs</code>) chạy mô phỏng sự kiện rời rạc với <code>2.000</code> email marketing <code>P3</code> đổ xuống ở <code>t = 0</code> trong lúc SMTP chậm (<code>400 ms</code>/thư), thời gian xử lý mock API của Push là <code>5 ms</code> (lưu ý: giao Push thật tới điện thoại tốn <code>0,5–3 s</code> như bảng Mục 1, nên chỉ số cốt lõi cần soi là <strong>thời gian chờ hàng đợi</strong>!), và 25 OTP <code>P0</code> + 60 đặt phòng <code>P1</code> + 150 Push <code>P2</code> đến song song trên 8 worker — so sánh 4 kiến trúc gồm cả <strong>pool worker riêng cho P0 Email</strong>, rồi chạy phân loại lỗi APNs vs FCM HTTP v1 trên <code>node:sqlite</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-6-4-thong-bao/03-hang-doi-uu-tien-va-co-lap-kenh.mjs (trich: phan loai loi theo nha cung cap)</span>
function classifyProviderError(provider, res) {
  if (res.code === 200) return 'OK';
  if (provider === 'apns' &amp;&amp; (res.code === 410 || (res.code === 400 &amp;&amp; res.err === 'BadDeviceToken'))) {
    return 'REVOKE_TOKEN';                                   <span class="tok-comment">// APNs token chet vinh vien -&gt; thu hoi, 0 retry</span>
  }
  if (provider === 'fcm' &amp;&amp; res.code === 404 &amp;&amp; res.err === 'UNREGISTERED') {
    return 'REVOKE_TOKEN';                                   <span class="tok-comment">// FCM HTTP v1 token chet -&gt; thu hoi, 0 retry</span>
  }
  if (res.code === 400) return 'INSPECT_PAYLOAD_DLQ';        <span class="tok-comment">// FCM 400 INVALID_ARGUMENT -&gt; kiem payload TRUOC!</span>
  if (res.code === 429 || res.code === 500 || res.code === 503) return 'RETRY_TRANSIENT'; <span class="tok-comment">// Theo Retry-After</span>
  return 'INSPECT_PAYLOAD_DLQ';
}</code></pre>

<p>Output chạy thật trên máy soạn (macOS arm64, Node v26.8.1):</p>

<div class="out">=== PHAN A: HEAD-OF-LINE BLOCKING, BULKHEAD KENH &amp; POOL RIENG CHO P0 EMAIL ===
Tai mo phong: 2000 Email P3 + 25 OTP P0 (Email+Push) + 60 Booking P1 + 150 Push P2
Mock service time: Email=400 ms (SMTP cham) | Push=5 ms (API mock; giao toi may that 0.5-3s) | Tong worker=8

Kien truc (8 worker)            | P0 Push cho/tong | P0 Email cho/tong | P2 Push cho/tong | P3 xong 5s
--------------------------------+------------------+-------------------+------------------+-----------
1. 1 Hang doi FIFO chung        | 100575/100580 ms |  100570/100970 ms | 100575/100580 ms |     96 thu
2. Strict Priority chung pool   |       365/370 ms |        350/750 ms |     4315/4320 ms |      8 thu
3. Bulkhead (5E+3P) + WRR       |           0/5 ms |        350/750 ms |           0/5 ms |      9 thu
4. Bulkhead + P0 rieng (3+3+2)  |           0/5 ms |          0/400 ms |           0/5 ms |      7 thu

=== PHAN B: PHAN LOAI LOI THEO NHA CUNG CAP (APNs vs FCM HTTP v1) ===
  job_p_1 | fcm_tok_cuong_ok     -&gt; DELIVERED (lan thu 1)
  job_p_2 | apns_tok_lan_stale   -&gt; REVOKED_TOKEN (apns 410 Unregistered, 0 retry)
  job_p_3 | apns_tok_binh_bad    -&gt; REVOKED_TOKEN (apns 400 BadDeviceToken, 0 retry)
  job_p_4 | fcm_tok_hoa_stale    -&gt; REVOKED_TOKEN (fcm 404 UNREGISTERED, 0 retry)
  job_p_5 | fcm_tok_nam_payload  -&gt; PAYLOAD_ERROR_DLQ (fcm 400 INVALID_ARGUMENT -&gt; GIU token ACTIVE, kiem payload!)
  job_p_6 | fcm_tok_minh_503     -&gt; MOVED_TO_DLQ (fcm 503 sau 3 lan, Retry-After=2s)
  job_p_7 | fcm_tok_an_429       -&gt; DELIVERED (lan thu 3)
Trang thai SQLite sau xu ly: ACTIVE tokens=4 | REVOKED tokens=3 | DLQ jobs=2</div>

<p>Soi kỹ từng cặp số <em>chờ hàng đợi / tổng thời gian mô phỏng</em> ở bảng trên:</p>
<ul>
  <li><strong>Một hàng đợi FIFO chung sụp đổ khi gặp chiến dịch lớn:</strong> Ở cấu hình mặc định <code>2.000</code> thư quảng cáo, mọi mã OTP <code>P0</code> phải chờ trong hàng đợi <strong><code>100,6 giây</code></strong> — ngốn mất <strong><code>~56%</code></strong> thời hạn sống 3 phút (<code>180 giây</code>) của mã OTP trước khi kịp tới tay người dùng; chỉ đặt <code>MARKETING_BULK=5000</code> (giữ email <code>400 ms</code>) đã đẩy chờ FIFO lên <strong><code>250,6 s</code></strong>, hoặc cộng thêm <code>EMAIL_LATENCY_MS=600</code> (như Bài tập 3) vọt lên <strong><code>377,6 s</code></strong> — cả hai đều vượt TTL <code>180 s</code> và làm hết hạn gần như toàn bộ mã OTP ngay trên đường đi!</li>
  <li><strong>Ưu tiên cứng nhưng chung pool worker vẫn lây bệnh chéo kênh:</strong> Các cuộc gọi SMTP chậm <code>400 ms</code> chiếm kín cả 8 worker dùng chung, đẩy thời gian chờ hàng đợi của <code>P0 Push</code> lên <strong><code>365 ms</code></strong> (<code>370 ms</code> tổng) và <code>P2 Push</code> lên <strong><code>4.315 ms</code></strong>, đồng thời bỏ đói hoàn toàn <code>P3</code> sau 8 thư lọt vào ở <code>t = 0</code>.</li>
  <li><strong>Cô lập kênh Bulkhead (5 Email + 3 Push) + WRR <code>6:3:1</code> đưa thời gian chờ Push về <code>0 ms</code> — nhưng P0 Email VẪN bị kẹt <code>350 ms</code>!</strong> Cả <code>P0 Push</code> lẫn <code>P2 Push</code> đều đạt <strong>thời gian chờ hàng đợi = <code>0 ms</code></strong> (<code>5 ms</code> là thời gian phục vụ của mock API — còn ngoài đời thật giao tới máy mất <code>0,5–3 s</code>, nên giá trị thật của Bulkhead là triệt tiêu thời gian xếp hàng!). Tuy nhiên, hãy nhìn thẳng vào dòng <code>P0 Email</code>: nó VẪN tốn <strong><code>350 ms</code> chờ / <code>750 ms</code> tổng</strong>, y hệt Strict Priority! Vì sao? Vì hàng đợi ưu tiên chỉ xếp lại thứ tự job đang chờ, <strong>không thể ngắt ngang cuộc gọi SMTP <code>400 ms</code> của P3 đang chạy</strong> trên worker Email.</li>
  <li><strong>Cách chữa triệt để cho kênh chậm — Pool worker riêng cho P0 Email (Dòng 4: <code>3 P0-Email + 3 Bulk-Email + 2 Push</code> = vẫn đúng 8 worker):</strong> Tách hẳn worker riêng cho <code>P0 Email</code> để thư quảng cáo không bao giờ đặt chân vào slot P0. Kết quả: cả <code>P0 Push</code> lẫn <code>P0 Email</code> đều tụt về <strong><code>0 ms</code> chờ hàng đợi</strong> (<code>5 ms</code> mock Push / <code>400 ms</code> đúng bằng thời gian gọi SMTP), trong khi <code>P3</code> vẫn chạy đều!</li>
  <li><strong>Phân loại lỗi đúng theo nhà cung cấp (Phần B):</strong> APNs <code>410 Unregistered</code>, APNs <code>400 BadDeviceToken</code> và FCM HTTP v1 <code>404 UNREGISTERED</code> thu hồi ngay 3 token chết với <code>0</code> lần retry. Đặc biệt, lỗi FCM <code>400 INVALID_ARGUMENT</code> (<code>payload_too_large</code>) được đẩy sang DLQ để kiểm payload trong khi <strong>giữ nguyên <code>fcm_tok_nam_payload</code> ở trạng thái <code>ACTIVE</code></strong> (tránh một lỗi code xoá hàng loạt token sống!). Lỗi tạm thời <code>429</code> hồi phục ở lần 3 và <code>503</code> kéo dài retry đúng <code>Retry-After=2s</code> rồi vào DLQ.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Thu hồi token ở mọi lỗi HTTP <code>400</code>, retry token đã chết, hoặc chặn sạch email giao dịch ở mọi mã <code>550</code>.</strong> Thử lại APNs <code>410 Unregistered</code> / <code>400 BadDeviceToken</code>, FCM v1 <code>404 UNREGISTERED</code> hay SMTP <code>550 5.1.1</code> vĩnh viễn vừa đốt worker vừa dễ bị đối tác phạt hạn mức. Ngược lại, xoá token ở <em>mọi</em> HTTP <code>400</code> (như FCM <code>400 INVALID_ARGUMENT</code> do lỗi payload) sẽ quét nhầm token đang sống, còn gom <code>550 5.7.1</code> (chặn chính sách/spam) hay nút huỷ bản tin vào danh sách chặn chung sẽ khoá luôn mã OTP đăng nhập. Luôn phân loại theo đúng nhà cung cấp + mã lỗi, tôn trọng <code>Retry-After</code> với <code>429/500/503</code>, và tách danh sách chặn email theo từng luồng.</p></div>

<h3>5. Ranh giới hạ tầng email (Email Deliverability) &amp; góc nhìn kẻ xấu / an ninh thông báo</h3>

<p>Push và In-App chủ yếu là bài toán truyền tải kỹ thuật; còn <strong>Email là bài toán uy tín (reputation)</strong>. Bạn sẽ học kỹ bản ghi DNS, bắt tay SMTP, làm ấm IP và xử lý webhook trong khoá chuyên sâu <a href="/courses/email-infrastructure">Email Infrastructure &amp; Deliverability</a> (đang soạn). Ở tầm <strong>thiết kế hệ thống</strong>, bốn ranh giới kiến trúc sau bắt buộc phải xuất hiện ngay trong design doc của hệ thông báo:</p>

<ul>
  <li><strong>Xác thực tên miền gửi thư (SPF, DKIM, DMARC):</strong> Khai báo bản ghi DNS chỉ rõ máy chủ/nhà cung cấp nào được gửi thay tên miền của bạn (SPF), ký mật mã từng thư đi ra (DKIM) và đặt chính sách DMARC để Gmail/Outlook không từ chối hoặc đẩy mã OTP vào mục Thư rác.</li>
  <li><strong>Tách luồng giao dịch (transactional) và tiếp thị (marketing) theo tên miền con &amp; dải IP:</strong> Tuyệt đối không gửi email đặt lại mật khẩu chung tên miền con / IP với bản tin quảng cáo. Đưa <code>P0/P1</code> qua <code>notify.labflow.edu</code> (luồng giao dịch) và <code>P3</code> qua <code>news.labflow.edu</code> (luồng bản tin). Nhờ vậy, nếu một chiến dịch bản tin bị người dùng bấm Báo cáo spam, mã OTP vẫn vào thẳng Hộp thư chính!</li>
  <li><strong>Khép vòng phản hồi webhook tách theo luồng:</strong> Đăng ký webhook báo thư trả về (bounce) và khiếu nại (complaint) từ nhà cung cấp email. Chỉ <strong>Hard Bounce vĩnh viễn</strong> (<code>550 5.1.1</code> User Unknown) mới ghi vào <code>email_suppression</code> với <code>scope = 'ALL'</code> (chặn mọi luồng). Mã bị chặn theo chính sách/spam như <code>550 5.7.1</code> phải bắn cảnh báo kiểm tra uy tín chứ không chặn vĩnh viễn OTP, còn <strong>Spam Complaint</strong> và <strong>Huỷ đăng ký</strong> chỉ ghi <code>scope = 'MARKETING'</code> để email đặt lại mật khẩu và OTP vẫn tới tay người dùng.</li>
  <li><strong>Rào chắn hộp cát bắt buộc cho môi trường dev/test (bài học 10/10/2026 của <code>cuongthai.com</code>):</strong> Không bao giờ để môi trường dev/staging/CI cầm khoá SMTP/SES thật mà thiếu lớp chặn tự động:</li>
</ul>

<pre><code class="language-javascript"><span class="tok-comment">// Minh hoa dinh tuyen luong email + rao chan hop cat moi truong dev/test (khong chay o day;</span>
<span class="tok-comment">// co che chan email_suppression da chay that tren node:sqlite o Demo 2)</span>
function selectEmailStream(priority, env) {
  if (env.NODE_ENV !== 'production') {
    return { mode: 'SANDBOX_SINK', transport: 'local-mailpit', from: 'dev-sink@local.test' };
  }
  if (priority === 'P0' || priority === 'P1') {
    return { mode: 'LIVE', pool: 'transactional', from: 'no-reply@notify.labflow.edu' };
  }
  return { mode: 'LIVE', pool: 'marketing', from: 'digest@news.labflow.edu', requireListUnsub: true };
}</code></pre>

<h4>Góc kẻ xấu (Attacker perspective): bốn đòn tấn công nhắm thẳng vào hệ thông báo</h4>
<p>Bất kỳ endpoint nào kích hoạt gửi Push, Email hay SMS ra ngoài đều là mồi ngon cho kẻ tấn công:</p>
<ul>
  <li><strong>Bơm SMS / Dội bom OTP (SMS Pumping / Toll Fraud):</strong> Kẻ xấu viết script gọi hàng nghìn lần <code>POST /auth/send-otp</code> tới dải số điện thoại tính cước cao mà chúng ăn chia hoa hồng, hoặc dội bom làm tê liệt điện thoại/hộp thư nạn nhân. <em>Cách phòng:</em> giới hạn tần suất đa tầng (theo số điện thoại, theo IP/subnet, theo tài khoản từ <a href="/courses/system-design/learn?lessonSlug=sysd-5-4-dat-dau">Bài 5.4</a>), bật thử thách chống bot khi đột biến, giới hạn danh sách quốc gia cho phép, đặt cầu dao ngắt trần chi phí SMS theo ngày, và ưu tiên app Authenticator / Passkey thay cho SMS.</li>
  <li><strong>Chiếm thông báo qua Device Token cũ (Stale Token Hijacking):</strong> Sinh viên đăng xuất trên máy tính bảng dùng chung ở phòng lab hoặc bán lại điện thoại cũ, nhưng backend quên gỡ liên kết <code>device_token</code> khỏi <code>user_id</code>. Chủ máy mới tiếp tục nhận được thông báo Push riêng tư của người cũ! <em>Cách phòng:</em> bắt buộc gọi <code>DELETE /v1/devices/:token</code> khi đăng xuất, ghi đè độc quyền <code>user_id</code> cho thiết bị mỗi khi người mới đăng nhập (<code>UPSERT</code>), và tự hết hạn token không hoạt động sau 60–90 ngày.</li>
  <li><strong>Lộ dữ liệu nhạy cảm trên màn hình khoá (Push PII Leakage):</strong> Nội dung Push đi qua máy chủ Apple/Google và hiện trực tiếp trên màn hình đang khoá. Tuyệt đối không đưa mã OTP thô lên Push/In-App (OTP chỉ đi qua Email/SMS, Push/In-App chỉ hiển thị câu trung tính như <em>&quot;Mã đăng nhập đã gửi tới email của bạn&quot;</em>, và bảng <code>notification_deliveries</code> chỉ lưu <code>template_id</code> + mã băm). Với thông báo app chứa nội dung nhạy cảm, <strong>không</strong> dùng iOS silent push (<code>content-available</code>) vì iOS coi silent push là best-effort và bóp mạnh theo chính sách pin nên không đáng tin! Cách làm chuẩn là <strong>iOS <code>mutable-content: 1</code> + Notification Service Extension (NSE)</strong> và <strong>Android FCM data message + local notification</strong>: gói Push mang nội dung trung tính dự phòng, còn extension/service phía app tự tải và giải mã nội dung thật qua HTTPS trước khi hiện lên màn hình.</li>
  <li><strong>Chèn mã vào mẫu thư (Template Injection) &amp; Rò rỉ từ môi trường test:</strong> Cho phép tên hiển thị người dùng chứa HTML/đường link chưa thoát ký tự lọt vào mẫu email giúp kẻ lừa đảo gửi link giả mạo mang chính tên miền uy tín của bạn! Luôn thoát HTML mọi biến đầu vào, cấm đường link tuỳ ý trong email hệ thống, và áp dụng hộp cát email bắt buộc như bài học ngày <strong>10/10/2026</strong> của <code>cuongthai.com</code>.</li>
</ul>

<h3>6. Nếu… thì sao? — Bốn sự cố sản xuất và cách sống sót</h3>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Nếu nhà cung cấp Email hoặc Push chính bị sập 30 phút thì sao?</div><div class="lz-nsub">Bọc mỗi bộ gọi nhà cung cấp bằng <strong>cầu dao (circuit breaker)</strong> (tương tự chuỗi dự phòng nhiều cổng của <code>cuongthai.com</code>). Với Email/SMS <code>P0</code>, tự động chuyển sang nhà cung cấp dự phòng đã làm ấm sẵn (vd SES → Postmark). Với <code>P2/P3</code>, tạm dừng rút job trên khoang kênh đó (tạo áp ngược — backpressure) để job nằm yên trong hàng đợi thay vì giãy retry vô ích, trong khi In-App và các kênh khoẻ mạnh vẫn chạy bình thường.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Nếu 5 triệu người dùng thoát Giờ yên lặng cùng lúc đúng 07:00 sáng thì sao?</div><div class="lz-nsub">Không bao giờ hẹn lịch xả qua đêm vào đúng mốc <code>07:00:00</code>. Rải thời điểm thức dậy bằng jitter tất định theo người dùng (<code>hash(user_id) % 1800s</code> hoặc <code>3600s</code>), kết hợp Xô token theo nhà cung cấp để đường xả phẳng lì nằm trong hạn mức (như Demo 1 kéo <code>346.752 msg/s</code> xuống <code>1.926 msg/s</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Nếu một giảng viên nổi tiếng có 500.000 người theo dõi đăng thông báo khẩn thì sao?</div><div class="lz-nsub">Tuyệt đối không bung 500.000 dòng người nhận trong một transaction hay một job khổng lồ. Phát một <strong>job phát thanh (broadcast job)</strong> phân trang cursor qua danh sách người theo dõi, <strong>chia lô tối đa 500 token mỗi lần gọi cho FCM</strong> (<code>sendEachForMulticast</code> — bên dưới thực chất vẫn gửi từng tin) và <strong>gửi song song từng request HTTP/2 riêng cho APNs</strong> (APNs không có multicast API — mỗi thiết bị là một request HTTP/2), đồng thời giới hạn tốc độ trên làn <code>P2</code> để không ảnh hưởng OTP <code>P0</code>. Chỉ dùng <strong>FCM Topic</strong> cho tin phát toàn hệ thống không cần tuỳ chọn cá nhân hay Giờ yên lặng (vì topic bỏ qua cả hai!).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Nếu một lỗi logic tạo vòng lặp thông báo vô hạn (thư trả về hoặc phản hồi lại kích tiếp thông báo khác)?</div><div class="lz-nsub">Đặt <strong>trần tần suất theo từng người dùng (per-user frequency cap)</strong> (vd tối đa 5 Push xã hội/giờ, tối đa 10 Email/ngày ngoài <code>P0</code>), siết chặt cửa sổ <code>dedup_key</code>, và gắn <strong>công tắc ngắt khẩn / cầu dao chi phí tự động</strong> (như chốt trần tiền hai mức theo ngày của <code>cuongthai.com</code>) tự dừng worker <code>P2/P3</code> ngay khi lưu lượng vọt quá <code>3×</code> nền thường.</div></div></div>
</div>

<h3>7. Ở công ty làm thế nào?</h3>

<ul>
  <li><strong>Bắt đầu đơn giản, chỉ tách dịch vụ khi nỗi đau có thật:</strong> Một startup hay <code>cuongthai.com</code> trên một <strong>VPS 6 GB RAM</strong> bắt đầu gọn nhẹ bằng bảng <code>notifications</code> trong PostgreSQL + một worker BullMQ (<a href="/courses/nodejs/learn?lessonSlug=nodejs-13-2-bullmq-co-ban">Node.js — 13.2 BullMQ cơ bản</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-3-thu-lai-va-idempotent">13.3 Thử lại và idempotent</a>) + một nhà cung cấp email giao dịch. Chỉ tách thành Notification Service độc lập có nhiều hàng đợi ưu tiên và gom lô bằng Redis khi có nhiều đội sản phẩm cùng phát thông báo, tải lên hàng chục nghìn tin/phút, hoặc chiến dịch marketing bắt đầu làm chậm OTP.</li>
  <li><strong>Tập trung hoá mẫu thông báo có phiên bản &amp; đa ngôn ngữ (i18n):</strong> Đừng viết cứng câu chữ tiếng Việt/Anh rải rác trong năm microservice. Quản lý mẫu theo phiên bản (<code>booking_approved.v2</code>) kèm danh sách biến có kiểu dữ liệu để đội sản phẩm sửa chữ không cần deploy lại backend, và mỗi job trong hàng đợi chỉ mang JSON biến gọn nhẹ (<code>~200 B</code>) thay vì kéo theo 20 KB HTML.</li>
  <li><strong>Đo đúng SLO và chỉ số rào chắn nghiệp vụ:</strong> Theo dõi <strong>độ trễ đầu-cuối theo từng mức ưu tiên</strong> (<code>P0 p99 &lt; 5 s</code>, <code>P1 p99 &lt; 30 s</code>), <strong>độ sâu hàng đợi &amp; tuổi tin cũ nhất trên từng khoang kênh</strong>, <strong>tỉ lệ lỗi 4xx/5xx và tỉ lệ thu hồi token chết</strong> (APNs <code>410</code>/<code>400 BadDeviceToken</code>, FCM v1 <code>404 UNREGISTERED</code>), <strong>tỉ lệ hard bounce &amp; khiếu nại spam email</strong>, và <strong>cảnh báo đột biến lượt tắt thông báo (opt-out spike)</strong> (nếu số người huỷ đăng ký tăng gấp đôi sau bản phát hành mới, bạn vừa tung ra tính năng làm phiền!).</li>
  <li><strong>Nhật ký kiểm toán &amp; tuân thủ pháp lý:</strong> Lưu vết giao tin không sửa xoá (ai nhận, kênh nào, mẫu phiên bản mấy, lúc nào, vì sao bị chặn) để trả lời hỗ trợ khách hàng (<em>&quot;Sao em không nhận được tin đổi lịch thi?&quot;</em>) và đáp ứng quy định chống thư rác (nút <code>List-Unsubscribe</code> một bấm cho email hàng loạt — sẽ học sâu hơn ở <a href="/courses/privacy-data-law">/courses/privacy-data-law</a> và <a href="/courses/incident-response">/courses/incident-response</a>).</li>
  <li><strong>Cách ly môi trường dev/test không ngoại lệ:</strong> Mang theo bài học ngày <strong>10/10/2026</strong> của <code>cuongthai.com</code>, mọi môi trường CI và máy dev phải mặc định đổ thư về hộp cát nội bộ (như Mailpit) và bộ giả lập Push; khoá nhà cung cấp thật chỉ tồn tại trên production, còn các job bản tin định kỳ mặc định <strong>TẮT</strong> nếu chưa bật tường minh (giống kỷ luật job AI chạy nền của <code>cuongthai.com</code>).</li>
</ul>

<h3>8. Phỏng vấn viên sẽ hỏi</h3>

<ol>
  <li><strong>[Intern / Fresher] &quot;Người dùng phàn nàn bị rung 35 thông báo Push trong một phút khi bài viết lên xu hướng. Bạn sửa thế nào?&quot;</strong>
    <br><em>Câu trả lời mẫu ngắn:</em> Thêm bước <strong>gom lô theo ngữ nghĩa (coalescing / batching)</strong> với cửa sổ 2–5 phút theo khoá <code>(user_id, post_id, event_type)</code> để nén 35 lượt like thành đúng 1 thông báo gọn (<em>&quot;An, Bình và 33 người khác đã thích bài viết của bạn&quot;</em>), kèm trần tần suất Push theo người dùng và chặn chéo kênh nếu họ đang mở sẵn ứng dụng.
    <br><em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Vì sao khoá idempotency đơn thuần không giải quyết được vụ này?&quot; (Đáp: 35 lượt like là 35 sự kiện thật khác nhau với 35 <code>event_id</code> khác nhau; idempotency chỉ chặn phát lại trùng của <em>cùng một</em> sự kiện, còn gom lô mới gộp nhiều sự kiện khác nhau về mặt ngữ nghĩa.)
    <br><em>Lỗi trả lời hay gặp:</em> Nói &quot;chỉ cần rate-limit rồi vứt bỏ 34 lượt like sau&quot; — vứt bỏ làm mất con số tổng thật (<code>35</code>) thay vì gộp gọn gàng.</li>
  <li><strong>[1–2 năm] &quot;Làm sao triển khai Giờ yên lặng (22:00–07:00) cho người dùng ở nhiều quốc gia, và điều gì sẽ hỏng lúc 07:00 sáng?&quot;</strong>
    <br><em>Câu trả lời mẫu ngắn:</em> Lưu <strong>tên múi giờ IANA</strong> của từng người (<code>Asia/Ho_Chi_Minh</code>, <code>America/New_York</code> — tuyệt đối không lưu độ lệch UTC cố định vì quy tắc đổi giờ DST), xử lý nhánh khung qua đêm (<code>localMin &gt;= start || localMin &lt; end</code>), cho phép tin bảo mật <code>P0</code> vượt Giờ yên lặng, ghi In-App yên lặng, và hoãn Push/Email ngoài <code>P0</code> sang <code>07:00 + jitter tất định theo người dùng</code> (15–60 phút) để tránh cú sốc Thundering Herd lúc 07:00 sáng (đỉnh <code>945×</code> trong Demo 1).
    <br><em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Vì sao dùng jitter tất định theo hàm băm <code>user_id</code> thay vì <code>Math.random()</code>?&quot; (Đáp: nếu job bị chạy lại hoặc đánh giá lại, hàm băm luôn trả đúng một mốc giờ thức dậy cố định, không làm trôi lịch hay phá khoá khử trùng.)
    <br><em>Lỗi trả lời hay gặp:</em> Lưu <code>utc_offset = -5</code> hoặc xoá luôn thông báo ban đêm thay vì hoãn sang sáng hôm sau.</li>
  <li><strong>[2–3 năm] &quot;Đội Marketing vừa đẩy 2 triệu email bản tin vào hàng đợi, thế là email OTP đăng nhập lẫn Mobile Push đều bị trễ 2 phút. Hãy chẩn đoán và thiết kế lại.&quot;</strong>
    <br><em>Câu trả lời mẫu ngắn:</em> Có hai lỗi xảy ra song song: (1) <strong>Chặn đầu hàng (Head-of-Line Blocking)</strong> vì OTP <code>P0</code> và bản tin <code>P3</code> nằm chung một hàng đợi FIFO; (2) <strong>Cạn kiệt pool worker dùng chung</strong> vì lời gọi SMTP chậm chiếm hết worker của Push. Cách sửa là <strong>Cô lập theo kênh (Channel Bulkheads)</strong> — tách riêng hàng đợi và nhóm worker cho Email, Push, In-App, SMS — kết hợp <strong>pool worker riêng cho P0 Email</strong> (vì hàng đợi ưu tiên không ngắt được cuộc gọi SMTP chậm đang chạy!) và <strong>Làn ưu tiên có trọng số</strong> (WRR <code>P1:P2:P3 = 6:3:1</code>) cho tải nền để không bỏ đói <code>P3</code>, đồng thời tách tên miền/IP email giao dịch khỏi email marketing.
    <br><em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Vì sao chỉ xếp hàng đợi ưu tiên cho kênh Email vẫn chưa xoá hết độ trễ chờ của P0 Email?&quot; (Đáp: hàng đợi ưu tiên chỉ đổi thứ tự job đang chờ, không ngắt được cuộc gọi SMTP đang chạy trên worker; chỉ khi dành riêng pool worker cho P0 thì P0 mới không phải đợi thư marketing đang gửi dở.)
    <br><em>Lỗi trả lời hay gặp:</em> Chỉ trả lời &quot;tăng thêm số lượng worker&quot; — thêm worker mà không cô lập kênh và không có xô token điều tiết chỉ làm bạn đụng trần <code>429</code> của SMTP nhanh hơn!</li>
  <li><strong>[Senior 3+ năm] &quot;Làm sao ngăn kẻ xấu lợi dụng hệ thông báo của bạn để đốt $50.000 tiền SMS hoặc phá nát uy tín tên miền email?&quot;</strong>
    <br><em>Câu trả lời mẫu ngắn:</em> Phòng thủ nhiều lớp xuyên từ sản phẩm tới hạ tầng: (1) không dùng SMS làm mặc định (ưu tiên Authenticator/Passkey/Push; SMS chỉ làm dự phòng có rào chắn); (2) giới hạn tần suất đa chiều (theo SĐT, IP/subnet, tài khoản) + lọc đầu số/quốc gia + cầu dao tự ngắt theo trần chi phí SMS ngày; (3) tách tên miền con giao dịch vs marketing kèm SPF/DKIM/DMARC chặt chẽ; (4) đấu nối webhook bounce/complaint vào <code>email_suppression</code> tách theo luồng (<code>550 5.1.1</code> vĩnh viễn → <code>ALL</code>; unsub/complaint → chỉ <code>MARKETING</code>) và thu hồi token Push chết đúng theo từng hãng (APNs <code>410</code>/<code>400 BadDeviceToken</code>, FCM v1 <code>404 UNREGISTERED</code>) với 0 lần retry trong khi kiểm payload trước với <code>400 INVALID_ARGUMENT</code>; (5) bắt buộc hộp cát cho mọi môi trường không phải production.
    <br><em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Điều gì xảy ra khi người dùng bán điện thoại cũ mà quên đăng xuất?&quot; (Đáp: gán lại độc quyền <code>device_token</code> cho tài khoản mới khi đăng nhập qua <code>POST /v1/devices</code>, xoá khi đăng xuất, tự thu hồi token lâu ngày không hoạt động và dùng iOS <code>mutable-content</code> NSE / Android data message thay vì đưa PII lên màn hình khoá.)
    <br><em>Lỗi trả lời hay gặp:</em> Chỉ nói về hàng đợi và worker mà bỏ sót gian lận bơm SMS, danh sách chặn email tách theo luồng và rò rỉ dữ liệu qua token thiết bị cũ.</li>
</ol>

<h3>9. Chạy thử từng bước trên máy bạn</h3>

<p>Cả ba chương trình demo chỉ cần <strong>Node 22+</strong> (chạy thẳng trên macOS, Windows hoặc Linux — không cần cài gói ngoài hay bật Docker). Lưu ý phiên bản: mô-đun tích hợp <code>node:sqlite</code> chạy không cần cờ từ Node 22.13 / 23.4; nếu máy bạn đang dùng bản Node 22 cũ hơn, hãy thêm <code>--experimental-sqlite</code> ngay sau chữ <code>node</code>:</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Uoc luong QPS da kenh, chi phi (bay SMS), cu soc Thundering Herd 07:00 &amp; luu tru/RAM</span>
node chay/sysd-6-4-thong-bao/01-uoc-luong-va-chi-phi-thong-bao.mjs

<span class="tok-comment"># 2. Bo dinh tuyen SQLite that: tuy chon, khu trung 3 lop, gom lo &amp; gio yen lang IANA</span>
node chay/sysd-6-4-thong-bao/02-tuy-chon-khu-trung-gio-yen-lang.mjs

<span class="tok-comment"># 3. Mo phong hang doi (FIFO vs Strict vs Bulkhead+WRR vs Pool rieng P0) &amp; phan loai loi APNs/FCM v1</span>
node chay/sysd-6-4-thong-bao/03-hang-doi-uu-tien-va-co-lap-kenh.mjs</code></pre>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Nới lỏng gom lô &amp; mở rộng cửa sổ jitter Giờ yên lặng (Demo 1):</strong> Chạy <code>COALESCE_RATIO=0.50 JITTER_WINDOW_S=3600 node chay/sysd-6-4-thong-bao/01-uoc-luong-va-chi-phi-thong-bao.mjs</code>. Quan sát khi đổi đúng một giả định, lượng Mobile Push mỗi ngày tăng lên <code>31,944,000/ngay</code> (đỉnh <code>1,849 msg/s</code>) và tổng lượt giao lên <code>103,061,400/ngay</code> (đỉnh <code>5,964 msg/s</code>; bảng audit 30 ngày phình lên <code>518.3 GiB</code>), trong khi mở rộng cửa sổ jitter 07:00 từ 30 phút lên 60 phút (<code>3,600 s</code>) cắt cú sốc buổi sáng tới <strong><code>360×</code></strong> xuống còn <code>1,855 msg/s</code>.</li>
    <li><strong>Thử đợt bão like lớn hơn với người dùng đang offline (Demo 2):</strong> Chạy <code>LIKE_BURST=25 USER_ACTIVE_ONLINE=0 QUIET_JITTER_MAX_S=3600 node chay/sysd-6-4-thong-bao/02-tuy-chon-khu-trung-gio-yen-lang.mjs</code>. Xác nhận 25 lượt like thô giảm <code>96.0%</code> thành đúng 1 thông báo <code>&quot;An, Binh va 23 nguoi khac da thich bai #1004&quot;</code>, like thứ 26 đến muộn upsert dòng inbox lên <code>&quot;24 nguoi khac&quot;</code> với <code>0</code> Push mới, kênh Push của <code>u_cuong</code> chuyển sang <code>DEFERRED (QUIET_HOURS(+3243s_jitter-&gt;07:54:03))</code>, và email đặt phòng <code>P1</code> của <code>u_minh</code> vẫn giao bình thường dù có <code>MARKETING_UNSUB</code> (tổng kết SQLite: <code>SENT=8 | DEFERRED=2 | SUPPRESSED=3 | RECLAIMED=1 | DUP_BLOCKED=3</code>).</li>
    <li><strong>Thử áp lực SMTP chậm nặng giữa chiến dịch 5.000 thư (Demo 3):</strong> Chạy <code>MARKETING_BULK=5000 EMAIL_LATENCY_MS=600 node chay/sysd-6-4-thong-bao/03-hang-doi-uu-tien-va-co-lap-kenh.mjs</code>. Kiểm tra xem một hàng đợi FIFO đẩy thời gian chờ của <code>P0 Push</code> lên <code>377,575 ms</code> (<code>377,580 ms</code> tổng &gt; 6 phút — làm hết hạn gần như toàn bộ mã OTP 3 phút!), trong khi Cô lập kênh Bulkhead vẫn giữ thời gian chờ của cả <code>P0 Push</code> lẫn <code>P2 Push</code> ở đúng <strong><code>0 ms</code></strong> (<code>5 ms</code> thời gian mock). Quan sát thêm: khi SMTP chậm <code>600 ms</code>, pool riêng 3 worker cho P0 Email bị bão hoà (<code>1200/1800 ms</code>), chứng minh Định luật Little (<code>6,67 OTP/s × 0,6 s = 4</code> worker mới đủ giữ chờ <code>0 ms</code>!).</li>
    <li><strong>Bài tập thiết kế mini (LabFlow AI):</strong> Viết một bảng chính sách thông báo dài 10 dòng cho đồ án LabFlow AI của bạn: chỉ rõ (a) 4 loại sự kiện gắn với <code>P0–P3</code> và kênh được phép (không đưa mã OTP thô lên Push/In-App), (b) sự kiện nào được gom lô trong cửa sổ bao lâu + <code>max-wait</code>, (c) sự kiện nào được phép vượt Giờ yên lặng, và (d) chốt hộp cát chặn gửi email thật ở môi trường dev/test.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Cả ba lần chạy đổi biến môi trường tái tạo chính xác các con số kiểm chứng trên (<code>1,855 msg/s</code> với mức giảm <code>360×</code> ở Bài 1; nén <code>96.0%</code>, <code>DEFERRED=2</code> với mốc <code>07:54:03</code> và <code>RECLAIMED=1</code> ở Bài 2; <code>377,575/377,580 ms</code> FIFO vs <code>0/5 ms</code> Bulkhead Push ở Bài 3), và bạn giải thích trôi chảy vì sao hàng đợi ưu tiên không ngắt job đang chạy nên kênh chậm cần pool riêng cho P0.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Coalescing / Batching (Gom lô có trạng thái)</span><span class="v">Dồn nhiều sự kiện ồn ào khác nhau vào xô Redis (neo sự kiện đầu + max-wait) rồi upsert một dòng inbox để giảm tải và tránh làm phiền.</span></div>
  <div class="kv"><span class="k">Cross-Channel Suppression (Chặn chéo kênh)</span><span class="v">Bỏ qua Push hoặc Email dư thừa (cho P2, còn P1 tuỳ chính sách) khi trạng thái online cho thấy người dùng đang xem trực tiếp trong ứng dụng.</span></div>
  <div class="kv"><span class="k">Quiet Hours / DND + Jitter (Giờ yên lặng + Rải trễ)</span><span class="v">Hoãn thông báo không khẩn cấp trong khung giờ ngủ theo múi giờ IANA sang 07:00 cộng độ trễ tất định để tránh cú sốc đồng loạt 07:00 sáng.</span></div>
  <div class="kv"><span class="k">Head-of-Line Blocking (Chặn đầu hàng)</span><span class="v">Thông báo khẩn cấp (OTP P0) bị mắc kẹt phía sau một lô bản tin lớn (P3) trong cùng một hàng đợi FIFO chung.</span></div>
  <div class="kv"><span class="k">Channel Bulkhead (Khoang cô lập theo kênh)</span><span class="v">Tách biệt hàng đợi và nhóm worker riêng cho từng kênh (kèm pool riêng cho P0 trên kênh chậm) để SMTP chậm không làm nghẽn Push hay P0 đang chờ.</span></div>
  <div class="kv"><span class="k">Weighted Round-Robin / WRR (Chia vòng có trọng số)</span><span class="v">Phân bổ lượt xử lý theo tỉ lệ (vd P1:P2:P3 = 6:3:1) dưới làn P0 để hàng ưu tiên thấp không bao giờ bị bỏ đói.</span></div>
  <div class="kv"><span class="k">Stream-Scoped Suppression (Danh sách chặn tách luồng)</span><span class="v">Bảng chặn email tách bạch hard bounce vĩnh viễn (550 5.1.1 → chặn mọi luồng) khỏi huỷ bản tin/khiếu nại spam (chỉ chặn marketing, không chặn OTP).</span></div>
  <div class="kv"><span class="k">Stale Device Token Pruning (Thu hồi token chết)</span><span class="v">Thu hồi token Push theo đúng từng hãng (APNs 410 Unregistered / 400 BadDeviceToken; FCM v1 404 UNREGISTERED) với 0 retry, nhưng kiểm payload trước khi gặp 400 INVALID_ARGUMENT.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>In-App, Mobile Push, Email và SMS có quy luật độ trễ, chi phí và uy tín khác hẳn nhau — đặc biệt SMS đắt gấp <code>~450×</code> Email trong mô hình, nên để thông báo thường hay endpoint OTP không bảo vệ tràn sang SMS là bẫy đốt tiền khổng lồ.</li>
  <li>Với bộ giả định tường minh của Demo 1, <strong>khử trùng 3 lớp</strong> (<code>QUEUED</code>+lease có trạng thái, gom lô bằng xô Redis + upsert inbox và chặn chéo kênh) cắt <code>74,7%</code> lượt giao và giảm <code>5,5×</code> chi phí lõi không tính SMS (<code>$155k → $28k/tháng</code>), còn đổi chính sách SMS giảm <code>25,5×</code> tổng cộng — và cả <code>notifications_inbox</code> lẫn <code>notification_deliveries</code> (~2,16 tỷ dòng/tháng) đều phải phân vùng.</li>
  <li>Luôn lưu <strong>tên múi giờ IANA</strong> (tuyệt đối không lưu độ lệch UTC cố định), xử lý nhánh qua đêm (<code>22:00 → 07:00</code>), cho <code>P0</code> bảo mật vượt Giờ yên lặng, và rải mốc xả 07:00 sáng bằng jitter tất định để hạ đỉnh giả định xả trong 10 giây đi <code>180×</code> lần.</li>
  <li>Hàng đợi ưu tiên <strong>không ngắt được job đang chạy</strong>: hãy ghép <strong>Cô lập kênh Bulkhead</strong> (đưa chờ hàng đợi của P0/P2 Push về <code>0 ms</code> / <code>5 ms</code> thời gian mock) với <strong>pool worker riêng cho P0 Email</strong> (kéo chờ hàng đợi P0 Email từ <code>350 ms</code> về <code>0 ms</code>) và WRR <code>6:3:1</code> cho các làn còn lại.</li>
  <li>Phân loại lỗi theo từng nhà cung cấp: thu hồi token APNs <code>410 Unregistered</code> / <code>400 BadDeviceToken</code> và FCM v1 <code>404 UNREGISTERED</code> với 0 retry, kiểm payload trước khi gặp FCM <code>400 INVALID_ARGUMENT</code>, tách chặn email theo luồng (<code>550 5.1.1</code> vĩnh viễn → <code>ALL</code>; unsub/complaint → <code>MARKETING</code>), và retry <code>429/500/503</code> theo <code>Retry-After</code>.</li>
  <li>Bảo vệ quyền riêng tư và uy tín gửi thư: OTP thô chỉ đi qua Email/SMS (Push/In-App trung tính, bảng audit chỉ lưu mã băm), dùng iOS <code>mutable-content</code> NSE / Android data message thay cho silent push kém tin cậy, tách tên miền giao dịch vs tiếp thị (SPF/DKIM/DMARC) và bật hộp cát môi trường dev/test tự động (bài học <strong>10/10/2026</strong> của <code>cuongthai.com</code>).</li>
</ul>

<a class="link-card" href="https://stripe.com/blog/idempotency" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering — Designing Robust and Predictable APIs with Idempotency</span><span class="lc-sub">Tài liệu kinh điển về thiết kế khoá idempotency và khử trùng an toàn các lượt thử lại ít nhất một lần.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders&apos; Library</span><span class="lc-sub">Các bài viết kỹ thuật sâu về cô lập hàng đợi, timeout, thử lại với backoff + jitter và phòng chống Thundering Herd.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google Site Reliability Engineering (SRE Book)</span><span class="lc-sub">Nguyên tắc quản trị quá tải, SLO theo độ ưu tiên và ngăn lỗi dây chuyền khi nhà cung cấp bên ngoài suy giảm.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Official Documentation</span><span class="lc-sub">Tài liệu chính thức về phân vùng theo khoảng thời gian (kèm quy tắc cột phân vùng cho unique index), partial index và bảng khoá khử trùng không phân vùng.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation</span><span class="lc-sub">Tài liệu chính thức về lease khử trùng có trạng thái, bộ đếm chưa đọc phi chuẩn hoá, xô gom lô Hash/Set, khoá presence TTL và giới hạn tần suất.</span></span>
</a>
</div>
`,
    },
    {
      title: "6.5 — 🧪 Lab 6: News Feed & Notifications Audit (DevPulse) & 🛠 Milestone 6|||6.5 — 🧪 Lab 6: Kiểm toán News Feed & Hệ thông báo (DevPulse) & 🛠 Mốc dự án 6",
      slug: "sysd-6-5-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Tổng hợp trọn vẹn Chương 6 qua bài lab kiểm toán hệ news feed và thông báo đa kênh DevPulse chạy thật trên Redis 8.2.2 và node:sqlite (Fan-out lai chữ U, Outbox/Idempotency, Hysteresis, MEMORY USAGE listpack/skiplist, bẫy float64 53-bit, Lua ZADD/trim/TTL, cursor HMAC nóng–lạnh, backfill người ngủ, xếp hạng 2 tầng, Wilson, Session Snapshot, chống click farm 5 lớp giữ sạch Wi-Fi NAT, gom lô, lease dedup, giờ yên lặng IANA + jitter và Bulkhead + Pool P0 riêng) cùng Mốc dự án 6.",
      content: `
${G06_5}
<div class="ml-en">
<span class="eyebrow">Chapter 6 · Lesson 6.5 · Chapter 6 Lab &amp; Project Milestone 6</span>
<h2>Lab 6 &amp; Milestone 6: Auditing a News Feed and Multi-Channel Notification System end to end — from Hybrid Fan-out and Redis ZSETs to 5-Layer Anti-Spam and Dedicated P0 Bulkheads</h2>
<p class="lead">Instead of studying feed storage, ranking, and notifications in separate silos, this lab puts you in charge of rescuing <strong>DevPulse (<code>devpulse.vn</code>)</strong> — a regional developer community with 6 million registered accounts — across four concrete engineering gates backed by real Redis 8.2.2 and <code>node:sqlite</code> measurements, then transfers the same architecture into <strong>Milestone 6</strong> (<code>ADR-007</code>) of your portfolio project.</p>

<div class="callout ok"><p>↪ Already learned in <a href="/courses/api-design/learn?lessonSlug=api-11-3-feed-chat">API Design 11.4 — News Feed Interview</a>, <a href="/courses/redis/learn?lessonSlug=rd-4-4-zset-thuc-te">Redis 4.4 — Sorted Sets in Practice</a>, <a href="/courses/api-design/learn?lessonSlug=api-12-3-mo-rong">API Design 12.5 — Cache, Outbox &amp; Notification Queues</a>, <a href="/courses/api-design/learn?lessonSlug=api-3-2-cursor">API Design 3.2 — Opaque Cursors</a>, <a href="/courses/redis/learn?lessonSlug=rd-5-2-ma-hoa-bo-nho">Redis 5.2 — Memory Encodings</a>, <a href="/courses/redis/learn?lessonSlug=rd-9-2-day-khoa">Redis 9.2 — Eviction Policies</a>, and <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-2-bullmq-co-ban">Node.js 13.2–13.3 — BullMQ &amp; Retries</a>: basic push/pull intuition, sorted set syntax, keyset cursor principles, transactional outbox relay, and basic queue retries. This lab does NOT repeat those introductory demos — it goes straight into an end-to-end production audit with real RAM/latency numbers, float64 precision traps, ranked session snapshots, university Wi-Fi NAT protection, and dedicated P0 notification pools.</p></div>

<h3>1. Real-world scenario &amp; Lab 6 brief: Rescuing DevPulse's four feed &amp; notification blind spots before a major tech conference</h3>
<p>This lab synthesizes all four Chapter 6 teaching lessons (<a href="/courses/system-design/learn?lessonSlug=sysd-6-1-mo-hinh-feed">6.1 — Data model &amp; fan-out</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-6-2-luu-feed">6.2 — Storing &amp; paginating feeds</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-6-3-xep-hang">6.3 — Ranking &amp; anti-spam</a>, and <a href="/courses/system-design/learn?lessonSlug=sysd-6-4-thong-bao">6.4 — Multi-channel notifications</a>) into one runnable system. Picture a large technology newspaper press with <strong>four linked workshops</strong>: (1) a <em>printing &amp; dispatch room</em> deciding which articles get pre-delivered to subscriber mailboxes and which mega-author pieces stay at the central desk to be merged on arrival; (2) a <em>compressed newsstand vault</em> filing compact article IDs with expiration dates, signed bookmarks, and a gatekeeper so returning readers do not stampede the archive; (3) an <em>editorial desk</em> blending freshness, statistical confidence, and anti-bot checks so fake-click syndicates never hijack the front page; and (4) a <em>multi-channel post office</em> bundling 14 likes into one card, respecting local sleep hours, and keeping a private express lane so urgent security alerts never sit behind 2,000 weekly newsletters.</p>
<p>You just joined the backend team of <strong>DevPulse (<code>devpulse.vn</code>)</strong> — an open engineering blog, project log, and incident-alert network across Southeast Asia (deliberately distinct from all five capstone topics and from CampusPulse in Lessons 6.1–6.4). Current baseline scale: <strong>6,000,000 registered users</strong>, <strong>2,000,000 DAU</strong> (<em>Daily Active Users</em>), <strong>3,000,000 14d-AU</strong> (<code>50%</code> active within 14 days), <strong>1,200,000 posts/day</strong>, <strong>120,000,000 feed reads/day</strong> (<code>100:1</code> read:write ratio, <code>5×</code> peak = <code>6,944</code> read QPS), flagship tech authors up to <strong>1,500,000 followers</strong>, and <strong>24,000,000 raw notification events/day</strong> (P0 security OTPs, P1 comments/mentions, P2 likes, P3 weekly digests). Two weeks before an annual developer conference, the existing prototype fails four consecutive production checks:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Gate 1 · 6.1</span><span class="lz-t">Hybrid Fan-out &amp; Schema</span><span class="lz-d">Find the U-curve threshold, enforce Idempotency + Transactional Outbox in SQLite, add Hysteresis (<code>8k..12k</code>) + transition window, and cap Super-Fan L1 merges.</span></div>
  <div class="lz-step"><span class="lz-k">Gate 2 · 6.2</span><span class="lz-t">Redis ZSET &amp; HMAC Cursor</span><span class="lz-d">Measure real Redis 8.2.2 <code>listpack</code> vs <code>skiplist</code> RAM, fix the 53-bit float64 Snowflake bug with atomic Lua, walk hot→cold HMAC cursors, and tame dormant backfills.</span></div>
  <div class="lz-step"><span class="lz-k">Gate 3 · 6.3</span><span class="lz-t">2-Stage Ranking &amp; 5-Layer Defense</span><span class="lz-d">Keep single-thread latency under <code>150 ms</code> SLO, replace live-score drift with HMAC Session Snapshots, quarantine click-farm bots, and keep verified Wi-Fi NAT students at <code>0</code> false drops.</span></div>
  <div class="lz-step"><span class="lz-k">Gate 4 · 6.4</span><span class="lz-t">Multi-Channel Bulkheads</span><span class="lz-d">Eliminate SMS cost blowups, anchor-coalesce bursts, reclaim crashed-worker dedup leases, apply IANA quiet hours + jitter, and isolate P0 OTPs with a dedicated pool.</span></div>
</div>

<p><strong>Numbered requirements for your audit script (deliverable: runnable Node.js 22.13+ or 23.4+ script with real Redis 8.2.2 + <code>node:sqlite</code> outputs):</strong></p>
<ol>
  <li><strong>Gate 1 (Hybrid Fan-out, Schema, Hysteresis &amp; Super-Fan — Lesson 6.1):</strong> Sweep thresholds <code>T ∈ {0, 1k, 5k, 10k, 25k, 150k, ∞}</code> to locate the U-curve cost optimum and quantify the blast radius of a single <code>1.5M</code>-follower post; prove <code>UNIQUE(author_id, idempotency_key)</code> + transactional outbox + Pure Pull vs Hybrid scan reduction on <code>node:sqlite</code> with <code>0</code> deleted/blocked leaks; prove Hysteresis (<code>8k..12k</code>) cuts tier flapping and transition-window dedup yields <code>0</code> missing/duplicate posts; model Super-Fan latency (<code>K=300</code>) down to L1 RAM + <code>K &lt;= 50</code>.</li>
  <li><strong>Gate 2 (Redis 8.2.2 Sorted Set, Float64 Trap, HMAC Cursor &amp; Dormant Recovery — Lesson 6.2):</strong> Measure real <code>MEMORY USAGE</code> &amp; <code>OBJECT ENCODING</code> on Redis 8.2.2 (<code>listpack</code> at <code>L=100</code> vs <code>skiplist</code> at <code>L=500</code> vs Full JSON) and scale to 6M users; reproduce 64-bit Snowflake float64 precision collapse (<code>5 → 1</code> distinct score) and fix with atomic Lua (<code>score=ts</code>, <code>member=pad19(id):author</code>, <code>ZREMRANGEBYRANK</code>, <code>EXPIRE</code>); verify <code>maxmemory=2mb</code> under <code>volatile-lru</code> vs <code>noeviction</code> OOM; walk all pages across Hot Redis → Cold SQLite using an HMAC-SHA256 composite <code>(ts, id)</code> cursor with <code>0</code> duplicates/misses; tame <code>6</code> concurrent dormant retries via Single-Flight + <code>SET NX PX</code> (Lua token unlock) + Negative Sentinel while preserving celeb-only followers.</li>
  <li><strong>Gate 3 (2-Stage Ranking, Session Snapshot &amp; 5-Layer Anti-Spam — Lesson 6.3):</strong> Compare latency and monthly cost across Pure Online Heavy (<code>2,000</code>), 1-Stage Heavy (<code>500</code>), and 2-Stage Hybrid (<code>500 → 80</code>) against a <code>150 ms</code> p99 SLO; demonstrate Wilson 95% lower bound (<code>1/1</code> vs <code>180/720</code>), author diversity (<code>MAX_PER_AUTHOR=2</code>), and Live Score Cursor drift vs HMAC Session Snapshot (<code>0</code> duplicates, <code>0</code> skipped, cross-user rejected); benchmark <code>500</code> vs <code>5,000</code> candidates; prove 5-layer anti-spam quarantines <code>60</code> bots and demotes rage-bait while keeping <code>12</code> verified FPTU Wi-Fi NAT students (<code>103.101.160.0/24</code>) at <strong><code>0/12</code> false drops</strong>.</li>
  <li><strong>Gate 4 (Multi-Channel Notification Cost, Coalescing, Lease Dedup, IANA Quiet Hours &amp; Bulkheads — Lesson 6.4):</strong> Quantify naive vs optimized daily volume, core cost, SMS trap cost, and the 07:00 AM Thundering Herd (no jitter vs deterministic jitter); prove anchor-first coalescing (<code>14</code> likes → <code>1</code> Push + late upsert), lease-based dedup reclaiming a crashed worker's OTP with <code>0</code> plaintext OTP leaks, IANA quiet hours (<code>Asia/Ho_Chi_Minh</code> vs <code>America/New_York</code>), and scoped email suppression (<code>MARKETING</code> vs <code>ALL</code>); compare 4 queue topologies proving only <strong>Channel Bulkhead + Dedicated P0 Email Pool</strong> achieves <code>0 ms</code> queue wait for both P0 Push and P0 Email, plus provider-specific error handling (APNs <code>410/400</code>, FCM <code>404</code> vs <code>400 INVALID_ARGUMENT</code> payload error, <code>503</code>, <code>429</code>).</li>
</ol>

<h3>2. Starter code (runnable) — watching all four Chapter 6 blind spots slip through</h3>
<p>Save and run the starter file <code>chay/sysd-6-5-lab/01-khung-bat-dau.mjs</code> (runs out of the box on Node 22.13+ or 23.4+ with zero external packages; note: older Node 22.5–22.12 requires <code>--experimental-sqlite</code> for <code>node:sqlite</code> in Gates 1 and 4, and for <code>.ts</code> files Node 22.18+/23.6+ runs directly while older Node 22 needs <code>--experimental-strip-types</code>). It exposes the four broken defaults currently deployed in DevPulse:</p>

<pre><code class="language-javascript">// chay/sysd-6-5-lab/01-khung-bat-dau.mjs
// Ma khoi dau Lab Chuong 6 — DevPulse (devpulse.vn): ban nguyen mau chua 4 diem mu Chuong 6 (6.1 -&gt; 6.4).
// Chay thu: node chay/sysd-6-5-lab/01-khung-bat-dau.mjs

const brief = {
  service: 'DevPulse (devpulse.vn)',
  totalUsers: 6_000_000,
  dau: 2_000_000,
  active14dUsers: 3_000_000,
  postsPerDay: 1_200_000,
  readsPerDay: 120_000_000,
  peakMult: 5,
  topAuthorFollowers: 1_500_000,
  rawNotifyEventsPerDay: 24_000_000,
  fanoutMode: 'PURE_PUSH_EVERYONE',
  fanoutThreshold: 10_000,
  hysteresisEnabled: false,
  timelinePayload: 'FULL_JSON_NO_TTL',
  zsetScoreField: 'RAW_64BIT_SNOWFLAKE_FLOAT64',
  cursorMode: 'TIMESTAMP_ONLY_UNSIGNED',
  dormantBackfillLock: false,
  rankingMode: 'NAIVE_LINEAR_LIVE_CURSOR',
  antiSpamSubnetCapAppliesToVerified: true,
  notifyChannels: 'ALL_4_CHANNELS_INCLUDING_SMS_FOR_P2',
  notifyDedupMode: 'PERMANENT_ROW_NO_LEASE',
  quietHoursMode: 'FIXED_UTC_PLUS_7_NO_JITTER',
  notifyQueueMode: 'SINGLE_SHARED_FIFO',
};

function kiemCua1FanoutChuaSua(b) {
  return {
    fanoutMode: b.fanoutMode,
    hysteresisEnabled: b.hysteresisEnabled,
    topAuthorFollowers: b.topAuthorFollowers,
    verdict: 'NGHEN WORKER KHI TAC GIA 1.5M DANG BAI, RUNG LAC NGUONG 10K &amp; THIEU OUTBOX/IDEMPOTENCY!',
  };
}

function kiemCua2LuuFeedChuaSua(b) {
  return {
    timelinePayload: b.timelinePayload,
    zsetScoreField: b.zsetScoreField,
    cursorMode: b.cursorMode,
    dormantBackfillLock: b.dormantBackfillLock,
    verdict: 'NO RAM FULL JSON, MAT BAI VI FLOAT64 53-BIT, ROT BAI CUNG MS &amp; GIAM DAP NGUOI DUNG NGU!',
  };
}

function kiemCua3XepHangChuaSua(b) {
  return {
    rankingMode: b.rankingMode,
    antiSpamSubnetCapAppliesToVerified: b.antiSpamSubnetCapAppliesToVerified,
    verdict: 'LIVE CURSOR TRUNG/BO SOT BAI, CLICK FARM LEO TOP #1 &amp; CHAN OAN WI-FI NAT TRUONG HOC!',
  };
}

function kiemCua4ThongBaoChuaSua(b) {
  return {
    notifyChannels: b.notifyChannels,
    notifyDedupMode: b.notifyDedupMode,
    quietHoursMode: b.quietHoursMode,
    notifyQueueMode: b.notifyQueueMode,
    verdict: 'DOT TIEN SMS, MAT OTP KHI WORKER CHET, BAO 07:00 KHONG JITTER &amp; P0 KET SAU BAN TIN TUAN!',
  };
}

console.log('=== KIEM TOAN DEVPULSE (CHUA SUA — BAN NGUYEN MAU CO 4 DIEM MU CHUONG 6) ===');
console.log('Cua 1 (6.1 Fan-out/Schema):', JSON.stringify(kiemCua1FanoutChuaSua(brief)));
console.log('Cua 2 (6.2 ZSET/Cursor)   :', JSON.stringify(kiemCua2LuuFeedChuaSua(brief)));
console.log('Cua 3 (6.3 Ranking/Spam)  :', JSON.stringify(kiemCua3XepHangChuaSua(brief)));
console.log('Cua 4 (6.4 Thong bao)     :', JSON.stringify(kiemCua4ThongBaoChuaSua(brief)));
console.log('CHU Y: Script van thoat ma 0 nhung ca 4 cua deu do — hay sua tung cua va doi chieu voi 02-loi-giai-tham-khao.mjs.');</code></pre>

<p>Real terminal output on the authoring machine (macOS arm64, Node v26.8.1):</p>
<div class="out">=== KIEM TOAN DEVPULSE (CHUA SUA — BAN NGUYEN MAU CO 4 DIEM MU CHUONG 6) ===
Cua 1 (6.1 Fan-out/Schema): {"fanoutMode":"PURE_PUSH_EVERYONE","hysteresisEnabled":false,"topAuthorFollowers":1500000,"verdict":"NGHEN WORKER KHI TAC GIA 1.5M DANG BAI, RUNG LAC NGUONG 10K &amp; THIEU OUTBOX/IDEMPOTENCY!"}
Cua 2 (6.2 ZSET/Cursor)   : {"timelinePayload":"FULL_JSON_NO_TTL","zsetScoreField":"RAW_64BIT_SNOWFLAKE_FLOAT64","cursorMode":"TIMESTAMP_ONLY_UNSIGNED","dormantBackfillLock":false,"verdict":"NO RAM FULL JSON, MAT BAI VI FLOAT64 53-BIT, ROT BAI CUNG MS &amp; GIAM DAP NGUOI DUNG NGU!"}
Cua 3 (6.3 Ranking/Spam)  : {"rankingMode":"NAIVE_LINEAR_LIVE_CURSOR","antiSpamSubnetCapAppliesToVerified":true,"verdict":"LIVE CURSOR TRUNG/BO SOT BAI, CLICK FARM LEO TOP #1 &amp; CHAN OAN WI-FI NAT TRUONG HOC!"}
Cua 4 (6.4 Thong bao)     : {"notifyChannels":"ALL_4_CHANNELS_INCLUDING_SMS_FOR_P2","notifyDedupMode":"PERMANENT_ROW_NO_LEASE","quietHoursMode":"FIXED_UTC_PLUS_7_NO_JITTER","notifyQueueMode":"SINGLE_SHARED_FIFO","verdict":"DOT TIEN SMS, MAT OTP KHI WORKER CHET, BAO 07:00 KHONG JITTER &amp; P0 KET SAU BAN TIN TUAN!"}
CHU Y: Script van thoat ma 0 nhung ca 4 cua deu do — hay sua tung cua va doi chieu voi 02-loi-giai-tham-khao.mjs.</div>

<h3>3. Three-tier hints (open the next tier only when stuck)</h3>
<p>Copy <code>01-khung-bat-dau.mjs</code> to your working file and repair one gate at a time. Read Tier 1 first; move to Tier 2 or Tier 3 only when genuinely blocked:</p>

<div class="callout ok"><p><strong>Tier 1 Hint — Architectural direction:</strong></p>
<ul>
  <li><strong>Gate 1 (6.1):</strong> Never memorize a static fan-out cutoff like <code>T = 10,000</code> — write a sweep script over your own follower distribution and active ratio to locate the bottom of the U-shaped cost curve. Wrap post insert + <code>post_fanout_outbox</code> inside one transaction with <code>UNIQUE(author_id, idempotency_key)</code>, skip outbox rows for <code>pull</code> celebs, add a hysteresis band (<code>8k..12k</code>) + transition-window dedup, and serve hot celeb timelines from an L1 RAM cache with a hard follow-merge cap (<code>K &lt;= 50</code>).</li>
  <li><strong>Gate 2 (6.2):</strong> Store compact <code>pad19(snowflake):authorId</code> members with a 14-day TTL instead of full post JSON, and put <code>timestamp_ms</code> (never raw 64-bit Snowflake!) in the Redis ZSET <code>score</code> so IEEE 754 float64 53-bit rounding cannot collapse distinct posts. Sign composite <code>(ts, id, src, uid, exp)</code> cursors with HMAC-SHA256, only cross to cold SQL when <code>ZCARD &gt;= HOT_CAP</code>, and guard dormant users with Single-Flight + Redis <code>SET NX PX</code> (Lua token unlock) + Negative Sentinel strictly for zero-following accounts.</li>
  <li><strong>Gate 3 (6.3):</strong> Split ranking into a cheap Light pass over <code>500</code> candidates and a Heavy pass over the top <code>80</code> so single-thread latency stays well below <code>150 ms</code>. Stabilize ranked pagination by freezing each user's scored order in a short-TTL Session Snapshot (bound to <code>uid</code> via HMAC). In 5-layer anti-spam, apply the Subnet Cap <strong>only</strong> to low-trust accounts (<code>trust_weight &lt; 0.7</code>) so verified students behind shared university Wi-Fi NAT are never dropped.</li>
  <li><strong>Gate 4 (6.4):</strong> Restrict SMS strictly to P0 security/OTP flows, coalesce P2 likes anchored to the first event, use lease-based dedup (<code>QUEUED + lease_until_ms → SENT</code>) so crashed workers never swallow OTPs, store real IANA timezone names (never fixed UTC offsets) with deterministic wake-up jitter, separate <code>MARKETING</code> from <code>ALL</code> email suppression, and give P0 Email its own worker pool so an in-flight slow newsletter SMTP connection cannot stall an OTP.</li>
</ul></div>

<div class="callout warn"><p><strong>Tier 2 Hint — Exact formulas &amp; invariants:</strong></p>
<ul>
  <li><strong>Gate 1:</strong> At DevPulse baseline (<code>50%</code> active, <code>6,944</code> peak read QPS, model assumptions <code>25k writes/s/worker</code> at <code>&#36;80</code> and <code>80k ops/s/shard</code> at <code>&#36;220</code>), the U-curve hits minimum at <code>T=10k</code> (<code>&#36;300/mo</code>), whereas raising <code>ACTIVE_RATIO</code> to <code>70%</code> shifts the optimum to <code>T=25k</code> (<code>&#36;380/mo</code> vs <code>&#36;600/mo</code> at <code>T=10k</code>). On SQLite, Hybrid scans <code>100</code> rows (<code>25</code> push + <code>3 × 25</code> celebs) vs <code>8,242</code> rows in Pure Pull (<code>82.4×</code> fewer) with exact <code>20/20</code> parity.</li>
  <li><strong>Gate 2:</strong> IEEE 754 double precision has 53 bits of significand (<code>Number.MAX_SAFE_INTEGER = 9,007,199,254,740,991</code>). Around <code>2.7 × 10^17</code> (between <code>2^57</code> and <code>2^58</code>), adjacent float64 values are <code>32</code> units apart (and <code>64</code> units apart once past <code>2^58 ≈ 2.88 × 10^17</code>). Two Snowflakes from <em>different</em> milliseconds differ by at least <code>2^22</code> (<code>4,194,304</code>), so float64 still distinguishes them; collisions happen only for IDs generated in the <strong>same millisecond (or with close sequence numbers)</strong> — such as <code>272630181527621632..636</code> — which lose their low bits and collapse to a single score. Worse, even across different milliseconds, the rounded float64 score returned by Redis is no longer the real 64-bit ID and therefore cannot be used as an exact pagination key. Padding the 64-bit ID to 19 digits inside the ZSET <code>member</code> lets Redis break ties lexicographically when <code>score = timestamp_ms</code> matches. Under <code>maxmemory=2mb</code>, <code>volatile-lru</code> evicts TTL keys while preserving non-TTL config keys; <code>noeviction</code> throws real OOM errors.</li>
  <li><strong>Gate 3:</strong> Wilson 95% lower bound (<code>z = 1.96</code>) scores <code>1/1 (100%)</code> at <code>20.7%</code> vs <code>180/720 (25.0%)</code> at <code>22.0%</code>. With <code>fixedMs = 54 ms</code>, <code>light = 4 µs</code>, <code>heavy = 180 µs</code>, 2-Stage Hybrid (<code>500 → 80</code>) spends <code>16.4 ms</code> CPU (<code>70.4 ms</code> total) vs <code>90.0 ms</code> CPU (<code>144.0 ms</code>) for 1-Stage — and at stress <code>1,000 → 150</code>, 1-Stage blows the SLO (<code>234.0 ms</code>) while 2-Stage stays safe (<code>85.0 ms</code>).</li>
  <li><strong>Gate 4:</strong> Queue wait math under <code>MARKETING_BULK = 2,000</code> slow SMTP jobs (<code>400 ms</code> each) and <code>8</code> workers when P0 arrives at <code>t = 50 ms</code>: Single FIFO forces P0 behind <code>250</code> waves (<code>99,950 ms</code> wait); Strict Priority AND single Bulkhead (<code>5E+3P</code>) STILL make P0 Email wait <code>400 - 50 = 350 ms</code> behind an already-running bulk SMTP job (non-preemptive workers!); only a Dedicated P0 Email Pool (<code>3 P0-E + 3 Bulk-E + 2 Push</code>) drops both P0 Push and P0 Email queue wait to <code>0 ms</code>.</li>
</ul></div>

<div class="callout danger"><p><strong>Tier 3 Hint — Redis 8.2.2, SQLite &amp; Lua implementation details:</strong></p>
<ul>
  <li><strong>Gate 2 (Redis + Lua):</strong> Launch two temporary Redis instances via <code>batRedisTam(18721)</code> and <code>batRedisTam(18722, ['--maxmemory', '2mb', '--maxmemory-policy', 'volatile-lru'])</code> from <code>cong-cu/redis-tam.mjs</code> (always shut down inside <code>finally</code>, ports strictly in <code>18700–18749</code>). Use <code>redis.call('MEMORY', 'USAGE', key)</code> and <code>redis.call('OBJECT', 'ENCODING', key)</code>. Release the backfill lock only via Lua comparing the random token (<code>if redis.call('GET', KEYS[1]) == ARGV[1] then return redis.call('DEL', KEYS[1]) else return 0 end</code>) — never blind <code>DEL</code>.</li>
  <li><strong>Gate 2 &amp; 3 (HMAC Cursors):</strong> Sign base64url JSON payloads with <code>crypto.createHmac('sha256', secret)</code> and verify signatures with <code>crypto.timingSafeEqual</code> (checking buffer lengths first). Always check <code>uid</code> and <code>exp</code> before trusting cursor fields.</li>
  <li><strong>Gate 4 (SQLite &amp; IANA):</strong> Extract local wall-clock hour/minute via <code>Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(...)</code>; derive deterministic wake-up jitter from <code>sha256(uid)</code> modulo <code>JITTER_WINDOW_S</code>; map APNs <code>410/400 BadDeviceToken</code> and FCM <code>404 UNREGISTERED</code> to <code>REVOKED</code>, but route FCM <code>400 INVALID_ARGUMENT</code> (<code>payload_too_large</code>) to DLQ while keeping the device token <code>ACTIVE</code>.</li>
</ul></div>

<p><strong>Pagination &amp; Recovery Flow across Hot Redis ZSET, Cold SQLite, and Ranked Session Snapshots (Gates 2 &amp; 3):</strong></p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1. Verify HMAC</span><span class="lz-t">Check signature, <code>uid</code> &amp; <code>exp</code></span><span class="lz-d">Reject tampered, stolen, or expired cursors before touching Redis or SQLite.</span></div>
  <div class="lz-step"><span class="lz-k">2. Hot ZSET / Snapshot</span><span class="lz-t">Read <code>tl:{uid}</code> or session slice</span><span class="lz-d">Chronological mode reads Redis ZSET (<code>score=ts</code>, <code>pad19(id):author</code>); ranked mode slices frozen <code>Session Snapshot</code> with <code>0</code> drift.</span></div>
  <div class="lz-step"><span class="lz-k">3. Dormant Guard</span><span class="lz-t">Single-Flight + <code>SET NX PX</code></span><span class="lz-d">If <code>tl:{uid}</code> expired: serve Page 1 once via Single-Flight, trigger 1 async backfill locked by token-checked Lua; set Negative Sentinel only if <code>following=0</code>.</span></div>
  <div class="lz-step"><span class="lz-k">4. Cold Boundary</span><span class="lz-t">Cross to SQL only if <code>ZCARD &gt;= L</code></span><span class="lz-d">Merge celeb pull posts and step into indexed cold SQL using <code>(ts &lt; ? OR (ts = ? AND id &lt; ?))</code> with zero gaps.</span></div>
</div>

<p><strong>4-Layer Multi-Channel Notification Defense Stack (Gate 4):</strong></p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">L1 · Coalescing &amp; Lease Dedup</span><span class="lz-v">Compress P2 bursts anchored to the first event (<code>14 → 1</code> Push + late inbox upsert); claim deliveries via <code>QUEUED + lease_until_ms → SENT</code> so crashed workers never lose P0 OTPs and replays never duplicate.</span></div>
  <div class="lz-layer"><span class="lz-k">L2 · IANA Quiet Hours &amp; Jitter</span><span class="lz-v">Evaluate overnight quiet windows (<code>22:00–07:00</code>) by real IANA timezone, let P0 bypass, and spread 07:00 AM deferred pushes across a deterministic <code>1,800s–3,600s</code> jitter window (<code>180×–360×</code> peak drop).</span></div>
  <div class="lz-layer"><span class="lz-k">L3 · Channel Bulkheads + P0 Pool</span><span class="lz-v">Isolate Push workers from Email workers AND carve out a dedicated P0 Email pool so <code>2,000–5,000</code> slow newsletter SMTP jobs can never hold up a security OTP by even <code>1 ms</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">L4 · Provider Taxonomy &amp; Sandbox</span><span class="lz-v">Revoke dead tokens (APNs <code>410/400 BadDeviceToken</code>, FCM <code>404 UNREGISTERED</code>), route payload bugs (FCM <code>400 INVALID_ARGUMENT</code>) to DLQ without revoking tokens, scope email suppressions (<code>MARKETING</code> vs <code>ALL</code>), and force non-production email sandboxes.</span></div>
</div>

<h3>4. Grading rubric for Lab 6 (10 points total)</h3>
<p>Grade yourself strictly (passing bar: <strong>8.0 / 10</strong>, with zero float64 post drops, zero live-cursor pagination duplicates, zero false Wi-Fi NAT drops, and zero P0 OTP starvation):</p>

<table>
  <thead>
    <tr><th>Criterion</th><th>Points</th><th>Full marks when…</th><th>Heavy deduction (-1 to -2 pts)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. Hybrid Fan-out, Schema &amp; Hysteresis (6.1)</strong></td><td>2.5</td><td>Locates the U-curve optimum (<code>T=10k</code> at 50% active, shifts to <code>T=25k</code> at 70%); proves SQLite Idempotency + Transactional Outbox + <code>82.4×</code> fewer scanned rows with <code>20/20</code> exact parity and <code>0</code> deleted/blocked leaks; proves Hysteresis cuts flips (<code>7 → 3</code>), transition window hits <code>0</code> dup/missing, and Super-Fan L1 + cap <code>K &lt;= 50</code> cuts <code>120.40 → 1.40 ms</code>.</td><td>Hard-codes <code>T=10k</code> without sweeping active ratio, skips outbox/idempotency, leaks soft-deleted/blocked posts, or omits transition-window dedup.</td></tr>
    <tr><td><strong>2. Redis 8.2.2 ZSET, Float64, HMAC &amp; Backfill (6.2)</strong></td><td>2.5</td><td>Measures real Redis <code>MEMORY USAGE</code> (<code>listpack</code> vs <code>skiplist</code> vs Full JSON = <code>4.7×</code>) and <code>9.4×</code> RAM savings with TTL; reproduces 53-bit float64 collapse (<code>1/5</code>) and fixes via atomic Lua (<code>ZCARD</code>, <code>TTL</code>, 5 same-ms order); proves <code>volatile-lru</code> vs <code>noeviction</code> OOM; walks <code>88/88</code> hot→cold with HMAC cursor (<code>0</code> dup/missing); tames <code>6/10</code> dormant retries to <code>1+1</code> while preserving <code>u_celeb_fan</code>.</td><td>Stores full JSON without TTL, puts raw 64-bit Snowflake in ZSET <code>score</code>, uses timestamp-only cursor, uses blind <code>DEL</code> on lock, or sets Negative Sentinel on celeb-only users.</td></tr>
    <tr><td><strong>3. 2-Stage Ranking, Snapshot &amp; 5-Layer Anti-Spam (6.3)</strong></td><td>2.5</td><td>Proves 2-Stage Hybrid stays inside <code>150 ms</code> SLO even when stress <code>1,000</code> breaks 1-Stage (<code>234.0 ms</code>); proves Wilson 95%, diversity cap, and Session Snapshot fixing Live Cursor drift (<code>0</code> dup/skipped, <code>CURSOR_USER_MISMATCH</code>); quarantines <code>60/120</code> bots and demotes rage-bait with <code>0/12</code> false drops for verified FPTU Wi-Fi NAT students.</td><td>Uses Live Score Cursor for ranked pages, drops verified Wi-Fi NAT students under a blind Subnet Cap, or leaks exact anti-spam thresholds to bots.</td></tr>
    <tr><td><strong>4. Multi-Channel Cost, Dedup, Quiet Hours &amp; Bulkheads (6.4)</strong></td><td>2.5</td><td>Quantifies <code>65.3%</code> delivery cut, SMS savings (<code>9.8×</code>), and 07:00 AM jitter (<code>180×/360×</code>); proves anchor-first coalescing (<code>14 → 1</code> + late upsert), lease dedup reclaim with <code>0</code> plaintext OTP leaks, IANA quiet hours, and scoped suppression; proves only Bulkhead + Dedicated P0 Pool yields <code>0 ms</code> P0 Email wait, and keeps FCM <code>400</code> token <code>ACTIVE</code>.</td><td>Sends P2 via SMS, uses permanent dedup without lease, hardcodes UTC+7 without jitter, stops at single Bulkhead leaving P0 Email blocked, or revokes token on FCM <code>400</code> payload bug.</td></tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap — stuffing 64-bit Snowflake IDs into Redis ZSET <code>score</code>, or paginating a ranked feed with a Live Score Cursor.</strong> Both bugs look clean in small local tests and silently corrupt production feeds: (1) Redis ZSET <code>score</code> is an IEEE 754 64-bit float with only 53 bits of integer precision (<code>Number.MAX_SAFE_INTEGER = 9,007,199,254,740,991</code>). Around <code>2.7 × 10^17</code> (between <code>2^57</code> and <code>2^58</code>), adjacent float64 values sit <code>32</code> units apart (<code>64</code> once past <code>2^58</code>). IDs from <em>different</em> milliseconds differ by at least <code>2^22</code> so float64 still separates them, but IDs generated in the <strong>same millisecond (or with close sequence numbers)</strong> — like five consecutive 64-bit Snowflake IDs (<code>272630181527621632..636</code>) — all round to the exact same float64 score, so <code>ZREVRANGEBYSCORE (score -inf</code> drops 4 out of 5 posts! Moreover, the score Redis returns is rounded and no longer equals the real 64-bit ID, so it cannot be used as an exact pagination key even across different milliseconds. Always store <code>timestamp_ms</code> in <code>score</code> and <code>pad19(snowflake):authorId</code> in <code>member</code>. (2) On a ranked feed, post scores change every second while a user reads Page 1. Querying Page 2 with <code>WHERE score &lt; lastP1Score</code> repeats posts that fell below the cutoff (<code>#3105</code>) and skips posts that jumped above it (<code>#3112</code>) or were deferred by author diversity (<code>#3106</code>). Freeze the ranked order in an HMAC-bound <strong>Session Snapshot</strong> instead.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — applying an IP Subnet Cap blindly to university Wi-Fi NAT, or assuming a single Channel Bulkhead protects P0 Email from slow newsletters.</strong> (1) On a campus Wi-Fi NAT gateway like FPTU (<code>103.101.160.0/24</code>), dozens of verified students share one public IP subnet. Applying <code>MAX_PER_SUBNET = 3</code> indiscriminately silently erases legitimate student engagement — restrict subnet caps to low-trust accounts (<code>trust_weight &lt; 0.7</code>). (2) Even after separating Push workers from Email workers (<code>5E + 3P</code>), workers are <em>non-preemptive</em>: if all 5 Email workers are mid-flight on <code>400–600 ms</code> newsletter SMTP connections when a P0 OTP arrives at <code>t = 50 ms</code>, the OTP STILL waits <code>350–550 ms</code>! Carve out a <strong>Dedicated P0 Email Pool</strong> so bulk traffic can never occupy P0 slots. Equally critical: never use permanent dedup rows without a short lease — if a worker crashes before calling the mail API, a permanent row drops the user's OTP forever.</p></div>

<div class="callout warn"><p><strong>What if… &amp; Attacker's perspective across all four gates:</strong> (1) <em>What if a celebrity posts during a traffic surge or an engagement formula optimizes the wrong metric?</em> Historically, <strong>Twitter's "Timelines at Scale"</strong> (Raffi Krikorian, QCon 11/2012, InfoQ 2013) documented ~300,000 QPS timeline reads vs ~4,000–6,000 QPS writes and why mega-follower accounts caused severe fan-out worker lag until migrated to a hybrid pull merge. On the ranking side, <strong>YouTube (8/2012, Eric Meyerson)</strong> had to abandon raw views/clicks for <em>Watch Time</em> because clickbait thumbnails inflated clicks while viewers bounced immediately; and <strong>Facebook's 11/01/2018 MSI update</strong> (<em>The Facebook Files</em>, WSJ 9/2021) demonstrated Goodhart's Law in action when heavy weights on comments and angry reactions amplified divisive rage-bait — which is why Gate 3 pairs positive signals with Wilson lower bounds, dwell-time gates, and heavy negative demotion. (2) <em>What if a deploy race or un-sandboxed dev test hits your feed or notifications?</em> Look at two real incidents from <code>cuongthai.com</code>: on <strong>03/07/2026</strong>, two push-triggered deploys raced and left the database schema behind the new backend image, causing the feed to return HTTP <code>500</code> (fixed via single manual deploy script + expand-and-contract migrations); and on <strong>10/10/2026</strong>, local dev/test ran against real credentials, leaving 98 test files on production R2 and firing real automated report emails that bounced to fake addresses (fixed via mandatory storage + email sandboxes outside production). Also remember Cloudflare cuts requests over <code>~100–125 s</code> (HTTP <code>524</code>), so synchronous dormant backfills or synchronous newsletter sends inside an HTTP handler will time out under DB contention. (3) <em>How do attackers chain all four gates?</em> They create Sybil accounts just below the fan-out threshold to amplify writes (Gate 1), replay expired or forged <code>src=cold</code> cursors to DoS your SQLite/PostgreSQL cold archive (Gate 2 — why HMAC signatures must be paired with rate limits from Chapter 5!), rent click farms that sleep <code>2.1 s</code> to bypass naive dwell gates (Gate 3 — caught by Subnet Cap on low-trust accounts + Velocity Freeze), and trigger SMS pumping / toll fraud or leak OTPs via push previews on lock screens (Gate 4 — defeated by restricting SMS to rate-limited P0, sending neutral Push templates, and never logging plaintext OTPs).</p></div>

<h3>✅ Reference solution (read only after trying)</h3>
<p>The complete runnable solution (1,218 lines covering all four gates — SQLite Outbox/Idempotency, Hysteresis, Super-Fan, Redis 8.2.2 <code>MEMORY USAGE</code> + <code>volatile-lru</code>/<code>noeviction</code>, hot→cold cursor traversal, dormant Single-Flight + Negative Sentinel, 5-layer NAT-safe anti-spam, anchor coalescing, Lease Dedup, IANA quiet hours, and provider error taxonomy) is saved in <code>chay/sysd-6-5-lab/02-loi-giai-tham-khao.mjs</code>. Running it requires <strong>Node 22.13+ (or 23.4+)</strong> so <code>node:sqlite</code> works without flags (older Node 22.5–22.12 needs <code>--experimental-sqlite</code> for Gates 1 and 4), plus <code>redis-server</code> on PATH, <code>ioredis</code> 5, and <code>cong-cu/redis-tam.mjs</code> (temporary Redis ports <code>18721–18722</code> stay inside <code>18700–18749</code> and shut down cleanly inside <code>finally</code>):</p>

<pre><code class="language-bash">node chay/sysd-6-5-lab/02-loi-giai-tham-khao.mjs</code></pre>

<p>Instead of dumping all 1,218 lines onto this page, below are the <strong>four core mechanisms</strong> (one ~30–40 line excerpt per gate) taken verbatim from <code>chay/sysd-6-5-lab/02-loi-giai-tham-khao.mjs</code>:</p>

<p><strong>1. Gate 1 (6.1) — Sweeping the U-curve fan-out optimum:</strong></p>
<pre><code class="language-javascript">// Core excerpt 1/4 — Gate 1 (6.1): U-curve fan-out sweep (lines 90-128 of 02-loi-giai-tham-khao.mjs)
const tiers = [
  { name: '0-1k', maxF: 1_000, share: 0.80, avgF: 120 },
  { name: '1k-5k', maxF: 5_000, share: 0.12, avgF: 2_200 },
  { name: '5k-10k', maxF: 10_000, share: 0.045, avgF: 7_000 },
  { name: '10k-25k', maxF: 25_000, share: 0.020, avgF: 16_000 },
  { name: '25k-150k', maxF: 150_000, share: 0.013, avgF: 65_000 },
  { name: '&gt;150k', maxF: Infinity, share: 0.002, avgF: 600_000 },
];

const thresholds = [
  { label: 'Pure Pull (T=0)', t: 0, pullExtraOps: 180 },
  { label: 'Hybrid T=1k', t: 1_000, pullExtraOps: 36 },
  { label: 'Hybrid T=5k', t: 5_000, pullExtraOps: 14 },
  { label: 'Hybrid T=10k', t: 10_000, pullExtraOps: 7 },
  { label: 'Hybrid T=25k', t: 25_000, pullExtraOps: 3 },
  { label: 'Hybrid T=150k', t: 150_000, pullExtraOps: 1 },
  { label: 'Pure Push (T=inf)', t: Infinity, pullExtraOps: 0 },
];

let best = null;
for (const sc of thresholds) {
  let pushWritesActiveDay = 0;
  for (const tr of tiers) {
    if (tr.maxF &lt;= sc.t) {
      pushWritesActiveDay += CFG.postsPerDay * tr.share * tr.avgF * CFG.activeRatio;
    }
  }
  const peakPushWps = (pushWritesActiveDay / 86_400) * CFG.peakMult;
  const peakReadOps = peakReadsPerSec * (1 + sc.pullExtraOps);
  const totalRedisOps = peakPushWps + peakReadOps;
  const workers = peakPushWps &gt; 0 ? Math.max(1, Math.ceil(peakPushWps / 25_000)) : 0;
  const shards = Math.max(1, Math.ceil(totalRedisOps / 80_000));
  const cost = workers * 80 + shards * 220;
  if (!best || cost &lt; best.cost) best = { ...sc, workers, shards, cost };
}</code></pre>

<p><strong>2. Gate 2 (6.2) — Reproducing the 53-bit float64 Snowflake trap and fixing it with atomic Lua (<code>ZADD</code> + trim + TTL):</strong></p>
<pre><code class="language-javascript">// Core excerpt 2/4 — Gate 2 (6.2): 53-bit float64 Snowflake trap vs atomic Lua ZADD/trim/TTL (lines 414-449)
const sameMsTs = 1_765_000_100_500;
const snowIds = [0n, 1n, 2n, 3n, 4n].map((k) =&gt; 272_630_181_527_621_632n + k);
for (const sid of snowIds) {
  await redis.zadd('tl:bug:float64', sid.toString(), sid.toString());
}
const bugEntries = await redis.zrevrange('tl:bug:float64', 0, -1, 'WITHSCORES');
const bugScores = new Set();
for (let i = 1; i &lt; bugEntries.length; i += 2) bugScores.add(bugEntries[i]); // collapses to 1/5 score
const bugNextPage = await redis.zrevrangebyscore('tl:bug:float64', &#96;(&#36;{bugEntries[1]}&#96;, '-inf'); // drops 4 posts!

const PUSH_TIMELINE_LUA = &#96;
  local key = KEYS[1]
  local score = tonumber(ARGV[1])
  local member = ARGV[2]
  local maxLen = tonumber(ARGV[3])
  local ttlSec = tonumber(ARGV[4])
  redis.call('ZADD', key, score, member)
  local count = redis.call('ZCARD', key)
  if count &gt; maxLen then
    redis.call('ZREMRANGEBYRANK', key, 0, count - maxLen - 1)
  end
  redis.call('EXPIRE', key, ttlSec)
  return redis.call('ZCARD', key)
&#96;;
const tlLuaKey = 'tl:{u_lua}';
for (let i = 0; i &lt; 60; i++) {
  const sid = 272_630_181_527_620_000n + BigInt(i);
  await redis.eval(PUSH_TIMELINE_LUA, 1, tlLuaKey, baseTs + i * 100, &#96;&#36;{pad19(sid)}:dev_1&#96;, CFG.hotCap, CFG.ttlSeconds);
}
for (const sid of snowIds) {
  await redis.eval(PUSH_TIMELINE_LUA, 1, tlLuaKey, sameMsTs, &#96;&#36;{pad19(sid)}:dev_2&#96;, CFG.hotCap, CFG.ttlSeconds);
}
const luaTop5 = await redis.zrevrange(tlLuaKey, 0, 4);
const luaOrderOk = luaTop5.every((m, idx) =&gt; m.startsWith(pad19(snowIds[4 - idx])));</code></pre>

<p><strong>3. Gates 2 &amp; 3 (6.2–6.3) — Signing/verifying HMAC cursors and freezing ranked Session Snapshots:</strong></p>
<pre><code class="language-javascript">// Core excerpt 3/4 — Gates 2 &amp; 3 (6.2-6.3): HMAC cursor sign/verify + Session Snapshot (lines 56-76 &amp; 820-838)
function signCursor(obj) {
  const payload = Buffer.from(JSON.stringify(obj)).toString('base64url');
  const sig = crypto.createHmac('sha256', HMAC_SECRET).update(payload).digest('base64url');
  return &#96;&#36;{payload}.&#36;{sig}&#96;;
}

function verifyCursor(token, expectedUid, nowMs) {
  const parts = String(token || '').split('.');
  if (parts.length !== 2) return { ok: false, err: 'INVALID_CURSOR_FORMAT' };
  const [payload, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', HMAC_SECRET).update(payload).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return { ok: false, err: 'INVALID_CURSOR_SIGNATURE' };
  }
  const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
  if (data.uid !== expectedUid) return { ok: false, err: 'CURSOR_USER_MISMATCH' };
  if (data.exp &lt;= nowMs) return { ok: false, err: 'CURSOR_EXPIRED' };
  return { ok: true, data };
}

// Freeze ranked order into an HMAC-bound Session Snapshot (Gate 3)
const snapshotOrder = rankedT0.map((x) =&gt; x.id);
const snapCursor = signCursor({ uid: 'u_cuong', sid: 'sess_42', off: 5, exp: nowMs + 600_000 });
const snapWrongUid = verifyCursor(snapCursor, 'u_other_user', nowMs); // CURSOR_USER_MISMATCH

// Mid-scroll score mutation breaks Live Cursor, while Session Snapshot keeps 0 duplicates / 0 skips
const liveP2 = rankedT1.filter((r) =&gt; r.score &lt; lastP1Score).slice(0, 5).map((r) =&gt; r.id);
const liveDups = liveP2.filter((id) =&gt; page1Ids.has(id));
const liveSkipped = rankedT1.filter((r) =&gt; r.score &gt;= lastP1Score &amp;&amp; !page1Ids.has(r.id)).map((r) =&gt; r.id);

const vSnap = verifyCursor(snapCursor, 'u_cuong', nowMs);
const snapP2 = snapshotOrder.slice(vSnap.data.off, vSnap.data.off + 5);
const snapDups = snapP2.filter((id) =&gt; page1Ids.has(id));</code></pre>

<p><strong>4. Gate 4 (6.4) — Isolating P0 OTPs with Channel Bulkhead + Dedicated P0 Pool:</strong></p>
<pre><code class="language-javascript">// Core excerpt 4/4 — Gate 4 (6.4): Queue isolation — Single FIFO vs Bulkhead vs Dedicated P0 Pool (lines 1112-1140)
// Discrete-event model: MARKETING_BULK emails (EMAIL_LATENCY_MS) arrive at t=0;
// 1 P0 Push + 1 P0 Email + 1 P2 Push arrive at t=50 ms.
function simQueue(mode) {
  const arriveP0 = 50;
  const bulkEmails = CFG.marketingBulk;
  const eLat = CFG.emailLatencyMs;
  const pLat = CFG.pushLatencyMs;
  if (mode === 'SINGLE_FIFO') {
    // All 8 workers drain bulkEmails first -&gt; P0 sits behind the entire backlog
    const wavesBefore = Math.floor(bulkEmails / CFG.totalWorkers);
    const wait = Math.max(0, wavesBefore * eLat - arriveP0);
    return { p0PushWait: wait, p0PushTotal: wait + pLat, p0EmailWait: wait, p0EmailTotal: wait + eLat };
  }
  if (mode === 'STRICT_SHARED') {
    // All 8 workers are mid-flight on a bulk SMTP job (0..eLat) at t=50 -&gt; P0 waits (eLat - 50)
    const wait = Math.max(0, eLat - arriveP0);
    return { p0PushWait: wait, p0PushTotal: wait + pLat, p0EmailWait: wait, p0EmailTotal: wait + eLat };
  }
  if (mode === 'BULKHEAD_5E_3P') {
    // Push has 3 dedicated workers (idle -&gt; 0 ms), but all 5 Email workers are busy on bulk SMTP at t=50!
    const emailWait = Math.max(0, eLat - arriveP0);
    return { p0PushWait: 0, p0PushTotal: pLat, p0EmailWait: emailWait, p0EmailTotal: emailWait + eLat };
  }
  // BULKHEAD_P0_POOL: 3 P0-Email + 3 Bulk-Email + 2 Push -&gt; 0 ms queue wait for BOTH P0 Push &amp; P0 Email!
  return { p0PushWait: 0, p0PushTotal: pLat, p0EmailWait: 0, p0EmailTotal: eLat };
}

const qFifo = simQueue('SINGLE_FIFO');
const qStrict = simQueue('STRICT_SHARED');
const qBulk = simQueue('BULKHEAD_5E_3P');
const qP0Pool = simQueue('BULKHEAD_P0_POOL');</code></pre>

<p>Read the rest of the implementation (SQLite schemas, Hysteresis transitions, Redis <code>MEMORY USAGE</code>, hot→cold SQLite walk, dormant lock Lua unlock, 5-layer NAT-safe anti-spam, Lease Dedup, IANA quiet hours, and APNs/FCM error taxonomy) directly in <code>chay/sysd-6-5-lab/02-loi-giai-tham-khao.mjs</code>.</p>

<p>Real default-run output measured on the authoring machine (macOS arm64, Node v26.8.1, Redis 8.2.2 — your micro-benchmark milliseconds and probabilistic <code>skiplist</code> bytes will vary slightly, while every architectural invariant stays deterministic):</p>
<div class="out">=== LOI GIAI THAM KHAO LAB 6 — DEVPULSE (TONG HOP BAI 6.1 -&gt; 6.4) ===

=== CUA 1 (6.1): MO HINH DU LIEU, FAN-OUT LAI, HYSTERESIS &amp; SUPER-FAN ===
[1A] Quy mo DevPulse: total=6,000,000, DAU=2,000,000, 14d-AU=3,000,000 (50%), posts/day=1,200,000, reads/day=120,000,000, peakRead=6,944 QPS
     Gia dinh uoc luong: 25,000 ghi/s/worker ($80/thang), 80,000 ops/s/Redis shard ($220/thang), 64 B/muc ZSET.
     Pure Pull (T=0)    | peakPush=        0 w/s | peakReadOps=1,256,944 ops/s | workers= 0 | shards=16 | cost=$3,520/mo
     Hybrid T=1k        | peakPush=    3,333 w/s | peakReadOps=  256,944 ops/s | workers= 1 | shards= 4 | cost=$960/mo
     Hybrid T=5k        | peakPush=   12,500 w/s | peakReadOps=  104,167 ops/s | workers= 1 | shards= 2 | cost=$520/mo
     Hybrid T=10k       | peakPush=   23,438 w/s | peakReadOps=   55,556 ops/s | workers= 1 | shards= 1 | cost=$300/mo
     Hybrid T=25k       | peakPush=   34,549 w/s | peakReadOps=   27,778 ops/s | workers= 2 | shards= 1 | cost=$380/mo
     Hybrid T=150k      | peakPush=   63,889 w/s | peakReadOps=   13,889 ops/s | workers= 3 | shards= 1 | cost=$460/mo
     Pure Push (T=inf)  | peakPush=  105,556 w/s | peakReadOps=    6,944 ops/s | workers= 5 | shards= 2 | cost=$840/mo
     -&gt; Diem toi uu duong cong chu U: Hybrid T=10k ($300/thang, 1 workers, 1 shards).
     1 bai tac gia 1,500,000 follower (Pure Push): 1,500 lo x 1,000 | 30.0s all / 15.0s active (@50k w/s) | lang phi 750,000 ghi ngu | +91.6 MiB RAM
[1B] SQLite Outbox+Idempotency: dev_100 lan 1 (outbox=true) | lan 2 trung (dedup=true, outbox=false) | celeb_1 (tier=pull, outbox=false) | tong dong outbox=1
     Pure Pull quet 8,242 dong (TEMP B-TREE=CO) vs Hybrid quet 100 dong (giam 82.4x) | khop Top 20=CO (20/20) | top1=celeb_1 | lo xoa/chan=0
[1C] Hysteresis (8,000..12,000): 1 nguong 10k=7 lan doi tang vs Hysteresis=3 lan | Chuyen tiep push-&gt;pull: trung 2-&gt;0 | pull-&gt;push: mat 2-&gt;0
     Super-Fan K=300 (mo hinh gia dinh): tuan tu=120.40 ms -&gt; pipeline=12.40 ms -&gt; L1 RAM + cap K&lt;=50=1.40 ms (K=5,25,50,150,300)

=== CUA 2 (6.2): REDIS 8.2.2 ZSET, BAY FLOAT64, CON TRO HMAC &amp; BACKFILL NGU ===
[2A] Redis 8.2.2 zset-max-listpack-entries=128 (do that MEMORY USAGE):
     postId L=100        : 3,616 B (36.2 B/muc, listpack)
     postId L=500        : 56,072 B (112.1 B/muc, skiplist)
     postId:author L=500 : 62,472 B (124.9 B/muc, skiplist)
     Full JSON L=500     : 294,472 B (588.9 B/muc, skiplist, gap 4.7x postId:author)
     Ngan sach RAM (6,000,000 user, HA 2.7x, $520/node 64GiB gia dinh): Full JSON khong TTL=1645.5 GiB tho / $36,400/mo -&gt; postId:author + TTL 14d (3,000,000 active)=174.5 GiB tho / $4,160/mo (giam 9.4x RAM)
[2B] Bay float64 53-bit: 5 Snowflake lien tiep -&gt; 1/5 score phan biet | ZREVRANGEBYSCORE (272630181527621632 -inf tra 0 bai (mat 4 bai!)
     Lua nguyen tu (score=ts, member=pad19(id):author): ZCARD=40 (cap=40), TTL=1209600s, giu du 5 bai cung ms dung thu tu=CO
     maxmemory=2mb: volatile-lru evicted_keys=258, cfg:fanout:threshold=25000 (con song) | noeviction -&gt; OOM command not allowed when used memory &gt; 'maxmemory'.
[2C] Con tro chi timestamp rot 3 bai cung ms | HMAC (150 ky tu): sua=INVALID_CURSOR_SIGNATURE, doi user=CURSOR_USER_MISMATCH, het han=CURSOR_EXPIRED
     Quet 9 trang xuyen nong-lanh: thu 88/88 (hot=40, cold=36, celeb=12) | trung=0 | thieu=0 | khop 100%=CO | cold SQL=5
     Nguoi dung ngu (6 retry dong thoi): khong khoa=6 backfill nang -&gt; co Single-flight+SET NX PX: Trang1_DB=1, AsyncBackfill=1, ZCARD=40, TTL=1209600s, doc tiep=hot_redis
     Negative Sentinel u_newbie: DB=1/6 (chan 5 tai Redis) | u_celeb_fan: ZCARD=0, sentinel=0, nhan=10 bai pull

=== CUA 3 (6.3): XEP HANG 2 TANG, SESSION SNAPSHOT &amp; CHONG SPAM 5 LOP ===
[3A] Ngan sach do tre uoc luong don luong (SLO p99 &lt;= 150 ms, peak=6,944 QPS, cache=45%):
     Pure Online Heavy (2000)   | est=414.0 ms (VO ) | CPU=360.0 ms | 0%cache=261 node ($83,520) | +cache=144 node ($46,080)
     1-Stage Heavy (500)        | est=144.0 ms (DAT) | CPU= 90.0 ms | 0%cache= 66 node ($21,120) | +cache= 36 node ($11,520)
     2-Stage Hybrid (500-&gt;80)   | est= 70.4 ms (DAT) | CPU= 16.4 ms | 0%cache= 12 node ($3,840) | +cache=  7 node ($2,240)
[3B] Wilson 95%: 1/1 (100%)=20.7% &lt; 180/720 (25.0%)=22.0% | Chrono Top3=[3101,3102,3103] (spam!) | Naive #1=3108 (viral_old, 120h)
     Hybrid+Diversity P1=[3110,3104,3107,3105,3111] (eng_core max 2/trang) | Live Cursor P2=[3108,3109,3103,3102,3105] (Trung=1 [3105], Bo sot=2 [3112,3106])
     Session Snapshot P2=[3112,3108,3109,3103,3102] (HMAC+uid=CO, Trung=0, Bo sot=0, chan u_other_user=CURSOR_USER_MISMATCH) | Bench: 500 bai=0.140 ms vs 5000 bai=1.031 ms (7.3x)
[3C] Phong thu 5 lop (60 bot): #1=3002(REAL_ENG_1, effPos=52.0) | #2=3003(REAL_ENG_2, effPos=38.0) | #3001 SPAM=QUARANTINED (loai Dwell=33, Subnet tw&lt;0.7=21, effPos=0.72) | #3004=DEMOTED(neg_signals)
     Kiem chung 12 SV xac thuc (tw=1.0) chung Wi-Fi NAT 103.101.160.0/24 (&gt;cap 3) tren #3002: bi loai o Lop 3=0/12 (effPos=52.0 giu nguyen!)

=== CUA 4 (6.4): HE THONG BAO DA KENH, LEASE DEDUP, GIO YEN LANG &amp; BULKHEAD ===
[4A] Luong giao/ngay (24,000,000 su kien tho): Ngay tho=56,400,000 -&gt; Toi uu=19,596,000 (giam 65.3%)
     Chi phi 30 ngay (gia dinh): Loi In-App+Push+Email $22,320 -&gt; $6,072 (3.7x) | Co SMS $1,642,320 -&gt; $168,072 (9.8x)
     Bao 07:00 AM (1,060,080 tin hoan): TB=87.6 msg/s | khong jitter (10s)=106,008 msg/s (1,210x TB) -&gt; co jitter 1800s=589 msg/s (giam 180x)
[4B] Gom lo neo dau: 14 like -&gt; 1 Push (nen 92.9%), like muon upsert inbox="An, Binh va 13 nguoi khac da thich bai #3002" (0 Push moi)
     Lease Dedup: RECLAIMED (reclaimed=1), replay bi chan=3, dong lo ma OTP tho=0 | IANA VN=23:15 (quiet=true, u_lan P2 hoan-&gt;07:24:16) vs NY=12:15
     Scoped Email Suppression: minh(MARKETING_UNSUB) P3=SUPPRESSED(MARKETING_UNSUB) / P1=SENT | bounced(ALL) P1=SUPPRESSED(HARD_BOUNCE_PERMANENT) (In-App van song)
[4C] Hang doi (2,000 email bulk @ 400 ms, 8 worker):
     1 FIFO chung          : P0 Push=99,950/99,955 ms | P0 Email=99,950/100,350 ms
     Strict Priority chung : P0 Push=350/355 ms | P0 Email=350/750 ms
     Bulkhead (5E+3P)+WRR  : P0 Push=0/5 ms | P0 Email=350/750 ms
     Bulkhead+Pool P0 rieng: P0 Push=0/5 ms | P0 Email=0/400 ms
     Phan loai loi nha cung cap: REVOKED=3 (0 retry) | FCM 400 payload-&gt;DLQ=1 (giu token ACTIVE!) | 503-&gt;DLQ=1 | 429-&gt;DELIVERED=1 | Cuoi: ACTIVE=4, DLQ=2

=== KET LUAN: CA 4 CUA CHUONG 6 DEU DAT CHUAN ===</div>

<p><strong>Now run the 5-dimension stress test</strong> (raising active ratio to <code>70%</code>, celebrity followers to <code>4,000,000</code>, shrinking <code>HOT_CAP</code> to <code>25</code> with <code>10</code> concurrent dormant retries, doubling ranking candidates to <code>1,000 → 150</code> and bots to <code>120</code>, and stressing notifications with <code>5,000</code> bulk emails at <code>600 ms</code> SMTP and a <code>3,600 s</code> jitter window):</p>

<pre><code class="language-bash">ACTIVE_RATIO=0.70 CELEB_FOLLOWERS=4000000 HOT_CAP=25 CONCURRENT_RETRIES=10 CANDIDATE_K=1000 HEAVY_K=150 BOT_COUNT=120 MARKETING_BULK=5000 EMAIL_LATENCY_MS=600 JITTER_WINDOW_S=3600 node chay/sysd-6-5-lab/02-loi-giai-tham-khao.mjs</code></pre>

<p>Real stress-run output on the authoring machine (macOS arm64, Node v26.8.1, Redis 8.2.2):</p>
<div class="out">=== LOI GIAI THAM KHAO LAB 6 — DEVPULSE (TONG HOP BAI 6.1 -&gt; 6.4) ===

=== CUA 1 (6.1): MO HINH DU LIEU, FAN-OUT LAI, HYSTERESIS &amp; SUPER-FAN ===
[1A] Quy mo DevPulse: total=6,000,000, DAU=2,000,000, 14d-AU=4,200,000 (70%), posts/day=1,200,000, reads/day=120,000,000, peakRead=6,944 QPS
     Gia dinh uoc luong: 25,000 ghi/s/worker ($80/thang), 80,000 ops/s/Redis shard ($220/thang), 64 B/muc ZSET.
     Pure Pull (T=0)    | peakPush=        0 w/s | peakReadOps=1,256,944 ops/s | workers= 0 | shards=16 | cost=$3,520/mo
     Hybrid T=1k        | peakPush=    4,667 w/s | peakReadOps=  256,944 ops/s | workers= 1 | shards= 4 | cost=$960/mo
     Hybrid T=5k        | peakPush=   17,500 w/s | peakReadOps=  104,167 ops/s | workers= 1 | shards= 2 | cost=$520/mo
     Hybrid T=10k       | peakPush=   32,813 w/s | peakReadOps=   55,556 ops/s | workers= 2 | shards= 2 | cost=$600/mo
     Hybrid T=25k       | peakPush=   48,368 w/s | peakReadOps=   27,778 ops/s | workers= 2 | shards= 1 | cost=$380/mo
     Hybrid T=150k      | peakPush=   89,444 w/s | peakReadOps=   13,889 ops/s | workers= 4 | shards= 2 | cost=$760/mo
     Pure Push (T=inf)  | peakPush=  147,778 w/s | peakReadOps=    6,944 ops/s | workers= 6 | shards= 2 | cost=$920/mo
     -&gt; Diem toi uu duong cong chu U: Hybrid T=25k ($380/thang, 2 workers, 1 shards).
     1 bai tac gia 4,000,000 follower (Pure Push): 4,000 lo x 1,000 | 80.0s all / 56.0s active (@50k w/s) | lang phi 1,200,000 ghi ngu | +244.1 MiB RAM
[1B] SQLite Outbox+Idempotency: dev_100 lan 1 (outbox=true) | lan 2 trung (dedup=true, outbox=false) | celeb_1 (tier=pull, outbox=false) | tong dong outbox=1
     Pure Pull quet 8,242 dong (TEMP B-TREE=CO) vs Hybrid quet 100 dong (giam 82.4x) | khop Top 20=CO (20/20) | top1=celeb_1 | lo xoa/chan=0
[1C] Hysteresis (8,000..12,000): 1 nguong 10k=7 lan doi tang vs Hysteresis=3 lan | Chuyen tiep push-&gt;pull: trung 2-&gt;0 | pull-&gt;push: mat 2-&gt;0
     Super-Fan K=300 (mo hinh gia dinh): tuan tu=120.40 ms -&gt; pipeline=12.40 ms -&gt; L1 RAM + cap K&lt;=50=1.40 ms (K=5,25,50,150,300)

=== CUA 2 (6.2): REDIS 8.2.2 ZSET, BAY FLOAT64, CON TRO HMAC &amp; BACKFILL NGU ===
[2A] Redis 8.2.2 zset-max-listpack-entries=128 (do that MEMORY USAGE):
     postId L=100        : 3,616 B (36.2 B/muc, listpack)
     postId L=500        : 54,472 B (108.9 B/muc, skiplist)
     postId:author L=500 : 68,872 B (137.7 B/muc, skiplist)
     Full JSON L=500     : 296,072 B (592.1 B/muc, skiplist, gap 4.3x postId:author)
     Ngan sach RAM (6,000,000 user, HA 2.7x, $520/node 64GiB gia dinh): Full JSON khong TTL=1654.4 GiB tho / $36,400/mo -&gt; postId:author + TTL 14d (4,200,000 active)=269.4 GiB tho / $6,240/mo (giam 6.1x RAM)
[2B] Bay float64 53-bit: 5 Snowflake lien tiep -&gt; 1/5 score phan biet | ZREVRANGEBYSCORE (272630181527621632 -inf tra 0 bai (mat 4 bai!)
     Lua nguyen tu (score=ts, member=pad19(id):author): ZCARD=25 (cap=25), TTL=1209600s, giu du 5 bai cung ms dung thu tu=CO
     maxmemory=2mb: volatile-lru evicted_keys=258, cfg:fanout:threshold=25000 (con song) | noeviction -&gt; OOM command not allowed when used memory &gt; 'maxmemory'.
[2C] Con tro chi timestamp rot 3 bai cung ms | HMAC (150 ky tu): sua=INVALID_CURSOR_SIGNATURE, doi user=CURSOR_USER_MISMATCH, het han=CURSOR_EXPIRED
     Quet 9 trang xuyen nong-lanh: thu 88/88 (hot=25, cold=51, celeb=12) | trung=0 | thieu=0 | khop 100%=CO | cold SQL=7
     Nguoi dung ngu (10 retry dong thoi): khong khoa=10 backfill nang -&gt; co Single-flight+SET NX PX: Trang1_DB=1, AsyncBackfill=1, ZCARD=25, TTL=1209600s, doc tiep=hot_redis
     Negative Sentinel u_newbie: DB=1/10 (chan 9 tai Redis) | u_celeb_fan: ZCARD=0, sentinel=0, nhan=10 bai pull

=== CUA 3 (6.3): XEP HANG 2 TANG, SESSION SNAPSHOT &amp; CHONG SPAM 5 LOP ===
[3A] Ngan sach do tre uoc luong don luong (SLO p99 &lt;= 150 ms, peak=6,944 QPS, cache=45%):
     Pure Online Heavy (2000)   | est=414.0 ms (VO ) | CPU=360.0 ms | 0%cache=261 node ($83,520) | +cache=144 node ($46,080)
     1-Stage Heavy (1000)       | est=234.0 ms (VO ) | CPU=180.0 ms | 0%cache=131 node ($41,920) | +cache= 72 node ($23,040)
     2-Stage Hybrid (1000-&gt;150) | est= 85.0 ms (DAT) | CPU= 31.0 ms | 0%cache= 23 node ($7,360) | +cache= 13 node ($4,160)
[3B] Wilson 95%: 1/1 (100%)=20.7% &lt; 180/720 (25.0%)=22.0% | Chrono Top3=[3101,3102,3103] (spam!) | Naive #1=3108 (viral_old, 120h)
     Hybrid+Diversity P1=[3110,3104,3107,3105,3111] (eng_core max 2/trang) | Live Cursor P2=[3108,3109,3103,3102,3105] (Trung=1 [3105], Bo sot=2 [3112,3106])
     Session Snapshot P2=[3112,3108,3109,3103,3102] (HMAC+uid=CO, Trung=0, Bo sot=0, chan u_other_user=CURSOR_USER_MISMATCH) | Bench: 1000 bai=0.236 ms vs 10000 bai=2.603 ms (11.0x)
[3C] Phong thu 5 lop (120 bot): #1=3002(REAL_ENG_1, effPos=52.0) | #2=3003(REAL_ENG_2, effPos=38.0) | #3001 SPAM=QUARANTINED (loai Dwell=66, Subnet tw&lt;0.7=48, effPos=0.72) | #3004=DEMOTED(neg_signals)
     Kiem chung 12 SV xac thuc (tw=1.0) chung Wi-Fi NAT 103.101.160.0/24 (&gt;cap 3) tren #3002: bi loai o Lop 3=0/12 (effPos=52.0 giu nguyen!)

=== CUA 4 (6.4): HE THONG BAO DA KENH, LEASE DEDUP, GIO YEN LANG &amp; BULKHEAD ===
[4A] Luong giao/ngay (24,000,000 su kien tho): Ngay tho=56,400,000 -&gt; Toi uu=19,596,000 (giam 65.3%)
     Chi phi 30 ngay (gia dinh): Loi In-App+Push+Email $22,320 -&gt; $6,072 (3.7x) | Co SMS $1,642,320 -&gt; $168,072 (9.8x)
     Bao 07:00 AM (1,060,080 tin hoan): TB=87.6 msg/s | khong jitter (10s)=106,008 msg/s (1,210x TB) -&gt; co jitter 3600s=294 msg/s (giam 360x)
[4B] Gom lo neo dau: 14 like -&gt; 1 Push (nen 92.9%), like muon upsert inbox="An, Binh va 13 nguoi khac da thich bai #3002" (0 Push moi)
     Lease Dedup: RECLAIMED (reclaimed=1), replay bi chan=3, dong lo ma OTP tho=0 | IANA VN=23:15 (quiet=true, u_lan P2 hoan-&gt;07:54:16) vs NY=12:15
     Scoped Email Suppression: minh(MARKETING_UNSUB) P3=SUPPRESSED(MARKETING_UNSUB) / P1=SENT | bounced(ALL) P1=SUPPRESSED(HARD_BOUNCE_PERMANENT) (In-App van song)
[4C] Hang doi (5,000 email bulk @ 600 ms, 8 worker):
     1 FIFO chung          : P0 Push=374,950/374,955 ms | P0 Email=374,950/375,550 ms
     Strict Priority chung : P0 Push=550/555 ms | P0 Email=550/1,150 ms
     Bulkhead (5E+3P)+WRR  : P0 Push=0/5 ms | P0 Email=550/1,150 ms
     Bulkhead+Pool P0 rieng: P0 Push=0/5 ms | P0 Email=0/600 ms
     Phan loai loi nha cung cap: REVOKED=3 (0 retry) | FCM 400 payload-&gt;DLQ=1 (giu token ACTIVE!) | 503-&gt;DLQ=1 | 429-&gt;DELIVERED=1 | Cuoi: ACTIVE=4, DLQ=2

=== KET LUAN: CA 4 CUA CHUONG 6 DEU DAT CHUAN ===</div>

<p><strong>Four architectural flips exposed by the stress run (why numbers always beat rules of thumb):</strong></p>
<ul>
  <li><strong>Gate 1 — The U-curve optimum literally moves:</strong> Raising <code>ACTIVE_RATIO</code> from <code>50%</code> to <code>70%</code> pushes <code>T=10k</code> past a single Redis shard boundary (jumping from <code>&#36;300</code> to <code>&#36;600/mo</code>), so the cheapest threshold shifts to <strong><code>Hybrid T=25k</code> (<code>&#36;380/mo</code>)</strong>. Meanwhile a single <code>4M</code>-follower celeb Pure Push balloons to <code>80.0 s</code> all / <code>56.0 s</code> active and <code>+244.1 MiB</code> RAM!</li>
  <li><strong>Gate 2 — Tighter hot window, same zero-gap invariant:</strong> Shrinking <code>HOT_CAP</code> from <code>40</code> to <code>25</code> pushes more items into cold SQLite (<code>hot=25, cold=51, cold SQL=7</code>) while still walking <code>88/88</code> with <code>0</code> duplicates and <code>0</code> misses; <code>10</code> concurrent dormant retries still collapse to <code>1</code> Page-1 DB query + <code>1</code> Async Backfill; and Redis <code>skiplist</code> <code>MEMORY USAGE</code> shifts slightly (<code>62,472 B → 68,872 B</code>) due to probabilistic tower heights — a real-world reminder to keep headroom.</li>
  <li><strong>Gate 3 — 1-Stage breaks SLO, 2-Stage survives, Wi-Fi NAT stays untouched:</strong> At <code>CANDIDATE_K = 1,000</code>, 1-Stage Heavy flips from <code>DAT</code> (<code>144.0 ms</code>) to <strong><code>VO</code> (<code>234.0 ms &gt; 150 ms</code>)</strong>, whereas 2-Stage Hybrid (<code>1,000 → 150</code>) stays inside budget at <code>85.0 ms</code> and costs <code>&#36;4,160/mo</code> (+cache) vs <code>&#36;23,040/mo</code> (<code>5.5×</code> cheaper). Doubling bots to <code>120</code> is still crushed to <code>effPos = 0.72</code> (<code>QUARANTINED</code>) with <code>0/12</code> false drops for FPTU Wi-Fi NAT students.</li>
  <li><strong>Gate 4 — Single FIFO blows past the 180 s OTP TTL:</strong> Under <code>5,000</code> slow newsletter emails (<code>600 ms</code>), Single FIFO stalls P0 OTPs for <strong><code>374.95 s</code> (~6.2 minutes — completely expired!)</strong>. Even <code>Bulkhead (5E+3P) + WRR</code> stalls P0 Email for <code>550 ms</code> (<code>1,150 ms</code> total), while <strong><code>Bulkhead + Dedicated P0 Pool</code></strong> holds P0 Push at <code>0/5 ms</code> and P0 Email at <code>0/600 ms</code>. Expanding jitter to <code>3,600 s</code> halves the 07:00 AM flush spike to <code>294 msg/s</code> (<code>360×</code> below unjittered).</li>
</ul>

<h3>🚀 Stretch challenges (for going deeper)</h3>
<ul>
  <li><strong>Challenge 1 — Live Tombstone Filtering inside Session Snapshots:</strong> Extend <code>giaiCua3XepHang()</code> in <code>chay/sysd-6-5-lab/02-loi-giai-tham-khao.mjs</code> so post <code>#3108</code> is soft-deleted between Page 1 and Page 2. Verify that hydrating Page 2 from <code>snapshotOrder</code> skips <code>#3108</code> and backfills the next valid post from the snapshot without shifting or duplicating any ID.</li>
  <li><strong>Challenge 2 — Weighted Round Robin (WRR) Starvation Proof for P3:</strong> Replace the analytical wait in <code>simQueue()</code> (Gate 4) with a full tick-by-tick priority queue simulator comparing Strict Priority vs WRR (<code>70% P1 / 20% P2 / 10% P3</code>) under continuous P1 load, measuring how many P3 digests complete per minute instead of starving indefinitely.</li>
  <li><strong>Challenge 3 — DST-Safe Wall-Clock Wake-Up Helper:</strong> Notice in <code>getLocalHourMin()</code> that computing tomorrow's 07:00 AM by adding fixed minutes works on normal days, but can drift by <code>±1 hour</code> on the two Daylight Saving Time (DST) transition nights per year in <code>America/New_York</code>. Write an iterative binary-search or hourly-probe UTC resolver using <code>Intl.DateTimeFormat</code> that lands on exact local <code>07:00</code> across both spring-forward and fall-back dates.</li>
</ul>

<h3>🛠 Milestone 6: Feed Architecture, Ranking &amp; Multi-Channel Notification Dossier + ADR-007 for your project</h3>
<p>Extend your existing <code>my-system-design-portfolio/</code> Git repository (tagged <code>milestone-5</code> in <a href="/courses/system-design/learn?lessonSlug=sysd-5-5-lab">Lab 5</a>) by designing the complete <strong>feed/activity stream, ranking/anti-abuse, and multi-channel notification architecture</strong> for the <strong>capstone topic you registered in <a href="/courses/system-design/learn?lessonSlug=sysd-0-8-bat-dau-tai-day">Lesson 0.8</a></strong>:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 · docs/06-feed-and-notifications.md</span><span class="lz-v">Complete Chapter 6 design doc for your topic: U-curve fan-out table (or why Pure Pull suffices at your current scale), PostgreSQL schema (two-way indexes, partial index, outbox, <code>delivery_dedup_locks</code>, scoped <code>email_suppression</code>), Redis ZSET RAM budget + HMAC cursor contract, 2-stage ranking &amp; 5-layer anti-spam rules, and 4-channel notification priority + Bulkhead + Dedicated P0 Pool matrix.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · prototypes/06-chapter6-feed-notify.mjs</span><span class="lz-v">Runnable Node.js + Redis 8 (via <code>cong-cu/redis-tam.mjs</code> or local Docker Redis) + <code>node:sqlite</code> script proving your project's fan-out choice, float64-safe Lua ZSET, HMAC cursor, Session Snapshot or anti-spam check, and lease-based notification dedup + P0 pool isolation.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · prototypes/06-chapter6-feed-notify.txt</span><span class="lz-v">Verbatim terminal output from running your prototype at baseline scale and 3×–5× stress scale.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 · docs/12-adrs/007-feed-ranking-and-notification-bulkheads.md</span><span class="lz-v">One-page ADR recording why you chose Pull vs Hybrid (with exact numeric revisit threshold), <code>pad19(id):author</code> + TTL 14d over Full JSON, Session Snapshot over Live Cursor, low-trust-only Subnet Cap, and Bulkhead + Dedicated P0 Pool over single FIFO — plus rejected alternatives.</span></div>
</div>

<p><strong>What Milestone 6 means for each registered topic:</strong></p>
<table>
  <thead>
    <tr><th>Registered topic (from Lesson 0.8)</th><th>Fan-out &amp; ZSET Storage (6.1–6.2)</th><th>Ranking &amp; Anti-Spam (6.3)</th><th>Multi-Channel Notifications (6.4)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. LabFlow AI at scale (Default)</strong></td><td>Activity feed for 50 universities (lab announcements, IoT anomaly cards, equipment returns): Pull by <code>university_id</code> for small campuses, Hybrid when campus channels exceed threshold; Redis ZSET stores <code>pad19(id):labId</code> + 14d TTL + HMAC cursor across hot/cold SQL</td><td>Priority + freshness scoring surfacing overdue equipment and IoT safety alerts above routine lab updates; Session Snapshot prevents shifting cards while lab managers triage; 5-layer trust check protects FPTU Wi-Fi NAT students</td><td>P0 IoT gas/temperature alarms &amp; booking OTPs on Dedicated P0 Pool (bypass quiet hours); P1 booking confirmations via Email/Push; P2 equipment-ready reminders coalesced; scoped email suppression + dev sandbox</td></tr>
    <tr><td><strong>2. Online Learning &amp; Student Community</strong></td><td>Q&amp;A and course discussion feed: Hybrid fan-out separating regular learners (push) from popular instructors &amp; official university pages (pull); Redis ZSET + dormant-student backfill with Single-Flight + <code>SET NX PX</code></td><td>2-stage ranking combining Wilson 95% helpfulness, recency decay, and author diversity so spam accounts cannot hijack the course feed; low-trust-only Subnet Cap keeps dorm Wi-Fi learners safe</td><td>Coalesce upvotes/replies (<code>14 → 1</code> Push), cross-suppress Push when actively watching a lesson, IANA quiet hours + 07:00 AM jitter for study reminders, separate P0 login OTP pool from P3 course newsletters</td></tr>
    <tr><td><strong>3. Event Ticketing &amp; Clinic Booking</strong></td><td>"Events near you" &amp; clinic announcement feed: Pull/cached city-level ZSETs + HMAC cursors for deep browsing without SQL <code>OFFSET</code></td><td>Score events by availability, recency, and Wilson rating; anti-bot dwell + velocity freeze prevents scalper accounts artificially boosting listings</td><td>P0 ticket/appointment confirmation &amp; OTP on Dedicated P0 Pool (lease dedup so retries never double-send); P1 2-hour appointment reminders respecting IANA timezone; P3 promo emails isolated from P0</td></tr>
    <tr><td><strong>4. Multi-Restaurant Food Delivery</strong></td><td>Home discovery &amp; order-update feed: location-bucketed candidate retrieval + compact ID-only Redis ZSETs + cold SQL fallback</td><td>2-stage ranking (distance + ETA + Wilson review score + negative cancel/refund demotion); Session Snapshot stops restaurants jumping while hungry users scroll Page 2</td><td>P0 driver-arrived &amp; OTP notifications bypass quiet hours on dedicated pool; coalesce multiple order-status pings; cross-suppress Push when order tracking screen is open</td></tr>
    <tr><td><strong>5. Multi-User URL Shortener &amp; File Sharing</strong></td><td>Team link/file activity stream per workspace: Pull for small teams, Hybrid for public collections with huge subscriber counts; HMAC composite cursor</td><td>Surface anomalous click spikes and newly flagged phishing links first using freshness + risk score; anti-spam prevents fake click inflation on trending public bundles</td><td>P0 security alerts (phishing takedown, API key leak) on Dedicated P0 Pool; P2 daily click milestones coalesced into 1 summary; scoped bounce/unsub handling</td></tr>
    <tr><td><strong>6. Self-chosen topic (e.g. SWP391)</strong></td><td>Identify your primary stream/feed, run your own U-curve math, choose Pull vs Hybrid with numeric threshold, and prove float64-safe ZSET + HMAC cursor + dormant recovery</td><td>Define scoring formula (freshness + Wilson + negative signals), prove Session Snapshot vs Live Cursor, and protect shared NAT users from false anti-spam drops</td><td>Map all notifications to P0–P3 × 4 channels, prove anchor coalescing, lease dedup, IANA quiet hours + jitter, Bulkhead + Dedicated P0 Pool, and provider error taxonomy</td></tr>
  </tbody>
</table>

<p>Add the Milestone 6 files right next to <code>milestone-0</code> through <code>milestone-5</code> in <code>my-system-design-portfolio/</code> <em>(illustrative directory tree — not executed by Node; populate with your own topic's numbers rather than copying DevPulse)</em>:</p>

<pre><code class="language-text">my-system-design-portfolio/
  README.md                                                      # Update milestone table: tick Milestone 6
  docs/
    00-overview.md                                               # From Milestone 0
    01-capacity-cost-slo.md                                      # From Milestone 1
    02-scaling-evolution.md                                      # From Milestone 2
    03-building-blocks.md                                        # From Milestone 3
    04-url-shortener-and-links.md                                # From Milestone 4
    05-distributed-rate-limiter.md                               # From Milestone 5
    06-feed-and-notifications.md                                 # NEW: Fan-out U-curve, ZSET RAM, HMAC cursor, 2-Stage Ranking &amp; Notification Bulkheads
    12-adrs/
      001-stage1-single-vps-r2.md                                # From Milestone 0
      002-chapter1-slo-cost-budget.md                            # From Milestone 1
      003-scaling-stage-no-premature-sharding.md                 # From Milestone 2
      004-building-blocks-db-cache-queue-storage-id.md           # From Milestone 3
      005-shareable-links-redirect-analytics-anti-abuse.md       # From Milestone 4
      006-distributed-rate-limiting-and-edge-defense.md          # From Milestone 5
      007-feed-ranking-and-notification-bulkheads.md             # NEW: Pull vs Hybrid threshold, pad19 ZSET, Session Snapshot &amp; Dedicated P0 Pool
  prototypes/
    00-chapter0-audit.mjs                                        # From Milestone 0
    01-chapter1-audit.mjs                                        # From Milestone 1
    02-chapter2-evolution.mjs                                    # From Milestone 2
    03-chapter3-blocks.mjs                                       # From Milestone 3
    04-chapter4-shortener.mjs                                    # From Milestone 4
    05-chapter5-ratelimiter.mjs                                  # From Milestone 5
    06-chapter6-feed-notify.mjs                                  # NEW: Runnable Chapter 6 prototype for your topic
    06-chapter6-feed-notify.txt                                  # NEW: Real outputs (baseline + stress)</code></pre>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Run your own U-curve &amp; schema (6.1)</div><div class="lz-nsub">Compute Pull vs Hybrid at your project's DAU/active ratio, add transactional outbox + idempotency + hysteresis band.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Verify Redis ZSET &amp; HMAC cursor (6.2)</div><div class="lz-nsub">Measure real <code>MEMORY USAGE</code>, enforce <code>score=ts</code> + <code>pad19(id):author</code> + 14d TTL, walk hot→cold pages, and guard dormant users.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Lock ranking &amp; NAT-safe anti-spam (6.3)</div><div class="lz-nsub">Keep 2-stage latency under <code>150 ms</code>, freeze pages in HMAC Session Snapshots, and apply Subnet Cap only to <code>tw &lt; 0.7</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Isolate P0 pool &amp; tag <code>milestone-6</code> (6.4)</div><div class="lz-nsub">Add coalescing, lease dedup, IANA quiet hours + jitter, Bulkhead + Dedicated P0 Pool, commit <code>ADR-007</code>, and run <code>git tag milestone-6</code>.</div></div></div>
</div>

<div class="callout ok"><p><strong>🎯 Done when (Milestone 6):</strong></p>
<ul>
  <li>Your repo contains <code>docs/06-feed-and-notifications.md</code>, <code>docs/12-adrs/007-feed-ranking-and-notification-bulkheads.md</code>, and <code>prototypes/06-chapter6-feed-notify.mjs</code> + <code>.txt</code>.</li>
  <li>Your prototype runs cleanly on real Redis 8 + <code>node:sqlite</code> and prints real measurements for fan-out/outbox, ZSET <code>MEMORY USAGE</code> + float64 fix + HMAC cursor + dormant recovery, Session Snapshot + NAT-safe anti-spam, and lease dedup + Dedicated P0 Pool.</li>
  <li><code>ADR-007</code> lists every rejected option (static <code>T=10k</code> without math, Full JSON ZSET without TTL, raw 64-bit Snowflake in float64 <code>score</code>, Live Score Cursor, blind Subnet Cap, single FIFO/single Bulkhead for P0 Email) with numeric revisit triggers, and is tagged <code>git tag milestone-6</code>.</li>
</ul></div>

<h3>How companies actually do this</h3>
<p>In production engineering teams, feed and notification systems evolve strictly in measured stages — never jumping straight to a giant distributed stack on Day 1. On a single 6 GB RAM VPS like <code>cuongthai.com</code>, a Pure Pull PostgreSQL query with a proper covering index serves small-to-medium traffic cleanly without running fan-out workers at all; only when read QPS and celebrity follower skew cross measured budgets do teams introduce Hybrid Fan-out with a tunable hysteresis band, ID-only Redis ZSETs with TTL, and graceful degradation (falling back to chronological order if the ranking service exceeds a <code>60 ms</code> budget). Every ranking weight tweak ships behind a feature flag with offline replay + online A/B guardrails (watching negative hides/reports, not just clicks, after the industry lessons of YouTube 2012 and Facebook 2018). For notifications, teams strictly separate transactional email domains/streams from marketing, enforce mandatory non-production email/storage sandboxes (the exact fix after <code>cuongthai.com</code>'s 10/10/2026 test leak), keep background digest/AI jobs OFF by default, and pair delivery audit tables with daily/monthly partitioning archived to cheap object storage like R2. You will explore deeper deliverability, ML ranking models, streaming pipelines, and load testing when the <em>Email Infrastructure</em>, <em>Machine Learning</em>, <em>Data Engineering</em>, <em>Queues &amp; Background Jobs</em>, <em>Distributed Systems</em>, and <em>Performance &amp; Load Testing</em> courses open in full. Next step: lock in Chapter 6 with <a href="/courses/system-design/learn?lessonSlug=sysd-6-6-quiz">Lesson 6.6 — Chapter 6 Quiz</a>, then move into <a href="/courses/system-design/learn?lessonSlug=sysd-7-1-ket-noi">Chapter 7 — Case Study: Chat and Presence</a> (track progress on the <a href="/roadmap/system-design">System Design Roadmap</a> or <a href="/roadmap/backend">Backend Roadmap</a>).</p>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] "Why not store full post JSON inside a Redis Sorted Set with the 64-bit Snowflake ID as <code>score</code>?"</strong> — <em>Sample answer:</em> Two measured failures on Redis 8.2.2: (1) Full JSON at <code>L=500</code> takes <code>294,472 B</code> per user vs <code>62,472 B</code> for <code>postId:authorId</code> (<code>4.7×</code> larger; combined with a 14-day TTL for 50% active users, RAM drops <code>9.4×</code> from <code>1,645.5 GiB</code> to <code>174.5 GiB</code>), plus stale edits/deletes stay frozen inside thousands of timelines. (2) Redis ZSET <code>score</code> is an IEEE 754 float64 with only 53 bits of integer precision — 5 consecutive same-millisecond 64-bit Snowflakes collapse into <code>1</code> score so <code>ZREVRANGEBYSCORE (score -inf</code> drops 4 posts, and the rounded score is no longer the real ID so it cannot serve as a pagination key. Use <code>score = timestamp_ms</code> and <code>member = pad19(snowflake):authorId</code> inside an atomic Lua script. <em>Why follow-up:</em> "Why pad the ID to 19 digits?" (So Redis breaks same-millisecond ties lexicographically in exact numeric order.) <em>Common mistake:</em> Saying "JSON is fine because Redis is fast" without measuring RAM or float64 precision.</li>
  <li><strong>[Junior / 1–2 yrs] "How do you prevent a returning dormant user's app retries from hammering PostgreSQL, and what breaks if you put a Negative Sentinel on every empty ZSET?"</strong> — <em>Sample answer:</em> Combine per-process Single-Flight for Page 1 with a Redis <code>SET lockKey token PX 10000 NX</code> for one idempotent async backfill (unlocked via Lua checking <code>token</code>, never blind <code>DEL</code>), collapsing <code>6–10</code> concurrent retries into <code>1</code> Page-1 query + <code>1</code> Async Backfill. Put a short-TTL Negative Sentinel (<code>tl:empty:{uid}</code>) <em>only</em> when <code>following_count === 0</code> (or both push and pull are truly empty) — if you set it whenever <code>ZCARD === 0</code>, a user who only follows pull-tier celebrities gets falsely silenced! <em>Why follow-up:</em> "Why must the backfill be idempotent even with a Redis lock?" (Because the lock TTL can expire during a GC pause or network hiccup; <code>ZADD</code> makes duplicate backfills harmless.) <em>Common mistake:</em> Rebuilding all 500 timeline items synchronously inside the HTTP handler (risking DB saturation and Cloudflare <code>524</code> timeouts).</li>
  <li><strong>[Mid / 2–3 yrs] "Why does keyset cursor pagination fail on a ranked feed, and how do you stop click farms without blocking students on shared campus Wi-Fi?"</strong> — <em>Sample answer:</em> On a ranked feed, post scores mutate mid-scroll and author diversity defers posts — so a Live Score Cursor (<code>score &lt; lastP1Score</code>) causes both duplicate posts (<code>#3105</code>) and skipped posts (<code>#3112, #3106</code>). Freezing the scored IDs in a short-TTL <strong>Session Snapshot</strong> referenced by an HMAC-signed cursor bound to <code>uid</code> guarantees <code>0</code> duplicates, <code>0</code> skips, and blocks cross-user cursor theft (<code>CURSOR_USER_MISMATCH</code>). Against click farms (including fake-sleep bots), combine 5 layers (Trust Weight, Dwell Gate, Subnet Cap, Velocity Freeze, Negative Demotion), applying the Subnet Cap <em>strictly</em> to low-trust accounts (<code>tw &lt; 0.7</code>) — proven to quarantine <code>60–120</code> bots while keeping <code>12</code> verified FPTU Wi-Fi NAT students at <code>0/12</code> false drops. <em>Why follow-up:</em> "What if a post inside the Session Snapshot is deleted before Page 2?" (Always hydrate Page 2 against live post status / tombstones and skip deleted IDs.) <em>Common mistake:</em> Suggesting SQL <code>OFFSET</code> or a blind IP rate limit for anti-spam.</li>
  <li><strong>[Senior / 3+ yrs] "We separated Push workers from Email workers (Bulkhead), yet P0 security OTP emails still stalled during a newsletter blast. Why, and how do you fix the entire notification pipeline?"</strong> — <em>Sample answer:</em> Workers are non-preemptive: when <code>5</code> Email workers are already mid-flight on <code>400–600 ms</code> bulk SMTP calls, an arriving P0 OTP Email still waits <code>350–550 ms</code> (and under a single FIFO with <code>5,000</code> emails it stalls <code>375 s</code>, blowing past a <code>180 s</code> OTP TTL!). Carve out a <strong>Dedicated P0 Email Pool</strong> (<code>0 ms</code> queue wait for both P0 Push and P0 Email). Round out the pipeline with anchor-first coalescing (<code>14 → 1</code> Push), lease-based dedup (<code>QUEUED + lease → SENT</code> so crashed workers do not swallow OTPs), IANA quiet hours + deterministic 07:00 AM jitter (<code>180×–360×</code> spike reduction), scoped email suppression (<code>MARKETING</code> vs <code>ALL</code>), provider-specific token revocation (never revoking tokens on FCM <code>400 INVALID_ARGUMENT</code> payload bugs), and mandatory non-prod email sandboxes. <em>Why follow-up:</em> "What happens if an SMTP provider returns a timeout after accepting the email?" (External provider boundary is at-least-once; lease reclaim may retry once, so pass deterministic idempotency keys where supported and keep OTP retry UX clear.) <em>Common mistake:</em> Thinking priority queues preempt in-flight network I/O or permanently revoking device tokens on every HTTP 4xx.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><p><strong>Realistic pacing (full lab + Milestone 6 = 2–3 hours; split into 15–20 minute sessions, one gate per session):</strong> Complete Session 1 (starter script + Gate 1) in 15–20 minutes, then dedicate separate 15–20 minute sessions to Gate 2, Gate 3, Gate 4 + stress run, and Milestone 6.</p><ol>
  <li><strong>Session 1 (15–20 min) — Expose all 4 blind spots &amp; fix Gate 1:</strong> Run <code>node chay/sysd-6-5-lab/01-khung-bat-dau.mjs</code>, record all four failing JSON verdicts, copy to your working file, and implement Gate 1 (U-curve sweep, SQLite Outbox + Idempotency + Hybrid scan, Hysteresis + transition window, Super-Fan L1 model).</li>
  <li><strong>Sessions 2–4 (15–20 min each) — Fix Gates 2, 3 &amp; 4:</strong> Build Gate 2 (real Redis 8.2.2 <code>MEMORY USAGE</code>, float64 bug + atomic Lua, <code>volatile-lru</code> vs <code>noeviction</code>, hot→cold HMAC cursor, dormant Single-Flight + Negative Sentinel), Gate 3 (2-Stage ranking, Wilson 95%, Session Snapshot, 5-layer anti-spam preserving Wi-Fi NAT), and Gate 4 (cost/jitter model, coalescing, lease dedup, IANA quiet hours, Bulkhead + Dedicated P0 Pool, provider taxonomy), comparing against <code>node chay/sysd-6-5-lab/02-loi-giai-tham-khao.mjs</code>.</li>
  <li><strong>Stress verification (15 min):</strong> Run <code>ACTIVE_RATIO=0.70 CELEB_FOLLOWERS=4000000 HOT_CAP=25 CONCURRENT_RETRIES=10 CANDIDATE_K=1000 HEAVY_K=150 BOT_COUNT=120 MARKETING_BULK=5000 EMAIL_LATENCY_MS=600 JITTER_WINDOW_S=3600 node chay/sysd-6-5-lab/02-loi-giai-tham-khao.mjs</code> and verify all four flips (U-curve shifts <code>T=10k → T=25k</code>, <code>88/88</code> holds at <code>HOT_CAP=25</code>, 1-Stage breaks <code>150 ms</code> SLO at <code>234.0 ms</code> while 2-Stage holds <code>85.0 ms</code>, Single FIFO hits <code>374.95 s</code> while Dedicated P0 Pool stays <code>0 ms</code> wait).</li>
  <li><strong>Session 5 (Milestone 6):</strong> Adapt the script into <code>my-system-design-portfolio/prototypes/06-chapter6-feed-notify.mjs</code> + <code>.txt</code> for your registered topic, finish <code>docs/06-feed-and-notifications.md</code> + <code>ADR-007</code>, and run <code>git tag milestone-6</code>.</li>
</ol><p><strong>Done when:</strong> <code>01-khung-bat-dau.mjs</code> surfaces all 4 red verdicts; <code>02-loi-giai-tham-khao.mjs</code> passes all 4 gates on real Redis 8.2.2 + <code>node:sqlite</code> (baseline + stress: U-curve shift, <code>82.4×</code> SQLite scan cut, <code>9.4×</code> Redis RAM cut, float64 fix, <code>88/88</code> hot→cold walk, <code>1+1</code> dormant recovery, <code>0</code> Session Snapshot drift, <code>0/12</code> Wi-Fi NAT false drops, <code>0 ms</code> P0 Email wait, <code>0</code> plaintext OTP leaks), and <code>git tag milestone-6</code> is committed in your portfolio repo.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Hybrid Fan-out + Hysteresis</span><span class="v">Pushing regular posts to follower timelines while pulling mega-authors at read time, with separate promote/demote cutoffs (<code>8k..12k</code>) and a transition window to prevent tier flapping and gaps.</span></div>
  <div class="kv"><span class="k">IEEE 754 Float64 53-bit Precision Trap</span><span class="v">Redis ZSET scores lose low bits on 64-bit Snowflake IDs above <code>2^53 - 1</code>; solved by putting <code>timestamp_ms</code> in <code>score</code> and <code>pad19(id):authorId</code> in <code>member</code>.</span></div>
  <div class="kv"><span class="k">HMAC Composite Cursor</span><span class="v">An opaque, signed <code>(ts, id, src, uid, exp)</code> pagination token preventing same-millisecond drops, tampering, cross-user replay, and cold-SQL abuse.</span></div>
  <div class="kv"><span class="k">Single-Flight + Negative Sentinel</span><span class="v">Collapsing concurrent dormant-user cache misses into one Page-1 query + one token-locked async backfill, while caching an empty marker strictly for zero-following users.</span></div>
  <div class="kv"><span class="k">2-Stage Hybrid Ranking + Session Snapshot</span><span class="v">Light scoring over hundreds of candidates followed by Heavy scoring on the top ~80, frozen into a short-TTL user snapshot so Page 2 never duplicates or skips shifting posts.</span></div>
  <div class="kv"><span class="k">Low-Trust-Only Subnet Cap</span><span class="v">Limiting same-subnet engagement only for low-trust accounts (<code>tw &lt; 0.7</code>) to crush click farms without falsely dropping verified users behind shared university Wi-Fi NAT.</span></div>
  <div class="kv"><span class="k">Lease-Based Dedup &amp; Anchor Coalescing</span><span class="v">Claiming notification delivery with a short lease (<code>QUEUED + lease → SENT</code>) so crashed workers recover without duplicates, while bundling P2 bursts anchored to the first event.</span></div>
  <div class="kv"><span class="k">Channel Bulkhead + Dedicated P0 Pool</span><span class="v">Isolating Push from Email workers AND reserving a private P0 Email pool so in-flight slow newsletter SMTP connections can never delay a security OTP.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Gate 1 (6.1) — Let math pick the fan-out cutoff:</strong> On DevPulse, Hybrid Fan-out cuts SQLite scans <code>82.4×</code> with exact <code>20/20</code> parity, and the U-curve minimum shifts from <code>T=10k</code> (<code>50%</code> active) to <code>T=25k</code> (<code>70%</code> active) — proving why thresholds must be measured, guarded by Hysteresis + transition-window dedup, and backed by Outbox + Idempotency.</li>
  <li><strong>Gate 2 (6.2) — Compact ZSETs, safe 64-bit IDs, seamless hot→cold recovery:</strong> Replacing Full JSON without TTL with <code>pad19(id):authorId</code> + 14d TTL cuts Redis RAM <code>9.4×</code>; atomic Lua fixes the 53-bit float64 Snowflake bug; HMAC cursors walk <code>88/88</code> hot→cold pages cleanly; and Single-Flight + Lua-unlocked <code>SET NX PX</code> tames dormant stampedes without breaking celeb-only users.</li>
  <li><strong>Gate 3 (6.3) — Fast 2-stage ranking without drift or NAT collateral damage:</strong> 2-Stage Hybrid stays inside the <code>150 ms</code> SLO even when stress <code>1,000</code> breaks 1-Stage (<code>234.0 ms</code>); Session Snapshots eliminate Live Cursor duplicates/skips; and 5-layer defense quarantines <code>60–120</code> bots while keeping <code>12</code> verified FPTU Wi-Fi NAT students at <code>0/12</code> false drops.</li>
  <li><strong>Gate 4 (6.4) — Protect cost, sleep, and P0 OTPs:</strong> Coalescing + cross-suppression + SMS discipline cut deliveries <code>65.3%</code> and SMS spend <code>9.8×</code>; deterministic jitter tames the 07:00 AM herd by <code>180×–360×</code>; lease dedup reclaims crashed OTPs with <code>0</code> plaintext leaks; and only Bulkhead + Dedicated P0 Pool keeps P0 Email wait at <code>0 ms</code>.</li>
  <li><strong>Complete Milestone 6:</strong> Commit <code>docs/06-feed-and-notifications.md</code>, <code>ADR-007</code>, and your runnable prototype + <code>.txt</code> under <code>git tag milestone-6</code>, then take <a href="/courses/system-design/learn?lessonSlug=sysd-6-6-quiz">Lesson 6.6 (Chapter 6 Quiz)</a> before starting <a href="/courses/system-design/learn?lessonSlug=sysd-7-1-ket-noi">Chapter 7</a>.</li>
</ul>

<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Official Redis Documentation</span><span class="lc-sub">Reference for Sorted Sets (<code>ZADD</code>, <code>ZREVRANGEBYSCORE</code>, <code>ZREMRANGEBYRANK</code>), <code>MEMORY USAGE</code>, <code>listpack</code>/<code>skiplist</code> thresholds, Lua scripting, and <code>maxmemory</code> eviction policies.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">Official PostgreSQL Documentation</span><span class="lc-sub">Reference for composite/partial indexes, keyset pagination, table partitioning for high-volume notification logs, and transactional outbox patterns.</span></span>
</a>
<a class="link-card" href="https://www.rfc-editor.org/rfc/rfc9562" target="_blank" rel="noopener">
  <span class="lc-ico">🆔</span>
  <span class="lc-body"><span class="lc-title">RFC 9562 — Universally Unique IDentifiers (UUIDv7)</span><span class="lc-sub">Standard specification for time-ordered UUIDv7 identifiers used for monotonically ordered inbox and post records without exposing raw row counts.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google Site Reliability Engineering (Free SRE Book)</span><span class="lc-sub">Production guidance on p99 latency budgets, graceful degradation (falling back to chronological feeds), load shedding, and preventing cascading failures.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders' Library</span><span class="lc-sub">Deep operational articles on timeouts, jittered backoff, idempotency, queue isolation, and avoiding retry/wake-up thundering herds at scale.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 6 · Bài 6.5 · Lab Chương 6 &amp; Mốc dự án 6</span>
<h2>Lab 6 &amp; Mốc dự án 6: Kiểm toán News Feed &amp; Hệ thông báo đa kênh trọn gói — từ Fan-out lai và Redis ZSET tới Chống spam 5 lớp và Pool P0 riêng</h2>
<p class="lead">Thay vì học rời rạc từng mảnh lưu feed, xếp hạng và thông báo, bài lab này đặt bạn vào vai người giải cứu <strong>DevPulse (<code>devpulse.vn</code>)</strong> — mạng cộng đồng lập trình viên 6 triệu tài khoản — qua 4 cửa kiểm toán có số đo chạy thật trên Redis 8.2.2 và <code>node:sqlite</code>, rồi áp trọn vẹn vào <strong>Mốc dự án 6</strong> (<code>ADR-007</code>) của kho hồ sơ thiết kế cá nhân.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/api-design/learn?lessonSlug=api-11-3-feed-chat">API Design 11.4 — Phỏng vấn: thiết kế API cho news feed</a>, <a href="/courses/redis/learn?lessonSlug=rd-4-4-zset-thuc-te">Redis 4.4 — Sorted set trong thực tế</a>, <a href="/courses/api-design/learn?lessonSlug=api-12-3-mo-rong">API Design 12.5 — Cache, transactional outbox và hàng đợi thông báo</a>, <a href="/courses/api-design/learn?lessonSlug=api-3-2-cursor">API Design 3.2 — Phân trang con trỏ mờ</a>, <a href="/courses/redis/learn?lessonSlug=rd-5-2-ma-hoa-bo-nho">Redis 5.2 — Mã hoá và bộ nhớ</a>, <a href="/courses/redis/learn?lessonSlug=rd-9-2-day-khoa">Redis 9.2 — Chính sách đẩy khoá</a> và <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-2-bullmq-co-ban">Node.js 13.2–13.3 — BullMQ và thử lại</a>: trực giác đẩy/kéo cơ bản, cú pháp sorted set, nguyên lý con trỏ keyset, relay outbox và hàng đợi thử lại. Bài lab này KHÔNG giảng lại các phần cơ bản đó — ta đi thẳng vào một đợt kiểm toán sản xuất hoàn chỉnh với số đo RAM/độ trễ thật, bẫy làm tròn float64, ảnh chụp phiên xếp hạng, bảo vệ Wi-Fi NAT trường đại học và pool riêng cho thông báo P0.</p></div>

<h3>1. Bối cảnh thực tế &amp; Đề bài Lab 6: Giải cứu 4 điểm mù feed &amp; thông báo của DevPulse trước ngày hội công nghệ</h3>
<p>Bài lab này tổng hợp trọn vẹn 4 bài dạy Chương 6 (<a href="/courses/system-design/learn?lessonSlug=sysd-6-1-mo-hinh-feed">6.1 — Mô hình dữ liệu &amp; fan-out</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-6-2-luu-feed">6.2 — Lưu &amp; phân trang feed</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-6-3-xep-hang">6.3 — Xếp hạng &amp; chống spam</a> và <a href="/courses/system-design/learn?lessonSlug=sysd-6-4-thong-bao">6.4 — Hệ thông báo đa kênh</a>) vào một hệ thống chạy thật. Hãy hình dung một <strong>toà soạn báo công nghệ lớn có 4 phân xưởng nối tiếp nhau</strong>: (1) <em>Xưởng in-và-phát</em> quyết định bài nào bỏ sẵn vào hộp thư từng độc giả, còn bài của cây bút siêu nổi thì để quầy trung tâm trộn lúc khách tới; (2) <em>Kho kệ báo nén</em> cất mã bài gọn có hạn dùng, đánh dấu trang bằng phiếu có chữ ký và đặt cửa kiểm soát để khách nghỉ lâu quay lại không dẫm nát kho lưu trữ; (3) <em>Bàn biên tập chống mua tương tác</em> kết hợp độ tươi mới, xác suất thống kê và lớp lọc bot để đội quân bấm ảo không chiếm trang nhất; và (4) <em>Bưu cục đa kênh</em> gom 14 lượt thích thành một thẻ gọn, tôn trọng giờ ngủ theo từng múi giờ và mở làn riêng để thư cảnh báo bảo mật khẩn không bao giờ kẹt sau 2.000 thư bản tin tuần.</p>
<p>Bạn vừa vào đội backend của <strong>DevPulse (<code>devpulse.vn</code>)</strong> — nền tảng chia sẻ bài viết kỹ thuật, nhật ký dự án và cảnh báo sự cố mở cho lập trình viên Đông Nam Á (cố ý tách biệt hoàn toàn với 5 đề tài cuối khoá và với CampusPulse ở Bài 6.1–6.4). Quy mô hiện tại: <strong>6.000.000 tài khoản đăng ký</strong>, <strong>2.000.000 DAU</strong> (<em>Daily Active Users</em> — người dùng hoạt động hằng ngày), <strong>3.000.000 14d-AU</strong> (<code>50%</code> hoạt động trong 14 ngày), <strong>1.200.000 bài đăng/ngày</strong>, <strong>120.000.000 lượt đọc feed/ngày</strong> (tỉ lệ đọc:ghi <code>100:1</code>, đỉnh <code>5×</code> = <code>6.944</code> QPS đọc), các tác giả kỹ thuật lớn tới <strong>1.500.000 người theo dõi</strong>, và <strong>24.000.000 sự kiện thông báo thô/ngày</strong> (P0 mã bảo mật OTP, P1 bình luận/nhắc tên, P2 lượt thích, P3 bản tin tuần). Hai tuần trước sự kiện công nghệ lớn nhất năm, bản nguyên mẫu hiện tại trượt liền cả 4 cửa kiểm toán sản xuất:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Cửa 1 · 6.1</span><span class="lz-t">Fan-out lai &amp; Lược đồ</span><span class="lz-d">Tìm đáy đường cong chi phí chữ U, siết Idempotency + Transactional Outbox trên SQLite, gắn vùng đệm Hysteresis (<code>8k..12k</code>) + cửa sổ chuyển tiếp và chặn trần Super-Fan L1.</span></div>
  <div class="lz-step"><span class="lz-k">Cửa 2 · 6.2</span><span class="lz-t">Redis ZSET &amp; Con trỏ HMAC</span><span class="lz-d">Đo thật RAM <code>listpack</code> vs <code>skiplist</code> trên Redis 8.2.2, sửa bẫy float64 53-bit bằng Lua nguyên tử, đi xuyên nóng→lạnh bằng cursor HMAC và gom bão backfill người ngủ.</span></div>
  <div class="lz-step"><span class="lz-k">Cửa 3 · 6.3</span><span class="lz-t">Xếp hạng 2 tầng &amp; Chống spam 5 lớp</span><span class="lz-d">Giữ độ trễ ước lượng dưới SLO <code>150 ms</code>, thay Live Cursor bằng Session Snapshot HMAC, cách ly đội bot click farm và bảo toàn <code>0</code> chặn oan cho sinh viên Wi-Fi NAT.</span></div>
  <div class="lz-step"><span class="lz-k">Cửa 4 · 6.4</span><span class="lz-t">Thông báo đa kênh &amp; Pool P0 riêng</span><span class="lz-d">Cắt bẫy đốt tiền SMS, gom lô neo sự kiện đầu, khử trùng có lease chống mất OTP, áp giờ yên lặng IANA + jitter và tách Pool P0 Email riêng.</span></div>
</div>

<p><strong>Yêu cầu đánh số cho bài kiểm toán của bạn (đầu ra: chương trình Node.js 22.13+ hoặc 23.4+ chạy thật ra số đo Redis 8.2.2 + <code>node:sqlite</code>):</strong></p>
<ol>
  <li><strong>Cửa 1 (Fan-out lai, Lược đồ, Hysteresis &amp; Super-Fan — Bài 6.1):</strong> Quét 7 ngưỡng <code>T ∈ {0, 1k, 5k, 10k, 25k, 150k, ∞}</code> để tìm đáy đường cong chi phí chữ U và tính bán kính phá huỷ của 1 bài đăng tác giả <code>1,5 triệu</code> follower; kiểm chứng trên <code>node:sqlite</code> ràng buộc <code>UNIQUE(author_id, idempotency_key)</code> + transactional outbox + mức giảm quét dòng của Hybrid so với Pure Pull với <code>0</code> bài đã xoá/chặn lọt ra; chứng minh vùng đệm <strong>Hysteresis</strong> (<em>độ trễ chuyển trạng thái</em> <code>8k..12k</code>) giảm rung lắc tầng và cửa sổ chuyển tiếp giữ <code>0</code> bài trùng/mất; mô hình hoá độ trễ <strong>Super-Fan</strong> (<code>K=300</code>) xuống cache RAM L1 + trần <code>K &lt;= 50</code>.</li>
  <li><strong>Cửa 2 (Redis 8.2.2 Sorted Set, Bẫy float64, Con trỏ HMAC &amp; Người dùng ngủ — Bài 6.2):</strong> Đo thật <code>MEMORY USAGE</code> &amp; <code>OBJECT ENCODING</code> trên Redis 8.2.2 (<code>listpack</code> ở <code>L=100</code> vs <code>skiplist</code> ở <code>L=500</code> vs Full JSON) và nhân lên quy mô 6 triệu user; tái hiện sống lỗi làm tròn float64 53-bit với Snowflake 64-bit (<code>5 → 1</code> score) và sửa bằng script Lua nguyên tử (<code>score=ts</code>, <code>member=pad19(id):author</code>, <code>ZREMRANGEBYRANK</code>, <code>EXPIRE</code>); kiểm chứng <code>maxmemory=2mb</code> giữa <code>volatile-lru</code> và <code>noeviction</code> OOM; quét trọn bộ trang xuyên Hot Redis → Cold SQLite bằng con trỏ tổ hợp <code>(ts, id)</code> ký HMAC-SHA256 đạt <code>0</code> trùng/thiếu; gom <code>6</code> lượt thử lại đồng thời của người dùng ngủ bằng Single-Flight + <code>SET NX PX</code> (nhả khoá bằng Lua so token) + Negative Sentinel mà vẫn giữ nguyên người chỉ theo dõi celeb.</li>
  <li><strong>Cửa 3 (Xếp hạng 2 tầng, Session Snapshot &amp; Phòng thủ 5 lớp — Bài 6.3):</strong> Đối chiếu độ trễ ước lượng và chi phí tháng giữa Pure Online Heavy (<code>2.000</code>), 1-Stage Heavy (<code>500</code>) và 2-Stage Hybrid (<code>500 → 80</code>) so với SLO p99 <code>150 ms</code>; chứng minh cận dưới Wilson 95% (<code>1/1</code> vs <code>180/720</code>), đa dạng hoá tác giả (<code>MAX_PER_AUTHOR=2</code>), và lỗi trôi của Live Score Cursor so với <strong>Session Snapshot</strong> (<em>ảnh chụp phiên</em> ký HMAC gắn <code>uid</code>: <code>0</code> trùng, <code>0</code> sót, chặn đổi user); đo hiệu năng thật <code>500</code> vs <code>5.000</code> ứng viên; chứng minh phòng thủ 5 lớp cách ly <code>60</code> bot và giáng cấp rage-bait đồng thời giữ <code>12</code> sinh viên FPTU đã xác thực chung Wi-Fi NAT (<code>103.101.160.0/24</code>) ở mức <strong><code>0/12</code> bị loại oan</strong>.</li>
  <li><strong>Cửa 4 (Chi phí thông báo, Gom lô, Khử trùng Lease, Giờ yên lặng IANA &amp; Bulkhead — Bài 6.4):</strong> Định lượng lưu lượng giao ngây thơ vs tối ưu, chi phí lõi, bẫy đốt tiền SMS và cơn bão 07:00 sáng (không jitter vs jitter tất định); kiểm chứng gom lô neo sự kiện đầu (<code>14</code> like → <code>1</code> Push + like muộn upsert inbox), khử trùng có <strong>lease</strong> (<em>quyền thuê ngắn hạn</em>) thu hồi OTP khi worker sập với <code>0</code> dòng lộ mã OTP thô, giờ yên lặng theo múi giờ <strong>IANA</strong> thật (<code>Asia/Ho_Chi_Minh</code> vs <code>America/New_York</code>) và danh sách chặn email phân phạm vi (<code>MARKETING</code> vs <code>ALL</code>); đối đầu 4 kiến trúc hàng đợi chứng minh chỉ <strong>Channel Bulkhead + Pool P0 Email riêng</strong> đưa độ trễ chờ của cả P0 Push và P0 Email về <code>0 ms</code>, kèm phân loại lỗi riêng theo APNs/FCM (<code>410/400</code>, <code>404</code> vs <code>400 INVALID_ARGUMENT</code> lỗi payload, <code>503</code>, <code>429</code>).</li>
</ol>

<h3>2. Mã khởi đầu (chạy thật) — xem cả 4 điểm mù Chương 6 lọt qua thế nào</h3>
<p>Lưu và chạy tệp <code>chay/sysd-6-5-lab/01-khung-bat-dau.mjs</code> (chạy được ngay trên Node 22.13+ hoặc 23.4+, không cần cài gói; lưu ý bản Node 22.5–22.12 phải thêm cờ <code>--experimental-sqlite</code> cho <code>node:sqlite</code> khi chạy Cửa 1 và Cửa 4, còn với tệp <code>.ts</code> thì Node 22.18+/23.6+ chạy thẳng và bản 22 cũ hơn cần cờ <code>--experimental-strip-types</code>). Script phơi bày đủ 4 mặc định sai đang chạy trên DevPulse:</p>

<pre><code class="language-javascript">// chay/sysd-6-5-lab/01-khung-bat-dau.mjs
// Ma khoi dau Lab Chuong 6 — DevPulse (devpulse.vn): ban nguyen mau chua 4 diem mu Chuong 6 (6.1 -&gt; 6.4).
// Chay thu: node chay/sysd-6-5-lab/01-khung-bat-dau.mjs

const brief = {
  service: 'DevPulse (devpulse.vn)',
  totalUsers: 6_000_000,
  dau: 2_000_000,
  active14dUsers: 3_000_000,
  postsPerDay: 1_200_000,
  readsPerDay: 120_000_000,
  peakMult: 5,
  topAuthorFollowers: 1_500_000,
  rawNotifyEventsPerDay: 24_000_000,
  fanoutMode: 'PURE_PUSH_EVERYONE',
  fanoutThreshold: 10_000,
  hysteresisEnabled: false,
  timelinePayload: 'FULL_JSON_NO_TTL',
  zsetScoreField: 'RAW_64BIT_SNOWFLAKE_FLOAT64',
  cursorMode: 'TIMESTAMP_ONLY_UNSIGNED',
  dormantBackfillLock: false,
  rankingMode: 'NAIVE_LINEAR_LIVE_CURSOR',
  antiSpamSubnetCapAppliesToVerified: true,
  notifyChannels: 'ALL_4_CHANNELS_INCLUDING_SMS_FOR_P2',
  notifyDedupMode: 'PERMANENT_ROW_NO_LEASE',
  quietHoursMode: 'FIXED_UTC_PLUS_7_NO_JITTER',
  notifyQueueMode: 'SINGLE_SHARED_FIFO',
};

function kiemCua1FanoutChuaSua(b) {
  return {
    fanoutMode: b.fanoutMode,
    hysteresisEnabled: b.hysteresisEnabled,
    topAuthorFollowers: b.topAuthorFollowers,
    verdict: 'NGHEN WORKER KHI TAC GIA 1.5M DANG BAI, RUNG LAC NGUONG 10K &amp; THIEU OUTBOX/IDEMPOTENCY!',
  };
}

function kiemCua2LuuFeedChuaSua(b) {
  return {
    timelinePayload: b.timelinePayload,
    zsetScoreField: b.zsetScoreField,
    cursorMode: b.cursorMode,
    dormantBackfillLock: b.dormantBackfillLock,
    verdict: 'NO RAM FULL JSON, MAT BAI VI FLOAT64 53-BIT, ROT BAI CUNG MS &amp; GIAM DAP NGUOI DUNG NGU!',
  };
}

function kiemCua3XepHangChuaSua(b) {
  return {
    rankingMode: b.rankingMode,
    antiSpamSubnetCapAppliesToVerified: b.antiSpamSubnetCapAppliesToVerified,
    verdict: 'LIVE CURSOR TRUNG/BO SOT BAI, CLICK FARM LEO TOP #1 &amp; CHAN OAN WI-FI NAT TRUONG HOC!',
  };
}

function kiemCua4ThongBaoChuaSua(b) {
  return {
    notifyChannels: b.notifyChannels,
    notifyDedupMode: b.notifyDedupMode,
    quietHoursMode: b.quietHoursMode,
    notifyQueueMode: b.notifyQueueMode,
    verdict: 'DOT TIEN SMS, MAT OTP KHI WORKER CHET, BAO 07:00 KHONG JITTER &amp; P0 KET SAU BAN TIN TUAN!',
  };
}

console.log('=== KIEM TOAN DEVPULSE (CHUA SUA — BAN NGUYEN MAU CO 4 DIEM MU CHUONG 6) ===');
console.log('Cua 1 (6.1 Fan-out/Schema):', JSON.stringify(kiemCua1FanoutChuaSua(brief)));
console.log('Cua 2 (6.2 ZSET/Cursor)   :', JSON.stringify(kiemCua2LuuFeedChuaSua(brief)));
console.log('Cua 3 (6.3 Ranking/Spam)  :', JSON.stringify(kiemCua3XepHangChuaSua(brief)));
console.log('Cua 4 (6.4 Thong bao)     :', JSON.stringify(kiemCua4ThongBaoChuaSua(brief)));
console.log('CHU Y: Script van thoat ma 0 nhung ca 4 cua deu do — hay sua tung cua va doi chieu voi 02-loi-giai-tham-khao.mjs.');</code></pre>

<p>Output chạy thật trên máy soạn (macOS arm64, Node v26.8.1):</p>
<div class="out">=== KIEM TOAN DEVPULSE (CHUA SUA — BAN NGUYEN MAU CO 4 DIEM MU CHUONG 6) ===
Cua 1 (6.1 Fan-out/Schema): {"fanoutMode":"PURE_PUSH_EVERYONE","hysteresisEnabled":false,"topAuthorFollowers":1500000,"verdict":"NGHEN WORKER KHI TAC GIA 1.5M DANG BAI, RUNG LAC NGUONG 10K &amp; THIEU OUTBOX/IDEMPOTENCY!"}
Cua 2 (6.2 ZSET/Cursor)   : {"timelinePayload":"FULL_JSON_NO_TTL","zsetScoreField":"RAW_64BIT_SNOWFLAKE_FLOAT64","cursorMode":"TIMESTAMP_ONLY_UNSIGNED","dormantBackfillLock":false,"verdict":"NO RAM FULL JSON, MAT BAI VI FLOAT64 53-BIT, ROT BAI CUNG MS &amp; GIAM DAP NGUOI DUNG NGU!"}
Cua 3 (6.3 Ranking/Spam)  : {"rankingMode":"NAIVE_LINEAR_LIVE_CURSOR","antiSpamSubnetCapAppliesToVerified":true,"verdict":"LIVE CURSOR TRUNG/BO SOT BAI, CLICK FARM LEO TOP #1 &amp; CHAN OAN WI-FI NAT TRUONG HOC!"}
Cua 4 (6.4 Thong bao)     : {"notifyChannels":"ALL_4_CHANNELS_INCLUDING_SMS_FOR_P2","notifyDedupMode":"PERMANENT_ROW_NO_LEASE","quietHoursMode":"FIXED_UTC_PLUS_7_NO_JITTER","notifyQueueMode":"SINGLE_SHARED_FIFO","verdict":"DOT TIEN SMS, MAT OTP KHI WORKER CHET, BAO 07:00 KHONG JITTER &amp; P0 KET SAU BAN TIN TUAN!"}
CHU Y: Script van thoat ma 0 nhung ca 4 cua deu do — hay sua tung cua va doi chieu voi 02-loi-giai-tham-khao.mjs.</div>

<h3>3. Gợi ý theo 3 bậc (bí mới mở bậc tiếp theo)</h3>
<p>Chép <code>01-khung-bat-dau.mjs</code> sang tệp làm việc riêng và sửa từng cửa một. Đọc Bậc 1 trước; chỉ mở Bậc 2 hoặc Bậc 3 khi thật sự bị kẹt:</p>

<div class="callout ok"><p><strong>Gợi ý Bậc 1 — Hướng đi kiến trúc:</strong></p>
<ul>
  <li><strong>Cửa 1 (6.1):</strong> Tuyệt đối không học vẹt một ngưỡng cố định <code>T = 10.000</code> — hãy viết vòng quét theo đúng phân phối follower và tỉ lệ người dùng hoạt động để tìm đáy đường cong chi phí chữ U. Gói lệnh chèn bài + <code>post_fanout_outbox</code> trong một giao dịch kèm <code>UNIQUE(author_id, idempotency_key)</code>, bỏ qua outbox với tác giả tầng <code>pull</code>, gắn vùng đệm Hysteresis (<code>8k..12k</code>) + cửa sổ chuyển tiếp khử trùng, và giữ danh sách bài celeb nóng trong cache RAM L1 kèm trần trộn <code>K &lt;= 50</code>.</li>
  <li><strong>Cửa 2 (6.2):</strong> Lưu định dạng gọn <code>pad19(snowflake):authorId</code> kèm TTL 14 ngày thay vì nhét Full JSON, và đặt <code>timestamp_ms</code> (tuyệt đối không đặt Snowflake 64-bit!) vào <code>score</code> của Redis ZSET để tránh lỗi làm tròn IEEE 754 float64 53-bit. Ký HMAC-SHA256 cho con trỏ tổ hợp <code>(ts, id, src, uid, exp)</code>, chỉ chuyển sang SQL lạnh khi <code>ZCARD &gt;= HOT_CAP</code>, và bảo vệ người dùng ngủ bằng Single-Flight + Redis <code>SET NX PX</code> (nhả khoá bằng Lua so token) + Negative Sentinel chỉ dành cho người có <code>following_count = 0</code>.</li>
  <li><strong>Cửa 3 (6.3):</strong> Tách xếp hạng thành vòng chấm nhẹ (Light) trên <code>500</code> ứng viên rồi chấm nặng (Heavy) trên top <code>80</code> để giữ độ trễ đơn luồng dưới <code>150 ms</code>. Chốt phân trang có điểm bằng cách đóng băng danh sách ID đã chấm vào <strong>Session Snapshot</strong> ngắn hạn (ký HMAC gắn <code>uid</code>). Trong phòng thủ 5 lớp chống spam, chỉ áp trần Subnet Cap cho tài khoản tin cậy thấp (<code>trust_weight &lt; 0.7</code>) để không bao giờ loại oan sinh viên dùng chung Wi-Fi NAT trường học.</li>
  <li><strong>Cửa 4 (6.4):</strong> Khoá SMS chặt cho riêng P0 bảo mật/OTP, gom lô lượt thích P2 neo theo sự kiện đầu tiên, dùng khử trùng gắn lease (<code>QUEUED + lease_until_ms → SENT</code>) để worker chết giữa chừng không nuốt mất OTP, lưu tên múi giờ IANA thật (không lưu offset UTC cố định) kèm jitter xả 07:00 sáng, tách phạm vi chặn email <code>MARKETING</code> khỏi <code>ALL</code>, và dành riêng một Pool worker cho P0 Email để kết nối SMTP bản tin chậm không kìm nổi mã OTP.</li>
</ul></div>

<div class="callout warn"><p><strong>Gợi ý Bậc 2 — Công thức &amp; bất biến chính xác:</strong></p>
<ul>
  <li><strong>Cửa 1:</strong> Ở mốc mặc định DevPulse (<code>50%</code> active, <code>6.944</code> QPS đọc đỉnh, giả định mô hình <code>25k ghi/s/worker</code> giá <code>&#36;80</code> và <code>80k ops/s/shard</code> giá <code>&#36;220</code>), đáy chữ U nằm ở <code>T=10k</code> (<code>&#36;300/tháng</code>), nhưng khi nâng <code>ACTIVE_RATIO</code> lên <code>70%</code> thì đáy dịch chuyển sang <code>T=25k</code> (<code>&#36;380/tháng</code> so với <code>&#36;600/tháng</code> ở <code>T=10k</code>). Trên SQLite, Hybrid chỉ quét <code>100</code> dòng (<code>25</code> push + <code>3 × 25</code> celeb) so với <code>8.242</code> dòng của Pure Pull (giảm <code>82,4×</code>) mà khớp đúng <code>20/20</code>.</li>
  <li><strong>Cửa 2:</strong> Số thực IEEE 754 float64 chỉ có 53 bit phần định trị (<code>Number.MAX_SAFE_INTEGER = 9.007.199.254.740.991</code>). Ở độ lớn khoảng <code>2,7 × 10^17</code> (dải <code>2^57..2^58</code>), hai giá trị float64 kề nhau cách nhau <code>32</code> đơn vị (và cách <code>64</code> đơn vị khi vượt <code>2^58 ≈ 2,88 × 10^17</code>). Hai mã Snowflake <em>khác</em> mili-giây cách nhau ít nhất <code>2^22</code> (<code>4.194.304</code>) nên float64 vẫn phân biệt được; va chạm chỉ xảy ra với các ID <strong>cùng mili-giây (hoặc sequence sát nhau)</strong> — như 5 Snowflake liên tiếp (<code>272630181527621632..636</code>) — bị mất bit thấp và gộp thành đúng 1 score duy nhất. Hơn nữa, ngay cả khi khác mili-giây, điểm số (<code>score</code>) trả về đã bị làm tròn nên không còn là ID 64-bit thật, không dùng làm khoá phân trang chính xác được. Đệm ID đủ 19 chữ số trong <code>member</code> giúp Redis phân thứ tự từ điển khớp hệt thứ tự số khi cùng <code>score = timestamp_ms</code>. Dưới <code>maxmemory=2mb</code>, <code>volatile-lru</code> chỉ đẩy khoá có TTL (giữ sống <code>cfg:fanout:threshold</code>), còn <code>noeviction</code> ném lỗi OOM thật.</li>
  <li><strong>Cửa 3:</strong> Cận dưới Wilson 95% (<code>z = 1,96</code>) chấm <code>1/1 (100%)</code> thành <code>20,7%</code>, thấp hơn <code>180/720 (25,0%)</code> ở mức <code>22,0%</code>. Với <code>fixedMs = 54 ms</code>, <code>light = 4 µs</code>, <code>heavy = 180 µs</code>, 2-Stage Hybrid (<code>500 → 80</code>) tốn <code>16,4 ms</code> CPU (tổng <code>70,4 ms</code>) so với <code>90,0 ms</code> (<code>144,0 ms</code>) của 1-Stage — và ở stress <code>1.000 → 150</code>, 1-Stage vỡ SLO (<code>234,0 ms</code>) còn 2-Stage vẫn đạt (<code>85,0 ms</code>).</li>
  <li><strong>Cửa 4:</strong> Toán hàng đợi với <code>MARKETING_BULK = 2.000</code> thư SMTP chậm (<code>400 ms</code>/thư) và <code>8</code> worker khi P0 đến lúc <code>t = 50 ms</code>: 1 FIFO chung bắt P0 xếp sau <code>250</code> đợt (chờ <code>99.950 ms</code>); Strict Priority VÀ Bulkhead đơn (<code>5E+3P</code>) VẪN bắt P0 Email chờ <code>400 - 50 = 350 ms</code> sau job SMTP bản tin đang chạy dở (worker không ngắt ngang giữa chừng!); chỉ Pool P0 Email riêng (<code>3 P0-E + 3 Bulk-E + 2 Push</code>) đưa cả P0 Push lẫn P0 Email về đúng <code>0 ms</code> chờ hàng đợi.</li>
</ul></div>

<div class="callout danger"><p><strong>Gợi ý Bậc 3 — Chi tiết cài đặt Redis 8.2.2, SQLite &amp; Lua:</strong></p>
<ul>
  <li><strong>Cửa 2 (Redis + Lua):</strong> Bật 2 máy chủ Redis tạm bằng <code>batRedisTam(18721)</code> và <code>batRedisTam(18722, ['--maxmemory', '2mb', '--maxmemory-policy', 'volatile-lru'])</code> từ <code>cong-cu/redis-tam.mjs</code> (luôn tắt sạch trong <code>finally</code>, cổng trong dải <code>18700–18749</code>). Gọi <code>redis.call('MEMORY', 'USAGE', key)</code> và <code>redis.call('OBJECT', 'ENCODING', key)</code>. Nhả khoá backfill chỉ qua Lua so khớp token ngẫu nhiên (<code>if redis.call('GET', KEYS[1]) == ARGV[1] then return redis.call('DEL', KEYS[1]) else return 0 end</code>) — tuyệt đối không <code>DEL</code> mù.</li>
  <li><strong>Cửa 2 &amp; 3 (Con trỏ HMAC):</strong> Ký payload JSON dạng <code>base64url</code> bằng <code>crypto.createHmac('sha256', secret)</code> và so khớp bằng <code>crypto.timingSafeEqual</code> (nhớ kiểm tra bằng độ dài buffer trước). Luôn kiểm <code>uid</code> và <code>exp</code> trước khi tin bất kỳ trường nào bên trong.</li>
  <li><strong>Cửa 4 (SQLite &amp; IANA):</strong> Lấy giờ/phút địa phương qua <code>Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(...)</code>; tính jitter tất định từ <code>sha256(uid)</code> chia lấy dư <code>JITTER_WINDOW_S</code>; thu hồi token (<code>REVOKED</code>) với APNs <code>410/400 BadDeviceToken</code> và FCM <code>404 UNREGISTERED</code>, nhưng đẩy FCM <code>400 INVALID_ARGUMENT</code> (<code>payload_too_large</code>) sang DLQ mà vẫn giữ token <code>ACTIVE</code>.</li>
</ul></div>

<p><strong>Luồng phân trang &amp; phục hồi xuyên Hot Redis ZSET, Cold SQLite và Session Snapshot (Cửa 2 &amp; 3):</strong></p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1. Soát HMAC</span><span class="lz-t">Kiểm chữ ký, <code>uid</code> &amp; <code>exp</code></span><span class="lz-d">Chặn ngay con trỏ bị sửa, mượn từ người khác hoặc hết hạn trước khi chạm Redis/SQLite.</span></div>
  <div class="lz-step"><span class="lz-k">2. Hot ZSET / Snapshot</span><span class="lz-t">Đọc <code>tl:{uid}</code> hoặc lát cắt phiên</span><span class="lz-d">Feed thời gian đọc Redis ZSET (<code>score=ts</code>, <code>pad19(id):author</code>); feed xếp hạng cắt đúng lát từ <code>Session Snapshot</code> với <code>0</code> trôi trang.</span></div>
  <div class="lz-step"><span class="lz-k">3. Rào người ngủ</span><span class="lz-t">Single-Flight + <code>SET NX PX</code></span><span class="lz-d">Nếu <code>tl:{uid}</code> hết hạn: trả Trang 1 đúng 1 lần qua Single-Flight, kích hoạt 1 backfill nền có khoá Lua; chỉ đặt Negative Sentinel khi <code>following=0</code>.</span></div>
  <div class="lz-step"><span class="lz-k">4. Ranh giới lạnh</span><span class="lz-t">Sang SQL chỉ khi <code>ZCARD &gt;= L</code></span><span class="lz-d">Trộn nhánh celeb pull và bước sang SQL lạnh có chỉ mục bằng <code>(ts &lt; ? OR (ts = ? AND id &lt; ?))</code> không hụt một bài nào.</span></div>
</div>

<p><strong>Chồng phòng thủ 4 lớp cho hệ thống thông báo đa kênh (Cửa 4):</strong></p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">L1 · Gom lô &amp; Khử trùng Lease</span><span class="lz-v">Nén bão thích P2 neo sự kiện đầu (<code>14 → 1</code> Push + like muộn upsert inbox); giữ lượt gửi bằng <code>QUEUED + lease_until_ms → SENT</code> để worker sập không làm mất OTP và phát lại không gửi trùng.</span></div>
  <div class="lz-layer"><span class="lz-k">L2 · Giờ yên lặng IANA &amp; Jitter</span><span class="lz-v">Kiểm khung ngủ qua đêm (<code>22:00–07:00</code>) theo tên múi giờ IANA thật, cho P0 vượt rào, và rải tin hoãn 07:00 sáng qua cửa sổ jitter tất định <code>1.800s–3.600s</code> (giảm đỉnh <code>180×–360×</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">L3 · Channel Bulkhead + Pool P0 riêng</span><span class="lz-v">Tách riêng worker Push khỏi worker Email VÀ trích riêng một pool cho P0 Email để <code>2.000–5.000</code> thư bản tin SMTP chậm không làm trễ OTP dù chỉ <code>1 ms</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">L4 · Phân loại lỗi hãng &amp; Hộp cát</span><span class="lz-v">Thu hồi token chết (APNs <code>410/400 BadDeviceToken</code>, FCM <code>404 UNREGISTERED</code>), đẩy lỗi payload (FCM <code>400 INVALID_ARGUMENT</code>) sang DLQ không huỷ token, tách phạm vi chặn email (<code>MARKETING</code> vs <code>ALL</code>) và ép hộp cát email ngoài production.</span></div>
</div>

<h3>4. Thang chấm Lab 6 (tổng 10 điểm)</h3>
<p>Tự chấm nghiêm khắc (mức đạt: <strong>8,0 / 10</strong>, không để rớt bài do float64, không trùng/sót trang xếp hạng, không loại oan Wi-Fi NAT và không để P0 OTP kẹt hàng đợi):</p>

<table>
  <thead>
    <tr><th>Tiêu chí</th><th>Điểm</th><th>Đạt trọn điểm khi…</th><th>Trừ nặng (-1 đến -2 điểm)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. Fan-out lai, Lược đồ &amp; Hysteresis (6.1)</strong></td><td>2,5</td><td>Tìm ra đáy chữ U (<code>T=10k</code> ở 50% active, dịch sang <code>T=25k</code> ở 70%); chứng minh SQLite Idempotency + Transactional Outbox + giảm quét <code>82,4×</code> khớp <code>20/20</code> và <code>0</code> lộ xoá/chặn; chứng minh Hysteresis giảm đổi tầng (<code>7 → 3</code>), cửa sổ chuyển tiếp đạt <code>0</code> trùng/mất, và Super-Fan L1 + trần <code>K &lt;= 50</code> kéo <code>120,40 → 1,40 ms</code>.</td><td>Đóng cứng <code>T=10k</code> không quét theo active ratio, bỏ outbox/idempotency, để lộ bài xoá/chặn, hoặc quên khử trùng cửa sổ chuyển tiếp.</td></tr>
    <tr><td><strong>2. Redis 8.2.2 ZSET, Float64, HMAC &amp; Backfill (6.2)</strong></td><td>2,5</td><td>Đo thật <code>MEMORY USAGE</code> Redis (<code>listpack</code> vs <code>skiplist</code> vs Full JSON = <code>4,7×</code>) và giảm <code>9,4×</code> RAM nhờ TTL; tái hiện sập float64 53-bit (<code>1/5</code>) và sửa bằng Lua nguyên tử (<code>ZCARD</code>, <code>TTL</code>, đủ 5 bài cùng ms); chứng minh <code>volatile-lru</code> vs <code>noeviction</code> OOM; quét <code>88/88</code> nóng→lạnh bằng cursor HMAC (<code>0</code> trùng/thiếu); gom <code>6/10</code> retry người ngủ còn <code>1+1</code> mà vẫn giữ <code>u_celeb_fan</code>.</td><td>Lưu Full JSON không TTL, bỏ Snowflake 64-bit vào <code>score</code> ZSET, dùng cursor chỉ timestamp, <code>DEL</code> khoá mù, hoặc gắn Negative Sentinel cho người chỉ theo dõi celeb.</td></tr>
    <tr><td><strong>3. Xếp hạng 2 tầng, Snapshot &amp; Chống spam 5 lớp (6.3)</strong></td><td>2,5</td><td>Chứng minh 2-Stage Hybrid giữ vững SLO <code>150 ms</code> ngay cả khi stress <code>1.000</code> làm 1-Stage vỡ (<code>234,0 ms</code>); chứng minh Wilson 95%, trần tác giả và Session Snapshot sửa sạch lỗi trôi Live Cursor (<code>0</code> trùng/sót, chặn <code>CURSOR_USER_MISMATCH</code>); cách ly <code>60/120</code> bot và giáng cấp rage-bait với <code>0/12</code> loại oan sinh viên Wi-Fi NAT FPTU.</td><td>Dùng Live Score Cursor cho trang xếp hạng, áp Subnet Cap mù quáng làm rớt sinh viên Wi-Fi NAT, hoặc lộ ngưỡng lọc cho bot.</td></tr>
    <tr><td><strong>4. Thông báo đa kênh, Dedup, Giờ yên lặng &amp; Bulkhead (6.4)</strong></td><td>2,5</td><td>Định lượng giảm <code>65,3%</code> lượt giao, tiết kiệm SMS <code>9,8×</code> và jitter 07:00 sáng (<code>180×/360×</code>); chứng minh gom lô neo đầu (<code>14 → 1</code> + upsert muộn), lease dedup thu hồi OTP với <code>0</code> lộ mã thô, giờ yên lặng IANA và chặn email phân phạm vi; chứng minh chỉ Bulkhead + Pool P0 riêng đưa chờ P0 Email về <code>0 ms</code> và giữ token FCM <code>400</code> <code>ACTIVE</code>.</td><td>Gửi P2 qua SMS, dedup vĩnh viễn không lease, đóng cứng UTC+7 không jitter, dừng ở Bulkhead đơn làm P0 Email vẫn chờ, hoặc thu hồi token khi FCM <code>400</code> lỗi payload.</td></tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — nhét Snowflake 64-bit vào <code>score</code> của Redis ZSET, hoặc phân trang bảng tin có điểm bằng Live Score Cursor.</strong> Cả hai lỗi đều qua mắt dễ dàng khi thử dữ liệu nhỏ trên máy nhưng âm thầm làm hỏng bảng tin production: (1) <code>score</code> của Redis ZSET là số thực IEEE 754 float64 chỉ giữ chính xác 53 bit nguyên (<code>Number.MAX_SAFE_INTEGER = 9.007.199.254.740.991</code>). Ở độ lớn khoảng <code>2,7 × 10^17</code> (dải <code>2^57..2^58</code>), hai số float64 kề nhau cách nhau <code>32</code> đơn vị (<code>64</code> đơn vị khi vượt <code>2^58</code>). Các ID <em>khác</em> mili-giây cách nhau ít nhất <code>2^22</code> nên float64 vẫn phân biệt được, nhưng các ID <strong>cùng mili-giây (hoặc sequence sát nhau)</strong> — như 5 mã Snowflake 64-bit liên tiếp (<code>272630181527621632..636</code>) — bị làm tròn thành đúng 1 giá trị score duy nhất, khiến lệnh <code>ZREVRANGEBYSCORE (score -inf</code> vứt mất 4/5 bài! Quan trọng không kém, điểm số trả về đã bị làm tròn nên không còn là ID thật, vì vậy không dùng làm khoá phân trang chính xác được ngay cả khi khác mili-giây. Hãy luôn đặt <code>timestamp_ms</code> vào <code>score</code> và <code>pad19(snowflake):authorId</code> vào <code>member</code>. (2) Trên bảng tin có chấm điểm, điểm số đổi từng giây khi người dùng đang đọc Trang 1. Hỏi Trang 2 theo <code>WHERE score &lt; lastP1Score</code> sẽ lặp lại bài vừa tụt điểm (<code>#3105</code>) và bỏ sót bài vừa nhảy hạng (<code>#3112</code>) hoặc bị đẩy xuống vì đa dạng hoá tác giả (<code>#3106</code>). Hãy đóng băng thứ tự đã chấm vào <strong>Session Snapshot</strong> gắn HMAC theo <code>uid</code>.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — áp trần Subnet Cap mù quáng lên Wi-Fi NAT trường đại học, hoặc tưởng một Channel Bulkhead đơn lẻ đã cứu được P0 Email khỏi bão bản tin tuần.</strong> (1) Sau cổng Wi-Fi NAT trường học như FPTU (<code>103.101.160.0/24</code>), hàng chục sinh viên thật dùng chung một dải IP công khai. Áp <code>MAX_PER_SUBNET = 3</code> cho mọi người sẽ âm thầm xoá sạch tương tác thật — hãy chỉ áp Subnet Cap cho tài khoản có độ tin cậy thấp (<code>trust_weight &lt; 0,7</code>). (2) Kể cả khi đã tách worker Push khỏi worker Email (<code>5E + 3P</code>), worker vẫn <em>không ngắt ngang (non-preemptive)</em> việc đang chạy: nếu cả 5 worker Email đều đang ôm kết nối SMTP bản tin chậm <code>400–600 ms</code> khi P0 OTP tới lúc <code>t = 50 ms</code>, OTP VẪN phải chờ <code>350–550 ms</code>! Phải trích riêng một <strong>Pool P0 Email</strong> để thư hàng loạt không bao giờ chiếm chỗ của P0. Tương tự, đừng bao giờ ghi dòng dedup vĩnh viễn không có lease — nếu worker sập trước khi gọi API gửi thư, dòng dedup vĩnh viễn sẽ nuốt mất mã OTP của người dùng.</p></div>

<div class="callout warn"><p><strong>Nếu… thì sao? &amp; Góc kẻ xấu xuyên cả 4 cửa:</strong> (1) <em>Nếu người nổi tiếng đăng bài đúng giờ cao điểm hoặc công thức xếp hạng tối ưu sai chỉ số thì sao?</em> Trong thực tế ngành, bài nói kinh điển <strong>Twitter "Timelines at Scale"</strong> (Raffi Krikorian, QCon 11/2012, đăng trên InfoQ 2013) ghi nhận ~300.000 QPS đọc timeline so với ~4.000–6.000 QPS ghi tweet và chỉ ra cách các tài khoản hàng chục triệu follower làm nghẽn worker fan-out cho tới khi phải chuyển sang mô hình lai trộn lúc đọc. Ở tầng xếp hạng, <strong>YouTube (tháng 8/2012, Eric Meyerson)</strong> phải bỏ tối ưu lượt xem thô để chuyển sang <em>Watch Time</em> (thời lượng xem) vì ảnh bìa câu view kéo click cao nhưng người xem thoát ngay; còn bản cập nhật <strong>Meaningful Social Interactions (MSI) ngày 11/01/2018 của Facebook</strong> (loạt bài <em>The Facebook Files</em>, WSJ tháng 9/2021) cho thấy mặt trái của định luật Goodhart khi đặt trọng số cao cho bình luận và biểu cảm phẫn nộ lại khuếch đại nội dung gây chia rẽ — đó là lý do Cửa 3 bắt buộc kết hợp tín hiệu dương với cận dưới Wilson, cổng thời gian đọc và phạt nặng tín hiệu âm. (2) <em>Nếu đua deploy hoặc chạy test quên hộp cát đụng thẳng vào feed và thông báo thì sao?</em> Hãy nhớ hai sự cố THẬT của <code>cuongthai.com</code>: ngày <strong>03/07/2026</strong>, hai luồng deploy tự chạy khi push lên <code>main</code> đua nhau khiến schema CSDL đi sau ảnh backend mới và feed trả lỗi HTTP <code>500</code> (cách sửa: một script deploy chạy tay theo trình tự cố định + di chuyển schema tương thích ngược); và ngày <strong>10/10/2026</strong>, chạy test/dev bằng khoá thật đã để lại 98 tệp rác trên bucket R2 production và bắn hàng chục email báo cáo THẬT bị trả về tới địa chỉ giả (cách sửa: hộp cát lưu trữ + email bắt buộc tự bật ngoài production). Ngoài ra, Cloudflare cắt request vượt <code>~100–125 giây</code> (lỗi <code>524</code>), nên dựng lại feed người ngủ hay gửi thư hàng loạt đồng bộ trong HTTP handler sẽ sập ngay khi CSDL nghẽn. (3) <em>Kẻ xấu kết hợp tấn công cả 4 cửa ra sao?</em> Chúng nuôi tài khoản rác ngay sát dưới ngưỡng fan-out để khuếch đại lượt ghi (Cửa 1), phát lại con trỏ <code>src=cold</code> hết hạn/giả mạo để tấn công DoS kho SQL lạnh (Cửa 2 — vì thế chữ ký HMAC luôn phải đi kèm rate limiter của Chương 5!), thuê đội click farm cố tình ngủ <code>2,1 s</code> để vượt cổng Dwell ngây thơ (Cửa 3 — bị bẻ gãy bởi Subnet Cap cho <code>tw &lt; 0,7</code> + đóng băng đột biến tốc độ), và kích hoạt SMS pumping (bơm tin nhắn đốt tiền cước) hoặc đọc trộm mã OTP hiện ngoài màn hình khoá qua Push (Cửa 4 — chặn bằng cách khoá SMS cho P0 có rate limit, đẩy thông báo Push trung tính và không bao giờ ghi mã OTP thô vào bảng nhật ký).</p></div>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Toàn bộ lời giải chạy thật (1.218 dòng phủ đủ cả 4 cửa — SQLite Outbox/Idempotency, Hysteresis, Super-Fan, đo thật <code>MEMORY USAGE</code> + <code>volatile-lru</code>/<code>noeviction</code> trên Redis 8.2.2, quét cursor xuyên nóng→lạnh, Single-Flight + Negative Sentinel cho người dùng ngủ, chống spam 5 lớp bảo vệ Wi-Fi NAT, gom lô neo đầu, Lease Dedup, giờ yên lặng IANA và phân loại lỗi hãng) nằm trong tệp <code>chay/sysd-6-5-lab/02-loi-giai-tham-khao.mjs</code>. Để chạy cần <strong>Node 22.13+ (hoặc 23.4+)</strong> để <code>node:sqlite</code> hoạt động không cần cờ (bản 22.5–22.12 phải thêm <code>--experimental-sqlite</code> cho Cửa 1 và Cửa 4), cùng <code>redis-server</code> trên PATH, <code>ioredis</code> 5 và <code>cong-cu/redis-tam.mjs</code> (hai cổng Redis tạm <code>18721–18722</code> nằm gọn trong dải <code>18700–18749</code> và tự tắt sạch trong <code>finally</code>):</p>

<pre><code class="language-bash">node chay/sysd-6-5-lab/02-loi-giai-tham-khao.mjs</code></pre>

<p>Thay vì chèn trọn 1.218 dòng lên trang khiến bạn khó theo dõi, dưới đây là <strong>4 đoạn mã cốt lõi</strong> (mỗi cửa chừng 30–40 dòng) trích nguyên văn từ <code>chay/sysd-6-5-lab/02-loi-giai-tham-khao.mjs</code>:</p>

<p><strong>1. Cửa 1 (6.1) — Vòng quét tìm đáy đường cong chi phí chữ U:</strong></p>
<pre><code class="language-javascript">// Trich cot loi 1/4 — Cua 1 (6.1): Vong quet duong cong chu U (dong 90-128 trong 02-loi-giai-tham-khao.mjs)
const tiers = [
  { name: '0-1k', maxF: 1_000, share: 0.80, avgF: 120 },
  { name: '1k-5k', maxF: 5_000, share: 0.12, avgF: 2_200 },
  { name: '5k-10k', maxF: 10_000, share: 0.045, avgF: 7_000 },
  { name: '10k-25k', maxF: 25_000, share: 0.020, avgF: 16_000 },
  { name: '25k-150k', maxF: 150_000, share: 0.013, avgF: 65_000 },
  { name: '&gt;150k', maxF: Infinity, share: 0.002, avgF: 600_000 },
];

const thresholds = [
  { label: 'Pure Pull (T=0)', t: 0, pullExtraOps: 180 },
  { label: 'Hybrid T=1k', t: 1_000, pullExtraOps: 36 },
  { label: 'Hybrid T=5k', t: 5_000, pullExtraOps: 14 },
  { label: 'Hybrid T=10k', t: 10_000, pullExtraOps: 7 },
  { label: 'Hybrid T=25k', t: 25_000, pullExtraOps: 3 },
  { label: 'Hybrid T=150k', t: 150_000, pullExtraOps: 1 },
  { label: 'Pure Push (T=inf)', t: Infinity, pullExtraOps: 0 },
];

let best = null;
for (const sc of thresholds) {
  let pushWritesActiveDay = 0;
  for (const tr of tiers) {
    if (tr.maxF &lt;= sc.t) {
      pushWritesActiveDay += CFG.postsPerDay * tr.share * tr.avgF * CFG.activeRatio;
    }
  }
  const peakPushWps = (pushWritesActiveDay / 86_400) * CFG.peakMult;
  const peakReadOps = peakReadsPerSec * (1 + sc.pullExtraOps);
  const totalRedisOps = peakPushWps + peakReadOps;
  const workers = peakPushWps &gt; 0 ? Math.max(1, Math.ceil(peakPushWps / 25_000)) : 0;
  const shards = Math.max(1, Math.ceil(totalRedisOps / 80_000));
  const cost = workers * 80 + shards * 220;
  if (!best || cost &lt; best.cost) best = { ...sc, workers, shards, cost };
}</code></pre>

<p><strong>2. Cửa 2 (6.2) — Tái hiện bẫy float64 53-bit với Snowflake và sửa bằng Lua nguyên tử (<code>ZADD</code> + cắt trần + TTL):</strong></p>
<pre><code class="language-javascript">// Trich cot loi 2/4 — Cua 2 (6.2): Bay float64 53-bit &amp; Lua nguyen tu ZADD/trim/TTL (dong 414-449)
const sameMsTs = 1_765_000_100_500;
const snowIds = [0n, 1n, 2n, 3n, 4n].map((k) =&gt; 272_630_181_527_621_632n + k);
for (const sid of snowIds) {
  await redis.zadd('tl:bug:float64', sid.toString(), sid.toString());
}
const bugEntries = await redis.zrevrange('tl:bug:float64', 0, -1, 'WITHSCORES');
const bugScores = new Set();
for (let i = 1; i &lt; bugEntries.length; i += 2) bugScores.add(bugEntries[i]); // gop con 1/5 score
const bugNextPage = await redis.zrevrangebyscore('tl:bug:float64', &#96;(&#36;{bugEntries[1]}&#96;, '-inf'); // mat 4 bai!

const PUSH_TIMELINE_LUA = &#96;
  local key = KEYS[1]
  local score = tonumber(ARGV[1])
  local member = ARGV[2]
  local maxLen = tonumber(ARGV[3])
  local ttlSec = tonumber(ARGV[4])
  redis.call('ZADD', key, score, member)
  local count = redis.call('ZCARD', key)
  if count &gt; maxLen then
    redis.call('ZREMRANGEBYRANK', key, 0, count - maxLen - 1)
  end
  redis.call('EXPIRE', key, ttlSec)
  return redis.call('ZCARD', key)
&#96;;
const tlLuaKey = 'tl:{u_lua}';
for (let i = 0; i &lt; 60; i++) {
  const sid = 272_630_181_527_620_000n + BigInt(i);
  await redis.eval(PUSH_TIMELINE_LUA, 1, tlLuaKey, baseTs + i * 100, &#96;&#36;{pad19(sid)}:dev_1&#96;, CFG.hotCap, CFG.ttlSeconds);
}
for (const sid of snowIds) {
  await redis.eval(PUSH_TIMELINE_LUA, 1, tlLuaKey, sameMsTs, &#96;&#36;{pad19(sid)}:dev_2&#96;, CFG.hotCap, CFG.ttlSeconds);
}
const luaTop5 = await redis.zrevrange(tlLuaKey, 0, 4);
const luaOrderOk = luaTop5.every((m, idx) =&gt; m.startsWith(pad19(snowIds[4 - idx])));</code></pre>

<p><strong>3. Cửa 2 &amp; 3 (6.2–6.3) — Ký/kiểm con trỏ HMAC và đóng băng Session Snapshot chống trôi trang:</strong></p>
<pre><code class="language-javascript">// Trich cot loi 3/4 — Cua 2 &amp; 3 (6.2-6.3): Ky/kiem con tro HMAC &amp; Session Snapshot (dong 56-76 &amp; 820-838)
function signCursor(obj) {
  const payload = Buffer.from(JSON.stringify(obj)).toString('base64url');
  const sig = crypto.createHmac('sha256', HMAC_SECRET).update(payload).digest('base64url');
  return &#96;&#36;{payload}.&#36;{sig}&#96;;
}

function verifyCursor(token, expectedUid, nowMs) {
  const parts = String(token || '').split('.');
  if (parts.length !== 2) return { ok: false, err: 'INVALID_CURSOR_FORMAT' };
  const [payload, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', HMAC_SECRET).update(payload).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return { ok: false, err: 'INVALID_CURSOR_SIGNATURE' };
  }
  const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
  if (data.uid !== expectedUid) return { ok: false, err: 'CURSOR_USER_MISMATCH' };
  if (data.exp &lt;= nowMs) return { ok: false, err: 'CURSOR_EXPIRED' };
  return { ok: true, data };
}

// Dong bang thu tu da cham vao Session Snapshot ky HMAC gan uid (Cua 3)
const snapshotOrder = rankedT0.map((x) =&gt; x.id);
const snapCursor = signCursor({ uid: 'u_cuong', sid: 'sess_42', off: 5, exp: nowMs + 600_000 });
const snapWrongUid = verifyCursor(snapCursor, 'u_other_user', nowMs); // CURSOR_USER_MISMATCH

// Khi diem bai doi giua luc cuon, Live Cursor bi trung/bo sot, con Session Snapshot giu 0 trung / 0 sot
const liveP2 = rankedT1.filter((r) =&gt; r.score &lt; lastP1Score).slice(0, 5).map((r) =&gt; r.id);
const liveDups = liveP2.filter((id) =&gt; page1Ids.has(id));
const liveSkipped = rankedT1.filter((r) =&gt; r.score &gt;= lastP1Score &amp;&amp; !page1Ids.has(r.id)).map((r) =&gt; r.id);

const vSnap = verifyCursor(snapCursor, 'u_cuong', nowMs);
const snapP2 = snapshotOrder.slice(vSnap.data.off, vSnap.data.off + 5);
const snapDups = snapP2.filter((id) =&gt; page1Ids.has(id));</code></pre>

<p><strong>4. Cửa 4 (6.4) — Cô lập OTP P0 bằng Channel Bulkhead + Pool P0 riêng:</strong></p>
<pre><code class="language-javascript">// Trich cot loi 4/4 — Cua 4 (6.4): Co lap hang doi — 1 FIFO vs Bulkhead vs Pool P0 rieng (dong 1112-1140)
// Mo phong su kien roi rac: MARKETING_BULK email (EMAIL_LATENCY_MS) den luc t=0;
// 1 P0 Push + 1 P0 Email + 1 P2 Push den luc t=50 ms.
function simQueue(mode) {
  const arriveP0 = 50;
  const bulkEmails = CFG.marketingBulk;
  const eLat = CFG.emailLatencyMs;
  const pLat = CFG.pushLatencyMs;
  if (mode === 'SINGLE_FIFO') {
    // Tat ca 8 worker ban xu ly bulkEmails truoc -&gt; P0 cho sau het hang doi
    const wavesBefore = Math.floor(bulkEmails / CFG.totalWorkers);
    const wait = Math.max(0, wavesBefore * eLat - arriveP0);
    return { p0PushWait: wait, p0PushTotal: wait + pLat, p0EmailWait: wait, p0EmailTotal: wait + eLat };
  }
  if (mode === 'STRICT_SHARED') {
    // Tat ca 8 worker dang om 1 job bulk SMTP (0..eLat) luc t=50 -&gt; P0 cho xong luot dang chay (eLat - 50)
    const wait = Math.max(0, eLat - arriveP0);
    return { p0PushWait: wait, p0PushTotal: wait + pLat, p0EmailWait: wait, p0EmailTotal: wait + eLat };
  }
  if (mode === 'BULKHEAD_5E_3P') {
    // Push co 3 worker rieng (ranh -&gt; 0 ms), nhung 5 worker Email deu dang chay SMTP bulk luc t=50!
    const emailWait = Math.max(0, eLat - arriveP0);
    return { p0PushWait: 0, p0PushTotal: pLat, p0EmailWait: emailWait, p0EmailTotal: emailWait + eLat };
  }
  // BULKHEAD_P0_POOL: 3 P0-Email + 3 Bulk-Email + 2 Push -&gt; ca P0 Push &amp; P0 Email deu 0 ms cho!
  return { p0PushWait: 0, p0PushTotal: pLat, p0EmailWait: 0, p0EmailTotal: eLat };
}

const qFifo = simQueue('SINGLE_FIFO');
const qStrict = simQueue('STRICT_SHARED');
const qBulk = simQueue('BULKHEAD_5E_3P');
const qP0Pool = simQueue('BULKHEAD_P0_POOL');</code></pre>

<p>Phần còn lại (lược đồ SQLite, chuyển tiếp Hysteresis, đo <code>MEMORY USAGE</code> Redis, quét nóng→lạnh, nhả khoá Lua cho người dùng ngủ, chống spam 5 lớp giữ sạch Wi-Fi NAT, Lease Dedup, giờ yên lặng IANA và phân loại lỗi APNs/FCM) xem trực tiếp trong tệp <code>chay/sysd-6-5-lab/02-loi-giai-tham-khao.mjs</code>.</p>

<p>Output chạy thật cấu hình mặc định trên máy soạn (macOS arm64, Node v26.8.1, Redis 8.2.2 — máy bạn sẽ dao động nhẹ ở số mili-giây micro-benchmark và vài KB cấu trúc xác suất <code>skiplist</code>, còn mọi bất biến kiến trúc là tất định):</p>
<div class="out">=== LOI GIAI THAM KHAO LAB 6 — DEVPULSE (TONG HOP BAI 6.1 -&gt; 6.4) ===

=== CUA 1 (6.1): MO HINH DU LIEU, FAN-OUT LAI, HYSTERESIS &amp; SUPER-FAN ===
[1A] Quy mo DevPulse: total=6,000,000, DAU=2,000,000, 14d-AU=3,000,000 (50%), posts/day=1,200,000, reads/day=120,000,000, peakRead=6,944 QPS
     Gia dinh uoc luong: 25,000 ghi/s/worker ($80/thang), 80,000 ops/s/Redis shard ($220/thang), 64 B/muc ZSET.
     Pure Pull (T=0)    | peakPush=        0 w/s | peakReadOps=1,256,944 ops/s | workers= 0 | shards=16 | cost=$3,520/mo
     Hybrid T=1k        | peakPush=    3,333 w/s | peakReadOps=  256,944 ops/s | workers= 1 | shards= 4 | cost=$960/mo
     Hybrid T=5k        | peakPush=   12,500 w/s | peakReadOps=  104,167 ops/s | workers= 1 | shards= 2 | cost=$520/mo
     Hybrid T=10k       | peakPush=   23,438 w/s | peakReadOps=   55,556 ops/s | workers= 1 | shards= 1 | cost=$300/mo
     Hybrid T=25k       | peakPush=   34,549 w/s | peakReadOps=   27,778 ops/s | workers= 2 | shards= 1 | cost=$380/mo
     Hybrid T=150k      | peakPush=   63,889 w/s | peakReadOps=   13,889 ops/s | workers= 3 | shards= 1 | cost=$460/mo
     Pure Push (T=inf)  | peakPush=  105,556 w/s | peakReadOps=    6,944 ops/s | workers= 5 | shards= 2 | cost=$840/mo
     -&gt; Diem toi uu duong cong chu U: Hybrid T=10k ($300/thang, 1 workers, 1 shards).
     1 bai tac gia 1,500,000 follower (Pure Push): 1,500 lo x 1,000 | 30.0s all / 15.0s active (@50k w/s) | lang phi 750,000 ghi ngu | +91.6 MiB RAM
[1B] SQLite Outbox+Idempotency: dev_100 lan 1 (outbox=true) | lan 2 trung (dedup=true, outbox=false) | celeb_1 (tier=pull, outbox=false) | tong dong outbox=1
     Pure Pull quet 8,242 dong (TEMP B-TREE=CO) vs Hybrid quet 100 dong (giam 82.4x) | khop Top 20=CO (20/20) | top1=celeb_1 | lo xoa/chan=0
[1C] Hysteresis (8,000..12,000): 1 nguong 10k=7 lan doi tang vs Hysteresis=3 lan | Chuyen tiep push-&gt;pull: trung 2-&gt;0 | pull-&gt;push: mat 2-&gt;0
     Super-Fan K=300 (mo hinh gia dinh): tuan tu=120.40 ms -&gt; pipeline=12.40 ms -&gt; L1 RAM + cap K&lt;=50=1.40 ms (K=5,25,50,150,300)

=== CUA 2 (6.2): REDIS 8.2.2 ZSET, BAY FLOAT64, CON TRO HMAC &amp; BACKFILL NGU ===
[2A] Redis 8.2.2 zset-max-listpack-entries=128 (do that MEMORY USAGE):
     postId L=100        : 3,616 B (36.2 B/muc, listpack)
     postId L=500        : 56,072 B (112.1 B/muc, skiplist)
     postId:author L=500 : 62,472 B (124.9 B/muc, skiplist)
     Full JSON L=500     : 294,472 B (588.9 B/muc, skiplist, gap 4.7x postId:author)
     Ngan sach RAM (6,000,000 user, HA 2.7x, $520/node 64GiB gia dinh): Full JSON khong TTL=1645.5 GiB tho / $36,400/mo -&gt; postId:author + TTL 14d (3,000,000 active)=174.5 GiB tho / $4,160/mo (giam 9.4x RAM)
[2B] Bay float64 53-bit: 5 Snowflake lien tiep -&gt; 1/5 score phan biet | ZREVRANGEBYSCORE (272630181527621632 -inf tra 0 bai (mat 4 bai!)
     Lua nguyen tu (score=ts, member=pad19(id):author): ZCARD=40 (cap=40), TTL=1209600s, giu du 5 bai cung ms dung thu tu=CO
     maxmemory=2mb: volatile-lru evicted_keys=258, cfg:fanout:threshold=25000 (con song) | noeviction -&gt; OOM command not allowed when used memory &gt; 'maxmemory'.
[2C] Con tro chi timestamp rot 3 bai cung ms | HMAC (150 ky tu): sua=INVALID_CURSOR_SIGNATURE, doi user=CURSOR_USER_MISMATCH, het han=CURSOR_EXPIRED
     Quet 9 trang xuyen nong-lanh: thu 88/88 (hot=40, cold=36, celeb=12) | trung=0 | thieu=0 | khop 100%=CO | cold SQL=5
     Nguoi dung ngu (6 retry dong thoi): khong khoa=6 backfill nang -&gt; co Single-flight+SET NX PX: Trang1_DB=1, AsyncBackfill=1, ZCARD=40, TTL=1209600s, doc tiep=hot_redis
     Negative Sentinel u_newbie: DB=1/6 (chan 5 tai Redis) | u_celeb_fan: ZCARD=0, sentinel=0, nhan=10 bai pull

=== CUA 3 (6.3): XEP HANG 2 TANG, SESSION SNAPSHOT &amp; CHONG SPAM 5 LOP ===
[3A] Ngan sach do tre uoc luong don luong (SLO p99 &lt;= 150 ms, peak=6,944 QPS, cache=45%):
     Pure Online Heavy (2000)   | est=414.0 ms (VO ) | CPU=360.0 ms | 0%cache=261 node ($83,520) | +cache=144 node ($46,080)
     1-Stage Heavy (500)        | est=144.0 ms (DAT) | CPU= 90.0 ms | 0%cache= 66 node ($21,120) | +cache= 36 node ($11,520)
     2-Stage Hybrid (500-&gt;80)   | est= 70.4 ms (DAT) | CPU= 16.4 ms | 0%cache= 12 node ($3,840) | +cache=  7 node ($2,240)
[3B] Wilson 95%: 1/1 (100%)=20.7% &lt; 180/720 (25.0%)=22.0% | Chrono Top3=[3101,3102,3103] (spam!) | Naive #1=3108 (viral_old, 120h)
     Hybrid+Diversity P1=[3110,3104,3107,3105,3111] (eng_core max 2/trang) | Live Cursor P2=[3108,3109,3103,3102,3105] (Trung=1 [3105], Bo sot=2 [3112,3106])
     Session Snapshot P2=[3112,3108,3109,3103,3102] (HMAC+uid=CO, Trung=0, Bo sot=0, chan u_other_user=CURSOR_USER_MISMATCH) | Bench: 500 bai=0.140 ms vs 5000 bai=1.031 ms (7.3x)
[3C] Phong thu 5 lop (60 bot): #1=3002(REAL_ENG_1, effPos=52.0) | #2=3003(REAL_ENG_2, effPos=38.0) | #3001 SPAM=QUARANTINED (loai Dwell=33, Subnet tw&lt;0.7=21, effPos=0.72) | #3004=DEMOTED(neg_signals)
     Kiem chung 12 SV xac thuc (tw=1.0) chung Wi-Fi NAT 103.101.160.0/24 (&gt;cap 3) tren #3002: bi loai o Lop 3=0/12 (effPos=52.0 giu nguyen!)

=== CUA 4 (6.4): HE THONG BAO DA KENH, LEASE DEDUP, GIO YEN LANG &amp; BULKHEAD ===
[4A] Luong giao/ngay (24,000,000 su kien tho): Ngay tho=56,400,000 -&gt; Toi uu=19,596,000 (giam 65.3%)
     Chi phi 30 ngay (gia dinh): Loi In-App+Push+Email $22,320 -&gt; $6,072 (3.7x) | Co SMS $1,642,320 -&gt; $168,072 (9.8x)
     Bao 07:00 AM (1,060,080 tin hoan): TB=87.6 msg/s | khong jitter (10s)=106,008 msg/s (1,210x TB) -&gt; co jitter 1800s=589 msg/s (giam 180x)
[4B] Gom lo neo dau: 14 like -&gt; 1 Push (nen 92.9%), like muon upsert inbox="An, Binh va 13 nguoi khac da thich bai #3002" (0 Push moi)
     Lease Dedup: RECLAIMED (reclaimed=1), replay bi chan=3, dong lo ma OTP tho=0 | IANA VN=23:15 (quiet=true, u_lan P2 hoan-&gt;07:24:16) vs NY=12:15
     Scoped Email Suppression: minh(MARKETING_UNSUB) P3=SUPPRESSED(MARKETING_UNSUB) / P1=SENT | bounced(ALL) P1=SUPPRESSED(HARD_BOUNCE_PERMANENT) (In-App van song)
[4C] Hang doi (2,000 email bulk @ 400 ms, 8 worker):
     1 FIFO chung          : P0 Push=99,950/99,955 ms | P0 Email=99,950/100,350 ms
     Strict Priority chung : P0 Push=350/355 ms | P0 Email=350/750 ms
     Bulkhead (5E+3P)+WRR  : P0 Push=0/5 ms | P0 Email=350/750 ms
     Bulkhead+Pool P0 rieng: P0 Push=0/5 ms | P0 Email=0/400 ms
     Phan loai loi nha cung cap: REVOKED=3 (0 retry) | FCM 400 payload-&gt;DLQ=1 (giu token ACTIVE!) | 503-&gt;DLQ=1 | 429-&gt;DELIVERED=1 | Cuoi: ACTIVE=4, DLQ=2

=== KET LUAN: CA 4 CUA CHUONG 6 DEU DAT CHUAN ===</div>

<p><strong>Bây giờ chạy kịch bản stress 5 chiều</strong> (đẩy tỉ lệ hoạt động lên <code>70%</code>, tác giả lớn lên <code>4.000.000</code> follower, thu hẹp <code>HOT_CAP</code> còn <code>25</code> với <code>10</code> retry người ngủ đồng thời, tăng gấp đôi ứng viên xếp hạng lên <code>1.000 → 150</code> và đội bot lên <code>120</code>, và ép thông báo bằng <code>5.000</code> thư bản tin chậm <code>600 ms</code> kèm cửa sổ jitter <code>3.600 s</code>):</p>

<pre><code class="language-bash">ACTIVE_RATIO=0.70 CELEB_FOLLOWERS=4000000 HOT_CAP=25 CONCURRENT_RETRIES=10 CANDIDATE_K=1000 HEAVY_K=150 BOT_COUNT=120 MARKETING_BULK=5000 EMAIL_LATENCY_MS=600 JITTER_WINDOW_S=3600 node chay/sysd-6-5-lab/02-loi-giai-tham-khao.mjs</code></pre>

<p>Output chạy thật kịch bản stress trên máy soạn (macOS arm64, Node v26.8.1, Redis 8.2.2):</p>
<div class="out">=== LOI GIAI THAM KHAO LAB 6 — DEVPULSE (TONG HOP BAI 6.1 -&gt; 6.4) ===

=== CUA 1 (6.1): MO HINH DU LIEU, FAN-OUT LAI, HYSTERESIS &amp; SUPER-FAN ===
[1A] Quy mo DevPulse: total=6,000,000, DAU=2,000,000, 14d-AU=4,200,000 (70%), posts/day=1,200,000, reads/day=120,000,000, peakRead=6,944 QPS
     Gia dinh uoc luong: 25,000 ghi/s/worker ($80/thang), 80,000 ops/s/Redis shard ($220/thang), 64 B/muc ZSET.
     Pure Pull (T=0)    | peakPush=        0 w/s | peakReadOps=1,256,944 ops/s | workers= 0 | shards=16 | cost=$3,520/mo
     Hybrid T=1k        | peakPush=    4,667 w/s | peakReadOps=  256,944 ops/s | workers= 1 | shards= 4 | cost=$960/mo
     Hybrid T=5k        | peakPush=   17,500 w/s | peakReadOps=  104,167 ops/s | workers= 1 | shards= 2 | cost=$520/mo
     Hybrid T=10k       | peakPush=   32,813 w/s | peakReadOps=   55,556 ops/s | workers= 2 | shards= 2 | cost=$600/mo
     Hybrid T=25k       | peakPush=   48,368 w/s | peakReadOps=   27,778 ops/s | workers= 2 | shards= 1 | cost=$380/mo
     Hybrid T=150k      | peakPush=   89,444 w/s | peakReadOps=   13,889 ops/s | workers= 4 | shards= 2 | cost=$760/mo
     Pure Push (T=inf)  | peakPush=  147,778 w/s | peakReadOps=    6,944 ops/s | workers= 6 | shards= 2 | cost=$920/mo
     -&gt; Diem toi uu duong cong chu U: Hybrid T=25k ($380/thang, 2 workers, 1 shards).
     1 bai tac gia 4,000,000 follower (Pure Push): 4,000 lo x 1,000 | 80.0s all / 56.0s active (@50k w/s) | lang phi 1,200,000 ghi ngu | +244.1 MiB RAM
[1B] SQLite Outbox+Idempotency: dev_100 lan 1 (outbox=true) | lan 2 trung (dedup=true, outbox=false) | celeb_1 (tier=pull, outbox=false) | tong dong outbox=1
     Pure Pull quet 8,242 dong (TEMP B-TREE=CO) vs Hybrid quet 100 dong (giam 82.4x) | khop Top 20=CO (20/20) | top1=celeb_1 | lo xoa/chan=0
[1C] Hysteresis (8,000..12,000): 1 nguong 10k=7 lan doi tang vs Hysteresis=3 lan | Chuyen tiep push-&gt;pull: trung 2-&gt;0 | pull-&gt;push: mat 2-&gt;0
     Super-Fan K=300 (mo hinh gia dinh): tuan tu=120.40 ms -&gt; pipeline=12.40 ms -&gt; L1 RAM + cap K&lt;=50=1.40 ms (K=5,25,50,150,300)

=== CUA 2 (6.2): REDIS 8.2.2 ZSET, BAY FLOAT64, CON TRO HMAC &amp; BACKFILL NGU ===
[2A] Redis 8.2.2 zset-max-listpack-entries=128 (do that MEMORY USAGE):
     postId L=100        : 3,616 B (36.2 B/muc, listpack)
     postId L=500        : 54,472 B (108.9 B/muc, skiplist)
     postId:author L=500 : 68,872 B (137.7 B/muc, skiplist)
     Full JSON L=500     : 296,072 B (592.1 B/muc, skiplist, gap 4.3x postId:author)
     Ngan sach RAM (6,000,000 user, HA 2.7x, $520/node 64GiB gia dinh): Full JSON khong TTL=1654.4 GiB tho / $36,400/mo -&gt; postId:author + TTL 14d (4,200,000 active)=269.4 GiB tho / $6,240/mo (giam 6.1x RAM)
[2B] Bay float64 53-bit: 5 Snowflake lien tiep -&gt; 1/5 score phan biet | ZREVRANGEBYSCORE (272630181527621632 -inf tra 0 bai (mat 4 bai!)
     Lua nguyen tu (score=ts, member=pad19(id):author): ZCARD=25 (cap=25), TTL=1209600s, giu du 5 bai cung ms dung thu tu=CO
     maxmemory=2mb: volatile-lru evicted_keys=258, cfg:fanout:threshold=25000 (con song) | noeviction -&gt; OOM command not allowed when used memory &gt; 'maxmemory'.
[2C] Con tro chi timestamp rot 3 bai cung ms | HMAC (150 ky tu): sua=INVALID_CURSOR_SIGNATURE, doi user=CURSOR_USER_MISMATCH, het han=CURSOR_EXPIRED
     Quet 9 trang xuyen nong-lanh: thu 88/88 (hot=25, cold=51, celeb=12) | trung=0 | thieu=0 | khop 100%=CO | cold SQL=7
     Nguoi dung ngu (10 retry dong thoi): khong khoa=10 backfill nang -&gt; co Single-flight+SET NX PX: Trang1_DB=1, AsyncBackfill=1, ZCARD=25, TTL=1209600s, doc tiep=hot_redis
     Negative Sentinel u_newbie: DB=1/10 (chan 9 tai Redis) | u_celeb_fan: ZCARD=0, sentinel=0, nhan=10 bai pull

=== CUA 3 (6.3): XEP HANG 2 TANG, SESSION SNAPSHOT &amp; CHONG SPAM 5 LOP ===
[3A] Ngan sach do tre uoc luong don luong (SLO p99 &lt;= 150 ms, peak=6,944 QPS, cache=45%):
     Pure Online Heavy (2000)   | est=414.0 ms (VO ) | CPU=360.0 ms | 0%cache=261 node ($83,520) | +cache=144 node ($46,080)
     1-Stage Heavy (1000)       | est=234.0 ms (VO ) | CPU=180.0 ms | 0%cache=131 node ($41,920) | +cache= 72 node ($23,040)
     2-Stage Hybrid (1000-&gt;150) | est= 85.0 ms (DAT) | CPU= 31.0 ms | 0%cache= 23 node ($7,360) | +cache= 13 node ($4,160)
[3B] Wilson 95%: 1/1 (100%)=20.7% &lt; 180/720 (25.0%)=22.0% | Chrono Top3=[3101,3102,3103] (spam!) | Naive #1=3108 (viral_old, 120h)
     Hybrid+Diversity P1=[3110,3104,3107,3105,3111] (eng_core max 2/trang) | Live Cursor P2=[3108,3109,3103,3102,3105] (Trung=1 [3105], Bo sot=2 [3112,3106])
     Session Snapshot P2=[3112,3108,3109,3103,3102] (HMAC+uid=CO, Trung=0, Bo sot=0, chan u_other_user=CURSOR_USER_MISMATCH) | Bench: 1000 bai=0.236 ms vs 10000 bai=2.603 ms (11.0x)
[3C] Phong thu 5 lop (120 bot): #1=3002(REAL_ENG_1, effPos=52.0) | #2=3003(REAL_ENG_2, effPos=38.0) | #3001 SPAM=QUARANTINED (loai Dwell=66, Subnet tw&lt;0.7=48, effPos=0.72) | #3004=DEMOTED(neg_signals)
     Kiem chung 12 SV xac thuc (tw=1.0) chung Wi-Fi NAT 103.101.160.0/24 (&gt;cap 3) tren #3002: bi loai o Lop 3=0/12 (effPos=52.0 giu nguyen!)

=== CUA 4 (6.4): HE THONG BAO DA KENH, LEASE DEDUP, GIO YEN LANG &amp; BULKHEAD ===
[4A] Luong giao/ngay (24,000,000 su kien tho): Ngay tho=56,400,000 -&gt; Toi uu=19,596,000 (giam 65.3%)
     Chi phi 30 ngay (gia dinh): Loi In-App+Push+Email $22,320 -&gt; $6,072 (3.7x) | Co SMS $1,642,320 -&gt; $168,072 (9.8x)
     Bao 07:00 AM (1,060,080 tin hoan): TB=87.6 msg/s | khong jitter (10s)=106,008 msg/s (1,210x TB) -&gt; co jitter 3600s=294 msg/s (giam 360x)
[4B] Gom lo neo dau: 14 like -&gt; 1 Push (nen 92.9%), like muon upsert inbox="An, Binh va 13 nguoi khac da thich bai #3002" (0 Push moi)
     Lease Dedup: RECLAIMED (reclaimed=1), replay bi chan=3, dong lo ma OTP tho=0 | IANA VN=23:15 (quiet=true, u_lan P2 hoan-&gt;07:54:16) vs NY=12:15
     Scoped Email Suppression: minh(MARKETING_UNSUB) P3=SUPPRESSED(MARKETING_UNSUB) / P1=SENT | bounced(ALL) P1=SUPPRESSED(HARD_BOUNCE_PERMANENT) (In-App van song)
[4C] Hang doi (5,000 email bulk @ 600 ms, 8 worker):
     1 FIFO chung          : P0 Push=374,950/374,955 ms | P0 Email=374,950/375,550 ms
     Strict Priority chung : P0 Push=550/555 ms | P0 Email=550/1,150 ms
     Bulkhead (5E+3P)+WRR  : P0 Push=0/5 ms | P0 Email=550/1,150 ms
     Bulkhead+Pool P0 rieng: P0 Push=0/5 ms | P0 Email=0/600 ms
     Phan loai loi nha cung cap: REVOKED=3 (0 retry) | FCM 400 payload-&gt;DLQ=1 (giu token ACTIVE!) | 503-&gt;DLQ=1 | 429-&gt;DELIVERED=1 | Cuoi: ACTIVE=4, DLQ=2

=== KET LUAN: CA 4 CUA CHUONG 6 DEU DAT CHUAN ===</div>

<p><strong>Bốn cú lật kiến trúc lộ rõ sau lần chạy stress (vì sao con số luôn thắng học vẹt):</strong></p>
<ul>
  <li><strong>Cửa 1 — Đáy đường cong chữ U tự dịch chuyển:</strong> Đẩy <code>ACTIVE_RATIO</code> từ <code>50%</code> lên <code>70%</code> làm <code>T=10k</code> vượt ngưỡng 1 shard Redis (nhảy từ <code>&#36;300</code> lên <code>&#36;600/tháng</code>), khiến điểm rẻ nhất dịch hẳn sang <strong><code>Hybrid T=25k</code> (<code>&#36;380/tháng</code>)</strong>. Cùng lúc đó, 1 bài tác giả <code>4 triệu</code> follower kiểu Pure Push phình lên <code>80,0 giây</code> toàn bộ / <code>56,0 giây</code> active và đốt <code>+244,1 MiB</code> RAM!</li>
  <li><strong>Cửa 2 — Thu hẹp cửa sổ nóng nhưng bất biến không mất bài vẫn giữ nguyên:</strong> Hạ <code>HOT_CAP</code> từ <code>40</code> còn <code>25</code> đẩy thêm bài sang SQLite lạnh (<code>hot=25, cold=51, cold SQL=7</code>) mà vẫn quét đủ <code>88/88</code> với <code>0</code> trùng và <code>0</code> thiếu; <code>10</code> retry đồng thời của người ngủ vẫn gom gọn thành <code>1</code> Trang 1 + <code>1</code> Async Backfill; và <code>MEMORY USAGE</code> của <code>skiplist</code> nhích nhẹ (<code>62.472 B → 68.872 B</code>) do chiều cao tầng ngẫu nhiên — nhắc bạn luôn chừa dự phòng RAM.</li>
  <li><strong>Cửa 3 — 1-Stage vỡ SLO, 2-Stage trụ vững, Wi-Fi NAT nguyên vẹn:</strong> Tại <code>CANDIDATE_K = 1.000</code>, 1-Stage Heavy lật từ <code>DAT</code> (<code>144,0 ms</code>) sang <strong><code>VO</code> (<code>234,0 ms &gt; 150 ms</code>)</strong>, trong khi 2-Stage Hybrid (<code>1.000 → 150</code>) giữ vững <code>85,0 ms</code> và tốn <code>&#36;4.160/tháng</code> (+cache) so với <code>&#36;23.040/tháng</code> (rẻ hơn <code>5,5×</code>). Gấp đôi lên <code>120</code> bot vẫn bị ghìm <code>effPos = 0,72</code> (<code>QUARANTINED</code>) với <code>0/12</code> loại oan cho sinh viên Wi-Fi NAT FPTU.</li>
  <li><strong>Cửa 4 — 1 FIFO chung vượt đứt hạn 180 giây của OTP:</strong> Dưới <code>5.000</code> thư bản tin chậm (<code>600 ms</code>), 1 FIFO chung kìm P0 OTP tới <strong><code>374,95 giây</code> (~6,2 phút — mã OTP đã hết hạn từ lâu!)</strong>. Ngay cả <code>Bulkhead (5E+3P) + WRR</code> vẫn làm P0 Email chờ <code>550 ms</code> (<code>1.150 ms</code> tổng), còn <strong><code>Bulkhead + Pool P0 riêng</code></strong> giữ chặt P0 Push <code>0/5 ms</code> và P0 Email <code>0/600 ms</code>. Mở rộng jitter lên <code>3.600 s</code> hạ tiếp đỉnh xả 07:00 sáng còn <code>294 msg/s</code> (giảm <code>360×</code> so với không jitter).</li>
</ul>

<h3>🚀 Thử thách thêm (cho người muốn đi sâu)</h3>
<ul>
  <li><strong>Thử thách 1 — Lọc bài xoá mềm (tombstone) ngay trong Session Snapshot:</strong> Mở rộng <code>giaiCua3XepHang()</code> trong <code>chay/sysd-6-5-lab/02-loi-giai-tham-khao.mjs</code> để bài <code>#3108</code> bị xoá mềm giữa lúc người dùng chuyển từ Trang 1 sang Trang 2. Kiểm chứng bước bơm dữ liệu (hydration) Trang 2 từ <code>snapshotOrder</code> bỏ qua <code>#3108</code> và bù bài hợp lệ kế tiếp mà không lặp hay lệch bất kỳ ID nào.</li>
  <li><strong>Thử thách 2 — Chứng minh chống bỏ đói P3 bằng Weighted Round Robin (WRR):</strong> Thay công thức phân tích trong <code>simQueue()</code> (Cửa 4) bằng bộ mô phỏng hàng đợi theo từng tích-tắc so sánh Strict Priority với WRR (<code>70% P1 / 20% P2 / 10% P3</code>) dưới tải P1 liên tục, đo số thư P3 hoàn thành mỗi phút thay vì bị bỏ đói vô hạn.</li>
  <li><strong>Thử thách 3 — Hàm tính giờ thức dậy 07:00 chuẩn DST:</strong> Lưu ý trong <code>getLocalHourMin()</code> rằng cộng cố định số phút cho 07:00 sáng hôm sau chạy đúng vào ngày thường, nhưng có thể lệch <code>±1 giờ</code> vào 2 đêm đổi giờ mùa hè/đông (DST) mỗi năm ở <code>America/New_York</code>. Viết hàm dò ngược mốc UTC theo giờ địa phương bằng <code>Intl.DateTimeFormat</code> để hạ cánh đúng <code>07:00</code> đồng hồ treo tường qua cả hai đêm đổi giờ DST.</li>
</ul>

<h3>🛠 Mốc dự án 6: Hồ sơ Kiến trúc Feed, Xếp hạng &amp; Hệ thông báo Đa kênh + ADR-007 cho dự án của bạn</h3>
<p>Mở rộng ngay kho Git <code>my-system-design-portfolio/</code> của bạn (đã gắn thẻ <code>milestone-5</code> ở <a href="/courses/system-design/learn?lessonSlug=sysd-5-5-lab">Lab 5</a>) bằng cách thiết kế trọn bộ <strong>kiến trúc bảng tin/dòng hoạt động, xếp hạng chống spam và hệ thông báo đa kênh</strong> cho <strong>đề tài xuyên suốt bạn đã đăng ký ở <a href="/courses/system-design/learn?lessonSlug=sysd-0-8-bat-dau-tai-day">Bài 0.8</a></strong>:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · docs/06-feed-and-notifications.md</span><span class="lz-v">Tài liệu thiết kế Chương 6 đầy đủ cho đề tài của bạn: bảng đường cong chữ U fan-out (hoặc chứng minh vì sao Pure Pull đủ ở quy mô hiện tại), lược đồ PostgreSQL (chỉ mục hai chiều, partial index, outbox, <code>delivery_dedup_locks</code>, <code>email_suppression</code> phân phạm vi), ngân sách RAM Redis ZSET + hợp đồng cursor HMAC, xếp hạng 2 tầng &amp; chống spam 5 lớp, và ma trận ưu tiên 4 kênh + Bulkhead + Pool P0 riêng.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · prototypes/06-chapter6-feed-notify.mjs</span><span class="lz-v">Chương trình Node.js + Redis 8 (qua <code>cong-cu/redis-tam.mjs</code> hoặc Redis Docker cục bộ) + <code>node:sqlite</code> chạy thật kiểm chứng chiến lược fan-out, Lua ZSET an toàn float64, cursor HMAC, Session Snapshot/chống spam giữ sạch NAT, và lease dedup + Pool P0 riêng cho đề tài của bạn.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · prototypes/06-chapter6-feed-notify.txt</span><span class="lz-v">Output terminal chép nguyên văn từ hai lần chạy prototype ở quy mô mặc định và quy mô stress 3×–5×.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · docs/12-adrs/007-feed-ranking-and-notification-bulkheads.md</span><span class="lz-v">ADR một trang chốt lý do chọn Pull vs Hybrid (kèm ngưỡng số để xem xét lại), <code>pad19(id):author</code> + TTL 14 ngày thay vì Full JSON, Session Snapshot thay Live Cursor, Subnet Cap chỉ áp cho tài khoản tin cậy thấp, và Bulkhead + Pool P0 riêng thay vì 1 FIFO chung.</span></div>
</div>

<p><strong>Mốc dự án 6 nghĩa là gì với từng đề tài đăng ký:</strong></p>
<table>
  <thead>
    <tr><th>Đề tài đã đăng ký (từ Bài 0.8)</th><th>Fan-out &amp; Lưu ZSET (6.1–6.2)</th><th>Xếp hạng &amp; Chống spam (6.3)</th><th>Thông báo đa kênh (6.4)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. LabFlow AI ở quy mô lớn (Mặc định)</strong></td><td>Dòng hoạt động cho 50 trường đại học (thông báo phòng lab, thẻ cảnh báo IoT, lịch trả thiết bị): Pull theo <code>university_id</code> với trường nhỏ, Hybrid khi kênh thông báo toàn trường vượt ngưỡng; Redis ZSET lưu <code>pad19(id):labId</code> + TTL 14 ngày + cursor HMAC nóng–lạnh</td><td>Chấm điểm ưu tiên + độ tươi đưa cảnh báo an toàn IoT và thiết bị quá hạn lên trên tin thường; Session Snapshot giữ thẻ không nhảy khi quản trị viên duyệt trang; lớp chống spam bảo toàn sinh viên Wi-Fi NAT FPTU</td><td>Cảnh báo sự cố khí/nhiệt IoT &amp; OTP đặt phòng P0 chạy trên Pool P0 riêng (vượt giờ yên lặng); xác nhận đặt phòng P1 qua Email/Push; gom lô nhắc trả thiết bị P2; chặn email phân phạm vi + hộp cát dev</td></tr>
    <tr><td><strong>2. Học trực tuyến &amp; cộng đồng sinh viên</strong></td><td>Bảng tin hỏi-đáp và thảo luận khoá học: Fan-out lai tách học viên thường (push) khỏi giảng viên nổi tiếng &amp; trang chính thức trường (pull); Redis ZSET + backfill sinh viên nghỉ hè bằng Single-Flight + <code>SET NX PX</code></td><td>Xếp hạng 2 tầng kết hợp Wilson 95% hữu ích, suy giảm thời gian và đa dạng tác giả để tài khoản spam không chiếm bảng tin lớp; Subnet Cap chỉ cho <code>tw &lt; 0,7</code> bảo vệ Wi-Fi ký túc xá</td><td>Gom lô lượt thích/trả lời (<code>14 → 1</code> Push), chặn chéo Push khi đang mở màn hình học, giờ yên lặng IANA + jitter 07:00 sáng cho nhắc lịch học, tách Pool P0 đăng nhập khỏi bản tin P3</td></tr>
    <tr><td><strong>3. Đặt vé sự kiện &amp; lịch phòng khám</strong></td><td>Bảng tin sự kiện gần bạn &amp; thông báo lịch khám: Pull/ZSET theo thành phố có cache + cursor HMAC duyệt trang sâu không dùng <code>OFFSET</code></td><td>Chấm điểm theo suất còn trống, độ mới và Wilson đánh giá; cổng Dwell + đóng băng tốc độ chặn tài khoản cò vé tự bơm điểm sự kiện</td><td>Xác nhận vé/lịch khám &amp; OTP P0 trên Pool P0 riêng (lease dedup chống gửi đúp khi retry); nhắc lịch trước 2 giờ P1 theo múi giờ IANA; tách thư khuyến mãi P3 khỏi P0</td></tr>
    <tr><td><strong>4. Giao đồ ăn &amp; đặt bàn nhiều quán</strong></td><td>Bảng tin khám phá quán &amp; dòng cập nhật đơn hàng: lấy ứng viên theo khu vực + ZSET chỉ chứa ID gọn + kho SQL lạnh</td><td>Xếp hạng 2 tầng (khoảng cách + ETA + điểm Wilson + phạt nặng tỉ lệ huỷ/hoàn); Session Snapshot giữ quán không nhảy vị trí khi khách đang cuộn Trang 2</td><td>Tin tài xế tới &amp; OTP P0 vượt giờ yên lặng trên pool riêng; gom lô các tín hiệu cập nhật trạng thái đơn; chặn chéo Push khi người dùng đang mở màn hình theo dõi đơn</td></tr>
    <tr><td><strong>5. Rút gọn link &amp; chia sẻ file nhiều người dùng</strong></td><td>Dòng hoạt động link/file theo nhóm làm việc: Pull cho nhóm nhỏ, Hybrid cho bộ sưu tập công khai cực đông người theo dõi; cursor tổ hợp HMAC</td><td>Đẩy các link có xung click bất thường hoặc vừa bị gắn cờ phishing lên đầu nhờ điểm rủi ro + độ tươi; chống spam click ảo thổi phồng bộ sưu tập nổi bật</td><td>Cảnh báo bảo mật P0 (gỡ link lừa đảo, lộ API key) trên Pool P0 riêng; gom lô mốc lượt click hằng ngày P2 thành 1 thẻ tóm tắt; quản lý danh sách chặn bounce/unsub phân phạm vi</td></tr>
    <tr><td><strong>6. Đề tài tự chọn (vd SWP391)</strong></td><td>Xác định dòng tin chính, tự chạy bài toán chữ U chọn Pull vs Hybrid có ngưỡng số, và kiểm chứng ZSET an toàn float64 + cursor HMAC + phục hồi người ngủ</td><td>Viết công thức điểm (độ tươi + Wilson + tín hiệu âm), kiểm chứng Session Snapshot vs Live Cursor, và bảo vệ người dùng chung Wi-Fi NAT khỏi bị chặn oan</td><td>Phân hạng mọi thông báo P0–P3 × 4 kênh, kiểm chứng gom lô neo đầu, lease dedup, giờ yên lặng IANA + jitter, Bulkhead + Pool P0 riêng và phân loại lỗi nhà cung cấp</td></tr>
  </tbody>
</table>

<p>Thêm các tệp Mốc dự án 6 mới ngay bên cạnh <code>milestone-0</code> tới <code>milestone-5</code> trong kho <code>my-system-design-portfolio/</code> <em>(đoạn này là cây thư mục minh hoạ, không chạy bằng Node; hãy điền bằng số liệu đề tài của chính bạn, không chép số DevPulse)</em>:</p>

<pre><code class="language-text">my-system-design-portfolio/
  README.md                                                      # Cap nhat bang moc: tick xong Moc 6
  docs/
    00-overview.md                                               # Tu Moc 0
    01-capacity-cost-slo.md                                      # Tu Moc 1
    02-scaling-evolution.md                                      # Tu Moc 2
    03-building-blocks.md                                        # Tu Moc 3
    04-url-shortener-and-links.md                                # Tu Moc 4
    05-distributed-rate-limiter.md                               # Tu Moc 5
    06-feed-and-notifications.md                                 # MOI: Duong cong chu U, RAM ZSET, Cursor HMAC, Xep hang 2 tang &amp; Bulkhead thong bao
    12-adrs/
      001-stage1-single-vps-r2.md                                # Tu Moc 0
      002-chapter1-slo-cost-budget.md                            # Tu Moc 1
      003-scaling-stage-no-premature-sharding.md                 # Tu Moc 2
      004-building-blocks-db-cache-queue-storage-id.md           # Tu Moc 3
      005-shareable-links-redirect-analytics-anti-abuse.md       # Tu Moc 4
      006-distributed-rate-limiting-and-edge-defense.md          # Tu Moc 5
      007-feed-ranking-and-notification-bulkheads.md             # MOI: Nguong Pull vs Hybrid, pad19 ZSET, Session Snapshot &amp; Pool P0 rieng
  prototypes/
    00-chapter0-audit.mjs                                        # Tu Moc 0
    01-chapter1-audit.mjs                                        # Tu Moc 1
    02-chapter2-evolution.mjs                                    # Tu Moc 2
    03-chapter3-blocks.mjs                                       # Tu Moc 3
    04-chapter4-shortener.mjs                                    # Tu Moc 4
    05-chapter5-ratelimiter.mjs                                  # Tu Moc 5
    06-chapter6-feed-notify.mjs                                  # MOI: Script chay that kiem chung Chuong 6 cho de tai cua ban
    06-chapter6-feed-notify.txt                                  # MOI: Output that (mac dinh + stress)</code></pre>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Chạy bài toán chữ U &amp; lược đồ (6.1)</div><div class="lz-nsub">Tính Pull vs Hybrid theo DAU/tỉ lệ hoạt động đề tài bạn, gắn transactional outbox + idempotency + vùng đệm Hysteresis.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Kiểm Redis ZSET &amp; cursor HMAC (6.2)</div><div class="lz-nsub">Đo thật <code>MEMORY USAGE</code>, ép <code>score=ts</code> + <code>pad19(id):author</code> + TTL 14 ngày, quét nóng→lạnh và chặn bão người ngủ.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Chốt xếp hạng &amp; chống spam sạch NAT (6.3)</div><div class="lz-nsub">Giữ độ trễ 2 tầng dưới <code>150 ms</code>, khoá trang bằng Session Snapshot HMAC và chỉ áp Subnet Cap cho <code>tw &lt; 0,7</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Tách Pool P0 &amp; gắn thẻ <code>milestone-6</code> (6.4)</div><div class="lz-nsub">Hoàn thiện gom lô, lease dedup, giờ yên lặng IANA + jitter, Bulkhead + Pool P0 riêng, commit <code>ADR-007</code> rồi chạy <code>git tag milestone-6</code>.</div></div></div>
</div>

<div class="callout ok"><p><strong>🎯 Đạt khi (Mốc dự án 6):</strong></p>
<ul>
  <li>Kho của bạn có đủ <code>docs/06-feed-and-notifications.md</code>, <code>docs/12-adrs/007-feed-ranking-and-notification-bulkheads.md</code> và <code>prototypes/06-chapter6-feed-notify.mjs</code> + <code>.txt</code>.</li>
  <li>Prototype chạy sạch trên Redis 8 thật + <code>node:sqlite</code> và in số đo thật cho fan-out/outbox, <code>MEMORY USAGE</code> ZSET + sửa float64 + cursor HMAC + phục hồi người ngủ, Session Snapshot + chống spam giữ sạch NAT, và lease dedup + Pool P0 riêng.</li>
  <li><code>ADR-007</code> liệt kê đủ các phương án đã loại (đóng cứng <code>T=10k</code> không tính toán, Full JSON ZSET không TTL, nhét Snowflake 64-bit vào float64 <code>score</code>, Live Score Cursor, Subnet Cap mù quáng, 1 FIFO/Bulkhead đơn cho P0 Email) kèm ngưỡng số để xem xét lại, và đã gắn thẻ <code>git tag milestone-6</code>.</li>
</ul></div>

<h3>Ở công ty làm thế nào</h3>
<p>Ở các đội kỹ thuật chạy sản phẩm thật, hệ thống bảng tin và thông báo luôn tiến hoá từng bước theo con số đo được — không ai nhảy thẳng vào cụm phân tán phức tạp ngay Ngày 1. Trên một VPS 6 GB RAM như <code>cuongthai.com</code>, một câu truy vấn Pure Pull trên PostgreSQL có chỉ mục bao phủ (covering index) đã gánh gọn tải nhỏ-vừa mà chưa cần dựng dàn worker fan-out; chỉ khi QPS đọc và độ lệch follower người nổi tiếng chạm trần ngân sách, đội mới mở Hybrid Fan-out kèm vùng đệm Hysteresis chỉnh được, Redis ZSET chỉ chứa ID kèm TTL, và suy giảm có chủ đích (graceful degradation — rớt êm về thứ tự thời gian nếu dịch vụ xếp hạng vượt ngân sách <code>60 ms</code>). Mọi thay đổi trọng số xếp hạng đều đi qua cờ tính năng (feature flag) với bước chạy lại offline + thử nghiệm A/B theo dõi cả chỉ số âm (ẩn/báo cáo) sau bài học của YouTube 2012 và Facebook 2018. Với thông báo, các công ty tách hẳn tên miền/luồng email giao dịch khỏi tiếp thị, bắt buộc bật hộp cát lưu trữ + email ngoài môi trường production (đúng bài học sửa sự cố ngày 10/10/2026 của <code>cuongthai.com</code>), giữ mọi job nền/bản tin mặc định TẮT, và phân vùng bảng nhật ký giao tin theo ngày/tháng rồi chuyển phần lạnh lên kho lưu trữ đối tượng rẻ như R2. Bạn sẽ đi sâu hơn vào hạ tầng email, mô hình ML xếp hạng, đường ống dữ liệu và đo tải khi các khoá <em>Email Infrastructure</em>, <em>Machine Learning</em>, <em>Data Engineering</em>, <em>Queues &amp; Background Jobs</em>, <em>Distributed Systems</em> và <em>Performance &amp; Load Testing</em> mở đầy đủ. Bước kế tiếp: chốt kiến thức Chương 6 qua <a href="/courses/system-design/learn?lessonSlug=sysd-6-6-quiz">Bài 6.6 — Kiểm tra Chương 6</a>, rồi bước sang <a href="/courses/system-design/learn?lessonSlug=sysd-7-1-ket-noi">Chương 7 — Case study: Chat và trạng thái online</a> (theo dõi tiến độ trên <a href="/roadmap/system-design">Lộ trình System Design</a> hoặc <a href="/roadmap/backend">Lộ trình Backend</a>).</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Thực tập / Fresher] "Sao không lưu luôn Full JSON bài viết vào Redis Sorted Set và dùng mã Snowflake 64-bit làm <code>score</code>?"</strong> — <em>Trả lời mẫu:</em> Hai lỗi đã đo thật trên Redis 8.2.2: (1) Full JSON ở <code>L=500</code> ngốn <code>294.472 B</code>/user so với <code>62.472 B</code> cho <code>postId:authorId</code> (nặng gấp <code>4,7×</code>; cộng thêm TTL 14 ngày cho 50% user active giúp giảm tới <code>9,4×</code> RAM từ <code>1.645,5 GiB</code> còn <code>174,5 GiB</code>), chưa kể bài sửa/xoá bị đóng băng sai trong hàng nghìn timeline. (2) <code>score</code> của Redis ZSET là float64 chỉ giữ chính xác 53 bit nguyên — 5 mã Snowflake 64-bit liên tiếp trong cùng mili-giây bị gộp về đúng <code>1</code> score làm <code>ZREVRANGEBYSCORE (score -inf</code> đánh rớt 4 bài, và score đã làm tròn cũng không còn là ID thật để phân trang. Phải dùng <code>score = timestamp_ms</code> và <code>member = pad19(snowflake):authorId</code> trong một script Lua nguyên tử. <em>Câu đào sâu "vì sao":</em> "Vì sao phải đệm ID thành đủ 19 chữ số?" (Để khi trùng mili-giây, Redis sắp thứ tự từ điển của chuỗi khớp hệt thứ tự số lớn-nhỏ.) <em>Lỗi hay gặp:</em> Nói "lưu JSON cho nhanh khỏi query DB" mà quên tính RAM và lỗi làm tròn float64.</li>
  <li><strong>[Junior / 1–2 năm] "Làm sao chặn cơn bão truy vấn PostgreSQL khi người dùng ngủ lâu quay lại bấm tải lại nhiều lần, và chuyện gì xảy ra nếu gắn Negative Sentinel cho mọi ZSET rỗng?"</strong> — <em>Trả lời mẫu:</em> Kết hợp Single-Flight trong tiến trình cho Trang 1 với khoá Redis <code>SET lockKey token PX 10000 NX</code> cho đúng 1 job backfill nền luỹ đẳng (nhả khoá bằng Lua so khớp <code>token</code>, không <code>DEL</code> mù), gom <code>6–10</code> lượt retry đồng thời xuống còn <code>1</code> truy vấn Trang 1 + <code>1</code> Async Backfill. Chỉ đặt Negative Sentinel (<code>tl:empty:{uid}</code>) TTL ngắn khi <code>following_count === 0</code> (hoặc cả hai nhánh push lẫn pull đều rỗng) — nếu đặt bừa hễ thấy <code>ZCARD === 0</code> thì người dùng chỉ theo dõi người nổi tiếng (nhánh pull) sẽ bị chặn oan không thấy bài! <em>Câu đào sâu "vì sao":</em> "Đã có khoá Redis sao backfill vẫn phải luỹ đẳng?" (Vì TTL khoá có thể hết hạn lúc worker bị khựng GC hoặc nghẽn mạng; dùng <code>ZADD</code> giúp chạy trùng vẫn vô hại.) <em>Lỗi hay gặp:</em> Dựng lại đồng bộ cả 500 bài ngay trong HTTP request (làm nghẽn DB và dễ dính lỗi Cloudflare <code>524</code>).</li>
  <li><strong>[Mid / 2–3 năm] "Vì sao con trỏ keyset chạy tốt ở feed thời gian nhưng lại vỡ trên feed có xếp hạng, và làm sao diệt click farm mà không chặn oan sinh viên chung Wi-Fi trường?"</strong> — <em>Trả lời mẫu:</em> Trên feed xếp hạng, điểm bài đổi liên tục giữa hai lần cuộn và lớp đa dạng hoá đẩy bớt bài trùng tác giả — nên Live Score Cursor (<code>score &lt; lastP1Score</code>) gây vừa trùng bài (<code>#3105</code>) vừa bỏ sót bài nhảy hạng/bị đẩy (<code>#3112, #3106</code>). Đóng băng danh sách ID đã chấm vào <strong>Session Snapshot</strong> ngắn hạn trỏ bởi cursor ký HMAC gắn <code>uid</code> giữ <code>0</code> trùng, <code>0</code> sót và chặn mượn cursor từ user khác (<code>CURSOR_USER_MISMATCH</code>). Để diệt click farm (kể cả bot giả ngủ <code>2,1 s</code>), ghép phòng thủ 5 lớp (Trust Weight, Dwell Gate, Subnet Cap, Velocity Freeze, Negative Demotion) và chỉ áp Subnet Cap cho tài khoản tin cậy thấp (<code>tw &lt; 0,7</code>) — cách ly gọn <code>60–120</code> bot mà <code>12</code> sinh viên FPTU chung Wi-Fi NAT có <code>0/12</code> bị loại oan. <em>Câu đào sâu "vì sao":</em> "Nếu bài trong Session Snapshot bị tác giả xoá trước khi người dùng mở Trang 2 thì sao?" (Bước hydration Trang 2 luôn kiểm tra trạng thái sống/tombstone và bỏ qua bài đã xoá.) <em>Lỗi hay gặp:</em> Dùng <code>OFFSET</code> hoặc chặn IP mù quáng cho mọi tài khoản.</li>
  <li><strong>[Senior / 3+ năm] "Đã tách riêng worker Push và worker Email (Bulkhead) rồi, vì sao mã OTP P0 qua email vẫn bị trễ khi đang gửi bản tin tuần? Cách xử lý triệt để toàn đường ống thông báo?"</strong> — <em>Trả lời mẫu:</em> Vì worker <em>không ngắt ngang</em> tác vụ đang chạy: khi cả <code>5</code> worker Email đều đang giữ kết nối SMTP bản tin chậm <code>400–600 ms</code>, một P0 OTP Email mới tới vẫn phải đứng chờ <code>350–550 ms</code> (còn nếu chạy chung 1 FIFO sau <code>5.000</code> thư thì trễ tới <code>375 giây</code>, vượt đứt hạn <code>180 giây</code> của OTP!). Phải trích một <strong>Pool P0 Email riêng</strong> (đưa cả P0 Push lẫn P0 Email về <code>0 ms</code> chờ hàng đợi). Hoàn thiện đường ống bằng gom lô neo sự kiện đầu (<code>14 → 1</code> Push), lease dedup (<code>QUEUED + lease → SENT</code> để worker chết không nuốt OTP), giờ yên lặng IANA + jitter xả 07:00 sáng (giảm đỉnh <code>180×–360×</code>), danh sách chặn email phân phạm vi (<code>MARKETING</code> vs <code>ALL</code>), phân loại lỗi riêng theo hãng (tuyệt đối không thu hồi token khi FCM trả <code>400 INVALID_ARGUMENT</code> lỗi payload), và hộp cát email bắt buộc ngoài production. <em>Câu đào sâu "vì sao":</em> "Nếu nhà cung cấp SMTP bị timeout sau khi đã nhận thư rồi thì sao?" (Biên nhà cung cấp ngoài là giao ít nhất một lần; thu hồi lease có thể gửi lại 1 lần nên truyền idempotency key tất định ở nơi hỗ trợ và thiết kế UX OTP chấp nhận nhận mã mới nhất.) <em>Lỗi hay gặp:</em> Tưởng hàng đợi ưu tiên ngắt được job mạng đang chạy dở, hoặc xoá sạch device token ở mọi mã HTTP 4xx.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><p><strong>Nhịp làm thực tế (trọn lab + Mốc 6 = 2–3 giờ; chia mỗi lượt 15–20 phút làm đúng 1 cửa):</strong> Mỗi cửa dưới đây có khối lượng tương đương một bài học. Hãy làm Lượt 1 (chạy mã khởi đầu + Cửa 1) trong 15–20 phút, rồi tách riêng từng lượt 15–20 phút cho Cửa 2, Cửa 3, Cửa 4 + stress và Mốc dự án 6.</p><ol>
  <li><strong>Lượt 1 (15–20 phút) — Lộ lỗi &amp; sửa Cửa 1:</strong> Chạy mã khởi đầu <code>node chay/sysd-6-5-lab/01-khung-bat-dau.mjs</code>, ghi lại đủ 4 điểm mù trong JSON, chép sang tệp làm việc riêng và hoàn thiện Cửa 1 (quét đường cong chữ U, SQLite Outbox + Idempotency + Hybrid, Hysteresis + cửa sổ chuyển tiếp, mô hình Super-Fan L1).</li>
  <li><strong>Lượt 2–4 (mỗi lượt 15–20 phút) — Sửa Cửa 2, Cửa 3 &amp; Cửa 4:</strong> Hoàn thiện lần lượt Cửa 2 (<code>MEMORY USAGE</code> Redis 8.2.2 thật, bẫy float64 + Lua nguyên tử, <code>volatile-lru</code> vs <code>noeviction</code>, cursor HMAC nóng→lạnh, phục hồi người ngủ + Negative Sentinel), Cửa 3 (xếp hạng 2 tầng, Wilson 95%, Session Snapshot, chống spam 5 lớp giữ sạch Wi-Fi NAT) và Cửa 4 (chi phí/jitter, gom lô neo đầu, lease dedup, giờ yên lặng IANA, Bulkhead + Pool P0 riêng, phân loại lỗi hãng), đối chiếu từng cửa với <code>node chay/sysd-6-5-lab/02-loi-giai-tham-khao.mjs</code> (cần <code>redis-server</code> trên PATH).</li>
  <li><strong>Kiểm tra stress (15 phút):</strong> Chạy lệnh <code>ACTIVE_RATIO=0.70 CELEB_FOLLOWERS=4000000 HOT_CAP=25 CONCURRENT_RETRIES=10 CANDIDATE_K=1000 HEAVY_K=150 BOT_COUNT=120 MARKETING_BULK=5000 EMAIL_LATENCY_MS=600 JITTER_WINDOW_S=3600 node chay/sysd-6-5-lab/02-loi-giai-tham-khao.mjs</code> và xác nhận đủ 4 cú lật (đáy chữ U dịch <code>T=10k → T=25k</code>, quét <code>88/88</code> giữ nguyên ở <code>HOT_CAP=25</code>, 1-Stage vỡ SLO ở <code>234,0 ms</code> còn 2-Stage giữ <code>85,0 ms</code>, 1 FIFO vọt <code>374,95 s</code> còn Pool P0 riêng giữ <code>0 ms</code> chờ).</li>
  <li><strong>Lượt 5 (Mốc dự án 6):</strong> Chuyển thể thành <code>my-system-design-portfolio/prototypes/06-chapter6-feed-notify.mjs</code> cho đề tài đã đăng ký của bạn, lưu <code>06-chapter6-feed-notify.txt</code>, hoàn thiện <code>docs/06-feed-and-notifications.md</code> + <code>ADR-007</code> và chạy <code>git tag milestone-6</code>.</li>
</ol><p><strong>Đạt khi:</strong> <code>01-khung-bat-dau.mjs</code> phơi bày đủ 4 lỗi đỏ; <code>02-loi-giai-tham-khao.mjs</code> vượt cả 4 cửa trên Redis 8.2.2 + <code>node:sqlite</code> thật (mặc định + stress: đáy chữ U dịch chuyển, giảm <code>82,4×</code> dòng quét SQLite, giảm <code>9,4×</code> RAM Redis, sửa lỗi float64, quét <code>88/88</code> nóng→lạnh, phục hồi <code>1+1</code> người ngủ, <code>0</code> trôi Session Snapshot, <code>0/12</code> loại oan Wi-Fi NAT, <code>0 ms</code> chờ P0 Email, <code>0</code> lộ mã OTP thô), và kho của bạn đã có thẻ <code>git tag milestone-6</code>.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Hybrid Fan-out + Hysteresis (fan-out lai + vùng đệm chuyển tầng)</span><span class="v">Đẩy bài tác giả thường vào timeline người theo dõi và kéo bài tác giả lớn lúc đọc, dùng hai ngưỡng lên/xuống tách biệt (<code>8k..12k</code>) + cửa sổ chuyển tiếp để chống rung lắc và mất/trùng bài.</span></div>
  <div class="kv"><span class="k">IEEE 754 Float64 53-bit Trap (bẫy làm tròn số thực 53-bit)</span><span class="v"><code>score</code> của Redis ZSET mất bit thấp với Snowflake 64-bit vượt <code>2^53 - 1</code>; sửa bằng <code>score = timestamp_ms</code> và <code>member = pad19(id):authorId</code>.</span></div>
  <div class="kv"><span class="k">HMAC Composite Cursor (con trỏ tổ hợp ký HMAC)</span><span class="v">Mã phân trang mờ có chữ ký chứa <code>(ts, id, src, uid, exp)</code> ngăn rớt bài cùng mili-giây, chặn sửa/mượn con trỏ và bảo vệ kho SQL lạnh.</span></div>
  <div class="kv"><span class="k">Single-Flight + Negative Sentinel (gom truy vấn + cờ rỗng)</span><span class="v">Gom nhiều lượt tải lại của người dùng ngủ về 1 truy vấn Trang 1 + 1 backfill nền có khoá Lua, và chỉ đặt cờ rỗng khi tài khoản thật sự không theo dõi ai.</span></div>
  <div class="kv"><span class="k">2-Stage Hybrid Ranking + Session Snapshot (xếp hạng 2 tầng + ảnh chụp phiên)</span><span class="v">Chấm nhẹ hàng trăm ứng viên rồi chấm nặng top ~80, đóng băng thứ tự vào ảnh chụp ngắn hạn theo <code>uid</code> để Trang 2 không bị trùng hay bỏ sót bài đổi điểm.</span></div>
  <div class="kv"><span class="k">Low-Trust-Only Subnet Cap (trần mạng con chỉ cho độ tin cậy thấp)</span><span class="v">Chỉ giới hạn số lượt cùng dải IP với tài khoản tin cậy thấp (<code>tw &lt; 0,7</code>) để bẻ gãy click farm mà không loại oan sinh viên chung Wi-Fi NAT trường học.</span></div>
  <div class="kv"><span class="k">Lease-Based Dedup &amp; Anchor Coalescing (khử trùng có lease &amp; gom lô neo đầu)</span><span class="v">Giữ lượt gửi thông báo bằng lease ngắn hạn (<code>QUEUED + lease → SENT</code>) để worker chết không làm mất OTP, đồng thời nén bão thích P2 neo theo sự kiện đầu.</span></div>
  <div class="kv"><span class="k">Channel Bulkhead + Dedicated P0 Pool (cô lập kênh + pool P0 riêng)</span><span class="v">Tách worker Push khỏi Email VÀ dành riêng pool cho P0 Email để kết nối SMTP bản tin chậm đang chạy dở không thể làm trễ mã OTP bảo mật.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Cửa 1 (6.1) — Để con số quyết định ngưỡng fan-out:</strong> Trên DevPulse, Hybrid Fan-out giảm <code>82,4×</code> dòng quét SQLite khớp <code>20/20</code>, và đáy đường cong chi phí chữ U dịch từ <code>T=10k</code> (<code>50%</code> active) sang <code>T=25k</code> (<code>70%</code> active) — chứng minh ngưỡng luôn phải đo, bọc bằng Hysteresis + cửa sổ chuyển tiếp và Outbox + Idempotency.</li>
  <li><strong>Cửa 2 (6.2) — ZSET gọn, ID 64-bit an toàn, đi xuyên nóng→lạnh mượt mà:</strong> Đổi Full JSON không TTL sang <code>pad19(id):authorId</code> + TTL 14 ngày giảm <code>9,4×</code> RAM Redis; Lua nguyên tử chữa dứt bẫy float64 53-bit; cursor HMAC quét đủ <code>88/88</code> bài nóng→lạnh; và Single-Flight + <code>SET NX PX</code> (nhả khoá Lua) chặn bão người ngủ mà không chặn oan người chỉ theo dõi celeb.</li>
  <li><strong>Cửa 3 (6.3) — Xếp hạng 2 tầng nhanh, không trôi trang và không chặn oan Wi-Fi NAT:</strong> 2-Stage Hybrid giữ vững SLO <code>150 ms</code> ngay cả khi stress <code>1.000</code> làm 1-Stage vỡ (<code>234,0 ms</code>); Session Snapshot xoá sạch lỗi trùng/sót của Live Cursor; và phòng thủ 5 lớp cách ly <code>60–120</code> bot trong khi giữ <code>12</code> sinh viên FPTU chung Wi-Fi NAT ở mức <code>0/12</code> bị loại oan.</li>
  <li><strong>Cửa 4 (6.4) — Bảo vệ chi phí, giấc ngủ và tốc độ OTP P0:</strong> Gom lô + chặn chéo kênh + khoá SMS cắt <code>65,3%</code> lượt giao và giảm <code>9,8×</code> chi phí có SMS; jitter tất định hạ bão 07:00 sáng <code>180×–360×</code>; lease dedup thu hồi OTP không lộ mã thô; và chỉ Bulkhead + Pool P0 riêng giữ chờ P0 Email đúng <code>0 ms</code>.</li>
  <li><strong>Hoàn tất Mốc dự án 6:</strong> Commit <code>docs/06-feed-and-notifications.md</code>, <code>ADR-007</code> và prototype Chương 6 chạy thật + <code>.txt</code> dưới thẻ <code>git tag milestone-6</code>, rồi tự kiểm qua <a href="/courses/system-design/learn?lessonSlug=sysd-6-6-quiz">Bài 6.6 (Kiểm tra Chương 6)</a> trước khi sang <a href="/courses/system-design/learn?lessonSlug=sysd-7-1-ket-noi">Chương 7</a>.</li>
</ul>

<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Redis (Redis Docs)</span><span class="lc-sub">Tài liệu gốc về Sorted Set (<code>ZADD</code>, <code>ZREVRANGEBYSCORE</code>, <code>ZREMRANGEBYRANK</code>), <code>MEMORY USAGE</code>, ngưỡng <code>listpack</code>/<code>skiplist</code>, script Lua và chính sách đẩy khoá <code>maxmemory</code>.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức PostgreSQL (PostgreSQL Docs)</span><span class="lc-sub">Tài liệu gốc về chỉ mục tổ hợp/một phần (partial index), phân trang keyset, phân vùng bảng nhật ký thông báo dung lượng lớn và mẫu transactional outbox.</span></span>
</a>
<a class="link-card" href="https://www.rfc-editor.org/rfc/rfc9562" target="_blank" rel="noopener">
  <span class="lc-ico">🆔</span>
  <span class="lc-body"><span class="lc-title">RFC 9562 — Chuẩn định danh UUIDv7</span><span class="lc-sub">Đặc tả chuẩn cho định danh có thứ tự thời gian UUIDv7 dùng cho hộp thư thông báo và bài đăng mà không làm lộ số lượng bản ghi.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google Site Reliability Engineering (Sách SRE miễn phí)</span><span class="lc-sub">Hướng dẫn thực chiến về ngân sách độ trễ p99, suy giảm có chủ đích (rớt êm về bảng tin theo thời gian), bỏ tải sớm và ngăn sập dây chuyền.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders' Library</span><span class="lc-sub">Tuyển tập bài kỹ thuật chuyên sâu của AWS về timeout, backoff có jitter, idempotency, cô lập hàng đợi và chống bão giẫm đạp ở quy mô lớn.</span></span>
</a>
</div>
`,
    },
    {
      title: "6.6 — Chapter 6 quiz|||6.6 — Kiểm tra Chương 6",
      slug: "sysd-6-6-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống tổng hợp Chương 6 (News feed và hệ thông báo): đường cong chi phí chữ U của fan-out lai & bán kính phá huỷ người nổi tiếng, vùng đệm hysteresis & trần super-fan L1, đo RAM Redis Sorted Set listpack/skiplist & bẫy float64 53-bit với Snowflake 64-bit, cursor tổ hợp (ts, id) ký HMAC xuyên ranh giới nóng–lạnh & backfill người ngủ chống stampede, xếp hạng 2 tầng đạt SLO p99 ≤ 150 ms + Wilson Score + Session Snapshot, phòng thủ 5 lớp chống click farm bảo vệ Wi-Fi NAT, tối ưu chi phí 4 kênh thông báo + Lease Dedup + Giờ yên lặng IANA/jitter 07:00, và cô lập kênh Bulkhead + Pool P0 Email riêng cùng phân loại lỗi APNs/FCM.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 6 · Lesson 6.6 · Chapter 6 Quiz</span>
<h2>Verify your Chapter 6 instincts: news feeds at scale, ranking funnels, and multi-channel notifications</h2>
<p class="lead">Eight production-scenario questions testing your architectural reasoning across every layer of Chapter 6 — Hybrid Fan-out cost curves and celebrity edge cases, Redis Sorted Set memory and hot&rarr;cold cursor pagination, 2-stage ranked feeds and click-farm defenses, and multi-channel notifications with Quiet Hours jitter, Lease Dedup, and Channel Bulkheads. You have 12 minutes; choose by failure modes, measured trade-offs, and system invariants rather than memorizing numbers.</p>

<div class="callout ok"><p><strong>Target: at least 7/8.</strong> The questions follow the exact order of Chapter 6 (<a href="/courses/system-design/learn?lessonSlug=sysd-6-1-mo-hinh-feed">6.1 Data Model &amp; Fan-out Decision</a> &rarr; <a href="/courses/system-design/learn?lessonSlug=sysd-6-2-luu-feed">6.2 Storing &amp; Paginating Feeds</a> &rarr; <a href="/courses/system-design/learn?lessonSlug=sysd-6-3-xep-hang">6.3 Ranking: Chronological to Scored</a> &rarr; <a href="/courses/system-design/learn?lessonSlug=sysd-6-4-thong-bao">6.4 Multi-Channel Notification System</a> &rarr; <a href="/courses/system-design/learn?lessonSlug=sysd-6-5-lab">6.5 Lab 6 &amp; Milestone 6</a>). Every explanation includes a direct review link for the lesson behind that question before you move on to WebSocket gateways, message ordering, and chat storage in <a href="/courses/system-design/learn?lessonSlug=sysd-7-1-ket-noi">Chapter 7</a>.</p></div>

<h3>Self-check before you start</h3>
<ul>
  <li>I can size the <strong>Hybrid Fan-out U-shaped cost curve</strong> instead of memorizing <code>T = 10,000</code>, quantify a celebrity blast radius, explain why 80%/20% push worker lanes still explode celebrity delivery skew, and pair <code>UNIQUE(author_id, idempotency_key)</code> + Transactional Outbox (<code>SKIP LOCKED</code>) with bidirectional covering indexes on <code>follows</code> and async <code>follower_count</code> updates.</li>
  <li>I can stop tier flapping with <strong>Hysteresis</strong> (<code>8k..12k</code>) plus bidirectional transition windows + post-ID deduplication, bound Super-Fan reads with an L1 RAM cache + <code>K &le; 50</code> cap, and filter soft-deleted/blocked posts during read-time batch hydration instead of synchronously firing 100k <code>ZREM</code> commands.</li>
  <li>I can budget Redis 8.2.2 timeline RAM using <code>listpack</code> vs <code>skiplist</code> measurements and active-user TTLs, fix the <strong>IEEE 754 float64 53-bit Snowflake bug</strong> via <code>score = timestamp_ms</code> + <code>member = pad19(snowflake):authorId</code> + atomic Lua + <code>volatile-lru</code> (preserving non-TTL config keys while avoiding <code>noeviction</code> OOM).</li>
  <li>I can paginate across the hot Redis &rarr; cold PostgreSQL boundary using an <strong>HMAC-signed composite <code>(ts, id)</code> cursor</strong> bound to <code>uid</code> and <code>exp</code> (crossing to <code>cold</code> only when <code>ZCARD &ge; HOT_CAP</code>), and survive returning dormant-user storms with <strong>Sync Page 1 + Single-flight + token-checked <code>SET NX PX</code> + idempotent <code>ZADD</code> Async Backfill</strong> while setting Negative Sentinels strictly on empty-graph users (never breaking celeb-only fans).</li>
  <li>I can meet <code>p99 &le; 150 ms</code> with a <strong>2-Stage Hybrid Ranking funnel</strong> (<code>Light &rarr; Top-K Heavy</code>, verifying true p99 via load testing), combine <code>Math.log1p</code> + time decay + <strong>Wilson 95% Lower Bound</strong> + negative-signal demotion, paginate ranked feeds via HMAC-bound <strong>Session Snapshots</strong>, and deploy 5-layer click-farm defenses whose Subnet Cap runs ONLY on low-trust accounts (<code>tw &lt; 0.7</code>, protecting verified campus Wi-Fi NAT users).</li>
  <li>I can cut multi-channel notification waste and avoid the SMS cost trap, tame 07:00 AM Quiet-Hours Thundering Herds with <strong>IANA timezones</strong> + deterministic jitter (<code>P0</code> bypasses quiet hours), protect OTPs with <strong>stateful Lease Dedup</strong> and scoped <code>email_suppression</code>, isolate slow SMTP via <strong>Channel Bulkheads + a dedicated P0 Email pool</strong>, classify APNs/FCM errors properly — inspecting <code>BadRequest.fieldViolations</code> on FCM <code>400 INVALID_ARGUMENT</code> rather than mass-revoking on raw HTTP 400 — and enforce non-prod email/storage sandboxes (<code>cuongthai.com</code> 10/10/2026 lesson).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Five Chapter 6 architecture reflexes that cost the most points.</strong> First, memorizing <code>T = 10,000</code> as a universal constant, assuming 80%/20% worker lanes fix celebrity delivery skew, flipping author tiers without hysteresis or transition windows, or synchronously firing 100k <code>ZREM</code>s on soft delete instead of filtering at hydration. Second, putting 64-bit Snowflake IDs directly into Redis ZSET <code>score</code> (53-bit float64 rounding silently loses posts!), paginating by timestamp alone, placing a Negative Sentinel whenever <code>ZCARD == 0</code> (silently blinding celeb-only fans!), or releasing a Redis backfill lock with blind <code>DEL</code> instead of a token-checked Lua unlock. Third, trusting raw <code>likes / views</code> (1/1 beats 218/900), letting live score updates break Page 2 with a Live Score Cursor instead of a Session Snapshot, applying a flat <code>/24</code> Subnet Cap to verified accounts behind campus Wi-Fi NAT, or returning explicit anti-spam threshold errors that act as a free oracle for click farms. Fourth, using permanent <code>INSERT ON CONFLICT DO NOTHING</code> before SMTP without a lease (permanently dropping OTPs on worker crash), storing fixed UTC offsets instead of IANA timezone names (breaking DST), flushing millions of quiet-hour messages at 07:00:00 without jitter, or blocking transactional P1 emails when a user unsubscribes from marketing. Fifth, assuming a single Channel Bulkhead gives P0 Email <code>0 ms</code> wait (ignoring non-preemptive in-flight SMTP jobs — only a dedicated P0 Email pool guarantees <code>0 ms</code> queue wait!), blindly mass-revoking device tokens on raw FCM <code>400 INVALID_ARGUMENT</code> without inspecting <code>BadRequest.fieldViolations</code> (revoke only if the violating field is <code>message.token</code>; route to DLQ and keep token <code>ACTIVE</code> if it is <code>payload</code>, <code>data</code>, or <code>ttl</code>), or running dev/test suites without a mandatory email/storage sandbox.</p></div>

<h3>Chapter 6 map at a glance</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">6.1 · Feed Model</span><span class="lz-t">Hybrid Fan-out &amp; Schema</span><span class="lz-d">Sweep the U-shaped cost curve, isolate celebs on <code>pull</code>, pair Outbox + Idempotency, stabilize tiers with Hysteresis (<code>8k..12k</code>), and cap Super-Fans with L1 RAM.</span></div>
  <div class="lz-step"><span class="lz-k">6.2 · Storage</span><span class="lz-t">ZSET RAM, Cursors &amp; Backfill</span><span class="lz-d">Measure <code>listpack</code>/<code>skiplist</code>, fix float64 53-bit Snowflakes in Lua + <code>volatile-lru</code>, sign composite <code>(ts, id)</code> HMAC cursors across hot&rarr;cold, and tame dormant-user stampedes.</span></div>
  <div class="lz-step"><span class="lz-k">6.3 · Ranking</span><span class="lz-t">2-Stage Funnel &amp; Anti-Spam</span><span class="lz-d">Hit <code>p99 &le; 150 ms</code> with <code>500 &rarr; 80</code> + Session Snapshots, score with Wilson + decay + negative signals, and block click farms in 5 layers without hurting campus Wi-Fi NAT.</span></div>
  <div class="lz-step"><span class="lz-k">6.4 · Notify</span><span class="lz-t">4 Channels, Quiet Hours &amp; Bulkheads</span><span class="lz-d">Coalesce bursts &amp; avoid the SMS trap, add Lease Dedup + IANA jitter + scoped suppression, isolate P0 Email with a dedicated pool, and classify APNs/FCM errors cleanly.</span></div>
  <div class="lz-step"><span class="lz-k">6.5 &rarr; 7.1</span><span class="lz-t">Lab 6, Milestone 6 &amp; Ch. 7</span><span class="lz-d">Pass the 4-gate DevPulse audit and tag <code>milestone-6</code>, pass this 8-question quiz, then move to Chapter 7 to design WebSocket gateways, message ordering, and multi-device chat.</span></div>
</div>

<h3>What an interviewer will ask (Chapter 6 synthesis)</h3>
<div class="callout warn">
  <p>After the 8 multiple-choice questions, practice answering these three open-ended synthesis prompts out loud (3–5 minutes each) — interviewers test how cleanly you connect fan-out, storage, ranking, and notifications into one coherent design:</p>
  <ol>
    <li><strong>&quot;Design a news feed for 10M DAU in 5 minutes.&quot;</strong>
      <br><em>Strong structure:</em> (1) Size the workload first (100:1 read/write, ~29k peak read QPS, active-follower ratio); (2) choose <strong>Hybrid Fan-out</strong> by sweeping a U-shaped cost curve, isolating celebrities on <code>pull</code> with Hysteresis (<code>8k..12k</code>) + transition windows + Super-Fan L1 RAM cache; (3) store slim <code>pad19(snowflake):authorId</code> in Redis ZSETs with <code>score = timestamp_ms</code>, 14-day TTL, and <code>volatile-lru</code>; (4) paginate hot&rarr;cold with HMAC-signed <code>(ts, id)</code> cursors and protect PostgreSQL from dormant-user stampedes via Sync Page 1 + Single-flight + Async Backfill.</li>
    <li><strong>&quot;Your chronological feed works. Now Product wants a ranked feed under 150 ms p99, and click farms are buying fake likes. How do you evolve it?&quot;</strong>
      <br><em>Strong structure:</em> Keep the opaque cursor contract and insert a <strong>2-Stage Hybrid funnel</strong> (<code>Light &rarr; Top-K Heavy</code>, degrading to chronological on timeout) with <strong>Session Snapshots</strong> bound to <code>uid</code> so live score shifts never duplicate or skip Page 2; score with <code>log1p</code> + time decay + Wilson 95% Lower Bound + negative demotion; add <strong>5-layer anti-spam</strong> (Trust Weight, Dwell Gate, Subnet Cap strictly on <code>tw &lt; 0.7</code> to protect campus Wi-Fi NAT, Velocity Quarantine, Negative Demotion) returning silent <code>200 OK</code>.</li>
    <li><strong>&quot;At 07:00 AM, 3.5M quiet-hour notifications wake up right as Marketing blasts 2M emails and users request login OTPs. Keep OTP delivery fast and reliable without wiping valid push tokens.&quot;</strong>
      <br><em>Strong structure:</em> Smooth the 07:00 AM herd with <strong>IANA timezones + deterministic jitter</strong> (<code>P0</code> bypasses Quiet Hours); protect OTPs against worker crashes with <strong>stateful Lease Dedup</strong> (never logging raw OTPs); isolate slow SMTP via <strong>Channel Bulkheads + a dedicated P0 Email pool</strong> sized by Little&apos;s Law + WRR; split transactional/marketing email domains + scoped <code>email_suppression</code>; revoke dead push tokens on APNs <code>410</code>/<code>400 BadDeviceToken</code> and FCM <code>404 UNREGISTERED</code>, while reading <code>BadRequest.fieldViolations</code> on FCM <code>400 INVALID_ARGUMENT</code> before deciding revoke vs DLQ.</li>
  </ol>
</div>

<h3>Missed a question? Jump straight to the lesson</h3>
<table>
  <thead>
    <tr><th>Quiz questions</th><th>Topic tested</th><th>Review lesson</th></tr>
  </thead>
  <tbody>
    <tr><td>Q1 &amp; Q2</td><td>Hybrid Fan-out U-curve, celebrity pull, Outbox, Hysteresis, Super-Fan L1, soft deletes</td><td><a href="/courses/system-design/learn?lessonSlug=sysd-6-1-mo-hinh-feed">6.1 Data Model &amp; Fan-out Decision</a></td></tr>
    <tr><td>Q3 &amp; Q4</td><td>Redis ZSET RAM, 53-bit float64 Snowflake bug, <code>volatile-lru</code>, HMAC <code>(ts, id)</code> cursor, dormant backfill</td><td><a href="/courses/system-design/learn?lessonSlug=sysd-6-2-luu-feed">6.2 Storing &amp; Paginating Feeds</a></td></tr>
    <tr><td>Q5 &amp; Q6</td><td>2-Stage Hybrid Ranking, Wilson 95% Lower Bound, Session Snapshots, 5-layer click-farm defense &amp; NAT</td><td><a href="/courses/system-design/learn?lessonSlug=sysd-6-3-xep-hang">6.3 Ranking: Chronological to Scored</a></td></tr>
    <tr><td>Q7 &amp; Q8</td><td>Multi-channel FinOps, IANA jitter, Lease Dedup, Bulkheads + dedicated P0 pool, APNs/FCM error rules</td><td><a href="/courses/system-design/learn?lessonSlug=sysd-6-4-thong-bao">6.4 Multi-Channel Notification System</a></td></tr>
    <tr><td>All (stress tests)</td><td>End-to-end 4-gate DevPulse audit &amp; 5-axis stress scenarios</td><td><a href="/courses/system-design/learn?lessonSlug=sysd-6-5-lab">6.5 Lab 6 &amp; Milestone 6</a></td></tr>
  </tbody>
</table>

<h3>Review references</h3>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation</span><span class="lc-sub">Reference on Sorted Sets (<code>ZADD</code>, <code>ZREVRANGEBYSCORE</code>, <code>listpack</code> vs <code>skiplist</code>), atomic Lua scripts, hash tags for Cluster, and <code>volatile-lru</code> vs <code>noeviction</code> memory policies.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Official Documentation</span><span class="lc-sub">Reference on covering and partial indexes, declarative table partitioning (and partition-key rules for <code>UNIQUE</code> constraints), keyset pagination, and <code>FOR UPDATE SKIP LOCKED</code>.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google Site Reliability Engineering (SRE Book)</span><span class="lc-sub">Reference on tail latency (<code>p99</code>), Handling Overload, graceful degradation (chronological fallback), and bulkhead isolation against cascading failures.</span></span>
</a>
<a class="link-card" href="/courses/api-design/learn?lessonSlug=api-11-3-feed-chat">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">API Design 11.4 — Interview: News feed API</span><span class="lc-sub">Review the foundational feed HTTP contract, opaque cursor design, and basic push-vs-pull intuition before production-scale trade-offs.</span></span>
</a>
<a class="link-card" href="/courses/redis/learn?lessonSlug=rd-4-4-zset-thuc-te">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Redis 4.4 — Sorted sets in practice</span><span class="lc-sub">Review core Sorted Set operations and real-world patterns powering timelines, delayed queues, and sliding windows.</span></span>
</a>
<a class="link-card" href="/courses/api-design/learn?lessonSlug=api-12-3-mo-rong">
  <span class="lc-ico">📬</span>
  <span class="lc-body"><span class="lc-title">API Design 12.5 — Scaling with cache, outbox &amp; notification queues</span><span class="lc-sub">Review the foundational transactional outbox and async notification queue pattern extended into a 4-channel platform in Chapter 6.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 6 · Bài 6.6 · Kiểm tra Chương 6</span>
<h2>Kiểm tra phản xạ Chương 6: bảng tin ở quy mô lớn, phễu xếp hạng và hệ thông báo đa kênh</h2>
<p class="lead">Tám câu hỏi tình huống thực chiến kiểm tra tư duy lập luận xuyên mọi tầng của Chương 6 — từ đường cong chi phí chữ U của Fan-out lai và các tình huống biên của người nổi tiếng, tới ngân sách RAM Redis Sorted Set và phân trang xuyên nóng&rarr;lạnh, phễu xếp hạng 2 tầng kèm phòng thủ click farm, và hệ thông báo đa kênh với jitter Giờ yên lặng, Lease Dedup cùng Channel Bulkhead. Bạn có 12 phút; hãy chọn theo cơ chế hỏng, đánh đổi có số đo và bất biến hệ thống thay vì học vẹt con số.</p>

<div class="callout ok"><p><strong>Mục tiêu: đạt ít nhất 7/8 câu.</strong> Tám câu đi đúng theo thứ tự mạch bài của Chương 6 (<a href="/courses/system-design/learn?lessonSlug=sysd-6-1-mo-hinh-feed">6.1 Mô hình dữ liệu và quyết định fan-out</a> &rarr; <a href="/courses/system-design/learn?lessonSlug=sysd-6-2-luu-feed">6.2 Lưu và phân trang feed</a> &rarr; <a href="/courses/system-design/learn?lessonSlug=sysd-6-3-xep-hang">6.3 Xếp hạng: từ theo thời gian tới chấm điểm</a> &rarr; <a href="/courses/system-design/learn?lessonSlug=sysd-6-4-thong-bao">6.4 Hệ thông báo đa kênh</a> &rarr; <a href="/courses/system-design/learn?lessonSlug=sysd-6-5-lab">6.5 Lab 6 &amp; Mốc dự án 6</a>). Mỗi lời giải đều gắn sẵn dòng chỉ tới đúng bài cần ôn lại nếu làm sai trước khi bạn bước sang tầng kết nối WebSocket, thứ tự tin nhắn và lưu trữ chat ở <a href="/courses/system-design/learn?lessonSlug=sysd-7-1-ket-noi">Chương 7</a>.</p></div>

<h3>Tự kiểm trước khi làm</h3>
<ul>
  <li>Tôi đọc được <strong>đường cong chi phí chữ U của Fan-out lai</strong> thay vì học vẹt <code>T = 10.000</code>, định lượng được bán kính phá huỷ của người nổi tiếng, giải thích vì sao tách làn push 80%/20% vẫn làm độ lệch nhìn thấy (delivery skew) phình nặng, và kết hợp <code>UNIQUE(author_id, idempotency_key)</code> + Transactional Outbox (<code>SKIP LOCKED</code>) cùng chỉ mục bao phủ hai chiều trên <code>follows</code> và cập nhật nền <code>follower_count</code>.</li>
  <li>Tôi chặn được rung lắc đổi tầng bằng <strong>Hysteresis</strong> (<code>8k..12k</code>) kèm cửa sổ chuyển tiếp hai chiều + khử trùng ID bài, ghìm độ trễ Super-Fan bằng cache RAM L1 + giới hạn <code>K &le; 50</code>, và lọc bài xoá mềm/tác giả bị chặn ở bước nạp thân bài theo lô thay vì bắn đồng bộ 100.000 lệnh <code>ZREM</code>.</li>
  <li>Tôi lập được ngân sách RAM timeline trên Redis 8.2.2 bằng số đo <code>listpack</code> vs <code>skiplist</code> và TTL cho user hoạt động, sửa triệt để <strong>bẫy IEEE 754 float64 53-bit với Snowflake 64-bit</strong> bằng <code>score = timestamp_ms</code> + <code>member = pad19(snowflake):authorId</code> + Lua nguyên tử + <code>volatile-lru</code> (giữ sống khoá cấu hình không TTL mà tránh lỗi <code>noeviction</code> OOM).</li>
  <li>Tôi phân trang xuyên suốt ranh giới Redis nóng &rarr; PostgreSQL lạnh bằng <strong>con trỏ tổ hợp <code>(ts, id)</code> ký HMAC</strong> gắn <code>uid</code> và <code>exp</code> (chỉ chuyển sang <code>cold</code> khi <code>ZCARD &ge; HOT_CAP</code>), và sống sót qua cơn bão người dùng ngủ quay lại bằng <strong>Sync Trang 1 + Single-flight + <code>SET NX PX</code> nhả khoá bằng Lua so token + Async Backfill <code>ZADD</code> luỹ đẳng</strong> đồng thời chỉ đặt Negative Sentinel khi đồ thị theo dõi thật sự rỗng (không làm mù fan chỉ theo dõi người nổi tiếng).</li>
  <li>Tôi giữ được SLO <code>p99 &le; 150 ms</code> nhờ <strong>phễu xếp hạng lai 2 tầng</strong> (<code>Light &rarr; Heavy Top-K</code>, đo p99 thật bằng load test), kết hợp <code>Math.log1p</code> + suy giảm thời gian + <strong>Wilson 95% Lower Bound</strong> + giáng cấp tín hiệu âm, phân trang bằng <strong>Session Snapshot</strong> ký HMAC gắn <code>uid</code>, và vận hành phòng thủ 5 lớp chống click farm mà Lớp 3 Subnet Cap CHỈ áp cho tài khoản tin cậy thấp (<code>tw &lt; 0,7</code>, bảo vệ sinh viên dùng chung Wi-Fi NAT giảng đường).</li>
  <li>Tôi cắt được lãng phí thông báo đa kênh và né bẫy đốt tiền SMS, thuần hoá bão 07:00 sáng sau Giờ yên lặng bằng <strong>tên múi giờ IANA</strong> + jitter tất định (<code>P0</code> vượt giờ yên lặng), chống mất OTP bằng <strong>khử trùng có lease trạng thái</strong> cùng <code>email_suppression</code> phân phạm vi, cô lập SMTP chậm bằng <strong>Channel Bulkhead + Pool P0 Email riêng</strong>, phân loại chuẩn lỗi APNs/FCM — đọc <code>BadRequest.fieldViolations</code> với FCM <code>400 INVALID_ARGUMENT</code> thay vì thu hồi hàng loạt theo mã 400 trần — và bắt buộc hộp cát email/lưu trữ ngoài production (bài học 10/10/2026 của <code>cuongthai.com</code>).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Năm phản xạ thiết kế Chương 6 gây mất điểm nhiều nhất.</strong> Thứ nhất, học vẹt <code>T = 10.000</code> như hằng số cứng, tưởng tách làn worker 80%/20% là xoá được độ lệch nhìn thấy của người nổi tiếng, đổi tầng tác giả không có hysteresis hay cửa sổ chuyển tiếp, hoặc bắn đồng bộ 100.000 lệnh <code>ZREM</code> khi xoá mềm bài thay vì lọc lúc nạp thân bài. Thứ hai, nhét thẳng Snowflake 64-bit vào <code>score</code> của Redis ZSET (làm tròn float64 53-bit làm mất bài âm thầm!), phân trang thuần theo timestamp, đặt Negative Sentinel mỗi khi <code>ZCARD == 0</code> (vô tình làm mù người chỉ theo dõi người nổi tiếng!), hoặc nhả khoá backfill bằng <code>DEL</code> mù thay vì Lua so token. Thứ ba, tin tỉ lệ thô <code>likes / views</code> (1/1 thắng 218/900), dùng Live Score Cursor để điểm sống làm gãy Trang 2 thay vì Session Snapshot, áp trần Subnet <code>/24</code> cho cả tài khoản đã xác thực sau Wi-Fi NAT giảng đường, hoặc trả mã lỗi nói rõ ngưỡng lọc làm công cụ thử miễn phí cho bot click farm. Thứ tư, dùng <code>INSERT ON CONFLICT DO NOTHING</code> vĩnh viễn trước khi gọi SMTP mà không có lease (worker sập là mất vĩnh viễn OTP!), lưu độ lệch UTC cố định thay vì tên múi giờ IANA (gãy vào mùa DST), xả hàng triệu tin ngủ lúc 07:00:00 không rải jitter, hoặc chặn luôn email giao dịch P1 khi người dùng huỷ đăng ký thư tiếp thị. Thứ năm, tưởng Bulkhead đơn lẻ cho P0 Email <code>0 ms</code> chờ (quên mất hàng đợi ưu tiên không ngắt được job SMTP đang chạy — chỉ Pool P0 Email riêng mới cho <code>0 ms</code> chờ!), thu hồi hàng loạt token theo mã FCM <code>400 INVALID_ARGUMENT</code> trần mà không đọc <code>BadRequest.fieldViolations</code> (chỉ thu hồi nếu trường lỗi là <code>message.token</code>; nếu là <code>payload</code>, <code>data</code> hoặc <code>ttl</code> thì đưa vào DLQ và giữ token <code>ACTIVE</code>), hoặc chạy dev/test mà không có hộp cát email/lưu trữ bắt buộc.</p></div>

<h3>Ôn nhanh mạch Chương 6</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">6.1 · Mô hình</span><span class="lz-t">Fan-out lai &amp; Lược đồ</span><span class="lz-d">Quét đường cong chữ U, tách người nổi tiếng sang <code>pull</code>, ghép Outbox + Idempotency, ổn định tầng bằng Hysteresis (<code>8k..12k</code>) và ghìm Super-Fan bằng RAM L1.</span></div>
  <div class="lz-step"><span class="lz-k">6.2 · Lưu trữ</span><span class="lz-t">RAM ZSET, Cursor &amp; Backfill</span><span class="lz-d">Đo <code>listpack</code>/<code>skiplist</code>, sửa bẫy float64 53-bit bằng Lua + <code>volatile-lru</code>, ký cursor <code>(ts, id)</code> HMAC xuyên nóng&rarr;lạnh và chống giẫm đạp người ngủ.</span></div>
  <div class="lz-step"><span class="lz-k">6.3 · Xếp hạng</span><span class="lz-t">Phễu 2 tầng &amp; Chống spam</span><span class="lz-d">Đạt <code>p99 &le; 150 ms</code> bằng <code>500 &rarr; 80</code> + Session Snapshot, chấm điểm Wilson + decay + tín hiệu âm, và chặn click farm 5 lớp không làm oan Wi-Fi NAT.</span></div>
  <div class="lz-step"><span class="lz-k">6.4 · Thông báo</span><span class="lz-t">4 kênh, Giờ yên lặng &amp; Bulkhead</span><span class="lz-d">Gom lô &amp; né bẫy SMS, dùng Lease Dedup + jitter IANA + chặn phân phạm vi, cô lập P0 Email bằng pool riêng và phân loại chuẩn lỗi APNs/FCM.</span></div>
  <div class="lz-step"><span class="lz-k">6.5 &rarr; 7.1</span><span class="lz-t">Lab 6, Mốc 6 &amp; Chương 7</span><span class="lz-d">Hoàn thành kiểm toán 4 cửa DevPulse và gắn nhãn <code>milestone-6</code>, vượt qua bài kiểm tra 8 câu này, rồi sang Chương 7 thiết kế gateway WebSocket, thứ tự tin nhắn và chat.</span></div>
</div>

<h3>Phỏng vấn viên sẽ hỏi (tổng hợp Chương 6)</h3>
<div class="callout warn">
  <p>Sau khi xong 8 câu trắc nghiệm, hãy tập nói thành lời 3 câu hỏi mở tổng hợp dưới đây (mỗi câu 3–5 phút) — phỏng vấn viên kiểm tra khả năng bạn ghép fan-out, lưu trữ, xếp hạng và thông báo thành một kiến trúc mạch lạc:</p>
  <ol>
    <li><strong>&quot;Thiết kế bảng tin (news feed) cho 10 triệu DAU trong 5 phút.&quot;</strong>
      <br><em>Khung trả lời mạnh:</em> (1) Chốt số tải trước (đọc/ghi 100:1, ~29k QPS đọc đỉnh, tỉ lệ follower hoạt động); (2) chọn <strong>Fan-out lai</strong> từ đường cong chi phí chữ U, tách người nổi tiếng sang <code>pull</code> kèm Hysteresis (<code>8k..12k</code>) + cửa sổ chuyển tiếp + cache RAM L1 cho Super-Fan; (3) lưu gọn <code>pad19(snowflake):authorId</code> trong Redis ZSET với <code>score = timestamp_ms</code>, TTL 14 ngày và <code>volatile-lru</code>; (4) phân trang nóng&rarr;lạnh bằng cursor <code>(ts, id)</code> ký HMAC và chắn bão người ngủ quay lại bằng Sync Trang 1 + Single-flight + Async Backfill.</li>
    <li><strong>&quot;Feed theo thời gian đã chạy ổn. Giờ Product đòi nâng cấp lên feed xếp hạng giữ p99 &le; 150 ms trong khi trại click đang mua like ảo. Bạn tiến hoá hệ thống thế nào?&quot;</strong>
      <br><em>Khung trả lời mạnh:</em> Giữ nguyên hợp đồng cursor mờ và chèn <strong>phễu lai 2 tầng</strong> (<code>Light &rarr; Heavy Top-K</code>, rơi về chronological khi timeout) kèm <strong>Session Snapshot</strong> gắn <code>uid</code> để điểm sống không làm trùng/sót Trang 2; chấm điểm bằng <code>log1p</code> + suy giảm thời gian + Wilson 95% Lower Bound + giáng cấp tín hiệu âm; dựng <strong>phòng thủ 5 lớp</strong> (Trust Weight, Dwell Gate, Subnet Cap chỉ cho <code>tw &lt; 0,7</code> để không loại oan Wi-Fi NAT giảng đường, Khoá tốc độ, Giáng cấp âm) và bỏ qua âm thầm trả <code>200 OK</code>.</li>
    <li><strong>&quot;Đúng 07:00 sáng, 3,5 triệu thông báo Giờ yên lặng cùng thức dậy đúng lúc Marketing bắn 2 triệu email và người dùng đang xin OTP đăng nhập. Làm sao giữ OTP nhanh, không mất khi worker sập và không thu hồi nhầm token Push sống?&quot;</strong>
      <br><em>Khung trả lời mạnh:</em> Rải bão 07:00 bằng <strong>tên múi giờ IANA + jitter tất định</strong> (<code>P0</code> vượt Giờ yên lặng); chống mất OTP khi worker sập bằng <strong>Lease Dedup trạng thái</strong> (không lưu OTP thô); cô lập SMTP chậm bằng <strong>Channel Bulkhead + Pool P0 Email riêng</strong> định cỡ theo Định luật Little + WRR; tách tên miền email giao dịch/tiếp thị + <code>email_suppression</code> phân phạm vi; thu hồi token chết ở APNs <code>410</code>/<code>400 BadDeviceToken</code> và FCM <code>404 UNREGISTERED</code>, còn với FCM <code>400 INVALID_ARGUMENT</code> phải đọc <code>BadRequest.fieldViolations</code> trước khi quyết định thu hồi hay đẩy DLQ.</li>
  </ol>
</div>

<h3>Sai câu nào &rarr; ôn lại đúng bài đó</h3>
<table>
  <thead>
    <tr><th>Câu trong bài kiểm tra</th><th>Chủ đề kiểm tra</th><th>Bài cần ôn lại</th></tr>
  </thead>
  <tbody>
    <tr><td>Câu 1 &amp; Câu 2</td><td>Đường cong chữ U Fan-out lai, pull người nổi tiếng, Outbox, Hysteresis, Super-Fan L1, xoá mềm</td><td><a href="/courses/system-design/learn?lessonSlug=sysd-6-1-mo-hinh-feed">6.1 Mô hình dữ liệu và quyết định fan-out</a></td></tr>
    <tr><td>Câu 3 &amp; Câu 4</td><td>RAM Redis ZSET, bẫy float64 53-bit Snowflake, <code>volatile-lru</code>, cursor <code>(ts, id)</code> HMAC, backfill người ngủ</td><td><a href="/courses/system-design/learn?lessonSlug=sysd-6-2-luu-feed">6.2 Lưu và phân trang feed</a></td></tr>
    <tr><td>Câu 5 &amp; Câu 6</td><td>Phễu xếp hạng 2 tầng, Wilson 95% Lower Bound, Session Snapshot, phòng thủ click farm 5 lớp &amp; Wi-Fi NAT</td><td><a href="/courses/system-design/learn?lessonSlug=sysd-6-3-xep-hang">6.3 Xếp hạng: từ theo thời gian tới chấm điểm</a></td></tr>
    <tr><td>Câu 7 &amp; Câu 8</td><td>FinOps đa kênh, jitter IANA, Lease Dedup, Bulkhead + Pool P0 riêng, phân loại lỗi APNs/FCM</td><td><a href="/courses/system-design/learn?lessonSlug=sysd-6-4-thong-bao">6.4 Hệ thông báo đa kênh</a></td></tr>
    <tr><td>Cả 8 câu (stress test)</td><td>Kiểm toán 4 cửa DevPulse đầu-cuối &amp; kịch bản stress 5 chiều</td><td><a href="/courses/system-design/learn?lessonSlug=sysd-6-5-lab">6.5 Lab 6 &amp; Mốc dự án 6</a></td></tr>
  </tbody>
</table>

<h3>Tài liệu ôn nhanh</h3>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Redis</span><span class="lc-sub">Nguồn chuẩn về Sorted Set (<code>ZADD</code>, <code>ZREVRANGEBYSCORE</code>, <code>listpack</code> vs <code>skiplist</code>), script Lua nguyên tử, hash tag trên Cluster và chính sách bộ nhớ <code>volatile-lru</code> vs <code>noeviction</code>.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức PostgreSQL</span><span class="lc-sub">Nguồn chuẩn về chỉ mục bao phủ và chỉ mục bán phần (partial index), phân vùng bảng khai báo (và luật khoá phân vùng cho ràng buộc <code>UNIQUE</code>), phân trang keyset và <code>FOR UPDATE SKIP LOCKED</code>.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google Site Reliability Engineering (Sách SRE)</span><span class="lc-sub">Tài liệu chuẩn về độ trễ đuôi (<code>p99</code>), Handling Overload, suy giảm có chủ đích (rơi về feed theo thời gian) và cô lập khoang kín (bulkhead) chống sập dây chuyền.</span></span>
</a>
<a class="link-card" href="/courses/api-design/learn?lessonSlug=api-11-3-feed-chat">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">API Design 11.4 — Phỏng vấn: thiết kế API cho news feed</span><span class="lc-sub">Ôn lại nền tảng hợp đồng HTTP của bảng tin, thiết kế cursor mờ và trực giác đẩy-vs-kéo trước khi cân đối ở quy mô sản xuất.</span></span>
</a>
<a class="link-card" href="/courses/redis/learn?lessonSlug=rd-4-4-zset-thuc-te">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Redis 4.4 — Sorted set trong thực tế: năm khuôn mẫu</span><span class="lc-sub">Ôn lại các thao tác cốt lõi của Sorted Set và những khuôn mẫu thực tế cho timeline, hàng đợi hẹn giờ và cửa sổ trượt.</span></span>
</a>
<a class="link-card" href="/courses/api-design/learn?lessonSlug=api-12-3-mo-rong">
  <span class="lc-ico">📬</span>
  <span class="lc-body"><span class="lc-title">API Design 12.5 — Làm nó chịu tải: cache, outbox và hàng đợi thông báo</span><span class="lc-sub">Ôn lại nền tảng transactional outbox và hàng đợi thông báo bất đồng bộ được mở rộng thành hệ đa kênh 4 tầng ở Chương 6.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "CampusPulse serves 10M DAU with a 100:1 read/write ratio and celebrities with up to 5M followers. Review three architecture proposals: (1) hard-code Hybrid Fan-out threshold T = 10,000 forever as a universal rule; (2) keep celebrities on push fan-out but split workers into separate normal/celebrity lanes to eliminate delivery skew; (3) publish via Dual Write ('INSERT posts' then 'queue.add()') and run synchronous 'UPDATE users SET follower_count = follower_count + 1' on every follow (review 6.1: U-curve fan-out, Transactional Outbox). Which review fixes ALL three?|||CampusPulse phục vụ 10 triệu DAU với tỉ lệ đọc/ghi 100:1 và người nổi tiếng lên tới 5 triệu follower. Soát ba đề xuất kiến trúc: (1) cố định ngưỡng Fan-out lai T = 10.000 mãi mãi như hằng số chuẩn; (2) giữ người nổi tiếng ở nhánh push nhưng tách worker thành hai làn thường/người nổi tiếng để xoá lệch thời điểm nhìn thấy (delivery skew); (3) đăng bài bằng ghi kép ('INSERT posts' rồi 'queue.add()') và chạy đồng bộ 'UPDATE users SET follower_count = follower_count + 1' mỗi khi có người follow (xem lại 6.1: đường cong chữ U, Transactional Outbox). Nhận xét nào sửa đúng CẢ ba?",
            "options": [
              "(1) Hard-code T = 10,000 because changing active-follower share never shifts the U-curve minimum; (2) keep separate normal/celeb push lanes since lane splitting reduces celebrity delivery skew to 0s; (3) wrap 'INSERT posts' and 'queue.add()' in Node.js 'try/catch' so process crashes cannot drop fan-out events.|||(1) Cố định T = 10.000 vì thay đổi tỉ lệ follower hoạt động không làm dịch đáy đường cong chữ U; (2) giữ tách làn push thường/celeb vì tách làn kéo độ lệch nhìn thấy của celeb về 0s; (3) bọc 'INSERT posts' và 'queue.add()' trong 'try/catch' của Node.js để sập tiến trình không rơi sự kiện fan-out.",
              "(1) Pick T from the measured U-shaped cost curve and re-sweep as active-follower share shifts; (2) move celebrities to 'fanout_tier = pull' (0 fan-out writes, 0s skew) because splitting push lanes starves the celeb lane and worsens skew; (3) use 'UNIQUE(author_id, idempotency_key)' + Transactional Outbox ('SKIP LOCKED', 0 rows for pull) and async 'follower_count' updates.|||(1) Chọn T từ đường cong chi phí chữ U đo theo tải và quét lại khi tỉ lệ active đổi; (2) đưa người nổi tiếng sang 'fanout_tier = pull' (0 lượt ghi, skew 0s) vì tách làn push làm đói làn celeb và làm skew tệ hơn; (3) dùng 'UNIQUE(author_id, idempotency_key)' + Transactional Outbox ('SKIP LOCKED', 0 dòng cho pull) và cập nhật nền 'follower_count'.",
              "(1) Switch to Pure Pull on PostgreSQL because a covering index on 'follows' removes sorting overhead across all followees; (2) push celebrity posts to all 5M followers only during off-peak hours; (3) keep synchronous 'UPDATE follower_count' inside the follow transaction because row locks do not serialize viral follows.|||(1) Chuyển sang Pure Pull trên PostgreSQL vì chỉ mục bao phủ trên 'follows' xoá sạch chi phí sắp xếp qua mọi followee; (2) đẩy bài người nổi tiếng cho cả 5 triệu follower vào giờ thấp điểm; (3) giữ 'UPDATE follower_count' đồng bộ trong transaction follow vì khoá dòng không làm tuần tự hoá viral follow.",
              "(1) Use Pure Push limited to active followers so celebrity lag drops to 0s and monthly cost beats Hybrid; (2) write outbox rows for BOTH push and pull authors so workers double-check every post; (3) keep a single index '(follower_id, followee_id)' on 'follows' since it serves both reading followees and paginating followers.|||(1) Dùng Pure Push chỉ đẩy cho follower hoạt động để độ trễ người nổi tiếng về 0s và chi phí rẻ hơn Hybrid; (2) ghi dòng outbox cho CẢ tác giả push lẫn pull để worker kiểm tra chéo mọi bài; (3) chỉ cần một chỉ mục '(follower_id, followee_id)' trên 'follows' vì nó phục vụ cả đọc người theo dõi lẫn phân trang follower."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right on all three design decisions. (1) The optimal Hybrid threshold T sits at the bottom of a U-shaped cost curve that depends directly on workload distribution, read/write ratio (5M posts/day vs 500M reads/day, 5x peak = 28,935 read QPS), and active-follower share — NEVER a memorized constant like 10,000. On CampusPulse (35% active), sweeping 7 thresholds gave Pure Pull ($33,260/mo, 109 shards, 8.68M ops/s) -> T=10k ($3,000/mo, 3 workers, 6 shards) -> T=50k ($2,240/mo, 5 workers, 4 shards) -> Pure Push ($3,400/mo, 18 workers, 6 shards); in Lab 6 DevPulse, raising active followers from 50% to 70% shifted the optimum from T=10,000 ($300/mo) to T=25,000 ($380/mo vs $600/mo at T=10k). (2) One 5M-follower celebrity post under Pure Push takes 5,000 chunks (100.0s at 50k writes/s), wastes 3,250,000 writes on dormant followers, and uses +305.2 MiB RAM (at 64 B/entry). In Lesson 6.1 Demo 3 (2M-follower celeb + 200 normal posts at 50k writes/s), a single FIFO queue suffered severe head-of-line blocking (normal p99 = 39,868 ms, skew = 39.98s). Splitting workers into 80% normal / 20% celeb lanes saved normal posts (p99 = 7.5 ms), but starved the celeb lane so celebrity delivery skew EXPLODED 5x from 39.98s to 199.90s while still burning 2,060,000 writes! Only Hybrid ('fanout_tier = pull' for celebs) gave 6.0 ms normal p99, 0.00s skew, and cut writes 34x (2,060,000 -> 60,000), while Hybrid K-way merge cut SQLite read scans 203.0x (20,301 -> 100 rows, 20/20 exact match). (3) Dual Write ('INSERT posts' then 'queue.add()') loses fan-out events if the process crashes between DB commit and broker enqueue (Node 'try/catch' cannot catch SIGKILL/OOM!). Writing 'posts' (guarded by 'UNIQUE(author_id, idempotency_key)') and 'post_fanout_outbox' (only when 'fanout_tier = push'; 0 rows for 'pull') inside ONE DB transaction with a 'FOR UPDATE SKIP LOCKED' relay guarantees atomicity; similarly, synchronous 'UPDATE users SET follower_count = follower_count + 1' serializes viral follows on a single hot row lock, so count updates must be batched/async and 'follows' needs bidirectional covering indexes '(follower_id, followee_id)' AND '(followee_id, created_at DESC, follower_id)'. The most tempting wrong option is A: 80%/20% lanes actually make celebrity skew 5x WORSE (199.90s), and 'try/catch' never protects against process crashes between two separate stores. Source measurements: Lesson 6.1 Demos 1-3 & Lab 6 Gate 1 (chay/sysd-6-1-mo-hinh-feed/01-uoc-luong-fanout-va-nguong.txt, 02-mo-hinh-du-lieu-sqlite-pull-vs-push.txt, 03-mo-phong-hang-doi-nguoi-noi-tieng-va-hysteresis.txt, chay/sysd-6-5-lab/02-loi-giai-tham-khao.txt, 02b-kich-ban-stress.txt). Missed this question? -> Review Lesson 6.1 (/courses/system-design/learn?lessonSlug=sysd-6-1-mo-hinh-feed) and Lab 6.5 (/courses/system-design/learn?lessonSlug=sysd-6-5-lab).|||B đúng ở cả ba quyết định thiết kế. (1) Ngưỡng Fan-out lai T tối ưu nằm ở đáy đường cong chi phí chữ U phụ thuộc trực tiếp vào phân phối follower, tỉ lệ đọc/ghi (5 triệu bài/ngày vs 500 triệu đọc/ngày, đỉnh 5x = 28.935 QPS đọc) và tỉ lệ follower hoạt động — KHÔNG BAO GIỜ là con số học vẹt 10.000. Trên CampusPulse (35% active), quét 7 ngưỡng cho Pure Pull ($33.260/tháng, 109 shard, 8,68M ops/s) -> T=10k ($3.000/tháng, 3 worker, 6 shard) -> T=50k ($2.240/tháng, 5 worker, 4 shard) -> Pure Push ($3.400/tháng, 18 worker, 6 shard); ở Lab 6 DevPulse, tăng tỉ lệ active từ 50% lên 70% làm đáy dịch từ T=10.000 ($300/tháng) sang T=25.000 ($380/tháng so với $600/tháng ở T=10k). (2) Một bài celeb 5 triệu follower theo Pure Push tốn 5.000 lô (100,0s ở 50k writes/s), lãng phí 3.250.000 lượt ghi cho follower ngủ và ngốn +305,2 MiB RAM (giả định 64 B/mục). Ở Demo 3 Bài 6.1 (1 celeb 2M follower + 200 bài thường ở 50k writes/s), 1 hàng đợi FIFO dính chặn đầu hàng đợi nặng (p99 bài thường 39.868 ms, skew 39,98s). Tách làn 80% thường / 20% celeb cứu được bài thường (p99 = 7,5 ms) nhưng làm đói làn celeb khiến độ lệch nhìn thấy (delivery skew) PHÌNH GẤP 5 LẦN từ 39,98s lên 199,90s mà vẫn đốt 2.060.000 lượt ghi! Chỉ Hybrid ('fanout_tier = pull' cho celeb) vừa đạt p99 bài thường 6,0 ms, skew 0,00s, giảm ghi 34 lần (2.060.000 -> 60.000), vừa giảm dòng quét đọc trên SQLite 203,0x (20.301 -> 100 dòng, khớp 20/20). (3) Ghi kép ('INSERT posts' rồi 'queue.add()') mất sự kiện nếu tiến trình chết ở giữa ('try/catch' không bắt được SIGKILL/OOM!). Ghi 'posts' (chặn gửi lặp bằng 'UNIQUE(author_id, idempotency_key)') cùng 'post_fanout_outbox' (chỉ khi 'fanout_tier = push'; 0 dòng cho 'pull') trong CÙNG giao dịch DB kèm relay 'FOR UPDATE SKIP LOCKED' mới đảm bảo nguyên tử; tương tự, 'UPDATE users SET follower_count = follower_count + 1' đồng bộ sẽ gây nghẽn khoá dòng khi viral follow nên phải gom lô bất đồng bộ, và bảng 'follows' cần chỉ mục bao phủ hai chiều '(follower_id, followee_id)' VÀ '(followee_id, created_at DESC, follower_id)'. Phương án dễ chọn nhầm nhất là A: tách làn 80%/20% thực tế làm skew người nổi tiếng TỆ HƠN 5 lần (199,90s), và 'try/catch' không bao giờ cứu được lỗi sập tiến trình giữa hai hệ thống rời. Nguồn số liệu: Bài 6.1 Demo 1-3 & Lab 6 Cửa 1 (chay/sysd-6-1-mo-hinh-feed/01-uoc-luong-fanout-va-nguong.txt, 02-mo-hinh-du-lieu-sqlite-pull-vs-push.txt, 03-mo-phong-hang-doi-nguoi-noi-tieng-va-hysteresis.txt, chay/sysd-6-5-lab/02-loi-giai-tham-khao.txt, 02b-kich-ban-stress.txt). Sai câu này -> ôn lại Bài 6.1 (/courses/system-design/learn?lessonSlug=sysd-6-1-mo-hinh-feed) và Lab 6.5 (/courses/system-design/learn?lessonSlug=sysd-6-5-lab)."
          },
          {
            "question": "Four production edge cases hit CampusPulse's Hybrid Fan-out at once: (1) an author's follower count fluctuates daily around the 10,000 threshold, triggering repeated tier flips; (2) switching 'push -> pull' causes duplicate posts while switching 'pull -> push' and disabling pull immediately drops recent posts; (3) a 'Super-Fan' follows K = 500 celebrities, breaking the read latency budget even with Redis pipelining; (4) an author soft-deletes a post ('deleted_at') already fanned out to 100,000 followers' Redis ZSETs (review 6.1: Hysteresis, transition windows, L1 RAM cache). Which architecture fixes ALL four?|||Bốn tình huống biên ở production đánh vào hệ thống Fan-out lai của CampusPulse cùng lúc: (1) số follower của một tác giả dao động hằng ngày quanh ngưỡng 10.000, gây đổi tầng liên tục; (2) đổi chiều 'push -> pull' làm trùng bài cũ còn đổi 'pull -> push' mà tắt kéo ngay lại làm mất bài gần đây; (3) một 'Super-Fan' theo dõi K = 500 người nổi tiếng, làm vỡ ngân sách độ trễ đọc ngay cả khi dùng Redis pipeline; (4) một tác giả xoá mềm bài ('deleted_at') đã đẩy vào ZSET Redis của 100.000 follower (xem lại 6.1: Hysteresis, cửa sổ chuyển tiếp, cache RAM L1). Kiến trúc nào giải quyết đúng CẢ bốn?",
            "options": [
              "Keep a single 10,000 threshold checked by an hourly cron job; stop pulling immediately on 'pull -> push' since users rarely scroll past Page 1; run Redis pipelining for all K = 500 celebrities on every read; and synchronously fan out 100,000 Redis 'ZREM' commands inside 'DELETE /v1/posts/:id'.|||Giữ một ngưỡng đơn 10.000 kiểm tra bằng cron mỗi giờ; tắt kéo ngay khi đổi 'pull -> push' vì người dùng ít cuộn qua Trang 1; dùng Redis pipeline kéo đủ K = 500 người nổi tiếng ở mỗi lần đọc; và bắn đồng bộ 100.000 lệnh 'ZREM' Redis ngay trong 'DELETE /v1/posts/:id'.",
              "Use Hysteresis (separate promote/demote thresholds); on 'pull -> push' stop pulling immediately while synchronously backfilling every follower's Redis inbox; push all 500 celebrities' posts into every Super-Fan's ZSET on write to avoid read-time merges; and physically 'DELETE' rows from PostgreSQL so foreign keys cascade to Redis.|||Dùng Hysteresis (tách ngưỡng nâng/hạ); ở chiều 'pull -> push' tắt kéo ngay đồng thời backfill đồng bộ inbox Redis của mọi follower; đẩy bài của cả 500 người nổi tiếng vào ZSET của Super-Fan lúc ghi để khỏi trộn lúc đọc; và 'DELETE' cứng trên PostgreSQL để khoá ngoại tự xoá sang Redis.",
              "Use Hysteresis without post-ID deduplication on 'push -> pull' since Redis ZSET scores automatically merge duplicate items across separate lists; serve Super-Fans directly from PostgreSQL 'WHERE author_id IN (...500 ids...)' with 'ORDER BY created_at DESC'; and rely on Redis 14-day TTL to eventually hide soft-deleted and blocked posts.|||Dùng Hysteresis không cần khử trùng ID ở chiều 'push -> pull' vì score ZSET tự gộp phần tử trùng giữa các danh sách rời; phục vụ Super-Fan thẳng từ PostgreSQL 'WHERE author_id IN (...500 id...)' kèm 'ORDER BY created_at DESC'; và chờ TTL 14 ngày của Redis tự làm ẩn bài đã xoá mềm hoặc bị chặn.",
              "Use Hysteresis (8k..12k deadband) plus a bidirectional transition window + post-ID deduplication across merges; serve Super-Fans via an in-process L1 RAM cache of hot celebrity post IDs + a per-request cap (K <= 50); and filter 'deleted_at'/blocked posts during read-time batch hydration.|||Dùng Hysteresis (dải đệm 8k..12k) kèm cửa sổ chuyển tiếp 2 chiều + khử trùng ID bài khi trộn; phục vụ Super-Fan bằng cache RAM L1 trong app lưu ID bài celeb nóng + trần gộp mỗi request (K <= 50); và lọc bài 'deleted_at'/bị chặn ở bước nạp thân bài theo lô lúc đọc."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D solves all four production edge cases cleanly. (1) Hysteresis (review 6.1) separates the promote threshold (12,000) from the demote threshold (8,000), creating a deadband that cut tier flips from 6 -> 2 across daily oscillations (9,850 -> 10,120 -> 9,940 -> 10,080 -> 9,910 -> 10,250 -> 12,300 -> 9,700 -> 7,800) in Lesson 6.1 Demo 3 (and 7 -> 3 in Lab 6 Gate 1). (2) Even with Hysteresis, tier transitions must be lossless: in Demo 3 Part B2, switching 'push -> pull' without post-ID deduplication showed 2 duplicates (P101, P102 already in inbox + pulled), whereas deduplicating by post_id during K-way merge gave 4/4 (0 dupes, 0 missing) while old inbox entries age out naturally. Switching 'pull -> push' and immediately cutting off pull lost 2 posts (P103, P104 that were posted while 'pull' and never pushed to inboxes!); keeping a transition overlap window (continuing to pull the author's recent posts until the transition window passes) + post-ID deduplication yielded 6/6 (0 missing, 0 dupes). (3) A Super-Fan following K = 500 celebrities breaks the read latency budget even with Redis pipelining (200.40 ms sequential -> 25.40 ms with 20-cmd pipelining). Because celebrity post-ID lists are tiny and shared by millions of readers (10,000 celebs * 20 recent IDs * 16 B ≈ 3.05 MiB ≈ 3.2 MB), caching them in-process in app L1 RAM (short TTL / pub-sub refresh) and capping per-request live celeb merges to K <= 50 (e.g., top-50 highest-affinity celebs, rotating/materializing the rest) drops latency to 1.40 ms (and Lab 6 K=300 dropped 120.40 -> 1.40 ms). (4) Synchronously sending 100,000 'ZREM' commands on delete blocks the API and risks partial failure; instead, mark 'deleted_at' (tombstone) in PostgreSQL and filter out deleted posts and 'user_blocks' during read-time batch hydration ('WHERE post_id IN (...) AND deleted_at IS NULL') — verified in Demo 2 to leak 0 deleted ('1020099') and 0 blocked ('1020102') posts (with optional async 'ZREM' cleanup later). The most tempting wrong option is C: ZSET deduplication ONLY applies inside ONE ZSET, NOT when merging a follower's inbox ZSET with separate celebrity pull lists in app code, and leaving soft-deleted or blocked posts visible for 14 days violates both privacy and trust. Source measurements: Lesson 6.1 Demos 2-3 & Lab 6 Gate 1 (chay/sysd-6-1-mo-hinh-feed/02-mo-hinh-du-lieu-sqlite-pull-vs-push.txt, 03-mo-phong-hang-doi-nguoi-noi-tieng-va-hysteresis.txt, chay/sysd-6-5-lab/02-loi-giai-tham-khao.txt). Missed this question? -> Review Lesson 6.1 (/courses/system-design/learn?lessonSlug=sysd-6-1-mo-hinh-feed) and Lab 6.5 (/courses/system-design/learn?lessonSlug=sysd-6-5-lab).|||D giải quyết trọn vẹn cả bốn tình huống biên ở production. (1) Vùng đệm chống rung Hysteresis (xem lại 6.1) tách ngưỡng nâng (12.000) khỏi ngưỡng hạ (8.000), tạo dải trễ cắt số lần đổi tầng từ 6 -> 2 qua chuỗi dao động (9.850 -> 10.120 -> 9.940 -> 10.080 -> 9.910 -> 10.250 -> 12.300 -> 9.700 -> 7.800) ở Demo 3 Bài 6.1 (và 7 -> 3 ở Lab 6 Cửa 1). (2) Dù có Hysteresis, mỗi lần chuyển tầng vẫn phải không mất/không trùng bài: ở Phần B2 Demo 3, đổi 'push -> pull' mà không khử trùng ID gây 2 bài trùng (P101, P102 còn trong inbox + vừa kéo), còn khử trùng theo post_id khi trộn K-way cho đủ 4/4 (0 trùng, 0 mất) trong khi mục cũ tự trôi khỏi inbox. Đổi 'pull -> push' mà tắt kéo ngay lại mất 2 bài (P103, P104 đăng lúc đang là 'pull' nên chưa từng đẩy vào inbox!); giữ cửa sổ chuyển tiếp (vẫn kéo bài gần đây của tác giả cho tới hết cửa sổ) + khử trùng ID cho đủ 6/6 (0 mất, 0 trùng). (3) Super-Fan theo dõi K = 500 người nổi tiếng phá vỡ ngân sách độ trễ đọc ngay cả khi dùng Redis pipeline (200,40 ms tuần tự -> 25,40 ms khi gom pipeline 20 lệnh/lô). Vì danh sách ID bài mới của người nổi tiếng cực nhỏ và dùng chung cho hàng triệu người đọc (10.000 celeb × 20 ID gần nhất × 16 B ≈ 3,05 MiB ≈ 3,2 MB), đệm trong RAM L1 của app server (TTL ngắn / làm mới qua pub-sub) và chặn trần gộp trực tiếp K <= 50 (vd top-50 celeb có độ gắn kết cao nhất) kéo độ trễ xuống 1,40 ms (Lab 6 K=300 hạ từ 120,40 -> 1,40 ms). (4) Bắn đồng bộ 100.000 lệnh 'ZREM' khi xoá bài sẽ làm treo API và dễ sót khi sập giữa chừng; thay vào đó gắn dấu xoá mềm 'deleted_at' (tombstone) trong PostgreSQL rồi lọc sạch bài đã xoá và 'user_blocks' ở bước nạp thân bài theo lô ('WHERE post_id IN (...) AND deleted_at IS NULL') — Demo 2 kiểm chứng 0 bài xoá ('1020099') và 0 bài bị chặn ('1020102') lọt ra ngoài (có thể dọn 'ZREM' nền sau). Phương án dễ chọn nhầm nhất là C: ZSET chỉ tự khử trùng bên trong MỘT ZSET, KHÔNG tự khử trùng khi code app trộn inbox ZSET với danh sách pull của người nổi tiếng, và để lộ bài đã xoá hoặc người bị chặn suốt 14 ngày là lỗi bảo mật/niềm tin nghiêm trọng. Nguồn số liệu: Bài 6.1 Demo 2-3 & Lab 6 Cửa 1 (chay/sysd-6-1-mo-hinh-feed/02-mo-hinh-du-lieu-sqlite-pull-vs-push.txt, 03-mo-phong-hang-doi-nguoi-noi-tieng-va-hysteresis.txt, chay/sysd-6-5-lab/02-loi-giai-tham-khao.txt). Sai câu này -> ôn lại Bài 6.1 (/courses/system-design/learn?lessonSlug=sysd-6-1-mo-hinh-feed) và Lab 6.5 (/courses/system-design/learn?lessonSlug=sysd-6-5-lab)."
          },
          {
            "question": "CampusPulse stores timelines for 30M users in Redis Sorted Sets (window L = 500 posts/user). Three issues appear: (1) storing Full JSON for all users without TTL blows up Redis RAM; (2) storing 64-bit Snowflake IDs directly as ZSET 'score' rounds consecutive same-millisecond IDs to one value because IEEE 754 float64 only has 53 bits of exact integer precision, causing 'ZREVRANGEBYSCORE' to drop posts; (3) under memory pressure, 'noeviction' throws OOM errors while 'allkeys-lru' risks evicting non-TTL config keys (review 6.2: listpack vs skiplist, ULP rounding, volatile-lru). Which storage design fixes ALL three?|||CampusPulse lưu timeline cho 30 triệu user trong Redis Sorted Set (cửa sổ L = 500 bài/user). Ba vấn đề xuất hiện: (1) lưu Full JSON cho mọi user không đặt TTL làm nổ ngân sách RAM Redis; (2) nhét thẳng Snowflake 64-bit làm 'score' ZSET khiến nhiều ID cùng mili-giây bị làm tròn thành một giá trị vì IEEE 754 float64 chỉ chính xác 53 bit nguyên, làm 'ZREVRANGEBYSCORE' đánh rơi bài; (3) khi đầy bộ nhớ, 'noeviction' ném lỗi OOM còn 'allkeys-lru' có nguy cơ đẩy nhầm khoá cấu hình không TTL (xem lại 6.2: listpack vs skiplist, bước nhảy ULP, volatile-lru). Thiết kế lưu trữ nào sửa đúng CẢ ba?",
            "options": [
              "Store slim 'postId:authorId' + 14-day TTL for active users; fix float64 rounding with 'score = timestamp_ms' and 'member = pad19(snowflake):authorId' inside atomic Lua ('{userId}' tag); and set 'volatile-lru' so TTL timelines evict safely while non-TTL keys ('cfg:fanout:threshold') survive.|||Lưu gọn 'postId:authorId' + TTL 14 ngày cho user hoạt động; sửa lỗi làm tròn float64 bằng 'score = timestamp_ms' và 'member = pad19(snowflake):authorId' trong Lua nguyên tử (tag '{userId}'); và đặt 'volatile-lru' để timeline có TTL bị đẩy an toàn mà khoá không TTL ('cfg:fanout:threshold') vẫn sống.",
              "Keep Full JSON inside ZSETs (saving a hydration round-trip) with 'allkeys-lru' so Redis trims RAM automatically; store 64-bit Snowflake IDs as ZSET 'score' and cast them to 'BigInt' in Node.js after reading to recover the lost low-order bits; and run 'ZADD', 'ZREMRANGEBYRANK', 'EXPIRE' as separate commands.|||Giữ Full JSON trong ZSET (tiết kiệm một vòng nạp thân bài) kèm 'allkeys-lru' để Redis tự cắt RAM; lưu thẳng Snowflake 64-bit làm 'score' ZSET rồi ép sang 'BigInt' trong Node.js sau khi đọc để khôi phục các bit thấp bị mất; và gửi rời ba lệnh 'ZADD', 'ZREMRANGEBYRANK', 'EXPIRE'.",
              "Keep 'postId' at L = 500 so Redis stays in compact 'listpack' encoding without flipping to 'skiplist'; store 'score = Math.floor(snowflake / 1000)' so every ID fits in 53-bit float64 with zero collisions across same-ms bursts; and keep 'maxmemory-policy = noeviction' so timelines never get evicted.|||Giữ 'postId' ở L = 500 để Redis nằm gọn trong mã hoá 'listpack' không bị đổi sang 'skiplist'; đặt 'score = Math.floor(snowflake / 1000)' để mọi ID lọt gọn trong float64 53-bit không trùng ở cụm cùng ms; và giữ 'maxmemory-policy = noeviction' để timeline không bao giờ bị đẩy.",
              "Store 'postId:authorId' without TTL for all 30M users so dormant users never suffer cache misses; store 'member = snowflake:authorId' WITHOUT zero-padding because lexicographical order matches numerical order; and run 'allkeys-lru' on the shared Redis holding both timelines and 'cfg:fanout:threshold'.|||Lưu 'postId:authorId' không TTL cho cả 30 triệu user để người dùng ngủ không bao giờ bị hụt cache; đặt 'member = snowflake:authorId' KHÔNG đệm số 0 vì thứ tự từ điển khớp thứ tự số; và bật 'allkeys-lru' trên Redis dùng chung cả timeline lẫn 'cfg:fanout:threshold'."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right on memory math, IEEE 754 precision, atomicity, and eviction policy. (1) Real Redis 8.2.2 'MEMORY USAGE' measurements ('zset-max-listpack-entries = 128', HA+headroom 2.70x, $520/64 GiB node) show: 'postId' L=100 = 3,616 B (36.2 B/entry, listpack), 'postId' L=500 = 55,496 B (111.0 B/entry, skiplist), 'postId:authorId' L=500 = 63,752 B (127.5 B/entry, skiplist), and Full JSON L=500 = 295,864 B (591.7 B/entry -> 8,266.0 GiB raw / $181,480/mo for 30M users without TTL). Moving from Full JSON to slim 'postId:authorId' cuts raw RAM 4.6x by format alone (8,266.0 -> 1,781.2 GiB); adding a 14-day TTL for active users (35% floor ≈ DAU = 10.5M) drops raw RAM 13.3x to 623.4 GiB (1,683.2 GiB provisioned, 27 nodes, $14,040/mo vs $181,480/mo = 12.9x cheaper; at realistic 55% 14d-AU it still cuts 8.4x raw RAM / 8.3x cost, and Lab 6 cut 9.4x at 50% active). Note that L=500 exceeds Redis's default 'zset-max-listpack-entries = 128', flipping 'listpack' to 'skiplist'. (2) Redis ZSET scores are IEEE 754 double-precision floats (53 bits of exact integer precision, 'Number.MAX_SAFE_INTEGER = 9,007,199,254,740,991'). At 64-bit Snowflake values ('272630181527621632..636', around 2.726e17 in [2^57, 2^58)), the spacing (ULP, unit in the last place — review 6.2) between representable floats is 2^(57-52) = 32 units (rising to 64 above 2^58), so all 5 consecutive same-millisecond Snowflakes collapse onto 1/5 rounded score and cannot be recovered by casting to 'BigInt' afterward — making 'ZREVRANGEBYSCORE (272630181527621632 -inf' return 0 posts (losing 4 posts!). Fixing it uses 'score = timestamp_ms' (41-48 bits, exact in float64) + 'member = pad19(snowflake):authorId' (19-digit zero-padding ensures Redis's reverse lexicographical tie-breaker matches numerical Snowflake order!), executed atomically inside Lua ('ZADD' + 'ZREMRANGEBYRANK 0 -(L+1)' + 'EXPIRE') with '{userId}' hash tags for Redis Cluster. (3) Under 'maxmemory=2mb' in Demo 2 & Lab 6, 'volatile-lru' evicted 205 (Lab 6: 258) TTL-bounded timelines cleanly while keeping the non-TTL key 'cfg:fanout:threshold' alive, whereas 'noeviction' failed writes with OOM and 'allkeys-lru' risks evicting non-TTL config keys. The most tempting wrong option is D: omitting TTL nearly triples RAM (2.9x, adding +1,157.8 GiB: 1,781.2 vs 623.4 GiB), unpadded strings break lexicographical ordering ('9' > '10'!), and 'allkeys-lru' can evict non-TTL keys like 'cfg:fanout:threshold'. Source measurements: Lesson 6.2 Demos 1-2 & Lab 6 Gate 2 (chay/sysd-6-2-luu-feed/01-uoc-luong-bo-nho-timeline.txt, 02-redis-zset-timeline-va-bo-nho.txt, chay/sysd-6-5-lab/02-loi-giai-tham-khao.txt). Missed this question? -> Review Lesson 6.2 (/courses/system-design/learn?lessonSlug=sysd-6-2-luu-feed) and Lab 6.5 (/courses/system-design/learn?lessonSlug=sysd-6-5-lab).|||A đúng ở cả toán RAM, độ chính xác IEEE 754, tính nguyên tử lẫn chính sách đẩy khoá. (1) Phép đo 'MEMORY USAGE' thật trên Redis 8.2.2 ('zset-max-listpack-entries = 128', HA+headroom 2,70x, $520/node 64 GiB) cho thấy: 'postId' L=100 = 3.616 B (36,2 B/mục, listpack), 'postId' L=500 = 55.496 B (111,0 B/mục, skiplist), 'postId:authorId' L=500 = 63.752 B (127,5 B/mục, skiplist), và Full JSON L=500 = 295.864 B (591,7 B/mục -> 8.266,0 GiB thô / $181.480/tháng cho 30M user không TTL). Đổi từ Full JSON sang 'postId:authorId' riêng định dạng đã giảm 4,6x RAM thô (8.266,0 -> 1.781,2 GiB); cộng TTL 14 ngày cho user hoạt động (cận dưới 35% ≈ DAU = 10,5M) giảm tổng 13,3x còn 623,4 GiB thô (1.683,2 GiB cấp, 27 node, $14.040/tháng so với $181.480/tháng = rẻ 12,9x; ở kịch bản 55% 14d-AU thực tế vẫn giảm 8,4x RAM / 8,3x chi phí, Lab 6 giảm 9,4x ở 50% active). Chú ý L=500 vượt ngưỡng mặc định 'zset-max-listpack-entries = 128' nên bật từ 'listpack' sang 'skiplist'. (2) Score của Redis ZSET là số thực dấu phẩy động IEEE 754 64-bit (chỉ chính xác tuyệt đối 53 bit nguyên, 'Number.MAX_SAFE_INTEGER = 9.007.199.254.740.991'). Tại dải Snowflake ('272630181527621632..636', khoảng 2,726×10^17 thuộc [2^57, 2^58)), bước nhảy ULP (khoảng cách giữa hai số float64 kề nhau — xem lại 6.2) là 2^(57-52) = 32 đơn vị (tăng lên 64 khi vượt 2^58), nên cả 5 Snowflake cùng mili-giây bị ép thành 1/5 score duy nhất — ép kiểu 'BigInt' sau khi đọc KHÔNG thể khôi phục bit đã mất, khiến 'ZREVRANGEBYSCORE (272630181527621632 -inf' trả 0 bài (rơi sạch 4 bài!). Cách sửa là 'score = timestamp_ms' (41–48 bit, chính xác tuyệt đối trong float64) + 'member = pad19(snowflake):authorId' (đệm đủ 19 chữ số 0 để Redis phá hoà theo thứ tự từ điển khớp hệt thứ tự số!), gom nguyên tử trong Lua ('ZADD' + 'ZREMRANGEBYRANK 0 -(L+1)' + 'EXPIRE') kèm hash tag '{userId}' cho Redis Cluster. (3) Dưới 'maxmemory=2mb' ở Demo 2 & Lab 6, 'volatile-lru' đẩy 205 (Lab 6: 258) timeline có TTL mà giữ sống khoá không TTL 'cfg:fanout:threshold', trong khi 'noeviction' ném lỗi OOM và 'allkeys-lru' có nguy cơ đuổi nhầm khoá cấu hình. Phương án dễ chọn nhầm nhất là D: bỏ TTL làm RAM phình gần gấp ba (2,9x, thêm 1.157,8 GiB: 1.781,2 vs 623,4 GiB), không đệm số 0 làm sai thứ tự từ điển ('9' > '10'!), và 'allkeys-lru' có thể đẩy cả khoá không TTL như 'cfg:fanout:threshold'. Nguồn số liệu: Bài 6.2 Demo 1-2 & Lab 6 Cửa 2 (chay/sysd-6-2-luu-feed/01-uoc-luong-bo-nho-timeline.txt, 02-redis-zset-timeline-va-bo-nho.txt, chay/sysd-6-5-lab/02-loi-giai-tham-khao.txt). Sai câu này -> ôn lại Bài 6.2 (/courses/system-design/learn?lessonSlug=sysd-6-2-luu-feed) và Lab 6.5 (/courses/system-design/learn?lessonSlug=sysd-6-5-lab)."
          },
          {
            "question": "Three pagination and cold-start incidents hit CampusPulse: (1) a timestamp-only cursor silently drops posts created in the same millisecond; (2) attackers forge or replay another user's 'src=cold' cursor to hammer PostgreSQL cold storage; (3) 20,000 dormant users (inactive >14 days, expired from Redis) return in 1 minute and each opens 3 tabs/retries — naive synchronous 500-post rebuilds overwhelm PostgreSQL, while BOTH a new user ('following_count = 0') and a celeb-only fan ('u_celeb_fan') have 'ZCARD = 0' in Redis (review 6.2: keyset cursor, Single-flight, Negative Sentinel). Which design resolves ALL three?|||Ba sự cố phân trang và khởi động lạnh xảy ra trên CampusPulse: (1) con trỏ chỉ chứa timestamp làm rớt âm thầm các bài đăng trong cùng mili-giây; (2) kẻ xấu giả mạo hoặc mượn con trỏ 'src=cold' của người khác để đánh thẳng vào kho lạnh PostgreSQL; (3) 20.000 người dùng ngủ (>14 ngày không vào, hết hạn Redis) quay lại trong 1 phút và mỗi người mở 3 tab/thử lại — dựng lại đồng bộ 500 bài làm quá tải PostgreSQL, trong khi CẢ người mới ('following_count = 0') lẫn fan chỉ theo dõi người nổi tiếng ('u_celeb_fan') đều có 'ZCARD = 0' trong Redis (xem lại 6.2: keyset cursor, Single-flight, Negative Sentinel). Thiết kế nào giải quyết đúng CẢ ba?",
            "options": [
              "Change the timestamp cursor predicate from '<' to '<=' so same-millisecond posts are never skipped; encode cursors in plain Base64 (no HMAC or rate limit needed since opaque strings hide SQL); and write a Negative Sentinel 'tl:empty:{uid}' (TTL 300s) whenever 'ZCARD == 0' so empty timelines never query PostgreSQL.|||Đổi điều kiện con trỏ timestamp từ '<' sang '<=' để không bỏ sót bài cùng mili-giây; mã hoá con trỏ bằng Base64 thường (không cần HMAC hay rate limit vì chuỗi mờ đã che SQL); và ghi Negative Sentinel 'tl:empty:{uid}' (TTL 300s) mỗi khi 'ZCARD == 0' để timeline rỗng không chạm PostgreSQL.",
              "Sign a composite '(ts, id)' cursor with HMAC omitting 'uid' so edge proxies can cache cursors across users; switch to 'src=cold' whenever 'ZCARD < PAGE_SIZE' even while async backfill is still running; and release the Redis backfill lock with a plain 'DEL backfill:lock:{uid}' inside Node.js 'finally' for simplicity.|||Ký con trỏ tổ hợp '(ts, id)' bằng HMAC bỏ 'uid' để proxy biên dùng chung cache con trỏ; chuyển sang 'src=cold' mỗi khi 'ZCARD < PAGE_SIZE' kể cả lúc backfill nền đang chạy dở; và nhả khoá backfill Redis bằng lệnh 'DEL backfill:lock:{uid}' trần trong khối 'finally' của Node.js cho gọn.",
              "Sign composite '(ts, id)' cursors with HMAC '{uid, exp, src}' (+ cold rate limit), crossing 'hot -> cold' only when 'ZCARD >= HOT_CAP'; serve dormant users via Sync Page 1 + Single-flight + token-checked 'SET NX PX' + idempotent 'ZADD' Async Backfill; set Negative Sentinel ONLY when both push & pull are empty (keeping 'u_celeb_fan').|||Ký con trỏ tổ hợp '(ts, id)' bằng HMAC '{uid, exp, src}' (+ rate-limit đường lạnh), chỉ chuyển 'hot -> cold' khi 'ZCARD >= HOT_CAP'; phục vụ người ngủ bằng Sync Trang 1 + Single-flight + 'SET NX PX' nhả khoá so token + Async Backfill 'ZADD' luỹ đẳng; chỉ đặt Negative Sentinel khi cả push & pull đều rỗng (giữ sống 'u_celeb_fan').",
              "Use 'OFFSET' pagination once a user scrolls past Redis hot storage; rebuild all 500 posts synchronously inside the first 'GET /v1/feed' request under a PostgreSQL advisory lock so Page 1 warms Redis immediately; and cache a permanent Negative Sentinel (no TTL) for any user whose timeline starts with zero posts.|||Dùng phân trang 'OFFSET' khi người dùng cuộn qua kho nóng Redis; dựng lại đủ 500 bài đồng bộ ngay trong 'GET /v1/feed' đầu tiên kèm khoá advisory PostgreSQL để Trang 1 làm ấm Redis ngay; và đặt Negative Sentinel vĩnh viễn (không TTL) cho mọi tài khoản có timeline khởi đầu trống."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C handles every boundary and concurrency trap verified in Lesson 6.2 Demo 3 and Lab 6 Gate 2. (1) On 'HOT_CAP = 40, PAGE_SIZE = 10', a timestamp-only cursor ('score < 1765000082000') drops same-millisecond posts (2098, 2097, 2096 lost in Demo 3), whereas changing '<' to '<=' repeats the last post of the previous page (and any same-ms ties) on the next page — and loops forever if the number of same-ms posts is >= page size. Using a composite keyset '(created_at_ms, post_id)' with an expanding 'LIMIT offset count' window on Redis + keyset SQL '(created_at_ms < ? OR (created_at_ms = ? AND post_id < ?))' (backed by per-author index '(author_id, created_at_ms DESC, post_id DESC) WHERE deleted_at IS NULL' + K-way LATERAL merge) and crossing 'hot -> cold' ONLY when 'ZCARD >= HOT_CAP' (preventing unnecessary cold hits on short timelines or truncated pages during partial backfill) scanned 10 pages cleanly: 99/99 posts (40 hot Redis + 59 cold SQLite, 14 celeb), 0 duplicates, 0 missing, 100% order match (Lab 6: 88/88 across 9 pages even when 'HOT_CAP' shrank 40 -> 25). Signing '{ts, id, src, uid, exp}' with HMAC-SHA256 blocked 1-char tampering ('INVALID_CURSOR_SIGNATURE'), user swapping ('CURSOR_USER_MISMATCH'), and expiry ('CURSOR_EXPIRED') — while still requiring rate-limiting because HMAC stops forgery, NOT replay of a user's own valid cold cursor. (2) Returning dormant users (20,000/min * 3 tabs/retries) fire 1,000 heavy 500-post rebuild queries/s, scanning ~15,000 rows/query (300 followees * 50 posts/followee per chay/sysd-6-2-luu-feed/01-uoc-luong-bo-nho-timeline.mjs) = ~15,000,000 rows/s on PostgreSQL — risking cascading overload past Cloudflare's ~100-125s 524 cutoff. Serving Sync Page 1 (20 posts, scanning ~1,500 rows/query = 300 followees * 5 recent posts) + in-process Single-flight (coalescing duplicate concurrent requests per user — review 6.2) + Redis 'SET NX PX' lock + idempotent 'ZADD' Async Backfill cut DB load 30.0x (333.3 queries/s, ~500,000 rows/s) and collapsed 5 (Lab 6 stress: 10) concurrent requests into 1 Page-1 query + 1 backfill job (warming 'ZCARD=40, TTL=1209600s'). Crucially, unlocking MUST compare the lock token in Lua (never blind 'DEL', which can delete another worker's lock if TTL expired!). (3) Setting Negative Sentinel 'tl:empty:{uid}' (TTL 300s) whenever 'ZCARD == 0' breaks 'u_celeb_fan' (who only follows pull-tier celebrities, so their push ZSET is legitimately empty!). Only set it when 'following_count == 0' or BOTH push and pull are empty (and delete it on any new follow): 'u_newbie' blocked 4/5 DB hits while 'u_celeb_fan' ('ZCARD=0, sentinel=0') still received all 10 pull posts. The most tempting wrong option is B: omitting 'uid' allows cross-user cursor sharing, switching cold when 'ZCARD < PAGE_SIZE' truncates/misroutes short feeds, and blind 'DEL' breaks distributed lock ownership. Source measurements: Lesson 6.2 Demos 1 & 3, Lab 6 Gate 2 (chay/sysd-6-2-luu-feed/01-uoc-luong-bo-nho-timeline.txt, 03-cursor-thoi-gian-id-va-backfill.txt, chay/sysd-6-5-lab/02-loi-giai-tham-khao.txt, 02b-kich-ban-stress.txt). Missed this question? -> Review Lesson 6.2 (/courses/system-design/learn?lessonSlug=sysd-6-2-luu-feed) and Lab 6.5 (/courses/system-design/learn?lessonSlug=sysd-6-5-lab).|||C xử lý đúng mọi ranh giới và bẫy đồng thời đã kiểm chứng ở Demo 3 Bài 6.2 và Lab 6 Cửa 2. (1) Với 'HOT_CAP = 40, PAGE_SIZE = 10', con trỏ chỉ timestamp ('score < 1765000082000') làm rớt bài cùng ms (mất 2098, 2097, 2096 ở Demo 3), còn đổi '<' thành '<=' làm lặp lại bài cuối của trang trước (cùng các bài trùng mốc ms) ở trang sau — và kẹt vòng lặp vĩnh viễn nếu số bài cùng ms >= page size. Dùng con trỏ tổ hợp '(created_at_ms, post_id)' kèm vòng lặp mở rộng 'LIMIT offset count' trên Redis + SQL keyset '(created_at_ms < ? OR (created_at_ms = ? AND post_id < ?))' (dùng chỉ mục theo tác giả '(author_id, created_at_ms DESC, post_id DESC) WHERE deleted_at IS NULL' + gộp K-way LATERAL) và CHỈ chuyển 'hot -> cold' khi 'ZCARD >= HOT_CAP' (tránh rớt kho lạnh vô ích ở feed ngắn hoặc cụt trang khi backfill dở) đã quét trọn 10 trang đạt 99/99 bài (40 Redis nóng + 59 SQLite lạnh, 14 celeb), 0 trùng, 0 thiếu, khớp 100% thứ tự (Lab 6: 88/88 qua 9 trang ngay cả khi giảm 'HOT_CAP' 40 -> 25). Ký HMAC-SHA256 cho '{ts, id, src, uid, exp}' chặn sửa 1 ký tự ('INVALID_CURSOR_SIGNATURE'), đổi user ('CURSOR_USER_MISMATCH') và hết hạn ('CURSOR_EXPIRED') — nhưng vẫn cần rate limit đường lạnh vì HMAC chặn giả mạo chứ không chặn replay con trỏ lạnh hợp lệ của chính user. (2) Cơn bão 20.000 người ngủ/phút × 3 tab/retry tạo 1.000 truy vấn nặng dựng 500 bài/s, quét khoảng 15.000 dòng/truy vấn (300 followee × 50 bài/followee theo chay/sysd-6-2-luu-feed/01-uoc-luong-bo-nho-timeline.mjs) = ~15.000.000 dòng/s lên PostgreSQL — gây nguy cơ nghẽn dây chuyền vượt ngưỡng cắt ~100–125s (524) của Cloudflare. Dùng Sync Trang 1 (20 bài, quét ~1.500 dòng/truy vấn = 300 followee × 5 bài mới nhất) + Single-flight (gom request trùng của cùng user trong tiến trình — xem lại 6.2) + khoá Redis 'SET NX PX' + Async Backfill 'ZADD' luỹ đẳng giảm 30,0x tải DB (333,3 truy vấn/s, ~500.000 dòng/s) và gom 5 (Lab 6 stress: 10) request đồng thời về đúng 1 truy vấn Trang 1 + 1 job backfill (làm ấm 'ZCARD=40, TTL=1209600s'). Nhả khoá BẮT BUỘC dùng Lua so token (tuyệt đối không 'DEL' mù kẻo xoá nhầm khoá của worker khác khi TTL vừa hết!). (3) Đặt Negative Sentinel 'tl:empty:{uid}' (TTL 300s) mỗi khi 'ZCARD == 0' sẽ làm mù 'u_celeb_fan' (chỉ follow người nổi tiếng nhánh pull nên ZSET push luôn trống!). Chỉ đặt khi 'following_count == 0' hoặc CẢ push lẫn pull đều rỗng (và xoá ngay khi follow ai đó): 'u_newbie' chặn được 4/5 lần chạm DB còn 'u_celeb_fan' ('ZCARD=0, sentinel=0') vẫn nhận đủ 10 bài nhánh pull. Phương án dễ chọn nhầm nhất là B: bỏ 'uid' cho phép mượn cursor giữa các user, chuyển cold khi 'ZCARD < PAGE_SIZE' làm sai ranh giới feed ngắn/backfill dở, và 'DEL' mù phá vỡ quyền sở hữu khoá phân tán. Nguồn số liệu: Bài 6.2 Demo 1 & 3, Lab 6 Cửa 2 (chay/sysd-6-2-luu-feed/01-uoc-luong-bo-nho-timeline.txt, 03-cursor-thoi-gian-id-va-backfill.txt, chay/sysd-6-5-lab/02-loi-giai-tham-khao.txt, 02b-kich-ban-stress.txt). Sai câu này -> ôn lại Bài 6.2 (/courses/system-design/learn?lessonSlug=sysd-6-2-luu-feed) và Lab 6.5 (/courses/system-design/learn?lessonSlug=sysd-6-5-lab)."
          },
          {
            "question": "CampusPulse upgrades to a Ranked Feed under a strict SLO of p99 <= 150 ms. Three issues arise: (1) scoring all 500–2,000 candidates directly with a Heavy ML model blows the latency and compute budget; (2) ranking by raw 'likes / views' lets a 1-like / 1-view post outrank a 218 / 900 post, while linear engagement weights keep an old viral meme and rage-bait at the top; (3) paginating Page 2 with a Live Score Cursor yields duplicates and skipped posts as live scores mutate (review 6.3: 2-Stage Hybrid funnel, Wilson 95% Lower Bound, Session Snapshot). Which ranking architecture fixes ALL three?|||CampusPulse nâng cấp lên bảng tin xếp hạng dưới SLO chặt p99 <= 150 ms. Ba lỗi phát sinh: (1) chạy mô hình Heavy ML thẳng lên cả 500–2.000 bài ứng viên làm vỡ ngân sách độ trễ và chi phí CPU; (2) xếp hạng theo tỉ lệ thô 'likes / views' khiến bài 1 like / 1 lượt xem vượt bài 218 / 900, còn trọng số tuyến tính giữ meme cũ và bài rage-bait ở đầu feed; (3) cuộn Trang 2 bằng Live Score Cursor gây trùng bài và sót bài khi điểm sống đổi giữa hai trang (xem lại 6.3: phễu lai 2 tầng, Wilson 95% Lower Bound, Session Snapshot). Kiến trúc xếp hạng nào sửa đúng CẢ ba?",
            "options": [
              "Run Pure Offline batch ranking for all users every 10 minutes because it always delivers fresher feeds and uses fewer Redis nodes than 2-Stage Hybrid; rank by raw 'likes / views' so brand-new 1/1 posts surge straight to #1; and use a Live Score Cursor with '<=' so score shifts never skip posts between pages.|||Chạy chấm điểm Pure Offline theo lô cho mọi user mỗi 10 phút vì luôn cho feed tươi hơn và tốn ít node Redis hơn phễu 2 tầng; xếp hạng theo tỉ lệ thô 'likes / views' để bài mới 1/1 lên thẳng #1; và dùng Live Score Cursor với '<=' để bài đổi điểm không bị sót giữa các trang.",
              "Use a 2-Stage Hybrid funnel (Light -> Top-K Heavy, measuring true p99 via load testing); score with 'log1p' + time decay + Wilson 95% Lower Bound + negative-signal demotion + diversity; paginate via HMAC '{uid, sid, off}' Session Snapshots (filtering tombstones on every page) with chronological fallback on timeout.|||Dùng phễu lai 2 tầng (Light -> Heavy cho Top-K, đo p99 thật bằng load test); chấm điểm bằng 'log1p' + suy giảm thời gian + cận dưới Wilson 95% + giáng cấp tín hiệu âm + đa dạng tác giả; phân trang qua Session Snapshot ký HMAC '{uid, sid, off}' (vẫn lọc tombstone mọi trang) kèm rơi về chronological khi timeout.",
              "Use 1-Stage Heavy for all 1,000 candidates (summing component p99s directly guarantees system p99 <= 150 ms under load); assign the highest positive weights to comments and angry reactions (like 2018 MSI) to maximize engagement; and paginate Page 2+ using SQL 'OFFSET 20' against live scores without any snapshot.|||Dùng 1-Stage Heavy cho cả 1.000 ứng viên (cộng thẳng các p99 thành phần đảm bảo p99 hệ thống <= 150 ms khi có tải); đặt trọng số dương cao nhất cho bình luận và phẫn nộ (như MSI 2018) để tối đa tương tác; và phân trang Trang 2+ bằng SQL 'OFFSET 20' trên điểm sống không cần snapshot.",
              "Use 2-Stage Hybrid with Wilson 95% Upper Bound so high-uncertainty 1/1 posts outrank 218/900; cache Session Snapshots in Redis with an unauthenticated '{sid, off}' cursor (omitting 'uid' so proxies can share pages); and skip tombstone/block filtering on Page 2+ since Page 1 already filtered that session.|||Dùng phễu 2 tầng kèm cận trên Wilson 95% (Upper Bound) để bài mới 1/1 vượt 218/900; lưu Session Snapshot trong Redis bằng con trỏ '{sid, off}' bỏ 'uid' để proxy chia sẻ trang; và bỏ bước lọc tombstone/chặn ở Trang 2+ vì Trang 1 đã lọc sẵn phiên đó."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right on latency/cost math, scoring math, real-world lessons, and ranked pagination. (1) Under CampusPulse's model (28,935 peak QPS, 15M 14d-AU, fixed = 54 ms, Light = 4 us/post, Heavy = 180 us/post, Session Cache = 45%), single-thread estimates show Pure Online Heavy (2,000 posts) = 414.0 ms ($348,560 0% cache / $192,080 +cache) and 1-Stage Heavy (500 posts) = 144.0 ms ($88,080 / $49,040, jumping to 234.0 ms VIOLATION at 1,000 candidates). Splitting ranking into a cheap Light stage (500 * 4 us = 2.0 ms) + Heavy stage on Top-80 (80 * 180 us = 14.4 ms) slashes CPU/req 22.0x vs Pure Online Heavy (360.0 -> 16.4 ms), meeting the 150 ms SLO at 70.4 ms est (and staying at 85.0 ms even at 1,000 -> 150 stress!). Fairly comparing same-cache tiers, 2-Stage Hybrid costs 20.5x less at 0% cache ($17,040 vs $348,560) and 19.2x less at 45% cache ($10,000 vs $192,080; 4.9x cheaper than 1-Stage +cache $49,040, and still cheaper/fresher than Pure Offline's $21,560 with 10-min staleness and 15 Redis nodes). Crucially, summing component p99s does NOT yield system p99 — true p99 must be measured via load testing, and a >60 ms ranking timeout should degrade gracefully to chronological order. (2) Combining 'Math.log1p' (sublinear diminishing returns), gravity time decay '1/(age+2)^G' (dropping 5-day-old viral meme #1007), Edwin Wilson's 1927 95% Lower Bound (review 6.3: #1012 1/1 = 100% raw -> 20.7% < #1004 218/900 = 24.2% -> 21.5%), negative-signal demotion (hide/report), author diversity ('MAX_PER_AUTHOR=2'), and exploration slots ('[EXPLORE]') prevents both Goodhart's Law / Facebook's Jan 2018 MSI rage-bait amplification (reported in WSJ's Sep 2021 'The Facebook Files') and clickbait views (which pushed YouTube in Aug 2012 to shift from raw clicks to Watch Time). (3) Because live scores mutate between Page 1 ([1004, 1006, 1011, 1009, 1005]) and Page 2, Live Score Cursor ('score < 1.142') produced 2 duplicates (1006, 1009) and 1 skipped post (1012) in Demo 2 (and 1 dup / 2 skipped in Lab 6). Freezing the ranked ID list into a short-TTL Redis Session Snapshot and issuing an HMAC-signed '{uid, sid, off}' cursor gave 0 duplicates, 0 skips, blocked cross-user cursor reuse ('UID_MISMATCH'), and still filters soft-deleted/blocked posts during hydration in case an item was deleted while the user was reading Page 1. The most tempting wrong option is D: Wilson's LOWER bound (not Upper bound) penalizes tiny sample sizes, omitting 'uid' leaks another user's private ranked feed, and skipping hydration filtering on Page 2+ leaks posts deleted or authors blocked mid-session. Source measurements: Lesson 6.3 Demos 1-2 & Lab 6 Gate 3 (chay/sysd-6-3-xep-hang/01-uoc-luong-ngan-sach-ranking.txt, 02-pipeline-offline-online-va-session-cursor.txt, chay/sysd-6-5-lab/02-loi-giai-tham-khao.txt, 02b-kich-ban-stress.txt). Missed this question? -> Review Lesson 6.3 (/courses/system-design/learn?lessonSlug=sysd-6-3-xep-hang) and Lab 6.5 (/courses/system-design/learn?lessonSlug=sysd-6-5-lab).|||B đúng ở cả toán độ trễ/chi phí, công thức chấm điểm, bài học thực tế lẫn phân trang bảng tin có điểm. (1) Dưới mô hình CampusPulse (đỉnh 28.935 QPS, 15M 14d-AU, cố định = 54 ms, Light = 4 us/bài, Heavy = 180 us/bài, Session Cache = 45%), ước lượng đơn luồng cho Pure Online Heavy (2.000 bài) = 414,0 ms ($348.560 không cache / $192.080 +cache) và 1-Stage Heavy (500 bài) = 144,0 ms ($88.080 / $49.040, VỠ SLO lên 234,0 ms khi ứng viên tăng lên 1.000). Tách phễu thành tầng Light rẻ (500 × 4 us = 2,0 ms) + tầng Heavy cho Top-80 (80 × 180 us = 14,4 ms) cắt 22,0x CPU/req so với Pure Online Heavy (360,0 -> 16,4 ms), giữ vững SLO 150 ms ở 70,4 ms ước lượng (và vẫn đạt 85,0 ms khi stress 1.000 -> 150!). So sòng phẳng cùng mức cache, 2-Stage Hybrid rẻ hơn 20,5x ở 0% cache ($17.040 vs $348.560) và rẻ hơn 19,2x ở 45% cache ($10.000 vs $192.080; rẻ hơn 4,9x so với 1-Stage +cache $49.040, đồng thời rẻ và tươi hơn Pure Offline $21.560 trễ 10 phút tốn 15 node Redis). Nhớ rằng cộng p99 thành phần KHÔNG ra p99 tổng — p99 thật phải đo bằng load test, và khi ranking vượt timeout >60 ms phải suy giảm có chủ đích về chronological. (2) Kết hợp 'Math.log1p' (giảm lợi ích biên), suy giảm thời gian '1/(age+2)^G' (hạ meme cũ 5 ngày #1007), cận dưới khoảng tin cậy Wilson 95% của Edwin Wilson (1927 — xem lại 6.3: #1012 1/1 = 100% thô -> 20,7% < #1004 218/900 = 24,2% -> 21,5%), giáng cấp tín hiệu âm (ẩn/báo cáo), đa dạng tác giả ('MAX_PER_AUTHOR=2') và suất khám phá ('[EXPLORE]') giúp tránh Định luật Goodhart / bẫy khuếch đại phẫn nộ MSI 1/2018 của Facebook (loạt bài 'The Facebook Files' trên WSJ 9/2021) cũng như lượt click rỗng (lý do YouTube 8/2012 chuyển sang Watch Time). (3) Vì điểm sống đổi giữa Trang 1 ([1004, 1006, 1011, 1009, 1005]) và Trang 2, Live Score Cursor ('score < 1.142') gây 2 bài trùng (1006, 1009) và bỏ sót 1 bài (1012) ở Demo 2 (Lab 6: 1 trùng / 2 sót). Đóng băng danh sách ID đã chấm vào Session Snapshot Redis (TTL ngắn) và cấp con trỏ HMAC '{uid, sid, off}' đạt 0 trùng, 0 sót, chặn mượn cursor giữa user ('UID_MISMATCH'), đồng thời vẫn lọc bài xoá mềm/chặn lúc nạp thân phòng trường hợp bài bị xoá lúc user đang đọc Trang 1. Phương án dễ chọn nhầm nhất là D: phải dùng cận DƯỚI (Lower Bound, không phải Upper Bound) mới phạt mẫu nhỏ, bỏ 'uid' làm lộ feed cá nhân của người khác, và bỏ lọc lúc nạp ở Trang 2+ làm lộ bài vừa xoá/chặn giữa phiên. Nguồn số liệu: Bài 6.3 Demo 1-2 & Lab 6 Cửa 3 (chay/sysd-6-3-xep-hang/01-uoc-luong-ngan-sach-ranking.txt, 02-pipeline-offline-online-va-session-cursor.txt, chay/sysd-6-5-lab/02-loi-giai-tham-khao.txt, 02b-kich-ban-stress.txt). Sai câu này -> ôn lại Bài 6.3 (/courses/system-design/learn?lessonSlug=sysd-6-3-xep-hang) và Lab 6.5 (/courses/system-design/learn?lessonSlug=sysd-6-5-lab)."
          },
          {
            "question": "A click farm attacks post #2001 with 60 fake likes in 1 minute (mixing instant bots with dwell < 1,500 ms and sleeper bots waiting 2.1s from a shared proxy '/24' subnet), pushing spam and rage-bait above real posts. At the same time, 12 verified students on one campus Wi-Fi NAT ('/24') legitimately like a real post (exceeding 'MAX_PER_SUBNET = 3'). Review three suggestions: (1) apply 'MAX_PER_SUBNET = 3' to ALL accounts regardless of trust; (2) return HTTP 400 naming the exact dwell/subnet threshold; (3) drop the Dwell-Time Gate since sleeper bots bypass it (review 6.3: 5-layer anti-spam defense, Trust Weight). Which defense is right?|||Một trại click tấn công bài #2001 bằng 60 like ảo trong 1 phút (pha giữa bot tức thì có dwell < 1.500 ms và bot giả ngủ 2,1s chung dải proxy '/24'), đẩy bài spam và rage-bait lên trên bài thật. Cùng lúc đó, 12 sinh viên đã xác thực ngồi chung một Wi-Fi NAT giảng đường ('/24') cùng like thật một bài viết (vượt trần 'MAX_PER_SUBNET = 3'). Soát ba đề xuất: (1) áp 'MAX_PER_SUBNET = 3' cứng cho MỌI tài khoản bất kể độ tin cậy; (2) trả HTTP 400 nêu rõ đúng ngưỡng dwell/subnet bị chặn; (3) bỏ luôn cổng Dwell-Time vì bot ngủ đã vượt qua được (xem lại 6.3: phòng thủ chống spam 5 lớp, Trust Weight). Phương án phòng thủ nào đúng?",
            "options": [
              "Keep 5 layers: Trust Weight, Dwell Gate (<1,500 ms), Subnet Cap ONLY for low-trust accounts ('tw < 0.7' so verified campus NAT students have 0 false drops), Velocity Quarantine + Negative Demotion; and shadow-ignore bots with silent 200 OK instead of leaking thresholds.|||Giữ đủ 5 lớp: Trust Weight, Dwell Gate (<1.500 ms), Subnet Cap CHỈ cho tài khoản tin cậy thấp ('tw < 0,7' để sinh viên xác thực trên Wi-Fi NAT không bị loại oan), Khoá tốc độ + Giáng cấp tín hiệu âm; và bỏ qua âm thầm trả 200 OK thay vì báo lỗi lộ ngưỡng.",
              "Apply 'MAX_PER_SUBNET = 3' globally to every user including verified 'tw = 1.0' accounts so sleeper bots cannot hide behind campus IP ranges, and return HTTP 429 with the exact dwell threshold ('1500 ms') in JSON so legitimate frontends know how long to wait before sending like events.|||Áp 'MAX_PER_SUBNET = 3' đồng loạt cho mọi user kể cả tài khoản xác thực 'tw = 1,0' để bot ngủ không nấp sau dải IP trường học, và trả HTTP 429 kèm đúng ngưỡng dwell ('1500 ms') trong JSON để frontend hợp lệ biết cần chờ bao lâu trước khi gửi sự kiện like.",
              "Drop Subnet Cap and Velocity Anomaly Freeze and rely solely on raising the Dwell-Time Gate to 10,000 ms, because click farms cannot afford to keep headless browsers open for 10 seconds on a single post; handle rage-bait posts only through delayed manual moderator review queues.|||Bỏ Trần Subnet và Khoá bất thường tốc độ, chỉ cần nâng Cổng Dwell-Time lên 10.000 ms vì trại click không chịu nổi chi phí mở trình duyệt giả 10 giây cho một bài; còn bài rage-bait chỉ xử lý qua hàng đợi kiểm duyệt viên thủ công sau đó.",
              "Immediately blacklist the entire '/24' subnet for 24 hours whenever more than 3 likes arrive in 1 minute from that range, and weight comments 5x higher than likes without subtracting hide/report signals so lively campus discussions always surface to the top.|||Cấm ngay 24 giờ cả dải '/24' mỗi khi có hơn 3 lượt like trong 1 phút từ dải đó, và gán trọng số bình luận gấp 5 lần like mà không trừ tín hiệu ẩn/báo cáo để các cuộc thảo luận sôi nổi ở trường luôn nổi lên đầu."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A captures the core defense-in-depth lesson from Lesson 6.3 Demo 3 and Lab 6 Gate 3. Under naive scoring, #2001 (60 bot likes = 34 naive + 26 sleeper) took #1 (9.81) and rage-bait #2004 took #2 (9.01), burying real posts #2002/#2003. No single anti-spam layer defeats every attacker: (1) Account Trust Weight down-weights newly created/unverified bot accounts; (2) Dwell-Time Gate (< 1,500 ms) immediately strips 34/60 cheap naive bots (66/120 in Lab 6 stress) so attackers must burn far more compute/time to look human; (3) Unique-Actor Subnet Cap ('MAX_PER_SUBNET = 3') catches the 26 sleeper bots that faked 2.1s dwell time (stripping 20 of them; 48 in Lab 6 stress), BUT applying it ONLY to low-trust accounts ('tw < 0.7') is critical — in both Lesson 6.3 Demo 3 and Lab 6 Gate 3, all 12 verified FPTU students ('tw = 1.0') sharing campus Wi-Fi NAT '103.101.160.0/24' had '0/12' false drops and kept #2002 at #1 ('effPos = 92.0', Lab 6: '52.0')! (4) Layer 4 Velocity Anomaly Guard checks sudden bursts ('>= 20 events/min') combined with a low trusted-account ratio ('trustedRatio < 35%'). Here, 'effPos' is the effective positive engagement score remaining after bot filtering and trust-weighting (collapsing #2001's 60 fake likes to 'effPos = 0.62'), and #2001's '0.0%' trusted-account ratio means 0% of its 60 likes/min burst came from trusted accounts ('tw >= 0.7') — i.e., 100% low-trust — triggering 'QUARANTINED(velocity+low_trust)' ('score = 0.05'). Meanwhile Layer 5 Negative Demotion + Author Diversity pushed rage-bait #2004 down to '0.01' and decayed spam flood posts (#2005/#2006/#2007). (5) Returning explicit errors like 'dwell_ms < 1500' acts as a free oracle that lets bot authors tune their scripts in minutes; production systems silently accept the HTTP request (200 OK) and discount/quarantine the signal inside the ranking pipeline. The most tempting wrong option is B: a blanket Subnet Cap drops 9/12 real verified students behind shared university/office Wi-Fi NAT, and returning exact threshold numbers teaches click farms how to evade detection. Source measurements: Lesson 6.3 Demo 3 & Lab 6 Gate 3 (chay/sysd-6-3-xep-hang/03-chong-spam-va-click-farm.txt, chay/sysd-6-5-lab/02-loi-giai-tham-khao.txt, 02b-kich-ban-stress.txt). Missed this question? -> Review Lesson 6.3 (/courses/system-design/learn?lessonSlug=sysd-6-3-xep-hang) and Lab 6.5 (/courses/system-design/learn?lessonSlug=sysd-6-5-lab).|||A thể hiện đúng cốt lõi phòng thủ chiều sâu ở Demo 3 Bài 6.3 và Lab 6 Cửa 3. Với bộ chấm điểm ngây thơ, bài #2001 (60 bot = 34 ngây thơ + 26 giả ngủ) chiếm #1 (9,81) và rage-bait #2004 chiếm #2 (9,01), chôn hai bài thật #2002/#2003. Không có một lớp đơn lẻ nào thắng được mọi kẻ tấn công: (1) Trọng số tin cậy (Trust Weight) hạ mạnh trọng số tài khoản mới/chưa xác thực; (2) Cổng Dwell-Time (< 1.500 ms) loại ngay 34/60 bot ngây thơ (66/120 ở stress Lab 6), buộc kẻ xấu phải đốt nhiều tài nguyên/thời gian hơn; (3) Trần Subnet ('MAX_PER_SUBNET = 3') bắt gọn 26 bot giả ngủ 2,1s (loại 20 lượt; 48 lượt ở stress Lab 6), NHƯNG CHỈ áp cho tài khoản tin cậy thấp ('tw < 0,7') là ranh giới sống còn — ở cả Demo 3 Bài 6.3 lẫn Lab 6 Cửa 3, toàn bộ 12 sinh viên FPTU đã xác thực ('tw = 1,0') dùng chung Wi-Fi NAT '103.101.160.0/24' có '0/12' bị loại oan và giữ vững #2002 ở #1 ('effPos = 92,0', Lab 6: '52,0')! (4) Lớp 4 Khoá bất thường tốc độ kiểm tra đột biến ('>= 20 sự kiện/phút') kèm tỉ lệ tài khoản tin cậy thấp ('trustedRatio < 35%'). Trong đó, 'effPos' là tổng điểm tương tác dương hiệu dụng còn lại sau khi lọc bot và nhân trọng số tin cậy (bóp 60 like giả của #2001 xuống chỉ còn 'effPos = 0,62'); còn tỉ lệ tài khoản tin cậy '0,0%' của #2001 nghĩa là 0% trong 60 like/phút đến từ tài khoản tin cậy ('tw >= 0,7') — tức 100% là tài khoản tin cậy thấp — nên Lớp 4 kích hoạt cách ly 'QUARANTINED(velocity+low_trust)' ('score = 0,05'). Đồng thời Lớp 5 Giáng cấp tín hiệu âm + Đa dạng tác giả kéo bài rage-bait #2004 xuống '0,01' và hạ dần chuỗi bài xả quảng cáo (#2005/#2006/#2007). (5) Trả thông báo lỗi lộ ngưỡng như 'dwell_ms < 1500' khác nào bài kiểm tra miễn phí giúp chủ trại click chỉnh script trong vài phút; hệ production luôn trả 200 OK bình thường rồi âm thầm loại/cách ly tín hiệu trong pipeline xếp hạng. Phương án dễ chọn nhầm nhất là B: áp trần Subnet cào bằng sẽ loại oan 9/12 sinh viên thật sau Wi-Fi NAT trường học/văn phòng, còn báo rõ ngưỡng giúp trại bot né bộ lọc dễ dàng. Nguồn số liệu: Bài 6.3 Demo 3 & Lab 6 Cửa 3 (chay/sysd-6-3-xep-hang/03-chong-spam-va-click-farm.txt, chay/sysd-6-5-lab/02-loi-giai-tham-khao.txt, 02b-kich-ban-stress.txt). Sai câu này -> ôn lại Bài 6.3 (/courses/system-design/learn?lessonSlug=sysd-6-3-xep-hang) và Lab 6.5 (/courses/system-design/learn?lessonSlug=sysd-6-5-lab)."
          },
          {
            "question": "CampusPulse generates 120M raw notification events/day across In-App, Push, Email, and SMS. Four bugs surface: (1) naive fan-out across all channels explodes costs (especially SMS) and spams online users; (2) millions of overnight Quiet-Hours alerts (22:00-07:00) all flush at 07:00:00, and timezones are stored as fixed UTC offsets; (3) a worker crashes AFTER inserting a permanent dedup row but BEFORE calling SMTP, dropping an OTP — while raw OTPs leak into audit logs and Push payloads; (4) 'u_minh' unsubscribes from marketing while 'u_bounced' hits a permanent '550 5.1.1' hard bounce (review 6.4: coalescing, IANA jitter, Lease Dedup, scoped suppression). Which design fixes ALL four?|||CampusPulse phát sinh 120 triệu sự kiện thông báo thô/ngày trên 4 kênh In-App, Push, Email và SMS. Bốn lỗi cùng xuất hiện: (1) bắn ngây thơ ra đủ 4 kênh làm nổ chi phí (nhất là SMS) và làm phiền người đang online; (2) hàng triệu thông báo hoãn qua Giờ yên lặng (22:00–07:00) cùng xả lúc 07:00:00, còn múi giờ lưu bằng độ lệch UTC cố định; (3) worker sập SAU khi ghi dòng khử trùng vĩnh viễn nhưng TRƯỚC khi gọi SMTP làm mất OTP — trong khi mã OTP thô bị lưu vào bảng audit và payload Push; (4) 'u_minh' huỷ đăng ký thư tiếp thị còn 'u_bounced' dính hard bounce vĩnh viễn '550 5.1.1' (xem lại 6.4: gom lô, jitter IANA, Lease Dedup, chặn phân phạm vi). Thiết kế nào sửa đúng CẢ bốn?",
            "options": [
              "Use a permanent 'INSERT ON CONFLICT DO NOTHING' before calling SMTP (no lease needed so retries never double-send); store fixed UTC offsets because Vietnam has no DST; and apply one global email suppression flag so unsubscribing from marketing also silences P1 booking emails and hard-bounced accounts equally.|||Dùng 'INSERT ON CONFLICT DO NOTHING' vĩnh viễn trước khi gọi SMTP (không cần lease để retry không bao giờ gửi đôi); lưu offset UTC cố định vì Việt Nam không có DST; và dùng một cờ chặn email toàn cục để huỷ thư tiếp thị cũng tắt luôn email đặt phòng P1 giống tài khoản hard bounce.",
              "Flush all deferred notifications at 07:00:00 sharp so users get instant morning digests with zero jitter delay; defer P0 security OTPs until 07:00 during Quiet Hours to respect user sleep; and put the 6-digit OTP directly in Push text and 'notification_deliveries' so support engineers can debug failed codes.|||Xả toàn bộ tin hoãn đúng 07:00:00 để người dùng nhận bản tin sáng tức thì không trễ jitter; hoãn cả OTP bảo mật P0 tới 07:00 trong Giờ yên lặng để tôn trọng giấc ngủ; và ghi thẳng mã OTP 6 số lên Push cùng 'notification_deliveries' để kỹ sư hỗ trợ dễ kiểm tra mã lỗi.",
              "Put 'UNIQUE(dedup_key)' directly on the monthly partitioned 'notification_deliveries' table without 'created_at'; broadcast per-user preferences and Quiet Hours through FCM Topics for O(1) fan-out; and keep SMS enabled for all P1 and P2 social alerts so urgent messages never miss offline phones.|||Đặt 'UNIQUE(dedup_key)' trực tiếp trên bảng 'notification_deliveries' phân vùng theo tháng mà không kèm 'created_at'; phát thông báo có tuỳ chọn cá nhân và Giờ yên lặng qua FCM Topics để đạt O(1); và giữ bật SMS cho mọi cảnh báo P1/P2 để tin gấp không lỡ điện thoại mất mạng.",
              "Coalesce bursts + suppress online P2 Push + restrict SMS to P0 fallback; store real IANA timezones + deterministic wake-up jitter (P0 bypasses Quiet Hours); use stateful Lease Dedup ('QUEUED+lease -> SENT', zero raw OTPs in audit/Push); and scope 'email_suppression' ('MARKETING' keeps P1; 'ALL' blocks P1 email).|||Gom lô sự kiện + chặn Push P2 khi online + giới hạn SMS làm dự phòng P0; lưu tên múi giờ IANA thật + jitter thức dậy tất định (P0 vượt Giờ yên lặng); dùng Lease Dedup trạng thái ('QUEUED+lease -> SENT', 0 OTP thô trong audit/Push); và phân phạm vi 'email_suppression' ('MARKETING' giữ P1; 'ALL' chặn email P1)."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D resolves every cost, reliability, timezone, and security requirement from Lesson 6.4 Demos 1-2 and Lab 6 Gate 4. (1) Naive fan-out of 120M raw events/day (10M DAU) produced 284.58M deliveries/day ($155,340/mo core + $4,698,000/mo SMS = $4,853,340/mo). Coalescing social bursts anchored to the first event (12 -> 1 push = -91.7%; late #13 upserts the existing inbox row with 0 new Push), suppressing P2 Push/Email while online ('ACTIVE_IN_APP_CROSS_SUPPRESS'), honoring marketing opt-outs, and reserving SMS (~450x costlier than email) for ~10% P0 fallback cut total deliveries 74.7% (284.58M -> 72.05M/day), core cost 5.5x ($155,340 -> $28,102/mo), and total cost with SMS 25.5x ($4,853,340 -> $190,102/mo). (2) Dumping 3,467,520 deferred overnight alerts in 10s at 07:00:00 spikes traffic 945x (346,752 vs 367 msg/s avg). Storing real IANA timezone names ('Asia/Ho_Chi_Minh', 'America/New_York', using DST-safe wall-clock libraries like Temporal/'luxon' for the 2 DST transition nights/year) + deterministic jitter over 1,800s ('u_lan' deferred to '07:18:23') tames the 07:00 AM Thundering Herd 180x (346,752 -> 1,926 msg/s; 360x at 3,600s), while P0 security OTP always bypasses Quiet Hours. (3) A permanent dedup insert before SMTP permanently LOSES the OTP if the worker dies mid-flight! Stateful Lease Dedup ('QUEUED' + 'lease_until_ms' in an unpartitioned 'delivery_dedup_locks' table, transitioning to 'SENT' after 200 OK) reclaimed 1 expired lease ('evt_otp_901:email') while blocking 3 post-'SENT' replays (acknowledging at-least-once semantics at external provider boundaries). Security: OTP codes go only via Email/SMS, Push/In-App receive neutral notices ('otp_notice_neutral_v1'), and 'notification_deliveries' stores only 'template_id' + 'payload_hash' (0 rows leak raw OTP; on iOS PII uses 'mutable-content' + NSE). (4) Scoped 'email_suppression' distinguishes 'MARKETING' ('u_minh' stops P3 weekly digest yet STILL receives P1 booking emails!) from 'ALL' ('u_bounced' with permanent '550 5.1.1' hard bounce blocks P1 Email while In-App stays 'SENT'). The most tempting wrong option is C: PostgreSQL FORBIDS a 'UNIQUE(dedup_key)' index on a partitioned table unless it includes the partition key ('created_at') — which is why Lesson 6.4 separates an unpartitioned 'delivery_dedup_locks' table with 24-72h TTL — and FCM Topics bypass per-user preferences and Quiet Hours. Source measurements: Lesson 6.4 Demos 1-2 & Lab 6 Gate 4 (chay/sysd-6-4-thong-bao/01-uoc-luong-va-chi-phi-thong-bao.txt, 02-tuy-chon-khu-trung-gio-yen-lang.txt, chay/sysd-6-5-lab/02-loi-giai-tham-khao.txt). Missed this question? -> Review Lesson 6.4 (/courses/system-design/learn?lessonSlug=sysd-6-4-thong-bao) and Lab 6.5 (/courses/system-design/learn?lessonSlug=sysd-6-5-lab).|||D giải quyết trọn vẹn mọi yêu cầu chi phí, độ tin cậy, múi giờ và bảo mật ở Demo 1-2 Bài 6.4 và Lab 6 Cửa 4. (1) Bắn ngây thơ 120 triệu sự kiện/ngày (10M DAU) tạo 284,58 triệu lượt giao/ngày ($155.340/tháng lõi + $4.698.000/tháng SMS = $4.853.340/tháng). Gom lô theo cửa sổ neo sự kiện đầu (12 -> 1 push = -91,7%; like #13 đến muộn upsert dòng inbox cũ với 0 Push mới), chặn Push/Email P2 khi đang online ('ACTIVE_IN_APP_CROSS_SUPPRESS'), tôn trọng opt-out tiếp thị và chỉ giữ SMS (đắt gấp ~450x email) làm dự phòng ~10% P0 đã cắt 74,7% tổng lượt giao (284,58M -> 72,05M/ngày), rẻ hơn 5,5x chi phí lõi ($155.340 -> $28.102/tháng) và 25,5x chi phí có SMS ($4.853.340 -> $190.102/tháng). (2) Xả 3.467.520 tin hoãn trong 10s lúc 07:00:00 làm lưu lượng vọt 945x (346.752 vs 367 msg/s TB). Lưu tên múi giờ IANA thật ('Asia/Ho_Chi_Minh', 'America/New_York', dùng thư viện đồng hồ treo tường chuẩn DST như Temporal/'luxon' cho 2 đêm đổi giờ/năm) + rải jitter tất định trong 1.800s ('u_lan' hoãn tới '07:18:23') hạ bão 07:00 sáng 180x (346.752 -> 1.926 msg/s; 360x ở 3.600s), trong khi OTP bảo mật P0 luôn vượt Giờ yên lặng. (3) Ghi dedup vĩnh viễn trước khi gọi SMTP sẽ LÀM MẤT vĩnh viễn OTP nếu worker chết giữa chừng! Lease Dedup trạng thái ('QUEUED' + 'lease_until_ms' trên bảng không phân vùng 'delivery_dedup_locks', đổi sang 'SENT' sau 200 OK) đã thu hồi 1 lease hết hạn ('evt_otp_901:email') đồng thời chặn 3 bản replay sau 'SENT' (nhìn thẳng biên nhà cung cấp ngoài là at-least-once). Về bảo mật: mã OTP chỉ qua Email/SMS, Push/In-App nhận tin trung tính ('otp_notice_neutral_v1'), và 'notification_deliveries' chỉ lưu 'template_id' + 'payload_hash' (0 dòng lộ OTP thô; trên iOS PII dùng 'mutable-content' + NSE). (4) 'email_suppression' phân phạm vi tách 'MARKETING' ('u_minh' dừng bản tin tuần P3 nhưng VẪN nhận email đặt phòng P1!) khỏi 'ALL' ('u_bounced' bị hard bounce '550 5.1.1' chặn Email P1 trong khi In-App vẫn 'SENT'). Phương án dễ chọn nhầm nhất là C: PostgreSQL CẤM tạo 'UNIQUE(dedup_key)' trên bảng phân vùng nếu thiếu khoá phân vùng ('created_at') — đó là lý do Bài 6.4 tách bảng không phân vùng 'delivery_dedup_locks' có TTL 24–72h — và FCM Topics bỏ qua hoàn toàn tuỳ chọn cá nhân lẫn Giờ yên lặng. Nguồn số liệu: Bài 6.4 Demo 1-2 & Lab 6 Cửa 4 (chay/sysd-6-4-thong-bao/01-uoc-luong-va-chi-phi-thong-bao.txt, 02-tuy-chon-khu-trung-gio-yen-lang.txt, chay/sysd-6-5-lab/02-loi-giai-tham-khao.txt). Sai câu này -> ôn lại Bài 6.4 (/courses/system-design/learn?lessonSlug=sysd-6-4-thong-bao) và Lab 6.5 (/courses/system-design/learn?lessonSlug=sysd-6-5-lab)."
          },
          {
            "question": "During a 2,000-email marketing blast (400 ms SMTP vs 5 ms Push mock), a single FIFO queue delays P0 OTPs past their 180 s expiry, and even a single Channel Bulkhead still forces P0 Email to wait behind in-flight marketing SMTP calls. Meanwhile, Push workers encounter APNs '410 Unregistered'/'400 BadDeviceToken', FCM v1 '404 UNREGISTERED', FCM v1 '400 INVALID_ARGUMENT', and transient '429'/'503' errors — and dev/test once leaked real emails to fake addresses (cuongthai.com 10/10/2026 incident) (review 6.4: Channel Bulkheads, WRR, Little's Law, APNs/FCM error rules). Which operations design is right?|||Trong một đợt bắn 2.000 email tiếp thị (SMTP chậm 400 ms so với Push giả lập 5 ms), 1 hàng đợi FIFO chung đẩy OTP P0 trễ vượt hạn 180 giây, và ngay cả Channel Bulkhead đơn vẫn bắt P0 Email chờ sau các lệnh SMTP tiếp thị đang chạy dở. Đồng thời worker Push gặp APNs '410 Unregistered'/'400 BadDeviceToken', FCM v1 '404 UNREGISTERED', FCM v1 '400 INVALID_ARGUMENT' và lỗi tạm '429'/'503' — còn dev/test từng bắn nhầm email thật tới địa chỉ giả (sự cố 10/10/2026 của cuongthai.com) (xem lại 6.4: Channel Bulkhead, WRR, Định luật Little, phân loại lỗi APNs/FCM). Thiết kế vận hành nào đúng?",
            "options": [
              "Use Single Bulkhead because priority queues automatically preempt in-flight 400 ms SMTP jobs so P0 Email gets 0 ms wait; mass-revoke device tokens on EVERY raw HTTP 400 including all FCM v1 '400 INVALID_ARGUMENT' responses; and share one sending domain for OTP and bulk marketing to warm IP reputation.|||Dùng Bulkhead đơn vì hàng đợi ưu tiên tự ngắt job SMTP 400 ms đang chạy nên P0 Email chờ 0 ms; thu hồi hàng loạt token ở MỌI mã HTTP 400 trần kể cả mọi phản hồi FCM v1 '400 INVALID_ARGUMENT'; và dùng chung một tên miền gửi cho cả OTP lẫn tiếp thị để làm ấm uy tín IP.",
              "Keep Strict Priority on one shared worker pool because it isolates slow SMTP from fast Push without starving P2/P3 queues; retry APNs '410' and FCM '404' up to 5 times with backoff in case the user's phone reconnects; and rely on a warning in README so local dev/test never touches real SMTP credentials.|||Giữ Strict Priority trên 1 pool worker dùng chung vì nó cô lập được SMTP chậm khỏi Push mà không bỏ đói P2/P3; thử lại APNs '410' và FCM '404' tới 5 lần kèm backoff phòng điện thoại kết nối lại; và dùng cảnh báo trong README để dev/test cục bộ không chạm khoá SMTP thật.",
              "Use Channel Bulkheads + dedicated P0 Email pool (Little's Law) + WRR; revoke on APNs '410'/'400 BadDeviceToken' & FCM '404', inspect 'BadRequest.fieldViolations' on FCM '400 INVALID_ARGUMENT' (revoke 'message.token'; DLQ + 'ACTIVE' for 'payload'/'data'/'ttl'), retry '429'/'503' via 'Retry-After'; split domains & enforce non-prod sandboxes.|||Dùng Channel Bulkhead + Pool P0 Email riêng (Định luật Little) + WRR; thu hồi APNs '410'/'400 BadDeviceToken' & FCM '404', đọc 'BadRequest.fieldViolations' cho FCM '400 INVALID_ARGUMENT' (thu hồi 'message.token'; DLQ + 'ACTIVE' cho 'payload'/'data'/'ttl'), retry '429'/'503' theo 'Retry-After'; tách tên miền & hộp cát ngoài prod.",
              "Run a single FIFO queue with high concurrency on the same 6 GB VPS so bulk marketing drains before OTP expires; treat SMTP '550 5.7.1' policy/spam rejections identically to permanent '550 5.1.1' bounces ('scope = ALL') so OTPs stop too; and store production SMTP keys in '.env.local' for realistic local integration testing.|||Chạy một hàng đợi FIFO duy nhất với độ đồng thời cao trên chính VPS 6 GB để thư tiếp thị xả xong trước khi OTP hết hạn; xếp lỗi chính sách/spam SMTP '550 5.7.1' chung nhóm với hard bounce '550 5.1.1' ('scope = ALL') để dừng cả OTP; và lưu khoá SMTP production trong '.env.local' để test tích hợp sát thực tế."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C gets every queue-isolation, provider-error, deliverability, and operational-safety rule right. (1) Across 8 workers in Lesson 6.4 Demo 3 & Lab 6 Gate 4 (2,000 P3 emails at 400 ms SMTP vs 5 ms Push mock; stress: 5,000 emails at 600 ms): Single FIFO made P0 Push & Email wait 100,575 ms (~100.6s; stress 377.6s / Lab 6 374.95s, blowing past the 180s OTP expiry); Strict Priority on a shared pool delayed P0 Push 365 ms, P0 Email 350 ms, and starved P2 Push 4,315 ms. Even inside a Channel Bulkhead (5E+3P), an Email worker already midway through a 400 ms P3 SMTP call CANNOT be preempted — so P0 Email STILL waited 350 ms (750 ms total; 550 ms at 600 ms SMTP). Adding a dedicated P0 Email worker pool (3 P0E + 3 P1-P3E + 2 Push) drove BOTH P0 Push (0/5 ms) and P0 Email (0/400 ms) to 0 ms queue wait while WRR (Weighted Round-Robin — review 6.4) kept P3 moving without starvation; and as Exercise 3 of Lesson 6.4 proved via Little's Law (L = lambda * W — review 1.2 & 6.4), if SMTP slows to 600 ms and P0 burst exceeds 3 workers' throughput, even the 3-worker P0 pool saturates (1,200/1,800 ms) and must be sized to 4+ workers. (2) Provider error semantics differ sharply: APNs '410 Unregistered' / '400 BadDeviceToken' and FCM HTTP v1 '404 UNREGISTERED' mean the token is dead -> revoke immediately (0 retries; 'REVOKED=3'). For FCM HTTP v1 '400 INVALID_ARGUMENT', NEVER mass-revoke tokens based on raw HTTP 400 alone, because FCM returns 'INVALID_ARGUMENT' for BOTH malformed registration tokens and bad message arguments! Always inspect 'BadRequest.fieldViolations' in the error body: if the violating field is 'message.token', revoke the token; if the violating field is 'payload', 'data', or 'ttl' (such as 'payload_too_large' in Demo 3), route the job to DLQ for inspection while KEEPING the token 'ACTIVE' (otherwise one buggy release wipes out millions of healthy tokens!). Transient '429'/'503' retry respecting 'Retry-After' with exponential backoff + jitter, falling back to DLQ after max attempts ('ACTIVE=4, REVOKED=3, DLQ=2'). (3) For email deliverability (SPF/DKIM/DMARC), isolate transactional subdomains ('notify.*') from bulk marketing ('news.*') so marketing spam complaints never kill OTP inbox placement, and NEVER map '550 5.7.1' policy/spam blocks to permanent 'ALL'-scope suppression (unlike '550 5.1.1' nonexistent mailbox). Finally, cuongthai.com's real 10/10/2026 incident (dev/test using real R2/email credentials polluted production R2 with 98 files and sent real bounce-generating reports to fake addresses) proves that README warnings fail: non-prod MUST enforce an automatic email/storage sandbox sink and keep scheduled background jobs OFF by default. The most tempting wrong option is A: priority queues are non-preemptive (leaving 350 ms wait on single bulkhead), mass-revoking tokens on raw HTTP 400 without checking 'BadRequest.fieldViolations' destroys healthy subscriptions on a payload/data/ttl bug, and sharing one domain lets marketing ruin OTP deliverability. Source measurements: Lesson 6.4 Demo 3 & Lab 6 Gate 4 (chay/sysd-6-4-thong-bao/03-hang-doi-uu-tien-va-co-lap-kenh.txt, chay/sysd-6-5-lab/02-loi-giai-tham-khao.txt, 02b-kich-ban-stress.txt; cuongthai.com 10/10/2026 incident in ngu-canh/TINH-HUONG-THAT.md). Missed this question? -> Review Lesson 6.4 (/courses/system-design/learn?lessonSlug=sysd-6-4-thong-bao) and Lab 6.5 (/courses/system-design/learn?lessonSlug=sysd-6-5-lab).|||C nắm chuẩn từng nguyên tắc cô lập hàng đợi, phân loại lỗi nhà cung cấp, khả năng vào hộp thư và an toàn vận hành. (1) Trên 8 worker ở Demo 3 Bài 6.4 & Lab 6 Cửa 4 (2.000 email P3 ở 400 ms SMTP vs 5 ms Push giả lập; stress: 5.000 email ở 600 ms): 1 FIFO chung khiến P0 Push & Email chờ 100.575 ms (~100,6s; stress 377,6s / Lab 6 374,95s, vượt đứt hạn 180s OTP); Strict Priority chung pool làm P0 Push chờ 365 ms, P0 Email chờ 350 ms và bỏ đói P2 Push 4.315 ms. Ngay cả trong Channel Bulkhead đơn (5E+3P), một worker Email đang chạy dở lệnh SMTP 400 ms cho P3 KHÔNG THỂ bị ngắt ngang — nên P0 Email VẪN chờ 350 ms (750 ms tổng; 550 ms khi SMTP chậm 600 ms). Dành riêng Pool P0 Email (3 P0E + 3 P1–P3E + 2 Push) đưa CẢ P0 Push (0/5 ms) lẫn P0 Email (0/400 ms) về 0 ms chờ hàng đợi trong khi WRR (Weighted Round-Robin — xem lại 6.4) giữ P3 không bị bỏ đói; và như Bài tập 3 Bài 6.4 chứng minh bằng Định luật Little (L = lambda × W — xem lại 1.2 & 6.4), khi SMTP chậm 600 ms mà đỉnh P0 vượt sức 3 worker, chính pool P0 cũng bão hoà (1.200/1.800 ms) nên phải định cỡ lên 4+ worker. (2) Ngữ nghĩa lỗi khác hẳn giữa các hãng: APNs '410 Unregistered' / '400 BadDeviceToken' và FCM HTTP v1 '404 UNREGISTERED' nghĩa là token đã chết -> thu hồi ngay (0 retry; 'REVOKED=3'). Riêng FCM HTTP v1 '400 INVALID_ARGUMENT', ĐỪNG thu hồi hàng loạt theo mã 400 trần, vì FCM trả 'INVALID_ARGUMENT' cho CẢ registration token sai định dạng lẫn tham số thông điệp không hợp lệ! Phải đọc 'BadRequest.fieldViolations' trong body lỗi: nếu trường lỗi là 'message.token' thì thu hồi token; nếu trường lỗi là 'payload', 'data' hoặc 'ttl' (như 'payload_too_large' ở Demo 3) thì đưa job sang DLQ để soi lỗi và GIỮ token 'ACTIVE' (nếu thu hồi mù theo mã 400 trần, một bản deploy lỗi payload sẽ xoá trắng hàng triệu token sống!). Lỗi tạm '429'/'503' thử lại theo 'Retry-After' kèm backoff mũ + jitter rồi đẩy DLQ nếu cạn lượt ('ACTIVE=4, REVOKED=3, DLQ=2'). (3) Về hạ tầng email (SPF/DKIM/DMARC), tách tên miền con giao dịch ('notify.*') khỏi tiếp thị ('news.*') để khiếu nại spam tiếp thị không giết chết OTP, và KHÔNG bao giờ gán lỗi chính sách '550 5.7.1' vào chặn vĩnh viễn phạm vi 'ALL' (khác hẳn '550 5.1.1' hộp thư không tồn tại). Cuối cùng, sự cố thật ngày 10/10/2026 của cuongthai.com (dev/test dùng khoá thật làm rác 98 tệp R2 production và bắn hàng chục email thật bị trả về tới địa chỉ giả) chứng minh cảnh báo bằng chữ trong README không đủ: ngoài production BẮT BUỘC tự bật hộp cát email/lưu trữ và mặc định TẮT job nền theo lịch. Phương án dễ chọn nhầm nhất là A: hàng đợi ưu tiên không ngắt job đang chạy (Bulkhead đơn vẫn chờ 350 ms), thu hồi hàng loạt theo mã HTTP 400 trần mà không đọc 'BadRequest.fieldViolations' sẽ phá huỷ hàng loạt thiết bị hợp lệ khi lỗi payload/data/ttl, và dùng chung tên miền làm tiếp thị kéo sập uy tín OTP. Nguồn số liệu: Bài 6.4 Demo 3 & Lab 6 Cửa 4 (chay/sysd-6-4-thong-bao/03-hang-doi-uu-tien-va-co-lap-kenh.txt, chay/sysd-6-5-lab/02-loi-giai-tham-khao.txt, 02b-kich-ban-stress.txt; sự cố 10/10/2026 của cuongthai.com trong ngu-canh/TINH-HUONG-THAT.md). Sai câu này -> ôn lại Bài 6.4 (/courses/system-design/learn?lessonSlug=sysd-6-4-thong-bao) và Lab 6.5 (/courses/system-design/learn?lessonSlug=sysd-6-5-lab)."
          }
        ]
      },
    },
  ],
};
