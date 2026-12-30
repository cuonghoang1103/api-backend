/**
 * system-design — Chapter 9 — Case study: ticket booking without double-booking / Chương 9 — Case study: đặt vé chống double-booking
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-system-design/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-07T05:47. GIỮ slug + title chương (seeder neo bằng chúng).
 */
import G09_1 from './giang/sysd-09-1.mjs';
import G09_2 from './giang/sysd-09-2.mjs';
import G09_3 from './giang/sysd-09-3.mjs';
import G09_4 from './giang/sysd-09-4.mjs';
import G09_5 from './giang/sysd-09-5.mjs';

export default {
  title: "Chapter 9 — Case study: ticket booking without double-booking|||Chương 9 — Case study: đặt vé chống double-booking",
  description: "Nếu đã học api-design Ch11.4: đặt lịch và khoá — ở đây là mở bán vé với hàng trăm nghìn người cùng bấm.",
  lessons: [
    {
      title: "9.1 — The problem: inventory, holds and the flash-sale spike|||9.1 — Bài toán: tồn kho, giữ chỗ và cú sốc mở bán",
      slug: "sysd-9-1-bai-toan",
      type: "LESSON",
      isFreePreview: true,
      description: "Phân tích kiến trúc bài toán đặt vé chống double-booking ở quy mô mở bán đột biến (flash-sale spike): bài học Ticketmaster 2022, ghế có số vs vé không số, giữ chỗ có hạn (timed hold), ước lượng tải–chi phí và dựng thử bộ giữ chỗ trên node:sqlite.",
      content: `
${G09_1}
<div class="ml-en">
<span class="eyebrow">Chapter 9 · Lesson 9.1 · Case study: ticket booking without double-booking</span>
<h2>The problem behind flash-sale ticketing: finite inventory, timed holds, and a 3,000× opening-minute spike</h2>
<p class="lead">In Chapter 8 you built a financial ledger where money can never vanish or double-spend. In <strong>Chapter 9 (Ticket Booking without Double-Booking)</strong>, we collide with a brutally physical constraint: <strong>strictly finite inventory under an extreme opening-minute spike</strong>. When 180,000 fans click &quot;Buy&quot; at 10:00:00 for 20,000 seats, every naive CRUD pattern breaks simultaneously. In this lesson you will unpack why flash-sale drops collapse (including the qualitative lessons from the November 2022 Ticketmaster presale overload), model spike traffic, ghost inventory, and monthly infrastructure costs with runnable code, compare <strong>Assigned Seating</strong> vs. <strong>General Admission</strong> contention and payload physics, and build a working dual-inventory <strong>Timed Hold</strong> engine on <code>node:sqlite</code> with lazy expiration, an active sweeper, and per-user anti-hoarding caps.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/api-design/learn?lessonSlug=api-11-4-dat-lich">API &amp; System Design — 11.6 Interview: designing a booking/scheduling API</a> (plus concurrency lock fundamentals in <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-5-4-backend">Operating Systems for Developers — 5.4</a> and <a href="/courses/postgresql/learn?lessonSlug=postgresql-11-4-khoa-deadlock">PostgreSQL — 11.4</a>): basic scheduling API contracts, why naive read-then-write causes double-booking on a single slot, and intro row locking. We will <strong>not</strong> repeat those <code>seats(A7)</code> or 1-on-1 appointment examples here — instead, this lesson goes deep into <strong>flash-sale system physics</strong>: extreme spike ratios, read-vs-write plane separation, Assigned Seating vs. General Admission data models, timed-hold TTL economics, hold-hoarding attacks, and building a dual-inventory hold engine.</p></div>

<p>This lesson defines the exact problem space and data foundation for all of Chapter 9. Right after this, <a href="/courses/system-design/learn?lessonSlug=sysd-9-2-chong-trung">Lesson 9.2</a> implements the four database concurrency mechanisms (<code>UNIQUE</code> constraints, <code>SELECT ... FOR UPDATE SKIP LOCKED</code>, conditional <code>UPDATE ... WHERE available &gt; 0</code>, and PostgreSQL Exclusion constraints), <a href="/courses/system-design/learn?lessonSlug=sysd-9-3-hang-cho">Lesson 9.3</a> designs virtual waiting rooms and admission control (including Cloudflare Waiting Room and anti-bot tokens), <a href="/courses/system-design/learn?lessonSlug=sysd-9-4-thanh-toan-giu-cho">Lesson 9.4</a> builds the Hold → Pay → Confirm mini-saga with late-payment compensation and LabFlow room/equipment booking, and <a href="/courses/system-design/learn?lessonSlug=sysd-9-5-lab">Lesson 9.5</a> pulls everything into a hands-on lab. If you also want a companion full-stack project build alongside this architecture track, check out <a href="/courses/event-ticketing-system">Event Ticketing System</a> as optional extra reading.</p>

<h3>1. If you took api-design Ch11: from calm scheduling to the flash-sale spike — and the Ticketmaster 2022 lesson</h3>

<p>If you studied <strong>api-design Chapter 11</strong> (<a href="/courses/api-design/learn?lessonSlug=api-11-4-dat-lich">Lesson 11.6: Scheduling API</a>), you designed a calm reservation workflow: a student books a tutor or clinic slot, two people occasionally click the same hour, and an optimistic lock or unique index resolves the tie. Now multiply the crowd by ten thousand and compress an entire month of demand into <strong>sixty seconds</strong>. Everything changes:</p>
<ul>
  <li><strong>In calm scheduling</strong>, demand is spread across hours and days, buyers look at different time slots, and reading availability directly from PostgreSQL is fast enough.</li>
  <li><strong>In a flash-sale ticket drop</strong>, demand spikes thousands of times above the monthly average at one exact second, tens of thousands of buyers fight over the exact same front-row seats or standing tier, automated scalper bots hammer endpoints relentlessly, and checkout takes several minutes (entering card details, 3DS — <em>3-D Secure</em>, the bank cardholder authentication step via OTP or banking app — or bank QR confirmation) — far too long to keep a database transaction open.</li>
</ul>

<p><strong>Four everyday analogies to lock in how ticketing systems actually behave:</strong></p>
<ul>
  <li><strong>Flash-sale spike = The whole city waiting outside a 200-seat cinema door for 10:00:00:</strong> On an ordinary Tuesday, 2 people walk in per hour. At 10:00:00 on premiere morning, 20,000 people push through the exact same glass door at once. If you let everyone flood straight to the single ticket clerk, the door shatters before the clerk prints ticket #1.</li>
  <li><strong>Double-booking = Two guests walking into the cinema holding printed tickets for Seat A7:</strong> Once money has been taken and tickets issued, you cannot &quot;eventually reconcile&quot; two humans into one physical chair. Strict consistency on inventory allocation is non-negotiable.</li>
  <li><strong>Timed Hold (Reservation Lease) = Placing a 10-minute &quot;Reserved — paying at counter&quot; sign on a chair:</strong> You cannot force the entire cinema to freeze while one guest searches their wallet for cash. Instead, you put a temporary timed sign on their chosen seat. If they finish paying within 10 minutes, the seat becomes permanently theirs; if they vanish, staff pull the sign off and hand the seat to the next fan.</li>
  <li><strong>Ghost Inventory = 80 people throwing backpacks on seats and walking outside to take a phone call:</strong> Half the theater is physically empty, nobody has paid yet, yet the sign outside screams &quot;SOLD OUT&quot; — driving away genuine buyers until the timeout finally clears those backpacks.</li>
</ul>

<h4>Verified real-world collapse: Ticketmaster Taylor Swift tour presale (15 November 2022)</h4>
<div class="callout danger"><p><strong>When opening-minute demand meets scalper bots and coupled bottlenecks:</strong> On <strong>15 November 2022</strong>, Ticketmaster opened presales for Taylor Swift&apos;s tour and suffered a severe, highly publicized system overload. Massive simultaneous fan demand collided with a huge wave of automated scalper bot traffic (we keep the traffic scale qualitative here rather than quoting unverified secondary figures), overwhelming virtual queues, freezing seat selection and checkout flows, producing widespread timeouts, and forcing Ticketmaster to cancel the subsequent general public sale.</p>
<p><strong>Three structural lessons directly from that failure:</strong> (1) <strong>Monthly average load means nothing</strong> — a ticketing platform is idle 99% of the month and violently saturated in the opening minutes of a drop; (2) <strong>bots amplify both reads and writes</strong>, starving genuine buyers unless admission control and bot filtering stand <em>in front</em> of the inventory core (Lesson 9.3); and (3) <strong>reads (browsing seat maps) and writes (locking inventory) must be physically separated</strong> so fans refreshing the map never starve checkout transactions.</p></div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 · Edge, CDN &amp; Virtual Waiting Room (Lesson 9.3)</span><span class="lz-v">Absorbs the raw opening-minute flood before it touches your origin servers: filters bots, serves static seat-map layouts, and meters admitted buyers into checkout via signed queue tokens at a rate your database can safely survive.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · Cached Read Plane (This Lesson)</span><span class="lz-v">Serves high-frequency availability reads (<code>GET /availability</code>) from CDN/Redis snapshots (1–3s TTL, compact bitsets or zone summaries). Accepts 1–3 seconds of staleness so 50,000 read req/s never hit PostgreSQL.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · Timed Hold &amp; Inventory Core (Lessons 9.1 &amp; 9.2)</span><span class="lz-v">The strict-consistency heart. Enforces <code>0</code> double-bookings across Assigned Seats and General Admission pools via DB constraints/locks, issues short-lived <code>HELD</code> leases with server-side <code>expires_at</code>, and caps active holds per user against hoarding.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 · Async Payment, Expiry Sweeper &amp; Compensation (Lesson 9.4)</span><span class="lz-v">Coordinates external payment gateways (VNPay/MoMo/Stripe) <strong>outside</strong> DB locks, sweeps expired holds back into available stock, and executes automatic refunds if a late payment webhook arrives after a hold already expired.</span></div>
</div>

<div class="note-ct"><p><strong>Real-world connections (<code>cuongthai.com</code> &amp; LabFlow):</strong> Two operational facts you already know from <code>cuongthai.com</code> map directly onto ticketing architecture: (1) <strong>Cloudflare cuts any HTTP request running past ~100–125 seconds (HTTP 524)</strong> — so you can <em>never</em> keep a synchronous HTTP connection open while a buyer waits in a queue or types a bank OTP; both waiting rooms and payments must be short stateless requests plus polling/webhooks. (2) Inside <strong>CT Work</strong> on <code>cuongthai.com</code>, AI agents claim tasks using a time-bounded <strong>lease</strong> (with heartbeats) and a background sweeper scans every <strong>60 seconds</strong> to reclaim expired leases — that is the <em>exact same timed-hold + active-sweeper mechanism</em> used to reclaim abandoned tickets! And in your SWP391 / capstone project <strong>LabFlow</strong>, opening semester registration combines <strong>both</strong> inventory models at once: numbered lab rooms &amp; oscilloscopes (<code>Room A302 09:00–11:00</code>, <code>OSC-04</code>) alongside pooled unnumbered equipment (<code>20 identical Arduino IoT kits</code>).</p></div>

<h3>2. Numbers first, diagrams second: sizing the flash-sale spike, ghost inventory, and infrastructure cost</h3>

<p>Never draw boxes before putting numbers on the table. Three numbers decide your entire architecture: (1) the ratio between <strong>30-day average QPS</strong> and <strong>opening 10-second peak QPS</strong>, (2) how many active PostgreSQL connections the write spike demands under <strong>Little&apos;s Law (<code>L = λ × W</code></strong> — reviewed in <a href="/courses/system-design/learn?lessonSlug=sysd-1-2-nut-that">Lesson 1.2</a>), and (3) how much inventory freezes as <strong>ghost inventory</strong> across different Hold TTLs. Demo 1 (<code>chay/sysd-9-1-bai-toan/01-uoc-luong-flash-sale-va-chi-phi.mjs</code>) models three concrete scales with every assumption overridable via environment variables:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-9-1-bai-toan/01-uoc-luong-flash-sale-va-chi-phi.mjs (excerpt: spike math, Little&apos;s Law &amp; ghost inventory)</span>
const peak10sFans = sc.fans * PEAK_10S_SHARE;
const peakReadQps = (peak10sFans * READ_POLLS_PER_USER) / 10;
const peakWriteQps = (peak10sFans * WRITE_ATTEMPTS_PER_USER) / 10;
const spikeRatio = (peakReadQps + peakWriteQps) / avgMonthQps;

<span class="tok-comment">// Little&apos;s Law on the DB write path: L = lambda_write * W_seconds</span>
const connNeeded = peakWriteQps * (DB_TX_MS / 1000);

<span class="tok-comment">// Ghost inventory sell-through waves: r^k &lt;= 0.05 (to sell &gt;= 95% of seats)</span>
const r = Math.min(0.95, Math.max(0.05, HOLD_ABANDON_PCT / 100));
const waves = Math.ceil(Math.log(0.05) / Math.log(r));
const clearMinutes = waves * t.min;</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1 — all unit inputs in Parts A–C are explicit back-of-the-envelope modeling assumptions):</p>

<div class="out">=== PHAN A: QPS TRUNG BINH vs CU SOC MO BAN (FLASH-SALE SPIKE) ===
Gia dinh: 60s mo cong | 45% don vao 10s dinh | 4 luot doc + 1.2 luot bam giu cho/nguoi | DB tx = 25 ms | PG pool = 100
Kich ban                      | TB 30 ngay | Doc dinh/s | Ghi dinh/s | Ti so dinh/TB | Ket noi L=l*W | Trang thai PG
------------------------------+------------+------------+------------+---------------+---------------+------------------------
LabFlow (mo dang ky ky moi)   |       1.50 |        216 |         65 |          187x |           1.6 | DU SUC (chua tran pool)
San van dong (20k ghe)        |      12.36 |     32,400 |      9,720 |        3,407x |         243.0 | TRAN POOL 2.4x!
Sieu concert (60k ghe)        |      15.60 |     54,000 |     16,200 |        4,499x |         405.0 | TRAN POOL 4.0x!

=== PHAN B: TON KHO MA (GHOST INVENTORY) THEO TTL GIU CHO ===
Gia dinh: 20,000 ghe bi giu kin trong 30s dau | Ti le bo ngang thuong = 40% | Khi co bot/chon nham = 75%
TTL giu cho    | Ghe &quot;ma&quot; (thuong) |  Ghe &quot;ma&quot; (bot) | Uoc luong ban sach* | Nhan xet van hanh
---------------+-------------------+-----------------+---------------------+---------------------------------------
3 phut         |             8,000 |          15,000 |     12 phut (4 dot) | Qua gap: khach nhap OTP ngan hang de het han
7 phut         |             8,000 |          15,000 |     28 phut (4 dot) | Can bang cho flash sale: du nhap the/QR nhanh
10 phut        |             8,000 |          15,000 |     40 phut (4 dot) | Tieu chuan pho bien: du 3DS/OTP, it ton kho ma
15 phut        |             8,000 |          15,000 |     60 phut (4 dot) | Khoa ton kho lau; song xa hang dot 2 lon
30 phut        |             8,000 |          15,000 |    120 phut (4 dot) | NGUY HIEM: ghe trong bi an nua gio -&gt; bo mua
*Mo hinh uoc luong can tren: ceil(ln(0.05)/ln(r)) * TTL (gia dinh ghe nha ra duoc giu lai ngay va ti le bo ngang r khong doi qua cac dot — KHONG phai so do thuc!).

=== PHAN C: CHI PHI HA TANG 30 NGAY — CHAY CUM LON 24/7 vs NEN VUA + PHONG CHO BIEN ===
Gia dinh: 2 dot mo ban/thang (2h nong/dot) | Cum lon 24/7 = $2400/thang | Nen = $180/thang | Phong cho + CDN = $200/thang | Burst = $18/h
  1. Phuong an 1 — Giu cum lon chiu dinh 24/7:          $2,400.00/thang ($28,800.00/nam)
  2. Phuong an 2 — Nen vua + Phong cho bien + Burst:    $452.00/thang (nen $180 + bien $200 + 4h burst $72)
  =&gt; Tiet kiem: $1,948.00/thang (81.2%) — va DB luon duoc chan tai dinh trong gioi han pool.</div>

<div class="callout warn"><p><strong>Four architecture laws straight from those numbers:</strong> The inputs above (<code>45%</code> of first-minute demand packed into the opening 10 seconds, <code>4</code> seat-map polls + <code>1.2</code> hold attempts per fan, <code>25 ms</code> DB hold transaction, <code>100</code>-connection PG pool, <code>40%</code> abandonment, and cloud unit rates) are transparent modeling assumptions you can override in Practice 1. Four decisive conclusions fall out immediately:</p>
<ol>
  <li><strong>Monthly average QPS is a lethal lie:</strong> A 20,000-seat stadium event averages only <strong><code>12.36 req/s</code></strong> over 30 days — a single cheap VPS looks &quot;more than enough&quot;. Yet during the opening 10 seconds, load jumps <strong><code>3,407×</code></strong> to <code>32,400</code> reads/s + <code>9,720</code> writes/s! Meanwhile, LabFlow semester registration (<code>1,200</code> students) peaks at <code>65</code> writes/s → <code>L = 1.6</code> active DB connections, fitting easily on a single PostgreSQL node without a waiting room.</li>
  <li><strong>Database connection pool collapses long before CPU:</strong> At <code>9,720</code> hold writes/s × <code>0.025 s</code> = <strong><code>243.0</code></strong> simultaneous active transactions (and <code>405.0</code> for a 60k concert), direct writes overflow a <code>100</code>-connection pool by <strong><code>2.4×</code> to <code>4.0×</code></strong>. Every waiting transaction piles up in queues, latency explodes past 125 s, and Cloudflare drops requests with HTTP 524.</li>
  <li><strong>Hold TTL directly controls how long &quot;ghost seats&quot; stay invisible:</strong> With <code>40%</code> checkout abandonment, <code>8,000</code> out of <code>20,000</code> seats become ghost inventory after 30 seconds — and under bot hoarding (<code>75%</code>), <strong><code>15,000</code> seats vanish without a single dollar paid!</strong> Treat the Part B sell-through column (<code>12 / 28 / 40 / 60 / 120 minutes</code>) strictly as a <strong>simplified upper-bound analytical model</strong> (<code>ceil(ln(0.05) / ln(r)) × TTL</code>), <em>not</em> as empirical production measurements. It rests on two idealized assumptions: (a) every released seat is re-held immediately by the next waiting wave, and (b) the abandonment rate <code>r</code> stays constant across every wave. <strong>Do not quote &quot;40 minutes&quot; in an interview as a real benchmark</strong> — instead, use the formula to explain the mechanism: longer TTLs (like <code>30 min</code>) multiply expiry delays across waves and trigger painful secondary stampedes, whereas <strong><code>7–10 minutes</code></strong> balances human 3DS/bank OTP time against ghost-inventory lockup.</li>
  <li><strong>Pay for admission control, not idle iron:</strong> Keeping an oversized peak cluster alive 24/7 for two drops per month costs <strong><code>$2,400/month</code></strong> (<code>$28,800/year</code>). Running a modest baseline (<code>$180</code>) + edge waiting room/CDN (<code>$200</code>) + 4 hours of auto-scaled burst (<code>$72</code>) costs <strong><code>$452/month</code></strong> — saving <strong><code>81.2%</code></strong> while guaranteeing DB writes stay safely inside the pool ceiling.</li>
</ol></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — auto-scaling stateless Node.js pods during a flash sale without admission control makes the crash WORSE.</strong> When <strong>p99 latency</strong> (99th-percentile latency — meaning 99% of requests finish faster, while the slowest 1% sit above it) spikes at 10:00:05, a naive Kubernetes/autoscaler sees high request concurrency and spins up 40 more Express containers. Each container opens its own <strong>Prisma connection pool</strong> (the pool of pre-opened DB connections held by each container&apos;s Prisma ORM client) of 10–20 connections → 400–800 connections slam straight into the single primary PostgreSQL instance, triggering a <strong>lock convoy</strong> (a cascading pile-up where transactions queue behind the same lock and stall one another in a chain) and total outage. Always bound write concurrency <em>before</em> PostgreSQL — via a virtual waiting room (Lesson 9.3) plus <strong>PgBouncer</strong> (a lightweight connection pooler sitting in front of PostgreSQL that multiplexes hundreds of app connections onto a small fixed pool of DB backends) — instead of blindly adding app pods.</p></div>

<h3>3. Assigned seating vs. general admission: two inventory models, two completely different contention problems</h3>

<p>Many engineers treat &quot;ticket inventory&quot; as a single table design. That is a major mistake. In reality, booking platforms deal with <strong>two fundamentally different inventory models</strong> — and each fails under a completely different bottleneck:</p>

<table>
  <thead>
    <tr>
      <th>Dimension</th>
      <th>Assigned Seating (Numbered Seats)</th>
      <th>General Admission / GA (Unnumbered Pool)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Real-world examples</strong></td>
      <td>Concert VIP seats (<code>VIP-A01</code>), cinema chairs, flights, LabFlow room slots (<code>Room A302 09:00</code>) &amp; serialized oscilloscopes (<code>OSC-04</code>).</td>
      <td>Standing pit tickets (<code>GA-STANDING: 10,000</code>), festival passes, flash-sale e-commerce SKUs, LabFlow <code>20 identical Arduino kits</code>.</td>
    </tr>
    <tr>
      <td><strong>Unit of inventory</strong></td>
      <td>Each individual seat is a distinct row (<code>50,000</code> seats = <code>50,000</code> rows per event).</td>
      <td>A pooled counter row per tier/section (<code>5</code> tiers = <code>5</code> rows, or <code>5 × K</code> sharded bucket rows).</td>
    </tr>
    <tr>
      <td><strong>Primary contention bottleneck</strong></td>
      <td><strong>Stale-map collision storms:</strong> thousands of fans see the same front-row green dots on a cached seat map and all fire <code>POST /holds</code> for seat <code>A01</code> → massive <code>409 Conflict</code> retry loops.</td>
      <td><strong>Single hot counter row serialization:</strong> every buyer decrements the exact same <code>available_qty</code> row (just like the Hot Account row lock in <a href="/courses/system-design/learn?lessonSlug=sysd-8-1-so-cai">Lesson 8.1</a>!).</td>
    </tr>
    <tr>
      <td><strong>Read payload size</strong></td>
      <td>Heavy if sent naively as full JSON (<code>4+ MiB</code> for 50k seats); must split static layout (CDN forever) + dynamic <strong>2-bit status bitset</strong>.</td>
      <td>Tiny (<code>&lt; 1 KiB</code> JSON summary of remaining counts per tier, easily cached at edge for 1–3s).</td>
    </tr>
    <tr>
      <td><strong>Hold expiration cleanup</strong></td>
      <td>Self-heals immediately via <strong>Lazy Expiration</strong> on read/write (<code>status=&apos;HELD&apos; AND hold_expires_at &lt;= now</code>), backed by an Active Sweeper for reporting.</td>
      <td><strong>Active Sweeper is mandatory:</strong> because there is no specific seat ID to inspect, expired <code>held_qty</code> stays frozen until a sweeper adds it back to <code>available_qty</code>.</td>
    </tr>
    <tr>
      <td><strong>Peak-minute mitigation</strong></td>
      <td>Temporarily switch UI from manual seat-picker to <strong>Best-Available Allocation</strong> (user picks zone + quantity; server assigns next contiguous free seats).</td>
      <td><strong>Inventory Sharding (buckets):</strong> split <code>2,000</code> GA tickets into <code>10–20</code> bucket rows of <code>100–200</code> each + maintain an active-bucket / sold-out short-circuit flag.</td>
    </tr>
  </tbody>
</table>

<p>Let&apos;s prove all three physical effects with live code in Demo 2 (<code>chay/sysd-9-1-bai-toan/02-ghe-co-so-vs-ve-khong-so.mjs</code>): (A) manual seat-picking on a stale map vs. Best-Available, (B) single GA counter vs. 10 sharded buckets (with and without a sold-out short-circuit!), and (C) actual <code>Buffer.byteLength</code> + <code>zlib.gzipSync</code> payload measurements for 50,000 seats:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-9-1-bai-toan/02-ghe-co-so-vs-ve-khong-so.mjs (excerpt: 2-bit seat status bitset vs full JSON)</span>
const bitsetBytes = Math.ceil((totalSeats * 2) / 8); <span class="tok-comment">// 2 bits/seat: 00=AVAILABLE, 01=HELD, 10=SOLD, 11=BLOCKED</span>
const bitsetBuf = Buffer.alloc(bitsetBytes);
for (let i = 0; i &lt; totalSeats; i++) {
  const r = rng();
  const code = r &lt; 0.45 ? 0 : r &lt; 0.75 ? 1 : r &lt; 0.98 ? 2 : 3;
  const byteIdx = (i * 2) &gt;&gt; 3;          <span class="tok-comment">// bit offset i*2; &gt;&gt; 3 = integer divide by 8 -&gt; which byte (1 byte = 8 bits = 4 seats)</span>
  const shift = (i * 2) &amp; 7;             <span class="tok-comment">// &amp; 7 = modulo 8 -&gt; starting bit position inside that byte (0, 2, 4, or 6)</span>
  bitsetBuf[byteIdx] |= (code &lt;&lt; shift); <span class="tok-comment">// shift 2-bit code into its slot, then bitwise OR (|=) to preserve the other 3 seats</span>
}
const fullGzipBuf = zlib.gzipSync(fullJsonBuf);
const bitsetGzipBuf = zlib.gzipSync(bitsetBuf);</code></pre>

<p><strong>How 4 seats pack into 1 byte (worked example: Seat #5 → Byte 1, bits 2–3):</strong> Each seat has 4 states (<code>00</code>=AVAILABLE, <code>01</code>=HELD, <code>10</code>=SOLD, <code>11</code>=BLOCKED), so it only needs <strong>2 bits</strong>. Because 1 byte has 8 bits, <code>8 / 2 = 4</code> seats fit in every byte (seats <code>0–3</code> in byte <code>0</code>; seats <code>4–7</code> in byte <code>1</code>). Take <strong>seat <code>i = 5</code></strong> with status <code>SOLD</code> (<code>code = 2 = 10</code> in binary): its bit offset is <code>5 * 2 = 10</code>; <code>byteIdx = 10 &gt;&gt; 3 = Math.floor(10 / 8) = 1</code> (<strong>byte 1</strong>); <code>shift = 10 &amp; 7 = 10 % 8 = 2</code> (<strong>bits 2–3</strong>); <code>code &lt;&lt; 2</code> moves <code>10</code> left by 2 bits to <code>00001000</code>; and <code>|=</code> merges those 2 bits into <code>bitsetBuf[1]</code> without erasing seats 4, 6, or 7:</p>

<table>
  <thead>
    <tr>
      <th>Byte 1 bit positions</th>
      <th>Bits 7–6 (<code>shift = 6</code>)</th>
      <th>Bits 5–4 (<code>shift = 4</code>)</th>
      <th>Bits 3–2 (<code>shift = 2</code>)</th>
      <th>Bits 1–0 (<code>shift = 0</code>)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Seat packed here</strong></td>
      <td>Seat <code>i = 7</code></td>
      <td>Seat <code>i = 6</code></td>
      <td><strong>Seat <code>i = 5</code> → <code>10</code> (SOLD)</strong></td>
      <td>Seat <code>i = 4</code></td>
    </tr>
  </tbody>
</table>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1 — deterministic seeded simulation + live <code>zlib.gzipSync</code> measurement):</p>

<div class="out">=== PHAN A: GHE CO SO (5,000 NGUOI TRANH 200 GHE VIP) ===
  1. Tu bam ghe tren so do cache cu (50 nguoi/chu ky refresh):
     Da giu = 200/200 | Tong luot thu ghi = 3,328 | Dung ghe (409 Conflict) = 3,128 | TB 16.64 luot ghi / 1 ghe thanh cong
  2. He thong tu gan ghe tot nhat (Best-Available theo khu vuc):
     Da giu = 200/200 | Tong luot thu ghi = 200 | Dung ghe (409 Conflict) = 0 | TB 1.00 luot ghi / 1 ghe thanh cong
  =&gt; Best-Available giam 16.64x so luot ghi cham DB va loai bo 3,128 loi 409 Conflict gay bao retry!

=== PHAN B: VE KHONG SO / GA (5,000 NGUOI TRANH 2,000 VE) ===
  1. 1 dong dem chung (co ngat sold-out):          ban = 2,000 | tong ghi DB = 2,000 | tai dinh tren 1 dong = 2,000 (100% noi tiep)
  2. Chia 10 bucket + danh sach bucket con ve:  ban = 2,000 | tong ghi DB = 2,000 | min=200 / max=200 ghi/dong | chan nhanh sold-out=3,000
  3. BAY: Chia 10 bucket KHONG ngat sold-out:   ban = 2,000 | tong ghi DB = 32,245 | max=3,240 ghi/dong (het ve van quet du 10 bucket!)
  =&gt; Chia 10 bucket dung cach giam tai dinh moi dong 10.0x va ban dung 2,000/2,000 (0 ban vuot); quen co sold-out lam no 16.1x truy van DB!

=== PHAN C: DO KICH THUOC PAYLOAD SO DO GHE THAT (50,000 GHE, TRANG THAI PHAN TAN) ===
  1. JSON day du moi ghe:        4230.0 KiB tho  | 310.6 KiB sau gzip
  2. Bitset trang thai (2b/ghe): 12.21 KiB tho  | 10.20 KiB sau gzip (nho hon 30.5x sau gzip!)
  3. Tom tat so luong theo khu:  0.28 KiB tho  (dung cho GA / Best-Available)
  =&gt; Voi 100,000 luot tai so do/giay: JSON gzip ton 29.6 GiB/s vs Bitset gzip chi ton 0.97 GiB/s!</div>

<p>Pause and appreciate all three discoveries from Demo 2 — every one is a real production scar:</p>
<ol>
  <li><strong>Why major ticketing sites disable the interactive seat map during the first 10 minutes:</strong> When 5,000 buyers click front-row VIP seats on a cached map (refreshed every 50 buyers), selling <code>200</code> seats generates <code>3,328</code> write attempts and <strong><code>3,128</code> <code>409 Conflict</code> errors</strong> (<code>16.64</code> DB writes per seat sold!). Switching to <strong>Best-Available Allocation</strong> drops that to exactly <code>200</code> writes and <code>0</code> conflicts — a <strong><code>16.64×</code></strong> reduction in write amplification! (In Lesson 9.2 you will implement Best-Available cleanly in PostgreSQL using <code>SELECT ... FOR UPDATE SKIP LOCKED</code>.)</li>
  <li><strong>The hidden Sharded-Bucket Sold-Out Trap (Part B, line 3!):</strong> Splitting <code>2,000</code> GA tickets across <code>10</code> buckets with an active-bucket mask cuts single-row contention by exactly <strong><code>10.0×</code></strong> (<code>200</code> writes/bucket vs. <code>2,000</code>) with zero overselling. <em>However</em>, if you forget a fast sold-out / active-bucket short-circuit, the 3,000 fans who arrive after tickets sell out each loop across all 10 empty buckets looking for stock — exploding DB writes from <code>2,000</code> to <strong><code>32,245</code> (<code>16.1×</code> worse!)</strong> right when the event is already sold out!</li>
  <li><strong>Split static geometry from dynamic seat status (Part C):</strong> A stadium&apos;s physical seat coordinates (<code>x, y, row, col, zone, price</code>) almost never change during a drop — cache that JSON/SVG forever on Cloudflare CDN/R2! During the sale, poll only a <strong>2-bit status bitset</strong> ordered by seat index: <code>50,000</code> seats shrink from <code>4,230.0 KiB</code> raw / <code>310.6 KiB</code> gzipped down to <strong><code>12.21 KiB</code> raw / <code>10.20 KiB</code> gzipped (<code>30.5×</code> smaller!)</strong>, slashing 100k req/s egress bandwidth from <strong><code>29.6 GiB/s</code></strong> down to <strong><code>0.97 GiB/s</code></strong>!</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Trap — serving <code>SELECT * FROM seat_inventory WHERE event_id = $1</code> straight from PostgreSQL on every map load.</strong> Even if you optimize <code>POST /holds</code> perfectly, 32,400 fans polling a 50,000-row table every second will pin PostgreSQL at 100% CPU and burn tens of gigabytes per second of bandwidth. Always serve seat maps from an edge-cached compact bitset or zone summary (1–3s TTL); let the database enforce exact truth only when the user actually submits <code>POST /holds</code>.</p></div>

<h3>4. Timed holds: state machine, normalized schema, and choosing a TTL without shooting yourself in the foot</h3>

<p>Why does every serious booking system insert an explicit <strong><code>HELD</code> (timed lease)</strong> state between browsing and paying? Because human checkout takes <strong>60 to 300 seconds</strong> (entering card info, scanning a bank QR code, waiting for a 3DS/VNPay OTP SMS). As we proved in <a href="/courses/system-design/learn?lessonSlug=sysd-8-1-so-cai">Lesson 8.1</a> and <a href="/courses/system-design/learn?lessonSlug=sysd-8-2-luong-thanh-toan">Lesson 8.2</a>, you must <strong>never</strong> hold a PostgreSQL transaction or row lock open across external network calls or human think-time — a single 60-second transaction pins locks, blocks <code>VACUUM</code>, and exhausts the connection pool. Instead, reserving a seat takes a <strong>10-millisecond ACID write</strong> that stamps <code>status = &apos;HELD&apos;</code> and <code>expires_at = NOW() + INTERVAL &apos;10 minutes&apos;</code>, commits immediately, and frees the database connection while the buyer calmly pays.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">State 1 · AVAILABLE</span><span class="lz-t">Open for reservation</span><span class="lz-d">Visible as free on the cached bitset / zone summary. No user owns a lease yet.</span></div>
  <div class="lz-step"><span class="lz-k">State 2 · HELD (TTL)</span><span class="lz-t">Timed lease stamped in DB</span><span class="lz-d"><code>POST /holds</code> (with <code>Idempotency-Key</code>) commits in ~10 ms, sets server clock <code>expires_at = now + TTL</code>, and returns a checkout token.</span></div>
  <div class="lz-step"><span class="lz-k">State 3a · CONFIRMED / SOLD</span><span class="lz-t">Payment succeeds before deadline</span><span class="lz-d">Payment webhook verifies <code>status=&apos;ACTIVE&apos; AND expires_at &gt; now</code>, marks seat <code>SOLD</code> permanently, and issues e-ticket.</span></div>
  <div class="lz-step"><span class="lz-k">State 3b · EXPIRED / RELEASED</span><span class="lz-t">Timeout or user cancels</span><span class="lz-d">Lazy Expiration (on assigned seats) or Active Sweeper (on GA pools + cleanup) restores inventory to <code>AVAILABLE</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Edge · LATE PAYMENT</span><span class="lz-t">Webhook arrives after expiry</span><span class="lz-d">DB refuses to overwrite the new owner (<code>0</code> double-booking) and triggers automatic refund compensation (built in Lesson 9.4).</span></div>
</div>

<h4>Minimal production API contract</h4>
<p>Keep the booking API explicit, idempotent, and completely decoupled from payment-gateway latency:</p>
<pre><code class="language-text"><span class="tok-comment"># 1. High-QPS Cached Read Plane (CDN / Redis 1-3s s-maxage; NEVER hits primary PG per user)</span>
GET  /v1/events/:eventId/availability?mode=bitset|summary
  -&gt; 200 OK  Cache-Control: public, max-age=1, s-maxage=2, stale-while-revalidate=3

<span class="tok-comment"># 2. Create Timed Hold (requires signed Waiting Room token in Lesson 9.3 + Idempotency-Key)</span>
POST /v1/events/:eventId/holds
  Headers: Idempotency-Key: &lt;uuid&gt;, X-Admission-Token: &lt;signed-jwt&gt;
  Body:    { &quot;type&quot;: &quot;ASSIGNED&quot;, &quot;seatCodes&quot;: [&quot;VIP-A01&quot;] }
       or: { &quot;type&quot;: &quot;GA_POOL&quot;,  &quot;poolId&quot;: &quot;GA-STANDING&quot;, &quot;qty&quot;: 2 }
  -&gt; 201 Created  { &quot;holdId&quot;: &quot;HLD-...&quot;, &quot;displayExpiresAt&quot;: &quot;+8m&quot;, &quot;serverGraceSec&quot;: 60 }
  -&gt; 409 Conflict { &quot;code&quot;: &quot;SEAT_ALREADY_HELD&quot; }  (or 429 USER_HOLD_CAP_REACHED)

<span class="tok-comment"># 3. Explicit Release (when buyer clicks &quot;Back / Change seats&quot; — frees stock immediately!)</span>
DELETE /v1/holds/:holdId  -&gt; 204 No Content

<span class="tok-comment"># 4. Confirm Hold (called by internal Payment Webhook worker — NOT trusted from client!)</span>
POST /v1/internal/holds/:holdId/confirm
  -&gt; 200 OK { &quot;status&quot;: &quot;CONFIRMED&quot; }  |  409 { &quot;code&quot;: &quot;HOLD_EXPIRED_COMPENSATION_REFUND_REQUIRED&quot; }</code></pre>

<p><strong>Pro trick — the Server-Side Grace Window:</strong> Notice how <code>POST /holds</code> returns <code>displayExpiresAt = now + 8 min</code> to the browser countdown timer, while the database actually stores <code>expires_at = now + 9 min</code> (a 60-second hidden grace buffer). Why? If a legitimate buyer clicks &quot;Confirm OTP&quot; with 3 seconds left on screen and the bank gateway takes 8 seconds to deliver the webhook, the 60-second grace buffer absorbs the network jitter cleanly — slashing painful &quot;charged money but hold expired&quot; late-payment refunds without noticeably increasing ghost inventory!</p>

<h4>Normalized PostgreSQL DDL (dual inventory + partial unique invariant)</h4>
<p>Here is the target PostgreSQL schema separating Assigned Seats, General Admission pools, and the Timed Holds ledger. <em>(This PostgreSQL DDL block is illustrative and not executed directly here because the authoring environment has no PostgreSQL daemon running; the exact equivalent schema, constraints, and state transitions run live on <code>node:sqlite</code> in Demo 3 below.)</em></p>

<pre><code class="language-sql"><span class="tok-comment">-- Target PostgreSQL DDL (illustrative — equivalent schema runs live on node:sqlite in Demo 3)</span>
<span class="tok-keyword">CREATE TABLE</span> seat_inventory (
  event_id        <span class="tok-keyword">TEXT NOT NULL</span>,
  seat_code       <span class="tok-keyword">TEXT NOT NULL</span>,
  zone            <span class="tok-keyword">TEXT NOT NULL</span>,
  status          <span class="tok-keyword">TEXT NOT NULL CHECK</span> (status <span class="tok-keyword">IN</span> (<span class="tok-string">&apos;AVAILABLE&apos;</span>, <span class="tok-string">&apos;HELD&apos;</span>, <span class="tok-string">&apos;SOLD&apos;</span>)),
  hold_id         <span class="tok-keyword">UUID</span>,
  hold_expires_at <span class="tok-keyword">TIMESTAMPTZ</span>,
  owner_user_id   <span class="tok-keyword">TEXT</span>,
  <span class="tok-keyword">PRIMARY KEY</span> (event_id, seat_code)
);

<span class="tok-comment">-- General Admission / Pooled inventory (supports 1..K buckets per tier via bucket_no)</span>
<span class="tok-keyword">CREATE TABLE</span> ga_pools (
  event_id      <span class="tok-keyword">TEXT NOT NULL</span>,
  pool_id       <span class="tok-keyword">TEXT NOT NULL</span>,
  bucket_no     <span class="tok-keyword">SMALLINT NOT NULL DEFAULT</span> 0,
  total_qty     <span class="tok-keyword">INTEGER NOT NULL CHECK</span> (total_qty &gt;= 0),
  available_qty <span class="tok-keyword">INTEGER NOT NULL CHECK</span> (available_qty &gt;= 0),
  held_qty      <span class="tok-keyword">INTEGER NOT NULL CHECK</span> (held_qty &gt;= 0),
  sold_qty      <span class="tok-keyword">INTEGER NOT NULL CHECK</span> (sold_qty &gt;= 0),
  <span class="tok-keyword">CHECK</span> (available_qty + held_qty + sold_qty = total_qty),
  <span class="tok-keyword">PRIMARY KEY</span> (event_id, pool_id, bucket_no)
);

<span class="tok-keyword">CREATE TABLE</span> holds (
  hold_id         <span class="tok-keyword">UUID PRIMARY KEY</span>,
  idempotency_key <span class="tok-keyword">TEXT NOT NULL UNIQUE</span>,
  event_id        <span class="tok-keyword">TEXT NOT NULL</span>,
  user_id         <span class="tok-keyword">TEXT NOT NULL</span>,
  inventory_type  <span class="tok-keyword">TEXT NOT NULL CHECK</span> (inventory_type <span class="tok-keyword">IN</span> (<span class="tok-string">&apos;ASSIGNED&apos;</span>, <span class="tok-string">&apos;GA_POOL&apos;</span>)),
  seat_code       <span class="tok-keyword">TEXT</span>,
  pool_id         <span class="tok-keyword">TEXT</span>,
  bucket_no       <span class="tok-keyword">SMALLINT</span>,  <span class="tok-comment">-- records which ga_pools bucket was decremented (for confirm &amp; sweeper!)</span>
  qty             <span class="tok-keyword">INTEGER NOT NULL CHECK</span> (qty &gt; 0),
  status          <span class="tok-keyword">TEXT NOT NULL CHECK</span> (status <span class="tok-keyword">IN</span> (<span class="tok-string">&apos;ACTIVE&apos;</span>, <span class="tok-string">&apos;CONFIRMED&apos;</span>, <span class="tok-string">&apos;EXPIRED&apos;</span>, <span class="tok-string">&apos;RELEASED&apos;</span>)),
  created_at      <span class="tok-keyword">TIMESTAMPTZ NOT NULL DEFAULT</span> now(),
  expires_at      <span class="tok-keyword">TIMESTAMPTZ NOT NULL</span>
);

<span class="tok-comment">-- Last line of defense: at most ONE active or confirmed hold per assigned seat!</span>
<span class="tok-keyword">CREATE UNIQUE INDEX</span> uq_active_or_confirmed_seat
  <span class="tok-keyword">ON</span> holds (event_id, seat_code)
  <span class="tok-keyword">WHERE</span> inventory_type = <span class="tok-string">&apos;ASSIGNED&apos;</span> <span class="tok-keyword">AND</span> status <span class="tok-keyword">IN</span> (<span class="tok-string">&apos;ACTIVE&apos;</span>, <span class="tok-string">&apos;CONFIRMED&apos;</span>);

<span class="tok-comment">-- Partial index so the Active Sweeper scans ONLY active holds ordered by deadline</span>
<span class="tok-keyword">CREATE INDEX</span> idx_holds_active_expires
  <span class="tok-keyword">ON</span> holds (expires_at)
  <span class="tok-keyword">WHERE</span> status = <span class="tok-string">&apos;ACTIVE&apos;</span>;</code></pre>

<p>Notice three critical database invariants baked right into that schema: (1) on <code>ga_pools</code>, <code>CHECK (available_qty + held_qty + sold_qty = total_qty)</code> makes it mathematically impossible for a buggy sweeper or double-decrement to leak or fabricate tickets; (2) on <code>holds</code>, storing <code>bucket_no</code> alongside <code>pool_id</code> is mandatory whenever a GA pool is sharded into <code>K &gt; 1</code> buckets — when creating a GA hold you record the exact <code>bucket_no</code> you decremented, so <code>confirmHold</code> (<code>held → sold</code>) and the Active Sweeper (<code>held → available</code>) update the exact <code>(event_id, pool_id, bucket_no)</code> row without breaking any bucket&apos;s conservation check (<em>note: Demo 3 below uses only 1 GA bucket for <code>GA-STANDING</code>, which is why it omits <code>bucket_no</code> and did not expose this multi-bucket routing bug</em>); and (3) on <code>holds</code>, the partial unique index <code>uq_active_or_confirmed_seat</code> guarantees at the storage engine boundary that no two buyers can simultaneously own an active or confirmed hold on the same assigned seat — even if an application bug misses a check! (We will dive deep into <code>FOR UPDATE SKIP LOCKED</code>, conditional <code>UPDATE</code>, and time-range Exclusion constraints in <a href="/courses/system-design/learn?lessonSlug=sysd-9-2-chong-trung">Lesson 9.2</a>.)</p>

<h3>5. Hands-on prototype: building a dual-inventory timed-hold engine on <code>node:sqlite</code></h3>

<p>Let&apos;s see every single mechanism work live in Demo 3 (<code>chay/sysd-9-1-bai-toan/03-giu-cho-co-han-sqlite.mjs</code>). Using Node&apos;s built-in <code>node:sqlite</code> (<code>DatabaseSync</code>) and a deterministic virtual clock (so we test 10-minute TTLs in milliseconds with zero <code>sleep</code>), Demo 3 runs five real scenarios end-to-end:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-9-1-bai-toan/03-giu-cho-co-han-sqlite.mjs (excerpt: Lazy Expiration + per-user hold cap inside ACID tx)</span>
function holdAssignedSeat({ eventId, seatCode, userId, idempotencyKey, nowSec, enforceUserCap = true }) {
  return withTx(() =&gt; {
    const existing = stmtFindIdem.get(idempotencyKey);
    if (existing) return { ok: true, idempotentReplay: true, holdId: existing.hold_id, status: existing.status };

    if (enforceUserCap) {
      const { active_qty } = stmtCountUserHolds.get(eventId, userId, nowSec);
      if (active_qty + 1 &gt; MAX_HOLD_PER_USER) {
        return { ok: false, code: &apos;USER_HOLD_CAP_REACHED&apos;, activeQty: active_qty, cap: MAX_HOLD_PER_USER };
      }
    }

    const seat = stmtGetSeat.get(eventId, seatCode);
    if (seat.status === &apos;SOLD&apos;) return { ok: false, code: &apos;SEAT_ALREADY_SOLD&apos; };

    <span class="tok-comment">// Lazy Expiration: if the prior hold already passed hold_expires_at, reclaim it immediately!</span>
    let reclaimedExpiredHoldId = null;
    if (seat.status === &apos;HELD&apos;) {
      if (seat.hold_expires_at &gt; nowSec) {
        return { ok: false, code: &apos;SEAT_ALREADY_HELD&apos;, remainingSec: seat.hold_expires_at - nowSec };
      }
      stmtExpireHoldById.run(seat.hold_id);
      reclaimedExpiredHoldId = seat.hold_id;
    }

    const upd = stmtClaimSeat.run(holdId, expiresAt, userId, eventId, seatCode, nowSec);
    if (upd.changes !== 1) return { ok: false, code: &apos;SEAT_CONFLICT&apos; };
    stmtInsertHold.run(holdId, idempotencyKey, eventId, userId, &apos;ASSIGNED&apos;, seatCode, null, 1, nowSec, expiresAt);
    return { ok: true, holdId, seatCode, expiresAt, reclaimedExpiredHoldId };
  });
}</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1 — deterministic virtual clock, <code>node:sqlite</code> in-memory):</p>

<div class="out">=== PHAN 1: VONG DOI GIU CHO CHUAN (TTL = 600s | CAP = 4/user) ===
  [Assigned VIP-A01] Hold ok=true (expires=600s) -&gt; Confirm tai t=45s: status=CONFIRMED
  [GA-STANDING x4]   Sau Hold:    available=46, held=4, sold=0 (tong=50)
  [GA-STANDING x4]   Sau Confirm: available=46, held=0, sold=4 (status=CONFIRMED)

=== PHAN 2: LAZY EXPIRATION (GHE CO SO) vs ACTIVE SWEEPER (KHO GA) ===
  [t=100s] ghost-fan giu VIP-A02 (het han luc 700s) roi dong tab.
  [t=400s] minh thu giu VIP-A02 -&gt; BI CHAN: SEAT_ALREADY_HELD (con 300s)
  [t=705s] minh thu lai TRUOC KHI sweeper chay -&gt; LAZY EXPIRY THANH CONG: ok=true (thu hoi hold cu=true) -&gt; Confirm=CONFIRMED
  [GA truoc Sweeper] available=38, held=8, sold=4
  [Active Sweeper tai t=810s] quet 2 hold het han -&gt; tra lai 8 ve GA + 0 ghe co so
  [GA sau Sweeper]   available=46, held=0, sold=4

=== PHAN 3: TAN CONG GOM HANG (HOLD-HOARDING / INVENTORY DoS) &amp; CHAN BANG PER-USER CAP ===
  Bot gui 15 yeu cau gom ghe VIP-A03..A10 (tran cap = 4/tai khoan):
  -&gt; Bot giu duoc: 4 ghe | Bi chan boi USER_HOLD_CAP_REACHED: 11 | Bi chan khac: 0
  -&gt; Ghe VIP van con trong cho nguoi mua that: 4 ghe (chong dong bang 100% ton kho!)
  -&gt; Sau TTL (600s), Active Sweeper tu dong thu hoi 4 ghe bot bo ngang.

=== PHAN 4: BIEN GIOI NGUY HIEM — THANH TOAN VE TRE SAU KHI HET HAN (XEM TRUOC BAI 9.4) ===
  [t=5000s] lan giu VIP-A09 (het han luc 5600s).
  [t=5605s] hoa lay VIP-A09 (lazy expiry) va thanh toan xong -&gt; status=CONFIRMED
  [t=5612s] webhook thanh toan cua lan ve tre -&gt; BI TU CHOI: HOLD_EXPIRED_COMPENSATION_REFUND_REQUIRED
  =&gt; Chu so huu cuoi cua VIP-A09 trong DB: owner=hoa, status=SOLD (0 double-booking; kich hoat hoan tien tu dong cho lan!)

=== PHAN 5: KIEM TOAN BAT BIEN TON KHO (INVENTORY CONSERVATION AUDIT) ===
  So ghe bi ban/giu trung (double-booking): 0
  Phan bo 10 ghe VIP: AVAILABLE=7 | SOLD=3
  Kho GA-STANDING: available=46 + held=0 + sold=4 = 50 (can bang? true)
  TAT CA BAT BIEN KHOP 100%: true</div>

<p>Read Parts 2–4 closely — they reveal three subtle truths you cannot appreciate from slides alone:</p>
<ul>
  <li><strong>Lazy Expiration gives zero-delay recovery on assigned seats (Part 2):</strong> Even though the background sweeper had NOT run yet at <code>t = 705s</code> (5 seconds past <code>ghost-fan</code>&apos;s deadline), Minh&apos;s request reclaimed <code>VIP-A02</code> atomically inside the same transaction! Meanwhile, for <code>GA-STANDING</code>, 8 abandoned tickets stayed stuck in <code>held=8</code> until the Active Sweeper ran at <code>t = 810s</code> and restored <code>available=46, held=0</code> — proving why production systems combine <strong>both</strong> Lazy Expiration (for instant seat recovery) and an Active Sweeper (for GA pool restoration and accurate cached counts).</li>
  <li><strong>Per-user active hold caps stop single-account Inventory DoS cold (Part 3):</strong> Without <code>MAX_HOLD_PER_USER</code>, one bot script locks all remaining VIP seats in 15 milliseconds without spending a cent. With <code>MAX_HOLD_PER_USER = 4</code>, requests #5–#15 bounce cleanly with <code>USER_HOLD_CAP_REACHED</code>, preserving seats for genuine buyers until the sweeper reclaims the bot&apos;s 4 abandoned holds.</li>
  <li><strong>SQLite vs. PostgreSQL note:</strong> Here <code>BEGIN IMMEDIATE</code> takes a database-wide write lock inside a single SQLite file (perfect for verifying invariants locally), and <code>GA-STANDING</code> uses a single bucket (so <code>holds</code> omits <code>bucket_no</code> here). In production PostgreSQL (<a href="/courses/system-design/learn?lessonSlug=sysd-9-2-chong-trung">Lesson 9.2</a>), you replace that with row-level locks (<code>FOR UPDATE SKIP LOCKED</code>) and conditional atomic <code>UPDATE</code>s across sharded buckets — always recording <code>bucket_no</code> in <code>holds</code> as shown in Section 4.</li>
</ul>

<h3>6. Attacker&apos;s perspective &amp; &quot;What if…?&quot; scenarios</h3>

<p>Flash-sale ticket drops attract some of the most financially motivated adversaries on the internet — scalper syndicates and competitor saboteurs. Here are the <strong>four classic attacks</strong> on inventory and holds, plus concrete defenses:</p>
<ol>
  <li><strong>Hold-Hoarding / Inventory Denial-of-Service &amp; Serial Scalper Buying:</strong> A competitor or scalper either repeatedly grabs 100% of seats without paying (letting holds expire and re-grabbing them so the event stays &quot;Sold Out&quot; with zero revenue) <em>or</em> buys 4 tickets, frees their active hold quota, and loops to buy dozens more. <em>Defense:</em> Enforce <strong>two separate caps</strong> inside the DB transaction — (a) a <strong>concurrent <code>ACTIVE</code> hold cap</strong> per account (what Demo 3 Part 3 demonstrates via <code>MAX_HOLD_PER_USER</code> to stop unpaid Inventory DoS) and (b) a <strong>hard per-event <code>CONFIRMED</code> purchase cap</strong> (counting <code>status IN (&apos;ACTIVE&apos;, &apos;CONFIRMED&apos;)</code> per account, device fingerprint, and payment card hash, e.g. max 4–6 tickets per event) so bots cannot confirm a batch and keep grabbing more! Combine both caps with authenticated virtual waiting room tokens (Lesson 9.3), progressive cooldowns for high-abandonment accounts, and shorter TTLs during opening waves.</li>
  <li><strong>Direct API Bypass &amp; Early Clock Sniping:</strong> Bots ignore your React countdown page and fire raw <code>POST /v1/events/:id/holds</code> requests 500 milliseconds before 10:00:00 hoping for clock skew across app servers. <em>Defense:</em> Enforce <code>NOW() &gt;= event.sale_starts_at</code> on the database/edge server (never trust client clocks), and require a cryptographically signed, single-use admission token issued only after the waiting room opens (Lesson 9.3).</li>
  <li><strong>Seat-Map Scraping &amp; Read-Plane Flooding:</strong> Scalpers deploy thousands of proxies polling <code>GET /seats</code> every 200 ms to detect newly released expired holds before humans see them. <em>Defense:</em> Serve availability exclusively from edge-cached bitsets/summaries (1–3s TTL) so scrapers never reach PostgreSQL, add edge rate limits (Chapter 5), and release expired holds in randomized/batched micro-waves rather than predictable exact-second drops.</li>
  <li><strong>Client-Timer Tampering &amp; Late Confirm Replay:</strong> A buyer pauses JavaScript timers in DevTools or replays a checkout callback after their hold expired. <em>Defense:</em> The database <code>expires_at</code> column checked against server time is the sole authority; <code>confirmHold</code> runs strictly inside an internal payment-webhook handler with <code>Idempotency-Key</code> and routes late payments to automatic refund compensation (Demo 3 Part 4 &amp; Lesson 9.4).</li>
</ol>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">What if the Active Sweeper worker crashes for 10 minutes right in the middle of a flash sale?</div><div class="lz-nsub">Assigned seats continue self-healing on demand via <strong>Lazy Expiration</strong>, so buyers clicking expired seats still succeed. However, <strong>GA pools freeze</strong> as ghost inventory and cached seat-map counts drift stale. Defense: monitor and alert on <code>oldest_unreclaimed_expired_hold_sec</code> (how many seconds the oldest overdue hold has been sitting unreclaimed in the database), make every sweep batch idempotent, and coordinate sweeper instances with a <strong>DB advisory lock or lease</strong> (an application-level lock in PostgreSQL or time-bounded ownership lease ensuring only one sweeper runs at a time, while letting a standby replica take over within seconds if the leader crashes).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">What if the buyer&apos;s mobile connection drops right after <code>POST /holds</code> commits, before they receive the 201 response?</div><div class="lz-nsub">The mobile app automatically retries with the exact same <code>Idempotency-Key</code>. The server finds the existing row in <code>holds</code> and returns the original <code>holdId</code> and remaining TTL — it does <strong>not</strong> lock a second seat or fail with <code>SEAT_ALREADY_HELD</code> against the buyer themselves!</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">What if a bank payment webhook succeeds 12 seconds AFTER the hold expired and another buyer already bought the seat?</div><div class="lz-nsub">As proven in Demo 3 Part 4, the database <strong>never</strong> overwrites the new owner (zero double-booking). Instead, the payment worker records <code>HOLD_EXPIRED_COMPENSATION_REFUND_REQUIRED</code> and enqueues an automatic full refund + apology notification (the full mini-saga is engineered in <a href="/courses/system-design/learn?lessonSlug=sysd-9-4-thanh-toan-giu-cho">Lesson 9.4</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">What if one viral concert runs on the same platform as 50 small university events (like LabFlow)?</div><div class="lz-nsub">Without isolation, one concert&apos;s 16,200 write req/s exhausts the shared DB pool and kills all 50 small campus registrations. Apply <strong>bulkhead / cell isolation</strong> (from <a href="/courses/system-design/learn?lessonSlug=sysd-2-5-shard-multiregion">Lesson 2.5</a>): give marquee drops dedicated waiting-room queues, cache namespaces, and DB connection quotas (or an isolated event shard) so blast radius stays contained.</div></div></div>
</div>

<h3>7. How companies do this in production</h3>

<p>At production ticketing platforms, e-commerce flash-sale teams, and airline/hotel reservation systems, an opening drop is treated like a rocket launch rather than a routine deploy:</p>
<ul>
  <li><strong>Pre-Drop Capacity Design Doc &amp; Admission Math:</strong> Before any big event goes on sale, engineers fill out a drop checklist: expected waiting-room crowd, target DB write ceiling using Little&apos;s Law (<code>L = λ × W</code>) on the PostgreSQL pool fronted by <strong>PgBouncer</strong> (the connection pooler sitting in front of PostgreSQL) — for a <code>100</code>-connection pool and <code>25 ms</code> average hold transactions, <code>50%</code> steady-state pool utilization allows <strong><code>~2,000 holds/s</code></strong> (<code>2,000 × 0.025 s = 50</code> connections), whereas teams often cap admission conservatively at <strong><code>400 holds/s</code></strong> (<code>10</code> connections = <code>10%</code> average pool) to leave headroom for lock waits and 5× <strong>p99</strong> (99th-percentile) tail spikes up to <code>125 ms</code> — plus GA bucket count and Hold TTL (typically <code>7–10 min</code> display + <code>60s</code> server grace).</li>
  <li><strong>Contention-Realistic Load Tests (k6):</strong> Never load-test a ticketing API with uniform random seat IDs — that hides lock contention! Teams run synthetic flash-sale tests (see <a href="/courses/performance-load-testing">Performance &amp; Load Testing</a>) using a skewed <strong>Zipf</strong> distribution (a heavily skewed distribution where a few hot front-row seats absorb the vast majority of clicks — e.g., 80% hitting front rows) and verify <code>0</code> double-bookings, clean <code>409</code> handling, and zero 5xx/524 timeouts under 2–3× target write TPS.</li>
  <li><strong>Runtime Degradation Feature Flags:</strong> Keep a single runtime flag to flip from <em>Manual Seat Picker</em> → <em>Best-Available Allocation</em> (Demo 2 Part A) if the <code>409 Conflict</code> ratio spikes past a threshold, and a flag to shorten Hold TTL from <code>10 min</code> → <code>7 min</code> if abandonment climbs.</li>
  <li><strong>Clear Rollback &amp; Pause Switch:</strong> Every drop has a &quot;Pause Queue Admission&quot; kill-switch at the edge (freezing new admissions while letting buyers already in checkout finish cleanly) so on-call engineers can stabilize a slow payment gateway or DB replica without crashing active checkouts.</li>
</ul>

<table>
  <thead>
    <tr>
      <th>Scale Stage</th>
      <th>Inventory &amp; Hold Architecture</th>
      <th>Key Metrics to Alert On</th>
      <th>When to Upgrade</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Stage 1 · LabFlow / Campus</strong> (<code>&lt; 2,000</code> users, <code>&lt; 100</code> write/s)</td>
      <td>Single PostgreSQL DB (<code>seat_inventory</code> + <code>ga_pools</code> + <code>holds</code>) + Lazy Expiration + 60s cron Active Sweeper + per-user cap. Fits on 1 VPS!</td>
      <td><code>double_booking_count</code> (must be <code>0</code>), PG pool wait time, <code>oldest_unreclaimed_expired_hold_sec</code> (age of oldest overdue hold).</td>
      <td>When opening-minute writes push <code>L = λ × W</code> past 50% of PG connection pool.</td>
    </tr>
    <tr>
      <td><strong>Stage 2 · Stadium Drop</strong> (<code>20k</code> seats, <code>180k</code> fans)</td>
      <td>Edge CDN (static seat layout + 2-bit status bitset, 2s TTL) + Virtual Waiting Room (Lesson 9.3) + Best-Available mode + PostgreSQL + <code>10–20</code> sharded GA buckets with sold-out short-circuit.</td>
      <td>Waiting room admission rate, <code>409 Conflict</code> ratio, hold conversion %, late-payment refund count.</td>
      <td>When a single event saturates single-region edge or multi-tenant blast radius becomes unacceptable.</td>
    </tr>
    <tr>
      <td><strong>Stage 3 · Global Mega-Tour</strong> (<code>60k+</code> seats, multi-region fans)</td>
      <td>Edge Waiting Room + multi-layer anti-bot + dedicated per-event isolated cells/shards + Redis fast-path hold pre-filtering backed by durable DB truth + async payment/refund saga (Lesson 9.4).</td>
      <td>Cell-level <strong>p99</strong> (99th-percentile) hold latency (<code>&lt; 50 ms</code>), bot block rate, inventory conservation audit drift (<code>0</code>).</td>
      <td>Add regional edge POPs (CDN edge locations) and stricter identity-verified presale tokens when bot sophistication grows.</td>
    </tr>
  </tbody>
</table>

<h3>8. What interviewers will ask</h3>

<ol>
  <li><strong>[Intern / Fresher] &quot;Why can&apos;t we just start a database transaction when a user clicks a seat and commit it after they finish paying 5 minutes later?&quot;</strong>
    <ul>
      <li><em>Sample answer:</em> Holding a database transaction open across 5 minutes of human checkout time pins row locks, hogs a connection from a tiny connection pool (just 100 concurrent buyers exhaust a 100-connection pool!), blocks PostgreSQL <code>VACUUM</code>, and crashes if the user closes their browser or Cloudflare times out the HTTP request (~100–125s). Instead, we commit a fast ~10 ms <strong>Timed Hold</strong> row (<code>status = &apos;HELD&apos;</code>, <code>expires_at = now + TTL</code>), free the DB connection immediately, and confirm the hold asynchronously when payment succeeds.</li>
      <li><em>&quot;Why&quot; follow-up:</em> &quot;Then why not set Hold TTL to 60 minutes so users never rush?&quot; → A long TTL creates massive <strong>ghost inventory</strong>: if 40% of initial holders abandon checkout (or bots hoard seats), almost half the venue stays falsely &quot;Sold Out&quot; for an entire hour, driving away real buyers and creating a huge wave-2 expiry stampede.</li>
      <li><em>Common mistake:</em> Saying &quot;just increase PostgreSQL <code>max_connections</code> to 50,000&quot; — PostgreSQL processes consume RAM and thrash CPU context-switching well before tens of thousands of active connections.</li>
    </ul>
  </li>
  <li><strong>[Junior · 0–1 yr] &quot;Compare designing inventory for Assigned Seating (numbered seats) vs. General Admission (unnumbered tickets). What breaks differently in each?&quot;</strong>
    <ul>
      <li><em>Sample answer:</em> Assigned Seating stores one row per physical seat, so its peak-minute enemy is <strong>stale-map collision storms</strong> (thousands of users clicking the same green front-row dots and triggering massive <code>409 Conflict</code> retries) plus huge seat-map payloads — solved by splitting static layout from a 2-bit status bitset on CDN and switching to <strong>Best-Available Allocation</strong> during opening minutes. General Admission stores a pooled counter, so its enemy is <strong>single hot-row write serialization</strong> plus mandatory <strong>Active Sweeper</strong> cleanup (since expired GA holds cannot self-heal lazily on a specific seat ID) — solved by sharding the counter into <code>K</code> buckets with a sold-out short-circuit and running an idempotent sweeper.</li>
      <li><em>&quot;Why&quot; follow-up:</em> &quot;Why does Lazy Expiration work immediately for assigned seats but not cleanly for GA pools?&quot; → For an assigned seat, the next buyer targets that exact <code>seat_code</code> row, so the query checks <code>hold_expires_at &lt;= now</code> and reclaims it on the spot; in a GA pool, the counter row only holds aggregate integers (<code>available_qty</code>, <code>held_qty</code>) and doesn&apos;t know which individual holds expired until a sweeper scans <code>holds WHERE status=&apos;ACTIVE&apos; AND expires_at &lt;= now</code>.</li>
      <li><em>Common mistake:</em> Modeling 50,000 GA standing tickets as 50,000 numbered rows when users don&apos;t care about seat numbers, or forgetting the <code>CHECK (available + held + sold = total)</code> conservation invariant.</li>
    </ul>
  </li>
  <li><strong>[Mid · 1–3 yr] &quot;At 10:00:00 of a 50,000-seat concert drop, 100,000 users refresh the map every second and click Hold. Our 40 stateless Node.js pods sit at 20% CPU, yet checkout returns 524 timeouts. Diagnose and fix both planes.&quot;</strong>
    <ul>
      <li><em>Sample answer:</em> Low app CPU + 524 timeouts is the signature of <strong>downstream DB connection-pool saturation</strong>. First, separate the <strong>Read Plane</strong> from PostgreSQL: cache static seat coordinates permanently on CDN and serve dynamic availability as a 2-bit bitset (~10 KiB gzipped for 50k seats vs. ~310 KiB full JSON) with a 1–3s edge cache so 100k read req/s drop to ~1 DB/Redis refresh per second. Second, protect the <strong>Write Plane</strong>: apply Little&apos;s Law (<code>L = λ × W</code>) — if 10,000 hold writes/s × 25 ms = 250 active connections, they blow past a 100-connection pool regardless of having 40 Node pods. Place a <strong>Virtual Waiting Room</strong> (Lesson 9.3) in front of <code>POST /holds</code> to meter admitted writes within safe DB capacity, and enable Best-Available mode to eliminate <code>409</code> retry amplification.</li>
      <li><em>&quot;Why&quot; follow-up:</em> &quot;If the seat map is cached for 2 seconds, won&apos;t users click a seat that was just taken 1 second ago?&quot; → Yes, and that is an intentional trade-off: <strong>eventual consistency on the Read Plane</strong> keeps the site alive, while <strong>strict consistency on the Write Plane</strong> (DB constraints/locks) guarantees zero double-bookings and returns a clean <code>409 Conflict</code> (or Best-Available hides that conflict completely!).</li>
      <li><em>Common mistake:</em> Suggesting adding more Node.js pods or putting <code>SELECT ... FOR UPDATE</code> on the read-map endpoint.</li>
    </ul>
  </li>
  <li><strong>[Senior · 3+ yr] &quot;We sharded our GA ticket counter into 20 bucket rows to fix hot-row lock contention, yet the second tickets sold out, DB load spiked 16× higher than during the sale. Also, scalpers keep freezing stock with unpaid holds. How do you fix both?&quot;</strong>
    <ul>
      <li><em>Sample answer:</em> The 16× post-sold-out spike happens when fallback bucket routing scans all 20 rows for every rejected buyer without an <strong>active-bucket / sold-out short-circuit</strong> (measured directly in Demo 2 Part B!). Fix: maintain a lightweight active-bucket bitmap/set (or Redis/in-memory <code>sold_out</code> flag invalidated only when the Active Sweeper restores expired holds) so sold-out requests fail in <code>O(1)</code> at the app/edge layer without touching DB rows. For <strong>hold-hoarding / Inventory DoS</strong>: enforce both a concurrent <code>ACTIVE</code> hold cap (Demo 3 Part 3) and a hard per-event <code>CONFIRMED</code> ticket purchase cap per account, device fingerprint, and payment card inside the DB transaction, require signed waiting-room admission tokens (Lesson 9.3), add progressive cooldowns on accounts that abandon holds repeatedly, and couple a shorter UI TTL (e.g., 7–8 min) with a 60s server-side grace window so genuine buyers succeed while hoarders burn out quickly.</li>
      <li><em>&quot;Why&quot; follow-up:</em> &quot;If an in-memory <code>sold_out</code> flag says sold out, how does the Active Sweeper know <em>which</em> bucket to credit when 500 GA holds expire 8 minutes later, and how do buyers see them again?&quot; → Because each GA row in <code>holds</code> stores the exact <code>bucket_no</code> that was decremented at reservation time, the sweeper (and <code>confirmHold</code>) updates the exact <code>(event_id, pool_id, bucket_no)</code> row (<code>held_qty → available_qty</code>), and then publishes a cache-invalidation event (or uses a short 1–2s TTL on the <code>sold_out</code> flag + active-bucket set) re-marking those exact replenished buckets as active so Wave-2 buyers immediately see the freed tickets.</li>
      <li><em>Common mistake:</em> Fixing sold-out load by removing sharding (re-introduces the hot-row bottleneck during the sale) or relying only on IP rate-limiting against distributed residential-proxy botnets.</li>
    </ul>
  </li>
</ol>

<h3>9. Run all 3 demos step by step on your machine</h3>

<p>Prerequisites: <strong>Node.js 22.13+</strong> (<code>node:sqlite</code> runs without flags starting in Node 22.13 / 23.4; if you are on Node 22.5–22.12, add <code>--experimental-sqlite</code>; the authoring machine runs Node v26.8.1). All 3 scripts use only built-in Node.js modules — no external installs, no Docker, and no open network ports required. From the workspace root, run:</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Sizing sheet: flash-sale spike vs 30-day average, Little&apos;s Law pool math, ghost inventory &amp; cost</span>
node chay/sysd-9-1-bai-toan/01-uoc-luong-flash-sale-va-chi-phi.mjs

<span class="tok-comment"># 2. Assigned Seating vs General Admission: stale-map conflicts, sharded bucket trap &amp; 50k-seat bitset measurement</span>
node chay/sysd-9-1-bai-toan/02-ghe-co-so-vs-ve-khong-so.mjs

<span class="tok-comment"># 3. Live dual-inventory Timed Hold engine on node:sqlite: Lazy Expiry, Active Sweeper, anti-hoarding cap &amp; late webhook</span>
node chay/sysd-9-1-bai-toan/03-giu-cho-co-han-sqlite.mjs</code></pre>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li><strong>Stress-test a 500,000-fan mega-concert with slower DB transactions and higher abandonment:</strong> Run <code>CONCERT_FANS=500000 CONCERT_SEATS=50000 HOLD_SEATS_POOL=50000 HOLD_ABANDON_PCT=55 DB_TX_MS=40 node chay/sysd-9-1-bai-toan/01-uoc-luong-flash-sale-va-chi-phi.mjs</code>. Verify that the opening 10-second spike hits <strong><code>7,311×</code></strong> the 30-day average (<code>90,000</code> reads/s + <code>27,000</code> writes/s), demanding <strong><code>1,080.0</code></strong> active PG connections (<code>10.8×</code> over the 100-connection pool!), while <code>55%</code> abandonment turns <strong><code>27,500</code> seats</strong> into ghost inventory and pushes the upper-bound sell-through model to <code>6</code> waves (<code>60 minutes</code> at 10-min TTL, or <code>180 minutes</code> at 30-min TTL!).</li>
  <li><strong>Scale up the inventory contention &amp; bitset benchmark:</strong> Run <code>BUYERS=10000 VIP_SEATS=500 GA_TICKETS=4000 GA_BUCKETS=20 MAP_SEATS=60000 node chay/sysd-9-1-bai-toan/02-ghe-co-so-vs-ve-khong-so.mjs</code>. Confirm that Best-Available slashes writes by <strong><code>8.12×</code></strong> (eliminating <code>3,558</code> <code>409 Conflict</code> errors), <code>20</code> GA buckets with an active mask cut single-row peak load by <strong><code>20.0×</code></strong> (<code>200</code> vs. <code>4,000</code> writes/row), forgetting the sold-out short-circuit explodes DB updates <strong><code>31.2×</code></strong> (<code>124,727</code> updates!), and a <code>60,000</code>-seat 2-bit bitset compresses to <strong><code>12.21 KiB</code></strong> vs. <code>372.5 KiB</code> full JSON (<code>30.5×</code> smaller).</li>
  <li><strong>Tighten anti-hoarding limits and TTL in the SQLite hold engine:</strong> Run <code>HOLD_TTL_SEC=300 MAX_HOLD_PER_USER=2 BOT_ATTACK_TRIES=30 node chay/sysd-9-1-bai-toan/03-giu-cho-co-han-sqlite.mjs</code>. Observe that out of <code>30</code> rapid bot hold requests, the bot is capped at <strong><code>2</code> seats</strong> while <strong><code>28</code></strong> bounce with <code>USER_HOLD_CAP_REACHED</code>, leaving <code>6</code> VIP seats available for genuine buyers, and the final audit still reports <code>So ghe bi ban/giu trung (double-booking): 0</code> and <code>TAT CA BAT BIEN KHOP 100%: true</code>.</li>
  <li><strong>Self-check design question for LabFlow (answer before checking below):</strong> During semester opening week on <strong>LabFlow</strong>, 1,200 FPTU students rush at 08:00:00 to reserve: (a) specific lab room slots (<code>Room A302 · Mon 09:00–11:00</code>) and (b) pooled hardware kits (<code>30 identical ESP32 IoT starter kits</code>), with a 10-minute confirmation window to upload their team&apos;s safety checklist before the reservation becomes permanent. Which inventory model fits (a) and (b), why does LabFlow <em>not</em> need a Cloudflare Waiting Room at this scale, and what exact TTL + sweeper + anti-hoarding rules would you configure?</li>
</ol>
<p><strong>Self-check (Item 4 — reference answer):</strong> Use <strong>Assigned Inventory</strong> (one row per <code>(room_id, slot_start)</code> + partial unique index on active/confirmed holds, plus PostgreSQL Exclusion constraints in Lesson 9.2 if slots have arbitrary start/end ranges) for (a) lab rooms, and a single-bucket <strong>General Admission Pool</strong> (<code>total_qty=30</code> with <code>CHECK (available + held + sold = total)</code>) for (b) ESP32 kits. Per Demo 1 Part A, <code>1,200</code> students generate ~<code>65</code> peak write req/s × <code>25 ms</code> = only <strong><code>1.6</code></strong> active PG connections — easily handled by one PostgreSQL database without paying for an external waiting room (just cache the room/kit availability summary for 2 seconds in Redis!). Configure: <code>10 min</code> display TTL + <code>60s</code> server grace, <strong>Lazy Expiration</strong> on room slots + a <strong>60-second Active Sweeper</strong> (just like CT Work&apos;s lease sweeper!) to restore abandoned ESP32 kits, and a per-student/per-team cap (<code>MAX_HOLD_PER_USER = 1</code> room slot + <code>1</code> kit) so one team cannot freeze all 30 kits.</p>
<p><strong>Done when:</strong> All 3 scripts exit with code <code>0</code> under both default and override variables, Demo 2 shows <code>0</code> oversells and the exact <code>31.2×</code> naive-bucket trap, Demo 3 prints <code>TAT CA BAT BIEN KHOP 100%: true</code> with <code>0</code> double-bookings, and your LabFlow answer cleanly separates Assigned vs. Pooled inventory with justified numbers.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Flash-Sale Spike</span><span class="v">An extreme traffic burst where opening-minute demand jumps thousands of times above the monthly average, saturating database connection pools while read and write traffic collide simultaneously.</span></div>
  <div class="kv"><span class="k">Assigned Seating</span><span class="v">Inventory where every physical unit (seat <code>VIP-A01</code>, lab room slot) is a distinct row; prone to stale-map <code>409 Conflict</code> collision storms and large map payloads.</span></div>
  <div class="kv"><span class="k">General Admission (GA / Pooled Inventory)</span><span class="v">Interchangeable unnumbered inventory tracked by quantity counters (<code>available</code>, <code>held</code>, <code>sold</code>); prone to single hot-row write contention unless sharded into buckets with a sold-out short-circuit.</span></div>
  <div class="kv"><span class="k">Timed Hold (Reservation Lease)</span><span class="v">A short-lived, server-stamped reservation (<code>status=&apos;HELD&apos;</code>, <code>expires_at = now + TTL</code>) committed in milliseconds so buyers can pay over minutes without holding open DB transactions.</span></div>
  <div class="kv"><span class="k">Ghost Inventory</span><span class="v">Tickets locked in unpaid active holds by buyers who abandon checkout or by hoarding bots — appearing &quot;Sold Out&quot; to genuine fans until the hold TTL expires.</span></div>
  <div class="kv"><span class="k">Lazy Expiration vs. Active Sweeper</span><span class="v">Lazy Expiration reclaims an expired assigned-seat hold on demand during the next read/write; an Active Sweeper scans expired holds periodically in the background (mandatory for restoring GA pool counters).</span></div>
  <div class="kv"><span class="k">Best-Available Allocation</span><span class="v">Replacing manual seat-picking during opening surges with zone/tier selection where the server assigns the next available seats automatically, eliminating <code>409 Conflict</code> retry storms.</span></div>
  <div class="kv"><span class="k">Hold-Hoarding (Inventory DoS)</span><span class="v">An attack where bots repeatedly reserve and abandon inventory without paying to keep an event falsely sold out; mitigated by per-user active hold caps, admission tokens, and short TTLs.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Never size a ticketing system by 30-day average QPS:</strong> Demo 1 showed a 20,000-seat event averages only <code>12.36 req/s</code> over a month yet surges <code>3,407×</code> in the opening 10 seconds (<code>32,400</code> reads/s + <code>9,720</code> writes/s), blowing past a 100-connection PostgreSQL pool by <code>2.4×</code> under Little&apos;s Law (<code>L = λ × W</code>).</li>
  <li><strong>Separate the Read Plane from the Write Plane physically:</strong> Serve seat availability from edge-cached snapshots (1–3s TTL) using static CDN layouts + compact 2-bit status bitsets (Demo 2 measured <code>10.20 KiB</code> vs. <code>310.6 KiB</code> gzipped for 50,000 seats — <code>30.5×</code> smaller!), and let PostgreSQL enforce strict truth only on <code>POST /holds</code>.</li>
  <li><strong>Design Assigned Seating and General Admission differently:</strong> Switch Assigned Seating to <strong>Best-Available Allocation</strong> during opening surges to cut write amplification (<code>16.64×</code> fewer DB writes in Demo 2); shard GA counters into <code>K</code> buckets <em>paired with an active-bucket / sold-out short-circuit</em> so post-sold-out traffic doesn&apos;t explode DB queries by <code>16.1×</code>.</li>
  <li><strong>Use Timed Holds (7–10 min display + ~60s server grace) instead of long DB transactions:</strong> Never hold DB locks across user checkout or Cloudflare&apos;s ~100–125s timeout; pair <strong>Lazy Expiration</strong> (instant recovery on assigned seats) with an <strong>Active Sweeper</strong> (mandatory for GA pool restoration) and DB invariants (<code>available + held + sold = total</code>, partial unique index on active/confirmed seats).</li>
  <li><strong>Defend against Hold-Hoarding, scalper loops, and late payments at the database boundary:</strong> Pair a concurrent <code>ACTIVE</code> hold cap (Demo 3 stopped a 15-request bot at 4 seats) with a hard per-event <code>CONFIRMED</code> ticket purchase cap per account/device/card, treat server DB time as the sole source of truth, and reject post-expiry confirmations into an automatic refund flow (built in Lesson 9.4).</li>
  <li><strong>Spend on admission control instead of 24/7 idle servers:</strong> Pairing a modest baseline with an edge waiting room + short burst autoscaling cut monthly cost by <strong><code>81.2%</code></strong> (<code>$2,400 → $452/month</code> in Demo 1) while keeping database write load permanently safe — next up, <a href="/courses/system-design/learn?lessonSlug=sysd-9-2-chong-trung">Lesson 9.2</a> builds the four database anti-double-booking primitives in depth.</li>
</ul>

<a class="link-card" href="https://developers.cloudflare.com/waiting-room/" target="_blank" rel="noopener">
  <span class="lc-ico">🚦</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Official Documentation — Waiting Room</span><span class="lc-sub">How edge-level virtual waiting rooms absorb flash-sale traffic spikes and meter admitted users into origin checkout servers safely.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/explicit-locking.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Official Documentation — Explicit Locking</span><span class="lc-sub">Authoritative reference on row-level locking, lock queues, and <code>SKIP LOCKED</code> foundations that power Chapter 9&apos;s anti-double-booking core.</span></span>
</a>
<a class="link-card" href="https://stripe.com/blog/idempotency" target="_blank" rel="noopener">
  <span class="lc-ico">💳</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering — Designing Robust and Predictable APIs with Idempotency</span><span class="lc-sub">Why every <code>POST /holds</code> and payment confirmation endpoint needs idempotency keys so mobile retries never lock duplicate seats.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Documentation — node:sqlite &amp; node:zlib</span><span class="lc-sub">Reference for Node&apos;s built-in <code>DatabaseSync</code> SQLite module and <code>zlib.gzipSync</code> used in Demos 2 and 3.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 9 · Bài 9.1 · Case study: đặt vé chống double-booking</span>
<h2>Bài toán đằng sau mở bán vé đột biến: tồn kho hữu hạn, giữ chỗ có hạn và cú sốc gấp 3.000 lần phút mở cổng</h2>
<p class="lead">Ở Chương 8, bạn đã xây sổ cái tài chính nơi tiền không bao giờ được mất hay tiêu hai lần. Sang <strong>Chương 9 (Đặt vé chống double-booking — chống bán trùng một chỗ)</strong>, ta đụng một ràng buộc vật lý cực kỳ khắc nghiệt: <strong>tồn kho hữu hạn tuyệt đối dưới cú sốc mở bán đột biến (flash-sale spike)</strong>. Khi 180.000 người hâm mộ cùng bấm &quot;Mua&quot; lúc đúng 10:00:00 để tranh 20.000 ghế, mọi mẫu CRUD quen thuộc đều gãy cùng một lúc. Trong bài này, bạn sẽ mổ xẻ vì sao các đợt mở bán sập (gồm bài học định tính từ sự cố quá tải Ticketmaster tháng 11/2022), ước lượng tải đỉnh, tồn kho ma và chi phí hạ tầng bằng mã chạy thật, so sánh tận gốc bài toán xung đột giữa <strong>ghế có số (Assigned Seating)</strong> với <strong>vé không số (General Admission)</strong>, và tự tay dựng bộ máy <strong>giữ chỗ có hạn (Timed Hold)</strong> cho cả hai loại tồn kho trên <code>node:sqlite</code> với hết hạn lười (lazy expiration), bộ quét nền (active sweeper) và trần chống gom hàng.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/api-design/learn?lessonSlug=api-11-4-dat-lich">API &amp; System Design — 11.6 Phỏng vấn: thiết kế API cho hệ thống đặt lịch</a> (cùng nền tảng khoá/đồng thời ở <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-5-4-backend">Operating Systems for Developers — 5.4</a> và <a href="/courses/postgresql/learn?lessonSlug=postgresql-11-4-khoa-deadlock">PostgreSQL — 11.4</a>): hợp đồng API đặt lịch cơ bản, vì sao kiểu đọc-rồi-ghi gây đặt trùng một khung giờ, và cách dùng khoá dòng cơ bản. Bài này <strong>không</strong> lặp lại các ví dụ <code>seats(A7)</code> hay đặt lịch hẹn 1-1 đó — thay vào đó, ta đi thẳng vào <strong>vật lý hệ thống của cú sốc mở bán vé</strong>: tỉ số đỉnh/trung bình hàng nghìn lần, tách tầng đọc khỏi tầng ghi, mô hình dữ liệu ghế có số vs vé không số, toán học TTL giữ chỗ, đòn tấn công gom hàng và dựng bộ máy giữ chỗ kép chạy thật.</p></div>

<p>Bài này xác định trọn vẹn không gian bài toán và nền dữ liệu cho cả Chương 9. Ngay sau đây, <a href="/courses/system-design/learn?lessonSlug=sysd-9-2-chong-trung">Bài 9.2</a> sẽ đi sâu vào bốn vũ khí chống bán trùng ở tầng CSDL (ràng buộc <code>UNIQUE</code>, <code>SELECT ... FOR UPDATE SKIP LOCKED</code>, <code>UPDATE ... WHERE available &gt; 0</code> và Exclusion constraint của PostgreSQL), <a href="/courses/system-design/learn?lessonSlug=sysd-9-3-hang-cho">Bài 9.3</a> thiết kế phòng chờ ảo (virtual waiting room) và kiểm soát lượt vào (Cloudflare Waiting Room, token hàng chờ, chống bot), <a href="/courses/system-design/learn?lessonSlug=sysd-9-4-thanh-toan-giu-cho">Bài 9.4</a> dựng mini-saga Giữ chỗ → Thanh toán → Xác nhận kèm hoàn tiền tự động khi thanh toán về trễ và bài toán đặt phòng lab/thiết bị trong LabFlow, rồi <a href="/courses/system-design/learn?lessonSlug=sysd-9-5-lab">Bài 9.5</a> gom toàn chương vào bài lab thực hành. Nếu muốn đọc thêm một dự án full-stack hoàn chỉnh về bán vé bên cạnh khoá kiến trúc này, bạn có thể tham khảo thêm khoá <a href="/courses/event-ticketing-system">Event Ticketing System</a>.</p>

<h3>1. Nếu đã học api-design Ch11: từ đặt lịch bình lặng sang cú sốc mở bán — và bài học Ticketmaster 2022</h3>

<p>Nếu bạn đã học <strong>api-design Chương 11</strong> (<a href="/courses/api-design/learn?lessonSlug=api-11-4-dat-lich">Bài 11.6: Thiết kế API cho hệ thống đặt lịch</a>), đó là bài toán đặt lịch ở nhịp sống bình thường: sinh viên đặt lịch gặp giảng viên hoặc khám bệnh, thi thoảng hai người bấm trùng một khung giờ và một khoá lạc quan hay chỉ mục duy nhất là đủ phân thắng bại. Giờ hãy nhân đám đông lên mười nghìn lần và nén toàn bộ nhu cầu cả tháng vào <strong>đúng 60 giây</strong>. Mọi giả định cũ lập tức sụp đổ:</p>
<ul>
  <li><strong>Ở đặt lịch bình lặng</strong>, yêu cầu rải đều theo giờ và ngày, mỗi người chọn một khung giờ khác nhau, và đọc trực tiếp từ PostgreSQL vẫn đủ nhanh.</li>
  <li><strong>Ở mở bán vé đột biến (flash-sale spike)</strong>, lưu lượng nhảy vọt hàng nghìn lần so với trung bình tháng vào đúng một giây cố định, hàng chục nghìn người cùng tranh những hàng ghế đầu hoặc hạng vé đứng giống hệt nhau, bot đầu cơ bắn request dày đặc, và thời gian thanh toán kéo dài nhiều phút (nhập thẻ, 3DS — <em>3-D Secure</em>, bước xác thực chủ thẻ bằng OTP hoặc ứng dụng ngân hàng — hay quét mã QR) — quá dài để có thể giữ một giao dịch CSDL mở.</li>
</ul>

<p><strong>Bốn liên tưởng đời thường để nắm chắc bản chất hệ thống đặt vé:</strong></p>
<ul>
  <li><strong>Cú sốc mở bán (Flash-sale spike) = Cả thành phố đứng trước cửa một rạp phim 200 ghế đợi đúng 10:00:00 mở chốt:</strong> Ngày thường mỗi giờ chỉ có 2 người ghé mua vé. Đúng 10:00:00 sáng công chiếu, 20.000 người cùng ùa qua đúng một cánh cửa kính. Nếu bạn mở toang cho tất cả chen thẳng tới một nhân viên bán vé duy nhất, cửa sẽ vỡ trước khi nhân viên kịp in tấm vé đầu tiên.</li>
  <li><strong>Bán trùng chỗ (Double-booking) = Hai người cùng cầm vé in ghế A7 bước vào rạp:</strong> Một khi đã thu tiền và xuất vé, bạn không thể &quot;đối soát sau&quot; để nhét hai người ngồi chung một chiếc ghế vật lý. Nhất quán mạnh (strict consistency) lúc chốt tồn kho là điều không thể thương lượng.</li>
  <li><strong>Giữ chỗ có hạn (Timed Hold / Reservation Lease) = Kẹp tấm biển &quot;Đã có người chọn — vui lòng thanh toán trong 10 phút&quot; lên lưng ghế:</strong> Bạn không thể bắt cả rạp đứng im chờ một vị khách lục ví tìm tiền. Thay vào đó, nhân viên kẹp biển tạm có hạn giờ lên ghế họ chọn. Trả tiền trong 10 phút thì ghế thành của họ vĩnh viễn; quá giờ không quay lại thì nhân viên gỡ biển giao ghế cho người tiếp theo.</li>
  <li><strong>Tồn kho ma (Ghost Inventory) = 80 người quăng ba lô lên ghế giữ chỗ rồi ra ngoài nghe điện thoại quên quay lại:</strong> Gần nửa rạp đang trống trơn, chưa ai trả một đồng nào, nhưng bảng điện tử ngoài cửa vẫn báo &quot;HẾT VÉ&quot; — làm khách mua thật bỏ về cho tới khi hết giờ nhân viên mới gom ba lô ra.</li>
</ul>

<h4>Sự cố thật đã kiểm chứng: Ticketmaster mở bán trước vé tour Taylor Swift (15/11/2022)</h4>
<div class="callout danger"><p><strong>Khi nhu cầu phút mở cổng đụng bot đầu cơ và các nút thắt dính chặt nhau:</strong> Ngày <strong>15/11/2022</strong>, Ticketmaster mở bán trước (presale) vé tour diễn của Taylor Swift và hứng chịu sự cố quá tải nghiêm trọng nổi tiếng toàn cầu. Nhu cầu đồng thời khổng lồ từ người hâm mộ cộng dồn với làn sóng bot đầu cơ tự động (ta trình bày định tính quy mô truy cập thay vì trích các con số thứ cấp chưa có nguồn gốc còn sống kiểm chứng) đã làm tràn hàng chờ ảo, đứng cứng luồng chọn ghế và thanh toán, gây lỗi timeout hàng loạt và buộc Ticketmaster phải huỷ đợt mở bán công khai kế tiếp.</p>
<p><strong>Ba bài học kiến trúc rút thẳng từ vụ này:</strong> (1) <strong>QPS trung bình cả tháng hoàn toàn vô nghĩa</strong> — hệ thống đặt vé nhàn rỗi 99% thời gian trong tháng nhưng bị nghiền nát trong vài phút mở cổng; (2) <strong>bot khuếch đại cả đọc lẫn ghi</strong>, bóp nghẹt người mua thật nếu không có tầng kiểm soát lượt vào và lọc bot đứng <em>trước</em> lõi tồn kho (Bài 9.3); và (3) <strong>tầng đọc (xem sơ đồ ghế) phải tách vật lý khỏi tầng ghi (khoá tồn kho)</strong> để đám đông bấm F5 xem ghế không bao giờ làm sập giao dịch thanh toán.</p></div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Biên mạng, CDN &amp; Phòng chờ ảo (Bài 9.3)</span><span class="lz-v">Hấp thụ cơn lũ phút mở cổng trước khi chạm máy chủ gốc: lọc bot, phát bố cục sơ đồ ghế tĩnh từ CDN, và nhỏ giọt người mua vào luồng thanh toán bằng token hàng chờ có chữ ký đúng trong ngưỡng CSDL chịu được.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Tầng đọc qua Cache (Bài này)</span><span class="lz-v">Phục vụ các lượt đọc tình trạng vé dày đặc (<code>GET /availability</code>) từ ảnh chụp CDN/Redis (TTL 1–3 giây, bitset nén hoặc tóm tắt khu vực). Chấp nhận lệch 1–3 giây để 50.000 lượt đọc/giây không bao giờ chạm PostgreSQL.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Lõi Giữ chỗ có hạn &amp; Tồn kho (Bài 9.1 &amp; 9.2)</span><span class="lz-v">Trái tim nhất quán mạnh. Bảo đảm <code>0</code> bán trùng cho cả ghế có số lẫn vé không số bằng ràng buộc/khoá CSDL, cấp phiếu giữ chỗ <code>HELD</code> có <code>expires_at</code> tính theo đồng hồ server, và đặt trần số chỗ giữ mỗi tài khoản để chống gom hàng.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · Thanh toán bất đồng bộ, Quét hết hạn &amp; Bù trừ (Bài 9.4)</span><span class="lz-v">Làm việc với cổng thanh toán (VNPay/MoMo/Stripe) <strong>bên ngoài</strong> khoá CSDL, quét trả tồn kho quá hạn về trạng thái trống, và hoàn tiền tự động nếu webhook thanh toán về trễ sau khi giữ chỗ đã hết hạn.</span></div>
</div>

<div class="note-ct"><p><strong>Liên hệ dự án thật (<code>cuongthai.com</code> &amp; LabFlow):</strong> Hai sự thật vận hành có sẵn ngay trên <code>cuongthai.com</code> khớp thẳng vào bài toán đặt vé: (1) <strong>Cloudflare cắt mọi HTTP request chạy quá ~100–125 giây (lỗi HTTP 524)</strong> — nên bạn tuyệt đối <em>không được</em> giữ một kết nối HTTP đồng bộ treo chờ tới lượt mua hay chờ khách nhập OTP; cả phòng chờ lẫn thanh toán đều phải là các request ngắn không trạng thái kết hợp polling/webhook. (2) Trong <strong>CT Work</strong> trên <code>cuongthai.com</code>, agent AI nhận việc bằng <strong>lease</strong> (thuê việc có hạn kèm heartbeat) và có bộ quét chạy mỗi <strong>60 giây</strong> để thu hồi việc hết hạn — đó chính là <em>mẫu giữ chỗ có hạn + bộ quét nền (timed hold + active sweeper)</em> dùng để thu hồi vé bị bỏ ngang! Còn ở đồ án SWP391 / dự án xuyên suốt <strong>LabFlow</strong>, tuần mở đăng ký đầu kỳ kết hợp <strong>cả hai</strong> mô hình tồn kho cùng lúc: phòng lab và máy hiện sóng định danh riêng (<code>Phòng A302 09:00–11:00</code>, <code>OSC-04</code>) đặt cạnh thiết bị dùng chung không số (<code>20 bộ kit Arduino IoT giống hệt nhau</code>).</p></div>

<h3>2. Con số trước, sơ đồ sau: ước lượng cú sốc mở bán, tồn kho ma và chi phí hạ tầng</h3>

<p>Đừng bao giờ vẽ sơ đồ hộp trước khi đặt con số lên bàn. Ba nhóm con số quyết định toàn bộ kiến trúc của bạn: (1) tỉ số giữa <strong>QPS trung bình 30 ngày</strong> với <strong>QPS đỉnh 10 giây đầu mở cổng</strong>, (2) số kết nối PostgreSQL hoạt động đồng thời mà nhánh ghi đòi hỏi theo <strong>Định luật Little (<code>L = λ × W</code></strong> — đã học ở <a href="/courses/system-design/learn?lessonSlug=sysd-1-2-nut-that">Bài 1.2</a>), và (3) lượng tồn kho bị đóng băng thành <strong>tồn kho ma (ghost inventory)</strong> ứng với từng mức TTL giữ chỗ. Demo 1 (<code>chay/sysd-9-1-bai-toan/01-uoc-luong-flash-sale-va-chi-phi.mjs</code>) mô hình hoá ba quy mô cụ thể với mọi giả định đều sửa được qua biến môi trường:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-9-1-bai-toan/01-uoc-luong-flash-sale-va-chi-phi.mjs (trích: tính đỉnh mở bán, Định luật Little &amp; tồn kho ma)</span>
const peak10sFans = sc.fans * PEAK_10S_SHARE;
const peakReadQps = (peak10sFans * READ_POLLS_PER_USER) / 10;
const peakWriteQps = (peak10sFans * WRITE_ATTEMPTS_PER_USER) / 10;
const spikeRatio = (peakReadQps + peakWriteQps) / avgMonthQps;

<span class="tok-comment">// Định luật Little cho nhánh ghi CSDL: L = lambda_write * W_seconds</span>
const connNeeded = peakWriteQps * (DB_TX_MS / 1000);

<span class="tok-comment">// Số đợt xả tồn kho ma để bán &gt;= 95% ghế: r^k &lt;= 0.05</span>
const r = Math.min(0.95, Math.max(0.05, HOLD_ABANDON_PCT / 100));
const waves = Math.ceil(Math.log(0.05) / Math.log(r));
const clearMinutes = waves * t.min;</code></pre>

<p>Output chạy thật trên máy soạn (macOS arm64, Node v26.8.1 — toàn bộ đơn giá và tỉ lệ ở Phần A–C là giả định ước lượng công khai để bạn tự thay đổi và tính lại):</p>

<div class="out">=== PHAN A: QPS TRUNG BINH vs CU SOC MO BAN (FLASH-SALE SPIKE) ===
Gia dinh: 60s mo cong | 45% don vao 10s dinh | 4 luot doc + 1.2 luot bam giu cho/nguoi | DB tx = 25 ms | PG pool = 100
Kich ban                      | TB 30 ngay | Doc dinh/s | Ghi dinh/s | Ti so dinh/TB | Ket noi L=l*W | Trang thai PG
------------------------------+------------+------------+------------+---------------+---------------+------------------------
LabFlow (mo dang ky ky moi)   |       1.50 |        216 |         65 |          187x |           1.6 | DU SUC (chua tran pool)
San van dong (20k ghe)        |      12.36 |     32,400 |      9,720 |        3,407x |         243.0 | TRAN POOL 2.4x!
Sieu concert (60k ghe)        |      15.60 |     54,000 |     16,200 |        4,499x |         405.0 | TRAN POOL 4.0x!

=== PHAN B: TON KHO MA (GHOST INVENTORY) THEO TTL GIU CHO ===
Gia dinh: 20,000 ghe bi giu kin trong 30s dau | Ti le bo ngang thuong = 40% | Khi co bot/chon nham = 75%
TTL giu cho    | Ghe &quot;ma&quot; (thuong) |  Ghe &quot;ma&quot; (bot) | Uoc luong ban sach* | Nhan xet van hanh
---------------+-------------------+-----------------+---------------------+---------------------------------------
3 phut         |             8,000 |          15,000 |     12 phut (4 dot) | Qua gap: khach nhap OTP ngan hang de het han
7 phut         |             8,000 |          15,000 |     28 phut (4 dot) | Can bang cho flash sale: du nhap the/QR nhanh
10 phut        |             8,000 |          15,000 |     40 phut (4 dot) | Tieu chuan pho bien: du 3DS/OTP, it ton kho ma
15 phut        |             8,000 |          15,000 |     60 phut (4 dot) | Khoa ton kho lau; song xa hang dot 2 lon
30 phut        |             8,000 |          15,000 |    120 phut (4 dot) | NGUY HIEM: ghe trong bi an nua gio -&gt; bo mua
*Mo hinh uoc luong can tren: ceil(ln(0.05)/ln(r)) * TTL (gia dinh ghe nha ra duoc giu lai ngay va ti le bo ngang r khong doi qua cac dot — KHONG phai so do thuc!).

=== PHAN C: CHI PHI HA TANG 30 NGAY — CHAY CUM LON 24/7 vs NEN VUA + PHONG CHO BIEN ===
Gia dinh: 2 dot mo ban/thang (2h nong/dot) | Cum lon 24/7 = $2400/thang | Nen = $180/thang | Phong cho + CDN = $200/thang | Burst = $18/h
  1. Phuong an 1 — Giu cum lon chiu dinh 24/7:          $2,400.00/thang ($28,800.00/nam)
  2. Phuong an 2 — Nen vua + Phong cho bien + Burst:    $452.00/thang (nen $180 + bien $200 + 4h burst $72)
  =&gt; Tiet kiem: $1,948.00/thang (81.2%) — va DB luon duoc chan tai dinh trong gioi han pool.</div>

<div class="callout warn"><p><strong>Bốn quy luật kiến trúc rút thẳng từ các con số trên:</strong> Các đầu vào trong Demo 1 (<code>45%</code> lưu lượng phút đầu dồn vào 10 giây đỉnh, <code>4</code> lượt đọc sơ đồ + <code>1,2</code> lượt bấm giữ chỗ mỗi người, giao dịch CSDL <code>25 ms</code>, pool PG <code>100</code> kết nối, tỉ lệ bỏ ngang <code>40%</code> và đơn giá cloud) là giả định ước lượng minh bạch bạn có thể thay đổi ngay ở Thực hành 1. Bốn kết luận then chốt hiện ra tức thì:</p>
<ol>
  <li><strong>QPS trung bình tháng là cái bẫy chết người:</strong> Một sự kiện sân vận động 20.000 ghế chỉ có trung bình <strong><code>12,36 req/s</code></strong> cả tháng — nhìn qua tưởng một VPS nhỏ chạy dư sức. Nhưng trong 10 giây mở cổng, tải vọt lên gấp <strong><code>3.407 lần</code></strong> thành <code>32.400</code> lượt đọc/s + <code>9.720</code> lượt ghi/s! Ngược lại, LabFlow mở đăng ký đầu kỳ (<code>1.200</code> sinh viên) chỉ đạt đỉnh <code>65</code> ghi/s → <code>L = 1,6</code> kết nối DB, một máy PostgreSQL đơn gánh gọn mà không cần mua phòng chờ ảo.</li>
  <li><strong>Connection pool của CSDL vỡ trước khi CPU kịp lên 100%:</strong> Với <code>9.720</code> lệnh ghi giữ chỗ/s × <code>0,025 s</code> = <strong><code>243,0</code></strong> giao dịch chạy đồng thời (và <code>405,0</code> ở siêu concert 60k ghế), ghi trực tiếp tràn pool <code>100</code> kết nối gấp <strong><code>2,4×</code> đến <code>4,0×</code></strong>. Các giao dịch xếp hàng chờ nối đuôi nhau, độ trễ vọt quá 125 giây và Cloudflare cắt sạch bằng lỗi HTTP 524.</li>
  <li><strong>TTL giữ chỗ quyết định trực tiếp bao nhiêu ghế bị &quot;giấu&quot; dưới dạng tồn kho ma:</strong> Với tỉ lệ bỏ ngang <code>40%</code>, có tới <code>8.000</code> trong <code>20.000</code> ghế biến thành tồn kho ma chỉ sau 30 giây — còn nếu bị bot gom (<code>75%</code>), <strong><code>15.000</code> ghế biến mất mà chưa ai trả một đồng nào!</strong> Lưu ý quan trọng: cột ước lượng thời gian bán sạch ở Phần B (<code>12 / 28 / 40 / 60 / 120 phút</code>) chỉ là <strong>mô hình ước lượng cận trên</strong> theo công thức <code>ceil(ln(0,05) / ln(r)) × TTL</code>, <em>không phải số đo thực tế</em>. Mô hình này dựa trên hai giả định lý tưởng: (a) mọi ghế vừa nhả ra đều bị đợt khách kế tiếp giữ lại ngay lập tức, và (b) tỉ lệ bỏ ngang <code>r</code> giữ nguyên không đổi qua từng đợt. <strong>Đừng đem con số &quot;40 phút&quot; đi nói khi phỏng vấn như một số đo thật</strong> — thay vào đó, hãy dùng công thức để giải thích cơ chế: TTL dài (như <code>30 phút</code>) nhân độ trễ tồn kho ma lên nhiều đợt và tạo sóng giẫm đạp đợt 2 rất lớn, còn vùng <strong><code>7–10 phút</code></strong> cân bằng giữa thời gian nhập 3DS/OTP của khách thật với tốc độ giải phóng ghế.</li>
  <li><strong>Trả tiền cho kiểm soát lượt vào, đừng trả tiền nuôi sắt nhàn rỗi 24/7:</strong> Duy trì một cụm máy chủ khổng lồ cả tháng chỉ để phục vụ hai đợt mở bán tốn <strong><code>$2.400/tháng</code></strong> (<code>$28.800/năm</code>). Giữ nền vừa (<code>$180</code>) + phòng chờ biên &amp; CDN (<code>$200</code>) + 4 giờ auto-scale cao điểm (<code>$72</code>) chỉ hết <strong><code>$452/tháng</code></strong> — tiết kiệm <strong><code>81,2%</code></strong> mà CSDL lúc nào cũng nằm an toàn dưới trần pool.</li>
</ol></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — tự động mở rộng (auto-scale) thêm hàng chục pod Node.js không trạng thái lúc mở bán mà không có kiểm soát lượt vào chỉ làm sập NHANH HƠN.</strong> Khi độ trễ <strong>p99</strong> (phân vị thứ 99 — 99% yêu cầu xong nhanh hơn mức này, 1% chậm nhất bị kẹt trên đó) vọt lên lúc 10:00:05, autoscaler thấy lượng request chờ cao liền bật thêm 40 container Express. Mỗi container lại mở riêng một <strong>pool Prisma</strong> (nhóm kết nối CSDL mở sẵn mà thư viện ORM Prisma giữ riêng trong mỗi container) gồm 10–20 kết nối → 400–800 kết nối lao thẳng vào một nút PostgreSQL chính duy nhất, gây <strong>lock convoy</strong> (tắc nghẽn khoá dây chuyền — nhiều giao dịch xếp hàng dài chờ cùng một khoá, làm tất cả cùng chậm dây chuyền) và sập toàn bộ. Luôn chặn trần đồng thời <em>trước</em> PostgreSQL bằng phòng chờ ảo (Bài 9.3) kết hợp <strong>PgBouncer</strong> (bộ gom kết nối đứng trước PostgreSQL giúp gom hàng trăm kết nối ứng dụng vào một số nhỏ kết nối CSDL thật) thay vì mù quáng nhân thêm pod app.</p></div>

<h3>3. Ghế có số (Assigned Seating) vs vé không số (General Admission): hai mô hình tồn kho, hai bài toán xung đột hoàn toàn khác</h3>

<p>Nhiều lập trình viên tưởng &quot;tồn kho vé&quot; chỉ có một kiểu bảng duy nhất. Thực tế, mọi hệ thống đặt chỗ đều chia thành <strong>hai mô hình tồn kho khác hẳn nhau về bản chất</strong> — và mỗi loại gãy theo một kiểu nút thắt khác nhau:</p>

<table>
  <thead>
    <tr>
      <th>Tiêu chí</th>
      <th>Ghế có số (Assigned Seating)</th>
      <th>Vé không số / Kho chung (General Admission — GA)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Ví dụ thực tế</strong></td>
      <td>Ghế VIP concert (<code>VIP-A01</code>), ghế rạp phim, ghế máy bay, ca phòng lab LabFlow (<code>Phòng A302 09:00</code>) &amp; máy hiện sóng có số seri (<code>OSC-04</code>).</td>
      <td>Vé khu đứng (<code>GA-STANDING: 10.000</code>), vé lễ hội, hàng flash-sale thương mại điện tử, <code>20 bộ kit Arduino giống nhau</code> trong LabFlow.</td>
    </tr>
    <tr>
      <td><strong>Đơn vị tồn kho</strong></td>
      <td>Mỗi ghế vật lý là một dòng riêng (<code>50.000</code> ghế = <code>50.000</code> dòng/sự kiện).</td>
      <td>Một dòng bộ đếm theo hạng vé (<code>5</code> hạng = <code>5</code> dòng, hoặc <code>5 × K</code> dòng bucket khi chia nhỏ).</td>
    </tr>
    <tr>
      <td><strong>Nút thắt xung đột chính</strong></td>
      <td><strong>Bão đụng ghế từ sơ đồ cache cũ:</strong> hàng nghìn người cùng nhìn thấy hàng đầu màu xanh trên sơ đồ cũ và cùng gửi <code>POST /holds</code> vào ghế <code>A01</code> → bùng nổ lỗi <code>409 Conflict</code> và vòng thử lại.</td>
      <td><strong>Xếp hàng nối tiếp trên một dòng đếm nóng (Hot Row):</strong> mọi người mua đều trừ chung trên đúng 1 dòng <code>available_qty</code> (y hệt bài toán Hot Account ở <a href="/courses/system-design/learn?lessonSlug=sysd-8-1-so-cai">Bài 8.1</a>!).</td>
    </tr>
    <tr>
      <td><strong>Kích thước payload đọc</strong></td>
      <td>Rất nặng nếu trả JSON đầy đủ (<code>4+ MiB</code> cho 50k ghế); phải tách bố cục tĩnh (CDN cache vĩnh viễn) + <strong>bitset trạng thái 2 bit/ghế</strong>.</td>
      <td>Siêu nhẹ (<code>&lt; 1 KiB</code> JSON tóm tắt số lượng còn theo khu, cache tại biên 1–3 giây cực dễ).</td>
    </tr>
    <tr>
      <td><strong>Thu hồi giữ chỗ hết hạn</strong></td>
      <td>Tự hồi phục ngay lập tức nhờ <strong>Lazy Expiration (hết hạn lười)</strong> lúc đọc/ghi (<code>status=&apos;HELD&apos; AND hold_expires_at &lt;= now</code>), kèm Active Sweeper để cập nhật báo cáo.</td>
      <td><strong>Bắt buộc có Active Sweeper (bộ quét nền):</strong> vì không có mã ghế cụ thể để kiểm tra, lượng <code>held_qty</code> quá hạn sẽ bị đóng băng mãi cho tới khi sweeper cộng trả lại vào <code>available_qty</code>.</td>
    </tr>
    <tr>
      <td><strong>Cách giảm xung đột phút mở cổng</strong></td>
      <td>Tạm chuyển giao diện từ tự chấm ghế sang <strong>Best-Available Allocation (hệ thống tự gán ghế trống tốt nhất)</strong> theo khu vực + số lượng.</td>
      <td><strong>Chia bucket tồn kho (Inventory Sharding):</strong> tách <code>2.000</code> vé GA thành <code>10–20</code> dòng bucket <code>100–200</code> vé + cờ ngắt nhanh khi bán hết (sold-out short-circuit).</td>
    </tr>
  </tbody>
</table>

<p>Hãy kiểm chứng cả ba hiệu ứng vật lý đó bằng mã chạy thật ở Demo 2 (<code>chay/sysd-9-1-bai-toan/02-ghe-co-so-vs-ve-khong-so.mjs</code>): (A) tự chấm ghế trên sơ đồ cũ vs Best-Available, (B) 1 dòng đếm GA vs chia 10 bucket (có và không có cờ ngắt bán hết!), và (C) đo thật <code>Buffer.byteLength</code> + <code>zlib.gzipSync</code> cho sơ đồ 50.000 ghế:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-9-1-bai-toan/02-ghe-co-so-vs-ve-khong-so.mjs (trích: nén trạng thái 50.000 ghế thành bitset 2 bit/ghế)</span>
const bitsetBytes = Math.ceil((totalSeats * 2) / 8); <span class="tok-comment">// 2 bit/ghế: 00=AVAILABLE, 01=HELD, 10=SOLD, 11=BLOCKED</span>
const bitsetBuf = Buffer.alloc(bitsetBytes);
for (let i = 0; i &lt; totalSeats; i++) {
  const r = rng();
  const code = r &lt; 0.45 ? 0 : r &lt; 0.75 ? 1 : r &lt; 0.98 ? 2 : 3;
  const byteIdx = (i * 2) &gt;&gt; 3;          <span class="tok-comment">// vị trí bit i*2; &gt;&gt; 3 = chia lấy nguyên cho 8 -&gt; chỉ số byte (1 byte = 8 bit = 4 ghế)</span>
  const shift = (i * 2) &amp; 7;             <span class="tok-comment">// &amp; 7 = chia lấy dư cho 8 -&gt; vị trí bit bắt đầu trong byte đó (0, 2, 4 hoặc 6)</span>
  bitsetBuf[byteIdx] |= (code &lt;&lt; shift); <span class="tok-comment">// dịch mã 2-bit sang đúng khe, rồi OR gán (|=) để không xoá 3 ghế còn lại trong byte</span>
}
const fullGzipBuf = zlib.gzipSync(fullJsonBuf);
const bitsetGzipBuf = zlib.gzipSync(bitsetBuf);</code></pre>

<p><strong>Vì sao 4 ghế nằm gọn trong 1 byte (ví dụ cụ thể: Ghế số 5 → Byte 1, bit 2–3):</strong> Mỗi ghế chỉ có 4 trạng thái (<code>00</code>=AVAILABLE, <code>01</code>=HELD, <code>10</code>=SOLD, <code>11</code>=BLOCKED) nên chỉ cần <strong>2 bit</strong>. Vì 1 byte có 8 bit, ta nhét vừa khít <code>8 / 2 = 4</code> ghế vào mỗi byte (ghế <code>0–3</code> nằm ở byte <code>0</code>; ghế <code>4–7</code> nằm ở byte <code>1</code>). Xét <strong>ghế <code>i = 5</code></strong> đang ở trạng thái <code>SOLD</code> (<code>code = 2 = 10</code> ở hệ nhị phân): vị trí bit là <code>5 * 2 = 10</code>; <code>byteIdx = 10 &gt;&gt; 3 = Math.floor(10 / 8) = 1</code> (<strong>byte 1</strong>); <code>shift = 10 &amp; 7 = 10 % 8 = 2</code> (<strong>bit 2–3</strong>); <code>code &lt;&lt; 2</code> đẩy <code>10</code> sang trái 2 vị trí thành <code>00001000</code>; cuối cùng <code>|=</code> ghép đúng 2 bit đó vào <code>bitsetBuf[1]</code> mà không làm mất trạng thái của ghế 4, 6 hay 7:</p>

<table>
  <thead>
    <tr>
      <th>Vị trí bit trong Byte 1</th>
      <th>Bit 7–6 (<code>shift = 6</code>)</th>
      <th>Bit 5–4 (<code>shift = 4</code>)</th>
      <th>Bit 3–2 (<code>shift = 2</code>)</th>
      <th>Bit 1–0 (<code>shift = 0</code>)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Ghế được nén vào khe</strong></td>
      <td>Ghế <code>i = 7</code></td>
      <td>Ghế <code>i = 6</code></td>
      <td><strong>Ghế <code>i = 5</code> → <code>10</code> (SOLD)</strong></td>
      <td>Ghế <code>i = 4</code></td>
    </tr>
  </tbody>
</table>

<p>Output chạy thật trên máy soạn (macOS arm64, Node v26.8.1 — mô phỏng cố định hạt giống + đo nén <code>zlib.gzipSync</code> thực tế):</p>

<div class="out">=== PHAN A: GHE CO SO (5,000 NGUOI TRANH 200 GHE VIP) ===
  1. Tu bam ghe tren so do cache cu (50 nguoi/chu ky refresh):
     Da giu = 200/200 | Tong luot thu ghi = 3,328 | Dung ghe (409 Conflict) = 3,128 | TB 16.64 luot ghi / 1 ghe thanh cong
  2. He thong tu gan ghe tot nhat (Best-Available theo khu vuc):
     Da giu = 200/200 | Tong luot thu ghi = 200 | Dung ghe (409 Conflict) = 0 | TB 1.00 luot ghi / 1 ghe thanh cong
  =&gt; Best-Available giam 16.64x so luot ghi cham DB va loai bo 3,128 loi 409 Conflict gay bao retry!

=== PHAN B: VE KHONG SO / GA (5,000 NGUOI TRANH 2,000 VE) ===
  1. 1 dong dem chung (co ngat sold-out):          ban = 2,000 | tong ghi DB = 2,000 | tai dinh tren 1 dong = 2,000 (100% noi tiep)
  2. Chia 10 bucket + danh sach bucket con ve:  ban = 2,000 | tong ghi DB = 2,000 | min=200 / max=200 ghi/dong | chan nhanh sold-out=3,000
  3. BAY: Chia 10 bucket KHONG ngat sold-out:   ban = 2,000 | tong ghi DB = 32,245 | max=3,240 ghi/dong (het ve van quet du 10 bucket!)
  =&gt; Chia 10 bucket dung cach giam tai dinh moi dong 10.0x va ban dung 2,000/2,000 (0 ban vuot); quen co sold-out lam no 16.1x truy van DB!

=== PHAN C: DO KICH THUOC PAYLOAD SO DO GHE THAT (50,000 GHE, TRANG THAI PHAN TAN) ===
  1. JSON day du moi ghe:        4230.0 KiB tho  | 310.6 KiB sau gzip
  2. Bitset trang thai (2b/ghe): 12.21 KiB tho  | 10.20 KiB sau gzip (nho hon 30.5x sau gzip!)
  3. Tom tat so luong theo khu:  0.28 KiB tho  (dung cho GA / Best-Available)
  =&gt; Voi 100,000 luot tai so do/giay: JSON gzip ton 29.6 GiB/s vs Bitset gzip chi ton 0.97 GiB/s!</div>

<p>Hãy dừng lại đọc kỹ cả ba phát hiện từ Demo 2 — mỗi con số là một vết sẹo thật trên production:</p>
<ol>
  <li><strong>Vì sao các sàn bán vé lớn tắt chế độ tự chấm ghế trong 10 phút đầu mở bán:</strong> Khi 5.000 người cùng bấm hàng ghế VIP đầu trên bản cache cũ (làm mới sau mỗi 50 người), để giữ được <code>200</code> ghế đã phát sinh tới <code>3.328</code> lượt ghi và <strong><code>3.128</code> lỗi <code>409 Conflict</code></strong> (trung bình <code>16,64</code> lệnh ghi CSDL cho 1 ghế thành công!). Chuyển sang <strong>Best-Available Allocation</strong> kéo con số xuống đúng <code>200</code> lệnh ghi và <code>0</code> đụng độ — giảm <strong><code>16,64×</code></strong> khuếch đại ghi! (Ở Bài 9.2 bạn sẽ viết Best-Available chuẩn trên PostgreSQL bằng <code>SELECT ... FOR UPDATE SKIP LOCKED</code>.)</li>
  <li><strong>Cái bẫy ẩn khi chia bucket vé GA lúc vừa bán hết (Phần B, dòng 3!):</strong> Tách <code>2.000</code> vé GA sang <code>10</code> bucket kèm danh sách bucket còn vé giúp giảm tải đỉnh mỗi dòng đúng <strong><code>10,0×</code></strong> (<code>200</code> ghi/bucket so với <code>2.000</code>) với 0 vé bán vượt. <em>Nhưng</em> nếu bạn quên cờ ngắt nhanh khi bán hết (sold-out short-circuit), 3.000 khách tới sau sẽ lần lượt quét vòng qua đủ cả 10 bucket rỗng — làm tổng truy vấn CSDL vọt từ <code>2.000</code> lên <strong><code>32.245</code> (tệ hơn <code>16,1×</code>!)</strong> ngay đúng lúc vé đã bán sạch!</li>
  <li><strong>Tách hình học tĩnh khỏi trạng thái động của sơ đồ ghế (Phần C):</strong> Toạ độ vật lý của sân vận động (<code>x, y, hàng, cột, khu, giá</code>) hầu như không đổi trong buổi mở bán — hãy cache tệp JSON/SVG đó vĩnh viễn trên Cloudflare CDN/R2! Khi mở bán, client chỉ tải một <strong>bitset trạng thái 2 bit/ghế</strong> theo đúng thứ tự chỉ số: <code>50.000</code> ghế co từ <code>4.230,0 KiB</code> thô / <code>310,6 KiB</code> sau gzip xuống còn <strong><code>12,21 KiB</code> thô / <code>10,20 KiB</code> sau gzip (nhỏ hơn <code>30,5×</code>!)</strong>, giảm băng thông ở 100.000 lượt tải/giây từ <strong><code>29,6 GiB/s</code></strong> xuống chỉ còn <strong><code>0,97 GiB/s</code></strong>!</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — chạy thẳng <code>SELECT * FROM seat_inventory WHERE event_id = $1</code> từ PostgreSQL mỗi khi người dùng tải sơ đồ ghế.</strong> Dù bạn tối ưu <code>POST /holds</code> kỹ tới đâu, 32.400 người bấm F5 quét bảng 50.000 dòng mỗi giây sẽ đẩy CPU PostgreSQL kịch trần 100% và đốt hàng chục gigabyte băng thông mỗi giây trước khi kịp bán tấm vé đầu tiên. Luôn phục vụ sơ đồ ghế từ bitset nén hoặc tóm tắt khu vực cache ở biên (TTL 1–3 giây); chỉ để CSDL kiểm sự thật tuyệt đối khi người dùng thật sự bấm <code>POST /holds</code>.</p></div>

<h3>4. Giữ chỗ có hạn (Timed Hold): máy trạng thái, schema chuẩn hoá và chọn TTL không tự bắn vào chân</h3>

<p>Vì sao mọi hệ thống đặt vé nghiêm túc đều phải chèn trạng thái trung gian <strong><code>HELD</code> (giữ chỗ có hạn)</strong> giữa bước chọn ghế và bước thanh toán? Vì thao tác thanh toán của con người mất <strong>60 tới 300 giây</strong> (gõ số thẻ, quét mã QR ngân hàng, chờ tin nhắn OTP 3DS/VNPay). Như ta đã chứng minh ở <a href="/courses/system-design/learn?lessonSlug=sysd-8-1-so-cai">Bài 8.1</a> và <a href="/courses/system-design/learn?lessonSlug=sysd-8-2-luong-thanh-toan">Bài 8.2</a>, bạn <strong>tuyệt đối không được</strong> giữ một giao dịch hay khoá dòng PostgreSQL mở xuyên suốt lời gọi mạng ngoài hay thời gian chờ con người — một giao dịch treo 60 giây sẽ ghim khoá, chặn <code>VACUUM</code> và làm cạn connection pool ngay lập tức. Thay vào đó, thao tác giữ chỗ chỉ là một giao dịch ACID chạy <strong>~10 mili-giây</strong> đóng dấu <code>status = &apos;HELD&apos;</code> và <code>expires_at = NOW() + INTERVAL &apos;10 minutes&apos;</code>, commit ngay lập tức rồi trả kết nối về pool trong khi khách thong thả thanh toán.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Trạng thái 1 · AVAILABLE</span><span class="lz-t">Trống, sẵn sàng giữ chỗ</span><span class="lz-d">Hiện màu xanh trên bitset/tóm tắt cache. Chưa ai giữ phiếu thuê (lease) cho chỗ này.</span></div>
  <div class="lz-step"><span class="lz-k">Trạng thái 2 · HELD (TTL)</span><span class="lz-t">Phiếu giữ chỗ có hạn trong DB</span><span class="lz-d"><code>POST /holds</code> (kèm <code>Idempotency-Key</code>) commit trong ~10 ms, ghi <code>expires_at = now + TTL</code> theo đồng hồ server, trả mã checkout.</span></div>
  <div class="lz-step"><span class="lz-k">Trạng thái 3a · CONFIRMED / SOLD</span><span class="lz-t">Thanh toán xong trước hạn</span><span class="lz-d">Webhook thanh toán kiểm <code>status=&apos;ACTIVE&apos; AND expires_at &gt; now</code>, chốt ghế thành <code>SOLD</code> vĩnh viễn và xuất vé điện tử.</span></div>
  <div class="lz-step"><span class="lz-k">Trạng thái 3b · EXPIRED / RELEASED</span><span class="lz-t">Quá hạn hoặc khách tự huỷ</span><span class="lz-d">Lazy Expiration (ghế có số) hoặc Active Sweeper (kho GA + dọn nền) trả tồn kho về lại <code>AVAILABLE</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Biên giới · LATE PAYMENT</span><span class="lz-t">Webhook tiền về sau khi hết hạn</span><span class="lz-d">CSDL từ chối ghi đè chủ mới (<code>0</code> double-booking) và kích hoạt luồng hoàn tiền bù trừ tự động (làm kỹ ở Bài 9.4).</span></div>
</div>

<h4>Hợp đồng API gọn sạch cho production</h4>
<p>Giữ API đặt chỗ rõ ràng, có tính luỹ đẳng (idempotent) và tách biệt hoàn toàn với độ trễ cổng thanh toán:</p>
<pre><code class="language-text"><span class="tok-comment"># 1. Tầng đọc qua Cache (CDN / Redis s-maxage 1-3s; KHÔNG chạm PG chính theo từng user)</span>
GET  /v1/events/:eventId/availability?mode=bitset|summary
  -&gt; 200 OK  Cache-Control: public, max-age=1, s-maxage=2, stale-while-revalidate=3

<span class="tok-comment"># 2. Tạo phiếu giữ chỗ có hạn (kèm token Phòng chờ Bài 9.3 + Idempotency-Key)</span>
POST /v1/events/:eventId/holds
  Headers: Idempotency-Key: &lt;uuid&gt;, X-Admission-Token: &lt;signed-jwt&gt;
  Body:    { &quot;type&quot;: &quot;ASSIGNED&quot;, &quot;seatCodes&quot;: [&quot;VIP-A01&quot;] }
       or: { &quot;type&quot;: &quot;GA_POOL&quot;,  &quot;poolId&quot;: &quot;GA-STANDING&quot;, &quot;qty&quot;: 2 }
  -&gt; 201 Created  { &quot;holdId&quot;: &quot;HLD-...&quot;, &quot;displayExpiresAt&quot;: &quot;+8m&quot;, &quot;serverGraceSec&quot;: 60 }
  -&gt; 409 Conflict { &quot;code&quot;: &quot;SEAT_ALREADY_HELD&quot; }  (hoặc 429 USER_HOLD_CAP_REACHED)

<span class="tok-comment"># 3. Nhả chỗ chủ động (khi khách bấm &quot;Quay lại / Đổi ghế&quot; — trả tồn kho ngay lập tức!)</span>
DELETE /v1/holds/:holdId  -&gt; 204 No Content

<span class="tok-comment"># 4. Chốt chỗ (chỉ gọi từ worker xử lý Payment Webhook nội bộ — KHÔNG tin phía client!)</span>
POST /v1/internal/holds/:holdId/confirm
  -&gt; 200 OK { &quot;status&quot;: &quot;CONFIRMED&quot; }  |  409 { &quot;code&quot;: &quot;HOLD_EXPIRED_COMPENSATION_REFUND_REQUIRED&quot; }</code></pre>

<p><strong>Mẹo thực chiến — Khoảng đệm phía server (Server-Side Grace Window):</strong> Chú ý cách <code>POST /holds</code> trả về đồng hồ đếm ngược <code>8 phút</code> trên màn hình khách, trong khi CSDL thật sự lưu <code>expires_at = now + 9 phút</code> (dư thêm 60 giây đệm ẩn). Vì sao? Nếu một khách thật bấm &quot;Xác nhận OTP&quot; khi trên màn hình chỉ còn 3 giây và cổng ngân hàng mất 8 giây mới bắn webhook về, 60 giây đệm sẽ hấp thụ trọn vẹn độ trễ mạng — giảm hẳn các ca đau đầu &quot;đã trừ tiền nhưng giữ chỗ vừa hết hạn&quot; mà hầu như không làm tăng tồn kho ma!</p>

<h4>Schema PostgreSQL chuẩn hoá (hỗ trợ cả hai loại tồn kho + bất biến duy nhất cục bộ)</h4>
<p>Dưới đây là schema PostgreSQL mục tiêu tách bạch ghế có số, kho GA chia bucket và sổ giữ chỗ. <em>(Đoạn SQL PostgreSQL này không chạy trực tiếp trong bài — cần máy chủ PostgreSQL thật; schema, ràng buộc và vòng đời tương đương đã được chạy kiểm chứng thật trên <code>node:sqlite</code> ở Demo 3 ngay bên dưới.)</em></p>

<pre><code class="language-sql"><span class="tok-comment">-- Schema PostgreSQL mục tiêu (minh hoạ — bản tương đương chạy thật trên node:sqlite ở Demo 3)</span>
<span class="tok-keyword">CREATE TABLE</span> seat_inventory (
  event_id        <span class="tok-keyword">TEXT NOT NULL</span>,
  seat_code       <span class="tok-keyword">TEXT NOT NULL</span>,
  zone            <span class="tok-keyword">TEXT NOT NULL</span>,
  status          <span class="tok-keyword">TEXT NOT NULL CHECK</span> (status <span class="tok-keyword">IN</span> (<span class="tok-string">&apos;AVAILABLE&apos;</span>, <span class="tok-string">&apos;HELD&apos;</span>, <span class="tok-string">&apos;SOLD&apos;</span>)),
  hold_id         <span class="tok-keyword">UUID</span>,
  hold_expires_at <span class="tok-keyword">TIMESTAMPTZ</span>,
  owner_user_id   <span class="tok-keyword">TEXT</span>,
  <span class="tok-keyword">PRIMARY KEY</span> (event_id, seat_code)
);

<span class="tok-comment">-- Kho vé không số GA (hỗ trợ 1..K bucket theo hạng vé qua cột bucket_no)</span>
<span class="tok-keyword">CREATE TABLE</span> ga_pools (
  event_id      <span class="tok-keyword">TEXT NOT NULL</span>,
  pool_id       <span class="tok-keyword">TEXT NOT NULL</span>,
  bucket_no     <span class="tok-keyword">SMALLINT NOT NULL DEFAULT</span> 0,
  total_qty     <span class="tok-keyword">INTEGER NOT NULL CHECK</span> (total_qty &gt;= 0),
  available_qty <span class="tok-keyword">INTEGER NOT NULL CHECK</span> (available_qty &gt;= 0),
  held_qty      <span class="tok-keyword">INTEGER NOT NULL CHECK</span> (held_qty &gt;= 0),
  sold_qty      <span class="tok-keyword">INTEGER NOT NULL CHECK</span> (sold_qty &gt;= 0),
  <span class="tok-keyword">CHECK</span> (available_qty + held_qty + sold_qty = total_qty),
  <span class="tok-keyword">PRIMARY KEY</span> (event_id, pool_id, bucket_no)
);

<span class="tok-keyword">CREATE TABLE</span> holds (
  hold_id         <span class="tok-keyword">UUID PRIMARY KEY</span>,
  idempotency_key <span class="tok-keyword">TEXT NOT NULL UNIQUE</span>,
  event_id        <span class="tok-keyword">TEXT NOT NULL</span>,
  user_id         <span class="tok-keyword">TEXT NOT NULL</span>,
  inventory_type  <span class="tok-keyword">TEXT NOT NULL CHECK</span> (inventory_type <span class="tok-keyword">IN</span> (<span class="tok-string">&apos;ASSIGNED&apos;</span>, <span class="tok-string">&apos;GA_POOL&apos;</span>)),
  seat_code       <span class="tok-keyword">TEXT</span>,
  pool_id         <span class="tok-keyword">TEXT</span>,
  bucket_no       <span class="tok-keyword">SMALLINT</span>,  <span class="tok-comment">-- lưu bucket đã trừ trong ga_pools (để confirm &amp; sweeper cập nhật đúng dòng!)</span>
  qty             <span class="tok-keyword">INTEGER NOT NULL CHECK</span> (qty &gt; 0),
  status          <span class="tok-keyword">TEXT NOT NULL CHECK</span> (status <span class="tok-keyword">IN</span> (<span class="tok-string">&apos;ACTIVE&apos;</span>, <span class="tok-string">&apos;CONFIRMED&apos;</span>, <span class="tok-string">&apos;EXPIRED&apos;</span>, <span class="tok-string">&apos;RELEASED&apos;</span>)),
  created_at      <span class="tok-keyword">TIMESTAMPTZ NOT NULL DEFAULT</span> now(),
  expires_at      <span class="tok-keyword">TIMESTAMPTZ NOT NULL</span>
);

<span class="tok-comment">-- Tuyến phòng thủ cuối cùng: tối đa MỘT phiếu giữ chỗ ACTIVE hoặc CONFIRMED cho mỗi ghế có số!</span>
<span class="tok-keyword">CREATE UNIQUE INDEX</span> uq_active_or_confirmed_seat
  <span class="tok-keyword">ON</span> holds (event_id, seat_code)
  <span class="tok-keyword">WHERE</span> inventory_type = <span class="tok-string">&apos;ASSIGNED&apos;</span> <span class="tok-keyword">AND</span> status <span class="tok-keyword">IN</span> (<span class="tok-string">&apos;ACTIVE&apos;</span>, <span class="tok-string">&apos;CONFIRMED&apos;</span>);

<span class="tok-comment">-- Chỉ mục cục bộ để Active Sweeper chỉ quét đúng các phiếu ACTIVE theo hạn hết</span>
<span class="tok-keyword">CREATE INDEX</span> idx_holds_active_expires
  <span class="tok-keyword">ON</span> holds (expires_at)
  <span class="tok-keyword">WHERE</span> status = <span class="tok-string">&apos;ACTIVE&apos;</span>;</code></pre>

<p>Chú ý ba bất biến sống còn được đúc thẳng vào tầng CSDL: (1) trên <code>ga_pools</code>, <code>CHECK (available_qty + held_qty + sold_qty = total_qty)</code> khiến lỗi code sweeper hay trừ nhầm hai lần không bao giờ làm rò rỉ hoặc đẻ thêm vé ảo; (2) trên <code>holds</code>, cột <code>bucket_no</code> đi kèm <code>pool_id</code> là bắt buộc mỗi khi kho GA chia <code>K &gt; 1</code> bucket — lúc giữ chỗ phải ghi lại đúng <code>bucket_no</code> đã trừ, để sau đó <code>confirmHold</code> (<code>held → sold</code>) hoặc Active Sweeper (<code>held → available</code>) cập nhật đúng dòng <code>(event_id, pool_id, bucket_no)</code> mà không làm lệch ràng buộc bảo toàn của từng bucket (<em>lưu ý: Demo 3 bên dưới chỉ dùng 1 bucket duy nhất cho <code>GA-STANDING</code> nên lược bớt <code>bucket_no</code> cho gọn và chưa làm lộ lỗi này — lên production chia nhiều bucket tuyệt đối không được bỏ cột này</em>); và (3) trên <code>holds</code>, chỉ mục duy nhất cục bộ (partial unique index) <code>uq_active_or_confirmed_seat</code> khoá chết ở tầng lưu trữ để không bao giờ hai người cùng nắm phiếu <code>ACTIVE</code> hay <code>CONFIRMED</code> trên cùng một ghế — ngay cả khi code ứng dụng viết thiếu bước kiểm tra! (Chi tiết bốn cơ chế khoá <code>FOR UPDATE SKIP LOCKED</code>, <code>UPDATE</code> có điều kiện và Exclusion constraint cho khoảng thời gian sẽ học trọn ở <a href="/courses/system-design/learn?lessonSlug=sysd-9-2-chong-trung">Bài 9.2</a>.)</p>

<h3>5. Dựng thử bộ giữ chỗ có hạn cho cả hai loại tồn kho trên <code>node:sqlite</code></h3>

<p>Hãy tận mắt thấy mọi cơ chế chạy thật trong Demo 3 (<code>chay/sysd-9-1-bai-toan/03-giu-cho-co-han-sqlite.mjs</code>). Dùng mô-đun có sẵn <code>node:sqlite</code> (<code>DatabaseSync</code>) kết hợp đồng hồ ảo cố định (để kiểm chứng TTL 10 phút trong vài mili-giây mà không cần chờ <code>sleep</code>), Demo 3 chạy trọn năm kịch bản thực chiến:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-9-1-bai-toan/03-giu-cho-co-han-sqlite.mjs (trích: Lazy Expiration + trần giữ chỗ/người trong giao dịch ACID)</span>
function holdAssignedSeat({ eventId, seatCode, userId, idempotencyKey, nowSec, enforceUserCap = true }) {
  return withTx(() =&gt; {
    const existing = stmtFindIdem.get(idempotencyKey);
    if (existing) return { ok: true, idempotentReplay: true, holdId: existing.hold_id, status: existing.status };

    if (enforceUserCap) {
      const { active_qty } = stmtCountUserHolds.get(eventId, userId, nowSec);
      if (active_qty + 1 &gt; MAX_HOLD_PER_USER) {
        return { ok: false, code: &apos;USER_HOLD_CAP_REACHED&apos;, activeQty: active_qty, cap: MAX_HOLD_PER_USER };
      }
    }

    const seat = stmtGetSeat.get(eventId, seatCode);
    if (seat.status === &apos;SOLD&apos;) return { ok: false, code: &apos;SEAT_ALREADY_SOLD&apos; };

    <span class="tok-comment">// Lazy Expiration: nếu phiếu cũ đã quá hold_expires_at thì thu hồi ngay tại chỗ!</span>
    let reclaimedExpiredHoldId = null;
    if (seat.status === &apos;HELD&apos;) {
      if (seat.hold_expires_at &gt; nowSec) {
        return { ok: false, code: &apos;SEAT_ALREADY_HELD&apos;, remainingSec: seat.hold_expires_at - nowSec };
      }
      stmtExpireHoldById.run(seat.hold_id);
      reclaimedExpiredHoldId = seat.hold_id;
    }

    const upd = stmtClaimSeat.run(holdId, expiresAt, userId, eventId, seatCode, nowSec);
    if (upd.changes !== 1) return { ok: false, code: &apos;SEAT_CONFLICT&apos; };
    stmtInsertHold.run(holdId, idempotencyKey, eventId, userId, &apos;ASSIGNED&apos;, seatCode, null, 1, nowSec, expiresAt);
    return { ok: true, holdId, seatCode, expiresAt, reclaimedExpiredHoldId };
  });
}</code></pre>

<p>Output chạy thật trên máy soạn (macOS arm64, Node v26.8.1 — đồng hồ ảo xác định, <code>node:sqlite</code> trong bộ nhớ):</p>

<div class="out">=== PHAN 1: VONG DOI GIU CHO CHUAN (TTL = 600s | CAP = 4/user) ===
  [Assigned VIP-A01] Hold ok=true (expires=600s) -&gt; Confirm tai t=45s: status=CONFIRMED
  [GA-STANDING x4]   Sau Hold:    available=46, held=4, sold=0 (tong=50)
  [GA-STANDING x4]   Sau Confirm: available=46, held=0, sold=4 (status=CONFIRMED)

=== PHAN 2: LAZY EXPIRATION (GHE CO SO) vs ACTIVE SWEEPER (KHO GA) ===
  [t=100s] ghost-fan giu VIP-A02 (het han luc 700s) roi dong tab.
  [t=400s] minh thu giu VIP-A02 -&gt; BI CHAN: SEAT_ALREADY_HELD (con 300s)
  [t=705s] minh thu lai TRUOC KHI sweeper chay -&gt; LAZY EXPIRY THANH CONG: ok=true (thu hoi hold cu=true) -&gt; Confirm=CONFIRMED
  [GA truoc Sweeper] available=38, held=8, sold=4
  [Active Sweeper tai t=810s] quet 2 hold het han -&gt; tra lai 8 ve GA + 0 ghe co so
  [GA sau Sweeper]   available=46, held=0, sold=4

=== PHAN 3: TAN CONG GOM HANG (HOLD-HOARDING / INVENTORY DoS) &amp; CHAN BANG PER-USER CAP ===
  Bot gui 15 yeu cau gom ghe VIP-A03..A10 (tran cap = 4/tai khoan):
  -&gt; Bot giu duoc: 4 ghe | Bi chan boi USER_HOLD_CAP_REACHED: 11 | Bi chan khac: 0
  -&gt; Ghe VIP van con trong cho nguoi mua that: 4 ghe (chong dong bang 100% ton kho!)
  -&gt; Sau TTL (600s), Active Sweeper tu dong thu hoi 4 ghe bot bo ngang.

=== PHAN 4: BIEN GIOI NGUY HIEM — THANH TOAN VE TRE SAU KHI HET HAN (XEM TRUOC BAI 9.4) ===
  [t=5000s] lan giu VIP-A09 (het han luc 5600s).
  [t=5605s] hoa lay VIP-A09 (lazy expiry) va thanh toan xong -&gt; status=CONFIRMED
  [t=5612s] webhook thanh toan cua lan ve tre -&gt; BI TU CHOI: HOLD_EXPIRED_COMPENSATION_REFUND_REQUIRED
  =&gt; Chu so huu cuoi cua VIP-A09 trong DB: owner=hoa, status=SOLD (0 double-booking; kich hoat hoan tien tu dong cho lan!)

=== PHAN 5: KIEM TOAN BAT BIEN TON KHO (INVENTORY CONSERVATION AUDIT) ===
  So ghe bi ban/giu trung (double-booking): 0
  Phan bo 10 ghe VIP: AVAILABLE=7 | SOLD=3
  Kho GA-STANDING: available=46 + held=0 + sold=4 = 50 (can bang? true)
  TAT CA BAT BIEN KHOP 100%: true</div>

<p>Hãy đọc kỹ Phần 2–4 — chúng cho thấy ba chi tiết thực chiến mà đọc slide suông không bao giờ cảm nhận được:</p>
<ul>
  <li><strong>Lazy Expiration phục hồi ghế có số với độ trễ bằng 0 (Phần 2):</strong> Dù bộ quét nền CHƯA chạy tại <code>t = 705s</code> (vừa quá hạn của <code>ghost-fan</code> 5 giây), yêu cầu của Minh đã tự thu hồi <code>VIP-A02</code> ngay trong cùng giao dịch! Trong khi đó với <code>GA-STANDING</code>, 8 vé bị bỏ ngang nằm kẹt trong <code>held=8</code> cho tới khi Active Sweeper quét tại <code>t = 810s</code> mới trả về <code>available=46, held=0</code> — chứng minh vì sao hệ thống production luôn kết hợp <strong>cả hai</strong>: Lazy Expiration để lấy lại ghế ngay lập tức và Active Sweeper để trả kho GA và làm mới số liệu cache.</li>
  <li><strong>Trần số chỗ giữ mỗi tài khoản chặn đứng đòn Inventory DoS từ một tài khoản (Phần 3):</strong> Không có <code>MAX_HOLD_PER_USER</code>, một script bot khoá sạch toàn bộ ghế VIP còn lại trong 15 mili-giây mà không tốn một đồng. Với <code>MAX_HOLD_PER_USER = 4</code>, các yêu cầu thứ 5–15 bị bật lại bằng <code>USER_HOLD_CAP_REACHED</code>, giữ ghế lại cho người mua thật cho tới khi sweeper thu hồi nốt 4 ghế bot bỏ ngang.</li>
  <li><strong>Khác biệt giữa SQLite và PostgreSQL:</strong> Trong demo này, <code>BEGIN IMMEDIATE</code> khoá ghi toàn bộ tệp SQLite (rất gọn để chứng minh bất biến trên máy cá nhân) và <code>GA-STANDING</code> chỉ dùng 1 bucket (nên bảng <code>holds</code> lược bớt <code>bucket_no</code>). Lên PostgreSQL production (<a href="/courses/system-design/learn?lessonSlug=sysd-9-2-chong-trung">Bài 9.2</a>), bạn dùng khoá cấp dòng (<code>FOR UPDATE SKIP LOCKED</code>) và <code>UPDATE</code> có điều kiện trên nhiều bucket — và nhớ lưu kèm <code>bucket_no</code> trong bảng <code>holds</code> như Mục 4.</li>
</ul>

<h3>6. Góc nhìn kẻ xấu &amp; tình huống &quot;Nếu… thì sao?&quot;</h3>

<p>Các đợt mở bán vé thu hút những kẻ tấn công có động cơ tài chính cực mạnh — từ hội đầu cơ vé (scalper) đến đối thủ phá hoại. Dưới đây là <strong>bốn đòn đánh kinh điển</strong> nhắm vào tồn kho/giữ chỗ và cách phòng thủ:</p>
<ol>
  <li><strong>Gom hàng không trả tiền (Hold-Hoarding / Inventory DoS) &amp; bot mua lặp nhiều vòng:</strong> Đối thủ hoặc bot có thể liên tục giữ 100% ghế mà không trả tiền (bỏ mặc cho hết hạn rồi giữ lại ngay để sự kiện luôn hiện &quot;Hết vé&quot; với doanh thu 0 đồng) <em>hoặc</em> mua xong 4 vé, trả hạn mức đang-giữ về 0 rồi tiếp tục gom vòng mới. <em>Cách phòng:</em> Phải đặt <strong>hai lớp trần riêng biệt</strong> trong giao dịch CSDL — (a) <strong>trần giữ chỗ đồng thời (<code>status = &apos;ACTIVE&apos;</code>)</strong> theo tài khoản (chính là <code>MAX_HOLD_PER_USER</code> trong Demo 3 Phần 3, nhằm chặn đòn khoá kho không trả tiền) và (b) <strong>trần cứng tổng số vé đã <code>CONFIRMED</code> (cộng số đang <code>ACTIVE</code>) cho mỗi tài khoản, dấu vân tay thiết bị và thẻ thanh toán trên từng sự kiện</strong> (ví dụ tối đa 4–6 vé/sự kiện) — đây là biện pháp chống đầu cơ cốt lõi của các sàn vé thật, khác hẳn trần đang-giữ đồng thời trong demo vì nó chặn luôn kịch bản bot thanh toán xong rồi tiếp tục giữ thêm! Kết hợp hai lớp trần này với token phòng chờ đã xác thực (Bài 9.3), phạt cooldown tăng dần cho tài khoản bỏ ngang cao và rút ngắn TTL ở đợt mở bán đầu.</li>
  <li><strong>Bỏ qua giao diện phòng chờ &amp; bắn thẳng API trước giờ G (Direct API Bypass):</strong> Bot không mở trang đếm ngược React mà bắn thẳng <code>POST /v1/events/:id/holds</code> trước 10:00:00 nửa giây để ăn gian độ lệch đồng hồ giữa các server. <em>Cách phòng:</em> Kiểm tra <code>NOW() &gt;= event.sale_starts_at</code> ngay tại CSDL/biên (tuyệt đối không tin đồng hồ máy khách), và bắt buộc kèm token vào cửa có chữ ký mã hoá, dùng một lần do phòng chờ cấp khi mở cổng (Bài 9.3).</li>
  <li><strong>Cào sơ đồ ghế liên tục gây ngập tầng đọc (Map Scraping Flood):</strong> Bot dùng hàng nghìn IP gọi <code>GET /seats</code> mỗi 200 ms để săn các ghế vừa hết hạn nhanh hơn người thật. <em>Cách phòng:</em> Phục vụ sơ đồ ghế hoàn toàn từ bitset/tóm tắt cache ở biên (TTL 1–3s) để bot không bao giờ chạm PostgreSQL, áp rate limit ở biên (Chương 5), và xả vé hết hạn theo từng lô nhỏ ngẫu nhiên thay vì thả đúng chẵn giây dễ đoán.</li>
  <li><strong>Chỉnh đồng hồ trình duyệt &amp; phát lại mã giữ chỗ cũ:</strong> Người dùng dừng bộ đếm JavaScript trong DevTools hoặc phát lại callback xác nhận sau khi phiếu giữ chỗ đã quá hạn. <em>Cách phòng:</em> Cột <code>expires_at</code> trong CSDL so với đồng hồ server là nguồn sự thật duy nhất; <code>confirmHold</code> chỉ chạy trong worker nhận webhook nội bộ có <code>Idempotency-Key</code> và đẩy thanh toán trễ sang hoàn tiền bù trừ tự động (Demo 3 Phần 4 &amp; Bài 9.4).</li>
</ol>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Nếu worker Active Sweeper bị chết suốt 10 phút giữa buổi mở bán thì sao?</div><div class="lz-nsub">Ghế có số vẫn tự hồi phục tức thì nhờ <strong>Lazy Expiration</strong> nên khách bấm vào ghế quá hạn vẫn giữ được bình thường. Nhưng <strong>kho vé GA bị đóng băng</strong> thành tồn kho ma và số liệu cache bị cũ. Cách phòng: giám sát cảnh báo trên chỉ số <code>oldest_unreclaimed_expired_hold_sec</code> (số giây kể từ lúc phiếu giữ chỗ quá hạn lâu nhất đáng lẽ phải thu hồi nhưng vẫn chưa được quét trả về kho), viết sweeper luỹ đẳng theo từng lô, và điều phối các bản sweeper bằng <strong>advisory lock / lease</strong> (khoá tự nguyện trên PostgreSQL hoặc phiếu thuê quyền chạy có hạn giờ, bảo đảm tại một thời điểm chỉ có 1 bản sweeper đang quét và bản dự phòng lập tức tiếp quản sau vài giây nếu bản chính chết).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Nếu điện thoại khách rớt mạng ngay sau khi <code>POST /holds</code> đã commit, trước khi nhận được phản hồi 201 thì sao?</div><div class="lz-nsub">App tự động thử lại kèm đúng <code>Idempotency-Key</code> ban đầu. Server tìm thấy bản ghi đã tạo trong bảng <code>holds</code> và trả lại đúng <code>holdId</code> cũ cùng thời gian còn lại — <strong>không</strong> giữ thêm ghế thứ hai và không tự báo lỗi <code>SEAT_ALREADY_HELD</code> với chính khách đó!</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Nếu webhook ngân hàng báo trừ tiền thành công TRỄ 12 giây sau khi hết hạn và người khác đã mua mất ghế thì sao?</div><div class="lz-nsub">Như Demo 3 Phần 4 đã chứng minh, CSDL <strong>tuyệt đối không</strong> ghi đè chủ mới (0 double-booking). Worker thanh toán ghi nhận mã <code>HOLD_EXPIRED_COMPENSATION_REFUND_REQUIRED</code> và đưa sang hàng đợi hoàn tiền 100% tự động kèm thông báo xin lỗi khách (mô hình mini-saga hoàn chỉnh làm ở <a href="/courses/system-design/learn?lessonSlug=sysd-9-4-thanh-toan-giu-cho">Bài 9.4</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Nếu một siêu concert chạy chung nền tảng với 50 sự kiện trường học nhỏ (như LabFlow) thì sao?</div><div class="lz-nsub">Nếu dùng chung hoàn toàn, cơn bão 16.200 lệnh ghi/s của concert sẽ hút cạn pool CSDL và đánh sập luôn cả 50 đợt đăng ký nhỏ vô tội. Hãy áp dụng <strong>cách ly vách ngăn / kiến trúc cell</strong> (đã học ở <a href="/courses/system-design/learn?lessonSlug=sysd-2-5-shard-multiregion">Bài 2.5</a>): cấp hàng chờ, vùng cache và hạn mức kết nối DB riêng (hoặc shard riêng) cho sự kiện nóng để khoanh chặt vùng ảnh hưởng.</div></div></div>
</div>

<h3>7. Ở công ty làm thế nào?</h3>

<p>Ở các công ty bán vé, sàn thương mại điện tử flash-sale và hãng hàng không, một đợt mở bán lớn được vận hành nghiêm ngặt như phóng tên lửa chứ không phải một lần deploy thường:</p>
<ul>
  <li><strong>Design Doc sức chứa &amp; phép tính nạp tải trước ngày mở bán:</strong> Trước mọi sự kiện lớn, đội kỹ sư chốt bảng kiểm: ước lượng đám đông phòng chờ, trần ghi DB an toàn tính theo Định luật Little (<code>L = λ × W</code>) trên pool PostgreSQL đặt sau <strong>PgBouncer</strong> (bộ gom kết nối đứng trước PostgreSQL) — với pool <code>100</code> kết nối và giao dịch giữ chỗ trung bình <code>25 ms</code>, ngưỡng <code>50%</code> pool ở trạng thái ổn định tương ứng <strong><code>~2.000 holds/s</code></strong> (<code>2.000 × 0,025 s = 50</code> kết nối), hoặc đội vận hành chặn thận trọng hơn ở <strong><code>400 holds/s</code></strong> (<code>10</code> kết nối = <code>10%</code> pool trung bình) để chừa dư địa cho chờ khoá (lock wait) và độ trễ <strong>p99</strong> (phân vị thứ 99) vọt 5× lên <code>125 ms</code> — cộng số bucket kho GA và TTL giữ chỗ (thường hiện <code>7–10 phút</code> + <code>60s</code> đệm server).</li>
  <li><strong>Chạy thử tải có xung đột thật (k6):</strong> Không bao giờ test tải hệ thống đặt vé bằng ID ghế chọn đều ngẫu nhiên — cách đó giấu nhẹm xung đột khoá! Đội QA/SRE chạy kịch bản mô phỏng phân bố <strong>Zipf</strong> (phân bố lệch nặng, vài ghế đầu hàng nhận phần lớn lượt bấm — ví dụ 80% dồn vào hàng ghế đầu — xem khoá <a href="/courses/performance-load-testing">Performance &amp; Load Testing</a>) ở mức 2–3× tải ghi mục tiêu để xác nhận <code>0</code> double-booking, xử lý <code>409</code> mượt và không nổ 5xx/524.</li>
  <li><strong>Feature Flag hạ cấp chủ động lúc chạy thật:</strong> Luôn gắn sẵn một công tắc cấu hình cho phép chuyển tức thì từ <em>Tự chấm ghế</em> → <em>Best-Available Allocation</em> (Demo 2 Phần A) nếu tỉ lệ <code>409 Conflict</code> vượt ngưỡng, và công tắc rút TTL từ <code>10 phút</code> xuống <code>7 phút</code> nếu tỉ lệ bỏ ngang tăng cao.</li>
  <li><strong>Nút &quot;Tạm dừng nạp khách&quot; (Pause Admission) &amp; kế hoạch Rollback:</strong> Mọi đợt mở bán đều có nút tạm dừng ở phòng chờ biên (ngưng cho người mới vào trang chọn ghế nhưng vẫn để người đang thanh toán đi tiếp trọn vẹn) giúp trực sự cố xử lý cổng thanh toán chậm mà không làm rơi đơn đang trả tiền.</li>
</ul>

<table>
  <thead>
    <tr>
      <th>Giai đoạn quy mô</th>
      <th>Kiến trúc tồn kho &amp; giữ chỗ</th>
      <th>Chỉ số bắt buộc đặt cảnh báo</th>
      <th>Khi nào nâng cấp</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Giai đoạn 1 · LabFlow / Trường học</strong> (<code>&lt; 2.000</code> người, <code>&lt; 100</code> ghi/s)</td>
      <td>Một PostgreSQL (<code>seat_inventory</code> + <code>ga_pools</code> + <code>holds</code>) + Lazy Expiration + cron Active Sweeper 60 giây + trần giữ chỗ/người. Chạy gọn trên 1 VPS!</td>
      <td><code>double_booking_count</code> (bắt buộc <code>0</code>), thời gian chờ pool PG, <code>oldest_unreclaimed_expired_hold_sec</code> (tuổi phiếu quá hạn lâu nhất chưa thu hồi).</td>
      <td>Khi lưu lượng ghi phút mở cổng đẩy <code>L = λ × W</code> vượt 50% connection pool của PG.</td>
    </tr>
    <tr>
      <td><strong>Giai đoạn 2 · Sân vận động</strong> (<code>20k</code> ghế, <code>180k</code> fan)</td>
      <td>CDN biên (bố cục ghế tĩnh + bitset trạng thái 2 bit, TTL 2s) + Phòng chờ ảo (Bài 9.3) + chế độ Best-Available + PostgreSQL + chia <code>10–20</code> bucket GA có cờ ngắt sold-out.</td>
      <td>Tốc độ nạp từ phòng chờ, tỉ lệ <code>409 Conflict</code>, tỉ lệ chuyển đổi hold → sold, số ca hoàn tiền trễ.</td>
      <td>Khi một sự kiện đơn lẻ bão hoà một vùng hoặc rủi ro kéo sập sự kiện khác cùng nền tảng.</td>
    </tr>
    <tr>
      <td><strong>Giai đoạn 3 · Siêu tour toàn cầu</strong> (<code>60k+</code> ghế, đa vùng)</td>
      <td>Phòng chờ biên + chống bot nhiều lớp + tách cell/shard riêng cho sự kiện nóng + tầng lọc giữ chỗ nhanh trên Redis đối chiếu nguồn sự thật CSDL + saga thanh toán/hoàn tiền (Bài 9.4).</td>
      <td>Độ trễ <strong>p99</strong> (phân vị 99) giữ chỗ theo từng cell (<code>&lt; 50 ms</code>), tỉ lệ chặn bot, độ lệch kiểm toán tồn kho (<code>0</code>).</td>
      <td>Mở rộng POP biên (máy chủ CDN khu vực) và áp mã presale gắn danh tính chặt hơn khi bot tinh vi hơn.</td>
    </tr>
  </tbody>
</table>

<h3>8. Phỏng vấn viên sẽ hỏi</h3>

<ol>
  <li><strong>[Intern / Fresher] &quot;Vì sao không mở một transaction PostgreSQL lúc khách bấm chọn ghế rồi 5 phút sau khách trả tiền xong mới COMMIT?&quot;</strong>
    <ul>
      <li><em>Trả lời mẫu:</em> Giữ transaction mở suốt 5 phút chờ con người sẽ ghim khoá dòng, chiếm cứng một kết nối trong connection pool vốn rất nhỏ (chỉ 100 người đang gõ thẻ là cạn sạch pool 100 kết nối!), chặn tiến trình <code>VACUUM</code> của PostgreSQL và hỏng ngay nếu khách tắt trình duyệt hoặc Cloudflare ngắt HTTP sau ~100–125 giây. Thay vào đó, ta commit nhanh một bản ghi <strong>Giữ chỗ có hạn (Timed Hold)</strong> trong ~10 ms (<code>status = &apos;HELD&apos;</code>, <code>expires_at = now + TTL</code>), trả ngay kết nối về pool và chốt vé bất đồng bộ khi thanh toán xong.</li>
      <li><em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Vậy sao không đặt TTL giữ chỗ 60 phút cho khách đỡ vội?&quot; → TTL quá dài tạo ra khối <strong>tồn kho ma (ghost inventory)</strong> khổng lồ: nếu 40% người giữ chỗ bỏ ngang (hoặc bot gom chỗ), gần nửa khán đài bị treo biển &quot;Hết vé&quot; suốt 1 giờ dù chưa ai trả tiền, làm khách thật bỏ đi và tạo cơn sóng giẫm đạp đợt 2 khi hết hạn đồng loạt.</li>
      <li><em>Lỗi hay gặp:</em> Đề xuất &quot;tăng <code>max_connections</code> của PostgreSQL lên 50.000&quot; — tiến trình PostgreSQL tốn RAM và chết nghẹt vì chuyển ngữ cảnh CPU từ rất lâu trước khi chạm hàng chục nghìn kết nối đồng thời.</li>
    </ul>
  </li>
  <li><strong>[Junior · 0–1 năm] &quot;So sánh thiết kế tồn kho giữa ghế có số (Assigned Seating) và vé không số (General Admission). Mỗi loại vỡ ở đâu khác nhau?&quot;</strong>
    <ul>
      <li><em>Trả lời mẫu:</em> Ghế có số lưu mỗi ghế vật lý là một dòng riêng nên kẻ thù phút mở cổng là <strong>bão đụng ghế <code>409 Conflict</code></strong> (hàng nghìn người cùng bấm vào hàng ghế xanh trên sơ đồ cache cũ) cộng payload sơ đồ ghế khổng lồ — giải bằng tách bố cục tĩnh lên CDN + bitset trạng thái 2 bit và bật <strong>Best-Available Allocation</strong> phút đầu. Vé không số lưu bộ đếm chung nên kẻ thù là <strong>xếp hàng nối tiếp trên một dòng đếm nóng (hot row)</strong> cộng việc bắt buộc phải có <strong>Active Sweeper</strong> (vì giữ chỗ GA hết hạn không tự hồi phục lười theo mã ghế được) — giải bằng chia <code>K</code> bucket tồn kho kèm cờ ngắt bán hết và chạy sweeper luỹ đẳng.</li>
      <li><em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Vì sao Lazy Expiration chạy được ngay lập tức cho ghế có số nhưng không gọn cho kho GA?&quot; → Với ghế có số, khách kế tiếp trỏ đúng dòng <code>seat_code</code> đó nên câu SQL kiểm <code>hold_expires_at &lt;= now</code> và thu hồi luôn tại chỗ; còn dòng kho GA chỉ lưu các số tổng (<code>available_qty</code>, <code>held_qty</code>), không biết phiếu nào đã quá hạn cho tới khi sweeper quét <code>holds WHERE status=&apos;ACTIVE&apos; AND expires_at &lt;= now</code>.</li>
      <li><em>Lỗi hay gặp:</em> Tạo 50.000 dòng ghế đánh số giả cho 50.000 vé khu đứng GA không cần chọn chỗ, hoặc quên bất biến <code>CHECK (available + held + sold = total)</code>.</li>
    </ul>
  </li>
  <li><strong>[Mid · 1–3 năm] &quot;Đúng 10:00:00 mở bán concert 50.000 ghế, 100.000 người F5 sơ đồ mỗi giây và bấm Hold. 40 pod Node.js chỉ ăn 20% CPU nhưng trang thanh toán toàn lỗi 524 timeout. Hãy chẩn đoán và sửa cả hai tầng.&quot;</strong>
    <ul>
      <li><em>Trả lời mẫu:</em> CPU app thấp mà vẫn timeout 524 là dấu hiệu kinh điển của <strong>nghẽn cổ chai connection pool ở CSDL phía sau</strong>. Thứ nhất, tách <strong>Tầng đọc (Read Plane)</strong> khỏi PostgreSQL: cache toạ độ ghế tĩnh vĩnh viễn trên CDN và phát trạng thái động bằng bitset 2 bit (~10 KiB gzip cho 50k ghế thay vì ~310 KiB JSON) với cache biên 1–3s để 100k lượt đọc/s rớt xuống ~1 lượt làm mới/s. Thứ hai, bảo vệ <strong>Tầng ghi (Write Plane)</strong>: theo Định luật Little (<code>L = λ × W</code>), 10.000 ghi/s × 25 ms = 250 kết nối đồng thời, vượt trần pool 100 bất kể bạn có 40 hay 400 pod Node. Đặt <strong>Phòng chờ ảo</strong> (Bài 9.3) chắn trước <code>POST /holds</code> để nhỏ giọt tải ghi trong ngưỡng DB chịu nổi, và bật Best-Available để triệt tiêu bão thử lại <code>409</code>.</li>
      <li><em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Cache sơ đồ ghế 2 giây thì lỡ khách bấm trúng ghế vừa bị mua cách đó 1 giây thì sao?&quot; → Đúng, đó là đánh đổi có chủ đích: <strong>nhất quán cuối cùng ở tầng đọc</strong> giúp web không sập, còn <strong>nhất quán mạnh ở tầng ghi</strong> (ràng buộc/khoá DB) bảo đảm 0 bán trùng và trả mã <code>409 Conflict</code> rõ ràng (hoặc Best-Available che luôn xung đột đó!).</li>
      <li><em>Lỗi hay gặp:</em> Đề xuất tăng thêm pod Node.js hoặc thêm <code>SELECT ... FOR UPDATE</code> vào API đọc sơ đồ ghế.</li>
    </ul>
  </li>
  <li><strong>[Senior · 3+ năm] &quot;Chúng tôi chia bộ đếm vé GA thành 20 dòng bucket để hết nghẽn khoá dòng nóng, nhưng ngay giây phút bán hết vé, tải CSDL lại vọt lên gấp 16 lần lúc đang bán. Đồng thời bot đầu cơ cứ giữ chỗ không trả tiền làm đóng băng kho. Bạn xử lý cả hai thế nào?&quot;</strong>
    <ul>
      <li><em>Trả lời mẫu:</em> Cú vọt 16× sau khi bán hết xảy ra vì logic fallback quét lần lượt cả 20 bucket rỗng cho từng khách tới sau mà thiếu <strong>cờ ngắt nhanh khi bán hết / danh sách bucket còn vé (active-bucket mask)</strong> (đã đo trực tiếp ở Demo 2 Phần B!). Cách sửa: giữ một tập bucket còn vé / cờ <code>sold_out</code> nhẹ ở bộ nhớ hoặc Redis (chỉ xoá cờ khi Active Sweeper trả vé hết hạn về) để từ chối khách tới sau ở độ phức tạp <code>O(1)</code> mà không chạm dòng DB. Với <strong>tấn công gom hàng (Hold-Hoarding)</strong>: ép đồng thời cả trần giữ chỗ đang <code>ACTIVE</code> (Demo 3 Phần 3) lẫn trần cứng tổng số vé đã <code>CONFIRMED</code> theo tài khoản, dấu vân tay thiết bị và thẻ thanh toán trên từng sự kiện ngay trong giao dịch DB, yêu cầu token phòng chờ có chữ ký (Bài 9.3), phạt cooldown tăng dần cho tài khoản bỏ ngang lặp lại, và kết hợp TTL ngắn phía giao diện (7–8 phút) với 60s đệm phía server.</li>
      <li><em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Nếu cờ <code>sold_out</code> báo hết vé rồi mà 8 phút sau Active Sweeper thu hồi được 500 vé GA quá hạn thì sweeper biết cộng trả về bucket nào và khách thấy lại vé ra sao?&quot; → Nhờ lúc tạo phiếu giữ chỗ GA, bảng <code>holds</code> đã ghi rõ cột <code>bucket_no</code> vừa trừ, nên khi quét hết hạn (hoặc khi <code>confirmHold</code>), sweeper/confirm cập nhật đúng dòng <code>(event_id, pool_id, bucket_no)</code> trong <code>ga_pools</code> (<code>held_qty → available_qty</code>), rồi phát sự kiện vô hiệu hoá cờ <code>sold_out</code> (hoặc dùng TTL ngắn 1–2s trên danh sách bucket còn vé) để kích hoạt lại đúng bucket đó cho khách đợt 2 mua ngay.</li>
      <li><em>Lỗi hay gặp:</em> Xoá chia bucket để sửa lỗi sau sold-out (làm nghẽn lại khoá dòng nóng lúc đang bán) hoặc chỉ chặn theo IP đơn lẻ (bị mạng proxy dân cư của bot vượt dễ dàng).</li>
    </ul>
  </li>
</ol>

<h3>9. Chạy thử từng bước trên máy của bạn</h3>

<p>Yêu cầu: <strong>Node.js 22.13+</strong> (<code>node:sqlite</code> chạy thẳng không cần cờ từ Node 22.13 / 23.4; nếu máy bạn dùng Node 22.5–22.12 thì thêm cờ <code>--experimental-sqlite</code>; máy soạn chạy Node v26.8.1). Cả 3 script chỉ dùng mô-đun tích hợp sẵn của Node.js — không cần cài gói, không cần Docker và không mở cổng mạng. Đứng tại thư mục gốc bài học, chạy lần lượt:</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Bảng ước lượng: cú sốc mở bán vs TB 30 ngày, trần pool theo Định luật Little, tồn kho ma &amp; chi phí</span>
node chay/sysd-9-1-bai-toan/01-uoc-luong-flash-sale-va-chi-phi.mjs

<span class="tok-comment"># 2. Ghế có số vs vé không số: đụng ghế trên sơ đồ cũ, bẫy chia bucket khi sold-out &amp; đo bitset 50.000 ghế</span>
node chay/sysd-9-1-bai-toan/02-ghe-co-so-vs-ve-khong-so.mjs

<span class="tok-comment"># 3. Bộ giữ chỗ có hạn chạy thật trên node:sqlite: Lazy Expiry, Active Sweeper, trần chống bot &amp; webhook trễ</span>
node chay/sysd-9-1-bai-toan/03-giu-cho-co-han-sqlite.mjs</code></pre>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li><strong>Ép tải bảng ước lượng lên siêu concert 500.000 người với giao dịch CSDL chậm hơn và tỉ lệ bỏ ngang cao hơn:</strong> Chạy <code>CONCERT_FANS=500000 CONCERT_SEATS=50000 HOLD_SEATS_POOL=50000 HOLD_ABANDON_PCT=55 DB_TX_MS=40 node chay/sysd-9-1-bai-toan/01-uoc-luong-flash-sale-va-chi-phi.mjs</code>. Xác nhận đỉnh 10 giây vọt gấp <strong><code>7.311×</code></strong> trung bình tháng (<code>90.000</code> đọc/s + <code>27.000</code> ghi/s), đòi hỏi <strong><code>1.080,0</code></strong> kết nối PG hoạt động (tràn pool 100 gấp <code>10,8×</code>!), trong khi tỉ lệ bỏ ngang <code>55%</code> biến <strong><code>27.500</code> ghế</strong> thành tồn kho ma và đẩy mô hình ước lượng cận trên lên <code>6</code> đợt (<code>60 phút</code> với TTL 10 phút, hoặc <code>180 phút</code> với TTL 30 phút!).</li>
  <li><strong>Nâng quy mô mô phỏng xung đột và phép đo bitset sơ đồ ghế:</strong> Chạy <code>BUYERS=10000 VIP_SEATS=500 GA_TICKETS=4000 GA_BUCKETS=20 MAP_SEATS=60000 node chay/sysd-9-1-bai-toan/02-ghe-co-so-vs-ve-khong-so.mjs</code>. Kiểm chứng Best-Available giảm <strong><code>8,12×</code></strong> lượt ghi DB (loại bỏ <code>3.558</code> lỗi <code>409 Conflict</code>), chia <code>20</code> bucket GA có danh sách bucket còn vé giảm tải đỉnh mỗi dòng đúng <strong><code>20,0×</code></strong> (<code>200</code> vs <code>4.000</code> ghi/dòng), quên cờ sold-out làm nổ truy vấn DB gấp <strong><code>31,2×</code></strong> (<code>124.727</code> lượt ghi!), và bitset 2 bit cho <code>60.000</code> ghế nén gzip còn <strong><code>12,21 KiB</code></strong> so với <code>372,5 KiB</code> JSON đầy đủ (nhỏ hơn <code>30,5×</code>).</li>
  <li><strong>Siết chặt trần chống gom hàng và TTL trong bộ giữ chỗ SQLite:</strong> Chạy <code>HOLD_TTL_SEC=300 MAX_HOLD_PER_USER=2 BOT_ATTACK_TRIES=30 node chay/sysd-9-1-bai-toan/03-giu-cho-co-han-sqlite.mjs</code>. Quan sát trong <code>30</code> yêu cầu bot bắn liên tiếp, bot bị khoá chặt ở <strong><code>2</code> ghế</strong> còn <strong><code>28</code></strong> lượt bị chặn bằng <code>USER_HOLD_CAP_REACHED</code>, vẫn chừa <code>6</code> ghế VIP trống cho người mua thật, và phần kiểm toán cuối vẫn in <code>So ghe bi ban/giu trung (double-booking): 0</code> cùng <code>TAT CA BAT BIEN KHOP 100%: true</code>.</li>
  <li><strong>Câu hỏi tự thiết kế cho LabFlow (tự trả lời trước khi xem gợi ý bên dưới):</strong> Đầu học kỳ trên <strong>LabFlow</strong>, 1.200 sinh viên FPTU cùng vào lúc 08:00:00 để đăng ký: (a) khung giờ phòng lab cụ thể (<code>Phòng A302 · Thứ 2 09:00–11:00</code>) và (b) bộ thiết bị dùng chung (<code>30 bộ kit ESP32 IoT giống hệt nhau</code>), có cửa sổ 10 phút để nộp bản cam kết an toàn của nhóm trước khi xác nhận vĩnh viễn. Bạn chọn mô hình tồn kho nào cho (a) và (b), vì sao LabFlow ở quy mô này <em>chưa cần</em> mua Cloudflare Waiting Room, và bạn cấu hình TTL + sweeper + trần chống gom hàng ra sao?</li>
</ol>
<p><strong>Tự đối chiếu (Mục 4 — gợi ý tham khảo):</strong> Dùng <strong>Ghế có số / Tồn kho định danh (Assigned Inventory)</strong> (mỗi dòng là một cặp <code>(room_id, slot_start)</code> + partial unique index trên phiếu đang hoạt động/đã chốt, kèm Exclusion constraint của PostgreSQL ở Bài 9.2 nếu sinh viên được chọn giờ bắt đầu–kết thúc tuỳ ý) cho (a) phòng lab, và một <strong>Kho dùng chung (GA Pool)</strong> 1 bucket (<code>total_qty=30</code> có <code>CHECK (available + held + sold = total)</code>) cho (b) bộ kit ESP32. Theo Demo 1 Phần A, <code>1.200</code> sinh viên chỉ tạo đỉnh ~<code>65</code> ghi/s × <code>25 ms</code> = <strong><code>1,6</code></strong> kết nối PG đồng thời — một máy PostgreSQL đơn dư sức gánh mà không cần tốn tiền phòng chờ biên (chỉ cần cache tóm tắt phòng/kit 2 giây trên Redis!). Cấu hình chuẩn: TTL hiển thị <code>10 phút</code> + <code>60s</code> đệm server, <strong>Lazy Expiration</strong> cho ca phòng + <strong>Active Sweeper 60 giây</strong> (y hệt bộ quét lease của CT Work!) để thu hồi kit ESP32 bị bỏ ngang, và trần <code>MAX_HOLD_PER_USER = 1</code> ca phòng + <code>1</code> bộ kit mỗi nhóm để không nhóm nào gom sạch cả 30 bộ.</p>
<p><strong>Đạt khi:</strong> Cả 3 script thoát với mã <code>0</code> ở cả tham số mặc định lẫn tham số thay đổi, Demo 2 cho thấy <code>0</code> bán vượt và tái hiện đúng cái bẫy <code>31,2×</code> khi thiếu cờ sold-out, Demo 3 in <code>TAT CA BAT BIEN KHOP 100%: true</code> với <code>0</code> double-booking, và câu trả lời LabFlow tách bạch rõ tồn kho định danh vs kho dùng chung kèm con số lập luận.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Flash-Sale Spike (Cú sốc mở bán đột biến)</span><span class="v">Đợt lưu lượng bùng nổ gấp hàng nghìn lần trung bình tháng trong vài phút mở cổng, làm cạn connection pool CSDL khi tải đọc và tải ghi dồn cùng lúc.</span></div>
  <div class="kv"><span class="k">Assigned Seating (Ghế có số / Tồn kho định danh)</span><span class="v">Mô hình tồn kho nơi mỗi đơn vị vật lý (ghế <code>VIP-A01</code>, ca phòng lab) là một dòng riêng; dễ gặp bão đụng ghế <code>409 Conflict</code> từ sơ đồ cũ và payload đọc nặng.</span></div>
  <div class="kv"><span class="k">General Admission — GA (Vé không số / Kho dùng chung)</span><span class="v">Tồn kho thay thế được cho nhau, quản lý bằng bộ đếm số lượng (<code>available</code>, <code>held</code>, <code>sold</code>); dễ nghẽn khoá trên một dòng nóng nếu không chia bucket kèm cờ ngắt bán hết.</span></div>
  <div class="kv"><span class="k">Timed Hold / Reservation Lease (Giữ chỗ có hạn)</span><span class="v">Phiếu giữ chỗ ngắn hạn (<code>status=&apos;HELD&apos;</code>, <code>expires_at = now + TTL</code>) commit trong vài mili-giây theo đồng hồ server để khách thanh toán nhiều phút mà không ghim transaction CSDL.</span></div>
  <div class="kv"><span class="k">Ghost Inventory (Tồn kho ma)</span><span class="v">Số ghế/vé đang bị khoá trong các phiếu giữ chỗ chưa thanh toán do khách bỏ ngang hoặc bot gom hàng — hiển thị &quot;Hết vé&quot; với người mua thật cho tới khi hết hạn TTL.</span></div>
  <div class="kv"><span class="k">Lazy Expiration vs. Active Sweeper (Hết hạn lười vs Bộ quét nền)</span><span class="v">Hết hạn lười thu hồi ghế có số quá hạn ngay khi có yêu cầu kế tiếp chạm vào dòng đó; bộ quét nền chạy định kỳ thu hồi hàng loạt (bắt buộc để trả lại bộ đếm kho GA).</span></div>
  <div class="kv"><span class="k">Best-Available Allocation (Tự gán ghế trống tốt nhất)</span><span class="v">Thay giao diện tự chấm ghế phút mở cổng bằng chọn khu vực + số lượng để server tự gán ghế trống kế tiếp, triệt tiêu bão thử lại <code>409 Conflict</code>.</span></div>
  <div class="kv"><span class="k">Hold-Hoarding / Inventory DoS (Gom hàng làm cạn kho)</span><span class="v">Đòn tấn công dùng bot liên tục giữ chỗ rồi bỏ ngang không trả tiền để sự kiện luôn hiện &quot;Hết vé&quot;; phòng thủ bằng trần giữ chỗ/người, token phòng chờ và TTL ngắn.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Tuyệt đối không ước lượng hệ thống đặt vé bằng QPS trung bình 30 ngày:</strong> Demo 1 chứng minh sự kiện 20.000 ghế chỉ có trung bình <code>12,36 req/s</code> cả tháng nhưng vọt gấp <code>3.407×</code> trong 10 giây mở cổng (<code>32.400</code> đọc/s + <code>9.720</code> ghi/s), tràn pool 100 kết nối PostgreSQL gấp <code>2,4×</code> theo Định luật Little (<code>L = λ × W</code>).</li>
  <li><strong>Tách vật lý Tầng đọc khỏi Tầng ghi:</strong> Phục vụ tình trạng ghế từ ảnh chụp cache ở biên (TTL 1–3s) bằng bố cục tĩnh trên CDN + bitset trạng thái 2 bit (Demo 2 đo được <code>10,20 KiB</code> vs <code>310,6 KiB</code> gzip cho 50.000 ghế — nhỏ hơn <code>30,5×</code>!), chỉ để PostgreSQL kiểm sự thật tuyệt đối khi nhận <code>POST /holds</code>.</li>
  <li><strong>Thiết kế ghế có số và vé không số theo đúng nút thắt của từng loại:</strong> Chuyển ghế có số sang <strong>Best-Available Allocation</strong> phút mở cổng để giảm khuếch đại ghi (Demo 2 giảm <code>16,64×</code> lệnh ghi DB); chia bộ đếm vé GA thành <code>K</code> bucket <em>bắt buộc kèm cờ ngắt sold-out / danh sách bucket còn vé</em> để tránh nổ truy vấn gấp <code>16,1×</code> ngay lúc vừa bán hết.</li>
  <li><strong>Dùng Giữ chỗ có hạn (7–10 phút hiển thị + ~60s đệm server) thay vì treo transaction CSDL:</strong> Không bao giờ giữ khoá DB xuyên qua thời gian thanh toán hay trần ~100–125s của Cloudflare; kết hợp <strong>Lazy Expiration</strong> (hồi phục tức thì ghế có số) với <strong>Active Sweeper</strong> (bắt buộc cho kho GA) cùng bất biến CSDL (<code>available + held + sold = total</code>, partial unique index trên ghế đang giữ/đã bán).</li>
  <li><strong>Chặn gom hàng, bot mua lặp và thanh toán trễ ngay tại ranh giới CSDL:</strong> Kết hợp trần giữ chỗ đồng thời <code>ACTIVE</code> (Demo 3 khoá chặt bot 15 lượt ở mức 4 ghế) với trần cứng tổng số vé đã <code>CONFIRMED</code> mỗi tài khoản/thiết bị/thẻ trên từng sự kiện, coi đồng hồ server DB là nguồn sự thật duy nhất, và đẩy webhook thanh toán về trễ sau <code>expires_at</code> sang luồng hoàn tiền tự động (làm kỹ ở Bài 9.4).</li>
  <li><strong>Chi tiền cho kiểm soát lượt vào thay vì nuôi cụm máy chủ nhàn rỗi 24/7:</strong> Kết hợp nền vừa + phòng chờ biên + auto-scale ngắn giờ cao điểm tiết kiệm <strong><code>81,2%</code></strong> chi phí tháng (<code>$2.400 → $452/tháng</code> trong Demo 1) mà vẫn giữ CSDL an toàn — ngay bài tiếp theo, <a href="/courses/system-design/learn?lessonSlug=sysd-9-2-chong-trung">Bài 9.2</a> sẽ đi sâu vào bốn kỹ thuật chống bán trùng ở tầng CSDL.</li>
</ul>

<a class="link-card" href="https://developers.cloudflare.com/waiting-room/" target="_blank" rel="noopener">
  <span class="lc-ico">🚦</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Cloudflare — Waiting Room</span><span class="lc-sub">Cách phòng chờ ảo ở biên mạng hấp thụ cú sốc mở bán và điều tiết tốc độ người mua vào trang thanh toán an toàn cho CSDL.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/explicit-locking.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức PostgreSQL — Explicit Locking</span><span class="lc-sub">Tài liệu chuẩn về khoá cấp dòng, hàng đợi chờ khoá và nền tảng <code>SKIP LOCKED</code> cho lõi chống double-booking của Chương 9.</span></span>
</a>
<a class="link-card" href="https://stripe.com/blog/idempotency" target="_blank" rel="noopener">
  <span class="lc-ico">💳</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering — Designing Robust and Predictable APIs with Idempotency</span><span class="lc-sub">Vì sao mọi API <code>POST /holds</code> và xác nhận thanh toán cần idempotency key để khách thử lại lúc rớt mạng không giữ trùng ghế.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Node.js API — node:sqlite &amp; node:zlib</span><span class="lc-sub">Tra cứu mô-đun <code>DatabaseSync</code> SQLite và <code>zlib.gzipSync</code> tích hợp sẵn dùng trong Demo 2 và Demo 3.</span></span>
</a>
</div>
`,
    },
    {
      title: "9.2 — Preventing double-booking: constraints, locks, conditional updates|||9.2 — Chống bán trùng: ràng buộc, khoá, cập nhật có điều kiện",
      slug: "sysd-9-2-chong-trung",
      type: "LESSON",
      isFreePreview: true,
      description: "Thiết kế bốn cơ chế chống bán trùng tận gốc trong CSDL ở quy mô flash sale và đặt phòng LabFlow: Partial UNIQUE constraint làm tuyến cuối, SELECT ... FOR UPDATE SKIP LOCKED cho ghế Best-Available, UPDATE ... WHERE available >= qty chia bucket cho vé GA, và Exclusion constraint (EXCLUDE USING gist) cho khoảng thời gian nửa mở.",
      content: `
${G09_2}
<div class="ml-en">
<span class="eyebrow">Chapter 9 · Lesson 9.2 · Case study: ticket booking without double-booking</span>
<h2>Preventing double-booking at the database core: UNIQUE constraints, SKIP LOCKED, conditional UPDATEs, and time-range Exclusion constraints</h2>
<p class="lead">In <a href="/courses/system-design/learn?lessonSlug=sysd-9-1-bai-toan">Lesson 9.1</a> you mapped the physics of a flash-sale ticket drop: a 3,000× opening-minute spike, two totally different inventory models (Assigned Seating vs. General Admission), and time-bounded holds. Now we step inside the <strong>inventory write core</strong> to answer the hardest engineering question in booking systems: when 800 to 1,500 write requests hit PostgreSQL every second for the same seats, standing tiers, or lab rooms, how do you guarantee <strong>literally zero double-bookings</strong> without collapsing your connection pool into a lock convoy? In this lesson you will model and simulate the throughput of all four database concurrency weapons — <strong>Partial <code>UNIQUE</code> constraints</strong>, <strong><code>SELECT ... FOR UPDATE SKIP LOCKED</code></strong>, <strong>atomic conditional <code>UPDATE ... WHERE available &gt;= qty</code></strong> on sharded buckets, and <strong>PostgreSQL Exclusion constraints (<code>EXCLUDE USING gist</code>)</strong> for continuous time ranges — and verify their core SQL constraint and transaction invariants live on <code>node:sqlite</code>.</p>

<div class="callout ok"><p>↪ Already covered in earlier courses (not repeated here — review the exact foundation you need):</p><ul><li><a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-5-4-backend">Operating Systems for Developers — 5.4: Those exact bugs in backend code</a>: why check-then-act causes races even in single-threaded Node.js, basic single-seat <code>SELECT ... FOR UPDATE</code>, and Redis lease expiry pitfalls.</li><li><a href="/courses/postgresql/learn?lessonSlug=postgresql-11-4-khoa-deadlock">PostgreSQL — 11.4: Row locks, lost updates, and deadlocks</a>: row-level locking fundamentals, lost updates on balances, deadlock basics, and <code>SKIP LOCKED</code> for background job queues.</li><li><a href="/courses/api-design/learn?lessonSlug=api-12-2-xay-dung">API &amp; System Design — 12.3: Building on PostgreSQL</a>: wiring a single DB pool, transactions, and database-enforced invariants into an API layer.</li></ul><p>This lesson builds on those foundations to focus on <strong>production booking-system architecture</strong>: Little&apos;s Law lock-throughput ceilings, Partial <code>UNIQUE</code> indexes with <code>ON CONFLICT</code> that preserve audit history, Best-Available multi-seat <code>SKIP LOCKED</code> and hold-expiration sweepers, sharded conditional updates vs. optimistic <code>version</code> locking, and continuous time-interval Exclusion constraints for LabFlow.</p></div>

<p>Everything in this lesson protects <strong>Layer 3 (the Inventory Core)</strong> from <a href="/courses/system-design/learn?lessonSlug=sysd-9-1-bai-toan">Lesson 9.1</a>. Next, <a href="/courses/system-design/learn?lessonSlug=sysd-9-3-hang-cho">Lesson 9.3</a> puts a virtual waiting room and bot-filtering admission layer in front of it, <a href="/courses/system-design/learn?lessonSlug=sysd-9-4-thanh-toan-giu-cho">Lesson 9.4</a> connects it to external payment gateways via a Hold → Pay → Confirm mini-saga with automatic late-payment refunds, and <a href="/courses/system-design/learn?lessonSlug=sysd-9-5-lab">Lesson 9.5</a> brings the whole chapter into a hands-on lab.</p>

<h3>1. Numbers first, diagrams second: why the wrong locking strategy kills throughput before CPU even warms up</h3>

<p>A common junior mistake is treating all concurrency bugs as &quot;just slap a transaction or a lock on it.&quot; In a real booking system, <strong>correctness</strong> (zero double-bookings) is only half the job — the other half is <strong>concurrency throughput</strong> under contention. Two mechanisms can both produce zero double-bookings while differing by <strong>tens of times (<code>38.5×</code> in Demo 1&apos;s simulation)</strong> in how fast they clear a rush of buyers.</p>

<p><strong>Five everyday analogies to separate the four mechanisms at a glance:</strong></p>
<ul>
  <li><strong>Partial <code>UNIQUE</code> constraint = A physical theater usher checking Seat B12 at the door:</strong> Even if two distracted clerks at the ticket booth accidentally printed paper receipts for Seat B12, the usher physically allows only <em>one</em> active ticket holder into that chair. Once the previous holder cancels or leaves, the chair opens up for the next guest.</li>
  <li><strong><code>SELECT ... FOR UPDATE</code> (blocking) = One single-file line in front of Locker #1:</strong> Every shopper insists on checking Locker #1 first. While shopper A spends 15 ms opening Locker #1, shoppers B through Z stand frozen behind them — even though Lockers #2 through #100 are sitting wide open right next to them.</li>
  <li><strong><code>SELECT ... FOR UPDATE SKIP LOCKED</code> = Grabbing the next unlocked locker without waiting:</strong> Shopper B sees shopper A&apos;s hand on Locker #1, skips straight to Locker #2 in zero milliseconds, and walks away immediately. Nobody blocks anyone else.</li>
  <li><strong>Conditional <code>UPDATE ... WHERE available &gt;= qty</code> = Tearing tickets off a numbered stack in one wrist motion:</strong> You do not count the stack, walk away to think, and come back later. In one indivisible motion you check &quot;are at least 3 tickets left?&quot; and tear off 3 — and if you split the stack into 10 piles across 10 desks (sharded buckets), 10 clerks serve buyers in parallel.</li>
  <li><strong>Exclusion constraint (<code>EXCLUDE USING gist</code>) = Sticking a strip of tape on a room schedule from 09:00 to 11:00:</strong> Two labels &quot;09:00–11:00&quot; and &quot;10:00–12:00&quot; have different text strings (so a plain <code>UNIQUE</code> rule misses them), yet physically their tape strips overlap on the wall between 10:00 and 11:00. An Exclusion constraint enforces the geometry of non-overlapping tape directly inside the database index.</li>
</ul>

<div class="note-ct"><p><strong>Real incident on <code>cuongthai.com</code> (19–20 August 2026 — desktop app release):</strong> When multiple sessions clicked &quot;release&quot; around the same time, version numbers jumped <strong>11 times in 4.5 hours</strong>, some bumped versions were never published, and one version was built <strong>twice on top of the exact same release</strong>. Why? Because GitHub Actions&apos; <code>concurrency:</code> setting only <strong>queues (serializes)</strong> jobs — it does <em>not</em> block a duplicate release! The real production fix on <code>cuongthai.com</code> used two layers: a pre-check script plus a <strong>final hard gate at the publishing layer</strong> that refuses to overwrite an already-published version. That is the exact operational lesson of this article: <strong>queuing or locking in an outer layer never replaces a hard uniqueness invariant at the data layer.</strong></p></div>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Assigned seat picked manually by buyer (e.g., VIP-B12)</div><div class="lz-nsub">Use a <strong>Partial <code>UNIQUE</code> index</strong> (<code>WHERE status IN (&apos;HELD&apos;, &apos;CONFIRMED&apos;)</code>) + conditional <code>UPDATE ... WHERE status = &apos;AVAILABLE&apos;</code>. Translate SQLSTATE <code>23505</code> directly into <code>HTTP 409 Conflict</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Assigned seat assigned by server (&quot;Best-Available&quot; in Section B)</div><div class="lz-nsub">Use <strong><code>SELECT ... FOR UPDATE SKIP LOCKED</code></strong> so concurrent buyers step past in-flight locked rows and claim separate free seats in parallel with zero lock wait.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">General Admission pooled tickets (e.g., 10,000 GA-PIT passes)</div><div class="lz-nsub">Use <strong>Conditional <code>UPDATE ... WHERE available &gt;= qty RETURNING</code></strong> across <code>K</code> sharded bucket rows + <code>CHECK (available &gt;= 0)</code> so 10–20 buckets absorb writes in parallel.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Continuous time-range bookings (LabFlow Room-A302, OSC-04, hotels)</div><div class="lz-nsub">Use a PostgreSQL <strong>Exclusion constraint (<code>EXCLUDE USING gist</code>)</strong> on half-open <code>tstzrange(start_at, end_at, &apos;[)&apos;)</code> with <code>WHERE (status IN (&apos;HELD&apos;, &apos;CONFIRMED&apos;))</code> so no overlapping interval can ever commit.</div></div></div>
</div>

<p>Now let&apos;s put numbers on the table before writing any SQL. Under <strong>Little&apos;s Law</strong> (<code>L = λ × W</code>, from <a href="/courses/system-design/learn?lessonSlug=sysd-1-2-nut-that">Lesson 1.2</a>), think of each locked row as a single checkout lane: because 1 second equals <code>1,000 ms</code>, if every transaction holds a row lock for <code>W_ms</code> milliseconds, at most <strong><code>1,000 / W_ms</code> transactions per second</strong> can pass through that single row. Once incoming write rate <code>λ</code> exceeds that ceiling, the lock-wait queue grows without bound until every connection in your PostgreSQL pool is stuck waiting. Demo 1 (<code>chay/sysd-9-2-chong-trung/01-so-sanh-4-co-che-va-tai.mjs</code>) is a <strong>model-based discrete-event simulation</strong> (not a real PostgreSQL benchmark) that computes these theoretical ceilings across 5 patterns (Part A) and simulates 1,000 concurrent buyers competing for 100 Best-Available seats under <code>FOR UPDATE</code> blocking, <code>NOWAIT</code>, and <code>SKIP LOCKED</code> (Part B):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-9-2-chong-trung/01-so-sanh-4-co-che-va-tai.mjs (excerpt: throughput ceiling &amp; SKIP LOCKED race)</span>
const maxPerRow = 1000 / m.wMs;
const maxSystem = maxPerRow * m.lanes;
const L = (TARGET_WRITE_QPS * m.wMs) / 1000;

<span class="tok-comment">// Best-Available SKIP LOCKED: skip any seat currently locked by an uncommitted tx</span>
for (let i = 0; i &lt; seats.length; i++) {
  if (seats[i].takenAt &lt;= req.arriveMs) continue;     <span class="tok-comment">// already committed -&gt; filtered by index</span>
  if (seats[i].lockedUntil &gt; req.arriveMs) continue;  <span class="tok-comment">// locked in-flight -&gt; SKIP LOCKED steps over</span>
  picked = i;
  break;
}</code></pre>

<p>Model-based simulation output run on the authoring machine (macOS arm64, Node v26.8.1 — all timing and rate values in Part A and Part B are explicit modeling assumptions rather than measurements from a live PostgreSQL server; real PostgreSQL numbers will vary with disk/WAL fsync latency, index depth, and CPU, and you can override every parameter with environment variables):</p>

<div class="out">=== PHAN A: TRAN THONG LUONG KHOA DONG &amp; DINH LUAT LITTLE (L = lambda * W) ===
Gia dinh: tx thuan DB = 15 ms | UPDATE 1 lenh = 4 ms | goi API trong tx = 250 ms | tai ghi = 800 req/s | PG pool = 100
Co che / Cach viet                           | W giu khoa | Tran/1 dong | Tran tong he | Ket noi (Little) | Trang thai o tai muc tieu
---------------------------------------------+------------+-------------+--------------+------------------+-------------------------------
FOR UPDATE + goi cong thanh toan trong tx    |     250 ms |       4.0/s |          4/s | TRAN POOL (100/100) | NGHEN KHOA (200.0x vuot tran!)
FOR UPDATE 1 dong nong (khong goi ngoai)     |      15 ms |      66.7/s |         67/s | TRAN POOL (100/100) | NGHEN KHOA (12.0x vuot tran!)
UPDATE ... WHERE available &gt;= q (1 dong GA)  |       4 ms |     250.0/s |        250/s | TRAN POOL (100/100) | NGHEN KHOA (3.2x vuot tran!)
UPDATE ... WHERE available &gt;= q (10 bucket)  |       4 ms |     250.0/s |      2,500/s |        3.2 / 100 | ON DINH (3.2% pool)
FOR UPDATE SKIP LOCKED (100 ghe trong)       |      15 ms |      66.7/s |      6,667/s |       12.0 / 100 | ON DINH (12.0% pool)

=== PHAN B: MO PHONG DUA GIU GHE BEST-AVAILABLE (1,000 NGUOI CUNG BAM VAO 100 GHE) ===
Gia dinh: 1000 nguoi den trong 200 ms dau | 100 ghe trong | tx = 15 ms | gioi han thu lai NOWAIT = 5
Chien luoc                   | Ban duoc | Loi/Retry | Cho khoa TB | Cho toi da |  p99 tre | Thoi gian het ghe
-----------------------------+----------+-----------+-------------+------------+----------+------------------
1. FOR UPDATE (blocking)     |  100/100 |         0 |   1322.5 ms |   1,476 ms | 1,477 ms |          1,500 ms
2. FOR UPDATE NOWAIT + retry |   23/100 |     4,927 |      0.0 ms |       0 ms |   138 ms |            350 ms
3. FOR UPDATE SKIP LOCKED    |  100/100 |         0 |      0.0 ms |       0 ms |    15 ms |             39 ms
=&gt; SKIP LOCKED rut thoi gian ban het 100 ghe tu 1,500 ms xuong 39 ms (nhanh hon 38.5x), 0 ms cho khoa, 0 loi retry.
=&gt; NOWAIT tranh treo ket noi nhung gay 4,927 lan bi tu choi khoa (55P03) va 977 nguoi het luot thu lai (bo cuoc du van con 77 ghe!).</div>

<div class="callout warn"><p><strong>How to read the table &amp; four architectural takeaways from Demo 1&apos;s model:</strong></p>
<p><strong>Reading the math first:</strong> Each independent row acts as one parallel <em>lane</em>. One row taking <code>4 ms</code> per <code>UPDATE</code> handles at most <code>1,000 / 4 = 250/s</code>; splitting inventory across <code>10</code> separate bucket rows opens <code>10</code> independent lanes, multiplying the ceiling by <code>10×</code> to <code>2,500/s</code>. Similarly, the <code>6,667/s</code> row for <code>SKIP LOCKED</code> (<code>66.7/s × 100</code>) assumes <code>100</code> free seats acting as <code>100</code> parallel lanes (capped in practice by your <code>100</code>-connection pool). Finally, why does the <code>15 ms</code> single-row line show <code>TRAN POOL (100/100)</code> even though <code>L = λ × W = 800 × 0.015 = 12</code>? Because <code>L = 12</code> only holds when traffic stays <em>below</em> the lane&apos;s capacity; here <code>λ = 800/s</code> exceeds the <code>66.7/s</code> single-row ceiling by <code>12×</code>, so the waiting queue balloons until all <code>100/100</code> pool connections sit blocked!</p>
<ol>
  <li><strong>Calling a 250 ms external API inside a row-locked transaction caps one hot row at <code>4.0 writes/sec</code>:</strong> Under this model, a single slow payment call inside <code>BEGIN ... FOR UPDATE ... COMMIT</code> leaves an <code>800 req/s</code> workload <code>200×</code> over capacity and saturates the entire 100-connection pool. Keep every locking transaction <strong>pure SQL</strong>; call VNPay/MoMo/Stripe only <em>after</em> <code>COMMIT</code> (Lesson 9.4).</li>
  <li><strong>Even a fast 4 ms single-row <code>UPDATE</code> still caps out at <code>250 writes/sec</code>:</strong> At <code>800 req/s</code>, one GA counter row is <code>3.2×</code> past its single-lane ceiling and fills all 100 pool connections. Splitting that counter into <code>10</code> sharded buckets opens 10 parallel lanes (<code>2,500 writes/sec</code> ceiling) and keeps steady-state pool usage down to <strong><code>3.2%</code></strong> (<code>3.2 / 100</code> connections) in the model.</li>
  <li><strong><code>FOR UPDATE</code> blocking turns 100 free seats into a single-file lock convoy:</strong> In Part B&apos;s simulation, all 1,000 buyers aim at Seat #1 first, causing an average wait of <code>1,322.5 ms</code> (p99 <code>1,477 ms</code>) and taking <code>1,500 ms</code> to sell 100 seats. Adding <code>SKIP LOCKED</code> eliminates the convoy: <strong><code>0.0 ms</code> wait, <code>15 ms</code> p99, <code>39 ms</code> total sell-out (<code>38.5×</code> faster in this simulation; real PostgreSQL ratios will differ with hardware and WAL I/O)</strong>.</li>
  <li><strong><code>NOWAIT</code> on <code>ORDER BY id LIMIT 1</code> creates a retry storm and leaves tickets UNSOLD:</strong> Because every retry still aims at the exact same locked head row, <code>NOWAIT</code> triggers <strong><code>4,927</code> lock rejections (SQLSTATE <code>55P03</code>)</strong> in the simulation and forces <code>977</code> buyers to give up after 5 retries — selling only <strong><code>23/100</code> seats</strong> while <code>77</code> seats stay unsold!</li>
</ol></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — relying on a Redis distributed lock (<code>SET key token NX PX 5000</code>) instead of database constraints.</strong> As you saw in <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-5-4-backend">OS 5.4</a> (and will study in full distributed-systems depth in <a href="/courses/distributed-systems/learn?lessonSlug=dist-7-1-khoa-phan-tan">Distributed Systems — 7.1</a>), a Redis lock is only a <strong>time-bounded lease</strong>. If Node.js Worker A acquires the Redis lock for Seat B12, then pauses for 6 seconds due to a garbage-collection spike or container CPU throttling, the lock expires, Worker B acquires it and books Seat B12, and Worker A wakes up and also writes Seat B12. Without a database <code>UNIQUE</code>/<code>EXCLUDE</code> constraint or conditional <code>UPDATE</code>, you just sold Seat B12 twice. <strong>Rule:</strong> use Redis locks for <em>efficiency</em> (preventing duplicate background work); always enforce <em>correctness</em> inside PostgreSQL.</p></div>

<h3>2. UNIQUE constraint as the last line of defense: Partial Unique Index, SQLSTATE 23505, and preserving audit history</h3>

<p>Why do senior engineers insist on calling a database <code>UNIQUE</code> constraint the <strong>last line of defense</strong>? Because software changes every week. Today your primary checkout endpoint might carefully check Redis and acquire a row lock. Next month an intern adds a &quot;VIP invitation claim&quot; endpoint, a mobile client retries an expired request, or a background sync script backfills partner tickets — and forgets the app-level lock. A constraint inside PostgreSQL cannot be bypassed by any route, any microservice, or any accidental manual SQL fix.</p>

<p>However, a <strong>plain</strong> <code>UNIQUE(event_id, seat_code)</code> on a <code>seat_holds</code> table hides a painful production bug:</p>
<ul>
  <li>At 10:00, Minh holds <code>VIP-B12</code> (<code>status = &apos;HELD&apos;</code>).</li>
  <li>At 10:10, Minh abandons checkout, so your sweeper updates the row to <code>status = &apos;EXPIRED&apos;</code> (keeping the row for fraud analysis and financial audit, as learned in <a href="/courses/system-design/learn?lessonSlug=sysd-8-4-kiem-toan">Lesson 8.4</a>).</li>
  <li>At 10:11, Trang tries to hold <code>VIP-B12</code> — and a plain <code>UNIQUE(event_id, seat_code)</code> <strong>blocks Trang forever</strong> because Minh&apos;s <code>EXPIRED</code> row is still occupying that unique key!</li>
</ul>

<p>The clean PostgreSQL solution (see <a href="/courses/postgresql/learn?lessonSlug=postgresql-3-3-rang-buoc-cot">PostgreSQL — 3.3</a> for column/table constraint fundamentals) is a <strong>Partial Unique Index</strong> — a unique index with a <code>WHERE</code> filter that indexes <em>only</em> active holds and confirmed tickets:</p>

<pre><code class="language-sql"><span class="tok-comment">-- Illustrative PostgreSQL DDL (not executed here — no PG daemon on authoring machine;</span>
<span class="tok-comment">-- identical partial UNIQUE index behavior runs live on node:sqlite in Demo 2 below)</span>
CREATE TABLE seat_holds (
  hold_id     UUID PRIMARY KEY,
  event_id    BIGINT NOT NULL,
  seat_code   TEXT NOT NULL,
  user_id     BIGINT NOT NULL,
  status      TEXT NOT NULL CHECK (status IN (&apos;HELD&apos;, &apos;CONFIRMED&apos;, &apos;EXPIRED&apos;, &apos;CANCELLED&apos;)),
  expires_at  TIMESTAMPTZ NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

<span class="tok-comment">-- Only ONE row per (event_id, seat_code) can ever be HELD or CONFIRMED at a time.</span>
<span class="tok-comment">-- Unlimited EXPIRED/CANCELLED rows stay in the table for full auditability!</span>
CREATE UNIQUE INDEX uq_seat_active_or_confirmed
  ON seat_holds (event_id, seat_code)
  WHERE status IN (&apos;HELD&apos;, &apos;CONFIRMED&apos;);</code></pre>

<p><strong>Manual seat hold with <code>INSERT ... ON CONFLICT</code> and Partial Index gotchas:</strong> For a manual seat-selection flow, you have two clean PostgreSQL options: (a) run a plain <code>INSERT</code> and catch <code>23505</code>, or (b) use <code>INSERT ... ON CONFLICT ... DO NOTHING RETURNING hold_id</code> and treat 0 returned rows as a conflict. Watch two critical details when pairing <code>ON CONFLICT</code> with a Partial Unique Index: (1) PostgreSQL requires your <code>ON CONFLICT</code> target to <strong>repeat the exact index predicate</strong> (<code>WHERE status IN (&apos;HELD&apos;, &apos;CONFIRMED&apos;)</code>), otherwise PostgreSQL rejects the statement with an inference error; (2) <strong>Prisma users</strong> cannot declare a partial unique index in standard <code>schema.prisma</code> syntax — you must add the <code>CREATE UNIQUE INDEX ... WHERE ...</code> SQL manually inside a custom Prisma migration (e.g., <code>npx prisma migrate dev --create-only</code>).</p>

<pre><code class="language-sql"><span class="tok-comment">-- Illustrative PostgreSQL manual seat hold using ON CONFLICT with a Partial Unique Index</span>
<span class="tok-comment">-- Notice the WHERE clause MUST match uq_seat_active_or_confirmed exactly!</span>
INSERT INTO seat_holds (hold_id, event_id, seat_code, user_id, status, expires_at)
VALUES ($1, $2, $3, $4, &apos;HELD&apos;, now() + interval &apos;9 minutes&apos;)
ON CONFLICT (event_id, seat_code) WHERE status IN (&apos;HELD&apos;, &apos;CONFIRMED&apos;)
DO NOTHING
RETURNING hold_id;</code></pre>

<p><strong>Translating constraint and lock errors cleanly in Node.js (<code>pg</code> / Prisma):</strong> When two requests race into <code>INSERT INTO seat_holds</code> for <code>VIP-B12</code> (without <code>ON CONFLICT DO NOTHING</code>), PostgreSQL does not crash or corrupt data — the winner commits, and the loser receives PostgreSQL SQLSTATE <strong><code>23505</code> (<code>unique_violation</code>)</strong> (which Prisma wraps as <strong><code>P2002</code></strong>; see <a href="/courses/prisma-orm/learn?lessonSlug=pr-7-3-khoa">Prisma ORM — 7.3</a>). The same error handler also maps Exclusion conflicts (<code>23P01</code>, Section 5) and lock timeouts (<code>55P03</code>, Section 3) to <code>HTTP 409 Conflict</code> / <code>503</code> instead of waking up on-call with a <code>500</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Express / Node.js error mapping for pg (SQLSTATE) and Prisma (P2002)</span>
try {
  const hold = await createSeatOrLabHold(req.body);
  return res.status(201).json(hold);
} catch (err) {
  if (err.code === &apos;23505&apos; || err.code === &apos;P2002&apos;) {
    return res.status(409).json({ error: &apos;Seat already held or sold — please pick another&apos; });
  }
  if (err.code === &apos;23P01&apos;) {
    return res.status(409).json({ error: &apos;Time slot overlaps an existing booking&apos; });
  }
  if (err.code === &apos;55P03&apos;) {
    return res.status(503).json({ error: &apos;High contention — please retry in a moment&apos; });
  }
  throw err;
}</code></pre>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Defense Layer 1 · Client &amp; Idempotency-Key</span><span class="lz-v">Prevents the <em>same</em> buyer&apos;s double-click or network retry from creating two holds for themselves (Lesson 8.3).</span></div>
  <div class="lz-layer"><span class="lz-k">Defense Layer 2 · Virtual Waiting Room &amp; Rate Limit</span><span class="lz-v">A virtual waiting room holds excess shoppers in an edge queue and admits only a steady trickle into checkout, capping total write QPS so PostgreSQL&apos;s connection pool never saturates (covered in detail in <a href="/courses/system-design/learn?lessonSlug=sysd-9-3-hang-cho">Lesson 9.3</a>).</span></div>
  <div class="lz-layer"><span class="lz-k">Defense Layer 3 · Smart Concurrency SQL</span><span class="lz-v"><code>SKIP LOCKED</code> (Best-Available), sharded conditional <code>UPDATE</code> (GA), and canonical <code>ORDER BY seat_code</code> (multi-seat anti-deadlock) keep throughput high and waits near zero.</span></div>
  <div class="lz-layer"><span class="lz-k">Defense Layer 4 · DB Constraints (Last Line)</span><span class="lz-v">Partial <code>UNIQUE</code>, <code>CHECK (available &gt;= 0)</code>, and <code>EXCLUDE USING gist</code> guarantee <strong>zero double-booking</strong> even if Layers 1–3 have a bug, stale cache, or expired Redis lock.</span></div>
</div>

<h3>3. SELECT … FOR UPDATE SKIP LOCKED: Best-Available allocation without lock convoys — and multi-seat anti-deadlock</h3>

<p>In <a href="/courses/postgresql/learn?lessonSlug=postgresql-11-4-khoa-deadlock">PostgreSQL — 11.4</a>, you saw <code>FOR UPDATE SKIP LOCKED</code> used as a background job queue. In flash-sale ticketing, the exact same clause solves one of the highest-contention flows in the industry: <strong>Best-Available Seat Allocation</strong> (&quot;Give me the best 2 available seats in Section B&quot;).</p>

<p>Look at what happens under PostgreSQL&apos;s <strong>MVCC (Multi-Version Concurrency Control)</strong> when 4 buyer transactions start at the same millisecond:</p>
<ol>
  <li>Buyer 1 runs <code>SELECT ... WHERE section = &apos;SEC-B&apos; AND status = &apos;AVAILABLE&apos; ORDER BY seat_rank LIMIT 2 FOR UPDATE SKIP LOCKED</code>. PostgreSQL locks rows <code>SEC-B-001</code> and <code>SEC-B-002</code>. Because Buyer 1 has not committed yet, those two rows still appear as <code>AVAILABLE</code> in Buyer 2&apos;s snapshot.</li>
  <li>Buyer 2 runs the exact same query 2 ms later. Without <code>SKIP LOCKED</code>, Buyer 2 freezes waiting on Buyer 1&apos;s lock on <code>SEC-B-001</code>. With <code>SKIP LOCKED</code>, PostgreSQL sees that <code>SEC-B-001</code> and <code>SEC-B-002</code> hold active row locks, <strong>steps right past them without waiting</strong>, and immediately locks <code>SEC-B-003</code> and <code>SEC-B-004</code>!</li>
  <li>Inside the same single round-trip CTE (Common Table Expression), each transaction flips its locked seats to <code>HELD</code> and returns the assigned seat codes:</li>
</ol>

<pre><code class="language-sql"><span class="tok-comment">-- Illustrative PostgreSQL CTE (not executed here — SQLite lacks row-level SKIP LOCKED;</span>
<span class="tok-comment">-- an in-memory simulation of MVCC skip behavior + SQLite commit audit runs in Demo 3 Part 1 below)</span>
SET LOCAL lock_timeout = &apos;300ms&apos;;

WITH picked AS (
  SELECT seat_id, seat_code
    FROM seat_inventory
   WHERE event_id = $1
     AND section_code = $2
     AND (
       status = &apos;AVAILABLE&apos;
       OR (status = &apos;HELD&apos; AND hold_expires_at &lt;= now())  <span class="tok-comment">-- lazy expiration in the same query!</span>
     )
   ORDER BY seat_rank ASC
   LIMIT $3
     FOR UPDATE SKIP LOCKED
)
UPDATE seat_inventory s
   SET status = &apos;HELD&apos;,
       held_by_hold_id = $4,
       hold_expires_at = now() + interval &apos;9 minutes&apos;
  FROM picked
 WHERE s.seat_id = picked.seat_id
RETURNING s.seat_id, s.seat_code;</code></pre>

<p><strong>Notice three crucial production touches in this layer:</strong></p>
<ul>
  <li><strong>All-or-nothing group check:</strong> After the <code>UPDATE ... RETURNING</code> finishes, your backend checks <code>returnedRows.length === requestedQty</code>. If a buyer requested 4 seats and only 2 were returned, your backend executes <code>ROLLBACK</code> immediately so the buyer is never stuck paying for half a group!</li>
  <li><strong>Canonical sorting in a single lock statement for manual multi-seat picks:</strong> When a buyer manually clicks specific seats on the map (e.g., <code>[&apos;VIP-C02&apos;, &apos;VIP-C01&apos;]</code>), you do <em>not</em> use <code>SKIP LOCKED</code> (they want those exact seats, not random ones). Instead, lock all requested seats in <strong>one single-table statement</strong> sorted by <code>seat_code</code>:
    <code>SELECT seat_id, seat_code FROM seat_inventory WHERE event_id = $1 AND seat_code = ANY($2) ORDER BY seat_code ASC FOR UPDATE;</code>
    (with deduplicated seat codes and a <code>lock_timeout</code> guardrail). <strong>Important PostgreSQL caveat:</strong> do <em>not</em> combine that locking <code>ORDER BY</code> with <code>LIMIT</code> or table joins, because PostgreSQL does not guarantee row-lock acquisition order matches <code>ORDER BY</code> once <code>LIMIT</code> or joins are involved. Under this single-table pattern, deadlocks <strong>cannot occur as long as every code path and background job</strong> touching <code>seat_inventory</code> follows the exact same ascending order (verified in Demo 2 Part 3).</li>
  <li><strong>Background hold-expiration sweeper (<code>SKIP LOCKED</code> in batches):</strong> Lazy expiration inside the checkout query alone is not enough — you still need a periodic sweeper job so seat maps and GA counters recover abandoned holds promptly. Run it in small batches with <code>FOR UPDATE SKIP LOCKED</code> so multiple sweeper workers never block each other or stall an active payment confirmation:</li>
</ul>

<pre><code class="language-sql"><span class="tok-comment">-- Illustrative PostgreSQL sweeper job (runs every 5–15s in batches of 500)</span>
WITH expired AS (
  SELECT hold_id, event_id, seat_code
    FROM seat_holds
   WHERE status = &apos;HELD&apos;
     AND expires_at &lt; now()
   ORDER BY expires_at ASC
   LIMIT 500
     FOR UPDATE SKIP LOCKED
)
UPDATE seat_holds h
   SET status = &apos;EXPIRED&apos;
  FROM expired
 WHERE h.hold_id = expired.hold_id
RETURNING h.hold_id, h.event_id, h.seat_code;
<span class="tok-comment">-- For GA buckets, return expired qty atomically in the same transaction:</span>
<span class="tok-comment">-- UPDATE ga_buckets SET available = available + $qty, held = held - $qty WHERE ...;</span></code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — naive <code>SKIP LOCKED</code> breaks contiguous-seat couples AND can trigger &quot;false sold-out&quot; near the end of inventory.</strong> Watch out for two subtle failure modes: (1) <strong>Split couples:</strong> if Buyer 1 locks Seat #2 while Buyer 2 asks for <code>LIMIT 2 FOR UPDATE SKIP LOCKED</code>, PostgreSQL skips Seat #2 and hands Buyer 2 Seat #1 and Seat #3 — sitting a couple apart! For <em>contiguous</em> group seats, either group inventory into pre-indexed row segments / lock at row granularity (<code>row_id</code>) or verify <code>seat_no[1] - seat_no[0] === 1</code> and fall back if split. (2) <strong>False sold-out:</strong> when only 15 seats remain and 15 transactions are mid-flight holding locks for 15 ms, Buyer #16&apos;s <code>SKIP LOCKED</code> returns <code>0 rows</code> — even if 5 of those 15 transactions roll back milliseconds later! Therefore, when <code>SKIP LOCKED</code> returns fewer rows than requested, return a retryable <code>409 Conflict</code> (&quot;High demand — please retry&quot;) with jittered backoff (Amazon Builders&apos; Library, 2019), and only show permanent &quot;Sold Out&quot; once the cached zone counter confirms 0 truly available seats.</p></div>

<h3>4. UPDATE … WHERE available &gt;= qty: atomic pooled inventory, sharded buckets, and why it beats optimistic version locking</h3>

<p>For <strong>General Admission (GA)</strong> tickets — 10,000 standing pit passes or LabFlow&apos;s 20 identical Arduino kits — there are no seat numbers to lock with <code>SKIP LOCKED</code>. Instead, you have a numeric counter <code>available</code>. Many backend developers coming from Spring Boot / JPA immediately reach for <strong>Optimistic Concurrency Control (OCC)</strong> with a <code>@Version</code> column (taught in <a href="/courses/spring-boot/learn?lessonSlug=sb-7-5-khoa-lac-quan">Spring Boot — 7.5</a>):</p>

<pre><code class="language-sql"><span class="tok-comment">-- Optimistic version check (BAD for high-contention GA counters!)</span>
<span class="tok-comment">-- Step 1: SELECT available, version FROM ga_pools WHERE pool_id = &apos;GA-PIT&apos;; -&gt; (10000, v=42)</span>
<span class="tok-comment">-- Step 2: UPDATE ga_pools SET available = 9998, version = 43 WHERE pool_id = &apos;GA-PIT&apos; AND version = 42;</span>

<span class="tok-comment">-- Atomic Conditional Update (GOOD: succeeds for ALL buyers while stock remains!)</span>
UPDATE ga_buckets
   SET available = available - $1,
       held      = held + $1,
       version   = version + 1
 WHERE event_id  = $2
   AND tier      = $3
   AND bucket_no = $4
   AND available &gt;= $1
RETURNING available, version;</code></pre>

<p><strong>Why Conditional <code>UPDATE ... WHERE available &gt;= qty</code> crushes optimistic <code>WHERE version = $v</code> during a flash sale:</strong></p>
<ul>
  <li>Suppose 100 buyers read <code>GA-PIT</code> at the exact same instant and all see <code>version = 42</code>. Under optimistic <code>WHERE version = 42</code>, <strong>1 buyer succeeds</strong> (bumping version to <code>43</code>) and <strong>99 buyers fail and must retry</strong> — even though 9,998 tickets are still sitting right there! Under heavy load, retry amplification collapses the app servers.</li>
  <li>Under <strong>Conditional <code>UPDATE ... WHERE available &gt;= $qty</code></strong>, PostgreSQL acquires the row lock briefly (~4 ms), evaluates <code>available &gt;= $qty</code> against the <em>latest committed value</em> (no stale-version mismatch!), decrements atomically, and returns the updated row via <code>RETURNING</code> in <strong>one single database round-trip</strong>. All 100 buyers succeed without a single false conflict!</li>
  <li>Add <strong>sharded buckets</strong> (<code>bucket_no = 0..K-1</code>, as introduced in Lesson 9.1) + <code>CHECK (available &gt;= 0 AND available + held + sold = total)</code>, and you get both <strong>linear write scaling</strong> (Demo 1&apos;s model: <code>250/s → 2,500/s</code> across 10 buckets) and <strong>database-enforced zero overselling</strong>.</li>
  <li><strong>One real-world trade-off of sharded buckets — tail fragmentation (concrete example):</strong> Suppose 5 buckets each have <code>1</code> ticket left (<code>[1, 1, 1, 1, 1]</code> = <code>5</code> tickets total), and a family tries to buy <code>qty = 4</code>. Every single bucket fails <code>WHERE available &gt;= 4</code>! At production scale, teams solve the final ~5% of stock in one of two concrete ways:
    <ul>
      <li><strong>Option A — Multi-bucket split transaction (on-demand):</strong> Step through buckets in <em>strict ascending</em> <code>bucket_no ASC</code> order inside one transaction: take <code>1</code> from bucket <code>0</code> (<code>need = 3</code>), <code>1</code> from bucket <code>1</code> (<code>need = 2</code>), <code>1</code> from bucket <code>2</code> (<code>need = 1</code>), and <code>1</code> from bucket <code>3</code> (<code>need = 0</code>), then <code>COMMIT</code>. If after checking all buckets <code>need &gt; 0</code>, <code>ROLLBACK</code> the whole transaction. Ascending <code>bucket_no</code> order prevents deadlocks across concurrent splitters.</li>
      <li><strong>Option B — Background bucket coalescer:</strong> When total remaining stock across buckets drops below a threshold (say <code>&lt;= 50</code> tickets), a scheduled job locks buckets <code>0..4</code> in ascending order inside a single transaction, moves all <code>1 + 1 + 1 + 1</code> tickets from buckets <code>1..4</code> into bucket <code>0</code> (turning <code>[1, 1, 1, 1, 1]</code> into <code>[5, 0, 0, 0, 0]</code>), and commits — so the family&apos;s normal single-bucket <code>UPDATE ... WHERE available &gt;= 4</code> immediately succeeds on bucket <code>0</code>!</li>
    </ul>
  </li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">State</span><span class="lz-t">5 fragmented buckets</span><span class="lz-d">Buckets <code>#0..#4</code> hold <code>[1, 1, 1, 1, 1]</code> (5 tickets total). Family requests <code>qty = 4</code>; every single-bucket check <code>available &gt;= 4</code> returns 0 rows.</span></div>
  <div class="lz-step"><span class="lz-k">Path A</span><span class="lz-t">Multi-bucket split (<code>ASC</code>)</span><span class="lz-d">One transaction deducts <code>1</code> each from <code>#0 → #1 → #2 → #3</code> in ascending order, leaving <code>[0, 0, 0, 0, 1]</code>, or <code>ROLLBACK</code>s if total &lt; 4.</span></div>
  <div class="lz-step"><span class="lz-k">Path B</span><span class="lz-t">Background coalescer</span><span class="lz-d">Job merges <code>#1..#4</code> into <code>#0</code> in ascending lock order (<code>[5, 0, 0, 0, 0]</code>); normal single-bucket <code>UPDATE</code> then deducts <code>4</code> from <code>#0</code> leaving <code>[1, 0, 0, 0, 0]</code>.</span></div>
</div>

<p>Let&apos;s verify all three mechanisms live on <code>node:sqlite</code> in Demo 2 (<code>chay/sysd-9-2-chong-trung/02-unique-va-conditional-update-sqlite.mjs</code>): (1) Partial <code>UNIQUE</code> index blocking concurrent duplicate holds while allowing re-booking after <code>EXPIRED</code>, (2) Conditional <code>UPDATE ... WHERE available &gt;= ?</code> + <code>CHECK</code> across 5 GA buckets under 250 buyers, and (3) canonical <code>seat_code</code> sorting + all-or-nothing rollback for multi-seat bundles:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-9-2-chong-trung/02-unique-va-conditional-update-sqlite.mjs (excerpt)</span>
const condDecrement = db.prepare(
  &apos;UPDATE ga_buckets SET available = available - ?, held = held + ?, version = version + 1 &apos; +
  &apos;WHERE event_id = &quot;CONCERT-2026&quot; AND tier = &quot;GA-PIT&quot; AND bucket_no = ? AND available &gt;= ? &apos; +
  &apos;RETURNING available, version&apos;
);

<span class="tok-comment">// Canonical ordering rule before multi-seat locking prevents circular waits (deadlocks)</span>
const canonicalSeats = [...new Set(requestedSeats)].sort();</code></pre>

<p>Live output run on the authoring machine (macOS arm64, Node v26.8.1, built-in <code>node:sqlite</code>):</p>

<div class="out">=== PHAN 1: PARTIAL UNIQUE INDEX (TUYEN PHONG THU CUOI CHO GHE CO SO) ===
t=1000s | minh  dat VIP-B12 -&gt; HTTP 201 | CREATED (H-001)
t=1000s | trang dat VIP-B12 -&gt; HTTP 409 | CONFLICT (UNIQUE_VIOLATION -&gt; 409)
t=1620s | H-001 het han (EXPIRED) -&gt; trang thu lai VIP-B12 -&gt; HTTP 201 | CREATED (H-003)
Lich su audit cua VIP-B12 (con du dong EXPIRED ma khong chan nguoi sau):
  - H-001 | user=minh  | status=EXPIRED
  - H-003 | user=trang | status=HELD

=== PHAN 2: CONDITIONAL UPDATE (... WHERE available &gt;= ?) + CHECK TREN KHO GA ===
Khoi tao: 5 bucket x 20 ve = 100 ve GA-PIT | 250 luot mua (1..4 ve/luot)
Ket qua: 41 don thanh cong (100 ve giu) | 209 luot tu choi (het/khong du 1 bucket) | 8 lan chuyen bucket
Phan bo theo tung bucket:
  - bucket #0: available= 0 | held=20 | updates=8
  - bucket #1: available= 0 | held=20 | updates=9
  - bucket #2: available= 0 | held=20 | updates=9
  - bucket #3: available= 0 | held=20 | updates=7
  - bucket #4: available= 0 | held=20 | updates=8
Kiem toan bao toan: available(0) + held(100) + sold(0) = 100 / 100 | tong don = 100 | oversold = 0
Thu co tinh ghi available = -1 -&gt; bi CHECK constraint chan: true

=== PHAN 3: DAT NHOM NHIEU GHE — SAP XEP SEAT_CODE CHONG DEADLOCK &amp; ALL-OR-NOTHING ===
khach-A yeu cau [VIP-C02, VIP-C01] -&gt; thu tu khoa chuan [VIP-C01, VIP-C02] -&gt; HELD ALL
khach-B yeu cau [VIP-C03, VIP-C02] -&gt; thu tu khoa chuan [VIP-C02, VIP-C03] -&gt; GHE VIP-C02 KHONG CON TRONG -&gt; ROLLBACK TOAN BO NHOM
khach-C yeu cau [VIP-C03]          -&gt; thu tu khoa chuan [VIP-C03] -&gt; HELD ALL
Trang thai cuoi cung (khong ai bi ban nua nhom, khong deadlock):
  - VIP-C01: HELD (owner=khach-A)
  - VIP-C02: HELD (owner=khach-A)
  - VIP-C03: HELD (owner=khach-C)</div>

<p>Read every single line of that output: Part 1 confirms that Minh&apos;s expired hold stays in the database for auditing while letting Trang book <code>VIP-B12</code> cleanly; Part 2 shows <code>41</code> orders holding exactly <code>100 / 100</code> tickets with <code>0</code> oversold and a forced <code>available = -1</code> write aborted by the database <code>CHECK</code> constraint; Part 3 proves that <code>khach-B</code>&apos;s failed attempt on <code>VIP-C02</code> rolled back <code>VIP-C03</code> atomically so <code>khach-C</code> could still book <code>VIP-C03</code> cleanly.</p>

<h3>5. Exclusion constraints for time intervals: why UNIQUE fails for LabFlow room booking — and how EXCLUDE USING gist works</h3>

<p>Now turn to your SWP391 / capstone project <strong>LabFlow</strong> (and real-world hotel, clinic, or meeting-room systems): students book <code>Room-A302</code> or oscilloscope <code>OSC-04</code> for arbitrary start and end times — say <code>09:00–11:00</code>, <code>10:00–12:00</code>, or <code>09:30–10:30</code>.</p>

<p><strong>Why a standard <code>UNIQUE(resource_id, start_at, end_at)</code> completely fails:</strong> A <code>UNIQUE</code> constraint only checks <strong>exact equality (<code>=</code>)</strong>. To a B-tree unique index, the tuple <code>(&apos;Room-A302&apos;, &apos;09:00&apos;, &apos;11:00&apos;)</code> and the tuple <code>(&apos;Room-A302&apos;, &apos;10:00&apos;, &apos;12:00&apos;)</code> are <em>different values</em> — so PostgreSQL happily inserts both, putting two entire student teams into Room A302 at 10:00 AM! Even an app-level <code>SELECT COUNT(*) WHERE start &lt; $new_end AND end &gt; $new_start</code> before <code>INSERT</code> fails under concurrent requests at PostgreSQL&apos;s default <code>READ COMMITTED</code> isolation level (a classic <strong>write skew / phantom race</strong>: both transactions see <code>0</code> overlapping rows and both insert!).</p>

<p><strong>The mathematical rule — half-open intervals <code>[start, end)</code>:</strong> Always represent bookings as <strong>half-open intervals <code>[start, end)</code></strong> (including <code>start</code>, excluding <code>end</code>). Two intervals <code>[s1, e1)</code> and <code>[s2, e2)</code> overlap if and only if:</p>
<p><code>s1 &lt; e2 AND s2 &lt; e1</code></p>
<p>Why half-open <code>[)</code> instead of closed <code>[]</code>? Look at back-to-back lab sessions: Team A books <code>[09:00, 11:00)</code> and Team B books <code>[11:00, 13:00)</code>. Plug into the formula: <code>09:00 &lt; 13:00</code> is true, but <code>11:00 &lt; 11:00</code> is <strong>FALSE</strong> — so back-to-back bookings are allowed! If you used closed intervals <code>[09:00, 11:00]</code> and <code>[11:00, 13:00]</code>, they share the exact timestamp <code>11:00:00</code> and would falsely collide.</p>

<p><strong>PostgreSQL&apos;s superpower — <code>EXCLUDE USING gist</code>:</strong> PostgreSQL generalizes <code>UNIQUE</code> from &quot;no two rows may be equal (<code>=</code>)&quot; to &quot;no two rows may satisfy <em>these operators simultaneously</em>&quot; — here, <strong>same resource (<code>WITH =</code>) AND overlapping time range (<code>WITH &amp;&amp;</code>)</strong>, backed by a <strong>GiST (Generalized Search Tree)</strong> index (see <a href="/courses/postgresql/learn?lessonSlug=postgresql-9-4-loai-chi-muc">PostgreSQL — 9.4</a>). Because plain scalar types like <code>TEXT</code>/<code>BIGINT</code> need the built-in <code>btree_gist</code> extension to live inside a GiST index alongside <code>tstzrange</code>, the production DDL looks like this:</p>

<pre><code class="language-sql"><span class="tok-comment">-- Illustrative PostgreSQL DDL (not executed here — no PG daemon on authoring machine;</span>
<span class="tok-comment">-- exact half-open [start, end) overlap invariant runs live on node:sqlite in Demo 3 Part 2 below)</span>
CREATE EXTENSION IF NOT EXISTS btree_gist;

CREATE TABLE lab_bookings (
  booking_id  UUID PRIMARY KEY,
  resource_id TEXT NOT NULL,           <span class="tok-comment">-- e.g. &apos;Room-A302&apos; or &apos;OSC-04&apos;</span>
  student_id  TEXT NOT NULL,
  slot        TSTZRANGE NOT NULL,      <span class="tok-comment">-- stored as tstzrange(start_at, end_at, &apos;[)&apos;)</span>
  status      TEXT NOT NULL CHECK (status IN (&apos;HELD&apos;, &apos;CONFIRMED&apos;, &apos;EXPIRED&apos;, &apos;CANCELLED&apos;)),
  CHECK (NOT isempty(slot) AND lower_inc(slot) AND NOT upper_inc(slot) AND NOT upper_inf(slot)),

  <span class="tok-comment">-- Database-enforced zero-overlap guarantee across ALL concurrent connections!</span>
  <span class="tok-comment">-- Partial WHERE clause lets CANCELLED/EXPIRED bookings stay in audit history.</span>
  CONSTRAINT excl_no_overlapping_lab_booking
    EXCLUDE USING gist (
      resource_id WITH =,
      slot        WITH &amp;&amp;
    )
    WHERE (status IN (&apos;HELD&apos;, &apos;CONFIRMED&apos;))
);</code></pre>

<p>When two concurrent LabFlow requests attempt overlapping slots on <code>Room-A302</code>, PostgreSQL inserts the new tuple into the GiST index and re-checks for conflicting entries: if a conflicting entry belongs to an uncommitted transaction, the second transaction <strong>waits for that transaction to finish</strong> (similar to speculative insertion / post-insert confirmation on the conflicting transaction&apos;s XID). If the first transaction <code>COMMIT</code>s, the second immediately fails with SQLSTATE <strong><code>23P01</code> (<code>exclusion_violation</code>)</strong>; if the first <code>ROLLBACK</code>s, the second wakes up and commits cleanly — without needing <code>SERIALIZABLE</code> isolation retries or Redis locks! <strong>Critical PostgreSQL caveat (frequently asked on the job):</strong> With an <code>EXCLUDE</code> constraint, PostgreSQL <strong>does NOT allow <code>ON CONFLICT ... DO UPDATE</code></strong> and <strong>cannot infer an arbiter index from a column list</strong> (unlike <code>UNIQUE</code>). However, <code>INSERT ... ON CONFLICT [ON CONSTRAINT excl_no_overlapping_lab_booking] DO NOTHING</code> <em>does</em> work as long as the <code>EXCLUDE</code> constraint is <strong>non-deferrable</strong> (treating <code>0</code> returned rows from <code>RETURNING</code> as an overlap), alongside the standard approach of running a plain <code>INSERT</code> and catching SQLSTATE <code>23P01</code> in Node.js / Spring Boot (as shown in Section 2) to return <strong><code>HTTP 409 Conflict</code></strong>.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Normalize to UTC <code>[start, end)</code></span><span class="lz-d">Convert client timestamps to UTC and validate <code>end &gt; start</code> before touching the DB (also enforced by DB <code>CHECK</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Insert booking row</span><span class="lz-d">Write <code>(resource_id, tstzrange(start, end, &apos;[)&apos;), &apos;HELD&apos;)</code> in a short transaction without manual pre-locks.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">GiST <code>&amp;&amp;</code> index check</span><span class="lz-d">PostgreSQL checks whether any active (<code>HELD</code>/<code>CONFIRMED</code>) row on the same <code>resource_id</code> overlaps in time.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Commit or <code>23P01 → 409</code></span><span class="lz-d">Back-to-back <code>[11:00, 13:00)</code> commits with <code>201 Created</code>; overlapping <code>[10:00, 12:00)</code> fails with <code>23P01 → 409 Conflict</code>.</span></div>
</div>

<p>Let&apos;s run Demo 3 (<code>chay/sysd-9-2-chong-trung/03-skip-locked-va-khoang-thoi-gian.mjs</code>) to inspect two distinct parts: (Part 1) an <strong>in-memory JavaScript simulation</strong> of PostgreSQL&apos;s MVCC + <code>SKIP LOCKED</code> group allocation across 40 seats in Section B (because SQLite does <em>not</em> have PostgreSQL-style row-level locks or MVCC, the lock set is simulated in memory and each winning batch is then committed to <code>node:sqlite</code> to audit zero collisions), and (Part 2) a <strong>live <code>node:sqlite</code> test</strong> contrasting a naive <code>UNIQUE(resource_id, start, end)</code> table against a real SQLite <code>CHECK</code> + half-open <code>[start, end)</code> overlap trigger (local functional equivalent of PostgreSQL&apos;s GiST Exclusion constraint):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-9-2-chong-trung/03-skip-locked-va-khoang-thoi-gian.mjs (excerpt: half-open overlap guard)</span>
<span class="tok-comment">// Two half-open intervals [s1, e1) and [s2, e2) overlap iff s1 &lt; e2 AND s2 &lt; e1.</span>
<span class="tok-comment">// Back-to-back [09:00, 11:00) and [11:00, 13:00) evaluate 11:00 &lt; 11:00 -&gt; FALSE (valid!).</span>
CREATE TRIGGER trg_exclude_overlap_insert
BEFORE INSERT ON lab_bookings_safe
WHEN NEW.status IN (&apos;HELD&apos;, &apos;CONFIRMED&apos;)
BEGIN
  SELECT RAISE(ABORT, &apos;EXCLUSION_OVERLAP_CONFLICT&apos;)
  WHERE EXISTS (
    SELECT 1 FROM lab_bookings_safe
     WHERE resource_id = NEW.resource_id
       AND status IN (&apos;HELD&apos;, &apos;CONFIRMED&apos;)
       AND start_min &lt; NEW.end_min
       AND NEW.start_min &lt; end_min
  );
END;</code></pre>

<p>Output run on the authoring machine (macOS arm64, Node v26.8.1 — Part 1 is an in-memory simulation with SQLite commit audit; Part 2 runs live SQLite <code>UNIQUE</code>, <code>CHECK</code>, and overlap triggers):</p>

<div class="out">=== PHAN 1: MO PHONG TRONG BO NHO — MVCC + SKIP LOCKED TREN 40 GHE SEC-B ===
Kich ban: 30 nhom (moi nhom 2 ghe) | 40 ghe SEC-B | 4 nhom/dot moi 5 ms (tx = 15 ms)
Ket qua SKIP LOCKED: 20 nhom giu thanh cong (40 ghe) | 10 nhom het cho | buoc qua 380 luot dong dang khoa | 0 ms cho khoa
Kiem toan: so nhom giu ghe khac nhau = 20 | xung dot commit = 0 | ghe bi ban trung = 0

=== PHAN 2: LABFLOW DAT PHONG LAB — UNIQUE THAT BAI vs EXCLUSION NUA MO [start, end) ===
Bang NGAY THO (chi co UNIQUE(resource_id, start, end)) -&gt; lot 3 lich CHONG NHAU vao cung Room-A302:
  - Room-A302 | SE1801 | [09:00, 11:00)  &lt;-- LOT QUA UNIQUE!
  - Room-A302 | SE1802 | [10:00, 12:00)  &lt;-- LOT QUA UNIQUE!
  - Room-A302 | SE1803 | [09:30, 10:30)  &lt;-- LOT QUA UNIQUE!

Bang AN TOAN (Exclusion nua mo [start, end) + WHERE status IN (HELD, CONFIRMED)):
  - BK-1 | Room-A302 | [09:00, 11:00) | ACCEPTED (201)                   | Lich goc 09:00-11:00
  - BK-2 | Room-A302 | [10:00, 12:00) | REJECTED (409 EXCLUSION_OVERLAP) | Chong mot phan 10:00-12:00
  - BK-3 | Room-A302 | [09:30, 10:30) | REJECTED (409 EXCLUSION_OVERLAP) | Nam lot ben trong 09:30-10:30
  - BK-4 | Room-A302 | [11:00, 13:00) | ACCEPTED (201)                   | Lien ke sat nut 11:00-13:00 (hop le nho [) )
  - BK-5 | OSC-04    | [09:00, 11:00) | ACCEPTED (201)                   | Cung gio 09:00-11:00 nhung khac thiet bi OSC-04
  - BK-6 | Room-A302 | [14:00, 14:00) | REJECTED (400 INVALID_RANGE)     | Khoang rong 14:00-14:00 (bi CHECK chan)
  - Huy BK-1 (CANCELLED) -&gt; BK-7 dat [09:30, 10:30) -&gt; ACCEPTED (201)
Kiem toan cuoi cung: 3 lich dang hoat dong | so cap chong cheo = 0</div>

<p>Look at Part 1 and Part 2 side by side: in Part 1&apos;s simulation, the in-memory <code>SKIP LOCKED</code> model stepped past <strong><code>380</code> simulated locked-row encounters</strong> across overlapping batches to allocate all <code>20</code> groups (<code>40</code> seats) with <code>0 ms</code> simulated lock wait and <code>0</code> SQLite commit collisions. In Part 2 (running live on SQLite), the naive <code>UNIQUE</code> table silently accepted <strong>all 3 overlapping bookings</strong> into <code>Room-A302</code>, whereas the half-open Exclusion trigger blocked partial overlap (<code>BK-2</code>), blocked nested overlap (<code>BK-3</code>), allowed back-to-back <code>[11:00, 13:00)</code> (<code>BK-4</code>), allowed a different oscilloscope <code>OSC-04</code> at the same hour (<code>BK-5</code>), rejected zero-length <code>[14:00, 14:00)</code> (<code>BK-6</code>), and immediately freed <code>[09:30, 10:30)</code> once <code>BK-1</code> was cancelled — ending with <strong><code>0</code> overlapping pairs</strong>.</p>

<h3>6. Trade-off matrix, attacker&apos;s perspective, and &quot;What if…?&quot; scenarios</h3>

<p>Never memorize one mechanism for every system. Choose by inventory shape, write rate, and trade-offs:</p>

<table>
  <thead>
    <tr>
      <th>Mechanism</th>
      <th>Best inventory fit</th>
      <th>Lock wait &amp; throughput</th>
      <th>Error code → HTTP</th>
      <th>Key trade-off / When to switch</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Partial <code>UNIQUE</code> index</strong></td>
      <td>Manual assigned seats (<code>VIP-B12</code>), fixed discrete slots, idempotency keys.</td>
      <td>Brief index-tuple lock only when two writers hit the <em>exact same</em> key.</td>
      <td>PG <code>23505</code> / Prisma <code>P2002</code> → <code>409 Conflict</code></td>
      <td>Cannot handle numeric pools (GA) or arbitrary overlapping time ranges. Always pair with <code>WHERE status IN (...)</code> so cancelled/expired rows don&apos;t block reuse.</td>
    </tr>
    <tr>
      <td><strong><code>SELECT ... FOR UPDATE SKIP LOCKED</code></strong></td>
      <td>Best-Available seat assignment, multi-worker queues, unpicked seat pools.</td>
      <td><strong>Zero wait</strong> across distinct rows (<code>38.5×</code> faster than blocking in Demo 1&apos;s simulation; real PG speedups depend on workload).</td>
      <td><code>0 rows</code> → retryable <code>409</code> or <code>410 Gone</code></td>
      <td>Does not guarantee contiguous seats automatically; can return &quot;false sold-out&quot; when all remaining rows are momentarily locked in-flight.</td>
    </tr>
    <tr>
      <td><strong>Conditional <code>UPDATE ... WHERE available &gt;= qty</code> (+ buckets)</strong></td>
      <td>General Admission pools (<code>GA-PIT</code>), e-commerce flash-sale SKUs, LabFlow Arduino kits.</td>
      <td>1 round-trip (~4 ms); <code>K</code> buckets multiply throughput by <code>K×</code> (<code>2,500/s</code> at 10 buckets).</td>
      <td><code>0 rows</code> → try next bucket or <code>409</code>/<code>410</code></td>
      <td>Tail fragmentation when remaining stock is spread thinly across buckets (e.g., 1 ticket left in 5 buckets blocks a group of 4 unless split/coalesced). Always pair with <code>CHECK (available &gt;= 0)</code>.</td>
    </tr>
    <tr>
      <td><strong><code>EXCLUDE USING gist</code> (<code>tstzrange</code>)</strong></td>
      <td>LabFlow rooms/oscilloscopes, hotel stays, clinic slots, car rentals.</td>
      <td>GiST index writes are heavier than B-tree; great up to hundreds of writes/sec per shard.</td>
      <td>PG <code>23P01</code> or <code>0 rows</code> (<code>DO NOTHING</code>) → <code>409 Conflict</code></td>
      <td>Requires <code>btree_gist</code> extension; <code>ON CONFLICT</code> cannot <code>DO UPDATE</code> or infer an arbiter from a column list (<code>ON CONFLICT [ON CONSTRAINT &lt;name&gt;] DO NOTHING</code> works for non-deferrable constraints — <code>0 rows</code> = overlap — or catch <code>23P01</code>); on partitioned tables only from PG 17, and only if the partition key is compared with <code>=</code>; not suited for 10,000 writes/sec on one hot resource.</td>
    </tr>
  </tbody>
</table>

<h4>Attacker&apos;s perspective: three ways adversaries exploit booking locks</h4>
<ol>
  <li><strong>Deadlock DoS on multi-seat endpoints:</strong> An attacker sends two simultaneous HTTP requests for <code>[&quot;VIP-C01&quot;, &quot;VIP-C02&quot;]</code> and <code>[&quot;VIP-C02&quot;, &quot;VIP-C01&quot;]</code> across 50 threads. If your backend locks seats in the raw JSON array order sent by the client, PostgreSQL burns <code>deadlock_timeout</code> (default 1 second) per pair before killing one transaction — pinning your entire DB pool with cheap traffic! <em>Defense:</em> deduplicate seat codes and lock them in one single-table statement <code>SELECT ... WHERE seat_code = ANY($1) ORDER BY seat_code ASC FOR UPDATE</code> (without <code>LIMIT</code> or joins), set a <code>lock_timeout</code> tuned to your p99, and cap max seats per request (e.g., <code>&lt;= 4</code>).</li>
  <li><strong>Negative quantity injection (<code>qty = -10</code>) &amp; bucket fragmentation:</strong> If an API passes raw <code>qty</code> into <code>SET available = available - $qty WHERE available &gt;= $qty</code> without bounds validation, sending <code>qty = -10</code> satisfies <code>available &gt;= -10</code> and <strong>adds 10 phantom tickets</strong> into inventory! Meanwhile, a scalper firing single-ticket holds can fragment buckets. <em>Defense:</em> strict input validation (<code>1 &lt;= qty &lt;= 4</code>), DB-level <code>CHECK (qty &gt; 0)</code> and <code>CHECK (available + held + sold = total)</code>, plus per-user hold limits (Lesson 9.1).</li>
  <li><strong>Timezone &amp; boundary manipulation on time-range booking:</strong> A student submits <code>end_at &lt;= start_at</code>, zero-length intervals, or ambiguous local timestamps around Daylight Saving Time hoping app-side JavaScript validation misses an overlap. <em>Defense:</em> normalize every timestamp to UTC <code>TIMESTAMPTZ</code>, enforce <code>CHECK (NOT isempty(slot) AND lower_inc(slot) AND NOT upper_inc(slot) AND NOT upper_inf(slot))</code>, and let PostgreSQL&apos;s <code>EXCLUDE USING gist</code> act as the final judge.</li>
</ol>

<h4>&quot;What if…?&quot; — three edge cases that trip up real teams</h4>
<ul>
  <li><strong>What if two requests hit a Partial <code>UNIQUE</code> or <code>EXCLUDE</code> constraint at the exact same microsecond?</strong> PostgreSQL handles this cleanly at the index level: the second writer briefly waits on the uncommitted index entry of the first transaction. If the first transaction <code>COMMIT</code>s, the second immediately fails with <code>23505</code> or <code>23P01</code>. If the first transaction <code>ROLLBACK</code>s (e.g., validation fails later), the second wakes up and succeeds cleanly!</li>
  <li><strong>What if a Node.js container crashes right after acquiring a <code>FOR UPDATE</code> lock?</strong> Until PostgreSQL detects the dead TCP socket or aborts the idle session, that row remains locked — and every other buyer request trying to lock that row hangs waiting. Without short lock/idle timeouts, those stalled HTTP requests can pile up until an edge proxy like Cloudflare cuts them with <code>HTTP 524</code> (~100–125 s, as seen on <code>cuongthai.com</code>). Configure PostgreSQL&apos;s <code>idle_in_transaction_session_timeout</code> and <code>lock_timeout</code> (e.g., starting around <code>5s</code> and <code>300ms</code>, tuned to your real p99 latency; see <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-7-4-khoa">Debugging Methodically — 7.4</a>) so an orphaned container can never freeze a seat row for minutes.</li>
  <li><strong>What if your ticketing platform runs Active-Active across two continents?</strong> A local PostgreSQL <code>UNIQUE</code> or <code>EXCLUDE</code> constraint only protects writes hitting the <em>same</em> primary database! If Tokyo and Frankfurt both accept local writes for the same concert without cross-region consensus, both regions will sell Seat B12. That is why global ticketing systems partition <strong>by event (cell-based routing, <a href="/courses/system-design/learn?lessonSlug=sysd-2-5-shard-multiregion">Lesson 2.5</a>)</strong>: every concert has exactly <em>one</em> home primary database handling its writes, while read-only seat-map caches sit at the edge worldwide.</li>
</ul>

<h3>7. How companies do this in production</h3>

<ul>
  <li><strong>Timeout guardrails in every DB transaction (tuned to your p99):</strong> Production booking services always configure three PostgreSQL timeout guards (via PgBouncer/role defaults or <code>SET LOCAL</code> inside transactions) — for example, starting values like <code>lock_timeout = &apos;300ms&apos;</code> (fail fast instead of piling up connections), <code>statement_timeout = &apos;2s&apos;</code>, and <code>idle_in_transaction_session_timeout = &apos;5s&apos;</code> (auto-kill leaked transactions if an app worker hangs or calls an external API by mistake). Treat these numbers as illustrative starting points, not universal constants — measure your real production p99 latency and adjust them so legitimate slow queries are not killed unnecessarily.</li>
  <li><strong>Zero-downtime constraint migrations (and the partitioned-table rule for <code>EXCLUDE</code>):</strong> Never run <code>ALTER TABLE seat_holds ADD CONSTRAINT ... UNIQUE (...)</code> directly on a live table with 10 million rows — PostgreSQL takes an <code>ACCESS EXCLUSIVE</code> lock that blocks every reader and writer while scanning the table! Instead, teams run <code>CREATE UNIQUE INDEX CONCURRENTLY uq_seat_active_or_confirmed ON seat_holds (event_id, seat_code) WHERE status IN (&apos;HELD&apos;, &apos;CONFIRMED&apos;);</code> (which builds the index online without blocking reads/writes). For <code>EXCLUDE USING gist</code>, note an important PostgreSQL constraint: <strong>PostgreSQL 16 and earlier do NOT support exclusion constraints on partitioned tables; PostgreSQL 17+ does, but only when the constraint includes every partition key column and compares it with <code>=</code></strong> (partitioning by <code>tenant_id</code> works; partitioning by booking time does not, because time is compared with <code>&amp;&amp;</code>). The simplest choice that works on every version is to create <code>EXCLUDE USING gist</code> on a regular (non-partitioned) table — either per-tenant/per-shard or by periodically archiving completed semesters into a separate history table so the active table&apos;s GiST index stays small. (Also worth knowing: <strong>PostgreSQL 18</strong> introduces temporal <code>PRIMARY KEY</code> / <code>UNIQUE ... WITHOUT OVERLAPS</code> using GiST for non-overlapping ranges.)</li>
  <li><strong>Concurrency chaos tests in CI before merge:</strong> Unit tests with 1 sequential request never catch race conditions. Production teams run an automated concurrency test against a real PostgreSQL container in CI that fires <code>Promise.all</code> of 50 simultaneous requests for the exact same seat, the same GA pool of 10 tickets, and overlapping LabFlow intervals — asserting <code>winners === 1</code> (or <code>totalHeld === 10</code>), <code>oversold === 0</code>, <code>overlaps === 0</code>, and <code>pg_stat_database.deadlocks === 0</code>.</li>
  <li><strong>Alerting on lock signals, not just HTTP 500:</strong> Monitor four metrics on your booking dashboard: (1) <code>pg_stat_database.deadlocks</code> (any non-zero jump means a code path forgot canonical lock ordering), (2) SQLSTATE <code>55P03</code> (<code>lock_timeout</code>) rate, (3) ratio of <code>23505</code>/<code>23P01</code> conflicts to successful holds (a sudden spike signals a stale seat-map cache or bot storm), and (4) longest active transaction age in <code>pg_stat_activity</code> (connecting directly to <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-7-4-khoa">Debugging Methodically — 7.4</a>).</li>
</ul>

<h3>8. What interviewers will ask</h3>

<ol>
  <li><strong>[Intern / Fresher] &quot;Our Express backend already checks <code>status === &apos;AVAILABLE&apos;</code> before updating, and we also put a Redis lock around the endpoint. Why do we still need a <code>UNIQUE</code> constraint in PostgreSQL?&quot;</strong>
    <ul>
      <li><em>Model answer:</em> Check-then-act across an <code>await</code> fails under concurrency, and a Redis lock is only a time-bounded lease that breaks if a worker pauses longer than TTL or if a second code path/script writes to the table without acquiring that Redis key. A Partial <code>UNIQUE</code> index (<code>WHERE status IN (&apos;HELD&apos;, &apos;CONFIRMED&apos;)</code>) lives inside PostgreSQL itself, cannot be bypassed by any route, preserves <code>EXPIRED</code>/<code>CANCELLED</code> audit rows, and guarantees 0 double-bookings as the last line of defense.</li>
      <li><em>Likely follow-up (&quot;Why?&quot;):</em> &quot;Why did you say <em>Partial</em> <code>UNIQUE</code> instead of plain <code>UNIQUE(event_id, seat_code)</code>?&quot; → Because plain <code>UNIQUE</code> blocks anyone from re-booking the seat after the first hold expires unless you delete audit rows.</li>
      <li><em>Common mistake:</em> Saying &quot;just increase the Redis lock TTL to 10 minutes&quot; — that freezes the seat for 10 minutes on crash and still does not prevent duplicate writes if a worker hangs or another endpoint bypasses Redis.</li>
    </ul>
  </li>
  <li><strong>[Junior / 1–2 years] &quot;Compare optimistic locking (<code>UPDATE ... WHERE version = $v</code>) against conditional updates (<code>UPDATE ... WHERE available &gt;= $qty</code>) for selling 10,000 General Admission concert tickets.&quot;</strong>
    <ul>
      <li><em>Model answer:</em> Under high flash-sale contention, <code>WHERE version = $v</code> causes massive false conflicts: if 100 buyers read <code>version = 42</code>, 99 fail and retry even though 9,998 tickets remain. In contrast, <code>UPDATE ... WHERE available &gt;= $qty RETURNING</code> evaluates the predicate against the latest committed value under a ~4 ms row lock, letting every buyer succeed in 1 round-trip without false retries. Splitting the GA pool into 10–20 sharded buckets plus <code>CHECK (available &gt;= 0)</code> scales throughput linearly from ~250/s to ~2,500+/s.</li>
      <li><em>Likely follow-up (&quot;Why?&quot;):</em> &quot;What happens when 5 buckets each have 1 ticket left and a buyer asks for 4 tickets?&quot; → Tail fragmentation: handle the last 5% of stock via multi-bucket split allocation (updating buckets in ascending <code>bucket_no</code> order to prevent deadlocks) or a background bucket coalescer.</li>
      <li><em>Common mistake:</em> Recommending optimistic locking everywhere because &quot;optimistic locks don&apos;t block&quot; — under high contention on a single row, optimistic locking wastes far more CPU and DB round-trips on retries than sharded conditional updates.</li>
    </ul>
  </li>
  <li><strong>[Mid / 2–3 years] &quot;When would you pick <code>FOR UPDATE</code> vs. <code>FOR UPDATE NOWAIT</code> vs. <code>FOR UPDATE SKIP LOCKED</code> in a ticketing system? What can go wrong with <code>SKIP LOCKED</code>?&quot;</strong>
    <ul>
      <li><em>Model answer:</em> Use plain <code>FOR UPDATE</code> (locking all chosen rows in one <code>WHERE seat_code = ANY($1) ORDER BY seat_code ASC FOR UPDATE</code> query without <code>LIMIT</code>/joins, plus a tuned <code>lock_timeout</code>) when a user must lock <em>specific</em> rows they chose and short waits are acceptable; use <code>NOWAIT</code> only when you want instant failure on a specific contended resource and the caller can fall back elsewhere; use <code>SKIP LOCKED</code> for Best-Available allocation where any equivalent free seat works — eliminating lock convoys so throughput scales across distinct free seats (exact speedup on real PostgreSQL depends on transaction latency, WAL I/O, and contention). Two <code>SKIP LOCKED</code> caveats: naive <code>LIMIT 2</code> can split a couple across non-adjacent seats, and near sell-out it can return 0 rows (&quot;false sold-out&quot;) while remaining seats are temporarily locked in-flight.</li>
      <li><em>Likely follow-up (&quot;Why?&quot;):</em> &quot;How do you prevent deadlocks if two buyers manually pick overlapping pairs of seats?&quot; → Lock all requested seats in one single-table statement ordered by ascending <code>seat_code</code> (without <code>LIMIT</code> or joins) and ensure every code path touching that table follows the exact same order, combined with <code>lock_timeout</code>.</li>
      <li><em>Common mistake:</em> Saying &quot;<code>NOWAIT</code> is always faster than blocking&quot; — Demo 1&apos;s simulation illustrated how <code>NOWAIT</code> on <code>ORDER BY id LIMIT 1</code> triggers a retry storm and can leave seats unsold when retries exhaust!</li>
    </ul>
  </li>
  <li><strong>[Senior / 3+ years] &quot;Design double-booking prevention for LabFlow&apos;s room and equipment booking (arbitrary time windows like 09:00–11:00). Why does <code>UNIQUE(room_id, start_at, end_at)</code> fail, and how does this scale to 50 universities?&quot;</strong>
    <ul>
      <li><em>Model answer:</em> <code>UNIQUE</code> only checks equality, so <code>[09:00, 11:00)</code> and <code>[10:00, 12:00)</code> both pass. Use PostgreSQL <code>EXCLUDE USING gist (resource_id WITH =, tstzrange(start_at, end_at, &apos;[)&apos;) WITH &amp;&amp;) WHERE (status IN (&apos;HELD&apos;, &apos;CONFIRMED&apos;))</code> with <code>btree_gist</code>: half-open <code>[)</code> allows back-to-back bookings <code>[09:00, 11:00)</code> and <code>[11:00, 13:00)</code>, partial <code>WHERE</code> allows re-booking after cancellation, and because <code>ON CONFLICT</code> cannot <code>DO UPDATE</code> on <code>EXCLUDE</code> or infer an arbiter from a column list, the app either uses <code>ON CONFLICT [ON CONSTRAINT &lt;name&gt;] DO NOTHING</code> (for non-deferrable constraints, treating <code>0</code> returned rows as an overlap) or catches SQLSTATE <code>23P01</code> and maps it to <code>409 Conflict</code>. Scaling to 50 universities (<a href="/courses/system-design/learn?lessonSlug=sysd-13-2-kien-truc">Lesson 13.2</a>): an exclusion constraint cannot span partitions split by time (PostgreSQL 16 and earlier reject it on any partitioned table; 17+ requires the partition key to be compared with <code>=</code>), so do <em>not</em> propose range partitioning by semester on that table! Partitioning by <code>tenant_id</code> is fine on 17+; on any version you can give each university/shard its own regular table (schema-per-tenant or database shard by <code>tenant_id</code>, since bookings never overlap across universities) and move finished past semesters into a separate archive table so each active GiST index stays small and in RAM. (Bonus note: PostgreSQL 18 adds temporal <code>PRIMARY KEY</code> / <code>UNIQUE ... WITHOUT OVERLAPS</code>.)</li>
      <li><em>Likely follow-up (&quot;Why?&quot;):</em> &quot;What if lab rooms require a mandatory 15-minute cleanup buffer between groups?&quot; → Store a dedicated <code>effective_slot TSTZRANGE NOT NULL</code> column kept in sync by a <code>BEFORE INSERT OR UPDATE</code> trigger (so edits to <code>start_at</code> or <code>end_at</code> automatically recalculate <code>tstzrange(start_at, end_at + interval &apos;15 minutes&apos;, &apos;[)&apos;)</code>) and attach <code>EXCLUDE USING gist</code> to <code>effective_slot</code> (avoid a <code>GENERATED</code> column on <code>timestamptz + interval</code>, because PostgreSQL marks that operator <code>STABLE</code> rather than <code>IMMUTABLE</code>).</li>
      <li><em>Common mistake:</em> Trying to solve arbitrary time overlap with an application-level <code>SELECT ... WHERE start &lt; $end AND end &gt; $start</code> inside default <code>READ COMMITTED</code> — two concurrent transactions both read 0 rows and both commit overlapping bookings!</li>
    </ul>
  </li>
</ol>

<h3>9. Run all 3 demos step by step on your machine</h3>

<p>All three demos require only <strong>Node 22.13+</strong> (built-in <code>node:sqlite</code> without flags; on Node 22.5–22.12 pass <code>--experimental-sqlite</code>) — zero external dependencies, zero open ports, works identically on macOS, Linux, and Windows:</p>

<pre><code class="language-bash"><span class="tok-comment"># Demo 1 (model simulation): Lock-throughput ceilings (Little&apos;s Law) &amp; 1,000-buyer race</span>
node chay/sysd-9-2-chong-trung/01-so-sanh-4-co-che-va-tai.mjs

<span class="tok-comment"># Demo 2 (live node:sqlite): Partial UNIQUE index, sharded Conditional UPDATE + CHECK, canonical multi-seat sort</span>
node chay/sysd-9-2-chong-trung/02-unique-va-conditional-update-sqlite.mjs

<span class="tok-comment"># Demo 3 (Part 1 in-memory simulation; Part 2 live node:sqlite): SKIP LOCKED &amp; LabFlow [start, end) Exclusion vs naive UNIQUE</span>
node chay/sysd-9-2-chong-trung/03-skip-locked-va-khoang-thoi-gian.mjs</code></pre>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Stress-test lock latency &amp; bucket scaling (Demo 1 — model simulation):</strong> Run <code>ROW_LOCK_MS=30 TARGET_WRITE_QPS=1500 GA_BUCKETS=20 RETRY_LIMIT=10 node chay/sysd-9-2-chong-trung/01-so-sanh-4-co-che-va-tai.mjs</code>. Observe how in this model doubling lock time from 15 ms to 30 ms stretches the simulated gap between <code>SKIP LOCKED</code> and blocking to <code>55.6×</code> (<code>54 ms</code> vs. <code>3,000 ms</code>), while <code>NOWAIT</code> degrades further (only <code>17/100</code> seats sold despite <code>9,917</code> retries!), and verify that <code>20</code> GA buckets keep <code>1,500 req/s</code> at <code>6.0%</code> modeled pool usage.</li>
    <li><strong>Verify bucket conservation under higher contention (Demo 2 — live <code>node:sqlite</code>):</strong> Run <code>GA_BUCKETS=10 GA_PER_BUCKET=10 GA_BUYERS=400 node chay/sysd-9-2-chong-trung/02-unique-va-conditional-update-sqlite.mjs</code>. Check that across 400 randomized buyers and 10 buckets, <code>available + held + sold = 100 / 100</code>, <code>oversold = 0</code>, and the forced <code>available = -1</code> write is blocked by the <code>CHECK</code> constraint (<code>true</code>).</li>
    <li><strong>Scale Best-Available group size (Demo 3 — Part 1 simulation, Part 2 live <code>node:sqlite</code>):</strong> Run <code>GROUP_SIZE=4 TOTAL_SEATS=60 BUYER_GROUPS=25 node chay/sysd-9-2-chong-trung/03-skip-locked-va-khoang-thoi-gian.mjs</code>. Confirm that <code>15</code> groups (<code>60</code> seats) win cleanly while the in-memory <code>SKIP LOCKED</code> model skips <code>576</code> locked row touches with <code>0</code> SQLite commit collisions and <code>0</code> double-bookings.</li>
    <li><strong>LabFlow hardware buffer design (PostgreSQL DDL — not executed on the authoring machine; test locally with Docker):</strong> Suppose LabFlow requires a <strong>15-minute cooldown/reset buffer</strong> after every <code>OSC-04</code> oscilloscope booking (so a <code>09:00–11:00</code> booking blocks others until <code>11:15</code>). Adjust the PostgreSQL <code>EXCLUDE USING gist</code> DDL from Section 5. <em>Self-check:</em> keep user-visible <code>start_at</code> and <code>end_at</code> columns separate, add an <code>effective_slot TSTZRANGE NOT NULL</code> column, attach a <strong><code>BEFORE INSERT OR UPDATE</code> trigger</strong> so that <code>effective_slot</code> is automatically recomputed as <code>tstzrange(NEW.start_at, NEW.end_at + interval &apos;15 minutes&apos;, &apos;[)&apos;)</code> whenever a booking is inserted <em>or</em> its <code>start_at</code>/<code>end_at</code> is edited (do <em>not</em> use <code>GENERATED ALWAYS AS</code> because PostgreSQL marks <code>timestamptz + interval</code> as <code>STABLE</code>, not <code>IMMUTABLE</code>), and place <code>EXCLUDE USING gist (resource_id WITH =, effective_slot WITH &amp;&amp;) WHERE (status IN (&apos;HELD&apos;, &apos;CONFIRMED&apos;))</code> on it. To verify live on real PostgreSQL 17 if you have Docker installed: run <code>docker run --rm -e POSTGRES_PASSWORD=test -p 127.0.0.1:5432:5432 postgres:17</code>, connect with <code>psql postgresql://postgres:test@localhost:5432/postgres</code>, create the table + trigger, insert <code>09:00–11:00</code>, and confirm that inserting <code>11:05–12:00</code> fails with SQLSTATE <code>23P01</code> while <code>11:15–12:00</code> succeeds (and updating the first row&apos;s <code>end_at</code> to <code>11:05</code> also triggers <code>23P01</code>!).</li>
  </ol>
  <p><strong>Done when:</strong> All three Node commands exit cleanly with <code>oversold = 0</code>, <code>so cap chong cheo = 0</code>, and <code>xung dot commit = 0</code>, and you can explain in your own words why <code>UPDATE ... WHERE available &gt;= qty</code> beats <code>WHERE version = $v</code> under flash-sale contention and why <code>[start, end)</code> half-open ranges prevent false adjacent collisions.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Partial UNIQUE index</span><span class="v">A unique index filtered by a <code>WHERE</code> clause (e.g., <code>WHERE status IN (&apos;HELD&apos;, &apos;CONFIRMED&apos;)</code>) that blocks active duplicates while preserving expired/cancelled audit rows.</span></div>
  <div class="kv"><span class="k">SELECT … FOR UPDATE SKIP LOCKED</span><span class="v">Row-locking query that skips rows currently locked by other uncommitted transactions instead of waiting, eliminating lock convoys in Best-Available allocation.</span></div>
  <div class="kv"><span class="k">Lock convoy</span><span class="v">A pile-up where concurrent transactions queue serially behind the same locked row, collapsing throughput and exhausting the DB connection pool.</span></div>
  <div class="kv"><span class="k">Conditional UPDATE</span><span class="v">Single-statement <code>UPDATE ... WHERE available &gt;= qty RETURNING</code> that atomically checks and decrements inventory without stale-version false conflicts.</span></div>
  <div class="kv"><span class="k">Canonical lock ordering</span><span class="v">Locking multi-row targets in one single-table <code>ORDER BY seat_code ASC FOR UPDATE</code> query (without <code>LIMIT</code>/joins) so circular waits cannot form if every code path obeys the rule.</span></div>
  <div class="kv"><span class="k">Exclusion constraint (EXCLUDE USING gist)</span><span class="v">PostgreSQL index-backed constraint guaranteeing no two active rows satisfy conflicting operators simultaneously (such as same resource <code>=</code> and overlapping time range <code>&amp;&amp;</code>).</span></div>
  <div class="kv"><span class="k">Half-open interval [start, end)</span><span class="v">Time range including <code>start</code> and excluding <code>end</code>, allowing back-to-back bookings like <code>[09:00, 11:00)</code> and <code>[11:00, 13:00)</code> without boundary overlap.</span></div>
  <div class="kv"><span class="k">SQLSTATE 23505 / 23P01 / 55P03</span><span class="v">PostgreSQL error codes for unique violation (<code>23505</code>), exclusion violation (<code>23P01</code>), and lock-not-available / lock timeout (<code>55P03</code>) — all mapped to retryable/409 responses, not 500.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Never trust app-layer checks or Redis locks alone for correctness:</strong> Redis locks are time-bounded leases for efficiency; database constraints (Partial <code>UNIQUE</code>, <code>CHECK</code>, <code>EXCLUDE</code>) are the unbypassable last line of defense.</li>
  <li><strong>Keep lock duration pure SQL:</strong> Under Little&apos;s Law (<code>1,000 / W_ms</code>), calling a slow 250 ms external payment API inside a row-locked transaction caps one hot row at <code>4.0 writes/sec</code> — always commit the hold first, then call the payment gateway.</li>
  <li><strong>Match the database weapon to the inventory model:</strong> Partial <code>UNIQUE</code> (plus matching <code>ON CONFLICT ... WHERE</code> or catching <code>23505</code>) for manual numbered seats, <code>FOR UPDATE SKIP LOCKED</code> for Best-Available seats and hold-expiration sweepers (eliminating lock convoys — real PG speedups depend on your workload), sharded Conditional <code>UPDATE ... WHERE available &gt;= qty</code> for GA pools (beating optimistic <code>version</code> checks under contention), and <code>EXCLUDE USING gist</code> for continuous time intervals.</li>
  <li><strong>Prevent deadlocks by design, not by blind retries:</strong> Lock multi-seat picks in one single-table <code>WHERE seat_code = ANY($1) ORDER BY seat_code ASC FOR UPDATE</code> statement (no <code>LIMIT</code>/joins) across every code path, configure p99-tuned <code>lock_timeout</code> and <code>idle_in_transaction_session_timeout</code> guards, and roll back the entire bundle if any seat fails.</li>
  <li><strong><code>UNIQUE(room_id, start, end)</code> never stops overlapping schedules:</strong> For LabFlow rooms and equipment, enforce half-open <code>tstzrange(start_at, end_at, &apos;[)&apos;)</code> with <code>EXCLUDE USING gist ... WHERE (status IN (&apos;HELD&apos;, &apos;CONFIRMED&apos;))</code> on a regular table (partitioned tables need PG 17+ and a partition key compared with <code>=</code>), and handle overlaps via <code>ON CONFLICT [ON CONSTRAINT &lt;name&gt;] DO NOTHING</code> (non-deferrable, <code>0</code> rows = overlap) or by catching <code>23P01 → 409</code> (<code>ON CONFLICT</code> cannot <code>DO UPDATE</code> or infer an arbiter from a column list on <code>EXCLUDE</code>).</li>
  <li><strong>Always pair DB concurrency control with admission control:</strong> Even the sharpest SQL cannot survive unbounded opening-minute floods alone — in <a href="/courses/system-design/learn?lessonSlug=sysd-9-3-hang-cho">Lesson 9.3</a> we build virtual waiting rooms in front of this core.</li>
</ul>

<a class="link-card" href="https://www.postgresql.org/docs/current/explicit-locking.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Documentation — Explicit Locking</span><span class="lc-sub">Official reference on row-level locks, FOR UPDATE, NOWAIT, SKIP LOCKED, deadlock detection, and lock_timeout.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Current Documentation (Constraints, Range Types &amp; btree_gist)</span><span class="lc-sub">Official manual covering Partial Unique Indexes, CHECK constraints, tstzrange half-open ranges, and EXCLUDE USING gist.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders&apos; Library — Timeouts, Retries, and Backoff with Jitter</span><span class="lc-sub">Production engineering guidance on preventing retry storms when lock conflicts or lock_timeout errors occur under load.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js API Documentation (node:sqlite)</span><span class="lc-sub">Official reference for Node&apos;s built-in DatabaseSync API used to run all local SQLite constraint and transaction demos.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 9 · Bài 9.2 · Case study: đặt vé chống double-booking</span>
<h2>Chống bán trùng tận gốc trong CSDL: ràng buộc UNIQUE, SKIP LOCKED, UPDATE có điều kiện và Exclusion constraint cho khoảng thời gian</h2>
<p class="lead">Ở <a href="/courses/system-design/learn?lessonSlug=sysd-9-1-bai-toan">Bài 9.1</a> bạn đã nắm vật lý của một cú sốc mở bán vé (<em>flash-sale spike</em>): tải vọt hơn 3.000 lần trong phút mở cổng, hai mô hình tồn kho khác hẳn nhau (ghế có số vs vé không số) và cơ chế giữ chỗ có hạn (<em>timed hold</em>). Giờ chúng ta bước thẳng vào <strong>lõi ghi tồn kho</strong> để giải bài toán khó nhất của mọi hệ đặt chỗ: khi 800 đến 1.500 yêu cầu ghi dội vào PostgreSQL mỗi giây tranh cùng một ghế, cùng hạng vé đứng hay cùng phòng lab, làm sao bảo đảm <strong>tuyệt đối 0 ca bán trùng (double-booking)</strong> mà không làm nghẽn cứng pool kết nối vì đoàn tàu chờ khoá (<em>lock convoy</em>)? Trong bài này bạn sẽ lập mô hình và mô phỏng thông lượng của cả bốn vũ khí đồng thời trong CSDL — <strong>ràng buộc <code>UNIQUE</code> bán phần (Partial <code>UNIQUE</code>)</strong>, <strong><code>SELECT ... FOR UPDATE SKIP LOCKED</code></strong>, <strong>cập nhật có điều kiện nguyên tử <code>UPDATE ... WHERE available &gt;= qty</code></strong> trên các ngăn chia tải (<em>sharded buckets</em>), và <strong>ràng buộc loại trừ (Exclusion constraint — <code>EXCLUDE USING gist</code>)</strong> cho khoảng thời gian liên tục — đồng thời kiểm chứng trực tiếp các bất biến ràng buộc và giao dịch SQL cốt lõi trên <code>node:sqlite</code>.</p>

<div class="callout ok"><p>↪ Đã học ở các khoá trước (bài này không dạy lại — mở đúng bài nền khi cần ôn):</p><ul><li><a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-5-4-backend">Operating Systems for Developers — 5.4: Chính các lỗi đó trong code backend</a>: vì sao kiểu đọc-kiểm-ghi gây lỗi tranh chấp ngay cả trong Node.js một luồng, cú pháp <code>SELECT ... FOR UPDATE</code> cơ bản trên một ghế đơn, và bẫy hết hạn khoá thuê (<em>lease</em>) trên Redis.</li><li><a href="/courses/postgresql/learn?lessonSlug=postgresql-11-4-khoa-deadlock">PostgreSQL — 11.4: Khoá dòng, lost update và deadlock</a>: nền tảng khoá cấp dòng, lỗi ghi đè mất dữ liệu (<em>lost update</em>) trên số dư, cơ chế deadlock cơ bản và dùng <code>SKIP LOCKED</code> làm hàng đợi job.</li><li><a href="/courses/api-design/learn?lessonSlug=api-12-2-xay-dung">API &amp; System Design — 12.3: Dựng trên PostgreSQL</a>: nối một pool kết nối, bọc transaction và giữ bất biến ngay ở tầng CSDL cho API.</li></ul><p>Dựa trên ba nền tảng đó, bài này đi thẳng vào <strong>kiến trúc chống bán trùng ở quy mô hệ thống thật</strong>: tính trần thông lượng khoá dòng theo Định luật Little, Partial <code>UNIQUE</code> kèm <code>ON CONFLICT</code> giữ trọn lịch sử kiểm toán, phân bổ ghế <em>Best-Available</em> nhiều ghế bằng <code>SKIP LOCKED</code> cùng job quét hết hạn, cập nhật có điều kiện chia bucket so với khoá lạc quan theo <code>version</code>, và ràng buộc loại trừ cho khoảng thời gian đặt phòng LabFlow.</p></div>

<p>Toàn bộ bài này bảo vệ <strong>Tầng 3 (Lõi tồn kho &amp; giữ chỗ)</strong> từ <a href="/courses/system-design/learn?lessonSlug=sysd-9-1-bai-toan">Bài 9.1</a>. Kế tiếp, <a href="/courses/system-design/learn?lessonSlug=sysd-9-3-hang-cho">Bài 9.3</a> dựng phòng chờ ảo và chốt chặn bot đứng trước lõi này, <a href="/courses/system-design/learn?lessonSlug=sysd-9-4-thanh-toan-giu-cho">Bài 9.4</a> nối lõi này với cổng thanh toán ngoài qua luồng Giữ chỗ → Thanh toán → Xác nhận kèm hoàn tiền tự động khi webhook về trễ, và <a href="/courses/system-design/learn?lessonSlug=sysd-9-5-lab">Bài 9.5</a> gom cả chương thành bài thực hành tổng hợp.</p>

<h3>1. Con số trước, sơ đồ sau: vì sao chọn sai cơ chế khoá làm sập cả hệ thống trước khi CPU kịp nóng</h3>

<p>Lỗi kinh điển của lập trình viên mới là coi mọi bài toán chống bán trùng đều giống nhau: &quot;cứ bọc transaction hoặc khoá lại là xong&quot;. Trong hệ thống thật, <strong>tính đúng</strong> (không bán trùng) mới chỉ là một nửa yêu cầu — nửa còn lại là <strong>thông lượng đồng thời (concurrency throughput — số lượt ghi thành công mỗi giây khi nhiều người cùng bấm)</strong>. Hai cách viết đều cho ra 0 ca bán trùng, nhưng tốc độ giải phóng làn mua có thể chênh nhau <strong>hàng chục lần (<code>38,5×</code> trong mô phỏng Demo 1)</strong>!</p>

<p><strong>Năm liên tưởng đời thường để phân biệt ngay bốn cơ chế:</strong></p>
<ul>
  <li><strong>Partial <code>UNIQUE</code> constraint (ràng buộc duy nhất bán phần) = Nhân viên soát vé đứng ngay cửa ghế B12:</strong> Dù hai nhân viên bán vé ở quầy ngoài lỡ in nhầm hai tờ phiếu cho cùng ghế B12, người soát vé ở cửa vật lý chỉ cho <em>duy nhất một</em> vé còn hiệu lực ngồi vào ghế đó. Khi khách trước huỷ vé hoặc hết hạn giữ, ghế lại mở cho người kế tiếp.</li>
  <li><strong><code>SELECT ... FOR UPDATE</code> (khoá chặn — blocking) = Xếp một hàng dọc duy nhất trước Tủ đồ số 1:</strong> Mọi khách vào siêu thị đều đòi kiểm tra Tủ số 1 trước. Trong lúc khách A mất 15 ms mở Tủ số 1, toàn bộ khách B đến Z đứng chôn chân sau lưng A — mặc dù Tủ số 2 đến số 100 ngay bên cạnh đang trống trơn!</li>
  <li><strong><code>SELECT ... FOR UPDATE SKIP LOCKED</code> (khoá bỏ qua dòng đang bị giữ) = Thấy tủ có tay người khác đang mở thì bước sang lấy tủ trống kế bên:</strong> Khách B thấy khách A đang giữ Tủ số 1 liền bước thẳng sang Tủ số 2 trong 0 ms, không ai đứng chờ ai.</li>
  <li><strong>Conditional <code>UPDATE ... WHERE available &gt;= qty</code> (cập nhật có điều kiện) = Xé vé trên xấp vé trong một nhịp tay:</strong> Bạn không đếm xấp vé, đi pha cà phê rồi quay lại xé. Trong đúng một động tác không thể chen ngang, bạn vừa kiểm &quot;còn đủ 3 vé không?&quot; vừa xé luôn 3 tờ — và nếu chia xấp vé thành 10 cọc đặt ở 10 quầy (<em>sharded buckets — chia ngăn tồn kho</em>), 10 nhân viên xé vé song song cùng lúc.</li>
  <li><strong>Exclusion constraint (<code>EXCLUDE USING gist</code> — ràng buộc loại trừ) = Dán một dải băng dính từ 09:00 đến 11:00 lên bảng lịch phòng:</strong> Hai chuỗi chữ &quot;09:00–11:00&quot; và &quot;10:00–12:00&quot; khác hẳn nhau (nên <code>UNIQUE</code> thường không bắt được), nhưng trên bảng lịch hai dải băng dính chồng lên nhau từ 10:00 đến 11:00. Ràng buộc loại trừ ép đúng quy tắc &quot;cấm dán chồng băng dính&quot; ngay trong chỉ mục CSDL.</li>
</ul>

<div class="note-ct"><p><strong>Sự cố thật trên chính <code>cuongthai.com</code> (19–20/08/2026 — phát hành ứng dụng desktop):</strong> Khi nhiều phiên làm việc cùng bấm phát hành gần nhau, số phiên bản tăng vọt <strong>11 lần trong 4,5 giờ</strong>, vài phiên bản tăng xong không bao giờ được công bố, và một phiên bản bị dựng <strong>hai lượt chồng lên đúng cùng một bản phát hành</strong>. Lý do? Tuỳ chọn <code>concurrency:</code> của GitHub Actions chỉ <strong>xếp hàng (serialize)</strong> lượt chạy sau chờ lượt chạy trước, chứ <em>không chặn</em> việc dựng trùng! Cách sửa thật của <code>cuongthai.com</code> dùng hai lớp: một script kiểm tra trước cộng thêm <strong>chốt chặn cứng thứ hai ngay tầng phát hành cuối cùng</strong> từ chối dựng đè bản đã công bố. Đó cũng chính là nguyên tắc sống còn của bài học này: <strong>xếp hàng hay khoá ở tầng ngoài không bao giờ thay thế được chốt bất biến duy nhất ở tầng dữ liệu cuối.</strong></p></div>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Ghế có số khách tự chọn trên sơ đồ (vd <code>VIP-B12</code>)</div><div class="lz-nsub">Dùng <strong>Partial <code>UNIQUE</code> index</strong> (<code>WHERE status IN (&apos;HELD&apos;, &apos;CONFIRMED&apos;)</code>) + <code>UPDATE ... WHERE status = &apos;AVAILABLE&apos;</code>. Dịch mã lỗi PostgreSQL <code>23505</code> thành <code>HTTP 409 Conflict</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Ghế có số hệ thống tự gán (&quot;Best-Available&quot; khu B)</div><div class="lz-nsub">Dùng <strong><code>SELECT ... FOR UPDATE SKIP LOCKED</code></strong> để các khách cùng bấm bước qua dòng đang bị giữ khoá và lấy ngay các ghế trống khác nhau song song, 0 ms chờ khoá.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Vé không số dạng bể đếm (vd 10.000 vé đứng <code>GA-PIT</code>)</div><div class="lz-nsub">Dùng <strong>Conditional <code>UPDATE ... WHERE available &gt;= qty RETURNING</code></strong> trên <code>K</code> ngăn chia tải (<em>sharded buckets</em>) + <code>CHECK (available &gt;= 0)</code> để 10–20 dòng gánh tải ghi song song.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Đặt lịch theo khoảng thời gian liên tục (LabFlow <code>Room-A302</code>, <code>OSC-04</code>, khách sạn)</div><div class="lz-nsub">Dùng <strong>Exclusion constraint (<code>EXCLUDE USING gist</code>)</strong> của PostgreSQL trên khoảng nửa mở <code>tstzrange(start_at, end_at, &apos;[)&apos;)</code> kèm <code>WHERE (status IN (&apos;HELD&apos;, &apos;CONFIRMED&apos;))</code> để mọi lịch chồng giờ đều bị chặn tận gốc.</div></div></div>
</div>

<p>Giờ hãy đặt con số lên bàn trước khi viết SQL. Theo <strong>Định luật Little</strong> (<code>L = λ × W</code>, đã học ở <a href="/courses/system-design/learn?lessonSlug=sysd-1-2-nut-that">Bài 1.2</a>), hãy hình dung mỗi dòng đang bị khoá ghi như một <em>làn thu ngân</em> duy nhất: vì 1 giây có <code>1.000 ms</code>, nếu mỗi giao dịch giữ khoá dòng mất <code>W_ms</code> mili-giây thì tối đa chỉ có <strong><code>1.000 / W_ms</code> giao dịch/giây</strong> đi qua được dòng đó. Chỉ cần tốc độ yêu cầu ghi <code>λ</code> vượt trần đó, hàng chờ khoá phình ra vô hạn cho đến khi toàn bộ kết nối trong pool PostgreSQL đứng im chờ nhau. Demo 1 (<code>chay/sysd-9-2-chong-trung/01-so-sanh-4-co-che-va-tai.mjs</code>) là một <strong>mô phỏng theo mô hình sự kiện rời rạc</strong> (không phải benchmark đo trên PostgreSQL thật) tính trần lý thuyết cho 5 cách thiết kế (Phần A) và mô phỏng cuộc đua của 1.000 người mua cùng bấm giành 100 ghế Best-Available theo 3 chiến lược <code>FOR UPDATE</code> chặn, <code>NOWAIT</code> và <code>SKIP LOCKED</code> (Phần B):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-9-2-chong-trung/01-so-sanh-4-co-che-va-tai.mjs (trích: tính trần khoá &amp; đua SKIP LOCKED)</span>
const maxPerRow = 1000 / m.wMs;
const maxSystem = maxPerRow * m.lanes;
const L = (TARGET_WRITE_QPS * m.wMs) / 1000;

<span class="tok-comment">// Best-Available SKIP LOCKED: bước qua ghế đang bị giao dịch chưa commit giữ khoá</span>
for (let i = 0; i &lt; seats.length; i++) {
  if (seats[i].takenAt &lt;= req.arriveMs) continue;     <span class="tok-comment">// đã commit bán xong -&gt; index loại ngay</span>
  if (seats[i].lockedUntil &gt; req.arriveMs) continue;  <span class="tok-comment">// đang bị tx khác khoá -&gt; SKIP LOCKED bước qua</span>
  picked = i;
  break;
}</code></pre>

<p>Output mô phỏng theo mô hình chạy trên máy soạn (macOS arm64, Node v26.8.1 — toàn bộ tham số thời gian và tốc độ ở Phần A và Phần B là giả định mô hình hoá chứ không phải số đo từ máy chủ PostgreSQL thật; trên PostgreSQL production con số thực tế sẽ khác tuỳ ổ đĩa, độ trễ ghi WAL fsync và chiều sâu chỉ mục, và bạn có thể tự đổi mọi tham số qua biến môi trường ở mục Thực hành):</p>

<div class="out">=== PHAN A: TRAN THONG LUONG KHOA DONG &amp; DINH LUAT LITTLE (L = lambda * W) ===
Gia dinh: tx thuan DB = 15 ms | UPDATE 1 lenh = 4 ms | goi API trong tx = 250 ms | tai ghi = 800 req/s | PG pool = 100
Co che / Cach viet                           | W giu khoa | Tran/1 dong | Tran tong he | Ket noi (Little) | Trang thai o tai muc tieu
---------------------------------------------+------------+-------------+--------------+------------------+-------------------------------
FOR UPDATE + goi cong thanh toan trong tx    |     250 ms |       4.0/s |          4/s | TRAN POOL (100/100) | NGHEN KHOA (200.0x vuot tran!)
FOR UPDATE 1 dong nong (khong goi ngoai)     |      15 ms |      66.7/s |         67/s | TRAN POOL (100/100) | NGHEN KHOA (12.0x vuot tran!)
UPDATE ... WHERE available &gt;= q (1 dong GA)  |       4 ms |     250.0/s |        250/s | TRAN POOL (100/100) | NGHEN KHOA (3.2x vuot tran!)
UPDATE ... WHERE available &gt;= q (10 bucket)  |       4 ms |     250.0/s |      2,500/s |        3.2 / 100 | ON DINH (3.2% pool)
FOR UPDATE SKIP LOCKED (100 ghe trong)       |      15 ms |      66.7/s |      6,667/s |       12.0 / 100 | ON DINH (12.0% pool)

=== PHAN B: MO PHONG DUA GIU GHE BEST-AVAILABLE (1,000 NGUOI CUNG BAM VAO 100 GHE) ===
Gia dinh: 1000 nguoi den trong 200 ms dau | 100 ghe trong | tx = 15 ms | gioi han thu lai NOWAIT = 5
Chien luoc                   | Ban duoc | Loi/Retry | Cho khoa TB | Cho toi da |  p99 tre | Thoi gian het ghe
-----------------------------+----------+-----------+-------------+------------+----------+------------------
1. FOR UPDATE (blocking)     |  100/100 |         0 |   1322.5 ms |   1,476 ms | 1,477 ms |          1,500 ms
2. FOR UPDATE NOWAIT + retry |   23/100 |     4,927 |      0.0 ms |       0 ms |   138 ms |            350 ms
3. FOR UPDATE SKIP LOCKED    |  100/100 |         0 |      0.0 ms |       0 ms |    15 ms |             39 ms
=&gt; SKIP LOCKED rut thoi gian ban het 100 ghe tu 1,500 ms xuong 39 ms (nhanh hon 38.5x), 0 ms cho khoa, 0 loi retry.
=&gt; NOWAIT tranh treo ket noi nhung gay 4,927 lan bi tu choi khoa (55P03) va 977 nguoi het luot thu lai (bo cuoc du van con 77 ghe!).</div>

<div class="callout warn"><p><strong>Cách đọc bảng số liệu &amp; bốn bài học kiến trúc từ mô hình Demo 1:</strong></p>
<p><strong>Giải thích nhanh các con số cho người mới:</strong> Mỗi dòng dữ liệu độc lập tương đương một <em>làn</em> xử lý song song. Một dòng mất <code>4 ms</code> cho mỗi lệnh <code>UPDATE</code> chỉ chịu được tối đa <code>1.000 / 4 = 250 lượt/giây</code>; khi tách tồn kho thành <code>10</code> dòng bucket riêng biệt, bạn mở ra <code>10</code> làn song song nên trần nhân lên <code>10×</code> thành <code>2.500/s</code>. Tương tự, con số <code>6.667/s</code> của <code>SKIP LOCKED</code> (<code>66,7/s × 100</code>) dựa trên giả định có <code>100</code> ghế trống làm <code>100</code> làn độc lập (bị chặn trên bởi đúng <code>100</code> kết nối trong pool). Cuối cùng, vì sao dòng <code>15 ms</code> một dòng nóng có <code>L = λ × W = 800 × 0,015 = 12</code> nhưng cột kết nối lại ghi <code>TRAN POOL (100/100)</code>? Vì công thức <code>L = 12</code> chỉ đúng khi tải còn <em>dưới</em> trần; ở đây tốc độ đến <code>λ = 800/s</code> vượt trần một dòng <code>66,7/s</code> tới <code>12×</code>, nên hàng chờ khoá phình ra mãi cho tới khi toàn bộ <code>100/100</code> kết nối pool bị kẹt cứng!</p>
<ol>
  <li><strong>Lỡ gọi API ngoài (250 ms) bên trong giao dịch giữ khoá dòng là tự bóp cổ dòng nóng xuống <code>4,0 giao dịch/giây</code>:</strong> Theo mô hình này, chỉ cần gọi cổng thanh toán bên trong <code>BEGIN ... FOR UPDATE ... COMMIT</code> là tải <code>800 req/s</code> đã vượt trần tới <strong><code>200×</code></strong> và làm nghẽn cứng 100/100 kết nối. Mọi giao dịch giữ khoá phải là <strong>thuần SQL</strong>; chỉ gọi VNPay/MoMo/Stripe <em>sau khi</em> đã <code>COMMIT</code> xong bước giữ chỗ (Bài 9.4).</li>
  <li><strong>Ngay cả lệnh <code>UPDATE</code> nhanh 4 ms trên 1 dòng duy nhất vẫn đụng trần ở <code>250 ghi/giây</code>:</strong> Ở mức <code>800 req/s</code>, 1 dòng đếm GA vượt trần 1 làn tới <code>3,2×</code> và làm đầy 100 kết nối pool. Chia bộ đếm đó thành <code>10</code> ngăn (<em>sharded buckets</em>) mở ra 10 làn song song (trần <code>2.500 ghi/giây</code>) và kéo mức dùng pool trong mô hình xuống còn <strong><code>3,2%</code></strong> (<code>3,2 / 100</code> kết nối).</li>
  <li><strong><code>FOR UPDATE</code> chặn biến 100 ghế trống thành một đoàn tàu chờ khoá (<em>lock convoy</em>):</strong> Trong mô phỏng Phần B, cả 1.000 người cùng nhắm vào ghế #1 trước, làm thời gian chờ khoá trung bình vọt lên <code>1.322,5 ms</code> (p99 <code>1.477 ms</code>) và mất <code>1.500 ms</code> mới bán xong 100 ghế. Thêm <code>SKIP LOCKED</code> xoá sổ đoàn tàu chờ: <strong><code>0,0 ms</code> chờ khoá, p99 <code>15 ms</code>, bán hết 100 ghế trong <code>39 ms</code> (nhanh hơn <code>38,5×</code> trong mô phỏng này; con số thực trên PostgreSQL sẽ khác tuỳ phần cứng và WAL I/O)</strong>.</li>
  <li><strong><code>NOWAIT</code> đi với <code>ORDER BY id LIMIT 1</code> tạo cơn bão thử lại (<em>retry storm</em>) và làm Ế VÉ:</strong> Vì lần thử lại nào cũng đâm đầu vào đúng dòng đầu bảng đang bị khoá, <code>NOWAIT</code> bắn ra <strong><code>4.927</code> lỗi từ chối khoá (mã SQLSTATE <code>55P03</code>)</strong> trong mô phỏng khiến <code>977</code> người mua hết 5 lượt thử lại phải bỏ cuộc — chỉ bán được <strong><code>23/100</code> ghế</strong> trong khi <code>77</code> ghế vẫn còn trống!</li>
</ol></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — dùng khoá phân tán Redis (<code>SET key token NX PX 5000</code>) để thay cho ràng buộc CSDL.</strong> Như bạn đã biết ở <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-5-4-backend">OS 5.4</a> (và sẽ học sâu ở góc nhìn hệ phân tán tại <a href="/courses/distributed-systems/learn?lessonSlug=dist-7-1-khoa-phan-tan">Hệ thống phân tán — 7.1</a>), khoá Redis chỉ là một <strong>hợp đồng thuê có thời hạn (lease)</strong>. Nếu worker Node.js A lấy khoá Redis cho ghế B12 rồi bị khựng 6 giây vì dọn rác bộ nhớ (GC pause) hoặc bị container bóp CPU, khoá Redis hết hạn, worker B lấy khoá và đặt xong ghế B12, rồi worker A tỉnh dậy ghi tiếp ghế B12. Không có ràng buộc <code>UNIQUE</code>/<code>EXCLUDE</code> hay <code>UPDATE</code> có điều kiện trong CSDL thì ghế B12 vừa bị bán hai lần. <strong>Nguyên tắc:</strong> khoá Redis dùng để tăng <em>hiệu quả</em> (tránh làm trùng việc nặng); còn <em>tính đúng</em> của tồn kho và tiền bạc luôn phải do PostgreSQL ép.</p></div>

<h3>2. UNIQUE constraint là tuyến phòng thủ cuối: Partial Unique Index, mã lỗi 23505 và giữ trọn lịch sử kiểm toán</h3>

<p>Vì sao kỹ sư nhiều năm kinh nghiệm luôn gọi ràng buộc <code>UNIQUE</code> của CSDL là <strong>tuyến phòng thủ cuối (last line of defense)</strong>? Bởi vì mã nguồn thay đổi mỗi tuần. Hôm nay endpoint thanh toán chính của bạn có thể kiểm tra cache và lấy khoá rất cẩn thận. Tháng sau một bạn mới thêm endpoint &quot;tặng vé VIP cho khách mời&quot;, app di động gửi lại request bị rớt mạng, hoặc một script đồng bộ vé đối tác chạy nền — và quên mất bước khoá ở tầng app. Một ràng buộc nằm ngay trong PostgreSQL thì <strong>không tuyến API nào, không microservice nào và không câu SQL sửa tay nào có thể đi vòng qua được</strong>.</p>

<p>Tuy nhiên, đặt một ràng buộc <code>UNIQUE(event_id, seat_code)</code> <strong>kiểu thông thường</strong> lên bảng <code>seat_holds</code> lại cài sẵn một con bug chết người trên production:</p>
<ul>
  <li>Lúc 10:00, Minh giữ chỗ ghế <code>VIP-B12</code> (<code>status = &apos;HELD&apos;</code>).</li>
  <li>Lúc 10:10, Minh không thanh toán nên bộ quét hết hạn (<em>sweeper</em>) đổi dòng đó sang <code>status = &apos;EXPIRED&apos;</code> (giữ lại dòng để kiểm toán và phân tích gian lận, như đã học ở <a href="/courses/system-design/learn?lessonSlug=sysd-8-4-kiem-toan">Bài 8.4</a>).</li>
  <li>Lúc 10:11, Trang bấm giữ ghế <code>VIP-B12</code> — và ràng buộc <code>UNIQUE(event_id, seat_code)</code> thông thường sẽ <strong>chặn Trang vĩnh viễn</strong> chỉ vì dòng <code>EXPIRED</code> của Minh vẫn còn nằm đó!</li>
</ul>

<p>Lời giải chuẩn production trong PostgreSQL (xem thêm nền ràng buộc cột/bảng ở <a href="/courses/postgresql/learn?lessonSlug=postgresql-3-3-rang-buoc-cot">PostgreSQL — 3.3</a>) là <strong>Partial Unique Index (chỉ mục duy nhất bán phần)</strong> — chỉ đánh chỉ mục duy nhất cho các dòng đang giữ hoặc đã bán bằng mệnh đề <code>WHERE</code>:</p>

<pre><code class="language-sql"><span class="tok-comment">-- Đoạn DDL PostgreSQL minh hoạ (không chạy trực tiếp trong bài — máy soạn không chạy PG daemon;</span>
<span class="tok-comment">-- hành vi Partial UNIQUE index tương đương 100% đã chạy thật trên node:sqlite ở Demo 2 bên dưới)</span>
CREATE TABLE seat_holds (
  hold_id     UUID PRIMARY KEY,
  event_id    BIGINT NOT NULL,
  seat_code   TEXT NOT NULL,
  user_id     BIGINT NOT NULL,
  status      TEXT NOT NULL CHECK (status IN (&apos;HELD&apos;, &apos;CONFIRMED&apos;, &apos;EXPIRED&apos;, &apos;CANCELLED&apos;)),
  expires_at  TIMESTAMPTZ NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

<span class="tok-comment">-- Tại mọi thời điểm, mỗi (event_id, seat_code) chỉ có TỐI ĐA 1 dòng HELD hoặc CONFIRMED.</span>
<span class="tok-comment">-- Không giới hạn số dòng EXPIRED/CANCELLED nằm lại bảng để phục vụ kiểm toán!</span>
CREATE UNIQUE INDEX uq_seat_active_or_confirmed
  ON seat_holds (event_id, seat_code)
  WHERE status IN (&apos;HELD&apos;, &apos;CONFIRMED&apos;);</code></pre>

<p><strong>Giữ ghế khách tự chọn bằng <code>INSERT ... ON CONFLICT</code> và hai lưu ý với Partial Index:</strong> Cho luồng khách bấm chọn đích danh một ghế, PostgreSQL cho bạn hai cách sạch sẽ: (a) chạy <code>INSERT</code> thường rồi bắt mã lỗi <code>23505</code>, hoặc (b) dùng <code>INSERT ... ON CONFLICT ... DO NOTHING RETURNING hold_id</code> rồi coi việc trả về 0 dòng là xung đột. Hãy nhớ hai chi tiết rất dễ vấp khi dùng Partial Unique Index: (1) câu <code>ON CONFLICT</code> <strong>bắt buộc lặp lại y hệt mệnh đề <code>WHERE</code> của chỉ mục</strong> (<code>WHERE status IN (&apos;HELD&apos;, &apos;CONFIRMED&apos;)</code>), nếu thiếu PostgreSQL sẽ báo lỗi không khớp chỉ mục; (2) <strong>người dùng Prisma</strong> không thể khai báo Partial Unique Index bằng cú pháp <code>schema.prisma</code> thông thường — cần viết thẳng câu SQL <code>CREATE UNIQUE INDEX ... WHERE ...</code> vào file migration tay (vd <code>npx prisma migrate dev --create-only</code>).</p>

<pre><code class="language-sql"><span class="tok-comment">-- Đoạn SQL PostgreSQL minh hoạ giữ ghế chọn tay bằng ON CONFLICT trên Partial Unique Index</span>
<span class="tok-comment">-- Lưu ý mệnh đề WHERE PHẢI trùng khớp hoàn toàn với chỉ mục uq_seat_active_or_confirmed!</span>
INSERT INTO seat_holds (hold_id, event_id, seat_code, user_id, status, expires_at)
VALUES ($1, $2, $3, $4, &apos;HELD&apos;, now() + interval &apos;9 minutes&apos;)
ON CONFLICT (event_id, seat_code) WHERE status IN (&apos;HELD&apos;, &apos;CONFIRMED&apos;)
DO NOTHING
RETURNING hold_id;</code></pre>

<p><strong>Cách bắt mã lỗi ràng buộc và khoá sạch sẽ trong Node.js (<code>pg</code> / Prisma):</strong> Khi hai yêu cầu cùng đua chạy <code>INSERT INTO seat_holds</code> cho ghế <code>VIP-B12</code> (không dùng <code>ON CONFLICT DO NOTHING</code>), PostgreSQL không sập hay hỏng dữ liệu — người thắng commit xong, còn người thua nhận mã SQLSTATE <strong><code>23505</code> (<code>unique_violation</code> — vi phạm duy nhất)</strong> (trên Prisma trả về mã <strong><code>P2002</code></strong>; xem <a href="/courses/prisma-orm/learn?lessonSlug=pr-7-3-khoa">Prisma ORM — 7.3</a>). Chính khối <code>catch</code> đó cũng dịch luôn lỗi vi phạm Exclusion (<code>23P01</code>, Mục 5) và hết giờ chờ khoá (<code>55P03</code>, Mục 3) sang <code>HTTP 409 Conflict</code> / <code>503</code> thay vì để văng <code>HTTP 500</code> làm nổ còi báo động trực sự cố:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Mẫu dịch mã lỗi pg (SQLSTATE) và Prisma (P2002) trong Express / Node.js</span>
try {
  const hold = await createSeatOrLabHold(req.body);
  return res.status(201).json(hold);
} catch (err) {
  if (err.code === &apos;23505&apos; || err.code === &apos;P2002&apos;) {
    return res.status(409).json({ error: &apos;Seat already held or sold — please pick another&apos; });
  }
  if (err.code === &apos;23P01&apos;) {
    return res.status(409).json({ error: &apos;Time slot overlaps an existing booking&apos; });
  }
  if (err.code === &apos;55P03&apos;) {
    return res.status(503).json({ error: &apos;High contention — please retry in a moment&apos; });
  }
  throw err;
}</code></pre>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Lớp 1 · Client &amp; Idempotency-Key</span><span class="lz-v">Ngăn <em>chính một người</em> bấm đúp hoặc retry khi mạng chập chờn tự tạo ra hai lượt giữ chỗ (Bài 8.3).</span></div>
  <div class="lz-layer"><span class="lz-k">Lớp 2 · Phòng chờ ảo &amp; Rate Limit</span><span class="lz-v">Phòng chờ ảo (<em>virtual waiting room</em>) giữ lượng khách vượt ngưỡng ở một hàng đợi ngoài biên rồi thả từng đợt nhỏ vào thanh toán, giới hạn tổng tốc độ ghi để pool kết nối PostgreSQL không bị tràn (sẽ học kỹ ở <a href="/courses/system-design/learn?lessonSlug=sysd-9-3-hang-cho">Bài 9.3</a>).</span></div>
  <div class="lz-layer"><span class="lz-k">Lớp 3 · SQL đồng thời thông minh</span><span class="lz-v"><code>SKIP LOCKED</code> (Best-Available), <code>UPDATE</code> có điều kiện chia bucket (GA) và sắp xếp <code>seat_code</code> chuẩn (chống deadlock đặt nhóm) giữ thông lượng cao và thời gian chờ khoá gần bằng 0.</span></div>
  <div class="lz-layer"><span class="lz-k">Lớp 4 · Ràng buộc CSDL (Tuyến cuối)</span><span class="lz-v">Partial <code>UNIQUE</code>, <code>CHECK (available &gt;= 0)</code> và <code>EXCLUDE USING gist</code> bảo đảm <strong>0 bán trùng</strong> ngay cả khi Lớp 1–3 có bug, cache cũ hay khoá Redis hết hạn.</span></div>
</div>

<h3>3. SELECT … FOR UPDATE SKIP LOCKED: phân bổ ghế Best-Available không nghẽn cổ chai và đặt nhóm chống deadlock</h3>

<p>Ở <a href="/courses/postgresql/learn?lessonSlug=postgresql-11-4-khoa-deadlock">PostgreSQL — 11.4</a>, bạn đã thấy <code>FOR UPDATE SKIP LOCKED</code> được dùng làm hàng đợi việc nền (<em>job queue</em>). Trong hệ thống bán vé flash sale, đúng mệnh đề đó giải quyết một trong những luồng tranh chấp dữ dội nhất: <strong>phân bổ ghế tốt nhất còn trống (Best-Available Allocation)</strong> (&quot;Chọn giúp tôi 2 ghế đẹp nhất còn trống ở khu B&quot;).</p>

<p>Hãy theo dõi đúng cơ chế bên dưới <strong>MVCC (Multi-Version Concurrency Control — kiểm soát đồng thời đa phiên bản)</strong> của PostgreSQL khi 4 giao dịch cùng chạy tại một mili-giây:</p>
<ol>
  <li>Khách 1 chạy <code>SELECT ... WHERE section = &apos;SEC-B&apos; AND status = &apos;AVAILABLE&apos; ORDER BY seat_rank LIMIT 2 FOR UPDATE SKIP LOCKED</code>. PostgreSQL khoá dòng <code>SEC-B-001</code> và <code>SEC-B-002</code>. Vì Khách 1 chưa <code>COMMIT</code>, trong ảnh chụp (<em>snapshot</em>) của Khách 2 hai ghế đó vẫn hiện trạng thái <code>AVAILABLE</code>.</li>
  <li>2 ms sau, Khách 2 chạy đúng câu lệnh đó. Nếu không có <code>SKIP LOCKED</code>, Khách 2 đứng đóng băng chờ Khách 1 nhả khoá <code>SEC-B-001</code>. Nhờ có <code>SKIP LOCKED</code>, PostgreSQL thấy <code>SEC-B-001</code> và <code>SEC-B-002</code> đang mang khoá dòng chưa commit nên <strong>bước thẳng qua không chờ một mili-giây nào</strong>, khoá luôn <code>SEC-B-003</code> và <code>SEC-B-004</code>!</li>
  <li>Gói chung vào một câu lệnh CTE (<em>Common Table Expression</em> — bảng tạm trong câu truy vấn), mỗi giao dịch lật trạng thái các ghế vừa khoá sang <code>HELD</code> và trả về mã ghế trong đúng 1 vòng đi-về:</li>
</ol>

<pre><code class="language-sql"><span class="tok-comment">-- Đoạn CTE PostgreSQL minh hoạ (không chạy trực tiếp trong bài — SQLite không có SKIP LOCKED cấp dòng;</span>
<span class="tok-comment">-- mô phỏng trong bộ nhớ cho hành vi bước qua dòng khoá + kiểm toán commit trên SQLite chạy ở Demo 3 Phần 1 bên dưới)</span>
SET LOCAL lock_timeout = &apos;300ms&apos;;

WITH picked AS (
  SELECT seat_id, seat_code
    FROM seat_inventory
   WHERE event_id = $1
     AND section_code = $2
     AND (
       status = &apos;AVAILABLE&apos;
       OR (status = &apos;HELD&apos; AND hold_expires_at &lt;= now())  <span class="tok-comment">-- thu hồi lười (lazy expiration) ngay trong câu lệnh!</span>
     )
   ORDER BY seat_rank ASC
   LIMIT $3
     FOR UPDATE SKIP LOCKED
)
UPDATE seat_inventory s
   SET status = &apos;HELD&apos;,
       held_by_hold_id = $4,
       hold_expires_at = now() + interval &apos;9 minutes&apos;
  FROM picked
 WHERE s.seat_id = picked.seat_id
RETURNING s.seat_id, s.seat_code;</code></pre>

<p><strong>Ba chi tiết sống còn trên production ở tầng này:</strong></p>
<ul>
  <li><strong>Kiểm tra đủ nhóm (All-or-Nothing — được cả hoặc huỷ cả):</strong> Sau khi <code>UPDATE ... RETURNING</code> chạy xong, backend kiểm tra <code>returnedRows.length === requestedQty</code>. Nếu khách mua 4 vé mà chỉ khoá được 2 ghế, backend phải gọi <code>ROLLBACK</code> ngay lập tức để khách không bao giờ bị ép mua lẻ nửa nhóm!</li>
  <li><strong>Khoá chuẩn theo thứ tự trong ĐÚNG MỘT câu lệnh khi khách tự bấm nhiều ghế:</strong> Khi khách tự chọn các ghế cụ thể trên sơ đồ (vd <code>[&apos;VIP-C02&apos;, &apos;VIP-C01&apos;]</code>), bạn <em>không</em> dùng <code>SKIP LOCKED</code> (vì khách muốn đúng 2 ghế đó, không phải ghế bất kỳ). Thay vào đó, hãy khoá toàn bộ danh sách ghế trong <strong>một câu lệnh đơn bảng duy nhất</strong>:
    <code>SELECT seat_id, seat_code FROM seat_inventory WHERE event_id = $1 AND seat_code = ANY($2) ORDER BY seat_code ASC FOR UPDATE;</code>
    (kèm loại trùng mảng đầu vào và rào chắn <code>lock_timeout</code>). <strong>Lưu ý quan trọng của PostgreSQL:</strong> <em>không</em> ghép <code>ORDER BY</code> khoá đó với <code>LIMIT</code> hay câu <code>JOIN</code>, vì PostgreSQL không bảo đảm thứ tự lấy khoá khớp với <code>ORDER BY</code> khi có <code>LIMIT</code> hoặc join. Với mẫu đơn bảng này, vòng chờ khép kín (<em>deadlock</em>) <strong>không thể xảy ra nếu mọi đường code và job nền</strong> chạm vào <code>seat_inventory</code> đều tuân theo đúng thứ tự tăng dần này (minh hoạ ở Demo 2 Phần 3).</li>
  <li><strong>Job nền quét giữ chỗ hết hạn (<em>sweeper</em> dùng <code>SKIP LOCKED</code> theo lô):</strong> Chỉ dựa vào thu hồi lười trong câu lệnh mua vé là chưa đủ — bạn vẫn cần một tác vụ nền chạy định kỳ để sớm trả ghế và vé GA quá hạn về sơ đồ hiển thị. Hãy quét theo từng lô nhỏ có <code>FOR UPDATE SKIP LOCKED</code> để nhiều worker quét song song không khoá lẫn nhau và không chặn các giao dịch đang xác nhận thanh toán:</li>
</ul>

<pre><code class="language-sql"><span class="tok-comment">-- Đoạn SQL PostgreSQL minh hoạ job quét hết hạn (chạy mỗi 5–15 giây theo lô 500 dòng)</span>
WITH expired AS (
  SELECT hold_id, event_id, seat_code
    FROM seat_holds
   WHERE status = &apos;HELD&apos;
     AND expires_at &lt; now()
   ORDER BY expires_at ASC
   LIMIT 500
     FOR UPDATE SKIP LOCKED
)
UPDATE seat_holds h
   SET status = &apos;EXPIRED&apos;
  FROM expired
 WHERE h.hold_id = expired.hold_id
RETURNING h.hold_id, h.event_id, h.seat_code;
<span class="tok-comment">-- Với kho GA chia bucket, trả lại qty hết hạn ngay trong cùng transaction:</span>
<span class="tok-comment">-- UPDATE ga_buckets SET available = available + $qty, held = held - $qty WHERE ...;</span></code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — dùng <code>SKIP LOCKED</code> ngây thơ có thể tách đôi cặp ghế liền nhau VÀ gây &quot;hết vé giả&quot; (false sold-out) ở cuối đợt bán.</strong> Hãy đề phòng hai điểm yếu rất tinh vi: (1) <strong>Tách rời cặp đôi:</strong> nếu Khách 1 đang giữ khoá ghế #2, còn Khách 2 hỏi <code>LIMIT 2 FOR UPDATE SKIP LOCKED</code>, PostgreSQL sẽ bước qua ghế #2 và đưa cho Khách 2 ghế #1 và ghế #3 — hai người đi chung bị ngồi cách ghế! Để giữ ghế liền kề (<em>contiguous seats</em>), hệ thống thật hoặc gom ghế theo cụm hàng (khoá ở mức <code>row_id</code>), hoặc kiểm tra điều kiện liền kề sau khi chọn rồi <code>ROLLBACK</code> chuyển hàng khác nếu bị đứt đoạn. (2) <strong>Báo hết vé giả:</strong> khi cả khu chỉ còn 15 ghế và đúng lúc đó có 15 giao dịch đang giữ khoá 15 ms, Khách #16 chạy <code>SKIP LOCKED</code> sẽ nhận về <code>0 dòng</code> — dù vài mili-giây sau có thể 5 giao dịch trong số đó bị <code>ROLLBACK</code>! Do đó, khi <code>SKIP LOCKED</code> trả về thiếu ghế, hãy trả <code>409 Conflict</code> cho phép thử lại có độ trễ ngẫu nhiên (<em>jittered backoff</em>, theo Amazon Builders&apos; Library, 2019), chỉ hiện màn hình &quot;Đã bán hết&quot; cố định khi bộ đếm tổng khu vực xác nhận còn 0 ghế thật sự.</p></div>

<h3>4. UPDATE … WHERE available &gt;= qty: cập nhật nguyên tử cho vé GA, chia bucket và vì sao nó đánh bại khoá lạc quan theo version</h3>

<p>Với <strong>vé không số (General Admission — GA)</strong> như 10.000 vé đứng <code>GA-PIT</code> hay 20 bộ kit Arduino giống hệt nhau trong LabFlow, bạn không có từng mã ghế để chạy <code>SKIP LOCKED</code> mà có một cột số lượng <code>available</code>. Nhiều bạn học Spring Boot / JPA hay quen tay dùng <strong>khoá lạc quan (Optimistic Concurrency Control — OCC)</strong> bằng cột <code>@Version</code> (xem <a href="/courses/spring-boot/learn?lessonSlug=sb-7-5-khoa-lac-quan">Spring Boot — 7.5</a>):</p>

<pre><code class="language-sql"><span class="tok-comment">-- Kiểm tra version lạc quan (DỞ cho bộ đếm GA tranh chấp cao!)</span>
<span class="tok-comment">-- Bước 1: SELECT available, version FROM ga_pools WHERE pool_id = &apos;GA-PIT&apos;; -&gt; (10000, v=42)</span>
<span class="tok-comment">-- Bước 2: UPDATE ga_pools SET available = 9998, version = 43 WHERE pool_id = &apos;GA-PIT&apos; AND version = 42;</span>

<span class="tok-comment">-- Cập nhật có điều kiện nguyên tử (TỐT: mọi người mua đều thành công chừng nào còn vé!)</span>
UPDATE ga_buckets
   SET available = available - $1,
       held      = held + $1,
       version   = version + 1
 WHERE event_id  = $2
   AND tier      = $3
   AND bucket_no = $4
   AND available &gt;= $1
RETURNING available, version;</code></pre>

<p><strong>Vì sao Conditional <code>UPDATE ... WHERE available &gt;= qty</code> áp đảo <code>WHERE version = $v</code> khi mở bán flash sale:</strong></p>
<ul>
  <li>Giả sử 100 người mua cùng đọc <code>GA-PIT</code> ở cùng thời điểm và cả 100 đều thấy <code>version = 42</code>. Nếu dùng khoá lạc quan <code>WHERE version = 42</code>, <strong>chỉ 1 người thắng</strong> (đẩy version lên <code>43</code>), còn <strong>99 người bị trượt và phải thử lại</strong> — dù trong kho vẫn còn nguyên 9.998 vé! Ở tải cao, cơn bão thử lại (<em>CAS retry storm</em>) sẽ đánh sập tầng app.</li>
  <li>Với <strong>Conditional <code>UPDATE ... WHERE available &gt;= $qty</code></strong>, PostgreSQL giữ khoá dòng rất ngắn (~4 ms), tự đánh giá <code>available &gt;= $qty</code> trên <em>giá trị mới nhất vừa commit</em> (không bao giờ bị lệch version cũ!), trừ kho nguyên tử và trả kết quả qua <code>RETURNING</code> trong <strong>đúng 1 vòng đi-về CSDL</strong>. Cả 100 người mua đều thành công trọn vẹn mà không có một lần xung đột giả nào!</li>
  <li>Kết hợp thêm <strong>chia ngăn tồn kho (<em>sharded buckets</em>, <code>bucket_no = 0..K-1</code></strong> từ Bài 9.1) và ràng buộc <strong><code>CHECK (available &gt;= 0 AND available + held + sold = total)</code></strong>, bạn vừa nhân thông lượng tuyến tính (mô hình Demo 1: từ <code>250/s → 2.500/s</code> với 10 bucket) vừa chặn tuyệt đối khả năng bán âm kho ở tầng CSDL.</li>
  <li><strong>Đánh đổi thực tế của chia bucket — phân mảnh ở đoạn cuối (<em>tail fragmentation</em>, ví dụ số cụ thể):</strong> Giả sử 5 bucket mỗi ngăn chỉ còn đúng <code>1</code> vé (<code>[1, 1, 1, 1, 1]</code> = tổng <code>5</code> vé), và một gia đình 4 người muốn mua <code>qty = 4</code>. Khi đó từng bucket đơn lẻ đều trượt điều kiện <code>WHERE available &gt;= 4</code>! Trên thực tế, các đội xử lý ~5% vé cuối theo một trong hai bước rõ ràng sau:
    <ul>
      <li><strong>Cách A — Giao dịch trừ gộp nhiều bucket (khi có nhu cầu):</strong> Duyệt các bucket theo đúng thứ tự tăng dần <code>bucket_no ASC</code> trong cùng một transaction: trừ <code>1</code> vé ở bucket <code>0</code> (còn thiếu <code>3</code>), trừ <code>1</code> ở bucket <code>1</code> (còn thiếu <code>2</code>), trừ <code>1</code> ở bucket <code>2</code> (còn thiếu <code>1</code>), trừ <code>1</code> ở bucket <code>3</code> (đủ <code>4</code>) rồi <code>COMMIT</code>. Nếu duyệt hết vẫn thiếu vé thì <code>ROLLBACK</code> toàn bộ. Chiều tăng dần <code>bucket_no ASC</code> ngăn deadlock giữa hai giao dịch trừ gộp đồng thời.</li>
      <li><strong>Cách B — Tác vụ nền dồn ngăn (<em>bucket coalescer</em>):</strong> Khi tổng số vé còn lại tụt xuống dưới một ngưỡng (vd <code>&lt;= 50</code> vé), một job nền khoá các bucket <code>0..4</code> theo thứ tự tăng dần trong 1 transaction, chuyển toàn bộ <code>1 + 1 + 1 + 1</code> vé từ bucket <code>1..4</code> về bucket <code>0</code> (biến <code>[1, 1, 1, 1, 1]</code> thành <code>[5, 0, 0, 0, 0]</code>) rồi commit — ngay sau đó lệnh <code>UPDATE ... WHERE available &gt;= 4</code> bình thường trên bucket <code>0</code> chạy qua mượt mà!</li>
    </ul>
  </li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Trạng thái</span><span class="lz-t">5 bucket bị phân mảnh</span><span class="lz-d">Các ngăn <code>#0..#4</code> còn <code>[1, 1, 1, 1, 1]</code> (tổng 5 vé). Gia đình mua <code>qty = 4</code>; mọi lệnh kiểm 1 ngăn <code>available &gt;= 4</code> đều trả 0 dòng.</span></div>
  <div class="lz-step"><span class="lz-k">Cách A</span><span class="lz-t">Trừ gộp nhiều bucket (<code>ASC</code>)</span><span class="lz-d">Một transaction trừ lần lượt <code>1</code> vé từ <code>#0 → #1 → #2 → #3</code> theo chiều tăng dần, còn lại <code>[0, 0, 0, 0, 1]</code>, hoặc <code>ROLLBACK</code> nếu tổng &lt; 4.</span></div>
  <div class="lz-step"><span class="lz-k">Cách B</span><span class="lz-t">Tác vụ nền dồn ngăn (coalescer)</span><span class="lz-d">Job nền gộp <code>#1..#4</code> về <code>#0</code> theo thứ tự khoá tăng dần (<code>[5, 0, 0, 0, 0]</code>); lệnh <code>UPDATE</code> 1 ngăn sau đó trừ gọn <code>4</code> vé ở <code>#0</code> còn <code>[1, 0, 0, 0, 0]</code>.</span></div>
</div>

<p>Hãy kiểm chứng trực tiếp cả ba cơ chế trên <code>node:sqlite</code> thật qua Demo 2 (<code>chay/sysd-9-2-chong-trung/02-unique-va-conditional-update-sqlite.mjs</code>): (1) Partial <code>UNIQUE</code> index chặn đặt trùng nhưng cho đặt lại ngay sau khi hết hạn <code>EXPIRED</code> mà vẫn giữ lịch sử audit, (2) Conditional <code>UPDATE ... WHERE available &gt;= ?</code> + <code>CHECK</code> trên 5 bucket GA với 250 lượt mua, và (3) sắp xếp chuẩn <code>seat_code</code> + rollback toàn bộ nhóm khi đặt nhiều ghế:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-9-2-chong-trung/02-unique-va-conditional-update-sqlite.mjs (trích)</span>
const condDecrement = db.prepare(
  &apos;UPDATE ga_buckets SET available = available - ?, held = held + ?, version = version + 1 &apos; +
  &apos;WHERE event_id = &quot;CONCERT-2026&quot; AND tier = &quot;GA-PIT&quot; AND bucket_no = ? AND available &gt;= ? &apos; +
  &apos;RETURNING available, version&apos;
);

<span class="tok-comment">// Quy tắc sắp xếp chuẩn trước khi khoá nhiều ghế giúp triệt tiêu vòng chờ (deadlock)</span>
const canonicalSeats = [...new Set(requestedSeats)].sort();</code></pre>

<p>Output chạy thật trên máy soạn (macOS arm64, Node v26.8.1, dùng <code>node:sqlite</code> tích hợp sẵn):</p>

<div class="out">=== PHAN 1: PARTIAL UNIQUE INDEX (TUYEN PHONG THU CUOI CHO GHE CO SO) ===
t=1000s | minh  dat VIP-B12 -&gt; HTTP 201 | CREATED (H-001)
t=1000s | trang dat VIP-B12 -&gt; HTTP 409 | CONFLICT (UNIQUE_VIOLATION -&gt; 409)
t=1620s | H-001 het han (EXPIRED) -&gt; trang thu lai VIP-B12 -&gt; HTTP 201 | CREATED (H-003)
Lich su audit cua VIP-B12 (con du dong EXPIRED ma khong chan nguoi sau):
  - H-001 | user=minh  | status=EXPIRED
  - H-003 | user=trang | status=HELD

=== PHAN 2: CONDITIONAL UPDATE (... WHERE available &gt;= ?) + CHECK TREN KHO GA ===
Khoi tao: 5 bucket x 20 ve = 100 ve GA-PIT | 250 luot mua (1..4 ve/luot)
Ket qua: 41 don thanh cong (100 ve giu) | 209 luot tu choi (het/khong du 1 bucket) | 8 lan chuyen bucket
Phan bo theo tung bucket:
  - bucket #0: available= 0 | held=20 | updates=8
  - bucket #1: available= 0 | held=20 | updates=9
  - bucket #2: available= 0 | held=20 | updates=9
  - bucket #3: available= 0 | held=20 | updates=7
  - bucket #4: available= 0 | held=20 | updates=8
Kiem toan bao toan: available(0) + held(100) + sold(0) = 100 / 100 | tong don = 100 | oversold = 0
Thu co tinh ghi available = -1 -&gt; bi CHECK constraint chan: true

=== PHAN 3: DAT NHOM NHIEU GHE — SAP XEP SEAT_CODE CHONG DEADLOCK &amp; ALL-OR-NOTHING ===
khach-A yeu cau [VIP-C02, VIP-C01] -&gt; thu tu khoa chuan [VIP-C01, VIP-C02] -&gt; HELD ALL
khach-B yeu cau [VIP-C03, VIP-C02] -&gt; thu tu khoa chuan [VIP-C02, VIP-C03] -&gt; GHE VIP-C02 KHONG CON TRONG -&gt; ROLLBACK TOAN BO NHOM
khach-C yeu cau [VIP-C03]          -&gt; thu tu khoa chuan [VIP-C03] -&gt; HELD ALL
Trang thai cuoi cung (khong ai bi ban nua nhom, khong deadlock):
  - VIP-C01: HELD (owner=khach-A)
  - VIP-C02: HELD (owner=khach-A)
  - VIP-C03: HELD (owner=khach-C)</div>

<p>Đọc kỹ từng dòng kết quả thật ở trên: Phần 1 chứng minh dòng <code>EXPIRED</code> của Minh vẫn nằm nguyên trong bảng để kiểm toán trong khi Trang đặt lại <code>VIP-B12</code> thành công ở lần thứ hai; Phần 2 cho thấy <code>41</code> đơn giữ trọn đúng <code>100 / 100</code> vé với <code>0</code> vé bán quá số, và khi cố tình ép <code>available = -1</code> thì ràng buộc <code>CHECK</code> chặn ngay ở tầng CSDL (<code>true</code>); Phần 3 chứng minh khi <code>khach-B</code> đụng <code>VIP-C02</code> đã có chủ, giao dịch tự <code>ROLLBACK</code> trả lại cả <code>VIP-C03</code> để <code>khach-C</code> đặt được bình thường.</p>

<h3>5. Exclusion constraint cho khoảng thời gian: vì sao UNIQUE bất lực với đặt phòng LabFlow và cách dùng EXCLUDE USING gist</h3>

<p>Giờ hãy quay sang dự án xuyên suốt <strong>LabFlow</strong> (cũng giống hệt hệ đặt khách sạn, phòng khám hay phòng họp công ty): sinh viên đặt <code>Room-A302</code> hoặc máy hiện sóng <code>OSC-04</code> theo khung giờ tuỳ ý — ví dụ <code>09:00–11:00</code>, <code>10:00–12:00</code> hay <code>09:30–10:30</code>.</p>

<p><strong>Vì sao <code>UNIQUE(resource_id, start_at, end_at)</code> hoàn toàn thất bại:</strong> Ràng buộc <code>UNIQUE</code> chỉ biết so sánh <strong>bằng nhau tuyệt đối (<code>=</code>)</strong>. Với chỉ mục B-tree thông thường, bộ giá trị <code>(&apos;Room-A302&apos;, &apos;09:00&apos;, &apos;11:00&apos;)</code> và <code>(&apos;Room-A302&apos;, &apos;10:00&apos;, &apos;12:00&apos;)</code> là <em>hai giá trị khác nhau</em> — nên PostgreSQL vui vẻ cho chèn cả hai, đẩy hai nhóm sinh viên đụng mặt nhau trong Phòng A302 lúc 10 giờ sáng! Kể cả khi bạn viết <code>SELECT COUNT(*) WHERE start &lt; $new_end AND end &gt; $new_start</code> trước khi <code>INSERT</code> ở tầng ứng dụng, hai yêu cầu đến cùng lúc dưới mức cô lập mặc định <code>READ COMMITTED</code> đều đọc ra <code>0</code> dòng trùng và cùng chèn lọt (hiện tượng <em>write skew / phantom race</em> — lệch ghi khi hai giao dịch không thấy dòng mới của nhau).</p>

<p><strong>Quy tắc toán học vàng — khoảng nửa mở <code>[start, end)</code> (half-open interval):</strong> Luôn biểu diễn lịch đặt bằng <strong>khoảng nửa mở <code>[start, end)</code></strong> (tính cả đầu <code>start</code>, <em>không</em> tính điểm cuối <code>end</code>). Hai khoảng <code>[s1, e1)</code> và <code>[s2, e2)</code> chồng lên nhau khi và chỉ khi:</p>
<p><code>s1 &lt; e2 AND s2 &lt; e1</code></p>
<p>Vì sao phải chọn nửa mở <code>[)</code> thay vì khoảng đóng <code>[]</code>? Hãy thử hai ca học liền kề: Nhóm A đặt <code>[09:00, 11:00)</code> và Nhóm B đặt <code>[11:00, 13:00)</code>. Thay vào công thức: <code>09:00 &lt; 13:00</code> đúng, nhưng <code>11:00 &lt; 11:00</code> là <strong>SAI</strong> — nên hai ca liền sát nhau được phép đặt hợp lệ! Nếu dùng khoảng đóng <code>[09:00, 11:00]</code> và <code>[11:00, 13:00]</code>, chúng chạm nhau đúng tại mốc <code>11:00:00</code> và bị báo trùng oan.</p>

<p><strong>Vũ khí đặc sản của PostgreSQL — <code>EXCLUDE USING gist</code>:</strong> PostgreSQL mở rộng ý tưởng của <code>UNIQUE</code> từ &quot;cấm hai dòng có giá trị bằng nhau (<code>=</code>)&quot; lên &quot;cấm hai dòng đồng thời thoả mãn <em>cặp toán tử bất kỳ</em>&quot; — ở đây là <strong>cùng tài nguyên (<code>WITH =</code>) VÀ khoảng thời gian giao nhau (<code>WITH &amp;&amp;</code>)</strong>, chạy trên chỉ mục <strong>GiST (Generalized Search Tree — cây tìm kiếm tổng quát)</strong> (xem <a href="/courses/postgresql/learn?lessonSlug=postgresql-9-4-loai-chi-muc">PostgreSQL — 9.4</a>). Vì cột vô hướng như <code>TEXT</code>/<code>BIGINT</code> cần tiện ích tích hợp sẵn <code>btree_gist</code> mới đứng chung được với <code>tstzrange</code> trong một chỉ mục GiST, DDL chuẩn production viết như sau:</p>

<pre><code class="language-sql"><span class="tok-comment">-- Đoạn DDL PostgreSQL minh hoạ (không chạy trực tiếp trong bài — máy soạn không chạy PG daemon;</span>
<span class="tok-comment">-- bất biến loại trừ khoảng nửa mở [start, end) tương đương chạy thật trên node:sqlite ở Demo 3 Phần 2 bên dưới)</span>
CREATE EXTENSION IF NOT EXISTS btree_gist;

CREATE TABLE lab_bookings (
  booking_id  UUID PRIMARY KEY,
  resource_id TEXT NOT NULL,           <span class="tok-comment">-- vd &apos;Room-A302&apos; hoặc &apos;OSC-04&apos;</span>
  student_id  TEXT NOT NULL,
  slot        TSTZRANGE NOT NULL,      <span class="tok-comment">-- lưu bằng tstzrange(start_at, end_at, &apos;[)&apos;)</span>
  status      TEXT NOT NULL CHECK (status IN (&apos;HELD&apos;, &apos;CONFIRMED&apos;, &apos;EXPIRED&apos;, &apos;CANCELLED&apos;)),
  CHECK (NOT isempty(slot) AND lower_inc(slot) AND NOT upper_inc(slot) AND NOT upper_inf(slot)),

  <span class="tok-comment">-- CSDL tự ép 0 lịch chồng giờ trên MỌI kết nối đồng thời!</span>
  <span class="tok-comment">-- Mệnh đề WHERE bán phần giúp lịch CANCELLED/EXPIRED vẫn ở lại làm audit mà không chắn phòng.</span>
  CONSTRAINT excl_no_overlapping_lab_booking
    EXCLUDE USING gist (
      resource_id WITH =,
      slot        WITH &amp;&amp;
    )
    WHERE (status IN (&apos;HELD&apos;, &apos;CONFIRMED&apos;))
);</code></pre>

<p>Khi hai yêu cầu LabFlow đến cùng lúc với khung giờ chồng nhau trên <code>Room-A302</code>, PostgreSQL chèn mục mới vào chỉ mục GiST rồi kiểm tra lại các mục xung đột: nếu thấy một mục chồng giờ thuộc giao dịch khác chưa commit, giao dịch thứ hai sẽ <strong>đợi giao dịch đang ghi đó kết thúc</strong> (cơ chế chèn thăm dò / xác nhận sau khi chèn theo XID của giao dịch xung đột). Nếu giao dịch đầu <code>COMMIT</code>, giao dịch sau nhận ngay SQLSTATE <strong><code>23P01</code> (<code>exclusion_violation</code> — vi phạm ràng buộc loại trừ)</strong>; nếu giao dịch đầu <code>ROLLBACK</code>, giao dịch sau tỉnh dậy và commit thành công — không cần nâng cả bảng lên <code>SERIALIZABLE</code> hay khoá Redis! <strong>Lưu ý thực chiến cực hay bị hỏi khi đi làm:</strong> Với ràng buộc <code>EXCLUDE</code>, PostgreSQL <strong>KHÔNG cho phép <code>ON CONFLICT ... DO UPDATE</code></strong> và <strong>không suy ra arbiter từ danh sách cột</strong> (khác với <code>UNIQUE</code>). Tuy nhiên, <code>INSERT ... ON CONFLICT [ON CONSTRAINT excl_no_overlapping_lab_booking] DO NOTHING</code> <em>vẫn dùng được</em> với ràng buộc <code>EXCLUDE</code> <strong>không deferrable</strong> (coi <code>0</code> dòng trả về từ <code>RETURNING</code> là trùng lịch), song song với cách chuẩn chạy <code>INSERT</code> thường rồi bắt mã lỗi <code>23P01</code> trong khối <code>catch</code> ở Node.js / Spring Boot (như mẫu ở Mục 2) để trả về <strong><code>HTTP 409 Conflict</code></strong>.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Chuẩn hoá về UTC <code>[start, end)</code></span><span class="lz-d">Đổi giờ client về UTC và kiểm <code>end &gt; start</code> trước khi đụng CSDL (và vẫn có <code>CHECK</code> chặn ở CSDL).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Chèn bản ghi lịch đặt</span><span class="lz-d">Ghi <code>(resource_id, tstzrange(start, end, &apos;[)&apos;), &apos;HELD&apos;)</code> trong giao dịch ngắn không cần tự khoá tay trước.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Chỉ mục GiST kiểm toán tử <code>&amp;&amp;</code></span><span class="lz-d">PostgreSQL kiểm xem có dòng đang hoạt động (<code>HELD</code>/<code>CONFIRMED</code>) nào của cùng <code>resource_id</code> bị giao giờ không.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Commit hoặc <code>23P01 → 409</code></span><span class="lz-d">Ca liền kề <code>[11:00, 13:00)</code> commit trả <code>201 Created</code>; ca chồng giờ <code>[10:00, 12:00)</code> bị chặn trả <code>23P01 → 409 Conflict</code>.</span></div>
</div>

<p>Giờ hãy chạy Demo 3 (<code>chay/sysd-9-2-chong-trung/03-skip-locked-va-khoang-thoi-gian.mjs</code>) gồm hai phần tách bạch rõ ràng: (Phần 1) <strong>mô phỏng trong bộ nhớ bằng JavaScript</strong> hành vi MVCC + <code>SKIP LOCKED</code> chia nhóm 2 ghế trên 40 ghế khu B (vì SQLite <em>không</em> có khoá cấp dòng hay MVCC kiểu PostgreSQL, tập ghế đang khoá được mô phỏng trong RAM rồi mới ghi từng đợt thắng vào <code>node:sqlite</code> để kiểm toán không trùng ghế), và (Phần 2) <strong>chạy thật trên <code>node:sqlite</code></strong> chứng minh bảng ngây thơ dùng <code>UNIQUE(resource_id, start, end)</code> bị lọt 3 lịch chồng nhau so với ràng buộc <code>CHECK</code> + trigger chồng giờ nửa mở <code>[start, end)</code> chạy thật trên SQLite (bản tương đương tại máy cho <code>EXCLUDE USING gist</code> của PostgreSQL):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-9-2-chong-trung/03-skip-locked-va-khoang-thoi-gian.mjs (trích: chốt loại trừ nửa mở)</span>
<span class="tok-comment">// Hai khoảng nửa mở [s1, e1) và [s2, e2) chồng nhau khi và chỉ khi s1 &lt; e2 AND s2 &lt; e1.</span>
<span class="tok-comment">// Lịch liền kề [09:00, 11:00) và [11:00, 13:00) có 11:00 &lt; 11:00 là FALSE -&gt; HỢP LỆ!</span>
CREATE TRIGGER trg_exclude_overlap_insert
BEFORE INSERT ON lab_bookings_safe
WHEN NEW.status IN (&apos;HELD&apos;, &apos;CONFIRMED&apos;)
BEGIN
  SELECT RAISE(ABORT, &apos;EXCLUSION_OVERLAP_CONFLICT&apos;)
  WHERE EXISTS (
    SELECT 1 FROM lab_bookings_safe
     WHERE resource_id = NEW.resource_id
       AND status IN (&apos;HELD&apos;, &apos;CONFIRMED&apos;)
       AND start_min &lt; NEW.end_min
       AND NEW.start_min &lt; end_min
  );
END;</code></pre>

<p>Output chạy trên máy soạn (macOS arm64, Node v26.8.1 — Phần 1 là mô phỏng trong bộ nhớ kèm kiểm toán commit trên SQLite; Phần 2 chạy thật <code>UNIQUE</code>, <code>CHECK</code> và trigger chồng giờ trên <code>node:sqlite</code>):</p>

<div class="out">=== PHAN 1: MO PHONG TRONG BO NHO — MVCC + SKIP LOCKED TREN 40 GHE SEC-B ===
Kich ban: 30 nhom (moi nhom 2 ghe) | 40 ghe SEC-B | 4 nhom/dot moi 5 ms (tx = 15 ms)
Ket qua SKIP LOCKED: 20 nhom giu thanh cong (40 ghe) | 10 nhom het cho | buoc qua 380 luot dong dang khoa | 0 ms cho khoa
Kiem toan: so nhom giu ghe khac nhau = 20 | xung dot commit = 0 | ghe bi ban trung = 0

=== PHAN 2: LABFLOW DAT PHONG LAB — UNIQUE THAT BAI vs EXCLUSION NUA MO [start, end) ===
Bang NGAY THO (chi co UNIQUE(resource_id, start, end)) -&gt; lot 3 lich CHONG NHAU vao cung Room-A302:
  - Room-A302 | SE1801 | [09:00, 11:00)  &lt;-- LOT QUA UNIQUE!
  - Room-A302 | SE1802 | [10:00, 12:00)  &lt;-- LOT QUA UNIQUE!
  - Room-A302 | SE1803 | [09:30, 10:30)  &lt;-- LOT QUA UNIQUE!

Bang AN TOAN (Exclusion nua mo [start, end) + WHERE status IN (HELD, CONFIRMED)):
  - BK-1 | Room-A302 | [09:00, 11:00) | ACCEPTED (201)                   | Lich goc 09:00-11:00
  - BK-2 | Room-A302 | [10:00, 12:00) | REJECTED (409 EXCLUSION_OVERLAP) | Chong mot phan 10:00-12:00
  - BK-3 | Room-A302 | [09:30, 10:30) | REJECTED (409 EXCLUSION_OVERLAP) | Nam lot ben trong 09:30-10:30
  - BK-4 | Room-A302 | [11:00, 13:00) | ACCEPTED (201)                   | Lien ke sat nut 11:00-13:00 (hop le nho [) )
  - BK-5 | OSC-04    | [09:00, 11:00) | ACCEPTED (201)                   | Cung gio 09:00-11:00 nhung khac thiet bi OSC-04
  - BK-6 | Room-A302 | [14:00, 14:00) | REJECTED (400 INVALID_RANGE)     | Khoang rong 14:00-14:00 (bi CHECK chan)
  - Huy BK-1 (CANCELLED) -&gt; BK-7 dat [09:30, 10:30) -&gt; ACCEPTED (201)
Kiem toan cuoi cung: 3 lich dang hoat dong | so cap chong cheo = 0</div>

<p>So hai phần cạnh nhau: ở mô phỏng Phần 1, mô hình <code>SKIP LOCKED</code> trong bộ nhớ bước qua <strong><code>380</code> lượt dòng đang khoá mô phỏng</strong> giữa các đợt chồng lấn để cấp đủ <code>20</code> nhóm (<code>40</code> ghế) với <code>0 ms</code> chờ khoá mô phỏng và <code>0</code> xung đột khi commit vào SQLite. Ở Phần 2 (chạy thật trên SQLite), bảng <code>UNIQUE</code> ngây thơ âm thầm để lọt <strong>cả 3 lịch chồng nhau</strong> vào cùng <code>Room-A302</code>; còn trigger loại trừ nửa mở chặn sạch chồng một phần (<code>BK-2</code>), chặn nằm lọt bên trong (<code>BK-3</code>), cho qua ca liền kề <code>[11:00, 13:00)</code> (<code>BK-4</code>), cho qua cùng giờ trên thiết bị khác <code>OSC-04</code> (<code>BK-5</code>), chặn khoảng rỗng <code>[14:00, 14:00)</code> (<code>BK-6</code>), và sau khi huỷ <code>BK-1</code> liền mở lại khung <code>[09:30, 10:30)</code> cho <code>BK-7</code> — kiểm toán cuối cùng <strong><code>0</code> cặp chồng chéo</strong>.</p>

<h3>6. Bảng quyết định, góc nhìn kẻ xấu &amp; tình huống &quot;Nếu… thì sao?&quot;</h3>

<p>Không có cơ chế nào là thuốc chữa bách bệnh. Hãy chọn công cụ dựa trên hình dạng tồn kho, tốc độ ghi và đánh đổi cụ thể:</p>

<table>
  <thead>
    <tr>
      <th>Cơ chế</th>
      <th>Hợp nhất với loại tồn kho</th>
      <th>Chờ khoá &amp; thông lượng</th>
      <th>Mã lỗi → HTTP</th>
      <th>Đánh đổi / Khi nào cần đổi ý</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Partial <code>UNIQUE</code> index</strong></td>
      <td>Ghế có số khách tự chọn (<code>VIP-B12</code>), khung giờ cố định, idempotency key.</td>
      <td>Chỉ chờ khoá chỉ mục rất ngắn khi hai người đụng <em>đúng cùng một khoá</em>.</td>
      <td>PG <code>23505</code> / Prisma <code>P2002</code> → <code>409 Conflict</code></td>
      <td>Không dùng được cho bể số lượng (GA) hay khoảng giờ chồng lấn bất kỳ. Luôn gắn <code>WHERE status IN (...)</code> để lịch huỷ/hết hạn không khoá chết ghế.</td>
    </tr>
    <tr>
      <td><strong><code>SELECT ... FOR UPDATE SKIP LOCKED</code></strong></td>
      <td>Phân bổ ghế Best-Available, hàng đợi nhiều worker, chọn ghế từ bể chung.</td>
      <td><strong>0 ms chờ khoá</strong> trên các dòng khác nhau (nhanh hơn <code>38,5×</code> so với blocking trong mô phỏng Demo 1; con số thực trên PG tuỳ tải).</td>
      <td><code>0 dòng</code> → <code>409</code> cho thử lại hoặc <code>410 Gone</code></td>
      <td>Không tự đảm bảo ghế ngồi liền kề; ở đoạn cuối kho dễ báo &quot;hết ghế giả&quot; khi các ghế cuối đang tạm bị khoá giữa chừng.</td>
    </tr>
    <tr>
      <td><strong>Conditional <code>UPDATE ... WHERE available &gt;= qty</code> (+ bucket)</strong></td>
      <td>Vé đứng không số (<code>GA-PIT</code>), SKU flash sale thương mại điện tử, kit Arduino LabFlow.</td>
      <td>1 vòng đi-về (~4 ms); chia <code>K</code> bucket nhân thông lượng lên <code>K×</code> (<code>2.500/s</code> với 10 bucket).</td>
      <td><code>0 dòng</code> → chuyển bucket kế hoặc <code>409</code>/<code>410</code></td>
      <td>Phân mảnh cuối kho (mỗi bucket còn 1 vé không đủ cho nhóm 4 người nếu không trừ gộp/dồn ngăn). Luôn đi kèm <code>CHECK (available &gt;= 0)</code>.</td>
    </tr>
    <tr>
      <td><strong><code>EXCLUDE USING gist</code> (<code>tstzrange</code>)</strong></td>
      <td>Phòng lab/thiết bị LabFlow, phòng khách sạn, phòng khám, thuê xe theo giờ.</td>
      <td>Ghi chỉ mục GiST nặng hơn B-tree; chạy khoẻ tới vài trăm lượt ghi/giây mỗi mảnh.</td>
      <td>PG <code>23P01</code> hoặc <code>0 dòng</code> (<code>DO NOTHING</code>) → <code>409 Conflict</code></td>
      <td>Cần tiện ích <code>btree_gist</code>; <code>ON CONFLICT</code> không <code>DO UPDATE</code> được và không suy ra arbiter từ danh sách cột (dùng được <code>ON CONFLICT [ON CONSTRAINT &lt;tên&gt;] DO NOTHING</code> với ràng buộc không deferrable — <code>0 dòng</code> = trùng — hoặc bắt mã <code>23P01</code>); trên bảng partitioned chỉ dùng được từ PG 17, và cột chia mảnh phải so bằng <code>=</code>; không hợp 10.000 ghi/giây vào cùng 1 tài nguyên.</td>
    </tr>
  </tbody>
</table>

<h4>Góc nhìn kẻ xấu: ba cách tấn công nhắm thẳng vào cơ chế khoá đặt chỗ</h4>
<ol>
  <li><strong>Tấn công gây khoá chết (Deadlock DoS) lên endpoint đặt nhiều ghế:</strong> Kẻ xấu mở 50 luồng song song liên tục gửi cặp request <code>[&quot;VIP-C01&quot;, &quot;VIP-C02&quot;]</code> và <code>[&quot;VIP-C02&quot;, &quot;VIP-C01&quot;]</code>. Nếu backend khoá theo đúng thứ tự mảng JSON client gửi lên, PostgreSQL phải đợi hết <code>deadlock_timeout</code> (mặc định 1 giây) cho mỗi cặp rồi mới huỷ một giao dịch — kẻ xấu chỉ tốn vài chục request nhẹ đã làm kẹt cứng cả pool CSDL! <em>Cách phòng:</em> khử trùng mã ghế và khoá gọn trong một câu đơn bảng <code>SELECT ... WHERE seat_code = ANY($1) ORDER BY seat_code ASC FOR UPDATE</code> (không ghép <code>LIMIT</code> hay join), đặt <code>lock_timeout</code> chỉnh theo p99 thực tế và giới hạn số ghế tối đa mỗi lần gọi (vd <code>&lt;= 4</code>).</li>
  <li><strong>Bơm số lượng âm (<code>qty = -10</code>) &amp; phá mảnh bucket:</strong> Nếu API truyền thẳng <code>qty</code> vào <code>SET available = available - $qty WHERE available &gt;= $qty</code> mà không kiểm chặn, gửi <code>qty = -10</code> vẫn thoả <code>available &gt;= -10</code> và <strong>tự bơm thêm 10 vé ma</strong> vào kho! Ngoài ra, kẻ đầu cơ bắn nhiều lượt giữ 1 vé có thể băm vụn các bucket. <em>Cách phòng:</em> kiểm tra đầu vào chặt (<code>1 &lt;= qty &lt;= 4</code>), ép <code>CHECK (qty &gt; 0)</code> và <code>CHECK (available + held + sold = total)</code> ở CSDL, cộng trần giữ chỗ theo tài khoản (Bài 9.1).</li>
  <li><strong>Lợi dụng múi giờ &amp; khoảng rỗng khi đặt theo khung giờ:</strong> Người dùng gửi <code>end_at &lt;= start_at</code>, khoảng dài 0 phút, hoặc giờ địa phương mập mờ quanh mốc đổi giờ mùa hè (DST) với hy vọng hàm so sánh bằng JavaScript ở tầng app bỏ sót chồng chéo. <em>Cách phòng:</em> chuẩn hoá mọi mốc giờ về UTC <code>TIMESTAMPTZ</code>, ép <code>CHECK (NOT isempty(slot) AND lower_inc(slot) AND NOT upper_inc(slot) AND NOT upper_inf(slot))</code> và giao quyền phán quyết cuối cho <code>EXCLUDE USING gist</code> trong PostgreSQL.</li>
</ol>

<h4>Tình huống &quot;Nếu… thì sao?&quot; — ba ca biên rất hay làm các đội lúng túng</h4>
<ul>
  <li><strong>Nếu hai yêu cầu cùng đập vào Partial <code>UNIQUE</code> hoặc <code>EXCLUDE</code> ở đúng cùng một micro-giây thì sao?</strong> PostgreSQL xử lý rất gọn ở tầng chỉ mục: giao dịch đến sau tạm chờ ngắn trên mục chỉ mục chưa commit của giao dịch đầu. Nếu giao dịch đầu <code>COMMIT</code>, giao dịch sau nhận ngay <code>23505</code> hoặc <code>23P01</code>. Nếu giao dịch đầu <code>ROLLBACK</code> (vd trượt bước kiểm tra sau đó), giao dịch sau lập tức thức dậy và ghi thành công!</li>
  <li><strong>Nếu container Node.js sập đột ngột ngay sau khi vừa lấy xong khoá <code>FOR UPDATE</code> thì sao?</strong> Cho tới khi PostgreSQL phát hiện kết nối TCP đứt hoặc cắt phiên nhàn rỗi, dòng ghế đó vẫn bị giữ khoá — khiến các request mua vé khác đang chờ khoá trên dòng đó treo theo. Nếu không có giới hạn chờ khoá ngắn, các request HTTP treo chờ khoá này có thể kéo dài tới lúc proxy ngoài biên như Cloudflare cắt ngang bằng lỗi <code>HTTP 524</code> (~100–125 giây, như trên <code>cuongthai.com</code>). Hãy cấu hình <code>idle_in_transaction_session_timeout</code> và <code>lock_timeout</code> trên PostgreSQL (vd khởi điểm quanh <code>5s</code> và <code>300ms</code>, tinh chỉnh theo p99 thực tế; xem <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-7-4-khoa">Debug có phương pháp — 7.4</a>) để một container chết bất ngờ không bao giờ đóng băng dòng ghế hàng phút.</li>
  <li><strong>Nếu hệ bán vé chạy đa vùng Active-Active ở cả Tokyo và Frankfurt thì sao?</strong> Một ràng buộc <code>UNIQUE</code> hay <code>EXCLUDE</code> của PostgreSQL cục bộ chỉ bảo vệ các lệnh ghi đi vào <em>cùng một</em> máy chủ chính (<em>primary</em>)! Nếu cả hai vùng đều tự ý nhận ghi cho cùng một buổi concert mà không có đồng thuận xuyên vùng, cả hai vùng sẽ cùng bán ghế B12. Vì thế các hệ đặt vé toàn cầu phân vùng <strong>theo sự kiện (kiến trúc cell — <a href="/courses/system-design/learn?lessonSlug=sysd-2-5-shard-multiregion">Bài 2.5</a>)</strong>: mỗi sự kiện chỉ có đúng <em>một</em> vùng chủ chịu trách nhiệm ghi, còn bản đồ ghế chỉ-đọc mới được cache ra biên toàn cầu.</li>
</ul>

<h3>7. Ở công ty làm thế nào?</h3>

<ul>
  <li><strong>Đặt bộ ba rào chắn timeout cho mọi giao dịch đặt chỗ (chỉnh theo p99 thực tế):</strong> Các dịch vụ đặt vé trên production luôn cài ba giới hạn trên PostgreSQL (qua cấu hình role/PgBouncer hoặc <code>SET LOCAL</code> trong transaction) — ví dụ mức khởi điểm như <code>lock_timeout = &apos;300ms&apos;</code> (thất bại nhanh thay vì để kết nối xếp hàng treo), <code>statement_timeout = &apos;2s&apos;</code> và <code>idle_in_transaction_session_timeout = &apos;5s&apos;</code> (tự giết giao dịch rò rỉ nếu worker bị treo hay ai đó lỡ gọi API ngoài trong transaction). Đây là các giá trị ví dụ để khởi điểm, không phải con số cố định — hãy đo p99 thực tế trên hệ của bạn rồi tinh chỉnh để không cắt nhầm truy vấn hợp lệ.</li>
  <li><strong>Thêm ràng buộc không gián đoạn dịch vụ (và giới hạn bảng partitioned với <code>EXCLUDE</code>):</strong> Đừng bao giờ chạy thẳng <code>ALTER TABLE seat_holds ADD CONSTRAINT ... UNIQUE (...)</code> trên bảng production đang có 10 triệu dòng — PostgreSQL sẽ lấy khoá <code>ACCESS EXCLUSIVE</code> chặn đứng toàn bộ đọc và ghi trong lúc quét bảng! Thay vào đó, đội vận hành chạy <code>CREATE UNIQUE INDEX CONCURRENTLY uq_seat_active_or_confirmed ON seat_holds (event_id, seat_code) WHERE status IN (&apos;HELD&apos;, &apos;CONFIRMED&apos;);</code> (dựng chỉ mục trực tuyến không chặn người dùng). Với <code>EXCLUDE USING gist</code>, cần nhớ một giới hạn quan trọng: <strong>PostgreSQL 16 trở về trước KHÔNG hỗ trợ exclusion constraint trên bảng partitioned; từ PostgreSQL 17 thì được, với điều kiện ràng buộc chứa đủ các cột chia mảnh và so chúng bằng <code>=</code></strong> (chia theo <code>tenant_id</code> thì được, chia theo giờ đặt thì không, vì giờ so bằng <code>&amp;&amp;</code>). Cách đơn giản chạy được trên mọi phiên bản là đặt <code>EXCLUDE USING gist</code> trên bảng thường (không partition) — mỗi tenant/shard một bảng thường riêng, hoặc định kỳ chuyển dữ liệu học kỳ cũ sang bảng lưu trữ (<em>archive</em>) riêng để chỉ mục GiST của bảng đang chạy luôn nhỏ gọn. (Điểm mới đáng nhớ: <strong>PostgreSQL 18</strong> đã bổ sung <code>WITHOUT OVERLAPS</code> cho khoá chính <code>PRIMARY KEY</code> / <code>UNIQUE</code> theo thời gian.)</li>
  <li><strong>Chạy test hỗn loạn đồng thời (<em>concurrency chaos test</em>) trong CI trước khi merge:</strong> Unit test chạy tuần tự 1 request không bao giờ phát hiện ra lỗi race condition. Các công ty chạy một bài test tự động bắn vào container PostgreSQL thật ngay trong CI: dùng <code>Promise.all</code> nã 50 request song song vào cùng 1 ghế, cùng 1 bể 10 vé GA và các khung giờ LabFlow chồng nhau — bắt buộc test chỉ xanh khi <code>winners === 1</code> (hoặc <code>totalHeld === 10</code>), <code>oversold === 0</code>, <code>overlaps === 0</code> và <code>pg_stat_database.deadlocks === 0</code>.</li>
  <li><strong>Cảnh báo theo tín hiệu khoá, không chỉ nhìn HTTP 500:</strong> Dashboard vận hành theo dõi bốn chỉ số: (1) <code>pg_stat_database.deadlocks</code> (bất kỳ đợt nhảy nào khác 0 đều báo hiệu có nhánh code quên sắp xếp thứ tự khoá), (2) tần suất lỗi SQLSTATE <code>55P03</code> (<code>lock_timeout</code>), (3) tỉ lệ xung đột <code>23505</code>/<code>23P01</code> trên tổng số giữ chỗ thành công (vọt cao đột ngột là dấu hiệu cache sơ đồ ghế bị cũ hoặc đang bị bot càn), và (4) tuổi giao dịch mở lâu nhất trong <code>pg_stat_activity</code> (xem cách soi trực tiếp ở <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-7-4-khoa">Debug có phương pháp — 7.4</a>).</li>
</ul>

<h3>8. Phỏng vấn viên sẽ hỏi</h3>

<ol>
  <li><strong>[Intern / Fresher] &quot;Code Express của em đã kiểm tra <code>status === &apos;AVAILABLE&apos;</code> trước khi <code>UPDATE</code>, lại còn bọc thêm khoá Redis nữa — vì sao vẫn phải đặt ràng buộc <code>UNIQUE</code> trong PostgreSQL?&quot;</strong>
    <ul>
      <li><em>Trả lời mẫu:</em> Kiểm-rồi-ghi vắt qua một lệnh <code>await</code> vẫn bán trùng khi nhiều request đến cùng lúc, còn khoá Redis chỉ là hợp đồng thuê có thời hạn (<em>lease</em>) sẽ mất hiệu lực nếu worker bị khựng lâu hơn TTL hoặc nếu có một nhánh API/script khác ghi vào bảng mà quên lấy khoá Redis. Một Partial <code>UNIQUE</code> index (<code>WHERE status IN (&apos;HELD&apos;, &apos;CONFIRMED&apos;)</code>) nằm ngay trong PostgreSQL, không nhánh code nào vòng qua được, giữ nguyên các dòng <code>EXPIRED</code>/<code>CANCELLED</code> để kiểm toán và bảo đảm 0 bán trùng ở tuyến cuối.</li>
      <li><em>Câu hỏi đào sâu (&quot;Vì sao?&quot;):</em> &quot;Vì sao em nói <em>Partial</em> <code>UNIQUE</code> mà không dùng <code>UNIQUE(event_id, seat_code)</code> bình thường?&quot; → Vì <code>UNIQUE</code> thường sẽ chặn không cho ai đặt lại ghế sau khi lượt giữ đầu hết hạn trừ khi phải xoá mất lịch sử kiểm toán.</li>
      <li><em>Lỗi hay gặp:</em> Trả lời &quot;tăng TTL khoá Redis lên 10 phút là hết lỗi&quot; — làm vậy vừa đóng băng ghế 10 phút khi worker sập, vừa không chặn được các nhánh ghi bỏ qua Redis.</li>
    </ul>
  </li>
  <li><strong>[Junior / 1–2 năm] &quot;So sánh khoá lạc quan (<code>UPDATE ... WHERE version = $v</code>) với cập nhật có điều kiện (<code>UPDATE ... WHERE available &gt;= $qty</code>) khi mở bán 10.000 vé GA.&quot;</strong>
    <ul>
      <li><em>Trả lời mẫu:</em> Ở mức tranh chấp cao của flash sale, <code>WHERE version = $v</code> tạo ra xung đột giả hàng loạt: 100 người cùng đọc <code>version = 42</code> thì 99 người bị trượt phải thử lại dù trong kho còn 9.998 vé. Ngược lại, <code>UPDATE ... WHERE available &gt;= $qty RETURNING</code> tự kiểm tra trên giá trị mới nhất dưới khoá dòng ~4 ms trong đúng 1 vòng đi-về, giúp cả 100 người đều thành công không cần retry. Chia kho GA ra 10–20 bucket kèm <code>CHECK (available &gt;= 0)</code> giúp nhân thông lượng tuyến tính từ ~250/s lên ~2.500+/s.</li>
      <li><em>Câu hỏi đào sâu (&quot;Vì sao?&quot;):</em> &quot;Nếu 5 bucket mỗi ngăn chỉ còn 1 vé mà khách muốn mua 4 vé thì xử lý sao?&quot; → Hiện tượng phân mảnh cuối kho: xử lý 5% vé cuối bằng giao dịch trừ gộp nhiều bucket (sắp xếp theo <code>bucket_no ASC</code> để tránh deadlock) hoặc tác vụ nền dồn các bucket lẻ về một ngăn.</li>
      <li><em>Lỗi hay gặp:</em> Khuyên dùng khoá lạc quan cho mọi trường hợp vì &quot;khoá lạc quan không chặn&quot; — thực tế trên dòng nóng, số lượt retry thất bại của khoá lạc quan đốt CPU và kết nối CSDL nặng hơn nhiều so với cập nhật có điều kiện chia bucket.</li>
    </ul>
  </li>
  <li><strong>[Mid / 2–3 năm] &quot;Khi nào chọn <code>FOR UPDATE</code>, khi nào <code>FOR UPDATE NOWAIT</code>, khi nào <code>FOR UPDATE SKIP LOCKED</code> trong hệ bán vé? Dùng <code>SKIP LOCKED</code> có rủi ro gì?&quot;</strong>
    <ul>
      <li><em>Trả lời mẫu:</em> Dùng <code>FOR UPDATE</code> thường (khoá toàn bộ ghế chọn trong một câu đơn bảng <code>WHERE seat_code = ANY($1) ORDER BY seat_code ASC FOR UPDATE</code> không ghép <code>LIMIT</code>/join, kèm <code>lock_timeout</code> chỉnh theo p99) khi khách chọn <em>đích danh</em> vài ghế cụ thể và chấp nhận chờ ngắn; dùng <code>NOWAIT</code> khi cần báo bận ngay lập tức để tầng gọi chuyển sang phương án khác; dùng <code>SKIP LOCKED</code> cho phân bổ Best-Available nơi bất kỳ ghế trống nào trong khu đều thay thế nhau được — triệt tiêu lock convoy để thông lượng mở rộng song song qua các ghế trống (tốc độ tăng thực tế trên PostgreSQL phụ thuộc độ trễ giao dịch, WAL I/O và mức tranh chấp). Hai rủi ro của <code>SKIP LOCKED</code>: câu <code>LIMIT 2</code> ngây thơ có thể tách đôi cặp ghế liền kề, và khi sắp hết vé nó có thể trả 0 dòng (&quot;hết vé giả&quot;) do các ghế cuối đang tạm bị khoá giữa chừng.</li>
      <li><em>Câu hỏi đào sâu (&quot;Vì sao?&quot;):</em> &quot;Làm sao chống deadlock nếu hai khách tự chọn hai cặp ghế giao nhau?&quot; → Khoá mọi ghế yêu cầu trong một câu lệnh đơn bảng có <code>ORDER BY seat_code ASC FOR UPDATE</code> (không dùng <code>LIMIT</code> hay join) và bảo đảm mọi nhánh code chạm bảng đó tuân đúng cùng thứ tự, kết hợp đặt <code>lock_timeout</code>.</li>
      <li><em>Lỗi hay gặp:</em> Khẳng định &quot;<code>NOWAIT</code> lúc nào cũng nhanh hơn khoá chặn&quot; — mô phỏng Demo 1 cho thấy <code>NOWAIT</code> trên <code>ORDER BY id LIMIT 1</code> dễ tạo bão retry và bỏ ế nhiều ghế khi khách hết lượt thử lại!</li>
    </ul>
  </li>
  <li><strong>[Senior / 3+ năm] &quot;Thiết kế chống đặt trùng phòng lab và thiết bị theo khung giờ tuỳ ý (như LabFlow <code>Room-A302</code>) trên PostgreSQL. Vì sao <code>UNIQUE(room_id, start_at, end_at)</code> hỏng, và khi mở rộng lên 50 trường đại học thì thay đổi gì?&quot;</strong>
    <ul>
      <li><em>Trả lời mẫu:</em> <code>UNIQUE</code> chỉ so sánh bằng nhau nên để lọt <code>[09:00, 11:00)</code> và <code>[10:00, 12:00)</code>. Dùng <code>EXCLUDE USING gist (resource_id WITH =, tstzrange(start_at, end_at, &apos;[)&apos;) WITH &amp;&amp;) WHERE (status IN (&apos;HELD&apos;, &apos;CONFIRMED&apos;))</code> với <code>btree_gist</code>: khoảng nửa mở <code>[)</code> cho phép ca liền kề <code>[09:00, 11:00)</code> và <code>[11:00, 13:00)</code>, điều kiện <code>WHERE</code> bán phần cho đặt lại sau khi huỷ, và vì với <code>EXCLUDE</code>, <code>ON CONFLICT</code> không <code>DO UPDATE</code> được và không suy ra arbiter từ danh sách cột, backend dùng <code>ON CONFLICT [ON CONSTRAINT &lt;tên&gt;] DO NOTHING</code> (với ràng buộc không deferrable, coi <code>0</code> dòng trả về là trùng) hoặc bắt mã <code>23P01</code> để trả <code>409 Conflict</code>. Khi mở rộng lên 50 trường (<a href="/courses/system-design/learn?lessonSlug=sysd-13-2-kien-truc">Bài 13.2</a>): ràng buộc loại trừ không trải qua được các mảnh chia theo thời gian (PostgreSQL 16 trở về trước từ chối trên mọi bảng partitioned; từ bản 17 thì cột chia mảnh phải so bằng <code>=</code>), nên <em>đừng</em> đề xuất partition bảng đó theo học kỳ! Từ bản 17 có thể chia theo <code>tenant_id</code>; còn ở mọi phiên bản, có thể dùng một bảng thường riêng cho mỗi trường/mỗi shard (schema riêng theo <code>tenant_id</code> hoặc shard CSDL, vì lịch hai trường không bao giờ giao nhau) kết hợp chuyển lịch sử các học kỳ cũ sang bảng archive riêng để chỉ mục GiST đang chạy luôn nhỏ gọn trong RAM. (Mở rộng: PostgreSQL 18 bổ sung <code>WITHOUT OVERLAPS</code> cho khoá chính/<code>UNIQUE</code> theo thời gian.)</li>
      <li><em>Câu hỏi đào sâu (&quot;Vì sao?&quot;):</em> &quot;Nếu mỗi phòng lab bắt buộc có 15 phút dọn dẹp giữa hai ca thì sao?&quot; → Lưu riêng một cột <code>effective_slot TSTZRANGE NOT NULL</code> luôn được giữ đồng bộ bằng trigger <code>BEFORE INSERT OR UPDATE</code> (để khi sửa <code>start_at</code> hoặc <code>end_at</code> cột này tự cập nhật lại <code>tstzrange(start_at, end_at + interval &apos;15 minutes&apos;, &apos;[)&apos;)</code>) rồi đặt <code>EXCLUDE USING gist</code> lên <code>effective_slot</code> (không dùng cột sinh <code>GENERATED</code> với <code>timestamptz + interval</code> vì PostgreSQL xếp toán tử này là <code>STABLE</code> chứ không phải <code>IMMUTABLE</code>).</li>
      <li><em>Lỗi hay gặp:</em> Tự viết câu <code>SELECT ... WHERE start &lt; $end AND end &gt; $start</code> ở tầng app trong giao dịch <code>READ COMMITTED</code> — hai giao dịch đồng thời cùng thấy 0 dòng trùng và cùng commit chồng giờ lên nhau!</li>
    </ul>
  </li>
</ol>

<h3>9. Chạy thử từng bước trên máy của bạn</h3>

<p>Cả ba demo chỉ cần <strong>Node 22.13+</strong> (có sẵn <code>node:sqlite</code> không cần cờ; nếu dùng Node 22.5–22.12 hãy thêm cờ <code>--experimental-sqlite</code>) — không cần cài gói npm, không mở cổng mạng, chạy giống hệt nhau trên macOS, Linux và Windows:</p>

<pre><code class="language-bash"><span class="tok-comment"># Demo 1 (mô phỏng theo mô hình): Trần thông lượng khoá (Định luật Little) &amp; cuộc đua 1.000 người</span>
node chay/sysd-9-2-chong-trung/01-so-sanh-4-co-che-va-tai.mjs

<span class="tok-comment"># Demo 2 (chạy thật node:sqlite): Partial UNIQUE index, Conditional UPDATE chia bucket + CHECK, sắp xếp chống deadlock</span>
node chay/sysd-9-2-chong-trung/02-unique-va-conditional-update-sqlite.mjs

<span class="tok-comment"># Demo 3 (Phần 1 mô phỏng trong bộ nhớ; Phần 2 chạy thật node:sqlite): SKIP LOCKED &amp; LabFlow Exclusion [start, end)</span>
node chay/sysd-9-2-chong-trung/03-skip-locked-va-khoang-thoi-gian.mjs</code></pre>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Thử tải thời gian giữ khoá &amp; chia bucket (Demo 1 — mô phỏng theo mô hình):</strong> Chạy lệnh <code>ROW_LOCK_MS=30 TARGET_WRITE_QPS=1500 GA_BUCKETS=20 RETRY_LIMIT=10 node chay/sysd-9-2-chong-trung/01-so-sanh-4-co-che-va-tai.mjs</code>. Quan sát xem trong mô hình này, khi thời gian giữ khoá tăng gấp đôi từ 15 ms lên 30 ms, khoảng cách mô phỏng giữa <code>SKIP LOCKED</code> và khoá chặn giãn ra <code>55,6×</code> (<code>54 ms</code> so với <code>3.000 ms</code>), còn <code>NOWAIT</code> càng tệ hơn (chỉ bán được <code>17/100</code> ghế dù gây tới <code>9.917</code> lượt retry!), đồng thời <code>20</code> bucket GA giữ tải <code>1.500 req/s</code> ở mức <code>6,0%</code> pool theo mô hình.</li>
    <li><strong>Kiểm toán bảo toàn tồn kho ở mức chia nhỏ hơn (Demo 2 — chạy thật <code>node:sqlite</code>):</strong> Chạy <code>GA_BUCKETS=10 GA_PER_BUCKET=10 GA_BUYERS=400 node chay/sysd-9-2-chong-trung/02-unique-va-conditional-update-sqlite.mjs</code>. Xác nhận qua 400 lượt mua ngẫu nhiên trên 10 bucket thì <code>available + held + sold = 100 / 100</code>, <code>oversold = 0</code>, và lệnh cố tình ghi <code>available = -1</code> vẫn bị ràng buộc <code>CHECK</code> chặn (<code>true</code>).</li>
    <li><strong>Tăng kích thước nhóm Best-Available (Demo 3 — Phần 1 mô phỏng, Phần 2 chạy thật <code>node:sqlite</code>):</strong> Chạy <code>GROUP_SIZE=4 TOTAL_SEATS=60 BUYER_GROUPS=25 node chay/sysd-9-2-chong-trung/03-skip-locked-va-khoang-thoi-gian.mjs</code>. Xác nhận <code>15</code> nhóm (<code>60</code> ghế) giữ thành công trong khi mô hình <code>SKIP LOCKED</code> trong bộ nhớ bước qua <code>576</code> lượt dòng đang khoá với <code>0</code> xung đột commit trên SQLite và <code>0</code> ghế bán trùng.</li>
    <li><strong>Thiết kế khoảng đệm cho thiết bị LabFlow (DDL PostgreSQL — chưa chạy kiểm chứng trên máy soạn; tự thử trên Docker):</strong> Giả sử máy hiện sóng <code>OSC-04</code> trong LabFlow cần <strong>15 phút kiểm tra/nguội máy</strong> sau mỗi ca mượn (đặt <code>09:00–11:00</code> thì phải tới <code>11:15</code> người sau mới mượn được). Hãy viết lại ràng buộc <code>EXCLUDE USING gist</code> ở Mục 5 cho yêu cầu này. <em>Tự kiểm:</em> giữ riêng cột <code>start_at</code> và <code>end_at</code> để hiển thị cho sinh viên, thêm cột <code>effective_slot TSTZRANGE NOT NULL</code>, gắn một <strong>trigger <code>BEFORE INSERT OR UPDATE</code></strong> để tự động tính lại <code>effective_slot = tstzrange(NEW.start_at, NEW.end_at + interval &apos;15 minutes&apos;, &apos;[)&apos;)</code> mỗi khi chèn mới <em>hoặc</em> khi sửa <code>start_at</code>/<code>end_at</code> (<em>không</em> dùng <code>GENERATED ALWAYS AS</code> vì PostgreSQL xếp <code>timestamptz + interval</code> là <code>STABLE</code>, không phải <code>IMMUTABLE</code>), rồi đặt <code>EXCLUDE USING gist (resource_id WITH =, effective_slot WITH &amp;&amp;) WHERE (status IN (&apos;HELD&apos;, &apos;CONFIRMED&apos;))</code> lên đó. Để tự chạy thật trên PostgreSQL 17 nếu máy bạn có Docker: chạy <code>docker run --rm -e POSTGRES_PASSWORD=test -p 127.0.0.1:5432:5432 postgres:17</code>, kết nối bằng <code>psql postgresql://postgres:test@localhost:5432/postgres</code>, tạo bảng + trigger, chèn ca <code>09:00–11:00</code> và kiểm chứng ca <code>11:05–12:00</code> bị từ chối với mã <code>23P01</code> còn <code>11:15–12:00</code> thành công (đồng thời thử <code>UPDATE</code> kéo dài <code>end_at</code> của ca đầu sang <code>11:05</code> cũng phải bị <code>23P01</code> chặn!).</li>
  </ol>
  <p><strong>Đạt khi:</strong> Cả ba lệnh Node chạy thoát sạch với <code>oversold = 0</code>, <code>so cap chong cheo = 0</code>, <code>xung dot commit = 0</code>, và bạn tự giải thích được bằng lời mình vì sao <code>UPDATE ... WHERE available &gt;= qty</code> hơn <code>WHERE version = $v</code> khi tranh chấp cao và vì sao khoảng nửa mở <code>[start, end)</code> không làm trùng oan hai ca liền kề.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Partial UNIQUE index (chỉ mục duy nhất bán phần)</span><span class="v">Chỉ mục duy nhất kèm điều kiện <code>WHERE</code> (vd <code>WHERE status IN (&apos;HELD&apos;, &apos;CONFIRMED&apos;)</code>) vừa chặn đặt trùng đang hoạt động vừa giữ lại dòng hết hạn/huỷ để kiểm toán.</span></div>
  <div class="kv"><span class="k">SELECT … FOR UPDATE SKIP LOCKED (khoá dòng bỏ qua dòng bận)</span><span class="v">Câu truy vấn khoá dòng tự bước qua các dòng đang bị giao dịch chưa commit khác giữ thay vì đứng chờ, triệt tiêu nghẽn cổ chai khi chọn ghế Best-Available.</span></div>
  <div class="kv"><span class="k">Lock convoy (đoàn tàu chờ khoá)</span><span class="v">Hiện tượng hàng loạt giao dịch xếp hàng nối đuôi chờ cùng một dòng bị khoá, làm sụt thông lượng và tràn sạch pool kết nối CSDL.</span></div>
  <div class="kv"><span class="k">Conditional UPDATE (cập nhật có điều kiện)</span><span class="v">Lệnh đơn <code>UPDATE ... WHERE available &gt;= qty RETURNING</code> vừa kiểm tra vừa trừ kho nguyên tử trong 1 vòng đi-về, tránh bão xung đột version giả.</span></div>
  <div class="kv"><span class="k">Canonical lock ordering (thứ tự khoá chuẩn)</span><span class="v">Khoá tập dòng mục tiêu trong một câu đơn bảng <code>ORDER BY seat_code ASC FOR UPDATE</code> (không dùng <code>LIMIT</code>/join) để vòng chờ không thể xảy ra nếu mọi đường code tuân thủ.</span></div>
  <div class="kv"><span class="k">Exclusion constraint (ràng buộc loại trừ)</span><span class="v">Ràng buộc dùng chỉ mục GiST trong PostgreSQL bảo đảm không có hai dòng hoạt động nào đồng thời thoả cặp toán tử xung đột (cùng tài nguyên <code>=</code> và giao nhau về thời gian <code>&amp;&amp;</code>).</span></div>
  <div class="kv"><span class="k">Half-open interval [start, end) (khoảng nửa mở)</span><span class="v">Khoảng thời gian gồm điểm đầu <code>start</code> và bỏ điểm cuối <code>end</code>, cho phép đặt liền kề <code>[09:00, 11:00)</code> và <code>[11:00, 13:00)</code> mà không báo trùng biên.</span></div>
  <div class="kv"><span class="k">SQLSTATE 23505 / 23P01 / 55P03 (mã lỗi đồng thời PG)</span><span class="v">Bộ ba mã lỗi chuẩn PostgreSQL cho vi phạm duy nhất (<code>23505</code>), vi phạm loại trừ (<code>23P01</code>) và hết thời gian chờ khoá (<code>55P03</code>) — cần dịch sang <code>409</code>/thử lại, không trả <code>500</code>.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Không bao giờ giao tính đúng tồn kho cho riêng tầng app hay khoá Redis:</strong> Khoá Redis chỉ là hợp đồng thuê có hạn phục vụ hiệu quả; ràng buộc trong CSDL (Partial <code>UNIQUE</code>, <code>CHECK</code>, <code>EXCLUDE</code>) mới là tuyến phòng thủ cuối không thể bị vòng qua.</li>
  <li><strong>Giữ thời gian giữ khoá thuần SQL:</strong> Theo Định luật Little (<code>1.000 / W_ms</code>), lỡ gọi API thanh toán 250 ms bên trong giao dịch giữ khoá dòng sẽ bóp trần một dòng nóng xuống còn <code>4,0 ghi/giây</code> — luôn <code>COMMIT</code> bước giữ chỗ trước rồi mới gọi cổng thanh toán.</li>
  <li><strong>Chọn đúng vũ khí CSDL theo hình dạng tồn kho:</strong> Partial <code>UNIQUE</code> (kèm <code>ON CONFLICT ... WHERE</code> khớp điều kiện hoặc bắt <code>23505</code>) cho ghế tự chọn, <code>FOR UPDATE SKIP LOCKED</code> cho ghế Best-Available và job quét hết hạn (xoá bỏ lock convoy — tốc độ tăng thực tế trên PG tuỳ tải), Conditional <code>UPDATE ... WHERE available &gt;= qty</code> chia bucket cho vé GA (đánh bại khoá lạc quan <code>version</code> khi tranh chấp cao), và <code>EXCLUDE USING gist</code> cho khoảng thời gian liên tục.</li>
  <li><strong>Chống deadlock bằng thiết kế thay vì retry mù:</strong> Khoá chọn nhiều ghế trong một câu đơn bảng <code>WHERE seat_code = ANY($1) ORDER BY seat_code ASC FOR UPDATE</code> (không ghép <code>LIMIT</code>/join) ở mọi đường code, đặt <code>lock_timeout</code> + <code>idle_in_transaction_session_timeout</code> chỉnh theo p99 thực tế và <code>ROLLBACK</code> cả nhóm nếu thiếu dù chỉ 1 ghế.</li>
  <li><strong><code>UNIQUE(room_id, start, end)</code> không bao giờ chặn được lịch chồng giờ:</strong> Với phòng lab và thiết bị LabFlow, dùng khoảng nửa mở <code>tstzrange(start_at, end_at, &apos;[)&apos;)</code> kèm <code>EXCLUDE USING gist ... WHERE (status IN (&apos;HELD&apos;, &apos;CONFIRMED&apos;))</code> trên bảng thường (muốn dùng bảng partitioned thì cần PG 17+ và cột chia mảnh so bằng <code>=</code>), xử lý trùng bằng <code>ON CONFLICT [ON CONSTRAINT &lt;tên&gt;] DO NOTHING</code> (ràng buộc không deferrable, <code>0</code> dòng = trùng) hoặc bắt mã <code>23P01 → 409</code> (vì <code>ON CONFLICT</code> không <code>DO UPDATE</code> được và không suy ra arbiter từ danh sách cột cho <code>EXCLUDE</code>).</li>
  <li><strong>Luôn ghép kiểm soát đồng thời trong CSDL với kiểm soát lượt vào ở biên:</strong> Dù SQL sắc đến đâu vẫn cần chốt chặn trước cơn lũ phút mở bán — ở <a href="/courses/system-design/learn?lessonSlug=sysd-9-3-hang-cho">Bài 9.3</a> chúng ta xây phòng chờ ảo đứng trước lõi tồn kho này.</li>
</ul>

<a class="link-card" href="https://www.postgresql.org/docs/current/explicit-locking.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu PostgreSQL — Explicit Locking (Khoá tường minh)</span><span class="lc-sub">Tài liệu chính thức về khoá dòng, FOR UPDATE, NOWAIT, SKIP LOCKED, phát hiện deadlock và lock_timeout.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu PostgreSQL hiện hành (Constraints, Range Types &amp; btree_gist)</span><span class="lc-sub">Sổ tay chính thức cho Partial Unique Index, ràng buộc CHECK, kiểu khoảng tstzrange nửa mở và EXCLUDE USING gist.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders&apos; Library — Timeouts, Retries, and Backoff with Jitter</span><span class="lc-sub">Kinh nghiệm production chống bão thử lại (retry storm) khi gặp xung đột khoá hoặc lock_timeout dưới tải cao.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Tài liệu API Node.js (node:sqlite)</span><span class="lc-sub">Tài liệu chính thức cho DatabaseSync tích hợp sẵn trong Node dùng để chạy toàn bộ demo ràng buộc và giao dịch tại máy.</span></span>
</a>
</div>
`,
    },
    {
      title: "9.3 — Virtual waiting rooms and admission control|||9.3 — Phòng chờ ảo và kiểm soát lượt vào",
      slug: "sysd-9-3-hang-cho",
      type: "LESSON",
      isFreePreview: true,
      description: "Thiết kế phòng chờ ảo và kiểm soát lượt vào cho đợt mở bán vé và LabFlow: tính sức chứa bằng Định luật Little, token vào hàng ký HMAC-SHA256 chống giả mạo và dùng một lần, phòng thủ chống bot nhiều tầng không chặn oan Wi-Fi trường, kiến trúc Cloudflare Waiting Room so với tự dựng, và đánh đổi giữa công bằng với thông lượng bằng điều khiển thích ứng AIMD.",
      content: `
${G09_3}
<div class="ml-en">
<span class="eyebrow">Chapter 9 · Lesson 9.3 · Case study: ticket booking without double-booking</span>
<h2>Absorbing a 300,000-user drop before it touches your database: virtual waiting rooms, signed queue tokens, bot funnels, and adaptive admission control</h2>
<p class="lead">In <a href="/courses/system-design/learn?lessonSlug=sysd-9-1-bai-toan">Lesson 9.1</a> you quantified the flash-sale spike, and in <a href="/courses/system-design/learn?lessonSlug=sysd-9-2-chong-trung">Lesson 9.2</a> you armed PostgreSQL with Partial <code>UNIQUE</code> indexes, <code>SKIP LOCKED</code>, sharded conditional <code>UPDATE</code>s, and Exclusion constraints so it never sells the same seat twice. Yet even a bullet-proof database core still has a finite ceiling — say 1,000 to 2,000 concurrent active checkout sessions. If 300,000 browsers slam into Express and PostgreSQL at 08:00:00, your connection pool, TLS handshakes, and RAM collapse long before a single SQL constraint gets to run. This lesson builds the <strong>outer shock absorber</strong> sitting in front of your booking core: calculating waiting-room capacity and polling bandwidth with Little&apos;s Law, signing stateless <strong>HMAC-SHA256 queue tokens</strong> and single-use admission passes, filtering bots across four layers without false-banning students on shared campus Wi-Fi, evaluating <strong>Cloudflare Waiting Room</strong> versus self-built architectures, and balancing <strong>fairness versus throughput</strong> with adaptive AIMD admission control.</p>

<div class="callout ok"><p>↪ Already covered in earlier courses (not repeated here — review if you want the foundations):</p><ul><li><a href="/courses/api-design/learn?lessonSlug=api-8-4-kha-dung">API &amp; System Design — 8.5: Availability in the contract (1/2): SLOs, error budgets, and load shedding</a>: why fast <code>HTTP 503</code> load shedding stops a server from burning CPU on timed-out requests.</li><li><a href="/courses/api-design/learn?lessonSlug=api-5-3-rate-limit">API &amp; System Design — 5.3: Rate limiting and quotas</a>: token buckets, <code>RateLimit</code> headers, and proxy IP traps.</li><li><a href="/courses/authentication/learn?lessonSlug=auth-3-2-thuoc-tinh-cookie">Authentication — 3.2: Cookie attributes and what they actually block</a> and <a href="/courses/web-security/learn?lessonSlug=sec-4-2-phien">Web Security — 4.2: Secure sessions and cookies</a>: how <code>HttpOnly</code>, <code>Secure</code>, and <code>SameSite</code> protect browser cookies.</li></ul><p>This lesson goes deeper into <strong>flash-sale traffic shaping and admission control</strong>: why <code>429</code> and <code>503</code> fail real fans when 300,000 distinct users arrive at once, how stateless edge queue tokens keep origin polling near zero, how four-layer bot defense separates scalpers from shared campus NAT, how Cloudflare Waiting Room works under the hood, and how adaptive AIMD controllers prevent cascading 5xx collapses during payment slowdowns.</p></div>

<p>In this course, this lesson builds on the multi-layer proxy and shared-NAT insights from <a href="/courses/system-design/learn?lessonSlug=sysd-5-4-dat-dau">Lesson 5.4</a> and protects the front door of the inventory core you hardened in <a href="/courses/system-design/learn?lessonSlug=sysd-9-2-chong-trung">Lesson 9.2</a>. Once a user passes through the admission gate and holds a seat, <a href="/courses/system-design/learn?lessonSlug=sysd-9-4-thanh-toan-giu-cho">Lesson 9.4</a> wires the checkout session to external payment gateways with timeouts and automatic refunds, and <a href="/courses/system-design/learn?lessonSlug=sysd-9-5-lab">Lesson 9.5</a> combines the entire chapter into a graded hands-on lab.</p>

<h3>1. Numbers first, diagrams second: why a virtual waiting room is neither a rate limiter nor plain load shedding</h3>

<p>Many engineers hear &quot;too much traffic at 08:00:00&quot; and immediately reach for either a rate limiter (<code>429 Too Many Requests</code>) or a load shedder (<code>503 Service Unavailable</code>). Both tools are essential — and both fail catastrophically as the primary user experience for a ticket drop or a university course-registration opening.</p>

<p><strong>Three everyday analogies that separate the three traffic-control mechanisms:</strong></p>
<ul>
  <li><strong>Rate limiter (<code>429</code>) = A turnstile counting clicks per person:</strong> It stops one rude customer from walking through the door 100 times per minute. It does <em>nothing</em> when 300,000 polite, separate customers each knock on the door exactly once at the same second — your dining hall still overflows.</li>
  <li><strong>Load shedding (<code>503</code>) = A bouncer shouting &quot;Full! Come back later!&quot;:</strong> The kitchen stays alive, which is great for stability. For customers, however, it turns buying a ticket into an F5-mashing lottery: scripts that retry every 50 milliseconds grab the vast majority of freed slots while humans give up.</li>
  <li><strong>Virtual Waiting Room + Admission Control = A bank ticket dispenser plus a clerk calling &quot;Now serving #101–#120&quot;:</strong> Everyone gets a signed queue number outside the building, waits calmly in a cheap waiting hall (the CDN/edge), and enters the actual counter only as fast as the clerks inside can finish checkout.</li>
</ul>

<div class="callout warn"><p><strong>Two verified real-world lessons &amp; one hard platform constraint:</strong></p><ul><li><strong>Ticketmaster — Taylor Swift Eras Tour presale (15 November 2022):</strong> Even with a virtual queue in place, an enormous surge of fans combined with bot and scalper traffic overwhelmed the queue and checkout experience, forcing cancellation of the public on-sale. The lesson is sharp: <strong>a waiting room without strong bot filtering and decoupled edge polling simply turns into a waiting room packed with bots.</strong></li><li><strong>Slack global incident &quot;2-22-22&quot; (22 February 2022 — official Slack Engineering postmortem):</strong> When a cache-hit collapse and reconnecting clients triggered a scatter-query boot storm against Vitess/MySQL, Slack&apos;s engineers stabilized the system by <strong>throttling (admission-controlling) incoming client boot traffic at the API layer</strong> to protect already-connected sessions. Admission control is not only for concerts — it is a core SRE survival tool for any service facing reconnect or login storms.</li><li><strong>Cloudflare ~100–125 second request timeout (<code>HTTP 524</code>) on <code>cuongthai.com</code>:</strong> On real Cloudflare-fronted stacks (including <code>cuongthai.com</code>), any HTTP request held open longer than roughly 100–125 seconds is severed with <code>524 A Timeout Occurred</code>. Therefore, you <strong>cannot</strong> build a virtual waiting room by holding Express/nginx HTTP connections open for 15 minutes waiting for a free slot. A waiting room must respond immediately with a lightweight page or JSON status plus a signed queue token, and let the client re-check periodically with jitter.</li></ul></div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 · Edge &amp; Bot Funnel</span><span class="lz-v">CDN PoPs terminate TLS, serve static waiting-room HTML/JS, run invisible challenges (e.g., Turnstile), and score signals before a single byte hits your VPS or cloud VPC.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · Virtual Waiting Room</span><span class="lz-v">Issues a signed <code>QUEUED</code> cookie carrying a queue rank (<code>seq</code> or a randomized rank key) and serves a single edge-cached <code>serving_seq</code> frontier (TTL 5 s) so 300,000 polling browsers generate almost zero origin traffic.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · Admission Gate &amp; Controller</span><span class="lz-v">Promotes users whose <code>seq &lt;= serving_seq</code> into short-lived, single-use <code>ADMITTED</code> passes (<code>jti</code>) while an adaptive AIMD loop tunes admission rate from origin <code>p99</code> and active checkout count.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 · Protected Booking Core</span><span class="lz-v">Your Express/Spring Boot checkout API and PostgreSQL database from <a href="/courses/system-design/learn?lessonSlug=sysd-9-2-chong-trung">Lesson 9.2</a> run smoothly inside their Little&apos;s Law envelope (e.g., <code>&lt; 50%</code> connection pool) with zero double-bookings.</span></div>
</div>

<table>
  <thead>
    <tr>
      <th>Criterion</th>
      <th>Rate Limiter (<code>429</code>)</th>
      <th>Load Shedding (<code>503</code>)</th>
      <th>Virtual Waiting Room (<code>200/202</code>)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Primary goal</strong></td>
      <td>Cap requests per single actor (IP, API key, user)</td>
      <td>Protect origin CPU/DB when global concurrency hits ceiling</td>
      <td>Order a massive crowd of distinct users into a steady drip into origin</td>
    </tr>
    <tr>
      <td><strong>Under 300,000 unique users</strong></td>
      <td>Fails — every user is within their personal quota</td>
      <td>Protects origin, but triggers a brutal F5 retry storm</td>
      <td>Absorbs spike at edge; origin sees only a flat, safe inflow</td>
    </tr>
    <tr>
      <td><strong>Fairness vs. bots</strong></td>
      <td>Stops single-IP floods, not distributed botnets</td>
      <td>Strongly favors bots (fastest retry script grabs freed slots)</td>
      <td>High when combined with pre-queue shuffle + bot funnel</td>
    </tr>
    <tr>
      <td><strong>User experience</strong></td>
      <td>Error banner (&quot;Slow down&quot;)</td>
      <td>Error page (&quot;Try again later&quot;) — high frustration</td>
      <td>Visible queue position, estimated wait, auto-redirect on turn</td>
    </tr>
    <tr>
      <td><strong>When to use</strong></td>
      <td>Every public API endpoint (baseline hygiene)</td>
      <td>Emergency circuit breaker, non-interactive APIs, sudden DB outage</td>
      <td>Planned flash sales, concert drops, multi-university registration openings</td>
    </tr>
  </tbody>
</table>

<p>Now let&apos;s run the numbers before designing any token format. By <strong>Little&apos;s Law</strong> (<code>L = λ × W</code>, from <a href="/courses/system-design/learn?lessonSlug=sysd-1-2-nut-that">Lesson 1.2</a>), your checkout floor behaves like a restaurant with <code>M_active</code> seats (concurrent active checkout sessions your origin can safely serve without DB saturation). If each admitted buyer stays in checkout for an average of <code>T_checkout</code> minutes, your safe steady-state admission rate is fixed by arithmetic:</p>

<p><strong><code>R_admit (users/min) = M_active / T_checkout (min)</code></strong></p>

<p>Suppose your checkout stack safely sustains <code>M_active = 2,000</code> concurrent active sessions and an average buyer spends <code>T_checkout = 5 minutes</code> picking seats and paying. You can admit at most <strong><code>2,000 / 5 = 400 users/minute</code> (~6.7 users/second)</strong> — not 10,000/second! Demo 1 (<code>chay/sysd-9-3-hang-cho/01-uoc-luong-phong-cho-va-cong-bang.mjs</code>) models this Little&apos;s Law sizing, polling QPS, and queue RAM footprint across three scales (Part A):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-9-3-hang-cho/01-uoc-luong-phong-cho-va-cong-bang.mjs (Part A excerpt)</span>
const admitPerMin = sc.activeCap / CHECKOUT_MIN;           <span class="tok-comment">// Little&apos;s Law: M_active / T_checkout</span>
const maxWaitMin = sc.queued / admitPerMin;                <span class="tok-comment">// worst-case wait for last person in line</span>
const naivePollQps = sc.queued / NAIVE_POLL_SEC;           <span class="tok-comment">// polling origin directly every 2s</span>
const smartEdgeQps = sc.queued / SMART_POLL_SEC;           <span class="tok-comment">// polling edge every 15s with jitter</span>
const originPollQps = Math.min(smartEdgeQps, EDGE_POPS / EDGE_CACHE_SEC); <span class="tok-comment">// edge-cached serving_seq</span>
const ramMb = (sc.queued * BYTES_PER_ENTRY) / (1024 * 1024);</code></pre>

<p>Model estimation output run on the authoring machine (macOS arm64, Node v26.8.1 — all inputs in Part A are explicit back-of-the-envelope assumptions that you can override via environment variables):</p>

<div class="out">=== PHAN A: UOC LUONG PHONG CHO AO &amp; POLLING (DINH LUAT LITTLE: M_active = R_admit * T_checkout) ===
Gia dinh: T_checkout = 5 phut | poll ngay tho = 2s | poll jitter = 15s | Edge cache = 5s (40 PoP) | 120 B/slot
Kich ban                     | ActiveCap | R_admit/p | Cho cuoi hang | Poll ngay tho | Poll Edge-&gt;Origin | RAM Queue
------------------------------------------------------------------------------------------------------------------
LabFlow 1 truong (2.5k SV)   |       250 |      50/m |     50.0 phut |       1,250/s |             8.0/s |   0.29 MB
San van dong (50k fan)       |     1,000 |     200/m |    250.0 phut |      25,000/s |             8.0/s |   5.72 MB
Sieu concert (300k + bot)    |     2,000 |     400/m |    750.0 phut |     150,000/s |             8.0/s |  34.33 MB
=&gt; Sieu concert 300k nguoi: poll 2s thang origin = 150,000 req/s (336.0 Mbps JSON vao VPS -&gt; SAP ORIGIN!).
=&gt; Poll 15s co jitter + cache serving_seq 5s tai 40 Edge PoP: Edge hap thu 20,000 req/s (44.8 Mbps), origin chi nhan 8.0 req/s (17.9 Kbps) — giam 18,750x!</div>

<div class="callout warn"><p><strong>Four architectural revelations from those numbers:</strong></p><ol><li><strong>The queue data itself is tiny — polling is the real monster:</strong> Storing 300,000 queue slots at 120 bytes each takes only <strong><code>34.33 MB</code> of RAM</strong> — trivial even for a small Redis instance. Yet if those 300,000 browsers poll your origin every 2 seconds, they unleash <strong><code>150,000 req/s</code> (<code>336.0 Mbps</code> of JSON)</strong> straight at your backend!</li><li><strong>Caching one global <code>serving_seq</code> integer at the Edge collapses origin load by <code>18,750×</code>:</strong> Instead of asking PostgreSQL &quot;what is user #214,882&apos;s exact rank?&quot; on every poll, the origin exposes ONE cacheable JSON file (<code>{ &quot;serving_seq&quot;: 5050, &quot;sold_out&quot;: false, &quot;rate_per_min&quot;: 400 }</code>) with <code>Cache-Control: public, max-age=5</code>. Across 40 Edge PoPs, the origin receives at most <code>40 / 5 = 8.0 req/s</code> (<code>17.9 Kbps</code>) regardless of whether 50,000 or 300,000 people are waiting! (Practical trap: Cloudflare does <strong>not</strong> cache JSON or HTML by default, so the header alone is not enough. Create a Cache Rule for this path, then confirm with <code>curl -I</code> that <code>cf-cache-status</code> says <code>HIT</code>.)</li><li><strong>Why &quot;750 minutes&quot; (12.5 hours) for the back of the line is a UX alarm, not a real wait:</strong> Nobody stays on a checkout page for 12.5 hours — that figure is the raw drain time if tickets were infinite and nobody left. That is exactly why production waiting rooms <strong>display an honest estimated wait time</strong>, let latecomers leave freely, and <strong>trigger <code>sold_out: true</code> early</strong> (once inventory is gone or the queue ahead far exceeds remaining tickets) instead of stranding hundreds of thousands of users.</li><li><strong>Know when you do NOT need a waiting room:</strong> For LabFlow at a single campus (2,500 students), if your checkout flow is lightweight and takes 15 seconds rather than 5 minutes, 250 concurrent slots clear 1,000 students/minute — you finish in 2.5 minutes with Lesson 9.2&apos;s DB constraints alone. Only pay the UX and engineering cost of a waiting room when peak demand exceeds origin capacity by multiples and checkout takes minutes.</li></ol></div>

<p><strong>Don&apos;t forget the second bottleneck — the 08:00:00 Join Storm (<code>POST /queue/join</code>):</strong> Even after you cache polling down to <code>8 req/s</code>, what happens at 08:00:00 if 300,000 people click &quot;Join Queue&quot; inside a 10-second burst? That is <strong><code>300,000 / 10 s = 30,000 req/s</code></strong> (or <code>60,000 req/s</code> in a 5-second spike) of <em>uncacheable</em> write requests! If every join hits your origin Express API to run a central <code>Redis INCR</code>, your origin dies on <em>join</em> before a single poll happens. Production waiting rooms absorb the join storm in two complementary ways: (1) <strong>spread joins across a 15-minute pre-queue lobby</strong> (<code>300,000 / 900 s ≈ 333 req/s</code> average — nearly <code>90×</code> lower peak pressure), and (2) <strong>mint queue tokens directly inside Edge Workers without a central counter</strong>, either by issuing a cryptographically random rank key locally or by leasing pre-allocated sequence <em>blocks</em> (e.g., 1,000 IDs per PoP per lease → only <code>300</code> coordinator calls for 300,000 users instead of 300,000 central <code>INCR</code>s).</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — letting the waiting room DDoS your own origin via uncached status polling.</strong> A classic self-built waiting room failure happens when a team writes <code>GET /api/queue/my-position</code> in Express, queries <code>ZRANK queue:event1 userId</code> in Redis on every request, and puts <code>setInterval(fetchStatus, 2000)</code> in React. At 100,000 queued users, your &quot;protective&quot; waiting room fires 50,000 uncached requests/second at Express — killing the exact VPS you were trying to protect! <strong>Fix:</strong> separate the <em>personal rank</em> (stored once inside a signed cookie when joining) from the <em>global frontier</em> (<code>serving_seq</code>, cached publicly at the CDN/edge for 5–10 seconds), and add random polling jitter (e.g., <code>15s ± 3s</code>) so browsers never poll in synchronized spikes.</p></div>

<h3>2. Queue tokens: stateless edge verification, tamper resistance, and single-use admission passes</h3>

<p>How does an Edge PoP know that user #5,000 is really #5,000 — and did not edit their cookie to #1 — without calling PostgreSQL or Redis on every poll? By splitting the waiting-room lifecycle into <strong>two cryptographically signed tokens</strong>, both signed with <strong>HMAC-SHA256</strong> (a symmetric message authentication code shared between your Edge and Origin via secret rotation):</p>

<ol>
  <li><strong><code>QUEUED</code> Token (long-lived, stateless):</strong> Minted once a user&apos;s queue rank is finalized. Contains <code>{ v, kid, eventId, userId, seq, state: &apos;QUEUED&apos;, fp, iat, exp }</code> signed with HMAC-SHA256 and stored in an <code>HttpOnly; Secure; SameSite=Lax</code> cookie. On every poll, the Edge verifies the signature in memory and checks <code>token.seq &lt;= serving_seq</code> — <strong>zero database hits</strong>.</li>
  <li><strong><code>ADMITTED</code> Pass (short-lived, single-use):</strong> The moment <code>token.seq &lt;= serving_seq</code>, the Edge promotes the user by minting a fresh <code>ADMITTED</code> pass with a short entry window (e.g., <code>admit_ttl = 120 seconds</code>) and a unique <code>jti</code>, bound to the user&apos;s <code>userId</code> and <code>fp</code>. When the user enters checkout, the Origin verifies the HMAC signature, checks the binding, and atomically records <code>jti</code> in a SQL <code>UNIQUE</code> table (or Redis <code>SET NX</code>) so the pass works <strong>exactly once</strong>.</li>
</ol>

<p><strong>Quick field &amp; storage glossary (so no shorthand goes unexplained):</strong> <code>v</code> = token schema version; <code>kid</code> = <strong>Key ID</strong> (identifies which secret in the key ring signed this token); <code>seq</code> = queue rank/number; <code>fp</code> = <strong>browser/session fingerprint hash</strong> (binds the pass to the original session); <code>iat</code>/<code>exp</code> = issued-at and expiration Unix timestamps; <code>jti</code> = <strong>JWT ID</strong> (unique one-time identifier for each <code>ADMITTED</code> pass); SQL <code>UNIQUE</code> = database constraint that rejects duplicate inserts atomically; Redis <code>SET NX</code> = atomic &quot;Set if Not Exists&quot; command that succeeds only the first time a <code>jti</code> is seen.</p>

<div class="callout ok"><p><strong>Reconciling signed <code>seq</code> with the 08:00:00 pre-queue lottery (avoiding a subtle self-contradiction):</strong> If a <code>QUEUED</code> cookie already stamped a monotonic arrival <code>seq</code> at 07:50, shuffling the pre-queue lobby at 08:00:00 would make the old <code>seq</code> inside users&apos; cookies wrong — and Edge checks <code>token.seq &lt;= serving_seq</code> would admit the wrong people! Production systems avoid this clash in one of <strong>two clean ways</strong>:</p><ol><li><strong>Option 1 — Two-phase ticket → <code>QUEUED</code> re-issue:</strong> During the pre-queue window (07:45–08:00), issue only a signed <code>PREQUEUE</code> ticket <em>without</em> a <code>seq</code>. At 08:00:00, shuffle all collected tickets (Fisher–Yates) to assign finalized ranks <code>seq = 1..N</code>; on the browser&apos;s next poll after 08:00:00, exchange the <code>PREQUEUE</code> ticket for a newly signed <code>QUEUED</code> cookie carrying that final <code>seq</code> (latecomers arriving after 08:00:00 receive monotonic <code>seq &gt; N</code> directly).</li><li><strong>Option 2 — Random rank key at join (no re-issue, no central counter):</strong> During pre-queue, each Edge Worker assigns a cryptographically random rank key (<code>rankKey</code>, e.g., a uniform 64-bit integer) right inside the <code>QUEUED</code> token at join time — or computes it deterministically at 08:00:00 from a newly published <code>dropSalt</code> — and advances a global <code>serving_key</code> frontier across that random key space (<code>token.rankKey &lt;= serving_key</code>).</li></ol></div>

<p><strong>Everyday analogy:</strong> Your <code>QUEUED</code> token is the numbered paper stub from the bank dispenser stamped with an anti-counterfeit watermark. Anyone at the door can glance at the watermark and the display board (&quot;Now serving #5,050&quot;) in half a second without calling the back office. When your number is called, the usher punches a hole in your ticket and hands you a single-use counter slip (<code>ADMITTED</code> pass with <code>jti</code>) that expires in 2 minutes and has your name written on it so you cannot photocopy it for 10 friends.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1 · Join</span><span class="lz-t">Pass bot funnel &amp; get rank</span><span class="lz-d">User passes Turnstile + <code>UNIQUE(event_id, user_id)</code>; server issues either a <code>PREQUEUE</code> ticket (re-issued with final <code>seq</code> after 08:00 shuffle) or a <code>QUEUED</code> cookie with a random rank key / post-open <code>seq</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2 · Edge Poll</span><span class="lz-t">Stateless check (0 DB hits)</span><span class="lz-d">Browser polls every <code>15s ± jitter</code>. Edge verifies HMAC signature and compares <code>token.seq &lt;= cached_serving_seq</code> in memory.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3 · Promote</span><span class="lz-t">Mint short-lived ADMITTED pass</span><span class="lz-d">Once <code>seq &lt;= serving_seq</code>, Edge issues an <code>ADMITTED</code> token carrying unique <code>jti</code>, <code>fp</code> hash, and <code>exp = now + 120s</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4 · Verify &amp; Bind</span><span class="lz-t">Origin validates signature &amp; owner</span><span class="lz-d">Origin checks HMAC using <code>timingSafeEqual</code>, confirms <code>now &lt;= exp</code>, and verifies <code>userId</code> + <code>fp</code> match the authenticated session.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5 · Consume Once</span><span class="lz-t">Atomic single-use jti insert</span><span class="lz-d">Origin inserts <code>jti</code> into <code>consumed_passes</code> (or Redis <code>SET NX</code>). Any replay hits <code>UNIQUE</code> and returns <code>HTTP 409</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 6 · Active Checkout</span><span class="lz-t">Mint checkout session</span><span class="lz-d">Origin opens a bounded active checkout session (e.g., 10 min) and lets the user hold seats via Lesson 9.2&apos;s database constraints.</span></div>
</div>

<p>Why use <strong><code>crypto.timingSafeEqual</code></strong> instead of <code>expectedSig === actualSig</code>? Because a plain string comparison returns on the first mismatched byte, leaking timing side-channel information across thousands of guesses; <code>timingSafeEqual</code> always compares every byte in constant time. And why include a <strong><code>kid</code> (Key ID)</strong> field inside the payload? So you can rotate signing secrets mid-event (start signing new tokens with <code>k2</code> while still accepting <code>k1</code> during the grace window, then drop <code>k1</code>) with <strong>zero downtime</strong> and without kicking 200,000 waiting fans out of line!</p>

<p>Let&apos;s verify all attack, malformed-input, and key-rotation scenarios live — plus benchmark single-thread HMAC-SHA256 verification speed — with Demo 2 (<code>chay/sysd-9-3-hang-cho/02-token-hang-cho-hmac-va-chong-gian-lan.mjs</code>). <strong>Runtime note:</strong> this implementation uses Node.js <code>node:crypto</code> (<code>createHmac</code>, <code>timingSafeEqual</code>) and <code>Buffer</code> for local study and Origin verification; inside an Edge runtime such as <strong>Cloudflare Workers</strong>, use the standard Web Crypto API (<code>crypto.subtle.verify</code> with HMAC) instead of Node&apos;s <code>createHmac</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-9-3-hang-cho/02-token-hang-cho-hmac-va-chong-gian-lan.mjs (Node.js learning excerpt)</span>
function verifyToken(token, nowSec) {
  const parts = String(token).split(&apos;.&apos;);
  if (parts.length !== 2) return { ok: false, code: 400, reason: &apos;MALFORMED_TOKEN&apos; };
  const [body, sigB64] = parts;

  let payload;
  try {
    payload = JSON.parse(Buffer.from(body, &apos;base64url&apos;).toString(&apos;utf8&apos;));
  } catch {
    return { ok: false, code: 400, reason: &apos;MALFORMED_TOKEN&apos; };
  }
  if (!payload || typeof payload !== &apos;object&apos; || typeof payload.kid !== &apos;string&apos;) {
    return { ok: false, code: 400, reason: &apos;MALFORMED_TOKEN&apos; };
  }

  <span class="tok-comment">// Only read payload.kid from unverified input to look up a key in our fixed keyRing;</span>
  <span class="tok-comment">// never trust seq, userId, state, or exp until timingSafeEqual succeeds!</span>
  const secret = keyRing.get(payload.kid);
  if (!secret) return { ok: false, code: 403, reason: &apos;REVOKED_OR_UNKNOWN_KID&apos; };

  const expectedSig = crypto.createHmac(&apos;sha256&apos;, secret).update(body).digest();
  const actualSig = Buffer.from(sigB64, &apos;base64url&apos;);
  if (expectedSig.length !== actualSig.length || !crypto.timingSafeEqual(expectedSig, actualSig)) {
    return { ok: false, code: 403, reason: &apos;INVALID_SIGNATURE&apos; };
  }
  if (nowSec &gt; payload.exp) return { ok: false, code: 410, reason: &apos;ADMISSION_EXPIRED&apos; };
  return { ok: true, payload };
}</code></pre>

<p>Notice two defensive details in <code>verifyToken</code>: wrapping <code>JSON.parse</code> in <code>try/catch</code> ensures garbage strings return a clean <code>400 MALFORMED_TOKEN</code> instead of crashing the handler, and reading <code>payload.kid</code> before signature verification is safe <em>only</em> because it performs an exact lookup against a fixed server-side <code>keyRing</code> map — no other payload field (<code>seq</code>, <code>userId</code>, <code>state</code>, <code>exp</code>) is ever trusted until <code>timingSafeEqual</code> passes.</p>

<p>Real execution output measured on the authoring machine (macOS arm64, Node v26.8.1 — one run; verification throughput on your machine will vary with CPU architecture and Node version):</p>

<div class="out">=== PHAN 1: VONG DOI TOKEN HANG CHO &amp; 6 KICH BAN TAN CONG / XOAY KHOA ===
1. Poll hop le (seq=5000, serving=4200)       -&gt; STAY_IN_QUEUE | con truoc mat=800 | DB hits=0
2. Tan cong nhay coc (sua seq 5000 -&gt; 1)      -&gt; HTTP 403 INVALID_SIGNATURE
2b. Token rac (payload khong phai JSON)       -&gt; HTTP 400 MALFORMED_TOKEN
3. Den luot (seq=5000 &lt;= serving=5050)        -&gt; PROMOTE_TO_CHECKOUT | DB hits=0 | admitTTL=120s
4. Chia se/ban lai pass sang may khac         -&gt; HTTP 403 BINDING_MISMATCH
5a. Chu that dung pass lan 1                  -&gt; HTTP 200 CHECKOUT_SESSION_CREATED
5b. Replay dung lai cung pass lan 2           -&gt; HTTP 409 PASS_ALREADY_USED
6. Vao cua tre 135s (qua admitTTL=120s)     -&gt; HTTP 410 ADMISSION_EXPIRED
7. Xoay khoa k1 -&gt; k2: luc chuyen k1=true, k2=true | sau khi thu hoi k1 -&gt; HTTP 403 REVOKED_OR_UNKNOWN_KID
=&gt; Kiem toan SQLite: tong pass da tieu thu = 1 (dung 1 luot hop le, 0 replay lot qua).

=== PHAN 2: DO TOC DO XAC MINH HMAC-SHA256 (50,000 LUOT, 1 LUONG NODE.JS) ===
Hop le          : 50,000 / 50,000
Thoi gian chay  : 693.1 ms
Toc do 1 luong  : 72,144 verify/giay (13.86 us/luot)
=&gt; Tren 1 luong Node.js (node:crypto), xac minh HMAC khong cham PostgreSQL rat nhe; tren Cloudflare Workers dung Web Crypto (crypto.subtle.verify) va khong suy thang con so nay sang Worker.</div>

<p>Look at Part 2: on a single Node.js thread on the authoring machine, full JSON parse + HMAC-SHA256 + <code>timingSafeEqual</code> verification ran at <strong><code>72,144 verifications/second</code> (<code>13.86 µs</code> per check)</strong> with zero database queries! Keep the scope honest: that number applies strictly to Node.js <code>node:crypto</code> on this CPU — do <strong>not</strong> extrapolate it directly to Cloudflare Workers (which run Web Crypto <code>crypto.subtle.verify</code> inside V8 isolates with their own CPU budget). The takeaway still holds: stateless cryptographic verification is orders of magnitude cheaper than hitting PostgreSQL on every poll.</p>

<h3>3. Multi-layered bot defense: why a lone CAPTCHA fails and how not to ban campus Wi-Fi</h3>

<p>If your waiting room hands out queue tokens to anyone who clicks a button, scalpers will not wait like humans — they will spin up 500 headless browsers on cheap cloud VMs and grab the bulk of the front of the line. Yet the knee-jerk fix (&quot;slap an image CAPTCHA and an IP rate limit on the page&quot;) backfires in two ways:</p>

<ol>
  <li><strong>CAPTCHA farms break lone CAPTCHAs cheaply:</strong> Organized scalping operations route CAPTCHA challenges to low-cost solving APIs or browser extensions that solve image puzzles in a few seconds — often <em>faster</em> than a nervous fan on a phone screen!</li>
  <li><strong>Aggressive IP blocking punishes shared NAT:</strong> As you saw in <a href="/courses/system-design/learn?lessonSlug=sysd-5-4-dat-dau">Lesson 5.4</a>, hundreds of FPTU students on campus Wi-Fi or thousands of Vietnamese mobile users behind 4G CGNAT share <strong>one single public IPv4 address</strong>. Banning an IP because 25 people joined the queue from it locks out an entire university dormitory.</li>
</ol>

<p><strong>Everyday analogy:</strong> If a stadium box office only asks &quot;identify the traffic lights in this picture,&quot; scalpers hire 20 runners to solve the quiz in 3 seconds while genuine fans struggle with blurry photos. Real stadium security uses <strong>four stacked layers</strong>: pre-registration with student/fan ID, an invisible badge check at the outer gate, guards spotting suspicious behavior (a guy carrying 15 phones in a backpack), and a strict rule of &quot;one wristband per verified ID.&quot;</p>

<p>In production, bot defense is about <strong>economics, not magic 100% perfection</strong>: your goal is to push the cost and failure rate of automating a ticket above the scalper&apos;s profit margin while keeping friction near zero for real users. You will study edge bot management and Turnstile internals in detail in the upcoming <a href="/courses/ddos-protection">DDoS Protection &amp; Traffic Defense</a> course (including <a href="/courses/ddos-protection/learn?lessonSlug=ddos-7-4-bot">Bot Fight Mode</a> and <a href="/courses/ddos-protection/learn?lessonSlug=ddos-7-5-turnstile">Cloudflare Turnstile</a>). At the system-design level, combine four layers:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Pre-registration &amp; Verified Identity</div><div class="lz-nsub">For high-demand drops (or LabFlow university SSO), require a logged-in, verified account <em>before</em> drop time and enforce <code>PRIMARY KEY (event_id, user_id)</code> on queue entry — killing &quot;1 account, 100 incognito tabs&quot; farming at the database root.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Server-Verified Invisible Challenge (e.g., Cloudflare Turnstile)</div><div class="lz-nsub">Run non-interactive browser attestation at the edge, then validate the resulting token <strong>server-side</strong> via Turnstile&apos;s <code>siteverify</code> API — checking <code>success</code>, <code>action</code>, <code>hostname</code> (and optional <code>cdata</code>). Cloudflare enforces that each token can only be verified once and expires after 300 seconds (if you build a custom challenge as in Demo 3, keep your own consumed-token table) so <code>curl</code> scripts and replay attacks fail immediately.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Multi-Signal Risk Scoring (Low Weight on Shared IP!)</div><div class="lz-nsub">Combine datacenter ASN (high risk), headless browser/TLS fingerprint anomalies (high risk), inhuman click timing <code>&lt; 30 ms</code> (medium-high), brand-new account age (medium), and shared-IP count (<strong>low weight</strong> so campus NAT students never cross the penalty threshold alone).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Graduated Response: Step-Up or Silent Slow Lane</div><div class="lz-nsub">Never immediately scream <code>403 YOU_ARE_A_BOT_REASON_HEADLESS</code> — that gives bot authors a free test oracle! Instead, route high-risk traffic into a <strong>deprioritized shadow/slow lane</strong> (or issue a harder step-up challenge) so bots burn time while genuine users on clean lanes buy tickets first.</div></div></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — checking Turnstile/CAPTCHA only in React, or forgetting <code>UNIQUE(event_id, user_id)</code> on queue join.</strong> Two bugs appear in student and junior projects all the time: (1) enabling the &quot;Join Queue&quot; button in React once the widget callback fires without verifying the challenge token on the Express/Spring backend — a 3-line <code>curl</code> loop bypasses React completely; and (2) verifying the challenge token on the backend without binding one queue slot per account — allowing one bot operator to solve 20 challenges and hold 20 spots for the same account. Always enforce <strong>server-side single-use challenge verification AND account-level uniqueness</strong> together.</p></div>

<p>Let&apos;s prove this four-layer funnel live in Demo 3 Part A (<code>chay/sysd-9-3-hang-cho/03-chong-bot-va-kiem-soat-luot-vao-thich-ung.mjs</code>) on <code>node:sqlite</code> against five realistic traffic groups — including 30 FPTU students sharing one campus NAT IP (<code>203.0.113.50</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-9-3-hang-cho/03-chong-bot-va-kiem-soat-luot-vao-thich-ung.mjs (Part A excerpt)</span>
function computeRiskScore(req) {
  let score = 0;
  if (req.isDatacenterAsn) score += 45;
  if (req.headlessMarker) score += 40;
  if (req.clickLatencyMs &lt; 30) score += 25;
  if (req.accountAgeDays &lt; 1) score += 15;
  if (req.sharedIpCount &gt; 20) score += 10; <span class="tok-comment">// Campus NAT adds only +10 -&gt; never triggers &gt;= 60 alone!</span>
  return score;
}
<span class="tok-comment">// Layer 1: verifyChallengeOnce() -&gt; Layer 2: risk &gt;= 60 -&gt; SLOW_SHADOW -&gt; Layer 3: PK(event_id, user_id)</span></code></pre>

<p>Real execution output on the authoring machine (macOS arm64, Node v26.8.1, <code>node:sqlite</code>):</p>

<div class="out">=== PHAN A: PHEU CHONG BOT 4 TANG &amp; CHONG CHAN OAN WI-FI TRUONG (NODE:SQLITE) ===
Nhom luu luong                             |   MAIN |   SLOW | Chan Ch. | Chan Dup
----------------------------------------------------------------------------------
1. SV FPTU cung Wi-Fi NAT (30)             |     30 |      0 |        0 |        0
2. Bot curl bo qua Turnstile (40)          |      0 |      0 |       40 |        0
3. Bot replay 1 token Turnstile (25)       |      0 |      1 |       24 |        0
4. 1 TK mo 20 tab gian hang                |      1 |      0 |        0 |       19
5. Bot giai challenge + DC/Headless (35)   |      0 |     35 |        0 |        0
=&gt; SV Wi-Fi NAT vao MAIN: 30/30 (0.0% chan oan!) | Tong hang MAIN = 31 (chi 30 SV + 1 suat dau cua TK multi-tab) | Bot bi chan/tach sang SLOW = 36 + chan o cua.</div>

<p>Read every row carefully: all <strong><code>30/30</code> FPTU students behind one NAT IP</strong> sailed cleanly into the <code>MAIN</code> queue (<strong><code>0.0%</code> false bans</strong>); all <code>40</code> raw <code>curl</code> bots died at Layer 1; <code>24/25</code> challenge-replay bots died at the demo&apos;s consumed-token table (modeling Turnstile&apos;s single-use <code>siteverify</code> enforcement — and even the 1st bot that consumed the token landed in <code>SLOW_SHADOW</code> because of its datacenter ASN + headless score!); the 20-tab account farmer got capped to <code>1</code> legitimate slot with <code>19</code> duplicates rejected by <code>PRIMARY KEY (event_id, user_id)</code>; and all <code>35</code> CAPTCHA-solving datacenter bots were silently diverted to <code>SLOW_SHADOW</code> so they never starve human fans in <code>MAIN</code>.</p>

<h3>4. Cloudflare Waiting Room: how it works at the edge, and managed vs. self-built trade-offs</h3>

<p>Because <code>cuongthai.com</code> already sits behind <strong>Cloudflare (DNS + proxy) → nginx → Docker Compose (6 GB VPS)</strong>, understanding how a managed edge waiting room like <strong>Cloudflare Waiting Room</strong> works is directly relevant to both your own architecture and production companies you will join during OJT.</p>

<p>Instead of letting a traffic wave reach your nginx or Express server, Cloudflare runs the waiting room directly inside its global edge network on any configured hostname and path prefix (for example, <code>tickets.example.com/checkout</code>):</p>

<ul>
  <li><strong><code>__cfwaitingroom</code> cookie:</strong> When a visitor hits the protected route, Cloudflare&apos;s edge checks or issues an encrypted/signed <code>__cfwaitingroom</code> cookie tracking whether the visitor is currently <em>active</em> at the origin or <em>queued</em> in the waiting room, along with their estimated wait time.</li>
  <li><strong><code>total_active_users</code> (Little&apos;s Law <code>M_active</code>):</strong> Maximum concurrent active users allowed inside your origin at once. Once active sessions reach this cap, every additional visitor is held at the edge.</li>
  <li><strong><code>new_users_per_minute</code> (Admission rate <code>R_admit</code>):</strong> Maximum new visitors promoted from the queue into your origin each minute — preventing a thundering herd even when hundreds of active sessions finish simultaneously.</li>
  <li><strong><code>session_duration</code>:</strong> Inactivity timeout (in minutes) after which an active session expires and releases its slot back to the pool (by default, each request refreshes the timer unless <code>disable_session_renewal</code> is enabled to cap total browsing time).</li>
  <li><strong><code>queueing_method</code>, Scheduled Events (pre-queue), &amp; <code>queue_all</code>:</strong> <code>queueing_method</code> supports <code>fifo</code> (arrival order), <code>random</code> (randomized admission), <code>passthrough</code> (bypass on normal days), and <code>reject</code>. <strong>Pre-queueing</strong> is configured via a separate Waiting Room <strong>Event</strong> using <code>prequeue_start_time</code>, <code>event_start_time</code>, and <code>queueing_method: &quot;random&quot;</code> so early arrivals are shuffled fairly when the event starts. By contrast, <code>queue_all: true</code> simply forces <em>every</em> visitor to queue even when active slots are free — treat <code>queue_all</code> as an <strong>emergency brake</strong> (or maintenance hold), not as a toggle that shuffles a pre-queue.</li>
  <li><strong><code>json_response_enabled</code>:</strong> For React SPAs and mobile apps (like Flutter/React Native), sending <code>Accept: application/json</code> lets the edge return structured queue JSON (in-waiting-room flag, wait time, refresh interval) so your app renders a native waiting screen instead of an HTML takeover page.</li>
</ul>

<p>Below is an illustrative Cloudflare Waiting Room API configuration matching the mega-concert numbers from Demo 1 (<strong>note:</strong> this JSON payload is illustrative and is not executed in this lesson — it requires a Cloudflare account with Waiting Room enabled; equivalent token-signing, active-cap, and queue behavior ran live in Demo 1, Demo 2, and Demo 3):</p>

<pre><code class="language-json">{
  "waiting_room": {
    "name": "concert_2026_checkout_room",
    "host": "tickets.example.com",
    "path": "/checkout",
    "total_active_users": 2000,
    "new_users_per_minute": 400,
    "session_duration": 5,
    "disable_session_renewal": false,
    "queueing_method": "fifo",
    "queue_all": false,
    "json_response_enabled": true,
    "default_template_language": "vi-VN"
  },
  "scheduled_event": {
    "name": "concert_2026_drop_0800",
    "prequeue_start_time": "2026-12-15T07:45:00+07:00",
    "event_start_time": "2026-12-15T08:00:00+07:00",
    "event_end_time": "2026-12-15T11:00:00+07:00",
    "queueing_method": "random"
  }
}</code></pre>

<p>When should you <strong>build your own waiting room</strong> (e.g., Cloudflare Workers + Redis + Express/Spring) instead of using Cloudflare Waiting Room out of the box? Whenever your business rules require <em>application-specific</em> state that a generic edge cookie cannot express cleanly: for example, strict <strong>one queue spot per logged-in university ID (<code>UNIQUE(event_id, user_id)</code>)</strong>, weighted VIP/presale membership tiers, or coupling the admission rate dynamically to your PostgreSQL pool utilization via AIMD. In a self-built waiting room, a small atomic Redis Lua script (building on <a href="/courses/system-design/learn?lessonSlug=sysd-5-2-redis-lua">Lesson 5.2</a>) promotes the next batch cleanly while updating the edge-cached <code>serving_seq</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Illustrative Redis Lua admission-promoter snippet (not executed here — no live Redis daemon</span>
<span class="tok-comment">// needed; the same active-slot &amp; AIMD promotion math runs live in Demo 1 &amp; Demo 3)</span>
<span class="tok-comment">// KEYS[1] = &quot;wr:concert:serving_seq&quot;   KEYS[2] = &quot;wr:concert:active_sessions&quot; (ZSET score=expireTs)</span>
<span class="tok-comment">// ARGV[1] = nowSec, ARGV[2] = activeCap, ARGV[3] = maxPromoteThisTick</span>
const LUA_ADVANCE_FRONTIER = [
  &apos;redis.call(&quot;ZREMRANGEBYSCORE&quot;, KEYS[2], &quot;-inf&quot;, ARGV[1])&apos;,
  &apos;local active = redis.call(&quot;ZCARD&quot;, KEYS[2])&apos;,
  &apos;local free = tonumber(ARGV[2]) - active&apos;,
  &apos;if free &lt;= 0 then return {0, tonumber(redis.call(&quot;GET&quot;, KEYS[1]) or &quot;0&quot;), active} end&apos;,
  &apos;local step = math.min(free, tonumber(ARGV[3]))&apos;,
  &apos;local nextSeq = redis.call(&quot;INCRBY&quot;, KEYS[1], step)&apos;,
  &apos;return {step, nextSeq, active}&apos;
].join(&apos;&#92;n&apos;);</code></pre>

<table>
  <thead>
    <tr>
      <th>Trade-off dimension</th>
      <th>Managed (Cloudflare Waiting Room)</th>
      <th>Self-Built (Edge Worker + Redis + Origin)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Time to ship</strong></td>
      <td>Fast — config only (dashboard / Terraform, zero backend rewrite; author&apos;s rough estimate)</td>
      <td>Slower — full engineering build (token signing, key rotation, UI, telemetry, load testing; typically weeks depending on team size — author&apos;s rough estimate)</td>
    </tr>
    <tr>
      <td><strong>Origin blast-radius protection</strong></td>
      <td>Maximum — traffic stops at Cloudflare global PoPs before touching VPS/VPC</td>
      <td>High <em>only if</em> polling runs on Edge Workers/CDN; risky if polling hits VPS</td>
    </tr>
    <tr>
      <td><strong>Custom business rules</strong></td>
      <td>Limited to path/host rules and standard queue methods (custom rules on higher tiers)</td>
      <td>Full control: <code>UNIQUE(event_id, user_id)</code>, VIP weighted lanes, AIMD from PG metrics</td>
    </tr>
    <tr>
      <td><strong>Multi-region consistency</strong></td>
      <td>Handled by Cloudflare edge coordination (eventual convergence across PoPs)</td>
      <td>You must operate global Redis / Durable Objects and handle region failover</td>
    </tr>
    <tr>
      <td><strong>Cost &amp; maintenance profile</strong></td>
      <td>Managed add-on fee (varies by plan/tier); near-zero engineering maintenance</td>
      <td>Low raw infra cost (Redis + Workers), high engineering &amp; on-call maintenance cost</td>
    </tr>
    <tr>
      <td><strong>Best fit</strong></td>
      <td>Small teams, urgent flash sales, protecting a single VPS like <code>cuongthai.com</code> quickly</td>
      <td>Dedicated ticketing platforms, multi-tenant LabFlow with strict SSO per-student rules</td>
    </tr>
  </tbody>
</table>

<h3>5. Fairness versus throughput: naive FIFO, pre-queue randomized lottery, and adaptive AIMD admission control</h3>

<p>Now comes the most subtle engineering trade-off in the entire lesson: <strong>fairness and raw throughput actively pull against each other</strong>. If you optimize only for throughput, bots win everything; if you optimize only for naive FIFO fairness, you still lose to sub-millisecond bots <em>and</em> waste slots on abandoned browser tabs!</p>

<p><strong>Four mechanisms that reconcile fairness and throughput:</strong></p>
<ol>
  <li><strong>Pre-Queue Randomized Lottery + Post-Open FIFO:</strong> Open a pre-queue lobby 15 minutes before the drop (in Cloudflare Waiting Room, configure an Event with <code>prequeue_start_time</code>, <code>event_start_time</code>, and <code>queueing_method: &quot;random&quot;</code>). To keep signed cookies consistent with shuffling (as detailed in Section 2), either issue rankless <code>PREQUEUE</code> tickets during 07:45–08:00 and re-issue signed <code>QUEUED</code> tokens with finalized <code>seq</code> after a Fisher–Yates shuffle (<code>crypto.randomInt</code>) at 08:00:00, <em>or</em> assign a cryptographically random rank key at join time. Clicking at <code>08:00:00.002</code> with a bot gives <strong>zero speed advantage</strong> over a human who showed up at 07:55; anyone arriving <em>after</em> 08:00:00 joins FIFO behind the shuffled batch.</li>
  <li><strong>Breaking Head-of-Line (HoL) Blocking from Ghost Admits:</strong> Suppose 25% of queued humans got tired and closed their tab 10 minutes ago. If your static admission controller calls their number and waits a full 60–120 second grace window before moving on, those dead slots sit empty while live fans wait behind them! Fix: track lightweight <strong>poll recency / heartbeat</strong> (or apply a small measured over-admission factor) so visibly absent tabs do not lock up active checkout slots.</li>
  <li><strong>The &quot;Human Checkout Speed&quot; Paradox:</strong> Bots finish checkout in ~10 seconds; humans take 45–120 seconds reading seat rows and typing 3DS bank OTP codes. That means a bot-dominated queue ironically sells out <em>faster</em> on paper! Never mistake &quot;sold out in 90 seconds&quot; for engineering success — measure <strong>human win rate</strong> alongside slot utilization.</li>
  <li><strong>Adaptive AIMD Admission Control (Additive Increase, Multiplicative Decrease):</strong> Static admission rates (e.g., always 400 users/min) break the instant a downstream dependency hiccups. Suppose your payment gateway slows down 3.5× mid-sale, stretching <code>T_checkout</code> from 40 seconds to 140 seconds. By Little&apos;s Law, keeping <code>R_admit = 400/min</code> immediately overfills your checkout floor 3.5× and triggers cascading <code>502/504</code> timeouts! Borrowing TCP congestion control&apos;s <strong>AIMD</strong> rule: when origin <code>p99</code> is healthy, raise <code>R_admit</code> slowly (<code>+30/min</code>); the instant <code>p99</code> crosses threshold or <code>5xx &gt; 0</code>, slash <code>R_admit</code> in half (<code>× 0.5</code>) immediately!</li>
</ol>

<p>First, inspect Demo 1 Part B&apos;s discrete-event simulation (<code>chay/sysd-9-3-hang-cho/01-uoc-luong-phong-cho-va-cong-bang.mjs</code>) comparing all four admission policies on the exact same 10,000 arrivals (6,000 humans + 4,000 bots) competing for 1,000 tickets:</p>

<div class="out">=== PHAN B: MO PHONG CONG BANG VS THONG LUONG (4 CHINH SACH CHO CUNG MOT DOT MO BAN) ===
Gia dinh: 1,000 ve | 10,000 luot den (6,000 nguoi that + 4,000 bot) | ActiveCap = 120 | bo tab khi cho = 25%
Chinh sach kiem soat            | Nguoi thang | Bot thang | Ti le nguoi | 503 / Ghost | Hieu suat |  Ban het
------------------------------------------------------------------------------------------------------------
1. Chi Load Shedding (503)      |          57 |       943 |        5.7% |   3,739,475 |     99.6% |     101s
2. FIFO thuan (khong xao tron)  |           0 |     1,000 |        0.0% |           0 |     18.0% |     500s
3. Pre-Queue Random + Static    |         662 |       338 |       66.2% |         205 |     73.1% |     620s
4. Random + BotGate + Adaptive  |         914 |        86 |       91.4% |         299 |    100.0% |     582s
=&gt; Chinh sach 1 (chi 503): bot chiem gan het ve (94.3%) va tao 3,739,475 loi 503.
=&gt; Chinh sach 2 (FIFO thuan): bot bam 0-25ms chiem 100.0% ve, nguoi that bi day ra sau.
=&gt; Chinh sach 3 (Pre-Queue Random + Static): ti le nguoi thang tang len 66.2%, nhung 205 slot bo tab gay HoL blocking (ban het trong 620s).
=&gt; Chinh sach 4 (Random + BotGate + Adaptive): nguoi that giu 91.4% ve, hieu suat slot 100.0%, ban sach trong 582s (nhanh hon Static du nguoi that thanh toan cham gap ~7x bot!).</div>

<p>Next, watch Demo 3 Part B (<code>chay/sysd-9-3-hang-cho/03-chong-bot-va-kiem-soat-luot-vao-thich-ung.mjs</code>) inject a sudden <strong>3.5× payment/checkout slowdown</strong> during ticks 20–35 of a 60-tick (10-minute) flash sale, comparing Static Rate (<code>400/min</code>) against an Adaptive AIMD Controller:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-9-3-hang-cho/03-chong-bot-va-kiem-soat-luot-vao-thich-ung.mjs (Part B AIMD rule)</span>
if (adaptive) {
  if (p99Ms &gt; TARGET_P99_MS || err5xx &gt; 0 || loadRatio &gt; 0.85) {
    ratePerMin = Math.max(minRate, Math.floor(ratePerMin * 0.5)); <span class="tok-comment">// Multiplicative Decrease!</span>
  } else if (p99Ms &lt; TARGET_P99_MS * 0.75 &amp;&amp; loadRatio &lt; 0.7) {
    ratePerMin = Math.min(maxRate, ratePerMin + 30);              <span class="tok-comment">// Additive Increase</span>
  }
}</code></pre>

<div class="out">=== PHAN B: STATIC RATE VS ADAPTIVE AIMD KHI CONG THANH TOAN CHAM DOT NGOT (60 TICK x 10s) ===
Gia dinh: Static = 400/phut | Muc tieu p99 &lt;= 180 ms | Su co tick 20..35: checkout cham gap 3.5x
Bo dieu khien                 |  Cho vao | Thanh cong |  Loi 5xx | Ti le 5xx |  p99 dinh | Tick qua tai
------------------------------------------------------------------------------------------------------
1. Static Rate (400/phut)     |    4,020 |      3,708 |      110 |      2.7% |  1,018 ms |        11/60
2. Adaptive AIMD Controller   |    3,672 |      3,434 |        0 |      0.0% |    191 ms |         0/60
Dien bien theo moc thoi gian (tick 15=binh thuong, 22=bat dau cham, 30=giua su co, 45=hoi phuc):
  1. Static Rate (400/phut)   : t15[rate=400/m, p99=58ms, 5xx=0] | t22[rate=400/m, p99=120ms, 5xx=0] | t30[rate=400/m, p99=706ms, 5xx=11] | t45[rate=400/m, p99=60ms, 5xx=0]
  2. Adaptive AIMD Controller : t15[rate=480/m, p99=61ms, 5xx=0] | t22[rate=480/m, p99=183ms, 5xx=0] | t30[rate=80/m, p99=104ms, 5xx=0] | t45[rate=440/m, p99=58ms, 5xx=0]
=&gt; Danh doi ro rang: AIMD chap nhan ha toc do tam thoi trong 160s su co de cat 110 loi 5xx xuong 0, giam p99 dinh 5.3x (1,018 ms -&gt; 191 ms) va tu tang toc lai khi hoi phuc.</div>

<p>Notice the honest trade-off right in the table: during normal ticks (like <code>t15</code>), AIMD pushes slightly <em>faster</em> than Static (<code>480/m</code> vs <code>400/m</code>). The second the payment slowdown hits at <code>t22</code> (<code>p99 = 183 ms &gt; 180 ms</code>), AIMD cuts admission down to <code>80/m</code> by <code>t30</code>, holding latency at <code>104 ms</code> with <strong><code>0</code> errors</strong> while Static keeps ramming <code>400/m</code> into the wall (<code>1,018 ms</code> peak p99, <code>110</code> failed 5xx requests). Why choose <code>p99 &gt; 180 ms</code> as the trigger? Because in this model the healthy baseline is ~55–105 ms and saturation kicks in around 210 ms — triggering at 180 ms leaves a safety buffer <em>before</em> 5xx timeouts cascade (in production, pick this threshold slightly below the saturation knee measured in your k6 load test). Also note the <strong>explicit throughput cost</strong>: across the 10-minute run, AIMD completed fewer total checkouts than Static (<code>3,434</code> vs <code>3,708</code>, ~7.4% less total throughput) — that modest slowdown is the deliberate price you pay to avoid 110 broken payment sessions. Finally, never feed a single noisy raw p99 tick straight into a <code>× 0.5</code> cut in production or your admission rate will oscillate (sawtooth jitter); smooth <code>p99</code> with a <strong>moving average / EWMA</strong> and keep a dead-band (hysteresis) between the cut threshold (<code>&gt; 180 ms</code>) and the ramp-up threshold (<code>&lt; 135 ms</code>).</p>

<h3>6. Attacker&apos;s view &amp; What if…?</h3>

<p><strong>Four ways attackers try to break a virtual waiting room — and how to close each hole:</strong></p>
<ul>
  <li><strong>Direct-to-Origin Bypass:</strong> Scalpers look up your VPS&apos;s raw IP in historical DNS records and send <code>POST /checkout/hold</code> straight to nginx, bypassing Cloudflare Waiting Room completely. <strong>Defense:</strong> lock your VPS firewall to accept port 80/443 <em>only</em> from Cloudflare IP ranges (or use Cloudflare Tunnel), AND require your origin middleware to verify the Edge-signed <code>ADMITTED</code> pass (connecting directly to <a href="/courses/system-design/learn?lessonSlug=sysd-5-4-dat-dau">Lesson 5.4</a>).</li>
  <li><strong>&quot;Queue-as-a-Service&quot; Token Resale:</strong> Scalpers open 2,000 browser profiles in the pre-queue lobby, then sell the URLs/cookies of the top 50 positions on Telegram/Discord. <strong>Defense:</strong> bind the <code>ADMITTED</code> pass to the logged-in <code>userId</code> and session fingerprint hash (<code>fp</code>), keep <code>admit_ttl</code> short (90–120 s), and disallow transferring an active checkout cart to a different account.</li>
  <li><strong>Waiting-Room Polling Flood:</strong> A user opens DevTools, edits the JS timer from 15 seconds to 50 milliseconds, and hammers <code>GET /queue/status</code>. <strong>Defense:</strong> serve <code>serving_seq</code> from edge cache (so extra polls never touch origin) and put an edge rate limit (e.g., 10 req/min per token/IP) that drops abusive pollers without hurting normal 15-second pollers.</li>
  <li><strong>Parallel Pass Replay:</strong> A user who gets an <code>ADMITTED</code> pass fires 10 simultaneous <code>POST /checkout/enter</code> requests to open 10 active checkout sessions from one queue turn. <strong>Defense:</strong> Demo 2&apos;s atomic single-use <code>jti</code> insert (<code>PRIMARY KEY (jti)</code> or Redis <code>SET jti 1 NX EX 300</code>) guarantees exactly one request succeeds and the other nine fail with <code>HTTP 409</code>.</li>
</ul>

<p><strong>Four &quot;What if…?&quot; operational questions:</strong></p>
<ol>
  <li><strong>What if a waiting user refreshes the browser or switches from Wi-Fi to 4G on the bus?</strong> Their <code>HttpOnly</code> signed <code>QUEUED</code> cookie stays in the browser, so refreshing or changing IP <strong>must not</strong> reset their place in line! Bind queue continuity to <code>qid</code> + <code>userId</code>, never raw IP address.</li>
  <li><strong>What if Redis holding <code>serving_seq</code> restarts mid-drop?</strong> Design the admission gate to <strong>fail-closed on new promotions while failing-open for already-admitted checkout sessions</strong>. People currently paying finish undisturbed; new queue promotions pause for 10–30 seconds until <code>serving_seq</code> restores from a periodic PostgreSQL checkpoint (or monotonic floor) so you never accidentally re-admit backward or flood the database.</li>
  <li><strong>What if all tickets sell out while 180,000 people are still waiting?</strong> Set <code>&quot;sold_out&quot;: true</code> in the edge-cached <code>serving_seq</code> JSON immediately! Within 5–15 seconds, every waiting browser sees the flag, stops polling (cutting edge traffic to zero), and shows an honest &quot;Sold Out&quot; notice instead of wasting hours of fans&apos; battery and patience.</li>
  <li><strong>What if this is LabFlow at 1 university vs. 50 universities (<a href="/courses/system-design/learn?lessonSlug=sysd-13-2-kien-truc">Lesson 13.2</a>)?</strong> At 1 FPTU campus (2,500 students), skip a full waiting room — Lesson 9.2&apos;s DB constraints + basic rate limiting are simpler and faster. At 50 universities sharing one multi-tenant platform (50,000+ opening-day students), enable <strong>per-tenant waiting rooms</strong> (keyed by <code>university_id</code>) so one huge university&apos;s 08:00 registration spike never starves the other 49 universities!</li>
</ol>

<h3>7. How companies do this in production</h3>

<ul>
  <li><strong>Real-World Industry Examples (qualitative patterns):</strong> Major ticketing platforms like <strong>Ticketmaster (Smart Queue / Verified Fan)</strong> qualitatively combine pre-drop fan registration and verification with a pre-sale waiting room that randomizes queue positions at on-sale time so millisecond clicking gives no advantage. Alongside edge-native services like <strong>Cloudflare Waiting Room</strong>, specialized virtual waiting-room vendors such as <strong>Queue-it</strong> sit at the CDN/edge or reverse-proxy connector layer, issue signed queue tokens, hold overflow traffic on static waiting pages, and release buyers into checkout at a controlled rate (exact internal thresholds and capacity numbers are proprietary / not publicly verified here, so we stick to the architectural pattern).</li>
  <li><strong>Admission Control Design Doc &amp; Pre-Drop Runbook:</strong> Before any high-profile sale, engineering writes down exact numbers: measured origin saturation knee (from a real k6 load test — see the upcoming <a href="/courses/performance-load-testing">Performance &amp; Load Testing</a> course), chosen <code>M_active</code> (typically 60–70% of the measured knee, leaving headroom for retries and p99 spikes), initial <code>R_admit</code>, <code>admit_ttl</code>, and the one-click <code>queue_all = true</code> emergency brake.</li>
  <li><strong>Five Golden Waiting-Room Dashboard Metrics:</strong> On-call engineers watch five charts live during the drop: (1) <code>queue_depth</code> (waiting count), (2) <code>admit_rate_per_min</code> (actual promotions), (3) <code>active_checkout_sessions</code> vs. <code>M_active</code>, (4) <code>admit_conversion_rate</code> (percentage of promoted users who actually enter checkout — if it drops below 50%, you have ghost admits or a broken edge redirect!), and (5) origin <code>p99_ms</code> + <code>5xx_rate</code> + PostgreSQL pool utilization.</li>
  <li><strong>Emergency Brake &amp; Zero-Downtime Rollback:</strong> If the payment provider or database starts throwing 5xx errors, on-call flips <code>queue_all = true</code> (or sets <code>R_admit = 0</code>) in under 5 seconds. In-flight checkouts drain naturally over the next 2–5 minutes without losing paid orders, while newly arriving users wait calmly on the branded waiting-room page instead of seeing ugly <code>502 Bad Gateway</code> screens.</li>
  <li><strong>Node.js (Express) vs. Spring Boot Implementation:</strong> In Express, verify the HMAC <code>ADMITTED</code> pass inside a dedicated middleware mounted <em>before</em> body parsing on <code>/checkout/*</code>; in Spring Boot, do the exact same verification inside a <code>OncePerRequestFilter</code> before hitting Spring Security&apos;s DB-backed user lookup so invalid or missing passes are rejected in microseconds without touching the HikariCP pool.</li>
</ul>

<div class="note-ct"><p><strong>Connecting back to <code>cuongthai.com</code>:</strong> Even though <code>cuongthai.com</code> runs on a single 6 GB VPS (<code>Cloudflare → nginx → Docker Compose</code>), you already have the exact edge layer required for a waiting room! For normal traffic, nginx <code>limit_req</code> (<a href="/courses/nginx/learn?lessonSlug=nginx-7-1-limit-req">Nginx — 7.1</a>) and per-user AI quotas are enough. If you ever launch a timed free-course drop or live competition event on <code>cuongthai.com</code>, putting a lightweight edge waiting room in front of the enrollment route protects your 6 GB VPS from ever hitting an OOM exit 137 or Cloudflare 524 timeout.</p></div>

<h3>8. What interviewers will ask</h3>

<ol>
  <li><strong>[Intern / Fresher] &quot;Why can&apos;t we just use a rate limiter (429) or load shedding (503) instead of building a virtual waiting room for a ticket drop?&quot;</strong>
    <p><em>Model answer:</em> A rate limiter caps requests per individual user/IP, so 200,000 separate users clicking once each still flood the database. Load shedding protects the server with fast <code>503</code>s, but it forces users to hammer F5 — creating a retry storm where fast retry scripts grab the vast majority of freed slots (in Demo 1 Part B&apos;s simulation assuming 4,000 bots retrying at 10 req/s against 6,000 humans, bots captured 94.3% of tickets). A virtual waiting room absorbs the crowd at the edge and feeds users into checkout in a controlled, fair stream matching Little&apos;s Law capacity.</p>
    <p><em>&quot;Why?&quot; follow-up:</em> &quot;When would you still choose 503 load shedding over a waiting room?&quot; → For non-interactive background APIs, sudden unexpected database outages where you have no pre-configured queue, or cheap read-only endpoints where degraded/cached responses are better than making users wait.</p>
    <p><em>Common mistake:</em> Saying &quot;rate limiting is only for DDoS&quot; or forgetting that 100,000 legitimate users × 1 req/s still equals 100,000 req/s.</p>
  </li>
  <li><strong>[1–2 years] &quot;If 300,000 people sit in your waiting room and their browsers poll every 2 seconds, doesn&apos;t the waiting room itself DDoS your backend?&quot;</strong>
    <p><em>Model answer:</em> Yes — 300,000 / 2 s = 150,000 req/s straight into origin! You prevent that by decoupling personal rank from global progress: stamp each user&apos;s rank once inside an HMAC-SHA256 signed cookie at join time, expose ONE publicly cacheable <code>serving_seq</code> JSON at the CDN/edge (<code>max-age=5</code>), and have browsers poll every 15 seconds with random jitter. With 40 Edge PoPs, origin sees only ~8 req/s instead of 150,000 req/s, and stateless HMAC verification runs purely in memory with zero DB hits (using Web Crypto <code>crypto.subtle.verify</code> on Cloudflare Workers, or <code>node:crypto</code> on a Node.js gateway — measured at ~72k checks/s on one Node.js thread in Demo 2, though Node benchmarks should not be extrapolated directly to Workers).</p>
    <p><em>&quot;Why?&quot; follow-up:</em> &quot;Why not use WebSockets for all 300,000 queued browsers?&quot; → Holding 300,000 stateful TCP/WebSocket connections requires dedicated gateway fleets (Chapter 7), whereas edge-cached short polling with jitter is completely stateless, survives PoP restarts, and costs pennies on any CDN.</p>
    <p><em>Common mistake:</em> Querying Redis <code>ZRANK</code> or PostgreSQL on every polling request.</p>
  </li>
  <li><strong>[2–3 years] &quot;How do you stop scalper bots from taking the front of the queue without falsely blocking 300 students on the same campus Wi-Fi NAT?&quot;</strong>
    <p><em>Model answer:</em> Use a four-layer funnel rather than IP bans: (1) open a pre-queue lobby and cryptographically shuffle early arrivals at drop time so millisecond bot clicks gain zero FIFO advantage; (2) verify invisible challenges like Turnstile server-side via <code>siteverify</code> (checking <code>success</code>, <code>action</code>, and <code>hostname</code>; Cloudflare enforces single-use expiration within 300 seconds); (3) enforce <code>UNIQUE(event_id, user_id)</code> on verified accounts to kill multi-tab farming; and (4) use multi-signal risk scoring where datacenter ASN, headless markers, and sub-30 ms timing carry high weight while shared IP carries low weight, routing high-risk traffic to a slow/shadow lane instead of hard-banning campus NAT IPs.</p>
    <p><em>&quot;Why?&quot; follow-up:</em> &quot;Why route suspected bots to a silent slow lane instead of returning HTTP 403 immediately?&quot; → An immediate 403 acts as an instant feedback oracle that helps bot authors tune their scripts in minutes; a slow lane degrades bot ROI while avoiding catastrophic false bans if a real user triggers a noisy signal.</p>
    <p><em>Common mistake:</em> Relying on IP rate limits or verifying CAPTCHA only in frontend JavaScript.</p>
  </li>
  <li><strong>[Senior 3+ years] &quot;Midway through a flash sale, your payment gateway slows down 4×, stretching checkout time from 2 minutes to 8 minutes. How does your admission controller react without crashing the DB?&quot;</strong>
    <p><em>Model answer:</em> By Little&apos;s Law (<code>M_active = R_admit × T_checkout</code>), if <code>T_checkout</code> quadruples while <code>M_active</code> stays fixed, keeping the old static <code>R_admit</code> quadruples active checkout concurrency and saturates PostgreSQL. An adaptive AIMD controller continuously samples origin <code>p99</code>, active checkout count, and 5xx rate every 5–10 seconds: as soon as <code>p99</code> crosses threshold, it performs Multiplicative Decrease (halving <code>R_admit</code> repeatedly down to a safe floor or even pausing new admissions while letting active checkouts drain), then uses Additive Increase to ramp back up smoothly once payment latency recovers.</p>
    <p><em>&quot;Why?&quot; follow-up:</em> &quot;What if your controller relies only on <code>total_active_users</code> with a 15-minute idle timeout?&quot; → Stale abandoned sessions inflate the count and under-admit real users; you should explicitly release active slots on checkout completion/cancel events rather than waiting for the idle timeout.</p>
    <p><em>Common mistake:</em> Leaving a fixed static admission rate or trying to autoscaling PostgreSQL mid-drop (DB scale-up takes minutes; AIMD reacts in seconds).</p>
  </li>
</ol>

<h3>9. Step-by-step hands-on run</h3>

<p>All three demos use only Node.js built-in modules (<code>node:crypto</code>, <code>node:perf_hooks</code>, <code>node:sqlite</code>) — zero external packages, zero network ports, works identically on macOS, Linux, and Windows. On Node 22.13+ / Node 23.4+ / Node 26+, run directly with <code>node</code> (if your machine runs Node 22.5–22.12, add <code>--experimental-sqlite</code>):</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Run Little&apos;s Law sizing, polling bandwidth math, and 4-policy Fairness vs Throughput simulation</span>
node chay/sysd-9-3-hang-cho/01-uoc-luong-phong-cho-va-cong-bang.mjs

<span class="tok-comment"># 2. Run HMAC-SHA256 signed queue tokens, 6 attack/rotation checks, and single-thread benchmark</span>
node chay/sysd-9-3-hang-cho/02-token-hang-cho-hmac-va-chong-gian-lan.mjs

<span class="tok-comment"># 3. Run 4-layer bot funnel (0% false ban on campus NAT) and Static vs Adaptive AIMD controller</span>
node chay/sysd-9-3-hang-cho/03-chong-bot-va-kiem-soat-luot-vao-thich-ung.mjs</code></pre>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li><strong>Test how slower checkout and higher tab drop-out hit Static vs. Adaptive queues:</strong> Run <code>CHECKOUT_MIN=10 ORIGIN_ACTIVE_CAP=1500 SIM_DROPOUT_PCT=40 node chay/sysd-9-3-hang-cho/01-uoc-luong-phong-cho-va-cong-bang.mjs</code>. Observe how <code>R_admit/p</code> drops to <code>150/m</code> for the mega-concert, how Static utilization sinks to <code>62.0%</code> (<code>692s</code> sell-out with <code>371</code> ghost blocks), while Adaptive holds <code>100.0%</code> utilization (<code>573s</code>, <code>85.6%</code> human win rate).</li>
  <li><strong>Tighten the admission entry window and double the HMAC benchmark:</strong> Run <code>ADMIT_TTL_SEC=45 BENCH_ITERS=100000 node chay/sysd-9-3-hang-cho/02-token-hang-cho-hmac-va-chong-gian-lan.mjs</code>. Confirm scenario 6 rejects a <code>60s</code> late arrival with <code>HTTP 410 ADMISSION_EXPIRED</code> and record your machine&apos;s single-thread <code>verify/giay</code> throughput on 100,000 checks.</li>
  <li><strong>Stress-test campus NAT protection and a severe 5× payment slowdown:</strong> Run <code>NAT_STUDENTS=80 BOT_MULTITAB=50 SLOWDOWN_FACTOR=5 node chay/sysd-9-3-hang-cho/03-chong-bot-va-kiem-soat-luot-vao-thich-ung.mjs</code>. Verify all <code>80/80</code> FPTU campus students enter <code>MAIN</code> (<code>0.0%</code> false bans), <code>49</code> duplicate tabs are rejected, and AIMD slashes 5xx errors from <code>346</code> (<code>8.6%</code>) down to <code>2</code> (<code>0.1%</code>) while cutting peak p99 <code>6.2×</code> (<code>1,986 ms → 319 ms</code>).</li>
  <li><strong>Mini Design Decision for LabFlow (50 universities):</strong> On paper or in your Chapter 9 notes, write down: (a) your chosen <code>M_active</code>, <code>T_checkout</code>, and <code>R_admit</code> per university if 50,000 students register at 08:00:00 across 50 campuses; (b) which 3 fields you put inside the signed cookie; and (c) whether you use Cloudflare Waiting Room or a self-built Worker + Redis queue, with two concrete reasons.</li>
</ol>
<p><strong>Done when:</strong> All three override commands exit cleanly with code 0, produce the exact expected invariants (<code>0.0%</code> campus NAT false ban, <code>0</code> pass replays in SQLite, <code>HTTP 410</code> on expired pass, and &gt;95% reduction in 5xx under AIMD), and your LabFlow waiting-room mini-spec includes concrete Little&apos;s Law numbers plus a justified managed vs. self-built trade-off.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Virtual Waiting Room</span><span class="v">An edge-level holding area that queues excess visitors with a signed position token and admits them into checkout at a controlled rate.</span></div>
  <div class="kv"><span class="k">Admission Control</span><span class="v">Gating new entries into an application based on active concurrency capacity and live health signals (latency, pool usage, 5xx rate) rather than letting overload cascade.</span></div>
  <div class="kv"><span class="k">Stateless Queue Token</span><span class="v">An HMAC-signed cookie carrying queue rank (<code>seq</code>) and metadata so edge PoPs verify queue status against a cached <code>serving_seq</code> with zero database queries.</span></div>
  <div class="kv"><span class="k">Single-Use Admission Pass (<code>jti</code>)</span><span class="v">A short-lived, account-bound token issued when a user&apos;s turn arrives and consumed atomically once at origin to prevent token sharing and parallel replays.</span></div>
  <div class="kv"><span class="k">Pre-Queue Randomized Lottery</span><span class="v">Collecting early arrivals in a pre-open lobby and cryptographically shuffling their ranks at drop time so millisecond bot scripts lose their FIFO speed edge.</span></div>
  <div class="kv"><span class="k">Head-of-Line (HoL) Blocking</span><span class="v">Wasted checkout capacity caused when abandoned or ghost queue positions hold admission slots open while live buyers wait behind them.</span></div>
  <div class="kv"><span class="k">AIMD (Additive Increase, Multiplicative Decrease)</span><span class="v">A feedback control loop that slowly raises admission rate when origin latency is healthy and immediately halves it when p99 or 5xx spikes.</span></div>
  <div class="kv"><span class="k">Shadow / Slow Lane</span><span class="v">Silently routing high-risk suspected bot traffic to a deprioritized queue instead of returning an immediate loud 403 oracle, lowering bot ROI while avoiding NAT false bans.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Rate limiting and <code>503</code> load shedding cannot replace a virtual waiting room for flash sales:</strong> 300,000 distinct users bypass per-user quotas, and plain <code>503</code>s trigger retry storms where fast retry scripts dominate freed slots (capturing 94.3% of tickets in Demo 1 Part B&apos;s simulation assuming 4,000 bots vs. 6,000 humans).</li>
  <li><strong>Size admission rate with Little&apos;s Law and cache <code>serving_seq</code> at the edge:</strong> Set <code>R_admit = M_active / T_checkout</code>, stamp each user&apos;s rank once inside an HMAC-SHA256 signed cookie, and cache one global <code>serving_seq</code> at Edge PoPs (cutting origin polling from 150,000 req/s down to ~8 req/s in Demo 1).</li>
  <li><strong>Separate <code>QUEUED</code> tokens from single-use <code>ADMITTED</code> passes:</strong> Verify signatures with <code>timingSafeEqual</code>, support zero-downtime key rotation via <code>kid</code>, bind passes to <code>userId</code> + fingerprint, and consume <code>jti</code> atomically once to block jumping, resale, and replay.</li>
  <li><strong>Filter bots across four layers without punishing shared campus NAT:</strong> Combine verified account uniqueness (<code>PRIMARY KEY (event_id, user_id)</code>), server-verified single-use Turnstile challenges, low-IP-weight multi-signal scoring, and silent slow lanes.</li>
  <li><strong>Use Managed Cloudflare Waiting Room for speed and blast-radius safety; self-build only when custom business rules demand it:</strong> Managed edge queues protect a single VPS quickly via configuration; self-built Worker + Redis queues unlock per-account uniqueness, VIP lanes, and DB-driven AIMD at higher maintenance cost.</li>
  <li><strong>Balance fairness and throughput with Pre-Queue Shuffle + Adaptive AIMD:</strong> Shuffling pre-open arrivals breaks sub-millisecond bot sniping, heartbeat checks eliminate ghost-slot HoL blocking, and AIMD halves admission rate the instant downstream latency spikes.</li>
</ul>

<a class="link-card" href="https://developers.cloudflare.com/waiting-room/" target="_blank" rel="noopener">
  <span class="lc-ico">🚪</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Waiting Room Documentation</span><span class="lc-sub">Official reference on __cfwaitingroom cookies, total_active_users, new_users_per_minute, queueing methods (FIFO/random), pre-queueing, and JSON responses.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google Site Reliability Engineering (SRE Book)</span><span class="lc-sub">Read the Handling Overload and Addressing Cascading Failures chapters for principled load shedding, admission control, and client throttling.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders&apos; Library</span><span class="lc-sub">Deep operational guides on load shedding, timeouts with jitter, and protecting overloaded distributed services from retry storms.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Documentation (node:crypto &amp; node:sqlite)</span><span class="lc-sub">Reference for createHmac, timingSafeEqual, randomBytes, and DatabaseSync used in this lesson&apos;s runnable demos.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 9 · Bài 9.3 · Case study: đặt vé chống double-booking</span>
<h2>Hấp thụ cú sốc 300.000 người trước khi chạm vào CSDL: phòng chờ ảo, token ký HMAC, phễu chống bot và kiểm soát lượt vào thích ứng</h2>
<p class="lead">Ở <a href="/courses/system-design/learn?lessonSlug=sysd-9-1-bai-toan">Bài 9.1</a> bạn đã định lượng cú sốc mở bán vé, còn ở <a href="/courses/system-design/learn?lessonSlug=sysd-9-2-chong-trung">Bài 9.2</a> bạn đã trang bị cho PostgreSQL bốn lớp giáp: chỉ mục <code>UNIQUE</code> một phần, <code>SKIP LOCKED</code>, <code>UPDATE</code> có điều kiện chia bucket và ràng buộc loại trừ (Exclusion constraint) để tuyệt đối không bán trùng ghế. Nhưng ngay cả một CSDL bọc thép vẫn có trần sức chứa hữu hạn — ví dụ 1.000–2.000 phiên thanh toán đồng thời. Nếu 300.000 trình duyệt lao thẳng vào Express và PostgreSQL lúc 08:00:00, pool kết nối, bắt tay TLS và RAM sẽ sập từ trước khi câu SQL đầu tiên kịp chạy. Bài này dựng <strong>bộ giảm xóc vòng ngoài</strong> đứng chắn trước lõi đặt vé: tính sức chứa phòng chờ và băng thông polling (hỏi định kỳ) bằng Định luật Little, ký <strong>token vào hàng HMAC-SHA256</strong> không trạng thái kèm vé vào cửa dùng một lần, lọc bot qua bốn tầng mà không chặn oan sinh viên dùng chung Wi-Fi trường, phân tích <strong>Cloudflare Waiting Room</strong> so với tự dựng, và cân bằng <strong>công bằng vs thông lượng</strong> bằng bộ điều khiển thích ứng AIMD.</p>

<div class="callout ok"><p>↪ Đã học ở các khoá trước (không giảng lại — xem lại nếu cần nền tảng):</p><ul><li><a href="/courses/api-design/learn?lessonSlug=api-8-4-kha-dung">API &amp; System Design — 8.5: Tính sẵn sàng trong hợp đồng (1/2): SLO, ngân sách lỗi và bỏ bớt tải</a>: vì sao bỏ bớt tải (load shedding) bằng <code>HTTP 503</code> nhanh giúp server không đốt CPU cho các request đã timeout.</li><li><a href="/courses/api-design/learn?lessonSlug=api-5-3-rate-limit">API &amp; System Design — 5.3: Giới hạn tần suất và hạn mức</a>: xô token, header <code>RateLimit</code> và bẫy IP sau proxy.</li><li><a href="/courses/authentication/learn?lessonSlug=auth-3-2-thuoc-tinh-cookie">Authentication — 3.2: Từng thuộc tính cookie, và nó THẬT SỰ chặn được gì</a> và <a href="/courses/web-security/learn?lessonSlug=sec-4-2-phien">Web Security — 4.2: Phiên và cookie làm cho an toàn</a>: vai trò của <code>HttpOnly</code>, <code>Secure</code> và <code>SameSite</code> khi bảo vệ cookie trình duyệt.</li></ul><p>Bài này đi sâu vào <strong>điều phối lưu lượng mở bán vé và kiểm soát lượt vào (admission control)</strong>: vì sao <code>429</code> và <code>503</code> thất bại khi 300.000 người dùng khác nhau tới cùng lúc, cách token hàng chờ ký ở biên giữ tải polling vào origin gần bằng 0, phễu chống bot 4 tầng tách cò vé khỏi Wi-Fi ký túc xá, kiến trúc bên trong Cloudflare Waiting Room và bộ điều khiển thích ứng AIMD ngăn sập 5xx dây chuyền khi cổng thanh toán chậm đột ngột.</p></div>

<p>Trong khoá này, bài học nối tiếp bài học bóc IP thật và bẫy NAT dùng chung của <a href="/courses/system-design/learn?lessonSlug=sysd-5-4-dat-dau">Bài 5.4</a> để bảo vệ cửa trước của lõi tồn kho bạn vừa khoá chặt ở <a href="/courses/system-design/learn?lessonSlug=sysd-9-2-chong-trung">Bài 9.2</a>. Sau khi người dùng qua cửa kiểm soát và giữ được chỗ, <a href="/courses/system-design/learn?lessonSlug=sysd-9-4-thanh-toan-giu-cho">Bài 9.4</a> sẽ nối phiên đó tới cổng thanh toán bên ngoài kèm timeout và hoàn tiền bù trừ tự động, rồi <a href="/courses/system-design/learn?lessonSlug=sysd-9-5-lab">Bài 9.5</a> ghép trọn chương thành một bài lab có thang chấm.</p>

<h3>1. Con số trước, sơ đồ sau: vì sao phòng chờ ảo không phải rate limiter cũng không phải load shedding?</h3>

<p>Nhiều bạn nghe "lưu lượng dồn lúc 08:00:00" là lập tức nghĩ ngay tới rate limiter (bộ giới hạn tần suất trả <code>429 Too Many Requests</code>) hoặc load shedding (bỏ bớt tải trả <code>503 Service Unavailable</code>). Cả hai đều cần thiết — nhưng đều thất bại thảm hại nếu dùng làm trải nghiệm chính cho đợt mở bán vé hay ngày đăng ký môn/phòng lab toàn trường.</p>

<p><strong>Ba liên tưởng đời thường tách bạch ba cơ chế kiểm soát lưu lượng:</strong></p>
<ul>
  <li><strong>Rate limiter (<code>429</code>) = Cửa xoay đếm lượt bấm của từng người:</strong> Nó ngăn một vị khách bấm vào cửa 100 lần/phút. Nhưng nó <em>bó tay</em> khi 300.000 khách lịch sự khác nhau, mỗi người chỉ gõ cửa đúng 1 lần trong cùng một giây — sảnh ăn vẫn vỡ trận.</li>
  <li><strong>Load shedding (<code>503</code>) = Bảo vệ đứng cửa hô &quot;Hết bàn rồi, về đi lát quay lại!&quot;:</strong> Nhà bếp không bị sập, rất tốt cho độ ổn định. Nhưng với khách hàng, nó biến việc mua vé thành cuộc đua bấm F5 điên cuồng: những script tự động thử lại mỗi 50 mili-giây chiếm phần lớn suất trống, còn người thật bấm vài lần rồi bỏ cuộc.</li>
  <li><strong>Virtual Waiting Room (phòng chờ ảo) + Admission Control (kiểm soát lượt vào) = Máy rút số thứ tự ngân hàng kèm loa gọi &quot;Mời số 101–120 vào quầy&quot;:</strong> Mọi người nhận số thứ tự có dấu chống giả ngay ngoài sảnh chờ rẻ tiền (tầng CDN/Edge — máy chủ biên), ngồi chờ yên ổn và chỉ được gọi vào quầy thanh toán đúng bằng tốc độ quầy giải quyết được khách.</li>
</ul>

<div class="callout warn"><p><strong>Hai sự cố thực tế đã kiểm chứng &amp; một ràng buộc cứng của hạ tầng:</strong></p><ul><li><strong>Ticketmaster — mở bán trước vé tour Taylor Swift (15/11/2022):</strong> Dù đã có hàng chờ ảo, làn sóng nhu cầu khổng lồ từ người hâm mộ cộng thêm lưu lượng bot đầu cơ vẫn làm quá tải hàng chờ và luồng thanh toán, buộc phải huỷ đợt mở bán công khai sau đó. Bài học rất sắc: <strong>một phòng chờ ảo không có lớp lọc bot mạnh và không tách được polling ra biên sẽ chỉ biến thành một phòng chờ chật cứng bot.</strong></li><li><strong>Sự cố toàn cầu Slack &quot;2-22-22&quot; (22/02/2022 — bài hậu kiểm chính thức của Slack Engineering):</strong> Khi tỉ lệ cache hit sụt mạnh và hàng loạt client nối lại tạo cơn bão truy vấn quét shard xuống cụm Vitess/MySQL, đội vận hành Slack đã cứu hệ thống bằng cách <strong>kiểm soát tốc độ lượt vào (throttle / admission control) lưu lượng client boot ở tầng API</strong> để bảo vệ những người đang kết nối sẵn. Admission control không chỉ dành cho bán vé concert — nó là công cụ sống còn của SRE cho mọi hệ thống gặp bão đăng nhập hoặc nối lại.</li><li><strong>Cloudflare cắt request quá ~100–125 giây (lỗi <code>HTTP 524</code>) trên <code>cuongthai.com</code>:</strong> Trên hạ tầng thật đi qua Cloudflare (như chính <code>cuongthai.com</code>), bất kỳ request HTTP nào giữ mở quá khoảng 100–125 giây đều bị cắt ngang bằng <code>524 A Timeout Occurred</code>. Vì vậy bạn <strong>không thể</strong> dựng phòng chờ ảo bằng cách giữ kết nối HTTP treo 15 phút trong Express/nginx chờ tới lượt! Phòng chờ bắt buộc trả lời ngay lập tức (trang HTML nhẹ hoặc JSON kèm token hàng chờ đã ký), rồi để trình duyệt hỏi lại theo chu kỳ có rắc nhiễu (jitter).</li></ul></div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Biên (Edge) &amp; Phễu Bot</span><span class="lz-v">Các điểm biên (PoP) của CDN kết thúc TLS, phục vụ trang HTML/JS phòng chờ tĩnh, chạy thử thách ẩn (như Turnstile) và chấm điểm tín hiệu trước khi một byte nào chạm vào VPS hay VPC.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Phòng chờ ảo (Waiting Room)</span><span class="lz-v">Cấp cookie <code>QUEUED</code> đã ký chứa hạng xếp hàng (<code>seq</code> hoặc khoá thứ tự ngẫu nhiên) và phát một con số <code>serving_seq</code> (ranh giới đang được gọi) được cache ở biên trong 5 giây để 300.000 trình duyệt hỏi trạng thái gần như không chạm vào origin.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Cửa soát vé &amp; Bộ điều khiển</span><span class="lz-v">Nâng cấp người có <code>seq &lt;= serving_seq</code> thành vé <code>ADMITTED</code> hạn ngắn dùng một lần (<code>jti</code>), đồng thời vòng lặp thích ứng AIMD tự điều chỉnh tốc độ gọi theo <code>p99</code> và số phiên đang thanh toán ở origin.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · Lõi đặt vé được bảo vệ</span><span class="lz-v">API thanh toán Express/Spring Boot và PostgreSQL từ <a href="/courses/system-design/learn?lessonSlug=sysd-9-2-chong-trung">Bài 9.2</a> chạy êm ru trong vùng an toàn của Định luật Little (ví dụ <code>&lt; 50%</code> pool kết nối) với 0 ca bán trùng.</span></div>
</div>

<table>
  <thead>
    <tr>
      <th>Tiêu chí</th>
      <th>Rate Limiter (<code>429</code>)</th>
      <th>Load Shedding (<code>503</code>)</th>
      <th>Phòng chờ ảo (<code>200/202</code>)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Mục tiêu chính</strong></td>
      <td>Giới hạn số request của từng đối tượng đơn lẻ (IP, API key, user)</td>
      <td>Bảo vệ CPU/CSDL của origin khi tải toàn hệ chạm trần</td>
      <td>Xếp đám đông người dùng khác nhau thành dòng chảy đều đặn vào origin</td>
    </tr>
    <tr>
      <td><strong>Khi 300.000 người mới cùng vào</strong></td>
      <td>Thất bại — mỗi người đều nằm trong hạn mức riêng</td>
      <td>Cứu được origin nhưng kích nổ bão bấm F5 thử lại</td>
      <td>Hấp thụ đỉnh ở biên; origin chỉ thấy lưu lượng phẳng, an toàn</td>
    </tr>
    <tr>
      <td><strong>Công bằng trước bot</strong></td>
      <td>Chặn spam từ 1 IP, không chặn được botnet nhiều IP</td>
      <td>Thiên vị mạnh cho bot (script retry nhanh nhất cướp hết chỗ)</td>
      <td>Cao khi ghép xáo trộn sảnh chờ trước giờ G + phễu lọc bot</td>
    </tr>
    <tr>
      <td><strong>Trải nghiệm người dùng</strong></td>
      <td>Báo lỗi (&quot;Bạn thao tác quá nhanh&quot;)</td>
      <td>Trang lỗi (&quot;Thử lại sau&quot;) — gây ức chế cao</td>
      <td>Thấy rõ vị trí hàng chờ, thời gian ước tính, tự chuyển vào khi tới lượt</td>
    </tr>
    <tr>
      <td><strong>Khi nào dùng</strong></td>
      <td>Mọi endpoint công khai (vệ sinh nền bắt buộc)</td>
      <td>Cầu dao khẩn cấp, API máy-gọi-máy, sự cố CSDL bất ngờ</td>
      <td>Flash sale có hẹn giờ, mở bán vé concert, ngày đăng ký môn nhiều trường</td>
    </tr>
  </tbody>
</table>

<p>Giờ hãy tính con số trước khi thiết kế định dạng token. Theo <strong>Định luật Little</strong> (<code>L = λ × W</code>, từ <a href="/courses/system-design/learn?lessonSlug=sysd-1-2-nut-that">Bài 1.2</a>), sảnh thanh toán của bạn giống một nhà hàng có <code>M_active</code> chỗ ngồi (số phiên thanh toán đồng thời tối đa mà origin chịu được trước khi bão hoà pool CSDL). Nếu mỗi khách vào trong tốn trung bình <code>T_checkout</code> phút để chọn ghế và trả tiền, tốc độ gọi người mới an toàn ở trạng thái ổn định bị khoá cứng bởi phép chia:</p>

<p><strong><code>R_admit (người/phút) = M_active / T_checkout (phút)</code></strong></p>

<p>Giả sử cụm thanh toán chịu êm <code>M_active = 2.000</code> phiên đồng thời và khách tốn trung bình <code>T_checkout = 5 phút</code>. Bạn chỉ được gọi tối đa <strong><code>2.000 / 5 = 400 người/phút</code> (~6,7 người/giây)</strong> — tuyệt đối không phải 10.000 người/giây! Demo 1 (<code>chay/sysd-9-3-hang-cho/01-uoc-luong-phong-cho-va-cong-bang.mjs</code>) tính toán sức chứa theo Định luật Little, lưu lượng polling và RAM hàng chờ ở 3 quy mô (Phần A):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-9-3-hang-cho/01-uoc-luong-phong-cho-va-cong-bang.mjs (trích Phần A)</span>
const admitPerMin = sc.activeCap / CHECKOUT_MIN;           <span class="tok-comment">// Định luật Little: M_active / T_checkout</span>
const maxWaitMin = sc.queued / admitPerMin;                <span class="tok-comment">// thời gian chờ tối đa của người cuối hàng</span>
const naivePollQps = sc.queued / NAIVE_POLL_SEC;           <span class="tok-comment">// poll thẳng vào origin mỗi 2 giây</span>
const smartEdgeQps = sc.queued / SMART_POLL_SEC;           <span class="tok-comment">// poll lên Edge mỗi 15 giây có jitter</span>
const originPollQps = Math.min(smartEdgeQps, EDGE_POPS / EDGE_CACHE_SEC); <span class="tok-comment">// cache serving_seq ở Edge</span>
const ramMb = (sc.queued * BYTES_PER_ENTRY) / (1024 * 1024);</code></pre>

<p>Kết quả chạy thật trên máy soạn (macOS arm64, Node v26.8.1 — mọi tham số Phần A là giả định ước lượng back-of-the-envelope công khai, bạn tự ghi đè bằng biến môi trường để tính cho hệ thống mình):</p>

<div class="out">=== PHAN A: UOC LUONG PHONG CHO AO &amp; POLLING (DINH LUAT LITTLE: M_active = R_admit * T_checkout) ===
Gia dinh: T_checkout = 5 phut | poll ngay tho = 2s | poll jitter = 15s | Edge cache = 5s (40 PoP) | 120 B/slot
Kich ban                     | ActiveCap | R_admit/p | Cho cuoi hang | Poll ngay tho | Poll Edge-&gt;Origin | RAM Queue
------------------------------------------------------------------------------------------------------------------
LabFlow 1 truong (2.5k SV)   |       250 |      50/m |     50.0 phut |       1,250/s |             8.0/s |   0.29 MB
San van dong (50k fan)       |     1,000 |     200/m |    250.0 phut |      25,000/s |             8.0/s |   5.72 MB
Sieu concert (300k + bot)    |     2,000 |     400/m |    750.0 phut |     150,000/s |             8.0/s |  34.33 MB
=&gt; Sieu concert 300k nguoi: poll 2s thang origin = 150,000 req/s (336.0 Mbps JSON vao VPS -&gt; SAP ORIGIN!).
=&gt; Poll 15s co jitter + cache serving_seq 5s tai 40 Edge PoP: Edge hap thu 20,000 req/s (44.8 Mbps), origin chi nhan 8.0 req/s (17.9 Kbps) — giam 18,750x!</div>

<div class="callout warn"><p><strong>Bốn phát hiện kiến trúc quan trọng từ bảng số liệu trên:</strong></p><ol><li><strong>Dữ liệu hàng chờ rất nhỏ — cơn ác mộng thật sự là tải polling:</strong> Lưu 300.000 suất chờ ở mức 120 byte/suất chỉ tốn vỏn vẹn <strong><code>34,33 MB</code> RAM</strong> — quá nhẹ với ngay cả một máy Redis nhỏ. Nhưng nếu 300.000 trình duyệt đó hỏi thăm origin mỗi 2 giây, chúng dội thẳng <strong><code>150.000 req/s</code> (<code>336,0 Mbps</code> JSON)</strong> làm sập luôn backend!</li><li><strong>Cache đúng MỘT con số <code>serving_seq</code> toàn cục ở Edge giảm tải origin tới <code>18.750×</code>:</strong> Thay vì hỏi PostgreSQL &quot;người #214.882 đứng thứ mấy?&quot; ở mỗi lượt poll, origin chỉ xuất đúng MỘT tệp JSON cache được (<code>{ &quot;serving_seq&quot;: 5050, &quot;sold_out&quot;: false, &quot;rate_per_min&quot;: 400 }</code>) với <code>Cache-Control: public, max-age=5</code>. Qua 40 điểm biên (PoP), origin chỉ nhận tối đa <code>40 / 5 = 8,0 req/s</code> (<code>17,9 Kbps</code>) bất kể có 50.000 hay 300.000 người đang chờ! (Bẫy thực tế: Cloudflare mặc định <strong>không</strong> cache JSON và HTML, nên chỉ đặt header là chưa đủ. Hãy tạo Cache Rule cho đường dẫn này, rồi chạy <code>curl -I</code> kiểm tra <code>cf-cache-status</code> đã là <code>HIT</code>.)</li><li><strong>Vì sao &quot;chờ cuối hàng 750 phút&quot; (12,5 giờ) là cảnh báo trải nghiệm chứ không ai chờ thật lâu thế:</strong> Không khách hàng nào ngồi chờ 12,5 giờ — con số 750 phút chỉ là phép chia toán học nếu vé vô hạn và không ai rời hàng. Đây chính là lý do phòng chờ thực tế phải <strong>hiện thời gian chờ ước tính trung thực</strong>, cho người đến muộn rời hàng tự do, và <strong>bật ngưỡng <code>sold_out: true</code> sớm</strong> ngay khi hết vé (hoặc khi lượng người đứng trước đã vượt xa số vé còn lại) thay vì giam hàng trăm nghìn người vô ích.</li><li><strong>Biết khi nào KHÔNG cần phòng chờ ảo:</strong> Với LabFlow ở 1 cơ sở trường (2.500 sinh viên), nếu luồng đăng ký ca lab gọn nhẹ chỉ mất ~15 giây thay vì 5 phút thanh toán thẻ, 250 suất đồng thời xử lý được 1.000 sinh viên/phút — cả trường xong trong 2,5 phút chỉ bằng ràng buộc CSDL của Bài 9.2. Chỉ trả cái giá UX và kỹ thuật của phòng chờ ảo khi nhu cầu đỉnh gấp nhiều lần sức chứa origin và phiên làm việc kéo dài nhiều phút.</li></ol></div>

<p><strong>Đừng quên nút thắt thứ hai — đỉnh &quot;vào hàng&quot; lúc 08:00:00 (Join Storm trên <code>POST /queue/join</code>):</strong> Dù bạn đã tối ưu polling xuống còn <code>8 req/s</code>, chuyện gì xảy ra đúng 08:00:00 nếu 300.000 người cùng bấm &quot;Vào hàng&quot; trong 10 giây? Đó là <strong><code>300.000 / 10 giây = 30.000 req/s</code></strong> (hoặc <code>60.000 req/s</code> nếu dồn trong 5 giây) các request <em>ghi/cấp số không cache được</em>! Nếu mọi lệnh <code>POST /queue/join</code> đều chui về một server Express gọi <code>Redis INCR</code> tập trung, origin sẽ sập ngay từ khâu <em>vào hàng</em> trước cả khi polling bắt đầu. Hệ thống thật giải đỉnh join bằng hai cách bổ trợ nhau: (1) <strong>dồn người dùng vào sảnh chờ pre-queue trước giờ G 15 phút</strong> để trải đỉnh ra 900 giây (<code>300.000 / 900 giây ≈ 333 req/s</code> trung bình — giảm gần <code>90×</code> áp lực đỉnh), và (2) <strong>cấp token ngay tại Edge Worker mà không dùng bộ đếm trung tâm</strong>, bằng cách gán khoá thứ tự ngẫu nhiên cục bộ hoặc cho từng Edge PoP mượn trước từng <em>khối</em> số thứ tự (vd mỗi lần xin 1.000 số → 300.000 người chỉ tốn <code>300</code> lượt gọi bộ điều phối thay vì 300.000 lệnh <code>INCR</code> tập trung).</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — để chính phòng chờ ảo tự DDoS origin của mình bằng API kiểm tra vị trí không cache.</strong> Một lỗi kinh điển khi đội nhỏ tự code phòng chờ là viết route <code>GET /api/queue/my-position</code> trong Express, mỗi request gọi <code>ZRANK queue:event1 userId</code> vào Redis rồi đặt <code>setInterval(fetchStatus, 2000)</code> trong React. Khi có 100.000 người đứng chờ, chính cái phòng chờ &quot;để bảo vệ server&quot; lại bắn 50.000 request/giây không cache vào Express — hạ gục đúng con VPS nó định cứu! <strong>Cách tránh:</strong> tách <em>vị trí cá nhân</em> (đóng dấu một lần vào cookie đã ký lúc xếp hàng) khỏi <em>ranh giới đang gọi toàn cục</em> (<code>serving_seq</code>, cache công khai ở CDN/Edge 5–10 giây), và cộng thêm độ trễ ngẫu nhiên (jitter, ví dụ <code>15s ± 3s</code>) để trăm nghìn trình duyệt không đồng loạt gọi đúng một giây.</p></div>

<h3>2. Token vào hàng (Queue Token): xác minh không trạng thái ở biên, chống nhảy cóc và vé vào cửa dùng một lần</h3>

<p>Làm sao máy chủ biên (Edge PoP) biết chắc bạn đang giữ số #5.000 — chứ không tự sửa cookie thành số #1 — mà KHÔNG cần gọi PostgreSQL hay Redis ở mỗi lần hỏi trạng thái? Bí quyết là tách vòng đời phòng chờ thành <strong>hai loại token được ký mật mã</strong> bằng <strong>HMAC-SHA256</strong> (mã xác thực thông điệp dùng khoá bí mật chia sẻ giữa Edge và Origin):</p>

<ol>
  <li><strong>Token <code>QUEUED</code> (hạn dài, không trạng thái — stateless):</strong> Cấp khi hạng xếp hàng của người dùng đã được chốt. Bên trong mang <code>{ v, kid, eventId, userId, seq, state: &apos;QUEUED&apos;, fp, iat, exp }</code> ký bằng HMAC-SHA256 và lưu trong cookie <code>HttpOnly; Secure; SameSite=Lax</code>. Mỗi lần trình duyệt poll, Edge xác minh chữ ký ngay trên RAM rồi so <code>token.seq &lt;= serving_seq</code> — <strong>0 truy vấn CSDL</strong>.</li>
  <li><strong>Vé <code>ADMITTED</code> (hạn ngắn, dùng đúng một lần — single-use pass):</strong> Ngay khi <code>token.seq &lt;= serving_seq</code>, Edge nâng cấp người dùng bằng cách phát một vé <code>ADMITTED</code> mới có thời hạn ngắn để bước qua cửa (ví dụ <code>admit_ttl = 120 giây</code>), mang mã <code>jti</code> và gắn chặt với <code>userId</code> cùng <code>fp</code>. Khi người dùng vào trang thanh toán, Origin kiểm chữ ký HMAC, kiểm khớp chủ sở hữu và ghi nguyên tử <code>jti</code> vào bảng có ràng buộc SQL <code>UNIQUE</code> (hoặc Redis <code>SET NX</code>) để vé này chỉ dùng được <strong>đúng một lần</strong>.</li>
</ol>

<p><strong>Chú giải nhanh các tên viết tắt &amp; lệnh lưu trữ vừa xuất hiện:</strong> <code>v</code> = phiên bản cấu trúc token; <code>kid</code> = <strong>Key ID</strong> (mã phiên bản khoá bí mật dùng để ký, phục vụ xoay khoá); <code>seq</code> = số thứ tự / hạng trong hàng chờ; <code>fp</code> = <strong>mã băm dấu vân tay trình duyệt/phiên</strong> (browser/session fingerprint hash); <code>iat</code>/<code>exp</code> = mốc thời gian Unix lúc cấp và lúc hết hạn; <code>jti</code> = <strong>JWT ID</strong> (mã định danh duy nhất cho từng vé <code>ADMITTED</code> dùng một lần); SQL <code>UNIQUE</code> = ràng buộc duy nhất ở CSDL tự từ chối nguyên tử mọi dòng chèn trùng; Redis <code>SET NX</code> = lệnh nguyên tử &quot;Set if Not Exists&quot;, chỉ ghi thành công đúng lần đầu tiên gặp <code>jti</code>.</p>

<div class="callout ok"><p><strong>Làm sao để <code>seq</code> ký trong cookie không tự mâu thuẫn với xáo trộn sảnh chờ lúc 08:00:00?</strong> Nếu cookie <code>QUEUED</code> đã ký cứng số <code>seq</code> tăng dần theo thứ tự đến từ 07:50, thì khi xáo trộn sảnh chờ lúc 08:00:00, con số <code>seq</code> cũ nằm trong cookie trình duyệt không còn đúng nữa — và Edge so <code>token.seq &lt;= serving_seq</code> sẽ cho sai người vào! Hệ thống thật giải quyết gọn theo một trong <strong>hai cách</strong>:</p><ol><li><strong>Cách 1 — Hai pha: phiếu <code>PREQUEUE</code> → phát lại <code>QUEUED</code> có <code>seq</code> mới:</strong> Trong sảnh chờ trước giờ G (07:45–08:00), chỉ cấp token <code>PREQUEUE</code> (phiếu giữ chỗ) <em>chưa có hạng <code>seq</code></em>. Đúng 08:00:00, hệ thống xáo trộn toàn bộ phiếu (Fisher–Yates) để chốt hạng <code>seq = 1..N</code>; ở lần poll kế tiếp sau 08:00:00, Edge đổi phiếu <code>PREQUEUE</code> lấy cookie <code>QUEUED</code> mới ký mang đúng <code>seq</code> đã chốt (người đến sau 08:00:00 nhận thẳng <code>seq &gt; N</code> tăng dần).</li><li><strong>Cách 2 — Cấp khoá hạng ngẫu nhiên ngay lúc vào (không cần phát lại, không cần bộ đếm trung tâm):</strong> Ngay lúc vào sảnh chờ, Edge Worker cấp một khoá ngẫu nhiên an toàn mật mã (<code>rankKey</code>, vd số nguyên 64-bit phân bố đều) vào token — hoặc tính tất định tại 08:00:00 từ một giá trị <code>dropSalt</code> mới công bố — rồi đẩy ranh giới <code>serving_key</code> quét qua không gian khoá ngẫu nhiên đó (<code>token.rankKey &lt;= serving_key</code>).</li></ol></div>

<p><strong>Liên tưởng đời thường:</strong> Token <code>QUEUED</code> giống phiếu số thứ tự có dấu nổi chống giả của ngân hàng. Bảo vệ đứng cửa chỉ cần liếc dấu nổi và bảng điện tử (&quot;Đang gọi số 5.050&quot;) trong nửa giây mà không phải gọi điện hỏi phòng kế toán. Tới lượt bạn, bảo vệ bấm lỗ phiếu số và đưa bạn tờ giấy vào quầy (vé <code>ADMITTED</code> có <code>jti</code>) ghi tên bạn và chỉ có hiệu lực trong 2 phút, nộp cho giao dịch viên một lần là huỷ luôn để bạn không thể photo phát cho 10 người khác.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1 · Vào hàng</span><span class="lz-t">Qua phễu bot &amp; nhận số</span><span class="lz-d">Người dùng vượt qua Turnstile + <code>UNIQUE(event_id, user_id)</code>; hệ thống cấp phiếu <code>PREQUEUE</code> (đổi lấy <code>QUEUED</code> có <code>seq</code> chốt sau khi xáo lúc 08:00) hoặc cookie <code>QUEUED</code> mang khoá ngẫu nhiên / <code>seq</code> sau giờ G.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2 · Poll ở biên</span><span class="lz-t">Kiểm không trạng thái (0 DB)</span><span class="lz-d">Trình duyệt hỏi mỗi <code>15s ± jitter</code>. Edge xác minh chữ ký HMAC và so <code>token.seq &lt;= cached_serving_seq</code> ngay trên RAM.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3 · Nâng cấp</span><span class="lz-t">Phát vé ADMITTED hạn ngắn</span><span class="lz-d">Khi <code>seq &lt;= serving_seq</code>, Edge phát vé <code>ADMITTED</code> kèm mã <code>jti</code> duy nhất, mã băm <code>fp</code> và hạn <code>exp = now + 120s</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4 · Soát ở Origin</span><span class="lz-t">Kiểm chữ ký &amp; chủ sở hữu</span><span class="lz-d">Origin kiểm HMAC bằng <code>timingSafeEqual</code>, kiểm còn hạn <code>now &lt;= exp</code> và kiểm <code>userId</code> + <code>fp</code> khớp phiên đăng nhập.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5 · Tiêu thụ 1 lần</span><span class="lz-t">Chèn nguyên tử jti</span><span class="lz-d">Origin chèn <code>jti</code> vào bảng <code>consumed_passes</code> (hoặc Redis <code>SET NX</code>). Mọi lần gửi lại (replay) đụng <code>UNIQUE</code> và nhận <code>HTTP 409</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 6 · Thanh toán</span><span class="lz-t">Mở phiên checkout có hạn</span><span class="lz-d">Origin tạo phiên thanh toán có thời hạn (vd 10 phút) để người dùng giữ ghế bằng các ràng buộc CSDL của Bài 9.2.</span></div>
</div>

<p>Vì sao bắt buộc dùng <strong><code>crypto.timingSafeEqual</code></strong> (so sánh thời gian hằng số) thay vì <code>expectedSig === actualSig</code>? Vì phép so sánh chuỗi thường dừng ngay ở byte lệch đầu tiên, có thể làm lộ tín hiệu thời gian qua hàng nghìn lần dò; <code>timingSafeEqual</code> luôn duyệt đủ mọi byte. Và vì sao phải nhét trường <strong><code>kid</code> (Key ID — mã phiên bản khoá)</strong> vào payload? Để khi cần xoay khoá bí mật ngay giữa đợt mở bán (ký token mới bằng <code>k2</code> trong lúc vẫn chấp nhận <code>k1</code> ở thời gian chuyển giao, rồi mới xoá <code>k1</code>), hệ thống <strong>không downtime</strong> và không đá 200.000 người đang chờ ra khỏi hàng!</p>

<p>Hãy kiểm chứng sống toàn bộ kịch bản tấn công, dữ liệu rác và xoay khoá — cùng bài đo tốc độ xác minh HMAC-SHA256 trên 1 luồng Node.js — với Demo 2 (<code>chay/sysd-9-3-hang-cho/02-token-hang-cho-hmac-va-chong-gian-lan.mjs</code>). <strong>Lưu ý về môi trường chạy:</strong> đoạn mã dưới đây dùng <code>node:crypto</code> (<code>createHmac</code>, <code>timingSafeEqual</code>) và <code>Buffer</code> của Node.js để học và chạy phía Origin; còn trên <strong>Cloudflare Workers</strong> ở biên, bạn dùng chuẩn Web Crypto API (<code>crypto.subtle.verify</code> với HMAC) chứ không dùng <code>createHmac</code> của Node:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-9-3-hang-cho/02-token-hang-cho-hmac-va-chong-gian-lan.mjs (bản Node.js để học)</span>
function verifyToken(token, nowSec) {
  const parts = String(token).split(&apos;.&apos;);
  if (parts.length !== 2) return { ok: false, code: 400, reason: &apos;MALFORMED_TOKEN&apos; };
  const [body, sigB64] = parts;

  let payload;
  try {
    payload = JSON.parse(Buffer.from(body, &apos;base64url&apos;).toString(&apos;utf8&apos;));
  } catch {
    return { ok: false, code: 400, reason: &apos;MALFORMED_TOKEN&apos; };
  }
  if (!payload || typeof payload !== &apos;object&apos; || typeof payload.kid !== &apos;string&apos;) {
    return { ok: false, code: 400, reason: &apos;MALFORMED_TOKEN&apos; };
  }

  <span class="tok-comment">// Chỉ dùng payload.kid từ dữ liệu chưa xác thực để chọn khoá trong keyRing tĩnh;</span>
  <span class="tok-comment">// tuyệt đối không tin seq, userId, state hay exp trước khi timingSafeEqual hợp lệ!</span>
  const secret = keyRing.get(payload.kid);
  if (!secret) return { ok: false, code: 403, reason: &apos;REVOKED_OR_UNKNOWN_KID&apos; };

  const expectedSig = crypto.createHmac(&apos;sha256&apos;, secret).update(body).digest();
  const actualSig = Buffer.from(sigB64, &apos;base64url&apos;);
  if (expectedSig.length !== actualSig.length || !crypto.timingSafeEqual(expectedSig, actualSig)) {
    return { ok: false, code: 403, reason: &apos;INVALID_SIGNATURE&apos; };
  }
  if (nowSec &gt; payload.exp) return { ok: false, code: 410, reason: &apos;ADMISSION_EXPIRED&apos; };
  return { ok: true, payload };
}</code></pre>

<p>Chú ý hai chi tiết phòng thủ quan trọng trong <code>verifyToken</code>: bọc <code>JSON.parse</code> trong <code>try/catch</code> để chuỗi rác trả về gọn gàng <code>400 MALFORMED_TOKEN</code> thay vì ném lỗi sập handler, và việc đọc <code>payload.kid</code> trước khi kiểm chữ ký chỉ an toàn khi bạn dùng nó <em>duy nhất</em> để tra khoá trong một bảng <code>keyRing</code> tĩnh phía server — mọi trường khác (<code>seq</code>, <code>userId</code>, <code>state</code>, <code>exp</code>) tuyệt đối không được tin trước khi <code>timingSafeEqual</code> vượt qua.</p>

<p>Output chạy thật đo trên máy soạn (macOS arm64, Node v26.8.1 — một lần chạy; tốc độ xác minh trên máy bạn sẽ khác tuỳ CPU và phiên bản Node):</p>

<div class="out">=== PHAN 1: VONG DOI TOKEN HANG CHO &amp; 6 KICH BAN TAN CONG / XOAY KHOA ===
1. Poll hop le (seq=5000, serving=4200)       -&gt; STAY_IN_QUEUE | con truoc mat=800 | DB hits=0
2. Tan cong nhay coc (sua seq 5000 -&gt; 1)      -&gt; HTTP 403 INVALID_SIGNATURE
2b. Token rac (payload khong phai JSON)       -&gt; HTTP 400 MALFORMED_TOKEN
3. Den luot (seq=5000 &lt;= serving=5050)        -&gt; PROMOTE_TO_CHECKOUT | DB hits=0 | admitTTL=120s
4. Chia se/ban lai pass sang may khac         -&gt; HTTP 403 BINDING_MISMATCH
5a. Chu that dung pass lan 1                  -&gt; HTTP 200 CHECKOUT_SESSION_CREATED
5b. Replay dung lai cung pass lan 2           -&gt; HTTP 409 PASS_ALREADY_USED
6. Vao cua tre 135s (qua admitTTL=120s)     -&gt; HTTP 410 ADMISSION_EXPIRED
7. Xoay khoa k1 -&gt; k2: luc chuyen k1=true, k2=true | sau khi thu hoi k1 -&gt; HTTP 403 REVOKED_OR_UNKNOWN_KID
=&gt; Kiem toan SQLite: tong pass da tieu thu = 1 (dung 1 luot hop le, 0 replay lot qua).

=== PHAN 2: DO TOC DO XAC MINH HMAC-SHA256 (50,000 LUOT, 1 LUONG NODE.JS) ===
Hop le          : 50,000 / 50,000
Thoi gian chay  : 693.1 ms
Toc do 1 luong  : 72,144 verify/giay (13.86 us/luot)
=&gt; Tren 1 luong Node.js (node:crypto), xac minh HMAC khong cham PostgreSQL rat nhe; tren Cloudflare Workers dung Web Crypto (crypto.subtle.verify) va khong suy thang con so nay sang Worker.</div>

<p>Nhìn Phần 2: trên một luồng Node.js duy nhất ở máy soạn, toàn bộ chuỗi giải mã JSON + tính HMAC-SHA256 + so sánh <code>timingSafeEqual</code> đạt <strong><code>72.144 lượt xác minh/giây</code> (<code>13,86 µs/lượt</code>)</strong> với 0 truy vấn CSDL! Tuy nhiên cần giữ đúng phạm vi: con số này chỉ đo cho Node.js <code>node:crypto</code> trên CPU này — <strong>không suy ra trực tiếp</strong> cho Cloudflare Workers (vốn chạy Web Crypto <code>crypto.subtle.verify</code> trong V8 isolate với hạn mức CPU riêng). Ý cốt lõi vẫn giữ nguyên: xác minh chữ ký không trạng thái nhẹ hơn gọi PostgreSQL hàng bậc độ lớn.</p>

<h3>3. Chống bot nhiều tầng: vì sao CAPTCHA đơn lẻ thất bại và cách không chặn oan Wi-Fi trường</h3>

<p>Nếu phòng chờ phát token cho bất kỳ ai bấm nút, dân đầu cơ vé (scalper) sẽ không ngồi chờ như người thường — họ bật 500 trình duyệt không giao diện (headless browser) trên VPS giá rẻ để gom phần lớn chỗ đầu hàng. Tuy nhiên cách chữa theo bản năng (&quot;dán một cái CAPTCHA chọn hình + giới hạn theo IP&quot;) lại tự bắn vào chân theo hai hướng:</p>

<ol>
  <li><strong>CAPTCHA đơn lẻ bị giải rẻ bèo bởi CAPTCHA farm:</strong> Các nhóm đầu cơ đẩy bài toán CAPTCHA qua API thuê giải tự động hoặc người giải thuê chỉ trong vài giây — nhiều khi còn <em>nhanh hơn</em> cả người hâm mộ đang run tay bấm điện thoại!</li>
  <li><strong>Chặn gắt theo IP sẽ giết oan NAT dùng chung:</strong> Như bạn đã chứng minh ở <a href="/courses/system-design/learn?lessonSlug=sysd-5-4-dat-dau">Bài 5.4</a>, hàng trăm sinh viên FPTU dùng Wi-Fi trường hoặc hàng nghìn người dùng 4G CGNAT Việt Nam cùng chia sẻ <strong>một địa chỉ IPv4 công khai duy nhất</strong>. Khoá IP vì thấy 25 người vào hàng từ cùng một IP đồng nghĩa khoá cửa cả ký túc xá.</li>
</ol>

<p><strong>Liên tưởng đời thường:</strong> Nếu phòng vé sân vận động chỉ hỏi &quot;chỉ cho tôi đâu là đèn giao thông trong tấm ảnh này&quot;, cò vé sẽ thuê 20 người ngồi giải đố trong 3 giây còn khán giả thật mắt kém thì trượt. An ninh sân vận động thật dùng <strong>bốn lớp xếp chồng</strong>: đăng ký danh tính trước (Verified Fan / mã sinh viên), kiểm thẻ từ không cần chạm ở cổng ngoài, bảo vệ quan sát hành vi bất thường (một người đeo ba lô 15 điện thoại), và luật cứng &quot;một căn cước chỉ nhận đúng một vòng tay&quot;.</p>

<p>Ngoài đời thật, chống bot là bài toán <strong>kinh tế chứ không phải phép màu 100%</strong>: mục tiêu của bạn là đẩy chi phí và tỉ lệ hỏng của mỗi vé bot mua cao hơn biên lợi nhuận bán lại, trong khi giữ ma sát gần bằng 0 cho người thật. Bạn sẽ học kỹ về Bot Fight Mode và Cloudflare Turnstile ở khoá <a href="/courses/ddos-protection">DDoS Protection &amp; Traffic Defense</a> (cụ thể <a href="/courses/ddos-protection/learn?lessonSlug=ddos-7-4-bot">bài 7.4 về quản lý bot</a> và <a href="/courses/ddos-protection/learn?lessonSlug=ddos-7-5-turnstile">bài 7.5 về Turnstile</a>). Ở góc độ thiết kế hệ thống, hãy ghép 4 tầng sau:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Đăng ký trước &amp; Danh tính đã xác minh (Pre-registration)</div><div class="lz-nsub">Với sự kiện nóng (hoặc SSO sinh viên của LabFlow), yêu cầu đăng nhập tài khoản đã xác minh <em>trước giờ mở bán</em> và đặt <code>PRIMARY KEY (event_id, user_id)</code> trên bảng vào hàng — triệt tiêu đòn &quot;1 tài khoản mở 100 tab ẩn danh&quot; ngay từ gốc CSDL.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Thử thách ẩn xác minh ở server (vd: Cloudflare Turnstile)</div><div class="lz-nsub">Chạy kiểm chứng trình duyệt không cần giải đố ở biên, rồi <strong>xác minh token ở backend</strong> qua API <code>siteverify</code> của Turnstile — kiểm tra <code>success</code>, <code>action</code>, <code>hostname</code> (và <code>cdata</code> nếu dùng). Mỗi token chỉ gọi <code>siteverify</code> thành công được một lần và tự hết hạn sau 300 giây do Cloudflare đảm bảo (nếu tự dựng thử thách như trong Demo 3 thì lưu thêm bảng token đã dùng của bạn) để bot <code>curl</code> và bot phát lại (replay) chết ngay từ cửa.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Chấm điểm rủi ro đa tín hiệu (trọng số thấp cho IP dùng chung!)</div><div class="lz-nsub">Cộng điểm từ ASN trung tâm dữ liệu (datacenter — rủi ro cao), dấu hiệu headless/TLS bất thường (cao), thời gian bấm phi nhân loại <code>&lt; 30 ms</code> (trung-cao), tài khoản vừa tạo (trung bình), còn số người chung IP chỉ mang <strong>trọng số thấp</strong> để sinh viên Wi-Fi trường không bao giờ vượt ngưỡng phạt chỉ vì dùng NAT.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Phản ứng theo cấp độ: Step-Up hoặc làn chậm im lặng (Slow Lane)</div><div class="lz-nsub">Đừng vội hét <code>403 YOU_ARE_A_BOT_REASON_HEADLESS</code> — bạn đang cho lập trình viên bot một bộ test miễn phí để chỉnh script! Thay vào đó, đẩy lưu lượng rủi ro cao sang <strong>làn chậm im lặng (shadow/slow lane)</strong> hoặc bật thử thách bổ sung để bot đốt thời gian trong khi người thật ở làn chính mua vé trước.</div></div></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — chỉ kiểm Turnstile/CAPTCHA ở React hoặc quên <code>UNIQUE(event_id, user_id)</code> khi vào hàng.</strong> Hai lỗi này xuất hiện liên tục trong đồ án sinh viên lẫn dự án junior: (1) chỉ mở khoá nút &quot;Vào hàng&quot; trên React khi widget gọi callback mà backend Express/Spring không gọi API xác minh token — một vòng lặp <code>curl</code> 3 dòng bỏ qua React hoàn toàn; và (2) có xác minh token ở backend nhưng không khoá 1 suất/tài khoản — kẻ xấu giải 20 challenge rồi giữ 20 chỗ cho cùng một tài khoản. Luôn bắt buộc <strong>xác minh challenge dùng một lần ở server VÀ ràng buộc duy nhất theo tài khoản</strong> đi cùng nhau.</p></div>

<p>Hãy chạy sống phễu chống bot 4 tầng ở Demo 3 Phần A (<code>chay/sysd-9-3-hang-cho/03-chong-bot-va-kiem-soat-luot-vao-thich-ung.mjs</code>) trên <code>node:sqlite</code> với 5 nhóm lưu lượng thật — trong đó có 30 sinh viên FPTU cùng ngồi sau một IP NAT ký túc xá (<code>203.0.113.50</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-9-3-hang-cho/03-chong-bot-va-kiem-soat-luot-vao-thich-ung.mjs (trích Phần A)</span>
function computeRiskScore(req) {
  let score = 0;
  if (req.isDatacenterAsn) score += 45;
  if (req.headlessMarker) score += 40;
  if (req.clickLatencyMs &lt; 30) score += 25;
  if (req.accountAgeDays &lt; 1) score += 15;
  if (req.sharedIpCount &gt; 20) score += 10; <span class="tok-comment">// Wi-Fi trường chỉ +10 -&gt; không bao giờ chạm ngưỡng &gt;= 60!</span>
  return score;
}
<span class="tok-comment">// Tầng 1: verifyChallengeOnce() -&gt; Tầng 2: risk &gt;= 60 -&gt; SLOW_SHADOW -&gt; Tầng 3: PK(event_id, user_id)</span></code></pre>

<p>Output chạy thật trên máy soạn (macOS arm64, Node v26.8.1, <code>node:sqlite</code>):</p>

<div class="out">=== PHAN A: PHEU CHONG BOT 4 TANG &amp; CHONG CHAN OAN WI-FI TRUONG (NODE:SQLITE) ===
Nhom luu luong                             |   MAIN |   SLOW | Chan Ch. | Chan Dup
----------------------------------------------------------------------------------
1. SV FPTU cung Wi-Fi NAT (30)             |     30 |      0 |        0 |        0
2. Bot curl bo qua Turnstile (40)          |      0 |      0 |       40 |        0
3. Bot replay 1 token Turnstile (25)       |      0 |      1 |       24 |        0
4. 1 TK mo 20 tab gian hang                |      1 |      0 |        0 |       19
5. Bot giai challenge + DC/Headless (35)   |      0 |     35 |        0 |        0
=&gt; SV Wi-Fi NAT vao MAIN: 30/30 (0.0% chan oan!) | Tong hang MAIN = 31 (chi 30 SV + 1 suat dau cua TK multi-tab) | Bot bi chan/tach sang SLOW = 36 + chan o cua.</div>

<p>Đọc từng dòng kết quả: toàn bộ <strong><code>30/30</code> sinh viên FPTU dùng chung 1 IP NAT</strong> đều đi thẳng vào làn chính <code>MAIN</code> (<strong><code>0,0%</code> chặn oan</strong>); cả <code>40</code> bot <code>curl</code> bị loại ở Tầng 1; <code>24/25</code> lượt phát lại 1 token bị bảng token đã dùng của demo (mô phỏng cơ chế chỉ <code>siteverify</code> được một lần của Turnstile) chặn đứng (và ngay cả lượt đầu tiên tiêu thụ được token cũng bị đẩy sang <code>SLOW_SHADOW</code> vì lộ ASN datacenter + headless!); tài khoản mở 20 tab chỉ lấy được đúng <code>1</code> suất và bị từ chối <code>19</code> lượt trùng nhờ <code>PRIMARY KEY (event_id, user_id)</code>; và cả <code>35</code> bot thuê giải challenge từ datacenter đều bị lái êm sang <code>SLOW_SHADOW</code> để không tranh suất của người thật.</p>

<h3>4. Cloudflare Waiting Room: kiến trúc thực tế ở biên và khi nào dùng dịch vụ sẵn vs tự dựng</h3>

<p>Vì <code>cuongthai.com</code> vốn đang chạy sau <strong>Cloudflare (DNS + proxy) → nginx → Docker Compose (1 VPS 6 GB RAM)</strong>, việc hiểu cách một phòng chờ biên managed (được quản lý sẵn) như <strong>Cloudflare Waiting Room</strong> hoạt động giúp ích trực tiếp cho cả dự án cá nhân lẫn khi bạn đi thực tập OJT.</p>

<p>Thay vì để làn sóng request tràn tới nginx hay Express, Cloudflare chặn và giữ phòng chờ ngay trên mạng biên toàn cầu ở bất kỳ hostname và đường dẫn nào bạn cấu hình (ví dụ <code>tickets.example.com/checkout</code>):</p>

<ul>
  <li><strong>Cookie <code>__cfwaitingroom</code>:</strong> Khi khách vào route được bảo vệ, biên Cloudflare kiểm tra hoặc cấp cookie <code>__cfwaitingroom</code> đã mã hoá/ký để theo dõi khách đang <em>hoạt động (active)</em> tại origin hay đang <em>chờ (queued)</em> trong phòng chờ, kèm thời gian chờ ước tính.</li>
  <li><strong><code>total_active_users</code> (chính là <code>M_active</code> của Định luật Little):</strong> Số người dùng hoạt động đồng thời tối đa được phép vào origin. Khi chạm trần này, mọi khách đến thêm đều bị giữ lại ở biên.</li>
  <li><strong><code>new_users_per_minute</code> (chính là <code>R_admit</code>):</strong> Số khách mới tối đa được thả từ phòng chờ vào origin mỗi phút — ngăn cú giẫm đạp (thundering herd) ngay cả khi hàng trăm phiên cùng kết thúc một lúc.</li>
  <li><strong><code>session_duration</code>:</strong> Thời gian không hoạt động (tính bằng phút) trước khi một phiên active hết hạn và trả suất về kho (mặc định mỗi request sẽ gia hạn phiên trừ khi bạn bật <code>disable_session_renewal</code> để giới hạn tổng thời gian ở trong trang).</li>
  <li><strong><code>queueing_method</code>, Sự kiện có lịch (Event pre-queue) &amp; <code>queue_all</code>:</strong> <code>queueing_method</code> hỗ trợ <code>fifo</code> (vào trước ra trước), <code>random</code> (chọn ngẫu nhiên), <code>passthrough</code> (cho đi thẳng ngày thường) và <code>reject</code>. <strong>Sảnh chờ trước giờ G (pre-queue)</strong> là tính năng riêng của <strong>Event</strong> trong Cloudflare Waiting Room, cấu hình bằng <code>prequeue_start_time</code>, <code>event_start_time</code> và <code>queueing_method: &quot;random&quot;</code> để xáo trộn công bằng nhóm đến sớm khi sự kiện bắt đầu. Ngược lại, <code>queue_all: true</code> chỉ có tác dụng xếp hàng <em>mọi người</em> kể cả khi vẫn còn suất trống — hãy xem <code>queue_all</code> là <strong>nút phanh khẩn cấp</strong> (hoặc giữ khách khi bảo trì), không phải công tắc tắt đi là tự xáo trộn pre-queue.</li>
  <li><strong><code>json_response_enabled</code>:</strong> Với SPA React hoặc app di động (Flutter/React Native), khi client gửi <code>Accept: application/json</code>, biên trả về JSON trạng thái hàng chờ (đang chờ hay không, thời gian chờ, chu kỳ làm mới) để app tự vẽ màn hình chờ mượt mà thay vì nhận trang HTML.</li>
</ul>

<p>Dưới đây là cấu hình JSON minh hoạ cho Cloudflare Waiting Room API khớp với con số siêu concert ở Demo 1 (<strong>lưu ý:</strong> đoạn này không chạy trong bài — cần tài khoản Cloudflare có bật Waiting Room; hành vi tương đương về cookie ký, trần active và hàng chờ đã chạy thật ở Demo 1, Demo 2 và Demo 3):</p>

<pre><code class="language-json">{
  "waiting_room": {
    "name": "concert_2026_checkout_room",
    "host": "tickets.example.com",
    "path": "/checkout",
    "total_active_users": 2000,
    "new_users_per_minute": 400,
    "session_duration": 5,
    "disable_session_renewal": false,
    "queueing_method": "fifo",
    "queue_all": false,
    "json_response_enabled": true,
    "default_template_language": "vi-VN"
  },
  "scheduled_event": {
    "name": "concert_2026_drop_0800",
    "prequeue_start_time": "2026-12-15T07:45:00+07:00",
    "event_start_time": "2026-12-15T08:00:00+07:00",
    "event_end_time": "2026-12-15T11:00:00+07:00",
    "queueing_method": "random"
  }
}</code></pre>

<p>Khi nào bạn nên <strong>tự dựng phòng chờ</strong> (vd: Cloudflare Workers + Redis + Express/Spring) thay vì dùng Cloudflare Waiting Room có sẵn? Khi nghiệp vụ đòi hỏi trạng thái <em>đặc thù của ứng dụng</em> mà cookie biên chung chung khó diễn đạt trọn vẹn: ví dụ bắt buộc cứng <strong>1 mã sinh viên SSO = 1 suất (<code>UNIQUE(event_id, user_id)</code>)</strong>, chia làn ưu tiên có trọng số cho hội viên VIP/đặt trước, hoặc gắn tốc độ gọi trực tiếp vào chỉ số pool PostgreSQL bằng AIMD. Khi tự dựng, một đoạn script Lua nguyên tử trong Redis (nối tiếp <a href="/courses/system-design/learn?lessonSlug=sysd-5-2-redis-lua">Bài 5.2</a>) sẽ gọi đợt khách tiếp theo và cập nhật biến <code>serving_seq</code> cho tầng Edge cache:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Đoạn Redis Lua minh hoạ gọi đợt khách mới (không chạy trong bài — không cần bật Redis</span>
<span class="tok-comment">// daemon; logic active-slot và điều khiển AIMD tương đương đã chạy thật ở Demo 1 &amp; Demo 3)</span>
<span class="tok-comment">// KEYS[1] = &quot;wr:concert:serving_seq&quot;   KEYS[2] = &quot;wr:concert:active_sessions&quot; (ZSET score=expireTs)</span>
<span class="tok-comment">// ARGV[1] = nowSec, ARGV[2] = activeCap, ARGV[3] = maxPromoteThisTick</span>
const LUA_ADVANCE_FRONTIER = [
  &apos;redis.call(&quot;ZREMRANGEBYSCORE&quot;, KEYS[2], &quot;-inf&quot;, ARGV[1])&apos;,
  &apos;local active = redis.call(&quot;ZCARD&quot;, KEYS[2])&apos;,
  &apos;local free = tonumber(ARGV[2]) - active&apos;,
  &apos;if free &lt;= 0 then return {0, tonumber(redis.call(&quot;GET&quot;, KEYS[1]) or &quot;0&quot;), active} end&apos;,
  &apos;local step = math.min(free, tonumber(ARGV[3]))&apos;,
  &apos;local nextSeq = redis.call(&quot;INCRBY&quot;, KEYS[1], step)&apos;,
  &apos;return {step, nextSeq, active}&apos;
].join(&apos;&#92;n&apos;);</code></pre>

<table>
  <thead>
    <tr>
      <th>Khía cạnh đánh đổi</th>
      <th>Dùng sẵn (Cloudflare Waiting Room)</th>
      <th>Tự dựng (Edge Worker + Redis + Origin)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Thời gian triển khai</strong></td>
      <td>Nhanh — chỉ cấu hình dashboard/Terraform, không sửa code backend (ước lượng của tác giả)</td>
      <td>Lâu hơn nhiều — tự dựng và test tải ký token, xoay khoá, giao diện, giám sát (thường tính theo tuần tuỳ đội, ước lượng của tác giả)</td>
    </tr>
    <tr>
      <td><strong>Bảo vệ bán kính ảnh hưởng VPS</strong></td>
      <td>Tối đa — lưu lượng dừng tại PoP Cloudflare trước khi chạm VPS/VPC</td>
      <td>Cao <em>chỉ khi</em> polling chạy ở Edge Worker/CDN; rất rủi ro nếu poll về VPS</td>
    </tr>
    <tr>
      <td><strong>Luật nghiệp vụ tuỳ biến</strong></td>
      <td>Giới hạn theo host/path và các chế độ chuẩn (luật nâng cao cần gói cao hơn)</td>
      <td>Toàn quyền: <code>UNIQUE(event_id, user_id)</code>, làn VIP có trọng số, AIMD theo chỉ số PG</td>
    </tr>
    <tr>
      <td><strong>Nhất quán nhiều vùng địa lý</strong></td>
      <td>Cloudflare tự điều phối giữa các PoP (hội tụ cuối cùng)</td>
      <td>Đội bạn phải tự vận hành Redis toàn cầu / Durable Objects và xử lý failover</td>
    </tr>
    <tr>
      <td><strong>Chi phí &amp; công vận hành</strong></td>
      <td>Phí gói add-on managed (tuỳ gói); gần như 0 công bảo trì</td>
      <td>Tiền hạ tầng thấp (Redis + Workers), nhưng tốn công kỹ sư và trực sự cố</td>
    </tr>
    <tr>
      <td><strong>Phù hợp nhất khi</strong></td>
      <td>Đội nhỏ, sự kiện mở bán gấp, bảo vệ nhanh 1 VPS như <code>cuongthai.com</code></td>
      <td>Nền tảng bán vé chuyên nghiệp, LabFlow đa trường có luật SSO chặt từng sinh viên</td>
    </tr>
  </tbody>
</table>

<h3>5. Công bằng vs thông lượng: FIFO ngây thơ, xổ số sảnh chờ trước giờ G và điều khiển thích ứng AIMD</h3>

<p>Đây là đánh đổi tinh tế nhất của cả bài: <strong>công bằng (fairness) và thông lượng (throughput) luôn kéo nhau về hai phía</strong>. Nếu chỉ tối ưu thông lượng thô, bot sẽ gom sạch vé; nếu chỉ xếp hàng FIFO (First-In, First-Out — đến trước vào trước) ngây thơ, bạn vừa vẫn thua bot bấm ở mức mili-giây, vừa bị lãng phí suất thanh toán vì những người đã tắt tab từ lâu!</p>

<p><strong>Bốn cơ chế giải bài toán công bằng vs thông lượng:</strong></p>
<ol>
  <li><strong>Xổ số sảnh chờ trước giờ G (Pre-Queue Randomized Lottery) + FIFO sau giờ mở cửa:</strong> Mở sảnh chờ trước giờ G 15 phút (trên Cloudflare Waiting Room, cấu hình qua Event với <code>prequeue_start_time</code>, <code>event_start_time</code> và <code>queueing_method: &quot;random&quot;</code>). Để cookie đã ký khớp với lần xáo trộn lúc 08:00:00 (như đã giải rõ ở Mục 2), bạn dùng một trong hai cách: phát phiếu <code>PREQUEUE</code> chưa có <code>seq</code> trong khung 07:45–08:00 rồi xáo Fisher–Yates (<code>crypto.randomInt</code>) lúc 08:00:00 và đổi sang cookie <code>QUEUED</code> có <code>seq</code> chốt, <em>hoặc</em> cấp khoá thứ tự ngẫu nhiên ngay lúc vào hàng. Nhờ đó, bot bấm lúc <code>08:00:00.002</code> <strong>không có bất kỳ lợi thế tốc độ nào</strong> so với sinh viên vào từ 07:55; ai đến <em>sau</em> 08:00:00 mới xếp FIFO phía sau nhóm đã xáo trộn.</li>
  <li><strong>Phá nghẽn đầu hàng (Head-of-Line — HoL Blocking) do suất &quot;ma&quot;:</strong> Giả sử 25% người trong hàng đã chán và tắt trình duyệt từ 10 phút trước. Nếu bộ gọi tốc độ tĩnh cứ gọi số của họ rồi đứng chờ hết 60–120 giây gia hạn mới gọi người tiếp theo, quầy thanh toán bị bỏ trống lãng phí! Cách sửa: theo dõi nhẹ <strong>nhịp tim / lần poll gần nhất (heartbeat / poll recency)</strong> (hoặc bù nhẹ theo tỉ lệ bỏ cuộc đo được) để các tab đã tắt không khoá suất của người đang ngồi chờ thật.</li>
  <li><strong>Nghịch lý &quot;tốc độ thanh toán của người thật&quot;:</strong> Bot thanh toán xong trong ~10 giây; người thật tốn 45–120 giây đọc kỹ vị trí ghế và nhập mã OTP/3DS ngân hàng. Vì thế một hàng chờ toàn bot trớ trêu thay lại bán hết vé <em>nhanh hơn</em> trên giấy! Đừng bao giờ lấy &quot;bán sạch trong 90 giây&quot; làm thước đo thành công — phải đo <strong>tỉ lệ người thật mua được vé</strong> đi kèm hiệu suất sử dụng suất.</li>
  <li><strong>Kiểm soát lượt vào thích ứng AIMD (Additive Increase, Multiplicative Decrease — tăng tuyến tính, giảm theo bội):</strong> Tốc độ gọi cố định (vd luôn 400 người/phút) sẽ gãy ngay khi một dịch vụ phía sau bị chậm. Giả sử cổng thanh toán chậm gấp 3,5× giữa chừng làm <code>T_checkout</code> kéo dài từ 40 giây lên 140 giây. Theo Định luật Little, cứ giữ <code>R_admit = 400/phút</code> sẽ làm tràn sảnh thanh toán 3,5× và nổ <code>502/504</code> dây chuyền! Mượn đúng nguyên lý kiểm soát tắc nghẽn của TCP: khi <code>p99</code> khoẻ thì tăng <code>R_admit</code> từ từ (<code>+30/phút</code>); hễ <code>p99</code> vượt ngưỡng hoặc có <code>5xx &gt; 0</code> thì <strong>cắt đôi tốc độ ngay lập tức (<code>× 0,5</code>)</strong>!</li>
</ol>

<p>Đầu tiên, xem mô phỏng sự kiện rời rạc của Demo 1 Phần B (<code>chay/sysd-9-3-hang-cho/01-uoc-luong-phong-cho-va-cong-bang.mjs</code>) so sánh cả 4 chính sách trên đúng cùng 10.000 lượt đến (6.000 người thật + 4.000 bot) tranh 1.000 vé:</p>

<div class="out">=== PHAN B: MO PHONG CONG BANG VS THONG LUONG (4 CHINH SACH CHO CUNG MOT DOT MO BAN) ===
Gia dinh: 1,000 ve | 10,000 luot den (6,000 nguoi that + 4,000 bot) | ActiveCap = 120 | bo tab khi cho = 25%
Chinh sach kiem soat            | Nguoi thang | Bot thang | Ti le nguoi | 503 / Ghost | Hieu suat |  Ban het
------------------------------------------------------------------------------------------------------------
1. Chi Load Shedding (503)      |          57 |       943 |        5.7% |   3,739,475 |     99.6% |     101s
2. FIFO thuan (khong xao tron)  |           0 |     1,000 |        0.0% |           0 |     18.0% |     500s
3. Pre-Queue Random + Static    |         662 |       338 |       66.2% |         205 |     73.1% |     620s
4. Random + BotGate + Adaptive  |         914 |        86 |       91.4% |         299 |    100.0% |     582s
=&gt; Chinh sach 1 (chi 503): bot chiem gan het ve (94.3%) va tao 3,739,475 loi 503.
=&gt; Chinh sach 2 (FIFO thuan): bot bam 0-25ms chiem 100.0% ve, nguoi that bi day ra sau.
=&gt; Chinh sach 3 (Pre-Queue Random + Static): ti le nguoi thang tang len 66.2%, nhung 205 slot bo tab gay HoL blocking (ban het trong 620s).
=&gt; Chinh sach 4 (Random + BotGate + Adaptive): nguoi that giu 91.4% ve, hieu suat slot 100.0%, ban sach trong 582s (nhanh hon Static du nguoi that thanh toan cham gap ~7x bot!).</div>

<p>Tiếp theo, xem Demo 3 Phần B (<code>chay/sysd-9-3-hang-cho/03-chong-bot-va-kiem-soat-luot-vao-thich-ung.mjs</code>) bơm sự cố <strong>cổng thanh toán chậm đột ngột gấp 3,5×</strong> ở các tick 20–35 trong phiên mở bán 60 tick (10 phút), so sánh bộ gọi tĩnh (<code>400/phút</code>) với bộ điều khiển thích ứng AIMD:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-9-3-hang-cho/03-chong-bot-va-kiem-soat-luot-vao-thich-ung.mjs (luật AIMD Phần B)</span>
if (adaptive) {
  if (p99Ms &gt; TARGET_P99_MS || err5xx &gt; 0 || loadRatio &gt; 0.85) {
    ratePerMin = Math.max(minRate, Math.floor(ratePerMin * 0.5)); <span class="tok-comment">// Giảm đôi ngay lập tức (MD)!</span>
  } else if (p99Ms &lt; TARGET_P99_MS * 0.75 &amp;&amp; loadRatio &lt; 0.7) {
    ratePerMin = Math.min(maxRate, ratePerMin + 30);              <span class="tok-comment">// Tăng chậm tuyến tính (AI)</span>
  }
}</code></pre>

<div class="out">=== PHAN B: STATIC RATE VS ADAPTIVE AIMD KHI CONG THANH TOAN CHAM DOT NGOT (60 TICK x 10s) ===
Gia dinh: Static = 400/phut | Muc tieu p99 &lt;= 180 ms | Su co tick 20..35: checkout cham gap 3.5x
Bo dieu khien                 |  Cho vao | Thanh cong |  Loi 5xx | Ti le 5xx |  p99 dinh | Tick qua tai
------------------------------------------------------------------------------------------------------
1. Static Rate (400/phut)     |    4,020 |      3,708 |      110 |      2.7% |  1,018 ms |        11/60
2. Adaptive AIMD Controller   |    3,672 |      3,434 |        0 |      0.0% |    191 ms |         0/60
Dien bien theo moc thoi gian (tick 15=binh thuong, 22=bat dau cham, 30=giua su co, 45=hoi phuc):
  1. Static Rate (400/phut)   : t15[rate=400/m, p99=58ms, 5xx=0] | t22[rate=400/m, p99=120ms, 5xx=0] | t30[rate=400/m, p99=706ms, 5xx=11] | t45[rate=400/m, p99=60ms, 5xx=0]
  2. Adaptive AIMD Controller : t15[rate=480/m, p99=61ms, 5xx=0] | t22[rate=480/m, p99=183ms, 5xx=0] | t30[rate=80/m, p99=104ms, 5xx=0] | t45[rate=440/m, p99=58ms, 5xx=0]
=&gt; Danh doi ro rang: AIMD chap nhan ha toc do tam thoi trong 160s su co de cat 110 loi 5xx xuong 0, giam p99 dinh 5.3x (1,018 ms -&gt; 191 ms) va tu tang toc lai khi hoi phuc.</div>

<p>Nhìn kỹ sự đánh đổi thẳng thắn trong bảng: lúc hệ thống khoẻ (<code>t15</code>), AIMD đẩy khách <em>nhanh hơn</em> một chút so với Static (<code>480/m</code> vs <code>400/m</code>). Ngay khoảnh khắc cổng thanh toán chậm ở <code>t22</code> (<code>p99 = 183 ms &gt; 180 ms</code>), AIMD tự bóp tốc độ xuống <code>80/m</code> tại <code>t30</code>, giữ <code>p99 = 104 ms</code> với <strong><code>0</code> lỗi 5xx</strong> trong khi Static vẫn húc đều <code>400/m</code> vào tường (<code>p99</code> vọt <code>1.018 ms</code>, nổ <code>110</code> lỗi 5xx). Vì sao chọn ngưỡng <code>p99 &gt; 180 ms</code>? Vì trong mô hình này mức nền khoẻ là ~55–105 ms còn điểm gãy bão hoà xảy ra quanh 210 ms — đặt ngưỡng kích hoạt ở 180 ms tạo biên an toàn để AIMD phanh <em>trước khi</em> lỗi 5xx nổ dây chuyền (ngoài thực tế bạn lấy ngưỡng hơi thấp hơn điểm gãy đo được từ bài test tải k6). Cũng phải nhìn thẳng vào <strong>cái giá về thông lượng</strong>: suốt 10 phút mô phỏng, tổng lượt thanh toán thành công của AIMD <em>thấp hơn</em> Static (<code>3.434</code> so với <code>3.708</code>, giảm ~7,4%) — đó là cái giá đánh đổi có chủ đích để cắt 110 ca lỗi 5xx về 0 và giảm đỉnh p99 <code>5,3×</code>. Cuối cùng, đừng đưa trực tiếp một mẫu <code>p99</code> thô đơn lẻ vào phép cắt đôi <code>× 0,5</code> kẻo tốc độ bị giật dao động (răng cưa); ngoài thực tế cần làm mượt <code>p99</code> bằng <strong>trung bình trượt / EWMA</strong> và giữ vùng đệm (hysteresis) giữa ngưỡng giảm (<code>&gt; 180 ms</code>) với ngưỡng tăng trở lại (<code>&lt; 135 ms</code>).</p>

<h3>6. Góc nhìn kẻ xấu &amp; Nếu… thì sao?</h3>

<p><strong>Bốn đòn kẻ xấu hay dùng để phá phòng chờ ảo — và cách bịt từng lỗ:</strong></p>
<ul>
  <li><strong>Đánh thẳng vào IP gốc (Direct-to-Origin Bypass):</strong> Cò vé tra lịch sử DNS tìm IP thật của VPS rồi gọi thẳng <code>POST /checkout/hold</code> tới nginx, đi vòng qua Cloudflare Waiting Room hoàn toàn. <strong>Cách phòng:</strong> khoá tường lửa VPS chỉ nhận cổng 80/443 từ dải IP Cloudflare (hoặc dùng Cloudflare Tunnel), ĐỒNG THỜI bắt middleware ở Origin xác minh vé <code>ADMITTED</code> có chữ ký của Edge (nối tiếp <a href="/courses/system-design/learn?lessonSlug=sysd-5-4-dat-dau">Bài 5.4</a>).</li>
  <li><strong>Chợ đen bán suất hàng chờ (&quot;Queue-as-a-Service&quot;):</strong> Cò vé mở 2.000 hồ sơ trình duyệt trong sảnh chờ trước giờ G, rồi rao bán cookie/link của 50 vị trí đầu tiên trên Telegram/Discord. <strong>Cách phòng:</strong> gắn chặt vé <code>ADMITTED</code> với <code>userId</code> đã đăng nhập và mã băm vân tay phiên (<code>fp</code>), giữ <code>admit_ttl</code> ngắn (90–120 giây) và không cho chuyển giỏ hàng thanh toán sang tài khoản khác.</li>
  <li><strong>Bơm bão polling phá phòng chờ:</strong> Kẻ phá hoại mở DevTools sửa bộ đếm JS từ 15 giây xuống 50 mili-giây rồi bắn liên thanh vào <code>GET /queue/status</code>. <strong>Cách phòng:</strong> phục vụ <code>serving_seq</code> từ cache ở Edge (poll nhiều cũng không chạm origin) và đặt rate limit ở biên (vd 10 req/phút mỗi token/IP) cắt kẻ phá hoại mà không ảnh hưởng người poll bình thường mỗi 15 giây.</li>
  <li><strong>Phát lại vé song song (Parallel Pass Replay):</strong> Một người nhận được vé <code>ADMITTED</code> bắn đồng thời 10 request <code>POST /checkout/enter</code> để mở 10 phiên thanh toán từ một lượt xếp hàng. <strong>Cách phòng:</strong> thao tác chèn nguyên tử <code>jti</code> dùng một lần ở Demo 2 (<code>PRIMARY KEY (jti)</code> hoặc Redis <code>SET jti 1 NX EX 300</code>) đảm bảo đúng 1 request lọt qua, 9 request còn lại nhận <code>HTTP 409</code>.</li>
</ul>

<p><strong>Bốn câu hỏi vận hành &quot;Nếu… thì sao?&quot;:</strong></p>
<ol>
  <li><strong>Nếu người đang chờ bấm F5 tải lại trang hoặc đi xe buýt chuyển từ Wi-Fi sang 4G thì sao?</strong> Cookie <code>QUEUED</code> có cờ <code>HttpOnly</code> vẫn nằm nguyên trong trình duyệt, nên tải lại trang hay đổi IP <strong>tuyệt đối không được</strong> đá họ ra cuối hàng! Hãy gắn vị trí hàng chờ với <code>qid</code> + <code>userId</code>, đừng bao giờ gắn cứng vào địa chỉ IP.</li>
  <li><strong>Nếu máy chủ Redis giữ biến <code>serving_seq</code> bị khởi động lại giữa giờ mở bán thì sao?</strong> Thiết kế cửa soát vé theo nguyên tắc <strong>fail-closed cho lượt gọi mới, nhưng fail-open cho các phiên đang thanh toán</strong>. Người đã vào trong vẫn trả tiền xong bình thường; việc gọi người mới tạm dừng 10–30 giây chờ khôi phục <code>serving_seq</code> từ mốc lưu định kỳ trong PostgreSQL (hoặc ngưỡng tăng đơn điệu) để không bao giờ gọi lùi số hay xả lũ xuống CSDL.</li>
  <li><strong>Nếu vé đã bán hết sạch trong khi còn 180.000 người đứng chờ thì sao?</strong> Bật ngay cờ <code>&quot;sold_out&quot;: true</code> trong tệp JSON <code>serving_seq</code> cache ở Edge! Trong vòng 5–15 giây, toàn bộ 180.000 trình duyệt đọc thấy cờ này, tự dừng polling (đưa lưu lượng biên về 0) và hiện thông báo trung thực &quot;Đã hết vé&quot; thay vì bắt hàng trăm nghìn người ngồi nhìn vòng xoay vô ích.</li>
  <li><strong>Nếu đây là LabFlow ở 1 trường đại học so với 50 trường (<a href="/courses/system-design/learn?lessonSlug=sysd-13-2-kien-truc">Bài 13.2</a>) thì sao?</strong> Ở 1 cơ sở FPTU (2.500 sinh viên), đừng tự phức tạp hoá bằng phòng chờ đầy đủ — ràng buộc CSDL của Bài 9.2 + rate limit cơ bản là nhanh và gọn nhất. Khi mở rộng lên 50 trường dùng chung một nền tảng đa khách hàng (multi-tenant, hơn 50.000 sinh viên mở đăng ký cùng 08:00), hãy bật <strong>phòng chờ tách theo từng trường</strong> (khoá theo <code>university_id</code>) để cơn sốt của 1 trường lớn không làm nghẽn 49 trường còn lại!</li>
</ol>

<h3>7. Ở công ty làm thế nào?</h3>

<ul>
  <li><strong>Ví dụ hệ thống thật ngoài ngành (mô tả định tính):</strong> Các sàn bán vé lớn như <strong>Ticketmaster (Smart Queue / Verified Fan)</strong> kết hợp đăng ký xác minh danh tính người hâm mộ trước ngày mở bán với phòng chờ trước giờ G và gán vị trí xếp hàng ngẫu nhiên lúc mở cửa để xoá lợi thế bấm mili-giây. Song song với dịch vụ tích hợp sẵn tại biên như <strong>Cloudflare Waiting Room</strong>, các nhà cung cấp phòng chờ ảo chuyên dụng như <strong>Queue-it</strong> đặt lớp kết nối tại CDN/reverse proxy, cấp token hàng chờ đã ký, giữ lưu lượng dư trên trang chờ tĩnh và thả khách vào trang thanh toán của doanh nghiệp theo nhịp kiểm soát (các ngưỡng nội bộ và con số năng lực cụ thể không công khai kiểm chứng ở đây nên bài chỉ mô tả mẫu kiến trúc ở mức định tính).</li>
  <li><strong>Design Doc &amp; Sổ tay trực sự cố (Runbook) trước ngày mở bán:</strong> Trước mọi đợt mở bán lớn, đội kỹ thuật phải viết rõ con số đã đo: điểm gãy bão hoà thực tế của origin từ bài test tải k6 (sẽ học kỹ ở khoá <a href="/courses/performance-load-testing">Performance &amp; Load Testing</a>), ngưỡng <code>M_active</code> được chọn (thường lấy 60–70% điểm gãy để chừa biên an toàn cho retry và đỉnh p99), tốc độ khởi điểm <code>R_admit</code>, <code>admit_ttl</code> và quy trình bấm phanh khẩn cấp <code>queue_all = true</code> trong 1 nút.</li>
  <li><strong>Bảng điều khiển 5 chỉ số vàng của phòng chờ:</strong> Kỹ sư trực theo dõi trực tiếp 5 biểu đồ trong suốt giờ mở bán: (1) <code>queue_depth</code> (số người đang chờ), (2) <code>admit_rate_per_min</code> (tốc độ gọi thực tế), (3) <code>active_checkout_sessions</code> so với trần <code>M_active</code>, (4) <code>admit_conversion_rate</code> (tỉ lệ người được gọi thật sự bước vào thanh toán — nếu tụt dưới 50% là có dấu hiệu suất ma hoặc lỗi chuyển hướng ở Edge!), và (5) <code>p99_ms</code> + tỉ lệ <code>5xx</code> + mức dùng pool PostgreSQL ở origin.</li>
  <li><strong>Phanh khẩn cấp &amp; Rollback không rớt đơn:</strong> Nếu cổng thanh toán hoặc CSDL bắt đầu nổ 5xx, kỹ sư trực bật <code>queue_all = true</code> (hoặc hạ <code>R_admit = 0</code>) trong chưa đầy 5 giây. Các phiên đang trả tiền dở tự hoàn tất êm trong 2–5 phút tiếp theo mà không mất đơn nào, còn khách mới chờ lịch sự trên trang phòng chờ thay vì nhìn màn hình <code>502 Bad Gateway</code>.</li>
  <li><strong>Triển khai trên Node.js (Express) vs Spring Boot:</strong> Ở Express, đặt middleware kiểm tra vé HMAC <code>ADMITTED</code> chạy <em>trước</em> cả bước parse JSON body trên nhánh <code>/checkout/*</code>; ở Spring Boot, đặt đúng phép kiểm đó trong một <code>OncePerRequestFilter</code> chạy trước truy vấn CSDL của Spring Security để các request thiếu hoặc sai vé bị loại trong vài micro-giây mà không đụng vào pool HikariCP.</li>
</ul>

<div class="note-ct"><p><strong>Liên hệ trực tiếp với <code>cuongthai.com</code>:</strong> Dù <code>cuongthai.com</code> chạy trên một VPS 6 GB RAM (<code>Cloudflare → nginx → Docker Compose</code>), bạn vốn đã có sẵn đúng lớp biên Cloudflare cần thiết cho phòng chờ! Ngày thường, <code>limit_req</code> của nginx (<a href="/courses/nginx/learn?lessonSlug=nginx-7-1-limit-req">Nginx — 7.1</a>) và hạn mức câu hỏi AI theo người dùng là đủ. Nếu sau này bạn mở một đợt phát suất học miễn phí giới hạn hoặc sự kiện thi trực tuyến có hẹn giờ trên <code>cuongthai.com</code>, đặt một lớp phòng chờ biên trước route đăng ký sẽ bảo vệ VPS 6 GB khỏi cảnh hết RAM <code>Exit 137</code> hay lỗi Cloudflare <code>524</code>.</p></div>

<h3>8. Phỏng vấn viên sẽ hỏi</h3>

<ol>
  <li><strong>[Intern / Fresher] &quot;Tại sao không dùng Rate Limiter (429) hay Load Shedding (503) luôn cho gọn mà phải dựng Phòng chờ ảo khi mở bán vé?&quot;</strong>
    <p><em>Câu trả lời mẫu:</em> Rate limiter giới hạn theo từng người dùng hoặc IP riêng lẻ, nên 200.000 người mới mỗi người bấm đúng 1 lần vẫn đánh sập CSDL. Load shedding cứu được server bằng <code>503</code> nhanh nhưng đẩy người dùng vào vòng lặp bấm F5 — tạo bão thử lại nơi script retry tốc độ cao áp đảo người thật (trong mô hình mô phỏng Demo 1 Phần B với giả định 4.000 bot thử lại 10 lần/giây đấu với 6.000 người, bot chiếm 94,3% vé). Phòng chờ ảo hấp thụ đám đông ở biên và thả khách vào thanh toán thành dòng đều đặn, công bằng đúng theo sức chứa Định luật Little.</p>
    <p><em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Vậy khi nào bạn vẫn chọn 503 load shedding thay vì phòng chờ ảo?&quot; → Cho các API chạy nền máy-gọi-máy, sự cố CSDL đột xuất không hẹn trước, hoặc các API đọc rẻ tiền mà trả dữ liệu cache cũ tốt hơn bắt người dùng đứng chờ.</p>
    <p><em>Lỗi trả lời hay gặp:</em> Nói &quot;rate limiter chỉ để chống DDoS&quot; hoặc quên mất 100.000 người thật × 1 req/s vẫn bằng 100.000 req/s.</p>
  </li>
  <li><strong>[1–2 năm] &quot;Nếu 300.000 người đứng trong phòng chờ ảo và trình duyệt cứ 2 giây hỏi trạng thái một lần, chẳng phải chính phòng chờ đang DDoS backend của bạn sao?&quot;</strong>
    <p><em>Câu trả lời mẫu:</em> Đúng vậy — 300.000 / 2 giây = 150.000 req/s đâm thẳng vào origin! Cách giải quyết là tách vị trí cá nhân khỏi tiến độ toàn cục: đóng dấu số thứ tự <code>seq</code> một lần vào cookie ký HMAC-SHA256 lúc vào hàng, công bố DUY NHẤT một tệp JSON <code>serving_seq</code> cache công khai tại CDN/Edge (<code>max-age=5</code>), và cho trình duyệt poll mỗi 15 giây kèm rắc nhiễu (jitter). Với 40 Edge PoP, origin chỉ nhận ~8 req/s thay vì 150.000 req/s, còn khâu xác minh HMAC không trạng thái chạy hoàn toàn trên RAM không chạm CSDL (dùng Web Crypto <code>crypto.subtle.verify</code> trên Cloudflare Workers, hoặc <code>node:crypto</code> ở gateway Node.js — đạt ~72 nghìn lượt/giây trên 1 luồng Node.js ở Demo 2, lưu ý không suy thẳng số đo Node sang Worker).</p>
    <p><em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Sao không dùng WebSocket cho cả 300.000 người chờ?&quot; → Giữ 300.000 kết nối TCP/WebSocket có trạng thái đòi hỏi cả cụm gateway chuyên dụng (Chương 7), trong khi short polling có jitter qua CDN cache hoàn toàn không trạng thái, sống sót qua PoP khởi động lại và rẻ hơn rất nhiều.</p>
    <p><em>Lỗi trả lời hay gặp:</em> Gọi <code>ZRANK</code> trên Redis hoặc truy vấn PostgreSQL trong mỗi request polling.</p>
  </li>
  <li><strong>[2–3 năm] &quot;Làm sao ngăn bot đầu cơ chiếm hết hàng đầu mà vẫn không chặn oan 300 sinh viên dùng chung một Wi-Fi ký túc xá / NAT nhà mạng?&quot;</strong>
    <p><em>Câu trả lời mẫu:</em> Dùng phễu 4 tầng thay vì cấm IP: (1) mở sảnh chờ trước giờ G và xáo trộn ngẫu nhiên mật mã lúc mở bán để bot bấm mili-giây mất sạch lợi thế FIFO; (2) xác minh thử thách ẩn như Turnstile ở phía server qua <code>siteverify</code> (kiểm <code>success</code>, <code>action</code>, <code>hostname</code>; Cloudflare đảm bảo mỗi token chỉ dùng 1 lần trong 300 giây); (3) ép <code>UNIQUE(event_id, user_id)</code> trên tài khoản đã xác minh để chặn mở 100 tab; và (4) chấm điểm rủi ro đa tín hiệu đặt trọng số cao cho ASN datacenter, headless và timing &lt; 30 ms nhưng trọng số thấp cho IP dùng chung, lái lưu lượng đáng ngờ sang làn chậm thay vì khoá cứng IP NAT trường.</p>
    <p><em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Tại sao đẩy bot nghi vấn sang làn chậm im lặng thay vì trả HTTP 403 ngay?&quot; → Trả 403 ngay lập tức biến hệ thống thành máy báo đáp án giúp tác giả bot tinh chỉnh script vượt chặn chỉ trong vài phút; làn chậm làm giảm lợi nhuận của bot mà vẫn tránh chặn oan thảm khốc nếu người thật bị nhiễu tín hiệu.</p>
    <p><em>Lỗi trả lời hay gặp:</em> Dựa vào chặn IP cứng hoặc chỉ kiểm CAPTCHA trên giao diện frontend.</p>
  </li>
  <li><strong>[Senior 3+ năm] &quot;Giữa đợt mở bán, cổng thanh toán đột nhiên chậm gấp 4 lần làm thời gian checkout tăng từ 2 phút lên 8 phút. Bộ kiểm soát lượt vào của bạn phản ứng thế nào để không sập CSDL?&quot;</strong>
    <p><em>Câu trả lời mẫu:</em> Theo Định luật Little (<code>M_active = R_admit × T_checkout</code>), khi <code>T_checkout</code> tăng 4× mà <code>M_active</code> không đổi, giữ nguyên <code>R_admit</code> tĩnh sẽ làm số phiên thanh toán phình gấp 4× và làm bão hoà PostgreSQL. Bộ điều khiển thích ứng AIMD liên tục đọc <code>p99</code>, số phiên active và tỉ lệ 5xx mỗi 5–10 giây: ngay khi <code>p99</code> chạm ngưỡng, nó giảm theo bội (cắt đôi <code>R_admit</code> liên tiếp về mức sàn hoặc tạm dừng gọi mới để các phiên bên trong xả bớt), rồi tăng tuyến tính từ từ trở lại khi độ trễ cổng thanh toán hồi phục.</p>
    <p><em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Nếu bộ điều khiển chỉ dựa vào <code>total_active_users</code> với idle timeout 15 phút thì bị vấn đề gì?&quot; → Các phiên khách bỏ ngang không giải phóng suất ngay sẽ làm con số active bị phồng giả tạo, khiến hệ thống gọi người mới chậm hơn năng lực thật; cần chủ động giải phóng suất ngay trên sự kiện hoàn tất/huỷ đơn.</p>
    <p><em>Lỗi trả lời hay gặp:</em> Giữ nguyên tốc độ gọi cố định hoặc nói &quot;tự động scale-up PostgreSQL giữa trận&quot; (nâng cấp CSDL tốn nhiều phút, còn AIMD phản ứng trong vài giây).</p>
  </li>
</ol>

<h3>9. Chạy thử từng bước</h3>

<p>Cả ba demo chỉ dùng module có sẵn của Node.js (<code>node:crypto</code>, <code>node:perf_hooks</code>, <code>node:sqlite</code>) — không cần cài gói ngoài, không mở cổng mạng, chạy giống hệt nhau trên macOS, Linux và Windows. Từ Node 22.13+ / Node 23.4+ / Node 26+, chạy trực tiếp bằng <code>node</code> (nếu máy bạn đang chạy Node 22.5–22.12, thêm cờ <code>--experimental-sqlite</code>):</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Chạy ước lượng Định luật Little, băng thông polling và mô phỏng 4 chính sách Công bằng vs Thông lượng</span>
node chay/sysd-9-3-hang-cho/01-uoc-luong-phong-cho-va-cong-bang.mjs

<span class="tok-comment"># 2. Chạy token vào hàng ký HMAC-SHA256, 6 kịch bản tấn công/xoay khoá và đo tốc độ xác minh 1 luồng</span>
node chay/sysd-9-3-hang-cho/02-token-hang-cho-hmac-va-chong-gian-lan.mjs

<span class="tok-comment"># 3. Chạy phễu chống bot 4 tầng (0% chặn oan Wi-Fi NAT) và so sánh Static vs Adaptive AIMD</span>
node chay/sysd-9-3-hang-cho/03-chong-bot-va-kiem-soat-luot-vao-thich-ung.mjs</code></pre>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li><strong>Thử tác động khi thanh toán chậm gấp đôi và tỉ lệ bỏ tab tăng lên 40%:</strong> Chạy <code>CHECKOUT_MIN=10 ORIGIN_ACTIVE_CAP=1500 SIM_DROPOUT_PCT=40 node chay/sysd-9-3-hang-cho/01-uoc-luong-phong-cho-va-cong-bang.mjs</code>. Quan sát <code>R_admit/p</code> siêu concert giảm còn <code>150/m</code>, hiệu suất của Static tụt xuống <code>62,0%</code> (bán hết trong <code>692s</code> với <code>371</code> slot ma gây HoL), trong khi Adaptive vẫn giữ <code>100,0%</code> hiệu suất (<code>573s</code>, <code>85,6%</code> người thật thắng).</li>
  <li><strong>Siết cửa sổ vào cửa xuống 45 giây và tăng gấp đôi bài đo HMAC:</strong> Chạy <code>ADMIT_TTL_SEC=45 BENCH_ITERS=100000 node chay/sysd-9-3-hang-cho/02-token-hang-cho-hmac-va-chong-gian-lan.mjs</code>. Xác nhận kịch bản 6 từ chối lượt đến trễ <code>60s</code> bằng <code>HTTP 410 ADMISSION_EXPIRED</code> và ghi lại tốc độ <code>verify/giay</code> trên 100.000 lượt của chính máy bạn.</li>
  <li><strong>Kiểm tra chịu tải 80 sinh viên cùng Wi-Fi NAT và sự cố thanh toán chậm 5×:</strong> Chạy <code>NAT_STUDENTS=80 BOT_MULTITAB=50 SLOWDOWN_FACTOR=5 node chay/sysd-9-3-hang-cho/03-chong-bot-va-kiem-soat-luot-vao-thich-ung.mjs</code>. Kiểm chứng cả <code>80/80</code> sinh viên FPTU vào thẳng <code>MAIN</code> (<code>0,0%</code> chặn oan), <code>49</code> tab trùng bị chặn, và AIMD kéo lỗi 5xx từ <code>346</code> (<code>8,6%</code>) xuống chỉ còn <code>2</code> (<code>0,1%</code>) đồng thời giảm đỉnh p99 <code>6,2×</code> (<code>1.986 ms → 319 ms</code>).</li>
  <li><strong>Quyết định thiết kế nhỏ cho LabFlow (50 trường đại học):</strong> Viết ngắn ra sổ ghi chú Chương 9: (a) bộ ba số <code>M_active</code>, <code>T_checkout</code>, <code>R_admit</code> mỗi trường nếu 50.000 sinh viên đăng ký lúc 08:00:00 trên 50 trường; (b) 3 trường dữ liệu bắt buộc trong cookie ký; và (c) bạn chọn Cloudflare Waiting Room hay tự dựng Worker + Redis kèm 2 lý do định lượng.</li>
</ol>
<p><strong>Đạt khi:</strong> Cả 3 lệnh chạy lại với biến môi trường đều thoát mã 0, tái hiện đúng các bất biến (<code>0,0%</code> chặn oan Wi-Fi NAT, <code>0</code> lần replay pass lọt qua SQLite, <code>HTTP 410</code> khi quá hạn 45s và giảm &gt;95% lỗi 5xx với AIMD), đồng thời bản thiết kế nhỏ cho LabFlow có đủ phép tính Định luật Little và lý do chọn phương án rõ ràng.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Virtual Waiting Room (Phòng chờ ảo)</span><span class="v">Khu vực giữ khách ở tầng biên, phát token số thứ tự đã ký cho lượng người vượt sức chứa và thả dần vào trang thanh toán theo tốc độ kiểm soát.</span></div>
  <div class="kv"><span class="k">Admission Control (Kiểm soát lượt vào)</span><span class="v">Cơ chế đóng mở cửa tiếp nhận phiên mới dựa trên trần sức chứa đồng thời và tín hiệu sức khoẻ thời gian thực (p99, pool CSDL, 5xx) để ngăn sập dây chuyền.</span></div>
  <div class="kv"><span class="k">Stateless Queue Token (Token hàng chờ không trạng thái)</span><span class="v">Cookie ký HMAC chứa số thứ tự (<code>seq</code>) và siêu dữ liệu giúp Edge PoP tự đối chiếu với <code>serving_seq</code> đã cache mà không chạm CSDL.</span></div>
  <div class="kv"><span class="k">Single-Use Admission Pass (Vé vào cửa dùng một lần, <code>jti</code>)</span><span class="v">Vé hạn ngắn gắn với tài khoản và dấu vân tay phiên, được phát khi tới lượt và tiêu thụ nguyên tử đúng một lần tại Origin để chống bán lại và replay.</span></div>
  <div class="kv"><span class="k">Pre-Queue Randomized Lottery (Xổ số sảnh chờ trước giờ G)</span><span class="v">Gom toàn bộ người vào sớm trước giờ mở bán rồi xáo trộn thứ tự bằng hàm ngẫu nhiên mật mã lúc mở cửa để triệt tiêu lợi thế bấm mili-giây của bot.</span></div>
  <div class="kv"><span class="k">Head-of-Line Blocking (Nghẽn đầu hàng, HoL)</span><span class="v">Lãng phí sức chứa khi những người đã tắt trình duyệt vẫn giữ suất gọi chờ hết hạn gia hạn, khiến khách đang chờ thật phía sau bị chậm lây.</span></div>
  <div class="kv"><span class="k">AIMD (Tăng tuyến tính, giảm theo bội)</span><span class="v">Thuật toán vòng hồi tiếp tăng chậm tốc độ gọi khi độ trễ khoẻ và lập tức cắt đôi tốc độ ngay khi p99 hoặc lỗi 5xx bật tăng.</span></div>
  <div class="kv"><span class="k">Shadow / Slow Lane (Làn chậm im lặng)</span><span class="v">Kỹ thuật âm thầm điều hướng lưu lượng nghi bot vào làn ưu tiên thấp thay vì trả 403 lộ luật, vừa giảm lợi nhuận của bot vừa tránh chặn oan người dùng sau NAT.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Rate limiter và <code>503</code> load shedding không thay được phòng chờ ảo khi mở bán vé:</strong> 300.000 người mới vượt qua hạn mức từng cá nhân, còn <code>503</code> gây bão F5 nơi script retry nhanh chiếm phần lớn suất (trong mô hình mô phỏng Demo 1 Phần B với giả định 4.000 bot đấu 6.000 người, bot chiếm 94,3% vé).</li>
  <li><strong>Chốt tốc độ gọi bằng Định luật Little và cache <code>serving_seq</code> ở Edge:</strong> Tính <code>R_admit = M_active / T_checkout</code>, đóng dấu <code>seq</code> một lần vào cookie ký HMAC-SHA256 và cache một con số <code>serving_seq</code> ở biên (giảm polling về origin từ 150.000 req/s xuống còn 8 req/s trong Demo 1).</li>
  <li><strong>Tách bạch token <code>QUEUED</code> và vé <code>ADMITTED</code> dùng một lần:</strong> Xác minh bằng <code>timingSafeEqual</code>, hỗ trợ xoay khoá không downtime qua <code>kid</code>, gắn vé vào <code>userId</code> + <code>fp</code> và chèn nguyên tử <code>jti</code> để chặn nhảy cóc, bán suất và replay.</li>
  <li><strong>Chống bot qua 4 tầng mà không chặn oan Wi-Fi trường:</strong> Kết hợp <code>PRIMARY KEY (event_id, user_id)</code>, xác minh Turnstile dùng một lần ở server, chấm điểm đa tín hiệu trọng số thấp cho IP dùng chung và làn chậm im lặng.</li>
  <li><strong>Cloudflare Waiting Room thắng về tốc độ dựng và bảo vệ VPS; chỉ tự dựng khi luật nghiệp vụ bắt buộc:</strong> Dịch vụ managed bảo vệ VPS nhanh chóng chỉ qua cấu hình; tự dựng Worker + Redis mở khoá ràng buộc theo tài khoản SSO, làn VIP và AIMD theo chỉ số PG nhưng tốn công vận hành.</li>
  <li><strong>Cân bằng công bằng và thông lượng bằng Xổ số trước giờ G + AIMD thích ứng:</strong> Xáo trộn sảnh chờ xoá lợi thế bấm mili-giây của bot, kiểm heartbeat diệt nghẽn đầu hàng do tab bỏ dở, và AIMD cắt đôi tốc độ ngay khi cổng thanh toán chậm đột ngột.</li>
</ul>

<a class="link-card" href="https://developers.cloudflare.com/waiting-room/" target="_blank" rel="noopener">
  <span class="lc-ico">🚪</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Cloudflare Waiting Room</span><span class="lc-sub">Tham khảo chi tiết cookie __cfwaitingroom, total_active_users, new_users_per_minute, các chế độ hàng chờ (FIFO/random), pre-queue và phản hồi JSON.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Sách Site Reliability Engineering (Google SRE Book)</span><span class="lc-sub">Đọc chương Handling Overload và Addressing Cascading Failures để nắm sâu cơ sở lý thuyết về bỏ bớt tải, kiểm soát lượt vào và điều tiết client.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders&apos; Library</span><span class="lc-sub">Các bài viết thực chiến về load shedding, timeout kèm jitter và bảo vệ hệ thống phân tán khỏi bão thử lại khi quá tải.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Node.js API (node:crypto &amp; node:sqlite)</span><span class="lc-sub">Tra cứu chi tiết createHmac, timingSafeEqual, randomBytes và DatabaseSync dùng trong ba chương trình chạy thật của bài này.</span></span>
</a>
</div>
`,
    },
    {
      title: "9.4 — Hold → pay → confirm, with timeouts and compensation|||9.4 — Giữ chỗ → thanh toán → xác nhận, có hết hạn và bù trừ",
      slug: "sysd-9-4-thanh-toan-giu-cho",
      type: "LESSON",
      isFreePreview: true,
      description: "Thiết kế Mini-Saga giữ chỗ → thanh toán → xác nhận ở quy mô thực tế: đồng bộ ngân sách thời gian (Grace Window), xử lý thanh toán về sau khi hết hạn (Re-acquire vs Auto-Refund), đường ống hoàn tiền tự động bền bỉ qua Outbox + Idempotency Key + sổ cái kép, và áp dụng trực tiếp vào đặt phòng lab/mượn thiết bị có đặt cọc và duyệt giảng viên trong LabFlow.",
      content: `
${G09_4}
<div class="ml-en">
<span class="eyebrow">Chapter 9 · Lesson 9.4 · Case study: Ticket booking without double-booking</span>
<h2>Hold → pay → confirm without losing tickets or money: timeouts, late payments, and automatic compensation</h2>
<p class="lead">You can protect inventory with a partial unique index (<a href="/courses/system-design/learn?lessonSlug=sysd-9-2-chong-trung">Lesson 9.2</a>) and smooth out flash-sale spikes with a virtual waiting room (<a href="/courses/system-design/learn?lessonSlug=sysd-9-3-hang-cho">Lesson 9.3</a>), yet still burn real money and angry support tickets at the final step: <strong>payment confirmation</strong>. The moment a user crosses into an external payment gateway, your single database transaction ends. This lesson designs the <strong>Mini-Saga</strong> that binds inventory holds, external payments, expiry sweepers, and automatic refunds together — and applies the exact same blueprint to booking lab rooms and depositing on AIoT equipment in <strong>LabFlow</strong>.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/api-design/learn?lessonSlug=api-11-4-dat-lich">API Design 11.6 — Interview: booking system API</a>, <a href="/courses/api-design/learn?lessonSlug=api-10-4-nhan-webhook">API Design 10.6 — Receiving webhooks</a>, and <a href="/courses/api-design/learn?lessonSlug=api-12-3-mo-rong">API Design 12.5 — Transactional outbox</a>: basic booking endpoints, webhook signature verification, and pushing notifications through an outbox table. We do not repeat those basics here. Instead, this lesson goes deep into <strong>multi-step booking orchestration across a slow external payment gateway</strong>: timeout budgets, late-payment races after hold expiry, durable automatic refund pipelines wired to a double-entry ledger, and two-stage human approval timeouts in LabFlow.</p></div>

<h3>1. Why one database transaction cannot cross a payment gateway — and what a Mini-Saga really is</h3>
<p>Picture booking a table at a busy restaurant that requires a deposit. The host writes your name on Table 7 in pencil with a 10-minute timer (<strong>Hold</strong>). You walk over to the bank counter down the street to transfer the deposit (<strong>Pay</strong>). While you are stuck waiting for an SMS OTP code, 10 minutes pass; the host erases your name and seats another family at Table 7. Two minutes later, you return waving a valid bank receipt. The restaurant cannot kick the new family out of Table 7, and it cannot keep your deposit either — the cashier must immediately execute a <strong>compensating action</strong>: hand back your money and log the refund in the accounting book.</p>
<p>In software, the temptation for a first-time backend developer is to open <code>BEGIN;</code>, lock the seat row, call the payment gateway HTTP API, wait for the customer, and then <code>COMMIT;</code>. As we proved in <a href="/courses/system-design/learn?lessonSlug=sysd-8-2-luong-thanh-toan">Lesson 8.2</a> and <a href="/courses/system-design/learn?lessonSlug=sysd-9-1-bai-toan">Lesson 9.1</a>, that design dies immediately in production:</p>
<ul>
  <li><strong>Database connection pools exhaust in minutes — or in seconds during a flash-sale spike:</strong> A customer takes 1–5 minutes to enter card details and pass 3DS (3-D Secure — bank OTP/app confirmation). By Little&#39;s Law (<code>L = &lambda; &times; W</code>), holding a PostgreSQL connection open for <code>W = 180 s</code> saturates a 100-connection pool in under two minutes even at <code>&lambda; = 1</code> buyer/sec (<code>1 &times; 180 = 180 &gt; 100</code>); during a flash-sale spike of <code>&lambda; = 50</code> buyers/sec with <code>W = 120 s</code>, you would need <code>50 &times; 120 = 6,000</code> concurrent connections (≫ 100), exhausting a 100-connection pool in just 2 seconds.</li>
  <li><strong>Edge proxies sever long requests:</strong> On <code>cuongthai.com</code>, Cloudflare terminates requests that run past ~100–125 seconds with HTTP 524. A user waiting on a banking app will never survive a single synchronous HTTP request.</li>
  <li><strong>Two-Phase Commit (2PC) does not exist with banks:</strong> VNPay, MoMo, and Stripe do not expose a distributed <code>PREPARE / ROLLBACK</code> lock to your PostgreSQL server. Once the bank captures funds, you cannot "rollback" the bank call; you can only issue a <em>new forward business action</em> called a <strong>refund</strong>.</li>
</ul>
<p>That is the core definition of a <strong>Saga</strong> (first formalized by Hector Garcia-Molina and Kenneth Salem in 1987 for long-lived database transactions, and widely adopted in distributed backend systems): break one long workflow into a sequence of short, local ACID transactions, where every step that has an external side effect pairs with a <strong>compensating action</strong> (an undo step in business terms, not a database rollback). For ticket booking and LabFlow reservations, you do not need a heavy workflow engine on day one — you need a <strong>Mini-Saga</strong>: 4 to 5 well-defined states persisted in PostgreSQL, driven by an orchestrator service, an expiry sweeper, and a transactional outbox.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Layer 1 · Client &amp; Edge</span><span class="lz-v">Displays countdown timer (<code>ui_expires_at</code>, e.g. 8 min), sends <code>Idempotency-Key</code> on hold/pay, polls status or listens via SSE/WebSocket instead of holding one HTTP call open.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 2 · Saga Orchestrator</span><span class="lz-v">Owns the state machine (<code>HELD → CONFIRMED / EXPIRED / COMPENSATING_REFUND → REFUNDED / MANUAL_REVIEW</code>). Coordinates Inventory, Payment Adapter, and Ledger via short local transactions.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 3 · ACID Core (PostgreSQL)</span><span class="lz-v">Stores <code>seats</code> / <code>lab_bookings</code> (with partial unique or GiST exclusion constraints), <code>booking_sagas</code>, <code>webhook_inbox</code>, double-entry <code>ledger_entries</code>, and <code>outbox_events</code> in the same commit.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 4 · Async Workers</span><span class="lz-v"><strong>Expiry Sweeper</strong> (reclaims expired holds/approvals), <strong>Active Status Poller</strong> (recovers dropped webhooks from Lesson 8.2), and <strong>Refund Worker</strong> (executes compensating refunds idempotently with backoff + dead-letter alerts).</span></div>
</div>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1 · Hold</span><span class="lz-t">Reserve inventory</span><span class="lz-d">Short DB tx locks seat or time slot, creates saga in <code>HELD</code> with <code>ui_expires_at</code> &lt; <code>db_expires_at</code>. Compensation: release slot (<code>EXPIRED</code>).</span></div>
<div class="lz-step"><span class="lz-k">Step 2 · Pay</span><span class="lz-t">External capture</span><span class="lz-d">Outside DB tx, create payment session with gateway expiry &le; UI expiry. User pays via bank/card/wallet.</span></div>
<div class="lz-step"><span class="lz-k">Step 3 · Verify</span><span class="lz-t">Webhook / Poller</span><span class="lz-d">Deduplicate via <code>webhook_inbox</code>, verify HMAC signature and exact amount before touching saga state.</span></div>
<div class="lz-step"><span class="lz-k">Step 4a · Confirm</span><span class="lz-t">On-time or Grace</span><span class="lz-d">If <code>HELD</code> and within <code>db_expires_at</code>: mark <code>CONFIRMED</code>, post balanced ledger entries, queue <code>TICKET_ISSUED</code> outbox.</span></div>
<div class="lz-step"><span class="lz-k">Step 4b · Late Race</span><span class="lz-t">After expiry</span><span class="lz-d">Try atomic re-acquire if policy allows and seat is still free; otherwise move to <code>COMPENSATING_REFUND</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 5 · Compensate</span><span class="lz-t">Auto-refund worker</span><span class="lz-d">Worker drains <code>outbox_events</code> with deterministic key <code>refund:&lt;attempt_id&gt;</code>; settles clearing ledger or escalates permanent errors to <code>MANUAL_REVIEW</code>.</span></div>
</div>

<h3>2. Numbers first: timeout budget, non-refundable fee exposure, and Refund Worker capacity</h3>
<p>Before writing a single line of orchestrator code, put numbers on the table. Most teams underestimate late-payment compensation until their first major launch, when a misaligned timer silently leaks tens of millions of VND in non-refundable payment gateway fees and manual customer-support costs. Remember: many card networks and payment gateways <strong>do not refund the original transaction processing fee</strong> (often around 1%–2.5% depending on the contract) when you refund a captured charge.</p>
<p>In <code>chay/sysd-9-4-thanh-toan-giu-cho/01-uoc-luong-saga-va-hoan-tien.mjs</code>, we model three dimensions with explicit, overridable assumptions: (A) three timeout-budget configurations across 100,000 holds, (B) 3-year PostgreSQL storage and peak write load for saga tables across three scales (LabFlow 50 universities, regional ticketing, mega concert platform), and (C) <strong>Little&#39;s Law</strong> (<code>L = &lambda; &times; W</code>) for sizing the Refund Worker pool when the gateway&#39;s refund API slows down during an incident.</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/sysd-9-4-thanh-toan-giu-cho/01-uoc-luong-saga-va-hoan-tien.mjs</span>
<span class="tok-comment">// Part A: compare late-payment fee exposure across 3 TTL budgets</span>
const feePerRefund = (AVG_TICKET_VND * NON_REFUNDABLE_FEE_PCT) / 100;
for (const c of ttlConfigs) {
  const latePaid = Math.round((TOTAL_HOLDS * c.latePayRatePct) / 100);
  const mustRefund = Math.round((latePaid * REBOOKED_SHARE_PCT) / 100);
  const lostFeeAuto = mustRefund * feePerRefund;
  const manualOpsIfNoAuto = latePaid * MANUAL_OPS_COST_VND;
  <span class="tok-comment">// ... print comparison ...</span>
}
<span class="tok-comment">// Part C: Little&#39;s Law (L = lambda * W) for Refund Worker concurrency</span>
for (const wMs of [250, 600, 1200, 3000]) {
  const capPerSec = (REFUND_WORKER_CONCURRENCY * 1000) / wMs;
  const L = (PEAK_REFUNDS_PER_SEC * wMs) / 1000;
}</code></pre>

<p>Measured by running the script on the authoring machine (macOS arm64, Node v26.8.1 — all inputs are explicit back-of-the-envelope modeling assumptions that you can override via environment variables):</p>
<div class="out">=== PHAN A: NGAN SACH THOI GIAN (TIMEOUT BUDGET) &amp; CHI PHI THANH TOAN TRE ===
Gia dinh: 100,000 luot giu cho | Gia ve TB = 2,000,000 VND | Phi cong khong hoan = 1.5% (30,000 VND/ca) | Ty le ghe bi nguoi B mua mat = 75%

- 1) Lech pha nguy hiem (UI 8p | DB 8p | Cong 15p)
  Ty le thanh toan tre sau han DB: 2.40% -&gt; 2,400 ca (ghe da co chu B: 1,800 | ghe con trong: 600)
  Phi cong khong hoan (chinh sach Re-acquire neu trong): 54,000,000 VND | (chinh sach Always-Refund): 72,000,000 VND
  Chi phi van hanh thu cong neu KHONG co Refund tu dong: 108,000,000 VND

- 2) Dong bo + Grace Window (UI 8p | DB 9p | Cong 8p)
  Ty le thanh toan tre sau han DB: 0.12% -&gt; 120 ca (ghe da co chu B: 90 | ghe con trong: 30)
  Phi cong khong hoan (chinh sach Re-acquire neu trong): 2,700,000 VND | (chinh sach Always-Refund): 3,600,000 VND
  Chi phi van hanh thu cong neu KHONG co Refund tu dong: 5,400,000 VND

- 3) Noi rong 3DS (UI 10p | DB 12p | Cong 10p)
  Ty le thanh toan tre sau han DB: 0.04% -&gt; 40 ca (ghe da co chu B: 30 | ghe con trong: 10)
  Phi cong khong hoan (chinh sach Re-acquire neu trong): 900,000 VND | (chinh sach Always-Refund): 1,200,000 VND
  Chi phi van hanh thu cong neu KHONG co Refund tu dong: 1,800,000 VND

=&gt; Ket luan Phan A: Dong bo Han cong &lt;= Han UI &lt; Han DB (Grace Window 60s) giam so ca thanh toan tre 20.0x (2,400 -&gt; 120 ca).

=== PHAN B: DUNG LUONG LUU TRU MINI-SAGA (3 NAM) THEO 3 QUY MO ===
Gia dinh: 1 saga = 480B + 4.4 buoc x 320B + 540B outbox, nhan he so chi muc/bloat 1.65x = 4,006 B/saga
- LabFlow 50 truong (phong + kit): 12,000 saga/ngay (TB 0.14/s x15) | 3 nam = 49.02 GiB | Dinh = 2.1 saga/s (~13 lenh ghi DB/s)
- San ve khu vuc: 150,000 saga/ngay (TB 1.74/s x40) | 3 nam = 612.80 GiB | Dinh = 69.4 saga/s (~444 lenh ghi DB/s)
- Sieu san ve (mua concert): 1,200,000 saga/ngay (TB 13.89/s x80) | 3 nam = 4902.37 GiB | Dinh = 1111.1 saga/s (~7,111 lenh ghi DB/s)

=== PHAN C: DINH LUAT LITTLE CHO REFUND WORKER (L = lambda x W) ===
Gia dinh: Luu luong dinh can hoan = 25 refund/s | So worker song song = 16
- Do tre API hoan tien W =  250 ms -&gt; Suc chua =  64.0 refund/s | Can L =  6.3 worker -&gt; AN TOAN
- Do tre API hoan tien W =  600 ms -&gt; Suc chua =  26.7 refund/s | Can L = 15.0 worker -&gt; CANH BAO SAT TRAN
- Do tre API hoan tien W = 1200 ms -&gt; Suc chua =  13.3 refund/s | Can L = 30.0 worker -&gt; TON DONG QUEUE (thieu 11.7/s)
- Do tre API hoan tien W = 3000 ms -&gt; Suc chua =   5.3 refund/s | Can L = 75.0 worker -&gt; TON DONG QUEUE (thieu 19.7/s)</div>

<div class="callout warn"><p><strong>Reading the numbers honestly:</strong> The late-payment percentages (<code>2.40%</code> vs <code>0.12%</code> vs <code>0.04%</code>), fee rate (<code>1.5%</code>), and manual support cost (<code>45,000 VND</code>) are transparent modeling assumptions, not universal industry constants. What matters is the structural leverage they expose: aligning <strong>Gateway Expiry &le; UI Expiry &lt; DB Expiry</strong> slashes late-payment accidents by an order of magnitude (<code>20.0&times;</code> in this model) before you ever touch worker scaling, and saving <code>~49 GiB</code> over 3 years for LabFlow 50 universities easily fits on one standard PostgreSQL SSD volume.</p></div>

<p><strong>How the peak numbers in Part B are calculated:</strong> Each row uses <strong>peak = daily average &times; 15 / 40 / 80 (assumed peak-to-average multipliers)</strong>: for LabFlow, <code>12,000 / 86,400 &asymp; 0.14 saga/s &times; 15 &asymp; 2.1 saga/s</code>; for regional ticketing, <code>150,000 / 86,400 &asymp; 1.74 &times; 40 &asymp; 69.4 saga/s</code>; and for a mega concert platform, <code>1,200,000 / 86,400 &asymp; 13.89 &times; 80 &asymp; 1,111.1 saga/s</code>. Concert ticketing platforms carry a much higher peak multiplier than university lab booking because lab bookings spread across weekday daytime schedules, whereas concert ticket drops concentrate an entire day&#39;s or week&#39;s demand into the first few minutes after a fixed sale countdown hits zero.</p>

<p>Notice the trade-off between Configuration 2 (<code>UI 8m | DB 9m | Gateway 8m</code>) and Configuration 3 (<code>UI 10m | DB 12m | Gateway 10m</code>): widening the hold cuts late payments even further, <em>but</em> as we saw in <a href="/courses/system-design/learn?lessonSlug=sysd-9-1-bai-toan">Lesson 9.1</a>, longer holds increase "ghost inventory" (seats locked by drop-offs or bots that cannot be sold until expiry). During a hot concert drop, teams pick a tight synchronized window (<code>Gateway &le; UI &lt; DB</code> with a 60-second grace buffer). For a low-contention flow like a university equipment deposit in LabFlow, a wider 10–15 minute window is far kinder to students.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — setting Gateway TTL longer than DB Hold TTL without a Grace Window or Auto-Refund Outbox.</strong> This happens constantly when developers accept a payment provider&#39;s default expiry (for example, VNPay default 15 minutes, or Stripe Checkout Session&#39;s minimum 30 minutes noted in <a href="/courses/system-design/learn?lessonSlug=sysd-8-2-luong-thanh-toan">Lesson 8.2</a>) while setting their own seat hold to 8 minutes. At minute 9, your sweeper frees the seat and sells it to User B; at minute 11, User A finishes entering their OTP on the still-open gateway page and gets charged. Fix it at <em>two</em> layers: (1) set gateway expiry &le; UI expiry where supported, or explicitly call the gateway&#39;s cancel/expire API when your sweeper expires a hold; (2) still build the automatic refund pipeline anyway, because network delays and 3DS callbacks can always cross the boundary.</p></div>

<h3>3. Designing the Mini-Saga state machine, PostgreSQL schema, and the Late-Payment decision tree</h3>
<p>A Mini-Saga succeeds or fails on one rule: <strong>every state transition must be an atomic conditional SQL update guarded by the current state, and every external side effect (issuing a ticket or refunding money) must be recorded in the outbox inside the exact same transaction.</strong> Never read the saga status in JavaScript, branch in memory, and issue an unguarded <code>UPDATE booking_sagas SET status = ... WHERE saga_id = $1</code> — two concurrent events (an Expiry Sweeper tick and a Payment Webhook) will overwrite each other.</p>
<p>When a payment webhook arrives <em>after</em> the hold expired — or collides with an already-finalized saga — your orchestrator follows a clear 5-branch business and engineering decision tree:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Within DB Grace Window (<code>ui_expires_at &lt; now &le; db_expires_at</code>)</div><div class="lz-nsub">The countdown hit 00:00 in the browser, but the server kept the seat reserved for an extra 60 seconds. Confirm normally (<code>CONFIRMED_IN_GRACE_WINDOW</code>). Zero friction, zero refund fees.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Past DB Expiry, seat is STILL <code>AVAILABLE</code> — Policy Choice</div><div class="lz-nsub"><strong>Option A (<code>REACQUIRE_IF_FREE</code>):</strong> Attempt one atomic conditional <code>UPDATE seats SET status = &#39;SOLD&#39; WHERE seat_code = $1 AND status = &#39;AVAILABLE&#39;</code>. If <code>rowCount === 1</code>, rescue the booking (<code>LATE_PAY_REACQUIRED</code>) and save the non-refundable gateway fee. (In Demo 2 below, the SQL writes <code>status = &#39;AVAILABLE&#39; OR active_saga_id = ?</code> to cover the brief lag after <code>db_expires_at</code> before the sweeper releases a seat still attached to <em>this exact saga</em>, while keeping <code>status = &#39;AVAILABLE&#39;</code> as the core condition.) <strong>Option B (<code>ALWAYS_REFUND</code>):</strong> Required when strict regulatory rules or dynamic pricing forbid honoring an expired checkout price.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Past DB Expiry, seat ALREADY SOLD (or HELD) by User B</div><div class="lz-nsub"><strong>Absolute invariant:</strong> never revoke User B&#39;s seat. Transition User A&#39;s saga to <code>COMPENSATING_REFUND</code>, book the captured money to <code>liability:refund_clearing</code> in the double-entry ledger, and insert an <code>AUTO_REFUND</code> row into <code>outbox_events</code> in the same transaction.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Duplicate webhook or late sweeper tick</div><div class="lz-nsub"><code>webhook_inbox</code> absorbs duplicate deliveries (returning HTTP 200 immediately). The sweeper uses <code>WHERE status = &#39;HELD&#39; AND db_expires_at &lt;= now()</code>, so a seat already flipped to <code>CONFIRMED</code> is never touched.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Second payment on the same saga (2 tabs / "Pay again") or payment after <code>CONFIRMED</code> / <code>REFUNDED</code> / <code>CANCELLED</code></div><div class="lz-nsub">A very common real-world case: the user opens two tabs or clicks "Pay again" after 3DS freezes (creating two distinct <code>attempt_id</code>s for the same <code>saga_id</code>), or a payment succeeds right after the user clicked Cancel. This path bypasses both <code>HELD</code> and <code>EXPIRED</code> (never try to re-acquire the seat, and never silently drop a new <code>attempt_id</code>): any second successful charge, or any payment arriving when the saga is already <code>CONFIRMED</code>, <code>REFUNDED</code>, or <code>CANCELLED</code>, routes straight to <code>COMPENSATING_REFUND</code> (credit <code>liability:refund_clearing</code> + enqueue <code>AUTO_REFUND</code>) under that charge&#39;s own deterministic key <code>refund:&lt;attempt_id&gt;</code> — while leaving the confirmed ticket intact if the first payment already succeeded.</div></div></div>
</div>

<p>Below is the production PostgreSQL schema for this Mini-Saga (this PostgreSQL DDL is not executed directly in this lesson because no PostgreSQL daemon runs in the authoring sandbox; the equivalent constraints, partial unique index, double-entry ledger, and outbox transactions are executed for real on <code>node:sqlite</code> in Demo 2 right below):</p>

<pre><code class="language-sql"><span class="tok-comment">-- Production PostgreSQL DDL (illustrative — equivalent behavior runs on node:sqlite in Demo 2)</span>
CREATE TABLE booking_sagas (
  saga_id            UUID PRIMARY KEY,
  event_id           TEXT NOT NULL,
  user_id            TEXT NOT NULL,
  seat_code          TEXT NOT NULL,
  amount_minor       BIGINT NOT NULL CHECK (amount_minor &gt; 0),
  currency           CHAR(3) NOT NULL DEFAULT &#39;VND&#39;,
  status             TEXT NOT NULL CHECK (status IN (
                       &#39;HELD&#39;, &#39;CONFIRMED&#39;, &#39;EXPIRED&#39;, &#39;CANCELLED&#39;,
                       &#39;COMPENSATING_REFUND&#39;, &#39;REFUNDED&#39;, &#39;MANUAL_REVIEW&#39;
                     )),
  ui_expires_at      TIMESTAMPTZ NOT NULL,
  db_expires_at      TIMESTAMPTZ NOT NULL,
  payment_attempt_id TEXT UNIQUE, <span class="tok-comment">-- winning attempt; track multiple attempts per saga in payment_attempts</span>
  version            INTEGER NOT NULL DEFAULT 1,
  resolution_note    TEXT,
  created_at         TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at         TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (db_expires_at &gt;= ui_expires_at)
);

<span class="tok-comment">-- Last line of defense: at most one HELD or CONFIRMED saga per seat</span>
CREATE UNIQUE INDEX uq_booking_saga_active_seat
  ON booking_sagas (event_id, seat_code)
  WHERE status IN (&#39;HELD&#39;, &#39;CONFIRMED&#39;);

<span class="tok-comment">-- Fast partial index for the Expiry Sweeper (only scans currently HELD rows)</span>
CREATE INDEX idx_booking_sagas_expiring
  ON booking_sagas (db_expires_at)
  WHERE status = &#39;HELD&#39;;

CREATE TABLE outbox_events (
  id              BIGSERIAL PRIMARY KEY,
  event_type      TEXT NOT NULL,              <span class="tok-comment">-- &#39;TICKET_ISSUED&#39; | &#39;AUTO_REFUND&#39;</span>
  idempotency_key TEXT NOT NULL UNIQUE,       <span class="tok-comment">-- e.g. &#39;refund:att_huy&#39;</span>
  saga_id         UUID NOT NULL REFERENCES booking_sagas(saga_id),
  payload_json    JSONB NOT NULL,
  status          TEXT NOT NULL CHECK (status IN (&#39;PENDING&#39;, &#39;DONE&#39;, &#39;DEAD_LETTER&#39;)),
  attempts        INTEGER NOT NULL DEFAULT 0,
  next_retry_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_error      TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);</code></pre>

<p>Look closely at <code>idempotency_key TEXT NOT NULL UNIQUE</code> on <code>outbox_events</code>. Even if an upstream retry bug somehow tried to queue two refund jobs for the same <code>payment_attempt_id</code>, PostgreSQL rejects the duplicate at the storage layer. Notice also that the Expiry Sweeper index <code>idx_booking_sagas_expiring</code> is a <strong>partial index</strong> (<code>WHERE status = &#39;HELD&#39;</code>): even when <code>booking_sagas</code> grows to 50 million historical rows over three years, the sweeper index only holds the few thousand rows currently in flight.</p>

<h3>4. Automatic refund pipeline: durable Outbox, deterministic Idempotency Key, and Dead-Letter escalation</h3>
<p>A common rookie bug is calling <code>await stripe.refunds.create(...)</code> directly inside the webhook handler when a late payment arrives. Think about what breaks if you do that:</p>
<ul>
  <li><strong>Webhook timeout &amp; retry storm:</strong> Payment providers expect your webhook endpoint to reply HTTP 200 within a few seconds. If the refund API takes 8 seconds or returns HTTP 503, your webhook handler times out, the gateway retries the webhook, and you risk cascading timeouts across your Express workers.</li>
  <li><strong>Crash between capture and refund:</strong> Remember the real <code>cuongthai.com</code> incident on 06/07/2026 when the backend container was abruptly killed (<code>Exited 137</code>) during racing deploys (or in general, any sudden process termination such as an OOM kill). If the container dies after acknowledging the webhook but before the inline refund call finishes, the user&#39;s money disappears into limbo with no database record that a refund is owed.</li>
  <li><strong>Double refund on retry:</strong> Calling a refund API without a deterministic <code>Idempotency-Key</code> (such as <code>refund:&lt;payment_attempt_id&gt;</code>) means a network timeout on the response causes your retry to refund the customer <em>twice</em>.</li>
</ul>
<p>The production solution combines <a href="/courses/system-design/learn?lessonSlug=sysd-8-1-so-cai">Lesson 8.1</a> (double-entry ledger), <a href="/courses/system-design/learn?lessonSlug=sysd-8-3-nhat-quan">Lesson 8.3</a> (end-to-end idempotency), and the Transactional Outbox pattern:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1 · Commit ACID</span><span class="lz-t">Ack &amp; queue locally</span><span class="lz-d">Inside one DB tx: flip saga to <code>COMPENSATING_REFUND</code>, credit <code>liability:refund_clearing</code>, insert <code>AUTO_REFUND</code> into <code>outbox_events</code> with key <code>refund:&lt;attempt_id&gt;</code>. Reply HTTP 200 to webhook immediately.</span></div>
<div class="lz-step"><span class="lz-k">2 · Claim Job</span><span class="lz-t">SKIP LOCKED poll</span><span class="lz-d">Refund Worker picks due rows using <code>FOR UPDATE SKIP LOCKED</code> (Lesson 9.2) so multiple workers never double-claim the same job.</span></div>
<div class="lz-step"><span class="lz-k">3 · Call Gateway</span><span class="lz-t">Deterministic key</span><span class="lz-d">Call gateway refund endpoint passing <code>Idempotency-Key: refund:&lt;attempt_id&gt;</code>. Within the gateway&#39;s key-retention window (about 24 hours on Stripe), retries replay the same refund reference; if an outage lasts longer than that retention window, query the gateway first to verify whether a refund for <code>attempt_id</code> already exists before retrying.</span></div>
<div class="lz-step"><span class="lz-k">4 · Classify Result</span><span class="lz-t">Retry vs Dead-Letter</span><span class="lz-d"><strong>2xx:</strong> mark <code>REFUNDED</code> &amp; clear <code>liability:refund_clearing</code>. <strong>429/5xx/timeout:</strong> exponential backoff + jitter. <strong>4xx permanent (e.g. <code>CARD_CLOSED</code>):</strong> move to <code>DEAD_LETTER</code> + <code>MANUAL_REVIEW</code> + page on-call P1.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — retrying permanent refund errors forever or generating a random UUID per retry.</strong> Two classic mistakes destroy automatic refund pipelines. First, generating <code>Idempotency-Key: crypto.randomUUID()</code> inside the retry loop defeats idempotency completely: if attempt 1 succeeded on the bank side but timed out on the way back, attempt 2 with a fresh UUID sends a <em>second</em> refund. Always derive the key deterministically from the captured payment attempt (<code>refund:&lt;attempt_id&gt;</code>) and store it in <code>outbox_events</code> before the first call. Also remember that gateway idempotency keys do not live forever (Stripe prunes them after ~24 hours, after which a blind retry can refund a second time): if the gateway is down past that retention window, query the gateway to confirm whether a refund for <code>attempt_id</code> already exists before retrying — which is why production systems combine <code>UNIQUE</code> on the outbox with a pre-retry status lookup. Second, retrying non-retryable bank errors like <code>CARD_CLOSED</code> or <code>REFUND_WINDOW_EXPIRED</code> every 5 seconds burns gateway rate limits and clogs worker slots; classify errors strictly and route permanent failures straight to <code>DEAD_LETTER</code> + <code>MANUAL_REVIEW</code> so finance/support can issue a bank transfer manually.</p></div>

<p>Let us run the complete Mini-Saga end-to-end on real <code>node:sqlite</code> in <code>chay/sysd-9-4-thanh-toan-giu-cho/02-mini-saga-va-thanh-toan-tre-sqlite.mjs</code>. Notice how the handler checks the Grace Window, attempts atomic re-acquire when configured, and falls back to an ACID clearing ledger + refund outbox when the seat has already been sold to another buyer:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt 1 from chay/sysd-9-4-thanh-toan-giu-cho/02-mini-saga-va-thanh-toan-tre-sqlite.mjs</span>
<span class="tok-comment">// Inside inTx() (BEGIN IMMEDIATE): decide Confirm, Grace, Re-acquire, or Compensating Refund</span>
if (saga.status === &#39;HELD&#39; &amp;&amp; nowSec &lt;= saga.db_expires_at) {
  const tag = nowSec &gt; saga.ui_expires_at ? &#39;CONFIRMED_IN_GRACE_WINDOW&#39; : &#39;CONFIRMED_ON_TIME&#39;;
  <span class="tok-comment">// mark saga CONFIRMED, seat SOLD, post revenue ledger, queue TICKET_ISSUED outbox</span>
  return { http: 200, action: tag, sagaId: saga.saga_id, seat: saga.seat_code };
}

const isExpiredHold = saga.status === &#39;EXPIRED&#39; || (saga.status === &#39;HELD&#39; &amp;&amp; nowSec &gt; saga.db_expires_at);
if (isExpiredHold &amp;&amp; policy === &#39;REACQUIRE_IF_FREE&#39;) {
  <span class="tok-comment">// Core guard: status = &#39;AVAILABLE&#39;; OR active_saga_id = ? covers the brief lag before sweeper releases this saga&#39;s own hold</span>
  const reacquire = db.prepare(
    &#96;UPDATE seats SET status = &#39;SOLD&#39;, active_saga_id = ?, owner_user = ?
     WHERE seat_code = ? AND (status = &#39;AVAILABLE&#39; OR active_saga_id = ?)&#96;
  ).run(saga.saga_id, saga.user_id, saga.seat_code, saga.saga_id);
  if (reacquire.changes === 1) {
    <span class="tok-comment">// rescued atomically without violating User B</span>
    return { http: 200, action: &#39;LATE_PAY_REACQUIRED&#39;, sagaId: saga.saga_id, seat: saga.seat_code };
  }
}

<span class="tok-comment">// Seat taken, ALWAYS_REFUND, 2nd attempt on CONFIRMED, or saga CANCELLED/REFUNDED -&gt; queue durable refund:&lt;attemptId&gt;</span>
postBalancedEntry(&#96;latepay:&#36;{attemptId}&#96;, &#39;asset:gateway_receivable&#39;, &#39;liability:refund_clearing&#39;, saga.amount_vnd);
db.prepare(
  &#96;INSERT INTO outbox_events(event_type, idempotency_key, saga_id, payload_json, status)
   VALUES (&#39;AUTO_REFUND&#39;, ?, ?, ?, &#39;PENDING&#39;)&#96;
).run(&#96;refund:&#36;{attemptId}&#96;, saga.saga_id, JSON.stringify({ attemptId, user: saga.user_id, amountVnd: saga.amount_vnd }));</code></pre>

<p>And here is how the Refund Worker drains <code>outbox_events</code>, distinguishing temporary <code>503</code> failures (retry with the exact same deterministic key) from permanent <code>CARD_CLOSED_PERMANENT</code> failures (dead-letter + P1 alert):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt 2 from chay/sysd-9-4-thanh-toan-giu-cho/02-mini-saga-va-thanh-toan-tre-sqlite.mjs</span>
if (res.ok) {
  db.prepare(&#96;UPDATE outbox_events SET status = &#39;DONE&#39;, attempts = attempts + 1 WHERE id = ?&#96;).run(job.id);
  db.prepare(&#96;UPDATE booking_sagas SET status = &#39;REFUNDED&#39;, resolution_note = ? WHERE saga_id = ?&#96;)
    .run(&#96;AUTO_REFUNDED:&#36;{res.refundRef}&#96;, job.saga_id);
  postBalancedEntry(&#96;refund:&#36;{p.attemptId}&#96;, &#39;liability:refund_clearing&#39;, &#39;asset:gateway_receivable&#39;, p.amountVnd);
} else if (res.retryable) {
  db.prepare(&#96;UPDATE outbox_events SET attempts = attempts + 1, last_error = ? WHERE id = ?&#96;).run(res.error, job.id);
} else {
  db.prepare(&#96;UPDATE outbox_events SET status = &#39;DEAD_LETTER&#39;, attempts = attempts + 1, last_error = ? WHERE id = ?&#96;)
    .run(res.error, job.id);
  db.prepare(&#96;UPDATE booking_sagas SET status = &#39;MANUAL_REVIEW&#39;, resolution_note = ? WHERE saga_id = ?&#96;)
    .run(&#96;P1_ALERT:&#36;{res.error}&#96;, job.saga_id);
}</code></pre>

<p>Real output from running Demo 2 on the authoring machine (macOS arm64, Node v26.8.1):</p>
<div class="out">=== DEMO MINI-SAGA: UI_TTL=480s | GRACE=60s | DB_TTL=540s | POLICY=REACQUIRE_IF_FREE ===

[1] Happy Path (t=270s): CONFIRMED_ON_TIME | seat=VIP-B07
[2] Grace Window (t=500s &gt; UI 480s): CONFIRMED_IN_GRACE_WINDOW | seat=VIP-B08
[3] Het han + ghe CON TRONG: sweeper=[SG-03(VIP-B10)] -&gt; webhook t=585s: LATE_PAY_REACQUIRED
[4] Het han + ghe DA BAN cho mai: sweeper=[SG-04(VIP-B09)]
    -&gt; mai: CONFIRMED_ON_TIME | huy (tre): COMPENSATING_REFUND_QUEUED (key=refund:att_huy)
[5] Idempotency &amp; An toan: webhook trung=IGNORED_DUPLICATE_WEBHOOK | sweeper sau confirm=[]
[6] Refund Worker Tick 1: SG-04 -&gt; RETRY (GATEWAY_503_TEMPORARY, giu nguyen key refund:att_huy) | SG-06 -&gt; MANUAL_REVIEW + P1_ALERT (CARD_CLOSED_PERMANENT)
    Refund Worker Tick 2: SG-04 -&gt; REFUNDED (RF_ATT_HUY)

=== KIEM TOAN TOAN HE THONG ===
- Ghe VIP-B07: SOLD      | owner=nam | saga=SG-01
- Ghe VIP-B08: SOLD      | owner=linh | saga=SG-02
- Ghe VIP-B09: SOLD      | owner=mai | saga=SG-05
- Ghe VIP-B10: SOLD      | owner=khanh | saga=SG-03

Trang thai cac Saga:
- SG-01 (nam   / VIP-B07): CONFIRMED           | CONFIRMED_ON_TIME
- SG-02 (linh  / VIP-B08): CONFIRMED           | CONFIRMED_IN_GRACE_WINDOW
- SG-03 (khanh / VIP-B10): CONFIRMED           | LATE_PAY_REACQUIRED
- SG-04 (huy   / VIP-B09): REFUNDED            | AUTO_REFUNDED:RF_ATT_HUY
- SG-05 (mai   / VIP-B09): CONFIRMED           | CONFIRMED_ON_TIME
- SG-06 (tuan  / VIP-B07): MANUAL_REVIEW       | P1_ALERT:CARD_CLOSED_PERMANENT

Kiem tra bat bien: Double-booking = 0 | DEBIT = 14,000,000 | CREDIT = 14,000,000 | Drift = 0
So du liability:refund_clearing = 2,000,000 VND | Tong don cho xu ly/MANUAL_REVIEW = 2,000,000 VND | Tong lenh Refund Outbox = 2
TAT CA BAT BIEN KHOP 100%: true</div>

<p>Read the audit block at the bottom carefully — that is what makes finance and SRE teams sleep at night. <code>Double-booking = 0</code>. <code>DEBIT = 14,000,000 | CREDIT = 14,000,000 | Drift = 0</code>. And notice why <code>liability:refund_clearing</code> equals exactly <code>2,000,000 VND</code>: <code>SG-04</code> (<code>huy</code>) was refunded on Tick 2 so its clearing balance returned to zero, leaving only <code>SG-06</code> (<code>tuan</code>, whose card was closed) sitting transparently in <code>MANUAL_REVIEW</code> until an operator completes the bank transfer. Not a single VND is orphaned.</p>

<h3>5. Applying the same Mini-Saga to LabFlow: lab rooms, AIoT equipment deposits, and lecturer approval timeouts</h3>
<p>In your ongoing course project <strong>LabFlow</strong> (which culminates in <a href="/courses/system-design/learn?lessonSlug=sysd-13-2-kien-truc">Chapter 13</a>), you might think "LabFlow is a university platform, not Ticketmaster — why do we need Saga timeouts and compensation?" Look at two real workflows inside LabFlow:</p>
<ol>
  <li><strong>Borrowing expensive AIoT equipment (oscilloscope <code>OSC-04</code>, ESP32 sensor kits) with a refundable deposit:</strong> A student reserves <code>OSC-04</code> for a half-open time interval <code>[09:00, 11:00)</code> (guarded by PostgreSQL <code>EXCLUDE USING gist</code> from <a href="/courses/system-design/learn?lessonSlug=sysd-9-2-chong-trung">Lesson 9.2</a>), has <code>PAY_HOLD_MIN = 10</code> minutes to lock a <code>500,000 VND</code> deposit from their LabFlow wallet or payment gateway, and receives their deposit back automatically when the lab technician scans the equipment returned intact. If the student pays the deposit late <em>after</em> another group already booked an overlapping interval like <code>[13:30, 15:30)</code>, the exclusion constraint rejects the overlap and the Mini-Saga automatically refunds the deposit to the student&#39;s wallet.</li>
  <li><strong>Booking a restricted lab room (<code>LAB-AIOT-302</code>) that requires lecturer approval:</strong> Now the Saga has <strong>two distinct timeouts</strong>. First, a short <strong>payment/deposit hold timeout</strong> (e.g. 10 minutes) so students do not freeze a room while abandoning checkout. Second, once the deposit is locked, the booking enters <code>PENDING_APPROVAL</code> with a longer <strong>human approval timeout</strong> (e.g. <code>APPROVAL_TTL_MIN = 120</code> minutes, or 24 hours before the lab starts). If the lecturer <em>rejects</em> the request (for example, AC maintenance in <code>LAB-AIOT-302</code>) <strong>or forgets to click Approve before the deadline</strong>, the Saga executes two compensating actions atomically: (a) release the time slot so another group can book it, and (b) refund the deposit from <code>liability:deposit_escrow</code> back to the student&#39;s wallet.</li>
</ol>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1 · Slot Hold</span><span class="lz-t"><code>HELD</code> (10m TTL)</span><span class="lz-d">Half-open interval <code>[start, end)</code> protected by GiST exclusion constraint. Unpaid hold expires automatically.</span></div>
<div class="lz-step"><span class="lz-k">2 · Deposit</span><span class="lz-t">Lock escrow</span><span class="lz-d">Debit student wallet / gateway → credit <code>liability:deposit_escrow</code>. Late payment hitting overlap → immediate auto-refund.</span></div>
<div class="lz-step"><span class="lz-k">3 · Branch</span><span class="lz-t">Auto vs Approval</span><span class="lz-d">Standard equipment moves straight to <code>CONFIRMED</code>. Lab rooms enter <code>PENDING_APPROVAL</code> with a separate <code>approval_expires_at</code>.</span></div>
<div class="lz-step"><span class="lz-k">4 · Compensate</span><span class="lz-t">Reject or Timeout</span><span class="lz-d">Lecturer rejects OR approval sweeper fires → release room slot immediately + refund escrow to student wallet.</span></div>
<div class="lz-step"><span class="lz-k">5 · Return</span><span class="lz-t"><code>COMPLETED</code></span><span class="lz-d">Equipment checked back in intact → release deposit from escrow back to student wallet (or deduct damage fee via balanced ledger entry).</span></div>
</div>

<div class="note-ct"><p><strong>Connection to <code>cuongthai.com</code> (CT Work):</strong> The exact same multi-timeout lease pattern runs in production inside CT Work on <code>cuongthai.com</code>: an AI agent takes a task via a timed <em>lease</em> with heartbeats, and a sweeper runs every <strong>60 seconds</strong> — if the lease expires without a heartbeat, the sweeper marks the task <code>Blocked</code> and alerts the owner instead of leaving the task silently frozen forever. Whether it is an AI task lease, a concert seat hold, or a lecturer approval window in LabFlow, <em>every intermediate waiting state must have a deadline and an automatic exit path</em>.</p></div>

<p>Let us run Demo 3 (<code>chay/sysd-9-4-thanh-toan-giu-cho/03-labflow-dat-phong-va-muon-thiet-bi-saga.mjs</code>) on <code>node:sqlite</code> (using SQLite triggers to enforce the half-open <code>[start_min, end_min)</code> exclusion rule across <code>HELD</code>, <code>PENDING_APPROVAL</code>, and <code>CONFIRMED</code> bookings):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/sysd-9-4-thanh-toan-giu-cho/03-labflow-dat-phong-va-muon-thiet-bi-saga.mjs</span>
<span class="tok-comment">// Late deposit after hold expired: attempt re-acquire; if interval overlaps another group, auto-refund</span>
try {
  db.prepare(
    &#96;UPDATE lab_bookings SET status = ?, approval_expires_at = ?, note = &#39;LATE_DEPOSIT_REACQUIRED&#39;
     WHERE booking_id = ?&#96;
  ).run(targetStatus, b.requires_approval ? nowMin + APPROVAL_TTL_MIN : null, bookingId);
  postLedger(&#96;dep:&#36;{bookingId}&#96;, &#96;wallet:&#36;{b.user_id}&#96;, &#39;liability:deposit_escrow&#39;, b.deposit_vnd);
} catch (e) {
  if (String(e.message).includes(&#39;OVERLAP_EXCLUSION_VIOLATION&#39;)) {
    db.prepare(&#96;UPDATE wallets SET balance_vnd = balance_vnd + ? WHERE user_id = ?&#96;).run(b.deposit_vnd, b.user_id);
    postLedger(&#96;late_dep:&#36;{bookingId}&#96;, &#96;wallet:&#36;{b.user_id}&#96;, &#39;liability:deposit_escrow&#39;, b.deposit_vnd);
    postLedger(&#96;late_ref:&#36;{bookingId}&#96;, &#39;liability:deposit_escrow&#39;, &#96;wallet:&#36;{b.user_id}&#96;, b.deposit_vnd);
    db.prepare(
      &#96;UPDATE lab_bookings SET status = &#39;COMPENSATED_REFUNDED&#39;, note = &#39;LATE_DEPOSIT_SLOT_TAKEN_AUTO_REFUND&#39;
       WHERE booking_id = ?&#96;
    ).run(bookingId);
  }
}</code></pre>

<p>Real output from running Demo 3 on the authoring machine (macOS arm64, Node v26.8.1):</p>
<div class="out">=== DEMO LABFLOW SAGA: PAY_HOLD=10p | APPROVAL_TTL=120p | COC=500,000 VND ===

[Luong A] OSC-04 [09:00,11:00) nhom-A: pay=CONFIRMED -&gt; return=COMPLETED_DEPOSIT_RELEASED
[Luong B] Sweeper=[EXPIRED_HOLD:LF-02(OSC-04)]
          nhom-B [13:30,15:30): CONFIRMED | nhom-A dong coc tre: COMPENSATED_REFUNDED (slot da bi nhom khac dat)
[Luong C1] LAB-AIOT-302 nhom-C: pay=PENDING_APPROVAL -&gt; GV tu choi=REJECTED_AND_DEPOSIT_REFUNDED
           Sau khi nha phong, nhom-D dat lai cung khung gio: ok=true -&gt; pay=PENDING_APPROVAL
[Luong C2] Qua han duyet (+125p): sweeper=[APPROVAL_TIMEOUT_REFUNDED:LF-05(nhom-D +500000)]

=== KIEM TOAN LABFLOW ===
- Vi nhom-A: 1,500,000 VND
- Vi nhom-B: 1,000,000 VND
- Vi nhom-C: 1,500,000 VND
- Vi nhom-D: 1,500,000 VND

Kiem tra bat bien LabFlow: Cap chong cheo = 0 | DEBIT = 4,500,000 | CREDIT = 4,500,000 | Drift = 0
Escrow coc dang giu = 500,000 VND | Tong coc don active (PENDING_APPROVAL/CONFIRMED) = 500,000 VND
TAT CA BAT BIEN LABFLOW KHOP 100%: true</div>

<p>Verify every single wallet balance in the output: <code>nhom-A</code> started with <code>1,500,000 VND</code>, paid and got refunded after returning <code>OSC-04</code>, and also got auto-refunded when their late deposit collided with <code>nhom-B</code> → still <code>1,500,000 VND</code>. <code>nhom-B</code> holds the only active confirmed booking (<code>OSC-04 [13:30, 15:30)</code>) → wallet is <code>1,000,000 VND</code> and <code>liability:deposit_escrow</code> holds exactly <code>500,000 VND</code>. Both <code>nhom-C</code> (lecturer rejected) and <code>nhom-D</code> (lecturer forgot to approve past 120 minutes) got their full <code>500,000 VND</code> back, with <code>0</code> overlapping intervals.</p>

<div class="callout warn"><p><strong>Deep-dive courses coming soon:</strong> General distributed saga theory (isolation anomalies, semantic locks, pivot transactions) will be covered in detail in <a href="/courses/distributed-systems/learn?lessonSlug=dist-8-3-saga">Distributed Systems 8.3 — Saga</a> and <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-2-saga-thiet-ke">Software Architecture 9.2 — Saga design</a>, while gateway-specific refund reconciliation and worker orchestration are upcoming in <a href="/courses/online-payments/learn?lessonSlug=pay-12-3-doi-soat-hoan">Online Payments 12.3</a> and <a href="/courses/background-jobs/learn?lessonSlug=job-6-4-saga">Queues &amp; Background Jobs 6.4</a> (all four courses are currently in progress). For Spring Boot readers, you can already read <a href="/courses/spring-boot/learn?lessonSlug=sb-14-4-outbox">Spring Boot 14.4 — Transactional Outbox</a> and <a href="/courses/nestjs/learn?lessonSlug=nst-12-3-dat-lich">NestJS 12.3 — Non-overlapping booking &amp; approval flow</a>.</p></div>

<h3>6. Attacker mindset &amp; "What if…?" failure drills</h3>
<p>Compensation flows move real money <em>outward</em>, which makes them a favorite target for attackers and a brutal amplifier of subtle infrastructure bugs:</p>
<ul>
  <li><strong>Attack 1 — Fee-bleeding via intentional late payments:</strong> If a rival or troll scripts 500 accounts to hold seats, wait until 1 second after DB expiry while letting other buyers take the seats, and then completes payment on a gateway whose TTL is still open, every forced auto-refund burns your non-refundable gateway fee (<code>30,000 VND</code> per case in Demo 1 = <code>15,000,000 VND</code> burned in minutes). <strong>Defense:</strong> keep Gateway TTL &le; UI TTL &lt; DB TTL, call the gateway&#39;s cancel/expire API when holds expire, and rate-limit / flag accounts with repeated <code>COMPENSATING_REFUND</code> events.</li>
  <li><strong>Attack 2 — Forged webhook triggering bogus auto-refunds:</strong> An attacker sends a fake <code>payment.succeeded</code> webhook for an expired hold hoping your Auto-Refund Worker will "refund" money that was never paid. <strong>Defense:</strong> verify the gateway HMAC signature over the raw request body (<a href="/courses/api-design/learn?lessonSlug=api-10-4-nhan-webhook">API Design 10.6</a>), cross-check the captured amount and currency, and require the gateway&#39;s genuine <code>provider_ref</code> before inserting into <code>outbox_events</code>.</li>
  <li><strong>Attack 3 — Double-refund racing via "Cancel" button + Late Webhook:</strong> A user clicks "Cancel my hold" at the exact millisecond the payment webhook arrives. Without a state-guarded conditional update, both code paths queue a refund. <strong>Defense:</strong> unique constraint <code>outbox_events(idempotency_key)</code> with deterministic key <code>refund:&lt;attempt_id&gt;</code> plus locking the saga row in PostgreSQL.</li>
</ul>
<p>Now stress-test five real <strong>"What if…?"</strong> production scenarios:</p>
<ul>
  <li><strong>What if the backend container is abruptly killed (<code>Exited 137</code> — like when racing deploys killed the <code>cuongthai.com</code> backend container on 06/07/2026, or an OOM kill in general) right after receiving a late webhook?</strong> If it crashed <em>before</em> <code>COMMIT</code>, the database rolls back and never replies HTTP 200 — the gateway retries the webhook (and the Active Poller from Lesson 8.2 catches it too). If it crashed <em>after</em> <code>COMMIT</code>, the <code>AUTO_REFUND</code> row is already durable in <code>outbox_events</code> and the Refund Worker finishes it after restart.</li>
  <li><strong>What if the payment gateway&#39;s refund API is down for 6 hours (or your own API had a 7-minute 502 outage like <code>cuongthai.com</code> on 18/08/2026)?</strong> Never drop the job. Use capped exponential backoff with jitter (following AWS Builders&#39; Library — <em>Timeouts, retries, and backoff with jitter</em>, Marc Brooker 2019), monitor <code>refund_backlog_age_sec</code>, and keep your customer UI honest ("Payment received after seat expired — automatic refund in progress"). If an outage exceeds the gateway&#39;s idempotency-key TTL (~24 hours on Stripe), query the gateway for existing refunds on <code>attempt_id</code> before retrying.</li>
  <li><strong>What if two Node.js app servers have 4 seconds of clock skew between them?</strong> If Server A checks <code>Date.now() &lt;= saga.db_expires_at</code> using local JS time while Server B runs the sweeper using PostgreSQL <code>now()</code>, one server can think a hold is expired while the other still confirms it. <strong>Fix:</strong> use PostgreSQL&#39;s single clock (<code>now()</code>) inside every SQL <code>WHERE</code> clause for expiry comparisons — never mix app-server wall clocks with DB timestamps.</li>
  <li><strong>What if the customer paid with a prepaid card or e-wallet that was closed before the refund runs?</strong> The gateway returns a permanent 4xx error (<code>CARD_CLOSED</code>). The Refund Worker moves the job to <code>DEAD_LETTER</code>, marks the saga <code>MANUAL_REVIEW</code>, keeps the money visibly recorded in <code>liability:refund_clearing</code>, and triggers a P1 ticket so finance contacts the customer for an alternate bank account.</li>
  <li><strong>What if one saga receives two successful payments (two checkout tabs, or clicking "Pay again" after 3DS hangs), or a payment succeeds after the user clicked Cancel?</strong> Neither case belongs in the <code>HELD</code> or <code>EXPIRED</code> re-acquire branches. Any second successful <code>attempt_id</code> on an already-<code>CONFIRMED</code> saga — or any payment arriving when the saga is <code>REFUNDED</code> or <code>CANCELLED</code> — routes directly to <code>COMPENSATING_REFUND</code> (crediting <code>liability:refund_clearing</code> and inserting an <code>AUTO_REFUND</code> outbox job) keyed by that specific attempt&#39;s <code>refund:&lt;attempt_id&gt;</code>, while keeping the original confirmed ticket untouched.</li>
</ul>

<h3>7. How companies run this in production</h3>
<p>In a real backend team (Node.js/TypeScript or Spring Boot), you will have to defend two architectural choices in a design doc before writing code: <strong>Orchestration vs Choreography</strong>, and <strong>how you observe and operate stuck sagas</strong>.</p>

<table>
  <thead>
    <tr>
      <th>Dimension</th>
      <th>Orchestration (Mini-Saga in Booking Service)</th>
      <th>Choreography (Pure Event Pub/Sub across services)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Who knows the full flow?</strong></td>
      <td>One explicit state machine table (<code>booking_sagas</code>) — easy to read in 2 minutes.</td>
      <td>Scattered across 4–5 event consumers; hard to trace why a booking got stuck.</td>
    </tr>
    <tr>
      <td><strong>Handling timeouts &amp; compensation</strong></td>
      <td>Straightforward: one sweeper checks <code>db_expires_at</code> / <code>approval_expires_at</code> and drives compensation.</td>
      <td>Painful: requires timer services and complex correlation across topics.</td>
    </tr>
    <tr>
      <td><strong>Coupling &amp; scaling</strong></td>
      <td>Orchestrator depends on Inventory + Payment Adapter interfaces; scales horizontally with stateless workers + DB locking.</td>
      <td>Loosely coupled producers/consumers; shines when many independent downstream teams subscribe to <code>ticket.confirmed</code>.</td>
    </tr>
    <tr>
      <td><strong>Production sweet spot</strong></td>
      <td><strong>Default choice</strong> for <code>Hold → Pay → Confirm → Refund</code> (including LabFlow and e-commerce checkouts).</td>
      <td>Use <em>after</em> the core Saga commits (publishing <code>TICKET_ISSUED</code> to email, analytics, CRM).</td>
    </tr>
  </tbody>
</table>

<p>In code, both Node.js (Express + Prisma) and Spring Boot follow the exact same rule — commit state change + ledger + outbox in one local transaction, then call external HTTP APIs outside the transaction (illustrative snippet below — not executed in this lesson; equivalent ACID behavior runs in Demo 2 &amp; Demo 3):</p>

<pre><code class="language-typescript"><span class="tok-comment">// Illustrative Express + Prisma ($transaction) — not executed here; see Demo 2 for runnable SQLite version</span>
await prisma.$transaction(async (tx) =&gt; {
  <span class="tok-comment">// 1. Compare expiry using PostgreSQL&#39;s own clock (now()), never Node.js Date.now()</span>
  const confirmed = await tx.$executeRaw&#96;
    UPDATE booking_sagas
    SET status = &#39;CONFIRMED&#39;, updated_at = now()
    WHERE payment_attempt_id = &#36;{attemptId}
      AND status = &#39;HELD&#39;
      AND db_expires_at &gt;= now()
  &#96;;
  if (confirmed === 1) {
    await tx.outboxEvent.create({ data: { eventType: &#39;TICKET_ISSUED&#39;, idempotencyKey: &#96;ticket:&#36;{sagaId}&#96;, sagaId, payloadJson: ... } });
    return;
  }
  <span class="tok-comment">// 2. Hold already expired -&gt; record clearing liability + queue AUTO_REFUND in same COMMIT</span>
  await tx.outboxEvent.create({ data: { eventType: &#39;AUTO_REFUND&#39;, idempotencyKey: &#96;refund:&#36;{attemptId}&#96;, sagaId, payloadJson: ... } });
});
<span class="tok-comment">// In Spring Boot: the same pattern is one @Transactional service method writing JPA entities + OutboxRepository,</span>
<span class="tok-comment">// while a separate @Scheduled / Kafka / RabbitMQ worker executes the external HTTP refund call.</span></code></pre>

<p>Finally, wire four mandatory alerts into your dashboard before launch:</p>
<ul>
  <li><code>late_payment_rate_pct</code>: alert if &gt; 0.5% of holds trigger late payments (usually means Gateway TTL drifted out of sync with DB TTL).</li>
  <li><code>refund_outbox_oldest_pending_sec</code>: alert if any <code>AUTO_REFUND</code> job sits <code>PENDING</code> longer than 5 minutes (indicates gateway outage or undersized Refund Worker pool).</li>
  <li><code>manual_review_open_count</code>: page on-call / finance whenever a saga enters <code>MANUAL_REVIEW</code> (permanent card/bank failure).</li>
  <li><code>clearing_ledger_drift</code>: daily reconciliation (<a href="/courses/system-design/learn?lessonSlug=sysd-8-3-nhat-quan">Lesson 8.3</a>) verifying <code>liability:refund_clearing</code> equals the exact sum of unresolved <code>COMPENSATING_REFUND</code> + <code>MANUAL_REVIEW</code> sagas.</li>
</ul>

<h3>8. What interviewers will ask</h3>
<ol>
  <li><strong>Intern / Fresher — "Why can&#39;t we just wrap seat reservation and Stripe/VNPay payment inside one database <code>BEGIN ... COMMIT</code>?"</strong>
    <br><em>Model answer:</em> External payment calls take seconds to minutes (including user 3DS OTP), so keeping a DB transaction open exhausts the connection pool (Little&#39;s Law), hits proxy timeouts (like Cloudflare&#39;s ~100–125s HTTP 524), and banks do not participate in database 2PC rollback. Instead, we use a short local DB transaction to create a timed <code>HELD</code> record, let payment happen asynchronously, and confirm via webhook/poller.
    <br><em>Follow-up "why":</em> "Then how do you undo the payment if confirmation fails?" → Explain compensating action (automatic refund via outbox) rather than DB rollback.
    <br><em>Common mistake:</em> Saying "Just increase the DB transaction timeout and pool size to 1,000."</li>
  <li><strong>1–2 years — "Walk me through what happens if a user&#39;s payment webhook arrives 30 seconds after their seat hold expired."</strong>
    <br><em>Model answer:</em> First, separate UI expiry (e.g. 8 min) from DB expiry (9 min) so minor delays within the 60-second Server-Side Grace Window still confirm smoothly. Second, if truly past DB expiry, check business policy: either try one atomic conditional re-acquire (<code>WHERE status = &#39;AVAILABLE&#39;</code>, plus <code>OR active_saga_id = saga_id</code> if the sweeper has not released this saga&#39;s own hold yet) if the seat is still free, or immediately queue an automatic refund. Third, if User B already bought the seat, never overwrite User B — flip User A&#39;s saga to <code>COMPENSATING_REFUND</code>, book the funds to <code>liability:refund_clearing</code>, and insert an <code>AUTO_REFUND</code> outbox row with deterministic key <code>refund:&lt;attempt_id&gt;</code> in one ACID transaction.
    <br><em>Follow-up "why":</em> "Why not call the refund API directly inside the webhook handler?" → Explain webhook response timeout, container crash risk between ack and refund, and retry amplification.
    <br><em>Common mistake:</em> Deleting the expired row or revoking User B&#39;s confirmed seat.</li>
  <li><strong>3+ years — "How do you guarantee a compensating refund never fires twice, and never gets silently lost?"</strong>
    <br><em>Model answer:</em> Combine four mechanisms: (1) transactional outbox written in the same commit as the saga state transition so a crash never loses the refund intent; (2) <code>UNIQUE(idempotency_key)</code> using a deterministic key <code>refund:&lt;attempt_id&gt;</code> both in our outbox table and in the gateway&#39;s <code>Idempotency-Key</code> header (plus a gateway status lookup before retrying if an outage exceeds the gateway&#39;s ~24-hour key retention window); (3) <code>FOR UPDATE SKIP LOCKED</code> on the Refund Worker pool with capped exponential backoff + jitter for 5xx/timeouts; (4) strict error classification routing permanent 4xx errors (<code>CARD_CLOSED</code>) to <code>DEAD_LETTER</code> + <code>MANUAL_REVIEW</code> backed by daily reconciliation of <code>liability:refund_clearing</code>.
    <br><em>Follow-up "why":</em> "What if the sweeper and webhook run on two different servers whose clocks are 5 seconds apart?" → Enforce PostgreSQL&#39;s single <code>now()</code> clock in SQL <code>WHERE</code> conditions.
    <br><em>Common mistake:</em> Putting the refund job in Redis/BullMQ after DB commit (dual-write loss) or generating a new UUID on every retry.</li>
  <li><strong>Senior / Staff — "When does a Mini-Saga inside a monolith stop being enough, and how would you evolve it for a multi-step booking (flight + hotel + car, or multi-tenant LabFlow)?"</strong>
    <br><em>Model answer:</em> Keep a single-DB Mini-Saga as long as inventory, saga state, and ledger share one transactional store — it gives ACID outbox and partial unique constraints for free. When steps span genuinely separate service databases (e.g., external airline GDS + hotel partner + payment service), promote the orchestrator to a durable workflow engine (like Temporal or a dedicated Saga Orchestrator service) with an explicit Saga Execution Log, semantic locks (<code>PENDING_CONFIRMATION</code>), pivot transaction identification (steps before the pivot are compensatable; steps after the pivot must be retried until completion), and per-tenant isolation.
    <br><em>Follow-up "why":</em> "Which step in Hold → Pay → Confirm is the pivot transaction?" → Once the seat is confirmed after payment capture, downstream steps like issuing the QR PDF and sending email are post-pivot (retryable forward, never rolled back).
    <br><em>Common mistake:</em> Jumping straight to Kafka choreography + 6 microservices for a single-database ticket or university booking app.</li>
</ol>

<h3>9. Run it step by step on your machine</h3>
<p>All three demos use built-in Node.js modules only (zero <code>npm install</code>, zero external network calls). On Node 22.13+ / 23.4+ / 26+, <code>node:sqlite</code> runs with no flags (if you are on Node 22.5–22.12, add <code>--experimental-sqlite</code> right after <code>node</code>):</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Estimate late-payment fee exposure, 3-year storage, and Refund Worker capacity</span>
node chay/sysd-9-4-thanh-toan-giu-cho/01-uoc-luong-saga-va-hoan-tien.mjs

<span class="tok-comment"># 2. Run the Mini-Saga orchestrator (Grace Window, Re-acquire, Auto-Refund, Dead-Letter, Ledger Audit)</span>
node chay/sysd-9-4-thanh-toan-giu-cho/02-mini-saga-va-thanh-toan-tre-sqlite.mjs

<span class="tok-comment"># 3. Run the LabFlow Saga (equipment deposit, late-deposit overlap refund, lecturer rejection &amp; approval timeout)</span>
node chay/sysd-9-4-thanh-toan-giu-cho/03-labflow-dat-phong-va-muon-thiet-bi-saga.mjs</code></pre>

<p>In <a href="/courses/system-design/learn?lessonSlug=sysd-9-5-lab">Lesson 9.5 (Chapter 9 Lab + Project Milestone 9)</a>, you will combine everything from Lessons 9.1–9.4 — inventory constraints, queue tokens, timed holds, and compensating refunds — into a graded booking engine milestone.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li><strong>Stress-test Refund Worker capacity under a gateway slowdown:</strong> Run <code>TOTAL_HOLDS=200000 NON_REFUNDABLE_FEE_PCT=2.2 PEAK_REFUNDS_PER_SEC=40 REFUND_WORKER_CONCURRENCY=32 node chay/sysd-9-4-thanh-toan-giu-cho/01-uoc-luong-saga-va-hoan-tien.mjs</code>. Observe at which refund latency <code>W</code> (ms) 32 workers flip from <code>AN TOAN</code> to <code>TON DONG QUEUE</code>, and calculate how much non-refundable fee is saved when synchronizing Gateway TTL &le; UI TTL &lt; DB TTL.</li>
  <li><strong>Switch late-payment policy from <code>REACQUIRE_IF_FREE</code> to <code>ALWAYS_REFUND</code>:</strong> Run <code>LATE_PAY_POLICY=ALWAYS_REFUND node chay/sysd-9-4-thanh-toan-giu-cho/02-mini-saga-va-thanh-toan-tre-sqlite.mjs</code>. Compare seat <code>VIP-B10</code> and saga <code>SG-03</code> (<code>khanh</code>) against the default run: confirm that <code>VIP-B10</code> stays <code>AVAILABLE</code>, <code>SG-03</code> is refunded on Tick 1, total Refund Outbox rows rise from <code>2</code> to <code>3</code>, and <code>TAT CA BAT BIEN KHOP 100%: true</code> still holds.</li>
  <li><strong>Tighten LabFlow deadlines and deposit amount:</strong> Run <code>PAY_HOLD_MIN=5 APPROVAL_TTL_MIN=60 DEPOSIT_VND=300000 node chay/sysd-9-4-thanh-toan-giu-cho/03-labflow-dat-phong-va-muon-thiet-bi-saga.mjs</code>. Verify that <code>nhom-B</code> ends with <code>1,200,000 VND</code>, <code>liability:deposit_escrow</code> equals <code>300,000 VND</code>, and <code>nhom-D</code> is auto-refunded when approval times out past 60 minutes.</li>
  <li><strong>Write a 1-page mini-decision note for LabFlow:</strong> Decide whether LabFlow should use <code>REACQUIRE_IF_FREE</code> or <code>ALWAYS_REFUND</code> for late equipment deposits, specify exact values for <code>PAY_HOLD_MIN</code>, <code>GRACE_SEC</code>, and <code>APPROVAL_TTL_MIN</code>, and name the 2 alerts you would configure first on a 1-VPS deployment.</li>
</ol>
<p><strong>Done when:</strong> All three command overrides print <code>TAT CA BAT BIEN KHOP 100%: true</code> (or exact Little&#39;s Law bottleneck numbers in Step 1: <code>L = 48.0</code> worker needed at <code>1200 ms</code>), and your LabFlow decision note specifies both timeout values and compensation rules without leaving any waiting state unbounded.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Mini-Saga</span><span class="v">A lightweight orchestrated workflow splitting a multi-step operation into short local ACID transactions paired with business-level compensating actions.</span></div>
<div class="kv"><span class="k">Compensating action</span><span class="v">A forward business operation (such as issuing a refund or releasing a room) that semantically undoes an earlier committed step when a later step fails.</span></div>
<div class="kv"><span class="k">Server-Side Grace Window</span><span class="v">An intentional buffer (e.g., 60 seconds) where <code>db_expires_at</code> is later than <code>ui_expires_at</code> so borderline payment webhooks confirm without triggering refunds.</span></div>
<div class="kv"><span class="k">Late Payment Race</span><span class="v">A race condition where a payment capture succeeds and its webhook arrives after the expiry sweeper has already released the held seat or slot.</span></div>
<div class="kv"><span class="k">Re-acquire vs Always-Refund</span><span class="v">Two policies for late payments when the seat is still free: atomically reclaim the seat (saving gateway fees) versus unconditionally refunding.</span></div>
<div class="kv"><span class="k">Refund Clearing Account</span><span class="v">A double-entry liability account (<code>liability:refund_clearing</code>) tracking captured customer funds owed back until the refund settles.</span></div>
<div class="kv"><span class="k">Deterministic Idempotency Key</span><span class="v">A key derived from the business entity (e.g., <code>refund:&lt;attempt_id&gt;</code>) rather than a random UUID per retry, preventing double refunds across network retries.</span></div>
<div class="kv"><span class="k">Dead-Letter / MANUAL_REVIEW</span><span class="v">A terminal escalation state for permanent non-retryable compensation errors (such as a closed card) so workers do not loop forever and finance can intervene.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Never keep a PostgreSQL transaction open across an external payment call; use a short-lived <strong>Mini-Saga</strong> with explicit states persisted in PostgreSQL.</li>
  <li>Synchronize your timeout budget as <strong>Gateway Expiry &le; UI Expiry &lt; DB Expiry</strong> (with a Server-Side Grace Window) to eliminate the vast majority of late-payment races before they happen.</li>
  <li>When a payment webhook arrives after DB expiry, never overwrite a new buyer&#39;s seat: either atomically re-acquire only if the slot is still <code>AVAILABLE</code> (when business policy permits) or transition straight to <code>COMPENSATING_REFUND</code>.</li>
  <li>Execute automatic refunds asynchronously via a <strong>Transactional Outbox</strong> committed together with a <code>liability:refund_clearing</code> ledger entry, using a deterministic <code>Idempotency-Key</code> (<code>refund:&lt;attempt_id&gt;</code>).</li>
  <li>Classify refund errors strictly: retry transient 429/5xx/timeouts with capped exponential backoff and jitter, and escalate permanent 4xx errors (<code>CARD_CLOSED</code>) immediately to <code>DEAD_LETTER</code> + <code>MANUAL_REVIEW</code>.</li>
  <li>Every waiting state in LabFlow — both short deposit holds and longer lecturer approval windows (<code>PENDING_APPROVAL</code>) — must carry its own explicit deadline, sweeper, and compensating refund path.</li>
</ul>

<a class="link-card" href="https://stripe.com/blog/idempotency" target="_blank" rel="noopener">
  <span class="lc-ico">💳</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering — Designing robust and predictable APIs with idempotency</span><span class="lc-sub">Official reference on atomic phases, recovery points, and idempotency keys that keep payments and compensating refunds safe across retries and crashes.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders&#39; Library (see: Timeouts, retries, and backoff with jitter)</span><span class="lc-sub">Marc Brooker&#39;s guide to setting timeout budgets, retry backoff with jitter, and avoiding retry storms when downstream payment/refund APIs degrade.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/explicit-locking.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Documentation — Explicit Locking</span><span class="lc-sub">Official reference for row-level locks and FOR UPDATE SKIP LOCKED used by expiry sweepers and Refund Workers polling outbox tables safely.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟩</span>
  <span class="lc-body"><span class="lc-title">Node.js API Documentation (node:sqlite)</span><span class="lc-sub">Official docs for built-in node:sqlite (DatabaseSync) used in this lesson&#39;s runnable Mini-Saga and LabFlow compensation demos.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 9 · Bài 9.4 · Case study: Đặt vé chống double-booking</span>
<h2>Giữ chỗ → thanh toán → xác nhận không mất vé, không nuốt tiền: hết hạn, thanh toán trễ và bù trừ tự động</h2>
<p class="lead">Bạn có thể bảo vệ tồn kho bằng chỉ mục duy nhất bán phần (<a href="/courses/system-design/learn?lessonSlug=sysd-9-2-chong-trung">Bài 9.2</a>) và chặn cú sốc mở bán bằng phòng chờ ảo (<a href="/courses/system-design/learn?lessonSlug=sysd-9-3-hang-cho">Bài 9.3</a>), nhưng hệ thống vẫn có thể đốt tiền thật và ngập khiếu nại ở chặng cuối cùng: <strong>xác nhận thanh toán</strong>. Ngay khoảnh khắc khách bước sang cổng thanh toán bên ngoài, giao dịch CSDL đơn lẻ của bạn kết thúc. Bài này thiết kế một <strong>Mini-Saga (chuỗi giao dịch nghiệp vụ gọn nhẹ)</strong> gắn chặt giữ chỗ, thanh toán, bộ quét hết hạn và hoàn tiền tự động — rồi áp thẳng bản thiết kế đó vào luồng đặt phòng lab và mượn thiết bị có đặt cọc trong <strong>LabFlow</strong>.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/api-design/learn?lessonSlug=api-11-4-dat-lich">API Design 11.6 — Phỏng vấn: thiết kế API cho hệ thống đặt lịch</a>, <a href="/courses/api-design/learn?lessonSlug=api-10-4-nhan-webhook">API Design 10.6 — Thiết kế webhook (2): bên nhận</a> và <a href="/courses/api-design/learn?lessonSlug=api-12-3-mo-rong">API Design 12.5 — Cache, transactional outbox và hàng đợi thông báo</a>: hợp đồng API đặt lịch cơ bản, xác thực chữ ký webhook và đẩy thông báo qua bảng outbox. Ta không giảng lại phần đó. Cả bài này đi sâu vào <strong>điều phối nhiều bước xuyên qua cổng thanh toán bên ngoài chậm chạp</strong>: ngân sách thời gian (timeout budget), cuộc đua thanh toán về trễ sau khi hết hạn giữ chỗ, đường ống hoàn tiền tự động bền bỉ nối sổ cái kép và luồng hai tầng hết hạn (đóng cọc + giảng viên duyệt) của LabFlow.</p></div>

<h3>1. Vì sao một transaction CSDL không thể băng qua cổng thanh toán — và Mini-Saga thực chất là gì</h3>
<p>Hãy tưởng tượng bạn đặt bàn ở một quán ăn đông khách yêu cầu đặt cọc. Lễ tân ghi tên bạn vào Bàn số 7 bằng bút chì kèm đồng hồ đếm ngược 10 phút (<strong>Hold — giữ chỗ</strong>). Bạn đi bộ sang quầy ngân hàng cuối phố để chuyển tiền cọc (<strong>Pay — thanh toán</strong>). Đang chờ tin nhắn mã OTP thì kẹt mạng quá 10 phút; ở quán, lễ tân xoá tên bạn và xếp một gia đình khác ngồi vào Bàn số 7. Hai phút sau bạn quay lại giơ biên lai chuyển tiền thành công. Quán không thể đuổi gia đình mới ra khỏi Bàn số 7, cũng không được giữ luôn tiền cọc của bạn — thu ngân bắt buộc phải làm một <strong>hành động bù trừ (compensating action)</strong>: trả lại tiền cho bạn và ghi rõ bút toán hoàn tiền vào sổ sách.</p>
<p>Khi lập trình lần đầu, ai cũng có xu hướng mở <code>BEGIN;</code>, khoá dòng ghế, gọi API cổng thanh toán, chờ khách trả tiền xong rồi mới <code>COMMIT;</code>. Như ta đã chứng minh ở <a href="/courses/system-design/learn?lessonSlug=sysd-8-2-luong-thanh-toan">Bài 8.2</a> và <a href="/courses/system-design/learn?lessonSlug=sysd-9-1-bai-toan">Bài 9.1</a>, cách làm đó chết ngay ngoài thực tế vì ba lý do:</p>
<ul>
  <li><strong>Cạn pool kết nối CSDL chỉ sau vài phút, hoặc vài giây khi mở bán đột biến:</strong> Khách cần 1–5 phút để nhập thẻ và xác thực 3DS (3-D Secure — bước nhập OTP hoặc xác nhận trên app ngân hàng). Theo Định luật Little (<code>L = &lambda; &times; W</code>), giữ kết nối PostgreSQL mở suốt <code>W = 180 giây</code> sẽ làm cạn sạch pool 100 kết nối chỉ sau chưa tới 2 phút ngay cả với <code>&lambda; = 1</code> người mua/giây (<code>1 &times; 180 = 180 &gt; 100</code>); còn lúc mở bán đột biến ở mức <code>&lambda; = 50</code> người/giây với <code>W = 120 giây</code>, hệ thống đòi tới <code>50 &times; 120 = 6.000</code> kết nối song song (≫ 100) — làm cạn pool 100 kết nối chỉ sau đúng 2 giây.</li>
  <li><strong>Proxy ở biên cắt đứt request chạy lâu:</strong> Trên chính <code>cuongthai.com</code>, Cloudflare cắt mọi request kéo dài quá ~100–125 giây bằng lỗi HTTP 524. Một lượt chuyển khoản ngân hàng không bao giờ sống sót trong một HTTP request đồng bộ.</li>
  <li><strong>Không có Two-Phase Commit (2PC — cam kết hai pha) với ngân hàng:</strong> VNPay, MoMo hay Stripe không bao giờ cho phép PostgreSQL của bạn khoá giao dịch kiểu <code>PREPARE / ROLLBACK</code> sang hệ thống của họ. Một khi ngân hàng đã trừ tiền khách, bạn không thể "rollback" lời gọi đó — bạn chỉ có thể tạo ra một <em>hành động nghiệp vụ tiến tới mới</em> gọi là <strong>hoàn tiền (refund)</strong>.</li>
</ul>
<p>Đó chính là bản chất của <strong>Saga</strong> (mô hình được Hector Garcia-Molina và Kenneth Salem đề xuất năm 1987 cho các giao dịch kéo dài, và trở thành xương sống của hệ thống backend phân tán): chia một quy trình dài thành nhiều giao dịch ACID cục bộ ngắn, trong đó mỗi bước có tác động ra ngoài đều đi kèm một <strong>hành động bù trừ (compensating action)</strong> để đảo ngược về mặt nghiệp vụ khi bước sau hỏng. Với bài toán đặt vé và LabFlow, ngày đầu bạn không cần dựng một hệ điều phối cồng kềnh — bạn chỉ cần một <strong>Mini-Saga (Saga gọn nhẹ)</strong>: 4 đến 5 trạng thái rõ ràng lưu trong PostgreSQL, chạy nhờ một bộ điều phối (orchestrator), một bộ quét hết hạn (expiry sweeper) và bảng Outbox bền bỉ.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tầng 1 · Client &amp; Biên</span><span class="lz-v">Hiển thị đồng hồ đếm ngược (<code>ui_expires_at</code>, vd 8 phút), gửi <code>Idempotency-Key</code> (khoá chống lặp) khi giữ chỗ/thanh toán, hỏi trạng thái hoặc nghe SSE/WebSocket thay vì treo cứng 1 request.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 2 · Saga Orchestrator</span><span class="lz-v">Cầm máy trạng thái (<code>HELD → CONFIRMED / EXPIRED / COMPENSATING_REFUND → REFUNDED / MANUAL_REVIEW</code>). Điều phối Kho chỗ, Bộ chuyển đổi cổng thanh toán (Payment Adapter) và Sổ cái qua các giao dịch cục bộ ngắn.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 3 · Lõi ACID (PostgreSQL)</span><span class="lz-v">Lưu <code>seats</code> / <code>lab_bookings</code> (kèm ràng buộc duy nhất bán phần hoặc GiST chống chồng giờ), <code>booking_sagas</code>, <code>webhook_inbox</code>, sổ cái kép <code>ledger_entries</code> và <code>outbox_events</code> trong cùng một lệnh <code>COMMIT</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 4 · Worker bất đồng bộ</span><span class="lz-v"><strong>Expiry Sweeper</strong> (thu hồi giữ chỗ/duyệt quá hạn), <strong>Active Status Poller</strong> (cứu webhook bị rớt như Bài 8.2) và <strong>Refund Worker</strong> (gọi hoàn tiền tự động luỹ đẳng, có lùi dần backoff và báo động Dead-Letter).</span></div>
</div>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1 · Giữ chỗ</span><span class="lz-t">Khoá tạm tồn kho</span><span class="lz-d">Giao dịch DB ngắn khoá ghế hoặc khung giờ, tạo saga ở <code>HELD</code> với <code>ui_expires_at</code> &lt; <code>db_expires_at</code>. Bù trừ: nhả chỗ (<code>EXPIRED</code>).</span></div>
<div class="lz-step"><span class="lz-k">Bước 2 · Thanh toán</span><span class="lz-t">Thu tiền ở cổng ngoài</span><span class="lz-d">Ngoài giao dịch DB, tạo phiên thanh toán với hạn cổng &le; hạn UI. Khách trả qua ngân hàng/thẻ/ví.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3 · Xác minh</span><span class="lz-t">Webhook / Poller</span><span class="lz-d">Khử trùng qua <code>webhook_inbox</code>, kiểm chữ ký HMAC và đúng số tiền trước khi chạm trạng thái saga.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4a · Xác nhận</span><span class="lz-t">Đúng hạn hoặc Grace</span><span class="lz-d">Nếu còn <code>HELD</code> và trong <code>db_expires_at</code>: chốt <code>CONFIRMED</code>, ghi sổ cái cân bằng, đẩy <code>TICKET_ISSUED</code> vào outbox.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4b · Trả trễ</span><span class="lz-t">Sau khi hết hạn</span><span class="lz-d">Thử tái chiếm nguyên tử nếu chính sách cho phép và ghế còn trống; ngược lại chuyển sang <code>COMPENSATING_REFUND</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5 · Bù trừ</span><span class="lz-t">Worker hoàn tiền</span><span class="lz-d">Worker rút <code>outbox_events</code> kèm khoá xác định <code>refund:&lt;attempt_id&gt;</code>; tất toán sổ chờ hoàn hoặc đẩy lỗi vĩnh viễn sang <code>MANUAL_REVIEW</code>.</span></div>
</div>

<h3>2. Con số trước: ngân sách thời gian, phí cổng không hoàn và sức chứa Refund Worker</h3>
<p>Trước khi viết dòng code điều phối đầu tiên, hãy đặt con số lên bàn. Phần lớn đội làm web chỉ nhận ra sự đau đớn của thanh toán trễ sau ngày mở bán đầu tiên, khi đồng hồ lệch pha âm thầm đốt hàng chục triệu đồng tiền phí cổng và công nhân viên xử lý tay. Một thực tế tài chính cực quan trọng: rất nhiều cổng thanh toán và mạng thẻ <strong>không hoàn lại phí giao dịch ban đầu</strong> (thường khoảng 1%–2,5% tuỳ hợp đồng) khi bạn thực hiện hoàn tiền cho một giao dịch đã thu.</p>
<p>Trong tệp <code>chay/sysd-9-4-thanh-toan-giu-cho/01-uoc-luong-saga-va-hoan-tien.mjs</code>, ta mô hình hoá ba nhóm con số với toàn bộ giả định công khai (bạn đổi được qua biến môi trường): (A) so sánh 3 cấu hình ngân sách thời gian (timeout budget) trên 100.000 lượt giữ chỗ, (B) dung lượng lưu trữ PostgreSQL 3 năm và tải ghi đỉnh cho bảng Saga ở 3 quy mô (LabFlow 50 trường, sàn vé khu vực, siêu sàn vé concert), và (C) áp <strong>Định luật Little</strong> (<code>L = &lambda; &times; W</code>) để tính sức chứa nhóm Refund Worker khi API hoàn tiền của cổng bị chậm giữa sự cố.</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/sysd-9-4-thanh-toan-giu-cho/01-uoc-luong-saga-va-hoan-tien.mjs</span>
<span class="tok-comment">// Phần A: so sánh tổn thất phí cổng không hoàn giữa 3 cấu hình TTL</span>
const feePerRefund = (AVG_TICKET_VND * NON_REFUNDABLE_FEE_PCT) / 100;
for (const c of ttlConfigs) {
  const latePaid = Math.round((TOTAL_HOLDS * c.latePayRatePct) / 100);
  const mustRefund = Math.round((latePaid * REBOOKED_SHARE_PCT) / 100);
  const lostFeeAuto = mustRefund * feePerRefund;
  const manualOpsIfNoAuto = latePaid * MANUAL_OPS_COST_VND;
  <span class="tok-comment">// ... in bảng so sánh ...</span>
}
<span class="tok-comment">// Phần C: Định luật Little (L = lambda * W) cho số Refund Worker song song</span>
for (const wMs of [250, 600, 1200, 3000]) {
  const capPerSec = (REFUND_WORKER_CONCURRENCY * 1000) / wMs;
  const L = (PEAK_REFUNDS_PER_SEC * wMs) / 1000;
}</code></pre>

<p>Kết quả chạy thật trên máy soạn (macOS arm64, Node v26.8.1 — máy bạn sẽ cho cùng kết quả tính toán; các tham số đầu vào là giả định ước lượng có thể ghi đè):</p>
<div class="out">=== PHAN A: NGAN SACH THOI GIAN (TIMEOUT BUDGET) &amp; CHI PHI THANH TOAN TRE ===
Gia dinh: 100,000 luot giu cho | Gia ve TB = 2,000,000 VND | Phi cong khong hoan = 1.5% (30,000 VND/ca) | Ty le ghe bi nguoi B mua mat = 75%

- 1) Lech pha nguy hiem (UI 8p | DB 8p | Cong 15p)
  Ty le thanh toan tre sau han DB: 2.40% -&gt; 2,400 ca (ghe da co chu B: 1,800 | ghe con trong: 600)
  Phi cong khong hoan (chinh sach Re-acquire neu trong): 54,000,000 VND | (chinh sach Always-Refund): 72,000,000 VND
  Chi phi van hanh thu cong neu KHONG co Refund tu dong: 108,000,000 VND

- 2) Dong bo + Grace Window (UI 8p | DB 9p | Cong 8p)
  Ty le thanh toan tre sau han DB: 0.12% -&gt; 120 ca (ghe da co chu B: 90 | ghe con trong: 30)
  Phi cong khong hoan (chinh sach Re-acquire neu trong): 2,700,000 VND | (chinh sach Always-Refund): 3,600,000 VND
  Chi phi van hanh thu cong neu KHONG co Refund tu dong: 5,400,000 VND

- 3) Noi rong 3DS (UI 10p | DB 12p | Cong 10p)
  Ty le thanh toan tre sau han DB: 0.04% -&gt; 40 ca (ghe da co chu B: 30 | ghe con trong: 10)
  Phi cong khong hoan (chinh sach Re-acquire neu trong): 900,000 VND | (chinh sach Always-Refund): 1,200,000 VND
  Chi phi van hanh thu cong neu KHONG co Refund tu dong: 1,800,000 VND

=&gt; Ket luan Phan A: Dong bo Han cong &lt;= Han UI &lt; Han DB (Grace Window 60s) giam so ca thanh toan tre 20.0x (2,400 -&gt; 120 ca).

=== PHAN B: DUNG LUONG LUU TRU MINI-SAGA (3 NAM) THEO 3 QUY MO ===
Gia dinh: 1 saga = 480B + 4.4 buoc x 320B + 540B outbox, nhan he so chi muc/bloat 1.65x = 4,006 B/saga
- LabFlow 50 truong (phong + kit): 12,000 saga/ngay (TB 0.14/s x15) | 3 nam = 49.02 GiB | Dinh = 2.1 saga/s (~13 lenh ghi DB/s)
- San ve khu vuc: 150,000 saga/ngay (TB 1.74/s x40) | 3 nam = 612.80 GiB | Dinh = 69.4 saga/s (~444 lenh ghi DB/s)
- Sieu san ve (mua concert): 1,200,000 saga/ngay (TB 13.89/s x80) | 3 nam = 4902.37 GiB | Dinh = 1111.1 saga/s (~7,111 lenh ghi DB/s)

=== PHAN C: DINH LUAT LITTLE CHO REFUND WORKER (L = lambda x W) ===
Gia dinh: Luu luong dinh can hoan = 25 refund/s | So worker song song = 16
- Do tre API hoan tien W =  250 ms -&gt; Suc chua =  64.0 refund/s | Can L =  6.3 worker -&gt; AN TOAN
- Do tre API hoan tien W =  600 ms -&gt; Suc chua =  26.7 refund/s | Can L = 15.0 worker -&gt; CANH BAO SAT TRAN
- Do tre API hoan tien W = 1200 ms -&gt; Suc chua =  13.3 refund/s | Can L = 30.0 worker -&gt; TON DONG QUEUE (thieu 11.7/s)
- Do tre API hoan tien W = 3000 ms -&gt; Suc chua =   5.3 refund/s | Can L = 75.0 worker -&gt; TON DONG QUEUE (thieu 19.7/s)</div>

<div class="callout warn"><p><strong>Đọc số liệu cho trung thực:</strong> Các tỉ lệ thanh toán trễ (<code>2,40%</code> vs <code>0,12%</code> vs <code>0,04%</code>), mức phí cổng (<code>1,5%</code>) và chi phí xử lý tay (<code>45.000 VND</code>) là giả định mô hình hoá công khai, không phải hằng số cố định của mọi doanh nghiệp. Điều đáng nhớ là đòn bẩy cấu trúc: chỉ cần đồng bộ đúng bất đẳng thức <strong>Hạn cổng &le; Hạn UI &lt; Hạn DB</strong> (thêm 60 giây đệm phía server), số ca thanh toán trễ giảm hẳn một bậc lớn (<code>20,0&times;</code> trong mô hình này) trước khi bạn phải mở rộng worker; và ở quy mô LabFlow 50 trường, 3 năm dữ liệu Saga chỉ tốn <code>~49 GiB</code> — nằm gọn trên một ổ SSD PostgreSQL tiêu chuẩn.</p></div>

<p><strong>Cách tính con số đỉnh ở Phần B:</strong> Mỗi dòng đều áp công thức <strong>đỉnh = trung bình &times; 15 / 40 / 80 (giả định)</strong>: với LabFlow, <code>12.000 / 86.400 &asymp; 0,14 saga/s &times; 15 &asymp; 2,1 saga/s</code>; với sàn vé khu vực, <code>150.000 / 86.400 &asymp; 1,74 &times; 40 &asymp; 69,4 saga/s</code>; còn siêu sàn vé concert là <code>1.200.000 / 86.400 &asymp; 13,89 &times; 80 &asymp; 1.111,1 saga/s</code>. Sàn vé concert có hệ số đỉnh lớn hơn nhiều so với đặt phòng lab đại học vì lịch mượn lab rải đều theo ca học ban ngày trong tuần, còn mở bán vé concert dồn gần như toàn bộ nhu cầu cả ngày (thậm chí cả tuần) vào đúng vài phút đầu ngay khi đồng hồ mở bán điểm 0.</p>

<p>Hãy để ý đánh đổi giữa Cấu hình 2 (<code>UI 8p | DB 9p | Cổng 8p</code>) và Cấu hình 3 (<code>UI 10p | DB 12p | Cổng 10p</code>): nới rộng hạn giữ chỗ giúp giảm thêm số ca thanh toán trễ, <em>nhưng</em> như <a href="/courses/system-design/learn?lessonSlug=sysd-9-1-bai-toan">Bài 9.1</a> đã đo, giữ chỗ càng lâu thì "tồn kho ma" (ghế bị khách bỏ ngang hoặc bot ôm cứng) càng nhiều. Vì vậy trong đợt mở bán concert nóng, đội kỹ thuật chọn cửa sổ gọn nhưng đồng bộ chặt (<code>Hạn cổng &le; Hạn UI &lt; Hạn DB</code> kèm đệm 60 giây). Còn với quy trình ít giành giật hơn như sinh viên đóng cọc mượn thiết bị trong LabFlow, cửa sổ 10–15 phút lại thân thiện hơn hẳn.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — đặt hạn cổng thanh toán dài hơn hạn giữ chỗ DB mà không có Grace Window và không nối Refund Outbox.</strong> Lỗi này cực kỳ phổ biến khi lập trình viên giữ nguyên hạn mặc định của cổng (ví dụ VNPay mặc định 15 phút, hay Stripe Checkout Session yêu cầu tối thiểu 30 phút như đã lưu ý ở <a href="/courses/system-design/learn?lessonSlug=sysd-8-2-luong-thanh-toan">Bài 8.2</a>) nhưng lại đặt hạn giữ ghế của mình là 8 phút. Tới phút thứ 9, bộ quét nhả ghế và bán mất cho người B; tới phút thứ 11, người A nhập xong OTP trên trang cổng vẫn đang mở và bị trừ tiền thật. Cách chặn gồm <em>hai lớp</em>: (1) đặt hạn cổng &le; hạn UI ở những cổng hỗ trợ, hoặc chủ động gọi API huỷ/hết hạn phiên cổng khi Sweeper chốt hết hạn giữ chỗ; (2) vẫn bắt buộc dựng đường ống hoàn tiền tự động, vì trễ mạng và callback 3DS luôn có thể băng qua mốc giờ.</p></div>

<h3>3. Thiết kế máy trạng thái Mini-Saga, schema PostgreSQL và cây quyết định Thanh toán trễ</h3>
<p>Một Mini-Saga sống hay chết nằm ở đúng một nguyên tắc: <strong>mọi chuyển trạng thái phải là câu lệnh SQL cập nhật có điều kiện theo trạng thái hiện tại, và mọi tác động ra bên ngoài (phát vé hay hoàn tiền) phải được ghi vào bảng Outbox trong CÙNG giao dịch đó.</strong> Tuyệt đối không đọc trạng thái bằng JavaScript, rẽ nhánh <code>if/else</code> trong RAM rồi chạy <code>UPDATE booking_sagas SET status = ... WHERE saga_id = $1</code> không điều kiện — hai sự kiện chạy song song (Expiry Sweeper và Payment Webhook) sẽ ghi đè lẫn nhau.</p>
<p>Khi webhook báo tiền đã thu về tới nơi <em>sau</em> mốc đồng hồ hiển thị, sau khi hết hạn giữ chỗ, hoặc đụng phải một saga đã kết thúc, bộ điều phối đi theo đúng cây quyết định 5 nhánh sau:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Nằm trong Server-Side Grace Window (<code>ui_expires_at &lt; now &le; db_expires_at</code>)</div><div class="lz-nsub">Đồng hồ trên trình duyệt vừa chạm 00:00 nhưng server vẫn giữ ghế thêm 60 giây đệm. Xác nhận vé bình thường (<code>CONFIRMED_IN_GRACE_WINDOW</code>). Không phiền khách, không mất phí hoàn tiền.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Quá hạn DB nhưng ghế VẪN đang <code>AVAILABLE</code> — Lựa chọn chính sách</div><div class="lz-nsub"><strong>Phương án A (<code>REACQUIRE_IF_FREE</code> — tái chiếm nếu còn trống):</strong> Chạy một câu lệnh nguyên tử <code>UPDATE seats SET status = &#39;SOLD&#39; WHERE seat_code = $1 AND status = &#39;AVAILABLE&#39;</code>. Nếu <code>rowCount === 1</code>, cứu được đơn (<code>LATE_PAY_REACQUIRED</code>) và không tốn phí cổng hoàn tiền. (Trong mã Demo 2 bên dưới có thêm nhánh <code>OR active_saga_id = ?</code> cho trường hợp webhook về sát sau <code>db_expires_at</code> khi Sweeper chưa kịp nhả ghế — tức ghế vẫn đang gắn với chính saga đó — nhưng <code>status = &#39;AVAILABLE&#39;</code> vẫn là điều kiện cốt lõi.) <strong>Phương án B (<code>ALWAYS_REFUND</code> — luôn hoàn tiền):</strong> Bắt buộc khi luật định hoặc giá động (dynamic pricing) cấm bán theo mức giá của phiên đã hết hạn.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Quá hạn DB và ghế ĐÃ BÁN (hoặc đang HELD) cho người B</div><div class="lz-nsub"><strong>Bất biến tuyệt đối:</strong> không bao giờ cướp lại ghế của người B. Chuyển saga của người A sang <code>COMPENSATING_REFUND</code>, hạch toán số tiền đã thu vào tài khoản nợ tạm giữ <code>liability:refund_clearing</code> trong sổ cái kép, và chèn dòng <code>AUTO_REFUND</code> vào <code>outbox_events</code> trong cùng một transaction.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Webhook gửi trùng hoặc Sweeper quét trễ</div><div class="lz-nsub">Bảng <code>webhook_inbox</code> hấp thụ mọi webhook lặp lại (trả HTTP 200 ngay). Sweeper luôn lọc <code>WHERE status = &#39;HELD&#39; AND db_expires_at &lt;= now()</code> nên đơn đã chốt <code>CONFIRMED</code> không bao giờ bị nhả nhầm.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Thanh toán lần hai trên cùng saga (hai tab / "Thanh toán lại") hoặc tiền về sau khi đơn đã <code>CONFIRMED</code> / <code>REFUNDED</code> / <code>CANCELLED</code></div><div class="lz-nsub">Một ca rất hay gặp ngoài thực tế: người dùng mở hai tab thanh toán song song hoặc bấm "Thanh toán lại" sau khi màn hình 3DS bị treo (sinh ra hai <code>attempt_id</code> khác nhau cho cùng một <code>saga_id</code>), hay giao dịch báo thành công ngay sau khi người dùng đã bấm huỷ đơn. Đường này không đi qua nhánh <code>HELD</code> hay <code>EXPIRED</code> (tuyệt đối không thử tái chiếm ghế và không im lặng bỏ qua <code>attempt_id</code> mới): mọi giao dịch thứ hai khác lần đã chốt, hoặc giao dịch đến khi saga đang ở <code>CONFIRMED</code>, <code>REFUNDED</code> hay <code>CANCELLED</code>, đều đi thẳng <code>COMPENSATING_REFUND</code> (ghi có <code>liability:refund_clearing</code> + chèn <code>AUTO_REFUND</code> vào outbox) theo khoá <code>refund:&lt;attempt_id&gt;</code> riêng của lần thanh toán đó — đồng thời giữ nguyên vé đã xác nhận nếu lần thanh toán đầu đã thành công.</div></div></div>
</div>

<p>Dưới đây là schema PostgreSQL chuẩn production cho Mini-Saga (đoạn SQL PostgreSQL này không chạy trực tiếp trong bài — cần PostgreSQL daemon; hành vi ràng buộc, chỉ mục duy nhất bán phần, sổ cái kép và Outbox tương đương đã chạy thật trên <code>node:sqlite</code> ở Demo 2 ngay bên dưới):</p>

<pre><code class="language-sql"><span class="tok-comment">-- DDL PostgreSQL chuẩn production (minh hoạ — hành vi tương đương chạy thật trên node:sqlite ở Demo 2)</span>
CREATE TABLE booking_sagas (
  saga_id            UUID PRIMARY KEY,
  event_id           TEXT NOT NULL,
  user_id            TEXT NOT NULL,
  seat_code          TEXT NOT NULL,
  amount_minor       BIGINT NOT NULL CHECK (amount_minor &gt; 0),
  currency           CHAR(3) NOT NULL DEFAULT &#39;VND&#39;,
  status             TEXT NOT NULL CHECK (status IN (
                       &#39;HELD&#39;, &#39;CONFIRMED&#39;, &#39;EXPIRED&#39;, &#39;CANCELLED&#39;,
                       &#39;COMPENSATING_REFUND&#39;, &#39;REFUNDED&#39;, &#39;MANUAL_REVIEW&#39;
                     )),
  ui_expires_at      TIMESTAMPTZ NOT NULL,
  db_expires_at      TIMESTAMPTZ NOT NULL,
  payment_attempt_id TEXT UNIQUE, <span class="tok-comment">-- lần thanh toán thắng cuộc; theo dõi nhiều lần thử của cùng saga ở bảng payment_attempts</span>
  version            INTEGER NOT NULL DEFAULT 1,
  resolution_note    TEXT,
  created_at         TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at         TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (db_expires_at &gt;= ui_expires_at)
);

<span class="tok-comment">-- Tuyến phòng thủ cuối: mỗi ghế chỉ có tối đa 1 saga đang HELD hoặc CONFIRMED</span>
CREATE UNIQUE INDEX uq_booking_saga_active_seat
  ON booking_sagas (event_id, seat_code)
  WHERE status IN (&#39;HELD&#39;, &#39;CONFIRMED&#39;);

<span class="tok-comment">-- Chỉ mục bán phần cho Expiry Sweeper (chỉ đánh chỉ mục những dòng đang HELD)</span>
CREATE INDEX idx_booking_sagas_expiring
  ON booking_sagas (db_expires_at)
  WHERE status = &#39;HELD&#39;;

CREATE TABLE outbox_events (
  id              BIGSERIAL PRIMARY KEY,
  event_type      TEXT NOT NULL,              <span class="tok-comment">-- &#39;TICKET_ISSUED&#39; | &#39;AUTO_REFUND&#39;</span>
  idempotency_key TEXT NOT NULL UNIQUE,       <span class="tok-comment">-- vd: &#39;refund:att_huy&#39;</span>
  saga_id         UUID NOT NULL REFERENCES booking_sagas(saga_id),
  payload_json    JSONB NOT NULL,
  status          TEXT NOT NULL CHECK (status IN (&#39;PENDING&#39;, &#39;DONE&#39;, &#39;DEAD_LETTER&#39;)),
  attempts        INTEGER NOT NULL DEFAULT 0,
  next_retry_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_error      TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);</code></pre>

<p>Hãy để ý cột <code>idempotency_key TEXT NOT NULL UNIQUE</code> trên bảng <code>outbox_events</code>. Dù mã nghiệp vụ phía trên có lỗi thử lại khiến hàm đẩy job hoàn tiền chạy hai lần cho cùng một <code>payment_attempt_id</code>, PostgreSQL vẫn chặn đứng bản sao ngay ở tầng lưu trữ. Ngoài ra, chỉ mục <code>idx_booking_sagas_expiring</code> là <strong>partial index (chỉ mục bán phần)</strong> với điều kiện <code>WHERE status = &#39;HELD&#39;</code>: dù bảng <code>booking_sagas</code> phình lên 50 triệu dòng lịch sử sau ba năm, chỉ mục cho Sweeper vẫn chỉ chứa vài nghìn dòng đang giữ chỗ ở thời điểm hiện tại nên quét cực nhanh.</p>

<h3>4. Đường ống hoàn tiền tự động: Outbox bền bỉ, Idempotency Key xác định và leo thang Dead-Letter</h3>
<p>Một lỗi rất hay gặp của người mới làm payment là gọi thẳng <code>await stripe.refunds.create(...)</code> ngay bên trong route nhận webhook khi phát hiện thanh toán trễ. Hãy hình dung ba thứ vỡ ngay lập tức nếu làm vậy:</p>
<ul>
  <li><strong>Timeout webhook và bão thử lại:</strong> Cổng thanh toán chờ endpoint của bạn trả HTTP 200 trong vài giây. Nếu API hoàn tiền chậm 8 giây hoặc trả lỗi 503, route webhook hết giờ, cổng gửi lại webhook liên tục và làm nghẽn cả cụm Express.</li>
  <li><strong>Chết tiến trình giữa lúc đã thu và lúc hoàn tiền:</strong> Nhớ sự cố thật của <code>cuongthai.com</code> khi container backend bị kill đột ngột (<code>Exited 137</code>) lúc deploy đua nhau, ngày 06/07/2026 (hoặc nói chung bất kỳ tình huống chết tiến trình đột ngột nào như OOM kill). Nếu container chết ngay sau khi trả 200 cho webhook nhưng lời gọi hoàn tiền trực tiếp chưa kịp xong, tiền của khách biến mất mà CSDL không có dòng nào ghi nhận phải hoàn lại.</li>
  <li><strong>Hoàn tiền hai lần khi retry:</strong> Gọi API hoàn tiền mà không gửi <code>Idempotency-Key</code> (khoá chống lặp) xác định như <code>refund:&lt;payment_attempt_id&gt;</code> nghĩa là một lần rớt mạng lúc trả response sẽ khiến lần retry gửi đi một lệnh hoàn tiền <em>thứ hai</em>.</li>
</ul>
<p>Kiến trúc chuẩn sản xuất kết hợp <a href="/courses/system-design/learn?lessonSlug=sysd-8-1-so-cai">Bài 8.1</a> (sổ cái bút toán kép), <a href="/courses/system-design/learn?lessonSlug=sysd-8-3-nhat-quan">Bài 8.3</a> (idempotency đầu-cuối) và mẫu Transactional Outbox (hộp thư đi chung giao dịch):</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1 · Commit ACID</span><span class="lz-t">Nhận &amp; ghi cục bộ</span><span class="lz-d">Trong 1 transaction DB: chuyển saga sang <code>COMPENSATING_REFUND</code>, ghi có vào <code>liability:refund_clearing</code>, chèn <code>AUTO_REFUND</code> vào <code>outbox_events</code> với khoá <code>refund:&lt;attempt_id&gt;</code>. Trả HTTP 200 cho webhook ngay lập tức.</span></div>
<div class="lz-step"><span class="lz-k">2 · Nhận việc</span><span class="lz-t">Quét SKIP LOCKED</span><span class="lz-d">Refund Worker lấy các dòng đến hạn bằng <code>FOR UPDATE SKIP LOCKED</code> (Bài 9.2) để nhiều worker chạy song song không bao giờ bốc trùng một lệnh hoàn tiền.</span></div>
<div class="lz-step"><span class="lz-k">3 · Gọi cổng</span><span class="lz-t">Khoá xác định</span><span class="lz-d">Gọi API hoàn tiền của cổng kèm header <code>Idempotency-Key: refund:&lt;attempt_id&gt;</code>. Trong thời hạn giữ khoá của cổng (Stripe khoảng 24 giờ), gọi lại với đúng khoá đó cổng sẽ phát lại đúng mã hoàn tiền cũ; nếu cổng ngừng hoạt động quá thời hạn này, trước khi retry phải tra cổng xem refund của <code>attempt_id</code> đã tồn tại chưa.</span></div>
<div class="lz-step"><span class="lz-k">4 · Phân loại lỗi</span><span class="lz-t">Thử lại vs Dead-Letter</span><span class="lz-d"><strong>2xx:</strong> chốt <code>REFUNDED</code> và tất toán <code>liability:refund_clearing</code>. <strong>429/5xx/timeout:</strong> lùi dần theo hàm mũ + nhiễu ngẫu nhiên (jitter). <strong>4xx vĩnh viễn (vd <code>CARD_CLOSED</code>):</strong> đẩy sang <code>DEAD_LETTER</code> + <code>MANUAL_REVIEW</code> + báo trực sự cố P1.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — thử lại vô hạn với lỗi hoàn tiền vĩnh viễn hoặc sinh UUID ngẫu nhiên mới ở mỗi lần retry.</strong> Hai lỗi kinh điển này đủ sức phá nát cả đường ống bù trừ. Thứ nhất, sinh <code>Idempotency-Key: crypto.randomUUID()</code> bên trong vòng lặp retry sẽ vô hiệu hoá hoàn toàn tính luỹ đẳng: lần 1 ngân hàng đã hoàn tiền nhưng rớt mạng lúc trả về, lần 2 mang UUID mới sẽ hoàn tiền thêm một lần nữa. Khoá phải được tính xác định từ mã lần thanh toán (<code>refund:&lt;attempt_id&gt;</code>) và lưu cố định trong <code>outbox_events</code> trước lần gọi đầu tiên. Lưu ý thêm rằng idempotency key trên cổng chỉ giữ có thời hạn (Stripe khoảng 24 giờ, sau đó khoá bị dọn và retry mù có thể hoàn tiền lần hai): nếu cổng ngừng hoạt động quá thời hạn giữ khoá, trước khi retry phải tra cổng xem refund của <code>attempt_id</code> đã tồn tại chưa — đây cũng là lý do cần cả <code>UNIQUE</code> ở outbox lẫn bước tra cứu trạng thái. Thứ hai, gặp lỗi không thể tự khỏi như <code>CARD_CLOSED</code> (thẻ đã khoá) hay <code>REFUND_WINDOW_EXPIRED</code> (quá hạn hoàn tiền của cổng) mà cứ retry mỗi 5 giây sẽ đốt hết hạn mức gọi API của cổng và làm tắc sạch worker; phải phân loại rõ để đẩy ngay sang <code>DEAD_LETTER</code> + <code>MANUAL_REVIEW</code> cho kế toán chuyển khoản tay.</p></div>

<p>Hãy chạy trọn vẹn Mini-Saga này trên <code>node:sqlite</code> thật trong <code>chay/sysd-9-4-thanh-toan-giu-cho/02-mini-saga-va-thanh-toan-tre-sqlite.mjs</code>. Quan sát cách hàm nhận webhook kiểm tra Grace Window, thử tái chiếm nguyên tử khi chính sách cho phép, và hạ cánh an toàn vào sổ cái <code>liability:refund_clearing</code> + bảng Outbox khi ghế đã về tay người B:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích đoạn 1 từ chay/sysd-9-4-thanh-toan-giu-cho/02-mini-saga-va-thanh-toan-tre-sqlite.mjs</span>
<span class="tok-comment">// Bên trong inTx() (BEGIN IMMEDIATE): quyết định Xác nhận, Grace, Tái chiếm hay Hoàn tiền bù trừ</span>
if (saga.status === &#39;HELD&#39; &amp;&amp; nowSec &lt;= saga.db_expires_at) {
  const tag = nowSec &gt; saga.ui_expires_at ? &#39;CONFIRMED_IN_GRACE_WINDOW&#39; : &#39;CONFIRMED_ON_TIME&#39;;
  <span class="tok-comment">// chốt saga CONFIRMED, ghế SOLD, ghi bút toán doanh thu, đẩy TICKET_ISSUED vào outbox</span>
  return { http: 200, action: tag, sagaId: saga.saga_id, seat: saga.seat_code };
}

const isExpiredHold = saga.status === &#39;EXPIRED&#39; || (saga.status === &#39;HELD&#39; &amp;&amp; nowSec &gt; saga.db_expires_at);
if (isExpiredHold &amp;&amp; policy === &#39;REACQUIRE_IF_FREE&#39;) {
  <span class="tok-comment">// Điều kiện cốt lõi là status = &#39;AVAILABLE&#39;; OR active_saga_id = ? phủ khoảng trễ khi sweeper chưa kịp nhả ghế của chính saga này</span>
  const reacquire = db.prepare(
    &#96;UPDATE seats SET status = &#39;SOLD&#39;, active_saga_id = ?, owner_user = ?
     WHERE seat_code = ? AND (status = &#39;AVAILABLE&#39; OR active_saga_id = ?)&#96;
  ).run(saga.saga_id, saga.user_id, saga.seat_code, saga.saga_id);
  if (reacquire.changes === 1) {
    <span class="tok-comment">// cứu đơn nguyên tử mà không đụng tới người B</span>
    return { http: 200, action: &#39;LATE_PAY_REACQUIRED&#39;, sagaId: saga.saga_id, seat: saga.seat_code };
  }
}

<span class="tok-comment">// Ghế đã có chủ, ALWAYS_REFUND, giao dịch thứ 2 trên saga đã CONFIRMED, hoặc saga CANCELLED/REFUNDED -&gt; xếp lệnh refund:&lt;attemptId&gt;</span>
postBalancedEntry(&#96;latepay:&#36;{attemptId}&#96;, &#39;asset:gateway_receivable&#39;, &#39;liability:refund_clearing&#39;, saga.amount_vnd);
db.prepare(
  &#96;INSERT INTO outbox_events(event_type, idempotency_key, saga_id, payload_json, status)
   VALUES (&#39;AUTO_REFUND&#39;, ?, ?, ?, &#39;PENDING&#39;)&#96;
).run(&#96;refund:&#36;{attemptId}&#96;, saga.saga_id, JSON.stringify({ attemptId, user: saga.user_id, amountVnd: saga.amount_vnd }));</code></pre>

<p>Và đây là cách Refund Worker xử lý bảng <code>outbox_events</code>, tách bạch lỗi tạm thời <code>503</code> (giữ nguyên khoá xác định để thử lại) với lỗi vĩnh viễn <code>CARD_CLOSED_PERMANENT</code> (đẩy <code>DEAD_LETTER</code> + báo động P1):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích đoạn 2 từ chay/sysd-9-4-thanh-toan-giu-cho/02-mini-saga-va-thanh-toan-tre-sqlite.mjs</span>
if (res.ok) {
  db.prepare(&#96;UPDATE outbox_events SET status = &#39;DONE&#39;, attempts = attempts + 1 WHERE id = ?&#96;).run(job.id);
  db.prepare(&#96;UPDATE booking_sagas SET status = &#39;REFUNDED&#39;, resolution_note = ? WHERE saga_id = ?&#96;)
    .run(&#96;AUTO_REFUNDED:&#36;{res.refundRef}&#96;, job.saga_id);
  postBalancedEntry(&#96;refund:&#36;{p.attemptId}&#96;, &#39;liability:refund_clearing&#39;, &#39;asset:gateway_receivable&#39;, p.amountVnd);
} else if (res.retryable) {
  db.prepare(&#96;UPDATE outbox_events SET attempts = attempts + 1, last_error = ? WHERE id = ?&#96;).run(res.error, job.id);
} else {
  db.prepare(&#96;UPDATE outbox_events SET status = &#39;DEAD_LETTER&#39;, attempts = attempts + 1, last_error = ? WHERE id = ?&#96;)
    .run(res.error, job.id);
  db.prepare(&#96;UPDATE booking_sagas SET status = &#39;MANUAL_REVIEW&#39;, resolution_note = ? WHERE saga_id = ?&#96;)
    .run(&#96;P1_ALERT:&#36;{res.error}&#96;, job.saga_id);
}</code></pre>

<p>Output chạy thật của Demo 2 trên máy soạn (macOS arm64, Node v26.8.1):</p>
<div class="out">=== DEMO MINI-SAGA: UI_TTL=480s | GRACE=60s | DB_TTL=540s | POLICY=REACQUIRE_IF_FREE ===

[1] Happy Path (t=270s): CONFIRMED_ON_TIME | seat=VIP-B07
[2] Grace Window (t=500s &gt; UI 480s): CONFIRMED_IN_GRACE_WINDOW | seat=VIP-B08
[3] Het han + ghe CON TRONG: sweeper=[SG-03(VIP-B10)] -&gt; webhook t=585s: LATE_PAY_REACQUIRED
[4] Het han + ghe DA BAN cho mai: sweeper=[SG-04(VIP-B09)]
    -&gt; mai: CONFIRMED_ON_TIME | huy (tre): COMPENSATING_REFUND_QUEUED (key=refund:att_huy)
[5] Idempotency &amp; An toan: webhook trung=IGNORED_DUPLICATE_WEBHOOK | sweeper sau confirm=[]
[6] Refund Worker Tick 1: SG-04 -&gt; RETRY (GATEWAY_503_TEMPORARY, giu nguyen key refund:att_huy) | SG-06 -&gt; MANUAL_REVIEW + P1_ALERT (CARD_CLOSED_PERMANENT)
    Refund Worker Tick 2: SG-04 -&gt; REFUNDED (RF_ATT_HUY)

=== KIEM TOAN TOAN HE THONG ===
- Ghe VIP-B07: SOLD      | owner=nam | saga=SG-01
- Ghe VIP-B08: SOLD      | owner=linh | saga=SG-02
- Ghe VIP-B09: SOLD      | owner=mai | saga=SG-05
- Ghe VIP-B10: SOLD      | owner=khanh | saga=SG-03

Trang thai cac Saga:
- SG-01 (nam   / VIP-B07): CONFIRMED           | CONFIRMED_ON_TIME
- SG-02 (linh  / VIP-B08): CONFIRMED           | CONFIRMED_IN_GRACE_WINDOW
- SG-03 (khanh / VIP-B10): CONFIRMED           | LATE_PAY_REACQUIRED
- SG-04 (huy   / VIP-B09): REFUNDED            | AUTO_REFUNDED:RF_ATT_HUY
- SG-05 (mai   / VIP-B09): CONFIRMED           | CONFIRMED_ON_TIME
- SG-06 (tuan  / VIP-B07): MANUAL_REVIEW       | P1_ALERT:CARD_CLOSED_PERMANENT

Kiem tra bat bien: Double-booking = 0 | DEBIT = 14,000,000 | CREDIT = 14,000,000 | Drift = 0
So du liability:refund_clearing = 2,000,000 VND | Tong don cho xu ly/MANUAL_REVIEW = 2,000,000 VND | Tong lenh Refund Outbox = 2
TAT CA BAT BIEN KHOP 100%: true</div>

<p>Hãy đọc kỹ phần kiểm toán ở cuối — đó là thứ giúp đội kế toán và trực sự cố ngủ ngon. <code>Double-booking = 0</code>. <code>DEBIT = 14,000,000 | CREDIT = 14,000,000 | Drift = 0</code> (không lệch một đồng). Và nhìn xem vì sao <code>liability:refund_clearing</code> còn đúng <code>2,000,000 VND</code>: đơn <code>SG-04</code> của <code>huy</code> đã hoàn thành công ở Tick 2 nên nợ chờ hoàn về 0, chỉ còn đúng đơn <code>SG-06</code> của <code>tuan</code> (thẻ đã đóng) đang nằm minh bạch ở <code>MANUAL_REVIEW</code> chờ kế toán chuyển khoản bổ sung. Không có bất kỳ đồng tiền mồ côi nào.</p>

<h3>5. Áp thẳng Mini-Saga vào LabFlow: đặt phòng lab, đặt cọc thiết bị AIoT và hết hạn giảng viên duyệt</h3>
<p>Trong dự án xuyên suốt <strong>LabFlow</strong> (dùng cho đồ án SWP391 và chốt ở <a href="/courses/system-design/learn?lessonSlug=sysd-13-2-kien-truc">Chương 13</a>), nhiều bạn sẽ thắc mắc: "LabFlow là hệ thống trường đại học, có phải sàn vé concert đâu mà cần Saga có hết hạn và bù trừ?" Hãy nhìn hai luồng nghiệp vụ rất thật ngay trong LabFlow:</p>
<ol>
  <li><strong>Mượn thiết bị AIoT đắt tiền (máy hiện sóng <code>OSC-04</code>, bộ kit cảm biến ESP32) có đặt cọc:</strong> Sinh viên giữ máy <code>OSC-04</code> khung giờ nửa mở <code>[09:00, 11:00)</code> (được bảo vệ bằng <code>EXCLUDE USING gist</code> từ <a href="/courses/system-design/learn?lessonSlug=sysd-9-2-chong-trung">Bài 9.2</a>), có <code>PAY_HOLD_MIN = 10</code> phút để nộp cọc <code>500.000 VND</code> từ ví LabFlow hoặc cổng thanh toán, rồi được hoàn cọc tự động khi kỹ thuật viên xác nhận trả máy nguyên vẹn. Nếu sinh viên đóng cọc trễ <em>sau khi</em> nhóm khác đã đặt mất khung giờ chồng lấn như <code>[13:30, 15:30)</code>, ràng buộc chống chồng giờ sẽ từ chối và Mini-Saga tự động hoàn cọc ngay về ví sinh viên.</li>
  <li><strong>Đặt phòng lab đặc thù (<code>LAB-AIOT-302</code>) cần giảng viên duyệt:</strong> Lúc này Saga có <strong>hai đồng hồ hết hạn riêng biệt</strong>. Đầu tiên là hạn <strong>đóng cọc ngắn</strong> (10 phút) để sinh viên không giữ phòng rồi bỏ dở. Sau khi đã thu cọc vào tài khoản ký quỹ (<code>liability:deposit_escrow</code>), đơn bước vào trạng thái <code>PENDING_APPROVAL</code> (chờ duyệt) với hạn duyệt dài hơn (ví dụ <code>APPROVAL_TTL_MIN = 120</code> phút, hoặc trước giờ học 24 giờ). Nếu giảng viên <em>từ chối</em> (vd phòng đang bảo trì điều hoà) <strong>hoặc quên bấm duyệt quá hạn</strong>, Saga lập tức chạy đồng thời hai hành động bù trừ: (a) nhả khung giờ phòng để nhóm khác đặt được ngay, và (b) hoàn toàn bộ tiền cọc từ <code>liability:deposit_escrow</code> về ví sinh viên.</li>
</ol>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1 · Giữ khung giờ</span><span class="lz-t"><code>HELD</code> (hạn 10p)</span><span class="lz-d">Khoảng nửa mở <code>[start, end)</code> được bảo vệ bởi ràng buộc chống chồng giờ GiST. Không đóng cọc kịp sẽ tự hết hạn.</span></div>
<div class="lz-step"><span class="lz-k">2 · Nộp cọc</span><span class="lz-t">Ghi ký quỹ escrow</span><span class="lz-d">Trừ ví sinh viên / cổng → ghi có vào <code>liability:deposit_escrow</code>. Đóng cọc trễ đụng lịch nhóm khác → hoàn cọc tự động ngay.</span></div>
<div class="lz-step"><span class="lz-k">3 · Rẽ nhánh</span><span class="lz-t">Tự động vs Duyệt</span><span class="lz-d">Mượn thiết bị thường chốt thẳng <code>CONFIRMED</code>. Phòng lab vào <code>PENDING_APPROVAL</code> kèm hạn riêng <code>approval_expires_at</code>.</span></div>
<div class="lz-step"><span class="lz-k">4 · Bù trừ</span><span class="lz-t">Từ chối / Quá hạn</span><span class="lz-d">Giảng viên từ chối HOẶC bộ quét hết hạn duyệt kích hoạt → nhả lịch phòng ngay + hoàn tiền cọc từ escrow về ví sinh viên.</span></div>
<div class="lz-step"><span class="lz-k">5 · Trả đồ</span><span class="lz-t"><code>COMPLETED</code></span><span class="lz-d">Trả thiết bị nguyên vẹn → giải phóng cọc về ví (hoặc khấu trừ phí hư hại bằng bút toán kép minh bạch).</span></div>
</div>

<div class="note-ct"><p><strong>Liên hệ thực tế với <code>cuongthai.com</code> (CT Work):</strong> Chính cơ chế "thuê có hạn + bộ quét thu hồi" này đang chạy thật trong CT Work trên <code>cuongthai.com</code>: agent AI nhận việc bằng một <em>lease</em> (thuê việc có hạn kèm heartbeat), và một bộ quét chạy mỗi <strong>60 giây</strong> — nếu lease hết hạn mà không thấy heartbeat, bộ quét tự động gắn cờ <code>Blocked</code> và báo người phụ trách thay vì để công việc treo chết vĩnh viễn. Dù là lease việc AI, giữ ghế concert hay chờ giảng viên duyệt trong LabFlow, quy tắc vàng vẫn là một: <em>mọi trạng thái trung gian đang chờ đều phải có hạn chót và đường thoát tự động</em>.</p></div>

<p>Hãy chạy Demo 3 (<code>chay/sysd-9-4-thanh-toan-giu-cho/03-labflow-dat-phong-va-muon-thiet-bi-saga.mjs</code>) trên <code>node:sqlite</code> (dùng trigger SQLite mô phỏng ràng buộc loại trừ khoảng nửa mở <code>[start_min, end_min)</code> trên cả ba trạng thái đang chiếm lịch <code>HELD</code>, <code>PENDING_APPROVAL</code> và <code>CONFIRMED</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/sysd-9-4-thanh-toan-giu-cho/03-labflow-dat-phong-va-muon-thiet-bi-saga.mjs</span>
<span class="tok-comment">// Đóng cọc trễ sau khi hết hạn: thử tái chiếm; nếu đụng khung giờ nhóm khác thì bù trừ hoàn cọc ngay</span>
try {
  db.prepare(
    &#96;UPDATE lab_bookings SET status = ?, approval_expires_at = ?, note = &#39;LATE_DEPOSIT_REACQUIRED&#39;
     WHERE booking_id = ?&#96;
  ).run(targetStatus, b.requires_approval ? nowMin + APPROVAL_TTL_MIN : null, bookingId);
  postLedger(&#96;dep:&#36;{bookingId}&#96;, &#96;wallet:&#36;{b.user_id}&#96;, &#39;liability:deposit_escrow&#39;, b.deposit_vnd);
} catch (e) {
  if (String(e.message).includes(&#39;OVERLAP_EXCLUSION_VIOLATION&#39;)) {
    db.prepare(&#96;UPDATE wallets SET balance_vnd = balance_vnd + ? WHERE user_id = ?&#96;).run(b.deposit_vnd, b.user_id);
    postLedger(&#96;late_dep:&#36;{bookingId}&#96;, &#96;wallet:&#36;{b.user_id}&#96;, &#39;liability:deposit_escrow&#39;, b.deposit_vnd);
    postLedger(&#96;late_ref:&#36;{bookingId}&#96;, &#39;liability:deposit_escrow&#39;, &#96;wallet:&#36;{b.user_id}&#96;, b.deposit_vnd);
    db.prepare(
      &#96;UPDATE lab_bookings SET status = &#39;COMPENSATED_REFUNDED&#39;, note = &#39;LATE_DEPOSIT_SLOT_TAKEN_AUTO_REFUND&#39;
       WHERE booking_id = ?&#96;
    ).run(bookingId);
  }
}</code></pre>

<p>Output chạy thật của Demo 3 trên máy soạn (macOS arm64, Node v26.8.1):</p>
<div class="out">=== DEMO LABFLOW SAGA: PAY_HOLD=10p | APPROVAL_TTL=120p | COC=500,000 VND ===

[Luong A] OSC-04 [09:00,11:00) nhom-A: pay=CONFIRMED -&gt; return=COMPLETED_DEPOSIT_RELEASED
[Luong B] Sweeper=[EXPIRED_HOLD:LF-02(OSC-04)]
          nhom-B [13:30,15:30): CONFIRMED | nhom-A dong coc tre: COMPENSATED_REFUNDED (slot da bi nhom khac dat)
[Luong C1] LAB-AIOT-302 nhom-C: pay=PENDING_APPROVAL -&gt; GV tu choi=REJECTED_AND_DEPOSIT_REFUNDED
           Sau khi nha phong, nhom-D dat lai cung khung gio: ok=true -&gt; pay=PENDING_APPROVAL
[Luong C2] Qua han duyet (+125p): sweeper=[APPROVAL_TIMEOUT_REFUNDED:LF-05(nhom-D +500000)]

=== KIEM TOAN LABFLOW ===
- Vi nhom-A: 1,500,000 VND
- Vi nhom-B: 1,000,000 VND
- Vi nhom-C: 1,500,000 VND
- Vi nhom-D: 1,500,000 VND

Kiem tra bat bien LabFlow: Cap chong cheo = 0 | DEBIT = 4,500,000 | CREDIT = 4,500,000 | Drift = 0
Escrow coc dang giu = 500,000 VND | Tong coc don active (PENDING_APPROVAL/CONFIRMED) = 500,000 VND
TAT CA BAT BIEN LABFLOW KHOP 100%: true</div>

<p>Hãy đối chiếu từng ví trong output: <code>nhom-A</code> ban đầu có <code>1.500.000 VND</code>, nộp cọc rồi trả máy <code>OSC-04</code> nguyên vẹn được hoàn đủ, sau đó đóng cọc trễ đụng lịch <code>nhom-B</code> cũng được hoàn cọc tự động → vẫn nguyên <code>1.500.000 VND</code>. <code>nhom-B</code> là nhóm duy nhất đang có đơn <code>CONFIRMED</code> (<code>OSC-04 [13:30, 15:30)</code>) → ví còn <code>1.000.000 VND</code> và tài khoản ký quỹ <code>liability:deposit_escrow</code> đang giữ đúng <code>500.000 VND</code>. Cả <code>nhom-C</code> (giảng viên từ chối) lẫn <code>nhom-D</code> (giảng viên quên duyệt quá 120 phút) đều nhận lại đủ <code>500.000 VND</code>, với <code>0</code> cặp lịch chồng chéo.</p>

<div class="callout warn"><p><strong>Kiến thức liên quan đào sâu (các khoá đang hoàn thiện):</strong> Lý thuyết Saga ở góc hệ phân tán (bất thường cô lập, khoá ngữ nghĩa, giao dịch bản lề) bạn sẽ học kỹ ở <a href="/courses/distributed-systems/learn?lessonSlug=dist-8-3-saga">Distributed Systems 8.3 — Saga</a> và <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-2-saga-thiet-ke">Software Architecture 9.2 — Thiết kế saga</a>; còn đối soát hoàn tiền theo từng cổng và điều phối job nền sẽ học kỹ ở <a href="/courses/online-payments/learn?lessonSlug=pay-12-3-doi-soat-hoan">Online Payments 12.3</a> và <a href="/courses/background-jobs/learn?lessonSlug=job-6-4-saga">Queues &amp; Background Jobs 6.4</a>. Nếu bạn đang học thêm Spring Boot hoặc NestJS, có thể đọc ngay hai bài đã có sẵn: <a href="/courses/spring-boot/learn?lessonSlug=sb-14-4-outbox">Spring Boot 14.4 — Mẫu transactional outbox</a> và <a href="/courses/nestjs/learn?lessonSlug=nst-12-3-dat-lich">NestJS 12.3 — Lõi đặt lịch không trùng và luồng duyệt</a>.</p></div>

<h3>6. Góc nhìn kẻ xấu &amp; Tình huống "Nếu… thì sao?"</h3>
<p>Đường ống bù trừ đẩy tiền thật <em>đi ra khỏi hệ thống</em>, nên đây là mục tiêu ưa thích của kẻ phá hoại và cũng là nơi phơi bày mọi lỗi hạ tầng tinh vi:</p>
<ul>
  <li><strong>Đòn 1 — Đốt phí giao dịch bằng cố tình thanh toán trễ:</strong> Kẻ xấu hoặc đối thủ dùng 500 tài khoản giữ ghế, đợi đúng 1 giây sau khi hết hạn DB để người khác mua ghế, rồi mới bấm thanh toán trên trang cổng vẫn còn mở. Mỗi ca ép hoàn tiền tự động đốt mất phí cổng không hoàn của sàn (<code>30.000 VND</code>/ca ở Demo 1 = đốt <code>15.000.000 VND</code> chỉ trong vài phút). <strong>Phòng thủ:</strong> giữ chặt Hạn cổng &le; Hạn UI &lt; Hạn DB, gọi API huỷ phiên thanh toán khi Sweeper chốt hết hạn, và gắn cờ/giới hạn tài khoản phát sinh nhiều ca <code>COMPENSATING_REFUND</code> lặp lại.</li>
  <li><strong>Đòn 2 — Bắn webhook giả để kích hoạt hoàn tiền tự động:</strong> Kẻ tấn công giả mạo webhook <code>payment.succeeded</code> cho một đơn đã <code>EXPIRED</code> với hy vọng Refund Worker tự chuyển tiền hoàn dù họ chưa từng trả đồng nào. <strong>Phòng thủ:</strong> luôn kiểm chữ ký HMAC trên raw body (<a href="/courses/api-design/learn?lessonSlug=api-10-4-nhan-webhook">API Design 10.6</a>), đối chiếu đúng số tiền + loại tiền, và chỉ xếp lệnh hoàn tiền dựa trên mã giao dịch thật (<code>provider_ref</code>) đã được cổng xác nhận.</li>
  <li><strong>Đòn 3 — Đua nút "Huỷ đơn" với Webhook về cùng mili-giây để ăn hoàn tiền 2 lần:</strong> Người dùng bấm "Huỷ" đúng lúc webhook thành công bay tới. Nếu hai luồng không khoá chung một dòng saga, cả hai cùng đẩy lệnh hoàn tiền. <strong>Phòng thủ:</strong> ràng buộc <code>UNIQUE(idempotency_key)</code> với khoá xác định <code>refund:&lt;attempt_id&gt;</code> trên <code>outbox_events</code> kết hợp khoá dòng saga khi chuyển trạng thái.</li>
</ul>
<p>Bây giờ thử năm tình huống <strong>"Nếu… thì sao?"</strong> rất hay gặp khi vận hành thật:</p>
<ul>
  <li><strong>Nếu container backend bị kill đột ngột (<code>Exited 137</code> — giống sự cố container backend bị kill đột ngột khi deploy đua nhau của <code>cuongthai.com</code> ngày 06/07/2026, hoặc ví dụ chung như OOM kill) đúng lúc đang nhận webhook trễ?</strong> Nếu chết <em>trước</em> khi <code>COMMIT</code>, CSDL tự rollback và API không kịp trả HTTP 200 — cổng thanh toán sẽ gửi lại webhook (và Active Poller của Bài 8.2 cũng quét bắt lại được). Nếu chết <em>sau</em> khi <code>COMMIT</code>, dòng <code>AUTO_REFUND</code> đã nằm an toàn trong <code>outbox_events</code>; khi container khởi động lại, Refund Worker tự động chạy tiếp.</li>
  <li><strong>Nếu API hoàn tiền của cổng chết 6 tiếng liền (hoặc API của chính mình chết 502 khoảng 7 phút như <code>cuongthai.com</code> ngày 18/08/2026)?</strong> Tuyệt đối không xoá job. Dùng chiến lược lùi dần theo hàm mũ có trần và nhiễu ngẫu nhiên (exponential backoff with jitter — theo bài <em>Timeouts, retries, and backoff with jitter</em>, Marc Brooker, AWS Builders&#39; Library 2019), theo dõi tuổi job chờ lâu nhất (<code>refund_backlog_age_sec</code>), và hiển thị trung thực cho khách ("Đã nhận thanh toán sau khi hết hạn giữ chỗ — đang hoàn tiền tự động"). Nếu sự cố kéo dài quá thời hạn giữ idempotency key của cổng (Stripe khoảng 24 giờ), trước khi retry phải tra cổng xem refund của <code>attempt_id</code> đã tồn tại chưa.</li>
  <li><strong>Nếu hai máy chủ app Node.js lệch đồng hồ nhau 4 giây?</strong> Nếu Máy A so <code>Date.now() &lt;= saga.db_expires_at</code> bằng đồng hồ JS của máy nó còn Máy B chạy Sweeper bằng <code>now()</code> của PostgreSQL, hai máy sẽ bất đồng ý kiến về việc ghế đã hết hạn hay chưa. <strong>Cách sửa:</strong> dùng duy nhất đồng hồ <code>now()</code> của PostgreSQL trong mọi điều kiện <code>WHERE</code> kiểm tra hết hạn — không bao giờ trộn đồng hồ máy app với mốc thời gian trong DB.</li>
  <li><strong>Nếu thẻ trả trước hoặc ví của khách đã đóng trước khi lệnh hoàn tiền chạy?</strong> Cổng trả về lỗi vĩnh viễn 4xx (<code>CARD_CLOSED</code>). Refund Worker đẩy job sang <code>DEAD_LETTER</code>, đánh dấu saga <code>MANUAL_REVIEW</code>, giữ số tiền hiện rõ trên <code>liability:refund_clearing</code> và bắn cảnh báo P1 để kế toán liên hệ khách chuyển khoản sang tài khoản khác.</li>
  <li><strong>Nếu cùng một saga nhận hai lần thanh toán thành công (mở hai tab, hoặc bấm "Thanh toán lại" sau khi 3DS treo), hoặc thanh toán báo về sau khi người dùng đã bấm huỷ?</strong> Cả hai ca đều không đi qua nhánh <code>HELD</code> hay tái chiếm <code>EXPIRED</code>. Mọi giao dịch thứ hai mang <code>attempt_id</code> mới trên saga đã <code>CONFIRMED</code> — hay giao dịch đến khi saga ở <code>REFUNDED</code> hoặc <code>CANCELLED</code> — đều đi thẳng <code>COMPENSATING_REFUND</code> (ghi có <code>liability:refund_clearing</code> và đẩy <code>AUTO_REFUND</code> vào outbox) theo khoá <code>refund:&lt;attempt_id&gt;</code> riêng của lần thanh toán đó, đồng thời giữ nguyên vé đã xác nhận ở lần thanh toán đầu.</li>
</ul>

<h3>7. Ở công ty làm thế nào?</h3>
<p>Khi đi thực tập OJT hoặc làm backend tại công ty, bạn sẽ phải bảo vệ hai quyết định rõ ràng trong tài liệu thiết kế (design doc) trước khi code: chọn <strong>Orchestration (điều phối tập trung) hay Choreography (vũ đạo phát sự kiện tự do)</strong>, và chọn bộ chỉ số cảnh báo để không bao giờ để saga "treo chết im lặng".</p>

<table>
  <thead>
    <tr>
      <th>Tiêu chí</th>
      <th>Orchestration (Mini-Saga trong dịch vụ Booking)</th>
      <th>Choreography (Thuần Pub/Sub giữa nhiều dịch vụ)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Ai nhìn thấy toàn bộ luồng?</strong></td>
      <td>Một bảng máy trạng thái rõ ràng (<code>booking_sagas</code>) — người mới đọc 2 phút là hiểu.</td>
      <td>Rải rác ở 4–5 consumer; rất khó truy vết khi một đơn bị treo giữa chừng.</td>
    </tr>
    <tr>
      <td><strong>Xử lý hết hạn &amp; bù trừ</strong></td>
      <td>Gọn gàng: một bộ quét kiểm <code>db_expires_at</code> / <code>approval_expires_at</code> và kích hoạt bù trừ.</td>
      <td>Phức tạp: phải dựng thêm dịch vụ hẹn giờ và khớp sự kiện chéo nhiều topic.</td>
    </tr>
    <tr>
      <td><strong>Độ gắn kết &amp; mở rộng</strong></td>
      <td>Orchestrator gọi qua interface Kho chỗ + Payment Adapter; mở rộng ngang bằng worker không trạng thái + khoá DB.</td>
      <td>Gắn kết lỏng; rất mạnh khi nhiều đội độc lập cùng nghe một sự kiện đã chốt như <code>ticket.confirmed</code>.</td>
    </tr>
    <tr>
      <td><strong>Điểm ngọt ngoài thực tế</strong></td>
      <td><strong>Lựa chọn mặc định</strong> cho <code>Giữ chỗ → Thanh toán → Xác nhận → Hoàn tiền</code> (gồm cả LabFlow và thương mại điện tử).</td>
      <td>Dùng <em>sau khi</em> Saga lõi đã commit xong (phát <code>TICKET_ISSUED</code> sang email, phân tích dữ liệu, CRM).</td>
    </tr>
  </tbody>
</table>

<p>Ở mức mã nguồn, cả Node.js (Express + Prisma) lẫn Spring Boot đều tuân theo đúng một khuôn: gói chuyển trạng thái + bút toán sổ cái + dòng Outbox trong một giao dịch DB cục bộ, còn lời gọi HTTP ra cổng thanh toán/hoàn tiền đặt tách hẳn ra ngoài giao dịch (đoạn mã minh hoạ bên dưới không chạy trong bài — cần cụm PostgreSQL + Prisma/Spring; hành vi ACID tương đương đã chạy thật ở Demo 2 và Demo 3):</p>

<pre><code class="language-typescript"><span class="tok-comment">// Minh hoạ Express + Prisma ($transaction) — không chạy ở đây; xem Demo 2 cho bản SQLite chạy thật</span>
await prisma.$transaction(async (tx) =&gt; {
  <span class="tok-comment">// 1. So sánh hết hạn bằng chính đồng hồ now() của PostgreSQL, không dùng Date.now() của Node.js</span>
  const confirmed = await tx.$executeRaw&#96;
    UPDATE booking_sagas
    SET status = &#39;CONFIRMED&#39;, updated_at = now()
    WHERE payment_attempt_id = &#36;{attemptId}
      AND status = &#39;HELD&#39;
      AND db_expires_at &gt;= now()
  &#96;;
  if (confirmed === 1) {
    await tx.outboxEvent.create({ data: { eventType: &#39;TICKET_ISSUED&#39;, idempotencyKey: &#96;ticket:&#36;{sagaId}&#96;, sagaId, payloadJson: ... } });
    return;
  }
  <span class="tok-comment">// 2. Giữ chỗ đã hết hạn -&gt; ghi nợ chờ hoàn + đẩy AUTO_REFUND trong CÙNG lệnh COMMIT</span>
  await tx.outboxEvent.create({ data: { eventType: &#39;AUTO_REFUND&#39;, idempotencyKey: &#96;refund:&#36;{attemptId}&#96;, sagaId, payloadJson: ... } });
});
<span class="tok-comment">// Bên Spring Boot: cùng nguyên tắc là một method @Transactional ghi JPA entity + OutboxRepository,</span>
<span class="tok-comment">// còn một worker @Scheduled / Kafka / RabbitMQ riêng mới thực hiện lời gọi HTTP hoàn tiền ra ngoài.</span></code></pre>

<p>Cuối cùng, trước ngày golive luôn gắn bốn cảnh báo bắt buộc lên bảng theo dõi:</p>
<ul>
  <li><code>late_payment_rate_pct</code>: báo động nếu &gt; 0,5% lượt giữ chỗ rơi vào thanh toán trễ (thường là dấu hiệu Hạn cổng bị lệch pha so với Hạn DB).</li>
  <li><code>refund_outbox_oldest_pending_sec</code>: báo động nếu có dòng <code>AUTO_REFUND</code> nằm <code>PENDING</code> lâu hơn 5 phút (cổng hoàn tiền đang hỏng hoặc thiếu Refund Worker).</li>
  <li><code>manual_review_open_count</code>: báo trực sự cố / kế toán ngay khi có saga rơi vào <code>MANUAL_REVIEW</code> (lỗi vĩnh viễn như thẻ đã khoá).</li>
  <li><code>clearing_ledger_drift</code>: chạy đối soát hằng ngày (<a href="/courses/system-design/learn?lessonSlug=sysd-8-3-nhat-quan">Bài 8.3</a>) xác nhận số dư <code>liability:refund_clearing</code> khớp đúng tổng các đơn đang ở <code>COMPENSATING_REFUND</code> + <code>MANUAL_REVIEW</code>.</li>
</ul>

<h3>8. Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>Intern / Fresher — "Tại sao không bọc luôn bước giữ ghế và gọi cổng thanh toán VNPay/Stripe trong cùng một <code>BEGIN ... COMMIT</code> của PostgreSQL?"</strong>
    <br><em>Trả lời mẫu:</em> Lời gọi thanh toán kéo dài hàng chục giây tới vài phút (chờ khách nhập OTP 3DS), giữ transaction CSDL mở suốt thời gian đó sẽ làm cạn sạch connection pool (Định luật Little), bị proxy biên cắt kết nối (như Cloudflare cắt sau ~100–125 giây bằng HTTP 524), và ngân hàng không hỗ trợ giao dịch 2PC rollback chung với DB của mình. Thay vào đó, ta dùng transaction ngắn để tạo bản ghi <code>HELD</code> có hạn, để thanh toán chạy bất đồng bộ, rồi xác nhận qua webhook hoặc bộ quét trạng thái.
    <br><em>Câu hỏi đào sâu "vì sao":</em> "Vậy nếu bước xác nhận thất bại thì hoàn tác tiền thế nào?" → Giải thích hành động bù trừ (hoàn tiền tự động qua Outbox), không phải DB rollback.
    <br><em>Lỗi hay gặp:</em> Trả lời "Cứ tăng timeout transaction và tăng pool lên 1.000 kết nối".</li>
  <li><strong>1–2 năm — "Mô tả chuyện gì xảy ra nếu webhook thanh toán thành công về trễ 30 giây sau khi giữ chỗ đã hết hạn?"</strong>
    <br><em>Trả lời mẫu:</em> Trước hết, tách hạn hiển thị UI (vd 8 phút) nhỏ hơn hạn thật trong DB (9 phút) để các ca sát biên trong Server-Side Grace Window 60 giây vẫn xác nhận êm đẹp. Thứ hai, nếu đã quá hạn DB thật sự, đi theo chính sách nghiệp vụ: hoặc thử tái chiếm nguyên tử (<code>WHERE status = &#39;AVAILABLE&#39;</code>, kèm <code>OR active_saga_id = saga_id</code> nếu Sweeper chưa kịp nhả ghế của chính saga đó) nếu ghế chưa ai mua để tiết kiệm phí cổng, hoặc hoàn tiền ngay. Thứ ba, nếu người B đã mua mất ghế, tuyệt đối không ghi đè người B — chuyển saga của người A sang <code>COMPENSATING_REFUND</code>, ghi có vào <code>liability:refund_clearing</code> và chèn dòng <code>AUTO_REFUND</code> kèm khoá xác định <code>refund:&lt;attempt_id&gt;</code> trong cùng một transaction ACID.
    <br><em>Câu hỏi đào sâu "vì sao":</em> "Sao không gọi luôn API hoàn tiền ngay trong hàm nhận webhook?" → Chỉ ra rủi ro timeout webhook, sập container mất dấu hoàn tiền và bão retry từ cổng.
    <br><em>Lỗi hay gặp:</em> Xoá dòng đơn hết hạn hoặc thu hồi vé đã xác nhận của người B.</li>
  <li><strong>3+ năm — "Làm sao bảo đảm hoàn tiền bù trừ không bao giờ bắn hai lần, mà cũng không bao giờ bị mất âm thầm?"</strong>
    <br><em>Trả lời mẫu:</em> Phối hợp bốn chốt: (1) Transactional Outbox ghi chung commit với chuyển trạng thái saga để sập tiến trình không làm mất lệnh hoàn; (2) <code>UNIQUE(idempotency_key)</code> dùng khoá xác định <code>refund:&lt;attempt_id&gt;</code> ở cả bảng outbox lẫn header <code>Idempotency-Key</code> gửi sang cổng (kèm bước tra cứu trạng thái refund trên cổng trước khi retry nếu sự cố kéo dài quá thời hạn giữ khoá ~24 giờ như Stripe); (3) Refund Worker dùng <code>FOR UPDATE SKIP LOCKED</code> cùng exponential backoff có trần + jitter cho lỗi 5xx/timeout; (4) phân loại lỗi chặt để đẩy lỗi 4xx vĩnh viễn (<code>CARD_CLOSED</code>) sang <code>DEAD_LETTER</code> + <code>MANUAL_REVIEW</code> và đối soát <code>liability:refund_clearing</code> hằng ngày.
    <br><em>Câu hỏi đào sâu "vì sao":</em> "Nếu Sweeper và Webhook chạy trên hai máy chủ lệch đồng hồ 5 giây thì sao?" → Mọi phép so sánh hết hạn phải dùng chung duy nhất đồng hồ <code>now()</code> của PostgreSQL trong câu lệnh SQL.
    <br><em>Lỗi hay gặp:</em> Đẩy job hoàn tiền sang Redis/BullMQ sau khi DB commit (lỗi dual-write) hoặc sinh UUID mới ở mỗi lần retry.</li>
  <li><strong>Senior / Staff — "Khi nào Mini-Saga trong monolith không còn đủ, và bạn sẽ tiến hoá nó ra sao cho bài toán đặt nhiều chặng (vé máy bay + khách sạn + xe, hoặc LabFlow đa trường tách dịch vụ)?"</strong>
    <br><em>Trả lời mẫu:</em> Giữ Mini-Saga trên một DB chừng nào kho chỗ, trạng thái saga và sổ cái còn nằm chung một cơ sở dữ liệu giao dịch — vì bạn có sẵn ACID outbox và chỉ mục duy nhất bán phần miễn phí. Khi các bước bắt buộc nằm trên các CSDL dịch vụ tách rời thật sự (hãng bay GDS + đối tác khách sạn + dịch vụ thanh toán), nâng bộ điều phối lên workflow engine bền bỉ (như Temporal hoặc dịch vụ Saga Orchestrator riêng) có nhật ký thực thi Saga (Saga Execution Log), khoá ngữ nghĩa (<code>PENDING_CONFIRMATION</code>), phân định rõ giao dịch bản lề (pivot transaction — bước trước bản lề có thể bù trừ ngược, bước sau bản lề chỉ thử lại tiến tới) và cô lập theo tenant.
    <br><em>Câu hỏi đào sâu "vì sao":</em> "Trong luồng Hold → Pay → Confirm, bước nào là pivot transaction?" → Ngay khi chốt ghế <code>CONFIRMED</code> sau lúc đã thu tiền; các bước sau đó như xuất PDF mã QR và gửi email là hậu bản lề (retry tới khi xong, không huỷ vé).
    <br><em>Lỗi hay gặp:</em> Nhảy ngay sang Kafka choreography với 6 microservice cho một hệ đặt vé hoặc đặt phòng trường học chỉ cần 1 DB.</li>
</ol>

<h3>9. Chạy thử từng bước trên máy bạn</h3>
<p>Cả ba demo đều dùng hoàn toàn mô-đun có sẵn của Node.js (không cần <code>npm install</code>, không gọi mạng ngoài). Trên Node 22.13+ / 23.4+ / 26+, <code>node:sqlite</code> chạy thẳng không cần cờ (nếu máy bạn dùng Node 22.5–22.12 thì thêm cờ <code>--experimental-sqlite</code> ngay sau <code>node</code>):</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Ước lượng tổn thất phí cổng không hoàn, dung lượng 3 năm và sức chứa Refund Worker</span>
node chay/sysd-9-4-thanh-toan-giu-cho/01-uoc-luong-saga-va-hoan-tien.mjs

<span class="tok-comment"># 2. Chạy Mini-Saga Orchestrator (Grace Window, Re-acquire, Auto-Refund, Dead-Letter, Kiểm toán sổ cái)</span>
node chay/sysd-9-4-thanh-toan-giu-cho/02-mini-saga-va-thanh-toan-tre-sqlite.mjs

<span class="tok-comment"># 3. Chạy Saga cho LabFlow (cọc thiết bị, hoàn cọc khi trễ đụng lịch, giảng viên từ chối &amp; quá hạn duyệt)</span>
node chay/sysd-9-4-thanh-toan-giu-cho/03-labflow-dat-phong-va-muon-thiet-bi-saga.mjs</code></pre>

<p>Sang <a href="/courses/system-design/learn?lessonSlug=sysd-9-5-lab">Bài 9.5 (🧪 Lab chương 9 + 🛠 Mốc dự án 9)</a>, bạn sẽ ghép toàn bộ mảnh ghép từ 9.1–9.4 — ràng buộc kho chỗ, token phòng chờ, giữ chỗ có hạn và hoàn tiền bù trừ — thành một mốc dự án chấm điểm hoàn chỉnh.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li><strong>Ép tải Refund Worker khi cổng hoàn tiền chậm:</strong> Chạy <code>TOTAL_HOLDS=200000 NON_REFUNDABLE_FEE_PCT=2.2 PEAK_REFUNDS_PER_SEC=40 REFUND_WORKER_CONCURRENCY=32 node chay/sysd-9-4-thanh-toan-giu-cho/01-uoc-luong-saga-va-hoan-tien.mjs</code>. Quan sát ở độ trễ <code>W</code> (ms) nào thì 32 worker chuyển từ <code>AN TOAN</code> sang <code>TON DONG QUEUE</code>, và tính xem đồng bộ Hạn cổng &le; Hạn UI &lt; Hạn DB tiết kiệm bao nhiêu tiền phí cổng không hoàn.</li>
  <li><strong>Đổi chính sách thanh toán trễ từ <code>REACQUIRE_IF_FREE</code> sang <code>ALWAYS_REFUND</code>:</strong> Chạy <code>LATE_PAY_POLICY=ALWAYS_REFUND node chay/sysd-9-4-thanh-toan-giu-cho/02-mini-saga-va-thanh-toan-tre-sqlite.mjs</code>. Đối chiếu ghế <code>VIP-B10</code> và saga <code>SG-03</code> (<code>khanh</code>) so với bản mặc định: xác nhận <code>VIP-B10</code> vẫn <code>AVAILABLE</code>, <code>SG-03</code> được hoàn tiền ngay ở Tick 1, tổng dòng Refund Outbox tăng từ <code>2</code> lên <code>3</code> và <code>TAT CA BAT BIEN KHOP 100%: true</code> vẫn giữ vững.</li>
  <li><strong>Siết chặt hạn đóng cọc, hạn duyệt và mức cọc trong LabFlow:</strong> Chạy <code>PAY_HOLD_MIN=5 APPROVAL_TTL_MIN=60 DEPOSIT_VND=300000 node chay/sysd-9-4-thanh-toan-giu-cho/03-labflow-dat-phong-va-muon-thiet-bi-saga.mjs</code>. Kiểm tra xem ví <code>nhom-B</code> còn đúng <code>1.200.000 VND</code>, <code>liability:deposit_escrow</code> bằng <code>300.000 VND</code>, và <code>nhom-D</code> được tự động hoàn cọc khi quá hạn duyệt 60 phút.</li>
  <li><strong>Viết bản ghi quyết định 1 trang cho LabFlow:</strong> Chốt xem LabFlow nên chọn <code>REACQUIRE_IF_FREE</code> hay <code>ALWAYS_REFUND</code> cho ca đóng cọc trễ, ghi rõ ba con số <code>PAY_HOLD_MIN</code>, <code>GRACE_SEC</code>, <code>APPROVAL_TTL_MIN</code> cùng lý do đánh đổi, và nêu 2 cảnh báo đầu tiên bạn sẽ gắn trên 1 VPS.</li>
</ol>
<p><strong>Đạt khi:</strong> Cả ba lệnh chạy với biến môi trường đều in <code>TAT CA BAT BIEN KHOP 100%: true</code> (và ở Bước 1 đọc đúng nút thắt Định luật Little: cần <code>L = 48.0</code> worker ở mức <code>1200 ms</code>), đồng thời bản ghi quyết định LabFlow có hạn chót và đường bù trừ rõ ràng cho mọi trạng thái chờ.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Mini-Saga (Chuỗi giao dịch gọn nhẹ)</span><span class="v">Luồng điều phối nhiều bước gồm các giao dịch ACID cục bộ ngắn, mỗi bước có tác động ngoài đi kèm một hành động bù trừ nghiệp vụ.</span></div>
<div class="kv"><span class="k">Compensating action (Hành động bù trừ)</span><span class="v">Một thao tác nghiệp vụ tiến tới (như hoàn tiền hoặc nhả lịch phòng) để hoàn tác về mặt nghiệp vụ khi bước sau trong chuỗi bị hỏng.</span></div>
<div class="kv"><span class="k">Server-Side Grace Window (Cửa sổ đệm phía server)</span><span class="v">Khoảng thời gian đệm có chủ đích (vd 60 giây) nơi <code>db_expires_at</code> trễ hơn <code>ui_expires_at</code> giúp webhook về sát biên vẫn xác nhận êm đẹp.</span></div>
<div class="kv"><span class="k">Late Payment Race (Cuộc đua thanh toán trễ)</span><span class="v">Tình huống tiền đã thu thành công ở cổng và webhook về tới sau khi bộ quét hết hạn vừa nhả ghế hoặc khung giờ giữ chỗ.</span></div>
<div class="kv"><span class="k">Re-acquire vs Always-Refund (Tái chiếm vs Luôn hoàn tiền)</span><span class="v">Hai chính sách khi thanh toán về trễ mà ghế vẫn trống: mua lại nguyên tử để đỡ mất phí cổng, hoặc hoàn tiền vô điều kiện theo quy định.</span></div>
<div class="kv"><span class="k">Refund Clearing Account (Tài khoản chờ hoàn tiền)</span><span class="v">Tài khoản nợ trong sổ cái kép (<code>liability:refund_clearing</code>) giữ dấu khoản tiền thu trễ phải trả lại khách cho tới khi hoàn tiền tất toán.</span></div>
<div class="kv"><span class="k">Deterministic Idempotency Key (Khoá chống lặp xác định)</span><span class="v">Khoá sinh cố định từ thực thể nghiệp vụ (vd <code>refund:&lt;attempt_id&gt;</code>) thay vì UUID ngẫu nhiên mỗi lần retry, ngăn hoàn tiền hai lần.</span></div>
<div class="kv"><span class="k">Dead-Letter / MANUAL_REVIEW (Hàng đợi thư chết / Xử lý tay)</span><span class="v">Trạng thái leo thang cho lỗi bù trừ vĩnh viễn (như thẻ đã đóng) để worker không lặp vô hạn và đội kế toán/trực sự cố vào xử lý.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Không bao giờ giữ giao dịch PostgreSQL mở xuyên qua lời gọi cổng thanh toán; hãy dùng <strong>Mini-Saga</strong> với các trạng thái rõ ràng lưu trong PostgreSQL.</li>
  <li>Đồng bộ ngân sách thời gian theo quy tắc <strong>Hạn cổng &le; Hạn UI &lt; Hạn DB</strong> (có Server-Side Grace Window) để triệt tiêu phần lớn ca thanh toán trễ ngay từ gốc.</li>
  <li>Khi webhook thanh toán về sau hạn DB, tuyệt đối không cướp ghế đã bán cho người mới: chỉ tái chiếm nguyên tử khi ghế vẫn <code>AVAILABLE</code> (nếu chính sách cho phép), còn lại chuyển thẳng sang <code>COMPENSATING_REFUND</code>.</li>
  <li>Chạy hoàn tiền tự động bất đồng bộ qua <strong>Transactional Outbox</strong> ghi chung giao dịch với sổ cái <code>liability:refund_clearing</code>, kèm <code>Idempotency-Key</code> xác định (<code>refund:&lt;attempt_id&gt;</code>).</li>
  <li>Phân loại lỗi hoàn tiền rạch ròi: retry có lùi dần + jitter với lỗi tạm thời 429/5xx/timeout, và đẩy ngay lỗi vĩnh viễn 4xx (<code>CARD_CLOSED</code>) sang <code>DEAD_LETTER</code> + <code>MANUAL_REVIEW</code>.</li>
  <li>Mọi trạng thái chờ trong LabFlow — từ giữ chỗ đóng cọc ngắn hạn tới chờ giảng viên duyệt (<code>PENDING_APPROVAL</code>) — đều phải có hạn chót riêng, bộ quét hết hạn và đường hoàn cọc bù trừ tự động.</li>
</ul>

<a class="link-card" href="https://stripe.com/blog/idempotency" target="_blank" rel="noopener">
  <span class="lc-ico">💳</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering — Designing robust and predictable APIs with idempotency</span><span class="lc-sub">Tài liệu chính thức về pha nguyên tử, điểm khôi phục và idempotency key giúp thanh toán và hoàn tiền bù trừ an toàn qua retry và sự cố sập tiến trình.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders&#39; Library (xem bài: Timeouts, retries, and backoff with jitter)</span><span class="lc-sub">Bài viết của Marc Brooker về đặt ngân sách timeout, lùi dần có jitter và tránh bão retry khi API thanh toán hoặc hoàn tiền bị chậm.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/explicit-locking.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Documentation — Explicit Locking</span><span class="lc-sub">Tài liệu chính thức về khoá mức dòng và FOR UPDATE SKIP LOCKED dùng cho Expiry Sweeper và Refund Worker đọc bảng outbox song song an toàn.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟩</span>
  <span class="lc-body"><span class="lc-title">Node.js API Documentation (node:sqlite)</span><span class="lc-sub">Tài liệu chính thức của mô-đun node:sqlite (DatabaseSync) dùng để chạy trực tiếp các demo Mini-Saga và LabFlow trong bài.</span></span>
</a>
</div>
`,
    },
    {
      title: "9.5 — 🧪 Lab 9: Ticket Booking & Anti-Double-Booking Audit (StagePass) & 🛠 Milestone 9|||9.5 — 🧪 Lab 9: Kiểm toán Đặt vé Chống Double-Booking (StagePass) & 🛠 Mốc dự án 9",
      slug: "sysd-9-5-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Tổng hợp trọn vẹn Chương 9 qua bài lab kiểm toán hệ đặt vé nhạc hội và đặt phòng tập StagePass chạy thật trên node:sqlite, node:crypto và node:zlib (ước lượng tải flash sale + nén bitset 2 bit + trần giữ chỗ có hạn, 4 cơ chế chống bán trùng Partial UNIQUE / Conditional UPDATE sharded buckets / SKIP LOCKED / Exclusion khoảng nửa mở, phòng chờ ảo + token HMAC 2 pha + chống bot không chặn oan NAT + điều tiết AIMD, và Mini-Saga thanh toán trễ + Outbox hoàn tiền tự động + phòng tập 2 hạn) cùng Mốc dự án 9.",
      content: `
${G09_5}
<div class="ml-en">
<span class="eyebrow">Chapter 9 · Lesson 9.5 · Lab &amp; Course Project Milestone 9</span>
<h2>Auditing and rescuing a flash-sale ticket &amp; studio booking platform across four runnable verification gates</h2>
<p class="lead">One broken check-then-insert or one misaligned payment timeout during a concert launch can oversell VIP seats, double-book rehearsal rooms, and leave millions of VND stuck in refund limbo. In this lab you audit and fix four real failure modes on StagePass (<code>stagepass.vn</code>) with runnable <code>node:sqlite</code>, <code>node:crypto</code>, and <code>node:zlib</code> code, then deliver Milestone 9 and <code>ADR-010</code> for your own course project.</p>

<div class="callout ok"><p>↪ Already covered in earlier courses: basic 1-to-1 scheduling contracts in <a href="/courses/api-design/learn?lessonSlug=api-11-4-dat-lich">API Design 11.6</a>, single-row race conditions in <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-5-4-backend">OS for Developers 5.4</a>, row locks and deadlocks in <a href="/courses/postgresql/learn?lessonSlug=postgresql-11-4-khoa-deadlock">PostgreSQL 11.4</a>, basic load shedding and rate limiting in <a href="/courses/api-design/learn?lessonSlug=api-8-4-kha-dung">API Design 8.5</a> &amp; <a href="/courses/api-design/learn?lessonSlug=api-5-3-rate-limit">5.3</a>, and webhook/outbox fundamentals in <a href="/courses/api-design/learn?lessonSlug=api-10-4-nhan-webhook">API Design 10.6</a> &amp; <a href="/courses/api-design/learn?lessonSlug=api-12-3-mo-rong">12.5</a>. This lab skips those basics and stitches all four Chapter 9 pillars (Lessons 9.1–9.4) into one closed-loop flash-sale booking audit with hard numbers, database invariants, edge admission control, and automated Mini-Saga refunds. (For deeper standalone treatment later, see <a href="/courses/event-ticketing-system">Event Ticketing System</a>.)</p></div>

<h3>1. Real-world context &amp; Lab 9 brief: Rescuing StagePass before the Saigon Indie Night flash sale</h3>
<p>Imagine running the gates of a 30,000-seat stadium concert while bands also book soundcheck studios backstage. If you simply swing the main doors wide open at 10:00 AM, thousands of fans and scalper bots stampede the ticket booths at once, two clerks hand out tickets for the exact same VIP chair, the standing-area counter drops below zero, two bands show up at the same rehearsal room because their hours overlap, and a customer whose bank transfer finishes two minutes late gets charged after their seat was already sold to someone else. A production booking system works like <strong>four interlocking stadium checkpoints</strong>: (1) a compact seat board and timed hold slip, (2) ironclad database locks and interval exclusions at the box office, (3) an edge zigzag waiting room with signed passes and an adaptive turnstile, and (4) an independent cashier-and-refund desk that settles or compensates late payments without ever overwriting the new owner.</p>

<p>Your team runs <strong>StagePass (<code>stagepass.vn</code>)</strong>, a Vietnamese live-music ticketing and rehearsal-studio booking platform preparing for its flagship <em>Saigon Indie Night</em> release: <strong>120,000 waiting fans</strong> competing for <strong>18,000 assigned VIP seats</strong> and <strong>12,000 General Admission (GA) standing tickets</strong> (30,000 total), alongside participating bands booking time-slotted soundcheck studios. The current prototype fails all four Chapter 9 gates. Your job is to fix every gate until all invariants pass under both default load and a 2.5×–3× stress profile.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Gate 1 · 9.1</span><span class="lz-t">Inventory, Bitset &amp; Timed Hold</span><span class="lz-d">Cap DB pool saturation via Little’s Law, compress the 30k-seat map to 2 bits/seat, switch hot VIP picks to Best-Available, and enforce per-user hold caps + Lazy/Sweeper reclaim.</span></div>
  <div class="lz-step"><span class="lz-k">Gate 2 · 9.2</span><span class="lz-t">4 DB Anti-Double-Booking Locks</span><span class="lz-d">Enforce Partial UNIQUE for VIP history, Conditional UPDATE across sharded GA buckets + coalescing, MVCC SKIP LOCKED group allocation, and half-open [start, end) studio exclusion.</span></div>
  <div class="lz-step"><span class="lz-k">Gate 3 · 9.3</span><span class="lz-t">Virtual Waiting Room &amp; AIMD</span><span class="lz-d">Cache queue status at Edge PoPs, verify two-phase HMAC-SHA256 tokens (QUEUED → one-time ADMITTED), filter bots without blocking campus NAT IPs, and throttle via AIMD on gateway slowdowns.</span></div>
  <div class="lz-step"><span class="lz-k">Gate 4 · 9.4</span><span class="lz-t">Mini-Saga &amp; Auto-Refund Outbox</span><span class="lz-d">Align Gateway ≤ UI &lt; DB deadlines, size Refund Workers via Little’s Law, handle 6 late-payment races with ACID Outbox + double-entry ledger (Drift = 0), and run a two-deadline studio saga.</span></div>
</div>

<p><strong>Quick reference map linking Lab 9 back to Lessons 9.1–9.4:</strong></p>
<table>
  <thead>
    <tr><th>Gate</th><th>Chapter 9 lesson</th><th>Core problem you must eliminate</th><th>Machine-verifiable pass target</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Gate 1</strong></td><td><a href="/courses/system-design/learn?lessonSlug=sysd-9-1-bai-toan">9.1 — Inventory, holds &amp; flash-sale spike</a></td><td>DB pool overflow (<code>144.0 / 100</code>), bloated <code>95.8 KiB</code> JSON seat map (<code>11.3 Gbps</code>), stale-cache 409 storm, unlimited bot holds</td><td>Paced DB pool <code>L &lt; 5%</code> (grading threshold for this lab’s origin cap), cost down <code>&gt; 80%</code>, 2-bit bitset <code>~15×</code> smaller, <code>0</code> Best-Available 409s, bot capped at <code>4</code> holds, inventory conserved 100%</td></tr>
    <tr><td><strong>Gate 2</strong></td><td><a href="/courses/system-design/learn?lessonSlug=sysd-9-2-chong-trung">9.2 — Preventing double-booking</a></td><td>Check-then-insert VIP double-booking, negative GA stock (<code>-3</code>), <code>UNIQUE(start, end)</code> letting overlapping studio slots pass</td><td>Partial <code>UNIQUE</code> blocks dupes (including real 2-thread SQLite race) &amp; keeps audit rows, GA <code>CHECK &gt;= 0</code> + <code>hold_allocations</code> per bucket + coalescing, <code>0</code> double-allocated group seats (deadlock NOT tested here; verify it yourself in Stretch 1 on PG 17), <code>0</code> overlapping studio bookings</td></tr>
    <tr><td><strong>Gate 3</strong></td><td><a href="/courses/system-design/learn?lessonSlug=sysd-9-3-hang-cho">9.3 — Virtual waiting rooms &amp; admission control</a></td><td><code>60,000 req/s</code> naive polling, unsigned base64 token forgery, hard IP bans hurting campus Wi-Fi, static rate 5xx flood</td><td>Edge cache cuts origin poll to <code>8.0 req/s</code>, 9/9 HMAC &amp; signing key ID (<code>kid</code>) rotation tests pass, <code>40/40</code> NAT students admitted (<code>0%</code> false block), AIMD slashes 5xx &amp; slow p99</td></tr>
    <tr><td><strong>Gate 4</strong></td><td><a href="/courses/system-design/learn?lessonSlug=sysd-9-4-thanh-toan-giu-cho">9.4 — Hold → pay → confirm &amp; compensation</a></td><td>Misaligned TTL (<code>UI 8m | DB 8m | Gateway 15m</code>) causing <code>2,000</code> late cases, Refund Worker backlog, late webhook overwriting buyer B</td><td><code>20.0×</code> fewer late payments, Refund Worker capacity <code>&gt;= peak</code>, buyer B never overwritten, <code>outbox_events</code> retry + <code>DEAD_LETTER</code>, <code>Drift = 0</code></td></tr>
  </tbody>
</table>

<h4>Gate 1 · Inventory, Flash-Sale Numbers, 2-Bit Bitset &amp; Timed Holds (<a href="/courses/system-design/learn?lessonSlug=sysd-9-1-bai-toan">Lesson 9.1</a>)</h4>
<ol>
  <li>Re-calculate database connection saturation using Little’s Law (<code>L = λ × W</code>) before and after placing an edge waiting room in front of the checkout origin, and compare 24/7 over-provisioned cluster cost (<code>$2,850/month</code>) against a right-sized cluster + edge waiting room + burst hours (<code>$485/month</code>).</li>
  <li>Encode all <code>30,000</code> seats (and <code>75,000</code> under stress) into a <strong>2-bit-per-seat bitset</strong> (<code>00=AVAILABLE</code>, <code>01=HELD</code>, <code>10=SOLD</code>, <code>11=BLOCKED</code>, packing 4 seats per byte) and measure the real gzipped payload with <code>node:zlib</code> against the raw JSON array.</li>
  <li>Simulate <code>2,500</code> fans competing for <code>150</code> VIP seats on a stale cache snapshot vs <strong>Best-Available</strong> allocation, and verify on <code>node:sqlite</code> that <code>MAX_HOLD_PER_USER</code> stops a bot from hoarding all seats while <strong>Lazy Expiration</strong> + <strong>Active Sweeper</strong> preserve <code>available + held + sold = total</code>.</li>
</ol>
<p><strong>Trade-off note on admission rate vs queue wait time:</strong> Throttling tighter is NOT automatically better. At <code>300 users/min</code>, letting in <code>30,000</code> buyers takes <code>~100 minutes</code>, and draining all <code>120,000</code> waiting fans would take <code>~400 minutes</code> (<code>~6.7 hours</code>) if tickets did not sell out earlier — a frustrating wait for the fan at the back of the line. In production, derive <code>R_admit</code> from the tightest bottleneck across both the checkout origin and the DB pool (typically targeting ~60–70% utilization to leave headroom for retries and latency spikes). Here, <code>originActiveCap = 1,800</code> (checkout/gateway ceiling) is much tighter than the DB pool, which happens to leave DB pool at <code>0.19/100</code> (<code>0.2%</code>); keep <code>L &lt; 5%</code> strictly as a grading check for this lab’s parameters, not a universal production goal.</p>

<h4>Gate 2 · Four Database Anti-Double-Booking Mechanisms (<a href="/courses/system-design/learn?lessonSlug=sysd-9-2-chong-trung">Lesson 9.2</a>)</h4>
<ol>
  <li>Protect VIP seats with a <strong>Partial UNIQUE Index</strong> (<code>WHERE status IN ('HELD', 'CONFIRMED')</code>) so duplicate active holds fail cleanly while expired rows remain intact for auditing, and prove real concurrent serialization by launching <strong>two <code>node:worker_threads</code></strong> (each opening its own SQLite connection) synchronized via <code>Atomics</code> to <code>INSERT</code> <code>VIP-01</code> at the exact same instant (<code>1</code> winner, <code>1</code> blocked by <code>UNIQUE</code>).</li>
  <li>Split GA inventory across <code>N</code> sharded buckets (<code>10</code> default, <code>20</code> stress) with <code>CHECK (available &gt;= 0)</code> and atomic <code>UPDATE ... WHERE available &gt;= ? RETURNING available</code>, plus an ordered multi-bucket coalescing transaction (<code>ORDER BY bucket_no ASC</code>) for end-of-stock fragmentation. Record every deducted <code>(hold_id, pool_id, bucket_no, qty)</code> in a <code>hold_allocations</code> table inside the SAME transaction and verify that confirming a coalesced hold updates the exact buckets with <code>0</code> mismatch.</li>
  <li>Simulate MVCC <code>FOR UPDATE SKIP LOCKED</code> group allocation (20 groups × 2 seats, ordered by <code>seat_code ASC</code>, committing to SQLite with <code>0</code> duplicate seats — while reserving real multi-session deadlock verification for PostgreSQL 17 in Stretch Challenge 1) and enforce half-open <code>[start_min, end_min)</code> non-overlap on soundcheck studio bookings (blocking partial overlaps and empty ranges while allowing adjacent <code>[16:00, 18:00)</code> right after <code>[14:00, 16:00)</code> and freeing cancelled/expired slots).</li>
</ol>

<h4>Gate 3 · Virtual Waiting Room, Two-Phase HMAC Tokens, 4-Layer Bot Defense &amp; AIMD (<a href="/courses/system-design/learn?lessonSlug=sysd-9-3-hang-cho">Lesson 9.3</a>)</h4>
<ol>
  <li>Apply Little’s Law (<code>R_admit = floor(M_active / T_checkout)</code>) to compute the safe admission rate (<code>300 users/min</code>) and verify how caching queue progress at <code>40</code> Edge PoPs for <code>5s</code> collapses origin polling from <code>60,000 req/s</code> (<code>150,000 req/s</code> under stress) down to <code>8.0 req/s</code>. Each status snapshot publishes the current <code>frontier</code> — the highest queue sequence number (<code>seq</code>) currently allowed to cross into checkout.</li>
  <li>Implement two-phase <strong>HMAC-SHA256</strong> tokens with <code>timingSafeEqual</code>, safe <code>try/catch</code> malformed-token handling, key rotation via <code>kid</code> (<em>Key ID</em> — the label identifying which secret, <code>k1</code> or <code>k2</code>, signed the token so old keys can be revoked cleanly), and one-time <code>jti</code> (<em>JWT ID</em> — a unique single-use token identifier) consumption bound to <code>userId + fp</code> (<em>browser/device fingerprint</em>, preventing a buyer from reselling their pass link to another machine) in SQLite; benchmark <code>20,000</code> single-thread verifications on <code>node:crypto</code>.</li>
  <li>Run a 4-layer bot gate on SQLite so <code>40/40</code> university students behind one shared NAT IP enter <code>MAIN_QUEUE</code> (<code>0.0%</code> false positive) while blocking headless <code>curl</code>, replayed challenges, and multi-tab duplicates and routing datacenter bots silently to <code>SLOW_SHADOW</code> (a heavily throttled shadow queue that looks normal to bots so they do not realize they were flagged and adapt, while never consuming real checkout slots); then compare Static vs <strong>AIMD</strong> admission control when the payment gateway slows down by <code>3.5×</code> (and <code>4.5×</code> under stress).</li>
</ol>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Phase 1 · Join</span><span class="lz-t">Issue QUEUED token (kid + seq)</span><span class="lz-d">Bot gate assigns MAIN_QUEUE (or SLOW_SHADOW for datacenter bots) and signs a stateless QUEUED cookie containing signing key ID (kid), queue number (seq), and browser fingerprint (fp).</span></div>
  <div class="lz-step"><span class="lz-k">Poll · 0 DB reads</span><span class="lz-t">Wait until seq &lt;= frontier</span><span class="lz-d">Browser polls edge-cached status (8 req/s to origin across 40 PoPs) showing the admitted frontier; Edge checks the HMAC signature in memory without touching the database.</span></div>
  <div class="lz-step"><span class="lz-k">Phase 2 · Admit</span><span class="lz-t">Mint short-lived ADMITTED pass (jti)</span><span class="lz-d">Once seq &lt;= frontier, the waiting room exchanges QUEUED for a short-lived ADMITTED pass carrying a unique one-time token ID (jti) bound to userId + fp.</span></div>
  <div class="lz-step"><span class="lz-k">Checkout · 1× use</span><span class="lz-t">Consume jti &amp; block resale/replay</span><span class="lz-d">Origin checks active kid, HMAC, exp, and userId + fp match, then records jti in consumed_passes (blocking stolen links with 403, replays with 409, and expired passes with 410).</span></div>
</div>

<h4>Gate 4 · Mini-Saga, Aligned TTLs, Auto-Refund Outbox &amp; Two-Deadline Studio Saga (<a href="/courses/system-design/learn?lessonSlug=sysd-9-4-thanh-toan-giu-cho">Lesson 9.4</a>)</h4>
<ol>
  <li>Enforce the deadline inequality <strong>Gateway TTL ≤ UI TTL &lt; DB TTL</strong> (<code>8m ≤ 8m &lt; 9m</code>) to cut late payments by <code>20.0×</code>, and size Refund Workers using Little’s Law so capacity stays above peak even at <code>1,500 ms</code> refund API latency.</li>
  <li>Run all <strong>6 Mini-Saga race scenarios</strong> on <code>node:sqlite</code> with <code>webhook_inbox</code> deduplication, a 60-second Server-Side Grace Window, configurable <code>REACQUIRE_IF_FREE</code> vs <code>ALWAYS_REFUND</code> policy, and an ACID <strong>Transactional Outbox</strong> posting to <code>liability:refund_clearing</code> with deterministic <code>Idempotency-Key: refund:&lt;attempt_id&gt;</code> (handling transient <code>HTTP 503</code> retry and permanent <code>CARD_CLOSED_PERMANENT → DEAD_LETTER / MANUAL_REVIEW</code>).</li>
  <li>Run a <strong>two-deadline soundcheck studio saga</strong> (10-minute deposit hold + 90-minute sound-engineer approval window) and verify that approval timeout atomically releases the slot and refunds the escrow deposit so final double-entry audit reports <code>DEBIT = CREDIT</code>, <code>Drift = 0</code>, <code>Double-booking = 0</code>, and <code>Studio-overlap = 0</code>.</li>
</ol>

<h3>2. Starter code (runnable) — watch all four Chapter 9 blind spots fail with real numbers</h3>
<p>Before fixing anything, run the starter script on your machine. On Node 22.13+ (or Node 23.4+), <code>node:sqlite</code> works with no extra flags; if you are on older Node 22.5–22.12, add <code>--experimental-sqlite</code>. All outputs below were captured from a real run on the authoring machine (macOS arm64, Node v26.8.1 — timing measurements will vary on your machine, while deterministic SQLite/estimation numbers stay identical for the same inputs).</p>

<pre><code class="language-bash">node chay/sysd-9-5-lab/01-khung-bat-dau.mjs</code></pre>

<p>Here are the four broken patterns buried inside <code>chay/sysd-9-5-lab/01-khung-bat-dau.mjs</code> that cause every gate to fail:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/sysd-9-5-lab/01-khung-bat-dau.mjs — 4 classic flash-sale failures</span>
<span class="tok-comment">// 1. Raw JSON array for 30,000 seats + no edge waiting room</span>
const naiveSeatArr = Array.from({ length: totalMapSeats }, (_, i) =&gt; ({
  id: &#96;S-&#36;{String(i + 1).padStart(5, '0')}&#96;,
  zone: i &lt; CFG.vipSeats ? 'VIP' : 'GA',
  status, price: i &lt; CFG.vipSeats ? 1_800_000 : 900_000,
}));

<span class="tok-comment">// 2. Check-then-insert race on VIP-01 &amp; naive UNIQUE(studio_id, start_min, end_min)</span>
const seatFreeForA = db.prepare(&#96;SELECT COUNT(*) AS c FROM naive_seat_bookings WHERE event_id='INDIE-26' AND seat_code='VIP-01' AND status IN ('HELD','CONFIRMED')&#96;).get().c === 0;
const seatFreeForB = db.prepare(&#96;SELECT COUNT(*) AS c FROM naive_seat_bookings WHERE event_id='INDIE-26' AND seat_code='VIP-01' AND status IN ('HELD','CONFIRMED')&#96;).get().c === 0;
if (seatFreeForA) db.prepare(&#96;INSERT INTO naive_seat_bookings(event_id, seat_code, user_id, status) VALUES ('INDIE-26','VIP-01','user-an','CONFIRMED')&#96;).run();
if (seatFreeForB) db.prepare(&#96;INSERT INTO naive_seat_bookings(event_id, seat_code, user_id, status) VALUES ('INDIE-26','VIP-01','user-binh','CONFIRMED')&#96;).run();

<span class="tok-comment">// 3. Naive polling every 2s for 120,000 users + unsigned token + hard IP ban</span>
const naivePollQps = Math.round(CFG.waitingUsers / CFG.naivePollSec); <span class="tok-comment">// 60,000 req/s straight to origin</span>

<span class="tok-comment">// 4. Misaligned TTL (UI 8m | DB 8m | Gateway 15m) + undersized Refund Workers</span>
const workerCapacityPerSec = CFG.refundWorkers / (slowRefundMs / 1000); <span class="tok-comment">// 12 / 1.5s = 8.0/s &lt; 20/s peak!</span></code></pre>

<div class="out">=== STAGEPASS (stagepass.vn) — KIEM TOAN 4 DIEM MU CHUONG 9 (BAN KHOI DAU) ===
Gia dinh: waiting=120,000 | VIP=18,000 | GA=12,000 | PG_pool=100 | tx=25ms

[CUA 1 · 9.1] Ton kho, cu soc mo ban &amp; payload so do ghe (chua toi uu)
  Dinh 10s dau: doc=14,400 req/s | ghi=5,760 req/s | Little L=144.0 / 100 ket noi (1.4x TRAN POOL)
  So do JSON gzip (30,000 cho): 95.8 KiB/req -&gt; bang thong doc 11.3 Gbps
  Chi phi giu cum DB co lon 24/7: $2,850/thang | Tran giu cho/user: KHONG CO (bot gom sach ghe)
  =&gt; TRANG THAI CUA 1: FAIL (tran pool DB, bang thong so do ghe khung, khong co tran giu cho)

[CUA 2 · 9.2] Chong ban trung &amp; dat phong tap soundcheck (chua co rang buoc dung)
  Ghe VIP-01 co 2 chu so huu CONFIRMED (DOUBLE-BOOKING!)
  Ton kho GA-FEST sau 2 don x4 ve (goc 5): available=-3 (OVERSOLD AM KHO!)
  Phong STUDIO-1 co 2 lich chong gio [14:00,16:00) &amp; [15:00,17:00) lot qua UNIQUE(start,end)!
  =&gt; TRANG THAI CUA 2: FAIL (ban trung ghe VIP, am kho GA, chong gio phong tap)

[CUA 3 · 9.3] Phong cho ao, token &amp; kiem soat luot vao (chua bao ve)
  Poll ngay tho moi 2s cho 120,000 nguoi: 60,000 req/s (134.4 Mbps) danh thang origin
  Nguong an toan theo Little (cap=1,800, T=6p): 300 nguoi/phut | Token hien tai: JSON base64 KHONG KY (sua seq=1 la nhay coc!)
  Chong bot: chan cung theo IP (&gt;5 req/IP) -&gt; chan oan 100% sinh vien cung Wi-Fi truong | Dieu tiet tinh -&gt; loi 5xx bung no khi cong cham (100% tick vuot p99)
  =&gt; TRANG THAI CUA 3: FAIL (bao polling, gia mao token, chan oan NAT, khong co AIMD)

[CUA 4 · 9.4] Mini-Saga giu cho -&gt; thanh toan -&gt; hoan tien (lech han TTL)
  Lech pha TTL (UI 8p | DB 8p | Cong 15p): ~2,000 ca thanh toan tre / 80,000 holds
  Phi cong khong hoan (1.8%): 54,000,000 VND | Chi phi CSKH xu ly tay: 90,000,000 VND
  Refund Worker (W=1500ms, peak=20/s): 12 worker chi dat 8.0/s (can L=30.0 worker -&gt; TON DONG QUEUE!)
  Webhook tre khong kiem trang thai saga -&gt; ghi de chu moi B &amp; khong co Outbox/Idempotency hoan tien
  =&gt; TRANG THAI CUA 4: FAIL (lech han TTL, de chu moi, ton dong refund, chua co Outbox bu tru)

TONG KET BAN KHOI DAU: 0/4 CUA DAT — Hay sua tung cua theo 4 yeu cau trong de Lab 9.</div>

<div class="callout warn"><p><strong>About the estimation assumptions:</strong> The numbers in Gate 1, Gate 3, and Gate 4 (<code>40%</code> arriving in the first 10 seconds, <code>3</code> reads + <code>1.2</code> writes per fan, <code>25 ms</code> DB tx, <code>originActiveCap = 1,800</code> concurrent checkout sessions with <code>checkoutMin = 6</code> minutes yielding <code>300 users/min</code>, <code>~1.5</code> DB writes per admitted user giving <code>pacedWriteQps = (300/60) × 1.5 = 7.5 req/s</code> and <code>L = 0.19/100</code>, <code>40</code> Edge PoPs with <code>5s</code> cache, <code>2.5%</code> vs <code>0.125%</code> late-payment rates, <code>1.8%</code> non-refundable gateway fee, and <code>$2,850</code> vs <code>$485/month</code>) are explicit back-of-the-envelope modelling assumptions — NOT industry benchmarks. Several parameters can be overridden via environment variables (<code>SP_WAITING_USERS</code>, <code>SP_DB_TX_MS</code>, <code>SP_ORIGIN_CAP</code>, <code>SP_CHECKOUT_MIN</code>, <code>SP_EDGE_POPS</code>, <code>SP_EDGE_CACHE_SEC</code>, <code>SP_FEE_PCT</code>, etc.); the remaining coefficients are hardcoded in the script, so edit them directly in the file to test your own numbers.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Treating <code>node:sqlite</code> tests as proof of multi-connection PostgreSQL row-lock safety.</strong> Even with our real 2-thread <code>worker_threads</code> race test on a WAL-mode SQLite file, SQLite serializes writes at the database-file level rather than using PostgreSQL’s row-level MVCC locks. SQLite proves your schema invariants (Partial <code>UNIQUE</code>, <code>CHECK</code>, conditional <code>UPDATE</code>, <code>hold_allocations</code>, half-open overlap trigger, and ledger balance), but it CANNOT reproduce real multi-session PostgreSQL row-lock queues, <code>FOR UPDATE SKIP LOCKED</code> concurrency, AB-BA deadlocks, or <code>EXCLUDE USING gist</code> speculative waiting. Always back your SQLite prototype with PostgreSQL DDL and a real multi-session <code>psql</code> or k6 test before going live.</p></div>

<h3>3. Progressive hints in 3 tiers (open the next tier only when stuck)</h3>
<p>Try fixing <code>01-khung-bat-dau.mjs</code> into your own working script first. Read Tier 1 for architecture direction, Tier 2 for exact schema and formula structure, and Tier 3 only when you want near-solution details.</p>

<div class="callout ok"><p><strong>Hint Tier 1 — Architectural direction (no code yet):</strong></p>
<ul>
  <li><strong>Gate 1:</strong> Separate the Read Plane (edge-cached 2-bit bitset map) from the Write Plane (DB pool protected by a waiting room). Store 4 seats per byte using bit shifts, let the server pick Best-Available instead of letting thousands click the same stale seat, and enforce a per-user active hold cap before updating any seat.</li>
  <li><strong>Gate 2:</strong> Never check-then-insert in application code. Move the final truth into four distinct database rules: partial uniqueness for active VIP holds, atomic guarded subtraction on sharded GA buckets (plus an ordered multi-bucket sweep for leftover singles), lock-skipping allocation for groups, and half-open interval overlap rejection for studios.</li>
  <li><strong>Gate 3:</strong> Split queue tokens into two phases: a stateless signed <code>QUEUED</code> cookie (0 DB reads on poll) and a short-lived one-time <code>ADMITTED</code> pass bound to the user and browser fingerprint. Never ban shared NAT IPs outright — score signals and route suspicious datacenter traffic to a silent shadow lane, while using AIMD (cut rate fast on high p99/5xx, grow slowly when healthy) to protect checkout.</li>
  <li><strong>Gate 4:</strong> Make the payment gateway expire BEFORE or AT the UI countdown, and keep the database hold alive slightly longer (Server-Side Grace Window). When money still arrives late after someone else bought the seat, commit a ledger entry into <code>liability:refund_clearing</code> and an <code>outbox_events</code> row in the SAME transaction — never call the refund API inside the webhook transaction.</li>
</ul></div>

<div class="callout warn"><p><strong>Hint Tier 2 — Exact schemas, formulas &amp; invariants:</strong></p>
<ul>
  <li><strong>2-bit bitset indexing:</strong> For seat index <code>i</code>, byte offset is <code>(i * 2) &gt;&gt; 3</code> and bit shift is <code>(i * 2) &amp; 7</code>; write <code>buf[byteIdx] |= (state &amp; 0b11) &lt;&lt; bitShift</code>.</li>
  <li><strong>Four Gate 2 invariants:</strong> (a) <code>CREATE UNIQUE INDEX uq_seat_active_hold ON seat_holds(event_id, seat_code) WHERE status IN ('HELD','CONFIRMED')</code> (also verified across 2 concurrent <code>worker_threads</code>); (b) <code>UPDATE ga_buckets SET available = available - ?, held = held + ? WHERE pool_id = ? AND bucket_no = ? AND available &gt;= ? RETURNING available</code> plus <code>CHECK (available + held + sold = total)</code> AND <code>INSERT INTO hold_allocations(hold_id, pool_id, bucket_no, qty)</code> in the same transaction; (c) sort requested seats or buckets in ascending order (<code>ORDER BY ... ASC</code>) before locking multiple rows; (d) half-open overlap condition is <code>existing.start_min &lt; new.end_min AND existing.end_min &gt; new.start_min</code> (strict <code>&lt;</code> and <code>&gt;</code> lets <code>[14:00, 16:00)</code> and <code>[16:00, 18:00)</code> coexist cleanly).</li>
  <li><strong>HMAC &amp; Bot defense:</strong> Sign <code>base64url(JSON.stringify({ ...payload, kid }))</code> with <code>createHmac('sha256', keyRing[kid])</code>; validate with <code>Object.hasOwn(activeKeys, kid)</code>, <code>timingSafeEqual</code>, and a <code>try/catch</code> returning <code>400_MALFORMED_TOKEN</code>. Enforce <code>PRIMARY KEY (event_id, user_id)</code> for multi-tab dedup and <code>PRIMARY KEY (token_id)</code> for single-use challenges.</li>
  <li><strong>Mini-Saga &amp; Outbox:</strong> Deduplicate webhooks with <code>INSERT OR IGNORE INTO webhook_inbox</code>; check <code>nowSec &lt;= db_expires_at</code> for on-time/grace; if late and <code>REACQUIRE_IF_FREE</code>, try conditional <code>UPDATE seats ... WHERE seat_code = ? AND (status = 'AVAILABLE' OR active_saga_id = ?)</code>; otherwise insert <code>outbox_events(idempotency_key = 'refund:' + attemptId)</code> and post <code>DEBIT asset:gateway_cash / CREDIT liability:refund_clearing</code>.</li>
</ul></div>

<div class="callout danger"><p><strong>Hint Tier 3 — The most common traps on a first implementation (near-solution details):</strong></p>
<ul>
  <li><strong>End-of-stock GA fragmentation &amp; bucket tracking:</strong> If 4 buckets each have <code>1</code> ticket left and a fan buys <code>3</code>, single-bucket conditional updates all return 0 rows even though <code>4</code> tickets remain. Wrap a fallback scan <code>SELECT bucket_no, available FROM ga_buckets WHERE available &gt; 0 ORDER BY bucket_no ASC</code> inside <code>BEGIN IMMEDIATE</code>, check <code>sumAvail &gt;= qty</code>, deduct sequentially, AND insert each <code>(hold_id, pool_id, bucket_no, take)</code> into <code>hold_allocations</code> in the SAME transaction so confirm/sweeper jobs credit or release the exact buckets.</li>
  <li><strong>AIMD baseline calibration:</strong> Set normal origin capacity headroom (e.g., <code>~1.45×</code> base admission rate) so normal ticks stay under <code>targetP99Ms</code> (<code>0</code> false throttling). When a slowdown hits, cut admission multiplicatively (<code>rate = Math.floor(rate * 0.5)</code>) immediately on any tick where <code>p99 &gt; 180ms</code> or <code>5xx &gt; 0</code>, and recover additively (<code>+8%</code>) once healthy.</li>
  <li><strong>Permanent vs transient refund errors:</strong> Never retry <code>CARD_CLOSED_PERMANENT</code> indefinitely — transition the outbox row to <code>DEAD_LETTER</code> and the saga to <code>MANUAL_REVIEW</code> on the first attempt so ops sees the exact unrefunded balance sitting in <code>liability:refund_clearing</code>. Only retry transient errors like <code>HTTP 503</code> with the exact same <code>refund:&lt;attempt_id&gt;</code> key.</li>
</ul></div>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">2A</span><div class="lz-nbody"><div class="lz-ntitle">Assigned VIP Seats → Partial UNIQUE Index</div><div class="lz-nsub">Unique only WHERE status IN ('HELD', 'CONFIRMED'); expired holds stay in the table for full audit history without blocking the next buyer.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2B</span><div class="lz-nbody"><div class="lz-ntitle">GA Standing Tickets → Sharded Buckets + Conditional UPDATE</div><div class="lz-nsub">Split 1 hot row into N buckets with CHECK (available &gt;= 0) and atomic WHERE available &gt;= qty RETURNING; coalesce in bucket_no ASC order at end of stock and record every (hold_id, bucket_no, qty) in hold_allocations in the same transaction.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2C</span><div class="lz-nbody"><div class="lz-ntitle">Best-Available Groups → FOR UPDATE SKIP LOCKED + ASC Ordering</div><div class="lz-nsub">Workers skip already-locked seats with 0 ms lock wait instead of piling into a lock convoy; multi-seat locks always acquire in seat_code ASC order.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2D</span><div class="lz-nbody"><div class="lz-ntitle">Soundcheck Studios → Half-Open [start, end) Exclusion</div><div class="lz-nsub">In PostgreSQL: EXCLUDE USING gist (studio_id WITH =, tstzrange(starts_at, ends_at, '[)') WITH &amp;&amp;) WHERE (status IN ('HELD', 'CONFIRMED')) — stops every partial overlap while allowing cancelled or expired slots to be rebooked.</div></div></div>
</div>

<h3>4. Lab 9 grading rubric (10 points total)</h3>
<table>
  <thead>
    <tr><th>Criterion</th><th>Max pts</th><th>Pass requirement (verifiable from code &amp; output)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. Gate 1 — Flash-sale math, 2-bit bitset &amp; timed hold</strong></td><td>2.0</td><td>Little’s Law pool drops from overflow to <code>&lt; 5%</code> (grading threshold for this lab’s origin-capped config — in production, size <code>R_admit</code> to ~60–70% of the tightest bottleneck); real gzipped bitset shows <code>~15×</code> reduction; Best-Available eliminates 409 storm; <code>MAX_HOLD_PER_USER</code> + Lazy/Sweeper conserve 100% of seats.</td></tr>
    <tr><td><strong>2. Gate 2 — 4 DB anti-double-booking locks</strong></td><td>2.5</td><td>Partial <code>UNIQUE</code> blocks duplicate VIP holds (including a real 2-thread <code>worker_threads</code> SQLite race: <code>1</code> winner, <code>1</code> blocked) while retaining audit rows; sharded GA buckets pass <code>CHECK</code>, coalescing, and per-bucket <code>hold_allocations</code> reconciliation (<code>0</code> mismatch); simulated <code>SKIP LOCKED</code> group allocation assigns <code>0</code> duplicate seats in <code>seat_code ASC</code> order (real multi-session deadlock testing is in Stretch 1 on PostgreSQL 17); studio half-open exclusion blocks overlaps &amp; allows adjacent slots.</td></tr>
    <tr><td><strong>3. Gate 3 — Waiting room, HMAC tokens, bot gate &amp; AIMD</strong></td><td>2.5</td><td>Edge cache reduces poll QPS to <code>8.0 req/s</code>; all 9 HMAC / signing key ID (<code>kid</code>) / one-time token ID (<code>jti</code>) / browser fingerprint (<code>fp</code>) checks + benchmark pass; <code>40/40</code> NAT students enter <code>MAIN_QUEUE</code> while bots are blocked or silently routed to <code>SLOW_SHADOW</code>; AIMD sharply cuts 5xx &amp; slow p99.</td></tr>
    <tr><td><strong>4. Gate 4 — Mini-Saga, Outbox refunds &amp; 2-deadline studio</strong></td><td>2.0</td><td>Aligned TTL cuts late cases <code>20×</code>; Refund Workers satisfy Little’s Law; all 6 Mini-Saga cases + <code>REACQUIRE_IF_FREE</code> / <code>ALWAYS_REFUND</code> + <code>503</code> retry + <code>DEAD_LETTER</code> + studio approval timeout pass with <code>Drift = 0</code>.</td></tr>
    <tr><td><strong>5. Stress verification &amp; clean engineering discipline</strong></td><td>1.0</td><td>Same script passes 2.5×–3× stress run via env vars (<code>300k</code> users, <code>75k</code> seats, <code>20</code> buckets, <code>4.5×</code> slowdown, <code>ALWAYS_REFUND</code>) with <code>ALL_PASS=true</code> and explicit PostgreSQL vs SQLite trade-off notes.</td></tr>
  </tbody>
</table>

<h3>✅ Reference solution (read only after finishing your attempt)</h3>
<p>First, here is the production <strong>PostgreSQL 17 DDL</strong> equivalent of Gate 2 and Gate 4 (illustrative only — not executed here because the authoring environment does not run a PostgreSQL daemon; every equivalent invariant runs live on <code>node:sqlite</code> right below):</p>

<pre><code class="language-sql"><span class="tok-comment">-- Production PostgreSQL 17 DDL (illustrative — equivalent invariants run live in 02-loi-giai-tham-khao.mjs on node:sqlite)</span>
CREATE EXTENSION IF NOT EXISTS btree_gist;

<span class="tok-comment">-- 2A. Assigned VIP holds: Partial UNIQUE keeps EXPIRED/CANCELLED audit history</span>
CREATE UNIQUE INDEX uq_seat_active_hold
  ON seat_holds (event_id, seat_code)
  WHERE status IN ('HELD', 'CONFIRMED');

<span class="tok-comment">-- 2B. Sharded GA buckets: atomic conditional decrement without version-retry storms</span>
UPDATE ga_buckets
SET available = available - $1, held = held + $1
WHERE pool_id = $2 AND bucket_no = $3 AND available &gt;= $1
RETURNING available, held;

<span class="tok-comment">-- 2C. Best-Available &amp; expired-hold sweeper: skip locked rows with zero lock-wait convoy</span>
WITH picked AS (
  SELECT seat_code FROM seats
  WHERE event_id = $1 AND zone = 'VIP' AND status = 'AVAILABLE'
  ORDER BY seat_code ASC
  FOR UPDATE SKIP LOCKED
  LIMIT $2
)
UPDATE seats SET status = 'HELD', active_saga_id = $3
WHERE event_id = $1 AND seat_code IN (SELECT seat_code FROM picked)
RETURNING seat_code;

<span class="tok-comment">-- 2D. Soundcheck studios: half-open [starts_at, ends_at) exclusion constraint</span>
ALTER TABLE studio_bookings
  ADD CONSTRAINT studio_no_overlap
  EXCLUDE USING gist (studio_id WITH =, tstzrange(starts_at, ends_at, '[)') WITH &amp;&amp;)
  WHERE (status IN ('HELD', 'CONFIRMED'));</code></pre>

<p>Now look at the four core implementation blocks from <code>chay/sysd-9-5-lab/02-loi-giai-tham-khao.mjs</code> that turn every <code>FAIL</code> into <code>PASS</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpts from chay/sysd-9-5-lab/02-loi-giai-tham-khao.mjs</span>
<span class="tok-comment">// 1) 2-bit bitset encoder: packs 4 seats per byte (00=AVAIL, 01=HELD, 10=SOLD, 11=BLOCKED)</span>
const bitsetBuf = Buffer.alloc(Math.ceil(totalMapSeats / 4));
for (let i = 0; i &lt; totalMapSeats; i++) {
  const byteIdx = (i * 2) &gt;&gt; 3;
  const bitShift = (i * 2) &amp; 7;
  bitsetBuf[byteIdx] |= (seatStatuses[i] &amp; 0b11) &lt;&lt; bitShift;
}

<span class="tok-comment">// 2) Sharded GA conditional UPDATE + hold_allocations tracking in the SAME transaction (single &amp; coalesced)</span>
db2.exec('BEGIN IMMEDIATE');
const row = db2.prepare(
  &#96;UPDATE ga_buckets SET available = available - ?, held = held + ? WHERE pool_id='GA-FEST' AND bucket_no=? AND available &gt;= ? RETURNING available&#96;
).get(qty, qty, b, qty);
if (row) {
  db2.prepare(&#96;INSERT INTO hold_allocations(hold_id, pool_id, bucket_no, qty, status) VALUES (?, 'GA-FEST', ?, ?, 'HELD')&#96;).run(holdId, b, qty);
  db2.exec('COMMIT');
} else { db2.exec('ROLLBACK'); }

<span class="tok-comment">// 3) Safe HMAC-SHA256 verification with kid lookup, timingSafeEqual, and malformed-token catch</span>
function verifyToken(token, activeKeys, nowSec) {
  try {
    const parts = String(token).split('.');
    if (parts.length !== 2) return { ok: false, code: '400_MALFORMED_TOKEN' };
    const [b64, sig] = parts;
    const payload = JSON.parse(Buffer.from(b64, 'base64url').toString('utf8'));
    if (!payload || typeof payload.kid !== 'string' || !Object.hasOwn(activeKeys, payload.kid)) {
      return { ok: false, code: '403_REVOKED_OR_UNKNOWN_KID' };
    }
    const expected = createHmac('sha256', activeKeys[payload.kid]).update(b64).digest('base64url');
    const a = Buffer.from(sig), b = Buffer.from(expected);
    if (a.length !== b.length || !timingSafeEqual(a, b)) return { ok: false, code: '403_INVALID_SIGNATURE' };
    if (typeof payload.exp === 'number' &amp;&amp; nowSec &gt; payload.exp) return { ok: false, code: '410_ADMISSION_EXPIRED' };
    return { ok: true, payload };
  } catch { return { ok: false, code: '400_MALFORMED_TOKEN' }; }
}

<span class="tok-comment">// 4) Mini-Saga late-payment compensation: NEVER overwrite buyer B; enqueue Outbox + ledger in 1 TX</span>
db4.prepare(&#96;UPDATE booking_sagas SET state='COMPENSATING_REFUND' WHERE saga_id=?&#96;).run(sagaId);
postLedger(&#96;LATE_IN:&#36;{attemptId}&#96;, 'asset:gateway_cash', 'liability:refund_clearing', amountVnd);
db4.prepare(&#96;INSERT OR IGNORE INTO outbox_events(idempotency_key, saga_id, amount_vnd, status) VALUES (?, ?, ?, 'PENDING')&#96;)
  .run(&#96;refund:&#36;{attemptId}&#96;, sagaId, amountVnd);</code></pre>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1 · Webhook arrives</span><span class="lz-t">Inbox Deduplication</span><span class="lz-d">INSERT OR IGNORE into webhook_inbox stops duplicate gateway deliveries before touching inventory or ledger.</span></div>
  <div class="lz-step"><span class="lz-k">2 · Check deadline</span><span class="lz-t">On-Time or Grace Window</span><span class="lz-d">If nowSec &lt;= db_expires_at (UI 8m + 60s server grace), confirm seat and book revenue:ticket_sales cleanly.</span></div>
  <div class="lz-step"><span class="lz-k">3 · Expired hold</span><span class="lz-t">Re-Acquire or Compensate</span><span class="lz-d">If seat is still AVAILABLE and policy is REACQUIRE_IF_FREE, reclaim atomically; if buyer B already owns it (or ALWAYS_REFUND), NEVER overwrite B.</span></div>
  <div class="lz-step"><span class="lz-k">4 · Outbox Worker</span><span class="lz-t">Retry 503 vs Dead-Letter</span><span class="lz-d">Call refund API with Idempotency-Key: refund:&lt;attempt_id&gt;; retry transient 503s, escalate CARD_CLOSED_PERMANENT straight to DEAD_LETTER &amp; MANUAL_REVIEW.</span></div>
</div>

<p>Run the full reference solution under both the default profile and the 2.5×–3× stress profile (real single-run output measured on macOS arm64, Node v26.8.1):</p>

<pre><code class="language-bash"><span class="tok-comment"># 1) Default StagePass profile (120k waiting, 30k tickets, 10 GA buckets, REACQUIRE_IF_FREE)</span>
node chay/sysd-9-5-lab/02-loi-giai-tham-khao.mjs

<span class="tok-comment"># 2) 2.5x-3x stress profile (300k waiting, 75k tickets, 20 GA buckets, 4.5x gateway slowdown, ALWAYS_REFUND)</span>
SP_WAITING_USERS=300000 SP_VIP_SEATS=45000 SP_GA_TICKETS=30000 SP_GA_BUCKETS=20 SP_TOTAL_HOLDS=200000 SP_PEAK_REFUND_S=50 SP_REFUND_WORKERS=96 SP_SLOWDOWN=4.5 SP_LATE_POLICY=ALWAYS_REFUND node chay/sysd-9-5-lab/02-loi-giai-tham-khao.mjs</code></pre>

<div class="out">=== STAGEPASS (stagepass.vn) — LOI GIAI THAM KHAO LAB 9 (4 CUA XAC MINH) ===
Cau hinh: waiting=120,000 | VIP=18,000 | GA=12,000 (10 buckets) | latePolicy=REACQUIRE_IF_FREE

[CUA 1 · 9.1] Uoc luong lai, nen bitset 2-bit/ghe, Best-Available &amp; giu cho co han
  Little DB pool: truoc L=144.0/100 (TRAN!) -&gt; sau phong cho (300/p) L=0.19/100 (0.2% pool)
  Chi phi/thang: $2,850 -&gt; $485 (tiet kiem 83.0%)
  So do 30,000 cho gzip: JSON 95.8 KiB (11.3 Gbps) vs Bitset 2-bit 6.42 KiB (0.76 Gbps) -&gt; nho hon 14.9x
  Mo phong 2.500 khach / 150 ghe: tu bam cache cu ban 150/150 mat 875 ghi (725 loi 409) vs Best-Available=150 ghi (0 loi 409)
  SQLite Hold Cap (4/user): bot giu=4, bi chan=6 | Lazy VIP-01=HELD | Sweeper thu hoi=3 | Bao toan=9+1+0=10 (true)
  =&gt; TRANG THAI CUA 1: PASS

[CUA 2 · 9.2] 4 co che chong ban trung chay that tren node:sqlite
  2A Partial UNIQUE: chan trung=true | lich su VIP-01=2 dong (active=1) | Dua 2 worker_threads that: thang=1, bi chan=1, active=1
  2B GA 10 buckets (100 ve): ok=33 don (99 ve), coalesced=3, tu choi=87 | hold_allocations=39 dong (confirm don gop 2 bucket, lech=0) | av(1)+hd(97)+sd(2)=100 | CHECK am=true
  2C SKIP LOCKED (mo phong kich ban MVCC + SQLite audit): 20 nhom (40 ghe, 0 trung ghe), bo qua 138 luot mo phong (CHUA kiem deadlock that; xem Thu thach 1, PostgreSQL 17)
  2D Exclusion [start,end): ST-1=201_OK, ST-2(overlap)=409_OVERLAP, ST-3(giap bien)=201_OK, ST-4(khac phong)=201_OK, ST-5(rong)=400_INVALID_RANGE, ST-6(sau huy)=201_OK | chong cheo=0
  =&gt; TRANG THAI CUA 2: PASS

[CUA 3 · 9.3] Phong cho ao, Token HMAC 2 pha, Chong bot khong chan oan NAT &amp; AIMD
  3A Little &amp; Poll: admit=300/p | Poll origin: 60,000 req/s -&gt; 8.0 req/s (giam 7,500x nho 40 Edge PoP cache 5s)
  3B HMAC 2 pha: poll=200_POLL_0DB, sua seq=403_INVALID_SIGNATURE, rac=400_MALFORMED_TOKEN, ban ve=403_BINDING_MISMATCH, dung1=200_ADMITTED_ONCE, replay=409_PASS_ALREADY_USED, hetHan=410_ADMISSION_EXPIRED, k2=200_K2_OK, thuHoiK1=403_REVOKED_OR_UNKNOWN_KID
  3B Benchmark node:crypto 1 luong (20,000 luot): 58.3 ms -&gt; 342,974 verify/s
  3C Bot 4 tang: SV NAT vao MAIN=40/40 (0.0% chan oan) | chan curl=30/30 | chan replay=19/19 | chan multi-tab=14/14 | DC-&gt;SLOW_SHADOW=25/25
  3D AIMD (cong cham 3.5x): Static 5xx=200, avgSlowP99=2479ms (20/60 tick) vs AIMD 5xx=11, avgSlowP99=305ms (7/60 tick)
  =&gt; TRANG THAI CUA 3: PASS

[CUA 4 · 9.4] Ngan sach TTL, Mini-Saga + Outbox hoan tien tu dong &amp; Phong tap 2 han
  4A TTL Dong bo (Cong &lt;= UI &lt; DB): tre giam 20.0x (2,000 -&gt; 100 ca) | phi khong hoan 54,000,000 -&gt; 2,700,000 VND
  4A Refund Worker (W=1500ms, peak=20/s): 40 worker dat 26.7/s (can L=30.0 -&gt; safe=true)
  4B Mini-Saga 6 ca: SG-01=CONFIRMED_ON_TIME (dup=DUPLICATE_WEBHOOK_IGNORED), SG-02=CONFIRMED_IN_GRACE_WINDOW, swept=3, SG-03=LATE_PAY_REACQUIRED-&gt;LATE_PAY_REACQUIRED, SG-05=CONFIRMED_ON_TIME, SG-04=COMPENSATING_REFUND_QUEUED-&gt;REFUNDED (VIP-A04 owner=giang), SG-06=COMPENSATING_REFUND_QUEUED-&gt;MANUAL_REVIEW
  4C Outbox &amp; So cai: outbox=2 (DONE=1, DLQ=1) | Studio 2-han timeout=1 (escrow=0) | DEBIT=13,000,000 = CREDIT=13,000,000 | Drift=0 | refund_clearing=1,500,000 VND
  =&gt; TRANG THAI CUA 4: PASS

TONG KET KIEM TOAN STAGEPASS: 4/4 CUA DAT | Double-booking=0 | Studio-overlap=0 | Ledger-Drift=0 | ALL_PASS=true</div>

<p>Now inspect the <strong>2.5×–3× stress profile</strong> (<code>300,000</code> waiting fans, <code>75,000</code> seats, <code>20</code> GA buckets, <code>4.5×</code> gateway slowdown, and <code>ALWAYS_REFUND</code> policy): notice how <code>SG-03</code> cleanly shifts from <code>LATE_PAY_REACQUIRED</code> to <code>COMPENSATING_REFUND_QUEUED-&gt;REFUNDED</code>, total Outbox jobs rise from <code>2</code> to <code>3</code> (<code>DONE=2, DLQ=1</code>), AIMD slices 5xx errors from <code>300</code> down to <code>17</code> and average slow-window p99 from <code>4,439 ms</code> to <code>493 ms</code>, while every invariant holds with <code>Drift=0</code>:</p>

<div class="out">=== STAGEPASS (stagepass.vn) — LOI GIAI THAM KHAO LAB 9 (4 CUA XAC MINH) ===
Cau hinh: waiting=300,000 | VIP=45,000 | GA=30,000 (20 buckets) | latePolicy=ALWAYS_REFUND

[CUA 1 · 9.1] Uoc luong lai, nen bitset 2-bit/ghe, Best-Available &amp; giu cho co han
  Little DB pool: truoc L=360.0/100 (TRAN!) -&gt; sau phong cho (300/p) L=0.19/100 (0.2% pool)
  Chi phi/thang: $2,850 -&gt; $485 (tiet kiem 83.0%)
  So do 75,000 cho gzip: JSON 239.2 KiB (70.5 Gbps) vs Bitset 2-bit 15.95 KiB (4.70 Gbps) -&gt; nho hon 15.0x
  Mo phong 2.500 khach / 150 ghe: tu bam cache cu ban 150/150 mat 875 ghi (725 loi 409) vs Best-Available=150 ghi (0 loi 409)
  SQLite Hold Cap (4/user): bot giu=4, bi chan=6 | Lazy VIP-01=HELD | Sweeper thu hoi=3 | Bao toan=9+1+0=10 (true)
  =&gt; TRANG THAI CUA 1: PASS

[CUA 2 · 9.2] 4 co che chong ban trung chay that tren node:sqlite
  2A Partial UNIQUE: chan trung=true | lich su VIP-01=2 dong (active=1) | Dua 2 worker_threads that: thang=1, bi chan=1, active=1
  2B GA 20 buckets (200 ve): ok=67 don (200 ve), coalesced=7, tu choi=173 | hold_allocations=80 dong (confirm don gop 2 bucket, lech=0) | av(0)+hd(198)+sd(2)=200 | CHECK am=true
  2C SKIP LOCKED (mo phong kich ban MVCC + SQLite audit): 20 nhom (40 ghe, 0 trung ghe), bo qua 138 luot mo phong (CHUA kiem deadlock that; xem Thu thach 1, PostgreSQL 17)
  2D Exclusion [start,end): ST-1=201_OK, ST-2(overlap)=409_OVERLAP, ST-3(giap bien)=201_OK, ST-4(khac phong)=201_OK, ST-5(rong)=400_INVALID_RANGE, ST-6(sau huy)=201_OK | chong cheo=0
  =&gt; TRANG THAI CUA 2: PASS

[CUA 3 · 9.3] Phong cho ao, Token HMAC 2 pha, Chong bot khong chan oan NAT &amp; AIMD
  3A Little &amp; Poll: admit=300/p | Poll origin: 150,000 req/s -&gt; 8.0 req/s (giam 18,750x nho 40 Edge PoP cache 5s)
  3B HMAC 2 pha: poll=200_POLL_0DB, sua seq=403_INVALID_SIGNATURE, rac=400_MALFORMED_TOKEN, ban ve=403_BINDING_MISMATCH, dung1=200_ADMITTED_ONCE, replay=409_PASS_ALREADY_USED, hetHan=410_ADMISSION_EXPIRED, k2=200_K2_OK, thuHoiK1=403_REVOKED_OR_UNKNOWN_KID
  3B Benchmark node:crypto 1 luong (20,000 luot): 58.6 ms -&gt; 341,295 verify/s
  3C Bot 4 tang: SV NAT vao MAIN=40/40 (0.0% chan oan) | chan curl=30/30 | chan replay=19/19 | chan multi-tab=14/14 | DC-&gt;SLOW_SHADOW=25/25
  3D AIMD (cong cham 4.5x): Static 5xx=300, avgSlowP99=4439ms (20/60 tick) vs AIMD 5xx=17, avgSlowP99=493ms (8/60 tick)
  =&gt; TRANG THAI CUA 3: PASS

[CUA 4 · 9.4] Ngan sach TTL, Mini-Saga + Outbox hoan tien tu dong &amp; Phong tap 2 han
  4A TTL Dong bo (Cong &lt;= UI &lt; DB): tre giam 20.0x (5,000 -&gt; 250 ca) | phi khong hoan 135,000,000 -&gt; 6,750,000 VND
  4A Refund Worker (W=1500ms, peak=50/s): 96 worker dat 64.0/s (can L=75.0 -&gt; safe=true)
  4B Mini-Saga 6 ca: SG-01=CONFIRMED_ON_TIME (dup=DUPLICATE_WEBHOOK_IGNORED), SG-02=CONFIRMED_IN_GRACE_WINDOW, swept=3, SG-03=COMPENSATING_REFUND_QUEUED-&gt;REFUNDED, SG-05=CONFIRMED_ON_TIME, SG-04=COMPENSATING_REFUND_QUEUED-&gt;REFUNDED (VIP-A04 owner=giang), SG-06=COMPENSATING_REFUND_QUEUED-&gt;MANUAL_REVIEW
  4C Outbox &amp; So cai: outbox=3 (DONE=2, DLQ=1) | Studio 2-han timeout=1 (escrow=0) | DEBIT=14,500,000 = CREDIT=14,500,000 | Drift=0 | refund_clearing=1,500,000 VND
  =&gt; TRANG THAI CUA 4: PASS

TONG KET KIEM TOAN STAGEPASS: 4/4 CUA DAT | Double-booking=0 | Studio-overlap=0 | Ledger-Drift=0 | ALL_PASS=true</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Relying on a Redis lock or aligned UI == DB TTL without a database constraint and compensation path.</strong> Redis TTL can expire during a garbage-collection pause or network hiccup, letting two requests hit PostgreSQL together; and even with perfect locks, a customer who enters their OTP at <code>07:59</code> can trigger a bank webhook at <code>08:25</code> after your sweeper already resold the seat. Redis and Edge Waiting Rooms are traffic shapers, NEVER your sole source of truth — the database constraint is your final wall, and the Mini-Saga Outbox is your safety net for late money.</p></div>

<h3>What if… &amp; Attacker’s perspective: 4 failure and abuse drills</h3>
<ul>
  <li><strong>Attacker drill 1 — Queue-pass reselling &amp; token forgery:</strong> Scalpers harvest early <code>ADMITTED</code> tokens with low <code>seq</code> numbers and sell the checkout URL on Telegram. Because Gate 3 signs tokens with HMAC-SHA256 (blocking <code>seq</code> edits with <code>403_INVALID_SIGNATURE</code>), binds each pass to <code>userId + fp</code> (blocking another device with <code>403_BINDING_MISMATCH</code>), and marks <code>jti</code> consumed once in SQLite/PostgreSQL (<code>409_PASS_ALREADY_USED</code>), reselling links fails outright.</li>
  <li><strong>Attacker drill 2 — Inventory hoarding (denial-of-inventory) &amp; negative quantity injection:</strong> A competitor spins up accounts to hold VIP seats for 8 minutes without paying, or sends <code>qty = -5</code> to inflate GA stock. Gate 1 caps simultaneous active holds per account (and in production caps confirmed + active tickets per user/device/card per event), while Gate 2 validates positive integer inputs AND backs GA buckets with <code>CHECK (available &gt;= 0)</code> and <code>CHECK (available + held + sold = total)</code>.</li>
  <li><strong>What if the sweeper and a late webhook arrive in the exact same millisecond?</strong> Both run inside ACID transactions touching the same <code>booking_sagas</code> and <code>seats</code> rows. Whichever commits first wins deterministically: if the webhook commits first inside the Grace Window, the sweeper sees <code>state = 'CONFIRMED_IN_GRACE_WINDOW'</code> and skips it; if the sweeper commits first, the webhook sees <code>EXPIRED</code> and either re-acquires cleanly (if free and allowed) or enqueues an atomic refund without touching buyer B.</li>
  <li><strong>What if your Refund Worker crashes right after calling the bank API and before updating <code>outbox_events</code>?</strong> When the worker restarts (just like container crashes on a single VPS), it retries with the exact same deterministic key <code>Idempotency-Key: refund:&lt;attempt_id&gt;</code>. The gateway recognizes the key, returns the original refund result instead of sending money twice, and the worker settles <code>DONE</code> cleanly (noting Stripe’s ~24h idempotency retention window, beyond which workers query gateway status first).</li>
</ul>

<h3>🚀 Stretch challenges (for learners who want to go further)</h3>
<ol>
  <li><strong>Real multi-session PostgreSQL 17 lock, deadlock &amp; exclusion lab:</strong> Start a local <code>postgres:17</code> Docker container, run the DDL from the reference solution above, open two <code>psql</code> terminals side by side, and prove: (a) <code>SELECT ... FOR UPDATE SKIP LOCKED</code> hands out different rows with zero wait while plain <code>FOR UPDATE</code> blocks, (b) locking multiple rows in <code>ORDER BY seat_code ASC</code> yields <strong>0 deadlocks</strong> under real concurrent sessions whereas reversed AB-BA order triggers a real PostgreSQL deadlock error (SQLSTATE <code>40P01</code>), and (c) <code>EXCLUDE USING gist</code> rejects overlapping soundcheck bookings with SQLSTATE <code>23P01</code>. Inspect active locks with <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-7-4-khoa">Systematic Debugging 7.4 (pg_locks)</a>.</li>
  <li><strong>Edge Worker Web Crypto + Redis Lua frontier:</strong> Port Gate 3’s <code>verifyToken</code> from Node’s <code>node:crypto</code> to Web Crypto (<code>crypto.subtle.verify</code>) for Cloudflare Workers, and write a Redis Lua script that advances the admitted <code>frontier</code> (the highest queue sequence number <code>seq</code> currently allowed into checkout) atomically while enforcing AIMD step bounds.</li>
  <li><strong>Chaos test the Sweeper vs Webhook race:</strong> Extend <code>02-loi-giai-tham-khao.mjs</code> to randomly shuffle webhook arrival timestamps around <code>ui_expires_at</code> and <code>db_expires_at</code> across <code>500</code> synthetic sagas and assert that <code>Double-booking === 0</code> and <code>Ledger-Drift === 0</code> across 100 random seeds.</li>
</ol>

<h3>🛠 Course Project Milestone 9: Booking, Anti-Double-Booking, Waiting Room &amp; Mini-Saga Architecture + ADR-010</h3>
<p>Extend your existing <code>my-system-design-portfolio/</code> Git repository (tagged <code>milestone-8</code> in <a href="/courses/system-design/learn?lessonSlug=sysd-8-5-lab">Lab 8</a>) by designing and prototyping the complete <strong>flash-sale / contention booking, database exclusion/locking, admission control, and Mini-Saga compensation architecture</strong> for the <strong>course-long topic you registered in <a href="/courses/system-design/learn?lessonSlug=sysd-0-8-bat-dau-tai-day">Lesson 0.8</a></strong>:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 · docs/09-ticket-booking-and-sagas.md</span><span class="lz-v">Complete Chapter 9 design doc for your topic: peak contention math (Little’s Law &amp; payload budget), database concurrency strategy (Partial UNIQUE, Conditional UPDATE buckets, SKIP LOCKED, or EXCLUDE USING gist for time intervals), waiting-room / admission-control design (token signing, NAT-safe bot defense, AIMD), and Mini-Saga state machine with aligned TTLs and Outbox compensation.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · prototypes/09-chapter9-booking-saga.mjs</span><span class="lz-v">Runnable Node.js prototype (<code>node:sqlite</code> + <code>node:crypto</code> + <code>node:zlib</code>) proving all four Chapter 9 gates using your own topic’s entities, prices/deposits, time slots, and contention spikes.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · prototypes/09-chapter9-booking-saga.txt</span><span class="lz-v">Verbatim terminal outputs captured from both your default scale run and a 2.5×–3× stress run showing <code>0</code> double-bookings, <code>0</code> overlapping intervals, and <code>Drift = 0</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 · docs/12-adrs/010-booking-locks-waiting-room-and-sagas.md</span><span class="lz-v">One-page Architecture Decision Record (ADR) listing every shortcut you explicitly rejected (check-then-insert, Redis-only locks, raw JSON seat maps, hard IP bans, misaligned <code>UI == DB &lt; Gateway</code> TTLs, calling refund APIs inside webhook DB transactions) plus concrete numeric thresholds to revisit each decision.</span></div>
</div>

<p><strong>What Milestone 9 means for each registered topic:</strong></p>
<table>
  <thead>
    <tr><th>Registered topic (from Lesson 0.8)</th><th>Inventory &amp; DB Locks (9.1–9.2)</th><th>Waiting Room &amp; Bot Defense (9.3)</th><th>Mini-Saga &amp; Compensation (9.4)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. LabFlow AI at scale (Default)</strong></td><td>Half-open <code>[starts_at, ends_at)</code> <code>EXCLUDE USING gist</code> for lab rooms &amp; oscilloscopes/AIoT kits; sharded GA buckets for consumable kit pools across 50 universities</td><td>Pre-semester lab-slot registration rush: HMAC queue tokens + NAT-safe bot scoring so entire university dorm Wi-Fi subnets are never falsely blocked</td><td>Two-deadline LabFlow saga: 10-min deposit hold + 120-min instructor approval timeout; rejection or timeout atomically releases the lab room and refunds <code>liability:deposit_escrow</code></td></tr>
    <tr><td><strong>2. Online learning &amp; student community</strong></td><td>Limited-seat live workshops &amp; mentor 1-on-1 slots: Partial <code>UNIQUE</code> per workshop seat, <code>EXCLUDE USING gist</code> per mentor calendar, sharded buckets for flash-sale coupon codes</td><td>Course flash-sale launch waiting room at Cloudflare edge + one-time <code>jti</code> pass + AIMD when VNPay/Stripe latency spikes</td><td>Enrolment hold → payment → confirm Mini-Saga with 60s server grace window and automatic Outbox refund if late webhook arrives after the last workshop seat was sold</td></tr>
    <tr><td><strong>3. Event ticketing &amp; clinic booking</strong></td><td>2-bit compressed venue seat map, Best-Available <code>SKIP LOCKED</code> group seating, sharded GA buckets for concerts, and <code>EXCLUDE USING gist</code> for doctor appointment slots</td><td>Full two-phase HMAC waiting room (pre-queue lottery → <code>ADMITTED</code> pass), 4-layer bot gate, and AIMD admission throttling</td><td>Aligned <code>Gateway ≤ UI &lt; DB</code> deadlines, 6-case late-payment Mini-Saga (<code>REACQUIRE_IF_FREE</code> vs <code>ALWAYS_REFUND</code>), and automated Outbox refund + <code>DEAD_LETTER</code> escalation</td></tr>
    <tr><td><strong>4. Multi-restaurant food delivery &amp; table booking</strong></td><td>Flash-deal limited portions via sharded <code>UPDATE ... WHERE available &gt;= qty</code> buckets + <code>EXCLUDE USING gist</code> for restaurant table time slots</td><td>Noon peak &amp; holiday promo waiting room with edge-cached queue status + multi-tab/bot voucher hoarding cap per account</td><td>Table-deposit &amp; limited-dish hold Mini-Saga: late payment or restaurant rejection compensates stock and refunds cleanly via Outbox + idempotency key</td></tr>
    <tr><td><strong>5. Multi-user URL shortener &amp; file sharing</strong></td><td>Custom vanity-slug reservation holds with Partial <code>UNIQUE</code> + TTL expiration and limited-seat team promo allocations via conditional updates</td><td>API burst admission control with signed queue tokens + NAT-safe scoring + AIMD protecting origin PostgreSQL during viral link storms</td><td>Vanity-domain purchase / plan upgrade hold → payment → confirm saga with automatic Outbox refund on late webhook after slug expiry</td></tr>
    <tr><td><strong>6. Self-chosen topic (e.g. SWP391)</strong></td><td>Identify your scarcest resource (seat, room, time slot, stock unit) and protect it with the right Gate 2 DB constraint + timed hold cap</td><td>Design burst admission control (edge queue or token-gated queue + NAT-safe anti-abuse + AIMD) sized with Little’s Law</td><td>Model your multi-step hold → pay/approve → confirm flow as a Mini-Saga with aligned TTLs, Outbox compensation, and <code>ADR-010</code></td></tr>
  </tbody>
</table>

<p>Your repository tree after Milestone 9 (illustrative structure — not executed by Node):</p>
<pre><code class="language-text">my-system-design-portfolio/
  README.md                                                      # Update with Milestone 9 summary + link to ADR-010
  docs/
    00-requirements-and-slos.md                                  # From Milestone 0
    ...
    08-payments-and-wallets.md                                   # From Milestone 8
    09-ticket-booking-and-sagas.md                               # NEW: Flash-sale math, 4 DB locks, Waiting Room &amp; Mini-Saga
    12-adrs/
      001-stage1-single-vps-r2.md                                # From Milestone 0
      ...
      009-payments-ledger-idempotency-and-risk.md                # From Milestone 8
      010-booking-locks-waiting-room-and-sagas.md                # NEW: Rejected shortcuts + numeric revisit thresholds
  prototypes/
    00-chapter0-audit.mjs                                        # From Milestone 0
    ...
    08-chapter8-payments-wallets.mjs                             # From Milestone 8
    09-chapter9-booking-saga.mjs                                 # NEW: Runnable 4-gate Chapter 9 audit for your topic
    09-chapter9-booking-saga.txt                                 # NEW: Real terminal output (default + stress)</code></pre>

<div class="callout ok"><p><strong>🎯 Done when (Milestone 9):</strong></p>
<ul>
  <li>Your repo contains <code>docs/09-ticket-booking-and-sagas.md</code>, <code>docs/12-adrs/010-booking-locks-waiting-room-and-sagas.md</code>, and <code>prototypes/09-chapter9-booking-saga.mjs</code> + <code>.txt</code>.</li>
  <li>Your prototype runs cleanly on <code>node:sqlite</code> + <code>node:crypto</code> + <code>node:zlib</code> and verifies all 4 gates under both default and 2.5×–3× stress load with <code>Double-booking=0</code>, <code>Studio-overlap=0</code> (or your equivalent interval invariant), and <code>Ledger-Drift=0</code>.</li>
  <li><code>ADR-010</code> explicitly documents every rejected shortcut with numeric revisit thresholds, and you have tagged the commit with <code>git tag milestone-9</code>.</li>
</ul></div>

<h3>How teams do this at work</h3>
<p>Production engineering teams treat flash-sale booking systems as <strong>defense-in-depth pipelines</strong> where no single layer is trusted alone. Look at real industry lessons: during the Ticketmaster Taylor Swift tour presale on 15/11/2022, massive fan and bot demand overwhelmed queues and checkout infrastructure (documented qualitatively — without unverified request counts), forcing cancellation of the public on-sale; during Slack’s global outage on 22/02/2022 (official postmortem <em>"Slack’s Incident on 2-22-22"</em>, Slack Engineering, 26/04/2022), engineers stopped a cascading database melt by throttling client boot traffic at the API admission boundary to protect already-connected users. On a real single-VPS stack like <code>cuongthai.com</code> (<code>Cloudflare → nginx → Docker Compose</code> on 6 GB RAM with Express/TypeScript, PostgreSQL/Prisma, Redis, and R2), the exact same principles directly match operational incidents already encountered: in <code>cuongthai.com</code>’s operational logs, Cloudflare cuts long-running requests past <code>~100–125 seconds</code> with HTTP 524 (check Cloudflare’s Error 524 documentation for exact plan-level origin timeout limits — so payment holds and refunds MUST run asynchronously via webhooks and Outbox workers, never blocking HTTP requests); the desktop-release race of 19–20/08/2026 proved that queue-only <code>concurrency:</code> does NOT block duplicate executions without a hard final-layer guard (the exact role of Partial <code>UNIQUE</code> and <code>EXCLUDE USING gist</code>); the 06/07/2026 container race (<code>Exited (137)</code>) and 18/08/2026 7-minute <code>502</code> outage prove why transactional Outbox + idempotent retries are mandatory; and CT Work’s 60-second lease sweeper mirrors timed hold reclamation. For companion backend patterns, see <a href="/courses/spring-boot/learn?lessonSlug=sb-14-4-outbox">Spring Boot 14.4 (Outbox)</a> and <a href="/courses/nestjs/learn?lessonSlug=nst-12-3-dat-lich">NestJS 12.3 (Conflict-free booking)</a>; deeper load-testing and distributed-saga internals will be covered in <a href="/courses/performance-load-testing">Performance &amp; Load Testing</a>, <a href="/courses/distributed-systems">Distributed Systems</a>, <a href="/courses/ddos-protection">DDoS Protection</a>, and <a href="/courses/online-payments">Online Payments</a> as those courses complete.</p>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] "Why isn’t checking <code>SELECT COUNT(*)</code> before <code>INSERT</code> inside an Express route enough to prevent double-booking?"</strong><br>
  <em>Sample answer:</em> Between the <code>SELECT</code> and the <code>INSERT</code>, Node’s event loop awaits I/O while a second request reads the exact same "available" row and both insert successfully. You must push enforcement into the database via a Partial <code>UNIQUE</code> index, atomic conditional <code>UPDATE ... WHERE available &gt;= qty</code>, or <code>EXCLUDE USING gist</code> for time intervals.<br>
  <em>Follow-up "why":</em> "Why use a Partial <code>UNIQUE</code> index instead of a regular <code>UNIQUE(event_id, seat_code)</code>?" — Because a regular <code>UNIQUE</code> forces you to delete or overwrite expired holds, destroying audit history; a Partial <code>UNIQUE ... WHERE status IN ('HELD','CONFIRMED')</code> lets expired rows stay while still guaranteeing at most one active owner.<br>
  <em>Common mistake:</em> Answering "use a JavaScript mutex/Map in Node" — which immediately breaks the moment you run two containers behind nginx.</li>

  <li><strong>[1–2 years] "Your concert has 12,000 standing GA tickets and 100,000 fans clicking Buy at 10:00. Updating one inventory row serializes everything. How do you fix it, and what new bug does your fix create?"</strong><br>
  <em>Sample answer:</em> Split the single GA row into <code>N</code> sharded buckets (e.g., 10–20 rows) and run atomic <code>UPDATE ga_buckets SET available = available - $qty WHERE bucket_no = $b AND available &gt;= $qty RETURNING available</code> with <code>CHECK (available &gt;= 0)</code>. The new edge case is <strong>end-of-stock fragmentation</strong> (e.g., 4 buckets with 1 ticket each when a user buys 3), solved by an ordered multi-bucket coalescing transaction (<code>ORDER BY bucket_no ASC</code> to prevent deadlocks).<br>
  <em>Follow-up "why":</em> "Why not optimistic locking with a <code>version</code> column instead?" — Under heavy contention on a hot counter, <code>WHERE version = $v</code> causes massive retry storms, whereas <code>WHERE available &gt;= $qty</code> succeeds for every concurrent buyer as long as stock remains.<br>
  <em>Common mistake:</em> Forgetting to record which <code>bucket_no</code> was deducted on the hold, causing confirm/sweeper jobs to credit or release the wrong bucket — which is why our Gate 2B reference solution writes every <code>(hold_id, pool_id, bucket_no, qty)</code> row into <code>hold_allocations</code> in the same transaction (both single-bucket and coalesced paths).</li>

  <li><strong>[2–3 years] "How do you stop scalper bots in a virtual waiting room without locking out 200 university students sharing one campus Wi-Fi IP?"</strong><br>
  <em>Sample answer:</em> Never use hard IP bans as a sole gate. Combine pre-registration (<code>PRIMARY KEY (event_id, user_id)</code>), single-use invisible challenges (like Turnstile verified server-side), low risk weight for shared residential/NAT IPs, and silent routing of high-risk datacenter traffic into a <code>SLOW_SHADOW</code> lane while binding signed <code>ADMITTED</code> tokens to <code>userId + fp</code> and one-time <code>jti</code>.<br>
  <em>Follow-up "why":</em> "Why cache queue-status polling at Edge PoPs instead of hitting Redis directly?" — At 120,000–300,000 waiting users polling every 2 seconds, origin traffic hits 60,000–150,000 req/s; caching status for 5s across 40 Edge PoPs drops origin load to just <code>8 req/s</code>.<br>
  <em>Common mistake:</em> Verifying CAPTCHA only in the React frontend or putting unsigned base64 sequence numbers in cookies.</li>

  <li><strong>[Senior / Staff] "Walk me through what happens when a payment gateway webhook confirms money 90 seconds AFTER our hold expired and the seat was already sold to buyer B."</strong><br>
  <em>Sample answer:</em> First, prevent most cases up front by enforcing <code>Gateway TTL ≤ UI TTL &lt; DB TTL</code> (giving a server-side Grace Window). For the remaining tail, deduplicate via <code>webhook_inbox</code>, NEVER overwrite buyer B’s confirmed seat, atomically transition the late saga to <code>COMPENSATING_REFUND</code>, book <code>DEBIT asset:gateway_cash / CREDIT liability:refund_clearing</code>, and insert an <code>outbox_events</code> row with deterministic <code>Idempotency-Key: refund:&lt;attempt_id&gt;</code>. An asynchronous Refund Worker sized via Little’s Law retries transient 5xx with backoff+jitter and escalates permanent errors like <code>CARD_CLOSED_PERMANENT</code> straight to <code>DEAD_LETTER</code> and <code>MANUAL_REVIEW</code>.<br>
  <em>Follow-up "why":</em> "Why not call the refund API directly inside the webhook handler?" — Holding a DB transaction open across external HTTP stalls your pool and risks Cloudflare 524 timeouts; if the container crashes mid-call, the customer’s money vanishes with no durable Outbox record.<br>
  <em>Common mistake:</em> Refunding inside the webhook without an idempotency key or forgetting to distinguish permanent card errors from transient 503s.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
  <li>Run the starter script <code>node chay/sysd-9-5-lab/01-khung-bat-dau.mjs</code> and record all 4 <code>FAIL</code> metrics (DB pool ratio, gzipped JSON seat-map size, VIP/GA/Studio corruption, and Refund Worker deficit).</li>
  <li>Run the reference solution <code>node chay/sysd-9-5-lab/02-loi-giai-tham-khao.mjs</code> and compare every gate’s <code>PASS</code> numbers against the starter output.</li>
  <li>Run a custom policy + tighter-cap drill with environment overrides:<br>
  <code>SP_MAX_HOLD_USER=2 SP_GA_BUCKETS=5 SP_SLOWDOWN=5 SP_LATE_POLICY=ALWAYS_REFUND node chay/sysd-9-5-lab/02-loi-giai-tham-khao.mjs</code><br>
  Verify how bot holds drop to <code>2</code> (<code>8</code> blocked), the real 2-thread SQLite race ends with <code>1</code> winner and <code>1</code> blocked, GA runs <code>5</code> buckets (<code>50</code> tickets, <code>2</code> coalesced, <code>hold_allocations=20</code> with <code>lech=0</code>), AIMD cuts 5xx from <code>340</code> to <code>20</code> under a <code>5×</code> slowdown, and <code>SG-03</code> switches to <code>COMPENSATING_REFUND_QUEUED-&gt;REFUNDED</code> with <code>outbox=3 (DONE=2, DLQ=1)</code> and <code>Drift=0</code>.</li>
  <li>Scaffold your Milestone 9 files (<code>docs/09-ticket-booking-and-sagas.md</code>, <code>docs/12-adrs/010-booking-locks-waiting-room-and-sagas.md</code>, and <code>prototypes/09-chapter9-booking-saga.mjs</code>) inside <code>my-system-design-portfolio/</code>, run your prototype for default + stress profiles, and tag <code>milestone-9</code>.</li>
</ol><p><strong>Done when:</strong> All three CLI runs finish with <code>ALL_PASS=true</code>, <code>Double-booking=0</code>, <code>Studio-overlap=0</code>, and <code>Ledger-Drift=0</code>, and your Milestone 9 repo has all 4 deliverables committed and tagged <code>milestone-9</code>. Next up: test your Chapter 9 mastery in <a href="/courses/system-design/learn?lessonSlug=sysd-9-6-quiz">Quiz 9.6</a>, then move on to <a href="/courses/system-design/learn?lessonSlug=sysd-10-1-tim-kiem">Lesson 10.1 — Search and typeahead</a>.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">2-Bit Seat Bitset</span><span class="v">Compact binary encoding packing 4 seat states per byte to cut seat-map payload and CDN bandwidth by an order of magnitude.</span></div>
  <div class="kv"><span class="k">Partial UNIQUE Index</span><span class="v">Database uniqueness constraint scoped with a WHERE predicate (e.g., HELD/CONFIRMED) so expired audit rows never block future buyers.</span></div>
  <div class="kv"><span class="k">Sharded GA Buckets</span><span class="v">Splitting one hot counter row into N independent rows to parallelize conditional UPDATE writes and avoid lock serialization.</span></div>
  <div class="kv"><span class="k">Exclusion Constraint (EXCLUDE USING gist)</span><span class="v">PostgreSQL constraint forbidding overlapping half-open intervals [start, end) for the same resource at the database layer.</span></div>
  <div class="kv"><span class="k">Two-Phase Queue Token (kid · jti · fp · frontier)</span><span class="v">Stateless HMAC-signed QUEUED cookie (tagged with signing key ID kid, polling until seq &lt;= frontier) paired with a short-lived one-time ADMITTED pass carrying unique ID jti bound to userId and browser fingerprint fp.</span></div>
  <div class="kv"><span class="k">AIMD (Additive Increase / Multiplicative Decrease)</span><span class="v">Feedback controller that cuts admission rate sharply when p99 or 5xx spikes and ramps back up slowly once origin health recovers.</span></div>
  <div class="kv"><span class="k">Server-Side Grace Window</span><span class="v">Keeping the DB hold alive slightly longer than the UI and gateway timers (Gateway ≤ UI &lt; DB) to absorb in-flight webhooks cleanly.</span></div>
  <div class="kv"><span class="k">Mini-Saga &amp; Refund Outbox</span><span class="v">Coordinating hold → pay → confirm across external gateways with ACID compensation entries and deterministic refund idempotency keys.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Flash-sale ticketing fails when you treat peak minute load as average QPS: calculate DB pool saturation with Little’s Law, compress seat maps to a 2-bit bitset, and cap active holds per user before writing a single endpoint.</li>
  <li>Never rely on application check-then-insert or Redis locks as your only guard — enforce Partial <code>UNIQUE</code> for VIP seats, sharded conditional <code>UPDATE</code> + <code>CHECK</code> for GA tickets, <code>SKIP LOCKED</code> + ascending order for groups, and half-open <code>[start, end)</code> exclusion for time-slotted rooms.</li>
  <li>A virtual waiting room protects the origin only when queue polling is edge-cached, tokens are HMAC-signed with <code>kid</code> rotation and one-time <code>jti</code> consumption, bot defense spares shared NAT IPs, and AIMD automatically throttles during downstream slowdowns.</li>
  <li>Aligning <code>Gateway TTL ≤ UI TTL &lt; DB TTL</code> cuts late-payment collisions by an order of magnitude; for the remaining tail, NEVER overwrite buyer B — commit an ACID Outbox refund + <code>liability:refund_clearing</code> entry and escalate permanent card failures straight to <code>DEAD_LETTER</code> / <code>MANUAL_REVIEW</code>.</li>
  <li>Always verify both default and 2.5×–3× stress profiles with runnable assertions (<code>Double-booking=0</code>, <code>Studio-overlap=0</code>, <code>Ledger-Drift=0</code>), and document every rejected shortcut with numeric revisit thresholds in <code>ADR-010</code>.</li>
</ul>

<a class="link-card" href="https://www.postgresql.org/docs/current/explicit-locking.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Documentation — Explicit Locking</span><span class="lc-sub">Official reference on row-level locks, FOR UPDATE SKIP LOCKED, NOWAIT, and deadlock avoidance used in Gate 2.</span></span>
</a>
<a class="link-card" href="https://developers.cloudflare.com/waiting-room/" target="_blank" rel="noopener">
  <span class="lc-ico">⏳</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Waiting Room Documentation</span><span class="lc-sub">Official guide to edge virtual waiting rooms, pre-queue randomization, session cookies, and admission rate controls.</span></span>
</a>
<a class="link-card" href="https://stripe.com/blog/idempotency" target="_blank" rel="noopener">
  <span class="lc-ico">💳</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering — Designing Robust and Predictable APIs with Idempotency</span><span class="lc-sub">Authoritative deep dive on atomic recovery points and idempotency keys that keep automated refund retries safe.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">🏛️</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders’ Library</span><span class="lc-sub">Production essays on timeouts, retries with backoff and jitter, load shedding, and avoiding cascading overload during traffic spikes.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Documentation</span><span class="lc-sub">Reference for built-in node:sqlite, node:crypto (createHmac, timingSafeEqual), node:zlib, and node:perf_hooks used in this lab.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 9 · Bài 9.5 · Lab tổng hợp &amp; Mốc dự án cuối khoá 9</span>
<h2>Kiểm toán và giải cứu hệ đặt vé mở bán đột biến &amp; đặt phòng qua 4 cửa xác minh chạy thật</h2>
<p class="lead">Chỉ một đoạn code kiểm-rồi-chèn sơ hở hoặc một mốc hết hạn thanh toán lệch pha trong phút mở bán nhạc hội cũng đủ làm bán trùng ghế VIP, đặt chồng giờ phòng tập và kẹt hàng chục triệu đồng trong vòng hoàn tiền. Trong bài lab này, bạn tự tay kiểm toán và sửa trọn 4 điểm mù Chương 9 trên hệ thống mẫu StagePass (<code>stagepass.vn</code>) bằng chương trình chạy thật trên <code>node:sqlite</code>, <code>node:crypto</code> và <code>node:zlib</code>, sau đó hoàn thiện Mốc dự án 9 kèm <code>ADR-010</code> cho đề tài của chính bạn.</p>

<div class="callout ok"><p>↪ Đã học ở các khoá trước: hợp đồng API đặt lịch 1-1 cơ bản ở <a href="/courses/api-design/learn?lessonSlug=api-11-4-dat-lich">API Design 11.6</a>, lỗi tranh chấp một dòng ở <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-5-4-backend">OS for Developers 5.4</a>, khoá dòng và deadlock ở <a href="/courses/postgresql/learn?lessonSlug=postgresql-11-4-khoa-deadlock">PostgreSQL 11.4</a>, cắt tải và giới hạn tần suất ở <a href="/courses/api-design/learn?lessonSlug=api-8-4-kha-dung">API Design 8.5</a> &amp; <a href="/courses/api-design/learn?lessonSlug=api-5-3-rate-limit">5.3</a>, và nền tảng webhook/outbox ở <a href="/courses/api-design/learn?lessonSlug=api-10-4-nhan-webhook">API Design 10.6</a> &amp; <a href="/courses/api-design/learn?lessonSlug=api-12-3-mo-rong">12.5</a>. Bài lab này không nhắc lại phần cơ bản đó mà ghép trọn 4 trụ cột Chương 9 (Bài 9.1–9.4) thành một cuộc kiểm toán mở bán vé khép kín có con số thật, bất biến CSDL, điều tiết biên và Mini-Saga hoàn tiền tự động. (Nếu muốn đi sâu riêng mảng bán vé về sau, bạn có thể đọc thêm khoá <a href="/courses/event-ticketing-system">Event Ticketing System</a>.)</p></div>

<h3>1. Bối cảnh thực tế &amp; Đề bài Lab 9: Giải cứu 4 điểm mù của StagePass trước đêm mở bán Saigon Indie Night</h3>
<p>Hãy hình dung bạn đang điều phối cửa vào của một đêm nhạc hội 30.000 chỗ tại sân vận động, đồng thời phía hậu trường các ban nhạc cũng đặt giờ phòng tập âm thanh (soundcheck). Nếu đúng 10 giờ sáng bạn mở toang cửa chính không rào chắn, hàng trăm nghìn khán giả lẫn bot đầu cơ sẽ tràn vào quầy cùng lúc: hai nhân viên bán trùng một ghế VIP, bảng đếm vé đứng bị trừ thành số âm, hai ban nhạc đứng nhìn nhau trước cửa phòng tập vì trùng khung giờ, còn khách chuyển khoản chậm hai phút bị trừ tiền dù ghế đã sang tay người khác. Một hệ đặt vé chuẩn chạy ngoài đời hoạt động như <strong>4 chốt kiểm soát liên hoàn tại sân vận động</strong>: (1) bảng sơ đồ ghế siêu gọn + phiếu giữ chỗ bấm giờ, (2) 4 chốt khoá sắt ngay tầng cơ sở dữ liệu (CSDL), (3) phòng chờ có dây ngăn zích-zắc ngoài cổng với thẻ vào cửa có chữ ký + van điều tiết tự động, và (4) bàn thu ngân + quầy hoàn tiền độc lập giúp xử lý tiền về trễ mà không bao giờ cướp ghế của chủ mới.</p>

<p>Đội của bạn đang vận hành <strong>StagePass (<code>stagepass.vn</code>)</strong> — nền tảng bán vé đêm nhạc trực tiếp và đặt phòng tập/soundcheck tại Việt Nam, chuẩn bị cho đợt mở bán lớn <em>Saigon Indie Night</em>: <strong>120.000 khán giả chờ sẵn</strong> tranh nhau <strong>18.000 ghế VIP có số (assigned seating)</strong> và <strong>12.000 vé đứng không số (General Admission — GA)</strong> (tổng 30.000 chỗ), song song các ban nhạc đặt phòng tập theo khung giờ. Bản mẫu hiện tại đang trượt cả 4 cửa kiểm toán Chương 9. Nhiệm vụ của bạn là sửa lần lượt từng cửa cho tới khi mọi bất biến đều đạt chuẩn ở cả cấu hình mặc định lẫn kịch bản tải nặng (stress) gấp 2,5×–3×.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Cửa 1 · 9.1</span><span class="lz-t">Tồn kho, Bitset &amp; Giữ chỗ</span><span class="lz-d">Khống chế pool kết nối CSDL theo Định luật Little, nén sơ đồ 30.000 chỗ thành bitset 2 bit/ghế, chuyển VIP sang chọn tự động Best-Available và chặn bot gom chỗ bằng trần giữ chỗ + Lazy/Sweeper.</span></div>
  <div class="lz-step"><span class="lz-k">Cửa 2 · 9.2</span><span class="lz-t">4 chốt khoá chống bán trùng</span><span class="lz-d">Đóng chặt tầng CSDL bằng Partial UNIQUE cho ghế VIP, Conditional UPDATE chia bucket + gộp cuối kho cho vé GA, mô phỏng SKIP LOCKED cho đặt nhóm và loại trừ khoảng nửa mở [start, end) cho phòng tập.</span></div>
  <div class="lz-step"><span class="lz-k">Cửa 3 · 9.3</span><span class="lz-t">Phòng chờ ảo &amp; AIMD</span><span class="lz-d">Cache trạng thái chờ tại Edge PoP, xác minh token HMAC-SHA256 hai pha (QUEUED → ADMITTED dùng 1 lần), lọc bot không chặn oan Wi-Fi trường NAT và bóp van AIMD khi cổng thanh toán chậm.</span></div>
  <div class="lz-step"><span class="lz-k">Cửa 4 · 9.4</span><span class="lz-t">Mini-Saga &amp; Outbox hoàn tiền</span><span class="lz-d">Đồng bộ bất đẳng thức Hạn cổng ≤ Hạn UI &lt; Hạn DB, tính số Refund Worker bằng Định luật Little, xử lý 6 cuộc đua thanh toán trễ kèm sổ cái kép (Drift = 0) và Saga phòng tập 2 hạn.</span></div>
</div>

<p><strong>Bảng tra nhanh nối 4 cửa Lab 9 về đúng 4 bài dạy Chương 9:</strong></p>
<table>
  <thead>
    <tr><th>Cửa</th><th>Bài Chương 9</th><th>Điểm mù phải diệt tận gốc</th><th>Tiêu chí đạt kiểm được bằng máy</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Cửa 1</strong></td><td><a href="/courses/system-design/learn?lessonSlug=sysd-9-1-bai-toan">9.1 — Tồn kho, giữ chỗ &amp; cú sốc mở bán</a></td><td>Tràn pool CSDL (<code>144,0 / 100</code>), sơ đồ JSON phình <code>95,8 KiB</code> (<code>11,3 Gbps</code>), bão lỗi 409 do cache cũ, bot gom hết chỗ</td><td>Pool CSDL sau phòng chờ <code>L &lt; 5%</code> (ngưỡng chấm cho bộ tham số của bài), chi phí giảm <code>&gt; 80%</code>, bitset 2 bit nhỏ hơn <code>~15×</code>, Best-Available <code>0</code> lỗi 409, bot bị khoá ở <code>4</code> ghế, bảo toàn tồn kho 100%</td></tr>
    <tr><td><strong>Cửa 2</strong></td><td><a href="/courses/system-design/learn?lessonSlug=sysd-9-2-chong-trung">9.2 — Chống bán trùng ở tầng CSDL</a></td><td>Kiểm-rồi-chèn bán trùng ghế VIP, trừ âm kho GA (<code>-3</code>), <code>UNIQUE(start, end)</code> để lọt lịch phòng tập chồng giờ</td><td>Partial <code>UNIQUE</code> chặn trùng (gồm đua 2 <code>worker_threads</code> thật) &amp; giữ lịch sử, GA <code>CHECK &gt;= 0</code> + bảng <code>hold_allocations</code> + gộp cuối kho, đặt nhóm <code>0</code> trùng ghế (deadlock CHƯA kiểm ở đây, tự kiểm ở Thử thách 1 trên PG 17), phòng tập <code>0</code> cặp chồng chéo</td></tr>
    <tr><td><strong>Cửa 3</strong></td><td><a href="/courses/system-design/learn?lessonSlug=sysd-9-3-hang-cho">9.3 — Phòng chờ ảo &amp; kiểm soát lượt vào</a></td><td>Bão polling <code>60.000 req/s</code>, token base64 không ký dễ sửa <code>seq=1</code>, chặn IP cứng giết oan Wi-Fi trường, tốc độ tĩnh nổ 5xx</td><td>Edge cache hạ poll về <code>8,0 req/s</code>, qua đủ 9 ca HMAC &amp; xoay mã khoá ký (<code>kid</code>), <code>40/40</code> SV NAT vào <code>MAIN</code> (<code>0%</code> chặn oan), AIMD cắt mạnh 5xx &amp; p99</td></tr>
    <tr><td><strong>Cửa 4</strong></td><td><a href="/courses/system-design/learn?lessonSlug=sysd-9-4-thanh-toan-giu-cho">9.4 — Giữ chỗ → thanh toán → xác nhận &amp; bù trừ</a></td><td>Lệch hạn TTL (<code>UI 8p | DB 8p | Cổng 15p</code>) nổ <code>2.000</code> ca trễ, tồn đọng Refund Worker, webhook trễ ghi đè chủ mới B</td><td>Ca trễ giảm <code>20,0×</code>, Refund Worker đủ tải đỉnh, chủ B bất khả xâm phạm, <code>outbox_events</code> retry + <code>DEAD_LETTER</code>, sổ cái <code>Drift = 0</code></td></tr>
  </tbody>
</table>

<h4>Cửa 1 · Tồn kho, Con số mở bán, Bitset 2 bit &amp; Giữ chỗ có hạn (<a href="/courses/system-design/learn?lessonSlug=sysd-9-1-bai-toan">Bài 9.1</a>)</h4>
<ol>
  <li>Tính lại độ bão hoà pool kết nối (connection pool) CSDL bằng <strong>Định luật Little</strong> (<code>L = λ × W</code> — số kết nối bận bằng tốc độ đến nhân thời gian giữ) trước và sau khi dựng phòng chờ biên, đồng thời so chi phí nuôi cụm DB cỡ lớn 24/7 (<code>$2.850/tháng</code>) với cụm vừa + phòng chờ biên + tăng tải theo giờ mở bán (<code>$485/tháng</code>).</li>
  <li>Mã hoá toàn bộ <code>30.000</code> chỗ (và <code>75.000</code> chỗ ở kịch bản stress) thành <strong>bitset 2 bit/ghế</strong> (<code>00=AVAILABLE</code>, <code>01=HELD</code>, <code>10=SOLD</code>, <code>11=BLOCKED</code>, gói 4 ghế trong đúng 1 byte) rồi nén <code>gzipSync</code> bằng <code>node:zlib</code> để đo thật mức tiết kiệm so với mảng JSON thô.</li>
  <li>Mô phỏng <code>2.500</code> khách tranh <code>150</code> ghế VIP trên ảnh cache cũ so với phân bổ tự động <strong>Best-Available</strong> (ghế đẹp nhất còn trống), và kiểm chứng chạy thật trên <code>node:sqlite</code>: trần <code>MAX_HOLD_PER_USER</code> chặn bot gom hàng, kết hợp <strong>Lazy Expiration</strong> (thu hồi lười khi có người chạm) + <strong>Active Sweeper</strong> (bộ quét chủ động) giữ nguyên bất biến <code>available + held + sold = total</code>.</li>
</ol>
<p><strong>Đánh đổi giữa tốc độ nhả người (<code>R_admit</code>) và thời gian chờ:</strong> Chặn càng chặt KHÔNG có nghĩa là càng tốt. Với tốc độ <code>300 người/phút</code>, xả <code>30.000</code> người mua tốn khoảng <code>~100 phút</code>, còn xả hết <code>120.000</code> khán giả đang chờ sẽ tốn khoảng <code>~400 phút</code> (<code>~6,7 giờ</code>) nếu vé chưa hết sớm hơn — người xếp cuối hàng sẽ chờ rất lâu. Ngoài thực tế, tốc độ admit phải suy ra từ nút thắt chặt nhất giữa sức chịu của origin thanh toán và pool CSDL (thường đặt mục tiêu khoảng ~60–70% công suất để chừa dư địa cho retry và độ trễ bất thường). Ở bài này, trần <code>originActiveCap = 1.800</code> (sức chịu tầng ứng dụng/cổng thanh toán) chặt hơn pool DB rất nhiều nên pool DB tự rơi về <code>0,19/100</code> (<code>0,2%</code>); hãy xem mốc <code>L &lt; 5%</code> chỉ là ngưỡng chấm cho bộ tham số của bài lab, không phải mục tiêu bóp thật nhỏ ngoài production.</p>

<h4>Cửa 2 · Bốn cơ chế chống bán trùng ở tầng CSDL (<a href="/courses/system-design/learn?lessonSlug=sysd-9-2-chong-trung">Bài 9.2</a>)</h4>
<ol>
  <li>Bảo vệ ghế VIP bằng <strong>Partial UNIQUE Index</strong> (chỉ mục duy nhất từng phần, <code>WHERE status IN ('HELD', 'CONFIRMED')</code>) để chặn tuyệt đối việc hai người giữ cùng ghế mà vẫn giữ nguyên các dòng <code>EXPIRED</code> phục vụ kiểm toán, đồng thời chạy một phép đua thật bằng <strong>hai <code>node:worker_threads</code></strong> (mỗi luồng mở một kết nối SQLite riêng, đồng bộ xuất phát bằng <code>Atomics</code>) cùng <code>INSERT</code> vào <code>VIP-01</code> ở cùng một thời điểm (đúng <code>1</code> luồng thắng, <code>1</code> luồng bị <code>UNIQUE</code> chặn).</li>
  <li>Chia tồn kho vé GA thành <code>N</code> bucket (<code>10</code> mặc định, <code>20</code> khi stress) có ràng buộc <code>CHECK (available &gt;= 0)</code> và lệnh nguyên tử <code>UPDATE ... WHERE available &gt;= ? RETURNING available</code>, bổ sung giao dịch gộp nhiều bucket theo thứ tự <code>ORDER BY bucket_no ASC</code> để xử lý <strong>phân mảnh cuối kho</strong> (end-of-stock fragmentation). Ghi đồng thời từng dòng <code>(hold_id, pool_id, bucket_no, qty)</code> vào bảng <code>hold_allocations</code> trong CÙNG giao dịch và kiểm chứng khi xác nhận một đơn gộp nhiều bucket thì cột <code>held → sold</code> cộng/trừ đúng từng bucket với độ lệch bằng <code>0</code>.</li>
  <li>Mô phỏng kịch bản <code>FOR UPDATE SKIP LOCKED</code> (khoá dòng và bỏ qua dòng đang bị khoá) cho đặt nhóm 20 nhóm × 2 ghế xếp thứ tự <code>seat_code ASC</code> ghi kiểm toán xuống SQLite với <code>0</code> trùng ghế (còn kiểm chứng <code>0</code> deadlock thật dưới tranh chấp đa phiên đặt ở Thử thách 1 trên PostgreSQL 17), và cài chốt loại trừ khoảng nửa mở <code>[start_min, end_min)</code> cho phòng tập soundcheck (chặn chồng một phần, chặn khoảng rỗng, cho qua khung giờ giáp biên <code>[16:00, 18:00)</code> sau <code>[14:00, 16:00)</code> và giải phóng chỗ khi huỷ hoặc hết hạn).</li>
</ol>

<h4>Cửa 3 · Phòng chờ ảo, Token HMAC hai pha, Chống bot 4 tầng &amp; AIMD (<a href="/courses/system-design/learn?lessonSlug=sysd-9-3-hang-cho">Bài 9.3</a>)</h4>
<ol>
  <li>Áp Định luật Little (<code>R_admit = floor(M_active / T_checkout)</code>) để chốt tốc độ nhả người an toàn (<code>300 người/phút</code>), và chứng minh cơ chế cache trạng thái chờ <code>5s</code> trên <code>40</code> điểm biên (Edge PoP — điểm hiện diện biên) kéo bão polling vào origin từ <code>60.000 req/s</code> (<code>150.000 req/s</code> khi stress) xuống chỉ còn <code>8,0 req/s</code>. Mỗi bản tin trạng thái công bố mốc <code>frontier</code> — số thứ tự hàng chờ (<code>seq</code>) lớn nhất hiện đang được phép rời phòng chờ vào quầy thanh toán.</li>
  <li>Cài đặt token hai pha ký <strong>HMAC-SHA256</strong> dùng <code>timingSafeEqual</code> (so sánh thời gian hằng chống lộ thông tin qua độ trễ), bọc <code>try/catch</code> chặn token rác trả <code>400_MALFORMED_TOKEN</code>, hỗ trợ xoay khoá theo <code>kid</code> (<em>Key ID</em> — tên/mã khoá ký cho biết dùng bí mật <code>k1</code> hay <code>k2</code> để xác minh và thu hồi khoá cũ an toàn), và tiêu thụ <code>jti</code> (<em>JWT ID</em> — mã định danh duy nhất của token dùng đúng một lần để chống phát lại) gắn chặt với <code>userId + fp</code> (<em>fingerprint</em> — dấu vân tay trình duyệt/thiết bị, ngăn phe vé bán link vào cửa cho máy khác) trên SQLite; đo tốc độ thật <code>20.000</code> lượt xác minh trên 1 luồng <code>node:crypto</code>.</li>
  <li>Chạy phễu chống bot 4 tầng trên SQLite bảo đảm <code>40/40</code> sinh viên FPTU dùng chung một IP Wi-Fi NAT đều vào <code>MAIN_QUEUE</code> (<code>0,0%</code> chặn oan) trong khi chặn sạch bot <code>curl</code>, replay challenge, mở nhiều tab cùng tài khoản và lái bot datacenter sang <code>SLOW_SHADOW</code> (làn chờ bóng tối chạy cực chậm — giao diện vẫn báo đang xếp hàng bình thường để bot không phát hiện bị chặn mà đổi chiêu, nhưng không chiếm suất thanh toán của khách thật); đồng thời so sánh điều tiết tĩnh với bộ điều tiết thích ứng <strong>AIMD</strong> (Additive Increase / Multiplicative Decrease — tăng cộng chậm, giảm nhân nhanh) khi cổng thanh toán chậm gấp <code>3,5×</code> (và <code>4,5×</code> khi stress).</li>
</ol>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Pha 1 · Xếp hàng</span><span class="lz-t">Cấp token QUEUED (kid + seq)</span><span class="lz-d">Phễu lọc bot xếp khách vào MAIN_QUEUE (hoặc đẩy bot datacenter sang SLOW_SHADOW) và ký cookie QUEUED không trạng thái chứa tên khoá ký (kid), số thứ tự (seq) và vân tay trình duyệt (fp).</span></div>
  <div class="lz-step"><span class="lz-k">Poll · 0 truy vấn DB</span><span class="lz-t">Đợi tới khi seq &lt;= frontier</span><span class="lz-d">Trình duyệt poll trạng thái cache tại biên (8 req/s vào origin qua 40 PoP) để xem vạch frontier hiện tại; Edge kiểm chữ ký HMAC trong RAM mà không đụng tới CSDL.</span></div>
  <div class="lz-step"><span class="lz-k">Pha 2 · Vào cửa</span><span class="lz-t">Đổi vé ADMITTED hạn ngắn (jti)</span><span class="lz-d">Khi seq &lt;= frontier, phòng chờ đổi cookie QUEUED sang vé ADMITTED sống ngắn mang mã token dùng một lần (jti) trói chặt với userId + fp.</span></div>
  <div class="lz-step"><span class="lz-k">Thanh toán · Dùng 1 lần</span><span class="lz-t">Gạch tên jti &amp; chặn bán lại</span><span class="lz-d">Origin kiểm kid còn hiệu lực, chữ ký HMAC, hạn exp và khớp userId + fp rồi chèn jti vào consumed_passes (chặn link bán lại bằng 403, dùng lại bằng 409, hết hạn bằng 410).</span></div>
</div>

<h4>Cửa 4 · Mini-Saga, Đồng bộ TTL, Outbox hoàn tiền tự động &amp; Saga phòng tập 2 hạn (<a href="/courses/system-design/learn?lessonSlug=sysd-9-4-thanh-toan-giu-cho">Bài 9.4</a>)</h4>
<ol>
  <li>Áp chặt bất đẳng thức ngân sách thời gian <strong>Hạn cổng ≤ Hạn UI &lt; Hạn DB</strong> (<code>8p ≤ 8p &lt; 9p</code>) để giảm <code>20,0×</code> số ca thanh toán trễ và phí cổng không hoàn, đồng thời tính cỡ đội <strong>Refund Worker</strong> (tiến trình hoàn tiền nền) theo Định luật Little sao cho sức chứa luôn vượt đỉnh ngay cả khi API hoàn tiền chậm <code>1.500 ms</code>.</li>
  <li>Chạy trọn <strong>6 kịch bản cuộc đua Mini-Saga</strong> trên <code>node:sqlite</code>: khử trùng <code>webhook_inbox</code>, cửa sổ ân hạn phía server 60 giây (Server-Side Grace Window), chính sách cấu hình được <code>REACQUIRE_IF_FREE</code> (tái chiếm nếu ghế còn trống) vs <code>ALWAYS_REFUND</code> (luôn hoàn tiền), và bảng <strong>Transactional Outbox</strong> (hộp thư đi cùng giao dịch) ghi bút toán kép vào <code>liability:refund_clearing</code> kèm khoá luỹ đẳng xác định <code>Idempotency-Key: refund:&lt;attempt_id&gt;</code> (tự retry lỗi tạm thời <code>HTTP 503</code> và đẩy ngay lỗi vĩnh viễn <code>CARD_CLOSED_PERMANENT</code> sang <code>DEAD_LETTER / MANUAL_REVIEW</code>).</li>
  <li>Chạy luồng <strong>Saga phòng tập 2 hạn</strong> (hạn đóng cọc 10 phút + hạn kỹ thuật viên duyệt 90 phút) để chứng minh khi quá hạn duyệt, hệ thống hoàn cọc và nhả phòng nguyên tử; kiểm toán tổng cuối bài phải đạt <code>DEBIT = CREDIT</code>, <code>Drift = 0</code>, <code>Double-booking = 0</code> và <code>Studio-overlap = 0</code>.</li>
</ol>

<h3>2. Mã khởi đầu (chạy thật) — xem cả 4 điểm mù Chương 9 lộ diện bằng số liệu</h3>
<p>Trước khi sửa, hãy chạy bản khởi đầu trên máy của bạn. Từ Node 22.13 (hoặc Node 23.4) trở lên, <code>node:sqlite</code> chạy thẳng không cần cờ; nếu máy bạn dùng Node 22.5–22.12 thì thêm cờ <code>--experimental-sqlite</code>. Toàn bộ output dưới đây là kết quả chạy thật trên máy soạn (macOS arm64, Node v26.8.1 — thời gian chạy mili-giây trên máy bạn sẽ khác, còn các số ước lượng và kiểm toán SQLite khớp hệt khi giữ nguyên tham số).</p>

<pre><code class="language-bash">node chay/sysd-9-5-lab/01-khung-bat-dau.mjs</code></pre>

<p>Dưới đây là 4 mẫu code lỗi nằm trong <code>chay/sysd-9-5-lab/01-khung-bat-dau.mjs</code> khiến cả 4 cửa đều báo <code>FAIL</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trich tu chay/sysd-9-5-lab/01-khung-bat-dau.mjs — 4 kieu loi kinh dien luc mo ban ve</span>
<span class="tok-comment">// 1. Mang JSON tho cho 30.000 ghe + khong co phong cho bien</span>
const naiveSeatArr = Array.from({ length: totalMapSeats }, (_, i) =&gt; ({
  id: &#96;S-&#36;{String(i + 1).padStart(5, '0')}&#96;,
  zone: i &lt; CFG.vipSeats ? 'VIP' : 'GA',
  status, price: i &lt; CFG.vipSeats ? 1_800_000 : 900_000,
}));

<span class="tok-comment">// 2. Kiem-roi-chen ban trung ghe VIP-01 &amp; UNIQUE(studio_id, start_min, end_min) ngay tho</span>
const seatFreeForA = db.prepare(&#96;SELECT COUNT(*) AS c FROM naive_seat_bookings WHERE event_id='INDIE-26' AND seat_code='VIP-01' AND status IN ('HELD','CONFIRMED')&#96;).get().c === 0;
const seatFreeForB = db.prepare(&#96;SELECT COUNT(*) AS c FROM naive_seat_bookings WHERE event_id='INDIE-26' AND seat_code='VIP-01' AND status IN ('HELD','CONFIRMED')&#96;).get().c === 0;
if (seatFreeForA) db.prepare(&#96;INSERT INTO naive_seat_bookings(event_id, seat_code, user_id, status) VALUES ('INDIE-26','VIP-01','user-an','CONFIRMED')&#96;).run();
if (seatFreeForB) db.prepare(&#96;INSERT INTO naive_seat_bookings(event_id, seat_code, user_id, status) VALUES ('INDIE-26','VIP-01','user-binh','CONFIRMED')&#96;).run();

<span class="tok-comment">// 3. Poll ngay tho moi 2s cho 120.000 nguoi + token khong ky + chan IP cung</span>
const naivePollQps = Math.round(CFG.waitingUsers / CFG.naivePollSec); <span class="tok-comment">// 60.000 req/s danh thang origin</span>

<span class="tok-comment">// 4. Lech han TTL (UI 8p | DB 8p | Cong 15p) + thieu Refund Worker</span>
const workerCapacityPerSec = CFG.refundWorkers / (slowRefundMs / 1000); <span class="tok-comment">// 12 / 1,5s = 8,0/s &lt; dinh 20/s!</span></code></pre>

<div class="out">=== STAGEPASS (stagepass.vn) — KIEM TOAN 4 DIEM MU CHUONG 9 (BAN KHOI DAU) ===
Gia dinh: waiting=120,000 | VIP=18,000 | GA=12,000 | PG_pool=100 | tx=25ms

[CUA 1 · 9.1] Ton kho, cu soc mo ban &amp; payload so do ghe (chua toi uu)
  Dinh 10s dau: doc=14,400 req/s | ghi=5,760 req/s | Little L=144.0 / 100 ket noi (1.4x TRAN POOL)
  So do JSON gzip (30,000 cho): 95.8 KiB/req -&gt; bang thong doc 11.3 Gbps
  Chi phi giu cum DB co lon 24/7: $2,850/thang | Tran giu cho/user: KHONG CO (bot gom sach ghe)
  =&gt; TRANG THAI CUA 1: FAIL (tran pool DB, bang thong so do ghe khung, khong co tran giu cho)

[CUA 2 · 9.2] Chong ban trung &amp; dat phong tap soundcheck (chua co rang buoc dung)
  Ghe VIP-01 co 2 chu so huu CONFIRMED (DOUBLE-BOOKING!)
  Ton kho GA-FEST sau 2 don x4 ve (goc 5): available=-3 (OVERSOLD AM KHO!)
  Phong STUDIO-1 co 2 lich chong gio [14:00,16:00) &amp; [15:00,17:00) lot qua UNIQUE(start,end)!
  =&gt; TRANG THAI CUA 2: FAIL (ban trung ghe VIP, am kho GA, chong gio phong tap)

[CUA 3 · 9.3] Phong cho ao, token &amp; kiem soat luot vao (chua bao ve)
  Poll ngay tho moi 2s cho 120,000 nguoi: 60,000 req/s (134.4 Mbps) danh thang origin
  Nguong an toan theo Little (cap=1,800, T=6p): 300 nguoi/phut | Token hien tai: JSON base64 KHONG KY (sua seq=1 la nhay coc!)
  Chong bot: chan cung theo IP (&gt;5 req/IP) -&gt; chan oan 100% sinh vien cung Wi-Fi truong | Dieu tiet tinh -&gt; loi 5xx bung no khi cong cham (100% tick vuot p99)
  =&gt; TRANG THAI CUA 3: FAIL (bao polling, gia mao token, chan oan NAT, khong co AIMD)

[CUA 4 · 9.4] Mini-Saga giu cho -&gt; thanh toan -&gt; hoan tien (lech han TTL)
  Lech pha TTL (UI 8p | DB 8p | Cong 15p): ~2,000 ca thanh toan tre / 80,000 holds
  Phi cong khong hoan (1.8%): 54,000,000 VND | Chi phi CSKH xu ly tay: 90,000,000 VND
  Refund Worker (W=1500ms, peak=20/s): 12 worker chi dat 8.0/s (can L=30.0 worker -&gt; TON DONG QUEUE!)
  Webhook tre khong kiem trang thai saga -&gt; ghi de chu moi B &amp; khong co Outbox/Idempotency hoan tien
  =&gt; TRANG THAI CUA 4: FAIL (lech han TTL, de chu moi, ton dong refund, chua co Outbox bu tru)

TONG KET BAN KHOI DAU: 0/4 CUA DAT — Hay sua tung cua theo 4 yeu cau trong de Lab 9.</div>

<div class="callout warn"><p><strong>Về các giả định ước lượng:</strong> Những tham số trong Cửa 1, Cửa 3 và Cửa 4 (<code>40%</code> khách dồn vào 10 giây đầu, <code>3</code> lượt đọc + <code>1,2</code> lượt bấm ghi mỗi khách, <code>25 ms</code> mỗi giao dịch DB, <code>originActiveCap = 1.800</code> phiên thanh toán đồng thời với <code>checkoutMin = 6</code> phút cho ra <code>300 người/phút</code>, mỗi người được vào ghi trung bình <code>~1,5</code> lệnh tạo <code>pacedWriteQps = (300/60) × 1,5 = 7,5 req/s</code> và <code>L = 0,19/100</code>, <code>40</code> Edge PoP cache <code>5s</code>, tỉ lệ thanh toán trễ <code>2,5%</code> so với <code>0,125%</code>, phí cổng không hoàn <code>1,8%</code>, và chi phí <code>$2.850</code> so với <code>$485/tháng</code>) là các giả định ước lượng nhanh (back-of-the-envelope) được ghi công khai — KHÔNG phải số liệu chuẩn ngành. Một số tham số đổi được qua biến môi trường (<code>SP_WAITING_USERS</code>, <code>SP_DB_TX_MS</code>, <code>SP_ORIGIN_CAP</code>, <code>SP_CHECKOUT_MIN</code>, <code>SP_EDGE_POPS</code>, <code>SP_EDGE_CACHE_SEC</code>, <code>SP_FEE_PCT</code>…); các hệ số còn lại viết cứng trong mã, muốn thử số của mình thì sửa trực tiếp trong tệp.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Coi bài kiểm trên <code>node:sqlite</code> là bằng chứng an toàn khoá dòng đa kết nối trên PostgreSQL.</strong> Ngay cả khi đã có phép đua thật 2 luồng <code>worker_threads</code> trên tệp SQLite chế độ WAL, SQLite vẫn tuần tự hoá lệnh ghi ở mức cả tệp CSDL chứ không khoá từng dòng MVCC như PostgreSQL. SQLite rất tốt để kiểm chứng bất biến schema (Partial <code>UNIQUE</code>, <code>CHECK</code>, Conditional <code>UPDATE</code>, <code>hold_allocations</code>, trigger loại trừ khoảng nửa mở và cân bằng sổ cái), nhưng KHÔNG tái hiện được hàng đợi khoá dòng đa phiên, <code>FOR UPDATE SKIP LOCKED</code> đồng thời, deadlock kiểu AB-BA hay cơ chế đợi giao dịch xung đột của <code>EXCLUDE USING gist</code> trên PostgreSQL. Trước khi đưa lên production, luôn kèm DDL PostgreSQL và test đa phiên bằng <code>psql</code> hoặc k6.</p></div>

<h3>3. Gợi ý theo 3 bậc (bí mới mở bậc tiếp theo)</h3>
<p>Hãy tự mở <code>01-khung-bat-dau.mjs</code> và sửa dần từng cửa trước. Chỉ đọc Bậc 1 khi cần hướng kiến trúc, Bậc 2 khi cần đúng schema/công thức, và Bậc 3 khi kẹt ở chi tiết biên.</p>

<div class="callout ok"><p><strong>Gợi ý bậc 1 — Hướng thiết kế tổng thể (chưa có mã):</strong></p>
<ul>
  <li><strong>Cửa 1:</strong> Tách hẳn tầng đọc (Read Plane — sơ đồ bitset 2 bit cache ở biên) khỏi tầng ghi (Write Plane — pool CSDL có phòng chờ ảo che trước). Gói 4 ghế vào 1 byte bằng phép dịch bit, dùng Best-Available cho phút mở bán thay vì để hàng nghìn người cùng bấm 1 ghế trên ảnh cache cũ, và áp trần số ghế giữ đồng thời mỗi tài khoản trước khi cho cập nhật ghế.</li>
  <li><strong>Cửa 2:</strong> Tuyệt đối bỏ kiểu kiểm-rồi-chèn ở code ứng dụng. Đẩy chốt cuối xuống 4 cơ chế CSDL tương ứng từng loại tài nguyên: duy nhất từng phần cho ghế VIP, trừ nguyên tử trên nhiều bucket cho vé GA (kèm gộp cuối kho theo thứ tự), bỏ qua dòng đang khoá cho đặt nhóm, và chặn chồng khoảng nửa mở cho phòng tập.</li>
  <li><strong>Cửa 3:</strong> Tách token phòng chờ làm 2 pha: cookie <code>QUEUED</code> có chữ ký không trạng thái (poll 0 truy vấn DB) và vé <code>ADMITTED</code> hạn ngắn dùng đúng 1 lần gắn với tài khoản + dấu vân tay trình duyệt. Không chặn cứng IP NAT dùng chung — chấm điểm đa tín hiệu và đẩy bot datacenter vào làn chậm im lặng, đồng thời bật AIMD (hạ tốc độ nhanh khi p99/5xx vọt, tăng chậm lại khi êm).</li>
  <li><strong>Cửa 4:</strong> Chỉnh cổng thanh toán hết hạn TRƯỚC HOẶC ĐÚNG LÚC đồng hồ UI về 0, còn DB giữ thêm cửa sổ ân hạn. Nếu tiền vẫn về trễ sau khi ghế đã bán cho người B, ghi bút toán vào <code>liability:refund_clearing</code> và dòng <code>outbox_events</code> trong CÙNG giao dịch — tuyệt đối không gọi HTTP hoàn tiền ngay trong transaction webhook.</li>
</ul></div>

<div class="callout warn"><p><strong>Gợi ý bậc 2 — Đúng công thức, schema &amp; bất biến cần cài:</strong></p>
<ul>
  <li><strong>Đánh chỉ mục bitset 2 bit:</strong> Với ghế thứ <code>i</code>, vị trí byte là <code>(i * 2) &gt;&gt; 3</code> và độ dịch bit là <code>(i * 2) &amp; 7</code>; ghi trạng thái bằng <code>buf[byteIdx] |= (state &amp; 0b11) &lt;&lt; bitShift</code>.</li>
  <li><strong>4 bất biến Cửa 2:</strong> (a) <code>CREATE UNIQUE INDEX uq_seat_active_hold ON seat_holds(event_id, seat_code) WHERE status IN ('HELD','CONFIRMED')</code> (kiểm chứng thêm bằng 2 <code>worker_threads</code> chạy song song); (b) <code>UPDATE ga_buckets SET available = available - ?, held = held + ? WHERE pool_id = ? AND bucket_no = ? AND available &gt;= ? RETURNING available</code> kèm <code>CHECK (available + held + sold = total)</code> VÀ <code>INSERT INTO hold_allocations(hold_id, pool_id, bucket_no, qty)</code> trong cùng giao dịch; (c) luôn khoá nhiều ghế hoặc nhiều bucket theo thứ tự tăng dần (<code>ORDER BY ... ASC</code>); (d) điều kiện chồng khoảng nửa mở là <code>existing.start_min &lt; new.end_min AND existing.end_min &gt; new.start_min</code> (dấu <code>&lt;</code> và <code>&gt;</code> chặt giúp <code>[14:00, 16:00)</code> và <code>[16:00, 18:00)</code> đứng sát nhau hợp lệ).</li>
  <li><strong>HMAC &amp; Chống bot:</strong> Ký chuỗi <code>base64url(JSON.stringify({ ...payload, kid }))</code> bằng <code>createHmac('sha256', keyRing[kid])</code>; kiểm tra bằng <code>Object.hasOwn(activeKeys, kid)</code>, <code>timingSafeEqual</code> và bọc <code>try/catch</code> trả <code>400_MALFORMED_TOKEN</code>. Dùng <code>PRIMARY KEY (event_id, user_id)</code> chống mở nhiều tab và <code>PRIMARY KEY (token_id)</code> chống dùng lại challenge.</li>
  <li><strong>Mini-Saga &amp; Outbox:</strong> Khử trùng bằng <code>INSERT OR IGNORE INTO webhook_inbox</code>; kiểm <code>nowSec &lt;= db_expires_at</code> cho đúng hạn/Grace; nếu quá hạn và bật <code>REACQUIRE_IF_FREE</code>, thử <code>UPDATE seats ... WHERE seat_code = ? AND (status = 'AVAILABLE' OR active_saga_id = ?)</code>; ngược lại chèn <code>outbox_events(idempotency_key = 'refund:' + attemptId)</code> và ghi sổ <code>DEBIT asset:gateway_cash / CREDIT liability:refund_clearing</code>.</li>
</ul></div>

<div class="callout danger"><p><strong>Gợi ý bậc 3 — Những bẫy hay gặp nhất khi làm lần đầu (gần lời giải):</strong></p>
<ul>
  <li><strong>Phân mảnh cuối kho GA &amp; lưu vết bucket đã trừ:</strong> Khi còn 4 bucket mỗi bucket <code>1</code> vé mà khách mua <code>3</code> vé, mọi lệnh trừ đơn bucket đều trả 0 dòng dù tổng kho vẫn còn <code>4</code> vé. Hãy bọc bước quét dự phòng <code>SELECT bucket_no, available FROM ga_buckets WHERE available &gt; 0 ORDER BY bucket_no ASC</code> trong <code>BEGIN IMMEDIATE</code>, kiểm <code>sumAvail &gt;= qty</code>, trừ lần lượt VÀ chèn từng cặp <code>(hold_id, pool_id, bucket_no, take)</code> vào <code>hold_allocations</code> trong CÙNG giao dịch để bước confirm/sweeper cộng hoặc hoàn đúng bucket.</li>
  <li><strong>Canh ngưỡng AIMD:</strong> Phải giữ dư địa lúc bình thường (vd sức chứa origin <code>~1,45×</code> tốc độ nhả chuẩn) để các tick bình thường luôn dưới <code>targetP99Ms</code> (không bóp nhầm lúc bình thường). Khi cổng chậm, giảm nhân ngay (<code>rate = Math.floor(rate * 0.5)</code>) mỗi khi <code>p99 &gt; 180ms</code> hoặc <code>5xx &gt; 0</code>, và chỉ tăng cộng chậm (<code>+8%</code>) khi hệ đã êm.</li>
  <li><strong>Phân loại lỗi hoàn tiền tạm thời vs vĩnh viễn:</strong> Đừng retry <code>CARD_CLOSED_PERMANENT</code> mãi mãi — chuyển thẳng outbox sang <code>DEAD_LETTER</code> và saga sang <code>MANUAL_REVIEW</code> ngay lần đầu để đội vận hành thấy đúng số dư treo trong <code>liability:refund_clearing</code>. Chỉ retry lỗi tạm thời như <code>HTTP 503</code> bằng đúng khoá <code>refund:&lt;attempt_id&gt;</code> cũ.</li>
</ul></div>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">2A</span><div class="lz-nbody"><div class="lz-ntitle">Ghế VIP có số → Partial UNIQUE Index</div><div class="lz-nsub">Chỉ duy nhất khi status IN ('HELD', 'CONFIRMED'); dòng EXPIRED nằm lại nguyên vẹn làm lịch sử kiểm toán mà không cản người mua kế tiếp.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2B</span><div class="lz-nbody"><div class="lz-ntitle">Vé đứng GA → Chia bucket + Conditional UPDATE</div><div class="lz-nsub">Tách 1 dòng nóng thành N bucket có CHECK (available &gt;= 0) và lệnh nguyên tử WHERE available &gt;= qty RETURNING; cuối kho gộp theo thứ tự bucket_no ASC và ghi đủ (hold_id, bucket_no, qty) vào bảng hold_allocations trong cùng transaction.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2C</span><div class="lz-nbody"><div class="lz-ntitle">Đặt nhóm Best-Available → FOR UPDATE SKIP LOCKED + Thứ tự ASC</div><div class="lz-nsub">Các yêu cầu bỏ qua ghế đang bị khoá với 0 ms chờ thay vì kẹt hàng dài (lock convoy); đặt nhiều ghế luôn khoá theo thứ tự seat_code ASC chống deadlock.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2D</span><div class="lz-nbody"><div class="lz-ntitle">Phòng tập Soundcheck → Exclusion khoảng nửa mở [start, end)</div><div class="lz-nsub">Trên PostgreSQL: EXCLUDE USING gist (studio_id WITH =, tstzrange(starts_at, ends_at, '[)') WITH &amp;&amp;) WHERE (status IN ('HELD', 'CONFIRMED')) — chặn mọi ca chồng giờ và cho phép đặt lại ngay khi lịch cũ huỷ hoặc hết hạn.</div></div></div>
</div>

<h3>4. Thang chấm Lab 9 (tổng 10 điểm)</h3>
<table>
  <thead>
    <tr><th>Tiêu chí</th><th>Điểm tối đa</th><th>Yêu cầu đạt (kiểm được từ mã &amp; output)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. Cửa 1 — Ước lượng mở bán, bitset 2 bit &amp; giữ chỗ có hạn</strong></td><td>2,0</td><td>Pool DB theo Định luật Little giảm từ tràn xuống <code>&lt; 5%</code> (ngưỡng chấm cho bộ tham số của bài — ngoài thực tế chọn <code>R_admit</code> khoảng ~60–70% nút thắt chặt nhất); đo nén gzip thật thấy bitset nhỏ hơn <code>~15×</code>; Best-Available dập sạch lỗi 409; <code>MAX_HOLD_PER_USER</code> + Lazy/Sweeper bảo toàn 100% tồn kho.</td></tr>
    <tr><td><strong>2. Cửa 2 — 4 cơ chế chống bán trùng tầng CSDL</strong></td><td>2,5</td><td>Partial <code>UNIQUE</code> chặn trùng VIP (gồm phép đua thật 2 <code>worker_threads</code> trên 2 kết nối SQLite: <code>1</code> thắng, <code>1</code> bị chặn) &amp; giữ dòng lịch sử; GA chia bucket qua <code>CHECK</code>, gộp cuối kho và khớp bảng <code>hold_allocations</code> (<code>lệch = 0</code>); mô phỏng <code>SKIP LOCKED</code> đặt nhóm theo <code>seat_code ASC</code> không trùng ghế (kiểm chứng <code>0</code> deadlock thật chuyển sang Thử thách 1 trên PostgreSQL 17); loại trừ khoảng nửa mở chặn chồng giờ &amp; cho qua giờ giáp biên.</td></tr>
    <tr><td><strong>3. Cửa 3 — Phòng chờ ảo, HMAC 2 pha, lọc bot &amp; AIMD</strong></td><td>2,5</td><td>Edge cache hạ poll về <code>8,0 req/s</code>; qua đủ 9 phép kiểm HMAC / tên khoá ký (<code>kid</code>) / mã token dùng 1 lần (<code>jti</code>) / vân tay trình duyệt (<code>fp</code>) + benchmark; <code>40/40</code> SV NAT vào <code>MAIN_QUEUE</code> trong khi bot bị chặn hoặc đẩy im lặng vào làn chậm <code>SLOW_SHADOW</code>; AIMD hạ sâu 5xx &amp; p99.</td></tr>
    <tr><td><strong>4. Cửa 4 — Mini-Saga, Outbox hoàn tiền &amp; phòng tập 2 hạn</strong></td><td>2,0</td><td>Đồng bộ TTL giảm ca trễ <code>20×</code>; Refund Worker đạt chuẩn Little; đủ 6 ca Mini-Saga + <code>REACQUIRE_IF_FREE</code>/<code>ALWAYS_REFUND</code> + retry <code>503</code> + <code>DEAD_LETTER</code> + timeout duyệt phòng tập với <code>Drift = 0</code>.</td></tr>
    <tr><td><strong>5. Kiểm thử tải nặng (stress) &amp; kỷ luật kỹ thuật</strong></td><td>1,0</td><td>Cùng một script qua sạch kịch bản stress 2,5×–3× bằng biến môi trường (<code>300k</code> người, <code>75k</code> chỗ, <code>20</code> bucket, cổng chậm <code>4,5×</code>, <code>ALWAYS_REFUND</code>) với <code>ALL_PASS=true</code> và ghi rõ khác biệt SQLite vs PostgreSQL.</td></tr>
  </tbody>
</table>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Trước tiên là đoạn <strong>DDL PostgreSQL 17</strong> chuẩn production tương ứng Cửa 2 và Cửa 4 (đoạn này không chạy trong bài vì máy soạn không bật tiến trình PostgreSQL; hành vi và bất biến tương đương đã chạy thật trên <code>node:sqlite</code> ngay phía dưới):</p>

<pre><code class="language-sql"><span class="tok-comment">-- DDL PostgreSQL 17 cho production (minh hoa — bat bien tuong duong chay that tren node:sqlite trong 02-loi-giai-tham-khao.mjs)</span>
CREATE EXTENSION IF NOT EXISTS btree_gist;

<span class="tok-comment">-- 2A. Giu cho VIP: Partial UNIQUE giu tron lich su EXPIRED/CANCELLED</span>
CREATE UNIQUE INDEX uq_seat_active_hold
  ON seat_holds (event_id, seat_code)
  WHERE status IN ('HELD', 'CONFIRMED');

<span class="tok-comment">-- 2B. Ve GA chia bucket: tru nguyen tu khong gay bao retry theo cot version</span>
UPDATE ga_buckets
SET available = available - $1, held = held + $1
WHERE pool_id = $2 AND bucket_no = $3 AND available &gt;= $1
RETURNING available, held;

<span class="tok-comment">-- 2C. Best-Available &amp; sweeper quet het han: bo qua dong dang khoa, 0 ms cho</span>
WITH picked AS (
  SELECT seat_code FROM seats
  WHERE event_id = $1 AND zone = 'VIP' AND status = 'AVAILABLE'
  ORDER BY seat_code ASC
  FOR UPDATE SKIP LOCKED
  LIMIT $2
)
UPDATE seats SET status = 'HELD', active_saga_id = $3
WHERE event_id = $1 AND seat_code IN (SELECT seat_code FROM picked)
RETURNING seat_code;

<span class="tok-comment">-- 2D. Phong tap soundcheck: rang buoc loai tru khoang nua mo [starts_at, ends_at)</span>
ALTER TABLE studio_bookings
  ADD CONSTRAINT studio_no_overlap
  EXCLUDE USING gist (studio_id WITH =, tstzrange(starts_at, ends_at, '[)') WITH &amp;&amp;)
  WHERE (status IN ('HELD', 'CONFIRMED'));</code></pre>

<p>Tiếp theo là 4 khối mã lõi trích từ <code>chay/sysd-9-5-lab/02-loi-giai-tham-khao.mjs</code> biến cả 4 <code>FAIL</code> thành <code>PASS</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trich tu chay/sysd-9-5-lab/02-loi-giai-tham-khao.mjs</span>
<span class="tok-comment">// 1) Bo ma hoa bitset 2 bit: goi 4 ghe vao 1 byte (00=AVAIL, 01=HELD, 10=SOLD, 11=BLOCKED)</span>
const bitsetBuf = Buffer.alloc(Math.ceil(totalMapSeats / 4));
for (let i = 0; i &lt; totalMapSeats; i++) {
  const byteIdx = (i * 2) &gt;&gt; 3;
  const bitShift = (i * 2) &amp; 7;
  bitsetBuf[byteIdx] |= (seatStatuses[i] &amp; 0b11) &lt;&lt; bitShift;
}

<span class="tok-comment">// 2) Tru GA chia bucket bang Conditional UPDATE + ghi hold_allocations trong CUNG transaction (don &amp; gop)</span>
db2.exec('BEGIN IMMEDIATE');
const row = db2.prepare(
  &#96;UPDATE ga_buckets SET available = available - ?, held = held + ? WHERE pool_id='GA-FEST' AND bucket_no=? AND available &gt;= ? RETURNING available&#96;
).get(qty, qty, b, qty);
if (row) {
  db2.prepare(&#96;INSERT INTO hold_allocations(hold_id, pool_id, bucket_no, qty, status) VALUES (?, 'GA-FEST', ?, ?, 'HELD')&#96;).run(holdId, b, qty);
  db2.exec('COMMIT');
} else { db2.exec('ROLLBACK'); }

<span class="tok-comment">// 3) Xac minh HMAC-SHA256 an toan voi tra cuu kid, timingSafeEqual va catch token rac</span>
function verifyToken(token, activeKeys, nowSec) {
  try {
    const parts = String(token).split('.');
    if (parts.length !== 2) return { ok: false, code: '400_MALFORMED_TOKEN' };
    const [b64, sig] = parts;
    const payload = JSON.parse(Buffer.from(b64, 'base64url').toString('utf8'));
    if (!payload || typeof payload.kid !== 'string' || !Object.hasOwn(activeKeys, payload.kid)) {
      return { ok: false, code: '403_REVOKED_OR_UNKNOWN_KID' };
    }
    const expected = createHmac('sha256', activeKeys[payload.kid]).update(b64).digest('base64url');
    const a = Buffer.from(sig), b = Buffer.from(expected);
    if (a.length !== b.length || !timingSafeEqual(a, b)) return { ok: false, code: '403_INVALID_SIGNATURE' };
    if (typeof payload.exp === 'number' &amp;&amp; nowSec &gt; payload.exp) return { ok: false, code: '410_ADMISSION_EXPIRED' };
    return { ok: true, payload };
  } catch { return { ok: false, code: '400_MALFORMED_TOKEN' }; }
}

<span class="tok-comment">// 4) Bu tru thanh toan tre Mini-Saga: KHONG de chu B; ghi Outbox + so cai trong cung 1 TX</span>
db4.prepare(&#96;UPDATE booking_sagas SET state='COMPENSATING_REFUND' WHERE saga_id=?&#96;).run(sagaId);
postLedger(&#96;LATE_IN:&#36;{attemptId}&#96;, 'asset:gateway_cash', 'liability:refund_clearing', amountVnd);
db4.prepare(&#96;INSERT OR IGNORE INTO outbox_events(idempotency_key, saga_id, amount_vnd, status) VALUES (?, ?, ?, 'PENDING')&#96;)
  .run(&#96;refund:&#36;{attemptId}&#96;, sagaId, amountVnd);</code></pre>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1 · Webhook tới</span><span class="lz-t">Khử trùng ở Inbox</span><span class="lz-d">INSERT OR IGNORE vào webhook_inbox chặn sạch webhook gửi lặp trước khi chạm tồn kho hay sổ cái.</span></div>
  <div class="lz-step"><span class="lz-k">2 · Kiểm hạn giờ</span><span class="lz-t">Đúng hạn hoặc Grace Window</span><span class="lz-d">Nếu nowSec &lt;= db_expires_at (UI 8p + 60s ân hạn server), chốt ghế SOLD và ghi doanh thu revenue:ticket_sales.</span></div>
  <div class="lz-step"><span class="lz-k">3 · Chỗ đã hết hạn</span><span class="lz-t">Tái chiếm hay Hoàn tiền</span><span class="lz-d">Nếu ghế còn AVAILABLE và bật REACQUIRE_IF_FREE thì chiếm lại nguyên tử; nếu đã thuộc chủ B (hoặc ALWAYS_REFUND), TUYỆT ĐỐI không ghi đè B.</span></div>
  <div class="lz-step"><span class="lz-k">4 · Outbox Worker</span><span class="lz-t">Retry 503 vs Dead-Letter</span><span class="lz-d">Gọi hoàn tiền kèm Idempotency-Key: refund:&lt;attempt_id&gt;; retry lỗi 503 tạm thời, đẩy ngay CARD_CLOSED_PERMANENT sang DEAD_LETTER &amp; MANUAL_REVIEW.</span></div>
</div>

<p>Chạy lời giải tham khảo ở cả hai cấu hình mặc định và tải nặng (stress) 2,5×–3× (kết quả một lần chạy thật đo trên máy soạn macOS arm64, Node v26.8.1):</p>

<pre><code class="language-bash"><span class="tok-comment"># 1) Cau hinh mac dinh StagePass (120k nguoi cho, 30k ve, 10 GA bucket, REACQUIRE_IF_FREE)</span>
node chay/sysd-9-5-lab/02-loi-giai-tham-khao.mjs

<span class="tok-comment"># 2) Kich ban stress 2.5x-3x (300k nguoi cho, 75k ve, 20 GA bucket, cong cham 4.5x, ALWAYS_REFUND)</span>
SP_WAITING_USERS=300000 SP_VIP_SEATS=45000 SP_GA_TICKETS=30000 SP_GA_BUCKETS=20 SP_TOTAL_HOLDS=200000 SP_PEAK_REFUND_S=50 SP_REFUND_WORKERS=96 SP_SLOWDOWN=4.5 SP_LATE_POLICY=ALWAYS_REFUND node chay/sysd-9-5-lab/02-loi-giai-tham-khao.mjs</code></pre>

<div class="out">=== STAGEPASS (stagepass.vn) — LOI GIAI THAM KHAO LAB 9 (4 CUA XAC MINH) ===
Cau hinh: waiting=120,000 | VIP=18,000 | GA=12,000 (10 buckets) | latePolicy=REACQUIRE_IF_FREE

[CUA 1 · 9.1] Uoc luong lai, nen bitset 2-bit/ghe, Best-Available &amp; giu cho co han
  Little DB pool: truoc L=144.0/100 (TRAN!) -&gt; sau phong cho (300/p) L=0.19/100 (0.2% pool)
  Chi phi/thang: $2,850 -&gt; $485 (tiet kiem 83.0%)
  So do 30,000 cho gzip: JSON 95.8 KiB (11.3 Gbps) vs Bitset 2-bit 6.42 KiB (0.76 Gbps) -&gt; nho hon 14.9x
  Mo phong 2.500 khach / 150 ghe: tu bam cache cu ban 150/150 mat 875 ghi (725 loi 409) vs Best-Available=150 ghi (0 loi 409)
  SQLite Hold Cap (4/user): bot giu=4, bi chan=6 | Lazy VIP-01=HELD | Sweeper thu hoi=3 | Bao toan=9+1+0=10 (true)
  =&gt; TRANG THAI CUA 1: PASS

[CUA 2 · 9.2] 4 co che chong ban trung chay that tren node:sqlite
  2A Partial UNIQUE: chan trung=true | lich su VIP-01=2 dong (active=1) | Dua 2 worker_threads that: thang=1, bi chan=1, active=1
  2B GA 10 buckets (100 ve): ok=33 don (99 ve), coalesced=3, tu choi=87 | hold_allocations=39 dong (confirm don gop 2 bucket, lech=0) | av(1)+hd(97)+sd(2)=100 | CHECK am=true
  2C SKIP LOCKED (mo phong kich ban MVCC + SQLite audit): 20 nhom (40 ghe, 0 trung ghe), bo qua 138 luot mo phong (CHUA kiem deadlock that; xem Thu thach 1, PostgreSQL 17)
  2D Exclusion [start,end): ST-1=201_OK, ST-2(overlap)=409_OVERLAP, ST-3(giap bien)=201_OK, ST-4(khac phong)=201_OK, ST-5(rong)=400_INVALID_RANGE, ST-6(sau huy)=201_OK | chong cheo=0
  =&gt; TRANG THAI CUA 2: PASS

[CUA 3 · 9.3] Phong cho ao, Token HMAC 2 pha, Chong bot khong chan oan NAT &amp; AIMD
  3A Little &amp; Poll: admit=300/p | Poll origin: 60,000 req/s -&gt; 8.0 req/s (giam 7,500x nho 40 Edge PoP cache 5s)
  3B HMAC 2 pha: poll=200_POLL_0DB, sua seq=403_INVALID_SIGNATURE, rac=400_MALFORMED_TOKEN, ban ve=403_BINDING_MISMATCH, dung1=200_ADMITTED_ONCE, replay=409_PASS_ALREADY_USED, hetHan=410_ADMISSION_EXPIRED, k2=200_K2_OK, thuHoiK1=403_REVOKED_OR_UNKNOWN_KID
  3B Benchmark node:crypto 1 luong (20,000 luot): 58.3 ms -&gt; 342,974 verify/s
  3C Bot 4 tang: SV NAT vao MAIN=40/40 (0.0% chan oan) | chan curl=30/30 | chan replay=19/19 | chan multi-tab=14/14 | DC-&gt;SLOW_SHADOW=25/25
  3D AIMD (cong cham 3.5x): Static 5xx=200, avgSlowP99=2479ms (20/60 tick) vs AIMD 5xx=11, avgSlowP99=305ms (7/60 tick)
  =&gt; TRANG THAI CUA 3: PASS

[CUA 4 · 9.4] Ngan sach TTL, Mini-Saga + Outbox hoan tien tu dong &amp; Phong tap 2 han
  4A TTL Dong bo (Cong &lt;= UI &lt; DB): tre giam 20.0x (2,000 -&gt; 100 ca) | phi khong hoan 54,000,000 -&gt; 2,700,000 VND
  4A Refund Worker (W=1500ms, peak=20/s): 40 worker dat 26.7/s (can L=30.0 -&gt; safe=true)
  4B Mini-Saga 6 ca: SG-01=CONFIRMED_ON_TIME (dup=DUPLICATE_WEBHOOK_IGNORED), SG-02=CONFIRMED_IN_GRACE_WINDOW, swept=3, SG-03=LATE_PAY_REACQUIRED-&gt;LATE_PAY_REACQUIRED, SG-05=CONFIRMED_ON_TIME, SG-04=COMPENSATING_REFUND_QUEUED-&gt;REFUNDED (VIP-A04 owner=giang), SG-06=COMPENSATING_REFUND_QUEUED-&gt;MANUAL_REVIEW
  4C Outbox &amp; So cai: outbox=2 (DONE=1, DLQ=1) | Studio 2-han timeout=1 (escrow=0) | DEBIT=13,000,000 = CREDIT=13,000,000 | Drift=0 | refund_clearing=1,500,000 VND
  =&gt; TRANG THAI CUA 4: PASS

TONG KET KIEM TOAN STAGEPASS: 4/4 CUA DAT | Double-booking=0 | Studio-overlap=0 | Ledger-Drift=0 | ALL_PASS=true</div>

<p>Giờ soi kỹ <strong>kịch bản stress 2,5×–3×</strong> (<code>300.000</code> người chờ, <code>75.000</code> chỗ, <code>20</code> GA bucket, cổng thanh toán chậm <code>4,5×</code> và đổi chính sách sang <code>ALWAYS_REFUND</code>): để ý cách <code>SG-03</code> tự chuyển sang <code>COMPENSATING_REFUND_QUEUED-&gt;REFUNDED</code> kéo tổng job Outbox từ <code>2</code> lên <code>3</code> (<code>DONE=2, DLQ=1</code>), AIMD cắt lỗi 5xx từ <code>300</code> xuống <code>17</code> và hạ p99 trung bình vùng chậm từ <code>4.439 ms</code> còn <code>493 ms</code>, còn toàn bộ bất biến vẫn giữ sạch <code>Drift=0</code>:</p>

<div class="out">=== STAGEPASS (stagepass.vn) — LOI GIAI THAM KHAO LAB 9 (4 CUA XAC MINH) ===
Cau hinh: waiting=300,000 | VIP=45,000 | GA=30,000 (20 buckets) | latePolicy=ALWAYS_REFUND

[CUA 1 · 9.1] Uoc luong lai, nen bitset 2-bit/ghe, Best-Available &amp; giu cho co han
  Little DB pool: truoc L=360.0/100 (TRAN!) -&gt; sau phong cho (300/p) L=0.19/100 (0.2% pool)
  Chi phi/thang: $2,850 -&gt; $485 (tiet kiem 83.0%)
  So do 75,000 cho gzip: JSON 239.2 KiB (70.5 Gbps) vs Bitset 2-bit 15.95 KiB (4.70 Gbps) -&gt; nho hon 15.0x
  Mo phong 2.500 khach / 150 ghe: tu bam cache cu ban 150/150 mat 875 ghi (725 loi 409) vs Best-Available=150 ghi (0 loi 409)
  SQLite Hold Cap (4/user): bot giu=4, bi chan=6 | Lazy VIP-01=HELD | Sweeper thu hoi=3 | Bao toan=9+1+0=10 (true)
  =&gt; TRANG THAI CUA 1: PASS

[CUA 2 · 9.2] 4 co che chong ban trung chay that tren node:sqlite
  2A Partial UNIQUE: chan trung=true | lich su VIP-01=2 dong (active=1) | Dua 2 worker_threads that: thang=1, bi chan=1, active=1
  2B GA 20 buckets (200 ve): ok=67 don (200 ve), coalesced=7, tu choi=173 | hold_allocations=80 dong (confirm don gop 2 bucket, lech=0) | av(0)+hd(198)+sd(2)=200 | CHECK am=true
  2C SKIP LOCKED (mo phong kich ban MVCC + SQLite audit): 20 nhom (40 ghe, 0 trung ghe), bo qua 138 luot mo phong (CHUA kiem deadlock that; xem Thu thach 1, PostgreSQL 17)
  2D Exclusion [start,end): ST-1=201_OK, ST-2(overlap)=409_OVERLAP, ST-3(giap bien)=201_OK, ST-4(khac phong)=201_OK, ST-5(rong)=400_INVALID_RANGE, ST-6(sau huy)=201_OK | chong cheo=0
  =&gt; TRANG THAI CUA 2: PASS

[CUA 3 · 9.3] Phong cho ao, Token HMAC 2 pha, Chong bot khong chan oan NAT &amp; AIMD
  3A Little &amp; Poll: admit=300/p | Poll origin: 150,000 req/s -&gt; 8.0 req/s (giam 18,750x nho 40 Edge PoP cache 5s)
  3B HMAC 2 pha: poll=200_POLL_0DB, sua seq=403_INVALID_SIGNATURE, rac=400_MALFORMED_TOKEN, ban ve=403_BINDING_MISMATCH, dung1=200_ADMITTED_ONCE, replay=409_PASS_ALREADY_USED, hetHan=410_ADMISSION_EXPIRED, k2=200_K2_OK, thuHoiK1=403_REVOKED_OR_UNKNOWN_KID
  3B Benchmark node:crypto 1 luong (20,000 luot): 58.6 ms -&gt; 341,295 verify/s
  3C Bot 4 tang: SV NAT vao MAIN=40/40 (0.0% chan oan) | chan curl=30/30 | chan replay=19/19 | chan multi-tab=14/14 | DC-&gt;SLOW_SHADOW=25/25
  3D AIMD (cong cham 4.5x): Static 5xx=300, avgSlowP99=4439ms (20/60 tick) vs AIMD 5xx=17, avgSlowP99=493ms (8/60 tick)
  =&gt; TRANG THAI CUA 3: PASS

[CUA 4 · 9.4] Ngan sach TTL, Mini-Saga + Outbox hoan tien tu dong &amp; Phong tap 2 han
  4A TTL Dong bo (Cong &lt;= UI &lt; DB): tre giam 20.0x (5,000 -&gt; 250 ca) | phi khong hoan 135,000,000 -&gt; 6,750,000 VND
  4A Refund Worker (W=1500ms, peak=50/s): 96 worker dat 64.0/s (can L=75.0 -&gt; safe=true)
  4B Mini-Saga 6 ca: SG-01=CONFIRMED_ON_TIME (dup=DUPLICATE_WEBHOOK_IGNORED), SG-02=CONFIRMED_IN_GRACE_WINDOW, swept=3, SG-03=COMPENSATING_REFUND_QUEUED-&gt;REFUNDED, SG-05=CONFIRMED_ON_TIME, SG-04=COMPENSATING_REFUND_QUEUED-&gt;REFUNDED (VIP-A04 owner=giang), SG-06=COMPENSATING_REFUND_QUEUED-&gt;MANUAL_REVIEW
  4C Outbox &amp; So cai: outbox=3 (DONE=2, DLQ=1) | Studio 2-han timeout=1 (escrow=0) | DEBIT=14,500,000 = CREDIT=14,500,000 | Drift=0 | refund_clearing=1,500,000 VND
  =&gt; TRANG THAI CUA 4: PASS

TONG KET KIEM TOAN STAGEPASS: 4/4 CUA DAT | Double-booking=0 | Studio-overlap=0 | Ledger-Drift=0 | ALL_PASS=true</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tin vào mỗi khoá Redis hay đồng bộ <code>UI == DB</code> mà bỏ ràng buộc CSDL và luồng hoàn tiền bù trừ.</strong> Khoá TTL trên Redis có thể hết hạn giữa lúc tiến trình khựng (GC pause) hoặc rớt mạng, để lọt hai request cùng chui xuống PostgreSQL; và kể cả khi khoá hoàn hảo, khách bấm nhập OTP lúc <code>07:59</code> vẫn có thể khiến webhook ngân hàng về lúc <code>08:25</code> sau khi bộ quét đã bán ghế cho người khác. Redis và Phòng chờ ảo là van nắn lưu lượng, TUYỆT ĐỐI không phải nguồn sự thật duy nhất — ràng buộc CSDL là bức tường cuối cùng, còn Mini-Saga Outbox là lưới đỡ khi tiền về muộn.</p></div>

<h3>Nếu… thì sao? &amp; Góc nhìn kẻ xấu: 4 phép kiểm sự cố và lạm dụng</h3>
<ul>
  <li><strong>Góc kẻ xấu 1 — Phe vé rao bán link vào cửa &amp; sửa số thứ tự hàng chờ:</strong> Phe vé gom token <code>ADMITTED</code> có số <code>seq</code> nhỏ rồi bán link thanh toán trên nhóm chat. Nhờ Cửa 3 ký HMAC-SHA256 (sửa <code>seq</code> ăn ngay <code>403_INVALID_SIGNATURE</code>), trói vé vào cặp <code>userId + fp</code> (đổi máy ăn <code>403_BINDING_MISMATCH</code>), và gạch tên <code>jti</code> dùng 1 lần trong SQLite/PostgreSQL (<code>409_PASS_ALREADY_USED</code>), việc rao bán link vào cửa hoàn toàn vô tác dụng.</li>
  <li><strong>Góc kẻ xấu 2 — Gom chỗ phá hoại (denial-of-inventory) &amp; gửi số lượng âm:</strong> Đối thủ tạo tài khoản giữ hàng loạt ghế VIP suốt 8 phút rồi bỏ đi không trả tiền, hoặc sửa JSON gửi <code>qty = -5</code> để bơm khống tồn kho GA. Cửa 1 đặt trần số ghế giữ đồng thời theo tài khoản (ngoài production cộng thêm trần tổng vé đã <code>CONFIRMED</code> + đang <code>ACTIVE</code> theo tài khoản/thiết bị/thẻ cho mỗi sự kiện), còn Cửa 2 vừa kiểm số nguyên dương ở API vừa chốt cứng <code>CHECK (available &gt;= 0)</code> và <code>CHECK (available + held + sold = total)</code> ở CSDL.</li>
  <li><strong>Nếu bộ quét hết hạn (sweeper) và webhook trễ tới đúng cùng một mili-giây thì sao?</strong> Cả hai đều chạy trong giao dịch ACID chạm cùng dòng <code>booking_sagas</code> và <code>seats</code>. Ai commit trước thắng rõ ràng: webhook commit trước trong Grace Window thì sweeper thấy <code>CONFIRMED_IN_GRACE_WINDOW</code> và bỏ qua; sweeper commit trước thì webhook thấy <code>EXPIRED</code> và hoặc tái chiếm an toàn (nếu ghế còn trống và chính sách cho phép) hoặc xếp lệnh hoàn tiền nguyên tử mà không đụng chủ B.</li>
  <li><strong>Nếu Refund Worker sập đúng lúc vừa gọi API ngân hàng xong, chưa kịp cập nhật <code>outbox_events</code> thì sao?</strong> Khi worker khởi động lại (giống sự cố container chết <code>Exited (137)</code> trên VPS), nó thử lại với đúng khoá xác định <code>Idempotency-Key: refund:&lt;attempt_id&gt;</code>. Cổng thanh toán nhận ra khoá cũ, trả lại kết quả hoàn tiền ban đầu thay vì chuyển hai lần, và worker đóng job <code>DONE</code> an toàn (lưu ý các cổng như Stripe giữ khoá idempotency khoảng ~24 giờ; nếu sự cố kéo dài hơn thì worker phải tra cứu trạng thái giao dịch trước khi gửi lại).</li>
</ul>

<h3>🚀 Thử thách thêm (cho người muốn đi sâu)</h3>
<ol>
  <li><strong>Chạy đa phiên thật (khoá, deadlock &amp; exclusion) trên Docker <code>postgres:17</code>:</strong> Dựng container <code>postgres:17</code> trên máy, nạp đoạn DDL ở phần Lời giải tham khảo, mở hai cửa sổ <code>psql</code> song song rồi tự tay chứng minh: (a) <code>SELECT ... FOR UPDATE SKIP LOCKED</code> chia ghế khác nhau không chờ trong khi <code>FOR UPDATE</code> thường bị treo, (b) khoá nhiều dòng theo <code>ORDER BY seat_code ASC</code> đạt <strong>0 deadlock</strong> dưới phiên chạy đồng thời thật trong khi khoá chéo thứ tự AB-BA sẽ nổ lỗi deadlock thật của PostgreSQL (SQLSTATE <code>40P01</code>), và (c) <code>EXCLUDE USING gist</code> ném mã lỗi SQLSTATE <code>23P01</code> khi chèn lịch phòng tập chồng giờ. Soi hàng đợi khoá bằng <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-7-4-khoa">Debug có phương pháp 7.4 (pg_locks)</a>.</li>
  <li><strong>Chuyển xác minh HMAC sang Web Crypto &amp; Redis Lua:</strong> Viết lại hàm <code>verifyToken</code> của Cửa 3 bằng Web Crypto API (<code>crypto.subtle.verify</code>) chạy trên Cloudflare Workers, kèm một script Redis Lua dịch vạch <code>frontier</code> (mốc số thứ tự <code>seq</code> lớn nhất hiện đang được phép vào thanh toán) một cách nguyên tử theo bước tăng/giảm AIMD.</li>
  <li><strong>Chaos test cuộc đua Sweeper vs Webhook:</strong> Mở rộng <code>02-loi-giai-tham-khao.mjs</code> để xáo ngẫu nhiên thời điểm webhook quanh hai mốc <code>ui_expires_at</code> và <code>db_expires_at</code> trên <code>500</code> saga giả lập qua 100 hạt giống ngẫu nhiên và kiểm chứng <code>Double-booking === 0</code>, <code>Ledger-Drift === 0</code> ở mọi lượt chạy.</li>
</ol>

<h3>🛠 Mốc dự án 9: Hồ sơ Kiến trúc Đặt vé, Chống bán trùng, Phòng chờ ảo &amp; Mini-Saga + ADR-010 cho dự án của bạn</h3>
<p>Mở rộng ngay kho Git <code>my-system-design-portfolio/</code> của bạn (đã gắn thẻ <code>milestone-8</code> ở <a href="/courses/system-design/learn?lessonSlug=sysd-8-5-lab">Lab 8</a>) bằng cách thiết kế và dựng thử trọn bộ <strong>xử lý mở bán/tranh chấp cao điểm, khoá chống trùng tầng CSDL, phòng chờ ảo/kiểm soát lượt vào và Mini-Saga thanh toán–bù trừ</strong> cho <strong>đề tài xuyên suốt bạn đã đăng ký ở <a href="/courses/system-design/learn?lessonSlug=sysd-0-8-bat-dau-tai-day">Bài 0.8</a></strong>:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · docs/09-ticket-booking-and-sagas.md</span><span class="lz-v">Tài liệu thiết kế Chương 9 đầy đủ cho đề tài của bạn: ước lượng tải đỉnh bằng Định luật Little &amp; cỡ payload đọc, chọn cơ chế chống trùng CSDL (Partial UNIQUE, Conditional UPDATE chia bucket, SKIP LOCKED hay EXCLUDE USING gist cho khoảng thời gian), kiến trúc phòng chờ ảo/chống bot không chặn oan NAT/AIMD, và máy trạng thái Mini-Saga đồng bộ TTL + Outbox bù trừ.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · prototypes/09-chapter9-booking-saga.mjs</span><span class="lz-v">Chương trình Node.js chạy thật (<code>node:sqlite</code> + <code>node:crypto</code> + <code>node:zlib</code>) kiểm chứng cả 4 cửa Chương 9 trên đúng tài nguyên, giá vé/tiền cọc, khung giờ và tải đỉnh của đề tài bạn chọn.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · prototypes/09-chapter9-booking-saga.txt</span><span class="lz-v">Output terminal chép nguyên văn từ hai lần chạy prototype (mặc định + stress 2,5×–3×) chứng minh <code>0</code> bán trùng, <code>0</code> chồng khung giờ và <code>Drift = 0</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · docs/12-adrs/010-booking-locks-waiting-room-and-sagas.md</span><span class="lz-v">ADR (Architecture Decision Record — bản ghi quyết định kiến trúc) một trang ghi rõ mọi lối tắt đã loại bỏ (kiểm-rồi-chèn ở app, chỉ dùng khoá Redis, trả JSON sơ đồ ghế thô, chặn cứng IP, lệch hạn <code>UI == DB &lt; Cổng</code>, gọi API hoàn tiền trong transaction webhook) kèm ngưỡng số cụ thể để xem xét lại.</span></div>
</div>

<p><strong>Mốc dự án 9 nghĩa là gì với từng đề tài đăng ký:</strong></p>
<table>
  <thead>
    <tr><th>Đề tài đã đăng ký (từ Bài 0.8)</th><th>Tồn kho &amp; Khoá CSDL (9.1–9.2)</th><th>Phòng chờ &amp; Chống bot (9.3)</th><th>Mini-Saga &amp; Bù trừ (9.4)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. LabFlow AI ở quy mô lớn (Mặc định)</strong></td><td><code>EXCLUDE USING gist</code> nửa mở <code>[starts_at, ends_at)</code> cho phòng lab &amp; máy đo dao động/kit AIoT; chia bucket GA cho kho linh kiện tiêu hao dùng chung xuyên 50 trường</td><td>Đợt đăng ký ca lab đầu học kỳ: token phòng chờ HMAC + chấm điểm bot thân thiện IP NAT để không chặn oan cả ký túc xá/Wi-Fi trường</td><td>Saga 2 hạn của LabFlow: hạn đặt cọc 10 phút + hạn giảng viên duyệt 120 phút; bị từ chối hoặc quá hạn duyệt đều nhả phòng và hoàn <code>liability:deposit_escrow</code> nguyên tử</td></tr>
    <tr><td><strong>2. Học trực tuyến &amp; cộng đồng sinh viên</strong></td><td>Workshop trực tiếp giới hạn chỗ &amp; lịch kèm 1-1 với mentor: Partial <code>UNIQUE</code> cho từng suất workshop, <code>EXCLUDE USING gist</code> cho lịch mentor, chia bucket cho mã giảm giá flash sale</td><td>Phòng chờ mở bán khoá học flash sale ngoài biên Cloudflare + vé <code>jti</code> dùng 1 lần + AIMD khi VNPay/Stripe chậm</td><td>Mini-Saga giữ suất → thanh toán → ghi danh kèm cửa sổ Grace 60s và Outbox tự hoàn tiền nếu webhook về trễ khi suất cuối đã có người khác đăng ký</td></tr>
    <tr><td><strong>3. Đặt vé sự kiện &amp; lịch phòng khám</strong></td><td>Nén sơ đồ ghế 2 bit, đặt nhóm Best-Available <code>SKIP LOCKED</code>, chia bucket vé GA nhạc hội, và <code>EXCLUDE USING gist</code> cho khung giờ khám bác sĩ</td><td>Phòng chờ ảo hai pha đầy đủ (xổ số sảnh chờ trước giờ G → vé <code>ADMITTED</code>), phễu lọc bot 4 tầng và điều tiết AIMD</td><td>Đồng bộ <code>Hạn cổng ≤ Hạn UI &lt; Hạn DB</code>, Mini-Saga 6 ca thanh toán trễ (<code>REACQUIRE_IF_FREE</code> vs <code>ALWAYS_REFUND</code>) và Outbox hoàn tiền + leo thang <code>DEAD_LETTER</code></td></tr>
    <tr><td><strong>4. Giao đồ ăn &amp; đặt bàn nhiều quán</strong></td><td>Suất ăn flash-deal số lượng ít bằng <code>UPDATE ... WHERE available &gt;= qty</code> chia bucket + <code>EXCLUDE USING gist</code> cho khung giờ đặt bàn nhà hàng</td><td>Phòng chờ khung giờ trưa / ngày lễ cache trạng thái tại biên + trần gom mã ưu đãi chống mở nhiều tab theo tài khoản</td><td>Mini-Saga đặt cọc bàn &amp; giữ món giới hạn: tiền về trễ hoặc quán từ chối đơn đều hoàn trả tồn kho và hoàn tiền bằng Outbox + khoá idempotency</td></tr>
    <tr><td><strong>5. Rút gọn link &amp; chia sẻ file nhiều người dùng</strong></td><td>Giữ tên miền/slug đẹp có hạn bằng Partial <code>UNIQUE</code> + TTL và gói ưu đãi nhóm giới hạn suất bằng cập nhật có điều kiện</td><td>Kiểm soát lượt vào khi tạo link/nâng gói đột biến bằng token có chữ ký + lọc bot giữ an toàn NAT + AIMD bảo vệ PostgreSQL</td><td>Saga mua tên miền/nâng gói giữ chỗ → thanh toán → kích hoạt kèm Outbox tự hoàn tiền nếu webhook về sau khi quyền giữ slug đã hết hạn</td></tr>
    <tr><td><strong>6. Đề tài tự chọn (vd SWP391)</strong></td><td>Chọn đúng tài nguyên khan hiếm nhất (ghế, phòng, khung giờ, suất tồn kho) và khoá chặt bằng đúng cơ chế Cửa 2 + trần giữ chỗ có hạn</td><td>Thiết kế lớp điều tiết đột biến (phòng chờ biên hoặc hàng chờ có token ký + lọc bot không chặn oan NAT + AIMD) có số liệu Little</td><td>Mô hình hoá luồng giữ chỗ → thanh toán/duyệt → xác nhận thành Mini-Saga đồng bộ TTL, có Outbox bù trừ và chốt trong <code>ADR-010</code></td></tr>
  </tbody>
</table>

<p>Cây thư mục kho dự án sau khi xong Mốc 9 (sơ đồ cây minh hoạ — không chạy bằng Node):</p>
<pre><code class="language-text">my-system-design-portfolio/
  README.md                                                      # Cap nhat tom tat Moc 9 + link ADR-010
  docs/
    00-requirements-and-slos.md                                  # Tu Moc 0
    ...
    08-payments-and-wallets.md                                   # Tu Moc 8
    09-ticket-booking-and-sagas.md                               # MOI: Toan mo ban, 4 khoa CSDL, Phong cho ao &amp; Mini-Saga
    12-adrs/
      001-stage1-single-vps-r2.md                                # Tu Moc 0
      ...
      009-payments-ledger-idempotency-and-risk.md                # Tu Moc 8
      010-booking-locks-waiting-room-and-sagas.md                # MOI: Cac loi tat da loai + nguong so xem xet lai
  prototypes/
    00-chapter0-audit.mjs                                        # Tu Moc 0
    ...
    08-chapter8-payments-wallets.mjs                             # Tu Moc 8
    09-chapter9-booking-saga.mjs                                 # MOI: Script chay that 4 cua Chuong 9 cho de tai cua ban
    09-chapter9-booking-saga.txt                                 # MOI: Output terminal that (mac dinh + stress)</code></pre>

<div class="callout ok"><p><strong>🎯 Đạt khi (Mốc dự án 9):</strong></p>
<ul>
  <li>Kho của bạn có đủ <code>docs/09-ticket-booking-and-sagas.md</code>, <code>docs/12-adrs/010-booking-locks-waiting-room-and-sagas.md</code> và <code>prototypes/09-chapter9-booking-saga.mjs</code> + <code>.txt</code>.</li>
  <li>Prototype chạy sạch trên <code>node:sqlite</code> + <code>node:crypto</code> + <code>node:zlib</code>, kiểm chứng đủ 4 cửa ở cả tải mặc định lẫn stress 2,5×–3× với <code>Double-booking=0</code>, <code>Studio-overlap=0</code> (hoặc bất biến khoảng tương đương) và <code>Ledger-Drift=0</code>.</li>
  <li><code>ADR-010</code> ghi rõ mọi lối tắt đã loại bỏ kèm ngưỡng số xem xét lại, và đã gắn thẻ <code>git tag milestone-9</code>.</li>
</ul></div>

<h3>Ở công ty làm thế nào</h3>
<p>Các đội backend vận hành sàn bán vé hay hệ đặt chỗ luôn coi kiến trúc chống double-booking là <strong>phòng thủ nhiều tầng (defense-in-depth)</strong> — không bao giờ đặt cược sinh mệnh vào một lớp duy nhất. Nhìn bài học thật trong ngành: đợt mở bán trước vé tour Taylor Swift của Ticketmaster ngày 15/11/2022 đã quá tải nặng nề trước làn sóng người hâm mộ cộng bot đầu cơ khiến đợt mở bán công khai sau đó phải huỷ (trình bày định tính vì không lấy các con số lượt truy cập chưa có nguồn gốc kiểm chứng); còn trong sự cố toàn cầu ngày 22/02/2022 của Slack (bài hậu kiểm chính thức <em>"Slack’s Incident on 2-22-22"</em>, Slack Engineering, 26/04/2022), đội vận hành phải chặn bớt tốc độ client nối lại ở cửa API (admission throttling) để cứu cụm CSDL và bảo vệ những người đang kết nối ổn định. Ngay trên một VPS 6 GB RAM thật như <code>cuongthai.com</code> (<code>Cloudflare → nginx → Docker Compose</code> chạy Next.js, Express/TypeScript, PostgreSQL/Prisma, Redis và R2), từng quy tắc Chương 9 đều khớp thẳng các sự cố vận hành đã gặp ngoài đời: trong vận hành thực tế của <code>cuongthai.com</code>, Cloudflare cắt các request chờ quá khoảng <code>~100–125 giây</code> với lỗi HTTP 524 (có thể kiểm lại ngưỡng timeout origin chính xác theo gói trong tài liệu Cloudflare Error 524) nên giữ chỗ thanh toán và hoàn tiền BẮT BUỘC đi đường bất đồng bộ qua webhook + Outbox; sự cố đua phát hành app desktop ngày 19–20/08/2026 chứng minh cơ chế chỉ xếp hàng (<code>concurrency:</code>) KHÔNG chặn được việc chạy trùng nếu thiếu chốt chặn cứng ở tầng cuối (chính là vai trò của Partial <code>UNIQUE</code> và <code>EXCLUDE USING gist</code>); sự cố đua container ngày 06/07/2026 chết <code>Exited (137)</code> và sự cố API chết <code>502</code> khoảng 7 phút ngày 18/08/2026 cho thấy vì sao Outbox bền bỉ và khoá luỹ đẳng hoàn tiền là bắt buộc; còn cơ chế thuê việc (lease) + bộ quét 60 giây của CT Work chính là mô hình thu hồi giữ chỗ hết hạn ngoài đời thật. Bạn có thể đối chiếu thêm cách triển khai ở <a href="/courses/spring-boot/learn?lessonSlug=sb-14-4-outbox">Spring Boot 14.4 (Outbox)</a> và <a href="/courses/nestjs/learn?lessonSlug=nst-12-3-dat-lich">NestJS 12.3 (Đặt lịch không trùng)</a>; phần thử tải chuyên sâu, phòng chống bot/DDoS, thanh toán cổng và lý thuyết Saga phân tán sẽ học kỹ thêm khi các khoá <a href="/courses/performance-load-testing">Performance &amp; Load Testing</a>, <a href="/courses/ddos-protection">DDoS Protection</a>, <a href="/courses/online-payments">Online Payments</a> và <a href="/courses/distributed-systems">Distributed Systems</a> hoàn thiện đầy đủ.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] "Vì sao kiểm tra <code>SELECT COUNT(*)</code> trước khi <code>INSERT</code> trong route Express không ngăn được bán trùng ghế?"</strong><br>
  <em>Câu trả lời mẫu:</em> Giữa lệnh <code>SELECT</code> và lệnh <code>INSERT</code> có một khoảng <code>await</code> I/O: hai request cùng đọc thấy ghế còn trống và cả hai cùng chèn thành công. Phải đẩy chốt cuối xuống CSDL bằng Partial <code>UNIQUE</code> index, <code>UPDATE ... WHERE available &gt;= qty</code> nguyên tử, hoặc <code>EXCLUDE USING gist</code> cho khung giờ.<br>
  <em>Câu hỏi đào sâu "vì sao":</em> "Vì sao dùng Partial <code>UNIQUE</code> thay vì <code>UNIQUE(event_id, seat_code)</code> thường?" — Vì <code>UNIQUE</code> thường bắt bạn phải xoá hoặc ghi đè dòng giữ chỗ hết hạn, làm mất dấu kiểm toán; Partial <code>UNIQUE ... WHERE status IN ('HELD','CONFIRMED')</code> giữ trọn lịch sử dòng <code>EXPIRED</code> mà vẫn đảm bảo chỉ có tối đa một chủ đang giữ/mua.<br>
  <em>Lỗi hay gặp:</em> Trả lời "dùng mutex hay <code>Map</code> trong bộ nhớ Node.js" — cách này vỡ ngay khi chạy từ hai container sau nginx trở lên.</li>

  <li><strong>[1–2 năm] "Đêm nhạc có 12.000 vé đứng GA và 100.000 người bấm Mua lúc 10 giờ. Trừ chung một dòng tồn kho làm nghẽn toàn bộ. Bạn xử lý thế nào và phát sinh lỗi biên gì mới?"</strong><br>
  <em>Câu trả lời mẫu:</em> Chia 1 dòng GA thành <code>N</code> bucket (vd 10–20 dòng) rồi dùng <code>UPDATE ga_buckets SET available = available - $qty WHERE bucket_no = $b AND available &gt;= $qty RETURNING available</code> kèm <code>CHECK (available &gt;= 0)</code>. Lỗi biên mới là <strong>phân mảnh cuối kho</strong> (vd còn 4 bucket mỗi bucket 1 vé nhưng khách mua 3 vé) — xử lý bằng một giao dịch gộp nhiều bucket xếp theo <code>ORDER BY bucket_no ASC</code> để vừa gom đủ vé vừa không bị deadlock.<br>
  <em>Câu hỏi đào sâu "vì sao":</em> "Vì sao không dùng khoá lạc quan theo cột <code>version</code>?" — Khi hàng nghìn request cùng cập nhật một bộ đếm nóng, <code>WHERE version = $v</code> làm nổ bão lỗi và retry, còn <code>WHERE available &gt;= $qty</code> cho mọi người mua hợp lệ đi qua chừng nào kho còn vé.<br>
  <em>Lỗi hay gặp:</em> Quên lưu cột <code>bucket_no</code> đã trừ cho từng hold, khiến lúc xác nhận hoặc sweeper thu hồi cộng/trừ nhầm sang bucket khác — chính vì vậy lời giải tham khảo Cửa 2B ghi đủ từng dòng <code>(hold_id, pool_id, bucket_no, qty)</code> vào bảng <code>hold_allocations</code> trong cùng giao dịch (cho cả đơn 1 bucket lẫn đơn gộp nhiều bucket).</li>

  <li><strong>[2–3 năm] "Làm sao chặn bot phe vé trong phòng chờ ảo mà không chặn oan 200 sinh viên dùng chung một IP Wi-Fi ký túc xá?"</strong><br>
  <em>Câu trả lời mẫu:</em> Không bao giờ dùng lệnh chặn cứng theo IP làm cửa duy nhất. Kết hợp đăng ký trước (<code>PRIMARY KEY (event_id, user_id)</code>), thử thách dùng 1 lần xác minh phía server (như Turnstile), chấm điểm đa tín hiệu đặt trọng số thấp cho IP NAT dùng chung, đẩy lưu lượng datacenter đáng ngờ sang làn chậm im lặng <code>SLOW_SHADOW</code>, và trói vé <code>ADMITTED</code> ký HMAC vào <code>userId + fp</code> + <code>jti</code> dùng 1 lần.<br>
  <em>Câu hỏi đào sâu "vì sao":</em> "Vì sao phải cache lượt poll trạng thái hàng chờ tại Edge PoP thay vì đọc thẳng Redis?" — Với 120.000–300.000 người poll mỗi 2 giây, tải gốc lên tới 60.000–150.000 req/s; cache 5 giây trên 40 Edge PoP kéo lưu lượng về origin xuống còn <code>8 req/s</code>.<br>
  <em>Lỗi hay gặp:</em> Kiểm tra CAPTCHA mỗi ở React frontend hoặc nhét số thứ tự base64 không chữ ký vào cookie.</li>

  <li><strong>[Senior / Staff] "Kể rõ từng bước hệ thống xử lý khi webhook ngân hàng báo trừ tiền thành công trễ 90 giây SAU KHI chỗ giữ đã hết hạn và ghế đã bán cho người B."</strong><br>
  <em>Câu trả lời mẫu:</em> Trước hết cắt phần lớn sự cố ngay từ thiết kế bằng <code>Hạn cổng ≤ Hạn UI &lt; Hạn DB</code> (chừa cửa sổ ân hạn phía server). Với phần đuôi vẫn về trễ, khử trùng qua <code>webhook_inbox</code>, TUYỆT ĐỐI không ghi đè ghế đã bán cho B, chuyển saga sang <code>COMPENSATING_REFUND</code>, ghi bút toán kép <code>DEBIT asset:gateway_cash / CREDIT liability:refund_clearing</code> và chèn <code>outbox_events</code> kèm khoá xác định <code>Idempotency-Key: refund:&lt;attempt_id&gt;</code> trong cùng giao dịch ACID. Refund Worker (cỡ theo Định luật Little) retry lỗi 5xx tạm thời bằng backoff+jitter và đẩy ngay lỗi vĩnh viễn như <code>CARD_CLOSED_PERMANENT</code> sang <code>DEAD_LETTER</code> và <code>MANUAL_REVIEW</code>.<br>
  <em>Câu hỏi đào sâu "vì sao":</em> "Vì sao không gọi API hoàn tiền ngay trong hàm xử lý webhook?" — Giữ giao dịch DB mở xuyên qua lời gọi HTTP làm cạn pool kết nối và dính lỗi cắt kết nối 524 của Cloudflare; nếu container chết giữa chừng thì tiền khách mất dấu vì chưa kịp lưu Outbox.<br>
  <em>Lỗi hay gặp:</em> Hoàn tiền trực tiếp không có idempotency key hoặc không tách lỗi thẻ đóng vĩnh viễn khỏi lỗi mạng tạm thời 503.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
  <li>Chạy bản khởi đầu <code>node chay/sysd-9-5-lab/01-khung-bat-dau.mjs</code> và ghi lại đủ 4 con số <code>FAIL</code> (tỉ lệ tràn pool DB, cỡ JSON sơ đồ ghế nén gzip, lỗi bán trùng VIP/âm kho GA/chồng giờ phòng tập, và độ hụt Refund Worker).</li>
  <li>Chạy lời giải tham khảo <code>node chay/sysd-9-5-lab/02-loi-giai-tham-khao.mjs</code> rồi đối chiếu từng dòng <code>PASS</code> với bản khởi đầu.</li>
  <li>Chạy phép thử đổi chính sách và siết chặt tham số bằng biến môi trường:<br>
  <code>SP_MAX_HOLD_USER=2 SP_GA_BUCKETS=5 SP_SLOWDOWN=5 SP_LATE_POLICY=ALWAYS_REFUND node chay/sysd-9-5-lab/02-loi-giai-tham-khao.mjs</code><br>
  Kiểm chứng bot bị khoá chặt ở <code>2</code> ghế (<code>8</code> lượt bị chặn), phép đua thật 2 luồng SQLite cho đúng <code>1</code> thắng và <code>1</code> bị chặn, GA chạy <code>5</code> bucket (<code>50</code> vé, <code>2</code> đơn gộp cuối kho, <code>hold_allocations=20</code> với <code>lech=0</code>), AIMD kéo lỗi 5xx từ <code>340</code> xuống <code>20</code> khi cổng chậm <code>5×</code>, và <code>SG-03</code> chuyển sang <code>COMPENSATING_REFUND_QUEUED-&gt;REFUNDED</code> với <code>outbox=3 (DONE=2, DLQ=1)</code> và <code>Drift=0</code>.</li>
  <li>Tạo trọn 4 tệp Mốc dự án 9 (<code>docs/09-ticket-booking-and-sagas.md</code>, <code>docs/12-adrs/010-booking-locks-waiting-room-and-sagas.md</code> và <code>prototypes/09-chapter9-booking-saga.mjs</code> + <code>.txt</code>) trong <code>my-system-design-portfolio/</code>, chạy sạch cả mặc định lẫn stress rồi gắn thẻ <code>milestone-9</code>.</li>
</ol><p><strong>Đạt khi:</strong> Cả 3 lần chạy CLI đều kết thúc với <code>ALL_PASS=true</code>, <code>Double-booking=0</code>, <code>Studio-overlap=0</code> và <code>Ledger-Drift=0</code>, đồng thời kho Mốc dự án 9 đã commit đủ 4 tệp và gắn thẻ <code>milestone-9</code>. Bước tiếp theo: kiểm tra độ nắm chắc Chương 9 qua <a href="/courses/system-design/learn?lessonSlug=sysd-9-6-quiz">Bài kiểm tra 9.6</a>, rồi sang <a href="/courses/system-design/learn?lessonSlug=sysd-10-1-tim-kiem">Bài 10.1 — Tìm kiếm và gợi ý gõ</a>.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">2-Bit Seat Bitset (Mảng bit 2 bit/ghế)</span><span class="v">Cách mã hoá nhị phân gói 4 trạng thái ghế vào đúng 1 byte giúp giảm hàng chục lần cỡ payload sơ đồ ghế và băng thông CDN.</span></div>
  <div class="kv"><span class="k">Partial UNIQUE Index (Chỉ mục duy nhất từng phần)</span><span class="v">Ràng buộc duy nhất có kèm mệnh đề WHERE (vd chỉ khi HELD/CONFIRMED) để dòng hết hạn ở lại làm lịch sử mà không cản khách sau.</span></div>
  <div class="kv"><span class="k">Sharded GA Buckets (Tồn kho GA chia xô)</span><span class="v">Tách một dòng đếm nóng thành N dòng độc lập để chạy UPDATE có điều kiện song song, tránh xếp hàng khoá một dòng.</span></div>
  <div class="kv"><span class="k">Exclusion Constraint (Ràng buộc loại trừ EXCLUDE USING gist)</span><span class="v">Ràng buộc của PostgreSQL cấm mọi cặp khoảng nửa mở [start, end) chồng nhau trên cùng tài nguyên ngay tại tầng CSDL.</span></div>
  <div class="kv"><span class="k">Two-Phase Queue Token (Token hai pha · kid · jti · fp · frontier)</span><span class="v">Cookie QUEUED ký HMAC không trạng thái (gắn tên khoá ký kid, poll tới khi seq &lt;= frontier) ghép với vé ADMITTED hạn ngắn mang mã dùng 1 lần (jti) trói vào userId và vân tay trình duyệt (fp).</span></div>
  <div class="kv"><span class="k">AIMD (Tăng cộng chậm · Giảm nhân nhanh)</span><span class="v">Bộ điều tiết phản hồi bóp tốc độ nhả người thật nhanh khi p99/5xx tăng vọt và mở lại từ từ khi máy chủ đã ổn định.</span></div>
  <div class="kv"><span class="k">Server-Side Grace Window (Cửa sổ ân hạn phía server)</span><span class="v">Giữ chỗ ở DB sống lâu hơn đồng hồ UI và cổng thanh toán (Hạn cổng ≤ Hạn UI &lt; Hạn DB) để đón gọn các webhook đang bay trên mạng.</span></div>
  <div class="kv"><span class="k">Mini-Saga &amp; Refund Outbox (Saga nhỏ &amp; Hộp thư hoàn tiền)</span><span class="v">Điều phối chuỗi giữ chỗ → thanh toán → xác nhận qua cổng ngoài bằng bút toán bù trừ ACID và khoá idempotency hoàn tiền xác định.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Đặt vé mở bán đột biến sập khi bạn thiết kế theo QPS trung bình thay vì phút đỉnh: luôn tính độ bão hoà pool DB bằng Định luật Little, nén sơ đồ ghế về bitset 2 bit và đặt trần giữ chỗ theo tài khoản trước khi viết API.</li>
  <li>Không bao giờ trông cậy vào kiểm-rồi-chèn ở app hay khoá Redis đơn độc — hãy chốt chặt tầng CSDL bằng Partial <code>UNIQUE</code> cho ghế VIP, Conditional <code>UPDATE</code> chia bucket + <code>CHECK</code> cho vé GA, <code>SKIP LOCKED</code> + thứ tự tăng dần cho đặt nhóm, và loại trừ khoảng nửa mở <code>[start, end)</code> cho phòng tập.</li>
  <li>Phòng chờ ảo chỉ thật sự bảo vệ origin khi lượt poll được cache ở Edge PoP, token ký HMAC có xoay khoá <code>kid</code> và tiêu thụ <code>jti</code> một lần, bộ lọc bot không chặn oan IP NAT trường học, và AIMD tự bóp van lúc cổng thanh toán chậm.</li>
  <li>Giữ đúng bất đẳng thức <code>Hạn cổng ≤ Hạn UI &lt; Hạn DB</code> giúp giảm hàng chục lần ca thanh toán trễ; với phần đuôi còn lại, TUYỆT ĐỐI không ghi đè chủ mới B — ghi Outbox hoàn tiền + <code>liability:refund_clearing</code> nguyên tử và đẩy ngay lỗi thẻ đóng vĩnh viễn sang <code>DEAD_LETTER</code> / <code>MANUAL_REVIEW</code>.</li>
  <li>Luôn kiểm chứng cả cấu hình mặc định lẫn kịch bản stress 2,5×–3× với các khẳng định chạy thật (<code>Double-booking=0</code>, <code>Studio-overlap=0</code>, <code>Ledger-Drift=0</code>), và ghi lại mọi lối tắt đã loại bỏ kèm ngưỡng xem xét lại trong <code>ADR-010</code>.</li>
</ul>

<a class="link-card" href="https://www.postgresql.org/docs/current/explicit-locking.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Documentation — Explicit Locking</span><span class="lc-sub">Tài liệu chính thức về khoá dòng, FOR UPDATE SKIP LOCKED, NOWAIT và cách tránh deadlock dùng cho Cửa 2.</span></span>
</a>
<a class="link-card" href="https://developers.cloudflare.com/waiting-room/" target="_blank" rel="noopener">
  <span class="lc-ico">⏳</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Waiting Room Documentation</span><span class="lc-sub">Hướng dẫn chính thức về phòng chờ ảo ngoài biên, xáo trộn trước giờ mở bán, cookie phiên và điều tiết tốc độ nhả người.</span></span>
</a>
<a class="link-card" href="https://stripe.com/blog/idempotency" target="_blank" rel="noopener">
  <span class="lc-ico">💳</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering — Designing Robust and Predictable APIs with Idempotency</span><span class="lc-sub">Bài kỹ thuật kinh điển về điểm khôi phục nguyên tử và idempotency key giúp retry hoàn tiền tự động không bao giờ chuyển đúp.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">🏛️</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders’ Library</span><span class="lc-sub">Chuỗi bài thực chiến của kỹ sư AWS về timeout, retry kèm backoff có jitter, cắt tải và chặn quá tải dây chuyền.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Documentation</span><span class="lc-sub">Tài liệu chuẩn cho các module có sẵn node:sqlite, node:crypto (createHmac, timingSafeEqual), node:zlib và node:perf_hooks dùng trong bài lab.</span></span>
</a>
</div>
`,
    },
    {
      title: "9.6 — Chapter 9 quiz|||9.6 — Kiểm tra Chương 9",
      slug: "sysd-9-6-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống tổng hợp Chương 9 (Đặt vé chống double-booking): cú sốc mở bán & Định luật Little, ghế có số (bitset 2 bit, Best-Available) vs vé không số (chia bucket GA + cờ ngắt sold-out) & giữ chỗ có hạn, Partial UNIQUE Index + đặt nhóm chống deadlock, FOR UPDATE SKIP LOCKED vs NOWAIT & Exclusion constraint khoảng nửa mở [start, end), phòng chờ ảo + cache biên + token 2 pha HMAC-SHA256, chống bot 4 tầng bảo vệ Wi-Fi NAT + xổ số sảnh chờ & điều tiết thích ứng AIMD, Mini-Saga ngân sách TTL (Hạn cổng <= Hạn UI < Hạn DB) + đường ống hoàn tiền Outbox/Dead-Letter, và Saga 2 hạn đặt phòng/mượn thiết bị LabFlow.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 9 · Lesson 9.6 · Chapter 9 Quiz</span>
<h2>Verify your Chapter 9 instincts: flash-sale inventory, anti-double-booking locks, virtual waiting rooms, and hold-pay-confirm Mini-Sagas</h2>
<p class="lead">Eight production-scenario questions testing how you connect every defense layer of Chapter 9 — flash-sale spike math and 2-bit bitset seat maps, assigned vs GA inventory with Timed Holds, database-level anti-double-booking guards (Partial <code>UNIQUE</code>, sharded <code>UPDATE ... WHERE</code>, <code>SKIP LOCKED</code>, and half-open <code>EXCLUDE USING gist</code>), edge virtual waiting rooms with HMAC tokens and Adaptive AIMD, and crash-safe Mini-Sagas with late-payment compensation and LabFlow two-stage approvals. You have 12 minutes; choose by failure modes, modeled trade-offs, and invariants rather than memorizing numbers.</p>

<div class="callout ok"><p><strong>Target: at least 7/8.</strong> The questions follow the exact order of Chapter 9 (<a href="/courses/system-design/learn?lessonSlug=sysd-9-1-bai-toan">9.1 Inventory, Holds &amp; Flash-Sale Spike</a> &rarr; <a href="/courses/system-design/learn?lessonSlug=sysd-9-2-chong-trung">9.2 Preventing Double-Booking: Constraints, Locks &amp; Conditional Updates</a> &rarr; <a href="/courses/system-design/learn?lessonSlug=sysd-9-3-hang-cho">9.3 Virtual Waiting Rooms &amp; Admission Control</a> &rarr; <a href="/courses/system-design/learn?lessonSlug=sysd-9-4-thanh-toan-giu-cho">9.4 Hold &rarr; Pay &rarr; Confirm, Timeouts &amp; Compensation</a> &rarr; <a href="/courses/system-design/learn?lessonSlug=sysd-9-5-lab">9.5 Lab 9 &amp; Milestone 9</a>). Every explanation links back to the exact lesson to review before you move on to search, recommendations, and leaderboards in <a href="/courses/system-design/learn?lessonSlug=sysd-10-1-tim-kiem">Chapter 10</a>.</p></div>

<h3>Mental model: one fan click across Chapter 9 (9.1 &rarr; 9.4)</h3>
<p>Follow a single buyer&apos;s request from opening-second surge to confirmed ticket (or compensated refund) before starting the quiz:</p>
<pre><code class="language-text">[300,000 Fans + Bots at T = 00:00]
      |
      v  (9.3 Edge Gate: Pre-Queue Random + 4-Layer Bot Gate + Edge Cache 5s)
[Virtual Waiting Room: Stateless HMAC QUEUED -&gt; Single-Use ADMITTED (jti + fp)]
      |  (Paced via Little&apos;s Law + Adaptive AIMD on origin p99 / 5xx)
      v  (9.1 Read/Write Split: 2-bit Bitset at Edge + Short Timed Hold 7-10 min)
[Hold Gate: MAX_HOLD_PER_USER Cap + Lazy Expiration + Active Sweeper]
      |
      v  (9.2 Database Final Gate: Zero Double-Booking in PostgreSQL ACID)
  +---&gt; Assigned Seat: Partial UNIQUE (HELD/CONFIRMED) + lock seats ORDER BY seat_code ASC
  +---&gt; Best-Available: SELECT ... FOR UPDATE SKIP LOCKED (0 ms lock wait)
  +---&gt; General Admission: Sharded Buckets + UPDATE ... WHERE available &gt;= qty + CHECK
  +---&gt; LabFlow Rooms/Kits: EXCLUDE USING gist [start, end) (HELD/PENDING_APPROVAL/CONFIRMED) + 23P01
      |
      v  (9.4 Mini-Saga: Close DB tx -&gt; Gateway &lt;= UI &lt; DB + 60s Grace Window)
[Webhook Inbox] --&gt; On-Time / Grace: CONFIRMED (Drift = 0)
                --&gt; Late &amp; Seat Sold to B: Never overwrite B -&gt; Outbox (refund:&lt;attempt_id&gt;)
                    --&gt; 503: Retry + Backoff/Jitter | CARD_CLOSED: DEAD_LETTER + P1</code></pre>

<p><strong>Everyday analogy — a four-checkpoint stadium launch:</strong></p>
<ul>
  <li><strong>Gate 1 · Stadium fence &amp; lottery turnstile (<a href="/courses/system-design/learn?lessonSlug=sysd-9-3-hang-cho">9.3 Waiting Room</a>):</strong> Never let 300,000 fans stampede the box office at once. Hold early arrivals in an outer plaza, shuffle entry randomly at opening time, stamp tamper-proof entry bracelets (HMAC + single-use <code>jti</code>), route suspected scalper bots into a quiet slow lane instead of blocking whole university buses (campus Wi-Fi NAT), and slow the turnstiles automatically whenever the inner ticket counters back up (AIMD).</li>
  <li><strong>Gate 2 · Seat board &amp; 8-minute basket (<a href="/courses/system-design/learn?lessonSlug=sysd-9-1-bai-toan">9.1 Inventory &amp; Holds</a>):</strong> Hang compact color-coded seat boards outside (2-bit bitset) so fans do not crowd the counter just to look, auto-assign Best-Available seats during the rush so 50 people do not grab the same chair, split standing tickets across 10 ticket boxes (sharded GA buckets with a sold-out sign), and limit each person to a small 7–10 minute basket so hoarders cannot freeze the whole stadium.</li>
  <li><strong>Gate 3 · Master seat ledger at the counter (<a href="/courses/system-design/learn?lessonSlug=sysd-9-2-chong-trung">9.2 Anti-Double-Booking</a>):</strong> Even if two clerks slip past earlier checks, the master seat register refuses to write two active names on one chair (Partial <code>UNIQUE</code>), lets clerks skip occupied rows instead of waiting in line (<code>SKIP LOCKED</code>), locks multi-chair family bookings in alphabetical order (no deadlock), and rejects overlapping rehearsal-room hours while allowing back-to-back sessions (<code>[start, end)</code> Exclusion).</li>
  <li><strong>Gate 4 · Cashier receipt &amp; compensation desk (<a href="/courses/system-design/learn?lessonSlug=sysd-9-4-thanh-toan-giu-cho">9.4 Mini-Saga</a>):</strong> Close the seat register before the customer walks to the bank teller (never hold a DB transaction across HTTP). Set the bank slip to expire no later than the basket timer (<code>Gateway &lt;= UI &lt; DB</code> with a 60 s server grace window). If bank confirmation still arrives late after someone else bought the chair, never evict the new owner — issue an automatic idempotent refund from the compensation desk (Outbox) and escalate closed cards to a human clerk (<code>MANUAL_REVIEW</code>).</li>
</ul>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">9.1</span><div class="lz-nbody"><div class="lz-ntitle">Flash-Sale Physics &rarr; Read/Write Split, Bitset &amp; Timed Holds</div><div class="lz-nsub">Average QPS hides launch spikes (<code>3,407&times;–4,499&times;</code> in the 9.1 model) that overflow DB pools under Little&apos;s Law; pair baseline DB + edge waiting room (<code>81.2%</code> cheaper in the 9.1 cost model than a 24/7 peak cluster), compress 50,000-seat maps with a 2-bit bitset (<code>10.20 KiB</code> vs <code>310.6 KiB</code> JSON gzip, <code>30.5&times;</code> smaller), use Best-Available + sharded GA buckets with a sold-out flag + <code>bucket_no</code>, and bound ghost inventory with 7–10 min holds, per-user caps, Lazy Expiration, and an Active Sweeper.</div></div></div>
  <div class="lz-node"><span class="lz-badge">9.2</span><div class="lz-nbody"><div class="lz-ntitle">Database Final Gate &rarr; Constraints, Locks &amp; Time Ranges</div><div class="lz-nsub">Enforce Partial <code>UNIQUE (event_id, seat_code) WHERE status IN (&apos;HELD&apos;, &apos;CONFIRMED&apos;)</code> (catching <code>23505</code> &rarr; <code>409</code> while keeping <code>EXPIRED</code> audit rows), use <code>FOR UPDATE SKIP LOCKED</code> for Best-Available (in the 9.2 simulation assuming 1,000 buyers racing for 100 seats, 15 ms tx, max 5 NOWAIT retries: <code>39 ms</code> vs <code>1,500 ms</code> blocking, avoiding <code>NOWAIT</code>&apos;s <code>4,927</code> retry errors), lock multi-seat groups on the <code>seats</code> table via <code>SELECT ... FROM seats WHERE event_id=$1 AND seat_code = ANY($2) ORDER BY seat_code ASC FOR UPDATE</code> before inserting holds, use sharded <code>UPDATE ... WHERE available &gt;= qty</code> + <code>CHECK (available &gt;= 0)</code> for GA, and enforce LabFlow slots with <code>EXCLUDE USING gist</code> half-open <code>[start, end)</code> <code>WHERE (status IN (&apos;HELD&apos;, &apos;PENDING_APPROVAL&apos;, &apos;CONFIRMED&apos;))</code> (catching <code>23P01</code> or <code>ON CONFLICT [ON CONSTRAINT ...] DO NOTHING</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">9.3</span><div class="lz-nbody"><div class="lz-ntitle">Edge Admission &rarr; Virtual Waiting Room, HMAC Tokens &amp; AIMD</div><div class="lz-nsub">Pace admissions via <code>R_admit = M_active / T_checkout</code>, slash origin polling <code>18,750&times;</code> (<code>150,000 &rarr; 8.0 req/s</code> in the 9.3 model assuming 300k users, 2 s naive vs 15 s jittered polls + 5 s cache across 40 Edge PoPs), verify stateless HMAC-SHA256 <code>QUEUED</code> tokens (<code>kid</code> rotation, <code>timingSafeEqual</code>, <code>0</code> DB hits) before single-use <code>ADMITTED</code> passes (<code>jti</code> + <code>userId</code>/<code>fp</code>), shuffle pre-queue arrivals randomly, protect campus Wi-Fi NAT via 4-layer bot defense + <code>SLOW_SHADOW</code>, and auto-throttle with AIMD on p99/5xx spikes.</div></div></div>
  <div class="lz-node"><span class="lz-badge">9.4</span><div class="lz-nbody"><div class="lz-ntitle">Cross-Gateway Consistency &rarr; Mini-Saga, Outbox &amp; LabFlow Two-Stage TTL</div><div class="lz-nsub">Never hold DB locks across external gateways (no 2PC); enforce <code>Gateway &lt;= UI &lt; DB</code> (in the 9.4 illustrative model assuming 100k holds and <code>2.40% &rarr; 0.12%</code> late rates, aligning gateway <code>15&rarr;8 min</code> plus a <code>60 s</code> grace window — DB <code>8&rarr;9 min</code> — lowers late cases from <code>2,400</code> to <code>120</code>), protect buyer B on late webhooks via atomic compensation + <code>liability:refund_clearing</code> + <code>outbox_events</code> (<code>Idempotency-Key: refund:&lt;attempt_id&gt;</code>), size Refund Workers via Little&apos;s Law, split retryable <code>503</code> from permanent <code>CARD_CLOSED</code> (<code>DEAD_LETTER</code> + P1), and separate <code>PAY_HOLD_MIN</code> from <code>APPROVAL_TTL_MIN</code> in LabFlow with double-entry deposit escrow (<code>Drift = 0</code>).</div></div></div>
</div>

<h3>How companies do it &amp; real-world connection (<code>cuongthai.com</code> / LabFlow / StagePass)</h3>
<div class="note-ct">
  <p><strong>From one 6 GB VPS (<code>cuongthai.com</code>) to LabFlow, StagePass, Ticketmaster, and Slack:</strong> On <code>cuongthai.com</code> today (Cloudflare &rarr; nginx &rarr; Docker Compose on a single 6 GB RAM VPS), three real operational lessons map directly onto Chapter 9: (1) Cloudflare cutting requests past <code>~100–125 s</code> with HTTP <code>524</code> (observed on <code>cuongthai.com</code>; verify exact plan limits in Cloudflare Error 524 docs) reinforces why checkout holds must commit in milliseconds and close the DB transaction before external payment (<strong>9.1 / 9.4</strong>); (2) the <strong>19–20/08/2026</strong> duplicate desktop release incident — where GitHub Actions <code>concurrency:</code> only queued overlapping runs instead of blocking duplicate releases — mirrors why application-layer queues or Redis locks cannot replace a hard database final gate like Partial <code>UNIQUE</code> or <code>EXCLUDE USING gist</code> (<strong>9.2</strong>); and (3) CT Work&apos;s task-lease model with heartbeat plus a 60-second expiry sweeper mirrors Timed Holds and LabFlow&apos;s two-stage approval sweeper (<strong>9.1 / 9.4</strong>). Across <strong>LabFlow</strong> (FPTU SWP391 / capstone), students reserve lab rooms and AIoT kits (<code>OSC-04</code>, <code>LAB-AIOT-302</code>) using half-open <code>[start, end)</code> exclusion, double-entry deposit escrow, and separate <code>PAY_HOLD_MIN</code> + <code>APPROVAL_TTL_MIN</code> timers, while <strong>StagePass</strong> (<a href="/courses/system-design/learn?lessonSlug=sysd-9-5-lab">Lab 9</a>) audits all four gates end to end. At industry scale, the <strong>Ticketmaster Taylor Swift tour presale overload (15/11/2022)</strong> illustrates qualitatively how fan demand and bot traffic far exceeding projections can overload a presale, while <strong>Slack&apos;s &quot;2-22-22&quot; incident (22/02/2022)</strong> (official Slack Engineering postmortem) shows why throttling incoming sessions at the API edge protects backend databases and already-connected users — complemented by <strong>Amazon Builders&apos; Library (2019)</strong> on combining bounded timeouts, exponential backoff with jitter, and idempotency.</p>
</div>

<h3>Self-check before you start</h3>
<ul>
  <li><strong>9.1 Flash-Sale Spikes &amp; Payload Compression:</strong> I can compute peak DB connections via Little&apos;s Law (<code>L = &lambda; &times; W</code>), justify baseline DB + edge waiting room vs a 24/7 peak cluster (<code>81.2%</code> cost reduction in the 9.1 model), explain why Best-Available eliminates stale-map <code>409</code> storms, and pack 50,000 seat statuses into a 2-bit bitset (<code>10.20 KiB</code> vs <code>310.6 KiB</code> JSON gzip) (<a href="/courses/system-design/learn?lessonSlug=sysd-9-1-bai-toan">Lesson 9.1</a>).</li>
  <li><strong>9.1 GA Sharding &amp; Timed Holds:</strong> I can split GA stock across <code>N</code> buckets with an active-bucket sold-out circuit breaker and record <code>bucket_no</code> (or <code>hold_allocations</code> when coalescing) on each hold, choose balanced 7–10 min hold TTLs to limit ghost inventory, enforce both active-hold and total-ticket caps per user, and pair Lazy Expiration (running <code>UPDATE ... SET status = &apos;EXPIRED&apos; WHERE ... AND expires_at &lt;= now()</code> in the same transaction before <code>INSERT</code>) with an Active Sweeper (<a href="/courses/system-design/learn?lessonSlug=sysd-9-1-bai-toan">Lesson 9.1</a>).</li>
  <li><strong>9.2 Partial <code>UNIQUE</code>, Conditional <code>UPDATE</code> &amp; Deadlock Order:</strong> I can enforce single-owner seats with Partial <code>UNIQUE WHERE status IN (&apos;HELD&apos;, &apos;CONFIRMED&apos;)</code> while preserving <code>EXPIRED</code> audit rows (mapping <code>23505</code> to <code>409</code>, and expiring stale <code>HELD</code> rows in-tx before <code>INSERT</code>), use atomic <code>UPDATE ... WHERE available &gt;= qty</code> + <code>CHECK (available &gt;= 0)</code> for GA buckets, and prevent multi-seat deadlocks by locking the pre-populated <code>seats</code> table (<em>not</em> the <code>holds</code> table, where free seats have no row yet so <code>FOR UPDATE</code> locks nothing) via <code>SELECT seat_code FROM seats WHERE event_id = $1 AND seat_code = ANY($2) ORDER BY seat_code ASC FOR UPDATE</code> (e.g., requests clicking <code>[A2, A1]</code> and <code>[A1, A2]</code> both lock <code>A1</code> then <code>A2</code> on <code>seats</code>), and only then running <code>INSERT</code> into holds (<a href="/courses/system-design/learn?lessonSlug=sysd-9-2-chong-trung">Lesson 9.2</a>).</li>
  <li><strong>9.2 <code>SKIP LOCKED</code> &amp; Half-Open <code>EXCLUDE USING gist</code>:</strong> I can explain why <code>FOR UPDATE SKIP LOCKED</code> outperforms blocking <code>FOR UPDATE</code> and <code>NOWAIT + retry</code> for Best-Available allocation, and model LabFlow room/equipment slots with <code>EXCLUDE USING gist</code> on half-open <code>[start, end)</code> ranges <code>WHERE (status IN (&apos;HELD&apos;, &apos;PENDING_APPROVAL&apos;, &apos;CONFIRMED&apos;))</code> (requiring <code>btree_gist</code>; PostgreSQL forbids <code>ON CONFLICT DO UPDATE</code> — and newer versions forbid <code>DO SELECT</code> — and cannot infer an arbiter from a column list for <code>EXCLUDE</code>, whereas <code>ON CONFLICT [ON CONSTRAINT &lt;name&gt;] DO NOTHING</code> works on non-deferrable constraints with 0 returned rows = overlap, or catch <code>23P01</code>) (<a href="/courses/system-design/learn?lessonSlug=sysd-9-2-chong-trung">Lesson 9.2</a>).</li>
  <li><strong>9.3 Virtual Waiting Rooms, HMAC Tokens &amp; Bot/AIMD Controls:</strong> I can size admission rates with <code>M_active = R_admit &times; T_checkout</code>, cut origin polling with edge-cached <code>serving_seq</code> + jitter, separate stateless HMAC-SHA256 <code>QUEUED</code> tokens (<code>kid</code> rotation) from single-use <code>ADMITTED</code> passes (<code>jti</code> + <code>userId</code>/<code>fp</code>), shuffle pre-queue lobbies, defend against bots without blocking shared campus Wi-Fi NAT (<code>SLOW_SHADOW</code>), and adapt admission via AIMD when origin p99/5xx spikes (<a href="/courses/system-design/learn?lessonSlug=sysd-9-3-hang-cho">Lesson 9.3</a>).</li>
  <li><strong>9.4 Mini-Saga, Automatic Refunds &amp; LabFlow Approvals:</strong> I can enforce <code>Gateway Expiry &lt;= UI Expiry &lt; DB Expiry</code> (Server-Side Grace Window), handle late webhooks without ever overwriting buyer B, commit compensation + <code>liability:refund_clearing</code> + <code>outbox_events</code> (<code>refund:&lt;attempt_id&gt;</code>) atomically, size Refund Workers via Little&apos;s Law, route <code>CARD_CLOSED</code> to <code>DEAD_LETTER</code>/<code>MANUAL_REVIEW</code> + P1, and split <code>PAY_HOLD_MIN</code> vs <code>APPROVAL_TTL_MIN</code> in LabFlow with double-entry escrow (<a href="/courses/system-design/learn?lessonSlug=sysd-9-4-thanh-toan-giu-cho">Lesson 9.4</a>).</li>
</ul>

<h3>Quick jargon decoder (1-line refreshers)</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">2-Bit Seat Bitset &amp; Best-Available (<a href="/courses/system-design/learn?lessonSlug=sysd-9-1-bai-toan">9.1</a>)</span><span class="v">Encoding 4 seat states in 2 bits (4 seats/byte, <code>30.5&times;</code> smaller than JSON gzip for 50k seats) while letting the server auto-pick the best free seat to eliminate stale-map <code>409</code> retry storms.</span></div>
  <div class="kv"><span class="k">Ghost Inventory &amp; Lazy/Sweeper (<a href="/courses/system-design/learn?lessonSlug=sysd-9-1-bai-toan">9.1</a>)</span><span class="v">Seats locked by abandoned unpaid holds. Because a partial index predicate cannot call <code>now()</code>, an expired <code>HELD</code> row still sits in the unique index and throws <code>23505</code> to the next buyer — so Lazy Expiration must run <code>UPDATE ... SET status = &apos;EXPIRED&apos; WHERE ... AND status = &apos;HELD&apos; AND expires_at &lt;= now()</code> inside the same transaction <em>before</em> <code>INSERT</code>, while an Active Sweeper returns unvisited GA/assigned holds in batches.</span></div>
  <div class="kv"><span class="k">Partial <code>UNIQUE</code> Index (<a href="/courses/system-design/learn?lessonSlug=sysd-9-2-chong-trung">9.2</a>)</span><span class="v">A PostgreSQL unique index scoped to <code>WHERE status IN (&apos;HELD&apos;, &apos;CONFIRMED&apos;)</code> so only one active owner holds a seat while <code>EXPIRED</code>/<code>CANCELLED</code> rows stay for audit. Since the predicate cannot use <code>now()</code>, an expired <code>HELD</code> row still blocks inserts (<code>23505</code>) until Lazy Expiration runs <code>UPDATE ... SET status = &apos;EXPIRED&apos; WHERE ... AND expires_at &lt;= now()</code> in-tx before <code>INSERT</code> (or the Active Sweeper updates it).</span></div>
  <div class="kv"><span class="k"><code>FOR UPDATE SKIP LOCKED</code> (<a href="/courses/system-design/learn?lessonSlug=sysd-9-2-chong-trung">9.2</a>)</span><span class="v">Row-locking clause that steps past rows already locked by concurrent transactions instead of waiting (blocking) or failing immediately (<code>NOWAIT</code>).</span></div>
  <div class="kv"><span class="k"><code>EXCLUDE USING gist</code> <code>[start, end)</code> (<a href="/courses/system-design/learn?lessonSlug=sysd-9-2-chong-trung">9.2</a>)</span><span class="v">PostgreSQL GiST constraint rejecting overlapping half-open intervals on the same resource (LabFlow uses <code>WHERE status IN (&apos;HELD&apos;, &apos;PENDING_APPROVAL&apos;, &apos;CONFIRMED&apos;)</code>) while allowing adjacent bookings; apps use <code>ON CONFLICT [ON CONSTRAINT ...] DO NOTHING</code> (0 rows = overlap; <code>DO UPDATE</code> is forbidden) or catch <code>23P01</code>.</span></div>
  <div class="kv"><span class="k">2-Phase HMAC Token (<code>kid</code> / <code>jti</code> / <code>fp</code>) (<a href="/courses/system-design/learn?lessonSlug=sysd-9-3-hang-cho">9.3</a>)</span><span class="v">Stateless HMAC-signed <code>QUEUED</code> cookie (key ID <code>kid</code> for zero-downtime rotation) exchanged at turn time for a short-lived single-use <code>ADMITTED</code> pass (unique <code>jti</code> bound to <code>userId</code> and fingerprint <code>fp</code>).</span></div>
  <div class="kv"><span class="k">Pre-Queue Random &amp; AIMD (<a href="/courses/system-design/learn?lessonSlug=sysd-9-3-hang-cho">9.3</a>)</span><span class="v">Shuffling everyone waiting before launch to neutralize millisecond bots, paired with Additive Increase / Multiplicative Decrease admission pacing driven by origin p99 latency and 5xx errors.</span></div>
  <div class="kv"><span class="k">Mini-Saga &amp; Timeout Budget (<a href="/courses/system-design/learn?lessonSlug=sysd-9-4-thanh-toan-giu-cho">9.4</a>)</span><span class="v">Coordinating local hold &rarr; external payment &rarr; confirm/compensating refund without distributed 2PC, enforcing <code>Gateway &lt;= UI &lt; DB</code> (Server-Side Grace Window) and an Outbox refund pipeline.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Five Chapter 9 architecture reflexes that cost the most points.</strong> First, sizing a 24/7 DB cluster for a 10-second spike or serving uncached full JSON maps for 50,000 seats, splitting GA across 10 buckets <em>without</em> a sold-out circuit breaker (causing a <code>16.1&times;</code> write blowup once empty in the 9.1 simulation) or forgetting <code>bucket_no</code> on holds, or setting 30-minute holds with no per-user cap. Second, trusting Redis <code>SET NX</code> as the sole uniqueness guard instead of PostgreSQL Partial <code>UNIQUE</code>, deleting expired holds to reuse a full <code>UNIQUE</code> index (erasing audit trails), forgetting to run Lazy Expiration <code>UPDATE ... SET status = &apos;EXPIRED&apos; WHERE ... AND expires_at &lt;= now()</code> in-tx before <code>INSERT</code>, locking the <code>holds</code> table instead of <code>seats</code> for multi-seat orders, using <code>FOR UPDATE NOWAIT</code> for Best-Available (causing <code>4,927</code> <code>55P03</code> retries and leaving 77/100 seats unsold in the 9.2 simulation), using <code>UNIQUE(resource_id, start_at, end_at)</code>, closed intervals <code>[start, end]</code>, or omitting <code>PENDING_APPROVAL</code> in LabFlow&apos;s <code>EXCLUDE</code> predicate, or trying <code>ON CONFLICT DO UPDATE</code> / column-list arbiter inference on <code>EXCLUDE</code> instead of <code>ON CONFLICT [ON CONSTRAINT &lt;name&gt;] DO NOTHING</code> (0 returned rows = overlap) or catching <code>23P01</code>. Third, letting 300,000 browsers poll origin every 2 s without edge-caching <code>serving_seq</code>, relying on raw HTTP <code>503</code> or pure FIFO (in the 9.3 simulation of 1,000 tickets and 6,000 fans + 4,000 bots, bots take <code>94.3%</code> under raw <code>503</code> and <code>100.0%</code> under pure FIFO), trusting client-side React CAPTCHA or hard per-IP bans that kill campus Wi-Fi NAT students, or skipping <code>jti</code>/<code>fp</code> binding on <code>ADMITTED</code> passes. Fourth, running a static admission rate when checkout slows down instead of AIMD (or extrapolating a local Node.js <code>node:crypto</code> benchmark to Cloudflare Workers whether using Web Crypto or <code>node:crypto</code> via <code>nodejs_compat</code>). Fifth, setting Gateway Expiry longer than DB Expiry (<code>UI 8m | DB 8m | Gateway 15m</code>), holding DB transactions open or assuming payment gateways support 2PC, overwriting buyer B&apos;s confirmed seat on a late webhook, retrying permanent <code>CARD_CLOSED</code> refunds forever instead of <code>DEAD_LETTER</code> + P1, or merging LabFlow payment hold and lecturer approval into one giant hold.</p></div>

<h3>Chapter 9 map at a glance</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">9.1 · Spike &amp; Stock</span><span class="lz-t">Bitset, GA Buckets &amp; Holds</span><span class="lz-d">Split Read/Write planes, compress 50k seat maps with 2-bit bitsets, choose Best-Available + sharded GA with sold-out breaker, and bound ghost seats via 7–10 min Timed Holds + caps + Sweeper.</span></div>
  <div class="lz-step"><span class="lz-k">9.2 · DB Locks</span><span class="lz-t">4 Anti-Double-Booking Gates</span><span class="lz-d">Partial <code>UNIQUE</code> (<code>23505</code> &rarr; <code>409</code>), <code>SKIP LOCKED</code> Best-Available, canonical <code>ORDER BY seat_code ASC</code> on <code>seats</code> for groups, sharded conditional <code>UPDATE</code> + <code>CHECK</code>, and <code>EXCLUDE USING gist</code> <code>[start, end)</code> (<code>23P01</code>).</span></div>
  <div class="lz-step"><span class="lz-k">9.3 · Edge Queue</span><span class="lz-t">Waiting Room, Bots &amp; AIMD</span><span class="lz-d">Little&apos;s Law pacing, edge-cached <code>serving_seq</code>, stateless HMAC <code>QUEUED</code> &rarr; single-use <code>ADMITTED</code> (<code>jti</code>+<code>fp</code>), pre-queue lottery, NAT-safe 4-layer bot defense (<code>SLOW_SHADOW</code>), and AIMD throttling.</span></div>
  <div class="lz-step"><span class="lz-k">9.4 · Mini-Saga</span><span class="lz-t">Late Pay, Refunds &amp; LabFlow</span><span class="lz-d">Enforce <code>Gateway &lt;= UI &lt; DB</code> (Grace Window), never overwrite buyer B, push atomic <code>liability:refund_clearing</code> + Outbox (<code>refund:&lt;attempt_id&gt;</code>), split <code>503</code> vs <code>CARD_CLOSED</code>, and run two-stage LabFlow approvals.</span></div>
  <div class="lz-step"><span class="lz-k">9.5 &rarr; 10.1</span><span class="lz-t">Lab 9, Milestone 9 &amp; Ch. 10</span><span class="lz-d">Pass the 4-gate StagePass audit and tag <code>milestone-9</code>, pass this 8-question quiz, then move to Chapter 10 for search, recommendations, and real-time leaderboards.</span></div>
</div>

<h3>What an interviewer will ask (Chapter 9 synthesis)</h3>
<div class="callout warn">
  <p>After the 8 multiple-choice questions, practice answering these three open-ended synthesis prompts out loud (3–5 minutes each) — interviewers test how tightly you connect edge admission control, database concurrency gates, and cross-gateway compensation into one failure-proof booking core:</p>
  <ol>
    <li><strong>&quot;Design a flash-sale ticketing system for 50,000 seats (VIP assigned + GA standing) facing 300,000 fans and bots at launch, without paying for a massive 24/7 database or double-selling a single seat.&quot;</strong>
      <br><em>Strong structure:</em> (1) Quantify peak vs average via Little&apos;s Law to show why a 100-connection DB pool overflows without edge pacing, and put a baseline DB behind a virtual waiting room + edge CDN (saving ~81% in the 9.1 cost model vs a 24/7 peak cluster); (2) use a pre-queue lobby shuffled randomly at launch, 15 s jittered polling against a 5 s edge-cached <code>serving_seq</code> (cutting origin polling <code>18,750&times;</code> in the 9.3 40-PoP model), stateless HMAC-SHA256 <code>QUEUED</code> tokens &rarr; single-use <code>ADMITTED</code> passes (<code>jti</code> + <code>userId</code>/<code>fp</code>), 4-layer bot defense with <code>SLOW_SHADOW</code> (protecting shared campus Wi-Fi NAT), and Adaptive AIMD; (3) serve 50k seat maps via gzipped 2-bit bitset (<code>10.20 KiB</code> vs <code>310.6 KiB</code> JSON), default to Best-Available via <code>FOR UPDATE SKIP LOCKED</code>, enforce Partial <code>UNIQUE WHERE status IN (&apos;HELD&apos;, &apos;CONFIRMED&apos;)</code> + Lazy Expiration in-tx before <code>INSERT</code> + canonical <code>SELECT ... FROM seats WHERE event_id=$1 AND seat_code = ANY($2) ORDER BY seat_code ASC FOR UPDATE</code> for group orders, and shard GA stock across 10 buckets with a sold-out circuit breaker, <code>bucket_no</code>, and <code>CHECK (available &gt;= 0)</code>.</li>
    <li><strong>&quot;A buyer&apos;s bank payment succeeds 40 seconds after their seat hold expired, and another fan already confirmed that exact seat. Walk through how your architecture prevents double-booking and guarantees the first buyer gets refunded safely even if a worker crashes.&quot;</strong>
      <br><em>Strong structure:</em> (1) First prevent most late payments by enforcing the timeout inequality <code>Gateway Expiry &lt;= UI Expiry &lt; DB Expiry</code> (in the 9.4 illustrative model assuming 100k holds and <code>2.40% &rarr; 0.12%</code> late rates, aligning gateway <code>15&rarr;8 min</code> plus a <code>60 s</code> Server-Side Grace Window — DB <code>8&rarr;9 min</code> — lowers late cases from <code>2,400</code> to <code>120</code>); (2) when a late webhook still arrives past DB expiry and the seat is now owned by buyer B, NEVER overwrite buyer B — commit inside one ACID transaction: record the webhook in <code>webhook_inbox</code>, transition buyer A&apos;s saga to <code>COMPENSATING_REFUND</code>, book <code>liability:refund_clearing</code> in the double-entry ledger, and insert an <code>outbox_events</code> job with deterministic <code>Idempotency-Key: refund:&lt;attempt_id&gt;</code>; (3) have Refund Workers (sized via Little&apos;s Law) claim jobs with <code>FOR UPDATE SKIP LOCKED</code>, retry transient <code>503</code>/timeouts with exponential backoff + jitter (querying gateway refund state if an outage outlasts the gateway&apos;s ~24 h idempotency TTL), and route permanent errors like <code>CARD_CLOSED</code> straight to <code>DEAD_LETTER</code> + <code>MANUAL_REVIEW</code> + P1 alert.</li>
    <li><strong>&quot;How does booking lab rooms and AIoT equipment in LabFlow differ from concert seats, and how do you handle overlapping hours plus forgotten lecturer approvals?&quot;</strong>
      <br><em>Strong structure:</em> (1) Concert seats are discrete IDs guarded by Partial <code>UNIQUE</code>, whereas LabFlow rooms/kits (<code>LAB-AIOT-302</code>, <code>OSC-04</code>) are continuous time intervals where <code>UNIQUE(resource_id, start_at, end_at)</code> fails on partial overlaps — enforce <code>EXCLUDE USING gist (resource_id WITH =, tstzrange(start_at, end_at, &apos;[)&apos;) WITH &amp;&amp;) WHERE (status IN (&apos;HELD&apos;, &apos;PENDING_APPROVAL&apos;, &apos;CONFIRMED&apos;))</code> (requiring <code>btree_gist</code>, including <code>PENDING_APPROVAL</code> so another group cannot double-book a deposit-paid room awaiting review, catching <code>23P01</code> or using <code>ON CONFLICT [ON CONSTRAINT ...] DO NOTHING</code>, and allowing adjacent <code>[09:00, 11:00)</code> and <code>[11:00, 13:00)</code>); (2) split the saga into two distinct deadlines — short <code>PAY_HOLD_MIN</code> (e.g., 10 min) for deposit payment and longer <code>APPROVAL_TTL_MIN</code> (e.g., 120 min) for human lecturer review — while parking deposits in a double-entry escrow account (<code>Drift = 0</code>); (3) both explicit lecturer rejection and the Approval Sweeper atomically release the room slot and enqueue/post an idempotent deposit refund back to the student group&apos;s wallet.</li>
  </ol>
</div>

<h3>Missed a question? Jump straight to the lesson</h3>
<table>
  <thead>
    <tr><th>Quiz questions</th><th>Topic tested</th><th>Review lesson</th></tr>
  </thead>
  <tbody>
    <tr><td>Q1 &amp; Q2</td><td>Flash-sale spikes &amp; Little&apos;s Law, 24/7 DB vs edge waiting room cost, 2-bit bitset seat maps, Best-Available, sharded GA buckets + sold-out breaker + <code>bucket_no</code>, Timed Holds, per-user caps &amp; Lazy/Active Sweeper</td><td><a href="/courses/system-design/learn?lessonSlug=sysd-9-1-bai-toan">9.1 Inventory, Holds &amp; Flash-Sale Spike</a></td></tr>
    <tr><td>Q3 &amp; Q4</td><td>Partial <code>UNIQUE</code> (<code>23505</code> &rarr; <code>409</code>) preserving audit rows + in-tx Lazy Expiration, locking <code>seats</code> via canonical <code>ORDER BY seat_code ASC</code> for deadlock prevention, sharded <code>UPDATE ... WHERE available &gt;= qty</code> + <code>CHECK</code>, <code>FOR UPDATE SKIP LOCKED</code> vs <code>NOWAIT</code>/blocking, and <code>EXCLUDE USING gist</code> half-open <code>[start, end)</code> (<code>HELD</code>/<code>PENDING_APPROVAL</code>/<code>CONFIRMED</code>, <code>23P01</code>)</td><td><a href="/courses/system-design/learn?lessonSlug=sysd-9-2-chong-trung">9.2 Preventing Double-Booking: Constraints, Locks &amp; Conditional Updates</a></td></tr>
    <tr><td>Q5 &amp; Q6</td><td>Virtual waiting room Little&apos;s Law pacing, 15 s jitter + 5 s Edge PoP polling cache, 2-phase HMAC tokens (<code>kid</code> / <code>jti</code> / <code>fp</code>), pre-queue random lottery, NAT-safe 4-layer bot defense (<code>SLOW_SHADOW</code>), and Adaptive AIMD</td><td><a href="/courses/system-design/learn?lessonSlug=sysd-9-3-hang-cho">9.3 Virtual Waiting Rooms &amp; Admission Control</a></td></tr>
    <tr><td>Q7 &amp; Q8</td><td>Mini-Saga timeout budget (<code>Gateway &lt;= UI &lt; DB</code> + 60 s Grace Window), late-payment decision tree never overwriting buyer B, Outbox + <code>refund:&lt;attempt_id&gt;</code> + Little&apos;s Law Refund Workers, <code>503</code> vs <code>CARD_CLOSED</code> (<code>DEAD_LETTER</code>/P1), and LabFlow 2-stage deposit + approval Saga</td><td><a href="/courses/system-design/learn?lessonSlug=sysd-9-4-thanh-toan-giu-cho">9.4 Hold &rarr; Pay &rarr; Confirm, Timeouts &amp; Compensation</a></td></tr>
    <tr><td>All (stress tests)</td><td>End-to-end 4-gate StagePass audit &amp; Milestone 9 (<code>ADR-010</code>)</td><td><a href="/courses/system-design/learn?lessonSlug=sysd-9-5-lab">9.5 Lab 9 &amp; Milestone 9</a></td></tr>
  </tbody>
</table>

<h3>Review references</h3>
<a class="link-card" href="https://developers.cloudflare.com/waiting-room/" target="_blank" rel="noopener">
  <span class="lc-ico">⏳</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Waiting Room Official Documentation</span><span class="lc-sub">Official guide to edge virtual waiting rooms, pre-queue randomized events, active-user pacing, and session renewal controls.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/explicit-locking.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Official Documentation — Explicit Locking</span><span class="lc-sub">Reference on row-level locking, <code>FOR UPDATE SKIP LOCKED</code>, <code>NOWAIT</code>, and canonical lock ordering to avoid deadlocks.</span></span>
</a>
<a class="link-card" href="https://stripe.com/blog/idempotency" target="_blank" rel="noopener">
  <span class="lc-ico">💳</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering — Designing Robust and Predictable APIs with Idempotency</span><span class="lc-sub">Reference on idempotency keys and safe retries with backoff + jitter applied to automatic refund Outbox workers in Lesson 9.4.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders&apos; Library (Timeouts, Retries, and Backoff with Jitter)</span><span class="lc-sub">Official guidance on preventing retry storms across waiting rooms, lock contention, and transient gateway 503 refund retries.</span></span>
</a>
<a class="link-card" href="/courses/api-design/learn?lessonSlug=api-11-4-dat-lich">
  <span class="lc-ico">📅</span>
  <span class="lc-body"><span class="lc-title">API Design 11.6 — Interview: Designing a Scheduling &amp; Booking API</span><span class="lc-sub">Review the baseline booking API contract extended into flash-sale spikes, waiting rooms, and Mini-Sagas across Chapter 9.</span></span>
</a>
<a class="link-card" href="/courses/operating-systems-for-developers/learn?lessonSlug=os-5-4-backend">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">OS for Developers 5.4 — Those Exact Race Conditions in Backend Code</span><span class="lc-sub">Review concurrency race foundations behind double-booking, Redis lock expiry pitfalls, and database-enforced invariants in Lesson 9.2.</span></span>
</a>
<a class="link-card" href="/courses/postgresql/learn?lessonSlug=postgresql-11-4-khoa-deadlock">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL 11.4 — Row Locks, Lost Updates &amp; Deadlocks</span><span class="lc-sub">Review foundational MVCC locking and <code>SKIP LOCKED</code> mechanics applied to Best-Available seats and multi-seat groups in Lesson 9.2.</span></span>
</a>
<a class="link-card" href="/courses/api-design/learn?lessonSlug=api-8-4-kha-dung">
  <span class="lc-ico">🚦</span>
  <span class="lc-body"><span class="lc-title">API Design 8.5 — Availability in the Contract (1/2): SLOs &amp; Load Shedding</span><span class="lc-sub">Review why raw HTTP <code>503</code> load shedding protects origin health yet loses ticket fairness to bots without a waiting room in Lesson 9.3.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 9 · Bài 9.6 · Kiểm tra Chương 9</span>
<h2>Kiểm tra phản xạ Chương 9: tồn kho mở bán, khoá chống bán trùng, phòng chờ ảo và Mini-Saga giữ chỗ–thanh toán–bù trừ</h2>
<p class="lead">Tám câu hỏi tình huống thực chiến kiểm tra cách bạn ghép trọn bốn lớp phòng thủ của Chương 9 — từ toán học cú sốc mở bán và sơ đồ ghế bitset 2 bit, ghế có số vs vé không số kèm giữ chỗ có hạn, bốn chốt chống double-booking ở tầng PostgreSQL (Partial <code>UNIQUE</code>, <code>UPDATE ... WHERE</code> chia bucket, <code>SKIP LOCKED</code> và <code>EXCLUDE USING gist</code> nửa mở), phòng chờ ảo tại biên với token HMAC và AIMD, tới Mini-Saga chống sập kèm hoàn tiền tự động và duyệt 2 hạn của LabFlow. Bạn có 12 phút; hãy chọn theo cơ chế hỏng, đánh đổi định lượng theo mô hình và bất biến hệ thống thay vì học vẹt con số.</p>

<div class="callout ok"><p><strong>Mục tiêu: đạt ít nhất 7/8 câu.</strong> Tám câu đi đúng theo thứ tự mạch bài của Chương 9 (<a href="/courses/system-design/learn?lessonSlug=sysd-9-1-bai-toan">9.1 Bài toán: tồn kho, giữ chỗ và cú sốc mở bán</a> &rarr; <a href="/courses/system-design/learn?lessonSlug=sysd-9-2-chong-trung">9.2 Chống bán trùng: ràng buộc, khoá, cập nhật có điều kiện</a> &rarr; <a href="/courses/system-design/learn?lessonSlug=sysd-9-3-hang-cho">9.3 Phòng chờ ảo và kiểm soát lượt vào</a> &rarr; <a href="/courses/system-design/learn?lessonSlug=sysd-9-4-thanh-toan-giu-cho">9.4 Giữ chỗ &rarr; thanh toán &rarr; xác nhận, hết hạn và bù trừ</a> &rarr; <a href="/courses/system-design/learn?lessonSlug=sysd-9-5-lab">9.5 Lab 9 &amp; Mốc dự án 9</a>). Mỗi lời giải đều gắn sẵn liên kết tới đúng bài cần ôn lại trước khi bạn bước sang hệ thống tìm kiếm, gợi ý và bảng xếp hạng ở <a href="/courses/system-design/learn?lessonSlug=sysd-10-1-tim-kiem">Chương 10</a>.</p></div>

<h3>Hình dung mạch Chương 9: một cú bấm mua vé đi qua 4 cửa (9.1 &rarr; 9.4)</h3>
<p>Theo dõi đường đi của một yêu cầu đặt vé từ giây mở cổng tới lúc ra vé chuẩn (hoặc hoàn tiền bù trừ) trước khi làm bài:</p>
<pre><code class="language-text">[300.000 Khán giả + Bot tại T = 00:00]
      |
      v  (9.3 Cửa biên: Xổ số sảnh chờ + Phễu bot 4 tầng + Cache biên 5s)
[Phòng chờ ảo: Token HMAC QUEUED -&gt; Vé vào cửa dùng 1 lần ADMITTED (jti + fp)]
      |  (Tiết lưu theo Định luật Little + AIMD tự hạ tốc theo p99 / 5xx origin)
      v  (9.1 Tách Đọc/Ghi: Bitset 2 bit tại biên + Giữ chỗ có hạn 7-10 phút)
[Cửa giữ chỗ: Trần MAX_HOLD_PER_USER + Lazy Expiration + Active Sweeper]
      |
      v  (9.2 Tuyến phòng thủ cuối PostgreSQL ACID: 0 Double-Booking)
  +---&gt; Ghế có số: Partial UNIQUE (HELD/CONFIRMED) + khoá bảng seats ORDER BY seat_code ASC
  +---&gt; Best-Available: SELECT ... FOR UPDATE SKIP LOCKED (0 ms chờ khoá)
  +---&gt; Vé không số (GA): Chia N bucket + UPDATE ... WHERE available &gt;= qty + CHECK
  +---&gt; Phòng lab/thiết bị LabFlow: EXCLUDE USING gist [start, end) (HELD/PENDING_APPROVAL/CONFIRMED) + 23P01
      |
      v  (9.4 Mini-Saga: Đóng DB tx -&gt; Hạn cổng &lt;= Hạn UI &lt; Hạn DB + Grace 60s)
[Webhook Inbox] --&gt; Đúng hạn / Grace: CONFIRMED (Drift = 0)
                --&gt; Trễ &amp; ghế đã bán cho B: Cấm ghi đè B -&gt; Outbox (refund:&lt;attempt_id&gt;)
                    --&gt; 503: Retry + Backoff/Jitter | CARD_CLOSED: DEAD_LETTER + P1</code></pre>

<p><strong>Liên tưởng đời thường — sân vận động với bốn cửa kiểm soát liên hoàn:</strong></p>
<ul>
  <li><strong>Cửa 1 · Hàng rào ngoài sân và cổng xoay xổ số (<a href="/courses/system-design/learn?lessonSlug=sysd-9-3-hang-cho">9.3 Phòng chờ ảo</a>):</strong> Không bao giờ để 300.000 khán giả tràn cùng lúc vào quầy vé. Giữ người đến sớm ở quảng trường ngoài, xáo trộn thứ tự ngẫu nhiên đúng giờ G, đóng dấu vòng tay chống giả (HMAC + mã <code>jti</code> dùng 1 lần), tách bot nghi vấn sang làn chậm im lặng thay vì chặn oan cả xe buýt sinh viên (Wi-Fi NAT trường), và tự hãm tốc cổng xoay mỗi khi quầy bên trong bắt đầu ùn (AIMD).</li>
  <li><strong>Cửa 2 · Bảng sơ đồ ghế và giỏ giữ chỗ 8 phút (<a href="/courses/system-design/learn?lessonSlug=sysd-9-1-bai-toan">9.1 Tồn kho &amp; Giữ chỗ</a>):</strong> Treo bảng sơ đồ ghế gọn nhẹ bên ngoài (bitset 2 bit) để khách khỏi chen vào quầy chỉ để xem, tự chọn ghế đẹp nhất còn trống (Best-Available) trong phút đầu để 50 người không giật chung một ghế, chia vé đứng ra 10 thùng vé (GA bucket kèm biển báo hết vé), và giới hạn mỗi người giữ giỏ nhỏ 7–10 phút để kẻ gom hàng không khoá cứng cả sân.</li>
  <li><strong>Cửa 3 · Sổ ghế gốc ngay tại quầy (<a href="/courses/system-design/learn?lessonSlug=sysd-9-2-chong-trung">9.2 Chống bán trùng</a>):</strong> Dù hai nhân viên có lỡ lọt qua các cửa trước, sổ ghế gốc vẫn cấm ghi hai tên đang giữ trên cùng một ghế (Partial <code>UNIQUE</code>), cho nhân viên bước qua ghế đang có người làm thủ tục thay vì đứng đợi (<code>SKIP LOCKED</code>), khoá đơn gia đình nhiều ghế theo đúng thứ tự chữ cái (chống deadlock), và chặn lịch phòng tập chồng giờ nhưng vẫn cho phép hai ca nối sát nhau (loại trừ <code>[start, end)</code>).</li>
  <li><strong>Cửa 4 · Quầy thu ngân và bàn hoàn tiền bù trừ (<a href="/courses/system-design/learn?lessonSlug=sysd-9-4-thanh-toan-giu-cho">9.4 Mini-Saga</a>):</strong> Đóng sổ giữ ghế trước khi khách ra máy quẹt thẻ ngân hàng (tuyệt đối không giữ giao dịch DB mở xuyên qua HTTP). Chốt phiếu ngân hàng hết hạn không muộn hơn giỏ giữ chỗ (<code>Hạn cổng &lt;= Hạn UI &lt; Hạn DB</code> kèm 60 s ân hạn phía server). Nếu báo có ngân hàng vẫn về trễ sau khi người khác mua mất ghế, tuyệt đối không đuổi chủ mới — lập phiếu hoàn tiền tự động có mã chống lặp (Outbox) và đẩy thẻ đã đóng sang nhân viên xử lý tay (<code>MANUAL_REVIEW</code>).</li>
</ul>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">9.1</span><div class="lz-nbody"><div class="lz-ntitle">Vật lý cú sốc mở bán &rarr; Tách Đọc/Ghi, Bitset &amp; Giữ chỗ có hạn</div><div class="lz-nsub">QPS trung bình che mất cú vọt mở bán (<code>3.407&times;–4.499&times;</code> trong mô hình 9.1) làm tràn pool DB theo Định luật Little; dùng nền DB vừa + phòng chờ biên (rẻ hơn <code>81,2%</code> trong mô hình chi phí 9.1 so với cụm đỉnh 24/7), nén sơ đồ 50.000 ghế bằng bitset 2 bit (<code>10,20 KiB</code> vs <code>310,6 KiB</code> JSON gzip, nhỏ hơn <code>30,5&times;</code>), dùng Best-Available + chia bucket GA kèm cờ sold-out &amp; <code>bucket_no</code>, và chặn tồn kho ma bằng TTL 7–10 phút, trần theo người dùng, Lazy Expiration và Active Sweeper.</div></div></div>
  <div class="lz-node"><span class="lz-badge">9.2</span><div class="lz-nbody"><div class="lz-ntitle">Tuyến phòng thủ cuối DB &rarr; Ràng buộc, Khoá &amp; Khoảng thời gian</div><div class="lz-nsub">Dùng Partial <code>UNIQUE (event_id, seat_code) WHERE status IN (&apos;HELD&apos;, &apos;CONFIRMED&apos;)</code> (bắt <code>23505</code> &rarr; <code>409</code> mà vẫn giữ dòng <code>EXPIRED</code> kiểm toán), <code>FOR UPDATE SKIP LOCKED</code> cho Best-Available (trong mô phỏng ở 9.2, giả định 1.000 người tranh 100 ghế, tx 15 ms, tối đa 5 lần thử NOWAIT: <code>39 ms</code> so với <code>1.500 ms</code> của blocking; tránh bão <code>4.927</code> lỗi retry của <code>NOWAIT</code>), khoá đơn nhóm trên bảng <code>seats</code> bằng <code>SELECT ... FROM seats WHERE event_id=$1 AND seat_code = ANY($2) ORDER BY seat_code ASC FOR UPDATE</code> rồi mới <code>INSERT</code> hold, cập nhật nguyên tử <code>UPDATE ... WHERE available &gt;= qty</code> + <code>CHECK (available &gt;= 0)</code> cho GA, và <code>EXCLUDE USING gist</code> nửa mở <code>[start, end)</code> <code>WHERE (status IN (&apos;HELD&apos;, &apos;PENDING_APPROVAL&apos;, &apos;CONFIRMED&apos;))</code> cho LabFlow (bắt <code>23P01</code> hoặc <code>ON CONFLICT [ON CONSTRAINT ...] DO NOTHING</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">9.3</span><div class="lz-nbody"><div class="lz-ntitle">Kiểm soát lượt vào biên &rarr; Phòng chờ ảo, Token HMAC &amp; AIMD</div><div class="lz-nsub">Tiết lưu bằng <code>R_admit = M_active / T_checkout</code>, giảm <code>18.750&times;</code> poll origin (<code>150.000 &rarr; 8,0 req/s</code> trong mô hình ở 9.3 với giả định 300k người, poll 2 s vs 15 s có jitter + cache 5 s tại 40 Edge PoP), xác minh token <code>QUEUED</code> ký HMAC-SHA256 (xoay khoá <code>kid</code>, <code>timingSafeEqual</code>, <code>0</code> DB hit) rồi đổi vé <code>ADMITTED</code> dùng 1 lần (<code>jti</code> + <code>userId</code>/<code>fp</code>), xổ số sảnh chờ trước giờ G, bảo vệ Wi-Fi NAT bằng phễu bot 4 tầng + <code>SLOW_SHADOW</code>, và tự hãm tốc bằng AIMD khi p99/5xx vọt lên.</div></div></div>
  <div class="lz-node"><span class="lz-badge">9.4</span><div class="lz-nbody"><div class="lz-ntitle">Nhất quán qua cổng ngoài &rarr; Mini-Saga, Outbox &amp; LabFlow 2 hạn</div><div class="lz-nsub">Không giữ khoá DB qua cổng ngoài (không có 2PC); giữ <code>Hạn cổng &lt;= Hạn UI &lt; Hạn DB</code> (trong mô hình giả định của 9.4 với 100k lượt giữ và tỉ lệ trễ <code>2,40% &rarr; 0,12%</code>, đồng bộ cổng <code>15&rarr;8 phút</code> cộng grace <code>60 s</code> — DB <code>8&rarr;9 phút</code> — đưa ca trễ từ <code>2.400</code> xuống <code>120</code>), bảo vệ chủ B khi webhook trễ bằng commit nguyên tử bù trừ + <code>liability:refund_clearing</code> + <code>outbox_events</code> (<code>Idempotency-Key: refund:&lt;attempt_id&gt;</code>), tính số Refund Worker bằng Định luật Little, tách lỗi tạm <code>503</code> khỏi lỗi vĩnh viễn <code>CARD_CLOSED</code> (<code>DEAD_LETTER</code> + P1), và tách <code>PAY_HOLD_MIN</code> khỏi <code>APPROVAL_TTL_MIN</code> ở LabFlow kèm ký quỹ bút toán kép (<code>Drift = 0</code>).</div></div></div>
</div>

<h3>Ở công ty làm thế nào &amp; Liên hệ thực tế (<code>cuongthai.com</code> / LabFlow / StagePass)</h3>
<div class="note-ct">
  <p><strong>Từ 1 VPS 6 GB (<code>cuongthai.com</code>) tới LabFlow, StagePass, Ticketmaster và Slack:</strong> Trên <code>cuongthai.com</code> hiện tại (Cloudflare &rarr; nginx &rarr; Docker Compose trên 1 VPS 6 GB RAM), ba bài học vận hành thật nối thẳng vào Chương 9: (1) quan sát thực tế Cloudflare cắt request quá <code>~100–125 giây</code> với lỗi HTTP <code>524</code> (kiểm lại ngưỡng chính xác theo gói trong tài liệu Cloudflare Error 524) nhắc rõ vì sao giữ chỗ phải commit trong vài mili-giây và đóng giao dịch DB trước khi gọi cổng thanh toán (<strong>9.1 / 9.4</strong>); (2) sự cố phát hành app desktop <strong>19–20/08/2026</strong> — khi <code>concurrency:</code> của GitHub Actions chỉ xếp hàng chứ không chặn hai lượt dựng chồng nhau — phản chiếu đúng lý do hàng chờ hay khoá Redis ở tầng ứng dụng không thể thay tuyến phòng thủ cuối ở tầng CSDL như Partial <code>UNIQUE</code> hay <code>EXCLUDE USING gist</code> (<strong>9.2</strong>); và (3) cơ chế thuê việc (<code>lease</code>) kèm heartbeat và bộ quét mỗi 60 giây của CT Work chính là mô hình Timed Hold và Approval Sweeper của LabFlow (<strong>9.1 / 9.4</strong>). Trên <strong>LabFlow</strong> (SWP391 / dự án cuối khoá), sinh viên đặt phòng lab và mượn kit AIoT (<code>OSC-04</code>, <code>LAB-AIOT-302</code>) dùng loại trừ khoảng nửa mở <code>[start, end)</code>, ký quỹ bút toán kép và hai hạn tách rời <code>PAY_HOLD_MIN</code> + <code>APPROVAL_TTL_MIN</code>, còn <strong>StagePass</strong> (<a href="/courses/system-design/learn?lessonSlug=sysd-9-5-lab">Lab 9</a>) kiểm toán khép kín cả 4 cửa. Ở quy mô ngành, sự cố <strong>Ticketmaster mở bán trước vé tour Taylor Swift (15/11/2022)</strong> minh hoạ định tính việc nhu cầu khán giả và lưu lượng bot vượt xa dự tính làm đợt bán trước quá tải, còn sự cố <strong>Slack &quot;2-22-22&quot; (22/02/2022)</strong> (bài hậu kiểm chính thức của Slack Engineering) cho thấy việc giới hạn tốc độ phiên mới ở cửa API giúp bảo vệ CSDL và người đang kết nối — bổ sung cùng khuyến nghị của <strong>Amazon Builders&apos; Library (2019)</strong> về timeout hợp lý, exponential backoff có jitter và tính luỹ đẳng (idempotency).</p>
</div>

<h3>Tự kiểm trước khi làm</h3>
<ul>
  <li><strong>9.1 Cú sốc mở bán &amp; Nén sơ đồ ghế:</strong> Tôi tính được số kết nối DB đỉnh theo Định luật Little (<code>L = &lambda; &times; W</code>), giải thích được bài toán chi phí giữa cụm đỉnh 24/7 và nền vừa + phòng chờ biên (giảm <code>81,2%</code> trong mô hình 9.1), biết vì sao Best-Available xoá bão lỗi <code>409</code> từ sơ đồ cũ, và đóng gói 50.000 ghế bằng bitset 2 bit (<code>10,20 KiB</code> vs <code>310,6 KiB</code> JSON gzip) (<a href="/courses/system-design/learn?lessonSlug=sysd-9-1-bai-toan">Bài 9.1</a>).</li>
  <li><strong>9.1 Chia bucket GA &amp; Giữ chỗ có hạn:</strong> Tôi chia được kho GA ra <code>N</code> bucket kèm cờ ngắt sold-out nhanh và ghi <code>bucket_no</code> (hoặc bảng <code>hold_allocations</code> khi gộp cuối kho) cho mỗi hold, chọn TTL 7–10 phút cân bằng tồn kho ma, đặt đủ trần chỗ đang giữ lẫn trần tổng vé theo người dùng, và kết hợp Lazy Expiration (chạy <code>UPDATE ... SET status = &apos;EXPIRED&apos; WHERE ... AND expires_at &lt;= now()</code> trong cùng giao dịch trước khi <code>INSERT</code>) với Active Sweeper (<a href="/courses/system-design/learn?lessonSlug=sysd-9-1-bai-toan">Bài 9.1</a>).</li>
  <li><strong>9.2 Partial <code>UNIQUE</code>, <code>UPDATE</code> có điều kiện &amp; Thứ tự chống deadlock:</strong> Tôi chặn bán trùng ghế bằng Partial <code>UNIQUE WHERE status IN (&apos;HELD&apos;, &apos;CONFIRMED&apos;)</code> mà vẫn giữ nguyên dòng <code>EXPIRED</code> kiểm toán (ánh xạ <code>23505</code> &rarr; <code>409</code>, và cập nhật hết hạn dòng <code>HELD</code> cũ trong cùng giao dịch trước khi <code>INSERT</code>), trừ kho GA bằng <code>UPDATE ... WHERE available &gt;= qty</code> + <code>CHECK (available &gt;= 0)</code>, và chặn deadlock đặt nhóm bằng cách khoá trên bảng <code>seats</code> đã có sẵn dòng ghế (<em>không</em> khoá bảng <code>holds</code> vì ghế trống chưa có dòng nên <code>FOR UPDATE</code> không khoá được gì) qua lệnh <code>SELECT seat_code FROM seats WHERE event_id = $1 AND seat_code = ANY($2) ORDER BY seat_code ASC FOR UPDATE</code> (vd hai đơn bấm <code>[A2, A1]</code> và <code>[A1, A2]</code> đều khoá <code>A1</code> rồi <code>A2</code> trên <code>seats</code>), rồi mới <code>INSERT</code> hold (<a href="/courses/system-design/learn?lessonSlug=sysd-9-2-chong-trung">Bài 9.2</a>).</li>
  <li><strong>9.2 <code>SKIP LOCKED</code> &amp; Loại trừ khoảng nửa mở <code>EXCLUDE USING gist</code>:</strong> Tôi giải thích được vì sao <code>FOR UPDATE SKIP LOCKED</code> thắng áp đảo <code>FOR UPDATE</code> dạng chặn và <code>NOWAIT + retry</code> cho Best-Available, và thiết kế lịch phòng/thiết bị LabFlow bằng <code>EXCLUDE USING gist</code> nửa mở <code>[start, end)</code> <code>WHERE (status IN (&apos;HELD&apos;, &apos;PENDING_APPROVAL&apos;, &apos;CONFIRMED&apos;))</code> (cần <code>btree_gist</code>; PostgreSQL không cho <code>ON CONFLICT DO UPDATE</code> — bản mới cấm cả <code>DO SELECT</code> — và không suy ra arbiter từ danh sách cột cho ràng buộc <code>EXCLUDE</code>, còn <code>ON CONFLICT [ON CONSTRAINT &lt;tên&gt;] DO NOTHING</code> vẫn dùng được với ràng buộc không deferrable — 0 dòng trả về = trùng — hoặc bắt mã <code>23P01</code>) (<a href="/courses/system-design/learn?lessonSlug=sysd-9-2-chong-trung">Bài 9.2</a>).</li>
  <li><strong>9.3 Phòng chờ ảo, Token HMAC &amp; Chống bot / AIMD:</strong> Tôi tính được tốc độ nhả lượt qua <code>M_active = R_admit &times; T_checkout</code>, hạ bão poll origin bằng cache <code>serving_seq</code> tại Edge PoP + jitter, tách token <code>QUEUED</code> ký HMAC-SHA256 không trạng thái (xoay khoá <code>kid</code>) khỏi vé <code>ADMITTED</code> dùng 1 lần (<code>jti</code> + <code>userId</code>/<code>fp</code>), xổ số sảnh chờ trước giờ G, chống bot mà không chặn oan Wi-Fi NAT (<code>SLOW_SHADOW</code>), và hãm tốc tự động bằng AIMD khi p99/5xx tăng (<a href="/courses/system-design/learn?lessonSlug=sysd-9-3-hang-cho">Bài 9.3</a>).</li>
  <li><strong>9.4 Mini-Saga, Hoàn tiền tự động &amp; Duyệt 2 hạn LabFlow:</strong> Tôi giữ được bất đẳng thức <code>Hạn cổng &lt;= Hạn UI &lt; Hạn DB</code> (Grace Window phía server), xử lý webhook trễ không bao giờ ghi đè chủ B, commit nguyên tử bù trừ + <code>liability:refund_clearing</code> + <code>outbox_events</code> (<code>refund:&lt;attempt_id&gt;</code>), tính số Refund Worker bằng Định luật Little, đẩy <code>CARD_CLOSED</code> sang <code>DEAD_LETTER</code>/<code>MANUAL_REVIEW</code> + P1, và tách <code>PAY_HOLD_MIN</code> khỏi <code>APPROVAL_TTL_MIN</code> trên LabFlow kèm ký quỹ bút toán kép (<a href="/courses/system-design/learn?lessonSlug=sysd-9-4-thanh-toan-giu-cho">Bài 9.4</a>).</li>
</ul>

<h3>Giải nghĩa nhanh thuật ngữ Chương 9 (mỗi ý 1 dòng)</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Bitset 2 bit &amp; Best-Available (sơ đồ bit &amp; tự gán ghế đẹp nhất · <a href="/courses/system-design/learn?lessonSlug=sysd-9-1-bai-toan">9.1</a>)</span><span class="v">Mã hoá 4 trạng thái ghế trong 2 bit (4 ghế/byte, nhỏ hơn <code>30,5&times;</code> JSON gzip cho 50k ghế) và để server tự chọn ghế trống tốt nhất để xoá bão lỗi <code>409</code> từ sơ đồ cũ.</span></div>
  <div class="kv"><span class="k">Ghost Inventory &amp; Lazy/Sweeper (tồn kho ma &amp; thu hồi · <a href="/courses/system-design/learn?lessonSlug=sysd-9-1-bai-toan">9.1</a>)</span><span class="v">Ghế bị khoá bởi đơn giữ chỗ bỏ ngang chưa trả tiền. Vì điều kiện partial index không dùng được <code>now()</code>, dòng <code>HELD</code> quá hạn vẫn nằm trong chỉ mục và vẫn ném <code>23505</code> với người mua kế tiếp — nên Lazy Expiration phải chạy <code>UPDATE ... SET status = &apos;EXPIRED&apos; WHERE ... AND status = &apos;HELD&apos; AND expires_at &lt;= now()</code> trong cùng giao dịch, <em>trước khi</em> <code>INSERT</code>; còn Active Sweeper quét theo lô trả lại vé GA/ghế chưa ai chạm.</span></div>
  <div class="kv"><span class="k">Partial <code>UNIQUE</code> Index (chỉ mục duy nhất bán phần · <a href="/courses/system-design/learn?lessonSlug=sysd-9-2-chong-trung">9.2</a>)</span><span class="v">Chỉ mục duy nhất của PostgreSQL chỉ áp dụng cho <code>WHERE status IN (&apos;HELD&apos;, &apos;CONFIRMED&apos;)</code> để mỗi ghế chỉ có 1 chủ hoạt động trong khi dòng <code>EXPIRED</code>/<code>CANCELLED</code> vẫn lưu đủ cho kiểm toán. Vì predicate không dùng được <code>now()</code>, dòng <code>HELD</code> quá hạn vẫn nằm trong chỉ mục và gây lỗi <code>23505</code> tới khi Lazy Expiration chạy <code>UPDATE ... SET status = &apos;EXPIRED&apos; WHERE ... AND expires_at &lt;= now()</code> trong cùng giao dịch trước khi <code>INSERT</code> (hoặc Active Sweeper quét xong).</span></div>
  <div class="kv"><span class="k"><code>FOR UPDATE SKIP LOCKED</code> (khoá dòng bước qua dòng bận · <a href="/courses/system-design/learn?lessonSlug=sysd-9-2-chong-trung">9.2</a>)</span><span class="v">Mệnh đề khoá dòng cho phép giao dịch bỏ qua ngay các dòng người khác đang khoá để lấy dòng trống kế tiếp thay vì đứng chờ (blocking) hay báo lỗi ngay (<code>NOWAIT</code>).</span></div>
  <div class="kv"><span class="k"><code>EXCLUDE USING gist</code> <code>[start, end)</code> (loại trừ chồng khoảng nửa mở · <a href="/courses/system-design/learn?lessonSlug=sysd-9-2-chong-trung">9.2</a>)</span><span class="v">Ràng buộc GiST của PostgreSQL chặn mọi khung giờ chồng lấn trên cùng tài nguyên (LabFlow dùng <code>WHERE status IN (&apos;HELD&apos;, &apos;PENDING_APPROVAL&apos;, &apos;CONFIRMED&apos;)</code>) nhưng cho phép hai lịch nối liền kề; ứng dụng dùng <code>ON CONFLICT [ON CONSTRAINT ...] DO NOTHING</code> (0 dòng = trùng; cấm <code>DO UPDATE</code>) hoặc bắt mã <code>23P01</code>.</span></div>
  <div class="kv"><span class="k">Token HMAC 2 pha (<code>kid</code> / <code>jti</code> / <code>fp</code> · <a href="/courses/system-design/learn?lessonSlug=sysd-9-3-hang-cho">9.3</a>)</span><span class="v">Cookie <code>QUEUED</code> ký HMAC không trạng thái (có mã khoá <code>kid</code> để xoay khoá không downtime) đổi lúc đến lượt sang vé <code>ADMITTED</code> dùng 1 lần (mã <code>jti</code> gắn <code>userId</code> và dấu vân tay <code>fp</code>).</span></div>
  <div class="kv"><span class="k">Pre-Queue Random &amp; AIMD (xổ số sảnh chờ &amp; điều tiết thích ứng · <a href="/courses/system-design/learn?lessonSlug=sysd-9-3-hang-cho">9.3</a>)</span><span class="v">Xáo trộn ngẫu nhiên toàn bộ người chờ trước giờ G để vô hiệu hoá bot bấm mili-giây, kết hợp bộ điều khiển tăng cộng / giảm nhân (AIMD) theo p99 và 5xx của origin.</span></div>
  <div class="kv"><span class="k">Mini-Saga &amp; Timeout Budget (saga nhỏ &amp; ngân sách thời hạn · <a href="/courses/system-design/learn?lessonSlug=sysd-9-4-thanh-toan-giu-cho">9.4</a>)</span><span class="v">Điều phối giữ chỗ &rarr; thanh toán cổng ngoài &rarr; xác nhận/hoàn tiền bù trừ không cần 2PC, giữ <code>Hạn cổng &lt;= Hạn UI &lt; Hạn DB</code> (Grace Window) và đường ống hoàn tiền Outbox.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Năm phản xạ sai ở Chương 9 khiến bạn mất điểm nhiều nhất.</strong> Thứ nhất, thuê cụm DB khổng lồ 24/7 cho cú sốc 10 giây hoặc trả JSON đầy đủ không cache cho 50.000 ghế, chia kho GA ra 10 bucket nhưng <em>quên</em> cờ ngắt sold-out (gây nổ <code>16,1&times;</code> lượt ghi khi hết vé trong mô phỏng ở 9.1) hoặc quên lưu <code>bucket_no</code> trên hold, hay đặt giữ chỗ 30 phút mà không có trần theo tài khoản. Thứ hai, tin khoá Redis <code>SET NX</code> làm chốt duy nhất thay vì Partial <code>UNIQUE</code> của PostgreSQL, xoá dòng giữ chỗ hết hạn để tái dùng <code>UNIQUE</code> toàn bảng (mất lịch sử kiểm toán), quên chạy Lazy Expiration <code>UPDATE ... SET status = &apos;EXPIRED&apos; WHERE ... AND expires_at &lt;= now()</code> trong cùng giao dịch trước khi <code>INSERT</code>, khoá bảng <code>holds</code> thay vì bảng <code>seats</code> khi đặt nhóm nhiều ghế, dùng <code>FOR UPDATE NOWAIT</code> cho Best-Available (gây <code>4.927</code> lỗi <code>55P03</code> và bỏ ế 77/100 ghế trong mô phỏng ở 9.2), dùng <code>UNIQUE(resource_id, start_at, end_at)</code>, khoảng đóng <code>[start, end]</code> hay bỏ sót <code>PENDING_APPROVAL</code> trong điều kiện <code>EXCLUDE</code> của LabFlow, hoặc viết <code>ON CONFLICT DO UPDATE</code> / suy arbiter từ danh sách cột cho ràng buộc <code>EXCLUDE</code> thay vì <code>ON CONFLICT [ON CONSTRAINT &lt;tên&gt;] DO NOTHING</code> (0 dòng trả về = trùng) hoặc bắt <code>23P01</code>. Thứ ba, để 300.000 trình duyệt poll thẳng origin mỗi 2 s không cache <code>serving_seq</code> tại biên, dựa vào HTTP <code>503</code> trần hoặc FIFO thuần (trong mô phỏng ở 9.3 với 1.000 vé, 6.000 người thật + 4.000 bot: chính sách chỉ trả <code>503</code> để bot lấy <code>94,3%</code> vé, còn FIFO thuần để bot lấy <code>100,0%</code> vé), kiểm CAPTCHA phía React hay chặn IP cứng giết oan Wi-Fi NAT ký túc xá, hoặc bỏ gắn <code>jti</code>/<code>fp</code> trên vé <code>ADMITTED</code>. Thứ tư, giữ tốc độ nhả tĩnh khi cổng thanh toán chậm thay vì dùng AIMD (hoặc suy thẳng số benchmark <code>node:crypto</code> đo trên Node.js máy soạn sang Cloudflare Workers, dù dùng Web Crypto hay <code>node:crypto</code> qua cờ <code>nodejs_compat</code>). Thứ năm, đặt Hạn cổng dài hơn Hạn DB (<code>UI 8p | DB 8p | Cổng 15p</code>), giữ giao dịch DB mở hoặc tưởng cổng thanh toán hỗ trợ 2PC, ghi đè ghế đã bán cho người B khi webhook về trễ, retry vô hạn mã lỗi vĩnh viễn <code>CARD_CLOSED</code> thay vì đẩy <code>DEAD_LETTER</code> + P1, hay gộp hạn đóng cọc với hạn giảng viên duyệt LabFlow làm một.</p></div>

<h3>Ôn nhanh mạch Chương 9</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">9.1 · Đỉnh &amp; Kho</span><span class="lz-t">Bitset, GA Bucket &amp; Hold</span><span class="lz-d">Tách Đọc/Ghi, nén sơ đồ 50k ghế bằng bitset 2 bit, dùng Best-Available + chia bucket GA có cờ sold-out, và khống chế tồn kho ma bằng giữ chỗ 7–10 phút + trần người dùng + Sweeper.</span></div>
  <div class="lz-step"><span class="lz-k">9.2 · Khoá DB</span><span class="lz-t">4 Chốt chống bán trùng</span><span class="lz-d">Partial <code>UNIQUE</code> (<code>23505</code> &rarr; <code>409</code>), <code>SKIP LOCKED</code> Best-Available, khoá bảng <code>seats</code> theo <code>ORDER BY seat_code ASC</code> cho đơn nhóm, <code>UPDATE</code> có điều kiện chia bucket + <code>CHECK</code>, và <code>EXCLUDE USING gist</code> nửa mở <code>[start, end)</code> (<code>23P01</code>).</span></div>
  <div class="lz-step"><span class="lz-k">9.3 · Phòng chờ</span><span class="lz-t">Hàng chờ biên, Bot &amp; AIMD</span><span class="lz-d">Tiết lưu Little&apos;s Law, cache biên <code>serving_seq</code>, token HMAC <code>QUEUED</code> &rarr; vé <code>ADMITTED</code> dùng 1 lần (<code>jti</code>+<code>fp</code>), xổ số trước giờ G, phễu bot 4 tầng bảo vệ NAT (<code>SLOW_SHADOW</code>) và AIMD.</span></div>
  <div class="lz-step"><span class="lz-k">9.4 · Mini-Saga</span><span class="lz-t">Trả trễ, Hoàn tiền &amp; LabFlow</span><span class="lz-d">Giữ <code>Hạn cổng &lt;= Hạn UI &lt; Hạn DB</code> (Grace Window), cấm ghi đè người B, commit nguyên tử <code>liability:refund_clearing</code> + Outbox (<code>refund:&lt;attempt_id&gt;</code>), tách <code>503</code> vs <code>CARD_CLOSED</code>, và Saga 2 hạn LabFlow.</span></div>
  <div class="lz-step"><span class="lz-k">9.5 &rarr; 10.1</span><span class="lz-t">Lab 9, Mốc 9 &amp; Chương 10</span><span class="lz-d">Qua trọn kiểm toán 4 cửa StagePass và gắn thẻ <code>milestone-9</code>, hoàn thành bài kiểm tra 8 câu này, rồi sang Chương 10 học tìm kiếm, gợi ý và bảng xếp hạng thời gian thực.</span></div>
</div>

<h3>Phỏng vấn viên sẽ hỏi (tổng hợp Chương 9)</h3>
<div class="callout warn">
  <p>Sau khi làm xong 8 câu trắc nghiệm, hãy tập nói thành tiếng 3 câu tổng hợp mở dưới đây (mỗi câu 3–5 phút) — phỏng vấn viên luôn kiểm tra cách bạn kết nối phòng chờ ở biên, chốt khoá ở CSDL và hoàn tiền bù trừ qua cổng ngoài thành một lõi đặt vé thống nhất:</p>
  <ol>
    <li><strong>&quot;Thiết kế hệ thống bán vé flash sale cho 50.000 ghế (VIP có số + GA đứng) khi 300.000 khán giả và bot cùng bấm lúc mở cổng, mà không tốn tiền thuê cụm DB khổng lồ 24/7 và không bán trùng một ghế nào.&quot;</strong>
      <br><em>Khung trả lời mạnh:</em> (1) Định lượng đỉnh vs trung bình bằng Định luật Little để chỉ rõ vì sao pool 100 kết nối sẽ tràn nếu thiếu tiết lưu biên, rồi đặt nền DB vừa sau phòng chờ ảo + CDN biên (tiết kiệm ~81% trong mô hình chi phí 9.1 so với cụm đỉnh 24/7); (2) mở sảnh chờ trước giờ G xáo trộn ngẫu nhiên, poll 15 s có jitter tới <code>serving_seq</code> cache 5 s tại Edge PoP (hạ tải poll origin <code>18.750&times;</code> trong mô hình 40 PoP ở 9.3), token <code>QUEUED</code> ký HMAC-SHA256 &rarr; vé <code>ADMITTED</code> dùng 1 lần (<code>jti</code> + <code>userId</code>/<code>fp</code>), phễu bot 4 tầng kèm <code>SLOW_SHADOW</code> bảo vệ Wi-Fi NAT và điều tiết AIMD; (3) gửi sơ đồ 50k ghế bằng bitset 2 bit nén gzip (<code>10,20 KiB</code> vs <code>310,6 KiB</code> JSON), mặc định Best-Available qua <code>FOR UPDATE SKIP LOCKED</code>, chốt Partial <code>UNIQUE WHERE status IN (&apos;HELD&apos;, &apos;CONFIRMED&apos;)</code> + Lazy Expiration trong cùng giao dịch trước khi <code>INSERT</code> + khoá bảng <code>seats</code> bằng <code>SELECT ... FROM seats WHERE event_id=$1 AND seat_code = ANY($2) ORDER BY seat_code ASC FOR UPDATE</code> cho đơn nhóm, và chia kho GA ra 10 bucket kèm cờ ngắt sold-out, cột <code>bucket_no</code> và <code>CHECK (available &gt;= 0)</code>.</li>
    <li><strong>&quot;Khách A thanh toán ngân hàng thành công trễ 40 giây sau khi giữ chỗ hết hạn, và lúc đó khách B đã xác nhận mua mất đúng ghế ấy. Trình bày cách hệ thống tránh double-booking và đảm bảo hoàn tiền an toàn cho khách A ngay cả khi worker chết giữa chừng.&quot;</strong>
      <br><em>Khung trả lời mạnh:</em> (1) Trước hết chặn phần lớn ca trễ từ gốc bằng bất đẳng thức <code>Hạn cổng &lt;= Hạn UI &lt; Hạn DB</code> (trong mô hình giả định của 9.4 với 100k lượt giữ và tỉ lệ trễ <code>2,40% &rarr; 0,12%</code>, đồng bộ cổng <code>15&rarr;8 phút</code> cộng <code>60 s</code> Server-Side Grace Window — DB <code>8&rarr;9 phút</code> — đưa ca trễ từ <code>2.400</code> xuống <code>120</code>); (2) khi webhook trễ vẫn lọt qua hạn DB và ghế đã thuộc khách B, TUYỆT ĐỐI không ghi đè chủ B — commit trọn trong một giao dịch ACID: lưu <code>webhook_inbox</code>, chuyển saga của A sang <code>COMPENSATING_REFUND</code>, ghi bút toán kép <code>liability:refund_clearing</code> và chèn dòng <code>outbox_events</code> kèm khoá xác định <code>Idempotency-Key: refund:&lt;attempt_id&gt;</code>; (3) Refund Worker (tính số lượng bằng Định luật Little) lấy việc bằng <code>FOR UPDATE SKIP LOCKED</code>, thử lại lỗi tạm <code>503</code>/timeout với exponential backoff + jitter (tra cứu trạng thái phía cổng nếu outage kéo dài vượt TTL idempotency ~24 giờ của cổng), và đẩy lỗi vĩnh viễn <code>CARD_CLOSED</code> thẳng sang <code>DEAD_LETTER</code> + <code>MANUAL_REVIEW</code> + cảnh báo P1.</li>
    <li><strong>&quot;Đặt phòng lab và mượn thiết bị AIoT trong LabFlow khác gì bán vé concert, và bạn xử lý lịch chồng giờ cộng việc giảng viên quên duyệt ra sao?&quot;</strong>
      <br><em>Khung trả lời mạnh:</em> (1) Vé concert là mã ghế rời rạc chặn được bằng Partial <code>UNIQUE</code>, còn phòng/kit LabFlow (<code>LAB-AIOT-302</code>, <code>OSC-04</code>) là khoảng thời gian liên tục mà <code>UNIQUE(resource_id, start_at, end_at)</code> để lọt chồng một phần — phải dùng <code>EXCLUDE USING gist (resource_id WITH =, tstzrange(start_at, end_at, &apos;[)&apos;) WITH &amp;&amp;) WHERE (status IN (&apos;HELD&apos;, &apos;PENDING_APPROVAL&apos;, &apos;CONFIRMED&apos;))</code> (cần <code>btree_gist</code>, bắt buộc có <code>PENDING_APPROVAL</code> để nhóm khác không đặt chồng lên phòng đã đóng cọc đang chờ duyệt, bắt <code>23P01</code> hoặc dùng <code>ON CONFLICT [ON CONSTRAINT ...] DO NOTHING</code>, và cho phép hai ca giáp biên <code>[09:00, 11:00)</code> và <code>[11:00, 13:00)</code>); (2) tách saga thành hai hạn riêng — hạn ngắn <code>PAY_HOLD_MIN</code> (10 phút) để đóng cọc và hạn dài hơn <code>APPROVAL_TTL_MIN</code> (120 phút) để giảng viên duyệt — giữ cọc trong tài khoản ký quỹ bút toán kép (<code>Drift = 0</code>); (3) cả lệnh từ chối lẫn Approval Sweeper đều nhả phòng và hoàn cọc luỹ đẳng về ví nhóm sinh viên trong cùng giao dịch nguyên tử.</li>
  </ol>
</div>

<h3>Sai câu nào? Nhảy thẳng tới bài ôn</h3>
<table>
  <thead>
    <tr><th>Câu hỏi</th><th>Chủ đề kiểm tra</th><th>Bài cần ôn lại</th></tr>
  </thead>
  <tbody>
    <tr><td>Câu 1 &amp; Câu 2</td><td>Cú sốc mở bán &amp; Định luật Little, chi phí cụm đỉnh 24/7 vs phòng chờ biên, bitset 2 bit sơ đồ ghế, Best-Available, chia bucket GA + cờ sold-out + <code>bucket_no</code>, giữ chỗ có hạn, trần người dùng &amp; Lazy/Active Sweeper</td><td><a href="/courses/system-design/learn?lessonSlug=sysd-9-1-bai-toan">9.1 Bài toán: tồn kho, giữ chỗ và cú sốc mở bán</a></td></tr>
    <tr><td>Câu 3 &amp; Câu 4</td><td>Partial <code>UNIQUE</code> (<code>23505</code> &rarr; <code>409</code>) giữ lịch sử kiểm toán + Lazy Expiration trong giao dịch, khoá bảng <code>seats</code> theo <code>ORDER BY seat_code ASC</code> chống deadlock, <code>UPDATE ... WHERE available &gt;= qty</code> chia bucket + <code>CHECK</code>, <code>FOR UPDATE SKIP LOCKED</code> vs <code>NOWAIT</code>/blocking và <code>EXCLUDE USING gist</code> nửa mở <code>[start, end)</code> (<code>HELD</code>/<code>PENDING_APPROVAL</code>/<code>CONFIRMED</code>, <code>23P01</code>)</td><td><a href="/courses/system-design/learn?lessonSlug=sysd-9-2-chong-trung">9.2 Chống bán trùng: ràng buộc, khoá, cập nhật có điều kiện</a></td></tr>
    <tr><td>Câu 5 &amp; Câu 6</td><td>Phòng chờ ảo theo Định luật Little, poll 15 s jitter + cache 5 s tại Edge PoP, token HMAC 2 pha (<code>kid</code> / <code>jti</code> / <code>fp</code>), xổ số trước giờ G, phễu bot 4 tầng bảo vệ Wi-Fi NAT (<code>SLOW_SHADOW</code>) và AIMD</td><td><a href="/courses/system-design/learn?lessonSlug=sysd-9-3-hang-cho">9.3 Phòng chờ ảo và kiểm soát lượt vào</a></td></tr>
    <tr><td>Câu 7 &amp; Câu 8</td><td>Ngân sách TTL Mini-Saga (<code>Hạn cổng &lt;= Hạn UI &lt; Hạn DB</code> + Grace 60 s), cây quyết định thanh toán trễ cấm ghi đè chủ B, Outbox + <code>refund:&lt;attempt_id&gt;</code> + Định luật Little cho Refund Worker, <code>503</code> vs <code>CARD_CLOSED</code> (<code>DEAD_LETTER</code>/P1) và Saga 2 hạn LabFlow</td><td><a href="/courses/system-design/learn?lessonSlug=sysd-9-4-thanh-toan-giu-cho">9.4 Giữ chỗ &rarr; thanh toán &rarr; xác nhận, hết hạn và bù trừ</a></td></tr>
    <tr><td>Cả 8 câu (stress)</td><td>Kiểm toán 4 cửa StagePass đầu-cuối &amp; Mốc dự án 9 (<code>ADR-010</code>)</td><td><a href="/courses/system-design/learn?lessonSlug=sysd-9-5-lab">9.5 Lab 9 &amp; Mốc dự án 9</a></td></tr>
  </tbody>
</table>

<h3>Tài liệu ôn tập</h3>
<a class="link-card" href="https://developers.cloudflare.com/waiting-room/" target="_blank" rel="noopener">
  <span class="lc-ico">⏳</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Waiting Room — Tài liệu chính thức</span><span class="lc-sub">Hướng dẫn chính thức về phòng chờ ảo tại biên, sự kiện xáo trộn trước giờ G, giới hạn người dùng hoạt động và gia hạn phiên.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/explicit-locking.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Official Documentation — Explicit Locking</span><span class="lc-sub">Tài liệu gốc về khoá dòng, <code>FOR UPDATE SKIP LOCKED</code>, <code>NOWAIT</code> và quy tắc thứ tự khoá chống deadlock.</span></span>
</a>
<a class="link-card" href="https://stripe.com/blog/idempotency" target="_blank" rel="noopener">
  <span class="lc-ico">💳</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering — Designing Robust and Predictable APIs with Idempotency</span><span class="lc-sub">Tài liệu nền tảng về idempotency key và retry an toàn với backoff + jitter áp dụng vào đường ống hoàn tiền Outbox ở Bài 9.4.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders&apos; Library (Timeouts, Retries, and Backoff with Jitter)</span><span class="lc-sub">Khuyến nghị chính thức về chặn bão retry ở phòng chờ, tranh chấp khoá và thử lại lỗi 503 tạm thời khi hoàn tiền.</span></span>
</a>
<a class="link-card" href="/courses/api-design/learn?lessonSlug=api-11-4-dat-lich">
  <span class="lc-ico">📅</span>
  <span class="lc-body"><span class="lc-title">API Design 11.6 — Phỏng vấn: thiết kế API cho hệ thống đặt lịch</span><span class="lc-sub">Ôn lại hợp đồng API đặt lịch nền tảng được nâng cấp lên cú sốc mở bán, phòng chờ ảo và Mini-Saga trong Chương 9.</span></span>
</a>
<a class="link-card" href="/courses/operating-systems-for-developers/learn?lessonSlug=os-5-4-backend">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">OS for Developers 5.4 — Chính các lỗi đó trong code backend</span><span class="lc-sub">Ôn lại gốc lỗi tranh chấp đồng thời gây đặt trùng, bẫy hết hạn khoá Redis và bất biến tầng CSDL ở Bài 9.2.</span></span>
</a>
<a class="link-card" href="/courses/postgresql/learn?lessonSlug=postgresql-11-4-khoa-deadlock">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL 11.4 — Khoá dòng, lost update và deadlock</span><span class="lc-sub">Ôn lại cơ chế khoá MVCC và <code>SKIP LOCKED</code> áp dụng cho ghế Best-Available và đơn đặt nhóm ở Bài 9.2.</span></span>
</a>
<a class="link-card" href="/courses/api-design/learn?lessonSlug=api-8-4-kha-dung">
  <span class="lc-ico">🚦</span>
  <span class="lc-body"><span class="lc-title">API Design 8.5 — Tính sẵn sàng trong hợp đồng (1/2): SLO và bỏ bớt tải</span><span class="lc-sub">Ôn lại vì sao bỏ bớt tải bằng HTTP <code>503</code> cứu được origin nhưng làm mất công bằng trước bot nếu thiếu phòng chờ ảo ở Bài 9.3.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "A 50,000-seat concert launch overflows a 100-connection PostgreSQL pool, full seat-map JSON polling drains egress bandwidth, and clicking seats on a stale map sparks 409 Conflict retry storms. Which architecture fixes all three?|||Đợt mở bán concert 50.000 ghế làm tràn pool PostgreSQL 100 kết nối, tải JSON sơ đồ ghế đầy đủ ngốn băng thông ra, và khách tự bấm ghế trên sơ đồ cũ gây bão retry 409 Conflict. Kiến trúc nào xử lý đúng cả ba?",
            "options": [
              "Keep an oversized 24/7 PostgreSQL cluster sized for the opening peak, raise max_connections so every request hits primary directly, serve full per-seat JSON without caching so seat maps never go stale, and let every fan freely click individual VIP seats on second 1.|||Giữ nguyên cụm PostgreSQL khổng lồ chạy 24/7 theo đỉnh mở bán, tăng max_connections để mọi request chạm thẳng primary, trả JSON đầy đủ từng ghế không cache để sơ đồ không bao giờ cũ, và để mọi khán giả tự bấm chọn từng ghế VIP ngay giây đầu tiên.",
              "Separate an edge-cached Read Plane from a Write Plane paced behind a waiting room (cutting 24/7 DB cluster cost), serve the seat map as a gzipped 2-bit-per-seat bitset, and default to Best-Available seat assignment during the opening rush to eliminate stale-map write storms.|||Tách tầng đọc cache tại biên (Read Plane) khỏi tầng ghi có phòng chờ tiết lưu (giảm chi phí cụm DB 24/7), gửi sơ đồ ghế bằng bitset 2 bit/ghế nén gzip, và mặc định gán ghế Best-Available trong phút đầu để triệt tiêu bão ghi trùng từ sơ đồ cũ.",
              "Move the authoritative seat-booking write path into an edge CDN key-value cache with asynchronous eventual replication to PostgreSQL every 60 seconds, compress full JSON arrays with base64 encoding, and rely on frontend JavaScript timers to prevent two fans clicking the same seat.|||Chuyển toàn bộ luồng ghi giữ chỗ bản chuẩn ra kho key-value tại biên CDN rồi đồng bộ bất đồng bộ về PostgreSQL mỗi 60 giây, nén mảng JSON đầy đủ bằng mã hoá base64, và dùng bộ đếm thời gian JavaScript phía trình duyệt để chặn hai khách bấm trùng một ghế.",
              "Disable seat-map compression so CPUs stay free, keep one synchronous PostgreSQL transaction open from seat selection through bank payment so buyers never lose a clicked seat, and scale only the stateless Express tier while leaving the 100-connection DB pool completely unthrottled.|||Tắt nén sơ đồ ghế để tiết kiệm CPU, giữ một giao dịch PostgreSQL mở xuyên suốt từ lúc chọn ghế tới khi ngân hàng xác nhận để khách không mất ghế đã bấm, và chỉ mở rộng tầng Express không trạng thái trong khi vẫn để pool DB 100 kết nối nhận tải tự do."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right because separating the edge-cached Read Plane from a paced Write Plane protects the DB pool without paying for peak hardware 24/7, a 2-bit bitset slashes seat-map egress, and Best-Available eliminates stale-map seat collisions. A is the most tempting wrong option because sizing a DB cluster 24/7 for a brief launch spike wastes budget and uncached primary reads still collapse under launch demand. Key numbers (9.1 gzip measurement and models/simulations): for 50,000 seats, gzipped bitset is 10.20 KiB vs 310.6 KiB JSON (30.5× smaller: 0.97 GiB/s vs 29.6 GiB/s at 100k req/s); in the 9.1 simulations/cost model, Best-Available eliminates 3,128 HTTP 409 errors (16.64× fewer writes) and edge pacing saves 81.2% ($2,400 -> $452/mo). Review Lesson 9.1 (/courses/system-design/learn?lessonSlug=sysd-9-1-bai-toan).|||B đúng vì tách tầng đọc cache tại biên khỏi tầng ghi có phòng chờ tiết lưu bảo vệ pool DB mà không tốn tiền thuê cụm lớn 24/7, bitset 2 bit giảm mạnh băng thông sơ đồ ghế, còn Best-Available xoá sổ đụng ghế trên sơ đồ cũ. A là phương án dễ chọn nhầm nhất vì thuê cụm DB cực lớn 24/7 chỉ cho vài giờ mở bán rất lãng phí, còn đọc thẳng primary không cache vẫn sập khi đỉnh mở bán nổ ra. Con số then chốt (đo gzip và mô hình/mô phỏng ở 9.1): với 50.000 ghế, bitset gzip chỉ 10,20 KiB so với 310,6 KiB JSON (nhỏ hơn 30,5×: 0,97 GiB/s vs 29,6 GiB/s ở 100k req/s); trong mô phỏng/mô hình chi phí ở 9.1, Best-Available loại sạch 3.128 lỗi 409 (giảm 16,64× lượt ghi) và nền vừa + phòng chờ biên tiết kiệm 81,2% ($2.400 -> $452/tháng). Ôn lại Bài 9.1 (/courses/system-design/learn?lessonSlug=sysd-9-1-bai-toan)."
          },
          {
            "question": "A launch splits GA tickets across 10 buckets without a sold-out flag, sets unpaid hold TTL to 30 minutes with no per-user hold cap, and waits for an hourly cron to release seats. Bots freeze stock and sold-out traffic amplifies DB queries. Which design fixes this?|||Một đợt mở bán chia vé đứng GA ra 10 bucket nhưng quên cờ ngắt sold-out, đặt thời hạn giữ chỗ 30 phút không có trần theo tài khoản, và chỉ chờ cron mỗi giờ nhả ghế. Bot đóng băng tồn kho còn lưu lượng lúc hết vé làm nổ truy vấn DB. Thiết kế nào sửa đúng?",
            "options": [
              "Merge all 10 GA buckets back into one counter row so sold-out checks hit a single row, extend hold TTL to 60 minutes so slow OTP users never expire, and delete expired holds exclusively from a nightly batch job to keep write IOPS low during peak hours.|||Gộp cả 10 bucket GA về lại một dòng đếm duy nhất để kiểm tra hết vé chỉ chạm một dòng, kéo dài thời hạn giữ chỗ lên 60 phút để khách nhập OTP chậm không bao giờ hết hạn, và chỉ xoá giữ chỗ quá hạn bằng batch job ban đêm để giảm IOPS ghi giờ cao điểm.",
              "Keep the 10 GA buckets without tracking which buckets remain active so every request probes all 10 rows for strict accuracy, disable hold expiration during the first hour to simplify state transitions, and cap holds only by storing a counter in browser localStorage.|||Giữ nguyên 10 bucket GA không cần theo dõi bucket nào còn vé để mọi request dò đủ 10 dòng cho chính xác tuyệt đối, tắt hết hạn giữ chỗ trong giờ đầu cho đơn giản luồng trạng thái, và giới hạn gom hàng chỉ bằng một biến đếm lưu trong localStorage trình duyệt.",
              "Keep the 10-bucket GA layout without a sold-out circuit breaker so queries verify live rows, retain the 30-minute hold TTL so buyers never rush bank 3DS prompts, and rely solely on an hourly sweeper without capping active holds or confirmed tickets per user.|||Giữ mô hình 10 bucket GA không cần cờ ngắt sold-out để truy vấn luôn kiểm tra dòng thật, duy trì thời hạn giữ chỗ 30 phút để khách không vội khi nhập 3DS ngân hàng, và chỉ dùng bộ quét mỗi giờ mà không cần trần giữ chỗ hay trần vé đã mua theo người dùng.",
              "Use a balanced hold TTL (7–10 min), track active GA buckets with a fast sold-out flag plus bucket_no on each hold, enforce per-user active-hold and total-ticket caps, and pair Lazy Expiration (expiring stale HELD rows in-tx before INSERT) with an Active Sweeper.|||Dùng TTL giữ chỗ cân bằng (7–10 phút), theo dõi bucket GA còn vé kèm cờ ngắt sold-out nhanh và cột bucket_no trên từng hold, đặt trần cứng chỗ đang giữ lẫn tổng vé theo tài khoản, và kết hợp Lazy Expiration (cập nhật EXPIRED trong giao dịch trước khi INSERT) với Active Sweeper."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right because a 7–10 min TTL limits ghost inventory while leaving room for OTP/3DS, an active-bucket mask + sold-out flag prevents empty-bucket scan amplification (recording bucket_no so confirm/sweeper updates the exact bucket), per-user caps stop hoarding bots, and Lazy Expiration + Active Sweeper recover seats quickly. Crucial detail: because a Partial UNIQUE index predicate cannot call now(), an expired HELD row still sits in the index and throws 23505 to the next buyer — so Lazy Expiration must run UPDATE ... SET status='EXPIRED' WHERE ... AND status='HELD' AND expires_at <= now() inside the same transaction before INSERT. C is the most tempting wrong option because a 30-minute TTL locks ghost seats for half an hour and scanning 10 empty buckets after sold-out multiplies DB load. Key numbers (9.1 simulations): 10 GA buckets cut peak row writes 10.0× (2,000 -> 200 writes/row), whereas omitting a sold-out flag blows writes up 16.1× (32,245 writes); MAX_HOLD_PER_USER=4 stops 11 of 15 bot tries with 0 double-booking. Review Lesson 9.1 (/courses/system-design/learn?lessonSlug=sysd-9-1-bai-toan).|||D đúng vì TTL 7–10 phút hạn chế tồn kho ma mà vẫn đủ thời gian nhập OTP/3DS, danh sách bucket còn vé + cờ ngắt sold-out chặn quét mù lúc hết vé (ghi rõ bucket_no để confirm/sweeper cập nhật đúng bucket), trần theo người dùng chặn bot gom hàng, còn Lazy Expiration kết hợp Active Sweeper trả ghế kịp thời. Điểm cốt lõi: vì điều kiện partial index không dùng được now(), dòng HELD quá hạn vẫn nằm trong chỉ mục và vẫn ném 23505 cho người mua kế tiếp — nên Lazy Expiration phải chạy UPDATE ... SET status='EXPIRED' WHERE ... AND status='HELD' AND expires_at <= now() trong cùng giao dịch trước khi INSERT. C là phương án dễ chọn nhầm nhất vì giữ chỗ 30 phút giam ghế ma suốt nửa giờ và dò đủ 10 bucket rỗng sau khi hết vé khuếch đại tải DB. Con số then chốt (mô phỏng ở 9.1): chia 10 bucket GA giảm tải đỉnh mỗi dòng 10,0× (2.000 -> 200 ghi/dòng), còn quên cờ ngắt sold-out làm nổ 16,1× (32.245 lượt ghi); MAX_HOLD_PER_USER=4 chặn 11/15 lượt bot gom hàng với 0 double-booking. Ôn lại Bài 9.1 (/courses/system-design/learn?lessonSlug=sysd-9-1-bai-toan)."
          },
          {
            "question": "An app checks seat availability in Redis before inserting into PostgreSQL, deletes expired holds so seats can be rebooked, and locks multi-seat group orders in the frontend's click order. Under spike load, seats double-book, audit trails vanish, and group orders deadlock. Which DB design fixes all three?|||Một ứng dụng kiểm ghế trống trên Redis trước khi chèn vào PostgreSQL, xoá hẳn dòng giữ chỗ hết hạn để bán lại, và khoá đơn đặt nhóm theo đúng thứ tự người dùng bấm. Khi tải tăng, ghế bị bán trùng, lịch sử kiểm toán mất sạch và đơn nhóm dính deadlock. Thiết kế CSDL nào sửa đúng cả ba?",
            "options": [
              "Make PostgreSQL the final gate with Partial UNIQUE (event_id, seat_code) WHERE status IN ('HELD', 'CONFIRMED') (keeping EXPIRED rows), map 23505 to 409, and lock groups via SELECT ... FROM seats WHERE event_id=$1 AND seat_code=ANY($2) ORDER BY seat_code ASC FOR UPDATE before INSERT.|||Đặt PostgreSQL làm chốt cuối bằng Partial UNIQUE (event_id, seat_code) WHERE status IN ('HELD', 'CONFIRMED') (giữ dòng EXPIRED), ánh xạ 23505 sang 409, và khoá nhóm bằng SELECT ... FROM seats WHERE event_id=$1 AND seat_code=ANY($2) ORDER BY seat_code ASC FOR UPDATE rồi mới INSERT hold.",
              "Trust a Redis SET NX lock with a 5-second TTL as the sole uniqueness guard to save PostgreSQL index writes, keep a full UNIQUE (event_id, seat_code) constraint by deleting expired rows via cron, and raise PostgreSQL deadlock_timeout so group transactions wait longer instead of aborting.|||Tin khoá Redis SET NX có TTL 5 giây làm chốt duy nhất để đỡ tốn chi phí chỉ mục PostgreSQL, giữ ràng buộc UNIQUE (event_id, seat_code) toàn bảng bằng cách chạy cron xoá dòng hết hạn, và tăng deadlock_timeout của PostgreSQL để giao dịch đặt nhóm chờ lâu hơn thay vì huỷ.",
              "Check seat availability with SELECT COUNT(*) in Node.js before running a plain INSERT without unique constraints, store expired holds in a separate log file outside the database, and acquire row locks for group bookings in separate round-trip transactions sorted by click timestamp.|||Kiểm ghế trống bằng SELECT COUNT(*) trong Node.js trước khi chạy INSERT thường không có ràng buộc UNIQUE, lưu lịch sử giữ chỗ hết hạn ra tệp log ngoài CSDL, và khoá từng ghế trong đơn nhóm bằng nhiều giao dịch tách rời theo đúng dấu thời gian khách bấm.",
              "Switch the whole booking table to SERIALIZABLE without any unique index or CHECK constraints, skip sorting seat codes because PostgreSQL resolves multi-row deadlocks with zero latency penalty, and use optimistic version locking on a single GA counter row under flash-sale contention.|||Chuyển cả bảng đặt vé sang mức cô lập SERIALIZABLE mà bỏ mọi chỉ mục UNIQUE và ràng buộc CHECK, không cần sắp xếp mã ghế vì PostgreSQL tự gỡ deadlock nhiều dòng không tốn độ trễ, và dùng khoá lạc quan theo cột version trên đúng một dòng đếm GA khi mở bán cao điểm."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right because Partial UNIQUE guarantees at most one active HELD/CONFIRMED owner per seat while preserving EXPIRED/CANCELLED audit rows (mapping 23505 to HTTP 409). Two critical implementation rules: (1) because a partial-index predicate cannot call now(), an expired HELD row still sits in the index and throws 23505 until Lazy Expiration runs UPDATE ... SET status='EXPIRED' WHERE ... AND status='HELD' AND expires_at <= now() in-tx before INSERT; (2) for multi-seat groups, you must lock the pre-populated seats table (not holds, where free seats have no row so FOR UPDATE locks nothing) via SELECT ... FROM seats WHERE event_id=$1 AND seat_code=ANY($2) ORDER BY seat_code ASC FOR UPDATE before INSERT (so [A2, A1] and [A1, A2] both lock A1 then A2). B is the most tempting wrong option because Redis locks can expire during GC pauses and deleting holds erases audit history. Key numbers (9.2 model assuming 4 ms single-statement UPDATE and 800 req/s): 10 sharded GA buckets lift throughput from 250/s to 2,500/s (3.2% of a 100-conn pool) with CHECK (available >= 0). Review Lesson 9.2 (/courses/system-design/learn?lessonSlug=sysd-9-2-chong-trung).|||A đúng vì Partial UNIQUE bảo đảm ở lõi CSDL mỗi ghế chỉ có tối đa một chủ HELD/CONFIRMED mà vẫn giữ dòng EXPIRED/CANCELLED cho kiểm toán (ánh xạ 23505 sang HTTP 409). Hai lưu ý triển khai cốt lõi: (1) vì predicate của partial index không dùng được now(), dòng HELD quá hạn vẫn nằm trong chỉ mục và ném 23505 tới khi Lazy Expiration chạy UPDATE ... SET status='EXPIRED' WHERE ... AND status='HELD' AND expires_at <= now() trong cùng giao dịch trước khi INSERT; (2) với đơn nhiều ghế, phải khoá bảng seats có sẵn dòng ghế (không khoá bảng holds vì ghế trống chưa có dòng nên FOR UPDATE không khoá được gì) bằng SELECT ... FROM seats WHERE event_id=$1 AND seat_code=ANY($2) ORDER BY seat_code ASC FOR UPDATE rồi mới INSERT hold (hai đơn [A2, A1] và [A1, A2] đều khoá A1 rồi A2). B là phương án dễ chọn nhầm nhất vì khoá Redis có thể hết hạn khi dừng GC và xoá dòng hết hạn làm mất dấu kiểm toán. Con số then chốt (mô hình ở 9.2, giả định UPDATE 1 lệnh 4 ms, tải 800 req/s): 10 bucket GA nâng trần từ 250/s lên 2.500/s (3,2% pool 100 kết nối) kèm CHECK (available >= 0). Ôn lại Bài 9.2 (/courses/system-design/learn?lessonSlug=sysd-9-2-chong-trung)."
          },
          {
            "question": "When 1,000 buyers race for 100 Best-Available seats, FOR UPDATE NOWAIT with retries leaves many seats unsold, while LabFlow's UNIQUE(resource_id, start_at, end_at) lets two overlapping time bookings slip onto the same lab room. Which two PostgreSQL mechanisms fix both?|||Khi 1.000 người tranh 100 ghế Best-Available, FOR UPDATE NOWAIT kèm retry để ế rất nhiều ghế, còn bảng LabFlow chỉ đặt UNIQUE(resource_id, start_at, end_at) lại để lọt hai lịch chồng giờ trên cùng một phòng lab. Hai cơ chế PostgreSQL nào giải quyết đúng cả hai?",
            "options": [
              "Switch Best-Available queries to plain SELECT without row locks and filter duplicates in Node.js memory; keep UNIQUE(resource_id, start_at, end_at) on LabFlow and add a Node.js SELECT overlap check before INSERT so overlapping lab bookings never collide.|||Đổi truy vấn Best-Available sang SELECT thường không khoá dòng rồi lọc trùng trong bộ nhớ Node.js; giữ nguyên UNIQUE(resource_id, start_at, end_at) trên LabFlow và thêm bước SELECT kiểm chồng giờ trong Node.js trước khi INSERT để lịch phòng lab không bao giờ đè nhau.",
              "Keep FOR UPDATE NOWAIT and raise each buyer's retry limit from 5 to 50 with zero backoff so every buyer eventually wins a seat; represent LabFlow time slots as closed intervals [start, end] with a composite B-tree UNIQUE index on (resource_id, start_at, end_at, status).|||Giữ FOR UPDATE NOWAIT và nâng số lần thử lại của mỗi khách từ 5 lên 50 không cần backoff để ai cũng giành được ghế; biểu diễn khung giờ LabFlow bằng khoảng đóng [start, end] kèm chỉ mục B-tree UNIQUE ghép trên (resource_id, start_at, end_at, status).",
              "Use SELECT ... FOR UPDATE SKIP LOCKED for Best-Available allocation (stepping past locked rows with zero wait or retries), and enforce LabFlow time ranges via EXCLUDE USING gist (resource_id WITH =, tstzrange(start_at, end_at, '[)') WITH &&) WHERE (status IN ('HELD', 'PENDING_APPROVAL', 'CONFIRMED')) (catching 23P01).|||Dùng SELECT ... FOR UPDATE SKIP LOCKED cho phân bổ Best-Available (bước qua dòng đang bị khoá mà không chờ hay bão retry), và chặn chồng giờ LabFlow bằng EXCLUDE USING gist (resource_id WITH =, tstzrange(start_at, end_at, '[)') WITH &&) WHERE (status IN ('HELD', 'PENDING_APPROVAL', 'CONFIRMED')) (bắt mã 23P01).",
              "Use blocking SELECT ... FOR UPDATE for Best-Available allocation so every buyer queues cleanly on row 1 with zero lock errors, and attach INSERT ... ON CONFLICT DO NOTHING onto a PostgreSQL EXCLUDE USING gist constraint with closed intervals [start, end] to reject adjacent slots.|||Dùng SELECT ... FOR UPDATE dạng chặn (blocking) cho Best-Available để mọi khách xếp hàng gọn trên dòng đầu mà không lỗi khoá, và gắn INSERT ... ON CONFLICT DO NOTHING trực tiếp vào ràng buộc EXCLUDE USING gist khoảng đóng [start, end] để chặn luôn các ca liền kề."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right because FOR UPDATE SKIP LOCKED lets each concurrent buyer claim the next unlocked seat immediately without blocking or NOWAIT retry storms, while EXCLUDE USING gist with half-open [) ranges and WHERE (status IN ('HELD', 'PENDING_APPROVAL', 'CONFIRMED')) (requiring btree_gist) stops overlaps even while deposit-paid bookings await lecturer approval while allowing back-to-back [09:00, 11:00) and [11:00, 13:00). D is the most tempting wrong option because blocking FOR UPDATE serializes everyone behind row 1 and closed intervals [start, end] falsely reject adjacent bookings at the boundary minute. Note on ON CONFLICT with EXCLUDE: PostgreSQL forbids DO UPDATE (and newer versions also forbid DO SELECT) and cannot infer an arbiter from a column list, though ON CONFLICT [ON CONSTRAINT name] DO NOTHING works on non-deferrable EXCLUDE constraints (0 returned rows = overlap) alongside catching 23P01. Key numbers (9.2 simulation assuming 1,000 buyers arriving in 200 ms for 100 seats, 15 ms tx, max 5 NOWAIT retries): SKIP LOCKED sells 100/100 seats in 39 ms (0 ms wait, 0 retries) vs 1,500 ms for blocking (38.5× faster) and only 23/100 sold (4,927 errors) for NOWAIT. Review Lesson 9.2 (/courses/system-design/learn?lessonSlug=sysd-9-2-chong-trung).|||C đúng vì FOR UPDATE SKIP LOCKED cho mỗi giao dịch song song bước qua dòng đang bị khoá để lấy ngay ghế trống tiếp theo mà không chờ hay tạo bão retry NOWAIT, còn EXCLUDE USING gist khoảng nửa mở [) với WHERE (status IN ('HELD', 'PENDING_APPROVAL', 'CONFIRMED')) (cần btree_gist) chặn chồng giờ kể cả khi đơn đã đóng cọc đang chờ duyệt mà vẫn cho phép nối liền kề [09:00, 11:00) và [11:00, 13:00). D là phương án dễ chọn nhầm nhất vì FOR UPDATE dạng chặn ép mọi người xếp hàng sau dòng đầu và khoảng đóng [start, end] chặn oan ca giáp biên. Lưu ý về ON CONFLICT với EXCLUDE: PostgreSQL cấm DO UPDATE (bản mới cấm cả DO SELECT) và không suy ra arbiter từ danh sách cột, còn ON CONFLICT [ON CONSTRAINT tên] DO NOTHING vẫn dùng được cho ràng buộc không deferrable (0 dòng trả về = trùng) song song với bắt 23P01. Con số then chốt (mô phỏng ở 9.2, giả định 1.000 người đến trong 200 ms tranh 100 ghế, tx 15 ms, tối đa 5 lần retry NOWAIT): SKIP LOCKED bán sạch 100/100 ghế trong 39 ms (0 ms chờ, 0 retry) so với 1.500 ms của blocking (nhanh hơn 38,5×) và chỉ bán được 23/100 (4.927 lỗi) của NOWAIT. Ôn lại Bài 9.2 (/courses/system-design/learn?lessonSlug=sysd-9-2-chong-trung)."
          },
          {
            "question": "During a 300,000-user launch, clients poll origin every 2 s (crushing the VPS), attackers edit a plain base64 queue cookie to jump the line, and scalpers share one admission link across multiple laptops. Which waiting-room design fixes all three?|||Trong đợt mở bán 300.000 người, trình duyệt poll thẳng origin mỗi 2 s (làm sập VPS), kẻ xấu sửa cookie hàng chờ base64 thường để nhảy cóc, và dân phe chia sẻ cùng một link vào cửa cho nhiều máy. Thiết kế phòng chờ nào xử lý đúng cả ba?",
            "options": [
              "Replace the waiting room with raw HTTP 503 load shedding at origin to eliminate polling altogether, query PostgreSQL on every 2-second poll to verify queue rank, and encode queue numbers in base64 with a client-side JavaScript check that hides the checkout button for shared links.|||Bỏ phòng chờ và dùng HTTP 503 load shedding thẳng ở origin để không còn polling, truy vấn PostgreSQL ở mỗi nhịp poll 2 giây để kiểm thứ hạng, và mã hoá số thứ tự bằng base64 kèm đoạn JavaScript phía trình duyệt ẩn nút thanh toán khi phát hiện link chia sẻ.",
              "Keep 2-second polling straight to Express because JSON responses are tiny, issue one long-lived 60-minute HMAC token valid across any device so buyers can switch laptops mid-queue, and skip tracking used admission IDs (jti) to avoid writing to Redis or SQLite at the checkout gate.|||Giữ nguyên nhịp poll 2 giây thẳng vào Express vì gói JSON rất nhỏ, cấp một token HMAC hạn dài 60 phút dùng được trên mọi thiết bị để khách đổi máy giữa hàng chờ, và bỏ qua việc lưu mã vé đã dùng (jti) để tránh ghi xuống Redis hay SQLite tại cửa thanh toán.",
              "Cache each individual user's private checkout session at the CDN edge for 5 minutes, embed the HMAC secret inside the frontend bundle so React verifies queue tokens locally without server load, and assign sequential admission URLs (/admit/1, /admit/2) without user or fingerprint binding.|||Cache riêng từng phiên thanh toán cá nhân của người dùng tại biên CDN trong 5 phút, nhúng khoá bí mật HMAC vào gói mã nguồn frontend để React tự xác minh token cục bộ giảm tải server, và cấp URL vào cửa tăng dần (/admit/1, /admit/2) không gắn user hay dấu vân tay.",
              "Pace entry via Little's Law (R_admit = M_active / T_checkout), poll every ~15 s with jitter against an edge-cached serving_seq (5 s TTL), verify stateless HMAC-SHA256 QUEUED tokens (kid rotation, 0 DB hits), and mint short-lived single-use ADMITTED passes (jti + userId/fp binding).|||Tiết lưu lượt vào bằng Định luật Little (R_admit = M_active / T_checkout), poll mỗi ~15 s có jitter tới serving_seq cache 5 s tại biên, xác minh token QUEUED ký HMAC-SHA256 không trạng thái (xoay khoá kid, 0 DB hit), và đổi sang vé ADMITTED hạn ngắn dùng một lần (jti + gắn userId/fp)."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right because edge-caching the shared serving_seq absorbs polling spikes before origin, stateless HMAC-SHA256 tokens (verified with timingSafeEqual and try/catch) stop seq tampering at zero DB cost, and single-use ADMITTED passes bound to jti + userId/fp block link resale and replay (403/409). A is the most tempting wrong option because raw HTTP 503 triggers massive client retry storms where fast bots win most tickets, and base64 without a server signature offers zero tamper protection. Key numbers (9.3 model assuming 300k users, 2 s naive vs 15 s jittered poll + 5 s cache across 40 Edge PoPs): origin polling drops from 150,000 req/s (336.0 Mbps) to 8.0 req/s (17.9 Kbps — 18,750× less); single-thread Node.js node:crypto benchmarked on the authoring machine hits 72,144 HMAC verify/s (do not extrapolate this Node.js number to Cloudflare Workers whether using Web Crypto or node:crypto with nodejs_compat). Review Lesson 9.3 (/courses/system-design/learn?lessonSlug=sysd-9-3-hang-cho).|||D đúng vì cache giá trị serving_seq dùng chung tại biên hấp thụ bão polling trước khi chạm origin, token ký HMAC-SHA256 không trạng thái (kiểm bằng timingSafeEqual trong try/catch) chặn sửa số thứ tự với 0 truy vấn DB, còn vé ADMITTED dùng một lần gắn jti + userId/fp chặn bán lại link và phát lại (403/409). A là phương án dễ chọn nhầm nhất vì trả HTTP 503 trần tạo bão retry khổng lồ nơi bot nhanh lấy phần lớn vé, còn base64 không chữ ký server chẳng chặn được sửa đổi. Con số then chốt (mô hình ở 9.3, giả định 300k người, poll 2 s vs 15 s có jitter + cache 5 s tại 40 Edge PoP): lưu lượng origin hạ từ 150.000 req/s (336,0 Mbps) xuống 8,0 req/s (17,9 Kbps — giảm 18.750×); số benchmark 1 luồng Node.js node:crypto đo trên máy soạn đạt 72.144 lượt HMAC/s (không suy ra cho Cloudflare Workers dù dùng Web Crypto hay node:crypto qua cờ nodejs_compat). Ôn lại Bài 9.3 (/courses/system-design/learn?lessonSlug=sysd-9-3-hang-cho)."
          },
          {
            "question": "Strict FIFO admission lets millisecond bots sweep every ticket, hard per-IP limits block students behind shared campus Wi-Fi NAT, and a static 400/min admission rate spikes 5xx errors when checkout slows down. Which strategy fixes all three?|||Mở bán theo FIFO thuần để bot mili-giây hốt sạch vé, chặn IP cứng khoá oan sinh viên dùng chung Wi-Fi NAT ký túc xá, còn tốc độ nhả tĩnh 400 người/phút gây nổ lỗi 5xx mỗi khi cổng thanh toán chậm đột ngột. Chiến lược nào xử lý đúng cả ba?",
            "options": [
              "Open the queue strictly by FIFO so early fans are rewarded, block any IP address sending more than 5 requests per minute to stop bots cheaply, verify CAPTCHA strictly inside React before calling the API, and keep the static 400/min rate steady so wait-time estimates never jump.|||Mở hàng chờ thuần FIFO để thưởng cho người vào sớm, chặn mọi địa chỉ IP gửi quá 5 request/phút để cản bot giá rẻ, kiểm tra CAPTCHA ngay trong React trước khi gọi API, và giữ cứng tốc độ 400/phút để thời gian chờ ước tính không bị nhảy.",
              "Use a pre-queue lobby shuffled randomly at launch, apply 4-layer bot defense (pre-registration PK(event_id, user_id), server-verified Turnstile, low-weight NAT IP scoring, silent SLOW_SHADOW lane for headless/datacenter bots), and pace entry with Adaptive AIMD driven by origin p99/5xx.|||Dùng sảnh chờ trước giờ G xáo trộn ngẫu nhiên lúc mở bán, áp phễu chống bot 4 tầng (đăng ký trước PK(event_id, user_id), xác minh Turnstile phía server, hạ trọng số IP NAT, làn chậm im lặng SLOW_SHADOW cho bot datacenter/headless), và điều tiết lượt vào bằng AIMD thích ứng theo p99/5xx origin.",
              "Solve bots purely by upgrading to a harder image CAPTCHA with no account uniqueness constraint, allow each user to hold 10 concurrent queue tabs to compensate for dropouts, and double the admission rate to 800/min whenever payment latency rises so the queue drains faster.|||Chống bot thuần bằng cách tăng độ khó CAPTCHA ảnh mà bỏ ràng buộc duy nhất theo tài khoản, cho phép mỗi người mở 10 tab hàng chờ song song để bù tỉ lệ bỏ ngang, và tăng gấp đôi tốc độ nhả lên 800/phút mỗi khi độ trễ thanh toán tăng để xả hàng nhanh hơn.",
              "Return HTTP 403 immediately to every request from a datacenter or shared Wi-Fi IP so bots learn fast and stop retrying, skip pre-queue randomization because bots still enter the lottery, and turn off admission pacing once 50% of tickets have been held to maximize throughput.|||Trả ngay HTTP 403 cho mọi request từ IP datacenter hoặc Wi-Fi dùng chung để bot biết đường dừng sớm, bỏ xáo trộn trước giờ G vì bot vẫn vào được xổ số, và tắt luôn điều tiết lượt vào sau khi 50% vé đã được giữ để tối đa hoá thông lượng."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right because pre-queue randomization neutralizes millisecond click speed, 4-layer bot defense protects shared campus NAT (checking per-account PK(event_id, user_id) and single-use server-side Turnstile while silently routing headless/datacenter bots to SLOW_SHADOW instead of revealing hard 403 rules), and Adaptive AIMD cuts admission multiplicatively when origin p99/5xx climbs (mirroring Slack's 2-22-22 edge throttling lesson). A is the most tempting wrong option because pure FIFO hands seats to fast bots and hard per-IP limits block honest dorm students behind NAT. Key numbers (9.3 simulations — assuming 1,000 tickets, 6,000 fans + 4,000 bots, 25% drop-off; and 60×10 s ticks with a 3.5× checkout slowdown): raw HTTP 503 gives bots 94.3% and pure FIFO gives bots 100.0%, whereas Random + BotGate + Adaptive gives fans 91.4% (100.0% slot efficiency); 4-layer defense lets 30/30 simulated FPTU NAT students into MAIN (0.0% false blocks); AIMD cuts 5xx errors from 110 to 0 and peak p99 5.3× (1,018 ms -> 191 ms). Review Lesson 9.3 (/courses/system-design/learn?lessonSlug=sysd-9-3-hang-cho).|||B đúng vì xổ số sảnh chờ trước giờ G vô hiệu hoá lợi thế bấm mili-giây, phễu chống bot 4 tầng bảo vệ sinh viên sau Wi-Fi NAT (khống chế 1 suất/tài khoản qua PK(event_id, user_id), xác minh Turnstile dùng 1 lần phía server và tách bot datacenter/headless sang làn chậm im lặng SLOW_SHADOW thay vì trả 403 lộ luật), còn AIMD tự hạ tốc độ theo cấp số nhân khi p99/5xx tăng (tương tự bài học throttle cửa API ở sự cố Slack 2-22-22). A là phương án dễ chọn nhầm nhất vì FIFO thuần trao ghế cho bot nhanh còn chặn IP cứng giết oan ký túc xá dùng chung NAT. Con số then chốt (mô phỏng ở 9.3 — giả định 1.000 vé, 6.000 người thật + 4.000 bot, 25% bỏ tab; và 60 tick×10 s với cổng chậm 3,5×): chính sách chỉ trả 503 để bot lấy 94,3% và FIFO thuần để bot lấy 100,0%, còn Random + BotGate + Adaptive giúp người thật giữ 91,4% (hiệu suất 100,0%); phễu 4 tầng cho 30/30 SV FPTU NAT mô phỏng vào MAIN (0,0% chặn oan); AIMD cắt 110 lỗi 5xx xuống 0 và giảm đỉnh p99 5,3× (1.018 ms -> 191 ms). Ôn lại Bài 9.3 (/courses/system-design/learn?lessonSlug=sysd-9-3-hang-cho)."
          },
          {
            "question": "A booking flow sets UI hold to 8 min, DB hold to 8 min, and gateway checkout expiry to 15 min. Late webhooks spike, overwrite seats already confirmed for buyer B, and retry permanently closed cards forever. Which Mini-Saga fix is right?|||Luồng đặt vé đặt hạn giữ chỗ UI 8 phút, hạn DB 8 phút nhưng hạn phiên cổng thanh toán tới 15 phút. Webhook về trễ bùng phát, ghi đè ghế đã bán cho người B và retry vô tận các thẻ đã đóng vĩnh viễn. Cách sửa Mini-Saga nào đúng?",
            "options": [
              "Set Gateway Expiry to 15 min, UI Expiry to 10 min, and DB Expiry to 8 min so buyers have plenty of time at the bank while seats return to inventory early; when a late webhook arrives, ignore it silently and return HTTP 500 so the payment gateway cancels the settled charge automatically.|||Đặt Hạn cổng 15 phút, Hạn UI 10 phút và Hạn DB 8 phút để khách thoải mái ở ngân hàng còn ghế sớm quay về kho; khi webhook về trễ, bỏ qua im lặng và trả HTTP 500 để cổng thanh toán tự huỷ khoản tiền đã trừ.",
              "Hold the PostgreSQL booking transaction open across the external payment gateway using distributed two-phase commit (2PC) so late webhooks become impossible; if a timeout still occurs after expiry, overwrite buyer B's confirmed seat and email buyer B a replacement voucher.|||Giữ nguyên giao dịch PostgreSQL mở băng qua cổng thanh toán bên ngoài bằng giao dịch phân tán 2 pha (2PC) để không còn webhook trễ; nếu vẫn xảy ra quá hạn, ghi đè ghế đã xác nhận của người B và gửi voucher thay thế qua email cho người B.",
              "Enforce Gateway Expiry <= UI Expiry < DB Expiry (with a 60 s Server-Side Grace Window), never overwrite buyer B's seat, commit compensation + liability:refund_clearing + outbox_events (Idempotency-Key: refund:<attempt_id>) atomically, retry 503 with backoff+jitter, and route CARD_CLOSED to DEAD_LETTER/MANUAL_REVIEW + P1.|||Giữ bất đẳng thức Hạn cổng <= Hạn UI < Hạn DB (kèm Grace Window 60 s phía server), tuyệt đối không ghi đè ghế người B, commit nguyên tử bù trừ + liability:refund_clearing + outbox_events (Idempotency-Key: refund:<attempt_id>), retry lỗi 503 kèm backoff+jitter, và đẩy CARD_CLOSED thẳng sang DEAD_LETTER/MANUAL_REVIEW + P1.",
              "Run the refund HTTP call directly inside the webhook handler without an outbox table or idempotency key so customers get instant refunds; keep retrying every failed refund code (including CARD_CLOSED) every 5 seconds indefinitely until the gateway returns HTTP 200.|||Gọi API hoàn tiền trực tiếp ngay trong hàm nhận webhook không cần bảng outbox hay khoá idempotency để khách nhận tiền ngay lập tức; tiếp tục thử lại mọi mã lỗi hoàn tiền (kể cả CARD_CLOSED) đều đặn mỗi 5 giây vô hạn cho tới khi cổng trả HTTP 200."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right because aligning Gateway <= UI < DB (with a Server-Side Grace Window) shrinks late payments dramatically, protecting buyer B preserves zero double-booking, committing ledger compensation ('liability:refund_clearing') plus an Outbox row with deterministic 'refund:<attempt_id>' ensures crash-safe idempotent refunds, and separating transient 503 retries from permanent 'CARD_CLOSED' ('DEAD_LETTER' + 'MANUAL_REVIEW' + P1) stops poison-pill loops. B is the most tempting wrong option because external payment gateways do not support distributed 2PC (and holding a DB transaction open across user payment hits Cloudflare's proxy timeout and drains the DB pool). Key numbers (9.4 illustrative model assuming 100k holds and late rates 2.40% -> 0.12%): aligning gateway expiry 15 -> 8 min plus a 60 s grace window (DB 8 -> 9 min) lowers late cases from 2,400 to 120 (non-refundable fees 54M -> 2.7M VND), and Little's Law (assuming 25 refund/s peak and 16 workers) shows saturation once refund latency hits 1,200 ms (13.3/s < 25/s, needing L = 30.0 workers). Review Lesson 9.4 (/courses/system-design/learn?lessonSlug=sysd-9-4-thanh-toan-giu-cho).|||C đúng vì bất đẳng thức Hạn cổng <= Hạn UI < Hạn DB (kèm Grace Window phía server) thu nhỏ mạnh vùng thanh toán trễ, bảo vệ ghế của người B giữ 0 double-booking, commit nguyên tử bút toán bù trừ ('liability:refund_clearing') cùng dòng Outbox gắn khoá xác định 'refund:<attempt_id>' đảm bảo hoàn tiền an toàn qua crash, còn tách lỗi tạm thời '503' khỏi lỗi vĩnh viễn 'CARD_CLOSED' ('DEAD_LETTER' + 'MANUAL_REVIEW' + P1) chặn kẹt vòng lặp vô hạn. B là phương án dễ chọn nhầm nhất vì cổng thanh toán ngoài không hỗ trợ 2PC (và giữ mở giao dịch DB chờ khách trả tiền vừa cạn pool DB vừa chạm ngưỡng timeout của Cloudflare). Con số then chốt (mô hình giả định ở 9.4 với 100k lượt giữ và tỉ lệ trễ giả định 2,40% -> 0,12%): đồng bộ hạn cổng 15 -> 8 phút cộng grace 60 s (DB 8 -> 9 phút) đưa ca trễ từ 2.400 xuống 120 (phí cổng không hoàn 54M -> 2,7M VND), và Định luật Little (giả định đỉnh 25 refund/s, 16 worker) chỉ ra bão hoà khi API hoàn tiền chậm 1.200 ms (13,3/s < 25/s, cần L = 30,0 worker). Ôn lại Bài 9.4 (/courses/system-design/learn?lessonSlug=sysd-9-4-thanh-toan-giu-cho)."
          },
          {
            "question": "In LabFlow, students pay a deposit to book an AIoT lab room that still requires lecturer approval. Lecturers sometimes forget to approve for hours (locking the room) or reject a booking without refunding the deposit in the ledger. Which Saga design fixes this?|||Trên LabFlow, sinh viên đóng cọc đặt phòng lab AIoT nhưng vẫn cần giảng viên duyệt. Có lúc giảng viên quên duyệt nhiều giờ làm khoá cứng phòng, hoặc bấm từ chối nhưng không hoàn cọc vào sổ cái. Thiết kế Saga nào giải quyết đúng?",
            "options": [
              "Split PAY_HOLD_MIN (deposit) and APPROVAL_TTL_MIN (review) with half-open [start, end) exclusion WHERE status IN ('HELD', 'PENDING_APPROVAL', 'CONFIRMED'), keep deposits in double-entry escrow (Drift = 0), and have rejection and an Approval Sweeper atomically release the room and refund idempotently.|||Tách PAY_HOLD_MIN (đóng cọc) và APPROVAL_TTL_MIN (chờ duyệt) cùng loại trừ nửa mở [start, end) WHERE status IN ('HELD', 'PENDING_APPROVAL', 'CONFIRMED'), giữ cọc trong ký quỹ bút toán kép (Drift = 0), để cả từ chối lẫn Approval Sweeper nhả phòng và hoàn cọc luỹ đẳng trong cùng giao dịch.",
              "Keep a single 24-hour hold covering both payment and lecturer review, deduct deposits via plain UPDATE wallets SET balance = balance - deposit without an escrow ledger account, and leave unapproved bookings locked until an administrator manually deletes rows at the end of the week.|||Gộp cả đóng cọc lẫn chờ giảng viên duyệt vào một hạn giữ 24 giờ duy nhất, trừ cọc bằng UPDATE wallets SET balance = balance - deposit không cần tài khoản ký quỹ sổ cái, và để các đơn chưa duyệt khoá phòng tới khi quản trị viên xoá tay cuối tuần.",
              "Collect the deposit only AFTER the lecturer approves and the student finishes using the lab, disable time-range exclusion constraints during PENDING_APPROVAL so multiple groups can compete for the same slot, and refund rejected bookings via an unlogged background script without idempotency keys.|||Chỉ thu tiền cọc SAU khi giảng viên duyệt và sinh viên dùng xong phòng lab, tắt ràng buộc loại trừ chồng giờ trong trạng thái PENDING_APPROVAL để nhiều nhóm cùng đặt một khung giờ, và hoàn cọc cho đơn bị từ chối bằng script nền không ghi sổ và không có khoá idempotency.",
              "Auto-approve every lab booking after 10 minutes if the lecturer has not responded so rooms are never stuck, store the deposit inside a mutable JSON column on the bookings table, and skip releasing the room on rejection until the original booking end time has passed.|||Tự động duyệt mọi đơn đặt phòng sau 10 phút nếu giảng viên chưa phản hồi để phòng không bao giờ bị treo, lưu số tiền cọc trong cột JSON có thể ghi đè trên bảng bookings, và chờ qua giờ kết thúc lịch gốc mới mở lại phòng khi đơn bị từ chối."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right because separating short payment expiry ('PAY_HOLD_MIN') from longer human review expiry ('APPROVAL_TTL_MIN') prevents abandoned checkouts and forgotten approvals from freezing rooms indefinitely, half-open '[start, end)' exclusion with WHERE (status IN ('HELD', 'PENDING_APPROVAL', 'CONFIRMED')) prevents overlapping groups even while deposit-paid bookings await lecturer approval, and atomic room release + double-entry escrow refund keeps both room calendar and money 100% consistent (like CT Work's lease + sweeper model). B is the most tempting wrong option because combining payment and human review into one 24-hour hold turns unpaid abandoned forms into day-long ghost bookings, and mutating 'wallets.balance' without escrow entries breaks ledger auditability. Key numbers (9.4 SQLite demo scenario with 'PAY_HOLD_MIN = 10 min', 'APPROVAL_TTL_MIN = 120 min', and '500,000 VND' deposit): both lecturer rejection and timeout at '+125 min' free 'LAB-AIOT-302' cleanly with 0 overlaps and 'DEBIT = CREDIT = 4,500,000 VND' ('Drift = 0'). Review Lesson 9.4 (/courses/system-design/learn?lessonSlug=sysd-9-4-thanh-toan-giu-cho).|||A đúng vì tách hạn đóng cọc ngắn ('PAY_HOLD_MIN') khỏi hạn chờ người duyệt dài hơn ('APPROVAL_TTL_MIN') ngăn cả đơn bỏ ngang lẫn đơn quên duyệt khoá cứng phòng vô thời hạn, loại trừ khoảng nửa mở '[start, end)' với WHERE (status IN ('HELD', 'PENDING_APPROVAL', 'CONFIRMED')) chặn đặt chồng giờ kể cả khi đơn đã đóng cọc đang chờ duyệt, còn nhả phòng và hoàn cọc từ ký quỹ bút toán kép trong cùng giao dịch nguyên tử giữ lịch phòng lẫn dòng tiền khớp 100% (cùng nguyên lý thuê việc kèm sweeper của CT Work). B là phương án dễ chọn nhầm nhất vì gộp hai hạn thành một mốc 24 giờ biến mọi đơn chưa trả tiền thành tồn kho ma cả ngày, còn sửa thẳng 'wallets.balance' thiếu tài khoản ký quỹ phá vỡ khả năng đối soát sổ cái. Con số then chốt (kịch bản demo SQLite ở 9.4 với 'PAY_HOLD_MIN = 10p', 'APPROVAL_TTL_MIN = 120p' và cọc '500.000 VND'): cả ca giảng viên từ chối lẫn ca quá hạn duyệt '+125p' đều nhả sạch 'LAB-AIOT-302' với 0 cặp chồng chéo và 'DEBIT = CREDIT = 4.500.000 VND' ('Drift = 0'). Ôn lại Bài 9.4 (/courses/system-design/learn?lessonSlug=sysd-9-4-thanh-toan-giu-cho)."
          }
        ]
      },
    },
  ],
};
