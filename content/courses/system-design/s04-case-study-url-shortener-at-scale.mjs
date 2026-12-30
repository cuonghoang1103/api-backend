/**
 * system-design — Chapter 4 — Case study: URL shortener at scale / Chương 4 — Case study: rút gọn link ở quy mô lớn
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-system-design/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-06T11:44. GIỮ slug + title chương (seeder neo bằng chúng).
 */
import G04_1 from './giang/sysd-04-1.mjs';
import G04_2 from './giang/sysd-04-2.mjs';
import G04_3 from './giang/sysd-04-3.mjs';
import G04_4 from './giang/sysd-04-4.mjs';
import G04_5 from './giang/sysd-04-5.mjs';

export default {
  title: "Chapter 4 — Case study: URL shortener at scale|||Chương 4 — Case study: rút gọn link ở quy mô lớn",
  description: "Nếu đã học api-design Ch11.2: bản phỏng vấn — ở đây là bản chạy thật với thống kê click và chống lạm dụng.",
  lessons: [
    {
      title: "4.1 — Requirements, estimates and API|||4.1 — Yêu cầu, ước lượng và API",
      slug: "sysd-4-1-yeu-cau-uoc-luong",
      type: "LESSON",
      isFreePreview: true,
      description: "Khởi động case study rút gọn link ở quy mô chạy thật: phân rã yêu cầu chức năng/phi chức năng và SLO, tính bằng mã QPS đọc/ghi 100:1, dung lượng 5 năm, RAM cache 80/20 và chi phí theo 3 quy mô; thiết kế hợp đồng API & lược đồ PostgreSQL chống tạo trùng (Idempotency-Key), chuẩn hoá alias, hết hạn lười kèm bia mộ (tombstone) chống chiếm QR, và mô phỏng 50.000 lượt bấm để đo hệ quả thật của 301 vs 302 vs 307 lên thống kê.",
      content: `
${G04_1}
<div class="ml-en">
<span class="eyebrow">Chapter 4 · Lesson 4.1 · Case study: URL shortener at scale</span>
<h2>Requirements, estimates and API for a production URL shortener</h2>
<p class="lead">A URL shortener looks deceptively simple — a two-column lookup table mapping a short code to a long URL. Yet the moment you move from a 45-minute interview sketch to a live system handling <strong>100 million new links/month</strong> and <strong>10 billion redirects/month</strong> (a <strong>100:1 read-to-write ratio</strong>), the seemingly small choices on Day 1 become irreversible production constraints: how custom aliases collide across casing, why reusing an expired code hijacks printed QR codes, and how picking <code>301</code> instead of <code>302</code> silently erases most of your click analytics. By the end of this lesson, you will build a runnable capacity &amp; cost sheet in Node.js, design a production REST contract and PostgreSQL schema with idempotency, lazy expiration, and tombstones, and quantify the exact impact of <code>301</code> vs <code>302</code> vs <code>307</code> across 50,000 simulated clicks.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/api-design/learn?lessonSlug=api-11-2-rut-gon-link">API &amp; System Design — 11.2 Interview: URL shortener (1)</a> and <a href="/courses/api-design/learn?lessonSlug=api-11-2-chuyen-huong">11.3 Interview: URL shortener (2)</a>: you already practiced the 45-minute interview script for a university club shortener, basic REST endpoints (<code>POST /v1/links</code>, <code>GET /{code}</code>), 1M random-code collisions, and a 10-click Chromium proof that <code>301</code> caches redirects. This chapter does <strong>not</strong> repeat those interview drills — instead, we design <strong>LinkScale</strong> (a production shortener supporting branded domains like <code>go.labflow.edu.vn</code>) down to capacity math, multi-tier cost models, PostgreSQL schema constraints, tombstone lifecycles, optimistic locking, security threats, and multi-layer cache telemetry.</p></div>

<h3>1. From interview sketch to production requirements &amp; SLOs</h3>

<p>In an interview, saying "read-heavy, add Redis, return 302" earns a nod. In production, vague requirements turn into midnight pages. Before drawing a single box — applying the checklist from <a href="/courses/system-design/learn?lessonSlug=sysd-0-2-yeu-cau">Lesson 0.2</a> and <a href="/courses/system-design/learn?lessonSlug=sysd-1-4-slo-budget">Lesson 1.4</a> — you lock down <strong>functional requirements</strong>, <strong>non-functional SLOs</strong>, and <strong>explicit non-goals</strong>.</p>

<p><strong>Everyday analogy:</strong> Think of a URL shortener as a <strong>citywide courier routing desk</strong>. Writing a new link is like registering a new forwarding address at the front desk (happens occasionally, needs careful ID verification and paperwork). Clicking a short link is like millions of letters flying through the sorting belt every hour (happens <strong>100× more often</strong>, must take milliseconds, and even a 1% error means lost deliveries). If the front desk reuses an old PO Box number a week after a business closes, bank statements for the old business silently land in a stranger&#39;s mailbox!</p>

<table>
  <thead>
    <tr>
      <th>Dimension</th>
      <th>45-minute interview baseline</th>
      <th>Production system design (LinkScale in Ch. 4)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Scale &amp; skew</strong></td>
      <td>Rough 100:1 read/write; uniform average QPS.</td>
      <td>100M writes/mo, 10B reads/mo (100:1) + <strong>10× viral campaign bursts</strong> + Pareto 80/20 hot links (<a href="/courses/system-design/learn?lessonSlug=sysd-4-3-doc-nhanh">Lesson 4.3</a>).</td>
    </tr>
    <tr>
      <td><strong>Custom aliases</strong></td>
      <td>"Check reserved words and unique index."</td>
      <td>Separate namespaces: case-sensitive Base62 random codes (<code>links.code</code>) vs case-insensitive custom aliases (<code>custom_aliases.code_lower</code>), Unicode/homograph guard, separate short domain from main app domain.</td>
    </tr>
    <tr>
      <td><strong>Expiration &amp; deletion</strong></td>
      <td>"Set <code>expires_at</code>, return 410."</td>
      <td><strong>Lazy check on read</strong> (zero stale window before cron) + active background sweep + <strong>tombstone retention</strong> so expired QR/poster aliases can never be hijacked.</td>
    </tr>
    <tr>
      <td><strong>Write reliability</strong></td>
      <td>Single <code>POST /v1/links</code> happy path.</td>
      <td><code>Idempotency-Key</code> to prevent duplicate codes on mobile retries + <code>ETag</code>/<code>If-Match</code> optimistic locking on <code>PATCH</code> edits.</td>
    </tr>
    <tr>
      <td><strong>301 vs 302</strong></td>
      <td>"Use 302 to count clicks."</td>
      <td>Per-link redirect policy (<code>302 + private, no-store</code> vs <code>301</code> vs short-TTL edge cache), quantified against origin QPS, egress cost, attribution loss, and broken-link recovery.</td>
    </tr>
    <tr>
      <td><strong>Abuse &amp; operations</strong></td>
      <td>Mention blocklist briefly.</td>
      <td>Instant kill-switch (<code>451</code>/<code>410</code>), SSRF/loop/credential URL blocking, isolated domain cookies, cost tiers from 1 VPS to global scale.</td>
    </tr>
  </tbody>
</table>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Functional (Core)</span><span class="lz-v">Create random short code or custom alias; redirect <code>GET /{code}</code>; optional TTL expiration; edit destination URL (only for <code>302</code> links); soft-delete / abuse disable; click analytics summary per link.</span></div>
  <div class="lz-layer"><span class="lz-k">Read SLO (Hot path)</span><span class="lz-v">Availability <strong>99.99%</strong> (only <strong>4.32 minutes/month</strong> error budget per Google SRE Book); redirect latency <strong>p95 &lt; 25 ms</strong>, <strong>p99 &lt; 60 ms</strong> from edge/origin.</span></div>
  <div class="lz-layer"><span class="lz-k">Write SLO (Control path)</span><span class="lz-v">Availability <strong>99.9%</strong> (<strong>43.2 minutes/month</strong> budget); create/update latency <strong>p95 &lt; 150 ms</strong>. Links stay readable even if the write API degrades!</span></div>
  <div class="lz-layer"><span class="lz-k">Durability &amp; Consistency</span><span class="lz-v">Link creation is <strong>strongly consistent</strong> (once <code>201 Created</code> returns, the code immediately resolves). Click counters are <strong>eventually consistent</strong> (delayed seconds to minutes — <a href="/courses/system-design/learn?lessonSlug=sysd-4-4-thong-ke-chong-lam-dung">Lesson 4.4</a>).</span></div>
  <div class="lz-layer"><span class="lz-k">Explicit Non-Goals (v1)</span><span class="lz-v">No real-time A/B traffic splitting by geo/device, no in-house screenshot preview fetcher (avoids SSRF surface — <a href="/courses/web-security/learn?lessonSlug=sec-6-1-ssrf">Web Security 6.1</a>), no instant reuse of deleted custom aliases.</span></div>
</div>

<h3>2. Capacity &amp; cost math: what a 100:1 read/write ratio really implies</h3>

<p>Never guess whether you need sharding, Redis Cluster, or Cloudflare Workers — compute the numbers first (<a href="/courses/system-design/learn?lessonSlug=sysd-1-1-uoc-luong">Lesson 1.1</a> and <a href="/courses/system-design/learn?lessonSlug=sysd-1-3-chi-phi">Lesson 1.3</a>). Suppose our target system <strong>LinkScale</strong> creates <strong>100,000,000 new links per month</strong> with a <strong>100:1 read-to-write ratio</strong> (10 billion redirects/month), a <strong>10× peak burst multiplier</strong> during product launches or social viral waves, and a <strong>5-year retention horizon</strong>.</p>

<p>Notice what makes a URL shortener unique compared to video streaming or chat: each row is tiny (<strong>~500 bytes</strong> including PostgreSQL 24-byte tuple header, 8-byte ID, 10-byte code, ~120-byte average URL, owner/timestamps/status), and each HTTP <code>302</code> response has almost no body — just <strong>~450 bytes</strong> of headers! Let us run our estimation calculator (<code>chay/sysd-4-1-yeu-cau-uoc-luong/01-uoc-luong-tai-chi-phi.mjs</code>) so every single assumption is explicit and editable via environment variables:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-4-1-yeu-cau-uoc-luong/01-uoc-luong-tai-chi-phi.mjs (core estimation logic)</span>
<span class="tok-comment">// Override assumptions: WRITES_PER_MONTH=200000000 READ_WRITE_RATIO=200 PEAK_MULTIPLIER=15 node chay/sysd-4-1-yeu-cau-uoc-luong/01-uoc-luong-tai-chi-phi.mjs</span>
function estimateScale(name, writesPerMonth, rwRatio, peakMult) {
  const readsPerMonth = writesPerMonth * rwRatio;
  const writeQpsAvg = writesPerMonth / SECONDS_PER_MONTH;     <span class="tok-comment">// 30 * 24 * 3600 = 2,592,000 s</span>
  const writeQpsPeak = writeQpsAvg * peakMult;
  const readQpsAvg = readsPerMonth / SECONDS_PER_MONTH;
  const readQpsPeak = readQpsAvg * peakMult;

  const totalLinks = writesPerMonth * 12 * YEARS;             <span class="tok-comment">// 5-year horizon</span>
  const rawTableBytes = totalLinks * ROW_BYTES;               <span class="tok-comment">// ~500 B/row incl. PG header</span>
  const indexBytes = rawTableBytes * INDEX_OVERHEAD_RATIO;    <span class="tok-comment">// +65% for B-tree indexes</span>
  const totalDiskBytes = (rawTableBytes + indexBytes) * REPLICATION_FACTOR;

  <span class="tok-comment">// 80/20 Pareto rule: AUTHOR ASSUMPTION = ~5 clicks/active link/day (RAM scales inversely: 2 clicks/day -&gt; 2.5x RAM)</span>
  const dailyUniqueLinks = Math.min(totalLinks, (readsPerMonth / 30) / AVG_CLICKS_PER_ACTIVE_LINK_DAY);
  const cacheRamBytes = dailyUniqueLinks * CACHE_HOT_FRACTION * CACHE_ENTRY_BYTES;
  const dbMissPeakAt80 = readQpsPeak * 0.20;  <span class="tok-comment">// 80% hit ratio -&gt; 20% miss QPS to PG replicas</span>
  const dbMissPeakAt95 = readQpsPeak * 0.05;  <span class="tok-comment">// 95% hit ratio -&gt; 5% miss QPS to PG replicas</span>

  const readEgressMbpsPeak = (readQpsPeak * REDIRECT_RESP_BYTES * 8) / 1e6;
  const monthlyEgressTB = (readsPerMonth * REDIRECT_RESP_BYTES) / 1e12;
  return { name, writeQpsAvg, writeQpsPeak, readQpsAvg, readQpsPeak, totalLinks, totalDiskBytes, cacheRamBytes, dbMissPeakAt80, dbMissPeakAt95, readEgressMbpsPeak, monthlyEgressTB };
}</code></pre>

<p>Real output computed on the authoring machine (macOS arm64, Node v26.8.1 — deterministic math, identical on every OS):</p>

<div class="out">=== PHAN A: UOC LUONG CHI TIET HE THONG RUT GON LINK (GIA DINH CONG KHAI) ===
Gia dinh: 100,000,000 link moi/thang | Doc:Ghi = 100:1 | Dinh = 10x | Luu tru = 5 nam
          500 B/dong (+65% chi muc, RF=2) | Cache top 20% (320 B/muc, gia dinh 5 click/link/ngay)

1) Luu luong (QPS):
   - Ghi (POST /v1/links) : TB = 38.6 req/s | Dinh (10x) = 385.8 req/s
   - Doc (GET /{code})    : TB = 3,858.0 req/s | Dinh (10x) = 38,580.2 req/s
   - Tong luot bam/thang  : 10,000,000,000 redirects/thang (~333,333,333/ngay)

2) Dung luong luu tru (5 nam):
   - Tong so ban ghi      : 6,000,000,000 link
   - Bang chinh (heap)    : 2.73 TiB (3.00 TB thap phan)
   - Chi muc B-tree       : 1.77 TiB
   - 1 ban sao hoan chinh : 4.50 TiB
   - Tong dia (RF=2)      : 9.00 TiB

3) Bo nho RAM Cache &amp; tai miss xuong DB (gia dinh tu dat: 5 click/link/ngay):
   - So link nong can giu : 13,333,333 muc (neu chi 2 click/ngay -&gt; RAM x2.5 = 9.93 GiB)
   - RAM Redis thuan      : 3.97 GiB (nen cap &gt;= 5.56 GiB de tranh eviction)
   - Tai miss xuong PG    : Hit 80% -&gt; 7,716.0 req/s dinh | Hit 95% -&gt; 1,929.0 req/s dinh (+ can negative cache cho 404)

4) Bang thong mang (chua tinh payload trang dich - chi tinh HTTP 302 tu shortener):
   - Ingress ghi (TB)     : 0.20 Mbps
   - Egress doc (TB/Dinh) : 13.89 Mbps TB | 138.89 Mbps dinh (0.14 Gbps)
   - Tong egress/thang    : 4.50 TB/thang

5) Danh doi 301 vs 302 o quy mo nay (gia dinh minh hoa: 35% luot bam bi cache boi trinh duyet/proxy):
   - Dung 302 (no-store)  : Origin ganh 38,580 req/s dinh | 4.50 TB/thang | Mat 0% click
   - Dung 301 (cacheable) : Giam -13,503 req/s dinh &amp; -1.58 TB/thang | MAT 3,500,000,000 click/thang!

=== PHAN B: SO SANH 3 MUC QUY MO -&gt; KIEN TRUC &amp; CHI PHI THAM KHAO ===
(Chi phi la uoc chung cua tac gia, sai so +-30-50% tuy nha cung cap/vung, chua gom nhan su.)
Quy mo                      Ghi/s(TB)  Doc/s(Dinh)    Dia 5 nam   RAM Cache  Chi phi/thang   Kien truc phu hop
------------------------------------------------------------------------------------------------------------------------------
A. cuongthai.com / Do an        0.004          3.9     0.92 GiB     0.4 MiB  $15 - $25       1 VPS 6GB (nginx+Express+PG+Redis)
B. LabFlow 50 truong             1.93      1,929.0   461.00 GiB   203.5 MiB  $250 - $450     Managed PG + Redis 2GB + 2 App + CF
C. LinkScale toan cau           38.58     38,580.2     9.00 TiB    3.97 GiB  $4,000 - $8,000 PG phan manh + Redis Cluster + Edge</div>

<p><strong>Important disclosure on Part B monthly costs:</strong> The monthly cost figures above (<code>$15–$25</code>, <code>$250–$450</code>, <code>$4,000–$8,000</code>) are <strong>author rough estimates</strong> with an expected error margin of <strong>±30–50%</strong> depending on cloud provider, region, reserved commitments, and egress pricing (excluding engineering salaries). Use the reference breakdown below to plug in your own provider&#39;s current list prices (<a href="/courses/system-design/learn?lessonSlug=sysd-1-3-chi-phi">Lesson 1.3</a>):</p>

<table>
  <thead>
    <tr>
      <th>Tier</th>
      <th>Author Rough Estimate (Error Margin)</th>
      <th>Illustrative Infrastructure Breakdown (Reference Pricing Basis)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>A. Personal / Project</strong></td>
      <td><code>$15–$25/mo</code> (±30%)</td>
      <td>1 VPS (4–8 GB RAM, 2–4 vCPU, 80–160 GB NVMe, e.g., Hetzner/DigitalOcean/Vultr class) + Cloudflare Free DNS/proxy + minimal R2/object backup.</td>
    </tr>
    <tr>
      <td><strong>B. LabFlow (50 schools)</strong></td>
      <td><code>$250–$450/mo</code> (±30–40%)</td>
      <td>Managed PostgreSQL (~4 vCPU, 8–16 GB RAM, 500 GB SSD + standby: ~$120–$220) + Managed Redis 2 GB (~$30–$60) + 2 stateless app nodes (~$40–$80) + Cloudflare Pro/Workers &amp; logs (~$60–$90).</td>
    </tr>
    <tr>
      <td><strong>C. LinkScale (Global)</strong></td>
      <td><code>$4,000–$8,000/mo</code> (±40–50%)</td>
      <td>Partitioned/sharded Managed PG primary + read replicas (~9 TiB NVMe + IOPS: ~$2,500–$4,500) + HA Redis Cluster (16–32 GB provisioned: ~$400–$800) + autoscaled app fleet (~$500–$1,200) + Edge Workers/CDN for 10B req/mo &amp; 4.5 TB egress (~$600–$1,500).</td>
    </tr>
  </tbody>
</table>

<p>Four architectural conclusions jump straight out of those numbers — and prevent over-engineering:</p>
<ul>
  <li><strong>Writes are tiny; reads dominate everything:</strong> Even at <strong>100 million new links/month</strong>, average write traffic is only <strong><code>38.6 req/s</code></strong> (<code>385.8 req/s</code> at 10× peak). A single well-tuned PostgreSQL primary handles that write rate easily — you do <em>not</em> shard for write throughput at 38 req/s; you partition/shard at <strong>6 billion rows / 4.50 TiB per copy</strong> so B-tree indexes stay maintainable and backups/vacuums finish in reasonable time (<a href="/courses/system-design/learn?lessonSlug=sysd-3-1-csdl">Lesson 3.1</a>).</li>
  <li><strong>Massive disk, tiny hot RAM — BUT check assumption sensitivity AND cache-miss DB load:</strong> Across 5 years, total replicated storage reaches <strong><code>9.00 TiB</code></strong>, whereas caching the top 20% daily active links needs <strong><code>3.97 GiB</code></strong> pure Redis RAM (provision <code>≥ 5.56 GiB</code>). Two crucial caveats apply: (1) the numbers <code>13.3M</code> entries and <code>3.97 GiB</code> rely directly on our <strong>author assumption of ~5 clicks/active link/day</strong> — RAM scales <strong>inversely</strong> with that assumption (drop it to <code>2</code> clicks/link/day via <code>AVG_CLICKS_PER_ACTIVE_LINK_DAY=2</code> and RAM jumps <strong>2.5× to <code>9.93 GiB</code></strong>!); and (2) caching 20% of daily links under an 80/20 rule yields only ~<strong>80% hit ratio</strong>, meaning <strong>20% × 38,580 ≈ <code>7,716 req/s</code> peak</strong> still miss Redis and hit PostgreSQL read replicas (even at <strong>95% hit ratio</strong>, <strong><code>1,929 req/s</code> peak</strong> still reach the DB). You also need <strong>negative caching for <code>404</code>s</strong> (short TTL or Bloom filter — see <a href="/courses/system-design/learn?lessonSlug=sysd-4-3-doc-nhanh">Lesson 4.3</a>) so random-code bot scans do not bypass Redis and hammer your replicas. Even with those misses accounted for, caching (<a href="/courses/system-design/learn?lessonSlug=sysd-3-2-cache">Lesson 3.2</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-4-3-doc-nhanh">Lesson 4.3</a>) remains the highest-ROI layer in a URL shortener.</li>
  <li><strong>Bandwidth is NOT the bottleneck (and keep assumptions explicit):</strong> Even at <code>38,580 redirects/s</code> peak, egress is only <strong><code>138.89 Mbps</code> (<code>0.14 Gbps</code>)</strong> and <strong><code>4.50 TB/month</code></strong> — trivially small compared to image/video streaming (Chapter 11). The real bottleneck is <strong>requests per second (TCP/TLS handshakes, connection pools, hot keys)</strong>, not raw megabits! Likewise, in part 5 of Demo 1, the <strong><code>35%</code> browser/proxy cached share</strong> (yielding <code>-13,503 req/s</code> peak and <code>-1.58 TB/month</code>) is strictly an <strong>illustrative assumption</strong> (editable via <code>REPEAT_CLICK_SHARE</code>) — Demo 3 below simulates how that share shifts across client and proxy populations.</li>
  <li><strong>Match architecture to real tier (Part B):</strong> For a personal platform or student project (Tier A: <code>10,000</code> links/month → <code>3.9</code> peak reads/s, <code>0.92 GiB</code> over 5 years, <code>0.4 MiB</code> cache), a single 6 GB VPS (roughly <strong>$15–$25/month</strong>) is more than enough (<a href="/courses/system-design/learn?lessonSlug=sysd-2-1-mot-may">Lesson 2.1</a>). Even 50 universities in LabFlow (Tier B: <code>5M</code> links/month → <code>1,929</code> peak reads/s, <code>203.5 MiB</code> hot RAM) runs comfortably on one Managed PostgreSQL + 2 GB Redis + 2 stateless app instances behind Cloudflare.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Sizing infrastructure from the 100:1 average instead of the viral peak.</strong> Average read QPS of <code>3,858 req/s</code> looks gentle until a single influencer or university announcement posts one short link to 200,000 followers at 8:00 PM. Traffic does not rise uniformly across 100 million links — <strong>one single short code</strong> suddenly absorbs tens of thousands of requests per second! Always size app/cache capacity for <code>10×</code> bursts and design specifically for single-key hot-spot protection (covered in detail in <a href="/courses/system-design/learn?lessonSlug=sysd-4-3-doc-nhanh">Lesson 4.3</a>).</p></div>

<h3>3. Production API contract, PostgreSQL schema &amp; request data flow</h3>

<p>Because reads are 100× heavier than writes, production shorteners strictly separate the <strong>Control Plane</strong> (authenticated JSON API under <code>/v1/links</code>) from the <strong>Data Plane</strong> (ultra-thin public redirector <code>GET /{code}</code>). Even better, companies host them on <strong>two separate domains</strong>: e.g., <code>api.labflow.edu.vn/v1/links</code> for the dashboard/API, and a dedicated cookie-free short domain <code>go.labflow.edu.vn/{code}</code> for redirects.</p>

<p><strong>Why separate domains?</strong> First, if a malicious user slips a phishing URL past your filter and Google Safe Browsing flags the short domain, your main authenticated app (<code>labflow.edu.vn</code> or <code>cuongthai.com</code>) does <em>not</em> get blacklisted with it. Second, browsers never send your main app&#39;s session cookies to <code>go.labflow.edu.vn</code>, slashing request header bytes on 10 billion redirects and eliminating cookie-leakage risks.</p>

<h4>Complete Production REST Contract</h4>
<table>
  <thead>
    <tr>
      <th>Endpoint</th>
      <th>Key Headers / Input</th>
      <th>Success</th>
      <th>Production Error Codes &amp; Meaning</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>POST /v1/links</code></td>
      <td><code>Authorization: Bearer …</code>, <code>Idempotency-Key</code>, <code>{ url, alias?, ttlSeconds?, redirectType? }</code></td>
      <td><code>201 Created</code> + <code>Location</code> + <code>ETag: "v1"</code></td>
      <td><code>401</code> unauth · <code>409</code> alias taken / in tombstone cooldown · <code>422</code> unsafe URL / reserved alias / idempotency payload mismatch · <code>429</code> + <code>Retry-After</code></td>
    </tr>
    <tr>
      <td><code>GET /v1/links/{code}</code></td>
      <td><code>Authorization</code> (owner only)</td>
      <td><code>200 OK</code> + <code>ETag</code></td>
      <td><code>404</code> not found OR belongs to another user (do not leak existence via <code>403</code>)</td>
    </tr>
    <tr>
      <td><code>PATCH /v1/links/{code}</code></td>
      <td><code>Authorization</code>, <strong><code>If-Match: "v1"</code></strong>, <code>{ url?, ttlSeconds? }</code></td>
      <td><code>200 OK</code> + new <code>ETag: "v2"</code></td>
      <td><code>409</code> cannot edit destination of a <code>301</code> permanent link (optional strict guard) · <code>410</code> link expired/deleted · <code>412 Precondition Failed</code> stale version · <code>422</code> invalid URL</td>
    </tr>
    <tr>
      <td><code>DELETE /v1/links/{code}</code></td>
      <td><code>Authorization</code></td>
      <td><code>204 No Content</code></td>
      <td>Soft-deletes to <code>status=&#39;deleted&#39;</code> + sets tombstone; subsequent <code>GET /{code}</code> returns <code>410 Gone</code></td>
    </tr>
    <tr>
      <td><code>GET /{code}</code></td>
      <td>Public (short domain, no auth cookies)</td>
      <td><code>302 Found</code> (or <code>301</code>) + <code>Location</code> + explicit <code>Cache-Control</code></td>
      <td><code>404</code> never existed · <code>410 Gone</code> expired or deleted · <code>451 Unavailable For Legal Reasons</code> disabled for phishing/abuse</td>
    </tr>
  </tbody>
</table>

<h4>End-to-end request flow: Write path vs Read path</h4>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Write 1 · Guard</span><span class="lz-t">Auth + Rate Limit + Idempotency</span><span class="lz-d">Verify token, check creation quota (<a href="/courses/system-design/learn?lessonSlug=sysd-5-1-thuat-toan">Lesson 5.1</a>), then look up <code>(owner_id, Idempotency-Key)</code> so mobile retries return the original <code>201</code> instead of spawning duplicate short codes.</span></div>
  <div class="lz-step"><span class="lz-k">Write 2 · Validate</span><span class="lz-t">Canonicalize URL &amp; Alias</span><span class="lz-d">First gate: parse via strict <code>URL</code> parser, enforce <code>http/https</code>, block loopback/private IPs, self-loops, credentials, Punycode spoofing (and never treat write-time checks as sufficient alone — re-check resolved IPs at fetch time and re-scan old links periodically); lowercase custom alias and check reserved words.</span></div>
  <div class="lz-step"><span class="lz-k">Write 3 · Commit</span><span class="lz-t">Split Namespaces + UNIQUE</span><span class="lz-d">Insert random Base62 codes into <code>links</code> with case-sensitive <code>PRIMARY KEY (code)</code> (preserving <code>62^7</code> space — see <a href="/courses/system-design/learn?lessonSlug=sysd-4-2-sinh-ma">Lesson 4.2</a>), and custom aliases into unpartitioned <code>custom_aliases</code> protected by <code>UNIQUE(code_lower)</code>. Never rely on check-then-insert alone!</span></div>
  <div class="lz-step"><span class="lz-k">Read · Hot Path</span><span class="lz-t">Cache → Lazy Expiry → Redirect</span><span class="lz-d"><code>GET /{code}</code> looks up exact case-sensitive random code first, then falls back to case-insensitive <code>custom_aliases</code> (via Redis/Edge in <a href="/courses/system-design/learn?lessonSlug=sysd-4-3-doc-nhanh">Lesson 4.3</a>), verifies <code>status=&#39;active&#39;</code> and <code>now &lt; expires_at</code> <em>before</em> returning <code>302</code>, and emits a click event asynchronously (<a href="/courses/system-design/learn?lessonSlug=sysd-4-4-thong-ke-chong-lam-dung">Lesson 4.4</a>).</span></div>
</div>

<h4>Production PostgreSQL 16+/18 Schema (Illustrative DDL — Split Namespaces)</h4>
<p><em>(Note: the SQL below is illustrative PostgreSQL DDL and does not run directly in the authoring sandbox because no live PostgreSQL server is present; the exact two-table split, idempotency table, optimistic locking, and tombstone behavior run live on <code>node:sqlite</code> in Demo 2 below.)</em></p>

<pre><code class="language-sql"><span class="tok-comment">-- Illustrative PostgreSQL DDL: separate random Base62 codes from custom aliases!</span>
<span class="tok-comment">-- Table 1: Random Base62 short codes — CASE-SENSITIVE (full 62^7 ≈ 3.52T space)</span>
<span class="tok-comment">-- Ready to HASH-PARTITION by (code) at 6B-row scale while keeping global PRIMARY KEY (code).</span>
<span class="tok-keyword">CREATE TABLE</span> links (
  code               <span class="tok-keyword">VARCHAR</span>(16) <span class="tok-keyword">PRIMARY KEY</span>,                  <span class="tok-comment">-- exact case-sensitive Base62, e.g. &#39;aB9x2K7&#39;</span>
  id                 <span class="tok-keyword">BIGINT NOT NULL</span>,                          <span class="tok-comment">-- Snowflake 64-bit for ordering/cursor pagination (Lesson 3.5)</span>
  long_url           <span class="tok-keyword">TEXT NOT NULL CHECK</span> (char_length(long_url) &lt;= 2048),
  owner_id           <span class="tok-keyword">UUID NOT NULL</span>,
  redirect_type      <span class="tok-keyword">SMALLINT NOT NULL DEFAULT</span> 302 <span class="tok-keyword">CHECK</span> (redirect_type <span class="tok-keyword">IN</span> (301, 302)),
  status             <span class="tok-keyword">VARCHAR</span>(20) <span class="tok-keyword">NOT NULL DEFAULT</span> <span class="tok-string">&#39;active&#39;</span>
                     <span class="tok-keyword">CHECK</span> (status <span class="tok-keyword">IN</span> (<span class="tok-string">&#39;active&#39;</span>, <span class="tok-string">&#39;expired&#39;</span>, <span class="tok-string">&#39;deleted&#39;</span>, <span class="tok-string">&#39;disabled_abuse&#39;</span>)),
  version            <span class="tok-keyword">INT NOT NULL DEFAULT</span> 1,                   <span class="tok-comment">-- powers ETag / If-Match on PATCH</span>
  created_at         <span class="tok-keyword">TIMESTAMPTZ NOT NULL DEFAULT</span> now(),
  expires_at         <span class="tok-keyword">TIMESTAMPTZ</span>,                               <span class="tok-comment">-- NULL = never expires</span>
  tombstone_until    <span class="tok-keyword">TIMESTAMPTZ</span>
);

<span class="tok-comment">-- Table 2: Custom human aliases — SMALL, UNPARTITIONED source of truth for case-insensitive uniqueness + tombstones</span>
<span class="tok-keyword">CREATE TABLE</span> custom_aliases (
  id                 <span class="tok-keyword">BIGINT PRIMARY KEY</span>,
  code               <span class="tok-keyword">VARCHAR</span>(30) <span class="tok-keyword">NOT NULL</span>,                     <span class="tok-comment">-- display casing, e.g. &#39;OpenDay26&#39;</span>
  code_lower         <span class="tok-keyword">VARCHAR</span>(30) <span class="tok-keyword">GENERATED ALWAYS AS</span> (lower(code)) <span class="tok-keyword">STORED</span>,
  long_url           <span class="tok-keyword">TEXT NOT NULL CHECK</span> (char_length(long_url) &lt;= 2048),
  owner_id           <span class="tok-keyword">UUID NOT NULL</span>,
  redirect_type      <span class="tok-keyword">SMALLINT NOT NULL DEFAULT</span> 302 <span class="tok-keyword">CHECK</span> (redirect_type <span class="tok-keyword">IN</span> (301, 302)),
  status             <span class="tok-keyword">VARCHAR</span>(20) <span class="tok-keyword">NOT NULL DEFAULT</span> <span class="tok-string">&#39;active&#39;</span>
                     <span class="tok-keyword">CHECK</span> (status <span class="tok-keyword">IN</span> (<span class="tok-string">&#39;active&#39;</span>, <span class="tok-string">&#39;expired&#39;</span>, <span class="tok-string">&#39;deleted&#39;</span>, <span class="tok-string">&#39;disabled_abuse&#39;</span>)),
  version            <span class="tok-keyword">INT NOT NULL DEFAULT</span> 1,
  created_at         <span class="tok-keyword">TIMESTAMPTZ NOT NULL DEFAULT</span> now(),
  expires_at         <span class="tok-keyword">TIMESTAMPTZ</span>,
  tombstone_until    <span class="tok-keyword">TIMESTAMPTZ</span>                                <span class="tok-comment">-- blocks alias re-registration</span>
);

<span class="tok-comment">-- 1. Case-insensitive global uniqueness across active + tombstoned custom aliases ONLY</span>
<span class="tok-keyword">CREATE UNIQUE INDEX</span> uq_custom_aliases_code_lower <span class="tok-keyword">ON</span> custom_aliases (code_lower);

<span class="tok-comment">-- 2. Owner dashboard pagination (cursor by created_at DESC, id DESC)</span>
<span class="tok-keyword">CREATE INDEX</span> idx_links_owner_created <span class="tok-keyword">ON</span> links (owner_id, created_at <span class="tok-keyword">DESC</span>, id <span class="tok-keyword">DESC</span>);
<span class="tok-keyword">CREATE INDEX</span> idx_custom_aliases_owner_created <span class="tok-keyword">ON</span> custom_aliases (owner_id, created_at <span class="tok-keyword">DESC</span>, id <span class="tok-keyword">DESC</span>);

<span class="tok-comment">-- 3. Partial indexes: ONLY rows that are active AND actually have an expiration date!</span>
<span class="tok-comment">--    Shrinks index size dramatically when most links have expires_at IS NULL.</span>
<span class="tok-keyword">CREATE INDEX</span> idx_links_active_expiry <span class="tok-keyword">ON</span> links (expires_at)
  <span class="tok-keyword">WHERE</span> status = <span class="tok-string">&#39;active&#39;</span> <span class="tok-keyword">AND</span> expires_at <span class="tok-keyword">IS NOT NULL</span>;
<span class="tok-keyword">CREATE INDEX</span> idx_custom_aliases_active_expiry <span class="tok-keyword">ON</span> custom_aliases (expires_at)
  <span class="tok-keyword">WHERE</span> status = <span class="tok-string">&#39;active&#39;</span> <span class="tok-keyword">AND</span> expires_at <span class="tok-keyword">IS NOT NULL</span>;</code></pre>

<p>Look closely at three PostgreSQL engineering details you can explain in any design review (<a href="/courses/postgresql/learn?lessonSlug=postgresql-3-3-rang-buoc-cot">PostgreSQL 3.3</a> &amp; <a href="/courses/postgresql/learn?lessonSlug=postgresql-9-3-khong-dung-selectivity-partial">PostgreSQL 9.3</a>): (1) <strong>splitting <code>links</code> from <code>custom_aliases</code></strong> lets random Base62 codes stay case-sensitive (preserving the full <code>62^7 ≈ 3.52 trillion</code> address space instead of collapsing to <code>36^7 ≈ 78 billion</code>!), while the generated column <code>custom_aliases.code_lower</code> enforces case-insensitive uniqueness so <code>OpenDay26</code> and <code>openday26</code> can never coexist; (2) keeping <code>custom_aliases</code> as a small, <strong>unpartitioned</strong> table preserves global uniqueness and tombstones even when the multi-billion-row <code>links</code> table is <strong>hash-partitioned by <code>code</code></strong>; and (3) the <strong>partial indexes</strong> (<code>WHERE status = &#39;active&#39; AND expires_at IS NOT NULL</code>) ensure the background sweep job never scans billions of permanent links!</p>

<h3>4. Custom aliases, expiration lifecycle &amp; attacker angles (live SQLite demo)</h3>

<p>Custom aliases and link expiration look like two checkboxes in a product spec, yet they harbor four real security and data-integrity bugs:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Case-sensitivity collision, Base62 entropy loss &amp; brand confusion</div><div class="lz-nsub">Random Base62 codes (like <code>aB9x2K7</code>) are <strong>case-sensitive</strong> to achieve <code>62^7 ≈ 3.52 trillion</code> combinations. Putting <code>UNIQUE(code_lower)</code> on <em>all</em> rows and lowercasing random lookups silently shrinks that space down to Base36 (<code>36^7 ≈ 78.4 billion</code>) — at 6 billion links, key density jumps to <strong>~7.7%</strong>, making collisions and brute-force guessing far easier! Meanwhile, human-typed custom aliases on posters (like <code>/OpenDay26</code>) <em>must</em> be case-insensitive so an attacker cannot grab <code>/openday26</code>. <strong>Fix:</strong> split the two namespaces — case-sensitive <code>links(code)</code> for random Base62 codes, and case-insensitive <code>custom_aliases(code_lower)</code> for custom aliases (alternatively, use a separate prefix like <code>/c/…</code> or 8+ char Base36 random codes if you want global case-insensitivity — see <a href="/courses/system-design/learn?lessonSlug=sysd-4-2-sinh-ma">Lesson 4.2</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Expired QR / poster hijacking (why tombstones are mandatory)</div><div class="lz-nsub">A university prints 5,000 flyers with a QR code pointing to <code>go.labflow.edu.vn/OpenDay26</code> with a 30-day TTL. If a cron job runs <code>DELETE FROM links WHERE expires_at &lt; now()</code>, the alias becomes free on Day 31. An attacker scrapes expired aliases, registers <code>OpenDay26</code>, and every old flyer still hanging on campus walls now redirects students to a fake login form! <strong>Fix:</strong> soft-expire to <code>status=&#39;expired&#39;</code> and keep a <strong>tombstone</strong> (at least 1 year, or permanently for custom aliases).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Lazy check on read vs active background sweep</div><div class="lz-nsub">If expiration relies <em>only</em> on a cron job running every 15 minutes, a flash-sale link that should close at 12:00:00 stays open until 12:14:59! Conversely, if you rely <em>only</em> on lazy checking without a background sweep, expired rows stay marked <code>active</code> in analytics/indexes forever. Production combines <strong>both</strong>: <code>GET /{code}</code> always checks <code>now &gt;= expires_at</code> synchronously (returning <code>410 Gone</code> at the exact millisecond), while a batched background worker updates <code>status=&#39;expired&#39;</code> using the partial index.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">URL smuggling: XSS, SSRF, DNS rebinding &amp; post-creation domain hijacking</div><div class="lz-nsub">Attackers submit <code>javascript:alert(1)</code>, cloud metadata IPs like <code>http://169.254.169.254/latest/meta-data/</code> (dangerous if any worker fetches link previews), credential-spoofed URLs like <code>https://trusted.edu.vn@attacker.invalid</code>, self-pointing redirect loops (<code>go.labflow.edu.vn/a → go.labflow.edu.vn/a</code>), or IDN Punycode lookalike domains (<code>xn--…</code>). Validate strictly with a real <code>URL</code> parser at write time — <strong>but never treat write-time validation as sufficient!</strong> A domain that looked clean on Day 1 can later switch DNS to an internal IP (<strong>DNS rebinding</strong>) or expire and be bought by phishers. Therefore: (a) whenever any worker actually fetches a URL, it must <strong>resolve DNS right at fetch time, verify the resolved IP is public, and block private/loopback/link-local targets</strong>; and (b) run <strong>periodic background re-scans</strong> of active links to trigger the <code>451</code> kill-switch automatically (<a href="/courses/system-design/learn?lessonSlug=sysd-4-4-thong-ke-chong-lam-dung">Lesson 4.4</a>).</div></div></div>
</div>

<h4>Demo 2 — Running the full contract on real <code>node:sqlite</code></h4>
<p>In <code>chay/sysd-4-1-yeu-cau-uoc-luong/02-hop-dong-alias-het-han.mjs</code>, we implement the entire two-table contract — <code>Idempotency-Key</code> (<a href="/courses/api-design/learn?lessonSlug=api-5-1-idempotency">API Design 5.1</a>), case-sensitive <code>links(code)</code> alongside case-insensitive <code>custom_aliases(code_lower)</code>, malicious URL validation, <code>If-Match</code> optimistic locking, lazy expiration before cron, background sweep preserving tombstones, and abuse kill-switch (<code>451</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-4-1-yeu-cau-uoc-luong/02-hop-dong-alias-het-han.mjs (split-namespace read path + lazy expiry)</span>
<span class="tok-comment">// Run: node chay/sysd-4-1-yeu-cau-uoc-luong/02-hop-dong-alias-het-han.mjs</span>
function resolveRedirect(code) {
  <span class="tok-comment">// 1) Exact case-sensitive lookup for random Base62 codes (keeps full 62^7 space)</span>
  let row = db.prepare(&#39;SELECT code, long_url, redirect_type, status, expires_at_ms FROM links WHERE code = ?&#39;).get(code);
  <span class="tok-comment">// 2) Fallback to case-insensitive lookup for custom aliases</span>
  if (!row) {
    row = db.prepare(&#39;SELECT code, long_url, redirect_type, status, expires_at_ms FROM custom_aliases WHERE code_lower = ?&#39;).get(code.toLowerCase());
  }
  if (!row) return { status: 404, headers: { &#39;Cache-Control&#39;: &#39;public, max-age=30&#39; }, note: &#39;Never existed&#39; };
  if (row.status === &#39;disabled_abuse&#39;) {
    return { status: 451, headers: { &#39;Cache-Control&#39;: &#39;no-store&#39; }, note: &#39;Disabled for abuse/phishing&#39; };
  }
  if (row.status === &#39;deleted&#39; || row.status === &#39;expired&#39;) {
    return { status: 410, headers: { &#39;Cache-Control&#39;: &#39;public, max-age=300&#39; }, note: &#96;Status &#36;{row.status} (Gone)&#96; };
  }
  <span class="tok-comment">// Lazy expiration right on the read path — zero stale window before the cron runs!</span>
  if (row.expires_at_ms !== null &amp;&amp; nowMs &gt;= row.expires_at_ms) {
    return { status: 410, headers: { &#39;Cache-Control&#39;: &#39;public, max-age=300&#39; }, note: &#39;Lazy-expiry caught it before cron!&#39; };
  }
  const cacheControl = row.redirect_type === 301 ? &#39;public, max-age=86400&#39; : &#39;private, no-store&#39;;
  return { status: row.redirect_type, headers: { Location: row.long_url, &#39;Cache-Control&#39;: cacheControl } };
}</code></pre>

<p>Real output from running Demo 2 on the authoring machine (macOS arm64, Node v26.8.1):</p>

<div class="out">=== DEMO 2: HOP DONG API, ALIAS, HET HAN, BIA MO &amp; BAO MAT TREN node:sqlite ===
1) Tao link + Idempotency: lan 1=201 (https://go.labflow.edu.vn/OpenDay26 -&gt; https://labflow.edu.vn/events/open-day-2026) | retry=201 (replayed=true) | sai payload=422 (IDEMPOTENCY_PAYLOAD_MISMATCH)
2) Alias trung hoa/thuong: "openday26" -&gt; 409 (ALIAS_TAKEN) | Tu danh rieng: "Api"-&gt;422 (RESERVED_ALIAS), "well-known"-&gt;422 (RESERVED_ALIAS)
   Ma ngau nhien Base62 phan biet hoa/thuong: "aB9x2K7"-&gt;201 (https://example.org/random-upper) | "ab9x2k7"-&gt;201 (https://example.org/random-lower)
3) Kiem duyet URL doc hai:
   - XSS scheme             -&gt; HTTP 422 | UNSAFE_PROTOCOL
   - Cloud metadata SSRF    -&gt; HTTP 422 | PRIVATE_HOST_BLOCKED
   - Self-redirect loop     -&gt; HTTP 422 | SELF_REDIRECT_LOOP
   - IDN Punycode homograph -&gt; HTTP 422 | PUNYCODE_REVIEW_REQUIRED
   - Credential spoofing    -&gt; HTTP 422 | CREDENTIAL_IN_URL
4) Sua dich (If-Match): nguoi A ("v1")-&gt;HTTP 200 (etag moi="v2") | nguoi B dung "v1" cu-&gt;HTTP 412 (PRECONDITION_FAILED)
5) Vong doi het han &amp; bia mo (TOMBSTONE_DAYS=365):
   - Truoc han (t=0s)     -&gt; HTTP 302 | Location=https://labflow.edu.vn/events/open-day-2026-v2 | Cache-Control=private, no-store
   - Sau han (cron chua)  -&gt; HTTP 410 | Lazy-expiry bat duoc het han truoc khi cron chay!
   - Cron quet nen chay   -&gt; danh dau expired=1 ban ghi (GIU nguyen trong bang)
   - Ke xau chiem lai QR  -&gt; HTTP 409 | ALIAS_IN_COOLDOWN
6) Ngat link lua dao: tao=201 -&gt; admin khoa -&gt; GET /QuaTang2026 tra HTTP 451 (Link bi khoa do lua dao/vi pham (tra trang canh bao))</div>

<p>Notice how every single status code carries operational meaning (<a href="/courses/api-design/learn?lessonSlug=api-1-3-status">API Design 1.3</a>): <code>404</code> means "never existed" (short negative cache), <code>410 Gone</code> means "existed once, now expired or deleted" (tells search crawlers to drop it and tells operators it was not a routing bug), <code>412</code> stops two teammates from silently overwriting each other&#39;s destination URL, and <code>451</code> lets your edge render a clear safety warning instead of forwarding victims to a phishing site.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Hard-deleting expired rows with <code>DELETE FROM links WHERE expires_at &lt; now()</code> (or time-partitioning a table that needs global <code>UNIQUE</code>).</strong> Beyond opening the door to QR/poster alias hijacking shown in line 5 of Demo 2, a huge unfiltered <code>DELETE</code> on a 6-billion-row PostgreSQL table creates massive dead-tuple bloat and autovacuum pressure. And do <em>not</em> try to solve this by partitioning the main lookup table by <code>created_at</code>: <strong>PostgreSQL requires every <code>UNIQUE</code> or <code>PRIMARY KEY</code> index on a partitioned table to include all partition-key columns</strong>, so time-partitioning breaks global <code>UNIQUE(code)</code> or <code>UNIQUE(code_lower)</code>! <strong>Correct pattern:</strong> soft-expire into tombstones (<code>status = &#39;expired&#39;</code>), keep <strong><code>custom_aliases</code> as a small, unpartitioned table</strong> acting as the global source of truth for alias uniqueness and tombstones, and when <code>links</code> grows to billions of rows, <strong>hash-partition <code>links</code> by <code>code</code></strong> (so <code>code</code> is the partition key and global <code>PRIMARY KEY (code)</code> stays valid — <a href="/courses/system-design/learn?lessonSlug=sysd-3-1-csdl">Lesson 3.1</a>).</p></div>

<h3>5. 301 vs 302 (and 307 / 308): exact consequences for analytics, cost &amp; editability</h3>

<p>Under <strong>RFC 9110 (HTTP Semantics, 2022)</strong>, redirect status codes split cleanly along two axes: <strong>cacheability</strong> and <strong>HTTP method preservation</strong> (<a href="/courses/api-design/learn?lessonSlug=api-9-1-cache">API Design 9.1</a>, <a href="/courses/nginx/learn?lessonSlug=nginx-6-5-chuyen-huong-va-hsts">Nginx 6.5</a>):</p>

<table>
  <thead>
    <tr>
      <th>Code</th>
      <th>RFC 9110 Meaning</th>
      <th>Heuristically Cacheable?</th>
      <th>Preserves <code>POST</code>?</th>
      <th>Analytics &amp; Destination Edit Impact</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>301</strong></td>
      <td>Moved Permanently</td>
      <td><strong>Yes</strong> (browsers &amp; shared proxies cache even without <code>Cache-Control</code>)</td>
      <td>No (may rewrite <code>POST</code> → <code>GET</code>)</td>
      <td>Cuts origin load sharply, but <strong>hides repeat/proxy clicks</strong> and <strong>locks users on the old URL</strong> if you fix a typo!</td>
    </tr>
    <tr>
      <td><strong>302</strong></td>
      <td>Found (Temporary)</td>
      <td><strong>No</strong> (unless explicit <code>Cache-Control: public, max-age=…</code>)</td>
      <td>No (may rewrite <code>POST</code> → <code>GET</code>)</td>
      <td><strong>Default for URL shorteners:</strong> every click hits your server/edge logger, and destination edits take effect immediately.</td>
    </tr>
    <tr>
      <td><strong>307</strong></td>
      <td>Temporary Redirect</td>
      <td><strong>No</strong></td>
      <td><strong>Yes</strong> (keeps <code>POST</code> + body)</td>
      <td>Required when redirecting API/webhook endpoints where changing <code>POST</code> to <code>GET</code> would drop the request body.</td>
    </tr>
    <tr>
      <td><strong>308</strong></td>
      <td>Permanent Redirect</td>
      <td><strong>Yes</strong></td>
      <td><strong>Yes</strong> (keeps <code>POST</code> + body)</td>
      <td>Permanent API endpoint migration (e.g., <code>http://api…</code> → <code>https://api…</code> without breaking <code>POST</code> clients).</td>
    </tr>
  </tbody>
</table>

<p><strong>Everyday analogy:</strong> Sending a <code>301</code> is like handing every visitor a <strong>printed sticker</strong> saying "Shop A moved permanently to Street B" — they slap it over your phone number and never call your switchboard again. That saves your switchboard staff a ton of calls, <em>until</em> you realize you have no idea how many customers visited Street B this month, AND when Street B floods and you move to Street C, thousands of customers with old stickers keep walking straight into the flooded shop! Sending a <code>302 + private, no-store</code> is like keeping customers calling your reception desk first: slightly higher desk workload, 100% accurate headcount, and instant rerouting if anything breaks.</p>

<h4>Demo 3 — Simulating 50,000 clicks across 3 cache layers (Browser + Shared Proxy + Origin)</h4>
<p>In production, browsers are not the only cache! Campus networks, corporate firewalls, mobile carriers, and CDNs act as <strong>shared caches</strong> serving hundreds of users behind one cache entry. In <code>chay/sysd-4-1-yeu-cau-uoc-luong/03-mo-phong-301-vs-302-thong-ke.mjs</code>, we replay <strong>50,000 deterministic clicks</strong> across 22,000 browsers (with 25% behind 200 shared campus/corporate proxies), and simulate the campaign owner discovering a broken URL and editing the destination mid-campaign at click <strong><code>#20,000</code></strong>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-4-1-yeu-cau-uoc-luong/03-mo-phong-301-vs-302-thong-ke.mjs (3-layer cache lookup excerpt)</span>
<span class="tok-comment">// Override: TOTAL_CLICKS=100000 CORP_PROXY_SHARE=0.50 DEST_CHANGED_AT=25000 node chay/sysd-4-1-yeu-cau-uoc-luong/03-mo-phong-301-vs-302-thong-ke.mjs</span>
for (const ev of events) {
  const currentTruthTarget = ev.idx &lt; DEST_CHANGED_AT ? &#39;v1_old&#39; : &#39;v2_new&#39;;
  let servedTarget = null;

  <span class="tok-comment">// Layer 1: Private browser cache</span>
  const bEntry = browserCache.get(ev.browserId);
  if (bEntry &amp;&amp; ev.tSec &lt; bEntry.expSec) { servedTarget = bEntry.target; browserCacheHits++; }
  <span class="tok-comment">// Layer 2: Shared campus/corporate proxy or CDN edge</span>
  else if (ev.proxyId &gt;= 0) {
    const pEntry = proxyCache.get(ev.proxyId);
    if (pEntry &amp;&amp; ev.tSec &lt; pEntry.expSec) { servedTarget = pEntry.target; proxyCacheHits++; }
  }
  <span class="tok-comment">// Layer 3: Origin redirect server + Analytics collector</span>
  if (servedTarget === null) {
    originHits++; analyticsRecorded++; servedTarget = currentTruthTarget;
    if (!strictNoStore) {
      if (browserCacheSec &gt; 0) browserCache.set(ev.browserId, { target: servedTarget, expSec: ev.tSec + browserCacheSec });
      if (ev.proxyId &gt;= 0 &amp;&amp; sharedCacheSec &gt; 0) proxyCache.set(ev.proxyId, { target: servedTarget, expSec: ev.tSec + sharedCacheSec });
    }
  }
  if (ev.idx &gt;= DEST_CHANGED_AT &amp;&amp; servedTarget !== currentTruthTarget) staleAfterEdit++;
}</code></pre>

<p>Real output on the authoring machine (macOS arm64, Node v26.8.1 — deterministic PRNG seed, reproducible on every OS):</p>

<div class="out">=== DEMO 3: MO PHONG 50,000 LUOT BAM TREN 3 TANG CACHE (RFC 9110) ===
Gia dinh kich ban: 22,000 trinh duyet | 25% qua 200 proxy | TTL 301 mo phong=24h | Doi dich tai #20,000

Chinh sach chuyen huong            Ve Origin  Giam tai  Mat click      Dinh URL cu  Giu POST?
-----------------------------------------------------------------------------------------------
301 (mac dinh, heuristic)             15,309     69.4%      69.4%   20,437 (68.1%)  KHONG (doi GET)
301 + Cache-Control: no-store         50,000      0.0%       0.0%         0 (0.0%)  KHONG (doi GET)
302 + private, no-store (chuan)       50,000      0.0%       0.0%         0 (0.0%)  KHONG (doi GET)
302 + public, max-age=60              41,390     17.2%      17.2%        60 (0.2%)  KHONG (doi GET)
307 + private, no-store (API)         50,000      0.0%       0.0%         0 (0.0%)  CO (giu body)

Chi tiet nguon mat click voi 301 mac dinh:
  - Trung cache trinh duyet : 29,804 luot
  - Trung cache proxy chung : 4,887 luot
  - Tong mat o thong ke goc : 34,691 / 50,000 luot (69.4%)
  - Luot bam sau #20,000 bi ep sang URL cu hong: 20,437 luot (68.1%)!
  (Luu y: cac ti le tren phu thuoc kich ban cache 24h &amp; 22,000 trinh duyet; ngoai doi nhieu trinh duyet giu 301 lau hon hoac khong het han.)</div>

<p>Look closely at the numbers — three subtle lessons separate a mid/senior engineer from a textbook answer:</p>
<ul>
  <li><strong>Default <code>301</code> is devastating when you need analytics or editability:</strong> In this simulation, default <code>301</code> slashes origin hits by <strong><code>69.4%</code></strong> (<code>15,309</code> hits instead of <code>50,000</code>), which sounds great for server bills — until you see that <strong><code>34,691</code> clicks vanished from analytics</strong> (<code>29,804</code> browser cache + <code>4,887</code> shared proxy cache) AND <strong><code>20,437</code> out of 30,000 post-edit clicks (<code>68.1%</code>) were still forced onto the old broken URL</strong>! <em>Important caveat:</em> these percentages (<code>69.4%</code> / <code>68.1%</code>) depend directly on our scenario assumptions (a fixed 24-hour <code>301</code> cache TTL, 22,000 browsers, and 25% shared proxy traffic) — never treat them as universal constants. Real browsers often cache <code>301</code> redirects far longer (sometimes indefinitely until cache eviction), so real-world behavior varies widely by client mix.</li>
  <li><strong>Why <code>301 + Cache-Control: no-store</code> is a semantic mismatch:</strong> Under <strong>RFC 9111 (HTTP Caching)</strong>, compliant HTTP caches and browsers obey <code>no-store</code> and will not store the redirect (giving 0% cache loss in Demo 3). However, <code>301 Moved Permanently</code> still explicitly signals a <em>permanent</em> relocation to search engines, SEO indexers, and link crawlers — which may permanently replace the short URL with the first destination in their indexes or bookmarks. Do not fight HTTP semantics: when you want tracking or editability, emit <strong><code>302 Found</code> + <code>Cache-Control: private, no-store</code></strong> so the status code and caching directive match your true intent.</li>
  <li><strong>The real-world hybrid escape hatch (<code>302 + public, max-age=60</code> or Edge logging):</strong> Notice row 4: adding a 60-second public TTL trims origin load by <code>17.2%</code> with only <code>0.2%</code> stale clicks after an edit, at the cost of losing <code>17.2%</code> of origin clicks. How do huge shorteners get <em>both</em> zero origin load <em>and</em> 100% click counts? They serve the <code>302</code> from an <strong>Edge Worker (Cloudflare Worker / Fastly)</strong> right next to the user and stream click logs asynchronously from the edge (<a href="/courses/system-design/learn?lessonSlug=sysd-4-3-doc-nhanh">Lesson 4.3</a> &amp; <a href="/courses/system-design/learn?lessonSlug=sysd-4-4-thong-ke-chong-lam-dung">Lesson 4.4</a>)!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Assuming "301 is better for SEO" applies to every short link.</strong> Marketing teams often ask for <code>301</code> because search engines pass ranking authority ("link equity") through <code>301</code> permanent redirects. That trade-off makes sense <em>only</em> for static, permanent branded vanity links (e.g., <code>go.company.com/docs → docs.company.com</code>) where destination never changes and exact click counts are tracked via UTM parameters + destination page analytics. For campaign links, editable QR codes, expiring coupons, or paid click dashboards, default to <strong><code>302 + Cache-Control: private, no-store</code></strong> — and make <code>redirectType</code> an explicit, immutable-by-default flag in your API contract.</p></div>

<div class="note-ct">
  <p><strong>Real-world anchor — <code>cuongthai.com</code> &amp; LabFlow AI:</strong> On <code>cuongthai.com</code> (Cloudflare → nginx → Docker Compose on a single 6 GB RAM VPS running Next.js, Express + TypeScript, PostgreSQL via Prisma, and Redis, with media on Cloudflare R2), a shortener for course share links and QR codes sits squarely in <strong>Tier A</strong> of Demo 1 (<code>&lt; 4</code> peak redirects/s, <code>&lt; 1 GiB</code> storage over 5 years, <code>&lt; 1 MiB</code> Redis RAM). Two real <code>cuongthai.com</code> operational lessons directly shape its API contract: (1) after the <strong>02/07/2026</strong> incident where an unmounted route (<code>/api/v1/gifs</code>) returned 404 on production and prompted adding post-deploy smoke-tests on core GET routes, short links should live on a dedicated prefix or subdomain (<code>go.cuongthai.com/{code}</code>) with strict reserved words so a user custom alias can never shadow <code>/api</code>, <code>/v1</code>, or smoke-test routes; and (2) after the <strong>10/10/2026</strong> incident where local dev/test hit production R2 and sent real emails, shortener tests must run against an isolated test DB/sandbox so test phishing-blocklist or alias-creation scripts never pollute production tombstones.</p>
</div>

<h3>6. What if…? Four production failure scenarios &amp; survival plans</h3>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">What if a marketing manager ships a <code>301</code> QR poster with a typo in the target URL?</div><div class="lz-nsub">Because <code>301</code> is heuristically cached in browsers and corporate proxies, editing the database row only fixes <em>first-time</em> visitors — returning scanners keep hitting the broken URL (<code>68.1%</code> in Demo 3&#39;s 24h-cache scenario, and often longer in real browsers!). <strong>Prevention:</strong> default every link to <code>302 + private, no-store</code>; require an explicit confirmation checkbox in the UI before creating a <code>301</code> link, and warn that <code>301</code> destinations cannot be reliably recalled once clicked.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">What if campus Wi-Fi drops right after <code>POST /v1/links</code> commits, before the client receives <code>201</code>?</div><div class="lz-nsub">Without <code>Idempotency-Key</code>, the client retries 3 times: for a custom alias, retry #2 fails with a confusing <code>409 ALIAS_TAKEN</code> even though the user themselves just created it; for a random link, the DB silently mints 3 orphan short codes! With <code>Idempotency-Key</code> (Demo 2 line 1), retries cleanly replay the original <code>201</code> response.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">What if PostgreSQL Primary goes down for 3 minutes during a viral link spike?</div><div class="lz-nsub">Because the write SLO (<code>99.9%</code>) is decoupled from the read SLO (<code>99.99%</code>), link creation returns <code>503</code> gracefully, while <code>GET /{code}</code> keeps serving all hot links from Redis / Edge cache (<a href="/courses/system-design/learn?lessonSlug=sysd-2-4-cache-replica-queue">Lesson 2.4</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-4-3-doc-nhanh">Lesson 4.3</a>) and read replicas handle cache misses.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">What if an attacker tries to map your entire system by enumerating short codes or abusing redirects for phishing?</div><div class="lz-nsub">First, never expose raw sequential integers as short codes (covered in <a href="/courses/system-design/learn?lessonSlug=sysd-4-2-sinh-ma">Lesson 4.2</a>). Second, keep short links on a separate cookie-free domain, block dangerous schemes/IPs/Punycode at creation time (Demo 2 line 3), re-resolve and block private IPs at actual fetch time (defending against DNS rebinding), re-scan active links periodically against phishing feeds, and wire an instant <code>disabled_abuse → 451</code> kill-switch that purges the Redis/Edge cache entry (<a href="/courses/system-design/learn?lessonSlug=sysd-4-4-thong-ke-chong-lam-dung">Lesson 4.4</a>).</div></div></div>
</div>

<h4>Express + TypeScript Route Skeleton (Illustrative)</h4>
<p><em>(Illustrative Express/TypeScript handler showing how the contract maps to your Node.js/TypeScript stack — not executed directly here; the exact SQLite logic already ran in Demo 2 above.)</em></p>

<pre><code class="language-typescript"><span class="tok-comment">// Illustrative Express + TypeScript route wiring (Data Plane separated from Control Plane)</span>
import type { Request, Response } from &#39;express&#39;;

export async function handleRedirect(req: Request, res: Response) {
  const code = String(req.params.code || &#39;&#39;).trim();
  <span class="tok-comment">// 1) Case-sensitive random Base62 lookup (keeps 62^7 space) -&gt; 2) Case-insensitive custom alias lookup</span>
  const link =
    (await linkReadRepo.findRandomByCode(code)) ??
    (await linkReadRepo.findCustomAliasByLower(code.toLowerCase())); <span class="tok-comment">// Redis -&gt; PG replica</span>

  if (!link) {
    return res.status(404).set(&#39;Cache-Control&#39;, &#39;public, max-age=30&#39;).send(&#39;Short link not found&#39;);
  }
  if (link.status === &#39;disabled_abuse&#39;) {
    return res.status(451).set(&#39;Cache-Control&#39;, &#39;no-store&#39;).send(&#39;Blocked for safety&#39;);
  }
  if (link.status !== &#39;active&#39; || (link.expiresAt &amp;&amp; Date.now() &gt;= link.expiresAt.getTime())) {
    return res.status(410).set(&#39;Cache-Control&#39;, &#39;public, max-age=300&#39;).send(&#39;Short link expired&#39;);
  }

  <span class="tok-comment">// Emit click event asynchronously (non-blocking) — full pipeline in Lesson 4.4</span>
  clickEmitter.enqueue({ code: link.code, ts: Date.now(), referer: req.get(&#39;referer&#39;) ?? null });

  res.set(&#39;Cache-Control&#39;, link.redirectType === 301 ? &#39;public, max-age=86400&#39; : &#39;private, no-store&#39;);
  return res.redirect(link.redirectType, link.longUrl);
}</code></pre>

<h3>7. How companies do it in practice</h3>

<ul>
  <li><strong>Write the 1-page Design Doc &amp; capacity sheet before touching code:</strong> Reviewers check four numbers first: read/write ratio, peak QPS (not average), 5-year storage, and hot RAM working set. Showing a runnable script like Demo 1 with explicit assumptions immediately exposes whether the problem needs a $20 VPS or a $5,000 multi-region stack.</li>
  <li><strong>Isolate the short domain from the corporate/auth domain:</strong> Large services intentionally host redirects on a short, separate domain (separate from their main logged-in domain) so session cookies are never transmitted on redirect requests and anti-phishing reputation alerts on one user-submitted link cannot knock out the main product login.</li>
  <li><strong>Treat tombstones and <code>410 Gone</code> as permanent product contracts:</strong> Companies never immediately recycle expired or deleted custom aliases. Customer support playbooks also keep an emergency <code>disabled_abuse</code> admin action that updates the database and invalidates Redis/CDN in seconds.</li>
  <li><strong>Monitor redirect error ratios separately from creation APIs:</strong> Alert on <code>GET /{code}</code> p99 latency (&gt; 60 ms) and sudden spikes in <code>404</code> (often a sign of bots scanning/enumerating codes!) or <code>5xx</code> (cache/DB outage), while keeping click analytics ingestion decoupled so an analytics outage never breaks redirects.</li>
</ul>

<h3>8. What interviewers will ask</h3>

<ol>
  <li><strong>[Intern / Fresher] "Should a URL shortener return HTTP 301 or 302? Why?"</strong><br>
    <em>Model answer:</em> Default to <code>302 Found</code> with <code>Cache-Control: private, no-store</code> whenever you need click analytics, expiration enforcement, or editable target URLs. Under RFC 9110, <code>301 Moved Permanently</code> is heuristically cacheable by browsers and shared proxies, so repeat clicks bypass your server — hiding analytics and trapping users on an old URL if you edit the destination.<br>
    <em>Follow-up "why" probe:</em> "What if I add <code>Cache-Control: no-store</code> to a <code>301</code>?" → Explain that under RFC 9111, compliant browsers and HTTP caches obey <code>no-store</code> and will not cache it, <em>but</em> <code>301</code> still signals a permanent move to search engines and crawlers; mixing a permanent status code with <code>no-store</code> contradicts your intent, so use <code>302</code> for dynamic/tracked links and reserve <code>301</code> for truly permanent static vanity links.<br>
    <em>Common mistake:</em> Answering "always 301 because links don&#39;t move" or failing to mention shared proxies and destination editing.</li>
  <li><strong>[Junior / 1–2 years] "Your back-of-the-envelope says 100M writes/month and 100:1 reads. What breaks first — database writes, network bandwidth, or read latency?"</strong><br>
    <em>Model answer:</em> Read latency / request concurrency breaks first! 100M writes/month is only <code>~38.6 writes/s</code> average (<code>~386/s</code> peak) — easy for a single PostgreSQL primary. Bandwidth for 450-byte 302 headers at <code>38,580</code> peak redirects/s is only <code>~139 Mbps</code> (<code>0.14 Gbps</code>). The pressure point is serving 38k+ tiny lookups/sec at p99 &lt; 60 ms, which is why the daily hot working set (<code>~4 GiB</code> pure Redis RAM under the 5 clicks/link/day assumption) goes into Redis and edge caches — while still provisioning PG read replicas for the cache-miss tail (<code>~7.7k/s</code> peak at 80% hit, <code>~1.9k/s</code> at 95% hit) plus negative caching for 404s (<a href="/courses/system-design/learn?lessonSlug=sysd-4-3-doc-nhanh">Lesson 4.3</a>).<br>
    <em>Follow-up "why" probe:</em> "Then why would you ever partition or shard the database?" → Storage footprint and maintenance: 5 years = 6 billion rows ≈ <code>4.5 TiB</code> per copy (heap + B-tree indexes), where vacuums, index rebuilds, and backups on one monolithic table become painful (and remember to hash-partition <code>links</code> by <code>code</code> so global uniqueness holds in PostgreSQL!).<br>
    <em>Common mistake:</em> Saying "we need Kafka and 20 database shards for 100M writes/month" without dividing by <code>2,592,000</code> seconds/month!</li>
  <li><strong>[Mid / 2–3 years] "A user sets a custom alias <code>/FPT-JobFair</code> to expire in 7 days. Walk me through what happens at minute 1 after expiry, and what happens if someone else tries to claim <code>/fpt-jobfair</code> on Day 8."</strong><br>
    <em>Model answer:</em> At minute 1 after expiry, even if the background cleanup cron has not run yet, <code>GET /FPT-JobFair</code> performs a <strong>lazy expiration check</strong> (<code>now &gt;= expires_at</code>) and immediately returns <code>410 Gone</code> (and evicts/blocks cached redirects). On Day 8, claiming <code>/fpt-jobfair</code> returns <code>409 Conflict</code> for two reasons: case-insensitive uniqueness on <code>custom_aliases.code_lower</code>, and a <strong>tombstone</strong> record preventing alias hijacking of printed QR posters.<br>
    <em>Follow-up "why" probe:</em> "How does your background expiry job avoid full-table scans on 6 billion rows?" → Use a <strong>partial index</strong> <code>ON links (expires_at) WHERE status = &#39;active&#39; AND expires_at IS NOT NULL</code> and update in bounded batches.<br>
    <em>Common mistake:</em> Deleting expired rows with a plain <code>DELETE</code> cron, leaving both a stale window before cron runs and a QR-hijacking vulnerability after.</li>
  <li><strong>[Senior / 3+ years] "Marketing complains 302 origin traffic costs too much during viral launches, yet refuses to lose click counts with 301. How do you solve both?"</strong><br>
    <em>Model answer:</em> Decouple <em>where the redirect is served</em> from <em>where the click is counted</em>. Push the read lookup and <code>302</code> response to an <strong>Edge Worker</strong> (e.g. Cloudflare Workers + KV/cache) so origin QPS drops drastically while every click still hits the edge; emit lightweight click beacons asynchronously from the edge to an ingestion pipeline (<a href="/courses/system-design/learn?lessonSlug=sysd-4-3-doc-nhanh">Lesson 4.3</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-4-4-thong-ke-chong-lam-dung">Lesson 4.4</a>, and <a href="/courses/data-engineering">Data Engineering</a> for ClickHouse analytics). Keep <code>301</code> strictly opt-in for static SEO redirects.<br>
    <em>Follow-up "why" probe:</em> "What about a webhook URL someone shortened that receives <code>POST</code> requests?" → Standard <code>301/302</code> may downgrade <code>POST</code> to <code>GET</code> and drop the body; API-safe redirects require <code>307 Temporary Redirect</code> (or explicitly disallowing non-GET methods on public short links).<br>
    <em>Common mistake:</em> Suggesting <code>302 + Cache-Control: public, max-age=3600</code> without realizing browser/proxy caches will still hide clicks from origin analytics!</li>
</ol>

<h3>Step-by-step: run all three demos locally</h3>
<p>All three demos use built-in Node.js APIs only (zero <code>npm install</code>, works on macOS, Windows, and Linux). <code>node:sqlite</code> works without flags on <strong>Node 22.13+</strong> and <strong>Node 23.4+</strong> (if you are on Node 22.5–22.12, add <code>--experimental-sqlite</code> right after <code>node</code>):</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Run the 100:1 capacity, storage, RAM cache &amp; 3-tier cost sheet</span>
node chay/sysd-4-1-yeu-cau-uoc-luong/01-uoc-luong-tai-chi-phi.mjs

<span class="tok-comment"># 2. Run the live SQLite API contract, alias normalization, lazy expiry &amp; tombstone demo</span>
node chay/sysd-4-1-yeu-cau-uoc-luong/02-hop-dong-alias-het-han.mjs

<span class="tok-comment"># 3. Run the 50,000-click 3-layer cache simulator (301 vs 302 vs 307)</span>
node chay/sysd-4-1-yeu-cau-uoc-luong/03-mo-phong-301-vs-302-thong-ke.mjs</code></pre>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li><strong>Stress-test the capacity model (Demo 1):</strong> Run <code>WRITES_PER_MONTH=200000000 READ_WRITE_RATIO=200 PEAK_MULTIPLIER=15 node chay/sysd-4-1-yeu-cau-uoc-luong/01-uoc-luong-tai-chi-phi.mjs</code>. Record the new peak read QPS, 5-year replicated disk size (TiB), and pure Redis RAM (GiB), and explain in 2 sentences why Redis RAM stays under 25 GiB even as disk reaches ~18 TiB.</li>
  <li><strong>Test stricter validation (Demo 2):</strong> Open <code>chay/sysd-4-1-yeu-cau-uoc-luong/02-hop-dong-alias-het-han.mjs</code>, add <code>&#39;dashboard&#39;</code> and <code>&#39;status&#39;</code> to <code>RESERVED_ALIASES</code>, and add a check rejecting any custom alias shorter than 5 characters for non-admin users. Re-run the script and verify it returns HTTP <code>422 RESERVED_ALIAS</code> for <code>&#39;Dashboard&#39;</code>.</li>
  <li><strong>Amplify corporate/campus proxy caching (Demo 3):</strong> Run <code>TOTAL_CLICKS=100000 CORP_PROXY_SHARE=0.50 DEST_CHANGED_AT=25000 node chay/sysd-4-1-yeu-cau-uoc-luong/03-mo-phong-301-vs-302-thong-ke.mjs</code>. Compare how much analytics loss jumps under default <code>301</code> vs <code>302 + public, max-age=60</code> when half of users sit behind shared campus/corporate proxies.</li>
  <li><strong>Apply to your ongoing portfolio project:</strong> In your own <code>my-system-design-portfolio/</code> design doc, write a 10-line "Requirements, Read/Write Ratio &amp; Redirect Policy" table deciding which routes need <code>302 + no-store</code> vs <code>301</code> and what tombstone retention rule protects your printed QR codes or shared links.</li>
</ol>
<p><strong>Done when:</strong> Step 1 prints <code>231,481.5 req/s</code> peak reads, <code>18.01 TiB</code> disk (RF=2), and <code>15.89 GiB</code> pure Redis RAM; Step 2 blocks <code>Dashboard</code> with <code>422</code>; Step 3 shows default <code>301</code> losing <code>82.7%</code> of clicks (<code>82,734 / 100,000</code>) and sending <code>51,407</code> clicks (<code>68.5%</code>) to the stale URL after click #25,000.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Read-to-Write Ratio (100:1)</span><span class="v">How many read redirects occur per link created; drives cache ROI and read-replica vs write-shard decisions.</span></div>
  <div class="kv"><span class="k">Control Plane vs Data Plane</span><span class="v">Separating authenticated link management (<code>/v1/links</code>) from the ultra-fast public redirect path (<code>GET /{code}</code>) so each has its own SLO and blast radius.</span></div>
  <div class="kv"><span class="k">Heuristically Cacheable (RFC 9110)</span><span class="v">HTTP responses (like <code>301</code> and <code>308</code>) that browsers and proxies may cache automatically even without explicit <code>Cache-Control</code> headers.</span></div>
  <div class="kv"><span class="k">Lazy Expiration</span><span class="v">Checking <code>now &gt;= expires_at</code> synchronously during <code>GET /{code}</code> so expired links return <code>410 Gone</code> immediately without waiting for a cron job.</span></div>
  <div class="kv"><span class="k">Tombstone</span><span class="v">Keeping an expired or deleted code reserved in the database (instead of hard-deleting it) so attackers cannot hijack printed QR codes or old shared links.</span></div>
  <div class="kv"><span class="k">Idempotency-Key</span><span class="v">A client-generated token sent on <code>POST /v1/links</code> so network retries return the exact original link instead of creating duplicates or false <code>409</code> errors.</span></div>
  <div class="kv"><span class="k">Optimistic Locking (<code>If-Match</code>)</span><span class="v">Sending the current <code>ETag</code> version on <code>PATCH</code> so concurrent edits fail safely with <code>412 Precondition Failed</code> instead of silently overwriting each other.</span></div>
  <div class="kv"><span class="k">Partial Index</span><span class="v">A PostgreSQL index filtered by a <code>WHERE</code> clause (e.g., only active rows with non-null <code>expires_at</code>) to keep index size tiny and background expiry sweeps fast.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>A <strong>100:1 read/write URL shortener</strong> at 100M links/month is <em>not</em> write-bound (<code>38.6 writes/s</code> avg) or bandwidth-bound (<code>0.14 Gbps</code> peak egress); it is <strong>read-concurrency and 5-year storage-bound</strong> (<code>38,580</code> peak reads/s, <code>9.00 TiB</code> replicated disk). Pure Redis RAM (~<code>3.97 GiB</code> at our <code>5</code> clicks/link/day assumption) scales inversely with clicks/link/day, and you still must size PG read replicas for cache misses (<code>~7.7k/s</code> peak at 80% hit, <code>~1.9k/s</code> at 95% hit) plus negative caching for <code>404</code>s.</li>
  <li>Size your architecture honestly using rough order-of-magnitude cost tiers (±30–50%): a personal site like <code>cuongthai.com</code> fits on <strong>1 VPS (~$15–$25/mo)</strong>, 50 universities fit on Managed PG + Redis + Cloudflare (~$250–$450/mo), and only global billion-link scale justifies sharding and edge clusters (~$4,000–$8,000/mo).</li>
  <li>Separate the <strong>Control Plane</strong> (<code>/v1/links</code>) from a cookie-free <strong>Data Plane</strong> short domain (<code>go.…</code>), and <strong>split namespaces</strong>: case-sensitive <code>links(code)</code> (hash-partition-ready, preserving <code>62^7</code> space) vs unpartitioned case-insensitive <code>custom_aliases(code_lower)</code>. Pair write-time <code>URL</code> parser checks with fetch-time DNS/IP validation and periodic re-scans against DNS rebinding and hijacked domains.</li>
  <li>Combine <strong>lazy expiration on read</strong> (immediate <code>410 Gone</code>) with <strong>background sweep + tombstones</strong> so expired QR codes and posters can never be re-registered by attackers.</li>
  <li>Default to <strong><code>302 Found + Cache-Control: private, no-store</code></strong> for tracked, editable links; in Demo 3&#39;s 24h-cache / 22,000-browser scenario, default <code>301</code> cut origin load by <code>69.4%</code> at the cost of losing <code>69.4%</code> of analytics and stranding <code>68.1%</code> of post-edit clicks on a broken URL (real browsers often cache <code>301</code> even longer).</li>
  <li>Next step: in <a href="/courses/system-design/learn?lessonSlug=sysd-4-2-sinh-ma">Lesson 4.2</a>, we design collision-free distributed short-code generators across multiple servers without exposing guessable sequences.</li>
</ul>

<a class="link-card" href="https://github.com/donnemartin/system-design-primer" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">System Design Primer (GitHub)</span><span class="lc-sub">Classic reference for back-of-the-envelope capacity planning and the Pastebin/Bit.ly URL shortener case study.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Official Documentation</span><span class="lc-sub">Reference for generated columns, unique constraints, CHECK rules, and partial indexes used in our links schema.</span></span>
</a>
<a class="link-card" href="https://stripe.com/blog/idempotency" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering — Designing robust and predictable APIs with idempotency</span><span class="lc-sub">How production APIs implement Idempotency-Key safely so network retries never create duplicate resources.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google Site Reliability Engineering (SRE Book)</span><span class="lc-sub">Official guide to defining 99.9% vs 99.99% availability SLOs and decoupling read vs write error budgets.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Documentation</span><span class="lc-sub">Built-in WHATWG URL parser, node:sqlite (DatabaseSync), and node:crypto APIs used in all three local demos.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 4 · Bài 4.1 · Case study: rút gọn link ở quy mô lớn</span>
<h2>Yêu cầu, ước lượng và API cho dịch vụ rút gọn link chạy thật</h2>
<p class="lead">Thoạt nhìn, dịch vụ rút gọn link (URL shortener) trông quá dễ — chỉ là một bảng 2 cột ánh xạ mã ngắn sang URL dài. Nhưng ngay khi bạn bước ra khỏi bài vẽ hộp 45 phút phỏng vấn sang một hệ chạy thật gánh <strong>100 triệu link mới/tháng</strong> và <strong>10 tỉ lượt chuyển hướng/tháng</strong> (<strong>tỉ lệ đọc/ghi 100:1</strong>), những lựa chọn tưởng như nhỏ ở Ngày 1 sẽ biến thành ràng buộc sống còn: mã tuỳ chỉnh (custom alias) trùng chữ hoa/thường ra sao, vì sao tái sử dụng mã đã hết hạn sẽ biến mã QR in trên áp-phích thành bẫy lừa đảo, và vì sao chọn nhầm <code>301</code> thay vì <code>302</code> âm thầm xoá sổ phần lớn thống kê lượt bấm. Học xong bài này, bạn sẽ tự chạy bảng ước lượng tải và chi phí bằng Node.js, thiết kế hợp đồng REST và lược đồ PostgreSQL có chống tạo trùng (idempotency), hết hạn lười (lazy expiration) kèm bia mộ (tombstone), và đo tận mắt hệ quả của <code>301</code> vs <code>302</code> vs <code>307</code> trên 50.000 lượt bấm mô phỏng.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/api-design/learn?lessonSlug=api-11-2-rut-gon-link">API &amp; System Design — 11.2 Phỏng vấn: rút gọn link (1)</a> và <a href="/courses/api-design/learn?lessonSlug=api-11-2-chuyen-huong">11.3 Phỏng vấn: rút gọn link (2)</a>: bạn đã luyện khung trả lời phỏng vấn 45 phút cho dịch vụ rút gọn link CLB trường, hợp đồng cơ bản (<code>POST /v1/links</code>, <code>GET /{code}</code>), đo trùng mã trên 1 triệu mã ngẫu nhiên, và thấy qua Chromium trên 10 lượt bấm rằng <code>301</code> bị trình duyệt cache. Chương này <strong>KHÔNG</strong> giảng lại phần phỏng vấn đó — mà đi thẳng vào thiết kế <strong>LinkScale</strong> (dịch vụ rút gọn link sản phẩm thật có tên miền riêng như <code>go.labflow.edu.vn</code>) tới tận con số ước lượng, bảng chi phí 3 quy mô, ràng buộc lược đồ PostgreSQL, vòng đời bia mộ, khoá lạc quan, góc tấn công bảo mật và mô phỏng cache nhiều tầng.</p></div>

<h3>1. Từ bài vẽ phỏng vấn sang yêu cầu &amp; SLO của hệ chạy thật</h3>

<p>Trong phòng phỏng vấn, nói "đọc nhiều, thêm Redis, trả 302" là đủ nhận một cái gật đầu. Ở hệ chạy thật, yêu cầu mơ hồ sẽ biến thành cuộc gọi trực sự cố lúc nửa đêm. Trước khi vẽ bất kỳ chiếc hộp nào — áp dụng khung của <a href="/courses/system-design/learn?lessonSlug=sysd-0-2-yeu-cau">Bài 0.2</a> và <a href="/courses/system-design/learn?lessonSlug=sysd-1-4-slo-budget">Bài 1.4</a> — bạn phải chốt chặt <strong>yêu cầu chức năng (functional requirements)</strong>, <strong>mục tiêu chất lượng dịch vụ (SLO — Service Level Objective)</strong> và <strong>những thứ cố tình KHÔNG làm (non-goals)</strong>.</p>

<p><strong>Liên tưởng đời thường:</strong> Hãy hình dung dịch vụ rút gọn link như <strong>bưu cục chuyển tiếp thư của cả thành phố</strong>. Tạo link mới giống như khách ra quầy đăng ký địa chỉ chuyển tiếp mới (thi thoảng mới có, cần soi kỹ giấy tờ và chống giả mạo). Bấm link rút gọn giống như hàng triệu lá thư chạy qua băng chuyền phân loại mỗi giờ (diễn ra <strong>nhiều gấp 100 lần</strong>, phải xong trong vài mili-giây, chỉ sai 1% là thất lạc hàng loạt). Nếu bưu cục cho người lạ đăng ký lại số hộp thư cũ chỉ một tuần sau khi công ty cũ đóng cửa, mọi sao kê ngân hàng gửi tới số hộp thư cũ sẽ lặng lẽ rơi vào tay người lạ!</p>

<table>
  <thead>
    <tr>
      <th>Khía cạnh</th>
      <th>Bản phỏng vấn 45 phút (api-design Ch11)</th>
      <th>Thiết kế hệ chạy thật (LinkScale — Chương 4)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Quy mô &amp; độ lệch tải</strong></td>
      <td>Nói chung chung đọc:ghi 100:1, tính QPS trung bình.</td>
      <td>100 triệu ghi/tháng, 10 tỉ đọc/tháng (100:1) + <strong>đỉnh bùng nổ 10×</strong> khi chạy chiến dịch + lệch Pareto 80/20 cho link nóng (<a href="/courses/system-design/learn?lessonSlug=sysd-4-3-doc-nhanh">Bài 4.3</a>).</td>
    </tr>
    <tr>
      <td><strong>Link tuỳ chỉnh (alias)</strong></td>
      <td>"Kiểm từ dành riêng và chỉ mục unique."</td>
      <td>Tách hai không gian tên: mã ngẫu nhiên Base62 phân biệt hoa/thường (<code>links.code</code>) vs custom alias không phân biệt hoa/thường (<code>custom_aliases.code_lower</code>), chặn giả mạo Unicode/Punycode, tách tên miền ngắn khỏi tên miền app chính.</td>
    </tr>
    <tr>
      <td><strong>Hết hạn &amp; xoá link</strong></td>
      <td>"Gắn <code>expires_at</code>, hết hạn trả 410."</td>
      <td><strong>Kiểm tra lười khi đọc (lazy expiry)</strong> không trễ dù cron chưa chạy + quét nền theo lô + <strong>giữ bia mộ (tombstone)</strong> chống kẻ xấu chiếm mã QR/poster cũ.</td>
    </tr>
    <tr>
      <td><strong>Độ tin cậy đường ghi</strong></td>
      <td>Một lệnh <code>POST /v1/links</code> chạy xuôi.</td>
      <td><code>Idempotency-Key</code> chống sinh 2 mã khi Wi-Fi rớt + khoá lạc quan <code>ETag</code>/<code>If-Match</code> chống ghi đè khi hai người cùng sửa đích.</td>
    </tr>
    <tr>
      <td><strong>301 vs 302</strong></td>
      <td>"Dùng 302 để đếm lượt bấm."</td>
      <td>Chính sách theo từng link (<code>302 + private, no-store</code> vs <code>301</code> vs cache biên ngắn), định lượng rõ QPS gốc, egress, tỉ lệ mất thống kê và hỏng link khi sửa đích.</td>
    </tr>
    <tr>
      <td><strong>Lạm dụng &amp; vận hành</strong></td>
      <td>Nhắc ngắn gọn danh sách chặn.</td>
      <td>Công tắc ngắt khẩn (<code>451</code>/<code>410</code>), chặn XSS/SSRF/vòng lặp tự trỏ/user@host, cô lập cookie tên miền, mô hình chi phí từ 1 VPS tới quy mô toàn cầu.</td>
    </tr>
  </tbody>
</table>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Chức năng cốt lõi</span><span class="lz-v">Tạo mã ngẫu nhiên hoặc mã tuỳ chỉnh (custom alias); chuyển hướng <code>GET /{code}</code>; tuỳ chọn thời hạn hết hạn (TTL); sửa URL đích (chỉ áp dụng cho link <code>302</code>); xoá mềm / khoá khẩn link lừa đảo; xem thống kê lượt bấm theo link.</span></div>
  <div class="lz-layer"><span class="lz-k">SLO Đường đọc (nóng)</span><span class="lz-v">Độ sẵn sàng <strong>99,99%</strong> (chỉ được hỏng <strong>4,32 phút/tháng</strong> theo sách Google SRE); độ trễ chuyển hướng <strong>p95 &lt; 25 ms</strong>, <strong>p99 &lt; 60 ms</strong>.</span></div>
  <div class="lz-layer"><span class="lz-k">SLO Đường ghi (quản trị)</span><span class="lz-v">Độ sẵn sàng <strong>99,9%</strong> (<strong>43,2 phút/tháng</strong>); độ trễ tạo/sửa <strong>p95 &lt; 150 ms</strong>. Link cũ vẫn phải chuyển hướng bình thường kể cả khi API tạo link đang lỗi!</span></div>
  <div class="lz-layer"><span class="lz-k">Bền dữ liệu &amp; Nhất quán</span><span class="lz-v">Tạo link đòi hỏi <strong>nhất quán mạnh (strong consistency)</strong>: vừa nhận <code>201 Created</code> là bấm được ngay. Bộ đếm lượt bấm chấp nhận <strong>nhất quán sau (eventual consistency)</strong> trễ vài giây tới vài phút (<a href="/courses/system-design/learn?lessonSlug=sysd-4-4-thong-ke-chong-lam-dung">Bài 4.4</a>).</span></div>
  <div class="lz-layer"><span class="lz-k">Phi mục tiêu (bản v1)</span><span class="lz-v">Chưa làm chia luồng A/B theo quốc gia/thiết bị, không để server tự tải ảnh chụp trang đích (tránh mở cửa SSRF — <a href="/courses/web-security/learn?lessonSlug=sec-6-1-ssrf">Web Security 6.1</a>), không cho tái sử dụng ngay alias đã xoá.</span></div>
</div>

<h3>2. Ước lượng có số và chi phí: tỉ lệ đọc/ghi 100:1 thực sự kéo theo điều gì?</h3>

<p>Đừng bao giờ đoán mò xem mình có cần phân mảnh (sharding), Redis Cluster hay Cloudflare Workers hay không — hãy tính ra con số trước (<a href="/courses/system-design/learn?lessonSlug=sysd-1-1-uoc-luong">Bài 1.1</a> và <a href="/courses/system-design/learn?lessonSlug=sysd-1-3-chi-phi">Bài 1.3</a>). Giả sử hệ mục tiêu <strong>LinkScale</strong> tạo <strong>100.000.000 link mới mỗi tháng</strong> với <strong>tỉ lệ đọc/ghi 100:1</strong> (10 tỉ lượt chuyển hướng/tháng), hệ số <strong>đỉnh 10×</strong> khi có chiến dịch hoặc bài đăng lan truyền, và thời gian lưu trữ <strong>5 năm</strong>.</p>

<p>Điểm đặc biệt của rút gọn link so với video hay chat: mỗi bản ghi cực nhỏ (<strong>~500 byte</strong> gồm 24 byte tiêu đề dòng PostgreSQL, 8 byte ID, 10 byte mã ngắn, ~120 byte URL trung bình, chủ sở hữu/thời gian/trạng thái), và mỗi phản hồi HTTP <code>302</code> hầu như không có phần thân — chỉ tốn <strong>~450 byte</strong> header! Hãy chạy bộ tính ước lượng thật (<code>chay/sysd-4-1-yeu-cau-uoc-luong/01-uoc-luong-tai-chi-phi.mjs</code>) để mọi giả định đều minh bạch và bạn sửa được ngay bằng biến môi trường:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-4-1-yeu-cau-uoc-luong/01-uoc-luong-tai-chi-phi.mjs (hàm tính cốt lõi)</span>
<span class="tok-comment">// Sửa giả định: WRITES_PER_MONTH=200000000 READ_WRITE_RATIO=200 PEAK_MULTIPLIER=15 node chay/sysd-4-1-yeu-cau-uoc-luong/01-uoc-luong-tai-chi-phi.mjs</span>
function estimateScale(name, writesPerMonth, rwRatio, peakMult) {
  const readsPerMonth = writesPerMonth * rwRatio;
  const writeQpsAvg = writesPerMonth / SECONDS_PER_MONTH;     <span class="tok-comment">// 30 * 24 * 3600 = 2.592.000 giây</span>
  const writeQpsPeak = writeQpsAvg * peakMult;
  const readQpsAvg = readsPerMonth / SECONDS_PER_MONTH;
  const readQpsPeak = readQpsAvg * peakMult;

  const totalLinks = writesPerMonth * 12 * YEARS;             <span class="tok-comment">// tầm nhìn 5 năm</span>
  const rawTableBytes = totalLinks * ROW_BYTES;               <span class="tok-comment">// ~500 B/dòng gồm cả header PG</span>
  const indexBytes = rawTableBytes * INDEX_OVERHEAD_RATIO;    <span class="tok-comment">// +65% cho các chỉ mục B-tree</span>
  const totalDiskBytes = (rawTableBytes + indexBytes) * REPLICATION_FACTOR;

  <span class="tok-comment">// Quy tắc Pareto 80/20: GIẢ ĐỊNH TỰ ĐẶT = ~5 click/link hoạt động/ngày (RAM tỉ lệ nghịch: 2 click/ngày -&gt; RAM x2.5)</span>
  const dailyUniqueLinks = Math.min(totalLinks, (readsPerMonth / 30) / AVG_CLICKS_PER_ACTIVE_LINK_DAY);
  const cacheRamBytes = dailyUniqueLinks * CACHE_HOT_FRACTION * CACHE_ENTRY_BYTES;
  const dbMissPeakAt80 = readQpsPeak * 0.20;  <span class="tok-comment">// hit 80% -&gt; 20% miss rơi xuống PG replica</span>
  const dbMissPeakAt95 = readQpsPeak * 0.05;  <span class="tok-comment">// hit 95% -&gt; 5% miss rơi xuống PG replica</span>

  const readEgressMbpsPeak = (readQpsPeak * REDIRECT_RESP_BYTES * 8) / 1e6;
  const monthlyEgressTB = (readsPerMonth * REDIRECT_RESP_BYTES) / 1e12;
  return { name, writeQpsAvg, writeQpsPeak, readQpsAvg, readQpsPeak, totalLinks, totalDiskBytes, cacheRamBytes, dbMissPeakAt80, dbMissPeakAt95, readEgressMbpsPeak, monthlyEgressTB };
}</code></pre>

<p>Output chạy thật trên máy soạn (macOS arm64, Node v26.8.1 — phép tính tất định, chạy trên máy bạn sẽ ra đúng y hệt):</p>

<div class="out">=== PHAN A: UOC LUONG CHI TIET HE THONG RUT GON LINK (GIA DINH CONG KHAI) ===
Gia dinh: 100,000,000 link moi/thang | Doc:Ghi = 100:1 | Dinh = 10x | Luu tru = 5 nam
          500 B/dong (+65% chi muc, RF=2) | Cache top 20% (320 B/muc, gia dinh 5 click/link/ngay)

1) Luu luong (QPS):
   - Ghi (POST /v1/links) : TB = 38.6 req/s | Dinh (10x) = 385.8 req/s
   - Doc (GET /{code})    : TB = 3,858.0 req/s | Dinh (10x) = 38,580.2 req/s
   - Tong luot bam/thang  : 10,000,000,000 redirects/thang (~333,333,333/ngay)

2) Dung luong luu tru (5 nam):
   - Tong so ban ghi      : 6,000,000,000 link
   - Bang chinh (heap)    : 2.73 TiB (3.00 TB thap phan)
   - Chi muc B-tree       : 1.77 TiB
   - 1 ban sao hoan chinh : 4.50 TiB
   - Tong dia (RF=2)      : 9.00 TiB

3) Bo nho RAM Cache &amp; tai miss xuong DB (gia dinh tu dat: 5 click/link/ngay):
   - So link nong can giu : 13,333,333 muc (neu chi 2 click/ngay -&gt; RAM x2.5 = 9.93 GiB)
   - RAM Redis thuan      : 3.97 GiB (nen cap &gt;= 5.56 GiB de tranh eviction)
   - Tai miss xuong PG    : Hit 80% -&gt; 7,716.0 req/s dinh | Hit 95% -&gt; 1,929.0 req/s dinh (+ can negative cache cho 404)

4) Bang thong mang (chua tinh payload trang dich - chi tinh HTTP 302 tu shortener):
   - Ingress ghi (TB)     : 0.20 Mbps
   - Egress doc (TB/Dinh) : 13.89 Mbps TB | 138.89 Mbps dinh (0.14 Gbps)
   - Tong egress/thang    : 4.50 TB/thang

5) Danh doi 301 vs 302 o quy mo nay (gia dinh minh hoa: 35% luot bam bi cache boi trinh duyet/proxy):
   - Dung 302 (no-store)  : Origin ganh 38,580 req/s dinh | 4.50 TB/thang | Mat 0% click
   - Dung 301 (cacheable) : Giam -13,503 req/s dinh &amp; -1.58 TB/thang | MAT 3,500,000,000 click/thang!

=== PHAN B: SO SANH 3 MUC QUY MO -&gt; KIEN TRUC &amp; CHI PHI THAM KHAO ===
(Chi phi la uoc chung cua tac gia, sai so +-30-50% tuy nha cung cap/vung, chua gom nhan su.)
Quy mo                      Ghi/s(TB)  Doc/s(Dinh)    Dia 5 nam   RAM Cache  Chi phi/thang   Kien truc phu hop
------------------------------------------------------------------------------------------------------------------------------
A. cuongthai.com / Do an        0.004          3.9     0.92 GiB     0.4 MiB  $15 - $25       1 VPS 6GB (nginx+Express+PG+Redis)
B. LabFlow 50 truong             1.93      1,929.0   461.00 GiB   203.5 MiB  $250 - $450     Managed PG + Redis 2GB + 2 App + CF
C. LinkScale toan cau           38.58     38,580.2     9.00 TiB    3.97 GiB  $4,000 - $8,000 PG phan manh + Redis Cluster + Edge</div>

<p><strong>Lưu ý minh bạch về cột Chi phí/tháng (Phần B):</strong> Các con số <code>$15–$25</code>, <code>$250–$450</code> và <code>$4.000–$8.000/tháng</code> ở bảng trên là <strong>ước chừng của tác giả</strong> với <strong>khoảng sai số ±30–50%</strong> tuỳ nhà cung cấp cloud/VPS, vùng máy chủ, gói cam kết năm và biểu giá egress (chưa gồm lương kỹ sư vận hành). Dưới đây là bảng cấu phần tham chiếu để bạn tự thay đơn giá thực tế từ trang giá của nhà cung cấp mình chọn (<a href="/courses/system-design/learn?lessonSlug=sysd-1-3-chi-phi">Bài 1.3</a>):</p>

<table>
  <thead>
    <tr>
      <th>Mức quy mô</th>
      <th>Ước chừng của tác giả (Sai số)</th>
      <th>Cấu phần hạ tầng tham chiếu làm cơ sở ước tính</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>A. Cá nhân / Đồ án</strong></td>
      <td><code>$15–$25/tháng</code> (±30%)</td>
      <td>1 VPS (4–8 GB RAM, 2–4 vCPU, 80–160 GB NVMe, phân khúc Hetzner/DigitalOcean/Vultr) + Cloudflare Free DNS/proxy + backup nhẹ trên R2/object storage.</td>
    </tr>
    <tr>
      <td><strong>B. LabFlow (50 trường)</strong></td>
      <td><code>$250–$450/tháng</code> (±30–40%)</td>
      <td>Managed PostgreSQL (~4 vCPU, 8–16 GB RAM, 500 GB SSD + standby: ~$120–$220) + Managed Redis 2 GB (~$30–$60) + 2 máy app stateless (~$40–$80) + Cloudflare Pro/Workers &amp; log (~$60–$90).</td>
    </tr>
    <tr>
      <td><strong>C. LinkScale (Toàn cầu)</strong></td>
      <td><code>$4.000–$8.000/tháng</code> (±40–50%)</td>
      <td>Managed PG phân mảnh/partition Primary + read replicas (~9 TiB NVMe + IOPS cao: ~$2.500–$4.500) + Redis Cluster HA (cấp 16–32 GB để dự phòng: ~$400–$800) + cụm app autoscale (~$500–$1.200) + Edge Workers/CDN cho 10 tỉ req/tháng &amp; 4,5 TB egress (~$600–$1.500).</td>
    </tr>
  </tbody>
</table>

<p>Bốn kết luận kiến trúc đập thẳng vào mắt từ bảng số trên — giúp bạn không bao giờ vẽ kiến trúc thừa thãi:</p>
<ul>
  <li><strong>Ghi cực nhẹ; đọc mới là trung tâm:</strong> Kể cả ở mức <strong>100 triệu link mới/tháng</strong>, tốc độ ghi trung bình chỉ là <strong><code>38,6 req/s</code></strong> (đỉnh 10× là <code>385,8 req/s</code>). Một máy PostgreSQL Primary cấu hình tốt dư sức gánh tốc độ ghi đó — bạn <em>không</em> phân mảnh vì tốc độ ghi 38 req/s; lý do phải phân vùng/phân mảnh ở quy mô này là <strong>6 tỉ dòng / 4,50 TiB mỗi bản sao</strong> để chỉ mục B-tree, backup và <code>VACUUM</code> không trở thành ác mộng (<a href="/courses/system-design/learn?lessonSlug=sysd-3-1-csdl">Bài 3.1</a>).</li>
  <li><strong>Đĩa thì khổng lồ, RAM nóng thì nhỏ — NHƯNG phải kiểm độ nhạy giả định VÀ tải miss rơi xuống DB:</strong> Sau 5 năm, tổng đĩa nhân đôi lên tới <strong><code>9,00 TiB</code></strong>, trong khi giữ top 20% link hoạt động trong ngày cần <strong><code>3,97 GiB</code></strong> RAM Redis thuần (nên cấp <code>≥ 5,56 GiB</code>). Cần nắm chắc hai điểm mấu chốt: (1) con số <code>13,3 triệu mục</code> và <code>3,97 GiB</code> phụ thuộc thẳng vào <strong>giả định tự đặt ~5 lượt bấm/link hoạt động/ngày</strong> — RAM tỉ lệ <strong>nghịch</strong> với con số này (đổi thành <code>2</code> lượt bấm/ngày qua <code>AVG_CLICKS_PER_ACTIVE_LINK_DAY=2</code> thì RAM tăng <strong>2,5× lên <code>9,93 GiB</code></strong>!); và (2) cache 20% tập link theo quy tắc 80/20 chỉ cho <strong>hit ratio ≈ 80%</strong>, nghĩa là <strong>20% × 38.580 ≈ <code>7.716 req/s</code> đỉnh</strong> vẫn trượt cache và rơi xuống PostgreSQL read replica (kể cả khi đạt <strong>hit 95%</strong>, vẫn còn <strong><code>1.929 req/s</code> đỉnh</strong> chạm DB). Ngoài ra, bắt buộc phải có <strong>cache âm (negative cache) cho <code>404</code></strong> (TTL ngắn hoặc Bloom filter — xem <a href="/courses/system-design/learn?lessonSlug=sysd-4-3-doc-nhanh">Bài 4.3</a>) để bot quét mã rác không xuyên thủng Redis đập thẳng vào replica. Dù đã trừ phần miss đó, cache (<a href="/courses/system-design/learn?lessonSlug=sysd-3-2-cache">Bài 3.2</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-4-3-doc-nhanh">Bài 4.3</a>) vẫn là tầng cho ROI cao nhất của dịch vụ rút gọn link.</li>
  <li><strong>Băng thông KHÔNG phải nút thắt (và ghi rõ mọi giả định):</strong> Ngay ở đỉnh <code>38.580 lượt chuyển hướng/giây</code>, băng thông ra (egress) chỉ là <strong><code>138,89 Mbps</code> (<code>0,14 Gbps</code>)</strong> và <strong><code>4,50 TB/tháng</code></strong> — quá bé so với phát video (Chương 11). Nút thắt thật sự nằm ở <strong>số request mỗi giây (bắt tay TCP/TLS, pool kết nối, khoá nóng — hot key)</strong> chứ không phải đường truyền megabit! Tương tự, ở mục 5 của Demo 1, con số <strong><code>35%</code> lượt bấm bị cache</strong> (cho ra <code>-13.503 req/s</code> đỉnh và <code>-1,58 TB/tháng</code>) cũng chỉ là <strong>giả định minh hoạ</strong> (sửa được qua <code>REPEAT_CLICK_SHARE</code>) — sang Demo 3 ta sẽ mô phỏng tỉ lệ này thay đổi ra sao theo số trình duyệt và proxy chia sẻ.</li>
  <li><strong>Chọn kiến trúc đúng cỡ (Phần B):</strong> Với web cá nhân hay đồ án sinh viên (Mức A: <code>10.000</code> link/tháng → đỉnh <code>3,9</code> đọc/giây, <code>0,92 GiB</code> cho 5 năm, <code>0,4 MiB</code> cache), <strong>1 VPS 6 GB RAM (ước chừng $15–$25/tháng)</strong> là thừa sức (<a href="/courses/system-design/learn?lessonSlug=sysd-2-1-mot-may">Bài 2.1</a>). Ngay cả LabFlow cho 50 trường đại học (Mức B: <code>5 triệu</code> link/tháng → đỉnh <code>1.929</code> đọc/giây, <code>203,5 MiB</code> RAM nóng) vẫn chạy êm trên 1 Managed PostgreSQL + Redis 2 GB + 2 máy app sau Cloudflare.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Định cỡ hạ tầng theo mức trung bình 100:1 thay vì đỉnh bùng nổ của một link.</strong> Con số trung bình <code>3.858 req/s</code> nghe có vẻ hiền cho tới 20:00 tối khi một KOL hoặc trang thông báo của trường đăng MỘT link rút gọn cho 200.000 người. Lưu lượng không tăng đều trên 100 triệu link — mà <strong>đúng MỘT mã ngắn duy nhất</strong> đột ngột hứng hàng chục nghìn request/giây! Luôn tính công suất app/cache cho đỉnh <code>10×</code> và thiết kế cơ chế chống nóng một khoá (hot key — học kỹ ở <a href="/courses/system-design/learn?lessonSlug=sysd-4-3-doc-nhanh">Bài 4.3</a>).</p></div>

<h3>3. Hợp đồng API sản phẩm, lược đồ PostgreSQL &amp; luồng dữ liệu</h3>

<p>Vì đường đọc nặng gấp 100 lần đường ghi, các hệ chạy thật tách rạch ròi <strong>Mặt phẳng điều khiển (Control Plane)</strong> — API JSON cần đăng nhập dưới <code>/v1/links</code> — khỏi <strong>Mặt phẳng dữ liệu (Data Plane)</strong> — đầu chuyển hướng công khai siêu mỏng <code>GET /{code}</code>. Thậm chí, ở công ty người ta đặt chúng trên <strong>hai tên miền tách biệt</strong>: ví dụ <code>api.labflow.edu.vn/v1/links</code> cho bảng quản trị/API, và tên miền ngắn không dùng cookie <code>go.labflow.edu.vn/{code}</code> cho chuyển hướng.</p>

<p><strong>Vì sao phải tách tên miền?</strong> Thứ nhất, nếu kẻ xấu lọt được một link lừa đảo (phishing) qua bộ lọc và bị Google Safe Browsing gắn cờ cảnh báo đỏ, tên miền ứng dụng chính của bạn (<code>labflow.edu.vn</code> hoặc <code>cuongthai.com</code>) <em>không</em> bị vạ lây chặn truy cập. Thứ hai, trình duyệt sẽ không gửi kèm cookie phiên đăng nhập của trang chính sang <code>go.labflow.edu.vn</code>, vừa tiết kiệm hàng trăm byte header trên 10 tỉ request, vừa loại bỏ rủi ro rò rỉ cookie phiên.</p>

<h4>Hợp đồng REST hoàn chỉnh cho bản chạy thật</h4>
<table>
  <thead>
    <tr>
      <th>Endpoint</th>
      <th>Header / Đầu vào quan trọng</th>
      <th>Thành công</th>
      <th>Mã lỗi sản phẩm &amp; ý nghĩa</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>POST /v1/links</code></td>
      <td><code>Authorization: Bearer …</code>, <code>Idempotency-Key</code>, <code>{ url, alias?, ttlSeconds?, redirectType? }</code></td>
      <td><code>201 Created</code> + <code>Location</code> + <code>ETag: "v1"</code></td>
      <td><code>401</code> chưa đăng nhập · <code>409</code> alias đã dùng / đang giữ bia mộ · <code>422</code> URL độc hại / từ dành riêng / trùng Idempotency-Key nhưng lệch payload · <code>429</code> + <code>Retry-After</code></td>
    </tr>
    <tr>
      <td><code>GET /v1/links/{code}</code></td>
      <td><code>Authorization</code> (chỉ chủ sở hữu)</td>
      <td><code>200 OK</code> + <code>ETag</code></td>
      <td><code>404</code> không tồn tại HOẶC của người khác (không trả <code>403</code> để tránh lộ sự tồn tại)</td>
    </tr>
    <tr>
      <td><code>PATCH /v1/links/{code}</code></td>
      <td><code>Authorization</code>, <strong><code>If-Match: "v1"</code></strong>, <code>{ url?, ttlSeconds? }</code></td>
      <td><code>200 OK</code> + <code>ETag: "v2"</code> mới</td>
      <td><code>409</code> cấm sửa đích của link <code>301</code> vĩnh viễn (tuỳ chọn siết chặt) · <code>410</code> link đã hết hạn/xoá · <code>412 Precondition Failed</code> phiên bản cũ · <code>422</code> URL không hợp lệ</td>
    </tr>
    <tr>
      <td><code>DELETE /v1/links/{code}</code></td>
      <td><code>Authorization</code></td>
      <td><code>204 No Content</code></td>
      <td>Xoá mềm sang <code>status=&#39;deleted&#39;</code> + giữ bia mộ; các lệnh <code>GET /{code}</code> về sau trả <code>410 Gone</code></td>
    </tr>
    <tr>
      <td><code>GET /{code}</code></td>
      <td>Công khai (tên miền ngắn, không cookie)</td>
      <td><code>302 Found</code> (hoặc <code>301</code>) + <code>Location</code> + <code>Cache-Control</code> tường minh</td>
      <td><code>404</code> chưa từng tồn tại · <code>410 Gone</code> hết hạn hoặc đã xoá · <code>451 Unavailable For Legal Reasons</code> bị khoá do lừa đảo/vi phạm</td>
    </tr>
  </tbody>
</table>

<h4>Luồng dữ liệu đầu-cuối: Đường ghi vs Đường đọc</h4>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Ghi 1 · Chốt cửa</span><span class="lz-t">Xác thực + Rate Limit + Idempotency</span><span class="lz-d">Kiểm token, trừ hạn mức tạo link (<a href="/courses/system-design/learn?lessonSlug=sysd-5-1-thuat-toan">Bài 5.1</a>), rồi tra <code>(owner_id, Idempotency-Key)</code> để lần gửi lại khi rớt mạng trả về đúng kết quả <code>201</code> cũ thay vì đẻ thêm mã rác.</span></div>
  <div class="lz-step"><span class="lz-k">Ghi 2 · Chuẩn hoá</span><span class="lz-t">Kiểm duyệt URL &amp; Alias</span><span class="lz-d">Lớp chặn đầu tiên: phân tích bằng bộ phân tích <code>URL</code> chuẩn, chỉ nhận <code>http/https</code>, chặn IP nội bộ/loopback, vòng lặp tự trỏ, <code>user:pass@</code>, giả mạo Punycode (không coi kiểm lúc ghi là đủ — phải kiểm lại IP khi worker fetch và quét lại link cũ định kỳ); chuyển alias về chữ thường và chặn từ dành riêng.</span></div>
  <div class="lz-step"><span class="lz-k">Ghi 3 · Chốt CSDL</span><span class="lz-t">Tách 2 bảng + UNIQUE</span><span class="lz-d">Ghi mã ngẫu nhiên Base62 vào bảng <code>links</code> với <code>PRIMARY KEY (code)</code> phân biệt hoa/thường (giữ đủ <code>62^7</code> — xem <a href="/courses/system-design/learn?lessonSlug=sysd-4-2-sinh-ma">Bài 4.2</a>), và ghi custom alias vào bảng nhỏ không partition <code>custom_aliases</code> có <code>UNIQUE(code_lower)</code>. Không bao giờ chỉ dựa vào <code>if (!exists) insert</code>!</span></div>
  <div class="lz-step"><span class="lz-k">Đọc · Đường nóng</span><span class="lz-t">Cache → Kiểm hết hạn lười → Chuyển hướng</span><span class="lz-d"><code>GET /{code}</code> tra mã ngẫu nhiên khớp chính xác hoa/thường trước, không thấy mới tra <code>custom_aliases</code> theo <code>code_lower</code> (qua Redis/Edge ở <a href="/courses/system-design/learn?lessonSlug=sysd-4-3-doc-nhanh">Bài 4.3</a>), kiểm <code>status=&#39;active&#39;</code> và <code>now &lt; expires_at</code> <em>trước khi</em> trả <code>302</code>, đồng thời đẩy sự kiện click chạy nền (<a href="/courses/system-design/learn?lessonSlug=sysd-4-4-thong-ke-chong-lam-dung">Bài 4.4</a>).</span></div>
</div>

<h4>Lược đồ PostgreSQL 16+/18 chạy thật (DDL minh hoạ — tách 2 không gian tên)</h4>
<p><em>(Đoạn SQL dưới đây là DDL PostgreSQL minh hoạ — không chạy trực tiếp trong bài vì môi trường soạn không bật máy chủ PostgreSQL; mô hình tách 2 bảng tương đương, bảng idempotency, khoá lạc quan và bia mộ đã chạy thật trên <code>node:sqlite</code> ở Demo 2 ngay phía dưới.)</em></p>

<pre><code class="language-sql"><span class="tok-comment">-- DDL PostgreSQL minh hoạ: tách mã ngẫu nhiên Base62 khỏi custom alias!</span>
<span class="tok-comment">-- Bảng 1: Mã ngẫu nhiên Base62 — PHÂN BIỆT hoa/thường (giữ đủ không gian 62^7 ≈ 3,52 nghìn tỉ)</span>
<span class="tok-comment">-- Sẵn sàng HASH-PARTITION theo (code) ở quy mô 6 tỉ dòng mà vẫn giữ PRIMARY KEY (code) toàn cục.</span>
<span class="tok-keyword">CREATE TABLE</span> links (
  code               <span class="tok-keyword">VARCHAR</span>(16) <span class="tok-keyword">PRIMARY KEY</span>,                  <span class="tok-comment">-- khớp chính xác hoa/thường Base62, vd &#39;aB9x2K7&#39;</span>
  id                 <span class="tok-keyword">BIGINT NOT NULL</span>,                          <span class="tok-comment">-- Snowflake 64-bit để sắp xếp/phân trang cursor (Bài 3.5)</span>
  long_url           <span class="tok-keyword">TEXT NOT NULL CHECK</span> (char_length(long_url) &lt;= 2048),
  owner_id           <span class="tok-keyword">UUID NOT NULL</span>,
  redirect_type      <span class="tok-keyword">SMALLINT NOT NULL DEFAULT</span> 302 <span class="tok-keyword">CHECK</span> (redirect_type <span class="tok-keyword">IN</span> (301, 302)),
  status             <span class="tok-keyword">VARCHAR</span>(20) <span class="tok-keyword">NOT NULL DEFAULT</span> <span class="tok-string">&#39;active&#39;</span>
                     <span class="tok-keyword">CHECK</span> (status <span class="tok-keyword">IN</span> (<span class="tok-string">&#39;active&#39;</span>, <span class="tok-string">&#39;expired&#39;</span>, <span class="tok-string">&#39;deleted&#39;</span>, <span class="tok-string">&#39;disabled_abuse&#39;</span>)),
  version            <span class="tok-keyword">INT NOT NULL DEFAULT</span> 1,                   <span class="tok-comment">-- phục vụ ETag / If-Match khi PATCH</span>
  created_at         <span class="tok-keyword">TIMESTAMPTZ NOT NULL DEFAULT</span> now(),
  expires_at         <span class="tok-keyword">TIMESTAMPTZ</span>,                               <span class="tok-comment">-- NULL = không hết hạn</span>
  tombstone_until    <span class="tok-keyword">TIMESTAMPTZ</span>
);

<span class="tok-comment">-- Bảng 2: Custom alias — bảng NHỎ, KHÔNG PARTITION, làm nguồn sự thật cho tính duy nhất + bia mộ</span>
<span class="tok-keyword">CREATE TABLE</span> custom_aliases (
  id                 <span class="tok-keyword">BIGINT PRIMARY KEY</span>,
  code               <span class="tok-keyword">VARCHAR</span>(30) <span class="tok-keyword">NOT NULL</span>,                     <span class="tok-comment">-- giữ hoa/thường để hiển thị, vd &#39;OpenDay26&#39;</span>
  code_lower         <span class="tok-keyword">VARCHAR</span>(30) <span class="tok-keyword">GENERATED ALWAYS AS</span> (lower(code)) <span class="tok-keyword">STORED</span>,
  long_url           <span class="tok-keyword">TEXT NOT NULL CHECK</span> (char_length(long_url) &lt;= 2048),
  owner_id           <span class="tok-keyword">UUID NOT NULL</span>,
  redirect_type      <span class="tok-keyword">SMALLINT NOT NULL DEFAULT</span> 302 <span class="tok-keyword">CHECK</span> (redirect_type <span class="tok-keyword">IN</span> (301, 302)),
  status             <span class="tok-keyword">VARCHAR</span>(20) <span class="tok-keyword">NOT NULL DEFAULT</span> <span class="tok-string">&#39;active&#39;</span>
                     <span class="tok-keyword">CHECK</span> (status <span class="tok-keyword">IN</span> (<span class="tok-string">&#39;active&#39;</span>, <span class="tok-string">&#39;expired&#39;</span>, <span class="tok-string">&#39;deleted&#39;</span>, <span class="tok-string">&#39;disabled_abuse&#39;</span>)),
  version            <span class="tok-keyword">INT NOT NULL DEFAULT</span> 1,
  created_at         <span class="tok-keyword">TIMESTAMPTZ NOT NULL DEFAULT</span> now(),
  expires_at         <span class="tok-keyword">TIMESTAMPTZ</span>,
  tombstone_until    <span class="tok-keyword">TIMESTAMPTZ</span>                                <span class="tok-comment">-- chặn đăng ký lại alias cũ</span>
);

<span class="tok-comment">-- 1. Duy nhất không phân biệt hoa/thường CHỈ trên custom alias (gồm cả sống lẫn bia mộ)</span>
<span class="tok-keyword">CREATE UNIQUE INDEX</span> uq_custom_aliases_code_lower <span class="tok-keyword">ON</span> custom_aliases (code_lower);

<span class="tok-comment">-- 2. Phân trang danh sách link của chủ sở hữu (cursor theo created_at DESC, id DESC)</span>
<span class="tok-keyword">CREATE INDEX</span> idx_links_owner_created <span class="tok-keyword">ON</span> links (owner_id, created_at <span class="tok-keyword">DESC</span>, id <span class="tok-keyword">DESC</span>);
<span class="tok-keyword">CREATE INDEX</span> idx_custom_aliases_owner_created <span class="tok-keyword">ON</span> custom_aliases (owner_id, created_at <span class="tok-keyword">DESC</span>, id <span class="tok-keyword">DESC</span>);

<span class="tok-comment">-- 3. Chỉ mục bán phần (partial index): CHỈ đánh chỉ mục dòng active CÓ ngày hết hạn!</span>
<span class="tok-comment">--    Giảm cực mạnh kích thước chỉ mục khi đa số link không đặt expires_at.</span>
<span class="tok-keyword">CREATE INDEX</span> idx_links_active_expiry <span class="tok-keyword">ON</span> links (expires_at)
  <span class="tok-keyword">WHERE</span> status = <span class="tok-string">&#39;active&#39;</span> <span class="tok-keyword">AND</span> expires_at <span class="tok-keyword">IS NOT NULL</span>;
<span class="tok-keyword">CREATE INDEX</span> idx_custom_aliases_active_expiry <span class="tok-keyword">ON</span> custom_aliases (expires_at)
  <span class="tok-keyword">WHERE</span> status = <span class="tok-string">&#39;active&#39;</span> <span class="tok-keyword">AND</span> expires_at <span class="tok-keyword">IS NOT NULL</span>;</code></pre>

<p>Chú ý ba chi tiết PostgreSQL rất ăn điểm trong buổi review thiết kế (<a href="/courses/postgresql/learn?lessonSlug=postgresql-3-3-rang-buoc-cot">PostgreSQL 3.3</a> &amp; <a href="/courses/postgresql/learn?lessonSlug=postgresql-9-3-khong-dung-selectivity-partial">PostgreSQL 9.3</a>): (1) <strong>tách bảng <code>links</code> khỏi <code>custom_aliases</code></strong> giúp mã ngẫu nhiên Base62 giữ nguyên phân biệt hoa/thường (bảo toàn đủ <code>62^7 ≈ 3,52 nghìn tỉ</code> thay vì bị thu gọn xuống <code>36^7 ≈ 78 tỉ</code>!), trong khi cột sinh <code>custom_aliases.code_lower</code> ép tính duy nhất không phân biệt hoa/thường để <code>OpenDay26</code> và <code>openday26</code> không bao giờ tồn tại song song; (2) giữ <code>custom_aliases</code> là bảng nhỏ <strong>không partition</strong> bảo toàn tính duy nhất và bia mộ toàn cục ngay cả khi bảng <code>links</code> nhiều tỉ dòng được <strong>hash-partition theo <code>code</code></strong>; và (3) các <strong>chỉ mục bán phần (partial index)</strong> (<code>WHERE status = &#39;active&#39; AND expires_at IS NOT NULL</code>) giúp job quét hết hạn không bao giờ phải lướt qua hàng tỉ link vĩnh viễn!</p>

<h3>4. Link tuỳ chỉnh, vòng đời hết hạn &amp; góc kẻ xấu (chạy thật trên SQLite)</h3>

<p>Link tuỳ chỉnh (custom alias) và ngày hết hạn nghe như hai ô tích đơn giản trên giao diện, nhưng lại giấu bốn lỗi bảo mật và toàn vẹn dữ liệu cực hay gặp ngoài đời:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Trùng hoa/thường, teo không gian Base62 &amp; giả mạo thương hiệu</div><div class="lz-nsub">Mã ngẫu nhiên Base62 (như <code>aB9x2K7</code>) phải <strong>phân biệt hoa/thường</strong> mới đạt <code>62^7 ≈ 3,52 nghìn tỉ</code> khả năng. Nếu đặt nhầm <code>UNIQUE(code_lower)</code> lên <em>mọi</em> dòng và đổi chữ thường trên đường đọc, không gian thực tế tụt thẳng xuống Base36 (<code>36^7 ≈ 78,4 tỉ</code>) — với 6 tỉ link, mật độ khoá lên tới <strong>~7,7%</strong>, khiến trùng mã và dò quét dễ hơn rất nhiều! Ngược lại, alias người gõ trên áp-phích (như <code>/OpenDay26</code>) lại <em>bắt buộc</em> không phân biệt hoa/thường để kẻ xấu không chiếm <code>/openday26</code>. <strong>Cách xử lý:</strong> tách hai không gian tên — bảng <code>links(code)</code> phân biệt hoa/thường cho mã ngẫu nhiên Base62, và bảng <code>custom_aliases(code_lower)</code> không phân biệt hoa/thường cho custom alias (hoặc nếu muốn mọi mã đều chữ thường thì dùng tiền tố riêng <code>/c/…</code> hoặc mã ngẫu nhiên Base36 dài ≥ 8 ký tự — xem <a href="/courses/system-design/learn?lessonSlug=sysd-4-2-sinh-ma">Bài 4.2</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Chiếm đoạt mã QR / áp-phích đã hết hạn (vì sao bắt buộc giữ bia mộ)</div><div class="lz-nsub">Một trường đại học in 5.000 tờ rơi có mã QR trỏ về <code>go.labflow.edu.vn/OpenDay26</code> với hạn dùng 30 ngày. Nếu cron chạy câu <code>DELETE FROM links WHERE expires_at &lt; now()</code>, tới ngày thứ 31 alias đó thành trống. Kẻ xấu quét danh sách alias vừa hết hạn, đăng ký ngay <code>OpenDay26</code>, thế là hàng nghìn tờ rơi còn dán trên hành lang trường bỗng dẫn sinh viên sang trang đánh cắp tài khoản! <strong>Cách chặn:</strong> chỉ chuyển trạng thái sang <code>status=&#39;expired&#39;</code> và giữ <strong>bia mộ (tombstone)</strong> tối thiểu 1 năm, hoặc vĩnh viễn với custom alias.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Kiểm tra lười khi đọc (lazy expiry) kết hợp quét nền</div><div class="lz-nsub">Nếu hết hạn chỉ phụ thuộc vào cron chạy mỗi 15 phút, một link khuyến mãi đóng lúc 12:00:00 vẫn sống tới 12:14:59! Ngược lại, nếu chỉ kiểm tra lúc đọc mà không quét nền, các dòng hết hạn vẫn mang cờ <code>active</code> mãi trong chỉ mục. Hệ chạy thật kết hợp <strong>cả hai</strong>: <code>GET /{code}</code> luôn kiểm <code>now &gt;= expires_at</code> ngay lúc đọc (trả <code>410 Gone</code> chính xác tới từng mili-giây), còn worker chạy nền dùng partial index để chuyển trạng thái sang <code>expired</code> theo từng lô nhỏ.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Góc kẻ xấu: XSS, SSRF, DNS rebinding &amp; tên miền đổi chủ sau khi tạo</div><div class="lz-nsub">Kẻ tấn công nộp <code>javascript:alert(1)</code>, IP metadata đám mây như <code>http://169.254.169.254/latest/meta-data/</code> (nguy hiểm nếu có worker tự tải preview trang đích), URL giả mạo thông tin đăng nhập kiểu <code>https://trusted.edu.vn@attacker.invalid</code>, vòng lặp tự trỏ (<code>go.labflow.edu.vn/a → go.labflow.edu.vn/a</code>), hoặc tên miền IDN Punycode nhìn giống chữ Latin (<code>xn--…</code>). Luôn kiểm bằng bộ phân tích <code>URL</code> chuẩn ngay lúc tạo — <strong>nhưng tuyệt đối KHÔNG coi kiểm lúc ghi là đủ!</strong> Một tên miền sạch hôm nay có thể bị đổi bản ghi DNS trỏ về IP nội bộ sau đó (<strong>DNS rebinding</strong>) hoặc hết hạn rồi bị kẻ xấu mua lại làm trang phishing. Do đó: (a) bất cứ khi nào worker thực sự fetch URL đích, phải <strong>phân giải DNS ngay tại thời điểm fetch, kiểm tra IP thực trả về và chặn mọi IP nội bộ/loopback/link-local</strong>; và (b) chạy <strong>quét lại định kỳ các link cũ đang hoạt động</strong> để tự động kích hoạt công tắc <code>451</code> (<a href="/courses/system-design/learn?lessonSlug=sysd-4-4-thong-ke-chong-lam-dung">Bài 4.4</a>).</div></div></div>
</div>

<h4>Demo 2 — Chạy trọn vẹn hợp đồng trên <code>node:sqlite</code> thật</h4>
<p>Trong <code>chay/sysd-4-1-yeu-cau-uoc-luong/02-hop-dong-alias-het-han.mjs</code>, chúng ta cài đặt đủ mô hình tách 2 bảng — <code>Idempotency-Key</code> (<a href="/courses/api-design/learn?lessonSlug=api-5-1-idempotency">API Design 5.1</a>), <code>links(code)</code> phân biệt hoa/thường song song <code>custom_aliases(code_lower)</code> không phân biệt hoa/thường, bộ kiểm duyệt URL độc hại, khoá lạc quan <code>If-Match</code>, kiểm tra hết hạn lười trước khi cron chạy, quét nền giữ bia mộ và công tắc ngắt link lừa đảo (<code>451</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-4-1-yeu-cau-uoc-luong/02-hop-dong-alias-het-han.mjs (trích đường đọc tách 2 không gian tên + lazy expiry)</span>
<span class="tok-comment">// Chạy: node chay/sysd-4-1-yeu-cau-uoc-luong/02-hop-dong-alias-het-han.mjs</span>
function resolveRedirect(code) {
  <span class="tok-comment">// 1) Tra mã ngẫu nhiên Base62 khớp chính xác hoa/thường (giữ đủ không gian 62^7)</span>
  let row = db.prepare(&#39;SELECT code, long_url, redirect_type, status, expires_at_ms FROM links WHERE code = ?&#39;).get(code);
  <span class="tok-comment">// 2) Không thấy mới tra custom alias không phân biệt hoa/thường</span>
  if (!row) {
    row = db.prepare(&#39;SELECT code, long_url, redirect_type, status, expires_at_ms FROM custom_aliases WHERE code_lower = ?&#39;).get(code.toLowerCase());
  }
  if (!row) return { status: 404, headers: { &#39;Cache-Control&#39;: &#39;public, max-age=30&#39; }, note: &#39;Chua tung ton tai&#39; };
  if (row.status === &#39;disabled_abuse&#39;) {
    return { status: 451, headers: { &#39;Cache-Control&#39;: &#39;no-store&#39; }, note: &#39;Bi khoa do lua dao/vi pham&#39; };
  }
  if (row.status === &#39;deleted&#39; || row.status === &#39;expired&#39;) {
    return { status: 410, headers: { &#39;Cache-Control&#39;: &#39;public, max-age=300&#39; }, note: &#96;Trang thai &#36;{row.status} (Gone)&#96; };
  }
  <span class="tok-comment">// Kiểm tra hết hạn lười NGAY TRÊN ĐƯỜNG ĐỌC — không có khe hở chờ cron!</span>
  if (row.expires_at_ms !== null &amp;&amp; nowMs &gt;= row.expires_at_ms) {
    return { status: 410, headers: { &#39;Cache-Control&#39;: &#39;public, max-age=300&#39; }, note: &#39;Lazy-expiry bat duoc truoc cron!&#39; };
  }
  const cacheControl = row.redirect_type === 301 ? &#39;public, max-age=86400&#39; : &#39;private, no-store&#39;;
  return { status: row.redirect_type, headers: { Location: row.long_url, &#39;Cache-Control&#39;: cacheControl } };
}</code></pre>

<p>Output chạy thật trên máy soạn (macOS arm64, Node v26.8.1):</p>

<div class="out">=== DEMO 2: HOP DONG API, ALIAS, HET HAN, BIA MO &amp; BAO MAT TREN node:sqlite ===
1) Tao link + Idempotency: lan 1=201 (https://go.labflow.edu.vn/OpenDay26 -&gt; https://labflow.edu.vn/events/open-day-2026) | retry=201 (replayed=true) | sai payload=422 (IDEMPOTENCY_PAYLOAD_MISMATCH)
2) Alias trung hoa/thuong: "openday26" -&gt; 409 (ALIAS_TAKEN) | Tu danh rieng: "Api"-&gt;422 (RESERVED_ALIAS), "well-known"-&gt;422 (RESERVED_ALIAS)
   Ma ngau nhien Base62 phan biet hoa/thuong: "aB9x2K7"-&gt;201 (https://example.org/random-upper) | "ab9x2k7"-&gt;201 (https://example.org/random-lower)
3) Kiem duyet URL doc hai:
   - XSS scheme             -&gt; HTTP 422 | UNSAFE_PROTOCOL
   - Cloud metadata SSRF    -&gt; HTTP 422 | PRIVATE_HOST_BLOCKED
   - Self-redirect loop     -&gt; HTTP 422 | SELF_REDIRECT_LOOP
   - IDN Punycode homograph -&gt; HTTP 422 | PUNYCODE_REVIEW_REQUIRED
   - Credential spoofing    -&gt; HTTP 422 | CREDENTIAL_IN_URL
4) Sua dich (If-Match): nguoi A ("v1")-&gt;HTTP 200 (etag moi="v2") | nguoi B dung "v1" cu-&gt;HTTP 412 (PRECONDITION_FAILED)
5) Vong doi het han &amp; bia mo (TOMBSTONE_DAYS=365):
   - Truoc han (t=0s)     -&gt; HTTP 302 | Location=https://labflow.edu.vn/events/open-day-2026-v2 | Cache-Control=private, no-store
   - Sau han (cron chua)  -&gt; HTTP 410 | Lazy-expiry bat duoc het han truoc khi cron chay!
   - Cron quet nen chay   -&gt; danh dau expired=1 ban ghi (GIU nguyen trong bang)
   - Ke xau chiem lai QR  -&gt; HTTP 409 | ALIAS_IN_COOLDOWN
6) Ngat link lua dao: tao=201 -&gt; admin khoa -&gt; GET /QuaTang2026 tra HTTP 451 (Link bi khoa do lua dao/vi pham (tra trang canh bao))</div>

<p>Để ý từng mã trạng thái đều mang ý nghĩa vận hành rõ ràng (<a href="/courses/api-design/learn?lessonSlug=api-1-3-status">API Design 1.3</a>): <code>404</code> nghĩa là "chưa từng tồn tại" (có thể nhớ âm — negative cache ngắn hạn), <code>410 Gone</code> nghĩa là "từng có, nay hết hạn hoặc đã xoá" (báo bot tìm kiếm gỡ bỏ và báo đội vận hành đây không phải lỗi định tuyến), <code>412</code> chặn hai thành viên âm thầm ghi đè URL đích của nhau, còn <code>451</code> giúp tầng biên hiển thị trang cảnh báo an toàn thay vì đẩy nạn nhân vào trang lừa đảo.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Xoá cứng dòng hết hạn bằng <code>DELETE FROM links WHERE expires_at &lt; now()</code> (hoặc partition theo thời gian trên bảng cần <code>UNIQUE</code> toàn cục).</strong> Ngoài lỗ hổng bị kẻ xấu chiếm lại mã QR/áp-phích như dòng 5 của Demo 2, một lệnh <code>DELETE</code> diện rộng trên bảng PostgreSQL 6 tỉ dòng sẽ sinh ra hàng triệu dòng chết (dead tuple), làm phình đĩa và kéo autovacuum chạy nghẹt thở. Nhưng cũng <em>đừng</em> định giải quyết bằng cách partition bảng tra cứu chính theo <code>created_at</code>: <strong>PostgreSQL bắt buộc mọi chỉ mục <code>UNIQUE</code> hoặc <code>PRIMARY KEY</code> trên bảng partition phải chứa cột khoá partition</strong>, nên partition theo thời gian sẽ làm mất ràng buộc <code>UNIQUE(code)</code> hoặc <code>UNIQUE(code_lower)</code> toàn cục! <strong>Cách làm đúng:</strong> luôn xoá mềm thành bia mộ (<code>status = &#39;expired&#39;</code>), giữ <strong><code>custom_aliases</code> là một bảng nhỏ không partition</strong> làm nguồn sự thật toàn cục cho tính duy nhất và bia mộ, còn khi bảng <code>links</code> lên hàng tỉ dòng thì <strong>hash-partition <code>links</code> theo <code>code</code></strong> (vì <code>code</code> là khoá partition nên <code>PRIMARY KEY (code)</code> toàn cục vẫn hợp lệ — <a href="/courses/system-design/learn?lessonSlug=sysd-3-1-csdl">Bài 3.1</a>).</p></div>

<h3>5. 301 vs 302 (và 307 / 308): hệ quả có số với thống kê, chi phí &amp; sửa đích</h3>

<p>Theo chuẩn <strong>RFC 9110 (HTTP Semantics, 2022)</strong>, các mã chuyển hướng chia rành mạch theo hai trục: <strong>khả năng tự động cache (cacheability)</strong> và <strong>giữ nguyên phương thức HTTP (method preservation)</strong> (<a href="/courses/api-design/learn?lessonSlug=api-9-1-cache">API Design 9.1</a>, <a href="/courses/nginx/learn?lessonSlug=nginx-6-5-chuyen-huong-va-hsts">Nginx 6.5</a>):</p>

<table>
  <thead>
    <tr>
      <th>Mã</th>
      <th>Ý nghĩa theo RFC 9110</th>
      <th>Tự cache theo suy đoán?</th>
      <th>Giữ <code>POST</code>?</th>
      <th>Hệ quả lên thống kê &amp; sửa URL đích</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>301</strong></td>
      <td>Moved Permanently (chuyển hẳn)</td>
      <td><strong>Có</strong> (trình duyệt &amp; proxy chung tự cache kể cả khi không có <code>Cache-Control</code>)</td>
      <td>Không (có thể đổi <code>POST</code> → <code>GET</code>)</td>
      <td>Giảm mạnh tải origin, nhưng <strong>làm biến mất lượt bấm lặp / qua proxy</strong> và <strong>ghim người dùng ở URL cũ</strong> nếu bạn sửa lỗi chính tả!</td>
    </tr>
    <tr>
      <td><strong>302</strong></td>
      <td>Found (chuyển tạm)</td>
      <td><strong>Không</strong> (trừ khi gửi kèm <code>Cache-Control: public, max-age=…</code>)</td>
      <td>Không (có thể đổi <code>POST</code> → <code>GET</code>)</td>
      <td><strong>Mặc định cho rút gọn link:</strong> mọi lượt bấm đều qua server/biên để ghi nhận, và sửa đích có hiệu lực ngay lập tức.</td>
    </tr>
    <tr>
      <td><strong>307</strong></td>
      <td>Temporary Redirect</td>
      <td><strong>Không</strong></td>
      <td><strong>Có</strong> (giữ nguyên <code>POST</code> + body)</td>
      <td>Bắt buộc khi chuyển hướng endpoint API/webhook, nơi đổi <code>POST</code> thành <code>GET</code> sẽ làm rơi sạch dữ liệu body.</td>
    </tr>
    <tr>
      <td><strong>308</strong></td>
      <td>Permanent Redirect</td>
      <td><strong>Có</strong></td>
      <td><strong>Có</strong> (giữ nguyên <code>POST</code> + body)</td>
      <td>Chuyển vĩnh viễn endpoint API (vd <code>http://api…</code> → <code>https://api…</code> mà không làm hỏng client đang gửi <code>POST</code>).</td>
    </tr>
  </tbody>
</table>

<p><strong>Liên tưởng đời thường:</strong> Trả <code>301</code> giống như phát cho mỗi khách một <strong>miếng dán in sẵn</strong> ghi "Cửa hàng A đã dời hẳn sang phố B" — khách dán đè lên số tổng đài của bạn và từ đó không bao giờ gọi lại tổng đài nữa. Nhân viên trực tổng đài đỡ mệt thật, <em>cho tới khi</em> bạn nhận ra mình không còn biết tháng này có bao nhiêu khách ghé phố B, VÀ hôm nào phố B ngập nước phải dời sang phố C, hàng nghìn khách giữ miếng dán cũ vẫn cứ đi thẳng vào con phố ngập! Còn trả <code>302 + private, no-store</code> giống như khách nào tới cũng hỏi lễ tân một câu: bàn lễ tân bận hơn một chút, nhưng đếm đủ 100% khách và đổi địa chỉ là cả thành phố đi đúng ngay tức thì.</p>

<h4>Demo 3 — Mô phỏng 50.000 lượt bấm qua 3 tầng cache (Trình duyệt + Proxy chung + Origin)</h4>
<p>Ngoài đời, trình duyệt không phải bộ đệm duy nhất! Mạng ký túc xá, mạng trường đại học, tường lửa công ty, nhà mạng di động và CDN đều là <strong>bộ đệm chia sẻ (shared cache)</strong> phục vụ hàng trăm người dùng chung một mục nhớ. Trong <code>chay/sysd-4-1-yeu-cau-uoc-luong/03-mo-phong-301-vs-302-thong-ke.mjs</code>, chúng ta chạy lại <strong>50.000 lượt bấm tất định</strong> từ 22.000 trình duyệt (25% đi qua 200 proxy chia sẻ của trường/công ty), đồng thời giả lập chủ chiến dịch phát hiện link sai và sửa URL đích giữa chừng ở lượt bấm <strong><code>#20.000</code></strong>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-4-1-yeu-cau-uoc-luong/03-mo-phong-301-vs-302-thong-ke.mjs (trích tra cứu 3 tầng cache)</span>
<span class="tok-comment">// Sửa giả định: TOTAL_CLICKS=100000 CORP_PROXY_SHARE=0.50 DEST_CHANGED_AT=25000 node chay/sysd-4-1-yeu-cau-uoc-luong/03-mo-phong-301-vs-302-thong-ke.mjs</span>
for (const ev of events) {
  const currentTruthTarget = ev.idx &lt; DEST_CHANGED_AT ? &#39;v1_old&#39; : &#39;v2_new&#39;;
  let servedTarget = null;

  <span class="tok-comment">// Tầng 1: Cache riêng trong trình duyệt người dùng</span>
  const bEntry = browserCache.get(ev.browserId);
  if (bEntry &amp;&amp; ev.tSec &lt; bEntry.expSec) { servedTarget = bEntry.target; browserCacheHits++; }
  <span class="tok-comment">// Tầng 2: Proxy chia sẻ của trường/công ty hoặc CDN biên</span>
  else if (ev.proxyId &gt;= 0) {
    const pEntry = proxyCache.get(ev.proxyId);
    if (pEntry &amp;&amp; ev.tSec &lt; pEntry.expSec) { servedTarget = pEntry.target; proxyCacheHits++; }
  }
  <span class="tok-comment">// Tầng 3: Máy chủ chuyển hướng gốc (Origin) + Bộ ghi thống kê</span>
  if (servedTarget === null) {
    originHits++; analyticsRecorded++; servedTarget = currentTruthTarget;
    if (!strictNoStore) {
      if (browserCacheSec &gt; 0) browserCache.set(ev.browserId, { target: servedTarget, expSec: ev.tSec + browserCacheSec });
      if (ev.proxyId &gt;= 0 &amp;&amp; sharedCacheSec &gt; 0) proxyCache.set(ev.proxyId, { target: servedTarget, expSec: ev.tSec + sharedCacheSec });
    }
  }
  if (ev.idx &gt;= DEST_CHANGED_AT &amp;&amp; servedTarget !== currentTruthTarget) staleAfterEdit++;
}</code></pre>

<p>Output chạy thật trên máy soạn (macOS arm64, Node v26.8.1 — dùng hạt giống ngẫu nhiên tất định nên tái lập giống hệt trên mọi máy):</p>

<div class="out">=== DEMO 3: MO PHONG 50,000 LUOT BAM TREN 3 TANG CACHE (RFC 9110) ===
Gia dinh kich ban: 22,000 trinh duyet | 25% qua 200 proxy | TTL 301 mo phong=24h | Doi dich tai #20,000

Chinh sach chuyen huong            Ve Origin  Giam tai  Mat click      Dinh URL cu  Giu POST?
-----------------------------------------------------------------------------------------------
301 (mac dinh, heuristic)             15,309     69.4%      69.4%   20,437 (68.1%)  KHONG (doi GET)
301 + Cache-Control: no-store         50,000      0.0%       0.0%         0 (0.0%)  KHONG (doi GET)
302 + private, no-store (chuan)       50,000      0.0%       0.0%         0 (0.0%)  KHONG (doi GET)
302 + public, max-age=60              41,390     17.2%      17.2%        60 (0.2%)  KHONG (doi GET)
307 + private, no-store (API)         50,000      0.0%       0.0%         0 (0.0%)  CO (giu body)

Chi tiet nguon mat click voi 301 mac dinh:
  - Trung cache trinh duyet : 29,804 luot
  - Trung cache proxy chung : 4,887 luot
  - Tong mat o thong ke goc : 34,691 / 50,000 luot (69.4%)
  - Luot bam sau #20,000 bi ep sang URL cu hong: 20,437 luot (68.1%)!
  (Luu y: cac ti le tren phu thuoc kich ban cache 24h &amp; 22,000 trinh duyet; ngoai doi nhieu trinh duyet giu 301 lau hon hoac khong het han.)</div>

<p>Đọc kỹ bảng số trên — có ba bài học sâu tách biệt kỹ sư thực chiến khỏi câu trả lời học thuộc:</p>
<ul>
  <li><strong><code>301</code> mặc định gây thiệt hại kép khi cần thống kê hoặc sửa link:</strong> Trong mô phỏng này, <code>301</code> mặc định cắt giảm <strong><code>69,4%</code></strong> tải về origin (chỉ còn <code>15.309</code> request thay vì <code>50.000</code>), nghe rất hấp dẫn cho hoá đơn máy chủ — nhưng cái giá là <strong><code>34.691</code> lượt bấm biến mất khỏi báo cáo</strong> (<code>29.804</code> từ cache trình duyệt + <code>4.887</code> từ proxy chia sẻ) VÀ <strong><code>20.437</code> trong số 30.000 lượt bấm sau khi sửa link (<code>68,1%</code>) vẫn bị đẩy vào URL cũ đang hỏng</strong>! <em>Lưu ý quan trọng:</em> các con số <code>69,4%</code> / <code>68,1%</code> này phụ thuộc trực tiếp vào giả định kịch bản (cache <code>301</code> cố định 24 giờ, 22.000 trình duyệt, 25% qua proxy chia sẻ) — đừng coi như hằng số thực tế. Ngoài đời, trình duyệt thật thường giữ <code>301</code> lâu hơn nhiều (đôi khi không hết hạn cho tới khi bị xoá cache), nên mức thiệt hại thực tế phụ thuộc vào tập client của bạn.</li>
  <li><strong>Vì sao <code>301 + Cache-Control: no-store</code> bị lệch ngữ nghĩa:</strong> Theo chuẩn <strong>RFC 9111 (HTTP Caching)</strong>, mọi cache và trình duyệt tuân thủ đều tôn trọng <code>no-store</code> và sẽ không lưu đệm phản hồi (nên mất 0% click trong Demo 3). Tuy nhiên, mã <code>301 Moved Permanently</code> vẫn phát tín hiệu chuyển <em>vĩnh viễn</em> cho công cụ tìm kiếm (SEO) và trình thu thập dữ liệu (crawler) — khiến chúng có thể ghi đè chỉ mục canonical hoặc bookmark sang đích đầu tiên. Đừng để mã trạng thái và header cache mâu thuẫn nhau: nếu link cần đếm lượt bấm hoặc có thể đổi đích, hãy dùng <strong><code>302 Found</code> + <code>Cache-Control: private, no-store</code></strong> cho đúng ngữ nghĩa.</li>
  <li><strong>Lối thoát thực chiến ở quy mô lớn (<code>302 + public, max-age=60</code> hoặc đếm ở Edge):</strong> Nhìn dòng 4: thêm TTL công khai 60 giây giảm được <code>17,2%</code> tải origin và chỉ dính <code>0,2%</code> click cũ sau khi sửa, đổi lại mất <code>17,2%</code> thống kê ở origin. Vậy các dịch vụ rút gọn lớn làm sao để <em>vừa</em> giảm tải origin về gần 0, <em>vừa</em> đếm đủ 100% click? Họ đẩy bước tra cứu và trả <code>302</code> ra <strong>Edge Worker (Cloudflare Worker / Fastly)</strong> nằm sát người dùng rồi đẩy log click bất đồng bộ từ biên về kho phân tích (<a href="/courses/system-design/learn?lessonSlug=sysd-4-3-doc-nhanh">Bài 4.3</a> &amp; <a href="/courses/system-design/learn?lessonSlug=sysd-4-4-thong-ke-chong-lam-dung">Bài 4.4</a>)!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Nghe "301 tốt cho SEO" rồi áp 301 cho mọi link rút gọn.</strong> Đội marketing hay xin <code>301</code> vì công cụ tìm kiếm truyền điểm xếp hạng ("link equity") qua chuyển hướng vĩnh viễn <code>301</code>. Sự đánh đổi đó <em>chỉ</em> hợp lý với các link thương hiệu cố định vĩnh viễn (vd <code>go.company.com/docs → docs.company.com</code>) không bao giờ đổi đích và đo lưu lượng bằng tham số UTM trên trang đích. Với link chiến dịch, mã QR có thể cần sửa, mã giảm giá có hạn dùng hay bảng thống kê click trả phí, hãy mặc định <strong><code>302 + Cache-Control: private, no-store</code></strong> — và biến <code>redirectType</code> thành cờ chọn tường minh trong hợp đồng API.</p></div>

<div class="note-ct">
  <p><strong>Liên hệ thực tế — <code>cuongthai.com</code> &amp; LabFlow AI:</strong> Trên <code>cuongthai.com</code> (Cloudflare → nginx → Docker Compose trên MỘT VPS 6 GB RAM chạy Next.js, Express + TypeScript, PostgreSQL qua Prisma và Redis, ảnh/video trên Cloudflare R2), tính năng rút gọn link chia sẻ khoá học và mã QR nằm gọn ở <strong>Mức A</strong> của Demo 1 (đỉnh <code>&lt; 4</code> lượt chuyển hướng/giây, <code>&lt; 1 GiB</code> đĩa cho 5 năm, <code>&lt; 1 MiB</code> RAM Redis). Hai bài học vận hành thật của <code>cuongthai.com</code> áp thẳng vào hợp đồng API này: (1) sau sự cố ngày <strong>02/07/2026</strong> khi bản build cũ thiếu route <code>/api/v1/gifs</code> gây 404 dẫn tới việc thêm cửa kiểm sau deploy (smoke-test) các route GET cốt lõi, link rút gọn phải nằm ở tiền tố riêng hoặc tên miền phụ (<code>go.cuongthai.com/{code}</code>) kèm danh sách từ dành riêng chặt chẽ để custom alias của người dùng không bao giờ đè lên <code>/api</code>, <code>/v1</code> hay các route smoke-test; và (2) sau sự cố ngày <strong>10/10/2026</strong> khi chạy dev/test đụng khoá R2 thật và gửi email thật, các bài test rút gọn link phải chạy trên CSDL hộp cát riêng để không xả rác bia mộ vào bảng production.</p>
</div>

<h3>6. Nếu… thì sao? Bốn kịch bản sự cố &amp; phương án sống sót</h3>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Nếu nhân viên marketing lỡ in mã QR dùng <code>301</code> bị gõ sai URL đích?</div><div class="lz-nsub">Vì <code>301</code> được cache theo suy đoán trong trình duyệt và proxy công ty, sửa dòng trong CSDL chỉ cứu được người bấm <em>lần đầu</em> — người bấm lại vẫn bị ép sang trang lỗi (<code>68,1%</code> trong kịch bản cache 24h của Demo 3, và ngoài đời trình duyệt thường giữ lâu hơn!). <strong>Cách phòng:</strong> mặc định mọi link là <code>302 + private, no-store</code>; nếu cho chọn <code>301</code> trên giao diện, bắt buộc tick xác nhận cảnh báo rằng link <code>301</code> không thể thu hồi triệt để sau khi đã có người bấm.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Nếu Wi-Fi trường rớt đúng lúc <code>POST /v1/links</code> đã ghi xong CSDL nhưng trình duyệt chưa nhận được <code>201</code>?</div><div class="lz-nsub">Không có <code>Idempotency-Key</code>, client tự gửi lại 3 lần: với custom alias, lần 2 văng lỗi <code>409 ALIAS_TAKEN</code> khó hiểu dù chính người dùng vừa tạo; với link ngẫu nhiên, CSDL âm thầm đẻ ra 3 mã ngắn mồ côi! Có <code>Idempotency-Key</code> (Demo 2 dòng 1), các lần gửi lại phát lại êm đẹp đúng kết quả <code>201</code> ban đầu.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Nếu PostgreSQL Primary sập 3 phút đúng lúc một link sự kiện đang lan truyền?</div><div class="lz-nsub">Nhờ tách SLO đường ghi (<code>99,9%</code>) khỏi SLO đường đọc (<code>99,99%</code>), API tạo link trả <code>503</code> có kiểm soát, trong khi <code>GET /{code}</code> vẫn phục vụ trọn vẹn các link nóng từ Redis / Edge cache (<a href="/courses/system-design/learn?lessonSlug=sysd-2-4-cache-replica-queue">Bài 2.4</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-4-3-doc-nhanh">Bài 4.3</a>) và bản sao đọc (read replica) lo phần trượt cache.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Nếu kẻ xấu dò quét toàn bộ kho link hoặc lợi dụng dịch vụ để phát tán trang lừa đảo?</div><div class="lz-nsub">Thứ nhất, không bao giờ dùng số nguyên tuần tự lộ liễu làm mã ngắn (học ở <a href="/courses/system-design/learn?lessonSlug=sysd-4-2-sinh-ma">Bài 4.2</a>). Thứ hai, tách tên miền ngắn không cookie, chặn scheme độc hại/IP nội bộ/Punycode ngay lúc tạo (Demo 2 dòng 3), phân giải DNS và chặn IP nội bộ lại đúng lúc worker fetch (chống DNS rebinding), quét lại định kỳ các link đang hoạt động trước danh sách phishing, và chuẩn bị công tắc ngắt khẩn <code>disabled_abuse → 451</code> kèm lệnh xoá nóng cache Redis/Edge (<a href="/courses/system-design/learn?lessonSlug=sysd-4-4-thong-ke-chong-lam-dung">Bài 4.4</a>).</div></div></div>
</div>

<h4>Khung route Express + TypeScript minh hoạ</h4>
<p><em>(Đoạn mã Express/TypeScript dưới đây chỉ để minh hoạ cách gắn hợp đồng vào stack Node.js/TypeScript của bạn — không chạy trực tiếp trong bài; logic SQLite tương đương đã chạy thật ở Demo 2 phía trên.)</em></p>

<pre><code class="language-typescript"><span class="tok-comment">// Khung route Express + TypeScript minh hoạ (tách Data Plane khỏi Control Plane)</span>
import type { Request, Response } from &#39;express&#39;;

export async function handleRedirect(req: Request, res: Response) {
  const code = String(req.params.code || &#39;&#39;).trim();
  <span class="tok-comment">// 1) Tra mã ngẫu nhiên Base62 phân biệt hoa/thường (giữ 62^7) -&gt; 2) Tra custom alias theo code_lower</span>
  const link =
    (await linkReadRepo.findRandomByCode(code)) ??
    (await linkReadRepo.findCustomAliasByLower(code.toLowerCase())); <span class="tok-comment">// Redis -&gt; PG replica</span>

  if (!link) {
    return res.status(404).set(&#39;Cache-Control&#39;, &#39;public, max-age=30&#39;).send(&#39;Khong tim thay link&#39;);
  }
  if (link.status === &#39;disabled_abuse&#39;) {
    return res.status(451).set(&#39;Cache-Control&#39;, &#39;no-store&#39;).send(&#39;Link bi chan vi ly do an toan&#39;);
  }
  if (link.status !== &#39;active&#39; || (link.expiresAt &amp;&amp; Date.now() &gt;= link.expiresAt.getTime())) {
    return res.status(410).set(&#39;Cache-Control&#39;, &#39;public, max-age=300&#39;).send(&#39;Link da het han&#39;);
  }

  <span class="tok-comment">// Ghi sự kiện click bất đồng bộ (không chặn phản hồi) — pipeline đầy đủ ở Bài 4.4</span>
  clickEmitter.enqueue({ code: link.code, ts: Date.now(), referer: req.get(&#39;referer&#39;) ?? null });

  res.set(&#39;Cache-Control&#39;, link.redirectType === 301 ? &#39;public, max-age=86400&#39; : &#39;private, no-store&#39;);
  return res.redirect(link.redirectType, link.longUrl);
}</code></pre>

<h3>7. Ở công ty làm thế nào</h3>

<ul>
  <li><strong>Viết Design Doc 1 trang + bảng tính ước lượng trước khi gõ dòng code đầu tiên:</strong> Người review sẽ soi bốn con số đầu tiên: tỉ lệ đọc/ghi, QPS đỉnh (không phải trung bình), dung lượng 5 năm và tập nóng RAM. Kèm sẵn một script chạy được như Demo 1 với giả định công khai giúp chốt ngay dự án cần VPS $20 hay cụm $5.000.</li>
  <li><strong>Cô lập tên miền ngắn khỏi tên miền đăng nhập chính:</strong> Các sản phẩm lớn cố tình tách tên miền rút gọn thành một tên miền riêng biệt, không gắn cookie phiên, để giảm dung lượng header trên hàng tỉ lượt chuyển hướng và ngăn một link lừa đảo lọt lưới kéo sập uy tín của tên miền sản phẩm chính.</li>
  <li><strong>Coi bia mộ (tombstone) và <code>410 Gone</code> là cam kết sản phẩm dài hạn:</strong> Không bao giờ cấp lại ngay alias đã xoá hoặc hết hạn. Sổ tay trực sự cố (runbook) luôn có nút <code>disabled_abuse</code> cập nhật CSDL và đẩy lệnh xoá cache biên/Redis trong vài giây.</li>
  <li><strong>Giám sát tỉ lệ lỗi của đường đọc tách riêng đường ghi:</strong> Đặt cảnh báo khi p99 của <code>GET /{code}</code> vượt 60 ms, khi <code>404</code> tăng dựng đứng (dấu hiệu bot đang quét dò mã!) hoặc khi <code>5xx</code> xuất hiện; đồng thời tách rời hệ thống ghi nhận click để dù kho phân tích bảo trì, chuyển hướng vẫn sống 100%.</li>
</ul>

<h3>8. Phỏng vấn viên sẽ hỏi</h3>

<ol>
  <li><strong>[Thực tập / Fresher] "Dịch vụ rút gọn link nên trả HTTP 301 hay 302? Vì sao?"</strong><br>
    <em>Trả lời mẫu:</em> Mặc định trả <code>302 Found</code> kèm <code>Cache-Control: private, no-store</code> nếu cần đếm lượt bấm, kiểm soát hết hạn hoặc cho sửa URL đích. Theo RFC 9110, <code>301 Moved Permanently</code> được trình duyệt và proxy chung tự cache theo suy đoán, nên các lượt bấm lặp sẽ bỏ qua server — làm mất thống kê và ghim người dùng vào URL cũ khi chủ link sửa đích.<br>
    <em>Câu hỏi đào sâu "vì sao":</em> "Nếu anh trả <code>301</code> nhưng gắn thêm <code>Cache-Control: no-store</code> thì sao?" → Theo RFC 9111, trình duyệt và cache tuân thủ sẽ không lưu đệm khi thấy <code>no-store</code>, <em>nhưng</em> mã <code>301</code> vẫn phát tín hiệu chuyển vĩnh viễn cho công cụ tìm kiếm (SEO) và crawler; trộn mã vĩnh viễn với <code>no-store</code> gây lệch ngữ nghĩa so với ý đồ, nên hãy dùng <code>302</code> cho link động/có thống kê và chỉ dùng <code>301</code> cho link thương hiệu cố định mãi mãi.<br>
    <em>Lỗi hay gặp:</em> Đáp "luôn dùng 301 vì link ít đổi" hoặc quên nhắc tầng proxy chia sẻ và hậu quả khi sửa đích.</li>
  <li><strong>[Junior / 1–2 năm] "Ước lượng ra 100 triệu link mới/tháng, tỉ lệ đọc/ghi 100:1. Cái gì gãy trước: ghi CSDL, băng thông mạng hay độ trễ đọc?"</strong><br>
    <em>Trả lời mẫu:</em> Độ trễ đọc / số kết nối đồng thời gãy trước! 100 triệu ghi/tháng chia cho <code>2.592.000</code> giây chỉ là <code>~38,6 ghi/giây</code> trung bình (đỉnh <code>~386/giây</code>) — một PostgreSQL Primary chịu dư sức. Băng thông cho header 302 (~450 byte) ở đỉnh <code>38.580 đọc/giây</code> cũng chỉ <code>~139 Mbps</code> (<code>0,14 Gbps</code>). Thứ chịu áp lực thật là phục vụ 38.000+ lượt tra cứu/giây dưới p99 60 ms, nên ta đưa tập nóng 80/20 (<code>~4 GiB</code> RAM Redis thuần dưới giả định ~5 click/link/ngày) lên cache và biên — đồng thời vẫn phải cấp PG read replica gánh phần trượt cache (<code>~7,7k/s</code> đỉnh ở hit 80%, <code>~1,9k/s</code> ở hit 95%) kèm negative cache cho 404 (<a href="/courses/system-design/learn?lessonSlug=sysd-4-3-doc-nhanh">Bài 4.3</a>).<br>
    <em>Câu hỏi đào sâu "vì sao":</em> "Vậy lúc nào mới phải phân vùng/phân mảnh CSDL?" → Vì dung lượng và vận hành 5 năm: 6 tỉ dòng ≈ <code>4,5 TiB</code> mỗi bản sao (bảng + chỉ mục B-tree), lúc đó backup, chỉ mục và vacuum trên một bảng đơn sẽ rất chậm (và nhớ hash-partition <code>links</code> theo <code>code</code> để giữ tính duy nhất toàn cục trong PostgreSQL!).<br>
    <em>Lỗi hay gặp:</em> Hô ngay "cần Kafka và 20 shard CSDL cho 100 triệu ghi/tháng" mà không chịu chia cho số giây trong tháng!</li>
  <li><strong>[Mid / 2–3 năm] "Người dùng tạo alias <code>/FPT-JobFair</code> hết hạn sau 7 ngày. Kể chính xác chuyện gì xảy ra ở phút thứ 1 sau khi hết hạn, và khi người khác xin đăng ký <code>/fpt-jobfair</code> vào ngày thứ 8."</strong><br>
    <em>Trả lời mẫu:</em> Ở phút thứ 1 sau hết hạn, dù cron quét nền chưa chạy, <code>GET /FPT-JobFair</code> thực hiện <strong>kiểm tra hết hạn lười (lazy expiry)</strong> (<code>now &gt;= expires_at</code>) và trả ngay <code>410 Gone</code>. Sang ngày thứ 8, yêu cầu đăng ký <code>/fpt-jobfair</code> bị chặn bằng <code>409 Conflict</code> nhờ hai lớp: chỉ mục duy nhất không phân biệt hoa/thường <code>custom_aliases.code_lower</code> và <strong>bia mộ (tombstone)</strong> bảo vệ mã QR/áp-phích cũ khỏi bị chiếm đoạt.<br>
    <em>Câu hỏi đào sâu "vì sao":</em> "Job quét hết hạn làm sao tránh quét toàn bảng 6 tỉ dòng?" → Dùng <strong>chỉ mục bán phần (partial index)</strong> <code>ON links (expires_at) WHERE status = &#39;active&#39; AND expires_at IS NOT NULL</code> và cập nhật theo từng lô giới hạn.<br>
    <em>Lỗi hay gặp:</em> Dùng cron chạy <code>DELETE</code> cứng — vừa hở khe thời gian trước lúc cron chạy, vừa mở lỗ hổng chiếm đoạt mã QR sau đó.</li>
  <li><strong>[Senior / 3+ năm] "Đội marketing phàn nàn 302 làm tốn tiền origin khi chạy chiến dịch lớn, nhưng không chịu mất thống kê click của 301. Bạn xử lý cả hai vế thế nào?"</strong><br>
    <em>Trả lời mẫu:</em> Tách <em>nơi trả chuyển hướng</em> khỏi <em>nơi đếm click</em>. Đẩy bước tra cứu và trả <code>302</code> ra <strong>Edge Worker</strong> (vd Cloudflare Workers + bộ đệm biên) để giảm mạnh tải về origin trong khi mọi lượt bấm vẫn đi qua lớp biên; từ đó đẩy log click bất đồng bộ sang pipeline phân tích (<a href="/courses/system-design/learn?lessonSlug=sysd-4-3-doc-nhanh">Bài 4.3</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-4-4-thong-ke-chong-lam-dung">Bài 4.4</a>, và sẽ học sâu về ClickHouse ở khoá <a href="/courses/data-engineering">Data Engineering</a>). Chỉ dùng <code>301</code> khi người tạo chọn tường minh cho link SEO tĩnh.<br>
    <em>Câu hỏi đào sâu "vì sao":</em> "Nếu có ai rút gọn URL webhook nhận request <code>POST</code> thì sao?" → <code>301/302</code> có thể đổi <code>POST</code> thành <code>GET</code> làm mất body; chuyển hướng an toàn cho API cần <code>307 Temporary Redirect</code> (hoặc chặn thẳng non-GET trên dịch vụ link công khai).<br>
    <em>Lỗi hay gặp:</em> Đề xuất <code>302 + Cache-Control: public, max-age=3600</code> mà quên rằng trình duyệt và proxy chung vẫn sẽ che khuất lượt bấm khỏi thống kê origin!</li>
</ol>

<h3>Chạy thử từng bước trên máy bạn</h3>
<p>Cả ba demo chỉ dùng thư viện chuẩn có sẵn của Node.js (không cần <code>npm install</code>, chạy được trên macOS, Windows và Linux). <code>node:sqlite</code> chạy không cần cờ từ <strong>Node 22.13+</strong> và <strong>Node 23.4+</strong> (nếu máy bạn đang ở Node 22.5–22.12, thêm cờ <code>--experimental-sqlite</code> ngay sau chữ <code>node</code>):</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Chạy bảng ước lượng tải 100:1, dung lượng 5 năm, RAM cache &amp; chi phí 3 quy mô</span>
node chay/sysd-4-1-yeu-cau-uoc-luong/01-uoc-luong-tai-chi-phi.mjs

<span class="tok-comment"># 2. Chạy demo SQLite thật: Idempotency-Key, chuẩn hoá alias, lazy expiry, bia mộ &amp; 451</span>
node chay/sysd-4-1-yeu-cau-uoc-luong/02-hop-dong-alias-het-han.mjs

<span class="tok-comment"># 3. Chạy mô phỏng 50.000 lượt bấm qua 3 tầng cache (301 vs 302 vs 307)</span>
node chay/sysd-4-1-yeu-cau-uoc-luong/03-mo-phong-301-vs-302-thong-ke.mjs</code></pre>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li><strong>Ép tải bảng ước lượng (Demo 1):</strong> Chạy lệnh <code>WRITES_PER_MONTH=200000000 READ_WRITE_RATIO=200 PEAK_MULTIPLIER=15 node chay/sysd-4-1-yeu-cau-uoc-luong/01-uoc-luong-tai-chi-phi.mjs</code>. Ghi lại QPS đọc đỉnh mới, tổng đĩa 5 năm (TiB) và RAM Redis thuần (GiB), rồi giải thích trong 2 câu vì sao đĩa lên ~18 TiB nhưng RAM Redis thuần vẫn dưới 20 GiB.</li>
  <li><strong>Siết luật đặt alias (Demo 2):</strong> Mở <code>chay/sysd-4-1-yeu-cau-uoc-luong/02-hop-dong-alias-het-han.mjs</code>, thêm <code>&#39;dashboard&#39;</code> và <code>&#39;status&#39;</code> vào <code>RESERVED_ALIASES</code>, và thêm điều kiện từ chối alias tuỳ chỉnh ngắn hơn 5 ký tự đối với người dùng thường. Chạy lại script và kiểm tra <code>&#39;Dashboard&#39;</code> trả về HTTP <code>422 RESERVED_ALIAS</code>.</li>
  <li><strong>Tăng tỉ lệ người dùng sau proxy trường/công ty (Demo 3):</strong> Chạy <code>TOTAL_CLICKS=100000 CORP_PROXY_SHARE=0.50 DEST_CHANGED_AT=25000 node chay/sysd-4-1-yeu-cau-uoc-luong/03-mo-phong-301-vs-302-thong-ke.mjs</code>. So sánh mức mất thống kê tăng vọt ra sao giữa <code>301</code> mặc định và <code>302 + public, max-age=60</code> khi một nửa người dùng đi qua proxy chia sẻ.</li>
  <li><strong>Áp vào đề tài dự án xuyên suốt của bạn:</strong> Trong thư mục hồ sơ <code>my-system-design-portfolio/</code>, viết thêm bảng 10 dòng "Yêu cầu, Tỉ lệ Đọc/Ghi &amp; Chính sách Chuyển hướng" chốt rõ route nào dùng <code>302 + no-store</code>, route nào được dùng <code>301</code> và thời gian giữ bia mộ cho mã QR/link chia sẻ của đề tài bạn.</li>
</ol>
<p><strong>Đạt khi:</strong> Bước 1 in ra đỉnh đọc <code>231,481.5 req/s</code>, tổng đĩa <code>18.01 TiB</code> (RF=2) và <code>15.89 GiB</code> RAM Redis thuần; Bước 2 chặn <code>Dashboard</code> với mã <code>422</code>; Bước 3 cho thấy <code>301</code> mặc định làm mất <code>82.7%</code> lượt bấm (<code>82,734 / 100,000</code>) và đẩy <code>51,407</code> lượt bấm (<code>68.5%</code>) sang URL cũ lỗi sau lượt #25.000.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Read-to-Write Ratio (tỉ lệ đọc/ghi 100:1)</span><span class="v">Số lượt chuyển hướng trên mỗi link được tạo; con số quyết định hiệu quả cache và việc ưu tiên mở rộng đường đọc trước đường ghi.</span></div>
  <div class="kv"><span class="k">Control Plane / Data Plane (mặt phẳng điều khiển / dữ liệu)</span><span class="v">Tách API quản lý link cần đăng nhập (<code>/v1/links</code>) khỏi đường chuyển hướng công khai siêu nhanh (<code>GET /{code}</code>) để tách SLO và vùng ảnh hưởng.</span></div>
  <div class="kv"><span class="k">Heuristically Cacheable (tự cache theo suy đoán — RFC 9110)</span><span class="v">Các phản hồi HTTP (như <code>301</code>, <code>308</code>) mà trình duyệt và proxy được phép tự lưu đệm ngay cả khi server không gửi <code>Cache-Control</code>.</span></div>
  <div class="kv"><span class="k">Lazy Expiration (kiểm tra hết hạn lười)</span><span class="v">Kiểm <code>now &gt;= expires_at</code> ngay trên đường đọc <code>GET /{code}</code> để trả <code>410 Gone</code> tức thì mà không phải chờ job cron quét.</span></div>
  <div class="kv"><span class="k">Tombstone (bia mộ)</span><span class="v">Giữ lại bản ghi mã đã hết hạn hoặc đã xoá trong CSDL (thay vì xoá cứng) để kẻ xấu không thể đăng ký chiếm lại mã QR hay link cũ.</span></div>
  <div class="kv"><span class="k">Idempotency-Key (khoá luỹ đẳng)</span><span class="v">Mã định danh do client gửi kèm <code>POST /v1/links</code> để khi mạng chập chờn gửi lại, server trả đúng link cũ thay vì đẻ trùng hoặc báo lỗi <code>409</code> giả.</span></div>
  <div class="kv"><span class="k">Optimistic Locking (khoá lạc quan với <code>If-Match</code>)</span><span class="v">Gửi phiên bản <code>ETag</code> hiện tại trong <code>PATCH</code> để hai người sửa cùng lúc không âm thầm ghi đè nhau (trả <code>412 Precondition Failed</code>).</span></div>
  <div class="kv"><span class="k">Partial Index (chỉ mục bán phần)</span><span class="v">Chỉ mục PostgreSQL có mệnh đề <code>WHERE</code> (chỉ lập chỉ mục link còn sống có ngày hết hạn) giúp giữ chỉ mục siêu gọn và quét hết hạn cực nhanh.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Một dịch vụ rút gọn link <strong>đọc:ghi 100:1</strong> ở mức 100 triệu link/tháng <em>không</em> nghẽn ghi (<code>38,6 ghi/giây</code> TB) hay băng thông (<code>0,14 Gbps</code> đỉnh), mà nghẽn ở <strong>đồng thời đường đọc và lưu trữ 5 năm</strong> (đỉnh <code>38.580 đọc/giây</code>, <code>9,00 TiB</code> đĩa RF=2). RAM Redis thuần (~<code>3,97 GiB</code> dưới giả định tự đặt <code>5</code> click/link/ngày) tỉ lệ nghịch với số click/link/ngày, và vẫn phải định cỡ PG read replica cho phần trượt cache (<code>~7,7k/s</code> đỉnh ở hit 80%, <code>~1,9k/s</code> ở hit 95%) kèm negative cache cho <code>404</code>.</li>
  <li>Chọn kiến trúc đúng cỡ theo bảng chi phí ước chừng (±30–50%): web cá nhân như <code>cuongthai.com</code> chỉ cần <strong>1 VPS (~$15–$25/tháng)</strong>, 50 trường LabFlow chạy gọn trên Managed PG + Redis + Cloudflare (~$250–$450/tháng), chỉ quy mô hàng tỉ link toàn cầu mới cần phân mảnh và tầng biên (~$4.000–$8.000/tháng).</li>
  <li>Tách <strong>Control Plane</strong> (<code>/v1/links</code>) khỏi <strong>Data Plane</strong> trên tên miền ngắn không cookie (<code>go.…</code>), đồng thời <strong>tách hai không gian tên</strong>: <code>links(code)</code> phân biệt hoa/thường (sẵn sàng hash-partition, giữ đủ <code>62^7</code>) và bảng nhỏ không partition <code>custom_aliases(code_lower)</code>. Kết hợp kiểm URL lúc ghi với kiểm IP thực lúc worker fetch và quét lại định kỳ để chống DNS rebinding và tên miền đổi chủ.</li>
  <li>Kết hợp <strong>kiểm tra hết hạn lười khi đọc</strong> (trả <code>410 Gone</code> ngay lập tức) với <strong>quét nền theo partial index + bia mộ</strong> để không ai chiếm đoạt được mã QR hay áp-phích cũ.</li>
  <li>Mặc định <strong><code>302 Found + Cache-Control: private, no-store</code></strong> cho link cần thống kê hoặc sửa đích; trong kịch bản mô phỏng cache 24h &amp; 22.000 trình duyệt của Demo 3, <code>301</code> mặc định giảm <code>69,4%</code> tải origin nhưng mất <code>69,4%</code> thống kê và đẩy <code>68,1%</code> lượt bấm sau khi sửa vào URL cũ lỗi (ngoài đời trình duyệt thật thường giữ <code>301</code> còn lâu hơn).</li>
  <li>Bước tiếp theo: ở <a href="/courses/system-design/learn?lessonSlug=sysd-4-2-sinh-ma">Bài 4.2</a>, bạn sẽ thiết kế bộ sinh mã ngắn không trùng trên nhiều máy chủ mà không để lộ chuỗi đoán được.</li>
</ul>

<a class="link-card" href="https://github.com/donnemartin/system-design-primer" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">System Design Primer (GitHub)</span><span class="lc-sub">Tài liệu nền kinh điển về ước lượng nhanh và case study rút gọn link Pastebin/Bit.ly.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức PostgreSQL</span><span class="lc-sub">Tra cứu cột sinh tự động (generated column), ràng buộc UNIQUE/CHECK và chỉ mục bán phần (partial index) trong lược đồ bảng links.</span></span>
</a>
<a class="link-card" href="https://stripe.com/blog/idempotency" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering — Thiết kế API vững vàng với Idempotency</span><span class="lc-sub">Cách các hệ thống lớn cài đặt Idempotency-Key an toàn để gửi lại khi rớt mạng không tạo tài nguyên trùng.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google Site Reliability Engineering (SRE Book)</span><span class="lc-sub">Tài liệu gốc về cách chốt SLO 99,9% vs 99,99% và tách ngân sách lỗi giữa đường đọc và đường ghi.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu API chính thức Node.js</span><span class="lc-sub">Tra cứu bộ phân tích URL chuẩn WHATWG, node:sqlite (DatabaseSync) và node:crypto dùng trong cả ba demo chạy cục bộ.</span></span>
</a>
</div>
`,
    },
    {
      title: "4.2 — Generating short codes without collisions across servers|||4.2 — Sinh mã ngắn không trùng trên nhiều máy chủ",
      slug: "sysd-4-2-sinh-ma",
      type: "LESSON",
      isFreePreview: true,
      description: "Thiết kế bộ sinh mã ngắn 7 ký tự không trùng trên nhiều máy chủ: so sánh Base62/Base58, cấp dải ID trước kèm double-buffering, băm + xử lý trùng bằng ON CONFLICT, và mã hoá hoán vị Feistel 42-bit chống dò quét.",
      content: `
${G04_2}
<div class="ml-en">
<span class="eyebrow">Chapter 4 · Lesson 4.2 · Case study: URL shortener at scale</span>
<h2>Generating short codes without collisions across servers</h2>
<p class="lead">In <a href="/courses/system-design/learn?lessonSlug=sysd-4-1-yeu-cau-uoc-luong">Lesson 4.1</a>, we sized <strong>LinkScale</strong> (<code>go.labflow.edu.vn</code>) at <strong>100 million new links/month</strong> (<strong>385.8 writes/s peak</strong>) and <strong>6 billion links over 5 years</strong>. Now you are running 10 to 50 stateless app servers behind a load balancer (<a href="/courses/system-design/learn?lessonSlug=sysd-2-3-stateless-lb">Lesson 2.3</a>), and every server must mint a 7-character short code in under a few milliseconds — with <strong>zero collisions</strong>, <strong>zero central bottleneck</strong>, and <strong>zero guessable patterns</strong> that let attackers scrape private links or steal your daily growth numbers. By the end of this lesson, you will prove with runnable Node.js + SQLite benchmarks how <strong>pre-allocated ID ranges with double-buffering</strong> cut coordinator SQL traffic by nearly <strong>1,000×</strong>, measure how <strong>hashing + collision retry</strong> degrades as a keyspace fills up, and build a <strong>42-bit Feistel bijection with Base58</strong> that delivers 0% collisions at ~65,000+ codes/s per core without leaking sequential order.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/api-design/learn?lessonSlug=api-11-2-rut-gon-link">API &amp; System Design — 11.2 Interview: URL shortener (1)</a> (Base62, DB <code>UNIQUE</code>, and the birthday paradox) and <a href="/courses/authentication/learn?lessonSlug=auth-1-2-ngau-nhien">Authentication — 1.2 Randomness, and how many bits are enough</a> (why <code>Math.random()</code> is predictable). This lesson skips those single-node basics and goes straight to multi-server distributed code generation.</p></div>

<h3>1. Keyspace math, alphabet trade-offs &amp; five distributed architectures</h3>

<p>Before writing a single line of generator code, answer two quantitative questions: <strong>how long must the short code be</strong>, and <strong>why can we not reuse Snowflake or UUIDv7 directly from <a href="/courses/system-design/learn?lessonSlug=sysd-3-5-dinh-danh">Lesson 3.5</a>?</strong></p>

<p><strong>Everyday analogy:</strong> Think of short codes like <strong>car license plates</strong> for a fast-growing country. If a plate only has 4 digits (10,000 combinations), the licensing office runs out in a month and every new car collides with an existing plate. If you instead print a 22-character vehicle identification number (VIN) on the bumper, nobody can read or type it. A URL shortener sits right in that narrow sweet spot: short enough to fit cleanly in an SMS, QR code, or classroom slide (<strong>7 characters</strong>), yet spacious enough to survive decades of writes and server crashes.</p>

<p>Let us check the exact numbers for <strong>6 billion links over 5 years</strong> (from Lesson 4.1) across four keyspaces — plus why <strong>Snowflake (64-bit)</strong> and <strong>UUIDv7 (128-bit)</strong> fail the length requirement:</p>

<ul>
  <li><strong>Base62, 6 characters</strong> (<code>62^6 = 56,800,235,584</code>, ~35.73 bits): after 5 years, <strong>10.56%</strong> of the entire space is already occupied. If you generate random or hashed 6-char codes, roughly <strong>1 in every 10 writes</strong> collides on the first try!</li>
  <li><strong>Base58, 7 characters</strong> (<code>58^7 = 2,207,984,167,552</code>, ~41.01 bits): drops the four look-alike characters <code>0</code> (zero), <code>O</code> (capital O), <code>I</code> (capital i), and <code>l</code> (lowercase L) so students typing a link off a projector never confuse <code>1lI</code> or <code>0O</code>. After 5 years, only <strong>0.27%</strong> of the space is used — it lasts <strong>~1,840 years</strong> at 100M links/month!</li>
  <li><strong>Base62, 7 characters</strong> (<code>62^7 = 3,521,614,606,208</code>, ~41.68 bits): only <strong>0.17%</strong> used after 5 years (~2,935 years of runway).</li>
  <li><strong>Snowflake 64-bit / UUIDv7 128-bit</strong>: converting a 63-bit positive Snowflake to Base62 takes up to <strong>11 characters</strong> (<code>AzL8n0Y58m7</code>), and a 128-bit UUIDv7 takes <strong>22 characters</strong> (<code>7n42DGM5Tflk9n8mt7Fhc7</code>). Great for internal primary keys (Lesson 3.5), far too long for a branded short URL.</li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Constraint 1 — Length</span><span class="lz-v">Target <strong>7 characters</strong> (<code>58^7 ≈ 2.21T</code> or <code>62^7 ≈ 3.52T</code>). Keeps QR matrices low-density and SMS links compact.</span></div>
  <div class="lz-layer"><span class="lz-k">Constraint 2 — Zero Collision</span><span class="lz-v">Two concurrent servers must never overwrite each other&#39;s URL. Either mathematically disjoint (ranges + bijection) or guarded by a database <code>UNIQUE</code> index + retry.</span></div>
  <div class="lz-layer"><span class="lz-k">Constraint 3 — Multi-Server Speed</span><span class="lz-v">App servers must generate codes in RAM (&lt; 0.1 ms) without taking a global database lock on every single <code>POST /v1/links</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Constraint 4 — Unpredictability</span><span class="lz-v">Knowing <code>/AUMa</code> must NOT reveal <code>/AUMb</code> or how many links your company created today.</span></div>
  <div class="lz-layer"><span class="lz-k">Constraint 5 — Operational Simplicity</span><span class="lz-v">Survives container crashes, rolling deploys, and database failovers without leaking duplicate codes or requiring complex consensus.</span></div>
</div>

<p>Across the industry, five architectures compete to satisfy those five constraints. Compare their trade-offs before picking one:</p>

<table>
  <thead>
    <tr>
      <th>Strategy</th>
      <th>Coordination across N servers</th>
      <th>Collision rate</th>
      <th>Predictable?</th>
      <th>When to pick / avoid</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>1. Single DB Sequence + Raw Base62</strong></td>
      <td>1 DB round-trip per write (or PG <code>SEQUENCE CACHE</code>)</td>
      <td><strong>0%</strong></td>
      <td><strong>YES (Fatal!)</strong> — <code>AUMa → AUMb</code></td>
      <td>Never expose raw Base62 publicly; only safe for strictly internal IDs.</td>
    </tr>
    <tr>
      <td><strong>2. Pre-allocated ID Range + Raw Base62</strong></td>
      <td>1 DB <code>UPDATE</code> per 10,000 links (~0.04 QPS)</td>
      <td><strong>0%</strong></td>
      <td><strong>YES (Fatal!)</strong> — leaks volume &amp; neighbors</td>
      <td>Fast, but still vulnerable to scraping unless paired with a permutation layer.</td>
    </tr>
    <tr>
      <td><strong>3. Pre-allocated Range + 42-bit Feistel + Base58/62</strong></td>
      <td>1 DB <code>UPDATE</code> per 10,000 links; 100-byte coordinator row</td>
      <td><strong>0%</strong> (mathematical bijection)</td>
      <td><strong>NO</strong> (keyed 4-round HMAC-SHA256)</td>
      <td><strong>Sweet spot for large scale</strong>: 0% collisions, 0 extra storage, unguessable, ~64k+ codes/s/core.</td>
    </tr>
    <tr>
      <td><strong>4. Truncated Hash (SHA-256) + Retry</strong></td>
      <td>None at generation; DB <code>UNIQUE</code> settles races</td>
      <td><code>p = K / S</code> (~0.17% at 6B on <code>62^7</code>)</td>
      <td><strong>NO</strong> (with salt/nonce)</td>
      <td>Works only if you include <code>owner + nonce</code> (avoid accidental global dedup) and enforce <code>ON CONFLICT</code>.</td>
    </tr>
    <tr>
      <td><strong>5. CSPRNG (<code>crypto.randomInt</code>) + <code>UNIQUE</code> / KGS</strong></td>
      <td>None for CSPRNG; KGS uses pre-generated <code>unused_keys</code> DB</td>
      <td><code>p = K / S</code> for CSPRNG; 0% for KGS</td>
      <td><strong>NO</strong> (CSPRNG)</td>
      <td><strong>CSPRNG + <code>UNIQUE</code></strong> is the best Day-1 default (small/mid scale). KGS adds gigabytes of pre-generated key storage and table locking overhead.</td>
    </tr>
  </tbody>
</table>

<h3>2. Base62 of an ID &amp; Pre-allocated ID Ranges across servers (Demo 1)</h3>

<p>Why do teams reach for <strong>pre-allocated ID ranges</strong> (also known as the <em>Hi-Lo</em> or <em>segment allocator</em> pattern) when scaling from 1 server to 50 servers? Suppose every <code>POST /v1/links</code> asks PostgreSQL for the next number one at a time. At 385 writes/s peak — or 5,000 writes/s during a massive campaign — every app server contends on the same coordinator row or sequence over the network, turning ID allocation into a serialized choke point.</p>

<p><strong>Everyday analogy:</strong> Imagine a stadium parking lot with <strong>10 entry gates</strong>. If all 10 attendants have to run into the manager&#39;s office to fetch one numbered ticket per car, traffic backs up onto the highway. Instead, the manager hands Gate 1 tickets <code>1–1,000</code>, Gate 2 tickets <code>1,001–2,000</code>, and so on. Each attendant tears off tickets at hand speed (RAM speed, zero trips to the office). Better yet, when Gate 1 reaches ticket <code>800</code> (<strong>80% used</strong>), a runner quietly fetches the next stack (<code>10,001–11,000</code>) in the background (<strong>double-buffering</strong>) so Gate 1 never pauses for even a millisecond when ticket <code>1,000</code> is handed out!</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Lease a range</span><span class="lz-d">App Server #1 runs one atomic <code>UPDATE id_ranges SET next_id = next_id + 10000 RETURNING ...</code> in PostgreSQL. Cost: 1 tiny row lock for 0.5 ms.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Mint in RAM</span><span class="lz-d">App Server #1 hands out IDs <code>2,500,000 → 2,509,999</code> locally from memory. Zero network calls to the coordinator for the next 10,000 links!</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Double-buffer at 80%</span><span class="lz-d">When 8,000 IDs are consumed (20% left), an async background call pre-fetches a <code>standby</code> range so the rollover at 100% adds 0 ms tail latency.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Crash safely leaves a gap</span><span class="lz-d">If Server #1 crashes at ID #2,503,000, the unused 7,000 IDs (plus any standby) are simply abandoned — never reused, so <strong>collisions remain strictly 0%</strong>.</span></div>
</div>

<p>Compare that with a <strong>Key Generation Service (KGS)</strong> — a classic textbook design that pre-generates millions of random 7-character codes offline into an <code>unused_keys</code> table and moves claimed batches into <code>used_keys</code>. Look closely at the numbers: storing 1 billion pre-generated 7-character keys plus B-tree indexes consumes <strong>tens of gigabytes</strong> of disk and requires row locking (<code>FOR UPDATE SKIP LOCKED</code>) or a separate key-pool service to operate. In contrast, the <code>id_ranges</code> table holds <strong>one single 100-byte row</strong> representing all 3.52 trillion codes, and you still get random-looking codes by passing each allocated integer through a 42-bit Feistel permutation (Section 4)!</p>

<p>Let us measure this live on <code>node:sqlite</code> (<code>chay/sysd-4-2-sinh-ma/01-cap-dai-id-nhieu-server.mjs</code>): we simulate <strong>8 app servers</strong> issuing <strong>80,000 links</strong>, comparing 1-by-1 SQL allocation against pre-allocated ranges (<code>BLOCK_SIZE=1000</code>) with 80% double-buffering — and we deliberately <strong>crash 2 app servers mid-flight</strong> at link #38,960 (right after they have pre-fetched their standby buffers!):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-4-2-sinh-ma/01-cap-dai-id-nhieu-server.mjs (core range allocator + double-buffer)</span>
const stmtAlloc = db.prepare(&#96;
  UPDATE id_ranges
  SET next_id = next_id + ?
  WHERE biz_tag = ?
  RETURNING next_id - ? AS range_start, next_id - 1 AS range_end
&#96;);

function allocateRange(bizTag, step) {
  sqlCalls++;
  db.exec(&#39;BEGIN IMMEDIATE&#39;);
  try {
    const row = stmtAlloc.get(step, bizTag, step);
    db.exec(&#39;COMMIT&#39;);
    return { start: Number(row.range_start), end: Number(row.range_end) };
  } catch (err) {
    db.exec(&#39;ROLLBACK&#39;);
    throw err;
  }
}

<span class="tok-comment">// Inside AppServerAllocator.nextId(): prefetch standby range at 80% utilization</span>
const remaining = this.current.end - this.current.cursor + 1;
if (!this.standby &amp;&amp; remaining &lt;= Math.floor(this.blockSize * 0.2)) {
  const r = allocateRange(&#39;short_range&#39;, this.blockSize);
  this.standby = { cursor: r.start, end: r.end };
  this.prefetches++;
}</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1 — one run; timing varies by machine, while SQL counts and gap math are deterministic):</p>

<div class="out">=== PHAN A: KHONG GIAN MA &amp; MAT DO SU DUNG O QUY MO 6 TI LINK (5 NAM) ===
Gia dinh LinkScale (Bai 4.1): 6,000,000,000 link trong 5 nam (100,000,000 link/thang)

- Base62 - 6 ky tu               | S =      56,800,235,584 | ~35.73 bit | dung o 5 nam: 10.5633% | can sau ~47.3 nam
- Base58 - 7 ky tu (bo 0/O/I/l)  | S =   2,207,984,167,552 | ~41.01 bit | dung o 5 nam:  0.2717% | can sau ~1840.0 nam
- Base62 - 7 ky tu               | S =   3,521,614,606,208 | ~41.68 bit | dung o 5 nam:  0.1704% | can sau ~2934.7 nam
- Base62 - 8 ky tu               | S = 218,340,105,584,896 | ~47.63 bit | dung o 5 nam:  0.0027% | can sau ~181950.1 nam
- Snowflake 64-bit sang Base62   | toi da 11 ky tu (vd: AzL8n0Y58m7) -&gt; qua dai cho URL ngan
- UUIDv7 128-bit sang Base62     | toi da 22 ky tu (vd: 7n42DGM5Tflk9n8mt7Fhc7) -&gt; qua dai cho URL ngan

=== PHAN B: CAP TUNG ID (1-BY-1) VS CAP DAI ID TRUOC (DOUBLE-BUFFER + CRASH) ===
Cau hinh: 80,000 link | 8 app server | BLOCK_SIZE=1,000 | 2 server crash giua chung

1) Ket qua do tren SQLite:
   - Cap tung ID (1-by-1) :  80,000 lenh SQL |  255.2 ms | ~313,439 ID/s | trung: 0
   - Cap theo dai (1000)   :      90 lenh SQL |    6.6 ms | ~12,103,332 ID/s | trung: 0
   - Giam tai SQL         : 888.9x it cau UPDATE hon | nhanh hon 38.6x
   - Nap truoc 80%        : 80 luot double-buffer thanh cong

2) Hao hut ID (gap) khi server crash giua chung:
   - So server crash      : 2 server (tai moc link #38,960)
   - Tong ID bo phi       : 2,260 ID (0 lan trung ma!)
   - Ty le tren 58^7      : 1.02e-7% khong gian
   - Mo phong 100 nam     : 100 crash/ngay x 10,000 ID = 36,500,000,000 ID (~1.0365% cua 62^7)

3) Mau ID phan tach (Base58 dem 7 ky tu, khong chong lan giua cac app server):
   - App Server #1: 2500000-&gt;111DpAT | 2500001-&gt;111DpAU | 2500002-&gt;111DpAV
   - App Server #2: 2501000-&gt;111DpTh | 2501001-&gt;111DpTi | 2501002-&gt;111DpTj
   - App Server #3: 2502000-&gt;111Dpkw | 2502001-&gt;111Dpkx | 2502002-&gt;111Dpky

4) QPS xuong bang id_ranges o quy mo LinkScale (385.8 ghi/s dinh):
   - BLOCK_SIZE =   100 -&gt; 3.858 UPDATE/s dinh (1 lenh moi 0.3 giay)
   - BLOCK_SIZE =  1000 -&gt; 0.386 UPDATE/s dinh (1 lenh moi 2.6 giay)
   - BLOCK_SIZE = 10000 -&gt; 0.039 UPDATE/s dinh (1 lenh moi 25.9 giay)</div>

<p>Read every number in that output carefully:</p>
<ul>
  <li><strong>888.9× fewer database writes:</strong> <code>80,000</code> SQL statements dropped to just <code>90</code> (and at LinkScale&#39;s 385.8 writes/s peak with <code>BLOCK_SIZE = 10,000</code>, the coordinator receives only <strong>0.039 UPDATE/s</strong> — one tiny write every <strong>25.9 seconds</strong>!). Even in-memory SQLite ran <strong>38.6× faster</strong>; over a real network (1–2 ms per PostgreSQL round-trip), the speedup is hundreds of times larger.</li>
  <li><strong>Crash losses are mathematically harmless:</strong> When 2 servers crashed right after double-buffering at link #38,960, they abandoned <code>2,260</code> unused IDs (130 remaining in <code>current</code> + 1,000 in <code>standby</code> per server). That is <code>0.000000102%</code> of <code>58^7</code> — and even in an absurd nightmare where 100 servers crash every single day for 100 years losing 10,000 IDs each, you still lose only <strong>1.04%</strong> of <code>62^7</code>!</li>
  <li><strong>Look at lines 27–29:</strong> Server #1 printed <code>111DpAT, 111DpAU, 111DpAV</code>. Notice why ID <code>2,500,000</code> became 7-char <code>111DpAT</code> here (while Demo 3 prints 4-char <code>AUMa</code>): Demo 1 encodes into <strong>7-character left-padded Base58</strong> (padded on the left with <code>1</code>, Base58&#39;s zero digit), whereas unpadded Base62 only needs 4 characters for <code>2,500,000</code>. Crucially, <strong>left-padding with zero does NOT hide sequential order</strong> — the leading <code>111Dp…</code> prefix stays fixed while the last character steps <code>T → U → V</code>! Zero collisions, <em>but completely guessable</em>; we fix predictability in Section 4.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — using Redis <code>INCRBY</code> as the sole source of truth for ID ranges.</strong> Redis is tempting because <code>INCRBY</code> takes 0.2 ms. However, the <strong>primary risk during failover is asynchronous replication</strong>: if the Redis primary crashes before replicating its latest <code>INCRBY</code> commands to the replica, the newly promoted primary hands out an <strong>already-allocated range</strong> to another app server — causing silent collisions across thousands of links (note that enabling AOF <code>appendfsync always</code> on disk does <em>not</em> prevent this cross-node replication loss; by contrast, <code>appendfsync everysec</code> is a separate single-node risk that can lose up to ~1 second of recent writes on sudden power loss). You <em>can</em> still use Redis if your failover runbook jumps the counter forward by a generous safety margin (e.g., <code>+10,000,000</code> IDs) before resuming traffic, but that adds operational complexity and runbook risk. Because <code>BLOCK_SIZE = 10,000</code> sends only <strong>0.039 UPDATE/s</strong> at LinkScale&#39;s peak, storing <code>id_ranges</code> in durable <strong>PostgreSQL</strong> (with synchronous WAL commit) is far simpler and safer.</p></div>

<h3>3. Hashing + collision resolution at scale (Demo 2)</h3>

<p>What if you want <strong>zero range coordinator</strong> at all? Each app server generates a 7-character code directly — either by drawing cryptographically secure random characters (<strong>CSPRNG</strong>, our recommended Day-1 default) or by hashing the input with SHA-256 — and inserts straight into PostgreSQL. When two servers happen to produce the same 7-character code, the database <code>PRIMARY KEY (code)</code> / <code>UNIQUE</code> index rejects the loser, and that server retries.</p>

<p>For the Day-1 <strong>CSPRNG → Base58</strong> default, do <strong>not</strong> write <code>crypto.randomBytes(7)[i] % 58</code>: because <code>256 = 4 × 58 + 24</code> is not divisible by <code>58</code>, taking modulo <code>58</code> introduces <strong>modulo bias</strong> (the first 24 characters appear 5/256 ≈ 1.95% of the time vs 4/256 ≈ 1.56% for the other 34 — a 25% skew!). Instead, use <strong>rejection sampling</strong> via Node.js&#39;s built-in <code>crypto.randomInt(58)</code>:</p>

<pre><code class="language-javascript">import { randomInt } from &#39;node:crypto&#39;;

const BASE58 = &#39;123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz&#39;;

<span class="tok-comment">// Day-1 default: CSPRNG + rejection sampling (zero modulo bias)</span>
function randomCode(len = 7) {
  let code = &#39;&#39;;
  for (let i = 0; i &lt; len; i++) {
    code += BASE58[randomInt(BASE58.length)];
  }
  return code;
}</code></pre>

<p>In <a href="/courses/api-design/learn?lessonSlug=api-11-2-rut-gon-link">API Design 11.2</a>, you measured the birthday paradox for <em>empty</em> tables (1 million links). In production, you care about the <strong>steady-state occupancy load factor</strong> <code>p = K / S</code> when your table already holds <code>K</code> billion rows:</p>

<ul>
  <li>The probability that a brand-new hashed/random code collides on attempt 1 is <code>p = K / S</code>.</li>
  <li>The expected number of attempts per insert is <code>1 / (1 - p)</code> <em>(when retries are unbounded)</em>.</li>
  <li>The probability of still colliding after <code>m</code> attempts (hitting <code>MAX_RETRIES</code> and returning HTTP <code>503</code>) is <code>p^m</code>.</li>
</ul>

<p>Let us test this in real code on <code>node:sqlite</code> (<code>chay/sysd-4-2-sinh-ma/02-bam-xu-ly-trung-va-ap-tai.mjs</code>). To observe 10%, 50%, and 80% full keyspaces in seconds rather than inserting 30 billion rows, Part A scales the domain down to <code>62^3 = 238,328</code> codes and compares the naive <strong><code>SELECT</code>-then-<code>INSERT</code></strong> pattern against PostgreSQL&#39;s idiomatic <strong><code>INSERT ... ON CONFLICT (code) DO NOTHING</code></strong> (<code>INSERT OR IGNORE</code> in SQLite). Part B exposes the <strong>business bug of global URL deduplication</strong>, and Part C projects 6 billion links against the RAM cost of a <strong>Bloom Filter</strong>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-4-2-sinh-ma/02-bam-xu-ly-trung-va-ap-tai.mjs (core retry loop with ON CONFLICT)</span>
function hashToCode(input, spaceBigInt, len) {
  const digest = createHash(&#39;sha256&#39;).update(input).digest();
  const val = digest.readBigUInt64BE(0) % spaceBigInt;
  return encodeBase62Fixed(val, len);
}

<span class="tok-comment">// Good pattern: skip SELECT, attempt atomic INSERT directly (1 round-trip when no collision)</span>
const stmtInsertIgnore = db.prepare(
  &#39;INSERT OR IGNORE INTO links (code, owner_id, long_url) VALUES (?, ?, ?)&#39;
);
for (let attempt = 0; attempt &lt; MAX_RETRIES; attempt++) {
  const code = hashToCode(&#96;&#36;{ownerId}:&#36;{url}#&#36;{attempt}&#96;, spaceBigInt, codeLen);
  const info = stmtInsertIgnore.run(code, ownerId, url);
  if (info.changes === 1) return code; <span class="tok-comment">// committed without race condition!</span>
}
throw new Error(&#39;CODE_GENERATION_EXHAUSTED&#39;);</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1 — deterministic counts for fixed inputs):</p>

<div class="out">=== PHAN A: BAM + XU LY TRUNG KHI KHO DAY DAN (KHONG GIAN THU NHO 62^3 = 238,328) ===
Chen them 5,000 link moi o moi muc day | MAX_RETRIES = 8

Muc day 10% ( 23,832 ma co san):
  - Trung &amp; thu lai (ON CONFLICT) :    632 lan | TB 1.13 lan thu/link (ly thuyet ~1.11) | vuot MAX_RETRIES: 0
  - Tong cau SQL (SELECT -&gt; INS)  : 10,640 cau
  - Tong cau SQL (ON CONFLICT)    :  5,632 cau (tiet kiem 47.1% so luong round-trip DB)
Muc day 50% (119,164 ma co san):
  - Trung &amp; thu lai (ON CONFLICT) :  5,111 lan | TB 2.02 lan thu/link (ly thuyet ~2.00) | vuot MAX_RETRIES: 27
  - Tong cau SQL (SELECT -&gt; INS)  : 15,090 cau
  - Tong cau SQL (ON CONFLICT)    : 10,084 cau (tiet kiem 33.2% so luong round-trip DB)
Muc day 80% (190,662 ma co san):
  - Trung &amp; thu lai (ON CONFLICT) : 17,193 lan | TB 4.26 lan thu/link (ly thuyet ~5.00) | vuot MAX_RETRIES: 904
  - Tong cau SQL (SELECT -&gt; INS)  : 25,282 cau
  - Tong cau SQL (ON CONFLICT)    : 21,289 cau (tiet kiem 15.8% so luong round-trip DB)

=== PHAN B: BAY BAM GOP TRUNG TOAN CUC VS BAM TACH NGU CANH ===
1) Bam thuan SHA-256(url) cat 7 ky tu:
   - Khoa CNTT tao link       -&gt; /hN136LY
   - Phong Dao Tao tao link   -&gt; /hN136LY (TRUNG MA: true)
   -&gt; He qua: Khoa CNTT tat chien dich (410 Gone) =&gt; to roi cua Phong Dao Tao CHET THEO!
2) Bam co ngu canh SHA-256(owner_id + url + nonce):
   - Khoa CNTT tao link       -&gt; /Z2soYrT
   - Phong Dao Tao tao link   -&gt; /vqeepSR (DOC LAP: true)

=== PHAN C: TY LE TRUNG O QUY MO 6,000,000,000 LINK &amp; BLOOM FILTER ===
- Base62 - 6 ky tu   | day p = 10.5633% | xac suat retry lan 1: 10.5633% | can toi lan 3 (p^2): 11158.41 / 1 trieu link
- Base58 - 7 ky tu   | day p =  0.2717% | xac suat retry lan 1:  0.2717% | can toi lan 3 (p^2):     7.38 / 1 trieu link
- Base62 - 7 ky tu   | day p =  0.1704% | xac suat retry lan 1:  0.1704% | can toi lan 3 (p^2):     2.90 / 1 trieu link
- Base62 - 8 ky tu   | day p =  0.0027% | xac suat retry lan 1:  0.0027% | can toi lan 3 (p^2):     0.00 / 1 trieu link

Chi phi RAM Bloom Filter (1% false positive) cho 6,000,000,000 link:
  - 9.59 bit/link -&gt; 6.70 GiB RAM (chua ke dong bo qua cac app server &amp; khong xoa duoc)
  - So sanh: dung 62^7 + INSERT ... ON CONFLICT DO NOTHING chi trung 0.17% va TON 0 GiB RAM!</div>

<p>Three engineering insights jump straight out of those measurements:</p>
<ol>
  <li><strong>Never <code>SELECT</code> before <code>INSERT</code>:</strong> At 10% fill, checking first with <code>SELECT</code> sent <code>10,640</code> SQL queries instead of <code>5,632</code> — wasting <strong>47.1%</strong> of your database round-trips while STILL having a TOCTOU race condition between <code>SELECT</code> and <code>INSERT</code> across multiple servers! Going straight to <code>INSERT ... ON CONFLICT (code) DO NOTHING RETURNING code</code> cuts round-trips nearly in half and stays 100% atomic.</li>
  <li><strong>Watch the cliff at 80% fill:</strong> With <code>MAX_RETRIES = 8</code>, once the keyspace hit 80% occupancy, <strong>904 out of 5,000 writes (18.1%) failed outright</strong> even though 20% of the space was still empty! Notice also why the 80% run printed <code>TB 4.26 lan thu/link (ly thuyet ~5.00)</code>: the observed average (<code>4.26</code>) is lower than <code>1 / (1 - 0.8) = 5.00</code> because it includes the <strong>904 links that stopped early at 8 attempts</strong> — the formula <code>1 / (1 - p)</code> only holds when retries are unbounded (with a cap of <code>m = 8</code>, the truncated expectation is <code>(1 - 0.8^8) / (1 - 0.8) ≈ 4.16</code> at fixed 80%, rising slightly to <code>4.26</code> as successful inserts fill the table further). That is why you monitor keyspace utilization and expand from 7 to 8 characters decades before approaching 50% fill.</li>
  <li><strong>Do you need a Bloom Filter on the write path?</strong> Textbooks often suggest placing a Bloom Filter (a probabilistic bit-array that answers "definitely not in set" or "maybe in set") in front of the database to skip colliding hashes before hitting PostgreSQL. Do the math first: for 6 billion links at a 1% false-positive rate (<code>-ln(0.01) / (ln 2)^2 ≈ 9.59 bits/item</code>), a Bloom Filter burns <strong>6.70 GiB of RAM</strong>, must be synchronized across 20 app servers, and cannot delete expired entries. Meanwhile, <code>62^7 + INSERT ... ON CONFLICT DO NOTHING</code> collides only <strong>0.17%</strong> of the time and costs <strong>0 GiB of RAM</strong>! (Bloom filters shine on the <em>read path</em> to block 404 random-code floods — covered in <a href="/courses/system-design/learn?lessonSlug=sysd-4-3-doc-nhanh">Lesson 4.3</a>.)</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Trap — deduplicating URLs globally with bare <code>SHA-256(url)</code>.</strong> It sounds clever: "two users shortening the same URL share one row, saving disk!" In reality, disk is dirt cheap (~500 bytes/row) while shared ownership breaks the product: if the IT Faculty and the Registrar Office both shorten the course-registration URL and get the same code <code>/hN136LY</code>, their click analytics merge into garbage, and when the IT Faculty expires its campaign (<code>410 Gone</code>), every QR code printed by the Registrar Office dies instantly! Always include <code>owner_id + nonce</code> (or use an independent allocated ID) unless global deduplication is an explicit product requirement.</p></div>

<h3>4. Predictable codes are a security &amp; business vulnerability — solved with 42-bit Feistel + Base58 (Demo 3)</h3>

<p>Now put on the <strong>attacker&#39;s hat</strong>. Suppose LinkScale uses pre-allocated ID ranges with raw Base62 (<code>/AUMa</code>, <code>/AUMb</code>, <code>/AUMc</code>) because it was fast and collision-free. <em>(Note: small IDs like <code>2,500,000</code> only need 4 characters in unpadded Base62 — even if you left-pad them to our 7-character target length, such as <code>000AUMa</code> in Base62 or <code>111DpAT</code> in Demo 1&#39;s Base58, leading zeros still leave the sequential suffix <code>…AT → …AU → …AV</code> completely exposed.)</em> What goes wrong in production?</p>

<ul>
  <li><strong>1. Scraping "unlisted" links (Sequential Enumeration):</strong> Users constantly shorten links to Google Docs, draft exam sheets, student lab reports, or billing invoices that are "anyone with the link can view." With raw Base62, an attacker creates 1 link, decodes it to an integer, and writes a 10-line loop fetching <code>id - 10,000</code> through <code>id + 10,000</code>. Every single unlisted document gets harvested — a textbook enumeration &amp; object-access risk (<a href="/courses/web-security/learn?lessonSlug=sec-3-1-idor">Web Security 3.1 — IDOR / BOLA</a>).</li>
  <li><strong>2. Leaking exact business metrics:</strong> A competitor creates one link at 08:00 and one at 20:00, decodes both Base62 strings, and subtracts them. They immediately learn your exact daily growth rate with <strong>0% error</strong> — no German Tank estimation even needed (compare with <a href="/courses/system-design/learn?lessonSlug=sysd-3-5-dinh-danh">Lesson 3.5</a>). In Demo 3 Part A below, we simulate a single small branch/tenant (~76,840 links/day in the demo scenario, rather than LinkScale&#39;s full ~3.3M links/day) to show this exact subtraction attack in action.</li>
  <li><strong>3. Weak PRNG (<code>Math.random()</code>):</strong> Replacing sequential IDs with <code>Math.random()</code> is a false fix — V8&#39;s xorshift128+ state can be recovered from a few consecutive outputs (<a href="/courses/authentication/learn?lessonSlug=auth-1-2-ngau-nhien">Authentication 1.2</a>). Always use <code>node:crypto</code> (<code>crypto.randomInt</code> for unbiased alphabet draws, or keyed <code>createHmac</code>).</li>
  <li><strong>4. Profanity &amp; visual ambiguity:</strong> Random or scrambled 7-character strings occasionally spell offensive words in customer-facing URLs, or mix <code>0/O</code> and <code>I/l</code> on printed posters.</li>
  <li><strong>5. Entropy ceiling (a short code is NOT a password!):</strong> Even a perfectly random 7-character Base62 code has only <strong>41.68 bits of entropy</strong> (Base58 has <strong>41.01 bits</strong>). More importantly, at 6 billion links, keyspace occupancy is <strong>0.17%–0.27%</strong> — meaning every single random guess has roughly a <strong>1-in-370 (Base58) to 1-in-587 (Base62)</strong> chance of hitting a live link! At 0.27% hit rate, just <strong>1,000 random guesses</strong> are expected to expose <strong>~2.7 live links</strong> (and a botnet firing 10,000 guesses/second harvests ~27 active links/second if rate limiting fails). Secure session or capability tokens require <strong>≥ 128 bits</strong> — so you need <strong>both rate limiting and real authentication at the destination app</strong> for any link pointing to private student grades or invoices.</li>
</ul>

<p><strong>How do we keep 0% collisions from Pre-allocated ID Ranges while eliminating guessability?</strong> We pass every allocated integer through a <strong>42-bit Balanced Feistel Permutation (4 rounds of HMAC-SHA256 with a secret key) + Cycle-Walking</strong> into the exact domain <code>[0 .. 58^7 - 1]</code> (or <code>[0 .. 62^7 - 1]</code>):</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Split 42 bits into L &amp; R</span><span class="lz-d">Represent the allocated integer <code>id</code> as a 42-bit value (<code>2^42 ≈ 4.40T</code>): upper 21 bits <code>L</code> and lower 21 bits <code>R</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">4 keyed HMAC rounds</span><span class="lz-d">For rounds <code>r = 0..3</code>: <code>(L, R) = (R, L XOR trunc21(HMAC-SHA256(key, R || r)))</code>. Because <code>XOR</code> cancels itself out, every round is 100% invertible — making this a <strong>1-to-1 bijection</strong> on <code>[0 .. 2^42 - 1]</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Cycle-walking into 58^7</span><span class="lz-d">If the 42-bit result lands <code>&gt;= 58^7</code> (2.21T), feed it straight back into Step 1 until it lands <code>&lt; 58^7</code>. Average loops: <code>2^42 / 58^7 = 1.99</code> (or <code>1.25</code> for <code>62^7</code>). Proven 1-to-1 bijection!</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Base58 pad + profanity skip</span><span class="lz-d">Encode into fixed 7-char Base58 (no <code>0, O, I, l</code>). If the lowercase code contains a banned substring, simply discard that ID and advance to <code>id + 1</code> inside the server&#39;s own leased range — no coordination with other servers needed, and passing <code>id + 1</code> through Feistel produces a completely unrelated code (~0.07% skip rate in Demo 3&#39;s 4-word filter).</span></div>
</div>

<p><strong>Wait — why is a Feistel round always invertible even when HMAC-SHA256 is one-way?</strong> Walk through <strong>1 round with small numbers</strong>: suppose <code>L = 10</code> (<code>1010</code>), <code>R = 6</code> (<code>0110</code>), and the one-way function gives <code>F(6) = 3</code> (<code>0011</code>):</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Forward</span><span class="lz-t">(L, R) → (L&#39;, R&#39;)</span><span class="lz-d">Copy right half unchanged: <code>L&#39; = R = 6</code>. Mix left half with <code>F(R)</code>: <code>R&#39; = L XOR F(6) = 10 XOR 3 = 9</code>. Output: <code>(6, 9)</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Reverse 1</span><span class="lz-t">Recover R directly</span><span class="lz-d">Given only <code>(6, 9)</code>, read <code>R = L&#39; = 6</code> straight off the left half — no inversion of <code>F</code> needed!</span></div>
  <div class="lz-step"><span class="lz-k">Reverse 2</span><span class="lz-t">Undo XOR to get L</span><span class="lz-d">Recompute <code>F(6) = 3</code> forward, then XOR again: <code>L = R&#39; XOR F(6) = 9 XOR 3 = 10</code> (since <code>(L XOR F) XOR F = L</code>).</span></div>
</div>

<p>Because every single round reverses uniquely, chaining 4 rounds can never map two different inputs to the same output (a <strong>bijection</strong>). Now, <strong>why does cycle-walking preserve 0% collisions when shrinking into a non-power-of-two domain?</strong> Picture a tiny <strong>3-bit permutation <code>P</code></strong> on <code>[0..7]</code> (size 8) narrowed into target domain <code>[0..5]</code> (size 6), where <code>P</code> forms two closed loops <code>(0 → 6 → 7 → 2 → 5 → 0)</code> and <code>(1 → 4 → 3 → 1)</code>:</p>

<table>
  <thead>
    <tr>
      <th>Input <code>x</code> in <code>0..5</code></th>
      <th>Path under <code>P</code> (repeat while <code>&gt;= 6</code>)</th>
      <th>Walk steps</th>
      <th>Output in <code>0..5</code></th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>0</code></td>
      <td><code>0 → 6</code> (out) <code>→ 7</code> (out) <code>→ 2</code> (in!)</td>
      <td>3</td>
      <td><strong><code>2</code></strong></td>
    </tr>
    <tr>
      <td><code>1</code></td>
      <td><code>1 → 4</code> (in!)</td>
      <td>1</td>
      <td><strong><code>4</code></strong></td>
    </tr>
    <tr>
      <td><code>2</code></td>
      <td><code>2 → 5</code> (in!)</td>
      <td>1</td>
      <td><strong><code>5</code></strong></td>
    </tr>
    <tr>
      <td><code>3</code></td>
      <td><code>3 → 1</code> (in!)</td>
      <td>1</td>
      <td><strong><code>1</code></strong></td>
    </tr>
    <tr>
      <td><code>4</code></td>
      <td><code>4 → 3</code> (in!)</td>
      <td>1</td>
      <td><strong><code>3</code></strong></td>
    </tr>
    <tr>
      <td><code>5</code></td>
      <td><code>5 → 0</code> (in!)</td>
      <td>1</td>
      <td><strong><code>0</code></strong></td>
    </tr>
  </tbody>
</table>

<p>Every input in <code>0..5</code> lands on a <strong>distinct</strong> output in <code>0..5</code> (<code>{2, 4, 5, 1, 3, 0}</code>) because you simply skip over the out-of-range nodes (<code>6, 7</code>) along the same closed cycle — and reversing <code>2</code> with <code>P⁻¹</code> walks backward <code>2 → 7 → 6 → 0</code> straight back to <code>0</code>! In Demo 3 Part B below, watch row <code>2500008</code>: because <code>58^7</code> covers 50.2% of <code>2^42</code>, that ID happened to land out-of-range 4 times before landing inside <code>[0 .. 58^7 - 1]</code> on step <strong>5</strong> (<code>Buoc walk = 5</code>), and still reversed cleanly back to <code>2500008</code>.</p>

<p>Notice a critical engineering beauty of <strong>cycle-walking</strong> (a standard technique in Format-Preserving Encryption): unlike <em>Hashids/Sqids</em> (which only obfuscate visually and are not cryptographically secure against determined attackers), a 4-round Feistel network keyed with HMAC-SHA256 hides sequential structure behind a real secret key, guarantees <strong>0 collisions mathematically</strong>, and still stays invertible if you ever need to trace a code back to its origin ID. Even better: because we store the generated <code>code</code> directly in PostgreSQL&#39;s <code>links</code> table, <strong>the read path <code>GET /{code}</code> never needs to decrypt anything</strong> — and rotating the Feistel key on a fresh ID range never breaks old links!</p>

<p>Let us run Demo 3 (<code>chay/sysd-4-2-sinh-ma/03-feistel-base58-va-bao-mat.mjs</code>) to witness both the attack on raw Base62 and a 100,000-ID proof of our Feistel + Cycle-Walking generator:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-4-2-sinh-ma/03-feistel-base58-va-bao-mat.mjs (42-bit Feistel + Cycle-Walking)</span>
const HALF_BITS = 21n;
const HALF_MASK = (1n &lt;&lt; HALF_BITS) - 1n;

function roundFn(right21, roundIdx, key) {
  const buf = Buffer.alloc(5);
  buf.writeUInt32BE(Number(right21), 0);
  buf.writeUInt8(roundIdx, 4);
  const mac = createHmac(&#39;sha256&#39;, key).update(buf).digest();
  return BigInt(mac.readUInt32BE(0)) &amp; HALF_MASK;
}

function feistelForward42(x, key) {
  let L = (x &gt;&gt; HALF_BITS) &amp; HALF_MASK;
  let R = x &amp; HALF_MASK;
  for (let r = 0; r &lt; 4; r++) {
    const nextL = R;
    const nextR = L ^ roundFn(R, r, key);
    L = nextL;
    R = nextR;
  }
  return (L &lt;&lt; HALF_BITS) | R;
}

function encodeInDomain(id, domainSize, key) {
  let x = BigInt(id);
  let steps = 0;
  do {
    x = feistelForward42(x, key);
    steps++;
  } while (x &gt;= domainSize); <span class="tok-comment">// cycle-walking guarantees 1-to-1 bijection in [0 .. domainSize-1]</span>
  return { value: x, steps };
}</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1 — one run; throughput varies by CPU, while uniqueness and roundtrip counts are deterministic):</p>

<div class="out">=== PHAN A: KE XAU KHAI THAC BASE62 TUAN TU TRONG 10 DONG CODE ===
1) Lo san luong mot chi nhanh/tenant nho (kich ban demo, khong phai tong LinkScale 3.3M/ngay):
   - 08:00 tao link -&gt; /5xXI (giai ma: 1420500)
   - 20:00 tao link -&gt; /67Wy (giai ma: 1458920)
   - Doi thu tinh duoc: 38,420 link moi trong 12 gio (~76,840/ngay, sai so 0%!)

2) Do quet link &quot;unlisted&quot; (Sequential Enumeration):
   - Quet /5xXG (id 1420498) -&gt; TRUNG LINK AN: https://labflow.edu.vn/internal/bang-diem-lop-se1804.pdf
   - Quet /5xXK (id 1420502) -&gt; TRUNG LINK AN: https://labflow.edu.vn/billing/invoice-88412?token=view
   -&gt; Chi can thu 6 ma lan can da lo 2 tai lieu noi bo!

=== PHAN B: 10 ID LIEN TIEP — BASE62 TRAN VS FEISTEL 42-BIT + BASE58 ===
ID goc     | Base62 tran (khong dem) | Feistel+Base58 (7 ky tu) | Buoc walk | Giai ma nguoc
2500000    | AUMa                    | uMmDdQv                  |         2 | 2500000 (khop: true)
2500001    | AUMb                    | NkDcvc1                  |         1 | 2500001 (khop: true)
2500002    | AUMc                    | rwB1EDv                  |         2 | 2500002 (khop: true)
2500003    | AUMd                    | rDjhaPc                  |         1 | 2500003 (khop: true)
2500004    | AUMe                    | yByrPE3                  |         1 | 2500004 (khop: true)
2500005    | AUMf                    | EbKPq2t                  |         3 | 2500005 (khop: true)
2500006    | AUMg                    | yf1RHCQ                  |         1 | 2500006 (khop: true)
2500007    | AUMh                    | ZrNaXyP                  |         3 | 2500007 (khop: true)
2500008    | AUMi                    | e1dLMrf                  |         5 | 2500008 (khop: true)
2500009    | AUMj                    | v6nmPZJ                  |         1 | 2500009 (khop: true)

=== PHAN C: KIEM CHUNG 100,000 ID LIEN TIEP (0% TRUNG, DAO NGUOC 100%) ===
- Feistel+Base58   | duy nhat: 100,000/100,000 (trung: 0) | dao nguoc: 5,000/5,000 | walk TB: 1.99 (ly thuyet 1.99) | 1526.8 ms (~65,498 ma/s)
- Feistel+Base62   | duy nhat: 100,000/100,000 (trung: 0) | dao nguoc: 5,000/5,000 | walk TB: 1.25 (ly thuyet 1.25) | 916.4 ms (~109,124 ma/s)
- Bo loc tu nhay cam (20,000 ma mau, 4 tu cam): bo qua 13 ID (~0.07%)

Luu y Entropy (ma ngan KHONG phai mat khau):
  - Base58 7 ky tu: ~41.01 bit | Base62 7 ky tu: ~41.68 bit | Token phien/capability an toan: &gt;= 128 bit</div>

<p>Look at those numbers: on a <strong>single Node.js CPU core</strong>, 42-bit Feistel + Base58 minted <strong>~65,498 codes/second</strong> (and Base62 hit <strong>~109,124 codes/second</strong>) — roughly <strong>170×</strong> LinkScale&#39;s peak write rate of 385.8 writes/s, with <strong>0 collisions out of 100,000 consecutive IDs</strong>, <strong>100% invertibility</strong>, and an empirical cycle-walk average (<code>1.99</code> / <code>1.25</code>) matching theory to two decimal places! Notice the profanity line too: across 20,000 sample codes checked against 4 banned 3-letter substrings (<code>bad, xxx, fuk, ass</code>), only <strong>13 IDs</strong> matched (<code>13 / 20,000 = 0.065% ≈ 0.07%</code>) — skipping to <code>id + 1</code> runs strictly inside that server&#39;s local RAM range (zero cross-server sync) and Feistel scrambles <code>id + 1</code> into a completely different 7-character string.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — treating a 7-character random/Feistel code as an authorization token.</strong> Scrambling sequential IDs stops trivial enumeration and hides your daily growth numbers, but <strong>41 bits of entropy is NOT enough to protect confidential files</strong>. Never put unauthenticated student grades, payroll PDFs, or password-reset actions behind a 7-character short link alone. The destination application must enforce real authentication/authorization (or use a ≥128-bit signed/random capability token).</p></div>

<h3>5. End-to-end write path, PostgreSQL schema &amp; the B-tree trade-off</h3>

<p>Now connect our code generator to the two-table schema we designed in <a href="/courses/system-design/learn?lessonSlug=sysd-4-1-yeu-cau-uoc-luong">Lesson 4.1</a> (<code>links</code> for case-sensitive machine-generated codes, <code>custom_aliases</code> for case-insensitive human aliases). We add just one tiny table — <code>id_ranges</code>:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Enforce disjoint namespaces</span><span class="lz-d">Require custom aliases in <code>custom_aliases</code> to be <strong>≥ 8 characters or contain a hyphen (<code>-</code>)</strong>, while machine codes in <code>links</code> are strictly <strong>7 Base58 characters (no hyphen)</strong>. The two namespaces can never overlap!</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Pop ID from RAM buffer</span><span class="lz-d">App server increments its local <code>cursor</code> inside the pre-allocated range (triggering async 80% prefetch when low). Latency: ~0.001 ms.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Feistel 42b + Base58 + filter</span><span class="lz-d">Permute <code>id</code> with keyed 4-round HMAC-SHA256 + cycle-walk, pad to 7-char Base58, skip banned substrings (~0.015 ms).</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Direct atomic insert (no TOCTOU)</span><span class="lz-d">Because Step 1 keeps namespaces disjoint, skip any cross-table <code>SELECT</code> check (which would reintroduce a TOCTOU race!) and execute <code>INSERT INTO links ... ON CONFLICT (code) DO NOTHING</code> directly — keeping <code>PRIMARY KEY (code)</code> as the final guardian.</span></div>
</div>

<p><strong>Wait — what about B-tree fragmentation from <a href="/courses/system-design/learn?lessonSlug=sysd-3-5-dinh-danh">Lesson 3.5</a>?</strong> Great catch! Because Feistel codes are uniformly distributed, inserting them into <code>PRIMARY KEY (code)</code> causes random B-tree leaf inserts (just like UUIDv4). Why is that acceptable here when we warned against it in Lesson 3.5? <strong>Numbers first:</strong></p>
<ul>
  <li>LinkScale&#39;s write rate is only <strong>38.6 writes/s average (385.8 writes/s peak)</strong>, while reads hit <strong>38,580 reads/s peak</strong> (100:1).</li>
  <li>The hot read path <code>GET /{code}</code> <em>must</em> look up by <code>code</code> — so a B-tree index on <code>code</code> is mandatory regardless of whether <code>code</code> is the primary key or a secondary <code>UNIQUE</code> index!</li>
  <li>Modern PostgreSQL on NVMe SSD handles 386 random B-tree inserts/s effortlessly on a single primary (and once the table grows past hundreds of millions of rows, you hash-partition <code>links</code> by <code>code</code> across shards so each partition&#39;s hot upper B-tree levels stay in RAM — see <a href="/courses/system-design/learn?lessonSlug=sysd-3-1-csdl">Lesson 3.1</a> and <a href="/courses/system-design/learn?lessonSlug=sysd-4-3-doc-nhanh">Lesson 4.3</a>).</li>
</ul>

<p>Below is the production PostgreSQL DDL for <code>id_ranges</code> plus the TypeScript/Express generator wrapper <em>(illustrative code — not executed directly here because the sandbox has no live PostgreSQL/Express server; the exact atomic range allocation, <code>ON CONFLICT</code> retry, and Feistel math were verified live in Demos 1–3 above)</em>:</p>

<pre><code class="language-sql"><span class="tok-comment">-- Coordinator table: literally 1 tiny row (~100 bytes) per namespace for trillions of codes</span>
CREATE TABLE id_ranges (
  biz_tag    TEXT PRIMARY KEY,
  next_id    BIGINT NOT NULL CHECK (next_id &gt;= 0),
  max_id     BIGINT NOT NULL,               <span class="tok-comment">-- e.g., 2207984167551 (58^7 - 1)</span>
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

INSERT INTO id_ranges (biz_tag, next_id, max_id)
VALUES (&#39;linkscale_v1&#39;, 2500000, 2207984167551);

<span class="tok-comment">-- Atomic range lease: row-level lock held for &lt; 1 ms, ~0.039 QPS at LinkScale peak</span>
UPDATE id_ranges
SET next_id = next_id + $1, updated_at = now()
WHERE biz_tag = &#39;linkscale_v1&#39;
  AND next_id + $1 &lt;= max_id
RETURNING next_id - $1 AS range_start, next_id - 1 AS range_end;</code></pre>

<pre><code class="language-typescript"><span class="tok-comment">// Express/TypeScript production wrapper (illustrative — verified via Demos 1-3)</span>
interface CodeGenerator {
  nextCode(): Promise&lt;string&gt;;
}

<span class="tok-comment">// Wraps encodeInDomain(id, DOMAIN_58_7, key) + 7-char Base58 encoding from Demo 3</span>
function feistelToBase58(id: bigint, key: Buffer): string {
  const { value } = encodeInDomain(id, DOMAIN_58_7, key);
  return encodeBase(value, BASE58, 7);
}

<span class="tok-comment">// Keeping generation behind an interface lets you start with CSPRNG on Day 1</span>
<span class="tok-comment">// and swap in RangeAllocator + Feistel42 later with ZERO migration of old links!</span>
class RangeFeistelGenerator implements CodeGenerator {
  private current: { cursor: bigint; end: bigint } | null = null;
  private standby: { cursor: bigint; end: bigint } | null = null;
  private activeLease: Promise&lt;void&gt; | null = null; <span class="tok-comment">// single-flight lock for empty-buffer lease</span>
  private prefetching: Promise&lt;void&gt; | null = null; <span class="tok-comment">// async 80% double-buffer prefetch</span>

  constructor(
    private readonly leaseRange: (step: bigint) =&gt; Promise&lt;{ start: bigint; end: bigint }&gt;,
    private readonly secretKey: Buffer,
    private readonly blockSize: bigint = 10000n,
  ) {}

  private async ensureRange(): Promise&lt;void&gt; {
    while (!this.current || this.current.cursor &gt; this.current.end) {
      if (this.standby) {
        this.current = this.standby;
        this.standby = null;
        return;
      }
      if (this.prefetching) {
        await this.prefetching;
        continue;
      }
      <span class="tok-comment">// Share one in-flight lease so concurrent callers never overwrite &amp; waste a range</span>
      if (!this.activeLease) {
        this.activeLease = this.leaseRange(this.blockSize)
          .then((r) =&gt; { this.current = { cursor: r.start, end: r.end }; })
          .finally(() =&gt; { this.activeLease = null; });
      }
      await this.activeLease;
    }
  }

  async nextCode(): Promise&lt;string&gt; {
    <span class="tok-comment">// Re-check after every await; take cursor++ synchronously with no await in between</span>
    while (!this.current || this.current.cursor &gt; this.current.end) {
      await this.ensureRange();
    }
    const id = this.current.cursor++;
    const remaining = this.current.end - this.current.cursor + 1n;
    if (!this.standby &amp;&amp; !this.prefetching &amp;&amp; remaining &lt;= this.blockSize / 5n) {
      this.prefetching = this.leaseRange(this.blockSize)
        .then((r) =&gt; { this.standby = { cursor: r.start, end: r.end }; })
        .catch(() =&gt; { /* log metric; retry on next pop or fall back to CSPRNG */ })
        .finally(() =&gt; { this.prefetching = null; });
    }
    return feistelToBase58(id, this.secretKey);
  }
}</code></pre>

<div class="note-ct"><strong>Real-world tie-in — cuongthai.com (1 VPS, 6 GB RAM):</strong> At cuongthai.com&#39;s current single-VPS scale (Express + Prisma + PostgreSQL + Redis), building a range allocator or KGS on Day 1 would be pure over-engineering: <code>crypto.randomInt</code> → 7-character Base58 + <code>INSERT ... ON CONFLICT (code) DO NOTHING</code> handles millions of links with ~15 lines of code and zero extra tables! Yet the multi-process lesson still hits home directly: remember cuongthai.com&#39;s real incidents on <strong>03/07/2026</strong> (two auto-deploys racing against the same DB) and <strong>19–20/08/2026</strong> (multiple sessions incrementing desktop release version numbers concurrently — 11 bumps in 4.5 hours and one release built twice). Whenever multiple workers claim numbers or versions concurrently, only an <strong>atomic database transaction / lock</strong> (see <a href="/courses/postgresql/learn?lessonSlug=postgresql-11-4-khoa-deadlock">PostgreSQL 11.4</a>) prevents race conditions — never trust in-memory state alone.</div>

<h3>6. What if…? Four production failure scenarios &amp; survival plans</h3>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">An app server crashes or rolls out after using only 400 of its 10,000 IDs</div><div class="lz-nsub"><strong>Impact:</strong> 9,600 IDs (plus any prefetched standby) are permanently skipped. <strong>Survival plan:</strong> Do nothing! Never try to "reclaim" crashed ranges — reclaiming reintroduces race conditions and collisions. As Demo 1 proved, even 100 crashes/day × 10,000 IDs for 100 years consumes only ~1.04% of <code>62^7</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">The <code>id_ranges</code> PostgreSQL primary stalls for 30 seconds during failover</div><div class="lz-nsub"><strong>Impact:</strong> Any app server that has not yet exhausted its <code>current + standby</code> buffer keeps minting codes without noticing! Do the exact math: at LinkScale&#39;s 385.8 peak writes/s across <strong>10 servers</strong> (~38.6 writes/s/server), <code>BLOCK_SIZE = 10,000</code> lasts <strong>~4.3 minutes</strong> per block (or <strong>~21.6 minutes</strong> across <strong>50 servers</strong> at ~7.7 writes/s/server) — plenty to absorb a 30-second failover. <strong>Survival plan:</strong> Keep <code>BLOCK_SIZE = 10,000</code> (covering several minutes plus the 80% <code>standby</code> buffer — or raise to <code>~50,000</code> on a 10-server fleet if you want a 20-minute cushion), and fall back automatically to <code>randomCode()</code> (<code>crypto.randomInt</code>) + <code>UNIQUE</code> if a lease times out.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Staging accidentally points at production&#39;s <code>id_ranges</code> or reuses the same key</div><div class="lz-nsub"><strong>Impact:</strong> Remember cuongthai.com&#39;s real <strong>10/10/2026</strong> incident (dev/test hitting production R2 bucket and leaving 98 test files). If staging shares production&#39;s key/range, you pollute IDs or collide in shared caches. <strong>Survival plan:</strong> Strict environment isolation (separate DBs and KMS keys) + keep <code>PRIMARY KEY (code)</code> on <code>links</code> as the last line of defense.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">You need to rotate the Feistel secret key or expand from 7 to 8 characters</div><div class="lz-nsub"><strong>Impact:</strong> Rotating the Feistel key on an overlapping ID range could map a new ID onto an old link&#39;s code! <strong>Survival plan:</strong> Because the read path looks up the stored <code>code</code> column directly (never decrypting), keep <code>ON CONFLICT (code) DO NOTHING</code> active during rotation, or switch to a clean 8-character prefix/namespace (<code>linkscale_v2</code>) when rotating keys.</div></div></div>
</div>

<h3>7. How companies do it in practice</h3>

<ul>
  <li><strong>Start boring, evolve behind an interface (ADR on Day 1):</strong> Most engineering teams write a short ADR (<a href="/courses/system-design/learn?lessonSlug=sysd-12-2-adr">Lesson 12.2</a>) starting with <code>CSPRNG 7-char Base58 + INSERT ... ON CONFLICT DO NOTHING</code> behind a <code>CodeGenerator</code> interface. You only graduate to Pre-allocated Range + Feistel (or a dedicated ID service) once write QPS or multi-region active-active writes justify the extra moving part.</li>
  <li><strong>Never hardcode permutation keys or salts:</strong> Store the Feistel HMAC key in a Secret Manager / KMS (you will study KMS and secret management deeply in <a href="/courses/applied-cryptography">Applied Cryptography</a>), injected via environment variables at startup and never logged.</li>
  <li><strong>Four alerts every shortener team puts on its dashboard:</strong> (1) <code>code_collision_retries_total</code> (a sudden spike signals a broken PRNG, shared range bug, or keyspace saturation), (2) <code>range_lease_latency_p99</code>, (3) <code>id_space_utilization_pct</code> (page long before 50%), and (4) <code>profanity_skips_total</code>.</li>
  <li><strong>Keep custom aliases and machine codes disjoint by construction:</strong> As applied in Section 5, enforce a structural rule (e.g., custom aliases must contain a hyphen or be ≥ 8 chars, while machine codes are strictly 7-char Base58, or reserve a 1-char prefix) so auto-generated codes can never collide with or shadow a branded campaign link — eliminating cross-table check-then-insert TOCTOU races altogether. (If a product insists on allowing 7-char alphanumeric custom aliases, store both in a single unified <code>UNIQUE (code)</code> registry table instead of checking two tables separately.)</li>
</ul>

<h3>8. What interviewers will ask</h3>

<ul>
  <li><strong>Intern / Fresher — "Why not just use <code>AUTO_INCREMENT</code> converted to Base62 for short URLs?"</strong>
    <br><em>Model answer:</em> It guarantees 0% collisions and is super fast, but it has two production problems: (1) a single auto-increment counter becomes a write bottleneck across multiple servers unless you lease ID ranges, and (2) sequential Base62 codes (<code>AUMa, AUMb, AUMc</code>) let anyone scrape unlisted links and calculate your exact daily link creation volume by subtracting two decoded IDs.
    <br><em>Likely follow-up:</em> "Then how do you keep 0% collisions without being guessable?" → Pre-allocate ID ranges per server, then scramble each ID through a keyed 42-bit Feistel bijection (with cycle-walking into <code>58^7</code> or <code>62^7</code>) before Base58/Base62 encoding.
    <br><em>Common mistake:</em> Answering "just hash the ID with MD5" without realizing truncating MD5 breaks uniqueness and reintroduces collisions.</li>
  <li><strong>1–2 years (Junior/Mid) — "Why use <code>INSERT ... ON CONFLICT DO NOTHING</code> instead of checking with <code>SELECT</code> first, and should we put a Bloom Filter in front of PostgreSQL?"</strong>
    <br><em>Model answer:</em> <code>SELECT</code>-then-<code>INSERT</code> doubles database round-trips on the happy path and still has a race condition between concurrent app servers — you still need the <code>UNIQUE</code> index anyway. Going straight to <code>INSERT ... ON CONFLICT DO NOTHING</code> takes 1 round-trip 99.83% of the time at 6 billion links on <code>62^7</code>. A Bloom Filter for 6 billion items at 1% false positive takes ~6.7 GiB of RAM plus multi-server synchronization just to avoid 0.17% retries — terrible trade-off on the write path.
    <br><em>Likely follow-up:</em> "When WOULD a Bloom Filter make sense in this URL shortener?" → On the read path (Lesson 4.3) or in front of cold storage to reject millions of random 404 probes before hitting PostgreSQL.
    <br><em>Common mistake:</em> Repeating "add a Bloom Filter to check collisions" from interview cheat sheets without calculating its RAM cost vs the 0.17% collision rate.</li>
  <li><strong>2–3 years (Mid) — "If you use pre-allocated ID ranges across 20 servers, what happens when a server crashes, or when Redis <code>INCRBY</code> fails over?"</strong>
    <br><em>Model answer:</em> A crashed app server abandons its unused RAM range — creating a tiny gap (e.g., 2,000–10,000 IDs) with <strong>0 collisions</strong>, negligible inside a 2.2–3.5 trillion keyspace. Using Redis <code>INCRBY</code> as the sole coordinator is risky primarily because asynchronous replication can lose the latest leases during failover and hand out a duplicate range (and AOF <code>everysec</code> adds a separate single-node power-loss risk); Redis is only workable if you accept a failover safety jump (e.g., <code>+10M</code>), whereas durable PostgreSQL handles ~0.04 UPDATE/s at <code>BLOCK_SIZE = 10,000</code> effortlessly.
    <br><em>Likely follow-up:</em> "How do you avoid a latency spike when a server hits the end of its range?" → Double-buffering: asynchronously prefetch the next range when 80% of the current range is consumed.
    <br><em>Common mistake:</em> Proposing to "save unused IDs back to the database on shutdown" (which fails on hard <code>SIGKILL</code>/OOM crashes and adds distributed state bugs).</li>
  <li><strong>3+ years (Senior) — "We are scaling to multi-region active-active writes (US + EU + APAC). How does your code generator avoid cross-region latency?"</strong>
    <br><em>Model answer:</em> Partition the keyspace statically by region! For example, reserve 2–3 top bits (or stride the range allocator: Region 0 gets blocks <code>0, 4, 8...</code>, Region 1 gets <code>1, 5, 9...</code>, or each region owns a dedicated 1-character prefix / sub-range of <code>id_ranges</code> in its local PostgreSQL primary). Every region leases ranges locally in &lt; 1 ms with zero cross-region locks, and passing the integer through the region-scoped or shared Feistel bijection guarantees globally disjoint 7-character codes.
    <br><em>Likely follow-up:</em> "Wait — if you use a shared Feistel key across regions, how do you rotate that key safely?" → Store the generated <code>code</code> directly in the table so reads never decrypt, rotate keys alongside a new disjoint ID range / namespace version (or 8-char codes), and keep the DB <code>UNIQUE</code> constraint as the invariant backstop.
    <br><em>Common mistake:</em> Calling a single global PostgreSQL primary across continents on every write or claiming Snowflake 64-bit fits in 7 Base62 characters (it takes 11!).</li>
</ul>

<h3>Step-by-step: run all three demos locally</h3>

<p>All three scripts use built-in Node.js modules only (<code>node:sqlite</code>, <code>node:crypto</code>, <code>node:perf_hooks</code> — zero <code>npm install</code>, zero external servers). Requires <strong>Node 22.13+</strong> (on Node 22.5–22.12, add <code>--experimental-sqlite</code>). From the workspace root, run:</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Keyspace math + 8-server pre-allocated range vs 1-by-1 + double-buffer + crash</span>
node chay/sysd-4-2-sinh-ma/01-cap-dai-id-nhieu-server.mjs

<span class="tok-comment"># 2. Hashing + ON CONFLICT vs SELECT-then-INSERT under 10%/50%/80% fill + Bloom Filter math</span>
node chay/sysd-4-2-sinh-ma/02-bam-xu-ly-trung-va-ap-tai.mjs

<span class="tok-comment"># 3. Raw Base62 attack + 42-bit Feistel Cycle-Walking + Base58 100,000-ID proof</span>
node chay/sysd-4-2-sinh-ma/03-feistel-base58-va-bao-mat.mjs</code></pre>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Scale the cluster and block size:</strong> Run <code>TOTAL_LINKS=100000 SERVERS=16 BLOCK_SIZE=5000 CRASH_SERVERS=4 node chay/sysd-4-2-sinh-ma/01-cap-dai-id-nhieu-server.mjs</code>. Record how many SQL statements are needed (compared to <code>100,000</code> in 1-by-1 mode), how many IDs are lost when 4 servers crash mid-flight, and confirm collisions remain <code>0</code>.</li>
    <li><strong>Stress-test keyspace saturation at 50 billion links:</strong> Run <code>INSERT_BATCH=5000 MAX_RETRIES=12 SCALE_LINKS=50000000000 node chay/sysd-4-2-sinh-ma/02-bam-xu-ly-trung-va-ap-tai.mjs</code>. Observe what happens to Base62 6-character occupancy at 50 billion links, how raising <code>MAX_RETRIES</code> from 8 to 12 changes the failure count at 50% vs 80% fill, and how much RAM a 1% Bloom Filter would demand at 50 billion links.</li>
    <li><strong>Simulate a Feistel key rotation:</strong> Run <code>VERIFY_COUNT=50000 START_ID=5000000 SECRET_KEY=labflow-rotated-key-v2 node chay/sysd-4-2-sinh-ma/03-feistel-base58-va-bao-mat.mjs</code>. Verify that <code>50,000/50,000</code> codes remain unique, <code>5,000/5,000</code> decode back accurately, and compare the generated Base58 code for ID <code>5000000</code> against raw Base62 (<code>KyjA</code>).</li>
    <li><strong>Apply to your capstone (LabFlow AI):</strong> Write a 5-line decision note for LabFlow&#39;s short-link feature (used to print QR codes on lab equipment and share session invites): pick between <code>CSPRNG + UNIQUE</code> vs <code>Pre-allocated Range + Feistel 42-bit + Base58</code>, state your alphabet choice and why (<code>0/O/I/l</code> on printed stickers), and explain how you protect private lab-booking links since 41 bits is not a password.</li>
  </ol>
  <p><strong>Done when:</strong> Practice 1 drops coordinator SQL from <code>100,000</code> to <code>32</code> calls (<code>3,125×</code> reduction) with <code>0</code> collisions and <code>7,824</code> lost IDs; Practice 2 shows Base62 6-char hitting <code>88.03%</code> fill and a 50B Bloom Filter needing <code>55.79 GiB</code> RAM; Practice 3 prints <code>50,000/50,000 (trung: 0)</code> with <code>5,000/5,000</code> roundtrips; and your LabFlow note clearly states both the alphabet choice and the destination auth requirement.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Base62 / Base58</span><span class="v">Compact URL-safe encodings using 62 chars (<code>0-9A-Za-z</code>) or 58 chars (dropping visually ambiguous <code>0, O, I, l</code>).</span></div>
  <div class="kv"><span class="k">Pre-allocated ID Range (Hi-Lo)</span><span class="v">Leasing a contiguous block of integers (e.g., 10,000 IDs) atomically from a coordinator so app servers mint IDs in RAM.</span></div>
  <div class="kv"><span class="k">Double-Buffering</span><span class="v">Prefetching a standby ID range asynchronously at ~80% consumption so range rollover adds zero tail latency.</span></div>
  <div class="kv"><span class="k">KGS (Key Generation Service)</span><span class="v">A dedicated service that pre-generates random short codes offline into an unused pool and hands out batches to app servers.</span></div>
  <div class="kv"><span class="k">Occupancy Load Factor (p = K / S)</span><span class="v">Fraction of a keyspace already occupied; determines the single-attempt collision probability and average retry count <code>1 / (1 - p)</code>.</span></div>
  <div class="kv"><span class="k">Feistel Bijection + Cycle-Walking</span><span class="v">A keyed invertible block permutation repeated until the output falls inside an arbitrary domain (like <code>58^7</code>), giving 0% collisions and unguessable codes.</span></div>
  <div class="kv"><span class="k">Sequential Enumeration</span><span class="v">Attacking predictable IDs by incrementing/decrementing codes to scrape unlisted links or measure a competitor&#39;s daily volume.</span></div>
  <div class="kv"><span class="k">Bloom Filter</span><span class="v">A space-efficient probabilistic bit array testing set membership with zero false negatives and tunable false positives (~9.59 bits/item at 1% FP).</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Pick 7-character Base58 (<code>2.21T</code>) or Base62 (<code>3.52T</code>):</strong> 6-character Base62 is already 10.6% full at 6 billion links, while Snowflake (11 chars) and UUIDv7 (22 chars) are too long for short URLs. Base58 eliminates <code>0/O/I/l</code> misreads on slides and QR posters.</li>
  <li><strong>Pre-allocated ID ranges kill the coordinator bottleneck:</strong> Leasing blocks of 1,000–10,000 IDs from durable PostgreSQL (never ephemeral Redis <code>INCRBY</code>) with 80% double-buffering cuts SQL traffic by ~1,000×; server crashes only leave harmless gaps with 0% collisions.</li>
  <li><strong>Hashing/CSPRNG requires <code>INSERT ... ON CONFLICT DO NOTHING</code>:</strong> Skip <code>SELECT</code>-before-<code>INSERT</code> (saves up to ~47% round-trips and removes TOCTOU races), never deduplicate globally with bare <code>SHA-256(url)</code> across different owners, and skip write-path Bloom Filters on <code>62^7</code> (0.17% collision vs 6.7 GiB RAM).</li>
  <li><strong>Raw sequential Base62 is a real vulnerability:</strong> Attackers can compute exact daily link volume in two requests and scrape unlisted links in a 10-line loop.</li>
  <li><strong>Combine Pre-allocated Ranges + 42-bit Feistel Bijection (HMAC-SHA256) + Cycle-Walking:</strong> Achieves mathematical 0% collisions, ~65k–109k codes/s per CPU core, unguessable fixed-length Base58/Base62 codes, and tiny 100-byte coordinator state.</li>
  <li><strong>Short codes are not passwords:</strong> 7 characters (~41 bits of entropy) never replace real authentication/authorization at the destination URL. Next up in <a href="/courses/system-design/learn?lessonSlug=sysd-4-3-doc-nhanh">Lesson 4.3</a>: serving 38,580 redirects/s fast with edge workers, hot-link defense, and negative caching.</li>
</ul>

<a class="link-card" href="https://github.com/donnemartin/system-design-primer" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">System Design Primer — URL Shortener &amp; Key Generation</span><span class="lc-sub">Classic open-source reference comparing Base62 encoding, MD5 truncation, and Key Generation Services (KGS).</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/explicit-locking.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Official Docs — Explicit Locking &amp; Row-Level Locks</span><span class="lc-sub">Understand how atomic <code>UPDATE ... RETURNING</code> and <code>ON CONFLICT</code> serialize concurrent range leases and unique inserts safely.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Official Documentation — INSERT ON CONFLICT &amp; B-Tree Indexes</span><span class="lc-sub">Reference for atomic upsert syntax, unique index enforcement, and hash partitioning by short code.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API — node:crypto &amp; node:sqlite</span><span class="lc-sub">Documentation for cryptographically secure randomness (<code>randomInt</code>, <code>randomBytes</code>), <code>createHmac</code> (used in our 42-bit Feistel cipher), and built-in SQLite.</span></span>
</a>
<a class="link-card" href="https://www.rfc-editor.org/rfc/rfc9562" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">RFC 9562 — Universally Unique IDentifiers (UUIDv7)</span><span class="lc-sub">IETF specification explaining 128-bit UUIDv7 structure — clarifying why it excels for internal DB keys (Lesson 3.5) yet exceeds 7-char URL budgets.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 4 · Bài 4.2 · Case study: rút gọn link ở quy mô lớn</span>
<h2>Sinh mã ngắn không trùng trên nhiều máy chủ</h2>
<p class="lead">Ở <a href="/courses/system-design/learn?lessonSlug=sysd-4-1-yeu-cau-uoc-luong">Bài 4.1</a>, chúng ta đã định cỡ hệ thống <strong>LinkScale</strong> (<code>go.labflow.edu.vn</code>) ở mức <strong>100 triệu link mới/tháng</strong> (đỉnh <strong>385,8 lượt ghi/giây</strong>) và <strong>6 tỉ link sau 5 năm</strong>. Giờ hệ thống chạy 10 tới 50 app server (máy chủ ứng dụng) không trạng thái sau bộ cân bằng tải (<a href="/courses/system-design/learn?lessonSlug=sysd-2-3-stateless-lb">Bài 2.3</a>), và mỗi máy chủ phải sinh được một mã ngắn 7 ký tự chỉ trong vài mili-giây — <strong>không bao giờ trùng</strong>, <strong>không tạo nút thắt ở máy trung tâm</strong>, và <strong>không đoán được</strong> để kẻ xấu cào sạch link riêng tư hay đọc trộm tốc độ tăng trưởng hằng ngày của công ty. Học xong bài này, bạn sẽ tự chạy 3 thí nghiệm Node.js + SQLite chứng minh tận mắt <strong>cấp dải ID trước kèm nạp gối đầu (double-buffering)</strong> giảm gần <strong>1.000×</strong> tải SQL, đo tốc độ xuống dốc của <strong>băm + thử lại khi trùng</strong> khi kho đầy dần, và tự tay viết bộ <strong>hoán vị Feistel 42-bit + Base58</strong> đạt 0% trùng ở tốc độ ~65.000+ mã/giây trên 1 nhân CPU mà không lộ thứ tự tuần tự.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/api-design/learn?lessonSlug=api-11-2-rut-gon-link">API &amp; System Design — 11.2 Phỏng vấn: rút gọn link (1)</a> (Base62, chỉ mục <code>UNIQUE</code> và nghịch lý ngày sinh) và <a href="/courses/authentication/learn?lessonSlug=auth-1-2-ngau-nhien">Authentication — 1.2 Ngẫu nhiên, và bao nhiêu bit là đủ</a> (vì sao không dùng <code>Math.random()</code>). Bài này bỏ qua phần nền tảng 1 máy đó để đi thẳng vào bài toán sinh mã phân tán trên nhiều máy chủ.</p></div>

<h3>1. Tính không gian mã, chọn bảng chữ cái &amp; năm kiến trúc nhiều máy chủ</h3>

<p>Trước khi viết dòng code sinh mã đầu tiên, phải trả lời hai câu hỏi có con số: <strong>mã ngắn cần dài bao nhiêu ký tự</strong>, và <strong>tại sao không lấy luôn Snowflake hay UUIDv7 của <a href="/courses/system-design/learn?lessonSlug=sysd-3-5-dinh-danh">Bài 3.5</a> gắn vào URL?</strong></p>

<p><strong>Liên tưởng đời thường:</strong> Hãy coi mã ngắn như <strong>biển số xe</strong> của một quốc gia đang tăng trưởng nhanh. Nếu biển số chỉ có 4 chữ số (10.000 biển), phòng đăng kiểm cạn sạch sau một tháng và xe mới liên tục đụng biển cũ. Ngược lại, nếu in nguyên dãy số khung xe (VIN) dài 22 ký tự lên đuôi xe, không ai đọc hay gõ lại nổi. Dịch vụ rút gọn link nằm đúng ở điểm cân bằng hẹp đó: đủ ngắn để in gọn trên mã QR, tin nhắn SMS hay slide bài giảng (<strong>7 ký tự</strong>), nhưng đủ rộng để chạy hàng chục năm và chịu được hao hụt khi máy chủ chết.</p>

<p>Cùng kiểm tra con số chính xác cho <strong>6 tỉ link sau 5 năm</strong> (từ Bài 4.1) trên bốn không gian mã — đồng thời xem lý do <strong>Snowflake (64-bit)</strong> và <strong>UUIDv7 (128-bit)</strong> bị loại:</p>

<ul>
  <li><strong>Base62 — 6 ký tự</strong> (<code>62^6 = 56.800.235.584</code>, ~35,73 bit): chỉ sau 5 năm đã dùng hết <strong>10,56%</strong> toàn bộ không gian. Nếu sinh mã ngẫu nhiên hoặc băm 6 ký tự, cứ trung bình <strong>10 link mới tạo lại có 1 link bị trùng</strong> ngay lần thử đầu!</li>
  <li><strong>Base58 — 7 ký tự</strong> (<code>58^7 = 2.207.984.167.552</code>, ~41,01 bit): bỏ đi bốn ký tự cực dễ nhìn nhầm là <code>0</code> (số không), <code>O</code> (chữ O hoa), <code>I</code> (chữ i hoa) và <code>l</code> (chữ L thường) — để sinh viên gõ lại link từ máy chiếu trên lớp không bao giờ nhầm <code>1lI</code> hay <code>0O</code>. Sau 5 năm mới dùng <strong>0,27%</strong> không gian — ở tốc độ 100 triệu link/tháng phải <strong>~1.840 năm</strong> mới cạn!</li>
  <li><strong>Base62 — 7 ký tự</strong> (<code>62^7 = 3.521.614.606.208</code>, ~41,68 bit): sau 5 năm mới dùng <strong>0,17%</strong> không gian (~2.935 năm mới cạn).</li>
  <li><strong>Snowflake 64-bit / UUIDv7 128-bit</strong>: đổi một số Snowflake dương 63-bit sang Base62 cần tối đa <strong>11 ký tự</strong> (<code>AzL8n0Y58m7</code>), còn UUIDv7 128-bit cần tới <strong>22 ký tự</strong> (<code>7n42DGM5Tflk9n8mt7Fhc7</code>). Cực tốt cho khoá chính nội bộ (Bài 3.5), nhưng quá dài cho một đường link rút gọn.</li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Ràng buộc 1 — Độ dài</span><span class="lz-v">Chốt <strong>7 ký tự</strong> (<code>58^7 ≈ 2,21 nghìn tỉ</code> hoặc <code>62^7 ≈ 3,52 nghìn tỉ</code>). Giữ mã QR thưa chấm (dễ quét xa) và link gọn gàng.</span></div>
  <div class="lz-layer"><span class="lz-k">Ràng buộc 2 — Không trùng</span><span class="lz-v">Hai máy chủ ghi cùng lúc không bao giờ được ghi đè URL của nhau. Hoặc tách rời bằng toán học (cấp dải + song ánh), hoặc chặn bằng chỉ mục <code>UNIQUE</code> + thử lại.</span></div>
  <div class="lz-layer"><span class="lz-k">Ràng buộc 3 — Tốc độ nhiều máy</span><span class="lz-v">Mỗi app server phải sinh mã trong RAM (&lt; 0,1 ms), không khoá CSDL trung tâm trên từng lệnh <code>POST /v1/links</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Ràng buộc 4 — Khó đoán</span><span class="lz-v">Biết <code>/AUMa</code> tuyệt đối KHÔNG được suy ra <code>/AUMb</code> hay tính ra công ty hôm nay tạo bao nhiêu link.</span></div>
  <div class="lz-layer"><span class="lz-k">Ràng buộc 5 — Vận hành bền</span><span class="lz-v">Container chết đột ngột, deploy cuốn chiếu hay CSDL chuyển dự phòng (failover) vẫn không cấp trùng mã và không đòi hỏi bộ đồng thuận phức tạp.</span></div>
</div>

<p>Trong thực tế có năm kiến trúc cạnh tranh nhau để giải năm ràng buộc trên. So sánh thẳng đánh đổi của từng phương án trước khi chọn:</p>

<table>
  <thead>
    <tr>
      <th>Chiến lược</th>
      <th>Phối hợp giữa N máy chủ</th>
      <th>Tỉ lệ trùng</th>
      <th>Đoán được không?</th>
      <th>Khi nào chọn / tránh</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>1. Một Sequence CSDL + Base62 trần</strong></td>
      <td>1 vòng mạng CSDL mỗi link (hoặc <code>SEQUENCE CACHE</code> của PG)</td>
      <td><strong>0%</strong></td>
      <td><strong>CÓ (Chết người!)</strong> — <code>AUMa → AUMb</code></td>
      <td>Không bao giờ đưa Base62 tuần tự ra công khai; chỉ an toàn nếu là ID nội bộ.</td>
    </tr>
    <tr>
      <td><strong>2. Cấp dải ID trước + Base62 trần</strong></td>
      <td>1 lệnh <code>UPDATE</code> CSDL mỗi 10.000 link (~0,04 QPS)</td>
      <td><strong>0%</strong></td>
      <td><strong>CÓ (Chết người!)</strong> — lộ sản lượng &amp; link kế cận</td>
      <td>Rất nhanh, nhưng vẫn bị dò quét nếu thiếu lớp xáo trộn thuận nghịch.</td>
    </tr>
    <tr>
      <td><strong>3. Cấp dải ID trước + Feistel 42-bit + Base58/62</strong></td>
      <td>1 lệnh <code>UPDATE</code> mỗi 10.000 link; bảng điều phối chỉ 1 dòng (~100 B)</td>
      <td><strong>0%</strong> (song ánh toán học)</td>
      <td><strong>KHÔNG</strong> (4 vòng HMAC-SHA256 có khoá bí mật)</td>
      <td><strong>Điểm ngọt ở quy mô lớn</strong>: 0% trùng, không tốn ổ đĩa lưu khoá sẵn, khó đoán, ~64k+ mã/s/nhân.</td>
    </tr>
    <tr>
      <td><strong>4. Băm cắt ngắn (SHA-256) + Thử lại</strong></td>
      <td>Không cần điều phối lúc sinh; <code>UNIQUE</code> ở CSDL phân xử</td>
      <td><code>p = K / S</code> (~0,17% ở 6 tỉ link trên <code>62^7</code>)</td>
      <td><strong>KHÔNG</strong> (nếu có muối/nonce)</td>
      <td>Chỉ dùng khi băm kèm <code>owner + nonce</code> (tránh gộp trùng ngoài ý muốn) và ghi bằng <code>ON CONFLICT</code>.</td>
    </tr>
    <tr>
      <td><strong>5. CSPRNG (<code>crypto.randomInt</code>) + <code>UNIQUE</code> / KGS</strong></td>
      <td>CSPRNG không cần điều phối; KGS cần kho <code>unused_keys</code> sinh sẵn</td>
      <td><code>p = K / S</code> cho CSPRNG; 0% cho KGS</td>
      <td><strong>KHÔNG</strong> (CSPRNG)</td>
      <td><strong>CSPRNG + <code>UNIQUE</code></strong> là mặc định tốt nhất cho Ngày 1 (nhỏ/vừa). KGS tốn hàng chục GB lưu khoá sẵn và khoá bảng.</td>
    </tr>
  </tbody>
</table>

<h3>2. Base62 của ID &amp; Cấp dải ID trước trên nhiều máy chủ (Demo 1)</h3>

<p>Vì sao khi tăng từ 1 lên 50 app server, các đội ngũ lại dùng <strong>cấp dải ID trước</strong> (<em>Pre-allocated ID Range</em>, còn gọi là mẫu <em>Hi-Lo</em> hay <em>segment allocator</em>)? Hãy tưởng tượng mỗi <code>POST /v1/links</code> đều hỏi PostgreSQL xin từng số một. Ở mức đỉnh 385 ghi/giây — hoặc 5.000 ghi/giây trong một chiến dịch lớn — tất cả app server cùng xếp hàng chờ khoá trên một dòng bộ đếm qua mạng, biến việc cấp số thành nút cổ chai tuần tự.</p>

<p><strong>Liên tưởng đời thường:</strong> Hãy hình dung bãi giữ xe sân vận động có <strong>10 cổng vào</strong>. Nếu cả 10 anh bảo vệ mỗi lần có xe vào lại chạy vào phòng quản lý xin đúng 1 tờ vé đánh số, đường trước sân sẽ kẹt cứng. Thay vào đó, phòng quản lý phát sẵn cho Cổng 1 một xấp vé <code>1–1.000</code>, Cổng 2 xấp <code>1.001–2.000</code>… Mỗi bảo vệ chỉ việc xé vé tại chỗ (tốc độ RAM, 0 chuyến chạy vào phòng). Hay hơn nữa: khi Cổng 1 xé tới tờ <code>800</code> (đã dùng <strong>80%</strong>), một người chạy việc lặng lẽ đi lấy sẵn xấp dự phòng (<code>10.001–11.000</code>) đặt sẵn trên bàn — gọi là <strong>nạp gối đầu (double-buffering)</strong> — nên lúc xé hết tờ <code>1.000</code>, Cổng 1 đổi sang xấp mới mà không khựng lại dù chỉ 1 mili-giây!</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Thuê một dải ID</span><span class="lz-d">App Server #1 chạy đúng 1 lệnh nguyên tử <code>UPDATE id_ranges SET next_id = next_id + 10000 RETURNING ...</code> trên PostgreSQL. Tốn 1 khoá dòng nhỏ trong 0,5 ms.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Phát ID trong RAM</span><span class="lz-d">App Server #1 tự phát các số <code>2.500.000 → 2.509.999</code> từ biến bộ nhớ. Không chạm mạng tới bảng điều phối suốt 10.000 link kế tiếp!</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Nạp gối đầu ở mốc 80%</span><span class="lz-d">Khi đã phát 8.000 ID (còn 20%), một lời gọi bất đồng bộ lặng lẽ thuê sẵn dải <code>standby</code> (dự phòng) để lúc cạn 100% đổi dải với độ trễ đuôi bằng 0 ms.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Crash chỉ để lại lỗ hổng an toàn</span><span class="lz-d">Nếu Server #1 chết đột ngột ở ID #2.503.000, 7.000 ID chưa dùng (và dải dự phòng nếu có) đơn giản bị bỏ luôn — không bao giờ phát lại, nên <strong>trùng mã tuyệt đối 0%</strong>.</span></div>
</div>

<p>Hãy đối chiếu cách này với <strong>KGS (Key Generation Service — dịch vụ sinh khoá sẵn)</strong> thường thấy trong sách phỏng vấn: sinh sẵn hàng trăm triệu mã ngẫu nhiên 7 ký tự offline vào bảng <code>unused_keys</code> rồi chuyển từng lô sang <code>used_keys</code> khi cấp. Nhìn vào con số sẽ thấy đánh đổi ngay: lưu 1 tỉ mã 7 ký tự sinh sẵn kèm chỉ mục B-tree ngốn <strong>hàng chục gigabyte</strong> đĩa cứng và đòi hỏi khoá dòng (<code>FOR UPDATE SKIP LOCKED</code>) cùng một dịch vụ khoá riêng phải vận hành. Trong khi đó, bảng <code>id_ranges</code> chỉ chứa <strong>đúng 1 dòng ~100 byte</strong> đại diện cho cả 3,52 nghìn tỉ mã, mà ta vẫn có được mã trông hoàn toàn ngẫu nhiên nhờ cho mỗi số nguyên chạy qua bộ hoán vị Feistel 42-bit (Mục 4)!</p>

<p>Cùng đo thật trên <code>node:sqlite</code> (<code>chay/sysd-4-2-sinh-ma/01-cap-dai-id-nhieu-server.mjs</code>): mô phỏng <strong>8 app server</strong> phát <strong>80.000 link</strong>, so sánh cấp từng ID (1-by-1) với cấp dải trước (<code>BLOCK_SIZE=1000</code>) có nạp gối đầu ở 80% — và cố tình <strong>cho 2 app server chết đột ngột giữa chừng</strong> tại link #38.960 (đúng lúc chúng vừa nạp xong dải dự phòng <code>standby</code>!):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-4-2-sinh-ma/01-cap-dai-id-nhieu-server.mjs (lõi cấp dải + nạp gối đầu)</span>
const stmtAlloc = db.prepare(&#96;
  UPDATE id_ranges
  SET next_id = next_id + ?
  WHERE biz_tag = ?
  RETURNING next_id - ? AS range_start, next_id - 1 AS range_end
&#96;);

function allocateRange(bizTag, step) {
  sqlCalls++;
  db.exec(&#39;BEGIN IMMEDIATE&#39;);
  try {
    const row = stmtAlloc.get(step, bizTag, step);
    db.exec(&#39;COMMIT&#39;);
    return { start: Number(row.range_start), end: Number(row.range_end) };
  } catch (err) {
    db.exec(&#39;ROLLBACK&#39;);
    throw err;
  }
}

<span class="tok-comment">// Trong AppServerAllocator.nextId(): nạp sẵn dải dự phòng khi dùng tới 80%</span>
const remaining = this.current.end - this.current.cursor + 1;
if (!this.standby &amp;&amp; remaining &lt;= Math.floor(this.blockSize * 0.2)) {
  const r = allocateRange(&#39;short_range&#39;, this.blockSize);
  this.standby = { cursor: r.start, end: r.end };
  this.prefetches++;
}</code></pre>

<p>Output đo thật trên máy soạn (macOS arm64, Node v26.8.1 — một lần chạy; thời gian ms thay đổi tuỳ máy, còn số câu SQL và hao hụt ID là tất định):</p>

<div class="out">=== PHAN A: KHONG GIAN MA &amp; MAT DO SU DUNG O QUY MO 6 TI LINK (5 NAM) ===
Gia dinh LinkScale (Bai 4.1): 6,000,000,000 link trong 5 nam (100,000,000 link/thang)

- Base62 - 6 ky tu               | S =      56,800,235,584 | ~35.73 bit | dung o 5 nam: 10.5633% | can sau ~47.3 nam
- Base58 - 7 ky tu (bo 0/O/I/l)  | S =   2,207,984,167,552 | ~41.01 bit | dung o 5 nam:  0.2717% | can sau ~1840.0 nam
- Base62 - 7 ky tu               | S =   3,521,614,606,208 | ~41.68 bit | dung o 5 nam:  0.1704% | can sau ~2934.7 nam
- Base62 - 8 ky tu               | S = 218,340,105,584,896 | ~47.63 bit | dung o 5 nam:  0.0027% | can sau ~181950.1 nam
- Snowflake 64-bit sang Base62   | toi da 11 ky tu (vd: AzL8n0Y58m7) -&gt; qua dai cho URL ngan
- UUIDv7 128-bit sang Base62     | toi da 22 ky tu (vd: 7n42DGM5Tflk9n8mt7Fhc7) -&gt; qua dai cho URL ngan

=== PHAN B: CAP TUNG ID (1-BY-1) VS CAP DAI ID TRUOC (DOUBLE-BUFFER + CRASH) ===
Cau hinh: 80,000 link | 8 app server | BLOCK_SIZE=1,000 | 2 server crash giua chung

1) Ket qua do tren SQLite:
   - Cap tung ID (1-by-1) :  80,000 lenh SQL |  255.2 ms | ~313,439 ID/s | trung: 0
   - Cap theo dai (1000)   :      90 lenh SQL |    6.6 ms | ~12,103,332 ID/s | trung: 0
   - Giam tai SQL         : 888.9x it cau UPDATE hon | nhanh hon 38.6x
   - Nap truoc 80%        : 80 luot double-buffer thanh cong

2) Hao hut ID (gap) khi server crash giua chung:
   - So server crash      : 2 server (tai moc link #38,960)
   - Tong ID bo phi       : 2,260 ID (0 lan trung ma!)
   - Ty le tren 58^7      : 1.02e-7% khong gian
   - Mo phong 100 nam     : 100 crash/ngay x 10,000 ID = 36,500,000,000 ID (~1.0365% cua 62^7)

3) Mau ID phan tach (Base58 dem 7 ky tu, khong chong lan giua cac app server):
   - App Server #1: 2500000-&gt;111DpAT | 2500001-&gt;111DpAU | 2500002-&gt;111DpAV
   - App Server #2: 2501000-&gt;111DpTh | 2501001-&gt;111DpTi | 2501002-&gt;111DpTj
   - App Server #3: 2502000-&gt;111Dpkw | 2502001-&gt;111Dpkx | 2502002-&gt;111Dpky

4) QPS xuong bang id_ranges o quy mo LinkScale (385.8 ghi/s dinh):
   - BLOCK_SIZE =   100 -&gt; 3.858 UPDATE/s dinh (1 lenh moi 0.3 giay)
   - BLOCK_SIZE =  1000 -&gt; 0.386 UPDATE/s dinh (1 lenh moi 2.6 giay)
   - BLOCK_SIZE = 10000 -&gt; 0.039 UPDATE/s dinh (1 lenh moi 25.9 giay)</div>

<p>Đọc kỹ từng con số trong output thật đó:</p>
<ul>
  <li><strong>Giảm 888,9× số lệnh ghi CSDL:</strong> Từ <code>80.000</code> lệnh SQL tụt xuống chỉ còn <code>90</code> lệnh (và ở đỉnh 385,8 ghi/s của LinkScale với <code>BLOCK_SIZE = 10.000</code>, bảng điều phối chỉ nhận <strong>0,039 lệnh UPDATE/giây</strong> — trung bình <strong>25,9 giây</strong> mới có 1 câu UPDATE!). Ngay cả trên SQLite trong RAM đã nhanh hơn <strong>38,6×</strong>; qua mạng thật (1–2 ms mỗi vòng tới PostgreSQL), tốc độ nhanh hơn tới hàng trăm lần.</li>
  <li><strong>Hao hụt khi crash hoàn toàn vô hại:</strong> Khi 2 server chết đúng lúc vừa nạp gối đầu ở link #38.960, chúng bỏ lại <code>2.260</code> ID (130 ID còn dở ở dải hiện tại + 1.000 ID dải dự phòng mỗi server). Con số đó chỉ bằng <code>0,000000102%</code> không gian <code>58^7</code> — và kể cả kịch bản ác mộng 100 server chết mỗi ngày suốt 100 năm liền, mỗi lần mất 10.000 ID, cũng chỉ hao <strong>1,04%</strong> của <code>62^7</code>!</li>
  <li><strong>Nhìn kỹ dòng 27–29:</strong> Server #1 phát ra <code>111DpAT, 111DpAU, 111DpAV</code>. Lưu ý vì sao cùng ID <code>2.500.000</code> lại ra 7 ký tự <code>111DpAT</code> ở đây (trong khi Demo 3 in 4 ký tự <code>AUMa</code>): Demo 1 mã hoá sang <strong>Base58 đệm đủ 7 ký tự</strong> (đệm bên trái bằng chữ số <code>1</code> — ký tự 0 của Base58), còn Base62 không đệm chỉ cần 4 ký tự cho <code>2.500.000</code>. Quan trọng hơn: <strong>đệm số 0 bên trái KHÔNG giấu được tính tuần tự</strong> — tiền tố <code>111Dp…</code> giữ nguyên còn ký tự cuối nhảy đều <code>T → U → V</code>! Tuyệt đối không trùng, <em>nhưng đoán ra trong 1 giây</em>; ta giải nốt nửa bảo mật ở Mục 4.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — dùng Redis <code>INCRBY</code> làm nguồn sự thật duy nhất để cấp dải ID.</strong> Redis rất hấp dẫn vì <code>INCRBY</code> chỉ tốn 0,2 ms. Tuy nhiên, <strong>nguyên nhân chính gây trùng khi failover là nhân bản bất đồng bộ (asynchronous replication)</strong>: nếu Redis chính chết trước khi bản sao kịp nhận các lệnh <code>INCRBY</code> mới nhất, bản sao lên làm chính sẽ cấp lại <strong>đúng dải ID đã phát trước đó</strong> cho app server khác — gây trùng âm thầm trên hàng nghìn link (lưu ý rằng bật AOF <code>appendfsync always</code> xuống đĩa <em>không</em> giải quyết mất dữ liệu khi nhân bản giữa hai nút; còn <code>appendfsync everysec</code> là rủi ro riêng trên một máy chủ, chỉ mất tối đa ~1 giây lệnh ghi gần nhất khi mất nguồn đột ngột). Bạn <em>vẫn</em> có thể dùng Redis nếu chấp nhận quy trình failover tự cộng nhảy cóc một khoảng đệm an toàn lớn (vd <code>+10.000.000</code> ID) trước khi mở lại lưu lượng, nhưng đánh đổi bằng rủi ro vận hành và độ phức tạp quy trình. Vì <code>BLOCK_SIZE = 10.000</code> chỉ tạo <strong>0,039 UPDATE/giây</strong> ở đỉnh LinkScale, lưu bảng <code>id_ranges</code> trong <strong>PostgreSQL bền vững</strong> (ghi WAL đồng bộ) đơn giản và an toàn hơn hẳn.</p></div>

<h3>3. Băm + xử lý trùng ở quy mô nhiều máy chủ (Demo 2)</h3>

<p>Nếu bạn muốn <strong>không cần bất kỳ bảng điều phối dải ID nào</strong> thì sao? Mỗi app server tự sinh trực tiếp mã 7 ký tự — hoặc rút ký tự ngẫu nhiên mật mã (<strong>CSPRNG</strong>, mặc định khuyên dùng từ Ngày 1) hoặc băm đầu vào bằng SHA-256 — rồi chèn thẳng vào PostgreSQL. Nếu hai server tình cờ sinh ra cùng 7 ký tự, chỉ mục <code>PRIMARY KEY (code)</code> / <code>UNIQUE</code> trong CSDL sẽ từ chối kẻ đến sau, và server đó thử lại.</p>

<p>Với mặc định Ngày 1 <strong>CSPRNG → Base58</strong>, tuyệt đối <strong>không</strong> viết <code>crypto.randomBytes(7)[i] % 58</code>: vì <code>256 = 4 × 58 + 24</code> không chia hết cho <code>58</code>, lấy số dư <code>% 58</code> gây <strong>lệch phân phối (modulo bias)</strong> (24 ký tự đầu xuất hiện với xác suất 5/256 ≈ 1,95% so với 4/256 ≈ 1,56% ở 34 ký tự còn lại — lệch tới 25%!). Thay vào đó, hãy dùng <strong>lấy mẫu từ chối (rejection sampling)</strong> qua hàm dựng sẵn <code>crypto.randomInt(58)</code> của Node.js:</p>

<pre><code class="language-javascript">import { randomInt } from &#39;node:crypto&#39;;

const BASE58 = &#39;123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz&#39;;

<span class="tok-comment">// Mặc định Ngày 1: CSPRNG + rejection sampling (không bị modulo bias)</span>
function randomCode(len = 7) {
  let code = &#39;&#39;;
  for (let i = 0; i &lt; len; i++) {
    code += BASE58[randomInt(BASE58.length)];
  }
  return code;
}</code></pre>

<p>Ở <a href="/courses/api-design/learn?lessonSlug=api-11-2-rut-gon-link">API Design 11.2</a>, bạn đã đo nghịch lý ngày sinh trên bảng <em>rỗng</em> (1 triệu link). Ngoài đời chạy thật, thứ quyết định hiệu năng lại là <strong>hệ số đầy kho (occupancy load factor)</strong> <code>p = K / S</code> khi bảng đã tích luỹ sẵn <code>K</code> tỉ dòng:</p>

<ul>
  <li>Xác suất một mã băm/ngẫu nhiên mới bị trùng ngay lần thử 1 là <code>p = K / S</code>.</li>
  <li>Số lần thử trung bình để chèn thành công 1 link là <code>1 / (1 - p)</code> <em>(khi không giới hạn số lần thử)</em>.</li>
  <li>Xác suất vẫn trùng sau <code>m</code> lần thử (chạm trần <code>MAX_RETRIES</code> và phải trả lỗi HTTP <code>503</code>) là <code>p^m</code>.</li>
</ul>

<p>Cùng đo thật bằng code trên <code>node:sqlite</code> (<code>chay/sysd-4-2-sinh-ma/02-bam-xu-ly-trung-va-ap-tai.mjs</code>). Để quan sát trực tiếp kho đầy 10%, 50%, 80% trong vài giây thay vì chờ chèn 30 tỉ dòng, Phần A thu nhỏ không gian xuống <code>62^3 = 238.328</code> mã và đối đầu hai cách ghi: cách ngây thơ <strong><code>SELECT</code> kiểm trước rồi mới <code>INSERT</code></strong> với cách chuẩn PostgreSQL <strong><code>INSERT ... ON CONFLICT (code) DO NOTHING</code></strong> (<code>INSERT OR IGNORE</code> trong SQLite). Phần B chứng minh <strong>lỗi nghiệp vụ chí mạng của băm gộp trùng toàn cục</strong>, và Phần C ngoại suy ra quy mô 6 tỉ link kèm phép tính RAM của <strong>Bloom Filter</strong> (bộ lọc xác suất kiểm tra có mặt):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-4-2-sinh-ma/02-bam-xu-ly-trung-va-ap-tai.mjs (vòng lặp thử lại với ON CONFLICT)</span>
function hashToCode(input, spaceBigInt, len) {
  const digest = createHash(&#39;sha256&#39;).update(input).digest();
  const val = digest.readBigUInt64BE(0) % spaceBigInt;
  return encodeBase62Fixed(val, len);
}

<span class="tok-comment">// Cách chuẩn: bỏ SELECT, chèn nguyên tử ngay (chỉ 1 vòng mạng khi không trùng)</span>
const stmtInsertIgnore = db.prepare(
  &#39;INSERT OR IGNORE INTO links (code, owner_id, long_url) VALUES (?, ?, ?)&#39;
);
for (let attempt = 0; attempt &lt; MAX_RETRIES; attempt++) {
  const code = hashToCode(&#96;&#36;{ownerId}:&#36;{url}#&#36;{attempt}&#96;, spaceBigInt, codeLen);
  const info = stmtInsertIgnore.run(code, ownerId, url);
  if (info.changes === 1) return code; <span class="tok-comment">// ghi thành công, không còn cuộc đua TOCTOU!</span>
}
throw new Error(&#39;CODE_GENERATION_EXHAUSTED&#39;);</code></pre>

<p>Output đo thật trên máy soạn (macOS arm64, Node v26.8.1 — kết quả tất định với cùng bộ đầu vào):</p>

<div class="out">=== PHAN A: BAM + XU LY TRUNG KHI KHO DAY DAN (KHONG GIAN THU NHO 62^3 = 238,328) ===
Chen them 5,000 link moi o moi muc day | MAX_RETRIES = 8

Muc day 10% ( 23,832 ma co san):
  - Trung &amp; thu lai (ON CONFLICT) :    632 lan | TB 1.13 lan thu/link (ly thuyet ~1.11) | vuot MAX_RETRIES: 0
  - Tong cau SQL (SELECT -&gt; INS)  : 10,640 cau
  - Tong cau SQL (ON CONFLICT)    :  5,632 cau (tiet kiem 47.1% so luong round-trip DB)
Muc day 50% (119,164 ma co san):
  - Trung &amp; thu lai (ON CONFLICT) :  5,111 lan | TB 2.02 lan thu/link (ly thuyet ~2.00) | vuot MAX_RETRIES: 27
  - Tong cau SQL (SELECT -&gt; INS)  : 15,090 cau
  - Tong cau SQL (ON CONFLICT)    : 10,084 cau (tiet kiem 33.2% so luong round-trip DB)
Muc day 80% (190,662 ma co san):
  - Trung &amp; thu lai (ON CONFLICT) : 17,193 lan | TB 4.26 lan thu/link (ly thuyet ~5.00) | vuot MAX_RETRIES: 904
  - Tong cau SQL (SELECT -&gt; INS)  : 25,282 cau
  - Tong cau SQL (ON CONFLICT)    : 21,289 cau (tiet kiem 15.8% so luong round-trip DB)

=== PHAN B: BAY BAM GOP TRUNG TOAN CUC VS BAM TACH NGU CANH ===
1) Bam thuan SHA-256(url) cat 7 ky tu:
   - Khoa CNTT tao link       -&gt; /hN136LY
   - Phong Dao Tao tao link   -&gt; /hN136LY (TRUNG MA: true)
   -&gt; He qua: Khoa CNTT tat chien dich (410 Gone) =&gt; to roi cua Phong Dao Tao CHET THEO!
2) Bam co ngu canh SHA-256(owner_id + url + nonce):
   - Khoa CNTT tao link       -&gt; /Z2soYrT
   - Phong Dao Tao tao link   -&gt; /vqeepSR (DOC LAP: true)

=== PHAN C: TY LE TRUNG O QUY MO 6,000,000,000 LINK &amp; BLOOM FILTER ===
- Base62 - 6 ky tu   | day p = 10.5633% | xac suat retry lan 1: 10.5633% | can toi lan 3 (p^2): 11158.41 / 1 trieu link
- Base58 - 7 ky tu   | day p =  0.2717% | xac suat retry lan 1:  0.2717% | can toi lan 3 (p^2):     7.38 / 1 trieu link
- Base62 - 7 ky tu   | day p =  0.1704% | xac suat retry lan 1:  0.1704% | can toi lan 3 (p^2):     2.90 / 1 trieu link
- Base62 - 8 ky tu   | day p =  0.0027% | xac suat retry lan 1:  0.0027% | can toi lan 3 (p^2):     0.00 / 1 trieu link

Chi phi RAM Bloom Filter (1% false positive) cho 6,000,000,000 link:
  - 9.59 bit/link -&gt; 6.70 GiB RAM (chua ke dong bo qua cac app server &amp; khong xoa duoc)
  - So sanh: dung 62^7 + INSERT ... ON CONFLICT DO NOTHING chi trung 0.17% va TON 0 GiB RAM!</div>

<p>Ba bài học kỹ thuật bật ra ngay từ số đo thực nghiệm:</p>
<ol>
  <li><strong>Tuyệt đối không <code>SELECT</code> trước rồi mới <code>INSERT</code>:</strong> Ở mức đầy 10%, kiểu kiểm trước bắn tới <code>10.640</code> câu SQL thay vì <code>5.632</code> — lãng phí <strong>47,1%</strong> vòng mạng CSDL mà VẪN dính lỗ hổng cuộc đua TOCTOU (Time-Of-Check to Time-Of-Use — giữa lúc kiểm và lúc chèn có server khác chèn chen vào)! Bắn thẳng <code>INSERT ... ON CONFLICT (code) DO NOTHING RETURNING code</code> cắt gần một nửa tải mạng và nguyên tử 100%.</li>
  <li><strong>Vách đá ở mức đầy 80%:</strong> Với <code>MAX_RETRIES = 8</code>, ngay khi kho đầy 80%, có tới <strong>904 trên 5.000 lượt ghi (18,1%) thất bại hẳn</strong> dù kho vẫn còn trống 20%! Để ý luôn vì sao dòng 80% in <code>TB 4.26 lan thu/link (ly thuyet ~5.00)</code>: trung bình thực tế (<code>4,26</code>) thấp hơn <code>1 / (1 - 0,8) = 5,00</code> vì nó tính cả <strong>904 link đã dừng bỏ cuộc ở đúng 8 lần thử</strong> — công thức <code>1 / (1 - p)</code> chỉ đúng khi không giới hạn số lần thử (khi bị chặn trần <code>m = 8</code>, kỳ vọng cắt cụt là <code>(1 - 0,8^8) / (1 - 0,8) ≈ 4,16</code> ở đúng 80%, rồi nhích nhẹ lên <code>4,26</code> khi các link chèn thành công làm kho đầy thêm). Đó là lý do các hệ thống thật theo dõi tỉ lệ đầy không gian mã và nâng từ 7 lên 8 ký tự từ rất lâu trước khi chạm mốc 50%.</li>
  <li><strong>Có nên đặt Bloom Filter trước CSDL trên đường ghi không?</strong> Nhiều tài liệu phỏng vấn gợi ý đặt Bloom Filter (mảng bit xác suất trả lời "chắc chắn chưa có" hoặc "có thể đã có") để lọc trùng trước khi đụng PostgreSQL. Hãy tính số trước: với 6 tỉ link ở mức sai dương (false positive) 1% (<code>-ln(0,01) / (ln 2)^2 ≈ 9,59 bit/link</code>), một Bloom Filter ngốn <strong>6,70 GiB RAM</strong>, phải đồng bộ liên tục qua 20 app server, và không xoá được phần tử đã hết hạn. Trong khi đó, dùng <code>62^7 + INSERT ... ON CONFLICT DO NOTHING</code> chỉ trùng <strong>0,17%</strong> và tốn <strong>0 GiB RAM</strong>! (Bloom Filter chỉ toả sáng ở <em>đường đọc</em> để chặn bão 404 quét mã ngẫu nhiên — xem <a href="/courses/system-design/learn?lessonSlug=sysd-4-3-doc-nhanh">Bài 4.3</a>.)</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — gộp trùng URL toàn cục bằng <code>SHA-256(url)</code> trần.</strong> Nghe có vẻ thông minh: "hai người rút gọn cùng một URL dùng chung 1 dòng cho tiết kiệm đĩa!" Nhưng đĩa cứng cực rẻ (~500 byte/dòng), còn gộp chung quyền sở hữu lại phá hỏng sản phẩm: Khoa CNTT và Phòng Đào tạo cùng rút gọn trang đăng ký học phần mà nhận chung mã <code>/hN136LY</code> thì số liệu click trộn lẫn thành rác, và lúc Khoa CNTT đóng chiến dịch (<code>410 Gone</code>), toàn bộ mã QR in trên tờ rơi của Phòng Đào tạo cũng chết cứng ngay lập tức! Luôn băm kèm <code>owner_id + nonce</code> (hoặc cấp ID độc lập) trừ khi bài toán yêu cầu rõ ràng phải gộp trùng toàn cục.</p></div>

<h3>4. Mã đoán được là lỗ hổng bảo mật &amp; kinh doanh — giải bằng Feistel 42-bit + Base58 (Demo 3)</h3>

<p>Bây giờ hãy đội chiếc mũ <strong>kẻ tấn công</strong>. Giả sử LinkScale dùng cấp dải ID trước kèm Base62 trần (<code>/AUMa</code>, <code>/AUMb</code>, <code>/AUMc</code>) vì thấy vừa nhanh vừa không trùng. <em>(Lưu ý: các ID nhỏ như <code>2.500.000</code> chỉ cần 4 ký tự khi đổi sang Base62 không đệm — kể cả khi bạn đệm số 0 bên trái cho đủ 7 ký tự như <code>000AUMa</code> ở Base62 hay <code>111DpAT</code> ở Base58 trong Demo 1, phần đuôi tuần tự <code>…AT → …AU → …AV</code> vẫn lộ nguyên vẹn.)</em> Điều gì xảy ra ngoài thực tế?</p>

<ul>
  <li><strong>1. Cào sạch link "unlisted" (Sequential Enumeration — dò quét tuần tự):</strong> Người dùng thường xuyên rút gọn link Google Docs, đề kiểm tra nháp, báo cáo lab sinh viên hoặc hoá đơn thanh toán dạng "ai có link là xem được". Với Base62 trần, kẻ xấu chỉ cần tự tạo 1 link, giải mã ngược ra số nguyên rồi chạy vòng lặp 10 dòng gọi <code>id - 10.000</code> tới <code>id + 10.000</code>. Toàn bộ tài liệu nội bộ không công khai bị thu thập sạch — đây là rủi ro dò quét và truy cập đối tượng trái phép kinh điển (<a href="/courses/web-security/learn?lessonSlug=sec-3-1-idor">Web Security 3.1 — IDOR / BOLA</a>).</li>
  <li><strong>2. Lộ sạch chỉ số kinh doanh:</strong> Đối thủ chỉ cần tạo 1 link lúc 08:00 sáng và 1 link lúc 20:00 tối, giải mã Base62 rồi trừ hai số ID. Họ biết ngay sản lượng link mới mỗi ngày của bạn với <strong>0% sai số</strong> — thậm chí chẳng cần ước lượng kiểu Bài toán Xe tăng Đức như ở <a href="/courses/system-design/learn?lessonSlug=sysd-3-5-dinh-danh">Bài 3.5</a>. Ở Demo 3 Phần A bên dưới, ta mô phỏng một chi nhánh / tenant nhỏ (~76.840 link/ngày trong kịch bản demo, chứ không phải tổng sản lượng ~3,3 triệu link/ngày của LinkScale) để thấy rõ đòn trừ ID này.</li>
  <li><strong>3. Lỗi thay bằng <code>Math.random()</code>:</strong> Bỏ bộ đếm sang <code>Math.random()</code> chỉ là cảm giác an toàn giả — bộ sinh giả ngẫu nhiên xorshift128+ của V8 bị khôi phục trạng thái chỉ sau vài mẫu liên tiếp (<a href="/courses/authentication/learn?lessonSlug=auth-1-2-ngau-nhien">Authentication 1.2</a>). Luôn dùng <code>node:crypto</code> (<code>crypto.randomInt</code> để chọn ký tự không lệch phân phối, hoặc <code>createHmac</code> có khoá).</li>
  <li><strong>4. Từ thô tục &amp; nhầm chữ trên tờ rơi:</strong> Chuỗi ngẫu nhiên 7 ký tự thỉnh thoảng vô tình ghép thành từ nhạy cảm trong link gửi khách hàng, hoặc chứa <code>0/O</code> và <code>I/l</code> gây gõ sai khi in lên bảng/poster.</li>
  <li><strong>5. Trần entropy (mã ngắn KHÔNG phải mật khẩu!):</strong> Kể cả mã 7 ký tự Base62 ngẫu nhiên hoàn hảo cũng chỉ có <strong>41,68 bit entropy</strong> (độ bất định; Base58 là <strong>41,01 bit</strong>). Quan trọng hơn: ở quy mô 6 tỉ link, mật độ sử dụng kho đạt <strong>0,17%–0,27%</strong>, nghĩa là mỗi lần đoán ngẫu nhiên trúng ngay một link đang sống với xác suất <strong>~1/370 (Base58) đến ~1/587 (Base62)</strong>! Với xác suất 0,27%, chỉ cần <strong>1.000 lần đoán ngẫu nhiên</strong> đã kỳ vọng làm lộ <strong>~2,7 link đang sống</strong> (và nếu rate limiter lỏng, botnet bắn 10.000 thử/giây sẽ cào trúng ~27 link/giây!). Token phiên hay capability URL (link kiêm vé vào cửa) an toàn cần <strong>≥ 128 bit</strong> — vì vậy mọi link trỏ tới bảng điểm hay hoá đơn riêng tư <strong>vẫn bắt buộc có cả rate limit lẫn xác thực đăng nhập ở trang đích</strong>.</li>
</ul>

<p><strong>Làm sao giữ nguyên 0% trùng của Cấp dải ID trước mà vẫn triệt tiêu hoàn toàn khả năng đoán mã?</strong> Ta đưa mọi số nguyên được cấp qua một <strong>Mạng Hoán vị Feistel cân bằng 42-bit (4 vòng HMAC-SHA256 dùng khoá bí mật) + Đi vòng (Cycle-Walking)</strong> vào đúng miền <code>[0 .. 58^7 - 1]</code> (hoặc <code>[0 .. 62^7 - 1]</code>):</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Tách 42 bit thành L &amp; R</span><span class="lz-d">Biểu diễn số nguyên <code>id</code> vừa cấp thành số 42-bit (<code>2^42 ≈ 4,40 nghìn tỉ</code>): 21 bit cao <code>L</code> và 21 bit thấp <code>R</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">4 vòng HMAC có khoá</span><span class="lz-d">Qua 4 vòng <code>r = 0..3</code>: <code>(L, R) = (R, L XOR trunc21(HMAC-SHA256(key, R || r)))</code>. Nhờ phép <code>XOR</code> tự triệt tiêu, mỗi vòng đều đảo ngược 100% — tạo nên <strong>song ánh 1-đối-1 tuyệt đối</strong> trên <code>[0 .. 2^42 - 1]</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Đi vòng vào 58^7</span><span class="lz-d">Nếu kết quả 42-bit rơi vào vùng <code>&gt;= 58^7</code> (2,21 nghìn tỉ), nhét ngược nó vào Bước 1 cho tới khi rơi vào <code>&lt; 58^7</code>. Số bước trung bình: <code>2^42 / 58^7 = 1,99</code> (hoặc <code>1,25</code> cho <code>62^7</code>). Toán học chứng minh vẫn 1-đối-1 hoàn hảo!</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Đệm Base58 + lọc từ cấm</span><span class="lz-d">Đổi sang đúng 7 ký tự Base58 (bỏ <code>0, O, I, l</code>). Nếu chuỗi viết thường dính từ nhạy cảm, server chỉ việc bỏ ID đó và tiến lên <code>id + 1</code> ngay trong dải RAM của mình — không cần đồng bộ với server khác, và <code>id + 1</code> đi qua Feistel sẽ ra một mã 7 ký tự khác hoàn toàn (hao hụt ~0,07% ở bộ lọc 4 từ của Demo 3).</span></div>
</div>

<p><strong>Khoan — vì sao một vòng Feistel luôn đảo ngược được dù HMAC-SHA256 là hàm một chiều?</strong> Hãy thử chạy tay <strong>1 vòng với số nhỏ</strong>: giả sử <code>L = 10</code> (<code>1010</code>), <code>R = 6</code> (<code>0110</code>), và hàm băm một chiều trả về <code>F(6) = 3</code> (<code>0011</code>):</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Chiều thuận</span><span class="lz-t">(L, R) → (L&#39;, R&#39;)</span><span class="lz-d">Chép nguyên nửa phải: <code>L&#39; = R = 6</code>. Trộn nửa trái với <code>F(R)</code>: <code>R&#39; = L XOR F(6) = 10 XOR 3 = 9</code>. Đầu ra: <code>(6, 9)</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Đảo ngược 1</span><span class="lz-t">Lấy lại ngay R</span><span class="lz-d">Chỉ từ <code>(6, 9)</code>, đọc thẳng <code>R = L&#39; = 6</code> ở nửa trái — không hề cần đảo ngược hàm <code>F</code>!</span></div>
  <div class="lz-step"><span class="lz-k">Đảo ngược 2</span><span class="lz-t">Gỡ XOR để lấy L</span><span class="lz-d">Tính lại chiều thuận <code>F(6) = 3</code> rồi XOR lần nữa: <code>L = R&#39; XOR F(6) = 9 XOR 3 = 10</code> (vì <code>(L XOR F) XOR F = L</code>).</span></div>
</div>

<p>Vì từng vòng đều đảo ngược duy nhất, nối tiếp 4 vòng không bao giờ biến hai đầu vào khác nhau thành cùng một đầu ra (đó chính là <strong>song ánh / bijection</strong>). Thế còn <strong>vì sao đi vòng (cycle-walking) giữ nguyên 0% trùng khi thu vào miền không phải luỹ thừa của 2?</strong> Hãy nhìn một <strong>phép hoán vị 3-bit <code>P</code></strong> trên miền <code>[0..7]</code> (8 số) thu vào miền đích <code>[0..5]</code> (6 số), trong đó <code>P</code> gồm hai vòng khép kín <code>(0 → 6 → 7 → 2 → 5 → 0)</code> và <code>(1 → 4 → 3 → 1)</code>:</p>

<table>
  <thead>
    <tr>
      <th>Đầu vào <code>x</code> thuộc <code>0..5</code></th>
      <th>Đường đi qua <code>P</code> (lặp khi <code>&gt;= 6</code>)</th>
      <th>Số bước walk</th>
      <th>Đầu ra thuộc <code>0..5</code></th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>0</code></td>
      <td><code>0 → 6</code> (ngoài) <code>→ 7</code> (ngoài) <code>→ 2</code> (trong!)</td>
      <td>3</td>
      <td><strong><code>2</code></strong></td>
    </tr>
    <tr>
      <td><code>1</code></td>
      <td><code>1 → 4</code> (trong!)</td>
      <td>1</td>
      <td><strong><code>4</code></strong></td>
    </tr>
    <tr>
      <td><code>2</code></td>
      <td><code>2 → 5</code> (trong!)</td>
      <td>1</td>
      <td><strong><code>5</code></strong></td>
    </tr>
    <tr>
      <td><code>3</code></td>
      <td><code>3 → 1</code> (trong!)</td>
      <td>1</td>
      <td><strong><code>1</code></strong></td>
    </tr>
    <tr>
      <td><code>4</code></td>
      <td><code>4 → 3</code> (trong!)</td>
      <td>1</td>
      <td><strong><code>3</code></strong></td>
    </tr>
    <tr>
      <td><code>5</code></td>
      <td><code>5 → 0</code> (trong!)</td>
      <td>1</td>
      <td><strong><code>0</code></strong></td>
    </tr>
  </tbody>
</table>

<p>Mọi đầu vào trong <code>0..5</code> đều rơi vào một đầu ra <strong>duy nhất</strong> trong <code>0..5</code> (<code>{2, 4, 5, 1, 3, 0}</code>) vì bạn chỉ nhảy qua các điểm ngoài miền (<code>6, 7</code>) dọc theo chính vòng khép kín đó — và khi giải mã ngược <code>2</code> bằng <code>P⁻¹</code>, ta đi lùi <code>2 → 7 → 6 → 0</code> về đúng <code>0</code>! Nhìn dòng <code>2500008</code> trong bảng Demo 3 Phần B ngay bên dưới: vì <code>58^7</code> chiếm 50,2% của <code>2^42</code>, ID <code>2500008</code> tình cờ văng ra ngoài miền 4 lần liên tiếp rồi mới rơi vào <code>[0 .. 58^7 - 1]</code> ở bước thứ <strong>5</strong> (<code>Buoc walk = 5</code>), nhưng vẫn giải mã ngược chính xác về <code>2500008</code>.</p>

<p>Điểm đắt giá của kỹ thuật <strong>đi vòng (cycle-walking)</strong> (kỹ thuật chuẩn trong mã hoá giữ nguyên định dạng — Format-Preserving Encryption): khác với các thư viện che mắt như <em>Hashids/Sqids</em> (chỉ xáo bảng chữ cái, không đủ mạnh trước kẻ tấn công phân tích), mạng Feistel 4 vòng dùng HMAC-SHA256 giấu thứ tự sau khoá bí mật thật, đảm bảo toán học <strong>0% trùng mã</strong>, mà vẫn giải mã ngược được khi cần truy vết ID gốc. Tuyệt hơn nữa: vì ta lưu thẳng chuỗi <code>code</code> đã sinh vào cột <code>code</code> của bảng <code>links</code> trong PostgreSQL, <strong>đường đọc <code>GET /{code}</code> không bao giờ phải giải mã</strong> — nên sau này xoay vòng khoá Feistel cho dải ID mới cũng không hề ảnh hưởng các link cũ!</p>

<p>Hãy chạy Demo 3 (<code>chay/sysd-4-2-sinh-ma/03-feistel-base58-va-bao-mat.mjs</code>) để nhìn tận mắt cả cuộc tấn công vào Base62 trần lẫn phép kiểm chứng 100.000 ID liên tiếp của Feistel + Cycle-Walking:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-4-2-sinh-ma/03-feistel-base58-va-bao-mat.mjs (Feistel 42-bit + Cycle-Walking)</span>
const HALF_BITS = 21n;
const HALF_MASK = (1n &lt;&lt; HALF_BITS) - 1n;

function roundFn(right21, roundIdx, key) {
  const buf = Buffer.alloc(5);
  buf.writeUInt32BE(Number(right21), 0);
  buf.writeUInt8(roundIdx, 4);
  const mac = createHmac(&#39;sha256&#39;, key).update(buf).digest();
  return BigInt(mac.readUInt32BE(0)) &amp; HALF_MASK;
}

function feistelForward42(x, key) {
  let L = (x &gt;&gt; HALF_BITS) &amp; HALF_MASK;
  let R = x &amp; HALF_MASK;
  for (let r = 0; r &lt; 4; r++) {
    const nextL = R;
    const nextR = L ^ roundFn(R, r, key);
    L = nextL;
    R = nextR;
  }
  return (L &lt;&lt; HALF_BITS) | R;
}

function encodeInDomain(id, domainSize, key) {
  let x = BigInt(id);
  let steps = 0;
  do {
    x = feistelForward42(x, key);
    steps++;
  } while (x &gt;= domainSize); <span class="tok-comment">// cycle-walking bảo đảm song ánh 1-đối-1 trên [0 .. domainSize-1]</span>
  return { value: x, steps };
}</code></pre>

<p>Output đo thật trên máy soạn (macOS arm64, Node v26.8.1 — một lần chạy; tốc độ mã/s phụ thuộc CPU, còn số mã duy nhất và đảo ngược là tất định):</p>

<div class="out">=== PHAN A: KE XAU KHAI THAC BASE62 TUAN TU TRONG 10 DONG CODE ===
1) Lo san luong mot chi nhanh/tenant nho (kich ban demo, khong phai tong LinkScale 3.3M/ngay):
   - 08:00 tao link -&gt; /5xXI (giai ma: 1420500)
   - 20:00 tao link -&gt; /67Wy (giai ma: 1458920)
   - Doi thu tinh duoc: 38,420 link moi trong 12 gio (~76,840/ngay, sai so 0%!)

2) Do quet link &quot;unlisted&quot; (Sequential Enumeration):
   - Quet /5xXG (id 1420498) -&gt; TRUNG LINK AN: https://labflow.edu.vn/internal/bang-diem-lop-se1804.pdf
   - Quet /5xXK (id 1420502) -&gt; TRUNG LINK AN: https://labflow.edu.vn/billing/invoice-88412?token=view
   -&gt; Chi can thu 6 ma lan can da lo 2 tai lieu noi bo!

=== PHAN B: 10 ID LIEN TIEP — BASE62 TRAN VS FEISTEL 42-BIT + BASE58 ===
ID goc     | Base62 tran (khong dem) | Feistel+Base58 (7 ky tu) | Buoc walk | Giai ma nguoc
2500000    | AUMa                    | uMmDdQv                  |         2 | 2500000 (khop: true)
2500001    | AUMb                    | NkDcvc1                  |         1 | 2500001 (khop: true)
2500002    | AUMc                    | rwB1EDv                  |         2 | 2500002 (khop: true)
2500003    | AUMd                    | rDjhaPc                  |         1 | 2500003 (khop: true)
2500004    | AUMe                    | yByrPE3                  |         1 | 2500004 (khop: true)
2500005    | AUMf                    | EbKPq2t                  |         3 | 2500005 (khop: true)
2500006    | AUMg                    | yf1RHCQ                  |         1 | 2500006 (khop: true)
2500007    | AUMh                    | ZrNaXyP                  |         3 | 2500007 (khop: true)
2500008    | AUMi                    | e1dLMrf                  |         5 | 2500008 (khop: true)
2500009    | AUMj                    | v6nmPZJ                  |         1 | 2500009 (khop: true)

=== PHAN C: KIEM CHUNG 100,000 ID LIEN TIEP (0% TRUNG, DAO NGUOC 100%) ===
- Feistel+Base58   | duy nhat: 100,000/100,000 (trung: 0) | dao nguoc: 5,000/5,000 | walk TB: 1.99 (ly thuyet 1.99) | 1526.8 ms (~65,498 ma/s)
- Feistel+Base62   | duy nhat: 100,000/100,000 (trung: 0) | dao nguoc: 5,000/5,000 | walk TB: 1.25 (ly thuyet 1.25) | 916.4 ms (~109,124 ma/s)
- Bo loc tu nhay cam (20,000 ma mau, 4 tu cam): bo qua 13 ID (~0.07%)

Luu y Entropy (ma ngan KHONG phai mat khau):
  - Base58 7 ky tu: ~41.01 bit | Base62 7 ky tu: ~41.68 bit | Token phien/capability an toan: &gt;= 128 bit</div>

<p>Nhìn các con số chạy thật đó: chỉ trên <strong>một nhân CPU Node.js</strong>, Feistel 42-bit + Base58 đạt <strong>~65.498 mã/giây</strong> (và Base62 đạt <strong>~109.124 mã/giây</strong>) — gấp khoảng <strong>170×</strong> đỉnh ghi 385,8 req/s của LinkScale, với <strong>0 lần trùng trên 100.000 ID liên tiếp</strong>, <strong>đảo ngược đúng 100%</strong>, và số bước đi vòng thực nghiệm (<code>1,99</code> / <code>1,25</code>) khớp lý thuyết tới tận chữ số thập phân thứ hai! Để ý thêm dòng lọc từ nhạy cảm: trong 20.000 mã mẫu kiểm với 4 chuỗi cấm 3 chữ (<code>bad, xxx, fuk, ass</code>), chỉ <strong>13 ID</strong> dính (<code>13 / 20.000 = 0,065% ≈ 0,07%</code>) — thao tác nhảy sang <code>id + 1</code> diễn ra hoàn toàn trong dải RAM cục bộ của server đó (không cần đồng bộ với server khác) và Feistel xáo <code>id + 1</code> thành một chuỗi 7 ký tự khác biệt hoàn toàn.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — coi mã ngắn 7 ký tự ngẫu nhiên/Feistel là vé xác thực bảo mật.</strong> Xáo trộn ID tuần tự chặn được trò dò quét đơn giản và giấu kín tốc độ tăng trưởng, nhưng <strong>41 bit entropy KHÔNG đủ để bảo vệ tài liệu mật</strong>. Đừng bao giờ đặt bảng điểm sinh viên, file bảng lương hay link đặt lại mật khẩu sau một mã rút gọn 7 ký tự mà không kiểm tra đăng nhập. Ứng dụng ở trang đích vẫn bắt buộc kiểm quyền (hoặc dùng token ≥ 128 bit có chữ ký).</p></div>

<h3>5. Đường ghi hoàn chỉnh, lược đồ PostgreSQL &amp; đánh đổi chỉ mục B-tree</h3>

<p>Giờ hãy lắp bộ sinh mã này vào lược đồ hai bảng từ <a href="/courses/system-design/learn?lessonSlug=sysd-4-1-yeu-cau-uoc-luong">Bài 4.1</a> (<code>links</code> cho mã máy sinh phân biệt hoa/thường và <code>custom_aliases</code> cho mã tự chọn không phân biệt hoa/thường). Ta chỉ cần thêm đúng một bảng tí hon — <code>id_ranges</code>:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Tách hẳn hai namespace</span><span class="lz-d">Áp quy ước cứng: alias tự chọn trong <code>custom_aliases</code> phải <strong>dài ≥ 8 ký tự hoặc có dấu gạch ngang (<code>-</code>)</strong>, còn mã máy sinh trong <code>links</code> chỉ gồm đúng <strong>7 ký tự Base58 (không có <code>-</code>)</strong>. Hai tập tên tách rời tuyệt đối!</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Rút ID từ bộ đệm RAM</span><span class="lz-d">App server tăng con trỏ <code>cursor</code> trong dải ID đã thuê sẵn (tự nạp gối đầu bất đồng bộ ở mốc 80%). Độ trễ: ~0,001 ms.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Feistel 42b + Base58 + lọc</span><span class="lz-d">Hoán vị <code>id</code> bằng 4 vòng HMAC-SHA256 + cycle-walk, đệm thành 7 ký tự Base58, bỏ qua nếu dính từ nhạy cảm (~0,015 ms).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Chèn nguyên tử trực tiếp (không TOCTOU)</span><span class="lz-d">Nhờ Bước 1 tách hẳn namespace, bỏ hoàn toàn bước <code>SELECT</code> kiểm chéo bảng (vốn tạo lại race TOCTOU!) và chạy thẳng <code>INSERT INTO links ... ON CONFLICT (code) DO NOTHING</code> — giữ <code>PRIMARY KEY (code)</code> ở CSDL làm chốt chặn cuối cùng.</span></div>
</div>

<p><strong>Khoan — còn vấn đề phân mảnh chỉ mục B-tree đã học ở <a href="/courses/system-design/learn?lessonSlug=sysd-3-5-dinh-danh">Bài 3.5</a> thì sao?</strong> Rất tinh ý! Vì mã sau Feistel phân bố đều ngẫu nhiên, chèn vào <code>PRIMARY KEY (code)</code> chắc chắn gây chèn ngẫu nhiên vào các trang lá B-tree (giống UUIDv4). Vì sao ở đây lại chấp nhận được trong khi Bài 3.5 cảnh báo? <strong>Con số nói lên tất cả:</strong></p>
<ul>
  <li>Tốc độ ghi của LinkScale chỉ là <strong>38,6 ghi/giây trung bình (385,8 đỉnh)</strong>, trong khi đường đọc vọt lên <strong>38.580 đọc/giây đỉnh</strong> (100:1).</li>
  <li>Đường đọc nóng <code>GET /{code}</code> <em>bắt buộc</em> phải tra theo <code>code</code> — nên chỉ mục B-tree trên <code>code</code> là thứ không thể bỏ dù bạn chọn <code>code</code> làm khoá chính hay chỉ mục phụ <code>UNIQUE</code>!</li>
  <li>Một máy PostgreSQL SSD NVMe thừa sức chịu 386 lệnh chèn B-tree ngẫu nhiên/giây (và khi bảng vượt hàng trăm triệu dòng, ta chia mảnh hash-partition <code>links</code> theo <code>code</code> để các tầng trên nóng của từng phân vùng nằm gọn trong RAM — xem <a href="/courses/system-design/learn?lessonSlug=sysd-3-1-csdl">Bài 3.1</a> và <a href="/courses/system-design/learn?lessonSlug=sysd-4-3-doc-nhanh">Bài 4.3</a>).</li>
</ul>

<p>Dưới đây là câu lệnh DDL PostgreSQL cho <code>id_ranges</code> cùng lớp bọc Express/TypeScript sản phẩm <em>(đoạn này không chạy trực tiếp trong bài — cần máy chủ PostgreSQL và Express thật; toàn bộ hành vi thuê dải nguyên tử, thử lại <code>ON CONFLICT</code> và toán học Feistel đã chạy kiểm chứng ở Demo 1–3 phía trên)</em>:</p>

<pre><code class="language-sql"><span class="tok-comment">-- Bảng điều phối dải ID: chỉ đúng 1 dòng (~100 byte) cho hàng nghìn tỉ mã</span>
CREATE TABLE id_ranges (
  biz_tag    TEXT PRIMARY KEY,
  next_id    BIGINT NOT NULL CHECK (next_id &gt;= 0),
  max_id     BIGINT NOT NULL,               <span class="tok-comment">-- vd: 2207984167551 (58^7 - 1)</span>
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

INSERT INTO id_ranges (biz_tag, next_id, max_id)
VALUES (&#39;linkscale_v1&#39;, 2500000, 2207984167551);

<span class="tok-comment">-- Thuê dải nguyên tử: khoá dòng &lt; 1 ms, chỉ ~0,039 QPS ở đỉnh LinkScale</span>
UPDATE id_ranges
SET next_id = next_id + $1, updated_at = now()
WHERE biz_tag = &#39;linkscale_v1&#39;
  AND next_id + $1 &lt;= max_id
RETURNING next_id - $1 AS range_start, next_id - 1 AS range_end;</code></pre>

<pre><code class="language-typescript"><span class="tok-comment">// Lớp bọc Express/TypeScript thực chiến (minh hoạ — hành vi đã kiểm ở Demo 1-3)</span>
interface CodeGenerator {
  nextCode(): Promise&lt;string&gt;;
}

<span class="tok-comment">// Bọc hàm encodeInDomain(id, DOMAIN_58_7, key) + mã hoá Base58 7 ký tự ở Demo 3</span>
function feistelToBase58(id: bigint, key: Buffer): string {
  const { value } = encodeInDomain(id, DOMAIN_58_7, key);
  return encodeBase(value, BASE58, 7);
}

<span class="tok-comment">// Giấu bộ sinh mã sau một interface giúp Ngày 1 chạy CSPRNG đơn giản,</span>
<span class="tok-comment">// sau lớn lên tráo sang RangeAllocator + Feistel42 mà KHÔNG phải di chuyển link cũ!</span>
class RangeFeistelGenerator implements CodeGenerator {
  private current: { cursor: bigint; end: bigint } | null = null;
  private standby: { cursor: bigint; end: bigint } | null = null;
  private activeLease: Promise&lt;void&gt; | null = null; <span class="tok-comment">// khoá dùng chung khi bộ đệm rỗng</span>
  private prefetching: Promise&lt;void&gt; | null = null; <span class="tok-comment">// nạp gối đầu bất đồng bộ ở mốc 80%</span>

  constructor(
    private readonly leaseRange: (step: bigint) =&gt; Promise&lt;{ start: bigint; end: bigint }&gt;,
    private readonly secretKey: Buffer,
    private readonly blockSize: bigint = 10000n,
  ) {}

  private async ensureRange(): Promise&lt;void&gt; {
    while (!this.current || this.current.cursor &gt; this.current.end) {
      if (this.standby) {
        this.current = this.standby;
        this.standby = null;
        return;
      }
      if (this.prefetching) {
        await this.prefetching;
        continue;
      }
      <span class="tok-comment">// Dùng chung 1 promise lease đang chạy để hai lời gọi đồng thời không ghi đè &amp; phí cả dải</span>
      if (!this.activeLease) {
        this.activeLease = this.leaseRange(this.blockSize)
          .then((r) =&gt; { this.current = { cursor: r.start, end: r.end }; })
          .finally(() =&gt; { this.activeLease = null; });
      }
      await this.activeLease;
    }
  }

  async nextCode(): Promise&lt;string&gt; {
    <span class="tok-comment">// Kiểm tra lại sau mỗi await; lấy cursor++ liền mạch không có await ở giữa</span>
    while (!this.current || this.current.cursor &gt; this.current.end) {
      await this.ensureRange();
    }
    const id = this.current.cursor++;
    const remaining = this.current.end - this.current.cursor + 1n;
    if (!this.standby &amp;&amp; !this.prefetching &amp;&amp; remaining &lt;= this.blockSize / 5n) {
      this.prefetching = this.leaseRange(this.blockSize)
        .then((r) =&gt; { this.standby = { cursor: r.start, end: r.end }; })
        .catch(() =&gt; { /* ghi metric; thử lại ở lần gọi kế hoặc rơi sang CSPRNG */ })
        .finally(() =&gt; { this.prefetching = null; });
    }
    return feistelToBase58(id, this.secretKey);
  }
}</code></pre>

<div class="note-ct"><strong>Gắn thực tế với cuongthai.com (1 VPS 6 GB RAM):</strong> Ở quy mô 1 VPS hiện tại của <code>cuongthai.com</code> (Express + Prisma + PostgreSQL + Redis), dựng bảng <code>id_ranges</code> hay KGS ngay từ Ngày 1 là làm phức tạp quá mức: chỉ cần <code>crypto.randomInt</code> → Base58 7 ký tự + <code>INSERT ... ON CONFLICT (code) DO NOTHING</code> là gọn trong ~15 dòng code và chịu dư hàng triệu link! Tuy vậy, bài học phối hợp nhiều tiến trình lại chạm thẳng vào hai sự cố thật của chính <code>cuongthai.com</code>: ngày <strong>03/07/2026</strong> (hai quy trình deploy tự động đua nhau trên cùng CSDL) và <strong>19–20/08/2026</strong> (nhiều phiên cùng bấm phát hành app desktop làm tăng 11 lần số phiên bản trong 4,5 giờ và dựng đè 2 lượt lên cùng một bản phát hành). Bất cứ khi nào nhiều tiến trình cùng xin số thứ tự hoặc mã duy nhất, chỉ <strong>giao dịch/khoá nguyên tử trong CSDL</strong> (xem <a href="/courses/postgresql/learn?lessonSlug=postgresql-11-4-khoa-deadlock">PostgreSQL 11.4</a>) mới dứt điểm được race condition — đừng bao giờ tin trạng thái trong RAM một tiến trình.</div>

<h3>6. Nếu… thì sao? Bốn kịch bản sự cố &amp; phương án sống sót</h3>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Một app server bị crash hoặc deploy cuốn chiếu khi mới dùng 400 / 10.000 ID</div><div class="lz-nsub"><strong>Hậu quả:</strong> 9.600 ID còn lại (cộng dải dự phòng nếu đã nạp) bị bỏ vĩnh viễn. <strong>Cách sống sót:</strong> Kệ nó! Đừng bao giờ cố "thu hồi" dải ID của server chết — cơ chế thu hồi dễ sinh race condition và cấp trùng. Như Demo 1 chứng minh, kể cả 100 vụ crash/ngày × 10.000 ID suốt 100 năm cũng mới mất ~1,04% của <code>62^7</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Máy chủ PostgreSQL chứa <code>id_ranges</code> bị đứng 30 giây lúc chuyển dự phòng (failover)</div><div class="lz-nsub"><strong>Hậu quả:</strong> Các app server còn dư ID trong <code>current + standby</code> vẫn sinh mã bình thường không ai biết! Tính cụ thể: ở đỉnh 385,8 ghi/s của LinkScale chia đều cho <strong>10 server</strong> (~38,6 ghi/s mỗi máy), <code>BLOCK_SIZE = 10.000</code> đủ dùng <strong>~4,3 phút</strong> mỗi khối (hoặc <strong>~21,6 phút</strong> nếu chia cho <strong>50 server</strong> ở ~7,7 ghi/s mỗi máy) — thừa sức gánh một đợt failover 30 giây. <strong>Cách sống sót:</strong> Giữ <code>BLOCK_SIZE = 10.000</code> (đủ vài phút cộng bộ đệm dự phòng <code>standby</code> nạp sẵn ở 80% — hoặc nâng lên <code>~50.000</code> cho cụm 10 server nếu muốn đệm trọn 20 phút), và nếu thuê dải mới bị timeout thì tự động rơi sang nhánh dự phòng <code>randomCode()</code> (<code>crypto.randomInt</code>) + <code>UNIQUE</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Môi trường staging lỡ trỏ nhầm vào bảng <code>id_ranges</code> hoặc khoá Feistel của production</div><div class="lz-nsub"><strong>Hậu quả:</strong> Nhớ sự cố thật ngày <strong>10/10/2026</strong> của <code>cuongthai.com</code> (chạy dev/test bằng khoá R2 production làm rơi 98 tệp rác). Nếu staging dùng chung dải/khoá với production, nó đốt sạch ID thật hoặc gây đụng cache dùng chung. <strong>Cách sống sót:</strong> Cô lập hoàn toàn CSDL + khoá KMS theo môi trường, và luôn giữ <code>PRIMARY KEY (code)</code> trên bảng <code>links</code> làm tuyến phòng thủ cuối.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Cần xoay vòng khoá bí mật Feistel hoặc mở rộng mã từ 7 lên 8 ký tự</div><div class="lz-nsub"><strong>Hậu quả:</strong> Nếu đổi khoá Feistel trên một dải ID cũ trùng lặp, ID mới có thể ánh xạ trúng mã của link cũ! <strong>Cách sống sót:</strong> Vì đường đọc tra thẳng cột <code>code</code> trong bảng (không hề giải mã), hãy bật <code>ON CONFLICT (code) DO NOTHING</code> trong giai đoạn xoay khoá, hoặc chuyển hẳn sang không gian 8 ký tự / namespace mới (<code>linkscale_v2</code>) khi đổi khoá.</div></div></div>
</div>

<h3>7. Ở công ty làm thế nào</h3>

<ul>
  <li><strong>Bắt đầu đơn giản, giấu sau interface (viết ADR từ Ngày 1):</strong> Phần lớn đội ngũ sẽ viết một ADR ngắn (<a href="/courses/system-design/learn?lessonSlug=sysd-12-2-adr">Bài 12.2</a>) chọn <code>CSPRNG 7 ký tự Base58 + INSERT ... ON CONFLICT DO NOTHING</code> giấu sau interface <code>CodeGenerator</code>. Chỉ nâng cấp lên Cấp dải ID + Feistel (hoặc dịch vụ ID riêng) khi tải ghi hoặc kiến trúc ghi đa vùng (multi-region active-active) thật sự đòi hỏi.</li>
  <li><strong>Tuyệt đối không viết cứng khoá hoán vị hay muối trong code:</strong> Lưu khoá HMAC của Feistel trong Secret Manager / KMS (bạn sẽ học sâu về KMS và quản lý bí mật ở khoá <a href="/courses/applied-cryptography">Applied Cryptography</a>), tiêm qua biến môi trường lúc khởi chạy và cấm in ra log.</li>
  <li><strong>Bốn chỉ số cảnh báo bắt buộc trên dashboard của đội rút gọn link:</strong> (1) <code>code_collision_retries_total</code> (nhảy vọt là dấu hiệu hỏng PRNG, lỗi cấp trùng dải hoặc kho sắp đầy), (2) <code>range_lease_latency_p99</code>, (3) <code>id_space_utilization_pct</code> (báo động rất sớm trước mốc 50%), và (4) <code>profanity_skips_total</code>.</li>
  <li><strong>Tách hẳn namespace giữa mã máy sinh và mã tự chọn ngay từ thiết kế:</strong> Như đã áp ở Mục 5, dùng quy ước cấu trúc (vd alias tự chọn phải có dấu gạch ngang hoặc dài ≥ 8 ký tự, còn mã máy chỉ gồm đúng 7 ký tự Base58, hoặc dành riêng 1 tiền tố) để mã máy sinh không bao giờ đụng hay che khuất link chiến dịch thương hiệu — loại bỏ luôn bẫy check-then-insert TOCTOU giữa hai bảng. (Nếu sản phẩm nhất quyết cho phép alias tự chọn 7 ký tự chữ-số, phải gom cả hai vào một bảng đăng ký chung có <code>UNIQUE (code)</code> thay vì kiểm tách hai bảng.)</li>
</ul>

<h3>8. Phỏng vấn viên sẽ hỏi</h3>

<ul>
  <li><strong>Thực tập / Fresher — "Sao không lấy luôn <code>AUTO_INCREMENT</code> đổi sang Base62 làm mã rút gọn cho nhanh?"</strong>
    <br><em>Trả lời mẫu:</em> Cách đó đảm bảo 0% trùng và rất nhanh, nhưng vướng hai lỗi lớn khi chạy thật: (1) một bộ đếm tự tăng duy nhất thành nút cổ chai khi có nhiều app server nếu không cấp dải trước, và (2) mã Base62 tuần tự (<code>AUMa, AUMb, AUMc</code>) cho phép bất kỳ ai dò quét toàn bộ link ẩn ("unlisted") và lấy hai link trừ nhau ra chính xác sản lượng link tạo mỗi ngày của công ty.
    <br><em>Câu đào sâu tiếp theo:</em> "Vậy làm sao giữ được 0% trùng mà vẫn không đoán được?" → Cấp dải ID trước cho từng server, rồi cho mỗi ID đi qua mạng hoán vị Feistel 42-bit có khoá bí mật (kèm cycle-walking vào <code>58^7</code> hoặc <code>62^7</code>) trước khi đổi sang Base58/Base62.
    <br><em>Lỗi hay gặp:</em> Trả lời "chỉ cần băm ID bằng MD5" mà quên rằng cắt ngắn MD5 làm mất tính 1-đối-1 và lại sinh ra trùng mã.</li>
  <li><strong>1–2 năm (Junior/Mid) — "Sao phải dùng <code>INSERT ... ON CONFLICT DO NOTHING</code> thay vì <code>SELECT</code> kiểm trước, và có nên gắn thêm Bloom Filter trước PostgreSQL không?"</strong>
    <br><em>Trả lời mẫu:</em> <code>SELECT</code> trước rồi mới <code>INSERT</code> làm gấp đôi số vòng mạng CSDL ở nhánh bình thường mà vẫn bị race condition giữa các app server — kiểu gì cũng phải có chỉ mục <code>UNIQUE</code>. Chạy thẳng <code>INSERT ... ON CONFLICT DO NOTHING</code> chỉ tốn 1 vòng mạng trong 99,83% trường hợp ở 6 tỉ link trên <code>62^7</code>. Một Bloom Filter cho 6 tỉ link (sai dương 1%) tốn ~6,7 GiB RAM cộng chi phí đồng bộ nhiều server chỉ để né 0,17% lần thử lại — đánh đổi rất lỗ trên đường ghi.
    <br><em>Câu đào sâu tiếp theo:</em> "Thế khi nào Bloom Filter MỚI đáng dùng trong hệ rút gọn link này?" → Ở đường đọc (Bài 4.3) hoặc trước kho lạnh để chặn hàng triệu request 404 dò mã ngẫu nhiên không cho đâm thẳng xuống PostgreSQL.
    <br><em>Lỗi hay gặp:</em> Học vẹt "thêm Bloom Filter để kiểm trùng" từ tóm tắt phỏng vấn mà không tính RAM vs tỉ lệ trùng 0,17%.</li>
  <li><strong>2–3 năm (Mid) — "Nếu cấp dải ID trước cho 20 server, chuyện gì xảy ra khi 1 server crash hoặc khi Redis <code>INCRBY</code> bị failover?"</strong>
    <br><em>Trả lời mẫu:</em> Khi 1 app server crash, phần ID chưa dùng trong RAM bị bỏ đi tạo ra một khoảng trống nhỏ (2.000–10.000 ID) với <strong>0 lần trùng</strong> — hoàn toàn không đáng kể trong không gian 2,2–3,5 nghìn tỉ mã. Ngược lại, dùng Redis <code>INCRBY</code> làm nguồn sự thật duy nhất rủi ro chủ yếu vì nhân bản bất đồng bộ có thể làm mất các lệnh cấp dải cuối khi failover và cấp trùng dải cũ (còn AOF <code>everysec</code> là rủi ro mất tối đa ~1 giây khi mất nguồn đơn máy); Redis chỉ dùng được nếu chấp nhận quy trình nhảy cóc khoảng đệm an toàn (vd <code>+10 triệu</code>) lúc failover, trong khi PostgreSQL bền vững xử lý ~0,04 UPDATE/s ở <code>BLOCK_SIZE = 10.000</code> cực kỳ nhẹ nhàng.
    <br><em>Câu đào sâu tiếp theo:</em> "Làm sao tránh khựng độ trễ đúng lúc server dùng hết dải ID?" → Nạp gối đầu (double-buffering): âm thầm xin trước dải dự phòng bất đồng bộ khi dải hiện tại chạm ngưỡng 80%.
    <br><em>Lỗi hay gặp:</em> Đề xuất "lúc tắt server thì ghi trả các ID thừa về CSDL" (vô tác dụng khi bị <code>SIGKILL</code>/hết RAM và dễ sinh lỗi trạng thái phân tán).</li>
  <li><strong>3+ năm (Senior) — "Hệ thống mở rộng sang ghi chủ động ở nhiều vùng địa lý (US + EU + APAC). Làm sao sinh mã không phải chờ vòng mạng xuyên lục địa?"</strong>
    <br><em>Trả lời mẫu:</em> Chia tĩnh không gian ID theo vùng! Ví dụ dành 2–3 bit cao (hoặc chia bước nhảy theo vùng: Vùng 0 nhận các khối <code>0, 4, 8…</code>, Vùng 1 nhận <code>1, 5, 9…</code>, hoặc mỗi vùng sở hữu một phân đoạn <code>id_ranges</code> riêng trong PostgreSQL cục bộ của vùng đó). Mỗi vùng tự thuê dải cục bộ dưới 1 ms không hề khoá chéo châu lục, rồi đưa qua bộ hoán vị Feistel để đảm bảo mã 7 ký tự tách rời hoàn toàn trên toàn cầu.
    <br><em>Câu đào sâu tiếp theo:</em> "Nếu dùng chung khoá Feistel giữa các vùng thì xoay vòng khoá an toàn thế nào?" → Lưu thẳng cột <code>code</code> trong bảng nên đường đọc không cần giải mã; khi xoay khoá thì gắn với một dải ID mới / phiên bản namespace mới (hoặc mã 8 ký tự), và giữ ràng buộc <code>UNIQUE</code> ở CSDL làm lớp chắn bất biến.
    <br><em>Lỗi hay gặp:</em> Cho mọi châu lục gọi về 1 máy PostgreSQL chính toàn cầu mỗi lần ghi, hoặc nói Snowflake 64-bit đổi sang Base62 vừa 7 ký tự (thực tế tới 11 ký tự!).</li>
</ul>

<h3>Chạy thử từng bước trên máy bạn</h3>

<p>Cả ba kịch bản chỉ dùng thư viện dựng sẵn của Node.js (<code>node:sqlite</code>, <code>node:crypto</code>, <code>node:perf_hooks</code> — không <code>npm install</code>, không cần bật máy chủ ngoài). Yêu cầu <strong>Node 22.13+</strong> (trên Node 22.5–22.12, thêm cờ <code>--experimental-sqlite</code>). Đứng tại thư mục gốc khoá học và chạy:</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Tính không gian mã + so sánh 8 server cấp dải trước vs 1-by-1 + nạp gối đầu + crash</span>
node chay/sysd-4-2-sinh-ma/01-cap-dai-id-nhieu-server.mjs

<span class="tok-comment"># 2. Băm + ON CONFLICT vs SELECT-trước khi kho đầy 10%/50%/80% + tính RAM Bloom Filter</span>
node chay/sysd-4-2-sinh-ma/02-bam-xu-ly-trung-va-ap-tai.mjs

<span class="tok-comment"># 3. Tấn công Base62 trần + kiểm chứng 100.000 ID Feistel 42-bit Cycle-Walking + Base58</span>
node chay/sysd-4-2-sinh-ma/03-feistel-base58-va-bao-mat.mjs</code></pre>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Tăng quy mô cụm máy chủ và cỡ khối dải:</strong> Chạy <code>TOTAL_LINKS=100000 SERVERS=16 BLOCK_SIZE=5000 CRASH_SERVERS=4 node chay/sysd-4-2-sinh-ma/01-cap-dai-id-nhieu-server.mjs</code>. Ghi lại số câu SQL cần gọi (so với <code>100.000</code> lệnh ở chế độ 1-by-1), số ID thất thoát khi 4 server crash giữa chừng, và kiểm tra số lần trùng vẫn bằng <code>0</code>.</li>
    <li><strong>Thử sức chịu đựng khi kho chạm 50 tỉ link:</strong> Chạy <code>INSERT_BATCH=5000 MAX_RETRIES=12 SCALE_LINKS=50000000000 node chay/sysd-4-2-sinh-ma/02-bam-xu-ly-trung-va-ap-tai.mjs</code>. Quan sát chuyện gì xảy ra với độ đầy của Base62 6 ký tự ở mốc 50 tỉ link, việc tăng <code>MAX_RETRIES</code> từ 8 lên 12 thay đổi số link hỏng ở mức đầy 50% vs 80% ra sao, và một Bloom Filter 1% cần bao nhiêu GiB RAM ở quy mô 50 tỉ link.</li>
    <li><strong>Mô phỏng xoay vòng khoá Feistel:</strong> Chạy <code>VERIFY_COUNT=50000 START_ID=5000000 SECRET_KEY=labflow-rotated-key-v2 node chay/sysd-4-2-sinh-ma/03-feistel-base58-va-bao-mat.mjs</code>. Xác nhận <code>50.000/50.000</code> mã duy nhất, <code>5.000/5.000</code> giải mã ngược chính xác, và so sánh mã Base58 sinh ra cho ID <code>5000000</code> với Base62 trần (<code>KyjA</code>).</li>
    <li><strong>Áp vào dự án xuyên suốt (LabFlow AI):</strong> Viết một ghi chú quyết định 5 dòng cho tính năng link rút gọn của LabFlow (dùng để in tem QR dán trên thiết bị phòng lab và gửi link mời tham gia ca thực hành): chọn giữa <code>CSPRNG + UNIQUE</code> vs <code>Cấp dải ID + Feistel 42-bit + Base58</code>, nêu rõ bảng chữ cái chọn và lý do (chống nhầm <code>0/O/I/l</code> trên tem in), cùng cách bảo vệ link đặt phòng riêng tư vì 41 bit không phải mật khẩu.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Bước 1 giảm tải SQL điều phối từ <code>100.000</code> xuống đúng <code>32</code> lệnh (giảm <code>3.125×</code>) với <code>0</code> lần trùng và <code>7.824</code> ID bỏ phí; Bước 2 cho thấy Base62 6 ký tự đầy tới <code>88,03%</code> và Bloom Filter 50 tỉ link ngốn <code>55,79 GiB</code> RAM; Bước 3 in <code>50,000/50,000 (trung: 0)</code> cùng <code>5,000/5,000</code> đảo ngược đúng; và ghi chú LabFlow nêu đủ cả lựa chọn bảng chữ cái lẫn yêu cầu xác thực ở trang đích.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Base62 / Base58 (hệ cơ số 62 / 58)</span><span class="v">Cách mã hoá số thành chuỗi gọn an toàn cho URL bằng 62 ký tự (<code>0-9A-Za-z</code>) hoặc 58 ký tự (bỏ bốn chữ dễ nhìn nhầm <code>0, O, I, l</code>).</span></div>
  <div class="kv"><span class="k">Pre-allocated ID Range (cấp dải ID trước / Hi-Lo)</span><span class="v">Thuê nguyên tử một khối số liên tiếp (vd 10.000 ID) từ bảng điều phối để mỗi app server tự phát ID trong RAM.</span></div>
  <div class="kv"><span class="k">Double-Buffering (nạp gối đầu hai bộ đệm)</span><span class="v">Âm thầm xin trước một dải dự phòng bất đồng bộ ở ngưỡng 80% để lúc cạn dải hiện tại đổi sang dải mới không tăng độ trễ.</span></div>
  <div class="kv"><span class="k">KGS — Key Generation Service (dịch vụ sinh khoá sẵn)</span><span class="v">Dịch vụ sinh trước kho mã ngẫu nhiên offline vào bảng chưa dùng rồi cấp theo lô cho app server — tốn nhiều đĩa và khoá hơn cấp dải số.</span></div>
  <div class="kv"><span class="k">Occupancy Load Factor (hệ số đầy kho, p = K / S)</span><span class="v">Tỉ lệ phần trăm không gian mã đã bị chiếm; quyết định trực tiếp xác suất trùng lần đầu và số lần thử trung bình <code>1 / (1 - p)</code>.</span></div>
  <div class="kv"><span class="k">Feistel Bijection + Cycle-Walking (hoán vị Feistel + đi vòng)</span><span class="v">Phép xáo khối thuận nghịch có khoá bí mật, lặp lại cho tới khi rơi vào miền mục tiêu (như <code>58^7</code>), cho 0% trùng mà không đoán được.</span></div>
  <div class="kv"><span class="k">Sequential Enumeration (dò quét tuần tự)</span><span class="v">Tấn công tăng/giảm mã từng đơn vị để cào sạch link ẩn ("unlisted") hoặc trừ hai ID tính chính xác sản lượng đối thủ.</span></div>
  <div class="kv"><span class="k">Bloom Filter (bộ lọc Bloom)</span><span class="v">Mảng bit xác suất kiểm tra phần tử thuộc tập hợp mà không bao giờ báo sót (0% âm giả), tốn ~9,59 bit/phần tử ở mức 1% dương giả.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Chốt 7 ký tự Base58 (<code>2,21 nghìn tỉ</code>) hoặc Base62 (<code>3,52 nghìn tỉ</code>):</strong> Base62 6 ký tự đã đầy 10,6% ở mốc 6 tỉ link, còn Snowflake (11 ký tự) và UUIDv7 (22 ký tự) quá dài cho URL ngắn. Base58 loại luôn lỗi đọc nhầm <code>0/O/I/l</code> trên slide và tem QR.</li>
  <li><strong>Cấp dải ID trước triệt tiêu nút cổ chai điều phối:</strong> Thuê khối 1.000–10.000 ID từ PostgreSQL bền vững (không dùng Redis <code>INCRBY</code> làm nguồn duy nhất) kèm nạp gối đầu ở 80% giảm ~1.000× tải SQL; server crash chỉ để lại khoảng trống vô hại với 0% trùng.</li>
  <li><strong>Băm / CSPRNG bắt buộc dùng <code>INSERT ... ON CONFLICT DO NOTHING</code>:</strong> Bỏ <code>SELECT</code> trước <code>INSERT</code> (tiết kiệm tới ~47% vòng mạng và loại race TOCTOU), không gộp trùng toàn cục bằng <code>SHA-256(url)</code> giữa các chủ sở hữu khác nhau, và không đặt Bloom Filter trên đường ghi của <code>62^7</code> (trùng chỉ 0,17% vs 6,7 GiB RAM).</li>
  <li><strong>Base62 tuần tự là lỗ hổng thật:</strong> Kẻ xấu chỉ cần 2 request là tính ra chính xác sản lượng link mỗi ngày và 10 dòng code là cào sạch các link tài liệu nội bộ không đặt mật khẩu.</li>
  <li><strong>Kết hợp Cấp dải ID + Hoán vị Feistel 42-bit (HMAC-SHA256) + Đi vòng:</strong> Cho 0% trùng bằng toán học, tốc độ ~65k–109k mã/giây/nhân CPU, mã Base58/Base62 dài cố định không đoán được, và bảng điều phối chỉ đúng 100 byte.</li>
  <li><strong>Mã ngắn không thay thế đăng nhập:</strong> 7 ký tự (~41 bit entropy) tuyệt đối không đủ bảo vệ dữ liệu mật — trang đích vẫn phải kiểm tra phân quyền. Sang <a href="/courses/system-design/learn?lessonSlug=sysd-4-3-doc-nhanh">Bài 4.3</a>: phục vụ 38.580 lượt chuyển hướng/giây siêu nhanh với Edge Worker, xử lý link nóng và cache âm cho 404.</li>
</ul>

<a class="link-card" href="https://github.com/donnemartin/system-design-primer" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">System Design Primer — Thiết kế rút gọn link &amp; sinh khoá</span><span class="lc-sub">Tài liệu mã nguồn mở kinh điển so sánh Base62, băm cắt ngắn và dịch vụ sinh khoá sẵn (KGS).</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/explicit-locking.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức PostgreSQL — Khoá tường minh &amp; khoá dòng</span><span class="lc-sub">Hiểu cách <code>UPDATE ... RETURNING</code> và <code>ON CONFLICT</code> tuần tự hoá an toàn việc thuê dải ID và chèn duy nhất khi nhiều server ghi cùng lúc.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức PostgreSQL — INSERT ON CONFLICT &amp; chỉ mục B-tree</span><span class="lc-sub">Tra cứu cú pháp upsert nguyên tử, ràng buộc UNIQUE và phân vùng băm theo mã ngắn.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Tài liệu API chính thức Node.js — node:crypto &amp; node:sqlite</span><span class="lc-sub">Tài liệu cho bộ sinh ngẫu nhiên mật mã (<code>randomInt</code>, <code>randomBytes</code>), <code>createHmac</code> (dùng trong Feistel 42-bit) và SQLite dựng sẵn.</span></span>
</a>
<a class="link-card" href="https://www.rfc-editor.org/rfc/rfc9562" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">RFC 9562 — Chuẩn định danh UUIDv7</span><span class="lc-sub">Đặc tả IETF về cấu trúc UUIDv7 128-bit — giúp phân biệt rõ vì sao nó tối ưu cho khoá chính CSDL (Bài 3.5) nhưng vượt quá giới hạn 7 ký tự của URL ngắn.</span></span>
</a>
</div>
`,
    },
    {
      title: "4.3 — Serving redirects fast: cache, edge and hot links|||4.3 — Chuyển hướng nhanh: cache, biên và link nóng",
      slug: "sysd-4-3-doc-nhanh",
      type: "LESSON",
      isFreePreview: true,
      description: "Thiết kế đường đọc chuyển hướng GET /{code} đạt SLO toàn cầu p95 < 25 ms: so sánh Origin với Cloudflare Worker + KV + ctx.waitUntil bằng số đo thật, xử lý hot key khi link lan truyền kèm Kill-Switch 451 Active Purge, và chặn tấn công xuyên thủng bằng kiểm cú pháp, Negative Cache tách vùng và Bloom Filter.",
      content: `
${G04_3}
<div class="ml-en">
<span class="eyebrow">Chapter 4 · Lesson 4.3 · Case study: URL shortener at scale</span>
<h2>Serving redirects fast: edge workers, viral hot links and negative caching</h2>
<p class="lead">In <a href="/courses/system-design/learn?lessonSlug=sysd-4-1-yeu-cau-uoc-luong">Lesson 4.1</a>, we sized <strong>LinkScale</strong> (<code>go.labflow.edu.vn</code>) at <strong>10 billion redirects/month</strong> (<strong>38,580 reads/s peak</strong>) with a strict read SLO of <strong>p95 &lt; 25 ms</strong> and <strong>p99 &lt; 60 ms</strong>, and in <a href="/courses/system-design/learn?lessonSlug=sysd-4-2-sinh-ma">Lesson 4.2</a> we built a collision-free 7-character Base58 code generator. Now comes the hot path that carries <strong>99% of all traffic</strong>: <code>GET /{code}</code>. By the end of this lesson, you will measure why a single Singapore origin with fast Redis still fails a global p95 SLO by <strong>10×</strong>, see how <strong>Cloudflare Workers + KV + <code>ctx.waitUntil()</code></strong> serve redirects from the edge without losing clicks, survive a <strong>120,000 req/s viral hot link</strong> while purging edge caches for a phishing link (<code>451</code>) in ~1 second without trusting eventually-consistent KV, and prove on SQLite why a naive shared negative cache makes random bot scans hit your database <em>harder</em> than having no defense at all — and how <strong>syntax checks + split negative LRU + a Bloom Filter</strong> drop junk DB queries by over <strong>99%</strong>.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/api-design/learn?lessonSlug=api-11-2-chuyen-huong">API &amp; System Design — 11.3 Interview: URL shortener (2)</a> (measuring 301 vs 302 in Chromium and why synchronous <code>UPDATE clicks</code> stalls PostgreSQL), <a href="/courses/redis/learn?lessonSlug=rd-6-3-giam-dap">Redis — 6.3 Stampede</a> (general cache stampede locks and penetration basics), and <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-8-1-cdn">Networking for Developers — 8.1 How CDNs work</a> (PoP, edge, and origin concepts). This lesson skips those foundations and focuses on multi-tier redirect latency, edge worker execution, viral hot-link invalidation, and memory-bounded penetration defense.</p></div>

<h3>1. Four-tier redirect architecture &amp; why fast Redis still misses a global SLO</h3>

<p>Many engineers hear "read-heavy 100:1" and immediately draw one box labeled "Redis" in front of PostgreSQL, confident that a 1 ms cache lookup solves latency. That intuition breaks down the moment your users click links outside the city where your VPS or cloud region sits.</p>

<p><strong>Everyday analogy:</strong> Imagine a nationwide metro network where every station has an information booth right at the ticket gate (an <strong>Edge PoP</strong> — Point of Presence). When a commuter asks "Which platform does train <code>xK9mP2v</code> depart from?", the local clerk glances at a laminated sheet on the counter and answers in two seconds. Now imagine deleting all station booths and forcing commuters in Hanoi, London, and New York to fly to a single headquarters office in Singapore just to ask the same one-line question. Even if the Singapore headquarters answers in 0.2 milliseconds, the round-trip flight dominates the entire experience.</p>

<p>Light in fiber-optic cable travels roughly 200,000 km/s (about two-thirds of its speed in vacuum), plus router hops and TCP/TLS handshakes. A user in Hanoi talking to a Singapore origin pays ~38 ms round-trip time (RTT); a user in Frankfurt pays ~165 ms; a user in Virginia or California pays ~215 ms. To hit <strong>p95 &lt; 25 ms</strong> globally, the HTTP <code>302</code> response cannot wait for a transoceanic trip — it must be assembled at the network edge close to the user, backed by a disciplined four-tier read hierarchy:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">L0 — Edge PoP</span><span class="lz-v"><strong>Cloudflare Worker + Cache API / KV</strong> running in hundreds of cities worldwide. Typical RTT 8–15 ms, absorbs viral spikes and syntax-invalid junk before packets ever cross an ocean.</span></div>
  <div class="lz-layer"><span class="lz-k">L1 — App RAM</span><span class="lz-v"><strong>In-process Bounded LRU</strong> inside each Express/Node.js server (~0.1–0.2 ms, TTL 5–15 s). Shields Redis Cluster from single-key hot-shard meltdowns when edge caches miss or expire.</span></div>
  <div class="lz-layer"><span class="lz-k">L2 — Shared Redis</span><span class="lz-v"><strong>Redis Cluster</strong> (16,384 hash slots, ~1–2 ms on LAN, TTL 1–24 h). Stores the active working set plus separated short-TTL negative markers so origin misses rarely reach disk.</span></div>
  <div class="lz-layer"><span class="lz-k">L3 — Origin DB</span><span class="lz-v"><strong>PostgreSQL Read Replicas</strong> (~5–8 ms B-tree primary-key lookup on <code>links</code> / <code>custom_aliases</code>). Source of truth for cold tail links, newly minted codes, and legal blocks (<code>451</code>).</span></div>
</div>

<p>Trace how a single <strong>cache-miss read</strong> walks <em>inward</em> from the edge to the database — and fills each cache layer on the way back out (in Section 3, you will see why an emergency kill-switch must travel in the exact <em>reverse</em> direction):</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Read 1 · Edge (L0)</span><span class="lz-t">PoP Cache API → miss</span><span class="lz-d">User hits nearest PoP (TTL 30–60 s). On miss, Worker checks Edge KV or forwards to Origin.</span></div>
  <div class="lz-step"><span class="lz-k">Read 2 · App (L1)</span><span class="lz-t">App RAM LRU → miss</span><span class="lz-d">Origin Node.js checks in-process LRU (TTL 5–15 s). On miss, queries Redis L2.</span></div>
  <div class="lz-step"><span class="lz-k">Read 3 · Redis (L2)</span><span class="lz-t">Redis Cluster → miss</span><span class="lz-d">Shared cluster checks <code>pos:{code}</code> (TTL 1–24 h). On miss, falls back to PG Read Replica.</span></div>
  <div class="lz-step"><span class="lz-k">Read 4 · PG (L3)</span><span class="lz-t">Source of truth → refill</span><span class="lz-d">PostgreSQL returns the row; the response refills L2 (1 h) → L1 (5 s) → Edge (30–60 s) on the way back out.</span></div>
</div>

<p>Let us put real numbers behind that stack. Demo 1 (<code>chay/sysd-4-3-doc-nhanh/01-edge-vs-origin-do-tre-chi-phi.mjs</code>) replays <strong>40,000 redirect requests</strong> across four geographic regions (45% Vietnam, 15% Southeast Asia, 20% Europe, 20% US) over a skewed Zipf-like catalog of 5,000 links, and checks every architecture against Lesson 4.1&#39;s read SLO (<code>p95 &lt; 25 ms</code>, <code>p99 &lt; 60 ms</code>) plus a reference monthly cost model for <strong>10 billion redirects/month</strong>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-4-3-doc-nhanh/01-edge-vs-origin-do-tre-chi-phi.mjs (core latency &amp; tier simulation)</span>
const REGIONS = [
  { name: &#39;VN (HN/HCM)&#39;,  share: 0.45, edgeRttMs: 12, originRttMs: 38,  pops: 2 },
  { name: &#39;SEA (SG/MY)&#39;,  share: 0.15, edgeRttMs: 8,  originRttMs: 14,  pops: 1 },
  { name: &#39;EU (FRA/LON)&#39;, share: 0.20, edgeRttMs: 14, originRttMs: 165, pops: 2 },
  { name: &#39;US (IAD/SJC)&#39;, share: 0.20, edgeRttMs: 15, originRttMs: 215, pops: 3 },
];

<span class="tok-comment">// Inside runScenario(): Edge Worker with Cache API + KV (warm vs cold) + sync vs waitUntil click</span>
lat = jitter(ev.region.edgeRttMs) + jitter(LAT_EDGE_WORK_MS);
if (pCache.get(key, ev.tSec)) {
  edgeHits++;
} else if (kvCache.get(key, ev.tSec)) {
  edgeHits++;
  lat += jitter(2.5);                  <span class="tok-comment">// KV hot read inside the local PoP</span>
  pCache.set(key, ev.tSec + EDGE_TTL_SEC);
} else {
  kvColdHits++;
  lat += jitter(LAT_KV_COLD_MS);       <span class="tok-comment">// KV cold fetch from regional/central store</span>
  kvCache.set(key, ev.tSec + 1800);
  pCache.set(key, ev.tSec + EDGE_TTL_SEC);
}
if (mode === &#39;edge-kv-sync-click&#39;) {
  lat += jitter(LAT_SYNC_CLICK_MS);    <span class="tok-comment">// Trap: awaiting analytics before returning 302</span>
}</code></pre>

<div class="out">=== DEMO 1: EDGE WORKER VS ORIGIN — DO TRE (SLO BAI 4.1) &amp; LUU LUONG VE ORIGIN ===
Gia dinh: 40,000 req | 5,000 link | 8 PoP | EDGE_TTL=60s | Dinh muc tieu=38,580 req/s
SLO duong doc (tu Bai 4.1): p95 &lt; 25 ms, p99 &lt; 60 ms

Kien truc                           | p50(ms) | p95(ms) | p99(ms) | EdgeHit | Ve Origin(req/s) | DB(req/s) | Dat SLO?
------------------------------------+---------+---------+---------+---------+------------------+-----------+---------
1. Origin SG + PG (0 cache)         |    48.7 |   244.0 |   260.5 |    0.0% |           38,580 |    38,580 | KHONG
2. Origin SG + Redis L2             |    44.7 |   239.0 |   256.0 |    0.0% |           38,580 |     5,067 | KHONG
3a. Edge Worker (await click)       |    35.0 |    50.3 |    53.3 |   71.4% |                0 |         0 | KHONG
3b. Edge (waitUntil + KV nguoi)     |    16.5 |    31.6 |    34.1 |   71.4% |                0 |         0 | KHONG
3c. Edge (waitUntil + KV am)        |    15.8 |    21.6 |    30.5 |   96.7% |                0 |         0 | DAT
4. Lai 3 tang (Edge+L1+L2+PG)       |    17.8 |   224.4 |   253.1 |   51.2% |           18,822 |     5,085 | KHONG

=== UOC LUONG CHI PHI THAM KHAO CHO 10 TI LUOT DOC / THANG (4,191 GiB ~ 4.50 TB thap phan) ===
(Don gia gia dinh: Worker=$0.3/1M req, KV read=$0.5/1M, Cloud Egress=$0.09/GiB — thay bang bang gia hien hanh)
- Origin-only Cloud Egress (450 B/req):       $377/thang (chua gom tien may chu/Redis)
- Edge Worker (10B req) + KV am (335.0M cold): $3168/thang (Worker $3000 + KV cold $168)
- Lai 3 tang (Origin chi nhan 48.8% tai):    Egress Origin giam con 2,045 GiB ($184/thang) + phi CDN/Worker

Thoi gian chay mo phong tren may soan: 142.3 ms</div>

<p>Measured on the authoring machine (macOS arm64, Node 26.8.1 — simulation runtime will vary slightly on your machine, while the modeled percentiles and hit rates are deterministic). Read four concrete lessons straight out of that table:</p>

<ol>
  <li><strong>Adding Redis at a single origin barely moves global p95:</strong> Moving from Row 1 (PG only) to Row 2 (Redis L2 in Singapore) slashes peak database load by <strong>7.6×</strong> (<code>38,580 → 5,067 req/s</code>), yet global p95 drops only from <code>244.0 ms</code> to <code>239.0 ms</code>. You cannot optimize away the Pacific and Indian Oceans with a faster cache in Singapore.</li>
  <li><strong>Synchronous click logging ruins an Edge Worker:</strong> Compare Row <code>3a (await click)</code> with Row <code>3b (waitUntil + cold KV)</code> — both start with the exact same 71.4% cold-KV hit rate, differing only in whether click logging blocks the <code>302</code>. Simply awaiting an 18 ms analytics write before returning <code>302</code> doubles p50 (<code>16.5 → 35.0 ms</code>) and pushes p95 to <code>50.3 ms</code> — blowing past the 25 ms SLO by more than 2×!</li>
  <li><strong>Warm Edge KV + <code>waitUntil</code> is the only single-origin-free path that passes the global SLO:</strong> When KV edge replicas are still cold — Row <code>3b (waitUntil + cold KV)</code>, first 10 minutes — 28.6% KV cold misses leave p95 at <code>31.6 ms</code>. Once KV warms up to steady-state 96.7% edge hit in Row <code>3c (waitUntil + warm KV)</code>, latency lands at <strong>p50 15.8 ms · p95 21.6 ms · p99 30.5 ms → PASS</strong>, with <strong>0 req/s</strong> hitting Origin!</li>
  <li><strong>Look at the cost and tail trade-off honestly:</strong> Row 4 (Hybrid 3-tier: Edge Cache TTL 60s + Origin L1/L2/PG) cuts median latency to <code>17.8 ms</code> and trims Origin traffic by more than half (<code>38,580 → 18,822 req/s</code>), but its p95 stays at <code>224.4 ms</code> because long-tail links missed at EU/US PoPs still fly back to Singapore. Meanwhile, running a Worker on every single one of 10 billion monthly reads (Row 3c) costs an estimated <code>~$3,168/month</code> under the reference rates above (replace with your vendor&#39;s current pricing). That is why real systems choose by scale and budget, not dogma:</li>
</ol>

<table>
  <thead>
    <tr>
      <th>Architecture</th>
      <th>Global p95</th>
      <th>Origin load</th>
      <th>Data freshness</th>
      <th>When to pick it</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Origin + Redis L2 (1 region)</strong></td>
      <td>Slow outside region (~240 ms EU/US)</td>
      <td>100% of clicks</td>
      <td>Instant (strong on write)</td>
      <td>Small/regional apps (like a campus tool or single VPS) under ~1,000 req/s.</td>
    </tr>
    <tr>
      <td><strong>Hybrid Edge Cache (TTL 60s) + L1/L2/PG</strong></td>
      <td>Fast for hot links (p50 ~18 ms); slow for cold tail</td>
      <td>Reduced 50–85% on hot traffic</td>
      <td>Up to 60 s lag unless actively purged</td>
      <td>Mid-scale platforms where 80%+ traffic hits popular campaign links and budget matters.</td>
    </tr>
    <tr>
      <td><strong>Cloudflare Worker + KV + <code>waitUntil</code></strong></td>
      <td><strong>&lt; 25 ms worldwide</strong> (once warm)</td>
      <td>Near zero on reads</td>
      <td>Eventually consistent (≥60 s, can be longer on KV writes)</td>
      <td>Global LinkScale tier (&gt;10,000 req/s) where strict global p95 SLO justifies per-million Worker fees.</td>
    </tr>
    <tr>
      <td><strong>Multi-region Origin + Edge</strong></td>
      <td><strong>&lt; 25 ms worldwide</strong> (even on misses)</td>
      <td>Split across 3+ regions</td>
      <td>Strong per region, async cross-region replication</td>
      <td>Massive enterprise shorteners that also need low-latency cold misses and regional data residency.</td>
    </tr>
  </tbody>
</table>

<h3>2. Redirecting at the edge with Cloudflare Workers: Cache API, KV &amp; <code>ctx.waitUntil</code></h3>

<p>Wait — in <a href="/courses/system-design/learn?lessonSlug=sysd-4-1-yeu-cau-uoc-luong">Lesson 4.1</a> we saw that caching a <code>301</code> inside the user&#39;s browser blinds your click analytics. Why does caching a redirect inside a <strong>Cloudflare Worker</strong> NOT lose clicks?</p>

<p>Because the browser still sends every single <code>GET /xK9mP2v</code> request to Cloudflare&#39;s nearest PoP (since the Worker responds with <code>302 Found</code> + <code>Cache-Control: no-store</code> toward the browser!). Inside the PoP, the Worker runs lightweight JavaScript in under 1–2 ms: it looks up the destination URL in the PoP&#39;s local <code>caches.default</code> or global KV store, immediately hands back the <code>302</code> response to the user, and uses <strong><code>ctx.waitUntil()</code></strong> to keep the isolate alive for a few extra milliseconds <em>after</em> the response is sent so it can ship the click event asynchronously to your analytics queue (<a href="/courses/system-design/learn?lessonSlug=sysd-4-4-thong-ke-chong-lam-dung">Lesson 4.4</a>).</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Normalize &amp; validate</span><span class="lz-d">Strip query strings from the cache key (blocks cache-busting DDoS), then check syntax in RAM using separate gates: strict Lesson 4.2 Base58 (<code>/^[1-9A-HJ-NP-Za-km-z]{7}$/</code>, excluding <code>0, O, I, l</code>) and a separate custom-alias regex if custom aliases are enabled. Reject junk like <code>/wp-login.php</code> with <code>404</code> immediately.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Local PoP Cache API</span><span class="lz-d">Check <code>caches.default.match(cacheKey)</code> inside the same city PoP (~1 ms). Hot links hit here 99%+ of the time with zero KV charges.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Edge KV lookup</span><span class="lz-d">On Cache API miss, call <code>env.LINKS_KV.get(code, { cacheTtl: 60 })</code>. Cache the JSON record (<code>url</code>, <code>status</code>, <code>expiresAt</code>) back into <code>caches.default</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Origin fallback</span><span class="lz-d">If KV returns <code>null</code> (brand-new link not yet propagated), fetch from Origin (L1 → L2 → PG) with a short timeout; on 5xx/timeout, serve the stale cached record (<code>stale-if-error</code>) or return <code>503</code> (<code>no-store</code>) — never turn an origin error into a cached <code>404</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">302 + waitUntil click</span><span class="lz-d">Return <code>302</code> (<code>Cache-Control: no-store</code> to browser) immediately, while <code>ctx.waitUntil()</code> enqueues <code>{ code, country, ts, uaHash }</code> without adding 1 ms to user latency.</span></div>
</div>

<p>Here is what that production Cloudflare Worker looks like in TypeScript. Notice two deliberate safety details: (1) Base58 auto-generated codes from Lesson 4.2 and optional custom aliases use <strong>separate regex gates</strong> so Base58 stays strict (rejecting <code>0, O, I, l, _, -</code>), and (2) origin <code>5xx</code> or network timeouts either fall back to a stale cached record (<code>stale-if-error</code>) or return <code>503</code> (<code>no-store</code>) — <code>missing_404</code> is assigned <em>only</em> when Origin explicitly answers HTTP <code>404</code>. <em>(Note: this snippet does not run locally in the lesson because it requires a Cloudflare Workers runtime and KV binding; the equivalent multi-tier cache, KV cold/warm, and async <code>waitUntil</code> latency behavior ran live in Demo 1 above.)</em></p>

<pre><code class="language-typescript"><span class="tok-comment">// worker/redirect-edge.ts (illustrative Cloudflare Worker — requires Workers + KV runtime)</span>
interface LinkRecord {
  url: string;
  status: &#39;active&#39; | &#39;expired_410&#39; | &#39;blocked_451&#39; | &#39;missing_404&#39;;
  expiresAt?: number;
  freshUntil?: number; <span class="tok-comment">// Soft TTL inside Cache API so expired entries remain usable for stale-if-error</span>
}

<span class="tok-comment">// Separate syntax gates: strict Lesson 4.2 Base58 (no 0, O, I, l) vs optional custom aliases</span>
const BASE58_CODE = /^[1-9A-HJ-NP-Za-km-z]{7}$/;
const CUSTOM_ALIAS = /^[a-z0-9][a-z0-9_-]{2,31}$/;
const isValidCode = (code: string) =&gt; BASE58_CODE.test(code) || CUSTOM_ALIAS.test(code);

export default {
  async fetch(request: Request, env: any, ctx: any): Promise&lt;Response&gt; {
    if (request.method !== &#39;GET&#39; &amp;&amp; request.method !== &#39;HEAD&#39;) {
      return new Response(&#39;Method Not Allowed&#39;, { status: 405 });
    }
    const reqUrl = new URL(request.url);
    const code = reqUrl.pathname.slice(1);

    <span class="tok-comment">// Layer 0: cheap syntax gate in RAM — blocks scanners before touching Cache/KV/Origin</span>
    if (!isValidCode(code)) {
      return new Response(&#39;Not Found&#39;, { status: 404, headers: { &#39;Cache-Control&#39;: &#39;no-store&#39; } });
    }

    <span class="tok-comment">// Normalized cache key: ignore arbitrary ?utm=... or ?rand=... query strings!</span>
    const cache = (caches as any).default;
    const cacheKey = new Request(&#96;https://edge-cache.internal/code/&#36;{code}&#96;);
    let record: LinkRecord | null = null;
    let staleRecord: LinkRecord | null = null;

    const cachedRes = await cache.match(cacheKey);
    if (cachedRes) {
      const cached: LinkRecord = await cachedRes.json();
      if (cached.freshUntil &amp;&amp; Date.now() &lt; cached.freshUntil) {
        record = cached; <span class="tok-comment">// Fresh PoP cache hit</span>
      } else {
        staleRecord = cached; <span class="tok-comment">// Soft-expired: keep as stale-if-error fallback while refreshing</span>
      }
    }

    if (!record) {
      <span class="tok-comment">// Miss or soft-expired PoP cache -&gt; read Edge KV (minimum cacheTtl is 60s)</span>
      record = await env.LINKS_KV.get(code, { type: &#39;json&#39;, cacheTtl: 60 });

      if (!record) {
        <span class="tok-comment">// Brand-new link or genuine 404 -&gt; fallback to Origin API with strict timeout</span>
        try {
          const originRes = await fetch(&#96;https://origin.labflow.edu.vn/internal/resolve/&#36;{code}&#96;, {
            headers: { &#39;X-Internal-Token&#39;: env.ORIGIN_TOKEN },
            signal: AbortSignal.timeout(1500),
          });
          if (originRes.ok) {
            record = await originRes.json();
          } else if (originRes.status === 404) {
            <span class="tok-comment">// ONLY assign missing_404 when Origin explicitly confirms HTTP 404</span>
            record = { url: &#39;&#39;, status: &#39;missing_404&#39; };
          } else if (originRes.status &gt;= 500) {
            throw new Error(&#96;Origin HTTP &#36;{originRes.status}&#96;);
          }
        } catch {
          <span class="tok-comment">// Origin 5xx or timeout: serve stale cached link if available; NEVER cache as 404!</span>
          if (staleRecord &amp;&amp; staleRecord.status !== &#39;missing_404&#39;) {
            record = staleRecord;
          } else {
            return new Response(&#39;Service Unavailable&#39;, {
              status: 503,
              headers: { &#39;Cache-Control&#39;: &#39;no-store&#39; },
            });
          }
        }
      }

      if (record &amp;&amp; record !== staleRecord) {
        <span class="tok-comment">// Short fresh TTL for 404 (30s) vs active/451 (60s); retain stale copy up to 1h for 5xx fallback</span>
        const freshTtl = record.status === &#39;missing_404&#39; ? 30 : 60;
        const maxCacheAge = record.status === &#39;missing_404&#39; ? 30 : 3600;
        const toStore: LinkRecord = { ...record, freshUntil: Date.now() + freshTtl * 1000 };
        ctx.waitUntil(
          cache.put(
            cacheKey,
            new Response(JSON.stringify(toStore), {
              headers: { &#39;Content-Type&#39;: &#39;application/json&#39;, &#39;Cache-Control&#39;: &#96;max-age=&#36;{maxCacheAge}&#96; },
            })
          )
        );
      }
    }

    if (!record) return new Response(&#39;Service Unavailable&#39;, { status: 503, headers: { &#39;Cache-Control&#39;: &#39;no-store&#39; } });
    if (record.status === &#39;missing_404&#39;) return new Response(&#39;Not Found&#39;, { status: 404, headers: { &#39;Cache-Control&#39;: &#39;no-store&#39; } });
    if (record.status === &#39;blocked_451&#39;) return new Response(&#39;Blocked for safety&#39;, { status: 451 });
    if (record.status === &#39;expired_410&#39; || (record.expiresAt &amp;&amp; Date.now() &gt; record.expiresAt)) {
      return new Response(&#39;Link expired&#39;, { status: 410 });
    }

    <span class="tok-comment">// Async click telemetry: zero ms added to the 302 response (pipeline details in Lesson 4.4)</span>
    ctx.waitUntil(
      env.CLICK_QUEUE.send({
        code,
        ts: Date.now(),
        country: (request as any).cf?.country ?? &#39;XX&#39;,
      })
    );

    return new Response(null, {
      status: 302,
      headers: {
        Location: record.url,
        &#39;Cache-Control&#39;: &#39;no-store&#39;, <span class="tok-comment">// Browser must NOT cache 302; Edge already cached the lookup</span>
      },
    });
  },
};</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — awaiting analytics inside the redirect handler, or assuming Edge KV is strongly consistent.</strong> First, as Demo 1 Row <code>3a (await click)</code> proved, putting <code>await fetch(analyticsUrl)</code> before <code>return Response(302)</code> adds full network latency to every user click and turns an analytics outage into a total redirect outage; always push telemetry into <code>ctx.waitUntil()</code> (or an edge log stream) with swallowed errors. Second, Cloudflare KV replicates writes asynchronously: when you create, edit, or block a link, another city&#39;s PoP may still read the old KV value for <strong>60 seconds or more</strong> (KV caches each value at a PoP for <code>cacheTtl</code>: 60 s by default, 30 s at the minimum). That is why newly created links fall back to Origin on a KV miss, and why emergency <code>451</code> kill-switches <strong>cannot</strong> rely on KV (Section 3).</p></div>

<div class="note-ct"><strong>Real connection to cuongthai.com:</strong> Today <code>cuongthai.com</code> runs behind Cloudflare (DNS + proxy) → nginx → Docker Compose on one 6 GB RAM VPS (Next.js, Express + TypeScript, PostgreSQL, Redis). Two real constraints from operating it show why edge design matters: (1) Cloudflare cuts off any origin request that hangs past <strong>125 s by default</strong> with HTTP <code>524</code>, so if a redirect origin stalls on a saturated PostgreSQL pool, users see Cloudflare timeouts; (2) on <strong>18/08/2026</strong>, a wrong Dockerfile (Alpine/musl vs glibc Prisma engine) caused the backend to crash-loop with <strong>502 for ~7 minutes</strong> — on a read-heavy redirect tier, serving stale cached edge records (<code>stale-if-error</code>, as wired in the Worker above) keeps existing short links alive even while the origin VPS is down! Conversely, on <strong>02/07/2026</strong> a broken build returned <code>404</code> on <code>/api/v1/gifs</code>: if you cache <code>404</code> responses aggressively at the edge without purging, broken-deploy 404s linger even after you roll back.</div>

<h3>3. Viral hot links: surviving 120,000 req/s on one code &amp; the 451 kill-switch</h3>

<p>In <a href="/courses/system-design/learn?lessonSlug=sysd-3-2-cache">Lesson 3.2</a>, we introduced hot keys and <strong>single-flight</strong> (collapsing concurrent misses for the same key on one server into a single upstream lookup and sharing the result with every waiting request). Now let us apply them to the nastiest event a URL shortener faces: <strong>a single viral link</strong>. Suppose FPTU posts one short link <code>go.labflow.edu.vn/fpt-concert-26</code> during a livestream or flash giveaway, and suddenly <strong>102,000 req/s (85% of a 120,000 req/s spike)</strong> hammer that exact code.</p>

<p><strong>Everyday analogy:</strong> Picture a milk-tea shop with <strong>six identical barista stations</strong> (a 6-shard Redis Cluster). On normal days, orders are spread evenly across all six stations. Today, a TikTok promotion offers a 1,000 VND cup of one specific drink that is only prepared at Station #2. Every single customer queues in front of Station #2 until it collapses, while Stations #0, #1, #3, #4, and #5 stand nearly empty. Adding a seventh or eighth barista station does nothing because the recipe routing rule still sends that one drink to Station #2!</p>

<p>In Redis Cluster, keys are mapped deterministically via <strong><code>CRC16(key) mod 16384</code></strong> into 16,384 hash slots. Even if you pay for 6 (or 60!) Redis shards, <code>link:fpt-concert-26</code> hashes to <strong>one exact slot</strong> on <strong>one exact shard</strong>. Worse still, once you add Edge PoP and L1 RAM caches to absorb that 102,000 req/s spike, a second nightmare appears: <strong>what if that viral link turns out to be a phishing page and you must kill it with HTTP <code>451</code> right now?</strong></p>

<p>Demo 2 (<code>chay/sysd-4-3-doc-nhanh/02-link-nong-lan-truyen-va-kill-switch.mjs</code>) backs a 10,000-link catalog with real <code>node:sqlite</code>, computes real Redis <code>CRC16-CCITT % 16384</code> slot placement for <code>link:fpt-concert-26</code> across 6 shards (Part A), and then fires an emergency <strong>Kill-Switch <code>451</code></strong> at <code>t = 10.0s</code> to measure how many victims keep getting redirected to the phishing site under three invalidation strategies (Part B):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-4-3-doc-nhanh/02-link-nong-lan-truyen-va-kill-switch.mjs (CRC16 shard + Kill-Switch)</span>
function crc16(str) {
  let crc = 0;
  for (let i = 0; i &lt; str.length; i++) {
    crc ^= str.charCodeAt(i) &lt;&lt; 8;
    for (let j = 0; j &lt; 8; j++) {
      crc = (crc &amp; 0x8000) ? ((crc &lt;&lt; 1) ^ 0x1021) &amp; 0xffff : (crc &lt;&lt; 1) &amp; 0xffff;
    }
  }
  return crc;
}

<span class="tok-comment">// Inside simulateKillSwitch() when t &gt;= 10.0s:</span>
blockLinkStmt.run(&#39;fpt-concert-26&#39;);
if (strategy === &#39;active-purge-all&#39;) {
  l2Cache = { status: &#39;blocked_451&#39;, exp: t + 3600 };           <span class="tok-comment">// Overwrite L2 (no bare DEL!)</span>
  for (const n of l1Cache) { n.status = &#39;blocked_451&#39;; n.exp = t + L1_TTL_SEC; } <span class="tok-comment">// Pub/Sub L1</span>
  for (const p of popCache) { p.exp = Math.min(p.exp, t + EDGE_PURGE_SEC); }     <span class="tok-comment">// Modeled 0.5s URL purge assumption</span>
}</code></pre>

<div class="out">=== DEMO 2 — PHAN A: LINK NONG LAN TRUYEN (/fpt-concert-26) ===
Tong tai dinh: 120,000 req/s | Hot link chiem 85% (102,000 req/s)
Vi tri Redis Cluster (16,384 slot): key "link:fpt-concert-26" -&gt; slot 5933 -&gt; Manh #2 / 6 manh (tran 80,000 ops/s)

Kien truc                             | Manh Redis nong nhat | % Tran | Manh nhan | Ghi chu van hanh
--------------------------------------+----------------------+--------+-----------+--------------------------------------
1. Redis Cluster thuan (6 manh)       |        105,000 ops/s | 131.3% |     3,000 | QUA TAI 1 MANH! (5 manh kia nhan)
2. Key Salting (x6 ban sao, 4 manh)   |         37,000 ops/s |  46.3% |     3,000 | Khi sua/xoa phai ghi x6 khoa
3. L1 RAM (8 node, TTL 5s, SF)        |          3,002 ops/s |   3.8% |     3,000 | Hot key ve Redis: 1.6 ops/s
4. Edge (12 PoP, TTL 30s) + L1 + L2   |            600 ops/s |   0.8% |       600 | Moi PoP ganh ~8,500 req/s; Origin 0.40/s

=== DEMO 2 — PHAN B: KILL-SWITCH KHAN CAP (HTTP 451) KHI LINK NONG BI PHISHING ===
Ngat link luc t=10.0s trong SQLite | EDGE_TTL=30s | L1_TTL=5s | Gia dinh Purge URL=0.5s | Do 30s tiep theo (60,000 req mau)

Chien luoc vo hieu hoa                  | Luot dinh doc (mau) | Ti le | Sach sau | Ngoai suy @ hotRps
----------------------------------------+---------------------+-------+----------+-------------------
1. Chi cho TTL tu het (khong purge)     |               60000 | 100.0% |    30.0s |         3,060,000
2. Chi DEL Redis L2 (quen Edge &amp; L1)    |               27540 | 45.9% |    27.5s |         1,404,540
3. Active Purge (L2 451 + PubSub + CDN) |                 916 |  1.5% |     0.5s |            46,716

Thoi gian chay SQLite + mo phong Kill-Switch: 6.6 ms</div>

<p><em>Important note on Part B&#39;s <code>0.5 s</code> figure:</em> in Demo 2, <code>EDGE_PURGE_SEC = 0.5</code> is a <strong>modeled input assumption</strong> (reflecting Cloudflare&#39;s published global single-URL purge latency target), <strong>not</strong> an empirically measured network latency; the simulation measures the <em>impact</em> of that assumption (cutting toxic redirects from <code>45.9%</code> down to <code>1.5%</code>) compared against waiting for TTL or deleting L2 alone. Two more engineering discoveries jump off that output:</p>

<ul>
  <li><strong>Key Salting has an uneven hash distribution (Balls-into-Bins effect):</strong> Think of tossing 6 marbles blindly into 6 buckets — rarely does each bucket end up with exactly 1 marble; some stay empty while others catch 2 or 3. Notice Row 2 in Part A: even when you clone <code>link:fpt-concert-26#0</code> through <code>#5</code> across 6 keys, CRC16 drops those 6 copies onto only <strong>4 of the 6 shards</strong>, so the busiest shard still takes <code>37,000 ops/s</code> (two copies collided on the same shard) rather than an idealized <code>20,000 ops/s</code> — and every update or block must update all 6 salted keys. In contrast, <strong>L1 RAM with 5-second TTL + Single-Flight</strong> drops hot-key Redis traffic from <code>102,000 ops/s</code> down to <strong><code>1.6 ops/s</code></strong> (8 nodes ÷ 5s), and adding <strong>12 Edge PoPs</strong> spreads the spike to <code>~8,500 req/s</code> per PoP while Origin sees only <strong><code>0.40 req/s</code></strong> for that viral link!</li>
  <li><strong>"Cascade Stale Re-hydration" in Part B Row 1</strong> <em>(a descriptive label coined in this lesson — not a standard industry term — to help picture the bug)</em>: Why did Strategy 1 ("wait for TTL") STILL serve <strong>100.0% toxic redirects</strong> across the entire 30-second window even though <code>EDGE_TTL = 30s</code> and <code>L1_TTL = 5s</code>? Because when a PoP expired at <code>t = 12s</code>, it walked inward to L1, L1 expired and walked inward to <strong>L2 Redis</strong> — which still held the 1-hour TTL <code>active</code> record and happily re-fed the poisoned record back out into L1 and Edge for another 30 seconds! Without touching L2, your real worst-case staleness is <strong><code>TTL(L2) + TTL(L1) + TTL(Edge)</code></strong> (over an hour!), NOT 30 seconds.</li>
</ul>

<p>Notice how the two flows run in <strong>exact opposite directions</strong> across the 4 tiers:</p>

<table>
  <thead>
    <tr>
      <th>Flow</th>
      <th>Direction across tiers</th>
      <th>Why the order matters</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Read miss (Section 1)</strong></td>
      <td><code>L0 Edge PoP → L1 App RAM → L2 Redis → L3 PG</code></td>
      <td>Misses walk inward to the source of truth, then refill caches on the way back out.</td>
    </tr>
    <tr>
      <td><strong>Kill-Switch <code>451</code> (reverse!)</strong></td>
      <td><code>L3 PG → L2 Redis → L1 App RAM → L0 Edge PoP</code></td>
      <td>Update inner sources <em>before</em> purging outer caches so no outer miss can pull stale data back out.</td>
    </tr>
  </tbody>
</table>

<p>The correct Kill-Switch flow coordinates all cache layers strictly from source of truth outward — and avoids a subtle edge trap with Cloudflare KV:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1 · PG + L2</span><span class="lz-t">Commit DB + L2 Tombstone</span><span class="lz-d"><code>UPDATE links SET status=&#39;blocked_451&#39;, version=version+1</code> in PostgreSQL, then <strong>overwrite</strong> L2 Redis with a <code>451</code> <strong>tombstone</strong> (a small cache marker record saying "this link is blocked" so lookups stop at cache instead of falling through — NEVER bare <code>DEL</code> on a hot key, or you trigger a DB stampede!).</span></div>
  <div class="lz-step"><span class="lz-k">Step 2 · L1 RAM</span><span class="lz-t">Pub/Sub L1 Invalidation</span><span class="lz-d">Publish <code>{ code, status: &#39;blocked_451&#39;, version }</code> over Redis Pub/Sub (or Streams) so every App Server updates/evicts its L1 RAM within ~50 ms.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3 · Edge L0</span><span class="lz-t">Consistent Block Check + Cache Purge</span><span class="lz-d"><strong>Do NOT use Edge KV as the urgent kill-switch path:</strong> KV is eventually consistent (<strong>60 s or more</strong> of global lag), so purging Cache API while KV still holds <code>active</code> causes Workers on miss to re-read <code>active</code> from KV and re-populate Cache API (edge re-hydration!). Instead, record urgent blocks on a strongly consistent path (Worker checks a <strong>Durable Object</strong> or Origin blocklist on miss, or enforces a short-TTL <code>451</code> override with monotonic <code>version</code>), call <strong>Cloudflare Purge API</strong> by URL/<code>Cache-Tag</code> (the <strong>&lt;1 s</strong> promise applies strictly to Cache API purge), and update KV asynchronously for steady state (knowing KV can stay stale ≥60 s).</span></div>
  <div class="lz-step"><span class="lz-k">Step 4 · Verify</span><span class="lz-t">Verify from outside</span><span class="lz-d">Synthetic check fetches <code>GET /fpt-concert-26</code> through the public CDN hostname and confirms HTTP <code>451</code> before closing the incident ticket.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — running <code>redis.del("link:code")</code> to block a phishing link and assuming it is dead.</strong> As Demo 2 Part B Row 2 proved, deleting only Redis L2 still lets <strong>45.9%</strong> of traffic (~1.4 million clicks at viral peak!) keep flowing to the phishing page for nearly 30 seconds because Edge PoPs and L1 RAM caches were never notified. Worse, a bare <code>DEL</code> on a hot key causes every app node whose L1 expires next to miss Redis simultaneously and hammer PostgreSQL. Always write a <code>451</code> tombstone into L2 first, then fan out L1 Pub/Sub and Edge Purge.</p></div>

<h3>4. Negative caching for missing links, LRU pollution &amp; Bloom Filters</h3>

<p>Now flip the problem upside down. What if nobody clicks a viral link — instead, an attacker (or a broken marketing QR code printed on 50,000 flyers) floods <code>go.labflow.edu.vn</code> with requests for <strong>short codes that do not exist</strong>?</p>

<p><strong>Everyday analogy:</strong> Imagine a security guard at an apartment tower gate (your cache layer) holding a small whiteboard that fits 200 resident names (your bounded LRU cache). If 500 delivery drivers keep asking for the same typo room <code>#999Z</code>, the guard jots <code>#999Z = does not exist</code> on one line of the whiteboard (<strong>Negative Cache</strong>) and stops bothering the building manager (PostgreSQL). Now imagine 30,000 pranksters walking up, each inventing a <em>different</em> fake room number (<code>#A101</code>, <code>#B202</code>, <code>#C303</code>…). If the guard keeps writing every fake room onto the <strong>same</strong> 200-line resident whiteboard, within seconds every real VIP resident gets erased from the board! Now every real resident also has to bother the building manager (<strong>LRU Eviction Flooding</strong>). What the guard really needs is a three-gate filter: (0) reject obviously malformed room numbers immediately, (1) keep a super-compact compressed checklist of all real rooms (<strong>Bloom Filter</strong>) that says "definitely NOT in this building" in microseconds, and (2) keep a tiny <em>separate</em> sticky note for repeated bad rooms so junk can never erase real residents.</p>

<p>How does a <strong>Bloom Filter</strong> (Burton Bloom, 1970) pack millions of short codes into a few megabytes of RAM? It allocates a bit array of <code>m</code> bits (all initially <code>0</code>) and uses <code>k</code> independent hash functions:</p>

<ul>
  <li><strong>On link creation (<code>add(code)</code>):</strong> hash <code>code</code> with all <code>k</code> functions and flip those <code>k</code> bit positions to <code>1</code>.</li>
  <li><strong>On redirect lookup (<code>mightContain(code)</code>):</strong> check the same <code>k</code> bit positions. If <strong>even one bit is <code>0</code></strong>, the code is <strong>100% guaranteed NOT in the database</strong> (<strong>zero false negatives</strong>) — return <code>404</code> immediately from RAM! If all <code>k</code> bits are <code>1</code>, the code <em>probably</em> exists (small <strong>false positive rate</strong> <code>p</code>, e.g. 1% or 0.1%), so only those few false positives continue to cache/DB.</li>
  <li><strong>Optimal sizing math:</strong> for <code>n</code> live links and target false positive rate <code>p</code>, optimal bits per link is <code>m / n = -ln(p) / (ln 2)^2</code> and optimal hash count is <code>k = (m / n) × ln 2</code>. At <code>p = 1%</code>, each link costs just <strong>9.59 bits (~1.2 bytes)</strong> with <code>k = 7</code> hashes!</li>
</ul>

<p>Let us prove this live on <code>node:sqlite</code>. Demo 3 (<code>chay/sysd-4-3-doc-nhanh/03-cache-am-va-bloom-filter.mjs</code>) builds a real <code>Uint8Array</code> Bloom Filter using FNV-1a double hashing and a 2,000-slot Bounded LRU over 10,000 live links, then attacks it with <strong>both</strong> failure modes: Scenario 1 (300 repeated typo/QR codes) and Scenario 2 (30,000 unique random scanner codes mixed with 20,000 real user clicks):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-4-3-doc-nhanh/03-cache-am-va-bloom-filter.mjs (Bloom Filter + 3-layer defense)</span>
class BloomFilter {
  constructor(expectedItems, targetFpr) {
    this.m = Math.ceil((-expectedItems * Math.log(targetFpr)) / (Math.LN2 * Math.LN2));
    this.k = Math.max(1, Math.round((this.m / expectedItems) * Math.LN2));
    this.bits = new Uint8Array(Math.ceil(this.m / 8));
  }
  _hashes(str) {
    const h1 = fnv1a32(str, 0x811c9dc5);
    const h2 = fnv1a32(str, 0x9e3779b1) | 1; <span class="tok-comment">// odd stride covers the entire bit array</span>
    return [h1, h2];
  }
  add(str) {
    const [h1, h2] = this._hashes(str);
    for (let i = 0; i &lt; this.k; i++) {
      const bitIdx = ((h1 + Math.imul(i, h2)) &gt;&gt;&gt; 0) % this.m;
      this.bits[bitIdx &gt;&gt;&gt; 3] |= 1 &lt;&lt; (bitIdx &amp; 7);
    }
  }
  mightContain(str) {
    const [h1, h2] = this._hashes(str);
    for (let i = 0; i &lt; this.k; i++) {
      const bitIdx = ((h1 + Math.imul(i, h2)) &gt;&gt;&gt; 0) % this.m;
      if ((this.bits[bitIdx &gt;&gt;&gt; 3] &amp; (1 &lt;&lt; (bitIdx &amp; 7))) === 0) return false;
    }
    return true;
  }
}</code></pre>

<div class="out">=== DEMO 3: CACHE AM, O NHIEM LRU &amp; BLOOM FILTER CHONG XUYEN THUNG ===
Kho DB: 10,000 link song | LRU suc chua: 2,000 muc | Bloom Filter (FPR=1.00%): m=95,851 bit (11.7 KB), k=7 ham bam, sai am=0

--- KICH BAN 1: LOI IN QR / BOT LAP LAI 300 MA RAC (20,000 that + 30,000 rac) ---
Chien luoc                             | GoodHit | DB(that) | DB(rac) | NegHit | BloomChan | EvictLRU |  Thoi gian
---------------------------------------+---------+----------+---------+--------+-----------+----------+-----------
1. Khong phong thu (chi Positive LRU)  |   83.8% |     3234 |   30000 |      0 |         0 |     2734 |   23.8 ms
2. Negative Cache CHUNG LRU (Bay!)     |   77.3% |     4540 |     300 |  29700 |         0 |     4340 |   12.7 ms
3. Kiem cu phap + Negative LRU tach    |   83.8% |     3234 |     300 |  29700 |         0 |     2734 |   15.2 ms
4. Cu phap + Bloom + Negative LRU tach |   83.8% |     3234 |       4 |    385 |     29611 |     2734 |   14.5 ms

--- KICH BAN 2: BOT QUET NGAU NHIEN 30,000 MA KHAC NHAU (20,000 that + 30,000 rac) ---
Chien luoc                             | GoodHit | DB(that) | DB(rac) | Cuphap | BloomChan | EvictLRU |  Thoi gian
---------------------------------------+---------+----------+---------+--------+-----------+----------+-----------
1. Khong phong thu (chi Positive LRU)  |   83.1% |     3381 |   30000 |      0 |         0 |     2881 |   23.6 ms
2. Negative Cache CHUNG LRU (Bay!)     |   39.5% |    12097 |   27946 |      0 |         0 |    39543 |   63.4 ms
3. Kiem cu phap + Negative LRU tach    |   83.1% |     3381 |   25404 |   4596 |         0 |     2881 |   30.4 ms
4. Cu phap + Bloom + Negative LRU tach |   83.1% |     3381 |     229 |   4596 |     25175 |     2881 |   13.2 ms

=== PHAN C: UOC LUONG RAM BLOOM FILTER THEO SO LUONG LINK (CONG THUC BLOOM 1970) ===
So link song      | FPR 1% (9.59 bit/link, k=7) | FPR 0.1% (14.38 bit/link, k=10) | Dat o dau phu hop?
------------------+-----------------------------+---------------------------------+--------------------------------------------------
10 trieu link     |                    11.4 MiB |                        17.1 MiB | Vua RAM 1 app server / Redis nho
100 trieu link    |                   114.3 MiB |                       171.4 MiB | Dat o Origin App/Redis; khong vua Worker (128 MB)
1 ti link         |                    1.12 GiB |                        1.67 GiB | Dat o tang Redis/Origin (qua tran Worker 128 MB)
6 ti link (5nam)  |                    6.70 GiB |                       10.04 GiB | Chi dat o Origin/Redis shard, KHONG o Edge</div>

<p>Stare at <strong>Scenario 2, Row 2</strong> — that is one of the most important numbers in this entire course:</p>

<ul>
  <li><strong>Naive shared negative cache made the outage WORSE than doing nothing!</strong> Under a 30,000-code random scan, putting <code>__404__</code> into the same LRU as real links triggered <strong>39,543 evictions</strong>, crashing real-user cache hit rate from <strong>83.1% down to 39.5%</strong>! Real-user DB queries jumped <strong>~3.6×</strong> (<code>3,381 → 12,097</code>), pushing total DB load to <strong>40,043 queries</strong> (20% <em>higher</em> than zero defense&#39;s <code>33,381</code>!) and nearly tripling execution time (<code>23.6 → 63.4 ms</code>).</li>
  <li><strong>Three-layer defense crushes both scenarios:</strong> Adding the strict Lesson 4.2 Base58 syntax gate (<code>/^[1-9A-HJ-NP-Za-km-z]{7}$/</code> — blocks 4,596 junk paths like <code>/wp-login.php</code> and <code>/0000000</code>; custom aliases use a separate regex if enabled), an <strong>11.7 KB Bloom Filter</strong> (0 false negatives across all 10,000 live codes, blocks 25,175 valid-looking fake codes), and a small <strong>separated negative LRU</strong> keeps real-user hit rate intact at <strong>83.1%</strong> while cutting junk DB queries from <code>30,000</code> down to <strong><code>229</code> (-99.2%)</strong> — matching the theoretical ~1% false positive rate (<code>229 / 25,404 = 0.90%</code>) and finishing in <code>13.2 ms</code>.</li>
  <li><strong>Where does the Bloom Filter physically live at 6 billion links?</strong> Look at Part C: 6 billion links at 1% FPR takes <strong>6.70 GiB of RAM</strong> (matching our Lesson 4.2 sizing). Each Cloudflare Worker isolate has a hard <strong>128 MB memory limit</strong>, so even a 100-million-link Bloom Filter (<code>114.3 MiB</code> at 1% FPR, plus JS runtime overhead) <strong>does not fit</strong> inside a Worker — let alone a 6.70 GiB filter! Split responsibilities by tier: <strong>Edge Worker</strong> enforces syntax validation, short-TTL negative caching in Cache API, and IP/ASN 404 rate limiting; <strong>Origin / Redis</strong> hosts the full Bloom Filter as the final shield before PostgreSQL.</li>
  <li><strong>How multiple stateless app nodes share and sync the Bloom Filter:</strong> Demo 3 runs in one Node.js process, but production runs dozens of app servers — keeping a separate 6.70 GiB copy in every node&#39;s RAM wastes memory and drifts out of sync on writes. In practice, teams either host the filter centrally/sharded in <strong>Redis via RedisBloom</strong> (<code>BF.ADD</code> before returning <code>201 Created</code>, <code>BF.EXISTS</code> on cache miss — at the cost of <strong>one extra LAN network RTT</strong> of ~0.5–1.5 ms per miss), or (for smaller filters) <strong>batch-rebuild snapshots from PostgreSQL</strong> and load them into nodes alongside a tiny recent-writes bypass window. Also watch capacity: once live links exceed the planned <code>n</code>, the bit array saturates and the <strong>false positive rate climbs rapidly</strong>, requiring a scheduled rebuild to a larger size (or RedisBloom&#39;s auto-scaling Scalable Bloom Filter).</li>
  <li><strong>Two more operational caveats:</strong> (1) Standard Bloom Filters <strong>cannot delete</strong> an item (clearing a bit could break other codes sharing that bit). That is fine for expired/deleted URLs (<code>410</code>) because they stay tombstoned anyway — rebuild periodically or use a <em>Counting Bloom Filter</em> / <em>Cuckoo Filter</em> if you must reclaim bits. (2) Always run <code>BF.ADD</code> (or update your recent-writes bypass) <strong>before</strong> returning <code>201 Created</code>, otherwise a fast click in the first second could suffer a false <code>404</code>!</li>
</ul>

<p>Below is the matching Origin Express/TypeScript + <code>ioredis</code> 5 handler showing split L1 positive/negative caches, separate Base58/alias gates, Redis Cluster <strong>hash-tagged keys</strong> (<code>pos:{code}</code> and <code>neg:{code}</code> — wrapping <code>{code}</code> in braces forces Redis Cluster&#39;s <code>CRC16</code> to hash both keys into the <em>exact same slot</em> so <code>MGET</code> does not fail with <code>CROSSSLOT</code>; alternatively, send two separate pipelined <code>GET</code> commands), single-flight coalescing, and Pub/Sub listener for <code>451</code> kill-switches. <em>(Note: this snippet does not run in the lesson because the authoring sandbox blocks local 127.0.0.1 sockets to Redis; the exact split-LRU, Bloom Filter, and Pub/Sub kill-switch logic ran live in Demos 2 and 3 above.)</em></p>

<pre><code class="language-typescript"><span class="tok-comment">// origin/redirect-service.ts (illustrative Express + ioredis 5 — requires running Redis + PG)</span>
import Redis from &#39;ioredis&#39;;

const redis = new Redis(process.env.REDIS_URL!);
const sub = redis.duplicate();
const inflight = new Map&lt;string, Promise&lt;ResolvedLink&gt;&gt;();

<span class="tok-comment">// Same explicit dual-gate as Edge Worker: strict Lesson 4.2 Base58 vs optional custom aliases</span>
const BASE58_CODE = /^[1-9A-HJ-NP-Za-km-z]{7}$/;
const CUSTOM_ALIAS = /^[a-z0-9][a-z0-9_-]{2,31}$/;
const isValidCode = (code: string) =&gt; BASE58_CODE.test(code) || CUSTOM_ALIAS.test(code);

<span class="tok-comment">// Separate bounded L1 maps so 404 scans can NEVER evict hot real links</span>
const posL1 = new BoundedLru&lt;ResolvedLink&gt;(20_000, 5_000);  <span class="tok-comment">// 5s TTL for active/451</span>
const negL1 = new BoundedLru&lt;boolean&gt;(5_000, 30_000);       <span class="tok-comment">// 30s TTL for 404 sentinels</span>

sub.subscribe(&#39;links:invalidate&#39;);
sub.on(&#39;message&#39;, (_channel, raw) =&gt; {
  const { code, status, targetUrl } = JSON.parse(raw);
  negL1.delete(code);
  if (status === &#39;blocked_451&#39;) posL1.set(code, { status: &#39;blocked_451&#39;, targetUrl: &#39;&#39; });
  else posL1.delete(code);
});

export async function resolveRedirect(code: string): Promise&lt;ResolvedLink&gt; {
  if (!isValidCode(code)) return { status: &#39;missing_404&#39;, targetUrl: &#39;&#39; };

  const hitPos = posL1.get(code);
  if (hitPos) return hitPos;
  if (negL1.get(code)) return { status: &#39;missing_404&#39;, targetUrl: &#39;&#39; };

  <span class="tok-comment">// Origin/RedisBloom shield (~6.7 GiB for 6B links; 1 LAN RTT if hosted in RedisBloom)</span>
  if (!(await originBloom.mightContain(code))) return { status: &#39;missing_404&#39;, targetUrl: &#39;&#39; };

  <span class="tok-comment">// Single-flight coalescing prevents duplicate Redis/PG bursts per app node</span>
  const pending = inflight.get(code);
  if (pending) return pending;

  const work = (async (): Promise&lt;ResolvedLink&gt; =&gt; {
    <span class="tok-comment">// Hash tag {code} pins pos:{code} &amp; neg:{code} to the same Redis Cluster slot (avoids CROSSSLOT)</span>
    const [posRaw, negRaw] = await redis.mget(&#96;pos:{&#36;{code}}&#96;, &#96;neg:{&#36;{code}}&#96;);
    if (posRaw) {
      const parsed = JSON.parse(posRaw) as ResolvedLink;
      posL1.set(code, parsed);
      return parsed;
    }
    if (negRaw) {
      negL1.set(code, true);
      return { status: &#39;missing_404&#39;, targetUrl: &#39;&#39; };
    }

    const row = await queryPostgresReadReplica(code);
    if (!row) {
      await redis.set(&#96;neg:{&#36;{code}}&#96;, &#39;1&#39;, &#39;EX&#39;, 30); <span class="tok-comment">// Short TTL + separate prefix, same hash slot</span>
      negL1.set(code, true);
      return { status: &#39;missing_404&#39;, targetUrl: &#39;&#39; };
    }
    await redis.set(&#96;pos:{&#36;{code}}&#96;, JSON.stringify(row), &#39;EX&#39;, 3600);
    posL1.set(code, row);
    return row;
  })().finally(() =&gt; inflight.delete(code));

  inflight.set(code, work);
  return work;
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — caching 404s for an hour, or forgetting to clear the negative key when an alias is created.</strong> Suppose an event organizer tests <code>go.labflow.edu.vn/hackathon26</code> in their browser five minutes <em>before</em> creating that custom alias. That premature click plants <code>neg:{hackathon26}</code> in Redis and Edge Cache. If your negative TTL is 1 hour — or if <code>POST /v1/links</code> forgets to run <code>redis.del("neg:{" + code + "}")</code> and purge Edge — the freshly created link keeps returning <code>404</code> to real attendees! Keep negative TTL short (30–60s) AND explicitly delete the negative key on every successful create.</p></div>

<h3>5. What if…? &amp; How attackers abuse the redirect path</h3>

<p>Fast redirect layers are prime targets for availability attacks and cache tricks. Walk through four high-stakes "what if" failure modes before you ship:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">What if an attacker appends random query strings (<code>/fpt-concert-26?r=849201</code>)?</div><div class="lz-nsub"><strong>Attack — Query-String Cache Busting:</strong> By default, many CDNs include the full query string in the cache key. Every random <code>?r=...</code> becomes an Edge cache miss, bypassing your CDN and slamming your Origin with 100% of the DDoS flood! <strong>Fix:</strong> In the Worker/CDN rule, normalize the cache key to <code>pathname</code> only (discard query parameters when looking up the code; only forward allowlisted UTM params if your product requires it). See <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-8-2-cache-dung">Networking 8.2 — Cache keys and purging</a> and future <a href="/courses/ddos-protection">DDoS Protection</a>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">What if Redis L2 goes completely dark during peak traffic?</div><div class="lz-nsub"><strong>Failure — L2 Blackout:</strong> Edge PoP Cache (60s) and App L1 RAM (5–15s) absorb the first wave so users do not feel an instant crash. Configure a <strong>circuit breaker</strong> and short Redis command timeout (e.g., 50–100 ms) so app servers fail fast instead of hanging until Cloudflare throws <code>524</code>, then shed cold tail traffic (or serve <code>stale-if-error</code>) rather than letting 38,000 req/s crush PostgreSQL&#39;s connection pool.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">What if an attacker warms a clean viral link, then edits it to a phishing site?</div><div class="lz-nsub"><strong>Attack — Cache-Warming Bait-and-Switch:</strong> An attacker registers a clean destination, drives viral clicks to warm every PoP, then calls <code>PATCH /v1/links/{code}</code> to swap the target to a fake bank login. <strong>Fix:</strong> Lock or re-scan destination domain changes on high-click links (<a href="/courses/system-design/learn?lessonSlug=sysd-4-4-thong-ke-chong-lam-dung">Lesson 4.4</a>) and make every <code>PATCH</code> and <code>451</code> block flow through the same 3-tier Active Purge pipeline from Section 3.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">What if a dev script accidentally calls "Purge Everything" on the production CDN zone?</div><div class="lz-nsub"><strong>Operational Disaster (cf. cuongthai.com&#39;s 10/10/2026 prod-credential lesson):</strong> Purging the entire CDN zone during peak hours turns a 96% Edge hit rate into 0% in one second, hitting Origin with a sudden <strong>25× traffic cliff</strong>. <strong>Fix:</strong> Never issue global "Purge Everything" tokens to CI/dev laptops; scope purge tokens strictly to single-URL/Cache-Tag purges, and separate staging and production Cloudflare zones completely.</div></div></div>
</div>

<h3>6. How real engineering teams run redirect tiers</h3>

<p>When you join a backend or platform team running a high-traffic redirect or edge-cached service, the day-to-day engineering discipline looks very different from a whiteboard diagram:</p>

<ul>
  <li><strong>Strict Data Plane vs Control Plane isolation:</strong> The redirect hostname (<code>go.labflow.edu.vn</code>) carries zero session cookies, zero auth middleware, and zero heavy ORM imports. Even if the dashboard API (<code>api.labflow.edu.vn</code>) goes down for a database migration, <code>GET /{code}</code> keeps running at 99.99% availability from Edge and Read Replicas.</li>
  <li><strong>Never blend Positive and Negative hit rates on one dashboard:</strong> Teams track <code>edge_pos_hit_rate</code>, <code>origin_pos_hit_rate</code>, and <code>http_404_ratio</code> on separate graphs. A sudden jump in <code>http_404_ratio</code> with flat <code>edge_pos_hit_rate</code> instantly reveals a scanner attack — whereas a blended "cache hit rate" hides the fire until PostgreSQL CPU hits 100% (see <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-8-3-cache">Debugging 8.3 — Stale state across browser, CDN, and Redis</a>).</li>
  <li><strong>Scale in stages — do not deploy 4 tiers on Day 1:</strong> For a solo project or VPS like <code>cuongthai.com</code> (&lt; 500 req/s), Cloudflare proxy + nginx (with <code>proxy_cache_lock</code> — see <a href="/courses/nginx/learn?lessonSlug=nginx-5-4-con-giam-dap">Nginx 5.4</a>) + Express + one Redis instance is fast, cheap, and easy to debug. Add L1 LRU when one viral link threatens a Redis shard; add Edge Worker + KV only when global p95 SLO or cross-region traffic demands it; add a Bloom Filter only when random 404 penetration actually hits your database.</li>
  <li><strong>Load-test and rehearse the 451 kill-switch before launch:</strong> Before major campaigns, teams replay hot-key spikes and 404 floods in staging with k6 (covered in <a href="/courses/performance-load-testing">Performance &amp; Load Testing</a>) and time the exact end-to-end seconds from clicking "Block 451" to seeing <code>451</code> from public PoPs, documenting every trade-off in an <strong>ADR</strong> (<em>Architecture Decision Record</em> — a short 1-page note recording context, options, and why a design choice was made; see <a href="/courses/system-design/learn?lessonSlug=sysd-12-2-adr">Lesson 12.2</a>).</li>
</ul>

<h3>7. What interviewers will ask</h3>

<ol>
  <li><strong>Intern / Fresher:</strong> <em>"If you put Cloudflare in front of a URL shortener to serve redirects faster, won&#39;t you lose click counts just like HTTP 301?"</em>
    <ul>
      <li><strong>Strong short answer:</strong> No, if you run a Cloudflare Worker that caches the <em>lookup record</em> at the edge while still returning <code>302 Found</code> + <code>Cache-Control: no-store</code> to the browser. Every browser click still hits the nearest PoP, and the Worker ships the click event asynchronously via <code>ctx.waitUntil()</code> without adding latency to the <code>302</code>.</li>
      <li><strong>Follow-up "why":</strong> <em>"What happens if the analytics queue is slow — could <code>waitUntil()</code> still drop clicks?"</em> Yes: edge runtimes cap background task duration, so analytics is best-effort/eventually consistent (batching or resilient edge queues handle retries, covered in Lesson 4.4), which is an acceptable trade-off to protect the 99.99% redirect path.</li>
      <li><strong>Common mistake:</strong> Confusing browser caching (<code>301</code>) with server/edge lookup caching, or putting <code>await fetch(analytics)</code> before returning the <code>302</code>.</li>
    </ul>
  </li>
  <li><strong>Junior (1–2 years):</strong> <em>"One short link goes viral at 100,000 req/s. Your 6-shard Redis Cluster shows 99.9% cache hit rate, yet redirects are timing out. Why, and how do you fix it?"</em>
    <ul>
      <li><strong>Strong short answer:</strong> Redis Cluster hashes <code>link:{code}</code> via <code>CRC16 % 16384</code> to one slot on one shard, so 100% of that viral link&#39;s reads overload a single shard while the other five sit idle. Fix it by adding a short-TTL L1 Bounded LRU (+ Single-Flight) in app server RAM and/or caching the lookup at Edge PoPs so the hot shard drops from ~100k ops/s to a handful of refreshes per second.</li>
      <li><strong>Follow-up "why":</strong> <em>"Why not just add 6 more Redis shards, or use Key Salting?"</em> Adding more shards does not split one hash slot. Key Salting spreads reads across shards (though unevenly due to hashing, as Demo 2 showed), but multiplies writes/deletes by <code>K</code> and still hits Redis over the network on every click, whereas L1/Edge serves from local RAM/PoP.</li>
      <li><strong>Common mistake:</strong> Saying "add more Redis shards" or "increase Redis TTL" (TTL is not the problem when hit rate is already 99.9%).</li>
    </ul>
  </li>
  <li><strong>Mid-level (2–3 years):</strong> <em>"You added Negative Caching to Redis to stop a 404 bot scan, and your database got even slower. Explain why and redesign it."</em>
    <ul>
      <li><strong>Strong short answer:</strong> If the bot generates unique random codes on every request, negative cache hit rate is ~0%, and storing every <code>__404__</code> inside the same LRU pool evicts hot real links (<strong>LRU Eviction Flooding</strong>, dropping good hit rate from 83% to 39% in Demo 3). Redesign with three layers: strict syntax validation first, a separate small-cap negative cache (short TTL 30–60s, cleared on <code>POST</code> create), and a Bloom Filter in Origin/Redis (plus Edge IP/ASN 404 rate limiting).</li>
      <li><strong>Follow-up "why":</strong> <em>"Why not load the 6-billion-link Bloom Filter directly inside the Cloudflare Worker?"</em> Each Worker isolate is capped at <strong>128 MB of RAM</strong> — even a 100-million-link Bloom Filter (114.3 MiB) does not fit, let alone 6.70 GiB for 6 billion links. Keep syntax checks and 404 rate limits at the edge, and host the full Bloom Filter in Origin/Redis (e.g., RedisBloom).</li>
      <li><strong>Common mistake:</strong> Forgetting that Bloom Filters cannot delete keys natively and forgetting to update the Bloom Filter / clear <code>neg:{code}</code> when a new alias is created.</li>
    </ul>
  </li>
  <li><strong>Senior (3+ years):</strong> <em>"Trust &amp; Safety flags a link currently getting 80,000 clicks/s as bank phishing. Walk through your 451 kill-switch across Edge, L1, and L2 without causing a DB stampede."</em>
    <ul>
      <li><strong>Strong short answer:</strong> Update PostgreSQL to <code>status = &#39;blocked_451&#39;</code> (bump <code>version</code>), then <strong>overwrite</strong> L2 Redis with a <code>451</code> tombstone (never bare <code>DEL</code>, which triggers a stampede), publish a Pub/Sub invalidation to update L1 RAM across all app nodes in ~50 ms, record the block in a strongly consistent edge revocation path (a <strong>Durable Object</strong> or Origin blocklist checked on cache miss — do <strong>not</strong> rely on Edge KV for urgent blocks because KV is eventually consistent for <strong>up to 60 s or more</strong> and would re-hydrate Cache API with the old <code>active</code> record right after purge!), call Cloudflare Purge API by URL/<code>Cache-Tag</code> (Cache API purges globally in ~0.5–1 s), update KV asynchronously for steady state, and run an external synthetic check verifying HTTP <code>451</code>.</li>
      <li><strong>Follow-up "why":</strong> <em>"What if a Pub/Sub message is lost during a rolling deploy?"</em> Short L1 TTL (5–15 s) acts as a bounded safety net, or use Redis Streams / Outbox relay (<a href="/courses/system-design/learn?lessonSlug=sysd-3-2-cache">Lesson 3.2</a>) plus reconnect cache-clear hooks.</li>
      <li><strong>Common mistake:</strong> Deleting Edge cache first while L2 Redis still holds a 1-hour <code>active</code> record, OR purging Cache API while trusting eventually-consistent Edge KV (a lag of up to 60 s or more) — both cause stale data to re-hydrate right back into Edge!</li>
    </ul>
  </li>
</ol>

<h3>Run all 3 demos step by step on your machine</h3>

<p>All three demos use built-in Node.js modules only (<code>node:sqlite</code>, <code>node:perf_hooks</code>) — zero external packages, zero network sockets, works identically on macOS, Linux, and Windows. If you are on Node 22 LTS older than 22.13, pass <code>--experimental-sqlite</code> before the filename (Node 22.13+, 23.4+, and 26.8.1 need no flag):</p>

<pre><code class="language-bash"><span class="tok-comment"># 1) Edge Worker vs Origin latency (p50/p95/p99), SLO check &amp; monthly cost model</span>
node chay/sysd-4-3-doc-nhanh/01-edge-vs-origin-do-tre-chi-phi.mjs

<span class="tok-comment"># 2) Viral hot link CRC16 shard distribution &amp; emergency 451 Kill-Switch simulation</span>
node chay/sysd-4-3-doc-nhanh/02-link-nong-lan-truyen-va-kill-switch.mjs

<span class="tok-comment"># 3) Negative cache LRU pollution vs 3-layer defense (Syntax + Bloom Filter + Split Negative LRU)</span>
node chay/sysd-4-3-doc-nhanh/03-cache-am-va-bloom-filter.mjs</code></pre>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li><strong>Tune Edge TTL &amp; double monthly traffic (Demo 1):</strong> Run <code>EDGE_TTL_SEC=300 MONTHLY_READS_B=20 node chay/sysd-4-3-doc-nhanh/01-edge-vs-origin-do-tre-chi-phi.mjs</code>. Observe how Hybrid 3-tier Edge Hit rises from <code>51.2%</code> to <code>66.4%</code> (cutting peak Origin load to <code>12,981 req/s</code>), yet global p95 still stays above <code>210 ms</code> — and record the new estimated Worker + KV monthly bill at 20 billion reads.</li>
  <li><strong>Push the viral spike harder &amp; double Edge TTL (Demo 2):</strong> Run <code>PEAK_RPS=180000 HOT_SHARE=0.90 EDGE_TTL_SEC=60 L1_TTL_SEC=5 node chay/sysd-4-3-doc-nhanh/02-link-nong-lan-truyen-va-kill-switch.mjs</code>. Verify that Redis Cluster single-shard load crosses <code>200%</code> of capacity, while Strategy 2 (L2-only <code>DEL</code>) jumps from <code>45.9%</code> to over <code>70%</code> toxic redirects — whereas Active Purge (under the modeled <code>0.5 s</code> global URL purge assumption) holds steady at <code>1.5%</code> even after doubling Edge TTL.</li>
  <li><strong>Tighten Bloom Filter accuracy under heavier scan flood (Demo 3):</strong> Run <code>LIVE_LINKS=20000 BLOOM_FPR=0.001 ATTACK_REQS=50000 node chay/sysd-4-3-doc-nhanh/03-cache-am-va-bloom-filter.mjs</code>. Confirm that shared negative LRU collapses <code>GoodHit</code> down to <code>~30.6%</code>, while tightening <code>BLOOM_FPR</code> to <code>0.1%</code> (<code>k=10</code> hashes, <code>35.1 KB</code> RAM) drops Scenario 2 <code>DB(rac)</code> from <code>50,000</code> down to under <code>50</code> queries with <code>0</code> false negatives.</li>
  <li><strong>Apply to your LabFlow AI project doc:</strong> Add a half-page "Read Path &amp; Kill-Switch" section to your LabFlow design doc covering: (a) whether LabFlow&#39;s short links for lab check-in QR codes need Edge Workers today or just Cloudflare proxy + nginx + Redis, (b) exact normalized cache key rule blocking query-string busting, and (c) the 4-step procedure to revoke a leaked lab QR code in under 5 seconds.</li>
</ol>
<p><strong>Done when:</strong> You have verified all three environment-override runs locally with exact output numbers (Hybrid EdgeHit <code>66.4%</code>, Strategy 2 jumping past <code>70%</code> while Active Purge holds at <code>1.5%</code> under the <code>0.5 s</code> purge assumption, Bloom 0.1% <code>DB(rac) &lt; 50</code> and <code>sai am=0</code>) and added the 3-point read-path section to your LabFlow AI design note.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Edge PoP (Point of Presence)</span><span class="v">A regional CDN data center placed close to end users so redirects finish in 10–20 ms instead of crossing oceans.</span></div>
  <div class="kv"><span class="k">Cloudflare Worker &amp; ctx.waitUntil()</span><span class="v">Lightweight JavaScript running at the network edge (128 MB RAM cap per isolate); <code>waitUntil()</code> runs background tasks after returning <code>302</code>.</span></div>
  <div class="kv"><span class="k">Hot Key / Hot Shard</span><span class="v">A single viral short code hashing via <code>CRC16 % 16384</code> to one Redis Cluster shard, overloading it even at 99.9% cache hit rate.</span></div>
  <div class="kv"><span class="k">Key Salting</span><span class="v">Cloning a hot key across <code>K</code> suffixes (<code>code#0..K-1</code>) to spread reads across shards, at the cost of <code>K×</code> writes and uneven hash spread.</span></div>
  <div class="kv"><span class="k">Cascade Stale Re-hydration (lesson term)</span><span class="v">Descriptive name used in this lesson (not a standard industry term) for when an expired outer cache (Edge/L1) refills itself with stale data from an un-updated inner store (L2 Redis or stale KV).</span></div>
  <div class="kv"><span class="k">Negative Caching</span><span class="v">Caching a short-TTL sentinel (<code>__404__</code>) for non-existent codes so repeated typo/QR lookups stop hitting the database.</span></div>
  <div class="kv"><span class="k">LRU Eviction Flooding</span><span class="v">Cache pollution where unique random 404 scans fill a shared LRU cache and evict real popular links, worsening DB load.</span></div>
  <div class="kv"><span class="k">Bloom Filter</span><span class="v">A compact probabilistic bit array (~9.6 bits/item at 1% FPR) with <strong>0% false negatives</strong> that rejects non-existent keys in RAM before touching DB.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Physics beats single-region Redis: a Singapore origin misses a global <code>p95 &lt; 25 ms</code> SLO (~239 ms) regardless of how fast Redis is — serving redirects from Edge PoPs (Worker + warm KV + <code>ctx.waitUntil()</code>) brings global latency to <code>p95 21.6 ms</code> and zero origin read load.</li>
  <li>Never <code>await</code> click analytics before returning <code>302</code>: Demo 1 proved synchronous logging doubles median latency (<code>16.5 → 35.0 ms</code>) and couples redirect availability to analytics health.</li>
  <li>A single viral link overloads one shard of a 6-shard Redis Cluster (<code>131.3%</code> in Demo 2) because <code>CRC16 % 16384</code> pins one key to one slot; L1 RAM (TTL 5s + Single-Flight) and Edge PoP caches cut hot-key Redis traffic from <code>102,000 ops/s</code> down to under <code>2 ops/s</code>.</li>
  <li>To revoke a viral phishing link (<code>451</code>), never run bare <code>DEL</code> on L2, rely on TTL, or trust eventually-consistent Edge KV (a lag of up to 60 s or more): overwrite L2 with a <code>451</code> tombstone, broadcast L1 Pub/Sub, check a strongly consistent edge revocation path (Durable Object / Origin check), and trigger Edge Cache API Purge (modeling ~0.5 s global URL purge propagation cut toxic redirects to <code>1.5%</code> in Demo 2).</li>
  <li>Never store negative <code>__404__</code> markers inside the same LRU as real links: under random scanner floods, LRU Eviction Flooding drops real hit rate from <code>83.1%</code> to <code>39.5%</code> and increases total DB load. Combine strict syntax validation + split small negative cache (TTL 30–60s, cleared on create, hash-tagged <code>neg:{code}</code> in Redis Cluster) + an Origin/RedisBloom Filter (6.70 GiB for 6B links at 1% FPR — far beyond a Worker&#39;s 128 MB isolate cap).</li>
  <li>Next up in <a href="/courses/system-design/learn?lessonSlug=sysd-4-4-thong-ke-chong-lam-dung">Lesson 4.4 — Click analytics and abuse prevention</a>, we trace where those <code>ctx.waitUntil()</code> click events land (async stream → ClickHouse) and how to block phishing URLs and rate-limit link creation.</li>
</ul>

<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">🟥</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation (Cluster, Eviction &amp; Bloom)</span><span class="lc-sub">Reference for Redis Cluster 16,384 hash slots, Pub/Sub invalidation, memory eviction policies, and probabilistic Bloom filters.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">AWS Builders&#39; Library — Caching Challenges and Strategies</span><span class="lc-sub">Production lessons from large-scale teams on multi-tier caches, hot keys, negative caching, and protecting origins during spikes.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Load Balancing &amp; Addressing Cascading Failures</span><span class="lc-sub">How to set read-path SLOs, isolate data plane from control plane, and prevent cache blackouts from taking down databases.</span></span>
</a>
<a class="link-card" href="https://github.com/donnemartin/system-design-primer" target="_blank" rel="noopener">
  <span class="lc-ico">🗺️</span>
  <span class="lc-body"><span class="lc-title">System Design Primer — CDN, Caching &amp; URL Shortener Reference</span><span class="lc-sub">Open-source architecture reference comparing push/pull CDNs, cache invalidation strategies, and read-heavy scaling patterns.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟩</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Documentation (node:sqlite &amp; perf_hooks)</span><span class="lc-sub">Reference for the built-in <code>DatabaseSync</code> and <code>performance.now()</code> APIs used to run all three demos locally with zero npm installs.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 4 · Bài 4.3 · Case study: rút gọn link ở quy mô lớn</span>
<h2>Chuyển hướng nhanh: cache đa tầng, biên Cloudflare Worker, link nóng và cache âm</h2>
<p class="lead">Ở <a href="/courses/system-design/learn?lessonSlug=sysd-4-1-yeu-cau-uoc-luong">Bài 4.1</a>, chúng ta đã định cỡ <strong>LinkScale</strong> (<code>go.labflow.edu.vn</code>) ở mức <strong>10 tỉ lượt chuyển hướng/tháng</strong> (đỉnh <strong>38.580 lượt đọc/giây</strong>) với cam kết độ trễ đường đọc (SLO) gắt gao <strong>p95 &lt; 25 ms</strong> và <strong>p99 &lt; 60 ms</strong>; còn ở <a href="/courses/system-design/learn?lessonSlug=sysd-4-2-sinh-ma">Bài 4.2</a>, chúng ta đã dựng xong bộ sinh mã ngắn 7 ký tự Base58 không trùng. Giờ tới con đường gánh <strong>99% tổng lưu lượng</strong>: <code>GET /{code}</code>. Học xong bài này, bạn sẽ tự chứng minh bằng số đo chạy thật vì sao một máy chủ gốc ở Singapore kèm Redis nhanh nhất vẫn trượt SLO toàn cầu tới <strong>10 lần</strong>, nắm cách <strong>Cloudflare Worker + KV + <code>ctx.waitUntil()</code></strong> chuyển hướng ngay tại biên mà không mất lượt click, giữ hệ thống sống sót khi một link lan truyền đạt <strong>120.000 req/s</strong> đồng thời xoá sạch cache biên cho link lừa đảo (<code>451</code>) trong ~1 giây mà không phụ thuộc vào KV nhất quán cuối cùng, và đo tận mắt trên SQLite vì sao cache âm đặt chung LRU lại khiến bot quét ngẫu nhiên đánh sập CSDL <em>nhanh hơn cả khi không phòng thủ</em> — cùng cách <strong>kiểm cú pháp + cache âm tách vùng + Bloom Filter</strong> chặn trên <strong>99%</strong> truy vấn rác.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/api-design/learn?lessonSlug=api-11-2-chuyen-huong">API &amp; System Design — 11.3 Phỏng vấn: rút gọn link (2)</a> (đo 301 vs 302 trên Chromium và lý do <code>UPDATE clicks</code> đồng bộ làm nghẽn PostgreSQL), <a href="/courses/redis/learn?lessonSlug=rd-6-3-giam-dap">Redis — 6.3 Giẫm đạp</a> (khoá chống giẫm đạp và khái niệm xuyên thủng bộ đệm), và <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-8-1-cdn">Networking for Developers — 8.1 CDN hoạt động thế nào</a> (khái niệm PoP, edge và origin). Bài này bỏ qua phần nền đó để đi thẳng vào kiến trúc chuyển hướng đa tầng, chạy mã tại biên, vô hiệu hoá link nóng khẩn cấp và phòng thủ xuyên thủng có giới hạn bộ nhớ.</p></div>

<h3>1. Kiến trúc đường đọc 4 tầng &amp; vì sao Redis nhanh mấy vẫn trượt SLO toàn cầu</h3>

<p>Nhiều bạn nghe bài toán "đọc/ghi 100:1" liền vẽ ngay một hộp "Redis" đặt trước PostgreSQL, tin rằng tra cứu mất 1 ms là đã xong bài toán tốc độ. Suy nghĩ đó sập ngay khoảnh khắc người bấm link không ngồi cùng thành phố với chiếc VPS hay trung tâm dữ liệu của bạn.</p>

<p><strong>Liên tưởng đời thường:</strong> Hãy tưởng tượng một mạng tàu điện xuyên quốc gia mà mỗi nhà ga đều có một quầy hỏi đường đặt ngay cổng soát vé (đó là <strong>Edge PoP</strong> — <em>Point of Presence</em>, điểm hiện diện ở rìa mạng gần người dùng). Khi hành khách hỏi "Chuyến <code>xK9mP2v</code> đi sân ga nào?", nhân viên quầy liếc tờ bảng ép plastic trước mặt và trả lời trong 2 giây. Giờ thử dẹp hết quầy ở từng ga và bắt khách ở Hà Nội, London hay New York phải bay sang trụ sở chính ở Singapore chỉ để hỏi đúng một câu đó. Dù trụ sở Singapore trả lời nhanh 0,2 mili-giây, thời gian bay đi bay về vẫn nuốt trọn cả hành trình.</p>

<p>Ánh sáng chạy trong cáp quang chỉ đi khoảng 200.000 km/giây (bằng khoảng hai phần ba vận tốc chân không), cộng thêm trễ bộ định tuyến và bắt tay mạng. Người dùng ở Hà Nội gọi sang máy chủ gốc (<em>origin</em>) tại Singapore tốn ~38 ms khứ hồi (<strong>RTT</strong> — <em>Round-Trip Time</em>); người dùng ở Frankfurt (Châu Âu) tốn ~165 ms; người dùng ở Mỹ tốn ~215 ms. Để đạt <strong>p95 &lt; 25 ms</strong> trên toàn cầu, phản hồi HTTP <code>302</code> không thể bay xuyên đại dương — nó phải được trả về ngay từ tầng biên gần người dùng, xếp chồng trên hệ thống đọc 4 tầng kỷ luật:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">L0 — Edge PoP (Biên)</span><span class="lz-v"><strong>Cloudflare Worker + Cache API / KV</strong> chạy tại hàng trăm thành phố khắp thế giới. RTT điển hình 8–15 ms, hấp thụ bão link lan truyền và chặn rác sai cú pháp trước khi gói tin vượt biển.</span></div>
  <div class="lz-layer"><span class="lz-k">L1 — RAM App Server</span><span class="lz-v"><strong>Bounded LRU</strong> (bộ đệm loại bỏ mục ít dùng gần nhất có trần dung lượng) nằm ngay trong RAM từng tiến trình Express/Node.js (~0,1–0,2 ms, TTL 5–15 giây). Bảo vệ Redis Cluster khỏi sập 1 mảnh khi link nóng trượt biên.</span></div>
  <div class="lz-layer"><span class="lz-k">L2 — Redis dùng chung</span><span class="lz-v"><strong>Redis Cluster</strong> (16.384 ô băm — <em>hash slot</em>, ~1–2 ms trong mạng LAN, TTL 1–24 giờ). Giữ tập link đang hoạt động và vùng đánh dấu 404 tách riêng để phần lớn yêu cầu không chạm đĩa.</span></div>
  <div class="lz-layer"><span class="lz-k">L3 — CSDL gốc</span><span class="lz-v"><strong>PostgreSQL Read Replica</strong> (bản sao chỉ đọc, ~5–8 ms tra chỉ mục B-tree trên bảng <code>links</code> / <code>custom_aliases</code>). Nguồn sự thật cuối cùng cho link cũ ít bấm, link vừa tạo và lệnh chặn pháp lý (<code>451</code>).</span></div>
</div>

<p>Hãy theo dõi đường đi của một lượt <strong>đọc trượt cache (cache miss)</strong> đi <em>từ ngoài vào trong</em> tới CSDL rồi nạp ngược các tầng cache trên đường quay ra (ở Mục 3 bạn sẽ thấy vì sao lệnh ngắt khẩn cấp phải đi theo đúng chiều <em>ngược lại</em>):</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Đọc 1 · Biên (L0)</span><span class="lz-t">PoP Cache API → trượt</span><span class="lz-d">Người dùng chạm PoP gần nhất (TTL 30–60 giây). Nếu trượt, Worker hỏi Edge KV hoặc chuyển tiếp về Origin.</span></div>
  <div class="lz-step"><span class="lz-k">Đọc 2 · App (L1)</span><span class="lz-t">RAM App LRU → trượt</span><span class="lz-d">Node.js ở Origin kiểm tra LRU trong RAM (TTL 5–15 giây). Nếu trượt, gọi tiếp Redis L2.</span></div>
  <div class="lz-step"><span class="lz-k">Đọc 3 · Redis (L2)</span><span class="lz-t">Redis Cluster → trượt</span><span class="lz-d">Cụm Redis tra <code>pos:{code}</code> (TTL 1–24 giờ). Nếu trượt, rơi xuống PostgreSQL Read Replica.</span></div>
  <div class="lz-step"><span class="lz-k">Đọc 4 · PG (L3)</span><span class="lz-t">Nguồn sự thật → nạp ngược</span><span class="lz-d">PostgreSQL trả bản ghi gốc; phản hồi đi ngược ra nạp L2 (1 giờ) → L1 (5 giây) → Edge (30–60 giây).</span></div>
</div>

<p>Hãy đặt con số thật lên sơ đồ 4 tầng đó. Demo 1 (<code>chay/sysd-4-3-doc-nhanh/01-edge-vs-origin-do-tre-chi-phi.mjs</code>) phát lại <strong>40.000 lượt chuyển hướng</strong> trải qua 4 khu vực địa lý (45% Việt Nam, 15% Đông Nam Á, 20% Châu Âu, 20% Mỹ) trên danh mục 5.000 link phân bố lệch kiểu Zipf, rồi đối chiếu từng kiến trúc với SLO Bài 4.1 (<code>p95 &lt; 25 ms</code>, <code>p99 &lt; 60 ms</code>) kèm ước lượng chi phí tham khảo ở mức <strong>10 tỉ lượt đọc/tháng</strong>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-4-3-doc-nhanh/01-edge-vs-origin-do-tre-chi-phi.mjs (mô phỏng độ trễ &amp; các tầng)</span>
const REGIONS = [
  { name: &#39;VN (HN/HCM)&#39;,  share: 0.45, edgeRttMs: 12, originRttMs: 38,  pops: 2 },
  { name: &#39;SEA (SG/MY)&#39;,  share: 0.15, edgeRttMs: 8,  originRttMs: 14,  pops: 1 },
  { name: &#39;EU (FRA/LON)&#39;, share: 0.20, edgeRttMs: 14, originRttMs: 165, pops: 2 },
  { name: &#39;US (IAD/SJC)&#39;, share: 0.20, edgeRttMs: 15, originRttMs: 215, pops: 3 },
];

<span class="tok-comment">// Trong runScenario(): Edge Worker dùng Cache API + KV (nguội vs ấm) + ghi click đồng bộ vs waitUntil</span>
lat = jitter(ev.region.edgeRttMs) + jitter(LAT_EDGE_WORK_MS);
if (pCache.get(key, ev.tSec)) {
  edgeHits++;
} else if (kvCache.get(key, ev.tSec)) {
  edgeHits++;
  lat += jitter(2.5);                  <span class="tok-comment">// Đọc KV nóng ngay tại PoP cục bộ</span>
  pCache.set(key, ev.tSec + EDGE_TTL_SEC);
} else {
  kvColdHits++;
  lat += jitter(LAT_KV_COLD_MS);       <span class="tok-comment">// Trượt tầng PoP -&gt; đọc KV lạnh từ kho vùng/trung tâm</span>
  kvCache.set(key, ev.tSec + 1800);
  pCache.set(key, ev.tSec + EDGE_TTL_SEC);
}
if (mode === &#39;edge-kv-sync-click&#39;) {
  lat += jitter(LAT_SYNC_CLICK_MS);    <span class="tok-comment">// Bẫy: await ghi thống kê trước khi trả 302</span>
}</code></pre>

<div class="out">=== DEMO 1: EDGE WORKER VS ORIGIN — DO TRE (SLO BAI 4.1) &amp; LUU LUONG VE ORIGIN ===
Gia dinh: 40,000 req | 5,000 link | 8 PoP | EDGE_TTL=60s | Dinh muc tieu=38,580 req/s
SLO duong doc (tu Bai 4.1): p95 &lt; 25 ms, p99 &lt; 60 ms

Kien truc                           | p50(ms) | p95(ms) | p99(ms) | EdgeHit | Ve Origin(req/s) | DB(req/s) | Dat SLO?
------------------------------------+---------+---------+---------+---------+------------------+-----------+---------
1. Origin SG + PG (0 cache)         |    48.7 |   244.0 |   260.5 |    0.0% |           38,580 |    38,580 | KHONG
2. Origin SG + Redis L2             |    44.7 |   239.0 |   256.0 |    0.0% |           38,580 |     5,067 | KHONG
3a. Edge Worker (await click)       |    35.0 |    50.3 |    53.3 |   71.4% |                0 |         0 | KHONG
3b. Edge (waitUntil + KV nguoi)     |    16.5 |    31.6 |    34.1 |   71.4% |                0 |         0 | KHONG
3c. Edge (waitUntil + KV am)        |    15.8 |    21.6 |    30.5 |   96.7% |                0 |         0 | DAT
4. Lai 3 tang (Edge+L1+L2+PG)       |    17.8 |   224.4 |   253.1 |   51.2% |           18,822 |     5,085 | KHONG

=== UOC LUONG CHI PHI THAM KHAO CHO 10 TI LUOT DOC / THANG (4,191 GiB ~ 4.50 TB thap phan) ===
(Don gia gia dinh: Worker=$0.3/1M req, KV read=$0.5/1M, Cloud Egress=$0.09/GiB — thay bang bang gia hien hanh)
- Origin-only Cloud Egress (450 B/req):       $377/thang (chua gom tien may chu/Redis)
- Edge Worker (10B req) + KV am (335.0M cold): $3168/thang (Worker $3000 + KV cold $168)
- Lai 3 tang (Origin chi nhan 48.8% tai):    Egress Origin giam con 2,045 GiB ($184/thang) + phi CDN/Worker

Thoi gian chay mo phong tren may soan: 142.3 ms</div>

<p>Đo trên máy soạn (macOS arm64, Node 26.8.1 — thời gian chạy mô phỏng trên máy bạn sẽ chênh nhẹ, còn các con số phân vị p50/p95/p99 và tỉ lệ trúng cache là cố định theo cùng hạt giống). Hãy rút ra bốn bài học xương máu từ bảng trên:</p>

<ol>
  <li><strong>Thêm Redis ở một máy chủ gốc hầu như không cứu được p95 toàn cầu:</strong> Từ Dòng 1 (chỉ PG) lên Dòng 2 (thêm Redis L2 tại Singapore), tải đỉnh rơi xuống PostgreSQL giảm tới <strong>7,6 lần</strong> (<code>38.580 → 5.067 req/s</code>), nhưng p95 toàn cầu chỉ tụt từ <code>244,0 ms</code> xuống <code>239,0 ms</code>. Bạn không thể tối ưu tốc độ ánh sáng băng qua Thái Bình Dương bằng cách nâng cấp Redis ở Singapore.</li>
  <li><strong>Ghi click đồng bộ phá hỏng toàn bộ lợi thế của Edge Worker:</strong> So Dòng <code>3a (await click)</code> với Dòng <code>3b (waitUntil + KV nguội)</code> — cả hai đều khởi đầu với KV nguội (cùng <code>EdgeHit 71,4%</code>), chỉ khác mỗi việc có chờ ghi click trước khi trả <code>302</code> hay không. Chỉ cần lỡ tay chờ một lệnh ghi thống kê 18 ms, độ trễ trung vị p50 tăng hơn gấp đôi (<code>16,5 → 35,0 ms</code>) và p95 vọt lên <code>50,3 ms</code> — vỡ SLO 25 ms hơn 2 lần!</li>
  <li><strong><code>waitUntil</code> + KV đã ấm là phương án duy nhất ở đây đạt SLO toàn cầu:</strong> Khi kho KV tại các PoP còn nguội — Dòng <code>3b (waitUntil + KV nguội)</code>, 10 phút đầu — 28,6% lượt đọc KV lạnh kéo p95 lên <code>31,6 ms</code>. Khi KV ấm đạt 96,7% trúng tại biên ở Dòng <code>3c (waitUntil + KV ấm)</code>, độ trễ rơi về <strong>p50 15,8 ms · p95 21,6 ms · p99 30,5 ms → ĐẠT</strong>, đồng thời <strong>0 req/s</strong> dội về Origin!</li>
  <li><strong>Nhìn thẳng vào đánh đổi chi phí và đuôi dài:</strong> Dòng 4 (Kiến trúc lai 3 tầng: Edge Cache TTL 60s + Origin L1/L2/PG) kéo p50 xuống cực đẹp (<code>17,8 ms</code>) và cắt hơn nửa lưu lượng về Origin (<code>38.580 → 18.822 req/s</code>), nhưng p95 vẫn ở <code>224,4 ms</code> vì các link đuôi dài bị trượt ở PoP Mỹ/Châu Âu vẫn phải quay về Singapore. Ngược lại, chạy Worker cho mọi lượt trong 10 tỉ lượt đọc/tháng (Dòng 3c) tốn khoảng <code>~$3.168/tháng</code> theo đơn giá giả định trên (bạn tự thay bảng giá hiện hành của nhà cung cấp vào biến môi trường). Vì vậy, thiết kế thật luôn chọn theo quy mô và túi tiền:</li>
</ol>

<table>
  <thead>
    <tr>
      <th>Kiến trúc</th>
      <th>p95 toàn cầu</th>
      <th>Tải về Origin</th>
      <th>Độ tươi dữ liệu</th>
      <th>Khi nào nên chọn</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Origin + Redis L2 (1 vùng)</strong></td>
      <td>Chậm ngoài vùng (~240 ms EU/US)</td>
      <td>100% lượt click</td>
      <td>Tức thì (nhất quán mạnh khi ghi)</td>
      <td>Hệ nhỏ / nội địa (như tool trường học hay 1 VPS) dưới ~1.000 req/s.</td>
    </tr>
    <tr>
      <td><strong>Lai 3 tầng (Edge TTL 60s + L1/L2/PG)</strong></td>
      <td>Nhanh với link nóng (p50 ~18 ms); chậm với đuôi dài</td>
      <td>Giảm 50–85% trên tải nóng</td>
      <td>Trễ tối đa 60 giây trừ khi xoá chủ động</td>
      <td>Quy mô vừa, trên 80% lượt bấm rơi vào link chiến dịch và cần tối ưu chi phí.</td>
    </tr>
    <tr>
      <td><strong>Cloudflare Worker + KV + <code>waitUntil</code></strong></td>
      <td><strong>&lt; 25 ms toàn cầu</strong> (khi KV đã ấm)</td>
      <td>Gần như bằng 0 ở đường đọc</td>
      <td>Nhất quán cuối cùng (≥60 giây, có thể lâu hơn khi ghi KV)</td>
      <td>Quy mô lớn kiểu LinkScale (&gt;10.000 req/s) cần SLO toàn cầu nghiêm ngặt.</td>
    </tr>
    <tr>
      <td><strong>Origin nhiều vùng + Biên</strong></td>
      <td><strong>&lt; 25 ms toàn cầu</strong> (kể cả khi trượt biên)</td>
      <td>Chia đều qua 3+ vùng</td>
      <td>Mạnh trong từng vùng, nhân bản bất đồng bộ liên vùng</td>
      <td>Hệ doanh nghiệp cực lớn cần cả lượt trượt lạnh cũng nhanh và ràng buộc lưu dữ liệu theo vùng.</td>
    </tr>
  </tbody>
</table>

<h3>2. Redirect ở Cloudflare Worker: Cache API, KV, <code>ctx.waitUntil</code> và cái giá nhất quán</h3>

<p>Khoan đã — ở <a href="/courses/system-design/learn?lessonSlug=sysd-4-1-yeu-cau-uoc-luong">Bài 4.1</a>, chúng ta thấy cache <code>301</code> trong trình duyệt người dùng làm mù thống kê lượt click. Vậy tại sao cache chuyển hướng trong <strong>Cloudflare Worker</strong> lại KHÔNG làm mất lượt click?</p>

<p>Bí quyết nằm ở việc tách bạch <strong>ai là người giữ cache</strong>: trình duyệt vẫn gửi đủ 100% lượt bấm <code>GET /xK9mP2v</code> tới PoP Cloudflare gần nhất (vì Worker luôn trả <code>302 Found</code> kèm <code>Cache-Control: no-store</code> về phía trình duyệt!). Bên trong PoP đó, đoạn mã JavaScript siêu nhẹ của Worker chạy trong 1–2 ms: nó tra URL đích từ <code>caches.default</code> (Cache API nội bộ của PoP) hoặc kho <strong>KV</strong> (<em>Key-Value</em> phân tán toàn cầu), lập tức bắn phản hồi <code>302</code> về cho người dùng, rồi dùng <strong><code>ctx.waitUntil()</code></strong> (hàm giữ Worker sống thêm vài mili-giây <em>sau khi</em> đã trả xong phản hồi HTTP) để đẩy sự kiện click bất đồng bộ sang hàng đợi thống kê (<a href="/courses/system-design/learn?lessonSlug=sysd-4-4-thong-ke-chong-lam-dung">Bài 4.4</a>).</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Chuẩn hoá &amp; kiểm cú pháp</span><span class="lz-d">Tách bỏ chuỗi tham số truy vấn (<em>query string</em>) khỏi khoá cache (chặn DDoS phá cache), rồi kiểm tra định dạng ngay trên RAM bằng hai cổng tách bạch: cổng Base58 chuẩn Bài 4.2 (<code>/^[1-9A-HJ-NP-Za-km-z]{7}$/</code>, loại <code>0, O, I, l</code>) và regex riêng cho alias tuỳ chỉnh nếu hệ có bật. Đường dẫn rác như <code>/wp-login.php</code> ăn <code>404</code> tức thì.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Cache API cục bộ PoP</span><span class="lz-d">Tra <code>caches.default.match(cacheKey)</code> ngay trong PoP cùng thành phố (~1 ms). Link nóng trúng tại đây &gt;99% và không tốn phí đọc KV.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Tra cứu Edge KV</span><span class="lz-d">Nếu trượt Cache API, gọi <code>env.LINKS_KV.get(code, { cacheTtl: 60 })</code>. Nạp lại bản ghi JSON (<code>url</code>, <code>status</code>, <code>expiresAt</code>) vào <code>caches.default</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Lùi về Origin khi trượt</span><span class="lz-d">Nếu KV trả <code>null</code> (link mới tạo chưa kịp lan truyền), gọi Origin (L1 → L2 → PG) với timeout ngắn; khi Origin trả 5xx hoặc timeout, trả bản cũ còn trong cache (<code>stale-if-error</code>) hoặc trả <code>503</code> (<code>no-store</code>) — tuyệt đối không biến lỗi Origin thành <code>404</code> rồi cache lại.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Trả 302 + waitUntil click</span><span class="lz-d">Trả ngay <code>302</code> (<code>Cache-Control: no-store</code> cho trình duyệt), còn <code>ctx.waitUntil()</code> gửi <code>{ code, country, ts, uaHash }</code> chạy nền — cộng 0 ms vào độ trễ người dùng.</span></div>
</div>

<p>Dưới đây là mã Cloudflare Worker kiểu production bằng TypeScript. Chú ý hai chi tiết an toàn cực quan trọng: (1) mã Base58 7 ký tự của Bài 4.2 và alias tuỳ chỉnh dùng <strong>hai regex tách biệt</strong> để giữ cổng Base58 đúng chuẩn (loại sạch <code>0, O, I, l, _, -</code>), và (2) khi Origin trả <code>5xx</code> hoặc timeout, Worker trả bản cũ trong cache (<code>stale-if-error</code>) hoặc <code>503</code> (<code>no-store</code>) — chỉ gán <code>missing_404</code> khi Origin trả đúng mã HTTP <code>404</code>. <em>(Đoạn này không chạy trong bài — cần môi trường chạy Cloudflare Workers và kho KV thật; hành vi tương đương về Cache API, KV nguội/ấm và độ trễ <code>waitUntil</code> đã chạy thật ở Demo 1 phía trên.)</em></p>

<pre><code class="language-typescript"><span class="tok-comment">// worker/redirect-edge.ts (minh hoạ Cloudflare Worker — cần runtime Workers + KV thật)</span>
interface LinkRecord {
  url: string;
  status: &#39;active&#39; | &#39;expired_410&#39; | &#39;blocked_451&#39; | &#39;missing_404&#39;;
  expiresAt?: number;
  freshUntil?: number; <span class="tok-comment">// TTL mềm trong Cache API để bản quá hạn vẫn dự phòng cho stale-if-error</span>
}

<span class="tok-comment">// Hai cổng cú pháp tách biệt: Base58 chuẩn Bài 4.2 (loại 0, O, I, l) vs alias tuỳ chỉnh</span>
const BASE58_CODE = /^[1-9A-HJ-NP-Za-km-z]{7}$/;
const CUSTOM_ALIAS = /^[a-z0-9][a-z0-9_-]{2,31}$/;
const isValidCode = (code: string) =&gt; BASE58_CODE.test(code) || CUSTOM_ALIAS.test(code);

export default {
  async fetch(request: Request, env: any, ctx: any): Promise&lt;Response&gt; {
    if (request.method !== &#39;GET&#39; &amp;&amp; request.method !== &#39;HEAD&#39;) {
      return new Response(&#39;Method Not Allowed&#39;, { status: 405 });
    }
    const reqUrl = new URL(request.url);
    const code = reqUrl.pathname.slice(1);

    <span class="tok-comment">// Lớp 0: cổng kiểm cú pháp trên RAM — chặn bot quét trước khi chạm Cache/KV/Origin</span>
    if (!isValidCode(code)) {
      return new Response(&#39;Not Found&#39;, { status: 404, headers: { &#39;Cache-Control&#39;: &#39;no-store&#39; } });
    }

    <span class="tok-comment">// Chuẩn hoá khoá cache: bỏ sạch ?utm=... hay ?rand=... để chống phá cache!</span>
    const cache = (caches as any).default;
    const cacheKey = new Request(&#96;https://edge-cache.internal/code/&#36;{code}&#96;);
    let record: LinkRecord | null = null;
    let staleRecord: LinkRecord | null = null;

    const cachedRes = await cache.match(cacheKey);
    if (cachedRes) {
      const cached: LinkRecord = await cachedRes.json();
      if (cached.freshUntil &amp;&amp; Date.now() &lt; cached.freshUntil) {
        record = cached; <span class="tok-comment">// Trúng Cache API còn tươi</span>
      } else {
        staleRecord = cached; <span class="tok-comment">// Quá hạn mềm: giữ lại dự phòng stale-if-error khi đi làm mới</span>
      }
    }

    if (!record) {
      <span class="tok-comment">// Trượt hoặc quá hạn mềm -&gt; đọc Edge KV (cacheTtl tối thiểu của KV là 60 giây)</span>
      record = await env.LINKS_KV.get(code, { type: &#39;json&#39;, cacheTtl: 60 });

      if (!record) {
        <span class="tok-comment">// Link mới tạo hoặc 404 thật -&gt; lùi về Origin API với timeout ngắn</span>
        try {
          const originRes = await fetch(&#96;https://origin.labflow.edu.vn/internal/resolve/&#36;{code}&#96;, {
            headers: { &#39;X-Internal-Token&#39;: env.ORIGIN_TOKEN },
            signal: AbortSignal.timeout(1500),
          });
          if (originRes.ok) {
            record = await originRes.json();
          } else if (originRes.status === 404) {
            <span class="tok-comment">// CHỈ gán missing_404 khi Origin trả đúng HTTP 404</span>
            record = { url: &#39;&#39;, status: &#39;missing_404&#39; };
          } else if (originRes.status &gt;= 500) {
            throw new Error(&#96;Origin HTTP &#36;{originRes.status}&#96;);
          }
        } catch {
          <span class="tok-comment">// Origin 5xx hoặc timeout: trả bản stale nếu có; CẤM cache như 404!</span>
          if (staleRecord &amp;&amp; staleRecord.status !== &#39;missing_404&#39;) {
            record = staleRecord;
          } else {
            return new Response(&#39;Service Unavailable&#39;, {
              status: 503,
              headers: { &#39;Cache-Control&#39;: &#39;no-store&#39; },
            });
          }
        }
      }

      if (record &amp;&amp; record !== staleRecord) {
        <span class="tok-comment">// TTL tươi 30s cho 404 và 60s cho link sống/451; giữ bản dự phòng tối đa 1 giờ phòng 5xx</span>
        const freshTtl = record.status === &#39;missing_404&#39; ? 30 : 60;
        const maxCacheAge = record.status === &#39;missing_404&#39; ? 30 : 3600;
        const toStore: LinkRecord = { ...record, freshUntil: Date.now() + freshTtl * 1000 };
        ctx.waitUntil(
          cache.put(
            cacheKey,
            new Response(JSON.stringify(toStore), {
              headers: { &#39;Content-Type&#39;: &#39;application/json&#39;, &#39;Cache-Control&#39;: &#96;max-age=&#36;{maxCacheAge}&#96; },
            })
          )
        );
      }
    }

    if (!record) return new Response(&#39;Service Unavailable&#39;, { status: 503, headers: { &#39;Cache-Control&#39;: &#39;no-store&#39; } });
    if (record.status === &#39;missing_404&#39;) return new Response(&#39;Not Found&#39;, { status: 404, headers: { &#39;Cache-Control&#39;: &#39;no-store&#39; } });
    if (record.status === &#39;blocked_451&#39;) return new Response(&#39;Blocked for safety&#39;, { status: 451 });
    if (record.status === &#39;expired_410&#39; || (record.expiresAt &amp;&amp; Date.now() &gt; record.expiresAt)) {
      return new Response(&#39;Link expired&#39;, { status: 410 });
    }

    <span class="tok-comment">// Ghi sự kiện click bất đồng bộ: cộng 0 ms vào phản hồi 302 (chi tiết pipeline ở Bài 4.4)</span>
    ctx.waitUntil(
      env.CLICK_QUEUE.send({
        code,
        ts: Date.now(),
        country: (request as any).cf?.country ?? &#39;XX&#39;,
      })
    );

    return new Response(null, {
      status: 302,
      headers: {
        Location: record.url,
        &#39;Cache-Control&#39;: &#39;no-store&#39;, <span class="tok-comment">// Trình duyệt KHÔNG cache 302; Edge đã cache bảng tra cứu</span>
      },
    });
  },
};</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — dùng <code>await</code> để ghi thống kê trước khi <code>return</code> phản hồi <code>302</code>, hoặc tưởng Edge KV nhất quán tức thì.</strong> Thứ nhất, Demo 1 Dòng <code>3a (await click)</code> đã chứng minh chỉ một lệnh <code>await</code> ghi thống kê làm tăng gấp đôi độ trễ trung vị (<code>16,5 → 35,0 ms</code>) và biến lỗi hệ thống thống kê thành lỗi sập toàn bộ chuyển hướng; hãy luôn đẩy telemetry vào <code>ctx.waitUntil()</code> và nuốt lỗi an toàn. Thứ hai, Cloudflare KV nhân bản bất đồng bộ: khi bạn vừa tạo, sửa hoặc chặn link, một PoP ở thành phố khác có thể vẫn thấy bản KV cũ suốt <strong>60 giây hoặc lâu hơn</strong> (KV giữ mỗi giá trị tại PoP theo <code>cacheTtl</code>: mặc định 60 giây, thấp nhất 30 giây). Đó là lý do link mới tạo phải lùi về Origin khi KV miss, còn lệnh chặn <code>451</code> khẩn cấp <strong>không được</strong> dựa vào KV (Mục 3).</p></div>

<div class="note-ct"><strong>Liên hệ thật với cuongthai.com:</strong> Hiện tại <code>cuongthai.com</code> chạy sau Cloudflare (DNS + proxy) → nginx → Docker Compose trên một VPS 6 GB RAM (Next.js, Express + TypeScript, PostgreSQL, Redis). Hai bài học thật từ quá trình vận hành giải thích vì sao tầng biên cực quan trọng: (1) Cloudflare cắt mọi request treo quá <strong>125 s mặc định</strong> bằng lỗi <code>524</code>, nên nếu Origin nghẽn pool kết nối PostgreSQL, người bấm link sẽ nhận màn hình lỗi Cloudflare; (2) ngày <strong>18/08/2026</strong>, nhầm Dockerfile (Alpine/musl với engine Prisma bản glibc) làm backend chết vòng lặp <strong>502 khoảng 7 phút</strong> — với đường chuyển hướng, phục vụ bản stale trong cache (<code>stale-if-error</code> như đoạn Worker phía trên) giúp link đã cache vẫn chạy bình thường ngay cả khi VPS chết tạm thời! Ngược lại, sự cố ngày <strong>02/07/2026</strong> (bản dựng dở trả <code>404</code> ở <code>/api/v1/gifs</code>) nhắc ta đừng cache <code>404</code> quá lâu ở biên kẻo sau khi rollback xong người dùng vẫn thấy 404.</div>

<h3>3. Hot Key khi một link lan truyền — và bài toán Kill-Switch khẩn cấp <code>451</code></h3>

<p>Ở <a href="/courses/system-design/learn?lessonSlug=sysd-3-2-cache">Bài 3.2</a>, bạn đã biết cơ chế tổng quát của khoá nóng (<em>hot key</em>) và <strong>single-flight</strong> (gộp nhiều yêu cầu cùng hỏi một khoá đang trượt cache trên cùng server thành duy nhất 1 lượt gọi xuống tầng dưới rồi chia chung kết quả cho tất cả yêu cầu đang chờ). Giờ hãy đặt nó vào cơn ác mộng đặc trưng nhất của hệ rút gọn link: <strong>một link duy nhất bùng nổ lan truyền</strong>. Giả sử sự kiện FPTU đăng link <code>go.labflow.edu.vn/fpt-concert-26</code> trên livestream, và đột ngột <strong>102.000 req/s (85% của đỉnh 120.000 req/s)</strong> cùng đổ vào đúng một mã đó.</p>

<p><strong>Liên tưởng đời thường:</strong> Hãy hình dung một quán trà sữa có <strong>6 quầy pha chế giống hệt nhau</strong> (cụm Redis Cluster 6 mảnh). Ngày thường, khách chia đều cho cả 6 quầy. Hôm nay quán chạy khuyến mãi 1.000đ cho đúng một món đặc biệt mà quy định quán chỉ cho Quầy #2 pha. Thế là toàn bộ khách xếp hàng chật cứng trước Quầy #2 tới mức quầy đó sập, trong khi 5 quầy còn lại đứng bấm điện thoại! Mua thêm Quầy #7 hay Quầy #8 cũng vô ích vì quy tắc chia món vẫn chỉ đẩy đúng món đó vào Quầy #2.</p>

<p>Trong Redis Cluster, mọi khoá được băm cố định bằng <strong><code>CRC16(key) mod 16384</code></strong> vào 16.384 ô (<em>slot</em>). Dù bạn thuê 6 hay 60 mảnh Redis, <code>link:fpt-concert-26</code> vẫn rơi vào <strong>đúng một ô trên đúng một mảnh</strong>. Và căng thẳng hơn nữa: một khi bạn dựng thêm Edge PoP và L1 RAM để đỡ nổi 102.000 req/s đó, một bài toán thứ hai lập tức xuất hiện: <strong>nếu link đang lan truyền đó hoá ra dẫn tới trang lừa đảo và phải ngắt khẩn cấp bằng HTTP <code>451</code> (<em>Unavailable For Legal Reasons</em> — bị chặn vì lý do pháp lý/an toàn) thì sao?</strong></p>

<p>Demo 2 (<code>chay/sysd-4-3-doc-nhanh/02-link-nong-lan-truyen-va-kill-switch.mjs</code>) tạo kho 10.000 link thật trên <code>node:sqlite</code>, chạy thuật toán băm <code>CRC16-CCITT % 16384</code> thật của Redis để soi tải 4 kiến trúc trên 6 mảnh Redis (Phần A), rồi kích hoạt nút ngắt khẩn cấp <strong>Kill-Switch <code>451</code></strong> ở giây <code>t = 10,0s</code> để đếm chính xác số nạn nhân vẫn bị chuyển hướng sang trang độc hại dưới 3 chiến lược vô hiệu hoá cache (Phần B):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-4-3-doc-nhanh/02-link-nong-lan-truyen-va-kill-switch.mjs (băm CRC16 + Kill-Switch)</span>
function crc16(str) {
  let crc = 0;
  for (let i = 0; i &lt; str.length; i++) {
    crc ^= str.charCodeAt(i) &lt;&lt; 8;
    for (let j = 0; j &lt; 8; j++) {
      crc = (crc &amp; 0x8000) ? ((crc &lt;&lt; 1) ^ 0x1021) &amp; 0xffff : (crc &lt;&lt; 1) &amp; 0xffff;
    }
  }
  return crc;
}

<span class="tok-comment">// Trong simulateKillSwitch() tại giây t &gt;= 10.0s:</span>
blockLinkStmt.run(&#39;fpt-concert-26&#39;);
if (strategy === &#39;active-purge-all&#39;) {
  l2Cache = { status: &#39;blocked_451&#39;, exp: t + 3600 };           <span class="tok-comment">// Ghi đè L2 (cấm DEL trơn!)</span>
  for (const n of l1Cache) { n.status = &#39;blocked_451&#39;; n.exp = t + L1_TTL_SEC; } <span class="tok-comment">// Pub/Sub L1</span>
  for (const p of popCache) { p.exp = Math.min(p.exp, t + EDGE_PURGE_SEC); }     <span class="tok-comment">// Giả định purge URL 0.5s</span>
}</code></pre>

<div class="out">=== DEMO 2 — PHAN A: LINK NONG LAN TRUYEN (/fpt-concert-26) ===
Tong tai dinh: 120,000 req/s | Hot link chiem 85% (102,000 req/s)
Vi tri Redis Cluster (16,384 slot): key "link:fpt-concert-26" -&gt; slot 5933 -&gt; Manh #2 / 6 manh (tran 80,000 ops/s)

Kien truc                             | Manh Redis nong nhat | % Tran | Manh nhan | Ghi chu van hanh
--------------------------------------+----------------------+--------+-----------+--------------------------------------
1. Redis Cluster thuan (6 manh)       |        105,000 ops/s | 131.3% |     3,000 | QUA TAI 1 MANH! (5 manh kia nhan)
2. Key Salting (x6 ban sao, 4 manh)   |         37,000 ops/s |  46.3% |     3,000 | Khi sua/xoa phai ghi x6 khoa
3. L1 RAM (8 node, TTL 5s, SF)        |          3,002 ops/s |   3.8% |     3,000 | Hot key ve Redis: 1.6 ops/s
4. Edge (12 PoP, TTL 30s) + L1 + L2   |            600 ops/s |   0.8% |       600 | Moi PoP ganh ~8,500 req/s; Origin 0.40/s

=== DEMO 2 — PHAN B: KILL-SWITCH KHAN CAP (HTTP 451) KHI LINK NONG BI PHISHING ===
Ngat link luc t=10.0s trong SQLite | EDGE_TTL=30s | L1_TTL=5s | Gia dinh Purge URL=0.5s | Do 30s tiep theo (60,000 req mau)

Chien luoc vo hieu hoa                  | Luot dinh doc (mau) | Ti le | Sach sau | Ngoai suy @ hotRps
----------------------------------------+---------------------+-------+----------+-------------------
1. Chi cho TTL tu het (khong purge)     |               60000 | 100.0% |    30.0s |         3,060,000
2. Chi DEL Redis L2 (quen Edge &amp; L1)    |               27540 | 45.9% |    27.5s |         1,404,540
3. Active Purge (L2 451 + PubSub + CDN) |                 916 |  1.5% |     0.5s |            46,716

Thoi gian chay SQLite + mo phong Kill-Switch: 6.6 ms</div>

<p><em>Lưu ý quan trọng về con số <code>0,5 s</code> ở Phần B:</em> trong Demo 2, <code>EDGE_PURGE_SEC = 0.5</code> là <strong>tham số giả định đầu vào</strong> (lấy theo mức Cloudflare công bố cho purge theo từng URL toàn cầu), <strong>không phải</strong> số đo mạng thực nghiệm; demo chỉ đo <em>ảnh hưởng</em> của giả định đó (kéo tỉ lệ dính độc từ <code>45,9%</code> xuống <code>1,5%</code>) so với chờ TTL hoặc chỉ xoá L2. Hai phát hiện thực chiến khác bật ra từ bảng kết quả:</p>

<ul>
  <li><strong>Key Salting (thêm muối vào khoá) bị phân bố lệch vì hiệu ứng bỏ bóng vào giỏ (<em>Balls-into-Bins</em>):</strong> Hãy hình dung việc nhắm mắt ném 6 viên bi vào 6 cái ô — hiếm khi mỗi ô nhận đúng 1 viên; thường sẽ có ô trống không trong khi ô khác dính 2–3 viên. Nhìn Dòng 2 Phần A: dù bạn nhân bản <code>link:fpt-concert-26#0</code> tới <code>#5</code> thành 6 khoá, phép băm CRC16 thật chỉ rải 6 bản sao đó vào <strong>4 trên 6 mảnh</strong>, khiến mảnh đông nhất vẫn gánh <code>37.000 ops/s</code> thay vì <code>20.000 ops/s</code> lý thuyết — và mỗi lần sửa/chặn link phải cập nhật đủ cả 6 khoá. Trong khi đó, <strong>L1 RAM với TTL 5 giây + Single-Flight</strong> kéo tải khoá nóng về Redis từ <code>102.000 ops/s</code> xuống chỉ còn <strong><code>1,6 ops/s</code></strong> (8 node ÷ 5 giây), còn thêm <strong>12 Edge PoP</strong> chia đều xuống ~<code>8.500 req/s</code> mỗi PoP và Origin chỉ nhận <strong><code>0,40 req/s</code></strong>!</li>
  <li><strong>Hiện tượng "Tái nạp dữ liệu cũ dây chuyền" (<em>Cascade Stale Re-hydration</em> — cách gọi mô tả riêng do bài tự đặt để dễ hình dung, không phải thuật ngữ chuẩn của ngành) ở Phần B Dòng 1:</strong> Vì sao Chiến lược 1 ("chờ TTL tự hết") lại khiến <strong>100,0%</strong> lượt bấm suốt 30 giây vẫn dính trang lừa đảo dù <code>EDGE_TTL = 30s</code> và <code>L1_TTL = 5s</code>? Bởi vì khi một PoP hết hạn lúc <code>t = 12s</code>, nó đi vào hỏi L1, L1 hết hạn đi vào hỏi <strong>L2 Redis</strong> — nơi vẫn đang giữ bản <code>active</code> với TTL 1 giờ! Thế là L2 vui vẻ bơm lại bản độc hại ra L1 và Edge cho 30 giây tiếp theo. Nếu quên cập nhật L2, độ cũ tệ nhất trong thực tế là <strong><code>TTL(L2) + TTL(L1) + TTL(Edge)</code></strong> (hơn 1 giờ), KHÔNG phải 30 giây!</li>
</ul>

<p>Hãy để ý hai luồng chạy theo đúng <strong>hai chiều ngược nhau hoàn toàn</strong> qua 4 tầng:</p>

<table>
  <thead>
    <tr>
      <th>Luồng</th>
      <th>Chiều đi qua 4 tầng</th>
      <th>Vì sao thứ tự quyết định sống còn</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Đọc trượt cache (Mục 1)</strong></td>
      <td><code>L0 Edge PoP → L1 RAM App → L2 Redis → L3 PG</code></td>
      <td>Request đi từ ngoài vào nguồn sự thật, rồi nạp ngược cache trên đường quay ra.</td>
    </tr>
    <tr>
      <td><strong>Kill-Switch <code>451</code> (ngược lại!)</strong></td>
      <td><code>L3 PG → L2 Redis → L1 RAM App → L0 Edge PoP</code></td>
      <td>Phải chốt tầng trong <em>trước</em> khi xoá tầng ngoài để không tầng ngoài nào nạp lại bản cũ.</td>
    </tr>
  </tbody>
</table>

<p>Luồng <strong>Active Purge</strong> (xoá/cập nhật chủ động) đúng chuẩn phải đi chặt từ nguồn sự thật ra tới biên — và tránh một cái bẫy rất dễ dính với Cloudflare KV:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1 · PG + L2</span><span class="lz-t">Chốt DB + Bia mộ 451 ở L2</span><span class="lz-d">Chạy <code>UPDATE links SET status=&#39;blocked_451&#39;, version=version+1</code> trong PostgreSQL, rồi <strong>ghi đè</strong> một <strong>bia mộ (<em>tombstone</em>)</strong> <code>451</code> vào L2 Redis — đây là bản ghi đánh dấu nhỏ báo "link đã bị chặn" giúp lượt đọc dừng ngay ở cache thay vì trượt xuống CSDL (TUYỆT ĐỐI không <code>DEL</code> trơn trên khoá nóng kẻo gây giẫm đạp!).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2 · L1 RAM</span><span class="lz-t">Pub/Sub cập nhật L1</span><span class="lz-d">Phát thông điệp <code>{ code, status: &#39;blocked_451&#39;, version }</code> qua Redis Pub/Sub (hoặc Streams) để toàn bộ App Server cập nhật L1 RAM trong ~50 ms.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3 · Biên L0</span><span class="lz-t">Cờ chặn tức thì + Purge Cache API</span><span class="lz-d"><strong>KHÔNG dùng Edge KV làm đường kill-switch khẩn:</strong> KV là nhất quán cuối cùng (Cloudflare ghi trễ <strong>có thể tới 60 giây</strong> hoặc lâu hơn). Nếu gọi Purge API xoá Cache API trong khi KV vẫn còn bản <code>active</code>, Worker trượt cache sẽ đọc lại <code>active</code> từ KV rồi nạp ngược vào Cache API — tái nạp bản cũ ngay tại biên! Thay vào đó, đặt cờ chặn khẩn ở nơi đọc được ngay (Worker hỏi <strong>Durable Object</strong> hoặc danh sách chặn trên Origin khi trượt cache, hoặc dùng bản ghi <code>451</code> TTL rất ngắn kèm kiểm tra <code>version</code>), rồi gọi <strong>Cloudflare Purge API</strong> theo URL / <code>Cache-Tag</code> (mốc <strong>&lt;1 giây</strong> chỉ hứa cho phần Cache API purge; KV vẫn ghi bất đồng bộ nhưng biết rõ có thể còn bản cũ &gt;60 giây).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4 · Kiểm</span><span class="lz-t">Kiểm chứng từ bên ngoài</span><span class="lz-d">Kịch bản kiểm tự động gọi <code>GET /fpt-concert-26</code> qua đúng tên miền công khai và xác nhận HTTP <code>451</code> trước khi đóng sự cố.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — chạy <code>redis.del("link:code")</code> để chặn link lừa đảo rồi tưởng đã xong.</strong> Demo 2 Phần B Dòng 2 chứng minh nếu chỉ xoá Redis L2, vẫn còn tới <strong>45,9%</strong> lưu lượng (~1,4 triệu lượt bấm ở tải viral!) tiếp tục chảy vào trang lừa đảo suốt gần 30 giây vì Edge PoP và L1 RAM chưa hề hay biết. Tệ hơn, lệnh <code>DEL</code> trơn trên link nóng sẽ khiến hàng loạt App Server đồng loạt trượt Redis khi L1 hết hạn và dội bão truy vấn xuống PostgreSQL. Luôn ghi đè bia mộ <code>451</code> vào L2 trước, rồi mới phát Pub/Sub xoá L1 và gọi Edge Purge.</p></div>

<h3>4. Cache âm cho link không tồn tại, bẫy ô nhiễm LRU và Bloom Filter</h3>

<p>Giờ hãy lật ngược tình huống. Điều gì xảy ra nếu không ai bấm link viral — mà kẻ xấu (hoặc một mã QR in sai chính tả trên 50.000 tờ rơi) dội bão request vào <code>go.labflow.edu.vn</code> cho những <strong>mã ngắn không hề tồn tại</strong>?</p>

<p><strong>Liên tưởng đời thường:</strong> Hãy tưởng tượng chú bảo vệ cổng chung cư (tầng cache) có một tấm bảng trắng nhỏ ghi được tối đa 200 tên cư dân hay ra vào (Bounded LRU). Nếu 500 shipper cứ hỏi mãi một số phòng in nhầm <code>#999Z</code>, chú ghi 1 dòng <code>#999Z = không có</code> lên bảng (<strong>Negative Cache</strong> — cache âm) để khỏi gọi lên ban quản lý toà nhà (PostgreSQL). Nhưng nếu 30.000 kẻ phá phách đi tới, mỗi người bịa một số phòng <em>khác nhau</em> (<code>#A101</code>, <code>#B202</code>, <code>#C303</code>…), và chú bảo vệ cứ ghi hết lên <strong>cùng</strong> tấm bảng 200 dòng đó, chỉ vài giây sau toàn bộ 200 cư dân VIP thật bị xoá sạch khỏi bảng! Lúc này cả cư dân thật cũng phải gọi ban quản lý (<strong>LRU Eviction Flooding</strong> — tràn đuổi cache). Chú bảo vệ cần bộ lọc 3 cửa: (0) đuổi ngay số phòng sai định dạng, (1) cầm cuốn danh bạ nén siêu nhỏ (<strong>Bloom Filter</strong>) kiểm tra trong tích tắc "chắc chắn toà nhà KHÔNG có phòng này", và (2) dùng một tờ giấy nhớ <em>tách riêng</em> siêu nhỏ cho vài phòng lỗi lặp lại để không bao giờ đụng vào bảng cư dân thật.</p>

<p><strong>Bloom Filter</strong> (bộ lọc Bloom, Burton Bloom 1970) nén hàng tỉ mã ngắn vào RAM bằng cách dùng một mảng <code>m</code> bit (khởi đầu toàn <code>0</code>) và <code>k</code> hàm băm độc lập:</p>

<ul>
  <li><strong>Khi tạo link mới (<code>add(code)</code>):</strong> băm <code>code</code> qua <code>k</code> hàm và bật cả <code>k</code> vị trí bit tương ứng lên <code>1</code>.</li>
  <li><strong>Khi có lượt đọc (<code>mightContain(code)</code>):</strong> kiểm tra đúng <code>k</code> vị trí bit đó. Nếu <strong>chỉ cần 1 bit bằng <code>0</code></strong>, mã đó <strong>chắc chắn 100% KHÔNG có trong CSDL</strong> (<strong>0% sai âm</strong> — <em>zero false negatives</em>) → trả <code>404</code> ngay từ RAM! Nếu cả <code>k</code> bit đều là <code>1</code>, mã đó <em>có thể</em> tồn tại (tỉ lệ <strong>sai dương</strong> — <em>false positive rate</em> <code>p</code> rất nhỏ, vd 1% hoặc 0,1%), chỉ những ca ít ỏi đó mới đi tiếp xuống cache/DB.</li>
  <li><strong>Công thức định cỡ tối ưu:</strong> với <code>n</code> link sống và tỉ lệ sai dương mục tiêu <code>p</code>, số bit mỗi link là <code>m / n = -ln(p) / (ln 2)^2</code> và số hàm băm là <code>k = (m / n) × ln 2</code>. Ở mức <code>p = 1%</code>, mỗi link chỉ tốn <strong>9,59 bit (~1,2 byte)</strong> với <code>k = 7</code> hàm băm!</li>
</ul>

<p>Hãy chứng minh tận mắt trên <code>node:sqlite</code>. Demo 3 (<code>chay/sysd-4-3-doc-nhanh/03-cache-am-va-bloom-filter.mjs</code>) tự viết một Bloom Filter bằng <code>Uint8Array</code> + băm kép FNV-1a và một Bounded LRU sức chứa 2.000 mục trên 10.000 link sống, rồi bắn cả <strong>hai</strong> kịch bản: Kịch bản 1 (300 mã lỗi QR lặp lại) và Kịch bản 2 (30.000 mã rác hoàn toàn khác nhau xen kẽ 20.000 lượt bấm thật):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-4-3-doc-nhanh/03-cache-am-va-bloom-filter.mjs (Bloom Filter từ gốc + phòng thủ 3 lớp)</span>
class BloomFilter {
  constructor(expectedItems, targetFpr) {
    this.m = Math.ceil((-expectedItems * Math.log(targetFpr)) / (Math.LN2 * Math.LN2));
    this.k = Math.max(1, Math.round((this.m / expectedItems) * Math.LN2));
    this.bits = new Uint8Array(Math.ceil(this.m / 8));
  }
  _hashes(str) {
    const h1 = fnv1a32(str, 0x811c9dc5);
    const h2 = fnv1a32(str, 0x9e3779b1) | 1; <span class="tok-comment">// bước nhảy số lẻ để phủ đều mảng bit</span>
    return [h1, h2];
  }
  add(str) {
    const [h1, h2] = this._hashes(str);
    for (let i = 0; i &lt; this.k; i++) {
      const bitIdx = ((h1 + Math.imul(i, h2)) &gt;&gt;&gt; 0) % this.m;
      this.bits[bitIdx &gt;&gt;&gt; 3] |= 1 &lt;&lt; (bitIdx &amp; 7);
    }
  }
  mightContain(str) {
    const [h1, h2] = this._hashes(str);
    for (let i = 0; i &lt; this.k; i++) {
      const bitIdx = ((h1 + Math.imul(i, h2)) &gt;&gt;&gt; 0) % this.m;
      if ((this.bits[bitIdx &gt;&gt;&gt; 3] &amp; (1 &lt;&lt; (bitIdx &amp; 7))) === 0) return false;
    }
    return true;
  }
}</code></pre>

<div class="out">=== DEMO 3: CACHE AM, O NHIEM LRU &amp; BLOOM FILTER CHONG XUYEN THUNG ===
Kho DB: 10,000 link song | LRU suc chua: 2,000 muc | Bloom Filter (FPR=1.00%): m=95,851 bit (11.7 KB), k=7 ham bam, sai am=0

--- KICH BAN 1: LOI IN QR / BOT LAP LAI 300 MA RAC (20,000 that + 30,000 rac) ---
Chien luoc                             | GoodHit | DB(that) | DB(rac) | NegHit | BloomChan | EvictLRU |  Thoi gian
---------------------------------------+---------+----------+---------+--------+-----------+----------+-----------
1. Khong phong thu (chi Positive LRU)  |   83.8% |     3234 |   30000 |      0 |         0 |     2734 |   23.8 ms
2. Negative Cache CHUNG LRU (Bay!)     |   77.3% |     4540 |     300 |  29700 |         0 |     4340 |   12.7 ms
3. Kiem cu phap + Negative LRU tach    |   83.8% |     3234 |     300 |  29700 |         0 |     2734 |   15.2 ms
4. Cu phap + Bloom + Negative LRU tach |   83.8% |     3234 |       4 |    385 |     29611 |     2734 |   14.5 ms

--- KICH BAN 2: BOT QUET NGAU NHIEN 30,000 MA KHAC NHAU (20,000 that + 30,000 rac) ---
Chien luoc                             | GoodHit | DB(that) | DB(rac) | Cuphap | BloomChan | EvictLRU |  Thoi gian
---------------------------------------+---------+----------+---------+--------+-----------+----------+-----------
1. Khong phong thu (chi Positive LRU)  |   83.1% |     3381 |   30000 |      0 |         0 |     2881 |   23.6 ms
2. Negative Cache CHUNG LRU (Bay!)     |   39.5% |    12097 |   27946 |      0 |         0 |    39543 |   63.4 ms
3. Kiem cu phap + Negative LRU tach    |   83.1% |     3381 |   25404 |   4596 |         0 |     2881 |   30.4 ms
4. Cu phap + Bloom + Negative LRU tach |   83.1% |     3381 |     229 |   4596 |     25175 |     2881 |   13.2 ms

=== PHAN C: UOC LUONG RAM BLOOM FILTER THEO SO LUONG LINK (CONG THUC BLOOM 1970) ===
So link song      | FPR 1% (9.59 bit/link, k=7) | FPR 0.1% (14.38 bit/link, k=10) | Dat o dau phu hop?
------------------+-----------------------------+---------------------------------+--------------------------------------------------
10 trieu link     |                    11.4 MiB |                        17.1 MiB | Vua RAM 1 app server / Redis nho
100 trieu link    |                   114.3 MiB |                       171.4 MiB | Dat o Origin App/Redis; khong vua Worker (128 MB)
1 ti link         |                    1.12 GiB |                        1.67 GiB | Dat o tang Redis/Origin (qua tran Worker 128 MB)
6 ti link (5nam)  |                    6.70 GiB |                       10.04 GiB | Chi dat o Origin/Redis shard, KHONG o Edge</div>

<p>Hãy nhìn thật kỹ <strong>Kịch bản 2, Dòng 2</strong> — đây là một trong những con số đáng nhớ nhất cả khoá học:</p>

<ul>
  <li><strong>Cache âm đặt chung LRU làm sự cố NẶNG HƠN CẢ KHÔNG PHÒNG THỦ!</strong> Khi bot quét 30.000 mã ngẫu nhiên khác nhau, việc nhét <code>__404__</code> vào chung LRU với link thật gây ra <strong>39.543 lần đẩy khoá (eviction)</strong>, kéo tỉ lệ trúng cache của người dùng thật tụt từ <strong>83,1% xuống còn 39,5%</strong>! Truy vấn DB của người dùng thật tăng <strong>gấp ~3,6 lần</strong> (<code>3.381 → 12.097</code>), đẩy tổng tải xuống SQLite lên <strong>40.043 truy vấn</strong> (nặng hơn 20% so với không phòng thủ <code>33.381</code>!) và thời gian chạy gần gấp ba (<code>23,6 → 63,4 ms</code>).</li>
  <li><strong>Phòng thủ 3 lớp thắng trọn cả hai kịch bản:</strong> Ghép cổng kiểm cú pháp Base58 chặt chuẩn Bài 4.2 (<code>/^[1-9A-HJ-NP-Za-km-z]{7}$/</code> — chặn 4.596 đường dẫn rác kiểu <code>/wp-login.php</code>, <code>/0000000</code>; alias tuỳ chỉnh tách sang regex riêng nếu bật), <strong>Bloom Filter 11,7 KB</strong> (0 sai âm trên cả 10.000 link sống, chặn 25.175 mã rác hợp lệ), và <strong>Negative LRU tách riêng</strong> giữ nguyên tỉ lệ trúng của người dùng thật ở <strong>83,1%</strong> đồng thời hạ truy vấn DB rác từ <code>30.000</code> xuống còn <strong><code>229</code> (-99,2%)</strong> — đúng sát tỉ lệ sai dương lý thuyết ~1% (<code>229 / 25.404 = 0,90%</code>) và chạy xong trong <code>13,2 ms</code>.</li>
  <li><strong>Đặt Bloom Filter ở đâu khi hệ có 6 tỉ link?</strong> Nhìn Phần C: 6 tỉ link ở mức sai dương 1% cần <strong>6,70 GiB RAM</strong> (khớp con số đã tính ở Bài 4.2). Mỗi tiến trình cô lập (<em>isolate</em>) của Cloudflare Worker bị giới hạn cứng <strong>128 MB RAM</strong>, nên ngay cả Bloom Filter 100 triệu link (<code>114,3 MiB</code> ở mức 1% sai dương, chưa kể phần nhớ của runtime JS) cũng <strong>không vừa</strong> trong Worker — huống chi bản 6,70 GiB! Thay vào đó hãy chia vai rõ ràng: <strong>Edge Worker</strong> làm cổng kiểm cú pháp, Negative Cache TTL ngắn trên Cache API và giới hạn tần suất IP có tỉ lệ 404 cao; còn <strong>Origin / Redis</strong> giữ Bloom Filter đầy đủ làm tấm khiên cuối cùng trước PostgreSQL.</li>
  <li><strong>Chạy nhiều App Server thì Bloom Filter nằm ở đâu và đồng bộ thế nào?</strong> Demo 3 chỉ chạy trong một tiến trình Node.js, nhưng production chạy hàng chục App Server — giữ riêng mỗi node một bản 6,70 GiB vừa lãng phí RAM vừa khó đồng bộ khi tạo link mới. Trong thực tế có hai hướng: đặt tập trung/phân mảnh ở <strong>Redis qua RedisBloom</strong> (<code>BF.ADD</code> trước khi trả <code>201 Created</code>, <code>BF.EXISTS</code> khi trượt cache — đánh đổi là mỗi lần check Bloom ở Redis tốn thêm <strong>một vòng mạng LAN RTT</strong> ~0,5–1,5 ms), hoặc (với bộ lọc nhỏ hơn) <strong>dựng lại theo lô từ PostgreSQL</strong> rồi nạp bản chụp cho các node kèm cửa sổ bỏ qua cho link vừa tạo. Ngoài ra cần theo dõi sức chứa: khi số link sống vượt quá ngưỡng <code>n</code> dự kiến, mảng bit đặc dần làm <strong>tỉ lệ sai dương (FPR) tăng vọt</strong>, buộc phải dựng lại (rebuild) bộ lọc lớn hơn rồi tráo nóng hoặc dùng <em>Scalable Bloom Filter</em> của RedisBloom.</li>
  <li><strong>Hai lưu ý vận hành bắt buộc khác:</strong> (1) Bloom Filter chuẩn <strong>không xoá được phần tử</strong> (tắt 1 bit về 0 có thể làm gãy các mã khác dùng chung bit đó). Với link hết hạn/đã xoá (<code>410</code>) thì hoàn toàn ổn vì mã đó vốn từng tồn tại và vẫn giữ bia mộ — chỉ cần dựng lại định kỳ hoặc đổi sang <em>Counting Bloom Filter</em> / <em>Cuckoo Filter</em> khi cần thu hồi bit. (2) Lúc tạo link mới, bắt buộc gọi <code>BF.ADD</code> (hoặc cập nhật cửa sổ ghi mới) <strong>trước khi</strong> trả <code>201 Created</code>, kẻo người bấm ngay trong giây đầu tiên sẽ ăn nhầm <code>404</code>!</li>
</ul>

<p>Dưới đây là mã Express + TypeScript + <code>ioredis</code> 5 cho tầng Origin minh hoạ tách L1 dương/âm, hai cổng cú pháp Base58/alias, <strong>hash tag của Redis Cluster</strong> (<code>pos:{code}</code> và <code>neg:{code}</code> — bọc <code>{code}</code> trong ngoặc nhọn ép <code>CRC16</code> băm hai khoá vào <em>cùng một hash slot</em> để lệnh <code>MGET</code> không bị lỗi <code>CROSSSLOT</code>; nếu không dùng hash tag thì phải gọi hai lệnh <code>GET</code> tách rời qua pipeline), gộp yêu cầu single-flight và nghe Pub/Sub cho nút ngắt <code>451</code>. <em>(Đoạn này không chạy trong bài — môi trường soạn chặn kết nối socket cục bộ 127.0.0.1 tới Redis; hành vi tương đương về tách LRU, Bloom Filter và Pub/Sub 451 đã chạy thật ở Demo 2 và Demo 3 phía trên.)</em></p>

<pre><code class="language-typescript"><span class="tok-comment">// origin/redirect-service.ts (minh hoạ Express + ioredis 5 — cần Redis + PG chạy thật)</span>
import Redis from &#39;ioredis&#39;;

const redis = new Redis(process.env.REDIS_URL!);
const sub = redis.duplicate();
const inflight = new Map&lt;string, Promise&lt;ResolvedLink&gt;&gt;();

<span class="tok-comment">// Hai cổng cú pháp tách biệt giống Edge Worker: Base58 chuẩn Bài 4.2 vs alias tuỳ chỉnh</span>
const BASE58_CODE = /^[1-9A-HJ-NP-Za-km-z]{7}$/;
const CUSTOM_ALIAS = /^[a-z0-9][a-z0-9_-]{2,31}$/;
const isValidCode = (code: string) =&gt; BASE58_CODE.test(code) || CUSTOM_ALIAS.test(code);

<span class="tok-comment">// Tách hẳn 2 vùng L1 có trần để bão 404 KHÔNG BAO GIỜ đẩy bay link nóng thật</span>
const posL1 = new BoundedLru&lt;ResolvedLink&gt;(20_000, 5_000);  <span class="tok-comment">// TTL 5s cho link sống/451</span>
const negL1 = new BoundedLru&lt;boolean&gt;(5_000, 30_000);       <span class="tok-comment">// TTL 30s cho dấu hiệu 404</span>

sub.subscribe(&#39;links:invalidate&#39;);
sub.on(&#39;message&#39;, (_channel, raw) =&gt; {
  const { code, status, targetUrl } = JSON.parse(raw);
  negL1.delete(code);
  if (status === &#39;blocked_451&#39;) posL1.set(code, { status: &#39;blocked_451&#39;, targetUrl: &#39;&#39; });
  else posL1.delete(code);
});

export async function resolveRedirect(code: string): Promise&lt;ResolvedLink&gt; {
  if (!isValidCode(code)) return { status: &#39;missing_404&#39;, targetUrl: &#39;&#39; };

  const hitPos = posL1.get(code);
  if (hitPos) return hitPos;
  if (negL1.get(code)) return { status: &#39;missing_404&#39;, targetUrl: &#39;&#39; };

  <span class="tok-comment">// Tấm khiên Bloom Filter ở Origin/RedisBloom (~6,7 GiB cho 6 tỉ link; tốn 1 LAN RTT nếu đặt ở Redis)</span>
  if (!(await originBloom.mightContain(code))) return { status: &#39;missing_404&#39;, targetUrl: &#39;&#39; };

  <span class="tok-comment">// Single-flight gộp nhiều yêu cầu đồng thời trên cùng app server</span>
  const pending = inflight.get(code);
  if (pending) return pending;

  const work = (async (): Promise&lt;ResolvedLink&gt; =&gt; {
    <span class="tok-comment">// Hash tag {code} ghim pos:{code} &amp; neg:{code} vào cùng slot Redis Cluster (tránh lỗi CROSSSLOT)</span>
    const [posRaw, negRaw] = await redis.mget(&#96;pos:{&#36;{code}}&#96;, &#96;neg:{&#36;{code}}&#96;);
    if (posRaw) {
      const parsed = JSON.parse(posRaw) as ResolvedLink;
      posL1.set(code, parsed);
      return parsed;
    }
    if (negRaw) {
      negL1.set(code, true);
      return { status: &#39;missing_404&#39;, targetUrl: &#39;&#39; };
    }

    const row = await queryPostgresReadReplica(code);
    if (!row) {
      await redis.set(&#96;neg:{&#36;{code}}&#96;, &#39;1&#39;, &#39;EX&#39;, 30); <span class="tok-comment">// TTL ngắn + tiền tố tách riêng, cùng hash slot</span>
      negL1.set(code, true);
      return { status: &#39;missing_404&#39;, targetUrl: &#39;&#39; };
    }
    await redis.set(&#96;pos:{&#36;{code}}&#96;, JSON.stringify(row), &#39;EX&#39;, 3600);
    posL1.set(code, row);
    return row;
  })().finally(() =&gt; inflight.delete(code));

  inflight.set(code, work);
  return work;
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — đặt TTL của cache âm tới 1 giờ, hoặc quên xoá khoá âm khi alias mới được tạo.</strong> Thử tưởng tượng ban tổ chức sự kiện gõ thử <code>go.labflow.edu.vn/hackathon26</code> trên trình duyệt 5 phút <em>trước khi</em> tạo link tuỳ chỉnh đó. Cú bấm sớm gieo ngay <code>neg:{hackathon26}</code> vào Redis và Edge Cache. Nếu TTL âm kéo dài 1 giờ — hoặc <code>POST /v1/links</code> quên gọi <code>redis.del("neg:{" + code + "}")</code> và purge Edge — thì dù đã tạo xong, sinh viên bấm vào vẫn ăn <code>404</code> suốt một tiếng! Luôn giữ TTL âm ngắn (30–60 giây) VÀ xoá thẳng khoá âm ngay khi tạo link thành công.</p></div>

<h3>5. Nếu… thì sao? &amp; Góc kẻ xấu trên đường chuyển hướng</h3>

<p>Đường chuyển hướng siêu nhanh là mục tiêu ưa thích của các đòn đánh sập dịch vụ và khai thác cache. Hãy soát 4 kịch bản "nếu… thì sao" thực tế trước khi đưa lên production:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Nếu kẻ xấu gắn chuỗi tham số ngẫu nhiên vào cuối link (<code>/fpt-concert-26?r=849201</code>)?</div><div class="lz-nsub"><strong>Đòn đánh — Phá cache bằng query string (<em>Query-String Cache Busting</em>):</strong> Mặc định nhiều CDN lấy trọn cả URL kèm tham số làm khoá cache. Mỗi lượt <code>?r=...</code> mới biến thành một cú trượt Edge, xuyên thẳng qua CDN đánh 100% bão DDoS về Origin! <strong>Cách phòng:</strong> Tại Worker/luật CDN, chuẩn hoá khoá cache chỉ lấy đúng <code>pathname</code> (bỏ sạch tham số khi tra mã; chỉ giữ tham số nằm trong danh sách cho phép nếu cần chuyển tiếp). Xem thêm <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-8-2-cache-dung">Networking 8.2 — Khoá cache và xoá cache</a> và khoá sắp tới <a href="/courses/ddos-protection">DDoS Protection</a>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Nếu toàn bộ cụm Redis L2 sập giữa giờ cao điểm?</div><div class="lz-nsub"><strong>Sự cố — Mất trắng tầng L2:</strong> Edge PoP Cache (60 giây) và L1 RAM App (5–15 giây) sẽ gánh đợt sóng đầu để người dùng chưa thấy sập ngay. Phải đặt <strong>cầu dao ngắt mạch (<em>circuit breaker</em>)</strong> và timeout lệnh Redis thật ngắn (vd 50–100 ms) để app trượt nhanh thay vì treo cho tới khi Cloudflare cắt <code>524</code>, rồi chủ động xả bớt tải đuôi dài (hoặc phục vụ <code>stale-if-error</code>) nhằm bảo vệ pool kết nối PostgreSQL khỏi sập dây chuyền.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Nếu kẻ xấu tạo link sạch, đẩy lên 100.000 click/s cho ấm mọi PoP, rồi sửa đích sang trang lừa đảo?</div><div class="lz-nsub"><strong>Đòn đánh — Đánh tráo sau khi làm ấm (<em>Cache-Warming Bait-and-Switch</em>):</strong> Kẻ xấu đăng ký link sạch, kéo lưu lượng viral làm ấm toàn bộ Edge, sau đó gọi <code>PATCH /v1/links/{code}</code> đổi sang trang giả mạo ngân hàng. <strong>Cách phòng:</strong> Khoá hoặc bắt kiểm duyệt lại khi đổi tên miền đích của link đang có lượng click cao (<a href="/courses/system-design/learn?lessonSlug=sysd-4-4-thong-ke-chong-lam-dung">Bài 4.4</a>), và mọi thao tác <code>PATCH</code> lẫn chặn <code>451</code> đều đi qua đúng đường ống Active Purge 3 tầng ở Mục 3.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Nếu script test ở máy cá nhân lỡ bấm "Purge Everything" lên zone Cloudflare production?</div><div class="lz-nsub"><strong>Thảm hoạ vận hành (nhớ bài học ngày 10/10/2026 của <code>cuongthai.com</code> khi dev đụng production):</strong> Xoá sạch toàn bộ CDN giữa giờ cao điểm biến tỉ lệ trúng biên từ 96% về 0% trong 1 giây, tạo cú sốc tải <strong>gấp 25 lần</strong> đánh thẳng vào Origin! <strong>Cách phòng:</strong> Tuyệt đối không cấp token có quyền "Purge Everything" cho máy dev hay CI; chỉ cấp quyền purge theo từng URL/<code>Cache-Tag</code> và tách hẳn zone Cloudflare staging với production.</div></div></div>
</div>

<h3>6. Ở công ty làm thế nào</h3>

<p>Khi vào thực tập hay đi làm ở đội backend/platform vận hành dịch vụ chuyển hướng hoặc hệ đọc nặng qua CDN, kỷ luật vận hành thực tế khác xa bức tranh vẽ hộp:</p>

<ul>
  <li><strong>Tách cứng mặt phẳng dữ liệu (<em>Data Plane</em>) khỏi mặt phẳng điều khiển (<em>Control Plane</em>):</strong> Tên miền chuyển hướng (<code>go.labflow.edu.vn</code>) không mang cookie đăng nhập, không qua middleware xác thực, không kéo ORM nặng. Ngay cả khi API quản trị (<code>api.labflow.edu.vn</code>) phải tạm dừng để chạy migration CSDL, đường <code>GET /{code}</code> vẫn chạy bền bỉ ở mức 99,99% từ Edge và Read Replica.</li>
  <li><strong>Tuyệt đối không gộp chung tỉ lệ trúng dương và âm trên cùng một biểu đồ:</strong> Đội vận hành luôn tách riêng <code>edge_pos_hit_rate</code>, <code>origin_pos_hit_rate</code> và <code>http_404_ratio</code>. Khi <code>http_404_ratio</code> vọt lên bất thường trong lúc <code>edge_pos_hit_rate</code> đi ngang, hệ thống cảnh báo nhìn ra ngay bot quét xuyên thủng — còn gộp chung thành một đường "cache hit rate" sẽ che lấp đám cháy cho tới khi CPU PostgreSQL chạm 100% (xem <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-8-3-cache">Debugging 8.3 — Trạng thái cũ giữa trình duyệt, CDN và Redis</a>).</li>
  <li><strong>Nâng tầng theo số đo — đừng dựng 4 tầng ngay Ngày 1:</strong> Với dự án cá nhân hay 1 VPS như <code>cuongthai.com</code> (&lt; 500 req/s), Cloudflare proxy + nginx (bật <code>proxy_cache_lock</code> — xem <a href="/courses/nginx/learn?lessonSlug=nginx-5-4-con-giam-dap">Nginx 5.4</a>) + Express + 1 Redis là quá nhanh, rẻ và dễ sửa lỗi. Chỉ thêm L1 LRU khi link nóng bắt đầu đe doạ một mảnh Redis; chỉ lên Edge Worker + KV khi SLO p95 toàn cầu đòi hỏi; chỉ dựng Bloom Filter khi bão 404 ngẫu nhiên thật sự gõ cửa CSDL.</li>
  <li><strong>Thử tải và diễn tập nút ngắt <code>451</code> trước ngày ra mắt:</strong> Trước chiến dịch lớn, đội kỹ thuật chạy mô phỏng bão hot key và bão 404 trên staging bằng k6 (sẽ học kỹ ở <a href="/courses/performance-load-testing">Performance &amp; Load Testing</a>), bấm đồng hồ đo đúng số giây từ lúc bấm "Chặn 451" tới lúc PoP công khai trả <code>451</code>, và ghi lại mọi đánh đổi vào <strong>ADR</strong> (<em>Architecture Decision Record</em> — tài liệu ngắn 1 trang ghi lại bối cảnh, các phương án và lý do chọn kiến trúc; xem <a href="/courses/system-design/learn?lessonSlug=sysd-12-2-adr">Bài 12.2</a>).</li>
</ul>

<h3>7. Phỏng vấn viên sẽ hỏi</h3>

<ol>
  <li><strong>Thực tập / Fresher:</strong> <em>"Nếu đặt Cloudflare đứng trước dịch vụ rút gọn link để chuyển hướng nhanh hơn, có bị mất thống kê lượt click giống HTTP 301 không?"</em>
    <ul>
      <li><strong>Câu trả lời mẫu ngắn:</strong> Không, nếu mình dùng Cloudflare Worker chỉ cache <em>bản ghi tra cứu</em> ở tầng biên, còn phản hồi trả về trình duyệt vẫn là <code>302 Found</code> kèm <code>Cache-Control: no-store</code>. Mọi cú bấm của người dùng vẫn chạm tới PoP gần nhất, và Worker đẩy sự kiện click bất đồng bộ bằng <code>ctx.waitUntil()</code> nên không mất thống kê mà cũng không làm chậm <code>302</code>.</li>
      <li><strong>Câu hỏi đào sâu "vì sao":</strong> <em>"Nếu hàng đợi thống kê chậm thì <code>waitUntil()</code> có rơi sự kiện click không?"</em> Có khả năng, vì runtime biên giới hạn thời gian chạy nền sau phản hồi; do đó thống kê click chấp nhận nhất quán cuối cùng (gom lô và thử lại ở Bài 4.4) để đổi lấy đường chuyển hướng luôn đạt 99,99% và p95 &lt; 25 ms.</li>
      <li><strong>Lỗi hay gặp:</strong> Đánh đồng cache trình duyệt (<code>301</code>) với cache tra cứu ở biên, hoặc viết <code>await fetch(analytics)</code> chặn trước khi trả <code>302</code>.</li>
    </ul>
  </li>
  <li><strong>Junior (1–2 năm):</strong> <em>"Một link đột nhiên viral đạt 100.000 req/s. Cụm Redis Cluster 6 mảnh báo tỉ lệ trúng cache 99,9% nhưng người dùng vẫn timeout hàng loạt. Vì sao và sửa thế nào?"</em>
    <ul>
      <li><strong>Câu trả lời mẫu ngắn:</strong> Redis Cluster băm <code>link:{code}</code> bằng <code>CRC16 % 16384</code> vào đúng một ô trên đúng một mảnh, nên 100% tải của link viral dồn chết một mảnh đó dù 5 mảnh kia rảnh rỗi. Cách sửa là thêm tầng L1 Bounded LRU TTL ngắn (+ Single-Flight) trên RAM từng App Server và/hoặc cache ở các Edge PoP để kéo tải khoá nóng về Redis từ ~100.000 ops/s xuống còn vài lượt làm mới mỗi giây.</li>
      <li><strong>Câu hỏi đào sâu "vì sao":</strong> <em>"Sao không thêm 6 mảnh Redis nữa, hoặc dùng Key Salting?"</em> Thêm mảnh không chia nhỏ được 1 ô băm. Key Salting có rải tải sang nhiều mảnh (nhưng vẫn lệch do hàm băm như Demo 2 đã đo), đổi lại mỗi lần sửa/xoá phải ghi nhân <code>K</code> lần và mọi lượt bấm vẫn tốn vòng mạng tới Redis, kém xa L1/Edge.</li>
      <li><strong>Lỗi hay gặp:</strong> Đòi "scale thêm shard Redis" hoặc "tăng TTL Redis" (TTL không liên quan khi hit rate đã là 99,9%).</li>
    </ul>
  </li>
  <li><strong>Mid-level (2–3 năm):</strong> <em>"Bạn vừa thêm Negative Cache vào Redis để chặn bot quét 404, nhưng CSDL lại chậm đi hơn cả lúc trước. Giải thích hiện tượng và thiết kế lại?"</em>
    <ul>
      <li><strong>Câu trả lời mẫu ngắn:</strong> Khi bot sinh mã ngẫu nhiên khác nhau ở mỗi request, tỉ lệ trúng cache âm gần như 0%, nhưng việc nhét hàng chục nghìn dấu <code>__404__</code> vào chung LRU lại đẩy sạch link nóng thật ra khỏi RAM (<strong>LRU Eviction Flooding</strong> — Demo 3 cho thấy hit rate link thật tụt từ 83% xuống 39%). Thiết kế lại bằng 3 lớp: kiểm cú pháp trước, tách vùng Negative Cache dung lượng nhỏ (TTL 30–60s, nhớ xoá khi <code>POST</code> tạo alias mới), và đặt Bloom Filter ở Origin/Redis kèm chặn tần suất 404 ở biên.</li>
      <li><strong>Câu hỏi đào sâu "vì sao":</strong> <em>"Sao không nạp thẳng Bloom Filter 6 tỉ link lên Cloudflare Worker cho chặn ngay ở biên?"</em> Mỗi Worker isolate bị giới hạn cứng <strong>128 MB RAM</strong> — ngay cả bản Bloom 100 triệu link (114,3 MiB) cũng không vừa, huống chi 6,70 GiB cho 6 tỉ link. Biên chỉ giữ kiểm cú pháp + rate limit 404; Origin/Redis (như RedisBloom) giữ Bloom Filter đầy đủ.</li>
      <li><strong>Lỗi hay gặp:</strong> Quên rằng Bloom Filter chuẩn không xoá được phần tử và quên cập nhật Bloom Filter / xoá <code>neg:{code}</code> khi vừa tạo link mới.</li>
    </ul>
  </li>
  <li><strong>Senior (3+ năm):</strong> <em>"Đội Trust &amp; Safety báo một link đang đạt 80.000 click/giây thực chất dẫn tới trang lừa đảo ngân hàng. Trình bày luồng ngắt <code>451</code> qua Edge, L1 và L2 mà không gây giẫm đạp xuống PostgreSQL?"</em>
    <ul>
      <li><strong>Câu trả lời mẫu ngắn:</strong> Cập nhật PostgreSQL sang <code>status = &#39;blocked_451&#39;</code> (tăng <code>version</code>), lập tức <strong>ghi đè</strong> bia mộ <code>451</code> vào L2 Redis (tuyệt đối không <code>DEL</code> trơn kẻo gây giẫm đạp), phát Pub/Sub cập nhật L1 RAM trên tất cả App Server (~50 ms), ghi cờ chặn vào đường đọc nhất quán tức thì ở biên (<strong>Durable Object</strong> hoặc danh sách chặn trên Origin kiểm tra khi trượt cache — <strong>không</strong> dùng Edge KV làm đường kill-switch khẩn vì KV có thể trễ <strong>60 giây hoặc hơn</strong>, sẽ nạp ngược bản <code>active</code> vào Cache API ngay sau khi purge!), gọi Cloudflare Purge API theo URL/<code>Cache-Tag</code> (Cache API xoá toàn cầu trong ~0,5–1 giây), cập nhật KV bất đồng bộ cho trạng thái ổn định, rồi chạy kiểm tra từ ngoài xác nhận HTTP <code>451</code>.</li>
      <li><strong>Câu hỏi đào sâu "vì sao":</strong> <em>"Nếu gói tin Pub/Sub bị rớt lúc deploy cuốn chiếu thì sao?"</em> TTL ngắn của L1 (5–15 giây) đóng vai trò lưới an toàn tối đa, hoặc dùng Redis Streams / Outbox relay (<a href="/courses/system-design/learn?lessonSlug=sysd-3-2-cache">Bài 3.2</a>) kèm tự động xoá sạch L1 khi kết nối lại Redis.</li>
      <li><strong>Lỗi hay gặp:</strong> Xoá Edge trước trong khi L2 Redis vẫn còn giữ bản <code>active</code> TTL 1 giờ, HOẶC purge Cache API mà lại trông cậy vào Edge KV nhất quán cuối cùng (có thể trễ 60 giây hoặc hơn) — cả hai đều làm bản cũ bị nạp ngược ra Edge!</li>
    </ul>
  </li>
</ol>

<h3>Chạy thử từng bước cả 3 demo trên máy của bạn</h3>

<p>Cả ba chương trình chỉ dùng thư viện có sẵn của Node.js (<code>node:sqlite</code>, <code>node:perf_hooks</code>) — không cần cài gói npm, không mở cổng mạng, chạy giống nhau trên macOS, Linux và Windows. Nếu bạn dùng Node 22 LTS cũ hơn bản 22.13, hãy thêm cờ <code>--experimental-sqlite</code> trước tên tệp (từ Node 22.13, 23.4 và 26.8.1 không cần cờ):</p>

<pre><code class="language-bash"><span class="tok-comment"># 1) Đo độ trễ Edge Worker vs Origin (p50/p95/p99), đối chiếu SLO &amp; ước lượng chi phí tháng</span>
node chay/sysd-4-3-doc-nhanh/01-edge-vs-origin-do-tre-chi-phi.mjs

<span class="tok-comment"># 2) Phân tải link nóng theo CRC16 trên 6 mảnh Redis &amp; mô phỏng Kill-Switch 451 khẩn cấp</span>
node chay/sysd-4-3-doc-nhanh/02-link-nong-lan-truyen-va-kill-switch.mjs

<span class="tok-comment"># 3) Chứng minh bẫy ô nhiễm LRU của cache âm vs phòng thủ 3 lớp (Cú pháp + Bloom Filter + Negative LRU tách)</span>
node chay/sysd-4-3-doc-nhanh/03-cache-am-va-bloom-filter.mjs</code></pre>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li><strong>Tăng TTL biên &amp; nhân đôi lưu lượng tháng (Demo 1):</strong> Chạy <code>EDGE_TTL_SEC=300 MONTHLY_READS_B=20 node chay/sysd-4-3-doc-nhanh/01-edge-vs-origin-do-tre-chi-phi.mjs</code>. Quan sát tỉ lệ <code>EdgeHit</code> của kiến trúc Lai 3 tầng tăng từ <code>51,2%</code> lên <code>66,4%</code> (kéo tải đỉnh về Origin xuống <code>12.981 req/s</code>), nhưng p95 toàn cầu vẫn trên <code>210 ms</code> — đồng thời ghi lại hoá đơn ước tính mới cho Worker + KV ở 20 tỉ lượt đọc/tháng.</li>
  <li><strong>Đẩy đỉnh link viral lên 180.000 req/s &amp; tăng Edge TTL gấp đôi (Demo 2):</strong> Chạy <code>PEAK_RPS=180000 HOT_SHARE=0.90 EDGE_TTL_SEC=60 L1_TTL_SEC=5 node chay/sysd-4-3-doc-nhanh/02-link-nong-lan-truyen-va-kill-switch.mjs</code>. Kiểm chứng mảnh Redis nóng vượt <code>200%</code> công suất, còn Chiến lược 2 (chỉ <code>DEL</code> L2) nhảy vọt từ <code>45,9%</code> lên trên <code>70%</code> lượt dính độc — trong khi Active Purge (dưới giả định purge URL toàn cầu <code>0,5 s</code>) vẫn giữ nguyên <code>1,5%</code> dù Edge TTL đã tăng gấp đôi.</li>
  <li><strong>Siết sai dương Bloom Filter xuống 0,1% dưới bão quét 50.000 mã (Demo 3):</strong> Chạy <code>LIVE_LINKS=20000 BLOOM_FPR=0.001 ATTACK_REQS=50000 node chay/sysd-4-3-doc-nhanh/03-cache-am-va-bloom-filter.mjs</code>. Xác nhận Negative Cache chung LRU kéo <code>GoodHit</code> tụt còn <code>~30,6%</code>, còn siết <code>BLOOM_FPR</code> xuống <code>0,1%</code> (<code>k=10</code> hàm băm, <code>35,1 KB</code> RAM) hạ <code>DB(rac)</code> ở Kịch bản 2 từ <code>50.000</code> xuống dưới <code>50</code> lượt với <code>0</code> sai âm.</li>
  <li><strong>Áp vào tài liệu thiết kế dự án LabFlow AI của bạn:</strong> Bổ sung nửa trang mục "Đường đọc &amp; Nút ngắt khẩn cấp" cho tài liệu thiết kế LabFlow gồm 3 ý: (a) QR điểm danh phòng lab của LabFlow ở quy mô hiện tại đã cần Edge Worker chưa hay chỉ cần Cloudflare proxy + nginx + Redis, (b) quy tắc chuẩn hoá khoá cache chặn query-string cache busting, và (c) quy trình 4 bước thu hồi một mã QR phòng lab bị lộ trong dưới 5 giây.</li>
</ol>
<p><strong>Đạt khi:</strong> Bạn tự chạy ra đúng các con số kiểm chứng của cả 3 lệnh trên máy mình (Lai 3 tầng EdgeHit <code>66,4%</code>, Chiến lược 2 nhảy vọt trên <code>70%</code> còn Active Purge giữ <code>1,5%</code> dưới giả định purge <code>0,5 s</code>, Bloom 0,1% <code>DB(rac) &lt; 50</code> và <code>sai am=0</code>) và hoàn thành mục 3 ý cho tài liệu LabFlow AI.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Edge PoP (Điểm hiện diện ở biên mạng)</span><span class="v">Trung tâm dữ liệu CDN đặt gần người dùng để trả phản hồi chuyển hướng trong 10–20 ms thay vì đi xuyên đại dương.</span></div>
  <div class="kv"><span class="k">Cloudflare Worker &amp; ctx.waitUntil()</span><span class="v">Mã JavaScript nhẹ chạy tại biên (trần 128 MB RAM mỗi isolate); <code>waitUntil()</code> chạy tác vụ nền sau khi đã trả <code>302</code>.</span></div>
  <div class="kv"><span class="k">Hot Key / Hot Shard (Khoá nóng / Mảnh nóng)</span><span class="v">Một mã link viral băm bằng <code>CRC16 % 16384</code> rơi vào đúng 1 mảnh Redis Cluster, làm sập mảnh đó dù hit rate 99,9%.</span></div>
  <div class="kv"><span class="k">Key Salting (Nhân bản khoá có muối)</span><span class="v">Tạo <code>K</code> bản sao (<code>code#0..K-1</code>) để rải lượt đọc sang nhiều mảnh Redis, đổi lại phải ghi/xoá gấp <code>K</code> lần và vẫn lệch băm.</span></div>
  <div class="kv"><span class="k">Cascade Stale Re-hydration (Tên gọi mô tả trong bài)</span><span class="v">Cách gọi bài tự đặt (không phải thuật ngữ ngành) chỉ việc tầng cache ngoài hết hạn rồi tự nạp lại bản cũ từ tầng trong chưa cập nhật (L2 Redis hoặc KV cũ).</span></div>
  <div class="kv"><span class="k">Negative Caching (Cache âm)</span><span class="v">Lưu tạm dấu hiệu <code>__404__</code> với TTL ngắn cho mã không tồn tại nhằm chặn các lượt bấm lặp lại đánh xuống CSDL.</span></div>
  <div class="kv"><span class="k">LRU Eviction Flooding (Tràn đuổi cache)</span><span class="v">Hiện tượng bão mã 404 ngẫu nhiên làm đầy LRU dùng chung và đẩy bay các link nóng thật, khiến CSDL còn tải nặng hơn.</span></div>
  <div class="kv"><span class="k">Bloom Filter (Bộ lọc Bloom)</span><span class="v">Mảng bit xác suất siêu gọn (~9,6 bit/mục ở 1% sai dương), cam kết <strong>0% sai âm</strong> để chặn mã không tồn tại ngay trên RAM.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Vật lý thắng Redis một vùng: một Origin tại Singapore không thể đạt SLO toàn cầu <code>p95 &lt; 25 ms</code> (~239 ms) dù Redis nhanh tới đâu — chuyển hướng tại biên bằng Edge Worker + KV ấm + <code>ctx.waitUntil()</code> đưa p95 toàn cầu xuống <code>21,6 ms</code> và cắt tải đọc về Origin xuống 0.</li>
  <li>Tuyệt đối không <code>await</code> ghi thống kê trước khi trả <code>302</code>: Demo 1 chứng minh ghi đồng bộ làm tăng gấp đôi p50 (<code>16,5 → 35,0 ms</code>) và buộc sống chết của đường chuyển hướng vào hệ thống thống kê.</li>
  <li>Một link viral làm quá tải 1 mảnh trong cụm 6 mảnh Redis Cluster (<code>131,3%</code> ở Demo 2) vì <code>CRC16 % 16384</code> ghim 1 khoá vào 1 ô; L1 RAM (TTL 5 giây + Single-Flight) và Edge PoP kéo tải khoá nóng về Redis từ <code>102.000 ops/s</code> xuống dưới <code>2 ops/s</code>.</li>
  <li>Muốn ngắt khẩn cấp link lừa đảo (<code>451</code>), cấm chạy <code>DEL</code> trơn ở L2, cấm chờ TTL tự hết và không trông cậy vào Edge KV nhất quán cuối cùng (có thể trễ 60 giây hoặc hơn): hãy ghi đè bia mộ <code>451</code> ở L2, phát Pub/Sub cập nhật L1, đặt cờ chặn tức thì ở đường đọc nhất quán (Durable Object / kiểm tra Origin) và gọi Edge Cache API Purge (giả định purge URL toàn cầu ~0,5 giây giúp giảm tỉ lệ dính độc còn <code>1,5%</code> ở Demo 2).</li>
  <li>Tuyệt đối không đặt dấu <code>__404__</code> chung LRU với link thật: khi bị bot quét ngẫu nhiên, tràn đuổi LRU kéo tỉ lệ trúng link thật từ <code>83,1%</code> xuống <code>39,5%</code> và làm nặng thêm CSDL. Hãy ghép kiểm cú pháp chặt + Negative Cache tách vùng (TTL 30–60s, xoá khi tạo mới, dùng hash tag <code>neg:{code}</code> trên Redis Cluster) + Bloom Filter đặt ở Origin/RedisBloom (6,70 GiB cho 6 tỉ link ở 1% sai dương — vượt xa trần 128 MB mỗi Worker isolate).</li>
  <li>Tiếp theo ở <a href="/courses/system-design/learn?lessonSlug=sysd-4-4-thong-ke-chong-lam-dung">Bài 4.4 — Thống kê click và chống lạm dụng</a>, ta sẽ theo dấu các sự kiện click từ <code>ctx.waitUntil()</code> đi về kho phân tích bất đồng bộ (ClickHouse), xây lớp chặn link lừa đảo và giới hạn tần suất tạo link.</li>
</ul>

<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">🟥</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Redis (Cluster, Eviction &amp; Bloom)</span><span class="lc-sub">Tra cứu 16.384 hash slot của Redis Cluster, Pub/Sub vô hiệu hoá cache, chính sách đẩy khoá bộ nhớ và bộ lọc Bloom.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">AWS Builders&#39; Library — Thách thức và chiến lược Caching</span><span class="lc-sub">Kinh nghiệm vận hành thực tế ở quy mô lớn về cache đa tầng, hot key, cache âm và bảo vệ máy chủ gốc khi có bão tải.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Sách Google SRE — Cân bằng tải &amp; Chống sập dây chuyền</span><span class="lc-sub">Cách đặt SLO đường đọc, tách mặt phẳng dữ liệu khỏi mặt phẳng điều khiển và ngăn sự cố tầng cache kéo sập CSDL.</span></span>
</a>
<a class="link-card" href="https://github.com/donnemartin/system-design-primer" target="_blank" rel="noopener">
  <span class="lc-ico">🗺️</span>
  <span class="lc-body"><span class="lc-title">System Design Primer — Tham khảo CDN, Caching &amp; URL Shortener</span><span class="lc-sub">Tài liệu mã nguồn mở so sánh push/pull CDN, chiến lược vô hiệu hoá cache và mẫu mở rộng hệ đọc nặng.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟩</span>
  <span class="lc-body"><span class="lc-title">Tài liệu API chính thức Node.js (node:sqlite &amp; perf_hooks)</span><span class="lc-sub">Tra cứu API <code>DatabaseSync</code> và <code>performance.now()</code> có sẵn trong Node để chạy trọn bộ 3 demo bài này không cần cài gói.</span></span>
</a>
</div>
`,
    },
    {
      title: "4.4 — Click analytics and abuse prevention|||4.4 — Thống kê click và chống lạm dụng",
      slug: "sysd-4-4-thong-ke-chong-lam-dung",
      type: "LESSON",
      isFreePreview: true,
      description: "Thiết kế hệ thống thống kê 10 tỉ click/tháng bất đồng bộ đổ về ClickHouse (ước lượng cùng kỳ hạn, gom lô chống Too many parts, lọc bot, khử trùng và rollup nhanh hơn 68,6×), đường ống chặn link lừa đảo 2 lớp bắt sống SSRF/DNS rebinding, cloaking và Bait-and-Switch, cùng rate limit đa chiều theo eTLD+1 cho POST /v1/links.",
      content: `
${G04_4}
<div class="ml-en">
<span class="eyebrow">Chapter 4 · Lesson 4.4 · Case study: URL shortener at scale</span>
<h2>Click analytics at 10 billion events/month and two-layer abuse prevention</h2>
<p class="lead">Across <a href="/courses/system-design/learn?lessonSlug=sysd-4-1-yeu-cau-uoc-luong">Lesson 4.1</a> to <a href="/courses/system-design/learn?lessonSlug=sysd-4-3-doc-nhanh">Lesson 4.3</a>, we built <strong>LinkScale</strong> (<code>go.labflow.edu.vn</code>) to redirect <strong>10 billion clicks/month</strong> (<strong>38,580 reads/s peak</strong>) at global <strong>p95 &lt; 25 ms</strong>. Yet two unsolved problems can destroy a production URL shortener overnight: first, turning 38,580 clicks/s into accurate country, device, and unique-visitor dashboards without crashing the database; second, stopping phishers and spam bots from hijacking your short domain&#39;s reputation. By the end of this lesson, you will size an asynchronous <strong>Edge → Ingest Gateway/Queues → Kafka/Stream → Micro-batch → ClickHouse</strong> analytics pipeline and measure on SQLite why batching plus hourly rollups beat raw scans by <strong>68.6×</strong>, build a <strong>two-layer phishing defense</strong> that catches SSRF, DNS rebinding, and post-creation <strong>Bait-and-Switch</strong> attacks before triggering a <code>451</code> Kill-Switch, and design a <strong>multi-dimensional rate limiter</strong> for <code>POST /v1/links</code> that stops distributed spam without blocking an entire university lecture hall sharing one NAT IP.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/api-design/learn?lessonSlug=api-11-2-chuyen-huong">API &amp; System Design — 11.3 Interview: URL shortener (2)</a> (measuring 301 vs 302 in Chromium, benchmarking synchronous <code>UPDATE clicks</code> vs Redis <code>XADD</code>, and basic interview answers on blocklists/<code>410</code>), <a href="/courses/api-design/learn?lessonSlug=api-5-3-rate-limit">API &amp; System Design — 5.3 Rate limiting &amp; quotas</a> (token bucket basics, <code>RateLimit</code> headers, and the <code>trust proxy</code> trap), <a href="/courses/web-security/learn?lessonSlug=sec-6-1-ssrf">Web Security — 6.1 SSRF</a> (how server-side requests leak internal metadata), and <a href="/courses/redis/learn?lessonSlug=rd-8-2-stream">Redis — 8.2 Streams</a> &amp; <a href="/courses/redis/learn?lessonSlug=rd-3-4-hyperloglog">3.4 HyperLogLog</a>. This lesson skips those foundations and focuses on production ClickHouse event ingestion, two-layer anti-phishing with re-scanning, and write-path anti-abuse policies with real numbers.</p></div>

<h3>1. Asynchronous click analytics pipeline: from Edge to ClickHouse</h3>

<p>In <a href="/courses/system-design/learn?lessonSlug=sysd-4-3-doc-nhanh">Lesson 4.3</a>, we proved that awaiting an 18 ms analytics write inside a Cloudflare Worker doubles median redirect latency and blows past our <code>p95 &lt; 25 ms</code> SLO. That is why every redirect must return <code>302 Found</code> immediately and emit the click event <strong>asynchronously</strong>. Notice an easily missed infrastructure constraint: <strong>a Cloudflare Worker cannot open a raw TCP connection directly to Kafka</strong>. Instead, inside <code>ctx.waitUntil()</code>, the Worker sends an HTTP <code>fetch()</code> to an <strong>ingest gateway</strong> (which batches and produces into Kafka) or pushes into <strong>Cloudflare Queues / Pipelines</strong> to forward into Kafka. This is also an intentional drop boundary: if <code>waitUntil()</code> hits its execution deadline or the HTTP ingest call times out, the event may be dropped — click analytics is strictly <strong>best-effort</strong> so it never jeopardizes <code>302</code> redirect latency. The harder question starts <em>after</em> the event lands in the log: where do <strong>10 billion events per month</strong> go, how do you filter out crawlers and duplicate retries, and how do you serve <code>GET /v1/links/{code}/stats</code> in milliseconds?</p>

<p><strong>Everyday analogy:</strong> Think of a busy supermarket checkout lane (the <strong>redirect hot path</strong>). The cashier&#39;s only job is to scan items and let shoppers walk out in seconds. Nobody asks the cashier to stop the line, walk to the accounting office upstairs, and hand-write each receipt into a giant leather ledger sorted by product brand and postcode. Instead, the register drops digital receipt slips into a sealed chute (the <strong>event log / Kafka</strong>). Every few seconds, back-office clerks grab a stack of 10,000 slips at once, throw away fake test receipts (<strong>bot filtering</strong>), remove carbon-copy duplicates (<strong>deduplication</strong>), and update compact hourly tally sheets inside an analytical warehouse (<strong>ClickHouse</strong>).</p>

<p>Why not store click events in the same PostgreSQL database that holds <code>links</code>? Because click analytics is an <strong>OLAP</strong> (Online Analytical Processing — analytical workload) problem, while creating and looking up links is an <strong>OLTP</strong> (Online Transactional Processing — transactional workload) problem (see <a href="/courses/system-design/learn?lessonSlug=sysd-3-1-csdl">Lesson 3.1</a>). PostgreSQL stores rows contiguously on 8 KB pages with B-tree indexes optimized for point lookups; scanning millions of click rows for a single viral link reads unnecessary columns, churns WAL logs, and competes for disk I/O with <code>POST /v1/links</code>. <strong>ClickHouse</strong> stores each column separately in sorted, compressed blocks (columnar storage — <em>lưu trữ theo cột</em>), which compresses repetitive strings like <code>country = &#39;VN&#39;</code> or <code>device = &#39;mobile&#39;</code> dramatically and scans only the columns your chart actually queries. You will study ClickHouse internals, Kafka streaming ingestion, and OLTP vs OLAP tuning in full depth in the <a href="/courses/data-engineering">Data Engineering</a> course.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1 · Emit</span><span class="lz-t">Edge <code>waitUntil()</code> → Gateway</span><span class="lz-d">Redirect returns <code>302</code> immediately. Because Workers cannot open raw TCP to Kafka, background code calls HTTP <code>fetch()</code> to an ingest gateway (or Cloudflare Queues/Pipelines) that forwards to Kafka — best-effort if <code>waitUntil()</code> times out.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2 · Buffer</span><span class="lz-t">Kafka / Redis Streams</span><span class="lz-d">Durable append-only log fed by the ingest gateway absorbs 10× viral spikes (38,580 events/s) and decouples redirect latency from analytics maintenance or downtime (see <a href="/courses/system-design/learn?lessonSlug=sysd-3-3-hang-doi">Lesson 3.3</a>).</span></div>
  <div class="lz-step"><span class="lz-k">Step 3 · Clean</span><span class="lz-t">Consumer micro-batch</span><span class="lz-d">Workers pull 10,000 events (or every 2 s), flag/drop bots, deduplicate <code>event_id</code> in the consumer (e.g., Redis <code>SET NX</code> with TTL) or via deterministic Kafka batch dedup tokens, and hash IPs with a secret salt rotated on a chosen cadence (daily/weekly/monthly).</span></div>
  <div class="lz-step"><span class="lz-k">Step 4 · Store</span><span class="lz-t">ClickHouse + Rollup MV</span><span class="lz-d">Single bulk <code>INSERT</code> writes compressed columnar parts into <code>click_events</code> (90-day TTL), while a Materialized View updates <code>click_hourly_rollup</code> (5-year TTL).</span></div>
  <div class="lz-step"><span class="lz-k">Step 5 · Read</span><span class="lz-t">Dashboard API + <code>asOf</code></span><span class="lz-d"><code>GET /v1/links/{code}/stats</code> reads pre-aggregated rollup rows in milliseconds and returns <code>asOf</code> so the UI transparently shows data freshness (e.g., 15–30 s lag).</span></div>
</div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">OLTP · PostgreSQL</span><span class="lz-v">Source of truth for <code>links</code>, <code>custom_aliases</code>, account tiers, and abuse blocks (<code>451</code>). Zero raw click events written here.</span></div>
  <div class="lz-layer"><span class="lz-k">Buffer · Kafka</span><span class="lz-v">Partitioned by <code>code</code> or round-robin; retains 3–7 days of raw events so ClickHouse consumers can replay if a schema bug occurs.</span></div>
  <div class="lz-layer"><span class="lz-k">OLAP Raw · ClickHouse</span><span class="lz-v"><code>click_events</code> (<code>MergeTree</code>, partitioned monthly, sorted by <code>(code, ts)</code>). Auto-expires via <code>TTL</code> after 90 days to cap disk spend.</span></div>
  <div class="lz-layer"><span class="lz-k">OLAP Rollup · MV</span><span class="lz-v"><code>click_hourly_rollup</code> (<code>AggregatingMergeTree</code>, 5-year TTL) keeps hourly totals, country/device splits, and approximate unique-visitor sketches (<code>uniqState</code>; use <code>uniqHLL12State</code> for true HyperLogLog) in a fraction of the disk.</span></div>
</div>

<p>Let us check the numbers before picking hardware. Demo 1 (<code>chay/sysd-4-4-thong-ke-chong-lam-dung/01-pipeline-click-va-clickhouse.mjs</code>) first calculates monthly ingest bandwidth, PostgreSQL vs ClickHouse storage, and ClickHouse insert frequency for <strong>10 billion clicks/month</strong>, then runs a real benchmark on <code>node:sqlite</code> (<code>DatabaseSync</code>) across <strong>20,000 click events</strong> containing crawlers (~22%) and at-least-once network retries (~5% duplicate <code>event_id</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-4-4-thong-ke-chong-lam-dung/01-pipeline-click-va-clickhouse.mjs (core sizing &amp; micro-batch rollup)</span>
const avgClicksSec = MONTHLY_CLICKS / (30 * 86_400);
const peakClicksSec = avgClicksSec * PEAK_MULTIPLIER;
const chInsertPerSecBatch = Math.max(1, peakClicksSec / CH_BATCH_ROWS);

<span class="tok-comment">// Micro-batch worker: drop bots, deduplicate event_id, aggregate hourly rollup inside 1 transaction</span>
for (let offset = 0; offset &lt; events.length; offset += BATCH_SIZE) {
  const chunk = events.slice(offset, offset + BATCH_SIZE);
  const agg = new Map();
  dbBatch.exec(&#39;BEGIN IMMEDIATE&#39;);
  for (const e of chunk) {
    if (isBotUa(e.ua)) { filteredBots++; continue; }
    const r = insClean.run(e.event_id, e.ts_hour, e.code, e.country, e.device, e.ip_hash);
    if (r.changes === 0) { dedupDropped++; continue; }
    const k = &#96;&#36;{e.code}|&#36;{e.ts_hour}|&#36;{e.country}&#96;;
    agg.set(k, (agg.get(k) ?? 0) + 1);
  }
  for (const [k, cnt] of agg.entries()) {
    const [code, tsHourStr, country] = k.split(&#39;|&#39;);
    upsertRollup.run(code, Number(tsHourStr), country, cnt);
  }
  dbBatch.exec(&#39;COMMIT&#39;);
}</code></pre>

<div class="out">=== PHAN A: UOC LUONG PIPELINE THONG KE CLICK -&gt; CLICKHOUSE ===
Gia dinh: 10,000,000,000 click/thang | Dinh 10x | Su kien tho 320 B | Nen cot gia dinh 8x | Giu tho 90 ngay
- Toc do su kien:            3,858.0 click/s TB | 38,580.2 click/s dinh
- Bang thong ingest Kafka:   1.18 MiB/s TB | 11.77 MiB/s dinh (0.10 Gbps)
- Du lieu tho (chua nen):    2.91 TiB/thang (34.92 TiB/nam)
- Neu luu PG OLTP (1 nam):   ~66.36 TiB/ban sao (gia dinh phinh 1.9x heap+B-tree) — chua ke hot write lock
- ClickHouse (90 ngay tho):  ~1.09 TiB/ban sao (1 nam tho: ~4.37 TiB) + rollup 1 nam ~134.1 GiB
- Lenh INSERT/s vao CH:      Ghi tung dong = 38,580 INSERT/s (chet Too many parts!) | Gom lo 10,000 dong = 3.9 INSERT/s

=== PHAN B: DO THAT TREN SQLITE (GHI TUNG DONG VS GOM LO + ROLLUP) ===
Tap du lieu: 20,000 su kien (trong do ~4,445 bot, 965 retry trung event_id)
1. Ghi tung dong (autocommit, 0 loc): 57.8 ms | 346,257 ev/s | luu 20,000 dong
2. Gom lo (2,000/lo, 10 TX) + loc/dedup: 29.8 ms | 671,116 ev/s | nhanh hon 1.9x
   -&gt; Loc bo 4,445 bot, khu 710 trung lap -&gt; con 14,845 click nguoi that, nen thanh 1,147 dong rollup
3. Truy van dashboard xK9mP2v (100 lan): Quet tho = 460.5 ms (bao ao 12,030 click) | Doc rollup = 6.7 ms (nhanh hon 68.6x, dung 8,943 click that, 3,893 IP duy nhat)</div>

<p>Measured in a single run on the authoring machine (macOS arm64, Node 26.8.1 — timings will vary on your machine, and the 8× ClickHouse columnar compression ratio is a reference modeling assumption that depends on cardinality). Look closely at four takeaways:</p>

<ol>
  <li><strong>Ingest bandwidth is modest, but storage explodes without columnar compression and TTL:</strong> Peak traffic of 38,580 clicks/s at 320 B/event is only <code>11.77 MiB/s</code> (<code>0.10 Gbps</code>) — easily handled by a small Kafka cluster. Yet raw events accumulate at <code>2.91 TiB/month</code> (<code>34.92 TiB/year</code>). Comparing the <strong>same 1-year raw horizon</strong> apples-to-apples: PostgreSQL OLTP balloons to ~<code>66.36 TiB/year</code> per replica (assuming a <code>1.9×</code> overhead factor for heap storage, ~24 B tuple headers, and B-tree indexes), whereas ClickHouse columnar compression (~8× assumption) takes ~<code>4.37 TiB/year</code> per replica — roughly <strong>15× smaller</strong>! Adding a <strong>90-day raw TTL</strong> shrinks active raw ClickHouse storage further to ~<code>1.09 TiB</code> per replica, while 1 year of hourly rollups takes ~<code>134.1 GiB</code> (modeled assumption: 100M active links/month × 15 active rollup rows/month × 12 months × 64 B/row ÷ 8× compression).</li>
  <li><strong>Micro-batching is mandatory for ClickHouse:</strong> Sending 38,580 individual <code>INSERT</code> statements per second into ClickHouse creates tens of thousands of tiny on-disk parts per second and triggers a fatal <code>Too many parts</code> error before background merges can keep up. Batching 10,000 rows per flush collapses write operations from <code>38,580 INSERT/s</code> down to just <strong><code>3.9 INSERT/s</code></strong>!</li>
  <li><strong>Cleaning + deduplication changes business numbers dramatically (and works differently in production ClickHouse):</strong> On the 20,000 simulated events for hot link <code>xK9mP2v</code>, the raw table falsely reported <strong>12,030 clicks</strong> because it counted crawlers (such as Facebook link previewers and curl bots) and at-least-once delivery retries. Filtering bots and deduplicating <code>event_id</code> revealed the true count: <strong>8,943 human clicks</strong> across <strong>3,893 unique IP hashes</strong> — a 25.7% inflation eliminated before a marketer ever sees the chart. One crucial production distinction: Demo 1 deduplicated using SQLite&#39;s <code>PRIMARY KEY</code>, whereas ClickHouse <code>MergeTree</code> has <strong>no unique primary-key constraint</strong> and drops no repeats by default (block deduplication is on by default only for <code>ReplicatedMergeTree</code>; a plain <code>MergeTree</code> needs <code>non_replicated_deduplication_window</code> &gt; 0, and even then only <em>identical</em> blocks are dropped); if a worker crashes after <code>INSERT</code> and before committing its Kafka offset, a differently chunked replay will insert duplicates. Production teams handle this in one of three ways: (a) commit Kafka offsets <em>after</em> <code>INSERT</code> and always replay exact offset ranges with a deterministic <code>insert_deduplication_token</code>; (b) deduplicate in the consumer via Redis <code>SET NX</code> on <code>event_id</code> with a short TTL (e.g., 15–30 min); or (c) use <code>ReplacingMergeTree</code> for raw events / accept tiny duplicate tolerances because rollup analytics is inherently approximate.</li>
  <li><strong>Pre-aggregated rollups accelerate dashboards by orders of magnitude:</strong> Even on in-memory SQLite with only 20,000 rows, querying the hourly rollup table ran <strong>68.6× faster</strong> (<code>460.5 ms → 6.7 ms</code> across 100 queries) and compressed 14,845 clean events into 1,147 rollup rows. On ClickHouse at billions of rows, the gap between scanning raw events and reading a Materialized View is the difference between a 10-second timeout and a 15-millisecond chart.</li>
</ol>

<p>Below is the matching production ClickHouse DDL using <code>MergeTree</code>, a 90-day <code>TTL</code> on raw events, a 5-year <code>TTL</code> on rollups, and an <code>AggregatingMergeTree</code> Materialized View with <code>uniqState</code> — an <strong>approximate distinct-counting sketch</strong> (ClickHouse&#39;s <code>uniq</code> uses adaptive sampling; if you specifically want true HyperLogLog, use <code>uniqHLL12</code> / <code>uniqHLL12State</code>). Watch out for the salt-rotation rule: if you rotate the IP salt <strong>daily</strong>, <code>uniqMerge</code> is accurate only <strong>within each single day</strong> (merging hours of that day); merging across 7 or 30 days overcounts returning visitors because the same person gets a different <code>ip_hash</code> the next day. Counting true multi-day uniques across 7 or 30 days requires rotating the salt more slowly (weekly or monthly) — trading a wider correlation window against privacy (see Section 5). <em>(This ClickHouse SQL is illustrative and is not executed in this sandbox — it requires a running ClickHouse server; the equivalent micro-batch and rollup behavior was measured in Demo 1 above.)</em></p>

<pre><code class="language-sql"><span class="tok-comment">-- Illustrative ClickHouse schema (not run in sandbox; requires ClickHouse server)</span>
<span class="tok-comment">-- 1. Raw click events: columnar compression + 90-day auto-expiry TTL</span>
CREATE TABLE click_events (
  event_id     UUID,
  ts           DateTime64(3, &#39;UTC&#39;),
  code         String,
  country      LowCardinality(FixedString(2)),
  device       LowCardinality(String),
  referrer_dom LowCardinality(String),
  ip_hash      UInt64,
  is_bot       UInt8
)
ENGINE = MergeTree
PARTITION BY toYYYYMM(ts)
ORDER BY (code, ts, event_id)
TTL toDateTime(ts) + INTERVAL 90 DAY DELETE;

<span class="tok-comment">-- 2. Hourly rollup target table kept for 5 years (explicit TTL, tiny footprint, fast dashboards)</span>
CREATE TABLE click_hourly_rollup (
  code              String,
  hour_bucket       DateTime(&#39;UTC&#39;),
  country           LowCardinality(FixedString(2)),
  device            LowCardinality(String),
  human_clicks      SimpleAggregateFunction(sum, UInt64),
  unique_ip_sketch  AggregateFunction(uniq, UInt64)
)
ENGINE = AggregatingMergeTree
PARTITION BY toYYYYMM(hour_bucket)
ORDER BY (code, hour_bucket, country, device)
TTL hour_bucket + INTERVAL 5 YEAR DELETE;

<span class="tok-comment">-- 3. Materialized View automatically updates rollup on every new micro-batch INSERT</span>
CREATE MATERIALIZED VIEW mv_click_hourly_rollup
TO click_hourly_rollup AS
SELECT
  code,
  toStartOfHour(ts)  AS hour_bucket,
  country,
  device,
  count()            AS human_clicks,
  uniqState(ip_hash) AS unique_ip_sketch
FROM click_events
WHERE is_bot = 0
GROUP BY code, hour_bucket, country, device;

<span class="tok-comment">-- 4. Dashboard query: merge approximate distinct sketches (uniq; use uniqHLL12Merge for true HLL)</span>
<span class="tok-comment">-- Note: with a daily salt, uniqMerge is exact per day; cross-day 7d/30d uniques need weekly/monthly salt rotation</span>
SELECT
  hour_bucket,
  country,
  sum(human_clicks)             AS clicks,
  uniqMerge(unique_ip_sketch)   AS approx_unique_visitors
FROM click_hourly_rollup
WHERE code = &#39;xK9mP2v&#39;
  AND hour_bucket &gt;= now() - INTERVAL 1 DAY
GROUP BY hour_bucket, country
ORDER BY hour_bucket;</code></pre>

<p><strong>Quick guide to the ClickHouse DDL concepts above</strong> (so you understand why each clause is there instead of copy-pasting):</p>
<ul>
  <li><code>PARTITION BY toYYYYMM(ts)</code>: groups on-disk parts by calendar month so <code>TTL</code> expiration drops whole partitions cheaply instead of rewriting rows one by one.</li>
  <li><code>ORDER BY (code, ts, event_id)</code> acts as the <strong>sorting key and sparse primary index</strong>: ClickHouse sorts rows physically on disk by these columns and stores just 1 index mark per 8,192 rows. Putting <code>code</code> first lets <code>WHERE code = &#39;xK9mP2v&#39; AND ts &gt;= ...</code> skip 99.9%+ of blocks without maintaining a heavy B-tree.</li>
  <li><code>LowCardinality(...)</code>: automatically dictionary-encodes repetitive strings (<code>country</code>, <code>device</code>) into small integers for tighter compression and faster <code>GROUP BY</code>.</li>
  <li><code>SimpleAggregateFunction</code> vs <code>AggregateFunction</code>: simple commutative aggregates like <code>sum</code> store a plain integer (<code>SimpleAggregateFunction</code>), while sketches like <code>uniq</code> store intermediate binary state (<code>AggregateFunction</code>) written via <code>uniqState()</code> and read via <code>uniqMerge()</code>.</li>
  <li><strong>Materialized Views fire on <code>INSERT</code> only</strong>: in ClickHouse, an MV behaves like an insert trigger over each <em>newly inserted</em> batch entering <code>click_events</code> and appends partial aggregates into <code>click_hourly_rollup</code> — it does <strong>not</strong> backfill older rows automatically and never re-scans raw rows when a user opens the dashboard.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — firing one <code>INSERT</code> per click into ClickHouse (or storing raw clicks in PostgreSQL without a TTL).</strong> ClickHouse writes every <code>INSERT</code> as an immutable directory ("part") on disk and merges parts asynchronously. Streaming 10,000+ single-row inserts per second triggers <code>Too many parts</code> and rejects writes within seconds. Always buffer in Kafka/Redis Streams or ClickHouse&#39;s <code>async_insert</code> queue and flush micro-batches of 5,000–50,000 rows (or every 1–5 seconds). And never store unpruned click logs on the same disk as your transactional PostgreSQL — one viral week without TTL will fill the disk and take down the entire service.</p></div>

<div class="note-ct"><p><strong>Real-world tie-in (<code>cuongthai.com</code>):</strong> On a single 6 GB RAM VPS running Cloudflare → nginx → Docker Compose (Next.js, Express, PostgreSQL, Redis), you should <strong>not</strong> deploy Kafka + ClickHouse prematurely — their JVM/memory footprints would starve the VPS. At small scale (&lt; 100 clicks/s), pushing clicks into a Redis Stream and flushing a grouped batch every 5–10 seconds into a PostgreSQL hourly rollup table is plenty. Remember the real <strong>18/08/2026</strong> incident on <code>cuongthai.com</code> when disk space dropped to 1.8 GB and broke a deploy with <code>no space left on device</code>: whatever store you pick, set a retention TTL and a weekly cleanup job from day one.</p></div>

<h3>2. Stopping phishing links: why creation-time checks fail and how two-layer defense works</h3>

<p>A URL shortener is a dream tool for phishing gangs: instead of texting victims a suspicious link like <code>http://fpt-hocbong-2026.xyz/verify-otp</code>, an attacker wraps it behind your trusted brand domain <code>go.labflow.edu.vn/xK9mP2v</code>. If even a handful of phishing campaigns slip through, Google Safe Browsing, Microsoft SmartScreen, Gmail, and Zalo will flag <strong>the entire <code>go.labflow.edu.vn</code> domain</strong> as malicious — breaking every legitimate link created by innocent users across all universities.</p>

<p><strong>Everyday analogy:</strong> Think of airport security versus post-arrival customs inspection. At the boarding gate (<strong>Layer 1 — Synchronous check at <code>POST /v1/links</code></strong>), guards check passports, boarding passes, and obvious prohibited items in a few seconds so the line never stalls. You cannot hold up 400 passengers while investigators phone every hotel in another country to see if an address is a scam. Instead, a dedicated intelligence team (<strong>Layer 2 — Asynchronous scanner worker</strong>) inspects suspicious itineraries in the background — and checks again if a quiet destination suddenly draws crowds (<strong>re-scanning on traffic spikes</strong>).</p>

<p>Why is Layer 1 alone never enough? Because attackers routinely defeat static creation-time checks with four techniques:</p>

<ul>
  <li><strong>Bait-and-Switch and Visitor-Aware Cloaking:</strong> With Bait-and-Switch, the attacker&#39;s server serves a harmless student slide page (<code>200 OK</code>) at <code>t = 0</code>, then flips a switch two hours later once clicks surge past 500/minute to redirect victims to a fake bank login. Even trickier, <strong>true cloaking</strong> detects cloud/datacenter scanner IPs (ASN) or bot <code>User-Agent</code> strings and serves a clean page exclusively to scanners while still showing the phishing page to real mobile users — which is why re-scanning from datacenter IPs alone is not enough.</li>
  <li><strong>Multi-hop Redirect Chains:</strong> The submitted URL belongs to a neutral ad-tracker or compromised blog that passes Layer 1 blocklists, then redirects through 2–3 hops to a freshly registered phishing domain.</li>
  <li><strong>IDN Homograph &amp; Typosquatting:</strong> Replacing Latin letters with visually identical Cyrillic/Unicode characters encoded as Punycode (<code>xn--...</code>), or swapping <code>l</code> for <code>1</code> (<code>labf1ow.edu.vn</code>) to fool human eyes.</li>
  <li><strong>SSRF &amp; DNS Rebinding against your own scanner:</strong> If your scanner blindly executes <code>fetch(longUrl)</code> to inspect the destination page, an attacker can submit a URL whose DNS first resolves to a public IP during validation, then resolves to <code>169.254.169.254</code> (cloud metadata) or <code>10.0.0.15</code> (internal Redis/admin API) milliseconds later during the actual HTTP fetch (or via a <code>302</code> hop!).</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Layer 1 · Sync</span><span class="lz-t"><code>POST /v1/links</code> (SLO &lt; 5 ms)</span><span class="lz-d">Strict <code>http(s)</code> parse, reject <code>user:pass@</code>, private/metadata IPs, self-loops, and local SHA-256 hash-prefix blocklist (<code>422</code>). Flag Punycode/typosquatting into <code>quarantine</code>. Never make outbound HTTP calls here.</span></div>
  <div class="lz-step"><span class="lz-k">Queue · Async</span><span class="lz-t">Phishing scan queue</span><span class="lz-d">Enqueues newly created and quarantined links into an isolated egress VPC/worker pool (no access to internal DB/Redis/cloud metadata) so write latency stays within <code>p95 &lt; 150 ms</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Layer 2 · Deep</span><span class="lz-t">Multi-hop + SSRF guard</span><span class="lz-d">Follows up to 5 hops manually, re-validating resolved IP against private/link-local ranges on <strong>every single hop</strong>. Scores domain age, cross-domain hops, blocklist feeds, and credential-harvesting forms.</span></div>
  <div class="lz-step"><span class="lz-k">Re-scan · Live</span><span class="lz-t">Spike &amp; scheduled sweeps</span><span class="lz-d">Re-scans active links at 15 min, 2 h, 24 h, and automatically whenever ClickHouse/stream detects a sudden click spike (&gt; 500 clicks/min) to catch Bait-and-Switch.</span></div>
  <div class="lz-step"><span class="lz-k">Enforce · 451</span><span class="lz-t">Kill-Switch Active Purge</span><span class="lz-d">Score ≥ 70 flips DB status to <code>blocked_abuse</code>, serves HTTP <code>451</code> + warning interstitial, fires the <a href="/courses/system-design/learn?lessonSlug=sysd-4-3-doc-nhanh">Lesson 4.3</a> Active Purge across L2/L1/Edge, and flags the creator account.</span></div>
</div>

<p><strong>Note on HTTP status <code>451</code>:</strong> under RFC 7725, <code>451 Unavailable For Legal Reasons</code> is defined for legal takedowns; using <code>451</code> for abuse blocks here is <strong>LinkScale&#39;s own convention</strong> for consistency with <a href="/courses/system-design/learn?lessonSlug=sysd-4-3-doc-nhanh">Lesson 4.3</a>, whereas real-world shorteners typically serve a warning interstitial page paired with <code>403 Forbidden</code> or <code>410 Gone</code>.</p>

<p>Two additional pillars are essential in real anti-phishing operations: <strong>defeating scanner-aware cloaking</strong> and <strong>providing a user abuse-reporting channel</strong>. For high-risk or trending links, Layer 2 workers should probe via <strong>rotating residential proxies</strong> and a <strong>real headless browser</strong> (executing JavaScript and inspecting the rendered DOM) so attackers cannot fingerprint a datacenter IP and serve a decoy clean page. In parallel, expose a public reporting endpoint such as <code>POST /v1/links/{code}/report</code> that pushes reported links straight into a <strong>high-priority scan and review queue</strong> — Google Safe Browsing and Gmail frequently blacklist short domains based on those exact victim reports, so you need to catch and disable the link before external reports pile up.</p>

<p>Why use a <strong>local SHA-256 4-byte hash-prefix blocklist</strong> in Layer 1 instead of calling an external Threat API synchronously? First, external HTTP calls add 50–300 ms and turn third-party outages into write outages for your users. Second, sending every user&#39;s private URL in plaintext to an external vendor leaks confidential links (such as unpublished Google Docs or internal LabFlow reports). Using locally synced hash prefixes (the same privacy-preserving update pattern used by Google Safe Browsing Update API) lets Layer 1 check millions of known malicious hosts locally in microseconds, querying external APIs only on rare prefix matches or inside Layer 2 workers.</p>

<p>Demo 2 (<code>chay/sysd-4-4-thong-ke-chong-lam-dung/02-phong-thu-phishing-hai-lop.mjs</code>) runs both defense layers on <code>node:sqlite</code> across 12 realistic URLs — including XSS schemes, cloud metadata SSRF, userinfo spoofing, Punycode, Levenshtein typosquatting, a hop-2 DNS rebinding attack to <code>10.0.0.15</code>, a 3-hop chain, and a <code>t = 2h</code> Bait-and-Switch attack:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-4-4-thong-ke-chong-lam-dung/02-phong-thu-phishing-hai-lop.mjs (Layer 1 &amp; Layer 2 core)</span>
function layer1SyncCheck(rawUrl) {
  let u; try { u = new URL(rawUrl); } catch { return { action: &#39;REJECT_422&#39;, reason: &#39;INVALID_URL_SYNTAX&#39; }; }
  if (u.protocol !== &#39;http:&#39; &amp;&amp; u.protocol !== &#39;https:&#39;) return { action: &#39;REJECT_422&#39;, reason: &#96;FORBIDDEN_SCHEME(&#36;{u.protocol})&#96; };
  if (u.username || u.password) return { action: &#39;REJECT_422&#39;, reason: &#39;USERINFO_PHISHING_TRICK&#39; };
  const host = u.hostname.toLowerCase();
  if (host === OWN_SHORT_DOMAIN) return { action: &#39;REJECT_422&#39;, reason: &#39;SELF_REDIRECT_LOOP&#39; };
  if (isPrivateOrBlockedIp(host)) return { action: &#39;REJECT_422&#39;, reason: &#39;SSRF_PRIVATE_OR_METADATA_IP&#39; };
  const hit = findPrefix.get(sha256Prefix4(host));
  if (hit &amp;&amp; hit.full_domain === host) return { action: &#39;REJECT_422&#39;, reason: &#39;BLOCKLIST_HASH_HIT&#39; };
  const spoof = detectBrandSpoof(host);
  if (spoof) return { action: &#39;QUARANTINE_SCAN&#39;, reason: spoof, riskHint: 55, domain: host };
  return { action: &#39;ALLOW_CREATE&#39;, reason: &#39;PASS_SYNC&#39;, riskHint: 0, domain: host };
}

<span class="tok-comment">// Inside layer2AsyncScan(): re-check resolved IP on EVERY redirect hop + detect destination flip</span>
if (isPrivateOrBlockedIp(resp.ip)) {
  score = 100; reasons.push(&#96;DNS_REBIND_SSRF(&#36;{resp.ip})&#96;); break;
}
if (linkRow.last_final_url &amp;&amp; linkRow.last_final_url !== currentUrl) {
  score += 35; reasons.push(&#39;BAIT_AND_SWITCH_CHANGED_DEST&#39;);
}</code></pre>

<div class="out">=== DEMO 2: PHONG THU PHISHING 2 LOP + TAI QUET BAIT-AND-SWITCH ===
Nguong chan Lop 2: risk &gt;= 70 | Toi da redirect hop: 5

--- LOP 1: DONG BO TAI POST /v1/links (khong goi mang ngoai) ---
c01Node | ALLOW_CREATE    | PASS_SYNC
c02LabF | ALLOW_CREATE    | PASS_SYNC
c03Xss1 | REJECT_422      | FORBIDDEN_SCHEME(javascript:)
c04Meta | REJECT_422      | SSRF_PRIVATE_OR_METADATA_IP
c05User | REJECT_422      | USERINFO_PHISHING_TRICK
c06Loop | REJECT_422      | SELF_REDIRECT_LOOP
c07Blkl | REJECT_422      | BLOCKLIST_HASH_HIT
c08Puny | QUARANTINE_SCAN | IDN_PUNYCODE_HOMOGRAPH
c09Typo | QUARANTINE_SCAN | TYPOSQUAT_NEAR(labflow.edu.vn)
c10Rebn | ALLOW_CREATE    | PASS_SYNC
c11Hops | ALLOW_CREATE    | PASS_SYNC
c12Bait | ALLOW_CREATE    | PASS_SYNC
Tong thoi gian Lop 1 cho 12 URL: 0.99 ms (trung binh 0.082 ms/URL)

--- LOP 2 (t=0): WORKER BAT DONG BO QUET SAU KHI TAO ---
c01Node | status=active        | risk=  0 | CLEAN
c02LabF | status=active        | risk=  0 | CLEAN
c08Puny | status=blocked_abuse | risk=100 | NEW_DOMAIN(2d)+SUSPICIOUS_LOGIN_FORM
c09Typo | status=blocked_abuse | risk=100 | NEW_DOMAIN(3d)+SUSPICIOUS_LOGIN_FORM
c10Rebn | status=blocked_abuse | risk=100 | DNS_REBIND_SSRF(10.0.0.15)
c11Hops | status=blocked_abuse | risk=100 | DEST_IN_BLOCKLIST(fpt-edu-login.invalid)+CROSS_DOMAIN_HOPS(3)+SUSPICIOUS_LOGIN_FORM
c12Bait | status=active        | risk= 15 | NEW_DOMAIN(4d)

--- LOP 2 (t=2h): TAI QUET LINK TANG DOT BIEN (&gt; 500 click/phut) ---
c01Node | status=active        | risk=  0 | CLEAN
c02LabF | status=active        | risk=  0 | CLEAN
c12Bait | status=blocked_abuse | risk=100 | NEW_DOMAIN(4d)+DEST_IN_BLOCKLIST(fpt-edu-login.invalid)+SUSPICIOUS_LOGIN_FORM+BAIT_AND_SWITCH_CHANGED_DEST

--- KILL-SWITCH ACTIVE PURGE (noi Bai 4.3): 5 lenh ngat 451 ---
PURGE c08Puny -&gt; HTTP 451 | ly do: t=0:NEW_DOMAIN(2d)+SUSPICIOUS_LOGIN_FORM
PURGE c09Typo -&gt; HTTP 451 | ly do: t=0:NEW_DOMAIN(3d)+SUSPICIOUS_LOGIN_FORM
PURGE c10Rebn -&gt; HTTP 451 | ly do: t=0:DNS_REBIND_SSRF(10.0.0.15)
PURGE c11Hops -&gt; HTTP 451 | ly do: t=0:DEST_IN_BLOCKLIST(fpt-edu-login.invalid)+CROSS_DOMAIN_HOPS(3)+SUSPICIOUS_LOGIN_FORM
PURGE c12Bait -&gt; HTTP 451 | ly do: t=2h:NEW_DOMAIN(4d)+DEST_IN_BLOCKLIST(fpt-edu-login.invalid)+SUSPICIOUS_LOGIN_FORM+BAIT_AND_SWITCH_CHANGED_DEST</div>

<p>Measured on the authoring machine (macOS arm64, Node 26.8.1). Layer 1 processed all 12 URLs in <strong>0.99 ms total</strong> (<code>0.082 ms/URL</code>), rejecting 5 obvious attacks synchronously with <code>422</code> and quarantining both the Punycode homograph (<code>c08Puny</code>) and the lookalike <code>labf1ow.edu.vn</code> (<code>c09Typo</code>) before they ever served a redirect. Then Layer 2 caught the hidden hop-2 DNS rebinding attack (<code>c10Rebn → 10.0.0.15</code>) and the 3-hop chain (<code>c11Hops</code>) at <code>t = 0</code>. Most importantly, <code>c12Bait</code> looked harmless at creation (<code>risk = 15</code>), yet the <code>t = 2h</code> traffic-spike re-scan caught the destination flip to <code>fpt-edu-login.invalid</code> and fired an immediate <code>451</code> Active Purge.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — running <code>fetch(longUrl)</code> inside your API container to inspect destinations or grab page titles.</strong> First, a slow or malicious server can hang the socket for more than two minutes, exhausting your Node.js/nginx worker pool and triggering Cloudflare <code>524</code> timeouts. Second, default <code>fetch()</code> follows HTTP <code>302</code> redirects automatically without re-checking the resolved IP — allowing an attacker to pass Layer 1 with a public domain and redirect your backend straight into <code>http://169.254.169.254/latest/meta-data/</code> or internal Redis! Always run URL scanners in a <strong>separate egress-only worker subnet</strong> with firewall egress rules blocking RFC 1918/link-local CIDRs, disable auto-redirect (<code>redirect: &#39;manual&#39;</code>), and pin the validated IP at socket-connect time.</p></div>

<h3>3. Rate limiting link creation: asymmetric cost, NAT traps, and multi-dimensional quotas</h3>

<p>In <a href="/courses/system-design/learn?lessonSlug=sysd-5-1-thuat-toan">Chapter 5 (Lessons 5.1–5.4)</a>, we will design a full distributed rate limiter from the ground up — comparing 5 algorithms, writing atomic Redis Lua scripts, and deciding between edge, gateway, and app enforcement. Here in Chapter 4, let us answer the domain-specific question for a URL shortener: <strong>what should the rate-limit policy for <code>POST /v1/links</code> actually count, and why does a simple "20 requests/minute per IP" rule fail both normal users and security teams?</strong></p>

<p><strong>Everyday analogy:</strong> Imagine a campus print shop giving free posters. If the clerk says "only 20 posters per minute per building entrance" (naive IP limit), then 40 students walking out of the same lecture hall (<strong>shared campus Wi-Fi NAT</strong>) get turned away unfairly while doing legitimate homework. Worse, a spammer who sends 50 friends walking through 50 side doors (<strong>distributed botnet</strong>), each asking for just 3 posters advertising the exact same scam phone number, walks right past the door limit! A smart clerk combines three rules: check student ID cards with higher trust for older accounts (<strong>user tier + trust ramp-up</strong>), hand back the already-printed copy if the same student asks twice (<strong>URL deduplication</strong>), and freeze any brand-new scam phone number that suddenly appears on 15 different people&#39;s requests in one minute (<strong>target domain velocity</strong>).</p>

<p>Writing a link is dramatically <strong>asymmetric</strong> in cost: an attacker spends pennies to fire 500,000 <code>POST /v1/links</code> calls, while your system pays for 5 years of PostgreSQL storage + B-tree indexes, Bloom Filter memory inflation (pushing false positive rates above 1% from <a href="/courses/system-design/learn?lessonSlug=sysd-4-3-doc-nhanh">Lesson 4.3</a>), Layer 2 headless scanning costs, and catastrophic domain blacklisting risk. Therefore, production link shorteners enforce <strong>four complementary dimensions</strong> on <code>POST /v1/links</code>:</p>

<table>
  <thead>
    <tr>
      <th>Dimension</th>
      <th>Key</th>
      <th>What it protects against</th>
      <th>Trade-off / nuance</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>1. Per-User Deduplication</strong></td>
      <td><code>user_id + sha256(long_url)</code></td>
      <td>Accidental client <code>while(true)</code> bugs and duplicate retries bloating PostgreSQL and burning user quota.</td>
      <td>Runs <em>before</em> deducting quota; returns existing short code (<code>200</code>/<code>201</code>) unless caller explicitly requests a fresh campaign alias.</td>
    </tr>
    <tr>
      <td><strong>2. IP Ceiling (NAT-aware)</strong></td>
      <td>Real client IP (<code>CF-Connecting-IP</code> / exact <code>trust proxy</code> hop count)</td>
      <td>Anonymous flood and unauthenticated credential stuffing at the edge/WAF.</td>
      <td>Strict for anonymous (e.g., 10/min + Cloudflare Turnstile); higher ceiling (e.g., 120/min) for authenticated users behind shared campus/office NAT.</td>
    </tr>
    <tr>
      <td><strong>3. Account Tier + Ramp-up</strong></td>
      <td><code>user_id</code> / <code>api_key</code></td>
      <td>Single compromised account or fresh throwaway accounts dumping thousands of spam links.</td>
      <td>New accounts (&lt; 24 h) start at 5/min (trust ramp-up); verified Free = 20/min; Pro/API = 300/min. Custom aliases get a separate stricter bucket.</td>
    </tr>
    <tr>
      <td><strong>4. Target Domain Velocity</strong></td>
      <td><code>registrable_domain</code> (<code>eTLD+1</code> via <strong>Public Suffix List</strong>)</td>
      <td>Distributed botnets (many IPs + many fresh accounts, even rotating subdomains like <code>a1.evil.com</code>, <code>a2.evil.com</code>) all pointing to one phishing domain.</td>
      <td>Count by <code>eTLD+1</code> rather than literal <code>hostname</code> so subdomain rotation cannot bypass the cap. <strong>Trade-off:</strong> a rival could deliberately pump 15 links/min to a legitimate unverified domain to lock it out for real users — requiring verified domain-owner exemptions (e.g., DNS TXT / allowlist) and a fast manual review path.</td>
    </tr>
  </tbody>
</table>

<p>Demo 3 (<code>chay/sysd-4-4-thong-ke-chong-lam-dung/03-rate-limit-tao-link-va-chong-spam.mjs</code>) tests these four rules across four scenarios — a shared FPTU lecture-hall Wi-Fi NAT, a buggy student loop, a 50-IP distributed botnet rotating 150 distinct subdomains under one registrable domain (<code>eTLD+1</code>), and the dollar/storage damage of an unthrottled 500,000-link/hour spam wave:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-4-4-thong-ke-chong-lam-dung/03-rate-limit-tao-link-va-chong-spam.mjs (multi-dim policy)</span>
checkMultiDim(req) {
  <span class="tok-comment">// 1. Deduplicate same user + same URL before spending quota or DB rows</span>
  const dedupKey = &#96;&#36;{req.userId}|&#36;{req.url}&#96;;
  if (req.userId &amp;&amp; this.userUrlDedup.has(dedupKey)) {
    return { status: 200, reason: &#39;DEDUP_REUSED_CODE&#39;, code: this.userUrlDedup.get(dedupKey) };
  }
  <span class="tok-comment">// 2. NAT-aware IP ceiling: higher burst for authenticated users sharing campus Wi-Fi</span>
  const ipCap = req.userId ? IP_AUTH_NAT_LIMIT : 10;
  if (this.inc(this.ipCounts, &#96;md:&#36;{req.ip}&#96;) &gt; ipCap) return { status: 429, reason: &#39;IP_CEILING_EXCEEDED&#39; };
  <span class="tok-comment">// 3. Account tier + trust ramp-up for accounts newer than 24h</span>
  if (req.userId) {
    const userCap = req.accountAgeHours &lt; 24 ? NEW_ACCOUNT_LIMIT : USER_FREE_LIMIT;
    if (this.inc(this.userCounts, req.userId) &gt; userCap) {
      return { status: 429, reason: req.accountAgeHours &lt; 24 ? &#39;NEW_ACCOUNT_RAMP_LIMIT&#39; : &#39;USER_TIER_LIMIT&#39; };
    }
  }
  <span class="tok-comment">// 4. Target Domain Velocity by eTLD+1 (Public Suffix List) so a1.evil.com, a2.evil.com share one counter</span>
  const domain = getRegistrableDomain(new URL(req.url).hostname);
  if (!VERIFIED_DOMAINS.has(domain) &amp;&amp; this.inc(this.domainCounts, domain) &gt; DOMAIN_VELOCITY_LIMIT) {
    return { status: 429, reason: &#96;TARGET_DOMAIN_VELOCITY(&#36;{domain})&#96; };
  }
  const code = &#96;m&#36;{++this.seq}&#96;;
  if (req.userId) this.userUrlDedup.set(dedupKey, code);
  return { status: 201, reason: &#39;CREATED&#39;, code };
}</code></pre>

<div class="out">=== DEMO 3: RATE LIMIT DA CHIEU CHO POST /v1/links ===
Cau hinh: IP ngay tho=20/phut | IP NAT da dang nhap=120/phut | User thuong=20/phut | TK moi&lt;24h=5/phut | Ten mien la=15/phut

--- Kich ban A: Wi-Fi giang duong (1 IP NAT, 40 sinh vien x 2 link = 80 req) ---
- Chan thuan IP (20/phut):     Thanh cong 20/80 | Chan oan 429: 60 (75.0%)
- Rate limit da chieu:          Thanh cong 80/80 | Chan oan 429: 0 (0.0%)

--- Kich ban B: 1 sinh vien loi while(true) 50 lan cung URL tren cung Wi-Fi NAT ---
- sv_loop: tao moi 1 ma, tai su dung (dedup) 49 lan, 429=0 (khong phinh DB, khong dot IP chung)
- 10 sinh vien khac cung Wi-Fi: thanh cong 10/10

--- Kich ban C: Botnet phan tan (50 IP x 50 TK moi x 3 subdomain = 150 req cung 1 eTLD+1 la) ---
- Lot qua: 15/150 | Bi chan boi Target Domain Velocity: 135/150 | Chan khac: 0

--- Kich ban D: Bat doi xung chi phi neu de lot dot spam ---
Gia dinh: 500,000 link spam/gio | 500 B + 65% B-tree (Bai 4.1) | Quet sau gia dinh $0.25/1,000 URL
- Dia PG bi phinh them:   ~0.38 GiB/gio (9.2 GiB/ngay, giu 5 nam neu khong don)
- Bloom Filter bi phinh:  +0.57 MiB moi gio (day FPR tang vuot nguong 1%)
- Chi phi quet URL sau:   ~$125/gio ($3000/ngay) + nguy co ca ten mien ngan bi blacklist</div>

<p>Measured on the authoring machine (macOS arm64, Node 26.8.1). In Scenario A, naive per-IP throttling rejected <strong>75.0%</strong> (60/80) of legitimate students sharing the same campus NAT IP, whereas the multi-dimensional policy served <strong>80/80</strong> cleanly. In Scenario B, per-user URL deduplication turned a 50-request infinite loop into <strong>1 row created and 49 reused</strong> without touching the shared Wi-Fi IP budget. In Scenario C, even though every single bot stayed under both the IP cap and the new-account cap (3 &lt; 5) while rotating unique subdomains (<code>sub1-1...</code>, <code>sub50-3...</code>), the <code>eTLD+1</code> Target Domain Velocity check blocked <strong>135/150</strong> campaign links automatically. And Scenario D puts a concrete dollar figure on skipping write rate limits: one 500k-link/hour wave bloats PostgreSQL by <code>9.2 GiB/day</code> and burns roughly <code>$3,000/day</code> in deep-scan costs under our reference assumption of <code>$0.25/1,000 URLs</code> (replace with your actual vendor rate).</p>

<p>Notice how this mirrors real production defenses already running on <code>cuongthai.com</code>: anti-spam protection on AI questions stacks multiple quotas simultaneously — requests per minute, requests per day per user, and requests per day per IP — counting user requests rather than internal retries or tool loops.</p>

<p>Below is how URL deduplication, multi-dimensional checking (reading all three counters — IP, user tier, and <code>eTLD+1</code> domain — via their recorded pipeline indices), and asynchronous phishing enqueueing wire into an Express + TypeScript + <code>ioredis</code> 5 route on the Origin write path. Note: a fixed 1-minute counter bucket (<code>Math.floor(Date.now() / 60_000)</code>) permits up to a <strong>2× burst across minute boundaries</strong> (e.g., exhausting quota at second <code>:59</code> and again at <code>:01</code>); <a href="/courses/system-design/learn?lessonSlug=sysd-5-1-thuat-toan">Lesson 5.1</a> and <a href="/courses/system-design/learn?lessonSlug=sysd-5-2-redis-lua">Lesson 5.2</a> upgrade this to sliding windows / GCRA inside atomic Redis Lua scripts. <em>(This Express/Redis snippet is illustrative and is not run in this sandbox because local sockets are restricted; the equivalent multi-dimensional evaluation logic ran in Demo 3 above.)</em></p>

<pre><code class="language-typescript"><span class="tok-comment">// Illustrative Express + ioredis 5 write path (not run in sandbox; see Demo 2 &amp; 3 for executed logic)</span>
import type { Request, Response } from &#39;express&#39;;
import Redis from &#39;ioredis&#39;;

const redis = new Redis(process.env.REDIS_URL!);
const DOMAIN_VELOCITY_LIMIT = 15;

export async function createShortLink(req: Request, res: Response) {
  const user = req.user; <span class="tok-comment">// undefined for anonymous callers</span>
  const clientIp = req.ip; <span class="tok-comment">// exact trust proxy hop count configured on Express</span>
  const { longUrl, customAlias } = req.body as { longUrl: string; customAlias?: string };

  <span class="tok-comment">// 1. Layer 1 synchronous safety check (SLO &lt; 5 ms, zero external HTTP)</span>
  const safety = layer1SyncCheck(longUrl);
  if (safety.action === &#39;REJECT_422&#39;) {
    return res.status(422).json({ code: safety.reason });
  }

  <span class="tok-comment">// 2. Deduplicate (user_id, longUrl) BEFORE INCR so client retry loops do not burn quota</span>
  if (user &amp;&amp; !customAlias) {
    const existing = await linkRepo.findByUserAndUrl(user.id, longUrl);
    if (existing) {
      return res.status(200).json({ code: existing.code, status: existing.status, reused: true });
    }
  }

  <span class="tok-comment">// 3. Multi-dimensional check in 1 Redis pipeline, tracking exact result index per key</span>
  <span class="tok-comment">// Note: fixed per-minute buckets allow 2x boundary bursts (Chapter 5 upgrades to Lua + sliding window)</span>
  const minuteBucket = Math.floor(Date.now() / 60_000);
  const regDomain = getRegistrableDomain(safety.domain); <span class="tok-comment">// eTLD+1 via Public Suffix List</span>
  const ipKey = &#96;rl:ip:&#36;{clientIp}:&#36;{minuteBucket}&#96;;
  const userKey = user ? &#96;rl:u:&#36;{user.id}:&#36;{minuteBucket}&#96; : null;
  const domKey = !VERIFIED_DOMAINS.has(regDomain) ? &#96;rl:dom:&#36;{regDomain}:&#36;{minuteBucket}&#96; : null;

  const pipe = redis.pipeline();
  let nextIdx = 0;
  const ipIdx = nextIdx;
  pipe.incr(ipKey).expire(ipKey, 70);
  nextIdx += 2;

  const userIdx = userKey ? nextIdx : -1;
  if (userKey) {
    pipe.incr(userKey).expire(userKey, 70);
    nextIdx += 2;
  }

  const domIdx = domKey ? nextIdx : -1;
  if (domKey) {
    pipe.incr(domKey).expire(domKey, 70);
    nextIdx += 2;
  }

  const results = await pipe.exec(); <span class="tok-comment">// fail-closed for anonymous, degraded fallback for verified users</span>

  const ipCount = Number(results?.[ipIdx]?.[1] ?? 0);
  if (ipCount &gt; (user ? 120 : 10)) {
    return res.status(429).set(&#39;Retry-After&#39;, &#39;60&#39;).json({ code: &#39;IP_CEILING_EXCEEDED&#39; });
  }
  if (user &amp;&amp; userIdx &gt;= 0) {
    const userCap = user.accountAgeHours &lt; 24 ? 5 : 20;
    const userCount = Number(results?.[userIdx]?.[1] ?? 0);
    if (userCount &gt; userCap) {
      return res.status(429).set(&#39;Retry-After&#39;, &#39;60&#39;).json({
        code: user.accountAgeHours &lt; 24 ? &#39;NEW_ACCOUNT_RAMP_LIMIT&#39; : &#39;USER_TIER_LIMIT&#39;,
      });
    }
  }
  if (domIdx &gt;= 0) {
    const domCount = Number(results?.[domIdx]?.[1] ?? 0);
    if (domCount &gt; DOMAIN_VELOCITY_LIMIT) {
      return res.status(429).set(&#39;Retry-After&#39;, &#39;60&#39;).json({ code: &#39;TARGET_DOMAIN_VELOCITY&#39; });
    }
  }

  <span class="tok-comment">// 4. Persist link in PostgreSQL (links / custom_aliases) + enqueue Layer 2 async scan</span>
  const status = safety.action === &#39;QUARANTINE_SCAN&#39; ? &#39;quarantine&#39; : &#39;active&#39;;
  const created = await linkRepo.insertLink({ ownerId: user?.id ?? null, longUrl, customAlias, status });
  await redis.xadd(
    &#39;phish:scan:jobs&#39;,
    &#39;MAXLEN&#39;, &#39;~&#39;, &#39;100000&#39;,
    &#39;*&#39;,
    &#39;code&#39;, created.code,
    &#39;url&#39;, longUrl,
    &#39;priority&#39;, status === &#39;quarantine&#39; ? &#39;high&#39; : &#39;normal&#39;,
  );

  return res.status(201).json({ code: created.code, status });
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — copying <code>app.set(&#39;trust proxy&#39;, true)</code> or limiting writes purely by IP.</strong> Setting <code>trust proxy: true</code> trusts the leftmost <code>X-Forwarded-For</code> value that the attacker themselves wrote — letting a bot spoof a new IP on every single request and bypass your IP limiter completely (see <a href="/courses/api-design/learn?lessonSlug=api-5-3-rate-limit">API &amp; System Design — 5.3</a> and <a href="/courses/system-design/learn?lessonSlug=sysd-5-4-dat-dau">Lesson 5.4</a>). Conversely, setting a tiny IP limit without separating authenticated NAT users locks out entire schools, offices, and mobile CGNAT carriers. Count your exact proxy hops (e.g., Cloudflare + nginx = trust Cloudflare&#39;s authenticated <code>CF-Connecting-IP</code> header only from Cloudflare CIDR ranges) and enforce quotas across IP, account tier, and target domain together.</p></div>

<h3>4. What if…? &amp; The attacker&#39;s playbook</h3>

<p>Real systems rarely break on the happy path; they break when dependencies stall or adversaries adapt to your defenses. Walk through four high-severity failure and attack scenarios before shipping:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">What if ClickHouse stalls or falls behind during a viral spike?</div><div class="lz-nsub">The Edge Worker never opens raw TCP to Kafka; inside <code>waitUntil()</code> it sends an HTTP <code>fetch()</code> to an ingest gateway (or Cloudflare Queues/Pipelines), which produces into Kafka/Streams — keeping redirects at <strong>&lt; 25 ms</strong> (if <code>waitUntil()</code> times out, events drop best-effort rather than erroring users). Kafka buffers hours or days of backlog while you scale ClickHouse consumers or raise batch size from 10k to 50k rows, and the dashboard shows the real <code>asOf</code> timestamp instead of failing with <code>500</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Attacker: DNS Rebinding + Redirect Chain to steal cloud IAM credentials</div><div class="lz-nsub">Attacker sets DNS TTL = 0 s so hostname passes Layer 1 with a public IP, then resolves to <code>169.254.169.254</code> when the Layer 2 scanner connects. <strong>Defense:</strong> run scanners in an isolated egress-only VPC with IMDSv2 enforced and firewall rules dropping all private/link-local IPs, manually inspect each hop, and connect directly to the validated IP.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Attacker: Bait-and-Switch after passing initial review</div><div class="lz-nsub">Attacker creates a clean study-notes link, waits 2 hours until it trends on social media, then swaps the destination to a fake bank login. <strong>Defense:</strong> trigger automatic Layer 2 re-scans whenever a link crosses click-velocity thresholds (e.g., 500 clicks/min) plus scheduled sweeps, and couple detection directly to the <a href="/courses/system-design/learn?lessonSlug=sysd-4-3-doc-nhanh">Lesson 4.3</a> <code>451</code> Active Purge.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">What if your dev/staging abuse scanner accidentally runs with production keys?</div><div class="lz-nsub">Recall the real <strong>10/10/2026</strong> incident on <code>cuongthai.com</code> where dev/test jobs touched production R2 and sent real emails. If a test phishing-alert worker uses production purge tokens or threat-reporting APIs, it can falsely block real customer links or spam external registries. <strong>Defense:</strong> mandatory sandboxed no-op adapters for purge, email, and threat-reporting in non-production environments.</div></div></div>
</div>

<p>Also consider <strong>analytics poisoning (bot click fraud)</strong>: a rival or bot farm blasts 2 million requests at one short link to inflate metrics or exhaust your ClickHouse quota. Never trust raw <code>User-Agent</code> headers alone at massive scale — combine known crawler lists, datacenter ASN flags, impossible click-rate heuristics per <code>ip_hash</code>, and Cloudflare Bot Management signals (covered later in <a href="/courses/ddos-protection">DDoS Protection &amp; Traffic Defense</a>). Crucially, keep <code>is_bot = 1</code> rows flagged or sampled in a separate monitoring counter rather than silently deleting all visibility, so your SRE team can still spot scraping attacks.</p>

<h3>5. How teams run this in production</h3>

<p>When a backend team operates LinkScale at a real company, analytics and anti-abuse are never treated as "small extra endpoints" tacked onto the redirect server:</p>

<ul>
  <li><strong>Separate SLOs and failure domains:</strong> Redirects carry a strict <strong>99.99%</strong> availability SLO (<code>p95 &lt; 25 ms</code>); click analytics carries a looser freshness SLO (e.g., <em>95% of clicks visible in dashboards within 60 seconds</em>). A ClickHouse upgrade or Kafka rebalance must never page the redirect team or degrade <code>GET /{code}</code>.</li>
  <li><strong>Privacy by design (GDPR / personal data minimization):</strong> Storing raw visitor IP addresses in ClickHouse for 90 days turns your analytics cluster into a sensitive PII store. Production pipelines hash <code>SHA-256(ip + secret_rotating_salt)</code> inside the ingest consumer and discard the raw IP immediately. Crucially, the <strong>salt must remain secret</strong> (stored in KMS/Vault, never in ClickHouse) and be <strong>permanently destroyed after each cycle</strong> — because IPv4 has only <code>2^32</code> (~4.3 billion) addresses, brute-forcing every IPv4 hash is cheap (minutes on a GPU) if the salt leaks or is omitted. Also weigh the rotation-cadence trade-off: a daily rotating salt gives accurate unique-visitor counts <em>within each day</em> (merging multiple days overcounts returning visitors); if product needs cross-day 7-day or 30-day uniques via sketches (<code>uniqState</code> / <code>uniqHLL12State</code>), rotate the salt weekly or monthly — accepting a wider behavior-correlation window during that cycle.</li>
  <li><strong>Tiered abuse operations &amp; appeals workflow:</strong> Automated scanners always have false positives (e.g., a legitimate startup launching on a 2-day-old domain). High-confidence matches (<code>risk ≥ 70</code> or verified Safe Browsing hits) trigger immediate <code>451</code> + Active Purge; medium-risk links (<code>45–69</code>) display an interstitial preview page (<em>"You are leaving go.labflow.edu.vn for …"</em>) instead of silent blocking, and every block logs an immutable audit trail + an appeal form for owners.</li>
  <li><strong>Fail-open vs fail-closed policy when Redis rate limiter degrades:</strong> On <code>POST /v1/links</code>, if the rate-limit Redis node fails, anonymous link creation fails <strong>closed</strong> (<code>503</code> or mandatory Turnstile challenge) to prevent spam floods, while paid/verified API keys fall back to an in-process per-instance limiter (fail-degraded) so legitimate business workflows keep running (we will measure this trade-off in detail in <a href="/courses/system-design/learn?lessonSlug=sysd-5-3-phan-tan">Lesson 5.3</a>).</li>
  <li><strong>Phased rollout of ClickHouse &amp; cost guardrails:</strong> Teams do not launch with a 12-node ClickHouse cluster on day one. Start with Redis Streams → batched PostgreSQL rollups on 1 VPS, set alerts on ingestion lag and disk usage (&gt; 75% warning), and migrate to ClickHouse once raw click volume crosses tens of millions of rows per day or analytical queries begin hurting OLTP p99.</li>
</ul>

<h3>6. What interviewers will ask</h3>

<ol>
  <li><strong>Intern / Fresher — "Why not run <code>UPDATE links SET clicks = clicks + 1</code> inside <code>GET /{code}</code>?"</strong>
    <p><em>Model answer:</em> A single viral link turns that row into a hot row lock in PostgreSQL, adds disk/WAL overhead to every read, and gives you only a single counter with no breakdown by hour, country, or unique visitors. Instead, return <code>302</code> immediately, emit a click event asynchronously to a log (Kafka or Redis Streams), and let micro-batch workers clean bots and update an OLAP store like ClickHouse.</p>
    <p><em>Follow-up "why":</em> "If events are asynchronous, what happens if a worker crashes mid-batch?" → Explain that ClickHouse has no unique primary-key constraint, and block deduplication (on by default only for replicated tables) only drops identical blocks, so crashing after <code>INSERT</code> and before committing the Kafka offset can insert duplicates if the replayed batch has different boundaries. Production answers: (1) commit Kafka offset <em>after</em> <code>INSERT</code> and always rebuild deterministic offset ranges with a fixed <code>insert_deduplication_token</code>; (2) deduplicate at the consumer via Redis <code>SET NX</code> on <code>event_id</code> with a short TTL; or (3) use <code>ReplacingMergeTree</code> for raw rows / accept a tiny error margin because analytics rollups are inherently approximate.</p>
    <p><em>Common mistake:</em> Saying "I will just use <code>Promise</code> without <code>await</code> in Express and call it done" — forgetting that an unawaited promise dies on container restart/deploy and loses every in-flight event with no backpressure.</p>
  </li>
  <li><strong>1–2 years — "Why did you choose ClickHouse over PostgreSQL for click analytics, and what breaks if you insert every click directly into ClickHouse?"</strong>
    <p><em>Model answer:</em> At 10 billion clicks/month, PostgreSQL row storage + B-tree indexes would balloon past ~66 TiB/year per replica and choke on 38,580 writes/s plus analytical <code>GROUP BY</code> scans. ClickHouse&#39;s columnar storage compresses repetitive columns (~8× reference) and Materialized Views pre-aggregate hourly rollups so dashboards run dozens of times faster. However, inserting 1 row per click triggers <code>Too many parts</code> — so consumers must flush micro-batches of ~10,000 rows (dropping 38,580 INSERT/s to ~3.9 INSERT/s).</p>
    <p><em>Follow-up "why":</em> "How do you count unique visitors across 7-day or 30-day ranges without scanning raw rows?" → Store <strong>approximate distinct-counting sketches</strong> (<code>uniqState(ip_hash)</code> using ClickHouse&#39;s adaptive sampling; use <code>uniqHLL12State</code> for true HyperLogLog) in the hourly <code>AggregatingMergeTree</code> rollup and merge them with <code>uniqMerge()</code> at query time (see HyperLogLog in <a href="/courses/redis/learn?lessonSlug=rd-3-4-hyperloglog">Redis 3.4</a>; <a href="/courses/system-design/learn?lessonSlug=sysd-10-3-bang-xep-hang">Lesson 10.3</a> also revisits approximate counters). Always add the salt catch: with a daily rotating salt, <code>uniqMerge</code> is exact per day and overcounts repeat visitors across days; true 7-day or 30-day cross-day uniques require rotating the secret salt weekly or monthly with the corresponding privacy trade-off.</p>
    <p><em>Common mistake:</em> Putting raw clicks in ClickHouse without a retention TTL or claiming ClickHouse supports fast single-row <code>UPDATE</code>s for click counters.</p>
  </li>
  <li><strong>2–3 years — "An attacker submits a clean page at creation time, then switches it to a phishing site two hours later. How does your design stop that without slowing down <code>POST /v1/links</code>?"</strong>
    <p><em>Model answer:</em> Split defense into two layers. Layer 1 stays strictly synchronous and local (SLO &lt; 5 ms: URL syntax, private-IP/loop checks, local SHA-256 hash-prefix blocklist, Punycode/typosquatting quarantine). Layer 2 runs asynchronously in an isolated egress worker that follows redirects manually (re-checking resolved IPs on every hop to stop DNS rebinding/SSRF), combines <strong>rotating residential proxies + a real headless browser</strong> to defeat scanner-aware cloaking on traffic spikes (&gt; 500 clicks/min), and feeds user reports from <code>POST /v1/links/{code}/report</code> into a high-priority scan queue — flipping malicious links to blocked (LinkScale&#39;s <code>451</code> convention, or warning interstitial + <code>403</code>/<code>410</code> in practice) and firing Active Purge across Edge/L1/L2 caches.</p>
    <p><em>Follow-up "why":</em> "Why not call Google Safe Browsing synchronously on every <code>POST /v1/links</code>?" → External RTT blows write p95, creates an availability dependency, and leaks private user URLs unless you sync hash prefixes locally.</p>
    <p><em>Common mistake:</em> Writing <code>await fetch(req.body.url)</code> directly inside the Express API server without SSRF isolation or re-scanning after creation.</p>
  </li>
  <li><strong>Senior (3+ years) — "A botnet uses 500 residential IPs and 500 newly registered accounts, each creating only 3 short links per minute pointing to a phishing domain. Meanwhile, 100 legitimate students share one campus NAT IP. How do you stop the botnet without blocking the students?"</strong>
    <p><em>Model answer:</em> Single-dimension IP throttling fails both groups. Use a multi-dimensional policy: deduplicate identical <code>(user_id, url)</code> pairs before deducting quota, raise the IP burst ceiling for authenticated users behind shared NAT while limiting per-<code>user_id</code> with trust ramp-up for accounts &lt; 24 h old, and enforce a <strong>Target Domain Velocity limit keyed by registrable domain (<code>eTLD+1</code> via Public Suffix List)</strong> on unverified destination domains (e.g., max 15 new short links/min platform-wide, stopping subdomain rotation like <code>a1.evil.com</code>, <code>a2.evil.com</code>). Pair it with domain-owner verification and manual review so a rival cannot grief a legitimate unverified domain by pumping 15 links/min.</p>
    <p><em>Follow-up "why":</em> "What if the attacker registers 50 different domains pointing to the same phishing server IP or nameserver?" → Extend velocity tracking from <code>target_domain</code> to resolved <code>target_asn</code> / <code>target_ip</code> and TLS certificate fingerprint inside Layer 2 workers.</p>
    <p><em>Common mistake:</em> Relying only on IP rate limits or CAPTCHA on every request (which ruins API usability and fails against distributed botnets or cheap CAPTCHA-solving farms).</p>
  </li>
</ol>

<h3>7. Step-by-step hands-on run</h3>

<p>Run all three scripts directly on your machine (Node 22.13+ or Node 24/26; on older Node 22.5–22.12 add <code>--experimental-sqlite</code> for Demos 1 and 2). Zero external packages or running servers are required:</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Click analytics sizing + SQLite micro-batch vs raw scan benchmark</span>
node chay/sysd-4-4-thong-ke-chong-lam-dung/01-pipeline-click-va-clickhouse.mjs

<span class="tok-comment"># 2. Two-layer phishing defense + DNS rebinding + t=2h Bait-and-Switch re-scan</span>
node chay/sysd-4-4-thong-ke-chong-lam-dung/02-phong-thu-phishing-hai-lop.mjs

<span class="tok-comment"># 3. Multi-dimensional POST /v1/links rate limiter + NAT &amp; botnet simulation</span>
node chay/sysd-4-4-thong-ke-chong-lam-dung/03-rate-limit-tao-link-va-chong-spam.mjs</code></pre>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Scale analytics to 25 billion clicks/month &amp; tighten TTL:</strong> Run <code>MONTHLY_CLICKS=25000000000 RAW_RETENTION_DAYS=30 CH_BATCH_ROWS=25000 node chay/sysd-4-4-thong-ke-chong-lam-dung/01-pipeline-click-va-clickhouse.mjs</code>. Observe how raw ClickHouse disk drops below <code>1 TiB</code> per replica despite 2.5× traffic, while increasing batch size keeps ClickHouse writes at ~<code>3.9 INSERT/s</code>.</li>
    <li><strong>Test Bait-and-Switch sensitivity:</strong> Run <code>RISK_BLOCK_THRESHOLD=50 SIMULATE_BAIT_SWITCH=0 node chay/sysd-4-4-thong-ke-chong-lam-dung/02-phong-thu-phishing-hai-lop.mjs</code>. Compare the <code>t=2h</code> output and total Active Purge commands (<code>4</code> instead of <code>5</code>) when <code>c12Bait</code> never swaps its destination.</li>
    <li><strong>Tighten botnet &amp; spam cost modeling:</strong> Run <code>DOMAIN_VELOCITY_LIMIT=5 IP_NAIVE_LIMIT=10 SPAM_LINKS_PER_HOUR=1000000 node chay/sysd-4-4-thong-ke-chong-lam-dung/03-rate-limit-tao-link-va-chong-spam.mjs</code>. Check how naive IP blocking falsely rejects <code>87.5%</code> (70/80) of campus students while Target Domain Velocity stops <code>145/150</code> botnet requests.</li>
    <li><strong>Design note for your capstone / LabFlow:</strong> Write a 6-line decision note deciding when your project moves from "Redis Stream → PostgreSQL hourly rollup" to "Kafka → ClickHouse", stating the exact click/s and disk-usage trigger thresholds.</li>
  </ol>
  <p><strong>Done when:</strong> Demo 1 prints <code>~0.91 TiB/ban sao</code> for 30-day ClickHouse raw storage and <code>3.9 INSERT/s</code>; Demo 2 with <code>SIMULATE_BAIT_SWITCH=0</code> keeps <code>c12Bait</code> at <code>status=active</code> with <code>4 lenh ngat 451</code>; Demo 3 blocks <code>145/150</code> botnet links with <code>0.0%</code> false blocks on the lecture-hall NAT.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">OLAP Columnar Store</span><span class="v">Analytical database (like ClickHouse) storing values column-by-column for high compression and fast aggregation scans.</span></div>
  <div class="kv"><span class="k">Micro-batching</span><span class="v">Buffering thousands of events and flushing them in one bulk INSERT to avoid ClickHouse&#39;s <code>Too many parts</code> failure.</span></div>
  <div class="kv"><span class="k">Materialized View Rollup</span><span class="v">Pre-aggregated summary table updated incrementally as batches arrive, speeding up dashboard queries by orders of magnitude.</span></div>
  <div class="kv"><span class="k">Hash-Prefix Blocklist</span><span class="v">Local lookup table storing short SHA-256 prefixes of malicious hosts so Layer 1 checks run in microseconds without leaking user URLs.</span></div>
  <div class="kv"><span class="k">Bait-and-Switch / Cloaking</span><span class="v">Serving clean content at creation time (or to detected scanner IPs/User-Agents) while showing a phishing page to real users once traffic arrives.</span></div>
  <div class="kv"><span class="k">DNS Rebinding</span><span class="v">Attack where a domain resolves to a public IP during validation and flips to an internal/metadata IP during the actual HTTP fetch.</span></div>
  <div class="kv"><span class="k">Target Domain Velocity</span><span class="v">Cross-account rate limit keyed by registrable domain (<code>eTLD+1</code>) counting new short links pointing to the same unverified domain per minute.</span></div>
  <div class="kv"><span class="k">Trust Ramp-up</span><span class="v">Assigning stricter write quotas to newly registered accounts (&lt; 24 h) while giving established verified users normal throughput.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Keep redirect hot paths strictly non-blocking: the Edge Worker calls HTTP <code>fetch()</code> inside <code>waitUntil()</code> to an ingest gateway (or Cloudflare Queues/Pipelines, best-effort) → Kafka/Streams → micro-batch consumers (10,000 rows/flush) so 38,580 clicks/s becomes ~<code>3.9 INSERT/s</code> in ClickHouse instead of crashing with <code>Too many parts</code>.</li>
  <li>Over the same 1-year raw horizon, ClickHouse needs ~<code>4.37 TiB</code>/replica vs ~<code>66.36 TiB</code>/year in PostgreSQL (assuming <code>1.9×</code> heap+B-tree bloat — ~15× smaller), and adding a 90-day <code>TTL</code> cuts active raw ClickHouse storage to ~<code>1.09 TiB</code>/replica; filter bots, deduplicate in the consumer or via dedup tokens, hash IPs with a secret salt destroyed after rotation (daily/weekly/monthly per unique-count window), and serve dashboards from 5-year hourly rollups (measured <strong>68.6× faster</strong> in Demo 1) with <code>asOf</code>.</li>
  <li>Defend against phishing in two layers: Layer 1 runs synchronously within an SLO of <code>&lt; 5 ms</code> (measured <code>0.082 ms/URL</code> in Demo 2: syntax, private-IP/loop checks, local SHA-256 hash-prefix blocklist, Punycode/typosquatting quarantine); Layer 2 scans asynchronously inside an isolated egress VPC.</li>
  <li>Always re-validate resolved IPs on every manual redirect hop to defeat SSRF/DNS rebinding, re-scan via rotating residential proxies + headless browsers to beat cloaking, expose <code>POST /v1/links/{code}/report</code> into a high-priority scan queue, and fire <a href="/courses/system-design/learn?lessonSlug=sysd-4-3-doc-nhanh">Lesson 4.3</a>&#39;s Active Purge (LinkScale&#39;s <code>451</code> convention; production commonly uses a warning interstitial + <code>403</code>/<code>410</code>).</li>
  <li>Protect <code>POST /v1/links</code> with multi-dimensional rate limits — per-user URL deduplication before quota checks, NAT-aware IP ceilings, account tiers with new-account ramp-up, and Target Domain Velocity by <code>eTLD+1</code> (Public Suffix List) with verified-domain exemptions — stopping subdomain-rotating botnets without falsely blocking shared campus Wi-Fi users.</li>
  <li>Next step: put all four lessons of Chapter 4 together in <a href="/courses/system-design/learn?lessonSlug=sysd-4-5-lab">Lesson 4.5 — Chapter 4 Lab &amp; Project Milestone 4</a>, then dive deep into distributed rate-limiter algorithms and Redis Lua in <a href="/courses/system-design/learn?lessonSlug=sysd-5-1-thuat-toan">Chapter 5</a>.</li>
</ul>

<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation (Streams, Pipelines &amp; HyperLogLog)</span><span class="lc-sub">Reference for Redis Streams consumer groups, pipeline batching, and probabilistic unique counting.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Official Documentation</span><span class="lc-sub">Understand OLTP row storage, WAL, and indexing trade-offs when deciding when to split click analytics out of PostgreSQL.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders&#39; Library</span><span class="lc-sub">Production patterns on load shedding, decoupling asynchronous pipelines, and isolating blast radius under abuse.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google Site Reliability Engineering (SRE) Book</span><span class="lc-sub">Authoritative guide to separating SLOs across critical hot paths and asynchronous data pipelines.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Documentation</span><span class="lc-sub">Reference for <code>node:sqlite</code>, <code>URL</code> parsing, and <code>node:crypto</code> SHA-256 hashing used in this lesson&#39;s demos.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 4 · Bài 4.4 · Case study: rút gọn link ở quy mô lớn</span>
<h2>Thống kê 10 tỉ lượt click/tháng và phòng thủ chống lạm dụng hai lớp</h2>
<p class="lead">Qua <a href="/courses/system-design/learn?lessonSlug=sysd-4-1-yeu-cau-uoc-luong">Bài 4.1</a> đến <a href="/courses/system-design/learn?lessonSlug=sysd-4-3-doc-nhanh">Bài 4.3</a>, chúng ta đã dựng <strong>LinkScale</strong> (<code>go.labflow.edu.vn</code>) đủ sức chuyển hướng <strong>10 tỉ lượt click/tháng</strong> (<strong>38.580 lượt đọc/giây lúc đỉnh</strong>) với SLO toàn cầu <strong>p95 &lt; 25 ms</strong>. Nhưng còn hai bài toán có thể đánh sập hệ rút gọn link chỉ sau một đêm: một là biến 38.580 click/giây thành biểu đồ quốc gia, thiết bị và khách truy cập duy nhất mà không làm chết CSDL; hai là ngăn kẻ lừa đảo (phisher) và bot spam huỷ hoại uy tín tên miền ngắn của bạn. Học xong bài này, bạn sẽ ước lượng được đường ống thống kê bất đồng bộ <strong>Edge → Ingest Gateway/Queues → Kafka/Stream → Gom lô → ClickHouse</strong> và tự đo trên SQLite thấy bảng tổng hợp nhanh hơn quét thô tới <strong>68,6×</strong>, dựng được <strong>hệ chặn link lừa đảo 2 lớp</strong> bắt sống SSRF, DNS rebinding và trò <strong>treo đầu dê bán thịt chó (Bait-and-Switch)</strong> để kích hoạt nút ngắt <code>451</code>, và thiết kế <strong>rate limit đa chiều</strong> cho <code>POST /v1/links</code> chặn được botnet phân tán mà không khoá oan cả giảng đường dùng chung Wi-Fi NAT.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/api-design/learn?lessonSlug=api-11-2-chuyen-huong">API &amp; System Design — 11.3 Phỏng vấn: rút gọn link (2)</a> (đo 301 với 302 trên Chromium, so sánh <code>UPDATE clicks</code> đồng bộ với Redis <code>XADD</code> và khung trả lời phỏng vấn cơ bản về blocklist/<code>410</code>), <a href="/courses/api-design/learn?lessonSlug=api-5-3-rate-limit">API &amp; System Design — 5.3 Giới hạn tần suất và hạn mức</a> (xô token cơ bản, header <code>RateLimit</code> và bẫy <code>trust proxy</code>), <a href="/courses/web-security/learn?lessonSlug=sec-6-1-ssrf">Web Security — 6.1 SSRF</a> (lỗ hổng khi server tự đi tải URL hộ kẻ tấn công), và <a href="/courses/redis/learn?lessonSlug=rd-8-2-stream">Redis — 8.2 Stream</a> cùng <a href="/courses/redis/learn?lessonSlug=rd-3-4-hyperloglog">3.4 HyperLogLog</a>. Bài này không lặp lại phần nền đó mà đi sâu vào pipeline nạp ClickHouse ở quy mô thật, hệ chống phishing hai lớp có tái quét, và chính sách chống spam đường ghi có số liệu.</p></div>

<h3>1. Đường ống thống kê click bất đồng bộ: từ Biên (Edge) về ClickHouse</h3>

<p>Ở <a href="/courses/system-design/learn?lessonSlug=sysd-4-3-doc-nhanh">Bài 4.3</a>, chúng ta đã đo thấy chỉ cần <code>await</code> một thao tác ghi thống kê 18 ms ngay trong Cloudflare Worker là độ trễ trung vị tăng gấp đôi và trượt thẳng SLO <code>p95 &lt; 25 ms</code>. Vì vậy mọi lượt chuyển hướng bắt buộc trả <code>302 Found</code> ngay lập tức rồi bắn sự kiện click theo kiểu <strong>bất đồng bộ (asynchronous)</strong>. Lưu ý kỹ một chi tiết hạ tầng hay bị bỏ sót: <strong>Cloudflare Worker không mở được kết nối TCP trần trực tiếp tới Kafka</strong>. Thay vào đó, trong <code>ctx.waitUntil()</code>, Worker gọi HTTP <code>fetch()</code> tới một <strong>ingest gateway</strong> (dịch vụ thu nhận gom lô rồi mới ghi sang Kafka) hoặc đẩy vào <strong>Cloudflare Queues / Pipelines</strong> để chuyển tiếp vào Kafka. Đây cũng là điểm chấp nhận lọt sự kiện có chủ đích: nếu <code>waitUntil()</code> quá hạn thực thi hoặc gọi HTTP tới gateway bị timeout, sự kiện có thể bị bỏ qua — vì thống kê click chỉ cần kiểu <strong>"tốt nhất có thể" (best-effort)</strong> để bảo vệ tuyệt đối độ trễ <code>302</code>. Câu hỏi khó bắt đầu <em>sau khi</em> sự kiện vào được hàng đợi: <strong>10 tỉ sự kiện mỗi tháng</strong> sẽ đi đâu, làm sao lọc bỏ bot cào dữ liệu và các bản gửi trùng do retry mạng, và làm sao <code>GET /v1/links/{code}/stats</code> trả kết quả trong vài mili-giây?</p>

<p><strong>Liên tưởng đời thường:</strong> Hãy tưởng tượng quầy thu ngân siêu thị giờ cao điểm (<strong>đường nóng chuyển hướng — hot path</strong>). Việc duy nhất của thu ngân là quét mã vạch và cho khách qua trong vài giây. Không ai bắt thu ngân dừng cả hàng dài, chạy lên phòng kế toán tầng trên ghi tay từng hoá đơn vào cuốn sổ da theo từng nhãn hàng và quận huyện. Thay vào đó, máy tính tiền thả bản sao hoá đơn vào một ống trượt kín (<strong>nhật ký sự kiện — event log / Kafka</strong>). Cứ vài giây, nhân viên kế toán gom cả xấp 10.000 hoá đơn một lượt, loại bỏ phiếu in thử (<strong>lọc bot</strong>), bỏ các tờ in lặp do kẹt giấy (<strong>khử trùng lặp — deduplication</strong>), rồi cộng dồn vào bảng tổng hợp theo giờ trong kho phân tích (<strong>ClickHouse</strong>).</p>

<p>Vì sao không lưu sự kiện click ngay trong PostgreSQL đang chứa bảng <code>links</code>? Vì thống kê click thuộc nhóm <strong>OLAP</strong> (<em>Online Analytical Processing</em> — xử lý phân tích trực tuyến: ghi nối tiếp cực lớn, đọc quét cột để <code>GROUP BY</code>), còn tạo và tra cứu link thuộc nhóm <strong>OLTP</strong> (<em>Online Transactional Processing</em> — xử lý giao dịch trực tuyến: tra theo khoá chính, cập nhật từng dòng, xem <a href="/courses/system-design/learn?lessonSlug=sysd-3-1-csdl">Bài 3.1</a>). PostgreSQL lưu theo dòng trên các trang 8 KB kèm chỉ mục B-tree; khi quét hàng triệu dòng click của một link nóng, nó phải đọc cả các cột không cần thiết, xả WAL liên tục và tranh I/O đĩa với <code>POST /v1/links</code>. <strong>ClickHouse</strong> lưu từng cột riêng thành các khối đã sắp xếp và nén (<em>columnar storage</em> — lưu trữ theo cột), nhờ đó những cột lặp giá trị như <code>country = &#39;VN&#39;</code> hay <code>device = &#39;mobile&#39;</code> nén gọn đáng kể và truy vấn chỉ đọc đúng cột biểu đồ cần. Bạn sẽ học sâu về bên trong ClickHouse, nạp streaming từ Kafka và thiết kế kho dữ liệu ở khoá <a href="/courses/data-engineering">Data Engineering</a>.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1 · Phát</span><span class="lz-t">Edge <code>waitUntil()</code> → Gateway</span><span class="lz-d">Trả <code>302</code> ngay. Vì Worker không mở được TCP tới Kafka, tác vụ nền gọi HTTP <code>fetch()</code> tới ingest gateway (hoặc Cloudflare Queues/Pipelines) để đẩy sự kiện vào Kafka — chấp nhận rơi best-effort nếu <code>waitUntil()</code> quá hạn.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2 · Đệm</span><span class="lz-t">Kafka / Redis Streams</span><span class="lz-d">Nhật ký chỉ ghi thêm (append-only log) do ingest gateway ghi vào, hấp thụ xung đỉnh 10× (38.580 sự kiện/s) và tách biệt độ trễ chuyển hướng khỏi bảo trì kho phân tích (xem <a href="/courses/system-design/learn?lessonSlug=sysd-3-3-hang-doi">Bài 3.3</a>).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3 · Làm sạch</span><span class="lz-t">Worker gom lô nhỏ</span><span class="lz-d">Consumer kéo 10.000 sự kiện (hoặc mỗi 2 giây), lọc bot, khử trùng <code>event_id</code> ở tầng consumer (vd Redis <code>SET NX</code> có TTL) hoặc gắn dedup token theo lô Kafka, và băm IP với muối bí mật xoay theo chu kỳ (ngày/tuần/tháng tuỳ cửa sổ đếm duy nhất).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4 · Lưu</span><span class="lz-t">ClickHouse + Rollup MV</span><span class="lz-d">Một lệnh <code>INSERT</code> cả lô ghi vào bảng cột nén <code>click_events</code> (TTL 90 ngày), đồng thời Materialized View tự cộng dồn vào bảng <code>click_hourly_rollup</code> (TTL 5 năm).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5 · Đọc</span><span class="lz-t">Dashboard API + <code>asOf</code></span><span class="lz-d"><code>GET /v1/links/{code}/stats</code> chỉ đọc bảng rollup đã gộp sẵn trong vài mili-giây và trả kèm dấu thời gian <code>asOf</code> để giao diện báo rõ độ trễ (vd "cập nhật 20 giây trước").</span></div>
</div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">OLTP · PostgreSQL</span><span class="lz-v">Nguồn sự thật duy nhất cho <code>links</code>, <code>custom_aliases</code>, hạng tài khoản và trạng thái chặn (<code>451</code>). Không ghi bất kỳ dòng click thô nào vào đây.</span></div>
  <div class="lz-layer"><span class="lz-k">Đệm · Kafka</span><span class="lz-v">Chia phân vùng (partition) theo <code>code</code> hoặc xoay vòng; giữ sự kiện thô 3–7 ngày để chạy lại (replay) nếu worker có lỗi code.</span></div>
  <div class="lz-layer"><span class="lz-k">OLAP Thô · ClickHouse</span><span class="lz-v">Bảng <code>click_events</code> (<code>MergeTree</code>, chia phân vùng theo tháng, sắp xếp <code>(code, ts)</code>). Tự động xoá dữ liệu quá 90 ngày bằng <code>TTL</code> để khoá trần chi phí đĩa.</span></div>
  <div class="lz-layer"><span class="lz-k">OLAP Gộp · MV</span><span class="lz-v">Bảng <code>click_hourly_rollup</code> (<code>AggregatingMergeTree</code>, TTL 5 năm) giữ số liệu theo giờ, quốc gia, thiết bị và sketch đếm duy nhất gần đúng (<code>uniqState</code>; muốn HLL đúng nghĩa thì dùng <code>uniqHLL12State</code>) tốn rất ít đĩa.</span></div>
</div>

<p>Con số trước, phần cứng sau. Demo 1 (<code>chay/sysd-4-4-thong-ke-chong-lam-dung/01-pipeline-click-va-clickhouse.mjs</code>) trước tiên tính băng thông nạp, dung lượng đĩa PostgreSQL vs ClickHouse và số lệnh <code>INSERT/s</code> cho <strong>10 tỉ click/tháng</strong>, rồi chạy đo thật trên <code>node:sqlite</code> (<code>DatabaseSync</code>) với <strong>20.000 sự kiện click</strong> có lẫn bot (~22%) và gói tin retry gửi trùng <code>event_id</code> (~5%):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-4-4-thong-ke-chong-lam-dung/01-pipeline-click-va-clickhouse.mjs (lõi ước lượng &amp; gom lô rollup)</span>
const avgClicksSec = MONTHLY_CLICKS / (30 * 86_400);
const peakClicksSec = avgClicksSec * PEAK_MULTIPLIER;
const chInsertPerSecBatch = Math.max(1, peakClicksSec / CH_BATCH_ROWS);

<span class="tok-comment">// Worker gom lô: lọc bot, khử trùng event_id, gộp bảng rollup theo giờ trong đúng 1 giao dịch</span>
for (let offset = 0; offset &lt; events.length; offset += BATCH_SIZE) {
  const chunk = events.slice(offset, offset + BATCH_SIZE);
  const agg = new Map();
  dbBatch.exec(&#39;BEGIN IMMEDIATE&#39;);
  for (const e of chunk) {
    if (isBotUa(e.ua)) { filteredBots++; continue; }
    const r = insClean.run(e.event_id, e.ts_hour, e.code, e.country, e.device, e.ip_hash);
    if (r.changes === 0) { dedupDropped++; continue; }
    const k = &#96;&#36;{e.code}|&#36;{e.ts_hour}|&#36;{e.country}&#96;;
    agg.set(k, (agg.get(k) ?? 0) + 1);
  }
  for (const [k, cnt] of agg.entries()) {
    const [code, tsHourStr, country] = k.split(&#39;|&#39;);
    upsertRollup.run(code, Number(tsHourStr), country, cnt);
  }
  dbBatch.exec(&#39;COMMIT&#39;);
}</code></pre>

<div class="out">=== PHAN A: UOC LUONG PIPELINE THONG KE CLICK -&gt; CLICKHOUSE ===
Gia dinh: 10,000,000,000 click/thang | Dinh 10x | Su kien tho 320 B | Nen cot gia dinh 8x | Giu tho 90 ngay
- Toc do su kien:            3,858.0 click/s TB | 38,580.2 click/s dinh
- Bang thong ingest Kafka:   1.18 MiB/s TB | 11.77 MiB/s dinh (0.10 Gbps)
- Du lieu tho (chua nen):    2.91 TiB/thang (34.92 TiB/nam)
- Neu luu PG OLTP (1 nam):   ~66.36 TiB/ban sao (gia dinh phinh 1.9x heap+B-tree) — chua ke hot write lock
- ClickHouse (90 ngay tho):  ~1.09 TiB/ban sao (1 nam tho: ~4.37 TiB) + rollup 1 nam ~134.1 GiB
- Lenh INSERT/s vao CH:      Ghi tung dong = 38,580 INSERT/s (chet Too many parts!) | Gom lo 10,000 dong = 3.9 INSERT/s

=== PHAN B: DO THAT TREN SQLITE (GHI TUNG DONG VS GOM LO + ROLLUP) ===
Tap du lieu: 20,000 su kien (trong do ~4,445 bot, 965 retry trung event_id)
1. Ghi tung dong (autocommit, 0 loc): 57.8 ms | 346,257 ev/s | luu 20,000 dong
2. Gom lo (2,000/lo, 10 TX) + loc/dedup: 29.8 ms | 671,116 ev/s | nhanh hon 1.9x
   -&gt; Loc bo 4,445 bot, khu 710 trung lap -&gt; con 14,845 click nguoi that, nen thanh 1,147 dong rollup
3. Truy van dashboard xK9mP2v (100 lan): Quet tho = 460.5 ms (bao ao 12,030 click) | Doc rollup = 6.7 ms (nhanh hon 68.6x, dung 8,943 click that, 3,893 IP duy nhat)</div>

<p>Đo trong một lần chạy trên máy soạn (macOS arm64, Node 26.8.1 — thời gian trên máy bạn sẽ khác; tỉ lệ nén cột 8× của ClickHouse là giả định tham khảo, thực tế phụ thuộc độ phân tán dữ liệu từng cột). Đọc kỹ bốn bài học rút thẳng từ bảng đo trên:</p>

<ol>
  <li><strong>Băng thông nạp không lớn, nhưng đĩa sẽ nổ nếu thiếu nén cột và TTL:</strong> Ở đỉnh 38.580 click/s × 320 B/sự kiện, băng thông nạp vào Kafka chỉ khoảng <code>11,77 MiB/s</code> (<code>0,10 Gbps</code>) — một cụm Kafka nhỏ gánh rất nhẹ. Nhưng dữ liệu thô tích luỹ tới <code>2,91 TiB/tháng</code> (<code>34,92 TiB/năm</code>). Đặt cùng một kỳ hạn <strong>1 năm thô</strong> để so sánh công bằng: PostgreSQL OLTP phình tới ~<code>66,36 TiB/năm</code> mỗi bản sao (giả định hệ số phình <code>1,9×</code> do lưu trữ heap, header dòng ~24 B và chỉ mục B-tree), trong khi ClickHouse nén theo cột (giả định ~8×) chỉ tốn ~<code>4,37 TiB/năm</code> mỗi bản sao — tức gọn hơn khoảng <strong>15×</strong>! Tiếp đó, đặt thêm <strong>TTL xoá sự kiện thô sau 90 ngày</strong> kéo đĩa thô ClickHouse xuống chỉ còn ~<code>1,09 TiB</code>/bản sao, còn bảng rollup 1 năm tốn ~<code>134,1 GiB</code> (giả định tham khảo: 100 triệu link hoạt động/tháng × 15 dòng rollup/tháng × 12 tháng × 64 B/dòng ÷ 8× nén cột).</li>
  <li><strong>Gom lô nhỏ (micro-batching) là điều kiện sống còn với ClickHouse:</strong> Bắn từng lệnh <code>INSERT</code> một ở tốc độ 38.580 dòng/s sẽ tạo ra hàng chục nghìn thư mục mảnh (part) mỗi giây trên đĩa, khiến ClickHouse báo lỗi chết <code>Too many parts</code> vì tiến trình gộp nền không đuổi kịp. Gom mỗi lô 10.000 dòng kéo số lệnh ghi từ <code>38.580 INSERT/s</code> xuống chỉ còn <strong><code>3,9 INSERT/s</code></strong>!</li>
  <li><strong>Lọc bot và khử trùng đổi hẳn con số nghiệp vụ (và khác biệt khi lên ClickHouse thật):</strong> Với mã nóng <code>xK9mP2v</code>, bảng thô báo ảo <strong>12.030 click</strong> vì đếm luôn bot preview Facebook, script <code>curl</code> và các gói retry gửi trùng <code>event_id</code>. Sau khi lọc bỏ 4.445 bot và khử 710 bản trùng của người thật, con số thực tế chỉ là <strong>8.943 click người thật</strong> từ <strong>3.893 IP duy nhất</strong> — loại bỏ hơn một phần tư số liệu ảo trước khi gửi tới chủ link. Lưu ý khi ra quy mô thật: Demo 1 khử trùng bằng khoá chính <code>PRIMARY KEY</code> của SQLite, còn ClickHouse <code>MergeTree</code> <strong>không có ràng buộc khoá duy nhất</strong> và mặc định không bỏ bản trùng nào (khử trùng theo khối chỉ bật sẵn ở <code>ReplicatedMergeTree</code>; bảng <code>MergeTree</code> thường phải đặt <code>non_replicated_deduplication_window</code> lớn hơn 0, và khi đó cũng chỉ bỏ những khối <code>INSERT</code> <em>y hệt nhau</em>); nếu worker sập sau khi <code>INSERT</code> xong nhưng chưa kịp commit Kafka offset, lô đọc lại có thể bị gom khác ranh giới và gây trùng. Trên production, đội ngũ xử lý bằng một trong ba cách: (a) commit offset <em>sau</em> khi <code>INSERT</code> thành công và luôn gom lại đúng cùng dải offset kèm <code>insert_deduplication_token</code> cố định; (b) khử trùng ở tầng consumer bằng Redis <code>SET NX</code> theo <code>event_id</code> có TTL ngắn (vd 15–30 phút); hoặc (c) dùng <code>ReplacingMergeTree</code> cho bảng thô / chấp nhận sai số trùng cực nhỏ vì thống kê rollup vốn chỉ cần độ chính xác xấp xỉ.</li>
  <li><strong>Bảng rollup gộp sẵn làm dashboard nhanh hơn hàng chục lần:</strong> Ngay cả trên SQLite nằm trong RAM với vỏn vẹn 20.000 dòng, đọc bảng rollup chạy nhanh hơn <strong>68,6×</strong> (<code>460,5 ms → 6,7 ms</code> cho 100 truy vấn) và nén 14.845 dòng sạch thành 1.147 dòng tổng hợp. Trên ClickHouse với hàng tỉ dòng, đó là ranh giới giữa một biểu đồ treo quá thời gian và một biểu đồ mở ra trong 15 mili-giây.</li>
</ol>

<p>Dưới đây là cấu trúc DDL tương ứng trên ClickHouse thật dùng <code>MergeTree</code>, <code>TTL</code> 90 ngày cho bảng thô, <code>TTL</code> 5 năm cho bảng rollup và Materialized View ghi vào <code>AggregatingMergeTree</code> với hàm <code>uniqState</code> — đây là <strong>sketch đếm duy nhất gần đúng</strong> (<code>uniq</code> của ClickHouse dùng thuật toán lấy mẫu thích ứng; nếu muốn HyperLogLog đúng nghĩa thì dùng <code>uniqHLL12</code> / <code>uniqHLL12State</code>). Lưu ý quan trọng về muối băm IP: nếu bạn xoay muối theo <strong>từng ngày</strong>, <code>uniqMerge</code> chỉ cho số khách duy nhất đúng trong <strong>cùng một ngày</strong> (gộp nhiều giờ cùng ngày); nếu gộp sang 7 hay 30 ngày, một người quay lại hôm sau sẽ mang <code>ip_hash</code> khác nên bị cộng dồn thừa thành hai khách. Muốn đếm khách duy nhất xuyên nhiều ngày (7 ngày hay 30 ngày), bạn phải xoay muối chậm hơn (theo tuần hoặc theo tháng) — đổi lại cửa sổ có thể liên kết các lượt bấm của cùng một người sẽ dài hơn (xem đánh đổi riêng tư ở Mục 5). <em>(Đoạn SQL ClickHouse này không chạy trong bài — cần máy chủ ClickHouse; hành vi gom lô và bảng rollup tương đương đã được đo thật ở Demo 1 phía trên.)</em></p>

<pre><code class="language-sql"><span class="tok-comment">-- Lược đồ ClickHouse minh hoạ (không chạy trong sandbox; cần máy chủ ClickHouse)</span>
<span class="tok-comment">-- 1. Bảng sự kiện click thô: lưu theo cột nén + tự xoá sau 90 ngày bằng TTL</span>
CREATE TABLE click_events (
  event_id     UUID,
  ts           DateTime64(3, &#39;UTC&#39;),
  code         String,
  country      LowCardinality(FixedString(2)),
  device       LowCardinality(String),
  referrer_dom LowCardinality(String),
  ip_hash      UInt64,
  is_bot       UInt8
)
ENGINE = MergeTree
PARTITION BY toYYYYMM(ts)
ORDER BY (code, ts, event_id)
TTL toDateTime(ts) + INTERVAL 90 DAY DELETE;

<span class="tok-comment">-- 2. Bảng tổng hợp theo giờ giữ 5 năm (có TTL rõ ràng, nhẹ đĩa, truy vấn dashboard siêu nhanh)</span>
CREATE TABLE click_hourly_rollup (
  code              String,
  hour_bucket       DateTime(&#39;UTC&#39;),
  country           LowCardinality(FixedString(2)),
  device            LowCardinality(String),
  human_clicks      SimpleAggregateFunction(sum, UInt64),
  unique_ip_sketch  AggregateFunction(uniq, UInt64)
)
ENGINE = AggregatingMergeTree
PARTITION BY toYYYYMM(hour_bucket)
ORDER BY (code, hour_bucket, country, device)
TTL hour_bucket + INTERVAL 5 YEAR DELETE;

<span class="tok-comment">-- 3. Materialized View tự động cập nhật bảng rollup cho mỗi lô INSERT mới</span>
CREATE MATERIALIZED VIEW mv_click_hourly_rollup
TO click_hourly_rollup AS
SELECT
  code,
  toStartOfHour(ts)  AS hour_bucket,
  country,
  device,
  count()            AS human_clicks,
  uniqState(ip_hash) AS unique_ip_sketch
FROM click_events
WHERE is_bot = 0
GROUP BY code, hour_bucket, country, device;

<span class="tok-comment">-- 4. Truy vấn Dashboard: gộp sketch đếm duy nhất gần đúng (uniq; muốn HLL thật dùng uniqHLL12Merge)</span>
<span class="tok-comment">-- Lưu ý: với muối đổi theo ngày, uniqMerge chỉ đúng trong từng ngày; muốn đếm xuyên 7/30 ngày cần xoay muối theo tuần/tháng</span>
SELECT
  hour_bucket,
  country,
  sum(human_clicks)             AS clicks,
  uniqMerge(unique_ip_sketch)   AS approx_unique_visitors
FROM click_hourly_rollup
WHERE code = &#39;xK9mP2v&#39;
  AND hour_bucket &gt;= now() - INTERVAL 1 DAY
GROUP BY hour_bucket, country
ORDER BY hour_bucket;</code></pre>

<p><strong>Đọc nhanh các khái niệm mới trong DDL ClickHouse trên</strong> (để bạn hiểu bản chất thay vì chép máy móc):</p>
<ul>
  <li><code>PARTITION BY toYYYYMM(ts)</code>: gom các thư mục mảnh trên đĩa theo từng tháng, nhờ vậy khi <code>TTL</code> hết hạn ClickHouse chỉ cần xoá trọn phân vùng tháng cũ thay vì viết lại từng dòng.</li>
  <li><code>ORDER BY (code, ts, event_id)</code> là <strong>khoá sắp xếp kiêm chỉ mục thưa (sparse primary index)</strong>: dữ liệu trên đĩa được xếp vật lý theo đúng thứ tự này và chỉ lưu 1 mốc đánh dấu cho mỗi 8.192 dòng. Vì <code>code</code> đứng đầu, truy vấn <code>WHERE code = &#39;xK9mP2v&#39; AND ts &gt;= ...</code> bỏ qua hơn 99,9% khối đĩa mà không tốn B-tree nặng nề.</li>
  <li><code>LowCardinality(...)</code>: mã hoá tự động các chuỗi lặp nhiều (<code>country</code>, <code>device</code>) thành từ điển số nguyên nhỏ để nén gọn hơn và <code>GROUP BY</code> nhanh hơn.</li>
  <li><code>SimpleAggregateFunction</code> so với <code>AggregateFunction</code>: phép cộng đơn giản như <code>sum</code> chỉ cần lưu một số nguyên thẳng (<code>SimpleAggregateFunction</code>), còn hàm phức tạp như <code>uniq</code> phải lưu trạng thái nhị phân trung gian (<code>AggregateFunction</code>) được tạo bằng <code>uniqState()</code> và đọc ra bằng <code>uniqMerge()</code>.</li>
  <li><strong>Materialized View nạp ngay khi <code>INSERT</code></strong>: trong ClickHouse, MV giống như một trigger chạy trên <em>từng lô INSERT mới</em> đổ vào <code>click_events</code> rồi cộng dồn sang <code>click_hourly_rollup</code> — nó <strong>không</strong> tự tính lại dữ liệu cũ đã có trước đó và cũng không quét lại bảng thô khi người dùng mở dashboard.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — bắn 1 lệnh <code>INSERT</code> cho mỗi cú click vào ClickHouse (hoặc đổ sự kiện thô vào PostgreSQL mà không đặt TTL).</strong> ClickHouse ghi mỗi lệnh <code>INSERT</code> thành một thư mục bất biến ("part") trên đĩa rồi gộp ngầm sau. Gửi hàng chục nghìn lệnh <code>INSERT</code> lẻ mỗi giây sẽ đụng lỗi <code>Too many parts</code> và khoá ghi chỉ sau vài giây. Luôn đệm qua Kafka/Redis Streams (hoặc bật hàng đợi <code>async_insert</code>) rồi xả theo lô 5.000–50.000 dòng mỗi 1–5 giây. Và đừng bao giờ để bảng log click không có hạn xoá nằm chung đĩa với PostgreSQL giao dịch — chỉ một tuần có link viral là đầy sạch đĩa.</p></div>

<div class="note-ct"><p><strong>Liên hệ thực tế (<code>cuongthai.com</code>):</strong> Trên một VPS 6 GB RAM đang chạy Cloudflare → nginx → Docker Compose (Next.js, Express, PostgreSQL, Redis), bạn <strong>chưa nên</strong> dựng cụm Kafka + ClickHouse sớm — riêng bộ nhớ nền của chúng sẽ bóp nghẹt 6 GB RAM. Ở quy mô nhỏ (&lt; 100 click/s), đẩy sự kiện vào Redis Stream rồi worker gom lô mỗi 5–10 giây cộng dồn vào một bảng rollup theo giờ trong PostgreSQL là quá gọn. Nhớ lại sự cố thật ngày <strong>18/08/2026</strong> trên <code>cuongthai.com</code> khi đĩa VPS tụt còn 1,8 GB làm chết deploy vì <code>no space left on device</code>: dù lưu ở đâu, hãy đặt TTL dọn dữ liệu cũ và job dọn đĩa định kỳ ngay từ ngày đầu.</p></div>

<h3>2. Chặn link lừa đảo: vì sao kiểm tra lúc tạo là không đủ và phòng thủ 2 lớp</h3>

<p>Dịch vụ rút gọn link là công cụ yêu thích của các nhóm lừa đảo (phishing): thay vì gửi đường dẫn đáng ngờ kiểu <code>http://fpt-hocbong-2026.xyz/verify-otp</code>, kẻ xấu bọc nó đằng sau tên miền uy tín <code>go.labflow.edu.vn/xK9mP2v</code>. Chỉ cần vài chiến dịch lừa đảo lọt lưới và bị người dùng báo cáo, Google Safe Browsing, Microsoft SmartScreen, Gmail hay Zalo có thể đưa <strong>toàn bộ tên miền <code>go.labflow.edu.vn</code></strong> vào danh sách đen — làm chết lây hàng triệu link hợp lệ của mọi sinh viên và giảng viên khác.</p>

<p><strong>Liên tưởng đời thường:</strong> Hãy nghĩ tới cửa soi chiếu sân bay so với đội kiểm tra hậu kiểm. Tại cửa lên máy bay (<strong>Lớp 1 — Kiểm tra đồng bộ ngay tại <code>POST /v1/links</code></strong>), nhân viên soi hộ chiếu, vé và vật cấm hiển nhiên trong vài giây để dòng khách không ùn tắc. Không ai giữ 400 hành khách đứng chờ để gọi điện xác minh từng khách sạn ở nước ngoài xem địa chỉ đó có lừa đảo không. Thay vào đó, đội phân tích chuyên trách (<strong>Lớp 2 — Worker quét bất đồng bộ</strong>) âm thầm rà soát các lịch trình đáng ngờ ở hậu trường — và kiểm tra lại ngay nếu một địa chỉ vốn vắng vẻ bỗng có hàng nghìn người đổ tới (<strong>tái quét khi đột biến click</strong>).</p>

<p>Vì sao chỉ kiểm tra ở Lớp 1 chắc chắn bị qua mặt? Kẻ tấn công thường dùng bốn mánh khoé sau:</p>

<ul>
  <li><strong>Treo đầu dê bán thịt chó (Bait-and-Switch) và Nguỵ trang theo khách (Cloaking):</strong> Với Bait-and-Switch, lúc tạo link ở <code>t = 0</code> máy chủ kẻ xấu trả trang học tập hiền lành (<code>200 OK</code>), đợi hai tiếng sau khi link vượt 500 click/phút mới bật công tắc đổi sang trang giả mạo ngân hàng. Nguy hiểm hơn, <strong>cloaking đúng nghĩa</strong> nhận diện IP trung tâm dữ liệu (datacenter ASN) hoặc <code>User-Agent</code> của bot quét rồi trả trang sạch cho riêng máy quét, trong khi vẫn trả trang lừa đảo cho người dùng thật trên điện thoại — vì thế chỉ tái quét từ IP server cloud là không đủ.</li>
  <li><strong>Chuỗi chuyển hướng nhiều bước (Multi-hop Redirect Chain):</strong> URL nộp vào là một tên miền quảng cáo trung gian hoặc blog bị chiếm quyền hoàn toàn sạch với blocklist, nhưng lại chuyển hướng 302 qua 2–3 bước rồi mới đáp xuống tên miền lừa đảo mới lập.</li>
  <li><strong>Giả dạng ký tự nhìn giống nhau (IDN Homograph &amp; Typosquatting):</strong> Thay chữ cái Latin bằng ký tự Cyrillic/Unicode trông y hệt mã hoá dưới dạng Punycode (<code>xn--...</code>), hoặc đổi chữ <code>l</code> thành số <code>1</code> (<code>labf1ow.edu.vn</code>) để đánh lừa mắt người đọc.</li>
  <li><strong>Tấn công SSRF và DNS Rebinding vào chính bộ quét của bạn:</strong> Nếu backend tự chạy <code>fetch(longUrl)</code> để đọc tiêu đề trang đích, kẻ xấu trỏ DNS về IP công khai ở mili-giây kiểm tra đầu tiên, rồi đổi DNS về <code>169.254.169.254</code> (metadata máy chủ cloud) hoặc <code>10.0.0.15</code> (Redis/API nội bộ) ở bước kết nối thật (hoặc qua bước chuyển hướng <code>302</code> thứ hai!).</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Lớp 1 · Đồng bộ</span><span class="lz-t"><code>POST /v1/links</code> (SLO &lt; 5 ms)</span><span class="lz-d">Phân tích cú pháp <code>http(s)</code> chặt, chặn <code>user:pass@</code>, IP riêng tư/metadata, tự trỏ vòng lặp và tra blocklist tiền tố băm SHA-256 cục bộ (<code>422</code>). Đẩy Punycode/typosquatting sang trạng thái cách ly (<code>quarantine</code>). Tuyệt đối không gọi mạng ngoài ở đây.</span></div>
  <div class="lz-step"><span class="lz-k">Hàng đợi · Nền</span><span class="lz-t">Phishing scan queue</span><span class="lz-d">Đẩy link mới tạo và link cách ly vào cụm worker chạy ở mạng ra (egress) tách biệt hoàn toàn (không chạm được DB/Redis/metadata nội bộ) để giữ SLO ghi <code>p95 &lt; 150 ms</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Lớp 2 · Quét sâu</span><span class="lz-t">Theo hop + Chặn SSRF</span><span class="lz-d">Tự theo dõi thủ công tối đa 5 bước redirect, kiểm tra lại IP sau phân giải DNS ở <strong>từng bước một</strong>. Chấm điểm tuổi tên miền, số tên miền nhảy qua, feed đe doạ và form đăng nhập giả mạo.</span></div>
  <div class="lz-step"><span class="lz-k">Tái quét · Động</span><span class="lz-t">Quét theo lịch &amp; đột biến</span><span class="lz-d">Tái quét link đang sống ở mốc 15 phút, 2 giờ, 24 giờ và tự động quét ngay khi ClickHouse/stream thấy link tăng vọt (&gt; 500 click/phút) để bắt sống Bait-and-Switch.</span></div>
  <div class="lz-step"><span class="lz-k">Chặn · 451</span><span class="lz-t">Kill-Switch Active Purge</span><span class="lz-d">Điểm rủi ro ≥ 70 lập tức chuyển trạng thái sang <code>blocked_abuse</code>, trả HTTP <code>451</code> kèm trang cảnh báo, bắn lệnh Active Purge của <a href="/courses/system-design/learn?lessonSlug=sysd-4-3-doc-nhanh">Bài 4.3</a> xoá sạch cache L2/L1/Edge và gắn cờ tài khoản tạo link.</span></div>
</div>

<p><strong>Lưu ý về mã trạng thái HTTP <code>451</code>:</strong> theo chuẩn RFC 7725, <code>451 Unavailable For Legal Reasons</code> vốn dành cho yêu cầu gỡ bỏ mang tính pháp lý; việc dùng <code>451</code> cho link lừa đảo ở đây là <strong>quy ước riêng của LinkScale</strong> để nhất quán với <a href="/courses/system-design/learn?lessonSlug=sysd-4-3-doc-nhanh">Bài 4.3</a>, còn ngoài thực tế các dịch vụ rút gọn link thường trả trang cảnh báo xen giữa (interstitial) kèm mã <code>403 Forbidden</code> hoặc <code>410 Gone</code>.</p>

<p>Ngoài ra, hai mắt xích bắt buộc phải có khi vận hành chống phishing thật là <strong>chống cloaking có chủ đích</strong> và <strong>kênh báo cáo từ người dùng</strong>: với các link rủi ro cao hoặc đang tăng đột biến click, Worker Lớp 2 cần quét qua <strong>dải IP dân cư luân phiên (rotating residential proxy)</strong> kết hợp <strong>trình duyệt headless thật</strong> (thực thi JavaScript và kiểm tra DOM hiển thị) để kẻ xấu không nhận ra bot quét mà trả trang sạch giả. Song song, hệ thống phải mở endpoint báo cáo lạm dụng công khai như <code>POST /v1/links/{code}/report</code> để người dùng hoặc đội bảo mật báo link đáng ngờ thẳng vào <strong>hàng đợi quét ưu tiên cao</strong> — vì Google Safe Browsing và Gmail thường khoá tên miền dựa trên chính các báo cáo của nạn nhân, nên bạn phải bắt và ngắt link trước khi báo cáo dồn sang họ.</p>

<p>Vì sao Lớp 1 lại dùng <strong>bảng chặn tiền tố băm SHA-256 4 byte cục bộ (hash-prefix blocklist)</strong> thay vì gọi thẳng API kiểm tra đe doạ bên ngoài? Thứ nhất, gọi HTTP ra ngoài cộng thêm 50–300 ms và biến sự cố của bên thứ ba thành lỗi không tạo được link của chính bạn. Thứ hai, gửi nguyên văn mọi URL người dùng tạo ra ngoài sẽ làm rò rỉ các đường dẫn nhạy cảm (như file Google Docs chưa công khai hay báo cáo nội bộ LabFlow). Đồng bộ tiền tố băm về bộ nhớ cục bộ (cùng tư duy bảo vệ quyền riêng tư của Google Safe Browsing Update API) giúp Lớp 1 kiểm tra hàng triệu tên miền độc hại chỉ trong vài micro-giây và chỉ truy vấn sâu khi trùng tiền tố hiếm hoặc ở Worker Lớp 2.</p>

<p>Demo 2 (<code>chay/sysd-4-4-thong-ke-chong-lam-dung/02-phong-thu-phishing-hai-lop.mjs</code>) chạy cả hai lớp phòng thủ trên <code>node:sqlite</code> với 12 URL thực tế — từ giao thức XSS, SSRF metadata cloud, giả mạo userinfo, Punycode, typosquatting bằng khoảng cách Levenshtein, tấn công DNS rebinding ở bước hop 2 về <code>10.0.0.15</code>, chuỗi 3 hop cho tới pha Bait-and-Switch xảy ra ở mốc <code>t = 2h</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-4-4-thong-ke-chong-lam-dung/02-phong-thu-phishing-hai-lop.mjs (lõi Lớp 1 &amp; Lớp 2)</span>
function layer1SyncCheck(rawUrl) {
  let u; try { u = new URL(rawUrl); } catch { return { action: &#39;REJECT_422&#39;, reason: &#39;INVALID_URL_SYNTAX&#39; }; }
  if (u.protocol !== &#39;http:&#39; &amp;&amp; u.protocol !== &#39;https:&#39;) return { action: &#39;REJECT_422&#39;, reason: &#96;FORBIDDEN_SCHEME(&#36;{u.protocol})&#96; };
  if (u.username || u.password) return { action: &#39;REJECT_422&#39;, reason: &#39;USERINFO_PHISHING_TRICK&#39; };
  const host = u.hostname.toLowerCase();
  if (host === OWN_SHORT_DOMAIN) return { action: &#39;REJECT_422&#39;, reason: &#39;SELF_REDIRECT_LOOP&#39; };
  if (isPrivateOrBlockedIp(host)) return { action: &#39;REJECT_422&#39;, reason: &#39;SSRF_PRIVATE_OR_METADATA_IP&#39; };
  const hit = findPrefix.get(sha256Prefix4(host));
  if (hit &amp;&amp; hit.full_domain === host) return { action: &#39;REJECT_422&#39;, reason: &#39;BLOCKLIST_HASH_HIT&#39; };
  const spoof = detectBrandSpoof(host);
  if (spoof) return { action: &#39;QUARANTINE_SCAN&#39;, reason: spoof, riskHint: 55, domain: host };
  return { action: &#39;ALLOW_CREATE&#39;, reason: &#39;PASS_SYNC&#39;, riskHint: 0, domain: host };
}

<span class="tok-comment">// Trong layer2AsyncScan(): kiểm lại IP sau phân giải DNS ở MỌI bước hop + phát hiện đổi đích</span>
if (isPrivateOrBlockedIp(resp.ip)) {
  score = 100; reasons.push(&#96;DNS_REBIND_SSRF(&#36;{resp.ip})&#96;); break;
}
if (linkRow.last_final_url &amp;&amp; linkRow.last_final_url !== currentUrl) {
  score += 35; reasons.push(&#39;BAIT_AND_SWITCH_CHANGED_DEST&#39;);
}</code></pre>

<div class="out">=== DEMO 2: PHONG THU PHISHING 2 LOP + TAI QUET BAIT-AND-SWITCH ===
Nguong chan Lop 2: risk &gt;= 70 | Toi da redirect hop: 5

--- LOP 1: DONG BO TAI POST /v1/links (khong goi mang ngoai) ---
c01Node | ALLOW_CREATE    | PASS_SYNC
c02LabF | ALLOW_CREATE    | PASS_SYNC
c03Xss1 | REJECT_422      | FORBIDDEN_SCHEME(javascript:)
c04Meta | REJECT_422      | SSRF_PRIVATE_OR_METADATA_IP
c05User | REJECT_422      | USERINFO_PHISHING_TRICK
c06Loop | REJECT_422      | SELF_REDIRECT_LOOP
c07Blkl | REJECT_422      | BLOCKLIST_HASH_HIT
c08Puny | QUARANTINE_SCAN | IDN_PUNYCODE_HOMOGRAPH
c09Typo | QUARANTINE_SCAN | TYPOSQUAT_NEAR(labflow.edu.vn)
c10Rebn | ALLOW_CREATE    | PASS_SYNC
c11Hops | ALLOW_CREATE    | PASS_SYNC
c12Bait | ALLOW_CREATE    | PASS_SYNC
Tong thoi gian Lop 1 cho 12 URL: 0.99 ms (trung binh 0.082 ms/URL)

--- LOP 2 (t=0): WORKER BAT DONG BO QUET SAU KHI TAO ---
c01Node | status=active        | risk=  0 | CLEAN
c02LabF | status=active        | risk=  0 | CLEAN
c08Puny | status=blocked_abuse | risk=100 | NEW_DOMAIN(2d)+SUSPICIOUS_LOGIN_FORM
c09Typo | status=blocked_abuse | risk=100 | NEW_DOMAIN(3d)+SUSPICIOUS_LOGIN_FORM
c10Rebn | status=blocked_abuse | risk=100 | DNS_REBIND_SSRF(10.0.0.15)
c11Hops | status=blocked_abuse | risk=100 | DEST_IN_BLOCKLIST(fpt-edu-login.invalid)+CROSS_DOMAIN_HOPS(3)+SUSPICIOUS_LOGIN_FORM
c12Bait | status=active        | risk= 15 | NEW_DOMAIN(4d)

--- LOP 2 (t=2h): TAI QUET LINK TANG DOT BIEN (&gt; 500 click/phut) ---
c01Node | status=active        | risk=  0 | CLEAN
c02LabF | status=active        | risk=  0 | CLEAN
c12Bait | status=blocked_abuse | risk=100 | NEW_DOMAIN(4d)+DEST_IN_BLOCKLIST(fpt-edu-login.invalid)+SUSPICIOUS_LOGIN_FORM+BAIT_AND_SWITCH_CHANGED_DEST

--- KILL-SWITCH ACTIVE PURGE (noi Bai 4.3): 5 lenh ngat 451 ---
PURGE c08Puny -&gt; HTTP 451 | ly do: t=0:NEW_DOMAIN(2d)+SUSPICIOUS_LOGIN_FORM
PURGE c09Typo -&gt; HTTP 451 | ly do: t=0:NEW_DOMAIN(3d)+SUSPICIOUS_LOGIN_FORM
PURGE c10Rebn -&gt; HTTP 451 | ly do: t=0:DNS_REBIND_SSRF(10.0.0.15)
PURGE c11Hops -&gt; HTTP 451 | ly do: t=0:DEST_IN_BLOCKLIST(fpt-edu-login.invalid)+CROSS_DOMAIN_HOPS(3)+SUSPICIOUS_LOGIN_FORM
PURGE c12Bait -&gt; HTTP 451 | ly do: t=2h:NEW_DOMAIN(4d)+DEST_IN_BLOCKLIST(fpt-edu-login.invalid)+SUSPICIOUS_LOGIN_FORM+BAIT_AND_SWITCH_CHANGED_DEST</div>

<p>Đo trên máy soạn (macOS arm64, Node 26.8.1). Toàn bộ Lớp 1 kiểm tra 12 URL chỉ hết <strong>0,99 ms</strong> (trung bình <code>0,082 ms/URL</code>), chặn ngay 5 chiêu tấn công rõ ràng bằng mã <code>422</code> và cách ly trước hai tên miền giả dạng thương hiệu là Punycode (<code>c08Puny</code>) và <code>labf1ow.edu.vn</code> (<code>c09Typo</code>) để chúng không bao giờ kịp phát tán. Sang Lớp 2 tại <code>t = 0</code>, worker bắt sống pha DNS rebinding giấu ở bước hop 2 (<code>c10Rebn → 10.0.0.15</code>) và chuỗi 3 hop (<code>c11Hops</code>). Đắt giá nhất là ca <code>c12Bait</code>: lúc mới tạo chỉ có <code>risk = 15</code> (hoàn toàn sạch), nhưng đợt tái quét lúc <code>t = 2h</code> khi lưu lượng tăng vọt đã bắt quả tang nó lén đổi đích sang <code>fpt-edu-login.invalid</code> và bắn ngay lệnh ngắt <code>451</code> Active Purge.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — gọi thẳng <code>fetch(longUrl)</code> ngay trong container API để quét link hay lấy tiêu đề xem trước.</strong> Thứ nhất, một máy chủ cố tình trả lời chậm có thể treo kết nối hơn hai phút, làm cạn pool kết nối Node.js/nginx và dính lỗi <code>524</code> của Cloudflare. Thứ hai, <code>fetch()</code> mặc định tự động đi theo các mã <code>302</code> mà không kiểm lại IP đích — kẻ xấu chỉ cần qua Lớp 1 bằng một tên miền công khai rồi <code>302</code> đẩy backend của bạn đâm thẳng vào <code>http://169.254.169.254/latest/meta-data/</code> hoặc Redis nội bộ! Luôn chạy bộ quét URL trong một <strong>mạng con chỉ có lối ra (egress-only subnet) tách biệt</strong> có tường lửa chặn mọi dải IP nội bộ RFC 1918/link-local, tắt tự động redirect (<code>redirect: &#39;manual&#39;</code>), và ghim đúng IP đã kiểm ở bước mở socket.</p></div>

<h3>3. Rate limit tạo link: chi phí bất đối xứng, bẫy Wi-Fi NAT và hạn mức đa chiều</h3>

<p>Ở <a href="/courses/system-design/learn?lessonSlug=sysd-5-1-thuat-toan">Chương 5 (Bài 5.1–5.4)</a>, chúng ta sẽ tự thiết kế trọn vẹn một dịch vụ rate limiter phân tán — so sánh 5 thuật toán bằng số đo, viết script Lua nguyên tử trong Redis và chọn chỗ đặt (biên, gateway hay app). Còn ngay trong Chương 4 này, ta giải đúng bài toán đặc thù của hệ rút gọn link: <strong>chính sách rate limit cho <code>POST /v1/links</code> cần đếm những chiều nào, và vì sao luật đơn giản "tối đa 20 link/phút theo IP" lại làm khổ cả sinh viên bình thường lẫn đội bảo mật?</strong></p>

<p><strong>Liên tưởng đời thường:</strong> Hãy tưởng tượng tiệm in trong trường phát tờ rơi miễn phí. Nếu chủ tiệm đặt luật "mỗi cổng ra vào chỉ được in 20 tờ/phút" (chặn thuần IP), thì 40 sinh viên cùng bước ra từ một giảng đường (<strong>dùng chung 1 IP NAT của Wi-Fi trường FPTU</strong>) sẽ bị đuổi về oan dù làm đồ án hoàn toàn nghiêm túc. Tệ hơn, một kẻ spam thuê 50 người đi qua 50 cửa phụ khác nhau (<strong>botnet phân tán</strong>), mỗi người chỉ xin in đúng 3 tờ rơi quảng cáo cùng một số điện thoại lừa đảo, lọt sạch qua luật cửa ra vào! Người chủ tiệm khôn ngoan kết hợp ba luật: kiểm thẻ sinh viên và nới hạn mức cho sinh viên lâu năm (<strong>hạng tài khoản + khởi động niềm tin — trust ramp-up</strong>), nếu cùng một bạn xin in lại đúng tờ vừa in thì đưa bản có sẵn (<strong>khử trùng URL</strong>), và khoá ngay bất kỳ số điện thoại lạ nào đột nhiên xuất hiện trên 15 đơn in khác nhau chỉ trong một phút (<strong>tốc độ tên miền đích — target domain velocity</strong>).</p>

<p>Đường ghi <code>POST /v1/links</code> có tính <strong>bất đối xứng chi phí (asymmetric cost)</strong> cực lớn: kẻ spam chỉ tốn vài xu thuê máy ảo để xả 500.000 link, nhưng hệ thống của bạn phải gánh 5 năm dung lượng PostgreSQL + chỉ mục B-tree, phình bộ nhớ Bloom Filter (đẩy tỉ lệ sai dương vượt ngưỡng 1% ở <a href="/courses/system-design/learn?lessonSlug=sysd-4-3-doc-nhanh">Bài 4.3</a>), đốt tiền gọi API/worker quét phishing Lớp 2, và đối mặt nguy cơ cả tên miền ngắn bị blacklist. Vì thế hệ production luôn chồng <strong>bốn chiều kiểm soát</strong> lên <code>POST /v1/links</code>:</p>

<table>
  <thead>
    <tr>
      <th>Chiều kiểm soát</th>
      <th>Khoá đếm (Key)</th>
      <th>Chống điều gì</th>
      <th>Đánh đổi / lưu ý thực tế</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>1. Khử trùng URL theo người dùng</strong></td>
      <td><code>user_id + sha256(long_url)</code></td>
      <td>Lỗi vòng lặp <code>while(true)</code> của client hay bấm gửi lặp làm phình DB và đốt sạch hạn mức người dùng.</td>
      <td>Chạy <em>trước</em> khi trừ hạn mức; trả lại mã ngắn cũ (<code>200</code>/<code>201</code>) trừ khi người dùng cố tình tạo alias mới cho chiến dịch riêng.</td>
    </tr>
    <tr>
      <td><strong>2. Trần theo IP (biết nhận diện NAT)</strong></td>
      <td>IP thật của client (<code>CF-Connecting-IP</code> / đúng số chặng <code>trust proxy</code>)</td>
      <td>Xả rác ẩn danh và tấn công dò tạo link ở tầng biên/WAF.</td>
      <td>Siết chặt khách ẩn danh (vd 10/phút + Cloudflare Turnstile); mở trần cao hơn (vd 120/phút) cho người đã đăng nhập sau IP NAT trường học/văn phòng.</td>
    </tr>
    <tr>
      <td><strong>3. Hạng tài khoản + Khởi động niềm tin</strong></td>
      <td><code>user_id</code> / <code>api_key</code></td>
      <td>Một tài khoản bị lộ hoặc loạt tài khoản ảo vừa đăng ký xả hàng nghìn link rác.</td>
      <td>Tài khoản mới (&lt; 24 giờ) chỉ được 5/phút (trust ramp-up); Free đã xác thực = 20/phút; Pro/API = 300/phút. Alias tuỳ chỉnh có xô riêng chặt hơn.</td>
    </tr>
    <tr>
      <td><strong>4. Tốc độ tên miền đích</strong></td>
      <td><code>registrable_domain</code> (<code>eTLD+1</code> tra bằng <strong>Public Suffix List</strong>)</td>
      <td>Botnet phân tán (nhiều IP + nhiều tài khoản mới, kể cả xoay subdomain <code>a1.evil.com</code>, <code>a2.evil.com</code>) cùng trỏ về một tên miền lừa đảo.</td>
      <td>Đếm theo <code>eTLD+1</code> thay vì <code>hostname</code> nguyên văn để chống lách bằng subdomain. <strong>Đánh đổi:</strong> đối thủ có thể cố ý bơm 15 link/phút tới một tên miền hợp pháp chưa xác minh để khoá oan tên miền đó với người dùng thật — cần ngoại lệ cho chủ miền đã xác minh (vd DNS TXT / allowlist) và đường duyệt thủ công nhanh.</td>
    </tr>
  </tbody>
</table>

<p>Demo 3 (<code>chay/sysd-4-4-thong-ke-chong-lam-dung/03-rate-limit-tao-link-va-chong-spam.mjs</code>) kiểm chứng bốn luật này qua bốn kịch bản đời thật — Wi-Fi giảng đường FPTU dùng chung NAT, sinh viên lỗi vòng lặp vô hạn, botnet 50 IP + 50 tài khoản mới xoay 150 subdomain khác nhau trên cùng một tên miền đăng ký được (<code>eTLD+1</code>), và bảng ước tính thiệt hại đĩa/tiền nếu để lọt một đợt spam 500.000 link/giờ:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-4-4-thong-ke-chong-lam-dung/03-rate-limit-tao-link-va-chong-spam.mjs (chính sách đa chiều)</span>
checkMultiDim(req) {
  <span class="tok-comment">// 1. Khử trùng cùng user + cùng URL trước khi trừ hạn mức hoặc ghi thêm dòng DB</span>
  const dedupKey = &#96;&#36;{req.userId}|&#36;{req.url}&#96;;
  if (req.userId &amp;&amp; this.userUrlDedup.has(dedupKey)) {
    return { status: 200, reason: &#39;DEDUP_REUSED_CODE&#39;, code: this.userUrlDedup.get(dedupKey) };
  }
  <span class="tok-comment">// 2. Trần IP biết nhận diện NAT: cho phép burst cao hơn với user đã đăng nhập chung Wi-Fi trường</span>
  const ipCap = req.userId ? IP_AUTH_NAT_LIMIT : 10;
  if (this.inc(this.ipCounts, &#96;md:&#36;{req.ip}&#96;) &gt; ipCap) return { status: 429, reason: &#39;IP_CEILING_EXCEEDED&#39; };
  <span class="tok-comment">// 3. Hạng tài khoản + hãm tốc độ tài khoản mới lập dưới 24 giờ (trust ramp-up)</span>
  if (req.userId) {
    const userCap = req.accountAgeHours &lt; 24 ? NEW_ACCOUNT_LIMIT : USER_FREE_LIMIT;
    if (this.inc(this.userCounts, req.userId) &gt; userCap) {
      return { status: 429, reason: req.accountAgeHours &lt; 24 ? &#39;NEW_ACCOUNT_RAMP_LIMIT&#39; : &#39;USER_TIER_LIMIT&#39; };
    }
  }
  <span class="tok-comment">// 4. Tốc độ tên miền đích theo eTLD+1 (Public Suffix List) để chống lách bằng a1.evil.com, a2.evil.com</span>
  const domain = getRegistrableDomain(new URL(req.url).hostname);
  if (!VERIFIED_DOMAINS.has(domain) &amp;&amp; this.inc(this.domainCounts, domain) &gt; DOMAIN_VELOCITY_LIMIT) {
    return { status: 429, reason: &#96;TARGET_DOMAIN_VELOCITY(&#36;{domain})&#96; };
  }
  const code = &#96;m&#36;{++this.seq}&#96;;
  if (req.userId) this.userUrlDedup.set(dedupKey, code);
  return { status: 201, reason: &#39;CREATED&#39;, code };
}</code></pre>

<div class="out">=== DEMO 3: RATE LIMIT DA CHIEU CHO POST /v1/links ===
Cau hinh: IP ngay tho=20/phut | IP NAT da dang nhap=120/phut | User thuong=20/phut | TK moi&lt;24h=5/phut | Ten mien la=15/phut

--- Kich ban A: Wi-Fi giang duong (1 IP NAT, 40 sinh vien x 2 link = 80 req) ---
- Chan thuan IP (20/phut):     Thanh cong 20/80 | Chan oan 429: 60 (75.0%)
- Rate limit da chieu:          Thanh cong 80/80 | Chan oan 429: 0 (0.0%)

--- Kich ban B: 1 sinh vien loi while(true) 50 lan cung URL tren cung Wi-Fi NAT ---
- sv_loop: tao moi 1 ma, tai su dung (dedup) 49 lan, 429=0 (khong phinh DB, khong dot IP chung)
- 10 sinh vien khac cung Wi-Fi: thanh cong 10/10

--- Kich ban C: Botnet phan tan (50 IP x 50 TK moi x 3 subdomain = 150 req cung 1 eTLD+1 la) ---
- Lot qua: 15/150 | Bi chan boi Target Domain Velocity: 135/150 | Chan khac: 0

--- Kich ban D: Bat doi xung chi phi neu de lot dot spam ---
Gia dinh: 500,000 link spam/gio | 500 B + 65% B-tree (Bai 4.1) | Quet sau gia dinh $0.25/1,000 URL
- Dia PG bi phinh them:   ~0.38 GiB/gio (9.2 GiB/ngay, giu 5 nam neu khong don)
- Bloom Filter bi phinh:  +0.57 MiB moi gio (day FPR tang vuot nguong 1%)
- Chi phi quet URL sau:   ~$125/gio ($3000/ngay) + nguy co ca ten mien ngan bi blacklist</div>

<p>Đo trên máy soạn (macOS arm64, Node 26.8.1). Ở Kịch bản A, luật chặn thuần IP đã khoá oan tới <strong>75,0%</strong> (60/80) lượt tạo link hợp lệ của sinh viên ngồi chung giảng đường, trong khi chính sách đa chiều phục vụ tròn <strong>80/80</strong>. Ở Kịch bản B, khử trùng URL theo người dùng biến một lỗi vòng lặp 50 request thành đúng <strong>1 dòng DB mới và 49 lần dùng lại mã cũ</strong>, không làm hao hụt trần IP chung của 10 bạn còn lại. Ở Kịch bản C, dù từng con bot đều lọt qua cả trần IP lẫn trần tài khoản mới (3 &lt; 5) và liên tục xoay subdomain (<code>sub1-1...</code>, <code>sub50-3...</code>), bộ đếm Target Domain Velocity theo <code>eTLD+1</code> vẫn chặn gọn <strong>135/150</strong> link trong chiến dịch spam. Còn Kịch bản D lượng hoá bằng tiền cái giá của việc bỏ quên rate limit đường ghi: một đợt 500.000 link rác/giờ làm phình PostgreSQL tới <code>9,2 GiB/ngày</code> và đốt khoảng <code>$3.000/ngày</code> tiền quét sâu theo đơn giá tham khảo <code>$0,25/1.000 URL</code> (thay bằng biểu giá nhà cung cấp thật của bạn).</p>

<p>Cách tiếp cận này khớp hoàn toàn với lớp chống spam thật đang chạy trên <code>cuongthai.com</code> cho tính năng hỏi AI: hệ thống chồng đồng thời nhiều hạn mức — số câu/phút, số câu/ngày theo tài khoản, và số câu/ngày theo IP — đếm đúng từng yêu cầu của người dùng thay vì đếm vòng gọi công cụ nội bộ.</p>

<p>Dưới đây là cách nối khử trùng URL, kiểm tra đa chiều (đọc đủ cả ba bộ đếm IP, tài khoản và <code>eTLD+1</code> theo chỉ số đã ghi nhận trong pipeline) và đẩy job quét phishing bất đồng bộ vào route Express + TypeScript + <code>ioredis</code> 5 trên máy chủ gốc. Lưu ý: bộ đếm cửa sổ cố định theo phút (<code>Math.floor(Date.now() / 60_000)</code>) trong ví dụ này cho phép <strong>burst gấp đôi ở ranh giới phút</strong> (vd gửi hết hạn mức ở giây <code>:59</code> và gửi tiếp toàn bộ ở giây <code>:01</code>); <a href="/courses/system-design/learn?lessonSlug=sysd-5-1-thuat-toan">Bài 5.1</a> và <a href="/courses/system-design/learn?lessonSlug=sysd-5-2-redis-lua">Bài 5.2</a> sẽ nâng cấp sang cửa sổ trượt / GCRA bằng script Lua nguyên tử trong Redis. <em>(Đoạn tích hợp Express/Redis này không chạy trong bài vì môi trường sandbox chặn mở socket cục bộ; toàn bộ logic kiểm tra đa chiều tương đương đã chạy thật ở Demo 3.)</em></p>

<pre><code class="language-typescript"><span class="tok-comment">// Đường ghi Express + ioredis 5 minh hoạ (không chạy trong sandbox; xem Demo 2 &amp; 3 cho logic đã chạy thật)</span>
import type { Request, Response } from &#39;express&#39;;
import Redis from &#39;ioredis&#39;;

const redis = new Redis(process.env.REDIS_URL!);
const DOMAIN_VELOCITY_LIMIT = 15;

export async function createShortLink(req: Request, res: Response) {
  const user = req.user; <span class="tok-comment">// undefined với khách chưa đăng nhập</span>
  const clientIp = req.ip; <span class="tok-comment">// đã cấu hình đúng số chặng trust proxy trên Express</span>
  const { longUrl, customAlias } = req.body as { longUrl: string; customAlias?: string };

  <span class="tok-comment">// 1. Lớp 1 kiểm tra an toàn đồng bộ (SLO &lt; 5 ms, tuyệt đối không gọi HTTP ra ngoài)</span>
  const safety = layer1SyncCheck(longUrl);
  if (safety.action === &#39;REJECT_422&#39;) {
    return res.status(422).json({ code: safety.reason });
  }

  <span class="tok-comment">// 2. Khử trùng (user_id, longUrl) TRƯỚC khi chạy INCR để lỗi lặp không đốt hạn mức</span>
  if (user &amp;&amp; !customAlias) {
    const existing = await linkRepo.findByUserAndUrl(user.id, longUrl);
    if (existing) {
      return res.status(200).json({ code: existing.code, status: existing.status, reused: true });
    }
  }

  <span class="tok-comment">// 3. Kiểm tra đa chiều trong 1 lượt Redis pipeline, ghi lại đúng chỉ số kết quả của từng khoá</span>
  <span class="tok-comment">// Lưu ý: cửa sổ cố định theo phút cho phép burst 2x ở ranh giới phút (lên Lua + sliding window ở Chương 5)</span>
  const minuteBucket = Math.floor(Date.now() / 60_000);
  const regDomain = getRegistrableDomain(safety.domain); <span class="tok-comment">// eTLD+1 qua Public Suffix List</span>
  const ipKey = &#96;rl:ip:&#36;{clientIp}:&#36;{minuteBucket}&#96;;
  const userKey = user ? &#96;rl:u:&#36;{user.id}:&#36;{minuteBucket}&#96; : null;
  const domKey = !VERIFIED_DOMAINS.has(regDomain) ? &#96;rl:dom:&#36;{regDomain}:&#36;{minuteBucket}&#96; : null;

  const pipe = redis.pipeline();
  let nextIdx = 0;
  const ipIdx = nextIdx;
  pipe.incr(ipKey).expire(ipKey, 70);
  nextIdx += 2;

  const userIdx = userKey ? nextIdx : -1;
  if (userKey) {
    pipe.incr(userKey).expire(userKey, 70);
    nextIdx += 2;
  }

  const domIdx = domKey ? nextIdx : -1;
  if (domKey) {
    pipe.incr(domKey).expire(domKey, 70);
    nextIdx += 2;
  }

  const results = await pipe.exec(); <span class="tok-comment">// Redis chết: fail-closed cho ẩn danh, degrade nhẹ cho user xác thực</span>

  const ipCount = Number(results?.[ipIdx]?.[1] ?? 0);
  if (ipCount &gt; (user ? 120 : 10)) {
    return res.status(429).set(&#39;Retry-After&#39;, &#39;60&#39;).json({ code: &#39;IP_CEILING_EXCEEDED&#39; });
  }
  if (user &amp;&amp; userIdx &gt;= 0) {
    const userCap = user.accountAgeHours &lt; 24 ? 5 : 20;
    const userCount = Number(results?.[userIdx]?.[1] ?? 0);
    if (userCount &gt; userCap) {
      return res.status(429).set(&#39;Retry-After&#39;, &#39;60&#39;).json({
        code: user.accountAgeHours &lt; 24 ? &#39;NEW_ACCOUNT_RAMP_LIMIT&#39; : &#39;USER_TIER_LIMIT&#39;,
      });
    }
  }
  if (domIdx &gt;= 0) {
    const domCount = Number(results?.[domIdx]?.[1] ?? 0);
    if (domCount &gt; DOMAIN_VELOCITY_LIMIT) {
      return res.status(429).set(&#39;Retry-After&#39;, &#39;60&#39;).json({ code: &#39;TARGET_DOMAIN_VELOCITY&#39; });
    }
  }

  <span class="tok-comment">// 4. Lưu link vào PostgreSQL (links / custom_aliases) + đẩy job quét Lớp 2 vào Redis Stream</span>
  const status = safety.action === &#39;QUARANTINE_SCAN&#39; ? &#39;quarantine&#39; : &#39;active&#39;;
  const created = await linkRepo.insertLink({ ownerId: user?.id ?? null, longUrl, customAlias, status });
  await redis.xadd(
    &#39;phish:scan:jobs&#39;,
    &#39;MAXLEN&#39;, &#39;~&#39;, &#39;100000&#39;,
    &#39;*&#39;,
    &#39;code&#39;, created.code,
    &#39;url&#39;, longUrl,
    &#39;priority&#39;, status === &#39;quarantine&#39; ? &#39;high&#39; : &#39;normal&#39;,
  );

  return res.status(201).json({ code: created.code, status });
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — chép <code>app.set(&#39;trust proxy&#39;, true)</code> hoặc chỉ chặn tạo link theo IP.</strong> Bật <code>trust proxy: true</code> khiến Express tin giá trị ngoài cùng bên trái của <code>X-Forwarded-For</code> do chính kẻ tấn công tự bịa ra — bot chỉ cần đổi header mỗi request là vô hiệu hoá hoàn toàn bộ giới hạn IP (xem <a href="/courses/api-design/learn?lessonSlug=api-5-3-rate-limit">API &amp; System Design — 5.3</a> và <a href="/courses/system-design/learn?lessonSlug=sysd-5-4-dat-dau">Bài 5.4</a>). Ngược lại, đặt một ngưỡng IP thấp mà không tách trần riêng cho người dùng đã đăng nhập sẽ khoá oan cả trường học, văn phòng và mạng di động CGNAT. Hãy đếm đúng số chặng proxy của mình (vd Cloudflare + nginx chỉ tin header <code>CF-Connecting-IP</code> đi từ dải IP Cloudflare) và luôn đặt hạn mức phối hợp giữa IP, hạng tài khoản và tên miền đích.</p></div>

<h3>4. Nếu… thì sao? &amp; Góc kẻ xấu</h3>

<p>Hệ thống ngoài đời hiếm khi chết ở đường chạy bình thường; nó vỡ khi một thành phần phía sau chậm lại hoặc kẻ xấu đổi chiến thuật. Hãy đi qua bốn kịch bản sự cố và tấn công nặng ký nhất trước khi đưa lên production:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Nếu ClickHouse chậm hoặc tụt hậu giữa lúc link viral thì sao?</div><div class="lz-nsub">Đường chuyển hướng ở Edge Worker không mở TCP tới Kafka mà gọi HTTP <code>fetch()</code> trong <code>waitUntil()</code> tới ingest gateway (hoặc Cloudflare Queues/Pipelines), rồi gateway mới đẩy sang Kafka/Streams — nên độ trễ <code>GET /{code}</code> vẫn giữ <strong>&lt; 25 ms</strong> (nếu <code>waitUntil()</code> quá hạn, sự kiện chỉ bị rơi best-effort thay vì lỗi người dùng). Kafka đệm được nhiều giờ hoặc nhiều ngày hàng tồn trong lúc bạn mở rộng consumer hoặc nâng kích thước lô từ 10k lên 50k dòng, còn dashboard hiển thị đúng mốc <code>asOf</code> thực tế thay vì trả <code>500</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Góc kẻ xấu: DNS Rebinding + Chuỗi Redirect đánh cắp khoá IAM trên cloud</div><div class="lz-nsub">Kẻ xấu đặt DNS TTL = 0 giây để tên miền trả IP công khai lúc qua Lớp 1, rồi đổi sang <code>169.254.169.254</code> đúng lúc Worker Lớp 2 mở kết nối. <strong>Cách phòng:</strong> chạy worker quét trong một mạng con tách biệt chỉ có đường ra (egress-only VPC), bật IMDSv2, đặt tường lửa chặn mọi dải IP riêng tư/link-local, tự theo dõi từng hop và nối thẳng vào IP đã xác minh.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Góc kẻ xấu: Bait-and-Switch sau khi vượt qua vòng kiểm duyệt ban đầu</div><div class="lz-nsub">Kẻ xấu tạo link tài liệu học tập sạch sẽ, đợi 2 tiếng cho tới khi link lan truyền mạnh trên mạng xã hội rồi mới tráo sang trang giả mạo ngân hàng. <strong>Cách phòng:</strong> tự động kích hoạt tái quét Lớp 2 ngay khi link vượt ngưỡng tốc độ click (vd 500 click/phút) kèm quét định kỳ, và nối thẳng kết quả phát hiện với nút ngắt <code>451</code> Active Purge của <a href="/courses/system-design/learn?lessonSlug=sysd-4-3-doc-nhanh">Bài 4.3</a>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Nếu môi trường dev/staging lỡ chạy bộ quét chống lạm dụng bằng khoá production?</div><div class="lz-nsub">Nhớ lại sự cố thật ngày <strong>10/10/2026</strong> trên <code>cuongthai.com</code> khi chạy test ở máy cá nhân với khoá R2 thật và gửi email báo cáo thật ra ngoài. Nếu worker quét phishing ở môi trường dev cầm nhầm token Purge hoặc API báo cáo đe doạ của production, nó có thể khoá nhầm link khách hàng thật. <strong>Cách phòng:</strong> bắt buộc dùng hộp cát (sandbox adapter không tác động thật) cho lệnh purge, gửi email và báo cáo bên ngoài khi không phải production.</div></div></div>
</div>

<p>Còn một trò phá hoại phổ biến nữa là <strong>đầu độc thống kê (analytics poisoning / bot click fraud)</strong>: đối thủ hoặc dàn bot xả 2 triệu request vào một link ngắn để làm sai lệch báo cáo chiến dịch hoặc đốt tài nguyên ClickHouse. Ở quy mô lớn, đừng chỉ dựa vào chuỗi <code>User-Agent</code> (rất dễ giả) — hãy kết hợp danh sách crawler đã biết, dải IP datacenter (ASN), tốc độ bấm bất thường theo từng <code>ip_hash</code> và tín hiệu Bot Management ở biên Cloudflare (bạn sẽ học kỹ hơn ở khoá <a href="/courses/ddos-protection">DDoS Protection &amp; Traffic Defense</a>). Quan trọng hơn, hãy gắn cờ <code>is_bot = 1</code> hoặc giữ bộ đếm theo dõi riêng thay vì xoá mù mọi dấu vết, để đội vận hành vẫn nhìn thấy đợt cào dữ liệu đang diễn ra.</p>

<h3>5. Ở công ty làm thế nào</h3>

<p>Khi một đội backend vận hành hệ rút gọn link ở công ty thật, thống kê click và chống lạm dụng không bao giờ bị coi là "vài route phụ" gắn tạm vào server chuyển hướng:</p>

<ul>
  <li><strong>Tách rạch ròi SLO và vùng lỗi (failure domain):</strong> Đường chuyển hướng giữ SLO sẵn sàng cứng <strong>99,99%</strong> (<code>p95 &lt; 25 ms</code>); đường thống kê giữ SLO độ tươi mềm hơn (vd <em>95% lượt click hiện trên dashboard trong vòng 60 giây</em>). Nâng cấp ClickHouse hay rebalance Kafka tuyệt đối không được làm rung chuyển <code>GET /{code}</code>.</li>
  <li><strong>Riêng tư ngay từ thiết kế (Privacy by design):</strong> Lưu nguyên địa chỉ IP của người bấm trong ClickHouse suốt 90 ngày sẽ biến kho phân tích thành kho chứa dữ liệu cá nhân nhạy cảm (PII). Hệ production băm <code>SHA-256(ip + secret_rotating_salt)</code> ngay tại consumer nạp và bỏ IP gốc lập tức. Điểm sống còn là <strong>muối phải là bí mật</strong> (cất trong KMS/Vault, không lưu trong ClickHouse) và <strong>huỷ vĩnh viễn sau mỗi chu kỳ</strong> — vì không gian IPv4 chỉ có <code>2^32</code> (~4,3 tỉ) giá trị nên nếu lộ muối (hoặc băm không muối), kẻ tấn công có thể vét cạn toàn bộ bảng IPv4 rất rẻ chỉ trong vài phút trên GPU. Đồng thời có đánh đổi rõ ràng với chu kỳ xoay muối: muối đổi theo ngày chỉ cho số khách duy nhất đúng <em>trong từng ngày</em> (gộp nhiều ngày sẽ cộng dồn thừa khách quay lại); nếu sản phẩm cần đếm khách duy nhất xuyên 7 hoặc 30 ngày bằng sketch (<code>uniqState</code> / <code>uniqHLL12State</code>), phải xoay muối theo tuần hoặc theo tháng — chấp nhận cửa sổ liên kết hành vi dài hơn trong chu kỳ đó.</li>
  <li><strong>Quy trình xử lý lạm dụng theo bậc và kênh khiếu nại:</strong> Bộ quét tự động luôn có tỉ lệ bắt nhầm (false positive — vd một startup thật vừa ra mắt trên tên miền mới mua 2 ngày). Nhóm rủi ro cao (<code>risk ≥ 70</code> hoặc khớp feed Safe Browsing) bị ngắt ngay bằng <code>451</code> + Active Purge; nhóm nghi ngờ vừa (<code>45–69</code>) hiện trang trung gian cảnh báo (<em>"Bạn sắp rời go.labflow.edu.vn để tới …"</em>) cho người dùng tự quyết, đồng thời mọi lệnh chặn đều ghi nhật ký kiểm toán bất biến kèm biểu mẫu khiếu nại cho chủ link.</li>
  <li><strong>Chính sách fail-open hay fail-closed khi Redis rate limit gặp sự cố:</strong> Trên <code>POST /v1/links</code>, nếu nút Redis rate limit sập, nhánh tạo link ẩn danh chọn <strong>fail-closed</strong> (trả <code>503</code> hoặc buộc vượt thử thách Turnstile) để không bị xả spam, còn API key trả phí/đã xác thực chuyển sang bộ đếm cục bộ trong RAM mỗi node (suy giảm có chủ đích) để không gián đoạn đối tác (ta sẽ đo kỹ đánh đổi này ở <a href="/courses/system-design/learn?lessonSlug=sysd-5-3-phan-tan">Bài 5.3</a>).</li>
  <li><strong>Nâng tầng ClickHouse theo số liệu và trần chi phí:</strong> Không đội nào dựng cụm ClickHouse 12 máy ngay ngày đầu. Hãy bắt đầu bằng Redis Streams → gom lô vào bảng rollup PostgreSQL trên 1 VPS, đặt cảnh báo độ trễ consumer và dung lượng đĩa (&gt; 75% cảnh báo), chỉ tách ClickHouse khi lượng click thô vượt hàng chục triệu dòng mỗi ngày hoặc truy vấn thống kê bắt đầu kéo tụt p99 của OLTP.</li>
</ul>

<h3>6. Phỏng vấn viên sẽ hỏi</h3>

<ol>
  <li><strong>Thực tập / Fresher — "Sao không chạy luôn <code>UPDATE links SET clicks = clicks + 1</code> ngay trong <code>GET /{code}</code> cho gọn?"</strong>
    <p><em>Câu trả lời mẫu:</em> Một link viral sẽ biến đúng một dòng đó thành điểm nóng tranh khoá dòng (hot row lock) trong PostgreSQL, kéo thao tác ghi đĩa/WAL vào đường đọc, mà cũng chỉ có đúng 1 con số tổng — không chia được theo giờ, quốc gia hay khách duy nhất. Thay vào đó, trả <code>302</code> ngay lập tức, đẩy sự kiện click bất đồng bộ ra nhật ký đệm (Kafka hoặc Redis Streams), rồi cho worker gom lô lọc bot và đổ vào kho OLAP như ClickHouse.</p>
    <p><em>Câu hỏi đào sâu "vì sao":</em> "Nếu ghi bất đồng bộ, lỡ worker sập giữa chừng khi đang ghi một lô thì sao?" → Nêu rõ ClickHouse không có ràng buộc khoá duy nhất, còn khử trùng theo khối (chỉ bật sẵn ở bảng Replicated) cũng chỉ bỏ các khối y hệt nhau, nên nếu worker chết sau <code>INSERT</code> mà trước khi commit Kafka offset thì lô gửi lại khác ranh giới sẽ gây trùng. Ba cách xử lý ở quy mô thật: (1) commit offset <em>sau</em> khi <code>INSERT</code> và luôn dựng lại đúng cùng lô kèm <code>insert_deduplication_token</code> cố định; (2) khử trùng ở tầng consumer bằng Redis <code>SET NX</code> theo <code>event_id</code> có TTL ngắn; hoặc (3) dùng <code>ReplacingMergeTree</code> cho bảng thô / chấp nhận sai số nhỏ vì thống kê rollup vốn chỉ cần xấp xỉ.</p>
    <p><em>Lỗi hay gặp:</em> Trả lời "em chỉ cần gọi hàm async mà không <code>await</code> trong Express là xong" — quên mất lời hứa treo trong RAM sẽ mất sạch khi container khởi động lại hoặc deploy và không có cơ chế điều áp (backpressure).</p>
  </li>
  <li><strong>1–2 năm — "Vì sao chọn ClickHouse thay cho PostgreSQL để lưu thống kê click, và chuyện gì xảy ra nếu cứ mỗi click lại bắn một lệnh INSERT vào ClickHouse?"</strong>
    <p><em>Câu trả lời mẫu:</em> Ở quy mô 10 tỉ click/tháng, PostgreSQL lưu theo dòng kèm B-tree sẽ phình tới ~66 TiB/năm mỗi bản sao và nghẽn nặng ở 38.580 lượt ghi/giây cùng truy vấn <code>GROUP BY</code>. ClickHouse lưu theo cột nén gọn (giả định tham khảo ~8×) và dùng Materialized View cộng dồn sẵn theo giờ giúp dashboard nhanh hơn hàng chục lần. Tuy nhiên bắn từng dòng một sẽ đụng lỗi <code>Too many parts</code> — nên consumer phải gom lô ~10.000 dòng mỗi lượt xả, kéo 38.580 INSERT/s xuống chỉ còn ~3,9 INSERT/s.</p>
    <p><em>Câu hỏi đào sâu "vì sao":</em> "Làm sao đếm khách truy cập duy nhất cho khoảng 7 ngày hay 30 ngày mà không quét bảng thô?" → Lưu <strong>sketch đếm duy nhất gần đúng</strong> (<code>uniqState(ip_hash)</code> dùng lấy mẫu thích ứng; muốn HyperLogLog đúng nghĩa thì dùng <code>uniqHLL12State</code>) trong bảng rollup <code>AggregatingMergeTree</code> rồi gộp bằng <code>uniqMerge()</code> lúc truy vấn (xem HLL ở <a href="/courses/redis/learn?lessonSlug=rd-3-4-hyperloglog">Redis 3.4</a>; <a href="/courses/system-design/learn?lessonSlug=sysd-10-3-bang-xep-hang">Bài 10.3</a> cũng sẽ nói lại về bộ đếm gần đúng). Nhớ bổ sung điều kiện bắt buộc: nếu muối băm IP đổi theo ngày thì <code>uniqMerge</code> chỉ đúng trong từng ngày và cộng dồn thừa qua nhiều ngày; muốn đếm xuyên 7 hoặc 30 ngày phải xoay muối bí mật chậm hơn (theo tuần hoặc tháng) và chấp nhận đánh đổi riêng tư tương ứng.</p>
    <p><em>Lỗi hay gặp:</em> Đổ click thô vào ClickHouse mà quên đặt <code>TTL</code> xoá định kỳ, hoặc tưởng ClickHouse hỗ trợ tốt kiểu <code>UPDATE clicks = clicks + 1</code> từng dòng như OLTP.</p>
  </li>
  <li><strong>2–3 năm — "Kẻ xấu nộp một trang sạch lúc tạo link, hai tiếng sau mới đổi sang trang lừa đảo. Thiết kế của bạn chặn kiểu này thế nào mà không làm chậm <code>POST /v1/links</code>?"</strong>
    <p><em>Câu trả lời mẫu:</em> Tách làm hai lớp. Lớp 1 chạy đồng bộ thuần cục bộ (SLO &lt; 5 ms: cú pháp URL, chặn IP nội bộ/vòng lặp, blocklist tiền tố SHA-256 trong RAM/DB, đẩy Punycode/typosquatting vào cách ly). Lớp 2 chạy bất đồng bộ trên cụm worker tách biệt mạng ra, tự theo từng bước redirect kèm kiểm lại IP sau DNS để chống SSRF/DNS rebinding, kết hợp <strong>tái quét qua IP dân cư luân phiên + trình duyệt headless</strong> khi link tăng đột biến click (vd &gt; 500 click/phút) và <strong>kênh báo cáo người dùng <code>POST /v1/links/{code}/report</code></strong> vào hàng đợi ưu tiên cao — tự động chuyển link sang chặn (<code>451</code> theo quy ước LinkScale, hoặc trang cảnh báo + <code>403</code>/<code>410</code> ngoài thực tế) và bắn Active Purge xoá sạch cache Edge/L1/L2.</p>
    <p><em>Câu hỏi đào sâu "vì sao":</em> "Sao không gọi thẳng Google Safe Browsing đồng bộ ngay khi tạo link?" → Độ trễ mạng ngoài phá vỡ p95 đường ghi, tạo phụ thuộc sẵn sàng vào bên thứ ba, và làm lộ URL riêng tư của người dùng trừ khi đồng bộ tiền tố băm về máy mình.</p>
    <p><em>Lỗi hay gặp:</em> Viết <code>await fetch(req.body.url)</code> ngay trong server Express API mà không cách ly SSRF và không có cơ chế tái quét sau khi tạo.</p>
  </li>
  <li><strong>Senior (3+ năm) — "Một botnet dùng 500 IP dân cư và 500 tài khoản mới lập, mỗi tài khoản chỉ tạo 3 link/phút cùng trỏ về 1 tên miền lừa đảo. Cùng lúc 100 sinh viên thật dùng chung 1 IP Wi-Fi trường. Làm sao chặn botnet mà không khoá oan sinh viên?"</strong>
    <p><em>Câu trả lời mẫu:</em> Chặn 1 chiều theo IP sẽ hỏng cả hai phía. Phải dùng chính sách đa chiều: khử trùng cặp <code>(user_id, url)</code> trước khi trừ hạn mức, mở trần IP cao hơn cho người đã đăng nhập sau NAT chung nhưng giới hạn theo từng <code>user_id</code> kèm mức khởi động thấp cho tài khoản mới &lt; 24 giờ, và đặt bộ đếm <strong>Target Domain Velocity theo tên miền đăng ký được (<code>eTLD+1</code> qua Public Suffix List)</strong> cho tên miền đích chưa xác minh (vd tối đa 15 link mới/phút toàn hệ thống, chống luôn chiêu xoay subdomain <code>a1.evil.com</code>, <code>a2.evil.com</code>). Kèm cơ chế xác minh chủ miền và duyệt thủ công để đối thủ không thể cố ý bơm 15 link/phút làm khoá oan tên miền hợp pháp.</p>
    <p><em>Câu hỏi đào sâu "vì sao":</em> "Nếu kẻ xấu đăng ký 50 tên miền khác nhau nhưng cùng trỏ về một IP máy chủ lừa đảo thì sao?" → Mở rộng bộ đếm tốc độ ở Worker Lớp 2 từ <code>target_domain</code> sang IP đích đã phân giải (<code>target_ip</code>), <code>target_asn</code> và dấu vân tay chứng chỉ TLS.</p>
    <p><em>Lỗi hay gặp:</em> Chỉ dựa vào rate limit IP hoặc bắt gõ CAPTCHA ở mọi request (làm hỏng trải nghiệm API hợp lệ mà vẫn bị botnet hoặc dịch vụ giải CAPTCHA giá rẻ vượt qua).</p>
  </li>
</ol>

<h3>7. Chạy thử từng bước</h3>

<p>Chạy thẳng cả ba chương trình trên máy bạn (Node 22.13+ hoặc Node 24/26; với Node 22.5–22.12 cũ hơn thêm cờ <code>--experimental-sqlite</code> cho Demo 1 và 2). Không cần cài gói ngoài hay bật server rời:</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Ước lượng thống kê ClickHouse + đo thật SQLite gom lô vs quét thô</span>
node chay/sysd-4-4-thong-ke-chong-lam-dung/01-pipeline-click-va-clickhouse.mjs

<span class="tok-comment"># 2. Phòng thủ phishing 2 lớp + DNS rebinding + tái quét Bait-and-Switch lúc t=2h</span>
node chay/sysd-4-4-thong-ke-chong-lam-dung/02-phong-thu-phishing-hai-lop.mjs

<span class="tok-comment"># 3. Rate limit đa chiều cho POST /v1/links + mô phỏng Wi-Fi NAT &amp; botnet</span>
node chay/sysd-4-4-thong-ke-chong-lam-dung/03-rate-limit-tao-link-va-chong-spam.mjs</code></pre>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Nâng tải thống kê lên 25 tỉ click/tháng và siết TTL:</strong> Chạy <code>MONTHLY_CLICKS=25000000000 RAW_RETENTION_DAYS=30 CH_BATCH_ROWS=25000 node chay/sysd-4-4-thong-ke-chong-lam-dung/01-pipeline-click-va-clickhouse.mjs</code>. Quan sát dung lượng đĩa thô ClickHouse giảm xuống dưới <code>1 TiB</code>/bản sao dù tải tăng 2,5×, còn tăng kích thước lô giúp giữ số lệnh ghi ở ~<code>3,9 INSERT/s</code>.</li>
    <li><strong>Thử độ nhạy bắt Bait-and-Switch:</strong> Chạy <code>RISK_BLOCK_THRESHOLD=50 SIMULATE_BAIT_SWITCH=0 node chay/sysd-4-4-thong-ke-chong-lam-dung/02-phong-thu-phishing-hai-lop.mjs</code>. Đối chiếu phần <code>t=2h</code> và tổng số lệnh Active Purge (<code>4</code> thay vì <code>5</code>) khi <code>c12Bait</code> không đổi trang đích.</li>
    <li><strong>Siết ngưỡng chống botnet và đo thiệt hại 1 triệu link spam/giờ:</strong> Chạy <code>DOMAIN_VELOCITY_LIMIT=5 IP_NAIVE_LIMIT=10 SPAM_LINKS_PER_HOUR=1000000 node chay/sysd-4-4-thong-ke-chong-lam-dung/03-rate-limit-tao-link-va-chong-spam.mjs</code>. Kiểm tra xem chặn thuần IP khoá oan <code>87,5%</code> (70/80) sinh viên giảng đường trong khi Target Domain Velocity chặn được <code>145/150</code> link botnet.</li>
    <li><strong>Ghi chú quyết định cho đồ án / LabFlow:</strong> Viết 6 dòng chốt rõ ngưỡng chuyển đổi của dự án bạn từ "Redis Stream → bảng rollup PostgreSQL" sang "Kafka → ClickHouse", nêu rõ con số click/giây và mức đĩa kích hoạt chuyển đổi.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Demo 1 in ra <code>~0.91 TiB/ban sao</code> cho dữ liệu thô ClickHouse 30 ngày và <code>3.9 INSERT/s</code>; Demo 2 với <code>SIMULATE_BAIT_SWITCH=0</code> giữ <code>c12Bait</code> ở <code>status=active</code> với đúng <code>4 lenh ngat 451</code>; Demo 3 chặn <code>145/150</code> link botnet với <code>0.0%</code> chặn oan trên Wi-Fi NAT giảng đường.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">OLAP Columnar Store (Kho phân tích lưu theo cột)</span><span class="v">CSDL phân tích (như ClickHouse) lưu dữ liệu từng cột riêng để nén cực gọn và quét tổng hợp cực nhanh.</span></div>
  <div class="kv"><span class="k">Micro-batching (Gom lô nhỏ)</span><span class="v">Đệm hàng nghìn sự kiện rồi xả một lệnh INSERT duy nhất để tránh lỗi <code>Too many parts</code> trên ClickHouse.</span></div>
  <div class="kv"><span class="k">Materialized View Rollup (Bảng tổng hợp tự động)</span><span class="v">Bảng số liệu gộp sẵn theo giờ/ngày tự cập nhật mỗi khi có lô dữ liệu mới, giúp dashboard nhanh hơn hàng chục lần.</span></div>
  <div class="kv"><span class="k">Hash-Prefix Blocklist (Danh sách chặn tiền tố băm)</span><span class="v">Bảng tra cục bộ lưu tiền tố SHA-256 ngắn của tên miền độc hại giúp Lớp 1 kiểm trong micro-giây mà không lộ URL người dùng.</span></div>
  <div class="kv"><span class="k">Bait-and-Switch / Cloaking (Treo đầu dê bán thịt chó / Nguỵ trang)</span><span class="v">Trả trang sạch lúc mới tạo link (hoặc khi nhận ra IP/UA của máy quét), còn trả trang lừa đảo cho người dùng thật khi link có nhiều lượt bấm.</span></div>
  <div class="kv"><span class="k">DNS Rebinding (Đổi IP sau phân giải DNS)</span><span class="v">Chiêu trả IP công khai lúc kiểm tra rồi đổi sang IP nội bộ/metadata cloud lúc máy chủ thật sự kết nối.</span></div>
  <div class="kv"><span class="k">Target Domain Velocity (Tốc độ tên miền đích)</span><span class="v">Bộ đếm xuyên tài khoản theo tên miền đăng ký được (<code>eTLD+1</code>) theo dõi số link ngắn mới cùng trỏ về một miền lạ mỗi phút để bắt chiến dịch spam phân tán.</span></div>
  <div class="kv"><span class="k">Trust Ramp-up (Khởi động niềm tin)</span><span class="v">Gán hạn mức ghi chặt hơn cho tài khoản mới lập (&lt; 24 giờ) và nới dần cho tài khoản đã xác thực lâu năm.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Giữ đường đọc chuyển hướng hoàn toàn không chặn: Edge Worker gọi HTTP <code>fetch()</code> trong <code>waitUntil()</code> tới ingest gateway (hoặc Cloudflare Queues/Pipelines, chấp nhận rơi best-effort) → Kafka/Streams → worker gom lô (10.000 dòng/lượt) để biến 38.580 click/s thành ~<code>3,9 INSERT/s</code> vào ClickHouse thay vì sập vì <code>Too many parts</code>.</li>
  <li>Cùng kỳ hạn 1 năm thô, ClickHouse tốn ~<code>4,37 TiB</code>/bản sao so với ~<code>66,36 TiB</code>/năm trên PostgreSQL (giả định phình <code>1,9×</code> heap+B-tree — chênh ~15×), và đặt <code>TTL</code> 90 ngày kéo đĩa thô ClickHouse xuống ~<code>1,09 TiB</code>/bản sao; kết hợp lọc bot, khử trùng ở tầng consumer/dedup token, băm IP với muối bí mật huỷ sau chu kỳ xoay (ngày/tuần/tháng tuỳ nhu cầu đếm duy nhất), và đọc dashboard từ bảng rollup 5 năm (đo nhanh hơn <strong>68,6×</strong> ở Demo 1) kèm <code>asOf</code>.</li>
  <li>Phòng thủ phishing theo hai lớp: Lớp 1 đồng bộ cục bộ với SLO <code>&lt; 5 ms</code> (đo được <code>0,082 ms/URL</code> ở Demo 2: cú pháp, chặn IP nội bộ/vòng lặp, blocklist tiền tố SHA-256, cách ly Punycode/typosquatting); Lớp 2 quét sâu bất đồng bộ trong mạng con tách biệt.</li>
  <li>Luôn kiểm lại IP đã phân giải ở mọi bước redirect thủ công để chặn SSRF/DNS rebinding, tái quét qua IP dân cư luân phiên + trình duyệt headless để chống cloaking, mở <code>POST /v1/links/{code}/report</code> vào hàng đợi ưu tiên cao, và kích hoạt Active Purge của <a href="/courses/system-design/learn?lessonSlug=sysd-4-3-doc-nhanh">Bài 4.3</a> (LinkScale quy ước mã <code>451</code>; thực tế hay dùng trang cảnh báo + <code>403</code>/<code>410</code>).</li>
  <li>Bảo vệ <code>POST /v1/links</code> bằng rate limit đa chiều — khử trùng URL theo user trước khi trừ hạn mức, trần IP nhận diện NAT, hạng tài khoản kèm trust ramp-up, và Target Domain Velocity theo <code>eTLD+1</code> (Public Suffix List) có ngoại lệ cho miền xác minh — chặn botnet xoay subdomain mà không khoá oan sinh viên chung Wi-Fi trường.</li>
  <li>Bước tiếp theo: ghép toàn bộ kiến thức Chương 4 vào <a href="/courses/system-design/learn?lessonSlug=sysd-4-5-lab">Bài 4.5 — Lab chương 4 &amp; Mốc dự án 4</a>, rồi đi sâu vào thuật toán rate limiter phân tán và Redis Lua ở <a href="/courses/system-design/learn?lessonSlug=sysd-5-1-thuat-toan">Chương 5</a>.</li>
</ul>

<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Redis (Streams, Pipeline &amp; HyperLogLog)</span><span class="lc-sub">Tham khảo chuẩn về nhóm consumer của Redis Streams, gom lệnh pipeline và đếm phần tử duy nhất gần đúng.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức PostgreSQL</span><span class="lc-sub">Hiểu rõ lưu trữ theo dòng OLTP, WAL và chỉ mục để quyết định đúng lúc tách thống kê click ra khỏi PostgreSQL.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders&#39; Library</span><span class="lc-sub">Kinh nghiệm vận hành thực tế về bỏ bớt tải, tách đường ống bất đồng bộ và cô lập vùng ảnh hưởng khi bị lạm dụng.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Sách Google Site Reliability Engineering (SRE)</span><span class="lc-sub">Hướng dẫn chuẩn về tách SLO giữa đường nóng chuyển hướng và đường ống phân tích dữ liệu bất đồng bộ.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu API chính thức Node.js</span><span class="lc-sub">Tham khảo <code>node:sqlite</code>, bộ phân tích <code>URL</code> và <code>node:crypto</code> SHA-256 dùng trực tiếp trong ba demo của bài.</span></span>
</a>
</div>
`,
    },
    {
      title: "4.5 — 🧪 Lab 4: URL Shortener End-to-End Audit (FlyerLink) & 🛠 Milestone 4|||4.5 — 🧪 Lab 4: Kiểm toán Trọn gói Hệ Rút gọn Link (FlyerLink) & 🛠 Mốc dự án 4",
      slug: "sysd-4-5-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Tổng hợp trọn vẹn Chương 4 qua bài lab thực chiến kiểm toán hệ rút gọn link & QR FlyerLink (ước lượng 120:1, hợp đồng 2 không gian tên, 301 vs 302, cấp dải ID + Feistel 42-bit Base58, Edge Worker SLO, Hot Key CRC16 + Kill-Switch 451, Bloom Filter, đường ống ClickHouse, phòng thủ phishing 2 lớp và rate limit đa chiều) cùng Mốc dự án 4.",
      content: `
${G04_5}
<div class="ml-en">
<span class="eyebrow">Chapter 4 · Lesson 4.5 · Chapter 4 Lab &amp; Project Milestone 4</span>
<h2>Lab 4 &amp; Milestone 4: Auditing a URL shortener end to end — from 120:1 sizing to 451 kill-switches</h2>
<p class="lead">Rescue <strong>FlyerLink (<code>flk.vn</code>)</strong> — a short-link and printed-QR platform serving events and career fairs across 15 universities — by fixing four stacked Chapter 4 production blind spots with real runnable Node.js &amp; SQLite measurements, then complete <strong>Project Milestone 4</strong> in your own portfolio repository.</p>

<div class="callout ok"><p>↪ Covered earlier in <a href="/courses/api-design/learn?lessonSlug=api-11-2-rut-gon-link">API Design 11.2</a>, <a href="/courses/api-design/learn?lessonSlug=api-11-2-chuyen-huong">API Design 11.3</a>, <a href="/courses/redis/learn?lessonSlug=rd-6-3-giam-dap">Redis 6.3</a>, <a href="/courses/web-security/learn?lessonSlug=sec-6-1-ssrf">Web Security 6.1</a>, and <a href="/courses/api-design/learn?lessonSlug=api-5-3-rate-limit">API Design 5.3</a>: the interview-level shortener baseline, 301/302 basics, cache stampedes, SSRF, and foundational rate limiting — we do not repeat those here.</p></div>

<div class="callout ok"><p><strong>Chapter 4 synthesis map:</strong> This lab pulls together all four advanced design pillars from <a href="/courses/system-design/learn?lessonSlug=sysd-4-1-yeu-cau-uoc-luong">Lesson 4.1 (Requirements, ≈100:1 sizing — this lab uses 120:1, API contract &amp; 301 vs 302)</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-4-2-sinh-ma">Lesson 4.2 (Multi-server short-code generation &amp; anti-enumeration)</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-4-3-doc-nhanh">Lesson 4.3 (Edge redirects, viral hot keys &amp; negative caching / Bloom Filter)</a>, and <a href="/courses/system-design/learn?lessonSlug=sysd-4-4-thong-ke-chong-lam-dung">Lesson 4.4 (Async ClickHouse analytics, 2-layer phishing defense &amp; create rate limiting)</a> into one runnable end-to-end audit suite.</p></div>

<h3>1. Real-world scenario &amp; Lab 4 brief: Rescuing FlyerLink's four blind spots before launch</h3>
<p>Think of a production URL shortener that prints QR codes onto 200,000 campus recruitment flyers like running an express postal forwarding hub for a city-wide fair: every redirect must clear in milliseconds right at the nearest local booth (<strong>Edge Worker</strong>), printed tracking codes must never be misread or guessed sequentially by competitors (<strong>Base58 + Feistel</strong>), expired flyers must stay locked in quarantine so no scammer can hijack a poster still taped to a campus wall (<strong>Tombstone cooldown</strong>), every scan must drop a receipt down an async chute to accounting without slowing the line (<strong>ClickHouse micro-batching</strong>), and the counter clerk must tell apart 60 legitimate students sharing one lecture-hall Wi-Fi router from a 40-IP spam botnet (<strong>Multi-dimensional rate limiting</strong>).</p>

<p>You are the architecture reviewer for <strong>FlyerLink (<code>flk.vn</code>)</strong> — a brand-new sample platform (separate from the 5 capstone topics, separate from Labs 0–3, and separate from LinkScale in Lessons 4.1–4.4) targeting <strong>50,000,000 new short links/month</strong> at a <strong>120:1 read/write ratio</strong> (<strong>6 billion redirects/month</strong>, <code>10×</code> peak multiplier, 5-year retention, global redirect SLO <code>p95 &lt; 25 ms</code> and <code>p99 &lt; 60 ms</code>). A junior engineer built a prototype that works nicely on one laptop, but your pre-launch review uncovers <strong>four classic Chapter 4 failures</strong>:</p>

<ul>
  <li><strong>Gate 1 — Contract, Sizing &amp; 301 vs 302 (4.1):</strong> Ships default <code>HTTP 301</code> redirects even though clubs require click analytics and live destination updates for printed QR flyers; dumps random codes and custom aliases into one table without separating case-sensitivity; skips <code>Idempotency-Key</code> and <code>If-Match</code>; and hard-deletes expired aliases immediately (letting scammers re-register QR codes still hanging on university walls).</li>
  <li><strong>Gate 2 — Multi-Server Code Generation (4.2):</strong> Increments one PostgreSQL counter row per link (<code>60,000</code> sequential <code>UPDATE</code>s for <code>60,000</code> links), hashes URLs directly with <code>SHA-256(url)</code> (causing two independent clubs to share one code and merge their analytics/delete rights), and prints raw sequential <strong>Base62</strong> (containing ambiguous <code>0/O/I/l</code> characters on paper flyers and leaking exact link counts with <code>0%</code> error via <code>+1/-1</code> enumeration).</li>
  <li><strong>Gate 3 — Fast Redirect Path, Hot Key &amp; Negative Caching (4.3):</strong> Serves every global user from a single Singapore Origin (and even on a draft Edge Worker calls <code>await logClick()</code> on the hot path); puts viral career-fair link <code>link:jobfair-hcm-26</code> (<code>80%</code> of <code>100,000 req/s</code> peak) straight onto a 6-shard Redis Cluster where 1 shard crosses <code>100%</code> capacity; waits 60 minutes for TTL expiry when killing a phishing link; and stores negative <code>404</code> entries inside the <em>same</em> LRU cache as live links (so a random 404 scanner evicts real hot links).</li>
  <li><strong>Gate 4 — Click Analytics, Phishing Defense &amp; Create Rate Limits (4.4):</strong> Inserts every click row-by-row into PostgreSQL OLTP (locking rows and blowing up disk); calls <code>fetch(longUrl)</code> synchronously inside the Express API container during link creation (exposing internal cloud metadata <code>169.254.169.254</code>, DNS rebinding, and Cloudflare 524 timeouts, with zero post-launch Bait-and-Switch re-scans); and guards <code>POST /v1/links</code> with a naive <code>20 req/min/IP</code> limit that blocks legitimate students behind campus NAT Wi-Fi while letting a 40-IP botnet flood links to one phishing domain.</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Gate 1 · 4.1</span><span class="lz-t">Sizing, Contract &amp; 302</span><span class="lz-d">Size 120:1 QPS/storage/RAM/egress, enforce 2 SQLite namespaces + tombstone cooldown, and prove 301 click loss vs 302.</span></div>
  <div class="lz-step"><span class="lz-k">Gate 2 · 4.2</span><span class="lz-t">Range Lease &amp; Feistel</span><span class="lz-d">Lease ID blocks with 80% prefetch across 6 servers, measure <code>ON CONFLICT</code> cliff at 80% fill, and scramble IDs with 42-bit Feistel Base58.</span></div>
  <div class="lz-step"><span class="lz-k">Gate 3 · 4.3</span><span class="lz-t">Edge, Hot Key &amp; Bloom</span><span class="lz-d">Meet global <code>p95 &lt; 25 ms</code> via Edge <code>waitUntil</code>, tame CRC16 hot shard + <code>451</code> Active Purge, and block 404 floods with Bloom + split LRU.</span></div>
  <div class="lz-step"><span class="lz-k">Gate 4 · 4.4</span><span class="lz-t">ClickHouse &amp; Anti-Abuse</span><span class="lz-d">Micro-batch WAL + hourly rollup vs OLTP bloat, catch DNS rebinding + Bait-and-Switch <code>451</code>, and defend NAT Wi-Fi + <code>eTLD+1</code> velocity.</span></div>
</div>

<p><strong>Four mandatory audit requirements you must prove with runnable measurements:</strong></p>
<ol>
  <li><strong>Gate 1 (4.1 — Sizing, 2-Namespace Contract &amp; 301 vs 302):</strong>
    <ul>
      <li><strong>[1A] Capacity sizing:</strong> For <code>50M</code> links/month at <code>120:1</code> (<code>10×</code> peak), compute average &amp; peak write/read QPS, 5-year storage (<code>RF=2</code>), Redis 80/20 hot RAM (assuming <code>5</code> clicks/active link/day), PostgreSQL replica miss QPS at <code>80%</code> vs <code>95%</code> hit rate, and <code>302</code> egress.</li>
      <li><strong>[1B] Two-namespace SQLite contract:</strong> Run real <code>node:sqlite</code> splitting case-sensitive random codes (<code>links</code>) from case-insensitive aliases (<code>custom_aliases</code> with <code>UNIQUE(code_lower)</code>), and verify <code>Idempotency-Key</code> replay/mismatch (<code>201/422</code>), reserved aliases (<code>422</code>), optimistic locking <code>If-Match</code> (<code>412</code>), lazy expiry (<code>410</code>), and a 90-day <strong>tombstone</strong> (soft-deleted placeholder blocking QR hijacking → <code>409</code>).</li>
      <li><strong>[1C] Redirect semantics:</strong> Simulate <code>40,000</code> clicks across browsers + shared proxies swapping destination at click <code>#16,000</code> to compare <code>301</code> vs <code>302 + no-store</code> vs <code>302 + max-age=60</code>.</li>
    </ul>
  </li>
  <li><strong>Gate 2 (4.2 — Multi-Server Code Generation &amp; Anti-Enumeration):</strong>
    <ul>
      <li><strong>[2A] Atomic ID Range Leasing:</strong> Compare 1-by-1 SQLite counter updates (<code>60,000</code> SQL) against leasing blocks of <code>1,000</code> IDs with <code>80%</code> prefetch (double-buffering) and 2 servers crashing mid-flight → prove <code>0</code> collisions and negligible waste on <code>58^7</code>.</li>
      <li><strong>[2B] Hash collisions &amp; dedup trap:</strong> Measure collision retries on a scaled <code>62^3 = 238,328</code> space at <code>10% / 50% / 80%</code> fill (<code>ON CONFLICT DO NOTHING</code> vs <code>SELECT → INSERT</code>) and demonstrate the <code>SHA-256(url)</code> deduplication collision bug.</li>
      <li><strong>[2C] Anti-enumeration codes:</strong> Implement a real <code>node:crypto</code> <strong>42-bit Balanced Feistel</strong> permutation (4 HMAC-SHA256 rounds) + <strong>Cycle-Walking</strong> (re-encrypting outputs <code>&ge; 58^7</code> until they land back in <code>[0 .. 58^7 - 1]</code> for a strict 1-to-1 bijection) into 7-char <strong>Base58</strong> (dropping <code>0/O/I/l</code>), verifying <code>50,000/50,000</code> unique codes and <code>5,000/5,000</code> exact decodes.</li>
    </ul>
  </li>
  <li><strong>Gate 3 (4.3 — Global Edge SLO, Hot Key CRC16 + 451 Kill-Switch &amp; Bloom Filter):</strong>
    <ul>
      <li><strong>[3A] Modeled 4-region Edge latency:</strong> Simulate VN/SEA/EU/US traffic against <code>p95 &lt; 25 ms</code> &amp; <code>p99 &lt; 60 ms</code> to compare single-region Origin, Edge <code>await click</code>, and Edge <code>ctx.waitUntil()</code> + warm <strong>PoP Cache API</strong>. <em>(Note: <code>p95 229.6 ms / 19.8 ms</code> in <code>[3A]</code> are results from a modeled latency simulation with assumed regional RTTs, not live Cloudflare CDN measurements.)</em></li>
      <li><strong>[3B] Hot shard &amp; Reverse <code>451</code> Kill-Switch:</strong> Compute real <code>CRC16("link:jobfair-hcm-26") % 16384</code> on a 6-shard Redis Cluster (<code>80,000 ops/s</code> cap/shard) to show 1 shard saturating above <code>100%</code> at <code>80%</code> hot load and cooling below <code>5%</code> with L1 RAM (6 nodes, 5s TTL, <strong>Single-Flight</strong> request coalescing) + Edge PoP; then simulate a <code>t=10s</code> <code>451</code> Kill-Switch on L0 PoP Cache API (Wait-TTL vs DEL-L2-only vs Reverse Active Purge <code>L3→L2→L1→L0</code>).</li>
      <li><strong>[3C] 404 flood &amp; Bloom Filter ceiling:</strong> Run real <code>node:sqlite</code> + a <code>Uint8Array</code> <strong>Bloom Filter</strong> (FNV-1a double hashing, <code>0</code> false negatives) + separated Negative LRU under <code>25,000</code> random 404 probes, and prove 3-billion-link Bloom RAM (<code>3.35 GiB</code>) exceeds the <code>128 MB</code> Cloudflare Worker isolate ceiling.</li>
    </ul>
  </li>
  <li><strong>Gate 4 (4.4 — Async ClickHouse Pipeline, 2-Layer Phishing Defense &amp; Multi-Dimensional Rate Limit):</strong>
    <ul>
      <li><strong>[4A] Decoupled analytics &amp; WAL micro-batching:</strong> Compare 1-year PG OLTP storage vs ClickHouse columnar compression (assumed <code>8×</code>) + 90-day TTL + <code>10,000</code>-row batches avoiding <code>Too many parts</code>; benchmark real on-disk <strong>SQLite WAL</strong> (Write-Ahead Log) single-row inserts vs <code>1,500</code>-row batches with bot filtering, <code>event_id</code> dedup, and hourly rollup speedup.</li>
      <li><strong>[4B] Two-layer phishing defense &amp; Sandbox Guard:</strong> Run real <code>node:sqlite</code> catching Layer 1 bad URLs in <code>&lt; 5 ms</code>, Layer 2 hop-2 DNS Rebinding (<code>10.0.1.8</code>) + Punycode/typosquatting at <code>t=0</code>, <strong>Bait-and-Switch</strong> at <code>t=2h</code> (<code>451</code> Active Purge), and a <strong>Sandbox Guard</strong> blocking non-prod calls to prod zones.</li>
      <li><strong>[4C] Multi-dimensional create rate limits:</strong> Prove campus NAT Wi-Fi protection for 60 students (<code>0.0%</code> false blocks vs <code>66.7%</code> naive IP), <code>while(true)</code> bug absorption via per-user dedup, 40-IP botnet blocking via <strong>Target Domain Velocity</strong> (registrable domain <code>eTLD+1</code>), and <code>300k/hr</code> spam cost asymmetry.</li>
    </ul>
  </li>
</ol>

<h3>2. Starter code (runnable) — watching all four Chapter 4 blind spots slip through</h3>
<p>Save or run <code>chay/sysd-4-5-lab/01-khung-bat-dau.mjs</code> on Node 22.13+ (on Node 22.5–22.12 add <code>--experimental-sqlite</code>). Notice how the four <code>TODO</code> stubs exit with code <code>0</code> without a single warning while letting four production disasters sail straight into launch:</p>

<pre><code class="language-javascript">// chay/sysd-4-5-lab/01-khung-bat-dau.mjs
// Starter code for Chapter 4 Lab — FlyerLink (flk.vn): short-link &amp; QR platform for 15 universities.
// Run with: node chay/sysd-4-5-lab/01-khung-bat-dau.mjs
// (Node 22.13+ needs no flag; Node 22.5-22.12 add --experimental-sqlite)
import { DatabaseSync } from 'node:sqlite';

const brief = {
  // Gate 1 (Lesson 4.1): Requirements, 120:1 sizing, API contract, expiry &amp; 301 vs 302
  writesPerMonth: 50_000_000,       // 50M new links/QR codes per month
  readWriteRatio: 120,              // 120:1 -&gt; 6B scans/clicks per month
  peakMultiplier: 10,
  yearsRetention: 5,
  defaultRedirectStatus: 301,       // BUG: defaults to 301 despite analytics &amp; live flyer destination edits!

  // Gate 2 (Lesson 4.2): Multi-server short-code generation &amp; anti-enumeration
  appServers: 6,
  totalBatchLinks: 60_000,
  idBlockSize: 1_000,
  crashServers: 2,
  codeStrategy: 'AUTO_INCREMENT + Base62 tran (0/O/I/l)', // BUG: DB hotspot, guessable &amp; confusing on print!

  // Gate 3 (Lesson 4.3): Fast redirects, Edge Worker, Hot Key &amp; Negative Cache
  peakHotRps: 100_000,
  hotKeyShare: 0.80,                // 1 career-fair QR takes 80% of peak traffic
  redisShards: 6,
  redisShardCapOps: 80_000,
  negativeCacheMode: 'SHARED_LRU_WITH_POSITIVE', // BUG: 404 scanner evicts live hot links!
  killSwitchMode: 'WAIT_TTL_60M',                // BUG: leaves victims exposed to phishing for 60 min!

  // Gate 4 (Lesson 4.4): ClickHouse analytics, 2-layer phishing defense &amp; create rate limits
  monthlyClicks: 6_000_000_000,     // 6B clicks/month
  clickIngestMode: 'SYNC_PG_INSERT_PER_CLICK',   // BUG: locks PG rows &amp; inserts row-by-row!
  phishingScanMode: 'SYNC_FETCH_IN_API_CONTAINER', // BUG: SSRF/DNS rebinding &amp; Cloudflare 524 risk!
  createRateLimitMode: 'IP_ONLY_20_PER_MIN',     // BUG: blocks campus NAT Wi-Fi &amp; misses botnets!
};

// BUG 1 (4.1): Skips sizing, does not split 2 namespaces, ships 301 &amp; hard-deletes expired aliases
function kiemCua1HopDongChuaSua(b) {
  // TODO (Fix Gate 1):
  // - Compute write/read avg &amp; peak QPS, 5y storage (RF=2), Redis 80/20 RAM, PG replica miss QPS &amp; egress
  // - Run real node:sqlite with 2 tables (case-sensitive links &amp; case-insensitive custom_aliases):
  //   verify Idempotency-Key (201/422), alias conflict/reserved (409/422), If-Match (412), lazy expiry (410) &amp; tombstone (409)
  // - Simulate 40,000 clicks across 3 cache layers (swap dest at #16,000) comparing 301 vs 302+no-store vs 302+max-age=60
  return {
    writesPerSecAvg: Number((b.writesPerMonth / (30 * 86400)).toFixed(1)),
    redirectStatus: b.defaultRedirectStatus,
    namespaceSeparated: false,
    tombstoneCooldownDays: 0,
    verdict: 'MAT THONG KE &amp; DINH URL CU VI 301, XOA CUNG DE BI CHIEM QR IN TREN TO ROI',
  };
}

// BUG 2 (4.2): Increments counter per link, deduplicates via SHA-256(url), prints raw Base62
function kiemCua2SinhMaChuaSua(b) {
  // TODO (Fix Gate 2):
  // - Run real node:sqlite: compare 1-by-1 (60,000 UPDATE) vs Range Lease 1,000 + 80% prefetch + 2 server crashes (0 collisions)
  // - Run real node:sqlite on 62^3 at 10%/50%/80% fill: ON CONFLICT DO NOTHING vs SELECT-&gt;INSERT &amp; SHA-256(url) dedup bug
  // - Reproduce Base62 enumeration attack, then build 42-bit Feistel (4 HMAC-SHA256 rounds) + Cycle-Walking into Base58 (no 0/O/I/l)
  return {
    codeStrategy: b.codeStrategy,
    rangeLeaseEnabled: false,
    ambiguousCharsRemoved: false,
    predictableEnumerationBlocked: false,
    verdict: 'NGHEN DB KHI TAO LINK, LO SAN LUONG &amp; LINK RIENG TU, IN TO ROI NHAM 0/O/I/l',
  };
}

// BUG 3 (4.3): Single-region Origin, 1 viral link melts 1 Redis shard, wait-TTL kill-switch &amp; shared Negative LRU
function kiemCua3DocNhanhChuaSua(b) {
  // TODO (Fix Gate 3):
  // - Model assumed 4-region latency (VN/SEA/EU/US) vs SLO p95 &lt; 25ms, p99 &lt; 60ms: Origin+PG vs Origin+Redis vs Edge(await) vs Edge(waitUntil+warm PoP Cache API)
  // - Compute CRC16(key)%16384 on 6 Redis Cluster shards for link:jobfair-hcm-26 (80% traffic) &amp; rescue with L1 RAM + Edge PoP
  // - Simulate Kill-Switch 451 at t=10s on L0 PoP Cache API (not KV &gt;=60s): wait TTL vs DEL L2 only vs Reverse Active Purge L3-&gt;L2-&gt;L1-&gt;L0
  // - Run real node:sqlite + Uint8Array Bloom Filter (FNV-1a, 0 false negatives) + split Negative LRU against 25,000 random 404 probes
  return {
    originRegion: 'Singapore only (no Edge Worker)',
    hotKeyMitigation: 'None (Redis Cluster thuan)',
    killSwitchMode: b.killSwitchMode,
    negativeCacheMode: b.negativeCacheMode,
    bloomFilterEnabled: false,
    verdict: 'TRUOT SLO TOAN CAU, CHAY 1 MANH REDIS, LO 451 SUOT 60P &amp; BOT 404 XOA SACH LRU',
  };
}

// BUG 4 (4.4): Row-by-row PG click inserts, sync fetch(url) in API container &amp; IP-only create rate limit
function kiemCua4ThongKeChongLamDungChuaSua(b) {
  // TODO (Fix Gate 4):
  // - Size 6B clicks/month (PG OLTP vs ClickHouse 8x columnar + 90d TTL + 10k micro-batch) &amp; benchmark on-disk SQLite WAL bot/dedup/rollup
  // - Run real node:sqlite 2-layer phishing defense (Layer 1 &lt; 5ms + Layer 2 DNS rebinding, Punycode/typo &amp; Bait-and-Switch at t=2h -&gt; 451 + Sandbox Guard)
  // - Simulate multi-dim rate limit: campus NAT Wi-Fi, while(true) dedup, 40-IP botnet (eTLD+1 Target Domain Velocity) &amp; spam cost asymmetry
  const db = new DatabaseSync(':memory:');
  db.exec('CREATE TABLE t (id INTEGER PRIMARY KEY)');
  db.close();
  return {
    clickIngestMode: b.clickIngestMode,
    phishingScanMode: b.phishingScanMode,
    createRateLimitMode: b.createRateLimitMode,
    sandboxGuardEnabled: false,
    verdict: 'NGHEN PG VI CLICK, LO SSRF/BAIT-AND-SWITCH, CHAN OAN WI-FI TRUONG &amp; LOT BOTNET',
  };
}

console.log('=== FLYERLINK LAB 4 — CHAY MA KHOI DAU (CHUA SUA 4 LOI CHUONG 4) ===');
console.log('1. Cua 1 - Hop dong &amp; 301/302 (4.1)  :', JSON.stringify(kiemCua1HopDongChuaSua(brief)));
console.log('2. Cua 2 - Sinh ma phan tan (4.2)    :', JSON.stringify(kiemCua2SinhMaChuaSua(brief)));
console.log('3. Cua 3 - Doc nhanh &amp; Hot Key (4.3) :', JSON.stringify(kiemCua3DocNhanhChuaSua(brief)));
console.log('4. Cua 4 - Thong ke &amp; Anti-Abuse(4.4):', JSON.stringify(kiemCua4ThongKeChongLamDungChuaSua(brief)));
console.log('Ket luan: Ca 4 cua cua FlyerLink deu con bay nghiem trong — hay sua 4 ham TODO!');</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1 — single run):</p>
<div class="out">=== FLYERLINK LAB 4 — CHAY MA KHOI DAU (CHUA SUA 4 LOI CHUONG 4) ===
1. Cua 1 - Hop dong &amp; 301/302 (4.1)  : {"writesPerSecAvg":19.3,"redirectStatus":301,"namespaceSeparated":false,"tombstoneCooldownDays":0,"verdict":"MAT THONG KE &amp; DINH URL CU VI 301, XOA CUNG DE BI CHIEM QR IN TREN TO ROI"}
2. Cua 2 - Sinh ma phan tan (4.2)    : {"codeStrategy":"AUTO_INCREMENT + Base62 tran (0/O/I/l)","rangeLeaseEnabled":false,"ambiguousCharsRemoved":false,"predictableEnumerationBlocked":false,"verdict":"NGHEN DB KHI TAO LINK, LO SAN LUONG &amp; LINK RIENG TU, IN TO ROI NHAM 0/O/I/l"}
3. Cua 3 - Doc nhanh &amp; Hot Key (4.3) : {"originRegion":"Singapore only (no Edge Worker)","hotKeyMitigation":"None (Redis Cluster thuan)","killSwitchMode":"WAIT_TTL_60M","negativeCacheMode":"SHARED_LRU_WITH_POSITIVE","bloomFilterEnabled":false,"verdict":"TRUOT SLO TOAN CAU, CHAY 1 MANH REDIS, LO 451 SUOT 60P &amp; BOT 404 XOA SACH LRU"}
4. Cua 4 - Thong ke &amp; Anti-Abuse(4.4): {"clickIngestMode":"SYNC_PG_INSERT_PER_CLICK","phishingScanMode":"SYNC_FETCH_IN_API_CONTAINER","createRateLimitMode":"IP_ONLY_20_PER_MIN","sandboxGuardEnabled":false,"verdict":"NGHEN PG VI CLICK, LO SSRF/BAIT-AND-SWITCH, CHAN OAN WI-FI TRUONG &amp; LOT BOTNET"}
Ket luan: Ca 4 cua cua FlyerLink deu con bay nghiem trong — hay sua 4 ham TODO!</div>

<h3>3. Three-tier hints (open the next tier only when stuck)</h3>
<p>Copy <code>01-khung-bat-dau.mjs</code> to your working file and solve one gate at a time. Read Tier 1 first; only move to Tier 2 or Tier 3 when genuinely stuck:</p>

<div class="callout ok"><p><strong>Tier 1 Hint — Architectural direction:</strong></p>
<ul>
  <li><strong>Gate 1 (4.1):</strong> Always size from peak reads (<code>120:1</code> × <code>10×</code> peak) and separate the Control Plane (<code>/v1/links</code>) from the cookie-free Data Plane (<code>flk.vn/{code}</code>). Keep random Base58 codes in a case-sensitive <code>links</code> table (ready for hash-partitioning by <code>code</code>) and custom aliases in a small unpartitioned <code>custom_aliases</code> table with <code>UNIQUE(code_lower)</code> + a 90-day tombstone cooldown. Default to <code>302 + Cache-Control: no-store</code> whenever click counts or live destination edits matter (RFC 9110/9111).</li>
  <li><strong>Gate 2 (4.2):</strong> Never hit PostgreSQL on every single link creation — lease blocks of <code>1,000–10,000</code> IDs per app server and prefetch the next block at <code>80%</code> usage (double-buffering). Drop <code>0/O/I/l</code> by switching to Base58 for printed QR flyers, and pass sequential IDs through a secret 42-bit Feistel permutation + Cycle-Walking so every code is 100% unique with zero DB retries yet impossible to enumerate sequentially.</li>
  <li><strong>Gate 3 (4.3):</strong> Speed of light in fiber (~200,000 km/s) makes a single Singapore Origin physically unable to satisfy global <code>p95 &lt; 25 ms</code>. Move redirects to Edge Workers using <code>ctx.waitUntil()</code> (never <code>await</code> click logging on the hot path). Protect hot Redis Cluster shards with L1 RAM (short TTL + Single-Flight) + Edge caching, purge <code>451</code> phishing kills in reverse order (<code>L3 → L2 → L1 → L0</code>), and separate Negative LRU behind a Base58 syntax gate + Origin Bloom Filter.</li>
  <li><strong>Gate 4 (4.4):</strong> Never put click writes on PostgreSQL OLTP — stream events asynchronously into micro-batched ClickHouse tables (columnar compression + 90-day raw TTL + hourly rollup). Split phishing defense into a <code>&lt; 5 ms</code> synchronous Gate 1 and an isolated sandbox Gate 2 that follows redirects, resolves DNS against private CIDRs, and re-scans on click spikes. Protect <code>POST /v1/links</code> with per-user dedup <em>before</em> quota, relaxed authenticated NAT IP ceilings, new-account ramp-up, and <code>eTLD+1</code> Target Domain Velocity.</li>
</ul></div>

<div class="callout warn"><p><strong>Tier 2 Hint — Exact formulas &amp; invariants:</strong></p>
<ul>
  <li><strong>Gate 1:</strong> With <code>50M</code> links/month, <code>120:1</code>, <code>10×</code> peak, 5 years (<code>3B</code> rows), <code>500 B</code> heap + <code>65%</code> B-tree: 1 copy = <code>2.25 TiB</code> (<code>4.50 TiB</code> at <code>RF=2</code>); <code>80/20</code> hot keys at assumed <code>5</code> clicks/link/day = <code>8M</code> keys × <code>320 B = 2.38 GiB</code> raw (<code>&ge; 3.34 GiB</code> provisioned with <code>1.4×</code> headroom); <code>302</code> egress at <code>450 B</code> = <code>83.33 Mbps</code> peak / <code>2.70 TB/month</code> decimal.</li>
  <li><strong>Gate 2:</strong> <code>58^7 = 2,207,984,167,552</code> (~<code>41.01</code> bits). Since <code>2^42 = 4,398,046,511,104</code>, a 42-bit Feistel network split into two 21-bit halves (<code>L, R</code>) with Cycle-Walking back into <code>[0 .. 58^7 - 1]</code> averages <code>2^42 / 58^7 ≈ 1.992</code> encryption steps per code and stays a guaranteed 1-to-1 bijection! Losing <code>500</code> buffered IDs when 2 servers crash wastes only <code>2.26e-8%</code> of <code>58^7</code>.</li>
  <li><strong>Gate 3:</strong> Redis Cluster maps keys via <code>CRC16(key) mod 16384</code>. At <code>100,000 req/s</code> peak with <code>80%</code> hot share, shard <code>#5</code> receives <code>80,000 + 20,000/6 = 83,333 ops/s</code> (<code>104.2%</code> of an <code>80,000 ops/s</code> shard cap). L1 RAM (6 nodes, 5s TTL, Single-Flight) collapses hot-key traffic to Redis down to <code>6 / 5 = 1.2 ops/s</code>. For Bloom Filters (Bloom, 1970): <code>m = -n·ln(p)/(ln 2)^2</code>, <code>k = (m/n)·ln 2</code> → <code>9.585 bits/link</code> at <code>1%</code> FPR (<code>3.35 GiB</code> for <code>3B</code> links) and <code>14.378 bits/link</code> at <code>0.1%</code> FPR (<code>15.06 GiB</code> for <code>9B</code> links — far beyond Cloudflare Workers' <code>128 MB</code> isolate limit).</li>
  <li><strong>Gate 4:</strong> At <code>6B</code> clicks/month (<code>320 B</code> raw): 1 year raw = <code>20.95 TiB</code> → PG OLTP (<code>1.9×</code> assumed bloat) <code>~39.81 TiB</code> vs ClickHouse (<code>8×</code> assumed columnar compression + 90-day TTL) <code>~0.65 TiB</code>, and batching <code>10,000</code> rows cuts <code>23,148</code> peak clicks/s down to <code>2.3 INSERT/s</code>. For spam cost asymmetry at <code>300k/hr</code>: <code>300k × 24 × 825 B = +5.5 GiB/day</code> PG, <code>+0.34 MiB/hr</code> Bloom growth, and <code>~$1,800/day</code> at an assumed <code>&#36;0.25/1,000</code> deep URL scan rate.</li>
</ul></div>

<div class="callout danger"><p><strong>Tier 3 Hint — Concrete SQLite &amp; crypto implementation details:</strong></p>
<ul>
  <li><strong>Gate 1 &amp; 2 (SQLite + Feistel):</strong> Use <code>UPDATE id_ranges SET next_id = next_id + ? WHERE name = 'flk' RETURNING next_id - ? AS start_id, next_id AS end_id</code> for atomic leasing. In 42-bit Feistel, mask both halves with <code>HALF_MASK = (1n &lt;&lt; 21n) - 1n</code>, compute <code>roundF(half, r)</code> via <code>createHmac('sha256', secretKey)</code>, loop <code>r = 0..3</code> to encode and <code>r = 3..0</code> to decode, repeating <code>do { x = feistelEnc42(x); } while (x &gt;= BigInt(58 ** 7))</code> for Cycle-Walking.</li>
  <li><strong>Gate 3 (Bloom Filter + Split LRU):</strong> Store bits in <code>new Uint8Array(Math.ceil(m / 8))</code> using double hashing <code>(h1 + Math.imul(i, h2)) &gt;&gt;&gt; 0</code> mod <code>m</code>. Check <code>BASE58_RE.test(code)</code> first, then <code>posLru.get(code)</code>, then <code>negLru.get(code)</code>, then <code>bf.mightHave(code)</code> — only query SQLite when all four pass!</li>
  <li><strong>Gate 4 (On-disk WAL Micro-batch + 2-Layer Phishing):</strong> Open a temporary file-backed SQLite DB in <code>os.tmpdir()</code> (cleaned up in <code>finally</code>) with <code>PRAGMA journal_mode = WAL; PRAGMA synchronous = NORMAL;</code> so single-row autocommits vs <code>1,500</code>-row <code>BEGIN…COMMIT</code> transactions reflect real disk WAL commit overhead, while <code>INSERT OR IGNORE INTO clean_clicks</code> deduplicates retries and <code>ON CONFLICT DO UPDATE</code> maintains <code>hourly_rollup</code>.</li>
</ul></div>

<p><strong>Reverse-order Emergency Kill-Switch <code>451</code> vs normal Read Path (preventing stale cache re-hydration):</strong></p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1. L3 · PostgreSQL</span><span class="lz-t">Freeze source of truth</span><span class="lz-d">Run <code>UPDATE links SET status = 'blocked'</code> first — otherwise any cache miss immediately re-hydrates the old active URL!</span></div>
  <div class="lz-step"><span class="lz-k">2. L2 · Redis Cluster</span><span class="lz-t">Overwrite with 451 tombstone</span><span class="lz-d">Do not merely <code>DEL</code>; write a short-TTL <code>blocked_451</code> marker so racing reads stop hitting PostgreSQL.</span></div>
  <div class="lz-step"><span class="lz-k">3. L1 · App RAM</span><span class="lz-t">Push invalidation event</span><span class="lz-d">Broadcast via Redis Pub/Sub + Outbox fallback so all 6 app nodes evict the hot entry within milliseconds.</span></div>
  <div class="lz-step"><span class="lz-k">4. L0 · Edge PoPs</span><span class="lz-t">Active Cache Purge (&lt;1s on Cache API)</span><span class="lz-d">Because the hot redirect path reads from L0 <strong>PoP Cache API</strong> (30s TTL backed by Origin L1/L2/L3, not KV), calling the Edge Purge Cache API clears the poisoned URL globally in an assumed <code>~0.5 s</code>, cutting victims from <code>100%</code> to <code>1.7%</code>. (If your Worker instead reads from Edge KV, deleting a KV key can still serve stale redirects for <code>60 s or more</code> — never claim <code>1.7%</code> / <code>0.5 s</code> for a KV read path.)</span></div>
</div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Gate 1 · 4.1 Contract</span><span class="lz-v">120:1 sizing with explicit assumptions; split <code>links</code> &amp; <code>custom_aliases</code>; <code>Idempotency-Key</code>, <code>If-Match</code>, 90-day tombstone &amp; default <code>302 no-store</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Gate 2 · 4.2 Code Gen</span><span class="lz-v">Atomic ID Range Leasing + 80% prefetch (<code>909×</code> fewer SQL); avoid <code>SHA-256(url)</code> dedup bug; 42-bit Feistel + Cycle-Walking Base58 (no <code>0/O/I/l</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">Gate 3 · 4.3 Fast Read</span><span class="lz-v">Edge Worker <code>ctx.waitUntil()</code> + warm PoP Cache API for global <code>p95 &lt; 25 ms</code>; L1 Single-Flight + Edge tames CRC16 hot shard; Reverse <code>451</code> Purge (Cache API); Base58 + Bloom + split Negative LRU.</span></div>
  <div class="lz-layer"><span class="lz-k">Gate 4 · 4.4 Analytics/Safety</span><span class="lz-v">Async ClickHouse <code>10k</code> micro-batch + 90-day TTL + hourly rollup; 2-layer phishing defense (<code>&lt;5 ms</code> sync + isolated sandbox re-scan + Sandbox Guard); NAT-safe multi-dim rate limit.</span></div>
</div>

<h3>4. Grading rubric for Lab 4 (10 points total)</h3>
<p>Grade your work strictly (passing bar: <strong>8.0 / 10</strong> with zero security leaks, zero code collisions, and zero silent analytics loss):</p>

<table>
  <thead>
    <tr><th>Criterion</th><th>Points</th><th>Full marks when…</th><th>Heavy deductions (-1 to -2 pts)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. Sizing, Contract &amp; 301/302 (4.1)</strong></td><td>2.5</td><td>Computes exact 120:1 QPS, 5y RF=2 storage, Redis 80/20 RAM, PG miss QPS &amp; egress; proves 2 SQLite namespaces, Idempotency (<code>201/422</code>), <code>If-Match</code> (<code>412</code>), lazy expiry (<code>410</code>) + tombstone (<code>409</code>), and 40k-click <code>301</code> vs <code>302</code> simulation.</td><td>Leaves default <code>301</code>, merges case-sensitive random codes with case-insensitive aliases, or hard-deletes expired aliases (QR hijacking).</td></tr>
    <tr><td><strong>2. Multi-Server Code Gen &amp; Feistel (4.2)</strong></td><td>2.5</td><td>Proves Range Lease + 80% prefetch + 2 server crashes cuts SQL by <code>&gt;500×</code> with <code>0</code> collisions; measures <code>ON CONFLICT</code> cliff at <code>80%</code> fill; exposes <code>SHA-256(url)</code> dedup bug; verifies <code>50,000/50,000</code> unique &amp; <code>5,000/5,000</code> round-trip 42-bit Feistel Base58.</td><td>Keeps 1-by-1 counter, keeps raw Base62 (<code>0/O/I/l</code> + sequential volume leak), or claims 7-char codes replace auth checks.</td></tr>
    <tr><td><strong>3. Global Edge, Hot Key &amp; Bloom (4.3)</strong></td><td>2.5</td><td>Proves single-region Origin &amp; Edge <code>await click</code> fail <code>p95 &lt; 25 ms</code> while Edge <code>waitUntil</code> passes; computes real CRC16 shard saturation (<code>&gt;100%</code>) rescued by L1+Edge; proves Reverse <code>451</code> Active Purge (<code>&lt;2%</code> victims); proves shared Negative LRU flooding vs 3-layer Bloom (<code>0</code> false negs, <code>&gt;99%</code> junk cut) &amp; <code>128 MB</code> Worker RAM ceiling.</td><td>Puts <code>await logClick()</code> on redirect path, deletes L2 only during phishing kill-switch, shares 1 LRU for positive &amp; negative entries, or tries loading a <code>3.35 GiB</code> Bloom Filter inside an Edge Worker.</td></tr>
    <tr><td><strong>4. ClickHouse, Phishing &amp; Rate Limit (4.4)</strong></td><td>2.5</td><td>Models PG OLTP vs ClickHouse <code>8×</code> + 90d TTL + <code>10k</code> batching; benchmarks on-disk SQLite WAL micro-batching (<code>&gt;4×</code> faster) + rollup (<code>&gt;50×</code> faster, accurate human count); catches L1 bad URLs, L2 DNS rebinding &amp; Bait-and-Switch <code>t=2h</code> + Sandbox Guard; proves NAT Wi-Fi <code>0%</code> false block, <code>while(true)</code> dedup &amp; <code>eTLD+1</code> botnet stop.</td><td>Inserts clicks row-by-row into PG, runs <code>fetch(longUrl)</code> inside API container, ignores post-creation Bait-and-Switch, or blocks campus Wi-Fi with IP-only rate limits.</td></tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap — shipping <code>HTTP 301</code> or hard-deleting expired aliases on printed QR flyers.</strong> Two seemingly harmless defaults cause irreversible real-world damage: (1) Under RFC 9110/9111, <code>301 Moved Permanently</code> is heuristically cacheable — in our 40,000-click rush-hour simulation, browsers and shared campus proxies swallow <code>69.2%</code> of clicks before they ever reach Origin, and after the organizer fixes a broken registration link at click <code>#16,000</code>, <code>68.6%</code> (<code>16,457</code>) of remaining visitors are still routed to the dead URL! (2) Hard-deleting <code>flk.vn/CareerFair26</code> the day after the fair lets an attacker register the exact same alias while thousands of printed flyers are still taped to dorm walls — turning the university's official QR code into a phishing funnel. Always keep <code>302 + no-store</code> (or short-TTL Edge + async click logging) and a 90-day tombstone cooldown.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — caching 404 misses inside the same LRU as live links, or deleting only Redis during a <code>451</code> phishing kill-switch.</strong> Both bugs look "clean" in unit tests and fail catastrophically under attack: (1) Storing negative <code>404</code> tokens inside the positive LRU lets a bot scanning <code>25,000</code> random codes trigger <code>32,916</code> evictions, slicing legitimate <code>GoodHit</code> from <code>77.2%</code> down to <code>37.5%</code> and nearly tripling DB queries on <em>real</em> links (<code>3,396 → 9,297</code>)! (2) When blocking a phishing link, issuing only <code>DEL</code> on Redis L2 leaves 12 Edge PoPs serving the malicious URL until their 30-second TTL expires (<code>41.5%</code> of traffic still compromised), while waiting for a 60-minute L2 TTL lets L1/Edge repeatedly re-hydrate the poisoned link (<code>100%</code> compromised). Always separate Negative LRU behind Base58 syntax + Origin Bloom Filter, and run <code>451</code> Active Purge strictly in reverse order: <code>L3 DB → L2 Redis tombstone → L1 invalidation → L0 Edge Purge</code>.</p></div>

<div class="callout warn"><p><strong>What if… &amp; Attacker's angle across all four gates:</strong> (1) <em>What if a junior accidentally runs a local test script with production credentials — just like the real <code>cuongthai.com</code> internal incident on 10/10/2026 (where dev tests wrote 98 junk files to the production R2 bucket and sent real emails — note: internal project incident, no public post-mortem)?</em> Gate 4's <strong>Sandbox Guard</strong> intercepts any non-production call targeting <code>prod</code> or <code>flk.vn</code> (returning <code>BLOCKED_NON_PROD_TARGETING_PROD</code>) so a dev machine can never accidentally trigger a production Edge Purge Everything or poison the phishing blocklist. (2) <em>What if your API container crashes or Cloudflare hits its ~100–125 s <code>524</code> timeout (or the real <code>cuongthai.com</code> 18/08/2026 <code>502</code> outage for ~7 minutes and <code>1.8 GB</code> disk <code>ENOSPC</code>, or the 02/07/2026 missing-route <code>404</code>)?</em> Never run synchronous <code>fetch(longUrl)</code> inside the API container (prevents 524 timeouts and SSRF), run post-deploy smoke tests on core <code>GET</code> routes before routing traffic, and put a 90-day raw TTL on click logs so disk never fills up silently. (3) <em>Attacker chain:</em> An attacker combines all four gates — registering a clean URL to pass Gate 1, using a 40-IP botnet to bypass naive IP limits at Gate 4, waiting 2 hours until the QR hits peak traffic, then flipping the destination page to a fake FPTU login (Bait-and-Switch) while blasting random 404 probes at Gate 3 to evict cache and slow down your emergency response. Only defending all four gates together closes the chain.</p></div>

<h3>✅ Reference solution (read only after trying)</h3>
<p>Save and run <code>chay/sysd-4-5-lab/02-loi-giai-tham-khao.mjs</code>. Every single parameter can be overridden via environment variables so you can immediately verify both the baseline and the 5-dimension stress scenario:</p>

<pre><code class="language-javascript">// chay/sysd-4-5-lab/02-loi-giai-tham-khao.mjs
// Reference solution for Chapter 4 Lab — FlyerLink (flk.vn): end-to-end synthesis of Lessons 4.1 -&gt; 4.4.
// Default run:
//   node chay/sysd-4-5-lab/02-loi-giai-tham-khao.mjs
// 5-dimension stress run:
//   WRITES_PER_MONTH=150000000 HOT_SHARE=0.90 BLOOM_FPR=0.001 DOMAIN_VELOCITY_LIMIT=5 SIMULATE_BAIT_SWITCH=0 node chay/sysd-4-5-lab/02-loi-giai-tham-khao.mjs
import { DatabaseSync } from 'node:sqlite';
import { createHash, createHmac } from 'node:crypto';
import { performance } from 'node:perf_hooks';
import { mkdtempSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';

const envNum = (k, def) =&gt; (process.env[k] !== undefined ? Number(process.env[k]) : def);
const CFG = {
  writesPerMonth: envNum('WRITES_PER_MONTH', 50_000_000),
  readWriteRatio: envNum('READ_WRITE_RATIO', 120),
  peakMult: envNum('PEAK_MULTIPLIER', 10),
  years: 5,
  avgClicksPerActiveLinkDay: 5,
  blockSize: envNum('BLOCK_SIZE', 1_000),
  hotPeakRps: envNum('HOT_PEAK_RPS', 100_000),
  hotShare: envNum('HOT_SHARE', 0.80),
  bloomFpr: envNum('BLOOM_FPR', 0.01),
  domainVelocityLimit: envNum('DOMAIN_VELOCITY_LIMIT', 12),
  simulateBaitSwitch: envNum('SIMULATE_BAIT_SWITCH', 1),
  secretKey: process.env.SECRET_KEY || 'flyerlink-feistel-v1-key',
};

// Deterministic PRNG (xorshift32) for reproducible benchmarks
function makeRng(seed) {
  let s = seed &gt;&gt;&gt; 0;
  return () =&gt; {
    s ^= s &lt;&lt; 13; s ^= s &gt;&gt;&gt; 17; s ^= s &lt;&lt; 5;
    return (s &gt;&gt;&gt; 0) / 4294967296;
  };
}
const fmt = (n, d = 1) =&gt; n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
const fmtInt = (n) =&gt; Math.round(n).toLocaleString('en-US');

// ============================================================================
// GATE 1 (4.1): 120:1 Sizing, 2-Namespace Contract, Tombstone &amp; 301 vs 302
// ============================================================================
function giaiCua1HopDongVa301() {
  console.log('&#92;n=== CUA 1 (BAI 4.1): UOC LUONG 120:1, HOP DONG 2 BANG &amp; 301 VS 302 ===');
  const secMonth = 30 * 86400;
  const writesAvg = CFG.writesPerMonth / secMonth;
  const writesPeak = writesAvg * CFG.peakMult;
  const readsMonth = CFG.writesPerMonth * CFG.readWriteRatio;
  const readsAvg = readsMonth / secMonth;
  const readsPeak = readsAvg * CFG.peakMult;
  const totalLinks5y = CFG.writesPerMonth * 12 * CFG.years;
  // Reference assumptions: 500 B/row heap + 65% B-tree, 320 B/Redis entry, 450 B/302 header
  const heapTiB = (totalLinks5y * 500) / (1024 ** 4);
  const idxTiB = heapTiB * 0.65;
  const oneCopyTiB = heapTiB + idxTiB;
  const rf2TiB = oneCopyTiB * 2;
  const dailyReads = readsMonth / 30;
  const hotKeys = (dailyReads / CFG.avgClicksPerActiveLinkDay) * 0.20;
  const redisRawGiB = (hotKeys * 320) / (1024 ** 3);
  const redisProvisionGiB = redisRawGiB * 1.4; // ~40% fragmentation &amp; headroom
  const missAt80 = readsPeak * 0.20;
  const missAt95 = readsPeak * 0.05;
  const egressPeakMbps = (readsPeak * 450 * 8) / 1e6;
  const egressMonthTb = (readsMonth * 450) / 1e12;

  console.log('[1A] Uoc luong FlyerLink (' + fmtInt(CFG.writesPerMonth) + ' link/thang, ' + CFG.readWriteRatio + ':1, dinh ' + CFG.peakMult + 'x, gia dinh 5 click/link/ngay):');
  console.log('  Ghi TB/dinh       : ' + fmt(writesAvg) + ' / ' + fmt(writesPeak) + ' req/s | Doc TB/dinh: ' + fmt(readsAvg) + ' / ' + fmt(readsPeak) + ' req/s');
  console.log('  Luu tru 5 nam     : ' + fmtInt(totalLinks5y) + ' dong -&gt; ' + fmt(oneCopyTiB, 2) + ' TiB/ban sao (' + fmt(rf2TiB, 2) + ' TiB voi RF=2)');
  console.log('  RAM Redis 80/20   : ' + fmtInt(hotKeys) + ' hot key -&gt; ' + fmt(redisRawGiB, 2) + ' GiB thuan (&gt;= ' + fmt(redisProvisionGiB, 2) + ' GiB cap phat)');
  console.log('  Miss xuong PG Rep : hit 80% -&gt; ' + fmt(missAt80) + ' req/s dinh | hit 95% -&gt; ' + fmt(missAt95) + ' req/s dinh');
  console.log('  Egress 302 (450B) : ' + fmt(egressPeakMbps, 2) + ' Mbps dinh | ' + fmt(egressMonthTb, 2) + ' TB/thang (thap phan)');

  // 1B: Real node:sqlite split 2 namespaces + Idempotency + If-Match + Lazy Expiry + Tombstone
  const db = new DatabaseSync(':memory:');
  db.exec(&#96;
    CREATE TABLE links (
      code TEXT PRIMARY KEY,
      long_url TEXT NOT NULL,
      owner_id TEXT NOT NULL,
      version INTEGER NOT NULL DEFAULT 1,
      status TEXT NOT NULL DEFAULT 'active',
      expires_at INTEGER
    );
    CREATE TABLE custom_aliases (
      code_lower TEXT PRIMARY KEY,
      code_display TEXT NOT NULL,
      long_url TEXT NOT NULL,
      owner_id TEXT NOT NULL,
      version INTEGER NOT NULL DEFAULT 1,
      status TEXT NOT NULL DEFAULT 'active',
      expires_at INTEGER,
      cooldown_until INTEGER
    );
    CREATE TABLE idempotency_keys (
      idem_key TEXT PRIMARY KEY,
      payload_hash TEXT NOT NULL,
      status_code INTEGER NOT NULL,
      response_json TEXT NOT NULL
    );
  &#96;);
  const RESERVED = new Set(['api', 'v1', 'admin', 'health', 'well-known', 'assets']);
  let nowSec = 1_760_000_000;

  function isSafeUrl(u) {
    try {
      const parsed = new URL(u);
      if (parsed.protocol !== 'http:' &amp;&amp; parsed.protocol !== 'https:') return false;
      if (parsed.username || parsed.password) return false;
      if (parsed.hostname === 'flk.vn' || parsed.hostname === '169.254.169.254' || parsed.hostname === '127.0.0.1') return false;
      return true;
    } catch { return false; }
  }

  function createLink({ ownerId, longUrl, alias, randomCode, ttlSec, idemKey }) {
    const pHash = createHash('sha256').update(JSON.stringify({ ownerId, longUrl, alias, randomCode, ttlSec })).digest('hex');
    if (idemKey) {
      const prev = db.prepare('SELECT payload_hash, status_code, response_json FROM idempotency_keys WHERE idem_key = ?').get(idemKey);
      if (prev) {
        if (prev.payload_hash !== pHash) return { status: 422, code: 'IDEMPOTENCY_PAYLOAD_MISMATCH' };
        return { status: prev.status_code, replayed: true, body: JSON.parse(prev.response_json) };
      }
    }
    if (!isSafeUrl(longUrl)) return { status: 422, code: 'INVALID_OR_UNSAFE_URL' };
    const expiresAt = ttlSec ? nowSec + ttlSec : null;
    if (alias) {
      const lower = alias.toLowerCase();
      if (RESERVED.has(lower) || !/^[a-z0-9-]{4,30}$/.test(lower)) return { status: 422, code: 'RESERVED_OR_BAD_ALIAS' };
      const existing = db.prepare('SELECT status, cooldown_until FROM custom_aliases WHERE code_lower = ?').get(lower);
      if (existing) {
        if (existing.status === 'expired' &amp;&amp; existing.cooldown_until &amp;&amp; nowSec &lt; existing.cooldown_until) {
          return { status: 409, code: 'ALIAS_IN_COOLDOWN' };
        }
        return { status: 409, code: 'ALIAS_TAKEN' };
      }
      db.prepare('INSERT INTO custom_aliases(code_lower, code_display, long_url, owner_id, expires_at) VALUES (?,?,?,?,?)')
        .run(lower, alias, longUrl, ownerId, expiresAt);
      const body = { code: alias, namespace: 'custom_aliases', version: 'v1' };
      if (idemKey) db.prepare('INSERT INTO idempotency_keys VALUES (?,?,?,?)').run(idemKey, pHash, 201, JSON.stringify(body));
      return { status: 201, body };
    }
    db.prepare('INSERT INTO links(code, long_url, owner_id, expires_at) VALUES (?,?,?,?)')
      .run(randomCode, longUrl, ownerId, expiresAt);
    const body = { code: randomCode, namespace: 'links', version: 'v1' };
    if (idemKey) db.prepare('INSERT INTO idempotency_keys VALUES (?,?,?,?)').run(idemKey, pHash, 201, JSON.stringify(body));
    return { status: 201, body };
  }

  function resolveAlias(alias) {
    const row = db.prepare('SELECT long_url, status, expires_at FROM custom_aliases WHERE code_lower = ?').get(alias.toLowerCase());
    if (!row) return { status: 404 };
    if (row.status === 'blocked') return { status: 451 };
    if (row.status === 'expired' || (row.expires_at !== null &amp;&amp; nowSec &gt;= row.expires_at)) return { status: 410 };
    return { status: 302, location: row.long_url };
  }

  function patchAlias(alias, newUrl, ifMatchVersion) {
    const res = db.prepare('UPDATE custom_aliases SET long_url = ?, version = version + 1 WHERE code_lower = ? AND version = ?')
      .run(newUrl, alias.toLowerCase(), ifMatchVersion);
    return res.changes === 1 ? { status: 200, version: 'v' + (ifMatchVersion + 1) } : { status: 412, code: 'PRECONDITION_FAILED' };
  }

  const r1 = createLink({ ownerId: 'clubA', longUrl: 'https://fpt.edu.vn/career-26', alias: 'CareerFair26', ttlSec: 3600, idemKey: 'idem-001' });
  const r2 = createLink({ ownerId: 'clubA', longUrl: 'https://fpt.edu.vn/career-26', alias: 'CareerFair26', ttlSec: 3600, idemKey: 'idem-001' });
  const r3 = createLink({ ownerId: 'clubA', longUrl: 'https://evil.example/diff', alias: 'CareerFair26', ttlSec: 3600, idemKey: 'idem-001' });
  const r4 = createLink({ ownerId: 'clubB', longUrl: 'https://other.edu.vn/x', alias: 'careerfair26' });
  const r5 = createLink({ ownerId: 'clubB', longUrl: 'https://other.edu.vn/y', alias: 'admin' });
  const r6 = createLink({ ownerId: 'clubA', longUrl: 'https://fpt.edu.vn/a', randomCode: 'k7M9pQ2' });
  const r7 = createLink({ ownerId: 'clubB', longUrl: 'https://fpt.edu.vn/b', randomCode: 'k7m9pq2' });
  const pOk = patchAlias('CareerFair26', 'https://fpt.edu.vn/career-26-v2', 1);
  const pStale = patchAlias('CareerFair26', 'https://fpt.edu.vn/stale-overwrite', 1);
  const gBefore = resolveAlias('CareerFair26');
  nowSec += 3700; // past expiry before background sweep runs
  const gLazy = resolveAlias('CareerFair26');
  // Background sweep keeps 90-day tombstone to block QR flyer hijacking
  db.prepare("UPDATE custom_aliases SET status = 'expired', cooldown_until = ? WHERE status = 'active' AND expires_at &lt;= ?")
    .run(nowSec + 90 * 86400, nowSec);
  const hijack = createLink({ ownerId: 'attacker', longUrl: 'https://phish.invalid/steal', alias: 'CareerFair26' });
  db.close();

  console.log('[1B] Hop dong SQLite 2 khong gian ten (links case-sensitive vs custom_aliases case-insensitive):');
  console.log('  Idempotency       : lan1=' + r1.status + ' | retry=' + r2.status + '(replayed=' + r2.replayed + ') | sai payload=' + r3.status + '(' + r3.code + ')');
  console.log('  Namespace &amp; Alias : trung hoa/thuong=' + r4.status + '(' + r4.code + ') | reserved=' + r5.status + ' | Base58 k7M9pQ2 &amp; k7m9pq2=' + r6.status + '/' + r7.status);
  console.log('  If-Match &amp; Expiry : patchA=' + pOk.status + '(' + pOk.version + ') | patchB cu=' + pStale.status + ' | truoc/sau han=' + gBefore.status + '/' + gLazy.status + ' | chiem QR=' + hijack.status + '(' + hijack.code + ')');

  // 1C: 40,000-click simulation across 3 cache layers (swap destination at click #16,000)
  function simRedirect(mode) {
    const rng = makeRng(4102026);
    const total = 40_000, browsers = 18_000, proxies = 160, proxyShare = 0.25, swapAt = 16_000;
    const bCache = new Map(), pCache = new Map();
    let originHits = 0, staleDest = 0;
    const ttl = mode === '301' ? 86400 : mode === '302-60s' ? 60 : 0;
    for (let i = 0; i &lt; total; i++) {
      const t = i * 0.25; // 10,000 seconds ~ 2.8-hour career-fair rush
      const curVer = i &gt;= swapAt ? 2 : 1;
      const bId = Math.floor(rng() * browsers);
      const useProxy = rng() &lt; proxyShare;
      const pId = useProxy ? Math.floor(rng() * proxies) : -1;
      let servedVer = null;
      if (ttl &gt; 0) {
        const bc = bCache.get(bId);
        if (bc &amp;&amp; t &lt; bc.exp) servedVer = bc.ver;
        else if (useProxy) {
          const pc = pCache.get(pId);
          if (pc &amp;&amp; t &lt; pc.exp) { servedVer = pc.ver; bCache.set(bId, pc); }
        }
      }
      if (servedVer === null) {
        originHits++;
        servedVer = curVer;
        if (ttl &gt; 0) {
          const entry = { ver: curVer, exp: t + ttl };
          bCache.set(bId, entry);
          if (useProxy) pCache.set(pId, entry);
        }
      }
      if (i &gt;= swapAt &amp;&amp; servedVer !== 2) staleDest++;
    }
    const lostPct = ((total - originHits) / total) * 100;
    const stalePct = (staleDest / (total - swapAt)) * 100;
    return { originHits, lostClicks: total - originHits, lostPct, staleDest, stalePct };
  }
  const s301 = simRedirect('301');
  const s302 = simRedirect('302-nostore');
  const s302c = simRedirect('302-60s');
  console.log('[1C] Mo phong 40,000 click (doi dich tai #16,000, 18k trinh duyet, 25% proxy chia se):');
  console.log('  301 mac dinh (TTL 24h mo phong) : ve Origin ' + fmtInt(s301.originHits) + ' | mat ' + fmt(s301.lostPct) + '% click | dinh URL cu ' + fmt(s301.stalePct) + '% (' + fmtInt(s301.staleDest) + ')');
  console.log('  302 + Cache-Control: no-store   : ve Origin ' + fmtInt(s302.originHits) + ' | mat ' + fmt(s302.lostPct) + '% click | dinh URL cu ' + fmt(s302.stalePct) + '% (' + fmtInt(s302.staleDest) + ')');
  console.log('  302 + public, max-age=60        : ve Origin ' + fmtInt(s302c.originHits) + ' | mat ' + fmt(s302c.lostPct) + '% click | dinh URL cu ' + fmt(s302c.stalePct) + '% (' + fmtInt(s302c.staleDest) + ')');
}

// ============================================================================
// GATE 2 (4.2): Range Leasing, Hash + ON CONFLICT Cliff &amp; 42-bit Feistel Base58
// ============================================================================
function giaiCua2SinhMaPhanTan() {
  console.log('&#92;n=== CUA 2 (BAI 4.2): CAP DAI ID, BAM + ON CONFLICT &amp; FEISTEL 42-BIT BASE58 ===');
  const BASE58 = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
  const BASE62 = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
  const SPACE58_7 = 58 ** 7; // 2,207,984,167,552

  // 2A: 1-by-1 counter vs ID Range Leasing + 80% prefetch + 2 server crashes on SQLite
  const db = new DatabaseSync(':memory:');
  db.exec('CREATE TABLE id_ranges (name TEXT PRIMARY KEY, next_id INTEGER NOT NULL); INSERT INTO id_ranges VALUES (&#92;'flk&#92;', 1000000);');
  const stmtOne = db.prepare('UPDATE id_ranges SET next_id = next_id + 1 WHERE name = &#92;'flk&#92;' RETURNING next_id - 1 AS id');
  const stmtLease = db.prepare('UPDATE id_ranges SET next_id = next_id + ? WHERE name = &#92;'flk&#92;' RETURNING next_id - ? AS start_id, next_id AS end_id');

  const TOTAL_LINKS = 60_000, SERVERS = 6, BSIZE = CFG.blockSize;
  const t1 = performance.now();
  for (let i = 0; i &lt; TOTAL_LINKS; i++) stmtOne.get();
  const msOne = performance.now() - t1;

  db.exec('UPDATE id_ranges SET next_id = 1000000 WHERE name = &#92;'flk&#92;'');
  const t2 = performance.now();
  let leaseSql = 0, prefetchCount = 0, wastedIds = 0;
  const issued = new Set();
  const nodes = Array.from({ length: SERVERS }, (_, id) =&gt; {
    leaseSql++;
    const r = stmtLease.get(BSIZE, BSIZE);
    return { id, cur: r.start_id, end: r.end_id, next: null };
  });
  for (let i = 0; i &lt; TOTAL_LINKS; i++) {
    const n = nodes[i % SERVERS];
    if (i === 28_500) {
      // 2 servers crash mid-flight -&gt; discard remaining RAM-buffered IDs
      for (const idx of [1, 4]) {
        const cn = nodes[idx];
        wastedIds += (cn.end - cn.cur) + (cn.next ? cn.next.end - cn.next.start : 0);
        leaseSql++;
        const nr = stmtLease.get(BSIZE, BSIZE);
        cn.cur = nr.start_id; cn.end = nr.end_id; cn.next = null;
      }
    }
    if (!n.next &amp;&amp; (n.end - n.cur) &lt;= Math.floor(BSIZE * 0.2)) {
      leaseSql++; prefetchCount++;
      const nr = stmtLease.get(BSIZE, BSIZE);
      n.next = { start: nr.start_id, end: nr.end_id };
    }
    if (n.cur &gt;= n.end) {
      if (n.next) { n.cur = n.next.start; n.end = n.next.end; n.next = null; }
      else { leaseSql++; const nr = stmtLease.get(BSIZE, BSIZE); n.cur = nr.start_id; n.end = nr.end_id; }
    }
    issued.add(n.cur++);
  }
  const msLease = performance.now() - t2;
  const collisionsLease = TOTAL_LINKS - issued.size;
  const wastePct = (wastedIds / SPACE58_7) * 100;
  db.close();

  console.log('[2A] SQLite 6 server phat 60,000 ID (BLOCK_SIZE=' + BSIZE + ', nap goi dau 80%, 2 server crash):');
  console.log('  Cap 1-by-1        : 60,000 SQL | ' + fmt(msOne) + ' ms');
  console.log('  Cap dai ID + 80%  : ' + leaseSql + ' SQL (' + fmt(TOTAL_LINKS / leaseSql) + 'x it SQL, nhanh ' + fmt(msOne / msLease) + 'x) | trung=' + collisionsLease + ' | prefetch=' + prefetchCount + ' | bo phi=' + wastedIds + ' ID (' + wastePct.toExponential(2) + '% cua 58^7)');

  // 2B: Collision stress at 10% / 50% / 80% fill on scaled-down 62^3 = 238,328 space
  const SPACE_SMALL = 62 ** 3;
  const MAX_RETRIES = 8, BATCH = 3_000;
  function testFill(fillPct) {
    const db2 = new DatabaseSync(':memory:');
    db2.exec('CREATE TABLE codes (c INTEGER PRIMARY KEY)');
    const ins = db2.prepare('INSERT OR IGNORE INTO codes VALUES (?)');
    const rng = makeRng(4200 + Math.round(fillPct * 100));
    const prefill = Math.floor(SPACE_SMALL * fillPct);
    db2.exec('BEGIN');
    for (let i = 0; i &lt; prefill; i++) ins.run(i);
    db2.exec('COMMIT');

    let onConflictSql = 0, selectThenSql = 0, exceeded = 0;
    for (let i = 0; i &lt; BATCH; i++) {
      let ok = false;
      for (let r = 0; r &lt; MAX_RETRIES; r++) {
        const cand = Math.floor(rng() * SPACE_SMALL);
        onConflictSql++;
        const ch = ins.run(cand).changes;
        if (ch === 1) { ok = true; break; }
      }
      if (!ok) exceeded++;
    }
    const db3 = new DatabaseSync(':memory:');
    db3.exec('CREATE TABLE codes (c INTEGER PRIMARY KEY)');
    const ins3 = db3.prepare('INSERT OR IGNORE INTO codes VALUES (?)');
    const sel3 = db3.prepare('SELECT 1 FROM codes WHERE c = ?');
    const rng2 = makeRng(4200 + Math.round(fillPct * 100));
    db3.exec('BEGIN');
    for (let i = 0; i &lt; prefill; i++) ins3.run(i);
    db3.exec('COMMIT');
    for (let i = 0; i &lt; BATCH; i++) {
      for (let r = 0; r &lt; MAX_RETRIES; r++) {
        const cand = Math.floor(rng2() * SPACE_SMALL);
        selectThenSql++;
        if (!sel3.get(cand)) { selectThenSql++; ins3.run(cand); break; }
      }
    }
    db2.close(); db3.close();
    const savePct = ((selectThenSql - onConflictSql) / selectThenSql) * 100;
    return { onConflictSql, selectThenSql, savePct, exceeded };
  }
  const f10 = testFill(0.10), f50 = testFill(0.50), f80 = testFill(0.80);
  const hashUrl = (u) =&gt; createHash('sha256').update(u).digest('base64url').slice(0, 7);
  const clubUrl = 'https://fpt.edu.vn/register-tech-day';
  console.log('[2B] Ap tai trung ma (62^3 = 238,328, chen 3,000 ma, MAX_RETRIES=8):');
  console.log('  10% day : ON CONFLICT ' + fmtInt(f10.onConflictSql) + ' SQL vs SELECT-&gt;INS ' + fmtInt(f10.selectThenSql) + ' (tiet kiem ' + fmt(f10.savePct) + '%) | vuot tran=' + f10.exceeded);
  console.log('  50% day : ON CONFLICT ' + fmtInt(f50.onConflictSql) + ' SQL vs SELECT-&gt;INS ' + fmtInt(f50.selectThenSql) + ' (tiet kiem ' + fmt(f50.savePct) + '%) | vuot tran=' + f50.exceeded);
  console.log('  80% day : ON CONFLICT ' + fmtInt(f80.onConflictSql) + ' SQL vs SELECT-&gt;INS ' + fmtInt(f80.selectThenSql) + ' (tiet kiem ' + fmt(f80.savePct) + '%) | vuot tran=' + f80.exceeded + ' (' + fmt((f80.exceeded / BATCH) * 100) + '%)');
  console.log('  Loi bam gop trung : CLB A &amp; Phong Dao tao cung URL -&gt; cung ma /' + hashUrl(clubUrl) + ' (tron lan thong ke &amp; quyen xoa!)');

  // 2C: Balanced 42-bit Feistel (4 HMAC-SHA256 rounds) + Cycle-Walking into 7-char Base58
  const HALF_BITS = 21n;
  const HALF_MASK = (1n &lt;&lt; HALF_BITS) - 1n;
  const LIMIT_58 = BigInt(SPACE58_7);
  function roundF(halfVal, round) {
    const buf = Buffer.alloc(5);
    buf.writeUInt32BE(Number(halfVal), 0);
    buf[4] = round;
    const h = createHmac('sha256', CFG.secretKey).update(buf).digest();
    return BigInt(h.readUInt32BE(0)) &amp; HALF_MASK;
  }
  function feistelEnc42(x) {
    let L = (x &gt;&gt; HALF_BITS) &amp; HALF_MASK;
    let R = x &amp; HALF_MASK;
    for (let r = 0; r &lt; 4; r++) {
      const nextL = R;
      const nextR = L ^ roundF(R, r);
      L = nextL; R = nextR;
    }
    return (L &lt;&lt; HALF_BITS) | R;
  }
  function feistelDec42(y) {
    let L = (y &gt;&gt; HALF_BITS) &amp; HALF_MASK;
    let R = y &amp; HALF_MASK;
    for (let r = 3; r &gt;= 0; r--) {
      const prevR = L;
      const prevL = R ^ roundF(L, r);
      L = prevL; R = prevR;
    }
    return (L &lt;&lt; HALF_BITS) | R;
  }
  function encodeIdBase58(id) {
    let x = BigInt(id), walks = 0;
    do { x = feistelEnc42(x); walks++; } while (x &gt;= LIMIT_58);
    let n = x, out = '';
    for (let i = 0; i &lt; 7; i++) { out = BASE58[Number(n % 58n)] + out; n /= 58n; }
    return { code: out, walks };
  }
  function decodeCodeBase58(code) {
    let x = 0n;
    for (const ch of code) x = x * 58n + BigInt(BASE58.indexOf(ch));
    do { x = feistelDec42(x); } while (x &gt;= LIMIT_58);
    return Number(x);
  }
  function toBase62Plain(n) {
    let s = ''; do { s = BASE62[n % 62] + s; n = Math.floor(n / 62); } while (n &gt; 0);
    return s;
  }

  const START_ID = 1_800_000, VERIFY_N = 50_000;
  const t3 = performance.now();
  const seen = new Set();
  let totalWalks = 0, roundTripOk = 0;
  for (let i = 0; i &lt; VERIFY_N; i++) {
    const id = START_ID + i;
    const { code, walks } = encodeIdBase58(id);
    seen.add(code);
    totalWalks += walks;
    if (i &lt; 5_000 &amp;&amp; decodeCodeBase58(code) === id) roundTripOk++;
  }
  const msFeistel = performance.now() - t3;
  const ex0 = encodeIdBase58(START_ID).code;
  const ex1 = encodeIdBase58(START_ID + 1).code;
  const exEnd = encodeIdBase58(START_ID + 24_600).code;
  console.log('[2C] Chong doan ma — Base62 tran vs Feistel 42-bit + Cycle-Walking Base58 (bo 0/O/I/l):');
  console.log('  Base62 tran lo 0% sai so : id 1,800,000 -&gt; /' + toBase62Plain(START_ID) + ' | id +24,600 -&gt; /' + toBase62Plain(START_ID + 24_600) + ' (quet +1/-1 ra ngay link ben canh)');
  console.log('  Feistel 42b + Base58     : ' + START_ID + ' -&gt; /' + ex0 + ' | +1 -&gt; /' + ex1 + ' | +24,600 -&gt; /' + exEnd);
  console.log('  Kiem chung ' + fmtInt(VERIFY_N) + ' ID      : duy nhat=' + fmtInt(seen.size) + '/' + fmtInt(VERIFY_N) + ' (trung=' + (VERIFY_N - seen.size) + ') | dao nguoc=' + roundTripOk + '/5000 | walk TB=' + fmt(totalWalks / VERIFY_N, 2) + ' | ~' + fmtInt((VERIFY_N / msFeistel) * 1000) + ' ma/s');
}

// ============================================================================
// GATE 3 (4.3): Global Edge SLO, Hot Key CRC16 + 451 Active Purge &amp; Bloom Filter
// ============================================================================
function giaiCua3DocNhanhVaHotKey() {
  console.log('&#92;n=== CUA 3 (BAI 4.3): EDGE SLO, HOT KEY CRC16 + KILL-SWITCH 451 &amp; BLOOM FILTER ===');
  const regions = [
    { name: 'VN', share: 0.40, toSg: 38, toEdge: 11 },
    { name: 'SEA', share: 0.25, toSg: 22, toEdge: 12 },
    { name: 'EU', share: 0.20, toSg: 165, toEdge: 14 },
    { name: 'US', share: 0.15, toSg: 215, toEdge: 15 },
  ];
  function evalLatency(mode) {
    const rng = makeRng(4301);
    const N = 20_000, lats = [];
    for (let i = 0; i &lt; N; i++) {
      const r = rng();
      let acc = 0, reg = regions[0];
      for (const g of regions) { acc += g.share; if (r &lt;= acc) { reg = g; break; } }
      const jitter = (rng() - 0.5) * 4;
      let lat = 0;
      if (mode === 'origin-pg') lat = reg.toSg + 14 + jitter;
      else if (mode === 'origin-redis') lat = reg.toSg + (rng() &lt; 0.85 ? 2 : 14) + jitter;
      else if (mode === 'edge-await') lat = reg.toEdge + 3 + 22 + jitter; // sync await click +22ms
      else if (mode === 'edge-warm-cache') lat = reg.toEdge + (rng() &lt; 0.96 ? 3 : 16) + jitter; // waitUntil + warm L0 PoP Cache API (not KV)
      lats.push(Math.max(1, lat));
    }
    lats.sort((a, b) =&gt; a - b);
    const p50 = lats[Math.floor(N * 0.50)], p95 = lats[Math.floor(N * 0.95)], p99 = lats[Math.floor(N * 0.99)];
    return { p50, p95, p99, pass: p95 &lt; 25 &amp;&amp; p99 &lt; 60 ? 'DAT' : 'KHONG' };
  }
  const lPg = evalLatency('origin-pg');
  const lRd = evalLatency('origin-redis');
  const lAw = evalLatency('edge-await');
  const lCache = evalLatency('edge-warm-cache');
  console.log('[3A] Mo hinh do tre gia dinh 4 khu vuc (20,000 req, SLO: p95 &lt; 25ms &amp; p99 &lt; 60ms):');
  console.log('  Origin SG + PG               : p50 ' + fmt(lPg.p50) + ' | p95 ' + fmt(lPg.p95) + ' | p99 ' + fmt(lPg.p99) + ' ms -&gt; SLO ' + lPg.pass);
  console.log('  Origin SG + Redis L2         : p50 ' + fmt(lRd.p50) + ' | p95 ' + fmt(lRd.p95) + ' | p99 ' + fmt(lRd.p99) + ' ms -&gt; SLO ' + lRd.pass);
  console.log('  Edge Worker (await click!)   : p50 ' + fmt(lAw.p50) + ' | p95 ' + fmt(lAw.p95) + ' | p99 ' + fmt(lAw.p99) + ' ms -&gt; SLO ' + lAw.pass);
  console.log('  Edge (waitUntil + PoP Cache) : p50 ' + fmt(lCache.p50) + ' | p95 ' + fmt(lCache.p95) + ' | p99 ' + fmt(lCache.p99) + ' ms -&gt; SLO ' + lCache.pass);

  function crc16(str) {
    let crc = 0;
    for (let i = 0; i &lt; str.length; i++) {
      crc ^= str.charCodeAt(i) &lt;&lt; 8;
      for (let b = 0; b &lt; 8; b++) crc = (crc &amp; 0x8000) ? ((crc &lt;&lt; 1) ^ 0x1021) &amp; 0xffff : (crc &lt;&lt; 1) &amp; 0xffff;
    }
    return crc;
  }
  const hotKey = 'link:jobfair-hcm-26';
  const SHARDS = 6, SHARD_CAP = 80_000, L1_NODES = 6, L1_TTL = 5, EDGE_POPS = 12, EDGE_TTL = 30;
  const slot = crc16(hotKey) % 16384;
  const shardOf = (s) =&gt; Math.min(SHARDS - 1, Math.floor(s / (16384 / SHARDS)));
  const hotShard = shardOf(slot);
  const hotRps = CFG.hotPeakRps * CFG.hotShare;
  const coldPerShard = (CFG.hotPeakRps * (1 - CFG.hotShare)) / SHARDS;
  const rawMaxOps = coldPerShard + hotRps;
  const saltCounts = Array(SHARDS).fill(0);
  for (let k = 0; k &lt; 6; k++) saltCounts[shardOf(crc16(hotKey + '#' + k) % 16384)]++;
  const maxSaltShare = Math.max(...saltCounts);
  const saltShardsHit = saltCounts.filter((c) =&gt; c &gt; 0).length;
  const saltMaxOps = coldPerShard + (hotRps / 6) * maxSaltShare;
  const l1HotRedisOps = L1_NODES / L1_TTL;
  const l1MaxOps = coldPerShard + l1HotRedisOps;
  const edgeOriginHotOps = EDGE_POPS / EDGE_TTL;

  const SAMPLES = 60_000, WINDOW_SEC = 30;
  const victimsWaitTtl = SAMPLES;
  const rngKs = makeRng(4351);
  const popExpiries = Array.from({ length: EDGE_POPS }, () =&gt; rngKs() * EDGE_TTL);
  let victimsDelL2Only = 0, victimsActivePurge = 0;
  for (let i = 0; i &lt; SAMPLES; i++) {
    const dt = (i / SAMPLES) * WINDOW_SEC;
    const pop = i % EDGE_POPS;
    if (dt &lt; popExpiries[pop]) victimsDelL2Only++;
    if (dt &lt; 0.5) victimsActivePurge++; // assumed 0.5s Edge Purge Cache API propagation (L0 PoP Cache API, not KV)
  }
  console.log('[3B] Hot Key CRC16 (' + hotKey + ' -&gt; slot ' + slot + ' -&gt; Manh #' + hotShard + '/6, peak=' + fmtInt(CFG.hotPeakRps) + ', hot=' + fmt(CFG.hotShare * 100, 0) + '%):');
  console.log('  Redis Cluster thuan    : ' + fmtInt(rawMaxOps) + ' ops/s (' + fmt((rawMaxOps / SHARD_CAP) * 100) + '% tran 80k) [CHAY MANH!]');
  console.log('  Key Salting x6         : rai ' + saltShardsHit + '/6 manh | dinh ' + fmtInt(saltMaxOps) + ' ops/s (' + fmt((saltMaxOps / SHARD_CAP) * 100) + '%)');
  console.log('  L1 RAM (6 node, 5s SF) : hotKey-&gt;Redis ' + fmt(l1HotRedisOps, 1) + ' ops/s | manh dinh ' + fmtInt(l1MaxOps) + ' ops/s (' + fmt((l1MaxOps / SHARD_CAP) * 100) + '%)');
  console.log('  Edge 12 PoP (TTL 30s)  : Origin hotKey ' + fmt(edgeOriginHotOps, 2) + ' req/s | moi PoP ~' + fmtInt(hotRps / EDGE_POPS) + ' req/s');
  console.log('  Kill-Switch 451 (30s)  : Cho TTL=' + fmt((victimsWaitTtl / SAMPLES) * 100) + '% | Chi DEL L2=' + fmt((victimsDelL2Only / SAMPLES) * 100) + '% | Active Purge (Cache API)=' + fmt((victimsActivePurge / SAMPLES) * 100) + '% (0.5s)');

  // 3C: Real node:sqlite + Uint8Array Bloom Filter (FNV-1a double hashing) + Bounded LRU
  class BloomFilter {
    constructor(n, fpr) {
      this.m = Math.ceil((-n * Math.log(fpr)) / (Math.LN2 ** 2));
      this.k = Math.max(1, Math.round((this.m / n) * Math.LN2));
      this.bits = new Uint8Array(Math.ceil(this.m / 8));
    }
    _hashes(s) {
      let h1 = 0x811c9dc5, h2 = 0x9e3779b1;
      for (let i = 0; i &lt; s.length; i++) {
        const c = s.charCodeAt(i);
        h1 = Math.imul(h1 ^ c, 0x01000193) &gt;&gt;&gt; 0;
        h2 = Math.imul(h2 ^ (c + i * 31), 0x85ebca6b) &gt;&gt;&gt; 0;
      }
      return [h1, h2 || 1];
    }
    add(s) {
      const [h1, h2] = this._hashes(s);
      for (let i = 0; i &lt; this.k; i++) {
        const pos = (h1 + Math.imul(i, h2)) &gt;&gt;&gt; 0;
        const idx = pos % this.m;
        this.bits[idx &gt;&gt;&gt; 3] |= (1 &lt;&lt; (idx &amp; 7));
      }
    }
    mightHave(s) {
      const [h1, h2] = this._hashes(s);
      for (let i = 0; i &lt; this.k; i++) {
        const pos = (h1 + Math.imul(i, h2)) &gt;&gt;&gt; 0;
        const idx = pos % this.m;
        if ((this.bits[idx &gt;&gt;&gt; 3] &amp; (1 &lt;&lt; (idx &amp; 7))) === 0) return false;
      }
      return true;
    }
  }
  class BoundedLru {
    constructor(cap) { this.cap = cap; this.map = new Map(); this.evictions = 0; }
    get(k) {
      if (!this.map.has(k)) return undefined;
      const v = this.map.get(k); this.map.delete(k); this.map.set(k, v); return v;
    }
    set(k, v) {
      if (this.map.has(k)) this.map.delete(k);
      else if (this.map.size &gt;= this.cap) { this.map.delete(this.map.keys().next().value); this.evictions++; }
      this.map.set(k, v);
    }
  }

  const LIVE = 8_000, LRU_CAP = 1_500, GOOD_REQS = 15_000, ATTACK_REQS = 25_000;
  const BASE58 = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
  const dbB = new DatabaseSync(':memory:');
  dbB.exec('CREATE TABLE live_links (code TEXT PRIMARY KEY, url TEXT NOT NULL)');
  const insL = dbB.prepare('INSERT INTO live_links VALUES (?, ?)');
  const selL = dbB.prepare('SELECT url FROM live_links WHERE code = ?');
  const bf = new BloomFilter(LIVE, CFG.bloomFpr);
  const liveCodes = [];
  const rngL = makeRng(4399);
  dbB.exec('BEGIN');
  for (let i = 0; i &lt; LIVE; i++) {
    let c = ''; for (let j = 0; j &lt; 7; j++) c += BASE58[Math.floor(rngL() * 58)];
    insL.run(c, 'https://fpt.edu.vn/e/' + i);
    bf.add(c); liveCodes.push(c);
  }
  dbB.exec('COMMIT');
  let falseNeg = 0;
  for (const c of liveCodes) if (!bf.mightHave(c)) falseNeg++;

  const stream = [];
  const rngT = makeRng(4400);
  for (let i = 0; i &lt; GOOD_REQS + ATTACK_REQS; i++) {
    if (rngT() &lt; GOOD_REQS / (GOOD_REQS + ATTACK_REQS)) {
      const idx = rngT() &lt; 0.80 ? Math.floor(rngT() * 800) : Math.floor(rngT() * LIVE);
      stream.push({ good: true, code: liveCodes[idx] });
    } else {
      if (rngT() &lt; 0.15) stream.push({ good: false, code: '0OIl_' + i });
      else {
        let c = ''; for (let j = 0; j &lt; 7; j++) c += BASE58[Math.floor(rngT() * 58)];
        stream.push({ good: false, code: c });
      }
    }
  }
  const BASE58_RE = /^[1-9A-HJ-NP-Za-km-z]{7}$/;

  function runDefense(mode) {
    const posLru = new BoundedLru(LRU_CAP);
    const negLru = new BoundedLru(500);
    let goodTotal = 0, goodHits = 0, dbGood = 0, dbJunk = 0, syntaxBlocked = 0, bloomBlocked = 0;
    const t0 = performance.now();
    for (const req of stream) {
      if (req.good) goodTotal++;
      if (mode === '3layer' &amp;&amp; !BASE58_RE.test(req.code)) { syntaxBlocked++; continue; }
      const hit = posLru.get(req.code);
      if (hit !== undefined) { if (req.good &amp;&amp; hit !== '__404__') goodHits++; continue; }
      if (mode === '3layer') {
        if (negLru.get(req.code)) continue;
        if (!bf.mightHave(req.code)) { bloomBlocked++; continue; }
      }
      const row = selL.get(req.code);
      if (row) { dbGood++; posLru.set(req.code, row.url); }
      else {
        dbJunk++;
        if (mode === 'shared-neg') posLru.set(req.code, '__404__');
        else if (mode === '3layer') negLru.set(req.code, 1);
      }
    }
    return {
      goodHitPct: (goodHits / goodTotal) * 100,
      dbGood, dbJunk, syntaxBlocked, bloomBlocked,
      evictions: posLru.evictions, ms: performance.now() - t0,
    };
  }
  const dShared = runDefense('shared-neg');
  const d3Layer = runDefense('3layer');
  dbB.close();
  const links5y = CFG.writesPerMonth * 60;
  const bitsPerEl = -Math.log(CFG.bloomFpr) / (Math.LN2 ** 2);
  const bloom5yGiB = (links5y * bitsPerEl) / 8 / (1024 ** 3);

  console.log('[3C] Bot quet 404 (8k link song, LRU=1,500, Bloom FPR=' + (CFG.bloomFpr * 100) + '% -&gt; ' + fmt(bf.bits.length / 1024, 1) + ' KB, k=' + bf.k + ', sai am=' + falseNeg + '):');
  console.log('  Negative CHUNG LRU   : GoodHit ' + fmt(dShared.goodHitPct) + '% | DB(that)=' + fmtInt(dShared.dbGood) + ' | DB(rac)=' + fmtInt(dShared.dbJunk) + ' | Evict=' + fmtInt(dShared.evictions) + ' (' + fmt(dShared.ms) + ' ms)');
  console.log('  3 lop (Syntax+BF+Neg): GoodHit ' + fmt(d3Layer.goodHitPct) + '% | DB(that)=' + fmtInt(d3Layer.dbGood) + ' | DB(rac)=' + fmtInt(d3Layer.dbJunk) + ' | Syntax=' + fmtInt(d3Layer.syntaxBlocked) + ' | BF=' + fmtInt(d3Layer.bloomBlocked) + ' (' + fmt(d3Layer.ms) + ' ms)');
  console.log('  RAM Bloom 5 nam      : ' + fmtInt(links5y) + ' link @ ' + (CFG.bloomFpr * 100) + '% FPR = ' + fmt(bloom5yGiB, 2) + ' GiB (&gt; 128 MB Cloudflare Worker -&gt; dat o Origin/RedisBloom!)');
}

// ============================================================================
// GATE 4 (4.4): ClickHouse Async Pipeline, 2-Layer Phishing Defense &amp; Multi-Dim Rate Limit
// ============================================================================
function giaiCua4ThongKeVaChongLamDung() {
  console.log('&#92;n=== CUA 4 (BAI 4.4): CLICKHOUSE PIPELINE, PHISHING 2 LOP &amp; RATE LIMIT DA CHIEU ===');
  const monthlyClicks = CFG.writesPerMonth * CFG.readWriteRatio;
  const peakClicksSec = (monthlyClicks / (30 * 86400)) * CFG.peakMult;
  const rawYearTiB = (monthlyClicks * 12 * 320) / (1024 ** 4);
  const pg1yTiB = rawYearTiB * 1.9;
  const ch90dTiB = (rawYearTiB / 8) * (90 / 365);
  const chBatchesSec = peakClicksSec / 10_000;

  // 4A: On-disk SQLite WAL benchmark (6,000 clicks): single-row autocommit vs 1,500-row micro-batch + bot/dedup + rollup
  const tmpDir = mkdtempSync(join(tmpdir(), 'flk-lab4-'));
  const dbPath = join(tmpDir, 'clicks.sqlite');
  let msRaw = 0, msBatch = 0, msQRaw = 0, msQRoll = 0;
  let botsDropped = 0, dupDropped = 0, cleanKept = 0, rawCount = 0, rollCount = 0;
  try {
    const dbC = new DatabaseSync(dbPath);
    dbC.exec('PRAGMA journal_mode = WAL; PRAGMA synchronous = NORMAL;');
    dbC.exec(&#96;
      CREATE TABLE raw_clicks (event_id TEXT, code TEXT, hour_bucket TEXT, is_bot INTEGER, ip_hash TEXT);
      CREATE TABLE clean_clicks (event_id TEXT PRIMARY KEY, code TEXT, hour_bucket TEXT, ip_hash TEXT);
      CREATE TABLE hourly_rollup (code TEXT, hour_bucket TEXT, clicks INTEGER, PRIMARY KEY (code, hour_bucket));
    &#96;);
    const rngE = makeRng(4401);
    const events = [];
    for (let i = 0; i &lt; 6_000; i++) {
      const isRetry = i &gt; 0 &amp;&amp; rngE() &lt; 0.05;
      if (isRetry) { events.push({ ...events[i - 1] }); continue; }
      const isBot = rngE() &lt; 0.22 ? 1 : 0;
      const code = rngE() &lt; 0.55 ? 'jobfair' : 'c' + Math.floor(rngE() * 40);
      const hour = '2026-11-15T' + String(8 + Math.floor(rngE() * 12)).padStart(2, '0');
      events.push({ id: 'ev_' + i, code, hour, isBot, ip: 'h' + Math.floor(rngE() * 2500) });
    }
    const insRaw = dbC.prepare('INSERT INTO raw_clicks VALUES (?,?,?,?,?)');
    const tRaw = performance.now();
    for (const e of events) insRaw.run(e.id, e.code, e.hour, e.isBot, e.ip);
    msRaw = performance.now() - tRaw;

    const insClean = dbC.prepare('INSERT OR IGNORE INTO clean_clicks VALUES (?,?,?,?)');
    const upRollup = dbC.prepare('INSERT INTO hourly_rollup VALUES (?,?,1) ON CONFLICT(code, hour_bucket) DO UPDATE SET clicks = clicks + 1');
    const tBatch = performance.now();
    for (let off = 0; off &lt; events.length; off += 1_500) {
      dbC.exec('BEGIN');
      for (let i = off; i &lt; Math.min(off + 1_500, events.length); i++) {
        const e = events[i];
        if (e.isBot) { botsDropped++; continue; }
        if (insClean.run(e.id, e.code, e.hour, e.ip).changes === 0) { dupDropped++; continue; }
        cleanKept++;
        upRollup.run(e.code, e.hour);
      }
      dbC.exec('COMMIT');
    }
    msBatch = performance.now() - tBatch;

    const qRaw = dbC.prepare("SELECT SUM(1) AS c FROM raw_clicks WHERE code = 'jobfair'");
    const qRoll = dbC.prepare("SELECT SUM(clicks) AS c FROM hourly_rollup WHERE code = 'jobfair'");
    const tQ1 = performance.now();
    for (let i = 0; i &lt; 200; i++) rawCount = qRaw.get().c;
    msQRaw = performance.now() - tQ1;
    const tQ2 = performance.now();
    for (let i = 0; i &lt; 200; i++) rollCount = qRoll.get().c;
    msQRoll = performance.now() - tQ2;
    dbC.close();
  } finally {
    rmSync(tmpDir, { recursive: true, force: true });
  }

  console.log('[4A] Thong ke click (' + fmtInt(monthlyClicks / 1e9) + ' ti click/thang -&gt; ClickHouse):');
  console.log('  Uoc luong 1 nam   : PG OLTP ~' + fmt(pg1yTiB, 2) + ' TiB vs ClickHouse (8x nen, TTL 90d) ~' + fmt(ch90dTiB, 2) + ' TiB | gom lo 10k -&gt; ' + fmt(chBatchesSec) + ' INSERT/s');
  console.log('  SQLite WAL 6k ev  : ghi le ' + fmt(msRaw) + ' ms vs gom lo 1,500 (' + fmt(msBatch) + ' ms, nhanh ' + fmt(msRaw / msBatch) + 'x) | bot=' + fmtInt(botsDropped) + ', trung=' + fmtInt(dupDropped) + ', that=' + fmtInt(cleanKept));
  console.log('  200 query chart   : quet tho ' + fmt(msQRaw) + ' ms (bao ao ' + fmtInt(rawCount) + ') vs rollup ' + fmt(msQRoll) + ' ms (nhanh ' + fmt(msQRaw / msQRoll) + 'x, dung ' + fmtInt(rollCount) + ')');

  // 4B: 2-layer Phishing Defense + Sandbox Guard on node:sqlite
  const dbP = new DatabaseSync(':memory:');
  dbP.exec('CREATE TABLE url_audit (code TEXT PRIMARY KEY, url TEXT, status TEXT, risk INTEGER, reason TEXT)');
  const insP = dbP.prepare('INSERT INTO url_audit VALUES (?,?,?,?,?)');
  const updP = dbP.prepare('UPDATE url_audit SET status = ?, risk = ?, reason = ? WHERE code = ?');
  const BLOCKLIST = new Set(['phish-bank.invalid', 'steal-fpt.invalid']);
  const samples = [
    { code: 'f01Ok01', url: 'https://fpt.edu.vn/su-kien', hops: ['https://fpt.edu.vn/su-kien'], resolvedIp: '103.1.2.3' },
    { code: 'f02Xss2', url: 'javascript:alert(1)', hops: [], resolvedIp: '' },
    { code: 'f03Meta', url: 'http://169.254.169.254/latest/meta-data', hops: [], resolvedIp: '' },
    { code: 'f04User', url: 'https://fpt.edu.vn@evil.invalid/login', hops: [], resolvedIp: '' },
    { code: 'f05Loop', url: 'https://flk.vn/abc1234', hops: [], resolvedIp: '' },
    { code: 'f06Blkl', url: 'https://phish-bank.invalid/otp', hops: [], resolvedIp: '' },
    { code: 'f07Puny', url: 'https://xn--fpt-edu-vn-99a.invalid/award', hops: ['https://steal-fpt.invalid/x'], resolvedIp: '198.51.100.7' },
    { code: 'f08Typo', url: 'https://f1yerlink.vn/claim', hops: ['https://steal-fpt.invalid/y'], resolvedIp: '198.51.100.8' },
    { code: 'f09Rebn', url: 'https://promo-club.invalid/go', hops: ['https://promo-club.invalid/go', 'http://internal.promo/admin'], resolvedIp: '10.0.1.8' },
    { code: 'f10Bait', url: 'https://event-gift.invalid/welcome', hops: ['https://event-gift.invalid/welcome'], resolvedIp: '203.0.113.9', baitLater: 'https://steal-fpt.invalid/login' },
  ];
  let l1Blocked = 0, l1Quarantine = 0, l1Pass = 0, purge451 = 0;
  const tL1 = performance.now();
  for (const s of samples) {
    let status = 'active', risk = 10, reason = 'OK';
    try {
      const u = new URL(s.url);
      if (u.protocol !== 'http:' &amp;&amp; u.protocol !== 'https:') { status = 'rejected_422'; risk = 100; reason = 'BAD_SCHEME'; }
      else if (u.username || u.password) { status = 'rejected_422'; risk = 95; reason = 'CREDENTIAL_SPOOF'; }
      else if (u.hostname === 'flk.vn' || u.hostname === '169.254.169.254') { status = 'rejected_422'; risk = 100; reason = 'SELF_OR_META'; }
      else if (BLOCKLIST.has(u.hostname)) { status = 'rejected_422'; risk = 100; reason = 'HASH_PREFIX_BLOCKLIST'; }
      else if (u.hostname.startsWith('xn--') || u.hostname === 'f1yerlink.vn') { status = 'quarantine'; risk = 65; reason = 'PUNYCODE_OR_TYPO'; }
    } catch { status = 'rejected_422'; risk = 100; reason = 'PARSE_ERR'; }
    insP.run(s.code, s.url, status, risk, reason);
    if (status === 'rejected_422') l1Blocked++;
    else if (status === 'quarantine') l1Quarantine++;
    else l1Pass++;
  }
  const msL1 = performance.now() - tL1;
  const isPrivateIp = (ip) =&gt; /^(10&#92;.|127&#92;.|169&#92;.254&#92;.|192&#92;.168&#92;.|172&#92;.(1[6-9]|2&#92;d|3[01])&#92;.)/.test(ip);
  for (const s of samples) {
    const cur = dbP.prepare('SELECT status FROM url_audit WHERE code = ?').get(s.code);
    if (cur.status === 'rejected_422') continue;
    if (isPrivateIp(s.resolvedIp)) { updP.run('blocked_451', 100, 'DNS_REBIND_SSRF(' + s.resolvedIp + ')', s.code); purge451++; continue; }
    const finalHost = new URL(s.hops[s.hops.length - 1]).hostname;
    if (BLOCKLIST.has(finalHost)) { updP.run('blocked_451', 100, 'REDIRECT_TO_BLOCKLIST', s.code); purge451++; }
  }
  let baitStatus = 'active';
  if (CFG.simulateBaitSwitch) {
    updP.run('blocked_451', 100, 'BAIT_AND_SWITCH_AT_T2H', 'f10Bait');
    purge451++;
    baitStatus = 'blocked_451';
  }
  dbP.close();
  function guardProdAction(env, targetZone) {
    if (env !== 'production' &amp;&amp; /prod|flk&#92;.vn/i.test(targetZone)) return 'BLOCKED_NON_PROD_TARGETING_PROD';
    return 'ALLOWED';
  }
  const sbCheck = guardProdAction('development', 'cloudflare-zone-flk.vn-prod');
  console.log('[4B] Phong thu Phishing 2 lop (10 URL, Lop 1=' + fmt(msL1, 2) + ' ms):');
  console.log('  Lop 1 (dong bo &lt;5ms) : chan 422=' + l1Blocked + ' | cach ly=' + l1Quarantine + ' | cho tao=' + l1Pass);
  console.log('  Lop 2 (t=0 &amp; t=2h)   : bat DNS Rebinding (10.0.1.8) + Punycode/Typo | f10Bait luc t=2h=' + baitStatus + ' | tong Active Purge 451=' + purge451 + ' | Sandbox=' + sbCheck);

  // 4C: Multi-dimensional create rate limiting (NAT Wi-Fi + while(true) dedup + Botnet eTLD+1 + Spam cost)
  const NAT_USERS = 60, NAIVE_IP_LIM = 20, AUTH_NAT_LIM = 120, DOM_LIM = CFG.domainVelocityLimit;
  const naiveFalseBlock = Math.max(0, NAT_USERS - NAIVE_IP_LIM);
  const multiDimFalseBlock = Math.max(0, NAT_USERS - AUTH_NAT_LIM);
  const seenUserUrl = new Set();
  let loopCreated = 0, loopDedup = 0;
  for (let i = 0; i &lt; 40; i++) {
    const k = 'sv01|https://fpt.edu.vn/form-k21';
    if (seenUserUrl.has(k)) loopDedup++; else { seenUserUrl.add(k); loopCreated++; }
  }
  let domCount = 0, botAllowed = 0, botBlockedDom = 0;
  for (let i = 0; i &lt; 120; i++) {
    if (domCount &lt; DOM_LIM) { domCount++; botAllowed++; }
    else botBlockedDom++;
  }
  const spamHr = 300_000;
  const spamPgDayGiB = (spamHr * 24 * 825) / (1024 ** 3);
  const spamBloomHrMiB = (spamHr * 9.585) / 8 / (1024 ** 2);
  const spamScanDayUsd = ((spamHr * 24) / 1000) * 0.25;
  console.log('[4C] Rate limit da chieu POST /v1/links (DOMAIN_VELOCITY_LIMIT=' + DOM_LIM + '):');
  console.log('  Wi-Fi NAT (60 SV)    : thuan IP chan oan ' + naiveFalseBlock + '/60 (' + fmt((naiveFalseBlock / NAT_USERS) * 100) + '%) vs da chieu ' + multiDimFalseBlock + '/60 (0.0%)');
  console.log('  Loi while(true) x40  : tao moi=' + loopCreated + ' | dedup tai su dung=' + loopDedup + ' (0 lan 429)');
  console.log('  Botnet 40 IP (120req): lot=' + botAllowed + '/120 | Target Domain Velocity (eTLD+1) chan=' + botBlockedDom + '/120');
  console.log('  Spam 300k/gio        : +' + fmt(spamPgDayGiB, 1) + ' GiB/ngay PG | +' + fmt(spamBloomHrMiB, 2) + ' MiB/gio Bloom | ~&#36;' + fmtInt(spamScanDayUsd) + '/ngay quet sau gia dinh');
}

console.log('=== FLYERLINK LAB 4 — LOI GIAI THAM KHAO (TONG HOP BAI 4.1 -&gt; 4.4) ===');
giaiCua1HopDongVa301();
giaiCua2SinhMaPhanTan();
giaiCua3DocNhanhVaHotKey();
giaiCua4ThongKeVaChongLamDung();
console.log('&#92;nKET LUAN: FlyerLink da qua du 4 cua Chuong 4 bang so do chay that tren Node.js + SQLite!');</code></pre>

<p>Real output of the baseline run (measured on macOS arm64, Node v26.8.1 — single run; millisecond timings vary by CPU/SSD on your machine):</p>
<div class="out">=== FLYERLINK LAB 4 — LOI GIAI THAM KHAO (TONG HOP BAI 4.1 -&gt; 4.4) ===

=== CUA 1 (BAI 4.1): UOC LUONG 120:1, HOP DONG 2 BANG &amp; 301 VS 302 ===
[1A] Uoc luong FlyerLink (50,000,000 link/thang, 120:1, dinh 10x, gia dinh 5 click/link/ngay):
  Ghi TB/dinh       : 19.3 / 192.9 req/s | Doc TB/dinh: 2,314.8 / 23,148.1 req/s
  Luu tru 5 nam     : 3,000,000,000 dong -&gt; 2.25 TiB/ban sao (4.50 TiB voi RF=2)
  RAM Redis 80/20   : 8,000,000 hot key -&gt; 2.38 GiB thuan (&gt;= 3.34 GiB cap phat)
  Miss xuong PG Rep : hit 80% -&gt; 4,629.6 req/s dinh | hit 95% -&gt; 1,157.4 req/s dinh
  Egress 302 (450B) : 83.33 Mbps dinh | 2.70 TB/thang (thap phan)
[1B] Hop dong SQLite 2 khong gian ten (links case-sensitive vs custom_aliases case-insensitive):
  Idempotency       : lan1=201 | retry=201(replayed=true) | sai payload=422(IDEMPOTENCY_PAYLOAD_MISMATCH)
  Namespace &amp; Alias : trung hoa/thuong=409(ALIAS_TAKEN) | reserved=422 | Base58 k7M9pQ2 &amp; k7m9pq2=201/201
  If-Match &amp; Expiry : patchA=200(v2) | patchB cu=412 | truoc/sau han=302/410 | chiem QR=409(ALIAS_IN_COOLDOWN)
[1C] Mo phong 40,000 click (doi dich tai #16,000, 18k trinh duyet, 25% proxy chia se):
  301 mac dinh (TTL 24h mo phong) : ve Origin 12,340 | mat 69.2% click | dinh URL cu 68.6% (16,457)
  302 + Cache-Control: no-store   : ve Origin 40,000 | mat 0.0% click | dinh URL cu 0.0% (0)
  302 + public, max-age=60        : ve Origin 36,882 | mat 7.8% click | dinh URL cu 0.1% (15)

=== CUA 2 (BAI 4.2): CAP DAI ID, BAM + ON CONFLICT &amp; FEISTEL 42-BIT BASE58 ===
[2A] SQLite 6 server phat 60,000 ID (BLOCK_SIZE=1000, nap goi dau 80%, 2 server crash):
  Cap 1-by-1        : 60,000 SQL | 126.6 ms
  Cap dai ID + 80%  : 66 SQL (909.1x it SQL, nhanh 29.2x) | trung=0 | prefetch=58 | bo phi=500 ID (2.26e-8% cua 58^7)
[2B] Ap tai trung ma (62^3 = 238,328, chen 3,000 ma, MAX_RETRIES=8):
  10% day : ON CONFLICT 3,355 SQL vs SELECT-&gt;INS 6,355 (tiet kiem 47.2%) | vuot tran=0
  50% day : ON CONFLICT 6,103 SQL vs SELECT-&gt;INS 9,094 (tiet kiem 32.9%) | vuot tran=9
  80% day : ON CONFLICT 12,501 SQL vs SELECT-&gt;INS 14,992 (tiet kiem 16.6%) | vuot tran=509 (17.0%)
  Loi bam gop trung : CLB A &amp; Phong Dao tao cung URL -&gt; cung ma /auT57wY (tron lan thong ke &amp; quyen xoa!)
[2C] Chong doan ma — Base62 tran vs Feistel 42-bit + Cycle-Walking Base58 (bo 0/O/I/l):
  Base62 tran lo 0% sai so : id 1,800,000 -&gt; /7YGG | id +24,600 -&gt; /7ef2 (quet +1/-1 ra ngay link ben canh)
  Feistel 42b + Base58     : 1800000 -&gt; /iaaUVDh | +1 -&gt; /M3aJ72k | +24,600 -&gt; /uEhuG6n
  Kiem chung 50,000 ID      : duy nhat=50,000/50,000 (trung=0) | dao nguoc=5000/5000 | walk TB=1.99 | ~66,614 ma/s

=== CUA 3 (BAI 4.3): EDGE SLO, HOT KEY CRC16 + KILL-SWITCH 451 &amp; BLOOM FILTER ===
[3A] Mo hinh do tre gia dinh 4 khu vuc (20,000 req, SLO: p95 &lt; 25ms &amp; p99 &lt; 60ms):
  Origin SG + PG               : p50 52.5 | p95 229.6 | p99 230.7 ms -&gt; SLO KHONG
  Origin SG + Redis L2         : p50 40.9 | p95 218.1 | p99 229.1 ms -&gt; SLO KHONG
  Edge Worker (await click!)   : p50 37.3 | p95 40.8 | p99 41.7 ms -&gt; SLO KHONG
  Edge (waitUntil + PoP Cache) : p50 15.4 | p95 19.8 | p99 29.7 ms -&gt; SLO DAT
[3B] Hot Key CRC16 (link:jobfair-hcm-26 -&gt; slot 15159 -&gt; Manh #5/6, peak=100,000, hot=80%):
  Redis Cluster thuan    : 83,333 ops/s (104.2% tran 80k) [CHAY MANH!]
  Key Salting x6         : rai 4/6 manh | dinh 30,000 ops/s (37.5%)
  L1 RAM (6 node, 5s SF) : hotKey-&gt;Redis 1.2 ops/s | manh dinh 3,335 ops/s (4.2%)
  Edge 12 PoP (TTL 30s)  : Origin hotKey 0.40 req/s | moi PoP ~6,667 req/s
  Kill-Switch 451 (30s)  : Cho TTL=100.0% | Chi DEL L2=41.5% | Active Purge (Cache API)=1.7% (0.5s)
[3C] Bot quet 404 (8k link song, LRU=1,500, Bloom FPR=1% -&gt; 9.4 KB, k=7, sai am=0):
  Negative CHUNG LRU   : GoodHit 37.5% | DB(that)=9,297 | DB(rac)=25,119 | Evict=32,916 (69.8 ms)
  3 lop (Syntax+BF+Neg): GoodHit 77.2% | DB(that)=3,396 | DB(rac)=209 | Syntax=3,751 | BF=21,159 (11.7 ms)
  RAM Bloom 5 nam      : 3,000,000,000 link @ 1% FPR = 3.35 GiB (&gt; 128 MB Cloudflare Worker -&gt; dat o Origin/RedisBloom!)

=== CUA 4 (BAI 4.4): CLICKHOUSE PIPELINE, PHISHING 2 LOP &amp; RATE LIMIT DA CHIEU ===
[4A] Thong ke click (6 ti click/thang -&gt; ClickHouse):
  Uoc luong 1 nam   : PG OLTP ~39.81 TiB vs ClickHouse (8x nen, TTL 90d) ~0.65 TiB | gom lo 10k -&gt; 2.3 INSERT/s
  SQLite WAL 6k ev  : ghi le 62.6 ms vs gom lo 1,500 (9.7 ms, nhanh 6.4x) | bot=1,323, trung=216, that=4,461
  200 query chart   : quet tho 53.3 ms (bao ao 3,323) vs rollup 0.6 ms (nhanh 92.9x, dung 2,471)
[4B] Phong thu Phishing 2 lop (10 URL, Lop 1=0.08 ms):
  Lop 1 (dong bo &lt;5ms) : chan 422=5 | cach ly=2 | cho tao=3
  Lop 2 (t=0 &amp; t=2h)   : bat DNS Rebinding (10.0.1.8) + Punycode/Typo | f10Bait luc t=2h=blocked_451 | tong Active Purge 451=4 | Sandbox=BLOCKED_NON_PROD_TARGETING_PROD
[4C] Rate limit da chieu POST /v1/links (DOMAIN_VELOCITY_LIMIT=12):
  Wi-Fi NAT (60 SV)    : thuan IP chan oan 40/60 (66.7%) vs da chieu 0/60 (0.0%)
  Loi while(true) x40  : tao moi=1 | dedup tai su dung=39 (0 lan 429)
  Botnet 40 IP (120req): lot=12/120 | Target Domain Velocity (eTLD+1) chan=108/120
  Spam 300k/gio        : +5.5 GiB/ngay PG | +0.34 MiB/gio Bloom | ~$1,800/ngay quet sau gia dinh

KET LUAN: FlyerLink da qua du 4 cua Chuong 4 bang so do chay that tren Node.js + SQLite!</div>

<p>Now push the exact same reference solution through the <strong>5-dimension stress scenario</strong> (3× link creation = <code>150M/month</code>, <code>90%</code> hot-key share, strict <code>0.1%</code> Bloom FPR, tighter <code>DOMAIN_VELOCITY_LIMIT=5</code>, and disabling Bait-and-Switch to check the control case):</p>

<pre><code class="language-bash">WRITES_PER_MONTH=150000000 HOT_SHARE=0.90 BLOOM_FPR=0.001 DOMAIN_VELOCITY_LIMIT=5 SIMULATE_BAIT_SWITCH=0 node chay/sysd-4-5-lab/02-loi-giai-tham-khao.mjs</code></pre>

<div class="out">[1A] Uoc luong FlyerLink (150,000,000 link/thang, 120:1, dinh 10x, gia dinh 5 click/link/ngay):
  Ghi TB/dinh       : 57.9 / 578.7 req/s | Doc TB/dinh: 6,944.4 / 69,444.4 req/s
  Luu tru 5 nam     : 9,000,000,000 dong -&gt; 6.75 TiB/ban sao (13.51 TiB voi RF=2)
  RAM Redis 80/20   : 24,000,000 hot key -&gt; 7.15 GiB thuan (&gt;= 10.01 GiB cap phat)
  Miss xuong PG Rep : hit 80% -&gt; 13,888.9 req/s dinh | hit 95% -&gt; 3,472.2 req/s dinh
  Egress 302 (450B) : 250.00 Mbps dinh | 8.10 TB/thang (thap phan)
…
[3B] Hot Key CRC16 (link:jobfair-hcm-26 -&gt; slot 15159 -&gt; Manh #5/6, peak=100,000, hot=90%):
  Redis Cluster thuan    : 91,667 ops/s (114.6% tran 80k) [CHAY MANH!]
  Key Salting x6         : rai 4/6 manh | dinh 31,667 ops/s (39.6%)
  L1 RAM (6 node, 5s SF) : hotKey-&gt;Redis 1.2 ops/s | manh dinh 1,668 ops/s (2.1%)
…
[3C] Bot quet 404 (8k link song, LRU=1,500, Bloom FPR=0.1% -&gt; 14.0 KB, k=10, sai am=0):
  3 lop (Syntax+BF+Neg): GoodHit 77.2% | DB(that)=3,396 | DB(rac)=16 | Syntax=3,751 | BF=21,352 (13.0 ms)
  RAM Bloom 5 nam      : 9,000,000,000 link @ 0.1% FPR = 15.06 GiB (&gt; 128 MB Cloudflare Worker -&gt; dat o Origin/RedisBloom!)
…
[4A] Thong ke click (18 ti click/thang -&gt; ClickHouse):
  Uoc luong 1 nam   : PG OLTP ~119.44 TiB vs ClickHouse (8x nen, TTL 90d) ~1.94 TiB | gom lo 10k -&gt; 6.9 INSERT/s
…
  Lop 2 (t=0 &amp; t=2h)   : bat DNS Rebinding (10.0.1.8) + Punycode/Typo | f10Bait luc t=2h=active | tong Active Purge 451=3 | Sandbox=BLOCKED_NON_PROD_TARGETING_PROD
  Botnet 40 IP (120req): lot=5/120 | Target Domain Velocity (eTLD+1) chan=115/120</div>

<p><strong>Reading the four decision flips between baseline and stress:</strong></p>
<ul>
  <li><strong>Gate 1 &amp; 4 scale flip:</strong> Tripling writes to <code>150M/month</code> pushes 5-year storage to <code>13.51 TiB</code> (<code>RF=2</code>), Redis hot RAM above <code>10 GiB</code>, and PG miss load at <code>80%</code> hit to <code>13,888.9 req/s</code> — forcing read replicas + <code>&ge;95%</code> cache hit rate — while ClickHouse 90-day raw storage stays at <code>~1.94 TiB</code> vs an impossible <code>~119.44 TiB</code> on PG OLTP.</li>
  <li><strong>Gate 2 stability:</strong> Range Leasing holds steady at <code>66</code> SQL commands (<code>909.1×</code> fewer than 1-by-1) with <code>0</code> collisions, and 42-bit Feistel Base58 sustains <code>~66k codes/s</code> on 1 CPU core — more than <code>100×</code> above the <code>578.7 req/s</code> stressed write peak.</li>
  <li><strong>Gate 3 hot-key &amp; Bloom trade-off:</strong> At <code>90%</code> hot share, pure Redis Cluster hits <code>114.6%</code> on shard <code>#5</code> while L1 RAM holds it to <code>2.1%</code>; tightening Bloom FPR from <code>1%</code> to <code>0.1%</code> drops junk DB queries from <code>209</code> to just <code>16</code>, at the cost of expanding 5-year Bloom RAM to <code>15.06 GiB</code> (confirming Bloom belongs in Origin/RedisBloom, never in a 128 MB Edge Worker).</li>
  <li><strong>Gate 4 security controls:</strong> Dropping <code>DOMAIN_VELOCITY_LIMIT</code> from <code>12</code> to <code>5</code> tightens botnet leakage from <code>12/120</code> to <code>5/120</code> (blocking <code>115/120</code>), while setting <code>SIMULATE_BAIT_SWITCH=0</code> verifies the clean control path (<code>f10Bait=active</code>, <code>3</code> purges instead of <code>4</code>).</li>
</ul>

<h3>🚀 Stretch challenges (for going deeper)</h3>
<ul>
  <li><strong>Stretch 1 — Profanity filter without cross-server coordination:</strong> Add a small banned-substring list (e.g. 4-letter offensive patterns) inside <code>encodeIdBase58()</code> in <code>02-loi-giai-tham-khao.mjs</code>. When a scrambled code matches a banned word, simply skip to the next local ID inside the server's leased block — measure how many codes get skipped per <code>50,000</code> IDs with zero extra DB calls.</li>
  <li><strong>Stretch 2 — Query-string cache busting defense:</strong> Extend Gate 3's Edge simulation so an attacker sends <code>GET /jobfair?r=1</code>, <code>?r=2</code>, … <code>?r=50000</code>. Measure how a naive full-URL cache key destroys Edge hit rate down to <code>0%</code>, then strip non-whitelisted query params from the cache key (while preserving UTM params for async click logging) and verify hit rate rebounds.</li>
  <li><strong>Stretch 3 — Real local Redis Streams &amp; multi-dim pipeline:</strong> Outside the sandbox on your own laptop, boot a temporary Redis server using <code>cong-cu/redis-tam.mjs</code> (choose a port in <code>18700–18749</code>) and run the real <code>ioredis</code> 5 multi-dimensional rate-limit pipeline and <code>XADD</code> click stream from <a href="/courses/system-design/learn?lessonSlug=sysd-4-4-thong-ke-chong-lam-dung">Lesson 4.4</a> against Redis 8.</li>
</ul>

<h3>🛠 Milestone 4: End-to-End High-Read Link / QR &amp; Anti-Abuse Dossier + ADR-005 for your project</h3>
<p>Extend your existing <code>my-system-design-portfolio/</code> Git repository (tagged <code>milestone-3</code> in <a href="/courses/system-design/learn?lessonSlug=sysd-3-6-lab">Lab 3</a>) by applying the full Chapter 4 case-study blueprint — <strong>requirements → numbers → 2-namespace API/schema → unguessable codes → multi-tier fast read → async analytics &amp; anti-abuse</strong> — to the shareable-link, QR-code, invite-code, or high-read redirect subsystem of <strong>your registered course project from <a href="/courses/system-design/learn?lessonSlug=sysd-0-8-bat-dau-tai-day">Lesson 0.8</a></strong>:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 · docs/04-url-shortener-and-links.md</span><span class="lz-v">Complete Chapter 4 design doc for your project's shareable links/QR codes: read/write ratio &amp; 5-year sizing, 2-namespace schema (random codes vs custom slugs + tombstone cooldown), 301 vs 302 choice, multi-server code generation, Edge/L1/L2 caching + <code>451</code> kill-switch, async click/scan analytics, and 2-layer anti-abuse.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · prototypes/04-chapter4-shortener.mjs</span><span class="lz-v">Runnable Node.js + SQLite + Crypto script plugged with your own project's link/QR volume, Feistel/Base58 code generator, Bloom Filter, and stress env vars.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · prototypes/04-chapter4-shortener.txt</span><span class="lz-v">Verbatim terminal output from running your prototype on both current scale and 3×–10× stress scale.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 · docs/12-adrs/005-shareable-links-redirect-analytics-anti-abuse.md</span><span class="lz-v">One-page ADR locking in why you chose <code>302</code> vs <code>301</code>, Range+Feistel Base58 vs CSPRNG, Origin Bloom vs Edge, and multi-dim rate limits — plus explicit revisit triggers.</span></div>
</div>

<p><strong>What Milestone 4 means for each registered course topic:</strong></p>
<table>
  <thead>
    <tr><th>Registered topic (from Lesson 0.8)</th><th>High-read link / QR subsystem (4.1–4.2)</th><th>Fast read &amp; hot-link defense (4.3)</th><th>Analytics &amp; anti-abuse (4.4)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. LabFlow AI at scale (Default)</strong></td><td>Short QR codes on lab equipment &amp; room doors (<code>go.labflow.edu.vn/{code}</code>), Base58 7-char (no <code>0/O/I/l</code>), <code>custom_aliases</code> per university + 90-day tombstone</td><td>L1 RAM + Redis L2 for rush-hour lab check-in QR spikes; Base58 syntax gate + Bloom Filter blocking random QR scans; instant <code>451</code> kill-switch</td><td>Async QR scan analytics (room usage heatmaps via ClickHouse rollup); block malicious external resource URLs attached to lab manuals; NAT-safe campus Wi-Fi limits</td></tr>
    <tr><td><strong>2. Online learning &amp; student community</strong></td><td>Shareable referral, course-preview &amp; certificate verification links (<code>302 + no-store</code> so affiliate attribution &amp; destination updates stay accurate)</td><td>Edge Worker redirect for global viral promo links; split Negative LRU so scrapers scanning certificate codes never evict hot courses</td><td>Async click-to-enrollment funnel events (micro-batched + bot-filtered); 2-layer phishing scan on user-shared study links + <code>eTLD+1</code> velocity cap</td></tr>
    <tr><td><strong>3. Event ticketing &amp; clinic booking</strong></td><td>Printed poster QR links &amp; digital check-in short links using Range Lease + 42-bit Feistel Base58 (zero sequential leakage of ticket sales!)</td><td>Edge + L1 RAM absorbing flash-sale poster QR spikes (<code>80%+</code> on 1 headliner event); reverse-order Active Purge when an event cancels or relocates</td><td>Async promo-channel scan stats; anti-phishing guard on organizer external links; multi-dim create limits protecting shared venue Wi-Fi</td></tr>
    <tr><td><strong>4. Food delivery &amp; table booking</strong></td><td>Table-tent QR menu links &amp; shareable group-order invite links with <code>If-Match</code> live destination swaps and tombstone cooldown (preventing hijacked table QR stickers)</td><td>Edge/L1 caching for lunch-rush flagship restaurants; Base58 syntax + split Negative LRU shielding PostgreSQL from expired invite probes</td><td>Async menu-QR scan funnel (filtering crawler bots); 2-layer safety check on merchant social/promo links; per-user dedup on invite spam</td></tr>
    <tr><td><strong>5. Multi-user URL shortener &amp; file sharing</strong></td><td>Full FlyerLink/LinkScale core: 120:1 sizing, 2-namespace schema, <code>Idempotency-Key</code>, <code>302</code> policy, Range Lease + 42-bit Feistel Base58</td><td>4-tier L0 Edge → L1 → L2 → L3 redirect architecture, CRC16 hot-shard relief, Reverse <code>451</code> Active Purge, Origin Bloom Filter</td><td>ClickHouse 90-day TTL + hourly rollup, 2-layer phishing + DNS rebinding + Bait-and-Switch <code>t=2h</code>, NAT-safe <code>eTLD+1</code> create rate limits + Sandbox Guard</td></tr>
    <tr><td><strong>6. Self-chosen topic (e.g. SWP391)</strong></td><td>Identify every public short URL, QR sticker, or invite code in your domain; size its read/write ratio, enforce 2 namespaces, tombstones &amp; non-guessable Base58 codes</td><td>Protect the hot redirect/lookup path with L1+L2 (or Edge), define an emergency kill-switch purge order, and shield DB from random-ID 404 floods</td><td>Decouple click/scan counting onto an async micro-batched pipeline and protect link/invite creation against NAT false blocks, retry loops, and botnet spam</td></tr>
  </tbody>
</table>

<p>Add these new Milestone 4 files directly alongside <code>milestone-0</code> through <code>milestone-3</code> inside <code>my-system-design-portfolio/</code> <em>(illustrative directory tree — not executed by Node; populate with your own topic's numbers, not FlyerLink's)</em>:</p>

<pre><code class="language-text">my-system-design-portfolio/
  README.md                                                      # Update milestone table: check off Milestone 4
  docs/
    00-overview.md                                               # From Milestone 0
    01-capacity-cost-slo.md                                      # From Milestone 1
    02-scaling-evolution.md                                      # From Milestone 2
    03-building-blocks.md                                        # From Milestone 3
    04-url-shortener-and-links.md                                # NEW: Sizing, 2-namespace schema, code gen, Edge/HotKey, analytics &amp; anti-abuse
    12-adrs/
      001-stage1-single-vps-r2.md                                # From Milestone 0
      002-chapter1-slo-cost-budget.md                            # From Milestone 1
      003-scaling-stage-no-premature-sharding.md                 # From Milestone 2
      004-building-blocks-db-cache-queue-storage-id.md           # From Milestone 3
      005-shareable-links-redirect-analytics-anti-abuse.md       # NEW: 302 vs 301, Feistel Base58, Reverse 451 Purge, ClickHouse &amp; NAT-safe limits
  prototypes/
    00-chapter0-audit.mjs                                        # From Milestone 0
    01-chapter1-audit.mjs                                        # From Milestone 1
    02-chapter2-evolution.mjs                                    # From Milestone 2
    03-chapter3-blocks.mjs                                       # From Milestone 3
    04-chapter4-shortener.mjs                                    # NEW: Runnable Chapter 4 verification for your project
    04-chapter4-shortener.txt                                    # NEW: Real output (baseline + stress run)</code></pre>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Size &amp; lock contract (4.1)</div><div class="lz-nsub">Write your read/write sizing sheet, split random vs alias tables, enforce <code>Idempotency-Key</code>, <code>If-Match</code>, tombstone cooldown, and <code>302</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Unpredictable codes (4.2)</div><div class="lz-nsub">Choose CSPRNG+Base58 (single VPS) or Range Lease + 42-bit Feistel Base58 (multi-server) and document why <code>SHA-256(url)</code> dedup is rejected.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Fast path &amp; 451 purge (4.3)</div><div class="lz-nsub">Map L0/L1/L2/L3 latency against your SLO, add Reverse <code>451</code> Active Purge, and isolate Negative LRU behind syntax + Bloom.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Analytics, safety &amp; tag <code>milestone-4</code></div><div class="lz-nsub">Add async micro-batched analytics, 2-layer phishing + Sandbox Guard, NAT-safe rate limits, commit <code>ADR-005</code> + prototype, and run <code>git tag milestone-4</code>.</div></div></div>
</div>

<div class="callout ok"><p><strong>🎯 Done when (Project Milestone 4):</strong></p>
<ul>
  <li>Your repository contains <code>docs/04-url-shortener-and-links.md</code>, <code>docs/12-adrs/005-shareable-links-redirect-analytics-anti-abuse.md</code>, and <code>prototypes/04-chapter4-shortener.mjs</code> + <code>.txt</code>.</li>
  <li>Your prototype runs cleanly on Node 22.13+ (or with <code>--experimental-sqlite</code> on 22.5–22.12) and outputs real numbers for all four gates under both baseline and stress load.</li>
  <li><code>ADR-005</code> explicitly records rejected designs (<code>301</code> default, hard-deleting aliases, raw Base62, shared Negative LRU, sync API URL fetching, IP-only rate limits) with numeric revisit triggers, and <code>git tag milestone-4</code> is created.</li>
</ul></div>

<h3>How companies actually do this</h3>
<p>In real production teams operating short links or QR fleets (from campus/SaaS platforms like a single-VPS Express + PostgreSQL + Redis stack up to global link services), engineers never launch all four tiers on Day 1: they start with a clean <strong>Day-1 foundation</strong> that costs almost nothing yet prevents painful migrations later — <code>302 + no-store</code>, 2-namespace schema with tombstones, Base58 codes without <code>0/O/I/l</code>, async click queue, and a strict Sandbox Guard — and only turn on multi-region Edge Workers, Redis Cluster L1+L2, ClickHouse clusters, and dedicated phishing headless crawlers when real production metrics cross the thresholds written in their ADR. They also drill their <code>451</code> emergency kill-switch in staging before launch, separate <code>Positive Hit</code> from <code>404 Ratio</code> on Grafana dashboards, and run post-deploy smoke tests on every core redirect route. You will dive deeper into dedicated columnar pipelines and DDoS/load testing when the <em>Data Engineering</em>, <em>DDoS Protection</em>, and <em>Performance &amp; Load Testing</em> courses are fully published. Next, lock in Chapter 4 with <a href="/courses/system-design/learn?lessonSlug=sysd-4-6-quiz">Lesson 4.6 — Chapter 4 Quiz</a>, then move straight into <a href="/courses/system-design/learn?lessonSlug=sysd-5-1-thuat-toan">Chapter 5 — Designing a Distributed Rate Limiter</a> (and track progress on the <a href="/roadmap/system-design">System Design Roadmap</a> or <a href="/roadmap/backend">Backend Roadmap</a>).</p>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] "Why return <code>302</code> instead of <code>301</code> for a URL shortener, and why not delete expired custom aliases immediately?"</strong> — <em>Model answer:</em> Under RFC 9110/9111, browsers and shared proxies cache <code>301</code> heuristically — in our 40,000-click simulation, <code>301</code> hid <code>69.2%</code> of clicks from Origin and sent <code>68.6%</code> of post-edit clicks to the stale URL. Defaulting to <code>302 + no-store</code> keeps <code>100%</code> analytics accuracy and live destination edits. Keeping a 90-day tombstone cooldown prevents attackers from re-registering an alias still printed on physical QR flyers. <em>Follow-up "why":</em> "When <em>would</em> you pick <code>302 + public, max-age=60</code>?" (When a short viral spike needs ~8% Origin relief while tolerating a tiny ~0.1% stale window.) <em>Common trap:</em> Saying "301 is always better for SEO" without checking analytics or edit requirements.</li>
  <li><strong>[Junior / 1–2 yrs] "How do 6 stateless servers generate 7-char codes with zero collisions, zero DB hotspots, and no sequential volume leakage?"</strong> — <em>Model answer:</em> Lease ranges of <code>1,000–10,000</code> IDs atomically from PostgreSQL with double-buffering at <code>80%</code> (cutting <code>60,000</code> SQL calls down to <code>66</code> — <code>909×</code> fewer — while losing only <code>2.26e-8%</code> of <code>58^7</code> on 2 server crashes), then pass each local ID through a secret 42-bit Feistel permutation + Cycle-Walking into 7-char Base58 (removing <code>0/O/I/l</code>). Verified <code>50,000/50,000</code> unique and <code>~66k codes/s</code> on 1 CPU core. <em>Follow-up "why":</em> "Does Feistel Base58 make a private document link safe without authentication?" (Never — 7 Base58 chars have only ~41 bits of entropy and leak via chat/Referer; always enforce auth on the target resource.) <em>Common trap:</em> Proposing <code>SHA-256(url)</code> deduplication, which silently merges two different users' stats and delete rights.</li>
  <li><strong>[Mid / 2–3 yrs] "A bot probes 25,000 random 404 codes while one viral link takes 80% of traffic — and suddenly that viral link turns out to be phishing. Walk through your defense."</strong> — <em>Model answer:</em> First, L1 RAM (short TTL + Single-Flight) + Edge PoP Cache API absorbs the <code>80%</code> viral hot key so Redis Cluster shard <code>#5</code> drops from <code>104.2%</code> down to <code>4.2%</code>. Second, Base58 syntax validation + Origin Bloom Filter (<code>0</code> false negatives, <code>99.2%</code> junk blocked across the 25,000-probe flood) + a <em>separate</em> Negative LRU prevents 404 probes from evicting real links (preserving <code>77.2%</code> GoodHit instead of collapsing to <code>37.5%</code>). Third, because L0 serves from PoP Cache API (not KV), triggering <code>451</code> Active Purge in reverse order (<code>L3 DB → L2 Redis tombstone → L1 invalidation → L0 Edge Purge Cache API</code>) cuts compromised traffic from <code>100%</code> to <code>1.7%</code> in an assumed <code>~0.5 s</code>. <em>Follow-up "why":</em> "Why not put the Bloom Filter inside the Cloudflare Worker?" (At <code>3B</code> links and <code>1%</code> FPR, Bloom needs <code>3.35 GiB</code> RAM — impossible inside a <code>128 MB</code> Worker isolate.) <em>Common trap:</em> Deleting only Redis L2, or reading redirects from Edge KV and assuming a KV delete purges in <code>0.5 s</code> (KV propagation can still serve stale redirects for <code>60 s or more</code>).</li>
  <li><strong>[Senior / 3+ yrs] "Why does a <code>20 req/min/IP</code> create rate limit fail in universities, and how do you stop Bait-and-Switch phishing without adding latency to link creation?"</strong> — <em>Model answer:</em> In a campus lecture hall, 60 students share one NAT IP, so naive IP limiting falsely blocks <code>66.7%</code> (<code>40/60</code>) of legitimate users while a 40-IP botnet creating 3 links/IP sails right through. Fix it with multi-dimensional limits: per-user URL dedup <em>before</em> consuming quota (absorbing <code>while(true)</code> loops), higher authenticated NAT IP ceilings, new-account trust ramp-up, and <code>eTLD+1</code> Target Domain Velocity (blocking <code>108/120</code> botnet links). For phishing, keep Layer 1 synchronous checks <code>&lt; 5 ms</code> (syntax, blocklist, metadata/self-loop), move deep redirect-following + DNS private-CIDR checks to isolated sandbox workers (zero SSRF/524 risk on API containers), and trigger asynchronous re-scans when clicks spike to catch <code>t=2h</code> Bait-and-Switch. <em>Follow-up "why":</em> "What is the abuse risk of <code>eTLD+1</code> Target Domain Velocity?" (A competitor could spam links to a victim's domain to trip the cap — mitigate by weighting unique trusted accounts, verified domain allowlists, and manual review.) <em>Common trap:</em> Calling <code>fetch(longUrl)</code> directly inside the Express API container.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
  <li>Run the buggy starter script <code>node chay/sysd-4-5-lab/01-khung-bat-dau.mjs</code> and list all four Chapter 4 blind spots printed in its JSON verdicts.</li>
  <li>Copy it to a working file, fix all four <code>TODO</code> gates using the 3-tier hints, and cross-check every invariant against <code>node chay/sysd-4-5-lab/02-loi-giai-tham-khao.mjs</code>.</li>
  <li>Run the 5-dimension stress command <code>WRITES_PER_MONTH=150000000 HOT_SHARE=0.90 BLOOM_FPR=0.001 DOMAIN_VELOCITY_LIMIT=5 SIMULATE_BAIT_SWITCH=0 node chay/sysd-4-5-lab/02-loi-giai-tham-khao.mjs</code> and confirm all five shifts (5y RF=2 jumps to <code>13.51 TiB</code>, shard <code>#5</code> climbs to <code>114.6%</code> before L1 drops it to <code>2.1%</code>, Bloom cuts junk DB hits to <code>16</code> while 5y RAM hits <code>15.06 GiB</code>, ClickHouse stays at <code>~1.94 TiB</code> vs PG <code>~119.44 TiB</code>, <code>f10Bait</code> stays <code>active</code>, and botnet blocks rise to <code>115/120</code>).</li>
  <li>Adapt the script into <code>my-system-design-portfolio/prototypes/04-chapter4-shortener.mjs</code> for your registered project, save <code>04-chapter4-shortener.txt</code>, finish <code>docs/04-url-shortener-and-links.md</code> + <code>ADR-005</code>, and run <code>git tag milestone-4</code>.</li>
</ol><p><strong>Done when:</strong> <code>01-khung-bat-dau.mjs</code> exposes all 4 bugs; <code>02-loi-giai-tham-khao.mjs</code> verifies <code>301</code> losing <code>69.2%</code> clicks vs <code>302</code> <code>0.0%</code>, tombstone blocking QR hijack (<code>409</code>), Range Lease cutting SQL <code>909.1×</code> with <code>0</code> collisions, <code>50,000/50,000</code> unique Feistel Base58 codes, Edge <code>waitUntil</code> passing <code>p95 &lt; 25 ms</code>, Reverse <code>451</code> Active Purge cutting victims to <code>1.7%</code>, 3-layer Bloom preserving <code>77.2%</code> GoodHit (<code>0</code> false negatives), on-disk SQLite WAL micro-batching <code>&gt;4×</code> faster + rollup <code>&gt;50×</code> faster, 2-layer phishing catching DNS rebinding + <code>t=2h</code> Bait-and-Switch + Sandbox Guard, and NAT Wi-Fi <code>0.0%</code> false blocks — plus <code>git tag milestone-4</code> in your repo.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Two-Namespace Schema</span><span class="v">Separating case-sensitive random Base58 codes (<code>links</code>) from case-insensitive human aliases (<code>custom_aliases</code>) to keep global uniqueness compatible with hash partitioning.</span></div>
  <div class="kv"><span class="k">Tombstone Cooldown</span><span class="v">Keeping an expired or deleted alias locked for 90+ days so attackers cannot hijack physical QR flyers still circulating in public.</span></div>
  <div class="kv"><span class="k">ID Range Leasing + Double-Buffering</span><span class="v">Leasing blocks of 1,000–10,000 IDs per app server and prefetching the next block at 80% usage to eliminate DB counter hotspots with zero collisions.</span></div>
  <div class="kv"><span class="k">42-bit Feistel + Cycle-Walking</span><span class="v">A reversible 1-to-1 cryptographic permutation over <code>2^42</code> re-applied until values fall inside <code>58^7</code>, turning sequential IDs into unguessable Base58 codes.</span></div>
  <div class="kv"><span class="k">Reverse-Order Active Purge (451)</span><span class="v">Killing a malicious link strictly from L3 DB → L2 Redis tombstone → L1 invalidation → L0 Edge Purge so lower caches never re-hydrate the old URL.</span></div>
  <div class="kv"><span class="k">LRU Eviction Flooding</span><span class="v">Cache collapse caused by storing random 404 misses in the same LRU as live links, pushing hot legitimate links out to PostgreSQL.</span></div>
  <div class="kv"><span class="k">Bait-and-Switch Phishing</span><span class="v">Registering a clean destination URL to pass creation checks, then swapping its content to a credential stealer hours later once clicks surge.</span></div>
  <div class="kv"><span class="k">Target Domain Velocity (eTLD+1)</span><span class="v">Rate-limiting newly created links by normalized registrable destination domain to stop multi-IP botnets rotating subdomains.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Gate 1 (4.1) — Contract &amp; HTTP semantics first:</strong> Size from peak reads (<code>120:1 × 10×</code>), split random codes from case-insensitive aliases with 90-day tombstones, and default to <code>302 + no-store</code> (saving <code>69.2%</code> click visibility and preventing <code>68.6%</code> stale redirects).</li>
  <li><strong>Gate 2 (4.2) — Zero-collision, unguessable codes:</strong> Atomic ID Range Leasing with <code>80%</code> prefetch cuts SQL <code>909.1×</code> with <code>0</code> collisions; 42-bit Feistel + Cycle-Walking into 7-char Base58 removes <code>0/O/I/l</code> on printed flyers and stops sequential volume leaks.</li>
  <li><strong>Gate 3 (4.3) — Fast global reads survive hot keys &amp; 404 floods:</strong> Edge Workers with <code>ctx.waitUntil()</code> meet global <code>p95 &lt; 25 ms</code>; L1 Single-Flight + Edge cools a <code>104.2%</code> CRC16 hot shard to <code>4.2%</code>; Reverse <code>451</code> Purge cuts victims to <code>1.7%</code>; Base58 + Origin Bloom + split Negative LRU blocks <code>&gt;99%</code> of 404 junk.</li>
  <li><strong>Gate 4 (4.4) — Decoupled analytics &amp; asymmetric abuse defense:</strong> Micro-batched ClickHouse (<code>~0.65 TiB</code> vs <code>~39.81 TiB</code> PG) + hourly rollups keep dashboards fast; 2-layer isolated phishing scans + Sandbox Guard catch DNS rebinding and <code>t=2h</code> Bait-and-Switch; NAT-safe multi-dim rate limits protect students while blocking <code>eTLD+1</code> botnets.</li>
  <li><strong>Milestone 4 shipped:</strong> Commit <code>docs/04-url-shortener-and-links.md</code>, <code>ADR-005</code>, and your runnable Chapter 4 prototype + <code>.txt</code> under <code>git tag milestone-4</code>, then test yourself in <a href="/courses/system-design/learn?lessonSlug=sysd-4-6-quiz">Lesson 4.6 (Chapter 4 Quiz)</a> before starting <a href="/courses/system-design/learn?lessonSlug=sysd-5-1-thuat-toan">Chapter 5</a>.</li>
</ul>

<a class="link-card" href="https://github.com/donnemartin/system-design-primer" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">System Design Primer (GitHub)</span><span class="lc-sub">Reference architecture breakdowns for URL shorteners, caching layers, partitioning, and back-of-the-envelope capacity estimates.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Official Documentation</span><span class="lc-sub">Official reference for declarative hash partitioning, unique constraints, partial indexes, and atomic <code>UPDATE … RETURNING</code> range leases.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation</span><span class="lc-sub">Official docs for Redis Cluster 16,384 CRC16 hash slots, eviction policies, Redis Streams, and probabilistic Bloom Filters.</span></span>
</a>
<a class="link-card" href="https://stripe.com/blog/idempotency" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering — Designing Robust and Predictable APIs with Idempotency</span><span class="lc-sub">Production guide to <code>Idempotency-Key</code> replay safety and payload-mismatch detection on mutating POST endpoints.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Site Reliability Engineering</span><span class="lc-sub">Free official textbook on SLOs, error budgets (<code>99.99% = 4.32 min/month</code>), overload handling, and emergency incident controls.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 4 · Bài 4.5 · Lab chương 4 &amp; Mốc dự án 4</span>
<h2>Lab 4 &amp; Mốc dự án 4: Kiểm toán trọn gói hệ rút gọn link — từ ước lượng 120:1 tới nút ngắt khẩn 451</h2>
<p class="lead">Giải cứu <strong>FlyerLink (<code>flk.vn</code>)</strong> — nền tảng rút gọn link và mã QR in trên tờ rơi sự kiện cho 15 trường đại học — bằng cách vá bốn điểm mù kinh điển của Chương 4 có số đo chạy thật trên Node.js &amp; SQLite, rồi hoàn thiện <strong>Mốc dự án 4</strong> trong kho dự án của chính bạn.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/api-design/learn?lessonSlug=api-11-2-rut-gon-link">API Design 11.2</a>, <a href="/courses/api-design/learn?lessonSlug=api-11-2-chuyen-huong">API Design 11.3</a>, <a href="/courses/redis/learn?lessonSlug=rd-6-3-giam-dap">Redis 6.3</a>, <a href="/courses/web-security/learn?lessonSlug=sec-6-1-ssrf">Web Security 6.1</a> và <a href="/courses/api-design/learn?lessonSlug=api-5-3-rate-limit">API Design 5.3</a>: khung phỏng vấn rút gọn link cơ bản, nguyên lý 301/302, giẫm đạp cache, SSRF và giới hạn tần suất nền tảng — bài này không giảng lại phần đó.</p></div>

<div class="callout ok"><p><strong>Bản đồ tổng hợp Chương 4:</strong> Bài lab này hợp nhất trọn vẹn bốn trụ cột nâng cao của <a href="/courses/system-design/learn?lessonSlug=sysd-4-1-yeu-cau-uoc-luong">Bài 4.1 (Yêu cầu, ước lượng ≈100:1 — bài lab này dùng 120:1, hợp đồng API &amp; 301/302)</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-4-2-sinh-ma">Bài 4.2 (Sinh mã nhiều máy chủ &amp; chống dò mã)</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-4-3-doc-nhanh">Bài 4.3 (Edge Worker, Hot Key &amp; Cache âm / Bloom Filter)</a> và <a href="/courses/system-design/learn?lessonSlug=sysd-4-4-thong-ke-chong-lam-dung">Bài 4.4 (ClickHouse, chống phishing 2 lớp &amp; rate limit tạo link)</a> vào một bộ kiểm toán chạy thật duy nhất.</p></div>

<h3>1. Bối cảnh thực tế &amp; Đề bài Lab 4: Cứu 4 điểm mù của FlyerLink trước giờ mở bán</h3>
<p>Hãy hình dung việc vận hành một hệ rút gọn link có mã QR in sẵn trên 200.000 tờ rơi ngày hội việc làm sinh viên giống như điều hành một mạng lưới bưu cục chuyển tiếp thư hỏa tốc: mỗi lượt quét QR phải được chỉ đường trong vài mili-giây ngay tại quầy địa phương gần nhất (<strong>Edge Worker — xử lý tại máy chủ biên</strong>), mã in trên giấy không được để người đọc nhầm lẫn hay đối thủ đoán được tổng sản lượng (<strong>Base58 + Feistel</strong>), tờ rơi hết hạn phải bị khoá giữ chỗ lâu dài để kẻ xấu không chiếm lại mã QR còn dán ngoài hành lang (<strong>Tombstone cooldown — bia mộ chờ nguội</strong>), mọi lượt quét phải thả phiếu xuống ống trượt bất đồng bộ cho phòng kế toán mà không làm kẹt hàng chờ (<strong>ClickHouse gom lô</strong>), và nhân viên cửa vào phải phân biệt được 60 sinh viên dùng chung một bộ phát Wi-Fi giảng đường với một đội bot 40 IP xả link lừa đảo (<strong>Multi-dimensional rate limit — giới hạn tần suất đa chiều</strong>).</p>

<p>Bạn nhận vai trò reviewer kiến trúc cho <strong>FlyerLink (<code>flk.vn</code>)</strong> — đề tài mẫu hoàn toàn mới (tách biệt với 5 đề tài cuối khoá, khác UniPrint/DormShuttle/StudySpot/ParcelBay ở Lab 0–3 và khác LinkScale ở Bài 4.1–4.4) nhắm tới <strong>50.000.000 link/QR mới mỗi tháng</strong> với <strong>tỉ lệ đọc/ghi 120:1</strong> (<strong>6 tỉ lượt chuyển hướng/tháng</strong>, hệ số đỉnh <code>10×</code>, lưu trữ 5 năm, mục tiêu độ trễ <strong>SLO</strong> — <em>Service Level Objective</em>, cam kết chất lượng dịch vụ — toàn cầu <code>p95 &lt; 25 ms</code> và <code>p99 &lt; 60 ms</code>). Một lập trình viên junior dựng bản thử nghiệm chạy êm trên laptop, nhưng đợt soát trước khi ra mắt lộ ra đúng <strong>bốn lỗ hổng kinh điển của Chương 4</strong>:</p>

<ul>
  <li><strong>Cửa 1 — Hợp đồng, Ước lượng &amp; 301 vs 302 (4.1):</strong> Trả mặc định <code>HTTP 301</code> dù các CLB cần đếm lượt quét QR và sửa đích sự kiện khi đổi form đăng ký; gộp chung mã ngẫu nhiên với bí danh tuỳ chỉnh (<code>alias</code>) vào một bảng mà không tách phân biệt hoa/thường; bỏ qua <code>Idempotency-Key</code> (khoá bất biến chống tạo đúp khi retry) và <code>If-Match</code> (khoá lạc quan chống ghi đè); lại xoá cứng alias ngay khi hết hạn (tạo lỗ hổng chiếm đoạt mã QR còn dán khắp ký túc xá).</li>
  <li><strong>Cửa 2 — Sinh mã ngắn trên nhiều máy chủ (4.2):</strong> Tăng bộ đếm từng lệnh <code>UPDATE</code> trên một dòng PostgreSQL (<code>60.000</code> lệnh SQL cho <code>60.000</code> link), băm thẳng URL bằng <code>SHA-256(url)</code> để "gộp trùng" (làm hai đơn vị độc lập dùng chung 1 mã, trộn lẫn thống kê và quyền xoá!), và in <strong>Base62</strong> tuần tự trần (chứa ký tự dễ đọc nhầm <code>0/O/I/l</code> trên tờ rơi giấy và để đối thủ đo chính xác sản lượng <code>0%</code> sai số + quét <code>+1/-1</code> lôi ra link nội bộ).</li>
  <li><strong>Cửa 3 — Đường đọc nhanh, Link nóng &amp; Cache âm (4.3):</strong> Phục vụ toàn cầu từ một máy chủ gốc (Origin) đặt tại Singapore (và ở bản nháp Edge Worker lại <code>await logClick()</code> ngay trên đường nóng); ném thẳng link ngày hội việc làm <code>link:jobfair-hcm-26</code> (<code>80%</code> của <code>100.000 req/s</code> đỉnh) vào cụm 6 mảnh Redis Cluster làm 1 mảnh vượt trần <code>100%</code>; chờ 60 phút hết hạn TTL (<em>Time To Live</em> — thời gian sống trong cache) khi chặn link lừa đảo; và nhét kết quả <code>404</code> vào <em>chung một bộ nhớ đệm LRU</em> (<em>Least Recently Used</em> — đẩy mục ít dùng nhất) với link sống khiến bot quét 404 quét sạch cache thật.</li>
  <li><strong>Cửa 4 — Thống kê Click, Chống Phishing &amp; Rate Limit tạo link (4.4):</strong> Ghi từng lượt click bằng câu <code>INSERT</code> đồng bộ vào PostgreSQL OLTP (<em>Online Transaction Processing</em> — CSDL giao dịch trực tuyến); gọi thẳng <code>fetch(longUrl)</code> ngay trong container Express khi tạo link (mở toang cửa <strong>SSRF</strong> — <em>Server-Side Request Forgery</em>, ép server gọi mạng nội bộ <code>169.254.169.254</code>, DNS Rebinding và lỗi timeout 524 của Cloudflare, lại không tái quét khi link đổi đích sau giờ tạo); và chắn <code>POST /v1/links</code> bằng trần ngây thơ <code>20 req/phút/IP</code> làm chặn oan sinh viên dùng chung Wi-Fi NAT trong khi để lọt botnet 40 IP.</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Cửa 1 · 4.1</span><span class="lz-t">Ước lượng, Hợp đồng &amp; 302</span><span class="lz-d">Tính QPS/đĩa/RAM/egress 120:1, dựng 2 bảng SQLite + bia mộ 90 ngày, chứng minh 301 mất thống kê so với 302.</span></div>
  <div class="lz-step"><span class="lz-k">Cửa 2 · 4.2</span><span class="lz-t">Cấp dải ID &amp; Feistel</span><span class="lz-d">Cấp khối ID gối đầu 80% trên 6 server, đo vách đá <code>ON CONFLICT</code> ở 80% đầy, xáo ID bằng Feistel 42-bit Base58.</span></div>
  <div class="lz-step"><span class="lz-k">Cửa 3 · 4.3</span><span class="lz-t">Edge, Hot Key &amp; Bloom</span><span class="lz-d">Đạt SLO toàn cầu <code>p95 &lt; 25 ms</code> qua Edge <code>waitUntil</code>, hạ nhiệt mảnh CRC16 + Purge <code>451</code>, chặn 404 bằng Bloom + LRU tách.</span></div>
  <div class="lz-step"><span class="lz-k">Cửa 4 · 4.4</span><span class="lz-t">ClickHouse &amp; Chống lạm dụng</span><span class="lz-d">Gom lô WAL + rollup theo giờ, bắt DNS rebinding + Bait-and-Switch <code>451</code> + Sandbox Guard, bảo vệ Wi-Fi NAT &amp; chặn botnet <code>eTLD+1</code>.</span></div>
</div>

<p><strong>Bốn yêu cầu kiểm toán bắt buộc bạn phải chứng minh bằng số đo chạy thật:</strong></p>
<ol>
  <li><strong>Cửa 1 (4.1 — Ước lượng, Hợp đồng 2 không gian tên &amp; 301 vs 302):</strong>
    <ul>
      <li><strong>[1A] Định cỡ hệ thống:</strong> Với <code>50M</code> link/tháng ở tỉ lệ <code>120:1</code> (đỉnh <code>10×</code>), tính QPS ghi/đọc trung bình và đỉnh, dung lượng đĩa 5 năm (<code>RF=2</code> — sao lưu 2 bản), RAM Redis tập nóng 80/20 (giả định <code>5</code> click/link hoạt động/ngày), QPS trượt cache xuống PostgreSQL replica ở mức trúng <code>80%</code> vs <code>95%</code>, và băng thông ra (egress) cho <code>302</code>.</li>
      <li><strong>[1B] Hợp đồng 2 bảng trên SQLite:</strong> Chạy thật <code>node:sqlite</code> tách bảng <code>links</code> (mã Base58 phân biệt hoa/thường) khỏi <code>custom_aliases</code> (<code>UNIQUE(code_lower)</code> không phân biệt hoa/thường), kiểm chứng <code>Idempotency-Key</code> (<code>201/422</code>), từ dành riêng (<code>422</code>), khoá lạc quan <code>If-Match</code> (<code>412</code>), hết hạn lười (<code>410</code>) và <strong>tombstone</strong> (bia mộ khoá nguội 90 ngày chống chiếm mã QR in sẵn → <code>409</code>).</li>
      <li><strong>[1C] Ngữ nghĩa chuyển hướng:</strong> Mô phỏng <code>40.000</code> click qua trình duyệt + proxy chia sẻ đổi đích tại lượt <code>#16.000</code> để định lượng <code>301</code> so với <code>302 + no-store</code> và <code>302 + max-age=60</code>.</li>
    </ul>
  </li>
  <li><strong>Cửa 2 (4.2 — Sinh mã nhiều máy chủ &amp; Chống dò mã):</strong>
    <ul>
      <li><strong>[2A] Cấp dải ID nguyên tử:</strong> Chạy thật <code>node:sqlite</code> so cập nhật bộ đếm 1-by-1 (<code>60.000</code> SQL) với <strong>ID Range Leasing</strong> (<code>BLOCK_SIZE=1000</code>, nạp gối đầu — <em>double-buffering</em> — tại mốc <code>80%</code>, 2 server crash giữa chừng → <code>0</code> trùng và tỉ lệ ID bỏ phí cực nhỏ trên <code>58^7</code>).</li>
      <li><strong>[2B] Áp tải trùng mã &amp; bẫy gộp băm:</strong> Đo số lần thử lại trên không gian thu nhỏ <code>62^3 = 238.328</code> ở mức đầy <code>10% / 50% / 80%</code> (<code>ON CONFLICT DO NOTHING</code> vs <code>SELECT → INSERT</code>) và phơi bày lỗi gộp trùng <code>SHA-256(url)</code>.</li>
      <li><strong>[2C] Mã chống đoán tuần tự:</strong> Tự cài bằng <code>node:crypto</code> <strong>Mạng Feistel cân bằng 42-bit</strong> (4 vòng HMAC-SHA256) kết hợp <strong>Cycle-Walking (đi vòng miền)</strong> — mã hoá lặp lại nếu giá trị <code>&ge; 58^7</code> cho tới khi rơi lại vào <code>[0 .. 58^7 - 1]</code> để giữ chặt song ánh 1-1 — sang mã 7 ký tự <strong>Base58</strong> (bỏ <code>0/O/I/l</code> cho tờ rơi in), kiểm chứng <code>50.000/50.000</code> duy nhất và <code>5.000/5.000</code> đảo ngược đúng.</li>
    </ul>
  </li>
  <li><strong>Cửa 3 (4.3 — Edge SLO toàn cầu, Hot Key CRC16 + Kill-Switch 451 &amp; Bloom Filter):</strong>
    <ul>
      <li><strong>[3A] Mô hình độ trễ Edge 4 khu vực:</strong> Mô phỏng lưu lượng VN/SEA/EU/US đối chiếu SLO <code>p95 &lt; 25 ms</code> &amp; <code>p99 &lt; 60 ms</code> để so Origin đơn vùng, Edge <code>await click</code> và Edge <code>ctx.waitUntil()</code> + <strong>PoP Cache API</strong> ấm. <em>(Lưu ý: <code>p95 229,6 ms / 19,8 ms</code> ở <code>[3A]</code> là mô hình độ trễ giả định theo RTT khu vực, không phải số đo Cloudflare CDN thật.)</em></li>
      <li><strong>[3B] Mảnh nóng CRC16 &amp; Kill-Switch <code>451</code> ngược chiều:</strong> Tính thật <code>CRC16("link:jobfair-hcm-26") % 16384</code> trên cụm 6 mảnh Redis Cluster (trần <code>80.000 ops/s</code>/mảnh) để chứng minh 1 mảnh vượt trần <code>100%</code> ở tải nóng <code>80%</code> rồi hạ xuống dưới <code>5%</code> nhờ L1 RAM (6 node, TTL 5 giây, <strong>Single-Flight</strong> — gộp yêu cầu trùng) + Edge PoP; sau đó mô phỏng nút ngắt <strong>Kill-Switch 451</strong> lúc <code>t=10s</code> trên L0 PoP Cache API (Chờ TTL vs Chỉ DEL L2 vs Active Purge ngược chiều <code>L3→L2→L1→L0</code>).</li>
      <li><strong>[3C] Bão 404 &amp; trần RAM Bloom Filter:</strong> Chạy thật <code>node:sqlite</code> + <strong>Bloom Filter</strong> (mảng bit <code>Uint8Array</code> + băm kép FNV-1a, <code>0</code> sai âm) + Negative LRU tách riêng trước <code>25.000</code> truy vấn 404 ngẫu nhiên, và chứng minh RAM Bloom 3 tỉ link (<code>3,35 GiB</code>) vượt xa trần <code>128 MB</code> mỗi isolate Cloudflare Worker.</li>
    </ul>
  </li>
  <li><strong>Cửa 4 (4.4 — ClickHouse bất đồng bộ, Phishing 2 lớp &amp; Rate Limit đa chiều):</strong>
    <ul>
      <li><strong>[4A] Tách thống kê &amp; gom lô WAL:</strong> So dung lượng 1 năm PG OLTP với ClickHouse nén cột (giả định <code>8×</code>) + TTL 90 ngày + gom lô <code>10.000</code> dòng tránh lỗi <code>Too many parts</code>; đo thật trên tệp <strong>SQLite WAL</strong> (Write-Ahead Log) trên đĩa tốc độ ghi lẻ autocommit so với gom lô <code>1.500</code> dòng kèm lọc bot, khử trùng <code>event_id</code> và bảng rollup theo giờ.</li>
      <li><strong>[4B] Phòng thủ Phishing 2 lớp &amp; Sandbox Guard:</strong> Chạy thật <code>node:sqlite</code> chặn URL độc Lớp 1 trong <code>&lt; 5 ms</code>, Lớp 2 bắt DNS Rebinding (<code>10.0.1.8</code>) + Punycode/typosquatting lúc <code>t=0</code>, bắt <strong>Bait-and-Switch (treo đầu dê bán thịt chó)</strong> lúc <code>t=2h</code> (Active Purge <code>451</code>), kèm <strong>Sandbox Guard</strong> chặn máy dev chạm zone production.</li>
      <li><strong>[4C] Rate limit tạo link đa chiều:</strong> Chứng minh bảo vệ 60 sinh viên dùng chung Wi-Fi NAT (<code>0,0%</code> chặn oan vs <code>66,7%</code> thuần IP), hấp thụ lỗi <code>while(true)</code> nhờ dedup theo user, chặn botnet 40 IP bằng <strong>Target Domain Velocity</strong> (tốc độ tạo link theo tên miền gốc <code>eTLD+1</code>), và định lượng chi phí bất đối xứng khi bị spam <code>300k/giờ</code>.</li>
    </ul>
  </li>
</ol>

<h3>2. Mã khởi đầu (chạy thật) — xem cả 4 điểm mù Chương 4 lọt qua êm ru</h3>
<p>Lưu hoặc chạy tệp <code>chay/sysd-4-5-lab/01-khung-bat-dau.mjs</code> trên Node 22.13+ (trên Node 22.5–22.12 thêm cờ <code>--experimental-sqlite</code>). Hãy quan sát bốn hàm <code>TODO</code> thoát êm với mã <code>0</code> không báo một lỗi cú pháp nào, trong khi để lọt cả bốn thảm hoạ production:</p>

<pre><code class="language-javascript">// chay/sysd-4-5-lab/01-khung-bat-dau.mjs
// Ma khoi dau Lab Chuong 4 — FlyerLink (flk.vn): nen tang link rut gon &amp; QR cho su kien/tuyen dung 15 dai hoc.
// Chay bang: node chay/sysd-4-5-lab/01-khung-bat-dau.mjs
// (Node 22.13+ khong can co; Node 22.5-22.12 them --experimental-sqlite)
import { DatabaseSync } from 'node:sqlite';

const brief = {
  // Cua 1 (Bai 4.1): Yeu cau, uoc luong 120:1, hop dong API, het han &amp; 301 vs 302
  writesPerMonth: 50_000_000,       // 50 trieu link/QR moi moi thang
  readWriteRatio: 120,              // 120:1 -&gt; 6 ti luot quet/bam moi thang
  peakMultiplier: 10,
  yearsRetention: 5,
  defaultRedirectStatus: 301,       // LOI: dung 301 mac dinh du can dem click va doi dich to roi!

  // Cua 2 (Bai 4.2): Sinh ma ngan nhieu may chu &amp; chong do ma
  appServers: 6,
  totalBatchLinks: 60_000,
  idBlockSize: 1_000,
  crashServers: 2,
  codeStrategy: 'AUTO_INCREMENT + Base62 tran (0/O/I/l)', // LOI: nghien DB, doan duoc ma &amp; de doc nham tren to roi!

  // Cua 3 (Bai 4.3): Chuyen huong nhanh, Edge Worker, Hot Key &amp; Cache am
  peakHotRps: 100_000,
  hotKeyShare: 0.80,                // 1 QR ngay hoi viec lam chiem 80% luu luong dinh
  redisShards: 6,
  redisShardCapOps: 80_000,
  negativeCacheMode: 'SHARED_LRU_WITH_POSITIVE', // LOI: bot quet 404 day sach link that khoi LRU!
  killSwitchMode: 'WAIT_TTL_60M',                // LOI: de nan nhan chui vao link lua dao suot 1 gio!

  // Cua 4 (Bai 4.4): Thong ke click ClickHouse, chong phishing 2 lop &amp; rate limit tao link
  monthlyClicks: 6_000_000_000,     // 6 ti click/thang
  clickIngestMode: 'SYNC_PG_INSERT_PER_CLICK',   // LOI: khoa dong PG &amp; ghi tung dong!
  phishingScanMode: 'SYNC_FETCH_IN_API_CONTAINER', // LOI: lo SSRF/DNS rebinding &amp; dinh CF 524!
  createRateLimitMode: 'IP_ONLY_20_PER_MIN',     // LOI: chan oan sinh vien chung Wi-Fi NAT &amp; lot botnet!
};

// LOI 1 (Bai 4.1): Khong tinh dung luong/RAM/egress, khong tach 2 khong gian ten, cho dung 301 &amp; xoa cung alias
function kiemCua1HopDongChuaSua(b) {
  // TODO (Sua Cua 1):
  // - Tinh QPS ghi/doc TB &amp; dinh, dung luong 5 nam (RF=2), RAM Redis 80/20, miss QPS xuong PG replica &amp; egress
  // - Chay that node:sqlite voi 2 bang links (phan biet hoa/thuong) &amp; custom_aliases (UNIQUE code_lower):
  //   kiem chung Idempotency-Key (201/422), alias trung/tu danh rieng (409/422), If-Match (412), lazy expiry (410) &amp; tombstone cooldown (409)
  // - Mo phong 40.000 luot bam qua 3 tang cache (doi dich tai #16.000) so 301 vs 302+no-store vs 302+max-age=60
  return {
    writesPerSecAvg: Number((b.writesPerMonth / (30 * 86400)).toFixed(1)),
    redirectStatus: b.defaultRedirectStatus,
    namespaceSeparated: false,
    tombstoneCooldownDays: 0,
    verdict: 'MAT THONG KE &amp; DINH URL CU VI 301, XOA CUNG DE BI CHIEM QR IN TREN TO ROI',
  };
}

// LOI 2 (Bai 4.2): Tang bo dem tung lenh SQL, gop trung SHA-256(url), dung Base62 tran de bi quet &amp; nham 0/O/I/l
function kiemCua2SinhMaChuaSua(b) {
  // TODO (Sua Cua 2):
  // - Chay that node:sqlite: so cap tung ID (60.000 UPDATE) vs cap dai ID 1.000 + nap goi dau 80% + 2 server crash (0 trung)
  // - Chay that node:sqlite tren 62^3 o 10%/50%/80% day: so SELECT-&gt;INSERT vs ON CONFLICT DO NOTHING &amp; chung minh loi gop trung SHA-256(url)
  // - Tai hien tan cong doan ma Base62 tran roi dung mang Feistel 42-bit (4 vong HMAC-SHA256) + Cycle-Walking vao Base58 (bo 0/O/I/l)
  return {
    codeStrategy: b.codeStrategy,
    rangeLeaseEnabled: false,
    ambiguousCharsRemoved: false,
    predictableEnumerationBlocked: false,
    verdict: 'NGHEN DB KHI TAO LINK, LO SAN LUONG &amp; LINK RIENG TU, IN TO ROI NHAM 0/O/I/l',
  };
}

// LOI 3 (Bai 4.3): Origin don vung, 1 link nong dap sap 1 manh Redis, Kill-Switch cho TTL &amp; Negative Cache chung LRU
function kiemCua3DocNhanhChuaSua(b) {
  // TODO (Sua Cua 3):
  // - Mo hinh do tre mang gia dinh 4 khu vuc (VN/SEA/EU/US) voi SLO p95 &lt; 25ms, p99 &lt; 60ms: Origin+PG vs Origin+Redis vs Edge(await) vs Edge(waitUntil+PoP Cache API am)
  // - Tinh CRC16(key)%16384 tren 6 manh Redis Cluster cho link:jobfair-hcm-26 (80% luu luong) &amp; giai cuu bang L1 RAM + Edge PoP
  // - Mo phong Kill-Switch 451 luc t=10s tren L0 PoP Cache API (khong dung KV vi tre &gt;=60s): cho TTL vs chi DEL L2 vs Active Purge nguoc chieu L3-&gt;L2-&gt;L1-&gt;L0
  // - Chay that node:sqlite + Bloom Filter Uint8Array (FNV-1a, 0 sai am) + Negative LRU tach rieng truoc 25.000 ma 404 ngau nhien
  return {
    originRegion: 'Singapore only (no Edge Worker)',
    hotKeyMitigation: 'None (Redis Cluster thuan)',
    killSwitchMode: b.killSwitchMode,
    negativeCacheMode: b.negativeCacheMode,
    bloomFilterEnabled: false,
    verdict: 'TRUOT SLO TOAN CAU, CHAY 1 MANH REDIS, LO 451 SUOT 60P &amp; BOT 404 XOA SACH LRU',
  };
}

// LOI 4 (Bai 4.4): Ghi click tung dong vao PG, goi fetch(url) dong bo trong API &amp; rate limit thuan IP
function kiemCua4ThongKeChongLamDungChuaSua(b) {
  // TODO (Sua Cua 4):
  // - Uoc luong 6 ti click/thang (PG OLTP vs ClickHouse nen cot 8x + TTL 90 ngay + gom lo 10.000 dong) &amp; đo that SQLite loc bot + khu trung + rollup
  // - Chay that node:sqlite phong thu phishing 2 lop (Lop 1 &lt; 5ms + Lop 2 bat DNS rebinding, 3-hop &amp; Bait-and-Switch luc t=2h -&gt; 451)
  // - Mo phong Rate Limit da chieu: Wi-Fi NAT giang duong, while(true) dedup, Botnet xoay subdomain (Target Domain Velocity eTLD+1) &amp; chi phi spam
  const db = new DatabaseSync(':memory:');
  db.exec('CREATE TABLE t (id INTEGER PRIMARY KEY)');
  db.close();
  return {
    clickIngestMode: b.clickIngestMode,
    phishingScanMode: b.phishingScanMode,
    createRateLimitMode: b.createRateLimitMode,
    sandboxGuardEnabled: false,
    verdict: 'NGHEN PG VI CLICK, LO SSRF/BAIT-AND-SWITCH, CHAN OAN WI-FI TRUONG &amp; LOT BOTNET',
  };
}

console.log('=== FLYERLINK LAB 4 — CHAY MA KHOI DAU (CHUA SUA 4 LOI CHUONG 4) ===');
console.log('1. Cua 1 - Hop dong &amp; 301/302 (4.1)  :', JSON.stringify(kiemCua1HopDongChuaSua(brief)));
console.log('2. Cua 2 - Sinh ma phan tan (4.2)    :', JSON.stringify(kiemCua2SinhMaChuaSua(brief)));
console.log('3. Cua 3 - Doc nhanh &amp; Hot Key (4.3) :', JSON.stringify(kiemCua3DocNhanhChuaSua(brief)));
console.log('4. Cua 4 - Thong ke &amp; Anti-Abuse(4.4):', JSON.stringify(kiemCua4ThongKeChongLamDungChuaSua(brief)));
console.log('Ket luan: Ca 4 cua cua FlyerLink deu con bay nghiem trong — hay sua 4 ham TODO!');</code></pre>

<p>Output chạy thật đo trên máy soạn (macOS arm64, Node v26.8.1 — một lần chạy):</p>
<div class="out">=== FLYERLINK LAB 4 — CHAY MA KHOI DAU (CHUA SUA 4 LOI CHUONG 4) ===
1. Cua 1 - Hop dong &amp; 301/302 (4.1)  : {"writesPerSecAvg":19.3,"redirectStatus":301,"namespaceSeparated":false,"tombstoneCooldownDays":0,"verdict":"MAT THONG KE &amp; DINH URL CU VI 301, XOA CUNG DE BI CHIEM QR IN TREN TO ROI"}
2. Cua 2 - Sinh ma phan tan (4.2)    : {"codeStrategy":"AUTO_INCREMENT + Base62 tran (0/O/I/l)","rangeLeaseEnabled":false,"ambiguousCharsRemoved":false,"predictableEnumerationBlocked":false,"verdict":"NGHEN DB KHI TAO LINK, LO SAN LUONG &amp; LINK RIENG TU, IN TO ROI NHAM 0/O/I/l"}
3. Cua 3 - Doc nhanh &amp; Hot Key (4.3) : {"originRegion":"Singapore only (no Edge Worker)","hotKeyMitigation":"None (Redis Cluster thuan)","killSwitchMode":"WAIT_TTL_60M","negativeCacheMode":"SHARED_LRU_WITH_POSITIVE","bloomFilterEnabled":false,"verdict":"TRUOT SLO TOAN CAU, CHAY 1 MANH REDIS, LO 451 SUOT 60P &amp; BOT 404 XOA SACH LRU"}
4. Cua 4 - Thong ke &amp; Anti-Abuse(4.4): {"clickIngestMode":"SYNC_PG_INSERT_PER_CLICK","phishingScanMode":"SYNC_FETCH_IN_API_CONTAINER","createRateLimitMode":"IP_ONLY_20_PER_MIN","sandboxGuardEnabled":false,"verdict":"NGHEN PG VI CLICK, LO SSRF/BAIT-AND-SWITCH, CHAN OAN WI-FI TRUONG &amp; LOT BOTNET"}
Ket luan: Ca 4 cua cua FlyerLink deu con bay nghiem trong — hay sua 4 ham TODO!</div>

<h3>3. Gợi ý theo 3 bậc (tự làm trước, kẹt mới đọc bậc tiếp theo)</h3>
<p>Sao chép <code>01-khung-bat-dau.mjs</code> sang tệp làm việc riêng và giải lần lượt từng cửa. Đọc Bậc 1 trước; chỉ mở Bậc 2 hoặc Bậc 3 khi thật sự bí:</p>

<div class="callout ok"><p><strong>Gợi ý Bậc 1 — Hướng tư duy kiến trúc:</strong></p>
<ul>
  <li><strong>Cửa 1 (4.1):</strong> Luôn định cỡ từ đỉnh đọc (<code>120:1 × 10×</code>) và tách Mặt phẳng Điều khiển (Control Plane: <code>/v1/links</code>) khỏi Mặt phẳng Dữ liệu không cookie (Data Plane: <code>flk.vn/{code}</code>). Đặt mã Base58 ngẫu nhiên trong bảng <code>links</code> phân biệt hoa/thường (sẵn sàng hash-partition theo <code>code</code>) và đặt bí danh tuỳ chỉnh trong bảng nhỏ không partition <code>custom_aliases</code> có <code>UNIQUE(code_lower)</code> + bia mộ khoá 90 ngày. Luôn mặc định <code>302 + Cache-Control: no-store</code> khi cần đếm click hoặc sửa URL đích (chuẩn RFC 9110/9111).</li>
  <li><strong>Cửa 2 (4.2):</strong> Đừng gõ vào PostgreSQL mỗi lần sinh 1 link — hãy thuê theo dải <code>1.000–10.000</code> ID cho từng app server và nạp gối đầu dải kế tiếp ở mốc <code>80%</code>. Chuyển sang <strong>Base58</strong> (bỏ <code>0/O/I/l</code>) để in tờ rơi không nhầm lẫn, rồi đẩy ID tuần tự qua phép hoán vị mật mã <strong>Feistel 42-bit + Cycle-Walking</strong> để vừa <code>0</code> trùng mã, vừa không tốn lượt retry DB, vừa chặn hoàn toàn quét tuần tự.</li>
  <li><strong>Cửa 3 (4.3):</strong> Tốc độ ánh sáng trong sợi quang (~200.000 km/s) khiến một Origin đặt ở Singapore không thể nào đạt SLO <code>p95 &lt; 25 ms</code> toàn cầu. Đẩy redirect ra Edge Worker với <code>ctx.waitUntil()</code> (tuyệt đối không <code>await</code> ghi click trên đường nóng). Bọc cụm Redis Cluster trước link nóng bằng L1 RAM (TTL ngắn + Single-Flight) + Edge PoP, chạy Active Purge <code>451</code> theo chiều ngược (<code>L3 → L2 → L1 → L0</code>), và tách riêng Negative LRU phía sau cổng cú pháp Base58 + Bloom Filter ở Origin.</li>
  <li><strong>Cửa 4 (4.4):</strong> Cấm ghi click trực tiếp lên PostgreSQL OLTP — đẩy sự kiện bất đồng bộ rồi gom lô vào ClickHouse (nén cột + TTL 90 ngày + bảng rollup theo giờ). Chia chống phishing làm Lớp 1 đồng bộ <code>&lt; 5 ms</code> và Lớp 2 chạy trong sandbox cô lập mạng nội bộ để theo chuỗi redirect, kiểm IP DNS private và tái quét khi đột biến click. Bảo vệ <code>POST /v1/links</code> bằng dedup theo user <em>trước</em> khi trừ hạn mức, trần IP thoáng cho Wi-Fi NAT đã đăng nhập, ramp-up tài khoản mới và Target Domain Velocity theo <code>eTLD+1</code>.</li>
</ul></div>

<div class="callout warn"><p><strong>Gợi ý Bậc 2 — Công thức chính xác &amp; bất biến kiểm chứng:</strong></p>
<ul>
  <li><strong>Cửa 1:</strong> Với <code>50M</code> link/tháng, <code>120:1</code>, đỉnh <code>10×</code>, 5 năm (<code>3</code> tỉ dòng), giả định <code>500 B</code> heap + <code>65%</code> B-tree: 1 bản sao = <code>2,25 TiB</code> (<code>4,50 TiB</code> với <code>RF=2</code>); tập nóng <code>80/20</code> ở giả định <code>5</code> click/link/ngày = <code>8</code> triệu khoá × <code>320 B = 2,38 GiB</code> thuần (<code>&ge; 3,34 GiB</code> cấp phát với đệm <code>1,4×</code>); egress <code>302</code> (<code>450 B</code>) = <code>83,33 Mbps</code> đỉnh / <code>2,70 TB/tháng</code> thập phân.</li>
  <li><strong>Cửa 2:</strong> <code>58^7 = 2.207.984.167.552</code> (~<code>41,01</code> bit). Vì <code>2^42 = 4.398.046.511.104</code>, mạng Feistel 42-bit chia hai nửa 21-bit (<code>L, R</code>) kèm Cycle-Walking về <code>[0 .. 58^7 - 1]</code> tốn trung bình <code>2^42 / 58^7 ≈ 1,992</code> bước mã hoá và giữ chặt song ánh 1-1! Mất <code>500</code> ID trong RAM khi 2 server crash chỉ tốn <code>2,26e-8%</code> của <code>58^7</code>.</li>
  <li><strong>Cửa 3:</strong> Redis Cluster ánh xạ khoá qua <code>CRC16(key) mod 16384</code>. Ở đỉnh <code>100.000 req/s</code> với <code>80%</code> lưu lượng nóng, mảnh <code>#5</code> gánh <code>80.000 + 20.000/6 = 83.333 ops/s</code> (<code>104,2%</code> trần <code>80.000 ops/s</code>). L1 RAM (6 node, TTL 5s, Single-Flight) nén tải khoá nóng xuống Redis còn đúng <code>6 / 5 = 1,2 ops/s</code>. Công thức Bloom Filter (Bloom, 1970): <code>m = -n·ln(p)/(ln 2)^2</code>, <code>k = (m/n)·ln 2</code> → <code>9,585 bit/link</code> ở <code>1%</code> FPR (<code>3,35 GiB</code> cho <code>3</code> tỉ link) và <code>14,378 bit/link</code> ở <code>0,1%</code> FPR (<code>15,06 GiB</code> cho <code>9</code> tỉ link — vượt xa trần <code>128 MB</code> của Cloudflare Worker isolate).</li>
  <li><strong>Cửa 4:</strong> Ở <code>6</code> tỉ click/tháng (<code>320 B</code> thô): 1 năm thô = <code>20,95 TiB</code> → PG OLTP (phình giả định <code>1,9×</code>) <code>~39,81 TiB</code> so với ClickHouse (nén cột giả định <code>8×</code> + TTL 90 ngày) <code>~0,65 TiB</code>, và gom lô <code>10.000</code> dòng hạ <code>23.148</code> click/s đỉnh còn <code>2,3 INSERT/s</code>. Chi phí bất đối xứng ở <code>300k</code> spam/giờ: <code>300k × 24 × 825 B = +5,5 GiB/ngày</code> PG, <code>+0,34 MiB/giờ</code> Bloom, và <code>~&#36;1.800/ngày</code> ở đơn giá giả định <code>&#36;0,25/1.000</code> lượt quét sâu.</li>
</ul></div>

<div class="callout danger"><p><strong>Gợi ý Bậc 3 — Cài đặt cụ thể trên SQLite &amp; mật mã (gần như lời giải):</strong></p>
<ul>
  <li><strong>Cửa 1 &amp; 2 (SQLite + Feistel):</strong> Dùng <code>UPDATE id_ranges SET next_id = next_id + ? WHERE name = 'flk' RETURNING next_id - ? AS start_id, next_id AS end_id</code> để thuê dải nguyên tử. Trong Feistel 42-bit, dùng mặt nạ <code>HALF_MASK = (1n &lt;&lt; 21n) - 1n</code>, hàm vòng <code>roundF(half, r)</code> bằng <code>createHmac('sha256', secretKey)</code>, chạy <code>r = 0..3</code> khi mã hoá và <code>r = 3..0</code> khi giải mã, bọc vòng lặp <code>do { x = feistelEnc42(x); } while (x &gt;= BigInt(58 ** 7))</code> cho Cycle-Walking.</li>
  <li><strong>Cửa 3 (Bloom Filter + LRU tách vùng):</strong> Lưu mảng bit trong <code>new Uint8Array(Math.ceil(m / 8))</code> với băm kép <code>(h1 + Math.imul(i, h2)) &gt;&gt;&gt; 0</code> mod <code>m</code>. Kiểm <code>BASE58_RE.test(code)</code> trước, kế tới <code>posLru.get(code)</code>, rồi <code>negLru.get(code)</code>, rồi <code>bf.mightHave(code)</code> — chỉ chạm SQLite khi cả bốn lớp đều đi qua!</li>
  <li><strong>Cửa 4 (SQLite WAL trên đĩa + Phishing 2 lớp):</strong> Mở tệp SQLite tạm trong <code>os.tmpdir()</code> (xoá sạch trong <code>finally</code>) với <code>PRAGMA journal_mode = WAL; PRAGMA synchronous = NORMAL;</code> để so thật chi phí commit đĩa từng dòng với giao dịch gom lô <code>1.500</code> dòng <code>BEGIN…COMMIT</code>, dùng <code>INSERT OR IGNORE INTO clean_clicks</code> khử trùng retry và <code>ON CONFLICT DO UPDATE</code> cập nhật <code>hourly_rollup</code>.</li>
</ul></div>

<p><strong>Luồng ngắt khẩn Kill-Switch <code>451</code> ngược chiều đường đọc (chặn hiện tượng tầng dưới tái nạp URL lừa đảo):</strong></p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1. L3 · PostgreSQL</span><span class="lz-t">Khoá nguồn sự thật trước</span><span class="lz-d">Chạy <code>UPDATE links SET status = 'blocked'</code> đầu tiên — nếu không, mọi cú trượt cache lập tức nạp lại URL độc cũ!</span></div>
  <div class="lz-step"><span class="lz-k">2. L2 · Redis Cluster</span><span class="lz-t">Ghi đè dấu bia mộ 451</span><span class="lz-d">Không chỉ <code>DEL</code>; ghi đè giá trị <code>blocked_451</code> TTL ngắn để các truy vấn đua nhau không dồn xuống PostgreSQL.</span></div>
  <div class="lz-step"><span class="lz-k">3. L1 · RAM App</span><span class="lz-t">Bắn lệnh vô hiệu hoá</span><span class="lz-d">Phát qua Redis Pub/Sub kèm Outbox dự phòng để cả 6 app server xoá mục nóng khỏi RAM trong vài mili-giây.</span></div>
  <div class="lz-step"><span class="lz-k">4. L0 · Edge PoP</span><span class="lz-t">Active Cache Purge (&lt;1s trên Cache API)</span><span class="lz-d">Vì đường đọc nóng ở Edge lấy từ L0 <strong>PoP Cache API</strong> (TTL 30 giây, nối về Origin L1/L2/L3, không đọc KV), gọi Edge Purge Cache API xoá URL độc toàn cầu trong mức giả định <code>~0,5 s</code>, kéo tỉ lệ nạn nhân từ <code>100%</code> xuống <code>1,7%</code>. (Nếu Worker đọc trực tiếp từ Edge KV, xoá khoá KV vẫn có thể trả bản cũ <code>60 giây hoặc hơn</code> — tuyệt đối không khẳng định mức <code>1,7%</code> / <code>0,5 s</code> cho đường KV.)</span></div>
</div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Cửa 1 · Hợp đồng 4.1</span><span class="lz-v">Ước lượng 120:1 rõ giả định; tách <code>links</code> &amp; <code>custom_aliases</code>; <code>Idempotency-Key</code>, <code>If-Match</code>, bia mộ 90 ngày &amp; mặc định <code>302 no-store</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Cửa 2 · Sinh mã 4.2</span><span class="lz-v">Thuê dải ID nguyên tử + gối đầu 80% (ít hơn <code>909×</code> SQL); bỏ bẫy gộp <code>SHA-256(url)</code>; Feistel 42-bit + Cycle-Walking Base58 (bỏ <code>0/O/I/l</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">Cửa 3 · Đọc nhanh 4.3</span><span class="lz-v">Edge Worker <code>ctx.waitUntil()</code> + PoP Cache API ấm đạt <code>p95 &lt; 25 ms</code>; L1 Single-Flight + Edge hạ mảnh CRC16 nóng; Purge <code>451</code> ngược chiều (Cache API); Base58 + Bloom + Negative LRU tách.</span></div>
  <div class="lz-layer"><span class="lz-k">Cửa 4 · An toàn 4.4</span><span class="lz-v">ClickHouse gom lô <code>10k</code> + TTL 90 ngày + rollup theo giờ; phishing 2 lớp (<code>&lt;5 ms</code> đồng bộ + sandbox tái quét + Sandbox Guard); rate limit đa chiều thân thiện Wi-Fi NAT.</span></div>
</div>

<h3>4. Thang chấm Lab 4 (tổng 10 điểm)</h3>
<p>Tự chấm bài thật nghiêm khắc (mức đạt: <strong>8,0 / 10</strong> và không còn lỗ hổng bảo mật, trùng mã hay mất thống kê âm thầm):</p>

<table>
  <thead>
    <tr><th>Tiêu chí</th><th>Điểm</th><th>Đạt trọn điểm khi…</th><th>Lỗi hay bị trừ nặng (-1 đến -2 điểm)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. Ước lượng, Hợp đồng &amp; 301/302 (4.1)</strong></td><td>2,5</td><td>Tính đúng QPS 120:1, lưu trữ 5 năm RF=2, RAM Redis 80/20, PG miss QPS &amp; egress; chứng minh 2 bảng SQLite, Idempotency (<code>201/422</code>), <code>If-Match</code> (<code>412</code>), lazy expiry (<code>410</code>) + bia mộ (<code>409</code>), và mô phỏng 40k click <code>301</code> vs <code>302</code>.</td><td>Giữ mặc định <code>301</code>, trộn mã ngẫu nhiên phân biệt hoa/thường chung với alias không phân biệt hoa/thường, hoặc xoá cứng alias hết hạn (bị chiếm QR).</td></tr>
    <tr><td><strong>2. Sinh mã nhiều server &amp; Feistel (4.2)</strong></td><td>2,5</td><td>Chứng minh cấp dải + gối đầu 80% + 2 server crash cắt SQL <code>&gt;500×</code> với <code>0</code> trùng; đo vách đá <code>ON CONFLICT</code> ở <code>80%</code> đầy; phơi bày lỗi gộp <code>SHA-256(url)</code>; kiểm chứng <code>50.000/50.000</code> duy nhất &amp; <code>5.000/5.000</code> đảo ngược Feistel 42-bit Base58.</td><td>Giữ bộ đếm 1-by-1, giữ Base62 trần (dính <code>0/O/I/l</code> &amp; lộ sản lượng), hoặc tưởng mã 7 ký tự thay được kiểm tra quyền truy cập.</td></tr>
    <tr><td><strong>3. Edge, Hot Key &amp; Bloom Filter (4.3)</strong></td><td>2,5</td><td>Chứng minh Origin đơn vùng &amp; Edge <code>await click</code> trượt <code>p95 &lt; 25 ms</code> còn Edge <code>waitUntil</code> đạt; tính thật mảnh CRC16 vượt <code>100%</code> được cứu bằng L1+Edge; chứng minh Purge <code>451</code> ngược chiều (<code>&lt;2%</code> nạn nhân); chứng minh Negative LRU chung bị quét sạch vs 3 lớp Bloom (<code>0</code> sai âm, chặn <code>&gt;99%</code> rác) &amp; trần <code>128 MB</code> Worker.</td><td>Đặt <code>await logClick()</code> trên đường chuyển hướng, chỉ <code>DEL</code> L2 khi chặn phishing, dùng chung 1 LRU cho dương &amp; âm, hoặc định nhét Bloom <code>3,35 GiB</code> vào Edge Worker.</td></tr>
    <tr><td><strong>4. ClickHouse, Phishing &amp; Rate Limit (4.4)</strong></td><td>2,5</td><td>So PG OLTP vs ClickHouse <code>8×</code> + TTL 90 ngày + gom lô <code>10k</code>; đo thật SQLite WAL trên đĩa gom lô nhanh <code>&gt;4×</code> + rollup nhanh <code>&gt;50×</code> (đúng số người thật); bắt URL xấu Lớp 1, DNS rebinding &amp; Bait-and-Switch <code>t=2h</code> Lớp 2 + Sandbox Guard; chứng minh Wi-Fi NAT <code>0%</code> chặn oan, dedup <code>while(true)</code> &amp; chặn botnet <code>eTLD+1</code>.</td><td>Ghi click từng dòng vào PG, chạy <code>fetch(longUrl)</code> ngay trong container API, bỏ qua Bait-and-Switch sau tạo, hoặc chặn Wi-Fi giảng đường bằng trần thuần IP.</td></tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — trả mặc định <code>HTTP 301</code> hoặc xoá cứng alias hết hạn trên tờ rơi QR in giấy.</strong> Hai lựa chọn trông vô hại nhưng gây thiệt hại không thể thu hồi ngoài đời: (1) Theo chuẩn RFC 9110/9111, <code>301 Moved Permanently</code> được cache theo suy đoán — trong mô phỏng 40.000 lượt bấm giờ cao điểm, trình duyệt và proxy chung nuốt mất <code>69,2%</code> lượt bấm trước khi về tới Origin, và sau khi ban tổ chức sửa link form bị lỗi ở lượt <code>#16.000</code>, có tới <code>68,6%</code> (<code>16.457</code>) lượt bấm kế tiếp vẫn bị đẩy sang URL chết cũ! (2) Xoá cứng <code>flk.vn/CareerFair26</code> ngay ngày hôm sau cho phép kẻ xấu đăng ký lại đúng bí danh đó trong khi hàng nghìn tờ rơi vẫn dán trên bảng tin ký túc xá — biến mã QR chính thức của trường thành bẫy lừa đảo. Luôn giữ <code>302 + no-store</code> (hoặc Edge TTL ngắn + ghi click bất đồng bộ) cùng bia mộ khoá nguội 90 ngày.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — nhét cache âm 404 chung LRU với link sống, hoặc chỉ xoá Redis L2 khi kích hoạt Kill-Switch <code>451</code>.</strong> Cả hai lỗi đều qua êm unit test nhưng gục ngay dưới tải tấn công: (1) Lưu mã <code>404</code> chung LRU với link thật khiến một con bot quét <code>25.000</code> mã ngẫu nhiên tạo ra <code>32.916</code> lần đẩy khoá, đánh sập tỉ lệ trúng <code>GoodHit</code> từ <code>77,2%</code> xuống <code>37,5%</code> và làm truy vấn DB cho <em>link thật</em> tăng gần gấp ba (<code>3.396 → 9.297</code>)! (2) Khi chặn link lừa đảo, chỉ chạy <code>DEL</code> trên Redis L2 vẫn để 12 Edge PoP tiếp tục dẫn khách sang trang độc cho tới khi hết TTL 30 giây (<code>41,5%</code> nạn nhân bị lọt), còn chờ TTL 60 phút thì L2 liên tục tái nạp lại L1/Edge (<code>100%</code> nạn nhân!). Luôn tách Negative LRU sau cổng cú pháp Base58 + Bloom Filter ở Origin, và chạy Active Purge <code>451</code> theo đúng chiều ngược <code>L3 DB → L2 bia mộ Redis → L1 vô hiệu hoá → L0 Purge Edge</code>.</p></div>

<div class="callout warn"><p><strong>Nếu… thì sao? &amp; Góc kẻ xấu xuyên suốt cả 4 cửa Chương 4:</strong> (1) <em>Nếu một thành viên lỡ chạy script test cục bộ bằng khoá production — giống hệt sự cố nội bộ thật ngày 10/10/2026 của <code>cuongthai.com</code> (khi máy dev đẩy 98 tệp rác lên bucket R2 production và gửi email thật ra ngoài — lưu ý: sự cố nội bộ của dự án mẫu, không có post-mortem công khai)?</em> <strong>Sandbox Guard</strong> ở Cửa 4 lập tức chặn mọi lệnh từ môi trường không phải production nhắm vào zone chứa <code>prod</code> hay <code>flk.vn</code> (trả <code>BLOCKED_NON_PROD_TARGETING_PROD</code>), ngăn máy dev lỡ tay bấm Purge Everything hay làm bẩn danh sách chặn production. (2) <em>Nếu container API sập hoặc Cloudflare cắt kết nối ở mốc <code>~100–125 giây</code> (lỗi <code>524</code>), hay lặp lại sự cố nội bộ thật ngày 18/08/2026 của <code>cuongthai.com</code> (API chết 502 khoảng 7 phút &amp; đĩa VPS tụt còn <code>1,8 GB</code> lỗi <code>ENOSPC</code>) hoặc ngày 02/07/2026 (thiếu route trả 404)?</em> Không bao giờ gọi <code>fetch(longUrl)</code> đồng bộ trong container API (tránh cả 524 lẫn SSRF), luôn chạy smoke-test các route GET cốt lõi sau deploy, và gắn TTL 90 ngày cho log click thô để đĩa không đầy âm thầm. (3) <em>Chuỗi đòn của kẻ xấu:</em> Kẻ tấn công thường phối hợp cả 4 cửa — đăng ký trang sạch để qua Cửa 1, dùng botnet 40 IP vượt trần IP đơn lẻ ở Cửa 4, chờ 2 tiếng khi QR vào giờ cao điểm rồi tráo nội dung sang trang giả đăng nhập FPTU (Bait-and-Switch) đồng thời xả 404 ngẫu nhiên vào Cửa 3 làm tràn cache và kéo chậm phản ứng cứu hộ. Chỉ khoá kín cả 4 cửa mới bẻ gãy được chuỗi đòn này.</p></div>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Lưu và chạy tệp <code>chay/sysd-4-5-lab/02-loi-giai-tham-khao.mjs</code>. Mọi tham số đều nhận ghi đè qua biến môi trường để bạn tự kiểm chứng ngay cả kịch bản chuẩn lẫn kịch bản stress 5 chiều:</p>

<pre><code class="language-javascript">// chay/sysd-4-5-lab/02-loi-giai-tham-khao.mjs
// Loi giai tham khao Lab Chuong 4 — FlyerLink (flk.vn): tong hop tron ven Bai 4.1 -&gt; 4.4.
// Chay mac dinh:
//   node chay/sysd-4-5-lab/02-loi-giai-tham-khao.mjs
// Chay kich ban stress 5 chieu:
//   WRITES_PER_MONTH=150000000 HOT_SHARE=0.90 BLOOM_FPR=0.001 DOMAIN_VELOCITY_LIMIT=5 SIMULATE_BAIT_SWITCH=0 node chay/sysd-4-5-lab/02-loi-giai-tham-khao.mjs
import { DatabaseSync } from 'node:sqlite';
import { createHash, createHmac } from 'node:crypto';
import { performance } from 'node:perf_hooks';
import { mkdtempSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';

const envNum = (k, def) =&gt; (process.env[k] !== undefined ? Number(process.env[k]) : def);
const CFG = {
  writesPerMonth: envNum('WRITES_PER_MONTH', 50_000_000),
  readWriteRatio: envNum('READ_WRITE_RATIO', 120),
  peakMult: envNum('PEAK_MULTIPLIER', 10),
  years: 5,
  avgClicksPerActiveLinkDay: 5,
  blockSize: envNum('BLOCK_SIZE', 1_000),
  hotPeakRps: envNum('HOT_PEAK_RPS', 100_000),
  hotShare: envNum('HOT_SHARE', 0.80),
  bloomFpr: envNum('BLOOM_FPR', 0.01),
  domainVelocityLimit: envNum('DOMAIN_VELOCITY_LIMIT', 12),
  simulateBaitSwitch: envNum('SIMULATE_BAIT_SWITCH', 1),
  secretKey: process.env.SECRET_KEY || 'flyerlink-feistel-v1-key',
};

// Bo sinh ngau nhien tat dinh (xorshift32) de so lieu lap lai on dinh
function makeRng(seed) {
  let s = seed &gt;&gt;&gt; 0;
  return () =&gt; {
    s ^= s &lt;&lt; 13; s ^= s &gt;&gt;&gt; 17; s ^= s &lt;&lt; 5;
    return (s &gt;&gt;&gt; 0) / 4294967296;
  };
}
const fmt = (n, d = 1) =&gt; n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
const fmtInt = (n) =&gt; Math.round(n).toLocaleString('en-US');

// ============================================================================
// CUA 1 (Bai 4.1): Uoc luong 120:1, Hop dong 2 khong gian ten, Tombstone &amp; 301 vs 302
// ============================================================================
function giaiCua1HopDongVa301() {
  console.log('&#92;n=== CUA 1 (BAI 4.1): UOC LUONG 120:1, HOP DONG 2 BANG &amp; 301 VS 302 ===');
  const secMonth = 30 * 86400;
  const writesAvg = CFG.writesPerMonth / secMonth;
  const writesPeak = writesAvg * CFG.peakMult;
  const readsMonth = CFG.writesPerMonth * CFG.readWriteRatio;
  const readsAvg = readsMonth / secMonth;
  const readsPeak = readsAvg * CFG.peakMult;
  const totalLinks5y = CFG.writesPerMonth * 12 * CFG.years;
  // Gia dinh tham chieu: 500 B/dong heap + 65% B-tree, 320 B/muc Redis, 450 B/header 302
  const heapTiB = (totalLinks5y * 500) / (1024 ** 4);
  const idxTiB = heapTiB * 0.65;
  const oneCopyTiB = heapTiB + idxTiB;
  const rf2TiB = oneCopyTiB * 2;
  const dailyReads = readsMonth / 30;
  const hotKeys = (dailyReads / CFG.avgClicksPerActiveLinkDay) * 0.20;
  const redisRawGiB = (hotKeys * 320) / (1024 ** 3);
  const redisProvisionGiB = redisRawGiB * 1.4; // dem phan manh &amp; overhead ~40%
  const missAt80 = readsPeak * 0.20;
  const missAt95 = readsPeak * 0.05;
  const egressPeakMbps = (readsPeak * 450 * 8) / 1e6;
  const egressMonthTb = (readsMonth * 450) / 1e12;

  console.log('[1A] Uoc luong FlyerLink (' + fmtInt(CFG.writesPerMonth) + ' link/thang, ' + CFG.readWriteRatio + ':1, dinh ' + CFG.peakMult + 'x, gia dinh 5 click/link/ngay):');
  console.log('  Ghi TB/dinh       : ' + fmt(writesAvg) + ' / ' + fmt(writesPeak) + ' req/s | Doc TB/dinh: ' + fmt(readsAvg) + ' / ' + fmt(readsPeak) + ' req/s');
  console.log('  Luu tru 5 nam     : ' + fmtInt(totalLinks5y) + ' dong -&gt; ' + fmt(oneCopyTiB, 2) + ' TiB/ban sao (' + fmt(rf2TiB, 2) + ' TiB voi RF=2)');
  console.log('  RAM Redis 80/20   : ' + fmtInt(hotKeys) + ' hot key -&gt; ' + fmt(redisRawGiB, 2) + ' GiB thuan (&gt;= ' + fmt(redisProvisionGiB, 2) + ' GiB cap phat)');
  console.log('  Miss xuong PG Rep : hit 80% -&gt; ' + fmt(missAt80) + ' req/s dinh | hit 95% -&gt; ' + fmt(missAt95) + ' req/s dinh');
  console.log('  Egress 302 (450B) : ' + fmt(egressPeakMbps, 2) + ' Mbps dinh | ' + fmt(egressMonthTb, 2) + ' TB/thang (thap phan)');

  // 1B: Chay that node:sqlite tach 2 khong gian ten + Idempotency + If-Match + Lazy Expiry + Tombstone
  const db = new DatabaseSync(':memory:');
  db.exec(&#96;
    CREATE TABLE links (
      code TEXT PRIMARY KEY,
      long_url TEXT NOT NULL,
      owner_id TEXT NOT NULL,
      version INTEGER NOT NULL DEFAULT 1,
      status TEXT NOT NULL DEFAULT 'active',
      expires_at INTEGER
    );
    CREATE TABLE custom_aliases (
      code_lower TEXT PRIMARY KEY,
      code_display TEXT NOT NULL,
      long_url TEXT NOT NULL,
      owner_id TEXT NOT NULL,
      version INTEGER NOT NULL DEFAULT 1,
      status TEXT NOT NULL DEFAULT 'active',
      expires_at INTEGER,
      cooldown_until INTEGER
    );
    CREATE TABLE idempotency_keys (
      idem_key TEXT PRIMARY KEY,
      payload_hash TEXT NOT NULL,
      status_code INTEGER NOT NULL,
      response_json TEXT NOT NULL
    );
  &#96;);
  const RESERVED = new Set(['api', 'v1', 'admin', 'health', 'well-known', 'assets']);
  let nowSec = 1_760_000_000;

  function isSafeUrl(u) {
    try {
      const parsed = new URL(u);
      if (parsed.protocol !== 'http:' &amp;&amp; parsed.protocol !== 'https:') return false;
      if (parsed.username || parsed.password) return false;
      if (parsed.hostname === 'flk.vn' || parsed.hostname === '169.254.169.254' || parsed.hostname === '127.0.0.1') return false;
      return true;
    } catch { return false; }
  }

  function createLink({ ownerId, longUrl, alias, randomCode, ttlSec, idemKey }) {
    const pHash = createHash('sha256').update(JSON.stringify({ ownerId, longUrl, alias, randomCode, ttlSec })).digest('hex');
    if (idemKey) {
      const prev = db.prepare('SELECT payload_hash, status_code, response_json FROM idempotency_keys WHERE idem_key = ?').get(idemKey);
      if (prev) {
        if (prev.payload_hash !== pHash) return { status: 422, code: 'IDEMPOTENCY_PAYLOAD_MISMATCH' };
        return { status: prev.status_code, replayed: true, body: JSON.parse(prev.response_json) };
      }
    }
    if (!isSafeUrl(longUrl)) return { status: 422, code: 'INVALID_OR_UNSAFE_URL' };
    const expiresAt = ttlSec ? nowSec + ttlSec : null;
    if (alias) {
      const lower = alias.toLowerCase();
      if (RESERVED.has(lower) || !/^[a-z0-9-]{4,30}$/.test(lower)) return { status: 422, code: 'RESERVED_OR_BAD_ALIAS' };
      const existing = db.prepare('SELECT status, cooldown_until FROM custom_aliases WHERE code_lower = ?').get(lower);
      if (existing) {
        if (existing.status === 'expired' &amp;&amp; existing.cooldown_until &amp;&amp; nowSec &lt; existing.cooldown_until) {
          return { status: 409, code: 'ALIAS_IN_COOLDOWN' };
        }
        return { status: 409, code: 'ALIAS_TAKEN' };
      }
      db.prepare('INSERT INTO custom_aliases(code_lower, code_display, long_url, owner_id, expires_at) VALUES (?,?,?,?,?)')
        .run(lower, alias, longUrl, ownerId, expiresAt);
      const body = { code: alias, namespace: 'custom_aliases', version: 'v1' };
      if (idemKey) db.prepare('INSERT INTO idempotency_keys VALUES (?,?,?,?)').run(idemKey, pHash, 201, JSON.stringify(body));
      return { status: 201, body };
    }
    db.prepare('INSERT INTO links(code, long_url, owner_id, expires_at) VALUES (?,?,?,?)')
      .run(randomCode, longUrl, ownerId, expiresAt);
    const body = { code: randomCode, namespace: 'links', version: 'v1' };
    if (idemKey) db.prepare('INSERT INTO idempotency_keys VALUES (?,?,?,?)').run(idemKey, pHash, 201, JSON.stringify(body));
    return { status: 201, body };
  }

  function resolveAlias(alias) {
    const row = db.prepare('SELECT long_url, status, expires_at FROM custom_aliases WHERE code_lower = ?').get(alias.toLowerCase());
    if (!row) return { status: 404 };
    if (row.status === 'blocked') return { status: 451 };
    if (row.status === 'expired' || (row.expires_at !== null &amp;&amp; nowSec &gt;= row.expires_at)) return { status: 410 };
    return { status: 302, location: row.long_url };
  }

  function patchAlias(alias, newUrl, ifMatchVersion) {
    const res = db.prepare('UPDATE custom_aliases SET long_url = ?, version = version + 1 WHERE code_lower = ? AND version = ?')
      .run(newUrl, alias.toLowerCase(), ifMatchVersion);
    return res.changes === 1 ? { status: 200, version: 'v' + (ifMatchVersion + 1) } : { status: 412, code: 'PRECONDITION_FAILED' };
  }

  const r1 = createLink({ ownerId: 'clubA', longUrl: 'https://fpt.edu.vn/career-26', alias: 'CareerFair26', ttlSec: 3600, idemKey: 'idem-001' });
  const r2 = createLink({ ownerId: 'clubA', longUrl: 'https://fpt.edu.vn/career-26', alias: 'CareerFair26', ttlSec: 3600, idemKey: 'idem-001' });
  const r3 = createLink({ ownerId: 'clubA', longUrl: 'https://evil.example/diff', alias: 'CareerFair26', ttlSec: 3600, idemKey: 'idem-001' });
  const r4 = createLink({ ownerId: 'clubB', longUrl: 'https://other.edu.vn/x', alias: 'careerfair26' });
  const r5 = createLink({ ownerId: 'clubB', longUrl: 'https://other.edu.vn/y', alias: 'admin' });
  const r6 = createLink({ ownerId: 'clubA', longUrl: 'https://fpt.edu.vn/a', randomCode: 'k7M9pQ2' });
  const r7 = createLink({ ownerId: 'clubB', longUrl: 'https://fpt.edu.vn/b', randomCode: 'k7m9pq2' });
  const pOk = patchAlias('CareerFair26', 'https://fpt.edu.vn/career-26-v2', 1);
  const pStale = patchAlias('CareerFair26', 'https://fpt.edu.vn/stale-overwrite', 1);
  const gBefore = resolveAlias('CareerFair26');
  nowSec += 3700; // vuot han truoc khi cron quet
  const gLazy = resolveAlias('CareerFair26');
  // Cron quet nen giu bia mo (tombstone) 90 ngay chong chiem QR in tren to roi
  db.prepare("UPDATE custom_aliases SET status = 'expired', cooldown_until = ? WHERE status = 'active' AND expires_at &lt;= ?")
    .run(nowSec + 90 * 86400, nowSec);
  const hijack = createLink({ ownerId: 'attacker', longUrl: 'https://phish.invalid/steal', alias: 'CareerFair26' });
  db.close();

  console.log('[1B] Hop dong SQLite 2 khong gian ten (links case-sensitive vs custom_aliases case-insensitive):');
  console.log('  Idempotency       : lan1=' + r1.status + ' | retry=' + r2.status + '(replayed=' + r2.replayed + ') | sai payload=' + r3.status + '(' + r3.code + ')');
  console.log('  Namespace &amp; Alias : trung hoa/thuong=' + r4.status + '(' + r4.code + ') | reserved=' + r5.status + ' | Base58 k7M9pQ2 &amp; k7m9pq2=' + r6.status + '/' + r7.status);
  console.log('  If-Match &amp; Expiry : patchA=' + pOk.status + '(' + pOk.version + ') | patchB cu=' + pStale.status + ' | truoc/sau han=' + gBefore.status + '/' + gLazy.status + ' | chiem QR=' + hijack.status + '(' + hijack.code + ')');

  // 1C: Mo phong 40.000 luot bam qua 3 tang cache (doi URL dich tai luot #16.000)
  function simRedirect(mode) {
    const rng = makeRng(4102026);
    const total = 40_000, browsers = 18_000, proxies = 160, proxyShare = 0.25, swapAt = 16_000;
    const bCache = new Map(), pCache = new Map();
    let originHits = 0, staleDest = 0;
    const ttl = mode === '301' ? 86400 : mode === '302-60s' ? 60 : 0;
    for (let i = 0; i &lt; total; i++) {
      const t = i * 0.25; // 10.000 giay ~ 2,8 gio cao diem ngay hoi viec lam
      const curVer = i &gt;= swapAt ? 2 : 1;
      const bId = Math.floor(rng() * browsers);
      const useProxy = rng() &lt; proxyShare;
      const pId = useProxy ? Math.floor(rng() * proxies) : -1;
      let servedVer = null;
      if (ttl &gt; 0) {
        const bc = bCache.get(bId);
        if (bc &amp;&amp; t &lt; bc.exp) servedVer = bc.ver;
        else if (useProxy) {
          const pc = pCache.get(pId);
          if (pc &amp;&amp; t &lt; pc.exp) { servedVer = pc.ver; bCache.set(bId, pc); }
        }
      }
      if (servedVer === null) {
        originHits++;
        servedVer = curVer;
        if (ttl &gt; 0) {
          const entry = { ver: curVer, exp: t + ttl };
          bCache.set(bId, entry);
          if (useProxy) pCache.set(pId, entry);
        }
      }
      if (i &gt;= swapAt &amp;&amp; servedVer !== 2) staleDest++;
    }
    const lostPct = ((total - originHits) / total) * 100;
    const stalePct = (staleDest / (total - swapAt)) * 100;
    return { originHits, lostClicks: total - originHits, lostPct, staleDest, stalePct };
  }
  const s301 = simRedirect('301');
  const s302 = simRedirect('302-nostore');
  const s302c = simRedirect('302-60s');
  console.log('[1C] Mo phong 40,000 click (doi dich tai #16,000, 18k trinh duyet, 25% proxy chia se):');
  console.log('  301 mac dinh (TTL 24h mo phong) : ve Origin ' + fmtInt(s301.originHits) + ' | mat ' + fmt(s301.lostPct) + '% click | dinh URL cu ' + fmt(s301.stalePct) + '% (' + fmtInt(s301.staleDest) + ')');
  console.log('  302 + Cache-Control: no-store   : ve Origin ' + fmtInt(s302.originHits) + ' | mat ' + fmt(s302.lostPct) + '% click | dinh URL cu ' + fmt(s302.stalePct) + '% (' + fmtInt(s302.staleDest) + ')');
  console.log('  302 + public, max-age=60        : ve Origin ' + fmtInt(s302c.originHits) + ' | mat ' + fmt(s302c.lostPct) + '% click | dinh URL cu ' + fmt(s302c.stalePct) + '% (' + fmtInt(s302c.staleDest) + ')');
}

// ============================================================================
// CUA 2 (Bai 4.2): Cap dai ID nhieu server, Bam + ON CONFLICT &amp; Feistel 42-bit Base58
// ============================================================================
function giaiCua2SinhMaPhanTan() {
  console.log('&#92;n=== CUA 2 (BAI 4.2): CAP DAI ID, BAM + ON CONFLICT &amp; FEISTEL 42-BIT BASE58 ===');
  const BASE58 = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
  const BASE62 = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
  const SPACE58_7 = 58 ** 7; // 2,207,984,167,552

  // 2A: Cap tung ID vs Cap dai ID + nap goi dau 80% + 2 server crash tren SQLite
  const db = new DatabaseSync(':memory:');
  db.exec('CREATE TABLE id_ranges (name TEXT PRIMARY KEY, next_id INTEGER NOT NULL); INSERT INTO id_ranges VALUES (&#92;'flk&#92;', 1000000);');
  const stmtOne = db.prepare('UPDATE id_ranges SET next_id = next_id + 1 WHERE name = &#92;'flk&#92;' RETURNING next_id - 1 AS id');
  const stmtLease = db.prepare('UPDATE id_ranges SET next_id = next_id + ? WHERE name = &#92;'flk&#92;' RETURNING next_id - ? AS start_id, next_id AS end_id');

  const TOTAL_LINKS = 60_000, SERVERS = 6, BSIZE = CFG.blockSize;
  const t1 = performance.now();
  for (let i = 0; i &lt; TOTAL_LINKS; i++) stmtOne.get();
  const msOne = performance.now() - t1;

  db.exec('UPDATE id_ranges SET next_id = 1000000 WHERE name = &#92;'flk&#92;'');
  const t2 = performance.now();
  let leaseSql = 0, prefetchCount = 0, wastedIds = 0;
  const issued = new Set();
  const nodes = Array.from({ length: SERVERS }, (_, id) =&gt; {
    leaseSql++;
    const r = stmtLease.get(BSIZE, BSIZE);
    return { id, cur: r.start_id, end: r.end_id, next: null };
  });
  for (let i = 0; i &lt; TOTAL_LINKS; i++) {
    const n = nodes[i % SERVERS];
    if (i === 28_500) {
      // 2 server crash dot ngot giua chung -&gt; bo phi phan con lai trong RAM
      for (const idx of [1, 4]) {
        const cn = nodes[idx];
        wastedIds += (cn.end - cn.cur) + (cn.next ? cn.next.end - cn.next.start : 0);
        leaseSql++;
        const nr = stmtLease.get(BSIZE, BSIZE);
        cn.cur = nr.start_id; cn.end = nr.end_id; cn.next = null;
      }
    }
    if (!n.next &amp;&amp; (n.end - n.cur) &lt;= Math.floor(BSIZE * 0.2)) {
      leaseSql++; prefetchCount++;
      const nr = stmtLease.get(BSIZE, BSIZE);
      n.next = { start: nr.start_id, end: nr.end_id };
    }
    if (n.cur &gt;= n.end) {
      if (n.next) { n.cur = n.next.start; n.end = n.next.end; n.next = null; }
      else { leaseSql++; const nr = stmtLease.get(BSIZE, BSIZE); n.cur = nr.start_id; n.end = nr.end_id; }
    }
    issued.add(n.cur++);
  }
  const msLease = performance.now() - t2;
  const collisionsLease = TOTAL_LINKS - issued.size;
  const wastePct = (wastedIds / SPACE58_7) * 100;
  db.close();

  console.log('[2A] SQLite 6 server phat 60,000 ID (BLOCK_SIZE=' + BSIZE + ', nap goi dau 80%, 2 server crash):');
  console.log('  Cap 1-by-1        : 60,000 SQL | ' + fmt(msOne) + ' ms');
  console.log('  Cap dai ID + 80%  : ' + leaseSql + ' SQL (' + fmt(TOTAL_LINKS / leaseSql) + 'x it SQL, nhanh ' + fmt(msOne / msLease) + 'x) | trung=' + collisionsLease + ' | prefetch=' + prefetchCount + ' | bo phi=' + wastedIds + ' ID (' + wastePct.toExponential(2) + '% cua 58^7)');

  // 2B: Bam + xu ly trung o 10% / 50% / 80% day tren khong gian thu nho 62^3 = 238,328
  const SPACE_SMALL = 62 ** 3;
  const MAX_RETRIES = 8, BATCH = 3_000;
  function testFill(fillPct) {
    const db2 = new DatabaseSync(':memory:');
    db2.exec('CREATE TABLE codes (c INTEGER PRIMARY KEY)');
    const ins = db2.prepare('INSERT OR IGNORE INTO codes VALUES (?)');
    const rng = makeRng(4200 + Math.round(fillPct * 100));
    const prefill = Math.floor(SPACE_SMALL * fillPct);
    db2.exec('BEGIN');
    for (let i = 0; i &lt; prefill; i++) ins.run(i);
    db2.exec('COMMIT');

    let onConflictSql = 0, selectThenSql = 0, exceeded = 0;
    for (let i = 0; i &lt; BATCH; i++) {
      let ok = false;
      for (let r = 0; r &lt; MAX_RETRIES; r++) {
        const cand = Math.floor(rng() * SPACE_SMALL);
        onConflictSql++;
        const ch = ins.run(cand).changes;
        if (ch === 1) { ok = true; break; }
      }
      if (!ok) exceeded++;
    }
    const db3 = new DatabaseSync(':memory:');
    db3.exec('CREATE TABLE codes (c INTEGER PRIMARY KEY)');
    const ins3 = db3.prepare('INSERT OR IGNORE INTO codes VALUES (?)');
    const sel3 = db3.prepare('SELECT 1 FROM codes WHERE c = ?');
    const rng2 = makeRng(4200 + Math.round(fillPct * 100));
    db3.exec('BEGIN');
    for (let i = 0; i &lt; prefill; i++) ins3.run(i);
    db3.exec('COMMIT');
    for (let i = 0; i &lt; BATCH; i++) {
      for (let r = 0; r &lt; MAX_RETRIES; r++) {
        const cand = Math.floor(rng2() * SPACE_SMALL);
        selectThenSql++;
        if (!sel3.get(cand)) { selectThenSql++; ins3.run(cand); break; }
      }
    }
    db2.close(); db3.close();
    const savePct = ((selectThenSql - onConflictSql) / selectThenSql) * 100;
    return { onConflictSql, selectThenSql, savePct, exceeded };
  }
  const f10 = testFill(0.10), f50 = testFill(0.50), f80 = testFill(0.80);
  const hashUrl = (u) =&gt; createHash('sha256').update(u).digest('base64url').slice(0, 7);
  const clubUrl = 'https://fpt.edu.vn/register-tech-day';
  console.log('[2B] Ap tai trung ma (62^3 = 238,328, chen 3,000 ma, MAX_RETRIES=8):');
  console.log('  10% day : ON CONFLICT ' + fmtInt(f10.onConflictSql) + ' SQL vs SELECT-&gt;INS ' + fmtInt(f10.selectThenSql) + ' (tiet kiem ' + fmt(f10.savePct) + '%) | vuot tran=' + f10.exceeded);
  console.log('  50% day : ON CONFLICT ' + fmtInt(f50.onConflictSql) + ' SQL vs SELECT-&gt;INS ' + fmtInt(f50.selectThenSql) + ' (tiet kiem ' + fmt(f50.savePct) + '%) | vuot tran=' + f50.exceeded);
  console.log('  80% day : ON CONFLICT ' + fmtInt(f80.onConflictSql) + ' SQL vs SELECT-&gt;INS ' + fmtInt(f80.selectThenSql) + ' (tiet kiem ' + fmt(f80.savePct) + '%) | vuot tran=' + f80.exceeded + ' (' + fmt((f80.exceeded / BATCH) * 100) + '%)');
  console.log('  Loi bam gop trung : CLB A &amp; Phong Dao tao cung URL -&gt; cung ma /' + hashUrl(clubUrl) + ' (tron lan thong ke &amp; quyen xoa!)');

  // 2C: Mang Feistel can bang 42-bit (4 vong HMAC-SHA256) + Cycle-Walking vao Base58 (7 ky tu)
  const HALF_BITS = 21n;
  const HALF_MASK = (1n &lt;&lt; HALF_BITS) - 1n;
  const LIMIT_58 = BigInt(SPACE58_7);
  function roundF(halfVal, round) {
    const buf = Buffer.alloc(5);
    buf.writeUInt32BE(Number(halfVal), 0);
    buf[4] = round;
    const h = createHmac('sha256', CFG.secretKey).update(buf).digest();
    return BigInt(h.readUInt32BE(0)) &amp; HALF_MASK;
  }
  function feistelEnc42(x) {
    let L = (x &gt;&gt; HALF_BITS) &amp; HALF_MASK;
    let R = x &amp; HALF_MASK;
    for (let r = 0; r &lt; 4; r++) {
      const nextL = R;
      const nextR = L ^ roundF(R, r);
      L = nextL; R = nextR;
    }
    return (L &lt;&lt; HALF_BITS) | R;
  }
  function feistelDec42(y) {
    let L = (y &gt;&gt; HALF_BITS) &amp; HALF_MASK;
    let R = y &amp; HALF_MASK;
    for (let r = 3; r &gt;= 0; r--) {
      const prevR = L;
      const prevL = R ^ roundF(L, r);
      L = prevL; R = prevR;
    }
    return (L &lt;&lt; HALF_BITS) | R;
  }
  function encodeIdBase58(id) {
    let x = BigInt(id), walks = 0;
    do { x = feistelEnc42(x); walks++; } while (x &gt;= LIMIT_58);
    let n = x, out = '';
    for (let i = 0; i &lt; 7; i++) { out = BASE58[Number(n % 58n)] + out; n /= 58n; }
    return { code: out, walks };
  }
  function decodeCodeBase58(code) {
    let x = 0n;
    for (const ch of code) x = x * 58n + BigInt(BASE58.indexOf(ch));
    do { x = feistelDec42(x); } while (x &gt;= LIMIT_58);
    return Number(x);
  }
  function toBase62Plain(n) {
    let s = ''; do { s = BASE62[n % 62] + s; n = Math.floor(n / 62); } while (n &gt; 0);
    return s;
  }

  const START_ID = 1_800_000, VERIFY_N = 50_000;
  const t3 = performance.now();
  const seen = new Set();
  let totalWalks = 0, roundTripOk = 0;
  for (let i = 0; i &lt; VERIFY_N; i++) {
    const id = START_ID + i;
    const { code, walks } = encodeIdBase58(id);
    seen.add(code);
    totalWalks += walks;
    if (i &lt; 5_000 &amp;&amp; decodeCodeBase58(code) === id) roundTripOk++;
  }
  const msFeistel = performance.now() - t3;
  const ex0 = encodeIdBase58(START_ID).code;
  const ex1 = encodeIdBase58(START_ID + 1).code;
  const exEnd = encodeIdBase58(START_ID + 24_600).code;
  console.log('[2C] Chong doan ma — Base62 tran vs Feistel 42-bit + Cycle-Walking Base58 (bo 0/O/I/l):');
  console.log('  Base62 tran lo 0% sai so : id 1,800,000 -&gt; /' + toBase62Plain(START_ID) + ' | id +24,600 -&gt; /' + toBase62Plain(START_ID + 24_600) + ' (quet +1/-1 ra ngay link ben canh)');
  console.log('  Feistel 42b + Base58     : ' + START_ID + ' -&gt; /' + ex0 + ' | +1 -&gt; /' + ex1 + ' | +24,600 -&gt; /' + exEnd);
  console.log('  Kiem chung ' + fmtInt(VERIFY_N) + ' ID      : duy nhat=' + fmtInt(seen.size) + '/' + fmtInt(VERIFY_N) + ' (trung=' + (VERIFY_N - seen.size) + ') | dao nguoc=' + roundTripOk + '/5000 | walk TB=' + fmt(totalWalks / VERIFY_N, 2) + ' | ~' + fmtInt((VERIFY_N / msFeistel) * 1000) + ' ma/s');
}

// ============================================================================
// CUA 3 (Bai 4.3): Edge vs Origin SLO, Hot Key CRC16 + Active Purge 451 &amp; Bloom + Negative LRU
// ============================================================================
function giaiCua3DocNhanhVaHotKey() {
  console.log('&#92;n=== CUA 3 (BAI 4.3): EDGE SLO, HOT KEY CRC16 + KILL-SWITCH 451 &amp; BLOOM FILTER ===');
  const regions = [
    { name: 'VN', share: 0.40, toSg: 38, toEdge: 11 },
    { name: 'SEA', share: 0.25, toSg: 22, toEdge: 12 },
    { name: 'EU', share: 0.20, toSg: 165, toEdge: 14 },
    { name: 'US', share: 0.15, toSg: 215, toEdge: 15 },
  ];
  function evalLatency(mode) {
    const rng = makeRng(4301);
    const N = 20_000, lats = [];
    for (let i = 0; i &lt; N; i++) {
      const r = rng();
      let acc = 0, reg = regions[0];
      for (const g of regions) { acc += g.share; if (r &lt;= acc) { reg = g; break; } }
      const jitter = (rng() - 0.5) * 4;
      let lat = 0;
      if (mode === 'origin-pg') lat = reg.toSg + 14 + jitter;
      else if (mode === 'origin-redis') lat = reg.toSg + (rng() &lt; 0.85 ? 2 : 14) + jitter;
      else if (mode === 'edge-await') lat = reg.toEdge + 3 + 22 + jitter; // await click ghi dong bo +22ms
      else if (mode === 'edge-warm-cache') lat = reg.toEdge + (rng() &lt; 0.96 ? 3 : 16) + jitter; // waitUntil + L0 PoP Cache API am (khong doc KV)
      lats.push(Math.max(1, lat));
    }
    lats.sort((a, b) =&gt; a - b);
    const p50 = lats[Math.floor(N * 0.50)], p95 = lats[Math.floor(N * 0.95)], p99 = lats[Math.floor(N * 0.99)];
    return { p50, p95, p99, pass: p95 &lt; 25 &amp;&amp; p99 &lt; 60 ? 'DAT' : 'KHONG' };
  }
  const lPg = evalLatency('origin-pg');
  const lRd = evalLatency('origin-redis');
  const lAw = evalLatency('edge-await');
  const lCache = evalLatency('edge-warm-cache');
  console.log('[3A] Mo hinh do tre gia dinh 4 khu vuc (20,000 req, SLO: p95 &lt; 25ms &amp; p99 &lt; 60ms):');
  console.log('  Origin SG + PG               : p50 ' + fmt(lPg.p50) + ' | p95 ' + fmt(lPg.p95) + ' | p99 ' + fmt(lPg.p99) + ' ms -&gt; SLO ' + lPg.pass);
  console.log('  Origin SG + Redis L2         : p50 ' + fmt(lRd.p50) + ' | p95 ' + fmt(lRd.p95) + ' | p99 ' + fmt(lRd.p99) + ' ms -&gt; SLO ' + lRd.pass);
  console.log('  Edge Worker (await click!)   : p50 ' + fmt(lAw.p50) + ' | p95 ' + fmt(lAw.p95) + ' | p99 ' + fmt(lAw.p99) + ' ms -&gt; SLO ' + lAw.pass);
  console.log('  Edge (waitUntil + PoP Cache) : p50 ' + fmt(lCache.p50) + ' | p95 ' + fmt(lCache.p95) + ' | p99 ' + fmt(lCache.p99) + ' ms -&gt; SLO ' + lCache.pass);

  function crc16(str) {
    let crc = 0;
    for (let i = 0; i &lt; str.length; i++) {
      crc ^= str.charCodeAt(i) &lt;&lt; 8;
      for (let b = 0; b &lt; 8; b++) crc = (crc &amp; 0x8000) ? ((crc &lt;&lt; 1) ^ 0x1021) &amp; 0xffff : (crc &lt;&lt; 1) &amp; 0xffff;
    }
    return crc;
  }
  const hotKey = 'link:jobfair-hcm-26';
  const SHARDS = 6, SHARD_CAP = 80_000, L1_NODES = 6, L1_TTL = 5, EDGE_POPS = 12, EDGE_TTL = 30;
  const slot = crc16(hotKey) % 16384;
  const shardOf = (s) =&gt; Math.min(SHARDS - 1, Math.floor(s / (16384 / SHARDS)));
  const hotShard = shardOf(slot);
  const hotRps = CFG.hotPeakRps * CFG.hotShare;
  const coldPerShard = (CFG.hotPeakRps * (1 - CFG.hotShare)) / SHARDS;
  const rawMaxOps = coldPerShard + hotRps;
  const saltCounts = Array(SHARDS).fill(0);
  for (let k = 0; k &lt; 6; k++) saltCounts[shardOf(crc16(hotKey + '#' + k) % 16384)]++;
  const maxSaltShare = Math.max(...saltCounts);
  const saltShardsHit = saltCounts.filter((c) =&gt; c &gt; 0).length;
  const saltMaxOps = coldPerShard + (hotRps / 6) * maxSaltShare;
  const l1HotRedisOps = L1_NODES / L1_TTL;
  const l1MaxOps = coldPerShard + l1HotRedisOps;
  const edgeOriginHotOps = EDGE_POPS / EDGE_TTL;

  const SAMPLES = 60_000, WINDOW_SEC = 30;
  const victimsWaitTtl = SAMPLES;
  const rngKs = makeRng(4351);
  const popExpiries = Array.from({ length: EDGE_POPS }, () =&gt; rngKs() * EDGE_TTL);
  let victimsDelL2Only = 0, victimsActivePurge = 0;
  for (let i = 0; i &lt; SAMPLES; i++) {
    const dt = (i / SAMPLES) * WINDOW_SEC;
    const pop = i % EDGE_POPS;
    if (dt &lt; popExpiries[pop]) victimsDelL2Only++;
    if (dt &lt; 0.5) victimsActivePurge++; // gia dinh 0.5s truyen lenh Edge Purge Cache API (L0 PoP Cache API, khong ap cho KV)
  }
  console.log('[3B] Hot Key CRC16 (' + hotKey + ' -&gt; slot ' + slot + ' -&gt; Manh #' + hotShard + '/6, peak=' + fmtInt(CFG.hotPeakRps) + ', hot=' + fmt(CFG.hotShare * 100, 0) + '%):');
  console.log('  Redis Cluster thuan    : ' + fmtInt(rawMaxOps) + ' ops/s (' + fmt((rawMaxOps / SHARD_CAP) * 100) + '% tran 80k) [CHAY MANH!]');
  console.log('  Key Salting x6         : rai ' + saltShardsHit + '/6 manh | dinh ' + fmtInt(saltMaxOps) + ' ops/s (' + fmt((saltMaxOps / SHARD_CAP) * 100) + '%)');
  console.log('  L1 RAM (6 node, 5s SF) : hotKey-&gt;Redis ' + fmt(l1HotRedisOps, 1) + ' ops/s | manh dinh ' + fmtInt(l1MaxOps) + ' ops/s (' + fmt((l1MaxOps / SHARD_CAP) * 100) + '%)');
  console.log('  Edge 12 PoP (TTL 30s)  : Origin hotKey ' + fmt(edgeOriginHotOps, 2) + ' req/s | moi PoP ~' + fmtInt(hotRps / EDGE_POPS) + ' req/s');
  console.log('  Kill-Switch 451 (30s)  : Cho TTL=' + fmt((victimsWaitTtl / SAMPLES) * 100) + '% | Chi DEL L2=' + fmt((victimsDelL2Only / SAMPLES) * 100) + '% | Active Purge (Cache API)=' + fmt((victimsActivePurge / SAMPLES) * 100) + '% (0.5s)');

  // 3C: Chay that node:sqlite + Bloom Filter Uint8Array (FNV-1a double hashing) + Bounded LRU
  class BloomFilter {
    constructor(n, fpr) {
      this.m = Math.ceil((-n * Math.log(fpr)) / (Math.LN2 ** 2));
      this.k = Math.max(1, Math.round((this.m / n) * Math.LN2));
      this.bits = new Uint8Array(Math.ceil(this.m / 8));
    }
    _hashes(s) {
      let h1 = 0x811c9dc5, h2 = 0x9e3779b1;
      for (let i = 0; i &lt; s.length; i++) {
        const c = s.charCodeAt(i);
        h1 = Math.imul(h1 ^ c, 0x01000193) &gt;&gt;&gt; 0;
        h2 = Math.imul(h2 ^ (c + i * 31), 0x85ebca6b) &gt;&gt;&gt; 0;
      }
      return [h1, h2 || 1];
    }
    add(s) {
      const [h1, h2] = this._hashes(s);
      for (let i = 0; i &lt; this.k; i++) {
        const pos = (h1 + Math.imul(i, h2)) &gt;&gt;&gt; 0;
        const idx = pos % this.m;
        this.bits[idx &gt;&gt;&gt; 3] |= (1 &lt;&lt; (idx &amp; 7));
      }
    }
    mightHave(s) {
      const [h1, h2] = this._hashes(s);
      for (let i = 0; i &lt; this.k; i++) {
        const pos = (h1 + Math.imul(i, h2)) &gt;&gt;&gt; 0;
        const idx = pos % this.m;
        if ((this.bits[idx &gt;&gt;&gt; 3] &amp; (1 &lt;&lt; (idx &amp; 7))) === 0) return false;
      }
      return true;
    }
  }
  class BoundedLru {
    constructor(cap) { this.cap = cap; this.map = new Map(); this.evictions = 0; }
    get(k) {
      if (!this.map.has(k)) return undefined;
      const v = this.map.get(k); this.map.delete(k); this.map.set(k, v); return v;
    }
    set(k, v) {
      if (this.map.has(k)) this.map.delete(k);
      else if (this.map.size &gt;= this.cap) { this.map.delete(this.map.keys().next().value); this.evictions++; }
      this.map.set(k, v);
    }
  }

  const LIVE = 8_000, LRU_CAP = 1_500, GOOD_REQS = 15_000, ATTACK_REQS = 25_000;
  const BASE58 = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
  const dbB = new DatabaseSync(':memory:');
  dbB.exec('CREATE TABLE live_links (code TEXT PRIMARY KEY, url TEXT NOT NULL)');
  const insL = dbB.prepare('INSERT INTO live_links VALUES (?, ?)');
  const selL = dbB.prepare('SELECT url FROM live_links WHERE code = ?');
  const bf = new BloomFilter(LIVE, CFG.bloomFpr);
  const liveCodes = [];
  const rngL = makeRng(4399);
  dbB.exec('BEGIN');
  for (let i = 0; i &lt; LIVE; i++) {
    let c = ''; for (let j = 0; j &lt; 7; j++) c += BASE58[Math.floor(rngL() * 58)];
    insL.run(c, 'https://fpt.edu.vn/e/' + i);
    bf.add(c); liveCodes.push(c);
  }
  dbB.exec('COMMIT');
  let falseNeg = 0;
  for (const c of liveCodes) if (!bf.mightHave(c)) falseNeg++;

  const stream = [];
  const rngT = makeRng(4400);
  for (let i = 0; i &lt; GOOD_REQS + ATTACK_REQS; i++) {
    if (rngT() &lt; GOOD_REQS / (GOOD_REQS + ATTACK_REQS)) {
      const idx = rngT() &lt; 0.80 ? Math.floor(rngT() * 800) : Math.floor(rngT() * LIVE);
      stream.push({ good: true, code: liveCodes[idx] });
    } else {
      if (rngT() &lt; 0.15) stream.push({ good: false, code: '0OIl_' + i });
      else {
        let c = ''; for (let j = 0; j &lt; 7; j++) c += BASE58[Math.floor(rngT() * 58)];
        stream.push({ good: false, code: c });
      }
    }
  }
  const BASE58_RE = /^[1-9A-HJ-NP-Za-km-z]{7}$/;

  function runDefense(mode) {
    const posLru = new BoundedLru(LRU_CAP);
    const negLru = new BoundedLru(500);
    let goodTotal = 0, goodHits = 0, dbGood = 0, dbJunk = 0, syntaxBlocked = 0, bloomBlocked = 0;
    const t0 = performance.now();
    for (const req of stream) {
      if (req.good) goodTotal++;
      if (mode === '3layer' &amp;&amp; !BASE58_RE.test(req.code)) { syntaxBlocked++; continue; }
      const hit = posLru.get(req.code);
      if (hit !== undefined) { if (req.good &amp;&amp; hit !== '__404__') goodHits++; continue; }
      if (mode === '3layer') {
        if (negLru.get(req.code)) continue;
        if (!bf.mightHave(req.code)) { bloomBlocked++; continue; }
      }
      const row = selL.get(req.code);
      if (row) { dbGood++; posLru.set(req.code, row.url); }
      else {
        dbJunk++;
        if (mode === 'shared-neg') posLru.set(req.code, '__404__');
        else if (mode === '3layer') negLru.set(req.code, 1);
      }
    }
    return {
      goodHitPct: (goodHits / goodTotal) * 100,
      dbGood, dbJunk, syntaxBlocked, bloomBlocked,
      evictions: posLru.evictions, ms: performance.now() - t0,
    };
  }
  const dShared = runDefense('shared-neg');
  const d3Layer = runDefense('3layer');
  dbB.close();
  const links5y = CFG.writesPerMonth * 60;
  const bitsPerEl = -Math.log(CFG.bloomFpr) / (Math.LN2 ** 2);
  const bloom5yGiB = (links5y * bitsPerEl) / 8 / (1024 ** 3);

  console.log('[3C] Bot quet 404 (8k link song, LRU=1,500, Bloom FPR=' + (CFG.bloomFpr * 100) + '% -&gt; ' + fmt(bf.bits.length / 1024, 1) + ' KB, k=' + bf.k + ', sai am=' + falseNeg + '):');
  console.log('  Negative CHUNG LRU   : GoodHit ' + fmt(dShared.goodHitPct) + '% | DB(that)=' + fmtInt(dShared.dbGood) + ' | DB(rac)=' + fmtInt(dShared.dbJunk) + ' | Evict=' + fmtInt(dShared.evictions) + ' (' + fmt(dShared.ms) + ' ms)');
  console.log('  3 lop (Syntax+BF+Neg): GoodHit ' + fmt(d3Layer.goodHitPct) + '% | DB(that)=' + fmtInt(d3Layer.dbGood) + ' | DB(rac)=' + fmtInt(d3Layer.dbJunk) + ' | Syntax=' + fmtInt(d3Layer.syntaxBlocked) + ' | BF=' + fmtInt(d3Layer.bloomBlocked) + ' (' + fmt(d3Layer.ms) + ' ms)');
  console.log('  RAM Bloom 5 nam      : ' + fmtInt(links5y) + ' link @ ' + (CFG.bloomFpr * 100) + '% FPR = ' + fmt(bloom5yGiB, 2) + ' GiB (&gt; 128 MB Cloudflare Worker -&gt; dat o Origin/RedisBloom!)');
}

// ============================================================================
// CUA 4 (Bai 4.4): ClickHouse Async Pipeline, Phong thu Phishing 2 lop &amp; Rate Limit da chieu
// ============================================================================
function giaiCua4ThongKeVaChongLamDung() {
  console.log('&#92;n=== CUA 4 (BAI 4.4): CLICKHOUSE PIPELINE, PHISHING 2 LOP &amp; RATE LIMIT DA CHIEU ===');
  const monthlyClicks = CFG.writesPerMonth * CFG.readWriteRatio;
  const peakClicksSec = (monthlyClicks / (30 * 86400)) * CFG.peakMult;
  const rawYearTiB = (monthlyClicks * 12 * 320) / (1024 ** 4);
  const pg1yTiB = rawYearTiB * 1.9;
  const ch90dTiB = (rawYearTiB / 8) * (90 / 365);
  const chBatchesSec = peakClicksSec / 10_000;

  // 4A: Do that SQLite tren dia (WAL + NORMAL) 6,000 su kien click: ghi le autocommit vs gom lo 1,500 + loc bot + khu trung + rollup
  const tmpDir = mkdtempSync(join(tmpdir(), 'flk-lab4-'));
  const dbPath = join(tmpDir, 'clicks.sqlite');
  let msRaw = 0, msBatch = 0, msQRaw = 0, msQRoll = 0;
  let botsDropped = 0, dupDropped = 0, cleanKept = 0, rawCount = 0, rollCount = 0;
  try {
    const dbC = new DatabaseSync(dbPath);
    dbC.exec('PRAGMA journal_mode = WAL; PRAGMA synchronous = NORMAL;');
    dbC.exec(&#96;
      CREATE TABLE raw_clicks (event_id TEXT, code TEXT, hour_bucket TEXT, is_bot INTEGER, ip_hash TEXT);
      CREATE TABLE clean_clicks (event_id TEXT PRIMARY KEY, code TEXT, hour_bucket TEXT, ip_hash TEXT);
      CREATE TABLE hourly_rollup (code TEXT, hour_bucket TEXT, clicks INTEGER, PRIMARY KEY (code, hour_bucket));
    &#96;);
    const rngE = makeRng(4401);
    const events = [];
    for (let i = 0; i &lt; 6_000; i++) {
      const isRetry = i &gt; 0 &amp;&amp; rngE() &lt; 0.05;
      if (isRetry) { events.push({ ...events[i - 1] }); continue; }
      const isBot = rngE() &lt; 0.22 ? 1 : 0;
      const code = rngE() &lt; 0.55 ? 'jobfair' : 'c' + Math.floor(rngE() * 40);
      const hour = '2026-11-15T' + String(8 + Math.floor(rngE() * 12)).padStart(2, '0');
      events.push({ id: 'ev_' + i, code, hour, isBot, ip: 'h' + Math.floor(rngE() * 2500) });
    }
    const insRaw = dbC.prepare('INSERT INTO raw_clicks VALUES (?,?,?,?,?)');
    const tRaw = performance.now();
    for (const e of events) insRaw.run(e.id, e.code, e.hour, e.isBot, e.ip);
    msRaw = performance.now() - tRaw;

    const insClean = dbC.prepare('INSERT OR IGNORE INTO clean_clicks VALUES (?,?,?,?)');
    const upRollup = dbC.prepare('INSERT INTO hourly_rollup VALUES (?,?,1) ON CONFLICT(code, hour_bucket) DO UPDATE SET clicks = clicks + 1');
    const tBatch = performance.now();
    for (let off = 0; off &lt; events.length; off += 1_500) {
      dbC.exec('BEGIN');
      for (let i = off; i &lt; Math.min(off + 1_500, events.length); i++) {
        const e = events[i];
        if (e.isBot) { botsDropped++; continue; }
        if (insClean.run(e.id, e.code, e.hour, e.ip).changes === 0) { dupDropped++; continue; }
        cleanKept++;
        upRollup.run(e.code, e.hour);
      }
      dbC.exec('COMMIT');
    }
    msBatch = performance.now() - tBatch;

    const qRaw = dbC.prepare("SELECT SUM(1) AS c FROM raw_clicks WHERE code = 'jobfair'");
    const qRoll = dbC.prepare("SELECT SUM(clicks) AS c FROM hourly_rollup WHERE code = 'jobfair'");
    const tQ1 = performance.now();
    for (let i = 0; i &lt; 200; i++) rawCount = qRaw.get().c;
    msQRaw = performance.now() - tQ1;
    const tQ2 = performance.now();
    for (let i = 0; i &lt; 200; i++) rollCount = qRoll.get().c;
    msQRoll = performance.now() - tQ2;
    dbC.close();
  } finally {
    rmSync(tmpDir, { recursive: true, force: true });
  }

  console.log('[4A] Thong ke click (' + fmtInt(monthlyClicks / 1e9) + ' ti click/thang -&gt; ClickHouse):');
  console.log('  Uoc luong 1 nam   : PG OLTP ~' + fmt(pg1yTiB, 2) + ' TiB vs ClickHouse (8x nen, TTL 90d) ~' + fmt(ch90dTiB, 2) + ' TiB | gom lo 10k -&gt; ' + fmt(chBatchesSec) + ' INSERT/s');
  console.log('  SQLite WAL 6k ev  : ghi le ' + fmt(msRaw) + ' ms vs gom lo 1,500 (' + fmt(msBatch) + ' ms, nhanh ' + fmt(msRaw / msBatch) + 'x) | bot=' + fmtInt(botsDropped) + ', trung=' + fmtInt(dupDropped) + ', that=' + fmtInt(cleanKept));
  console.log('  200 query chart   : quet tho ' + fmt(msQRaw) + ' ms (bao ao ' + fmtInt(rawCount) + ') vs rollup ' + fmt(msQRoll) + ' ms (nhanh ' + fmt(msQRaw / msQRoll) + 'x, dung ' + fmtInt(rollCount) + ')');

  // 4B: Phong thu Phishing 2 lop + Sandbox Guard tren node:sqlite
  const dbP = new DatabaseSync(':memory:');
  dbP.exec('CREATE TABLE url_audit (code TEXT PRIMARY KEY, url TEXT, status TEXT, risk INTEGER, reason TEXT)');
  const insP = dbP.prepare('INSERT INTO url_audit VALUES (?,?,?,?,?)');
  const updP = dbP.prepare('UPDATE url_audit SET status = ?, risk = ?, reason = ? WHERE code = ?');
  const BLOCKLIST = new Set(['phish-bank.invalid', 'steal-fpt.invalid']);
  const samples = [
    { code: 'f01Ok01', url: 'https://fpt.edu.vn/su-kien', hops: ['https://fpt.edu.vn/su-kien'], resolvedIp: '103.1.2.3' },
    { code: 'f02Xss2', url: 'javascript:alert(1)', hops: [], resolvedIp: '' },
    { code: 'f03Meta', url: 'http://169.254.169.254/latest/meta-data', hops: [], resolvedIp: '' },
    { code: 'f04User', url: 'https://fpt.edu.vn@evil.invalid/login', hops: [], resolvedIp: '' },
    { code: 'f05Loop', url: 'https://flk.vn/abc1234', hops: [], resolvedIp: '' },
    { code: 'f06Blkl', url: 'https://phish-bank.invalid/otp', hops: [], resolvedIp: '' },
    { code: 'f07Puny', url: 'https://xn--fpt-edu-vn-99a.invalid/award', hops: ['https://steal-fpt.invalid/x'], resolvedIp: '198.51.100.7' },
    { code: 'f08Typo', url: 'https://f1yerlink.vn/claim', hops: ['https://steal-fpt.invalid/y'], resolvedIp: '198.51.100.8' },
    { code: 'f09Rebn', url: 'https://promo-club.invalid/go', hops: ['https://promo-club.invalid/go', 'http://internal.promo/admin'], resolvedIp: '10.0.1.8' },
    { code: 'f10Bait', url: 'https://event-gift.invalid/welcome', hops: ['https://event-gift.invalid/welcome'], resolvedIp: '203.0.113.9', baitLater: 'https://steal-fpt.invalid/login' },
  ];
  let l1Blocked = 0, l1Quarantine = 0, l1Pass = 0, purge451 = 0;
  const tL1 = performance.now();
  for (const s of samples) {
    let status = 'active', risk = 10, reason = 'OK';
    try {
      const u = new URL(s.url);
      if (u.protocol !== 'http:' &amp;&amp; u.protocol !== 'https:') { status = 'rejected_422'; risk = 100; reason = 'BAD_SCHEME'; }
      else if (u.username || u.password) { status = 'rejected_422'; risk = 95; reason = 'CREDENTIAL_SPOOF'; }
      else if (u.hostname === 'flk.vn' || u.hostname === '169.254.169.254') { status = 'rejected_422'; risk = 100; reason = 'SELF_OR_META'; }
      else if (BLOCKLIST.has(u.hostname)) { status = 'rejected_422'; risk = 100; reason = 'HASH_PREFIX_BLOCKLIST'; }
      else if (u.hostname.startsWith('xn--') || u.hostname === 'f1yerlink.vn') { status = 'quarantine'; risk = 65; reason = 'PUNYCODE_OR_TYPO'; }
    } catch { status = 'rejected_422'; risk = 100; reason = 'PARSE_ERR'; }
    insP.run(s.code, s.url, status, risk, reason);
    if (status === 'rejected_422') l1Blocked++;
    else if (status === 'quarantine') l1Quarantine++;
    else l1Pass++;
  }
  const msL1 = performance.now() - tL1;
  const isPrivateIp = (ip) =&gt; /^(10&#92;.|127&#92;.|169&#92;.254&#92;.|192&#92;.168&#92;.|172&#92;.(1[6-9]|2&#92;d|3[01])&#92;.)/.test(ip);
  for (const s of samples) {
    const cur = dbP.prepare('SELECT status FROM url_audit WHERE code = ?').get(s.code);
    if (cur.status === 'rejected_422') continue;
    if (isPrivateIp(s.resolvedIp)) { updP.run('blocked_451', 100, 'DNS_REBIND_SSRF(' + s.resolvedIp + ')', s.code); purge451++; continue; }
    const finalHost = new URL(s.hops[s.hops.length - 1]).hostname;
    if (BLOCKLIST.has(finalHost)) { updP.run('blocked_451', 100, 'REDIRECT_TO_BLOCKLIST', s.code); purge451++; }
  }
  let baitStatus = 'active';
  if (CFG.simulateBaitSwitch) {
    updP.run('blocked_451', 100, 'BAIT_AND_SWITCH_AT_T2H', 'f10Bait');
    purge451++;
    baitStatus = 'blocked_451';
  }
  dbP.close();
  function guardProdAction(env, targetZone) {
    if (env !== 'production' &amp;&amp; /prod|flk&#92;.vn/i.test(targetZone)) return 'BLOCKED_NON_PROD_TARGETING_PROD';
    return 'ALLOWED';
  }
  const sbCheck = guardProdAction('development', 'cloudflare-zone-flk.vn-prod');
  console.log('[4B] Phong thu Phishing 2 lop (10 URL, Lop 1=' + fmt(msL1, 2) + ' ms):');
  console.log('  Lop 1 (dong bo &lt;5ms) : chan 422=' + l1Blocked + ' | cach ly=' + l1Quarantine + ' | cho tao=' + l1Pass);
  console.log('  Lop 2 (t=0 &amp; t=2h)   : bat DNS Rebinding (10.0.1.8) + Punycode/Typo | f10Bait luc t=2h=' + baitStatus + ' | tong Active Purge 451=' + purge451 + ' | Sandbox=' + sbCheck);

  // 4C: Rate limit da chieu tao link (Wi-Fi NAT + while(true) dedup + Botnet eTLD+1 + Chi phi spam)
  const NAT_USERS = 60, NAIVE_IP_LIM = 20, AUTH_NAT_LIM = 120, DOM_LIM = CFG.domainVelocityLimit;
  const naiveFalseBlock = Math.max(0, NAT_USERS - NAIVE_IP_LIM);
  const multiDimFalseBlock = Math.max(0, NAT_USERS - AUTH_NAT_LIM);
  const seenUserUrl = new Set();
  let loopCreated = 0, loopDedup = 0;
  for (let i = 0; i &lt; 40; i++) {
    const k = 'sv01|https://fpt.edu.vn/form-k21';
    if (seenUserUrl.has(k)) loopDedup++; else { seenUserUrl.add(k); loopCreated++; }
  }
  let domCount = 0, botAllowed = 0, botBlockedDom = 0;
  for (let i = 0; i &lt; 120; i++) {
    if (domCount &lt; DOM_LIM) { domCount++; botAllowed++; }
    else botBlockedDom++;
  }
  const spamHr = 300_000;
  const spamPgDayGiB = (spamHr * 24 * 825) / (1024 ** 3);
  const spamBloomHrMiB = (spamHr * 9.585) / 8 / (1024 ** 2);
  const spamScanDayUsd = ((spamHr * 24) / 1000) * 0.25;
  console.log('[4C] Rate limit da chieu POST /v1/links (DOMAIN_VELOCITY_LIMIT=' + DOM_LIM + '):');
  console.log('  Wi-Fi NAT (60 SV)    : thuan IP chan oan ' + naiveFalseBlock + '/60 (' + fmt((naiveFalseBlock / NAT_USERS) * 100) + '%) vs da chieu ' + multiDimFalseBlock + '/60 (0.0%)');
  console.log('  Loi while(true) x40  : tao moi=' + loopCreated + ' | dedup tai su dung=' + loopDedup + ' (0 lan 429)');
  console.log('  Botnet 40 IP (120req): lot=' + botAllowed + '/120 | Target Domain Velocity (eTLD+1) chan=' + botBlockedDom + '/120');
  console.log('  Spam 300k/gio        : +' + fmt(spamPgDayGiB, 1) + ' GiB/ngay PG | +' + fmt(spamBloomHrMiB, 2) + ' MiB/gio Bloom | ~&#36;' + fmtInt(spamScanDayUsd) + '/ngay quet sau gia dinh');
}

console.log('=== FLYERLINK LAB 4 — LOI GIAI THAM KHAO (TONG HOP BAI 4.1 -&gt; 4.4) ===');
giaiCua1HopDongVa301();
giaiCua2SinhMaPhanTan();
giaiCua3DocNhanhVaHotKey();
giaiCua4ThongKeVaChongLamDung();
console.log('&#92;nKET LUAN: FlyerLink da qua du 4 cua Chuong 4 bang so do chay that tren Node.js + SQLite!');</code></pre>

<p>Output chạy thật lần chuẩn (đo trên máy soạn macOS arm64, Node v26.8.1 — một lần chạy; số mili-giây sẽ dao động theo CPU/SSD máy bạn):</p>
<div class="out">=== FLYERLINK LAB 4 — LOI GIAI THAM KHAO (TONG HOP BAI 4.1 -&gt; 4.4) ===

=== CUA 1 (BAI 4.1): UOC LUONG 120:1, HOP DONG 2 BANG &amp; 301 VS 302 ===
[1A] Uoc luong FlyerLink (50,000,000 link/thang, 120:1, dinh 10x, gia dinh 5 click/link/ngay):
  Ghi TB/dinh       : 19.3 / 192.9 req/s | Doc TB/dinh: 2,314.8 / 23,148.1 req/s
  Luu tru 5 nam     : 3,000,000,000 dong -&gt; 2.25 TiB/ban sao (4.50 TiB voi RF=2)
  RAM Redis 80/20   : 8,000,000 hot key -&gt; 2.38 GiB thuan (&gt;= 3.34 GiB cap phat)
  Miss xuong PG Rep : hit 80% -&gt; 4,629.6 req/s dinh | hit 95% -&gt; 1,157.4 req/s dinh
  Egress 302 (450B) : 83.33 Mbps dinh | 2.70 TB/thang (thap phan)
[1B] Hop dong SQLite 2 khong gian ten (links case-sensitive vs custom_aliases case-insensitive):
  Idempotency       : lan1=201 | retry=201(replayed=true) | sai payload=422(IDEMPOTENCY_PAYLOAD_MISMATCH)
  Namespace &amp; Alias : trung hoa/thuong=409(ALIAS_TAKEN) | reserved=422 | Base58 k7M9pQ2 &amp; k7m9pq2=201/201
  If-Match &amp; Expiry : patchA=200(v2) | patchB cu=412 | truoc/sau han=302/410 | chiem QR=409(ALIAS_IN_COOLDOWN)
[1C] Mo phong 40,000 click (doi dich tai #16,000, 18k trinh duyet, 25% proxy chia se):
  301 mac dinh (TTL 24h mo phong) : ve Origin 12,340 | mat 69.2% click | dinh URL cu 68.6% (16,457)
  302 + Cache-Control: no-store   : ve Origin 40,000 | mat 0.0% click | dinh URL cu 0.0% (0)
  302 + public, max-age=60        : ve Origin 36,882 | mat 7.8% click | dinh URL cu 0.1% (15)

=== CUA 2 (BAI 4.2): CAP DAI ID, BAM + ON CONFLICT &amp; FEISTEL 42-BIT BASE58 ===
[2A] SQLite 6 server phat 60,000 ID (BLOCK_SIZE=1000, nap goi dau 80%, 2 server crash):
  Cap 1-by-1        : 60,000 SQL | 126.6 ms
  Cap dai ID + 80%  : 66 SQL (909.1x it SQL, nhanh 29.2x) | trung=0 | prefetch=58 | bo phi=500 ID (2.26e-8% cua 58^7)
[2B] Ap tai trung ma (62^3 = 238,328, chen 3,000 ma, MAX_RETRIES=8):
  10% day : ON CONFLICT 3,355 SQL vs SELECT-&gt;INS 6,355 (tiet kiem 47.2%) | vuot tran=0
  50% day : ON CONFLICT 6,103 SQL vs SELECT-&gt;INS 9,094 (tiet kiem 32.9%) | vuot tran=9
  80% day : ON CONFLICT 12,501 SQL vs SELECT-&gt;INS 14,992 (tiet kiem 16.6%) | vuot tran=509 (17.0%)
  Loi bam gop trung : CLB A &amp; Phong Dao tao cung URL -&gt; cung ma /auT57wY (tron lan thong ke &amp; quyen xoa!)
[2C] Chong doan ma — Base62 tran vs Feistel 42-bit + Cycle-Walking Base58 (bo 0/O/I/l):
  Base62 tran lo 0% sai so : id 1,800,000 -&gt; /7YGG | id +24,600 -&gt; /7ef2 (quet +1/-1 ra ngay link ben canh)
  Feistel 42b + Base58     : 1800000 -&gt; /iaaUVDh | +1 -&gt; /M3aJ72k | +24,600 -&gt; /uEhuG6n
  Kiem chung 50,000 ID      : duy nhat=50,000/50,000 (trung=0) | dao nguoc=5000/5000 | walk TB=1.99 | ~66,614 ma/s

=== CUA 3 (BAI 4.3): EDGE SLO, HOT KEY CRC16 + KILL-SWITCH 451 &amp; BLOOM FILTER ===
[3A] Mo hinh do tre gia dinh 4 khu vuc (20,000 req, SLO: p95 &lt; 25ms &amp; p99 &lt; 60ms):
  Origin SG + PG               : p50 52.5 | p95 229.6 | p99 230.7 ms -&gt; SLO KHONG
  Origin SG + Redis L2         : p50 40.9 | p95 218.1 | p99 229.1 ms -&gt; SLO KHONG
  Edge Worker (await click!)   : p50 37.3 | p95 40.8 | p99 41.7 ms -&gt; SLO KHONG
  Edge (waitUntil + PoP Cache) : p50 15.4 | p95 19.8 | p99 29.7 ms -&gt; SLO DAT
[3B] Hot Key CRC16 (link:jobfair-hcm-26 -&gt; slot 15159 -&gt; Manh #5/6, peak=100,000, hot=80%):
  Redis Cluster thuan    : 83,333 ops/s (104.2% tran 80k) [CHAY MANH!]
  Key Salting x6         : rai 4/6 manh | dinh 30,000 ops/s (37.5%)
  L1 RAM (6 node, 5s SF) : hotKey-&gt;Redis 1.2 ops/s | manh dinh 3,335 ops/s (4.2%)
  Edge 12 PoP (TTL 30s)  : Origin hotKey 0.40 req/s | moi PoP ~6,667 req/s
  Kill-Switch 451 (30s)  : Cho TTL=100.0% | Chi DEL L2=41.5% | Active Purge (Cache API)=1.7% (0.5s)
[3C] Bot quet 404 (8k link song, LRU=1,500, Bloom FPR=1% -&gt; 9.4 KB, k=7, sai am=0):
  Negative CHUNG LRU   : GoodHit 37.5% | DB(that)=9,297 | DB(rac)=25,119 | Evict=32,916 (69.8 ms)
  3 lop (Syntax+BF+Neg): GoodHit 77.2% | DB(that)=3,396 | DB(rac)=209 | Syntax=3,751 | BF=21,159 (11.7 ms)
  RAM Bloom 5 nam      : 3,000,000,000 link @ 1% FPR = 3.35 GiB (&gt; 128 MB Cloudflare Worker -&gt; dat o Origin/RedisBloom!)

=== CUA 4 (BAI 4.4): CLICKHOUSE PIPELINE, PHISHING 2 LOP &amp; RATE LIMIT DA CHIEU ===
[4A] Thong ke click (6 ti click/thang -&gt; ClickHouse):
  Uoc luong 1 nam   : PG OLTP ~39.81 TiB vs ClickHouse (8x nen, TTL 90d) ~0.65 TiB | gom lo 10k -&gt; 2.3 INSERT/s
  SQLite WAL 6k ev  : ghi le 62.6 ms vs gom lo 1,500 (9.7 ms, nhanh 6.4x) | bot=1,323, trung=216, that=4,461
  200 query chart   : quet tho 53.3 ms (bao ao 3,323) vs rollup 0.6 ms (nhanh 92.9x, dung 2,471)
[4B] Phong thu Phishing 2 lop (10 URL, Lop 1=0.08 ms):
  Lop 1 (dong bo &lt;5ms) : chan 422=5 | cach ly=2 | cho tao=3
  Lop 2 (t=0 &amp; t=2h)   : bat DNS Rebinding (10.0.1.8) + Punycode/Typo | f10Bait luc t=2h=blocked_451 | tong Active Purge 451=4 | Sandbox=BLOCKED_NON_PROD_TARGETING_PROD
[4C] Rate limit da chieu POST /v1/links (DOMAIN_VELOCITY_LIMIT=12):
  Wi-Fi NAT (60 SV)    : thuan IP chan oan 40/60 (66.7%) vs da chieu 0/60 (0.0%)
  Loi while(true) x40  : tao moi=1 | dedup tai su dung=39 (0 lan 429)
  Botnet 40 IP (120req): lot=12/120 | Target Domain Velocity (eTLD+1) chan=108/120
  Spam 300k/gio        : +5.5 GiB/ngay PG | +0.34 MiB/gio Bloom | ~$1,800/ngay quet sau gia dinh

KET LUAN: FlyerLink da qua du 4 cua Chuong 4 bang so do chay that tren Node.js + SQLite!</div>

<p>Giờ hãy đẩy đúng tệp lời giải tham khảo đó qua <strong>kịch bản stress 5 chiều</strong> (tăng 3× số link tạo = <code>150M/tháng</code>, lưu lượng link nóng lên <code>90%</code>, siết Bloom FPR xuống <code>0,1%</code>, hạ <code>DOMAIN_VELOCITY_LIMIT=5</code>, và tắt Bait-and-Switch để kiểm nhánh đối chứng):</p>

<pre><code class="language-bash">WRITES_PER_MONTH=150000000 HOT_SHARE=0.90 BLOOM_FPR=0.001 DOMAIN_VELOCITY_LIMIT=5 SIMULATE_BAIT_SWITCH=0 node chay/sysd-4-5-lab/02-loi-giai-tham-khao.mjs</code></pre>

<div class="out">[1A] Uoc luong FlyerLink (150,000,000 link/thang, 120:1, dinh 10x, gia dinh 5 click/link/ngay):
  Ghi TB/dinh       : 57.9 / 578.7 req/s | Doc TB/dinh: 6,944.4 / 69,444.4 req/s
  Luu tru 5 nam     : 9,000,000,000 dong -&gt; 6.75 TiB/ban sao (13.51 TiB voi RF=2)
  RAM Redis 80/20   : 24,000,000 hot key -&gt; 7.15 GiB thuan (&gt;= 10.01 GiB cap phat)
  Miss xuong PG Rep : hit 80% -&gt; 13,888.9 req/s dinh | hit 95% -&gt; 3,472.2 req/s dinh
  Egress 302 (450B) : 250.00 Mbps dinh | 8.10 TB/thang (thap phan)
…
[3B] Hot Key CRC16 (link:jobfair-hcm-26 -&gt; slot 15159 -&gt; Manh #5/6, peak=100,000, hot=90%):
  Redis Cluster thuan    : 91,667 ops/s (114.6% tran 80k) [CHAY MANH!]
  Key Salting x6         : rai 4/6 manh | dinh 31,667 ops/s (39.6%)
  L1 RAM (6 node, 5s SF) : hotKey-&gt;Redis 1.2 ops/s | manh dinh 1,668 ops/s (2.1%)
…
[3C] Bot quet 404 (8k link song, LRU=1,500, Bloom FPR=0.1% -&gt; 14.0 KB, k=10, sai am=0):
  3 lop (Syntax+BF+Neg): GoodHit 77.2% | DB(that)=3,396 | DB(rac)=16 | Syntax=3,751 | BF=21,352 (13.0 ms)
  RAM Bloom 5 nam      : 9,000,000,000 link @ 0.1% FPR = 15.06 GiB (&gt; 128 MB Cloudflare Worker -&gt; dat o Origin/RedisBloom!)
…
[4A] Thong ke click (18 ti click/thang -&gt; ClickHouse):
  Uoc luong 1 nam   : PG OLTP ~119.44 TiB vs ClickHouse (8x nen, TTL 90d) ~1.94 TiB | gom lo 10k -&gt; 6.9 INSERT/s
…
  Lop 2 (t=0 &amp; t=2h)   : bat DNS Rebinding (10.0.1.8) + Punycode/Typo | f10Bait luc t=2h=active | tong Active Purge 451=3 | Sandbox=BLOCKED_NON_PROD_TARGETING_PROD
  Botnet 40 IP (120req): lot=5/120 | Target Domain Velocity (eTLD+1) chan=115/120</div>

<p><strong>Đọc nhanh 4 cú lật quyết định giữa kịch bản chuẩn và kịch bản stress:</strong></p>
<ul>
  <li><strong>Cú lật quy mô Cửa 1 &amp; 4:</strong> Nhân 3 lượt tạo lên <code>150M/tháng</code> đẩy đĩa 5 năm lên <code>13,51 TiB</code> (<code>RF=2</code>), RAM Redis nóng vượt <code>10 GiB</code>, và tải trượt cache xuống PG ở mức trúng <code>80%</code> nhảy lên <code>13.888,9 req/s</code> — buộc phải có bản sao đọc (read replica) + giữ hit rate <code>&ge;95%</code> — trong khi ClickHouse giữ thô 90 ngày chỉ tốn <code>~1,94 TiB</code> so với mức bất khả thi <code>~119,44 TiB</code> trên PG OLTP.</li>
  <li><strong>Độ lì của Cửa 2:</strong> Cấp dải ID giữ nguyên <code>66</code> câu SQL (ít hơn <code>909,1×</code> so với 1-by-1) với <code>0</code> trùng, còn Feistel 42-bit Base58 chạy <code>~66k mã/giây</code> trên 1 nhân CPU — cao hơn gấp <code>100×</code> đỉnh ghi <code>578,7 req/s</code> lúc stress.</li>
  <li><strong>Đánh đổi Hot Key &amp; Bloom ở Cửa 3:</strong> Khi tỉ lệ link nóng lên <code>90%</code>, cụm Redis thuần cháy tới <code>114,6%</code> trên mảnh <code>#5</code> còn L1 RAM ghìm về <code>2,1%</code>; siết Bloom FPR từ <code>1%</code> xuống <code>0,1%</code> hạ số truy vấn rác xuống DB từ <code>209</code> còn đúng <code>16</code>, đổi lại RAM Bloom 5 năm phình lên <code>15,06 GiB</code> (chốt chắc Bloom phải đặt ở Origin/RedisBloom, không bao giờ nằm trong Cloudflare Worker 128 MB).</li>
  <li><strong>Kiểm soát an toàn Cửa 4:</strong> Hạ <code>DOMAIN_VELOCITY_LIMIT</code> từ <code>12</code> xuống <code>5</code> siết số link botnet lọt từ <code>12/120</code> còn <code>5/120</code> (chặn <code>115/120</code>), còn đặt <code>SIMULATE_BAIT_SWITCH=0</code> kiểm chứng đúng nhánh sạch (<code>f10Bait=active</code>, <code>3</code> lệnh purge thay vì <code>4</code>).</li>
</ul>

<h3>🚀 Thử thách thêm (cho người muốn đi sâu hơn)</h3>
<ul>
  <li><strong>Thử thách 1 — Lọc từ nhạy cảm không cần đồng bộ giữa các server:</strong> Thêm một danh sách chuỗi cấm 4 chữ cái vào hàm <code>encodeIdBase58()</code> trong <code>02-loi-giai-tham-khao.mjs</code>. Hễ mã sau khi xáo dính từ nhạy cảm, chỉ cần bỏ qua sang <code>id + 1</code> ngay trong dải ID đang thuê cục bộ — đo xem trên <code>50.000</code> mã có bao nhiêu mã bị bỏ qua mà không tốn thêm một câu SQL nào.</li>
  <li><strong>Thử thách 2 — Chống phá cache bằng Query-String Cache Busting:</strong> Mở rộng mô phỏng Edge ở Cửa 3 để kẻ xấu bắn <code>GET /jobfair?r=1</code>, <code>?r=2</code>, … <code>?r=50000</code>. Đo xem khoá cache ngây thơ (lấy nguyên URL cả query string) đánh tụt tỉ lệ trúng Edge về <code>0%</code> ra sao, rồi loại các tham số lạ khỏi khoá cache (chỉ giữ tham số UTM đưa vào log click bất đồng bộ) để thấy hit rate bật lại.</li>
  <li><strong>Thử thách 3 — Chạy thật Redis Streams &amp; Pipeline rate limit trên máy cá nhân:</strong> Bên ngoài môi trường sandbox, bật một <code>redis-server</code> tạm bằng <code>cong-cu/redis-tam.mjs</code> (chọn cổng trong dải <code>18700–18749</code>) rồi chạy thử pipeline rate limit đa chiều bằng <code>ioredis</code> 5 và luồng <code>XADD</code> thống kê click của <a href="/courses/system-design/learn?lessonSlug=sysd-4-4-thong-ke-chong-lam-dung">Bài 4.4</a> trực tiếp trên Redis 8 thật.</li>
</ul>

<h3>🛠 Mốc dự án 4: Hồ sơ Hệ thống Link/QR Đọc Cao &amp; Chống Lạm Dụng + ADR-005 cho đề tài của bạn</h3>
<p>Hãy mở rộng tiếp kho Git <code>my-system-design-portfolio/</code> bạn đã gắn tag <code>milestone-3</code> ở <a href="/courses/system-design/learn?lessonSlug=sysd-3-6-lab">Lab 3</a> bằng cách áp trọn khuôn thiết kế Chương 4 — <strong>yêu cầu → con số → hợp đồng 2 không gian tên → mã khó đoán → đọc nhanh nhiều tầng → thống kê bất đồng bộ &amp; chống lạm dụng</strong> — vào phân hệ link chia sẻ, mã QR, mã mời hoặc chuyển hướng đọc nhiều của <strong>đúng đề tài bạn đã đăng ký ở <a href="/courses/system-design/learn?lessonSlug=sysd-0-8-bat-dau-tai-day">Bài 0.8</a></strong>:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · docs/04-url-shortener-and-links.md</span><span class="lz-v">Tài liệu thiết kế Chương 4 hoàn chỉnh cho phân hệ link/QR của đề tài: ước lượng tỉ lệ đọc/ghi &amp; 5 năm, lược đồ 2 bảng (mã ngẫu nhiên vs alias + bia mộ 90 ngày), quyết định 301/302, sinh mã nhiều server, cache Edge/L1/L2 + nút ngắt <code>451</code>, đường ống thống kê bất đồng bộ và chống lạm dụng 2 lớp.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · prototypes/04-chapter4-shortener.mjs</span><span class="lz-v">Script Node.js + SQLite + Crypto chạy thật lắp đúng sản lượng link/QR, bộ sinh Feistel/Base58, Bloom Filter và biến môi trường stress của đề tài bạn.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · prototypes/04-chapter4-shortener.txt</span><span class="lz-v">Output terminal chạy thật nguyên văn cho cả quy mô hiện tại lẫn kịch bản stress 3×–10×.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · docs/12-adrs/005-shareable-links-redirect-analytics-anti-abuse.md</span><span class="lz-v">ADR 1 trang chốt lý do chọn <code>302</code> thay <code>301</code>, cấp dải + Feistel Base58 vs CSPRNG, Bloom ở Origin thay vì Edge, và rate limit đa chiều — kèm ngưỡng con số để xem xét lại.</span></div>
</div>

<p><strong>Mốc dự án 4 nghĩa là gì với từng đề tài bạn đã đăng ký:</strong></p>
<table>
  <thead>
    <tr><th>Đề tài đăng ký (từ Bài 0.8)</th><th>Phân hệ link / QR đọc cao (4.1–4.2)</th><th>Đọc nhanh &amp; bảo vệ link nóng (4.3)</th><th>Thống kê &amp; chống lạm dụng (4.4)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. LabFlow AI ở quy mô lớn (Mặc định)</strong></td><td>Mã QR dán trên thiết bị &amp; cửa phòng lab (<code>go.labflow.edu.vn/{code}</code>), Base58 7 ký tự (bỏ <code>0/O/I/l</code>), <code>custom_aliases</code> theo trường + bia mộ 90 ngày</td><td>L1 RAM + Redis L2 gánh đỉnh quét QR check-in đầu giờ; cổng cú pháp Base58 + Bloom Filter chặn quét QR rác; nút ngắt khẩn <code>451</code></td><td>Thống kê lượt quét QR bất đồng bộ (bản đồ nhiệt dùng phòng qua ClickHouse rollup); chặn URL tài liệu độc hại đính kèm bài lab; rate limit thân thiện Wi-Fi NAT trường</td></tr>
    <tr><td><strong>2. Học trực tuyến &amp; cộng đồng sinh viên</strong></td><td>Link giới thiệu (referral), xem thử khoá học &amp; xác thực chứng chỉ (<code>302 + no-store</code> để đếm hoa hồng và sửa đích chính xác)</td><td>Edge Worker cho chiến dịch khuyến mãi lan truyền; tách Negative LRU để bot quét mã chứng chỉ không đẩy khoá học nóng khỏi cache</td><td>Phễu click → ghi danh bất đồng bộ (gom lô + lọc bot); quét phishing 2 lớp cho link tài liệu học viên chia sẻ + trần <code>eTLD+1</code></td></tr>
    <tr><td><strong>3. Đặt vé sự kiện &amp; đặt lịch phòng khám</strong></td><td>Mã QR trên poster sự kiện &amp; link check-in nhanh dùng cấp dải ID + Feistel 42-bit Base58 (không lộ doanh số vé tuần tự!)</td><td>Edge + L1 RAM hấp thụ cú sốc quét poster mở bán (<code>80%+</code> vào 1 show chính); Active Purge ngược chiều khi đổi địa điểm hoặc huỷ show</td><td>Thống kê nguồn quét poster bất đồng bộ; chống link lừa đảo từ ban tổ chức bên ngoài; rate limit đa chiều bảo vệ Wi-Fi khu sự kiện</td></tr>
    <tr><td><strong>4. Đặt đồ ăn &amp; giữ bàn nhà hàng</strong></td><td>Mã QR menu đặt trên bàn &amp; link mời đặt đơn nhóm có <code>If-Match</code> đổi menu tức thì và bia mộ khoá nguội (chống chiếm mã QR dán trên bàn)</td><td>Cache Edge/L1 cho quán lớn giờ cao điểm trưa; cú pháp Base58 + Negative LRU tách vùng chắn truy vấn mã mời đã hết hạn</td><td>Phễu quét QR menu bất đồng bộ (lọc bot crawler); kiểm an toàn 2 lớp cho link khuyến mãi quán đăng; dedup chống spam mã mời</td></tr>
    <tr><td><strong>5. Rút gọn link &amp; chia sẻ tệp nhiều người dùng</strong></td><td>Trọn lõi FlyerLink/LinkScale: ước lượng 120:1, lược đồ 2 bảng, <code>Idempotency-Key</code>, <code>302</code>, cấp dải ID + Feistel 42-bit Base58</td><td>Kiến trúc đọc 4 tầng L0 Edge → L1 → L2 → L3, hạ nhiệt mảnh nóng CRC16, Active Purge <code>451</code> ngược chiều, Bloom Filter ở Origin</td><td>ClickHouse TTL 90 ngày + rollup theo giờ, phòng thủ phishing 2 lớp + DNS rebinding + Bait-and-Switch <code>t=2h</code>, rate limit <code>eTLD+1</code> + Sandbox Guard</td></tr>
    <tr><td><strong>6. Đề tài tự chọn (vd SWP391)</strong></td><td>Liệt kê mọi đường link rút gọn, tem QR hay mã mời công khai trong đề tài; tính tỉ lệ đọc/ghi, tách 2 bảng, giữ bia mộ &amp; dùng Base58 khó đoán</td><td>Bảo vệ đường tra cứu nóng bằng L1+L2 (hoặc Edge), viết rõ trình tự purge khẩn cấp và tách Negative LRU khỏi link sống</td><td>Tách đếm lượt xem/quét sang đường ống bất đồng bộ gom lô và bảo vệ API tạo link/mã mời trước Wi-Fi NAT, vòng retry lỗi và botnet</td></tr>
  </tbody>
</table>

<p>Thêm các tệp Mốc 4 ngay cạnh hồ sơ <code>milestone-0</code> tới <code>milestone-3</code> trong <code>my-system-design-portfolio/</code> <em>(cây thư mục minh hoạ — không chạy bằng Node; tự điền số liệu đề tài của bạn, không chép số FlyerLink)</em>:</p>

<pre><code class="language-text">my-system-design-portfolio/
  README.md                                                      # Cap nhat bang moc du an: danh dau xong Milestone 4
  docs/
    00-overview.md                                               # Tu Moc 0
    01-capacity-cost-slo.md                                      # Tu Moc 1
    02-scaling-evolution.md                                      # Tu Moc 2
    03-building-blocks.md                                        # Tu Moc 3
    04-url-shortener-and-links.md                                # MOI: Uoc luong, luoc do 2 bang, sinh ma, Edge/HotKey, analytics &amp; anti-abuse
    12-adrs/
      001-stage1-single-vps-r2.md                                # Tu Moc 0
      002-chapter1-slo-cost-budget.md                            # Tu Moc 1
      003-scaling-stage-no-premature-sharding.md                 # Tu Moc 2
      004-building-blocks-db-cache-queue-storage-id.md           # Tu Moc 3
      005-shareable-links-redirect-analytics-anti-abuse.md       # MOI: 302 vs 301, Feistel Base58, Purge 451 nguoc, ClickHouse &amp; NAT rate limit
  prototypes/
    00-chapter0-audit.mjs                                        # Tu Moc 0
    01-chapter1-audit.mjs                                        # Tu Moc 1
    02-chapter2-evolution.mjs                                    # Tu Moc 2
    03-chapter3-blocks.mjs                                       # Tu Moc 3
    04-chapter4-shortener.mjs                                    # MOI: Script kiem chung Chuong 4 chay that cho de tai
    04-chapter4-shortener.txt                                    # MOI: Output that (quy mo chuan + kich ban stress)</code></pre>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Định cỡ &amp; khoá hợp đồng (4.1)</div><div class="lz-nsub">Lập bảng ước lượng đọc/ghi, tách bảng mã ngẫu nhiên và alias, gắn <code>Idempotency-Key</code>, <code>If-Match</code>, bia mộ 90 ngày và <code>302</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Chốt sinh mã khó đoán (4.2)</div><div class="lz-nsub">Chọn CSPRNG+Base58 (1 VPS) hoặc Cấp dải + Feistel 42-bit Base58 (nhiều server) và giải thích vì sao loại bỏ gộp trùng <code>SHA-256(url)</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Đường đọc &amp; Purge 451 (4.3)</div><div class="lz-nsub">Đối chiếu độ trễ L0/L1/L2/L3 với SLO, thiết kế Active Purge <code>451</code> ngược chiều và tách Negative LRU sau cú pháp + Bloom.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Thống kê, an toàn &amp; tag <code>milestone-4</code></div><div class="lz-nsub">Gắn pipeline gom lô bất đồng bộ, phishing 2 lớp + Sandbox Guard, rate limit thân thiện NAT, commit <code>ADR-005</code> + script rồi chạy <code>git tag milestone-4</code>.</div></div></div>
</div>

<div class="callout ok"><p><strong>🎯 Đạt khi (Mốc dự án 4):</strong></p>
<ul>
  <li>Kho dự án có đủ <code>docs/04-url-shortener-and-links.md</code>, <code>docs/12-adrs/005-shareable-links-redirect-analytics-anti-abuse.md</code> và <code>prototypes/04-chapter4-shortener.mjs</code> + <code>.txt</code>.</li>
  <li>Script chạy trơn tru trên Node 22.13+ (hoặc thêm <code>--experimental-sqlite</code> với 22.5–22.12) và in ra số đo thật cho cả 4 cửa ở quy mô hiện tại lẫn kịch bản stress.</li>
  <li><code>ADR-005</code> ghi rõ các phương án đã <em>loại bỏ</em> (mặc định <code>301</code>, xoá cứng alias, Base62 trần, Negative LRU dùng chung, gọi <code>fetch</code> đồng bộ trong API, rate limit thuần IP) kèm ngưỡng con số để xem xét lại, và đã tạo <code>git tag milestone-4</code>.</li>
</ul></div>

<h3>Ở công ty làm thế nào</h3>
<p>Ở các đội backend vận hành link rút gọn hay hệ QR thực tế (từ một VPS Express + PostgreSQL + Redis như <code>cuongthai.com</code> tới dịch vụ toàn cầu), kỹ sư không bao giờ bật cả 4 tầng đồ sộ ngay Ngày 1: họ đặt sẵn <strong>bộ móng Ngày 1</strong> gần như miễn phí nhưng giúp tránh mọi ca di chuyển đau đớn về sau — <code>302 + no-store</code>, lược đồ 2 bảng có bia mộ, mã Base58 bỏ <code>0/O/I/l</code>, hàng đợi đếm click bất đồng bộ và Sandbox Guard bắt buộc — rồi chỉ bật Edge Worker đa vùng, cụm L1+L2 Redis Cluster, cụm ClickHouse hay bộ quét trình duyệt headless khi biểu đồ production thật chạm ngưỡng đã ghi trong ADR. Họ cũng diễn tập nút ngắt <code>451</code> trên staging trước khi mở bán, tách riêng đồ thị <code>Positive Hit</code> với <code>404 Ratio</code> trên Grafana, và chạy smoke-test cho route chuyển hướng ngay sau mỗi lần deploy. Bạn sẽ đi sâu hơn vào kho dữ liệu cột và phòng thủ DDoS/đo tải khi các khoá <em>Data Engineering</em>, <em>DDoS Protection</em> và <em>Performance &amp; Load Testing</em> mở đầy đủ. Ngay bây giờ, hãy chốt chắc Chương 4 qua <a href="/courses/system-design/learn?lessonSlug=sysd-4-6-quiz">Bài 4.6 — Kiểm tra Chương 4</a>, rồi bước tiếp sang <a href="/courses/system-design/learn?lessonSlug=sysd-5-1-thuat-toan">Chương 5 — Case study Rate Limiter phân tán</a> (và theo dõi tiến độ trên <a href="/roadmap/system-design">Lộ trình System Design</a> hoặc <a href="/roadmap/backend">Lộ trình Backend</a>).</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Thực tập / Fresher] "Vì sao hệ rút gọn link trả <code>302</code> thay vì <code>301</code>, và vì sao không xoá cứng alias hết hạn ngay lập tức?"</strong> — <em>Trả lời mẫu:</em> Theo RFC 9110/9111, trình duyệt và proxy chung tự cache <code>301</code> theo suy đoán — trong mô phỏng 40.000 click, <code>301</code> làm Origin mất <code>69,2%</code> lượt bấm và đẩy <code>68,6%</code> click sau khi sửa đích sang URL cũ. Mặc định <code>302 + no-store</code> giữ đủ <code>100%</code> số liệu và sửa đích tức thì. Giữ bia mộ khoá nguội 90 ngày chặn kẻ xấu đăng ký lại bí danh vẫn đang in trên tờ rơi QR ngoài trường. <em>Câu hỏi đào sâu "vì sao":</em> "Khi nào <em>lại</em> chọn <code>302 + public, max-age=60</code>?" (Khi cần giảm ~8% tải Origin trong đợt tăng đột biến mà chấp nhận cửa sổ dữ liệu cũ rất nhỏ ~0,1%.) <em>Lỗi hay gặp:</em> Nói "301 luôn tốt hơn cho SEO" mà quên yêu cầu đếm click và sửa đích.</li>
  <li><strong>[Junior / 1–2 năm] "Làm sao 6 server không trạng thái cùng sinh mã 7 ký tự không trùng, không làm nghẽn DB và không lộ sản lượng?"</strong> — <em>Trả lời mẫu:</em> Thuê nguyên tử từng khối <code>1.000–10.000</code> ID từ PostgreSQL kết hợp nạp gối đầu ở mốc <code>80%</code> (giảm <code>60.000</code> câu SQL còn <code>66</code> — ít hơn <code>909×</code> — 2 server crash chỉ bỏ phí <code>2,26e-8%</code> của <code>58^7</code>), rồi xáo mỗi ID cục bộ qua mạng Feistel 42-bit bí mật + Cycle-Walking sang Base58 7 ký tự (bỏ <code>0/O/I/l</code>). Đã kiểm chứng <code>50.000/50.000</code> duy nhất và đạt <code>~66k mã/giây</code> trên 1 nhân CPU. <em>Câu hỏi đào sâu "vì sao":</em> "Mã Feistel Base58 có bảo vệ được link tài liệu mật mà không cần đăng nhập không?" (Tuyệt đối không — 7 ký tự Base58 chỉ có ~41 bit entropy và dễ lộ qua chat/Referer; tài nguyên mật luôn phải kiểm quyền phía server.) <em>Lỗi hay gặp:</em> Đề xuất băm <code>SHA-256(url)</code> gộp trùng, làm trộn lẫn thống kê và quyền xoá của hai tổ chức khác nhau.</li>
  <li><strong>[Mid / 2–3 năm] "Một con bot dò 25.000 mã 404 ngẫu nhiên đúng lúc 1 link lan truyền chiếm 80% lưu lượng — rồi phát hiện đúng link nóng đó là lừa đảo. Bạn xử lý thế nào?"</strong> — <em>Trả lời mẫu:</em> Thứ nhất, L1 RAM (TTL ngắn + Single-Flight) + Edge PoP Cache API hấp thụ link nóng <code>80%</code> kéo mảnh Redis Cluster <code>#5</code> từ <code>104,2%</code> xuống <code>4,2%</code>. Thứ hai, cổng cú pháp Base58 + Bloom Filter ở Origin (<code>0</code> sai âm, chặn <code>99,2%</code> rác trong đợt dò 25.000 mã) + Negative LRU <em>tách riêng</em> ngăn 404 đẩy link sống khỏi cache (giữ <code>GoodHit 77,2%</code> thay vì sập về <code>37,5%</code>). Thứ ba, vì L0 đọc từ PoP Cache API (không đọc KV), chạy Active Purge <code>451</code> theo chiều ngược (<code>L3 DB → L2 bia mộ Redis → L1 vô hiệu hoá → L0 Edge Purge Cache API</code>) kéo tỉ lệ nạn nhân từ <code>100%</code> xuống <code>1,7%</code> trong mức giả định <code>~0,5 s</code>. <em>Câu hỏi đào sâu "vì sao":</em> "Sao không đặt Bloom Filter ngay trong Cloudflare Worker?" (Ở <code>3</code> tỉ link và <code>1%</code> FPR, Bloom tốn <code>3,35 GiB</code> RAM — không thể nhét vào isolate <code>128 MB</code> của Worker.) <em>Lỗi hay gặp:</em> Chỉ <code>DEL</code> Redis L2, hoặc đọc chuyển hướng từ Edge KV rồi tưởng xoá khoá KV sẽ sạch trong <code>0,5 s</code> (KV vẫn có thể trả bản cũ suốt <code>&ge;60 s</code>).</li>
  <li><strong>[Senior / 3+ năm] "Vì sao trần <code>20 req/phút/IP</code> hỏng ngay trong trường đại học, và làm sao bắt phishing Bait-and-Switch mà không làm chậm API tạo link?"</strong> — <em>Trả lời mẫu:</em> Trong giảng đường, 60 sinh viên dùng chung 1 IP Wi-Fi NAT nên chặn thuần IP chặn oan <code>66,7%</code> (<code>40/60</code>) người thật trong khi botnet 40 IP mỗi IP tạo 3 link lọt sạch. Giải bằng rate limit đa chiều: dedup URL theo user <em>trước</em> khi trừ hạn mức (hấp thụ vòng <code>while(true)</code>), nới trần IP NAT cho tài khoản đăng nhập, ramp-up tài khoản mới, và Target Domain Velocity theo <code>eTLD+1</code> (chặn <code>108/120</code> link botnet). Về phishing, giữ Lớp 1 đồng bộ <code>&lt; 5 ms</code> (cú pháp, blocklist, chặn metadata/tự vòng), đẩy bước theo chuỗi redirect + kiểm IP DNS nội bộ sang worker hộp cát cô lập mạng (tránh SSRF và 524), và kích hoạt tái quét bất đồng bộ khi click tăng vọt để bắt Bait-and-Switch lúc <code>t=2h</code>. <em>Câu hỏi đào sâu "vì sao":</em> "Rủi ro bị lợi dụng của Target Domain Velocity <code>eTLD+1</code> là gì?" (Đối thủ có thể cố tình bơm link tới miền nạn nhân để kích trần khoá oan — giảm nhẹ bằng trọng số tài khoản tin cậy, danh sách miền đã xác minh và duyệt thủ công.) <em>Lỗi hay gặp:</em> Gọi <code>fetch(longUrl)</code> trực tiếp bên trong container API Express.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
  <li>Chạy script khởi đầu đầy lỗi <code>node chay/sysd-4-5-lab/01-khung-bat-dau.mjs</code> và ghi lại đủ 4 điểm mù Chương 4 trong các dòng JSON kết luận.</li>
  <li>Sao chép sang tệp làm việc riêng, tự sửa cả 4 hàm <code>TODO</code> theo gợi ý 3 bậc rồi đối chiếu từng bất biến với <code>node chay/sysd-4-5-lab/02-loi-giai-tham-khao.mjs</code>.</li>
  <li>Chạy kịch bản stress 5 chiều: <code>WRITES_PER_MONTH=150000000 HOT_SHARE=0.90 BLOOM_FPR=0.001 DOMAIN_VELOCITY_LIMIT=5 SIMULATE_BAIT_SWITCH=0 node chay/sysd-4-5-lab/02-loi-giai-tham-khao.mjs</code> và kiểm chứng cả 5 cú lật (đĩa 5 năm RF=2 lên <code>13,51 TiB</code>, mảnh <code>#5</code> chạm <code>114,6%</code> rồi L1 kéo về <code>2,1%</code>, Bloom cắt DB rác xuống còn <code>16</code> trong khi RAM 5 năm phình <code>15,06 GiB</code>, ClickHouse giữ <code>~1,94 TiB</code> so với PG <code>~119,44 TiB</code>, <code>f10Bait</code> giữ <code>active</code>, và botnet bị chặn <code>115/120</code>).</li>
  <li>Chuyển thể script thành <code>my-system-design-portfolio/prototypes/04-chapter4-shortener.mjs</code> cho đề tài của bạn, lưu <code>04-chapter4-shortener.txt</code>, hoàn thiện <code>docs/04-url-shortener-and-links.md</code> + <code>ADR-005</code> và chạy <code>git tag milestone-4</code>.</li>
</ol><p><strong>Đạt khi:</strong> <code>01-khung-bat-dau.mjs</code> bóc trần đủ 4 điểm mù; <code>02-loi-giai-tham-khao.mjs</code> chứng minh <code>301</code> mất <code>69,2%</code> click so với <code>302</code> <code>0,0%</code>, bia mộ chặn chiếm QR (<code>409</code>), cấp dải ID cắt <code>909,1×</code> SQL với <code>0</code> trùng, <code>50.000/50.000</code> mã Feistel Base58 duy nhất, Edge <code>waitUntil</code> đạt <code>p95 &lt; 25 ms</code>, Purge <code>451</code> ngược chiều hạ nạn nhân về <code>1,7%</code>, Bloom 3 lớp giữ <code>GoodHit 77,2%</code> (<code>0</code> sai âm), SQLite WAL trên đĩa gom lô nhanh <code>&gt;4×</code> + rollup nhanh <code>&gt;50×</code>, phishing 2 lớp bắt DNS rebinding + <code>t=2h</code> Bait-and-Switch + Sandbox Guard, và Wi-Fi NAT <code>0,0%</code> chặn oan — kèm <code>git tag milestone-4</code> trong kho dự án của bạn.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Two-Namespace Schema (Lược đồ hai không gian tên)</span><span class="v">Tách bảng mã ngẫu nhiên Base58 phân biệt hoa/thường (<code>links</code>) khỏi bảng bí danh không phân biệt hoa/thường (<code>custom_aliases</code>) để giữ tính duy nhất toàn cục khi phân mảnh.</span></div>
  <div class="kv"><span class="k">Tombstone Cooldown (Bia mộ khoá nguội)</span><span class="v">Giữ nguyên bản ghi đã hết hạn/xoá bị khoá 90+ ngày để kẻ xấu không thể đăng ký chiếm lại mã QR in trên tờ rơi ngoài đời.</span></div>
  <div class="kv"><span class="k">ID Range Leasing + Double-Buffering (Cấp dải ID gối đầu)</span><span class="v">Mỗi máy chủ thuê trước 1.000–10.000 ID và nạp gối đầu dải mới ở mốc 80%, loại bỏ điểm nghẽn bộ đếm DB với 0 lần trùng.</span></div>
  <div class="kv"><span class="k">42-bit Feistel + Cycle-Walking (Mạng Feistel 42-bit &amp; đi vòng miền)</span><span class="v">Phép hoán vị mật mã 1-1 đảo ngược được trên <code>2^42</code> lặp lại cho tới khi rơi vào <code>58^7</code>, biến ID tuần tự thành mã Base58 không đoán được.</span></div>
  <div class="kv"><span class="k">Reverse-Order Active Purge 451 (Xoá chủ động ngược chiều 451)</span><span class="v">Chặn link lừa đảo theo đúng thứ tự L3 DB → L2 bia mộ Redis → L1 vô hiệu hoá → L0 Purge Edge để tầng dưới không tái nạp lại URL cũ.</span></div>
  <div class="kv"><span class="k">LRU Eviction Flooding (Ngập lụt đẩy khoá LRU)</span><span class="v">Sự cố sập cache khi lưu mã 404 ngẫu nhiên chung LRU với link thật, đẩy toàn bộ link nóng ra ngoài và đánh sập PostgreSQL.</span></div>
  <div class="kv"><span class="k">Bait-and-Switch Phishing (Lừa đảo tráo đích sau giờ tạo)</span><span class="v">Tạo link trỏ tới trang sạch để lọt cửa kiểm lúc tạo, rồi vài giờ sau đổi nội dung đích thành trang đánh cắp mật khẩu khi lượt bấm tăng mạnh.</span></div>
  <div class="kv"><span class="k">Target Domain Velocity eTLD+1 (Tốc độ theo tên miền đích gốc)</span><span class="v">Đặt trần tốc độ tạo link quy về tên miền gốc đăng ký được để chặn botnet nhiều IP xoay hàng trăm subdomain trỏ cùng một trang lừa đảo.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Cửa 1 (4.1) — Hợp đồng &amp; ngữ nghĩa HTTP đi trước:</strong> Định cỡ từ đỉnh đọc (<code>120:1 × 10×</code>), tách bảng mã ngẫu nhiên khỏi bảng alias giữ bia mộ 90 ngày, và mặc định <code>302 + no-store</code> (cứu <code>69,2%</code> số liệu click và chặn <code>68,6%</code> lượt bấm dính đích cũ).</li>
  <li><strong>Cửa 2 (4.2) — Sinh mã không trùng, không đoán được:</strong> Thuê dải ID nguyên tử gối đầu <code>80%</code> cắt <code>909,1×</code> câu SQL với <code>0</code> trùng; Feistel 42-bit + Cycle-Walking sang Base58 7 ký tự bỏ <code>0/O/I/l</code> cho tờ rơi in và bịt lỗ hổng lộ sản lượng tuần tự.</li>
  <li><strong>Cửa 3 (4.3) — Đường đọc toàn cầu chịu được link nóng &amp; bão 404:</strong> Edge Worker dùng <code>ctx.waitUntil()</code> đạt SLO <code>p95 &lt; 25 ms</code>; L1 Single-Flight + Edge hạ mảnh nóng CRC16 từ <code>104,2%</code> xuống <code>4,2%</code>; Purge <code>451</code> ngược chiều kéo nạn nhân xuống <code>1,7%</code>; Base58 + Bloom ở Origin + Negative LRU tách chặn <code>&gt;99%</code> truy vấn rác.</li>
  <li><strong>Cửa 4 (4.4) — Tách thống kê &amp; phòng thủ bất đối xứng:</strong> ClickHouse gom lô (<code>~0,65 TiB</code> vs <code>~39,81 TiB</code> PG) + bảng rollup theo giờ giữ dashboard cực nhanh; quét phishing 2 lớp trong sandbox cô lập + Sandbox Guard bắt DNS rebinding và Bait-and-Switch lúc <code>t=2h</code>; rate limit đa chiều bảo vệ Wi-Fi NAT sinh viên đồng thời chặn botnet theo <code>eTLD+1</code>.</li>
  <li><strong>Hoàn thiện Mốc dự án 4:</strong> Commit <code>docs/04-url-shortener-and-links.md</code>, <code>ADR-005</code> cùng script Chương 4 + <code>.txt</code> dưới <code>git tag milestone-4</code>, tự kiểm tra ở <a href="/courses/system-design/learn?lessonSlug=sysd-4-6-quiz">Bài 4.6 (Kiểm tra Chương 4)</a> rồi bước sang <a href="/courses/system-design/learn?lessonSlug=sysd-5-1-thuat-toan">Chương 5</a>.</li>
</ul>

<a class="link-card" href="https://github.com/donnemartin/system-design-primer" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">System Design Primer (GitHub)</span><span class="lc-sub">Tài liệu tham khảo kinh điển về kiến trúc hệ rút gọn link, nhiều tầng cache, phân mảnh dữ liệu và bảng tính ước lượng nhanh.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Official Documentation</span><span class="lc-sub">Tài liệu chính thức về phân vùng bảng băm (hash partitioning), ràng buộc duy nhất, chỉ mục bán phần và lệnh nguyên tử <code>UPDATE … RETURNING</code> để thuê dải ID.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation</span><span class="lc-sub">Tài liệu chính thức về 16.384 ô băm CRC16 của Redis Cluster, chính sách đẩy khoá LRU, Redis Streams và bộ lọc xác suất Bloom Filter.</span></span>
</a>
<a class="link-card" href="https://stripe.com/blog/idempotency" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering — Designing Robust and Predictable APIs with Idempotency</span><span class="lc-sub">Bài viết kỹ thuật chính thức của Stripe về thiết kế <code>Idempotency-Key</code> phát lại an toàn và bắt lệch payload trên các endpoint POST.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Site Reliability Engineering</span><span class="lc-sub">Sách trực tuyến miễn phí chính thức của Google về SLO, ngân sách lỗi (<code>99,99% = 4,32 phút/tháng</code>), xử lý quá tải và kiểm soát sự cố khẩn cấp.</span></span>
</a>
</div>
`,
    },
    {
      title: "4.6 — Chapter 4 quiz|||4.6 — Kiểm tra Chương 4",
      slug: "sysd-4-6-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống tổng hợp Chương 4 (Rút gọn link quy mô lớn): ước lượng 100:1 & tách 2 không gian tên, 301 vs 302/307 theo RFC 9110, cấp dải ID/ON CONFLICT/Feistel 42-bit + Base58, Edge Worker waitUntil & Hot Key/Kill-Switch 451 ngược chiều, Cache âm/LRU Eviction Flooding/Bloom Filter 128 MB, ClickHouse gom lô/rollup/băm IP muối xoay, và phòng thủ phishing 2 lớp + rate limit đa chiều eTLD+1.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 4 · Lesson 4.6 · Chapter 4 Quiz</span>
<h2>Verify your Chapter 4 instincts: designing a URL shortener from estimates to abuse defense</h2>
<p class="lead">Eight production-scenario questions covering every layer of Chapter 4 — from 100:1 read/write sizing, two-namespace PostgreSQL schema, lazy expiry with QR-hijack tombstones, and RFC 9110 <code>301</code> vs <code>302</code>/<code>307</code> click loss to multi-server range allocation with 80% double-buffering, <code>ON CONFLICT DO NOTHING</code> collision cliffs, 42-bit Feistel + Cycle-Walking + Base58 enumeration defense, Edge Worker <code>ctx.waitUntil()</code> global SLOs, CRC16 viral hot keys and reverse-order <code>451</code> kill-switches (via Zone Purge API or pre-cache blocklist, not KV or per-PoP <code>cache.delete()</code>), negative-cache LRU Eviction Flooding and Bloom Filter RAM/<code>BF.ADD</code>/rebuild rules, micro-batched ClickHouse rollups (Kafka/queue or <code>async_insert</code>) with rotating salted IP hashes, two-layer anti-phishing (redirect SSRF, DNS Rebinding &amp; Bait-and-Switch), and multi-dimensional <code>eTLD+1</code> create rate limits. You have 12 minutes; choose by numbers, failure modes, and trade-offs rather than intuition.</p>

<div class="callout ok"><p><strong>Target: at least 7/8.</strong> The questions follow the exact order of Chapter 4 (<a href="/courses/system-design/learn?lessonSlug=sysd-4-1-yeu-cau-uoc-luong">4.1 Requirements, Estimates &amp; API</a> &rarr; <a href="/courses/system-design/learn?lessonSlug=sysd-4-2-sinh-ma">4.2 Collision-Free Multi-Server Short Codes</a> &rarr; <a href="/courses/system-design/learn?lessonSlug=sysd-4-3-doc-nhanh">4.3 Fast Redirects: Edge, Hot Keys &amp; Negative Cache</a> &rarr; <a href="/courses/system-design/learn?lessonSlug=sysd-4-4-thong-ke-chong-lam-dung">4.4 Click Analytics &amp; Abuse Prevention</a> &rarr; <a href="/courses/system-design/learn?lessonSlug=sysd-4-5-lab">4.5 Lab 4 &amp; Milestone 4</a>). If you miss a question, read the full explanation carefully — every distractor mirrors a real URL-shortener production trap before you move on to designing a distributed rate limiter in <a href="/courses/system-design/learn?lessonSlug=sysd-5-1-thuat-toan">Chapter 5</a>.</p></div>

<h3>Self-check before you start</h3>
<ul>
  <li>I can size a 100:1 URL shortener (<code>100M</code> writes/mo &rarr; <code>38,580</code> peak reads/s, <code>9.00 TiB</code> 5-year disk at <code>RF=2</code>, <code>3.97 GiB</code> pure Redis RAM from <code>10B reads/mo &divide; 30 &divide; 5 clicks/active link/day &approx; 66.7M daily active links &times; 20% = 13.33M hot entries &times; 320 B/entry</code> — not 20% of 6B rows; provision <code>&ge; 5.56 GiB</code>, or <code>9.93 GiB</code> pure at <code>2</code> clicks/day — plus PG miss load at <code>80%</code> vs <code>95%</code> hit), split case-sensitive random <code>links</code> from unpartitioned case-insensitive <code>custom_aliases</code> (<code>UNIQUE(code_lower)</code>), enforce <code>Idempotency-Key</code> and <code>If-Match</code>, and protect printed QR posters using lazy <code>410</code> expiry plus cooldown tombstones (<code>409 ALIAS_IN_COOLDOWN</code>).</li>
  <li>I can explain with numbers why default <code>301</code> heuristic caching destroys click stats and breaks destination edits (<code>69.4%</code> click loss and <code>68.1%</code> stale redirects in the 24h-TTL simulation), why <code>301 + Cache-Control: no-store</code> still sends the wrong permanent-move signal to SEO/crawlers despite RFC 9111 caches obeying <code>no-store</code>, why <code>302 + private, no-store</code> is the default for tracked editable links, and when <code>307</code> is required to preserve <code>POST</code> bodies.</li>
  <li>I can design multi-server short-code generation with atomic PostgreSQL <code>id_ranges</code> + 80% double-buffering (cutting SQL <code>888.9&times;</code> while losing negligible ID gaps on crash, avoiding Redis <code>INCRBY</code> async-failover duplicates), explain why global <code>SHA-256(url)</code> dedup breaks multi-tenant lifecycle and why <code>INSERT ... ON CONFLICT DO NOTHING</code> beats <code>SELECT</code>-then-<code>INSERT</code> (until an 80%-full space hits a retry cliff), and mask sequential IDs with a <strong>42-bit Feistel network + Cycle-Walking + Base58</strong> (42 bits is the smallest even width covering <code>58^7 &approx; 2^41.01</code> for equal 21+21 halves, so Cycle-Walking re-applies the bijection ~2 times on average to stay inside <code>58^7</code>) while knowing <code>~41-bit</code> codes never replace destination authentication.</li>
  <li>I can prove why Singapore Origin + Redis still misses global <code>p95 &lt; 25 ms</code> SLOs (speed of light), how <strong>Edge Worker + warm PoP edge-cache read tier (per-PoP Cache API + warm PoP replica/KV fallback in Demo 4.3/01) + <code>ctx.waitUntil()</code></strong> passes SLO at <code>p95 = 21.6 ms</code> (without caching Origin <code>5xx</code> as <code>404</code>), how <strong>L1 RAM + Single-Flight + Edge</strong> saves a single overloaded Redis Cluster hash slot (<code>CRC16 % 16384</code>) during a viral spike, and why emergency <strong>Kill-Switch <code>451</code></strong> must execute in reverse order (<code>L3 &rarr; L2 &rarr; L1 &rarr; L0 Zone Purge API</code> — since Workers <code>cache.delete()</code> only clears one PoP — or a short-TTL blocklist checked before returning cache, never relying on eventual <code>&ge; 60s</code> KV).</li>
  <li>I can diagnose <strong>LRU Eviction Flooding</strong> when random 404 bot scans share the positive LRU (crashing <code>GoodHit</code> from <code>83.1%</code> to <code>39.5%</code>), combine strict syntax regex + Origin/Redis <strong>Bloom Filter</strong> (respecting Cloudflare Workers' <code>128 MB</code> isolate cap — a <code>6B</code>-link Bloom Filter needs <code>6.70 GiB</code>; updating via <code>BF.ADD</code> in the same transactional outbox/CDC pipeline as <code>INSERT</code> to prevent operational false negatives, and rebuilding periodically because standard Bloom Filters cannot delete) + a separate short-TTL Negative LRU (<code>pos:{code}</code>/<code>neg:{code}</code> hash tags), and remember to <code>DEL neg:{code}</code> when creating a new custom alias.</li>
  <li>I can build an async <strong>ClickHouse</strong> analytics pipeline (using Kafka/queue micro-batching of <code>10,000</code> rows when you need durability across restarts, or <code>async_insert=1, wait_for_async_insert=1</code> when you only need server-side batching to avoid <code>Too many parts</code>; <code>TTL 90 DAY</code> raw + <code>Materialized View</code> / <code>AggregatingMergeTree</code> rollups, bot filtering, retry dedup, and rotating salted IP hashes), pair <strong>Layer 1 sync (<code>&lt; 5 ms</code>)</strong> with <strong>Layer 2 async anti-phishing</strong> (re-checking IP on every redirect hop against redirect SSRF, resolving/validating once and pinning IP via socket <code>lookup</code> hook + isolated no-VPC/metadata egress against DNS Rebinding TOCTOU, re-scanning on click spikes for Bait-and-Switch, and protecting prod with a Sandbox Guard), and enforce <strong>multi-dimensional create rate limits</strong> (per-user dedup before <code>INCR</code>, campus Wi-Fi NAT headroom, new-account ramp-up, <code>eTLD+1</code> Target Domain Velocity, and explicit hop-count <code>trust proxy</code>).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Five URL-shortener reflexes that cost the most points in Chapter 4.</strong> First, putting both random Base62 codes and custom aliases into a time-partitioned table (breaks PostgreSQL global <code>UNIQUE</code>) or choosing default <code>301</code> for tracked editable links (browsers &amp; shared proxies swallow clicks and stick to broken URLs). Second, globally deduplicating <code>SHA-256(url)</code> across tenants (one department disabling a link kills another's printed flyers), shipping raw sequential Base62/Base58 IDs (leaks exact business volume and exposes unlisted documents), or treating 7-character (~41-bit) codes as secret passwords. Third, serving global users from one Origin region, <code>await</code>-ing click logging inside an Edge Worker, trusting eventual Cloudflare KV (<code>&ge; 60s</code>) or local-PoP-only <code>cache.delete()</code> for global emergency <code>451</code> phishing kill-switches, or loading a <code>6.70 GiB</code> Bloom Filter into a <code>128 MB</code> Worker isolate. Fourth, mixing Negative Cache <code>404</code> entries into the same LRU as hot positive links (triggering LRU Eviction Flooding under random 404 bot scans), forgetting <code>BF.ADD</code> when inserting a new link (causing operational false negatives!), or forgetting <code>DEL neg:{code}</code> when an alias is newly registered. Fifth, firing unbatched single-row <code>INSERT</code>s straight into ClickHouse (without a queue/micro-batch or <code>async_insert</code>), hashing IPv4 without a rotating secret salt, running synchronous <code>fetch(longUrl)</code> inside Express (SSRF + Cloudflare <code>524</code>), or rate-limiting <code>POST /v1/links</code> purely by IP (blocking <code>75%</code> of students behind campus Wi-Fi NAT while letting a 50-IP botnet flood one phishing <code>eTLD+1</code>).</p></div>

<h3>Chapter 4 map at a glance</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">4.1 · Contract &amp; Sizing</span><span class="lz-t">100:1, 2 Namespaces &amp; 302</span><span class="lz-d">Turn <code>100M</code> writes/mo into QPS, 5-year disk, Redis RAM, and PG miss load; split <code>links</code> vs <code>custom_aliases</code>; guard QR codes with lazy <code>410</code> + tombstones; default to <code>302 + no-store</code>.</span></div>
  <div class="lz-step"><span class="lz-k">4.2 · Short Codes</span><span class="lz-t">Ranges, ON CONFLICT &amp; Feistel</span><span class="lz-d">Pre-allocate ranges with 80% double-buffering, avoid global URL dedup and <code>SELECT</code>-then-<code>INSERT</code> races, and mask sequential counts via 42-bit Feistel + Cycle-Walking + Base58.</span></div>
  <div class="lz-step"><span class="lz-k">4.3 · Fast Reads</span><span class="lz-t">Edge, Hot Keys &amp; Bloom</span><span class="lz-d">Hit global <code>p95 &lt; 25 ms</code> via Edge Worker + <code>waitUntil()</code>, absorb viral hot keys in L1/Edge, fire reverse <code>451</code> Active Purge, and block 404 scans with syntax + Origin Bloom + separate Negative LRU.</span></div>
  <div class="lz-step"><span class="lz-k">4.4 · Stats &amp; Abuse</span><span class="lz-t">ClickHouse, 2-Layer Scan &amp; NAT</span><span class="lz-d">Micro-batch clicks into ClickHouse (queue or <code>async_insert</code>) + rollup MVs with rotating salted IPs; catch redirect SSRF, DNS Rebinding &amp; Bait-and-Switch in Layer 2; enforce dedup-first + <code>eTLD+1</code> create rate limits.</span></div>
  <div class="lz-step"><span class="lz-k">4.5 &rarr; 5.1</span><span class="lz-t">Lab 4, Milestone 4 &amp; Ch. 5</span><span class="lz-d">Complete the 4-gate FlyerLink audit and tag <code>milestone-4</code>, pass this 8-question quiz, then enter Chapter 5 to build a distributed rate limiter from algorithms to Redis Lua and edge/gateway placement.</span></div>
</div>

<h3>Review references</h3>
<a class="link-card" href="https://github.com/donnemartin/system-design-primer" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">System Design Primer (GitHub)</span><span class="lc-sub">Classic reference for URL-shortener architecture, caching layers, read/write ratios, and back-of-the-envelope capacity planning.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Official Documentation</span><span class="lc-sub">Authoritative reference on declarative partitioning rules for <code>UNIQUE</code> constraints, partial indexes, <code>ON CONFLICT</code>, and atomic <code>UPDATE ... RETURNING</code>.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation</span><span class="lc-sub">Official documentation on 16,384 hash slots (<code>CRC16</code>), hash tags (<code>{code}</code>), Pub/Sub invalidation, Redis Streams, and rate-limiting pipelines.</span></span>
</a>
<a class="link-card" href="https://stripe.com/blog/idempotency" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering: Designing Robust and Predictable APIs with Idempotency</span><span class="lc-sub">Production guide to <code>Idempotency-Key</code> replay semantics, payload mismatch detection, and safe client retries on write endpoints.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google Site Reliability Engineering (SRE Book)</span><span class="lc-sub">Reference on read/write SLOs, error budgets (<code>99.99%</code> = <code>4.32 min/mo</code>), overload protection, and graceful degradation.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders' Library</span><span class="lc-sub">Real-world engineering practices for caching, isolation, backpressure, retries, and defending hot paths against abuse spikes.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 4 · Bài 4.6 · Kiểm tra Chương 4</span>
<h2>Kiểm tra phản xạ Chương 4: thiết kế hệ rút gọn link từ con số ước lượng tới chống lạm dụng</h2>
<p class="lead">Tám câu hỏi tình huống thực chiến phủ trọn mọi tầng của Chương 4 — từ ước lượng tỉ lệ đọc/ghi 100:1, tách 2 không gian tên bảng trên PostgreSQL, hết hạn lười (lazy expiry) kèm bia mộ (tombstone) chống chiếm QR và mất thống kê của <code>301</code> so với <code>302</code>/<code>307</code> theo chuẩn RFC 9110, tới cấp dải ID nhiều máy chủ kèm nạp gối đầu (double-buffering) 80%, vách đá thử lại của <code>ON CONFLICT DO NOTHING</code>, che mã tuần tự bằng mạng Feistel 42-bit + Cycle-Walking + Base58, đường đọc Edge Worker <code>ctx.waitUntil()</code> đạt SLO toàn cầu, khoá nóng lan truyền trên hash slot <code>CRC16</code> và nút ngắt khẩn cấp <code>451</code> ngược chiều (qua Zone Purge API hoặc blocklist trước cache, không trông cậy KV hay <code>cache.delete()</code> cục bộ), lũ đẩy sạch bộ đệm (LRU Eviction Flooding) của cache âm cùng luật RAM/<code>BF.ADD</code>/rebuild của Bloom Filter, đường ống thống kê ClickHouse gom lô (Kafka/hàng đợi hoặc <code>async_insert</code>) + băm IP muối xoay, phòng thủ lừa đảo (phishing) 2 lớp (SSRF qua redirect, DNS Rebinding &amp; Bait-and-Switch), và giới hạn tần suất tạo link đa chiều theo <code>eTLD+1</code>. Bạn có 12 phút; hãy chọn theo con số, cơ chế hỏng và đánh đổi thay vì cảm tính.</p>

<div class="callout ok"><p><strong>Mục tiêu: đạt ít nhất 7/8 câu.</strong> Tám câu đi đúng theo thứ tự mạch bài của Chương 4 (<a href="/courses/system-design/learn?lessonSlug=sysd-4-1-yeu-cau-uoc-luong">4.1 Yêu cầu, ước lượng &amp; API</a> &rarr; <a href="/courses/system-design/learn?lessonSlug=sysd-4-2-sinh-ma">4.2 Sinh mã ngắn không trùng trên nhiều máy chủ</a> &rarr; <a href="/courses/system-design/learn?lessonSlug=sysd-4-3-doc-nhanh">4.3 Chuyển hướng nhanh: Biên, Hot Key &amp; Cache âm</a> &rarr; <a href="/courses/system-design/learn?lessonSlug=sysd-4-4-thong-ke-chong-lam-dung">4.4 Thống kê click &amp; Chống lạm dụng</a> &rarr; <a href="/courses/system-design/learn?lessonSlug=sysd-4-5-lab">4.5 Lab 4 &amp; Mốc dự án 4</a>). Nếu sai câu nào, hãy đọc kỹ lời giải — mọi phương án nhiễu đều là cái bẫy sản xuất thật cần gỡ sạch trước khi bước sang thiết kế rate limiter phân tán ở <a href="/courses/system-design/learn?lessonSlug=sysd-5-1-thuat-toan">Chương 5</a>.</p></div>

<h3>Tự kiểm trước khi làm</h3>
<ul>
  <li>Tôi định cỡ được hệ rút gọn link tỉ lệ đọc/ghi 100:1 (<code>100M</code> ghi/tháng &rarr; <code>38.580</code> đọc đỉnh/giây, <code>9,00 TiB</code> đĩa 5 năm ở <code>RF=2</code>, <code>3,97 GiB</code> RAM Redis thuần tính từ <code>10 tỉ đọc/tháng &divide; 30 &divide; 5 click/link/ngày &approx; 66,7M link hoạt động/ngày &times; 20% = 13,33M mục nóng &times; 320 B/mục</code> — không phải 20% của 6 tỉ dòng; nên cấp <code>&ge; 5,56 GiB</code>, còn ở <code>2</code> click/ngày tăng 2,5&times; lên <code>9,93 GiB</code> thuần — cùng tải miss rơi xuống PG ở hit <code>80%</code> vs <code>95%</code>), tách bảng mã ngẫu nhiên <code>links</code> (phân biệt hoa/thường) khỏi bảng <code>custom_aliases</code> không phân vùng (<code>UNIQUE(code_lower)</code>), áp <code>Idempotency-Key</code> và <code>If-Match</code>, và bảo vệ tờ rơi in mã QR bằng hết hạn lười <code>410</code> cộng bia mộ (tombstone) giữ chỗ (<code>409 ALIAS_IN_COOLDOWN</code>).</li>
  <li>Tôi chứng minh được bằng số liệu vì sao <code>301</code> mặc định (cache theo suy đoán — heuristically cacheable) làm vỡ thống kê click và chặn sửa URL đích (mất <code>69,4%</code> lượt bấm và đẩy <code>68,1%</code> lượt sau lúc sửa về đích cũ trong mô phỏng TTL 24h), vì sao <code>301 + Cache-Control: no-store</code> vẫn lệch ngữ nghĩa với SEO/crawler dù bộ đệm tuân thủ RFC 9111 vẫn nghe theo <code>no-store</code>, vì sao <code>302 + private, no-store</code> là chuẩn cho link cần đếm/sửa, và khi nào cần <code>307</code> để giữ nguyên thân yêu cầu <code>POST</code>.</li>
  <li>Tôi thiết kế được sinh mã nhiều máy chủ bằng bảng <code>id_ranges</code> nguyên tử trên PostgreSQL + nạp gối đầu (double-buffering) 80% (giảm <code>888,9&times;</code> câu SQL, hao hụt ID khi crash không đáng kể và tránh rủi ro trùng dải khi Redis <code>INCRBY</code> chuyển dự phòng bất đồng bộ), giải thích vì sao gộp trùng <code>SHA-256(url)</code> toàn cục làm vỡ vòng đời nhiều bên và vì sao <code>INSERT ... ON CONFLICT DO NOTHING</code> thắng <code>SELECT</code>-rồi-<code>INSERT</code> (nhưng vẫn chạm vách đá thử lại khi kho đầy 80%), và che ID tuần tự bằng <strong>mạng Feistel 42-bit + Cycle-Walking + Base58</strong> (chọn 42 bit vì Feistel cân bằng cần số bit chẵn để chia đôi 21+21 bit và bao trọn <code>58^7 &approx; 2^41,01</code>, nên Cycle-Walking lặp lại phép hoán vị trung bình ~2 bước để rơi vào miền <code>58^7</code>) trong khi hiểu rõ mã <code>~41 bit</code> không thay thế xác thực ở trang đích.</li>
  <li>Tôi chứng minh được vì sao máy chủ gốc Singapore + Redis vẫn trượt SLO toàn cầu <code>p95 &lt; 25 ms</code> (vật lý vận tốc ánh sáng), cách <strong>Edge Worker + tầng cache đọc biên ấm tại PoP (Cache API theo PoP + lớp đọc bản sao/KV ấm ở Demo 4.3/01) + <code>ctx.waitUntil()</code></strong> đạt SLO <code>p95 = 21,6 ms</code> (không cache lỗi <code>5xx</code> của Origin thành <code>404</code>), cách <strong>L1 RAM + Single-Flight + Edge</strong> cứu một mảnh Redis Cluster bị dồn tải (<code>CRC16 % 16384</code>) khi link lan truyền, và vì sao nút ngắt khẩn cấp <strong>Kill-Switch <code>451</code></strong> phải chạy ngược chiều (<code>L3 &rarr; L2 &rarr; L1 &rarr; L0 Zone Purge API</code> — vì <code>cache.delete()</code> của Workers chỉ xoá ở một PoP đang chạy — hoặc blocklist TTL ngắn kiểm tra trước khi trả cache, không trông cậy vào KV nhất quán sau <code>&ge; 60 s</code>).</li>
  <li>Tôi nhận diện được <strong>lũ đẩy sạch LRU (LRU Eviction Flooding)</strong> khi nhét cache âm <code>404</code> chung bộ đệm với link thật dưới đợt bot quét ngẫu nhiên (đánh sập <code>GoodHit</code> từ <code>83,1%</code> xuống <code>39,5%</code>), dựng phòng thủ 3 lớp gồm lọc cú pháp chặt + <strong>Bloom Filter</strong> đặt ở Origin/Redis (tôn trọng trần <code>128 MB</code> mỗi isolate của Cloudflare Worker — Bloom Filter <code>6 tỉ</code> link tốn <code>6,70 GiB</code>; luôn gọi <code>BF.ADD</code> trong cùng transaction/outbox/CDC với <code>INSERT</code> link để không gây false negative vận hành, và rebuild định kỳ vì Bloom chuẩn không xoá được bit) + Negative LRU tách riêng (dùng hash tag <code>pos:{code}</code>/<code>neg:{code}</code> trên Redis Cluster), và nhớ <code>DEL neg:{code}</code> ngay khi người dùng đăng ký alias mới.</li>
  <li>Tôi thiết kế được đường ống thống kê bất đồng bộ sang <strong>ClickHouse</strong> (gom lô nhỏ <code>10.000</code> dòng qua Kafka/hàng đợi khi cần đệm lúc ClickHouse restart, hoặc bật <code>async_insert=1, wait_for_async_insert=1</code> khi chỉ cần server tự gom batch tránh <code>Too many parts</code>; <code>TTL 90 DAY</code> cho dữ liệu thô + <code>Materialized View</code> / <code>AggregatingMergeTree</code> cho rollup, lọc bot, khử trùng retry và băm IP bằng muối bí mật xoay vòng), ghép <strong>phòng thủ phishing Lớp 1 đồng bộ (<code>&lt; 5 ms</code>)</strong> với <strong>Lớp 2 bất đồng bộ</strong> (kiểm lại IP ở mọi hop chống SSRF qua redirect, resolve-kiểm-ghim IP một lần qua hook <code>lookup</code> của socket + chạy trong mạng cô lập không có đường tới VPC/metadata chống DNS Rebinding TOCTOU, tái quét Bait-and-Switch khi đột biến click và bọc Sandbox Guard bảo vệ production), và chốt <strong>rate limit tạo link đa chiều</strong> (khử trùng theo user trước <code>INCR</code>, chừa trần Wi-Fi NAT giảng đường, bậc tăng dần tài khoản mới, chặn tốc độ tên miền đích theo <code>eTLD+1</code> và cấu hình số bước nhảy <code>trust proxy</code> tường minh).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Năm phản xạ thiết kế hệ rút gọn link gây mất điểm nhiều nhất ở Chương 4.</strong> Thứ nhất, gộp chung mã ngẫu nhiên Base62 với alias tuỳ chỉnh vào một bảng phân vùng theo thời gian (làm gãy ràng buộc <code>UNIQUE</code> toàn cục của PostgreSQL) hoặc dùng <code>301</code> mặc định cho link cần đếm click và sửa đích (trình duyệt cùng proxy chung nuốt sạch lượt bấm và kẹt ở URL cũ). Thứ hai, băm gộp trùng <code>SHA-256(url)</code> toàn cục giữa các đơn vị (Khoa CNTT tắt link làm tờ rơi Phòng Đào tạo chết theo), phát mã Base62/Base58 tuần tự trần (lộ chính xác sản lượng và lộ link nội bộ ẩn), hoặc tưởng mã 7 ký tự (~41 bit) là mật khẩu bí mật. Thứ ba, phục vụ khách toàn cầu từ một vùng Origin duy nhất, dùng <code>await</code> ghi click ngay trong Edge Worker, trông cậy vào Cloudflare KV nhất quán sau (<code>&ge; 60 s</code>) hoặc <code>cache.delete()</code> chỉ xoá cục bộ từng PoP để ngắt link lừa đảo khẩn cấp <code>451</code> toàn cầu, hoặc nhét Bloom Filter <code>6,70 GiB</code> vào isolate Worker trần <code>128 MB</code>. Thứ tư, nhét cache âm <code>404</code> dùng chung LRU với link nóng (gây lũ đẩy sạch LRU Eviction Flooding khi bị bot quét mã ngẫu nhiên), quên gọi <code>BF.ADD</code> khi thêm link mới (tự gây false negative vận hành!), hoặc quên <code>DEL neg:{code}</code> khi tạo alias mới. Thứ năm, bắn từng câu <code>INSERT</code> đơn lẻ không gom lô thẳng vào ClickHouse (không qua hàng đợi hay <code>async_insert</code>), băm IPv4 không có muối bí mật xoay vòng, gọi <code>fetch(longUrl)</code> đồng bộ ngay trong container Express (dính SSRF và lỗi <code>524</code> của Cloudflare), hoặc chặn <code>POST /v1/links</code> thuần theo IP (chặn oan <code>75%</code> sinh viên dùng chung Wi-Fi NAT giảng đường trong khi để lọt botnet 50 IP xả vào cùng một <code>eTLD+1</code> lừa đảo).</p></div>

<h3>Ôn nhanh mạch Chương 4</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">4.1 · Hợp đồng &amp; Ước lượng</span><span class="lz-t">100:1, 2 không gian tên &amp; 302</span><span class="lz-d">Quy đổi <code>100M</code> ghi/tháng ra QPS, đĩa 5 năm, RAM Redis và tải miss xuống PG; tách <code>links</code> khỏi <code>custom_aliases</code>; bảo vệ mã QR bằng <code>410</code> lười + bia mộ; chốt <code>302 + no-store</code>.</span></div>
  <div class="lz-step"><span class="lz-k">4.2 · Sinh mã ngắn</span><span class="lz-t">Cấp dải, ON CONFLICT &amp; Feistel</span><span class="lz-d">Thuê dải ID trước kèm nạp gối đầu 80%, tránh gộp trùng URL toàn cục và lỗi đua <code>SELECT</code>-rồi-<code>INSERT</code>, che sản lượng tuần tự bằng mạng Feistel 42-bit + Cycle-Walking + Base58.</span></div>
  <div class="lz-step"><span class="lz-k">4.3 · Đường đọc nhanh</span><span class="lz-t">Biên, Hot Key &amp; Bloom Filter</span><span class="lz-d">Đạt SLO toàn cầu <code>p95 &lt; 25 ms</code> bằng Edge Worker + <code>waitUntil()</code>, đỡ link lan truyền ở L1/Edge, ngắt <code>451</code> Active Purge ngược chiều, và chặn bot 404 bằng cú pháp + Bloom ở Origin + Negative LRU tách vùng.</span></div>
  <div class="lz-step"><span class="lz-k">4.4 · Thống kê &amp; Chống lạm dụng</span><span class="lz-t">ClickHouse, 2 lớp quét &amp; NAT</span><span class="lz-d">Gom lô click vào ClickHouse (hàng đợi hoặc <code>async_insert</code>) + bảng rollup MV kèm băm IP muối xoay; bắt SSRF qua redirect, DNS Rebinding &amp; Bait-and-Switch ở Lớp 2; chặn tạo link bằng dedup trước <code>INCR</code> + hạn mức đa chiều <code>eTLD+1</code>.</span></div>
  <div class="lz-step"><span class="lz-k">4.5 &rarr; 5.1</span><span class="lz-t">Lab 4, Mốc 4 &amp; Chương 5</span><span class="lz-d">Hoàn thành kiểm toán 4 cửa FlyerLink và gắn nhãn <code>milestone-4</code>, vượt qua bài kiểm tra 8 câu này, rồi bước sang Chương 5 thiết kế rate limiter phân tán từ thuật toán tới Redis Lua và đặt chốt ở biên/gateway.</span></div>
</div>

<h3>Tài liệu ôn nhanh</h3>
<a class="link-card" href="https://github.com/donnemartin/system-design-primer" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">System Design Primer (GitHub)</span><span class="lc-sub">Tài liệu nền kinh điển về kiến trúc hệ rút gọn link, các tầng cache, tỉ lệ đọc/ghi và ước lượng năng lực nhanh.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức PostgreSQL</span><span class="lc-sub">Nguồn chuẩn về luật ràng buộc <code>UNIQUE</code> trên bảng phân vùng, chỉ mục bán phần (partial index), <code>ON CONFLICT</code> và <code>UPDATE ... RETURNING</code> nguyên tử.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Redis</span><span class="lc-sub">Tài liệu gốc về 16.384 hash slot (<code>CRC16</code>), hash tag (<code>{code}</code>), vô hiệu hoá Pub/Sub, Redis Streams và pipeline giới hạn tần suất.</span></span>
</a>
<a class="link-card" href="https://stripe.com/blog/idempotency" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering: Thiết kế API vững chắc bằng Idempotency</span><span class="lc-sub">Hướng dẫn thực chiến về <code>Idempotency-Key</code>, phát hiện sai lệch payload khi gửi lại và an toàn thử lại trên endpoint ghi.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google Site Reliability Engineering (Sách SRE)</span><span class="lc-sub">Tài liệu chuẩn về SLO tách đường đọc/ghi, ngân sách lỗi (<code>99,99%</code> = <code>4,32 phút/tháng</code>), bảo vệ quá tải và suy giảm có chủ đích.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders' Library</span><span class="lc-sub">Kinh nghiệm vận hành thực tế về bộ đệm nhiều tầng, cô lập sự cố, áp suất ngược và bảo vệ đường nóng trước đột biến lạm dụng.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "LinkScale is scoped at 100M new links/mo, 100:1 read:write, 10x peak (38,580 peak reads/s), and 5-year retention (6B rows = 4.50 TiB/replica, 9.00 TiB at RF=2; top-20% daily active Redis RAM = 3.97 GiB via 10B reads/mo / 30 / 5 clicks/active link/day ~ 66.7M daily active links x 20% = 13.33M hot entries x 320 B/entry — not 20% of 6B rows; >= 5.56 GiB provisioned; PG miss load = 7,716 req/s at 80% hit vs 1,929 req/s at 95% hit). Review three proposals: (1) store both random Base62 codes and custom aliases in one table partitioned by 'PARTITION BY RANGE (created_at)' with 'UNIQUE(LOWER(code))'; (2) hard-delete expired custom aliases via nightly cron so another tenant can immediately reuse '/OpenDay26' from printed QR posters; (3) drop 'Idempotency-Key' and 'If-Match' from write endpoints. Which review fixes ALL three?|||LinkScale ước lượng 100 triệu link mới/tháng, đọc:ghi 100:1, đỉnh 10x (38.580 lượt đọc đỉnh/giây) và lưu 5 năm (6 tỉ dòng = 4,50 TiB/bản sao, 9,00 TiB ở RF=2; RAM Redis top 20% link hoạt động/ngày = 3,97 GiB theo công thức 10 tỉ đọc/tháng / 30 / 5 click/link/ngày ~ 66,7M link hoạt động/ngày x 20% = 13,33M mục nóng x 320 B/mục — không phải 20% của 6 tỉ dòng; nên cấp >= 5,56 GiB; tải miss xuống PG = 7.716 req/s ở hit 80% so với 1.929 req/s ở hit 95%). Soát ba đề xuất: (1) lưu cả mã ngẫu nhiên Base62 lẫn alias tuỳ chỉnh trong một bảng phân vùng 'PARTITION BY RANGE (created_at)' kèm 'UNIQUE(LOWER(code))'; (2) xoá cứng (hard-delete) alias hết hạn bằng cron hằng đêm để bên khác đăng ký lại '/OpenDay26' đã in trên mã QR; (3) bỏ 'Idempotency-Key' và 'If-Match' khỏi API ghi. Nhận xét nào sửa đúng CẢ ba?",
            "options": [
              "(1) Keep one table with 'PARTITION BY RANGE (created_at)' and 'UNIQUE(code)' because PostgreSQL enforces global uniqueness across time partitions automatically; (2) check expiry only inside the nightly cron (accepting up to 24h drift) and hard-delete expired aliases after 7 days; (3) drop 'If-Match' because destination edits are rare.|||(1) Giữ một bảng phân vùng 'PARTITION BY RANGE (created_at)' kèm 'UNIQUE(code)' vì PostgreSQL tự đảm bảo duy nhất toàn cục xuyên mọi phân vùng thời gian; (2) chỉ kiểm tra hết hạn trong cron hằng đêm (chấp nhận lệch tối đa 24 giờ) rồi xoá cứng alias sau 7 ngày; (3) bỏ 'If-Match' vì ít khi sửa đích.",
              "(1) Split into hash-partitionable case-sensitive 'links' (keeping 62^7) + unpartitioned 'custom_aliases' ('UNIQUE(code_lower)'); (2) enforce lazy 410 expiry on read + keep cooldown tombstones ('409 ALIAS_IN_COOLDOWN') against QR hijacking; (3) keep Idempotency-Key (201/422) and ETag/If-Match (412).|||(1) Tách bảng 'links' phân biệt hoa/thường sẵn sàng hash-partition (giữ trọn 62^7) + bảng 'custom_aliases' không partition ('UNIQUE(code_lower)'); (2) áp hết hạn lười 410 khi đọc + giữ bia mộ (tombstone) chặn chiếm QR ('409 ALIAS_IN_COOLDOWN'); (3) giữ Idempotency-Key (201/422) và ETag/If-Match (412).",
              "(1) Put random codes and custom aliases in one hash-partitioned table with 'UNIQUE(LOWER(code))' so 'aB9x2K7' and 'ab9x2k7' collapse cleanly; (2) enforce lazy 410 expiry on read, then hard-delete expired rows immediately during cron to reclaim disk; (3) keep Idempotency-Key but return 201 with the old link even on URL mismatch.|||(1) Đưa cả mã ngẫu nhiên lẫn alias tuỳ chỉnh vào một bảng hash-partition kèm 'UNIQUE(LOWER(code))' để 'aB9x2K7' và 'ab9x2k7' gộp gọn; (2) áp hết hạn lười 410 khi đọc nhưng vẫn xoá cứng ngay trong cron để thu hồi đĩa; (3) giữ Idempotency-Key nhưng vẫn trả 201 kèm link cũ dù payload gửi lại đổi URL.",
              "(1) Size PostgreSQL and Redis for average 3,858 reads/s instead of 38,580 peak reads/s, since dropping clicks/link/day from 5 to 2 cuts Redis RAM 2.5x; (2) return 404 instead of 410 for expired links and release expired aliases after 24h; (3) replace If-Match with last-write-wins PATCH to simplify clients.|||(1) Định cỡ PostgreSQL và Redis theo mức trung bình 3.858 đọc/giây thay vì đỉnh 38.580 đọc/giây, vì giảm số click/link/ngày từ 5 xuống 2 sẽ giảm RAM Redis 2,5 lần; (2) trả 404 thay vì 410 cho link hết hạn và thả lại alias sau 24 giờ; (3) thay If-Match bằng ghi đè sau-thắng-trước để gọn phía client."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right on all three points. (1) PostgreSQL requires every UNIQUE/PRIMARY KEY constraint on a partitioned table to include ALL partition key columns — so PARTITION BY RANGE (created_at) CANNOT enforce global UNIQUE(code). Moreover, applying UNIQUE(LOWER(code)) to random Base62 codes collapses the alphabet from 62 to 36 chars (shrinking 62^7 ~ 3.52T down to 36^7 ~ 78.4B!). Splitting into 'links' (case-sensitive PRIMARY KEY (code), hash-partitionable by code) and a small unpartitioned 'custom_aliases' table (UNIQUE(code_lower) + partial index WHERE status = 'active' AND expires_at IS NOT NULL) solves both. (2) Checking expires_at lazily on read returns 410 Gone immediately before cron runs, while the background job marks expired rows and retains tombstones during cooldown (e.g., 365 days -> 409 ALIAS_IN_COOLDOWN) so attackers cannot hijack printed QR posters. (3) Idempotency-Key returns 201 (replayed=true) on network retries with identical payloads and 422 (IDEMPOTENCY_PAYLOAD_MISMATCH) if reused with a different URL, while ETag/If-Match prevents silent lost updates on PATCH (412 PRECONDITION_FAILED). The most tempting wrong option is C: lowercasing random codes destroys 97.8% of the 62^7 keyspace, hard-deleting expired aliases reopens QR hijacking, and ignoring payload mismatches on Idempotency-Key masks client bugs. Note on Redis RAM sizing in D: the 3.97 GiB estimate caches the top 20% of DAILY active links, NOT 20% of all 6B 5-year rows — formula: 10B reads/mo / 30 / 5 clicks/active link/day ~ 66.7M daily active links x 20% = 13.33M hot entries x 320 B/entry (key + URL + TTL + Redis struct overhead) ~ 3.97 GiB (provision >= 5.56 GiB). Fewer clicks per active link per day (5 -> 2) means MORE distinct daily active links (166.7M x 20% = 33.33M hot entries x 320 B ~ 9.93 GiB), so Redis RAM multiplies 2.5x rather than shrinking! Source measurements: Lesson 4.1 Demos 1-2 (chay/sysd-4-1-yeu-cau-uoc-luong/01..02.txt).|||B đúng ở cả ba ý. (1) PostgreSQL bắt buộc mọi ràng buộc UNIQUE/PRIMARY KEY trên bảng phân vùng phải chứa toàn bộ cột khoá phân vùng — vì vậy PARTITION BY RANGE (created_at) KHÔNG thể ép duy nhất toàn cục trên code. Hơn nữa, đặt UNIQUE(LOWER(code)) lên mã ngẫu nhiên Base62 sẽ ép 62 ký tự xuống 36 ký tự (kéo không gian 62^7 ~ 3,52 nghìn tỉ tụt còn 36^7 ~ 78,4 tỉ!). Tách bảng 'links' (PRIMARY KEY (code) phân biệt hoa/thường, sẵn sàng hash-partition theo code) và bảng nhỏ 'custom_aliases' không partition (UNIQUE(code_lower) + chỉ mục bán phần WHERE status = 'active' AND expires_at IS NOT NULL) giải quyết trọn cả hai. (2) Kiểm tra hết hạn lười (lazy expiry) lúc đọc trả 410 Gone ngay trước khi cron kịp chạy, còn cron chỉ đánh dấu hết hạn và giữ bia mộ (tombstone) suốt thời gian cách ly (vd 365 ngày -> 409 ALIAS_IN_COOLDOWN) để kẻ xấu không chiếm lại mã QR đã in trên tờ rơi. (3) Idempotency-Key trả 201 (replayed=true) khi retry mạng trùng payload và trả 422 (IDEMPOTENCY_PAYLOAD_MISMATCH) nếu tái dùng khoá cho URL khác, còn ETag/If-Match chặn ghi đè âm thầm khi PATCH (412 PRECONDITION_FAILED). Phương án dễ chọn nhầm nhất là C: hạ chữ thường trên mã ngẫu nhiên làm mất 97,8% không gian 62^7, xoá cứng mở lại lỗ hổng chiếm QR, và bỏ qua sai lệch payload ở Idempotency-Key che giấu lỗi client. Lưu ý công thức RAM Redis ở D: mức 3,97 GiB là cache top 20% link hoạt động TRONG NGÀY, KHÔNG phải 20% của 6 tỉ dòng 5 năm — công thức: 10 tỉ đọc/tháng / 30 / 5 click/link/ngày ~ 66,7M link hoạt động/ngày x 20% = 13,33M mục nóng x 320 B/mục (key + URL + TTL + overhead Redis) ~ 3,97 GiB (nên cấp >= 5,56 GiB). Khi số click/link/ngày giảm (5 -> 2), số link hoạt động khác nhau trong ngày TĂNG lên (166,7M x 20% = 33,33M mục nóng x 320 B ~ 9,93 GiB), nên RAM Redis nhân 2,5 lần chứ không giảm! Nguồn số liệu: Bài 4.1 Demo 1-2 (chay/sysd-4-1-yeu-cau-uoc-luong/01..02.txt)."
          },
          {
            "question": "A university campaign expects 50,000 clicks (22,000 browsers, 25% behind 200 shared campus/corporate proxies), requires accurate click analytics, and must fix a mistyped destination URL mid-campaign at click #20,000. A teammate proposes HTTP 301 Moved Permanently (with no Cache-Control header) to cut origin load ~69%, or falling back to '301 + Cache-Control: no-store' if stats look low. Meanwhile, a partner API asks which redirect status preserves HTTP POST request bodies. Which choice matches RFC 9110 / RFC 9111 and measurements?|||Một chiến dịch của trường dự kiến 50.000 lượt bấm (22.000 trình duyệt, 25% đi qua 200 proxy chia sẻ của trường/công ty), yêu cầu đếm chính xác lượt click và phải sửa một URL đích bị gõ nhầm giữa chiến dịch tại lượt #20.000. Đồng đội đề xuất dùng HTTP 301 Moved Permanently (không có header Cache-Control) để giảm ~69% tải về máy chủ gốc, hoặc đổi sang '301 + Cache-Control: no-store' nếu số liệu bị hụt. Đồng thời, một đối tác API hỏi mã chuyển hướng nào giữ nguyên phương thức và thân yêu cầu POST. Lựa chọn nào đúng chuẩn RFC 9110 / RFC 9111 và số đo?",
            "options": [
              "Use '301 + Cache-Control: no-store' for marketing links to get SEO equity with 0% click loss (avoiding bare 301 only because RFC 9111 caches ignore no-store on 301); use 302 for partner API redirects to preserve POST bodies.|||Dùng '301 + Cache-Control: no-store' cho link marketing để vừa giữ điểm SEO vừa mất 0% click (tránh 301 trơn chỉ vì bộ đệm RFC 9111 bỏ qua no-store trên 301); dùng 302 cho API đối tác để giữ nguyên thân POST.",
              "Keep default 301 (no Cache-Control) because shared campus proxies never cache 301 responses and browsers auto-refresh 301 after 60s when URLs change; use 302 for partner API redirects because 302 forbids POST-to-GET conversion.|||Giữ 301 mặc định (không Cache-Control) vì proxy chia sẻ của trường không cache phản hồi 301 và trình duyệt tự làm mới 301 sau 60 giây khi đổi URL; dùng 302 cho API đối tác vì 302 cấm đổi phương thức POST sang GET.",
              "Use HTTP 308 Permanent Redirect for editable tracked marketing links because RFC 9110 defines 308 as non-cacheable by default while preserving POST bodies, avoiding both click loss and stale destinations in one status code.|||Dùng HTTP 308 Permanent Redirect cho link marketing cần đếm và sửa đích vì RFC 9110 định nghĩa 308 không tự cache theo mặc định đồng thời giữ nguyên thân POST, tránh cả mất click lẫn dính URL cũ bằng một mã duy nhất.",
              "Use '302 Found' + 'Cache-Control: private, no-store' (0% click loss, 0 stale vs 301's 69.4% loss & 68.1% stale in the 24h sim); avoid '301 + no-store' for SEO/crawler semantic mismatch; use 307 to preserve POST bodies.|||Dùng '302 Found' + 'Cache-Control: private, no-store' (mất 0% click, 0 cũ vs 301 mất 69,4% & 68,1% cũ ở mô phỏng 24h); tránh '301 + no-store' vì lệch ngữ nghĩa chuyển vĩnh viễn với SEO/crawler; dùng 307 để giữ thân POST."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right on every detail. Under RFC 9110 (Sec. 15.1, 15.4.2, 15.4.3, 15.4.8, 15.4.9), 301 and 308 are heuristically cacheable (cached by browsers and shared proxies even with no Cache-Control header), whereas 302 and 307 are not cached unless explicitly allowed. In Lesson 4.1 Demo 3 (50,000 clicks, 22,000 browsers, 25% via 200 shared proxies, simulated 24h heuristic 301 TTL, URL changed at #20,000), default 301 dropped origin hits to 15,309 — losing 69.4% (34,691 clicks: 29,804 browser + 4,887 shared proxy) and sending 68.1% (20,437) of post-edit clicks to the broken old URL (in real browsers, 301 is often cached even longer or indefinitely!). By contrast, '302 + private, no-store' recorded all 50,000 clicks (0.0% loss, 0 stale). What about '301 + no-store'? RFC 9111 Sec. 5.2.2.5 requires compliant caches to obey no-store (so Demo 3 showed 0% cache loss), YET 301 still tells search engines/crawlers the move is permanent (semantic mismatch for an editable short link). If you need to trim origin load without losing analytics, move the 302 redirect + async click logging to Edge Workers (Lesson 4.3/4.4) rather than using 301. Finally, 301 and 302 historically allow POST -> GET conversion, so API redirects that must preserve POST bodies need 307 (temporary) or 308 (permanent). The most tempting wrong option is A: it gets both RFC 9111 (compliant caches DO honor no-store on 301; the problem is SEO/crawler semantics) and POST preservation (302 can convert POST to GET; 307 preserves it) backward. In C, 308 IS heuristically cacheable just like 301. Source measurements: Lesson 4.1 Demo 3 (chay/sysd-4-1-yeu-cau-uoc-luong/03-mo-phong-301-vs-302-thong-ke.txt).|||D đúng ở mọi chi tiết. Theo chuẩn RFC 9110 (Mục 15.1, 15.4.2, 15.4.3, 15.4.8, 15.4.9), 301 và 308 là heuristically cacheable (trình duyệt và proxy chung tự phép cache dù không có header Cache-Control), còn 302 và 307 không tự cache trừ khi có header cho phép tường minh. Ở Demo 3 Bài 4.1 (50.000 lượt bấm, 22.000 trình duyệt, 25% qua 200 proxy chung, mô phỏng TTL 301 24 giờ, đổi đích tại #20.000), 301 mặc định làm tải về origin còn 15.309 — mất 69,4% (34.691 lượt: 29.804 cache trình duyệt + 4.887 proxy chung) và đẩy 68,1% (20.437 lượt) sau mốc sửa sang URL cũ bị hỏng (ngoài đời trình duyệt thật còn giữ 301 lâu hơn hoặc vô thời hạn!). Ngược lại, '302 + private, no-store' ghi đủ 50.000/50.000 (mất 0,0%, 0 lượt cũ). Còn '301 + no-store' thì sao? RFC 9111 Mục 5.2.2.5 buộc bộ đệm tuân thủ phải nghe theo no-store (nên Demo 3 không mất click), NHƯNG 301 vẫn phát tín hiệu chuyển vĩnh viễn cho máy tìm kiếm/crawler (lệch ngữ nghĩa với link cho phép sửa đích). Muốn giảm tải origin mà không mất thống kê, hãy đẩy redirect 302 + ghi click bất đồng bộ ra Edge Worker (Bài 4.3/4.4) thay vì dùng 301. Cuối cùng, 301 và 302 lịch sử cho phép đổi POST sang GET, nên API cần giữ nguyên thân POST phải dùng 307 (tạm) hoặc 308 (vĩnh viễn). Phương án dễ chọn nhầm nhất là A: nói ngược cả RFC 9111 (cache tuân thủ CÓ tôn trọng no-store trên 301; vấn đề là ngữ nghĩa SEO/crawler) lẫn giữ phương thức POST (302 có thể đổi POST thành GET; 307 mới giữ nguyên). Ở C, 308 CÓ tự cache giống 301. Nguồn số liệu: Bài 4.1 Demo 3 (chay/sysd-4-1-yeu-cau-uoc-luong/03-mo-phong-301-vs-302-thong-ke.txt)."
          },
          {
            "question": "An 8-server URL shortener targeting 6B links over 5 years (385.8 peak writes/s) evaluates three short-code write designs: (1) calling PostgreSQL SEQUENCE 1-by-1 per link (or using Redis INCRBY as the sole allocator with async replication failover) instead of pre-allocating ranges; (2) truncating 'SHA-256(long_url)' to 6 Base62 chars (62^6 = 56.8B, 10.56% full at 6B links) with global URL deduplication across departments and a 'SELECT' check before 'INSERT'; (3) placing a 6.70 GiB Bloom Filter (1% FPR) in RAM on every app server purely to avoid 0.17% write collisions on 62^7. Which design decision fixes ALL three?|||Một hệ rút gọn link gồm 8 app server hướng tới 6 tỉ link trong 5 năm (385,8 ghi đỉnh/giây) đánh giá ba phương án sinh mã: (1) gọi PostgreSQL SEQUENCE từng số một (hoặc dùng Redis INCRBY làm bộ cấp phát duy nhất với nhân bản bất đồng bộ khi chuyển dự phòng) thay vì cấp dải ID trước; (2) cắt 'SHA-256(long_url)' lấy 6 ký tự Base62 (62^6 = 56,8 tỉ, đầy 10,56% ở mốc 6 tỉ link), gộp trùng URL toàn cục giữa các phòng ban và kiểm 'SELECT' trước khi 'INSERT'; (3) đặt Bloom Filter 6,70 GiB (1% FPR) trong RAM mọi app server chỉ để tránh 0,17% trùng ghi trên 62^7. Quyết định nào sửa đúng CẢ ba?",
            "options": [
              "(1) Pre-allocate ranges via PG 'UPDATE id_ranges ... RETURNING' + 80% double-buffering (cuts SQL 888.9x; avoids Redis failover duplicates); (2) use 7 chars (58^7/62^7), NEVER globally dedup SHA-256(url), and use 'INSERT ... ON CONFLICT DO NOTHING'; (3) skip write-path Bloom Filter (0.17% retry = 0 GiB RAM).|||(1) Cấp dải trước bằng 'UPDATE id_ranges ... RETURNING' trên PG + nạp gối đầu 80% (giảm 888,9x SQL; tránh trùng dải khi Redis failover); (2) dùng 7 ký tự (58^7/62^7), KHÔNG gộp trùng SHA-256(url) toàn cục, dùng 'INSERT ... ON CONFLICT DO NOTHING'; (3) bỏ Bloom Filter đường ghi (0,17% thử lại = 0 GiB RAM).",
              "(1) Use Redis INCRBY with AOF appendfsync everysec because Redis guarantees zero duplicate ranges on async replica failover; (2) keep global SHA-256(long_url) deduplication so CS Dept and Academic Affairs share '/hN136LY' and save 50% disk; (3) use a write-path Bloom Filter on 62^7 for 0% database retries.|||(1) Dùng Redis INCRBY kèm AOF appendfsync everysec vì Redis đảm bảo không bao giờ phát trùng dải ID khi failover sang bản sao bất đồng bộ; (2) giữ gộp trùng SHA-256(long_url) toàn cục để Khoa CNTT và Phòng Đào tạo dùng chung '/hN136LY' tiết kiệm 50% đĩa; (3) đặt Bloom Filter đường ghi trên 62^7 để đạt 0% thử lại DB.",
              "(1) Encode 64-bit Snowflake or 128-bit UUIDv7 in Base62 directly so every app server generates 7-character codes offline with zero database calls; (2) keep 'SELECT' before 'INSERT' because read queries are cheaper than PostgreSQL UNIQUE index checks; (3) stay on 6-char Base62 since 6B links is only 10.56% full.|||(1) Mã hoá thẳng Snowflake 64-bit hoặc UUIDv7 128-bit sang Base62 để mọi app server tự sinh mã 7 ký tự không cần gọi DB; (2) giữ 'SELECT' trước 'INSERT' vì lệnh đọc rẻ hơn bước kiểm ràng buộc UNIQUE của PostgreSQL; (3) giữ Base62 6 ký tự vì 6 tỉ link mới đầy 10,56%.",
              "(1) Pre-allocate ranges with BLOCK_SIZE=100,000 and return unused IDs to 'id_ranges' inside a SIGKILL crash handler so zero IDs are ever wasted; (2) hash-and-retry safely works up to 80% space fill with MAX_RETRIES=8 (<1% failure); (3) remove the UNIQUE constraint on 'links(code)' once ranges are active.|||(1) Cấp dải với BLOCK_SIZE=100.000 và ghi trả ID chưa dùng về bảng 'id_ranges' trong hàm bắt tín hiệu SIGKILL để không lãng phí ID; (2) băm + thử lại vẫn chạy an toàn tới mức đầy 80% với MAX_RETRIES=8 (tỉ lệ lỗi <1%); (3) bỏ ràng buộc UNIQUE trên 'links(code)' ngay khi bật cấp dải ID."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right on all three points. (1) In Lesson 4.2 Demo 1 (8 servers, 80,000 links, BLOCK_SIZE=1,000), atomic range allocation cut SQL from 80,000 to 90 statements (888.9x fewer UPDATEs, 38.6x faster, 0 collisions) with 80 prefetch refills at 80% threshold; at 385.8 peak writes/s, BLOCK_SIZE=1,000 is just 0.386 UPDATE/s (and BLOCK_SIZE=10,000 is 0.039 UPDATE/s, 1 call every 25.9s). When 2 servers crashed mid-run, only 2,260 IDs were skipped (1.02e-7% of 58^7; even 100 crashes/day x 10,000 IDs for 100 years is only 1.04% of 62^7). By contrast, Redis INCRBY relies on async replication: if the primary dies before replicating the latest INCRBY, the promoted replica re-issues already-allocated ID ranges! (2) Global SHA-256(url) dedup hands CS Dept and Academic Affairs the exact same code '/hN136LY' — when CS Dept expires its campaign (410 Gone), Academic Affairs' printed flyers die too (fix: scope hashes by owner_id + url + nonce, or use range IDs). On hash/random writes, atomic 'INSERT ... ON CONFLICT DO NOTHING' saved 47.1% DB round-trips at 10% fill (5,632 vs 10,640 SQL) and eliminated TOCTOU races compared to SELECT-then-INSERT, while 7 chars keep fill tiny (0.17% for 62^7, 0.27% for 58^7 vs 10.56% for 62^6). (3) At 6B links, a 1% FPR Bloom Filter burns 6.70 GiB RAM (9.59 bits/link) plus cluster sync overhead, whereas 62^7 + ON CONFLICT collides only 0.17% of the time and costs 0 GiB RAM. The most tempting wrong option is D: SIGKILL cannot be caught by user-space handlers, 80% space fill with MAX_RETRIES=8 hit a cliff of 18.1% failures (904/5,000), and you NEVER drop the DB UNIQUE constraint (last line of defense). In C, Snowflake 64-bit is up to 11 Base62 chars and UUIDv7 128-bit is 22 chars — far too long for 7-char short URLs! Source measurements: Lesson 4.2 Demos 1-2 (chay/sysd-4-2-sinh-ma/01..02.txt).|||A đúng ở cả ba ý. (1) Ở Demo 1 Bài 4.2 (8 server, 80.000 link, BLOCK_SIZE=1.000), cấp dải nguyên tử kéo số câu SQL từ 80.000 xuống 90 (ít hơn 888,9x lệnh UPDATE, nhanh hơn 38,6x, 0 trùng) kèm 80 lượt nạp gối đầu ở ngưỡng 80%; ở đỉnh 385,8 ghi/s, BLOCK_SIZE=1.000 chỉ tốn 0,386 UPDATE/s (còn 10.000 chỉ tốn 0,039 UPDATE/s — 1 lệnh mỗi 25,9 giây). Khi 2 server sập giữa chừng, chỉ hao hụt 2.260 ID (1,02e-7% của 58^7; ngay cả 100 crash/ngày x 10.000 ID suốt 100 năm cũng chỉ chiếm 1,04% của 62^7). Ngược lại, Redis INCRBY nhân bản bất đồng bộ: nếu primary chết trước khi kịp chép bước nhảy sang replica, replica lên thay sẽ phát lại dải ID đã cấp! (2) Gộp trùng SHA-256(url) toàn cục phát cùng mã '/hN136LY' cho cả Khoa CNTT lẫn Phòng Đào tạo — Khoa CNTT tắt chiến dịch (410 Gone) là tờ rơi Phòng Đào tạo chết theo (cách sửa: tách ngữ cảnh owner_id + url + nonce hoặc dùng cấp dải). Trên đường ghi băm/ngẫu nhiên, 'INSERT ... ON CONFLICT DO NOTHING' tiết kiệm 47,1% vòng mạng DB ở mức đầy 10% (5.632 vs 10.640 câu SQL) và xoá bỏ lỗi đua TOCTOU của SELECT-rồi-INSERT, còn độ dài 7 ký tự giữ kho rất thoáng (0,17% ở 62^7, 0,27% ở 58^7 so với 10,56% ở 62^6). (3) Với 6 tỉ link, Bloom Filter 1% FPR ngốn 6,70 GiB RAM (9,59 bit/link) cộng chi phí đồng bộ cụm, trong khi 62^7 + ON CONFLICT chỉ trùng 0,17% và tốn 0 GiB RAM. Phương án dễ chọn nhầm nhất là D: tiến trình không thể bắt tín hiệu SIGKILL để trả ID, mức đầy 80% với MAX_RETRIES=8 đụng vách đá thất bại 18,1% (904/5.000), và KHÔNG BAO GIỜ gỡ ràng buộc UNIQUE ở DB (tuyến phòng thủ cuối). Ở C, Snowflake 64-bit dài tới 11 ký tự Base62 còn UUIDv7 128-bit dài tới 22 ký tự — quá dài cho URL ngắn 7 ký tự! Nguồn số liệu: Bài 4.2 Demo 1-2 (chay/sysd-4-2-sinh-ma/01..02.txt)."
          },
          {
            "question": "A teammate ships raw Base62/Base58 encoding of sequential range IDs: a link created at 08:00 gets '/5xXI' (id 1,420,500) and one at 20:00 gets '/67Wy' (id 1,458,920). A competitor subtracts the two IDs to measure exact 12-hour volume (38,420 links, 0% error) and probes 6 neighboring codes ('/5xXG', '/5xXK') to leak 2 unlisted grade/invoice PDFs. The teammate proposes either padding sequential Base58 to 7 chars ('111DpAT' -> '111DpAU'), switching to 'Math.random()', or trusting Feistel-scrambled 7-char codes as secret capability tokens so internal PDFs need no login. Which security fix is right?|||Đồng đội đẩy lên production cách mã hoá thẳng Base62/Base58 từ ID dải tuần tự: link tạo lúc 08:00 ra '/5xXI' (id 1.420.500) và lúc 20:00 ra '/67Wy' (id 1.458.920). Đối thủ trừ hai ID tính ra chính xác sản lượng 12 giờ (38.420 link, sai số 0%) rồi dò 6 mã lân cận ('/5xXG', '/5xXK') moi ra 2 tệp PDF bảng điểm và hoá đơn nội bộ đặt dạng 'unlisted'. Đồng đội đề xuất hoặc đệm Base58 tuần tự lên đủ 7 ký tự ('111DpAT' -> '111DpAU'), hoặc chuyển sang 'Math.random()', hoặc coi mã 7 ký tự đã xáo Feistel như token bí mật để trang PDF nội bộ khỏi cần đăng nhập. Cách sửa bảo mật nào đúng?",
            "options": [
              "Pad sequential Base58 codes to 7 characters ('111DpAT', '111DpAU') so uniform length hides the counter, or pick characters via 'crypto.randomBytes(1)[0] % 58' to eliminate modulo bias while staying fast and avoiding any extra destination auth checks.|||Đệm mã Base58 tuần tự lên đủ 7 ký tự ('111DpAT', '111DpAU') để độ dài đồng nhất che bộ đếm, hoặc rút ký tự bằng 'crypto.randomBytes(1)[0] % 58' để loại sai lệch modulo mà vẫn nhanh và khỏi cần thêm xác thực ở trang đích.",
              "Replace sequential range IDs with 'Math.random()' encoded in 7-character Base62, and once output codes look unpredictable, remove login checks on unlisted PDF links because a 7-character Base62 keyspace (3.52T) cannot be brute-forced in practice.|||Thay ID dải tuần tự bằng 'Math.random()' mã hoá Base62 7 ký tự, và khi mã đầu ra trông khó đoán thì gỡ yêu cầu đăng nhập trên link PDF ẩn vì không gian Base62 7 ký tự (3,52 nghìn tỉ) không thể dò vét trong thực tế.",
              "Scramble range IDs via 42-bit Feistel (4-round HMAC-SHA256) + Cycle-Walking into Base58 (0 collisions, 100% reversible, skips profanity via id+1) or 'crypto.randomInt(58)'; AND enforce real destination auth because 7-char codes hold only ~41 bits of entropy (vs >= 128-bit tokens).|||Xáo ID dải bằng mạng Feistel 42-bit (4 vòng HMAC-SHA256) + Cycle-Walking vào Base58 (0 trùng, đảo ngược 100%, bỏ từ nhạy cảm bằng id+1) hoặc 'crypto.randomInt(58)'; VÀ vẫn bắt buộc xác thực ở trang đích vì mã 7 ký tự chỉ có ~41 bit entropy (so với >= 128 bit).",
              "Encrypt each 64-bit range ID with AES-128 and truncate the ciphertext to 7 Base58 characters so the mapping remains a 1-to-1 bijection with zero collisions while preserving 128 bits of cryptographic security inside every 7-character short link.|||Mã hoá từng ID dải 64-bit bằng AES-128 rồi cắt ngắn bản mã lấy 7 ký tự Base58 để ánh xạ vẫn là song ánh 1-đối-1 không bao giờ trùng đồng thời giữ trọn 128 bit bảo mật mật mã học ngay bên trong mỗi mã ngắn 7 ký tự."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right on every security and math point. Why 42 bits + Cycle-Walking? Our Base58 7-char target space is 58^7 ~ 2^41.01 (dropping confusing 0/O/I/l for printed flyers/QR), which exceeds 2^41; moreover, a balanced Feistel network splits its input into two equal halves (L and R) so it requires an EVEN bit-width — making 42 bits (21 + 21 bits) the smallest even domain covering 58^7. Because 2^42 is ~1.99x larger than 58^7, an encrypted output may land above 58^7 - 1; Cycle-Walking simply feeds any out-of-range result back into the same Feistel bijection until it falls inside [0 .. 58^7 - 1], taking 2^42 / 58^7 ~ 1.99 steps on average (and decoding reverses identically!). In Lesson 4.2 Demo 3 (4 rounds of HMAC-SHA256), it produced 100,000/100,000 unique codes (0 collisions), 5,000/5,000 exact reverse decodes, avg 1.99 walks (~65,498 codes/s on 1 core), and skipped profane outputs locally by stepping id+1 without cross-server coordination (and if using random codes on Day 1 instead, Node's crypto.randomInt(58) uses rejection sampling to avoid modulo bias — never Math.random()!). Crucially, scrambling defeats sequential enumeration and volume leakage, YET 7-char Base58/Base62 only spans ~41.01-41.68 bits: with 6B live links (0.17%-0.27% density), a brute-force guesser hits a live link roughly once every 370-587 tries (~2.7 live links per 1,000 random guesses)! True capability tokens need >= 128 bits, so sensitive PDFs/invoices MUST enforce server-side auth. The most tempting wrong option is D: truncating 128-bit AES ciphertext to 7 chars (~41 bits) destroys bijectivity (reintroducing collisions!) and can never hold 128 bits of entropy in 41 bits. In A, padding '111DpAT -> 111DpAU' is still trivially sequential and '256 % 58 = 24 != 0' introduces modulo bias. Source measurements: Lesson 4.2 Demos 1 & 3 (chay/sysd-4-2-sinh-ma/01,03.txt).|||C đúng ở mọi điểm bảo mật và toán học. Vì sao chọn 42 bit + Cycle-Walking? Không gian đích 7 ký tự Base58 là 58^7 ~ 2^41,01 (bỏ 0/O/I/l dễ đọc nhầm trên tờ rơi/QR), đã vượt 2^41; đồng thời mạng Feistel cân bằng phải chia đầu vào thành hai nửa đều nhau (L và R) nên bắt buộc dùng số bit CHẴN — vì vậy 42 bit (21 + 21 bit) là miền chẵn nhỏ nhất bao trọn 58^7. Do miền 2^42 lớn gấp ~1,99 lần 58^7, kết quả mã hoá có thể rơi vượt quá 58^7 - 1; kỹ thuật Cycle-Walking chỉ cần đưa kết quả vượt miền đó chạy lại qua chính song ánh Feistel tới khi rơi vào [0 .. 58^7 - 1], trung bình mất 2^42 / 58^7 ~ 1,99 bước (và giải mã chỉ đi ngược lại y hệt!). Ở Demo 3 Bài 4.2 (4 vòng HMAC-SHA256), thuật toán cho 100.000/100.000 mã duy nhất (0 trùng), giải mã ngược khớp 5.000/5.000, trung bình 1,99 bước walk (~65.498 mã/giây trên 1 nhân), và bỏ qua từ nhạy cảm ngay cục bộ bằng cách tăng id+1 mà không cần đồng bộ giữa các server (còn nếu chọn mã ngẫu nhiên từ Ngày 1, dùng crypto.randomInt(58) của Node có lấy mẫu loại bỏ để tránh sai lệch modulo — tuyệt đối không dùng Math.random()!). Quan trọng hơn cả: xáo mã chặn được dò tuần tự và lộ sản lượng, NHƯNG mã 7 ký tự Base58/Base62 chỉ có ~41,01-41,68 bit entropy: ở mốc 6 tỉ link sống (mật độ 0,17%-0,27%), kẻ dò ngẫu nhiên cứ thử 370-587 lần là trúng 1 link sống (~2,7 link/1.000 lần thử)! Capability token an toàn cần >= 128 bit, nên bảng điểm/hoá đơn BẮT BUỘC phải xác thực phía server đích. Phương án dễ chọn nhầm nhất là D: cắt bản mã AES-128 xuống 7 ký tự (~41 bit) phá vỡ tính song ánh 1-đối-1 (tạo lại va chạm trùng mã!) và không bao giờ nhét được 128 bit entropy vào 41 bit. Ở A, đệm '111DpAT -> 111DpAU' vẫn lộ rõ tăng từng bước và '256 % 58 = 24 != 0' gây sai lệch modulo. Nguồn số liệu: Bài 4.2 Demo 1 & 3 (chay/sysd-4-2-sinh-ma/01,03.txt)."
          },
          {
            "question": "LinkScale must meet global read SLO p95 < 25 ms, p99 < 60 ms across VN/SEA/EU/US. During a viral concert sale (120,000 req/s), '/fpt-concert-26' draws 85% (102,000 req/s) onto Redis Cluster Shard #2/6 (CRC16 % 16384 = slot 5933; 80,000 ops/s ceiling -> 131.3% overload). Meanwhile, an admin fires emergency Kill-Switch HTTP 451 at t=10s on a viral phishing link. Review three issues: (1) Origin SG + Redis hits p95 = 239.0 ms and an Edge Worker calling 'await logClick()' hits p95 = 50.3 ms; (2) deleting only Redis L2 leaks 45.9% stale redirects for 27.5s while a Cloudflare KV write can take 60s or more to propagate; (3) Edge caches Origin 5xx/timeouts as 404. Which architecture fixes ALL three?|||LinkScale phải đạt SLO đường đọc toàn cầu p95 < 25 ms, p99 < 60 ms qua VN/SEA/EU/US. Trong đợt mở bán vé (120.000 req/s), '/fpt-concert-26' hút 85% (102.000 req/s) dồn vào Mảnh #2/6 của Redis Cluster (CRC16 % 16384 = slot 5933; trần 80.000 ops/s -> quá tải 131,3%). Đồng thời, quản trị viên kích hoạt nút ngắt khẩn cấp Kill-Switch HTTP 451 lúc t=10s trên một link lừa đảo đang lan truyền. Soát ba sự cố: (1) Origin SG + Redis có p95 = 239,0 ms còn Edge Worker gọi 'await logClick()' có p95 = 50,3 ms; (2) chỉ gọi DEL ở Redis L2 vẫn rò rỉ 45,9% lượt dính độc suốt 27,5 giây còn Cloudflare KV có thể 60 giây hoặc hơn mới lan truyền xong; (3) Edge cache nhầm lỗi 5xx/timeout của Origin thành 404. Kiến trúc nào sửa sạch CẢ ba?",
            "options": [
              "(1) Run Edge Workers with 'await logClick()' so zero clicks drop before returning 302, caching Origin 5xx as 404 for 60s to shield the DB; (2) fix the viral hot key via Key Salting x6 inside Redis only; (3) write emergency 451 blocks solely to Cloudflare KV for instant (<1s) global propagation across PoPs.|||(1) Chạy Edge Worker giữ 'await logClick()' để không rơi click trước khi trả 302, cache lỗi 5xx của Origin thành 404 trong 60 giây để che DB; (2) sửa hot key chỉ bằng Key Salting x6 trong Redis; (3) ghi lệnh chặn khẩn cấp 451 duy nhất vào Cloudflare KV để lan truyền tức thì (<1 giây) ra mọi PoP.",
              "(1) Edge Worker + warm PoP edge-cache tier (Cache API + warm replica/KV) + 'ctx.waitUntil()' (p95 21.6 ms PASS; 5xx -> stale-if-error/503, 404 only on true 404); (2) Edge PoPs + L1 RAM/Single-Flight (1.6 ops/s Redis); (3) reverse Kill-Switch 451 (L3 -> L2 -> L1 -> L0 Zone Purge API / pre-cache blocklist, NOT KV).|||(1) Edge Worker + tầng cache đọc biên ấm (Cache API + bản sao/KV ấm) + 'ctx.waitUntil()' (p95 21,6 ms ĐẠT; 5xx -> stale-if-error/503, chỉ 404 khi Origin trả 404); (2) Edge PoP + L1 RAM/Single-Flight (1,6 ops/s Redis); (3) Kill-Switch 451 ngược chiều (L3 -> L2 -> L1 -> L0 Zone Purge API / blocklist trước cache, KHÔNG KV).",
              "(1) Keep Singapore Origin + Redis L2 and optimize Redis lookups to 0.2 ms so global EU/US p95 drops below 25 ms, returning 404 on Origin timeouts; (2) add 6 more Redis Cluster shards (12 total) so 'link:fpt-concert-26' auto-splits across shards; (3) rely on 30s Edge TTL expiration for 451 phishing takedowns.|||(1) Giữ Origin Singapore + Redis L2 và tối ưu tra Redis xuống 0,2 ms để p95 EU/US tụt dưới 25 ms, trả 404 khi Origin timeout; (2) thêm 6 mảnh Redis Cluster (tổng 12 mảnh) để 'link:fpt-concert-26' tự tách sang nhiều mảnh; (3) chờ TTL 30 giây ở Edge tự hết hạn khi gỡ link lừa đảo 451.",
              "(1) Use the 3-tier Hybrid path (51.2% Edge hit + Origin SG fallback) because p50 = 17.8 ms guarantees global p95 < 25 ms; (2) fix the hot key with Key Salting x6 alone without L1 RAM or Edge PoP caching; (3) run Kill-Switch 451 forward (L0 Edge -> L1 -> L2 -> L3 DB) so outer caches clear first before updating DB.|||(1) Dùng kiến trúc Lai 3 tầng (Edge hit 51,2% + rơi về Origin SG) vì p50 = 17,8 ms đảm bảo p95 toàn cầu < 25 ms; (2) sửa hot key chỉ bằng Key Salting x6 không cần L1 RAM hay Edge PoP; (3) chạy Kill-Switch 451 xuôi chiều (L0 Edge -> L1 -> L2 -> L3 DB) để xoá tầng ngoài trước khi cập nhật DB."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right on all three points. (1) Light in fiber (~200,000 km/s) makes Singapore Origin + Redis fail EU/US SLOs regardless of Redis speed (p95 = 239.0 ms, Hybrid 3-tier p95 = 224.4 ms despite p50 = 17.8 ms). In Lesson 4.3 Demo 1 (row '3c. Edge (waitUntil + KV am)'), the simulated p50 = 15.8 / p95 = 21.6 / p99 = 30.5 ms (PASS — vs p95 = 50.3 ms FAIL when awaiting click writes!) models a 2-layer warm edge read tier at each PoP (per-PoP Cache API first, falling back to a warm per-PoP KV hot-read replica cache at 96.7% edge hit and 0 Origin RTT) paired with non-blocking ctx.waitUntil(). Notice the role split: a warm PoP edge-cache/KV read tier works great for normal 302 reads, whereas KV MUST NOT be relied on for emergency kill-switches (see point 3). Also, never turn Origin 5xx/timeout into cached 404 (e.g., if Origin suffers a transient 502 outage, Edge must NEVER poison valid links into 404s): serve stale-if-error or 503 no-store, caching missing_404 ONLY on genuine Origin 404. (2) One hot key hashes to 1 of 16,384 slots (slot 5933 -> Shard #2, 131.3% overload; adding shards never splits a single key). L1 Bounded RAM (8 nodes, 5s TTL, Single-Flight) cut hot-key Redis hits from 102,000 to 1.6 ops/s (3.8% shard load), and 12 Edge PoPs cut Origin traffic to 0.40 req/s. (3) Kill-Switch 451 MUST run in REVERSE order (L3 DB -> L2 451 tombstone -> L1 Pub/Sub -> L0 global takedown). Crucially, Workers Cache API 'cache.delete()' ONLY clears the single local PoP running that Worker — NOT the whole edge network! Global L0 takedown therefore requires the Zone Purge API (network-wide purge) OR a short-TTL/consistent blocklist that every Worker checks BEFORE serving any cached redirect (never relying on eventual KV: writes can take 60s or more to show up, and cacheTtl cannot go below 30s). Running forward (L0 -> L3) causes Cascade Stale Re-hydration as Edge immediately refills the toxic URL from L2/L3! Active reverse purge dropped victim clicks from 100.0% (wait TTL) and 45.9% (DEL L2 only, 27.5s) down to 1.5% (using an unmeasured 0.5s assumed propagation delay in the simulation, NOT a live CDN benchmark). The most tempting wrong option is D: Hybrid p95 is still 224.4 ms (fails < 25 ms), and forward L0 -> L3 invalidation suffers Cascade Stale Re-hydration. Source measurements: Lesson 4.3 Demos 1-2 (chay/sysd-4-3-doc-nhanh/01..02.txt).|||B đúng ở cả ba ý. (1) Vận tốc ánh sáng trong sợi quang (~200.000 km/s) khiến Origin Singapore + Redis luôn trượt SLO toàn cầu EU/US bất kể Redis nhanh cỡ nào (p95 = 239,0 ms; Lai 3 tầng p95 vẫn 224,4 ms dù p50 = 17,8 ms). Ở Demo 1 Bài 4.3 (dòng '3c. Edge (waitUntil + KV am)'), kết quả mô phỏng p50 = 15,8 / p95 = 21,6 / p99 = 30,5 ms (ĐẠT — so với p95 = 50,3 ms TRƯỢT khi dùng await ghi click!) mô phỏng tầng đọc biên 2 lớp đã ấm tại từng PoP (tra Cache API tại PoP trước, trượt thì rơi xuống bản sao đọc nóng KV ấm tại PoP với 96,7% trúng tại biên và 0 RTT về Origin) kết hợp ctx.waitUntil() không chặn. Lưu ý tách rõ vai trò: tầng cache đọc biên/KV ấm phù hợp cho luồng đọc 302 bình thường, còn KV KHÔNG được dùng làm nút ngắt khẩn cấp (xem ý 3). Đồng thời, tuyệt đối không biến lỗi 5xx/timeout của Origin thành 404 trong cache (ví dụ khi Origin tạm chết 502, Edge không được đầu độc link sống thành 404): hãy trả stale-if-error hoặc 503 no-store, chỉ gán missing_404 khi Origin trả đúng 404. (2) Một khoá nóng luôn rơi vào 1/16.384 hash slot (slot 5933 -> Mảnh #2, quá tải 131,3%; thêm mảnh không tự tách một khoá). L1 RAM có giới hạn (8 node, TTL 5s, Single-Flight) kéo tải hot key về Redis từ 102.000 xuống 1,6 ops/s (3,8% trần mảnh), còn 12 Edge PoP hạ Origin về 0,40 req/s. (3) Kill-Switch 451 BẮT BUỘC chạy NGƯỢC CHIỀU (L3 DB -> L2 bia mộ 451 -> L1 Pub/Sub -> L0 gỡ toàn mạng). Cần nhớ 'cache.delete()' của Workers Cache API CHỈ xoá ở đúng một data center (PoP) đang chạy Worker đó — KHÔNG xoá toàn cầu! Do vậy L0 toàn mạng phải gọi Zone Purge API của zone, HOẶC kiểm tra một blocklist có TTL ngắn/nhất quán TRƯỚC khi trả phản hồi từ cache (KHÔNG dựa vào KV vì nhất quán sau: bản ghi có thể 60 giây hoặc hơn mới tới nơi, cacheTtl thấp nhất cũng 30 giây). Nếu xoá xuôi L0 -> L3 sẽ bị tái nạp ngược (Cascade Stale Re-hydration) khi Edge hút lại ngay URL độc từ L2/L3! Active Purge ngược chiều hạ tỉ lệ nạn nhân từ 100,0% (chờ TTL) và 45,9% (chỉ DEL L2, 27,5 giây) xuống còn 1,5% (với 0,5 giây là độ trễ lan truyền giả định trong mô phỏng, KHÔNG phải số đo thực tế trên CDN). Phương án dễ chọn nhầm nhất là D: kiến trúc Lai vẫn có p95 224,4 ms (trượt < 25 ms), còn xoá xuôi L0 -> L3 dính tái nạp ngược. Nguồn số liệu: Bài 4.3 Demo 1-2 (chay/sysd-4-3-doc-nhanh/01..02.txt)."
          },
          {
            "question": "A scanner bot sends 30,000 distinct random non-existent short codes alongside 20,000 real clicks (10,000 live links, 2,000-entry LRU). Storing Negative Cache (404) entries inside the SAME LRU as live links crashes GoodHit from 83.1% to 39.5%, multiplies real DB queries ~3.6x (3,381 -> 12,097), and triggers 39,543 evictions. A teammate proposes loading the 6B-link Bloom Filter (1% FPR = 6.70 GiB RAM; 0.1% FPR = 10.04 GiB) into every Cloudflare Worker isolate and setting Negative Cache TTL to 1 hour with no invalidation when new aliases are created. Which fix is right?|||Một bot quét bắn 30.000 mã rác ngẫu nhiên khác nhau xen lẫn 20.000 lượt bấm link thật (10.000 link sống, bộ đệm LRU 2.000 mục). Lưu Cache âm (404) CHUNG bộ đệm LRU với link thật làm GoodHit sập từ 83,1% xuống 39,5%, truy vấn DB của khách thật tăng ~3,6x (3.381 -> 12.097) và gây 39.543 lần đẩy mục. Đồng đội đề xuất nạp thẳng Bloom Filter cho 6 tỉ link (1% FPR = 6,70 GiB RAM; 0,1% FPR = 10,04 GiB) vào từng Cloudflare Worker isolate và đặt TTL Cache âm là 1 giờ mà không cần xoá khi người dùng tạo alias mới. Cách sửa nào đúng?",
            "options": [
              "Use 3 layers: strict Edge regex + Origin/Redis Bloom Filter (NOT in 128 MB Workers; updated via BF.ADD on insert + periodic rebuild; -99.2% junk DB hits) + a separate short-TTL Negative LRU ('pos:{code}'/'neg:{code}' hash tags), calling 'DEL neg:{code}' on new alias creation.|||Dùng 3 lớp: regex chặt ở Biên + Bloom Filter ở Origin/Redis (KHÔNG đặt trong Worker 128 MB; cập nhật BF.ADD khi tạo link + rebuild định kỳ; cắt -99,2% DB rác) + Negative LRU tách riêng TTL ngắn (hash tag 'pos:{code}'/'neg:{code}'), gọi 'DEL neg:{code}' khi tạo alias mới.",
              "Load the 6.70 GiB Bloom Filter into each Cloudflare Worker isolate so 404 scans never leave the edge, keep Negative Cache inside the shared LRU with a 1-hour TTL, and skip 'DEL neg:{code}' because Workers refresh negative keys automatically.|||Nạp Bloom Filter 6,70 GiB vào từng Cloudflare Worker isolate để đợt quét 404 không rời khỏi tầng biên, giữ Cache âm chung LRU với TTL 1 giờ, và bỏ qua 'DEL neg:{code}' vì Worker tự làm mới khoá âm.",
              "Drop the Bloom Filter because Bloom Filters suffer false negatives that block real links, raise the shared LRU Negative Cache TTL to 10 minutes so all 30,000 distinct random bot codes hit cache on first sight, and keep one Redis key per code.|||Bỏ Bloom Filter vì Bloom Filter có sai âm (false negative) làm chặn nhầm link thật, tăng TTL Cache âm chung LRU lên 10 phút để cả 30.000 mã rác ngẫu nhiên khác nhau đều trúng cache ngay lần đầu, và giữ 1 khoá Redis mỗi mã.",
              "Put Negative Cache in a separate LRU without a Bloom Filter (relying on the separate LRU alone to shield the DB from 30,000 distinct random codes), drop Redis hash tags ('pos:code'/'neg:code'), and skip 'DEL neg:{code}' on new alias creation.|||Đặt Cache âm vào một LRU tách riêng nhưng bỏ Bloom Filter (trông cậy riêng LRU tách để chắn DB trước 30.000 mã ngẫu nhiên khác nhau), bỏ hash tag Redis ('pos:code'/'neg:code'), và không cần gọi 'DEL neg:{code}' khi tạo alias mới."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right on every detail. Under 30,000 DISTINCT random non-existent codes (Lesson 4.3 Demo 3, Scenario 2), a Negative Cache sharing the positive LRU causes LRU Eviction Flooding: each distinct 404 misses negative cache, hits DB, AND writes a 404 entry that evicts hot positive links (GoodHit crashes 83.1% -> 39.5%, real DB reads jump 3,381 -> 12,097, total evictions = 39,543, latency 63.4 ms). The 3-layer fix: (1) strict syntax regex rejects malformed paths upfront (4,596 blocked at zero DB cost); (2) Bloom Filter (Bloom 1970: 9.59 bits/link at 1% FPR, 0% mathematical false negatives) blocks 25,175 junk lookups, cutting DB(junk) from 30,000 down to 229 (-99.2%, 13.2 ms), placed at Origin/Redis (NEVER inside Cloudflare Workers, whose 128 MB isolate RAM limit cannot fit even 100M links = 114.3 MiB + runtime overhead, let alone 6B links = 6.70 GiB). Two critical Bloom Filter write/lifecycle rules: (a) every newly created link MUST be recorded with 'BF.ADD' via the same write transaction/outbox or CDC pipeline as PostgreSQL INSERT — if you forget or drop 'BF.ADD', the Bloom Filter falsely blocks a real new link as 404 (an operational false negative!); (b) a standard Bloom Filter cannot delete entries (clearing a bit would corrupt other keys sharing that bit), so as deleted/expired links accumulate and drive FPR up, you must periodically rebuild the filter from live DB rows (e.g., double-buffered swap); (3) a separate short-TTL (30-60s) Negative LRU protects GoodHit (stays 83.1%), uses Redis Cluster hash tags 'pos:{code}' / 'neg:{code}' so MGET/DEL pipelines stay on one slot without CROSSSLOT errors, and ALWAYS executes 'DEL neg:{code}' when a new custom alias is created (otherwise a user who probed '/OpenDay26' before creating it gets stuck on a cached 404!). The most tempting wrong option is D: without a Bloom Filter, 30,000 distinct random codes STILL hit DB 25,404 times (separate LRU only protects GoodHit, not DB saturation!), omitting '{code}' hash tags triggers CROSSSLOT errors in multi-key Redis Cluster ops, and skipping 'DEL neg:{code}' leaves newly registered aliases returning 404 until TTL expires. In C, Bloom Filters have 0% false NEGATIVES (as long as BF.ADD stays in sync with INSERT — only controlled false POSITIVES like 1% fall through safely to DB), and distinct random codes never hit Negative Cache on first sight! Source measurements: Lesson 4.3 Demo 3 (chay/sysd-4-3-doc-nhanh/03-cache-am-va-bloom-filter.txt).|||A đúng ở mọi chi tiết. Dưới đợt quét 30.000 mã rác ngẫu nhiên KHÁC NHAU (Bài 4.3 Demo 3, Kịch bản 2), Cache âm dùng chung LRU với link thật gây lũ đẩy sạch LRU (LRU Eviction Flooding): mỗi mã 404 khác nhau vừa trượt cache âm, vừa chọc DB, vừa ghi đè đẩy link nóng thật ra khỏi RAM (GoodHit sập 83,1% -> 39,5%, DB của khách thật vọt 3.381 -> 12.097, 39.543 lần đẩy, mất 63,4 ms). Phòng thủ 3 lớp: (1) lọc cú pháp regex chặt loại sớm đường dẫn sai chuẩn (chặn 4.596 lượt với 0 tải DB); (2) Bloom Filter (Bloom 1970: 9,59 bit/link ở 1% FPR, 0% sai âm về mặt toán học) chặn 25.175 lượt rác, kéo DB(rác) từ 30.000 xuống 229 (-99,2%, 13,2 ms), đặt ở Origin/Redis (KHÔNG đặt trong Cloudflare Worker có trần 128 MB RAM/isolate — ngay cả 100 triệu link đã tốn 114,3 MiB + overhead runtime, chưa nói 6 tỉ link = 6,70 GiB). Hai luật vận hành bắt buộc cho Bloom Filter: (a) mỗi link mới tạo BẮT BUỘC phải gọi 'BF.ADD' gắn cùng transaction/outbox hoặc luồng CDC với câu INSERT vào PostgreSQL — nếu quên hoặc rớt 'BF.ADD', link mới sẽ bị Bloom chặn nhầm thành 404 (tự gây false negative ở tầng vận hành!); (b) Bloom Filter chuẩn không xoá được từng phần tử (tắt một bit sẽ làm hỏng các khoá khác dùng chung bit đó), nên khi tỉ lệ link bị xoá/hết hạn tăng cao đẩy FPR lên, phải rebuild định kỳ từ bảng link đang sống (vd dựng bản mới song song rồi tráo); (3) Negative LRU tách riêng TTL ngắn (30-60 giây) giữ GoodHit nguyên 83,1%, dùng hash tag Redis Cluster 'pos:{code}' / 'neg:{code}' để lệnh nhiều khoá không dính lỗi CROSSSLOT, và BẮT BUỘC gọi 'DEL neg:{code}' ngay khi tạo alias mới (nếu không, ai lỡ bấm thử '/OpenDay26' trước lúc tạo sẽ kẹt 404!). Phương án dễ chọn nhầm nhất là D: thiếu Bloom Filter thì 30.000 mã ngẫu nhiên khác nhau VẪN chọc DB tới 25.404 lần (LRU tách chỉ cứu GoodHit chứ không cứu DB!), bỏ hash tag '{code}' gây lỗi CROSSSLOT trên Redis Cluster, còn quên 'DEL neg:{code}' làm alias mới đăng ký trả 404 tới khi hết TTL. Ở C, Bloom Filter có 0% sai ÂM (miễn là BF.ADD luôn đồng bộ với INSERT — chỉ có sai DƯƠNG nhỏ như 1% rơi an toàn xuống DB), và mã ngẫu nhiên mới tinh không bao giờ trúng cache âm ở lần đầu! Nguồn số liệu: Bài 4.3 Demo 3 (chay/sysd-4-3-doc-nhanh/03-cache-am-va-bloom-filter.txt)."
          },
          {
            "question": "At 10B clicks/mo (38,580 peak clicks/s, 320 B/raw event), storing 1 year of raw clicks in PostgreSQL OLTP balloons to ~66.36 TiB/replica (assumed 1.9x heap+index) with hot write locks. A teammate migrates analytics to ClickHouse (MergeTree) but: (1) fires 1 synchronous HTTP INSERT from each Edge Worker per click (38,580 INSERT/s); (2) queries raw events for every dashboard chart without bot filtering or retry deduplication; (3) stores unsalted 'SHA-256(client_ip)' forever to count unique visitors 'privately'. Which architecture fixes ALL three?|||Ở quy mô 10 tỉ lượt bấm/tháng (đỉnh 38.580 click/giây, 320 B/sự kiện thô), lưu 1 năm click thô trên PostgreSQL OLTP phình tới ~66,36 TiB/bản sao (giả định phình 1,9x heap+chỉ mục) kèm khoá ghi dòng nóng. Đồng đội chuyển thống kê sang ClickHouse (MergeTree) nhưng: (1) bắn thẳng từng lệnh HTTP INSERT từ mỗi Edge Worker theo từng click (38.580 INSERT/s); (2) quét thẳng bảng thô cho mọi biểu đồ dashboard mà không lọc bot hay khử trùng retry; (3) lưu 'SHA-256(client_ip)' không muối vĩnh viễn để đếm khách duy nhất 'ẩn danh'. Kiến trúc nào sửa đúng CẢ ba?",
            "options": [
              "(1) Keep 38,580 single-row INSERT/s straight into ClickHouse because MergeTree is append-only and handles single-row inserts with no part overhead; (2) query raw events using a secondary index on 'code'; (3) keep unsalted 'SHA-256(client_ip)' because SHA-256 cannot be reversed for IPv4.|||(1) Giữ 38.580 INSERT đơn lẻ/giây thẳng vào ClickHouse vì MergeTree chỉ ghi thêm và xử lý chèn từng dòng không tốn chi phí mảnh đĩa; (2) quét bảng thô kèm chỉ mục phụ trên 'code'; (3) giữ 'SHA-256(client_ip)' không muối vì SHA-256 không thể dò ngược IPv4.",
              "(1) Keep click counting inside PostgreSQL via synchronous 'UPDATE links SET clicks = clicks + 1' on every redirect and add a B-tree index on 'clicked_at' for dashboards; (2) filter bots inside the SQL SELECT query at read time; (3) store raw IPv4 encrypted with a static AES key forever.|||(1) Giữ đếm click trong PostgreSQL bằng 'UPDATE links SET clicks = clicks + 1' đồng bộ ở mỗi lượt redirect và thêm B-tree trên 'clicked_at' cho dashboard; (2) lọc bot ngay trong câu SELECT lúc đọc; (3) lưu IPv4 thô mã hoá bằng khoá AES cố định vĩnh viễn.",
              "(1) Point Edge 'waitUntil()' straight at ClickHouse HTTP (no Kafka/queue) so zero events drop during ClickHouse restarts; (2) rely solely on ClickHouse 'ReplacingMergeTree' assuming dashboards never see duplicates before background merges; (3) run exact 'COUNT(DISTINCT raw_ip)' over 5 years.|||(1) Trỏ thẳng Edge 'waitUntil()' vào cổng HTTP của ClickHouse (bỏ Kafka/hàng đợi) để không mất sự kiện khi ClickHouse khởi động lại; (2) chỉ dựa vào 'ReplacingMergeTree' vì dashboard sẽ không thấy dòng trùng trước lúc gộp nền; (3) chạy 'COUNT(DISTINCT raw_ip)' chính xác suốt 5 năm.",
              "(1) Buffer via Kafka/queue + micro-batch 10,000 rows/INSERT (3.9/s, avoiding 'Too many parts'; or ClickHouse async_insert=1 when only batching); (2) filter bots + dedup 'event_id', set 'TTL 90 DAY' (~1.09 TiB) + MV/AggregatingMergeTree rollups (68.6x faster, return 'asOf'); (3) hash IPv4 with a rotating secret salt.|||(1) Đệm qua Kafka/hàng đợi + gom lô 10.000 dòng/INSERT (3,9/s, tránh 'Too many parts'; hoặc async_insert=1 khi chỉ cần gom batch); (2) lọc bot + khử trùng 'event_id', đặt 'TTL 90 DAY' (~1,09 TiB) + MV/AggregatingMergeTree rollup (nhanh 68,6x, trả 'asOf'); (3) băm IPv4 bằng muối bí mật xoay vòng."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right on all three points. (1) ClickHouse MergeTree creates a disk part on EVERY INSERT — firing 38,580 single-row INSERT/s triggers 'Too many parts' rejections and crashes ingestion! Use Kafka/a durable queue (Edge waitUntil() -> Ingest/Kafka -> Worker, micro-batching 10,000 rows = 3.9 INSERT/s) when you need an external durability buffer so clicks are not dropped during ClickHouse restarts or spikes. If you only need server-side batching without running Kafka, use ClickHouse's built-in 'async_insert=1, wait_for_async_insert=1' — the trade-off is no external buffer if ClickHouse is down, plus higher insert tail latency while waiting for the server flush window when 'wait_for_async_insert=1' (whereas 'wait_for_async_insert=0' returns faster but risks silent data loss if ClickHouse crashes before flushing). (2) At assumed 8x columnar compression, 90-day raw retention shrinks 1-year PG OLTP (~66.36 TiB/replica) to ~1.09 TiB/replica (+ ~134.1 GiB/yr rollup). In Lesson 4.4 Demo 1 (20,000 SQLite events including 4,445 bots & retries), batching + bot filtering + event_id dedup was 1.9x faster on write, compressed 14,845 real clicks into 1,147 hourly rollup rows, and sped up 100 dashboard queries 68.6x (460.5 ms raw with inflated 12,030 count -> 6.7 ms rollup with exact 8,943 real clicks). Note that ClickHouse Materialized Views process only newly inserted batches into AggregatingMergeTree (using uniqState/uniqMerge sketches) and APIs return an 'asOf' timestamp for eventual consistency. (3) IPv4 has only 2^32 (~4.29B) possible addresses — an attacker can precompute a rainbow table of unsalted SHA-256(ipv4) in minutes! Hashing with a rotating secret salt (HMAC-SHA256(ip, secret_salt)) discarded after each rotation window protects privacy (trading off cross-window unique visitor stitching). The most tempting wrong option is C: bypassing a queue drops clicks whenever ClickHouse restarts (even with async_insert!), and ReplacingMergeTree only deduplicates asynchronously during background merges (queries without FINAL still see duplicates). In A, 38,580 unbatched single-row INSERT/s kills ClickHouse with 'Too many parts' and unsalted SHA-256(ipv4) is trivial to reverse. Source measurements: Lesson 4.4 Demo 1 (chay/sysd-4-4-thong-ke-chong-lam-dung/01-pipeline-click-va-clickhouse.txt).|||D đúng ở cả ba ý. (1) MergeTree của ClickHouse tạo một mảnh (part) đĩa mới cho MỖI câu INSERT — bắn 38.580 INSERT đơn lẻ/giây sẽ dính lỗi 'Too many parts' và sập nạp dữ liệu! Dùng Kafka/hàng đợi bền vững (Edge waitUntil() -> Ingest/Kafka -> Worker, gom lô 10.000 dòng = 3,9 INSERT/s) khi cần lớp đệm ngoài để không rớt click lúc ClickHouse khởi động lại hoặc tải tăng đột biến. Nếu chỉ cần gom batch mà không muốn dựng Kafka, hãy dùng tính năng gom phía server 'async_insert=1, wait_for_async_insert=1' của ClickHouse — đánh đổi là không có bộ đệm bền vững ngoài khi ClickHouse chết, đồng thời độ trễ đuôi của lệnh ghi tăng do phải chờ cửa sổ flush khi đặt 'wait_for_async_insert=1' (còn đặt 'wait_for_async_insert=0' thì phản hồi nhanh hơn nhưng có nguy cơ mất dữ liệu âm thầm nếu ClickHouse sập trước lúc flush). (2) Với giả định nén cột 8x, giữ thô 90 ngày kéo dung lượng từ ~66,36 TiB/bản sao của PG OLTP (1 năm) xuống ~1,09 TiB/bản sao (+ ~134,1 GiB/năm bảng rollup). Ở Demo 1 Bài 4.4 (20.000 sự kiện trên SQLite gồm 4.445 bot & retry trùng), gom lô + lọc bot + khử trùng event_id ghi nhanh hơn 1,9x, nén 14.845 click thật thành 1.147 dòng rollup theo giờ, và tăng tốc 100 truy vấn dashboard 68,6x (quét thô 460,5 ms báo ảo 12.030 click -> đọc rollup 6,7 ms đúng 8.943 click thật). Lưu ý Materialized View của ClickHouse chỉ xử lý lô INSERT mới đổ vào AggregatingMergeTree (dùng sketch uniqState/uniqMerge) và API trả trường 'asOf' để báo độ trễ nhất quán sau. (3) IPv4 chỉ có 2^32 (~4,29 tỉ) địa chỉ — kẻ xấu tính bảng tra ngược SHA-256(ipv4) không muối chỉ trong vài phút! Băm với muối bí mật xoay vòng (HMAC-SHA256(ip, secret_salt)) rồi huỷ muối sau chu kỳ mới bảo vệ quyền riêng tư (đánh đổi không ghép khách duy nhất xuyên chu kỳ xoay muối). Phương án dễ chọn nhầm nhất là C: bỏ hàng đợi làm rớt sạch click lúc ClickHouse khởi động lại (kể cả khi bật async_insert!), còn ReplacingMergeTree chỉ gộp trùng bất đồng bộ khi merge nền (truy vấn thường không FINAL vẫn thấy dòng trùng). Ở A, 38.580 INSERT lẻ không gom/s làm chết ClickHouse vì 'Too many parts' và SHA-256(ipv4) không muối dò ngược rất dễ. Nguồn số liệu: Bài 4.4 Demo 1 (chay/sysd-4-4-thong-ke-chong-lam-dung/01-pipeline-click-va-clickhouse.txt)."
          },
          {
            "question": "On POST /v1/links, four real incidents hit FlyerLink/LinkScale: (1) on campus Wi-Fi NAT (1 IP, 40 students, 80 req/min), a naive 20/min/IP limit blocks 75.0% (60/80) of legitimate students; (2) one student's 'while(true)' loop fires 50 identical URLs while a 50-IP x 50-new-account botnet blasts 150 rotating subdomains of one phishing 'eTLD+1'; (3) a link passing creation scan cleanly switches destination to phishing 2 hours later (Bait-and-Switch), while attackers also abuse hop-2 redirects to internal IP '10.0.0.15' (redirect SSRF) and DNS returning a public IP at check time then an internal IP at connect time (DNS Rebinding TOCTOU); (4) a teammate adds synchronous 'fetch(longUrl)' inside Express and sets 'app.set(\"trust proxy\", true)'. Which defense stops ALL four safely?|||Trên endpoint POST /v1/links, bốn sự cố thật đồng loạt đánh vào FlyerLink/LinkScale: (1) trên Wi-Fi NAT giảng đường (1 IP, 40 sinh viên, 80 req/phút), chặn thuần IP 20/phút chặn oan 75,0% (60/80) sinh viên thật; (2) một sinh viên dính lỗi 'while(true)' gửi 50 lần cùng URL trong khi botnet 50 IP x 50 tài khoản mới xả 150 subdomain xoay vòng của cùng một tên miền gốc 'eTLD+1' lừa đảo; (3) một link vượt qua kiểm tra lúc tạo đổi đích sang trang lừa đảo sau 2 giờ (Bait-and-Switch), đồng thời kẻ xấu còn lợi dụng redirect hop-2 trỏ về IP nội bộ '10.0.0.15' (SSRF qua redirect) và DNS trả IP công khai lúc kiểm tra rồi trả IP nội bộ lúc kết nối thật (DNS Rebinding TOCTOU); (4) đồng đội gắn 'fetch(longUrl)' đồng bộ ngay trong Express và bật 'app.set(\"trust proxy\", true)'. Hệ phòng thủ nào chặn sạch CẢ bốn an toàn?",
            "options": [
              "Run synchronous 'fetch(longUrl)' inside Express (30s timeout) to inspect final HTML and catch redirect SSRF/DNS Rebinding before returning 201, enable 'app.set(\"trust proxy\", true)' so X-Forwarded-For separates students behind campus NAT, and rate-limit purely by user_id at 20/min while skipping eTLD+1 checks.|||Chạy 'fetch(longUrl)' đồng bộ ngay trong Express (timeout 30 giây) để soi HTML đích và bắt SSRF qua redirect/DNS Rebinding trước khi trả 201, bật 'app.set(\"trust proxy\", true)' để tách từng sinh viên qua X-Forwarded-For sau Wi-Fi NAT, và chỉ rate-limit theo user_id 20/phút mà bỏ qua kiểm tra eTLD+1.",
              "Keep a strict 20/min/IP limit across campus NAT, scan DNS and blocklists once synchronously at creation time (skipping post-creation re-scans since clean URLs stay clean), and let dev/staging workers share prod R2 and purge credentials so anti-phishing tests match production behavior.|||Giữ chặn chặt 20/phút/IP trên Wi-Fi NAT, chỉ quét DNS và blocklist một lần đồng bộ lúc tạo link (bỏ tái quét sau khi tạo vì link sạch sẽ giữ sạch), và cho worker dev/staging dùng chung khoá R2 cùng quyền purge production để test chống phishing sát thực tế.",
              "Layer 1 sync (<5 ms, no external fetch -> 422/quarantine) + Layer 2 isolated worker (re-check IP per redirect hop; pin resolved IP/socket lookup hook + no-VPC egress against DNS Rebinding; spike re-scans -> 451 purge + Sandbox Guard); dedup-before-INCR, NAT IP headroom, eTLD+1 velocity, explicit hop 'trust proxy'.|||Lớp 1 đồng bộ (<5 ms, không fetch ngoài -> 422/cách ly) + Lớp 2 worker cô lập (kiểm IP mọi hop redirect; ghim IP/hook lookup socket + mạng không VPC chống DNS Rebinding; tái quét đột biến -> purge 451 + Sandbox Guard); dedup trước INCR, nới trần NAT IP, chặn tốc độ eTLD+1 và số hop tường minh cho 'trust proxy'.",
              "Use global cross-tenant URL deduplication to neutralize 'while(true)', rate-limit target URLs by full hostname ('sub1.evil.invalid') rather than eTLD+1, run Layer 2 async scans once at t=0 inside the same Express container sharing VPC metadata access, and keep 'app.set(\"trust proxy\", true)'.|||Dùng gộp trùng URL toàn cục giữa mọi user để dập lỗi 'while(true)', giới hạn tốc độ tên miền đích theo tên miền đầy đủ ('sub1.evil.invalid') thay vì eTLD+1, chạy quét Lớp 2 một lần lúc t=0 ngay trong cùng container Express dùng chung quyền mạng nội bộ VPC, và giữ 'app.set(\"trust proxy\", true)'."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right on all four defenses. (1) Synchronous fetch(longUrl) inside Express breaks write SLO (< 150 ms), risks Cloudflare 524 timeouts (~100-125s), and exposes VPC/cloud metadata to SSRF. Instead, Layer 1 sync runs purely locally in < 5 ms (0.082 ms/URL in Lesson 4.4 Demo 2: rejecting XSS/private IP/userinfo/self-loop/blocklist hash-prefix with 422 and quarantining Punycode & typosquatting like 'labf1ow.edu.vn'), while Layer 2 isolated async workers separate TWO distinct SSRF threats: (a) Redirect SSRF (e.g., a hop-2 redirect pointing to internal IP 10.0.0.15 / 10.0.1.8) -> follow redirects manually and re-validate the resolved IP at EVERY hop; (b) DNS Rebinding (TOCTOU, where DNS returns a public IP during validation then flips to an internal/metadata IP at connect time) -> resolve DNS ONCE, validate the IP, and pin that exact IP when opening the connection (or check inside the socket/agent 'lookup' hook) AND run the worker in an isolated egress network with zero routes to cloud metadata or VPC subnets. Layer 2 also re-scans on click spikes or schedule (catching t=2h Bait-and-Switch c12Bait/f10Bait and firing reverse 451 Active Purge), protected by a Sandbox Guard blocking non-prod jobs from touching prod (cuongthai.com 10/10/2026 lesson). (2) Multi-dimensional create rate limits run per-user URL dedup BEFORE incrementing counters (stopping 'while(true)' 49/50 reuses with 0 DB bloat & 0 NAT burn), raise authenticated NAT IP headroom (dropping campus Wi-Fi false blocks from 75.0% -> 0.0% in 4.4 Demo 3 and 66.7% -> 0.0% in Lab 4), apply new-account Trust Ramp-up (< 24h), and cap Target Domain Velocity by eTLD+1 using the Public Suffix List (blocking 135/150 botnet requests across 50 IPs x 150 rotating subdomains — as an illustrative cost assumption in Demo 4.4/03 at 500k spam links/h = 12M/day, unfiltered spam would add ~9.2 GiB/day PG bloat [12M x 500 B x 1.65 B-tree overhead] and ~$3,000/day in assumed deep-scan costs [12M URLs/day x $0.25/1,000 URLs]). Finally, NEVER set 'trust proxy: true' (attackers forge X-Forwarded-For to bypass IP limits); configure the exact trusted proxy hop count (e.g., 2 for Cloudflare -> nginx). The most tempting wrong option is D: global dedup breaks multi-tenant link lifecycle, limiting by full FQDN lets 150 rotating subdomains slip right through, scanning only at t=0 misses Bait-and-Switch, and running inside the Express container keeps VPC SSRF blast radius wide open! Source measurements: Lesson 4.4 Demos 2-3 (chay/sysd-4-4-thong-ke-chong-lam-dung/02..03.txt) & Lab 4 Gate 4 (chay/sysd-4-5-lab/02-loi-giai-tham-khao.txt).|||C đúng ở cả bốn tuyến phòng thủ. (1) Gọi fetch(longUrl) đồng bộ ngay trong Express làm vỡ SLO ghi (< 150 ms), dễ dính lỗi 524 Cloudflare (~100-125 giây) và mở toang lỗ hổng SSRF vào mạng nội bộ/cloud metadata. Thay vào đó, Lớp 1 đồng bộ chỉ chạy cục bộ < 5 ms (đo 0,082 ms/URL ở Demo 2 Bài 4.4: chặn 422 XSS/IP riêng/userinfo/vòng lặp/hash-prefix blocklist và cách ly Punycode cùng typosquatting như 'labf1ow.edu.vn'), còn worker Lớp 2 bất đồng bộ cô lập xử lý tách bạch HAI cơ chế SSRF khác nhau: (a) SSRF qua redirect (vd hop-2 chuyển hướng về IP nội bộ 10.0.0.15 / 10.0.1.8) -> tự theo redirect thủ công và kiểm lại IP phân giải ở MỌI hop; (b) DNS Rebinding (lỗi TOCTOU: DNS trả IP công khai lúc kiểm tra rồi đổi sang IP nội bộ/metadata lúc kết nối thật) -> phân giải DNS MỘT lần, kiểm IP, rồi ghim đúng IP đó khi connect (hoặc kiểm tra ngay trong hook 'lookup' của socket) ĐỒNG THỜI chạy worker trong mạng egress cô lập không có đường tới VPC hay cloud metadata. Lớp 2 còn tái quét khi đột biến click hoặc theo lịch (bắt sống Bait-and-Switch lúc t=2h của c12Bait/f10Bait rồi phát Active Purge 451 ngược chiều), được bảo vệ bằng Sandbox Guard cấm máy dev/staging chạm production (bài học 10/10/2026 của cuongthai.com). (2) Rate limit tạo link đa chiều chạy khử trùng URL theo user TRƯỚC khi tăng bộ đếm (tái sử dụng 49/50 lượt của 'while(true)' với 0 phình DB và 0 đốt trần NAT), nới trần IP NAT cho user đã đăng nhập (hạ chặn oan Wi-Fi giảng đường từ 75,0% -> 0,0% ở Demo 3 Bài 4.4 và 66,7% -> 0,0% ở Lab 4), áp Trust Ramp-up cho tài khoản mới (< 24h), và chặn Target Domain Velocity theo eTLD+1 dùng Public Suffix List (chặn 135/150 lượt botnet qua 50 IP x 150 subdomain xoay vòng — theo giả định minh hoạ ở Demo 4.4/03 với 500.000 link spam/giờ = 12 triệu/ngày, nếu để lọt sẽ làm phình ~9,2 GiB/ngày đĩa PG [12 triệu x 500 B x 1,65 hệ số B-tree] và tốn ~$3.000/ngày chi phí quét sâu giả định [12 triệu URL/ngày x $0,25/1.000 URL]). Cuối cùng, TUYỆT ĐỐI không bật 'trust proxy: true' (kẻ xấu giả mạo header X-Forwarded-For để lách trần IP); phải khai báo đúng số bước proxy tin cậy (vd 2 cho Cloudflare -> nginx). Phương án dễ chọn nhầm nhất là D: gộp trùng toàn cục làm vỡ vòng đời nhiều bên, giới hạn theo tên miền đầy đủ để lọt sạch 150 subdomain xoay vòng, chỉ quét lúc t=0 bỏ lọt Bait-and-Switch, và chạy ngay trong container Express giữ nguyên bán kính sát thương SSRF vào VPC! Nguồn số liệu: Bài 4.4 Demo 2-3 (chay/sysd-4-4-thong-ke-chong-lam-dung/02..03.txt) và Cửa 4 Lab 4 (chay/sysd-4-5-lab/02-loi-giai-tham-khao.txt)."
          }
        ]
      },
    },
  ],
};
